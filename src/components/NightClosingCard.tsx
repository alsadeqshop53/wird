import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Moon, Sparkles } from 'lucide-react';
import type { DailyWirdLog } from '../types/wird';
import { computeNightClosingSummary } from '../utils/finalMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface NightClosingCardProps {
  todayLog: DailyWirdLog;
  cairoHour: number;
  onToggleIsha: () => void;
  onToggleWitr: () => void;
  onToggleMulk: () => void;
  onOpenSleepAdhkar: () => void;
  onOpenMuhasabah: () => void;
}

export const NightClosingCard: React.FC<NightClosingCardProps> = ({
  todayLog,
  cairoHour,
  onToggleIsha,
  onToggleWitr,
  onToggleMulk,
  onOpenSleepAdhkar,
  onOpenMuhasabah,
}) => {
  const summary = useMemo(
    () => computeNightClosingSummary(todayLog, cairoHour),
    [todayLog, cairoHour]
  );

  // Auto-open in evening hours (19:00..03:59) or if partially completed
  const [expanded, setExpanded] = useState<boolean>(
    summary.isEveningTime || (summary.doneCount > 0 && !summary.allDone)
  );

  const handleItemAction = (
    key: 'isha' | 'witr' | 'mulk' | 'sleep_adhkar' | 'muhasabah'
  ) => {
    switch (key) {
      case 'isha':
        onToggleIsha();
        break;
      case 'witr':
        onToggleWitr();
        break;
      case 'mulk':
        onToggleMulk();
        break;
      case 'sleep_adhkar':
        onOpenSleepAdhkar();
        break;
      case 'muhasabah':
        onOpenMuhasabah();
        break;
    }
  };

  return (
    <section
      aria-label="ختام اليوم قبل النوم"
      data-testid="night-closing-card"
      className="sanctuary-card rounded-3xl p-3.5 sm:p-4"
    >
      <div className="flex items-center justify-between gap-2.5">
        <button
          type="button"
          data-testid="night-closing-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-h-[42px] flex-1 cursor-pointer items-center gap-2.5 text-right"
        >
          <span className="icon-tile shrink-0">
            <Moon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                ختام اليوم قبل النوم
              </h3>
              <span className="text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                {formatArabicNumber(summary.doneCount)} /{' '}
                {formatArabicNumber(summary.totalCount)}
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              {summary.allDone
                ? 'أتممت ختام ليلتك بطمأنينة — بارك الله في نومك وحفظك.'
                : 'العشاء، الوتر، سورة الملك، أذكار النوم، ومحاسبة سريعة قبل أن تغمض عينيك.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? 'طي بطاقة ختام اليوم' : 'فتح بطاقة ختام اليوم'}
          className="btn-secondary flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#ECE5D5] dark:bg-[#081311]">
        <div
          className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-300 dark:from-[#E5C66F] dark:to-[#C9A033]"
          style={{ width: `${summary.percentage}%` }}
        />
      </div>

      {expanded && (
        <div className="animate-panel-enter mt-4 space-y-2">
          {summary.items.map((item) => {
            const isQuickJump =
              item.key === 'sleep_adhkar' || item.key === 'muhasabah';
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`night-closing-item-${item.key}`}
                onClick={() => handleItemAction(item.key)}
                className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right transition-colors ${
                  item.done
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12 text-[#15241F] dark:border-[#4AD295]/45 dark:bg-[#2E9E6B]/18 dark:text-[#F4EFE4]'
                    : 'border-[#E6DEC8] bg-[#FBF8F1] text-[#15241F] hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0B1815] dark:text-[#F4EFE4]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      item.done
                        ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                        : 'border-[#B9B09A] bg-transparent dark:border-white/30'
                    }`}
                  >
                    {item.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      item.done ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {item.label}
                  </span>
                </span>

                <span className="shrink-0 text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  {item.done
                    ? 'تم بحمد الله'
                    : isQuickJump
                      ? 'افتح الآن ←'
                      : 'تأكيد ✓'}
                </span>
              </button>
            );
          })}

          <div className="flex items-center gap-2 pt-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C9A033]" aria-hidden="true" />
            <span>
              «إذا أتيتَ مضجعك فتوضأ وضوءك للصلاة، ثم اضطجع على شقّك الأيمن» — متفق عليه.
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
