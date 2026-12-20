import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveCountryLocally,
  searchCountriesLocally,
} from './worldAtlas';
import {
  hasBuiltInCountryDialect,
  localizeDialectWordsForCountry,
} from './countryDialects';
import type { DialectWord } from '../types/app';

const SAMPLE_WORDS: DialectWord[] = [
  {
    id: 'ezzayak',
    word: 'إزيك',
    saudiWord: 'كيف حالك',
    meaning: 'سؤال عن الحال',
    egyptianExample: 'إزيك النهارده؟',
    saudiExample: 'كيف حالك اليوم؟',
    funTip: 'كلمة ودودة',
    category: 'تحيات',
  },
  {
    id: 'teslam-eedak',
    word: 'تسلم إيدك',
    saudiWord: 'الله يعطيك العافية',
    meaning: 'شكر لطيف',
    egyptianExample: 'تسلم إيدك يا ماما',
    saudiExample: 'الله يعطيك العافية',
    funTip: 'تشكر بيها اللي تعب',
    category: 'العيلة والبيت',
  },
];

test('worldAtlas resolves spelling variant اليبان to اليابان and finds prefix matches instantly', () => {
  const jp = resolveCountryLocally('اليبان');
  assert.ok(jp);
  assert.equal(jp.name, 'اليابان');
  assert.ok(jp.cities.includes('طوكيو'));

  const suggestions = searchCountriesLocally('اليب', 5);
  assert.ok(suggestions.some((c) => c.name === 'اليابان'));

  const dj = resolveCountryLocally('جيبوتي');
  assert.ok(dj);
  assert.equal(dj.name, 'جيبوتي');
});

test('localizeDialectWordsForCountry maps Egypt vs Japan (اليابان / اليبان)', () => {
  const jpLocalized = localizeDialectWordsForCountry(SAMPLE_WORDS, 'اليبان');
  assert.equal(jpLocalized.canonicalCountry, 'اليابان');
  assert.equal(jpLocalized.isSaudi, false);
  assert.equal(jpLocalized.comparisonTitle, 'اللهجة المصرية واليابانية');
  assert.equal(jpLocalized.speechLang, 'ja-JP');
  assert.equal(jpLocalized.isArabicTarget, false);
  assert.ok(jpLocalized.words[0].saudiWord.includes('أوغينكي'));
  assert.ok(jpLocalized.words[1].saudiWord.includes('أريغاتو'));
  assert.ok(jpLocalized.situations && jpLocalized.situations.length > 0);
});

test('localizeDialectWordsForCountry maps Korea, Comoros, and defaults cleanly for Saudi Arabia', () => {
  assert.equal(hasBuiltInCountryDialect('اليابان'), true);
  assert.equal(hasBuiltInCountryDialect('كوريا الجنوبية'), true);

  const krLocalized = localizeDialectWordsForCountry(SAMPLE_WORDS, 'كوريا');
  assert.equal(krLocalized.canonicalCountry, 'كوريا الجنوبية');
  assert.equal(krLocalized.speechLang, 'ko-KR');
  assert.ok(krLocalized.words[0].saudiWord.includes('أنيونغ'));

  const kmLocalized = localizeDialectWordsForCountry(SAMPLE_WORDS, 'جزر القمر');
  assert.equal(kmLocalized.canonicalCountry, 'جزر القمر');
  assert.equal(kmLocalized.isArabicTarget, true);
  assert.ok(kmLocalized.words[0].saudiWord.length > 0);

  const saLocalized = localizeDialectWordsForCountry(SAMPLE_WORDS, 'السعودية');
  assert.equal(saLocalized.canonicalCountry, 'السعودية');
  assert.equal(saLocalized.isSaudi, true);
  assert.equal(saLocalized.words[0].saudiWord, 'كيف حالك');

  assert.equal(hasBuiltInCountryDialect('مصر'), true);
  const egLocalized = localizeDialectWordsForCountry(SAMPLE_WORDS, 'Egypt');
  assert.equal(egLocalized.canonicalCountry, 'السعودية');
  assert.equal(egLocalized.isSaudi, true);
  assert.equal(egLocalized.comparisonTitle, 'اللهجة المصرية والسعودية');
});
