import {
  AUTO_DHIKR_WHISPERS,
  HIJRI_MONTH_NAMES_AR,
  PARADISE_TREASURES,
  REVIVED_PROPHETIC_SUNNAHS,
  SITUATIONAL_ADHKAR,
  type AutoDhikrWhisperItem,
  type RevivedSunnahItem,
  type SituationalDhikrItem,
  type SituationalTag,
} from '../data/athkariEnhancementsData';
import type {
  AutoDhikrCategory,
  ParadiseTreasureKey,
} from '../types/wird';

export function pickNextAutoDhikrWhisper(
  category: AutoDhikrCategory = 'all',
  lastId?: string | null,
  seed: number = Date.now()
): AutoDhikrWhisperItem {
  const pool =
    category === 'all'
      ? AUTO_DHIKR_WHISPERS
      : AUTO_DHIKR_WHISPERS.filter((item) => item.category === category);

  const safePool = pool.length > 0 ? pool : AUTO_DHIKR_WHISPERS;
  if (safePool.length === 1) return safePool[0];

  const startIdx = Math.abs(Math.floor(seed)) % safePool.length;
  const candidate = safePool[startIdx];
  if (lastId && candidate.id === lastId) {
    return safePool[(startIdx + 1) % safePool.length];
  }
  return candidate;
}

export interface ParadiseTreasureStat {
  key: ParadiseTreasureKey;
  taps: number;
  rewardsEarned: number;
  remainderToNext: number;
}

export interface ParadiseTreasuresSummary {
  totalTaps: number;
  totalRewardsEarned: number;
  byKey: Record<ParadiseTreasureKey, ParadiseTreasureStat>;
}

export function computeParadiseTreasuresSummary(
  counts?: Partial<Record<ParadiseTreasureKey, number>>
): ParadiseTreasuresSummary {
  const byKey = {} as Record<ParadiseTreasureKey, ParadiseTreasureStat>;
  let totalTaps = 0;
  let totalRewardsEarned = 0;

  for (const def of PARADISE_TREASURES) {
    const raw = counts?.[def.key] ?? 0;
    const taps = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
    const rewardsEarned = Math.floor(taps / def.tapsPerReward);
    const remainder = taps % def.tapsPerReward;
    const remainderToNext =
      def.tapsPerReward === 1
        ? 0
        : remainder === 0
          ? def.tapsPerReward
          : def.tapsPerReward - remainder;

    byKey[def.key] = {
      key: def.key,
      taps,
      rewardsEarned,
      remainderToNext,
    };
    totalTaps += taps;
    totalRewardsEarned += rewardsEarned;
  }

  return { totalTaps, totalRewardsEarned, byKey };
}

export function getDailyRevivedSunnah(dateKey: string): RevivedSunnahItem {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return REVIVED_PROPHETIC_SUNNAHS[hash % REVIVED_PROPHETIC_SUNNAHS.length];
}

function normalizeSearchAr(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

export function filterSituationalAdhkar(
  query: string,
  tag: SituationalTag = 'all'
): SituationalDhikrItem[] {
  const norm = normalizeSearchAr(query);
  return SITUATIONAL_ADHKAR.filter((item) => {
    if (tag !== 'all' && item.tag !== tag) return false;
    if (!norm) return true;
    const hay = normalizeSearchAr(
      `${item.title} ${item.occasion} ${item.text} ${item.tip ?? ''}`
    );
    return hay.includes(norm);
  });
}

export interface ConvertedHijriDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthNameAr: string;
  weekdayAr: string;
  formattedAr: string;
}

export interface ConvertedGregorianDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  isoDate: string; // YYYY-MM-DD
  weekdayAr: string;
  formattedAr: string;
  exactMatch: boolean;
}

const hijriNumericFormatter = new Intl.DateTimeFormat(
  'en-u-ca-islamic-umalqura-nu-latn',
  {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }
);

const weekdayArFormatter = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'UTC',
  weekday: 'long',
});

const gregorianArFormatter = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function extractHijriPartsFromUtcDate(date: Date): {
  year: number;
  month: number;
  day: number;
} {
  const parts = hijriNumericFormatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? 1446);
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  return { year, month, day };
}

function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

/**
 * Converts a Gregorian calendar date (year, month 1..12, day 1..31)
 * to Hijri (Umm al-Qura) 100% offline.
 */
export function convertGregorianToHijri(
  year: number,
  month: number,
  day: number
): ConvertedHijriDate {
  const safeYear = Math.max(1938, Math.min(2075, Math.floor(year)));
  const safeMonth = Math.max(1, Math.min(12, Math.floor(month)));
  const safeDay = Math.max(1, Math.min(31, Math.floor(day)));
  const utcDate = new Date(Date.UTC(safeYear, safeMonth - 1, safeDay, 12, 0, 0));

  const { year: hYear, month: hMonth, day: hDay } =
    extractHijriPartsFromUtcDate(utcDate);
  const monthNameAr = HIJRI_MONTH_NAMES_AR[hMonth - 1] ?? HIJRI_MONTH_NAMES_AR[0];
  const weekdayAr = weekdayArFormatter.format(utcDate);

  return {
    year: hYear,
    month: hMonth,
    day: hDay,
    monthNameAr,
    weekdayAr,
    formattedAr: `${weekdayAr}، ${toArabicDigits(hDay)} ${monthNameAr} ${toArabicDigits(hYear)} هـ`,
  };
}

function compareHijriTuple(
  a: { year: number; month: number; day: number },
  b: { year: number; month: number; day: number }
): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/**
 * Converts a Hijri (Umm al-Qura) date (year, month 1..12, day 1..30)
 * to Gregorian 100% offline using binary search over UTC day timestamps.
 */
export function convertHijriToGregorian(
  hijriYear: number,
  hijriMonth: number,
  hijriDay: number
): ConvertedGregorianDate {
  const target = {
    year: Math.max(1357, Math.min(1498, Math.floor(hijriYear))),
    month: Math.max(1, Math.min(12, Math.floor(hijriMonth))),
    day: Math.max(1, Math.min(30, Math.floor(hijriDay))),
  };

  // Approximate Gregorian year: G ≈ H * 0.970224 + 621.5774
  const approxGYear = Math.floor(target.year * 0.970224 + 621.5774);
  const dayMs = 86_400_000;
  let lo = Math.floor(Date.UTC(approxGYear - 1, 0, 1, 12, 0, 0) / dayMs);
  let hi = Math.floor(Date.UTC(approxGYear + 2, 11, 31, 12, 0, 0) / dayMs);
  let bestMid = lo;
  let exactMatch = false;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const candidate = extractHijriPartsFromUtcDate(new Date(mid * dayMs));
    const cmp = compareHijriTuple(candidate, target);
    bestMid = mid;
    if (cmp === 0) {
      exactMatch = true;
      break;
    }
    if (cmp < 0) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  // If month only had 29 days and user picked 30, clamp to closest previous day
  const resolvedDate = new Date(bestMid * dayMs);
  const gYear = resolvedDate.getUTCFullYear();
  const gMonth = resolvedDate.getUTCMonth() + 1;
  const gDay = resolvedDate.getUTCDate();
  const isoDate = `${String(gYear).padStart(4, '0')}-${String(gMonth).padStart(2, '0')}-${String(gDay).padStart(2, '0')}`;
  const weekdayAr = weekdayArFormatter.format(resolvedDate);
  const formattedAr = `${weekdayAr}، ${gregorianArFormatter.format(resolvedDate)}`;

  return {
    year: gYear,
    month: gMonth,
    day: gDay,
    isoDate,
    weekdayAr,
    formattedAr,
    exactMatch,
  };
}
