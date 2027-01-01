import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BookMarked,
  Calculator,
  CalendarDays,
  HandHeart,
  MessageCircleQuestion,
  MoonStar,
  Scale,
  Sparkles,
  Sunrise,
  TentTree,
  Timer,
} from 'lucide-react';
import type { PrayerLocationConfig } from '../../types/wird';
import { MonthlyImsakiyahModal } from '../MonthlyImsakiyahModal';
import {
  DAY_ACTIONS,
  computeKhatmahSummary,
  computeRamadanCountdown,
  countCompletedQadrNights,
  countItikafDone,
  formatArabicNumber,
  getPreviousDayKey,
  parseDayActionsState,
  parseFitrState,
  parseItikafState,
  parseKhatmahState,
  parseQadrState,
  parseTarawihState,
  parseMizanState,
  RAMADAN_DUAS,
  RAMADAN_FAQ,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  type KhatmahState,
  type MizanState,
  type QadrState,
  type TarawihState,
} from '../../data/ramadanData';
import { RamadanDayCompanion } from './RamadanDayCompanion';
import { RamadanDuasView } from './RamadanDuasView';
import { RamadanFaqView } from './RamadanFaqView';
import { RamadanItikafView } from './RamadanItikafView';
import { RamadanKhatmahView } from './RamadanKhatmahView';
import { RamadanMizanView } from './RamadanMizanView';
import { RamadanNightOfQadrView } from './RamadanNightOfQadrView';
import { RamadanTarawihView } from './RamadanTarawihView';
import { RamadanZakatFitrView } from './RamadanZakatFitrView';

/* ------------------------------------------------------------------ */
/* العقد الدقيق — المُصدَّر الرئيسي لقسم رمضان                          */
/* ------------------------------------------------------------------ */

export type RamadanPageKey =
  | 'portal'
  | 'day'
  | 'khatmah'
  | 'tarawih'
  | 'duas'
  | 'qadr'
  | 'fitr'
  | 'mizan'
  | 'itikaf'
  | 'faq';

export interface RamadanSectionProps {
  page: RamadanPageKey;
  /** مفتاح اليوم YYYY-MM-DD بتوقيت الجهاز */
  todayKey: string;
  /** المنطقة الزمنية الحقيقية للجهاز */
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  /** للروابط العابرة مثل 'today-essentials' */
  onNavigateSidebarTarget?: (target: string) => void;
  /** إعدادات الموقع لمواقيت الإمساكية */
  prayerLocation?: PrayerLocationConfig;
  /** إزاحة المواقيت اليدوية بالدقائق */
  prayerOffsetMinutes?: number;
}

/* ------------------------------------------------------------------ */
/* حالات الصفحات الأخرى — أرقام حية للبوابة                            */
/* ------------------------------------------------------------------ */

interface RamadanLiveStats {
  dayPercentToday: number;
  dayDoneToday: number;
  dayTotalToday: number;
  khatmahPercent: number;
  khatmahCompletedJuz: number;
  tarawihYesterdayRakat: number | null;
  tarawihNightsRecorded: number;
  qadrCompletedNights: number;
  fitrDone: boolean;
  fitrMembers: number | null;
  mizanWeeksFilled: number;
  itikafReadyItems: number;
}

function readLiveStats(todayKey: string): RamadanLiveStats {
  const dayActions = parseDayActionsState(readRamadanJson(RAMADAN_LS_KEYS.dayActions));
  const khatmah: KhatmahState = parseKhatmahState(readRamadanJson(RAMADAN_LS_KEYS.khatmah));
  const tarawih: TarawihState = parseTarawihState(readRamadanJson(RAMADAN_LS_KEYS.tarawih));
  const qadr: QadrState = parseQadrState(readRamadanJson(RAMADAN_LS_KEYS.qadr));
  const fitr = parseFitrState(readRamadanJson(RAMADAN_LS_KEYS.fitr));
  const mizan: MizanState = parseMizanState(readRamadanJson(RAMADAN_LS_KEYS.mizan));
  const itikaf = parseItikafState(readRamadanJson(RAMADAN_LS_KEYS.itikaf));

  const todayMarks = dayActions[todayKey] ?? {};
  const totalToday = DAY_ACTIONS.length;
  const doneToday = Object.values(todayMarks).filter(Boolean).length;

  const yesterdayKey = getPreviousDayKey(todayKey);
  const yesterdayRakat = yesterdayKey ? tarawih[yesterdayKey]?.rakat ?? null : null;
  const tarawihNightsRecorded = Object.values(tarawih).filter((r) => r.rakat > 0).length;

  const mizanWeeksFilled = Object.values(mizan).filter(
    (week) => week.note.trim().length > 0 || Object.values(week.scores).some((s) => s >= 0)
  ).length;

  return {
    dayPercentToday: totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0,
    dayDoneToday: doneToday,
    dayTotalToday: totalToday,
    khatmahPercent: computeKhatmahSummary(khatmah).percent,
    khatmahCompletedJuz: computeKhatmahSummary(khatmah).completedJuz,
    tarawihYesterdayRakat: yesterdayRakat,
    tarawihNightsRecorded,
    qadrCompletedNights: countCompletedQadrNights(qadr),
    fitrDone: fitr.done,
    fitrMembers: fitr.members,
    mizanWeeksFilled,
    itikafReadyItems: countItikafDone(itikaf),
  };
}

/* ------------------------------------------------------------------ */
/* الزخرفة الهندسية والهلال                                            */
/* ------------------------------------------------------------------ */

const KhatamPattern: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <pattern id="ramadan-khatam-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
        <g stroke="currentColor" strokeWidth="0.9" opacity="0.55">
          <path d="M30 3 L35 13 L46 8 L42 19 L57 22 L47 30 L57 38 L42 41 L46 52 L35 47 L30 57 L25 47 L14 52 L18 41 L3 38 L13 30 L3 22 L18 19 L14 8 L25 13 Z" />
          <circle cx="30" cy="30" r="6.5" />
          <path d="M0 30 H6 M54 30 H60 M30 0 V6 M30 54 V60" />
        </g>
      </pattern>
    </defs>
    <rect width="120" height="120" fill="url(#ramadan-khatam-pattern)" />
  </svg>
);

const CrescentIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <mask id="ramadan-crescent-mask">
      <rect width="64" height="64" fill="white" />
      <circle cx="41" cy="24" r="19" fill="black" />
    </mask>
    <circle cx="30" cy="32" r="21" fill="#E5C66F" mask="url(#ramadan-crescent-mask)" />
    <circle cx="46" cy="46" r="1.6" fill="#E5C66F" opacity="0.9" />
    <circle cx="53" cy="36" r="1.1" fill="#E5C66F" opacity="0.7" />
    <circle cx="12" cy="14" r="1.1" fill="#E5C66F" opacity="0.7" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* البوابة                                                             */
/* ------------------------------------------------------------------ */

interface PortalSectionCard {
  key: Exclude<RamadanPageKey, 'portal'>;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  testid: string;
  statText: (stats: RamadanLiveStats) => string;
}

const PORTAL_SECTIONS: PortalSectionCard[] = [
  {
    key: 'day',
    title: 'عُدّة اليوم',
    desc: 'أعمال يومك على المواقيت: سحور، صلاة، إفطار، وقيام — بشِبٍّ محفوظ بكل يوم.',
    icon: Sunrise,
    testid: 'ramadan-card-day',
    statText: (s) => `إنجاز اليوم: ${toArabicDigits(s.dayPercentToday)}٪`,
  },
  {
    key: 'khatmah',
    title: 'الختمة الرمضانية',
    desc: '٣٠ جزءًا على مصحف الستين صفحة، بعلامات صفحات وخطط يومية مرنة.',
    icon: BookMarked,
    testid: 'ramadan-card-khatmah',
    statText: (s) => `أُتمَّ ${formatArabicNumber(s.khatmahCompletedJuz)} من ٣٠ جزءًا`,
  },
  {
    key: 'tarawih',
    title: 'التراويح والقيام',
    desc: 'عدّاد ركعات مرن (١١ / ١٣ / ٢٠ / ٢٣ أو مخصص) مع الوتر وتسبيح ما بعد الصلاة.',
    icon: MoonStar,
    testid: 'ramadan-card-tarawih',
    statText: (s) =>
      s.tarawihYesterdayRakat !== null
        ? `ركعات الأمس: ${formatArabicNumber(s.tarawihYesterdayRakat)}`
        : `ليالٍ مسجّلة: ${formatArabicNumber(s.tarawihNightsRecorded)}`,
  },
  {
    key: 'duas',
    title: 'أدعية ومستحبات',
    desc: 'نصوص موثقة بعناية مع المصدر بجانب كل نص — بنسخ ومشاركة نصية.',
    icon: HandHeart,
    testid: 'ramadan-card-duas',
    statText: () => `${formatArabicNumber(RAMADAN_DUAS.length)} نصًّا موثقًا`,
  },
  {
    key: 'qadr',
    title: 'ليلة القدر',
    desc: 'خطة الأيام الفردية العشر الأخيرة: قيام، قرآن، استغفار، ودعاء العفو.',
    icon: Sparkles,
    testid: 'ramadan-card-qadr',
    statText: (s) => `أُتمَّت ${formatArabicNumber(s.qadrCompletedNights)} من ٥ ليالٍ`,
  },
  {
    key: 'fitr',
    title: 'زكاة الفطر والصدقات',
    desc: 'حاسبة الصاع بالكيلوغرامات وتحويلها للمبلغ المالي، وتذكير وقتها.',
    icon: Calculator,
    testid: 'ramadan-card-fitr',
    statText: (s) =>
      s.fitrDone
        ? 'أتممتَ الإخراج بحمد الله'
        : s.fitrMembers !== null
          ? `حساب مؤهَّل لـ ${formatArabicNumber(s.fitrMembers)} أفراد`
          : 'لم تُحسَب بعد',
  },
  {
    key: 'mizan',
    title: 'ميزان الشهر',
    desc: 'محاسبة أسبوعية تأملية بلا فتاوى، مع ملاحظاتك وإحصاءات الشهر.',
    icon: Scale,
    testid: 'ramadan-card-mizan',
    statText: (s) => `أسابيع مسجّلة: ${formatArabicNumber(s.mizanWeeksFilled)} من ٤`,
  },
  {
    key: 'itikaf',
    title: 'الاعتكاف',
    desc: 'سنّة العشر الأواخر: ما يجب أن تعرفه، وقائمة جاهزية تحفظها على جهازك.',
    icon: TentTree,
    testid: 'ramadan-card-itikaf',
    statText: (s) => `جاهزية: ${formatArabicNumber(s.itikafReadyItems)} من ٨` ,
  },
  {
    key: 'faq',
    title: 'أسئلة الصيام الشائعة',
    desc: 'إجابات مبسّطة أمينة للأسئلة التي يكثر سؤالها — مع الدليل حيث يوجد.',
    icon: MessageCircleQuestion,
    testid: 'ramadan-card-faq',
    statText: () => `${formatArabicNumber(RAMADAN_FAQ.length)} سؤالًا مبسّطًا`,
  },
];

const PortalView: React.FC<RamadanSectionProps> = ({
  todayKey,
  deviceTimezone,
  onNavigatePage,
  onNavigateSidebarTarget,
  prayerLocation,
  prayerOffsetMinutes,
}) => {
  const reducedMotion = useReducedMotion();
  const [tick, setTick] = useState(0);
  const [stats, setStats] = useState<RamadanLiveStats>(() => readLiveStats(todayKey));
  const [imsakiyahOpen, setImsakiyahOpen] = useState(false);

  // تحديث الأرقام الحية: عند العودة من صفحة داخلية (إعادة تركيب) وعند كل دقيقة
  useEffect(() => {
    setStats(readLiveStats(todayKey));
    const interval = window.setInterval(() => setTick((t) => t + 1), 60_000);
    return () => window.clearInterval(interval);
  }, [todayKey]);

  const countdown = useMemo(
    () => computeRamadanCountdown(new Date(), deviceTimezone),
    [deviceTimezone, todayKey, tick]
  );

  const monthProgress =
    countdown.phase === 'during' && countdown.hijriDay !== null && countdown.ramadanMonthLength
      ? Math.min(100, Math.round((countdown.hijriDay / countdown.ramadanMonthLength) * 100))
      : countdown.phase === 'after'
        ? 100
        : 0;

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-portal">
      {/* الرأس الزخرفي: نمط هندسي إسلامي + هلال */}
      <motion.section
        {...fade}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        data-testid="ramadan-hero"
        aria-labelledby="ramadan-hero-heading"
        className="relative overflow-hidden rounded-2xl border border-[#E5C66F]/40 sm:rounded-3xl"
        style={{
          background:
            'linear-gradient(155deg, #124E39 0%, #0E3F2E 55%, #0B3226 100%)',
        }}
      >
        <KhatamPattern className="pointer-events-none absolute inset-0 h-full w-full text-[#E5C66F]/12" />
        <div className="relative z-10 flex flex-col items-center gap-3 px-4 py-7 text-center sm:py-9">
          <CrescentIcon className="h-14 w-14 sm:h-16 sm:w-16" />
          <h1
            id="ramadan-hero-heading"
            className="font-quran text-[clamp(1.9rem,7vw,3rem)] font-bold leading-snug text-[#F4EFE4]"
          >
            رمضان
          </h1>
          <p className="max-w-md text-[clamp(0.8rem,3vw,0.95rem)] leading-relaxed text-[#E9DFC4]">
            شهرُ الصيام والقرآن والقيام — رفيقُك الكامل في الشهر: عُدّة يومك، ختمتك، قيامك، أدويتك، وليلةُ قدرٍ تعملُ بالجميع.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#E5C66F]">
            <span className="rounded-full border border-[#E5C66F]/40 px-3 py-1">من «المحرّاب» إلى قلبك</span>
          </div>
        </div>
      </motion.section>

      {/* العدّاد التنازلي وشريط تقدم الشهر */}
      <motion.section
        {...fade}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        data-testid="ramadan-countdown"
        aria-label="العدّاد التنازلي إلى رمضان وتقدم الشهر"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl sm:p-5"
      >
        {countdown.phase === 'during' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]">
                اليوم {formatArabicNumber(countdown.hijriDay ?? 0)} من رمضان
              </p>
              <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                {countdown.hijriLabel ?? 'التقويم الهجري غير متاح'}
              </p>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
              role="progressbar"
              aria-valuenow={monthProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="تقدم الشهر"
              data-testid="ramadan-month-progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-500 dark:from-[#D4AF37] dark:to-[#E5C66F]"
                style={{ width: `${monthProgress}%` }}
              />
            </div>
            <p className="text-[11px] font-semibold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              مرّ على الشهر {toArabicDigits(monthProgress)}٪ — {formatArabicNumber(Math.max(0, (countdown.ramadanMonthLength ?? 30) - (countdown.hijriDay ?? 0)))} يومًا متبقية
            </p>
          </div>
        ) : countdown.phase === 'after' ? (
          <div className="text-center">
            <p className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]">
              أتممتَ العام ببركة الشهر بحمد الله
            </p>
            <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              {countdown.hijriLabel ?? ''} — عُدَّاد السنة القادمة قادمٌ مع اقتراب حلولها
            </p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">متبقٍّ إلى رمضان</p>
            <p
              data-testid="ramadan-countdown-days"
              className="font-quran text-[clamp(2.2rem,9vw,3.2rem)] font-bold leading-tight text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              {countdown.daysToRamadan !== null
                ? formatArabicNumber(countdown.daysToRamadan)
                : '—'}
              <span className="ms-2 text-base font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">يومًا</span>
            </p>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              بحسب التقويم الهجري (أم القرى) بتوقيت جهازك — {countdown.hijriLabel ?? 'التقويم غير متاح'}
            </p>
          </div>
        )}
      </motion.section>

      {/* بطاقة الإفطار: لا نحسب المواقيت بأنفسنا — نحيل إلى بطاقة المواقيت */}
      <motion.section
        {...fade}
        transition={{ duration: 0.34, ease: 'easeOut' }}
        data-testid="ramadan-iftar-time-card"
        className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:rounded-3xl"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Timer className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">وقت الإفطار عند المغرب</p>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              المواقيت الدقيقة لبلدك في بطاقة المواقيت الحية
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="ramadan-open-essentials"
          onClick={() => onNavigateSidebarTarget?.('today-essentials')}
          className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <span>فتح بطاقة المواقيت</span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </motion.section>

      {/* بطاقة الإمساكية الشهرية: جدول ٣٠ يومًا جاهز للطباعة/المشاركة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.36, ease: 'easeOut' }}
        data-testid="ramadan-imsakiyah-card"
        className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:rounded-3xl"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">إمساكية ٣٠ يومًا</p>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              جدول شهر كامل: الإمساك والفجر والمغرب بلدك — يعمل بلا إنترنت
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="ramadan-open-monthly-imsakiyah"
          onClick={() => setImsakiyahOpen(true)}
          className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <span>فتح الإمساكية</span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </motion.section>

      {/* بطاقات الأقسام */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {PORTAL_SECTIONS.map((section, index) => {
          const Icon = section.icon;
          return (
            <motion.button
              key={section.key}
              {...fade}
              transition={{ duration: 0.28, ease: 'easeOut', delay: reducedMotion ? 0 : Math.min(0.18, index * 0.03) }}
              type="button"
              data-testid={section.testid}
              onClick={() => onNavigatePage(section.key)}
              aria-label={`${section.title} — ${section.statText(stats)}`}
              className="sanctuary-card group flex flex-col gap-2 rounded-2xl p-4 text-right transition-transform active:scale-[0.98] sm:rounded-3xl sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="icon-tile shrink-0">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">{section.title}</h2>
                </div>
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#B0891B] transition-transform group-hover:-translate-x-0.5 dark:text-[#D4AF37]" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">{section.desc}</p>
              <p
                data-testid={`${section.testid}-stat`}
                className="mt-auto rounded-lg bg-[#14533D]/8 px-2.5 py-1.5 text-[11px] font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]"
              >
                {section.statText(stats)}
              </p>
            </motion.button>
          );
        })}
      </div>

      <p className="px-1 text-center text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
        كل ما يُسجَّل هنا يبقى على جهازك وحده — لا حساب ولا خادم ولا مشاركة.
      </p>

      {/* الإمساكية الشهرية */}
      {prayerLocation && (
        <MonthlyImsakiyahModal
          isOpen={imsakiyahOpen}
          onClose={() => setImsakiyahOpen(false)}
          location={prayerLocation}
          offsetMinutes={prayerOffsetMinutes ?? 0}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* المُصدَّر الرئيسي: البوابة + موجّه الصفحات                           */
/* ------------------------------------------------------------------ */

export const RamadanSection: React.FC<RamadanSectionProps> = ({
  page,
  todayKey,
  deviceTimezone,
  onNavigatePage,
  onNavigateSidebarTarget,
  prayerLocation,
  prayerOffsetMinutes,
}) => {
  const subProps = {
    todayKey,
    deviceTimezone,
    onNavigatePage,
    onNavigateSidebarTarget,
    prayerLocation,
    prayerOffsetMinutes,
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-1.5 pb-6 sm:px-2">
      {page === 'portal' && (
        <PortalView
          page={page}
          todayKey={todayKey}
          deviceTimezone={deviceTimezone}
          onNavigatePage={onNavigatePage}
          onNavigateSidebarTarget={onNavigateSidebarTarget}
        />
      )}
      {page === 'day' && <RamadanDayCompanion {...subProps} />}
      {page === 'khatmah' && <RamadanKhatmahView {...subProps} />}
      {page === 'tarawih' && <RamadanTarawihView {...subProps} />}
      {page === 'duas' && <RamadanDuasView {...subProps} />}
      {page === 'qadr' && <RamadanNightOfQadrView {...subProps} />}
      {page === 'fitr' && <RamadanZakatFitrView {...subProps} />}
      {page === 'mizan' && <RamadanMizanView {...subProps} />}
      {page === 'itikaf' && <RamadanItikafView {...subProps} />}
      {page === 'faq' && <RamadanFaqView {...subProps} />}
    </div>
  );
};

export default RamadanSection;
