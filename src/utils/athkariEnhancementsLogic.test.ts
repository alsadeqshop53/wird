import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTO_DHIKR_WHISPERS,
  PARADISE_TREASURES,
  QURAN_RADIO_STATIONS,
  REVIVED_PROPHETIC_SUNNAHS,
  SITUATIONAL_ADHKAR,
} from '../data/athkariEnhancementsData';
import {
  computeParadiseTreasuresSummary,
  convertGregorianToHijri,
  convertHijriToGregorian,
  filterSituationalAdhkar,
  getDailyRevivedSunnah,
  pickNextAutoDhikrWhisper,
} from './athkariEnhancementsLogic';

test('athkari enhancements datasets are complete and authentic', () => {
  assert.ok(AUTO_DHIKR_WHISPERS.length >= 16);
  assert.equal(PARADISE_TREASURES.length, 5);
  assert.equal(SITUATIONAL_ADHKAR.length, 20);
  assert.ok(REVIVED_PROPHETIC_SUNNAHS.length >= 12);
  assert.equal(QURAN_RADIO_STATIONS.length, 8);
});

test('pickNextAutoDhikrWhisper filters by category and avoids immediate repeats', () => {
  const first = pickNextAutoDhikrWhisper('istighfar', null, 0);
  assert.equal(first.category, 'istighfar');
  const second = pickNextAutoDhikrWhisper('istighfar', first.id, 0);
  assert.equal(second.category, 'istighfar');
  assert.notEqual(second.id, first.id);

  const any = pickNextAutoDhikrWhisper('all', null, 5);
  assert.ok(any.text.length > 5);
});

test('computeParadiseTreasuresSummary computes 1:1 treasures and 10:1 palace accurately', () => {
  const summary = computeParadiseTreasuresSummary({
    palm_tree: 7,
    treasure_hawqalah: 12,
    palace_ikhlas: 23,
  });

  assert.equal(summary.byKey.palm_tree.rewardsEarned, 7);
  assert.equal(summary.byKey.treasure_hawqalah.rewardsEarned, 12);
  assert.equal(summary.byKey.palace_ikhlas.rewardsEarned, 2);
  assert.equal(summary.byKey.palace_ikhlas.remainderToNext, 7);
  assert.equal(summary.totalTaps, 42);
  assert.equal(summary.totalRewardsEarned, 21);
});

test('getDailyRevivedSunnah is deterministic for a given Cairo date', () => {
  const s1 = getDailyRevivedSunnah('2026-12-24');
  const s2 = getDailyRevivedSunnah('2026-12-24');
  assert.equal(s1.id, s2.id);
  assert.ok(s1.title.length > 4);
});

test('filterSituationalAdhkar searches Arabic text without diacritics and filters by tag', () => {
  const rainHits = filterSituationalAdhkar('المطر', 'all');
  assert.ok(rainHits.some((item) => item.id === 'sit-rain'));

  const weatherOnly = filterSituationalAdhkar('', 'weather');
  assert.ok(weatherOnly.length >= 3);
  assert.ok(weatherOnly.every((item) => item.tag === 'weather'));
});

test('offline Hijri <-> Gregorian converter round-trips accurately', () => {
  const hijri = convertGregorianToHijri(2026, 12, 24);
  assert.ok(hijri.year >= 1447 && hijri.year <= 1449);
  assert.ok(hijri.month >= 1 && hijri.month <= 12);
  assert.ok(hijri.day >= 1 && hijri.day <= 30);
  assert.ok(hijri.formattedAr.includes('هـ'));

  const back = convertHijriToGregorian(hijri.year, hijri.month, hijri.day);
  assert.equal(back.exactMatch, true);
  assert.equal(back.year, 2026);
  assert.equal(back.month, 12);
  assert.equal(back.day, 24);
  assert.equal(back.isoDate, '2026-12-24');
});
