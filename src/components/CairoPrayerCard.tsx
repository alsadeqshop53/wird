import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  LocateFixed,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type {
  FardPrayerKey,
  PrayerLocationConfig,
  SunnahPrayerKey,
} from '../types/wird';
import {
  calculatePrayerTimesForLocation,
  getNextPrayerForLocation,
} from '../utils/cairoPrayerTimes';
import {
  DEFAULT_PRAYER_LOCATION,
  PRAYER_CITY_PRESETS,
} from '../utils/companionToolsLogic';
import { calculateSacredAndForbiddenWindows } from '../utils/dailyHubLogic';
import {
  getLiveBlessedWindowStatus,
  getLocalTimeSnapshot,
} from '../utils/monthlyImsakiyahLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { MonthlyImsakiyahModal } from './MonthlyImsakiyahModal';

interface CairoPrayerCardProps {
  prayerLocation?: PrayerLocationConfig;
  prayerTimeOffsetMinutes?: number;
  prayerAlertEnabled?: boolean;
  onUpdatePrayerLocation?: (location: PrayerLocationConfig) => void;
  onTogglePrayerAlert?: () => void;
  prayersDone?: Partial<Record<FardPrayerKey, boolean>>;
  sunnahDone?: Partial<Record<SunnahPrayerKey, boolean>>;
  onToggleFardPrayer?: (key: FardPrayerKey) => void;
  onToggleSunnahPrayer?: (key: SunnahPrayerKey) => void;
}

const FARD_PRAYERS: Array<{ key: FardPrayerKey; label: string }> = [
  { key: 'fajr', label: 'الفجر' },
  { key: 'dhuhr', label: 'الظهر' },
  { key: 'asr', label: 'العصر' },
  { key: 'maghrib', label: 'المغرب' },
  { key: 'isha', label: 'العشاء' },
];

const SUNNAH_PRAYERS: Array<{ key: SunnahPrayerKey; label: string }> = [
  { key: 'rawatib', label: 'السنن الرواتب' },
  { key: 'duha', label: 'صلاة الضحى' },
  { key: 'witr', label: 'صلاة الوتر' },
  { key: 'qiyam', label: 'قيام الليل' },
];

export const CairoPrayerCard: React.FC<CairoPrayerCardProps> = ({
  prayerLocation = DEFAULT_PRAYER_LOCATION,
  prayerTimeOffsetMinutes = 0,
  prayerAlertEnabled = false,
  onUpdatePrayerLocation,
  onTogglePrayerAlert,
  prayersDone = {},
  sunnahDone = {},
  onToggleFardPrayer,
  onToggleSunnahPrayer,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [expanded, setExpanded] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dayKey = now.toISOString().slice(0, 10);
  const schedule = useMemo(
    () =>
      calculatePrayerTimesForLocation(
        prayerLocation,
        now,
        prayerTimeOffsetMinutes
      ),
    [dayKey, prayerLocation, prayerTimeOffsetMinutes]
  );
  const nextInfo = useMemo(
    () => getNextPrayerForLocation(schedule, prayerLocation.timeZone, now),
    [schedule, prayerLocation.timeZone, now]
  );
  const sacredWindows = useMemo(
    () => calculateSacredAndForbiddenWindows(schedule),
    [schedule]
  );
  const blessedWindow = useMemo(() => {
    const snap = getLocalTimeSnapshot(prayerLocation.timeZone, now);
    return getLiveBlessedWindowStatus(schedule, snap.nowMinutes, snap.isFriday);
  }, [schedule, prayerLocation.timeZone, now]);
  const [showForbiddenTimes, setShowForbiddenTimes] = useState(false);
  const [showImsakiyah, setShowImsakiyah] = useState(false);

  const completedFardCount = FARD_PRAYERS.filter(
    (p) => Boolean(prayersDone[p.key])
  ).length;

  const shortCityLabel = prayerLocation.nameAr.split('،')[0] || prayerLocation.nameAr;

  const handleCitySelect = (cityId: string) => {
    const preset = PRAYER_CITY_PRESETS.find((c) => c.id === cityId);
    if (preset && onUpdatePrayerLocation) {
      onUpdatePrayerLocation(preset);
      setGpsStatus(null);
    }
  };

  const handleDetectGps = () => {
    if (!onUpdatePrayerLocation) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('المتصفح لا يدعم تحديد الموقع التلقائي، اختر مدينتك من القائمة.');
      return;
    }
    setDetectingGps(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const tz =
          Intl.DateTimeFormat().resolvedOptions().timeZone ||
          prayerLocation.timeZone;
        const method =
          tz === 'Africa/Cairo'
            ? 'egypt'
            : tz === 'Asia/Riyadh' || tz === 'Asia/Qatar'
              ? 'umm_al_qura'
              : tz === 'Asia/Dubai'
                ? 'gulf'
                : 'mwl';
        onUpdatePrayerLocation({
          id: 'custom-gps',
          nameAr: `موقعي الحالي (${lat.toFixed(2)}°، ${lng.toFixed(2)}°)`,
          lat,
          lng,
          timeZone: tz,
          method,
          isCustomGps: true,
        });
        setDetectingGps(false);
        setGpsStatus('تم تحديث المواقيت حسب إحداثيات موقعك الحالي بنجاح.');
      },
      () => {
        setDetectingGps(false);
        setGpsStatus('تعذّر الوصول للموقع — يمكنك اختيار أقرب مدينة من القائمة.');
      },
      { timeout: 8000, maximumAge: 600000 }
    );
  };

  return (
    <section
      aria-label={`مواقيت الصلاة ومتابعة الصلوات بتوقيت ${shortCityLabel}`}
      data-testid="cairo-prayer-card"
      className="sanctuary-card rounded-2xl px-3.5 py-2.5 sm:rounded-3xl sm:px-5 sm:py-3.5"
    >
      <button
        type="button"
        data-testid="prayer-card-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-[42px] w-full items-center justify-between gap-2.5 text-right"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#D4AF37]">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              data-testid="prayer-city-summary"
              className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
            >
              مواقيت {shortCityLabel}
              {prayerTimeOffsetMinutes !== 0
                ? ` (${prayerTimeOffsetMinutes > 0 ? '+' : '−'}${formatArabicNumber(Math.abs(prayerTimeOffsetMinutes))} د)`
                : ''}{' '}
              · القادم:{' '}
              <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                {nextInfo.nextPrayer.nameAr}
              </strong>{' '}
              ({nextInfo.nextPrayer.formatted12Ar})
            </p>
            <div
              data-testid="next-prayer-countdown"
              className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              <span>متبقي {nextInfo.formattedCountdown}</span>
              <span
                aria-hidden="true"
                className="hidden text-[#5B6B65]/60 sm:inline dark:text-[#9EB0AA]/60"
              >
                ·
              </span>
              <span className="text-xs font-medium text-[#5B6B65] dark:text-[#9EB0AA]">
                فروض اليوم {formatArabicNumber(completedFardCount)} / ٥
              </span>
            </div>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#5B6B65] dark:text-[#9EB0AA]">
          <span>{expanded ? 'إخفاء' : 'المواقيت والصلوات'}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="animate-panel-enter mt-2.5 space-y-3 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
          {/* City Selector + GPS + Gentle Alert Toggle */}
          {onUpdatePrayerLocation && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 dark:border-white/10 dark:bg-[#0A1412]">
                <MapPin
                  className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                  aria-hidden="true"
                />
                <label htmlFor="prayer-city-select" className="sr-only">
                  اختر مدينة مواقيت الصلاة
                </label>
                <select
                  id="prayer-city-select"
                  data-testid="prayer-city-select"
                  value={prayerLocation.isCustomGps ? 'custom-gps' : prayerLocation.id}
                  onChange={(e) => handleCitySelect(e.target.value)}
                  className="min-h-[40px] w-full bg-transparent text-xs font-bold text-[#16221E] focus:outline-none dark:text-[#F3EFE6]"
                >
                  {prayerLocation.isCustomGps && (
                    <option value="custom-gps" className="bg-white dark:bg-[#111F1C]">
                      {prayerLocation.nameAr}
                    </option>
                  )}
                  {PRAYER_CITY_PRESETS.map((city) => (
                    <option
                      key={city.id}
                      value={city.id}
                      className="bg-white dark:bg-[#111F1C]"
                    >
                      {city.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleDetectGps}
                disabled={detectingGps}
                aria-label="تحديد موقعي الحالي لحساب المواقيت"
                className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{detectingGps ? 'جارٍ التحديد...' : 'موقعي'}</span>
              </button>

              {onTogglePrayerAlert && (
                <button
                  type="button"
                  data-testid="prayer-alert-toggle"
                  aria-pressed={prayerAlertEnabled}
                  onClick={onTogglePrayerAlert}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    prayerAlertEnabled
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                  }`}
                >
                  {prayerAlertEnabled ? (
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{prayerAlertEnabled ? 'تنبيه الأذان مفعّل' : 'تنبيه الأذان'}</span>
                </button>
              )}
            </div>
          )}

          {gpsStatus && (
            <p className="text-xs text-[#14533D] dark:text-[#E9CE78]">
              {gpsStatus}
            </p>
          )}

          {/* 3x2 Prayer Times Grid */}
          <div className="grid grid-cols-3 gap-2">
            {schedule.prayers.map((prayer) => {
              const isNext = prayer.key === nextInfo.nextPrayer.key;
              return (
                <div
                  key={prayer.key}
                  className={`rounded-2xl px-2.5 py-2.5 text-center ${
                    isNext
                      ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'bg-[#FAF8F5] text-[#16221E] dark:bg-[#0A1412] dark:text-[#F3EFE6]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold ${
                      isNext ? 'opacity-90' : 'text-[#5B6B65] dark:text-[#9EB0AA]'
                    }`}
                  >
                    {prayer.nameAr}
                  </p>
                  <p className="mt-0.5 text-xs font-bold whitespace-nowrap tabular-nums">
                    {prayer.formatted12Ar}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Live Blessed Dua Window + Spiritual Windows + 30-Day Offline Imsakiyah */}
          <div className="space-y-2 rounded-2xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#5B6B65] tabular-nums dark:bg-[#0A1412]/80 dark:text-[#9EB0AA]">
            {/* Live Blessed Window Banner */}
            <div
              data-testid="live-blessed-window-banner"
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                blessedWindow.isBlessedNow
                  ? 'border-[#D4AF37]/45 bg-[#D4AF37]/12 text-[#15241F] dark:text-[#F4EFE4]'
                  : 'border-[#E5DEC9]/80 bg-white/70 text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#C5D1CC]'
              }`}
            >
              <div className="flex min-w-0 items-start gap-2">
                <Sparkles
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    blessedWindow.isBlessedNow
                      ? 'text-[#B6881E] dark:text-[#E9CE78]'
                      : 'text-[#14533D] dark:text-[#98ACA5]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {blessedWindow.titleAr}
                  </p>
                  <p className="text-[11px] leading-snug opacity-90">
                    {blessedWindow.detailAr}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="open-monthly-imsakiyah-btn"
                onClick={() => setShowImsakiyah(true)}
                className="btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-[#14533D] whitespace-nowrap dark:text-[#E9CE78]"
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إمساكية ٣٠ يوماً</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                الضحى:{' '}
                <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                  {sacredWindows.duhaStart12Ar}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                منتصف الليل:{' '}
                <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                  {sacredWindows.islamicMidnight12Ar}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                الثلث الأخير:{' '}
                <strong className="text-[#14533D] dark:text-[#E9CE78]">
                  {sacredWindows.lastThirdStart12Ar}
                </strong>
              </span>
            </div>

            <div className="border-t border-[#E5DEC9]/70 pt-2 dark:border-white/10">
              <button
                type="button"
                aria-expanded={showForbiddenTimes}
                onClick={() => setShowForbiddenTimes((v) => !v)}
                className="flex w-full items-center justify-between text-[11px] font-semibold text-[#14533D] dark:text-[#E9CE78]"
              >
                <span>أوقات النهي عن صلاة النافلة المطلقة</span>
                <span>{showForbiddenTimes ? 'إخفاء' : 'عرض الأوقات الثلاثة'}</span>
              </button>
              {showForbiddenTimes && (
                <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#C5D1CC]">
                  <li>• بعد الفجر: {sacredWindows.forbiddenAfterFajr}</li>
                  <li>• قبل الظهر (الاستواء): {sacredWindows.forbiddenBeforeDhuhr}</li>
                  <li>• بعد العصر: {sacredWindows.forbiddenAfterAsr}</li>
                </ul>
              )}
            </div>
          </div>

          {/* Interactive 5 Fard Prayers Tracker */}
          {onToggleFardPrayer && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  متابعة الصلوات الخمس اليوم
                </span>
                <span
                  data-testid="fard-prayers-count"
                  className="font-semibold text-[#14533D] tabular-nums dark:text-[#D4AF37]"
                >
                  {formatArabicNumber(completedFardCount)} / ٥ فروض
                </span>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {FARD_PRAYERS.map((prayer) => {
                  const done = Boolean(prayersDone[prayer.key]);
                  return (
                    <button
                      key={prayer.key}
                      type="button"
                      data-testid={`fard-toggle-${prayer.key}`}
                      aria-pressed={done}
                      onClick={() => onToggleFardPrayer(prayer.key)}
                      className={`flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-xl border text-[11px] font-semibold transition-colors ${
                        done
                          ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                      }`}
                    >
                      <span>{prayer.label}</span>
                      {done && <Check className="h-3 w-3" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Daily Sunnah Prayers */}
          {onToggleSunnahPrayer && (
            <div>
              <p className="text-xs font-bold text-[#5B6B65] dark:text-[#9EB0AA]">
                النوافل والسنن اليومية
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {SUNNAH_PRAYERS.map((item) => {
                  const done = Boolean(sunnahDone[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={`sunnah-toggle-${item.key}`}
                      aria-pressed={done}
                      onClick={() => onToggleSunnahPrayer(item.key)}
                      className={`flex min-h-[40px] items-center justify-between rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        done
                          ? 'border-[#D4AF37]/45 bg-[#D4AF37]/12 text-[#14533D] dark:text-[#E9CE78]'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <MonthlyImsakiyahModal
        isOpen={showImsakiyah}
        onClose={() => setShowImsakiyah(false)}
        location={prayerLocation}
        offsetMinutes={prayerTimeOffsetMinutes}
      />
    </section>
  );
};
