import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Moon, RotateCcw, Sparkles } from 'lucide-react';
import {
  countCompletedQadrNights,
  formatArabicNumber,
  parseQadrState,
  QADR_GUIDANCE,
  QADR_NIGHT_LABELS,
  QADR_TASKS,
  RAMADAN_DUAS,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  writeRamadanJson,
  type QadrNightTasks,
  type QadrState,
  type QadrTaskKey,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanNightOfQadrViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

export const RamadanNightOfQadrView: React.FC<RamadanNightOfQadrViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<QadrState>(() =>
    parseQadrState(readRamadanJson(RAMADAN_LS_KEYS.qadr))
  );

  useEffect(() => {
    setState(parseQadrState(readRamadanJson(RAMADAN_LS_KEYS.qadr)));
  }, [todayKey]);

  const toggleTask = (nightLabel: string, task: QadrTaskKey) => {
    setState((prev) => {
      const current: QadrNightTasks = prev[nightLabel] ?? {};
      const next: QadrState = {
        ...prev,
        [nightLabel]: { ...current, [task]: current[task] !== true },
      };
      writeRamadanJson(RAMADAN_LS_KEYS.qadr, next);
      return next;
    });
  };

  const resetAll = () => {
    setState((prev) => {
      const next: QadrState = {};
      for (const label of QADR_NIGHT_LABELS) next[label] = {};
      writeRamadanJson(RAMADAN_LS_KEYS.qadr, next);
      return next;
    });
  };

  const completed = useMemo(() => countCompletedQadrNights(state), [state]);
  const qadrDua = RAMADAN_DUAS.find((d) => d.id === 'qadr_dua');
  const qadrVirtue = RAMADAN_DUAS.find((d) => d.id === 'qadr_virtue');

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-qadr-view">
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

      {/* دعاء العفو بارزًا */}
      <motion.section
        {...fade}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        aria-labelledby="ramadan-qadr-dua-heading"
        className="relative overflow-hidden rounded-2xl border border-[#E5C66F]/45 p-5 text-center sm:rounded-3xl"
        style={{ background: 'linear-gradient(160deg, #124E39 0%, #0E3F2E 100%)' }}
        data-testid="ramadan-qadr-dua-card"
      >
        <Moon className="mx-auto h-8 w-8 text-[#E5C66F]" aria-hidden="true" />
        <h1 id="ramadan-qadr-dua-heading" className="mt-1.5 text-sm font-bold text-[#E5C66F]">
          دعاء ليلة القدر المأثور عن عائشة رضي الله عنها
        </h1>
        <p
          data-testid="ramadan-qadr-dua-text"
          className="font-quran mt-2.5 text-[clamp(1.25rem,5.5vw,1.75rem)] leading-[2.1] text-[#F4EFE4]"
        >
          «اللهم إنك عفوٌّ تحب العفو فاعفُ عني»
        </p>
        <p className="mt-2 text-[10px] font-semibold text-[#E5C66F]">رواه الترمذي وأبو داود</p>
      </motion.section>

      {/* التوجيه العام الثابت */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-qadr-guidance-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-qadr-guidance"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-qadr-guidance-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            العمل بالجميع خيرٌ من تخمين ليلةٍ بعينها
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
          {QADR_GUIDANCE}
        </p>
        {qadrVirtue && (
          <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80">
            <p className="font-quran text-base leading-[1.9] text-[#14533D] dark:text-[#E9CE78]">
              {qadrVirtue.text}
            </p>
            <p className="mt-1.5 text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
              {qadrVirtue.source}
            </p>
          </div>
        )}
      </motion.section>

      {/* الإنجاز الإجمالي */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-qadr-progress"
      >
        <div>
          <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            ليالٍ أُتمَّت أعمالها كاملة
          </p>
          <p className="mt-0.5 text-[11px] text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
            {formatArabicNumber(completed)} من ٥ ليالٍ فردية
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="h-2.5 w-28 overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
            role="progressbar"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={5}
            aria-label="الليالي المكتملة من خمس"
          >
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-300 dark:from-[#D4AF37] dark:to-[#E5C66F]"
              style={{ width: `${(completed / 5) * 100}%` }}
            />
          </div>
          <button
            type="button"
            data-testid="ramadan-qadr-reset"
            onClick={resetAll}
            aria-label="تصفير كل الليالي"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </motion.section>

      {/* بطاقات الليالي الفردية */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {QADR_NIGHT_LABELS.map((label, index) => {
          const tasks = state[label] ?? {};
          const doneCount = QADR_TASKS.filter((t) => tasks[t.key] === true).length;
          const isComplete = doneCount === QADR_TASKS.length;
          return (
            <motion.section
              key={label}
              {...fade}
              transition={{ duration: 0.24, ease: 'easeOut', delay: reducedMotion ? 0 : Math.min(0.12, index * 0.02) }}
              aria-label={`الليلة ${label}`}
              className={`sanctuary-card rounded-2xl p-4 sm:rounded-3xl ${
                isComplete ? 'border border-[#2E9E6B]/45' : ''
              }`}
              data-testid={`ramadan-qadr-night-${label}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="icon-tile shrink-0">
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                      الليلة {formatArabicNumber(Number(label))}
                    </h2>
                    <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
                      من الأيام الفردية العشر الأخيرة
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tabular-nums ${
                    isComplete
                      ? 'bg-[#2E9E6B]/15 text-[#14533D] dark:bg-[#4AD295]/15 dark:text-[#4AD295]'
                      : 'bg-[#5B6B65]/8 text-[#5B6B65] dark:bg-white/8 dark:text-[#98ACA5]'
                  }`}
                  data-testid={`ramadan-qadr-night-${label}-count`}
                >
                  {formatArabicNumber(doneCount)} / {formatArabicNumber(QADR_TASKS.length)}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {QADR_TASKS.map((task) => {
                  const done = tasks[task.key] === true;
                  return (
                    <button
                      key={task.key}
                      type="button"
                      data-testid={`ramadan-qadr-${label}-${task.key}`}
                      aria-pressed={done}
                      onClick={() => toggleTask(label, task.key)}
                      className={`flex min-h-[52px] flex-col justify-center rounded-2xl border px-3.5 py-2 text-right transition-colors ${
                        done
                          ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            done ? 'text-[#14533D] dark:text-[#4AD295]' : 'text-[#16221E] dark:text-[#DCE4E0]'
                          }`}
                        >
                          {task.label}
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            done
                              ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white dark:bg-[#4AD295] dark:text-[#081512]'
                              : 'border-[#C9BFA6] bg-white dark:border-white/20 dark:bg-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          {done && <Check className="h-3 w-3" />}
                        </span>
                      </span>
                      <span className="mt-0.5 text-[10px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                        {task.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isComplete && (
                <p
                  role="status"
                  className="mt-2.5 rounded-xl bg-[#2E9E6B]/12 px-3 py-2 text-[11px] font-semibold text-[#14533D] dark:bg-[#4AD295]/10 dark:text-[#4AD295]"
                >
                  أحييتَ هذه الليلة بأعمالها جميعًا — تقبّل الله منك ({toArabicDigits(doneCount)}/{toArabicDigits(QADR_TASKS.length)})
                </p>
              )}
            </motion.section>
          );
        })}
      </div>

      <p className="px-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
        الليالي الفردية هنا برقم اليوم الوارد (٢١–٢٩)؛ ومن بدأ شهره بصومٍ مختلف فليحاسِب على سَنَن أرقام ليله كما وقعت له — والعمل بالجميع يجمع الطرفين.
      </p>
    </div>
  );
};

export default RamadanNightOfQadrView;
