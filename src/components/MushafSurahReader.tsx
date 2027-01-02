import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookMarked,
  BookOpen,
  BookText,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronUp,
  CloudDownload,
  Copy,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  ImageDown,
  Loader2,
  Maximize2,
  Mic,
  Moon,
  NotebookPen,
  PanelTopClose,
  PanelTopOpen,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Search,
  SkipForward,
  Sparkles,
  Speech,
  Square,
  Trash2,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { SAJDAH_DUA_AND_RULING } from '../data/mushafExtendedData';
import { getSurahMaqasid } from '../data/mushafMetadata';
import { BASMALAH_UTHMANI, RECITER_OPTIONS } from '../data/quranFallback';
import type { PlaybackMode, RepeatEngineState } from '../hooks/useRepeatAfterMe';
import {
  downloadSurahAudioOffline,
  getSurahOfflineAudioStatus,
} from '../services/quranService';
import type {
  BookmarkColor,
  DailyWirdLog,
  ExtendedPassageKey,
  HifzStatus,
  KhatmahProgress,
  MushafPaperTheme,
  MushafViewMode,
  PlaybackSpeedRate,
  QuranPassage,
  QuranVerse,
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
  READING_FONT_OPTIONS,
  resolveReadingFontOption,
} from '../utils/readingTypographyLogic';
import { downloadAyahCardPng } from '../utils/ayahCardImageExport';
import { formatVerseAnnotationsForExport } from '../utils/finalMasterLogic';
import { maskVerseForMemorization } from '../utils/islamicToolsLogic';
import {
  BOOKMARK_COLOR_META,
  MUSHAF_PAPER_META,
  searchSurahVerses,
} from '../utils/mushafLogic';
import {
  formatSleepTimerLabel,
  getPrevNextSurah,
  getSajdahAtVerse,
  splitVerseIntoTajweedWords,
  type SimpleTajweedTag,
} from '../utils/mushafMasterLogic';
import { formatAyahForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { MushafReaderReferenceModal } from './MushafReaderReferenceModal';
import { SurahHifzQuizCard } from './SurahHifzQuizCard';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface MushafSurahReaderProps {
  surahMeta: SurahMeta;
  surahPassage: QuranPassage | null;
  loading: boolean;
  errorMsg: string | null;
  initialTargetAyah?: number | null;
  initialBeginnerCoach?: boolean;
  todayCairo: string;
  todayLog: DailyWirdLog;
  khatmah: KhatmahProgress;
  reciter: ReciterId;
  fontSize: number;
  readingFont?: ReadingFontFamily;
  onChangeReadingFont?: (font: ReadingFontFamily) => void;
  viewMode: MushafViewMode;
  paperTheme: MushafPaperTheme;
  bookmarks: ReadingBookmarks;
  surahHifz: SurahHifzRecord | undefined;
  verseAnnotations: Record<string, VerseAnnotation>;
  tafsirEdition: TafsirEditionKey;
  onChangeTafsirEdition: (edition: TafsirEditionKey) => void;
  tafsirMap: Record<number, string> | null;
  tafsirLoading: boolean;
  tafsirError: string | null;
  onRequestTafsir: (ayahNumber: number, edition?: TafsirEditionKey) => Promise<void>;
  onBack: () => void;
  onNavigateSurah: (surahNumber: number) => void;
  onUpdateKhatmah: (patch: Partial<KhatmahProgress>) => void;
  onChangeViewMode: (mode: MushafViewMode) => void;
  onChangePaperTheme: (theme: MushafPaperTheme) => void;
  onChangeFontSize: (size: number) => void;
  onChangeReciter: (reciter: ReciterId) => void;
  onSaveMushafBookmark: (surahNumber: number, verseIndex: number) => void;
  onUpdateSurahHifz: (
    surahNumber: number,
    record: Partial<SurahHifzRecord>
  ) => void;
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
}

const BOOKMARK_COLORS: BookmarkColor[] = ['gold', 'emerald', 'sky', 'rose'];
const PAPER_THEMES: MushafPaperTheme[] = ['default', 'cream', 'night', 'amoled'];
const SPEED_OPTIONS: PlaybackSpeedRate[] = [0.75, 0.85, 1, 1.25, 1.5];
const SLEEP_TIMER_OPTIONS: Array<{ value: SleepTimerMode; label: string }> = [
  { value: 'off', label: 'مؤقّت النوم: إيقاف' },
  { value: 10, label: 'إيقاف بعد ١٠ دقائق' },
  { value: 15, label: 'إيقاف بعد ١٥ دقيقة' },
  { value: 30, label: 'إيقاف بعد ٣٠ دقيقة' },
  { value: 60, label: 'إيقاف بعد ٦٠ دقيقة' },
  { value: 'end_of_surah', label: 'إيقاف عند نهاية السورة' },
];
const TAJWEED_TAG_STYLES: Record<SimpleTajweedTag, string> = {
  normal:
    'border-[#E4DAC2] bg-white text-[#15241F] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F4EFE4]',
  allah:
    'border-[#D4AF37] bg-[#D4AF37]/16 text-[#8C6A10] dark:border-[#E5C66F] dark:bg-[#D4AF37]/20 dark:text-[#E9CE78]',
  madd:
    'border-rose-400/60 bg-rose-500/10 text-rose-800 dark:border-rose-400/50 dark:bg-rose-500/15 dark:text-rose-200',
  ghunnah:
    'border-emerald-500/55 bg-emerald-500/12 text-[#124E39] dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-[#4AD295]',
  qalqalah:
    'border-sky-500/55 bg-sky-500/12 text-sky-900 dark:border-sky-400/50 dark:bg-sky-500/15 dark:text-sky-200',
};
const LOOP_COUNT_OPTIONS = [
  { value: 3, label: '٣ مرات' },
  { value: 5, label: '٥ مرات' },
  { value: 7, label: '٧ مرات' },
  { value: 10, label: '١٠ مرات' },
  { value: 0, label: '∞ مستمر' },
];

export const MushafSurahReader: React.FC<MushafSurahReaderProps> = ({
  surahMeta,
  surahPassage,
  loading,
  errorMsg,
  initialTargetAyah = null,
  initialBeginnerCoach = false,
  todayCairo,
  todayLog,
  khatmah,
  reciter,
  fontSize,
  readingFont = 'amiri',
  onChangeReadingFont,
  viewMode,
  paperTheme,
  bookmarks,
  surahHifz,
  verseAnnotations,
  tafsirEdition,
  onChangeTafsirEdition,
  tafsirMap,
  tafsirLoading,
  tafsirError,
  onRequestTafsir,
  onBack,
  onNavigateSurah,
  onUpdateKhatmah,
  onChangeViewMode,
  onChangePaperTheme,
  onChangeFontSize,
  onChangeReciter,
  onSaveMushafBookmark,
  onUpdateSurahHifz,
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
}) => {
  const maqasid = useMemo(
    () => getSurahMaqasid(surahMeta.number),
    [surahMeta.number]
  );
  const prevNextSurah = useMemo(
    () => getPrevNextSurah(surahMeta.number),
    [surahMeta.number]
  );
  const paper = MUSHAF_PAPER_META[paperTheme];

  const [maqasidOpen, setMaqasidOpen] = useState(false);
  const [inSurahQuery, setInSurahQuery] = useState('');
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [rangePanelOpen, setRangePanelOpen] = useState(false);
  const [rangeStartAyah, setRangeStartAyah] = useState(1);
  const [rangeEndAyah, setRangeEndAyah] = useState(
    Math.min(5, surahMeta.ayahCount)
  );
  const [rangeLoops, setRangeLoops] = useState(5);

  // Selected verse for Mushaf continuous action drawer & per-verse note editing
  const [selectedAyahNum, setSelectedAyahNum] = useState<number | null>(
    initialTargetAyah
  );
  const [openTafsirAyah, setOpenTafsirAyah] = useState<number | null>(null);
  const [editingNoteAyah, setEditingNoteAyah] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);

  // Memorization masking state
  const [memMode, setMemMode] = useState<'off' | 'partial' | 'full'>('off');
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [repeatTarget, setRepeatTarget] = useState<number>(3);
  const [verseRepeatCounts, setVerseRepeatCounts] = useState<
    Record<number, number>
  >({});

  // Per-Surah Offline Audio Download state
  const [surahOfflineStatus, setSurahOfflineStatus] = useState<{
    cached: number;
    total: number;
    isComplete: boolean;
  } | null>(null);
  const [downloadingSurahAudio, setDownloadingSurahAudio] = useState(false);

  // Reader Reference Modal (Waqf / Tajweed / Gharib) + Auto-Scroll + Notes export
  const [referenceModalOpen, setReferenceModalOpen] = useState(false);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<'slow' | 'medium' | 'brisk'>('slow');
  const [exportedNotesFeedback, setExportedNotesFeedback] = useState(false);

  // Clean Reading Mode (collapsible toolbar), Beginner Coach Mode, Hifz Quiz, Sajdah & PNG feedback
  const [cleanReadingMode, setCleanReadingMode] = useState(false);
  const [beginnerCoachActive, setBeginnerCoachActive] = useState(
    Boolean(initialBeginnerCoach)
  );
  const [hifzQuizOpen, setHifzQuizOpen] = useState(false);
  const [openSajdahAyah, setOpenSajdahAyah] = useState<number | null>(null);
  const [pngExportedAyah, setPngExportedAyah] = useState<number | null>(null);

  const verseElRefs = useRef<Record<number, HTMLElement | null>>({});

  // Apply Beginner Coach preset when launched from the Academy
  useEffect(() => {
    if (initialBeginnerCoach) {
      setBeginnerCoachActive(true);
      onChangeReciter('ar.husary');
      onSetPlaybackRate(0.85);
      if (surahPassage) {
        onChangeMode(surahPassage.key, 'repeat');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBeginnerCoach, surahMeta.number, surahPassage?.key]);

  // Gentle auto-scroll loop that pauses immediately on user touch or wheel interaction
  useEffect(() => {
    if (!autoScrollActive) return;

    const pxPerSecond =
      autoScrollSpeed === 'slow' ? 22 : autoScrollSpeed === 'medium' ? 40 : 62;
    let rafId = 0;
    let lastTs = performance.now();
    let carry = 0;

    const stopOnUserInteraction = () => {
      setAutoScrollActive(false);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      carry += pxPerSecond * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        window.scrollBy({ top: step, behavior: 'auto' });
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;
        if (atBottom) {
          setAutoScrollActive(false);
          return;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('wheel', stopOnUserInteraction, { passive: true });
    window.addEventListener('touchstart', stopOnUserInteraction, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnUserInteraction);
      window.removeEventListener('touchstart', stopOnUserInteraction);
    };
  }, [autoScrollActive, autoScrollSpeed]);

  const annotationsCount = Object.keys(verseAnnotations).length;

  const handleExportReflectionNotes = () => {
    const content = formatVerseAnnotationsForExport(verseAnnotations, todayCairo);
    const blob = new Blob(['\uFEFF' + content], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khawatir-tadabbur-${todayCairo}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportedNotesFeedback(true);
    window.setTimeout(() => setExportedNotesFeedback(false), 1800);
  };

  // Check cached offline audio status for this Surah + reciter
  useEffect(() => {
    let active = true;
    if (!surahPassage) {
      setSurahOfflineStatus(null);
      return;
    }
    void getSurahOfflineAudioStatus(surahPassage).then((st) => {
      if (active) setSurahOfflineStatus(st);
    });
    return () => {
      active = false;
    };
  }, [surahPassage]);

  const handleDownloadSurahOffline = async () => {
    if (!surahPassage || downloadingSurahAudio) return;
    setDownloadingSurahAudio(true);
    try {
      const result = await downloadSurahAudioOffline(surahPassage, (prog) => {
        setSurahOfflineStatus({
          cached: prog.cachedCount,
          total: prog.total,
          isComplete: prog.total > 0 && prog.cachedCount >= prog.total,
        });
      });
      setSurahOfflineStatus({
        cached: result.cachedCount,
        total: result.total,
        isComplete: result.total > 0 && result.cachedCount >= result.total,
      });
    } finally {
      setDownloadingSurahAudio(false);
    }
  };

  // Reset local Surah states when Surah changes
  useEffect(() => {
    setRangeStartAyah(1);
    setRangeEndAyah(Math.min(5, surahMeta.ayahCount));
    setInSurahQuery('');
    setOpenTafsirAyah(null);
    setEditingNoteAyah(null);
    setRevealedAyahs({});
    setVerseRepeatCounts({});
    setHifzQuizOpen(false);
    setOpenSajdahAyah(null);
    setSelectedAyahNum(initialTargetAyah ?? null);
  }, [surahMeta.number, surahMeta.ayahCount, initialTargetAyah]);

  // Smooth jump to target Ayah once loaded (only when jumping deeper than Ayah 1)
  useEffect(() => {
    if (!surahPassage || !initialTargetAyah || initialTargetAyah <= 1) return;
    const el = verseElRefs.current[initialTargetAyah];
    if (el) {
      window.setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }, [surahPassage, initialTargetAyah, viewMode]);

  // Auto-scroll active playing verse
  useEffect(() => {
    if (
      surahPassage &&
      engineState.activePassageKey === surahPassage.key &&
      (engineState.phase === 'listening' || engineState.phase === 'repeating')
    ) {
      const activeVerse = surahPassage.verses[engineState.currentVerseIndex];
      if (activeVerse) {
        const el = verseElRefs.current[activeVerse.numberInSurah];
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [
    engineState.activePassageKey,
    engineState.currentVerseIndex,
    engineState.phase,
    surahPassage,
  ]);

  const inSurahMatches = useMemo(() => {
    if (!surahPassage || !inSurahQuery.trim()) return [];
    return searchSurahVerses(surahPassage.verses, inSurahQuery);
  }, [surahPassage, inSurahQuery]);

  const isActive =
    surahPassage && engineState.activePassageKey === surahPassage.key;
  const activeRange =
    isActive && engineState.activeRange ? engineState.activeRange : null;
  const mode = surahPassage
    ? (modes[surahPassage.key] ?? 'continuous')
    : 'continuous';
  const savedVerseIndex =
    bookmarks.mushaf?.surahNumber === surahMeta.number
      ? bookmarks.mushaf.verseIndex
      : 0;
  const isMulk = surahMeta.number === 67;
  const isKahf = surahMeta.number === 18;
  const extraDone = isMulk
    ? Boolean(todayLog.mulk_done)
    : isKahf
      ? Boolean(todayLog.kahf_done)
      : false;

  const hifzStatus: HifzStatus = surahHifz?.status ?? 'none';
  const reviewedToday = surahHifz?.lastReviewedAt === todayCairo;

  const selectedVerse: QuranVerse | null = useMemo(() => {
    if (!surahPassage || !selectedAyahNum) return null;
    return (
      surahPassage.verses.find((v) => v.numberInSurah === selectedAyahNum) ??
      null
    );
  }, [surahPassage, selectedAyahNum]);

  const handleToggleTafsir = async (ayahNum: number) => {
    if (openTafsirAyah === ayahNum) {
      setOpenTafsirAyah(null);
      return;
    }
    setOpenTafsirAyah(ayahNum);
    await onRequestTafsir(ayahNum, tafsirEdition);
  };

  const handleSwitchTafsirEdition = async (
    nextEdition: TafsirEditionKey,
    ayahNum: number
  ) => {
    if (nextEdition === tafsirEdition) return;
    onChangeTafsirEdition(nextEdition);
    await onRequestTafsir(ayahNum, nextEdition);
  };

  const handleDownloadAyahPng = (verse: QuranVerse) => {
    const ok = downloadAyahCardPng({
      surahName: surahMeta.name,
      ayahNumber: verse.numberInSurah,
      verseText: verse.text,
      tafsir: tafsirMap?.[verse.numberInSurah] ?? null,
    });
    if (ok) {
      setPngExportedAyah(verse.numberInSurah);
      window.setTimeout(() => setPngExportedAyah(null), 1800);
    }
  };

  const handleToggleBeginnerCoach = () => {
    const next = !beginnerCoachActive;
    setBeginnerCoachActive(next);
    if (next) {
      onChangeReciter('ar.husary');
      onSetPlaybackRate(0.85);
      if (surahPassage) {
        onChangeMode(surahPassage.key, 'repeat');
      }
    }
  };

  const coachVerse: QuranVerse | null = useMemo(() => {
    if (!surahPassage || surahPassage.verses.length === 0) return null;
    if (
      isActive &&
      engineState.phase !== 'idle' &&
      surahPassage.verses[engineState.currentVerseIndex]
    ) {
      return surahPassage.verses[engineState.currentVerseIndex];
    }
    if (selectedVerse) return selectedVerse;
    return surahPassage.verses[0];
  }, [
    surahPassage,
    isActive,
    engineState.phase,
    engineState.currentVerseIndex,
    selectedVerse,
  ]);

  const coachTokens = useMemo(
    () => (coachVerse ? splitVerseIntoTajweedWords(coachVerse.text) : []),
    [coachVerse]
  );

  const handleSetBookmarkColor = (
    verse: QuranVerse,
    color: BookmarkColor
  ) => {
    const id = `${surahMeta.number}:${verse.numberInSurah}`;
    const existing = verseAnnotations[id];
    const nextColor = existing?.color === color ? undefined : color;
    if (!nextColor && !existing?.note) {
      onDeleteVerseAnnotation(id);
      return;
    }
    onUpsertVerseAnnotation({
      id,
      surahNumber: surahMeta.number,
      ayahNumber: verse.numberInSurah,
      surahName: surahMeta.name,
      versePreview: verse.text.slice(0, 140),
      color: nextColor,
      note: existing?.note,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOpenNoteEditor = (verse: QuranVerse) => {
    const id = `${surahMeta.number}:${verse.numberInSurah}`;
    const existing = verseAnnotations[id];
    setEditingNoteAyah(verse.numberInSurah);
    setNoteDraft(existing?.note ?? '');
  };

  const handleSaveNote = (verse: QuranVerse) => {
    const id = `${surahMeta.number}:${verse.numberInSurah}`;
    const existing = verseAnnotations[id];
    const trimmed = noteDraft.trim();
    if (!trimmed && !existing?.color) {
      onDeleteVerseAnnotation(id);
    } else {
      onUpsertVerseAnnotation({
        id,
        surahNumber: surahMeta.number,
        ayahNumber: verse.numberInSurah,
        surahName: surahMeta.name,
        versePreview: verse.text.slice(0, 140),
        color: existing?.color,
        note: trimmed || undefined,
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingNoteAyah(null);
  };

  const handleCopyVerse = async (verse: QuranVerse) => {
    const formatted = `﴿${verse.text}﴾ [سورة ${surahMeta.name} - الآية ${formatArabicNumber(verse.numberInSurah)}]`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAyah(verse.numberInSurah);
      window.setTimeout(() => setCopiedAyah(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const jumpToAyah = (ayahNumber: number) => {
    setSelectedAyahNum(ayahNumber);
    const el = verseElRefs.current[ayahNumber];
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleStartRange = () => {
    if (!surahPassage) return;
    const sIdx = Math.max(
      0,
      Math.min(surahPassage.verses.length - 1, rangeStartAyah - 1)
    );
    const eIdx = Math.max(
      sIdx,
      Math.min(surahPassage.verses.length - 1, rangeEndAyah - 1)
    );
    onStartRangeLoop(surahPassage, sIdx, eIdx, rangeLoops);
  };

  return (
    <div className="animate-view-enter space-y-4">
      {/* Top Navigation, Prev/Next Surah & Khatmah Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="back-to-mushaf-index"
            onClick={onBack}
            className="btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>فهرس المصحف</span>
          </button>

          {prevNextSurah.prev && (
            <button
              type="button"
              data-testid="prev-surah-btn"
              onClick={() => onNavigateSurah(prevNextSurah.prev!.number)}
              className="btn-secondary inline-flex min-h-[44px] items-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold"
              title={`السورة السابقة: ${prevNextSurah.prev.name}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{prevNextSurah.prev.name}</span>
              <span className="sm:hidden">السابقة</span>
            </button>
          )}

          {prevNextSurah.next && (
            <button
              type="button"
              data-testid="next-surah-btn"
              onClick={() => onNavigateSurah(prevNextSurah.next!.number)}
              className="btn-secondary inline-flex min-h-[44px] items-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold"
              title={`السورة التالية: ${prevNextSurah.next.name}`}
            >
              <span className="hidden sm:inline">{prevNextSurah.next.name}</span>
              <span className="sm:hidden">التالية</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="clean-reading-toggle"
            aria-pressed={cleanReadingMode}
            onClick={() => setCleanReadingMode((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              cleanReadingMode
                ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                : 'btn-secondary'
            }`}
          >
            {cleanReadingMode ? (
              <PanelTopOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelTopClose className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{cleanReadingMode ? 'إظهار الأدوات' : 'قراءة صافية'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateKhatmah({
                currentPage: Math.max(khatmah.currentPage, surahMeta.startPage),
                lastUpdatedAt: new Date().toISOString(),
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2 text-xs font-bold text-[#124E39] hover:bg-[#D4AF37]/18 dark:text-[#E9CE78]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              تحديث الختمة (ص {formatArabicNumber(surahMeta.startPage)})
            </span>
          </button>

          {(isMulk || isKahf) && (
            <button
              type="button"
              onClick={() =>
                onToggleExtraDone(isMulk ? 'mulk_done' : 'kahf_done')
              }
              className={`min-h-[44px] rounded-2xl px-3.5 py-2 text-xs font-bold transition-colors ${
                extraDone
                  ? 'bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]'
                  : 'btn-secondary'
              }`}
            >
              {extraDone ? 'تمت اليوم ✓' : 'تمت القراءة اليوم'}
            </button>
          )}
        </div>
      </div>

      {/* Main Reading Studio Card */}
      <section className="sanctuary-card rounded-3xl p-4 sm:p-6">
        {/* Surah Header + Maqasid & Hifz Status */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#15241F] dark:text-[#F4EFE4]">
              سورة {surahMeta.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              {surahMeta.revelationType} ·{' '}
              {formatArabicNumber(surahMeta.ayahCount)} آية · الجزء{' '}
              {formatArabicNumber(surahMeta.juz)} · صفحة{' '}
              {formatArabicNumber(surahMeta.startPage)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="beginner-coach-toggle"
              aria-pressed={beginnerCoachActive}
              onClick={handleToggleBeginnerCoach}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                beginnerCoachActive
                  ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                  : 'border-[#D4AF37]/50 bg-[#D4AF37]/12 text-[#124E39] hover:bg-[#D4AF37]/20 dark:text-[#E9CE78]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{beginnerCoachActive ? 'وضع المعلّم مفعّل' : 'وضع المعلّم للمبتدئ'}</span>
            </button>

            {surahPassage && surahPassage.verses.length >= 4 && (
              <button
                type="button"
                data-testid="toggle-hifz-quiz-btn"
                aria-expanded={hifzQuizOpen}
                onClick={() => setHifzQuizOpen((prev) => !prev)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  hifzQuizOpen
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                    : 'btn-secondary'
                }`}
              >
                <Trophy className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
                <span>اختبر حفظك</span>
              </button>
            )}

            <button
              type="button"
              data-testid="toggle-maqasid-card"
              aria-expanded={maqasidOpen}
              onClick={() => setMaqasidOpen((prev) => !prev)}
              className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <Sparkles
                className="h-3.5 w-3.5 text-[#C9A033]"
                aria-hidden="true"
              />
              <span>مقاصد السورة</span>
              {maqasidOpen ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              data-testid="toggle-in-surah-search"
              aria-expanded={searchBarOpen}
              onClick={() => setSearchBarOpen((prev) => !prev)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${
                searchBarOpen
                  ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                  : 'btn-secondary'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بحث</span>
            </button>

            {surahPassage && (
              <button
                type="button"
                data-testid="download-surah-offline-btn"
                disabled={downloadingSurahAudio}
                onClick={() => {
                  void handleDownloadSurahOffline();
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:opacity-60 ${
                  surahOfflineStatus?.isComplete
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/14 text-[#124E39] dark:text-[#4AD295]'
                    : 'btn-secondary'
                }`}
              >
                {downloadingSurahAudio ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span className="tabular-nums">
                      {surahOfflineStatus
                        ? `${formatArabicNumber(surahOfflineStatus.cached)}/${formatArabicNumber(surahOfflineStatus.total)}`
                        : 'تحميل...'}
                    </span>
                  </>
                ) : surahOfflineStatus?.isComplete ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>محفوظة أوفلاين</span>
                  </>
                ) : (
                  <>
                    <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تحميل التلاوة</span>
                  </>
                )}
              </button>
            )}

            {surahPassage && (
              <button
                type="button"
                onClick={() => onOpenFocusPassage(surahPassage)}
                className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>التركيز</span>
              </button>
            )}

            <button
              type="button"
              data-testid="open-reader-ref-modal-btn"
              onClick={() => setReferenceModalOpen(true)}
              className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <BookMarked className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
              <span>الوقف والتجويد</span>
            </button>

            {annotationsCount > 0 && (
              <button
                type="button"
                data-testid="export-reflection-notes-btn"
                onClick={handleExportReflectionNotes}
                className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
              >
                {exportedNotesFeedback ? (
                  <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {exportedNotesFeedback
                    ? 'تم التصدير ✓'
                    : `تصدير خواطري (${formatArabicNumber(annotationsCount)})`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Maqasid & Virtue Card (100% Offline) */}
        {maqasidOpen && (
          <div
            data-testid="surah-maqasid-panel"
            className="animate-panel-enter mt-3.5 space-y-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-4 dark:bg-[#0A1815]"
          >
            <div>
              <span className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                المقصد العام للسورة:
              </span>
              <p className="mt-0.5 text-sm leading-[1.85] text-[#15241F] dark:text-[#F4EFE4]">
                {maqasid.theme}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                فضلها ومكانتها:
              </span>
              <p className="mt-0.5 text-xs leading-[1.85] text-[#4E6059] dark:text-[#B4C5BF]">
                {maqasid.virtue}
              </p>
            </div>
            <div className="rounded-xl border border-[#D4AF37]/25 bg-white/75 px-3 py-2 text-xs leading-[1.8] text-[#15241F] dark:bg-[#0D1C19] dark:text-[#E9CE78]">
              <span className="font-bold">لفتة تدبّر: </span>
              {maqasid.reflection}
            </div>
          </div>
        )}

        {/* Interactive Hifz Quiz (Complete Next Ayah) */}
        {hifzQuizOpen && surahPassage && (
          <SurahHifzQuizCard
            surahName={surahMeta.name}
            verses={surahPassage.verses}
            onClose={() => setHifzQuizOpen(false)}
            onJumpToAyah={(ayahNum) => {
              setHifzQuizOpen(false);
              jumpToAyah(ayahNum);
            }}
          />
        )}

        {/* Beginner Coach Word-by-Word Tajweed Strip */}
        {beginnerCoachActive && surahPassage && coachVerse && (
          <div
            data-testid="beginner-coach-panel"
            className="animate-panel-enter mt-3.5 space-y-3 rounded-2xl border border-[#D4AF37]/45 bg-[#FBF7EC] p-4 dark:bg-[#0A1815]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  وضع المعلّم للمبتدئ — تفكيك الآية {formatArabicNumber(coachVerse.numberInSurah)} كلمة بكلمة
                </p>
                <p className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                  الشيخ الحصري · سرعة ٠٫٨٥× مريحة · ترديد وراء القارئ — اضغط على أي آية لتفكيك كلماتها
                </p>
              </div>
              <button
                type="button"
                data-testid="beginner-repeat-verse-3x"
                onClick={() => {
                  const idx = surahPassage.verses.findIndex(
                    (v) => v.numberInSurah === coachVerse.numberInSurah
                  );
                  if (idx >= 0) {
                    onStartRangeLoop(surahPassage, idx, idx, 3);
                  }
                }}
                className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              >
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ردّد الآية ٣ مرات</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {coachTokens.map((tok, idx) => (
                <div
                  key={`${coachVerse.numberInSurah}-w-${idx}`}
                  title={tok.hint}
                  className={`rounded-xl border px-3 py-1.5 text-center ${TAJWEED_TAG_STYLES[tok.tag]}`}
                >
                  <span className="font-quran block text-xl leading-[1.7]">
                    {tok.word}
                  </span>
                  {tok.hint && (
                    <span className="block text-[10px] font-semibold opacity-85">
                      {tok.tag === 'madd'
                        ? 'مدّ طويل'
                        : tok.tag === 'ghunnah'
                          ? 'غنّة حركتين'
                          : tok.tag === 'qalqalah'
                            ? 'قلقلة'
                            : 'لفظ الجلالة'}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#E6DEC8]/80 pt-2 text-[11px] font-semibold text-[#586A63] dark:border-white/10 dark:text-[#98ACA5]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                أحمر: مدّ طويل
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                أخضر: غنّة (نّ / مّ)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                أزرق: قلقلة ساكنة
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D4AF37]" />
                ذهبي: لفظ الجلالة
              </span>
            </div>
          </div>
        )}

        {/* Personal Hifz & Revision Status Strip (hidden in Clean Reading Mode) */}
        {!cleanReadingMode && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1815]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="ml-1 text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                حالة حفظ السورة:
              </span>
              {(
                [
                  { key: 'none', label: 'قراءة فقط' },
                  { key: 'in_progress', label: 'قيد الحفظ' },
                  { key: 'memorized', label: 'محفوظة ✓' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  data-testid={`hifz-status-${opt.key}`}
                  onClick={() =>
                    onUpdateSurahHifz(surahMeta.number, {
                      status: opt.key,
                      memorizedAyahs:
                        opt.key === 'memorized'
                          ? surahMeta.ayahCount
                          : opt.key === 'in_progress'
                            ? Math.max(
                                1,
                                surahHifz?.memorizedAyahs ??
                                  Math.ceil(surahMeta.ayahCount / 2)
                              )
                            : 0,
                      lastReviewedAt:
                        opt.key !== 'none'
                          ? (surahHifz?.lastReviewedAt ?? todayCairo)
                          : undefined,
                    })
                  }
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold transition-colors ${
                    hifzStatus === opt.key
                      ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                      : 'bg-white text-[#586A63] hover:text-[#15241F] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              {/* Exact Memorized Ayah Stepper when in_progress */}
              {hifzStatus === 'in_progress' && (
                <div
                  data-testid="exact-hifz-ayah-stepper"
                  className="mr-1 inline-flex items-center gap-1 rounded-xl border border-[#D4AF37]/40 bg-white px-2 py-1 dark:bg-[#0D1C19]"
                >
                  <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    حفظت:
                  </span>
                  <button
                    type="button"
                    aria-label="إنقاص عدد الآيات المحفوظة"
                    onClick={() => {
                      const cur = surahHifz?.memorizedAyahs ?? 1;
                      onUpdateSurahHifz(surahMeta.number, {
                        status: 'in_progress',
                        memorizedAyahs: Math.max(1, cur - 1),
                      });
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF8F1] text-xs font-bold text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                  >
                    −
                  </button>
                  <span className="min-w-[54px] text-center text-xs font-bold tabular-nums text-[#124E39] dark:text-[#E5C66F]">
                    {formatArabicNumber(surahHifz?.memorizedAyahs ?? 1)} /{' '}
                    {formatArabicNumber(surahMeta.ayahCount)}
                  </span>
                  <button
                    type="button"
                    aria-label="زيادة عدد الآيات المحفوظة"
                    onClick={() => {
                      const cur = surahHifz?.memorizedAyahs ?? 1;
                      const next = Math.min(surahMeta.ayahCount, cur + 1);
                      onUpdateSurahHifz(surahMeta.number, {
                        status:
                          next >= surahMeta.ayahCount
                            ? 'memorized'
                            : 'in_progress',
                        memorizedAyahs: next,
                      });
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF8F1] text-xs font-bold text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                  >
                    +
                  </button>
                </div>
              )}
            </div>

            {hifzStatus !== 'none' && (
              <button
                type="button"
                data-testid="mark-reviewed-today"
                onClick={() =>
                  onUpdateSurahHifz(surahMeta.number, {
                    status: hifzStatus,
                    lastReviewedAt: todayCairo,
                  })
                }
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-bold ${
                  reviewedToday
                    ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]'
                    : 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#124E39] dark:text-[#E9CE78]'
                }`}
              >
                {reviewedToday ? 'راجعتها اليوم ✓' : 'تسجيل مراجعة اليوم'}
              </button>
            )}
          </div>
        )}

        {/* Direct In-Surah Reading Toolbar (hidden in Clean Reading Mode) */}
        {!cleanReadingMode && (
        <div
          data-testid="mushaf-full-toolbar"
          className="mt-3.5 space-y-2.5 rounded-2xl border border-[#E6DEC8]/80 bg-[#FBF8F1] p-3 dark:border-white/10 dark:bg-[#0A1815]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Segmented View Toggle (Collision-Proof) */}
            <div className="segmented-track grid w-full grid-cols-2 gap-1 sm:w-auto sm:min-w-[230px]">
              <button
                type="button"
                data-testid="mushaf-mode-mushaf"
                onClick={() => onChangeViewMode('mushaf')}
                className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                  viewMode === 'mushaf' ? 'segmented-tab-active' : ''
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>مصحف متصل</span>
              </button>
              <button
                type="button"
                data-testid="mushaf-mode-verses"
                onClick={() => onChangeViewMode('verses')}
                className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                  viewMode === 'verses' ? 'segmented-tab-active' : ''
                }`}
              >
                <BookText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>آيات منفصلة</span>
              </button>
            </div>

            {/* 4 Calming Paper Theme Swatches */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="ml-1 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                لون الورق:
              </span>
              {PAPER_THEMES.map((themeKey) => {
                const meta = MUSHAF_PAPER_META[themeKey];
                const active = paperTheme === themeKey;
                return (
                  <button
                    key={themeKey}
                    type="button"
                    data-testid={`paper-theme-${themeKey}`}
                    aria-label={meta.label}
                    aria-pressed={active}
                    title={meta.label}
                    onClick={() => onChangePaperTheme(themeKey)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                      meta.swatchStyle
                    } ${
                      active
                        ? 'scale-105 ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#FBF8F1] dark:ring-offset-[#0A1815]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {active && (
                      <Check
                        className={`h-3.5 w-3.5 ${
                          themeKey === 'cream'
                            ? 'text-[#14533D]'
                            : 'text-[#D4AF37]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Font Size & 6-Reciter Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                حجم الخط:
              </span>
              <button
                type="button"
                data-testid="mushaf-font-decrease"
                aria-label="تصغير خط القرآن"
                disabled={fontSize <= 18}
                onClick={() => onChangeFontSize(Math.max(18, fontSize - 2))}
                className="btn-secondary min-h-[36px] min-w-[38px] rounded-lg px-2 text-xs font-bold disabled:opacity-40"
              >
                أ-
              </button>
              <span className="min-w-[32px] text-center text-xs font-bold tabular-nums text-[#15241F] dark:text-[#F4EFE4]">
                {formatArabicNumber(fontSize)}
              </span>
              <button
                type="button"
                data-testid="mushaf-font-increase"
                aria-label="تكبير خط القرآن"
                disabled={fontSize >= 36}
                onClick={() => onChangeFontSize(Math.min(36, fontSize + 2))}
                className="btn-secondary min-h-[36px] min-w-[38px] rounded-lg px-2 text-xs font-bold disabled:opacity-40"
              >
                أ+
              </button>
            </div>

            <label className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1 sm:max-w-[290px]">
              <span className="shrink-0 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                القارئ:
              </span>
              <select
                data-testid="mushaf-reciter-select"
                value={reciter}
                onChange={(e) => onChangeReciter(e.target.value as ReciterId)}
                className="min-h-[38px] w-full min-w-0 rounded-xl border border-[#E4DAC2] bg-white px-2.5 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
              >
                {RECITER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Direct 4-Font Arabic Reading Script Switcher */}
          {onChangeReadingFont && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
              <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                خط القراءة:
              </span>
              <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-wrap">
                {READING_FONT_OPTIONS.map((fontOpt) => {
                  const active =
                    resolveReadingFontOption(readingFont).id === fontOpt.id;
                  return (
                    <button
                      key={fontOpt.id}
                      type="button"
                      data-testid={`mushaf-font-family-${fontOpt.id}`}
                      aria-pressed={active}
                      onClick={() => onChangeReadingFont(fontOpt.id)}
                      style={{ fontFamily: fontOpt.cssStack }}
                      className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                          : 'border-[#E4DAC2] bg-white text-[#4E615A] hover:border-[#D4AF37]/55 dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#B4C5BF]'
                      }`}
                    >
                      {fontOpt.shortLabelAr}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Gentle 3-Speed Auto-Scroll Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="mushaf-autoscroll-toggle"
                aria-pressed={autoScrollActive}
                onClick={() => setAutoScrollActive((prev) => !prev)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  autoScrollActive
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                    : 'btn-secondary'
                }`}
              >
                {autoScrollActive ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronsDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{autoScrollActive ? 'إيقاف التمرير' : 'تمرير تلقائي هادئ'}</span>
              </button>
              {autoScrollActive && (
                <span className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                  يتوقف فورًا عند لمس الشاشة
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <span className="ml-1 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                السرعة:
              </span>
              {(
                [
                  { id: 'slow', label: 'هادئ' },
                  { id: 'medium', label: 'متوسط' },
                  { id: 'brisk', label: 'مريح' },
                ] as const
              ).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  data-testid={`autoscroll-speed-${sp.id}`}
                  onClick={() => setAutoScrollSpeed(sp.id)}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold transition-colors ${
                    autoScrollSpeed === sp.id
                      ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                      : 'bg-white text-[#586A63] hover:text-[#15241F] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        )}

        {/* In-Surah Word Search Panel */}
        {searchBarOpen && surahPassage && (
          <div className="animate-panel-enter mt-3 rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3 dark:border-white/10 dark:bg-[#0A1815]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="in-surah-search-input"
                value={inSurahQuery}
                onChange={(e) => setInSurahQuery(e.target.value)}
                placeholder={`ابحث بكلمة داخل سورة ${surahMeta.name}...`}
                className="min-h-[42px] w-full rounded-xl border border-[#E4DAC2] bg-white pr-9 pl-3 text-sm text-[#15241F] dark:border-white/10 dark:bg-[#10201C] dark:text-[#F4EFE4]"
              />
            </div>

            {inSurahQuery.trim().length > 0 && (
              <div className="mt-2.5">
                {inSurahMatches.length === 0 ? (
                  <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                    لا توجد آية مطابقة داخل سورة {surahMeta.name}.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                      وُجدت {formatArabicNumber(inSurahMatches.length)} آية مطابقة — اضغط للقفز:
                    </p>
                    <div className="max-h-44 space-y-1.5 overflow-y-auto">
                      {inSurahMatches.slice(0, 15).map((v) => (
                        <button
                          key={v.numberInSurah}
                          type="button"
                          onClick={() => jumpToAyah(v.numberInSurah)}
                          className="block w-full rounded-xl border border-[#E4DAC2] bg-white px-3 py-2 text-right text-xs hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#10201C]"
                        >
                          <span className="ml-1.5 font-bold text-[#124E39] dark:text-[#E5C66F]">
                            آية {formatArabicNumber(v.numberInSurah)}:
                          </span>
                          <span className="font-quran text-sm text-[#15241F] dark:text-[#F4EFE4]">
                            {v.text.slice(0, 110)}
                            {v.text.length > 110 ? '…' : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Loading / Error states */}
        {loading && !surahPassage && (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-[#FBF8F1] p-10 text-sm text-[#586A63] dark:bg-[#0A1815] dark:text-[#98ACA5]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>جاري تحميل سورة {surahMeta.name} وحفظها على جهازك...</span>
          </div>
        )}

        {errorMsg && !surahPassage && (
          <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-center text-sm text-amber-900 dark:text-amber-200">
            {errorMsg}
          </div>
        )}

        {surahPassage && (
          <>
            {/* Audio Playback, Speed, Sleep Timer, A-B Repeat & Memorization Controls */}
            <div className="mt-3.5 space-y-2.5 rounded-2xl bg-[#FBF8F1] p-3 dark:bg-[#0A1815]">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartOrToggle(surahPassage, savedVerseIndex)}
                    className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                  >
                    {isActive &&
                    (engineState.phase === 'listening' ||
                      engineState.phase === 'repeating' ||
                      engineState.phase === 'loading') ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>إيقاف مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {savedVerseIndex > 0 && !isActive
                            ? `متابعة من آية ${formatArabicNumber(savedVerseIndex + 1)}`
                            : 'استماع للسورة'}
                        </span>
                      </>
                    )}
                  </button>

                  {isActive && engineState.phase !== 'idle' && (
                    <button
                      type="button"
                      onClick={onStop}
                      aria-label="إيقاف التلاوة"
                      className="btn-secondary inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
                    >
                      <Square className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {!cleanReadingMode && (
                    <>
                      <button
                        type="button"
                        data-testid="ab-range-toggle"
                        aria-expanded={rangePanelOpen}
                        onClick={() => setRangePanelOpen((prev) => !prev)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold whitespace-nowrap ${
                          rangePanelOpen || activeRange
                            ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#124E39] dark:text-[#E9CE78]'
                            : 'btn-secondary'
                        }`}
                      >
                        <Repeat className="h-4 w-4" aria-hidden="true" />
                        <span>تكرار مقطع</span>
                      </button>

                      <button
                        type="button"
                        data-testid="memorization-mode-toggle"
                        aria-pressed={memMode !== 'off'}
                        onClick={() => {
                          setMemMode((prev) =>
                            prev === 'off' ? 'partial' : 'off'
                          );
                          setRevealedAyahs({});
                        }}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold whitespace-nowrap ${
                          memMode !== 'off'
                            ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#124E39] dark:text-[#E9CE78]'
                            : 'btn-secondary'
                        }`}
                      >
                        {memMode !== 'off' ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>تسميع وإخفاء</span>
                      </button>
                    </>
                  )}
                </div>

                {!cleanReadingMode && (
                  <div className="segmented-track grid w-full grid-cols-2 gap-1 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => onChangeMode(surahPassage.key, 'continuous')}
                      className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                        mode === 'continuous' ? 'segmented-tab-active' : ''
                      }`}
                    >
                      استماع متواصل
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMode(surahPassage.key, 'repeat')}
                      className={`segmented-tab !min-h-[38px] !px-3 !py-1.5 text-xs font-bold ${
                        mode === 'repeat' ? 'segmented-tab-active' : ''
                      }`}
                    >
                      ترديد وراء القارئ
                    </button>
                  </div>
                )}
              </div>

              {/* Recitation Speed & Sleep Timer Row */}
              {!cleanReadingMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="ml-1 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      سرعة التلاوة:
                    </span>
                    {SPEED_OPTIONS.map((rate) => {
                      const active = engineState.playbackRate === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          data-testid={`audio-speed-btn-${rate}`}
                          onClick={() => onSetPlaybackRate(rate)}
                          className={`min-h-[32px] rounded-lg px-2 text-xs font-bold tabular-nums transition-colors ${
                            active
                              ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                              : 'bg-white text-[#586A63] hover:text-[#15241F] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                          }`}
                        >
                          {rate}×
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <Moon
                      className="h-3.5 w-3.5 shrink-0 text-[#C9A033]"
                      aria-hidden="true"
                    />
                    <select
                      data-testid="sleep-timer-select"
                      aria-label="مؤقّت إيقاف التلاوة قبل النوم"
                      value={String(engineState.sleepTimerMode)}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === 'off' || raw === 'end_of_surah') {
                          onSetSleepTimer(raw);
                        } else {
                          onSetSleepTimer(Number(raw) as SleepTimerMode);
                        }
                      }}
                      className="min-h-[34px] rounded-xl border border-[#E4DAC2] bg-white px-2.5 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
                    >
                      {SLEEP_TIMER_OPTIONS.map((opt) => (
                        <option key={String(opt.value)} value={String(opt.value)}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {engineState.sleepTimerMode !== 'off' && (
                      <span
                        data-testid="sleep-timer-active-badge"
                        className="rounded-lg bg-[#D4AF37]/18 px-2 py-1 text-[11px] font-bold text-[#8C6A10] tabular-nums dark:text-[#E9CE78]"
                      >
                        {formatSleepTimerLabel(
                          engineState.sleepTimerMode,
                          engineState.sleepRemainingSec
                        )}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Expandable A-B Verse Range Repeat Panel */}
            {rangePanelOpen && (
              <div
                data-testid="ab-range-panel"
                className="animate-panel-enter mt-3 space-y-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/8 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                    تكرار مقطع محدد للحفظ المتقن (من آية إلى آية)
                  </span>
                  {activeRange && (
                    <span className="rounded-lg bg-[#124E39] px-2.5 py-1 text-[11px] font-bold text-white tabular-nums dark:bg-[#E5C66F] dark:text-[#081512]">
                      الدورة {formatArabicNumber(activeRange.currentLoop)}
                      {activeRange.totalLoops > 0
                        ? ` من ${formatArabicNumber(activeRange.totalLoops)}`
                        : ' (∞)'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <label className="text-xs">
                    <span className="block font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      من الآية
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={surahMeta.ayahCount}
                      value={rangeStartAyah}
                      onChange={(e) => {
                        const v = Math.max(
                          1,
                          Math.min(
                            surahMeta.ayahCount,
                            Number(e.target.value) || 1
                          )
                        );
                        setRangeStartAyah(v);
                        if (v > rangeEndAyah) setRangeEndAyah(v);
                      }}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E4DAC2] bg-white px-3 text-sm font-bold tabular-nums text-[#15241F] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
                    />
                  </label>

                  <label className="text-xs">
                    <span className="block font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      إلى الآية
                    </span>
                    <input
                      type="number"
                      min={rangeStartAyah}
                      max={surahMeta.ayahCount}
                      value={rangeEndAyah}
                      onChange={(e) => {
                        const v = Math.max(
                          rangeStartAyah,
                          Math.min(
                            surahMeta.ayahCount,
                            Number(e.target.value) || rangeStartAyah
                          )
                        );
                        setRangeEndAyah(v);
                      }}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E4DAC2] bg-white px-3 text-sm font-bold tabular-nums text-[#15241F] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
                    />
                  </label>

                  <label className="col-span-2 text-xs sm:col-span-1">
                    <span className="block font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      عدد الدورات
                    </span>
                    <select
                      value={rangeLoops}
                      onChange={(e) => setRangeLoops(Number(e.target.value))}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E4DAC2] bg-white px-2.5 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
                    >
                      {LOOP_COUNT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
                    <button
                      type="button"
                      data-testid="start-ab-range-btn"
                      onClick={handleStartRange}
                      className="btn-primary flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>بدء التكرار</span>
                    </button>
                    {activeRange && (
                      <button
                        type="button"
                        onClick={onClearRangeLoop}
                        aria-label="إلغاء تكرار المقطع"
                        className="btn-secondary flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Memorization Trainer Sub-Toolbar */}
            {memMode !== 'off' && (
              <div
                data-testid="memorization-toolbar"
                className="animate-panel-enter mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                    مستوى الإخفاء:
                  </span>
                  <button
                    type="button"
                    data-testid="mem-level-partial"
                    onClick={() => {
                      setMemMode('partial');
                      setRevealedAyahs({});
                    }}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold ${
                      memMode === 'partial'
                        ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                        : 'bg-white/80 text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                    }`}
                  >
                    إخفاء جزئي
                  </button>
                  <button
                    type="button"
                    data-testid="mem-level-full"
                    onClick={() => {
                      setMemMode('full');
                      setRevealedAyahs({});
                    }}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold ${
                      memMode === 'full'
                        ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                        : 'bg-white/80 text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                    }`}
                  >
                    إخفاء كامل للتسميع
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#586A63] dark:text-[#B4C5BF]">
                    هدف التكرار:
                  </span>
                  {[3, 5, 10].map((target) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setRepeatTarget(target)}
                      className={`min-h-[32px] rounded-lg px-2 font-bold tabular-nums ${
                        repeatTarget === target
                          ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                          : 'bg-white/70 text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                      }`}
                    >
                      {formatArabicNumber(target)}×
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRevealedAyahs({})}
                    className="btn-secondary min-h-[32px] rounded-lg px-2.5 font-semibold"
                  >
                    إخفاء الكل
                  </button>
                </div>
              </div>
            )}

            {/* Active Playback Status Banner */}
            {isActive && engineState.phase !== 'idle' && (
              <div className="mt-3 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#15241F] dark:text-[#E9CE78]">
                    {engineState.phase === 'loading' && 'جاري تحميل الآية...'}
                    {engineState.phase === 'listening' && (
                      <>
                        <Mic className="inline-block h-3.5 w-3.5 align-[-1.5px]" aria-hidden="true" /> استمع للقارئ...
                      </>
                    )}
                    {engineState.phase === 'repeating' && (
                      <>
                        <Speech className="inline-block h-3.5 w-3.5 align-[-1.5px]" aria-hidden="true" /> دورك الآن — ردّد الآية
                      </>
                    )}
                    {engineState.phase === 'paused' && 'التلاوة متوقفة مؤقتًا'}
                  </span>
                  <div className="flex items-center gap-2">
                    {activeRange && (
                      <span className="rounded-lg bg-[#124E39]/12 px-2 py-0.5 text-[11px] font-bold text-[#124E39] tabular-nums dark:bg-[#E5C66F]/15 dark:text-[#E9CE78]">
                        مقطع {formatArabicNumber(activeRange.startIndex + 1)}–
                        {formatArabicNumber(activeRange.endIndex + 1)} · دورة{' '}
                        {formatArabicNumber(activeRange.currentLoop)}
                        {activeRange.totalLoops > 0
                          ? `/${formatArabicNumber(activeRange.totalLoops)}`
                          : ''}
                      </span>
                    )}
                    {engineState.phase === 'repeating' && (
                      <span className="text-xs font-bold tabular-nums text-[#15241F] dark:text-[#F4EFE4]">
                        متبقي {formatArabicNumber(engineState.repeatRemainingSec)} ث
                      </span>
                    )}
                  </div>
                </div>

                {engineState.phase === 'repeating' && (
                  <>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-100 ease-linear"
                        style={{ width: `${engineState.repeatProgressPct}%` }}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onSkipRepeat}
                        className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                      >
                        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>التالي فورًا</span>
                      </button>
                      <button
                        type="button"
                        onClick={onReplayVerse}
                        className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>إعادة الآية</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ==================== MODE A: CONTINUOUS ORNATE MUSHAF PAGE ==================== */}
            {viewMode === 'mushaf' && (
              <div
                data-testid="mushaf-continuous-canvas"
                className={`mushaf-frame mt-4 px-4 py-6 sm:px-8 sm:py-8 ${paper.surfaceClass}`}
              >
                {/* Ornate Surah Cartouche Header */}
                <div className="mushaf-surah-cartouche mx-auto mb-5 flex max-w-md flex-col items-center justify-center px-5 py-3 text-center">
                  <h3
                    className={`font-quran text-2xl font-bold ${paper.accentClass}`}
                  >
                    سورة {surahMeta.name}
                  </h3>
                  <p className={`mt-0.5 text-[11px] font-semibold ${paper.mutedClass}`}>
                    {surahMeta.revelationType} · آياتها{' '}
                    {formatArabicNumber(surahMeta.ayahCount)} · الجزء{' '}
                    {formatArabicNumber(surahMeta.juz)}
                  </p>
                </div>

                {surahPassage.showBasmalah && (
                  <p
                    className={`font-quran mb-5 text-center ${paper.accentClass}`}
                    style={{ fontSize: `${Math.max(20, fontSize - 2)}px` }}
                  >
                    {BASMALAH_UTHMANI}
                  </p>
                )}

                {/* Flowing Justified Uthmani Script */}
                <div
                  className={`mushaf-text-flow font-quran select-text ${paper.textClass}`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {surahPassage.verses.map((verse, idx) => {
                    const isCurrent =
                      Boolean(isActive) &&
                      engineState.phase !== 'idle' &&
                      engineState.currentVerseIndex === idx;
                    const isSelected = selectedAyahNum === verse.numberInSurah;
                    const annotation =
                      verseAnnotations[`${surahMeta.number}:${verse.numberInSurah}`];
                    const isMasked =
                      memMode !== 'off' && !revealedAyahs[verse.numberInSurah];
                    const displayedText = isMasked
                      ? maskVerseForMemorization(verse.text, memMode)
                      : verse.text;
                    const colorMeta = annotation?.color
                      ? BOOKMARK_COLOR_META[annotation.color]
                      : null;

                    const sajdahItem = getSajdahAtVerse(
                      surahMeta.number,
                      verse.numberInSurah
                    );

                    return (
                      <span
                        key={`${verse.surahNumber}:${verse.numberInSurah}`}
                        ref={(el) => {
                          verseElRefs.current[verse.numberInSurah] = el;
                        }}
                        role="button"
                        tabIndex={0}
                        data-testid={`mushaf-verse-${verse.numberInSurah}`}
                        onClick={() => {
                          if (memMode !== 'off') {
                            setRevealedAyahs((prev) => ({
                              ...prev,
                              [verse.numberInSurah]: !prev[verse.numberInSurah],
                            }));
                          }
                          setSelectedAyahNum(verse.numberInSurah);
                          onSaveMushafBookmark(surahMeta.number, idx);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedAyahNum(verse.numberInSurah);
                            onSaveMushafBookmark(surahMeta.number, idx);
                          }
                        }}
                        className={`inline cursor-pointer rounded-lg px-1 py-0.5 transition-colors ${
                          isCurrent
                            ? 'bg-[#D4AF37]/28 ring-1 ring-[#D4AF37]/60'
                            : isSelected
                              ? 'bg-[#D4AF37]/18 ring-1 ring-[#D4AF37]/45'
                              : colorMeta
                                ? colorMeta.tintClass
                                : 'hover:bg-[#D4AF37]/10'
                        }`}
                      >
                        {displayedText}{' '}
                        <span
                          className={`inline-block px-0.5 text-[0.76em] tabular-nums ${paper.accentClass}`}
                        >
                          ﴿{formatArabicNumber(verse.numberInSurah)}﴾
                        </span>
                        {sajdahItem && (
                          <button
                            type="button"
                            data-testid={`sajdah-badge-${verse.numberInSurah}`}
                            title="سجدة تلاوة — اضغط لعرض الدعاء والحكم"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenSajdahAyah((prev) =>
                                prev === verse.numberInSurah
                                  ? null
                                  : verse.numberInSurah
                              );
                            }}
                            className="mr-1 inline-flex items-center rounded-lg border border-[#D4AF37]/60 bg-[#D4AF37]/18 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold text-[#8C6A10] dark:text-[#E9CE78]"
                          >
                            ۩ سجدة تلاوة
                          </button>
                        )}
                        {annotation?.note && (
                          <span
                            title="توجد خاطرة تدبّر على هذه الآية"
                            className="mr-0.5 inline-block align-middle text-[0.48em] text-[#C9A033]"
                          >
                            ●
                          </span>
                        )}{' '}
                      </span>
                    );
                  })}
                </div>

                {/* Inline Sajdah al-Tilawah Dua & Fiqh Ruling Card */}
                {openSajdahAyah !== null && (
                  <div
                    data-testid="sajdah-inline-dua-panel"
                    className="animate-panel-enter mt-5 rounded-2xl border border-[#D4AF37]/50 bg-[#FBF7EC] p-4 text-right dark:bg-[#0A1815]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                        ۩ {SAJDAH_DUA_AND_RULING.title} — الآية{' '}
                        {formatArabicNumber(openSajdahAyah)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenSajdahAyah(null)}
                        aria-label="إغلاق بطاقة السجدة"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-quran mt-2 text-base leading-[2] text-[#15241F] dark:text-[#F4EFE4]">
                      «{SAJDAH_DUA_AND_RULING.dua}»
                    </p>
                    <p className="mt-2 text-xs leading-[1.8] text-[#4E6059] dark:text-[#B4C5BF]">
                      {SAJDAH_DUA_AND_RULING.ruling}
                    </p>
                  </div>
                )}

                {/* Selected Verse Studio Drawer inside Continuous Mushaf Mode */}
                {selectedVerse && (
                  <div
                    data-testid="mushaf-selected-ayah-bar"
                    className="animate-panel-enter mt-6 rounded-2xl border border-[#D4AF37]/40 bg-white/95 p-4 text-right shadow-md dark:bg-[#0D1C19]/95"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                        سورة {surahMeta.name} — الآية{' '}
                        {formatArabicNumber(selectedVerse.numberInSurah)}
                      </span>
                      <button
                        type="button"
                        aria-label="إغلاق شريط الآية"
                        onClick={() => setSelectedAyahNum(null)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Action Row */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const idx = surahPassage.verses.findIndex(
                            (v) => v.numberInSurah === selectedVerse.numberInSurah
                          );
                          if (idx >= 0) onPlayVerseAt(surahPassage, idx);
                        }}
                        className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>استماع من هنا</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`tafsir-toggle-${selectedVerse.numberInSurah}`}
                        onClick={() =>
                          void handleToggleTafsir(selectedVerse.numberInSurah)
                        }
                        className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        <BookText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>التفسير الميسّر</span>
                      </button>

                      <button
                        type="button"
                        data-testid="open-tadabbur-note-btn"
                        onClick={() => handleOpenNoteEditor(selectedVerse)}
                        className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {verseAnnotations[
                            `${surahMeta.number}:${selectedVerse.numberInSurah}`
                          ]?.note
                            ? 'تعديل خاطرتي'
                            : 'خاطرة تدبّر'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyVerse(selectedVerse)}
                        className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        {copiedAyah === selectedVerse.numberInSurah ? (
                          <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedAyah === selectedVerse.numberInSurah
                            ? 'تم النسخ'
                            : 'نسخ'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="download-ayah-png-btn"
                        onClick={() => handleDownloadAyahPng(selectedVerse)}
                        className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        {pngExportedAyah === selectedVerse.numberInSurah ? (
                          <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                        ) : (
                          <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {pngExportedAyah === selectedVerse.numberInSurah
                            ? 'تم حفظ البطاقة ✓'
                            : 'بطاقة PNG'}
                        </span>
                      </button>

                      <WhatsAppShareButton
                        variant="compact"
                        label="واتساب"
                        ariaLabel={`مشاركة الآية ${selectedVerse.numberInSurah} على واتساب`}
                        testId={`whatsapp-ayah-${selectedVerse.numberInSurah}`}
                        text={formatAyahForShare({
                          surahTitle: surahPassage.title,
                          ayahNumber: selectedVerse.numberInSurah,
                          verseText: selectedVerse.text,
                          tafsir: tafsirMap?.[selectedVerse.numberInSurah],
                        })}
                      />
                    </div>

                    {/* 4-Color Bookmark Selector */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E6DEC8]/70 pt-3 dark:border-white/10">
                      <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        علامة ملوّنة:
                      </span>
                      {BOOKMARK_COLORS.map((color) => {
                        const meta = BOOKMARK_COLOR_META[color];
                        const isPicked =
                          verseAnnotations[
                            `${surahMeta.number}:${selectedVerse.numberInSurah}`
                          ]?.color === color;
                        return (
                          <button
                            key={color}
                            type="button"
                            data-testid={`bookmark-color-${color}`}
                            onClick={() =>
                              handleSetBookmarkColor(selectedVerse, color)
                            }
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition-all ${
                              isPicked
                                ? `${meta.tintClass} ${meta.badgeClass}`
                                : 'border-[#E4DAC2] bg-[#FAF7F0] text-[#586A63] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                            />
                            <span>{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Existing Tadabbur Note Display */}
                    {verseAnnotations[
                      `${surahMeta.number}:${selectedVerse.numberInSurah}`
                    ]?.note &&
                      editingNoteAyah !== selectedVerse.numberInSurah && (
                        <div className="mt-3 rounded-xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-3 text-xs leading-[1.85] text-[#15241F] dark:bg-[#0D1C19] dark:text-[#F4EFE4]">
                          <p className="font-bold text-[#124E39] dark:text-[#E5C66F]">
                            خاطرتي على هذه الآية:
                          </p>
                          <p className="mt-1">
                            {
                              verseAnnotations[
                                `${surahMeta.number}:${selectedVerse.numberInSurah}`
                              ]?.note
                            }
                          </p>
                        </div>
                      )}

                    {/* Inline Tadabbur Note Editor */}
                    {editingNoteAyah === selectedVerse.numberInSurah && (
                      <div className="mt-3 space-y-2">
                        <textarea
                          data-testid="tadabbur-note-textarea"
                          rows={3}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="اكتب خاطرة تدبّر أو معنى استوقفك في هذه الآية..."
                          className="w-full rounded-xl border border-[#E4DAC2] bg-[#FAF7F0] p-3 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            data-testid="save-tadabbur-note-btn"
                            onClick={() => handleSaveNote(selectedVerse)}
                            className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
                          >
                            حفظ الخاطرة
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNoteAyah(null)}
                            className="btn-secondary min-h-[38px] rounded-xl px-3 text-xs font-bold"
                          >
                            إلغاء
                          </button>
                          {verseAnnotations[
                            `${surahMeta.number}:${selectedVerse.numberInSurah}`
                          ]?.note && (
                            <button
                              type="button"
                              onClick={() => {
                                setNoteDraft('');
                                const id = `${surahMeta.number}:${selectedVerse.numberInSurah}`;
                                const existing = verseAnnotations[id];
                                if (existing?.color) {
                                  onUpsertVerseAnnotation({
                                    ...existing,
                                    note: undefined,
                                    updatedAt: new Date().toISOString(),
                                  });
                                } else {
                                  onDeleteVerseAnnotation(id);
                                }
                                setEditingNoteAyah(null);
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>حذف الخاطرة</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Inline Multi-Tafsir Switcher inside Continuous Drawer */}
                    {openTafsirAyah === selectedVerse.numberInSurah && (
                      <div
                        data-testid={`tafsir-panel-${selectedVerse.numberInSurah}`}
                        className="mt-3 rounded-xl border border-[#D4AF37]/30 bg-[#FBF8F1] p-3.5 dark:bg-[#0A1815]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                            {tafsirEdition === 'jalalayn'
                              ? 'تفسير الجلالين'
                              : 'التفسير الميسّر'}{' '}
                            — الآية {formatArabicNumber(selectedVerse.numberInSurah)}
                          </p>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              data-testid="tafsir-edition-muyassar"
                              onClick={() =>
                                void handleSwitchTafsirEdition(
                                  'muyassar',
                                  selectedVerse.numberInSurah
                                )
                              }
                              className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold ${
                                tafsirEdition === 'muyassar'
                                  ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                                  : 'bg-white text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                              }`}
                            >
                              الميسّر
                            </button>
                            <button
                              type="button"
                              data-testid="tafsir-edition-jalalayn"
                              onClick={() =>
                                void handleSwitchTafsirEdition(
                                  'jalalayn',
                                  selectedVerse.numberInSurah
                                )
                              }
                              className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold ${
                                tafsirEdition === 'jalalayn'
                                  ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                                  : 'bg-white text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                              }`}
                            >
                              الجلالين
                            </button>
                          </div>
                        </div>
                        {tafsirLoading &&
                        !tafsirMap?.[selectedVerse.numberInSurah] ? (
                          <p className="mt-2 inline-flex items-center gap-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>جاري جلب التفسير وحفظه على جهازك...</span>
                          </p>
                        ) : tafsirMap?.[selectedVerse.numberInSurah] ? (
                          <p className="mt-2 text-sm leading-[1.9] text-[#15241F] dark:text-[#E6EAE8]">
                            {tafsirMap[selectedVerse.numberInSurah]}
                          </p>
                        ) : (
                          <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                            {tafsirError ??
                              'تعذّر عرض التفسير حاليًا؛ تأكد من الاتصال بالإنترنت للتحميل لأول مرة.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!selectedVerse && (
                  <p className={`mt-5 text-center text-xs ${paper.mutedClass}`}>
                    اضغط على أي آية لعرض تفسيرها الميسّر أو وضع علامة ملوّنة أو تدوين خاطرة تدبّر أو الاستماع منها
                  </p>
                )}
              </div>
            )}

            {/* ==================== MODE B: VERSE-BY-VERSE CARDS ==================== */}
            {viewMode === 'verses' && (
              <div
                data-testid="mushaf-verses-list"
                className={`mt-4 space-y-2.5 rounded-3xl border p-3.5 sm:p-5 ${paper.surfaceClass}`}
              >
                {surahPassage.showBasmalah && (
                  <p
                    className={`font-quran pb-2 text-center ${paper.accentClass}`}
                    style={{ fontSize: `${Math.max(20, fontSize - 2)}px` }}
                  >
                    {BASMALAH_UTHMANI}
                  </p>
                )}

                {surahPassage.verses.map((verse, idx) => {
                  const isCurrent =
                    Boolean(isActive) &&
                    engineState.phase !== 'idle' &&
                    engineState.currentVerseIndex === idx;
                  const isBookmarked =
                    bookmarks.mushaf?.surahNumber === surahMeta.number &&
                    bookmarks.mushaf?.verseIndex === idx;
                  const annotation =
                    verseAnnotations[`${surahMeta.number}:${verse.numberInSurah}`];
                  const colorMeta = annotation?.color
                    ? BOOKMARK_COLOR_META[annotation.color]
                    : null;
                  const isTafsirOpen = openTafsirAyah === verse.numberInSurah;
                  const ayahTafsir = tafsirMap?.[verse.numberInSurah];
                  const isMasked =
                    memMode !== 'off' && !revealedAyahs[verse.numberInSurah];
                  const displayedText = isMasked
                    ? maskVerseForMemorization(verse.text, memMode)
                    : verse.text;
                  const repeatCount =
                    verseRepeatCounts[verse.numberInSurah] ?? 0;

                  return (
                    <div
                      key={`${verse.surahNumber}:${verse.numberInSurah}`}
                      ref={(el) => {
                        verseElRefs.current[verse.numberInSurah] = el;
                      }}
                      className="space-y-2"
                    >
                      <div className="flex items-stretch gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (memMode !== 'off') {
                              setRevealedAyahs((prev) => ({
                                ...prev,
                                [verse.numberInSurah]:
                                  !prev[verse.numberInSurah],
                              }));
                            } else {
                              onSaveMushafBookmark(surahMeta.number, idx);
                              onPlayVerseAt(surahPassage, idx);
                            }
                          }}
                          className={`block flex-1 rounded-2xl px-4 py-3.5 text-right transition-colors ${
                            isCurrent
                              ? 'bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/60'
                              : colorMeta
                                ? colorMeta.tintClass
                                : 'bg-black/[0.03] hover:bg-black/[0.06] dark:bg-white/[0.04] dark:hover:bg-white/[0.07]'
                          }`}
                        >
                          <p
                            className={`font-quran leading-[2.25] ${paper.textClass}`}
                            style={{ fontSize: `${fontSize}px` }}
                          >
                            {displayedText}{' '}
                            <span
                              className={`inline-block px-1 text-[0.76em] tabular-nums ${paper.accentClass}`}
                            >
                              ﴿{formatArabicNumber(verse.numberInSurah)}﴾
                            </span>
                          </p>
                          {getSajdahAtVerse(surahMeta.number, verse.numberInSurah) && (
                            <span
                              data-testid={`sajdah-badge-${verse.numberInSurah}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenSajdahAyah((prev) =>
                                  prev === verse.numberInSurah
                                    ? null
                                    : verse.numberInSurah
                                );
                              }}
                              className="mt-1.5 inline-flex items-center rounded-lg border border-[#D4AF37]/60 bg-[#D4AF37]/16 px-2 py-0.5 text-[11px] font-bold text-[#8C6A10] dark:text-[#E9CE78]"
                            >
                              ۩ سجدة تلاوة — اضغط للدعاء والحكم
                            </span>
                          )}
                          {annotation?.note && (
                            <p className={`mt-1.5 text-xs ${paper.mutedClass}`}>
                              📝 {annotation.note}
                            </p>
                          )}
                          {memMode !== 'off' && (
                            <span
                              className={`mt-1 block text-[11px] font-medium ${paper.mutedClass}`}
                            >
                              {isMasked
                                ? 'اضغط لكشف الآية والتحقق من حفظك'
                                : 'الآية مكشوفة — اضغط لإخفائها مجددًا'}
                            </span>
                          )}
                        </button>

                        {/* Action Column */}
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            data-testid={`tafsir-toggle-${verse.numberInSurah}`}
                            aria-expanded={isTafsirOpen}
                            onClick={() =>
                              void handleToggleTafsir(verse.numberInSurah)
                            }
                            aria-label={`التفسير الميسّر للآية ${verse.numberInSurah}`}
                            className={`flex min-h-[38px] min-w-[42px] flex-1 items-center justify-center rounded-xl border transition-colors ${
                              isTafsirOpen
                                ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                                : 'btn-secondary'
                            }`}
                          >
                            <BookText className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            aria-label={`خاطرة تدبّر على الآية ${verse.numberInSurah}`}
                            onClick={() => {
                              if (editingNoteAyah === verse.numberInSurah) {
                                setEditingNoteAyah(null);
                              } else {
                                handleOpenNoteEditor(verse);
                              }
                            }}
                            className={`flex min-h-[38px] min-w-[42px] flex-1 items-center justify-center rounded-xl border transition-colors ${
                              annotation?.note
                                ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#124E39] dark:text-[#E9CE78]'
                                : 'btn-secondary'
                            }`}
                          >
                            <NotebookPen className="h-4 w-4" aria-hidden="true" />
                          </button>

                          {memMode !== 'off' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setVerseRepeatCounts((prev) => ({
                                  ...prev,
                                  [verse.numberInSurah]: Math.min(
                                    repeatTarget,
                                    (prev[verse.numberInSurah] ?? 0) + 1
                                  ),
                                }));
                                onPlayVerseAt(surahPassage, idx);
                              }}
                              aria-label={`استماع وتكرار الآية ${verse.numberInSurah}`}
                              className={`flex min-h-[38px] min-w-[42px] flex-1 flex-col items-center justify-center rounded-xl border px-1 text-[10px] font-bold tabular-nums ${
                                repeatCount >= repeatTarget
                                  ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]'
                                  : 'btn-secondary'
                              }`}
                            >
                              <Volume2 className="h-3 w-3" aria-hidden="true" />
                              <span>
                                {formatArabicNumber(repeatCount)}/
                                {formatArabicNumber(repeatTarget)}
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onSaveMushafBookmark(surahMeta.number, idx)
                              }
                              aria-label={`حفظ علامة القراءة عند الآية ${verse.numberInSurah}`}
                              className={`flex min-h-[38px] min-w-[42px] flex-1 items-center justify-center rounded-xl border ${
                                isBookmarked || annotation?.color
                                  ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#124E39] dark:text-[#E5C66F]'
                                  : 'btn-secondary'
                              }`}
                            >
                              <Bookmark className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Inline Tadabbur Note + Color Bookmark Editor */}
                      {editingNoteAyah === verse.numberInSurah && (
                        <div className="animate-panel-enter space-y-2.5 rounded-2xl border border-[#D4AF37]/35 bg-white p-3.5 dark:bg-[#0D1C19]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold text-[#586A63] dark:text-[#98ACA5]">
                              لون العلامة:
                            </span>
                            {BOOKMARK_COLORS.map((color) => {
                              const meta = BOOKMARK_COLOR_META[color];
                              const active = annotation?.color === color;
                              return (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() =>
                                    handleSetBookmarkColor(verse, color)
                                  }
                                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2 text-[11px] font-bold ${
                                    active
                                      ? `${meta.tintClass} ${meta.badgeClass}`
                                      : 'border-[#E4DAC2] bg-[#FAF7F0] text-[#586A63] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                                  }`}
                                >
                                  <span
                                    className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                                  />
                                  <span>{meta.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="اكتب خاطرة تدبّر على هذه الآية..."
                            className="w-full rounded-xl border border-[#E4DAC2] bg-[#FAF7F0] p-2.5 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveNote(verse)}
                              className="btn-primary min-h-[36px] rounded-xl px-4 text-xs font-bold"
                            >
                              حفظ
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteAyah(null)}
                              className="btn-secondary min-h-[36px] rounded-xl px-3 text-xs font-bold"
                            >
                              إغلاق
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Inline Sajdah Dua & Ruling inside Verse-by-Verse Mode */}
                      {openSajdahAyah === verse.numberInSurah && (
                        <div
                          data-testid="sajdah-inline-dua-panel"
                          className="animate-panel-enter rounded-2xl border border-[#D4AF37]/50 bg-[#FBF7EC] p-4 text-right dark:bg-[#0A1815]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                              ۩ {SAJDAH_DUA_AND_RULING.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => setOpenSajdahAyah(null)}
                              className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]"
                            >
                              إغلاق
                            </button>
                          </div>
                          <p className="font-quran mt-2 text-base leading-[2] text-[#15241F] dark:text-[#F4EFE4]">
                            «{SAJDAH_DUA_AND_RULING.dua}»
                          </p>
                          <p className="mt-1.5 text-xs leading-[1.8] text-[#4E6059] dark:text-[#B4C5BF]">
                            {SAJDAH_DUA_AND_RULING.ruling}
                          </p>
                        </div>
                      )}

                      {/* Inline Multi-Tafsir Panel */}
                      {isTafsirOpen && (
                        <div
                          data-testid={`tafsir-panel-${verse.numberInSurah}`}
                          className="animate-panel-enter rounded-2xl border border-[#D4AF37]/30 bg-white px-4 py-3.5 text-right dark:bg-[#0D1C19]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                                {tafsirEdition === 'jalalayn'
                                  ? 'تفسير الجلالين'
                                  : 'التفسير الميسّر'}{' '}
                                — الآية {formatArabicNumber(verse.numberInSurah)}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  data-testid="tafsir-edition-muyassar"
                                  onClick={() =>
                                    void handleSwitchTafsirEdition(
                                      'muyassar',
                                      verse.numberInSurah
                                    )
                                  }
                                  className={`min-h-[28px] rounded-lg px-2 text-[11px] font-bold ${
                                    tafsirEdition === 'muyassar'
                                      ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                                      : 'bg-[#FBF8F1] text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                                  }`}
                                >
                                  الميسّر
                                </button>
                                <button
                                  type="button"
                                  data-testid="tafsir-edition-jalalayn"
                                  onClick={() =>
                                    void handleSwitchTafsirEdition(
                                      'jalalayn',
                                      verse.numberInSurah
                                    )
                                  }
                                  className={`min-h-[28px] rounded-lg px-2 text-[11px] font-bold ${
                                    tafsirEdition === 'jalalayn'
                                      ? 'bg-[#124E39] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                                      : 'bg-[#FBF8F1] text-[#586A63] dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                                  }`}
                                >
                                  الجلالين
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                data-testid="download-ayah-png-btn"
                                onClick={() => handleDownloadAyahPng(verse)}
                                className="btn-secondary inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold"
                              >
                                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {pngExportedAyah === verse.numberInSurah
                                    ? 'تم الحفظ ✓'
                                    : 'بطاقة PNG'}
                                </span>
                              </button>
                              <WhatsAppShareButton
                                variant="compact"
                                label="واتساب"
                                ariaLabel={`مشاركة الآية ${verse.numberInSurah} وتفسيرها على واتساب`}
                                testId={`whatsapp-ayah-${verse.numberInSurah}`}
                                text={formatAyahForShare({
                                  surahTitle: surahPassage.title,
                                  ayahNumber: verse.numberInSurah,
                                  verseText: verse.text,
                                  tafsir: ayahTafsir,
                                })}
                              />
                              <button
                                type="button"
                                onClick={() => setOpenTafsirAyah(null)}
                                className="min-h-[34px] rounded-lg px-2 text-xs font-medium text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/5"
                              >
                                إغلاق
                              </button>
                            </div>
                          </div>
                          {tafsirLoading && !ayahTafsir ? (
                            <p className="mt-2 inline-flex items-center gap-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>
                                جاري جلب التفسير وحفظه على جهازك...
                              </span>
                            </p>
                          ) : ayahTafsir ? (
                            <p className="mt-2 text-sm leading-[1.9] text-[#15241F] dark:text-[#E6EAE8]">
                              {ayahTafsir}
                            </p>
                          ) : (
                            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                              {tafsirError ??
                                'تعذّر عرض التفسير حاليًا؛ تأكد من الاتصال بالإنترنت للتحميل لأول مرة.'}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Prev / Next Surah Footer Navigation */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
              {prevNextSurah.prev ? (
                <button
                  type="button"
                  onClick={() => onNavigateSurah(prevNextSurah.prev!.number)}
                  className="btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 text-xs font-bold"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  <span>السورة السابقة: {prevNextSurah.prev.name}</span>
                </button>
              ) : (
                <span />
              )}

              {prevNextSurah.next && (
                <button
                  type="button"
                  onClick={() => onNavigateSurah(prevNextSurah.next!.number)}
                  className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 text-xs font-bold"
                >
                  <span>السورة التالية: {prevNextSurah.next.name}</span>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        )}
      </section>

      <MushafReaderReferenceModal
        open={referenceModalOpen}
        onClose={() => setReferenceModalOpen(false)}
      />
    </div>
  );
};
