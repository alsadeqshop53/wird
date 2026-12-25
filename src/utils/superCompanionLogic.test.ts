import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFridayDuaHourWindow,
  computeDhikrBlessingsSummary,
  computeRawatibSummary,
  computeRepentanceStreakDays,
  daysBetweenYmd,
  recordCleanDayOnHabit,
  recordCompassionateSlipOnHabit,
} from './superCompanionLogic';
import { searchGlobalAppContent } from './globalSearchLogic';
import {
  createEmptyDailyLog,
  DEFAULT_SETTINGS,
  parseAndValidateBackupPayload,
  reconcileWirdLog,
} from './wirdLogic';
import { DEFAULT_KHATMAH_PROGRESS } from './islamicToolsLogic';
import type { CairoPrayerSchedule, RepentanceHabit } from '../types/wird';

test('computeRawatibSummary handles empty, partial, and full 12 rakahs', () => {
  const empty = computeRawatibSummary({});
  assert.equal(empty.completedItems, 0);
  assert.equal(empty.completedRakahs, 0);
  assert.equal(empty.totalItems, 5);
  assert.equal(empty.totalRakahs, 12);

  const partial = computeRawatibSummary({
    fajr_before_2: true,
    dhuhr_before_4: true,
  });
  assert.equal(partial.completedItems, 2);
  assert.equal(partial.completedRakahs, 6);

  const full = computeRawatibSummary({
    fajr_before_2: true,
    dhuhr_before_4: true,
    dhuhr_after_2: true,
    maghrib_after_2: true,
    isha_after_2: true,
  });
  assert.equal(full.completedItems, 5);
  assert.equal(full.completedRakahs, 12);
});

test('computeDhikrBlessingsSummary computes authentic Salawat x10 and Quran hasanat', () => {
  const today = '2026-05-01';
  const log = createEmptyDailyLog(today);
  log.morning_tahlil_count = 100;
  log.evening_tahlil_count = 50;
  log.istighfar_count = 70;
  log.salawat_count = 100;
  log.adhkar_counts = { a1: 33, a2: 33 };
  log.ayat_kursi_done = true; // 170 letters
  log.mulk_done = true; // 1316 letters

  const khatmah = {
    ...DEFAULT_KHATMAH_PROGRESS,
    dailyGoalPages: 20, // 4 pages per prayer
    prayerWirdDate: today,
    prayerWirdDone: { fajr: true, dhuhr: true }, // 2 * 4 * 520 = 4160 letters
  };

  const summary = computeDhikrBlessingsSummary(log, khatmah, today);
  assert.equal(summary.tahlilCountToday, 150);
  assert.equal(summary.salawatCountToday, 100);
  assert.equal(summary.salawatDivineBlessings, 1000);
  assert.equal(summary.totalDhikrCountToday, 150 + 66 + 70 + 100);
  assert.equal(summary.estimatedQuranLetters, 170 + 1316 + 4160);
  assert.equal(summary.estimatedQuranHasanat, (170 + 1316 + 4160) * 10);
});

test('calculateFridayDuaHourWindow distinguishes before, active, and after Maghrib on Friday and non-Friday', () => {
  const schedule: CairoPrayerSchedule = {
    cairoDate: '2026-05-01',
    prayers: [
      { key: 'fajr', nameAr: 'الفجر', formatted24: '04:10', formatted12Ar: '٤:١٠ ص', minutesFromMidnight: 250 },
      { key: 'dhuhr', nameAr: 'الظهر', formatted24: '11:55', formatted12Ar: '١١:٥٥ ص', minutesFromMidnight: 715 },
      { key: 'asr', nameAr: 'العصر', formatted24: '15:30', formatted12Ar: '٣:٣٠ م', minutesFromMidnight: 930 },
      { key: 'maghrib', nameAr: 'المغرب', formatted24: '18:30', formatted12Ar: '٦:٣٠ م', minutesFromMidnight: 1110 },
      { key: 'isha', nameAr: 'العشاء', formatted24: '19:55', formatted12Ar: '٧:٥٥ م', minutesFromMidnight: 1195 },
    ],
  };

  // 2026-05-01 is a Friday. Use UTC timezone so local clock is deterministic.
  const beforeWindow = new Date('2026-05-01T16:00:00Z'); // 16:00, window starts 17:30
  const sBefore = calculateFridayDuaHourWindow(schedule, 'UTC', beforeWindow);
  assert.equal(sBefore.isFriday, true);
  assert.equal(sBefore.isActiveNow, false);
  assert.equal(sBefore.hasPassedToday, false);
  assert.equal(sBefore.minutesRemaining, 90);

  const insideWindow = new Date('2026-05-01T18:00:00Z'); // 30 mins before 18:30 Maghrib
  const sActive = calculateFridayDuaHourWindow(schedule, 'UTC', insideWindow);
  assert.equal(sActive.isFriday, true);
  assert.equal(sActive.isActiveNow, true);
  assert.equal(sActive.minutesRemaining, 30);

  const afterMaghrib = new Date('2026-05-01T19:00:00Z');
  const sAfter = calculateFridayDuaHourWindow(schedule, 'UTC', afterMaghrib);
  assert.equal(sAfter.isFriday, true);
  assert.equal(sAfter.isActiveNow, false);
  assert.equal(sAfter.hasPassedToday, true);

  // 2026-05-02 is a Saturday (non-Friday)
  const saturdayActive = new Date('2026-05-02T18:00:00Z');
  const sSat = calculateFridayDuaHourWindow(schedule, 'UTC', saturdayActive);
  assert.equal(sSat.isFriday, false);
  assert.equal(sSat.isActiveNow, true);
});

test('repentance streak logic increments clean days and handles compassionate slip without losing best streak', () => {
  assert.equal(daysBetweenYmd('2026-04-25', '2026-05-01'), 6);

  let habit: RepentanceHabit = {
    id: 'h-1',
    title: 'تضييع الوقت في الهاتف',
    alternativeAction: 'قراءة صفحة من المصحف',
    startedAt: '2026-04-25',
    cleanDates: ['2026-04-25', '2026-04-26'],
    bestStreakDays: 3,
    slipCount: 0,
    createdAt: '2026-04-25T08:00:00Z',
  };

  habit = recordCleanDayOnHabit(habit, '2026-05-01');
  assert.equal(habit.cleanDates.includes('2026-05-01'), true);
  assert.equal(computeRepentanceStreakDays(habit, '2026-05-01'), 7);
  assert.equal(habit.bestStreakDays, 7);

  // Compassionate slip on 2026-05-01 resets active streak to 0, keeps bestStreakDays=7, increments slipCount
  const slipped = recordCompassionateSlipOnHabit(habit, '2026-05-01');
  assert.equal(computeRepentanceStreakDays(slipped, '2026-05-01'), 0);
  assert.equal(slipped.bestStreakDays, 7);
  assert.equal(slipped.slipCount, 1);
  assert.equal(slipped.cleanDates.includes('2026-05-01'), false);
});

test('searchGlobalAppContent matches offline Arabic queries across all domains', () => {
  assert.deepEqual(searchGlobalAppContent('ا'), []);

  const kahf = searchGlobalAppContent('الكهف');
  assert.equal(
    kahf.some((r) => r.destination.tab === 'quran' && r.destination.surahNumber === 18),
    true
  );

  const tawaf = searchGlobalAppContent('الطواف');
  assert.equal(
    tawaf.some((r) => r.destination.tab === 'record' && r.destination.toolsSection === 'manasik'),
    true
  );

  const riba = searchGlobalAppContent('الربا');
  assert.equal(
    riba.some((r) => r.category === 'lessons' || r.category === 'qa'),
    true
  );

  const ruqyah = searchGlobalAppContent('الرقية');
  assert.equal(
    ruqyah.some((r) => r.destination.tab === 'library' && r.destination.section === 'ruqyah'),
    true
  );

  const traveler = searchGlobalAppContent('المسافر');
  assert.equal(
    traveler.some(
      (r) =>
        r.destination.tab === 'knowledge' &&
        r.destination.section === 'worship' &&
        r.destination.guideId === 'traveler_patient'
    ),
    true
  );

  const anger = searchGlobalAppContent('الغضب');
  assert.equal(
    anger.some((r) => r.destination.tab === 'knowledge' && r.destination.section === 'adab'),
    true
  );
});

test('reconcileWirdLog and parseAndValidateBackupPayload preserve new v15 super-companion fields', () => {
  const dateKey = '2026-05-01';
  const local = createEmptyDailyLog(dateKey);
  local.salawat_count = 40;
  local.khalwah_minutes = 15;
  local.rawatib_done = { fajr_before_2: true };
  local.birr_done = { parents_call: true };
  local.daily_intention_id = 'work_halal';

  const remote = createEmptyDailyLog(dateKey);
  remote.salawat_count = 120;
  remote.khalwah_minutes = 10;
  remote.rawatib_done = { dhuhr_before_4: true };
  remote.birr_done = { parents_dua: true };

  const merged = reconcileWirdLog(local, remote, dateKey);
  assert.equal(merged.salawat_count, 120);
  assert.equal(merged.khalwah_minutes, 15);
  assert.equal(merged.rawatib_done?.fajr_before_2, true);
  assert.equal(merged.rawatib_done?.dhuhr_before_4, true);
  assert.equal(merged.birr_done?.parents_call, true);
  assert.equal(merged.birr_done?.parents_dua, true);
  assert.equal(merged.daily_intention_id, 'work_halal');

  const backupJson = JSON.stringify({
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-05-01T12:00:00Z',
    logs: { [dateKey]: merged },
    settings: DEFAULT_SETTINGS,
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    repentance: {
      habits: [
        {
          id: 'h-1',
          title: 'السهر بلا فائدة',
          alternativeAction: 'قراءة أذكار النوم',
          startedAt: '2026-04-28',
          cleanDates: ['2026-04-28'],
          bestStreakDays: 1,
          slipCount: 0,
        },
      ],
      totalRepentanceSessions: 2,
    },
    manasik: {
      umrahDoneSteps: ['umrah-1'],
      hajjDoneSteps: [],
      tawafLap: 3,
      saiLap: 1,
    },
  });

  const parsed = parseAndValidateBackupPayload(backupJson);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.repentance?.habits.length, 1);
    assert.equal(parsed.data.repentance?.totalRepentanceSessions, 2);
    assert.equal(parsed.data.manasik?.tawafLap, 3);
    assert.equal(parsed.data.manasik?.umrahDoneSteps[0], 'umrah-1');
  }
});
