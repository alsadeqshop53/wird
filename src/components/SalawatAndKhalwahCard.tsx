import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Heart,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import type {
  BirrKinKey,
  DailyWirdLog,
  KhatmahProgress,
} from '../types/wird';
import {
  BIRR_KIN_ITEMS,
  computeDhikrBlessingsSummary,
  SALAWAT_FORMULAS,
} from '../utils/superCompanionLogic';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';

interface SalawatAndKhalwahCardProps {
  todayCairo: string;
  todayLog: DailyWirdLog;
  khatmah: KhatmahProgress;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  onSalawatAdd: (delta: number) => void;
  onSalawatReset: () => void;
  onChangeSalawatGoal: (goal: number) => void;
  onToggleBirrKin: (key: BirrKinKey) => void;
  onLogKhalwahMinutes: (minutes: number) => void;
}

const SALAWAT_GOALS = [100, 300, 1000];
const KHALWAH_PRESETS = [5, 10, 15, 30, 60];

const KHALWAH_CONTEMPLATIONS = [
  {
    text: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
    hint: 'تنفّس بهدوء واستشعر معيّة الله وقربه منك الآن.',
  },
  {
    text: '﴿وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾',
    hint: 'ناجِ ربك بما في صدرك دون تكلّف؛ فهو يسمع همسك ويعلم سرك.',
  },
  {
    text: '«أقرب ما يكون العبد من ربه وهو ساجد، فأكثروا الدعاء»',
    hint: 'أطل سجودك أو جلوسك للذكر بعيدًا عن الهاتف ومشاغل الدنيا.',
  },
];

export const SalawatAndKhalwahCard: React.FC<SalawatAndKhalwahCardProps> = ({
  todayCairo,
  todayLog,
  khatmah,
  hapticsEnabled,
  soundEnabled,
  onSalawatAdd,
  onSalawatReset,
  onChangeSalawatGoal,
  onToggleBirrKin,
  onLogKhalwahMinutes,
}) => {
  const [formulaId, setFormulaId] = useState<'short' | 'ibrahimiyyah' | 'taslim'>(
    'short'
  );
  // Khalwah Timer state
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [khalwahCompleteNote, setKhalwahCompleteNote] = useState<string | null>(
    null
  );
  const contemplationIdx = Math.floor((selectedMinutes + (todayLog.khalwah_minutes || 0)) % KHALWAH_CONTEMPLATIONS.length);
  const completedSessionRef = useRef<boolean>(false);

  const salawatCount = todayLog.salawat_count || 0;
  const salawatGoal = todayLog.salawat_goal || 100;
  const salawatPct = Math.min(100, Math.round((salawatCount / Math.max(1, salawatGoal)) * 100));
  const activeFormula =
    SALAWAT_FORMULAS.find((f) => f.id === formulaId) ?? SALAWAT_FORMULAS[0];

  const birrDoneCount = BIRR_KIN_ITEMS.filter(
    (item) => Boolean(todayLog.birr_done?.[item.key])
  ).length;

  const blessings = useMemo(
    () => computeDhikrBlessingsSummary(todayLog, khatmah, todayCairo),
    [todayLog, khatmah, todayCairo]
  );

  // Khalwah countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimerRunning(false);
          if (!completedSessionRef.current) {
            completedSessionRef.current = true;
            onLogKhalwahMinutes(selectedMinutes);
            setKhalwahCompleteNote(
              `تقبّل الله خلوتك وقيامك (${formatArabicNumber(selectedMinutes)} دقيقة) وجعلها نورًا في قلبك.`
            );
            if (soundEnabled) {
              playTasbihSound(true);
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, selectedMinutes, onLogKhalwahMinutes, soundEnabled]);

  const handleTapSalawat = (delta: number) => {
    onSalawatAdd(delta);
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(14);
    }
    if (soundEnabled) {
      playTasbihSound(salawatCount + delta >= salawatGoal && salawatCount < salawatGoal);
    }
  };

  const handleSelectKhalwahMinutes = (mins: number) => {
    setTimerRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    setKhalwahCompleteNote(null);
    completedSessionRef.current = false;
  };

  const handleToggleKhalwahTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60);
      completedSessionRef.current = false;
    }
    setKhalwahCompleteNote(null);
    setTimerRunning((v) => !v);
  };

  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;
  const formattedClock = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`.replace(
    /\d/g,
    (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]
  );

  const contemplation = KHALWAH_CONTEMPLATIONS[contemplationIdx];

  return (
    <section
      data-testid="salawat-khalwah-card"
      aria-label="عدّاد الصلاة على النبي ومؤقّت الخلوة وبرّ الوالدين وبركة الذكر"
      className="sanctuary-card space-y-4 rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* 1. Independent Salawat Counter */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-8 w-8 shrink-0">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
                الصلاة على النبي ﷺ
              </h2>
              <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
                «من صلى عليّ واحدة صلى الله عليه بها عشرًا»
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {SALAWAT_GOALS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeSalawatGoal(g)}
                className={`min-h-[32px] rounded-lg px-2 text-[11px] font-bold tabular-nums transition-colors ${
                  salawatGoal === g
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {formatArabicNumber(g)}
              </button>
            ))}
          </div>
        </div>

        {/* Formula selector */}
        <div className="flex flex-wrap gap-1.5">
          {SALAWAT_FORMULAS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormulaId(f.id)}
              className={`min-h-[34px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                formulaId === f.id
                  ? 'bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/18 dark:text-[#E9CE78]'
                  : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA] dark:hover:text-[#F3EFE6]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/28 bg-[#FAF8F5] p-3 sm:p-4 dark:bg-[#0A1412]/80">
          <p className="font-quran text-center text-base leading-[1.9] text-[#14533D] sm:text-lg dark:text-[#E9CE78]">
            {activeFormula.text}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p
                data-testid="salawat-today-count"
                className="text-2xl font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
              >
                {formatArabicNumber(salawatCount)}{' '}
                <span className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                  / {formatArabicNumber(salawatGoal)}
                </span>
              </p>
              <p className="text-[11px] text-[#14533D] tabular-nums dark:text-[#4AD295]">
                صلوات الله عليك اليوم: {formatArabicNumber(blessings.salawatDivineBlessings)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="salawat-plus-1"
                onClick={() => handleTapSalawat(1)}
                className="btn-primary min-h-[44px] min-w-[68px] rounded-xl px-4 text-sm font-bold active:scale-95"
              >
                +١
              </button>
              <button
                type="button"
                data-testid="salawat-plus-10"
                onClick={() => handleTapSalawat(10)}
                className="btn-secondary min-h-[44px] rounded-xl px-3.5 text-xs font-bold tabular-nums active:scale-95"
              >
                +١٠
              </button>
              {salawatCount > 0 && (
                <button
                  type="button"
                  aria-label="تصفير عدّاد الصلاة على النبي"
                  onClick={onSalawatReset}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5DEC9] bg-white text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
              style={{ width: `${salawatPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Khalwah, Qiyam & Khushu Quiet Timer */}
      <div className="border-t border-[#E5DEC9]/75 pt-4 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MoonStar className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                مؤقّت الخلوة وقيام الليل والخشوع
              </h3>
              <p className="text-[11px] text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                دقائق خلوتك اليوم: {formatArabicNumber(todayLog.khalwah_minutes || 0)} دقيقة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {KHALWAH_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`khalwah-preset-${m}`}
                onClick={() => handleSelectKhalwahMinutes(m)}
                className={`min-h-[34px] rounded-xl px-2.5 text-xs font-bold tabular-nums transition-colors ${
                  selectedMinutes === m
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {formatArabicNumber(m)} د
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2.5 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 text-center dark:border-white/10 dark:bg-[#0A1412]/80">
          <p className="font-quran text-base leading-relaxed text-[#14533D] dark:text-[#E9CE78]">
            {contemplation.text}
          </p>
          <p className="mt-1 text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
            {contemplation.hint}
          </p>

          <p
            data-testid="khalwah-clock-display"
            className="mt-2.5 text-3xl font-bold tracking-wider text-[#16221E] tabular-nums sm:text-4xl dark:text-[#F3EFE6]"
          >
            {formattedClock}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-testid="khalwah-toggle-btn"
              onClick={handleToggleKhalwahTimer}
              className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold"
            >
              {timerRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{secondsLeft === selectedMinutes * 60 ? 'بدء الخلوة الهادئة' : 'متابعة الخلوة'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              data-testid="khalwah-reset-btn"
              onClick={() => handleSelectKhalwahMinutes(selectedMinutes)}
              className="btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة</span>
            </button>
          </div>

          {khalwahCompleteNote && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#2E9E6B]/12 px-3 py-2 text-xs font-semibold text-[#14533D] dark:text-[#4AD295]"
            >
              {khalwahCompleteNote}
            </p>
          )}
        </div>
      </div>

      {/* 3. Birr al-Walidayn, Sadaqah & Silat al-Rahim Tracker */}
      <div className="border-t border-[#E5DEC9]/75 pt-5 dark:border-white/10">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            <Heart className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
            <span>برّ الوالدين وصلة الرحم والإحسان</span>
          </h3>
          <span
            data-testid="birr-kin-count"
            className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
          >
            {formatArabicNumber(birrDoneCount)} / ٥
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {BIRR_KIN_ITEMS.map((item) => {
            const done = Boolean(todayLog.birr_done?.[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`birr-toggle-${item.key}`}
                aria-pressed={done}
                onClick={() => onToggleBirrKin(item.key)}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-right text-xs font-semibold transition-colors ${
                  done
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#DCE4E0]'
                }`}
              >
                <span>{item.label}</span>
                {done && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Authentic Prophetic Blessings Summary */}
      <div className="border-t border-[#E5DEC9]/75 pt-4 dark:border-white/10">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>بركة ذكرك وتلاوتك اليوم (بحسب الأحاديث الصحيحة)</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">إجمالي الأذكار</p>
            <p
              data-testid="blessings-total-dhikr"
              className="mt-1 text-base font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
            >
              {formatArabicNumber(blessings.totalDhikrCountToday)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">حسنات تلاوة تقريبية</p>
            <p className="mt-1 text-base font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              {formatArabicNumber(blessings.estimatedQuranHasanat)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70">
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">صلوات الله عليك</p>
            <p className="mt-1 text-base font-bold text-[#14533D] tabular-nums dark:text-[#4AD295]">
              {formatArabicNumber(blessings.salawatDivineBlessings)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
          تقدير تحفيزي مستند إلى «الحرف بحسنة والحسنة بعشر أمثالها» و«من صلى عليّ واحدة صلى الله عليه بها عشرًا»، والأجر الفعلي والقبول والمضاعفة بيد الله وحده.
        </p>
      </div>
    </section>
  );
};
