import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Palette,
  Search,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  ALL_STUDIO_CARDS,
  renderIslamicCardToPng,
  SHARE_CARD_CATEGORIES,
  SHARE_CARD_THEMES,
} from '../data/cardsStudioData';
import type {
  CardsStudioState,
  CustomShareCard,
  DailyReflectionCardItem,
  ShareCardAspect,
  ShareCardCategoryKey,
  ShareCardThemeId,
} from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface CardsStudioViewProps {
  cardsStudio: CardsStudioState;
  onUpdateCardsStudio: (next: CardsStudioState) => void;
  displayName?: string;
}

export const CardsStudioView: React.FC<CardsStudioViewProps> = ({
  cardsStudio,
  onUpdateCardsStudio,
  displayName = '',
}) => {
  const [mode, setMode] = useState<'library' | 'designer'>('library');
  const [category, setCategory] = useState<
    ShareCardCategoryKey | 'all' | 'favorites'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Shared styling options (also used in library quick PNG export)
  const [themeId, setThemeId] = useState<ShareCardThemeId>('emerald_royal');
  const [aspect, setAspect] = useState<ShareCardAspect>('square');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');

  // Designer state
  const [customKicker, setCustomKicker] = useState('بطاقة تذكير وإشراقة');
  const [customText, setCustomText] = useState(
    'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ'
  );
  const [customSource, setCustomSource] = useState('سورة الرعد — الآية ٢٨');
  const [customReflection, setCustomReflection] = useState(
    'كلما ضاق صدرك فافزع إلى ذكر الله، تجد السكينة والفرج قريبًا بإذن الله.'
  );
  const [customSignature, setCustomSignature] = useState(
    `وِرد ${displayName} — الحفظ والتيسير`
  );

  // Feedback states
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const favoriteSet = useMemo(
    () => new Set(cardsStudio.favoriteCardIds),
    [cardsStudio.favoriteCardIds]
  );

  const activeTheme = useMemo(
    () =>
      SHARE_CARD_THEMES.find((t) => t.id === themeId) ?? SHARE_CARD_THEMES[0],
    [themeId]
  );

  const filteredLibraryCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STUDIO_CARDS.filter((card) => {
      if (category === 'favorites' && !favoriteSet.has(card.id)) return false;
      if (
        category !== 'all' &&
        category !== 'favorites' &&
        card.category !== category
      ) {
        return false;
      }
      if (!q) return true;
      return (
        card.text.toLowerCase().includes(q) ||
        card.source.toLowerCase().includes(q) ||
        card.reflection.toLowerCase().includes(q)
      );
    });
  }, [category, favoriteSet, searchQuery]);

  const toggleFavorite = (cardId: string) => {
    const exists = favoriteSet.has(cardId);
    const nextFavs = exists
      ? cardsStudio.favoriteCardIds.filter((id) => id !== cardId)
      : [cardId, ...cardsStudio.favoriteCardIds];
    onUpdateCardsStudio({
      ...cardsStudio,
      favoriteCardIds: nextFavs,
    });
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const ok = speakArabicText(text, {
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
    if (!ok) setSpeakingId(null);
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const formatCardPlainText = (
    text: string,
    source: string,
    reflection?: string
  ) =>
    [
      text,
      source ? `— ${source}` : '',
      reflection ? `\n${reflection}` : '',
      `\n— وِرد ${displayName}`,
    ]
      .filter(Boolean)
      .join('\n');

  const handleDownloadStudioCard = (card: DailyReflectionCardItem) => {
    const resolvedCategory: ShareCardCategoryKey =
      card.category ?? (card.kind === 'ayah' ? 'ayah' : 'hadith');
    const kickerMap: Record<ShareCardCategoryKey, string> = {
      ayah: 'آية للتدبّر والسكينة',
      hadith: 'حديث شريف للعمل',
      dua: 'دعاء جامع مبارك',
      dhikr: 'ذكر وتسبيح لله',
      friday: 'نفحة يوم الجمعة المبارك',
      hope: 'رسالة طمأنينة وتفاؤل',
    };
    const quoted =
      resolvedCategory === 'ayah'
        ? `﴿ ${card.text} ﴾`
        : resolvedCategory === 'hadith'
          ? `« ${card.text} »`
          : card.text;

    const ok = renderIslamicCardToPng({
      kicker: kickerMap[resolvedCategory] ?? 'بطاقة إيمانية',
      text: quoted,
      source: card.source,
      reflection: card.reflection,
      signature: `وِرد ${displayName} — الحفظ والتيسير`,
      themeId,
      aspect,
      fontScale,
      fileName: `wird-card-${card.id}-${aspect}.png`,
    });
    if (ok) {
      setDownloadedId(card.id);
      window.setTimeout(() => setDownloadedId(null), 1700);
    }
  };

  const handleLoadCardIntoDesigner = (card: DailyReflectionCardItem) => {
    const resolvedCategory: ShareCardCategoryKey =
      card.category ?? (card.kind === 'ayah' ? 'ayah' : 'hadith');
    const kickerMap: Record<ShareCardCategoryKey, string> = {
      ayah: 'آية للتدبّر والسكينة',
      hadith: 'حديث شريف للعمل',
      dua: 'دعاء جامع مبارك',
      dhikr: 'ذكر وتسبيح لله',
      friday: 'نفحة يوم الجمعة المبارك',
      hope: 'رسالة طمأنينة وتفاؤل',
    };
    setCustomKicker(kickerMap[resolvedCategory] ?? 'بطاقة تذكير');
    setCustomText(card.text);
    setCustomSource(card.source);
    setCustomReflection(card.reflection);
    setMode('designer');
  };

  const handleDownloadDesignerPng = () => {
    const cleanedText = customText.trim();
    if (!cleanedText) return;
    const ok = renderIslamicCardToPng({
      kicker: customKicker.trim() || 'بطاقة إيمانية',
      text: cleanedText,
      source: customSource.trim(),
      reflection: customReflection.trim() || undefined,
      signature: customSignature.trim() || `وِرد ${displayName}`,
      themeId,
      aspect,
      fontScale,
      fileName: `my-islamic-card-${aspect}-${Date.now().toString(36)}.png`,
    });
    if (ok) {
      setDownloadedId('designer');
      window.setTimeout(() => setDownloadedId(null), 1800);
    }
  };

  const handleSaveCustomCard = () => {
    const cleanedText = customText.trim();
    if (!cleanedText) return;
    const kickerValue = customKicker.trim() || 'بطاقة إيمانية';
    const newCard: CustomShareCard = {
      id: `cc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      kicker: kickerValue,
      title: kickerValue,
      text: cleanedText,
      source: customSource.trim() || 'بطاقة خاصة',
      reflection: customReflection.trim() || undefined,
      signature: customSignature.trim() || undefined,
      themeId,
      aspect,
      createdAt: new Date().toISOString(),
    };
    onUpdateCardsStudio({
      ...cardsStudio,
      customCards: [newCard, ...cardsStudio.customCards].slice(0, 60),
    });
    setSavedNotice('تم حفظ بطاقتك في معرض البطاقات الخاصة بنجاح ✓');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleDeleteCustomCard = (id: string) => {
    onUpdateCardsStudio({
      ...cardsStudio,
      customCards: cardsStudio.customCards.filter((c) => c.id !== id),
    });
  };

  const handleLoadSavedCustomCard = (card: CustomShareCard) => {
    setCustomKicker(card.kicker || card.title || 'بطاقة إيمانية');
    setCustomText(card.text);
    setCustomSource(card.source);
    setCustomReflection(card.reflection ?? '');
    if (card.signature) setCustomSignature(card.signature);
    setThemeId(card.themeId);
    setAspect(card.aspect);
    setMode('designer');
  };

  const previewTextSizeClass =
    fontScale === 'lg'
      ? 'text-xl sm:text-2xl'
      : fontScale === 'sm'
        ? 'text-base sm:text-lg'
        : 'text-lg sm:text-xl';

  return (
    <section
      aria-labelledby="cards-studio-heading"
      data-testid="cards-studio-view"
      className="space-y-5"
    >
      {/* Studio Header + Mode Switcher */}
      <div className="sanctuary-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
              <h2
                id="cards-studio-heading"
                className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
              >
                استوديو البطاقات الإسلامية والدعوية
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              أكثر من {formatArabicNumber(ALL_STUDIO_CARDS.length)} بطاقة موثّقة
              جاهزة للتصدير والمشاركة، ومصمّم بطاقات احترافي بـ ٥ قوالب فنية
              ومقاسات المنشور والحالة (دون إنترنت).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="وضع استوديو البطاقات"
            className="segmented-track grid grid-cols-2 gap-1"
          >
            <button
              type="button"
              role="tab"
              data-testid="cards-mode-library"
              aria-selected={mode === 'library'}
              onClick={() => setMode('library')}
              className={`segmented-tab !min-h-[40px] px-3.5 text-xs font-bold whitespace-nowrap ${
                mode === 'library' ? 'segmented-tab-active' : ''
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                المكتبة ({formatArabicNumber(ALL_STUDIO_CARDS.length)})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="cards-mode-designer"
              aria-selected={mode === 'designer'}
              onClick={() => setMode('designer')}
              className={`segmented-tab !min-h-[40px] px-3.5 text-xs font-bold whitespace-nowrap ${
                mode === 'designer' ? 'segmented-tab-active' : ''
              }`}
            >
              <Wand2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                صمّم بطاقتك
                {cardsStudio.customCards.length > 0
                  ? ` (${formatArabicNumber(cardsStudio.customCards.length)})`
                  : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Shared Theme & Aspect Quick Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/80">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#586A63] dark:text-[#98ACA5]">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>قالب التصدير:</span>
            </span>
            {SHARE_CARD_THEMES.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`cards-theme-${t.id}`}
                  aria-pressed={active}
                  onClick={() => setThemeId(t.id)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#D4AF37] bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-white text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-white/40"
                    style={{ background: t.bgStart }}
                    aria-hidden="true"
                  />
                  <span>{t.nameAr}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="cards-aspect-square"
              aria-pressed={aspect === 'square'}
              onClick={() => setAspect('square')}
              className={`min-h-[34px] rounded-xl border px-3 text-[11px] font-bold whitespace-nowrap ${
                aspect === 'square'
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5]'
              }`}
            >
              مربع ١:١
            </button>
            <button
              type="button"
              data-testid="cards-aspect-story"
              aria-pressed={aspect === 'story'}
              onClick={() => setAspect('story')}
              className={`min-h-[34px] rounded-xl border px-3 text-[11px] font-bold whitespace-nowrap ${
                aspect === 'story'
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5]'
              }`}
            >
              حالة ٩:١٦
            </button>
          </div>
        </div>
      </div>

      {/* MODE 1: CARDS LIBRARY */}
      {mode === 'library' && (
        <div className="animate-panel-enter space-y-4">
          {/* Search + Categories */}
          <div className="sanctuary-card rounded-3xl p-4 sm:p-5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="cards-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في البطاقات بكلمة أو آية أو دعاء..."
                className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-3.5 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SHARE_CARD_CATEGORIES.map((cat) => {
                const active = category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    data-testid={`cards-cat-${cat.key}`}
                    onClick={() => setCategory(cat.key)}
                    className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#586A63] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                    }`}
                  >
                    {cat.label}
                    {cat.key === 'favorites' &&
                    cardsStudio.favoriteCardIds.length > 0
                      ? ` (${formatArabicNumber(cardsStudio.favoriteCardIds.length)})`
                      : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Grid */}
          {filteredLibraryCards.length === 0 ? (
            <div className="sanctuary-card rounded-3xl p-8 text-center">
              <p className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                لا توجد بطاقات مطابقة للبحث أو التصنيف المختار
              </p>
              <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                جرّب كلمة بحث أخرى أو اختر «الكل» لاستعراض المكتبة كاملة.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredLibraryCards.map((card) => {
                const isFav = favoriteSet.has(card.id);
                const isSpeaking = speakingId === card.id;
                const resolvedCat: ShareCardCategoryKey =
                  card.category ?? (card.kind === 'ayah' ? 'ayah' : 'hadith');
                const plainText = formatCardPlainText(
                  resolvedCat === 'ayah'
                    ? `﴿${card.text}﴾`
                    : resolvedCat === 'hadith'
                      ? `«${card.text}»`
                      : card.text,
                  card.source,
                  card.reflection
                );

                return (
                  <article
                    key={card.id}
                    data-testid="studio-library-card"
                    className="sanctuary-card flex flex-col justify-between rounded-3xl p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                          {SHARE_CARD_CATEGORIES.find(
                            (c) => c.key === resolvedCat
                          )?.label ?? 'بطاقة'}
                        </span>
                        <button
                          type="button"
                          data-testid={`studio-card-fav-${card.id}`}
                          aria-pressed={isFav}
                          aria-label={
                            isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'
                          }
                          onClick={() => toggleFavorite(card.id)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                            isFav
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="mt-3 rounded-2xl border border-[#D4AF37]/25 bg-[#FAF8F5] px-4 py-4 text-center dark:bg-[#081311]">
                        <p className="font-quran text-lg leading-[1.95] text-[#15241F] dark:text-[#F4EFE4]">
                          {resolvedCat === 'ayah'
                            ? `﴿${card.text}﴾`
                            : resolvedCat === 'hadith'
                              ? `«${card.text}»`
                              : card.text}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-[#14533D] dark:text-[#E9CE78]">
                          {card.source}
                        </p>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-[#586A63] dark:text-[#C5D1CC]">
                        {card.reflection}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="الاستماع للبطاقة"
                          onClick={() => handleSpeak(card.id, card.text)}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                            isSpeaking
                              ? 'bg-[#D4AF37]/20 text-[#14533D] dark:text-[#E9CE78]'
                              : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                          }`}
                        >
                          {isSpeaking ? (
                            <Square className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="نسخ نص البطاقة"
                          onClick={() => void handleCopyText(card.id, plainText)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                        >
                          {copiedId === card.id ? (
                            <Check className="h-4 w-4 text-[#2E9E6B]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                        <WhatsAppShareButton
                          variant="compact"
                          label="واتساب"
                          text={plainText}
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadCardIntoDesigner(card)}
                          className="btn-secondary min-h-[36px] rounded-xl px-2.5 text-[11px] font-bold whitespace-nowrap"
                        >
                          تخصيص
                        </button>
                        <button
                          type="button"
                          data-testid={`studio-card-png-${card.id}`}
                          onClick={() => handleDownloadStudioCard(card)}
                          className="btn-primary inline-flex min-h-[36px] items-center gap-1 rounded-xl px-3 text-[11px] font-bold whitespace-nowrap"
                        >
                          {downloadedId === card.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>تم ✓</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>PNG</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: CUSTOM CARD DESIGNER */}
      {mode === 'designer' && (
        <div className="animate-panel-enter space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Designer Controls */}
            <div className="sanctuary-card space-y-4 rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                خصّص بطاقتك الإسلامية
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="designer-kicker"
                    className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
                  >
                    العنوان العلوي
                  </label>
                  <input
                    id="designer-kicker"
                    data-testid="designer-kicker-input"
                    type="text"
                    maxLength={60}
                    value={customKicker}
                    onChange={(e) => setCustomKicker(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="designer-source"
                    className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
                  >
                    المصدر أو المرجع
                  </label>
                  <input
                    id="designer-source"
                    data-testid="designer-source-input"
                    type="text"
                    maxLength={80}
                    value={customSource}
                    onChange={(e) => setCustomSource(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="designer-main-text"
                  className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
                >
                  النص الرئيسي (آية، حديث، دعاء أو حكمة)
                </label>
                <textarea
                  id="designer-main-text"
                  data-testid="designer-text-input"
                  rows={3}
                  maxLength={350}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="font-quran mt-1 w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-base leading-relaxed text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="designer-reflection"
                    className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
                  >
                    تعليق أو فائدة مختصرة (اختياري)
                  </label>
                  <input
                    id="designer-reflection"
                    type="text"
                    maxLength={180}
                    value={customReflection}
                    onChange={(e) => setCustomReflection(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="designer-signature"
                    className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
                  >
                    التوقيع أسفل البطاقة
                  </label>
                  <input
                    id="designer-signature"
                    type="text"
                    maxLength={60}
                    value={customSignature}
                    onChange={(e) => setCustomSignature(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                  />
                </div>
              </div>

              {/* Font Scale */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  حجم خط النص الرئيسي
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      ['sm', 'هادئ'],
                      ['md', 'متوسط'],
                      ['lg', 'كبير'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFontScale(val)}
                      className={`min-h-[34px] rounded-xl border px-3 text-xs font-bold ${
                        fontScale === val
                          ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#586A63] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {savedNotice && (
                <p
                  role="status"
                  data-testid="designer-saved-notice"
                  className="rounded-xl bg-[#2E9E6B]/15 px-3.5 py-2.5 text-xs font-bold text-[#14533D] dark:text-[#4AD295]"
                >
                  {savedNotice}
                </p>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  data-testid="designer-download-png-btn"
                  disabled={!customText.trim()}
                  onClick={handleDownloadDesignerPng}
                  className="btn-primary inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-xs font-bold disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {downloadedId === 'designer'
                      ? 'تم تنزيل الصورة ✓'
                      : `تحميل صورة PNG (${aspect === 'story' ? 'حالة' : 'مربع'})`}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="designer-save-gallery-btn"
                  disabled={!customText.trim()}
                  onClick={handleSaveCustomCard}
                  className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-bold disabled:opacity-50 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                  <span>حفظ في معرضي</span>
                </button>

                <WhatsAppShareButton
                  text={formatCardPlainText(
                    customText.trim(),
                    customSource.trim(),
                    customReflection.trim()
                  )}
                  label="واتساب"
                />
              </div>
            </div>

            {/* Live Visual Card Preview */}
            <div className="sanctuary-card flex flex-col items-center rounded-3xl p-5 lg:col-span-5">
              <p className="mb-3 text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                معاينة حية للبطاقة ({activeTheme.nameAr} ·{' '}
                {aspect === 'story' ? '٩:١٦' : '١:١'})
              </p>

              <div
                data-testid="designer-live-preview"
                className={`relative flex w-full flex-col items-center justify-between overflow-hidden rounded-2xl p-6 text-center shadow-lg transition-all ${
                  aspect === 'story'
                    ? 'aspect-[9/16] max-w-[300px]'
                    : 'aspect-square max-w-[380px]'
                }`}
                style={{
                  background: `radial-gradient(circle at 50% 30%, ${activeTheme.bgStart}, ${activeTheme.bgEnd})`,
                }}
              >
                {/* Double ornamental borders */}
                <div
                  className="pointer-events-none absolute inset-3 rounded-xl border-2"
                  style={{ borderColor: activeTheme.borderOuter }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-4.5 rounded-lg border"
                  style={{ borderColor: activeTheme.borderInner }}
                  aria-hidden="true"
                />

                {/* Top Emblem & Kicker */}
                <div className="relative z-10 flex flex-col items-center pt-2">
                  <div
                    className="relative flex h-6 w-6 items-center justify-center"
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inset-0 border-2"
                      style={{ borderColor: activeTheme.emblemColor }}
                    />
                    <span
                      className="absolute inset-0 rotate-45 border-2"
                      style={{ borderColor: activeTheme.emblemColor }}
                    />
                  </div>
                  <p
                    className="mt-3 text-xs font-bold"
                    style={{ color: activeTheme.kickerColor }}
                  >
                    {customKicker || 'بطاقة إيمانية'}
                  </p>
                </div>

                {/* Main Text & Source */}
                <div className="relative z-10 my-auto px-3 py-2">
                  <p
                    className={`font-quran leading-[1.9] font-bold ${previewTextSizeClass}`}
                    style={{ color: activeTheme.textColor }}
                  >
                    {customText || 'اكتب نص البطاقة هنا...'}
                  </p>
                  {customSource.trim() && (
                    <p
                      className="mt-2.5 text-xs font-bold"
                      style={{ color: activeTheme.sourceColor }}
                    >
                      {customSource}
                    </p>
                  )}
                  {customReflection.trim() && (
                    <p
                      className="mt-3 border-t pt-2.5 text-[11px] leading-relaxed"
                      style={{
                        color: activeTheme.reflectionColor,
                        borderColor: activeTheme.borderInner,
                      }}
                    >
                      {customReflection}
                    </p>
                  )}
                </div>

                {/* Footer Signature */}
                <p
                  className="relative z-10 pb-1 text-[10px] font-semibold"
                  style={{ color: activeTheme.footerColor }}
                >
                  {customSignature || `وِرد ${displayName}`}
                </p>
              </div>
            </div>
          </div>

          {/* Saved Custom Cards Gallery */}
          <div className="sanctuary-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                معرض بطاقاتي المصمَّمة
              </h3>
              <span className="text-xs font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                {formatArabicNumber(cardsStudio.customCards.length)} بطاقة محفوظة
              </span>
            </div>

            {cardsStudio.customCards.length === 0 ? (
              <p className="mt-3 text-xs text-[#586A63] dark:text-[#98ACA5]">
                لم تحفظ بطاقات خاصة بعد؛ صمّم بطاقتك واضغط «حفظ في معرضي» للرجوع
                إليها ومشاركتها في أي وقت.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {cardsStudio.customCards.map((card) => (
                  <article
                    key={card.id}
                    data-testid="saved-custom-card-item"
                    className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                        {card.kicker || card.title || 'بطاقة إيمانية'} ·{' '}
                        {card.aspect === 'story' ? 'حالة ٩:١٦' : 'مربع ١:١'}
                      </p>
                      <p className="font-quran mt-1.5 text-base leading-[1.8] text-[#15241F] dark:text-[#F4EFE4]">
                        {card.text}
                      </p>
                      <p className="mt-1 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                        {card.source}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5DEC9]/60 pt-2.5 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedCustomCard(card)}
                        className="btn-secondary min-h-[34px] rounded-xl px-3 text-[11px] font-bold"
                      >
                        فتح في المصمم
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            renderIslamicCardToPng({
                              kicker: card.kicker || card.title || 'بطاقة إيمانية',
                              text: card.text,
                              source: card.source,
                              reflection: card.reflection,
                              signature: card.signature,
                              themeId: card.themeId,
                              aspect: card.aspect,
                              fileName: `saved-card-${card.id}.png`,
                            })
                          }
                          aria-label="تحميل البطاقة كصورة"
                          className="btn-primary inline-flex h-8 w-8 items-center justify-center rounded-lg"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomCard(card.id)}
                          aria-label="حذف البطاقة"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:text-red-500 dark:text-[#98ACA5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
