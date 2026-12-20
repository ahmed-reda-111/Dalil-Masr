import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppTab, Dish, DreamOption, EcoIssue, EcoSimState, Landmark, Tradition, UserProfile, UserProgress } from '../types/app';
import type {
  LocalizedCoreUI,
  LocalizedDreamOption,
  LocalizedMawlidSweet,
  LocalizedProverb,
  SiteLocaleBundle,
  SiteLocaleKey,
} from './siteLocaleTypes';
import { EG_LOCALE_BUNDLE, SA_LOCALE_BUNDLE } from './sitePacksArabic';
import { EN_LOCALE_BUNDLE, FR_LOCALE_BUNDLE, ZH_LOCALE_BUNDLE } from './sitePacksGlobal';
import { normalizePlaceText, resolveCountryLocally } from './worldAtlas';
import { resolveCountryDialectPack } from './countryDialects';
import { EGYPTIAN_ORIGINS } from './content';
import { getFamousPlacesForDish } from './famousDishPlaces';
import { localizeCountryDisplayName, localizeOriginDisplayName } from './dialectLocalizer';

const LOCALE_CACHE_STORAGE_KEY = 'shantet_masr_locale_cache_v3';

type DynamicHomeData = NonNullable<SiteLocaleBundle['dynamicHome']>;
interface CachedDynamicPack {
  ui?: Partial<LocalizedCoreUI>;
  home?: DynamicHomeData;
  complete?: boolean;
}

interface LanguageMeta {
  key: SiteLocaleKey;
  lang: string;
  dir: 'rtl' | 'ltr';
  mapsLang: string;
  aiLanguageName: string;
  ttsDialect: 'eg' | 'sa' | 'en' | 'intl';
  ttsLang: string;
  needsDynamicTranslation?: boolean;
}

const COUNTRY_TO_META: Record<string, LanguageMeta> = {
  مصر: {
    key: 'eg',
    lang: 'ar-EG',
    dir: 'rtl',
    mapsLang: 'ar',
    aiLanguageName: 'اللهجة المصرية القاهرية الطبيعية البسيطة',
    ttsDialect: 'eg',
    ttsLang: 'ar-EG',
  },
  السعودية: {
    key: 'sa',
    lang: 'ar-SA',
    dir: 'rtl',
    mapsLang: 'ar',
    aiLanguageName: 'اللهجة السعودية الخليجية الطبيعية الودودة',
    ttsDialect: 'sa',
    ttsLang: 'ar-SA',
  },
  الصين: {
    key: 'zh',
    lang: 'zh-CN',
    dir: 'ltr',
    mapsLang: 'zh-CN',
    aiLanguageName: '简体中文（自然亲切、清晰易懂的现代中文）',
    ttsDialect: 'intl',
    ttsLang: 'zh-CN',
  },
  تايوان: {
    key: 'zh',
    lang: 'zh-CN',
    dir: 'ltr',
    mapsLang: 'zh-CN',
    aiLanguageName: '简体中文（自然亲切）',
    ttsDialect: 'intl',
    ttsLang: 'zh-CN',
  },
  فرنسا: {
    key: 'fr',
    lang: 'fr-FR',
    dir: 'ltr',
    mapsLang: 'fr',
    aiLanguageName: 'Français naturel, clair et chaleureux',
    ttsDialect: 'intl',
    ttsLang: 'fr-FR',
  },
  'الولايات المتحدة': {
    key: 'en',
    lang: 'en-US',
    dir: 'ltr',
    mapsLang: 'en',
    aiLanguageName: 'Natural clear English',
    ttsDialect: 'en',
    ttsLang: 'en-US',
  },
  'المملكة المتحدة': {
    key: 'en',
    lang: 'en-GB',
    dir: 'ltr',
    mapsLang: 'en',
    aiLanguageName: 'Natural clear British English',
    ttsDialect: 'en',
    ttsLang: 'en-GB',
  },
  كندا: {
    key: 'en',
    lang: 'en-US',
    dir: 'ltr',
    mapsLang: 'en',
    aiLanguageName: 'Natural clear English',
    ttsDialect: 'en',
    ttsLang: 'en-US',
  },
  أستراليا: {
    key: 'en',
    lang: 'en-AU',
    dir: 'ltr',
    mapsLang: 'en',
    aiLanguageName: 'Natural clear English',
    ttsDialect: 'en',
    ttsLang: 'en-AU',
  },
  اليابان: {
    key: 'ja',
    lang: 'ja-JP',
    dir: 'ltr',
    mapsLang: 'ja',
    aiLanguageName: '日本語（自然でわかりやすい現代日本語）',
    ttsDialect: 'intl',
    ttsLang: 'ja-JP',
    needsDynamicTranslation: true,
  },
  'كوريا الجنوبية': {
    key: 'ko',
    lang: 'ko-KR',
    dir: 'ltr',
    mapsLang: 'ko',
    aiLanguageName: '한국어 (자연스럽고 이해하기 쉬운 한국어)',
    ttsDialect: 'intl',
    ttsLang: 'ko-KR',
    needsDynamicTranslation: true,
  },
  تركيا: {
    key: 'tr',
    lang: 'tr-TR',
    dir: 'ltr',
    mapsLang: 'tr',
    aiLanguageName: 'Türkçe (doğal ve akıcı Türkçe)',
    ttsDialect: 'intl',
    ttsLang: 'tr-TR',
    needsDynamicTranslation: true,
  },
  ألمانيا: {
    key: 'de',
    lang: 'de-DE',
    dir: 'ltr',
    mapsLang: 'de',
    aiLanguageName: 'Natürliches klares Deutsch',
    ttsDialect: 'intl',
    ttsLang: 'de-DE',
    needsDynamicTranslation: true,
  },
  إسبانيا: {
    key: 'es',
    lang: 'es-ES',
    dir: 'ltr',
    mapsLang: 'es',
    aiLanguageName: 'Español natural y claro',
    ttsDialect: 'intl',
    ttsLang: 'es-ES',
    needsDynamicTranslation: true,
  },
  إيطاليا: {
    key: 'it',
    lang: 'it-IT',
    dir: 'ltr',
    mapsLang: 'it',
    aiLanguageName: 'Italiano naturale e chiaro',
    ttsDialect: 'intl',
    ttsLang: 'it-IT',
    needsDynamicTranslation: true,
  },
  اليونان: {
    key: 'en',
    lang: 'el-GR',
    dir: 'ltr',
    mapsLang: 'el',
    aiLanguageName: 'Ελληνικά (φυσικά, καθαρά και φιλικά σύγχρονα ελληνικά)',
    ttsDialect: 'intl',
    ttsLang: 'el-GR',
    needsDynamicTranslation: true,
  },
  روسيا: {
    key: 'en',
    lang: 'ru-RU',
    dir: 'ltr',
    mapsLang: 'ru',
    aiLanguageName: 'Русский (естественный и понятный русский язык)',
    ttsDialect: 'intl',
    ttsLang: 'ru-RU',
    needsDynamicTranslation: true,
  },
  البرازيل: {
    key: 'en',
    lang: 'pt-BR',
    dir: 'ltr',
    mapsLang: 'pt-BR',
    aiLanguageName: 'Português brasileiro natural e claro',
    ttsDialect: 'intl',
    ttsLang: 'pt-BR',
    needsDynamicTranslation: true,
  },
  البرتغال: {
    key: 'en',
    lang: 'pt-PT',
    dir: 'ltr',
    mapsLang: 'pt-PT',
    aiLanguageName: 'Português natural e claro',
    ttsDialect: 'intl',
    ttsLang: 'pt-PT',
    needsDynamicTranslation: true,
  },
  هولندا: {
    key: 'en',
    lang: 'nl-NL',
    dir: 'ltr',
    mapsLang: 'nl',
    aiLanguageName: 'Natuurlijk en duidelijk Nederlands',
    ttsDialect: 'intl',
    ttsLang: 'nl-NL',
    needsDynamicTranslation: true,
  },
  بولندا: {
    key: 'en',
    lang: 'pl-PL',
    dir: 'ltr',
    mapsLang: 'pl',
    aiLanguageName: 'Naturalny i jasny język polski',
    ttsDialect: 'intl',
    ttsLang: 'pl-PL',
    needsDynamicTranslation: true,
  },
  السويد: {
    key: 'en',
    lang: 'sv-SE',
    dir: 'ltr',
    mapsLang: 'sv',
    aiLanguageName: 'Naturlig och tydlig svenska',
    ttsDialect: 'intl',
    ttsLang: 'sv-SE',
    needsDynamicTranslation: true,
  },
  الهند: {
    key: 'en',
    lang: 'hi-IN',
    dir: 'ltr',
    mapsLang: 'hi',
    aiLanguageName: 'हिन्दी (सरल, स्पष्ट और मित्रवत आधुनिक हिन्दी)',
    ttsDialect: 'intl',
    ttsLang: 'hi-IN',
    needsDynamicTranslation: true,
  },
  إندونيسيا: {
    key: 'en',
    lang: 'id-ID',
    dir: 'ltr',
    mapsLang: 'id',
    aiLanguageName: 'Bahasa Indonesia yang alami dan jelas',
    ttsDialect: 'intl',
    ttsLang: 'id-ID',
    needsDynamicTranslation: true,
  },
  تايلاند: {
    key: 'en',
    lang: 'th-TH',
    dir: 'ltr',
    mapsLang: 'th',
    aiLanguageName: 'ภาษาไทยที่เป็นธรรมชาติและเข้าใจง่าย',
    ttsDialect: 'intl',
    ttsLang: 'th-TH',
    needsDynamicTranslation: true,
  },
  فيتنام: {
    key: 'en',
    lang: 'vi-VN',
    dir: 'ltr',
    mapsLang: 'vi',
    aiLanguageName: 'Tiếng Việt tự nhiên và dễ hiểu',
    ttsDialect: 'intl',
    ttsLang: 'vi-VN',
    needsDynamicTranslation: true,
  },
  أوكرانيا: {
    key: 'en',
    lang: 'uk-UA',
    dir: 'ltr',
    mapsLang: 'uk',
    aiLanguageName: 'Українська (природна та зрозуміла мова)',
    ttsDialect: 'intl',
    ttsLang: 'uk-UA',
    needsDynamicTranslation: true,
  },
  إيران: {
    key: 'en',
    lang: 'fa-IR',
    dir: 'rtl',
    mapsLang: 'fa',
    aiLanguageName: 'فارسی روان، طبیعی و دوستانه',
    ttsDialect: 'intl',
    ttsLang: 'fa-IR',
    needsDynamicTranslation: true,
  },
  باكستان: {
    key: 'en',
    lang: 'ur-PK',
    dir: 'rtl',
    mapsLang: 'ur',
    aiLanguageName: 'اردو (سادہ اور فطری اردو)',
    ttsDialect: 'intl',
    ttsLang: 'ur-PK',
    needsDynamicTranslation: true,
  },
  كازاخستان: {
    key: 'en',
    lang: 'kk-KZ',
    dir: 'ltr',
    mapsLang: 'kk',
    aiLanguageName: 'Қазақ тілі (табиғи және түсінікті)',
    ttsDialect: 'intl',
    ttsLang: 'kk-KZ',
    needsDynamicTranslation: true,
  },
};

const ARAB_COUNTRIES_EG_OR_SA = new Set([
  'الإمارات',
  'الكويت',
  'قطر',
  'البحرين',
  'عمان',
  'اليمن',
  'العراق',
  'الأردن',
  'سوريا',
  'لبنان',
  'فلسطين',
  'السودان',
  'ليبيا',
  'تونس',
  'الجزائر',
  'المغرب',
  'موريتانيا',
  'جزر القمر',
  'جيبوتي',
  'الصومال',
]);

export function resolveSiteLocaleKey(countryInput: string | undefined): SiteLocaleKey {
  const raw = (countryInput ?? '').trim();
  if (!raw) return 'sa';

  const norm = normalizePlaceText(raw);
  if (norm === 'صيني' || norm === 'الصين' || norm === 'china' || norm === 'chinese') return 'zh';
  if (norm === 'فرنساوي' || norm === 'فرنسي' || norm === 'فرنسا' || norm === 'france' || norm === 'french') return 'fr';
  if (norm === 'سعودي' || norm === 'السعودية' || norm === 'السعوديه' || norm === 'saudi' || norm === 'saudi arabia') return 'sa';
  if (norm === 'مصري' || norm === 'مصر' || norm === 'egypt' || norm === 'egyptian') return 'eg';
  if (
    norm === 'انجليزي' ||
    norm === 'امريكي' ||
    norm === 'بريطاني' ||
    norm === 'usa' ||
    norm === 'uk' ||
    norm === 'english' ||
    norm === 'united states' ||
    norm === 'united kingdom'
  ) {
    return 'en';
  }

  const local = resolveCountryLocally(raw);
  const canonical = local?.name ?? raw;
  const directMeta = COUNTRY_TO_META[canonical];
  if (directMeta) return directMeta.key;

  if (ARAB_COUNTRIES_EG_OR_SA.has(canonical)) return 'sa';
  return 'en';
}

function resolveLanguageMeta(countryInput: string | undefined): {
  canonicalCountry: string;
  meta: LanguageMeta;
} {
  const raw = (countryInput ?? '').trim() || 'السعودية';
  const local = resolveCountryLocally(raw);
  const canonical = local?.name ?? raw;

  if (COUNTRY_TO_META[canonical]) {
    return { canonicalCountry: canonical, meta: COUNTRY_TO_META[canonical] };
  }

  const key = resolveSiteLocaleKey(canonical);
  if (key === 'zh') return { canonicalCountry: canonical, meta: COUNTRY_TO_META['الصين'] };
  if (key === 'fr') return { canonicalCountry: canonical, meta: COUNTRY_TO_META['فرنسا'] };
  if (key === 'eg') return { canonicalCountry: canonical, meta: COUNTRY_TO_META['مصر'] };
  if (key === 'sa') {
    const isSaudiStrict = canonical === 'السعودية';
    return {
      canonicalCountry: canonical,
      meta: {
        key: 'sa',
        lang: isSaudiStrict ? 'ar-SA' : 'ar',
        dir: 'rtl',
        mapsLang: 'ar',
        aiLanguageName: isSaudiStrict
          ? 'اللهجة السعودية الخليجية الطبيعية الودودة'
          : `العربية الطبيعية القريبة من ${canonical}`,
        ttsDialect: isSaudiStrict ? 'sa' : 'eg',
        ttsLang: isSaudiStrict ? 'ar-SA' : 'ar-EG',
        needsDynamicTranslation: !isSaudiStrict && canonical !== 'مصر',
      },
    };
  }

  const dialectPack = resolveCountryDialectPack(canonical);
  const speechLang = dialectPack.pack?.speechLang || 'en-US';
  const langBase = speechLang.split('-')[0].toLowerCase();
  const isRtl = langBase === 'ar' || langBase === 'fa' || langBase === 'ur' || langBase === 'he';
  return {
    canonicalCountry: canonical,
    meta: {
      key,
      lang: speechLang,
      dir: isRtl ? 'rtl' : 'ltr',
      mapsLang: langBase || 'en',
      aiLanguageName: `The everyday native language of ${canonical}`,
      ttsDialect: dialectPack.pack?.isArabicTarget ? 'eg' : 'intl',
      ttsLang: speechLang,
      needsDynamicTranslation: true,
    },
  };
}

function getBaseBundle(key: SiteLocaleKey): SiteLocaleBundle {
  switch (key) {
    case 'eg':
      return EG_LOCALE_BUNDLE;
    case 'sa':
      return SA_LOCALE_BUNDLE;
    case 'zh':
      return ZH_LOCALE_BUNDLE;
    case 'fr':
      return FR_LOCALE_BUNDLE;
    default:
      return EN_LOCALE_BUNDLE;
  }
}

function loadDynamicLocaleCache(): Record<string, CachedDynamicPack> {
  try {
    const raw = localStorage.getItem(LOCALE_CACHE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedDynamicPack>;
  } catch {
    return {};
  }
}

function saveDynamicLocaleCache(country: string, pack: CachedDynamicPack) {
  try {
    const current = loadDynamicLocaleCache();
    current[country.toLowerCase()] = pack;
    localStorage.setItem(LOCALE_CACHE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

function deepMergeUi(base: LocalizedCoreUI, patch?: Partial<LocalizedCoreUI>): LocalizedCoreUI {
  if (!patch) return base;
  const merged = { ...base } as Record<string, unknown>;
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k as keyof LocalizedCoreUI]) {
      merged[k] = {
        ...(base[k as keyof LocalizedCoreUI] as Record<string, unknown>),
        ...(v as Record<string, unknown>),
      };
    } else if (v !== undefined) {
      merged[k] = v;
    }
  }
  return merged as unknown as LocalizedCoreUI;
}

function buildHomeExtrasTemplate(canonicalCountry: string, base: SiteLocaleBundle) {
  const ecoTitles: Record<string, string> = {};
  for (const [id, v] of Object.entries(base.ecoIssues)) ecoTitles[id] = v.title;
  const dishNames: Record<string, string> = {};
  for (const [id, v] of Object.entries(base.dishes)) dishNames[id] = v.name;
  const traditionTitles: Record<string, string> = {};
  for (const [id, v] of Object.entries(base.traditions)) traditionTitles[id] = v.title;
  const landmarkNames: Record<string, string> = {};
  for (const [id, v] of Object.entries(base.landmarks)) landmarkNames[id] = v.name;
  const dreams: Record<string, { title: string; roleDescription: string }> = {};
  for (const [id, v] of Object.entries(base.dreams)) {
    dreams[id] = { title: v.title, roleDescription: v.roleDescription };
  }
  const cityMap: Record<string, string> = {};
  const atlas = resolveCountryLocally(canonicalCountry);
  for (const city of atlas?.cities ?? []) {
    cityMap[city] = city;
  }
  const originMap: Record<string, string> = {};
  for (const orig of EGYPTIAN_ORIGINS) {
    originMap[orig] = localizeOriginDisplayName(orig, base.key);
  }
  return {
    countryDisplay: canonicalCountry,
    cityMap,
    originMap,
    proverbs: base.proverbs.slice(0, 3),
    dreams,
    ecoTitles,
    dishNames,
    traditionTitles,
    landmarkNames,
    wotdWord: 'Right now',
    wotdExample: 'Come join us right now!',
    levelTitles: base.ui.profile.levelTitles,
  };
}

const SiteLocaleContext = createContext<SiteLocaleBundle>(SA_LOCALE_BUNDLE);

export function SiteLocaleProvider({
  country,
  children,
}: {
  country: string | undefined;
  children: ReactNode;
}) {
  const { canonicalCountry, meta } = useMemo(() => resolveLanguageMeta(country), [country]);
  const baseBundle = useMemo(() => getBaseBundle(meta.key), [meta.key]);
  const [dynamicCache, setDynamicCache] = useState<Record<string, CachedDynamicPack>>(() =>
    loadDynamicLocaleCache()
  );
  const [translatingCountry, setTranslatingCountry] = useState<string | null>(null);
  const inFlightRef = useRef<Set<string>>(new Set());
  const cacheRef = useRef(dynamicCache);
  cacheRef.current = dynamicCache;

  useEffect(() => {
    if (!meta.needsDynamicTranslation) {
      setTranslatingCountry(null);
      return;
    }
    const cacheKey = canonicalCountry.toLowerCase();
    const existing = cacheRef.current[cacheKey];
    if (existing?.complete && existing.ui && existing.home) {
      setTranslatingCountry(null);
      return;
    }
    if (inFlightRef.current.has(cacheKey)) return;

    let cancelled = false;
    const controller = new AbortController();
    inFlightRef.current.add(cacheKey);
    setTranslatingCountry(cacheKey);

    async function fetchChunk<T>(
      sectionKey: string,
      templateJson: Record<string, unknown>,
      retries = 1
    ): Promise<T | null> {
      for (let attempt = 0; attempt <= retries; attempt++) {
        if (cancelled) return null;
        try {
          const res = await fetch('/api/localize-site', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              country: canonicalCountry,
              sectionKey,
              targetLanguageName: meta.aiLanguageName,
              templateJson,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as T;
            return data && typeof data === 'object' ? data : null;
          }
        } catch {
          if (cancelled) return null;
        }
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 450));
        }
      }
      return null;
    }

    async function hydrateCountryLocale() {
      const ui = baseBundle.ui;
      const coreTemplate = {
        brandName: ui.brandName,
        tagline: ui.tagline,
        nav: ui.nav,
        common: ui.common,
        home: ui.home,
        onboarding: ui.onboarding,
        toasts: ui.toasts,
      };
      const homeExtrasTemplate = buildHomeExtrasTemplate(canonicalCountry, baseBundle);

      // Phase 1: Translate Nav + Onboarding + Home + dynamic Home items immediately in parallel
      const [corePatch, homeExtrasPatch] = await Promise.all([
        fetchChunk<Partial<LocalizedCoreUI>>('core', coreTemplate),
        fetchChunk<DynamicHomeData>('homeExtras', homeExtrasTemplate),
      ]);

      let mergedUi: Partial<LocalizedCoreUI> = {
        ...(existing?.ui ?? {}),
        ...(corePatch ?? {}),
      };
      const mergedHome: DynamicHomeData | undefined = homeExtrasPatch
        ? { ...(existing?.home ?? {}), ...homeExtrasPatch }
        : existing?.home;

      if (!cancelled && (corePatch || homeExtrasPatch)) {
        const phase1Pack: CachedDynamicPack = {
          ui: mergedUi,
          home: mergedHome,
          complete: false,
        };
        saveDynamicLocaleCache(canonicalCountry, phase1Pack);
        setDynamicCache((prev) => ({
          ...prev,
          [cacheKey]: phase1Pack,
        }));
      }

      // Phase 2: Translate remaining tabs 2 at a time to eliminate burst 502s
      const secondaryPairs: Array<[string, Record<string, unknown>]> = [
        ['dialect', { dialect: ui.dialect }],
        ['food_traditions', { food: ui.food, traditions: ui.traditions }],
        ['map_eco', { map: ui.map, egypt2050: ui.egypt2050 }],
        ['assistant_profile', { assistant: ui.assistant, profile: ui.profile }],
      ];

      const secondaryResults: Array<Partial<LocalizedCoreUI> | null> = [];
      for (let i = 0; i < secondaryPairs.length; i += 2) {
        if (cancelled) break;
        const batch = secondaryPairs.slice(i, i + 2);
        const batchRes = await Promise.all(
          batch.map(([sectionKey, payload]) =>
            fetchChunk<Partial<LocalizedCoreUI>>(sectionKey, payload)
          )
        );
        secondaryResults.push(...batchRes);
      }

      if (!cancelled) {
        let anySecondary = false;
        for (const chunk of secondaryResults) {
          if (chunk) {
            anySecondary = true;
            mergedUi = { ...mergedUi, ...chunk };
          }
        }
        const allOk = Boolean(
          corePatch &&
            homeExtrasPatch &&
            secondaryResults.length === secondaryPairs.length &&
            secondaryResults.every(Boolean)
        );
        if (corePatch || homeExtrasPatch || anySecondary) {
          const finalPack: CachedDynamicPack = {
            ui: mergedUi,
            home: mergedHome,
            complete: allOk,
          };
          saveDynamicLocaleCache(canonicalCountry, finalPack);
          setDynamicCache((prev) => ({
            ...prev,
            [cacheKey]: finalPack,
          }));
        }
      }

      inFlightRef.current.delete(cacheKey);
      if (!cancelled) {
        setTranslatingCountry((prev) => (prev === cacheKey ? null : prev));
      }
    }

    void hydrateCountryLocale();
    return () => {
      cancelled = true;
      inFlightRef.current.delete(cacheKey);
      controller.abort();
    };
  }, [canonicalCountry, meta.needsDynamicTranslation, meta.aiLanguageName, baseBundle]);

  const activeBundle = useMemo<SiteLocaleBundle>(() => {
    const cachedPack = meta.needsDynamicTranslation
      ? dynamicCache[canonicalCountry.toLowerCase()]
      : undefined;
    return {
      ...baseBundle,
      lang: meta.lang,
      dir: meta.dir,
      mapsLang: meta.mapsLang,
      aiLanguageName: meta.aiLanguageName,
      ttsDialect: meta.ttsDialect,
      ttsLang: meta.ttsLang,
      isSaudi: canonicalCountry === 'السعودية',
      isTranslatingLocale: translatingCountry === canonicalCountry.toLowerCase(),
      dynamicCountryName: canonicalCountry,
      dynamicHome: cachedPack?.home,
      ui: deepMergeUi(baseBundle.ui, cachedPack?.ui),
    };
  }, [baseBundle, canonicalCountry, meta, dynamicCache, translatingCountry]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dir = activeBundle.dir;
    document.documentElement.lang = activeBundle.lang;
    document.documentElement.style.direction = activeBundle.dir;
    document.title = activeBundle.ui.brandName;
  }, [activeBundle.dir, activeBundle.lang, activeBundle.ui.brandName]);

  return <SiteLocaleContext.Provider value={activeBundle}>{children}</SiteLocaleContext.Provider>;
}

export function useSiteLocale(): SiteLocaleBundle {
  return useContext(SiteLocaleContext);
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function getLocalizedDish(dish: Dish, locale: SiteLocaleBundle): Dish {
  const override = locale.dishes[dish.id];
  const dynamicName = locale.dynamicHome?.dishNames?.[dish.id];
  const famousPlaces =
    override?.famousPlaces ?? dish.famousPlaces ?? getFamousPlacesForDish(dish.id, locale.key);
  if (!override) {
    return dynamicName ? { ...dish, name: dynamicName, famousPlaces } : { ...dish, famousPlaces };
  }
  return {
    ...dish,
    name: dynamicName || override.name,
    prepTime: override.prepTime,
    ingredients: override.ingredients,
    steps: override.steps,
    story: override.story,
    mission: override.mission,
    saudiConnection: override.countryConnection,
    famousPlaces,
  };
}

export function getLocalizedTradition(tradition: Tradition, locale: SiteLocaleBundle): Tradition {
  const override = locale.traditions[tradition.id];
  const dynamicTitle = locale.dynamicHome?.traditionTitles?.[tradition.id];
  if (!override) return dynamicTitle ? { ...tradition, title: dynamicTitle } : tradition;
  return {
    ...tradition,
    season: override.season,
    title: dynamicTitle || override.title,
    shortDesc: override.shortDesc,
    story: override.story,
    activityTitle: override.activityTitle,
    activityDesc: override.activityDesc,
    videoSubtitle: override.videoSubtitle,
    facts: override.facts,
    scenes: (tradition.scenes ?? override.scenes).map((scene, idx) => {
      const ovScene = override.scenes[idx];
      if (!ovScene) return scene;
      return {
        ...scene,
        caption: ovScene.caption,
        narrationText: ovScene.narrationText,
      };
    }),
  };
}

export function getLocalizedLandmark(landmark: Landmark, locale: SiteLocaleBundle): Landmark {
  const override = locale.landmarks[landmark.id];
  const dynamicName = locale.dynamicHome?.landmarkNames?.[landmark.id];
  if (!override) return dynamicName ? { ...landmark, name: dynamicName } : landmark;
  return {
    ...landmark,
    region: override.region,
    name: dynamicName || override.name,
    description: override.description,
    funFact: override.funFact,
    whyVisit: override.whyVisit,
    scenes:
      landmark.scenes && override.scenes
        ? landmark.scenes.map((sc, idx) => ({
            ...sc,
            caption: override.scenes?.[idx]?.caption ?? sc.caption,
          }))
        : landmark.scenes,
  };
}

export function getLocalizedEcoIssue(issue: EcoIssue, locale: SiteLocaleBundle): EcoIssue {
  const override = locale.ecoIssues[issue.id];
  const dynamicTitle = locale.dynamicHome?.ecoTitles?.[issue.id];
  if (!override) return dynamicTitle ? { ...issue, title: dynamicTitle } : issue;
  return {
    ...issue,
    title: dynamicTitle || override.title,
    category: override.category as EcoIssue['category'],
    problem: override.problem,
    impactStat: override.impactStat,
    solutions: override.solutions,
    egyptAction: override.egyptAction,
    saudiAction: override.partnerAction,
    future2050Outcome: override.future2050Outcome,
    quizQuestion: override.quizQuestion,
    quizOptions: override.quizOptions,
  };
}

export function getLocalizedDream(dream: DreamOption, locale: SiteLocaleBundle): LocalizedDreamOption {
  const dynamicDream = locale.dynamicHome?.dreams?.[dream.id];
  if (dynamicDream?.title) {
    return {
      id: dream.id,
      title: dynamicDream.title,
      roleDescription: dynamicDream.roleDescription || locale.dreams[dream.id]?.roleDescription || dream.roleDescription,
    };
  }
  const override = locale.dreams[dream.id];
  if (override) return override;
  return {
    id: dream.id,
    title: dream.title,
    roleDescription: dream.roleDescription,
  };
}

export function getLocalizedMawlidSweets(locale: SiteLocaleBundle): LocalizedMawlidSweet[] {
  return locale.mawlidSweets;
}

export function pickLocalizedProverb(daySeed: number, locale: SiteLocaleBundle): LocalizedProverb {
  const dynList = locale.dynamicHome?.proverbs;
  const list =
    dynList && dynList.length > 0
      ? dynList
      : locale.proverbs.length > 0
      ? locale.proverbs
      : EG_LOCALE_BUNDLE.proverbs;
  const idx = Math.abs(daySeed) % list.length;
  return list[idx];
}

export function localizeCountryName(country: string, locale: SiteLocaleBundle): string {
  const clean = country.trim();
  if (!clean) return '';
  if (
    locale.dynamicHome?.countryDisplay &&
    locale.dynamicCountryName &&
    normalizePlaceText(clean) === normalizePlaceText(locale.dynamicCountryName)
  ) {
    return locale.dynamicHome.countryDisplay;
  }
  return localizeCountryDisplayName(clean, locale.key);
}

export function localizeCityName(city: string, locale: SiteLocaleBundle): string {
  const clean = city.trim();
  if (!clean) return '';
  return locale.dynamicHome?.cityMap?.[clean] || clean;
}

export function localizeOriginName(origin: string, locale: SiteLocaleBundle): string {
  const clean = origin.trim();
  if (!clean) return '';
  return locale.dynamicHome?.originMap?.[clean] || localizeOriginDisplayName(clean, locale.key);
}

export function getLocalizedProgressLevel(
  points: number,
  locale: SiteLocaleBundle
): {
  level: number;
  title: string;
  nextTitle: string | null;
  progressPercent: number;
  remainingPoints: number;
} {
  const dynTitles = locale.dynamicHome?.levelTitles;
  const titles =
    dynTitles && dynTitles.length === 4 ? dynTitles : locale.ui.profile.levelTitles;
  const thresholds = [0, 60, 140, 220];
  let level = 1;
  if (points >= 220) level = 4;
  else if (points >= 140) level = 3;
  else if (points >= 60) level = 2;

  const title = titles[level - 1] ?? titles[0];
  const nextTitle = level < 4 ? titles[level] ?? null : null;
  const prevThreshold = thresholds[level - 1] ?? 0;
  const nextThreshold = level < 4 ? thresholds[level] : prevThreshold;
  const span = nextThreshold - prevThreshold;
  const progressPercent =
    level >= 4 || span <= 0
      ? 100
      : Math.min(100, Math.round(((points - prevThreshold) / span) * 100));
  const remainingPoints = level >= 4 ? 0 : Math.max(0, nextThreshold - points);

  return { level, title, nextTitle, progressPercent, remainingPoints };
}

export function getLocalizedBadges(
  progress: UserProgress,
  totals: { words: number; dishes: number; traditions: number; landmarks: number; ecoIssues?: number },
  locale: SiteLocaleBundle
) {
  const b = locale.ui.profile.badges;
  const expertDone = progress.points >= 220;
  return [
    {
      id: 'dialect-star',
      title: b[0].title,
      desc: b[0].desc,
      unlocked: progress.learnedWordIds.length >= 5,
    },
    {
      id: 'little-chef',
      title: b[1].title,
      desc: b[1].desc,
      unlocked: progress.completedDishIds.length >= 2,
    },
    {
      id: 'map-explorer',
      title: b[2].title,
      desc: b[2].desc,
      unlocked: progress.dreamTripPlaceIds.length >= 3,
    },
    {
      id: 'eco-guardian',
      title: b[3].title,
      desc: b[3].desc,
      unlocked: (progress.completedEcoIds?.length ?? 0) >= Math.min(3, totals.ecoIssues ?? 5),
    },
    {
      id: 'egypt-expert',
      title: b[4].title,
      desc: expertDone ? b[4].descUnlocked : b[4].descLocked,
      unlocked: expertDone,
    },
  ];
}

export function getLocalizedEcoReadiness(
  sim: EcoSimState,
  locale: SiteLocaleBundle
): {
  score: number;
  statusLabel: string;
  nileClarity: string;
  airPurity: string;
  co2ReductionPercent: number;
} {
  const score = Math.round(
    sim.solarPercent * 0.35 + sim.recyclingPercent * 0.35 + sim.greeneryPercent * 0.3
  );
  const co2ReductionPercent = Math.min(95, Math.max(12, Math.round(score * 0.85)));
  const e = locale.ui.egypt2050;

  let statusLabel = e.statusEmerging;
  if (score >= 80) statusLabel = e.statusThriving;
  else if (score >= 55) statusLabel = e.statusGrowing;

  let nileClarity = e.nileDirty;
  if (sim.recyclingPercent >= 75 && sim.greeneryPercent >= 50) nileClarity = e.nileClean;
  else if (sim.recyclingPercent >= 45) nileClarity = e.nileMid;

  let airPurity = e.airPolluted;
  if (sim.solarPercent >= 70 && sim.greeneryPercent >= 65) airPurity = e.airClean;
  else if (sim.solarPercent >= 45) airPurity = e.airMid;

  return { score, statusLabel, nileClarity, airPurity, co2ReductionPercent };
}

export function getLocalizedGreeting(hour: number, name: string, locale: SiteLocaleBundle): string {
  const firstName = name.trim().split(' ')[0] || name.trim() || 'Explorer';
  if (hour >= 5 && hour < 12) {
    return fmt(locale.ui.home.greetingMorning, { name: firstName });
  }
  return fmt(locale.ui.home.greetingGeneral, { name: firstName });
}

export function getLocalizedSectionTitle(tab: AppTab, locale: SiteLocaleBundle): string {
  return locale.ui.nav[tab] ?? locale.ui.nav.lahga;
}

export function getLocalizedWeeklyReport(
  profile: UserProfile,
  progress: UserProgress,
  dreamTitle: string,
  locale: SiteLocaleBundle
): string {
  const { title: levelTitle } = getLocalizedProgressLevel(progress.points, locale);
  const displayCountry = profile.country ? localizeCountryName(profile.country, locale) : '';
  const displayCity = profile.saudiCity ? localizeCityName(profile.saudiCity, locale) : '';
  const displayOrigin = localizeOriginName(profile.egyptianOrigin, locale);
  const location = [displayCountry, displayCity].filter(Boolean).join(' - ');
  const ecoCount = progress.completedEcoIds?.length ?? 0;

  if (locale.key === 'zh') {
    return [
      `【埃及指南】周学习总结 — ${profile.name}`,
      `所在城市：${location || '全球探索者'}`,
      `埃及故乡/最爱城市：${displayOrigin}`,
      `当前等级：${levelTitle}（${progress.points} 积分）`,
      `已学埃及词汇：${progress.learnedWordIds.length} · 完成食谱：${progress.completedDishIds.length}`,
      `传统民俗：${progress.completedTraditionIds.length} · 景点收藏：${progress.dreamTripPlaceIds.length}`,
      `埃及2050环保挑战：${ecoCount} 项`,
      `未来梦想：${dreamTitle}`,
    ].join('\n');
  }
  if (locale.key === 'fr') {
    return [
      `Bilan hebdomadaire « Dalil Masr » — ${profile.name}`,
      `Pays & ville : ${location || 'Explorateur'}`,
      `Ville préférée en Égypte : ${displayOrigin}`,
      `Niveau : ${levelTitle} (${progress.points} pts)`,
      `Mots appris : ${progress.learnedWordIds.length} · Plats : ${progress.completedDishIds.length}`,
      `Traditions : ${progress.completedTraditionIds.length} · Lieux : ${progress.dreamTripPlaceIds.length}`,
      `Défis Égypte 2050 : ${ecoCount}`,
      `Objectif d’avenir : ${dreamTitle}`,
    ].join('\n');
  }
  if (locale.key === 'en') {
    return [
      `Weekly Dalil Masr Report — ${profile.name}`,
      `Location: ${location || 'Explorer'}`,
      `Egyptian Roots / Favorite City: ${displayOrigin}`,
      `Level: ${levelTitle} (${progress.points} pts)`,
      `Words Learned: ${progress.learnedWordIds.length} · Dishes: ${progress.completedDishIds.length}`,
      `Traditions: ${progress.completedTraditionIds.length} · Dream Trip Stops: ${progress.dreamTripPlaceIds.length}`,
      `Egypt 2050 Challenges Solved: ${ecoCount}`,
      `Future Dream: ${dreamTitle}`,
    ].join('\n');
  }
  if (locale.key === 'sa') {
    return [
      `ملخص رحلة «دليل مصر» لـ ${profile.name}`,
      `من: ${location || 'المملكة العربية السعودية'} — أصله من: ${displayOrigin}`,
      `المستوى: ${levelTitle} (${progress.points} نقطة)`,
      `الكلمات اللي تعلمها: ${progress.learnedWordIds.length} | الأكلات: ${progress.completedDishIds.length}`,
      `العادات والتقاليد: ${progress.completedTraditionIds.length} | أماكن الخريطة: ${progress.dreamTripPlaceIds.length}`,
      `مهمات مصر ٢٠٥٠: ${ecoCount}`,
      `حلم المستقبل: ${dreamTitle}`,
    ].join('\n');
  }
  return [
    `ملخص أسبوع «دليل مصر» لـ ${profile.name}`,
    `من: ${location || 'القاهرة'} — الجذور: ${displayOrigin}`,
    `المستوى: ${levelTitle} (${progress.points} نقطة)`,
    `كلمات اتعلمها: ${progress.learnedWordIds.length} | أكلات: ${progress.completedDishIds.length}`,
    `عادات وتقاليد: ${progress.completedTraditionIds.length} | أماكن في الرحلة: ${progress.dreamTripPlaceIds.length}`,
    `تحديات مصر ٢٠٥٠: ${ecoCount}`,
    `حلم المستقبل: ${dreamTitle}`,
  ].join('\n');
}
