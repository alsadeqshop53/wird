import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  NotebookPen,
  Scale,
  TrendingUp,
} from 'lucide-react';
import {
  DAY_ACTIONS,
  computeKhatmahSummary,
  countCompletedQadrNights,
  formatArabicNumber,
  MIZAN_INTRO,
  MIZAN_QUESTIONS,
  MIZAN_SCORE_LABELS,
  MIZAN_WEEKS,
  parseDayActionsState,
  parseFitrState,
  parseKhatmahState,
  parseQadrState,
  parseTarawihState,
  parseMizanState,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  writeRamadanJson,
  type MizanState,
  type MizanWeekRecord,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanMizanViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

interface MonthStats {
  khatmahJuzDone: number;
  khatmahPercent: number;
  tarawihNightsRecorded: number;
  tarawihRakatTotal: number;
  dayAveragePercent: number;
  qadrNightsCompleted: number;
  fitrDone: boolean;
  mizanWeeksFilled: number;
}

function readMonthStats(todayKey: string): MonthStats {
  const khatmah = parseKhatmahState(readRamadanJson(RAMADAN_LS_KEYS.khatmah));
  const khatmahSummary = computeKhatmahSummary(khatmah);
  const tarawih = parseTarawihState(readRamadanJson(RAMADAN_LS_KEYS.tarawih));
  const tarawihValues = Object.values(tarawih);
  const dayActions = parseDayActionsState(readRamadanJson(RAMADAN_LS_KEYS.dayActions));
  const dayValues = Object.values(dayActions);
  const qadr = parseQadrState(readRamadanJson(RAMADAN_LS_KEYS.qadr));
  const fitr = parseFitrState(readRamadanJson(RAMADAN_LS_KEYS.fitr));
  const mizan = parseMizanState(readRamadanJson(RAMADAN_LS_KEYS.mizan));

  // إنجاز اليوم الحقيقي: الأيام التي دُوِّن فيها عملٌ واحد على الأقل
  const totalActions = DAY_ACTIONS.length;
  const dayKeys = Object.keys(dayActions).filter((key) => Object.values(dayActions[key]).some(Boolean));
  const dayAveragePercent =
    dayKeys.length > 0 && totalActions > 0
      ? Math.round(
          (dayKeys.reduce(
            (sum, key) => sum + Object.values(dayActions[key]).filter(Boolean).length,
            0
          ) /
            (dayKeys.length * totalActions)) *
            100
        )
      : 0;

  const mizanWeeksFilled = Object.values(mizan).filter(
    (week) => week.note.trim().length > 0 || Object.values(week.scores).some((s) => s >= 0)
  ).length;

  return {
    khatmahJuzDone: khatmahSummary.completedJuz,
    khatmahPercent: khatmahSummary.percent,
    tarawihNightsRecorded: tarawihValues.filter((r) => r.rakat > 0).length,
    tarawihRakatTotal: tarawihValues.reduce((sum, r) => sum + r.rakat, 0),
    dayAveragePercent,
    qadrNightsCompleted: countCompletedQadrNights(qadr),
    fitrDone: fitr.done,
    mizanWeeksFilled,
  };
}

/** متوسط أسبوع واحد (فقط الأسئلة المقيَّمة) — 0 إن لم يُقيَّم شيء */
function weekAverage(record: MizanWeekRecord | undefined): number | null {
  if (!record) return null;
  const rated = Object.values(record.scores).filter((score) => score >= 0);
  if (rated.length === 0) return null;
  const sum = rated.reduce((acc, score) => acc + score, 0);
  return sum / rated.length;
}

export const RamadanMizanView: React.FC<RamadanMizanViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<MizanState>(() =>
    parseMizanState(readRamadanJson(RAMADAN_LS_KEYS.mizan))
  );
  const [activeWeek, setActiveWeek] = useState<string>(MIZAN_WEEKS[0]?.id ?? 'w1');
  const [stats, setStats] = useState<MonthStats>(() => readMonthStats(todayKey));

  useEffect(() => {
    setState(parseMizanState(readRamadanJson(RAMADAN_LS_KEYS.mizan)));
    setStats(readMonthStats(todayKey));
  }, [todayKey]);

  const persistWeek = (weekId: string, patch: Partial<MizanWeekRecord>) => {
    setState((prev) => {
      const current = prev[weekId] ?? { scores: {}, note: '', updatedAt: '' };
      const next: MizanState = {
        ...prev,
        [weekId]: { ...current, ...patch, updatedAt: new Date().toISOString() },
      };
      writeRamadanJson(RAMADAN_LS_KEYS.mizan, next);
      return next;
    });
  };

  const activeRecord = state[activeWeek];
  const activeAverage = weekAverage(activeRecord);

  const setScore = (questionId: string, score: number) => {
    const scores = { ...(activeRecord?.scores ?? {}) };
    scores[questionId] = scores[questionId] === score ? -1 : score;
    persistWeek(activeWeek, { scores });
  };

  const setNote = (note: string) => {
    persistWeek(activeWeek, { note: note.slice(0, 2000) });
  };

  const overallAverage = useMemo(() => {
    const averages = MIZAN_WEEKS.map((week) => weekAverage(state[week.id])).filter(
      (avg): avg is number => avg !== null
    );
    if (averages.length === 0) return null;
    return averages.reduce((acc, avg) => acc + avg, 0) / averages.length;
  }, [state]);

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-mizan-view">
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
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* المقدمة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-mizan-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-mizan-intro"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 id="ramadan-mizan-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
              ميزان الشهر — محاسبة أسبوعية
            </h1>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
              {MIZAN_INTRO}
            </p>
          </div>
        </div>

        {/* تبويب الأسابيع */}
        <div className="segmented-track mt-3 grid grid-cols-4" role="tablist" aria-label="أسابيع الشهر">
          {MIZAN_WEEKS.map((week) => (
            <button
              key={week.id}
              type="button"
              role="tab"
              aria-selected={activeWeek === week.id}
              data-testid={`ramadan-mizan-tab-${week.id}`}
              onClick={() => setActiveWeek(week.id)}
              className={`segmented-tab text-[11px] font-bold ${activeWeek === week.id ? 'segmented-tab-active' : ''}`}
            >
              {week.label}
            </button>
          ))}
        </div>
      </motion.section>

      {/* أسئلة الأسبوع النشط */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-label={`أسئلة ${MIZAN_WEEKS.find((w) => w.id === activeWeek)?.label}`}
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-mizan-week"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            {MIZAN_WEEKS.find((w) => w.id === activeWeek)?.label}
          </h2>
          {activeAverage !== null && (
            <span
              data-testid="ramadan-mizan-week-average"
              className="rounded-full bg-[#D4AF37]/12 px-2.5 py-1 text-[10px] font-bold text-[#B0891B] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]"
            >
              متوسط الأسبوع: {toArabicDigits(Math.round((activeAverage / 3) * 100))}٪
            </span>
          )}
        </div>

        <ul className="mt-3 space-y-2.5">
          {MIZAN_QUESTIONS.map((question) => {
            const current = activeRecord?.scores?.[question.id] ?? -1;
            return (
              <li
                key={question.id}
                className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80"
              >
                <p className="text-xs font-semibold text-[#16221E] dark:text-[#DCE4E0]">{question.text}</p>
                <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`تقدير: ${question.text}`}>
                  {MIZAN_SCORE_LABELS.map((label, score) => (
                    <button
                      key={label}
                      type="button"
                      data-testid={`ramadan-mizan-score-${question.id}-${score}`}
                      aria-pressed={current === score}
                      onClick={() => setScore(question.id, score)}
                      className={`min-h-[36px] rounded-xl px-2.5 text-[10px] font-bold transition-colors ${
                        current === score
                          ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>

        {/* الملاحظة المحفوظة */}
        <div className="mt-3">
          <label
            htmlFor="ramadan-mizan-note"
            className="flex items-center gap-1.5 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]"
          >
            <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ملاحظاتك لهذا الأسبوع (تُحفَظ تلقائيًا على جهازك)</span>
          </label>
          <textarea
            id="ramadan-mizan-note"
            data-testid="ramadan-mizan-note"
            value={activeRecord?.note ?? ''}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="اكتب هنا ما في قلبك: ما أحسنت فيه، وما تريد أن تُصلِحه في الأسبوع القادم…"
            className="mt-2 w-full rounded-2xl border border-[#E5DEC9] bg-white p-3 text-xs leading-relaxed text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
          />
          <p className="mt-1 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
            {activeRecord?.updatedAt
              ? `آخر تحديث: ${activeRecord.updatedAt.slice(0, 10).replace(/-/g, '/')} — محفوظ محليًا`
              : 'لم تُسجَّل ملاحظة بعد لهذا الأسبوع'}
          </p>
        </div>
      </motion.section>

      {/* المحصلة الكلية */}
      {overallAverage !== null && (
        <motion.section
          {...fade}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/40 p-4 sm:rounded-3xl"
          data-testid="ramadan-mizan-overall"
        >
          <div className="flex items-center gap-2.5">
            <span className="icon-tile shrink-0">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">محصلة أسابيعك المسجّلة</p>
              <p className="text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
                متوسط تقديراتك عبر {formatArabicNumber(stats.mizanWeeksFilled)} أسبوع
              </p>
            </div>
          </div>
          <p className="text-2xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
            {toArabicDigits(Math.round((overallAverage / 3) * 100))}٪
          </p>
        </motion.section>
      )}

      {/* إحصاءات الشهر من صفحات القسم الأخرى */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-mizan-stats-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-mizan-stats"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-mizan-stats-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            إحصاءات الشهر — من حالات صفحات القسم نفسها
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">أجزاء الختمة</p>
            <p data-testid="ramadan-mizan-stat-khatmah" className="mt-1 text-lg font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              {formatArabicNumber(stats.khatmahJuzDone)} / ٣٠
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">ليالي تراويح مسجّلة</p>
            <p className="mt-1 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
              {formatArabicNumber(stats.tarawihNightsRecorded)}
            </p>
            <p className="text-[10px] text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
              المجموع: {formatArabicNumber(stats.tarawihRakatTotal)} ركعة
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">متوسط إنجاز عُدّة اليوم</p>
            <p data-testid="ramadan-mizan-stat-day" className="mt-1 text-lg font-bold text-[#2E9E6B] tabular-nums dark:text-[#4AD295]">
              {toArabicDigits(stats.dayAveragePercent)}٪
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">ليالي القدر المكتملة</p>
            <p className="mt-1 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
              {formatArabicNumber(stats.qadrNightsCompleted)} / ٥
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">زكاة الفطر</p>
            <p className="mt-1 text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
              {stats.fitrDone ? 'أتممتَ الإخراج' : 'لم تُسجَّل بعد'}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">أسابيع المحاسبة</p>
            <p className="mt-1 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
              {formatArabicNumber(stats.mizanWeeksFilled)} / ٤
            </p>
          </div>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
          متوسط الإنجاز محسوب من الأيام التي دُوِّن فيها عملٌ واحد على الأقل في عُدّة اليوم؛ وتُقرأ هذه الإحصاءات من مفاتيح التخزين نفسها التي تعمل بها صفحات القسم الأخرى.
        </p>
      </motion.section>
    </div>
  );
};

export default RamadanMizanView;
