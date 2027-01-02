import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { SHEIKH_OPENING_DUA } from '../data/quranFallback';
import { resolveSeasonIdentity } from '../utils/seasonalIdentity';
import type { DailyWirdLog, PrayerLocationConfig } from '../types/wird';
import {
  calculatePrayerTimesForLocation,
  getNextPrayerForLocation,
} from '../utils/cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from '../utils/companionToolsLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import {
  computeTodayUnifiedPulse,
  getNextSmartWirdAction,
  getTimeOfDaySanctuaryContext,
  type SmartWirdTargetType,
} from '../utils/todayMasterLogic';
import {
  formatArabicNumber,
  getCairoFormattedDates,
  getCairoTimeParts,
  getDailyCompletionStats,
} from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface DailyOverviewHeaderProps {
  displayName?: string;
  todayLog: DailyWirdLog;
  streakDays: number;
  isFriday?: boolean;
  prayerLocation?: PrayerLocationConfig;
  prayerTimeOffsetMinutes?: number;
  onUpdateDuaNote: (note: string) => void;
  onSaveDuaToJournal: (note: string) => void;
  onJumpToMilestone?: (
    key: 'morning' | 'evening' | 'kursi' | 'baqarah' | 'falaq' | 'nas'
  ) => void;
  onExecuteSmartAction?: (target: SmartWirdTargetType) => void;
  onScrollToPrayerTimes?: () => void;
}

export const DailyOverviewHeader: React.FC<DailyOverviewHeaderProps> = ({
  displayName = '',
  todayLog,
  streakDays,
  isFriday = false,
  prayerLocation = DEFAULT_PRAYER_LOCATION,
  prayerTimeOffsetMinutes = 0,
  onUpdateDuaNote,
  onSaveDuaToJournal,
  onJumpToMilestone,
  onExecuteSmartAction,
  onScrollToPrayerTimes,
}) => {
  const [duaExpanded, setDuaExpanded] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dates = getCairoFormattedDates(now);
  const season = resolveSeasonIdentity(now);
  const cairoHour = getCairoTimeParts(now).hour;
  const stats = getDailyCompletionStats(todayLog);
  const pulse = useMemo(() => computeTodayUnifiedPulse(todayLog), [todayLog]);
  const timeContext = useMemo(
    () => getTimeOfDaySanctuaryContext(cairoHour, displayName),
    [cairoHour, displayName]
  );
  const smartAction = useMemo(
    () => getNextSmartWirdAction(todayLog, cairoHour, isFriday),
    [todayLog, cairoHour, isFriday]
  );

  const dayKey = now.toISOString().slice(0, 10);
  const prayerSchedule = useMemo(
    () =>
      calculatePrayerTimesForLocation(
        prayerLocation,
        now,
        prayerTimeOffsetMinutes
      ),
    [dayKey, prayerLocation, prayerTimeOffsetMinutes]
  );
  const nextPrayerInfo = useMemo(
    () => getNextPrayerForLocation(prayerSchedule, prayerLocation.timeZone, now),
    [prayerSchedule, prayerLocation.timeZone, now]
  );

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.percentage / 100);

  const milestoneLabels = [
    { key: 'morning', label: 'تهليل الصبح', done: stats.milestones.morningTahlil },
    { key: 'evening', label: 'آخر النهار', done: stats.milestones.eveningTahlil },
    { key: 'kursi', label: 'آية الكرسي', done: stats.milestones.ayatKursi },
    { key: 'baqarah', label: 'خواتيم البقرة', done: stats.milestones.baqarahLast3 },
    { key: 'falaq', label: 'الفلق', done: stats.milestones.falaq },
    { key: 'nas', label: 'الناس', done: stats.milestones.nas },
  ] as const;

  const handleSaveToJournal = () => {
    const note = (todayLog.daily_dua_note ?? '').trim();
    if (!note) return;
    onSaveDuaToJournal(note);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  const handleSmartCta = () => {
    if (onExecuteSmartAction) {
      onExecuteSmartAction(smartAction.targetType);
      return;
    }
    if (
      smartAction.targetType === 'morning' ||
      smartAction.targetType === 'evening' ||
      smartAction.targetType === 'kursi' ||
      smartAction.targetType === 'baqarah' ||
      smartAction.targetType === 'falaq' ||
      smartAction.targetType === 'nas'
    ) {
      onJumpToMilestone?.(smartAction.targetType);
    }
  };

  return (
    <section
      data-testid="today-sanctuary-hero"
      aria-label="ملخص وِرد اليوم"
      className="sanctuary-hero rounded-3xl p-3.5 sm:p-5"
    >
      {/* Whisper-quiet Islamic 8-Point Geometric Filigree */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        className="pointer-events-none absolute -top-10 -left-10 h-36 w-36 text-[#14533D] opacity-[0.04] sm:h-44 sm:w-44 dark:text-[#E5C66F] dark:opacity-[0.06]"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="45" y="45" width="130" height="130" rx="8" />
          <rect
            x="45"
            y="45"
            width="130"
            height="130"
            rx="8"
            transform="rotate(45 110 110)"
          />
          <circle cx="110" cy="110" r="92" strokeDasharray="4 6" />
          <circle cx="110" cy="110" r="52" />
          <polygon points="110,32 128,88 188,110 128,132 110,188 92,132 32,110 92,88" />
        </g>
      </svg>

      <div className="relative z-10 space-y-3 sm:space-y-3.5">
        {/* Top Row: Greeting, Live Next Prayer & Single Unified Completion Ring */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
              {/* Quiet Unboxed Date & City Metadata Line (Zero Pill Clutter) */}
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#54665F] sm:text-xs dark:text-[#98ACA5]">
                <span className="font-semibold text-[#14533D] dark:text-[#E5C66F]">
                  {dates.weekday}
                </span>
                <span aria-hidden="true">·</span>
                <span>{dates.hijri}</span>
                <span aria-hidden="true">·</span>
                <span>{dates.gregorian}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline">{prayerLocation.nameAr}</span>
              </p>

              {/* Warm Time-Aware Greeting */}
              <div>
                <h1
                  data-testid="daily-greeting-heading"
                  className="text-[1.35rem] leading-snug font-bold tracking-tight text-[#12221D] sm:text-3xl lg:text-[2rem] dark:text-[#F6F2E8]"
                >
                  {timeContext.greetingAr}
                </h1>
                <p className="mt-0.5 text-xs leading-relaxed text-[#54665F] sm:mt-1 sm:text-sm dark:text-[#98ACA5]">
                  {timeContext.subtitleAr}
                </p>
                {season.id !== 'normal' && (
                  <p
                    data-testid="season-identity-chip"
                    className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: `${season.accentHex}1F`,
                      color: season.accentHex,
                    }}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span className="truncate">
                      {season.labelAr} · {season.hintAr}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Single Unmistakable Unified Daily Progress Ring */}
            <div
              data-testid="daily-completion-ring"
              aria-label={`نسبة إنجاز وِرد اليوم ${stats.percentage} بالمئة`}
              className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center sm:h-[84px] sm:w-[84px]"
            >
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                {/* Delicate outer architectural hair-ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="47.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.75"
                  strokeDasharray="2 4"
                  className="text-[#D4AF37]/45 dark:text-[#E5C66F]/30"
                />
                {/* Base track */}
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-[#E6DEC8] dark:text-[#1B332D]"
                />
                {/* Progress arc */}
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className={
                    stats.isFullyComplete
                      ? 'text-[#2E9E6B] transition-[stroke-dashoffset] duration-300'
                      : 'text-[#14533D] transition-[stroke-dashoffset] duration-300 dark:text-[#E5C66F]'
                  }
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  data-testid="daily-completion-pct"
                  className="text-sm font-bold text-[#12221D] tabular-nums sm:text-xl dark:text-[#F6F2E8]"
                >
                  {formatArabicNumber(stats.percentage)}٪
                </span>
                <span className="text-[9px] font-semibold text-[#54665F] tabular-nums dark:text-[#98ACA5]">
                  {formatArabicNumber(stats.completedCount)} من ٦
                </span>
              </div>
            </div>
          </div>

          {/* Live Next Prayer Readout + Quiet Streak & Pulse Metadata */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs">
            <button
              type="button"
              data-testid="hero-next-prayer-btn"
              onClick={() => {
                if (onScrollToPrayerTimes) {
                  onScrollToPrayerTimes();
                } else {
                  document
                    .querySelector('[data-testid="cairo-prayer-card"]')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="inline-flex min-h-[34px] items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#FAF6EC]/90 px-2.5 py-1 font-bold text-[#14533D] transition-colors hover:border-[#D4AF37]/65 dark:border-[#E5C66F]/28 dark:bg-[#081512]/80 dark:text-[#E9CE78]"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#C89E2C] dark:text-[#E5C66F]" aria-hidden="true" />
              <span className="whitespace-nowrap">
                القادم: {nextPrayerInfo.nextPrayer.nameAr} ({nextPrayerInfo.nextPrayer.formatted12Ar})
              </span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span
                dir="ltr"
                data-testid="hero-next-prayer-countdown"
                className="font-mono text-[11px] font-bold tracking-wider tabular-nums"
              >
                {nextPrayerInfo.formattedCountdown}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-semibold text-[#4B5F58] tabular-nums dark:text-[#98ACA5]">
              <span className="inline-flex items-center gap-1 text-[#14533D] dark:text-[#E5C66F]">
                <Flame className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>
                  سلسلة {formatArabicNumber(streakDays)}{' '}
                  {streakDays === 1 ? 'يوم' : 'أيام'}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>الفروض {formatArabicNumber(pulse.fardDone)}/٥</span>
              <span aria-hidden="true">·</span>
              <span>الرواتب {formatArabicNumber(pulse.rawatibRakahs)}/١٢</span>
            </div>
          </div>
        </div>

        {/* Single Focal Primary CTA: Smart Next-Step Bar ("خطوتك الأولى الآن") */}
        <div
          data-testid="smart-next-action-card"
          className={`flex flex-col gap-2 rounded-2xl border p-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-3.5 sm:py-3 ${
            smartAction.isComplete
              ? 'border-[#2E9E6B]/35 bg-[#2E9E6B]/10 dark:border-[#4AD295]/30 dark:bg-[#2E9E6B]/12'
              : 'border-[#D4AF37]/30 bg-white/80 dark:border-[#E5C66F]/22 dark:bg-[#081512]/70'
          }`}
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                smartAction.isComplete
                  ? 'bg-[#2E9E6B] text-white'
                  : 'icon-tile'
              }`}
            >
              {smartAction.isComplete ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E5C66F]">
                {smartAction.eyebrowAr}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#12221D] dark:text-[#F6F2E8]">
                {smartAction.titleAr}
              </p>
              <p className="mt-0.5 line-clamp-1 text-xs text-[#54665F] dark:text-[#98ACA5]">
                {smartAction.detailAr}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="smart-next-action-btn"
            onClick={handleSmartCta}
            className="btn-primary inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap sm:min-h-[42px] sm:w-auto"
          >
            <span>{smartAction.ctaLabelAr}</span>
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* 6 Core Milestones Interactive Ribbon (3x2 on mobile, 6-across on desktop) */}
        <div className="grid grid-cols-3 gap-1.5 border-t border-[#E5DEC9]/80 pt-2.5 sm:gap-2 sm:pt-3 lg:grid-cols-6 dark:border-white/10">
          {milestoneLabels.map((m) => (
            <button
              key={m.key}
              type="button"
              data-testid={`hero-milestone-${m.key}`}
              onClick={() => onJumpToMilestone?.(m.key)}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2 py-1 text-right text-[11px] transition-colors sm:min-h-[38px] sm:px-2.5 sm:text-xs ${
                m.done
                  ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/10 font-bold text-[#14533D] dark:border-[#4AD295]/30 dark:bg-[#2E9E6B]/12 dark:text-[#4AD295]'
                  : 'border-[#E6DEC8]/90 bg-white/65 font-medium text-[#4A5E57] hover:border-[#D4AF37]/50 hover:bg-white dark:border-white/10 dark:bg-[#0A1815]/60 dark:hover:bg-white/10 dark:text-[#B4C5BF] dark:hover:border-[#E5C66F]/35'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  m.done
                    ? 'bg-[#2E9E6B] text-white'
                    : 'border border-[#C7BFA9] dark:border-white/25'
                }`}
              >
                {m.done && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
              </span>
              <span className="truncate whitespace-nowrap">{m.label}</span>
            </button>
          ))}
        </div>

        {/* Integrated Collapsible Sheikh's Opening Dua + 1-Line Personal Dua Drawer */}
        <div className="border-t border-[#E5DEC9]/80 pt-2.5 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="toggle-opening-dua-drawer"
              aria-expanded={duaExpanded}
              onClick={() => setDuaExpanded((v) => !v)}
              className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2.5 text-right"
            >
              <span className="icon-tile h-8 w-8 shrink-0">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  دعاء الافتتاح والسكينة ودعاؤك الشخصي
                </span>
                {!duaExpanded && (
                  <span className="font-quran block truncate text-sm text-[#4A5E57] dark:text-[#B4C5BF]">
                    «{SHEIKH_OPENING_DUA}»
                  </span>
                )}
              </div>
              {duaExpanded ? (
                <ChevronUp
                  className="h-4 w-4 shrink-0 text-[#586A63] dark:text-[#98ACA5]"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[#586A63] dark:text-[#98ACA5]"
                  aria-hidden="true"
                />
              )}
            </button>

            <WhatsAppShareButton
              variant="icon"
              ariaLabel="مشاركة دعاء الافتتاح على واتساب"
              text={formatDuaOrDhikrForShare({
                title: 'دعاء الافتتاح والسكينة',
                text: SHEIKH_OPENING_DUA,
              })}
            />
          </div>

          {duaExpanded && (
            <div className="animate-panel-enter mt-3 space-y-3 rounded-2xl border border-[#E6DEC8]/80 bg-white/80 p-4 dark:border-white/10 dark:bg-[#081512]/75">
              <p className="font-quran text-center text-lg leading-[1.95] text-[#16221E] sm:text-xl dark:text-[#E9CE78]">
                «{SHEIKH_OPENING_DUA}»
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label htmlFor="daily-dua-note" className="sr-only">
                  دعاؤك الشخصي لليوم (سطر واحد خاص بك)
                </label>
                <input
                  id="daily-dua-note"
                  type="text"
                  maxLength={140}
                  value={todayLog.daily_dua_note ?? ''}
                  onChange={(e) => onUpdateDuaNote(e.target.value)}
                  placeholder="اكتب دعاءً خاصًا بك لهذا اليوم..."
                  className="min-h-[44px] flex-1 rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] px-3.5 text-sm text-[#16221E] placeholder:text-[#586A63]/75 focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6] dark:placeholder:text-[#98ACA5]/70"
                />
                <button
                  type="button"
                  disabled={!(todayLog.daily_dua_note ?? '').trim()}
                  onClick={handleSaveToJournal}
                  className="btn-primary min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-bold whitespace-nowrap disabled:opacity-40"
                >
                  {savedToast ? 'حُفظ بالدفتر ✓' : 'حفظ بالدفتر'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
