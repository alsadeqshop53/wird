import type { CairoPrayerSchedule, PrayerLocationConfig } from '../types/wird';
import { convertGregorianToHijri } from './athkariEnhancementsLogic';
import {
  calculatePrayerTimesForLocation,
  getTimeZoneDateString,
} from './cairoPrayerTimes';
import { formatArabicNumber } from './wirdLogic';

export interface MonthlyImsakiyahRow {
  isoDate: string;
  weekdayAr: string;
  gregorianLabel: string;
  hijriDay: number;
  hijriMonthNameAr: string;
  hijriLabel: string;
  isToday: boolean;
  isFriday: boolean;
  isWhiteDay: boolean;
  imsakMinutes: number;
  fajrMinutes: number;
  imsak12Ar: string;
  fajr12Ar: string;
  sunrise12Ar: string;
  dhuhr12Ar: string;
  asr12Ar: string;
  maghrib12Ar: string;
  isha12Ar: string;
}

export interface LiveBlessedWindowStatus {
  isBlessedNow: boolean;
  windowKey:
    | 'last_third'
    | 'friday_asr_maghrib'
    | 'fajr_ishraq'
    | 'duha'
    | 'upcoming_last_third';
  titleAr: string;
  detailAr: string;
  nextWindowLabelAr: string;
}

const WEEKDAY_NAMES_AR = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

const GREGORIAN_SHORT_MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function formatMinutesToArabic12(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m < 10 ? `٠${formatArabicNumber(m)}` : formatArabicNumber(m);
  return `${formatArabicNumber(h12)}:${mm} ${period}`;
}

/**
 * Generates an offline 30-day prayer & fasting Imsakiyah for any configured city/GPS location.
 * Imsak is computed at the standard 10 minutes before Fajr.
 */
export function generateMonthlyImsakiyah(
  location: PrayerLocationConfig,
  startDate: Date = new Date(),
  daysCount = 30,
  offsetMinutes = 0
): MonthlyImsakiyahRow[] {
  const safeDays = Math.max(1, Math.min(60, Math.round(daysCount)));
  const startIso = getTimeZoneDateString(location.timeZone, startDate);
  const [startYear, startMonth, startDay] = startIso.split('-').map(Number);

  const rows: MonthlyImsakiyahRow[] = [];

  for (let i = 0; i < safeDays; i += 1) {
    // Anchor at 12:00 UTC so timezone offsets never skip or duplicate a calendar day
    const dateObj = new Date(Date.UTC(startYear, startMonth - 1, startDay + i, 12, 0, 0));
    const y = dateObj.getUTCFullYear();
    const m = dateObj.getUTCMonth() + 1;
    const d = dateObj.getUTCDate();
    const weekdayIdx = dateObj.getUTCDay();
    const isoDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    const schedule = calculatePrayerTimesForLocation(
      location,
      dateObj,
      offsetMinutes
    );
    const byKey = new Map(schedule.prayers.map((p) => [p.key, p]));

    const fajr = byKey.get('fajr');
    const sunrise = byKey.get('sunrise');
    const dhuhr = byKey.get('dhuhr');
    const asr = byKey.get('asr');
    const maghrib = byKey.get('maghrib');
    const isha = byKey.get('isha');

    const fajrMinutes = fajr?.minutesFromMidnight ?? 300;
    const imsakMinutes = (fajrMinutes - 10 + 1440) % 1440;

    const hijri = convertGregorianToHijri(y, m, d);

    rows.push({
      isoDate,
      weekdayAr: WEEKDAY_NAMES_AR[weekdayIdx] ?? '',
      gregorianLabel: `${formatArabicNumber(d)} ${GREGORIAN_SHORT_MONTHS_AR[m - 1] ?? ''}`,
      hijriDay: hijri.day,
      hijriMonthNameAr: hijri.monthNameAr,
      hijriLabel: `${formatArabicNumber(hijri.day)} ${hijri.monthNameAr}`,
      isToday: i === 0,
      isFriday: weekdayIdx === 5,
      isWhiteDay: hijri.day >= 13 && hijri.day <= 15,
      imsakMinutes,
      fajrMinutes,
      imsak12Ar: formatMinutesToArabic12(imsakMinutes),
      fajr12Ar: fajr?.formatted12Ar ?? formatMinutesToArabic12(fajrMinutes),
      sunrise12Ar: sunrise?.formatted12Ar ?? '—',
      dhuhr12Ar: dhuhr?.formatted12Ar ?? '—',
      asr12Ar: asr?.formatted12Ar ?? '—',
      maghrib12Ar: maghrib?.formatted12Ar ?? '—',
      isha12Ar: isha?.formatted12Ar ?? '—',
    });
  }

  return rows;
}

/**
 * Returns the live local minute of day (0..1439) and whether today is Friday in the city's timezone.
 */
export function getLocalTimeSnapshot(
  timeZone: string,
  now: Date = new Date()
): { nowMinutes: number; isFriday: boolean } {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0') % 60;
    const wk = (parts.find((p) => p.type === 'weekday')?.value ?? '').toLowerCase();
    return {
      nowMinutes: h * 60 + m,
      isFriday: wk.startsWith('fri'),
    };
  } catch {
    return {
      nowMinutes: now.getHours() * 60 + now.getMinutes(),
      isFriday: now.getDay() === 5,
    };
  }
}

/**
 * Evaluates whether NOW is a blessed Dua & worship window (Last Third of Night,
 * Friday last hour before Maghrib, Fajr-to-Ishraq, or Duha) or shows tonight's upcoming blessed window.
 */
export function getLiveBlessedWindowStatus(
  schedule: CairoPrayerSchedule,
  nowMinutes: number,
  isFriday: boolean
): LiveBlessedWindowStatus {
  const byKey = new Map(
    schedule.prayers.map((p) => [p.key, p.minutesFromMidnight])
  );
  const fajr = byKey.get('fajr') ?? 300;
  const sunrise = byKey.get('sunrise') ?? 380;
  const dhuhr = byKey.get('dhuhr') ?? 720;
  const asr = byKey.get('asr') ?? 930;
  const maghrib = byKey.get('maghrib') ?? 1080;

  const nightDuration = (fajr + 1440 - maghrib) % 1440;
  const lastThirdStart = (maghrib + Math.round((nightDuration * 2) / 3)) % 1440;
  const duhaStart = (sunrise + 15) % 1440;
  const duhaEnd = (dhuhr - 10 + 1440) % 1440;

  const isInLastThird =
    lastThirdStart < fajr
      ? nowMinutes >= lastThirdStart && nowMinutes < fajr
      : nowMinutes >= lastThirdStart || nowMinutes < fajr;

  if (isInLastThird) {
    return {
      isBlessedNow: true,
      windowKey: 'last_third',
      titleAr: 'الآن: الثلث الأخير من الليل',
      detailAr: 'وقت النزول الإلهي واستجابة الدعاء والاستغفار بالأسحار.',
      nextWindowLabelAr: `يستمر حتى الفجر (${formatMinutesToArabic12(fajr)})`,
    };
  }

  if (isFriday && nowMinutes >= asr && nowMinutes < maghrib) {
    return {
      isBlessedNow: true,
      windowKey: 'friday_asr_maghrib',
      titleAr: 'الآن: ساعة الإجابة يوم الجمعة',
      detailAr: 'أرجى ساعات إجابة الدعاء بعد العصر حتى غروب الشمس — ألحّ في الدعاء.',
      nextWindowLabelAr: `تستمر حتى المغرب (${formatMinutesToArabic12(maghrib)})`,
    };
  }

  if (nowMinutes >= fajr && nowMinutes < duhaStart) {
    return {
      isBlessedNow: true,
      windowKey: 'fajr_ishraq',
      titleAr: 'الآن: وقت الفجر والإشراق',
      detailAr: 'ذكر الله بعد الفجر حتى الشروق ثم ركعتان بأجر حجة وعمرة تامة.',
      nextWindowLabelAr: `وقت الإشراق: ${formatMinutesToArabic12(duhaStart)}`,
    };
  }

  if (nowMinutes >= duhaStart && nowMinutes < duhaEnd) {
    return {
      isBlessedNow: true,
      windowKey: 'duha',
      titleAr: 'الآن: وقت صلاة الضحى (الأوّابين)',
      detailAr: 'ركعتان تجزئان صدقة عن كل مفصل في جسدك (٣٦٠ مفصلاً).',
      nextWindowLabelAr: `ينتهي قبل الظهر (${formatMinutesToArabic12(duhaEnd)})`,
    };
  }

  return {
    isBlessedNow: false,
    windowKey: 'upcoming_last_third',
    titleAr: 'موعد الإجابة القادم الليلة',
    detailAr: `يبدأ الثلث الأخير من الليل الساعة ${formatMinutesToArabic12(lastThirdStart)} حتى الفجر.`,
    nextWindowLabelAr: `الثلث الأخير: ${formatMinutesToArabic12(lastThirdStart)}`,
  };
}

/**
 * Formats a clean 7-day Imsakiyah summary for copying or WhatsApp sharing.
 */
export function formatWeeklyImsakiyahForShare(
  rows: MonthlyImsakiyahRow[],
  cityNameAr: string
): string {
  const weekRows = rows.slice(0, 7);
  const lines = [
    `🕌 إمساكية ومواقيت الأسبوع — ${cityNameAr}`,
    '',
    ...weekRows.map((r) => {
      const tags = [
        r.isFriday ? 'الجمعة' : '',
        r.isWhiteDay ? 'أيام بيض' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      const suffix = tags ? ` (${tags})` : '';
      return `• ${r.weekdayAr} ${r.hijriLabel}${suffix}: إمساك ${r.imsak12Ar} | فجر ${r.fajr12Ar} | ظهر ${r.dhuhr12Ar} | عصر ${r.asr12Ar} | مغرب ${r.maghrib12Ar} | عشاء ${r.isha12Ar}`;
    }),
    '',
    'من تطبيق «وِرد» — مواقيت دقيقة بدون إنترنت',
  ];
  return lines.join('\n');
}
