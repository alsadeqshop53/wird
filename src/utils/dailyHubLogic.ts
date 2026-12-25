import type {
  CairoPrayerSchedule,
  CustomDailyHabit,
  CustomHabitCategory,
  DailyWirdLog,
  KhatmahProgress,
  RamadanDayEntry,
  SeasonalPlannerState,
} from '../types/wird';
import { formatArabicNumber } from './wirdLogic';

function formatMinutes12Ar(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m < 10 ? `٠${formatArabicNumber(m)}` : formatArabicNumber(m);
  return `${formatArabicNumber(h12)}:${mm} ${period}`;
}

export const DEFAULT_CUSTOM_HABITS: CustomDailyHabit[] = [
  {
    id: 'habit-salawat-100',
    title: 'الصلاة على النبي ﷺ (١٠٠ مرة)',
    category: 'ibadah',
    note: 'كفاية الهم ومغفرة الذنب',
  },
  {
    id: 'habit-parents-kin',
    title: 'برّ الوالدين والسؤال عن الأهل والأرحام',
    category: 'akhlaq',
    note: 'اتصال أو زيارة أو دعاء صادق لهما',
  },
  {
    id: 'habit-tongue-gaze',
    title: 'حفظ اللسان وغضّ البصر عن المحرّمات',
    category: 'discipline',
    note: 'سلامة القلب وصفاء الروح',
  },
  {
    id: 'habit-tadabbur',
    title: 'قراءة وتدبّر صفحة قرآن أو تفسير ميسّر',
    category: 'ilm',
    note: 'أحب الأعمال إلى الله أدومها وإن قلّ',
  },
  {
    id: 'habit-phone-fast',
    title: 'ترك ما لا يعنيني وتقليل إضاعة الوقت',
    category: 'discipline',
    note: 'من حسن إسلام المرء تركه ما لا يعنيه',
  },
];

export const CUSTOM_HABIT_CATEGORY_LABELS: Record<CustomHabitCategory, string> = {
  ibadah: 'عبادة وذكر',
  akhlaq: 'أخلاق وبرّ',
  ilm: 'علم وتدبّر',
  discipline: 'انضباط وترك عادة',
};

export const DEFAULT_SEASONAL_PLANNER: SeasonalPlannerState = {
  ramadanDays: {},
  dhulHijjahDays: {},
};

export interface SpiritualTimeWindow {
  id:
    | 'last_third'
    | 'fajr_sunrise'
    | 'duha'
    | 'dhuhr'
    | 'asr'
    | 'maghrib'
    | 'isha';
  title: string;
  subtitle: string;
  recommendedDeed: string;
  recommendedDhikr: string;
  actionLabel: string;
  actionTarget: 'adhkar' | 'quran' | 'duas' | 'knowledge' | 'tools';
}

function getMinutesInTimeZone(timeZone: string, date: Date): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0') % 60;
    return h * 60 + m;
  } catch {
    return date.getHours() * 60 + date.getMinutes();
  }
}

export interface SacredAndForbiddenWindows {
  islamicMidnight12Ar: string;
  lastThirdStart12Ar: string;
  duhaStart12Ar: string;
  duhaEnd12Ar: string;
  forbiddenAfterFajr: string;
  forbiddenBeforeDhuhr: string;
  forbiddenAfterAsr: string;
}

/**
 * Calculates Islamic midnight, Last Third of the Night, Duha window,
 * and the 3 prohibited windows for unrestricted voluntary prayers.
 */
export function calculateSacredAndForbiddenWindows(
  schedule: CairoPrayerSchedule
): SacredAndForbiddenWindows {
  const byKey = new Map(schedule.prayers.map((p) => [p.key, p.minutesFromMidnight]));
  const fajr = byKey.get('fajr') ?? 300;
  const sunrise = byKey.get('sunrise') ?? 380;
  const dhuhr = byKey.get('dhuhr') ?? 720;
  const asr = byKey.get('asr') ?? 930;
  const maghrib = byKey.get('maghrib') ?? 1080;

  const nightDuration = (fajr + 1440 - maghrib) % 1440;
  const islamicMidnight = (maghrib + Math.round(nightDuration / 2)) % 1440;
  const lastThirdStart = (maghrib + Math.round((nightDuration * 2) / 3)) % 1440;
  const duhaStart = (sunrise + 15) % 1440;
  const duhaEnd = (dhuhr - 10 + 1440) % 1440;

  return {
    islamicMidnight12Ar: formatMinutes12Ar(islamicMidnight),
    lastThirdStart12Ar: formatMinutes12Ar(lastThirdStart),
    duhaStart12Ar: formatMinutes12Ar(duhaStart),
    duhaEnd12Ar: formatMinutes12Ar(duhaEnd),
    forbiddenAfterFajr: `من الفجر حتى ${formatMinutes12Ar(duhaStart)}`,
    forbiddenBeforeDhuhr: `من ${formatMinutes12Ar(duhaEnd)} حتى أذان الظهر`,
    forbiddenAfterAsr: `من بعد العصر حتى ${formatMinutes12Ar(maghrib)}`,
  };
}

/**
 * Determines the current spiritual window of the Muslim's day based on exact
 * local prayer schedule so the Today view adapts to the exact hour.
 */
export function getCurrentSpiritualWindow(
  schedule: CairoPrayerSchedule,
  timeZone: string,
  now: Date = new Date()
): SpiritualTimeWindow {
  const curMin = getMinutesInTimeZone(timeZone, now);
  const byKey = new Map(schedule.prayers.map((p) => [p.key, p.minutesFromMidnight]));
  const fajr = byKey.get('fajr') ?? 300;
  const sunrise = byKey.get('sunrise') ?? 380;
  const dhuhr = byKey.get('dhuhr') ?? 720;
  const asr = byKey.get('asr') ?? 930;
  const maghrib = byKey.get('maghrib') ?? 1080;
  const isha = byKey.get('isha') ?? 1160;

  const nightDuration = (fajr + 1440 - maghrib) % 1440;
  const lastThirdRaw = (maghrib + Math.round((nightDuration * 2) / 3)) % 1440;

  const isInLastThird =
    lastThirdRaw < fajr
      ? curMin >= lastThirdRaw && curMin < fajr
      : curMin >= lastThirdRaw || curMin < fajr;

  if (isInLastThird) {
    return {
      id: 'last_third',
      title: 'وقت السَّحَر والثلث الأخير من الليل',
      subtitle: 'ينزل ربنا إلى السماء الدنيا: «هل من داعٍ فأستجيب له؟ هل من مستغفرٍ فأغفر له؟»',
      recommendedDeed: 'ركعتان للتهجد والوتر + استغفار بالأسحار ودعاء خالص',
      recommendedDhikr: 'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه',
      actionLabel: 'افتح الاستغفار والسبحة',
      actionTarget: 'duas',
    };
  }

  if (curMin >= fajr && curMin < sunrise + 15) {
    return {
      id: 'fajr_sunrise',
      title: 'وقت الفجر والإشراق المبارك',
      subtitle: 'بداية اليوم في ذمة الله — أعظم أوقات البركة والتحصين والسكينة',
      recommendedDeed: 'صلاة الفجر + أذكار الصباح + تهليل الصبح (١٠٠ مرة) والتحصين القرآني',
      recommendedDhikr: 'اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً',
      actionLabel: 'افتح أذكار الصباح',
      actionTarget: 'adhkar',
    };
  }

  if (curMin >= sunrise + 15 && curMin < dhuhr) {
    return {
      id: 'duha',
      title: 'وقت الضحى والسعي المبارك',
      subtitle: 'صلاة الأوّابين — صدقة عن كل مفصل في جسدك (٣٦٠ مفصلاً)',
      recommendedDeed: 'صلاة الضحى (ركعتان أو أكثر) + ورد الختمة القرآني + تجديد نية العمل',
      recommendedDhikr: 'رب اغفر لي وتب عليّ إنك أنت التواب الرحيم',
      actionLabel: 'اقرأ وردك من المصحف',
      actionTarget: 'quran',
    };
  }

  if (curMin >= dhuhr && curMin < asr) {
    return {
      id: 'dhuhr',
      title: 'وقت الظهر والسكينة في منتصف النهار',
      subtitle: 'أبواب السماء تُفتح عند الزوال — جدّد قلبك بالصلاة والسنن الرواتب',
      recommendedDeed: 'صلاة الظهر + ٤ ركعات قبلها وركعتان بعدها + درس من زاد العلم',
      recommendedDhikr: 'لا حول ولا قوة إلا بالله العلي العظيم',
      actionLabel: 'تعلّم درساً في زاد العلم',
      actionTarget: 'knowledge',
    };
  }

  if (curMin >= asr && curMin < maghrib) {
    return {
      id: 'asr',
      title: 'وقت العصر وآخر النهار',
      subtitle: '«وسبّح بحمد ربك قبل طلوع الشمس وقبل غروبها» — وقت أذكار المساء والتحصين',
      recommendedDeed: 'صلاة العصر + أذكار المساء + تهليل آخر النهار (١٠٠ مرة) والصدقة',
      recommendedDhikr: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
      actionLabel: 'افتح أذكار المساء',
      actionTarget: 'adhkar',
    };
  }

  if (curMin >= maghrib && curMin < isha) {
    return {
      id: 'maghrib',
      title: 'وقت المغرب وطمأنينة الغروب',
      subtitle: 'أقبل الليل بحفظ الله — أتمّ ما بقي من أذكار المساء وتلاوة القرآن',
      recommendedDeed: 'صلاة المغرب وراتبتها + وردك القرآني + برّ الأهل والوالدين',
      recommendedDhikr: 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير',
      actionLabel: 'افتح المصحف والختمة',
      actionTarget: 'quran',
    };
  }

  return {
    id: 'isha',
    title: 'وقت العشاء وسكينة الليل',
    subtitle: 'ختام اليوم بالطاعة — المنجية (سورة الملك) وأذكار النوم ومحاسبة النفس',
    recommendedDeed: 'صلاة العشاء والوتر + سورة الملك + أذكار النوم ومحاسبة النفس الليلية',
    recommendedDhikr: 'باسمك ربي وضعت جنبي وبك أرفعه إن أمسكت نفسي فارحمها',
    actionLabel: 'افتح المحاسبة والصدقة',
    actionTarget: 'tools',
  };
}

export interface DailyHolisticSummary {
  fardDone: number;
  sunnahDone: number;
  adhkarCompletedItems: number;
  customHabitsDone: number;
  customHabitsTotal: number;
  sadaqahDone: number;
  muhasabahDone: number;
  khatmahPrayerWirdsDone: number;
  overallPillarsScorePct: number;
}

/**
 * Summarizes the user's complete daily spiritual progress across all sections of the app.
 */
export function computeDailyHolisticSummary(
  todayLog: DailyWirdLog,
  khatmah: KhatmahProgress,
  customHabits: CustomDailyHabit[],
  todayCairo: string
): DailyHolisticSummary {
  const fardDone = Object.values(todayLog.prayers_done ?? {}).filter(Boolean).length;
  const sunnahDone = Object.values(todayLog.sunnah_done ?? {}).filter(Boolean).length;
  const adhkarCompletedItems = Object.values(todayLog.adhkar_counts ?? {}).filter(
    (c) => Number(c) > 0
  ).length;
  const customHabitsDone = customHabits.filter((h) =>
    Boolean(todayLog.custom_habits_done?.[h.id])
  ).length;
  const customHabitsTotal = customHabits.length;
  const sadaqahDone = Object.values(todayLog.sadaqah_done ?? {}).filter(Boolean).length;
  const muhasabahDone = Object.values(todayLog.muhasabah_done ?? {}).filter(Boolean).length;

  const khatmahPrayerWirdsDone =
    khatmah.prayerWirdDate === todayCairo
      ? Object.values(khatmah.prayerWirdDone ?? {}).filter(Boolean).length
      : 0;

  // Holistic 7-pillar weighted readiness (0..100%)
  const pillarFractions: number[] = [
    Math.min(1, fardDone / 5),
    Math.min(1, ((todayLog.morning_tahlil_count >= 100 ? 1 : 0) + (todayLog.evening_tahlil_count >= 100 ? 1 : 0) + (todayLog.ayat_kursi_done ? 1 : 0) + (todayLog.baqarah_last3_done ? 1 : 0) + (todayLog.falaq_done ? 1 : 0) + (todayLog.nas_done ? 1 : 0)) / 6),
    Math.min(1, adhkarCompletedItems / 5),
    Math.min(1, khatmahPrayerWirdsDone / 5),
    Math.min(1, (todayLog.istighfar_count || 0) / 100),
    sadaqahDone > 0 ? 1 : 0,
    customHabitsTotal > 0 ? customHabitsDone / customHabitsTotal : muhasabahDone > 0 ? 1 : 0,
  ];
  const overallPillarsScorePct = Math.round(
    (pillarFractions.reduce((acc, v) => acc + v, 0) / pillarFractions.length) * 100
  );

  return {
    fardDone,
    sunnahDone,
    adhkarCompletedItems,
    customHabitsDone,
    customHabitsTotal,
    sadaqahDone,
    muhasabahDone,
    khatmahPrayerWirdsDone,
    overallPillarsScorePct,
  };
}

export interface RamadanSummaryStats {
  daysFasted: number;
  daysTaraweeh: number;
  daysJuz: number;
  daysSadaqah: number;
  totalChecks: number;
  maxChecks: number;
  completionPct: number;
}

export function computeRamadanSummary(
  ramadanDays: Record<number, RamadanDayEntry>
): RamadanSummaryStats {
  let daysFasted = 0;
  let daysTaraweeh = 0;
  let daysJuz = 0;
  let daysSadaqah = 0;
  let totalChecks = 0;

  for (let day = 1; day <= 30; day += 1) {
    const entry = ramadanDays[day];
    if (!entry) continue;
    if (entry.fasting) {
      daysFasted += 1;
      totalChecks += 1;
    }
    if (entry.taraweeh) {
      daysTaraweeh += 1;
      totalChecks += 1;
    }
    if (entry.juz) {
      daysJuz += 1;
      totalChecks += 1;
    }
    if (entry.sadaqah) {
      daysSadaqah += 1;
      totalChecks += 1;
    }
    if (entry.dua) {
      totalChecks += 1;
    }
  }

  const maxChecks = 30 * 5;
  return {
    daysFasted,
    daysTaraweeh,
    daysJuz,
    daysSadaqah,
    totalChecks,
    maxChecks,
    completionPct: Math.round((totalChecks / maxChecks) * 100),
  };
}
