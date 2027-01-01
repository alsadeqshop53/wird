/**
 * بوابات الأقسام — وفق نموذج «السلم»: كل قسم له بوابة خفيفة أنيقة
 * (رأس زخرفي + بطاقة لكل صفحة مستقلة بأرقامها الحية)، وكل بطاقة تنقل
 * إلى صفحتها المستقلة. لا تكديس محتوى — بوابة = خريطة، صفحة = شيء واحد.
 */

import React from 'react';
import {
  BookMarked,
  BookOpen,
  ChevronLeft,
  ClipboardList,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  HeartHandshake,
  HelpCircle,
  Languages,
  Layers,
  Library,
  ListChecks,
  Moon,
  NotebookPen,
  ScrollText,
  Settings,
  Shield,
  Sparkles,
  Sunrise,
  Trophy,
  Users,
} from 'lucide-react';
import type { SidebarTarget } from '../data/sidebarRegistry';
import { resolveSeasonIdentity } from '../utils/seasonalIdentity';
import { pulseHaptic } from '../utils/haptics';
import { formatArabicNumber } from '../utils/wirdLogic';

/* ============================ الهيكل المشترك ============================ */

interface PortalCardData {
  target: SidebarTarget;
  titleAr: string;
  subtitleAr: string;
  icon: React.FC<{ className?: string }>;
  stats?: Array<{ labelAr: string; valueAr: string }>;
  badgeAr?: string;
}

interface PortalShellProps {
  eyebrowAr: string;
  titleAr: string;
  subtitleAr: string;
  cards: PortalCardData[];
  activeTarget?: SidebarTarget | null;
  onNavigateTarget: (target: SidebarTarget) => void;
  testIdPrefix: string;
}

const PortalShell: React.FC<PortalShellProps> = ({
  eyebrowAr,
  titleAr,
  subtitleAr,
  cards,
  activeTarget,
  onNavigateTarget,
  testIdPrefix,
}) => {
  const season = React.useMemo(() => resolveSeasonIdentity(), []);
  return (
    <div className="animate-view-enter space-y-4" data-testid={`${testIdPrefix}-portal`}>
      {/* الرأس الزخرفي */}
      <header className="sanctuary-card relative overflow-hidden rounded-3xl px-5 py-6 sm:px-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
            backgroundSize: '22px 22px',
            color: '#124E39',
          }}
        />
        <div className="relative">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold text-white"
            style={{ backgroundColor: season.accentHex }}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {eyebrowAr}
          </span>
          <h1 className="mt-2.5 font-quran text-2xl font-bold text-[#124E39] sm:text-3xl dark:text-[#E9CE78]">
            {titleAr}
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            {subtitleAr}
          </p>
        </div>
      </header>

      {/* بطاقات الصفحات المستقلة */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const active = card.target === activeTarget;
          return (
            <button
              key={card.target}
              type="button"
              data-testid={`${testIdPrefix}-card-${card.target}`}
              onClick={() => {
                pulseHaptic(true);
                onNavigateTarget(card.target);
              }}
              aria-label={`فتح صفحة ${card.titleAr}`}
              className={`sanctuary-card group flex min-h-[112px] flex-col items-start rounded-2xl px-4 py-3.5 text-right transition-transform active:scale-[0.985] ${
                active ? 'ring-2 ring-[#C9A033]/50' : ''
              }`}
            >
              <div className="flex w-full items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#124E39]/10 text-[#124E39] dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[13.5px] font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {card.titleAr}
                    {card.badgeAr && (
                      <span className="shrink-0 rounded-full bg-[#9A7418]/12 px-1.5 py-0.5 text-[9px] font-bold text-[#9A7418] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                        {card.badgeAr}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {card.subtitleAr}
                  </p>
                </div>
                <ChevronLeft
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#586A63]/50 transition-transform group-hover:-translate-x-0.5 dark:text-[#98ACA5]/50"
                />
              </div>
              {card.stats && card.stats.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {card.stats.map((stat) => (
                    <span
                      key={stat.labelAr}
                      className="rounded-full bg-[#124E39]/8 px-2 py-0.5 text-[10px] font-semibold text-[#14533D] dark:bg-[#E5C66F]/10 dark:text-[#E9CE78]"
                    >
                      {stat.labelAr}: <span className="tabular-nums">{stat.valueAr}</span>
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================ بوابة وِرد اليوم ============================ */

export interface TodayPortalProps {
  onNavigateTarget: (target: SidebarTarget) => void;
  activeTarget?: SidebarTarget | null;
  tahlilCount: number;
  salawatCount: number;
  istighfarCount: number;
  prayersDoneCount: number;
  prayersTotal: number;
}

export const TodayPortalSection: React.FC<TodayPortalProps> = ({
  onNavigateTarget,
  activeTarget,
  tahlilCount,
  salawatCount,
  istighfarCount,
  prayersDoneCount,
  prayersTotal,
}) => (
  <PortalShell
    testIdPrefix="today-portal"
    eyebrowAr="التزام اليوم"
    titleAr="وِرد اليوم"
    subtitleAr="ثلاث صفحات هادئة، لكل واحدة شأنها: أساسياتك الصافية، عاداتك وخلوتك، وسير يومك من الفجر إلى النوم."
    activeTarget={activeTarget}
    onNavigateTarget={onNavigateTarget}
    cards={[
      {
        target: 'today-essentials',
        titleAr: 'الأساسيات الهادئة',
        subtitleAr: 'صلواتك وتهليلك وتحصينك القرآني — تركيز صافٍ بلا مشتتات',
        icon: Sunrise,
        badgeAr: 'يومي',
        stats: [
          { labelAr: 'الصلوات', valueAr: `${formatArabicNumber(prayersDoneCount)}/${formatArabicNumber(prayersTotal)}` },
          { labelAr: 'التهليل', valueAr: formatArabicNumber(tahlilCount) },
        ],
      },
      {
        target: 'today-worship',
        titleAr: 'العادات والخلوة',
        subtitleAr: 'النية اليومية وعاداتك الخاصة والصلاة على النبي والخلوة',
        icon: Heart,
        stats: [{ labelAr: 'الصلاة على النبي', valueAr: formatArabicNumber(salawatCount) }],
      },
      {
        target: 'today-flow',
        titleAr: 'سير اليوم الكامل',
        subtitleAr: 'إيقاع اليوم: الرفيق السريع، إغلاق النوم، بطاقات الأسبوع والبستان',
        icon: Clock,
        stats: [{ labelAr: 'الاستغفار', valueAr: formatArabicNumber(istighfarCount) }],
      },
    ]}
  />
);

/* ============================ بوابة زاد المسلم ============================ */

export interface RecordPortalProps {
  onNavigateTarget: (target: SidebarTarget) => void;
  activeTarget?: SidebarTarget | null;
  streakDays: number;
  lifetimeTotal: number;
  settingsCount: number;
}

export const RecordPortalSection: React.FC<RecordPortalProps> = ({
  onNavigateTarget,
  activeTarget,
  streakDays,
  lifetimeTotal,
  settingsCount,
}) => (
  <PortalShell
    testIdPrefix="record-portal"
    eyebrowAr="زاد المسلم"
    titleAr="أدواتك وسجلّك"
    subtitleAr="صفحتان مستقلتان: كل ما تصنعه وتحسبه في صفحة الأدوات، وكل ما يوثّق ويُضبط في صفحة السجل."
    activeTarget={activeTarget}
    onNavigateTarget={onNavigateTarget}
    cards={[
      {
        target: 'record-tools',
        titleAr: 'الأذكار والمحاسبة',
        subtitleAr: 'القلب والمحاسبة، صيدلية القلب، الجمعة والمواسم، المناسك، التوبة، القبلة والزكاة، استوديو البطاقات',
        icon: Compass,
        stats: [
          { labelAr: 'السلسلة', valueAr: `${formatArabicNumber(streakDays)} يوم` },
          { labelAr: 'إجمالي الأذكار', valueAr: formatArabicNumber(lifetimeTotal) },
        ],
      },
      {
        target: 'record-log',
        titleAr: 'السجل والإعدّادات',
        subtitleAr: 'خريطة الثبات والنسخ الاحتياطي والتنبيهات والخطوط والأصوات',
        icon: Settings,
        stats: [{ labelAr: 'أيام الثبات الموثقة', valueAr: formatArabicNumber(streakDays) }],
      },
    ]}
  />
);

/* ============================ بوابة زاد العلم ============================ */

export interface KnowledgePortalProps {
  onNavigateTarget: (target: SidebarTarget) => void;
  activeTarget?: SidebarTarget | null;
  lessonsDone: number;
  nawawiStudied: number;
  gemsRead: number;
  adabRead: number;
  storiesRead: number;
  sunnahsPracticed: number;
}

export const KnowledgePortalSection: React.FC<KnowledgePortalProps> = ({
  onNavigateTarget,
  activeTarget,
  lessonsDone,
  nawawiStudied,
  gemsRead,
  adabRead,
  storiesRead,
  sunnahsPracticed,
}) => (
  <PortalShell
    testIdPrefix="knowledge-portal"
    eyebrowAr="زاد العلم"
    titleAr="افهم ما تقول"
    subtitleAr="عشرة أقسام، كل قسم صفحته المستقلة: اختر بابه تنل ما فيه بعلمٍ وبيان."
    activeTarget={activeTarget}
    onNavigateTarget={onNavigateTarget}
    cards={[
      {
        target: 'knowledge-lessons',
        titleAr: 'الدروس المتدرجة',
        subtitleAr: 'مسارات علمية من العقيدة إلى المعاملات بترتيب لطيف',
        icon: GraduationCap,
        stats: [{ labelAr: 'دروس أتممتها', valueAr: formatArabicNumber(lessonsDone) }],
      },
      {
        target: 'knowledge-encyclopedia',
        titleAr: 'الموسوعة الشرعية',
        subtitleAr: 'الأخطاء الشائعة، الفروق، الفضائل، الكبائر، والمواريث',
        icon: Layers,
      },
      {
        target: 'knowledge-seerah',
        titleAr: 'السيرة والسنة',
        subtitleAr: 'الخط الزمني النبوي، ٣٠ سنة مهجورة، ٢٨ بطاقة مراجعة',
        icon: ScrollText,
        stats: [{ labelAr: 'سنن مارستها', valueAr: formatArabicNumber(sunnahsPracticed) }],
      },
      {
        target: 'knowledge-nawawi',
        titleAr: 'الأربعون النووية',
        subtitleAr: '٤٢ حديثًا بشرح ميسّر وتتبع للحفظ',
        icon: BookMarked,
        stats: [{ labelAr: 'حفظت/درست', valueAr: `${formatArabicNumber(nawawiStudied)}/٤٢` }],
      },
      {
        target: 'knowledge-gems',
        titleAr: 'الجواهر والقدسية',
        subtitleAr: 'رياض الصالحين والقدسية والشمائل النبوية',
        icon: Sparkles,
        stats: [{ labelAr: 'جوهرة قرأتها', valueAr: formatArabicNumber(gemsRead) }],
      },
      {
        target: 'knowledge-adab',
        titleAr: 'آداب المسلم',
        subtitleAr: 'آداب الطعام والنوم والجار والهاتف يومك كله',
        icon: HeartHandshake,
        stats: [{ labelAr: 'آداب قرأتها', valueAr: formatArabicNumber(adabRead) }],
      },
      {
        target: 'knowledge-stories',
        titleAr: 'قصص الأنبياء والصحابة',
        subtitleAr: 'عبرة وهدى من حياة المرسلين والسابقين',
        icon: Users,
        stats: [{ labelAr: 'قصص قرأتها', valueAr: formatArabicNumber(storiesRead) }],
      },
      {
        target: 'knowledge-worship',
        titleAr: 'أدلة العبادات',
        subtitleAr: 'أدلة فقهية عملية موثقة للطهارة والصلاة والصيام وغيرها',
        icon: ClipboardList,
      },
      {
        target: 'knowledge-qa',
        titleAr: 'سؤال وجواب',
        subtitleAr: 'أسئلة حقيقية بإجابات موثقة من أهل العلم',
        icon: HelpCircle,
      },
      {
        target: 'knowledge-quiz',
        titleAr: 'اختبار العلم',
        subtitleAr: 'أسئلة ممتعة تثبّت ما تعلمت وتكشف ما نسيته',
        icon: Trophy,
      },
    ]}
  />
);

/* ============================ بوابة الأذكار والمكتبة ============================ */

export interface LibraryPortalProps {
  onNavigateTarget: (target: SidebarTarget) => void;
  activeTarget?: SidebarTarget | null;
}

export const LibraryPortalSection: React.FC<LibraryPortalProps> = ({
  onNavigateTarget,
  activeTarget,
}) => (
  <PortalShell
    testIdPrefix="library-portal"
    eyebrowAr="الأذكار والمكتبة"
    titleAr="خزائن الذكر"
    subtitleAr="خمسة أروقة مستقلة: الموسمية والمواقف والسبحة والرقية وأسماء ربك."
    activeTarget={activeTarget}
    onNavigateTarget={onNavigateTarget}
    cards={[
      {
        target: 'library-adhkar',
        titleAr: 'الأذكار الموسمية',
        subtitleAr: 'الصباح والمساء والنوم والمنتظرات بتتبع حي',
        icon: Sunrise,
        badgeAr: 'يومي',
      },
      {
        target: 'library-situations',
        titleAr: 'أذكار المواقف والحالات',
        subtitleAr: 'ذكر جاهز لكل موقف يمر بك',
        icon: ListChecks,
      },
      {
        target: 'library-tasbih',
        titleAr: 'السبحة الحرة',
        subtitleAr: 'تسبيح بلا حدود بأصوات وأهداف لطيفة',
        icon: Flame,
      },
      {
        target: 'library-ruqyah',
        titleAr: 'الرقية الشرعية',
        subtitleAr: 'أبواب الرقية كاملة مع التلاوة والتكرار الذكي',
        icon: Shield,
      },
      {
        target: 'library-names',
        titleAr: 'أسماء الله الحسنى',
        subtitleAr: 'التسعة والتسعون بمعانيها الميسّرة وثمارها',
        icon: BookOpen,
      },
    ]}
  />
);

/* ============================ بوابة الأدعية والمفكرة ============================ */

export interface DuasPortalProps {
  onNavigateTarget: (target: SidebarTarget) => void;
  activeTarget?: SidebarTarget | null;
  journalCount: number;
  belovedCount: number;
}

export const DuasPortalSection: React.FC<DuasPortalProps> = ({
  onNavigateTarget,
  activeTarget,
  journalCount,
  belovedCount,
}) => (
  <PortalShell
    testIdPrefix="duas-portal"
    eyebrowAr="الأدعية والمفكرة"
    titleAr="خزائن السؤال"
    subtitleAr="ست صفحات مستقلة: الجوامع والاستغفار والأوقات والأحباب ومفكرتك."
    activeTarget={activeTarget}
    onNavigateTarget={onNavigateTarget}
    cards={[
      {
        target: 'duas-duas',
        titleAr: 'جوامع الدعاء',
        subtitleAr: 'دعاء لكل حاجة قلبك بمصادر موثقة',
        icon: BookOpen,
      },
      {
        target: 'duas-istighfar',
        titleAr: 'الاستغفار المُقسّم',
        subtitleAr: 'أوراق الاستغفار موزعة على اليوم بذكاء',
        icon: NotebookPen,
      },
      {
        target: 'duas-times',
        titleAr: 'أدعية الأوقات',
        subtitleAr: 'دعاء كل وقت من نهارك وليلك',
        icon: Clock,
      },
      {
        target: 'duas-beloved',
        titleAr: 'أدعية الأحباب',
        subtitleAr: 'دعاء لأهلك وأصحابك وذويك',
        icon: Heart,
        stats: [{ labelAr: 'أحبابك', valueAr: formatArabicNumber(belovedCount) }],
      },
      {
        target: 'duas-journal',
        titleAr: 'مفكرة الدعاء',
        subtitleAr: 'اكتب ما سألتَ ربك وتابع إجابته',
        icon: NotebookPen,
        stats: [{ labelAr: 'مُدخلاتك', valueAr: formatArabicNumber(journalCount) }],
      },
      {
        target: 'duas-tasbih',
        titleAr: 'التسبيح المدروس',
        subtitleAr: 'تسابيح مأثورة بأهداف وعدّاد هادئ',
        icon: Languages,
      },
    ]}
  />
);
