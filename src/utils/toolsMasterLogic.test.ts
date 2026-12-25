import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAdvancedZakat,
  calculateDistanceToKaabaKm,
  calculateZakatAlFitr,
  computeFastingBreakdown,
  computeQadaProgressPct,
  estimateMissedPrayerDays,
  getHijriMonthCalendarByOffset,
  getLast14DaysHabitStrip,
  getRepentanceMilestone,
  isAlignedWithQibla,
} from './toolsMasterLogic';
import { ALL_STUDIO_CARDS, SHARE_CARD_THEMES } from '../data/cardsStudioData';

test('calculateDistanceToKaabaKm computes accurate Cairo to Makkah distance (~1280 km)', () => {
  const km = calculateDistanceToKaabaKm(30.0444, 31.2357);
  assert.ok(km >= 1250 && km <= 1320, `Expected ~1285km, got ${km}`);
  assert.equal(calculateDistanceToKaabaKm(21.422487, 39.826206), 0);
});

test('isAlignedWithQibla handles wrap-around angles near 0/360', () => {
  assert.equal(isAlignedWithQibla(2, 359, 5), true);
  assert.equal(isAlignedWithQibla(136, 134, 5), true);
  assert.equal(isAlignedWithQibla(136, 150, 5), false);
  assert.equal(isAlignedWithQibla(136, null, 5), false);
});

test('calculateAdvancedZakat converts 21K/18K gold accurately and respects Gold vs Silver Nisab', () => {
  // 40g of 21K = 35g 24K; 80g of 18K = 60g 24K => 95g pure 24K (> 85g nisab)
  const goldResult = calculateAdvancedZakat({
    nisabStandard: 'gold',
    goldPricePerGram24k: 4000,
    silverPricePerGram: 60,
    cashSavings: 20000,
    goldGrams24k: 0,
    goldGrams21k: 40,
    goldGrams18k: 80,
    silverGrams: 0,
    investmentsAndTrade: 0,
    immediateDebts: 0,
  });
  assert.equal(goldResult.pureGold24kGrams, 95);
  assert.equal(goldResult.nisabThreshold, 340000);
  assert.equal(goldResult.netZakatableWealth, 400000);
  assert.equal(goldResult.isZakatDue, true);
  assert.equal(goldResult.zakatDueAmount, 10000);

  // Small cash (50,000) is below Gold Nisab (340,000) but above Silver Nisab (595*60 = 35,700)
  const silverResult = calculateAdvancedZakat({
    nisabStandard: 'silver',
    goldPricePerGram24k: 4000,
    silverPricePerGram: 60,
    cashSavings: 50000,
    goldGrams24k: 0,
    goldGrams21k: 0,
    goldGrams18k: 0,
    silverGrams: 0,
    investmentsAndTrade: 0,
    immediateDebts: 0,
  });
  assert.equal(silverResult.nisabThreshold, 35700);
  assert.equal(silverResult.isZakatDue, true);
  assert.equal(silverResult.zakatDueAmount, 1250);
});

test('calculateZakatAlFitr computes total accurately', () => {
  const res = calculateZakatAlFitr(5, 50);
  assert.equal(res.members, 5);
  assert.equal(res.totalAmount, 250);
});

test('getHijriMonthCalendarByOffset shifts months cleanly', () => {
  const ref = new Date('2026-12-21T12:00:00Z');
  const current = getHijriMonthCalendarByOffset(0, ref);
  const next = getHijriMonthCalendarByOffset(1, ref);
  const prev = getHijriMonthCalendarByOffset(-1, ref);
  assert.ok(current.days.length >= 29 && current.days.length <= 30);
  assert.ok(next.days.length >= 29 && next.days.length <= 30);
  assert.ok(prev.days.length >= 29 && prev.days.length <= 30);
  assert.notEqual(next.hijriMonth, current.hijriMonth);
  assert.notEqual(prev.hijriMonth, current.hijriMonth);
  assert.equal(next.days.some((d) => d.isToday), false);
});

test('fasting breakdown and qada progress compute accurately', () => {
  const breakdown = computeFastingBreakdown({
    '2026-12-01': 'monday_thursday',
    '2026-12-04': 'monday_thursday',
    '2026-12-13': 'white_days',
  });
  assert.equal(breakdown.monday_thursday, 2);
  assert.equal(breakdown.white_days, 1);
  assert.equal(estimateMissedPrayerDays(1, 2, 5), 430);
  assert.equal(
    computeQadaProgressPct({
      remaining: { fajr: 10, dhuhr: 10, asr: 10, maghrib: 10, isha: 10 },
      completedTotal: 50,
      dailyPacePerFard: 1,
    }),
    50
  );
});

test('repentance milestone and 14-day strip work deterministically', () => {
  const m0 = getRepentanceMilestone(0);
  assert.equal(m0.nextTargetDays, 3);
  const m10 = getRepentanceMilestone(10);
  assert.equal(m10.nextTargetDays, 14);
  const strip = getLast14DaysHabitStrip(
    {
      id: 'h1',
      title: 'test',
      alternativeAction: 'dhikr',
      startedAt: '2026-12-01',
      lastSlipDate: '2026-12-19',
      cleanDates: ['2026-12-20', '2026-12-21'],
      bestStreakDays: 2,
      slipCount: 1,
      createdAt: '2026-12-01T00:00:00Z',
    },
    '2026-12-21'
  );
  assert.equal(strip.length, 14);
  assert.equal(strip[13].status, 'clean');
  assert.equal(strip[11].status, 'slip');
});

test('Cards Studio catalog has 60+ cards and 5 distinct themes', () => {
  assert.ok(ALL_STUDIO_CARDS.length >= 60);
  assert.equal(SHARE_CARD_THEMES.length, 5);
});
