import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpLeft,
  Bookmark,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Droplets,
  Heart,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildFallbackRuqyahPassage,
  buildSakinahAyahsPassage,
  buildShifaAyahsPassage,
} from '../data/duasAndRuqyahData';
import {
  RUQYAH_GUIDED_SESSION_STEPS,
  RUQYAH_TARGETED_PROGRAMS,
  RUQYAH_WATER_OIL_ETIQUETTE,
} from '../data/duasMasterData';
import {
  RUQYAH_CONDITIONS,
  RUQYAH_FAMILY_HOME_DUAS,
  RUQYAH_HOWTO_STEPS,
  RUQYAH_INTERACTIVE_DUAS,
} from '../data/manasikAndRuqyahData';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import type {
  DailyWirdLog,
  ExtendedPassageKey,
  QuranPassage,
  ReadingBookmarks,
  ReciterId,
  RuqyahProgramId,
  RuqyahProgramTrackerState,
} from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { computeRuqyahProgramProgress } from '../utils/duasMasterLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface RuqyahMasterSectionProps {
  todayCairo: string;
  todayLog: DailyWirdLog;
  reciter: ReciterId;
  fontSize: number;
  bookmarks: ReadingBookmarks;
  ruqyahProgram: RuqyahProgramTrackerState;
  onSelectRuqyahProgram: (programId: RuqyahProgramId) => void;
  onChangeRuqyahTargetDays: (days: 7 | 21) => void;
  onToggleRuqyahProgramToday: () => void;
  onResetRuqyahProgram: () => void;
  onHandleDhikrTap: (id: string, maxCount: number) => void;
  onResetRuqyahDuas: () => void;
  onToggleExtraDone: (field: 'ruqyah_done' | 'mulk_done' | 'kahf_done') => void;
  onSaveBookmark: (key: 'ruqyah' | 'mulk' | 'kahf', verseIndex: number) => void;
  onOpenFocusPassage: (passage: QuranPassage) => void;
  engineState: RepeatEngineState;
  modes: Partial<Record<ExtendedPassageKey, PlaybackMode>>;
  onChangeMode: (key: ExtendedPassageKey, mode: PlaybackMode) => void;
  onStartOrToggle: (passage: QuranPassage, startIndex?: number) => void;
  onPlayVerseAt: (passage: QuranPassage, index: number) => void;
  onSkipRepeat: () => void;
  onReplayVerse: () => void;
  onStop: () => void;
  onJumpToDuasSection?: () => void;
}

type RuqyahAyahTab = 'full' | 'shifa' | 'sakinah';

export const RuqyahMasterSection: React.FC<RuqyahMasterSectionProps> = ({
  todayCairo,
  todayLog,
  reciter,
  fontSize,
  bookmarks,
  ruqyahProgram,
  onSelectRuqyahProgram,
  onChangeRuqyahTargetDays,
  onToggleRuqyahProgramToday,
  onResetRuqyahProgram,
  onHandleDhikrTap,
  onResetRuqyahDuas,
  onToggleExtraDone,
  onSaveBookmark,
  onOpenFocusPassage,
  engineState,
  modes,
  onChangeMode,
  onStartOrToggle,
  onPlayVerseAt,
  onSkipRepeat,
  onReplayVerse,
  onStop,
  onJumpToDuasSection,
}) => {
  const [ayahTab, setAyahTab] = useState<RuqyahAyahTab>('full');
  const [showProtocol, setShowProtocol] = useState(false);
  const [showWaterOilGuide, setShowWaterOilGuide] = useState(false);
  const [guidedOpen, setGuidedOpen] = useState(false);
  const [guidedStepIndex, setGuidedStepIndex] = useState(0);
  const [guidedStepCounts, setGuidedStepCounts] = useState<Record<string, number>>(
    {}
  );
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const activeVerseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const fullPassage = useMemo(
    () => buildFallbackRuqyahPassage(reciter),
    [reciter]
  );
  const shifaPassage = useMemo(
    () => buildShifaAyahsPassage(reciter),
    [reciter]
  );
  const sakinahPassage = useMemo(
    () => buildSakinahAyahsPassage(reciter),
    [reciter]
  );

  const activePassage =
    ayahTab === 'shifa'
      ? shifaPassage
      : ayahTab === 'sakinah'
        ? sakinahPassage
        : fullPassage;

  const isPassageActive = engineState.activePassageKey === activePassage.key;
  const activeMode = modes[activePassage.key] ?? 'repeat';
  const savedRuqyahIdx = ayahTab === 'full' ? bookmarks.ruqyah ?? 0 : 0;

  useEffect(() => {
    if (isPassageActive && activeVerseRef.current) {
      activeVerseRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [isPassageActive, engineState.currentVerseIndex]);

  const activeProgramMeta = useMemo(
    () =>
      RUQYAH_TARGETED_PROGRAMS.find(
        (p) => p.id === ruqyahProgram.activeProgramId
      ) ?? RUQYAH_TARGETED_PROGRAMS[0],
    [ruqyahProgram.activeProgramId]
  );

  const programProgress = useMemo(
    () => computeRuqyahProgramProgress(ruqyahProgram, todayCairo),
    [ruqyahProgram, todayCairo]
  );

  const adhkarCounts = todayLog.adhkar_counts ?? {};
  const hasAnyRuqyahCount = useMemo(
    () =>
      [...RUQYAH_INTERACTIVE_DUAS, ...RUQYAH_FAMILY_HOME_DUAS].some(
        (d) => (adhkarCounts[d.id] ?? 0) > 0
      ),
    [adhkarCounts]
  );

  const currentGuidedStep =
    RUQYAH_GUIDED_SESSION_STEPS[guidedStepIndex] ??
    RUQYAH_GUIDED_SESSION_STEPS[0];
  const currentGuidedCount = guidedStepCounts[currentGuidedStep.id] ?? 0;

  const handleSpeakToggle = (id: string, text: string) => {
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

  return (
    <div className="space-y-5" data-testid="ruqyah-encyclopedia-section">
      {/* Unified Quick Return to Duas Encyclopedia */}
      {onJumpToDuasSection && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#0D1C19]">
          <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
            الرقية الشرعية · التحصين النبوي وآيات الشفاء والسكينة
          </span>
          <button
            type="button"
            onClick={onJumpToDuasSection}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#14533D] hover:underline dark:text-[#E5C66F]"
          >
            <span>الانتقال لموسوعة الأدعية</span>
            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 1. 5 Targeted Ruqyah Programs + 7/21-Day Tracker */}
      <section
        data-testid="ruqyah-programs-section"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="icon-tile h-11 w-11 shrink-0">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                برامج الرقية الشرعية الموجّهة (٥ برامج + متابعة ٧ / ٢١ يومًا)
              </h2>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                اختر البرنامج المناسب لحالك وتابع التزامك اليومي بيقين وتوكل على الله الشافي
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="ruqyah-guided-toggle-btn"
            onClick={() => {
              setGuidedStepIndex(0);
              setGuidedOpen((v) => !v);
            }}
            className="btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {guidedOpen
                ? 'إغلاق الجلسة الإرشادية'
                : 'جلسة رقية إرشادية خطوة بخطوة'}
            </span>
          </button>
        </div>

        {/* 5 Program Chips */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {RUQYAH_TARGETED_PROGRAMS.map((prog) => {
            const active = prog.id === ruqyahProgram.activeProgramId;
            return (
              <button
                key={prog.id}
                type="button"
                data-testid={`ruqyah-program-${prog.id}`}
                onClick={() => {
                  onSelectRuqyahProgram(prog.id);
                  setAyahTab(prog.recommendedAyahSet);
                }}
                className={`rounded-2xl border p-3 text-right transition-colors ${
                  active
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#15241F] hover:bg-[#F2EEE7] dark:hover:bg-[#10201C] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]'
                }`}
              >
                <p className="text-xs font-bold">{prog.title}</p>
                <p
                  className={`mt-1 text-[11px] ${
                    active ? 'opacity-85' : 'text-[#586A63] dark:text-[#98ACA5]'
                  }`}
                >
                  {prog.durationLabel}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Program Details + 7/21 Day Progress Tracker */}
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 lg:grid-cols-12 dark:border-white/10 dark:bg-[#0A1815]">
          <div className="space-y-2 lg:col-span-7">
            <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
              {activeProgramMeta.title} · {activeProgramMeta.durationLabel}
            </p>
            <p className="text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
              {activeProgramMeta.focus}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-[#15241F] dark:text-[#D5DFDB]">
              {activeProgramMeta.steps.map((it) => (
                <span
                  key={it}
                  className="rounded-lg border border-[#E6DEC8] bg-white px-2.5 py-1 font-semibold dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  {it}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4AF37]/30 bg-white p-3.5 lg:col-span-5 dark:bg-[#0D1C19]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                <span>سجل الالتزام بالبرنامج</span>
              </div>
              <div className="flex items-center gap-1">
                {([7, 21] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => onChangeRuqyahTargetDays(days)}
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold ${
                      ruqyahProgram.durationDays === days
                        ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'bg-[#FAF8F5] text-[#586A63] dark:bg-[#0A1412] dark:text-[#98ACA5]'
                    }`}
                  >
                    {formatArabicNumber(days)} يوم
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  أتممت {formatArabicNumber(programProgress.completedCount)} من{' '}
                  {formatArabicNumber(programProgress.durationDays)} يومًا (
                  {formatArabicNumber(programProgress.pct)}٪)
                </span>
                {programProgress.streakDays > 0 && (
                  <span className="font-semibold text-[#2E9E6B] dark:text-[#4AD295]">
                    سلسلة {formatArabicNumber(programProgress.streakDays)} يوم
                  </span>
                )}
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
                <div
                  className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
                  style={{ width: `${programProgress.pct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                data-testid="ruqyah-program-today-btn"
                onClick={onToggleRuqyahProgramToday}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                  programProgress.doneToday
                    ? 'bg-[#2E9E6B] text-white'
                    : 'btn-primary'
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {programProgress.doneToday
                    ? 'أتممت رقية اليوم ✓'
                    : 'تسجيل رقية اليوم'}
                </span>
              </button>
              {programProgress.completedCount > 0 && (
                <button
                  type="button"
                  onClick={onResetRuqyahProgram}
                  aria-label="إعادة ضبط سجل البرنامج"
                  className="btn-secondary flex h-10 w-10 items-center justify-center rounded-xl"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Step-by-Step Guided Ruqyah Session */}
        {guidedOpen && (
          <div
            data-testid="ruqyah-guided-session"
            className="mt-4 rounded-2xl border border-[#D4AF37]/50 bg-[#FBF7EC] p-5 dark:border-[#D4AF37]/35 dark:bg-[#0A1815]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#124E39] dark:text-[#E5C66F]">
                الجلسة الإرشادية خطوة بخطوة · خطوة{' '}
                {formatArabicNumber(guidedStepIndex + 1)} من{' '}
                {formatArabicNumber(RUQYAH_GUIDED_SESSION_STEPS.length)}
              </span>
              <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                التكرار المسنون: {formatArabicNumber(currentGuidedStep.targetCount)}{' '}
                مرة
              </span>
            </div>

            <h3 className="mt-2.5 text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
              {currentGuidedStep.title}
            </h3>

            <p className="font-quran mt-3 rounded-2xl border border-[#E6DEC8] bg-white p-4 text-xl leading-[2.05] text-[#15241F] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F4EFE4]">
              {currentGuidedStep.textToRead}
            </p>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#14533D]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#124E39] dark:bg-[#D4AF37]/10 dark:text-[#E9CE78]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>الهدي العملي (النفث والمسح): </strong>
                {currentGuidedStep.sunnahAction}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setGuidedStepCounts((prev) => ({
                      ...prev,
                      [currentGuidedStep.id]: Math.min(
                        currentGuidedStep.targetCount,
                        (prev[currentGuidedStep.id] ?? 0) + 1
                      ),
                    }))
                  }
                  className="btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold tabular-nums"
                >
                  <span>
                    قرأتها ({formatArabicNumber(currentGuidedCount)} /{' '}
                    {formatArabicNumber(currentGuidedStep.targetCount)})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSpeakToggle(
                      `guided-${currentGuidedStep.id}`,
                      currentGuidedStep.textToRead
                    )
                  }
                  className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                >
                  {speakingId === `guided-${currentGuidedStep.id}` ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>استماع</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={guidedStepIndex === 0}
                  onClick={() => setGuidedStepIndex((i) => Math.max(0, i - 1))}
                  className="btn-secondary inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 text-xs font-bold disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  <span>السابق</span>
                </button>

                {guidedStepIndex + 1 < RUQYAH_GUIDED_SESSION_STEPS.length ? (
                  <button
                    type="button"
                    onClick={() => setGuidedStepIndex((i) => i + 1)}
                    className="btn-primary inline-flex min-h-[40px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
                  >
                    <span>الخطوة التالية</span>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!todayLog.ruqyah_done) onToggleExtraDone('ruqyah_done');
                      if (!programProgress.doneToday) onToggleRuqyahProgramToday();
                      setGuidedOpen(false);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2E9E6B] px-4 text-xs font-bold text-white"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>إتمام جلسة الرقية ✓</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Collapsible Protocol + Water & Olive Oil Sunnah Etiquette */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="sanctuary-card rounded-3xl p-5">
          <button
            type="button"
            aria-expanded={showProtocol}
            onClick={() => setShowProtocol((prev) => !prev)}
            className="flex min-h-[40px] w-full items-center justify-between gap-2 text-right"
          >
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                ضوابط الرقية الشرعية وخطواتها (٦ خطوات)
              </h3>
            </div>
            {showProtocol ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
            )}
          </button>

          {showProtocol && (
            <div className="mt-4 space-y-3 border-t border-[#E6DEC8]/80 pt-3.5 dark:border-white/10">
              <ul className="space-y-2 text-xs leading-relaxed text-[#253630] dark:text-[#D5DFDB]">
                {RUQYAH_CONDITIONS.map((cond, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E9E6B]"
                      aria-hidden="true"
                    />
                    <span>{cond}</span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {RUQYAH_HOWTO_STEPS.map((st) => (
                  <div
                    key={st.stepNumber}
                    className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70"
                  >
                    <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      {formatArabicNumber(st.stepNumber)}. {st.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                      {st.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="sanctuary-card rounded-3xl p-5">
          <button
            type="button"
            aria-expanded={showWaterOilGuide}
            onClick={() => setShowWaterOilGuide((prev) => !prev)}
            className="flex min-h-[40px] w-full items-center justify-between gap-2 text-right"
          >
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <Droplets className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                ضوابط الرقية على الماء وزيت الزيتون
              </h3>
            </div>
            {showWaterOilGuide ? (
              <ChevronUp className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
            )}
          </button>

          {showWaterOilGuide && (
            <div className="mt-4 space-y-2.5 border-t border-[#E6DEC8]/80 pt-3.5 dark:border-white/10">
              {RUQYAH_WATER_OIL_ETIQUETTE.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/70"
                >
                  <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Main Grid: Quranic Ruqyah / 6 Shifa Ayahs / 6 Sakinah Ayahs + Prophetic Duas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 dark:border-[#D4AF37]/15 dark:bg-[#0D1C19]">
            {/* Ayah Collection Switcher: Full Ruqyah / 6 Shifa Ayahs / 6 Sakinah Ayahs */}
            <div
              role="tablist"
              aria-label="اختر مجموعة آيات الرقية"
              className="segmented-track mb-4 grid grid-cols-3 gap-1"
            >
              {(
                [
                  { key: 'full', label: 'الرقية الكاملة' },
                  { key: 'shifa', label: 'آيات الشفاء (٦)' },
                  { key: 'sakinah', label: 'آيات السكينة (٦)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  data-testid={`ruqyah-ayahs-tab-${tab.key}`}
                  aria-selected={ayahTab === tab.key}
                  onClick={() => setAyahTab(tab.key)}
                  className={`segmented-tab !min-h-[40px] !px-2 text-xs font-bold whitespace-nowrap ${
                    ayahTab === tab.key ? 'segmented-tab-active' : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  {activePassage.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                  {activePassage.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenFocusPassage(activePassage)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#16221E] hover:bg-[#F2EEE7] dark:hover:bg-[#10201C] dark:border-white/15 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>وضع التركيز</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleExtraDone('ruqyah_done')}
                  className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    todayLog.ruqyah_done
                      ? 'bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] dark:border-white/15 dark:bg-[#0A1412] dark:text-[#F3EFE6]'
                  }`}
                >
                  {todayLog.ruqyah_done
                    ? 'تمت الرقية بحمد الله ✓'
                    : 'تمت الرقية اليوم'}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-[#FAF8F5] p-3 dark:bg-[#0A1412]/80">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStartOrToggle(activePassage, savedRuqyahIdx)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14533D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                >
                  {isPassageActive &&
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
                        {savedRuqyahIdx > 0 && !isPassageActive
                          ? `متابعة من الآية ${formatArabicNumber(savedRuqyahIdx + 1)}`
                          : 'تشغيل التلاوة الصوتية'}
                      </span>
                    </>
                  )}
                </button>

                {isPassageActive && engineState.phase !== 'idle' && (
                  <button
                    type="button"
                    onClick={onStop}
                    aria-label="إيقاف التلاوة"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]"
                  >
                    <Square className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="segmented-track grid w-full grid-cols-2 gap-1 sm:w-auto">
                <button
                  type="button"
                  onClick={() => onChangeMode(activePassage.key, 'repeat')}
                  className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                    activeMode === 'repeat' ? 'segmented-tab-active' : ''
                  }`}
                >
                  ترديد وراء القارئ
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode(activePassage.key, 'continuous')}
                  className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                    activeMode === 'continuous' ? 'segmented-tab-active' : ''
                  }`}
                >
                  استماع متواصل
                </button>
              </div>
            </div>

            {isPassageActive && engineState.phase !== 'idle' && (
              <div className="mt-3 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#16221E] dark:text-[#E9CE78]">
                    {engineState.phase === 'loading' && 'جاري تحميل الآية...'}
                    {engineState.phase === 'listening' && 'استمع للقارئ...'}
                    {engineState.phase === 'repeating' && 'دورك الآن — ردّد الآية'}
                    {engineState.phase === 'paused' && 'التلاوة متوقفة مؤقتًا'}
                  </span>
                  {engineState.phase === 'repeating' && (
                    <span className="text-xs font-semibold tabular-nums text-[#16221E] dark:text-[#F3EFE6]">
                      متبقي {formatArabicNumber(engineState.repeatRemainingSec)} ث
                    </span>
                  )}
                </div>
                {engineState.phase === 'repeating' && (
                  <>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-100 ease-linear"
                        style={{ width: `${engineState.repeatProgressPct}%` }}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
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
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16221E] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>إعادة الآية</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              {activePassage.verses.map((verse, idx) => {
                const isCurrent =
                  isPassageActive &&
                  engineState.phase !== 'idle' &&
                  engineState.currentVerseIndex === idx;
                const isBookmarked =
                  ayahTab === 'full' && savedRuqyahIdx === idx && idx > 0;
                const prevSurah =
                  idx > 0 ? activePassage.verses[idx - 1].surahName : null;
                const showSurahHeader =
                  verse.surahName && verse.surahName !== prevSurah;

                return (
                  <div key={`${verse.surahNumber}:${verse.numberInSurah}:${idx}`}>
                    {showSurahHeader && (
                      <p className="mt-3 mb-1.5 text-xs font-bold text-[#14533D] dark:text-[#D4AF37]">
                        {verse.surahName}
                      </p>
                    )}
                    <div className="flex items-stretch gap-2">
                      <button
                        ref={isCurrent ? activeVerseRef : null}
                        type="button"
                        onClick={() => {
                          if (ayahTab === 'full') onSaveBookmark('ruqyah', idx);
                          onPlayVerseAt(activePassage, idx);
                        }}
                        className={`block flex-1 rounded-2xl px-4 py-3.5 text-right transition-colors ${
                          isCurrent
                            ? 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/50'
                            : 'bg-[#FAF8F5] hover:bg-[#F2EEE7] dark:hover:bg-[#10201C] dark:bg-[#0A1412]/60 dark:hover:bg-[#0E1D1A]'
                        }`}
                      >
                        <p
                          className="font-quran leading-[2.2] text-[#16221E] dark:text-[#F3EFE6]"
                          style={{ fontSize: `${fontSize}px` }}
                        >
                          {verse.text}{' '}
                          <span className="inline-block px-1 text-[0.78em] text-[#14533D] tabular-nums dark:text-[#D4AF37]">
                            ﴿{formatArabicNumber(verse.numberInSurah)}﴾
                          </span>
                        </p>
                      </button>
                      {ayahTab === 'full' && (
                        <button
                          type="button"
                          onClick={() => onSaveBookmark('ruqyah', idx)}
                          aria-label={`حفظ موضع الرقية عند الآية ${verse.numberInSurah}`}
                          className={`flex min-w-[44px] items-center justify-center rounded-2xl border transition-colors ${
                            isBookmarked
                              ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#14533D] dark:text-[#D4AF37]'
                              : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412]/60 dark:text-[#98ACA5]'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Prophetic Ruqyah Duas + Family/Home Protection */}
        <div className="space-y-5 lg:col-span-5">
          <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  أدعية الرقية النبوية الثابتة
                </h3>
                <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                  اضغط على كل دعاء للعدّ بالعدد المسنون بيقينٍ وتوكلٍ خالص على الله الشافي
                </p>
              </div>
              <button
                type="button"
                data-testid="ruqyah-duas-reset"
                disabled={!hasAnyRuqyahCount}
                onClick={onResetRuqyahDuas}
                className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تصفير العدّادات</span>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {RUQYAH_INTERACTIVE_DUAS.map((dua) => {
                const cur = adhkarCounts[dua.id] ?? 0;
                const done = cur >= dua.repeatTarget;
                return (
                  <article
                    key={dua.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      done
                        ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/10'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid={`ruqyah-dua-tap-${dua.id}`}
                      onClick={() => onHandleDhikrTap(dua.id, dua.repeatTarget)}
                      className="block w-full text-right"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                          {dua.title}
                        </span>
                        <span
                          data-testid={`ruqyah-dua-count-${dua.id}`}
                          className="text-xs font-bold tabular-nums text-[#14533D] dark:text-[#4AD295]"
                        >
                          {formatArabicNumber(cur)} /{' '}
                          {formatArabicNumber(dua.repeatTarget)}
                        </span>
                      </div>
                      <p className="font-quran mt-2 text-lg leading-[2] text-[#16221E] dark:text-[#F3EFE6]">
                        {dua.text}
                      </p>
                      <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                        {dua.instruction} — <strong>{dua.source}</strong>
                      </p>
                    </button>
                    <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-[#E5DEC9]/60 pt-2 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleSpeakToggle(dua.id, dua.text)}
                        aria-label={`استماع إلى ${dua.title}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          speakingId === dua.id
                            ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                            : 'text-[#586A63] hover:bg-black/5 dark:hover:bg-white/10 dark:text-[#98ACA5]'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadDhikrOrNameCardPng({
                            badge: 'الرقية الشرعية',
                            title: dua.title,
                            mainText: dua.text,
                            subtitle: `${dua.instruction} (${dua.source})`,
                            filePrefix: `ruqyah-${dua.id}`,
                          })
                        }
                        aria-label={`حفظ ${dua.title} كصورة`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:hover:bg-white/10 dark:text-[#98ACA5]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <WhatsAppShareButton
                        variant="compact"
                        label="واتساب"
                        ariaLabel={`مشاركة ${dua.title} على واتساب`}
                        text={formatDuaOrDhikrForShare({
                          title: dua.title,
                          text: dua.text,
                          sourceOrVirtue: `${dua.instruction} (${dua.source})`,
                        })}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section
            data-testid="ruqyah-family-home-section"
            className="sanctuary-card rounded-3xl p-5 sm:p-6"
          >
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#E9CE78]">
              <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
                رقية الأطفال وتحصين الأهل والبيت
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
              التعويذات النبوية الثابتة لتحصين الصغار والأهل والمنزل صباحًا ومساءً
            </p>

            <div className="mt-4 space-y-3">
              {RUQYAH_FAMILY_HOME_DUAS.map((dua) => {
                const cur = adhkarCounts[dua.id] ?? 0;
                const done = cur >= dua.repeatTarget;
                return (
                  <article
                    key={dua.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      done
                        ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/10'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid={`ruqyah-fam-tap-${dua.id}`}
                      onClick={() => onHandleDhikrTap(dua.id, dua.repeatTarget)}
                      className="block w-full text-right"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                          {dua.title}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-[#14533D] dark:text-[#4AD295]">
                          {formatArabicNumber(cur)} /{' '}
                          {formatArabicNumber(dua.repeatTarget)}
                        </span>
                      </div>
                      <p className="font-quran mt-2 text-lg leading-[2] text-[#16221E] dark:text-[#F3EFE6]">
                        {dua.text}
                      </p>
                      <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                        {dua.instruction} — <strong>{dua.source}</strong>
                      </p>
                    </button>
                    <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-[#E5DEC9]/60 pt-2 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleSpeakToggle(dua.id, dua.text)}
                        aria-label={`استماع إلى ${dua.title}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                          speakingId === dua.id
                            ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                            : 'text-[#586A63] hover:bg-black/5 dark:hover:bg-white/10 dark:text-[#98ACA5]'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <WhatsAppShareButton
                        variant="compact"
                        label="واتساب"
                        ariaLabel={`مشاركة ${dua.title} على واتساب`}
                        text={formatDuaOrDhikrForShare({
                          title: dua.title,
                          text: dua.text,
                          sourceOrVirtue: `${dua.instruction} (${dua.source})`,
                        })}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
