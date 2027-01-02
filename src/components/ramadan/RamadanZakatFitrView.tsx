import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  Check,
  Coins,
  HandHeart,
  Info,
  Minus,
  Plus,
  Timer,
  Users,
} from 'lucide-react';
import {
  computeFitrTotals,
  FITR_ESTIMATE_NOTE,
  FITR_FOODS,
  FITR_RULING_TEXT,
  FITR_TIMING_REMINDER,
  formatArabicNumber,
  parseFitrState,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  writeRamadanJson,
  type FitrState,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanZakatFitrViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

export const RamadanZakatFitrView: React.FC<RamadanZakatFitrViewProps> = ({
  todayKey,
  onNavigatePage,
  onNavigateSidebarTarget,
}) => {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<FitrState>(() =>
    parseFitrState(readRamadanJson(RAMADAN_LS_KEYS.fitr))
  );
  const [kgInput, setKgInput] = useState<string>(() =>
    String(parseFitrState(readRamadanJson(RAMADAN_LS_KEYS.fitr)).kgPerSa)
  );
  const [priceInput, setPriceInput] = useState<string>('');
  const [currencyInput, setCurrencyInput] = useState<string>('');

  useEffect(() => {
    const loaded = parseFitrState(readRamadanJson(RAMADAN_LS_KEYS.fitr));
    setState(loaded);
    setKgInput(String(loaded.kgPerSa));
    setPriceInput(loaded.pricePerKg > 0 ? String(loaded.pricePerKg) : '');
    setCurrencyInput(loaded.currency);
  }, [todayKey]);

  const persist = (patch: Partial<FitrState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      writeRamadanJson(RAMADAN_LS_KEYS.fitr, next);
      return next;
    });
  };

  const handleKgChange = (raw: string) => {
    setKgInput(raw);
    const parsed = Number.parseFloat(raw.replace(',', '.'));
    if (!Number.isFinite(parsed)) return;
    const safe = Math.max(0.5, Math.min(8, parsed));
    persist({ kgPerSa: safe });
  };

  const handlePriceChange = (raw: string) => {
    setPriceInput(raw);
    const parsed = Number.parseFloat(raw.replace(',', '.'));
    const safe = Number.isFinite(parsed) ? Math.max(0, Math.min(10_000, parsed)) : 0;
    persist({ pricePerKg: safe });
  };

  const totals = computeFitrTotals(state);
  const selectedFood = FITR_FOODS.find((f) => f.id === state.foodKey) ?? FITR_FOODS[0];

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-fitr-view">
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

      {/* الحكم الموجز */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-fitr-ruling-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-fitr-ruling"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 id="ramadan-fitr-ruling-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
            زكاة الفطر — موجز ما يُعتمد
          </h1>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
          {FITR_RULING_TEXT}
        </p>
      </motion.section>

      {/* الحاسبة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-fitr-calc-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-fitr-calc"
      >
        <h2 id="ramadan-fitr-calc-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
          حاسبة زكاة الفطر
        </h2>

        {/* عدد الأفراد */}
        <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
              <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                عدد المسلمين الذين تُخرِج عنهم (عن نفسك ومن تعولهم)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="ramadan-fitr-members-minus"
                aria-label="إنقاص عدد الأفراد"
                onClick={() => persist({ members: Math.max(1, state.members - 1) })}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                data-testid="ramadan-fitr-members-count"
                className="min-w-[44px] text-center text-xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(state.members)}
              </span>
              <button
                type="button"
                data-testid="ramadan-fitr-members-plus"
                aria-label="زيادة عدد الأفراد"
                onClick={() => persist({ members: Math.min(100, state.members + 1) })}
                className="btn-primary flex h-10 w-10 items-center justify-center rounded-xl"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* نوع الطعام */}
        <div className="mt-3">
          <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">نوع الطعام (صاع من غالب طعام أهل البلد)</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FITR_FOODS.map((food) => (
              <button
                key={food.id}
                type="button"
                data-testid={`ramadan-fitr-food-${food.id}`}
                aria-pressed={state.foodKey === food.id}
                onClick={() => {
                  persist({ foodKey: food.id, kgPerSa: food.kgPerSa });
                  setKgInput(String(food.kgPerSa));
                }}
                className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition-colors ${
                  state.foodKey === food.id
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                }`}
              >
                {food.label}
              </button>
            ))}
          </div>

          <label className="mt-3 flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-2 dark:border-white/10 dark:bg-[#0A1412]/80">
            <span className="text-[11px] font-semibold text-[#16221E] dark:text-[#DCE4E0]">
              نصف الصاع — خاص بطحين القمح في المذهب الحنفي
            </span>
            <input
              type="checkbox"
              data-testid="ramadan-fitr-half-sa"
              checked={state.halfSa}
              onChange={(e) => persist({ halfSa: e.target.checked })}
              className="h-5 w-5 accent-[#14533D] dark:accent-[#D4AF37]"
            />
          </label>

          <div className="mt-3 flex items-center gap-2">
            <label htmlFor="ramadan-fitr-kg" className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
              كيلوغرامات الصاع عندك (قابل للتعديل):
            </label>
            <input
              id="ramadan-fitr-kg"
              type="number"
              inputMode="decimal"
              step="0.1"
              min={0.5}
              max={8}
              value={kgInput}
              onChange={(e) => handleKgChange(e.target.value)}
              onBlur={() => setKgInput(String(state.kgPerSa))}
              className="w-24 min-h-[42px] rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
          </div>
        </div>

        {/* النتيجة بالوزن */}
        <div className="mt-3 rounded-2xl border border-[#D4AF37]/45 bg-[#D4AF37]/8 p-4 text-center dark:bg-[#D4AF37]/10">
          <p className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
            الوزن التقديري الإجمالي ({selectedFood.label}
            {state.halfSa ? ' — نصف صاع' : ''})
          </p>
          <p
            data-testid="ramadan-fitr-total-kg"
            className="font-quran mt-1 text-[clamp(1.9rem,8vw,2.6rem)] font-bold leading-none text-[#14533D] tabular-nums dark:text-[#E9CE78]"
          >
            {formatArabicNumber(totals.totalKg)}
            <span className="ms-2 text-base font-semibold">كغ</span>
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
            {FITR_ESTIMATE_NOTE}
          </p>
        </div>

        {/* التحويل للمبلغ المالي */}
        <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80">
          <div className="flex items-center gap-2">
            <Banknote className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
            <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
              أو أخرِج قيمتها ماليًا بسعر الطعام المحلي
            </p>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <label htmlFor="ramadan-fitr-price" className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
              سعر الكيلوغرام:
            </label>
            <input
              id="ramadan-fitr-price"
              type="number"
              inputMode="decimal"
              step="0.5"
              min={0}
              value={priceInput}
              onChange={(e) => handlePriceChange(e.target.value)}
              onBlur={() => setPriceInput(state.pricePerKg > 0 ? String(state.pricePerKg) : '')}
              placeholder="0"
              className="w-28 min-h-[42px] rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
            <input
              type="text"
              value={currencyInput}
              onChange={(e) => {
                setCurrencyInput(e.target.value.slice(0, 12));
                persist({ currency: e.target.value.slice(0, 12) });
              }}
              placeholder="العملة: ر.س / ج.م / د.إ"
              aria-label="رمز العملة المحلية"
              className="min-h-[42px] w-44 rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-xs font-bold text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
          </div>
          {state.pricePerKg > 0 && (
            <p
              data-testid="ramadan-fitr-total-money"
              className="mt-2.5 rounded-xl bg-[#2E9E6B]/12 px-3 py-2.5 text-center text-sm font-bold text-[#14533D] tabular-nums dark:bg-[#4AD295]/10 dark:text-[#4AD295]"
            >
              المبلغ التقديري: {formatArabicNumber(totals.totalMoney)}{' '}
              {state.currency || 'بوحدة عملتك المحلية'}
            </p>
          )}
        </div>

        {/* إتمام الإخراج */}
        <button
          type="button"
          data-testid="ramadan-fitr-done"
          aria-pressed={state.done}
          onClick={() => persist({ done: !state.done })}
          className={`mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold transition-colors ${
            state.done
              ? 'bg-[#2E9E6B]/12 text-[#14533D] dark:bg-[#4AD295]/12 dark:text-[#4AD295]'
              : 'btn-primary'
          }`}
        >
          {state.done ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>أتممتَ الإخراج بحمد الله</span>
            </>
          ) : (
            <span>أتممت الإخراج — سجِّل ذلك</span>
          )}
        </button>
      </motion.section>

      {/* تذكير وقتها + رابط الصدقات */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-fitr-timing"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Timer className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">تذكير وقتها</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
          {FITR_TIMING_REMINDER}
        </p>
        <button
          type="button"
          data-testid="ramadan-fitr-sadaqah-link"
          onClick={() => onNavigateSidebarTarget?.('today-essentials')}
          className="btn-secondary mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-3.5 text-xs font-bold"
        >
          <HandHeart className="h-4 w-4" aria-hidden="true" />
          <span>الصدقة اليومية والجارية في عُدّة اليوم</span>
        </button>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
          <Coins className="h-3 w-3" aria-hidden="true" />
          <span>الصاع الشرعي يُقاس بالمِكيال لا بالمِزَان؛ والكيلوغرامات هنا تقريبٌ عمليٌّ مألوف.</span>
        </p>
        <p className="mt-2 text-[10px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
          كل ما تُدخله هنا يُحفَظ على جهازك وحده، وتُبنى الحسابات على تقديراتك أنت.
        </p>
      </motion.section>
    </div>
  );
};

export default RamadanZakatFitrView;
