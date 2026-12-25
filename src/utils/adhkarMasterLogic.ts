import type {
  AdhkarCategoryKey,
  CairoPrayerSchedule,
  DhikrItem,
} from '../types/wird';

export interface PostPrayerTasbihStep {
  id: string;
  shortLabel: string;
  text: string;
  target: number;
  virtue: string;
}

export const POST_PRAYER_TASBIH_STEPS: PostPrayerTasbihStep[] = [
  {
    id: 'pp-subhanallah',
    shortLabel: 'سبحان الله',
    text: 'سُبْحَانَ اللَّهِ',
    target: 33,
    virtue: 'ثلاثاً وثلاثين دُبر كل صلاة مكتوبة — صحيح مسلم',
  },
  {
    id: 'pp-alhamdulillah',
    shortLabel: 'الحمد لله',
    text: 'الْحَمْدُ لِلَّهِ',
    target: 33,
    virtue: 'ثلاثاً وثلاثين دُبر كل صلاة مكتوبة — صحيح مسلم',
  },
  {
    id: 'pp-allahuakbar',
    shortLabel: 'الله أكبر',
    text: 'اللَّهُ أَكْبَرُ',
    target: 33,
    virtue: 'ثلاثاً وثلاثين دُبر كل صلاة مكتوبة — صحيح مسلم',
  },
  {
    id: 'pp-tahlil-100',
    shortLabel: 'ختام المائة',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    target: 1,
    virtue: 'تمام المائة: غُفرت خطاياه وإن كانت مثل زبد البحر — رواه مسلم',
  },
];

export const POST_PRAYER_TOTAL_TARGET = POST_PRAYER_TASBIH_STEPS.reduce(
  (sum, s) => sum + s.target,
  0
);

export interface PostPrayerAdvanceResult {
  nextStepIndex: number;
  nextStepCount: number;
  totalDone: number;
  stepCompleted: boolean;
  allCompleted: boolean;
}

/**
 * Pure state transition for the automatic Post-Prayer Tasbih (33 -> 33 -> 33 -> 1 = 100).
 */
export function advancePostPrayerState(
  stepIndex: number,
  stepCount: number
): PostPrayerAdvanceResult {
  const safeIndex = Math.max(
    0,
    Math.min(POST_PRAYER_TASBIH_STEPS.length - 1, stepIndex)
  );
  const currentStep = POST_PRAYER_TASBIH_STEPS[safeIndex];
  const prevStepsSum = POST_PRAYER_TASBIH_STEPS.slice(0, safeIndex).reduce(
    (sum, s) => sum + s.target,
    0
  );

  // Already finished the final step
  if (
    safeIndex === POST_PRAYER_TASBIH_STEPS.length - 1 &&
    stepCount >= currentStep.target
  ) {
    return {
      nextStepIndex: safeIndex,
      nextStepCount: currentStep.target,
      totalDone: POST_PRAYER_TOTAL_TARGET,
      stepCompleted: false,
      allCompleted: true,
    };
  }

  const incremented = Math.min(currentStep.target, Math.max(0, stepCount) + 1);
  const totalDone = prevStepsSum + incremented;
  const hitStepTarget = incremented >= currentStep.target;

  if (hitStepTarget) {
    if (safeIndex < POST_PRAYER_TASBIH_STEPS.length - 1) {
      return {
        nextStepIndex: safeIndex + 1,
        nextStepCount: 0,
        totalDone,
        stepCompleted: true,
        allCompleted: false,
      };
    }
    return {
      nextStepIndex: safeIndex,
      nextStepCount: currentStep.target,
      totalDone: POST_PRAYER_TOTAL_TARGET,
      stepCompleted: true,
      allCompleted: true,
    };
  }

  return {
    nextStepIndex: safeIndex,
    nextStepCount: incremented,
    totalDone,
    stepCompleted: false,
    allCompleted: false,
  };
}

export interface SuggestedTasbihPreset {
  id: string;
  title: string;
  text: string;
  target: number;
  virtue: string;
}

export const SUGGESTED_TASBIH_PRESETS: SuggestedTasbihPreset[] = [
  {
    id: 'preset-baqiyat',
    title: 'الباقيات الصالحات',
    text: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',
    target: 33,
    virtue: 'أحب الكلام إلى الله أربع — رواه مسلم',
  },
  {
    id: 'preset-ibrahimiyyah',
    title: 'الصلاة الإبراهيمية',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    target: 10,
    virtue: 'أكمل صيغ الصلاة على النبي ﷺ — متفق عليه',
  },
  {
    id: 'preset-hayy-qayyum',
    title: 'يا حي يا قيوم',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    target: 33,
    virtue: 'كان النبي ﷺ إذا كربه أمر قالها — رواه الترمذي',
  },
  {
    id: 'preset-istighfar-jamie',
    title: 'الاستغفار الجامع',
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ',
    target: 100,
    virtue: 'غُفر له وإن كان فرّ من الزحف — صححه الألباني',
  },
  {
    id: 'preset-tahlil-100',
    title: 'التهليل الجامع',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    target: 100,
    virtue: 'عدل عشر رقاب وحرز من الشيطان — متفق عليه',
  },
];

export interface AdhkarPillarProgress {
  key: AdhkarCategoryKey;
  label: string;
  done: number;
  total: number;
  pct: number;
}

const DAILY_PILLAR_META: Array<{ key: AdhkarCategoryKey; label: string }> = [
  { key: 'morning', label: 'الصباح' },
  { key: 'evening', label: 'المساء' },
  { key: 'after_prayer', label: 'بعد الصلاة' },
  { key: 'sleep', label: 'النوم' },
];

export function computeAdhkarPillarProgress(
  items: DhikrItem[],
  counts: Record<string, number>
): AdhkarPillarProgress[] {
  return DAILY_PILLAR_META.map(({ key, label }) => {
    const catItems = items.filter((item) => item.category === key);
    const total = catItems.length;
    const done = catItems.filter(
      (item) => (counts[item.id] ?? 0) >= item.count
    ).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { key, label, done, total, pct };
  });
}

export interface AdhkarTimeWindowGuidance {
  phase: 'morning_now' | 'evening_now' | 'night_now';
  activeCategory: AdhkarCategoryKey;
  headline: string;
  subline: string;
  morningWindow: string;
  eveningWindow: string;
}

/**
 * Computes live contextual Morning / Evening / Sleep Adhkar timing guidance
 * from the user's real calculated prayer schedule.
 */
export function getAdhkarTimeWindowGuidance(
  schedule: CairoPrayerSchedule,
  nowMinutesFromMidnight: number
): AdhkarTimeWindowGuidance {
  const findPrayer = (k: string) =>
    schedule.prayers.find((p) => p.key === k);

  const fajr = findPrayer('fajr');
  const dhuhr = findPrayer('dhuhr');
  const asr = findPrayer('asr');
  const isha = findPrayer('isha');

  const fajrMin = fajr?.minutesFromMidnight ?? 5 * 60;
  const dhuhrMin = dhuhr?.minutesFromMidnight ?? 12 * 60;
  const asrMin = asr?.minutesFromMidnight ?? 15 * 60 + 30;
  const ishaMin = isha?.minutesFromMidnight ?? 19 * 60 + 30;

  const morningWindow = `من الفجر (${fajr?.formatted12Ar ?? '٥:٠٠ ص'}) حتى الظهر (${dhuhr?.formatted12Ar ?? '١٢:٠٠ م'})`;
  const eveningWindow = `من العصر (${asr?.formatted12Ar ?? '٣:٣٠ م'}) حتى آخر الليل`;

  if (nowMinutesFromMidnight >= fajrMin && nowMinutesFromMidnight < asrMin) {
    return {
      phase: 'morning_now',
      activeCategory: 'morning',
      headline: 'هذا وقت أذكار الصباح الآن',
      subline: `الأفضل بعد صلاة الفجر، ويمتد وقتها ${morningWindow}.`,
      morningWindow,
      eveningWindow,
    };
  }

  if (nowMinutesFromMidnight >= asrMin && nowMinutesFromMidnight < ishaMin + 90) {
    return {
      phase: 'evening_now',
      activeCategory: 'evening',
      headline: 'هذا وقت أذكار المساء الآن',
      subline: `تُقال بعد العصر وتُستحب قبل الغروب، ويمتد وقتها ${eveningWindow}.`,
      morningWindow,
      eveningWindow,
    };
  }

  return {
    phase: 'night_now',
    activeCategory: 'sleep',
    headline: 'وقت السكينة وأذكار النوم والوتر',
    subline:
      'إن فاتتك أذكار المساء فما زال وقتها ممتداً، وتُسن أذكار النوم وسورة الملك قبل المنام.',
    morningWindow,
    eveningWindow,
  };
}

/**
 * Returns the authentic Hadith or Quranic reference badge for any DhikrItem.
 */
export function getDhikrSource(item: DhikrItem): string {
  if (item.source && item.source.trim().length > 0) {
    return item.source.trim();
  }
  if (item.isCustom) {
    return 'ذكر خاص بك';
  }

  const id = item.id;
  if (
    id.includes('kursi') ||
    id.includes('muawwidhat') ||
    id.includes('baqarah') ||
    id.includes('ikhlas') ||
    id.includes('falaq') ||
    id.includes('nas') ||
    id.includes('kafirun')
  ) {
    return 'القرآن الكريم — صحيح';
  }
  if (id.includes('sayyid')) return 'صحيح البخاري';
  if (
    id.includes('asbahna') ||
    id.includes('amsayna') ||
    id.includes('subhan') ||
    id.includes('tahlil') ||
    id.includes('istighfar') ||
    id.includes('tasbih') ||
    id.includes('tahmid') ||
    id.includes('takbir') ||
    id.includes('bismika') ||
    id.includes('shaitan')
  ) {
    return 'صحيح مسلم';
  }
  if (
    id.includes('afiyah') ||
    id.includes('bismillah') ||
    id.includes('raditu') ||
    id.includes('hasbi') ||
    id.includes('qini') ||
    id.includes('muqallib')
  ) {
    return 'سنن أبي داود والترمذي — صحيح';
  }
  if (id.startsWith('wu-')) return 'صحيح البخاري ومسلم';
  if (id.startsWith('ma-')) return 'صحيح مسلم وأبو داود';
  if (id.startsWith('ht-')) return 'صحيح مسلم والترمذي';
  if (id.startsWith('di-')) return 'صحيح البخاري ومسلم';
  if (id.startsWith('occ-')) return 'حصن المسلم — مأثور صحيح';
  if (id.startsWith('ap-')) return 'صحيح مسلم والنسائي';
  if (id.startsWith('sl-')) return 'متفق عليه';
  return 'حصن المسلم — حديث صحيح';
}

/**
 * Finds the next unfinished Dhikr index for Card-by-Card Focus auto-advance.
 * Returns -1 when every item in the list is already complete.
 */
export function findNextUnfinishedDhikrIndex(
  items: DhikrItem[],
  counts: Record<string, number>,
  currentIndex: number
): number {
  if (items.length === 0) return -1;
  for (let offset = 1; offset <= items.length; offset++) {
    const idx = (currentIndex + offset) % items.length;
    const item = items[idx];
    if ((counts[item.id] ?? 0) < item.count) {
      return idx;
    }
  }
  return -1;
}
