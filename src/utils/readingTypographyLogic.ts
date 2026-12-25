import type { ReadingFontFamily } from '../types/wird';

export interface ReadingFontOption {
  id: ReadingFontFamily;
  nameAr: string;
  shortLabelAr: string;
  styleTagAr: string;
  descriptionAr: string;
  cssStack: string;
  lineHeight: number;
  sampleAyah: string;
  sampleDhikr: string;
}

export const DEFAULT_READING_FONT: ReadingFontFamily = 'amiri';

export const READING_FONT_OPTIONS: readonly ReadingFontOption[] = [
  {
    id: 'amiri',
    nameAr: 'الأميري القرآني',
    shortLabelAr: 'الأميري',
    styleTagAr: 'نسخ تراثي',
    descriptionAr: 'خط المصاحف والمطبعة الأميرية الكلاسيكي — فخامة هادئة للآيات والأدعية',
    cssStack: "'Amiri', 'Geeza Pro', 'Traditional Arabic', Georgia, serif",
    lineHeight: 2.35,
    sampleAyah: '﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ﴾',
    sampleDhikr: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
  },
  {
    id: 'scheherazade',
    nameAr: 'شهرزاد نَسخ',
    shortLabelAr: 'شهرزاد',
    styleTagAr: 'تشكيل فائق الوضوح',
    descriptionAr: 'مصمّم خصيصاً للقرآن والحديث بحروف متّزنة وتشكيل واضح مريح للعين',
    cssStack: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
    lineHeight: 2.48,
    sampleAyah: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
    sampleDhikr: 'سبحان الله وبحمده، سبحان الله العظيم',
  },
  {
    id: 'noto_naskh',
    nameAr: 'نَسخ مطبعي حديث',
    shortLabelAr: 'نَسخ حديث',
    styleTagAr: 'كتب ومقالات',
    descriptionAr: 'نسخ رقمي متوازن للقراءة الطويلة في الأذكار والتفسير وزاد العلم',
    cssStack: "'Noto Naskh Arabic', 'Amiri', Georgia, serif",
    lineHeight: 2.24,
    sampleAyah: '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾',
    sampleDhikr: 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك',
  },
  {
    id: 'ibm_plex',
    nameAr: 'بلكس العربي العصري',
    shortLabelAr: 'عصري هادئ',
    styleTagAr: 'قراءة عصرية صافية',
    descriptionAr: 'خط استوديو حديث عالي التباين، مثالي لشاشات الهاتف والقراءة السريعة',
    cssStack: "'IBM Plex Sans Arabic', 'Cairo', system-ui, sans-serif",
    lineHeight: 2.08,
    sampleAyah: '﴿وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ﴾',
    sampleDhikr: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
  },
] as const;

const VALID_READING_FONTS = new Set<ReadingFontFamily>(
  READING_FONT_OPTIONS.map((opt) => opt.id)
);

export function isValidReadingFontFamily(
  value: unknown
): value is ReadingFontFamily {
  return (
    typeof value === 'string' &&
    VALID_READING_FONTS.has(value as ReadingFontFamily)
  );
}

export function resolveReadingFontOption(
  fontId?: ReadingFontFamily | string | null
): ReadingFontOption {
  if (fontId && isValidReadingFontFamily(fontId)) {
    const found = READING_FONT_OPTIONS.find((opt) => opt.id === fontId);
    if (found) return found;
  }
  return READING_FONT_OPTIONS[0];
}

export function getNextReadingFontId(
  current?: ReadingFontFamily | null
): ReadingFontFamily {
  const currentOpt = resolveReadingFontOption(current);
  const idx = READING_FONT_OPTIONS.findIndex((o) => o.id === currentOpt.id);
  return READING_FONT_OPTIONS[(idx + 1) % READING_FONT_OPTIONS.length].id;
}

export function clampQuranFontSize(size: number): number {
  if (!Number.isFinite(size)) return 24;
  return Math.min(36, Math.max(18, Math.round(size)));
}
