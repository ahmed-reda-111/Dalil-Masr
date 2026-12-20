import type { AppTab, DialectCategory, Dish, EcoIssue, FamousFoodPlace, Landmark, Tradition } from '../types/app';

export type SiteLocaleKey =
  | 'eg'
  | 'sa'
  | 'zh'
  | 'fr'
  | 'en'
  | 'ja'
  | 'ko'
  | 'es'
  | 'de'
  | 'tr'
  | 'it';

export interface LocalizedDishOverride {
  name: string;
  prepTime: string;
  ingredients: string[];
  steps: string[];
  story: string;
  mission: string;
  countryConnection: string;
  famousPlaces?: FamousFoodPlace[];
}

export interface LocalizedTraditionOverride {
  season: string;
  title: string;
  shortDesc: string;
  story: string;
  activityTitle: string;
  activityDesc: string;
  videoSubtitle: string;
  facts: Array<{ title: string; detail: string }>;
  scenes: Array<{ id: string; caption: string; narrationText: string }>;
}

export interface LocalizedLandmarkOverride {
  region: string;
  name: string;
  description: string;
  funFact: string;
  whyVisit: string;
  scenes?: Array<{ id: string; caption: string }>;
}

export interface LocalizedEcoIssueOverride {
  title: string;
  category: string;
  problem: string;
  impactStat: string;
  solutions: string[];
  egyptAction: string;
  partnerAction: string;
  future2050Outcome: string;
  quizQuestion: string;
  quizOptions: string[];
}

export interface LocalizedDreamOption {
  id: string;
  title: string;
  roleDescription: string;
}

export interface LocalizedProverb {
  egyptian: string;
  local: string;
  lesson: string;
}

export interface LocalizedMawlidSweet {
  key: string;
  name: string;
  subtitle: string;
  fact: string;
}

export interface LocalizedCoreUI {
  brandName: string;
  tagline: string;
  nav: Record<AppTab, string>;
  common: {
    stopAudio: string;
    listenEgyptian: string;
    listenLocal: string;
    listenEnglish: string;
    listenAiVoice: string;
    pointsUnit: string;
    completedLabel: string;
    cancel: string;
    save: string;
    loading: string;
    copy: string;
    copied: string;
    tryAgain: string;
  };
  onboarding: {
    eyebrow: string;
    title: string;
    subtitle: string;
    feature1: string;
    feature2: string;
    feature3: string;
    nameLabel: string;
    namePlaceholder: string;
    nameError: string;
    countryQuestion: string;
    otherCountryBtn: string;
    countrySearchPlaceholder: string;
    checkingCountry: string;
    countryNotFound: string;
    citiesHeading: string;
    otherCityBtn: string;
    customCityPlaceholder: string;
    checkingCity: string;
    showCitiesLabel: string;
    hideCitiesLabel: string;
    originQuestion: string;
    otherOriginBtn: string;
    originPlaceholder: string;
    originError: string;
    submitBtn: string;
  };
  home: {
    heroEyebrow: string;
    greetingMorning: string;
    greetingGeneral: string;
    heroSubtitle: string;
    continueBtn: string;
    pointsLabel: string;
    lastStationLabel: string;
    percentCompleteLabel: string;
    wordOfDayHeading: string;
    learnedOpenBtn: string;
    learnBtn: string;
    openTranslatorBtn: string;
    wordSectionLabel: string;
    foodSectionTitle: string;
    traditionsSectionTitle: string;
    placesSectionTitle: string;
    newBadge: string;
    egypt2050Title: string;
    egypt2050Subtitle: string;
    ecoReadyFmt: string;
    proverbHeading: string;
    dailyChallengeOpenEgypt2050: string;
    dailyChallengeLabelEco: string;
    dailyChallengeLabelFood: string;
    dailyChallengeLabelTrad: string;
    dailyChallengeLabelMap: string;
    dailyChallengeDoneLabel: string;
    dailyChallengeDoneTitle: string;
    dailyChallengeDoneBtn: string;
    dreamHeading: string;
    dreamTitlePrefix: string;
    updateDreamBtn: string;
    itemsCountWords: string;
    itemsCountDishes: string;
    itemsCountTraditions: string;
    itemsCountPlaces: string;
  };
  dialect: {
    eyebrow: string;
    titleFmt: string;
    subtitleFmt: string;
    tabCards: string;
    tabTranslator: string;
    tabQuiz: string;
    preparingCountry: string;
    categories: Record<DialectCategory, string>;
    yourWords: string;
    searchPlaceholder: string;
    noWordsFound: string;
    learnedTag: string;
    newTag: string;
    inEgyptLabel: string;
    egPronounceBtn: string;
    localPronounceBtn: string;
    englishBadge: string;
    enPronounceBtn: string;
    compareBothBtn: string;
    stopCompareBtn: string;
    funTipPrefix: string;
    prevBtn: string;
    savedBtn: string;
    savePointsBtn: string;
    nextBtn: string;
    situationsHeadingFmt: string;
    translatorTitle: string;
    translatorSubtitle: string;
    translatorPlaceholder: string;
    translatingBtn: string;
    translateBtn: string;
    detectedInputListenBtn: string;
    quickFrenchBtn: string;
    egCardLabel: string;
    enCardLabel: string;
    notePrefix: string;
    compareSeqBtn: string;
    quizFromEg: string;
    quizToEg: string;
    streakFmt: string;
    scoreLabel: string;
    quizAskEg: string;
    quizAskLocal: string;
    quizGuessEg: string;
    quizCorrectFmt: string;
    quizWrongFmt: string;
    quizNextBtn: string;
  };
  food: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ingredientsHeading: string;
    ingredientsHint: string;
    servingLabel: string;
    storyHeading: string;
    stepsHeading: string;
    missionHeading: string;
    doneBtn: string;
    completeBtn: string;
    listenStoryBtn: string;
    servingSmallFmt: string;
    servingMediumFmt: string;
    servingLargeFmt: string;
  };
  traditions: {
    eyebrow: string;
    title: string;
    subtitle: string;
    recordPointsBtn: string;
    doneBtn: string;
    historyLabel: string;
    whawiHeading: string;
    whawiSub: string;
    whawiPart1Title: string;
    whawiPart1Body: string;
    whawiPart2Title: string;
    whawiPart2Body: string;
    mawlidHeading: string;
    mawlidSubFmt: string;
    addedFavBtn: string;
    addFavBtn: string;
    playVideoBtn: string;
    playShowBtn: string;
    pauseBtn: string;
    sceneWord: string;
    prevSceneAria: string;
    nextSceneAria: string;
    muteNarrationAria: string;
    unmuteNarrationAria: string;
    photoSourceLabel: string;
  };
  map: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchingText: string;
    pickerLabel: string;
    satelliteBtn: string;
    roadmapBtn: string;
    currentPlaceLabel: string;
    zoomInBtn: string;
    overviewBtn: string;
    backToPlacesBtn: string;
    customPlaceBadge: string;
    aboutPlaceHeading: string;
    searchDescHeading: string;
    whyVisitHeading: string;
    readyHeading: string;
    readyNote: string;
    gallerySubtitle: string;
    addedTripBtn: string;
    addTripBtn: string;
    dreamTripTitle: string;
    emptyTripHint: string;
    stopsLabel: string;
    daysSuggestedLabel: string;
    downloadPassBtn: string;
    passSavedMsg: string;
    passBannerTitle: string;
    passTravelerLabel: string;
  };
  egypt2050: {
    eyebrowFmt: string;
    title: string;
    subtitle: string;
    presetStart: string;
    preset2035: string;
    preset2050: string;
    hotspots: Record<'solar' | 'monorail' | 'nile' | 'air', { label: string; boost: string }>;
    telemetryReady: string;
    telemetryWater: string;
    telemetryCo2: string;
    statusThriving: string;
    statusGrowing: string;
    statusEmerging: string;
    nileClean: string;
    nileMid: string;
    nileDirty: string;
    airClean: string;
    airMid: string;
    airPolluted: string;
    solarLabel: string;
    solarDesc: string;
    recyclingLabel: string;
    recyclingDesc: string;
    greeneryLabel: string;
    greeneryDesc: string;
    filesHeading: string;
    filesCountFmt: string;
    problemHeading: string;
    impactPrefix: string;
    solutionsHeading: string;
    egyptProjectLabel: string;
    partnerProjectLabel: string;
    outcomeLabel: string;
    quizHeading: string;
    quizWrong: string;
    quizCorrect: string;
    commitHint: string;
    completedBadgeFmt: string;
    commitBtnFmt: string;
    listenSummaryBtn: string;
    advisorEyebrow: string;
    advisorTitle: string;
    advisorSubtitle: string;
    advisorWelcome: string;
    advisorPlaceholder: string;
    advisorAskBtn: string;
    advisorStopBtn: string;
    advisorResetBtn: string;
    advisorStarters: string[];
    advisorScopeBadge: string;
  };
  assistant: {
    eyebrow: string;
    title: string;
    subtitle: string;
    newChatBtn: string;
    welcomeFmt: string;
    defaultSuggestions: string[];
    thinkingText: string;
    streamingText: string;
    sourcesLabel: string;
    placeholder: string;
    askBtn: string;
    stopBtn: string;
    sidebarTitle: string;
    sidebarSub: string;
    topics: string[];
    starters: Array<{ topicIndex: number; text: string }>;
    liveBadgeTitle: string;
    liveBadgeBody: string;
    askPillLabel: string;
  };
  profile: {
    changeAvatarAria: string;
    changeAvatarBtn: string;
    closeAvatarBtn: string;
    chooseAvatarPrompt: string;
    uploadPhotoBtn: string;
    useUploadedBtn: string;
    removePhotoBtn: string;
    levelLabelFmt: string;
    remainingPtsFmt: string;
    pillarsHeading: string;
    editBtn: string;
    fxOnBtn: string;
    fxOffBtn: string;
    resetBtn: string;
    resetConfirmText: string;
    resetConfirmYes: string;
    nameField: string;
    originField: string;
    statWords: string;
    statDishes: string;
    statTraditions: string;
    statEco: string;
    statStreak: string;
    certificateHeading: string;
    certificateSub: string;
    certificateSavedBtn: string;
    certificateSaveBtn: string;
    certificateLoading: string;
    certificateBanner: string;
    certificateTitle: string;
    certificateAwardedTo: string;
    stampsHeading: string;
    stampsEarnedFmt: string;
    stampedLabel: string;
    lockedLabel: string;
    dreamHeading: string;
    dreamSub: string;
    dreamNoteLabel: string;
    saveDreamBtn: string;
    savedMsg: string;
    reportHeading: string;
    copyReportBtn: string;
    copiedReportBtn: string;
    pillars: [string, string, string, string, string];
    levelTitles: [string, string, string, string];
    badges: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; descLocked: string; descUnlocked: string },
    ];
  };
  toasts: {
    word: string;
    dish: string;
    tradition: string;
    place: string;
    eco: string;
  };
}

export interface SiteLocaleBundle {
  key: SiteLocaleKey;
  lang: string;
  dir: 'rtl' | 'ltr';
  mapsLang: string;
  aiLanguageName: string;
  ttsDialect: 'eg' | 'sa' | 'en' | 'intl';
  ttsLang: string;
  isSaudi: boolean;
  ui: LocalizedCoreUI;
  dishes: Record<string, LocalizedDishOverride>;
  traditions: Record<string, LocalizedTraditionOverride>;
  landmarks: Record<string, LocalizedLandmarkOverride>;
  ecoIssues: Record<string, LocalizedEcoIssueOverride>;
  dreams: Record<string, LocalizedDreamOption>;
  mawlidSweets: LocalizedMawlidSweet[];
  proverbs: LocalizedProverb[];
  isTranslatingLocale?: boolean;
  dynamicCountryName?: string;
  dynamicHome?: {
    countryDisplay?: string;
    cityMap?: Record<string, string>;
    originMap?: Record<string, string>;
    proverbs?: LocalizedProverb[];
    dreams?: Record<string, { title: string; roleDescription: string }>;
    ecoTitles?: Record<string, string>;
    dishNames?: Record<string, string>;
    traditionTitles?: Record<string, string>;
    landmarkNames?: Record<string, string>;
    wotdWord?: string;
    wotdExample?: string;
    levelTitles?: string[];
  };
}

export type PartialLocaleSources = {
  dishes: Dish[];
  traditions: Tradition[];
  landmarks: Landmark[];
  ecoIssues: EcoIssue[];
  categories: DialectCategory[];
};
