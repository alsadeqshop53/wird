/**
 * هوية المواسم — الجناح السابع (7-3)
 *
 * يقرأ التاريخ الهجري (تقويم أم القرى من المتصفح نفسه) ويحدّد الموسم
 * الشرعي الحالي، لتتلبس الواجهة زياً هادئاً: شارة باسم الموسم وتلميح
 * عملي قصير، مع لون مميّز راقٍ يُستخدم للشارة فقط دون تغيير الهوية الكاملة.
 *
 * كل التلميحات إما آيات قرآنية أو أحاديث ثابتة معروفة أو توجيهات عمل عامة.
 */
export type SeasonId =
  | 'ramadan_last_ten'
  | 'ramadan'
  | 'eid_al_fitr'
  | 'ashura'
  | 'dhul_hijjah_ten'
  | 'eid_al_adha'
  | 'white_days'
  | 'rajab'
  | 'shaban'
  | 'normal';

export interface SeasonIdentity {
  id: SeasonId;
  labelAr: string;
  hintAr: string;
  accentHex: string;
}

const SEASONS: Record<Exclude<SeasonId, 'normal'>, Omit<SeasonIdentity, 'id'>> = {
  ramadan_last_ten: {
    labelAr: 'العشر الأواخر من رمضان',
    hintAr: 'ليلة القدر خيرٌ من ألف شهر',
    accentHex: '#4A3D8F',
  },
  ramadan: {
    labelAr: 'رمضان — شهر القرآن',
    hintAr: 'شرَف التلاوة والقيام والصدقة',
    accentHex: '#7C5C10',
  },
  eid_al_fitr: {
    labelAr: 'أيام عيد الفطر',
    hintAr: 'التكبير والشكر وصلة الأرحام',
    accentHex: '#12745A',
  },
  ashura: {
    labelAr: 'يوم عاشوراء',
    hintAr: 'صيامه وبرُّ ذوي القربى',
    accentHex: '#8C4A3D',
  },
  dhul_hijjah_ten: {
    labelAr: 'العشر من ذي الحجة',
    hintAr: 'أفعل ما يحبه الله فيها من صلاةٍ وصدقة',
    accentHex: '#9A6A1F',
  },
  eid_al_adha: {
    labelAr: 'أيام عيد الأضحى',
    hintAr: 'التكبير المطلق وأيام التشريق',
    accentHex: '#12745A',
  },
  white_days: {
    labelAr: 'الأيام البيض',
    hintAr: 'ثلاثة أيام يُستحسن صيامها: ١٣ و١٤ و١٥',
    accentHex: '#2E9E6B',
  },
  rajab: {
    labelAr: 'شهر رجب',
    hintAr: 'شهرٌ من الأشهر الحُرم — أكثر فيه من الاستغفار',
    accentHex: '#3E6B8C',
  },
  shaban: {
    labelAr: 'شهر شعبان',
    hintAr: 'استقبل رمضان بالأعمال الصالحة',
    accentHex: '#5E7C3E',
  },
};

let hijriPartsFormatter: Intl.DateTimeFormat | null = null;

function getHijriMonthDay(utcNoon: Date): { month: number; day: number } | null {
  try {
    if (!hijriPartsFormatter) {
      hijriPartsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
        timeZone: 'UTC',
      });
    }
    const parts = hijriPartsFormatter.formatToParts(utcNoon);
    const read = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value);
    const month = read('month');
    const day = read('day');
    if (!month || !day) return null;
    return { month, day };
  } catch {
    return null;
  }
}

export function resolveSeasonIdentity(now: Date = new Date()): SeasonIdentity {
  const normal: SeasonIdentity = { id: 'normal', labelAr: '', hintAr: '', accentHex: '#14533D' };
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) return normal;

  // نضبط الساعة على ظهر UTC للتاريخ المدني نفسه حتى ينتج التاريخ الهجري
  // نفسه على كل الأجهزة بغضّ النظر عن منطقة التوقيت.
  const utcNoon = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0)
  );
  const md = getHijriMonthDay(utcNoon);
  if (!md) return normal;
  const { month, day } = md;

  if (month === 9 && day >= 21) return { id: 'ramadan_last_ten', ...SEASONS.ramadan_last_ten };
  if (month === 9) return { id: 'ramadan', ...SEASONS.ramadan };
  if (month === 10 && day <= 3) return { id: 'eid_al_fitr', ...SEASONS.eid_al_fitr };
  if (month === 1 && (day === 9 || day === 10)) return { id: 'ashura', ...SEASONS.ashura };
  if (month === 12 && day <= 9) return { id: 'dhul_hijjah_ten', ...SEASONS.dhul_hijjah_ten };
  if (month === 12 && day <= 13) return { id: 'eid_al_adha', ...SEASONS.eid_al_adha };
  if (day === 13 || day === 14 || day === 15) {
    // أيام البيض في كل شهر عدا ذي الحجة (تغطيها أيام العيد)
    if (month !== 12) return { id: 'white_days', ...SEASONS.white_days };
  }
  if (month === 7) return { id: 'rajab', ...SEASONS.rajab };
  if (month === 8) return { id: 'shaban', ...SEASONS.shaban };
  return normal;
}
