import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Gem,
  Search,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PARADISE_TREASURES,
  REVIVED_PROPHETIC_SUNNAHS,
  SITUATIONAL_TAG_LABELS,
  type SituationalTag,
} from '../data/athkariEnhancementsData';
import type { ParadiseTreasureKey, TasbihTone } from '../types/wird';
import {
  computeParadiseTreasuresSummary,
  filterSituationalAdhkar,
  getDailyRevivedSunnah,
} from '../utils/athkariEnhancementsLogic';
import {
  speakArabicPhrase,
  stopArabicSpeech,
} from '../utils/beginnerAudioHelper';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { playTasbihSound } from '../utils/tasbihAudio';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface SituationalAndTreasuresPanelProps {
  todayCairo: string;
  paradiseTreasures?: Partial<Record<ParadiseTreasureKey, number>>;
  revivedSunnahDone?: string[];
  onIncrementTreasure: (key: ParadiseTreasureKey) => void;
  onToggleRevivedSunnah: (sunnahId: string) => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  tasbihTone: TasbihTone;
}

const TAG_ORDER: SituationalTag[] = [
  'all',
  'home_travel',
  'weather',
  'distress',
  'health',
  'social',
];

export const SituationalAndTreasuresPanel: React.FC<
  SituationalAndTreasuresPanelProps
> = ({
  todayCairo,
  paradiseTreasures,
  revivedSunnahDone = [],
  onIncrementTreasure,
  onToggleRevivedSunnah,
  hapticsEnabled,
  soundEnabled,
  tasbihTone,
}) => {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<SituationalTag>('all');
  const [showAllSunnahs, setShowAllSunnahs] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const summary = useMemo(
    () => computeParadiseTreasuresSummary(paradiseTreasures),
    [paradiseTreasures]
  );

  const dailySunnah = useMemo(
    () => getDailyRevivedSunnah(todayCairo),
    [todayCairo]
  );

  const filteredSituations = useMemo(
    () => filterSituationalAdhkar(query, activeTag),
    [query, activeTag]
  );

  const handleTreasureTap = (key: ParadiseTreasureKey, tapsPerReward: number) => {
    const currentTaps = summary.byKey[key]?.taps ?? 0;
    const isMilestone = (currentTaps + 1) % Math.max(tapsPerReward, 10) === 0;
    onIncrementTreasure(key);
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(isMilestone ? [18, 25, 22] : 10);
    }
    if (soundEnabled) {
      playTasbihSound(isMilestone, tasbihTone);
    }
  };

  const handleCopy = async (id: string, title: string, text: string, source: string) => {
    try {
      await navigator.clipboard.writeText(
        formatDuaOrDhikrForShare({ title, text, sourceOrVirtue: source })
      );
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSpeakToggle = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    speakArabicPhrase(text, 0.85, {
      onEnd: () => setSpeakingId((prev) => (prev === id ? null : prev)),
      onUnavailable: () => setSpeakingId((prev) => (prev === id ? null : prev)),
    });
  };

  const isDailySunnahDone = revivedSunnahDone.includes(dailySunnah.id);

  return (
    <div className="space-y-4" data-testid="situational-treasures-panel">
      {/* 1. Paradise Treasures Interactive Grid */}
      <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <Trees className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                غِراس الجنة وكنوز الأجر اليومية
              </h3>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                اضغط على أي بطاقة لترديد الذكر واحتساب غرسك اليوم
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-2.5 py-1 text-xs font-bold text-[#9A7418] dark:text-[#E9CE78]">
            <Gem className="h-3.5 w-3.5 shrink-0" />
            <span data-testid="paradise-total-rewards">
              {formatArabicNumber(summary.totalRewardsEarned)} كنزاً وغرساً اليوم
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PARADISE_TREASURES.map((item) => {
            const stat = summary.byKey[item.key];
            const progressPct =
              item.tapsPerReward > 1
                ? Math.round(
                    ((stat.taps % item.tapsPerReward) / item.tapsPerReward) * 100
                  )
                : stat.taps > 0
                  ? 100
                  : 0;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleTreasureTap(item.key, item.tapsPerReward)}
                data-testid={`paradise-treasure-${item.key}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FAF8F5] p-3 text-right transition hover:border-[#14533D]/45 active:scale-[0.985] dark:border-white/10 dark:bg-[#0A1412]/70 dark:hover:border-[#D4AF37]/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                      {item.title}
                    </span>
                    <p
                      className="font-quran mt-1 text-sm sm:text-[15px] leading-relaxed font-semibold text-[#15241F] dark:text-[#F4EFE4]"
                      dir="rtl"
                    >
                      {item.dhikrText}
                    </p>
                  </div>

                  <span
                    data-testid={`paradise-count-${item.key}`}
                    className="inline-flex min-h-[34px] min-w-[44px] shrink-0 flex-col items-center justify-center rounded-xl bg-[#14533D] px-2 py-1 text-xs font-extrabold text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]"
                  >
                    <span>{formatArabicNumber(stat.rewardsEarned)}</span>
                    <span className="text-[9px] font-medium opacity-90">
                      {item.unitPluralAr}
                    </span>
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5">
                  {item.tapsPerReward > 1 && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        <span>
                          قراءة {formatArabicNumber(stat.taps % item.tapsPerReward)} من{' '}
                          {formatArabicNumber(item.tapsPerReward)} للقصر التالي
                        </span>
                        <span>إجمالي: {formatArabicNumber(stat.taps)}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#D4AF37] transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {item.virtue}{' '}
                    <span className="font-semibold text-[#9A7418] dark:text-[#E9CE78]">
                      ({item.source})
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Daily Revived Prophetic Sunnah */}
      <section className="sanctuary-card rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-l from-[#D4AF37]/10 via-white to-[#14533D]/5 p-3.5 sm:rounded-3xl sm:p-4 dark:from-[#D4AF37]/10 dark:via-[#0F1F1C] dark:to-[#14533D]/20">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/18 text-[#9A7418] dark:text-[#E9CE78]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-[#9A7418] dark:text-[#E9CE78]">
                سُنّة مهجورة تُحييها اليوم ({formatArabicNumber(revivedSunnahDone.length)} /{' '}
                {formatArabicNumber(REVIVED_PROPHETIC_SUNNAHS.length)})
              </span>
              <h3 className="mt-0.5 text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                {dailySunnah.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleRevivedSunnah(dailySunnah.id)}
            data-testid="daily-sunnah-toggle-btn"
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              isDailySunnahDone
                ? 'bg-[#14533D] text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'border border-[#14533D]/35 bg-[#14533D]/10 text-[#14533D] hover:bg-[#14533D]/18 dark:border-[#D4AF37]/35 dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isDailySunnahDone ? 'أحييتها اليوم' : 'طبّقتها اليوم'}</span>
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
          {dailySunnah.action}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
          {dailySunnah.evidence}{' '}
          <span className="font-semibold text-[#9A7418] dark:text-[#E9CE78]">
            ({dailySunnah.source})
          </span>
        </p>

        <button
          type="button"
          onClick={() => setShowAllSunnahs((v) => !v)}
          className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#14533D] hover:underline dark:text-[#E9CE78]"
        >
          <span>
            {showAllSunnahs
              ? 'إخفاء قائمة السنن'
              : `استعراض كل السنن المهجورة (${formatArabicNumber(REVIVED_PROPHETIC_SUNNAHS.length)})`}
          </span>
          {showAllSunnahs ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {showAllSunnahs && (
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REVIVED_PROPHETIC_SUNNAHS.map((s) => {
              const done = revivedSunnahDone.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onToggleRevivedSunnah(s.id)}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-right transition ${
                    done
                      ? 'border-[#14533D]/45 bg-[#14533D]/10 dark:border-[#D4AF37]/45 dark:bg-[#D4AF37]/12'
                      : 'border-[#E6DEC8] bg-white hover:border-[#14533D]/35 dark:border-white/10 dark:bg-[#0A1412]/70'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      done
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border-[#C5BC9E] dark:border-white/25'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                      {s.action}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Situational Adhkar (20 real-life situations) */}
      <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
              أذكار المواقف اليومية الفورية
            </h3>
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              حصن المسلم في الخروج والسفر والمطر والكرب والألم والمناسبات
            </p>
          </div>
          <span className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
            {formatArabicNumber(filteredSituations.length)} موقفاً
          </span>
        </div>

        {/* Search + Tag Filter */}
        <div className="mt-3 space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موقف... مثل: مطر، سفر، غضب، ألم، سوق، كابوس"
              data-testid="situational-search-input"
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF8F5] py-2 pr-9 pl-3 text-xs text-[#15241F] placeholder:text-[#586A63] focus:border-[#14533D]/60 focus:outline-none dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#F4EFE4] dark:placeholder:text-[#98ACA5]"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {TAG_ORDER.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-[#14533D] text-white shadow-sm dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412]/70 dark:text-[#98ACA5]'
                  }`}
                >
                  {SITUATIONAL_TAG_LABELS[tag]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards */}
        {filteredSituations.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#E6DEC8] p-4 text-center text-xs text-[#586A63] dark:border-white/15 dark:text-[#98ACA5]">
            لم يُعثر على موقف مطابق لبحثك — جرّب كلمة أخرى مثل «مطر» أو «كرب».
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredSituations.map((item) => {
              const isSpeaking = speakingId === item.id;
              const isCopied = copiedId === item.id;
              const shareText = formatDuaOrDhikrForShare({
                title: item.title,
                text: item.text,
                sourceOrVirtue: item.source,
              });

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-[#14533D] dark:text-[#E9CE78]">
                          {item.occasion}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-[#586A63] dark:bg-white/8 dark:text-[#98ACA5]">
                        {SITUATIONAL_TAG_LABELS[item.tag]}
                      </span>
                    </div>

                    <p
                      className="font-quran mt-2.5 whitespace-pre-line text-sm sm:text-[15px] leading-loose text-[#15241F] dark:text-[#F4EFE4]"
                      dir="rtl"
                    >
                      {item.text}
                    </p>

                    {item.tip && (
                      <p className="mt-2 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-[#7E5E12] dark:text-[#E9CE78]">
                        فائدة: {item.tip}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E6DEC8]/80 pt-2 dark:border-white/10">
                    <span className="text-[10px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      {item.source}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSpeakToggle(item.id, item.text)}
                        aria-label={isSpeaking ? 'إيقاف النطق' : 'استماع للذكر'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                          isSpeaking
                            ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                            : 'border-[#E6DEC8] bg-white text-[#15241F] hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#11231F] dark:text-[#F4EFE4]'
                        }`}
                      >
                        {isSpeaking ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(item.id, item.title, item.text, item.source)
                        }
                        aria-label="نسخ الذكر"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6DEC8] bg-white text-[#15241F] transition hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#11231F] dark:text-[#F4EFE4]"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-[#14533D] dark:text-[#4AD295]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <WhatsAppShareButton
                        text={shareText}
                        variant="icon"
                        ariaLabel={`مشاركة ${item.title} عبر واتساب`}
                        className="!h-8 !w-8"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
