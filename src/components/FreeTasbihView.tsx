import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Download,
  EyeOff,
  Infinity as InfinityIcon,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TasbihItem, TasbihTone } from '../types/wird';
import {
  advancePostPrayerState,
  POST_PRAYER_TASBIH_STEPS,
  POST_PRAYER_TOTAL_TARGET,
  SUGGESTED_TASBIH_PRESETS,
} from '../utils/adhkarMasterLogic';
import {
  speakArabicPhrase,
  stopArabicSpeech,
} from '../utils/beginnerAudioHelper';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';
import { BlindTapTasbihModal } from './BlindTapTasbihModal';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface FreeTasbihViewProps {
  items: TasbihItem[];
  onIncrementItem: (id: string, delta?: number) => void;
  onResetItemRound: (id: string) => void;
  onAddCustomItem: (title: string, text: string, target: number) => void;
  onDeleteCustomItem: (id: string) => void;
  onUpdateItemTarget?: (id: string, target: number, unlimited?: boolean) => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  tasbihTone?: TasbihTone;
  onChangeTasbihTone?: (tone: TasbihTone) => void;
}

const TARGET_PRESETS = [33, 34, 100, 300, 1000];

const TONE_OPTIONS: Array<{ id: TasbihTone; label: string }> = [
  { id: 'wood', label: 'خرزة خشبية' },
  { id: 'soft', label: 'نغمة هادئة' },
  { id: 'silent', label: 'صامت' },
];

export const FreeTasbihView: React.FC<FreeTasbihViewProps> = ({
  items,
  onIncrementItem,
  onResetItemRound,
  onAddCustomItem,
  onDeleteCustomItem,
  onUpdateItemTarget,
  hapticsEnabled,
  soundEnabled,
  tasbihTone = 'wood',
  onChangeTasbihTone,
}) => {
  const [mode, setMode] = useState<'free' | 'post_prayer'>('free');
  const [selectedId, setSelectedId] = useState<string>(
    items[0]?.id ?? 'subhanallah'
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [newTarget, setNewTarget] = useState(33);
  const [pulseRing, setPulseRing] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [blindTapOpen, setBlindTapOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Automatic Post-Prayer 33-33-33-1 sequence state
  const [ppStepIndex, setPpStepIndex] = useState(0);
  const [ppStepCount, setPpStepCount] = useState(0);
  const [ppTotalDone, setPpTotalDone] = useState(0);
  const [ppCompleted, setPpCompleted] = useState(false);

  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? items[0],
    [items, selectedId]
  );

  const totalAllDhikr = useMemo(
    () => items.reduce((sum, item) => sum + (item.totalAllTime || 0), 0),
    [items]
  );

  const triggerFeedback = useCallback(
    (isMilestone: boolean) => {
      if (
        hapticsEnabled &&
        typeof navigator !== 'undefined' &&
        navigator.vibrate
      ) {
        navigator.vibrate(isMilestone ? [35, 30, 55] : 12);
      }
      if (soundEnabled && tasbihTone !== 'silent') {
        playTasbihSound(isMilestone, tasbihTone);
      }
      setPulseRing(true);
      window.setTimeout(() => setPulseRing(false), 160);
    },
    [hapticsEnabled, soundEnabled, tasbihTone]
  );

  const handleTapFree = useCallback(() => {
    if (!activeItem) return;
    const target = Math.max(1, activeItem.target);
    const nextCount = activeItem.count + 1;
    const hitTarget =
      !activeItem.unlimited && nextCount > 0 && nextCount % target === 0;
    onIncrementItem(activeItem.id, 1);
    triggerFeedback(hitTarget);
  }, [activeItem, onIncrementItem, triggerFeedback]);

  const handleTapPostPrayer = useCallback(() => {
    if (ppCompleted) return;
    const res = advancePostPrayerState(ppStepIndex, ppStepCount);
    setPpStepIndex(res.nextStepIndex);
    setPpStepCount(res.nextStepCount);
    setPpTotalDone(res.totalDone);
    setPpCompleted(res.allCompleted);
    triggerFeedback(res.stepCompleted || res.allCompleted);
  }, [ppCompleted, ppStepCount, ppStepIndex, triggerFeedback]);

  const handleResetPostPrayer = useCallback(() => {
    setPpStepIndex(0);
    setPpStepCount(0);
    setPpTotalDone(0);
    setPpCompleted(false);
  }, []);

  // Keyboard support in Full-Screen Eyes-Free mode (Space / Enter to count, Escape to exit)
  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setFullscreenOpen(false);
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (mode === 'post_prayer') {
          handleTapPostPrayer();
        } else {
          handleTapFree();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreenOpen, handleTapFree, handleTapPostPrayer, mode]);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  if (!activeItem) return null;

  const isUnlimited = Boolean(activeItem.unlimited);
  const target = Math.max(1, activeItem.target);
  const pct = isUnlimited
    ? ((activeItem.count % 33) / 33) * 100
    : Math.min(100, Math.round((activeItem.count / target) * 100));
  const isRoundComplete = !isUnlimited && activeItem.count >= target;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  const currentPpStep = POST_PRAYER_TASBIH_STEPS[ppStepIndex];
  const ppPct = Math.min(
    100,
    Math.round((ppTotalDone / POST_PRAYER_TOTAL_TARGET) * 100)
  );
  const ppDashOffset = circumference * (1 - ppPct / 100);

  const handleUndo = () => {
    if (activeItem.count <= 0) return;
    onIncrementItem(activeItem.id, -1);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newText.trim();
    if (!text) return;
    const title = newTitle.trim() || text.slice(0, 30);
    onAddCustomItem(title, text, Math.max(1, Math.min(10000, newTarget)));
    setNewTitle('');
    setNewText('');
    setNewTarget(33);
    setShowAddForm(false);
  };

  const handleSpeakText = (text: string) => {
    if (isSpeaking) {
      stopArabicSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakArabicPhrase(text, 0.85, {
      onEnd: () => setIsSpeaking(false),
    });
  };

  const existingTitles = new Set(items.map((i) => i.title.trim()));

  return (
    <div
      data-testid="free-tasbih-view"
      className="space-y-4"
    >
      {/* Top Studio Bar: Mode Switcher + Tone Selector */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="أوضاع السبحة الإلكترونية"
          className="segmented-track grid flex-1 grid-cols-2 gap-1"
        >
          <button
            type="button"
            role="tab"
            data-testid="tasbih-mode-free"
            aria-selected={mode === 'free'}
            onClick={() => setMode('free')}
            className={`segmented-tab text-xs font-bold sm:text-sm ${
              mode === 'free' ? 'segmented-tab-active' : ''
            }`}
          >
            السبحة الحرة
          </button>
          <button
            type="button"
            role="tab"
            data-testid="tasbih-mode-post-prayer"
            aria-selected={mode === 'post_prayer'}
            onClick={() => setMode('post_prayer')}
            className={`segmented-tab text-xs font-bold sm:text-sm ${
              mode === 'post_prayer' ? 'segmented-tab-active' : ''
            }`}
          >
            <span>تسبيح بعد الصلاة</span>
            <span className="hidden sm:inline"> (٣٣–٣٣–٣٣–١)</span>
          </button>
          <button
            type="button"
            data-testid="open-blind-tap-tasbih-btn"
            onClick={() => setBlindTapOpen(true)}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#C9A033]/35 bg-[#C9A033]/10 px-3 text-xs font-bold whitespace-nowrap text-[#8C6A14] transition hover:bg-[#C9A033]/20 dark:border-[#E5C66F]/30 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مسبحة صامتة</span>
          </button>
        </div>

        <BlindTapTasbihModal
          open={blindTapOpen}
          onClose={() => setBlindTapOpen(false)}
          hapticsEnabled={hapticsEnabled}
        />

        {/* Tone Selector Strip */}
        {onChangeTasbihTone && (
          <div className="sanctuary-card flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2 lg:shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
              {tasbihTone === 'silent' ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#14533D] dark:text-[#E9CE78]" aria-hidden="true" />
              )}
              <span>صوت السبحة:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TONE_OPTIONS.map((opt) => {
                const active = tasbihTone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`tasbih-tone-${opt.id}`}
                    onClick={() => {
                      onChangeTasbihTone(opt.id);
                      if (soundEnabled && opt.id !== 'silent') {
                        playTasbihSound(false, opt.id);
                      }
                    }}
                    className={`min-h-[34px] rounded-xl px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* MODE B: Automatic Post-Prayer Tasbih (33-33-33-1 = 100) */}
      {mode === 'post_prayer' ? (
        <section
          data-testid="post-prayer-tasbih-panel"
          className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-right">
                <div>
                  <h2 className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]">
                    تسبيح دُبر الصلوات التلقائي
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    ينتقل تلقائيًا بين التسبيح والتحميد والتكبير وختام المائة
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="tasbih-fullscreen-btn"
                  onClick={() => setFullscreenOpen(true)}
                  className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ملء الشاشة</span>
                </button>
              </div>

              {/* 4-Step Progress Strip */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {POST_PRAYER_TASBIH_STEPS.map((step, idx) => {
                  const isDone = ppCompleted || idx < ppStepIndex;
                  const isCurrent = !ppCompleted && idx === ppStepIndex;
                  const stepDisplayCount = isDone
                    ? step.target
                    : isCurrent
                      ? ppStepCount
                      : 0;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-xl border px-2.5 py-2 text-center transition-colors ${
                        isDone
                          ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                          : isCurrent
                            ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                            : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                      }`}
                    >
                      <p className="text-xs font-bold">{step.shortLabel}</p>
                      <p className="mt-0.5 text-[11px] font-semibold tabular-nums opacity-90">
                        {formatArabicNumber(stepDisplayCount)} /{' '}
                        {formatArabicNumber(step.target)}
                        {isDone ? ' ✓' : ''}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Current Step Dhikr Text */}
              <div className="mt-3 border-y border-[#E6DEC8]/70 py-3 text-center dark:border-white/10">
                <p
                  data-testid="post-prayer-current-text"
                  className="font-quran text-xl leading-[2] text-[#16221E] sm:text-2xl dark:text-[#F3EFE6]"
                >
                  {currentPpStep.text}
                </p>
                <p className="mx-auto mt-1 max-w-xl text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                  {currentPpStep.virtue}
                </p>
              </div>
            </div>

            {/* Integrated Tactile Tap Pad */}
            <div className="flex flex-col items-stretch lg:col-span-5">
              <button
                type="button"
                data-testid="post-prayer-tap-btn"
                onClick={handleTapPostPrayer}
                disabled={ppCompleted}
                aria-label={`تسبيح بعد الصلاة — ${currentPpStep.shortLabel}، الإجمالي ${ppTotalDone} من ١٠٠`}
                className={`touch-manipulation group flex w-full items-center gap-3.5 rounded-2xl border border-[#DFD5BC]/90 bg-[#FAF7F0] px-4 py-3.5 text-right transition-all duration-150 hover:border-[#C9A033]/55 focus-visible:outline-2 focus-visible:outline-[#D4AF37] active:scale-[0.985] disabled:cursor-default dark:border-[#E5C66F]/18 dark:bg-[#0A1815] ${
                  pulseRing ? 'scale-[0.99]' : ''
                }`}
              >
                <div className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center sm:h-[96px] sm:w-[96px]">
                  <svg
                    viewBox="0 0 92 92"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="46"
                      cy="46"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      className="stroke-[#EAE4D8] dark:stroke-[#1A2D28]"
                    />
                    <circle
                      cx="46"
                      cy="46"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={ppDashOffset}
                      className={`transition-[stroke-dashoffset] duration-150 ${
                        ppCompleted
                          ? 'stroke-[#2E9E6B]'
                          : 'stroke-[#14533D] dark:stroke-[#D4AF37]'
                      }`}
                    />
                  </svg>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      data-testid="post-prayer-total-count"
                      className="text-2xl leading-none font-extrabold text-[#14533D] tabular-nums sm:text-3xl dark:text-[#E9CE78]"
                    >
                      {formatArabicNumber(ppTotalDone)}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                      من ١٠٠
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {ppCompleted ? 'تقبّل الله صلاتك ✓' : 'اضغط للتسبيح والانتقال'}
                  </p>
                  <p className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                    {currentPpStep.shortLabel}:{' '}
                    {formatArabicNumber(ppCompleted ? currentPpStep.target : ppStepCount)} /{' '}
                    {formatArabicNumber(currentPpStep.target)}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6DEC8] dark:bg-[#1B312C]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-150 ${
                        ppCompleted ? 'bg-[#2E9E6B]' : 'bg-[#14533D] dark:bg-[#E5C66F]'
                      }`}
                      style={{ width: `${ppPct}%` }}
                    />
                  </div>
                </div>
              </button>

              {ppCompleted && (
                <p className="mt-3 rounded-xl border border-[#2E9E6B]/35 bg-[#2E9E6B]/10 px-3.5 py-2 text-center text-xs font-bold text-[#14533D] dark:text-[#4AD295]">
                  أتممت المائة كاملة دُبر الصلاة — «غُفِرت خطاياه وإن كانت مثل زبد البحر».
                </p>
              )}

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  data-testid="post-prayer-reset-btn"
                  onClick={handleResetPostPrayer}
                  disabled={ppTotalDone === 0}
                  className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة من البداية</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          {/* MODE A: Free Multi-Dhikr Selector & Add Custom Dhikr */}
          <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]">
                  السبحة الإلكترونية الحرة
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                  مجموع تسبيحاتك الكلي: {formatArabicNumber(totalAllDhikr)} تسبيحة
                </p>
              </div>
              <button
                type="button"
                data-testid="tasbih-add-toggle"
                onClick={() => setShowAddForm((v) => !v)}
                className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{showAddForm ? 'إغلاق' : 'ذكر جديد'}</span>
              </button>
            </div>

            {/* Add Custom Dhikr Form + 1-Tap Authentic Presets */}
            {showAddForm && (
              <div className="animate-panel-enter mt-4 space-y-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]">
                <div>
                  <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                    أذكار مأثورة مقترحة (إضافة بضغطة واحدة)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SUGGESTED_TASBIH_PRESETS.map((preset) => {
                      const alreadyAdded = existingTitles.has(preset.title);
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => {
                            onAddCustomItem(
                              preset.title,
                              preset.text,
                              preset.target
                            );
                          }}
                          className="min-h-[36px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs font-semibold text-[#16221E] transition-colors hover:border-[#D4AF37] disabled:opacity-45 dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
                        >
                          {alreadyAdded ? '✓ ' : '+ '}
                          {preset.title} ({formatArabicNumber(preset.target)})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={handleCreateCustom} className="space-y-3 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="custom-tasbih-title"
                        className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                      >
                        اسم الذكر
                      </label>
                      <input
                        id="custom-tasbih-title"
                        data-testid="tasbih-custom-title"
                        type="text"
                        maxLength={60}
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="مثال: الباقيات الصالحات"
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-tasbih-target"
                        className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                      >
                        هدف الدورة
                      </label>
                      <div className="mt-1 flex items-center gap-1.5">
                        <input
                          id="custom-tasbih-target"
                          data-testid="tasbih-custom-target"
                          type="number"
                          min={1}
                          max={10000}
                          value={newTarget}
                          onChange={(e) =>
                            setNewTarget(Math.max(1, Number(e.target.value) || 33))
                          }
                          className="min-h-[42px] w-24 rounded-xl border border-[#E5DEC9] bg-white px-3 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
                        />
                        <div className="flex flex-wrap gap-1">
                          {TARGET_PRESETS.slice(0, 3).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setNewTarget(preset)}
                              className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold tabular-nums ${
                                newTarget === preset
                                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                                  : 'border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                              }`}
                            >
                              {formatArabicNumber(preset)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-tasbih-text"
                      className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                    >
                      صيغة الذكر
                    </label>
                    <input
                      id="custom-tasbih-text"
                      data-testid="tasbih-custom-text"
                      type="text"
                      required
                      maxLength={250}
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                      placeholder="سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="min-h-[40px] rounded-xl px-4 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      data-testid="tasbih-custom-save"
                      className="btn-primary min-h-[40px] rounded-xl px-5 text-xs font-bold"
                    >
                      إضافة للسبحة
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Dhikr Selector Grid */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
              {items.map((item) => {
                const isSelected = item.id === activeItem.id;
                const done = !item.unlimited && item.count >= item.target;
                return (
                  <div
                    key={item.id}
                    className={`relative flex items-center rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid={`tasbih-select-${item.id}`}
                      onClick={() => setSelectedId(item.id)}
                      className="flex min-h-[46px] flex-1 flex-col justify-center px-3 py-1.5 text-right"
                    >
                      <span className="truncate text-xs font-bold sm:text-sm">
                        {item.title}
                      </span>
                      <span
                        className={`mt-0.5 text-[11px] tabular-nums ${
                          isSelected
                            ? 'text-white/85 dark:text-[#E9CE78]/90'
                            : 'text-[#5B6B65] dark:text-[#98ACA5]'
                        }`}
                      >
                        {formatArabicNumber(item.count)} /{' '}
                        {item.unlimited ? '∞' : formatArabicNumber(item.target)}
                        {done ? ' ✓' : ''}
                      </span>
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCustomItem(item.id);
                          if (selectedId === item.id) {
                            setSelectedId(items[0]?.id ?? 'subhanallah');
                          }
                        }}
                        aria-label={`حذف ${item.title}`}
                        className={`ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'text-white/80 hover:text-white dark:text-[#E9CE78]'
                            : 'text-[#5B6B65] hover:text-red-500 dark:text-[#98ACA5]'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Main Interactive Tasbih Workspace */}
          <section className="sanctuary-card rounded-2xl p-3.5 text-center sm:rounded-3xl sm:p-5 lg:col-span-7">
            {/* Top Utility Bar: Audio Listen + Full-Screen Eyes-Free Mode */}
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => handleSpeakText(activeItem.text)}
                aria-label={`الاستماع إلى ${activeItem.title}`}
                className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#14533D] dark:text-[#E9CE78]" aria-hidden="true" />
                <span>{isSpeaking ? 'إيقاف' : 'استماع'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadDhikrOrNameCardPng({
                      badge: 'السبحة والذكر',
                      title: activeItem.title,
                      mainText: activeItem.text,
                      subtitle: activeItem.virtue,
                      filePrefix: `tasbih-${activeItem.id}`,
                    })
                  }
                  aria-label={`حفظ بطاقة ${activeItem.title} كصورة`}
                  className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بطاقة</span>
                </button>
                <button
                  type="button"
                  data-testid="tasbih-fullscreen-btn"
                  onClick={() => setFullscreenOpen(true)}
                  className="btn-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ملء الشاشة</span>
                </button>
              </div>
            </div>

            <div className="border-y border-[#E5DEC9]/65 py-2.5 dark:border-white/8">
              <p className="font-quran text-xl leading-[2] text-[#16221E] sm:text-2xl dark:text-[#F3EFE6]">
                {activeItem.text}
              </p>

              {activeItem.virtue && (
                <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                  {activeItem.virtue}
                </p>
              )}
            </div>

            {/* Inline Cycle Target Selector */}
            {onUpdateItemTarget && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1">
                <span className="ml-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                  الهدف:
                </span>
                {TARGET_PRESETS.map((preset) => {
                  const selected = !isUnlimited && activeItem.target === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      data-testid={`tasbih-target-${preset}`}
                      onClick={() => onUpdateItemTarget(activeItem.id, preset, false)}
                      className={`min-h-[32px] rounded-lg px-2 text-xs font-bold tabular-nums transition-colors ${
                        selected
                          ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                      }`}
                    >
                      {formatArabicNumber(preset)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  data-testid="tasbih-target-unlimited"
                  onClick={() =>
                    onUpdateItemTarget(activeItem.id, activeItem.target, true)
                  }
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-bold transition-colors ${
                    isUnlimited
                      ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                  }`}
                >
                  <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مفتوح</span>
                </button>
              </div>
            )}

            {/* Ergonomic Integrated Full-Width Tactile Tap Pad */}
            <div className="mt-3.5 flex flex-col items-stretch">
              <button
                type="button"
                data-testid="free-tasbih-tap-btn"
                onClick={handleTapFree}
                aria-label={`تسبيح ${activeItem.title} — العدد الحالي ${activeItem.count}${isUnlimited ? ' (عدّ مفتوح)' : ` من ${target}`}`}
                className={`touch-manipulation group flex w-full items-center gap-3.5 rounded-2xl border border-[#DFD5BC]/90 bg-[#FAF7F0] px-4 py-3.5 text-right transition-all duration-150 hover:border-[#C9A033]/55 hover:bg-[#F5F0E4] focus-visible:outline-2 focus-visible:outline-[#D4AF37] active:scale-[0.985] dark:border-[#E5C66F]/18 dark:bg-[#0A1815] dark:hover:border-[#E5C66F]/35 dark:hover:bg-[#0D1C19] ${
                  pulseRing ? 'scale-[0.99]' : ''
                }`}
              >
                <div className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center sm:h-[96px] sm:w-[96px]">
                  <svg
                    viewBox="0 0 92 92"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="46"
                      cy="46"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      className="stroke-[#EAE4D8] dark:stroke-[#1A2D28]"
                    />
                    <circle
                      cx="46"
                      cy="46"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className={`transition-[stroke-dashoffset] duration-150 ${
                        isRoundComplete
                          ? 'stroke-[#2E9E6B]'
                          : 'stroke-[#14533D] dark:stroke-[#D4AF37]'
                      }`}
                    />
                  </svg>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      data-testid="free-tasbih-count"
                      className="text-2xl leading-none font-extrabold text-[#14533D] tabular-nums sm:text-3xl dark:text-[#E9CE78]"
                    >
                      {formatArabicNumber(activeItem.count)}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                      {isUnlimited ? '∞' : `من ${formatArabicNumber(target)}`}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
                      {isRoundComplete ? 'أتممت الدورة ✓' : 'اضغط هنا للتسبيح'}
                    </span>
                    <span className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                      {isUnlimited
                        ? 'عدّ مفتوح'
                        : `المتبقي ${formatArabicNumber(Math.max(0, target - activeItem.count))}`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6DEC8] dark:bg-[#1B312C]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-150 ${
                        isRoundComplete
                          ? 'bg-[#2E9E6B]'
                          : 'bg-[#14533D] dark:bg-[#E5C66F]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                      <span>الإجمالي: {formatArabicNumber(activeItem.totalAllTime)}</span>
                    </span>
                    {(activeItem.roundsCompleted ?? 0) > 0 && (
                      <span className="font-bold text-[#14533D] dark:text-[#4AD295]">
                        دورات: {formatArabicNumber(activeItem.roundsCompleted ?? 0)}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* Secondary Action Row */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  data-testid="free-tasbih-undo"
                  onClick={handleUndo}
                  disabled={activeItem.count <= 0}
                  aria-label="تراجع تسبيحة واحدة"
                  className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تراجع</span>
                </button>

                <button
                  type="button"
                  data-testid="free-tasbih-reset"
                  onClick={() => onResetItemRound(activeItem.id)}
                  disabled={activeItem.count === 0}
                  className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تصفير الدورة</span>
                </button>

                <WhatsAppShareButton
                  variant="compact"
                  label="مشاركة"
                  ariaLabel={`مشاركة ${activeItem.title} على واتساب`}
                  text={formatDuaOrDhikrForShare({
                    title: activeItem.title,
                    text: activeItem.text,
                    sourceOrVirtue: activeItem.virtue,
                  })}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Full-Screen Eyes-Free Blind-Tap Overlay (Portaled to document.body above all chrome) */}
      {fullscreenOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="وضع السبحة بملء الشاشة"
            data-testid="tasbih-fullscreen-overlay"
            className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050C0A] p-5 text-[#F3EFE6]"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#E9CE78]">
                {mode === 'post_prayer'
                  ? 'تسبيح بعد الصلاة (٣٣–٣٣–٣٣–١)'
                  : activeItem.title}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'post_prayer') {
                      handleResetPostPrayer();
                    } else {
                      onResetItemRound(activeItem.id);
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-[#C8D6D0]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تصفير</span>
                </button>
                <button
                  type="button"
                  data-testid="tasbih-fullscreen-close"
                  onClick={() => setFullscreenOpen(false)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 text-xs font-bold text-[#E9CE78]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </div>
            </div>

            {/* Full-Area Tap Target */}
            <button
              type="button"
              data-testid="tasbih-fullscreen-tap-area"
              onClick={() => {
                if (mode === 'post_prayer') {
                  handleTapPostPrayer();
                } else {
                  handleTapFree();
                }
              }}
              className="touch-manipulation my-4 flex flex-1 flex-col items-center justify-center rounded-3xl border border-[#D4AF37]/20 bg-[#0A1714]/80 px-6 text-center active:bg-[#11241F]"
            >
              <p className="font-quran max-w-2xl text-2xl leading-[2.2] text-[#F7F3E9] sm:text-4xl">
                {mode === 'post_prayer' ? currentPpStep.text : activeItem.text}
              </p>
              <span
                data-testid="tasbih-fullscreen-count"
                className="mt-8 text-7xl font-bold text-[#E9CE78] tabular-nums sm:text-8xl"
              >
                {formatArabicNumber(
                  mode === 'post_prayer' ? ppTotalDone : activeItem.count
                )}
              </span>
              <span className="mt-3 text-sm font-semibold text-[#9EB0AA] tabular-nums">
                {mode === 'post_prayer'
                  ? ppCompleted
                    ? 'أتممت المائة بحمد الله ✓'
                    : `${currentPpStep.shortLabel}: ${formatArabicNumber(ppStepCount)} / ${formatArabicNumber(currentPpStep.target)} · الإجمالي من ١٠٠`
                  : isUnlimited
                    ? 'عدّ مفتوح ∞'
                    : `من ${formatArabicNumber(target)}`}
              </span>
              <span className="mt-8 text-xs text-[#9EB0AA]/75">
                اضغط في أي مكان بالشاشة (أو زر المسافة) للتسبيح دون الحاجة للنظر
              </span>
            </button>

            <div className="text-center text-[11px] text-[#9EB0AA]/70">
              وضع التركيز الليلي المريح للعين — محفوظ تلقائيًا على جهازك
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
