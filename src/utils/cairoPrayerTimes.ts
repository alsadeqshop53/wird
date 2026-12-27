import type {
  CairoPrayerSchedule,
  PrayerCalculationMethod,
  PrayerLocationConfig,
  PrayerNameKey,
  PrayerTimeEntry,
} from '../types/wird';
import { DEFAULT_PRAYER_LOCATION } from './companionToolsLogic';
import { CAIRO_TIMEZONE } from './wirdLogic';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function dsin(d: number): number {
  return Math.sin(d * DEG_TO_RAD);
}
function dcos(d: number): number {
  return Math.cos(d * DEG_TO_RAD);
}
function dtan(d: number): number {
  return Math.tan(d * DEG_TO_RAD);
}
function darcsin(x: number): number {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}
function darccos(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}
function darctan2(y: number, x: number): number {
  return Math.atan2(y, x) * RAD_TO_DEG;
}
function darccot(x: number): number {
  return Math.atan(1 / x) * RAD_TO_DEG;
}
function fixAngle(a: number): number {
  return a - 360 * Math.floor(a / 360);
}
function fixHour(h: number): number {
  return h - 24 * Math.floor(h / 24);
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    B -
    1524.5
  );
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqt };
}

function getMethodParams(method: PrayerCalculationMethod): {
  fajrAngle: number;
  ishaAngle?: number;
  ishaFixedMinutes?: number;
} {
  switch (method) {
    case 'umm_al_qura':
      return { fajrAngle: 18.5, ishaFixedMinutes: 90 };
    case 'gulf':
      return { fajrAngle: 19.5, ishaFixedMinutes: 90 };
    case 'mwl':
      return { fajrAngle: 18, ishaAngle: 17 };
    case 'egypt':
    default:
      return { fajrAngle: 19.5, ishaAngle: 17.5 };
  }
}

export function getTimeZoneDateString(
  timeZone: string,
  date: Date = new Date()
): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: CAIRO_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }
}

/**
 * Dynamically resolves any IANA timezone UTC offset in hours (handles DST cleanly).
 */
export function getTimeZoneUtcOffsetHours(
  timeZone: string,
  date: Date = new Date()
): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const tzName = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+2';
    if (tzName === 'GMT' || tzName === 'UTC') return 0;
    const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(tzName);
    if (match) {
      const sign = match[1] === '-' ? -1 : 1;
      const hrs = Number.parseInt(match[2], 10);
      const mins = match[3] ? Number.parseInt(match[3], 10) : 0;
      return sign * (hrs + mins / 60);
    }
  } catch {
    // Fallback below
  }
  return 2;
}

export function getCairoUtcOffsetHours(date: Date = new Date()): number {
  return getTimeZoneUtcOffsetHours(CAIRO_TIMEZONE, date);
}

function formatArabicTime12(totalMinutes: number): {
  formatted24: string;
  formatted12Ar: string;
} {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const formatted24 = `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const numFmt = new Intl.NumberFormat('ar-EG', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const hrFmt = new Intl.NumberFormat('ar-EG', { useGrouping: false });
  return {
    formatted24,
    formatted12Ar: `${hrFmt.format(h12)}:${numFmt.format(m)} ${period}`,
  };
}

/**
 * Computes daily prayer times for any city or GPS coordinate 100% offline.
 */
export function calculatePrayerTimesForLocation(
  location: PrayerLocationConfig = DEFAULT_PRAYER_LOCATION,
  date: Date = new Date(),
  offsetMinutes = 0
): CairoPrayerSchedule {
  const lat = Number.isFinite(location.lat) ? location.lat : DEFAULT_PRAYER_LOCATION.lat;
  const lng = Number.isFinite(location.lng) ? location.lng : DEFAULT_PRAYER_LOCATION.lng;
  const tz = location.timeZone || CAIRO_TIMEZONE;
  const params = getMethodParams(location.method);
  const safeOffset = Number.isFinite(offsetMinutes)
    ? Math.max(-15, Math.min(15, Math.round(offsetMinutes)))
    : 0;

  const localDate = getTimeZoneDateString(tz, date);
  const [year, month, day] = localDate.split('-').map(Number);
  const tzOffset = getTimeZoneUtcOffsetHours(tz, date);
  const jd = julianDate(year, month, day) - lng / (15 * 24);

  const computeSunAngleTime = (angle: number, t: number, ccw: boolean): number => {
    const { decl, eqt } = sunPosition(jd + t);
    const noon = fixHour(12 - eqt);
    const cosH = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
    const hourAngle = darccos(cosH) / 15;
    return noon + (ccw ? -hourAngle : hourAngle);
  };

  const computeMidDay = (t: number): number => {
    const { eqt } = sunPosition(jd + t);
    return fixHour(12 - eqt);
  };

  const computeAsr = (factor: number, t: number): number => {
    const { decl } = sunPosition(jd + t);
    const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
    return computeSunAngleTime(angle, t, false);
  };

  let fajr = 5 / 24;
  let sunrise = 6 / 24;
  let dhuhr = 12 / 24;
  let asr = 15 / 24;
  let maghrib = 18 / 24;
  let isha = 19 / 24;

  for (let i = 0; i < 2; i += 1) {
    fajr = computeSunAngleTime(params.fajrAngle, fajr, true) / 24;
    sunrise = computeSunAngleTime(0.833, sunrise, true) / 24;
    dhuhr = computeMidDay(dhuhr) / 24;
    asr = computeAsr(1, asr) / 24;
    maghrib = computeSunAngleTime(0.833, maghrib, false) / 24;
    if (params.ishaAngle !== undefined) {
      isha = computeSunAngleTime(params.ishaAngle, isha, false) / 24;
    }
  }

  const adjustToLocalMinutes = (dayFraction: number): number => {
    const hours = dayFraction * 24 + tzOffset - lng / 15;
    return Math.round(fixHour(hours) * 60);
  };

  const wrapMinutes = (mins: number): number => ((mins % 1440) + 1440) % 1440;

  const maghribMins = wrapMinutes(adjustToLocalMinutes(maghrib) + safeOffset);
  const ishaMins =
    params.ishaFixedMinutes !== undefined
      ? wrapMinutes(maghribMins + params.ishaFixedMinutes)
      : wrapMinutes(adjustToLocalMinutes(isha) + safeOffset);

  const rawEntries: Array<{ key: PrayerNameKey; nameAr: string; mins: number }> = [
    { key: 'fajr', nameAr: 'الفجر', mins: wrapMinutes(adjustToLocalMinutes(fajr) + safeOffset) },
    { key: 'sunrise', nameAr: 'الشروق', mins: wrapMinutes(adjustToLocalMinutes(sunrise) + safeOffset) },
    { key: 'dhuhr', nameAr: 'الظهر', mins: wrapMinutes(adjustToLocalMinutes(dhuhr) + 1 + safeOffset) },
    { key: 'asr', nameAr: 'العصر', mins: wrapMinutes(adjustToLocalMinutes(asr) + safeOffset) },
    { key: 'maghrib', nameAr: 'المغرب', mins: maghribMins },
    { key: 'isha', nameAr: 'العشاء', mins: ishaMins },
  ];

  const prayers: PrayerTimeEntry[] = rawEntries.map((item) => {
    const { formatted24, formatted12Ar } = formatArabicTime12(item.mins);
    return {
      key: item.key,
      nameAr: item.nameAr,
      minutesFromMidnight: item.mins,
      formatted24,
      formatted12Ar,
    };
  });

  return { cairoDate: localDate, prayers };
}

/**
 * Computes daily prayer times for Cairo (Egyptian General Authority of Survey)
 * completely offline and deterministically.
 */
export function calculateCairoPrayerTimes(
  date: Date = new Date()
): CairoPrayerSchedule {
  return calculatePrayerTimesForLocation(DEFAULT_PRAYER_LOCATION, date);
}

export interface NextPrayerCountdown {
  nextPrayer: PrayerTimeEntry;
  remainingSeconds: number;
  formattedCountdown: string;
}

/**
 * Returns the upcoming prayer and live remaining countdown HH:MM:SS for any timezone.
 */
export function getNextPrayerForLocation(
  schedule: CairoPrayerSchedule,
  timeZone: string = CAIRO_TIMEZONE,
  now: Date = new Date()
): NextPrayerCountdown {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
  } catch {
    parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: CAIRO_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
  }

  const h = Number.parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10) % 24;
  const m = Number.parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10) % 60;
  const s = Number.parseInt(parts.find((p) => p.type === 'second')?.value ?? '0', 10) % 60;
  const nowTotalSeconds = h * 3600 + m * 60 + s;

  const upcoming = schedule.prayers.find(
    (p) => p.minutesFromMidnight * 60 > nowTotalSeconds
  );

  let nextPrayer: PrayerTimeEntry;
  let remainingSeconds: number;

  if (upcoming) {
    nextPrayer = upcoming;
    remainingSeconds = upcoming.minutesFromMidnight * 60 - nowTotalSeconds;
  } else {
    nextPrayer = schedule.prayers[0];
    remainingSeconds =
      24 * 3600 - nowTotalSeconds + nextPrayer.minutesFromMidnight * 60;
  }

  const hrs = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const formattedCountdown = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;

  return {
    nextPrayer,
    remainingSeconds,
    formattedCountdown,
  };
}

/**
 * Returns the upcoming Cairo prayer and live remaining countdown HH:MM:SS.
 */
export function getNextCairoPrayer(
  schedule: CairoPrayerSchedule,
  now: Date = new Date(),
  /** منطقة الجدول الزمنية — توقيت الجهاز افتراضيًا، والاختبارات تثبّت القاهرة صراحة */
  timeZone: string = CAIRO_TIMEZONE
): NextPrayerCountdown {
  return getNextPrayerForLocation(schedule, timeZone, now);
}

export interface SpiritualTimeWindows {
  duhaStart12Ar: string;
  lastThirdStart12Ar: string;
  midnight12Ar: string;
}

/**
 * Computes Sharia Duha start (~15 min after Sunrise), Islamic Midnight,
 * and the Blessed Last Third of the Night (Maghrib -> next Fajr).
 */
export function calculateSpiritualTimeWindows(
  schedule: CairoPrayerSchedule
): SpiritualTimeWindows {
  const fajr = schedule.prayers.find((p) => p.key === 'fajr')?.minutesFromMidnight ?? 300;
  const sunrise =
    schedule.prayers.find((p) => p.key === 'sunrise')?.minutesFromMidnight ?? 380;
  const maghrib =
    schedule.prayers.find((p) => p.key === 'maghrib')?.minutesFromMidnight ?? 1080;

  const nightDurationMins = (fajr + 1440 - maghrib) % 1440;
  const midnightMins = (maghrib + Math.round(nightDurationMins / 2)) % 1440;
  const lastThirdMins =
    (maghrib + Math.round((nightDurationMins * 2) / 3)) % 1440;
  const duhaStartMins = (sunrise + 15) % 1440;

  return {
    duhaStart12Ar: formatArabicTime12(duhaStartMins).formatted12Ar,
    midnight12Ar: formatArabicTime12(midnightMins).formatted12Ar,
    lastThirdStart12Ar: formatArabicTime12(lastThirdMins).formatted12Ar,
  };
}
