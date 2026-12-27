import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLast30DaysHeatmap,
  calculateCurrentStreak,
  calculateLongestStreak,
  computeRepeatDurationSeconds,
  createEmptyDailyLog,
  DEFAULT_SETTINGS,
  evaluateLocalReminders,
  getDailyCompletionStats,
  getDefaultAdhkarCategory,
  getDefaultTahlilPeriod,
  isCairoFriday,
  isWithinReminderWindow,
  parseAndValidateBackupPayload,
  reconcileWirdLog,
  shiftDateString,
  stripLeadingBasmalah,
} from './wirdLogic';
import type { DailyWirdLog } from '../types/wird';

test('getDefaultTahlilPeriod switches morning (03:00-14:59) and evening (15:00-02:59) in Cairo time', () => {
  assert.equal(getDefaultTahlilPeriod(new Date('2026-12-18T01:30:00Z'), 'Africa/Cairo'), 'morning');
  assert.equal(getDefaultTahlilPeriod(new Date('2026-12-18T12:59:00Z'), 'Africa/Cairo'), 'morning');
  assert.equal(getDefaultTahlilPeriod(new Date('2026-12-18T13:00:00Z'), 'Africa/Cairo'), 'evening');
  assert.equal(getDefaultTahlilPeriod(new Date('2026-12-18T00:30:00Z'), 'Africa/Cairo'), 'evening');
});

test('isCairoFriday detects Friday accurately in Africa/Cairo timezone', () => {
  // 2026-12-18 is Friday
  assert.equal(isCairoFriday(new Date('2026-12-18T10:00:00Z')), true);
  // 2026-12-19 is Saturday
  assert.equal(isCairoFriday(new Date('2026-12-19T10:00:00Z')), false);
});

test('getDailyCompletionStats computes exact 6-milestone progress', () => {
  const empty = createEmptyDailyLog('2026-12-18');
  assert.equal(getDailyCompletionStats(empty).percentage, 0);
  assert.equal(getDailyCompletionStats(empty).isFullyComplete, false);

  const partial: DailyWirdLog = {
    ...empty,
    morning_tahlil_count: 100,
    ayat_kursi_done: true,
    falaq_done: true,
  };
  const partialStats = getDailyCompletionStats(partial);
  assert.equal(partialStats.completedCount, 3);
  assert.equal(partialStats.percentage, 50);

  const full: DailyWirdLog = {
    ...partial,
    evening_tahlil_count: 100,
    baqarah_last3_done: true,
    nas_done: true,
  };
  assert.equal(getDailyCompletionStats(full).isFullyComplete, true);
  assert.equal(getDailyCompletionStats(full).percentage, 100);
});

test('reconcileWirdLog preserves maximum progress including adhkar_counts', () => {
  const local: DailyWirdLog = {
    ...createEmptyDailyLog('2026-12-18'),
    morning_tahlil_count: 85,
    ayat_kursi_done: true,
    istighfar_count: 240,
    adhkar_counts: { 'morning-1': 3, 'morning-2': 1 },
    updated_at: '2026-12-18T08:15:00.000Z',
  };
  const imported: DailyWirdLog = {
    ...createEmptyDailyLog('2026-12-18'),
    morning_tahlil_count: 60,
    evening_tahlil_count: 45,
    baqarah_last3_done: true,
    istighfar_count: 190,
    adhkar_counts: { 'morning-1': 1, 'morning-2': 3 },
    mulk_done: true,
    updated_at: '2026-12-18T08:00:00.000Z',
  };

  const merged = reconcileWirdLog(local, imported, '2026-12-18');
  assert.equal(merged.morning_tahlil_count, 85);
  assert.equal(merged.evening_tahlil_count, 45);
  assert.equal(merged.ayat_kursi_done, true);
  assert.equal(merged.baqarah_last3_done, true);
  assert.equal(merged.mulk_done, true);
  assert.equal(merged.adhkar_counts?.['morning-1'], 3);
  assert.equal(merged.adhkar_counts?.['morning-2'], 3);
});

test('calculateCurrentStreak and buildLast30DaysHeatmap work accurately', () => {
  const today = '2026-12-18';
  const yesterday = shiftDateString(today, -1);
  const twoDaysAgo = shiftDateString(today, -2);
  const completeLog = (d: string): DailyWirdLog => ({
    ...createEmptyDailyLog(d),
    morning_tahlil_count: 100,
    evening_tahlil_count: 100,
    ayat_kursi_done: true,
    baqarah_last3_done: true,
    falaq_done: true,
    nas_done: true,
  });

  const logs: Record<string, DailyWirdLog> = {
    [twoDaysAgo]: completeLog(twoDaysAgo),
    [yesterday]: completeLog(yesterday),
    [today]: { ...createEmptyDailyLog(today), morning_tahlil_count: 50 },
  };

  assert.equal(calculateCurrentStreak(logs, today), 2);
  const heatmap = buildLast30DaysHeatmap(logs, today);
  assert.equal(heatmap.length, 30);
  assert.equal(heatmap[29].status, 'partial');
  assert.equal(heatmap[28].status, 'complete');
});

test('stripLeadingBasmalah & computeRepeatDurationSeconds work cleanly', () => {
  const raw = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ';
  assert.equal(stripLeadingBasmalah(raw), 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ');
  assert.equal(computeRepeatDurationSeconds(10, 1.2), 12);
});

test('evaluateLocalReminders skips completed items and includes Al-Mulk and Friday Al-Kahf', () => {
  assert.equal(isWithinReminderWindow('06:35', '06:30', 15), true);

  const completedMorning: DailyWirdLog = {
    ...createEmptyDailyLog('2026-12-18'),
    morning_tahlil_count: 100,
    ayat_kursi_done: true,
    baqarah_last3_done: true,
    falaq_done: true,
    nas_done: true,
  };
  assert.equal(
    evaluateLocalReminders('06:35', DEFAULT_SETTINGS, completedMorning).length,
    0
  );

  // Night Al-Mulk reminder when not done
  const mulkDue = evaluateLocalReminders(
    '21:35',
    DEFAULT_SETTINGS,
    createEmptyDailyLog('2026-12-18')
  );
  assert.equal(mulkDue[0]?.kind, 'mulk');

  // Friday Al-Kahf reminder at 10:05
  const kahfDue = evaluateLocalReminders(
    '10:05',
    DEFAULT_SETTINGS,
    createEmptyDailyLog('2026-12-18'),
    { isFriday: true }
  );
  assert.equal(kahfDue[0]?.kind, 'kahf');
});

test('parseAndValidateBackupPayload validates and sanitizes JSON backups safely', () => {
  assert.equal(parseAndValidateBackupPayload('not-json').ok, false);
  assert.equal(parseAndValidateBackupPayload('{"app":"other"}').ok, false);

  const valid = parseAndValidateBackupPayload(
    JSON.stringify({
      version: 2,
      app: 'wird-ali',
      exportedAt: '2026-12-18T12:00:00.000Z',
      logs: {
        '2026-12-18': {
          wird_date: '2026-12-18',
          morning_tahlil_count: 150, // should clamp to 100
          evening_tahlil_count: 25,
          ayat_kursi_done: true,
          istighfar_count: 300,
        },
        'invalid-date': { morning_tahlil_count: 10 }, // should be ignored
      },
      settings: { theme: 'light', sound_enabled: true },
      duaJournal: [
        {
          id: '1',
          date: '2026-12-18',
          text: 'اللهم يسر أمري',
          answered: true,
          answeredDate: '١٠ رجب ١٤٤٨ هـ',
        },
      ],
      customDuas: [{ id: 'c1', title: 'دعاء', text: 'رب اشرح لي صدري' }],
      favoriteDuaIds: ['taysir-1'],
      bookmarks: { mulk: 12, kahf: 45 },
    })
  );

  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.logs['2026-12-18'].morning_tahlil_count, 100);
    assert.equal(valid.data.logs['invalid-date'], undefined);
    assert.equal(valid.data.settings.theme, 'light');
    assert.equal(valid.data.settings.sound_enabled, true);
    assert.equal(valid.data.bookmarks.mulk, 12);
    assert.equal(valid.data.duaJournal.length, 1);
    assert.equal(valid.data.duaJournal[0].answered, true);
    assert.equal(valid.data.duaJournal[0].answeredDate, '١٠ رجب ١٤٤٨ هـ');
  }
});

test('calculateLongestStreak and getDefaultAdhkarCategory compute accurately', () => {
  const full = (d: string): DailyWirdLog => ({
    ...createEmptyDailyLog(d),
    morning_tahlil_count: 100,
    evening_tahlil_count: 100,
    ayat_kursi_done: true,
    baqarah_last3_done: true,
    falaq_done: true,
    nas_done: true,
  });

  const logs: Record<string, DailyWirdLog> = {
    '2026-12-01': full('2026-12-01'),
    '2026-12-02': full('2026-12-02'),
    '2026-12-03': full('2026-12-03'),
    '2026-12-05': full('2026-12-05'),
    '2026-12-06': full('2026-12-06'),
  };
  assert.equal(calculateLongestStreak(logs), 3);

  // Cairo is UTC+2 in December
  assert.equal(getDefaultAdhkarCategory(new Date('2026-12-18T06:00:00Z'), 'Africa/Cairo'), 'morning'); // 08:00 Cairo
  assert.equal(getDefaultAdhkarCategory(new Date('2026-12-18T14:00:00Z'), 'Africa/Cairo'), 'evening'); // 16:00 Cairo
  assert.equal(getDefaultAdhkarCategory(new Date('2026-12-18T20:00:00Z'), 'Africa/Cairo'), 'sleep'); // 22:00 Cairo
});

