import {
  SAJDAH_TILAWAT_PLACES,
  type SajdahPlaceItem,
} from '../data/mushafExtendedData';
import { SURAH_CATALOG } from '../data/surahCatalog';
import type {
  HifzProgressMap,
  QuranVerse,
  SleepTimerMode,
  SurahMeta,
} from '../types/wird';
import { formatArabicNumber } from './wirdLogic';

export type SurahFilterKey =
  | 'all'
  | 'makki'
  | 'madani'
  | 'memorized'
  | 'in_progress'
  | 'mufassal';

export type SimpleTajweedTag =
  | 'normal'
  | 'allah'
  | 'ghunnah'
  | 'madd'
  | 'qalqalah';

export interface TajweedWordToken {
  word: string;
  tag: SimpleTajweedTag;
  hint?: string;
}

export interface NextAyahQuizQuestion {
  id: string;
  promptAyahNumber: number;
  promptText: string;
  correctAyahNumber: number;
  correctText: string;
  options: Array<{ ayahNumber: number; text: string }>;
  correctOptionIndex: number;
}

/**
 * Returns Sajdah metadata if the given Surah + Ayah contains one of the 15 Sajdat al-Tilawah.
 */
export function getSajdahAtVerse(
  surahNumber: number,
  ayahNumber: number
): SajdahPlaceItem | null {
  return (
    SAJDAH_TILAWAT_PLACES.find(
      (s) => s.surahNumber === surahNumber && s.ayahNumber === ayahNumber
    ) ?? null
  );
}

/**
 * Returns previous and next Surah metadata for direct in-reader navigation (1..114).
 */
export function getPrevNextSurah(surahNumber: number): {
  prev: SurahMeta | null;
  next: SurahMeta | null;
} {
  const prev =
    surahNumber > 1
      ? (SURAH_CATALOG.find((s) => s.number === surahNumber - 1) ?? null)
      : null;
  const next =
    surahNumber < 114
      ? (SURAH_CATALOG.find((s) => s.number === surahNumber + 1) ?? null)
      : null;
  return { prev, next };
}

/**
 * Filters Surahs by revelation type, personal Hifz status, or Al-Mufassal (Surah 50..114).
 */
export function filterSurahsByCategory(
  surahs: SurahMeta[],
  filter: SurahFilterKey,
  hifzProgress: HifzProgressMap
): SurahMeta[] {
  if (filter === 'all') return surahs;
  if (filter === 'makki') {
    return surahs.filter((s) => s.revelationType === 'مكية');
  }
  if (filter === 'madani') {
    return surahs.filter((s) => s.revelationType === 'مدنية');
  }
  if (filter === 'memorized') {
    return surahs.filter((s) => hifzProgress[s.number]?.status === 'memorized');
  }
  if (filter === 'in_progress') {
    return surahs.filter(
      (s) => hifzProgress[s.number]?.status === 'in_progress'
    );
  }
  // Al-Mufassal: from Surah Qaf (50) to An-Nas (114)
  return surahs.filter((s) => s.number >= 50);
}

/**
 * Splits a Quranic verse into word cards with lightweight beginner Tajweed visual cues:
 * - Gold: Name of Allah (الله / للهِ / باللهِ)
 * - Rose/Red: Heavy Madd (~)
 * - Emerald: Shaddah on Noon/Meem (غنّة مشددة حركتين)
 * - Sky/Blue: Sakin Qalqalah letters (ق ط ب ج د + سكون)
 */
export function splitVerseIntoTajweedWords(
  verseText: string
): TajweedWordToken[] {
  const words = verseText
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);

  return words.map((word) => {
    const plain = word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');

    if (
      plain === 'الله' ||
      plain === 'لله' ||
      plain === 'بالله' ||
      plain === 'تالله' ||
      plain === 'فالله' ||
      plain === 'والله' ||
      plain === 'ٱلله'
    ) {
      return {
        word,
        tag: 'allah',
        hint: 'لفظ الجلالة (مفخّم بعد فتح/ضم ومرقّق بعد كسر)',
      };
    }

    if (word.includes('\u0653') || word.includes('ٓ')) {
      return {
        word,
        tag: 'madd',
        hint: 'مدّ فرعي (أطِل الصوت ٤ إلى ٦ حركات)',
      };
    }

    // Shaddah on Noon or Meem -> Ghunnah 2 counts
    if (/[نم]\u0651|[نم][\u064E\u064F\u0650]\u0651/.test(word)) {
      return {
        word,
        tag: 'ghunnah',
        hint: 'غُنّة مشدّدة (أبقِ صوت الخيشوم حركتين)',
      };
    }

    // Qalqalah letter followed by Sukun (U+0652 or U+06E1 Quranic Sukun)
    if (/[قطبجد][\u0652\u06E1]/.test(word)) {
      return {
        word,
        tag: 'qalqalah',
        hint: 'قلقلة (أظهر نبرة خفيفة للحرف الساكن)',
      };
    }

    return { word, tag: 'normal' };
  });
}

/**
 * Generates an interactive "Complete the Next Ayah" memorization quiz for any open Surah.
 */
export function generateCompleteNextAyahQuiz(
  verses: QuranVerse[],
  maxQuestions = 5
): NextAyahQuizQuestion[] {
  if (verses.length < 4) return [];

  const totalPrompts = Math.min(maxQuestions, verses.length - 1);
  // Distribute prompt indices across the Surah deterministically
  const step = Math.max(1, Math.floor((verses.length - 1) / totalPrompts));
  const promptIndices: number[] = [];
  for (let i = 0; i < verses.length - 1 && promptIndices.length < totalPrompts; i += step) {
    promptIndices.push(i);
  }

  return promptIndices.map((idx, qNum) => {
    const promptVerse = verses[idx];
    const correctVerse = verses[idx + 1];

    // Pick 3 distinct distractor verses from elsewhere in the same Surah
    const distractors: QuranVerse[] = [];
    for (let offset = 2; offset < verses.length && distractors.length < 3; offset += 1) {
      const candidateIdx = (idx + offset * 2) % verses.length;
      if (candidateIdx === idx || candidateIdx === idx + 1) continue;
      const cand = verses[candidateIdx];
      if (!distractors.some((d) => d.numberInSurah === cand.numberInSurah)) {
        distractors.push(cand);
      }
    }
    // Fallback linear scan if Surah is very short (4 verses)
    for (let j = 0; j < verses.length && distractors.length < 3; j += 1) {
      if (j === idx || j === idx + 1) continue;
      const cand = verses[j];
      if (!distractors.some((d) => d.numberInSurah === cand.numberInSurah)) {
        distractors.push(cand);
      }
    }

    const combined = [correctVerse, ...distractors].map((v) => ({
      ayahNumber: v.numberInSurah,
      text: v.text,
    }));

    // Deterministic rotation based on question index so correct option varies naturally
    const shift = (qNum + promptVerse.numberInSurah) % combined.length;
    const rotated = [
      ...combined.slice(shift),
      ...combined.slice(0, shift),
    ];
    const correctOptionIndex = rotated.findIndex(
      (o) => o.ayahNumber === correctVerse.numberInSurah
    );

    return {
      id: `hifz-q-${promptVerse.surahNumber}-${promptVerse.numberInSurah}`,
      promptAyahNumber: promptVerse.numberInSurah,
      promptText: promptVerse.text,
      correctAyahNumber: correctVerse.numberInSurah,
      correctText: correctVerse.text,
      options: rotated,
      correctOptionIndex,
    };
  });
}

/**
 * Formats the sleep timer badge label cleanly in Arabic.
 */
export function formatSleepTimerLabel(
  mode: SleepTimerMode,
  remainingSec: number | null
): string {
  if (mode === 'off') return 'مؤقت النوم';
  if (mode === 'end_of_surah') return 'عند نهاية السورة';
  if (remainingSec !== null && remainingSec > 0) {
    const mins = Math.floor(remainingSec / 60);
    const secs = remainingSec % 60;
    const mm = formatArabicNumber(mins);
    const ss = formatArabicNumber(secs).padStart(2, '٠');
    return `${mm}:${ss}`;
  }
  return `${formatArabicNumber(mode)} دقيقة`;
}

/**
 * Inspects localStorage to identify which Surah numbers already have cached offline text.
 */
export function getCachedOfflineSurahNumbers(): Set<number> {
  const result = new Set<number>();
  if (typeof window === 'undefined') return result;
  try {
    const prefix = 'wird_ali_any_surah_v1_';
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      const surahNum = Number(rest.split('_')[0]);
      if (Number.isInteger(surahNum) && surahNum >= 1 && surahNum <= 114) {
        result.add(surahNum);
      }
    }
  } catch {
    // Ignore storage inspection issues
  }
  return result;
}
