import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, HelpCircle } from 'lucide-react';
import {
  resolveSujudSahwGuidance,
  SUJUD_SAHW_SCENARIOS,
  type SujudSahwScenarioId,
} from '../utils/signatureExpansionLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export const SujudSahwWizardCard: React.FC = () => {
  const [selectedId, setSelectedId] = useState<SujudSahwScenarioId>(
    'missed_first_tashahhud'
  );

  const guidance = resolveSujudSahwGuidance(selectedId);

  const badgeTone =
    guidance.timingCode === 'before_salam'
      ? 'bg-[#14533D] text-white dark:bg-[#2E9E6B] dark:text-[#04140F]'
      : guidance.timingCode === 'after_salam'
        ? 'bg-[#C9A033] text-[#0E1815] dark:bg-[#E5C66F] dark:text-[#0A1412]'
        : 'bg-[#1F5C6E] text-white dark:bg-[#5BBAD5] dark:text-[#06181E]';

  return (
    <section
      data-testid="sujud-sahw-wizard-card"
      aria-label="مرشد سجود السهو الفوري"
      className="sanctuary-card rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
              مرشد سجود السهو الفوري
            </h3>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              اختر ما حدث في صلاتك لتعرف فوراً: هل تسجد قبل السلام أم بعده وماذا تفعل؟
            </p>
          </div>
        </div>

        <WhatsAppShareButton
          variant="compact"
          label="مشاركة الحكم"
          ariaLabel="مشاركة حكم سجود السهو عبر واتساب"
          text={formatDuaOrDhikrForShare({
            title: `حكم سجود السهو: ${guidance.shortTitleAr} (${guidance.timingBadgeAr})`,
            text: `${guidance.questionAr}\n\n${guidance.stepsAr.map((s, i) => `${formatArabicNumber(i + 1)}. ${s}`).join('\n')}`,
            sourceOrVirtue: guidance.evidenceAr,
          })}
        />
      </div>

      {/* 6 Scenario Chips */}
      <div
        role="tablist"
        aria-label="حالات سجود السهو الشائعة"
        className="mt-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3"
      >
        {SUJUD_SAHW_SCENARIOS.map((sc) => {
          const active = sc.id === selectedId;
          return (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`sahw-scenario-${sc.id}`}
              onClick={() => setSelectedId(sc.id)}
              className={`min-h-[40px] rounded-xl border px-2.5 py-2 text-right text-xs font-bold transition ${
                active
                  ? 'border-[#14533D] bg-[#14533D] text-white shadow-xs dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#2C3E37] hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#D1DDD8]'
              }`}
            >
              {sc.shortTitleAr}
            </button>
          );
        })}
      </div>

      {/* Instant Verdict Card */}
      <div
        data-testid="sujud-sahw-verdict-box"
        className="mt-3.5 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#16221E] sm:text-sm dark:text-[#F3EFE6]">
            {guidance.questionAr}
          </p>
          <span
            data-testid="sujud-sahw-timing-badge"
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${badgeTone}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>السجود: {guidance.timingBadgeAr}</span>
          </span>
        </div>

        <ol className="mt-3 space-y-2">
          {guidance.stepsAr.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs leading-relaxed text-[#24342E] dark:text-[#DCE6E2]"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14533D]/12 text-[10px] font-extrabold text-[#14533D] dark:bg-[#E5C66F]/15 dark:text-[#E5C66F]">
                {formatArabicNumber(idx + 1)}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9]/80 pt-2.5 text-[11px] text-[#5B6B65] dark:border-white/10 dark:text-[#9EB0AA]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#14533D] dark:text-[#E9CE78]">
            <BookOpenCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{guidance.evidenceAr}</span>
          </span>
          <span>{guidance.noteAr}</span>
        </div>
      </div>
    </section>
  );
};
