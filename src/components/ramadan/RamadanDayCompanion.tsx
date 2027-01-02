import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ArrowLeft,
  HandHeart,
  Moon,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Timer,
} from 'lucide-react';
import {
  DAY_ACTION_SLOTS,
  DAY_ACTIONS,
  FASTING_ADAB,
  formatArabicNumber,
  parseDayActionsState,
  RAMADAN_DUAS,
  RAMADAN_LS_KEYS,
  readRamadanJson,
  toArabicDigits,
  writeRamadanJson,
  type DayActionSlot,
} from '../../data/ramadanData';
import type { PrayerLocationConfig } from '../../types/wird';
import { generateMonthlyImsakiyah } from '../../utils/monthlyImsakiyahLogic';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanDayCompanionProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
  /** إعدادات الموقع لمواقيت الإمساكية اليومية */
  prayerLocation?: PrayerLocationConfig;
  /** إزاحة المواقيت اليدوية بالدقائق */
  prayerOffsetMinutes?: number;
}

const SLOT_ICONS: Record<DayActionSlot, React.FC<{ className?: string }>> = {
  suhoor: Moon,
  fajr: Sunrise,
  dhuhr: Sun,
  asr: Sun,
  iftar: Sunset,
  isha: Moon,
  qiyam: Star,
};

const SLOT_ORDER: DayActionSlot[] = ['suhoor', 'fajr', 'dhuhr', 'asr', 'iftar', 'isha', 'qiyam'];

function getIftarDuaText(): string {
  return RAMADAN_DUAS.find((d) => d.id === 'iftar_dua')?.text ?? '';
}

function getNiyyahText(): string {
  return RAMADAN_DUAS.find((d) => d.id === 'suhoor_niyyah')?.text ?? '';
}

export const RamadanDayCompanion: React.FC<RamadanDayCompanionProps> = ({
  todayKey,
  deviceTimezone,
  onNavigatePage,
  onNavigateSidebarTarget,
  prayerLocation,
  prayerOffsetMinutes,
}) => {
  const reducedMotion = useReducedMotion();
  const [marks, setMarks] = useState<Record<string, boolean>>({});
  const [recentDays, setRecentDays] = useState<{ key: string; percent: number }[]>([]);

  useEffect(() => {
    const all = parseDayActionsState(readRamadanJson(RAMADAN_LS_KEYS.dayActions));
    setMarks(all[todayKey] ?? {});
    const total = DAY_ACTIONS.length;
    const others = Object.entries(all)
      .filter(([key]) => key !== todayKey)
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .slice(0, 3)
      .map(([key, value]) => ({
        key,
        percent: total > 0 ? Math.round((Object.values(value).filter(Boolean).length / total) * 100) : 0,
      }));
    setRecentDays(others);
  }, [todayKey]);

  const toggleAction = (actionId: string) => {
    setMarks((prev) => {
      const next = { ...prev, [actionId]: !prev[actionId] };
      const all = parseDayActionsState(readRamadanJson(RAMADAN_LS_KEYS.dayActions));
      all[todayKey] = next;
      writeRamadanJson(RAMADAN_LS_KEYS.dayActions, all);
      return next;
    });
  };

  const doneCount = useMemo(() => DAY_ACTIONS.filter((a) => marks[a.id]).length, [marks]);
  const totalCount = DAY_ACTIONS.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const iftarDua = getIftarDuaText();
  const niyyahText = getNiyyahText();

  // إمساكية اليوم: صف واحد من المحرك الموجود — بلا إنترنت وبموقع المستخدم نفسه
  const todayImsakiyahRow = useMemo(() => {
    if (!prayerLocation) return null;
    try {
      const rows = generateMonthlyImsakiyah(
        prayerLocation,
        new Date(),
        1,
        prayerOffsetMinutes ?? 0
      );
      return rows[0] ?? null;
    } catch {
      return null;
    }
  }, [prayerLocation, prayerOffsetMinutes, todayKey, deviceTimezone]);

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-day-companion">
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
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* إمساكية اليوم — مواقيت بلدك في بطاقة واحدة */}
      {todayImsakiyahRow && (
        <motion.section
          {...fade}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          aria-labelledby="ramadan-day-imsakiyah-heading"
          className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
          data-testid="ramadan-day-imsakiyah"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="ramadan-day-imsakiyah-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
              إمساكية اليوم
            </h2>
            <span className="rounded-full bg-[#14533D]/8 px-2.5 py-1 text-[10px] font-bold text-[#14533D] dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]">
              {todayImsakiyahRow.weekdayAr} · {todayImsakiyahRow.hijriLabel}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
              <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">الإمساك</p>
              <p data-testid="ramadan-day-imsak" className="mt-1 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                {todayImsakiyahRow.imsak12Ar}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
              <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">الفجر</p>
              <p data-testid="ramadan-day-fajr" className="mt-1 text-lg font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                {todayImsakiyahRow.fajr12Ar}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
              <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">الشروق</p>
              <p className="mt-1 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                {todayImsakiyahRow.sunrise12Ar}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]/70">
              <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">المغرب (الإفطار)</p>
              <p data-testid="ramadan-day-maghrib" className="mt-1 text-lg font-bold text-[#2E9E6B] tabular-nums dark:text-[#4AD295]">
                {todayImsakiyahRow.maghrib12Ar}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
            تُحسب لموقعك من بطاقة المواقيت نفسها — والإمساك قبل الفجر بـ ١٠ دقائق احتياطًا.
          </p>
        </motion.section>
      )}

      {/* إنجاز اليوم */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-day-progress-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-day-progress"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 id="ramadan-day-progress-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
            إنجاز اليوم
          </h1>
          <span
            data-testid="ramadan-day-progress-count"
            className="text-sm font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
          >
            {formatArabicNumber(doneCount)} / {formatArabicNumber(totalCount)}
          </span>
        </div>
        <div
          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="نسبة إنجاز أعمال اليوم"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-300 dark:from-[#D4AF37] dark:to-[#E5C66F]"
            style={{ width: `${percent}%` }}
          />
        </div>
        {recentDays.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">أيام سابقة:</span>
            {recentDays.map((day) => (
              <span
                key={day.key}
                className="rounded-full border border-[#E5DEC9] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-bold text-[#5B6B65] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]"
              >
                {day.key.slice(5)} · {toArabicDigits(day.percent)}٪
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
          كل يوم يُحفَظ على حدة على جهازك — المنطقة الزمنية للجهاز: {deviceTimezone}
        </p>
      </motion.section>

      {/* قائمة الأعمال حسب المواقيت */}
      <div className="space-y-3">
        {SLOT_ORDER.map((slot) => {
          const actions = DAY_ACTIONS.filter((a) => a.slot === slot);
          if (actions.length === 0) return null;
          const SlotIcon = SLOT_ICONS[slot];
          const slotDone = actions.filter((a) => marks[a.id]).length;
          return (
            <motion.section
              key={slot}
              {...fade}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              aria-label={`أعمال ${DAY_ACTION_SLOTS[slot]}`}
              className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-4"
              data-testid={`ramadan-day-slot-${slot}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="icon-tile shrink-0">
                    <SlotIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                    {DAY_ACTION_SLOTS[slot]}
                  </h2>
                </div>
                <span className="text-[11px] font-bold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                  {formatArabicNumber(slotDone)} / {formatArabicNumber(actions.length)}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {actions.map((action) => {
                  const done = Boolean(marks[action.id]);
                  return (
                    <button
                      key={action.id}
                      type="button"
                      data-testid={`ramadan-day-toggle-${action.id}`}
                      aria-pressed={done}
                      onClick={() => toggleAction(action.id)}
                      className={`flex min-h-[48px] flex-col justify-center rounded-2xl border px-3.5 py-2 text-right transition-colors ${
                        done
                          ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            done
                              ? 'text-[#14533D] dark:text-[#4AD295]'
                              : 'text-[#16221E] dark:text-[#DCE4E0]'
                          }`}
                        >
                          {action.title}
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            done
                              ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white dark:bg-[#4AD295] dark:text-[#081512]'
                              : 'border-[#C9BFA6] bg-white dark:border-white/20 dark:bg-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          {done && <Check className="h-3 w-3" />}
                        </span>
                      </span>
                      {action.hint && (
                        <span className="mt-0.5 text-[10px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                          {action.hint}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>

      {/* بطاقة السحور: النية */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-suhoor-card-heading"
        className="sanctuary-card rounded-2xl border border-[#D4AF37]/35 p-4 sm:rounded-3xl"
        data-testid="ramadan-suhoor-card"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Moon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-suhoor-card-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            نية الصيام عند السحور
          </h2>
        </div>
        <p className="font-quran mt-2.5 text-base leading-[1.95] text-[#14533D] dark:text-[#E9CE78]">
          {niyyahText}
        </p>
        <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-[11px] leading-relaxed text-[#5B6B65] dark:bg-[#0A1412]/80 dark:text-[#98ACA5]">
          {RAMADAN_DUAS.find((d) => d.id === 'suhoor_niyyah')?.note}
        </p>
        <p className="mt-2 text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
          {RAMADAN_DUAS.find((d) => d.id === 'suhoor_niyyah')?.source}
        </p>
      </motion.section>

      {/* بطاقة الإفطار: الدعاء + تعجيل الفطر + إحالة إلى المواقيت */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-iftar-card-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-iftar-dua-card"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <Sunset className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-iftar-card-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            دعاء الإفطار عند الفطر
          </h2>
        </div>
        <p className="font-quran mt-2.5 text-center text-lg leading-[2] text-[#14533D] dark:text-[#E9CE78]">
          {iftarDua}
        </p>
        <p className="mt-2 text-center text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
          رواه أبو داود
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-3 dark:border-white/10 dark:bg-[#0A1412]/80">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">وقت الإفطار عند المغرب</p>
              <p className="text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
                المواقيت الحية لبلدك في بطاقة المواقيت
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="ramadan-day-open-essentials"
            onClick={() => onNavigateSidebarTarget?.('today-essentials')}
            className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
          >
            <span>فتح المواقيت</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </motion.section>

      {/* آداب الصيام — من النصوص الموثقة فقط */}
      <motion.section
        {...fade}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        aria-labelledby="ramadan-fasting-adab-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-fasting-adab"
      >
        <div className="flex items-center gap-2.5">
          <span className="icon-tile shrink-0">
            <HandHeart className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="ramadan-fasting-adab-heading" className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
            آداب الصيام
          </h2>
        </div>
        <ul className="mt-3 space-y-2.5">
          {FASTING_ADAB.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80"
            >
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#E9CE78]" aria-hidden="true" />
                <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">{item.title}</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
                {item.body}
              </p>
              <p className="mt-1.5 text-[10px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
                {item.source}
              </p>
            </li>
          ))}
        </ul>
      </motion.section>
    </div>
  );
};

export default RamadanDayCompanion;
