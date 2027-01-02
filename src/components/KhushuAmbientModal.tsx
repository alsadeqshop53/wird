import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, Timer, Volume2, Waves, X } from 'lucide-react';
import {
  KHUSHU_CHANNELS,
  KHUSHU_PRESETS,
  type KhushuChannelId,
} from '../utils/khushuAmbientAudio';
import { formatArabicNumber } from '../utils/wirdLogic';

interface KhushuAmbientModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPlaying: boolean;
  levels: Record<KhushuChannelId, number>;
  sleepMinutes: number;
  sleepRemainingSeconds: number | null;
  onTogglePlay: () => void;
  onChangeLevel: (id: KhushuChannelId, value: number) => void;
  onApplyPreset: (levels: Record<KhushuChannelId, number>) => void;
  onSelectSleepTimer: (minutes: number) => void;
}

const SLEEP_OPTIONS = [0, 10, 20, 30, 60];

export const KhushuAmbientModal: React.FC<KhushuAmbientModalProps> = ({
  isOpen,
  onClose,
  isPlaying,
  levels,
  sleepMinutes,
  sleepRemainingSeconds,
  onTogglePlay,
  onChangeLevel,
  onApplyPreset,
  onSelectSleepTimer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // قفل تمرير الصفحة الخلفية أثناء فتح النافذة (إصلاح تمرير الخلفية على الهاتف)
  useEffect(() => {
    if (!isOpen) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const formattedRemaining =
    sleepRemainingSeconds !== null && sleepRemainingSeconds > 0
      ? `${formatArabicNumber(Math.floor(sleepRemainingSeconds / 60))}:${String(
          sleepRemainingSeconds % 60
        ).padStart(2, '0')}`
      : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="khushu-ambient-title"
      data-testid="khushu-ambient-modal"
      className="app-modal-overlay fixed inset-0 z-[120] flex items-end justify-center bg-[#06110E]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="app-modal-sheet flex w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#E6DEC8] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl dark:border-white/10 dark:bg-[#0D1C19]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E6DEC8]/80 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <Waves className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="khushu-ambient-title"
                className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]"
              >
                أجواء الخشوع والسكينة الصوتية
              </h3>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                أصوات طبيعية هادئة للتلاوة والخلوة والنوم · تعمل ١٠٠٪ بدون إنترنت
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-khushu-ambient-btn"
            aria-label="إغلاق أجواء الخشوع"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {/* Play/Pause Primary Control + Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6DEC8]/80 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]">
            <button
              type="button"
              data-testid="khushu-toggle-play-btn"
              onClick={onTogglePlay}
              className="btn-primary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>إيقاف السكينة</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>تشغيل أجواء الخشوع</span>
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center gap-1">
              {KHUSHU_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.levels)}
                  className="rounded-full border border-[#E6DEC8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#15241F] transition hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#E6EFEA] dark:hover:border-[#D4AF37]/40"
                >
                  {preset.labelAr}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Ambient Sound Sliders */}
          <div className="space-y-2.5">
            {KHUSHU_CHANNELS.map((ch) => {
              const val = levels[ch.id] ?? 0;
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-[#E6DEC8]/80 bg-[#FAF8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1412]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {ch.titleAr}
                      </p>
                      <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                        {ch.subtitleAr}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatArabicNumber(val)}٪
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    aria-label={`مستوى صوت ${ch.titleAr}`}
                    value={val}
                    onChange={(e) =>
                      onChangeLevel(ch.id, Number(e.target.value))
                    }
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#14533D] dark:accent-[#D4AF37]"
                  />
                </div>
              );
            })}
          </div>

          {/* Sleep Timer */}
          <div className="rounded-2xl border border-[#E6DEC8]/80 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                <Timer className="h-3.5 w-3.5 text-[#14533D] dark:text-[#E9CE78]" aria-hidden="true" />
                مؤقّت الإيقاف التلقائي (عند النوم أو الخلوة)
              </span>
              {formattedRemaining && (
                <span className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                  متبقي {formattedRemaining}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SLEEP_OPTIONS.map((mins) => {
                const active = sleepMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onSelectSleepTimer(mins)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border border-[#E6DEC8] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                    }`}
                  >
                    {mins === 0
                      ? 'بلا مؤقّت'
                      : `${formatArabicNumber(mins)} دقيقة`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
