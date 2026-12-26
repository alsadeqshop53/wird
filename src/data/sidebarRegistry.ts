/**
 * خريطة المعلومات لمشروع القائمة الجانبية الخارقة (المرحلة 1).
 * الفصول ← الصفحات ← التفاصيل: كل صفحة هدف حقيقي موجود بالفعل في التطبيق
 * (لا روابط وهمية إطلاقاً)، وكل «تفصيل» يجري تفكيكه إلى صفحة مستقلة في
 * المرحلة 3 وفق خطة التفكيت التدريجي.
 */

export type SidebarTarget =
  | 'today'
  | 'quran'
  | 'library'
  | 'duas'
  | 'knowledge'
  | 'record'
  | 'radio'
  | 'khushu'
  | 'search'
  | 'quick-access';

export const SIDEBAR_TAB_TARGETS: readonly SidebarTarget[] = [
  'today',
  'quran',
  'library',
  'duas',
  'knowledge',
  'record',
];

export const SIDEBAR_OVERLAY_TARGETS: readonly SidebarTarget[] = [
  'radio',
  'khushu',
  'search',
  'quick-access',
];

const ALL_SIDEBAR_TARGETS = new Set<string>([
  ...SIDEBAR_TAB_TARGETS,
  ...SIDEBAR_OVERLAY_TARGETS,
]);

export function isValidSidebarTarget(value: unknown): value is SidebarTarget {
  return typeof value === 'string' && ALL_SIDEBAR_TARGETS.has(value);
}

export type SidebarIconId =
  | 'sparkles'
  | 'book'
  | 'radio-waves'
  | 'heart'
  | 'graduation'
  | 'compass'
  | 'archive';

export interface SidebarDetailNode {
  id: string;
  titleAr: string;
  subtitleAr: string;
}

export interface SidebarPageNode {
  id: string;
  titleAr: string;
  subtitleAr: string;
  target: SidebarTarget;
  /** شارة حية صغيرة (يومي / بث حي / بلا إنترنت) */
  badgeAr?: string;
  /** المستوى الثالث — يجري تفكيكه إلى صفحات مستقلة في المرحلة 3 */
  details: readonly SidebarDetailNode[];
}

export interface SidebarChapterNode {
  id: string;
  titleAr: string;
  subtitleAr: string;
  icon: SidebarIconId;
  pages: readonly SidebarPageNode[];
}

export const SIDEBAR_CHAPTERS: readonly SidebarChapterNode[] = [
  {
    id: 'daily-commitment',
    titleAr: 'التزام اليوم',
    subtitleAr: 'أين أنا؟ وما المطلوب مني اليوم؟',
    icon: 'sparkles',
    pages: [
      {
        id: 'daily-wird',
        titleAr: 'وِرد اليوم',
        subtitleAr: 'طقسك اليوم كاملاً في شاشة واحدة تتجدد كل فجر',
        target: 'today',
        badgeAr: 'يومي',
        details: [
          {
            id: 'daily-wird-tahlil',
            titleAr: 'تهليل اليوم — ١٠٠ مرة',
            subtitleAr: 'عداد لطيف بأصوات وفواصل ذكية',
          },
          {
            id: 'daily-wird-istighfar',
            titleAr: 'الاستغفار المُقسّم',
            subtitleAr: 'يُوزَّع على اليوم حتى لا يثقل عليك',
          },
          {
            id: 'daily-wird-whisper',
            titleAr: 'الذكر التلقائي المُهمَس',
            subtitleAr: 'يظهر في وقته دون أن تطلبه',
          },
        ],
      },
      {
        id: 'prayer-companion',
        titleAr: 'مواقيت الصلاة والتسبيح',
        subtitleAr: 'سجّل صلواتك وسبّح بعد كل صلاة',
        target: 'record',
        badgeAr: 'يومي',
        details: [
          {
            id: 'prayer-companion-log',
            titleAr: 'تسجيل الصلوات الخمس',
            subtitleAr: 'لمسة واحدة لكل صلاة',
          },
          {
            id: 'prayer-companion-tasbih',
            titleAr: 'السبحة الصوتية والهادئة',
            subtitleAr: 'أصوات ناعمة إن أردت، وصمت إن شئت',
          },
        ],
      },
    ],
  },
  {
    id: 'quran-sakina',
    titleAr: 'القرآن والسكينة',
    subtitleAr: 'تلاوة، بث حي، وخشوع يعمل بلا إنترنت',
    icon: 'book',
    pages: [
      {
        id: 'mushaf',
        titleAr: 'المصحف والتلاوة',
        subtitleAr: 'اقرأ واستمع وأعد بالتكرار الذكي لحفظ الحفاظ',
        target: 'quran',
        details: [
          {
            id: 'mushaf-typography',
            titleAr: 'نافذة الخط والطباعة',
            subtitleAr: 'أربعة خطوط مقروءة وأحجام تريح عينك',
          },
          {
            id: 'mushaf-protection',
            titleAr: 'التحصين اليومي',
            subtitleAr: 'آية الكرسي وآيات الحفظ المكتملة',
          },
          {
            id: 'mushaf-repeat',
            titleAr: 'التكرار الصوتي الذكي',
            subtitleAr: 'أعد الآية حتى تثبت في صدرك',
          },
        ],
      },
      {
        id: 'live-radio',
        titleAr: 'إذاعة القرآن الحية',
        subtitleAr: 'بث مباشر على مدار الساعة بمحطات مختارة',
        target: 'radio',
        badgeAr: 'بث حي',
        details: [
          {
            id: 'live-radio-stations',
            titleAr: 'محطات بجودة ثابتة',
            subtitleAr: 'انتقال سليم بين المحطات دون علوق',
          },
          {
            id: 'live-radio-sleep',
            titleAr: 'مؤقّت النوم',
            subtitleAr: 'يُسِلّك ثم يُسكِت البث بلطف',
          },
        ],
      },
      {
        id: 'khushu-ambient',
        titleAr: 'أجواء الخشوع',
        subtitleAr: 'خليط صوتي يعمل بلا إنترنت يهدئ قلبك',
        target: 'khushu',
        badgeAr: 'بلا إنترنت',
        details: [
          {
            id: 'khushu-mixer',
            titleAr: 'مازج الحالات',
            subtitleAr: 'مطر ونجاة وطيور — حسب مزاجك',
          },
          {
            id: 'khushu-sleep',
            titleAr: 'نافس النوم',
            subtitleAr: 'يتلاشى بهدوء بعد الوقت الذي تختاره',
          },
        ],
      },
    ],
  },
  {
    id: 'adhkar-duas',
    titleAr: 'الأذكار والأدعية',
    subtitleAr: 'جُمل مختارة موثقة لكل وقت وحاجة',
    icon: 'heart',
    pages: [
      {
        id: 'adhkar-library',
        titleAr: 'الأذكار الموسمية',
        subtitleAr: 'الصباح، المساء، النوم، والمنتظرات',
        target: 'library',
        details: [
          {
            id: 'adhkar-morning',
            titleAr: 'أذكار الصباح',
            subtitleAr: 'من بعد الفجر حتى الضحى',
          },
          {
            id: 'adhkar-evening',
            titleAr: 'أذكار المساء',
            subtitleAr: 'من بعد العصر حتى الليل',
          },
          {
            id: 'adhkar-sleep',
            titleAr: 'أذكار النوم',
            subtitleAr: 'تحصينك قبل أن تغمض عينيك',
          },
        ],
      },
      {
        id: 'duas-collection',
        titleAr: 'جوامع الدعاء',
        subtitleAr: 'دعاء لكل حاجة قلبك، بمصادر موثقة',
        target: 'duas',
        details: [
          {
            id: 'duas-share',
            titleAr: 'مشاركة بصور جميلة',
            subtitleAr: 'بطاقة أنيقة تشاركها من أي دعاء',
          },
        ],
      },
    ],
  },
  {
    id: 'knowledge-zad',
    titleAr: 'زاد العلم',
    subtitleAr: 'افهم ما تقول، وتعبد بعلمٍ وبيان',
    icon: 'graduation',
    pages: [
      {
        id: 'knowledge-hub',
        titleAr: 'معارف الأذكار والقرآن',
        subtitleAr: 'معاني وفضائل وأحكام مختصرة ميسّرة',
        target: 'knowledge',
        details: [
          {
            id: 'knowledge-meaning',
            titleAr: 'تشريح المعنى',
            subtitleAr: 'شرح ميسّر لكل ذكر تقوله',
          },
        ],
      },
    ],
  },
  {
    id: 'helpers',
    titleAr: 'المساعدات والأدوات',
    subtitleAr: 'وصول سريع وبحث عميق في كل شيء',
    icon: 'compass',
    pages: [
      {
        id: 'quick-access',
        titleAr: 'لوحة الوصول السريع',
        subtitleAr: 'كل شيء في وِرد بضغطة واحدة',
        target: 'quick-access',
        details: [],
      },
      {
        id: 'global-search',
        titleAr: 'البحث الشامل',
        subtitleAr: 'اكتشف كل ما في وِرد بكلمة واحدة',
        target: 'search',
        details: [],
      },
    ],
  },
  {
    id: 'my-archive',
    titleAr: 'سجلي وحفظي',
    subtitleAr: 'بياناتك محفوظة وقابلة للحمل أينما ذهبت',
    icon: 'archive',
    pages: [
      {
        id: 'archive-backup',
        titleAr: 'السجل والنسخ الاحتياطي',
        subtitleAr: 'صدّر أوراقك واحملها إلى أي هاتف جديد',
        target: 'record',
        details: [
          {
            id: 'archive-export',
            titleAr: 'تصدير النسخة الكاملة',
            subtitleAr: 'ملف واحد يشمل كل أوراقك',
          },
          {
            id: 'archive-import',
            titleAr: 'استعادة سليمة',
            subtitleAr: 'فحص صارم قبل الاستيراد لحمايتك',
          },
        ],
      },
    ],
  },
];

export function allSidebarPages(): SidebarPageNode[] {
  const pages: SidebarPageNode[] = [];
  for (const chapter of SIDEBAR_CHAPTERS) {
    pages.push(...(chapter.pages as SidebarPageNode[]));
  }
  return pages;
}

export function findSidebarPage(pageId: string): SidebarPageNode | null {
  if (typeof pageId !== 'string') return null;
  return allSidebarPages().find((page) => page.id === pageId) ?? null;
}

/** التاريخ الهجري لليوم بتوقيت القاهرة — لرأس القائمة الحي */
export function formatHijriTodayAr(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Africa/Cairo',
    }).format(now);
  } catch {
    return '';
  }
}
