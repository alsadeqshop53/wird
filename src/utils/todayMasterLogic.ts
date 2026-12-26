import type { DailyWirdLog } from '../types/wird';
import { computeRawatibSummary } from './superCompanionLogic';
import { formatArabicNumber, getDailyCompletionStats } from './wirdLogic';
import { pickWarmGreeting } from '../data/humanVoiceMessages';

export type SanctuaryPeriodKey =
  | 'fajr_dawn'
  | 'morning_duha'
  | 'midday_dhuhr'
  | 'afternoon_asr'
  | 'sunset_maghrib'
  | 'night_isha';

export interface SanctuaryTimeContext {
  periodKey: SanctuaryPeriodKey;
  greetingAr: string;
  subtitleAr: string;
  periodLabelAr: string;
}

export type SmartWirdTargetType =
  | 'morning'
  | 'evening'
  | 'kursi'
  | 'baqarah'
  | 'falaq'
  | 'nas'
  | 'kahf'
  | 'mulk'
  | 'adhkar'
  | 'complete';

export interface SmartWirdAction {
  targetType: SmartWirdTargetType;
  eyebrowAr: string;
  titleAr: string;
  detailAr: string;
  ctaLabelAr: string;
  isComplete: boolean;
}

export interface TodayUnifiedPulse {
  coreDone: number;
  coreTotal: number;
  corePct: number;
  fardDone: number;
  fardTotal: number;
  rawatibRakahs: number;
  rawatibTotal: number;
  istighfarCount: number;
  salawatCount: number;
}

export type TodayViewMode = 'all' | 'essentials' | 'worship';

/**
 * Returns a serene, authentic Arabic greeting and time-of-day context
 * tuned to the user's current local/Cairo hour.
 */
export function getTimeOfDaySanctuaryContext(
  hour: number,
  displayName = '',
  date: Date = new Date()
): SanctuaryTimeContext {
  const safeName = (displayName || '').trim();
  const suffix = safeName ? ` يا ${safeName}` : '';
  const normalizedHour = ((Math.floor(hour) % 24) + 24) % 24;
  const weekdayIndex = date && !Number.isNaN(date.getTime()) ? date.getDay() : 0;

  if (normalizedHour >= 3 && normalizedHour < 6) {
    return {
      periodKey: 'fajr_dawn',
      greetingAr: `${pickWarmGreeting('fajr_dawn', weekdayIndex)}${suffix}`,
      subtitleAr: 'ساعات السحر والفجر مفتاح البركة والطمأنينة طوال اليوم',
      periodLabelAr: 'وقت الفجر والسحر',
    };
  }

  if (normalizedHour >= 6 && normalizedHour < 12) {
    return {
      periodKey: 'morning_duha',
      greetingAr: `${pickWarmGreeting('morning_duha', weekdayIndex)}${suffix}`,
      subtitleAr: 'ابدأ يومك بحصن الذكر وتيسير الله وبركة الضحى',
      periodLabelAr: 'وقت الصبح والضحى',
    };
  }

  if (normalizedHour >= 12 && normalizedHour < 15) {
    return {
      periodKey: 'midday_dhuhr',
      greetingAr: `${pickWarmGreeting('midday_dhuhr', weekdayIndex)}${suffix}`,
      subtitleAr: 'لحظات ذكر هادئة في منتصف اليوم تجدّد القلب والهمّة',
      periodLabelAr: 'منتصف النهار',
    };
  }

  if (normalizedHour >= 15 && normalizedHour < 18) {
    return {
      periodKey: 'afternoon_asr',
      greetingAr: `${pickWarmGreeting('afternoon_asr', weekdayIndex)}${suffix}`,
      subtitleAr: 'وقت آخر النهار بابٌ لتهليل المساء وأذكار التحصين',
      periodLabelAr: 'وقت العصر وآخر النهار',
    };
  }

  if (normalizedHour >= 18 && normalizedHour < 20) {
    return {
      periodKey: 'sunset_maghrib',
      greetingAr: `${pickWarmGreeting('sunset_maghrib', weekdayIndex)}${suffix}`,
      subtitleAr: 'مع الغروب يُحفظ القلب بالذكر والشكر وتلاوة آيات الحفظ',
      periodLabelAr: 'وقت المغرب والمساء',
    };
  }

  return {
    periodKey: 'night_isha',
    greetingAr: `${pickWarmGreeting('night_isha', weekdayIndex)}${suffix}`,
    subtitleAr: 'اختم يومك بسورة الملك والوتر وأذكار النوم بقلب مطمئن',
    periodLabelAr: 'وقت العشاء والليل',
  };
}

/**
 * Deterministically selects the single most rewarding next action for Today
 * based on completion status, current hour, and Friday context.
 */
export function getNextSmartWirdAction(
  todayLog: DailyWirdLog,
  cairoHour: number,
  isFriday: boolean
): SmartWirdAction {
  const stats = getDailyCompletionStats(todayLog);
  const hour = ((Math.floor(cairoHour) % 24) + 24) % 24;
  const isEveningOrNight = hour >= 15 || hour < 3;
  const isNight = hour >= 20 || hour < 3;

  // 1. Time-matched Tahlil 100 comes first when unfinished
  if (!isEveningOrNight && !stats.milestones.morningTahlil) {
    const remaining = Math.max(0, 100 - todayLog.morning_tahlil_count);
    return {
      targetType: 'morning',
      eyebrowAr: 'خطوتك الأولى الآن',
      titleAr:
        todayLog.morning_tahlil_count > 0
          ? `أكمل تهليل الصبح (متبقي ${formatArabicNumber(remaining)})`
          : 'ابدأ وِرد تهليل الصبح (١٠٠ مرة)',
      detailAr: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
      ctaLabelAr: todayLog.morning_tahlil_count > 0 ? 'مواصلة التهليل' : 'بدء التهليل الآن',
      isComplete: false,
    };
  }

  if (isEveningOrNight && !stats.milestones.eveningTahlil) {
    const remaining = Math.max(0, 100 - todayLog.evening_tahlil_count);
    return {
      targetType: 'evening',
      eyebrowAr: 'خطوتك الأولى الآن',
      titleAr:
        todayLog.evening_tahlil_count > 0
          ? `أكمل تهليل آخر النهار (متبقي ${formatArabicNumber(remaining)})`
          : 'ابدأ وِرد تهليل آخر النهار (١٠٠ مرة)',
      detailAr: 'حرزٌ عظيم ومغفرة ورفعة درجات في ختام نهارك',
      ctaLabelAr: todayLog.evening_tahlil_count > 0 ? 'مواصلة التهليل' : 'بدء تهليل المساء',
      isComplete: false,
    };
  }

  // 2. Friday Surah Al-Kahf priority during daylight Friday
  if (isFriday && !isNight && !todayLog.kahf_done) {
    return {
      targetType: 'kahf',
      eyebrowAr: 'نور يوم الجمعة',
      titleAr: 'اقرأ سورة الكهف اليوم',
      detailAr: 'نورٌ ما بين الجمعتين مع التلاوة الصوتية وحفظ موضعك',
      ctaLabelAr: 'قراءة سورة الكهف',
      isComplete: false,
    };
  }

  // 3. Quranic Protection Core Milestones
  if (!stats.milestones.ayatKursi) {
    return {
      targetType: 'kursi',
      eyebrowAr: 'حصنك القرآني الآن',
      titleAr: 'اقرأ آية الكرسي',
      detailAr: 'أعظم آية في كتاب الله — لا يزال عليك من الله حافظ',
      ctaLabelAr: 'فتح آية الكرسي',
      isComplete: false,
    };
  }

  if (!stats.milestones.baqarahLast3) {
    return {
      targetType: 'baqarah',
      eyebrowAr: 'حصنك القرآني الآن',
      titleAr: 'اقرأ خواتيم سورة البقرة',
      detailAr: 'من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه',
      ctaLabelAr: 'فتح خواتيم البقرة',
      isComplete: false,
    };
  }

  if (!stats.milestones.falaq) {
    return {
      targetType: 'falaq',
      eyebrowAr: 'المعوّذات والتحصين',
      titleAr: 'اقرأ سورة الفلق',
      detailAr: 'الاستعاذة بالله رب الفلق من كل شر وحاسد',
      ctaLabelAr: 'فتح سورة الفلق',
      isComplete: false,
    };
  }

  if (!stats.milestones.nas) {
    return {
      targetType: 'nas',
      eyebrowAr: 'المعوّذات والتحصين',
      titleAr: 'اقرأ سورة الناس',
      detailAr: 'تمام التحصين والاستعاذة برب الناس ومَلِكهم وإلههم',
      ctaLabelAr: 'فتح سورة الناس',
      isComplete: false,
    };
  }

  // 4. Other Tahlil half if still pending
  if (!stats.milestones.morningTahlil) {
    const remaining = Math.max(0, 100 - todayLog.morning_tahlil_count);
    return {
      targetType: 'morning',
      eyebrowAr: 'إتمام محطات اليوم',
      titleAr: `أكمل تهليل الصبح (متبقي ${formatArabicNumber(remaining)})`,
      detailAr: 'خطوة واحدة تفصلك عن تمام محطاتك الست الأساسية',
      ctaLabelAr: 'فتح تهليل الصبح',
      isComplete: false,
    };
  }

  if (!stats.milestones.eveningTahlil) {
    const remaining = Math.max(0, 100 - todayLog.evening_tahlil_count);
    return {
      targetType: 'evening',
      eyebrowAr: 'إتمام محطات اليوم',
      titleAr: `أكمل تهليل آخر النهار (متبقي ${formatArabicNumber(remaining)})`,
      detailAr: 'خطوة واحدة تفصلك عن تمام محطاتك الست الأساسية',
      ctaLabelAr: 'فتح تهليل المساء',
      isComplete: false,
    };
  }

  // 5. Nightly Surah Al-Mulk before sleep
  if (isNight && !todayLog.mulk_done) {
    return {
      targetType: 'mulk',
      eyebrowAr: 'خاتمة الليل المباركة',
      titleAr: 'اختم ليلتك بسورة الملك',
      detailAr: 'المنجية قبل النوم — ٣٠ آية تبعث السكينة والحفظ',
      ctaLabelAr: 'قراءة سورة الملك',
      isComplete: false,
    };
  }

  // 6. All 6 core milestones complete!
  return {
    targetType: 'complete',
    eyebrowAr: 'تقبّل الله طاعتك',
    titleAr: 'أتممت وِردك الأساسي بالكامل بحمد الله',
    detailAr: 'بارك الله في يومك وثبّت قلبك — يمكنك الزيادة من الأذكار أو تلاوة المصحف',
    ctaLabelAr: 'فتح الأذكار والسبحة',
    isComplete: true,
  };
}

/**
 * Computes a single unified quiet pulse summary for Today's header metadata.
 */
export function computeTodayUnifiedPulse(todayLog: DailyWirdLog): TodayUnifiedPulse {
  const stats = getDailyCompletionStats(todayLog);
  const fardKeys = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
  const fardDone = fardKeys.filter((k) => Boolean(todayLog.prayers_done?.[k])).length;
  const rawatib = computeRawatibSummary(todayLog.rawatib_done);

  return {
    coreDone: stats.completedCount,
    coreTotal: 6,
    corePct: stats.percentage,
    fardDone,
    fardTotal: 5,
    rawatibRakahs: rawatib.completedRakahs,
    rawatibTotal: 12,
    istighfarCount: todayLog.istighfar_count || 0,
    salawatCount: todayLog.salawat_count || 0,
  };
}
