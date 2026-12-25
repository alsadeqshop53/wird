import React, { useMemo, useState } from 'react';
import { Calculator, Scale } from 'lucide-react';
import { KAFFARAH_GUIDES } from '../data/kaffarahAndDuaTimesData';
import {
  calculateKaffarahEstimate,
  type KaffarahKind,
} from '../utils/finalMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

export const KaffarahGuideAndCalcCard: React.FC = () => {
  const [kind, setKind] = useState<KaffarahKind>('oath_yamin');
  const [count, setCount] = useState<number>(1);
  const [mealCost, setMealCost] = useState<number>(80);

  const estimate = useMemo(
    () =>
      calculateKaffarahEstimate({
        kind,
        count,
        mealCostPerPerson: mealCost,
      }),
    [kind, count, mealCost]
  );

  return (
    <section
      data-testid="kaffarah-guide-and-calc"
      className="sanctuary-card rounded-3xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start gap-3">
        <span className="icon-tile h-10 w-10 shrink-0">
          <Scale className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
            حاسبة ودليل الكفارات والفدية الشرعية
          </h3>
          <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
            احسب مقدار الإطعام (بالمساكين والكيلوجرامات والتكلفة التقديرية) مع التأصيل والترتيب الصحيح
          </p>
        </div>
      </div>

      {/* Interactive Calculator */}
      <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 space-y-4 dark:border-[#E2C675]/20 dark:bg-[#0B1815]">
        <div className="flex items-center gap-2 text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>حاسبة تقدير الكفارة والفدية</span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              { key: 'oath_yamin', label: 'كفارة اليمين / النذر' },
              { key: 'ramadan_fidyah', label: 'فدية الصيام (عاجز دائماً)' },
              { key: 'ramadan_intentional', label: 'كفارة إفطار عمد بالجماع' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              data-testid={`kaffarah-kind-${opt.key}`}
              onClick={() => setKind(opt.key)}
              className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                kind === opt.key
                  ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081311]'
                  : 'btn-secondary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
              {kind === 'oath_yamin'
                ? 'عدد الأيمان / النذور'
                : 'عدد الأيام'}
            </span>
            <input
              type="number"
              min={1}
              max={365}
              data-testid="kaffarah-count-input"
              value={count}
              onChange={(e) =>
                setCount(Math.max(1, Math.min(365, Number(e.target.value) || 1)))
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-white px-3 text-sm font-bold tabular-nums text-[#15241F] dark:border-white/15 dark:bg-[#10211D] dark:text-[#F4EFE4]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
              متوسط تكلفة إطعام مسكين واحد (بالمبلغ المحلي)
            </span>
            <input
              type="number"
              min={0}
              max={100000}
              data-testid="kaffarah-meal-cost-input"
              value={mealCost}
              onChange={(e) =>
                setMealCost(Math.max(0, Number(e.target.value) || 0))
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-white px-3 text-sm font-bold tabular-nums text-[#15241F] dark:border-white/15 dark:bg-[#10211D] dark:text-[#F4EFE4]"
            />
          </label>
        </div>

        {/* Result Grid */}
        <div
          data-testid="kaffarah-result-summary"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          <div className="rounded-xl bg-white p-3 dark:bg-[#10211D]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              عدد المساكين للإطعام
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
              {formatArabicNumber(estimate.peopleCount)} مسكين
            </p>
          </div>

          <div className="rounded-xl bg-white p-3 dark:bg-[#10211D]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              مقدار الطعام الأساسي (≈ ١٫٥ كجم/فرد)
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
              {formatArabicNumber(estimate.stapleFoodKg)} كجم
            </p>
          </div>

          <div className="rounded-xl bg-white p-3 dark:bg-[#10211D]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              التكلفة التقديرية للإطعام
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#2E9E6B] tabular-nums dark:text-[#6EE7A8]">
              {formatArabicNumber(estimate.totalCost)}
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#15241F] dark:text-[#D5DFDB]">
          <span className="font-bold text-[#124E39] dark:text-[#E9CE78]">
            الخلاصة الشرعية:{' '}
          </span>
          {estimate.rulingSummaryAr}
          {estimate.fastingAlternativeDays !== null && (
            <span className="font-semibold">
              {' '}
              (مقدار الصيام عند العذر/الترتيب:{' '}
              {formatArabicNumber(estimate.fastingAlternativeDays)} يوماً).
            </span>
          )}
        </p>
      </div>

      {/* Reference Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {KAFFARAH_GUIDES.map((g) => (
          <article
            key={g.id}
            className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 space-y-2 dark:border-white/10 dark:bg-[#0B1815]"
          >
            <h4 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
              {g.title}
            </h4>
            <p className="text-xs leading-relaxed text-[#586A63] dark:text-[#B4C4BE]">
              {g.trigger}
            </p>
            <ul className="space-y-1 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
              {g.orderOfObligation.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E9E6B] dark:bg-[#E5C66F]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] leading-relaxed text-[#124E39] dark:text-[#E9CE78]">
              {g.evidence}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
