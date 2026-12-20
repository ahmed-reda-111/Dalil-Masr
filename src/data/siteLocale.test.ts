import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteLocaleKey } from './siteLocale';
import { resolveCountryLocally } from './worldAtlas';
import { EG_LOCALE_BUNDLE, SA_LOCALE_BUNDLE } from './sitePacksArabic';
import { EN_LOCALE_BUNDLE, FR_LOCALE_BUNDLE, ZH_LOCALE_BUNDLE } from './sitePacksGlobal';
import { DISHES, ECO_ISSUES, LANDMARKS, TRADITIONS } from './content';
import { getFamousPlacesForDish } from './famousDishPlaces';

const HAS_ARABIC_CHAR = /[\u0600-\u06FF]/;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

test('resolveSiteLocaleKey maps nationality aliases and country names accurately', () => {
  assert.equal(resolveSiteLocaleKey('السعودية'), 'sa');
  assert.equal(resolveSiteLocaleKey('سعودي'), 'sa');
  assert.equal(resolveSiteLocaleKey('مصر'), 'eg');
  assert.equal(resolveSiteLocaleKey('مصري'), 'eg');
  assert.equal(resolveSiteLocaleKey('الصين'), 'zh');
  assert.equal(resolveSiteLocaleKey('صيني'), 'zh');
  assert.equal(resolveSiteLocaleKey('فرنسا'), 'fr');
  assert.equal(resolveSiteLocaleKey('فرنسي'), 'fr');
  assert.equal(resolveSiteLocaleKey('فرنساوي'), 'fr');
  assert.equal(resolveSiteLocaleKey('United States'), 'en');
  assert.equal(resolveSiteLocaleKey('أمريكا'), 'en');
});

test('worldAtlas resolves nationality keywords like صيني and فرنساوي locally in zero latency', () => {
  const china = resolveCountryLocally('صيني');
  assert.ok(china);
  assert.equal(china.name, 'الصين');
  assert.ok(china.cities.includes('بكين'));

  const france = resolveCountryLocally('فرنساوي');
  assert.ok(france);
  assert.equal(france.name, 'فرنسا');
  assert.ok(france.cities.includes('باريس'));
});

test('non-Arabic locale bundles have zero Arabic text leaks and full content coverage', () => {
  for (const bundle of [ZH_LOCALE_BUNDLE, FR_LOCALE_BUNDLE, EN_LOCALE_BUNDLE]) {
    assert.equal(bundle.dir, 'ltr');
    const strings = [
      ...collectStrings(bundle.ui),
      ...collectStrings(bundle.dishes),
      ...collectStrings(bundle.traditions),
      ...collectStrings(bundle.landmarks),
      ...collectStrings(bundle.ecoIssues),
      ...collectStrings(bundle.dreams),
      ...bundle.mawlidSweets.flatMap((s) => [s.name, s.subtitle, s.fact]),
      ...bundle.proverbs.flatMap((p) => [p.local, p.lesson]),
    ];

    for (const text of strings) {
      assert.equal(
        HAS_ARABIC_CHAR.test(text),
        false,
        `Unexpected Arabic character in ${bundle.key} bundle string: ${text}`
      );
    }

    for (const dish of DISHES) {
      assert.ok(bundle.dishes[dish.id], `Missing ${bundle.key} dish localization for ${dish.id}`);
    }
    for (const trad of TRADITIONS) {
      assert.ok(bundle.traditions[trad.id], `Missing ${bundle.key} tradition localization for ${trad.id}`);
    }
    for (const landmark of LANDMARKS) {
      assert.ok(bundle.landmarks[landmark.id], `Missing ${bundle.key} landmark localization for ${landmark.id}`);
    }
    for (const eco of ECO_ISSUES) {
      assert.ok(bundle.ecoIssues[eco.id], `Missing ${bundle.key} ecoIssue localization for ${eco.id}`);
    }
  }
});

test('Saudi and Egyptian Arabic bundles keep distinct regional phrasing and Egypt 2050 AI labels', () => {
  assert.equal(SA_LOCALE_BUNDLE.dir, 'rtl');
  assert.equal(EG_LOCALE_BUNDLE.dir, 'rtl');
  assert.notEqual(SA_LOCALE_BUNDLE.ui.tagline, EG_LOCALE_BUNDLE.ui.tagline);
  assert.ok(SA_LOCALE_BUNDLE.ui.egypt2050.advisorTitle.length > 5);
  assert.ok(EG_LOCALE_BUNDLE.ui.egypt2050.advisorTitle.length > 5);
  assert.equal(SA_LOCALE_BUNDLE.ui.dialect.quickFrenchBtn.length > 0, true);
});

test('new halal Egyptian dishes hamam, mahshi, and tarb are included in all locale bundles', () => {
  const dishIds = new Set(DISHES.map((d) => d.id));
  for (const id of ['hamam', 'mahshi', 'tarb']) {
    assert.ok(dishIds.has(id), `Expected dish ${id} in DISHES`);
    assert.ok(SA_LOCALE_BUNDLE.dishes[id], `Expected ${id} in Saudi bundle`);
    assert.ok(EN_LOCALE_BUNDLE.dishes[id], `Expected ${id} in English bundle`);
    assert.ok(ZH_LOCALE_BUNDLE.dishes[id], `Expected ${id} in Chinese bundle`);
    assert.ok(FR_LOCALE_BUNDLE.dishes[id], `Expected ${id} in French bundle`);
  }
});

test('all 9 dishes include famous halal places across EG, SA, EN, ZH, and FR with zero Arabic leaks in LTR locales', () => {
  for (const key of ['eg', 'sa', 'en', 'zh', 'fr'] as const) {
    for (const dish of DISHES) {
      const places = getFamousPlacesForDish(dish.id, key);
      assert.ok(places.length >= 2, `Expected >=2 famous places for ${dish.id} in ${key}`);
      for (const p of places) {
        assert.ok(p.name.trim().length > 0 && p.city.trim().length > 0 && p.note.trim().length > 0);
        assert.ok(
          typeof p.mapsUrl === 'string' && p.mapsUrl.startsWith('https://www.google.com/maps/'),
          `Expected valid Google Maps GPS URL for ${dish.id}/${p.name}`
        );
        if (key === 'en' || key === 'zh' || key === 'fr') {
          assert.equal(
            HAS_ARABIC_CHAR.test(`${p.name} ${p.city} ${p.note}`),
            false,
            `Unexpected Arabic text in famousPlaces (${key}/${dish.id}): ${p.name}`
          );
        }
      }
    }
  }
});
