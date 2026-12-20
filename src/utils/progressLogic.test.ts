import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeeklyParentReport,
  calculateBadges,
  calculateEcoReadinessScore,
  calculateLevelInfo,
  calculateOverallPercent,
  createCleanZeroProgress,
  createInitialProgress,
  formatArabicCount,
  formatStreakText,
  getDishCountryComparison,
  getGreetingByHour,
  getSectionTitle,
  getServingScaleNote,
  markDishCompleted,
  markEcoIssueSolved,
  markTraditionCompleted,
  markWordLearned,
  normalizeStoredProgress,
  pickDailyProverb,
  pickWordOfTheDay,
  toggleDreamTripPlace,
  validateProfileInput,
} from './progressLogic';
import type { DialectWord } from '../types/app';

test('createCleanZeroProgress starts completely empty at 0 points', () => {
  const zero = createCleanZeroProgress();
  assert.equal(zero.points, 0);
  assert.equal(zero.streakDays, 0);
  assert.deepEqual(zero.learnedWordIds, []);
  assert.deepEqual(zero.completedDishIds, []);
  assert.deepEqual(zero.completedTraditionIds, []);
  assert.deepEqual(zero.dreamTripPlaceIds, []);
  assert.deepEqual(zero.completedEcoIds, []);
  assert.deepEqual(zero.mawlidItems, []);
});

test('formatArabicCount and formatStreakText produce proper Arabic phrasing', () => {
  assert.equal(formatStreakText(1), 'يوم واحد ورا بعض');
  assert.equal(formatStreakText(2), 'يومين ورا بعض');
  assert.equal(formatStreakText(7), '7 أيام ورا بعض');
  assert.equal(formatArabicCount(1, 'كلمة', 'كلمتين', 'كلمات'), 'كلمة');
  assert.equal(formatArabicCount(2, 'كلمة', 'كلمتين', 'كلمات'), 'كلمتين');
  assert.equal(formatArabicCount(5, 'كلمة', 'كلمتين', 'كلمات'), '5 كلمات');
});

test('validateProfileInput rejects empty fields and accepts valid Arabic profile', () => {
  const invalid = validateProfileInput({ name: ' ', saudiCity: '', egyptianOrigin: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.saudiCity);
  assert.ok(invalid.errors.egyptianOrigin);

  const valid = validateProfileInput({
    name: 'يوسف',
    saudiCity: 'جدة',
    egyptianOrigin: 'المنصورة',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('markWordLearned awards 10 points once and ignores duplicate completions', () => {
  const start = createInitialProgress(['ezzayak'], ['pyramids']);
  const first = markWordLearned(start, 'delwaqty', 10);
  assert.equal(first.pointsAwarded, 10);
  assert.equal(first.nextProgress.points, 20);
  assert.deepEqual(first.nextProgress.learnedWordIds, ['ezzayak', 'delwaqty']);

  const duplicate = markWordLearned(first.nextProgress, 'delwaqty', 10);
  assert.equal(duplicate.pointsAwarded, 0);
  assert.equal(duplicate.nextProgress.points, 20);
});

test('markDishCompleted, markTraditionCompleted, and markEcoIssueSolved award points idempotently', () => {
  const start = createInitialProgress();
  const dishRes = markDishCompleted(start, 'koshary', 20);
  assert.equal(dishRes.pointsAwarded, 20);
  assert.equal(dishRes.nextProgress.points, 20);

  const tradRes = markTraditionCompleted(dishRes.nextProgress, 'ramadan', 15);
  assert.equal(tradRes.pointsAwarded, 15);
  assert.equal(tradRes.nextProgress.points, 35);

  const repeatTrad = markTraditionCompleted(tradRes.nextProgress, 'ramadan', 15);
  assert.equal(repeatTrad.pointsAwarded, 0);
  assert.equal(repeatTrad.nextProgress.points, 35);

  const ecoRes = markEcoIssueSolved(repeatTrad.nextProgress, 'nile-clean', 25);
  assert.equal(ecoRes.pointsAwarded, 25);
  assert.equal(ecoRes.nextProgress.points, 60);
  assert.deepEqual(ecoRes.nextProgress.completedEcoIds, ['nile-clean']);
  assert.equal(ecoRes.nextProgress.lastSection, 'egypt2050');

  const repeatEco = markEcoIssueSolved(ecoRes.nextProgress, 'nile-clean', 25);
  assert.equal(repeatEco.pointsAwarded, 0);
  assert.equal(repeatEco.nextProgress.points, 60);
});

test('toggleDreamTripPlace adds and removes places accurately', () => {
  const start = createInitialProgress([], ['pyramids']);
  const added = toggleDreamTripPlace(start, 'luxor', 10);
  assert.equal(added.added, true);
  assert.deepEqual(added.nextProgress.dreamTripPlaceIds, ['pyramids', 'luxor']);
  assert.equal(added.nextProgress.points, 10);

  const removed = toggleDreamTripPlace(added.nextProgress, 'luxor', 10);
  assert.equal(removed.added, false);
  assert.deepEqual(removed.nextProgress.dreamTripPlaceIds, ['pyramids']);
});

test('calculateEcoReadinessScore classifies emerging, growing, and thriving futures', () => {
  const low = calculateEcoReadinessScore({
    solarPercent: 20,
    recyclingPercent: 20,
    greeneryPercent: 20,
  });
  assert.equal(low.statusKey, 'emerging');
  assert.equal(low.score, 20);

  const mid = calculateEcoReadinessScore({
    solarPercent: 60,
    recyclingPercent: 55,
    greeneryPercent: 60,
  });
  assert.equal(mid.statusKey, 'growing');

  const high = calculateEcoReadinessScore({
    solarPercent: 90,
    recyclingPercent: 85,
    greeneryPercent: 90,
  });
  assert.equal(high.statusKey, 'thriving');
  assert.ok(high.score >= 85);
});

test('calculateLevelInfo and calculateBadges compute progression thresholds including eco badge', () => {
  assert.equal(calculateLevelInfo(0).level, 1);
  assert.equal(calculateLevelInfo(60).level, 2);
  const lvl3 = calculateLevelInfo(120);
  assert.equal(lvl3.level, 3);
  assert.equal(lvl3.title, 'مصري أصيل');
  const lvl4 = calculateLevelInfo(250);
  assert.equal(lvl4.level, 4);
  assert.equal(lvl4.title, 'خبير مصر');

  let prog = createInitialProgress(['a', 'b', 'c', 'd', 'e'], ['pyramids', 'luxor', 'aswan']);
  prog = markDishCompleted(prog, 'koshary', 20).nextProgress;
  prog = markDishCompleted(prog, 'molokhia', 20).nextProgress;
  prog = markEcoIssueSolved(prog, 'nile-clean', 25).nextProgress;
  prog = markEcoIssueSolved(prog, 'solar-power', 25).nextProgress;
  prog = markEcoIssueSolved(prog, 'water-saving', 25).nextProgress;

  const badges = calculateBadges(prog, {
    words: 20,
    dishes: 6,
    traditions: 4,
    landmarks: 6,
    ecoIssues: 5,
  });
  assert.equal(badges[0].unlocked, true);
  assert.equal(badges[1].unlocked, true);
  assert.equal(badges[2].unlocked, true);
  const ecoBadge = badges.find((b) => b.id === 'eco-hero-badge');
  assert.ok(ecoBadge);
  assert.equal(ecoBadge.unlocked, true);
});

test('normalizeStoredProgress upgrades legacy progress objects without crashing', () => {
  const legacy = normalizeStoredProgress({
    points: 90,
    learnedWordIds: ['ezzayak'],
  });
  assert.equal(legacy.points, 90);
  assert.deepEqual(legacy.completedEcoIds, []);
  assert.equal(legacy.ecoSim.solarPercent, 45);
  assert.equal(getSectionTitle('egypt2050'), 'مصر 2050 والبيئة');
});

test('calculateOverallPercent, greeting, word of day, serving scale, proverb, and parent report', () => {
  const prog = createInitialProgress(['w1', 'w2'], ['p1']);
  const pct = calculateOverallPercent(prog, {
    words: 10,
    dishes: 4,
    traditions: 4,
    landmarks: 2,
    ecoIssues: 5,
  });
  assert.equal(pct, 12);

  assert.equal(getGreetingByHour(9, 'يوسف'), 'صباح الخير يا يوسف');
  assert.equal(getGreetingByHour(18, 'يوسف'), 'أهلاً بيك يا يوسف');

  const sampleWords: DialectWord[] = [
    {
      id: 'ezzayak',
      word: 'إزيك',
      saudiWord: 'كيف حالك',
      category: 'تحيات',
      egyptianExample: 'إزيك',
      saudiExample: 'كيف حالك',
      meaning: 'تحية',
      funTip: 'tip',
    },
    {
      id: 'delwaqty',
      word: 'دلوقتي',
      saudiWord: 'الحين',
      category: 'كلمات يومية',
      egyptianExample: 'تعالى دلوقتي',
      saudiExample: 'تعال الحين',
      meaning: 'الآن',
      funTip: 'tip',
    },
  ];
  assert.equal(pickWordOfTheDay(sampleWords, [])?.id, 'delwaqty');
  assert.equal(pickWordOfTheDay(sampleWords, ['delwaqty'])?.id, 'ezzayak');

  assert.ok(getServingScaleNote(2, 'كشري').includes('كشري'));
  assert.ok(getServingScaleNote(6, 'ملوخية').includes('6 أشخاص'));
  assert.ok(pickDailyProverb(10).egyptian.length > 0);
  assert.ok(pickDailyProverb(10).saudi.length > 0);

  const report = buildWeeklyParentReport(
    {
      name: 'يوسف',
      country: 'اليمن',
      saudiCity: 'صنعاء',
      egyptianOrigin: 'المنصورة',
      dreamId: 'engineer',
      dreamNote: 'هصمم كباري حديثة',
    },
    prog,
    'مهندس مدن ذكية'
  );
  assert.ok(report.includes('يوسف'));
  assert.ok(report.includes('اليمن'));
  assert.ok(report.includes('صنعاء'));
  assert.ok(report.includes('المنصورة'));
  assert.ok(report.includes('مهندس مدن ذكية'));
  assert.ok(report.includes('مصر ٢٠٥٠ والبيئة'));
});

test('getDishCountryComparison adapts dish notes for Yemen, Iraq, and fallback', () => {
  const yemenKoshary = getDishCountryComparison('koshary', 'اليمن', 'صنعاء', 'افتراضي');
  assert.ok(yemenKoshary.includes('صنعاء'));
  assert.ok(yemenKoshary.includes('اليمن'));

  const iraqFoul = getDishCountryComparison('foul', 'العراق', 'بغداد', 'افتراضي');
  assert.ok(iraqFoul.includes('بغداد'));
  assert.ok(iraqFoul.includes('العراق'));
});
