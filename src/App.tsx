import { lazy, Suspense, useEffect, useState } from 'react';
import {
  DIALECT_WORDS,
  DISHES,
  ECO_ISSUES,
  LANDMARKS,
  TRADITIONS,
} from './data/content';
import { SiteLocaleProvider, useSiteLocale } from './data/siteLocale';
import type {
  AppTab,
  EcoSimState,
  UserProfile,
  UserProgress,
} from './types/app';
import {
  createCleanZeroProgress,
  createInitialProgress,
  DEFAULT_PROFILE,
  markDishCompleted,
  markEcoIssueSolved,
  markTraditionCompleted,
  markWordLearned,
  normalizeStoredProgress,
  pickWordOfTheDay,
  toggleDreamTripPlace,
} from './utils/progressLogic';
import { prefetchDialectBatch, stopSpeechPlayback } from './utils/speechPlayer';
import { FloatingPointsToast } from './components/FloatingPointsToast';
import { HeaderNav } from './components/HeaderNav';
import { HomeView } from './components/HomeView';
import { OnboardingView } from './components/OnboardingView';

const AssistantView = lazy(() =>
  import('./components/AssistantView').then((m) => ({ default: m.AssistantView }))
);
const DialectView = lazy(() =>
  import('./components/DialectView').then((m) => ({ default: m.DialectView }))
);
const Egypt2050View = lazy(() =>
  import('./components/Egypt2050View').then((m) => ({ default: m.Egypt2050View }))
);
const FoodView = lazy(() =>
  import('./components/FoodView').then((m) => ({ default: m.FoodView }))
);
const MapView = lazy(() =>
  import('./components/MapView').then((m) => ({ default: m.MapView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const TraditionsView = lazy(() =>
  import('./components/TraditionsView').then((m) => ({ default: m.TraditionsView }))
);

function TabSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true">
      <div className="h-44 sm:h-52 w-full rounded-3xl bg-[#E2E4E0]/70" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-white border border-[#E2E4E0]" />
        <div className="h-24 rounded-2xl bg-white border border-[#E2E4E0]" />
        <div className="h-24 rounded-2xl bg-white border border-[#E2E4E0]" />
      </div>
      <div className="h-64 rounded-3xl bg-white border border-[#E2E4E0]" />
    </div>
  );
}

const PROFILE_STORAGE_KEY = 'shantet_masr_profile_v1';
const PROGRESS_STORAGE_KEY = 'shantet_masr_progress_v1';

function loadStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (parsed && parsed.name && parsed.saudiCity && parsed.egyptianOrigin) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function loadStoredProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress(['ezzayak', 'mashy', 'khalas'], ['pyramids']);
    return normalizeStoredProgress(JSON.parse(raw) as Partial<UserProgress>);
  } catch {
    return createInitialProgress(['ezzayak', 'mashy', 'khalas'], ['pyramids']);
  }
}

interface AppBodyProps {
  profile: UserProfile | null;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  onboardingCountry: string;
  setOnboardingCountry: (country: string) => void;
}

function AppBody({
  profile,
  setProfile,
  onboardingCountry,
  setOnboardingCountry,
}: AppBodyProps) {
  const locale = useSiteLocale();
  const [progress, setProgress] = useState<UserProgress>(() => loadStoredProgress());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [focusedWordId, setFocusedWordId] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('luxor');
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);
  const [toast, setToast] = useState<{ points: number; label: string; key: number } | null>(
    null
  );

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    stopSpeechPlayback();
  }, [activeTab]);

  useEffect(() => {
    if (!profile) return;
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress, profile]);

  useEffect(() => {
    if (!profile || locale.isTranslatingLocale) return;
    const timer = setTimeout(() => {
      const wotd = pickWordOfTheDay(DIALECT_WORDS, progress.learnedWordIds);
      const defaultDialectWord = DIALECT_WORDS.find((w) => w.id === 'ayez') ?? DIALECT_WORDS[0];
      const preloadItems: Array<{
        text: string;
        dialect: 'eg' | 'sa' | 'en' | 'intl';
        lang?: string;
      }> = [];

      if (wotd) {
        preloadItems.push({
          text: `${wotd.word}. ${wotd.egyptianExample}`,
          dialect: 'eg',
        });
        if (locale.ttsDialect === 'sa' || locale.ttsDialect === 'eg') {
          preloadItems.push({
            text: `${wotd.saudiWord}. ${wotd.saudiExample}`,
            dialect: 'sa',
          });
        }
      }
      if (defaultDialectWord) {
        preloadItems.push({
          text: `${defaultDialectWord.word}. ${defaultDialectWord.egyptianExample}`,
          dialect: 'eg',
        });
      }
      void prefetchDialectBatch(preloadItems, 1);
    }, 1800);
    return () => clearTimeout(timer);
  }, [profile, locale.ttsDialect, locale.isTranslatingLocale]);

  function triggerToast(points: number, label: string) {
    if (points <= 0) return;
    setToast({ points, label, key: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.key >= 1200 ? null : prev));
    }, 1350);
  }

  function handleNavigate(tab: AppTab) {
    stopSpeechPlayback();
    setActiveTab(tab);
    if (tab !== 'home' && tab !== 'me') {
      setProgress((prev) => ({ ...prev, lastSection: tab }));
    }
  }

  function handleOnboardingComplete(data: {
    name: string;
    country: string;
    saudiCity: string;
    egyptianOrigin: string;
  }) {
    const newProfile: UserProfile = {
      name: data.name,
      country: data.country,
      saudiCity: data.saudiCity,
      egyptianOrigin: data.egyptianOrigin,
      avatarId: 'pharaoh-explorer',
      dreamId: 'engineer',
      dreamNote: '',
    };
    const zeroProgress = createCleanZeroProgress();
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(newProfile));
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(zeroProgress));
    } catch {
      // Ignore storage quota errors
    }
    setOnboardingCountry(data.country);
    setProfile(newProfile);
    setProgress(zeroProgress);
    setActiveTab('home');
  }

  function handleMarkWordLearned(wordId: string) {
    const res = markWordLearned(progress, wordId, 10);
    setProgress(res.nextProgress);
    if (res.pointsAwarded > 0) {
      triggerToast(res.pointsAwarded, locale.ui.toasts.word);
    }
  }

  function handleLearnWordOfDay(wordId: string) {
    handleMarkWordLearned(wordId);
    setFocusedWordId(wordId);
    handleNavigate('lahga');
  }

  function handleCompleteDish(dishId: string, points: number) {
    const res = markDishCompleted(progress, dishId, points);
    setProgress(res.nextProgress);
    if (res.pointsAwarded > 0) {
      triggerToast(res.pointsAwarded, locale.ui.toasts.dish);
    }
  }

  function handleCompleteTradition(traditionId: string, points: number) {
    const res = markTraditionCompleted(progress, traditionId, points);
    setProgress(res.nextProgress);
    if (res.pointsAwarded > 0) {
      triggerToast(res.pointsAwarded, locale.ui.toasts.tradition);
    }
  }

  function handleToggleDreamPlace(placeId: string) {
    const res = toggleDreamTripPlace(progress, placeId, 10);
    setProgress(res.nextProgress);
    if (res.pointsAwarded > 0) {
      triggerToast(res.pointsAwarded, locale.ui.toasts.place);
    }
  }

  function handleCompleteEco(ecoId: string, points: number) {
    const res = markEcoIssueSolved(progress, ecoId, points);
    setProgress(res.nextProgress);
    if (res.pointsAwarded > 0) {
      triggerToast(res.pointsAwarded, locale.ui.toasts.eco);
    }
  }

  function handleUpdateEcoSim(nextSim: EcoSimState) {
    setProgress((prev) => ({ ...prev, ecoSim: nextSim }));
  }

  function handleResetProgress() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('shantet_masr_')) {
          localStorage.removeItem(key);
        }
      }
      sessionStorage.clear();
      if (window.location.search.includes('autostart')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // Ignore storage errors
    }
    setOnboardingCountry('');
    setProfile(null);
    setProgress(createCleanZeroProgress());
    setFocusedWordId(null);
    setSelectedPlaceId('pyramids');
    setActiveTab('home');
  }

  if (!profile) {
    return (
      <div dir={locale.dir} lang={locale.lang}>
        <OnboardingView
          initialCountry={onboardingCountry}
          onPreviewCountry={setOnboardingCountry}
          onComplete={handleOnboardingComplete}
        />
      </div>
    );
  }

  const totals = {
    words: DIALECT_WORDS.length,
    dishes: DISHES.length,
    traditions: TRADITIONS.length,
    landmarks: LANDMARKS.length,
    ecoIssues: ECO_ISSUES.length,
  };

  const wordOfTheDay = pickWordOfTheDay(DIALECT_WORDS, progress.learnedWordIds);

  return (
    <div dir={locale.dir} lang={locale.lang} className="min-h-screen bg-[#F7F6F2] text-[#0D2B30]">
      {quotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <HeaderNav
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        userName={profile.name}
        avatarId={profile.avatarId}
        avatarImage={profile.avatarImage}
      />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            progress={progress}
            totals={totals}
            wordOfTheDay={wordOfTheDay}
            onNavigate={handleNavigate}
            onLearnWordOfDay={handleLearnWordOfDay}
          />
        )}

        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'lahga' && (
            <DialectView
              words={DIALECT_WORDS}
              learnedWordIds={progress.learnedWordIds}
              initialWordId={focusedWordId}
              country={profile.country || 'السعودية'}
              onMarkLearned={handleMarkWordLearned}
            />
          )}

          {activeTab === 'akl' && (
            <FoodView
              dishes={DISHES}
              completedDishIds={progress.completedDishIds}
              onCompleteMission={handleCompleteDish}
            />
          )}

          {activeTab === 'adat' && (
            <TraditionsView
              traditions={TRADITIONS}
              completedTraditionIds={progress.completedTraditionIds}
              mawlidItems={progress.mawlidItems}
              profile={profile}
              onToggleMawlidItem={(item) =>
                setProgress((prev) => ({
                  ...prev,
                  mawlidItems: prev.mawlidItems.includes(item)
                    ? prev.mawlidItems.filter((i) => i !== item)
                    : [...prev.mawlidItems, item],
                }))
              }
              onCompleteTradition={handleCompleteTradition}
            />
          )}

          {activeTab === 'amaken' && (
            <MapView
              landmarks={LANDMARKS}
              selectedPlaceId={selectedPlaceId}
              dreamTripPlaceIds={progress.dreamTripPlaceIds}
              profile={profile}
              onSelectPlace={setSelectedPlaceId}
              onToggleDreamPlace={handleToggleDreamPlace}
            />
          )}

          {activeTab === 'egypt2050' && (
            <Egypt2050View
              issues={ECO_ISSUES}
              completedEcoIds={progress.completedEcoIds ?? []}
              ecoSim={progress.ecoSim}
              onUpdateEcoSim={handleUpdateEcoSim}
              onCompleteEco={handleCompleteEco}
            />
          )}

          {activeTab === 'mosa3ed' && <AssistantView profile={profile} />}

          {activeTab === 'me' && (
            <ProfileView
              profile={profile}
              progress={progress}
              totals={totals}
              onUpdateProfile={setProfile}
              onResetProgress={handleResetProgress}
            />
          )}
        </Suspense>
      </main>

      {toast && (
        <FloatingPointsToast
          key={toast.key}
          points={toast.points}
          label={toast.label}
        />
      )}
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const stored = loadStoredProfile();
    if (stored) return stored;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return DEFAULT_PROFILE;
      }
    }
    return null;
  });
  const [onboardingCountry, setOnboardingCountry] = useState<string>('');

  const activeCountry = profile?.country || onboardingCountry || 'مصر';

  return (
    <SiteLocaleProvider country={activeCountry}>
      <AppBody
        profile={profile}
        setProfile={setProfile}
        onboardingCountry={onboardingCountry}
        setOnboardingCountry={setOnboardingCountry}
      />
    </SiteLocaleProvider>
  );
}
