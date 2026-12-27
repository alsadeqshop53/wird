import React, { useEffect } from 'react';
import {
  BookMarked,
  BookOpen,
  Calculator,
  Compass,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  LayoutGrid,
  Library,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { GlobalSearchDestination } from '../utils/globalSearchLogic';

interface QuickAccessHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (destination: GlobalSearchDestination) => void;
}

interface QuickShortcut {
  id: string;
  label: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  destination: GlobalSearchDestination;
}

const QUICK_GROUPS: Array<{ title: string; items: QuickShortcut[] }> = [
  {
    title: 'الورد اليومي والقرآن',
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
    title: 'الأذكار والرقية والأدعية',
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
    title: 'الموسوعات الشرعية (زاد العلم)',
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
        subtitle: '١٦ دليلًا فقهيًا عمليًا موثَّقًا',
        icon: BookOpen,
        destination: { tab: 'knowledge', section: 'worship', guideId: 'fasting_advanced' },
      },
    ],
  },
  {
    title: 'الأركان الخاصة والأدوات العملية',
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

export const QuickAccessHubModal: React.FC<QuickAccessHubModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="لوحة الوصول السريع"
      data-testid="quick-access-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sanctuary-card flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5DEC9]/80 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
              لوحة الوصول السريع — كل أقسام التطبيق
            </h2>
          </div>
          <button
            type="button"
            data-testid="quick-access-close-btn"
            aria-label="إغلاق لوحة الوصول السريع"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {QUICK_GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                {group.title}
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`quick-hub-${item.id}`}
                      onClick={() => {
                        onNavigate(item.destination);
                        onClose();
                      }}
                      className="flex min-h-[58px] items-center gap-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-2.5 text-right transition-colors hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412]/80"
                    >
                      <span className="icon-tile h-10 w-10 shrink-0" aria-hidden="true">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
