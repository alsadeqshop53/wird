import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CalendarClock,
  Check,
  Copy,
  HandCoins,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  ZakatNisabStandard,
  ZakatRecord,
  ZakatState,
} from '../types/wird';
import {
  calculateAdvancedZakat,
  calculateZakatAlFitr,
  NISAB_SILVER_GRAMS,
  ZAKAT_EIGHT_RECIPIENTS,
} from '../utils/toolsMasterLogic';
import { NISAB_GOLD_GRAMS } from '../utils/islamicToolsLogic';
import { formatArabicNumber, getCairoFormattedDates } from '../utils/wirdLogic';

interface ZakatSuiteCardProps {
  todayCairo: string;
  zakatState: ZakatState;
  onUpdateZakatState: (next: ZakatState) => void;
  onOpenKnowledgeGuide?: (guideId: string) => void;
}

export const ZakatSuiteCard: React.FC<ZakatSuiteCardProps> = ({
  todayCairo,
  zakatState,
  onUpdateZakatState,
  onOpenKnowledgeGuide,
}) => {
  const [tab, setTab] = useState<'mal' | 'fitr' | 'hawl'>('mal');

  // Zakat al-Mal inputs
  const [nisabStandard, setNisabStandard] = useState<ZakatNisabStandard>('gold');
  const [currency, setCurrency] = useState('ج.م');
  const [goldPrice24, setGoldPrice24] = useState('4500');
  const [silverPrice, setSilverPrice] = useState('65');
  const [cashSavings, setCashSavings] = useState('');
  const [gold24, setGold24] = useState('');
  const [gold21, setGold21] = useState('');
  const [gold18, setGold18] = useState('');
  const [silverGrams, setSilverGrams] = useState('');
  const [investments, setInvestments] = useState('');
  const [debts, setDebts] = useState('');
  const [copiedFlash, setCopiedFlash] = useState(false);
  const [savedFlash, setSavedFlash] = useState<string | null>(null);

  // Zakat al-Fitr inputs
  const [fitrMembers, setFitrMembers] = useState('4');
  const [fitrPerPerson, setFitrPerPerson] = useState('50');

  // Hawl reminder drafts
  const [hawlDateDraft, setHawlDateDraft] = useState(zakatState.hawlDate ?? '');
  const [hawlNoteDraft, setHawlNoteDraft] = useState(
    zakatState.hawlHijriNote ?? ''
  );

  const malResult = useMemo(
    () =>
      calculateAdvancedZakat({
        nisabStandard,
        goldPricePerGram24k: Number(goldPrice24) || 0,
        silverPricePerGram: Number(silverPrice) || 0,
        cashSavings: Number(cashSavings) || 0,
        goldGrams24k: Number(gold24) || 0,
        goldGrams21k: Number(gold21) || 0,
        goldGrams18k: Number(gold18) || 0,
        silverGrams: Number(silverGrams) || 0,
        investmentsAndTrade: Number(investments) || 0,
        immediateDebts: Number(debts) || 0,
      }),
    [
      nisabStandard,
      goldPrice24,
      silverPrice,
      cashSavings,
      gold24,
      gold21,
      gold18,
      silverGrams,
      investments,
      debts,
    ]
  );

  const fitrResult = useMemo(
    () => calculateZakatAlFitr(Number(fitrMembers) || 1, Number(fitrPerPerson) || 0),
    [fitrMembers, fitrPerPerson]
  );

  const totalPaidAllTime = useMemo(
    () => zakatState.records.reduce((acc, r) => acc + (r.amount || 0), 0),
    [zakatState.records]
  );

  const flashSaved = (msg: string) => {
    setSavedFlash(msg);
    window.setTimeout(() => setSavedFlash(null), 2200);
  };

  const handleSaveRecord = (kind: 'mal' | 'fitr', amount: number, note: string) => {
    if (amount <= 0) return;
    const hijri = getCairoFormattedDates(new Date()).hijri;
    const rec: ZakatRecord = {
      id: `zk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      date: todayCairo,
      hijriDate: hijri,
      kind,
      amount,
      currencyLabel: currency.trim() || 'ج.م',
      note,
      createdAt: new Date().toISOString(),
    };
    onUpdateZakatState({
      ...zakatState,
      records: [rec, ...zakatState.records],
    });
    flashSaved('تم تسجيل الزكاة في سجلّك بنجاح ✓');
  };

  const handleDeleteRecord = (id: string) => {
    onUpdateZakatState({
      ...zakatState,
      records: zakatState.records.filter((r) => r.id !== id),
    });
  };

  const handleSaveHawl = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateZakatState({
      ...zakatState,
      hawlDate: hawlDateDraft.trim() || undefined,
      hawlHijriNote: hawlNoteDraft.trim() || undefined,
    });
    flashSaved('تم حفظ موعد الحول الهجري ✓');
  };

  const handleCopyMalSummary = async () => {
    const summary = [
      'ملخص حساب الزكاة الشرعية (٢٫٥٪)',
      `• المعيار: ${malResult.nisabLabelAr}`,
      `• قيمة النصاب: ${formatArabicNumber(malResult.nisabThreshold)} ${currency}`,
      `• صافي الوعاء الزكوي: ${formatArabicNumber(malResult.netZakatableWealth)} ${currency}`,
      malResult.pureGold24kGrams > 0
        ? `• صافي الذهب المكافئ لعيار ٢٤: ${formatArabicNumber(malResult.pureGold24kGrams)} جم`
        : '',
      malResult.isZakatDue
        ? `• الزكاة الواجبة: ${formatArabicNumber(malResult.zakatDueAmount)} ${currency}`
        : '• لم يبلغ المال النصاب الشرعي بعد.',
      '— تطبيق وِرد',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard?.writeText(summary);
      setCopiedFlash(true);
      window.setTimeout(() => setCopiedFlash(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      aria-labelledby="zakat-heading"
      data-testid="zakat-calculator-card"
      className="sanctuary-card rounded-3xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
          <Calculator className="h-5 w-5" aria-hidden="true" />
          <h2
            id="zakat-heading"
            className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
          >
            منظومة الزكاة الشرعية الشاملة
          </h2>
        </div>
        {onOpenKnowledgeGuide && (
          <button
            type="button"
            onClick={() => onOpenKnowledgeGuide('zakat_advanced')}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#14533D] hover:underline dark:text-[#E9CE78]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>أحكام الزكاة</span>
          </button>
        )}
      </div>

      {/* 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="أقسام حاسبة الزكاة"
        className="segmented-track mt-4 grid grid-cols-3 gap-1"
      >
        <button
          type="button"
          role="tab"
          data-testid="zakat-tab-mal"
          aria-selected={tab === 'mal'}
          onClick={() => setTab('mal')}
          className={`segmented-tab !min-h-[40px] text-xs font-bold whitespace-nowrap ${
            tab === 'mal' ? 'segmented-tab-active' : ''
          }`}
        >
          زكاة المال (٢٫٥٪)
        </button>
        <button
          type="button"
          role="tab"
          data-testid="zakat-tab-fitr"
          aria-selected={tab === 'fitr'}
          onClick={() => setTab('fitr')}
          className={`segmented-tab !min-h-[40px] text-xs font-bold whitespace-nowrap ${
            tab === 'fitr' ? 'segmented-tab-active' : ''
          }`}
        >
          زكاة الفطر
        </button>
        <button
          type="button"
          role="tab"
          data-testid="zakat-tab-hawl"
          aria-selected={tab === 'hawl'}
          onClick={() => setTab('hawl')}
          className={`segmented-tab !min-h-[40px] text-xs font-bold whitespace-nowrap ${
            tab === 'hawl' ? 'segmented-tab-active' : ''
          }`}
        >
          الحول والمصارف ({formatArabicNumber(zakatState.records.length)})
        </button>
      </div>

      {savedFlash && (
        <p
          role="status"
          data-testid="zakat-saved-flash"
          className="mt-3 rounded-xl border border-[#2E9E6B]/35 bg-[#2E9E6B]/12 px-3.5 py-2 text-xs font-bold text-[#14533D] dark:text-[#4AD295]"
        >
          {savedFlash}
        </p>
      )}

      {/* TAB 1: ZAKAT AL-MAL & MULTI-KARAT GOLD / SILVER */}
      {tab === 'mal' && (
        <div className="animate-panel-enter mt-4 space-y-4">
          {/* Nisab Standard & Currency */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="zakat-nisab-gold"
                onClick={() => setNisabStandard('gold')}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                  nisabStandard === 'gold'
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                نصاب الذهب ({formatArabicNumber(NISAB_GOLD_GRAMS)} جم)
              </button>
              <button
                type="button"
                data-testid="zakat-nisab-silver"
                onClick={() => setNisabStandard('silver')}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                  nisabStandard === 'silver'
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                نصاب الفضة ({formatArabicNumber(NISAB_SILVER_GRAMS)} جم)
              </button>
            </div>

            <select
              aria-label="العملة"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="min-h-[36px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-xs font-bold text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            >
              <option value="ج.م">ج.م (جنيه)</option>
              <option value="ر.س">ر.س (ريال)</option>
              <option value="د.إ">د.إ (درهم)</option>
              <option value="د.ك">د.ك (دينار)</option>
              <option value="USD">USD (دولار)</option>
            </select>
          </div>

          {/* Metal Prices */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="zakat-gold-price"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                سعر جرام الذهب عيار ٢٤ ({currency})
              </label>
              <input
                id="zakat-gold-price"
                type="number"
                min={0}
                value={goldPrice24}
                onChange={(e) => setGoldPrice24(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-silver-price"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                سعر جرام الفضة اليوم ({currency})
              </label>
              <input
                id="zakat-silver-price"
                type="number"
                min={0}
                value={silverPrice}
                onChange={(e) => setSilverPrice(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          {/* Multi-Karat Gold & Silver Inputs */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div>
              <label
                htmlFor="zakat-gold-24"
                className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                ذهب عيار ٢٤ (جم)
              </label>
              <input
                id="zakat-gold-24"
                type="number"
                min={0}
                placeholder="0"
                value={gold24}
                onChange={(e) => setGold24(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-gold-21"
                className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                ذهب عيار ٢١ (جم)
              </label>
              <input
                id="zakat-gold-21"
                data-testid="zakat-gold21-input"
                type="number"
                min={0}
                placeholder="0"
                value={gold21}
                onChange={(e) => setGold21(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-gold-18"
                className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                ذهب عيار ١٨ (جم)
              </label>
              <input
                id="zakat-gold-18"
                type="number"
                min={0}
                placeholder="0"
                value={gold18}
                onChange={(e) => setGold18(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-silver-grams"
                className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                فضة مدخرة (جم)
              </label>
              <input
                id="zakat-silver-grams"
                type="number"
                min={0}
                placeholder="0"
                value={silverGrams}
                onChange={(e) => setSilverGrams(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          {/* Cash, Investments, Debts */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="zakat-cash"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                النقد والمدخرات البنكية
              </label>
              <input
                id="zakat-cash"
                data-testid="zakat-cash-input"
                type="number"
                min={0}
                placeholder="0"
                value={cashSavings}
                onChange={(e) => setCashSavings(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-investments"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                عروض تجارة أو أسهم/ديون لك
              </label>
              <input
                id="zakat-investments"
                type="number"
                min={0}
                placeholder="0"
                value={investments}
                onChange={(e) => setInvestments(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="zakat-debts"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                الديون الحالة عليك (تُخصم)
              </label>
              <input
                id="zakat-debts"
                type="number"
                min={0}
                placeholder="0"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          {/* Result Panel */}
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 sm:p-5 dark:bg-[#0A1412]">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex items-center justify-between text-[#5B6B65] dark:text-[#9EB0AA]">
                <span>{malResult.nisabLabelAr}</span>
                <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                  {formatArabicNumber(malResult.nisabThreshold)} {currency}
                </strong>
              </div>
              {malResult.pureGold24kGrams > 0 && (
                <div className="flex items-center justify-between text-[#5B6B65] dark:text-[#9EB0AA]">
                  <span>مكافئ الذهب الصافي (عيار ٢٤)</span>
                  <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                    {formatArabicNumber(malResult.pureGold24kGrams)} جم
                  </strong>
                </div>
              )}
              <div className="flex items-center justify-between text-[#5B6B65] dark:text-[#9EB0AA]">
                <span>صافي الوعاء الزكوي</span>
                <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                  {formatArabicNumber(malResult.netZakatableWealth)} {currency}
                </strong>
              </div>
            </div>

            <div className="mt-4 border-t border-[#E5DEC9]/70 pt-3.5 dark:border-white/10">
              <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                {malResult.isZakatDue
                  ? 'بلغ المال النصاب — الزكاة الواجبة (٢٫٥٪):'
                  : 'لم يبلغ صافي المال النصاب الشرعي بعد (لا زكاة واجبة، والصدقة باب خير مفتوح)'}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p
                  data-testid="zakat-due-amount"
                  className={`text-3xl font-bold tabular-nums ${
                    malResult.isZakatDue
                      ? 'text-[#14533D] dark:text-[#E9CE78]'
                      : 'text-[#5B6B65] dark:text-[#9EB0AA]'
                  }`}
                >
                  {formatArabicNumber(malResult.zakatDueAmount)}{' '}
                  <span className="text-base font-semibold">{currency}</span>
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyMalSummary()}
                    className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                  >
                    {copiedFlash ? (
                      <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedFlash ? 'تم النسخ' : 'نسخ الملخص'}</span>
                  </button>
                  {malResult.isZakatDue && (
                    <button
                      type="button"
                      data-testid="zakat-save-mal-record"
                      onClick={() =>
                        handleSaveRecord(
                          'mal',
                          malResult.zakatDueAmount,
                          `زكاة مال (${malResult.nisabLabelAr})`
                        )
                      }
                      className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>تسجيل في سجلي</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ZAKAT AL-FITR CALCULATOR */}
      {tab === 'fitr' && (
        <div
          data-testid="zakat-fitr-panel"
          className="animate-panel-enter mt-4 space-y-4"
        >
          <p className="text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
            زكاة الفطر فرضٌ على كل مسلمٍ صغيرٍ أو كبير، تُخرج طعاماً من قوت البلد (صاعاً ≈ ٢٫٥ – ٣ كجم) أو قيمته عند من يُجيزه قبل صلاة عيد الفطر.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fitr-members-input"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>عدد أفراد الأسرة (بمن فيهم المعالون)</span>
              </label>
              <input
                id="fitr-members-input"
                data-testid="fitr-members-input"
                type="number"
                min={1}
                max={100}
                value={fitrMembers}
                onChange={(e) => setFitrMembers(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
            <div>
              <label
                htmlFor="fitr-amount-input"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                قيمة الفرد الواحد ({currency})
              </label>
              <input
                id="fitr-amount-input"
                data-testid="fitr-amount-input"
                type="number"
                min={0}
                value={fitrPerPerson}
                onChange={(e) => setFitrPerPerson(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-5 dark:bg-[#0A1412]">
            <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
              إجمالي زكاة الفطر عن {formatArabicNumber(fitrResult.members)} أفراد (ما يعادل نحو{' '}
              {formatArabicNumber(Math.round(fitrResult.members * 2.75))} كجم طعاماً):
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p
                data-testid="fitr-total-value"
                className="text-3xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(fitrResult.totalAmount)}{' '}
                <span className="text-base font-semibold">{currency}</span>
              </p>
              <button
                type="button"
                data-testid="zakat-save-fitr-record"
                disabled={fitrResult.totalAmount <= 0}
                onClick={() =>
                  handleSaveRecord(
                    'fitr',
                    fitrResult.totalAmount,
                    `زكاة الفطر عن ${formatArabicNumber(fitrResult.members)} أفراد`
                  )
                }
                className="btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-40"
              >
                <HandCoins className="h-4 w-4" />
                <span>تسجيل إخراجها</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HAWL TRACKER, HISTORY & 8 RECIPIENTS */}
      {tab === 'hawl' && (
        <div
          data-testid="zakat-hawl-panel"
          className="animate-panel-enter mt-4 space-y-4"
        >
          {/* Hawl Date Saver */}
          <form
            onSubmit={handleSaveHawl}
            className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              <span>تثبيت موعد الحول السنوي لزكاتك</span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="date"
                aria-label="تاريخ الحول القادم"
                value={hawlDateDraft}
                onChange={(e) => setHawlDateDraft(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
              />
              <input
                type="text"
                maxLength={80}
                value={hawlNoteDraft}
                onChange={(e) => setHawlNoteDraft(e.target.value)}
                placeholder="مثال: ١ رمضان من كل عام هجري"
                className="min-h-[42px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
              />
            </div>
            <div className="mt-2.5 flex justify-end">
              <button
                type="submit"
                className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
              >
                حفظ موعد الحول
              </button>
            </div>
          </form>

          {/* Payment History */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
                سجل الزكوات المُخرجة
              </h3>
              {totalPaidAllTime > 0 && (
                <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                  الإجمالي: {formatArabicNumber(totalPaidAllTime)}
                </span>
              )}
            </div>
            {zakatState.records.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-dashed border-[#D8CEB6] p-4 text-center text-xs text-[#5B6B65] dark:border-white/15 dark:text-[#9EB0AA]">
                لم تُسجّل زكاة بعد — احسب زكاتك في التبويب السابق واضغط «تسجيل في سجلي».
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {zakatState.records.map((rec) => (
                  <div
                    key={rec.id}
                    data-testid="zakat-record-row"
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1412]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                        {formatArabicNumber(rec.amount)} {rec.currencyLabel} ·{' '}
                        {rec.kind === 'fitr' ? 'زكاة الفطر' : 'زكاة المال'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
                        {rec.hijriDate || rec.date}
                        {rec.note ? ` · ${rec.note}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="حذف سجل الزكاة"
                      onClick={() => handleDeleteRecord(rec.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5B6B65] hover:text-red-500 dark:text-[#9EB0AA]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 8 Sharia Recipients */}
          <div className="border-t border-[#E5DEC9]/70 pt-3.5 dark:border-white/10">
            <h3 className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
              مصارف الزكاة الثمانية (سورة التوبة · الآية ٦٠)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ZAKAT_EIGHT_RECIPIENTS.map((item) => (
                <div
                  key={item.num}
                  className="rounded-xl border border-[#E5DEC9]/75 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70"
                >
                  <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                    {formatArabicNumber(item.num)}. {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
