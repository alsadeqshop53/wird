import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DUA_ANSWER_TIMES,
  KAFFARAH_GUIDES,
} from '../data/kaffarahAndDuaTimesData';
import {
  GHARIB_QURAN_GLOSSARY,
  KHATM_QURAN_DUA,
  TAJWEED_ESSENTIALS,
  WAQF_SIGNS,
} from '../data/mushafReaderReferenceData';
import {
  getNameOfAllahGuidance,
  NAMES_OF_ALLAH,
} from '../data/namesOfAllahData';
import {
  CALIPHS_AND_TEN_PROMISED,
  FORGOTTEN_SUNNAHS,
  KNOWLEDGE_FLASHCARDS,
  SEERAH_TIMELINE,
} from '../data/seerahAndSunnahData';
import { calculatePrayerTimesForLocation } from './cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from './companionToolsLogic';
import {
  calculateKaffarahEstimate,
  clampPrayerOffsetMinutes,
  computeNightClosingSummary,
  formatVerseAnnotationsForExport,
  getUiFontScalePercent,
} from './finalMasterLogic';
import { searchGlobalAppContent } from './globalSearchLogic';
import {
  createEmptyDailyLog,
  parseAndValidateBackupPayload,
} from './wirdLogic';

test('calculateKaffarahEstimate computes oath, fidyah, and intentional break accurately', () => {
  const oath = calculateKaffarahEstimate({
    kind: 'oath_yamin',
    mealCostPerPerson: 100,
    count: 2,
  });
  assert.equal(oath.peopleCount, 20);
  assert.equal(oath.totalCost, 2000);
  assert.equal(oath.stapleFoodKg, 30);
  assert.equal(oath.fastingAlternativeDays, 6);

  const fidyah = calculateKaffarahEstimate({
    kind: 'ramadan_fidyah',
    mealCostPerPerson: 80,
    count: 5,
  });
  assert.equal(fidyah.peopleCount, 5);
  assert.equal(fidyah.totalCost, 400);
  assert.equal(fidyah.fastingAlternativeDays, null);

  const intentional = calculateKaffarahEstimate({
    kind: 'ramadan_intentional',
    mealCostPerPerson: 90,
    count: 1,
  });
  assert.equal(intentional.peopleCount, 60);
  assert.equal(intentional.totalCost, 5400);
  assert.equal(intentional.fastingAlternativeDays, 60);
});

test('computeNightClosingSummary tracks evening hours and all 5 closing items', () => {
  const baseLog = createEmptyDailyLog('2026-12-20');
  const daySummary = computeNightClosingSummary(baseLog, 14);
  assert.equal(daySummary.isEveningTime, false);
  assert.equal(daySummary.doneCount, 0);
  assert.equal(daySummary.totalCount, 5);
  assert.equal(daySummary.allDone, false);

  const eveningLog = {
    ...baseLog,
    prayers_done: { isha: true },
    sunnah_done: { witr: true },
    mulk_done: true,
    adhkar_counts: { 'slp-1': 1, 'slp-2': 1, 'slp-3': 1 },
    muhasabah_done: { repentance: true },
  };
  const nightSummary = computeNightClosingSummary(eveningLog, 22);
  assert.equal(nightSummary.isEveningTime, true);
  assert.equal(nightSummary.doneCount, 5);
  assert.equal(nightSummary.percentage, 100);
  assert.equal(nightSummary.allDone, true);
});

test('getUiFontScalePercent and clampPrayerOffsetMinutes enforce safe bounds', () => {
  assert.equal(getUiFontScalePercent('normal'), 100);
  assert.equal(getUiFontScalePercent('comfortable'), 106);
  assert.equal(getUiFontScalePercent('large'), 112);
  assert.equal(getUiFontScalePercent(undefined), 100);

  assert.equal(clampPrayerOffsetMinutes(0), 0);
  assert.equal(clampPrayerOffsetMinutes(5), 5);
  assert.equal(clampPrayerOffsetMinutes(40), 15);
  assert.equal(clampPrayerOffsetMinutes(-40), -15);
  assert.equal(clampPrayerOffsetMinutes(undefined), 0);
});

test('calculatePrayerTimesForLocation applies manual minute offsets accurately', () => {
  const refDate = new Date('2026-12-20T10:00:00Z');
  const base = calculatePrayerTimesForLocation(DEFAULT_PRAYER_LOCATION, refDate, 0);
  const plus5 = calculatePrayerTimesForLocation(DEFAULT_PRAYER_LOCATION, refDate, 5);
  const minus5 = calculatePrayerTimesForLocation(DEFAULT_PRAYER_LOCATION, refDate, -5);

  for (let i = 0; i < base.prayers.length; i += 1) {
    assert.equal(
      plus5.prayers[i].minutesFromMidnight,
      base.prayers[i].minutesFromMidnight + 5
    );
    assert.equal(
      minus5.prayers[i].minutesFromMidnight,
      base.prayers[i].minutesFromMidnight - 5
    );
  }
});

test('formatVerseAnnotationsForExport sorts verses and outputs clean Arabic export', () => {
  const txt = formatVerseAnnotationsForExport(
    {
      '2:255': {
        id: '2:255',
        surahNumber: 2,
        surahName: 'البقرة',
        ayahNumber: 255,
        versePreview: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
        color: 'gold',
        note: 'أعظم آية في كتاب الله',
        updatedAt: '2026-12-20T10:00:00Z',
      },
      '1:1': {
        id: '1:1',
        surahNumber: 1,
        surahName: 'الفاتحة',
        ayahNumber: 1,
        versePreview: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        color: 'emerald',
        note: 'افتتاح بالبسملة',
        updatedAt: '2026-12-20T09:00:00Z',
      },
    },
    '٢٠ ديسمبر ٢٠٢٦'
  );

  assert.ok(txt.includes('سورة الفاتحة'));
  assert.ok(txt.includes('سورة البقرة'));
  assert.ok(txt.indexOf('سورة الفاتحة') < txt.indexOf('سورة البقرة'));
  assert.ok(txt.includes('أعظم آية في كتاب الله'));
});

test('Final Master Polish offline datasets pass completeness and integrity checks', () => {
  assert.ok(WAQF_SIGNS.length >= 6);
  assert.ok(TAJWEED_ESSENTIALS.length >= 6);
  assert.ok(GHARIB_QURAN_GLOSSARY.length >= 40);
  assert.ok(KHATM_QURAN_DUA.paragraphs.length >= 3);
  assert.ok(KHATM_QURAN_DUA.paragraphs.join(' ').length > 100);

  assert.ok(SEERAH_TIMELINE.length >= 15);
  assert.equal(CALIPHS_AND_TEN_PROMISED.length, 10);
  assert.equal(FORGOTTEN_SUNNAHS.length, 30);
  assert.ok(KNOWLEDGE_FLASHCARDS.length >= 25);

  assert.equal(KAFFARAH_GUIDES.length, 4);
  assert.equal(DUA_ANSWER_TIMES.length, 8);

  // Every single one of the 99 Names must return practical dua and life impact
  for (const name of NAMES_OF_ALLAH) {
    const guidance = getNameOfAllahGuidance(name);
    assert.ok(guidance.howToDua.trim().length > 10, `Missing howToDua for ${name.name}`);
    assert.ok(guidance.lifeImpact.trim().length > 10, `Missing lifeImpact for ${name.name}`);
  }
});

test('searchGlobalAppContent indexes Tazkiyah, Family, Forgotten Sunnahs, Kaffarah, and Gharib Quran', () => {
  assert.ok(
    searchGlobalAppContent('الإخلاص').some((r) => r.category === 'lessons')
  );
  assert.ok(
    searchGlobalAppContent('كفارة اليمين').some((r) => r.category === 'kaffarah')
  );
  assert.ok(
    searchGlobalAppContent('السواك').some((r) => r.category === 'sunnah')
  );
  assert.ok(
    searchGlobalAppContent('الصمد').some((r) => r.category === 'mushaf_ref')
  );
  assert.ok(
    searchGlobalAppContent('غزوة بدر').some((r) => r.category === 'seerah')
  );
});

test('parseAndValidateBackupPayload preserves Final Master Polish fields', () => {
  const raw = JSON.stringify({
    version: 5,
    app: 'wird-ali',
    exportedAt: '2026-12-20T12:00:00Z',
    logs: {},
    settings: {
      ui_font_scale: 'large',
      prayer_time_offset_minutes: 4,
      lock_dua_journal: true,
      today_compact_mode: true,
    },
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    knowledgeProgress: {
      completedLessonIds: ['taz-1', 'fam-1'],
      bookmarkedQaIds: [],
      totalQuizzesTaken: 1,
      bestQuizScorePct: 100,
      practicedSunnahIds: ['fs-1', 'fs-2'],
    },
    belovedDuas: [
      {
        id: 'beloved-1',
        name: 'أمي الغالية',
        relation: 'parents',
        customDua: 'اللهم احفظها وعافها',
        prayedDates: ['2026-12-20'],
        createdAt: '2026-12-20T10:00:00Z',
      },
    ],
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.settings.ui_font_scale, 'large');
    assert.equal(parsed.data.settings.prayer_time_offset_minutes, 4);
    assert.equal(parsed.data.settings.lock_dua_journal, true);
    assert.equal(parsed.data.settings.today_compact_mode, true);
    assert.deepEqual(parsed.data.knowledgeProgress?.practicedSunnahIds, [
      'fs-1',
      'fs-2',
    ]);
    assert.equal(parsed.data.belovedDuas?.length, 1);
    assert.equal(parsed.data.belovedDuas?.[0].name, 'أمي الغالية');
  }
});
