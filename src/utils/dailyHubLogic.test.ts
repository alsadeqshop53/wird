import assert from 'node:assert/strict';
import test from 'node:test';
import { ADHKAR_CATEGORIES, ADHKAR_ITEMS } from '../data/adhkarData';
import { DAILY_REFLECTION_CARDS } from '../data/dailyReflectionCards';
import { DUA_CATEGORIES, CURATED_DUAS } from '../data/duasAndRuqyahData';
import { HEART_REMEDIES } from '../data/heartRemediesData';
import { NAWAWI_HADITHS } from '../data/nawawiHadithsData';
import { INSPIRING_STORIES } from '../data/prophetsAndCompanionsData';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import type { CairoPrayerSchedule, KhatmahProgress } from '../types/wird';
import {
  calculateSacredAndForbiddenWindows,
  computeDailyHolisticSummary,
  computeRamadanSummary,
  DEFAULT_CUSTOM_HABITS,
  getCurrentSpiritualWindow,
} from './dailyHubLogic';
import {
  createEmptyDailyLog,
  parseAndValidateBackupPayload,
} from './wirdLogic';

const SAMPLE_SCHEDULE: CairoPrayerSchedule = {
  cairoDate: '2026-05-01',
  prayers: [
    { key: 'fajr', nameAr: 'الفجر', minutesFromMidnight: 220, formatted24: '03:40', formatted12Ar: '٣:٤٠ ص' },
    { key: 'sunrise', nameAr: 'الشروق', minutesFromMidnight: 315, formatted24: '05:15', formatted12Ar: '٥:١٥ ص' },
    { key: 'dhuhr', nameAr: 'الظهر', minutesFromMidnight: 715, formatted24: '11:55', formatted12Ar: '١١:٥٥ ص' },
    { key: 'asr', nameAr: 'العصر', minutesFromMidnight: 930, formatted24: '15:30', formatted12Ar: '٣:٣٠ م' },
    { key: 'maghrib', nameAr: 'المغرب', minutesFromMidnight: 1115, formatted24: '18:35', formatted12Ar: '٦:٣٥ م' },
    { key: 'isha', nameAr: 'العشاء', minutesFromMidnight: 1205, formatted24: '20:05', formatted12Ar: '٨:٠٥ م' },
  ],
};

test('content enrichment meets target breadth and integrity', () => {
  assert.ok(ADHKAR_CATEGORIES.length >= 9, 'expected at least 9 adhkar categories');
  assert.ok(ADHKAR_ITEMS.length >= 90, 'expected at least 90 authentic adhkar items');
  assert.ok(DUA_CATEGORIES.length >= 9, 'expected at least 9 dua categories');
  assert.ok(CURATED_DUAS.length >= 50, 'expected at least 50 authentic duas');
  assert.ok(DAILY_REFLECTION_CARDS.length >= 40, 'expected at least 40 reflection cards');
  assert.ok(WORSHIP_GUIDES.length >= 12, 'expected at least 12 worship guides');
  assert.equal(NAWAWI_HADITHS.length, 42, 'expected all 42 Nawawi hadiths');
  assert.equal(NAWAWI_HADITHS[0].number, 1);
  assert.equal(NAWAWI_HADITHS[41].number, 42);
  assert.ok(INSPIRING_STORIES.length >= 44, 'expected at least 44 inspiring stories');
  assert.equal(HEART_REMEDIES.length, 10, 'expected 10 heart remedies');
});

test('calculateSacredAndForbiddenWindows computes Islamic midnight, last third, duha, and forbidden times', () => {
  const win = calculateSacredAndForbiddenWindows(SAMPLE_SCHEDULE);
  assert.ok(win.islamicMidnight12Ar.length > 0);
  assert.ok(win.lastThirdStart12Ar.length > 0);
  assert.ok(win.duhaStart12Ar.length > 0);
  assert.ok(win.forbiddenAfterFajr.includes('الفجر'));
  assert.ok(win.forbiddenBeforeDhuhr.includes('الظهر'));
  assert.ok(win.forbiddenAfterAsr.includes('العصر'));
});

test('getCurrentSpiritualWindow adapts to exact time of day', () => {
  // 02:30 UTC in UTC timezone => last third of night (between ~00:50 and 03:40)
  const lastThirdWin = getCurrentSpiritualWindow(
    SAMPLE_SCHEDULE,
    'UTC',
    new Date('2026-05-01T02:30:00Z')
  );
  assert.equal(lastThirdWin.id, 'last_third');

  // 04:15 UTC => fajr_sunrise
  const fajrWin = getCurrentSpiritualWindow(
    SAMPLE_SCHEDULE,
    'UTC',
    new Date('2026-05-01T04:15:00Z')
  );
  assert.equal(fajrWin.id, 'fajr_sunrise');

  // 08:30 UTC => duha
  const duhaWin = getCurrentSpiritualWindow(
    SAMPLE_SCHEDULE,
    'UTC',
    new Date('2026-05-01T08:30:00Z')
  );
  assert.equal(duhaWin.id, 'duha');

  // 16:00 UTC => asr
  const asrWin = getCurrentSpiritualWindow(
    SAMPLE_SCHEDULE,
    'UTC',
    new Date('2026-05-01T16:00:00Z')
  );
  assert.equal(asrWin.id, 'asr');

  // 21:00 UTC => isha
  const ishaWin = getCurrentSpiritualWindow(
    SAMPLE_SCHEDULE,
    'UTC',
    new Date('2026-05-01T21:00:00Z')
  );
  assert.equal(ishaWin.id, 'isha');
});

test('computeDailyHolisticSummary aggregates all worship pillars accurately', () => {
  const log = createEmptyDailyLog('2026-05-01');
  log.prayers_done = { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true };
  log.sunnah_done = { duha: true, witr: true };
  log.morning_tahlil_count = 100;
  log.evening_tahlil_count = 100;
  log.ayat_kursi_done = true;
  log.baqarah_last3_done = true;
  log.falaq_done = true;
  log.nas_done = true;
  log.istighfar_count = 100;
  log.adhkar_counts = { a1: 1, a2: 1, a3: 1, a4: 1, a5: 1 };
  log.sadaqah_done = { kind_word: true };
  log.custom_habits_done = Object.fromEntries(
    DEFAULT_CUSTOM_HABITS.map((h) => [h.id, true])
  );

  const khatmah: KhatmahProgress = {
    currentPage: 20,
    dailyGoalPages: 20,
    completedKhatmahs: 0,
    lastUpdatedAt: '2026-05-01T10:00:00Z',
    prayerWirdDate: '2026-05-01',
    prayerWirdDone: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  };

  const summary = computeDailyHolisticSummary(
    log,
    khatmah,
    DEFAULT_CUSTOM_HABITS,
    '2026-05-01'
  );
  assert.equal(summary.fardDone, 5);
  assert.equal(summary.sunnahDone, 2);
  assert.equal(summary.customHabitsDone, DEFAULT_CUSTOM_HABITS.length);
  assert.equal(summary.khatmahPrayerWirdsDone, 5);
  assert.equal(summary.overallPillarsScorePct, 100);
});

test('computeRamadanSummary tallies 30-day checks correctly', () => {
  const stats = computeRamadanSummary({
    1: { fasting: true, taraweeh: true, juz: true, sadaqah: true, dua: true },
    2: { fasting: true, taraweeh: false, juz: true },
  });
  assert.equal(stats.daysFasted, 2);
  assert.equal(stats.daysTaraweeh, 1);
  assert.equal(stats.daysJuz, 2);
  assert.equal(stats.daysSadaqah, 1);
  assert.equal(stats.totalChecks, 7);
  assert.equal(stats.maxChecks, 150);
  assert.equal(stats.completionPct, 5);
});

test('parseAndValidateBackupPayload preserves customHabits, seasonalPlanner, studiedHadithIds, and readStoryIds', () => {
  const raw = JSON.stringify({
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-05-01T12:00:00Z',
    logs: {},
    knowledgeProgress: {
      completedLessonIds: ['aq-1'],
      bookmarkedQaIds: [],
      totalQuizzesTaken: 1,
      bestQuizScorePct: 90,
      studiedHadithIds: [1, 2, 42],
      readStoryIds: ['yusuf-chastity'],
    },
    customHabits: [
      { id: 'h1', title: 'ورد خاص', category: 'ibadah' },
    ],
    seasonalPlanner: {
      ramadanDays: { '1': { fasting: true, juz: true } },
      dhulHijjahDays: { '9': true },
    },
  });

  const res = parseAndValidateBackupPayload(raw);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.deepEqual(res.data.knowledgeProgress?.studiedHadithIds, [1, 2, 42]);
    assert.deepEqual(res.data.knowledgeProgress?.readStoryIds, ['yusuf-chastity']);
    assert.equal(res.data.customHabits?.length, 1);
    assert.equal(res.data.seasonalPlanner?.ramadanDays[1]?.fasting, true);
    assert.equal(res.data.seasonalPlanner?.dhulHijjahDays[9], true);
  }
});
