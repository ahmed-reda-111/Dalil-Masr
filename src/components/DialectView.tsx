import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  HelpCircle,
  Languages,
  Loader2,
  Search,
  Volume2,
} from 'lucide-react';
import {
  getEnglishForDialectWord,
  hasBuiltInCountryDialect,
  localizeDialectWordsForCountry,
  saveDynamicCountryDialectPack,
  type DynamicCountryDialectPack,
} from '../data/countryDialects';
import {
  PURE_EN_WORDS,
  PURE_FR_WORDS,
  PURE_SITUATIONS_BY_LOCALE,
  PURE_ZH_WORDS,
} from '../data/dialectLocalizer';
import { fmt, localizeCountryName, useSiteLocale } from '../data/siteLocale';
import type { DialectCategory, DialectWord } from '../types/app';
import { playSoftMissTone, playSuccessChime } from '../utils/soundFx';
import {
  prefetchDialectBatch,
  prefetchDialectPhrase,
  speakDialectPhrase,
  speakEnglishPhrase,
  speakWorldTargetPhrase,
  stopSpeechPlayback,
} from '../utils/speechPlayer';
import { IllustratedBanner } from './IllustratedBanner';

interface DialectViewProps {
  words: DialectWord[];
  learnedWordIds: string[];
  initialWordId?: string | null;
  country?: string;
  onMarkLearned: (wordId: string) => void;
}

type DialectMode = 'cards' | 'translator' | 'quiz';

const CATEGORIES: DialectCategory[] = [
  'الكل',
  'كلمات يومية',
  'تحيات',
  'أكل وشرب',
  'مشاعر',
  'العيلة والبيت',
];

const DEFAULT_SAUDI_QUICK_PHRASES = [
  'أبغى أروح البقالة الحين',
  'عايز أشرب مية ساقعة أوي',
  'كيف حالك يا خوي، وحشتني مرة',
  'إحنا مبسوطين في لمة العيلة النهارده',
];

const FRENCH_TEST_SAMPLE = 'Bonjour, je veux boire du thé à la menthe';

export function DialectView({
  words,
  learnedWordIds,
  initialWordId,
  country = 'السعودية',
  onMarkLearned,
}: DialectViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.dialect;
  const common = locale.ui.common;

  const [mode, setMode] = useState<DialectMode>('cards');
  const [selectedCategory, setSelectedCategory] = useState<DialectCategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [dynamicPackVersion, setDynamicPackVersion] = useState(0);
  const [loadingCountryDialect, setLoadingCountryDialect] = useState(false);

  const [selectedWordId, setSelectedWordId] = useState<string>(() => {
    if (initialWordId && words.some((w) => w.id === initialWordId)) {
      return initialWordId;
    }
    return words.find((w) => w.id === 'ayez')?.id ?? words[0]?.id ?? '';
  });

  useEffect(() => {
    if (hasBuiltInCountryDialect(country)) {
      setLoadingCountryDialect(false);
      return;
    }

    const controller = new AbortController();
    setLoadingCountryDialect(true);

    fetch('/api/country-dialect-pack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ country }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((pack: DynamicCountryDialectPack | null) => {
        if (controller.signal.aborted || !pack || !pack.words) return;
        saveDynamicCountryDialectPack(pack);
        setDynamicPackVersion((v) => v + 1);
      })
      .catch(() => {
        // Graceful fallback
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingCountryDialect(false);
        }
      });

    return () => controller.abort();
  }, [country]);

  const rawLocalized = useMemo(() => {
    void dynamicPackVersion;
    return localizeDialectWordsForCountry(words, country);
  }, [words, country, dynamicPackVersion]);

  // Overlay 100% native script without Arabic transliteration clutter when UI is zh/fr/en
  const localized = useMemo(() => {
    const pureDict =
      locale.key === 'zh'
        ? PURE_ZH_WORDS
        : locale.key === 'fr'
        ? PURE_FR_WORDS
        : locale.key === 'en'
        ? PURE_EN_WORDS
        : null;

    if (!pureDict) return rawLocalized;

    return {
      ...rawLocalized,
      words: rawLocalized.words.map((w) => {
        const patch = pureDict[w.id];
        if (!patch) return w;
        return {
          ...w,
          saudiWord: patch.targetWord,
          saudiExample: patch.targetExample,
          meaning: patch.meaning,
          funTip: patch.funTip,
          targetPronunciation: undefined,
        };
      }),
      situations: PURE_SITUATIONS_BY_LOCALE[locale.key] ?? rawLocalized.situations,
    };
  }, [rawLocalized, locale.key]);

  const activeCountryName = localized.canonicalCountry;
  const displayCountry = localizeCountryName(activeCountryName, locale);

  useEffect(() => {
    if (initialWordId && words.some((w) => w.id === initialWordId)) {
      setSelectedCategory('الكل');
      setSelectedWordId(initialWordId);
      setMode('cards');
    }
  }, [initialWordId, words]);

  useEffect(() => {
    return () => {
      stopSpeechPlayback();
    };
  }, []);

  const [speakingChannel, setSpeakingChannel] = useState<
    null | 'eg' | 'target' | 'en' | 'compare' | 'detected'
  >(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  const [customPhrase, setCustomPhrase] = useState('أبغى أزور أهلي في مصر الحين');
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [translatedResult, setTranslatedResult] = useState<{
    detectedLanguage?: string;
    egyptian: string;
    target: string;
    targetPronunciation?: string;
    english?: string;
    meaningNote: string;
  }>({
    egyptian: 'عايز أزور أهلي في مصر دلوقتي',
    target: 'أبغى أزور أهلي في مصر الحين',
    english: 'I want to visit my family in Egypt right now',
    meaningNote: '«عايز / أبغى» و«دلوقتي / الحين» بيعبروا عن نفس الحماس!',
  });

  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [quizCombo, setQuizCombo] = useState(0);

  const lastResetKeyRef = useRef<string>('');

  useEffect(() => {
    const resetKey = `${activeCountryName}::${locale.key}`;
    if (lastResetKeyRef.current === resetKey) return;
    lastResetKeyRef.current = resetKey;

    if (localized.isSaudi && locale.key !== 'zh' && locale.key !== 'fr' && locale.key !== 'en') {
      setCustomPhrase('أبغى أزور أهلي في مصر الحين');
      setTranslatedResult({
        egyptian: 'عايز أزور أهلي في مصر دلوقتي',
        target: 'أبغى أزور أهلي في مصر الحين',
        english: 'I want to visit my family in Egypt right now',
        meaningNote: '«عايز / أبغى» و«دلوقتي / الحين» بيعبروا عن نفس الشوق والحماس لزيارة العيلة!',
      });
    } else {
      const sampleGreeting =
        localized.words.find((w) => w.id === 'ezzayak') ?? localized.words[0];
      if (sampleGreeting) {
        const enSample = getEnglishForDialectWord(sampleGreeting.id, sampleGreeting.meaning);
        const startInput =
          locale.key === 'fr'
            ? FRENCH_TEST_SAMPLE
            : locale.key === 'zh'
            ? sampleGreeting.saudiExample
            : sampleGreeting.egyptianExample;
        setCustomPhrase(startInput);
        setTranslatedResult({
          egyptian: sampleGreeting.egyptianExample,
          target: sampleGreeting.saudiExample,
          targetPronunciation: sampleGreeting.targetPronunciation,
          english: enSample.example,
          meaningNote: sampleGreeting.funTip,
        });
      }
    }
    setTranslateError(null);
    setQuizChoice(null);
    setQuizScore(0);
    setQuizAnswered(0);
    setQuizCombo(0);
  }, [activeCountryName, localized, locale.key]);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localized.words.filter((w) => {
      const catMatch = selectedCategory === 'الكل' || w.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.saudiWord.toLowerCase().includes(q) ||
        w.egyptianExample.toLowerCase().includes(q) ||
        w.saudiExample.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q)
      );
    });
  }, [localized.words, selectedCategory, searchQuery]);

  const activeIndex = useMemo(() => {
    const idx = filteredWords.findIndex((w) => w.id === selectedWordId);
    return idx >= 0 ? idx : 0;
  }, [filteredWords, selectedWordId]);

  const activeWord = filteredWords[activeIndex] ?? localized.words[0];
  const isLearned = activeWord ? learnedWordIds.includes(activeWord.id) : false;
  const activeEnglish =
    activeWord && locale.key !== 'en'
      ? getEnglishForDialectWord(activeWord.id, activeWord.meaning)
      : null;

  useEffect(() => {
    if (!activeWord) return;
    const priorityQueue: Array<{
      text: string;
      dialect: 'eg' | 'sa' | 'en' | 'intl';
      lang?: string;
    }> = [{ text: `${activeWord.word}. ${activeWord.egyptianExample}`, dialect: 'eg' }];
    if (localized.isSaudi) {
      priorityQueue.push({
        text: `${activeWord.saudiWord}. ${activeWord.saudiExample}`,
        dialect: 'sa',
      });
    }
    if (activeEnglish) {
      priorityQueue.push({
        text: `${activeEnglish.word}. ${activeEnglish.example}`,
        dialect: 'en',
      });
    }
    void prefetchDialectBatch(priorityQueue, 1);
  }, [activeWord, localized.isSaudi, activeEnglish]);

  function handleNextWord() {
    if (filteredWords.length === 0) return;
    const nextIdx = (activeIndex + 1) % filteredWords.length;
    setSelectedWordId(filteredWords[nextIdx].id);
    setAudioNote(null);
  }

  function handlePrevWord() {
    if (filteredWords.length === 0) return;
    const prevIdx = (activeIndex - 1 + filteredWords.length) % filteredWords.length;
    setSelectedWordId(filteredWords[prevIdx].id);
    setAudioNote(null);
  }

  async function handleSpeakEgyptian(text: string) {
    setAudioNote(null);
    if (speakingChannel === 'eg') {
      stopSpeechPlayback();
      setSpeakingChannel(null);
      return;
    }
    setSpeakingChannel('eg');
    const result = await speakDialectPhrase({
      text,
      dialect: 'eg',
      onFallbackNote: (note) => setAudioNote(note),
    });
    if (result !== 'cancelled') {
      setSpeakingChannel((prev) => (prev === 'eg' ? null : prev));
    }
  }

  function resolveEffectiveTargetLang(): string {
    if (localized.isSaudi) return 'ar-SA';
    const raw = (localized.speechLang || '').trim();
    if (raw && !raw.toLowerCase().startsWith('ar')) return raw;
    if (locale.ttsLang && !locale.ttsLang.toLowerCase().startsWith('ar')) return locale.ttsLang;
    return raw || 'en-US';
  }

  async function handleSpeakTarget(nativeText: string, arabicPronunciation: string) {
    setAudioNote(null);
    if (speakingChannel === 'target') {
      stopSpeechPlayback();
      setSpeakingChannel(null);
      return;
    }
    setSpeakingChannel('target');
    const effectiveLang = resolveEffectiveTargetLang();
    const isTargetArabic = effectiveLang.toLowerCase().startsWith('ar');
    const safePron =
      isTargetArabic || !/[\u0400-\u04FF]/.test(arabicPronunciation)
        ? arabicPronunciation
        : nativeText;
    const result = await speakWorldTargetPhrase({
      nativeText,
      arabicPronunciation: safePron,
      speechLang: effectiveLang,
      onFallbackNote: (note) => setAudioNote(note),
    });
    if (result !== 'cancelled') {
      setSpeakingChannel((prev) => (prev === 'target' ? null : prev));
    }
  }

  async function handleSpeakEnglish(englishText: string) {
    setAudioNote(null);
    if (speakingChannel === 'en') {
      stopSpeechPlayback();
      setSpeakingChannel(null);
      return;
    }
    setSpeakingChannel('en');
    const result = await speakEnglishPhrase(englishText, (note) => setAudioNote(note));
    if (result !== 'cancelled') {
      setSpeakingChannel((prev) => (prev === 'en' ? null : prev));
    }
  }

  async function handleSpeakDetectedInput(text: string, detectedLang?: string) {
    setAudioNote(null);
    if (speakingChannel === 'detected') {
      stopSpeechPlayback();
      setSpeakingChannel(null);
      return;
    }
    setSpeakingChannel('detected');
    const langLower = (detectedLang || '').toLowerCase();
    let res: 'api' | 'speech' | 'fallback' | 'cancelled';
    if (langLower.startsWith('ar')) {
      res = await speakDialectPhrase({
        text,
        dialect: langLower.includes('sa') ? 'sa' : 'eg',
      });
    } else if (langLower.startsWith('en')) {
      res = await speakDialectPhrase({ text, dialect: 'en' });
    } else {
      res = await speakDialectPhrase({
        text,
        dialect: 'intl',
        lang: detectedLang || 'fr-FR',
      });
    }
    if (res !== 'cancelled') {
      setSpeakingChannel((prev) => (prev === 'detected' ? null : prev));
    }
  }

  async function handleCompareBoth(
    egyptianText: string,
    targetNative: string,
    targetArabic: string
  ) {
    setAudioNote(null);
    if (speakingChannel === 'compare') {
      stopSpeechPlayback();
      setSpeakingChannel(null);
      return;
    }
    setSpeakingChannel('compare');
    const first = await speakDialectPhrase({
      text: egyptianText,
      dialect: 'eg',
    });
    if (first === 'cancelled') return;
    await new Promise((r) => setTimeout(r, 250));
    const effectiveLang = resolveEffectiveTargetLang();
    const second = await speakWorldTargetPhrase({
      nativeText: targetNative,
      arabicPronunciation: targetArabic,
      speechLang: effectiveLang,
      onFallbackNote: (note) => setAudioNote(note),
    });
    if (second !== 'cancelled') {
      setSpeakingChannel((prev) => (prev === 'compare' ? null : prev));
    }
  }

  async function runTranslate(phraseText: string) {
    const clean = phraseText.trim();
    if (!clean || translating) return;
    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await fetch('/api/translate-dialect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phrase: clean,
          targetCountry: activeCountryName,
          siteLanguage: locale.aiLanguageName,
        }),
      });
      const data = (await res.json()) as {
        detectedLanguage?: string;
        egyptian?: string;
        saudi?: string;
        targetText?: string;
        targetPronunciation?: string;
        english?: string;
        meaningNote?: string;
        error?: string;
      };
      const targetOut = data.targetText || data.saudi;
      if (!res.ok || !data.egyptian || !targetOut) {
        throw new Error(data.error || common.tryAgain);
      }
      const nextRes = {
        detectedLanguage: data.detectedLanguage,
        egyptian: data.egyptian,
        target: targetOut,
        targetPronunciation: data.targetPronunciation,
        english: data.english,
        meaningNote: data.meaningNote || '',
      };
      setTranslatedResult(nextRes);
      prefetchDialectPhrase({ text: nextRes.egyptian, dialect: 'eg' });
      const effLang = resolveEffectiveTargetLang();
      if (localized.isSaudi) {
        prefetchDialectPhrase({ text: nextRes.target, dialect: 'sa' });
      } else if (effLang.toLowerCase().startsWith('en')) {
        prefetchDialectPhrase({ text: nextRes.target, dialect: 'en' });
      } else if (!effLang.toLowerCase().startsWith('ar')) {
        prefetchDialectPhrase({ text: nextRes.target, dialect: 'intl', lang: effLang });
      }
      if (nextRes.english) {
        prefetchDialectPhrase({ text: nextRes.english, dialect: 'en' });
      }
      playSuccessChime();
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : common.tryAgain);
    } finally {
      setTranslating(false);
    }
  }

  function handleTranslateSubmit(e: FormEvent) {
    e.preventDefault();
    void runTranslate(customPhrase);
  }

  const quickPhrasesList = useMemo(() => {
    if (locale.key === 'sa' && localized.isSaudi) return DEFAULT_SAUDI_QUICK_PHRASES;
    if (localized.situations && localized.situations.length > 0) {
      return localized.situations.slice(0, 3).map((s) => s.target || s.egyptian);
    }
    return [
      'إزيك يا صاحبي؟ عامل إيه؟',
      'لو سمحت عايز كوباية مية',
      'تسلم إيدك وشكراً جداً',
    ];
  }, [localized, locale.key]);

  const quizWord = localized.words[quizIndex % localized.words.length];
  const askTargetMode = quizIndex % 2 === 1;
  useEffect(() => {
    if (mode !== 'quiz' || !quizWord) return;
    if (askTargetMode) {
      prefetchDialectPhrase({ text: quizWord.egyptianExample, dialect: 'eg' });
    } else if (localized.isSaudi) {
      prefetchDialectPhrase({ text: quizWord.saudiExample, dialect: 'sa' });
    }
  }, [mode, quizWord, askTargetMode, localized.isSaudi]);

  const quizOptions = useMemo(() => {
    if (!quizWord) return [];
    const others = localized.words.filter((w) => w.id !== quizWord.id).slice(0, 2);
    const list = [quizWord, ...others];
    const shift = quizIndex % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [localized.words, quizWord, quizIndex]);

  return (
    <div className="space-y-6">
      <IllustratedBanner
        src="/src/assets/images/banner_dialect_bridge_1797590989709.jpg"
        alt={fmt(t.titleFmt, { country: displayCountry })}
        heightClass="h-44 sm:h-52"
        eyebrow={t.eyebrow}
        title={fmt(t.titleFmt, { country: displayCountry })}
        subtitle={fmt(t.subtitleFmt, { country: displayCountry })}
      />

      {/* 3-Mode Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t.eyebrow}
          className="inline-flex flex-wrap items-center gap-1 self-start rounded-2xl border border-[#E2E4E0] bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cards'}
            onClick={() => setMode('cards')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
              mode === 'cards'
                ? 'bg-[#0E6870] text-white'
                : 'text-slate-600 hover:text-[#0D2B30]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.tabCards}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'translator'}
            onClick={() => setMode('translator')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
              mode === 'translator'
                ? 'bg-[#0E6870] text-white'
                : 'text-slate-600 hover:text-[#0D2B30]'
            }`}
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.tabTranslator}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quiz'}
            onClick={() => {
              setMode('quiz');
              setQuizChoice(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
              mode === 'quiz'
                ? 'bg-[#0E6870] text-white'
                : 'text-slate-600 hover:text-[#0D2B30]'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.tabQuiz}</span>
          </button>
        </div>

        {loadingCountryDialect && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E6870]/20 bg-[#F0F4F4] px-3 py-1.5 text-xs font-bold text-[#0E6870]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>{fmt(t.preparingCountry, { country: displayCountry })}</span>
          </span>
        )}
      </div>

      {/* Category Filter for Cards Mode */}
      {mode === 'cards' && (
        <div role="tablist" aria-label={t.yourWords} className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  const first =
                    category === 'الكل'
                      ? localized.words[0]
                      : localized.words.find((w) => w.category === category);
                  if (first) setSelectedWordId(first.id);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0E6870] text-white'
                    : 'border border-[#E2E4E0] bg-white text-slate-600 hover:border-[#0E6870]/25 hover:text-[#0D2B30]'
                }`}
              >
                {t.categories[category] ?? category}
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 1: Cards Comparison */}
      {mode === 'cards' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <aside
              aria-label={t.yourWords}
              className="rounded-3xl border border-[#E2E4E0] bg-white p-5 lg:col-span-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-extrabold text-[#0D2B30]">
                  {t.yourWords}
                </h2>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {learnedWordIds.length} / {localized.words.length}
                </span>
              </div>

              <div className="relative mt-3">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="dialect-search" className="sr-only">
                  {fmt(t.searchPlaceholder, { label: displayCountry })}
                </label>
                <input
                  id="dialect-search"
                  name="dialect_search_field"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={fmt(t.searchPlaceholder, { label: displayCountry })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F6F2] py-2 ps-9 pe-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-3 max-h-[360px] space-y-1.5 overflow-y-auto pe-1">
                {filteredWords.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">{t.noWordsFound}</p>
                ) : (
                  filteredWords.map((word) => {
                    const learned = learnedWordIds.includes(word.id);
                    const selected = activeWord?.id === word.id;
                    return (
                      <button
                        key={word.id}
                        type="button"
                        onMouseEnter={() => {
                          prefetchDialectPhrase({
                            text: `${word.word}. ${word.egyptianExample}`,
                            dialect: 'eg',
                          });
                        }}
                        onClick={() => {
                          setSelectedWordId(word.id);
                          setAudioNote(null);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-start transition-colors ${
                          selected
                            ? 'bg-[#F7F6F2] ring-1 ring-[#0E6870]/25'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate font-display text-sm font-bold text-[#0D2B30]">
                          {word.word}{' '}
                          <span className="font-normal text-xs text-slate-400">
                            ({word.saudiWord})
                          </span>
                        </span>
                        <span
                          className={`shrink-0 text-xs font-bold ${
                            learned ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        >
                          {learned ? t.learnedTag : t.newTag}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {activeWord && (
              <section
                aria-label={activeWord.word}
                className="rounded-3xl border border-[#E2E4E0] bg-white p-6 sm:p-8 lg:col-span-8"
              >
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-400">
                    {t.categories[activeWord.category] ?? activeWord.category} · {activeWord.meaning}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                    <h2 className="font-display text-3xl font-extrabold text-[#0D2B30] sm:text-5xl">
                      {activeWord.word}
                    </h2>
                    <ArrowLeftRight
                      className="h-5 w-5 shrink-0 text-amber-500"
                      aria-hidden="true"
                    />
                    <span className="font-display text-2xl font-bold text-[#0E6870] sm:text-3xl">
                      {activeWord.saudiWord}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakEgyptian(
                          `${activeWord.word}. ${activeWord.egyptianExample}`
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                        speakingChannel === 'eg'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-[#F7F6F2] text-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {speakingChannel === 'eg' ? common.stopAudio : common.listenEgyptian}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakTarget(
                          activeWord.saudiWord,
                          `${activeWord.targetPronunciation ?? activeWord.saudiWord}. ${activeWord.saudiExample}`
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                        speakingChannel === 'target'
                          ? 'border-[#0E6870] bg-[#F0F4F4] text-[#0E6870]'
                          : 'border-slate-200 bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/45'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {speakingChannel === 'target' ? common.stopAudio : common.listenLocal}
                      </span>
                    </button>

                    {activeEnglish && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleSpeakEnglish(
                            `${activeEnglish.word}. ${activeEnglish.example}`
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                          speakingChannel === 'en'
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-[#F7F6F2] text-sky-900 hover:border-sky-400'
                        }`}
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {speakingChannel === 'en' ? common.stopAudio : common.listenEnglish}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        void handleCompareBoth(
                          `${activeWord.word}. ${activeWord.egyptianExample}`,
                          activeWord.saudiWord,
                          `${activeWord.targetPronunciation ?? activeWord.saudiWord}. ${activeWord.saudiExample}`
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                        speakingChannel === 'compare'
                          ? 'border-[#0E6870] bg-[#0E6870] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {speakingChannel === 'compare'
                          ? t.stopCompareBtn
                          : t.compareBothBtn}
                      </span>
                    </button>
                  </div>

                  {audioNote && <p className="mt-2 text-xs text-slate-500">{audioNote}</p>}
                </div>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col justify-between rounded-2xl bg-[#ECFDF5] p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-emerald-700">
                          {t.inEgyptLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleSpeakEgyptian(activeWord.egyptianExample)}
                          aria-label={activeWord.egyptianExample}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-white"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.egPronounceBtn}</span>
                        </button>
                      </div>
                      <p className="mt-2.5 font-display text-lg font-bold text-[#0D2B30]">
                        {activeWord.egyptianExample}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl bg-[#F2F6F6] p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-[#0E6870]">{displayCountry}</p>
                        <button
                          type="button"
                          onClick={() => {
                            const hasNonArabic = /[^\u0600-\u06FF\s\d.,!?؟،؛:"«»()\-—]/.test(
                              activeWord.saudiExample
                            );
                            const safeNative = hasNonArabic
                              ? activeWord.saudiExample
                              : activeWord.saudiWord;
                            void handleSpeakTarget(
                              safeNative,
                              activeWord.targetPronunciation ?? activeWord.saudiExample
                            );
                          }}
                          aria-label={activeWord.saudiExample}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#0E6870] hover:bg-white"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{fmt(t.localPronounceBtn, { label: displayCountry })}</span>
                        </button>
                      </div>
                      <p className="mt-2.5 font-display text-lg font-bold text-[#0D2B30]">
                        {activeWord.saudiExample}
                      </p>
                    </div>
                  </div>
                </div>

                {activeEnglish && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-sky-800">{t.englishBadge}</p>
                      <p
                        dir="ltr"
                        className="mt-1 font-display text-base font-extrabold text-[#0D2B30] text-start"
                      >
                        {activeEnglish.word}
                      </p>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-xs font-medium text-slate-600 text-start"
                      >
                        {activeEnglish.example}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakEnglish(
                          `${activeEnglish.word}. ${activeEnglish.example}`
                        )
                      }
                      aria-label={activeEnglish.example}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-sky-900 shadow-2xs hover:bg-sky-100/70"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.enPronounceBtn}</span>
                    </button>
                  </div>
                )}

                <p className="mt-4 rounded-2xl bg-[#F7F6F2] px-4 py-3 text-xs leading-relaxed text-slate-600">
                  <span className="font-bold text-slate-800">{t.funTipPrefix} </span>
                  {activeWord.funTip}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrevWord}
                    aria-label={t.prevBtn}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <ChevronRight className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
                    <span>{t.prevBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isLearned) playSuccessChime();
                      onMarkLearned(activeWord.id);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-extrabold transition-colors ${
                      isLearned
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#10B981] text-white hover:bg-emerald-600'
                    }`}
                  >
                    {isLearned && <Check className="h-4 w-4" aria-hidden="true" />}
                    <span>{isLearned ? t.savedBtn : t.savePointsBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextWord}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0E6870] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#094F56]"
                  >
                    <span>{t.nextBtn}</span>
                    <ChevronLeft className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </section>
            )}
          </div>

          {localized.situations && localized.situations.length > 0 && (
            <section
              aria-label={fmt(t.situationsHeadingFmt, { country: displayCountry })}
              className="rounded-3xl border border-[#E2E4E0] bg-white p-5 sm:p-6"
            >
              <h2 className="font-display text-base font-extrabold text-[#0D2B30]">
                {fmt(t.situationsHeadingFmt, { country: displayCountry })}
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {localized.situations.map((sit) => (
                  <div
                    key={sit.situation}
                    className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4"
                  >
                    <p className="text-[11px] font-extrabold text-[#0E6870]">
                      {sit.situation}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-emerald-800">
                      {t.egCardLabel}: {sit.egyptian}
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#0D2B30]">
                      {displayCountry}: {sit.target}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Mode 2: Live Multilingual Dialect & Language Translator */}
      {mode === 'translator' && (
        <section
          aria-label={t.tabTranslator}
          className="rounded-3xl border border-[#E2E4E0] bg-white p-6 sm:p-8"
        >
          <div className="max-w-3xl">
            <h2 className="font-display text-xl font-extrabold text-[#0D2B30]">
              {t.translatorTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {fmt(t.translatorSubtitle, { country: displayCountry })}
            </p>
          </div>

          <form
            onSubmit={handleTranslateSubmit}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="custom-dialect-input" className="sr-only">
              {t.translatorPlaceholder}
            </label>
            <input
              id="custom-dialect-input"
              name="dialect_translate_field"
              type="text"
              dir="auto"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              value={customPhrase}
              onChange={(e) => setCustomPhrase(e.target.value)}
              placeholder={t.translatorPlaceholder}
              className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-[#F7F6F2] px-4 py-3 text-sm text-[#0D2B30] focus:border-[#0E6870] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={translating || !customPhrase.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#0E6870] px-6 py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#094F56] disabled:opacity-50"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span>{translating ? t.translatingBtn : t.translateBtn}</span>
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-2">
            {quickPhrasesList.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setCustomPhrase(sample);
                  void runTranslate(sample);
                }}
                className="rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]"
              >
                {sample}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCustomPhrase(FRENCH_TEST_SAMPLE);
                void runTranslate(FRENCH_TEST_SAMPLE);
              }}
              className="rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-xs font-bold text-sky-900 hover:border-sky-400"
            >
              {t.quickFrenchBtn}
            </button>
          </div>

          {translateError && (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
              {translateError}
            </p>
          )}

          {/* Side-by-Side Live Results */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl bg-[#ECFDF5] p-5">
              <div>
                <p className="text-xs font-extrabold text-emerald-700">{t.egCardLabel}</p>
                <p className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#0D2B30]">
                  {translatedResult.egyptian}
                </p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => void handleSpeakEgyptian(translatedResult.egyptian)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs hover:bg-emerald-100/60"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {speakingChannel === 'eg' ? common.stopAudio : common.listenEgyptian}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-[#F2F6F6] p-5">
              <div>
                <p className="text-xs font-extrabold text-[#0E6870]">{displayCountry}</p>
                <p className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#0D2B30]">
                  {translatedResult.target}
                </p>
                {locale.dir === 'rtl' &&
                  translatedResult.targetPronunciation &&
                  translatedResult.targetPronunciation !== translatedResult.target &&
                  !/[\u0400-\u04FF]/.test(translatedResult.targetPronunciation) && (
                    <p className="mt-1 text-xs font-bold text-[#0E6870]">
                      {translatedResult.targetPronunciation}
                    </p>
                  )}
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    void handleSpeakTarget(
                      translatedResult.target,
                      translatedResult.targetPronunciation ?? translatedResult.target
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0E6870] shadow-2xs hover:bg-[#E1ECEC]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {speakingChannel === 'target' ? common.stopAudio : common.listenLocal}
                  </span>
                </button>
              </div>
            </div>

            {translatedResult.english && locale.key !== 'en' && (
              <div className="flex flex-col justify-between rounded-2xl bg-sky-50 p-5">
                <div>
                  <p className="text-xs font-extrabold text-sky-800">{t.enCardLabel}</p>
                  <p
                    dir="ltr"
                    className="mt-2 font-display text-lg sm:text-xl font-extrabold text-[#0D2B30] text-start"
                  >
                    {translatedResult.english}
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => void handleSpeakEnglish(translatedResult.english!)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-sky-900 shadow-2xs hover:bg-sky-100/60"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {speakingChannel === 'en' ? common.stopAudio : common.listenEnglish}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F6F2] px-4 py-3">
            <p className="text-xs leading-relaxed text-slate-600">
              {translatedResult.meaningNote && (
                <>
                  <strong className="text-[#0D2B30]">{t.notePrefix} </strong>
                  {translatedResult.meaningNote}
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {translatedResult.detectedLanguage && customPhrase.trim() && (
                <button
                  type="button"
                  onClick={() =>
                    void handleSpeakDetectedInput(
                      customPhrase.trim(),
                      translatedResult.detectedLanguage
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-[#0E6870]/45"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {speakingChannel === 'detected'
                      ? common.stopAudio
                      : `${t.detectedInputListenBtn} (${translatedResult.detectedLanguage})`}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  void handleCompareBoth(
                    translatedResult.egyptian,
                    translatedResult.target,
                    translatedResult.targetPronunciation ?? translatedResult.target
                  )
                }
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0E6870] px-4 py-2 text-xs font-bold text-white hover:bg-[#094F56]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {speakingChannel === 'compare' ? t.stopCompareBtn : t.compareSeqBtn}
                </span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mode 3: Bidirectional Quiz */}
      {mode === 'quiz' && quizWord && (
        <section
          aria-label={t.tabQuiz}
          className="mx-auto max-w-2xl rounded-3xl border border-[#E2E4E0] bg-white p-7 text-center shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500">
            <span className="text-[#0E6870]">
              {askTargetMode
                ? fmt(t.quizFromEg, { country: displayCountry })
                : fmt(t.quizToEg, { country: displayCountry })}
            </span>
            <div className="flex items-center gap-4 tabular-nums">
              {quizCombo > 0 && (
                <span className="inline-flex items-center gap-1 text-orange-600">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fmt(t.streakFmt, { n: quizCombo })}</span>
                </span>
              )}
              <span>
                {t.scoreLabel} {quizScore} / {quizAnswered}
              </span>
            </div>
          </div>

          <h2 className="mt-4 font-display text-xl font-extrabold text-[#0D2B30]">
            {askTargetMode
              ? fmt(t.quizAskEg, { phrase: quizWord.egyptianExample })
              : fmt(t.quizAskLocal, { badge: displayCountry, phrase: quizWord.saudiExample })}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {askTargetMode ? fmt(t.quizFromEg, { country: displayCountry }) : t.quizGuessEg}
          </p>

          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (askTargetMode) {
                  void handleSpeakEgyptian(quizWord.egyptianExample);
                } else {
                  void handleSpeakTarget(
                    quizWord.saudiExample,
                    quizWord.targetPronunciation ?? quizWord.saudiExample
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F7F6F2] px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{askTargetMode ? common.listenEgyptian : common.listenLocal}</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {quizOptions.map((opt) => {
              const isSelected = quizChoice === opt.id;
              const isCorrect = opt.id === quizWord.id;
              let btnStyle =
                'border-slate-200 bg-[#F7F6F2] text-slate-800 hover:border-[#0E6870]/45';
              if (quizChoice) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                } else if (isSelected) {
                  btnStyle = 'border-rose-400 bg-rose-50 text-rose-800';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(quizChoice)}
                  onClick={() => {
                    setQuizChoice(opt.id);
                    setQuizAnswered((n) => n + 1);
                    if (opt.id === quizWord.id) {
                      setQuizScore((s) => s + 1);
                      setQuizCombo((c) => c + 1);
                      playSuccessChime();
                      onMarkLearned(quizWord.id);
                    } else {
                      setQuizCombo(0);
                      playSoftMissTone();
                    }
                  }}
                  className={`rounded-2xl border px-4 py-4 font-display text-base sm:text-lg font-extrabold transition-colors ${btnStyle}`}
                >
                  {askTargetMode ? opt.saudiWord : opt.word}
                </button>
              );
            })}
          </div>

          {quizChoice && (
            <div className="mt-6 space-y-3">
              <p
                className={`text-sm font-bold ${
                  quizChoice === quizWord.id ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {quizChoice === quizWord.id
                  ? fmt(t.quizCorrectFmt, {
                      eg: quizWord.word,
                      label: displayCountry,
                      target: quizWord.saudiWord,
                    })
                  : fmt(t.quizWrongFmt, {
                      eg: quizWord.word,
                      label: displayCountry,
                      target: quizWord.saudiWord,
                    })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIndex((i) => i + 1);
                  setQuizChoice(null);
                }}
                className="rounded-xl bg-[#0E6870] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#094F56]"
              >
                {t.quizNextBtn}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
