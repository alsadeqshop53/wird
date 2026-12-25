import test from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_REFLECTION_CARDS } from '../data/dailyReflectionCards';
import {
  KNOWLEDGE_LESSONS,
  KNOWLEDGE_TRACKS,
} from '../data/islamicKnowledgeLessons';
import {
  ISLAMIC_QA_BANK,
  KNOWLEDGE_QUIZ_QUESTIONS,
} from '../data/islamicKnowledgeQAAndQuiz';
import { NAMES_OF_ALLAH } from '../data/namesOfAllahData';
import { SURAH_CATALOG } from '../data/surahCatalog';
import { getBundledVerseTafsir } from '../services/quranService';
import {
  calculateCairoPrayerTimes,
  calculateSpiritualTimeWindows,
} from './cairoPrayerTimes';
import {
  CAIRO_DEFAULT_COORDS,
  calculateQiblaBearing,
  calculateZakat,
  getArabicCardinalDirection,
  getDailyNameIndex,
  getHijriMonthCalendar,
  getKhatmahStats,
  getUpcomingIslamicOccasions,
  maskVerseForMemorization,
  normalizeArabicForSearch,
} from './islamicToolsLogic';
import {
  buildWhatsAppShareUrl,
  formatAyahForShare,
  formatDailyCardForShare,
} from './shareUtils';
import { parseAndValidateBackupPayload } from './wirdLogic';

test('SURAH_CATALOG has all 114 surahs in sequential order', () => {
  assert.equal(SURAH_CATALOG.length, 114);
  assert.equal(SURAH_CATALOG[0].name, 'الفاتحة');
  assert.equal(SURAH_CATALOG[113].name, 'الناس');
  for (let i = 0; i < 114; i += 1) {
    assert.equal(SURAH_CATALOG[i].number, i + 1);
  }
});

test('NAMES_OF_ALLAH contains all 99 names with meanings', () => {
  assert.equal(NAMES_OF_ALLAH.length, 99);
  for (const item of NAMES_OF_ALLAH) {
    assert.ok(item.name.trim().length > 0);
    assert.ok(item.meaning.trim().length > 0);
  }
});

test('calculateQiblaBearing computes accurate bearing for Cairo and global cities', () => {
  const cairoBearing = calculateQiblaBearing(
    CAIRO_DEFAULT_COORDS.lat,
    CAIRO_DEFAULT_COORDS.lng
  );
  // Cairo to Makkah is ~136.1 degrees (South-East)
  assert.ok(cairoBearing >= 134 && cairoBearing <= 138, `Expected ~136, got ${cairoBearing}`);
  assert.equal(getArabicCardinalDirection(cairoBearing), 'الجنوب الشرقي');

  // London to Makkah is ~119 degrees
  const londonBearing = calculateQiblaBearing(51.5074, -0.1278);
  assert.ok(londonBearing >= 117 && londonBearing <= 121, `Expected ~119, got ${londonBearing}`);

  // Jakarta to Makkah is ~295 degrees
  const jakartaBearing = calculateQiblaBearing(-6.2088, 106.8456);
  assert.ok(jakartaBearing >= 293 && jakartaBearing <= 297, `Expected ~295, got ${jakartaBearing}`);
});

test('calculateZakat enforces 85g gold Nisab and computes exact 2.5%', () => {
  // Below Nisab (85 * 4500 = 382,500)
  const below = calculateZakat({
    cashSavings: 200000,
    goldGrams24k: 0,
    goldPricePerGram: 4500,
    investmentsAndReceivables: 0,
    immediateDebts: 0,
  });
  assert.equal(below.nisabThreshold, 382500);
  assert.equal(below.isZakatDue, false);
  assert.equal(below.zakatDueAmount, 0);

  // Above Nisab with gold & debt deduction: 500k + 10g*4500 (45k) - 45k debt = 500k -> 2.5% = 12,500
  const above = calculateZakat({
    cashSavings: 500000,
    goldGrams24k: 10,
    goldPricePerGram: 4500,
    investmentsAndReceivables: 0,
    immediateDebts: 45000,
  });
  assert.equal(above.netZakatableWealth, 500000);
  assert.equal(above.isZakatDue, true);
  assert.equal(above.zakatDueAmount, 12500);
});

test('getKhatmahStats computes current Juz, percentage, and days remaining', () => {
  const mid = getKhatmahStats({
    currentPage: 302,
    dailyGoalPages: 10,
    completedKhatmahs: 1,
    lastUpdatedAt: '2026-12-18T00:00:00Z',
  });
  assert.equal(mid.percentage, 50);
  assert.equal(mid.currentJuz, 15);
  assert.equal(mid.remainingPages, 302);
  assert.equal(mid.estimatedDaysLeft, 31);
});

test('calculateSpiritualTimeWindows derives Duha and Last Third of Night for Cairo', () => {
  const schedule = calculateCairoPrayerTimes(new Date('2026-12-18T10:00:00Z'));
  const windows = calculateSpiritualTimeWindows(schedule);
  assert.ok(windows.duhaStart12Ar.includes('ص'));
  assert.ok(windows.lastThirdStart12Ar.includes('ص'));
});

test('getDailyNameIndex is deterministic and in range 0..98', () => {
  const idx = getDailyNameIndex('2026-12-18', 99);
  assert.ok(idx >= 0 && idx < 99);
  assert.equal(idx, getDailyNameIndex('2026-12-18', 99));
});

test('parseAndValidateBackupPayload preserves prayers_done, sunnah_done, and khatmah', () => {
  const raw = JSON.stringify({
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-12-18T10:00:00Z',
    logs: {
      '2026-12-18': {
        wird_date: '2026-12-18',
        morning_tahlil_count: 100,
        evening_tahlil_count: 50,
        ayat_kursi_done: true,
        baqarah_last3_done: false,
        falaq_done: false,
        nas_done: false,
        istighfar_count: 120,
        daily_dua_note: null,
        prayers_done: { fajr: true, dhuhr: true },
        sunnah_done: { duha: true },
        friday_sunnah_done: { kahf: true },
      },
    },
    settings: {},
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: { mushaf: { surahNumber: 36, verseIndex: 5 } },
    khatmah: {
      currentPage: 120,
      dailyGoalPages: 10,
      completedKhatmahs: 2,
      lastUpdatedAt: '2026-12-18T10:00:00Z',
    },
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.logs['2026-12-18'].prayers_done?.fajr, true);
    assert.equal(parsed.data.logs['2026-12-18'].sunnah_done?.duha, true);
    assert.equal(parsed.data.logs['2026-12-18'].friday_sunnah_done?.kahf, true);
    assert.equal(parsed.data.bookmarks.mushaf?.surahNumber, 36);
    assert.equal(parsed.data.khatmah?.currentPage, 120);
    assert.equal(parsed.data.khatmah?.completedKhatmahs, 2);
  }
});

test('normalizeArabicForSearch strips diacritics and unifies hamza/ta-marbutah', () => {
  assert.equal(
    normalizeArabicForSearch('الإِسْلَامُ وَالصَّلَاةُ'),
    normalizeArabicForSearch('الاسلام والصلاه')
  );
  assert.equal(normalizeArabicForSearch('أَلْحَمْدُ لِلَّهِ'), 'الحمد لله');
});

test('maskVerseForMemorization masks partial and full verse text deterministically', () => {
  const sample = 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ';
  const partial = maskVerseForMemorization(sample, 'partial');
  assert.ok(partial.startsWith('الْحَمْدُ'), 'partial keeps opening word');
  assert.ok(partial.includes('••••'), 'partial masks later words');

  const full = maskVerseForMemorization(sample, 'full');
  assert.ok(!full.includes('الْعَالَمِينَ'), 'full masks entire verse');
  assert.ok(full.includes('••••'), 'full uses mask tokens');
});

test('getHijriMonthCalendar builds full month with White Days (13-15) and exactly one today', () => {
  const cal = getHijriMonthCalendar(new Date('2026-12-18T10:00:00Z'));
  assert.ok(cal.days.length >= 29 && cal.days.length <= 30);
  const todayCells = cal.days.filter((d) => d.isToday);
  assert.equal(todayCells.length, 1);
  const whiteDays = cal.days.filter((d) => d.isWhiteDay).map((d) => d.hijriDay);
  assert.deepEqual(whiteDays, [13, 14, 15]);
});

test('getUpcomingIslamicOccasions returns sorted upcoming Islamic seasons', () => {
  const list = getUpcomingIslamicOccasions(new Date('2026-12-18T10:00:00Z'));
  assert.ok(list.length >= 5);
  for (let i = 0; i < list.length; i += 1) {
    assert.ok(list[i].daysRemaining >= 0);
    if (i > 0) {
      assert.ok(list[i].daysRemaining >= list[i - 1].daysRemaining);
    }
  }
});

test('getBundledVerseTafsir provides offline Muyassar tafsir for core verses', () => {
  const fatihah1 = getBundledVerseTafsir(1, 1);
  const kursi = getBundledVerseTafsir(2, 255);
  assert.ok(fatihah1 && fatihah1.length > 20);
  assert.ok(kursi && normalizeArabicForSearch(kursi).includes('القيوم'));
});

test('Offline Islamic Knowledge encyclopedia & daily cards pass structural integrity', () => {
  assert.equal(KNOWLEDGE_TRACKS.length, 10);
  assert.ok(KNOWLEDGE_LESSONS.length >= 68);
  assert.ok(ISLAMIC_QA_BANK.length >= 104);
  assert.ok(KNOWLEDGE_QUIZ_QUESTIONS.length >= 84);
  assert.ok(DAILY_REFLECTION_CARDS.length >= 20);

  // Every track must have structured lessons (>=6) and quiz questions (>=6)
  for (const track of KNOWLEDGE_TRACKS) {
    const trackLessons = KNOWLEDGE_LESSONS.filter((l) => l.track === track.key);
    const trackQuizzes = KNOWLEDGE_QUIZ_QUESTIONS.filter(
      (q) => q.track === track.key
    );
    assert.ok(trackLessons.length >= 6, `Track ${track.key} must have at least 6 lessons`);
    assert.ok(trackQuizzes.length >= 6, `Track ${track.key} must have at least 6 quizzes`);
  }

  for (const q of KNOWLEDGE_QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4, `Quiz ${q.id} must have 4 options`);
    assert.ok(
      q.correctIndex >= 0 && q.correctIndex < 4,
      `Quiz ${q.id} correctIndex out of bounds`
    );
    assert.ok(q.explanation.trim().length > 10);
  }
});

test('WhatsApp share URL builder encodes Arabic text cleanly for wa.me', () => {
  const ayahMsg = formatAyahForShare({
    surahTitle: 'سورة الفاتحة',
    ayahNumber: 1,
    verseText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    tafsir: 'أبتدئ قراءة القرآن باسم الله مستعيناً به.',
  });
  const url = buildWhatsAppShareUrl(ayahMsg);
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(url).includes('التفسير الميسّر'));

  const cardMsg = formatDailyCardForShare({
    kind: 'hadith',
    text: 'إنما الأعمال بالنيات',
    source: 'متفق عليه',
    reflection: 'أخلص نيتك لله.',
  });
  assert.ok(buildWhatsAppShareUrl(cardMsg).includes('https://wa.me/?text='));
});

test('parseAndValidateBackupPayload preserves muhasabah, sadaqah, and knowledgeProgress', () => {
  const raw = JSON.stringify({
    version: 3,
    app: 'wird-ali',
    exportedAt: '2026-12-19T10:00:00Z',
    logs: {
      '2026-12-19': {
        wird_date: '2026-12-19',
        morning_tahlil_count: 10,
        evening_tahlil_count: 0,
        ayat_kursi_done: false,
        baqarah_last3_done: false,
        falaq_done: false,
        nas_done: false,
        istighfar_count: 33,
        daily_dua_note: null,
        muhasabah_done: { prayers_on_time: true, secret_deed: true },
        muhasabah_note: 'الحمد لله يوم مبارك',
        sadaqah_done: { money: true, kind_word: true },
      },
    },
    settings: {},
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    knowledgeProgress: {
      completedLessonIds: ['aq-1', 'fq-1'],
      bookmarkedQaIds: ['qa-1'],
      totalQuizzesTaken: 2,
      bestQuizScorePct: 90,
      lastStudiedAt: '2026-12-19T09:00:00Z',
    },
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    const day = parsed.data.logs['2026-12-19'];
    assert.equal(day.muhasabah_done?.prayers_on_time, true);
    assert.equal(day.muhasabah_note, 'الحمد لله يوم مبارك');
    assert.equal(day.sadaqah_done?.money, true);
    assert.deepEqual(parsed.data.knowledgeProgress?.completedLessonIds, [
      'aq-1',
      'fq-1',
    ]);
    assert.equal(parsed.data.knowledgeProgress?.bestQuizScorePct, 90);
    assert.equal(parsed.data.knowledgeProgress?.totalQuizzesTaken, 2);
  }
});

