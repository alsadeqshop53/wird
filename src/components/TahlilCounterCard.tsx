import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Maximize2,
  Minus,
  RotateCcw,
  Sun,
  Sunset,
} from 'lucide-react';
import { TAHLIL_COMPLETION_MESSAGE, TAHLIL_DHIKR } from '../data/quranFallback';
import type { TahlilPeriod } from '../types/wird';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';

interface TahlilCounterCardProps {
  period: TahlilPeriod;
  onSelectPeriod: (period: TahlilPeriod) => void;
  morningCount: number;
  eveningCount: number;
  onIncrement: (period: TahlilPeriod) => void;
  onDecrement: (period: TahlilPeriod) => void;
  onReset: (period: TahlilPeriod) => void;
  onOpenFocusMode: () => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
}

export const TahlilCounterCard: React.FC<TahlilCounterCardProps> = ({
  period,
  onSelectPeriod,
  morningCount,
  eveningCount,
  onIncrement,
  onDecrement,
  onReset,
  onOpenFocusMode,
  hapticsEnabled,
  soundEnabled,
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pulseScale, setPulseScale] = useState(false);

  const count = period === 'morning' ? morningCount : eveningCount;
  const isComplete = count >= 100;
  const otherPeriod: TahlilPeriod = period === 'morning' ? 'evening' : 'morning';
  const otherCount = otherPeriod === 'morning' ? morningCount : eveningCount;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(1, count / 100);
  const progressPct = Math.round(progressRatio * 100);
  const strokeDashoffset = circumference * (1 - progressRatio);

  const handleTap = () => {
    if (isComplete) return;
    const next = Math.min(100, count + 1);
    const isMilestone = next === 33 || next === 66 || next === 100;
    onIncrement(period);

    setPulseScale(true);
    window.setTimeout(() => setPulseScale(false), 120);

    if (soundEnabled) {
      playTasbihSound(isMilestone);
    }

    if (
      hapticsEnabled &&
      typeof navigator !== 'undefined' &&
      navigator.vibrate
    ) {
      if (isMilestone) {
        navigator.vibrate([40, 30, 60]);
      } else {
        navigator.vibrate(15);
      }
    }
  };

  return (
    <section
      id="tahlil-section"
      aria-labelledby="tahlil-heading"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* Compact Header & Focus Trigger */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2
            id="tahlil-heading"
            className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]"
          >
            وِرد التهليل الأساسي
          </h2>
          <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
            ١٠٠ صباحًا · ١٠٠ آخر النهار
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFocusMode}
          aria-label="فتح وضع التركيز الليلي للتهليل"
          className="btn-secondary inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تركيز</span>
        </button>
      </div>

      {/* Period Switcher */}
      <div
        role="tablist"
        aria-label="اختر وقت وِرد التهليل"
        className="segmented-track mt-2.5 grid w-full grid-cols-2 gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={period === 'morning'}
          onClick={() => onSelectPeriod('morning')}
          className={`segmented-tab !min-h-[36px] text-xs font-bold tabular-nums ${
            period === 'morning' ? 'segmented-tab-active' : ''
          }`}
        >
          <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>الصبح ({formatArabicNumber(morningCount)}/١٠٠)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={period === 'evening'}
          onClick={() => onSelectPeriod('evening')}
          className={`segmented-tab !min-h-[36px] text-xs font-bold tabular-nums ${
            period === 'evening' ? 'segmented-tab-active' : ''
          }`}
        >
          <Sunset className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>آخر النهار ({formatArabicNumber(eveningCount)}/١٠٠)</span>
        </button>
      </div>

      {/* Clean Unboxed Dhikr Text (Zero Nested Card Clutter) */}
      <p className="font-quran mt-3 border-y border-[#E5DEC9]/65 py-2.5 text-center text-[1.08rem] leading-[1.9] text-[#16221E] sm:text-lg dark:border-white/8 dark:text-[#F3EFE6]">
        {TAHLIL_DHIKR}
      </p>

      {/* Ergonomic Integrated Full-Width Tap Surface (No Dead Left/Right Void) */}
      <div className="mt-3">
        {isComplete ? (
          <div
            data-testid="tahlil-complete-state"
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-[#2E9E6B]/30 bg-[#2E9E6B]/10 px-4 py-4 text-center"
          >
            <CheckCircle2
              className="h-8 w-8 text-[#14533D] dark:text-[#4AD295]"
              aria-hidden="true"
            />
            <p className="font-quran mt-2 text-base font-bold text-[#14533D] sm:text-lg dark:text-[#E9CE78]">
              {TAHLIL_COMPLETION_MESSAGE}
            </p>
            <p className="mt-1 text-xs text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
              أتممت ١٠٠ / ١٠٠ من {period === 'morning' ? 'وِرد الصبح' : 'وِرد آخر النهار'}
            </p>

            {otherCount < 100 && (
              <button
                type="button"
                onClick={() => onSelectPeriod(otherPeriod)}
                className="btn-primary mt-3 min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold"
              >
                الانتقال إلى{' '}
                {otherPeriod === 'morning' ? 'وِرد الصبح' : 'وِرد آخر النهار'} (
                {formatArabicNumber(otherCount)}/١٠٠)
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            data-testid="tahlil-tap-button"
            onClick={handleTap}
            aria-label={`تسبيح ${period === 'morning' ? 'وِرد الصبح' : 'وِرد آخر النهار'} — العدد الحالي ${count} من ١٠٠`}
            className={`touch-manipulation group flex w-full items-center gap-3.5 rounded-2xl border border-[#DFD5BC]/90 bg-[#FAF7F0] px-3.5 py-3 text-right transition-all duration-150 hover:border-[#C9A033]/55 hover:bg-[#F5F0E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] active:scale-[0.985] dark:border-[#E5C66F]/18 dark:bg-[#0B1916] dark:hover:border-[#E5C66F]/35 dark:hover:bg-[#0F211D] ${
              pulseScale ? 'scale-[0.988]' : 'scale-100'
            }`}
          >
            {/* Compact Precision Progress Ring */}
            <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center sm:h-[94px] sm:w-[94px]">
              <svg
                viewBox="0 0 92 92"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-[#E5DEC9] dark:text-[#1B312C]"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="text-[#14533D] transition-[stroke-dashoffset] duration-150 ease-out dark:text-[#E5C66F]"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  data-testid="tahlil-count-value"
                  className="text-2xl leading-none font-extrabold text-[#16221E] tabular-nums sm:text-3xl dark:text-[#F6F2E8]"
                >
                  {formatArabicNumber(count)}
                </span>
                <span className="mt-1 text-[10px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  من ١٠٠
                </span>
              </div>
            </div>

            {/* Balanced Live Progress & Tap Prompt Column */}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
                  اضغط هنا للعدّ
                </span>
                <span className="text-xs font-bold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  المتبقي {formatArabicNumber(100 - count)}
                </span>
              </div>

              {/* Sleek Linear Progress Track */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6DEC8] dark:bg-[#1B312C]">
                <div
                  className="h-full rounded-full bg-[#14533D] transition-[width] duration-150 dark:bg-[#E5C66F]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Clean Unboxed Milestones */}
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                <span
                  className={
                    count >= 33 ? 'font-bold text-[#14533D] dark:text-[#57DC9F]' : ''
                  }
                >
                  ٣٣{count >= 33 ? ' ✓' : ''}
                </span>
                <span
                  className={
                    count >= 66 ? 'font-bold text-[#14533D] dark:text-[#57DC9F]' : ''
                  }
                >
                  ٦٦{count >= 66 ? ' ✓' : ''}
                </span>
                <span
                  className={
                    count >= 100 ? 'font-bold text-[#14533D] dark:text-[#57DC9F]' : ''
                  }
                >
                  ١٠٠{count >= 100 ? ' ✓' : ''}
                </span>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Compact Single-Row Footer Actions */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
        <span className="truncate">
          {period === 'morning' ? 'الصبح: ٣ ص – ٣ م' : 'المساء: ٣ م – ٣ ص'}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={count === 0}
            onClick={() => onDecrement(period)}
            aria-label="تراجع بمقدار واحد عن عدّاد التهليل"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-[#5B6B65] transition-colors hover:bg-[#F2EEE7] hover:text-[#16221E] disabled:opacity-40 dark:text-[#9EB0AA] dark:hover:bg-white/5 dark:hover:text-[#F3EFE6]"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تراجع</span>
          </button>
          <button
            type="button"
            disabled={count === 0}
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-[#5B6B65] transition-colors hover:bg-[#F2EEE7] hover:text-[#16221E] disabled:opacity-40 dark:text-[#9EB0AA] dark:hover:bg-white/5 dark:hover:text-[#F3EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تصفير</span>
          </button>
        </div>
      </div>

      {/* Protected Reset Confirmation Modal */}
      {showResetConfirm &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-tahlil-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setShowResetConfirm(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xl dark:border-[#D4AF37]/20 dark:bg-[#111F1C]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                id="reset-tahlil-title"
                className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                تأكيد إعادة ضبط العدّاد
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                هل تريد تصفير عدّاد{' '}
                {period === 'morning' ? 'وِرد الصبح' : 'وِرد آخر النهار'} (الحالي:{' '}
                {formatArabicNumber(count)})؟
              </p>
              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold text-[#5B6B65] hover:bg-[#F2EEE7] dark:text-[#9EB0AA] dark:hover:bg-white/5"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset(period);
                    setShowResetConfirm(false);
                  }}
                  className="min-h-[40px] rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  نعم، صفّر العدّاد
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
