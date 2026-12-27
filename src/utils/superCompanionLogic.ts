import type {
  BirrKinKey,
  CairoPrayerSchedule,
  DailyWirdLog,
  KhatmahProgress,
  ManasikProgress,
  RawatibKey,
  RepentanceHabit,
  RepentanceState,
} from '../types/wird';

export interface RawatibItem {
  key: RawatibKey;
  label: string;
  shortLabel: string;
  rakahs: number;
}

export const RAWATIB_ITEMS: RawatibItem[] = [
  { key: 'fajr_before_2', label: 'ركعتان قبل الفجر', shortLabel: 'سنة الفجر (٢)', rakahs: 2 },
  { key: 'dhuhr_before_4', label: 'أربع قبل الظهر', shortLabel: 'قبل الظهر (٤)', rakahs: 4 },
  { key: 'dhuhr_after_2', label: 'ركعتان بعد الظهر', shortLabel: 'بعد الظهر (٢)', rakahs: 2 },
  { key: 'maghrib_after_2', label: 'ركعتان بعد المغرب', shortLabel: 'بعد المغرب (٢)', rakahs: 2 },
  { key: 'isha_after_2', label: 'ركعتان بعد العشاء', shortLabel: 'بعد العشاء (٢)', rakahs: 2 },
];

export interface DailyIntentionOption {
  id: string;
  title: string;
  intentionPhrase: string;
  hadithAnchor: string;
}

export const DAILY_INTENTIONS: DailyIntentionOption[] = [
  {
    id: 'work_halal',
    title: 'إتقان العمل والرزق الحلال',
    intentionPhrase:
      'نويتُ بعملي وسعيي اليوم إعفاف نفسي وأهلي ونفع الناس وإتقان ما أؤديه ابتغاء وجه الله.',
    hadithAnchor: '«إن الله يحب إذا عمل أحدكم عملًا أن يتقنه» — رواه الطبراني في الأوسط وحسّنه الألباني',
  },
  {
    id: 'seek_ilm',
    title: 'طلب العلم والعمل به',
    intentionPhrase:
      'نويتُ بتعلّمي وقراءتي اليوم رفع الجهل عن نفسي ونفع غيري وسلوك طريق يقرّبني إلى الجنة.',
    hadithAnchor: '«من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة»',
  },
  {
    id: 'parents_kin',
    title: 'برّ الوالدين وإدخال السرور',
    intentionPhrase:
      'نويتُ اليوم برّ والديّ وطيّب الكلام مع أهلي وجبر خواطر من حولي طاعةً لله.',
    hadithAnchor: '«أحب الأعمال إلى الله سرور تدخله على مسلم» — رواه الطبراني وحسّنه الألباني',
  },
  {
    id: 'guard_tongue',
    title: 'حفظ اللسان وسلامة القلب',
    intentionPhrase:
      'نويتُ اليوم صون لساني عن الغيبة والغضب وحفظ قلبي سليمًا من الحسد والغلّ ابتغاء مرضاة الله.',
    hadithAnchor: '«المسلم من سلم المسلمون من لسانه ويده»',
  },
  {
    id: 'gratitude_patience',
    title: 'الشكر في النعمة والصبر في البلاء',
    intentionPhrase:
      'نويتُ أن أعيش يومي شاكرًا لنعم الله صابرًا راضيًا بقضائه موقنًا أن كل أمر المؤمن له خير.',
    hadithAnchor: '«عجبًا لأمر المؤمن إن أمره كله له خير»',
  },
  {
    id: 'habits_to_ibadah',
    title: 'تحويل العادات إلى عبادات',
    intentionPhrase:
      'نويتُ بأكلي وشربي ونومي وراحتي التقوّي على طاعة الله والقيام بحقوق من أعول.',
    hadithAnchor: '«إنما الأعمال بالنيات وإنما لكل امرئ ما نوى»',
  },
];

export interface BirrKinItem {
  key: BirrKinKey;
  label: string;
  shortLabel: string;
}

export const BIRR_KIN_ITEMS: BirrKinItem[] = [
  { key: 'parents_call', label: 'تفقّد الوالدين أو الاتصال بهما بكلمة حانية', shortLabel: 'تفقّد الوالدين' },
  { key: 'parents_dua', label: 'الدعاء للوالدين بالمغفرة والرحمة والعافية', shortLabel: 'الدعاء للوالدين' },
  { key: 'silat_rahim', label: 'صلة رحم (رسالة أو اتصال بقريب أو أخ)', shortLabel: 'صلة رحم' },
  { key: 'kindness_family', label: 'خدمة الأهل وإدخال السرور على أهل البيت', shortLabel: 'إحسان للأهل' },
  { key: 'smile_help', label: 'صدقة أو قضاء حاجة أو كلمة طيبة للناس', shortLabel: 'نفع وإحسان' },
];

export interface SalawatFormula {
  id: 'ibrahimiyyah' | 'short' | 'taslim';
  label: string;
  text: string;
}

export const SALAWAT_FORMULAS: SalawatFormula[] = [
  {
    id: 'short',
    label: 'الصيغة المختصرة',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
  },
  {
    id: 'ibrahimiyyah',
    label: 'الصلاة الإبراهيمية',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
  },
  {
    id: 'taslim',
    label: 'صيغة جامعة',
    text: 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ تَسْلِيمًا كَثِيرًا',
  },
];

export const DEFAULT_REPENTANCE_STATE: RepentanceState = {
  habits: [],
  totalRepentanceSessions: 0,
};

export const DEFAULT_MANASIK_PROGRESS: ManasikProgress = {
  umrahDoneSteps: [],
  hajjDoneSteps: [],
  tawafLap: 0,
  saiLap: 0,
};

export function computeRawatibSummary(
  rawatibDone?: Partial<Record<RawatibKey, boolean>>
): { completedItems: number; totalItems: number; completedRakahs: number; totalRakahs: number } {
  let completedItems = 0;
  let completedRakahs = 0;
  for (const item of RAWATIB_ITEMS) {
    if (rawatibDone?.[item.key]) {
      completedItems += 1;
      completedRakahs += item.rakahs;
    }
  }
  return {
    completedItems,
    totalItems: RAWATIB_ITEMS.length,
    completedRakahs,
    totalRakahs: 12,
  };
}

export interface DhikrBlessingsSummary {
  totalDhikrCountToday: number;
  salawatCountToday: number;
  salawatDivineBlessings: number; // ×10 per authentic Muslim hadith
  estimatedQuranLetters: number; // ~500 letters per prayer-wird/protection passage
  estimatedQuranHasanat: number; // ×10 per authentic Tirmidhi hadith
  tahlilCountToday: number;
}

/**
 * Grounded strictly in authentic Prophetic narrations:
 * - Salawat: «من صلى عليّ واحدة صلى الله عليه بها عشرًا» (مسلم)
 * - Quran recitation: «الحرف بحسنة والحسنة بعشر أمثالها» (الترمذي)
 */
export function computeDhikrBlessingsSummary(
  todayLog: DailyWirdLog,
  khatmah: KhatmahProgress,
  todayCairo: string
): DhikrBlessingsSummary {
  const tahlilCountToday =
    (todayLog.morning_tahlil_count || 0) + (todayLog.evening_tahlil_count || 0);
  const adhkarTaps = Object.values(todayLog.adhkar_counts ?? {}).reduce(
    (sum, n) => sum + (Number(n) || 0),
    0
  );
  const istighfar = todayLog.istighfar_count || 0;
  const salawatCountToday = todayLog.salawat_count || 0;

  const totalDhikrCountToday =
    tahlilCountToday + adhkarTaps + istighfar + salawatCountToday;

  // Authentic minimum letter estimates for core recited passages + today's Khatmah prayer wirds
  let estimatedQuranLetters = 0;
  if (todayLog.ayat_kursi_done) estimatedQuranLetters += 170;
  if (todayLog.baqarah_last3_done) estimatedQuranLetters += 520;
  if (todayLog.falaq_done) estimatedQuranLetters += 71;
  if (todayLog.nas_done) estimatedQuranLetters += 80;
  if (todayLog.mulk_done) estimatedQuranLetters += 1316;
  if (todayLog.kahf_done) estimatedQuranLetters += 6360;

  const prayerWirdsDoneToday =
    khatmah.prayerWirdDate === todayCairo
      ? Object.values(khatmah.prayerWirdDone ?? {}).filter(Boolean).length
      : 0;
  if (prayerWirdsDoneToday > 0) {
    const pagesPerPrayer = Math.max(1, Math.round((khatmah.dailyGoalPages || 20) / 5));
    // Standard Madani Mushaf page averages ~520 Arabic letters
    estimatedQuranLetters += prayerWirdsDoneToday * pagesPerPrayer * 520;
  }

  return {
    totalDhikrCountToday,
    salawatCountToday,
    salawatDivineBlessings: salawatCountToday * 10,
    estimatedQuranLetters,
    estimatedQuranHasanat: estimatedQuranLetters * 10,
    tahlilCountToday,
  };
}

export interface FridayDuaHourStatus {
  isFriday: boolean;
  isActiveNow: boolean;
  hasPassedToday: boolean;
  windowStartAr: string;
  maghribTimeAr: string;
  minutesRemaining: number;
  statusLabelAr: string;
}

function formatMin12Ar(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const suffix = h24 < 12 ? 'ص' : 'م';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const digits = `${h12}:${String(m).padStart(2, '0')}`.replace(
    /\d/g,
    (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]
  );
  return `${digits} ${suffix}`;
}

/**
 * Computes the Blessed Last Hour before Maghrib on Friday (ساعة الاستجابة).
 */
export function calculateFridayDuaHourWindow(
  schedule: CairoPrayerSchedule,
  timeZone: string,
  now: Date = new Date()
): FridayDuaHourStatus {
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  }).format(now);
  const isFriday = weekday === 'Fri';

  const hmParts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const h = Number(hmParts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const m = Number(hmParts.find((p) => p.type === 'minute')?.value ?? '0') % 60;
  const nowMinutes = h * 60 + m;

  const maghrib = schedule.prayers.find((p) => p.key === 'maghrib');
  const maghribMin = maghrib ? maghrib.minutesFromMidnight : 18 * 60;
  const windowStartMin = Math.max(0, maghribMin - 60);

  const windowStartAr = formatMin12Ar(windowStartMin);
  const maghribTimeAr = maghrib ? maghrib.formatted12Ar : formatMin12Ar(maghribMin);

  if (nowMinutes >= windowStartMin && nowMinutes < maghribMin) {
    const rem = maghribMin - nowMinutes;
    return {
      isFriday,
      isActiveNow: true,
      hasPassedToday: false,
      windowStartAr,
      maghribTimeAr,
      minutesRemaining: rem,
      statusLabelAr: isFriday
        ? `أنت الآن داخل ساعة الاستجابة المباركة! متبقي ${rem} دقيقة على أذان المغرب`
        : `وقت ما قبل المغرب المبارك (آخر ساعة قبل المغرب) — متبقي ${rem} دقيقة`,
    };
  }

  if (nowMinutes < windowStartMin) {
    const untilStart = windowStartMin - nowMinutes;
    const hrs = Math.floor(untilStart / 60);
    const mins = untilStart % 60;
    const countdownStr =
      hrs > 0 ? `${hrs} ساعة و ${mins} دقيقة` : `${mins} دقيقة`;
    return {
      isFriday,
      isActiveNow: false,
      hasPassedToday: false,
      windowStartAr,
      maghribTimeAr,
      minutesRemaining: untilStart,
      statusLabelAr: isFriday
        ? `تبدأ ساعة الاستجابة اليوم الساعة ${windowStartAr} (بعد ${countdownStr})`
        : `تبدأ آخر ساعة قبل المغرب الساعة ${windowStartAr} (ويُتحرّى فضلها الأعظم يوم الجمعة)`,
    };
  }

  return {
    isFriday,
    isActiveNow: false,
    hasPassedToday: true,
    windowStartAr,
    maghribTimeAr,
    minutesRemaining: 0,
    statusLabelAr: isFriday
      ? 'انتهت ساعة ما قبل المغرب لليوم؛ تقبّل الله دعاءك، وأبواب السماء مفتوحة كل ليلة في الثلث الأخير'
      : `تكون ساعة الإجابة يوم الجمعة من ${windowStartAr} حتى أذان المغرب (${maghribTimeAr})`,
  };
}

/**
 * Pure date difference in days between two YYYY-MM-DD strings.
 */
export function daysBetweenYmd(startYmd: string, endYmd: string): number {
  const [sy, sm, sd] = startYmd.split('-').map(Number);
  const [ey, em, ed] = endYmd.split('-').map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return 0;
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.max(0, Math.floor((endUtc - startUtc) / 86_400_000));
}

/**
 * Computes current clean streak days for a RepentanceHabit.
 */
export function computeRepentanceStreakDays(
  habit: RepentanceHabit,
  todayCairo: string
): number {
  const anchor = habit.lastSlipDate || habit.startedAt;
  const calendarDays = daysBetweenYmd(anchor, todayCairo);
  const hasTodayClean = habit.cleanDates.includes(todayCairo);
  if (habit.lastSlipDate === todayCairo) {
    return 0;
  }
  return hasTodayClean ? Math.max(1, calendarDays + (habit.lastSlipDate ? 0 : 1)) : calendarDays;
}

export function recordCleanDayOnHabit(
  habit: RepentanceHabit,
  todayCairo: string
): RepentanceHabit {
  const alreadyClean = habit.cleanDates.includes(todayCairo);
  const nextCleanDates = alreadyClean
    ? habit.cleanDates
    : [...habit.cleanDates, todayCairo].sort();
  const nextHabit: RepentanceHabit = {
    ...habit,
    cleanDates: nextCleanDates,
  };
  const streak = computeRepentanceStreakDays(nextHabit, todayCairo);
  return {
    ...nextHabit,
    bestStreakDays: Math.max(habit.bestStreakDays, streak),
  };
}

export function recordCompassionateSlipOnHabit(
  habit: RepentanceHabit,
  todayCairo: string
): RepentanceHabit {
  const prevStreak = computeRepentanceStreakDays(habit, todayCairo);
  return {
    ...habit,
    lastSlipDate: todayCairo,
    cleanDates: habit.cleanDates.filter((d) => d !== todayCairo),
    bestStreakDays: Math.max(habit.bestStreakDays, prevStreak),
    slipCount: (habit.slipCount || 0) + 1,
  };
}
