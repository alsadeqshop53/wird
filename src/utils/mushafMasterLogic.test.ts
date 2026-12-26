import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARABIC_LETTERS_28,
  BEGINNER_ACADEMY_QUIZ,
  BEGINNER_ACADEMY_STAGES,
  BEGINNER_FIRST_15_SURAHS,
  FATIHAH_CORRECTION_LAB,
  HARAKAT_DRILL_WORDS,
  LAM_HAMZAH_DRILLS,
  MADD_DAGGER_DRILLS,
  SHADDAH_TANWEEN_DRILLS,
  SUKUN_DRILLS,
} from '../data/beginnerQuranAcademyData';
import {
  buildHusaryAyahUrl,
  buildHusaryFallbackUrl,
  getGlobalAyahNumber,
} from './beginnerAudioHelper';
import {
  HIZB_CATALOG,
  QURAN_THEMATIC_VERSES,
  QURAN_TOPIC_CATEGORIES,
  SAJDAH_DUA_AND_RULING,
  SAJDAH_TILAWAT_PLACES,
} from '../data/mushafExtendedData';
import { GHARIB_QURAN_GLOSSARY } from '../data/mushafReaderReferenceData';
import { SURAH_CATALOG } from '../data/surahCatalog';
import type { HifzProgressMap, QuranVerse } from '../types/wird';
import { searchGlobalAppContent } from './globalSearchLogic';
import {
  filterSurahsByCategory,
  formatSleepTimerLabel,
  generateCompleteNextAyahQuiz,
  getPrevNextSurah,
  getSajdahAtVerse,
  splitVerseIntoTajweedWords,
} from './mushafMasterLogic';
import { parseAndValidateBackupPayload } from './wirdLogic';

describe('mushafMasterLogic & extended Mushaf datasets', () => {
  it('contains all 15 Sajdat al-Tilawah, 60 Hizbs, 8 Quran Topics (48 verses), and 120+ Gharib words', () => {
    assert.equal(SAJDAH_TILAWAT_PLACES.length, 15);
    assert.ok(SAJDAH_DUA_AND_RULING.dua.length > 30);
    assert.equal(HIZB_CATALOG.length, 60);
    assert.equal(QURAN_TOPIC_CATEGORIES.length, 8);
    assert.equal(QURAN_THEMATIC_VERSES.length, 48);
    assert.ok(GHARIB_QURAN_GLOSSARY.length >= 120);
  });

  it('contains complete Learn Quran From Zero academy datasets (8 stages, 28 letters, 7 Fatihah lab verses, 15 Surahs, 8 quiz Qs)', () => {
    assert.equal(BEGINNER_ACADEMY_STAGES.length, 8);
    assert.equal(ARABIC_LETTERS_28.length, 28);
    assert.equal(FATIHAH_CORRECTION_LAB.length, 7);
    assert.equal(BEGINNER_FIRST_15_SURAHS.length, 15);
    assert.equal(BEGINNER_ACADEMY_QUIZ.length, 8);
  });

  it('detects Sajdah places accurately via getSajdahAtVerse', () => {
    const alaq = getSajdahAtVerse(96, 19);
    assert.ok(alaq);
    assert.equal(alaq?.surahName, 'العلق');

    const sajdahSurah = getSajdahAtVerse(32, 15);
    assert.ok(sajdahSurah);
    assert.equal(sajdahSurah?.surahName, 'السجدة');

    assert.equal(getSajdahAtVerse(1, 1), null);
  });

  it('returns accurate Prev/Next Surah navigation boundaries', () => {
    const first = getPrevNextSurah(1);
    assert.equal(first.prev, null);
    assert.equal(first.next?.number, 2);

    const middle = getPrevNextSurah(18);
    assert.equal(middle.prev?.number, 17);
    assert.equal(middle.next?.number, 19);

    const last = getPrevNextSurah(114);
    assert.equal(last.prev?.number, 113);
    assert.equal(last.next, null);
  });

  it('filters Surahs cleanly by category (Makki, Madani, Mufassal, Memorized, In Progress)', () => {
    const hifz: HifzProgressMap = {
      1: { status: 'memorized', memorizedAyahs: 7 },
      112: { status: 'memorized', memorizedAyahs: 4 },
      67: { status: 'in_progress', memorizedAyahs: 12 },
    };

    const makki = filterSurahsByCategory(SURAH_CATALOG, 'makki', hifz);
    const madani = filterSurahsByCategory(SURAH_CATALOG, 'madani', hifz);
    assert.equal(makki.length + madani.length, 114);

    const mufassal = filterSurahsByCategory(SURAH_CATALOG, 'mufassal', hifz);
    assert.equal(mufassal.length, 65); // Surahs 50..114

    const memorized = filterSurahsByCategory(SURAH_CATALOG, 'memorized', hifz);
    assert.equal(memorized.length, 2);

    const inProgress = filterSurahsByCategory(SURAH_CATALOG, 'in_progress', hifz);
    assert.equal(inProgress.length, 1);
    assert.equal(inProgress[0].number, 67);
  });

  it('splits verses into word-by-word Tajweed tokens accurately for beginners', () => {
    const tokens = splitVerseIntoTajweedWords(
      'قُلْ هُوَ اللَّهُ أَحَدٌ إِنَّ السَّمَاءَ يَقْطَعُ'
    );
    assert.ok(tokens.some((t) => t.tag === 'allah'));
    assert.ok(tokens.some((t) => t.tag === 'ghunnah'));
    assert.ok(tokens.some((t) => t.tag === 'qalqalah'));

    const maddTokens = splitVerseIntoTajweedWords('وَلَا الضَّالِّينَ ٱلسَّمَآءِ');
    assert.ok(maddTokens.some((t) => t.tag === 'madd'));
  });

  it('generates valid Complete-Next-Ayah Hifz quiz questions with 4 distinct options', () => {
    const sampleVerses: QuranVerse[] = Array.from({ length: 7 }, (_, i) => ({
      globalNumber: i + 1,
      numberInSurah: i + 1,
      surahNumber: 1,
      surahName: 'الفاتحة',
      text: `آية تجريبية رقم ${i + 1}`,
      audioUrl: `https://example.com/${i + 1}.mp3`,
    }));

    const questions = generateCompleteNextAyahQuiz(sampleVerses, 5);
    assert.equal(questions.length, 5);
    for (const q of questions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctOptionIndex >= 0 && q.correctOptionIndex < 4);
      assert.equal(
        q.options[q.correctOptionIndex].ayahNumber,
        q.correctAyahNumber
      );
      assert.equal(q.correctAyahNumber, q.promptAyahNumber + 1);
    }

    assert.equal(generateCompleteNextAyahQuiz(sampleVerses.slice(0, 3)).length, 0);
  });

  it('formats sleep timer labels cleanly in Arabic', () => {
    assert.equal(formatSleepTimerLabel('off', null), 'مؤقت النوم');
    assert.equal(formatSleepTimerLabel('end_of_surah', null), 'عند نهاية السورة');
    assert.equal(formatSleepTimerLabel(15, 95), '١:٣٥');
    assert.equal(formatSleepTimerLabel(30, null), '٣٠ دقيقة');
  });

  it('preserves beginnerQuranStageIds inside backup validation and indexes Learn-From-Zero in global search', () => {
    const parsed = parseAndValidateBackupPayload(
      JSON.stringify({
        app: 'wird-ali',
        version: 1,
        exportedAt: '2026-12-20T00:00:00Z',
        logs: {},
        knowledgeProgress: {
          completedLessonIds: ['l1'],
          beginnerQuranStageIds: ['stage-1-letters', 'stage-7-fatihah'],
        },
      })
    );
    assert.equal(parsed.ok, true);
    assert.deepEqual(
      parsed.data?.knowledgeProgress?.beginnerQuranStageIds,
      ['stage-1-letters', 'stage-7-fatihah']
    );

    const hits = searchGlobalAppContent('تعلّم القرآن من الصفر');
    assert.ok(
      hits.some(
        (h) =>
          h.destination.tab === 'quran' &&
          h.destination.directoryTab === 'learn_zero'
      )
    );
  });

  it('computes exact global ayah numbers and Husary MP3 URLs for all Beginner Academy stages (1..6)', () => {
    assert.equal(getGlobalAyahNumber(1, 1), 1);
    assert.equal(getGlobalAyahNumber(1, 7), 7);
    assert.equal(getGlobalAyahNumber(2, 255), 262);
    assert.equal(getGlobalAyahNumber(112, 1), 6222);
    assert.equal(getGlobalAyahNumber(114, 6), 6236);

    assert.equal(
      buildHusaryAyahUrl(1, 1),
      'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3'
    );
    assert.equal(
      buildHusaryFallbackUrl(112, 1),
      'https://everyayah.com/data/Husary_128kbps/112001.mp3'
    );

    for (const l of ARABIC_LETTERS_28) {
      assert.ok(l.harakatSample.length > 3);
      assert.ok(l.speechText.length > 3);
      assert.ok(l.exampleSurah >= 1 && l.exampleSurah <= 114);
      assert.ok(getGlobalAyahNumber(l.exampleSurah, l.exampleAyah) >= 1);
    }

    const allDrills = [
      ...HARAKAT_DRILL_WORDS,
      ...SUKUN_DRILLS,
      ...SHADDAH_TANWEEN_DRILLS,
      ...MADD_DAGGER_DRILLS,
      ...LAM_HAMZAH_DRILLS,
    ];
    assert.ok(allDrills.length >= 27);
    for (const d of allDrills) {
      assert.ok(d.speechText.length > 0);
      assert.ok(d.exampleSurah >= 1 && d.exampleSurah <= 114);
      assert.ok(d.exampleAyah >= 1);
    }
  });
});
