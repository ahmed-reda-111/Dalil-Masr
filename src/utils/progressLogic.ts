import type {
  AppTab,
  BadgeInfo,
  DialectWord,
  EcoSimState,
  LevelInfo,
  UserProfile,
  UserProgress,
} from '../types/app';

export interface ContentTotals {
  words: number;
  dishes: number;
  traditions: number;
  landmarks: number;
  ecoIssues?: number;
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'يوسف',
  country: 'السعودية',
  saudiCity: 'جدة',
  egyptianOrigin: 'المنصورة',
  avatarId: 'pharaoh-explorer',
  dreamId: 'engineer',
  dreamNote: '',
};

export const DEFAULT_ECO_SIM: EcoSimState = {
  solarPercent: 45,
  recyclingPercent: 40,
  greeneryPercent: 50,
};

export function createInitialProgress(
  initialWordIds: string[] = [],
  initialPlaceIds: string[] = ['pyramids']
): UserProgress {
  return {
    points: initialWordIds.length * 10,
    streakDays: 1,
    learnedWordIds: [...initialWordIds],
    completedDishIds: [],
    completedTraditionIds: [],
    dreamTripPlaceIds: [...initialPlaceIds],
    completedEcoIds: [],
    ecoSim: { ...DEFAULT_ECO_SIM },
    lanternColors: {
      top: '#D99B16',
      body: '#2563EB',
      accent: '#EAB308',
      base: '#1E293B',
      lit: true,
    },
    kahkTopping: 'sugar',
    kahkToppings: ['sugar'],
    eggColors: ['#DC2626', '#0D9488', '#D99B16'],
    mawlidItems: ['سمسمية', 'حمصية'],
    lastSection: 'lahga',
    lastUpdatedIso: new Date().toISOString(),
  };
}

export function createCleanZeroProgress(): UserProgress {
  return {
    points: 0,
    streakDays: 0,
    learnedWordIds: [],
    completedDishIds: [],
    completedTraditionIds: [],
    dreamTripPlaceIds: [],
    completedEcoIds: [],
    ecoSim: { ...DEFAULT_ECO_SIM },
    lanternColors: {
      top: '#D99B16',
      body: '#2563EB',
      accent: '#EAB308',
      base: '#1E293B',
      lit: true,
    },
    kahkTopping: 'sugar',
    kahkToppings: [],
    eggColors: ['#DC2626', '#0D9488', '#D99B16'],
    mawlidItems: [],
    lastSection: 'home',
    lastUpdatedIso: new Date().toISOString(),
  };
}

export function normalizeStoredProgress(raw: Partial<UserProgress>): UserProgress {
  const base = createInitialProgress(['ezzayak', 'mashy', 'khalas'], ['pyramids']);
  return {
    ...base,
    ...raw,
    learnedWordIds: Array.isArray(raw.learnedWordIds)
      ? raw.learnedWordIds
      : base.learnedWordIds,
    completedDishIds: Array.isArray(raw.completedDishIds)
      ? raw.completedDishIds
      : base.completedDishIds,
    completedTraditionIds: Array.isArray(raw.completedTraditionIds)
      ? raw.completedTraditionIds
      : base.completedTraditionIds,
    dreamTripPlaceIds: Array.isArray(raw.dreamTripPlaceIds)
      ? raw.dreamTripPlaceIds
      : base.dreamTripPlaceIds,
    completedEcoIds: Array.isArray(raw.completedEcoIds)
      ? raw.completedEcoIds
      : base.completedEcoIds,
    kahkToppings: Array.isArray(raw.kahkToppings)
      ? raw.kahkToppings
      : [raw.kahkTopping ?? base.kahkTopping],
    ecoSim:
      raw.ecoSim &&
      typeof raw.ecoSim.solarPercent === 'number' &&
      typeof raw.ecoSim.recyclingPercent === 'number' &&
      typeof raw.ecoSim.greeneryPercent === 'number'
        ? raw.ecoSim
        : base.ecoSim,
  };
}

export function validateProfileInput(profile: {
  name: string;
  saudiCity: string;
  egyptianOrigin: string;
}): { valid: boolean; errors: Partial<Record<'name' | 'saudiCity' | 'egyptianOrigin', string>> } {
  const errors: Partial<Record<'name' | 'saudiCity' | 'egyptianOrigin', string>> = {};
  if (!profile.name.trim() || profile.name.trim().length < 2) {
    errors.name = 'اكتب اسمك الأول (حرفين على الأقل)';
  }
  if (!profile.saudiCity.trim()) {
    errors.saudiCity = 'اختار مدينتك في السعودية';
  }
  if (!profile.egyptianOrigin.trim()) {
    errors.egyptianOrigin = 'اختار أصلك في مصر';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function markWordLearned(
  progress: UserProgress,
  wordId: string,
  wordPoints = 10
): { nextProgress: UserProgress; pointsAwarded: number } {
  if (progress.learnedWordIds.includes(wordId)) {
    return { nextProgress: progress, pointsAwarded: 0 };
  }
  return {
    pointsAwarded: wordPoints,
    nextProgress: {
      ...progress,
      points: progress.points + wordPoints,
      learnedWordIds: [...progress.learnedWordIds, wordId],
      lastSection: 'lahga',
      lastUpdatedIso: new Date().toISOString(),
    },
  };
}

export function markDishCompleted(
  progress: UserProgress,
  dishId: string,
  dishPoints = 20
): { nextProgress: UserProgress; pointsAwarded: number } {
  if (progress.completedDishIds.includes(dishId)) {
    return { nextProgress: progress, pointsAwarded: 0 };
  }
  return {
    pointsAwarded: dishPoints,
    nextProgress: {
      ...progress,
      points: progress.points + dishPoints,
      completedDishIds: [...progress.completedDishIds, dishId],
      lastSection: 'akl',
      lastUpdatedIso: new Date().toISOString(),
    },
  };
}

export function markTraditionCompleted(
  progress: UserProgress,
  traditionId: string,
  traditionPoints = 15
): { nextProgress: UserProgress; pointsAwarded: number } {
  if (progress.completedTraditionIds.includes(traditionId)) {
    return { nextProgress: progress, pointsAwarded: 0 };
  }
  return {
    pointsAwarded: traditionPoints,
    nextProgress: {
      ...progress,
      points: progress.points + traditionPoints,
      completedTraditionIds: [...progress.completedTraditionIds, traditionId],
      lastSection: 'adat',
      lastUpdatedIso: new Date().toISOString(),
    },
  };
}

export function toggleDreamTripPlace(
  progress: UserProgress,
  placeId: string,
  addPoints = 10
): { nextProgress: UserProgress; added: boolean; pointsAwarded: number } {
  const exists = progress.dreamTripPlaceIds.includes(placeId);
  if (exists) {
    return {
      added: false,
      pointsAwarded: 0,
      nextProgress: {
        ...progress,
        dreamTripPlaceIds: progress.dreamTripPlaceIds.filter((id) => id !== placeId),
        lastSection: 'amaken',
        lastUpdatedIso: new Date().toISOString(),
      },
    };
  }
  return {
    added: true,
    pointsAwarded: addPoints,
    nextProgress: {
      ...progress,
      points: progress.points + addPoints,
      dreamTripPlaceIds: [...progress.dreamTripPlaceIds, placeId],
      lastSection: 'amaken',
      lastUpdatedIso: new Date().toISOString(),
    },
  };
}

export function markEcoIssueSolved(
  progress: UserProgress,
  ecoId: string,
  ecoPoints = 25
): { nextProgress: UserProgress; pointsAwarded: number } {
  const currentEco = progress.completedEcoIds ?? [];
  if (currentEco.includes(ecoId)) {
    return { nextProgress: progress, pointsAwarded: 0 };
  }
  return {
    pointsAwarded: ecoPoints,
    nextProgress: {
      ...progress,
      points: progress.points + ecoPoints,
      completedEcoIds: [...currentEco, ecoId],
      lastSection: 'egypt2050',
      lastUpdatedIso: new Date().toISOString(),
    },
  };
}

export interface EcoReadinessSummary {
  score: number;
  statusKey: 'emerging' | 'growing' | 'thriving';
  statusLabel: string;
  nileClarityLabel: string;
  airQualityLabel: string;
  co2ReductionPercent: number;
}

export function calculateEcoReadinessScore(sim: EcoSimState): EcoReadinessSummary {
  const solar = Math.min(100, Math.max(0, sim.solarPercent));
  const recycling = Math.min(100, Math.max(0, sim.recyclingPercent));
  const greenery = Math.min(100, Math.max(0, sim.greeneryPercent));

  const score = Math.round(solar * 0.35 + recycling * 0.3 + greenery * 0.35);
  const co2ReductionPercent = Math.round(solar * 0.55 + greenery * 0.35);

  if (score >= 78) {
    return {
      score,
      statusKey: 'thriving',
      statusLabel: 'مصر ٢٠٥٠ جاهزة · مدينة خضراء ومستدامة!',
      nileClarityLabel: 'نيل نقي ولامع',
      airQualityLabel: 'هواء صافي جداً',
      co2ReductionPercent,
    };
  }
  if (score >= 52) {
    return {
      score,
      statusKey: 'growing',
      statusLabel: 'في الطريق الصحيح · استمر في تحسين الحلول',
      nileClarityLabel: 'مياه متوسطة الصفاء',
      airQualityLabel: 'هواء يتحسن تدريجياً',
      co2ReductionPercent,
    };
  }
  return {
    score,
    statusKey: 'emerging',
    statusLabel: 'تحتاج تدخل سريع من أبطال البيئة',
    nileClarityLabel: 'نيل يحتاج تنظيف',
    airQualityLabel: 'عوادم مرتفعة',
    co2ReductionPercent,
  };
}

const LEVEL_THRESHOLDS = [
  { level: 1, title: 'مستكشف صغير', minPoints: 0 },
  { level: 2, title: 'ابن النيل', minPoints: 50 },
  { level: 3, title: 'مصري أصيل', minPoints: 120 },
  { level: 4, title: 'خبير مصر', minPoints: 220 },
];

export function calculateLevelInfo(points: number): LevelInfo {
  let current = LEVEL_THRESHOLDS[0];
  let next: (typeof LEVEL_THRESHOLDS)[number] | null = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i].minPoints) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      nextTitle: null,
      minPoints: current.minPoints,
      nextLevelPoints: current.minPoints,
      progressPercent: 100,
    };
  }

  const span = next.minPoints - current.minPoints;
  const gained = points - current.minPoints;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    level: current.level,
    title: current.title,
    nextTitle: next.title,
    minPoints: current.minPoints,
    nextLevelPoints: next.minPoints,
    progressPercent,
  };
}

export function calculateBadges(
  progress: UserProgress,
  totals: ContentTotals
): BadgeInfo[] {
  const levelInfo = calculateLevelInfo(progress.points);
  const completedEcoCount = progress.completedEcoIds?.length ?? 0;
  const ecoTotal = totals.ecoIssues ?? 5;

  return [
    {
      id: 'dialect-badge',
      title: 'وسام اللهجة',
      description: 'اتعلم 5 كلمات مصرية جديدة',
      current: progress.learnedWordIds.length,
      target: Math.min(5, totals.words),
      unlocked: progress.learnedWordIds.length >= Math.min(5, totals.words),
      tone: 'emerald',
    },
    {
      id: 'chef-badge',
      title: 'ذوّاق صغير',
      description: 'تعرّف على أكلتين مصريتين وأشهر مطاعمهم',
      current: progress.completedDishIds.length,
      target: Math.min(2, totals.dishes),
      unlocked: progress.completedDishIds.length >= Math.min(2, totals.dishes),
      tone: 'amber',
    },
    {
      id: 'explorer-badge',
      title: 'مستكشف',
      description: 'ضيف 3 أماكن في رحلة أحلامك لمصر',
      current: progress.dreamTripPlaceIds.length,
      target: Math.min(3, totals.landmarks),
      unlocked: progress.dreamTripPlaceIds.length >= Math.min(3, totals.landmarks),
      tone: 'sky',
    },
    {
      id: 'eco-hero-badge',
      title: 'حارس البيئة 2050',
      description: 'نفذ 3 حلول لحماية بيئة مصر 2050',
      current: completedEcoCount,
      target: Math.min(3, ecoTotal),
      unlocked: completedEcoCount >= Math.min(3, ecoTotal),
      tone: 'emerald',
    },
    {
      id: 'ambassador-badge',
      title: levelInfo.level >= 4 ? 'خبير مصر' : 'قريب: خبير مصر',
      description: 'اوصل للمستوى الرابع (220 نقطة)',
      current: progress.points,
      target: 220,
      unlocked: levelInfo.level >= 4,
      tone: 'slate',
    },
  ];
}

export function calculateOverallPercent(
  progress: UserProgress,
  totals: ContentTotals
): number {
  const ecoTotal = totals.ecoIssues ?? 0;
  const totalItems =
    totals.words + totals.dishes + totals.traditions + totals.landmarks + ecoTotal;
  if (totalItems === 0) return 0;

  const completedEcoCount = progress.completedEcoIds?.length ?? 0;
  const doneItems =
    Math.min(progress.learnedWordIds.length, totals.words) +
    Math.min(progress.completedDishIds.length, totals.dishes) +
    Math.min(progress.completedTraditionIds.length, totals.traditions) +
    Math.min(progress.dreamTripPlaceIds.length, totals.landmarks) +
    Math.min(completedEcoCount, ecoTotal);

  return Math.round((doneItems / totalItems) * 100);
}

export function getGreetingByHour(hour: number, name: string): string {
  const cleanName = name.trim() || 'بطل';
  if (hour >= 5 && hour < 12) {
    return `صباح الخير يا ${cleanName}`;
  }
  return `أهلاً بيك يا ${cleanName}`;
}

export function pickWordOfTheDay(
  words: DialectWord[],
  learnedIds: string[]
): DialectWord | null {
  if (words.length === 0) return null;
  const preferred = words.find((w) => w.id === 'delwaqty' && !learnedIds.includes(w.id));
  if (preferred) return preferred;
  const unlearned = words.find((w) => !learnedIds.includes(w.id));
  return unlearned ?? words[0];
}

export function getSectionTitle(tab: AppTab): string {
  switch (tab) {
    case 'home':
      return 'الرئيسية';
    case 'lahga':
      return 'اللهجة المصرية';
    case 'akl':
      return 'الأكل المصري';
    case 'adat':
      return 'عادات ومناسبات';
    case 'amaken':
      return 'أماكن لازم تعرفها';
    case 'egypt2050':
      return 'مصر 2050 والبيئة';
    case 'mosa3ed':
      return 'اسأل مساعد دليل مصر';
    case 'me':
      return 'ملفي';
  }
}

export function formatArabicCount(
  count: number,
  singular: string,
  dual: string,
  plural: string
): string {
  if (count === 1) return singular;
  if (count === 2) return dual;
  if (count >= 3 && count <= 10) return `${count} ${plural}`;
  return `${count} ${singular}`;
}

export function formatStreakText(days: number): string {
  if (days <= 1) return 'يوم واحد ورا بعض';
  if (days === 2) return 'يومين ورا بعض';
  if (days <= 10) return `${days} أيام ورا بعض`;
  return `${days} يوم ورا بعض`;
}

export function buildWeeklyParentReport(
  profile: UserProfile,
  progress: UserProgress,
  dreamTitle: string
): string {
  const words = progress.learnedWordIds.length;
  const dishes = progress.completedDishIds.length;
  const traditions = progress.completedTraditionIds.length;
  const places = progress.dreamTripPlaceIds.length;
  const ecoDone = progress.completedEcoIds?.length ?? 0;
  const level = calculateLevelInfo(progress.points);

  const wordsText = formatArabicCount(words, 'كلمة مصرية', 'كلمتين مصريتين', 'كلمات مصرية');
  const dishesText = formatArabicCount(dishes, 'مهمة أكل مصري', 'مهمتين أكل مصري', 'مهام أكل مصري');
  const tradText = formatArabicCount(traditions, 'نشاط تراثي', 'نشاطين تراثيين', 'أنشطة تراثية');
  const placesText = formatArabicCount(places, 'مكان واحد', 'مكانين', 'أماكن');
  const ecoText = formatArabicCount(ecoDone, 'تحدي بيئي', 'تحديين بيئيين', 'تحديات بيئية');

  const originCountry = profile.country ? `${profile.country} · ` : '';

  return (
    `تقرير دليل مصر الأسبوعي — ${profile.name} (${originCountry}${profile.saudiCity} · جذوره في ${profile.egyptianOrigin})\n` +
    `• المستوى الحالي: المستوى ${level.level} (${level.title}) بإجمالي ${progress.points} نقطة.\n` +
    `• اللهجة: اتعلم ${wordsText} وقارنها باللهجة السعودية.\n` +
    `• الأكل والعيلة: خلص ${dishesText} في البيت.\n` +
    `• العادات والأماكن: شارك في ${tradText} وأضاف ${placesText} لرحلة أحلامه في مصر.\n` +
    `• مصر ٢٠٥٠ والبيئة: نفذ ${ecoText} لحماية النيل والطاقة النظيفة.\n` +
    `• حلم المستقبل: ${dreamTitle}${profile.dreamNote ? ` — "${profile.dreamNote}"` : ''}.`
  );
}

export function getDishCountryComparison(
  dishId: string,
  countryName: string | undefined,
  cityName: string | undefined,
  defaultNote: string
): string {
  const country = (countryName || 'السعودية').trim();
  const city = (cityName || '').trim();
  const locationLabel = city ? `${city} (${country})` : country;

  if (country === 'اليمن') {
    const map: Record<string, string> = {
      koshary: `في ${locationLabel} الناس بتحب الزربيان والمندي، والكشري في مصر برضه بيجمع الأرز والعدس والمكرونة بطبقات غنية ونكهة دقة مميزة!`,
      molokhia: `زي ما السلتة والفحسة بيتقدموا سخنين في ${locationLabel}، الملوخية المصرية بالطشة بتتقدم سخنة مع العيش أو الأرز!`,
      foul: `الفول بالقلابة مشهور جداً على سفرة الفطار في ${locationLabel}، وفي مصر بنعمله مدمس بالطحينة والليمون والكمون.`,
      feteer: `الفطير المشلتت المورق بالسمنة قريب في فكرته من بنت الصحن والملوح اليمني الجميل في ${locationLabel}!`,
      taameya: `في ${locationLabel} الناس بتعرف الفلافل والطعمية بالحمص أو الفول، وفي مصر بنعمل الطعمية خضرا بالفول المدشوش والسمسم.`,
      omali: `زي ما العريكة والمعصوب والفتة بالتمر من أحلى الحلويات الدافية في ${locationLabel}، أم علي في مصر بتدفي البيت كله!`,
    };
    return map[dishId] ?? defaultNote;
  }

  if (country === 'العراق') {
    const map: Record<string, string> = {
      koshary: `في ${locationLabel} السفرة بتتميز بالدولمة والقوزي، وفي مصر الكشري هو الطبق الشعبي الأول اللي بيجمع الأرز والعدس في طبق واحد!`,
      molokhia: `زي ما البامية العراقية والمرق ليهم مكانة خاصة في ${locationLabel}، الملوخية المصرية بالطشة هي نجمة السفرة المصرية!`,
      foul: `في ${locationLabel} الفطار الأصيل بيكون بالكاهي والقيمر أو الباقلاء بالدهن، وفي مصر الفول المدمس بالليمون هو ملك الفطار!`,
      feteer: `الفطير المشلتت المورق بالسمنة البلدي قريب في حلاوة طبقاته من الكاهي العراقي الشهير في ${locationLabel}!`,
      taameya: `في ${locationLabel} لفة الفلافل بالعنبة والصمون مشهورة جداً، وفي مصر الطعمية بالسمسم والفول المدشوش ليها طعم مميز!`,
      omali: `زي ما الكليجة والدهين بيتعملوا في لمة العيلة في ${locationLabel}، طاجن أم علي بالمكسرات واللبن بيجمع كل العيلة في مصر!`,
    };
    return map[dishId] ?? defaultNote;
  }

  if (country === 'سوريا' || country === 'لبنان' || country === 'الأردن' || country === 'فلسطين') {
    const map: Record<string, string> = {
      koshary: `في ${locationLabel} عندكم المجدرة اللذيذة بالعدس والأرز والبصل المحمر، والكشري المصري هو ابن عمها اللي ضاف المكرونة والصلصة والحمص!`,
      molokhia: `في ${locationLabel} الملوخية بتتعمل بورق كامل أحياناً، أما في مصر فبنخرطها ناعمة ونعمل عليها طشة الثوم والكزبرة!`,
      foul: `الفول المدمس بالزيت والليمون والكمون قاسم مشترك جميل بين سفرة ${locationLabel} ومصر!`,
      feteer: `الفطير المشلتت المصري المورق يشبه الرقاقات والفطاير المورقة اللذيذة في ${locationLabel}.`,
      taameya: `في ${locationLabel} الفلافل بتتعمل بالحمص، وفي مصر اسمها طعمية وبتتعمل بالفول المدشوش والخضرة!`,
      omali: `زي الكنافة والحلويات السخنة في ${locationLabel}، أم علي المصرية باللبن والمكسرات من أشهر حلويات العزايم!`,
    };
    return map[dishId] ?? defaultNote;
  }

  if (country === 'السودان') {
    const map: Record<string, string> = {
      koshary: `أهلنا في ${locationLabel} بيحبوا الأكلات الدافية ولمة السفرة، والكشري المصري طبق مشبع بيجمع كل المكونات البسيطة بحب!`,
      molokhia: `الملوخية والخضرة على ضفاف النيل بتجمع بين مطبخ ${locationLabel} ومطبخ مصر بنفس الروح الطيبة!`,
      foul: `الفول المدمس بالزيت والطحينة ملك الفطار في مصر و${locationLabel} على حد سواء!`,
      feteer: `القراصة والكسرة في ${locationLabel} ليهم سحرهم زي الفطير المشلتت بالعسل في الريف المصري.`,
      taameya: `الطعمية السودانية والمصرية الاتنين بيتعملوا بطعم مقرمش وريحة التوابل الأصيلة.`,
      omali: `أم علي السخنة باللبن والمكسرات هتعجب كل العيلة في ${locationLabel} مع كوباية الشاي بالنعناع!`,
    };
    return map[dishId] ?? defaultNote;
  }

  if (country === 'جزر القمر') {
    const map: Record<string, string> = {
      koshary: `في ${locationLabel} الناس بتحب البيلاو القمري بالأرز والتوابل العطرية، والكشري المصري برضه بيجمع الأرز والعدس والبهارات الحلال!`,
      molokhia: `زي ما الماتسابا القمرية بتتعمل بالخضرة الغنية في ${locationLabel}، الملوخية المصرية بالطشة بتجمع البيت على سفرة دافية!`,
      foul: `الفول المدمس بالليمون والكمون ينفع فطار مصري أصيل ومناسب جداً لمحبي الأكلات المشبعة في ${locationLabel}.`,
      feteer: `الفطير المشلتت المورق بالسمنة والعسل قريب في دفئه من المعجنات القمرية الحلوة مع الشاي بالفانيليا في ${locationLabel}!`,
      taameya: `الطعمية المصرية المقرمشة بالسمسم هتليق جداً مع سفرة ${locationLabel} بجانب السمك أو السلطة.`,
      omali: `زي ما الحلويات الدافية بجوز الهند والفانيليا مميزة في ${locationLabel}، أم علي المصرية باللبن والمكسرات من أحلى التحليات الحلال!`,
    };
    return map[dishId] ?? defaultNote;
  }

  if (country === 'الإمارات' || country === 'الكويت' || country === 'قطر' || country === 'المغرب العربي') {
    return `أكلة ${locationLabel} المفضلة ليها نكهتها الأصيلة، و${dishId === 'omali' ? 'أم علي المصرية' : 'الأكلة المصرية دي'} بتتشارك معاها في كرم الضيافة ولمة العيلة!`;
  }

  return defaultNote;
}

export function getServingScaleNote(servings: number, dishName: string): string {
  if (servings <= 2) {
    return `كمية خفيفة ليك ولشخص معاك لتحضير ${dishName} بسرعة.`;
  }
  if (servings <= 4) {
    return `مقاس عائلي متوسط يكفي ${servings} أشخاص على سفرة ${dishName}.`;
  }
  return `عزومة عائلية كبيرة تكفي ${servings} أشخاص وتفرح كل البيت بـ${dishName}!`;
}

export interface CulturalProverb {
  id: string;
  egyptian: string;
  saudi: string;
  lesson: string;
}

const DAILY_PROVERBS: CulturalProverb[] = [
  {
    id: 'garak',
    egyptian: 'الجار قبل الدار',
    saudi: 'الجار قبل الدار',
    lesson: 'في مصر والسعودية بنختار الجيران الطيبين الأول لأن الجيرة الحلوة نعمة.',
  },
  {
    id: 'eid-wahda',
    egyptian: 'إيد لوحدها ما تسقفش',
    saudi: 'يدٍ وحدة ما تصفق',
    lesson: 'التعاون بين الأهل والأصحاب في البلدين بيخلينا ننجح سوا.',
  },
  {
    id: 'sabr',
    egyptian: 'من جد وجد، واللي يصبر ينول',
    saudi: 'من صبر ظفر',
    lesson: 'الصبر والمذاكرة بيوصلوك لكل أحلامك سواء في السعودية أو مصر.',
  },
];

export function pickDailyProverb(dayOfMonth: number): CulturalProverb {
  const index = Math.abs(dayOfMonth) % DAILY_PROVERBS.length;
  return DAILY_PROVERBS[index];
}
