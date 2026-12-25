import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import { KHATM_QURAN_DUA } from '../data/mushafReaderReferenceData';
import type {
  FardPrayerKey,
  KhatmahProgress,
  ReadingBookmarks,
  SurahMeta,
} from '../types/wird';
import { TOTAL_MUSHAF_PAGES } from '../utils/islamicToolsLogic';
import {
  calculateSmartKhatmahPlan,
  findSurahForPage,
  KHATMAH_DURATION_PRESETS,
  KHATMAH_PRAYER_SLOTS,
} from '../utils/mushafLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface MushafKhatmahCardProps {
  khatmah: KhatmahProgress;
  todayCairo: string;
  bookmarks: ReadingBookmarks;
  bookmarkedSurahMeta: SurahMeta | null;
  onUpdateKhatmah: (patch: Partial<KhatmahProgress>) => void;
  onCompleteKhatmah: () => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export const MushafKhatmahCard: React.FC<MushafKhatmahCardProps> = ({
  khatmah,
  todayCairo,
  bookmarks,
  bookmarkedSurahMeta,
  onUpdateKhatmah,
  onCompleteKhatmah,
  onOpenSurah,
}) => {
  const [khatmDuaOpen, setKhatmDuaOpen] = useState(false);
  const [copiedKhatmDua, setCopiedKhatmDua] = useState(false);

  const khatmDuaFullText = useMemo(
    () => `${KHATM_QURAN_DUA.title}\n\n${KHATM_QURAN_DUA.paragraphs.join('\n\n')}`,
    []
  );

  const handleCopyKhatmDua = async () => {
    try {
      await navigator.clipboard.writeText(khatmDuaFullText);
      setCopiedKhatmDua(true);
      window.setTimeout(() => setCopiedKhatmDua(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const targetDays = khatmah.targetDays ?? 30;
  const plan = useMemo(
    () => calculateSmartKhatmahPlan(khatmah.currentPage, targetDays),
    [khatmah.currentPage, targetDays]
  );

  const currentPageSurah = useMemo(
    () => findSurahForPage(plan.currentPage),
    [plan.currentPage]
  );

  // Prayer checkmarks reset automatically each Cairo day
  const todayPrayerMap: Partial<Record<FardPrayerKey, boolean>> =
    khatmah.prayerWirdDate === todayCairo ? (khatmah.prayerWirdDone ?? {}) : {};

  const completedPrayersCount = KHATMAH_PRAYER_SLOTS.filter((slot) =>
    Boolean(todayPrayerMap[slot.key])
  ).length;

  const pagesStepPerPrayer = Math.max(1, Math.round(plan.pagesPerPrayer));

  const handleSelectDuration = (days: number) => {
    const safeDays = Math.max(7, Math.min(180, Math.round(days)));
    const nextPlan = calculateSmartKhatmahPlan(khatmah.currentPage, safeDays);
    onUpdateKhatmah({
      targetDays: safeDays,
      dailyGoalPages: nextPlan.dailyPages,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleAdjustPage = (delta: number) => {
    const nextPage = Math.min(
      TOTAL_MUSHAF_PAGES,
      Math.max(1, khatmah.currentPage + delta)
    );
    onUpdateKhatmah({
      currentPage: nextPage,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleTogglePrayerSlot = (key: FardPrayerKey) => {
    const wasDone = Boolean(todayPrayerMap[key]);
    const nextMap: Partial<Record<FardPrayerKey, boolean>> = {
      ...todayPrayerMap,
      [key]: !wasDone,
    };
    const pageDelta = wasDone ? -pagesStepPerPrayer : pagesStepPerPrayer;
    const nextPage = Math.min(
      TOTAL_MUSHAF_PAGES,
      Math.max(1, khatmah.currentPage + pageDelta)
    );

    onUpdateKhatmah({
      currentPage: nextPage,
      prayerWirdDate: todayCairo,
      prayerWirdDone: nextMap,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  return (
    <section
      aria-labelledby="khatmah-heading"
      data-testid="khatmah-tracker"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-8 w-8 shrink-0 sm:h-9 sm:w-9">
              <BookOpen className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="khatmah-heading"
                className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]"
              >
                خطة الختمة الذكية بعد كل صلاة
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-[#586A63] tabular-nums sm:text-xs dark:text-[#98ACA5]">
                صفحة {formatArabicNumber(plan.currentPage)} /{' '}
                {formatArabicNumber(TOTAL_MUSHAF_PAGES)} · الجزء{' '}
                {formatArabicNumber(plan.currentJuz)} · {currentPageSurah.name}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-left">
          {khatmah.completedKhatmahs > 0 && (
            <div>
              <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                ختمات
              </p>
              <p className="inline-flex items-center gap-1 text-sm font-bold text-[#124E39] tabular-nums dark:text-[#4AD295]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatArabicNumber(khatmah.completedKhatmahs)}</span>
              </p>
            </div>
          )}
          <div>
            <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
              الإنجاز
            </p>
            <p
              data-testid="khatmah-pct"
              className="text-xl font-bold text-[#124E39] tabular-nums sm:text-2xl dark:text-[#E5C66F]"
            >
              {formatArabicNumber(plan.progressPct)}٪
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#ECE5D5] dark:bg-[#081311]">
        <div
          className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-200 dark:from-[#E5C66F] dark:to-[#C9A033]"
          style={{ width: `${plan.progressPct}%` }}
        />
      </div>

      {/* Flexible Duration Presets + Custom Stepper */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="ml-1 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
            مدة الختمة:
          </span>
          {KHATMAH_DURATION_PRESETS.map((preset) => {
            const active = targetDays === preset.days;
            return (
              <button
                key={preset.days}
                type="button"
                data-testid={`khatmah-duration-${preset.days}`}
                onClick={() => handleSelectDuration(preset.days)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold tabular-nums transition-all ${
                  active
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081311]'
                    : 'btn-secondary'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Custom Days Fine-Tuning Stepper */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#E4DAC2] bg-[#F8F4EA] p-1 dark:border-white/10 dark:bg-[#0A1613]">
          <button
            type="button"
            aria-label="تقليل مدة الختمة ٥ أيام"
            disabled={targetDays <= 7}
            onClick={() => handleSelectDuration(targetDays - 5)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 disabled:opacity-35 dark:text-[#98ACA5] dark:hover:bg-white/10"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="px-2 text-xs font-bold tabular-nums text-[#15241F] dark:text-[#F4EFE4]">
            {formatArabicNumber(targetDays)} يوماً
          </span>
          <button
            type="button"
            aria-label="زيادة مدة الختمة ٥ أيام"
            disabled={targetDays >= 180}
            onClick={() => handleSelectDuration(targetDays + 5)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 disabled:opacity-35 dark:text-[#98ACA5] dark:hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Auto-Computed Daily Plan Summary */}
      <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] p-2.5 sm:p-3.5 dark:border-[#E2C675]/15 dark:bg-[#0B1815]">
        <div>
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            وِردك بعد كل صلاة
          </p>
          <p
            data-testid="khatmah-per-prayer"
            className="mt-0.5 text-sm font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
          >
            {formatArabicNumber(plan.pagesPerPrayer)} صفحات × ٥ صلوات
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            مجموع الوِرد اليومي
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
            {formatArabicNumber(plan.dailyPages)} صفحة يومياً
          </p>
        </div>
        <div>
          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            <CalendarDays className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
            <span>الإتمام المتوقع</span>
          </p>
          <p className="mt-0.5 text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
            {plan.expectedEndHijri}
          </p>
        </div>
      </div>

      {/* 5 Interactive Daily Prayer-Wird Checkmarks */}
      <div className="mt-3.5">
        <div className="mb-2 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
            وِرد الصلوات الخمس اليوم ({formatArabicNumber(completedPrayersCount)} / ٥)
          </span>
          <span className="text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
            كل صلاة تتقدم +{formatArabicNumber(pagesStepPerPrayer)} صفحة تلقائياً
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {KHATMAH_PRAYER_SLOTS.map((slot) => {
            const done = Boolean(todayPrayerMap[slot.key]);
            return (
              <button
                key={slot.key}
                type="button"
                data-testid={`khatmah-prayer-${slot.key}`}
                aria-pressed={done}
                onClick={() => handleTogglePrayerSlot(slot.key)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-2 text-center transition-all ${
                  done
                    ? 'border-[#2E9E6B] bg-[#2E9E6B]/15 text-[#124E39] dark:border-[#4AD295]/60 dark:bg-[#2E9E6B]/20 dark:text-[#6EE7A8]'
                    : 'btn-secondary'
                }`}
              >
                <span className="text-[11px] font-bold sm:text-xs">{slot.label}</span>
                <span className="text-[10px] opacity-85">
                  {done ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    `+${formatArabicNumber(pagesStepPerPrayer)} ص`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Page Fine-Controls + Resume Reading */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6DEC8]/80 pt-3.5 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={khatmah.currentPage <= 1}
            onClick={() => handleAdjustPage(-1)}
            className="btn-secondary min-h-[40px] rounded-xl px-3 text-xs font-semibold tabular-nums disabled:opacity-40"
          >
            - ١ ص
          </button>
          <button
            type="button"
            data-testid="khatmah-plus-page"
            onClick={() => handleAdjustPage(1)}
            className="btn-primary min-h-[40px] rounded-xl px-3.5 text-xs font-bold tabular-nums"
          >
            + ١ صفحة
          </button>
          <button
            type="button"
            onClick={() => handleAdjustPage(4)}
            className="btn-secondary min-h-[40px] rounded-xl px-3 text-xs font-semibold tabular-nums"
          >
            + ٤ ص
          </button>
          <button
            type="button"
            onClick={() => handleAdjustPage(20)}
            className="btn-secondary min-h-[40px] rounded-xl px-3 text-xs font-semibold tabular-nums"
          >
            + جزء
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bookmarkedSurahMeta && bookmarks.mushaf ? (
            <button
              type="button"
              onClick={() =>
                onOpenSurah(
                  bookmarkedSurahMeta.number,
                  bookmarks.mushaf!.verseIndex + 1
                )
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-bold text-[#124E39] hover:bg-[#D4AF37]/20 dark:text-[#E9CE78]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
              <span>
                متابعة: {bookmarkedSurahMeta.name} ({formatArabicNumber(bookmarks.mushaf.verseIndex + 1)})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenSurah(currentPageSurah.number)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-bold text-[#124E39] hover:bg-[#D4AF37]/20 dark:text-[#E9CE78]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
              <span>فتح سورة {currentPageSurah.name}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="toggle-khatm-dua-btn"
            aria-expanded={khatmDuaOpen}
            onClick={() => setKhatmDuaOpen((prev) => !prev)}
            className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
            <span>دعاء ختم القرآن</span>
          </button>

          {plan.currentPage >= TOTAL_MUSHAF_PAGES && (
            <button
              type="button"
              onClick={onCompleteKhatmah}
              className="min-h-[40px] rounded-xl bg-[#2E9E6B] px-4 py-1.5 text-xs font-bold text-white"
            >
              توثيق إتمام الختمة ✓
            </button>
          )}
        </div>
      </div>

      {/* Authentic Khatm al-Quran Dua Panel */}
      {khatmDuaOpen && (
        <div
          data-testid="khatm-quran-dua-panel"
          className="animate-panel-enter mt-4 space-y-3 rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 dark:border-[#E2C675]/25 dark:bg-[#0B1815]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                {KHATM_QURAN_DUA.title}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                {KHATM_QURAN_DUA.note}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  void handleCopyKhatmDua();
                }}
                className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
              >
                {copiedKhatmDua ? (
                  <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedKhatmDua ? 'تم النسخ' : 'نسخ الدعاء'}</span>
              </button>
              <WhatsAppShareButton
                variant="compact"
                label="مشاركة"
                ariaLabel="مشاركة دعاء ختم القرآن على واتساب"
                text={khatmDuaFullText}
              />
            </div>
          </div>

          <div className="space-y-2.5 font-quran text-base leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]">
            {KHATM_QURAN_DUA.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
