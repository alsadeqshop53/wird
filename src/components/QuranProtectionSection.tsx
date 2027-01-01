import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Speech,
  Square,
  Volume2,
} from 'lucide-react';
import { BASMALAH_UTHMANI, RECITER_OPTIONS } from '../data/quranFallback';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import type {
  DailyWirdLog,
  ExtendedPassageKey,
  QuranPassage,
  QuranPassageKey,
  ReciterId,
} from '../types/wird';
import { formatArabicNumber, getPassageDoneField } from '../utils/wirdLogic';

const PASSAGE_ORDER: QuranPassageKey[] = [
  'ayat_kursi',
  'baqarah_last3',
  'falaq',
  'nas',
];

const MULTIPLIER_OPTIONS = [1.0, 1.2, 1.5];

interface QuranProtectionSectionProps {
  passages: Record<QuranPassageKey, QuranPassage>;
  todayLog: DailyWirdLog;
  reciter: ReciterId;
  onChangeReciter: (reciter: ReciterId) => void;
  repeatMultiplier: number;
  onChangeMultiplier: (value: number) => void;
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  onToggleDone: (key: QuranPassageKey) => void;
  onOpenFocusPassage: (passage: QuranPassage) => void;
  engineState: RepeatEngineState;
  modes: Partial<Record<ExtendedPassageKey, PlaybackMode>>;
  onChangeMode: (key: ExtendedPassageKey, mode: PlaybackMode) => void;
  onStartOrToggle: (passage: QuranPassage, startIndex?: number) => void;
  onPlayVerseAt: (passage: QuranPassage, index: number) => void;
  onSkipRepeat: () => void;
  onReplayVerse: () => void;
  onStop: () => void;
  jumpPassageSignal?: { key: QuranPassageKey; nonce: number } | null;
}

export const QuranProtectionSection: React.FC<QuranProtectionSectionProps> = ({
  passages,
  todayLog,
  reciter,
  onChangeReciter,
  repeatMultiplier,
  onChangeMultiplier,
  fontSize,
  onChangeFontSize,
  onToggleDone,
  onOpenFocusPassage,
  engineState,
  modes,
  onChangeMode,
  onStartOrToggle,
  onPlayVerseAt,
  onSkipRepeat,
  onReplayVerse,
  onStop,
  jumpPassageSignal,
}) => {
  const [expandedKeys, setExpandedKeys] = useState<Record<QuranPassageKey, boolean>>({
    ayat_kursi: true,
    baqarah_last3: false,
    falaq: false,
    nas: false,
  });

  const activeVerseRef = useRef<HTMLButtonElement | null>(null);

  // Auto-expand active passage and scroll smoothly to the active verse
  useEffect(() => {
    const activeKey = engineState.activePassageKey;
    if (!activeKey || !PASSAGE_ORDER.includes(activeKey as QuranPassageKey)) {
      return;
    }
    const coreKey = activeKey as QuranPassageKey;
    setExpandedKeys((prev) =>
      prev[coreKey] ? prev : { ...prev, [coreKey]: true }
    );
  }, [engineState.activePassageKey]);

  useEffect(() => {
    if (!jumpPassageSignal) return;
    setExpandedKeys((prev) => ({ ...prev, [jumpPassageSignal.key]: true }));
    window.setTimeout(() => {
      document
        .getElementById(`passage-${jumpPassageSignal.key}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }, [jumpPassageSignal]);

  useEffect(() => {
    if (
      engineState.activePassageKey &&
      (engineState.phase === 'listening' || engineState.phase === 'repeating') &&
      activeVerseRef.current
    ) {
      activeVerseRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [
    engineState.activePassageKey,
    engineState.currentVerseIndex,
    engineState.phase,
  ]);

  const toggleExpand = (key: QuranPassageKey) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      aria-labelledby="quran-protection-heading"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2
            id="quran-protection-heading"
            className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]"
          >
            التحصين القرآني
          </h2>
          <p className="mt-0.5 text-[11px] text-[#5B6B65] sm:text-xs dark:text-[#9EB0AA]">
            محرك الترديد وراء القارئ · استمع للآية ثم ردّدها بهدوء
          </p>
        </div>

        {/* Font Size Controls */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-xl bg-[#F2EEE7] p-0.5 dark:bg-[#0A1412]">
            <button
              type="button"
              aria-label="تصغير خط القرآن"
              onClick={() => onChangeFontSize(Math.max(18, fontSize - 2))}
              className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2 text-xs font-bold text-[#16221E] hover:bg-white dark:text-[#F3EFE6] dark:hover:bg-[#162824]"
            >
              A-
            </button>
            <span className="px-1 text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
              {fontSize}
            </span>
            <button
              type="button"
              aria-label="تكبير خط القرآن"
              onClick={() => onChangeFontSize(Math.min(36, fontSize + 2))}
              className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2 text-xs font-bold text-[#16221E] hover:bg-white dark:text-[#F3EFE6] dark:hover:bg-[#162824]"
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* Reciter & Repeat Multiplier Controls */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 border-y border-[#E5DEC9]/70 py-3 sm:grid-cols-2 dark:border-white/10">
        <div>
          <label
            htmlFor="reciter-select"
            className="block text-xs font-medium text-[#5B6B65] dark:text-[#9EB0AA]"
          >
            القارئ
          </label>
          <select
            id="reciter-select"
            value={reciter}
            onChange={(e) => {
              onStop();
              onChangeReciter(e.target.value as ReciterId);
            }}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-medium text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
          >
            {RECITER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#5B6B65] dark:text-[#9EB0AA]">
            مهلة الترديد بعد كل آية
          </span>
          <div className="segmented-track mt-1.5 grid grid-cols-3 gap-1">
            {MULTIPLIER_OPTIONS.map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => onChangeMultiplier(mult)}
                className={`segmented-tab !min-h-[38px] !py-1.5 text-xs font-bold tabular-nums ${
                  Math.abs(repeatMultiplier - mult) < 0.05
                    ? 'segmented-tab-active'
                    : ''
                }`}
              >
                {mult.toFixed(1)}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Quranic Passages */}
      <div className="mt-2.5 divide-y divide-[#E5DEC9]/70 dark:divide-white/10">
        {PASSAGE_ORDER.map((key) => {
          const passage = passages[key];
          const isDone = Boolean(todayLog[getPassageDoneField(key)]);
          const isExpanded = expandedKeys[key];
          const isActiveCard = engineState.activePassageKey === key;
          const mode = modes[key] ?? 'repeat';

          return (
            <article
              id={`passage-${key}`}
              key={key}
              className="py-3 first:pt-1 last:pb-0"
            >
              {/* Passage Row Header */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleExpand(key)}
                  className="flex min-h-[48px] flex-1 items-center gap-3 text-right"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isDone
                        ? 'bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                        : 'bg-[#F2EEE7] text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#D4AF37]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
                      {passage.title}
                    </h3>
                    <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                      {passage.subtitle}
                      {isDone ? ' · تمت القراءة بحمد الله ✓' : ''}
                    </p>
                  </div>

                  {isExpanded ? (
                    <ChevronUp
                      className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleDone(key)}
                  aria-label={`${isDone ? 'إلغاء إتمام' : 'تحديد إتمام'} ${passage.title}`}
                  className={`min-h-[44px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    isDone
                      ? 'bg-[#2E9E6B]/15 text-[#14533D] hover:bg-[#2E9E6B]/25 dark:text-[#4AD295]'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:bg-[#F2EEE7] dark:border-white/15 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:hover:bg-[#162824]'
                  }`}
                >
                  {isDone ? 'تمت القراءة ✓' : 'تمت القراءة'}
                </button>
              </div>

              {/* Expanded Body */}
              {isExpanded && (
                <div className="mt-3 space-y-3">
                  {/* Playback Mode & Audio Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF8F5] p-2.5 dark:bg-[#0A1412]/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onStartOrToggle(passage, 0)}
                        className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                      >
                        {isActiveCard &&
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
                            <span>
                              {isActiveCard && engineState.phase === 'paused'
                                ? 'استئناف'
                                : 'تشغيل التلاوة'}
                            </span>
                          </>
                        )}
                      </button>

                      {isActiveCard && engineState.phase !== 'idle' && (
                        <button
                          type="button"
                          onClick={onStop}
                          aria-label="إيقاف التلاوة"
                          className="btn-secondary inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
                        >
                          <Square className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenFocusPassage(passage)}
                        aria-label={`فتح وضع التركيز الليلي لـ ${passage.title}`}
                        className="btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تركيز</span>
                      </button>
                    </div>

                    {/* Repeat-After-Me vs Continuous Mode Switch */}
                    <div
                      role="group"
                      aria-label={`وضع الاستماع لـ ${passage.title}`}
                      className="segmented-track grid w-full grid-cols-2 gap-1 sm:w-auto"
                    >
                      <button
                        type="button"
                        onClick={() => onChangeMode(key, 'repeat')}
                        className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                          mode === 'repeat' ? 'segmented-tab-active' : ''
                        }`}
                      >
                        ترديد وراء القارئ
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeMode(key, 'continuous')}
                        className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                          mode === 'continuous' ? 'segmented-tab-active' : ''
                        }`}
                      >
                        استماع متواصل
                      </button>
                    </div>
                  </div>

                  {/* Active Phase Status Bar (Listen / Repeat Countdown) */}
                  {isActiveCard && engineState.phase !== 'idle' && (
                    <div
                      className={`rounded-2xl border p-3.5 transition-colors ${
                        engineState.phase === 'repeating'
                          ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10'
                          : 'border-[#14533D]/25 bg-[#14533D]/5 dark:border-[#D4AF37]/20 dark:bg-[#162824]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#16221E] dark:text-[#E9CE78]">
                          {engineState.phase === 'loading' && 'جاري تحميل الآية...'}
                          {engineState.phase === 'listening' && (
                            <>
                              <Mic className="inline-block h-3 w-3 align-[-1.5px]" aria-hidden="true" /> استمع للقارئ...
                            </>
                          )}
                          {engineState.phase === 'repeating' && (
                            <>
                              <Speech className="inline-block h-3 w-3 align-[-1.5px]" aria-hidden="true" /> دورك الآن — ردّد الآية
                            </>
                          )}
                          {engineState.phase === 'paused' && 'التلاوة متوقفة مؤقتًا'}
                        </span>

                        {engineState.phase === 'repeating' && (
                          <span className="text-xs font-semibold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                            متبقي {formatArabicNumber(engineState.repeatRemainingSec)} ث
                          </span>
                        )}
                      </div>

                      {engineState.phase === 'repeating' && (
                        <>
                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-100 ease-linear"
                              style={{ width: `${engineState.repeatProgressPct}%` }}
                            />
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={onSkipRepeat}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#14533D] px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                            >
                              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>التالي فورًا</span>
                            </button>

                            <button
                              type="button"
                              onClick={onReplayVerse}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16221E] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>إعادة الآية</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {isActiveCard && engineState.errorMessage && (
                    <p
                      role="status"
                      className="rounded-xl bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
                    >
                      {engineState.errorMessage}
                    </p>
                  )}

                  {/* Basmalah (rendered cleanly once at the top for Al-Falaq & An-Nas) */}
                  {passage.showBasmalah && (
                    <p
                      className="font-quran text-center text-[#14533D] dark:text-[#E9CE78]"
                      style={{ fontSize: `${Math.max(20, fontSize - 2)}px` }}
                    >
                      {BASMALAH_UTHMANI}
                    </p>
                  )}

                  {/* Verse-by-Verse Interactive Uthmani Display */}
                  <div className="space-y-2.5">
                    {passage.verses.map((verse, idx) => {
                      const isCurrentVerse =
                        isActiveCard &&
                        engineState.phase !== 'idle' &&
                        engineState.currentVerseIndex === idx;
                      const isRepeatingVerse =
                        isCurrentVerse && engineState.phase === 'repeating';

                      return (
                        <button
                          key={`${verse.surahNumber}:${verse.numberInSurah}`}
                          ref={isCurrentVerse ? activeVerseRef : null}
                          type="button"
                          onClick={() => onPlayVerseAt(passage, idx)}
                          aria-label={`تشغيل الآية رقم ${verse.numberInSurah} من ${passage.title}`}
                          className={`block w-full rounded-2xl px-4 py-3.5 text-right transition-colors ${
                            isRepeatingVerse
                              ? 'animate-gentle-glow bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/60'
                              : isCurrentVerse
                                ? 'bg-[#14533D]/10 ring-1 ring-[#14533D]/35 dark:bg-[#D4AF37]/10 dark:ring-[#D4AF37]/35'
                                : 'bg-[#FAF8F5] hover:bg-[#F3EFE6] dark:bg-[#0A1412]/55 dark:hover:bg-[#0E1D1A]'
                          }`}
                        >
                          <p
                            className="font-quran leading-[2.25] text-[#16221E] dark:text-[#F3EFE6]"
                            style={{ fontSize: `${fontSize}px` }}
                          >
                            {verse.text}{' '}
                            <span className="inline-block px-1 text-[0.78em] text-[#14533D] tabular-nums dark:text-[#D4AF37]">
                              ﴿{formatArabicNumber(verse.numberInSurah)}﴾
                            </span>
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
