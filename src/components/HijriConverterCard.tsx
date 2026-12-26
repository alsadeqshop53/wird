import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CalendarDays, Check, Copy, RotateCcw } from 'lucide-react';
import { HIJRI_MONTH_NAMES_AR } from '../data/athkariEnhancementsData';
import {
  convertGregorianToHijri,
  convertHijriToGregorian,
} from '../utils/athkariEnhancementsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface HijriConverterCardProps {
  todayCairo: string; // YYYY-MM-DD
}

const GREGORIAN_MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map((n) => Number.parseInt(n, 10));
  return {
    year: Number.isFinite(y) ? y : 2026,
    month: Number.isFinite(m) ? m : 1,
    day: Number.isFinite(d) ? d : 1,
  };
}

export const HijriConverterCard: React.FC<HijriConverterCardProps> = ({
  todayCairo,
}) => {
  const initialGreg = useMemo(() => parseIsoParts(todayCairo), [todayCairo]);
  const initialHijri = useMemo(
    () =>
      convertGregorianToHijri(
        initialGreg.year,
        initialGreg.month,
        initialGreg.day
      ),
    [initialGreg]
  );

  const [mode, setMode] = useState<'g_to_h' | 'h_to_g'>('g_to_h');
  const [gYear, setGYear] = useState(initialGreg.year);
  const [gMonth, setGMonth] = useState(initialGreg.month);
  const [gDay, setGDay] = useState(initialGreg.day);

  const [hYear, setHYear] = useState(initialHijri.year);
  const [hMonth, setHMonth] = useState(initialHijri.month);
  const [hDay, setHDay] = useState(initialHijri.day);

  const [copied, setCopied] = useState(false);

  const hijriResult = useMemo(
    () => convertGregorianToHijri(gYear, gMonth, gDay),
    [gYear, gMonth, gDay]
  );

  const gregorianResult = useMemo(
    () => convertHijriToGregorian(hYear, hMonth, hDay),
    [hYear, hMonth, hDay]
  );

  const activeResultText =
    mode === 'g_to_h' ? hijriResult.formattedAr : gregorianResult.formattedAr;

  const handleResetToday = () => {
    setGYear(initialGreg.year);
    setGMonth(initialGreg.month);
    setGDay(initialGreg.day);
    setHYear(initialHijri.year);
    setHMonth(initialHijri.month);
    setHDay(initialHijri.day);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeResultText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section
      data-testid="hijri-converter-card"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
            <ArrowLeftRight className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
              محوّل التاريخ (هجري ⇄ ميلادي)
            </h3>
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              تقويم أم القرى — يعمل ١٠٠٪ بدون إنترنت
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetToday}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#586A63] transition hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#98ACA5] dark:hover:text-[#F4EFE4]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>اليوم</span>
        </button>
      </div>

      {/* Mode Toggle */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] p-1 dark:border-white/10 dark:bg-[#0A1412]/70">
        <button
          type="button"
          onClick={() => setMode('g_to_h')}
          data-testid="converter-mode-g-to-h"
          className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-bold transition ${
            mode === 'g_to_h'
              ? 'bg-[#14533D] text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]'
              : 'text-[#586A63] hover:text-[#15241F] dark:text-[#98ACA5] dark:hover:text-[#F4EFE4]'
          }`}
        >
          ميلادي ← هجري
        </button>
        <button
          type="button"
          onClick={() => setMode('h_to_g')}
          data-testid="converter-mode-h-to-g"
          className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-bold transition ${
            mode === 'h_to_g'
              ? 'bg-[#14533D] text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]'
              : 'text-[#586A63] hover:text-[#15241F] dark:text-[#98ACA5] dark:hover:text-[#F4EFE4]'
          }`}
        >
          هجري ← ميلادي
        </button>
      </div>

      {/* Inputs */}
      {mode === 'g_to_h' ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              اليوم
            </span>
            <select
              value={gDay}
              onChange={(e) => setGDay(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {formatArabicNumber(d)}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              الشهر الميلادي
            </span>
            <select
              value={gMonth}
              onChange={(e) => setGMonth(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            >
              {GREGORIAN_MONTHS_AR.map((mName, idx) => (
                <option key={mName} value={idx + 1}>
                  {mName}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              السنة
            </span>
            <input
              type="number"
              min={1938}
              max={2075}
              value={gYear}
              onChange={(e) => {
                const v = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(v)) setGYear(v);
              }}
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2.5 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            />
          </label>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              اليوم الهجري
            </span>
            <select
              value={hDay}
              onChange={(e) => setHDay(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {formatArabicNumber(d)}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              الشهر الهجري
            </span>
            <select
              value={hMonth}
              onChange={(e) => setHMonth(Number(e.target.value))}
              data-testid="converter-hijri-month-select"
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            >
              {HIJRI_MONTH_NAMES_AR.map((mName, idx) => (
                <option key={mName} value={idx + 1}>
                  {mName}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
              السنة الهجرية
            </span>
            <input
              type="number"
              min={1357}
              max={1498}
              value={hYear}
              onChange={(e) => {
                const v = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(v)) setHYear(v);
              }}
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] px-2.5 py-2 text-xs font-bold text-[#15241F] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4]"
            />
          </label>
        </div>
      )}

      {/* Result Banner */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#14533D]/30 bg-[#14533D]/8 px-3.5 py-2.5 dark:border-[#D4AF37]/30 dark:bg-[#D4AF37]/10">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#E9CE78]" />
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
              {mode === 'g_to_h' ? 'الموافق بالتقويم الهجري' : 'الموافق بالتقويم الميلادي'}
            </span>
            <p
              data-testid="hijri-converter-result"
              className="truncate text-xs sm:text-sm font-extrabold text-[#15241F] dark:text-[#F4EFE4]"
            >
              {activeResultText}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="نسخ التاريخ المحوّل"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#14533D]/25 bg-white text-[#14533D] transition hover:bg-[#14533D]/10 dark:border-[#D4AF37]/30 dark:bg-[#0F1F1C] dark:text-[#E9CE78]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </section>
  );
};
