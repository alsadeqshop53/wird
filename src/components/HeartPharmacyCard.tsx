import React, { useEffect, useState } from 'react';
import { Check, Copy, HeartPulse, Sparkles } from 'lucide-react';
import { HEART_REMEDIES } from '../data/heartRemediesData';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface HeartPharmacyCardProps {
  initialStateId?: string | null;
}

export const HeartPharmacyCard: React.FC<HeartPharmacyCardProps> = ({
  initialStateId,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialStateId && HEART_REMEDIES.some((r) => r.id === initialStateId)
      ? initialStateId
      : HEART_REMEDIES[0].id
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialStateId && HEART_REMEDIES.some((r) => r.id === initialStateId)) {
      setSelectedId(initialStateId);
    }
  }, [initialStateId]);

  const active =
    HEART_REMEDIES.find((r) => r.id === selectedId) ?? HEART_REMEDIES[0];

  const shareText = [
    `💚 صيدلية القلوب — وصفة لمن يشعر بـ (${active.label})`,
    '',
    `📖 ${active.ayah} [${active.ayahSource}]`,
    '',
    `✨ ${active.hadith} (${active.hadithSource})`,
    '',
    `🤲 الدعاء: ${active.dua}`,
    '',
    `🌿 اسم الله للتأمل: ${active.allahName} — ${active.allahNameMeaning}`,
    '',
    'من تطبيق وِرد',
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      id="heart-pharmacy-section"
      data-testid="heart-pharmacy-card"
      aria-labelledby="heart-pharmacy-heading"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5DEC9]/75 pb-3 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="icon-tile h-8 w-8 shrink-0">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="heart-pharmacy-heading"
              className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]"
            >
              صيدلية القلوب — كيف حال قلبك الآن؟
            </h2>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#5B6B65] sm:text-xs dark:text-[#9EB0AA]">
            اختر ما يشعر به قلبك لتجد وصفة إيمانية فورية من القرآن والسنة والدعاء.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <WhatsAppShareButton
            variant="compact"
            label="واتساب"
            ariaLabel={`مشاركة وصفة ${active.label} على واتساب`}
            text={shareText}
          />
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="btn-secondary inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                <span>نُسخت</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>نسخ</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 10 Emotional States Selector */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {HEART_REMEDIES.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`heart-state-${item.id}`}
              aria-pressed={isSelected}
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors sm:text-xs ${
                isSelected
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#DCE4E0]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Active Spiritual Prescription */}
      <div
        key={active.id}
        className="animate-panel-enter mt-5 space-y-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 sm:p-5 dark:bg-[#0A1412]/80"
      >
        <div>
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            رسالة طمأنينة لحالة: {active.label}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#16221E] dark:text-[#F3EFE6]">
            {active.empathyLine}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Quranic Ayah */}
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-white p-4 dark:bg-[#111F1C]">
            <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
              آية تُحيي قلبك
            </p>
            <p className="font-quran mt-1.5 text-lg leading-[2] text-[#16221E] dark:text-[#E9CE78]">
              {active.ayah}
            </p>
            <p className="mt-1 text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              {active.ayahSource}
            </p>
          </div>

          {/* Hadith & Name of Allah */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#E5DEC9] bg-white p-4 dark:border-white/10 dark:bg-[#111F1C]">
              <p className="text-xs font-bold text-[#124E39] dark:text-[#4AD295]">
                تسلية نبوية
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#E6EAE8]">
                {active.hadith}
              </p>
              <p className="mt-1 text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
                {active.hadithSource}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DEC9] bg-white px-4 py-3 dark:border-white/10 dark:bg-[#111F1C]">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ادعُ الله باسمه: {active.allahName}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#C5D1CC]">
                {active.allahNameMeaning}
              </p>
            </div>
          </div>
        </div>

        {/* Prophetic Dua */}
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-white p-4 dark:bg-[#111F1C]">
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E5C66F]">
            دعاء لهذه اللحظة
          </p>
          <p className="font-quran mt-1.5 text-lg leading-[2] text-[#16221E] dark:text-[#F3EFE6]">
            «{active.dua}»
          </p>
        </div>

        {/* 3 Immediate Practical Steps */}
        <div>
          <p className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
            ٣ خطوات عملية تفعلها الآن
          </p>
          <ol className="mt-2 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {active.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-xs leading-relaxed text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#DCE4E0]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-[11px] font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                  {formatArabicNumber(idx + 1)}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
