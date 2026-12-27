/**
 * خريطة المعلومات لمشروع القائمة الجانبية الخارقة (المرحلة 1).
 * الفصول ← الصفحات ← التفاصيل: كل صفحة هدف حقيقي موجود بالفعل في التطبيق
 * (لا روابط وهمية إطلاقًا)، وكل «تفصيل» يجري تفكيكه إلى صفحة مستقلة في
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
  | 'quick-access'
  | 'today-essentials'
  | 'today-worship'
  | 'tools-heart-daily'
  | 'tools-friday'
  | 'tools-manasik'
  | 'tools-repentance'
  | 'tools-finance-qibla'
  | 'tools-cards-studio'
  | 'tools-log-settings';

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

/** أهداف إجراء حي: تفتح وضعًا أو قسمًا محددًا داخل العرض */
export const SIDEBAR_ACTION_TARGETS: readonly SidebarTarget[] = [
  'today-essentials',
  'today-worship',
  'tools-heart-daily',
  'tools-friday',
  'tools-manasik',
  'tools-repentance',
  'tools-finance-qibla',
  'tools-cards-studio',
  'tools-log-settings',
];

const ALL_SIDEBAR_TARGETS = new Set<string>([
  ...SIDEBAR_TAB_TARGETS,
  ...SIDEBAR_OVERLAY_TARGETS,
  ...SIDEBAR_ACTION_TARGETS,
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
  | 'archive'
  | 'gift';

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
        subtitleAr: 'طقسك اليوم كاملًا في شاشة واحدة تتجدد كل فجر',
        target: 'today',
        badgeAr: 'يومي',
        details: [
          {
            id: 'daily-wird-tahlil',
            titleAr: 'تهليل اليوم — ١٠٠ مرة',
            subtitleAr: 'عدّاد لطيف بأصوات وفواصل ذكية',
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
          {
            id: 'today-essentials-mode',
            titleAr: 'الأساسيات الهادئة',
            subtitleAr: 'وضع تركيز مختصر: صلواتك وتهليلك وتحصينك',
          },
          {
            id: 'today-worship-mode',
            titleAr: 'العادات والخلوة',
            subtitleAr: 'مساحة النية والعادات الخاصة والصلاة على النبي',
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
    id: 'muslim-zad',
    titleAr: 'زاد المسلم',
    subtitleAr: 'قلبك وموسمك ورحلتك ومالك وسجلّك — مفصولة بمكانها',
    icon: 'gift',
    pages: [
      {
        id: 'muslim-tools',
        titleAr: 'الأذكار والمحاسبة',
        subtitleAr: 'أقسام الزاد: القلب والمواسم والمناسك والتوبة والزكاة',
        target: 'tools-heart-daily',
        details: [
          {
            id: 'muslim-heart-daily',
            titleAr: 'القلب والمحاسبة',
            subtitleAr: 'محاسبة يومية لستة أعمال وحالات القلب',
          },
          {
            id: 'muslim-heart-pharmacy',
            titleAr: 'صيدلية القلب',
            subtitleAr: 'اختر حال قلبك تجد وصفة من القرآن والسنة',
          },
          {
            id: 'muslim-friday-seasons',
            titleAr: 'الجمعة والمواسم',
            subtitleAr: 'سنن الجمعة والأيام البيض ومناسبات السنة',
          },
          {
            id: 'muslim-manasik',
            titleAr: 'العمرة والحج',
            subtitleAr: 'دليل مناسك متدرج وقائمة تجهيز قبل السفر',
          },
          {
            id: 'muslim-repentance-privacy',
            titleAr: 'التوبة والوصية',
            subtitleAr: 'عهد توبة متابَع وخاتمة حسنة ووصية عادلة',
          },
          {
            id: 'muslim-finance-qibla',
            titleAr: 'القبلة والزكاة',
            subtitleAr: 'قبلة دقيقة وزكاة محسوبة بفقه ميسّر',
          },
          {
            id: 'muslim-cards-studio',
            titleAr: 'استوديو البطاقات',
            subtitleAr: 'صمّم بطاقات ذكر ودعاء جميلة ومشارِكة',
          },
        ],
      },
      {
        id: 'muslim-log',
        titleAr: 'السجل والإعدّادات',
        subtitleAr: 'سجل الثبات وكل تفضيلاتك في مكان هادئ',
        target: 'tools-log-settings',
        details: [
          {
            id: 'muslim-record-log',
            titleAr: 'سجل الثبات',
            subtitleAr: 'خريطة أيامك: الصلاة والذكر والصيام والسلاسل',
          },
          {
            id: 'muslim-settings-typography',
            titleAr: 'الإعدّادات والخطوط',
            subtitleAr: 'خصّص الخط والأحجام والأصوات والتنبيهات',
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
