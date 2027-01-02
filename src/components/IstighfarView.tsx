import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Maximize2,
  Pencil,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ISTIGHFAR_VIRTUES_AND_FRUITS,
  SAYYID_AL_ISTIGHFAR_DATA,
} from '../data/duasMasterData';
import {
  ISTIGHFAR_FORMULAS,
  ISTIGHFAR_REMINDER_CAPTION,
} from '../data/quranFallback';
import type { IstighfarFormulaId, TasbihTone } from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';

interface IstighfarViewProps {
  todayCount: number;
  dailyGoal: number;
  allTimeTotal: number;
  selectedFormula: IstighfarFormulaId;
  onSelectFormula: (formula: IstighfarFormulaId) => void;
  onIncrement: (delta?: number) => void;
  onResetToday: () => void;
  onUpdateGoal: (newGoal: number) => void;
  onOpenFocusMode?: () => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  tasbihTone?: TasbihTone;
  onChangeTasbihTone?: (tone: TasbihTone) => void;
}

const GOAL_PRESETS = [100, 300, 500, 1000] as const;

const TONE_OPTIONS: Array<{ key: TasbihTone; label: string }> = [
  { key: 'wood', label: 'خشبي' },
  { key: 'soft', label: 'هادئ' },
  { key: 'silent', label: 'صامت' },
];

export const IstighfarView: React.FC<IstighfarViewProps> = ({
  todayCount,
  dailyGoal,
  allTimeTotal,
  selectedFormula,
  onSelectFormula,
  onIncrement,
  onResetToday,
  onUpdateGoal,
  onOpenFocusMode,
  hapticsEnabled,
  soundEnabled,
  tasbihTone = 'wood',
  onChangeTasbihTone,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(dailyGoal));
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showVirtues, setShowVirtues] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const activeFormula =
    ISTIGHFAR_FORMULAS.find((f) => f.id === selectedFormula) ??
    ISTIGHFAR_FORMULAS[0];

  const progressPct = Math.min(
    100,
    Math.round((todayCount / Math.max(1, dailyGoal)) * 100)
  );
  const goalReached = todayCount >= dailyGoal;

  const handleTap = (delta = 1) => {
    onIncrement(delta);
    const next = todayCount + delta;
    const isMilestone = next === dailyGoal || next % 100 === 0;
    if (soundEnabled && tasbihTone !== 'silent') {
      playTasbihSound(isMilestone, tasbihTone);
    }
    if (
      hapticsEnabled &&
      typeof navigator !== 'undefined' &&
      navigator.vibrate
    ) {
      if (isMilestone) {
        navigator.vibrate([40, 30, 60]);
      } else {
        navigator.vibrate(15);
      }
    }
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(goalDraft, 10);
    if (Number.isFinite(parsed) && parsed >= 10 && parsed <= 100000) {
      onUpdateGoal(parsed);
      setEditingGoal(false);
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    const ok = speakArabicText(text, {
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
    if (ok) setSpeakingId(id);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      {/* Full-Width 2-Column Studio Workspace on Desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Primary Column: Formula Switcher + Main Tactile Counter */}
        <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5 lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                مسبحة الاستغفار
              </h2>
              <p className="truncate text-[11px] text-[#586A63] sm:text-xs dark:text-[#98ACA5]">
                اختر الصيغة واضغط في أي مكان للعدّ
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleSpeak(`formula-${activeFormula.id}`, activeFormula.text)
              }
              className="btn-secondary inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold"
            >
              {speakingId === `formula-${activeFormula.id}` ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>استماع</span>
            </button>
          </div>

          <div
            role="radiogroup"
            aria-label="اختر صيغة الذكر أو الاستغفار"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
          >
            {ISTIGHFAR_FORMULAS.map((formula, idx) => {
              const active = formula.id === activeFormula.id;
              const isLast = idx === ISTIGHFAR_FORMULAS.length - 1;
              const orphanSpanClass =
                isLast && ISTIGHFAR_FORMULAS.length % 2 === 1
                  ? 'col-span-2 sm:col-span-1'
                  : isLast && ISTIGHFAR_FORMULAS.length % 3 === 1
                    ? 'sm:col-span-3'
                    : '';
              return (
                <button
                  key={formula.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectFormula(formula.id)}
                  className={`min-h-[44px] rounded-xl border px-2.5 py-1.5 text-right text-xs font-semibold transition-colors ${orphanSpanClass} ${
                    active
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:bg-[#F2EEE7] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:hover:bg-[#0D1C19]'
                  }`}
                >
                  <span className="block truncate text-[10px] opacity-80">
                    {formula.label}
                  </span>
                  <span className="mt-0.5 block truncate">{formula.text}</span>
                </button>
              );
            })}
          </div>

          {/* Full-Width Serene Integrated Tap Surface */}
          <button
            type="button"
            data-testid="istighfar-tap-button"
            onClick={() => handleTap(1)}
            aria-label={`تسبيح الاستغفار: ${activeFormula.text} — عدد اليوم ${todayCount}`}
            className="touch-manipulation mt-3 flex min-h-[144px] w-full flex-col items-center justify-center rounded-2xl border border-[#DFD5BC]/90 bg-[#FAF7F0] px-4 py-4 text-center transition-transform duration-150 hover:border-[#C9A033]/55 hover:bg-[#F4EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] active:scale-[0.985] dark:border-[#E5C66F]/18 dark:bg-[#0A1815] dark:hover:bg-[#0F211D]"
          >
            <p className="font-quran max-w-xl text-lg leading-[1.9] text-[#14533D] sm:text-xl dark:text-[#E9CE78]">
              {activeFormula.text}
            </p>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                data-testid="istighfar-today-count"
                className="text-4xl leading-none font-extrabold text-[#16221E] tabular-nums sm:text-5xl dark:text-[#F3EFE6]"
              >
                {formatArabicNumber(todayCount)}
              </span>
              <span className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                / {formatArabicNumber(dailyGoal)}
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#E6DEC8] dark:bg-[#1B312C]">
              <div
                className={`h-full rounded-full transition-[width] duration-150 ${
                  goalReached
                    ? 'bg-[#2E9E6B]'
                    : 'bg-[#14533D] dark:bg-[#E5C66F]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <span className="mt-2 text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
              {goalReached
                ? 'تجاوزت هدف اليوم بحمد الله — واصل الذكر'
                : 'اضغط في أي مكان للاستغفار'}
            </span>
          </button>

          {/* Quick Increment & Protected Reset */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={todayCount === 0}
                onClick={() => onIncrement(-1)}
                aria-label="تراجع بمقدار واحد عن الاستغفار"
                className="min-h-[38px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#5B6B65] tabular-nums hover:bg-[#F2EEE7] disabled:opacity-40 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5] dark:hover:bg-[#0D1C19]"
              >
                - ١
              </button>
              <button
                type="button"
                onClick={() => handleTap(10)}
                className="min-h-[38px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#16221E] tabular-nums hover:bg-[#F2EEE7] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:hover:bg-[#0D1C19]"
              >
                + ١٠
              </button>
              <button
                type="button"
                onClick={() => handleTap(33)}
                className="min-h-[38px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#16221E] tabular-nums hover:bg-[#F2EEE7] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:hover:bg-[#0D1C19]"
              >
                + ٣٣
              </button>
            </div>

            <button
              type="button"
              disabled={todayCount === 0}
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#5B6B65] hover:bg-[#F2EEE7] hover:text-[#16221E] disabled:opacity-40 dark:text-[#98ACA5] dark:hover:bg-white/5 dark:hover:text-[#F3EFE6]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تصفير</span>
            </button>
          </div>
        </section>

        {/* Companion Column: Daily Goal Summary + Sayyid al-Istighfar */}
        <div className="space-y-4 lg:col-span-5">
          {/* Summary & Goal Settings Strip */}
          <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                  الإجمالي الكلي للاستغفار
                </p>
                <p
                  data-testid="istighfar-all-time"
                  className="mt-1 text-3xl font-bold text-[#14533D] tabular-nums dark:text-[#E5C66F]"
                >
                  {formatArabicNumber(allTimeTotal)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                  {ISTIGHFAR_REMINDER_CAPTION}
                </p>
              </div>

              {onOpenFocusMode && (
                <button
                  type="button"
                  onClick={onOpenFocusMode}
                  className="btn-secondary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>وضع التركيز</span>
                </button>
              )}
            </div>

            {/* Daily Goal Progress Bar + Quick Goal Presets */}
            <div className="mt-5 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                <span className="tabular-nums">
                  هدف اليوم: {formatArabicNumber(todayCount)} /{' '}
                  {formatArabicNumber(dailyGoal)} ({formatArabicNumber(progressPct)}٪)
                </span>

                {!editingGoal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setGoalDraft(String(dailyGoal));
                      setEditingGoal(true);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#14533D] hover:bg-[#F2EEE7] dark:text-[#D4AF37] dark:hover:bg-white/5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تعديل الهدف</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleSaveGoal}
                    className="flex items-center gap-1.5"
                  >
                    <label htmlFor="istighfar-goal-input" className="sr-only">
                      الهدف اليومي للاستغفار
                    </label>
                    <input
                      id="istighfar-goal-input"
                      type="number"
                      min={10}
                      max={100000}
                      step={10}
                      value={goalDraft}
                      onChange={(e) => setGoalDraft(e.target.value)}
                      className="h-9 w-24 rounded-lg border border-[#E5DEC9] bg-[#FAF8F5] px-2 text-center text-xs font-semibold text-[#16221E] tabular-nums dark:border-white/15 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                    <button
                      type="submit"
                      aria-label="حفظ الهدف اليومي"
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>

              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
                <div
                  className={`h-full rounded-full transition-[width] duration-200 ${
                    goalReached
                      ? 'bg-[#2E9E6B]'
                      : 'bg-[#14533D] dark:bg-[#D4AF37]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Quick Goal Presets + Tone Switcher */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                    أهداف سريعة:
                  </span>
                  {GOAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      data-testid={`istighfar-goal-preset-${preset}`}
                      onClick={() => onUpdateGoal(preset)}
                      className={`min-h-[32px] rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ${
                        dailyGoal === preset
                          ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                      }`}
                    >
                      {formatArabicNumber(preset)}
                    </button>
                  ))}
                </div>

                {onChangeTasbihTone && (
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
                      النغمة:
                    </span>
                    {TONE_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onChangeTasbihTone(opt.key)}
                        className={`min-h-[30px] rounded-lg px-2 text-[11px] font-bold transition-colors ${
                          tasbihTone === opt.key
                            ? 'bg-[#14533D]/15 text-[#14533D] dark:bg-[#D4AF37]/20 dark:text-[#E5C66F]'
                            : 'text-[#5B6B65] hover:bg-black/5 dark:hover:bg-white/5 dark:text-[#98ACA5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Interactive Sayyid al-Istighfar Card */}
          <section
            data-testid="sayyid-istighfar-card"
            className="sanctuary-card rounded-3xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-[#14533D] dark:text-[#E9CE78]">
                <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {SAYYID_AL_ISTIGHFAR_DATA.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    رواه البخاري · {SAYYID_AL_ISTIGHFAR_DATA.meaning}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    handleSpeak('sayyid-istighfar', SAYYID_AL_ISTIGHFAR_DATA.text)
                  }
                  aria-label="الاستماع لسيد الاستغفار"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#14533D] hover:bg-black/5 dark:text-[#D4AF37] dark:hover:bg-white/10"
                >
                  {speakingId === 'sayyid-istighfar' ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      'sayyid-istighfar',
                      SAYYID_AL_ISTIGHFAR_DATA.text
                    )
                  }
                  aria-label="نسخ سيد الاستغفار"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  {copiedId === 'sayyid-istighfar' ? (
                    <Check className="h-4 w-4 text-[#2E9E6B]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadDhikrOrNameCardPng({
                      badge: 'سيد الاستغفار',
                      title: 'أعظم صيغة للاستغفار',
                      mainText: SAYYID_AL_ISTIGHFAR_DATA.text,
                      subtitle: 'رواه البخاري — من قالها موقنًا بها صباحًا أو مساءً',
                      filePrefix: 'wird-sayyid-istighfar',
                    })
                  }
                  aria-label="حفظ سيد الاستغفار كصورة"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="font-quran mt-3 rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 text-lg leading-[2.05] text-[#15241F] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F4EFE4]">
              {SAYYID_AL_ISTIGHFAR_DATA.text}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
              <p className="flex-1 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                {SAYYID_AL_ISTIGHFAR_DATA.virtue}
              </p>
              <button
                type="button"
                onClick={() => handleTap(1)}
                className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>قرأته الآن (+١)</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Collapsible Istighfar Virtues & Fruits (Full-Width 3x2 Grid) */}
      <section className="sanctuary-card rounded-3xl p-5">
        <button
          type="button"
          onClick={() => setShowVirtues((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-right"
        >
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-10 w-10 shrink-0">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                ثمرات الاستغفار من القرآن والسنة (٦ ثمرات عظيمة)
              </h3>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                استحضر وعد الله للمستغفرين بالرزق والغيث والذرية وتفريج الكروب
              </p>
            </div>
          </div>
          {showVirtues ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
          )}
        </button>

        {showVirtues && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E6DEC8]/80 pt-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
            {ISTIGHFAR_VIRTUES_AND_FRUITS.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0A1815]"
              >
                <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  {v.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                  {v.detail}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#15241F] dark:text-[#E5C66F]">
                  {v.evidence}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-istighfar-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-xl dark:border-[#D4AF37]/20 dark:bg-[#0D1C19]">
            <h3
              id="reset-istighfar-title"
              className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]"
            >
              تأكيد تصفير استغفار اليوم
            </h3>
            <p className="mt-2 text-sm text-[#5B6B65] dark:text-[#98ACA5]">
              هل تريد تصفير عدّاد الاستغفار لهذا اليوم (
              {formatArabicNumber(todayCount)})؟
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#5B6B65] hover:bg-[#F2EEE7] dark:text-[#98ACA5] dark:hover:bg-white/5"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetToday();
                  setShowResetConfirm(false);
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                تصفير
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
