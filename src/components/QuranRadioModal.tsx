import React, { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  Radio,
  Square,
  Timer,
  WifiOff,
  X,
} from 'lucide-react';
import {
  QURAN_RADIO_STATIONS,
  type QuranRadioStation,
} from '../data/athkariEnhancementsData';
import { formatArabicNumber } from '../utils/wirdLogic';

export type RadioSleepTimerMinutes = 0 | 15 | 30 | 60;

interface QuranRadioModalProps {
  open: boolean;
  onClose: () => void;
  activeStation: QuranRadioStation | null;
  isPlaying: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  isOnline: boolean;
  sleepTimerMin: RadioSleepTimerMinutes;
  sleepRemainingSec: number | null;
  onSelectStation: (station: QuranRadioStation) => void;
  onTogglePlay: () => void;
  onStop: () => void;
  onChangeSleepTimer: (minutes: RadioSleepTimerMinutes) => void;
}

const SLEEP_OPTIONS: Array<{ value: RadioSleepTimerMinutes; label: string }> = [
  { value: 0, label: 'بلا مؤقّت' },
  { value: 15, label: '١٥ د' },
  { value: 30, label: '٣٠ د' },
  { value: 60, label: '٦٠ د' },
];

const CATEGORY_TABS: Array<{
  key: 'all' | QuranRadioStation['category'];
  label: string;
}> = [
  { key: 'all', label: 'الكل' },
  { key: 'cairo', label: 'القاهرة' },
  { key: 'reciter', label: 'كبار القرّاء' },
  { key: 'calm', label: 'سكينة ورقية' },
];

function formatCountdownAr(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${formatArabicNumber(mins)}:${String(secs).padStart(2, '0').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])}`;
}

export const QuranRadioModal: React.FC<QuranRadioModalProps> = ({
  open,
  onClose,
  activeStation,
  isPlaying,
  isLoading,
  errorMessage,
  isOnline,
  sleepTimerMin,
  sleepRemainingSec,
  onSelectStation,
  onTogglePlay,
  onStop,
  onChangeSleepTimer,
}) => {
  const [category, setCategory] = useState<'all' | QuranRadioStation['category']>('all');

  const filteredStations = useMemo(() => {
    if (category === 'all') return QURAN_RADIO_STATIONS;
    return QURAN_RADIO_STATIONS.filter((s) => s.category === category);
  }, [category]);

  // قفل تمرير الصفحة الخلفية أثناء فتح النافذة (إصلاح تمرير الخلفية على الهاتف)
  useEffect(() => {
    if (!open) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إذاعة القرآن الكريم المباشرة"
      data-testid="quran-radio-modal"
      className="app-modal-overlay fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="sanctuary-card app-modal-sheet flex w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#0F1F1C] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E6DEC8] px-4 py-3.5 dark:border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <Radio className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                إذاعة القرآن الكريم المباشرة
              </h2>
              <p className="truncate text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                بث متواصل ٢٤ ساعة يستمر أثناء تصفح «وِرد»
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الإذاعة"
            data-testid="quran-radio-close-btn"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] transition hover:text-[#15241F] dark:border-white/10 dark:bg-[#11231F] dark:text-[#98ACA5] dark:hover:text-[#F4EFE4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
          {!isOnline && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              <WifiOff className="h-4 w-4 shrink-0" />
              <span>
                البث المباشر يحتاج اتصالًا بالإنترنت — باقي أقسام المصحف والأذكار تعمل بدون إنترنت كالمعتاد.
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-200">
              {errorMessage}
            </div>
          )}

          {/* Now Playing Deck */}
          {activeStation && (
            <div className="rounded-2xl border border-[#14533D]/30 bg-[#14533D]/8 p-3 dark:border-[#D4AF37]/30 dark:bg-[#14533D]/25">
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPlaying
                          ? 'animate-pulse bg-emerald-500'
                          : isLoading
                            ? 'animate-pulse bg-amber-400'
                            : 'bg-[#98ACA5]'
                      }`}
                    />
                    <span className="text-[11px] font-semibold text-[#14533D] dark:text-[#E9CE78]">
                      {isLoading
                        ? 'جارٍ الاتصال بالبث...'
                        : isPlaying
                          ? 'يُبث الآن مباشرة'
                          : 'متوقف مؤقتًا'}
                    </span>
                    {sleepRemainingSec !== null && sleepRemainingSec > 0 && (
                      <span className="text-[11px] font-semibold text-[#9A7418] dark:text-[#E9CE78]">
                        · إيقاف بعد {formatCountdownAr(sleepRemainingSec)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {activeStation.name}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل البث'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#14533D] text-white shadow-sm transition hover:bg-[#104231] dark:bg-[#D4AF37] dark:text-[#0A1412] dark:hover:bg-[#E5C66F]"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onStop}
                    aria-label="إيقاف الإذاعة نهائيًا"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6DEC8] bg-white text-[#586A63] transition hover:text-rose-600 dark:border-white/10 dark:bg-[#0F1F1C] dark:text-[#98ACA5]"
                  >
                    <Square className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sleep Timer */}
          <div className="rounded-2xl border border-[#E6DEC8] bg-[#FAF8F5] p-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15241F] dark:text-[#F4EFE4]">
                <Timer className="h-3.5 w-3.5 text-[#14533D] dark:text-[#E9CE78]" />
                مؤقّت الإيقاف التلقائي (للنوم)
              </span>
              {sleepRemainingSec !== null && sleepRemainingSec > 0 && (
                <span className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                  متبقي {formatCountdownAr(sleepRemainingSec)}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {SLEEP_OPTIONS.map((opt) => {
                const active = sleepTimerMin === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeSleepTimer(opt.value)}
                    className={`min-h-[34px] rounded-xl px-2 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#14533D] text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border border-[#E6DEC8] bg-white text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#11231F] dark:text-[#98ACA5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter */}
          <div className="grid grid-cols-4 gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={`min-h-[34px] rounded-xl px-2 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#14533D]/12 text-[#14533D] ring-1 ring-[#14533D]/35 dark:bg-[#D4AF37]/18 dark:text-[#E9CE78] dark:ring-[#D4AF37]/40'
                      : 'border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#98ACA5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Stations List */}
          <div className="space-y-2">
            {filteredStations.map((station) => {
              const selected = activeStation?.id === station.id;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => onSelectStation(station)}
                  data-testid={`quran-radio-station-${station.id}`}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-right transition ${
                    selected
                      ? 'border-[#14533D]/50 bg-[#14533D]/8 dark:border-[#D4AF37]/45 dark:bg-[#D4AF37]/10'
                      : 'border-[#E6DEC8] bg-[#FAF8F5] hover:border-[#14533D]/35 dark:border-white/10 dark:bg-[#0A1412]/70 dark:hover:border-[#D4AF37]/30'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      {station.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                      {station.subtitle}
                    </p>
                  </div>
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                      selected
                        ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border border-[#E6DEC8] bg-white text-[#14533D] dark:border-white/10 dark:bg-[#11231F] dark:text-[#E9CE78]'
                    }`}
                  >
                    {selected && isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : selected && isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuranRadioMiniBarProps {
  station: QuranRadioStation | null;
  isPlaying: boolean;
  isLoading: boolean;
  sleepRemainingSec: number | null;
  onOpenModal: () => void;
  onTogglePlay: () => void;
  onStop: () => void;
}

export const QuranRadioMiniBar: React.FC<QuranRadioMiniBarProps> = ({
  station,
  isPlaying,
  isLoading,
  sleepRemainingSec,
  onOpenModal,
  onTogglePlay,
  onStop,
}) => {
  if (!station) return null;

  return (
    <div
      data-testid="quran-radio-mini-bar"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] inset-x-3 z-[45] mx-auto max-w-md lg:bottom-5 lg:inset-x-auto lg:left-5 lg:w-80"
    >
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#14533D]/35 bg-white/95 px-3 py-2 shadow-xl backdrop-blur-xl dark:border-[#D4AF37]/35 dark:bg-[#0F1F1C]/95">
        <button
          type="button"
          onClick={onOpenModal}
          className="flex min-w-0 flex-1 items-center gap-2 text-right"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
            <Radio className={`h-4 w-4 ${isPlaying ? 'animate-pulse' : ''}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
              {station.name}
            </p>
            <p className="truncate text-[10px] text-[#586A63] dark:text-[#98ACA5]">
              {isLoading
                ? 'جارٍ الاتصال...'
                : isPlaying
                  ? sleepRemainingSec && sleepRemainingSec > 0
                    ? `مباشر · متبقي ${formatCountdownAr(sleepRemainingSec)}`
                    : 'بث مباشر للقرآن الكريم'
                  : 'متوقف مؤقتًا'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onStop}
            aria-label="إغلاق الإذاعة"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DEC8] text-[#586A63] hover:text-rose-600 dark:border-white/10 dark:text-[#98ACA5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
