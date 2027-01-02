/**
 * خريطة المعلومات لمشروع القائمة الجانبية الخارقة — نموذج «السلم» الكامل.
 * الفصل ← قائمة منسدلة ← كل صنف فيها صفحة مستقلة بذاتها (صفحة = شيء واحد).
 * كل هدف حقيقي موجود فعلاً في التطبيق — لا روابط وهمية إطلاقًا.
 */

import { DEVICE_TIMEZONE } from '../utils/deviceTimezone';

export type SidebarTarget =
  | 'today'
  | 'quran'
  | 'quran-typography'
  | 'library'
  | 'duas'
  | 'knowledge'
  | 'record'
  | 'ramadan'
  | 'radio'
  | 'khushu'
  | 'search'
  | 'quick-access'
  // صفحات وِرد اليوم المستقلة
  | 'today-essentials'
  | 'today-worship'
  | 'today-flow'
  // صفحات زاد المسلم المستقلة
  | 'record-tools'
  | 'record-log'
  // أقسام زاد العلم كصفحات مستقلة
  | 'knowledge-lessons'
  | 'knowledge-encyclopedia'
  | 'knowledge-encyclopedia-mistakes'
  | 'knowledge-encyclopedia-distinctions'
  | 'knowledge-encyclopedia-virtues'
  | 'knowledge-encyclopedia-major-sins'
  | 'knowledge-encyclopedia-mirath'
  | 'knowledge-seerah'
  | 'knowledge-seerah-timeline'
  | 'knowledge-seerah-sunnahs'
  | 'knowledge-seerah-cards'
  | 'knowledge-nawawi'
  | 'knowledge-gems'
  | 'knowledge-adab'
  | 'knowledge-stories'
  | 'knowledge-worship'
  | 'knowledge-qa'
  | 'knowledge-quiz'
  // أقسام المكتبة كصفحات مستقلة
  | 'library-adhkar'
  | 'library-situations'
  | 'library-tasbih'
  | 'library-ruqyah'
  | 'library-names'
  // أقسام الأدعية والمفكرة كصفحات مستقلة
  | 'duas-istighfar'
  | 'duas-tasbih'
  | 'duas-duas'
  | 'duas-times'
  | 'duas-beloved'
  | 'duas-journal'
  // صفحات قسم رمضان المستقلة
  | 'ramadan-day'
  | 'ramadan-khatmah'
  | 'ramadan-tarawih'
  | 'ramadan-duas'
  | 'ramadan-qadr'
  | 'ramadan-fitr'
  | 'ramadan-mizan'
  | 'ramadan-itikaf'
  | 'ramadan-faq'
  // وثبات عميقة داخل صفحة الأذكار والمحاسبة (روابط تفصيلية)
  | 'tools-heart-daily'
  | 'tools-friday'
  | 'tools-manasik'
  | 'tools-repentance'
  | 'tools-finance-qibla'
  | 'tools-cards-studio';

export const SIDEBAR_TAB_TARGETS: readonly SidebarTarget[] = [
  'today',
  'quran',
  'library',
  'duas',
  'knowledge',
  'record',
  'ramadan',
];

export const SIDEBAR_OVERLAY_TARGETS: readonly SidebarTarget[] = [
  'radio',
  'khushu',
  'search',
  'quick-access',
  'quran-typography',
];

/** أهداف صفحات مستقلة داخل التبويبات (سلّم الصفحات) */
export const SIDEBAR_ACTION_TARGETS: readonly SidebarTarget[] = [
  'today-essentials',
  'today-worship',
  'today-flow',
  'record-tools',
  'record-log',
  'knowledge-lessons',
  'knowledge-encyclopedia',
  'knowledge-encyclopedia-mistakes',
  'knowledge-encyclopedia-distinctions',
  'knowledge-encyclopedia-virtues',
  'knowledge-encyclopedia-major-sins',
  'knowledge-encyclopedia-mirath',
  'knowledge-seerah',
  'knowledge-seerah-timeline',
  'knowledge-seerah-sunnahs',
  'knowledge-seerah-cards',
  'knowledge-nawawi',
  'knowledge-gems',
  'knowledge-adab',
  'knowledge-stories',
  'knowledge-worship',
  'knowledge-qa',
  'knowledge-quiz',
  'library-adhkar',
  'library-situations',
  'library-tasbih',
  'library-ruqyah',
  'library-names',
  'duas-istighfar',
  'duas-tasbih',
  'duas-duas',
  'duas-times',
  'duas-beloved',
  'duas-journal',
  'ramadan-day',
  'ramadan-khatmah',
  'ramadan-tarawih',
  'ramadan-duas',
  'ramadan-qadr',
  'ramadan-fitr',
  'ramadan-mizan',
  'ramadan-itikaf',
  'ramadan-faq',
  'tools-heart-daily',
  'tools-friday',
  'tools-manasik',
  'tools-repentance',
  'tools-finance-qibla',
  'tools-cards-studio',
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
  | 'gift'
  | 'moon';

export interface SidebarDetailNode {
  id: string;
  titleAr: string;
  subtitleAr: string;
  /** إن وُجد: الرابط التفصيلي يفتح صفحة مستقلة بذاتها مباشرة */
  target?: SidebarTarget;
}

export interface SidebarPageNode {
  id: string;
  titleAr: string;
  subtitleAr: string;
  target: SidebarTarget;
  /** شارة حية صغيرة (يومي / بث حي / بلا إنترنت / موسم) */
  badgeAr?: string;
  /** روابط عميقة اختيارية داخل الصفحة المستقلة نفسها */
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
        titleAr: 'وِرد اليوم — البوابة',
        subtitleAr: 'خريطة يومك وتقدمك في شاشة واحدة',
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
        ],
      },
      {
        id: 'today-essentials-page',
        titleAr: 'الأساسيات الهادئة',
        subtitleAr: 'صلواتك وتهليلك وتحصينك — صفحة تركيز صافية',
        target: 'today-essentials',
        badgeAr: 'يومي',
        details: [],
      },
      {
        id: 'today-worship-page',
        titleAr: 'العادات والخلوة',
        subtitleAr: 'النية والعادات الخاصة والصلاة على النبي',
        target: 'today-worship',
        details: [],
      },
      {
        id: 'today-flow-page',
        titleAr: 'سير اليوم الكامل',
        subtitleAr: 'إيقاع اليوم من الفجر إلى إغلاق النوم',
        target: 'today-flow',
        details: [],
      },
      {
        id: 'prayer-companion',
        titleAr: 'مواقيت الصلاة والتسبيح',
        subtitleAr: 'سجّل صلواتك وسبّح بعد كل صلاة',
        target: 'record-tools',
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
    subtitleAr: 'جُمل مختارة موثقة لكل وقت وحاجة — كل قسم صفحته',
    icon: 'heart',
    pages: [
      {
        id: 'adhkar-library-portal',
        titleAr: 'بوابة الأذكار والمكتبة',
        subtitleAr: 'مدخل المكتبة كاملة بأرقامها الحية',
        target: 'library',
        details: [],
      },
      {
        id: 'library-adhkar-page',
        titleAr: 'الأذكار الموسمية',
        subtitleAr: 'الصباح، المساء، النوم، والمنتظرات',
        target: 'library-adhkar',
        badgeAr: 'يومي',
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
        id: 'library-situations-page',
        titleAr: 'أذكار المواقف والحالات',
        subtitleAr: 'ذكر لكل موقف يمر بك في يومك',
        target: 'library-situations',
        details: [],
      },
      {
        id: 'library-tasbih-page',
        titleAr: 'السبحة الحرة',
        subtitleAr: 'تسبيح بلا حدود بأصوات وأهداف لطيفة',
        target: 'library-tasbih',
        details: [],
      },
      {
        id: 'library-ruqyah-page',
        titleAr: 'الرقية الشرعية',
        subtitleAr: 'أبواب الرقية كاملة مع التلاوة والتكرار',
        target: 'library-ruqyah',
        details: [],
      },
      {
        id: 'library-names-page',
        titleAr: 'أسماء الله الحسنى',
        subtitleAr: 'التسعة والتسعون بمعانيها الميسّرة',
        target: 'library-names',
        details: [],
      },
      {
        id: 'duas-collection-portal',
        titleAr: 'بوابة الأدعية والمفكرة',
        subtitleAr: 'جوامع الدعاء ومفكرتك الخاصة',
        target: 'duas',
        details: [],
      },
      {
        id: 'duas-duas-page',
        titleAr: 'جوامع الدعاء',
        subtitleAr: 'دعاء لكل حاجة قلبك، بمصادر موثقة',
        target: 'duas-duas',
        details: [
          {
            id: 'duas-share',
            titleAr: 'مشاركة بصور جميلة',
            subtitleAr: 'بطاقة أنيقة تشاركها من أي دعاء',
          },
        ],
      },
      {
        id: 'duas-istighfar-page',
        titleAr: 'الاستغفار المُقسّم',
        subtitleAr: 'أوراق الاستغفار مقسومة على اليوم',
        target: 'duas-istighfar',
        details: [],
      },
      {
        id: 'duas-times-page',
        titleAr: 'أدعية الأوقات',
        subtitleAr: 'دعاء كل وقت من نهارك وليلك',
        target: 'duas-times',
        details: [],
      },
      {
        id: 'duas-beloved-page',
        titleAr: 'أدعية الأحباب',
        subtitleAr: 'دعاء لأهلك وأصحابك وذويك',
        target: 'duas-beloved',
        details: [],
      },
      {
        id: 'duas-journal-page',
        titleAr: 'مفكرة الدعاء',
        subtitleAr: 'اكتب ما سألته ربك وتابعه',
        target: 'duas-journal',
        details: [],
      },
    ],
  },
  {
    id: 'knowledge-zad',
    titleAr: 'زاد العلم',
    subtitleAr: 'افهم ما تقول، وتعبد بعلمٍ وبيان — كل قسم صفحته',
    icon: 'graduation',
    pages: [
      {
        id: 'knowledge-hub',
        titleAr: 'بوابة زاد العلم',
        subtitleAr: 'مدخل الأقسام العشرة بأرقامها الحية',
        target: 'knowledge',
        details: [
          {
            id: 'knowledge-meaning',
            titleAr: 'تشريح المعنى',
            subtitleAr: 'شرح ميسّر لكل ذكر تقوله',
          },
        ],
      },
      {
        id: 'knowledge-lessons-page',
        titleAr: 'الدروس المتدرجة',
        subtitleAr: 'مسارات علمية من العقيدة إلى المعاملات',
        target: 'knowledge-lessons',
        details: [],
      },
      {
        id: 'knowledge-encyclopedia-page',
        titleAr: 'الموسوعة الشرعية',
        subtitleAr: 'أخطاء وفروق وفضائل وكبائر ومواريث',
        target: 'knowledge-encyclopedia',
        details: [
          {
            id: 'knowledge-ency-mistakes',
            titleAr: 'الأخطاء الشائعة',
            subtitleAr: 'تصحيح ما يغلط فيه الناس',
            target: 'knowledge-encyclopedia-mistakes',
          },
          {
            id: 'knowledge-ency-distinctions',
            titleAr: 'الفروق والميزان',
            subtitleAr: 'تمييز المسائل المتشابهة',
            target: 'knowledge-encyclopedia-distinctions',
          },
          {
            id: 'knowledge-ency-virtues',
            titleAr: 'الفضائل',
            subtitleAr: 'أعمال تفوق وأجر أعظم',
            target: 'knowledge-encyclopedia-virtues',
          },
          {
            id: 'knowledge-ency-major-sins',
            titleAr: 'الكبائر',
            subtitleAr: 'تحذير موثق بأدلتها',
            target: 'knowledge-encyclopedia-major-sins',
          },
          {
            id: 'knowledge-ency-mirath',
            titleAr: 'المواريث والنوازل',
            subtitleAr: 'مُبسِّط الأنصبة والحاسبة',
            target: 'knowledge-encyclopedia-mirath',
          },
        ],
      },
      {
        id: 'knowledge-seerah-page',
        titleAr: 'السيرة والسنة',
        subtitleAr: 'خط زمني وسنن مهجورة وبطاقات مراجعة',
        target: 'knowledge-seerah',
        details: [
          {
            id: 'knowledge-seerah-timeline',
            titleAr: 'الخط الزمني النبوي',
            subtitleAr: 'رحلة السيرة من البعثة إلى الوداع',
            target: 'knowledge-seerah-timeline',
          },
          {
            id: 'knowledge-seerah-sunnahs',
            titleAr: 'السنن المهجورة',
            subtitleAr: '٣٠ سنة تُحيي سنتَ النبي ﷺ',
            target: 'knowledge-seerah-sunnahs',
          },
          {
            id: 'knowledge-seerah-cards',
            titleAr: 'بطاقات المراجعة',
            subtitleAr: '٢٨ بطاقة تثبيت للسيرة والسنة',
            target: 'knowledge-seerah-cards',
          },
        ],
      },
      {
        id: 'knowledge-nawawi-page',
        titleAr: 'الأربعون النووية',
        subtitleAr: '٤٢ حديثًا بشرح ميسّر وتتبع للحفظ',
        target: 'knowledge-nawawi',
        details: [],
      },
      {
        id: 'knowledge-gems-page',
        titleAr: 'الجواهر والقدسية',
        subtitleAr: 'رياض الصالحين والقدسية والشمائل',
        target: 'knowledge-gems',
        details: [],
      },
      {
        id: 'knowledge-adab-page',
        titleAr: 'آداب المسلم',
        subtitleAr: 'الطعام والنوم والجار والهاتف وغيرها',
        target: 'knowledge-adab',
        details: [],
      },
      {
        id: 'knowledge-stories-page',
        titleAr: 'قصص الأنبياء والصحابة',
        subtitleAr: 'عبرة وهدى من حياة المرسلين والسابقين',
        target: 'knowledge-stories',
        details: [],
      },
      {
        id: 'knowledge-worship-page',
        titleAr: 'أدلة العبادات',
        subtitleAr: '١٦ دليلًا فقهيًا عمليًا موثَّقًا',
        target: 'knowledge-worship',
        details: [],
      },
      {
        id: 'knowledge-qa-page',
        titleAr: 'سؤال وجواب',
        subtitleAr: 'أسئلتك الحقيقية بإجابات موثقة',
        target: 'knowledge-qa',
        details: [],
      },
      {
        id: 'knowledge-quiz-page',
        titleAr: 'اختبار العلم',
        subtitleAr: 'اختبر ما تعلمت وثبّت أثره',
        target: 'knowledge-quiz',
        details: [],
      },
    ],
  },
  {
    id: 'ramadan-section',
    titleAr: 'رمضان',
    subtitleAr: 'كل ما يحتاجه يومك الرمضاني — بإتقان ولا نسيان',
    icon: 'moon',
    pages: [
      {
        id: 'ramadan-portal',
        titleAr: 'بوابة رمضان',
        subtitleAr: 'العدّاد وخريطة الشهر ووقت الإفطار',
        target: 'ramadan',
        badgeAr: 'موسم',
        details: [],
      },
      {
        id: 'ramadan-day-page',
        titleAr: 'عُدّة اليوم الرمضاني',
        subtitleAr: 'أعمال يومك من السحور إلى القيام بشِب حي',
        target: 'ramadan-day',
        badgeAr: 'يومي',
        details: [],
      },
      {
        id: 'ramadan-khatmah-page',
        titleAr: 'الختمة الرمضانية',
        subtitleAr: '٣٠ جزءًا بخطة مرنة وشهادة إتمام',
        target: 'ramadan-khatmah',
        details: [],
      },
      {
        id: 'ramadan-tarawih-page',
        titleAr: 'التراويح والقيام',
        subtitleAr: 'عدّاد مرن للركعات والوتر والتسبيح',
        target: 'ramadan-tarawih',
        details: [],
      },
      {
        id: 'ramadan-duas-page',
        titleAr: 'أدعية ومستحبات رمضان',
        subtitleAr: 'نصوص موثقة للمصادر بنسخ ومشاركة',
        target: 'ramadan-duas',
        details: [],
      },
      {
        id: 'ramadan-qadr-page',
        titleAr: 'ليلة القدر والعشر الأواخر',
        subtitleAr: 'خطة الليالي الفردية ودعاء العفو',
        target: 'ramadan-qadr',
        details: [],
      },
      {
        id: 'ramadan-fitr-page',
        titleAr: 'زكاة الفطر والصدقات',
        subtitleAr: 'حاسبة الصاع والقيمة بمذكرة الوقت',
        target: 'ramadan-fitr',
        details: [],
      },
      {
        id: 'ramadan-mizan-page',
        titleAr: 'ميزان الشهر',
        subtitleAr: 'محاسبة أسبوعية هادئة بإحصاءات حية',
        target: 'ramadan-mizan',
        details: [],
      },
      {
        id: 'ramadan-itikaf-page',
        titleAr: 'الاعتكاف',
        subtitleAr: 'سنّة العشر الأواخر وقائمة جاهزية محفوظة',
        target: 'ramadan-itikaf',
        details: [],
      },
      {
        id: 'ramadan-faq-page',
        titleAr: 'أسئلة الصيام الشائعة',
        subtitleAr: 'إجابات مبسّطة أمينة مع الدليل حيث يوجد',
        target: 'ramadan-faq',
        details: [],
      },
    ],
  },
  {
    id: 'muslim-zad',
    titleAr: 'زاد المسلم',
    subtitleAr: 'أدواتك وسجلّك — كل نصف صفحته المستقلة',
    icon: 'gift',
    pages: [
      {
        id: 'muslim-zad-portal',
        titleAr: 'بوابة زاد المسلم',
        subtitleAr: 'مدخل الأدوات والسجل بأرقامهما الحية',
        target: 'record',
        details: [],
      },
      {
        id: 'muslim-tools',
        titleAr: 'الأذكار والمحاسبة',
        subtitleAr: 'القلب والمواسم والمناسك والتوبة والزكاة',
        target: 'record-tools',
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
        target: 'record-log',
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
        titleAr: 'ديوان الوصول',
        subtitleAr: 'خريطة السلم كلها بضغطة واحدة',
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
        target: 'record-log',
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

/** التاريخ الهجري لليوم بالمنطقة الزمنية الحقيقية للجهاز — لرأس القائمة الحي */
export function formatHijriTodayAr(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: DEVICE_TIMEZONE,
    }).format(now);
  } catch {
    return '';
  }
}
