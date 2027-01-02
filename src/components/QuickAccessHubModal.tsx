import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CalendarDays,
  Compass,
  GraduationCap,
  Heart,
  HeartHandshake,
  HeartPulse,
  LayoutGrid,
  Library,
  Navigation,
  ScrollText,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { formatHijriTodayAr } from '../data/sidebarRegistry';
import type { GlobalSearchDestination } from '../utils/globalSearchLogic';

/* ════════════════════════════════════════════════════════════════════
   دِيوانُ الوصول — اللوحة الفاخرة لكل مقاصد وِرد
   بنية المجموعات والمقصادات محفوظة حرفيًا (لا وجهة حُذفت ولا تبدّلت)،
   والتجديد في الطبقة البصرية فقط: طبقة زخرفية، بطاقة البطل، الحلقة،
   شبكة Bento، وشرائح وصول مباشر بأرقام حيّة.
   ════════════════════════════════════════════════════════════════════ */

type DiwanIcon = React.FC<{ className?: string }>;

interface QuickShortcut {
  id: string;
  label: string;
  subtitle: string;
  icon: DiwanIcon;
  destination: GlobalSearchDestination;
}

interface QuickGroup {
  id: string;
  title: string;
  /** سطر تعريفي هادئ تحت عنوان الباب */
  kicker: string;
  icon: DiwanIcon;
  /** امتداد البطاقة داخل شبكة Bento على الشاشات المتوسطة والكبيرة */
  spanClassName?: string;
  items: QuickShortcut[];
}

export interface QuickAccessResumeCardData {
  titleAr: string;
  subtitleAr?: string;
  destination: GlobalSearchDestination;
  /** هدف السلم الدقيق (مثل today-essentials) — يُمرَّر إلى onResumeNavigate عند توفّره */
  resumeTarget?: string;
}

export interface QuickAccessTodayRingData {
  /** نسبة 0..100 — تُحتّص وتُقرَّب قبل أي عرض */
  percent: number;
  captionAr: string;
}

interface QuickAccessHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (destination: GlobalSearchDestination) => void;
  /** بطاقة «عودًا بحير» — آخر ما كان المستخدم بين يديه */
  resumeCard?: QuickAccessResumeCardData | null;
  /** حلقة تقدّم اليوم (0..100) — داخل بطاقة البطل أو بطاقة مستقلة بدلها */
  todayRing?: QuickAccessTodayRingData | null;
  /** يفتح البحث الشامل؛ إن لم تُمرَّر فلا يظهر حقل البحث أصلًا */
  onOpenSearch?: () => void;
  /** استئناف دقيق عبر سلّم الصفحات — إن وُجد يُفضَّل على destination */
  onResumeNavigate?: (target: string) => void;
}

/* ─────────────────────────── بوابات الديوان ───────────────────────────
   العناصر أدناه منسوخة حرفيًا من اللوحة السابقة: نفس المعرفات، نفس
   النصوص، نفس الأيقونات، ونفس المقصادات بالترتيب ذاته. */

const QUICK_GROUPS: QuickGroup[] = [
  {
    id: 'wird-quran',
    title: 'الورد اليومي والقرآن',
    kicker: 'ابدأ يومك من باب الورد',
    icon: BookOpenCheck,
    items: [
      {
        id: 'qa-today',
        label: 'وِرد اليوم والرواتب',
        subtitle: 'الفروض والسنن والتهليل والخلوة',
        icon: BookOpen,
        destination: { tab: 'today' },
      },
      {
        id: 'qa-mushaf',
        label: 'المصحف والختمة والحفظ',
        subtitle: '١١٤ سورة · أجزاء وأحزاب · تدبّر',
        icon: BookMarked,
        destination: { tab: 'quran' },
      },
      {
        id: 'qa-learn-zero',
        label: 'تعلّم القرآن من الصفر',
        subtitle: '٨ مراحل للمبتدئ + تصحيح الفاتحة + وضع المعلّم',
        icon: GraduationCap,
        destination: { tab: 'quran', directoryTab: 'learn_zero' },
      },
      {
        id: 'qa-sajdah-topics',
        label: 'سجدات التلاوة والموضوعات',
        subtitle: '١٥ سجدة تلاوة · ٨ أبواب موضوعية',
        icon: Compass,
        destination: {
          tab: 'quran',
          directoryTab: 'topics_sajdah',
          topicsSubTab: 'sajdah',
        },
      },
      {
        id: 'qa-kahf',
        label: 'سورة الكهف',
        subtitle: 'فتح مباشر في المصحف',
        icon: Sparkles,
        destination: { tab: 'quran', surahNumber: 18 },
      },
      {
        id: 'qa-mulk',
        label: 'سورة الملك (قبل النوم)',
        subtitle: 'فتح مباشر في المصحف',
        icon: BookMarked,
        destination: { tab: 'quran', surahNumber: 67 },
      },
    ],
  },
  {
    id: 'adhkar-duas',
    title: 'الأذكار والرقية والأدعية',
    kicker: 'حصّن لسانك وقلبك',
    icon: Heart,
    items: [
      {
        id: 'qa-adhkar',
        label: 'أذكار اليوم والليلة',
        subtitle: 'الصباح · المساء · النوم · الصلاة',
        icon: Library,
        destination: { tab: 'library', section: 'adhkar' },
      },
      {
        id: 'qa-ruqyah',
        label: 'موسوعة الرقية الشرعية',
        subtitle: 'الشروط · ٦ خطوات · عدّاد الأدعية',
        icon: ShieldCheck,
        destination: { tab: 'library', section: 'ruqyah' },
      },
      {
        id: 'qa-names',
        label: 'أسماء الله الحسنى',
        subtitle: '٩٩ اسمًا مع المعاني',
        icon: Sparkles,
        destination: { tab: 'library', section: 'names' },
      },
      {
        id: 'qa-duas',
        label: 'الأدعية والمسبحة الحرة',
        subtitle: 'دفتر الأدعية والاستغفار',
        icon: HeartHandshake,
        destination: { tab: 'duas', section: 'duas' },
      },
      {
        id: 'qa-beloved-duas',
        label: 'دعوات لمن أحب بظهر الغيب',
        subtitle: 'الوالدان والأهل مع متابعة يومية',
        icon: HeartPulse,
        destination: { tab: 'duas', section: 'beloved' },
      },
      {
        id: 'qa-dua-times',
        label: 'أوقات استجابة الدعاء',
        subtitle: '٨ أوقات مباركة بدليلها ودعائها',
        icon: Sparkles,
        destination: { tab: 'duas', section: 'times' },
      },
    ],
  },
  {
    id: 'knowledge-zad',
    title: 'الموسوعات الشرعية (زاد العلم)',
    kicker: 'رفوف الديوان العلمية',
    icon: ScrollText,
    spanClassName: 'sm:col-span-2 xl:col-span-3',
    items: [
      {
        id: 'qa-quran-tajweed',
        label: 'علوم القرآن والتجويد الميسّر',
        subtitle: 'النزول · التدبر · النون والميم والمدود',
        icon: BookOpen,
        destination: {
          tab: 'knowledge',
          section: 'lessons',
          track: 'quran_tajweed',
        },
      },
      {
        id: 'qa-usul-keys',
        label: 'مفاتيح العلم (الحديث والقواعد)',
        subtitle: 'مصطلح الحديث · القواعد الخمس · المذاهب',
        icon: GraduationCap,
        destination: {
          tab: 'knowledge',
          section: 'lessons',
          track: 'usul_keys',
        },
      },
      {
        id: 'qa-encyclopedia',
        label: 'الأخطاء الشائعة والفروق والمواريث',
        subtitle: 'تصحيح أخطاء · فروق شرعية · فضائل · كبائر · ميراث',
        icon: Shield,
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'mistakes',
        },
      },
      {
        id: 'qa-mirath-tool',
        label: 'مُبسِّط المواريث والنوازل المعاصرة',
        subtitle: 'حاسبة الأنصبة الأساسية · الأسهم · العمل الحر',
        icon: Calculator,
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'mirath',
        },
      },
      {
        id: 'qa-tazkiyah',
        label: 'التزكية وأعمال القلوب وعلاجها',
        subtitle: 'الإخلاص · التوكل · علاج الكِبر والحسد',
        icon: HeartPulse,
        destination: { tab: 'knowledge', section: 'lessons', track: 'tazkiyah' },
      },
      {
        id: 'qa-family',
        label: 'فقه الأسرة والزواج وتربية الأبناء',
        subtitle: 'الحقوق الزوجية · التربية · إدارة الخلاف',
        icon: HeartHandshake,
        destination: { tab: 'knowledge', section: 'lessons', track: 'family' },
      },
      {
        id: 'qa-seerah-sunnah',
        label: 'السيرة والسنن المهجورة والبطاقات',
        subtitle: 'الخط الزمني · ٣٠ سُنّة · ٢٨ بطاقة مراجعة',
        icon: Sparkles,
        destination: {
          tab: 'knowledge',
          section: 'seerah_sunnah',
          seerahSubTab: 'sunnahs',
        },
      },
      {
        id: 'qa-kaffarah',
        label: 'دليل وحاسبة الكفارات والفدية',
        subtitle: 'كفارة اليمين · فدية الصيام · كفارة الجماع',
        icon: Calculator,
        destination: {
          tab: 'knowledge',
          section: 'worship',
          guideId: 'kaffarah_fidyah',
        },
      },
      {
        id: 'qa-muamalat',
        label: 'فقه المعاملات والمال والعمل',
        subtitle: 'العمل · البيوع · الربا · برّ الوالدين',
        icon: GraduationCap,
        destination: { tab: 'knowledge', section: 'lessons', track: 'muamalat' },
      },
      {
        id: 'qa-gems',
        label: 'رياض الصالحين والقدسية والشمائل',
        subtitle: '٣٢ جوهرة نبوية موثّقة',
        icon: Sparkles,
        destination: { tab: 'knowledge', section: 'gems' },
      },
      {
        id: 'qa-adab',
        label: 'موسوعة آداب المسلم',
        subtitle: 'الطعام · النوم · الجار · الهاتف',
        icon: HeartHandshake,
        destination: { tab: 'knowledge', section: 'adab' },
      },
      {
        id: 'qa-worship-adv',
        label: 'دليل الصيام والمسافر والزكاة',
        subtitle: '١٩ دليلًا فقهيًا عمليًا موثَّقًا',
        icon: BookOpen,
        destination: { tab: 'knowledge', section: 'worship', guideId: 'fasting_advanced' },
      },
    ],
  },
  {
    id: 'special-corners',
    title: 'الأركان الخاصة والأدوات العملية',
    kicker: 'لموسمك ورحلتك ومالك',
    icon: Navigation,
    spanClassName: 'sm:col-span-2 xl:col-span-3',
    items: [
      {
        id: 'qa-friday',
        label: 'ركن يوم الجمعة المتكامل',
        subtitle: 'ساعة الإجابة · السنن الثمان · الكهف',
        icon: Sparkles,
        destination: { tab: 'record', toolsSection: 'friday_seasons' },
      },
      {
        id: 'qa-manasik',
        label: 'دليل العمرة والحج والمناسك',
        subtitle: 'عدّاد الطواف والسعي + الخطوات',
        icon: Compass,
        destination: { tab: 'record', toolsSection: 'manasik' },
      },
      {
        id: 'qa-repentance',
        label: 'متابع التوبة والوصية (سرّي)',
        subtitle: 'ترك العادات السيئة ووصية المسلم',
        icon: Shield,
        destination: { tab: 'record', toolsSection: 'repentance_privacy' },
      },
      {
        id: 'qa-heart',
        label: 'صيدلية القلوب والقبلة والزكاة',
        subtitle: 'إسعاف القلب · القبلة · حاسبة الزكاة',
        icon: HeartPulse,
        destination: { tab: 'record', toolsSection: 'heart_daily' },
      },
      {
        id: 'qa-zakat',
        label: 'القبلة وحاسبة الزكاة والصيام',
        subtitle: 'البوصلة · النصاب · قضاء الصيام',
        icon: Calculator,
        destination: { tab: 'record', toolsSection: 'finance_qibla' },
      },
    ],
  },
];

const TOTAL_DESTINATIONS = QUICK_GROUPS.reduce(
  (sum, group) => sum + group.items.length,
  0
);

/** موضع بطاقة «محضر الديوان» داخل شبكة Bento: بين الباب الثاني والثالث */
const LEDGER_INSERT_INDEX = 2;

/* ─────────────────────── أرقام حيّة من العناوين الفرعية ───────────────────────
   تُستخرج مرة واحدة عند التحميل من نصوص subtitles الموجودة أصلًا — بلا
   أي أرقام مُدخلة يدويًا وبلا تكلفة عند كل عرض. */

const ARABIC_DIGIT_RE = /[٠-٩0-9]/;
const ARABIC_NUM_TOKEN_RE = /^[٠-٩0-9]+\s?\S+/;
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function toArabicDigits(value: number): string {
  return String(value).replace(/[0-9]/g, (digit) =>
    ARABIC_DIGITS.charAt(Number(digit))
  );
}

function extractLiveStat(subtitle: string): string | null {
  if (!subtitle) return null;
  for (const rawSegment of subtitle.split('·')) {
    const segment = rawSegment.trim();
    if (!segment || !ARABIC_DIGIT_RE.test(segment)) continue;
    if (segment.length <= 20) return segment;
    const token = ARABIC_NUM_TOKEN_RE.exec(segment);
    return token && token[0] ? token[0] : null;
  }
  return null;
}

const QUICK_STAT_BY_ID: Readonly<Record<string, string | null>> = (() => {
  const map: Record<string, string | null> = {};
  for (const group of QUICK_GROUPS) {
    for (const item of group.items) {
      map[item.id] = extractLiveStat(item.subtitle);
    }
  }
  return map;
})();

function sanitizeRingPercent(rawPercent: number): number {
  if (!Number.isFinite(rawPercent)) return 0;
  return Math.max(0, Math.min(100, Math.round(rawPercent)));
}

/* ───────────────────────────── حركات الدخول ───────────────────────────── */

const OVERLAY_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } },
};

const PANEL_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.32, ease: 'easeOut' } },
};

const HERO_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { delay: 0.05, duration: 0.3, ease: 'easeOut' } },
};

/** دخول متدرج للأبواب: ~0.03s بين كل بطاقة وأخرى */
const GROUP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + index * 0.03, duration: 0.34, ease: 'easeOut' },
  }),
};

/* ─────────────────────────── الزخرفة الهندسية ─────────────────────────── */

/** نجمة ثمانية (خاتم) — زخرفة ركنية لبطاقة البطل ومحضر الديوان */
const DiwanSeal: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 96 96"
    fill="none"
    className={className}
  >
    <g stroke="currentColor" strokeWidth="1.1">
      <rect x="26" y="26" width="44" height="44" rx="3" />
      <rect
        x="26"
        y="26"
        width="44"
        height="44"
        rx="3"
        transform="rotate(45 48 48)"
      />
      <circle cx="48" cy="48" r="14" strokeDasharray="3 4" />
    </g>
  </svg>
);

/** نمط جِرِهي خفيف يغطي طبقة الديوان كاملة — ساكن تمامًا (بلا تكلفة تمرير) */
const DiwanBackdropPattern: React.FC = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full text-[#124E39]/[0.05] dark:text-[#E5C66F]/[0.05]"
  >
    <defs>
      <pattern
        id="diwan-girih-pattern"
        width="72"
        height="72"
        patternUnits="userSpaceOnUse"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="20" y="20" width="32" height="32" />
          <rect
            x="20"
            y="20"
            width="32"
            height="32"
            transform="rotate(45 36 36)"
          />
          <circle cx="36" cy="36" r="5.5" />
        </g>
        <circle cx="0" cy="0" r="1.5" fill="currentColor" />
        <circle cx="72" cy="0" r="1.5" fill="currentColor" />
        <circle cx="0" cy="72" r="1.5" fill="currentColor" />
        <circle cx="72" cy="72" r="1.5" fill="currentColor" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#diwan-girih-pattern)" />
  </svg>
);

/* ─────────────────────────── حلقة تقدّم اليوم ─────────────────────────── */

const RING_RADIUS = 30;
const RING_VIEWBOX = 76;
const RING_STROKE = 7;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface TodayRingViewProps {
  percent: number;
  variant: 'onHero' | 'onCard';
  reducedMotion: boolean;
}

const TodayRingView = memo(function TodayRingView({
  percent,
  variant,
  reducedMotion,
}: TodayRingViewProps) {
  const safePercent = sanitizeRingPercent(percent);
  const targetOffset =
    RING_CIRCUMFERENCE - (safePercent / 100) * RING_CIRCUMFERENCE;
  const trackClass =
    variant === 'onHero' ? 'text-white/20' : 'text-[#E6DEC8] dark:text-white/10';
  const barClass =
    variant === 'onHero' ? 'text-[#E5C66F]' : 'text-[#124E39] dark:text-[#E5C66F]';
  const valueClass =
    variant === 'onHero'
      ? 'text-[#F4DC90]'
      : 'text-[#124E39] dark:text-[#E9CE78]';

  return (
    <div
      data-testid="quick-access-ring"
      role="img"
      aria-label={`تقدّم اليوم: ${toArabicDigits(safePercent)}٪`}
      className="relative h-[64px] w-[64px] shrink-0"
    >
      <svg
        viewBox={`0 0 ${RING_VIEWBOX} ${RING_VIEWBOX}`}
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={RING_VIEWBOX / 2}
          cy={RING_VIEWBOX / 2}
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={RING_STROKE}
          className={trackClass}
        />
        {reducedMotion ? (
          <circle
            cx={RING_VIEWBOX / 2}
            cy={RING_VIEWBOX / 2}
            r={RING_RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={targetOffset}
            className={barClass}
          />
        ) : (
          <motion.circle
            cx={RING_VIEWBOX / 2}
            cy={RING_VIEWBOX / 2}
            r={RING_RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className={barClass}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-extrabold tabular-nums ${valueClass}`}>
          {toArabicDigits(safePercent)}٪
        </span>
      </div>
    </div>
  );
});

/* ─────────────────────────── شريحة وصول مباشر ─────────────────────────── */

interface QuickShortcutChipProps {
  item: QuickShortcut;
  stat: string | null;
  reducedMotion: boolean;
  onActivate: (destination: GlobalSearchDestination) => void;
}

const QuickShortcutChip = memo(function QuickShortcutChip({
  item,
  stat,
  reducedMotion,
  onActivate,
}: QuickShortcutChipProps) {
  const Icon = item.icon;
  return (
    <motion.button
      type="button"
      data-testid={`quick-access-chip-${item.id}`}
      aria-label={`${item.label} — ${item.subtitle}`}
      onClick={() => onActivate(item.destination)}
      whileTap={reducedMotion ? undefined : { scale: 0.94 }}
      className="flex min-h-[38px] max-w-full items-center gap-1.5 rounded-full border border-[#E5DEC9] bg-white/75 px-3 py-1.5 text-right transition-colors duration-150 hover:border-[#D4AF37]/70 hover:bg-[#F7F1DF] dark:border-white/10 dark:bg-white/[0.045] dark:hover:border-[#D4AF37]/55 dark:hover:bg-white/[0.08]"
    >
      <Icon
        className="h-3.5 w-3.5 shrink-0 text-[#124E39] dark:text-[#E5C66F]"
        aria-hidden="true"
      />
      <span className="min-w-0 truncate text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
        {item.label}
      </span>
      {stat && (
        <span className="shrink-0 rounded-full bg-[#D4AF37]/15 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#8B6A19] dark:text-[#E5C66F]">
          {stat}
        </span>
      )}
    </motion.button>
  );
});

/* ───────────────────────────── بطاقة باب ───────────────────────────── */

interface QuickGroupCardProps {
  group: QuickGroup;
  index: number;
  reducedMotion: boolean;
  onActivate: (destination: GlobalSearchDestination) => void;
}

const QuickGroupCard = memo(function QuickGroupCard({
  group,
  index,
  reducedMotion,
  onActivate,
}: QuickGroupCardProps) {
  const GroupIcon = group.icon;
  return (
    <motion.section
      data-testid={`quick-access-group-${group.id}`}
      aria-labelledby={`quick-access-group-${group.id}-heading`}
      custom={index}
      variants={GROUP_VARIANTS}
      initial={reducedMotion ? false : 'hidden'}
      animate="show"
      className={`relative overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-white/60 p-3.5 shadow-[0_10px_30px_-18px_rgba(10,30,22,0.35)] dark:bg-[#0A1412]/75 ${
        group.spanClassName ?? ''
      }`}
    >
      <header className="flex items-center gap-2.5">
        <span className="icon-tile h-9 w-9 shrink-0" aria-hidden="true">
          <GroupIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h3
            id={`quick-access-group-${group.id}-heading`}
            className="truncate text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]"
          >
            {group.title}
          </h3>
          <p className="truncate text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            {group.kicker}
          </p>
        </div>
      </header>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {group.items.map((item) => (
          <QuickShortcutChip
            key={item.id}
            item={item}
            stat={QUICK_STAT_BY_ID[item.id] ?? null}
            reducedMotion={reducedMotion}
            onActivate={onActivate}
          />
        ))}
      </div>
    </motion.section>
  );
});

/* ───────────────────────────── محضر الديوان ───────────────────────────── */

interface DiwanLedgerCardProps {
  groupsCount: number;
  destinationsCount: number;
  index: number;
  reducedMotion: boolean;
}

const DiwanLedgerCard = memo(function DiwanLedgerCard({
  groupsCount,
  destinationsCount,
  index,
  reducedMotion,
}: DiwanLedgerCardProps) {
  return (
    <motion.div
      data-testid="quick-access-ledger"
      custom={index}
      variants={GROUP_VARIANTS}
      initial={reducedMotion ? false : 'hidden'}
      animate="show"
      className="relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#F8F3E3] via-[#FBF8F0] to-[#F1E9D4] p-4 dark:from-[#0D1C19] dark:via-[#0A1815] dark:to-[#0D1C19] sm:col-span-2 xl:col-span-1"
    >
      <DiwanSeal className="pointer-events-none absolute -bottom-7 -left-7 h-28 w-28 text-[#D4AF37]/[0.14] dark:text-[#E5C66F]/[0.1]" />
      <div className="relative z-10">
        <p className="text-[11px] font-bold tracking-wide text-[#9A7418] dark:text-[#E5C66F]">
          محضر الديوان
        </p>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-xl font-extrabold tabular-nums text-[#124E39] dark:text-[#E9CE78]">
            {toArabicDigits(destinationsCount)}
          </span>
          <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
            مقصدًا مباشرًا في
          </span>
          <span className="text-xl font-extrabold tabular-nums text-[#124E39] dark:text-[#E9CE78]">
            {toArabicDigits(groupsCount)}
          </span>
          <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
            أبواب
          </span>
        </p>
      </div>
      <p className="relative z-10 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
        كل شريحة تنقلك فورًا إلى وجهتك دون وسيط — والديوان يفتح دائمًا على
        آخر ما زرته.
      </p>
    </motion.div>
  );
});

/* ─────────────────────────── بطاقة البطل (عودًا بحير) ─────────────────────────── */

interface HeroAreaProps {
  resumeCard: QuickAccessResumeCardData | null;
  todayRing: QuickAccessTodayRingData | null;
  reducedMotion: boolean;
  onActivate: (destination: GlobalSearchDestination) => void;
  onResumeNavigate?: (target: string) => void;
}

const HeroArea = memo(function HeroArea({
  resumeCard,
  todayRing,
  reducedMotion,
  onActivate,
  onResumeNavigate,
}: HeroAreaProps) {
  /* لا بطل بلا بطاقة عودة ولا حلقة — يبدأ الشبكة مباشرة */
  if (!resumeCard && !todayRing) return null;

  /* بطاقة «عودًا بحير» الذهبية الزمردية — وحلقة اليوم داخلها إن وُجدت */
  if (resumeCard) {
    return (
      <motion.button
        type="button"
        data-testid="quick-access-resume"
        aria-label={`عودًا بحير: ${resumeCard.titleAr}${resumeCard.subtitleAr ? ` — ${resumeCard.subtitleAr}` : ''}`}
        onClick={() => {
          if (resumeCard.resumeTarget && onResumeNavigate) {
            onResumeNavigate(resumeCard.resumeTarget);
          } else {
            onActivate(resumeCard.destination);
          }
        }}
        whileTap={reducedMotion ? undefined : { scale: 0.985 }}
        variants={HERO_VARIANTS}
        initial={reducedMotion ? false : 'hidden'}
        animate="show"
        className="group relative flex w-full items-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-l from-[#0B3227] via-[#14533D] to-[#0B3227] p-4 text-right ring-1 ring-[#D4AF37]/60 sm:gap-4 sm:p-5"
      >
        <DiwanSeal className="pointer-events-none absolute -top-9 -left-9 h-32 w-32 text-[#E5C66F]/[0.13]" />
        <span className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#D4AF37]/[0.12] to-transparent" aria-hidden="true" />

        <span className="relative z-10 min-w-0 flex-1 space-y-1">
          <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#E5C66F]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            عودًا بحير
          </span>
          <span className="block truncate font-quran text-lg font-bold leading-snug text-[#F4EFE4] sm:text-xl">
            {resumeCard.titleAr}
          </span>
          {resumeCard.subtitleAr && (
            <span className="line-clamp-2 block text-xs leading-relaxed text-[#CFE0D6] sm:text-[13px]">
              {resumeCard.subtitleAr}
            </span>
          )}
        </span>

        {todayRing ? (
          <TodayRingView
            percent={todayRing.percent}
            variant="onHero"
            reducedMotion={reducedMotion}
          />
        ) : (
          <span
            aria-hidden="true"
            className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#E5C66F] transition-colors duration-200 group-hover:bg-[#D4AF37]/25"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </span>
        )}
      </motion.button>
    );
  }

  /* بلا بطاقة عودة: بطاقة تقدّم اليوم تحتل الصدارة بدلًا منها */
  if (todayRing) {
    return (
      <motion.div
        data-testid="quick-access-today"
        variants={HERO_VARIANTS}
        initial={reducedMotion ? false : 'hidden'}
        animate="show"
        className="relative flex items-center gap-4 overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-l from-[#F8F3E3] via-[#FDFBF4] to-[#F3EDDD] p-4 dark:border-[#D4AF37]/25 dark:from-[#0D1C19] dark:via-[#0A1815] dark:to-[#0D1C19] sm:p-5"
      >
        <DiwanSeal className="pointer-events-none absolute -top-8 -left-8 h-28 w-28 text-[#D4AF37]/[0.12] dark:text-[#E5C66F]/[0.08]" />
        <div className="relative z-10 flex min-w-0 flex-1 items-center gap-4">
          <TodayRingView
            percent={todayRing.percent}
            variant="onCard"
            reducedMotion={reducedMotion}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wide text-[#9A7418] dark:text-[#E5C66F]">
              محضر اليوم
            </p>
            {todayRing.captionAr && (
              <p className="mt-0.5 truncate text-sm font-bold text-[#15241F] dark:text-[#F4EFE4] sm:text-base">
                {todayRing.captionAr}
              </p>
            )}
            <p className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              تابع ما بدأته — الباب مفتوح لكل مقصد.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
});

/* ═════════════════════════════ الديوان نفسه ═════════════════════════════ */

export const QuickAccessHubModal: React.FC<QuickAccessHubModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  resumeCard = null,
  todayRing = null,
  onOpenSearch,
  onResumeNavigate,
}) => {
  const reducedMotion = Boolean(useReducedMotion());
  const rootRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  /* التاريخ الهجري الحي من سجل القائمة الجانبية — يُحسب عند كل فتح */
  const hijriToday = useMemo(
    () => (isOpen ? formatHijriTodayAr(new Date()) : ''),
    [isOpen]
  );

  const handleActivate = useCallback(
    (destination: GlobalSearchDestination) => {
      onNavigate(destination);
      onClose();
    },
    [onNavigate, onClose]
  );

  /* التركيز على زر الإغلاق أولًا + قفل تمرير الخلفية + إعادة التركيز عند الخروج */
  useEffect(() => {
    if (!isOpen) return;
    const activeElement = document.activeElement;
    restoreFocusRef.current =
      activeElement instanceof HTMLElement ? activeElement : null;
    closeButtonRef.current?.focus();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      const restoreNode = restoreFocusRef.current;
      restoreFocusRef.current = null;
      if (restoreNode && document.contains(restoreNode)) {
        restoreNode.focus();
      }
    };
  }, [isOpen]);

  /* إغلاق بـ Escape + مصيدة تركيز بسيطة على مفتاح Tab */
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = rootRef.current;
      if (!root) return;
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const current = document.activeElement;
      if (!(current instanceof HTMLElement) || !root.contains(current)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey) {
        if (current === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="ديوان الوصول — لوحة الوصول السريع إلى كل أقسام التطبيق"
      data-testid="quick-access-root"
      variants={OVERLAY_VARIANTS}
      initial={reducedMotion ? false : 'hidden'}
      animate="show"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#F7F2E5] via-[#F2ECDC] to-[#EAE1CB] px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:from-[#081512] dark:via-[#0A1815] dark:to-[#15241F] sm:p-5 md:p-6"
    >
      {/* هالتان ساكنتان: وهج ذهبي أعلى اللوحة وزمرد أسفلها */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[42vh] bg-[radial-gradient(70%_100%_at_50%_0%,rgba(212,175,55,0.13),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] bg-[radial-gradient(70%_100%_at_50%_100%,rgba(18,78,57,0.1),transparent_70%)]"
      />
      <DiwanBackdropPattern />

      <motion.div
        variants={PANEL_VARIANTS}
        initial={reducedMotion ? false : 'hidden'}
        animate="show"
        className="relative z-10 my-auto flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-y-auto overscroll-contain rounded-[28px] bg-[#FBF8F0]/95 shadow-[0_24px_80px_-24px_rgba(10,30,22,0.5)] ring-1 ring-[#D4AF37]/35 dark:bg-[#0A1815]/95"
      >
        {/* ── رأس الديوان: مثبت أعلى اللوحة ── */}
        <header className="sticky top-0 z-20 border-b border-[#D4AF37]/25 bg-[#FBF8F0]/85 backdrop-blur-sm dark:bg-[#0A1815]/85">
          {/* زر الإغلاق أول عناصر التبويب في DOM — يُثبَّت بصريًا في الطرف */}
          <div className="flex flex-row-reverse items-start gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
            <button
              ref={closeButtonRef}
              type="button"
              data-testid="quick-access-close-btn"
              aria-label="إغلاق ديوان الوصول"
              onClick={onClose}
              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#586A63] transition-colors duration-150 hover:bg-[#D4AF37]/15 hover:text-[#8B6A19] dark:text-[#98ACA5] dark:hover:bg-[#D4AF37]/15 dark:hover:text-[#E5C66F]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-wide text-[#9A7418] dark:text-[#E5C66F]">
                كلُّ المقاصد في بيتٍ واحد
              </p>
              <h2 className="mt-0.5 font-quran text-2xl font-bold leading-snug text-[#15241F] dark:text-[#F4EFE4] sm:text-[1.7rem]">
                دِيوانُ الوصول
              </h2>
              {hijriToday && (
                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5] sm:text-xs">
                  <CalendarDays
                    className="h-3.5 w-3.5 shrink-0 text-[#9A7418] dark:text-[#E5C66F]"
                    aria-hidden="true"
                  />
                  <span className="truncate tabular-nums">{hijriToday}</span>
                </p>
              )}
              <span
                aria-hidden="true"
                className="mt-2 block h-[3px] w-16 rounded-full bg-gradient-to-l from-transparent via-[#D4AF37] to-transparent"
              />
            </div>
          </div>

          {/* شريط البحث المثبت — لا يظهر إلا إذا مُرِّر onOpenSearch */}
          {onOpenSearch && (
            <div className="px-4 pb-3.5 pt-3 sm:px-6">
              <button
                type="button"
                data-testid="quick-access-search-chip"
                aria-label="فتح البحث الشامل في كل أقسام التطبيق"
                onClick={onOpenSearch}
                className="flex min-h-[46px] w-full items-center gap-2.5 rounded-2xl border border-[#D4AF37]/40 bg-white/70 px-4 text-right transition-colors duration-150 hover:border-[#D4AF37]/80 hover:bg-[#F7F1DF] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
              >
                <Search
                  className="h-4 w-4 shrink-0 text-[#124E39] dark:text-[#E5C66F]"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  ابحث في كل شيء…
                </span>
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]/70"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </header>

        {/* ── صحن الديوان: البطل ثم شبكة Bento ── */}
        <div className="flex-1 space-y-3 px-4 pb-7 pt-4 sm:px-6">
          <HeroArea
            resumeCard={resumeCard}
            todayRing={todayRing}
            reducedMotion={reducedMotion}
            onActivate={handleActivate}
            onResumeNavigate={onResumeNavigate}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {QUICK_GROUPS.map((group, index) => (
              <React.Fragment key={group.id}>
                {index === LEDGER_INSERT_INDEX && (
                  <DiwanLedgerCard
                    groupsCount={QUICK_GROUPS.length}
                    destinationsCount={TOTAL_DESTINATIONS}
                    index={LEDGER_INSERT_INDEX}
                    reducedMotion={reducedMotion}
                  />
                )}
                <QuickGroupCard
                  group={group}
                  index={index}
                  reducedMotion={reducedMotion}
                  onActivate={handleActivate}
                />
              </React.Fragment>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
