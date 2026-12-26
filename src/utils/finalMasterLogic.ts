import type {
  DailyWirdLog,
  UiFontScale,
  VerseAnnotation,
} from '../types/wird';

export type KaffarahKind = 'oath_yamin' | 'ramadan_fidyah' | 'ramadan_intentional';

export interface KaffarahCalculationInput {
  kind: KaffarahKind;
  mealCostPerPerson: number; // local currency for 1 average meal (~1.5kg staple food)
  count: number; // number of oaths or missed days
}

export interface KaffarahCalculationResult {
  kind: KaffarahKind;
  peopleCount: number;
  totalCost: number;
  stapleFoodKg: number;
  fastingAlternativeDays: number | null;
  rulingSummaryAr: string;
}

/**
 * Pure Sharia-grounded Kaffarah & Fidyah estimator:
 * - Oath (كفارة اليمين): Feed 10 poor people (~1.5kg staple or 1 average meal each) per broken oath; if unable, fast 3 days.
 * - Ramadan Fidyah (فدية المريض المزمن/الشيخ الكبير): Feed 1 poor person per missed day (~1.5kg staple or 1 meal).
 * - Intentional Ramadan daytime break (كفارة الإفطار العمد بالجماع): Fast 60 consecutive days; if unable, feed 60 poor people.
 */
export function calculateKaffarahEstimate(
  input: KaffarahCalculationInput
): KaffarahCalculationResult {
  const safeCount = Math.max(1, Math.min(365, Math.floor(Number(input.count) || 1)));
  const safeMealCost = Math.max(0, Number(input.mealCostPerPerson) || 0);

  if (input.kind === 'oath_yamin') {
    const peopleCount = safeCount * 10;
    return {
      kind: input.kind,
      peopleCount,
      totalCost: Math.round(peopleCount * safeMealCost),
      stapleFoodKg: Number((peopleCount * 1.5).toFixed(1)),
      fastingAlternativeDays: safeCount * 3,
      rulingSummaryAr:
        'إطعام عشرة مساكين (أو كسوتهم) عن كل يمين؛ فمن لم يجد فصيام ثلاثة أيام.',
    };
  }

  if (input.kind === 'ramadan_fidyah') {
    const peopleCount = safeCount;
    return {
      kind: input.kind,
      peopleCount,
      totalCost: Math.round(peopleCount * safeMealCost),
      stapleFoodKg: Number((peopleCount * 1.5).toFixed(1)),
      fastingAlternativeDays: null,
      rulingSummaryAr:
        'إطعام مسكين واحد عن كل يوم أفطره الشيخ الكبير أو المريض مرضاً لا يُرجى برؤه (نصف صاع ≈ ١.٥ كجم أو وجبة مشبعة).',
    };
  }

  const peopleCount = safeCount * 60;
  return {
    kind: input.kind,
    peopleCount,
    totalCost: Math.round(peopleCount * safeMealCost),
    stapleFoodKg: Number((peopleCount * 1.5).toFixed(1)),
    fastingAlternativeDays: safeCount * 60,
    rulingSummaryAr:
      'صيام شهرين متتابعين (٦٠ يوماً) عن كل يوم؛ فمن عجز لعذر شرعي فإطعام ستين مسكيناً.',
  };
}

export interface NightClosingChecklistItem {
  key: 'isha' | 'witr' | 'mulk' | 'sleep_adhkar' | 'muhasabah';
  label: string;
  done: boolean;
}

export interface NightClosingSummary {
  isEveningTime: boolean;
  items: NightClosingChecklistItem[];
  doneCount: number;
  totalCount: number;
  percentage: number;
  allDone: boolean;
}

/**
 * Pure summary for the smart Night Closing Card (ختام اليوم قبل النوم).
 */
export function computeNightClosingSummary(
  todayLog: DailyWirdLog,
  cairoHour: number
): NightClosingSummary {
  const isEveningTime = cairoHour >= 19 || cairoHour < 4;
  const sleepAdhkarCount = Object.entries(todayLog.adhkar_counts ?? {}).reduce(
    (sum, [key, val]) => (key.startsWith('slp-') ? sum + (Number(val) || 0) : sum),
    0
  );
  const muhasabahDoneCount = Object.values(todayLog.muhasabah_done ?? {}).filter(
    Boolean
  ).length;

  const items: NightClosingChecklistItem[] = [
    {
      key: 'isha',
      label: 'صلاة العشاء',
      done: Boolean(todayLog.prayers_done?.isha),
    },
    {
      key: 'witr',
      label: 'صلاة الوتر قبل النوم',
      done: Boolean(todayLog.sunnah_done?.witr),
    },
    {
      key: 'mulk',
      label: 'سورة الملك (المنجية)',
      done: Boolean(todayLog.mulk_done),
    },
    {
      key: 'sleep_adhkar',
      label: 'أذكار النوم والوضوء',
      done: sleepAdhkarCount >= 3,
    },
    {
      key: 'muhasabah',
      label: 'محاسبة النفس والاستغفار',
      done: muhasabahDoneCount >= 2 || Boolean(todayLog.muhasabah_done?.repentance),
    },
  ];

  const doneCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  return {
    isEveningTime,
    items,
    doneCount,
    totalCount,
    percentage: Math.round((doneCount / totalCount) * 100),
    allDone: doneCount === totalCount,
  };
}

/**
 * Maps UiFontScale preference to safe root html font-size percentage.
 */
export function getUiFontScalePercent(scale?: UiFontScale): number {
  switch (scale) {
    case 'comfortable':
      return 106;
    case 'large':
      return 112;
    case 'normal':
    default:
      return 100;
  }
}

/**
 * Clamps manual prayer-time offset safely to [-15, +15] minutes.
 */
export function clampPrayerOffsetMinutes(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) return 0;
  return Math.max(-15, Math.min(15, Math.round(raw)));
}

/**
 * Formats all saved Mushaf verse annotations & reflection notes as a clean Arabic .txt document.
 */
export function formatVerseAnnotationsForExport(
  annotations: Record<string, VerseAnnotation>,
  exportedDateAr: string
): string {
  const list = Object.values(annotations).sort((a, b) =>
    a.surahNumber !== b.surahNumber
      ? a.surahNumber - b.surahNumber
      : a.ayahNumber - b.ayahNumber
  );

  const lines: string[] = [
    'دفتر خواطر التدبّر والعلامات القرآنية — تطبيق وِرد',
    `تاريخ التصدير: ${exportedDateAr}`,
    `عدد الآيات المحفوظة: ${list.length}`,
    '========================================',
    '',
  ];

  if (list.length === 0) {
    lines.push('لا توجد خواطر أو علامات مسجّلة حتى الآن.');
  } else {
    for (const item of list) {
      lines.push(`• سورة ${item.surahName} — الآية (${item.ayahNumber})`);
      if (item.versePreview) {
        lines.push(`  ﴿${item.versePreview}﴾`);
      }
      if (item.note && item.note.trim()) {
        lines.push(`  خاطرتي: ${item.note.trim()}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
