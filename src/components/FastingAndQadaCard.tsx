import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Info,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  FardPrayerKey,
  FastingKind,
  FastingTrackerState,
  QadaPrayersState,
} from '../types/wird';
import {
  computeFastingSummary,
  computeQadaSummary,
  FASTING_KIND_META,
} from '../utils/companionToolsLogic';
import {
  computeFastingBreakdown,
  computeQadaProgressPct,
  estimateMissedPrayerDays,
} from '../utils/toolsMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface FastingAndQadaCardProps {
  todayCairo: string;
  fastingTracker: FastingTrackerState;
  onUpdateFastingTracker: (next: FastingTrackerState) => void;
  qadaPrayers: QadaPrayersState;
  onUpdateQadaPrayers: (next: QadaPrayersState) => void;
}

const FASTING_KINDS: FastingKind[] = [
  'monday_thursday',
  'white_days',
  'ramadan_qada',
  'shawwal',
  'arafah_ashura',
  'voluntary',
];

const FARD_LIST: Array<{ key: FardPrayerKey; label: string }> = [
  { key: 'fajr', label: 'الفجر' },
  { key: 'dhuhr', label: 'الظهر' },
  { key: 'asr', label: 'العصر' },
  { key: 'maghrib', label: 'المغرب' },
  { key: 'isha', label: 'العشاء' },
];

export const FastingAndQadaCard: React.FC<FastingAndQadaCardProps> = ({
  todayCairo,
  fastingTracker,
  onUpdateFastingTracker,
  qadaPrayers,
  onUpdateQadaPrayers,
}) => {
  const [selectedFastKind, setSelectedFastKind] =
    useState<FastingKind>('monday_thursday');
  const [customFastDate, setCustomFastDate] = useState(todayCairo);
  const [showCustomDateLog, setShowCustomDateLog] = useState(false);
  const [showFidyahNote, setShowFidyahNote] = useState(false);

  const [showEstimator, setShowEstimator] = useState(false);
  const [estYears, setEstYears] = useState('0');
  const [estMonths, setEstMonths] = useState('1');
  const [estimateDays, setEstimateDays] = useState('0');

  const fastingSummary = useMemo(
    () => computeFastingSummary(fastingTracker, todayCairo),
    [fastingTracker, todayCairo]
  );

  const fastingBreakdown = useMemo(
    () => computeFastingBreakdown(fastingTracker.fastedDates),
    [fastingTracker.fastedDates]
  );

  const qadaSummary = useMemo(
    () => computeQadaSummary(qadaPrayers),
    [qadaPrayers]
  );

  const qadaProgressPct = useMemo(
    () => computeQadaProgressPct(qadaPrayers),
    [qadaPrayers]
  );

  const ramadanQadaPct =
    fastingTracker.ramadanQadaTotal > 0
      ? Math.min(
          100,
          Math.round(
            (fastingTracker.ramadanQadaCompleted /
              fastingTracker.ramadanQadaTotal) *
              100
          )
        )
      : 0;

  const todayFastKind = fastingTracker.fastedDates[todayCairo];
  const recentFastedDates = useMemo(
    () =>
      Object.entries(fastingTracker.fastedDates)
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 8),
    [fastingTracker.fastedDates]
  );

  const handleToggleTodayFast = () => {
    const nextDates = { ...fastingTracker.fastedDates };
    let nextQadaCompleted = fastingTracker.ramadanQadaCompleted;
    let nextShawwal = fastingTracker.shawwalCompleted;

    if (todayFastKind) {
      delete nextDates[todayCairo];
      if (todayFastKind === 'ramadan_qada' && nextQadaCompleted > 0) {
        nextQadaCompleted -= 1;
      } else if (todayFastKind === 'shawwal' && nextShawwal > 0) {
        nextShawwal -= 1;
      }
    } else {
      nextDates[todayCairo] = selectedFastKind;
      if (
        selectedFastKind === 'ramadan_qada' &&
        nextQadaCompleted < fastingTracker.ramadanQadaTotal
      ) {
        nextQadaCompleted += 1;
      } else if (selectedFastKind === 'shawwal' && nextShawwal < 6) {
        nextShawwal += 1;
      }
    }

    onUpdateFastingTracker({
      ...fastingTracker,
      fastedDates: nextDates,
      ramadanQadaCompleted: nextQadaCompleted,
      shawwalCompleted: nextShawwal,
    });
  };

  const handleLogCustomDateFast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(customFastDate)) return;
    const nextDates = {
      ...fastingTracker.fastedDates,
      [customFastDate]: selectedFastKind,
    };
    let nextQadaCompleted = fastingTracker.ramadanQadaCompleted;
    let nextShawwal = fastingTracker.shawwalCompleted;
    if (!fastingTracker.fastedDates[customFastDate]) {
      if (
        selectedFastKind === 'ramadan_qada' &&
        nextQadaCompleted < fastingTracker.ramadanQadaTotal
      ) {
        nextQadaCompleted += 1;
      } else if (selectedFastKind === 'shawwal' && nextShawwal < 6) {
        nextShawwal += 1;
      }
    }
    onUpdateFastingTracker({
      ...fastingTracker,
      fastedDates: nextDates,
      ramadanQadaCompleted: nextQadaCompleted,
      shawwalCompleted: nextShawwal,
    });
    setShowCustomDateLog(false);
  };

  const handleRemoveFastedDate = (dateKey: string) => {
    const nextDates = { ...fastingTracker.fastedDates };
    delete nextDates[dateKey];
    onUpdateFastingTracker({
      ...fastingTracker,
      fastedDates: nextDates,
    });
  };

  const handleUpdateRamadanQada = (
    field: 'ramadanQadaTotal' | 'ramadanQadaCompleted',
    delta: number
  ) => {
    const nextTotal =
      field === 'ramadanQadaTotal'
        ? Math.max(0, Math.min(365, fastingTracker.ramadanQadaTotal + delta))
        : fastingTracker.ramadanQadaTotal;
    const nextCompleted =
      field === 'ramadanQadaCompleted'
        ? Math.max(
            0,
            Math.min(nextTotal, fastingTracker.ramadanQadaCompleted + delta)
          )
        : Math.min(nextTotal, fastingTracker.ramadanQadaCompleted);

    onUpdateFastingTracker({
      ...fastingTracker,
      ramadanQadaTotal: nextTotal,
      ramadanQadaCompleted: nextCompleted,
    });
  };

  const handleToggleShawwalSlot = (slotIndex: number) => {
    const targetCount = slotIndex + 1;
    const next =
      fastingTracker.shawwalCompleted === targetCount
        ? targetCount - 1
        : targetCount;
    onUpdateFastingTracker({
      ...fastingTracker,
      shawwalCompleted: Math.max(0, Math.min(6, next)),
    });
  };

  // Qada Prayers handlers
  const computedEstDays = estimateMissedPrayerDays(
    Number(estYears) || 0,
    Number(estMonths) || 0,
    Number(estimateDays) || 0
  );

  const handleApplyEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (computedEstDays <= 0) return;
    onUpdateQadaPrayers({
      ...qadaPrayers,
      remaining: {
        fajr: qadaPrayers.remaining.fajr + computedEstDays,
        dhuhr: qadaPrayers.remaining.dhuhr + computedEstDays,
        asr: qadaPrayers.remaining.asr + computedEstDays,
        maghrib: qadaPrayers.remaining.maghrib + computedEstDays,
        isha: qadaPrayers.remaining.isha + computedEstDays,
      },
    });
    setShowEstimator(false);
  };

  const handleCompleteOnePrayer = (key: FardPrayerKey) => {
    const current = qadaPrayers.remaining[key] || 0;
    if (current <= 0) return;
    onUpdateQadaPrayers({
      ...qadaPrayers,
      remaining: {
        ...qadaPrayers.remaining,
        [key]: current - 1,
      },
      completedTotal: qadaPrayers.completedTotal + 1,
    });
  };

  const handleAdjustPrayerRemaining = (key: FardPrayerKey, delta: number) => {
    const nextVal = Math.max(
      0,
      Math.min(100000, (qadaPrayers.remaining[key] || 0) + delta)
    );
    onUpdateQadaPrayers({
      ...qadaPrayers,
      remaining: {
        ...qadaPrayers.remaining,
        [key]: nextVal,
      },
    });
  };

  const handleCompleteFullDayQada = () => {
    let deducted = 0;
    const nextRemaining = { ...qadaPrayers.remaining };
    for (const { key } of FARD_LIST) {
      if ((nextRemaining[key] || 0) > 0) {
        nextRemaining[key] = (nextRemaining[key] || 0) - 1;
        deducted += 1;
      }
    }
    if (deducted === 0) return;
    onUpdateQadaPrayers({
      ...qadaPrayers,
      remaining: nextRemaining,
      completedTotal: qadaPrayers.completedTotal + deducted,
    });
  };

  return (
    <div className="space-y-6">
      {/* ==================== 1. FASTING & RAMADAN QADA TRACKER ==================== */}
      <section
        aria-labelledby="fasting-tracker-heading"
        data-testid="fasting-tracker-card"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <Moon className="h-5 w-5" aria-hidden="true" />
              <h2
                id="fasting-tracker-heading"
                className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                متابع الصيام وقضاء رمضان
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              سجّل صيام التطوع (الاثنين والخميس والأيام البيض) وتابع قضاء رمضان والست من شوال
            </p>
          </div>
          <div className="text-left text-xs text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
            <p className="font-bold text-[#14533D] dark:text-[#E9CE78]">
              {formatArabicNumber(fastingSummary.totalFastedDays)} يوم صيام
            </p>
            <p>هذا الشهر: {formatArabicNumber(fastingSummary.thisMonthDays)}</p>
          </div>
        </div>

        {/* Log Today's Fast + Past Date Option */}
        <div className="mt-4 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
              صيام اليوم ({todayCairo})
            </p>
            <button
              type="button"
              data-testid="toggle-custom-fast-date"
              onClick={() => setShowCustomDateLog((v) => !v)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-[11px] font-bold text-[#14533D] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#E9CE78]"
            >
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تسجيل يوم سابق</span>
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {FASTING_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedFastKind(kind)}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  selectedFastKind === kind
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                }`}
              >
                {FASTING_KIND_META[kind].shortLabel}
              </button>
            ))}
          </div>

          {showCustomDateLog && (
            <form
              onSubmit={handleLogCustomDateFast}
              className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-white p-2.5 dark:bg-[#111F1C]"
            >
              <input
                type="date"
                data-testid="custom-fast-date-input"
                value={customFastDate}
                max={todayCairo}
                onChange={(e) => setCustomFastDate(e.target.value)}
                className="min-h-[38px] flex-1 rounded-lg border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
              />
              <button
                type="submit"
                data-testid="custom-fast-date-save"
                className="btn-primary min-h-[38px] rounded-lg px-3.5 text-xs font-bold"
              >
                حفظ اليوم
              </button>
            </form>
          )}

          <button
            type="button"
            data-testid="toggle-today-fast-btn"
            onClick={handleToggleTodayFast}
            className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs font-bold transition-colors ${
              todayFastKind
                ? 'border border-[#2E9E6B]/40 bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                : 'btn-primary'
            }`}
          >
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {todayFastKind
                ? `صائم اليوم بحمد الله (${FASTING_KIND_META[todayFastKind].shortLabel}) — اضغط للإلغاء`
                : `تسجيل صيام اليوم (${FASTING_KIND_META[selectedFastKind].shortLabel})`}
            </span>
          </button>
        </div>

        {/* Fasting Kind Breakdown Strip (clean unboxed text) */}
        {fastingSummary.totalFastedDays > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
            {FASTING_KINDS.filter((k) => fastingBreakdown[k] > 0).map((k, idx) => (
              <React.Fragment key={k}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>
                  {FASTING_KIND_META[k].shortLabel}:{' '}
                  <strong className="text-[#14533D] dark:text-[#E9CE78]">
                    {formatArabicNumber(fastingBreakdown[k])}
                  </strong>
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Ramadan Qada & Six of Shawwal Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Ramadan Qada */}
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
                قضاء أيام رمضان
              </span>
              <span
                data-testid="ramadan-qada-remaining"
                className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                متبقي {formatArabicNumber(fastingSummary.qadaRemaining)}
              </span>
            </div>

            {fastingTracker.ramadanQadaTotal > 0 && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-200"
                  style={{ width: `${ramadanQadaPct}%` }}
                />
              </div>
            )}

            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
                  أيام القضاء الكلية
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="إنقاص إجمالي أيام قضاء رمضان"
                    onClick={() => handleUpdateRamadanQada('ramadanQadaTotal', -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[28px] text-center font-bold tabular-nums">
                    {formatArabicNumber(fastingTracker.ramadanQadaTotal)}
                  </span>
                  <button
                    type="button"
                    data-testid="ramadan-qada-total-plus"
                    aria-label="زيادة إجمالي أيام قضاء رمضان"
                    onClick={() => handleUpdateRamadanQada('ramadanQadaTotal', 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
                  تم قضاؤها بحمد الله
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="إنقاص أيام القضاء المنجزة"
                    onClick={() =>
                      handleUpdateRamadanQada('ramadanQadaCompleted', -1)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[28px] text-center font-bold text-[#2E9E6B] tabular-nums">
                    {formatArabicNumber(fastingTracker.ramadanQadaCompleted)}
                  </span>
                  <button
                    type="button"
                    data-testid="ramadan-qada-done-plus"
                    aria-label="زيادة أيام القضاء المنجزة"
                    onClick={() =>
                      handleUpdateRamadanQada('ramadanQadaCompleted', 1)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Six of Shawwal */}
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
                الست من شوال (كصيام الدهر)
              </span>
              <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                {formatArabicNumber(fastingSummary.shawwalCompleted)} / ٦
              </span>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const done = idx < fastingSummary.shawwalCompleted;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`اليوم ${idx + 1} من الست من شوال`}
                    aria-pressed={done}
                    onClick={() => handleToggleShawwalSlot(idx)}
                    className={`flex min-h-[40px] items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-colors ${
                      done
                        ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/20 text-[#14533D] dark:text-[#4AD295]'
                        : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                    }`}
                  >
                    {done ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      formatArabicNumber(idx + 1)
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Collapsible Sharia Fasting & Fidyah Guide */}
        <div className="mt-3">
          <button
            type="button"
            aria-expanded={showFidyahNote}
            onClick={() => setShowFidyahNote((v) => !v)}
            className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#14533D] hover:underline dark:text-[#E9CE78]"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>فائدة شرعية في قضاء رمضان والفدية</span>
            {showFidyahNote ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          {showFidyahNote && (
            <p className="mt-2 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#C5D1CC]">
              يُستحب تعجيل قضاء رمضان قبل دخول رمضان التالي (ويصح متفرقاً أو متتابعاً). أما الكبير العاجز والمريض مرضاً لا يُرجى برؤه فيُطعم عن كل يوم مسكيناً (نصف صاع ≈ ١٫٥ كجم من قوت البلد أو وجبة مشبعة).
            </p>
          )}
        </div>

        {/* Recent Fasted Days */}
        {recentFastedDates.length > 0 && (
          <div className="mt-4 border-t border-[#E5DEC9]/70 pt-3.5 dark:border-white/10">
            <p className="text-xs font-bold text-[#5B6B65] dark:text-[#9EB0AA]">
              أحدث أيام الصيام المسجّلة
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recentFastedDates.map(([dateKey, kind]) => (
                <span
                  key={dateKey}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 py-1 text-xs text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                >
                  <span>
                    {dateKey} · {FASTING_KIND_META[kind]?.shortLabel ?? 'صيام'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFastedDate(dateKey)}
                    aria-label={`إزالة صيام ${dateKey}`}
                    className="text-[#5B6B65] hover:text-red-500 dark:text-[#9EB0AA]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ==================== 2. COMPASSIONATE MISSED PRAYERS (QADA) TRACKER ==================== */}
      <section
        aria-labelledby="qada-prayers-heading"
        data-testid="qada-prayers-card"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <History className="h-5 w-5" aria-hidden="true" />
              <h2
                id="qada-prayers-heading"
                className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                متابع قضاء الصلوات الفائتة (الفوائت)
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              خطة رحيمة ومنظّمة لإبراء ذمتك بهدوء — صلِّ فرضاً فائتاً مع كل فرض حاضر حتى تنتهي بإذن الله
            </p>
          </div>

          <button
            type="button"
            data-testid="qada-estimator-toggle"
            onClick={() => setShowEstimator((v) => !v)}
            className="btn-secondary min-h-[38px] rounded-xl px-3 text-xs font-bold"
          >
            {showEstimator ? 'إغلاق الحاسبة' : 'تقدير بالسنوات والأيام'}
          </button>
        </div>

        {/* Years / Months / Days Estimator Form */}
        {showEstimator && (
          <form
            onSubmit={handleApplyEstimate}
            className="animate-panel-enter mt-4 space-y-3 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]"
          >
            <p className="text-xs font-semibold text-[#16221E] dark:text-[#F3EFE6]">
              احسب المدة الفائتة بالسنوات والأشهر والأيام (ستُضاف لكل فرض من الخمسة):
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label
                  htmlFor="qada-est-years"
                  className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                >
                  سنوات
                </label>
                <input
                  id="qada-est-years"
                  type="number"
                  min={0}
                  max={80}
                  value={estYears}
                  onChange={(e) => setEstYears(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </div>
              <div>
                <label
                  htmlFor="qada-est-months"
                  className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                >
                  أشهر
                </label>
                <input
                  id="qada-est-months"
                  type="number"
                  min={0}
                  max={11}
                  value={estMonths}
                  onChange={(e) => setEstMonths(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </div>
              <div>
                <label
                  htmlFor="qada-estimate-days"
                  className="block text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                >
                  أيام إضافية
                </label>
                <input
                  id="qada-estimate-days"
                  data-testid="qada-estimate-input"
                  type="number"
                  min={0}
                  max={365}
                  value={estimateDays}
                  onChange={(e) => setEstimateDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                المجموع: {formatArabicNumber(computedEstDays)} يوماً (
                {formatArabicNumber(computedEstDays * 5)} فرضاً)
              </span>
              <button
                type="submit"
                data-testid="qada-estimate-apply"
                disabled={computedEstDays <= 0}
                className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold disabled:opacity-40"
              >
                إضافة للجدول
              </button>
            </div>
          </form>
        )}

        {/* Summary Strip & Progress Bar */}
        <div className="mt-4 rounded-2xl border border-[#D4AF37]/25 bg-[#FAF8F5] px-4 py-3 text-xs tabular-nums dark:bg-[#0A1412]/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
              المتبقي:{' '}
              <strong
                data-testid="qada-total-remaining"
                className="text-sm text-[#16221E] dark:text-[#F3EFE6]"
              >
                {formatArabicNumber(qadaSummary.totalRemaining)} فرض
              </strong>
            </span>
            <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
              تم قضاؤه:{' '}
              <strong
                data-testid="qada-total-completed"
                className="text-sm text-[#2E9E6B]"
              >
                {formatArabicNumber(qadaSummary.completedTotal)} فرض ({formatArabicNumber(qadaProgressPct)}٪)
              </strong>
            </span>
            {qadaSummary.estimatedDaysToFinish > 0 && (
              <span className="font-bold text-[#14533D] dark:text-[#E9CE78]">
                تنتهي خلال ~{formatArabicNumber(qadaSummary.estimatedDaysToFinish)} يوم
              </span>
            )}
          </div>
          {(qadaSummary.totalRemaining > 0 || qadaSummary.completedTotal > 0) && (
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9] dark:bg-white/10">
              <div
                className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-200"
                style={{ width: `${qadaProgressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Pace & 1-Tap Full Day Qada */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
            <span>الوتيرة:</span>
            {[1, 2, 3].map((pace) => (
              <button
                key={pace}
                type="button"
                onClick={() =>
                  onUpdateQadaPrayers({ ...qadaPrayers, dailyPacePerFard: pace })
                }
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold tabular-nums ${
                  qadaPrayers.dailyPacePerFard === pace
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {formatArabicNumber(pace)}× مع كل فرض
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="qada-complete-day-btn"
            disabled={qadaSummary.totalRemaining === 0}
            onClick={handleCompleteFullDayQada}
            className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-40"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>قضيت يوماً كاملاً (٥ فروض)</span>
          </button>
        </div>

        {/* Per-Prayer Cards */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {FARD_LIST.map(({ key, label }) => {
            const rem = qadaPrayers.remaining[key] || 0;
            return (
              <div
                key={key}
                className="flex flex-col items-center justify-between rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]"
              >
                <span className="text-xs font-bold text-[#5B6B65] dark:text-[#9EB0AA]">
                  {label}
                </span>
                <span
                  data-testid={`qada-rem-${key}`}
                  className="my-1.5 text-xl font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
                >
                  {formatArabicNumber(rem)}
                </span>
                <div className="flex w-full flex-col items-center gap-1.5">
                  <button
                    type="button"
                    data-testid={`qada-done-${key}`}
                    disabled={rem === 0}
                    onClick={() => handleCompleteOnePrayer(key)}
                    aria-label={`قضاء فرض ${label}`}
                    className="min-h-[34px] w-full rounded-lg bg-[#2E9E6B]/18 px-2 text-[11px] font-bold text-[#14533D] disabled:opacity-40 dark:text-[#4AD295]"
                  >
                    قضيت ✓
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={rem === 0}
                      onClick={() => handleAdjustPrayerRemaining(key, -1)}
                      aria-label={`إنقاص فوائت ${label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#5B6B65] disabled:opacity-40 dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustPrayerRemaining(key, 1)}
                      aria-label={`زيادة فوائت ${label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

