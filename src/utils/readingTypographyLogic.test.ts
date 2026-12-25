import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampQuranFontSize,
  DEFAULT_READING_FONT,
  getNextReadingFontId,
  isValidReadingFontFamily,
  READING_FONT_OPTIONS,
  resolveReadingFontOption,
} from './readingTypographyLogic';

test('provides 4 distinct curated Arabic reading font options with unique ids', () => {
  assert.equal(READING_FONT_OPTIONS.length, 4);
  const ids = new Set(READING_FONT_OPTIONS.map((o) => o.id));
  assert.equal(ids.size, 4);
  assert.equal(DEFAULT_READING_FONT, 'amiri');
});

test('validates reading font family values safely', () => {
  assert.equal(isValidReadingFontFamily('amiri'), true);
  assert.equal(isValidReadingFontFamily('scheherazade'), true);
  assert.equal(isValidReadingFontFamily('noto_naskh'), true);
  assert.equal(isValidReadingFontFamily('ibm_plex'), true);
  assert.equal(isValidReadingFontFamily('comic_sans'), false);
  assert.equal(isValidReadingFontFamily(null), false);
  assert.equal(isValidReadingFontFamily(123), false);
});

test('resolves unknown or missing font ids to Amiri default', () => {
  assert.equal(resolveReadingFontOption(undefined).id, 'amiri');
  assert.equal(resolveReadingFontOption('unknown-font').id, 'amiri');
  assert.equal(resolveReadingFontOption('scheherazade').id, 'scheherazade');
  assert.ok(resolveReadingFontOption('noto_naskh').cssStack.includes('Noto Naskh Arabic'));
});

test('cycles cleanly through all 4 reading fonts', () => {
  const first = getNextReadingFontId('amiri');
  const second = getNextReadingFontId(first);
  const third = getNextReadingFontId(second);
  const wrapped = getNextReadingFontId(third);
  assert.equal(first, 'scheherazade');
  assert.equal(second, 'noto_naskh');
  assert.equal(third, 'ibm_plex');
  assert.equal(wrapped, 'amiri');
});

test('clamps Quran reading font size within [18, 36]', () => {
  assert.equal(clampQuranFontSize(12), 18);
  assert.equal(clampQuranFontSize(26.4), 26);
  assert.equal(clampQuranFontSize(50), 36);
  assert.equal(clampQuranFontSize(Number.NaN), 24);
});
