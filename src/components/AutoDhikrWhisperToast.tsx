import React, { useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  AUTO_DHIKR_CATEGORY_LABELS,
  type AutoDhikrWhisperItem,
} from '../data/athkariEnhancementsData';

interface AutoDhikrWhisperToastProps {
  whisper: AutoDhikrWhisperItem | null;
  onMarkRead: (whisper: AutoDhikrWhisperItem) => void;
  onNextWhisper: () => void;
  onDismiss: () => void;
}

export const AutoDhikrWhisperToast: React.FC<AutoDhikrWhisperToastProps> = ({
  whisper,
  onMarkRead,
  onNextWhisper,
  onDismiss,
}) => {
  const [copied, setCopied] = useState(false);

  if (!whisper) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${whisper.text}\n— ${whisper.virtue} (${whisper.source})`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in some environments
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="auto-dhikr-whisper-toast"
      className="fixed top-3 inset-x-3 z-[65] mx-auto max-w-md lg:top-16"
    >
      <div className="sanctuary-card relative overflow-hidden rounded-2xl border border-[#14533D]/30 bg-white/95 p-3.5 shadow-2xl backdrop-blur-xl dark:border-[#D4AF37]/35 dark:bg-[#0F1F1C]/95">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#14533D] via-[#D4AF37] to-[#14533D]"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="truncate text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
              ذكر تلقائي · {AUTO_DHIKR_CATEGORY_LABELS[whisper.category]}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="إغلاق الذكر التلقائي"
            data-testid="auto-dhikr-dismiss-btn"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#586A63] transition hover:bg-black/5 hover:text-[#15241F] dark:text-[#98ACA5] dark:hover:bg-white/10 dark:hover:text-[#F4EFE4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          className="font-quran mt-2 text-center text-base sm:text-[17px] leading-relaxed font-semibold text-[#15241F] dark:text-[#F4EFE4]"
          dir="rtl"
        >
          {whisper.text}
        </p>

        <p className="mt-1.5 text-center text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
          {whisper.virtue}{' '}
          <span className="font-semibold text-[#9A7418] dark:text-[#E9CE78]">
            ({whisper.source})
          </span>
        </p>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMarkRead(whisper)}
            data-testid="auto-dhikr-read-btn"
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#14533D] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#104231] active:scale-[0.98] dark:bg-[#D4AF37] dark:text-[#0A1412] dark:hover:bg-[#E5C66F]"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>قرأته (+١)</span>
          </button>

          <button
            type="button"
            onClick={onNextWhisper}
            aria-label="ذكر آخر"
            data-testid="auto-dhikr-next-btn"
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] text-[#15241F] transition hover:border-[#14533D]/40 dark:border-white/12 dark:bg-[#11231F] dark:text-[#F4EFE4]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="نسخ الذكر"
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] text-[#15241F] transition hover:border-[#14533D]/40 dark:border-white/12 dark:bg-[#11231F] dark:text-[#F4EFE4]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#14533D] dark:text-[#4AD295]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
