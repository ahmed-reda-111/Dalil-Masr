import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Flame,
  Leaf,
  MapPin,
  Quote,
  Sparkles,
  Star,
  Utensils,
  Volume2,
} from 'lucide-react';
import {
  DISHES,
  DREAM_OPTIONS,
  ECO_ISSUES,
  LANDMARKS,
  TRADITIONS,
} from '../data/content';
import { localizeDialectWordsForCountry } from '../data/countryDialects';
import {
  PURE_EN_WORDS,
  PURE_FR_WORDS,
  PURE_ZH_WORDS,
} from '../data/dialectLocalizer';
import {
  fmt,
  getLocalizedDish,
  getLocalizedDream,
  getLocalizedEcoIssue,
  getLocalizedEcoReadiness,
  getLocalizedGreeting,
  getLocalizedLandmark,
  getLocalizedProgressLevel,
  getLocalizedSectionTitle,
  getLocalizedTradition,
  localizeCityName,
  localizeCountryName,
  localizeOriginName,
  pickLocalizedProverb,
  useSiteLocale,
} from '../data/siteLocale';
import type { AppTab, DialectWord, UserProfile, UserProgress } from '../types/app';
import { calculateOverallPercent, type ContentTotals } from '../utils/progressLogic';
import { playSuccessChime } from '../utils/soundFx';
import {
  extractNativeScriptPhrase,
  speakDialectPhrase,
  speakWorldTargetPhrase,
  stopSpeechPlayback,
} from '../utils/speechPlayer';
import { NileOrnamentDivider, SectionCornerGeometry } from './CulturalShapes';
import { IllustratedBanner } from './IllustratedBanner';
import { ProfileAvatar } from './ProfileAvatar';

interface HomeViewProps {
  profile: UserProfile;
  progress: UserProgress;
  totals: ContentTotals;
  wordOfTheDay: DialectWord | null;
  onNavigate: (tab: AppTab) => void;
  onLearnWordOfDay: (wordId: string) => void;
}

export function HomeView({
  profile,
  progress,
  totals,
  wordOfTheDay,
  onNavigate,
  onLearnWordOfDay,
}: HomeViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.home;
  const common = locale.ui.common;

  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeechPlayback();
    };
  }, []);

  const now = new Date();
  const greeting = getLocalizedGreeting(now.getHours(), profile.name, locale);
  const proverb = pickLocalizedProverb(now.getDate(), locale);
  const overallPercent = calculateOverallPercent(progress, totals);
  const levelInfo = getLocalizedProgressLevel(progress.points, locale);
  const ecoReadiness = getLocalizedEcoReadiness(progress.ecoSim, locale);
  const completedEcoCount = progress.completedEcoIds?.length ?? 0;

  const rawDream = DREAM_OPTIONS.find((d) => d.id === profile.dreamId) ?? DREAM_OPTIONS[0];
  const currentDream = getLocalizedDream(rawDream, locale);

  const isWordLearned = wordOfTheDay
    ? progress.learnedWordIds.includes(wordOfTheDay.id)
    : false;

  const localizedWotdBundle = localizeDialectWordsForCountry(
    wordOfTheDay ? [wordOfTheDay] : [],
    profile.country
  );
  const rawWotd = localizedWotdBundle.words[0] ?? wordOfTheDay;

  const pureOverride =
    rawWotd && locale.key === 'zh'
      ? PURE_ZH_WORDS[rawWotd.id]
      : rawWotd && locale.key === 'fr'
      ? PURE_FR_WORDS[rawWotd.id]
      : rawWotd && locale.key === 'en'
      ? PURE_EN_WORDS[rawWotd.id]
      : undefined;

  const wotdTargetWord =
    locale.dynamicHome?.wotdWord || pureOverride?.targetWord || rawWotd?.saudiWord || 'الحين';
  const wotdTargetExample =
    locale.dynamicHome?.wotdExample || pureOverride?.targetExample || rawWotd?.saudiExample || '';

  const rawNextEco = ECO_ISSUES.find(
    (e) => !(progress.completedEcoIds ?? []).includes(e.id)
  );
  const nextEco = rawNextEco ? getLocalizedEcoIssue(rawNextEco, locale) : null;
  const rawNextDish = DISHES.find((d) => !progress.completedDishIds.includes(d.id));
  const nextDish = rawNextDish ? getLocalizedDish(rawNextDish, locale) : null;
  const rawNextTrad = TRADITIONS.find(
    (tr) => !progress.completedTraditionIds.includes(tr.id)
  );
  const nextTrad = rawNextTrad ? getLocalizedTradition(rawNextTrad, locale) : null;
  const rawNextPlace = LANDMARKS.find(
    (l) => !progress.dreamTripPlaceIds.includes(l.id)
  );
  const nextPlace = rawNextPlace ? getLocalizedLandmark(rawNextPlace, locale) : null;

  const dailyChallenge = nextEco
    ? {
        label: t.dailyChallengeLabelEco,
        title: `${nextEco.title} (+${nextEco.points} ${common.pointsUnit})`,
        tab: 'egypt2050' as AppTab,
        cta: t.dailyChallengeOpenEgypt2050,
      }
    : nextDish
    ? {
        label: t.dailyChallengeLabelFood,
        title: `${nextDish.name} (+${nextDish.points} ${common.pointsUnit})`,
        tab: 'akl' as AppTab,
        cta: locale.ui.nav.akl,
      }
    : nextTrad
    ? {
        label: t.dailyChallengeLabelTrad,
        title: `${nextTrad.title} (+${nextTrad.points} ${common.pointsUnit})`,
        tab: 'adat' as AppTab,
        cta: locale.ui.nav.adat,
      }
    : nextPlace
    ? {
        label: t.dailyChallengeLabelMap,
        title: nextPlace.name,
        tab: 'amaken' as AppTab,
        cta: locale.ui.nav.amaken,
      }
    : {
        label: t.dailyChallengeDoneLabel,
        title: t.dailyChallengeDoneTitle,
        tab: 'mosa3ed' as AppTab,
        cta: t.dailyChallengeDoneBtn,
      };

  const sectionCards: Array<{
    id: AppTab;
    title: string;
    doneCount: number;
    totalCount: number;
    countText: string;
    barClass: string;
    icon: typeof BookOpen;
    tintClass: string;
    shape: 'waves' | 'dome' | 'lantern' | 'pyramids';
    shapeColor: string;
  }> = [
    {
      id: 'lahga',
      title: t.wordSectionLabel,
      doneCount: progress.learnedWordIds.length,
      totalCount: totals.words,
      countText: fmt(t.itemsCountWords, {
        done: progress.learnedWordIds.length,
        total: totals.words,
      }),
      barClass: 'bg-sky-500',
      icon: BookOpen,
      tintClass: 'bg-sky-50 text-sky-700',
      shape: 'waves',
      shapeColor: 'text-sky-500/15',
    },
    {
      id: 'akl',
      title: t.foodSectionTitle,
      doneCount: progress.completedDishIds.length,
      totalCount: totals.dishes,
      countText: fmt(t.itemsCountDishes, {
        done: progress.completedDishIds.length,
        total: totals.dishes,
      }),
      barClass: 'bg-rose-500',
      icon: Utensils,
      tintClass: 'bg-rose-50 text-rose-700',
      shape: 'dome',
      shapeColor: 'text-rose-500/15',
    },
    {
      id: 'adat',
      title: t.traditionsSectionTitle,
      doneCount: progress.completedTraditionIds.length,
      totalCount: totals.traditions,
      countText: fmt(t.itemsCountTraditions, {
        done: progress.completedTraditionIds.length,
        total: totals.traditions,
      }),
      barClass: 'bg-rose-500',
      icon: Sparkles,
      tintClass: 'bg-[#F0F4F4] text-[#0E6870]',
      shape: 'lantern',
      shapeColor: 'text-amber-500/15',
    },
    {
      id: 'amaken',
      title: t.placesSectionTitle,
      doneCount: progress.dreamTripPlaceIds.length,
      totalCount: totals.landmarks,
      countText: fmt(t.itemsCountPlaces, {
        done: progress.dreamTripPlaceIds.length,
        total: totals.landmarks,
      }),
      barClass: 'bg-emerald-500',
      icon: MapPin,
      tintClass: 'bg-emerald-50 text-emerald-700',
      shape: 'pyramids',
      shapeColor: 'text-emerald-500/15',
    },
  ];

  async function playAudio(key: string, text: string, side: 'eg' | 'local') {
    if (speakingKey === key) {
      stopSpeechPlayback();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    let res: 'api' | 'speech' | 'fallback' | 'cancelled' = 'fallback';
    if (side === 'eg') {
      res = await speakDialectPhrase({ text, dialect: 'eg' });
    } else if (locale.ttsDialect === 'sa' || locale.ttsDialect === 'eg') {
      res = await speakDialectPhrase({ text, dialect: locale.ttsDialect });
    } else if (locale.key === 'en') {
      res = await speakDialectPhrase({ text, dialect: 'en' });
    } else {
      const cleanNative = extractNativeScriptPhrase(text) || text;
      res = await speakWorldTargetPhrase({
        nativeText: cleanNative,
        arabicPronunciation: cleanNative,
        speechLang: locale.ttsLang,
      });
    }
    if (res !== 'cancelled') {
      setSpeakingKey((prev) => (prev === key ? null : prev));
    }
  }

  const displayCountry = localizeCountryName(profile.country || 'السعودية', locale);
  const displayCity = localizeCityName(profile.saudiCity, locale);
  const locationSummary = displayCountry
    ? `${displayCity} (${displayCountry})`
    : displayCity;

  return (
    <div className="space-y-6">
      {/* Editorial Cultural Bridge Hero */}
      <IllustratedBanner
        src="/src/assets/images/hero_masr_saudi_bridge_1796897474335.jpg"
        alt={locale.ui.brandName}
        heightClass="h-56 sm:h-64"
        eyebrow={fmt(t.heroEyebrow, {
          location: locationSummary,
          origin: localizeOriginName(profile.egyptianOrigin, locale),
          level: levelInfo.level,
          levelTitle: levelInfo.title,
        })}
        title={greeting}
        subtitle={t.heroSubtitle}
        action={
          <button
            type="button"
            onClick={() => onNavigate(progress.lastSection)}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0E6870] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs transition-colors hover:bg-[#094F56]"
          >
            <span>{t.continueBtn}</span>
            <ArrowLeft className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
          </button>
        }
      />

      {/* Streak + Points + Overall Progress Strip */}
      <section
        aria-label={locale.ui.nav.home}
        className="flex flex-col gap-4 rounded-3xl border border-[#E2E4E0] bg-white p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => onNavigate('me')}
            className="flex items-center gap-2.5 rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] py-1.5 ps-1.5 pe-3 text-start transition-colors hover:border-[#0E6870]/45"
            title={locale.ui.profile.changeAvatarBtn}
          >
            <ProfileAvatar
              name={profile.name}
              avatarId={profile.avatarId}
              avatarImage={profile.avatarImage}
              sizeClass="h-8 w-8"
              iconSizeClass="h-4 w-4"
              textSizeClass="text-xs"
            />
            <span className="text-xs font-extrabold text-slate-800">{profile.name}</span>
          </button>

          <div className="flex items-center gap-4 text-xs sm:text-sm font-bold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[#B4533C]">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>{progress.streakDays}</span>
            </span>
            <span className="h-4 w-px bg-[#E6D9C2]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-[#8C5E12]">
              <Star className="h-4 w-4" aria-hidden="true" />
              <span>{fmt(t.pointsLabel, { n: progress.points })}</span>
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2 lg:max-w-md">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-bold text-slate-700">
              {t.lastStationLabel}{' '}
              <span className="text-emerald-700">
                {getLocalizedSectionTitle(progress.lastSection, locale)}
              </span>
            </p>
            <span className="text-xs font-extrabold text-slate-700 tabular-nums">
              {fmt(t.percentCompleteLabel, { pct: overallPercent })}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={locale.ui.brandName}
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-500"
              style={{ width: `${Math.max(8, overallPercent)}%` }}
            />
          </div>
        </div>
      </section>

      <NileOrnamentDivider />

      {/* Main Split: Dual Word of the Day + Section Progress Grid & Egypt 2050 Spotlight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <section
          aria-labelledby="word-of-day-heading"
          className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCE4E4] bg-[#EFF5F5] p-6 lg:col-span-5"
        >
          <SectionCornerGeometry
            variant="sun"
            className="absolute -top-3 -end-3 h-24 w-32 text-amber-600/15"
          />
          <div>
            <p id="word-of-day-heading" className="text-xs font-bold text-[#8C5E12]">
              {t.wordOfDayHeading}
            </p>
            {locale.dir === 'ltr' ? (
              <>
                <div className="mt-3">
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0D2B30]">
                    {wotdTargetWord}
                  </h2>
                </div>
                {wotdTargetExample && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{wotdTargetExample}</p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      rawWotd &&
                      void playAudio('wotd-local', `${wotdTargetWord}. ${wotdTargetExample}`, 'local')
                    }
                    aria-pressed={speakingKey === 'wotd-local'}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      speakingKey === 'wotd-local'
                        ? 'bg-[#0E6870] text-white'
                        : 'bg-white/95 text-[#0E6870] hover:bg-white'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {speakingKey === 'wotd-local' ? common.stopAudio : common.listenLocal}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <h2 className="font-display text-4xl font-extrabold text-[#0D2B30]">
                    {rawWotd?.word ?? 'دلوقتي'}
                  </h2>
                  <span className="text-sm font-bold text-[#0E6870]">{wotdTargetWord}</span>
                </div>

                {rawWotd && (
                  <div className="mt-3 space-y-1 text-xs text-slate-700">
                    <p>
                      <strong className="text-emerald-800">
                        {locale.ui.dialect.egCardLabel}:{' '}
                      </strong>
                      {rawWotd.egyptianExample}
                    </p>
                    <p>
                      <strong className="text-[#0E6870]">{displayCountry}: </strong>
                      {wotdTargetExample}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      rawWotd &&
                      void playAudio(
                        'wotd-eg',
                        `${rawWotd.word}. ${rawWotd.egyptianExample}`,
                        'eg'
                      )
                    }
                    aria-pressed={speakingKey === 'wotd-eg'}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      speakingKey === 'wotd-eg'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white/95 text-emerald-800 hover:bg-white'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {speakingKey === 'wotd-eg' ? common.stopAudio : common.listenEgyptian}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      rawWotd &&
                      void playAudio('wotd-local', `${wotdTargetWord}. ${wotdTargetExample}`, 'local')
                    }
                    aria-pressed={speakingKey === 'wotd-local'}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      speakingKey === 'wotd-local'
                        ? 'bg-[#0E6870] text-white'
                        : 'bg-white/95 text-[#0E6870] hover:bg-white'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {speakingKey === 'wotd-local' ? common.stopAudio : common.listenLocal}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (wordOfTheDay) {
                  if (!isWordLearned) playSuccessChime();
                  onLearnWordOfDay(wordOfTheDay.id);
                } else {
                  onNavigate('lahga');
                }
              }}
              className="rounded-xl bg-[#0E6870] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs transition-colors hover:bg-[#094F56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              {isWordLearned ? t.learnedOpenBtn : t.learnBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lahga')}
              className="rounded-xl bg-white/80 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-white"
            >
              {t.openTranslatorBtn}
            </button>
          </div>
        </section>

        {/* Section Progress Cards + Featured Egypt 2050 Lab Card */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {sectionCards.map((card) => {
            const Icon = card.icon;
            const pct =
              card.totalCount > 0
                ? Math.min(100, Math.round((card.doneCount / card.totalCount) * 100))
                : 0;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group relative flex flex-col justify-between gap-3 overflow-hidden rounded-3xl border border-[#E2E4E0] bg-white p-5 text-start transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0E6870]/25 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                <SectionCornerGeometry
                  variant={card.shape}
                  className={`absolute -bottom-1 end-2 h-16 w-24 ${card.shapeColor} transition-transform duration-200 group-hover:scale-105`}
                />
                <div className="relative z-10 flex w-full items-center gap-3.5">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.tintClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-extrabold text-[#0D2B30] group-hover:text-[#0E6870]">
                      {card.title}
                    </h3>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs font-bold text-slate-500 tabular-nums">
                      <span>{card.countText}</span>
                      <span className="text-slate-700">{pct}%</span>
                    </div>
                  </div>
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-slate-300 transition-transform ltr:rotate-180 group-hover:-translate-x-1 ltr:group-hover:translate-x-1 group-hover:text-amber-600"
                    aria-hidden="true"
                  />
                </div>
                <div className="relative z-10 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${card.barClass}`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate('egypt2050')}
            className="group flex items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-sky-50/70 p-5 text-start transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm sm:col-span-2"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                <Leaf className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-emerald-700 tabular-nums">
                  {t.newBadge} ·{' '}
                  {fmt(t.ecoReadyFmt, {
                    pct: ecoReadiness.score,
                    done: completedEcoCount,
                    total: totals.ecoIssues ?? ECO_ISSUES.length,
                  })}
                </p>
                <h3 className="mt-0.5 font-display text-base sm:text-lg font-extrabold text-[#0D2B30] group-hover:text-emerald-800">
                  {t.egypt2050Title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">{t.egypt2050Subtitle}</p>
              </div>
            </div>
            <ArrowLeft
              className="h-5 w-5 shrink-0 text-emerald-500 transition-transform ltr:rotate-180 group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Bottom Row: Cultural Proverb + Daily Challenge + Future Dream */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="proverb-heading"
          className="flex flex-col justify-between rounded-3xl border border-[#E2E4E0] bg-white p-5"
        >
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
              <Quote className="h-3.5 w-3.5" aria-hidden="true" />
              <span id="proverb-heading">{t.proverbHeading}</span>
            </div>
            {locale.dir === 'ltr' ? (
              <p className="mt-2 font-display text-base font-extrabold text-[#0D2B30]">
                «{proverb.local}»
              </p>
            ) : (
              <>
                <p className="mt-2 font-display text-base font-extrabold text-[#0D2B30]">
                  {locale.ui.dialect.egCardLabel}: «{proverb.egyptian}»
                </p>
                <p className="mt-0.5 font-display text-sm font-bold text-[#0E6870]">
                  {displayCountry}: «{proverb.local}»
                </p>
              </>
            )}
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{proverb.lesson}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {locale.dir === 'rtl' && (
              <button
                type="button"
                onClick={() => void playAudio('prov-eg', proverb.egyptian, 'eg')}
                aria-pressed={speakingKey === 'prov-eg'}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  speakingKey === 'prov-eg'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-[#F7F6F2] text-emerald-800 hover:border-emerald-400'
                }`}
              >
                <Volume2 className="h-3 w-3" aria-hidden="true" />
                <span>{speakingKey === 'prov-eg' ? common.stopAudio : common.listenEgyptian}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void playAudio('prov-local', proverb.local, 'local')}
              aria-pressed={speakingKey === 'prov-local'}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                speakingKey === 'prov-local'
                  ? 'border-[#0E6870] bg-[#0E6870] text-white'
                  : 'border-slate-200 bg-[#F7F6F2] text-[#0E6870] hover:border-[#0E6870]/45'
              }`}
            >
              <Volume2 className="h-3 w-3" aria-hidden="true" />
              <span>
                {speakingKey === 'prov-local' ? common.stopAudio : common.listenLocal}
              </span>
            </button>
          </div>
        </section>

        <section
          aria-labelledby="daily-challenge-title"
          className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E2E4E0] bg-white p-5"
        >
          <div>
            <p id="daily-challenge-title" className="text-xs font-bold text-emerald-700">
              {dailyChallenge.label}
            </p>
            <h3 className="mt-2 font-display text-base font-extrabold text-[#0D2B30]">
              {dailyChallenge.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(dailyChallenge.tab)}
            className="self-start rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700"
          >
            {dailyChallenge.cta}
          </button>
        </section>

        <section
          aria-labelledby="future-dream-home"
          className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E2E4E0] bg-white p-5"
        >
          <div className="min-w-0">
            <p id="future-dream-home" className="text-xs font-bold text-[#0E6870]">
              {t.dreamHeading}
            </p>
            <h3 className="mt-2 font-display text-base font-extrabold text-[#0D2B30]">
              {fmt(t.dreamTitlePrefix, { dream: currentDream.title })}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {profile.dreamNote ? profile.dreamNote : currentDream.roleDescription}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('me')}
            className="self-start rounded-xl border border-slate-200 bg-[#F7F6F2] px-4 py-2 text-xs font-bold text-slate-800 transition-colors hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]"
          >
            {t.updateDreamBtn}
          </button>
        </section>
      </div>
    </div>
  );
}
