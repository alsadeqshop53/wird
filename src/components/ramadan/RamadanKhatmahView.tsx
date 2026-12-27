import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookMarked,
  Check,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  computeKhatmahSummary,
  formatArabicNumber,
  JUZ_PAGE_LENGTHS,
  JUZ_START_PAGES,
  KHATMAH_PLANS,
  parseKhatmahState,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  TOTAL_JUZ,
  TOTAL_MUSHAF_PAGES,
  writeRamadanJson,
  type KhatmahJuzStatus,
  type KhatmahState,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanKhatmahViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

const STATUS_META: Record<KhatmahJuzStatus, { label: string; chipClass: string }> = {
  idle: {
    label: 'لم يبدأ',
    chipClass: 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]',
  },
  active: {
    label: 'جارٍ',
    chipClass: 'border-[#D4AF37]/45 bg-[#D4AF37]/12 text-[#B0891B] dark:border-[#D4AF37]/35 dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]',
  },
  done: {
    label: 'أُتمّ',
    chipClass: 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12 text-[#14533D] dark:border-[#4AD295]/35 dark:bg-[#4AD295]/12 dark:text-[#4AD295]',
  },
};

function persistKhatmah(next: KhatmahState): void {
  writeRamadanJson(RAMADAN_LS_KEYS.khatmah, next);
}

export const RamadanKhatmahView: React.FC<RamadanKhatmahViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<KhatmahState>(() =>
    parseKhatmahState(readRamadanJson(RAMADAN_LS_KEYS.khatmah))
  );
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null);
  const [planId, setPlanId] = useState<string>(KHATMAH_PLANS[0]?.id ?? 'juz_a_day');

  useEffect(() => {
    setState(parseKhatmahState(readRamadanJson(RAMADAN_LS_KEYS.khatmah)));
  }, [todayKey]);

  const summary = useMemo(() => computeKhatmahSummary(state), [state]);
  const plan = KHATMAH_PLANS.find((p) => p.id === planId) ?? KHATMAH_PLANS[0];

  const cycleStatus = (juz: number) => {
    setState((prev) => {
      const current = prev.juzState[juz] ?? 'idle';
      const nextStatus: KhatmahJuzStatus =
        current === 'idle' ? 'active' : current === 'active' ? 'done' : 'idle';
      const length = JUZ_PAGE_LENGTHS[juz - 1] ?? 20;
      const next: KhatmahState = {
        juzState: { ...prev.juzState, [juz]: nextStatus },
        pagesDone: {
          ...prev.pagesDone,
          [juz]: nextStatus === 'done' ? length : nextStatus === 'idle' ? 0 : prev.pagesDone[juz] ?? 0,
        },
      };
      persistKhatmah(next);
      return next;
    });
  };

  const adjustPages = (juz: number, delta: number) => {
    setState((prev) => {
      const length = JUZ_PAGE_LENGTHS[juz - 1] ?? 20;
      const current = prev.pagesDone[juz] ?? 0;
      const nextValue = Math.max(0, Math.min(length, current + delta));
      const wasIdle = (prev.juzState[juz] ?? 'idle') === 'idle';
      const next: KhatmahState = {
        juzState: {
          ...prev.juzState,
          [juz]: nextValue >= length ? 'done' : 'active',
        },
        pagesDone: { ...prev.pagesDone, [juz]: nextValue },
      };
      if (wasIdle && nextValue === 0) {
        next.juzState[juz] = 'idle';
      }
      persistKhatmah(next);
      return next;
    });
  };

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };
  const isComplete = summary.completedJuz >= TOTAL_JUZ;

  return (
    <div className="space-y-4" data-testid="ramadan-khatmah-view">
      {/* رأس الصفحة الداخلية */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="ramadan-back-to-portal"
          onClick={() => onNavigatePage('portal')}
          aria-label="العودة إلى بوابة رمضان"
          className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>عودة إلى بوابة رمضان</span>
        </button>
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* التقدم الكلي */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-khatmah-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-khatmah-progress"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <BookMarked className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 id="ramadan-khatmah-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
              الختمة الرمضانية
            </h1>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              ٣٠ جزءًا على مصحف المدينة المعتاد ({formatArabicNumber(TOTAL_MUSHAF_PAGES)} صفة تقريبًا) — بقراءة ٢٠ صفحة يوميًا تصل للختمة في الشهر.
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">أجزاء مكتملة</p>
            <p data-testid="ramadan-khatmah-done-count" className="mt-0.5 text-lg font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              {formatArabicNumber(summary.completedJuz)} / ٣٠
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">صفحات مقروءة</p>
            <p className="mt-0.5 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
              {formatArabicNumber(summary.pagesRead)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">النسبة الكلية</p>
            <p data-testid="ramadan-khatmah-percent" className="mt-0.5 text-lg font-bold text-[#2E9E6B] tabular-nums dark:text-[#4AD295]">
              {toArabicDigits(summary.percent)}٪
            </p>
          </div>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
          role="progressbar"
          aria-valuenow={summary.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="نسبة تقدم الختمة الكلية"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-300 dark:from-[#D4AF37] dark:to-[#E5C66F]"
            style={{ width: `${summary.percent}%` }}
          />
        </div>
      </motion.section>

      {/* الخطة اليومية المرنة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-khatmah-plan-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-khatmah-plan"
      >
        <h2 id="ramadan-khatmah-plan-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
          خطة يومية مقترحة (مرنة — لا إلزام)
        </h2>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {KHATMAH_PLANS.map((p) => (
            <button
              key={p.id}
              type="button"
              data-testid={`ramadan-khatmah-plan-${p.id}`}
              aria-pressed={planId === p.id}
              onClick={() => setPlanId(p.id)}
              className={`min-h-[42px] rounded-xl px-3.5 text-xs font-bold transition-colors ${
                planId === p.id
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
          {plan.id === 'two_juz_a_day'
            ? 'جزءان يوميًا (نحو ٤٠ صفحة) تُختم بهما الختمة في نحو ١٥ يومًا — لبعض الناس ختمتان في الشهر، وبعضهم يكمل واحدة بوقت أوسع. وزِّع الصفحات كما يسرُّك: بعد الفرج أو قبل النوم.'
            : 'جزء واحد يوميًا (نحو ٢٠ صفحة): أربعة أقرار من خمس صفحات — بعد الفجر، وبعد الظهر، وبعد العصر، وبعد المغرب مثلًا. وزِّعها كما يسرُّك.'}
        </p>
      </motion.section>

      {/* شبكة الأجزاء */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-label="شبكة الأجزاء الثلاثين"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-khatmah-grid"
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {Array.from({ length: TOTAL_JUZ }, (_, index) => index + 1).map((juz) => {
            const status = state.juzState[juz] ?? 'idle';
            const meta = STATUS_META[status];
            const start = JUZ_START_PAGES[juz - 1] ?? 0;
            const length = JUZ_PAGE_LENGTHS[juz - 1] ?? 20;
            return (
              <button
                key={juz}
                type="button"
                data-testid={`ramadan-khatmah-juz-${juz}`}
                aria-label={`الجزء ${juz}: ${meta.label}`}
                aria-pressed={selectedJuz === juz}
                onClick={() => setSelectedJuz((prev) => (prev === juz ? null : juz))}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition-colors ${
                  selectedJuz === juz
                    ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50'
                    : meta.chipClass
                }`}
              >
                <span className="font-quran text-xl font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  {formatArabicNumber(juz)}
                </span>
                <span className="text-[10px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                  ص {toArabicDigits(start)}–{toArabicDigits(start + length - 1)}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                    status === 'done'
                      ? 'bg-[#2E9E6B]/15 text-[#14533D] dark:bg-[#4AD295]/15 dark:text-[#4AD295]'
                      : status === 'active'
                        ? 'bg-[#D4AF37]/15 text-[#B0891B] dark:bg-[#D4AF37]/18 dark:text-[#E9CE78]'
                        : 'bg-[#5B6B65]/8 text-[#5B6B65] dark:bg-white/8 dark:text-[#9EB0AA]'
                  }`}
                >
                  {status === 'done' && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* لوح تفاصيل الجزء المحدد */}
        {selectedJuz !== null && (
          <div
            className="mt-3 rounded-2xl border border-[#D4AF37]/40 bg-[#FAF8F5] p-3.5 dark:bg-[#0A1412]/80"
            data-testid="ramadan-khatmah-juz-detail"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                الجزء {formatArabicNumber(selectedJuz)}
                <span className="ms-2 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                  (نحو {formatArabicNumber(JUZ_PAGE_LENGTHS[selectedJuz - 1] ?? 20)} صفحة)
                </span>
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="ramadan-khatmah-pages-minus"
                  aria-label={`إزاحة صفحة من الجزء ${selectedJuz}`}
                  onClick={() => adjustPages(selectedJuz, -1)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[64px] text-center text-sm font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                  {formatArabicNumber(Math.min(state.pagesDone[selectedJuz] ?? 0, JUZ_PAGE_LENGTHS[selectedJuz - 1] ?? 20))}
                  /{formatArabicNumber(JUZ_PAGE_LENGTHS[selectedJuz - 1] ?? 20)} ص
                </span>
                <button
                  type="button"
                  data-testid="ramadan-khatmah-pages-plus"
                  aria-label={`إضافة صفحة إلى الجزء ${selectedJuz}`}
                  onClick={() => adjustPages(selectedJuz, 1)}
                  className="btn-primary flex h-9 w-9 items-center justify-center rounded-xl"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              علامات الصفحات اختيارية — عدّد ما قرأته من هذا الجزء صفحةً صفحة، أو أتمّ الجزء كله بالزر التالي:
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="ramadan-khatmah-cycle"
                onClick={() => cycleStatus(selectedJuz)}
                className="btn-primary min-h-[42px] rounded-xl px-4 text-xs font-bold"
              >
                {STATUS_META[state.juzState[selectedJuz] ?? 'idle'].label} — تبديل الحالة
              </button>
              <button
                type="button"
                data-testid="ramadan-khatmah-pages-reset"
                onClick={() => {
                  setState((prev) => {
                    const next: KhatmahState = {
                      juzState: { ...prev.juzState, [selectedJuz]: 'idle' },
                      pagesDone: { ...prev.pagesDone, [selectedJuz]: 0 },
                    };
                    persistKhatmah(next);
                    return next;
                  });
                }}
                className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تصفير هذا الجزء</span>
              </button>
            </div>
          </div>
        )}
      </motion.section>

      {/* شهادة الإتمام */}
      {isComplete && (
        <motion.section
          {...fade}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          aria-labelledby="ramadan-khatmah-certificate-heading"
          className="relative overflow-hidden rounded-3xl border-2 border-[#D4AF37]/60 p-6 text-center"
          style={{ background: 'linear-gradient(160deg, #124E39 0%, #0E3F2E 100%)' }}
          data-testid="ramadan-khatmah-certificate"
        >
          <Award className="mx-auto h-10 w-10 text-[#E5C66F]" aria-hidden="true" />
          <h2 id="ramadan-khatmah-certificate-heading" className="font-quran mt-2 text-2xl font-bold text-[#F4EFE4]">
            أتممتَ الختمة كاملة
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#E9DFC4]">
            بارك الله في وقتك وجهدك؛ أتممتَ ثلاثين جزءًا كاملة بحمد الله في هذا القسم — تقبّل الله تلاوتك، وجعل القرآن ربيعَ قلبك ونورَ صدرك.
          </p>
          <p className="mt-3 text-[11px] font-semibold text-[#E5C66F] tabular-nums">
            بتاريخ {todayKey.replace(/-/g, '/')}
          </p>
        </motion.section>
      )}

      <p className="px-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
        أرقام بدايات الأجزاء تقديرية شائعة في مصحف المدينة المعتاد؛ إن اختلفت نسخة مصحفك فاحفظ ترتيب الأجزاء، وعدّ الصفحات على نسختك.
      </p>
    </div>
  );
};

export default RamadanKhatmahView;
