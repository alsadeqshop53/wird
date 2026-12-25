import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Palette,
  RotateCcw,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  renderIslamicCardToPng,
  SHARE_CARD_THEMES,
} from '../data/cardsStudioData';
import type { ShareCardThemeId } from '../types/wird';
import {
  DAILY_1000_CARDS_POOL,
  getDailyCardForDate,
  loadDailyCardsMemory,
  pickNextUnseenOffset,
  recordDailyCardSeen,
  saveDailyCardsMemory,
  toggleDailyCardFavorite,
  type Daily1000FilterKey,
  type DailyCardsMemoryState,
} from '../utils/daily1000CardsEngine';
import { formatDailyCardForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface DailyReflectionShareCardProps {
  todayCairo: string;
  onOpenCardsStudio?: () => void;
}

const FILTER_TABS: Array<{ key: Daily1000FilterKey; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'ayah', label: 'آيات' },
  { key: 'hadith', label: 'أحاديث' },
  { key: 'dua', label: 'أدعية وأذكار' },
  { key: 'name', label: 'أسماء الله' },
  { key: 'wisdom', label: 'فوائد' },
  { key: 'favorites', label: 'المفضلة' },
];

export const DailyReflectionShareCard: React.FC<
  DailyReflectionShareCardProps
> = ({ todayCairo, onOpenCardsStudio }) => {
  const [filter, setFilter] = useState<Daily1000FilterKey>('all');
  const [offset, setOffset] = useState(0);
  const [themeId, setThemeId] = useState<ShareCardThemeId>('emerald_royal');
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [memory, setMemory] = useState<DailyCardsMemoryState>(() =>
    loadDailyCardsMemory()
  );

  // Reset manual offset cleanly when a new Cairo calendar day begins
  useEffect(() => {
    setOffset(0);
  }, [todayCairo]);

  const selection = useMemo(
    () =>
      getDailyCardForDate(todayCairo, filter, offset, memory.favoriteIds),
    [todayCairo, filter, offset, memory.favoriteIds]
  );

  const { card, dayInCycle, cycleTotal } = selection;
  const isFavorite = memory.favoriteIds.includes(card.id);
  const favoritesCount = memory.favoriteIds.length;
  const showingEmptyFavoritesFallback =
    filter === 'favorites' && favoritesCount === 0;

  // Record every viewed daily card in persistent local memory so it tracks seen progress across 1,000+ days
  useEffect(() => {
    setMemory((prev) => {
      const next = recordDailyCardSeen(prev, card.id, todayCairo);
      if (next !== prev) {
        saveDailyCardsMemory(next);
      }
      return next;
    });
  }, [card.id, todayCairo]);

  const handleFilterChange = (nextFilter: Daily1000FilterKey) => {
    setFilter(nextFilter);
    setOffset(0);
  };

  const handleToggleFavorite = () => {
    setMemory((prev) => {
      const next = toggleDailyCardFavorite(prev, card.id);
      saveDailyCardsMemory(next);
      return next;
    });
  };

  const handleNextUnseen = () => {
    const nextOffset = pickNextUnseenOffset(
      todayCairo,
      filter,
      offset,
      memory.seenIds,
      memory.favoriteIds
    );
    setOffset(nextOffset);
  };

  const formattedShareText = formatDailyCardForShare({
    kind: card.kind,
    badgeAr: card.badgeAr,
    text: card.text,
    source: card.source,
    reflection: card.reflection,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedShareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  const handleDownloadPng = () => {
    const isVerse =
      card.kind === 'ayah' && !card.text.startsWith('معنى كلمة');
    const ok = renderIslamicCardToPng({
      kicker: card.badgeAr,
      text: isVerse ? `﴿ ${card.text} ﴾` : `« ${card.text} »`,
      source: card.source,
      reflection: card.reflection,
      themeId,
      aspect: 'square',
      fileName: `wird-card-${todayCairo}-${dayInCycle}-${themeId}.png`,
    });
    if (ok) {
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 1800);
    }
  };

  const isQuranVerse =
    card.kind === 'ayah' && !card.text.startsWith('معنى كلمة');

  return (
    <section
      aria-labelledby="daily-card-heading"
      data-testid="daily-reflection-card"
      className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="icon-tile h-8 w-8 shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="daily-card-heading"
              className="text-sm font-bold text-[#16221E] dark:text-[#E9CE78]"
            >
              {offset === 0 ? 'بطاقة اليوم' : 'بطاقة متجددة'} — {card.badgeAr}
            </h2>
            <p
              data-testid="daily-card-cycle-meta"
              className="mt-0.5 text-[11px] font-medium text-[#586A63] tabular-nums dark:text-[#98ACA5]"
            >
              بطاقة {formatArabicNumber(dayInCycle)} من{' '}
              {formatArabicNumber(cycleTotal)}
              <span aria-hidden="true"> · </span>
              ذاكرة {formatArabicNumber(DAILY_1000_CARDS_POOL.length)} يوماً بلا تكرار
              <span aria-hidden="true"> · </span>
              اطّلعت على {formatArabicNumber(memory.seenIds.length)}
            </p>
          </div>
        </div>

        {/* Compact Navigation + Favorite + Unseen Shuffle */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="daily-card-favorite-btn"
            aria-label={isFavorite ? 'إزالة من مفضلة البطاقات' : 'حفظ البطاقة في المفضلة'}
            aria-pressed={isFavorite}
            onClick={handleToggleFavorite}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              isFavorite
                ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#A47916] dark:text-[#E9CE78]'
                : 'border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5] dark:hover:text-white'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            data-testid="daily-card-shuffle-btn"
            aria-label="عرض بطاقة جديدة لم تطّلع عليها بعد"
            title="بطاقة متجددة"
            onClick={handleNextUnseen}
            className="btn-secondary inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold text-[#14533D] whitespace-nowrap dark:text-[#E9CE78]"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>جديدة</span>
          </button>

          {offset !== 0 && (
            <button
              type="button"
              data-testid="daily-card-reset-today-btn"
              aria-label="العودة إلى بطاقة اليوم"
              title="العودة لبطاقة اليوم"
              onClick={() => setOffset(0)}
              className="btn-secondary flex h-8 w-8 items-center justify-center rounded-full text-[#14533D] dark:text-[#E9CE78]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            aria-label="البطاقة السابقة"
            onClick={() => setOffset((o) => o - 1)}
            className="btn-secondary flex h-8 w-8 items-center justify-center rounded-full"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="البطاقة التالية"
            onClick={() => setOffset((o) => o + 1)}
            className="btn-secondary flex h-8 w-8 items-center justify-center rounded-full"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Category Filter Strip (Scrollable on Mobile, Zero Overflow) */}
      <div
        role="tablist"
        aria-label="تصنيف البطاقات اليومية المتجددة"
        className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none]"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`daily-card-filter-${tab.key}`}
              onClick={() => handleFilterChange(tab.key)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'text-[#586A63] hover:bg-[#F3EFE6] hover:text-[#15241F] dark:text-[#98ACA5] dark:hover:bg-white/10 dark:hover:text-[#F4EFE4]'
              }`}
            >
              {tab.label}
              {tab.key === 'favorites' && favoritesCount > 0
                ? ` (${formatArabicNumber(favoritesCount)})`
                : ''}
            </button>
          );
        })}

        {onOpenCardsStudio && (
          <button
            type="button"
            data-testid="open-cards-studio-shortcut"
            onClick={onOpenCardsStudio}
            className="mr-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#14533D] hover:bg-[#14533D]/10 dark:text-[#E9CE78] dark:hover:bg-[#D4AF37]/15"
          >
            <Wand2 className="h-3 w-3" aria-hidden="true" />
            <span>الاستوديو</span>
          </button>
        )}
      </div>

      {showingEmptyFavoritesFallback && (
        <p className="mt-2 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
          لم تحفظ بطاقات في المفضلة بعد — اضغط أيقونة القلب لحفظ أي آية أو حديث تحبه.
        </p>
      )}

      {/* Main Card Body */}
      <div
        key={`${filter}-${card.id}`}
        className="animate-panel-enter mt-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#FAF7F0] px-4 py-3.5 text-center sm:px-5 sm:py-4 dark:bg-[#081311]"
      >
        <p
          data-testid="daily-card-text"
          className="font-quran text-lg leading-[1.95] text-[#16221E] sm:text-xl dark:text-[#F3EFE6]"
        >
          {isQuranVerse ? `﴿${card.text}﴾` : `«${card.text}»`}
        </p>
        <p className="mt-1.5 text-xs font-semibold text-[#124E39] dark:text-[#E5C66F]">
          {card.source}
        </p>
        <p className="mt-2.5 border-t border-[#E6DEC8]/75 pt-2.5 text-xs leading-relaxed text-[#586A63] dark:border-white/10 dark:text-[#C5D1CC]">
          {card.reflection}
        </p>
      </div>

      {/* Theme Swatches & Share Actions */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Palette
            className="h-3.5 w-3.5 text-[#586A63] dark:text-[#98ACA5]"
            aria-hidden="true"
          />
          {SHARE_CARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-label={`قالب ${t.nameAr}`}
              title={t.nameAr}
              onClick={() => setThemeId(t.id)}
              className={`h-5 w-5 rounded-full border-2 transition-transform ${
                themeId === t.id
                  ? 'scale-110 border-[#D4AF37] ring-2 ring-[#D4AF37]/30'
                  : 'border-[#E5DEC9] dark:border-white/20'
              }`}
              style={{ background: t.bgStart }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <WhatsAppShareButton
            text={formattedShareText}
            label="واتساب"
            testId="whatsapp-daily-card-btn"
          />

          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخ</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="download-daily-card-btn"
            onClick={handleDownloadPng}
            className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تم الحفظ</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>حفظ صورة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
