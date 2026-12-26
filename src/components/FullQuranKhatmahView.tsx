import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookMarked,
  BookOpen,
  Check,
  CloudDownload,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  Loader2,
  NotebookPen,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { HIZB_CATALOG } from '../data/mushafExtendedData';
import { JUZ_CATALOG } from '../data/mushafMetadata';
import { FEATURED_SURAH_NUMBERS, SURAH_CATALOG } from '../data/surahCatalog';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import {
  fetchAnySurah,
  fetchSurahTafsir,
  getCachedAnySurah,
  getCachedSurahTafsir,
  searchQuranAcrossSurahs,
  type QuranSearchHit,
} from '../services/quranService';
import type {
  BookmarkColor,
  DailyWirdLog,
  ExtendedPassageKey,
  HifzProgressMap,
  KhatmahProgress,
  MushafPaperTheme,
  MushafViewMode,
  PlaybackSpeedRate,
  QuranPassage,
  ReadingBookmarks,
  ReadingFontFamily,
  ReciterId,
  SleepTimerMode,
  SurahHifzRecord,
  SurahMeta,
  TafsirEditionKey,
  VerseAnnotation,
} from '../types/wird';
import {
  normalizeArabicForSearch,
  TOTAL_MUSHAF_PAGES,
} from '../utils/islamicToolsLogic';
import {
  BOOKMARK_COLOR_META,
  computeHifzSummary,
  findSurahForPage,
  TOTAL_QURAN_AYAHS,
} from '../utils/mushafLogic';
import {
  filterSurahsByCategory,
  getCachedOfflineSurahNumbers,
  type SurahFilterKey,
} from '../utils/mushafMasterLogic';
import { formatAyahForShare } from '../utils/shareUtils';
import { formatArabicNumber, isCairoFriday } from '../utils/wirdLogic';
import { LearnQuranFromZeroView } from './LearnQuranFromZeroView';
import { MushafKhatmahCard } from './MushafKhatmahCard';
import { MushafSurahReader } from './MushafSurahReader';
import { MushafTopicsAndSajdahView } from './MushafTopicsAndSajdahView';
import { PrivacyPinGate } from './PrivacyPinGate';
import { SectionSanctuaryHero } from './SectionSanctuaryHero';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export type MushafDirectoryTab =
  | 'surahs'
  | 'learn_zero'
  | 'juz'
  | 'pages'
  | 'topics_sajdah'
  | 'hifz';

interface FullQuranKhatmahViewProps {
  initialSurahNumber?: number | null;
  initialDirectoryTab?: MushafDirectoryTab;
  initialTopicsSubTab?: 'topics' | 'sajdah';
  todayCairo: string;
  todayLog: DailyWirdLog;
  khatmah: KhatmahProgress;
  onUpdateKhatmah: (patch: Partial<KhatmahProgress>) => void;
  onCompleteKhatmah: () => void;
  reciter: ReciterId;
  onChangeReciter: (reciter: ReciterId) => void;
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  readingFont?: ReadingFontFamily;
  onChangeReadingFont?: (font: ReadingFontFamily) => void;
  viewMode: MushafViewMode;
  paperTheme: MushafPaperTheme;
  onChangeViewMode: (mode: MushafViewMode) => void;
  onChangePaperTheme: (theme: MushafPaperTheme) => void;
  bookmarks: ReadingBookmarks;
  onSaveMushafBookmark: (surahNumber: number, verseIndex: number) => void;
  hifzProgress: HifzProgressMap;
  onUpdateSurahHifz: (
    surahNumber: number,
    record: Partial<SurahHifzRecord>
  ) => void;
  verseAnnotations: Record<string, VerseAnnotation>;
  onUpsertVerseAnnotation: (annotation: VerseAnnotation) => void;
  onDeleteVerseAnnotation: (id: string) => void;
  onToggleExtraDone: (field: 'ruqyah_done' | 'mulk_done' | 'kahf_done') => void;
  onOpenFocusPassage: (passage: QuranPassage) => void;
  engineState: RepeatEngineState;
  modes: Partial<Record<ExtendedPassageKey, PlaybackMode>>;
  onChangeMode: (key: ExtendedPassageKey, mode: PlaybackMode) => void;
  onSetPlaybackRate: (rate: PlaybackSpeedRate) => void;
  onSetSleepTimer: (mode: SleepTimerMode) => void;
  onStartOrToggle: (passage: QuranPassage, startIndex?: number) => void;
  onPlayVerseAt: (passage: QuranPassage, index: number) => void;
  onStartRangeLoop: (
    passage: QuranPassage,
    startIndex: number,
    endIndex: number,
    totalLoops: number
  ) => void;
  onClearRangeLoop: () => void;
  onSkipRepeat: () => void;
  onReplayVerse: () => void;
  onStop: () => void;
  beginnerStageIds: string[];
  onToggleBeginnerStage: (stageId: string) => void;
  privacyPinHash?: string | null;
  isPrivacyUnlocked?: boolean;
  onUnlockPrivacy?: () => void;
}

const DIRECTORY_TABS: Array<{
  id: MushafDirectoryTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'surahs', label: 'السور (١١٤)', icon: BookOpen },
  { id: 'learn_zero', label: 'تعلّم من الصفر', icon: GraduationCap },
  { id: 'juz', label: 'الأجزاء والأحزاب', icon: Layers },
  { id: 'pages', label: 'الصفحات (٦٠٤)', icon: FileText },
  { id: 'topics_sajdah', label: 'موضوعات وسجدات', icon: Compass },
  { id: 'hifz', label: 'الحفظ وتدبّري', icon: NotebookPen },
];

const SURAH_FILTER_CHIPS: Array<{ id: SurahFilterKey; label: string }> = [
  { id: 'all', label: 'الكل (١١٤)' },
  { id: 'makki', label: 'مكية' },
  { id: 'madani', label: 'مدنية' },
  { id: 'mufassal', label: 'قصار السور (المُفصَّل)' },
  { id: 'memorized', label: 'محفوظة' },
  { id: 'in_progress', label: 'قيد الحفظ' },
];

const ESSENTIAL_OFFLINE_SURAH_NUMBERS = [
  1, 18, 36, 55, 56, 67, 108, 109, 110, 111, 112, 113, 114,
];

const BOOKMARK_FILTER_OPTIONS: Array<{
  id: 'all' | BookmarkColor;
  label: string;
}> = [
  { id: 'all', label: 'الكل' },
  { id: 'gold', label: 'ذهبي' },
  { id: 'emerald', label: 'زمردي' },
  { id: 'sky', label: 'سماوي' },
  { id: 'rose', label: 'وردي' },
];

export const FullQuranKhatmahView: React.FC<FullQuranKhatmahViewProps> = ({
  initialSurahNumber = null,
  initialDirectoryTab = 'surahs',
  initialTopicsSubTab = 'topics',
  todayCairo,
  todayLog,
  khatmah,
  onUpdateKhatmah,
  onCompleteKhatmah,
  reciter,
  onChangeReciter,
  fontSize,
  onChangeFontSize,
  readingFont = 'amiri',
  onChangeReadingFont,
  viewMode,
  paperTheme,
  onChangeViewMode,
  onChangePaperTheme,
  bookmarks,
  onSaveMushafBookmark,
  hifzProgress,
  onUpdateSurahHifz,
  verseAnnotations,
  onUpsertVerseAnnotation,
  onDeleteVerseAnnotation,
  onToggleExtraDone,
  onOpenFocusPassage,
  engineState,
  modes,
  onChangeMode,
  onSetPlaybackRate,
  onSetSleepTimer,
  onStartOrToggle,
  onPlayVerseAt,
  onStartRangeLoop,
  onClearRangeLoop,
  onSkipRepeat,
  onReplayVerse,
  onStop,
  beginnerStageIds,
  onToggleBeginnerStage,
  privacyPinHash = null,
  isPrivacyUnlocked = true,
  onUnlockPrivacy = () => {},
}) => {
  const fridayNow = isCairoFriday();
  const [directoryTab, setDirectoryTab] =
    useState<MushafDirectoryTab>(initialDirectoryTab);
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(
    initialSurahNumber
  );
  const [targetAyahNum, setTargetAyahNum] = useState<number | null>(null);
  const [openInBeginnerCoach, setOpenInBeginnerCoach] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [surahFilter, setSurahFilter] = useState<SurahFilterKey>('all');
  const [juzOrHizbView, setJuzOrHizbView] = useState<'juz' | 'hizb'>('juz');

  // Offline cached Surah numbers indicator + batch caching progress
  const [cachedOfflineSurahs, setCachedOfflineSurahs] = useState<Set<number>>(
    () => getCachedOfflineSurahNumbers()
  );
  const [batchCaching, setBatchCaching] = useState(false);
  const [batchCacheProgress, setBatchCacheProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  // Hybrid full-Quran keyword search state
  const [verseSearchHits, setVerseSearchHits] = useState<QuranSearchHit[]>([]);
  const [verseSearchLoading, setVerseSearchLoading] = useState(false);
  const [verseSearchRanFor, setVerseSearchRanFor] = useState<string | null>(
    null
  );
  const [verseSearchOnline, setVerseSearchOnline] = useState(false);

  // Page navigator state
  const [pageInput, setPageInput] = useState<number>(khatmah.currentPage || 1);

  // Hifz & Tadabbur hub color filter
  const [annotationFilter, setAnnotationFilter] = useState<
    'all' | BookmarkColor
  >('all');

  // Open Surah passage & Multi-Tafsir state
  const [surahPassage, setSurahPassage] = useState<QuranPassage | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tafsirEdition, setTafsirEdition] =
    useState<TafsirEditionKey>('muyassar');
  const [tafsirMap, setTafsirMap] = useState<Record<number, string> | null>(
    null
  );
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSurahNumber) {
      setSelectedSurahNum(initialSurahNumber);
      setTargetAyahNum(null);
      setOpenInBeginnerCoach(false);
    }
  }, [initialSurahNumber]);

  const selectedMeta: SurahMeta | null = useMemo(() => {
    if (!selectedSurahNum) return null;
    return SURAH_CATALOG.find((s) => s.number === selectedSurahNum) ?? null;
  }, [selectedSurahNum]);

  // Hydrate cached Tafsir immediately on Surah open or edition change
  useEffect(() => {
    setTafsirError(null);
    if (!selectedMeta) {
      setTafsirMap(null);
      return;
    }
    setTafsirMap(getCachedSurahTafsir(selectedMeta.number, tafsirEdition));
  }, [selectedMeta, tafsirEdition]);

  // Hydrate & fetch open Surah Uthmani text + reciter audio
  useEffect(() => {
    if (!selectedMeta) {
      setSurahPassage(null);
      setLoading(false);
      setErrorMsg(null);
      return;
    }

    let cancelled = false;
    const cached = getCachedAnySurah(selectedMeta.number, reciter);
    if (cached) {
      setSurahPassage(cached);
      setLoading(false);
      setErrorMsg(null);
    } else {
      setSurahPassage(null);
      setLoading(true);
      setErrorMsg(null);
    }

    void fetchAnySurah(
      selectedMeta.number,
      selectedMeta.name,
      selectedMeta.ayahCount,
      selectedMeta.revelationType,
      reciter
    )
      .then((loaded) => {
        if (!cancelled) {
          setSurahPassage(loaded);
          setLoading(false);
          setErrorMsg(null);
          setCachedOfflineSurahs(getCachedOfflineSurahNumbers());
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoading(false);
          if (!cached) {
            setErrorMsg(
              err instanceof Error ? err.message : 'تعذّر تحميل السورة الآن.'
            );
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMeta, reciter]);

  const handleRequestTafsir = async (
    ayahNum: number,
    requestedEdition?: TafsirEditionKey
  ) => {
    if (!selectedMeta) return;
    const activeEd = requestedEdition ?? tafsirEdition;
    const cached = getCachedSurahTafsir(selectedMeta.number, activeEd);
    if (cached && cached[ayahNum]) {
      setTafsirMap(cached);
      return;
    }
    setTafsirLoading(true);
    setTafsirError(null);
    try {
      const loaded = await fetchSurahTafsir(selectedMeta.number, activeEd);
      setTafsirMap(loaded);
    } catch (err: unknown) {
      setTafsirError(
        err instanceof Error
          ? err.message
          : 'تعذّر تحميل التفسير الآن؛ تأكد من الاتصال بالإنترنت للتحميل لأول مرة.'
      );
    } finally {
      setTafsirLoading(false);
    }
  };

  const openSurahAt = (
    surahNumber: number,
    ayahNumber?: number,
    beginnerCoach = false
  ) => {
    setSelectedSurahNum(surahNumber);
    setTargetAyahNum(ayahNumber && ayahNumber > 1 ? ayahNumber : null);
    setOpenInBeginnerCoach(beginnerCoach);
    if (!ayahNumber || ayahNumber <= 1) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleCacheEssentialSurahsOffline = async () => {
    if (batchCaching) return;
    setBatchCaching(true);
    setBatchCacheProgress({
      done: 0,
      total: ESSENTIAL_OFFLINE_SURAH_NUMBERS.length,
    });
    let done = 0;
    try {
      for (const sNum of ESSENTIAL_OFFLINE_SURAH_NUMBERS) {
        const meta = SURAH_CATALOG.find((s) => s.number === sNum);
        if (meta) {
          try {
            await fetchAnySurah(
              meta.number,
              meta.name,
              meta.ayahCount,
              meta.revelationType,
              reciter
            );
          } catch {
            // Skip individual offline errors cleanly
          }
        }
        done += 1;
        setBatchCacheProgress({
          done,
          total: ESSENTIAL_OFFLINE_SURAH_NUMBERS.length,
        });
      }
      setCachedOfflineSurahs(getCachedOfflineSurahNumbers());
    } finally {
      setBatchCaching(false);
    }
  };

  const handleRunQuranWordSearch = async () => {
    const trimmed = searchQuery.trim();
    if (normalizeArabicForSearch(trimmed).length < 2) return;
    setVerseSearchLoading(true);
    try {
      const result = await searchQuranAcrossSurahs(trimmed);
      setVerseSearchHits(result.hits);
      setVerseSearchOnline(result.searchedOnline);
      setVerseSearchRanFor(trimmed);
    } finally {
      setVerseSearchLoading(false);
    }
  };

  const filteredSurahs = useMemo(() => {
    const byCategory = filterSurahsByCategory(
      SURAH_CATALOG,
      surahFilter,
      hifzProgress
    );
    const q = normalizeArabicForSearch(searchQuery);
    if (!q) return byCategory;
    return byCategory.filter(
      (s) =>
        normalizeArabicForSearch(s.name).includes(q) ||
        normalizeArabicForSearch(`سورة ${s.name}`).includes(q) ||
        String(s.number) === q
    );
  }, [searchQuery, surahFilter, hifzProgress]);

  const featuredSurahs = useMemo(
    () =>
      FEATURED_SURAH_NUMBERS.map((n) =>
        SURAH_CATALOG.find((s) => s.number === n)
      ).filter((s): s is SurahMeta => Boolean(s)),
    []
  );

  const bookmarkedSurahMeta = useMemo(() => {
    if (!bookmarks.mushaf) return null;
    return (
      SURAH_CATALOG.find((s) => s.number === bookmarks.mushaf?.surahNumber) ??
      null
    );
  }, [bookmarks.mushaf]);

  const hifzSummary = useMemo(
    () => computeHifzSummary(hifzProgress),
    [hifzProgress]
  );

  const pageMatchedSurah = useMemo(
    () => findSurahForPage(pageInput),
    [pageInput]
  );

  const filteredAnnotations = useMemo(() => {
    const all = Object.values(verseAnnotations).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    if (annotationFilter === 'all') return all;
    return all.filter((a) => a.color === annotationFilter);
  }, [verseAnnotations, annotationFilter]);

  // ==================== SURAH READER MODE ====================
  if (selectedMeta) {
    return (
      <MushafSurahReader
        surahMeta={selectedMeta}
        surahPassage={surahPassage}
        loading={loading}
        errorMsg={errorMsg}
        initialTargetAyah={targetAyahNum}
        initialBeginnerCoach={openInBeginnerCoach}
        todayCairo={todayCairo}
        todayLog={todayLog}
        khatmah={khatmah}
        reciter={reciter}
        fontSize={fontSize}
        readingFont={readingFont}
        onChangeReadingFont={onChangeReadingFont}
        viewMode={viewMode}
        paperTheme={paperTheme}
        bookmarks={bookmarks}
        surahHifz={hifzProgress[selectedMeta.number]}
        verseAnnotations={verseAnnotations}
        tafsirEdition={tafsirEdition}
        onChangeTafsirEdition={setTafsirEdition}
        tafsirMap={tafsirMap}
        tafsirLoading={tafsirLoading}
        tafsirError={tafsirError}
        onRequestTafsir={handleRequestTafsir}
        onBack={() => {
          setSelectedSurahNum(null);
          setTargetAyahNum(null);
          setOpenInBeginnerCoach(false);
        }}
        onNavigateSurah={(nextSurahNum) => {
          setSelectedSurahNum(nextSurahNum);
          setTargetAyahNum(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onUpdateKhatmah={onUpdateKhatmah}
        onChangeViewMode={onChangeViewMode}
        onChangePaperTheme={onChangePaperTheme}
        onChangeFontSize={onChangeFontSize}
        onChangeReciter={onChangeReciter}
        onSaveMushafBookmark={onSaveMushafBookmark}
        onUpdateSurahHifz={onUpdateSurahHifz}
        onUpsertVerseAnnotation={onUpsertVerseAnnotation}
        onDeleteVerseAnnotation={onDeleteVerseAnnotation}
        onToggleExtraDone={onToggleExtraDone}
        onOpenFocusPassage={onOpenFocusPassage}
        engineState={engineState}
        modes={modes}
        onChangeMode={onChangeMode}
        onSetPlaybackRate={onSetPlaybackRate}
        onSetSleepTimer={onSetSleepTimer}
        onStartOrToggle={onStartOrToggle}
        onPlayVerseAt={onPlayVerseAt}
        onStartRangeLoop={onStartRangeLoop}
        onClearRangeLoop={onClearRangeLoop}
        onSkipRepeat={onSkipRepeat}
        onReplayVerse={onReplayVerse}
        onStop={onStop}
      />
    );
  }

  // ==================== MUSHAF HUB & 6-TAB DIRECTORY ====================
  const khatmahPct = Math.min(
    100,
    Math.round((khatmah.currentPage / TOTAL_MUSHAF_PAGES) * 100)
  );
  const resumeSurahMeta =
    bookmarkedSurahMeta ?? findSurahForPage(khatmah.currentPage || 1);

  return (
    <div className="animate-view-enter space-y-3.5 sm:space-y-5">
      {/* Compact Mushaf Sanctuary Hero */}
      <SectionSanctuaryHero
        testId="mushaf-sanctuary-hero"
        eyebrow="المصحف الشريف · القراءة والحفظ"
        title="كتاب الله بين يديك بصفاءٍ وخشوع"
        subtitle="مصحف كامل بالرسم العثماني مع التفسير، ٦ قراء، مسار تعلّم من الصفر، وخطة ختمة ذكية."
        metaItems={[
          '١١٤ سورة',
          '٣٠ جزءاً',
          `ص ${formatArabicNumber(khatmah.currentPage)} / ${formatArabicNumber(TOTAL_MUSHAF_PAGES)}`,
          `${formatArabicNumber(hifzSummary.memorizedSurahs)} محفوظة`,
        ]}
        ring={{
          percentage: khatmahPct,
          valueLabel: `${formatArabicNumber(khatmahPct)}٪`,
          caption: 'تقدّم الختمة',
          subcaption: `ص ${formatArabicNumber(khatmah.currentPage)} / ${formatArabicNumber(TOTAL_MUSHAF_PAGES)}`,
        }}
        primaryAction={{
          label: bookmarkedSurahMeta
            ? `متابعة ${bookmarkedSurahMeta.name}`
            : `متابعة ${resumeSurahMeta.name}`,
          icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
          testId: 'mushaf-hero-resume-btn',
          onClick: () =>
            openSurahAt(
              resumeSurahMeta.number,
              bookmarks.mushaf &&
                bookmarks.mushaf.surahNumber === resumeSurahMeta.number
                ? bookmarks.mushaf.verseIndex + 1
                : undefined
            ),
        }}
        secondaryAction={{
          label: 'تعلّم من الصفر',
          icon: <GraduationCap className="h-4 w-4" aria-hidden="true" />,
          onClick: () => setDirectoryTab('learn_zero'),
        }}
        tabsAriaLabel="فهرس المصحف الشريف"
        tabGridClassName="grid-cols-3 lg:grid-cols-6"
        activeTabId={directoryTab}
        onSelectTab={(id) => setDirectoryTab(id as MushafDirectoryTab)}
        tabs={DIRECTORY_TABS.map((tab) => {
          const Icon = tab.icon;
          return {
            id: tab.id,
            label: tab.label,
            testId: `mushaf-tab-${tab.id}`,
            icon: <Icon className="hidden h-3.5 w-3.5 shrink-0 sm:inline" aria-hidden="true" />,
          };
        })}
      />

      {/* Flexible Smart Khatmah Card */}
      <MushafKhatmahCard
        khatmah={khatmah}
        todayCairo={todayCairo}
        bookmarks={bookmarks}
        bookmarkedSurahMeta={bookmarkedSurahMeta}
        onUpdateKhatmah={onUpdateKhatmah}
        onCompleteKhatmah={onCompleteKhatmah}
        onOpenSurah={openSurahAt}
      />

      {/* ==================== TAB 1: SURAHS (114) + HYBRID SEARCH ==================== */}
      {directoryTab === 'surahs' && (
        <div className="animate-panel-enter space-y-4 sm:space-y-5">
          {/* Quick Featured Daily/Weekly Surahs */}
          <section aria-label="السور المباركة والمفضلة">
            <h3 className="mb-2 text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
              السور المباركة المتكررة في اليوم والأسبوع
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {featuredSurahs.map((surah) => {
                const note =
                  surah.number === 67
                    ? todayLog.mulk_done
                      ? 'تمت اليوم ✓'
                      : 'قبل النوم'
                    : surah.number === 18
                      ? todayLog.kahf_done
                        ? 'تمت اليوم ✓'
                        : fridayNow
                          ? 'سُنّة اليوم'
                          : 'يوم الجمعة'
                      : `${formatArabicNumber(surah.ayahCount)} آية`;
                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => openSurahAt(surah.number)}
                    className="sanctuary-card flex min-h-[58px] flex-col justify-between rounded-2xl p-3 text-right transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/70"
                  >
                    <span className="text-sm font-bold text-[#15241F] dark:text-[#E9CE78]">
                      سورة {surah.name}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                      {note}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Searchable 114-Surah Directory + Full-Quran Keyword Search */}
          <section
            aria-labelledby="surah-directory-heading"
            className="sanctuary-card rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="surah-directory-heading"
                  className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]"
                >
                  المصحف الشريف الكامل (١١٤ سورة)
                </h2>
                <p className="mt-0.5 text-[11px] text-[#586A63] sm:text-xs dark:text-[#98ACA5]">
                  بوضع المصحف المزخرف، التفسير الميسّر، ٦ قراء، وتكرار المقاطع للحفظ
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[390px] sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    data-testid="surah-search-input"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (!e.target.value.trim()) {
                        setVerseSearchHits([]);
                        setVerseSearchRanFor(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        void handleRunQuranWordSearch();
                      }
                    }}
                    placeholder="ابحث باسم سورة أو كلمة..."
                    aria-label="ابحث في سور وآيات القرآن الكريم"
                    className="min-h-[44px] w-full rounded-2xl border border-[#E4DAC2] bg-[#FBF8F1] pr-10 pl-3 text-sm text-[#15241F] dark:border-white/10 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
                  />
                </div>
                <button
                  type="button"
                  data-testid="search-quran-verses-btn"
                  disabled={
                    verseSearchLoading ||
                    normalizeArabicForSearch(searchQuery).length < 2
                  }
                  onClick={() => void handleRunQuranWordSearch()}
                  className="btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-bold disabled:opacity-45"
                >
                  {verseSearchLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>بحث بالآيات</span>
                </button>
              </div>
            </div>

            {/* Full-Quran Verse Search Hits Panel */}
            {verseSearchRanFor && (
              <div
                data-testid="quran-verse-search-results"
                className="mt-4 rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 dark:bg-[#0B1916]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                    نتائج البحث عن «{verseSearchRanFor}» (
                    {formatArabicNumber(verseSearchHits.length)} آية
                    {verseSearchOnline ? ' · شامل للمصحف' : ' · من السور المحفوظة'})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVerseSearchHits([]);
                      setVerseSearchRanFor(null);
                    }}
                    className="text-xs font-semibold text-[#586A63] hover:underline dark:text-[#98ACA5]"
                  >
                    إخفاء النتائج
                  </button>
                </div>

                {verseSearchHits.length === 0 ? (
                  <p className="mt-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
                    لم يُعثر على آيات مطابقة لهذه الكلمة. جرّب كلمة أخرى دون تشكيل.
                  </p>
                ) : (
                  <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                    {verseSearchHits.map((hit) => (
                      <button
                        key={`${hit.surahNumber}:${hit.ayahNumber}`}
                        type="button"
                        onClick={() =>
                          openSurahAt(hit.surahNumber, hit.ayahNumber)
                        }
                        className="block w-full rounded-xl border border-[#E4DAC2] bg-white p-3 text-right transition-colors hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#10211D]"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                          <span>
                            سورة {hit.surahName} — الآية{' '}
                            {formatArabicNumber(hit.ayahNumber)}
                          </span>
                          <span className="opacity-75">اضغط للفتح ←</span>
                        </div>
                        <p className="font-quran mt-1 text-base leading-[1.9] text-[#15241F] dark:text-[#F4EFE4]">
                          {hit.text}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Surah Category Filter Chips + Batch Offline Save */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-3.5 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-1.5">
                {SURAH_FILTER_CHIPS.map((chip) => {
                  const active = surahFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      data-testid={`surah-filter-${chip.id}`}
                      onClick={() => setSurahFilter(chip.id)}
                      className={`min-h-[34px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081311]'
                          : 'btn-secondary'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="batch-cache-offline-surahs-btn"
                disabled={batchCaching}
                onClick={() => void handleCacheEssentialSurahsOffline()}
                className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold disabled:opacity-60"
              >
                {batchCaching ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span className="tabular-nums">
                      جاري الحفظ ({formatArabicNumber(batchCacheProgress?.done ?? 0)}/
                      {formatArabicNumber(
                        batchCacheProgress?.total ??
                          ESSENTIAL_OFFLINE_SURAH_NUMBERS.length
                      )}
                      )
                    </span>
                  </>
                ) : (
                  <>
                    <CloudDownload className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
                    <span>
                      حفظ السور الأساسية أوفلاين (
                      {formatArabicNumber(cachedOfflineSurahs.size)} محفوظة)
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* 114 Surah Grid */}
            {filteredSurahs.length === 0 ? (
              <p className="mt-6 text-center text-sm text-[#586A63] dark:text-[#98ACA5]">
                لا توجد سورة مطابقة لهذا التصنيف أو البحث؛ جرّب اختيار «الكل» أو الضغط على «بحث بالآيات».
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredSurahs.map((surah) => {
                  const hifz = hifzProgress[surah.number];
                  const isOfflineCached = cachedOfflineSurahs.has(surah.number);
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      data-testid={`surah-item-${surah.number}`}
                      onClick={() => openSurahAt(surah.number)}
                      className="flex min-h-[66px] items-center justify-between gap-3 rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] px-4 py-3 text-right transition-all hover:border-[#D4AF37]/60 hover:bg-[#F3EDE0] dark:border-white/10 dark:bg-[#0B1815] dark:hover:bg-[#11241F]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#124E39]/10 text-xs font-bold text-[#124E39] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                          {formatArabicNumber(surah.number)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                              سورة {surah.name}
                            </p>
                            {hifz?.status === 'memorized' && (
                              <span className="shrink-0 rounded-md bg-[#2E9E6B]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#124E39] dark:text-[#6EE7A8]">
                                محفوظة
                              </span>
                            )}
                            {hifz?.status === 'in_progress' && (
                              <span className="shrink-0 rounded-md bg-[#D4AF37]/18 px-1.5 py-0.5 text-[10px] font-bold text-[#8C6A10] dark:text-[#E9CE78]">
                                قيد الحفظ
                              </span>
                            )}
                            {isOfflineCached && (
                              <span
                                title="نص السورة محفوظ على جهازك بدون إنترنت"
                                className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-[#124E39]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#124E39] dark:bg-[#2E9E6B]/18 dark:text-[#6EE7A8]"
                              >
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>أوفلاين</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                            {surah.revelationType} ·{' '}
                            {formatArabicNumber(surah.ayahCount)} آية · ج{' '}
                            {formatArabicNumber(surah.juz)}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                        ص {formatArabicNumber(surah.startPage)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 2: LEARN QURAN FROM ZERO ACADEMY ==================== */}
      {directoryTab === 'learn_zero' && (
        <LearnQuranFromZeroView
          completedStageIds={beginnerStageIds}
          onToggleStageComplete={onToggleBeginnerStage}
          hifzProgress={hifzProgress}
          onStartBeginnerSurah={(surahNum) => openSurahAt(surahNum, 1, true)}
        />
      )}

      {/* ==================== TAB 3: 30 JUZ & 60 HIZB DIRECTORY ==================== */}
      {directoryTab === 'juz' && (
        <section
          data-testid="mushaf-juz-directory"
          aria-label="فهرس الأجزاء الثلاثين والأحزاب الستين"
          className="sanctuary-card animate-panel-enter rounded-3xl p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
                {juzOrHizbView === 'juz'
                  ? 'فهرس الأجزاء الثلاثين للقرآن الكريم'
                  : 'فهرس الأحزاب الستين (٦٠ حزباً)'}
              </h2>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                {juzOrHizbView === 'juz'
                  ? 'اضغط على أي جزء للانتقال مباشرة إلى بداية الجزء والآية الأولى فيه'
                  : 'كل جزء مقسّم إلى حزبَين لتنظيم وِرد القراءة والمراجعة بدقة'}
              </p>
            </div>

            <div className="segmented-track grid w-full grid-cols-2 gap-1 sm:w-auto sm:min-w-[230px]">
              <button
                type="button"
                data-testid="juz-view-toggle-juz"
                onClick={() => setJuzOrHizbView('juz')}
                className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                  juzOrHizbView === 'juz' ? 'segmented-tab-active' : ''
                }`}
              >
                الأجزاء (٣٠)
              </button>
              <button
                type="button"
                data-testid="juz-view-toggle-hizb"
                onClick={() => setJuzOrHizbView('hizb')}
                className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                  juzOrHizbView === 'hizb' ? 'segmented-tab-active' : ''
                }`}
              >
                الأحزاب (٦٠)
              </button>
            </div>
          </div>

          {juzOrHizbView === 'juz' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {JUZ_CATALOG.map((juz) => {
                const startSurahMeta = SURAH_CATALOG.find(
                  (s) => s.number === juz.startSurah
                );
                return (
                  <button
                    key={juz.juz}
                    type="button"
                    data-testid={`juz-item-${juz.juz}`}
                    onClick={() => openSurahAt(juz.startSurah, juz.startAyah)}
                    className="flex min-h-[78px] flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 text-right transition-all hover:border-[#D4AF37]/65 hover:bg-[#F3EDE0] dark:border-white/10 dark:bg-[#0B1815] dark:hover:bg-[#11241F]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#124E39]/12 text-xs font-bold text-[#124E39] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
                          {formatArabicNumber(juz.juz)}
                        </span>
                        <span className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                          {juz.nameAr}
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                        ص {formatArabicNumber(juz.startPage)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-quran truncate text-sm text-[#124E39] dark:text-[#E9CE78]">
                        «{juz.openingPhrase}»
                      </span>
                      <span className="shrink-0 text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                        {startSurahMeta?.name} ({formatArabicNumber(juz.startAyah)})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              data-testid="mushaf-hizb-grid"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {HIZB_CATALOG.map((h) => (
                <button
                  key={h.hizb}
                  type="button"
                  data-testid={`hizb-item-${h.hizb}`}
                  onClick={() => openSurahAt(h.surahNumber)}
                  className="flex min-h-[72px] flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 text-right transition-all hover:border-[#D4AF37]/65 hover:bg-[#F3EDE0] dark:border-white/10 dark:bg-[#0B1815] dark:hover:bg-[#11241F]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D4AF37]/18 text-xs font-bold text-[#8C6A10] tabular-nums dark:text-[#E5C66F]">
                        {formatArabicNumber(h.hizb)}
                      </span>
                      <span className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        الحزب {formatArabicNumber(h.hizb)}
                      </span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                      ج {formatArabicNumber(h.juz)} · ص{' '}
                      {formatArabicNumber(h.approxPage)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                    <span>{h.halfLabel}</span>
                    <span className="font-bold text-[#124E39] dark:text-[#E9CE78]">
                      سورة {h.surahName}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB 3: PAGES (1..604) NAVIGATOR ==================== */}
      {directoryTab === 'pages' && (
        <section
          data-testid="mushaf-pages-directory"
          aria-label="الانتقال برقم الصفحة في مصحف المدينة"
          className="sanctuary-card animate-panel-enter space-y-5 rounded-3xl p-5 sm:p-6"
        >
          <div>
            <h2 className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
              تصفّح مصحف المدينة بالصفحات (١ – ٦٠٤)
            </h2>
            <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
              أدخل رقم الصفحة أو اختر من محطات الأجزاء للفتح المباشر للسورة المقابلة
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-4 sm:grid-cols-2 dark:bg-[#0B1916]">
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                رقم الصفحة (١ إلى ٦٠٤):
                <input
                  type="number"
                  data-testid="mushaf-page-input"
                  min={1}
                  max={TOTAL_MUSHAF_PAGES}
                  value={pageInput}
                  onChange={(e) => {
                    const n = Math.max(
                      1,
                      Math.min(TOTAL_MUSHAF_PAGES, Number(e.target.value) || 1)
                    );
                    setPageInput(n);
                  }}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E4DAC2] bg-white px-4 text-lg font-bold tabular-nums text-[#15241F] dark:border-white/15 dark:bg-[#11231F] dark:text-[#F4EFE4]"
                />
              </label>

              <input
                type="range"
                min={1}
                max={TOTAL_MUSHAF_PAGES}
                value={pageInput}
                onChange={(e) => setPageInput(Number(e.target.value))}
                aria-label="شريط اختيار رقم الصفحة"
                className="w-full accent-[#14533D] dark:accent-[#D4AF37]"
              />
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#10211D]">
              <div>
                <p className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  الموافق لصفحة {formatArabicNumber(pageInput)}
                </p>
                <p className="mt-1 text-lg font-bold text-[#124E39] dark:text-[#E5C66F]">
                  سورة {pageMatchedSurah.name}
                </p>
                <p className="mt-0.5 text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                  {pageMatchedSurah.revelationType} · الجزء{' '}
                  {formatArabicNumber(pageMatchedSurah.juz)} · تبدأ من ص{' '}
                  {formatArabicNumber(pageMatchedSurah.startPage)}
                </p>
              </div>
              <button
                type="button"
                data-testid="open-page-surah-btn"
                onClick={() => openSurahAt(pageMatchedSurah.number)}
                className="btn-primary mt-4 min-h-[44px] w-full rounded-xl text-xs font-bold"
              >
                فتح سورة {pageMatchedSurah.name} للقراءة
              </button>
            </div>
          </div>

          {/* Quick Milestone Pages */}
          <div>
            <p className="mb-2.5 text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
              محطات سريعة في المصحف الشريف:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'الفاتحة (ص ١)', page: 1 },
                { label: 'البقرة (ص ٢)', page: 2 },
                { label: 'الكهف (ص ٢٩٣)', page: 293 },
                { label: 'يس (ص ٤٤٠)', page: 440 },
                { label: 'الرحمن (ص ٥٣١)', page: 531 },
                { label: 'الواقعة (ص ٥٣٤)', page: 534 },
                { label: 'الملك (ص ٥٦٢)', page: 562 },
                { label: 'جزء عمّ (ص ٥٨٢)', page: 582 },
              ].map((m) => (
                <button
                  key={m.page}
                  type="button"
                  onClick={() => {
                    setPageInput(m.page);
                    openSurahAt(findSurahForPage(m.page).number);
                  }}
                  className="btn-secondary min-h-[42px] rounded-xl px-3 text-xs font-bold tabular-nums"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== TAB 5: TOPICS (8) & 15 SAJDAT AL-TILAWAH ==================== */}
      {directoryTab === 'topics_sajdah' && (
        <MushafTopicsAndSajdahView
          initialSubTab={initialTopicsSubTab}
          onOpenSurah={(sNum, ayahNum) => openSurahAt(sNum, ayahNum)}
        />
      )}

      {/* ==================== TAB 6: HIFZ TRACKER + 114-SURAH MAP + TADABBUR ==================== */}
      {directoryTab === 'hifz' && (
        <div
          data-testid="mushaf-hifz-tadabbur-hub"
          className="animate-panel-enter space-y-6"
        >
          {/* Hifz Mastery Summary Card */}
          <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="icon-tile h-10 w-10">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    متابع الحفظ والمراجعة الشخصي
                  </h2>
                  <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                    حدّد حالة الحفظ داخل أي سورة ليُحسب رصيدك ويذكّرك بمراجعة الأقدم
                  </p>
                </div>
              </div>
              <span className="text-2xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                {formatArabicNumber(hifzSummary.percentage)}٪
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#ECE5D5] dark:bg-[#081311]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-200 dark:from-[#E5C66F] dark:to-[#C9A033]"
                style={{ width: `${Math.min(100, hifzSummary.percentage)}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] p-3 dark:border-white/10 dark:bg-[#0B1815]">
                <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                  سور محفوظة
                </p>
                <p
                  data-testid="hifz-memorized-count"
                  className="mt-1 text-lg font-bold text-[#124E39] tabular-nums dark:text-[#6EE7A8]"
                >
                  {formatArabicNumber(hifzSummary.memorizedSurahs)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] p-3 dark:border-white/10 dark:bg-[#0B1815]">
                <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                  قيد الحفظ
                </p>
                <p className="mt-1 text-lg font-bold text-[#8C6A10] tabular-nums dark:text-[#E9CE78]">
                  {formatArabicNumber(hifzSummary.inProgressSurahs)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] p-3 dark:border-white/10 dark:bg-[#0B1815]">
                <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                  آيات محفوظة
                </p>
                <p className="mt-1 text-sm font-bold text-[#15241F] tabular-nums sm:text-base dark:text-[#F4EFE4]">
                  {formatArabicNumber(hifzSummary.memorizedAyahs)} /{' '}
                  {formatArabicNumber(TOTAL_QURAN_AYAHS)}
                </p>
              </div>
            </div>

            {hifzSummary.recommendedReviewSurah && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 p-3.5">
                <div className="flex items-center gap-2">
                  <Sparkles
                    className="h-4 w-4 shrink-0 text-[#C9A033]"
                    aria-hidden="true"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-[#124E39] dark:text-[#E9CE78]">
                      اقتراح مراجعة اليوم: سورة{' '}
                      {hifzSummary.recommendedReviewSurah.name}
                    </p>
                    <p className="text-[#586A63] dark:text-[#B4C4BE]">
                      أقدم سورة محفوظة في سجل مراجعتك لتثبيت الحفظ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openSurahAt(hifzSummary.recommendedReviewSurah!.number)
                  }
                  className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
                >
                  مراجعة الآن
                </button>
              </div>
            )}

            {/* Visual 114-Surah Hifz Map */}
            <div className="mt-5 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  خريطة الحفظ البصرية لـ ١١٤ سورة
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#2E9E6B]" />
                    محفوظة
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#D4AF37]" />
                    قيد الحفظ
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-[#D7CCB4] bg-[#FBF8F1] dark:border-white/20 dark:bg-[#0B1815]" />
                    لم تبدأ
                  </span>
                </div>
              </div>

              <div
                data-testid="hifz-114-surah-map"
                className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 md:grid-cols-12"
              >
                {SURAH_CATALOG.map((surah) => {
                  const rec = hifzProgress[surah.number];
                  const cellClass =
                    rec?.status === 'memorized'
                      ? 'border-[#2E9E6B]/60 bg-[#2E9E6B]/20 text-[#124E39] dark:text-[#6EE7A8]'
                      : rec?.status === 'in_progress'
                        ? 'border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#8C6A10] dark:text-[#F4D983]'
                        : 'border-[#E6DEC8] bg-[#FBF8F1] text-[#586A63] hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#0B1815] dark:text-[#98ACA5]';
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      data-testid={`hifz-map-cell-${surah.number}`}
                      title={`سورة ${surah.name} (${formatArabicNumber(surah.ayahCount)} آية)`}
                      onClick={() => openSurahAt(surah.number)}
                      className={`flex min-h-[42px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-transform hover:scale-105 ${cellClass}`}
                    >
                      <span className="text-[11px] font-bold tabular-nums leading-none">
                        {formatArabicNumber(surah.number)}
                      </span>
                      <span className="mt-0.5 max-w-full truncate text-[9px] font-semibold leading-tight">
                        {surah.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Colored Bookmarks & Personal Tadabbur Notebook */}
          <PrivacyPinGate
            pinHash={privacyPinHash}
            isUnlocked={isPrivacyUnlocked}
            onUnlock={onUnlockPrivacy}
            sectionTitle="علاماتي الملوّنة ودفتر التدبّر"
          >
          <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="icon-tile h-10 w-10">
                  <BookMarked className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    علاماتي الملوّنة ودفتر التدبّر
                  </h2>
                  <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                    جميع الآيات التي علّمتها أو كتبت عليها خواطرك محفوظة على جهازك
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {BOOKMARK_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnnotationFilter(opt.id)}
                    className={`min-h-[34px] rounded-xl border px-3 text-xs font-bold ${
                      annotationFilter === opt.id
                        ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081311]'
                        : 'btn-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredAnnotations.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#D4AF37]/35 bg-[#FBF8F1] p-6 text-center dark:bg-[#0B1815]">
                <Bookmark
                  className="mx-auto h-7 w-7 text-[#C9A033] opacity-70"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  دفتر التدبّر والعلامات فارغ حالياً
                </p>
                <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                  افتح أي سورة واضغط على أي آية لإضافة علامة ملوّنة أو تدوين خاطرة تدبّر
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {filteredAnnotations.map((ann) => {
                  const colorMeta = ann.color
                    ? BOOKMARK_COLOR_META[ann.color]
                    : null;
                  return (
                    <article
                      key={ann.id}
                      data-testid={`saved-annotation-${ann.id}`}
                      className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 dark:border-white/10 dark:bg-[#0B1815]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openSurahAt(ann.surahNumber, ann.ayahNumber)
                          }
                          className="inline-flex items-center gap-2 text-xs font-bold text-[#124E39] hover:underline dark:text-[#E5C66F]"
                        >
                          {colorMeta && (
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${colorMeta.dotClass}`}
                            />
                          )}
                          <span>
                            سورة {ann.surahName} — الآية{' '}
                            {formatArabicNumber(ann.ayahNumber)}
                          </span>
                          {colorMeta && (
                            <span className="opacity-75">
                              ({colorMeta.label})
                            </span>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <WhatsAppShareButton
                            variant="compact"
                            label="واتساب"
                            ariaLabel={`مشاركة الآية وخاطرتك على واتساب`}
                            text={formatAyahForShare({
                              surahTitle: `سورة ${ann.surahName}`,
                              ayahNumber: ann.ayahNumber,
                              verseText: ann.versePreview,
                              tafsir: ann.note,
                            })}
                          />
                          <button
                            type="button"
                            aria-label="حذف العلامة والخاطرة"
                            onClick={() => onDeleteVerseAnnotation(ann.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <p className="font-quran mt-2 text-base leading-[1.9] text-[#15241F] dark:text-[#F4EFE4]">
                        ﴿{ann.versePreview}﴾
                      </p>

                      {ann.note && (
                        <p className="mt-2 rounded-xl border border-[#D4AF37]/25 bg-white px-3 py-2 text-xs leading-[1.85] text-[#4E6059] dark:bg-[#10211D] dark:text-[#D9E2DE]">
                          {ann.note}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
          </PrivacyPinGate>
        </div>
      )}
    </div>
  );
};
