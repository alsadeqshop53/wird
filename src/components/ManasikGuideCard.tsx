import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Footprints,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  HAJJ_STEPS,
  IHRAM_PROHIBITIONS,
  UMRAH_STEPS,
} from '../data/manasikAndRuqyahData';
import type { ManasikJamaratCounts, ManasikProgress } from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import {
  HAJJ_TYPES_COMPARISON,
  MANASIK_PACKING_ITEMS,
  MIQATS_CATALOG,
} from '../utils/toolsMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface ManasikGuideCardProps {
  manasik: ManasikProgress;
  onUpdateManasik: (next: ManasikProgress) => void;
}

const DEFAULT_JAMARAT: ManasikJamaratCounts = {
  sughra: 0,
  wusta: 0,
  kubra: 0,
};

const JAMARAT_META: Array<{
  key: keyof ManasikJamaratCounts;
  label: string;
  hint: string;
}> = [
  { key: 'sughra', label: 'الجمرة الصغرى', hint: 'يُدعى بعدها مستقبلاً القبلة' },
  { key: 'wusta', label: 'الجمرة الوسطى', hint: 'يُدعى بعدها مستقبلاً القبلة' },
  { key: 'kubra', label: 'جمرة العقبة الكبرى', hint: 'ينصرف بعدها ولا يقف للدعاء' },
];

export const ManasikGuideCard: React.FC<ManasikGuideCardProps> = ({
  manasik,
  onUpdateManasik,
}) => {
  const [mode, setMode] = useState<'umrah' | 'hajj'>('umrah');
  const [openDrawer, setOpenDrawer] = useState<
    'none' | 'prohibitions' | 'miqats' | 'hajj_types' | 'packing'
  >('none');
  const [speakingStepId, setSpeakingStepId] = useState<string | null>(null);
  const [copiedStepId, setCopiedStepId] = useState<string | null>(null);

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const steps = mode === 'umrah' ? UMRAH_STEPS : HAJJ_STEPS;
  const doneList =
    mode === 'umrah' ? manasik.umrahDoneSteps : manasik.hajjDoneSteps;
  const doneSet = new Set(doneList);
  const completedCount = steps.filter((s) => doneSet.has(s.id)).length;

  const jamarat = manasik.jamaratCounts ?? DEFAULT_JAMARAT;
  const packingChecked = new Set(manasik.packingCheckedIds ?? []);

  const toggleDrawer = (
    key: 'prohibitions' | 'miqats' | 'hajj_types' | 'packing'
  ) => {
    setOpenDrawer((prev) => (prev === key ? 'none' : key));
  };

  const toggleStep = (stepId: string) => {
    const nextList = doneSet.has(stepId)
      ? doneList.filter((id) => id !== stepId)
      : [...doneList, stepId];
    if (mode === 'umrah') {
      onUpdateManasik({ ...manasik, umrahDoneSteps: nextList });
    } else {
      onUpdateManasik({ ...manasik, hajjDoneSteps: nextList });
    }
  };

  const setTawaf = (nextLap: number) => {
    const clamped = Math.max(0, Math.min(7, nextLap));
    onUpdateManasik({ ...manasik, tawafLap: clamped });
  };

  const setSai = (nextLap: number) => {
    const clamped = Math.max(0, Math.min(7, nextLap));
    onUpdateManasik({ ...manasik, saiLap: clamped });
  };

  const setJamaratCount = (
    key: keyof ManasikJamaratCounts,
    nextVal: number
  ) => {
    const clamped = Math.max(0, Math.min(7, nextVal));
    onUpdateManasik({
      ...manasik,
      jamaratCounts: {
        ...jamarat,
        [key]: clamped,
      },
    });
  };

  const resetAllJamarat = () => {
    onUpdateManasik({
      ...manasik,
      jamaratCounts: { sughra: 0, wusta: 0, kubra: 0 },
    });
  };

  const togglePackingItem = (itemId: string) => {
    const current = manasik.packingCheckedIds ?? [];
    const next = packingChecked.has(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId];
    onUpdateManasik({ ...manasik, packingCheckedIds: next });
  };

  const resetCurrentChecklist = () => {
    if (mode === 'umrah') {
      onUpdateManasik({ ...manasik, umrahDoneSteps: [], tawafLap: 0, saiLap: 0 });
    } else {
      onUpdateManasik({
        ...manasik,
        hajjDoneSteps: [],
        jamaratCounts: { sughra: 0, wusta: 0, kubra: 0 },
      });
    }
  };

  const handleSpeakDua = (stepId: string, text: string) => {
    if (speakingStepId === stepId) {
      stopArabicSpeech();
      setSpeakingStepId(null);
      return;
    }
    setSpeakingStepId(stepId);
    const ok = speakArabicText(text, {
      onEnd: () => setSpeakingStepId((cur) => (cur === stepId ? null : cur)),
      onError: () => setSpeakingStepId((cur) => (cur === stepId ? null : cur)),
    });
    if (!ok) setSpeakingStepId(null);
  };

  const handleCopyDua = async (stepId: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedStepId(stepId);
      window.setTimeout(() => setCopiedStepId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      aria-labelledby="manasik-heading"
      data-testid="manasik-guide-card"
      className="sanctuary-card rounded-3xl p-5 sm:p-6"
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
            <Compass className="h-5 w-5" aria-hidden="true" />
            <h2
              id="manasik-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              دليل العمرة والحج والمناسك التفاعلي
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            رفيقك العملي خطوة بخطوة مع عدّاد الطواف والسعي والجمرات وأدعية
            المناسك الصوتية والمواقيت وحقيبة الإحرام (دون إنترنت).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="اختيار العمرة أو الحج"
          className="segmented-track grid grid-cols-2 gap-1"
        >
          <button
            type="button"
            role="tab"
            data-testid="manasik-tab-umrah"
            aria-selected={mode === 'umrah'}
            onClick={() => setMode('umrah')}
            className={`segmented-tab !min-h-[40px] px-4 text-xs font-bold whitespace-nowrap ${
              mode === 'umrah' ? 'segmented-tab-active' : ''
            }`}
          >
            مناسك العمرة
          </button>
          <button
            type="button"
            role="tab"
            data-testid="manasik-tab-hajj"
            aria-selected={mode === 'hajj'}
            onClick={() => setMode('hajj')}
            className={`segmented-tab !min-h-[40px] px-4 text-xs font-bold whitespace-nowrap ${
              mode === 'hajj' ? 'segmented-tab-active' : ''
            }`}
          >
            مناسك الحج
          </button>
        </div>
      </div>

      {/* Live Tawaf & Sa'i Lap Counters (0-7) */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Tawaf Counter */}
        <div
          data-testid="tawaf-counter-box"
          className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                عدّاد أشواط الطواف
              </p>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                من الحجر الأسود إلى الحجر الأسود
              </p>
            </div>
            <button
              type="button"
              aria-label="تصفير أشواط الطواف"
              onClick={() => setTawaf(0)}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              data-testid="tawaf-minus-btn"
              aria-label="إنقاص شوط طواف"
              disabled={manasik.tawafLap <= 0}
              onClick={() => setTawaf(manasik.tawafLap - 1)}
              className="btn-secondary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="text-center">
              <p
                data-testid="tawaf-lap-value"
                className="text-3xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(manasik.tawafLap)} / ٧
              </p>
              <p className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                {manasik.tawafLap === 7
                  ? 'أتممت الطواف بحمد الله'
                  : manasik.tawafLap === 0
                    ? 'استقبل الحجر الأسود وابدأ'
                    : `الشوط رقم ${formatArabicNumber(manasik.tawafLap)}`}
              </p>
            </div>

            <button
              type="button"
              data-testid="tawaf-plus-btn"
              aria-label="إضافة شوط طواف"
              disabled={manasik.tawafLap >= 7}
              onClick={() => setTawaf(manasik.tawafLap + 1)}
              className="btn-primary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((lap) => (
              <div
                key={lap}
                className={`h-1.5 rounded-full transition-colors ${
                  lap <= manasik.tawafLap
                    ? 'bg-[#2E9E6B]'
                    : 'bg-[#E5DEC9] dark:bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Sa'i Counter */}
        <div
          data-testid="sai-counter-box"
          className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                <span>عدّاد أشواط السعي</span>
              </p>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                يبدأ بالصفا (فردي) وينتهي بالمروة (٧)
              </p>
            </div>
            <button
              type="button"
              aria-label="تصفير أشواط السعي"
              onClick={() => setSai(0)}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              data-testid="sai-minus-btn"
              aria-label="إنقاص شوط سعي"
              disabled={manasik.saiLap <= 0}
              onClick={() => setSai(manasik.saiLap - 1)}
              className="btn-secondary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="text-center">
              <p
                data-testid="sai-lap-value"
                className="text-3xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(manasik.saiLap)} / ٧
              </p>
              <p className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                {manasik.saiLap === 7
                  ? 'أتممت السعي عند المروة بحمد الله'
                  : manasik.saiLap === 0
                    ? 'ابدأ من الصفا متجهاً للمروة'
                    : manasik.saiLap % 2 === 1
                      ? 'الاتجاه: الصفا ← المروة'
                      : 'الاتجاه: المروة ← الصفا'}
              </p>
            </div>

            <button
              type="button"
              data-testid="sai-plus-btn"
              aria-label="إضافة شوط سعي"
              disabled={manasik.saiLap >= 7}
              onClick={() => setSai(manasik.saiLap + 1)}
              className="btn-primary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((lap) => (
              <div
                key={lap}
                className={`h-1.5 rounded-full transition-colors ${
                  lap <= manasik.saiLap
                    ? 'bg-[#D4AF37]'
                    : 'bg-[#E5DEC9] dark:bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hajj Jamarat 3-Pillar Pebble Counter (visible in Hajj mode) */}
      {mode === 'hajj' && (
        <div
          data-testid="jamarat-counter-box"
          className="mt-4 rounded-2xl border border-[#D4AF37]/35 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                عدّاد حصيات رمي الجمرات (٧ حصيات لكل جمرة مع التكبير)
              </p>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                يكبّر الحاج مع كل حصاة: «الله أكبر» — ويُحفظ العد تلقائياً.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllJamarat}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تصفير الكل</span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {JAMARAT_META.map((pillar) => {
              const count = jamarat[pillar.key] ?? 0;
              return (
                <div
                  key={pillar.key}
                  className="rounded-xl border border-[#E5DEC9] bg-white p-3 dark:border-white/10 dark:bg-[#111F1C]"
                >
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {pillar.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                    {pillar.hint}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid={`jamarat-${pillar.key}-minus`}
                      aria-label={`إنقاص حصاة ${pillar.label}`}
                      disabled={count <= 0}
                      onClick={() => setJamaratCount(pillar.key, count - 1)}
                      className="btn-secondary flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      data-testid={`jamarat-${pillar.key}-val`}
                      className={`text-lg font-bold tabular-nums ${
                        count === 7
                          ? 'text-[#2E9E6B]'
                          : 'text-[#14533D] dark:text-[#E9CE78]'
                      }`}
                    >
                      {formatArabicNumber(count)} / ٧
                    </span>
                    <button
                      type="button"
                      data-testid={`jamarat-${pillar.key}-plus`}
                      aria-label={`إضافة حصاة ${pillar.label}`}
                      disabled={count >= 7}
                      onClick={() => setJamaratCount(pillar.key, count + 1)}
                      className="btn-primary flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Reference Drawers: Prohibitions, 5 Miqats, 3 Hajj Types, Travel Packing */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          data-testid="manasik-drawer-prohibitions"
          aria-expanded={openDrawer === 'prohibitions'}
          onClick={() => toggleDrawer('prohibitions')}
          className={`flex min-h-[42px] items-center justify-between gap-1.5 rounded-2xl border px-3 py-2 text-right text-xs font-bold transition-colors ${
            openDrawer === 'prohibitions'
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-900 dark:text-amber-300'
              : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">محظورات الإحرام</span>
          </span>
          {openDrawer === 'prohibitions' ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          data-testid="manasik-drawer-miqats"
          aria-expanded={openDrawer === 'miqats'}
          onClick={() => toggleDrawer('miqats')}
          className={`flex min-h-[42px] items-center justify-between gap-1.5 rounded-2xl border px-3 py-2 text-right text-xs font-bold transition-colors ${
            openDrawer === 'miqats'
              ? 'border-[#14533D] bg-[#14533D]/12 text-[#14533D] dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
              : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]" />
            <span className="truncate">المواقيت الخمسة</span>
          </span>
          {openDrawer === 'miqats' ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          data-testid="manasik-drawer-hajj-types"
          aria-expanded={openDrawer === 'hajj_types'}
          onClick={() => toggleDrawer('hajj_types')}
          className={`flex min-h-[42px] items-center justify-between gap-1.5 rounded-2xl border px-3 py-2 text-right text-xs font-bold transition-colors ${
            openDrawer === 'hajj_types'
              ? 'border-[#14533D] bg-[#14533D]/12 text-[#14533D] dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
              : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]" />
            <span className="truncate">أنواع الحج الثلاثة</span>
          </span>
          {openDrawer === 'hajj_types' ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          data-testid="manasik-drawer-packing"
          aria-expanded={openDrawer === 'packing'}
          onClick={() => toggleDrawer('packing')}
          className={`flex min-h-[42px] items-center justify-between gap-1.5 rounded-2xl border px-3 py-2 text-right text-xs font-bold transition-colors ${
            openDrawer === 'packing'
              ? 'border-[#14533D] bg-[#14533D]/12 text-[#14533D] dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
              : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Backpack className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]" />
            <span className="truncate">
              حقيبة الإحرام ({formatArabicNumber(packingChecked.size)}/
              {formatArabicNumber(MANASIK_PACKING_ITEMS.length)})
            </span>
          </span>
          {openDrawer === 'packing' ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
      </div>

      {/* Active Drawer Content */}
      {openDrawer === 'prohibitions' && (
        <div className="mt-3 rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4">
          <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
            محظورات الإحرام الستة (يجب تجنبها بعد الدخول في النية)
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D8]">
            {IHRAM_PROHIBITIONS.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-bold text-amber-700 tabular-nums dark:text-amber-300">
                  {formatArabicNumber(idx + 1)}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {openDrawer === 'miqats' && (
        <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80">
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            المواقيت المكانية الخمسة التي لا يجوز تجاوزها بلا إحرام لقاصد النسك
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {MIQATS_CATALOG.map((m) => (
              <div
                key={m.name}
                className="rounded-xl border border-[#E5DEC9] bg-white p-3 dark:border-white/10 dark:bg-[#111F1C]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {m.name}
                  </p>
                  <span className="text-[11px] font-semibold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                    {m.distanceKm}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                  {m.forWhom}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {openDrawer === 'hajj_types' && (
        <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80">
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            مقارنة سريعة بين أنساك الحج الثلاثة
          </p>
          <div className="mt-2.5 space-y-2">
            {HAJJ_TYPES_COMPARISON.map((ht) => (
              <div
                key={ht.type}
                className="rounded-xl border border-[#E5DEC9] bg-white p-3 dark:border-white/10 dark:bg-[#111F1C]"
              >
                <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  {ht.type}
                </p>
                <p className="font-quran mt-1 text-sm text-[#14533D] dark:text-[#E9CE78]">
                  التلبية: «{ht.niyyah}»
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                  {ht.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {openDrawer === 'packing' && (
        <div
          data-testid="manasik-packing-panel"
          className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80"
        >
          <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            قائمة تجهيز حقيبة السفر والإحرام (تُحفظ تلقائياً)
          </p>
          <div className="mt-2.5 space-y-2">
            {MANASIK_PACKING_ITEMS.map((item) => {
              const checked = packingChecked.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`manasik-pack-${item.id}`}
                  aria-pressed={checked}
                  onClick={() => togglePackingItem(item.id)}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs transition-colors ${
                    checked
                      ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                      : 'border-[#E5DEC9] bg-white text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]'
                  }`}
                >
                  <span className={checked ? 'line-through opacity-85' : ''}>
                    {item.label}
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checked
                        ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                        : 'border-[#C8BFA8] dark:border-white/20'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step-by-Step Checklist */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
            {mode === 'umrah'
              ? 'خطوات العمرة خطوة بخطوة'
              : 'مراحل الحج يوماً بيوم'}
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              {formatArabicNumber(completedCount)} /{' '}
              {formatArabicNumber(steps.length)}
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetCurrentChecklist}
                className="text-xs font-semibold text-[#586A63] hover:underline dark:text-[#98ACA5]"
              >
                بدء من جديد
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {steps.map((step) => {
            const done = doneSet.has(step.id);
            const isSpeaking = speakingStepId === step.id;
            return (
              <article
                key={step.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  done
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/8'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#14533D]/12 text-xs font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                        {formatArabicNumber(step.order)}
                      </span>
                      <h4 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {step.title}
                      </h4>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      {step.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid={`manasik-step-toggle-${step.id}`}
                    aria-pressed={done}
                    aria-label={
                      done
                        ? `إلغاء إتمام ${step.title}`
                        : `تحديد إتمام ${step.title}`
                    }
                    onClick={() => toggleStep(step.id)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                      done
                        ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                        : 'border-[#E5DEC9] bg-white text-[#15241F] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F4EFE4]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{done ? 'تمّت' : 'إتمام'}</span>
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#344640] dark:text-[#C5D1CC]">
                  {step.details}
                </p>

                {step.duaOrDhikr && (
                  <div className="mt-3 rounded-xl border border-[#D4AF37]/25 bg-white/80 p-3 dark:bg-[#111F1C]/80">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-quran flex-1 text-base leading-[1.9] text-[#14533D] dark:text-[#E9CE78]">
                        {step.duaOrDhikr}
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`الاستماع لذكر ${step.title}`}
                          onClick={() =>
                            handleSpeakDua(step.id, step.duaOrDhikr!)
                          }
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            isSpeaking
                              ? 'bg-[#D4AF37]/25 text-[#14533D] dark:text-[#E9CE78]'
                              : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                          }`}
                        >
                          {isSpeaking ? (
                            <Square className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`نسخ ذكر ${step.title}`}
                          onClick={() =>
                            void handleCopyDua(step.id, step.duaOrDhikr!)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                        >
                          {copiedStepId === step.id ? (
                            <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-2.5 text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                  تنبيه عملي: {step.keyTip}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
