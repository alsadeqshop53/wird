import { formatArabicNumber } from './wirdLogic';

/* =========================================================================
 * 1. SACRED NIGHT THIRDS, DUHA & FORBIDDEN PRAYER TIMES (OFFLINE)
 * ========================================================================= */

export interface SacredNightAndDayWindows {
  nightDurationMinutes: number;
  maghribLabel: string;
  firstThirdEndLabel: string;
  islamicMidnightLabel: string;
  lastThirdStartLabel: string;
  fajrLabel: string;
  duhaStartLabel: string;
  duhaEndLabel: string;
  isNowInLastThird: boolean;
  isNowInDuha: boolean;
  forbiddenTimes: Array<{
    id: string;
    titleAr: string;
    windowLabel: string;
    noteAr: string;
  }>;
}

export function formatMinutesTo12HourArabic(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const suffix = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const hh = formatArabicNumber(h12);
  const mm = formatArabicNumber(mins).padStart(2, '٠');
  return `${hh}:${mm} ${suffix}`;
}

export function calculateSacredNightAndDayWindows(
  schedule: { prayers: Array<{ key: string; minutesFromMidnight: number }> },
  nowMinutesFromMidnight?: number
): SacredNightAndDayWindows {
  const byKey = new Map(schedule.prayers.map((p) => [p.key, p.minutesFromMidnight]));
  const fajr = byKey.get('fajr') ?? 300;
  const sunrise = byKey.get('sunrise') ?? 390;
  const dhuhr = byKey.get('dhuhr') ?? 720;
  const maghrib = byKey.get('maghrib') ?? 1080;

  // Islamic night runs from Maghrib to Fajr (wraps across midnight)
  const fajrNextDay = fajr <= maghrib ? fajr + 1440 : fajr;
  const nightDurationMinutes = Math.max(240, fajrNextDay - maghrib);

  const firstThirdEnd = maghrib + Math.round(nightDurationMinutes / 3);
  const islamicMidnight = maghrib + Math.round(nightDurationMinutes / 2);
  const lastThirdStart = maghrib + Math.round((nightDurationMinutes * 2) / 3);

  const duhaStart = sunrise + 15;
  const duhaEnd = dhuhr - 10;

  // Check if current minute is inside Last Third (handles midnight wrap)
  let isNowInLastThird = false;
  let isNowInDuha = false;
  if (typeof nowMinutesFromMidnight === 'number') {
    const adjustedNow =
      nowMinutesFromMidnight < fajr
        ? nowMinutesFromMidnight + 1440
        : nowMinutesFromMidnight;
    isNowInLastThird = adjustedNow >= lastThirdStart && adjustedNow < fajrNextDay;
    isNowInDuha =
      nowMinutesFromMidnight >= duhaStart && nowMinutesFromMidnight < duhaEnd;
  }

  return {
    nightDurationMinutes,
    maghribLabel: formatMinutesTo12HourArabic(maghrib),
    firstThirdEndLabel: formatMinutesTo12HourArabic(firstThirdEnd),
    islamicMidnightLabel: formatMinutesTo12HourArabic(islamicMidnight),
    lastThirdStartLabel: formatMinutesTo12HourArabic(lastThirdStart),
    fajrLabel: formatMinutesTo12HourArabic(fajr),
    duhaStartLabel: formatMinutesTo12HourArabic(duhaStart),
    duhaEndLabel: formatMinutesTo12HourArabic(duhaEnd),
    isNowInLastThird,
    isNowInDuha,
    forbiddenTimes: [
      {
        id: 'after_sunrise',
        titleAr: 'عند طلوع الشمس',
        windowLabel: `${formatMinutesTo12HourArabic(sunrise)} – ${formatMinutesTo12HourArabic(sunrise + 15)}`,
        noteAr: 'حتى ترتفع الشمس قيد رمح (نحو ١٥ دقيقة بعد الشروق).',
      },
      {
        id: 'before_dhuhr',
        titleAr: 'وقت الاستواء (الزوال)',
        windowLabel: `${formatMinutesTo12HourArabic(dhuhr - 10)} – ${formatMinutesTo12HourArabic(dhuhr)}`,
        noteAr: 'قبل أذان الظهر مباشرة بنحو ١٠ دقائق حتى تزول الشمس.',
      },
      {
        id: 'before_maghrib',
        titleAr: 'عند اصفرار وغروب الشمس',
        windowLabel: `${formatMinutesTo12HourArabic(maghrib - 15)} – ${formatMinutesTo12HourArabic(maghrib)}`,
        noteAr: 'قبل الغروب بنحو ١٥ دقيقة حتى يغرب قرص الشمس تماماً (إلا فريضة العصر لمن لم يصلها).',
      },
    ],
  };
}

/* =========================================================================
 * 2. TRAVEL COMPANION (QASR DISTANCE + KHUFFAIN WIPING TIMER)
 * ========================================================================= */

export interface TravelQasrEvaluation {
  eligibleForQasr: boolean;
  distanceKm: number;
  verdictTitleAr: string;
  verdictDetailAr: string;
}

export function evaluateTravelQasrDistance(distanceKm: number): TravelQasrEvaluation {
  const safeKm = Math.max(0, Math.round(Number.isFinite(distanceKm) ? distanceKm : 0));
  if (safeKm >= 80) {
    return {
      eligibleForQasr: true,
      distanceKm: safeKm,
      verdictTitleAr: 'يُشرع لك قصر الصلاة والجمع ✓',
      verdictDetailAr:
        'تجاوزت مسافة القصر المعتبرة عند الجمهور (~٨٠ كم). تُقصر الرباعية (الظهر، العصر، العشاء) إلى ركعتين، ويُباح الجمع بين الظهر والعصر، وبين المغرب والعشاء تقديماً أو تأخيراً.',
    };
  }
  return {
    eligibleForQasr: false,
    distanceKm: safeKm,
    verdictTitleAr: 'المسافة دون مسافة القصر المعتادة (~٨٠ كم)',
    verdictDetailAr:
      'الأصل إتمام الصلاة أربع ركعات عند جمهور العلماء ما لم تبلغ مسافة السفر قرابة ٨٠ كيلومتراً (أو ما يُعد سفراً في العرف).',
  };
}

export interface KhuffainTimerState {
  startedAtIso: string | null;
  mode: 'resident' | 'traveler';
}

export const KHUFFAIN_STORAGE_KEY = 'wird_khuffain_timer_v1';

export function loadKhuffainTimerState(): KhuffainTimerState {
  if (typeof window === 'undefined') return { startedAtIso: null, mode: 'resident' };
  try {
    const raw = window.localStorage.getItem(KHUFFAIN_STORAGE_KEY);
    if (!raw) return { startedAtIso: null, mode: 'resident' };
    const parsed = JSON.parse(raw) as Partial<KhuffainTimerState>;
    return {
      startedAtIso: typeof parsed.startedAtIso === 'string' ? parsed.startedAtIso : null,
      mode: parsed.mode === 'traveler' ? 'traveler' : 'resident',
    };
  } catch {
    return { startedAtIso: null, mode: 'resident' };
  }
}

export function saveKhuffainTimerState(state: KhuffainTimerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KHUFFAIN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function computeKhuffainRemaining(
  state: KhuffainTimerState,
  nowMs: number = Date.now()
): {
  active: boolean;
  expired: boolean;
  totalHours: number;
  remainingHours: number;
  remainingMinutes: number;
} {
  const totalHours = state.mode === 'traveler' ? 72 : 24;
  if (!state.startedAtIso) {
    return { active: false, expired: false, totalHours, remainingHours: totalHours, remainingMinutes: 0 };
  }
  const startMs = Date.parse(state.startedAtIso);
  if (Number.isNaN(startMs)) {
    return { active: false, expired: false, totalHours, remainingHours: totalHours, remainingMinutes: 0 };
  }
  const endMs = startMs + totalHours * 3600 * 1000;
  const diffMs = endMs - nowMs;
  if (diffMs <= 0) {
    return { active: true, expired: true, totalHours, remainingHours: 0, remainingMinutes: 0 };
  }
  const totalMins = Math.floor(diffMs / 60000);
  return {
    active: true,
    expired: false,
    totalHours,
    remainingHours: Math.floor(totalMins / 60),
    remainingMinutes: totalMins % 60,
  };
}

/* =========================================================================
 * 3. JANNAH GARDEN VISUAL DHIKR SANCTUARY (AUTHENTIC HADITH PLANTING)
 * ========================================================================= */

export type JannahSeedId = 'palm' | 'tree' | 'treasure';

export interface JannahSeedDef {
  id: JannahSeedId;
  labelAr: string;
  dhikrAr: string;
  rewardAr: string;
  sourceAr: string;
}

export const JANNAH_SEEDS: JannahSeedDef[] = [
  {
    id: 'palm',
    labelAr: 'نخلة في الجنة',
    dhikrAr: 'سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ',
    rewardAr: 'غُرست لك نخلة في الجنة',
    sourceAr: 'رواه الترمذي (صحيح)',
  },
  {
    id: 'tree',
    labelAr: 'غِراس الجنة',
    dhikrAr: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',
    rewardAr: 'تُغرس لك بها شجرة في الجنة',
    sourceAr: 'رواه الترمذي وابن ماجه',
  },
  {
    id: 'treasure',
    labelAr: 'كنز في الجنة',
    dhikrAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    rewardAr: 'كنزٌ من كنوز الجنة تحت العرش',
    sourceAr: 'متفق عليه (البخاري ومسلم)',
  },
];

export interface JannahGardenState {
  todayKey: string;
  todayCounts: Record<JannahSeedId, number>;
  totalCounts: Record<JannahSeedId, number>;
}

export const JANNAH_GARDEN_STORAGE_KEY = 'wird_jannah_garden_v1';

export function createEmptyJannahGarden(todayKey: string): JannahGardenState {
  return {
    todayKey,
    todayCounts: { palm: 0, tree: 0, treasure: 0 },
    totalCounts: { palm: 0, tree: 0, treasure: 0 },
  };
}

export function loadJannahGardenState(todayKey: string): JannahGardenState {
  if (typeof window === 'undefined') return createEmptyJannahGarden(todayKey);
  try {
    const raw = window.localStorage.getItem(JANNAH_GARDEN_STORAGE_KEY);
    if (!raw) return createEmptyJannahGarden(todayKey);
    const parsed = JSON.parse(raw) as Partial<JannahGardenState>;
    const sameDay = parsed.todayKey === todayKey;
    return {
      todayKey,
      todayCounts: sameDay
        ? {
            palm: Math.max(0, Number(parsed.todayCounts?.palm) || 0),
            tree: Math.max(0, Number(parsed.todayCounts?.tree) || 0),
            treasure: Math.max(0, Number(parsed.todayCounts?.treasure) || 0),
          }
        : { palm: 0, tree: 0, treasure: 0 },
      totalCounts: {
        palm: Math.max(0, Number(parsed.totalCounts?.palm) || 0),
        tree: Math.max(0, Number(parsed.totalCounts?.tree) || 0),
        treasure: Math.max(0, Number(parsed.totalCounts?.treasure) || 0),
      },
    };
  } catch {
    return createEmptyJannahGarden(todayKey);
  }
}

export function saveJannahGardenState(state: JannahGardenState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JANNAH_GARDEN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function plantJannahSeed(
  state: JannahGardenState,
  seedId: JannahSeedId,
  todayKey: string
): JannahGardenState {
  const baseToday =
    state.todayKey === todayKey
      ? state.todayCounts
      : { palm: 0, tree: 0, treasure: 0 };

  return {
    todayKey,
    todayCounts: {
      ...baseToday,
      [seedId]: (baseToday[seedId] ?? 0) + 1,
    },
    totalCounts: {
      ...state.totalCounts,
      [seedId]: (state.totalCounts[seedId] ?? 0) + 1,
    },
  };
}

export function getJannahGardenRank(totalPlanted: number): {
  titleAr: string;
  nextMilestone: number;
} {
  if (totalPlanted >= 1000) return { titleAr: 'جنّة غنّاء عامرة بالذكر', nextMilestone: 2000 };
  if (totalPlanted >= 300) return { titleAr: 'روضة مباركة وارفة الظلال', nextMilestone: 1000 };
  if (totalPlanted >= 100) return { titleAr: 'بستان ذاكر مثمر', nextMilestone: 300 };
  if (totalPlanted >= 33) return { titleAr: 'واحة السكينة والغرس', nextMilestone: 100 };
  return { titleAr: 'بداية الغرس المبارك', nextMilestone: 33 };
}

/* =========================================================================
 * 4. INTERACTIVE SUJUD AL-SAHW INSTANT DECISION ENGINE
 * ========================================================================= */

export type SujudSahwScenarioId =
  | 'missed_first_tashahhud'
  | 'extra_action'
  | 'missed_pillar'
  | 'doubt_with_preponderance'
  | 'doubt_equal'
  | 'salam_early';

export interface SujudSahwScenario {
  id: SujudSahwScenarioId;
  shortTitleAr: string;
  questionAr: string;
  timingBadgeAr: 'قبل السلام' | 'بعد السلام' | 'بحسب الموضع';
  timingCode: 'before_salam' | 'after_salam' | 'conditional';
  stepsAr: string[];
  evidenceAr: string;
  noteAr: string;
}

export const SUJUD_SAHW_SCENARIOS: SujudSahwScenario[] = [
  {
    id: 'missed_first_tashahhud',
    shortTitleAr: 'نسيتُ التشهد الأول',
    questionAr: 'قمتُ للركعة الثالثة ناسياً الجلوس للتشهد الأول',
    timingBadgeAr: 'قبل السلام',
    timingCode: 'before_salam',
    stepsAr: [
      'إن استتممت قائماً للثالثة: لا ترجع للجلوس وأكمل صلاتك طبيعياً.',
      'إن تذكرت قبل أن تستتم قائماً: ارجع واجلس للتشهد ولا سهو عليك.',
      'عند الانتهاء من التشهد الأخير: اسجد سجدتي السهو قبل السلام ثم سلّم.',
    ],
    evidenceAr: 'حديث عبد الله بن بحينة رضي الله عنه في الصحيحين (البخاري ومسلم).',
    noteAr: 'التشهد الأول واجب يُجبر بسجود السهو إذا تُرك سهواً.',
  },
  {
    id: 'extra_action',
    shortTitleAr: 'زدتُ ركعة أو ركوعاً',
    questionAr: 'زدتُ ركعة أو ركوعاً أو سجوداً في صلاتي سهواً',
    timingBadgeAr: 'بعد السلام',
    timingCode: 'after_salam',
    stepsAr: [
      'إن تذكرت أثناء الزيادة (مثل قيامك لركعة خامسة): اجلس فوراً واقرأ التشهد.',
      'أتمّ التشهد الأخير وسلّم عن يمينك وشمالك.',
      'بعد السلام مباشرة: اسجد سجدتي السهو ثم سلّم مرة ثانية.',
    ],
    evidenceAr: 'حديث ابن مسعود رضي الله عنه حين صلّى النبي ﷺ الظهر خمساً فسجد بعد السلام (متفق عليه).',
    noteAr: 'السجود عن الزيادة يكون بعد السلام إرغاماً للشيطان عند جمهور المحققين.',
  },
  {
    id: 'missed_pillar',
    shortTitleAr: 'نسيتُ ركناً (ركوعاً/سجدة)',
    questionAr: 'تذكرتُ أثناء الصلاة أنني تركتُ ركوعاً أو سجدة من ركعة',
    timingBadgeAr: 'بحسب الموضع',
    timingCode: 'conditional',
    stepsAr: [
      'إن لم تصل لموضعه في الركعة التالية: ارجع فوراً وأتِ بالركن المتروك وما بعده، ثم اسجد للسهو بعد السلام.',
      'إن وصلت لموضعه في الركعة التالية: تُلغى الركعة الناقصة وتقوم التالية مقامها، وتأتي بركعة بديلة في آخر صلاتك.',
      'إن تذكرت بعد السلام بوقت قصير: قم وأتِ بركعة كاملة ثم سلّم واسجد للسهو بعد السلام.',
    ],
    evidenceAr: 'الركن لا يسقط بالسهو ولا يُجبر بالسجود وحده، بل لا بد من الإتيان به.',
    noteAr: 'الأركان مثل: الفاتحة، الركوع، الرفع منه، السجدتين، والجلوس بينهما.',
  },
  {
    id: 'doubt_with_preponderance',
    shortTitleAr: 'شككتُ مع غلبة ظن',
    questionAr: 'شككتُ هل صليتُ ثلاثاً أم أربعاً ولكن يغلب على ظني أحد العددين',
    timingBadgeAr: 'بعد السلام',
    timingCode: 'after_salam',
    stepsAr: [
      'تحرَّ الصواب واعمل بما غلب على ظنك (مثلاً غلب على ظنك أنها الثالثة فتأتي بالرابعة).',
      'أتمّ صلاتك واقرأ التشهد وسلّم.',
      'اسجد سجدتي السهو بعد السلام ثم سلّم.',
    ],
    evidenceAr: 'قال ﷺ: «فليتحرَّ الصواب، فليتمّ عليه، ثم ليسلّم، ثم يسجد سجدتين» (متفق عليه).',
    noteAr: 'لا تلتفت إلى الوسواس المتكرر؛ إن كثر الشك دائماً فاطرحه ولا تلتفت إليه.',
  },
  {
    id: 'doubt_equal',
    shortTitleAr: 'شككتُ بلا ترجيح',
    questionAr: 'شككتُ هل صليتُ ثلاثاً أم أربعاً ولم يترجح عندي شيء',
    timingBadgeAr: 'قبل السلام',
    timingCode: 'before_salam',
    stepsAr: [
      'اطرح الشك وابنِ على اليقين وهو العدد الأقل (اجعلها ثلاثاً وأتِ بالرابعة).',
      'اقرأ التشهد الأخير كاملاً.',
      'اسجد سجدتي السهو قبل السلام ثم سلّم.',
    ],
    evidenceAr: 'حديث أبي سعيد الخدري رضي الله عنه: «فليطرح الشك وليبنِ على ما استيقن ثم يسجد سجدتين قبل أن يسلم» (صحيح مسلم).',
    noteAr: 'هذا من يُسر الشريعة حتى يطمئن المصلي إلى إتمام صلاته بيقين.',
  },
  {
    id: 'salam_early',
    shortTitleAr: 'سلّمتُ قبل إتمام الصلاة',
    questionAr: 'سلّمتُ من ركعتين أو ثلاث في صلاة رباعية ثم تذكرتُ قريباً',
    timingBadgeAr: 'بعد السلام',
    timingCode: 'after_salam',
    stepsAr: [
      'إن كان الفاصل قصيراً ولم ينتقض وضوؤك: قم فوراً وأكمل ما بقي من ركعات بنية الإتمام.',
      'اجلس للتشهد الأخير ثم سلّم.',
      'اسجد سجدتي السهو بعد السلام ثم سلّم مرة ثانية.',
    ],
    evidenceAr: 'حديث ذي اليدين رضي الله عنه في الصحيحين حين سلّم النبي ﷺ من ركعتين فأتمّها وسجد بعد السلام.',
    noteAr: 'أما إن طال الفاصل جداً أو انتقض الوضوء فتُعاد الصلاة من جديد.',
  },
];

export function resolveSujudSahwGuidance(
  scenarioId: SujudSahwScenarioId
): SujudSahwScenario {
  return (
    SUJUD_SAHW_SCENARIOS.find((s) => s.id === scenarioId) ??
    SUJUD_SAHW_SCENARIOS[0]
  );
}
