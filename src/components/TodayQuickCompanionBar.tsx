import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BookMarked,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Library,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ADHKAR_ITEMS } from '../data/adhkarData';
import type {
  DailyWirdLog,
  FardPrayerKey,
  KhatmahProgress,
  RawatibKey,
} from '../types/wird';
import {
  computeRawatibSummary,
  DAILY_INTENTIONS,
  RAWATIB_ITEMS,
} from '../utils/superCompanionLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface TodayQuickCompanionBarProps {
  todayCairo: string;
  todayLog: DailyWirdLog;
  khatmah: KhatmahProgress;
  isFriday: boolean;
  prayerAlertEnabled: boolean;
  compact?: boolean;
  onToggleFardPrayer: (key: FardPrayerKey) => void;
  onToggleRawatib: (key: RawatibKey) => void;
  onSelectIntention: (intentionId: string) => void;
  onTogglePrayerAlert: () => void;
  onJumpToAdhkar: () => void;
  onJumpToQuran: () => void;
  onJumpToFridayHub: () => void;
  onOpenQuickAccess: () => void;
}

const FARD_PRAYERS: Array<{ key: FardPrayerKey; label: string }> = [
  { key: 'fajr', label: 'الفجر' },
  { key: 'dhuhr', label: 'الظهر' },
  { key: 'asr', label: 'العصر' },
  { key: 'maghrib', label: 'المغرب' },
  { key: 'isha', label: 'العشاء' },
];

export const TodayQuickCompanionBar: React.FC<TodayQuickCompanionBarProps> = ({
  todayCairo,
  todayLog,
  khatmah,
  isFriday,
  prayerAlertEnabled,
  compact = false,
  onToggleFardPrayer,
  onToggleRawatib,
  onSelectIntention,
  onTogglePrayerAlert,
  onJumpToAdhkar,
  onJumpToQuran,
  onJumpToFridayHub,
  onOpenQuickAccess,
}) => {
  const [showIntentionPicker, setShowIntentionPicker] = useState(false);

  const fardDoneCount = FARD_PRAYERS.filter(
    (p) => Boolean(todayLog.prayers_done?.[p.key])
  ).length;
  const rawatibSummary = useMemo(
    () => computeRawatibSummary(todayLog.rawatib_done),
    [todayLog.rawatib_done]
  );

  const morningAdhkarDone = useMemo(() => {
    const items = ADHKAR_ITEMS.filter((i) => i.category === 'morning');
    const done = items.filter((i) => (todayLog.adhkar_counts?.[i.id] ?? 0) >= i.count).length;
    return { done, total: items.length };
  }, [todayLog.adhkar_counts]);

  const eveningAdhkarDone = useMemo(() => {
    const items = ADHKAR_ITEMS.filter((i) => i.category === 'evening');
    const done = items.filter((i) => (todayLog.adhkar_counts?.[i.id] ?? 0) >= i.count).length;
    return { done, total: items.length };
  }, [todayLog.adhkar_counts]);

  const khatmahTodayDone =
    khatmah.prayerWirdDate === todayCairo
      ? Object.values(khatmah.prayerWirdDone ?? {}).filter(Boolean).length
      : 0;

  const activeIntention =
    DAILY_INTENTIONS.find((i) => i.id === todayLog.daily_intention_id) ??
    DAILY_INTENTIONS[0];

  return (
    <section
      data-testid="today-quick-companion-bar"
      aria-label="شريط متابعة الصلوات والرواتب وتجديد النية"
      className="sanctuary-card space-y-3 rounded-3xl p-3.5 sm:p-4"
    >
      {/* Row 1: Fast 5 Fard Prayers + 12 Rawatib Tracker */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
        {/* 5 Fard Prayers */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
              الصلوات الخمس اليوم
            </p>
            <span
              data-testid="quick-fard-count"
              className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              {formatArabicNumber(fardDoneCount)} / ٥ فروض
            </span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {FARD_PRAYERS.map((p) => {
              const done = Boolean(todayLog.prayers_done?.[p.key]);
              return (
                <button
                  key={p.key}
                  type="button"
                  data-testid={`quick-fard-${p.key}`}
                  aria-pressed={done}
                  onClick={() => onToggleFardPrayer(p.key)}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-1 text-xs font-bold whitespace-nowrap transition-colors ${
                    done
                      ? 'border-[#2E9E6B] bg-[#2E9E6B]/14 text-[#14533D] dark:border-[#4AD295]/55 dark:bg-[#2E9E6B]/16 dark:text-[#57DC9F]'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#4E615A] hover:border-[#D4AF37]/55 dark:border-white/10 dark:bg-[#0A1613] dark:text-[#C5D1CC]'
                  }`}
                >
                  {done && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12 Rawatib Sunnah */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
              السنن الرواتب (بيت في الجنة)
            </p>
            <span
              data-testid="quick-rawatib-count"
              className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              {formatArabicNumber(rawatibSummary.completedRakahs)} / ١٢ ركعة
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {RAWATIB_ITEMS.map((item, idx) => {
              const done = Boolean(todayLog.rawatib_done?.[item.key]);
              const isLast = idx === RAWATIB_ITEMS.length - 1;
              return (
                <button
                  key={item.key}
                  type="button"
                  data-testid={`quick-rawatib-${item.key}`}
                  aria-pressed={done}
                  onClick={() => onToggleRawatib(item.key)}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-2 text-[11px] font-bold whitespace-nowrap transition-colors ${
                    isLast ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    done
                      ? 'border-[#D4AF37] bg-[#D4AF37]/16 text-[#14533D] dark:border-[#E5C66F]/60 dark:text-[#E9CE78]'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#4E615A] hover:border-[#D4AF37]/55 dark:border-white/10 dark:bg-[#0A1613] dark:text-[#C5D1CC]'
                  }`}
                >
                  {done && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2 & 3: Daily Intention Renewal Strip + Quick Shortcuts */}
      {!compact && (
        <>
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#FAF8F4] p-3 dark:border-[#E5C66F]/16 dark:bg-[#091512]/80">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C89E2C] dark:text-[#E5C66F]" aria-hidden="true" />
                  <span>تجديد نية اليوم: {activeIntention.title}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#16221E] dark:text-[#E6EAE8]">
                  {activeIntention.intentionPhrase}
                </p>
                <p className="font-quran mt-1 text-xs text-[#54665F] dark:text-[#A4B7B0]">
                  {activeIntention.hadithAnchor}
                </p>
              </div>
              <button
                type="button"
                data-testid="toggle-intention-picker"
                aria-expanded={showIntentionPicker}
                onClick={() => setShowIntentionPicker((v) => !v)}
                className="btn-secondary inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-bold whitespace-nowrap"
              >
                <span>تغيير النية</span>
                {showIntentionPicker ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {showIntentionPicker && (
              <div className="animate-panel-enter mt-3 grid grid-cols-1 gap-1.5 border-t border-[#E5DEC9]/70 pt-3 sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
                {DAILY_INTENTIONS.map((opt) => {
                  const selected = opt.id === activeIntention.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`intention-option-${opt.id}`}
                      onClick={() => {
                        onSelectIntention(opt.id);
                        setShowIntentionPicker(false);
                      }}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border-[#E5DEC9] bg-white text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#111F1C] dark:text-[#DCE4E0]'
                      }`}
                    >
                      <span>{opt.title}</span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Row 3: Quick Shortcuts Strip (Adhkar, Quran Wird, Friday Hub, Alert Toggle, Quick Access) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            <button
              type="button"
              onClick={onJumpToAdhkar}
              className="flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#E5DEC9] bg-white px-3 py-2 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
            >
              <Library className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  أذكار اليوم
                </p>
                <p className="truncate text-[10px] text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  صباح {formatArabicNumber(morningAdhkarDone.done)}/{formatArabicNumber(morningAdhkarDone.total)} · مساء {formatArabicNumber(eveningAdhkarDone.done)}/{formatArabicNumber(eveningAdhkarDone.total)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onJumpToQuran}
              className="flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#E5DEC9] bg-white px-3 py-2 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
            >
              <BookMarked className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  ورد القرآن
                </p>
                <p className="truncate text-[10px] text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  ص {formatArabicNumber(khatmah.currentPage)} · {formatArabicNumber(khatmahTodayDone)}/٥ صلوات
                </p>
              </div>
            </button>

            <button
              type="button"
              data-testid="quick-friday-hub-btn"
              onClick={onJumpToFridayHub}
              className={`flex min-h-[46px] items-center gap-2 rounded-2xl border px-3 py-2 text-right transition-colors ${
                isFriday
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 dark:bg-[#D4AF37]/18'
                  : 'border-[#E5DEC9] bg-white hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]'
              }`}
            >
              <Sun className="h-4 w-4 shrink-0 text-[#C9A033] dark:text-[#E9CE78]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  ركن الجمعة
                </p>
                <p className="truncate text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">
                  {isFriday ? 'اليوم جمعة — الكهف والدعاء' : 'الكهف وساعة الإجابة'}
                </p>
              </div>
            </button>

            <button
              type="button"
              data-testid="quick-prayer-alert-toggle"
              aria-pressed={prayerAlertEnabled}
              onClick={onTogglePrayerAlert}
              className={`flex min-h-[46px] items-center gap-2 rounded-2xl border px-3 py-2 text-right transition-colors ${
                prayerAlertEnabled
                  ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/10'
                  : 'border-[#E5DEC9] bg-white hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]'
              }`}
            >
              {prayerAlertEnabled ? (
                <Bell className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#4AD295]" aria-hidden="true" />
              ) : (
                <BellOff className="h-4 w-4 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  تنبيه الأذان
                </p>
                <p className="truncate text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">
                  {prayerAlertEnabled ? 'مُفعّل بهدوء' : 'اضغط للتفعيل'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenQuickAccess}
              className="col-span-2 flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#14533D]/25 bg-[#14533D]/8 px-3 py-2 text-xs font-bold text-[#14533D] transition-colors hover:bg-[#14533D]/14 sm:col-span-4 lg:col-span-1 dark:border-[#D4AF37]/30 dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">كل الأقسام السريعة</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
};
