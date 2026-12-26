import React, { useMemo, useState } from 'react';
import { Check, MoonStar, RotateCcw, Trophy } from 'lucide-react';
import {
  formatChallengeCompletionShare,
  getUpcomingSunnahFastingRadar,
  loadWeeklyChallengeState,
  resetWeeklyChallengeTrack,
  saveWeeklyChallengeState,
  SUNNAH_CHALLENGE_TRACKS,
  toggleWeeklyChallengeDay,
  type SunnahChallengeTrackId,
  type WeeklyChallengeState,
} from '../utils/weeklyChallengeLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export const WeeklySunnahChallengeCard: React.FC = () => {
  const [state, setState] = useState<WeeklyChallengeState>(() =>
    loadWeeklyChallengeState()
  );

  const activeTrack =
    SUNNAH_CHALLENGE_TRACKS.find((t) => t.id === state.activeTrackId) ??
    SUNNAH_CHALLENGE_TRACKS[0];
  const completedDays = state.completedDaysByTrack[activeTrack.id] ?? [];
  const completedCount = completedDays.length;
  const isCompletedAll = completedCount === 7;

  const fastingRadar = useMemo(() => getUpcomingSunnahFastingRadar(new Date()), []);

  const handleSelectTrack = (trackId: SunnahChallengeTrackId) => {
    const next: WeeklyChallengeState = { ...state, activeTrackId: trackId };
    setState(next);
    saveWeeklyChallengeState(next);
  };

  const handleToggleDay = (day: number) => {
    const next = toggleWeeklyChallengeDay(state, activeTrack.id, day);
    setState(next);
    saveWeeklyChallengeState(next);
  };

  const handleReset = () => {
    const next = resetWeeklyChallengeTrack(state, activeTrack.id);
    setState(next);
    saveWeeklyChallengeState(next);
  };

  return (
    <section
      aria-labelledby="weekly-sunnah-challenge-heading"
      data-testid="weekly-sunnah-challenge-card"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* Upcoming Sunnah Fasting Radar Strip */}
      <div
        data-testid="sunnah-fasting-radar"
        className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-[11px] ${
          fastingRadar.isSunnahFastToday
            ? 'border-[#D4AF37]/45 bg-[#D4AF37]/12 text-[#15241F] dark:text-[#F4EFE4]'
            : 'border-[#E6DEC8]/80 bg-[#FAF8F5] text-[#586A63] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
        }`}
      >
        <div className="flex items-center gap-2">
          <MoonStar
            className="h-3.5 w-3.5 shrink-0 text-[#B6881E] dark:text-[#E9CE78]"
            aria-hidden="true"
          />
          <span className="font-bold text-[#14533D] dark:text-[#E9CE78]">
            {fastingRadar.todayFastBadgeAr
              ? fastingRadar.todayFastBadgeAr
              : 'رادار صيام السنّة القادم'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium tabular-nums">
          <span>
            الاثنين/الخميس:{' '}
            <strong className="text-[#15241F] dark:text-[#F4EFE4]">
              {fastingRadar.nextMonThuLabelAr}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            الأيام البيض:{' '}
            <strong className="text-[#15241F] dark:text-[#F4EFE4]">
              {fastingRadar.nextWhiteDayLabelAr}
            </strong>
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="icon-tile h-8 w-8 shrink-0">
            <Trophy className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="weekly-sunnah-challenge-heading"
              className="text-sm font-bold text-[#15241F] dark:text-[#E9CE78]"
            >
              تحدّي ٧ أيام لإحياء السنن
            </h2>
            <p className="text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              {activeTrack.subtitleAr} · أنجزت {formatArabicNumber(completedCount)} من ٧ أيام
            </p>
          </div>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="إعادة ضبط التحدي الحالي"
            className="btn-secondary inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>جولة جديدة</span>
          </button>
        )}
      </div>

      {/* 4 Track Selector Tabs */}
      <div
        role="tablist"
        aria-label="اختر تحدي السبع أيام"
        className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none]"
      >
        {SUNNAH_CHALLENGE_TRACKS.map((track) => {
          const active = track.id === activeTrack.id;
          const cnt = state.completedDaysByTrack[track.id]?.length ?? 0;
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTrack(track.id)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'text-[#586A63] hover:bg-[#F3EFE6] dark:text-[#98ACA5] dark:hover:bg-white/10'
              }`}
            >
              {track.titleAr}
              {cnt > 0 ? ` (${formatArabicNumber(cnt)}/٧)` : ''}
            </button>
          );
        })}
      </div>

      {/* Active Track Checklist & 7-Day Seals */}
      <div className="mt-2.5 rounded-2xl border border-[#E6DEC8]/80 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]">
        <ul className="space-y-1 text-xs text-[#15241F] dark:text-[#E6EFEA]">
          {activeTrack.dailyChecklistAr.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A033]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const done = completedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                data-testid={`challenge-day-${day}`}
                aria-pressed={done}
                aria-label={`اليوم ${day} من تحدي ${activeTrack.titleAr}`}
                onClick={() => handleToggleDay(day)}
                className={`flex min-h-[40px] flex-col items-center justify-center rounded-xl border text-[11px] font-bold transition-all active:scale-95 ${
                  done
                    ? 'border-[#14533D] bg-[#14533D] text-white shadow-xs dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E6DEC8] bg-white text-[#586A63] hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#11211D] dark:text-[#98ACA5]'
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <span>{formatArabicNumber(day)}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2 text-[11px] text-[#586A63] dark:border-white/10 dark:text-[#98ACA5]">
          <span>{activeTrack.virtueAr}</span>
          {isCompletedAll && (
            <WhatsAppShareButton
              text={formatChallengeCompletionShare(activeTrack, completedCount)}
              label="شارك إنجازك"
              testId="share-challenge-victory-btn"
            />
          )}
        </div>
      </div>
    </section>
  );
};
