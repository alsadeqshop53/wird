import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Info,
  Minus,
  MoonStar,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  formatArabicNumber,
  parseTarawihPrefs,
  parseTarawihState,
  RAMADAN_DUAS,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  TASBIH_AFTER_PRAYER_NOTE,
  TASBIH_AFTER_PRAYER_TARGET,
  TARAWIH_CUSTOM_MAX,
  TARAWIH_INFO_NOTE,
  TARAWIH_INFO_PRIMARY,
  TARAWIH_RAKAT_OPTIONS,
  toArabicDigits,
  writeRamadanJson,
  type TarawihNightRecord,
  type TarawihPrefs,
  type TarawihState,
} from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanTarawihViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

const TOTAL_TASBIH_TARGET = TASBIH_AFTER_PRAYER_TARGET * 3;

function tasbihPhaseLabel(count: number): string {
  if (count < TASBIH_AFTER_PRAYER_TARGET) return 'سبحان الله';
  if (count < TASBIH_AFTER_PRAYER_TARGET * 2) return 'الحمد لله';
  if (count < TOTAL_TASBIH_TARGET) return 'الله أكبر';
  return 'أتممتَ المئة بحمد الله';
}

export const RamadanTarawihView: React.FC<RamadanTarawihViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [prefs, setPrefs] = useState<TarawihPrefs>(() =>
    parseTarawihPrefs(readRamadanJson(RAMADAN_LS_KEYS.tarawihPrefs))
  );
  const [isCustom, setIsCustom] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [night, setNight] = useState<TarawihNightRecord>({ rakat: 0, witr: false, tasbih: 0 });

  // قراءة ليلة اليوم من التخزين (كل ليلة محفوظة على حدة)
  useEffect(() => {
    const all: TarawihState = parseTarawihState(readRamadanJson(RAMADAN_LS_KEYS.tarawih));
    setNight(all[todayKey] ?? { rakat: 0, witr: false, tasbih: 0 });
    const storedPrefs = parseTarawihPrefs(readRamadanJson(RAMADAN_LS_KEYS.tarawihPrefs));
    setPrefs(storedPrefs);
    const preset = TARAWIH_RAKAT_OPTIONS.includes(storedPrefs.rakatTarget);
    setIsCustom(!preset);
    setCustomInput(preset ? '' : String(storedPrefs.rakatTarget));
  }, [todayKey]);

  const updateNight = (patch: Partial<TarawihNightRecord>) => {
    setNight((prev) => {
      const next: TarawihNightRecord = {
        rakat: Math.max(0, Math.min(60, patch.rakat ?? prev.rakat)),
        witr: patch.witr ?? prev.witr,
        tasbih: Math.max(0, Math.min(5000, patch.tasbih ?? prev.tasbih)),
      };
      const all = parseTarawihState(readRamadanJson(RAMADAN_LS_KEYS.tarawih));
      all[todayKey] = next;
      writeRamadanJson(RAMADAN_LS_KEYS.tarawih, all);
      return next;
    });
  };

  const persistPrefs = (next: TarawihPrefs) => {
    setPrefs(next);
    writeRamadanJson(RAMADAN_LS_KEYS.tarawihPrefs, next);
  };

  const handleTargetSelect = (value: number) => {
    setIsCustom(false);
    setCustomInput('');
    persistPrefs({ rakatTarget: value });
    if (night.rakat > value) updateNight({ rakat: value });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(customInput, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > TARAWIH_CUSTOM_MAX) return;
    setIsCustom(true);
    persistPrefs({ rakatTarget: parsed });
    if (night.rakat > parsed) updateNight({ rakat: parsed });
  };

  const target = Math.max(1, prefs.rakatTarget);
  const rakatPercent = Math.min(100, Math.round((night.rakat / target) * 100));
  const qiyamVirtue = RAMADAN_DUAS.find((d) => d.id === 'qiyam_virtue');
  const tasbihPercent = Math.min(100, Math.round((night.tasbih / TOTAL_TASBIH_TARGET) * 100));
  const tonightSummary = useMemo(
    () => [
      {
        label: 'ركعات التراويح',
        value: `${formatArabicNumber(night.rakat)} / ${formatArabicNumber(target)}`,
        done: night.rakat >= target,
      },
      { label: 'الوتر', value: night.witr ? 'أتممتَه بحمد الله' : 'لم يُتمّ بعد', done: night.witr },
      {
        label: 'تسبيح ما بعد الصلاة',
        value: `${formatArabicNumber(night.tasbih)} / ${formatArabicNumber(TOTAL_TASBIH_TARGET)}`,
        done: night.tasbih >= TOTAL_TASBIH_TARGET,
      },
    ],
    [night, target]
  );

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-tarawih-view">
      {/* رأس الصفحة الداخلية */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="ramadan-back-to-portal"
          onClick={() => onNavigatePage('portal')}
          aria-label="العودة إلى بوابة رمضان"
          className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>عودة إلى بوابة رمضان</span>
        </button>
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* بطاقة الدقة الشرحية */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-tarawih-info-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-tarawih-info"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 id="ramadan-tarawih-info-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
            التراويح والقيام — بلا تحيّز
          </h1>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
          {TARAWIH_INFO_PRIMARY}
        </p>
        <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#5B6B65] dark:bg-[#0A1412]/80 dark:text-[#9EB0AA]">
          {TARAWIH_INFO_NOTE}
        </p>
        <p className="mt-2.5 border-t border-[#E5DEC9]/70 pt-2.5 dark:border-white/10">
          <span className="text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
            {qiyamVirtue?.source}
          </span>
        </p>
        <p className="font-quran mt-1 text-base leading-[1.9] text-[#14533D] dark:text-[#E9CE78]">
          {qiyamVirtue?.text}
        </p>
      </motion.section>

      {/* لوحة الليلة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-tarawih-tonight-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-tarawih-tonight"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <MoonStar className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-tarawih-tonight-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            لوحة الليلة
          </h2>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {tonightSummary.map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-3 ${
                item.done
                  ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">{item.label}</p>
                {item.done && <Check className="h-3.5 w-3.5 text-[#2E9E6B] dark:text-[#4AD295]" aria-hidden="true" />}
              </div>
              <p className="mt-1 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">{item.value}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* عدّاد الركعات المرن */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-tarawih-counter-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-tarawih-counter"
      >
        <h2 id="ramadan-tarawih-counter-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
          عدد الركعات الذي تصلّيه هذه الليلة
        </h2>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {TARAWIH_RAKAT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              data-testid={`ramadan-tarawih-target-${option}`}
              aria-pressed={!isCustom && prefs.rakatTarget === option}
              onClick={() => handleTargetSelect(option)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold tabular-nums transition-colors ${
                !isCustom && prefs.rakatTarget === option
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {formatArabicNumber(option)}
            </button>
          ))}
          <button
            type="button"
            data-testid="ramadan-tarawih-target-custom"
            aria-pressed={isCustom}
            onClick={() => {
              setIsCustom(true);
              if (!customInput) setCustomInput(String(prefs.rakatTarget));
            }}
            className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition-colors ${
              isCustom
                ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
            }`}
          >
            مخصص
          </button>
        </div>

        {isCustom && (
          <form onSubmit={handleCustomSubmit} className="mt-2 flex items-center gap-2">
            <label htmlFor="ramadan-tarawih-custom-input" className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
              عدد ركعاتك (١–{formatArabicNumber(TARAWIH_CUSTOM_MAX)}):
            </label>
            <input
              id="ramadan-tarawih-custom-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={TARAWIH_CUSTOM_MAX}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-20 min-h-[40px] rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
            <button type="submit" className="btn-primary min-h-[40px] rounded-xl px-3.5 text-xs font-bold">
              اعتماد
            </button>
          </form>
        )}

        <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 text-center dark:border-white/10 dark:bg-[#0A1412]/80">
          <p
            data-testid="ramadan-tarawih-count"
            className="font-quran text-[clamp(2.2rem,10vw,3.4rem)] font-bold leading-none text-[#14533D] tabular-nums dark:text-[#E9CE78]"
          >
            {formatArabicNumber(night.rakat)}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            من هدف {formatArabicNumber(target)} ركعة — {toArabicDigits(rakatPercent)}٪
          </p>
          <div
            className="mx-auto mt-2.5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
            role="progressbar"
            aria-valuenow={rakatPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدم ركعات التراويح"
          >
            <div
              className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
              style={{ width: `${rakatPercent}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-testid="ramadan-tarawih-plus"
              onClick={() => updateNight({ rakat: night.rakat + 1 })}
              className="btn-primary min-h-[52px] min-w-[92px] rounded-2xl px-5 text-base font-bold active:scale-95"
              aria-label="إضافة ركعة"
            >
              +١ ركعة
            </button>
            <button
              type="button"
              data-testid="ramadan-tarawih-minus"
              onClick={() => updateNight({ rakat: Math.max(0, night.rakat - 1) })}
              aria-label="إزاحة ركعة"
              className="btn-secondary inline-flex min-h-[52px] items-center rounded-2xl px-4"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="ramadan-tarawih-witr"
              aria-pressed={night.witr}
              onClick={() => updateNight({ witr: !night.witr })}
              className={`inline-flex min-h-[52px] items-center gap-1.5 rounded-2xl px-4 text-xs font-bold transition-colors ${
                night.witr
                  ? 'bg-[#2E9E6B]/12 text-[#14533D] dark:bg-[#4AD295]/12 dark:text-[#4AD295]'
                  : 'btn-secondary'
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{night.witr ? 'الوتر: أتممتَه بحمد الله' : 'أتممت الوتر'}</span>
            </button>
            <button
              type="button"
              data-testid="ramadan-tarawih-reset"
              onClick={() => updateNight({ rakat: 0, witr: false, tasbih: 0 })}
              aria-label="تصفير لوحة الليلة"
              className="flex min-h-[52px] min-w-[52px] items-center justify-center rounded-2xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.section>

      {/* تسبح ما بعد الصلاة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-tarawih-tasbih-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-tarawih-tasbih"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ramadan-tarawih-tasbih-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            تسبح ما بعد الصلاة (٣ × ٣٣)
          </h2>
          <span
            data-testid="ramadan-tarawih-tasbih-phase"
            className="rounded-full bg-[#D4AF37]/12 px-2.5 py-1 text-[10px] font-bold text-[#B0891B] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]"
          >
            {tasbihPhaseLabel(night.tasbih)}
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
          {TASBIH_AFTER_PRAYER_NOTE}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            data-testid="ramadan-tarawih-tasbih-plus"
            onClick={() => updateNight({ tasbih: night.tasbih + 1 })}
            className="btn-primary min-h-[52px] min-w-[110px] rounded-2xl px-5 text-base font-bold active:scale-95"
            aria-label="إضافة تسبيحة"
          >
            +١ تسبيحة
          </button>
          <button
            type="button"
            data-testid="ramadan-tarawih-tasbih-plus10"
            onClick={() => updateNight({ tasbih: night.tasbih + 10 })}
            className="btn-secondary min-h-[52px] rounded-2xl px-4 text-xs font-bold"
          >
            +١٠
          </button>
          <button
            type="button"
            data-testid="ramadan-tarawih-tasbih-reset"
            onClick={() => updateNight({ tasbih: 0 })}
            aria-label="تصفير التسبيح"
            className="flex min-h-[52px] min-w-[52px] items-center justify-center rounded-2xl border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
          role="progressbar"
          aria-valuenow={tasbihPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدم التسبيح"
        >
          <div
            className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-200 dark:bg-[#4AD295]"
            style={{ width: `${tasbihPercent}%` }}
          />
        </div>
      </motion.section>
    </div>
  );
};

export default RamadanTarawihView;
