import React, { useState } from 'react';
import { Check, Compass, Copy, RotateCcw } from 'lucide-react';
import { INSTANT_MOMENT_ADHKAR } from '../data/instantMomentDhikrData';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export const InstantMomentDhikrCard: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(
    INSTANT_MOMENT_ADHKAR[1].id
  );
  const [tapCount, setTapCount] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const active =
    INSTANT_MOMENT_ADHKAR.find((m) => m.id === selectedId) ??
    INSTANT_MOMENT_ADHKAR[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setTapCount(0);
    setCopied(false);
  };

  const shareText = formatDuaOrDhikrForShare({
    title: active.title,
    text: active.text,
    sourceOrVirtue: `${active.source} · ${active.virtue}`,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  const isDone = tapCount >= active.repeatTarget;

  return (
    <section
      aria-labelledby="instant-moment-dhikr-heading"
      data-testid="instant-moment-dhikr-card"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      <div className="flex items-center gap-2.5">
        <span className="icon-tile h-8 w-8 shrink-0">
          <Compass className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="instant-moment-dhikr-heading"
            className="text-sm font-bold text-[#15241F] dark:text-[#E9CE78]"
          >
            ماذا تقول الآن؟ — ذِكرُ اللحظة بضغطة واحدة
          </h2>
          <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
            اختر الموقف الذي تعيشه الآن ليظهر لك الذكر الصحيح من حصن المسلم فورًا
          </p>
        </div>
      </div>

      {/* 12 Instant Real-Life Moment Buttons */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
        {INSTANT_MOMENT_ADHKAR.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`moment-btn-${item.id}`}
              aria-pressed={isSelected}
              onClick={() => handleSelect(item.id)}
              className={`min-h-[36px] rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                isSelected
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E6DEC8] bg-[#FAF8F5] text-[#15241F] hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#E6EFEA]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Active Moment Dhikr Panel */}
      <div
        key={active.id}
        className="animate-panel-enter mt-3 rounded-2xl border border-[#D4AF37]/25 bg-[#FAF7F0] p-3.5 sm:p-4 dark:bg-[#081311]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            {active.title}
          </p>
          <span className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            {active.source}
          </span>
        </div>

        <p className="font-quran mt-2.5 text-lg leading-[1.95] text-[#15241F] sm:text-xl dark:text-[#F4EFE4]">
          {active.text}
        </p>

        <p className="mt-2 border-t border-[#E6DEC8]/70 pt-2 text-xs text-[#586A63] dark:border-white/10 dark:text-[#C5D1CC]">
          {active.virtue}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="instant-moment-tap-btn"
              onClick={() => setTapCount((c) => c + 1)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold tabular-nums transition active:scale-95 ${
                isDone
                  ? 'bg-[#2E9E6B] text-white'
                  : 'btn-primary'
              }`}
            >
              {isDone && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>
                {isDone
                  ? `تمّت (${formatArabicNumber(tapCount)} / ${formatArabicNumber(active.repeatTarget)})`
                  : `اضغط للذكر (${formatArabicNumber(tapCount)} / ${formatArabicNumber(active.repeatTarget)})`}
              </span>
            </button>
            {tapCount > 0 && (
              <button
                type="button"
                aria-label="تصفير عدّاد الذكر"
                onClick={() => setTapCount(0)}
                className="btn-secondary flex h-9 w-9 items-center justify-center rounded-xl"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <WhatsAppShareButton text={shareText} label="واتساب" />
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
