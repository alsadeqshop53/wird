import type { KhatmahProgress } from '../types/wird';
import { CAIRO_TIMEZONE } from './wirdLogic';

export const KAABA_LAT = 21.422487;
export const KAABA_LNG = 39.826206;
export const CAIRO_DEFAULT_COORDS = { lat: 30.0444, lng: 31.2357 };

export const TOTAL_MUSHAF_PAGES = 604;
export const NISAB_GOLD_GRAMS = 85;
export const ZAKAT_RATE = 0.025;

/**
 * Calculates the exact great-circle initial bearing (0..360° clockwise from True North)
 * from any coordinate (lat, lng) to the Holy Kaaba in Makkah.
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const deltaLambda = toRad(KAABA_LNG - lng);

  const y = Math.sin(deltaLambda);
  const x =
    Math.cos(phi1) * Math.tan(phi2) -
    Math.sin(phi1) * Math.cos(deltaLambda);

  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  return Number(bearing.toFixed(1));
}

export function getArabicCardinalDirection(degrees: number): string {
  const d = ((degrees % 360) + 360) % 360;
  if (d >= 337.5 || d < 22.5) return 'الشمال';
  if (d < 67.5) return 'الشمال الشرقي';
  if (d < 112.5) return 'الشرق';
  if (d < 157.5) return 'الجنوب الشرقي';
  if (d < 202.5) return 'الجنوب';
  if (d < 247.5) return 'الجنوب الغربي';
  if (d < 292.5) return 'الغرب';
  return 'الشمال الغربي';
}

export interface ZakatInput {
  cashSavings: number;
  goldGrams24k: number;
  goldPricePerGram: number;
  investmentsAndReceivables: number;
  immediateDebts: number;
}

export interface ZakatResult {
  goldValue: number;
  grossZakatableWealth: number;
  netZakatableWealth: number;
  nisabThreshold: number;
  isZakatDue: boolean;
  zakatDueAmount: number;
}

/**
 * Computes exact Sharia Zakat (2.5%) against the 85g 24K gold Nisab threshold.
 */
export function calculateZakat(input: ZakatInput): ZakatResult {
  const safeNum = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

  const cash = safeNum(input.cashSavings);
  const goldGrams = safeNum(input.goldGrams24k);
  const goldPrice = safeNum(input.goldPricePerGram);
  const investments = safeNum(input.investmentsAndReceivables);
  const debts = safeNum(input.immediateDebts);

  const goldValue = goldGrams * goldPrice;
  const grossZakatableWealth = cash + goldValue + investments;
  const netZakatableWealth = Math.max(0, grossZakatableWealth - debts);
  const nisabThreshold = NISAB_GOLD_GRAMS * goldPrice;

  const isZakatDue = nisabThreshold > 0 && netZakatableWealth >= nisabThreshold;
  const zakatDueAmount = isZakatDue
    ? Math.round(netZakatableWealth * ZAKAT_RATE * 100) / 100
    : 0;

  return {
    goldValue,
    grossZakatableWealth,
    netZakatableWealth,
    nisabThreshold,
    isZakatDue,
    zakatDueAmount,
  };
}

export const DEFAULT_KHATMAH_PROGRESS: KhatmahProgress = {
  currentPage: 1,
  dailyGoalPages: 4,
  completedKhatmahs: 0,
  lastUpdatedAt: new Date(0).toISOString(),
};

export interface KhatmahStats {
  currentPage: number;
  currentJuz: number;
  percentage: number;
  remainingPages: number;
  estimatedDaysLeft: number;
}

export function getKhatmahStats(progress: KhatmahProgress): KhatmahStats {
  const clampedPage = Math.min(
    TOTAL_MUSHAF_PAGES,
    Math.max(1, Math.floor(progress.currentPage || 1))
  );
  const goal = Math.max(1, Math.floor(progress.dailyGoalPages || 4));
  const currentJuz = Math.min(30, Math.max(1, Math.ceil(clampedPage / 20.134)));
  const percentage = Math.min(
    100,
    Math.round((clampedPage / TOTAL_MUSHAF_PAGES) * 100)
  );
  const remainingPages = Math.max(0, TOTAL_MUSHAF_PAGES - clampedPage);
  const estimatedDaysLeft = Math.ceil(remainingPages / goal);

  return {
    currentPage: clampedPage,
    currentJuz,
    percentage,
    remainingPages,
    estimatedDaysLeft,
  };
}

export interface HijriFastingContext {
  hijriDay: number;
  hijriMonthName: string;
  weekdayEn: string;
  isWhiteDay: boolean;
  isMondayOrThursday: boolean;
  isFriday: boolean;
  daysUntilWhiteDays: number;
  recommendationAr: string;
}

/**
 * Resolves Cairo Hijri day & voluntary fasting / Friday sunnah recommendations offline.
 */
export function getHijriFastingContext(date: Date = new Date()): HijriFastingContext {
  let hijriDay = 1;
  let hijriMonthName = '';

  try {
    const dayStr = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      timeZone: CAIRO_TIMEZONE,
      day: 'numeric',
    }).format(date);
    const parsedDay = Number.parseInt(dayStr.replace(/\D/g, ''), 10);
    if (Number.isFinite(parsedDay) && parsedDay >= 1 && parsedDay <= 30) {
      hijriDay = parsedDay;
    }

    hijriMonthName = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      timeZone: CAIRO_TIMEZONE,
      month: 'long',
    }).format(date);
  } catch {
    hijriDay = 1;
    hijriMonthName = 'الهجري';
  }

  const weekdayEn = new Intl.DateTimeFormat('en-US', {
    timeZone: CAIRO_TIMEZONE,
    weekday: 'short',
  }).format(date);

  const isWhiteDay = hijriDay >= 13 && hijriDay <= 15;
  const isMondayOrThursday = weekdayEn === 'Mon' || weekdayEn === 'Thu';
  const isFriday = weekdayEn === 'Fri';

  let daysUntilWhiteDays = 0;
  if (hijriDay < 13) {
    daysUntilWhiteDays = 13 - hijriDay;
  } else if (hijriDay > 15) {
    daysUntilWhiteDays = 30 - hijriDay + 13;
  }

  let recommendationAr = 'تُسنّ صيام أيام الإثنين والخميس والأيام البيض (١٣، ١٤، ١٥ من كل شهر هجري).';
  if (isWhiteDay) {
    recommendationAr =
      'اليوم من الأيام البيض المباركة — صيامها يعدل صيام الدهر كله بإذن الله.';
  } else if (isMondayOrThursday) {
    recommendationAr =
      'اليوم تُعرض فيه الأعمال على الله — يُستحب صيامه تطوعاً لمن استطاع.';
  } else if (isFriday) {
    recommendationAr =
      'يوم الجمعة المبارك — أكثر من الصلاة على النبي ﷺ واقرأ سورة الكهف وتحرّ ساعة الاستجابة قبل المغرب.';
  }

  return {
    hijriDay,
    hijriMonthName,
    weekdayEn,
    isWhiteDay,
    isMondayOrThursday,
    isFriday,
    daysUntilWhiteDays,
    recommendationAr,
  };
}

/**
 * Deterministically picks a daily Name of Allah index (0..98) for the given Cairo YYYY-MM-DD date.
 */
export function getDailyNameIndex(cairoDate: string, total = 99): number {
  const parts = cairoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return 0;
  const daySeed = parts[0] * 372 + parts[1] * 31 + parts[2];
  return ((daySeed % total) + total) % total;
}

/**
 * Strips Arabic diacritics/tashkeel and unifies hamza/alef variants so plain Arabic queries
 * match vocalized Quranic, Hadith, and Knowledge Academy texts accurately.
 */
export function normalizeArabicForSearch(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim()
    .toLowerCase();
}

/**
 * Masks words in a Quranic verse for interactive memorization testing.
 * - 'partial': keeps the first word and every 3rd word visible, hiding others as blanks
 * - 'full': keeps only the first word as a prompt and masks the rest of the verse
 */
export function maskVerseForMemorization(
  verseText: string,
  level: 'partial' | 'full'
): string {
  const words = verseText.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return level === 'full' ? '•••••' : verseText;
  }

  return words
    .map((word, idx) => {
      if (idx === 0) return word;
      if (level === 'full') return '••••';
      // Partial: hide ~60% of words while keeping rhythm anchors
      return idx % 3 === 0 ? word : '••••';
    })
    .join(' ');
}

export interface HijriDateNumericParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthNameAr: string;
}

const HIJRI_MONTH_NAMES_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export function getCairoHijriParts(date: Date = new Date()): HijriDateNumericParts {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      timeZone: CAIRO_TIMEZONE,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);

    const year = Number.parseInt(
      (parts.find((p) => p.type === 'year')?.value ?? '1448').replace(/\D/g, ''),
      10
    );
    const month = Number.parseInt(
      (parts.find((p) => p.type === 'month')?.value ?? '1').replace(/\D/g, ''),
      10
    );
    const day = Number.parseInt(
      (parts.find((p) => p.type === 'day')?.value ?? '1').replace(/\D/g, ''),
      10
    );

    const safeMonth = Math.min(12, Math.max(1, Number.isFinite(month) ? month : 1));
    const safeDay = Math.min(30, Math.max(1, Number.isFinite(day) ? day : 1));
    const safeYear = Number.isFinite(year) && year > 1300 ? year : 1448;

    return {
      year: safeYear,
      month: safeMonth,
      day: safeDay,
      monthNameAr: HIJRI_MONTH_NAMES_AR[safeMonth - 1] ?? 'الهجري',
    };
  } catch {
    return { year: 1448, month: 1, day: 1, monthNameAr: 'محرم' };
  }
}

export interface HijriCalendarCell {
  hijriDay: number;
  gregorianLabel: string;
  weekdayIndex: number; // 0 = Sat .. 6 = Fri (Arabic week)
  isToday: boolean;
  isWhiteDay: boolean;
  isMondayOrThursday: boolean;
  isFriday: boolean;
}

export interface HijriMonthCalendarData {
  hijriYear: number;
  hijriMonth: number;
  hijriMonthNameAr: string;
  todayHijriDay: number;
  days: HijriCalendarCell[];
}

const WEEKDAY_TO_ARABIC_COL: Record<string, number> = {
  Sat: 0,
  Sun: 1,
  Mon: 2,
  Tue: 3,
  Wed: 4,
  Thu: 5,
  Fri: 6,
};

/**
 * Generates the complete current Hijri month calendar grid (in Africa/Cairo timezone)
 * marking today, White Days (13–15), Mondays/Thursdays, and Fridays.
 */
export function getHijriMonthCalendar(
  referenceDate: Date = new Date()
): HijriMonthCalendarData {
  const current = getCairoHijriParts(referenceDate);
  const msPerDay = 86_400_000;
  // Walk backwards to find Hijri day 1 of the current month
  const approxStart = new Date(referenceDate.getTime() - (current.day - 1) * msPerDay);
  const days: HijriCalendarCell[] = [];

  // Scan window from approxStart - 2 days up to +32 days and collect all days matching current.month
  const seenDays = new Set<number>();
  for (let offset = -2; offset <= 32; offset += 1) {
    const dt = new Date(approxStart.getTime() + offset * msPerDay);
    const p = getCairoHijriParts(dt);
    if (p.month !== current.month || p.year !== current.year) continue;
    if (seenDays.has(p.day)) continue;
    seenDays.add(p.day);

    const wd = new Intl.DateTimeFormat('en-US', {
      timeZone: CAIRO_TIMEZONE,
      weekday: 'short',
    }).format(dt);
    const greg = new Intl.DateTimeFormat('ar-EG', {
      timeZone: CAIRO_TIMEZONE,
      day: 'numeric',
      month: 'short',
    }).format(dt);

    days.push({
      hijriDay: p.day,
      gregorianLabel: greg,
      weekdayIndex: WEEKDAY_TO_ARABIC_COL[wd] ?? 0,
      isToday: p.day === current.day,
      isWhiteDay: p.day >= 13 && p.day <= 15,
      isMondayOrThursday: wd === 'Mon' || wd === 'Thu',
      isFriday: wd === 'Fri',
    });
  }

  days.sort((a, b) => a.hijriDay - b.hijriDay);

  return {
    hijriYear: current.year,
    hijriMonth: current.month,
    hijriMonthNameAr: current.monthNameAr,
    todayHijriDay: current.day,
    days,
  };
}

export interface IslamicOccasionItem {
  id: string;
  nameAr: string;
  hijriMonth: number;
  hijriDay: number;
  hijriLabel: string;
  virtueAr: string;
  daysRemaining: number;
  isToday: boolean;
}

const ISLAMIC_OCCASIONS_CATALOG: Array<{
  id: string;
  nameAr: string;
  hijriMonth: number;
  hijriDay: number;
  hijriLabel: string;
  virtueAr: string;
}> = [
  {
    id: 'ashura',
    nameAr: 'يوم عاشوراء',
    hijriMonth: 1,
    hijriDay: 10,
    hijriLabel: '١٠ محرم',
    virtueAr: 'صيامه يُكفّر السنة التي قبله (ويُسن صيام التاسع معه).',
  },
  {
    id: 'shaban-mid',
    nameAr: 'ليلة النصف من شعبان',
    hijriMonth: 8,
    hijriDay: 15,
    hijriLabel: '١٥ شعبان',
    virtueAr: 'شهر تُرفع فيه الأعمال؛ يُستحب الإكثار من الصيام وسلامة الصدر.',
  },
  {
    id: 'ramadan',
    nameAr: 'بداية شهر رمضان المبارك',
    hijriMonth: 9,
    hijriDay: 1,
    hijriLabel: '١ رمضان',
    virtueAr: 'شهر القرآن والصيام والقيام والعتق من النار.',
  },
  {
    id: 'last-ten',
    nameAr: 'العشر الأواخر وليلة القدر',
    hijriMonth: 9,
    hijriDay: 21,
    hijriLabel: '٢١ رمضان',
    virtueAr: 'ليلة القدر خير من ألف شهر؛ تحرّها بالدعاء والقيام والصدقة.',
  },
  {
    id: 'eid-fitr',
    nameAr: 'عيد الفطر المبارك',
    hijriMonth: 10,
    hijriDay: 1,
    hijriLabel: '١ شوال',
    virtueAr: 'يوم الجائزة والفرح وصلة الرحم، ويليه صيام الست من شوال.',
  },
  {
    id: 'dhul-hijjah-10',
    nameAr: 'عشر ذي الحجة المباركة',
    hijriMonth: 12,
    hijriDay: 1,
    hijriLabel: '١ ذو الحجة',
    virtueAr: 'أحب الأيام إلى الله العمل الصالح فيها؛ أكثر من التكبير والذكر.',
  },
  {
    id: 'arafah',
    nameAr: 'يوم عرفة',
    hijriMonth: 12,
    hijriDay: 9,
    hijriLabel: '٩ ذو الحجة',
    virtueAr: 'صيامه يُكفّر سنتين: سنة ماضية وسنة مقبلة، وخير الدعاء دعاء يوم عرفة.',
  },
  {
    id: 'eid-adha',
    nameAr: 'عيد الأضحى المبارك',
    hijriMonth: 12,
    hijriDay: 10,
    hijriLabel: '١٠ ذو الحجة',
    virtueAr: 'يوم النحر والأضحية والتكبير المقيد والسرور وصلة الأرحام.',
  },
];

/**
 * Computes approximate days remaining until each major Islamic occasion from Cairo Hijri date,
 * sorted with the nearest upcoming occasion first.
 */
export function getUpcomingIslamicOccasions(
  date: Date = new Date()
): IslamicOccasionItem[] {
  const current = getCairoHijriParts(date);
  const avgMonth = 29.53;
  const hijriYearDays = 354.36;
  const currentDayOfYear = (current.month - 1) * avgMonth + current.day;

  return ISLAMIC_OCCASIONS_CATALOG.map((occ) => {
    const targetDayOfYear = (occ.hijriMonth - 1) * avgMonth + occ.hijriDay;
    const isToday =
      occ.hijriMonth === current.month && occ.hijriDay === current.day;
    let diff = Math.round(targetDayOfYear - currentDayOfYear);
    if (isToday) {
      diff = 0;
    } else if (diff < 0) {
      diff = Math.round(hijriYearDays + (targetDayOfYear - currentDayOfYear));
    }

    return {
      ...occ,
      daysRemaining: Math.max(0, diff),
      isToday,
    };
  }).sort((a, b) => a.daysRemaining - b.daysRemaining);
}

