import assert from 'node:assert/strict';
import test from 'node:test';
import { getSurahMaqasid, JUZ_CATALOG } from '../data/mushafMetadata';
import {
  buildFallbackQuranPassages,
  buildQuranAudioUrl,
  isEveryAyahReciter,
  RECITER_OPTIONS,
} from '../data/quranFallback';
import {
  calculateSmartKhatmahPlan,
  computeHifzSummary,
  findSurahForPage,
  searchSurahVerses,
  TOTAL_QURAN_AYAHS,
} from './mushafLogic';
import { parseAndValidateBackupPayload } from './wirdLogic';

test('JUZ_CATALOG covers all 30 Juzs in monotonic Madinah Mushaf page order', () => {
  assert.equal(JUZ_CATALOG.length, 30);
  assert.equal(JUZ_CATALOG[0].juz, 1);
  assert.equal(JUZ_CATALOG[0].startSurah, 1);
  assert.equal(JUZ_CATALOG[0].startPage, 1);
  assert.equal(JUZ_CATALOG[29].juz, 30);
  assert.equal(JUZ_CATALOG[29].startSurah, 78);
  assert.equal(JUZ_CATALOG[29].startPage, 582);

  for (let i = 1; i < JUZ_CATALOG.length; i += 1) {
    assert.equal(JUZ_CATALOG[i].juz, i + 1);
    assert.ok(
      JUZ_CATALOG[i].startPage > JUZ_CATALOG[i - 1].startPage,
      `Juz ${i + 1} startPage must exceed Juz ${i}`
    );
  }
});

test('getSurahMaqasid provides rich offline theme, virtue, and reflection for all 114 Surahs', () => {
  for (let s = 1; s <= 114; s += 1) {
    const m = getSurahMaqasid(s);
    assert.ok(m.theme.length > 10, `Surah ${s} theme missing`);
    assert.ok(m.virtue.length > 10, `Surah ${s} virtue missing`);
    assert.ok(m.reflection.length > 10, `Surah ${s} reflection missing`);
  }
});

test('RECITER_OPTIONS has 6 reciters and EveryAyah URL builder formats SSSAAA.mp3 accurately', () => {
  assert.equal(RECITER_OPTIONS.length, 6);
  assert.equal(isEveryAyahReciter('ar.husary'), false);
  assert.equal(isEveryAyahReciter('ar.abdulbasit'), true);
  assert.equal(isEveryAyahReciter('ea.yasser'), true);
  assert.equal(isEveryAyahReciter('ea.qatami'), true);

  assert.equal(
    buildQuranAudioUrl('ea.yasser', 262, 2, 255),
    'https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/002255.mp3'
  );
  assert.equal(
    buildQuranAudioUrl('ea.qatami', 6236, 114, 6),
    'https://everyayah.com/data/Nasser_Alqatami_128kbps/114006.mp3'
  );
  assert.equal(
    buildQuranAudioUrl('ar.abdulbasit', 1, 1, 1),
    'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/001001.mp3'
  );
  assert.equal(
    buildQuranAudioUrl('ar.husary', 262, 2, 255),
    'https://cdn.islamic.network/quran/audio/128/ar.husary/262.mp3'
  );
});

test('calculateSmartKhatmahPlan computes accurate daily pages and pages per prayer', () => {
  const plan30 = calculateSmartKhatmahPlan(1, 30, new Date('2026-06-01T12:00:00Z'));
  assert.equal(plan30.dailyPages, 21);
  assert.equal(plan30.pagesPerPrayer, 4);
  assert.equal(plan30.remainingPages, 603);
  assert.equal(plan30.currentJuz, 1);

  const plan60 = calculateSmartKhatmahPlan(302, 60, new Date('2026-06-01T12:00:00Z'));
  assert.equal(plan60.dailyPages, 11);
  assert.equal(plan60.pagesPerPrayer, 2);
  assert.equal(plan60.progressPct, 50);

  const plan15 = calculateSmartKhatmahPlan(1, 15, new Date('2026-06-01T12:00:00Z'));
  assert.equal(plan15.dailyPages, 41);
  assert.equal(plan15.pagesPerPrayer, 8);
});

test('findSurahForPage maps Madinah Mushaf pages accurately', () => {
  assert.equal(findSurahForPage(1).number, 1);
  assert.equal(findSurahForPage(2).number, 2);
  assert.equal(findSurahForPage(293).number, 18); // Al-Kahf
  assert.equal(findSurahForPage(562).number, 67); // Al-Mulk
  assert.equal(findSurahForPage(604).number, 114); // An-Nas
});

test('computeHifzSummary totals memorized Surahs, partial ayahs, and recommends oldest review', () => {
  const summary = computeHifzSummary({
    1: { status: 'memorized', lastReviewedAt: '2026-05-01' }, // 7 ayahs
    67: { status: 'memorized', lastReviewedAt: '2026-04-20' }, // 30 ayahs (older!)
    18: { status: 'in_progress', memorizedAyahs: 20 },
  });

  assert.equal(summary.memorizedSurahs, 2);
  assert.equal(summary.inProgressSurahs, 1);
  assert.equal(summary.memorizedAyahs, 57);
  assert.equal(summary.totalAyahs, TOTAL_QURAN_AYAHS);
  assert.equal(summary.recommendedReviewSurah?.number, 67);
});

test('searchSurahVerses matches Arabic words ignoring diacritics', () => {
  const passages = buildFallbackQuranPassages('ar.husary');
  const hits = searchSurahVerses(passages.nas.verses, 'الوسواس');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].numberInSurah, 4);
});

test('parseAndValidateBackupPayload preserves new Mushaf settings, 6 reciters, Hifz, and annotations', () => {
  const raw = JSON.stringify({
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-06-01T00:00:00Z',
    logs: {},
    settings: {
      preferred_reciter: 'ea.yasser',
      mushaf_view_mode: 'mushaf',
      mushaf_paper_theme: 'cream',
    },
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    khatmah: {
      currentPage: 45,
      dailyGoalPages: 21,
      targetDays: 30,
      prayerWirdDate: '2026-06-01',
      prayerWirdDone: { fajr: true, dhuhr: true },
      completedKhatmahs: 1,
      lastUpdatedAt: '2026-06-01T00:00:00Z',
    },
    hifzProgress: {
      67: { status: 'memorized', memorizedAyahs: 30, lastReviewedAt: '2026-06-01' },
    },
    verseAnnotations: {
      '2:255': {
        id: '2:255',
        surahNumber: 2,
        ayahNumber: 255,
        surahName: 'البقرة',
        versePreview: 'الله لا إله إلا هو الحي القيوم',
        color: 'gold',
        note: 'أعظم آية في كتاب الله',
        updatedAt: '2026-06-01T00:00:00Z',
      },
    },
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.settings.preferred_reciter, 'ea.yasser');
    assert.equal(parsed.data.settings.mushaf_view_mode, 'mushaf');
    assert.equal(parsed.data.settings.mushaf_paper_theme, 'cream');
    assert.equal(parsed.data.khatmah?.targetDays, 30);
    assert.equal(parsed.data.hifzProgress?.[67]?.status, 'memorized');
    assert.equal(parsed.data.verseAnnotations?.['2:255']?.color, 'gold');
    assert.equal(
      parsed.data.verseAnnotations?.['2:255']?.note,
      'أعظم آية في كتاب الله'
    );
  }
});
