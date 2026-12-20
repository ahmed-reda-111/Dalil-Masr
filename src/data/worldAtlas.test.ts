import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCountryHalalDishes,
  isKnownWorldCityLocally,
  isStrictlyHalalText,
  normalizePlaceText,
  resolveCountryLocally,
  sanitizeHalalDishes,
} from './worldAtlas.ts';

test('resolveCountryLocally recognizes misspelled Arabic countries like كزخستان and returns governorates', () => {
  const kz = resolveCountryLocally('كزخستان');
  assert.ok(kz);
  assert.equal(kz.name, 'كازاخستان');
  assert.ok(kz.cities.includes('أستانا'));
  assert.ok(kz.cities.includes('ألماتي'));
});

test('resolveCountryLocally recognizes جزر القمر and returns Comorian cities & 100% halal dishes', () => {
  const km = resolveCountryLocally('جزر القمر');
  assert.ok(km);
  assert.equal(km.name, 'جزر القمر');
  assert.ok(km.cities.includes('موروني'));
  const dishes = getCountryHalalDishes('جزر القمر');
  assert.ok(dishes.length >= 3);
  assert.ok(dishes.every((d) => isStrictlyHalalText(`${d.name} ${d.description}`)));
});

test('sanitizeHalalDishes strips any non-halal pork or alcohol dishes strictly', () => {
  const filtered = sanitizeHalalDishes([
    { name: 'كباب حلال', description: 'لحم ضأن حلال مشوي مع الأرز' },
    { name: 'طبق لحم خنزير', description: 'وصفة غير حلال' },
    { name: 'دجاج بصلصة النبيذ', description: 'مطبوخ بالكحول والبيكون' },
    { name: 'Pork chop', description: 'Cooked with red wine' },
    { name: 'سمك مشوي بالليمون', description: 'سمك طازج بالكمون وعصير الليمون' },
  ]);
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].name, 'كباب حلال');
  assert.equal(filtered[1].name, 'سمك مشوي بالليمون');
});

test('resolveCountryLocally handles Arabic letter variants (أ/ا, ة/ه) and English aliases', () => {
  assert.equal(resolveCountryLocally('المانيا')?.name, 'ألمانيا');
  assert.equal(resolveCountryLocally('سعوديه')?.name, 'السعودية');
  assert.equal(resolveCountryLocally('kazakhstan')?.name, 'كازاخستان');
  assert.equal(resolveCountryLocally('بلد وهمية'), null);
});

test('isKnownWorldCityLocally validates real world cities and rejects fake text', () => {
  assert.equal(isKnownWorldCityLocally('ألماتي'), true);
  assert.equal(isKnownWorldCityLocally('الرياض'), true);
  assert.equal(isKnownWorldCityLocally('موروني'), true);
  assert.equal(isKnownWorldCityLocally('مدينة غير حقيقية'), false);
  assert.equal(normalizePlaceText('  أَلْمَانِيَا  '), 'المانيا');
});
