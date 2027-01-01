import React, { useEffect, useRef } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Speech,
  Square,
  X,
} from 'lucide-react';
import {
  BASMALAH_UTHMANI,
  ISTIGHFAR_FORMULAS,
  TAHLIL_COMPLETION_MESSAGE,
  TAHLIL_DHIKR,
} from '../data/quranFallback';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import type {
  ExtendedPassageKey,
  FocusModeTarget,
  IstighfarFormulaId,
  TahlilPeriod,
} from '../types/wird';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';

interface NightFocusOverlayProps {
  target: FocusModeTarget | null;
  onClose: () => void;
  // Tahlil state
  tahlilPeriod: TahlilPeriod;
  tahlilCount: number;
  onIncrementTahlil: () => void;
  // Istighfar state
  istighfarCount: number;
  selectedFormula: IstighfarFormulaId;
  onIncrementIstighfar: () => void;
  // Quran state
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  engineState: RepeatEngineState;
  modes: Partial<Record<ExtendedPassageKey, PlaybackMode>>;
  onChangeMode: (key: ExtendedPassageKey, mode: PlaybackMode) => void;
  onStartOrToggle: (passage: NonNullable<Extract<FocusModeTarget, { kind: 'passage' }>['passage']>, idx?: number) => void;
  onPlayVerseAt: (passage: NonNullable<Extract<FocusModeTarget, { kind: 'passage' }>['passage']>, idx: number) => void;
  onSkipRepeat: () => void;
  onReplayVerse: () => void;
  onStopAudio: () => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
}

export const NightFocusOverlay: React.FC<NightFocusOverlayProps> = ({
  target,
  onClose,
  tahlilPeriod,
  tahlilCount,
  onIncrementTahlil,
  istighfarCount,
  selectedFormula,
  onIncrementIstighfar,
  fontSize,
  onChangeFontSize,
  engineState,
  modes,
  onChangeMode,
  onStartOrToggle,
  onPlayVerseAt,
  onSkipRepeat,
  onReplayVerse,
  onStopAudio,
  hapticsEnabled,
  soundEnabled,
}) => {
  const activeVerseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.code === 'Space') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        if (target.kind === 'tahlil' && tahlilCount < 100) {
          const next = Math.min(100, tahlilCount + 1);
          onIncrementTahlil();
          if (soundEnabled) playTasbihSound(next === 33 || next === 66 || next === 100);
        } else if (target.kind === 'istighfar') {
          const next = istighfarCount + 1;
          onIncrementIstighfar();
          if (soundEnabled) playTasbihSound(next % 100 === 0);
        } else if (target.kind === 'passage') {
          onStartOrToggle(target.passage, 0);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    istighfarCount,
    onClose,
    onIncrementIstighfar,
    onIncrementTahlil,
    onStartOrToggle,
    soundEnabled,
    tahlilCount,
    target,
  ]);

  useEffect(() => {
    if (
      target?.kind === 'passage' &&
      engineState.activePassageKey === target.passage.key &&
      (engineState.phase === 'listening' || engineState.phase === 'repeating') &&
      activeVerseRef.current
    ) {
      activeVerseRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [
    engineState.activePassageKey,
    engineState.currentVerseIndex,
    engineState.phase,
    target,
  ]);

  if (!target) return null;

  const activeFormula =
    ISTIGHFAR_FORMULAS.find((f) => f.id === selectedFormula) ??
    ISTIGHFAR_FORMULAS[0];

  const triggerFeedback = (isMilestone: boolean) => {
    if (soundEnabled) playTasbihSound(isMilestone);
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(isMilestone ? [40, 30, 60] : 15);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="وضع التركيز الليلي الهادئ"
      data-testid="night-focus-overlay"
      className="fixed inset-0 z-50 flex flex-col bg-[#050B09] text-[#F3EFE6]"
    >
      {/* Top Quiet Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <p className="text-sm font-bold text-[#E9CE78]">
            وضع التركيز الليلي الهادئ
          </p>
          <p className="text-xs text-[#9EB0AA]">
            {target.kind === 'tahlil' &&
              (tahlilPeriod === 'morning' ? 'وِرد الصبح (١٠٠)' : 'وِرد آخر النهار (١٠٠)')}
            {target.kind === 'istighfar' && 'مسبحة الاستغفار'}
            {target.kind === 'passage' &&
              `${target.passage.title}${
                engineState.activePassageKey === target.passage.key &&
                engineState.phase !== 'idle'
                  ? ` · الآية ${formatArabicNumber(engineState.currentVerseIndex + 1)} من ${formatArabicNumber(target.passage.verses.length)}`
                  : ''
              }`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {target.kind === 'passage' && (
            <div className="flex items-center gap-1 rounded-xl bg-white/5 p-1">
              <button
                type="button"
                aria-label="تصغير الخط"
                onClick={() => onChangeFontSize(Math.max(18, fontSize - 2))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#F3EFE6] hover:bg-white/10"
              >
                A-
              </button>
              <button
                type="button"
                aria-label="تكبير الخط"
                onClick={() => onChangeFontSize(Math.min(36, fontSize + 2))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#F3EFE6] hover:bg-white/10"
              >
                A+
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق وضع التركيز"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#F3EFE6] hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Focused Content Body */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {target.kind === 'tahlil' && (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
            <p className="font-quran text-2xl leading-[2.1] text-[#E9CE78] sm:text-3xl">
              {TAHLIL_DHIKR}
            </p>

            {tahlilCount >= 100 ? (
              <div className="mt-8 rounded-3xl border border-[#2E9E6B]/40 bg-[#2E9E6B]/10 px-6 py-8">
                <p className="font-quran text-2xl text-[#4AD295]">
                  {TAHLIL_COMPLETION_MESSAGE}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(100, tahlilCount + 1);
                  onIncrementTahlil();
                  triggerFeedback(next === 33 || next === 66 || next === 100);
                }}
                className="touch-manipulation mt-8 flex h-64 w-64 flex-col items-center justify-center rounded-full border-2 border-[#D4AF37]/45 bg-[#0C1916] transition-transform active:scale-95"
              >
                <span className="text-6xl font-bold text-[#F3EFE6] tabular-nums">
                  {formatArabicNumber(tahlilCount)}
                </span>
                <span className="mt-2 text-sm text-[#9EB0AA] tabular-nums">
                  من ١٠٠
                </span>
                <span className="mt-4 text-xs text-[#D4AF37]">اضغط للعدّ</span>
              </button>
            )}
          </div>
        )}

        {target.kind === 'istighfar' && (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
            <button
              type="button"
              onClick={() => {
                const next = istighfarCount + 1;
                onIncrementIstighfar();
                triggerFeedback(next % 100 === 0);
              }}
              className="touch-manipulation flex min-h-[360px] w-full flex-col items-center justify-center rounded-3xl border border-[#D4AF37]/25 bg-[#0B1613] p-8 transition-transform active:scale-[0.985]"
            >
              <p className="font-quran text-3xl leading-[2] text-[#E9CE78]">
                {activeFormula.text}
              </p>
              <span className="mt-8 text-7xl font-bold text-[#F3EFE6] tabular-nums">
                {formatArabicNumber(istighfarCount)}
              </span>
              <span className="mt-4 text-xs text-[#9EB0AA]">
                اضغط في أي مكان للاستغفار
              </span>
            </button>
          </div>
        )}

        {target.kind === 'passage' && (() => {
          const passage = target.passage;
          const isActive = engineState.activePassageKey === passage.key;
          const mode = modes[passage.key] ?? 'repeat';

          return (
            <div className="mx-auto max-w-3xl space-y-5 pb-10">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0D1A17] p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartOrToggle(passage, 0)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#0A1412]"
                  >
                    {isActive &&
                    (engineState.phase === 'listening' ||
                      engineState.phase === 'repeating' ||
                      engineState.phase === 'loading') ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>إيقاف مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>تشغيل التلاوة</span>
                      </>
                    )}
                  </button>

                  {isActive && engineState.phase !== 'idle' && (
                    <button
                      type="button"
                      onClick={onStopAudio}
                      aria-label="إيقاف التلاوة"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F3EFE6]"
                    >
                      <Square className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="grid w-full grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/40 p-1 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onChangeMode(passage.key, 'repeat')}
                    className={`min-h-[38px] min-w-0 rounded-lg px-3 py-1.5 text-center text-xs font-bold transition-colors ${
                      mode === 'repeat'
                        ? 'bg-[#D4AF37] text-[#0A1412]'
                        : 'text-[#9EB0AA] hover:text-white'
                    }`}
                  >
                    ترديد وراء القارئ
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode(passage.key, 'continuous')}
                    className={`min-h-[38px] min-w-0 rounded-lg px-3 py-1.5 text-center text-xs font-bold transition-colors ${
                      mode === 'continuous'
                        ? 'bg-[#D4AF37] text-[#0A1412]'
                        : 'text-[#9EB0AA] hover:text-white'
                    }`}
                  >
                    استماع متواصل
                  </button>
                </div>
              </div>

              {isActive && engineState.phase === 'repeating' && (
                <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#D4AF37]/10 p-4">
                  <div className="flex items-center justify-between text-sm font-bold text-[#E9CE78]">
                    <span className="flex items-center gap-1.5">
                    <Speech className="h-4 w-4" aria-hidden="true" />
                    دورك الآن — ردّد الآية
                  </span>
                    <span className="tabular-nums">
                      {formatArabicNumber(engineState.repeatRemainingSec)} ث
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#D4AF37]"
                      style={{ width: `${engineState.repeatProgressPct}%` }}
                    />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={onSkipRepeat}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3.5 text-xs font-bold text-[#0A1412]"
                    >
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>التالي فورًا</span>
                    </button>
                    <button
                      type="button"
                      onClick={onReplayVerse}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 px-3.5 text-xs font-semibold text-[#F3EFE6]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إعادة الآية</span>
                    </button>
                  </div>
                </div>
              )}

              {passage.showBasmalah && (
                <p
                  className="font-quran text-center text-[#E9CE78]"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {BASMALAH_UTHMANI}
                </p>
              )}

              <div className="space-y-3">
                {passage.verses.map((verse, idx) => {
                  const isCurrent =
                    isActive &&
                    engineState.phase !== 'idle' &&
                    engineState.currentVerseIndex === idx;
                  return (
                    <button
                      key={`${verse.surahNumber}:${verse.numberInSurah}:${idx}`}
                      ref={isCurrent ? activeVerseRef : null}
                      type="button"
                      onClick={() => onPlayVerseAt(passage, idx)}
                      className={`block w-full rounded-2xl px-5 py-4 text-right transition-colors ${
                        isCurrent
                          ? 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/60'
                          : 'bg-[#0C1714] hover:bg-[#10201C]'
                      }`}
                    >
                      <p
                        className="font-quran leading-[2.3] text-[#F3EFE6]"
                        style={{ fontSize: `${fontSize + 2}px` }}
                      >
                        {verse.text}{' '}
                        <span className="text-[0.78em] text-[#D4AF37] tabular-nums">
                          ﴿{formatArabicNumber(verse.numberInSurah)}﴾
                        </span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
