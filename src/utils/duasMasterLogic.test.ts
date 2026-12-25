import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMES_OF_ALLAH } from '../data/namesOfAllahData';
import { calculateCairoPrayerTimes } from './cairoPrayerTimes';
import {
  buildPersonalizedIstikharaDua,
  composeDuaWithAllahNames,
  computeDuaJournalStats,
  computeRuqyahProgramProgress,
  evaluateLiveDuaAnswerTime,
  filterBelovedPeople,
  getNamesByTheme,
  getNameThemeKey,
  sortAndFilterJournalEntries,
  toggleJournalPersistToday,
} from './duasMasterLogic';
import type { BelovedDuaPerson, DuaJournalEntry } from '../types/wird';

test('evaluateLiveDuaAnswerTime detects Last Third of Night accurately', () => {
  const schedule = calculateCairoPrayerTimes(new Date('2026-06-15T12:00:00Z'));
  const fajr = schedule.prayers.find((p) => p.key === 'fajr')!.minutesFromMidnight;
  const res = evaluateLiveDuaAnswerTime(schedule, fajr - 30, false);
  assert.equal(res.isBlessedNow, true);
  assert.equal(res.activeWindowId, 'last_third');
  assert.equal(res.minutesUntilLastThird, 0);
});

test('evaluateLiveDuaAnswerTime detects Friday golden hour before Maghrib', () => {
  const schedule = calculateCairoPrayerTimes(new Date('2026-06-19T12:00:00Z'));
  const maghrib = schedule.prayers.find((p) => p.key === 'maghrib')!.minutesFromMidnight;
  const res = evaluateLiveDuaAnswerTime(schedule, maghrib - 20, true);
  assert.equal(res.isBlessedNow, true);
  assert.equal(res.activeWindowId, 'friday_hour');
  assert.equal(res.isFridayHourNow, true);
});

test('evaluateLiveDuaAnswerTime detects between Adhan and Iqamah window', () => {
  const schedule = calculateCairoPrayerTimes(new Date('2026-06-15T12:00:00Z'));
  const dhuhr = schedule.prayers.find((p) => p.key === 'dhuhr')!.minutesFromMidnight;
  const res = evaluateLiveDuaAnswerTime(schedule, dhuhr + 10, false);
  assert.equal(res.isBlessedNow, true);
  assert.equal(res.activeWindowId, 'between_adhan_iqamah');
});

test('buildPersonalizedIstikharaDua embeds user matter in both clauses', () => {
  const dua = buildPersonalizedIstikharaDua('قبول الوظيفة الجديدة');
  const matches = dua.match(/قبول الوظيفة الجديدة/g) ?? [];
  assert.equal(matches.length, 2);
  assert.ok(dua.includes('أَسْتَخِيرُكَ بِعِلْمِكَ'));

  const defaultDua = buildPersonalizedIstikharaDua('   ');
  assert.ok(!defaultDua.includes('()'));
  assert.ok(defaultDua.includes('هَذَا الْأَمْرَ'));
});

test('computeDuaJournalStats, persistence toggle, and sorting/filtering work cleanly', () => {
  const entries: DuaJournalEntry[] = [
    {
      id: 'j1',
      date: '2026-06-01',
      hijriDate: '١٥ ذو الحجة',
      gregorianDate: '١ يونيو',
      text: 'اللهم ارزقني علماً نافعاً',
      category: 'knowledge_work',
      pinned: false,
      persistedDates: ['2026-06-01', '2026-06-02', '2026-06-03'],
      answered: true,
      answeredDate: '٤ يونيو',
      gratitudeNote: 'الحمد لله تيسر القبول',
      createdAt: '2026-06-01T10:00:00Z',
    },
    {
      id: 'j2',
      date: '2026-06-02',
      hijriDate: '١٦ ذو الحجة',
      gregorianDate: '٢ يونيو',
      text: 'اللهم اشف أمي شفاء تاماً',
      category: 'shifa',
      pinned: true,
      persistedDates: ['2026-06-02'],
      answered: false,
      createdAt: '2026-06-02T10:00:00Z',
    },
  ];

  const stats = computeDuaJournalStats(entries);
  assert.equal(stats.total, 2);
  assert.equal(stats.answeredCount, 1);
  assert.equal(stats.pendingCount, 1);
  assert.equal(stats.answeredRatePct, 50);
  assert.equal(stats.pinnedCount, 1);
  assert.equal(stats.totalPersistenceTaps, 4);
  assert.equal(stats.longestPersistenceCount, 3);

  const toggled = toggleJournalPersistToday(entries[1], '2026-06-05');
  assert.deepEqual(toggled.persistedDates, ['2026-06-02', '2026-06-05']);
  const untoggled = toggleJournalPersistToday(toggled, '2026-06-05');
  assert.deepEqual(untoggled.persistedDates, ['2026-06-02']);

  // Pinned entry must sort first
  const sorted = sortAndFilterJournalEntries(entries, {
    statusFilter: 'all',
    categoryFilter: 'all',
    query: '',
  });
  assert.equal(sorted[0].id, 'j2');

  // Filter by category
  const onlyShifa = sortAndFilterJournalEntries(entries, {
    statusFilter: 'all',
    categoryFilter: 'shifa',
    query: '',
  });
  assert.equal(onlyShifa.length, 1);
  assert.equal(onlyShifa[0].id, 'j2');
});

test('filterBelovedPeople supports unprayed_today filter', () => {
  const people: BelovedDuaPerson[] = [
    {
      id: 'p1',
      name: 'أمي',
      relation: 'parents',
      customDua: 'اللهم احفظها',
      prayedDates: ['2026-06-15'],
      createdAt: '2026-06-01T00:00:00Z',
    },
    {
      id: 'p2',
      name: 'أخي',
      relation: 'family',
      customDua: 'اللهم وفقه',
      prayedDates: [],
      createdAt: '2026-06-02T00:00:00Z',
    },
  ];
  const unprayed = filterBelovedPeople(people, 'unprayed_today', '2026-06-15');
  assert.equal(unprayed.length, 1);
  assert.equal(unprayed[0].id, 'p2');
});

test('composeDuaWithAllahNames formats Sunnah-etiquette Dua with selected Names', () => {
  const shafi = NAMES_OF_ALLAH.find((n) => n.number === 99)!;
  const latif = NAMES_OF_ALLAH.find((n) => n.number === 30)!;
  const composed = composeDuaWithAllahNames(
    [shafi, latif],
    'اشفني وعافني وفرج همي'
  );
  assert.ok(composed.includes('يَا شَّافِي') || composed.includes('يَا الشَّافِي') || composed.includes('شَّافِي'));
  assert.ok(composed.includes('اشفني وعافني وفرج همي'));
  assert.ok(composed.includes('آمِينَ'));
});

test('ALLAH_NAME_THEMES covers all 99 Names completely with zero missing numbers', () => {
  const covered = new Set<number>();
  for (const n of NAMES_OF_ALLAH) {
    const themeKey = getNameThemeKey(n.number);
    const matching = getNamesByTheme(NAMES_OF_ALLAH, themeKey);
    if (matching.some((m) => m.number === n.number)) {
      covered.add(n.number);
    }
  }
  assert.equal(covered.size, 99);
});

test('computeRuqyahProgramProgress computes percentage, doneToday, and streak', () => {
  const progress = computeRuqyahProgramProgress(
    {
      activeProgramId: 'daily_shield',
      durationDays: 7,
      completedDates: ['2026-06-13', '2026-06-14', '2026-06-15'],
    },
    '2026-06-15'
  );
  assert.equal(progress.completedCount, 3);
  assert.equal(progress.doneToday, true);
  assert.equal(progress.streakDays, 3);
  assert.equal(progress.pct, 43);
  assert.equal(progress.isFinished, false);
});
