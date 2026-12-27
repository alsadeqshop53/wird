import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  EyeOff,
  Focus,
  LayoutList,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ADHKAR_CATEGORIES, ADHKAR_ITEMS } from '../data/adhkarData';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import type {
  AdhkarCategoryKey,
  CairoPrayerSchedule,
  DailyWirdLog,
  DhikrItem,
  ExtendedPassageKey,
  ParadiseTreasureKey,
  QuranPassage,
  ReadingBookmarks,
  ReciterId,
  RuqyahProgramId,
  RuqyahProgramTrackerState,
  TasbihItem,
  TasbihTone,
} from '../types/wird';
import {
  computeAdhkarPillarProgress,
  findNextUnfinishedDhikrIndex,
  getAdhkarTimeWindowGuidance,
  getDhikrSource,
} from '../utils/adhkarMasterLogic';
import {
  speakArabicPhrase,
  stopArabicSpeech,
} from '../utils/beginnerAudioHelper';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { DEFAULT_RUQYAH_PROGRAM_TRACKER } from '../utils/duasMasterLogic';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { playTasbihSound } from '../utils/tasbihAudio';
import {
  formatArabicNumber,
  getDefaultAdhkarCategory,
} from '../utils/wirdLogic';
import { FreeTasbihView } from './FreeTasbihView';
import { InstantMomentDhikrCard } from './InstantMomentDhikrCard';
import { NamesOfAllahMasterSection } from './NamesOfAllahMasterSection';
import { RuqyahMasterSection } from './RuqyahMasterSection';
import { SectionSanctuaryHero } from './SectionSanctuaryHero';
import { SituationalAndTreasuresPanel } from './SituationalAndTreasuresPanel';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export type LibrarySection = 'adhkar' | 'situations' | 'tasbih' | 'ruqyah' | 'names';

export interface AdhkarJumpRequest {
  section: LibrarySection;
  category?: AdhkarCategoryKey;
  searchQuery?: string;
  nonce: number;
}

interface AdhkarAndQuranLibraryViewProps {
  initialSection?: LibrarySection;
  adhkarJump?: AdhkarJumpRequest | null;
  /** سلم الصفحات المستقلة: عند تمريره تصبح الصفحة قسمًا واحدًا بلا تبويبات */
  lockedSection?: LibrarySection;
  todayCairo: string;
  todayLog: DailyWirdLog;
  prayerSchedule: CairoPrayerSchedule;
  nowMinutesFromMidnight: number;
  reciter: ReciterId;
  fontSize: number;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  tasbihTone: TasbihTone;
  onChangeTasbihTone: (tone: TasbihTone) => void;
  bookmarks: ReadingBookmarks;
  onIncrementDhikr: (dhikrId: string, maxCount: number) => void;
  onResetSingleDhikr: (dhikrId: string) => void;
  onResetAdhkarCategory: (category: AdhkarCategoryKey) => void;
  onResetRuqyahDuas: () => void;
  customAdhkar: DhikrItem[];
  favoriteDhikrIds: string[];
  onAddCustomDhikr: (
    title: string,
    text: string,
    count: number,
    category: AdhkarCategoryKey
  ) => void;
  onDeleteCustomDhikr: (id: string) => void;
  onToggleFavoriteDhikr: (id: string) => void;
  tasbihItems: TasbihItem[];
  onIncrementTasbih: (id: string, delta?: number) => void;
  onResetTasbihRound: (id: string) => void;
  onAddCustomTasbih: (title: string, text: string, target: number) => void;
  onDeleteCustomTasbih: (id: string) => void;
  onUpdateTasbihTarget: (id: string, target: number, unlimited?: boolean) => void;
  reflectedNameNumbers: number[];
  favoriteNameNumbers: number[];
  onToggleReflectedName: (num: number) => void;
  onToggleFavoriteName: (num: number) => void;
  onToggleExtraDone: (field: 'ruqyah_done' | 'mulk_done' | 'kahf_done') => void;
  onSaveBookmark: (key: 'ruqyah' | 'mulk' | 'kahf', verseIndex: number) => void;
  onOpenFocusPassage: (passage: QuranPassage) => void;
  engineState: RepeatEngineState;
  modes: Partial<Record<ExtendedPassageKey, PlaybackMode>>;
  onChangeMode: (key: ExtendedPassageKey, mode: PlaybackMode) => void;
  onStartOrToggle: (passage: QuranPassage, startIndex?: number) => void;
  onPlayVerseAt: (passage: QuranPassage, index: number) => void;
  onSkipRepeat: () => void;
  onReplayVerse: () => void;
  onStop: () => void;
  ruqyahProgram?: RuqyahProgramTrackerState;
  onSelectRuqyahProgram?: (programId: RuqyahProgramId) => void;
  onChangeRuqyahTargetDays?: (days: 7 | 21) => void;
  onToggleRuqyahProgramToday?: () => void;
  onResetRuqyahProgram?: () => void;
  onSaveComposedDuaToJournal?: (duaText: string) => void;
  onJumpToDuasSection?: () => void;
  onIncrementParadiseTreasure?: (key: ParadiseTreasureKey) => void;
  onToggleRevivedSunnah?: (sunnahId: string) => void;
}

export const AdhkarAndQuranLibraryView: React.FC<
  AdhkarAndQuranLibraryViewProps
> = ({
  initialSection = 'adhkar',
  adhkarJump,
  todayCairo,
  todayLog,
  prayerSchedule,
  nowMinutesFromMidnight,
  reciter,
  fontSize,
  hapticsEnabled,
  soundEnabled,
  tasbihTone,
  onChangeTasbihTone,
  bookmarks,
  onIncrementDhikr,
  onResetSingleDhikr,
  onResetAdhkarCategory,
  onResetRuqyahDuas,
  customAdhkar,
  favoriteDhikrIds,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
  onToggleFavoriteDhikr,
  tasbihItems,
  onIncrementTasbih,
  onResetTasbihRound,
  onAddCustomTasbih,
  onDeleteCustomTasbih,
  onUpdateTasbihTarget,
  reflectedNameNumbers,
  favoriteNameNumbers,
  onToggleReflectedName,
  onToggleFavoriteName,
  onToggleExtraDone,
  onSaveBookmark,
  onOpenFocusPassage,
  engineState,
  modes,
  onChangeMode,
  onStartOrToggle,
  onPlayVerseAt,
  onSkipRepeat,
  onReplayVerse,
  onStop,
  ruqyahProgram = DEFAULT_RUQYAH_PROGRAM_TRACKER,
  onSelectRuqyahProgram,
  onChangeRuqyahTargetDays,
  onToggleRuqyahProgramToday,
  onResetRuqyahProgram,
  onSaveComposedDuaToJournal,
  onJumpToDuasSection,
  onIncrementParadiseTreasure,
  onToggleRevivedSunnah,
  lockedSection,
}) => {
  const [section, setSection] = useState<LibrarySection>(initialSection);
  const effectiveSection = lockedSection ?? section;
  const [adhkarCategory, setAdhkarCategory] = useState<AdhkarCategoryKey>(() =>
    getDefaultAdhkarCategory()
  );
  const [adhkarSearch, setAdhkarSearch] = useState('');
  const [adhkarViewMode, setAdhkarViewMode] = useState<'list' | 'focus'>('list');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const [autoAdvanceFocus, setAutoAdvanceFocus] = useState(true);
  const [showAddCustomDhikr, setShowAddCustomDhikr] = useState(false);
  const [customDhikrTitle, setCustomDhikrTitle] = useState('');
  const [customDhikrText, setCustomDhikrText] = useState('');
  const [customDhikrCount, setCustomDhikrCount] = useState(3);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (lockedSection) return;
    setSection(initialSection);
  }, [initialSection, lockedSection]);

  useEffect(() => {
    if (lockedSection) return;
    if (!adhkarJump || adhkarJump.nonce <= 0) return;
    setSection(adhkarJump.section);
    if (adhkarJump.category) {
      setAdhkarCategory(adhkarJump.category);
    }
    if (typeof adhkarJump.searchQuery === 'string') {
      setAdhkarSearch(adhkarJump.searchQuery);
    }
  }, [adhkarJump, lockedSection]);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const allAdhkarItems = useMemo(
    () => [...customAdhkar, ...ADHKAR_ITEMS],
    [customAdhkar]
  );

  const adhkarCounts = todayLog.adhkar_counts ?? {};

  const dailyPillars = useMemo(
    () => computeAdhkarPillarProgress(allAdhkarItems, adhkarCounts),
    [allAdhkarItems, adhkarCounts]
  );

  const timeGuidance = useMemo(
    () => getAdhkarTimeWindowGuidance(prayerSchedule, nowMinutesFromMidnight),
    [prayerSchedule, nowMinutesFromMidnight]
  );

  const categoryItems = useMemo(
    () => allAdhkarItems.filter((item) => item.category === adhkarCategory),
    [allAdhkarItems, adhkarCategory]
  );

  const displayedAdhkarItems = useMemo(() => {
    const qNorm = normalizeArabicForSearch(adhkarSearch);
    let base: DhikrItem[];
    if (favoritesOnly) {
      base = allAdhkarItems.filter((i) => favoriteDhikrIds.includes(i.id));
      if (qNorm) {
        base = base.filter((item) =>
          normalizeArabicForSearch(
            `${item.title ?? ''} ${item.text} ${item.virtue ?? ''}`
          ).includes(qNorm)
        );
      }
    } else if (qNorm) {
      base = allAdhkarItems.filter((item) =>
        normalizeArabicForSearch(
          `${item.title ?? ''} ${item.text} ${item.virtue ?? ''}`
        ).includes(qNorm)
      );
    } else {
      base = categoryItems;
    }

    if (hideCompleted) {
      base = base.filter((item) => (adhkarCounts[item.id] ?? 0) < item.count);
    }
    return base;
  }, [
    adhkarCounts,
    adhkarSearch,
    allAdhkarItems,
    categoryItems,
    favoriteDhikrIds,
    favoritesOnly,
    hideCompleted,
  ]);

  // Keep focusIndex safely in bounds when category/filter changes
  useEffect(() => {
    if (displayedAdhkarItems.length === 0) {
      setFocusIndex(0);
    } else if (focusIndex >= displayedAdhkarItems.length) {
      setFocusIndex(0);
    }
  }, [displayedAdhkarItems.length, focusIndex]);

  const completedCategoryItems = categoryItems.filter(
    (item) => (adhkarCounts[item.id] ?? 0) >= item.count
  ).length;
  const categoryPct = Math.round(
    (completedCategoryItems / Math.max(1, categoryItems.length)) * 100
  );

  const handleSpeakToggle = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    speakArabicPhrase(text, 0.85, {
      onEnd: () => {
        setSpeakingId((cur) => (cur === id ? null : cur));
      },
    });
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1700);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDhikrTap = (id: string, target: number, fromFocus = false) => {
    const current = adhkarCounts[id] ?? 0;
    if (current >= target) return;
    const next = current + 1;
    onIncrementDhikr(id, target);
    const hitDone = next === target;
    if (soundEnabled && tasbihTone !== 'silent') {
      playTasbihSound(hitDone, tasbihTone);
    }
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(hitDone ? [35, 25, 45] : 12);
    }
    if (fromFocus && hitDone && autoAdvanceFocus && !hideCompleted) {
      const simulatedCounts = { ...adhkarCounts, [id]: next };
      const nextIdx = findNextUnfinishedDhikrIndex(
        displayedAdhkarItems,
        simulatedCounts,
        focusIndex
      );
      if (nextIdx !== -1) {
        window.setTimeout(() => {
          setFocusIndex(nextIdx);
        }, 280);
      }
    }
  };

  const handleSubmitCustomDhikr = (e: React.FormEvent) => {
    e.preventDefault();
    const text = customDhikrText.trim();
    if (!text) return;
    const title = customDhikrTitle.trim() || text.slice(0, 32);
    onAddCustomDhikr(
      title,
      text,
      Math.max(1, Math.min(1000, customDhikrCount)),
      adhkarCategory
    );
    setCustomDhikrTitle('');
    setCustomDhikrText('');
    setCustomDhikrCount(3);
    setShowAddCustomDhikr(false);
  };

  const completedPillarsCount = dailyPillars.filter(
    (p) => p.pct === 100 && p.total > 0
  ).length;
  const overallPillarsPct = Math.round(
    dailyPillars.reduce((sum, p) => sum + p.pct, 0) /
      Math.max(1, dailyPillars.length)
  );

  return (
    <div className="animate-view-enter space-y-3.5 sm:space-y-4">
      {/* Compact Adhkar & Tasbih Sanctuary Hero */}
      <SectionSanctuaryHero
        testId="adhkar-sanctuary-hero"
        eyebrow="الأذكار والسبحة · حصن المسلم"
        title="ألا بذكر الله تطمئنّ القلوب"
        subtitle="أذكارك المأثورة، السبحة الحرة، الرقية الشرعية، وأسماء الله الحسنى."
        metaItems={[
          `${formatArabicNumber(completedPillarsCount)} / ٤ أركان اليوم`,
          `${formatArabicNumber(allAdhkarItems.length)} ذكرًا`,
          `${formatArabicNumber(favoriteDhikrIds.length)} مفضلة`,
          `${formatArabicNumber(reflectedNameNumbers.length)} / ٩٩ اسمًا`,
        ]}
        ring={{
          percentage: overallPillarsPct,
          valueLabel: `${formatArabicNumber(overallPillarsPct)}٪`,
          caption: 'حصاد الأذكار',
          subcaption: `${formatArabicNumber(completedPillarsCount)} / ٤ أركان`,
        }}
        primaryAction={{
          label:
            section === 'adhkar' && adhkarCategory === timeGuidance.activeCategory
              ? adhkarViewMode === 'focus'
                ? 'عرض القائمة'
                : 'وضع التركيز'
              : 'أذكار الوقت الآن',
          icon:
            section === 'adhkar' && adhkarCategory === timeGuidance.activeCategory ? (
              <Focus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4" aria-hidden="true" />
            ),
          testId: 'adhkar-hero-primary-btn',
          onClick: () => {
            if (
              section === 'adhkar' &&
              adhkarCategory === timeGuidance.activeCategory
            ) {
              setAdhkarViewMode((m) => (m === 'focus' ? 'list' : 'focus'));
              return;
            }
            setSection('adhkar');
            setAdhkarSearch('');
            setFavoritesOnly(false);
            setAdhkarCategory(timeGuidance.activeCategory);
            setFocusIndex(0);
          },
        }}
        {...(lockedSection
          ? {}
          : {
              tabsAriaLabel:
                'أقسام الأذكار والمواقف والسبحة والرقية والأسماء الحسنى',
              tabGridClassName: 'grid-cols-5',
              activeTabId: section,
              onSelectTab: (id: string) => setSection(id as LibrarySection),
              tabs: [
                {
                  id: 'adhkar',
                  label: 'حصن المسلم',
                  shortLabel: 'الأذكار',
                  testId: 'library-tab-adhkar',
                },
                {
                  id: 'situations',
                  label: 'المواقف والغراس',
                  shortLabel: 'المواقف',
                  testId: 'library-tab-situations',
                },
                {
                  id: 'tasbih',
                  label: 'السبحة الحرة',
                  shortLabel: 'السبحة',
                  testId: 'library-tab-tasbih',
                },
                {
                  id: 'ruqyah',
                  label: 'الرقية الشرعية',
                  shortLabel: 'الرقية',
                  testId: 'library-tab-ruqyah',
                  icon: (
                    <Shield
                      className="hidden h-3.5 w-3.5 shrink-0 sm:inline"
                      aria-hidden="true"
                    />
                  ),
                },
                {
                  id: 'names',
                  label: 'أسماء الله الحسنى',
                  shortLabel: 'الأسماء',
                  testId: 'library-tab-names',
                  icon: (
                    <Sparkles
                      className="hidden h-3.5 w-3.5 shrink-0 sm:inline"
                      aria-hidden="true"
                    />
                  ),
                },
              ],
            })}
      />

      {/* SECTION 1: Complete Daily Hisn al-Muslim (9 Categories + Focus Mode + Custom + Audio) */}
      {effectiveSection === 'adhkar' && (
        <div className="space-y-3.5">
          {/* 1-Tap Instant Real-Life Moment Dhikr Bar */}
          <InstantMomentDhikrCard />

          {/* Daily 4-Pillar Adhkar Overview + Live Prayer-Based Time Window Guidance */}
          <section className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <span className="icon-tile mt-0.5 h-8 w-8 shrink-0">
                  <Clock className="h-4 w-4 text-[#14533D] dark:text-[#E9CE78]" aria-hidden="true" />
                </span>
                <div>
                  <p
                    data-testid="adhkar-time-guidance-headline"
                    className="text-sm font-bold text-[#14533D] dark:text-[#E9CE78]"
                  >
                    {timeGuidance.headline}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                    {timeGuidance.subline}
                  </p>
                </div>
              </div>
              {adhkarCategory !== timeGuidance.activeCategory && (
                <button
                  type="button"
                  onClick={() => {
                    setAdhkarSearch('');
                    setFavoritesOnly(false);
                    setAdhkarCategory(timeGuidance.activeCategory);
                    setFocusIndex(0);
                  }}
                  className="btn-primary min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-bold"
                >
                  افتح أذكار الوقت الآن
                </button>
              )}
            </div>

            {/* 4-Pillar Daily Status Matrix */}
            <div
              data-testid="adhkar-daily-pillars"
              className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {dailyPillars.map((pillar) => {
                const isSelected =
                  !adhkarSearch.trim() &&
                  !favoritesOnly &&
                  adhkarCategory === pillar.key;
                const isComplete = pillar.pct === 100 && pillar.total > 0;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    data-testid={`adhkar-pillar-${pillar.key}`}
                    onClick={() => {
                      setAdhkarSearch('');
                      setFavoritesOnly(false);
                      setAdhkarCategory(pillar.key);
                      setFocusIndex(0);
                    }}
                    className={`rounded-2xl border p-3 text-right transition-colors ${
                      isSelected
                        ? 'border-[#14533D] bg-[#14533D]/8 dark:border-[#D4AF37] dark:bg-[#D4AF37]/12'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                        {pillar.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isComplete
                            ? 'text-[#2E9E6B]'
                            : 'text-[#5B6B65] dark:text-[#9EB0AA]'
                        }`}
                      >
                        {formatArabicNumber(pillar.done)}/{formatArabicNumber(pillar.total)}
                        {isComplete ? ' ✓' : ''}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
                      <div
                        className={`h-full rounded-full transition-[width] duration-200 ${
                          isComplete
                            ? 'bg-[#2E9E6B]'
                            : 'bg-[#14533D] dark:bg-[#D4AF37]'
                        }`}
                        style={{ width: `${pillar.pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Search, View Mode, Hide Completed, Favorites, Add Custom Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="adhkar-search-input"
                value={adhkarSearch}
                onChange={(e) => {
                  setAdhkarSearch(e.target.value);
                  setFocusIndex(0);
                }}
                placeholder="ابحث في ١٣٤ ذكرًا (الاستخارة، الكرب، السفر، المطر...)"
                aria-label="ابحث في جميع أذكار حصن المسلم"
                className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-white pr-10 pl-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* List vs Focus Card-by-Card Switcher */}
              <div className="segmented-track inline-grid grid-cols-2 gap-0.5 p-0.5">
                <button
                  type="button"
                  data-testid="adhkar-view-list"
                  onClick={() => setAdhkarViewMode('list')}
                  className={`segmented-tab !min-h-[38px] !px-2.5 text-xs font-bold ${
                    adhkarViewMode === 'list' ? 'segmented-tab-active' : ''
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>قائمة</span>
                </button>
                <button
                  type="button"
                  data-testid="adhkar-view-focus"
                  onClick={() => {
                    setAdhkarViewMode('focus');
                    setFocusIndex(0);
                  }}
                  className={`segmented-tab !min-h-[38px] !px-2.5 text-xs font-bold ${
                    adhkarViewMode === 'focus' ? 'segmented-tab-active' : ''
                  }`}
                >
                  <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ذكرٌ بذكر</span>
                </button>
              </div>

              <button
                type="button"
                data-testid="adhkar-hide-completed"
                aria-pressed={hideCompleted}
                onClick={() => {
                  setHideCompleted((v) => !v);
                  setFocusIndex(0);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  hideCompleted
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>المتبقي فقط</span>
              </button>

              <button
                type="button"
                data-testid="adhkar-favorites-only"
                aria-pressed={favoritesOnly}
                onClick={() => {
                  setFavoritesOnly((v) => !v);
                  setFocusIndex(0);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  favoritesOnly
                    ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#14533D] dark:text-[#E9CE78]'
                    : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                }`}
              >
                <Star
                  className="h-3.5 w-3.5"
                  fill={favoritesOnly ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>
                  المفضلة ({formatArabicNumber(favoriteDhikrIds.length)})
                </span>
              </button>

              <button
                type="button"
                data-testid="adhkar-add-custom-toggle"
                onClick={() => setShowAddCustomDhikr((v) => !v)}
                className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ذكر خاص</span>
              </button>
            </div>
          </div>

          {/* Add Custom Dhikr Form */}
          {showAddCustomDhikr && (
            <form
              onSubmit={handleSubmitCustomDhikr}
              data-testid="custom-dhikr-form"
              className="animate-panel-enter space-y-3 rounded-3xl border border-[#D4AF37]/35 bg-white p-5 dark:bg-[#111F1C]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
                  إضافة ذكر خاص بك في قسم «
                  {ADHKAR_CATEGORIES.find((c) => c.key === adhkarCategory)?.label}»
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="custom-dhikr-title"
                    className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                  >
                    عنوان الذكر
                  </label>
                  <input
                    id="custom-dhikr-title"
                    data-testid="custom-dhikr-title"
                    type="text"
                    maxLength={80}
                    value={customDhikrTitle}
                    onChange={(e) => setCustomDhikrTitle(e.target.value)}
                    placeholder="مثال: دعاء بركة اليوم والرزق"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-dhikr-count"
                    className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                  >
                    عدد التكرار
                  </label>
                  <input
                    id="custom-dhikr-count"
                    data-testid="custom-dhikr-count"
                    type="number"
                    min={1}
                    max={1000}
                    value={customDhikrCount}
                    onChange={(e) =>
                      setCustomDhikrCount(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-center text-sm font-bold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="custom-dhikr-text"
                  className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                >
                  نص الذكر
                </label>
                <textarea
                  id="custom-dhikr-text"
                  data-testid="custom-dhikr-text"
                  rows={2}
                  required
                  maxLength={600}
                  value={customDhikrText}
                  onChange={(e) => setCustomDhikrText(e.target.value)}
                  placeholder="اكتب نص الذكر هنا..."
                  className="mt-1 w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomDhikr(false)}
                  className="min-h-[40px] rounded-xl px-4 text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  data-testid="custom-dhikr-save"
                  className="btn-primary min-h-[40px] rounded-xl px-5 text-xs font-bold"
                >
                  حفظ الذكر
                </button>
              </div>
            </form>
          )}

          {/* 9 Category Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:overflow-visible lg:pb-0">
            {ADHKAR_CATEGORIES.map((cat) => {
              const active =
                !adhkarSearch.trim() && !favoritesOnly && cat.key === adhkarCategory;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setAdhkarSearch('');
                    setFavoritesOnly(false);
                    setAdhkarCategory(cat.key);
                    setFocusIndex(0);
                  }}
                  className={`min-h-[42px] shrink-0 rounded-2xl border px-3.5 py-2 text-center text-xs font-semibold whitespace-nowrap transition-colors lg:flex-1 lg:px-2.5 ${
                    active
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-white text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Category Progress Header */}
          {!adhkarSearch.trim() && !favoritesOnly && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 dark:border-[#D4AF37]/15 dark:bg-[#111F1C]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                    {ADHKAR_CATEGORIES.find((c) => c.key === adhkarCategory)?.label}
                  </h2>
                  <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                    أتممت {formatArabicNumber(completedCategoryItems)} من{' '}
                    {formatArabicNumber(categoryItems.length)} أذكار · اضغط على كل ذكر للعدّ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onResetAdhkarCategory(adhkarCategory)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#5B6B65] hover:bg-[#F2EEE7] dark:text-[#9EB0AA] dark:hover:bg-white/5"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة القسم</span>
                </button>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
                <div
                  className={`h-full rounded-full transition-[width] duration-200 ${
                    categoryPct === 100
                      ? 'bg-[#2E9E6B]'
                      : 'bg-[#14533D] dark:bg-[#D4AF37]'
                  }`}
                  style={{ width: `${categoryPct}%` }}
                />
              </div>
              {categoryPct === 100 && (
                <p className="mt-2.5 text-xs font-semibold text-[#14533D] dark:text-[#4AD295]">
                  أتممت أذكار هذا القسم بحمد الله — تقبّل الله منك وحفظك.
                </p>
              )}
            </div>
          )}

          {/* Interactive Dhikr Display: Focus Card-by-Card OR List Grid */}
          {displayedAdhkarItems.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-8 text-center text-sm text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]">
              {hideCompleted
                ? 'أتممت جميع الأذكار في هذا العرض بحمد الله ✓ — يمكنك إغلاق خيار «المتبقي فقط» لاستعراضها.'
                : favoritesOnly
                  ? 'قائمة الأذكار المفضلة فارغة حاليًا — اضغط على النجمة ★ بجانب أي ذكر لإضافته هنا.'
                  : 'لم يُعثر على ذكر مطابق لبحثك. جرّب كلمة مثل «الاستخارة» أو «الكرب» أو «السفر» أو «المطر».'}
            </div>
          ) : adhkarViewMode === 'focus' ? (
            (() => {
              const safeIdx = Math.min(focusIndex, displayedAdhkarItems.length - 1);
              const item = displayedAdhkarItems[safeIdx];
              const current = adhkarCounts[item.id] ?? 0;
              const done = current >= item.count;
              const isFav = favoriteDhikrIds.includes(item.id);
              const sourceLabel = getDhikrSource(item);
              const pct = Math.min(100, Math.round((current / item.count) * 100));

              return (
                <section
                  data-testid="adhkar-focus-card"
                  className="sanctuary-card mx-auto max-w-2xl rounded-3xl p-5 sm:p-7"
                >
                  {/* Focus Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                      الذكر {formatArabicNumber(safeIdx + 1)} من{' '}
                      {formatArabicNumber(displayedAdhkarItems.length)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
                        <input
                          type="checkbox"
                          checked={autoAdvanceFocus}
                          onChange={(e) => setAutoAdvanceFocus(e.target.checked)}
                          className="h-3.5 w-3.5 accent-[#14533D]"
                        />
                        <span>انتقال تلقائي</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSpeakToggle(item.id, item.text)}
                        aria-label="الاستماع للذكر"
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                          speakingId === item.id
                            ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                            : 'text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10'
                        }`}
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteDhikr(item.id)}
                        aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          isFav
                            ? 'text-[#D4AF37]'
                            : 'text-[#5B6B65] dark:text-[#9EB0AA]'
                        }`}
                      >
                        <Star
                          className="h-4 w-4"
                          fill={isFav ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Title & Text */}
                  <div className="mt-4 text-center">
                    {item.title && (
                      <h3 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                        {item.title}
                      </h3>
                    )}
                    <p
                      className="font-quran mt-4 leading-[2.25] text-[#15241F] dark:text-[#F4EFE4]"
                      style={{
                        fontSize: `${Math.min(28, Math.max(21, fontSize))}px`,
                      }}
                    >
                      {item.text}
                    </p>
                    {item.virtue && (
                      <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                        {item.virtue}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] font-semibold text-[#14533D]/80 dark:text-[#E9CE78]/80">
                      المصدر: {sourceLabel}
                    </p>
                  </div>

                  {/* Large Tap Button */}
                  <button
                    type="button"
                    data-testid="adhkar-focus-tap-btn"
                    onClick={() => handleDhikrTap(item.id, item.count, true)}
                    className={`touch-manipulation mt-6 flex min-h-[82px] w-full flex-col items-center justify-center rounded-2xl border transition-all active:scale-[0.98] ${
                      done
                        ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                        : 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    }`}
                  >
                    <span className="text-2xl font-bold tabular-nums">
                      {formatArabicNumber(current)} / {formatArabicNumber(item.count)}
                    </span>
                    <span className="mt-1 text-xs font-semibold opacity-90">
                      {done ? 'تم بحمد الله ✓' : 'اضغط للعدّ'}
                    </span>
                  </button>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-150 ${
                        done ? 'bg-[#2E9E6B]' : 'bg-[#14533D] dark:bg-[#D4AF37]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Navigation & Actions Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/75 pt-4 dark:border-white/10">
                    <button
                      type="button"
                      data-testid="adhkar-focus-prev"
                      onClick={() =>
                        setFocusIndex((idx) =>
                          idx === 0 ? displayedAdhkarItems.length - 1 : idx - 1
                        )
                      }
                      className="btn-secondary inline-flex min-h-[42px] items-center gap-1 rounded-xl px-3.5 text-xs font-bold"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      <span>السابق</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {current > 0 && (
                        <button
                          type="button"
                          onClick={() => onResetSingleDhikr(item.id)}
                          aria-label="إعادة عدّاد هذا الذكر"
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          void handleCopyText(item.id, item.text);
                        }}
                        aria-label="نسخ الذكر"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-4 w-4 text-[#2E9E6B]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadDhikrOrNameCardPng({
                            badge: 'حصن المسلم',
                            title: item.title || 'ذكر مأثور',
                            mainText: item.text,
                            subtitle: item.virtue || sourceLabel,
                            filePrefix: `dhikr-${item.id}`,
                          })
                        }
                        aria-label="حفظ الذكر كصورة PNG"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <WhatsAppShareButton
                        variant="icon"
                        ariaLabel={`مشاركة الذكر على واتساب${item.title ? `: ${item.title}` : ''}`}
                        text={formatDuaOrDhikrForShare({
                          title: item.title,
                          text: item.text,
                          sourceOrVirtue: item.virtue || sourceLabel,
                        })}
                      />
                    </div>

                    <button
                      type="button"
                      data-testid="adhkar-focus-next"
                      onClick={() =>
                        setFocusIndex(
                          (idx) => (idx + 1) % displayedAdhkarItems.length
                        )
                      }
                      className="btn-primary inline-flex min-h-[42px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              );
            })()
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {displayedAdhkarItems.map((item) => {
                const current = adhkarCounts[item.id] ?? 0;
                const done = current >= item.count;
                const isFav = favoriteDhikrIds.includes(item.id);
                const sourceLabel = getDhikrSource(item);
                return (
                  <article
                    key={item.id}
                    className={`flex flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-150 ${
                      done
                        ? 'border-[#2E9E6B]/35 bg-[#2E9E6B]/8 opacity-90'
                        : 'sanctuary-card hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid={`dhikr-card-${item.id}`}
                      onClick={() => handleDhikrTap(item.id, item.count)}
                      className="touch-manipulation flex-1 cursor-pointer p-5 pb-4 text-right transition-transform active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                          {item.title || 'ذكر مأثور'}
                        </span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#124E39] dark:text-[#4AD295]">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>تم</span>
                          </span>
                        )}
                      </div>
                      <p
                        className="font-quran mt-2.5 leading-[2.1] text-[#15241F] dark:text-[#F4EFE4]"
                        style={{
                          fontSize: `${Math.min(24, Math.max(19, fontSize - 2))}px`,
                        }}
                      >
                        {item.text}
                      </p>
                      {item.virtue && (
                        <p className="mt-2.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                          {item.virtue}
                        </p>
                      )}
                      <p className="mt-1.5 text-[11px] font-medium text-[#14533D]/75 dark:text-[#E9CE78]/75">
                        {sourceLabel}
                      </p>
                    </button>

                    <div className="flex items-center justify-between gap-1.5 border-t border-[#E6DEC8]/75 px-4 py-2.5 text-xs font-semibold tabular-nums dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleDhikrTap(item.id, item.count)}
                        className="touch-manipulation flex flex-1 cursor-pointer items-center justify-between gap-2 pl-2 text-right"
                      >
                        <span className="text-[#586A63] dark:text-[#98ACA5]">
                          {done ? 'أُتم بحمد الله' : 'اضغط للعدّ'}
                        </span>
                        <span
                          className={
                            done
                              ? 'text-[#124E39] dark:text-[#4AD295]'
                              : 'text-[#124E39] dark:text-[#E9CE78]'
                          }
                        >
                          {formatArabicNumber(current)} /{' '}
                          {formatArabicNumber(item.count)}
                        </span>
                      </button>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleSpeakToggle(item.id, item.text)}
                          aria-label={`استماع إلى ${item.title || 'الذكر'}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            speakingId === item.id
                              ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid={`dhikr-fav-${item.id}`}
                          onClick={() => onToggleFavoriteDhikr(item.id)}
                          aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            isFav
                              ? 'text-[#D4AF37]'
                              : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10'
                          }`}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={isFav ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void handleCopyText(item.id, item.text);
                          }}
                          aria-label={`نسخ ${item.title || 'الذكر'}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                        >
                          {copiedId === item.id ? (
                            <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                        {current > 0 && (
                          <button
                            type="button"
                            onClick={() => onResetSingleDhikr(item.id)}
                            aria-label="إعادة عدّاد هذا الذكر"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            downloadDhikrOrNameCardPng({
                              badge: 'حصن المسلم',
                              title: item.title || 'ذكر مأثور',
                              mainText: item.text,
                              subtitle: item.virtue || sourceLabel,
                              filePrefix: `dhikr-${item.id}`,
                            })
                          }
                          aria-label={`حفظ ${item.title || 'الذكر'} كصورة`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <WhatsAppShareButton
                          variant="icon"
                          ariaLabel={`مشاركة الذكر على واتساب${item.title ? `: ${item.title}` : ''}`}
                          text={formatDuaOrDhikrForShare({
                            title: item.title,
                            text: item.text,
                            sourceOrVirtue: item.virtue || sourceLabel,
                          })}
                        />
                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomDhikr(item.id)}
                            aria-label={`حذف ${item.title || 'الذكر'}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:text-red-500 dark:text-[#98ACA5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 1B: Situational Adhkar, Paradise Treasures & Daily Revived Sunnah */}
      {effectiveSection === 'situations' && (
        <SituationalAndTreasuresPanel
          todayCairo={todayCairo}
          paradiseTreasures={todayLog.paradise_treasures}
          revivedSunnahDone={todayLog.revived_sunnah_done ?? []}
          onIncrementTreasure={(key) => onIncrementParadiseTreasure?.(key)}
          onToggleRevivedSunnah={(id) => onToggleRevivedSunnah?.(id)}
          hapticsEnabled={hapticsEnabled}
          soundEnabled={soundEnabled}
          tasbihTone={tasbihTone}
        />
      )}

      {/* SECTION 2: Unified Free Electronic Tasbih + Post-Prayer 33-33-33-1 */}
      {effectiveSection === 'tasbih' && (
        <FreeTasbihView
          items={tasbihItems}
          onIncrementItem={onIncrementTasbih}
          onResetItemRound={onResetTasbihRound}
          onAddCustomItem={onAddCustomTasbih}
          onDeleteCustomItem={onDeleteCustomTasbih}
          onUpdateItemTarget={onUpdateTasbihTarget}
          hapticsEnabled={hapticsEnabled}
          soundEnabled={soundEnabled}
          tasbihTone={tasbihTone}
          onChangeTasbihTone={onChangeTasbihTone}
        />
      )}

      {/* SECTION 3: Comprehensive Ruqyah Shar'iyyah Master Section */}
      {effectiveSection === 'ruqyah' && (
        <RuqyahMasterSection
          todayCairo={todayCairo}
          todayLog={todayLog}
          reciter={reciter}
          fontSize={fontSize}
          bookmarks={bookmarks}
          ruqyahProgram={ruqyahProgram}
          onSelectRuqyahProgram={onSelectRuqyahProgram ?? (() => {})}
          onChangeRuqyahTargetDays={onChangeRuqyahTargetDays ?? (() => {})}
          onToggleRuqyahProgramToday={onToggleRuqyahProgramToday ?? (() => {})}
          onResetRuqyahProgram={onResetRuqyahProgram ?? (() => {})}
          onHandleDhikrTap={(id, maxCount) => handleDhikrTap(id, maxCount, false)}
          onResetRuqyahDuas={onResetRuqyahDuas}
          onToggleExtraDone={onToggleExtraDone}
          onSaveBookmark={onSaveBookmark}
          onOpenFocusPassage={onOpenFocusPassage}
          engineState={engineState}
          modes={modes}
          onChangeMode={onChangeMode}
          onStartOrToggle={onStartOrToggle}
          onPlayVerseAt={onPlayVerseAt}
          onSkipRepeat={onSkipRepeat}
          onReplayVerse={onReplayVerse}
          onStop={onStop}
          onJumpToDuasSection={onJumpToDuasSection}
        />
      )}

      {/* SECTION 4: 99 Names of Allah Master Section */}
      {effectiveSection === 'names' && (
        <NamesOfAllahMasterSection
          todayCairo={todayCairo}
          reflectedNameNumbers={reflectedNameNumbers}
          favoriteNameNumbers={favoriteNameNumbers}
          onToggleReflectedName={onToggleReflectedName}
          onToggleFavoriteName={onToggleFavoriteName}
          onSaveComposedDuaToJournal={onSaveComposedDuaToJournal}
          onJumpToDuasSection={onJumpToDuasSection}
        />
      )}
    </div>
  );
};
