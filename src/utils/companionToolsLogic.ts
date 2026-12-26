import type {
  DailyWirdLog,
  FastingKind,
  FastingTrackerState,
  FardPrayerKey,
  PrayerLocationConfig,
  QadaPrayersState,
  TasbihItem,
  WasiyyahState,
} from '../types/wird';
import { getDailyCompletionStats, shiftDateString } from './wirdLogic';

export const DEFAULT_PRAYER_LOCATION: PrayerLocationConfig = {
  id: 'cairo',
  nameAr: 'القاهرة، مصر',
  lat: 30.0444,
  lng: 31.2357,
  timeZone: 'Africa/Cairo',
  method: 'egypt',
};

export const PRAYER_CITY_PRESETS: PrayerLocationConfig[] = [
  DEFAULT_PRAYER_LOCATION,
  {
    id: 'alexandria',
    nameAr: 'الإسكندرية، مصر',
    lat: 31.2001,
    lng: 29.9187,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  {
    id: 'mansoura',
    nameAr: 'المنصورة، مصر',
    lat: 31.0409,
    lng: 31.3785,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  {
    id: 'tanta',
    nameAr: 'طنطا، مصر',
    lat: 30.7865,
    lng: 31.0004,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  {
    id: 'assiut',
    nameAr: 'أسيوط، مصر',
    lat: 27.1809,
    lng: 31.1837,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  {
    id: 'aswan',
    nameAr: 'أسوان، مصر',
    lat: 24.0889,
    lng: 32.8998,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  {
    id: 'makkah',
    nameAr: 'مكة المكرمة',
    lat: 21.4225,
    lng: 39.8262,
    timeZone: 'Asia/Riyadh',
    method: 'umm_al_qura',
  },
  {
    id: 'madinah',
    nameAr: 'المدينة المنورة',
    lat: 24.4672,
    lng: 39.6111,
    timeZone: 'Asia/Riyadh',
    method: 'umm_al_qura',
  },
  {
    id: 'riyadh',
    nameAr: 'الرياض، السعودية',
    lat: 24.7136,
    lng: 46.6753,
    timeZone: 'Asia/Riyadh',
    method: 'umm_al_qura',
  },
  {
    id: 'jeddah',
    nameAr: 'جدة، السعودية',
    lat: 21.4858,
    lng: 39.1925,
    timeZone: 'Asia/Riyadh',
    method: 'umm_al_qura',
  },
  {
    id: 'dubai',
    nameAr: 'دبي، الإمارات',
    lat: 25.2048,
    lng: 55.2708,
    timeZone: 'Asia/Dubai',
    method: 'gulf',
  },
  {
    id: 'doha',
    nameAr: 'الدوحة، قطر',
    lat: 25.2854,
    lng: 51.531,
    timeZone: 'Asia/Qatar',
    method: 'umm_al_qura',
  },
  {
    id: 'kuwait',
    nameAr: 'الكويت',
    lat: 29.3759,
    lng: 47.9774,
    timeZone: 'Asia/Kuwait',
    method: 'mwl',
  },
  {
    id: 'amman',
    nameAr: 'عمّان، الأردن',
    lat: 31.9539,
    lng: 35.9106,
    timeZone: 'Asia/Amman',
    method: 'mwl',
  },
  {
    id: 'jerusalem',
    nameAr: 'القدس الشريف',
    lat: 31.7683,
    lng: 35.2137,
    timeZone: 'Asia/Jerusalem',
    method: 'mwl',
  },
  {
    id: 'casablanca',
    nameAr: 'الدار البيضاء، المغرب',
    lat: 33.5731,
    lng: -7.5898,
    timeZone: 'Africa/Casablanca',
    method: 'mwl',
  },
  {
    id: 'istanbul',
    nameAr: 'إسطنبول، تركيا',
    lat: 41.0082,
    lng: 28.9784,
    timeZone: 'Europe/Istanbul',
    method: 'mwl',
  },
];

export const DEFAULT_TASBIH_ITEMS: TasbihItem[] = [
  {
    id: 'subhanallah',
    title: 'سبحان الله',
    text: 'سُبْحَانَ اللَّهِ',
    virtue: 'تُكتب له ألف حسنة أو يُحط عنه ألف خطيئة لمن قالها مئة مرة، وثلاثاً وثلاثين دبر كل صلاة.',
    target: 33,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'alhamdulillah',
    title: 'الحمد لله',
    text: 'الْحَمْدُ لِلَّهِ',
    virtue: 'الحمد لله تملأ الميزان، وتستجلب زيادة النعم والرضا.',
    target: 33,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'allahuakbar',
    title: 'الله أكبر',
    text: 'اللَّهُ أَكْبَرُ',
    virtue: 'تمام المئة دبر الصلوات المكتوبات، وفيها تعظيم الرب وتصغير هموم الدنيا.',
    target: 34,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'salawat_ibrahim',
    title: 'الصلاة على النبي ﷺ',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    virtue: 'من صلى عليّ واحدة صلى الله عليه بها عشراً، وتُكفى بها الهموم ويُغفر بها الذنب.',
    target: 100,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'hawqalah',
    title: 'الحوقلة (كنز الجنة)',
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    virtue: 'كنز من كنوز الجنة، وباب عظيم لتفويض الأمر والاستعانة بالله عند المشقة.',
    target: 100,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'subhan_wabihamdih',
    title: 'كلمتان حبيبتان للرحمن',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    virtue: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.',
    target: 100,
    count: 0,
    totalAllTime: 0,
  },
  {
    id: 'yunus_dua',
    title: 'تسبيح ذي النون',
    text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    virtue: 'لم يدعُ بها رجل مسلم في شيء قط إلا استجاب الله له.',
    target: 33,
    count: 0,
    totalAllTime: 0,
  },
];

export const DEFAULT_FASTING_TRACKER: FastingTrackerState = {
  fastedDates: {},
  ramadanQadaTotal: 0,
  ramadanQadaCompleted: 0,
  shawwalCompleted: 0,
};

export const DEFAULT_QADA_PRAYERS: QadaPrayersState = {
  remaining: {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  completedTotal: 0,
  dailyPacePerFard: 1,
};

export const DEFAULT_WASIYYAH_STATE: WasiyyahState = {
  personalMessage: '',
  items: [],
  updatedAt: new Date(0).toISOString(),
};

export const FASTING_KIND_META: Record<
  FastingKind,
  { label: string; shortLabel: string }
> = {
  monday_thursday: { label: 'صيام الاثنين والخميس', shortLabel: 'اثنين/خميس' },
  white_days: { label: 'الأيام البيض (١٣-١٥)', shortLabel: 'الأيام البيض' },
  ramadan_qada: { label: 'قضاء يوم من رمضان', shortLabel: 'قضاء رمضان' },
  shawwal: { label: 'الست من شوال', shortLabel: 'ست شوال' },
  arafah_ashura: { label: 'موسم مبارك (عرفة/عاشوراء)', shortLabel: 'موسم فاضل' },
  voluntary: { label: 'صيام تطوع عام', shortLabel: 'تطوع' },
};

export interface FastingSummary {
  totalFastedDays: number;
  thisMonthDays: number;
  qadaRemaining: number;
  qadaPct: number;
  shawwalCompleted: number;
}

export function computeFastingSummary(
  state: FastingTrackerState,
  todayCairo: string
): FastingSummary {
  const monthPrefix = todayCairo.slice(0, 7);
  const dates = Object.keys(state.fastedDates);
  const totalFastedDays = dates.length;
  const thisMonthDays = dates.filter((d) => d.startsWith(monthPrefix)).length;
  const qadaTotal = Math.max(0, state.ramadanQadaTotal);
  const qadaDone = Math.max(0, Math.min(qadaTotal, state.ramadanQadaCompleted));
  const qadaRemaining = Math.max(0, qadaTotal - qadaDone);
  const qadaPct = qadaTotal > 0 ? Math.round((qadaDone / qadaTotal) * 100) : 100;

  return {
    totalFastedDays,
    thisMonthDays,
    qadaRemaining,
    qadaPct,
    shawwalCompleted: Math.max(0, Math.min(6, state.shawwalCompleted)),
  };
}

export interface QadaSummary {
  totalRemaining: number;
  completedTotal: number;
  estimatedDaysToFinish: number;
  progressPct: number;
}

export function computeQadaSummary(state: QadaPrayersState): QadaSummary {
  const keys: FardPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const totalRemaining = keys.reduce(
    (sum, k) => sum + Math.max(0, Math.floor(state.remaining[k] || 0)),
    0
  );
  const completedTotal = Math.max(0, Math.floor(state.completedTotal || 0));
  const pacePrayersPerDay = Math.max(1, (state.dailyPacePerFard || 1) * 5);
  const estimatedDaysToFinish =
    totalRemaining > 0 ? Math.ceil(totalRemaining / pacePrayersPerDay) : 0;
  const denom = totalRemaining + completedTotal;
  const progressPct = denom > 0 ? Math.round((completedTotal / denom) * 100) : 0;

  return {
    totalRemaining,
    completedTotal,
    estimatedDaysToFinish,
    progressPct,
  };
}

export interface HarvestPeriodStats {
  period: 'week' | 'month';
  daysCount: number;
  activeDays: number;
  completeDays: number;
  totalPrayers: number;
  totalSunnah: number;
  totalTahlil: number;
  totalIstighfar: number;
  totalAdhkar: number;
  sadaqahDays: number;
  muhasabahDays: number;
  prevPrayers: number;
  prevIstighfar: number;
  prevTahlil: number;
  bestDay: {
    date: string;
    percentage: number;
    prayers: number;
    istighfar: number;
  } | null;
}

function aggregateWindow(
  logsMap: Record<string, DailyWirdLog>,
  endDateCairo: string,
  days: number
) {
  let activeDays = 0;
  let completeDays = 0;
  let totalPrayers = 0;
  let totalSunnah = 0;
  let totalTahlil = 0;
  let totalIstighfar = 0;
  let totalAdhkar = 0;
  let sadaqahDays = 0;
  let muhasabahDays = 0;
  let bestDay: HarvestPeriodStats['bestDay'] = null;
  let bestScore = -1;

  for (let offset = -(days - 1); offset <= 0; offset += 1) {
    const dateKey = shiftDateString(endDateCairo, offset);
    const log = logsMap[dateKey];
    if (!log) continue;

    const stats = getDailyCompletionStats(log);
    const prayers = Object.values(log.prayers_done ?? {}).filter(Boolean).length;
    const sunnah = Object.values(log.sunnah_done ?? {}).filter(Boolean).length;
    const tahlil = (log.morning_tahlil_count || 0) + (log.evening_tahlil_count || 0);
    const istighfar = log.istighfar_count || 0;
    const adhkar = Object.values(log.adhkar_counts ?? {}).reduce(
      (s, v) => s + (Number(v) || 0),
      0
    );
    const hasSadaqah = Object.values(log.sadaqah_done ?? {}).some(Boolean);
    const hasMuhasabah = Object.values(log.muhasabah_done ?? {}).some(Boolean);

    if (
      stats.hasAnyProgress ||
      prayers > 0 ||
      adhkar > 0 ||
      hasSadaqah ||
      hasMuhasabah
    ) {
      activeDays += 1;
    }
    if (stats.isFullyComplete) completeDays += 1;
    totalPrayers += prayers;
    totalSunnah += sunnah;
    totalTahlil += tahlil;
    totalIstighfar += istighfar;
    totalAdhkar += adhkar;
    if (hasSadaqah) sadaqahDays += 1;
    if (hasMuhasabah) muhasabahDays += 1;

    const dayScore =
      stats.percentage * 10 + prayers * 40 + Math.min(200, istighfar / 5);
    if (dayScore > bestScore && dayScore > 0) {
      bestScore = dayScore;
      bestDay = {
        date: dateKey,
        percentage: stats.percentage,
        prayers,
        istighfar,
      };
    }
  }

  return {
    activeDays,
    completeDays,
    totalPrayers,
    totalSunnah,
    totalTahlil,
    totalIstighfar,
    totalAdhkar,
    sadaqahDays,
    muhasabahDays,
    bestDay,
  };
}

/**
 * Computes Weekly (7-day) or Monthly (30-day) Harvest summary with comparison
 * against the immediately preceding window.
 */
export function computeHarvestReport(
  logsMap: Record<string, DailyWirdLog>,
  todayCairo: string,
  period: 'week' | 'month'
): HarvestPeriodStats {
  const daysCount = period === 'week' ? 7 : 30;
  const current = aggregateWindow(logsMap, todayCairo, daysCount);
  const prevEnd = shiftDateString(todayCairo, -daysCount);
  const prev = aggregateWindow(logsMap, prevEnd, daysCount);

  return {
    period,
    daysCount,
    activeDays: current.activeDays,
    completeDays: current.completeDays,
    totalPrayers: current.totalPrayers,
    totalSunnah: current.totalSunnah,
    totalTahlil: current.totalTahlil,
    totalIstighfar: current.totalIstighfar,
    totalAdhkar: current.totalAdhkar,
    sadaqahDays: current.sadaqahDays,
    muhasabahDays: current.muhasabahDays,
    prevPrayers: prev.totalPrayers,
    prevIstighfar: prev.totalIstighfar,
    prevTahlil: prev.totalTahlil,
    bestDay: current.bestDay,
  };
}

/**
 * Deterministic salted hash for the optional offline Privacy PIN (4-6 digits).
 * Keeps raw PIN out of plain localStorage inspection while working 100% offline.
 */
export function hashPrivacyPin(pin: string): string {
  const clean = pin.trim();
  const salted = `wird-ali-sanctuary-v1::${clean}::${clean.length * 37}`;
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i += 1) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined =
    (h2 >>> 0).toString(16).padStart(8, '0') +
    (h1 >>> 0).toString(16).padStart(8, '0');
  return `pinv1_${combined}`;
}

export function verifyPrivacyPin(pin: string, storedHash: string | null | undefined): boolean {
  if (!storedHash) return true;
  return hashPrivacyPin(pin) === storedHash;
}

/**
 * Returns true if the user has logged meaningful progress and has not exported
 * a backup for `thresholdDays` (default 14 days).
 */
export function isBackupReminderDue(
  lastBackupAt: string | null,
  activeLoggedDays: number,
  nowMs: number = Date.now(),
  thresholdDays = 14
): { due: boolean; daysSinceBackup: number | null } {
  if (activeLoggedDays < 3) {
    return { due: false, daysSinceBackup: null };
  }
  if (!lastBackupAt) {
    return { due: true, daysSinceBackup: null };
  }
  const parsed = Date.parse(lastBackupAt);
  if (!Number.isFinite(parsed)) {
    return { due: true, daysSinceBackup: null };
  }
  const days = Math.floor((nowMs - parsed) / (1000 * 60 * 60 * 24));
  return {
    due: days >= thresholdDays,
    daysSinceBackup: Math.max(0, days),
  };
}
