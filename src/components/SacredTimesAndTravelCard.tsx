import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Compass,
  Footprints,
  MoonStar,
  Plane,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { CairoPrayerSchedule } from '../types/wird';
import {
  calculateSacredNightAndDayWindows,
  computeKhuffainRemaining,
  evaluateTravelQasrDistance,
  loadKhuffainTimerState,
  saveKhuffainTimerState,
  type KhuffainTimerState,
} from '../utils/signatureExpansionLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface SacredTimesAndTravelCardProps {
  prayerSchedule?: CairoPrayerSchedule | null;
  nowMinutesFromMidnight?: number;
}

const TRAVEL_DUA_TEXT =
  'الله أكبر، الله أكبر، الله أكبر ﴿سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ۝ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ﴾، اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى، اللهم هوّن علينا سفرنا هذا واطوِ عنا بُعده، اللهم أنت الصاحب في السفر والخليفة في الأهل.';

export const SacredTimesAndTravelCard: React.FC<
  SacredTimesAndTravelCardProps
> = ({ prayerSchedule, nowMinutesFromMidnight }) => {
  const [subTab, setSubTab] = useState<'night_times' | 'travel'>('night_times');
  const [distanceKm, setDistanceKm] = useState<number>(120);
  const [khuffain, setKhuffain] = useState<KhuffainTimerState>(() =>
    loadKhuffainTimerState()
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!khuffain.startedAtIso) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, [khuffain.startedAtIso]);

  const fallbackSchedule = useMemo<{
    prayers: Array<{ key: string; minutesFromMidnight: number }>;
  }>(
    () =>
      prayerSchedule ?? {
        prayers: [
          { key: 'fajr', minutesFromMidnight: 315 },
          { key: 'sunrise', minutesFromMidnight: 408 },
          { key: 'dhuhr', minutesFromMidnight: 716 },
          { key: 'asr', minutesFromMidnight: 883 },
          { key: 'maghrib', minutesFromMidnight: 1024 },
          { key: 'isha', minutesFromMidnight: 1107 },
        ],
      },
    [prayerSchedule]
  );

  const windows = useMemo(
    () => calculateSacredNightAndDayWindows(fallbackSchedule, nowMinutesFromMidnight),
    [fallbackSchedule, nowMinutesFromMidnight]
  );

  const qasrEval = useMemo(
    () => evaluateTravelQasrDistance(distanceKm),
    [distanceKm]
  );

  const khuffainStatus = useMemo(
    () => computeKhuffainRemaining(khuffain, nowMs),
    [khuffain, nowMs]
  );

  const handleStartKhuffain = (mode: 'resident' | 'traveler') => {
    const next: KhuffainTimerState = {
      mode,
      startedAtIso: new Date().toISOString(),
    };
    setKhuffain(next);
    setNowMs(Date.now());
    saveKhuffainTimerState(next);
  };

  const handleResetKhuffain = () => {
    const next: KhuffainTimerState = { mode: khuffain.mode, startedAtIso: null };
    setKhuffain(next);
    saveKhuffainTimerState(next);
  };

  return (
    <section
      data-testid="sacred-times-travel-card"
      aria-label="أثلاث الليل الشرعية وأوقات الضحى والنهي ورفيق المسافر"
      className="sanctuary-card rounded-3xl p-4 sm:p-5"
    >
      {/* Header + Subtab Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
            {subTab === 'night_times' ? (
              <MoonStar className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Plane className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
              أثلاث الليل الشرعية ورفيق المسافر
            </h3>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
              حساب فلكي دقيق بلا إنترنت للقيام والضحى وأوقات النهي وأحكام السفر والمسح
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="التبديل بين أثلاث الليل ورفيق المسافر"
          className="inline-flex rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-1 dark:border-white/10 dark:bg-[#0A1412]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'night_times'}
            data-testid="tab-sacred-night-times"
            onClick={() => setSubTab('night_times')}
            className={`min-h-[34px] rounded-xl px-3 text-xs font-bold transition ${
              subTab === 'night_times'
                ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#98ACA5]'
            }`}
          >
            أثلاث الليل والضحى
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'travel'}
            data-testid="tab-travel-companion"
            onClick={() => setSubTab('travel')}
            className={`min-h-[34px] rounded-xl px-3 text-xs font-bold transition ${
              subTab === 'travel'
                ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#98ACA5]'
            }`}
          >
            رفيق المسافر والمسح
          </button>
        </div>
      </div>

      {subTab === 'night_times' ? (
        <div className="mt-4 space-y-3.5">
          {/* Night Thirds 3-Column Visual Strip */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70">
              <p className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                نهاية الثلث الأول
              </p>
              <p className="mt-1 text-base font-extrabold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                {windows.firstThirdEndLabel}
              </p>
              <p className="mt-0.5 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
                أفضل أوقات العشاء الأولى
              </p>
            </div>

            <div className="rounded-2xl border border-[#C9A033]/35 bg-[#C9A033]/[0.07] p-3 dark:border-[#D4AF37]/25 dark:bg-[#D4AF37]/[0.08]">
              <p className="text-[11px] font-semibold text-[#8C6A14] dark:text-[#E9CE78]">
                منتصف الليل الشرعي
              </p>
              <p
                data-testid="islamic-midnight-label"
                className="mt-1 text-base font-extrabold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
              >
                {windows.islamicMidnightLabel}
              </p>
              <p className="mt-0.5 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
                آخِر وقت صلاة العشاء الاختياري
              </p>
            </div>

            <div
              className={`rounded-2xl border p-3 ${
                windows.isNowInLastThird
                  ? 'border-[#2E9E6B] bg-[#2E9E6B]/12'
                  : 'border-[#14533D]/30 bg-[#14533D]/[0.06] dark:border-[#4AD295]/25 dark:bg-[#14533D]/20'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-[11px] font-bold text-[#14533D] dark:text-[#4AD295]">
                  بداية الثلث الأخير
                </p>
                {windows.isNowInLastThird && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2E9E6B] px-2 py-0.5 text-[9px] font-bold text-white">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    الآن
                  </span>
                )}
              </div>
              <p
                data-testid="last-third-start-label"
                className="mt-1 text-base font-extrabold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
              >
                {windows.lastThirdStartLabel}
              </p>
              <p className="mt-0.5 text-[10px] text-[#5B6B65] dark:text-[#98ACA5]">
                وقت النزول الإلهي حتى الفجر ({windows.fajrLabel})
              </p>
            </div>
          </div>

          {/* Duha Window */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-[#C9A033] dark:text-[#E5C66F]" aria-hidden="true" />
              <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                وقت صلاة الضحى (الأوّابين):
              </span>
            </div>
            <span className="text-xs font-extrabold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              {windows.duhaStartLabel} — {windows.duhaEndLabel}
              {windows.isNowInDuha ? ' (مفتوح الآن)' : ''}
            </span>
          </div>

          {/* 3 Forbidden Prayer Times */}
          <div className="rounded-2xl border border-[#E5DEC9]/90 bg-white/70 p-3 dark:border-white/10 dark:bg-[#0A1412]/50">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
              <AlertTriangle className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
              <span>أوقات النهي الثلاثة عن صلاة النافلة المطلقة اليوم</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {windows.forbiddenTimes.map((ft) => (
                <div
                  key={ft.id}
                  className="rounded-xl border border-[#E5DEC9]/75 bg-[#FAF8F5] px-2.5 py-2 dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  <p className="text-[11px] font-bold text-[#16221E] dark:text-[#F3EFE6]">
                    {ft.titleAr}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#9A7418] tabular-nums dark:text-[#E5C66F]">
                    {ft.windowLabel}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#5B6B65] dark:text-[#98ACA5]">
                    {ft.noteAr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3.5">
          {/* Distance Qasr Checker */}
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="travel-distance-input"
                className="flex items-center gap-1.5 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                <Compass className="h-4 w-4 text-[#14533D] dark:text-[#E5C66F]" aria-hidden="true" />
                <span>فاحص مسافة القصر والجمع (كم):</span>
              </label>
              <input
                id="travel-distance-input"
                data-testid="travel-distance-input"
                type="number"
                min={0}
                max={20000}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value) || 0)}
                className="min-h-[36px] w-28 rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6]"
              />
            </div>

            <div
              data-testid="travel-qasr-verdict"
              className={`mt-2.5 rounded-xl px-3 py-2 text-xs ${
                qasrEval.eligibleForQasr
                  ? 'bg-[#2E9E6B]/12 text-[#124E39] dark:text-[#4AD295]'
                  : 'bg-[#C9A033]/12 text-[#7A590E] dark:text-[#E9CE78]'
              }`}
            >
              <p className="font-bold">{qasrEval.verdictTitleAr}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">
                {qasrEval.verdictDetailAr}
              </p>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-center text-[11px] sm:grid-cols-5">
              {[
                { p: 'الفجر', r: '٢ (بلا قصر)' },
                { p: 'الظهر', r: '٢ قصرًا' },
                { p: 'العصر', r: '٢ قصرًا' },
                { p: 'المغرب', r: '٣ (بلا قصر)' },
                { p: 'العشاء', r: '٢ قصرًا' },
              ].map((item) => (
                <div
                  key={item.p}
                  className="rounded-xl border border-[#E5DEC9]/80 bg-white px-2 py-1.5 dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  <p className="font-bold text-[#16221E] dark:text-[#F3EFE6]">{item.p}</p>
                  <p className="text-[10px] text-[#14533D] dark:text-[#E5C66F]">{item.r}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Khuffain / Socks Wiping 24h / 72h Countdown */}
          <div
            data-testid="khuffain-timer-box"
            className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/70"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                <Footprints className="h-4 w-4 text-[#14533D] dark:text-[#E5C66F]" aria-hidden="true" />
                <span>عدّاد مدة المسح على الخفين والجوربين</span>
              </div>
              {khuffainStatus.active && (
                <button
                  type="button"
                  onClick={handleResetKhuffain}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#5B6B65] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>إنهاء المدة</span>
                </button>
              )}
            </div>

            <p className="mt-1 text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
              تبدأ المدة من أول مسح بعد الحدث (يوم وليلة ٢٤ ساعة للمقيم، وثلاثة أيام ٧٢ ساعة للمسافر).
            </p>

            {khuffainStatus.active ? (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#14533D]/25 bg-white px-3 py-2.5 dark:border-[#D4AF37]/25 dark:bg-[#0D1C19]">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#14533D] dark:text-[#E5C66F]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                    {khuffainStatus.expired
                      ? 'انتهت مدة المسح — يلزم غسل القدمين عند الوضوء القادم'
                      : `المتبقي (${khuffain.mode === 'traveler' ? 'مسافر ٧٢ س' : 'مقيم ٢٤ س'}): ${formatArabicNumber(khuffainStatus.remainingHours)} ساعة و ${formatArabicNumber(khuffainStatus.remainingMinutes)} دقيقة`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="start-khuffain-resident-btn"
                  onClick={() => handleStartKhuffain('resident')}
                  className="btn-secondary min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  بدء مسح مقيم (٢٤ ساعة)
                </button>
                <button
                  type="button"
                  data-testid="start-khuffain-traveler-btn"
                  onClick={() => handleStartKhuffain('traveler')}
                  className="btn-primary min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold"
                >
                  بدء مسح مسافر (٧٢ ساعة)
                </button>
              </div>
            )}
          </div>

          {/* Authentic Travel Dua + WhatsApp Share */}
          <div className="rounded-2xl border border-[#14533D]/20 bg-[#14533D]/[0.04] p-3.5 dark:border-[#D4AF37]/20 dark:bg-[#D4AF37]/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                دعاء السفر الصحيح (صحيح مسلم)
              </p>
              <WhatsAppShareButton
                variant="compact"
                label="إرسال لمسافر"
                ariaLabel="مشاركة دعاء السفر عبر واتساب"
                text={formatDuaOrDhikrForShare({
                  title: 'دعاء السفر — في حفظ الله ورعايته',
                  text: TRAVEL_DUA_TEXT,
                  sourceOrVirtue: 'صحيح مسلم · أستودع الله دينك وأمانتك وخواتيم عملك',
                })}
              />
            </div>
            <p className="font-quran mt-2 text-sm leading-[1.95] text-[#16221E] dark:text-[#F3EFE6]">
              {TRAVEL_DUA_TEXT}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
