import { SURAH_CATALOG } from '../data/surahCatalog';
import type {
  BookmarkColor,
  FardPrayerKey,
  HifzProgressMap,
  MushafPaperTheme,
  QuranVerse,
  SurahMeta,
} from '../types/wird';
import { normalizeArabicForSearch, TOTAL_MUSHAF_PAGES } from './islamicToolsLogic';
import { getCairoFormattedDates } from './wirdLogic';

export const TOTAL_QURAN_AYAHS = 6236;

export const KHATMAH_DURATION_PRESETS = [
  { days: 15, label: '١٥ يوماً' },
  { days: 30, label: '٣٠ يوماً (شهر)' },
  { days: 45, label: '٤٥ يوماً' },
  { days: 60, label: '٦٠ يوماً (شهران)' },
];

export const KHATMAH_PRAYER_SLOTS: Array<{ key: FardPrayerKey; label: string }> = [
  { key: 'fajr', label: 'الفجر' },
  { key: 'dhuhr', label: 'الظهر' },
  { key: 'asr', label: 'العصر' },
  { key: 'maghrib', label: 'المغرب' },
  { key: 'isha', label: 'العشاء' },
];

export interface SmartKhatmahPlan {
  currentPage: number;
  targetDays: number;
  dailyPages: number;
  pagesPerPrayer: number; // e.g., 4 pages after each prayer for a 30-day Khatmah
  remainingPages: number;
  remainingDays: number;
  progressPct: number;
  currentJuz: number;
  expectedEndHijri: string;
  expectedEndGregorian: string;
}

/**
 * Computes a flexible Smart Khatmah plan given current page (1..604) and desired
 * completion duration in days, including exact pages per prayer (5 daily prayers).
 */
export function calculateSmartKhatmahPlan(
  currentPage: number,
  targetDays = 30,
  now: Date = new Date()
): SmartKhatmahPlan {
  const safePage = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, Math.round(currentPage) || 1));
  const safeTargetDays = Math.max(7, Math.min(180, Math.round(targetDays) || 30));

  const dailyPages = Math.max(1, Math.ceil(TOTAL_MUSHAF_PAGES / safeTargetDays));
  // Distribute daily pages evenly across the 5 daily prayers (rounded cleanly to 0.5 or whole pages)
  const rawPerPrayer = dailyPages / 5;
  const pagesPerPrayer =
    rawPerPrayer >= 1 ? Math.round(rawPerPrayer * 2) / 2 : Math.max(0.5, Math.round(rawPerPrayer * 2) / 2);

  const remainingPages = Math.max(0, TOTAL_MUSHAF_PAGES - safePage);
  const remainingDays = remainingPages === 0 ? 0 : Math.ceil(remainingPages / dailyPages);
  const progressPct = Math.min(100, Math.round((safePage / TOTAL_MUSHAF_PAGES) * 100));
  const currentJuz = Math.min(30, Math.max(1, Math.ceil(safePage / 20.14)));

  const targetDate = new Date(now.getTime() + remainingDays * 86_400_000);
  const formatted = getCairoFormattedDates(targetDate);

  return {
    currentPage: safePage,
    targetDays: safeTargetDays,
    dailyPages,
    pagesPerPrayer,
    remainingPages,
    remainingDays,
    progressPct,
    currentJuz,
    expectedEndHijri: formatted.hijri,
    expectedEndGregorian: formatted.gregorian,
  };
}

/**
 * Finds the Surah corresponding to a given Madinah Mushaf page (1..604).
 */
export function findSurahForPage(pageNumber: number): SurahMeta {
  const safePage = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, Math.round(pageNumber) || 1));
  let matched = SURAH_CATALOG[0];
  for (const surah of SURAH_CATALOG) {
    if (surah.startPage <= safePage) {
      matched = surah;
    } else {
      break;
    }
  }
  return matched;
}

export interface HifzSummary {
  memorizedSurahs: number;
  inProgressSurahs: number;
  memorizedAyahs: number;
  totalAyahs: number;
  percentage: number;
  recommendedReviewSurah: SurahMeta | null;
}

/**
 * Computes personal Hifz & revision statistics across all 114 Surahs and recommends
 * the memorized Surah with the oldest (or missing) review date for today's revision.
 */
export function computeHifzSummary(hifzMap: HifzProgressMap): HifzSummary {
  let memorizedSurahs = 0;
  let inProgressSurahs = 0;
  let memorizedAyahs = 0;
  let oldestSurah: SurahMeta | null = null;
  let oldestDate = '9999-99-99';

  for (const surah of SURAH_CATALOG) {
    const rec = hifzMap[surah.number];
    if (!rec || rec.status === 'none') continue;

    if (rec.status === 'memorized') {
      memorizedSurahs += 1;
      memorizedAyahs += surah.ayahCount;
      const revDate = rec.lastReviewedAt || '0000-00-00';
      if (revDate < oldestDate) {
        oldestDate = revDate;
        oldestSurah = surah;
      }
    } else if (rec.status === 'in_progress') {
      inProgressSurahs += 1;
      const partial = Math.max(
        1,
        Math.min(surah.ayahCount, Math.round(rec.memorizedAyahs ?? Math.ceil(surah.ayahCount / 2)))
      );
      memorizedAyahs += partial;
    }
  }

  const percentage = Math.min(
    100,
    Math.round((memorizedAyahs / TOTAL_QURAN_AYAHS) * 1000) / 10
  );

  return {
    memorizedSurahs,
    inProgressSurahs,
    memorizedAyahs,
    totalAyahs: TOTAL_QURAN_AYAHS,
    percentage,
    recommendedReviewSurah: oldestSurah,
  };
}

/**
 * Diacritic-insensitive search inside the verses of an open Surah.
 */
export function searchSurahVerses(
  verses: QuranVerse[],
  query: string
): QuranVerse[] {
  const normQuery = normalizeArabicForSearch(query);
  if (!normQuery) return [];
  return verses.filter((v) =>
    normalizeArabicForSearch(v.text).includes(normQuery)
  );
}

export const BOOKMARK_COLOR_META: Record<
  BookmarkColor,
  {
    label: string;
    dotClass: string;
    tintClass: string;
    badgeClass: string;
  }
> = {
  gold: {
    label: 'موضع القراءة',
    dotClass: 'bg-[#D4AF37]',
    tintClass: 'bg-[#D4AF37]/16 ring-1 ring-[#D4AF37]/45',
    badgeClass: 'text-[#8C6A10] dark:text-[#E9CE78]',
  },
  emerald: {
    label: 'للحفظ والمراجعة',
    dotClass: 'bg-[#2E9E6B]',
    tintClass: 'bg-[#2E9E6B]/14 ring-1 ring-[#2E9E6B]/40',
    badgeClass: 'text-[#124E39] dark:text-[#4AD295]',
  },
  sky: {
    label: 'تدبّر وأثر',
    dotClass: 'bg-[#2E8BC0]',
    tintClass: 'bg-[#2E8BC0]/14 ring-1 ring-[#2E8BC0]/40',
    badgeClass: 'text-[#1C5D85] dark:text-[#7CC4EC]',
  },
  rose: {
    label: 'آية تثبيت وسكينة',
    dotClass: 'bg-[#C95C76]',
    tintClass: 'bg-[#C95C76]/14 ring-1 ring-[#C95C76]/40',
    badgeClass: 'text-[#96364E] dark:text-[#F099AE]',
  },
};

export const MUSHAF_PAPER_META: Record<
  MushafPaperTheme,
  {
    label: string;
    swatchStyle: string;
    surfaceClass: string;
    textClass: string;
    accentClass: string;
    mutedClass: string;
  }
> = {
  default: {
    label: 'المظهر الحالي',
    swatchStyle: 'bg-gradient-to-br from-[#F9F6EE] to-[#0F1F1C]',
    surfaceClass:
      'bg-[#FFFDF8] border-[#DFD3B3] dark:bg-[#0D1B18] dark:border-[#D4AF37]/25',
    textClass: 'text-[#15241F] dark:text-[#F4EFE4]',
    accentClass: 'text-[#124E39] dark:text-[#E5C66F]',
    mutedClass: 'text-[#586A63] dark:text-[#98ACA5]',
  },
  cream: {
    label: 'ورق المصحف الكريمي',
    swatchStyle: 'bg-[#FBF4E2] border-[#C9A85C]',
    surfaceClass: 'bg-[#FBF4E2] border-[#D8BE7A]',
    textClass: 'text-[#1F1A11]',
    accentClass: 'text-[#14533D]',
    mutedClass: 'text-[#665942]',
  },
  night: {
    label: 'زمردي ليلي',
    swatchStyle: 'bg-[#0B1A16] border-[#D4AF37]/60',
    surfaceClass: 'bg-[#0B1A16] border-[#D4AF37]/28',
    textClass: 'text-[#F2ECE0]',
    accentClass: 'text-[#E9CE78]',
    mutedClass: 'text-[#9AB0A8]',
  },
  amoled: {
    label: 'أسود هادئ',
    swatchStyle: 'bg-[#050807] border-[#A89660]/60',
    surfaceClass: 'bg-[#050807] border-white/15',
    textClass: 'text-[#EAE3D5]',
    accentClass: 'text-[#E5C66F]',
    mutedClass: 'text-[#8D9994]',
  },
};
