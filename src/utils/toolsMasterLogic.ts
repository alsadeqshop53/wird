import type {
  CardsStudioState,
  FastingKind,
  QadaPrayersState,
  RepentanceHabit,
  ZakatNisabStandard,
  ZakatState,
} from '../types/wird';
import {
  getCairoHijriParts,
  getHijriMonthCalendar,
  KAABA_LAT,
  KAABA_LNG,
  NISAB_GOLD_GRAMS,
  ZAKAT_RATE,
  type HijriMonthCalendarData,
} from './islamicToolsLogic';

export const NISAB_SILVER_GRAMS = 595;

export const DEFAULT_ZAKAT_STATE: ZakatState = {
  hawlDate: undefined,
  hawlHijriNote: undefined,
  records: [],
};

export const DEFAULT_CARDS_STUDIO_STATE: CardsStudioState = {
  favoriteCardIds: [],
  customCards: [],
};

/**
 * Haversine great-circle distance from (lat, lng) to the Holy Kaaba in kilometers.
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(KAABA_LAT - lat);
  const dLng = toRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) *
      Math.cos(toRad(KAABA_LAT)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Checks if live compass heading is aligned within ±toleranceDeg of the Qibla bearing.
 */
export function isAlignedWithQibla(
  qiblaBearing: number,
  compassHeading: number | null,
  toleranceDeg = 5
): boolean {
  if (compassHeading === null || !Number.isFinite(compassHeading)) return false;
  const diff = Math.abs(((qiblaBearing - compassHeading + 540) % 360) - 180);
  return diff <= toleranceDeg;
}

export interface AdvancedZakatInput {
  nisabStandard: ZakatNisabStandard;
  goldPricePerGram24k: number;
  silverPricePerGram: number;
  cashSavings: number;
  goldGrams24k: number;
  goldGrams21k: number;
  goldGrams18k: number;
  silverGrams: number;
  investmentsAndTrade: number;
  immediateDebts: number;
}

export interface AdvancedZakatResult {
  pureGold24kGrams: number;
  goldValue: number;
  silverValue: number;
  grossZakatableWealth: number;
  netZakatableWealth: number;
  nisabThreshold: number;
  nisabLabelAr: string;
  isZakatDue: boolean;
  zakatDueAmount: number;
}

/**
 * Computes comprehensive Sharia Zakat (2.5%) supporting 24K/21K/18K gold karats,
 * silver holdings, and either Gold (85g 24K) or Silver (595g) Nisab standard.
 */
export function calculateAdvancedZakat(
  input: AdvancedZakatInput
): AdvancedZakatResult {
  const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

  const g24 = safe(input.goldGrams24k);
  const g21 = safe(input.goldGrams21k);
  const g18 = safe(input.goldGrams18k);
  const silverG = safe(input.silverGrams);
  const goldPrice = safe(input.goldPricePerGram24k);
  const silverPrice = safe(input.silverPricePerGram);

  // Convert 21K and 18K to pure 24K equivalent grams
  const pureGold24kGrams =
    Math.round((g24 + g21 * (21 / 24) + g18 * (18 / 24)) * 100) / 100;
  const goldValue = pureGold24kGrams * goldPrice;
  const silverValue = silverG * silverPrice;
  const cash = safe(input.cashSavings);
  const investments = safe(input.investmentsAndTrade);
  const debts = safe(input.immediateDebts);

  const grossZakatableWealth = cash + goldValue + silverValue + investments;
  const netZakatableWealth = Math.max(0, grossZakatableWealth - debts);

  const isSilver = input.nisabStandard === 'silver';
  const nisabThreshold = isSilver
    ? NISAB_SILVER_GRAMS * silverPrice
    : NISAB_GOLD_GRAMS * goldPrice;
  const nisabLabelAr = isSilver
    ? 'نصاب الفضة (٥٩٥ جم — أحوط للفقراء)'
    : 'نصاب الذهب (٨٥ جم عيار ٢٤)';

  const isZakatDue =
    nisabThreshold > 0 && netZakatableWealth >= nisabThreshold;
  const zakatDueAmount = isZakatDue
    ? Math.round(netZakatableWealth * ZAKAT_RATE * 100) / 100
    : 0;

  return {
    pureGold24kGrams,
    goldValue: Math.round(goldValue),
    silverValue: Math.round(silverValue),
    grossZakatableWealth: Math.round(grossZakatableWealth),
    netZakatableWealth: Math.round(netZakatableWealth),
    nisabThreshold: Math.round(nisabThreshold),
    nisabLabelAr,
    isZakatDue,
    zakatDueAmount,
  };
}

export function calculateZakatAlFitr(
  householdMembers: number,
  amountPerPerson: number
): { members: number; amountPerPerson: number; totalAmount: number } {
  const members = Math.max(1, Math.min(100, Math.floor(Number(householdMembers) || 1)));
  const perPerson = Math.max(0, Number(amountPerPerson) || 0);
  return {
    members,
    amountPerPerson: perPerson,
    totalAmount: Math.round(members * perPerson * 100) / 100,
  };
}

/**
 * Generates a Hijri month calendar shifted by `monthOffset` months (-12..+12) from referenceDate.
 */
export function getHijriMonthCalendarByOffset(
  monthOffset: number,
  referenceDate: Date = new Date()
): HijriMonthCalendarData {
  const clamped = Math.max(-12, Math.min(12, Math.trunc(monthOffset)));
  if (clamped === 0) return getHijriMonthCalendar(referenceDate);

  const msPerDay = 86_400_000;
  const current = getCairoHijriParts(referenceDate);
  // Jump to ~15th of the target Hijri month safely (avg lunar month 29.53059 days)
  const midCurrentOffsetDays = 15 - current.day;
  const shiftedMs =
    referenceDate.getTime() +
    (midCurrentOffsetDays + Math.round(clamped * 29.53059)) * msPerDay;
  const cal = getHijriMonthCalendar(new Date(shiftedMs));
  // Only mark isToday if it actually matches referenceDate's Hijri year/month/day
  const isSameMonth =
    cal.hijriYear === current.year && cal.hijriMonth === current.month;
  return {
    ...cal,
    days: cal.days.map((d) => ({
      ...d,
      isToday: isSameMonth && d.hijriDay === current.day,
    })),
  };
}

export function computeFastingBreakdown(
  fastedDates: Record<string, FastingKind>
): Record<FastingKind, number> {
  const counts: Record<FastingKind, number> = {
    monday_thursday: 0,
    white_days: 0,
    ramadan_qada: 0,
    shawwal: 0,
    arafah_ashura: 0,
    voluntary: 0,
  };
  for (const kind of Object.values(fastedDates)) {
    if (kind in counts) {
      counts[kind] += 1;
    }
  }
  return counts;
}

export function estimateMissedPrayerDays(
  years: number,
  months: number,
  extraDays: number
): number {
  const y = Math.max(0, Math.min(80, Math.floor(Number(years) || 0)));
  const m = Math.max(0, Math.min(11, Math.floor(Number(months) || 0)));
  const d = Math.max(0, Math.min(365, Math.floor(Number(extraDays) || 0)));
  return Math.min(36500, y * 365 + m * 30 + d);
}

export function computeQadaProgressPct(qada: QadaPrayersState): number {
  const rem =
    (qada.remaining.fajr || 0) +
    (qada.remaining.dhuhr || 0) +
    (qada.remaining.asr || 0) +
    (qada.remaining.maghrib || 0) +
    (qada.remaining.isha || 0);
  const done = Math.max(0, qada.completedTotal || 0);
  const total = rem + done;
  if (total === 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}

export interface RepentanceMilestone {
  currentLabel: string;
  nextTargetDays: number;
  progressPct: number;
  encouragement: string;
}

const REPENTANCE_MILESTONES = [
  { days: 3, label: 'بداية العزيمة (٣ أيام)', encouragement: 'أول ثلاثة أيام أصعبها، وقد كسرت حاجز البداية بعون الله.' },
  { days: 7, label: 'أسبوع من الثبات (٧ أيام)', encouragement: 'أسبوع كامل من مجاهدة النفس؛ ﴿وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا﴾.' },
  { days: 14, label: 'أسبوعان من النقاء (١٤ يوماً)', encouragement: 'بدأ القلب يأنس بالطاعة ويستثقل العودة للذنب — استمر!' },
  { days: 30, label: 'شهر من التحرر (٣٠ يوماً)', encouragement: 'ثلاثون يوماً من النصر على النفس والشيطان؛ احمد الله وسله الثبات.' },
  { days: 40, label: 'محطة الأربعين المباركة (٤٠ يوماً)', encouragement: 'أربعون يوماً تصنع عادة راسخة وقلباً جديداً بإذن الله.' },
  { days: 90, label: 'راسخ القدم (٩٠ يوماً)', encouragement: 'ثلاثة أشهر من الصفاء؛ لا تغتر وثبت قلبك بالذكر والصحبة الصالحة.' },
];

export function getRepentanceMilestone(streakDays: number): RepentanceMilestone {
  const safe = Math.max(0, Math.floor(streakDays));
  let achieved = {
    days: 0,
    label: 'خطوة البداية الصادقة',
    encouragement: 'كل رحلة ثبات تبدأ بيوم واحد صادق بينك وبين الله.',
  };
  let next = REPENTANCE_MILESTONES[0];

  for (let i = 0; i < REPENTANCE_MILESTONES.length; i += 1) {
    if (safe >= REPENTANCE_MILESTONES[i].days) {
      achieved = REPENTANCE_MILESTONES[i];
      next = REPENTANCE_MILESTONES[i + 1] ?? {
        days: safe + 30,
        label: 'ثبات مستمر حتى اللقاء',
        encouragement: achieved.encouragement,
      };
    } else {
      next = REPENTANCE_MILESTONES[i];
      break;
    }
  }

  const span = Math.max(1, next.days - achieved.days);
  const progressPct = Math.min(100, Math.round(((safe - achieved.days) / span) * 100));

  return {
    currentLabel: achieved.label,
    nextTargetDays: next.days,
    progressPct,
    encouragement: achieved.encouragement,
  };
}

export interface HabitDayCell {
  date: string;
  dayNumber: number;
  status: 'clean' | 'slip' | 'none';
}

export function getLast14DaysHabitStrip(
  habit: RepentanceHabit,
  todayCairo: string
): HabitDayCell[] {
  const parts = todayCairo.split('-').map(Number);
  const baseDate =
    parts.length === 3
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0))
      : new Date();
  const cleanSet = new Set(habit.cleanDates);
  const cells: HabitDayCell[] = [];

  for (let offset = 13; offset >= 0; offset -= 1) {
    const d = new Date(baseDate.getTime() - offset * 86_400_000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    const iso = `${y}-${m}-${day}`;
    const status: HabitDayCell['status'] = cleanSet.has(iso)
      ? 'clean'
      : habit.lastSlipDate === iso
        ? 'slip'
        : 'none';
    cells.push({ date: iso, dayNumber: d.getUTCDate(), status });
  }
  return cells;
}

export const ZAKAT_EIGHT_RECIPIENTS = [
  { num: 1, title: 'الفقراء', desc: 'من لا يجدون شيئاً أو يجدون أقل من نصف كفايتهم الأساسية.' },
  { num: 2, title: 'المساكين', desc: 'من يجدون أكثر كفايتهم ولكن لا يكفيهم تماماً لسدّ حاجاتهم الضرورية.' },
  { num: 3, title: 'العاملون عليها', desc: 'السعاة والموظفون الذين يجمعون الزكاة ويوزعونها بإذن ولي الأمر.' },
  { num: 4, title: 'المؤلفة قلوبهم', desc: 'من يُرجى إسلامهم أو تثبيت قلوبهم على الإيمان.' },
  { num: 5, title: 'في الرقاب', desc: 'عتق الرقاب وفكّ أسرى المسلمين.' },
  { num: 6, title: 'الغارمون', desc: 'المدينون العاجزون عن سداد ديونهم في غير معصية أو لإصلاح ذات البين.' },
  { num: 7, title: 'في سبيل الله', desc: 'الجهاد الشرعي ونصرة الدين والدفاع عن الأمة.' },
  { num: 8, title: 'ابن السبيل', desc: 'المسافر المنقطع عن بلده وماله ولو كان غنياً في وطنه.' },
];

export const MIQATS_CATALOG = [
  {
    name: 'ذو الحليفة (أبيار علي)',
    forWhom: 'أهل المدينة المنورة ومن مرّ بطريقهم',
    distanceKm: '٤٢٠ كم من مكة',
  },
  {
    name: 'الجُحفة (رابغ)',
    forWhom: 'أهل مصر والشام والمغرب ومن جاء من جهتهم',
    distanceKm: '١٨٣ كم من مكة',
  },
  {
    name: 'قرن المنازل (السيل الكبير)',
    forWhom: 'أهل نجد والرياض ودول الخليج ومن مرّ بها',
    distanceKm: '٧٥ كم من مكة',
  },
  {
    name: 'يَلَمْلَم (السعدية)',
    forWhom: 'أهل اليمن وجنوب الجزيرة ومن جاء بحراً وجواً من جهتهم',
    distanceKm: '٩٢ كم من مكة',
  },
  {
    name: 'ذات عِرق (الضريبة)',
    forWhom: 'أهل العراق والمشرق ومن مرّ بطريقهم',
    distanceKm: '٩٤ كم من مكة',
  },
];

export const HAJJ_TYPES_COMPARISON = [
  {
    type: 'حج التمتّع (الأفضل والأيسر)',
    niyyah: 'لبّيك اللهم عمرة متمتعاً بها إلى الحج',
    summary:
      'يُحرم بالعمرة وحدها في أشهر الحج، ويطوف ويسعى ويقصّر ويتحلل تماماً، ثم يُحرم بالحج من مكة يوم ٨ ذي الحجة، وعليه هدي.',
  },
  {
    type: 'حج القِران',
    niyyah: 'لبّيك اللهم عمرة وحجاً',
    summary:
      'يُحرم بالعمرة والحج معاً، ويبقى على إحرامه حتى يتحلل يوم النحر (١٠ ذي الحجة)، ويكفيه طواف وسعي واحد، وعليه هدي.',
  },
  {
    type: 'حج الإفراد',
    niyyah: 'لبّيك اللهم حجاً',
    summary:
      'يُحرم بالحج وحده دون عمرة، ويبقى على إحرامه حتى يوم النحر، وليس عليه هدي (وهو مناسب لأهل مكة ومن ضاق وقته).',
  },
];

export const MANASIK_PACKING_ITEMS = [
  { id: 'pack-ihram', label: 'رداء وإزار الإحرام (أو ملابس ساترة مريحة للنساء) + حزام' },
  { id: 'pack-sandals', label: 'نعال مريحة مكشوفة الكعبين للطواف والمشي الطويل' },
  { id: 'pack-scissors', label: 'مقص صغير للتحلل (تقصير الشعر بعد السعي)' },
  { id: 'pack-unscented', label: 'صابون أو مرطب غير معطّر تماماً لفترة الإحرام' },
  { id: 'pack-umbrella', label: 'مظلة شمسية وزجاجة ماء وحقيبة خفيفة للأحذية والمصحف' },
  { id: 'pack-docs', label: 'جواز السفر وتصريح العمرة/الحج وأدوية شخصية ضرورية' },
];

export const WASIYYAH_SHARIA_TEMPLATE = `بسم الله الرحمن الرحيم
هذا ما أوصى به العبد الفقير إلى عفو ربه:
أشهد أن لا إله إلا الله وحده لا شريك له، وأن محمداً عبده ورسوله، وأن عيسى عبد الله ورسوله، وأن الجنة حق والنار حق، وأن الساعة آتية لا ريب فيها وأن الله يبعث من في القبور.

أوصي أهلي وولدي ومن خلّفتُ من بعدي بتقوى الله في السر والعلن، وإصلاح ذات البين، والمحافظة على الصلاة والقرآن وصلة الرحم.
كما أوصي بالمبادرة إلى قضاء ما عليّ من ديون وحقوق للعباد المدوّنة في هذا الدفتر قبل تقسيم التركة، وردّ الأمانات إلى أهلها، وتجهيزي ودفني على سُنّة النبي ﷺ بلا بدعة ولا نياحة، والإكثار من الدعاء والاستغفار لي والصدقة الجارية بما تيسر.`;
