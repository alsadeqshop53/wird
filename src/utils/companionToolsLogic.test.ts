import test from 'node:test';
import assert from 'node:assert/strict';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import type { DailyWirdLog } from '../types/wird';
import {
  calculatePrayerTimesForLocation,
  getNextPrayerForLocation,
} from './cairoPrayerTimes';
import {
  computeFastingSummary,
  computeHarvestReport,
  computeQadaSummary,
  DEFAULT_FASTING_TRACKER,
  DEFAULT_PRAYER_LOCATION,
  DEFAULT_QADA_PRAYERS,
  DEFAULT_TASBIH_ITEMS,
  hashPrivacyPin,
  isBackupReminderDue,
  PRAYER_CITY_PRESETS,
  verifyPrivacyPin,
} from './companionToolsLogic';
import {
  createEmptyDailyLog,
  DEFAULT_SETTINGS,
  parseAndValidateBackupPayload,
  shiftDateString,
} from './wirdLogic';

test('Multi-city prayer times produce valid ordered schedules across Cairo, Makkah, and Istanbul', () => {
  const sampleDate = new Date('2026-06-15T09:00:00Z');
  const makkah = PRAYER_CITY_PRESETS.find((c) => c.id === 'makkah')!;
  const istanbul = PRAYER_CITY_PRESETS.find((c) => c.id === 'istanbul')!;

  for (const loc of [DEFAULT_PRAYER_LOCATION, makkah, istanbul]) {
    const schedule = calculatePrayerTimesForLocation(loc, sampleDate);
    assert.equal(schedule.prayers.length, 6);
    for (let i = 1; i < schedule.prayers.length; i += 1) {
      assert.ok(
        schedule.prayers[i].minutesFromMidnight >
          schedule.prayers[i - 1].minutesFromMidnight,
        `Prayer order must be strictly increasing for ${loc.id}`
      );
    }
    const next = getNextPrayerForLocation(schedule, loc.timeZone, sampleDate);
    assert.ok(next.nextPrayer.nameAr.length > 0);
    assert.ok(next.remainingSeconds >= 0);
  }
});

test('Fasting summary computes monthly count, Ramadan Qada progress, and Shawwal cap', () => {
  const summary = computeFastingSummary(
    {
      ...DEFAULT_FASTING_TRACKER,
      fastedDates: {
        '2026-12-03': 'monday_thursday',
        '2026-12-10': 'white_days',
        '2026-11-28': 'voluntary',
      },
      ramadanQadaTotal: 5,
      ramadanQadaCompleted: 2,
      shawwalCompleted: 4,
    },
    '2026-12-20'
  );

  assert.equal(summary.totalFastedDays, 3);
  assert.equal(summary.thisMonthDays, 2);
  assert.equal(summary.qadaRemaining, 3);
  assert.equal(summary.qadaPct, 40);
  assert.equal(summary.shawwalCompleted, 4);
});

test('Qada missed prayers summary calculates remaining total, pace horizon, and completion %', () => {
  const summary = computeQadaSummary({
    ...DEFAULT_QADA_PRAYERS,
    remaining: { fajr: 10, dhuhr: 10, asr: 10, maghrib: 10, isha: 10 },
    completedTotal: 50,
    dailyPacePerFard: 2, // 10 prayers/day -> 50 remaining = 5 days
  });

  assert.equal(summary.totalRemaining, 50);
  assert.equal(summary.completedTotal, 50);
  assert.equal(summary.estimatedDaysToFinish, 5);
  assert.equal(summary.progressPct, 50);
});

test('Weekly and monthly Harvest report aggregates current vs previous window and finds best day', () => {
  const today = '2026-12-20';
  const logs: Record<string, DailyWirdLog> = {};

  // Current 7-day window
  logs[today] = {
    ...createEmptyDailyLog(today),
    morning_tahlil_count: 100,
    evening_tahlil_count: 100,
    ayat_kursi_done: true,
    baqarah_last3_done: true,
    falaq_done: true,
    nas_done: true,
    istighfar_count: 300,
    prayers_done: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    sadaqah_done: { kind_word: true },
    muhasabah_done: { prayers_on_time: true },
  };
  const yesterday = shiftDateString(today, -1);
  logs[yesterday] = {
    ...createEmptyDailyLog(yesterday),
    istighfar_count: 120,
    prayers_done: { fajr: true, dhuhr: true },
  };

  // Previous 7-day window (8 days ago)
  const prevDay = shiftDateString(today, -8);
  logs[prevDay] = {
    ...createEmptyDailyLog(prevDay),
    istighfar_count: 50,
    prayers_done: { fajr: true },
  };

  const week = computeHarvestReport(logs, today, 'week');
  assert.equal(week.activeDays, 2);
  assert.equal(week.completeDays, 1);
  assert.equal(week.totalPrayers, 7);
  assert.equal(week.totalIstighfar, 420);
  assert.equal(week.sadaqahDays, 1);
  assert.equal(week.muhasabahDays, 1);
  assert.equal(week.prevPrayers, 1);
  assert.equal(week.prevIstighfar, 50);
  assert.equal(week.bestDay?.date, today);
});

test('Privacy PIN hashing is deterministic, never stores raw PIN, and verifies accurately', () => {
  const h1 = hashPrivacyPin('2580');
  const h2 = hashPrivacyPin('2580');
  const h3 = hashPrivacyPin('1234');

  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.ok(h1.startsWith('pinv1_'));
  assert.ok(!h1.includes('2580'));
  assert.equal(verifyPrivacyPin('2580', h1), true);
  assert.equal(verifyPrivacyPin('9999', h1), false);
  assert.equal(verifyPrivacyPin('', null), true);
});

test('14-day backup reminder stays quiet for fresh users and triggers after 14 days with 3+ active days', () => {
  const now = Date.parse('2026-12-20T12:00:00Z');
  assert.equal(isBackupReminderDue(null, 2, now).due, false);
  assert.equal(isBackupReminderDue(null, 3, now).due, true);
  assert.equal(
    isBackupReminderDue('2026-12-10T12:00:00Z', 5, now, 14).due,
    false
  );
  const overdue = isBackupReminderDue('2026-12-01T12:00:00Z', 5, now, 14);
  assert.equal(overdue.due, true);
  assert.equal(overdue.daysSinceBackup, 19);
});

test('Backup payload validation preserves new settings, tasbih, fasting, qada, and wasiyyah stores', () => {
  const raw = JSON.stringify({
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-12-20T00:00:00.000Z',
    logs: {},
    settings: {
      ...DEFAULT_SETTINGS,
      display_name: 'أحمد',
      prayer_alert_enabled: true,
      keep_screen_awake: false,
      privacy_pin_hash: hashPrivacyPin('4321'),
    },
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    tasbihItems: DEFAULT_TASBIH_ITEMS,
    fastingTracker: {
      ...DEFAULT_FASTING_TRACKER,
      ramadanQadaTotal: 4,
      ramadanQadaCompleted: 1,
      shawwalCompleted: 3,
    },
    qadaPrayers: {
      ...DEFAULT_QADA_PRAYERS,
      remaining: { fajr: 3, dhuhr: 2, asr: 1, maghrib: 0, isha: 4 },
      completedTotal: 15,
      dailyPacePerFard: 2,
    },
    wasiyyah: {
      personalMessage: 'أوصيكم بتقوى الله',
      items: [
        {
          id: 'ws-1',
          kind: 'debt_owed_by_me',
          personName: 'محمد',
          amountOrDetail: '٥٠٠ جنيه',
          settled: false,
          createdAt: '2026-12-20T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-12-20T00:00:00.000Z',
    },
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.settings.display_name, 'أحمد');
    assert.equal(parsed.data.settings.prayer_alert_enabled, true);
    assert.equal(parsed.data.settings.keep_screen_awake, false);
    assert.equal(
      verifyPrivacyPin('4321', parsed.data.settings.privacy_pin_hash),
      true
    );
    assert.equal(parsed.data.tasbihItems?.length, 7);
    assert.equal(parsed.data.fastingTracker?.ramadanQadaTotal, 4);
    assert.equal(parsed.data.qadaPrayers?.completedTotal, 15);
    assert.equal(parsed.data.wasiyyah?.items.length, 1);
  }
});

test('Practical Worship Guide dataset contains 12+ complete offline guides including Sujud al-Sahw table', () => {
  assert.ok(WORSHIP_GUIDES.length >= 12);
  for (const guide of WORSHIP_GUIDES) {
    assert.ok(guide.title.length > 0);
    assert.ok(guide.steps.length >= 3);
    assert.ok(guide.commonMistakes.length >= 2);
    assert.ok(guide.evidence.length > 0);
  }
  const sahw = WORSHIP_GUIDES.find((g) => g.id === 'sujud_sahw');
  assert.ok(sahw?.quickTable && sahw.quickTable.length >= 4);
});
