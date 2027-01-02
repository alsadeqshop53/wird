import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookMarked,
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  LayoutGrid,
  Library,
  Moon,
  Radio,
  Search,
  Sparkles,
  Sun,
  Waves,
  WifiOff,
  X,
} from 'lucide-react';
import { ADHKAR_ITEMS } from './data/adhkarData';
import type {
  AutoDhikrWhisperItem,
  QuranRadioStation,
} from './data/athkariEnhancementsData';
import { buildFallbackRuqyahPassage } from './data/duasAndRuqyahData';
import {
  RUQYAH_FAMILY_HOME_DUAS,
  RUQYAH_INTERACTIVE_DUAS,
} from './data/manasikAndRuqyahData';
import { AQEEDAH_ANCHOR } from './data/quranFallback';
import type {
  AdhkarJumpRequest,
  LibrarySection,
} from './components/AdhkarAndQuranLibraryView';

const AdhkarAndQuranLibraryView = lazy(() =>
  import('./components/AdhkarAndQuranLibraryView').then((m) => ({
    default: m.AdhkarAndQuranLibraryView,
  })),
);

const ViewSuspenseFallback = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[40vh] items-center justify-center"
  >
    <span className="animate-pulse text-sm font-medium text-emerald-700 dark:text-emerald-300">
      جارٍ تجهيز هذا القسم…
    </span>
  </div>
);
import { AutoDhikrWhisperToast } from './components/AutoDhikrWhisperToast';
import { CairoPrayerCard } from './components/CairoPrayerCard';
import { DailyOverviewHeader } from './components/DailyOverviewHeader';
const DailyReflectionShareCard = lazy(() =>
  import('./components/DailyReflectionShareCard').then((m) => ({
    default: m.DailyReflectionShareCard,
  })),
);
import { DailyWorshipHubCard } from './components/DailyWorshipHubCard';
import type { DuasTabSection } from './components/DuasAndJournalView';

const DuasAndJournalView = lazy(() =>
  import('./components/DuasAndJournalView').then((m) => ({
    default: m.DuasAndJournalView,
  })),
);
import type { MushafDirectoryTab } from './components/FullQuranKhatmahView';

const FullQuranKhatmahView = lazy(() =>
  import('./components/FullQuranKhatmahView').then((m) => ({
    default: m.FullQuranKhatmahView,
  })),
);
const GlobalSearchOverlay = lazy(() =>
  import('./components/GlobalSearchOverlay').then((m) => ({
    default: m.GlobalSearchOverlay,
  })),
);
const KhushuAmbientModal = lazy(() =>
  import('./components/KhushuAmbientModal').then((m) => ({
    default: m.KhushuAmbientModal,
  })),
);
const FirstVisitOnboarding = lazy(() =>
  import('./components/FirstVisitOnboarding').then((m) => ({
    default: m.FirstVisitOnboarding,
  })),
);
const SmartRatingPrompt = lazy(() =>
  import('./components/SmartRatingPrompt').then((m) => ({
    default: m.SmartRatingPrompt,
  })),
);
import type { KnowledgeJumpRequest } from './components/IslamicKnowledgeView';

const IslamicKnowledgeView = lazy(() =>
  import('./components/IslamicKnowledgeView').then((m) => ({
    default: m.IslamicKnowledgeView,
  })),
);
import type { MuslimToolsJumpRequest } from './components/MuslimToolsView';
import { NightClosingCard } from './components/NightClosingCard';
const NightFocusOverlay = lazy(() =>
  import('./components/NightFocusOverlay').then((m) => ({
    default: m.NightFocusOverlay,
  })),
);
import { PWAInstallButton } from './components/PWAInstallButton';
import { ConnectivityBanner } from './components/ConnectivityBanner';
import { ServiceWorkerUpdateToast } from './components/ServiceWorkerUpdateToast';
const QuickAccessHubModal = lazy(() =>
  import('./components/QuickAccessHubModal').then((m) => ({
    default: m.QuickAccessHubModal,
  })),
);
const RamadanSection = lazy(() =>
  import('./components/ramadan/RamadanSection').then((m) => ({
    default: m.RamadanSection,
  })),
);
import { QuranProtectionSection } from './components/QuranProtectionSection';
import {
  QuranRadioMiniBar,
  QuranRadioModal,
  type RadioSleepTimerMinutes,
} from './components/QuranRadioModal';
import { ReadingTypographyPopover } from './components/ReadingTypographyPopover';
import {
  DEFAULT_RATING_STATE,
  parseRatingState,
  shouldShowRatingPrompt,
  applyRatingSeen,
  applyRatingSubmitted,
  type RatingPromptState,
} from './utils/smartRatingLogic';
const RecordAndSettingsView = lazy(() =>
  import('./components/RecordAndSettingsView').then((m) => ({
    default: m.RecordAndSettingsView,
  })),
);
import { SalawatAndKhalwahCard } from './components/SalawatAndKhalwahCard';
import { ShareAppButton } from './components/ShareAppButton';
import { TahlilCounterCard } from './components/TahlilCounterCard';
import { TodayQuickCompanionBar } from './components/TodayQuickCompanionBar';
import { WeeklySunnahChallengeCard } from './components/WeeklySunnahChallengeCard';
import { JannahGardenCard } from './components/JannahGardenCard';
import {
  KHUSHU_PRESETS,
  khushuAudioEngine,
  type KhushuChannelId,
} from './utils/khushuAmbientAudio';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useRepeatAfterMe } from './hooks/useRepeatAfterMe';
import { useWakeLock } from './hooks/useWakeLock';
import {
  dispatchLocalNotification,
  getBrowserNotificationPermission,
  registerServiceWorker,
  requestLocalNotificationPermission,
  sendTestLocalNotification,
} from './services/pushService';
import {
  downloadOfflineQuranPack,
  fetchAllQuranPassages,
  getCachedQuranPassages,
  type OfflinePackProgress,
} from './services/quranService';
import {
  computeLocalLifetimeTotals,
  ensureInitialLocalLogs,
  exportBackupFile,
  loadBelovedDuas,
  loadCardsStudioState,
  loadCustomAdhkar,
  loadCustomDuas,
  loadCustomHabits,
  loadDailyDuaWird,
  loadDuaJournal,
  loadFastingTracker,
  loadFavoriteDhikrIds,
  loadFavoriteDuaIds,
  loadFavoriteNameNumbers,
  loadHifzProgress,
  loadIstikharaLog,
  loadKhatmahProgress,
  loadKnowledgeProgress,
  loadLastBackupAt,
  loadLocalSettings,
  loadManasikProgress,
  loadQadaPrayers,
  loadReadingBookmarks,
  loadReflectedNameNumbers,
  loadRepentanceState,
  loadRuqyahProgram,
  loadSeasonalPlanner,
  loadTasbihItems,
  loadVerseAnnotations,
  loadWasiyyahState,
  loadZakatState,
  mergeImportedBackup,
  requestPersistentStorage,
  resetAllProgressForFreshStart,
  saveBelovedDuas,
  saveCardsStudioState,
  saveCustomAdhkar,
  saveCustomDuas,
  saveCustomHabits,
  saveDailyDuaWird,
  saveDuaJournal,
  saveFastingTracker,
  saveFavoriteDhikrIds,
  saveFavoriteDuaIds,
  saveFavoriteNameNumbers,
  saveHifzProgress,
  saveIstikharaLog,
  saveKhatmahProgress,
  saveKnowledgeProgress,
  saveLocalLogsMap,
  saveLocalSettings,
  saveManasikProgress,
  saveQadaPrayers,
  saveReadingBookmarks,
  saveReflectedNameNumbers,
  saveRepentanceState,
  saveRuqyahProgram,
  saveSeasonalPlanner,
  saveTasbihItems,
  saveVerseAnnotations,
  saveWasiyyahState,
  saveZakatState,
} from './services/wirdSyncService';
import type {
  AdhkarCategoryKey,
  AppTab,
  BelovedDuaPerson,
  BelovedDuaRelation,
  BelovedSituationKey,
  BirrKinKey,
  CardsStudioState,
  CustomDailyHabit,
  CustomHabitCategory,
  DailyDuaWirdState,
  DailyWirdLog,
  DhikrItem,
  DuaItem,
  DuaJournalCategory,
  KnowledgeSectionKey,
  DuaJournalEntry,
  ExtendedPassageKey,
  FardPrayerKey,
  FastingTrackerState,
  FocusModeTarget,
  FridaySunnahKey,
  HifzProgressMap,
  IstighfarFormulaId,
  IstikharaOutcome,
  IstikharaRecord,
  KhatmahProgress,
  KnowledgeProgress,
  ManasikProgress,
  MuhasabahKey,
  ParadiseTreasureKey,
  QadaPrayersState,
  QuranPassage,
  QuranPassageKey,
  RawatibKey,
  ReadingBookmarks,
  RepentanceState,
  RuqyahProgramId,
  RuqyahProgramTrackerState,
  SadaqahKey,
  SeasonalPlannerState,
  SunnahPrayerKey,
  SurahHifzRecord,
  TahlilPeriod,
  TasbihItem,
  TasbihTone,
  UserSettings,
  VerseAnnotation,
  WasiyyahState,
  ZakatState,
} from './types/wird';
import { pickNextAutoDhikrWhisper } from './utils/athkariEnhancementsLogic';
import {
  calculatePrayerTimesForLocation,
  getTimeZoneDateString,
} from './utils/cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from './utils/companionToolsLogic';
import { toggleJournalPersistToday } from './utils/duasJournalHelpers';
import { getUiFontScalePercent } from './utils/finalMasterLogic';
import type { GlobalSearchDestination } from './utils/globalSearchLogic';
import {
  clampQuranFontSize,
  resolveReadingFontOption,
} from './utils/readingTypographyLogic';
import {
  RADIO_CONNECT_TIMEOUT_MS,
  buildRadioPlaybackChain,
  evaluateRadioWatchdog,
  getRadioConnectTimeoutMessageAr,
  getRadioSourceUnavailableMessageAr,
} from './utils/radioResilienceLogic';
import { resolveThemePreference } from './utils/wirdLogic';
import { SidebarShell } from './components/SidebarShell';
import { DetailPageShell } from './components/DetailPageShell';
import { Menu } from 'lucide-react';
import { findSidebarPage } from './data/sidebarRegistry';
import { findDetailContentById } from './data/detailPageContent';
import {
  buildSidebarHash,
  parseSidebarPageHash,
} from './utils/sidebarHashLogic';
import { playTasbihSound } from './utils/tasbihAudio';
import type { SmartWirdTargetType } from './utils/todayMasterLogic';
import { DEVICE_TIMEZONE } from './utils/deviceTimezone';
import {
  armClosedStateSalawat,
  loadSalawatNotifyPrefs,
  startSalawatNotifier,
} from './utils/salawatNotifier';
import {
  loadResumePosition,
  saveResumePosition,
  type ResumePosition,
} from './utils/resumePosition';
import { isValidSidebarTarget, type SidebarTarget } from './data/sidebarRegistry';
import type { RamadanPageKey } from './components/ramadan/RamadanSection';
import {
  DuasPortalSection,
  KnowledgePortalSection,
  LibraryPortalSection,
  RecordPortalSection,
  TodayPortalSection,
} from './components/SectionPortals';
import {
  buildLast30DaysHeatmap,
  calculateCurrentStreak,
  createEmptyDailyLog,
  evaluateLocalReminders,
  formatArabicNumber,
  getCairoDateString,
  getCairoFormattedDates,
  getCairoTimeParts,
  getDefaultTahlilPeriod,
  getPassageDoneField,
  isCairoFriday,
  type LocalReminderNotification,
} from './utils/wirdLogic';

const CORE_PASSAGE_KEYS = new Set<QuranPassageKey>([
  'ayat_kursi',
  'baqarah_last3',
  'falaq',
  'nas',
]);

/** Subtle inline Rub el Hizb geometric emblem (Emerald & Warm Gold). */
const RubElHizbEmblem: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <rect
      x="6"
      y="6"
      width="20"
      height="20"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <rect
      x="6"
      y="6"
      width="20"
      height="20"
      rx="2"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <circle cx="16" cy="16" r="3" fill="currentColor" opacity="0.85" />
  </svg>
);

export default function App() {
  const isOnline = useOnlineStatus();

  const [todayCairo, setTodayCairo] = useState<string>(() => getCairoDateString());
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [libraryJump, setLibraryJump] = useState<{
    section: LibrarySection;
    nonce: number;
  }>({ section: 'adhkar', nonce: 0 });
  const [adhkarJump, setAdhkarJump] = useState<AdhkarJumpRequest | null>(null);
  const [knowledgeJump, setKnowledgeJump] =
    useState<KnowledgeJumpRequest | null>(null);
  const [toolsJump, setToolsJump] = useState<MuslimToolsJumpRequest | null>(
    null
  );
  const [duasJump, setDuasJump] = useState<{
    section: DuasTabSection;
    nonce: number;
  }>({ section: 'istighfar', nonce: 0 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAccessOpen, setQuickAccessOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailPageId, setDetailPageId] = useState<string | null>(null);
  const [quranJump, setQuranJump] = useState<{
    surahNumber: number | null;
    directoryTab?: MushafDirectoryTab;
    topicsSubTab?: 'topics' | 'sajdah';
    nonce: number;
  }>({ surahNumber: null, nonce: 0 });
  const [heartJump, setHeartJump] = useState<{
    stateId: string | null;
    nonce: number;
  }>({ stateId: null, nonce: 0 });
  const [jumpPassageSignal, setJumpPassageSignal] = useState<{
    key: QuranPassageKey;
    nonce: number;
  } | null>(null);

  const [tahlilPeriod, setTahlilPeriod] = useState<TahlilPeriod>(() =>
    getDefaultTahlilPeriod()
  );
  const [selectedFormula, setSelectedFormula] =
    useState<IstighfarFormulaId>('kabir');
  const [focusTarget, setFocusTarget] = useState<FocusModeTarget | null>(null);

  // Auto-Dhikr Whisper (Athkari-inspired serene periodic toast)
  const [activeWhisper, setActiveWhisper] =
    useState<AutoDhikrWhisperItem | null>(null);
  const lastWhisperIdRef = useRef<string | null>(null);

  // Live 24/7 Quran Radio Player (persistent across tabs)
  const [radioOpen, setRadioOpen] = useState(false);
  const [radioStation, setRadioStation] = useState<QuranRadioStation | null>(null);
  const [radioPlaying, setRadioPlaying] = useState(false);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);
  const [radioSleepMin, setRadioSleepMin] = useState<RadioSleepTimerMinutes>(0);
  const [radioSleepRemainingSec, setRadioSleepRemainingSec] = useState<
    number | null
  >(null);
  // Wing 8: onboarding + smart rating state (تُحفظ محليًا على الجهاز)
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('wird.onboarding.v1') !== 'done';
    } catch {
      return true;
    }
  });
  const [ratingState, setRatingState] = useState<RatingPromptState>(() => {
    try {
      return parseRatingState(localStorage.getItem('wird.rating.v1'));
    } catch {
      return DEFAULT_RATING_STATE;
    }
  });
  const [ratingOpen, setRatingOpen] = useState(false);
  const [typographyOpenSignal, setTypographyOpenSignal] = useState(0);
  const radioMediaRef = useRef<HTMLMediaElement | null>(null);
  const radioMediaKindRef = useRef<'audio' | 'hls' | null>(null);
  const radioHlsRef = useRef<{ destroy: () => void } | null>(null);
  const radioAdvanceRef = useRef<(() => void) | null>(null);
  const radioWatchdogRef = useRef<number | null>(null);

  // 100% Offline Khushu Ambient Soundscape Mixer
  const [khushuOpen, setKhushuOpen] = useState(false);
  const [khushuPlaying, setKhushuPlaying] = useState(false);
  const [khushuLevels, setKhushuLevels] = useState<
    Record<KhushuChannelId, number>
  >(() => ({ ...KHUSHU_PRESETS[0].levels }));
  const [khushuSleepMin, setKhushuSleepMin] = useState<number>(0);
  const [khushuSleepRemainingSec, setKhushuSleepRemainingSec] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (!khushuPlaying || khushuSleepRemainingSec === null) return;
    if (khushuSleepRemainingSec <= 0) {
      khushuAudioEngine.stop();
      setKhushuPlaying(false);
      setKhushuSleepMin(0);
      setKhushuSleepRemainingSec(null);
      return;
    }
    const timer = window.setInterval(() => {
      setKhushuSleepRemainingSec((prev) =>
        prev === null ? null : Math.max(0, prev - 1)
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [khushuPlaying, khushuSleepRemainingSec]);

  useEffect(() => {
    return () => {
      khushuAudioEngine.stop();
    };
  }, []);

  const handleToggleKhushuPlay = useCallback(() => {
    if (khushuPlaying) {
      khushuAudioEngine.stop();
      setKhushuPlaying(false);
    } else {
      const ok = khushuAudioEngine.start(khushuLevels);
      setKhushuPlaying(ok);
      if (ok && khushuSleepMin > 0 && khushuSleepRemainingSec === null) {
        setKhushuSleepRemainingSec(khushuSleepMin * 60);
      }
    }
  }, [khushuPlaying, khushuLevels, khushuSleepMin, khushuSleepRemainingSec]);

  const handleChangeKhushuLevel = useCallback(
    (id: KhushuChannelId, value: number) => {
      setKhushuLevels((prev) => {
        const next = { ...prev, [id]: value };
        if (khushuPlaying) {
          khushuAudioEngine.updateLevels(next);
        }
        return next;
      });
    },
    [khushuPlaying]
  );

  const handleApplyKhushuPreset = useCallback(
    (levels: Record<KhushuChannelId, number>) => {
      const copy = { ...levels };
      setKhushuLevels(copy);
      const ok = khushuAudioEngine.start(copy);
      setKhushuPlaying(ok);
    },
    []
  );

  const handleSelectKhushuSleepTimer = useCallback((mins: number) => {
    setKhushuSleepMin(mins);
    setKhushuSleepRemainingSec(mins > 0 ? mins * 60 : null);
  }, []);

  const [settings, setSettings] = useState<UserSettings>(() =>
    loadLocalSettings()
  );
  const [logsMap, setLogsMap] = useState<Record<string, DailyWirdLog>>(() =>
    ensureInitialLocalLogs(getCairoDateString())
  );
  const [duaJournal, setDuaJournal] = useState<DuaJournalEntry[]>(() =>
    loadDuaJournal()
  );
  const [belovedDuas, setBelovedDuas] = useState<BelovedDuaPerson[]>(() =>
    loadBelovedDuas()
  );
  const [customDuas, setCustomDuas] = useState<DuaItem[]>(() =>
    loadCustomDuas()
  );
  const [favoriteDuaIds, setFavoriteDuaIds] = useState<string[]>(() =>
    loadFavoriteDuaIds()
  );
  const [bookmarks, setBookmarks] = useState<ReadingBookmarks>(() =>
    loadReadingBookmarks()
  );
  const [khatmah, setKhatmah] = useState<KhatmahProgress>(() =>
    loadKhatmahProgress()
  );
  const [knowledgeProgress, setKnowledgeProgress] = useState<KnowledgeProgress>(
    () => loadKnowledgeProgress()
  );
  const [hifzProgress, setHifzProgress] = useState<HifzProgressMap>(() =>
    loadHifzProgress()
  );
  const [verseAnnotations, setVerseAnnotations] = useState<
    Record<string, VerseAnnotation>
  >(() => loadVerseAnnotations());
  const [tasbihItems, setTasbihItems] = useState<TasbihItem[]>(() =>
    loadTasbihItems()
  );
  const [fastingTracker, setFastingTracker] = useState<FastingTrackerState>(() =>
    loadFastingTracker()
  );
  const [qadaPrayers, setQadaPrayers] = useState<QadaPrayersState>(() =>
    loadQadaPrayers()
  );
  const [wasiyyah, setWasiyyah] = useState<WasiyyahState>(() =>
    loadWasiyyahState()
  );
  const [customHabits, setCustomHabits] = useState<CustomDailyHabit[]>(() =>
    loadCustomHabits()
  );
  const [seasonalPlanner, setSeasonalPlanner] = useState<SeasonalPlannerState>(
    () => loadSeasonalPlanner()
  );
  const [repentance, setRepentance] = useState<RepentanceState>(() =>
    loadRepentanceState()
  );
  const [manasik, setManasik] = useState<ManasikProgress>(() =>
    loadManasikProgress()
  );
  const [customAdhkar, setCustomAdhkar] = useState<DhikrItem[]>(() =>
    loadCustomAdhkar()
  );
  const [favoriteDhikrIds, setFavoriteDhikrIds] = useState<string[]>(() =>
    loadFavoriteDhikrIds()
  );
  const [reflectedNameNumbers, setReflectedNameNumbers] = useState<number[]>(
    () => loadReflectedNameNumbers()
  );
  const [favoriteNameNumbers, setFavoriteNameNumbers] = useState<number[]>(
    () => loadFavoriteNameNumbers()
  );
  const [dailyDuaWird, setDailyDuaWird] = useState<DailyDuaWirdState>(() =>
    loadDailyDuaWird()
  );
  const [istikharaLog, setIstikharaLog] = useState<IstikharaRecord[]>(() =>
    loadIstikharaLog()
  );
  const [ruqyahProgram, setRuqyahProgram] = useState<RuqyahProgramTrackerState>(
    () => loadRuqyahProgram()
  );
  const [zakatState, setZakatState] = useState<ZakatState>(() =>
    loadZakatState()
  );
  const [cardsStudio, setCardsStudio] = useState<CardsStudioState>(() =>
    loadCardsStudioState()
  );
  // Privacy PIN session lock state: locked on fresh load whenever a PIN is set
  const [isPrivacyUnlocked, setIsPrivacyUnlocked] = useState<boolean>(
    () => !loadLocalSettings().privacy_pin_hash
  );
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() =>
    loadLastBackupAt()
  );
  // سلّم الصفحات المستقلة: لكل تبويب بوّابته، وكل صنف في القائمة صفحة مستقلة
  const [todayPage, setTodayPage] = useState<
    'portal' | 'essentials' | 'worship' | 'flow'
  >('portal');
  const [recordPage, setRecordPage] = useState<'portal' | 'tools' | 'log'>(
    'portal'
  );
  const [knowledgePage, setKnowledgePage] = useState<
    'portal' | KnowledgeSectionKey
  >('portal');
  const [libraryPage, setLibraryPage] = useState<'portal' | LibrarySection>(
    'portal'
  );
  const [duasPage, setDuasPage] = useState<'portal' | DuasTabSection>(
    'portal'
  );
  const [ramadanPage, setRamadanPage] = useState<RamadanPageKey>('portal');
  // «عودًا بحير» — آخر موضع للاستئناف في الديوان وبوابة اليوم
  const [resumePosition, setResumePosition] = useState<ResumePosition | null>(
    () => loadResumePosition()
  );

  const [passages, setPassages] = useState<Record<QuranPassageKey, QuranPassage>>(
    () => getCachedQuranPassages(loadLocalSettings().preferred_reciter)
  );

  // Local notifications & in-app smart reminder banner
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => getBrowserNotificationPermission());
  const [notificationStatusMessage, setNotificationStatusMessage] = useState<
    string | null
  >(null);
  const [activeReminderBanner, setActiveReminderBanner] =
    useState<LocalReminderNotification | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  const todayLog: DailyWirdLog = useMemo(() => {
    return logsMap[todayCairo] ?? createEmptyDailyLog(todayCairo);
  }, [logsMap, todayCairo]);

  const fridayToday = useMemo(() => isCairoFriday(), [todayCairo]);

  const currentPrayerContext = useMemo(() => {
    const now = new Date();
    const loc = settings.prayer_location ?? DEFAULT_PRAYER_LOCATION;
    const schedule = calculatePrayerTimesForLocation(
      loc,
      now,
      settings.prayer_time_offset_minutes ?? 0
    );
    const hmParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: loc.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const curH = Number(hmParts.find((p) => p.type === 'hour')?.value ?? '0');
    const curM = Number(hmParts.find((p) => p.type === 'minute')?.value ?? '0');
    const nowMinutesFromMidnight = (curH === 24 ? 0 : curH) * 60 + curM;
    return { schedule, nowMinutesFromMidnight };
  }, [
    settings.prayer_location,
    settings.prayer_time_offset_minutes,
    todayCairo,
  ]);

  // Mirror of the OS dark preference — يُحسّن أيقونة التبديل والقيم المحسومة في وضع «متابعة الجهاز»
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );
  const resolvedTheme = resolveThemePreference(settings.theme, systemPrefersDark);

  // Apply Dark/Light theme class & theme-color meta synchronously
  // «متابعة الجهاز» تُحسم بـ matchMedia وتتجاوب حيًا مع تبديل النظام (wing 8)
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (dark: boolean) => {
      root.classList.toggle('dark', dark);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', dark ? '#0A1412' : '#FAF8F5');
      }
    };
    if (settings.theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      setSystemPrefersDark(media.matches);
      applyTheme(media.matches);
      const onSystemChange = (event: MediaQueryListEvent) => {
        setSystemPrefersDark(event.matches);
        applyTheme(event.matches);
      };
      media.addEventListener('change', onSystemChange);
      return () => media.removeEventListener('change', onSystemChange);
    }
    applyTheme(resolveThemePreference(settings.theme, false) === 'dark');
    return undefined;
  }, [settings.theme]);

  // Apply Global UI Font Scale (100% / 106% / 112%)
  useEffect(() => {
    document.documentElement.style.fontSize = `${getUiFontScalePercent(
      settings.ui_font_scale
    )}%`;
  }, [settings.ui_font_scale]);

  // Apply Curated Arabic Reading Font across Mushaf, Adhkar, Duas & Knowledge
  useEffect(() => {
    const resolved = resolveReadingFontOption(settings.reading_font_family);
    document.documentElement.dataset.readingFont = resolved.id;
  }, [settings.reading_font_family]);

  // Reset scroll to top cleanly when switching primary navigation tabs
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Register Service Worker + request persistent browser storage so data is never evicted
  useEffect(() => {
    void registerServiceWorker();
    void requestPersistentStorage();
  }, []);

  // Wing 8: manifest shortcuts deep links (?go=today|quran|library|radio|khushu)
  useEffect(() => {
    const go = new URLSearchParams(window.location.search).get('go');
    if (!go) return;
    if (go === 'radio') {
      setActiveTab('today');
      setRadioOpen(true);
    } else if (go === 'khushu') {
      setActiveTab('today');
      setKhushuOpen(true);
    } else if (go === 'today' || go === 'quran' || go === 'library') {
      setActiveTab(go);
    }
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Global Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Midnight Cairo date check + Local Smart Reminder scheduler (every 60s)
  useEffect(() => {
    const checkCairoClockAndReminders = () => {
      const now = new Date();
      const nowCairo = getCairoDateString(now);
      setTodayCairo((prev) => (prev === nowCairo ? prev : nowCairo));

      // Gentle prayer-entry alert based on user's selected city, timezone & manual offset
      if (settings.prayer_alert_enabled) {
        const loc = settings.prayer_location ?? DEFAULT_PRAYER_LOCATION;
        const schedule = calculatePrayerTimesForLocation(
          loc,
          now,
          settings.prayer_time_offset_minutes ?? 0
        );
        const locDate = getTimeZoneDateString(loc.timeZone, now);
        const hmParts = new Intl.DateTimeFormat('en-GB', {
          timeZone: loc.timeZone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).formatToParts(now);
        const curH = Number(hmParts.find((p) => p.type === 'hour')?.value ?? '0');
        const curM = Number(hmParts.find((p) => p.type === 'minute')?.value ?? '0');
        const curTotalMin = (curH === 24 ? 0 : curH) * 60 + curM;

        for (const p of schedule.prayers) {
          if (p.key === 'sunrise') continue;
          if (Math.abs(curTotalMin - p.minutesFromMidnight) <= 1) {
            const prayerDedupe = `prayer:${locDate}:${p.key}`;
            if (!firedRemindersRef.current.has(prayerDedupe)) {
              firedRemindersRef.current.add(prayerDedupe);
              const cleanName = (settings.display_name ?? '').trim();
              const closing = cleanName ? `تقبّل الله منك يا ${cleanName}.` : 'تقبّل الله منك.';
              const body = `حان الآن موعد أذان ${p.nameAr} (${p.formatted12Ar}) في ${loc.nameAr.split('،')[0]} — ${closing}`;
              if (settings.sound_enabled) {
                playTasbihSound(true);
              }
              setActiveReminderBanner({
                kind: 'morning',
                tag: `prayer-${p.key}`,
                title: `دخل وقت صلاة ${p.nameAr}`,
                body,
                targetTab: 'today',
              });
              void dispatchLocalNotification({
                title: `دخل وقت صلاة ${p.nameAr}`,
                body,
                tag: prayerDedupe,
              });
            }
            break;
          }
        }
      }

      if (!settings.local_reminders_enabled) return;
      const { hhmm } = getCairoTimeParts(now);
      const due = evaluateLocalReminders(hhmm, settings, todayLog, {
        isFriday: isCairoFriday(now),
      });

      for (const reminder of due) {
        const dedupeKey = `${nowCairo}:${reminder.tag}:${hhmm.slice(0, 2)}`;
        if (firedRemindersRef.current.has(dedupeKey)) continue;
        firedRemindersRef.current.add(dedupeKey);
        setActiveReminderBanner(reminder);
        void dispatchLocalNotification({
          title: reminder.title,
          body: reminder.body,
          tag: `${reminder.tag}-${nowCairo}`,
        });
        break;
      }
    };

    // Sync Cairo date immediately; defer first in-app reminder banner by 20s
    // so opening the app never gets covered by an intrusive arrival banner.
    const initialCairo = getCairoDateString(new Date());
    setTodayCairo((prev) => (prev === initialCairo ? prev : initialCairo));

    const initialTimer = window.setTimeout(checkCairoClockAndReminders, 20_000);
    const interval = window.setInterval(checkCairoClockAndReminders, 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [settings, todayLog]);

  // Load core Quranic passages from Al-Quran Cloud v1 whenever reciter changes
  useEffect(() => {
    let cancelled = false;
    setPassages(getCachedQuranPassages(settings.preferred_reciter));
    void fetchAllQuranPassages(settings.preferred_reciter).then((fresh) => {
      if (!cancelled) {
        setPassages(fresh);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [settings.preferred_reciter]);

  // Mutate today's DailyWirdLog with instant localStorage persistence
  const updateTodayLog = useCallback(
    (updater: (current: DailyWirdLog) => DailyWirdLog) => {
      setLogsMap((prev) => {
        const current = prev[todayCairo] ?? createEmptyDailyLog(todayCairo);
        const next: DailyWirdLog = {
          ...updater(current),
          wird_date: todayCairo,
          updated_at: new Date().toISOString(),
        };
        const updatedMap = { ...prev, [todayCairo]: next };
        saveLocalLogsMap(updatedMap);
        return updatedMap;
      });
    },
    [todayCairo]
  );

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next: UserSettings = { ...prev, ...patch };
      saveLocalSettings(next);
      return next;
    });
  }, []);

  // القائمة الجانبية الخارقة: روابط عميقة #/p/<صفحة|تفصيل> مع دعم كامل لزر الرجوع
  // (موضعة بعد handleUpdateSettings لأن أهداف الأوضاع والأقسام تستخدمه)
  const navigateToSidebarTarget = useCallback(
    (target: SidebarTarget) => {
      // سلّم الصفحات: كل هدف يفتح صفحته المستقلة، والاسم الأصلي يفتح البوّابة
      switch (target) {
        case 'radio':
          setActiveTab('today');
          setRadioOpen(true);
          break;
        case 'khushu':
          setActiveTab('today');
          setKhushuOpen(true);
          break;
        case 'search':
          setSearchOpen(true);
          break;
        case 'quick-access':
          setQuickAccessOpen(true);
          break;
        case 'quran-typography':
          setActiveTab('quran');
          setTypographyOpenSignal((n) => n + 1);
          break;
        case 'today':
          setActiveTab('today');
          setTodayPage('portal');
          break;
        case 'today-essentials':
          setActiveTab('today');
          setTodayPage('essentials');
          break;
        case 'today-worship':
          setActiveTab('today');
          setTodayPage('worship');
          break;
        case 'today-flow':
          setActiveTab('today');
          setTodayPage('flow');
          break;
        case 'record':
          setActiveTab('record');
          setRecordPage('portal');
          break;
        case 'record-tools':
          setActiveTab('record');
          setRecordPage('tools');
          break;
        case 'record-log':
          setActiveTab('record');
          setRecordPage('log');
          break;
        case 'tools-heart-daily':
        case 'tools-friday':
        case 'tools-manasik':
        case 'tools-repentance':
        case 'tools-finance-qibla':
        case 'tools-cards-studio': {
          const toolsMap = {
            'tools-heart-daily': 'heart_daily',
            'tools-friday': 'friday_seasons',
            'tools-manasik': 'manasik',
            'tools-repentance': 'repentance_privacy',
            'tools-finance-qibla': 'finance_qibla',
            'tools-cards-studio': 'cards_studio',
          } as const;
          setActiveTab('record');
          setRecordPage('tools');
          setToolsJump({
            section: toolsMap[target],
            nonce: Date.now(),
          });
          break;
        }
        case 'knowledge':
          setActiveTab('knowledge');
          setKnowledgePage('portal');
          break;
        case 'knowledge-lessons':
          setActiveTab('knowledge');
          setKnowledgePage('lessons');
          break;
        case 'knowledge-encyclopedia':
        case 'knowledge-encyclopedia-mistakes':
        case 'knowledge-encyclopedia-distinctions':
        case 'knowledge-encyclopedia-virtues':
        case 'knowledge-encyclopedia-major-sins':
        case 'knowledge-encyclopedia-mirath': {
          const encyMap = {
            'knowledge-encyclopedia-mistakes': 'mistakes',
            'knowledge-encyclopedia-distinctions': 'distinctions',
            'knowledge-encyclopedia-virtues': 'virtues',
            'knowledge-encyclopedia-major-sins': 'major_sins',
            'knowledge-encyclopedia-mirath': 'mirath',
          } as const;
          setActiveTab('knowledge');
          setKnowledgePage('encyclopedia');
          if (target !== 'knowledge-encyclopedia') {
            setKnowledgeJump({
              section: 'encyclopedia',
              track: undefined,
              lessonId: undefined,
              guideId: undefined,
              qaQuery: undefined,
              gemShelf: undefined,
              adabCategory: undefined,
              seerahSubTab: undefined,
              encyclopediaSubTab: encyMap[target],
              nonce: Date.now(),
            });
          }
          break;
        }
        case 'knowledge-seerah':
        case 'knowledge-seerah-timeline':
        case 'knowledge-seerah-sunnahs':
        case 'knowledge-seerah-cards': {
          const seerahMap = {
            'knowledge-seerah-timeline': 'timeline',
            'knowledge-seerah-sunnahs': 'sunnahs',
            'knowledge-seerah-cards': 'flashcards',
          } as const;
          setActiveTab('knowledge');
          setKnowledgePage('seerah_sunnah');
          if (target !== 'knowledge-seerah') {
            setKnowledgeJump({
              section: 'seerah_sunnah',
              track: undefined,
              lessonId: undefined,
              guideId: undefined,
              qaQuery: undefined,
              gemShelf: undefined,
              adabCategory: undefined,
              seerahSubTab: seerahMap[target],
              encyclopediaSubTab: undefined,
              nonce: Date.now(),
            });
          }
          break;
        }
        case 'knowledge-nawawi':
          setActiveTab('knowledge');
          setKnowledgePage('nawawi');
          break;
        case 'knowledge-gems':
          setActiveTab('knowledge');
          setKnowledgePage('gems');
          break;
        case 'knowledge-adab':
          setActiveTab('knowledge');
          setKnowledgePage('adab');
          break;
        case 'knowledge-stories':
          setActiveTab('knowledge');
          setKnowledgePage('stories');
          break;
        case 'knowledge-worship':
          setActiveTab('knowledge');
          setKnowledgePage('worship');
          break;
        case 'knowledge-qa':
          setActiveTab('knowledge');
          setKnowledgePage('qa');
          break;
        case 'knowledge-quiz':
          setActiveTab('knowledge');
          setKnowledgePage('quiz');
          break;
        case 'library':
          setActiveTab('library');
          setLibraryPage('portal');
          break;
        case 'library-adhkar':
          setActiveTab('library');
          setLibraryPage('adhkar');
          break;
        case 'library-situations':
          setActiveTab('library');
          setLibraryPage('situations');
          break;
        case 'library-tasbih':
          setActiveTab('library');
          setLibraryPage('tasbih');
          break;
        case 'library-ruqyah':
          setActiveTab('library');
          setLibraryPage('ruqyah');
          break;
        case 'library-names':
          setActiveTab('library');
          setLibraryPage('names');
          break;
        case 'duas':
          setActiveTab('duas');
          setDuasPage('portal');
          break;
        case 'duas-istighfar':
          setActiveTab('duas');
          setDuasPage('istighfar');
          break;
        case 'duas-tasbih':
          setActiveTab('duas');
          setDuasPage('tasbih');
          break;
        case 'duas-duas':
          setActiveTab('duas');
          setDuasPage('duas');
          break;
        case 'duas-times':
          setActiveTab('duas');
          setDuasPage('times');
          break;
        case 'duas-beloved':
          setActiveTab('duas');
          setDuasPage('beloved');
          break;
        case 'duas-journal':
          setActiveTab('duas');
          setDuasPage('journal');
          break;
        case 'ramadan':
          setActiveTab('ramadan');
          setRamadanPage('portal');
          break;
        case 'ramadan-day':
          setActiveTab('ramadan');
          setRamadanPage('day');
          break;
        case 'ramadan-khatmah':
          setActiveTab('ramadan');
          setRamadanPage('khatmah');
          break;
        case 'ramadan-tarawih':
          setActiveTab('ramadan');
          setRamadanPage('tarawih');
          break;
        case 'ramadan-duas':
          setActiveTab('ramadan');
          setRamadanPage('duas');
          break;
        case 'ramadan-qadr':
          setActiveTab('ramadan');
          setRamadanPage('qadr');
          break;
        case 'ramadan-fitr':
          setActiveTab('ramadan');
          setRamadanPage('fitr');
          break;
        case 'ramadan-mizan':
          setActiveTab('ramadan');
          setRamadanPage('mizan');
          break;
        case 'ramadan-itikaf':
          setActiveTab('ramadan');
          setRamadanPage('itikaf');
          break;
        case 'ramadan-faq':
          setActiveTab('ramadan');
          setRamadanPage('faq');
          break;
        default:
          setActiveTab(target);
      }
    },
    []
  );

  const dispatchSidebarPage = useCallback(
    (pageId: string) => {
      const page = findSidebarPage(pageId);
      if (!page) return;
      // «عودًا بحير»: نحفظ آخر موضع للاستئناف بلا إلحاح
      saveResumePosition({
        target: page.target,
        titleAr: page.titleAr,
        subtitleAr: 'آخر موضع كان في وِرد',
      });
      setResumePosition(loadResumePosition());
      setSidebarOpen(false);
      setDetailPageId(null);
      navigateToSidebarTarget(page.target);
      // التنقل داخل نفس التاب لازم يرجّعك لأول الصفحة — لا هبوط منتصف الصفحة (جناح 15 P1)
      window.scrollTo({ top: 0 });
    },
    [navigateToSidebarTarget]
  );

  // الانتقال الموحّد لبطاقة المواقيت في صفحة الأساسيات — يستخدمه الهيرو وقلب العادات (جناح 15)
  const handleGoToPrayerCompanion = useCallback(() => {
    setTodayPage('essentials');
    window.setTimeout(() => {
      document
        .querySelector('[data-testid="cairo-prayer-card"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
  }, []);

  const handleSidebarNavigate = useCallback(
    (pageId: string) => {
      const nextHash = buildSidebarHash(pageId);
      if (window.location.hash === nextHash) {
        dispatchSidebarPage(pageId);
      } else {
        window.location.hash = nextHash;
      }
    },
    [dispatchSidebarPage]
  );

  const handleCloseDetailPage = useCallback(() => {
    setDetailPageId(null);
    if (window.location.hash) {
      window.history.pushState(
        {},
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const handleDetailAction = useCallback(
    (target: SidebarTarget) => {
      handleCloseDetailPage();
      navigateToSidebarTarget(target);
    },
    [handleCloseDetailPage, navigateToSidebarTarget]
  );

  useEffect(() => {
    const handleHashNavigation = () => {
      const pageId = parseSidebarPageHash(window.location.hash);
      if (!pageId) {
        setDetailPageId(null);
        return;
      }
      if (findSidebarPage(pageId)) {
        dispatchSidebarPage(pageId);
        return;
      }
      if (findDetailContentById(pageId)) {
        setSidebarOpen(false);
        setDetailPageId(pageId);
        window.scrollTo(0, 0);
      }
    };
    handleHashNavigation();
    window.addEventListener('hashchange', handleHashNavigation);
    return () => window.removeEventListener('hashchange', handleHashNavigation);
  }, [dispatchSidebarPage]);

  const handleTahlilIncrement = useCallback(
    (period: TahlilPeriod) => {
      updateTodayLog((cur) =>
        period === 'morning'
          ? {
              ...cur,
              morning_tahlil_count: Math.min(100, cur.morning_tahlil_count + 1),
            }
          : {
              ...cur,
              evening_tahlil_count: Math.min(100, cur.evening_tahlil_count + 1),
            }
      );
    },
    [updateTodayLog]
  );

  const handleTahlilDecrement = useCallback(
    (period: TahlilPeriod) => {
      updateTodayLog((cur) =>
        period === 'morning'
          ? {
              ...cur,
              morning_tahlil_count: Math.max(0, cur.morning_tahlil_count - 1),
            }
          : {
              ...cur,
              evening_tahlil_count: Math.max(0, cur.evening_tahlil_count - 1),
            }
      );
    },
    [updateTodayLog]
  );

  const handleTahlilReset = useCallback(
    (period: TahlilPeriod) => {
      updateTodayLog((cur) =>
        period === 'morning'
          ? { ...cur, morning_tahlil_count: 0 }
          : { ...cur, evening_tahlil_count: 0 }
      );
    },
    [updateTodayLog]
  );

  const handleToggleQuranDone = useCallback(
    (key: QuranPassageKey) => {
      const field = getPassageDoneField(key);
      updateTodayLog((cur) => ({ ...cur, [field]: !cur[field] }));
    },
    [updateTodayLog]
  );

  const handleToggleExtraDone = useCallback(
    (field: 'ruqyah_done' | 'mulk_done' | 'kahf_done') => {
      updateTodayLog((cur) => ({ ...cur, [field]: !cur[field] }));
    },
    [updateTodayLog]
  );

  const handleMarkExtendedPassageComplete = useCallback(
    (key: ExtendedPassageKey) => {
      if (CORE_PASSAGE_KEYS.has(key as QuranPassageKey)) {
        const field = getPassageDoneField(key as QuranPassageKey);
        updateTodayLog((cur) => ({ ...cur, [field]: true }));
        return;
      }
      if (key === 'ruqyah') {
        updateTodayLog((cur) => ({ ...cur, ruqyah_done: true }));
      } else if (key === 'mulk') {
        updateTodayLog((cur) => ({ ...cur, mulk_done: true }));
      } else if (key === 'kahf') {
        updateTodayLog((cur) => ({ ...cur, kahf_done: true }));
      }
    },
    [updateTodayLog]
  );

  const handleSaveBookmark = useCallback(
    (key: 'ruqyah' | 'mulk' | 'kahf', verseIndex: number) => {
      setBookmarks((prev) => {
        if (prev[key] === verseIndex) return prev;
        const next = { ...prev, [key]: verseIndex };
        saveReadingBookmarks(next);
        return next;
      });
    },
    []
  );

  const handleSaveMushafBookmark = useCallback(
    (surahNumber: number, verseIndex: number) => {
      setBookmarks((prev) => {
        if (
          prev.mushaf?.surahNumber === surahNumber &&
          prev.mushaf?.verseIndex === verseIndex
        ) {
          return prev;
        }
        const next: ReadingBookmarks = {
          ...prev,
          mushaf: { surahNumber, verseIndex },
        };
        saveReadingBookmarks(next);
        return next;
      });
    },
    []
  );

  const handleUpdateKhatmah = useCallback((patch: Partial<KhatmahProgress>) => {
    setKhatmah((prev) => {
      const next: KhatmahProgress = { ...prev, ...patch };
      saveKhatmahProgress(next);
      return next;
    });
  }, []);

  const handleCompleteKhatmah = useCallback(() => {
    setKhatmah((prev) => {
      const next: KhatmahProgress = {
        ...prev,
        currentPage: 1,
        completedKhatmahs: prev.completedKhatmahs + 1,
        lastUpdatedAt: new Date().toISOString(),
      };
      saveKhatmahProgress(next);
      return next;
    });
  }, []);

  const handleUpdateSurahHifz = useCallback(
    (surahNumber: number, patch: Partial<SurahHifzRecord>) => {
      setHifzProgress((prev) => {
        const current = prev[surahNumber] ?? { status: 'none' as const };
        const merged: SurahHifzRecord = {
          ...current,
          ...patch,
        };
        const next: HifzProgressMap = { ...prev };
        if (merged.status === 'none') {
          delete next[surahNumber];
        } else {
          next[surahNumber] = merged;
        }
        saveHifzProgress(next);
        return next;
      });
    },
    []
  );

  const handleUpsertVerseAnnotation = useCallback(
    (annotation: VerseAnnotation) => {
      setVerseAnnotations((prev) => {
        const next = { ...prev, [annotation.id]: annotation };
        saveVerseAnnotations(next);
        return next;
      });
    },
    []
  );

  const handleDeleteVerseAnnotation = useCallback((id: string) => {
    setVerseAnnotations((prev) => {
      const next = { ...prev };
      delete next[id];
      saveVerseAnnotations(next);
      return next;
    });
  }, []);

  const handleToggleFardPrayer = useCallback(
    (key: FardPrayerKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        prayers_done: {
          ...(cur.prayers_done ?? {}),
          [key]: !cur.prayers_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleToggleSunnahPrayer = useCallback(
    (key: SunnahPrayerKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        sunnah_done: {
          ...(cur.sunnah_done ?? {}),
          [key]: !cur.sunnah_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleToggleFridaySunnah = useCallback(
    (key: FridaySunnahKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        friday_sunnah_done: {
          ...(cur.friday_sunnah_done ?? {}),
          [key]: !cur.friday_sunnah_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleToggleMuhasabah = useCallback(
    (key: MuhasabahKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        muhasabah_done: {
          ...(cur.muhasabah_done ?? {}),
          [key]: !cur.muhasabah_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleUpdateMuhasabahNote = useCallback(
    (note: string) => {
      updateTodayLog((cur) => ({
        ...cur,
        muhasabah_note: note.trim().length > 0 ? note : null,
      }));
    },
    [updateTodayLog]
  );

  const handleToggleSadaqah = useCallback(
    (key: SadaqahKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        sadaqah_done: {
          ...(cur.sadaqah_done ?? {}),
          [key]: !cur.sadaqah_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleToggleLessonCompleted = useCallback((lessonId: string) => {
    setKnowledgeProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const next: KnowledgeProgress = {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleBookmarkQa = useCallback((qaId: string) => {
    setKnowledgeProgress((prev) => {
      const exists = prev.bookmarkedQaIds.includes(qaId);
      const next: KnowledgeProgress = {
        ...prev,
        bookmarkedQaIds: exists
          ? prev.bookmarkedQaIds.filter((id) => id !== qaId)
          : [...prev.bookmarkedQaIds, qaId],
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleRecordQuizResult = useCallback((scorePct: number) => {
    setKnowledgeProgress((prev) => {
      const clamped = Math.max(0, Math.min(100, Math.round(scorePct)));
      const next: KnowledgeProgress = {
        ...prev,
        totalQuizzesTaken: prev.totalQuizzesTaken + 1,
        bestQuizScorePct: Math.max(prev.bestQuizScorePct, clamped),
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleStudiedHadith = useCallback((hadithNumber: number) => {
    setKnowledgeProgress((prev) => {
      const current = prev.studiedHadithIds ?? [];
      const exists = current.includes(hadithNumber);
      const next: KnowledgeProgress = {
        ...prev,
        studiedHadithIds: exists
          ? current.filter((n) => n !== hadithNumber)
          : [...current, hadithNumber],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleReadStory = useCallback((storyId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.readStoryIds ?? [];
      const exists = current.includes(storyId);
      const next: KnowledgeProgress = {
        ...prev,
        readStoryIds: exists
          ? current.filter((id) => id !== storyId)
          : [...current, storyId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleReadGem = useCallback((gemId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.readGemsIds ?? [];
      const exists = current.includes(gemId);
      const next: KnowledgeProgress = {
        ...prev,
        readGemsIds: exists
          ? current.filter((id) => id !== gemId)
          : [...current, gemId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleReadAdab = useCallback((adabId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.readAdabIds ?? [];
      const exists = current.includes(adabId);
      const next: KnowledgeProgress = {
        ...prev,
        readAdabIds: exists
          ? current.filter((id) => id !== adabId)
          : [...current, adabId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleTogglePracticedSunnah = useCallback((sunnahId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.practicedSunnahIds ?? [];
      const exists = current.includes(sunnahId);
      const next: KnowledgeProgress = {
        ...prev,
        practicedSunnahIds: exists
          ? current.filter((id) => id !== sunnahId)
          : [...current, sunnahId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleTogglePracticedVirtue = useCallback((virtueId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.practicedVirtueIds ?? [];
      const exists = current.includes(virtueId);
      const next: KnowledgeProgress = {
        ...prev,
        practicedVirtueIds: exists
          ? current.filter((id) => id !== virtueId)
          : [...current, virtueId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleBeginnerStage = useCallback((stageId: string) => {
    setKnowledgeProgress((prev) => {
      const current = prev.beginnerQuranStageIds ?? [];
      const exists = current.includes(stageId);
      const next: KnowledgeProgress = {
        ...prev,
        beginnerQuranStageIds: exists
          ? current.filter((id) => id !== stageId)
          : [...current, stageId],
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleSaveLessonNote = useCallback((lessonId: string, note: string) => {
    setKnowledgeProgress((prev) => {
      const nextNotes = { ...(prev.lessonNotes ?? {}) };
      const trimmed = note.trim();
      if (trimmed.length === 0) {
        delete nextNotes[lessonId];
      } else {
        nextNotes[lessonId] = trimmed.slice(0, 2000);
      }
      const next: KnowledgeProgress = {
        ...prev,
        lessonNotes: nextNotes,
        lastStudiedAt: new Date().toISOString(),
      };
      saveKnowledgeProgress(next);
      return next;
    });
  }, []);

  const handleToggleRawatib = useCallback(
    (key: RawatibKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        rawatib_done: {
          ...(cur.rawatib_done ?? {}),
          [key]: !cur.rawatib_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleSelectDailyIntention = useCallback(
    (intentionId: string) => {
      updateTodayLog((cur) => ({
        ...cur,
        daily_intention_id: intentionId,
      }));
    },
    [updateTodayLog]
  );

  const handleSalawatAdd = useCallback(
    (delta: number) => {
      updateTodayLog((cur) => ({
        ...cur,
        salawat_count: Math.max(0, (cur.salawat_count ?? 0) + delta),
      }));
    },
    [updateTodayLog]
  );

  const handleSalawatReset = useCallback(() => {
    updateTodayLog((cur) => ({
      ...cur,
      salawat_count: 0,
    }));
  }, [updateTodayLog]);

  const handleChangeSalawatGoal = useCallback(
    (goal: number) => {
      updateTodayLog((cur) => ({
        ...cur,
        salawat_goal: Math.max(10, goal),
      }));
    },
    [updateTodayLog]
  );

  const handleToggleBirrKin = useCallback(
    (key: BirrKinKey) => {
      updateTodayLog((cur) => ({
        ...cur,
        birr_done: {
          ...(cur.birr_done ?? {}),
          [key]: !cur.birr_done?.[key],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleLogKhalwahMinutes = useCallback(
    (minutes: number) => {
      updateTodayLog((cur) => ({
        ...cur,
        khalwah_minutes: Math.max(0, (cur.khalwah_minutes ?? 0) + minutes),
      }));
    },
    [updateTodayLog]
  );

  const handleUpdateManasik = useCallback((next: ManasikProgress) => {
    setManasik(next);
    saveManasikProgress(next);
  }, []);

  const handleUpdateRepentance = useCallback((next: RepentanceState) => {
    setRepentance(next);
    saveRepentanceState(next);
  }, []);

  const handleNavigateGlobalDestination = useCallback(
    (dest: GlobalSearchDestination) => {
      const nonce = Date.now();
      if (dest.tab === 'today') {
        setActiveTab('today');
      } else if (dest.tab === 'quran') {
        if (dest.surahNumber || dest.directoryTab) {
          setQuranJump({
            surahNumber: dest.surahNumber ?? null,
            directoryTab: dest.directoryTab,
            topicsSubTab: dest.topicsSubTab,
            nonce,
          });
        }
        setActiveTab('quran');
      } else if (dest.tab === 'library') {
        setLibraryJump({ section: dest.section, nonce });
        setAdhkarJump({
          section: dest.section,
          category: dest.category,
          searchQuery: dest.searchQuery,
          nonce,
        });
        setLibraryPage(dest.section);
        setActiveTab('library');
      } else if (dest.tab === 'duas') {
        if (dest.section) {
          setDuasJump({ section: dest.section, nonce });
          setDuasPage(dest.section);
        } else {
          setDuasPage('portal');
        }
        setActiveTab('duas');
      } else if (dest.tab === 'knowledge') {
        setKnowledgeJump({
          section: dest.section,
          track: dest.track,
          lessonId: dest.lessonId,
          guideId: dest.guideId,
          qaQuery: dest.qaQuery,
          gemShelf: dest.gemShelf,
          adabCategory: dest.adabCategory,
          seerahSubTab: dest.seerahSubTab,
          encyclopediaSubTab: dest.encyclopediaSubTab,
          nonce,
        });
        setKnowledgePage(dest.section);
        setActiveTab('knowledge');
      } else if (dest.tab === 'record') {
        setToolsJump({ section: dest.toolsSection, nonce });
        if (dest.heartStateId) {
          setHeartJump({ stateId: dest.heartStateId, nonce });
        }
        setRecordPage('tools');
        setActiveTab('record');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleToggleCustomHabitToday = useCallback(
    (habitId: string) => {
      updateTodayLog((cur) => ({
        ...cur,
        custom_habits_done: {
          ...(cur.custom_habits_done ?? {}),
          [habitId]: !cur.custom_habits_done?.[habitId],
        },
      }));
    },
    [updateTodayLog]
  );

  const handleAddCustomHabit = useCallback(
    (title: string, category: CustomHabitCategory) => {
      const cleaned = title.trim().slice(0, 80);
      if (!cleaned) return;
      const newHabit: CustomDailyHabit = {
        id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleaned,
        category,
      };
      setCustomHabits((prev) => {
        const next = [...prev, newHabit];
        saveCustomHabits(next);
        return next;
      });
    },
    []
  );

  const handleDeleteCustomHabit = useCallback((habitId: string) => {
    setCustomHabits((prev) => {
      const next = prev.filter((h) => h.id !== habitId);
      saveCustomHabits(next);
      return next;
    });
  }, []);

  const handleUpdateSeasonalPlanner = useCallback(
    (next: SeasonalPlannerState) => {
      setSeasonalPlanner(next);
      saveSeasonalPlanner(next);
    },
    []
  );

  const handleJumpToHeartPharmacy = useCallback((stateId: string) => {
    const nonce = Date.now();
    setToolsJump({ section: 'heart_daily', nonce });
    setHeartJump({ stateId, nonce });
    setActiveTab('record');
  }, []);

  const handleVerseAdvance = useCallback(
    (passageKey: ExtendedPassageKey, verseIndex: number) => {
      if (
        passageKey === 'ruqyah' ||
        passageKey === 'mulk' ||
        passageKey === 'kahf'
      ) {
        handleSaveBookmark(passageKey, verseIndex);
      } else if (passageKey.startsWith('surah_')) {
        const num = Number.parseInt(passageKey.replace('surah_', ''), 10);
        if (Number.isFinite(num) && num >= 1 && num <= 114) {
          handleSaveMushafBookmark(num, verseIndex);
        }
      }
    },
    [handleSaveBookmark, handleSaveMushafBookmark]
  );

  const handleIncrementDhikr = useCallback(
    (dhikrId: string, maxCount: number) => {
      updateTodayLog((cur) => {
        const prevCounts = cur.adhkar_counts ?? {};
        const nextVal = Math.min(maxCount, (prevCounts[dhikrId] ?? 0) + 1);
        return {
          ...cur,
          adhkar_counts: {
            ...prevCounts,
            [dhikrId]: nextVal,
          },
        };
      });
    },
    [updateTodayLog]
  );

  const handleIncrementParadiseTreasure = useCallback(
    (key: ParadiseTreasureKey) => {
      updateTodayLog((cur) => {
        const prev = cur.paradise_treasures ?? {};
        return {
          ...cur,
          paradise_treasures: {
            ...prev,
            [key]: (prev[key] ?? 0) + 1,
          },
        };
      });
    },
    [updateTodayLog]
  );

  const handleToggleRevivedSunnah = useCallback(
    (sunnahId: string) => {
      updateTodayLog((cur) => {
        const prev = cur.revived_sunnah_done ?? [];
        const exists = prev.includes(sunnahId);
        return {
          ...cur,
          revived_sunnah_done: exists
            ? prev.filter((id) => id !== sunnahId)
            : [...prev, sunnahId],
        };
      });
    },
    [updateTodayLog]
  );

  const handleResetSingleDhikr = useCallback(
    (dhikrId: string) => {
      updateTodayLog((cur) => {
        const nextCounts = { ...(cur.adhkar_counts ?? {}) };
        delete nextCounts[dhikrId];
        return { ...cur, adhkar_counts: nextCounts };
      });
    },
    [updateTodayLog]
  );

  const handleResetAdhkarCategory = useCallback(
    (category: AdhkarCategoryKey) => {
      const idsInCat = [...ADHKAR_ITEMS, ...customAdhkar]
        .filter((i) => i.category === category)
        .map((i) => i.id);
      updateTodayLog((cur) => {
        const nextCounts = { ...(cur.adhkar_counts ?? {}) };
        for (const id of idsInCat) {
          delete nextCounts[id];
        }
        return { ...cur, adhkar_counts: nextCounts };
      });
    },
    [customAdhkar, updateTodayLog]
  );

  const handleResetRuqyahDuas = useCallback(() => {
    const ruqyahIds = [
      ...RUQYAH_INTERACTIVE_DUAS,
      ...RUQYAH_FAMILY_HOME_DUAS,
    ].map((d) => d.id);
    updateTodayLog((cur) => {
      const nextCounts = { ...(cur.adhkar_counts ?? {}) };
      for (const id of ruqyahIds) {
        delete nextCounts[id];
      }
      return { ...cur, adhkar_counts: nextCounts };
    });
  }, [updateTodayLog]);

  const handleAddCustomDhikr = useCallback(
    (
      title: string,
      text: string,
      count: number,
      category: AdhkarCategoryKey
    ) => {
      const cleanedText = text.trim();
      if (!cleanedText) return;
      const newItem: DhikrItem = {
        id: `custom-dhikr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        title: title.trim() || cleanedText.slice(0, 32),
        text: cleanedText,
        count: Math.max(1, Math.min(1000, Math.round(count))),
        isCustom: true,
      };
      setCustomAdhkar((prev) => {
        const next = [newItem, ...prev];
        saveCustomAdhkar(next);
        return next;
      });
    },
    []
  );

  const handleDeleteCustomDhikr = useCallback((id: string) => {
    setCustomAdhkar((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveCustomAdhkar(next);
      return next;
    });
  }, []);

  const handleToggleFavoriteDhikr = useCallback((id: string) => {
    setFavoriteDhikrIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveFavoriteDhikrIds(next);
      return next;
    });
  }, []);

  const handleToggleReflectedName = useCallback((num: number) => {
    setReflectedNameNumbers((prev) => {
      const next = prev.includes(num)
        ? prev.filter((n) => n !== num)
        : [...prev, num].sort((a, b) => a - b);
      saveReflectedNameNumbers(next);
      return next;
    });
  }, []);

  const handleToggleFavoriteName = useCallback((num: number) => {
    setFavoriteNameNumbers((prev) => {
      const next = prev.includes(num)
        ? prev.filter((n) => n !== num)
        : [...prev, num].sort((a, b) => a - b);
      saveFavoriteNameNumbers(next);
      return next;
    });
  }, []);

  const handleIstighfarIncrement = useCallback(
    (delta = 1) => {
      updateTodayLog((cur) => ({
        ...cur,
        istighfar_count: Math.max(0, cur.istighfar_count + delta),
      }));
    },
    [updateTodayLog]
  );

  const handleIstighfarReset = useCallback(() => {
    updateTodayLog((cur) => ({ ...cur, istighfar_count: 0 }));
  }, [updateTodayLog]);

  const handleUpdateDuaNote = useCallback(
    (note: string) => {
      updateTodayLog((cur) => ({
        ...cur,
        daily_dua_note: note.trim().length > 0 ? note : null,
      }));
    },
    [updateTodayLog]
  );

  const handleAddJournalEntry = useCallback(
    (
      text: string,
      options?: { category?: DuaJournalCategory; pinned?: boolean }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const dates = getCairoFormattedDates();
      const entry: DuaJournalEntry = {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `dua-${Date.now()}`,
        date: todayCairo,
        hijriDate: dates.hijri,
        gregorianDate: dates.gregorian,
        text: trimmed,
        category: options?.category ?? 'general',
        pinned: Boolean(options?.pinned),
        persistedDates: [],
        answered: false,
        createdAt: new Date().toISOString(),
      };
      setDuaJournal((prev) => {
        const next = [entry, ...prev];
        saveDuaJournal(next);
        return next;
      });
    },
    [todayCairo]
  );

  const handleEditJournalEntry = useCallback(
    (id: string, text: string, category: DuaJournalCategory) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setDuaJournal((prev) => {
        const next = prev.map((entry) =>
          entry.id === id ? { ...entry, text: trimmed, category } : entry
        );
        saveDuaJournal(next);
        return next;
      });
    },
    []
  );

  const handleToggleJournalPin = useCallback((id: string) => {
    setDuaJournal((prev) => {
      const next = prev.map((entry) =>
        entry.id === id ? { ...entry, pinned: !entry.pinned } : entry
      );
      saveDuaJournal(next);
      return next;
    });
  }, []);

  const handleToggleJournalPersistToday = useCallback(
    (id: string) => {
      setDuaJournal((prev) => {
        const next = prev.map((entry) =>
          entry.id === id
            ? toggleJournalPersistToday(entry, todayCairo)
            : entry
        );
        saveDuaJournal(next);
        return next;
      });
    },
    [todayCairo]
  );

  const handleToggleJournalAnswered = useCallback((id: string) => {
    const todayFormatted = getCairoFormattedDates().hijri;
    setDuaJournal((prev) => {
      const next = prev.map((entry) => {
        if (entry.id !== id) return entry;
        const nextAnswered = !entry.answered;
        return {
          ...entry,
          answered: nextAnswered,
          answeredDate: nextAnswered ? todayFormatted : undefined,
        };
      });
      saveDuaJournal(next);
      return next;
    });
  }, []);

  const handleSaveJournalGratitudeNote = useCallback(
    (id: string, note: string) => {
      const trimmed = note.trim();
      setDuaJournal((prev) => {
        const next = prev.map((entry) =>
          entry.id === id
            ? { ...entry, gratitudeNote: trimmed || undefined }
            : entry
        );
        saveDuaJournal(next);
        return next;
      });
    },
    []
  );

  const handleDeleteJournalEntry = useCallback((id: string) => {
    setDuaJournal((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveDuaJournal(next);
      return next;
    });
  }, []);

  // Daily Dua Wird handlers
  const handleToggleDuaInWird = useCallback((id: string) => {
    setDailyDuaWird((prev) => {
      const exists = prev.duaIds.includes(id);
      const next: DailyDuaWirdState = {
        ...prev,
        duaIds: exists
          ? prev.duaIds.filter((item) => item !== id)
          : [...prev.duaIds, id],
      };
      saveDailyDuaWird(next);
      return next;
    });
  }, []);

  const handleToggleDuaWirdDoneToday = useCallback(
    (id: string) => {
      setDailyDuaWird((prev) => {
        const currentCompleted =
          prev.completedDate === todayCairo ? (prev.completedIds ?? []) : [];
        const exists = currentCompleted.includes(id);
        const nextCompleted = exists
          ? currentCompleted.filter((x) => x !== id)
          : [...currentCompleted, id];
        const next: DailyDuaWirdState = {
          ...prev,
          completedDate: todayCairo,
          completedIds: nextCompleted,
        };
        saveDailyDuaWird(next);
        return next;
      });
    },
    [todayCairo]
  );

  // Interactive Istikhara Log handlers
  const handleAddIstikharaRecord = useCallback(
    (matter: string, notes?: string) => {
      const trimmedMatter = matter.trim();
      if (!trimmedMatter) return;
      const dates = getCairoFormattedDates();
      const record: IstikharaRecord = {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? `istikhara-${crypto.randomUUID()}`
            : `istikhara-${Date.now()}`,
        matter: trimmedMatter,
        date: todayCairo,
        hijriDate: dates.hijri,
        outcome: 'pending',
        note: notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setIstikharaLog((prev) => {
        const next = [record, ...prev];
        saveIstikharaLog(next);
        return next;
      });
    },
    [todayCairo]
  );

  const handleUpdateIstikharaOutcome = useCallback(
    (id: string, outcome: IstikharaOutcome, notes?: string) => {
      setIstikharaLog((prev) => {
        const next = prev.map((rec) =>
          rec.id === id
            ? {
                ...rec,
                outcome,
                note: notes !== undefined ? notes.trim() || undefined : rec.note,
              }
            : rec
        );
        saveIstikharaLog(next);
        return next;
      });
    },
    []
  );

  const handleDeleteIstikharaRecord = useCallback((id: string) => {
    setIstikharaLog((prev) => {
      const next = prev.filter((rec) => rec.id !== id);
      saveIstikharaLog(next);
      return next;
    });
  }, []);

  // Ruqyah 7/21-Day Program Tracker handlers
  const handleSelectRuqyahProgram = useCallback(
    (programId: RuqyahProgramId) => {
      setRuqyahProgram((prev) => {
        const next: RuqyahProgramTrackerState = {
          ...prev,
          activeProgramId: programId,
        };
        saveRuqyahProgram(next);
        return next;
      });
    },
    []
  );

  const handleChangeRuqyahTargetDays = useCallback((days: 7 | 21) => {
    setRuqyahProgram((prev) => {
      const next: RuqyahProgramTrackerState = {
        ...prev,
        durationDays: days,
      };
      saveRuqyahProgram(next);
      return next;
    });
  }, []);

  const handleToggleRuqyahProgramToday = useCallback(() => {
    setRuqyahProgram((prev) => {
      const hasToday = prev.completedDates.includes(todayCairo);
      const nextDates = hasToday
        ? prev.completedDates.filter((d) => d !== todayCairo)
        : [...prev.completedDates, todayCairo].sort();
      const next: RuqyahProgramTrackerState = {
        ...prev,
        completedDates: nextDates,
      };
      saveRuqyahProgram(next);
      return next;
    });
  }, [todayCairo]);

  const handleResetRuqyahProgram = useCallback(() => {
    setRuqyahProgram((prev) => {
      const next: RuqyahProgramTrackerState = {
        ...prev,
        completedDates: [],
      };
      saveRuqyahProgram(next);
      return next;
    });
  }, []);

  // Save Dua composed in 99 Names Dua Builder straight to Dua Journal
  const handleSaveComposedDuaToJournal = useCallback(
    (duaText: string) => {
      handleAddJournalEntry(duaText, { category: 'general', pinned: false });
    },
    [handleAddJournalEntry]
  );

  // Unified Cross-Navigation between Duas, Ruqyah & 99 Names
  const handleJumpToLibrarySection = useCallback(
    (target: 'ruqyah' | 'names') => {
      setLibraryJump({ section: target, nonce: Date.now() });
      setActiveTab('library');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleJumpToDuasSection = useCallback(() => {
    setDuasJump({ section: 'duas', nonce: Date.now() });
    setActiveTab('duas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleFavoriteDua = useCallback((id: string) => {
    setFavoriteDuaIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveFavoriteDuaIds(next);
      return next;
    });
  }, []);

  const handleAddCustomDua = useCallback((title: string, text: string) => {
    const newItem: DuaItem = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? `custom-${crypto.randomUUID()}`
          : `custom-${Date.now()}`,
      category: 'custom',
      title,
      text,
      isCustom: true,
    };
    setCustomDuas((prev) => {
      const next = [newItem, ...prev];
      saveCustomDuas(next);
      return next;
    });
  }, []);

  const handleDeleteCustomDua = useCallback((id: string) => {
    setCustomDuas((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveCustomDuas(next);
      return next;
    });
  }, []);

  // Beloved Duas (دعوات لمن أحب بظهر الغيب) handlers
  const handleAddBelovedPerson = useCallback(
    (
      name: string,
      relation: BelovedDuaRelation,
      customDua: string,
      extra?: {
        needs?: string[];
        situation?: BelovedSituationKey;
        sadaqahNote?: string;
      }
    ) => {
      const trimmedName = name.trim();
      if (!trimmedName) return;
      const newPerson: BelovedDuaPerson = {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? `beloved-${crypto.randomUUID()}`
            : `beloved-${Date.now()}`,
        name: trimmedName,
        relation,
        customDua: customDua.trim(),
        needs: extra?.needs?.length ? extra.needs : undefined,
        situation: extra?.situation,
        sadaqahNote: extra?.sadaqahNote?.trim() || undefined,
        prayedDates: [],
        createdAt: new Date().toISOString(),
      };
      setBelovedDuas((prev) => {
        const next = [newPerson, ...prev];
        saveBelovedDuas(next);
        return next;
      });
    },
    []
  );

  const handleEditBelovedPerson = useCallback(
    (
      id: string,
      updates: {
        name: string;
        relation: BelovedDuaRelation;
        customDua: string;
        needs?: string[];
        situation?: BelovedSituationKey;
        sadaqahNote?: string;
      }
    ) => {
      const trimmedName = updates.name.trim();
      if (!trimmedName) return;
      setBelovedDuas((prev) => {
        const next = prev.map((person) =>
          person.id === id
            ? {
                ...person,
                name: trimmedName,
                relation: updates.relation,
                customDua: updates.customDua.trim(),
                needs: updates.needs?.length ? updates.needs : undefined,
                situation: updates.situation,
                sadaqahNote: updates.sadaqahNote?.trim() || undefined,
              }
            : person
        );
        saveBelovedDuas(next);
        return next;
      });
    },
    []
  );

  const handleToggleBelovedPrayedToday = useCallback(
    (id: string) => {
      setBelovedDuas((prev) => {
        const next = prev.map((person) => {
          if (person.id !== id) return person;
          const hasToday = person.prayedDates.includes(todayCairo);
          const prayedDates = hasToday
            ? person.prayedDates.filter((d) => d !== todayCairo)
            : [...person.prayedDates, todayCairo];
          return { ...person, prayedDates };
        });
        saveBelovedDuas(next);
        return next;
      });
    },
    [todayCairo]
  );

  const handlePrayAllBelovedToday = useCallback(() => {
    setBelovedDuas((prev) => {
      const next = prev.map((person) =>
        person.prayedDates.includes(todayCairo)
          ? person
          : { ...person, prayedDates: [...person.prayedDates, todayCairo] }
      );
      saveBelovedDuas(next);
      return next;
    });
  }, [todayCairo]);

  const handleDeleteBelovedPerson = useCallback((id: string) => {
    setBelovedDuas((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveBelovedDuas(next);
      return next;
    });
  }, []);

  // Free Electronic Tasbih handlers
  const handleIncrementTasbih = useCallback((id: string, delta = 1) => {
    setTasbihItems((prev) => {
      const next = prev.map((item) => {
        if (item.id !== id) return item;
        const nextCount = Math.max(0, item.count + delta);
        const nextTotal = Math.max(
          0,
          item.totalAllTime + (delta > 0 ? delta : 0)
        );
        const completedRound =
          !item.unlimited &&
          delta > 0 &&
          nextCount > 0 &&
          nextCount % Math.max(1, item.target) === 0;
        const nextRounds =
          (item.roundsCompleted ?? 0) + (completedRound ? 1 : 0);
        return {
          ...item,
          count: nextCount,
          totalAllTime: nextTotal,
          roundsCompleted: nextRounds,
        };
      });
      saveTasbihItems(next);
      return next;
    });
  }, []);

  const handleResetTasbihRound = useCallback((id: string) => {
    setTasbihItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, count: 0 } : item
      );
      saveTasbihItems(next);
      return next;
    });
  }, []);

  const handleAddCustomTasbih = useCallback(
    (title: string, text: string, target: number) => {
      const newItem: TasbihItem = {
        id: `tasbih-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        text,
        target,
        count: 0,
        totalAllTime: 0,
        roundsCompleted: 0,
        isCustom: true,
      };
      setTasbihItems((prev) => {
        const next = [...prev, newItem];
        saveTasbihItems(next);
        return next;
      });
    },
    []
  );

  const handleUpdateTasbihTarget = useCallback(
    (id: string, target: number, unlimited?: boolean) => {
      setTasbihItems((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                target: Math.max(1, Math.min(10000, Math.round(target))),
                unlimited: Boolean(unlimited),
              }
            : item
        );
        saveTasbihItems(next);
        return next;
      });
    },
    []
  );

  const handleDeleteCustomTasbih = useCallback((id: string) => {
    setTasbihItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveTasbihItems(next);
      return next;
    });
  }, []);

  // Fasting, Qada Prayers, and Wasiyyah handlers
  const handleUpdateFastingTracker = useCallback((next: FastingTrackerState) => {
    setFastingTracker(next);
    saveFastingTracker(next);
  }, []);

  const handleUpdateQadaPrayers = useCallback((next: QadaPrayersState) => {
    setQadaPrayers(next);
    saveQadaPrayers(next);
  }, []);

  const handleUpdateWasiyyah = useCallback((next: WasiyyahState) => {
    setWasiyyah(next);
    saveWasiyyahState(next);
  }, []);

  const handleUpdateZakatState = useCallback((next: ZakatState) => {
    setZakatState(next);
    saveZakatState(next);
  }, []);

  const handleUpdateCardsStudio = useCallback((next: CardsStudioState) => {
    setCardsStudio(next);
    saveCardsStudioState(next);
  }, []);

  const handleExportReadableJournal = useCallback(() => {
    const ownerSuffix = (settings.display_name ?? '').trim()
      ? ` — ${(settings.display_name ?? '').trim()}`
      : '';
    const lines: string[] = [
      `دفتر وِرد${ownerSuffix} — ملف نصي مقروء`,
      `تاريخ التصدير: ${todayCairo}`,
      '========================================',
      '',
      `١) دفتر الأدعية الخاص (${duaJournal.length}):`,
    ];
    if (duaJournal.length === 0) {
      lines.push('— لا توجد أدعية مسجلة بعد.');
    } else {
      duaJournal.forEach((entry, idx) => {
        const status = entry.answered ? ' [مُستجاب بفضل الله]' : '';
        lines.push(`${idx + 1}. (${entry.date})${status}`);
        if (entry.text) lines.push(`   ${entry.text}`);
        if (entry.gratitudeNote) lines.push(`   قصة الاستجابة: ${entry.gratitudeNote}`);
      });
    }
    lines.push('', `٢) دعوات الأحباب بظهر الغيب (${belovedDuas.length}):`);
    if (belovedDuas.length === 0) {
      lines.push('— لا توجد أسماء مسجلة بعد.');
    } else {
      belovedDuas.forEach((person, idx) => {
        const detail =
          person.customDua ||
          (person.needs && person.needs.length > 0 ? person.needs.join('، ') : '');
        lines.push(`${idx + 1}. ${person.name}${detail ? ` — ${detail}` : ''}`);
      });
    }
    const muhasabahDays = Object.values(logsMap)
      .filter((log) => (log.muhasabah_note ?? '').trim().length > 0)
      .sort((a, b) => b.wird_date.localeCompare(a.wird_date))
      .slice(0, 30);
    lines.push('', `٣) خواطر المحاسبة اليومية (آخر ${muhasabahDays.length} يومًا):`);
    if (muhasabahDays.length === 0) {
      lines.push('— لا توجد خواطر مسجلة بعد.');
    } else {
      muhasabahDays.forEach((log) => {
        lines.push(`• ${log.wird_date}: ${(log.muhasabah_note ?? '').trim()}`);
      });
    }
    if (wasiyyah.personalMessage.trim()) {
      lines.push('', '٤) نص الوصية الشخصي:', wasiyyah.personalMessage.trim());
    }
    lines.push('', '— تطبيق وِرد · الحفظ والتيسير');

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wird-journal-${todayCairo}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [belovedDuas, duaJournal, logsMap, settings.display_name, todayCairo, wasiyyah.personalMessage]);

  const repeatEngine = useRepeatAfterMe({
    repeatMultiplier: settings.repeat_pause_multiplier,
    onPassageComplete: handleMarkExtendedPassageComplete,
    onVerseAdvance: handleVerseAdvance,
    hapticsEnabled: settings.haptics_enabled,
  });

  // Keep mobile screen awake while reading Mushaf/Adhkar/Duas (when enabled), playing audio/radio, or in Focus Mode
  const isWakeLockActive =
    ((settings.keep_screen_awake ?? true) &&
      (activeTab === 'quran' || activeTab === 'library' || activeTab === 'duas')) ||
    Boolean(focusTarget) ||
    radioPlaying ||
    repeatEngine.state.phase === 'listening' ||
    repeatEngine.state.phase === 'repeating' ||
    repeatEngine.state.phase === 'loading';
  useWakeLock(isWakeLockActive);

  // Auto-Dhikr Whisper periodic timer (never fires on initial load)
  const triggerAutoDhikrWhisper = useCallback(() => {
    const next = pickNextAutoDhikrWhisper(
      settings.auto_dhikr_category ?? 'all',
      lastWhisperIdRef.current
    );
    lastWhisperIdRef.current = next.id;
    setActiveWhisper(next);
  }, [settings.auto_dhikr_category]);

  useEffect(() => {
    const intervalMin = settings.auto_dhikr_interval_min ?? 15;
    if (!intervalMin || intervalMin <= 0) return;
    const ms = intervalMin * 60 * 1000;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (focusTarget || searchOpen) return;
      triggerAutoDhikrWhisper();
    }, ms);
    return () => window.clearInterval(timer);
  }, [
    settings.auto_dhikr_interval_min,
    focusTarget,
    searchOpen,
    triggerAutoDhikrWhisper,
  ]);

  const handleMarkAutoDhikrRead = useCallback(
    (_whisper: AutoDhikrWhisperItem) => {
      handleIstighfarIncrement(1);
      if (settings.haptics_enabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(14);
      }
      if (settings.sound_enabled) {
        playTasbihSound(false, (settings.tasbih_tone ?? 'wood') as TasbihTone);
      }
      setActiveWhisper(null);
    },
    [handleIstighfarIncrement, settings.haptics_enabled, settings.sound_enabled, settings.tasbih_tone]
  );

  // Persistent Live 24/7 Quran Radio handlers & sleep timer
  const handleStopRadio = useCallback(() => {
    const audio = radioMediaRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (radioHlsRef.current) {
      radioHlsRef.current.destroy();
      radioHlsRef.current = null;
    }
    radioAdvanceRef.current = null;
    setRadioPlaying(false);
    setRadioLoading(false);
    setRadioStation(null);
    setRadioError(null);
    setRadioSleepMin(0);
    setRadioSleepRemainingSec(null);
  }, []);

  const handleSelectRadioStation = useCallback(
    (station: QuranRadioStation) => {
      if (!isOnline) {
        setRadioError('تعذّر التشغيل لعدم وجود اتصال بالإنترنت حاليًا.');
        return;
      }
      const wantsHls = station.isHls === true || station.streamUrl.includes('.m3u8');
      const kind: 'audio' | 'hls' = wantsHls ? 'hls' : 'audio';
      if (radioMediaRef.current && radioMediaKindRef.current !== kind) {
        // تغيير وسيلة التشغيل (صوت أصلي ⇄ بث HLS) يتطلب عنصرًا جديدًا
        if (radioHlsRef.current) {
          radioHlsRef.current.destroy();
          radioHlsRef.current = null;
        }
        radioMediaRef.current.pause();
        radioMediaRef.current.removeAttribute('src');
        radioMediaRef.current.remove();
        radioMediaRef.current = null;
        radioMediaKindRef.current = null;
      }

      if (!radioMediaRef.current) {
        const el: HTMLMediaElement = wantsHls
          ? document.createElement('video')
          : new Audio();
        el.preload = 'none';
        el.addEventListener('playing', () => {
          radioAdvanceRef.current = null;
          setRadioLoading(false);
          setRadioPlaying(true);
          setRadioError(null);
        });
        el.addEventListener('pause', () => {
          setRadioPlaying(false);
          setRadioLoading(false);
        });
        el.addEventListener('waiting', () => {
          setRadioLoading(true);
        });
        el.addEventListener('error', () => {
          const advance = radioAdvanceRef.current;
          if (advance) {
            advance();
            return;
          }
          setRadioLoading(false);
          setRadioPlaying(false);
          setRadioError('تعذّر الاتصال بهذه الإذاعة الآن — جرّب محطة أخرى.');
        });
        if (wantsHls) {
          const video = el as HTMLVideoElement;
          video.setAttribute('playsinline', 'true');
          video.setAttribute('hidden', '');
          document.body.appendChild(video);
        }
        radioMediaRef.current = el;
        radioMediaKindRef.current = kind;
      }

      const audio = radioMediaRef.current;
      if (radioStation?.id === station.id && radioPlaying) {
        audio.pause();
        return;
      }

      setRadioError(null);
      setRadioStation(station);
      setRadioLoading(true);

      // سلسلة تشغيل مرتّبة: الرابط الأساسي أولًا (HLS ثم تشغيل أصلي) ثم البدائل
      // حتى تنتهي برسالة صادقة بدل الاستسلام من أول فشل (wing 11)
      const attempts = buildRadioPlaybackChain(station);
      let attemptToken = 0;
      const detachHls = () => {
        if (radioHlsRef.current) {
          radioHlsRef.current.destroy();
          radioHlsRef.current = null;
        }
      };
      // سلسلة جديدة تُنظّف أي مشغّل متبقٍ من جلسة سابقة (wing 12: منع تسريب hls)
      detachHls();
      const tryAttempt = (index: number) => {
        const attempt = attempts[index];
        if (!attempt) {
          // انتهت السلسلة كلها — رسالة صادقة عن المصدر لا عن شبكة المستخدم
          radioAdvanceRef.current = null;
          detachHls();
          audio.removeAttribute('src');
          audio.load();
          setRadioLoading(false);
          setRadioPlaying(false);
          setRadioError(getRadioSourceUnavailableMessageAr());
          return;
        }
        attemptToken += 1;
        const myToken = attemptToken;
        setRadioLoading(true);
        radioAdvanceRef.current = () => {
          if (myToken !== attemptToken) return; // حدث قديم من محاولة سابقة
          radioAdvanceRef.current = null; // ذاتي الاستهلاك — يمنع الاستدعاء المزدوج من حدث error ورفض play معًا
          detachHls();
          audio.removeAttribute('src');
          audio.load();
          tryAttempt(index + 1);
        };

        if (attempt.useHls) {
          import('hls.js')
            .then(({ default: Hls }) => {
              if (myToken !== attemptToken) return;
              if (!Hls.isSupported()) {
                radioAdvanceRef.current?.();
                return;
              }
              const hls = new Hls({ maxBufferLength: 20 });
              hls.loadSource(attempt.url);
              hls.attachMedia(audio);
              hls.on(Hls.Events.ERROR, (_event, data) => {
                if (data.fatal && myToken === attemptToken) {
                  radioAdvanceRef.current?.();
                }
              });
              radioHlsRef.current = hls;
              audio.play().catch(() => {
                setRadioLoading(false);
                setRadioError('اضغط تشغيل مرة أخرى للسماح بالصوت.');
              });
            })
            .catch(() => {
              radioAdvanceRef.current?.();
            });
        } else {
          audio.src = attempt.url;
          audio.play().catch(() => {
            radioAdvanceRef.current?.();
          });
        }
      };
      tryAttempt(0);
    },
    [isOnline, radioPlaying, radioStation?.id]
  );

  const handleToggleRadioPlay = useCallback(() => {
    const audio = radioMediaRef.current;
    if (!audio || !radioStation) return;
    if (radioPlaying) {
      audio.pause();
    } else {
      if (!isOnline) {
        setRadioError('تعذّر التشغيل لعدم وجود اتصال بالإنترنت حاليًا.');
        return;
      }
      setRadioError(null);
      setRadioLoading(true);
      audio.play().catch(() => {
        setRadioLoading(false);
        setRadioError('تعذّر استئناف البث — جرّب اختيار المحطة من جديد.');
      });
    }
  }, [isOnline, radioPlaying, radioStation]);

  const handleChangeRadioSleepTimer = useCallback(
    (minutes: RadioSleepTimerMinutes) => {
      setRadioSleepMin(minutes);
      setRadioSleepRemainingSec(minutes > 0 ? minutes * 60 : null);
    },
    []
  );

  useEffect(() => {
    if (!radioPlaying || radioSleepRemainingSec === null) return;
    if (radioSleepRemainingSec <= 0) {
      handleStopRadio();
      return;
    }
    const id = window.setInterval(() => {
      setRadioSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          handleStopRadio();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [radioPlaying, radioSleepRemainingSec, handleStopRadio]);

  // Radio connect watchdog: a hung stream host never fires 'error' or
  // 'playing' — this guarantees the listener never spins forever (wing 11)
  useEffect(() => {
    if (!radioLoading) {
      if (radioWatchdogRef.current !== null) {
        window.clearTimeout(radioWatchdogRef.current);
        radioWatchdogRef.current = null;
      }
      return;
    }
    const startedAt = Date.now();
    const id = window.setTimeout(() => {
      radioWatchdogRef.current = null;
      if (evaluateRadioWatchdog(true, Date.now() - startedAt) === 'give-up') {
        radioAdvanceRef.current = null; // الرسالة صدرت — لا تُستأنف السلسلة بحدث متأخر
        setRadioLoading(false);
        setRadioPlaying(false);
        setRadioError(getRadioConnectTimeoutMessageAr());
      }
    }, RADIO_CONNECT_TIMEOUT_MS + 500);
    radioWatchdogRef.current = id;
    return () => {
      window.clearTimeout(id);
    };
  }, [radioLoading]);

  useEffect(() => {
    return () => {
      const audio = radioMediaRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.remove();
      }
      if (radioHlsRef.current) {
        radioHlsRef.current.destroy();
        radioHlsRef.current = null;
      }
    };
  }, []);

  // Notifications handlers
  const handleRequestNotificationPermission = useCallback(async () => {
    const res = await requestLocalNotificationPermission();
    setNotificationPermission(getBrowserNotificationPermission());
    setNotificationStatusMessage(res.message);
  }, []);

  const handleSendTestNotification = useCallback(async () => {
    const res = await sendTestLocalNotification();
    setNotificationPermission(getBrowserNotificationPermission());
    setNotificationStatusMessage(res.message);
  }, []);

  // Backup Export, Import, Offline Pack, and History Reset handlers
  const handleExportBackup = useCallback(() => {
    const exportedAt = exportBackupFile({
      logs: logsMap,
      settings,
      duaJournal,
      customDuas,
      favoriteDuaIds,
      bookmarks,
      khatmah,
      knowledgeProgress,
      hifzProgress,
      verseAnnotations,
      tasbihItems,
      fastingTracker,
      qadaPrayers,
      wasiyyah,
      customHabits,
      seasonalPlanner,
      repentance,
      manasik,
      belovedDuas,
      customAdhkar,
      favoriteDhikrIds,
      reflectedNameNumbers,
      favoriteNameNumbers,
      dailyDuaWird,
      istikharaLog,
      ruqyahProgram,
      zakatState,
      cardsStudio,
    });
    setLastBackupAt(exportedAt);
  }, [
    belovedDuas,
    bookmarks,
    cardsStudio,
    customAdhkar,
    customDuas,
    customHabits,
    dailyDuaWird,
    duaJournal,
    fastingTracker,
    favoriteDhikrIds,
    favoriteDuaIds,
    favoriteNameNumbers,
    hifzProgress,
    istikharaLog,
    khatmah,
    knowledgeProgress,
    logsMap,
    manasik,
    qadaPrayers,
    reflectedNameNumbers,
    repentance,
    ruqyahProgram,
    seasonalPlanner,
    settings,
    tasbihItems,
    verseAnnotations,
    wasiyyah,
    zakatState,
  ]);

  const handleImportBackupFile = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      try {
        const text = await file.text();
        const result = mergeImportedBackup(text, logsMap);
        if (!result.ok) {
          return { ok: false, message: result.error };
        }
        setLogsMap(result.data.logs);
        setSettings(result.data.settings);
        setDuaJournal(result.data.duaJournal);
        setCustomDuas(result.data.customDuas);
        setFavoriteDuaIds(result.data.favoriteDuaIds);
        setBookmarks(result.data.bookmarks);
        if (result.data.khatmah) {
          setKhatmah(result.data.khatmah);
        }
        if (result.data.knowledgeProgress) {
          setKnowledgeProgress(result.data.knowledgeProgress);
        }
        if (result.data.hifzProgress) {
          setHifzProgress(result.data.hifzProgress);
        }
        if (result.data.verseAnnotations) {
          setVerseAnnotations(result.data.verseAnnotations);
        }
        if (result.data.tasbihItems) {
          setTasbihItems(result.data.tasbihItems);
        }
        if (result.data.fastingTracker) {
          setFastingTracker(result.data.fastingTracker);
        }
        if (result.data.qadaPrayers) {
          setQadaPrayers(result.data.qadaPrayers);
        }
        if (result.data.wasiyyah) {
          setWasiyyah(result.data.wasiyyah);
        }
        if (result.data.customHabits) {
          setCustomHabits(result.data.customHabits);
        }
        if (result.data.seasonalPlanner) {
          setSeasonalPlanner(result.data.seasonalPlanner);
        }
        if (result.data.repentance) {
          setRepentance(result.data.repentance);
        }
        if (result.data.manasik) {
          setManasik(result.data.manasik);
        }
        if (result.data.belovedDuas) {
          setBelovedDuas(result.data.belovedDuas);
        }
        if (result.data.customAdhkar) {
          setCustomAdhkar(result.data.customAdhkar);
        }
        if (result.data.favoriteDhikrIds) {
          setFavoriteDhikrIds(result.data.favoriteDhikrIds);
        }
        if (result.data.reflectedNameNumbers) {
          setReflectedNameNumbers(result.data.reflectedNameNumbers);
        }
        if (result.data.favoriteNameNumbers) {
          setFavoriteNameNumbers(result.data.favoriteNameNumbers);
        }
        if (result.data.dailyDuaWird) {
          setDailyDuaWird(result.data.dailyDuaWird);
        }
        if (result.data.istikharaLog) {
          setIstikharaLog(result.data.istikharaLog);
        }
        if (result.data.ruqyahProgram) {
          setRuqyahProgram(result.data.ruqyahProgram);
        }
        if (result.data.zakatState) {
          setZakatState(result.data.zakatState);
        }
        if (result.data.cardsStudio) {
          setCardsStudio(result.data.cardsStudio);
        }
        return {
          ok: true,
          message: 'تمت استعادة النسخة الاحتياطية ودمجها بنجاح بحمد الله.',
        };
      } catch {
        return {
          ok: false,
          message: 'تعذّر قراءة ملف النسخة الاحتياطية. يرجى المحاولة مرة أخرى.',
        };
      }
    },
    [logsMap]
  );

  const handleDownloadOfflinePack = useCallback(
    async (
      onProgress: (p: OfflinePackProgress) => void
    ): Promise<OfflinePackProgress> => {
      const ruqyahAudioUrls = buildFallbackRuqyahPassage(
        settings.preferred_reciter
      ).verses.map((v) => v.audioUrl);
      return downloadOfflineQuranPack(
        settings.preferred_reciter,
        ruqyahAudioUrls,
        onProgress
      );
    },
    [settings.preferred_reciter]
  );

  const handleResetHistory = useCallback(() => {
    const fresh = resetAllProgressForFreshStart(todayCairo);
    setLogsMap(fresh.logs);
    setKhatmah(fresh.khatmah);
    setKnowledgeProgress(fresh.knowledgeProgress);
    setBookmarks(fresh.bookmarks);
    setHifzProgress(fresh.hifzProgress);
    setVerseAnnotations(fresh.verseAnnotations);
    setTasbihItems(fresh.tasbihItems);
    setFastingTracker(fresh.fastingTracker);
    setQadaPrayers(fresh.qadaPrayers);
    setSeasonalPlanner(fresh.seasonalPlanner);
    setManasik(fresh.manasik);
    setLastBackupAt(null);
  }, [todayCairo]);

  const handleJumpToMilestone = useCallback(
    (key: 'morning' | 'evening' | 'kursi' | 'baqarah' | 'falaq' | 'nas') => {
      // أهداف الميلستون تعيش في صفحة «الأساسيات الهادئة» — نضمن أنها هي الحالية
      setTodayPage('essentials');
      window.setTimeout(() => {
        if (key === 'morning' || key === 'evening') {
          setTahlilPeriod(key);
          document
            .getElementById('tahlil-section')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        const map: Record<
          'kursi' | 'baqarah' | 'falaq' | 'nas',
          QuranPassageKey
        > = {
          kursi: 'ayat_kursi',
          baqarah: 'baqarah_last3',
          falaq: 'falaq',
          nas: 'nas',
        };
        setJumpPassageSignal({ key: map[key], nonce: Date.now() });
      }, 90);
    },
    []
  );

  const lifetimeTotals = useMemo(
    () => computeLocalLifetimeTotals(logsMap),
    [logsMap]
  );

  const streakDays = useMemo(
    () => calculateCurrentStreak(logsMap, todayCairo),
    [logsMap, todayCairo]
  );

  // نسبة تقدم اليوم للديوان وبوابة وِرد — وحدات حقيقية من سجل اليوم فقط
  const todayCompletionPct = useMemo(() => {
    const units: boolean[] = [
      ...Object.values(todayLog.prayers_done ?? {}).map(Boolean),
      todayLog.morning_tahlil_count >= 100,
      todayLog.evening_tahlil_count >= 100,
      todayLog.istighfar_count > 0,
      (todayLog.salawat_count ?? 0) > 0,
      Boolean(todayLog.mulk_done || todayLog.kahf_done),
      Object.values(todayLog.muhasabah_done ?? {}).some(Boolean),
      Object.values(todayLog.sadaqah_done ?? {}).some(Boolean),
    ];
    const done = units.filter(Boolean).length;
    return units.length > 0 ? Math.round((done / units.length) * 100) : 0;
  }, [todayLog]);

  // رسائل الصلاة على النبي ﷺ: حلقة الجدولة الحية + التسليح بعد الإغلاق عند التفعيل
  const [salawatPrefsVersion, setSalawatPrefsVersion] = useState(0);
  useEffect(() => {
    const onPrefsChanged = () => setSalawatPrefsVersion((v) => v + 1);
    window.addEventListener('wird_salawat_prefs_changed', onPrefsChanged);
    return () =>
      window.removeEventListener('wird_salawat_prefs_changed', onPrefsChanged);
  }, []);

  useEffect(() => {
    const prefs = loadSalawatNotifyPrefs();
    if (!prefs.enabled) return;
    const stop = startSalawatNotifier();
    void armClosedStateSalawat();
    const onVisible = () => {
      void armClosedStateSalawat();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [salawatPrefsVersion]);

  // Wing 8: طلب التقييم الذكي — بعد سلسلة استخدام فعلية، مرتين على الأكثر
  useEffect(() => {
    if (onboardingOpen || ratingOpen) return;
    if (
      shouldShowRatingPrompt(ratingState, {
        streakDays,
        now: Date.now(),
      })
    ) {
      setRatingOpen(true);
      const next = applyRatingSeen(ratingState, Date.now());
      setRatingState(next);
      try {
        localStorage.setItem('wird.rating.v1', JSON.stringify(next));
      } catch {
        // التخزين غير متاح — لا شيء حرِج
      }
    }
  }, [streakDays, ratingState, onboardingOpen, ratingOpen]);

  const heatmapDays = useMemo(
    () => buildLast30DaysHeatmap(logsMap, todayCairo),
    [logsMap, todayCairo]
  );

  const jumpToBlessedSurah = (surah: 'mulk' | 'kahf') => {
    setQuranJump({ surahNumber: surah === 'mulk' ? 67 : 18, nonce: Date.now() });
    setActiveTab('quran');
  };

  const handleExecuteSmartAction = useCallback(
    (target: SmartWirdTargetType) => {
      if (target === 'kahf' || target === 'mulk') {
        jumpToBlessedSurah(target);
        return;
      }
      if (target === 'adhkar' || target === 'complete') {
        handleNavigateGlobalDestination({ tab: 'library', section: 'adhkar' });
        return;
      }
      handleJumpToMilestone(target);
    },
    [handleJumpToMilestone, handleNavigateGlobalDestination]
  );

  const navItems: Array<{
    id: AppTab;
    label: string;
    shortLabel: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'today', label: 'وِرد اليوم', shortLabel: 'وِردي', icon: BookOpen },
    {
      id: 'quran',
      label: 'المصحف',
      shortLabel: 'المصحف',
      icon: BookMarked,
    },
    {
      id: 'library',
      label: 'الأذكار',
      shortLabel: 'الأذكار',
      icon: Library,
    },
    {
      id: 'duas',
      label: 'الأدعية',
      shortLabel: 'الأدعية',
      icon: HeartHandshake,
    },
    {
      id: 'knowledge',
      label: 'زاد العلم',
      shortLabel: 'العلم',
      icon: GraduationCap,
    },
    {
      id: 'record',
      label: 'زاد المسلم',
      shortLabel: 'المزيد',
      icon: Compass,
    },
    {
      id: 'ramadan',
      label: 'رمضان',
      shortLabel: 'رمضان',
      icon: Moon,
    },
  ];

  const activeTahlilCount =
    tahlilPeriod === 'morning'
      ? todayLog.morning_tahlil_count
      : todayLog.evening_tahlil_count;

  return (
    <div className="sanctuary-bg min-h-screen pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-[#16221E] transition-colors duration-200 lg:pb-10 lg:pr-[304px] dark:text-[#F3EFE6]">
      {/* القائمة الجانبية الخارقة: فصول ← صفحات ← تفاصيل، بروابط عميقة وتثبيت */}
      <SidebarShell
        open={sidebarOpen}
        onOpen={() => setSidebarOpen(true)}
        onClose={() => setSidebarOpen(false)}
        onNavigate={handleSidebarNavigate}
        onNavigateDetail={handleSidebarNavigate}
        onNavigateDetailTarget={navigateToSidebarTarget}
        activeTab={activeTab}
      />
      {/* صفحات التفصيل: كل تفصيل صفحة مستقلة مريحة (المرحلة 3) */}
      <DetailPageShell
        detailId={detailPageId}
        onClose={handleCloseDetailPage}
        onAction={handleDetailAction}
        onNavigateRelated={handleSidebarNavigate}
      />
      {/* Desktop Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 hidden border-b border-[#E6DEC8]/90 bg-[#FAF7F0]/92 backdrop-blur-md lg:block dark:border-[#E5C66F]/14 dark:bg-[#081512]/92">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-5 py-2.5 xl:px-8">
          <a
            href="#main-content"
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#124E39] dark:text-[#E9CE78]"
          >
            <img
              src="./pwa-192x192.png"
              alt="أيقونة تطبيق وِرد"
              width={34}
              height={34}
              className="h-8 w-8 rounded-xl object-cover shadow-xs ring-1 ring-[#C9A033]/40 dark:ring-[#E5C66F]/35"
            />
            <span className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold tracking-tight">وِرد</span>
              <span className="hidden text-xs font-medium text-[#586A63] xl:inline dark:text-[#98ACA5]">
                الحفظ والتيسير
              </span>
            </span>
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="no-scrollbar flex min-w-0 items-center gap-2.5 overflow-x-auto text-sm font-semibold xl:gap-4 2xl:gap-5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 border-b-2 px-1 py-1 whitespace-nowrap ${
                    active
                      ? 'border-[#124E39] text-[#124E39] dark:border-[#E5C66F] dark:text-[#E9CE78]'
                      : 'border-transparent text-[#586A63] hover:text-[#16221E] dark:text-[#98ACA5] dark:hover:text-[#F3EFE6]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? 'text-[#C9A033] dark:text-[#E5C66F]'
                        : 'opacity-75'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden 2xl:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div
            data-testid="desktop-top-utility-capsule"
            className="flex shrink-0 items-center gap-0.5 rounded-full border border-[#E6DEC8]/90 bg-[#FAF7F0]/90 p-1 shadow-xs backdrop-blur-sm dark:border-white/10 dark:bg-[#0D1C19]/90"
          >
            <button
              type="button"
              data-testid="desktop-global-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث شامل في التطبيق (Ctrl+K)"
              title="بحث شامل (Ctrl+K)"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="desktop-quick-access-btn"
              onClick={() => setQuickAccessOpen(true)}
              aria-label="لوحة الوصول السريع لكل الأقسام"
              title="كل الأقسام"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="desktop-khushu-audio-btn"
              onClick={() => setKhushuOpen(true)}
              aria-label="أجواء الخشوع والسكينة الصوتية بدون إنترنت"
              title="أجواء الخشوع الصوتية"
              className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Waves
                className={`h-4 w-4 ${khushuPlaying ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              {khushuPlaying && (
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
            <button
              type="button"
              data-testid="desktop-quran-radio-btn"
              onClick={() => setRadioOpen(true)}
              aria-label="إذاعة القرآن الكريم المباشرة"
              title="إذاعة القرآن"
              className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Radio
                className={`h-4 w-4 ${radioPlaying ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              {radioPlaying && (
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
            <ReadingTypographyPopover
              variant="desktop"
              requestOpenSignal={typographyOpenSignal}
              readingFont={settings.reading_font_family ?? 'amiri'}
              quranFontSize={settings.quran_font_size}
              uiFontScale={settings.ui_font_scale ?? 'normal'}
              onChangeReadingFont={(reading_font_family) =>
                handleUpdateSettings({ reading_font_family })
              }
              onChangeQuranFontSize={(quran_font_size) =>
                handleUpdateSettings({ quran_font_size: clampQuranFontSize(quran_font_size) })
              }
              onChangeUiFontScale={(ui_font_scale) =>
                handleUpdateSettings({ ui_font_scale })
              }
            />
            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-4 w-px bg-[#E6DEC8] min-[1330px]:inline-block dark:bg-white/15"
            />
            <span className="hidden items-center gap-0.5 min-[1330px]:inline-flex">
              <ShareAppButton variant="compact" />
              <PWAInstallButton variant="compact" />
            </span>
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  theme: resolvedTheme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label={
                resolvedTheme === 'dark'
                  ? 'التبديل إلى المظهر الفاتح'
                  : 'التبديل إلى المظهر الداكن'
              }
              title={resolvedTheme === 'dark' ? 'المظهر النهاري' : 'المظهر الليلي'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#124E39]/10 text-[#124E39] transition hover:bg-[#124E39]/20 active:scale-90 dark:bg-[#E5C66F]/15 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/25"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (Full-Width Balanced Editorial Studio Grid) */}
      <main
        id="main-content"
        className="mx-auto max-w-[1360px] px-3 pb-6 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5 lg:pt-5 lg:pb-10 xl:px-8"
      >
        {/* Mobile Non-Sticky Compact Jewel Top Bar — صف العلامة ثم كبسولة الأدوات موحّدة (جناح 15) */}
        <div className="mb-2 flex flex-col items-stretch gap-1.5 lg:hidden">
          {/* صف العلامة فقط: اللوجو وحده بنظافة — الأدوات كلها في الكبسولة تحته (جناح 15) */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              aria-label="العودة إلى رئيسية وِرد"
              className="inline-flex h-[36px] shrink-0 items-center gap-1.5 self-start rounded-full pr-0.5 pl-1 text-[#124E39] dark:text-[#E9CE78]"
            >
              <img
                src="./pwa-192x192.png"
                alt="أيقونة تطبيق وِرد"
                width={28}
                height={28}
                className="h-7 w-7 rounded-lg object-cover shadow-xs ring-1 ring-[#C9A033]/45 dark:ring-[#E5C66F]/35"
              />
              <span className="text-[15px] font-extrabold tracking-tight whitespace-nowrap">
                وِرد
              </span>
            </button>
          </div>

          <div
            data-testid="mobile-top-utility-capsule"
            className="no-scrollbar flex items-center justify-start gap-1 overflow-x-auto rounded-full border border-[#E6DEC8]/90 bg-[#FFFDF9]/95 px-2 py-1 shadow-xs backdrop-blur-sm dark:border-white/10 dark:bg-[#0D1C19]/95"
          >
            <button
              type="button"
              data-testid="mobile-sidebar-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح القائمة الجانبية الشاملة"
              title="القائمة الجانبية"
              className="relative inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="mobile-global-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث شامل في المصحف والأذكار والعلم"
              title="بحث شامل"
              className="relative inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <ReadingTypographyPopover
              variant="mobile"
              requestOpenSignal={typographyOpenSignal}
              readingFont={settings.reading_font_family ?? 'amiri'}
              quranFontSize={settings.quran_font_size}
              uiFontScale={settings.ui_font_scale ?? 'normal'}
              onChangeReadingFont={(reading_font_family) =>
                handleUpdateSettings({ reading_font_family })
              }
              onChangeQuranFontSize={(quran_font_size) =>
                handleUpdateSettings({ quran_font_size: clampQuranFontSize(quran_font_size) })
              }
              onChangeUiFontScale={(ui_font_scale) =>
                handleUpdateSettings({ ui_font_scale })
              }
            />
            <span
              aria-hidden="true"
              className="mx-1 h-4 w-px shrink-0 bg-[#E6DEC8] dark:bg-white/15"
            />
            <button
              type="button"
              data-testid="mobile-khushu-audio-btn"
              onClick={() => setKhushuOpen(true)}
              aria-label="أجواء الخشوع والسكينة الصوتية بدون إنترنت"
              title="أجواء الخشوع"
              className="relative inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Waves
                className={`h-[18px] w-[18px] ${khushuPlaying ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              {khushuPlaying && (
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
            <button
              type="button"
              data-testid="mobile-quran-radio-btn"
              onClick={() => setRadioOpen(true)}
              aria-label="إذاعة القرآن الكريم المباشرة"
              title="إذاعة القرآن"
              className="relative inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              <Radio
                className={`h-[18px] w-[18px] ${radioPlaying ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              {radioPlaying && (
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
            <span
              aria-hidden="true"
              className="mx-1 h-4 w-px shrink-0 bg-[#E6DEC8] dark:bg-white/15"
            />
            <ShareAppButton variant="icon" />
            <PWAInstallButton variant="icon" />
            {/* زر الليلي/النهاري رجع لمكانه الطبيعي مع بقية الأيقونات الصغيرة — ترتيب موحّد مع الديسكتوب (جناح 15) */}
            <button
              type="button"
              data-testid="mobile-theme-toggle-btn"
              onClick={() =>
                handleUpdateSettings({
                  theme: resolvedTheme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label={
                resolvedTheme === 'dark'
                  ? 'التبديل إلى المظهر الفاتح'
                  : 'التبديل إلى المظهر الداكن'
              }
              title={resolvedTheme === 'dark' ? 'المظهر النهاري' : 'المظهر الليلي'}
              className="relative inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[''] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        {/* In-App Gentle Local Smart Reminder Banner */}
        {activeReminderBanner && (
          <div
            role="status"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-4 py-3 text-xs font-medium text-[#16221E] dark:text-[#F3EFE6]"
          >
            <div className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
              <div>
                <p className="font-bold">{activeReminderBanner.title}</p>
                <p className="mt-0.5 opacity-90">{activeReminderBanner.body}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (
                    activeReminderBanner.kind === 'mulk' ||
                    activeReminderBanner.kind === 'kahf'
                  ) {
                    jumpToBlessedSurah(activeReminderBanner.kind);
                  } else {
                    setActiveTab(activeReminderBanner.targetTab);
                  }
                  setActiveReminderBanner(null);
                }}
                className="min-h-[36px] rounded-xl bg-[#14533D] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
              >
                فتح الآن
              </button>
              <button
                type="button"
                aria-label="إغلاق التذكير"
                onClick={() => setActiveReminderBanner(null)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#5B6B65] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Offline Notice */}
        {!isOnline && (
          <div
            role="status"
            className="mb-4 flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200"
          >
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              أنت تعمل الآن دون اتصال — جميع أذكارك ووِردك محفوظة محليًا على جهازك.
            </span>
          </div>
        )}

        {activeTab === 'today' && todayPage === 'portal' && (
          <div
            key="view-today-portal"
            className="animate-view-enter space-y-3.5 sm:space-y-5"
          >
            <TodayPortalSection
              onNavigateTarget={navigateToSidebarTarget}
              tahlilCount={
                todayLog.morning_tahlil_count + todayLog.evening_tahlil_count
              }
              salawatCount={todayLog.salawat_count ?? 0}
              istighfarCount={todayLog.istighfar_count}
              prayersDoneCount={
                Object.values(todayLog.prayers_done ?? {}).filter(Boolean)
                  .length
              }
              prayersTotal={5}
            />
          </div>
        )}

        {activeTab === 'today' && todayPage !== 'portal' && (
          <div key="view-today" className="animate-view-enter space-y-3.5 sm:space-y-5">
            {/* 1. Unmistakable Focal Anchor: Full-Width Majestic Today Sanctuary Hero */}
            <DailyOverviewHeader
              displayName={settings.display_name || ''}
              todayLog={todayLog}
              streakDays={streakDays}
              isFriday={fridayToday}
              prayerLocation={settings.prayer_location ?? DEFAULT_PRAYER_LOCATION}
              prayerTimeOffsetMinutes={settings.prayer_time_offset_minutes ?? 0}
              onUpdateDuaNote={handleUpdateDuaNote}
              onSaveDuaToJournal={handleAddJournalEntry}
              onJumpToMilestone={handleJumpToMilestone}
              onExecuteSmartAction={handleExecuteSmartAction}
              onScrollToPrayerTimes={handleGoToPrayerCompanion}
            />

            {/* شريط الاستغفار السريع على الموبايل — بلا أي تبديل أوضاع (شُل نهائيًا وفق نموذج السلم) */}
            <div className="flex items-center justify-between gap-2">
              <p className="hidden truncate text-xs font-medium text-[#586A63] lg:block dark:text-[#98ACA5]">
                {todayPage === 'essentials'
                  ? 'الأساسيات الهادئة — صلواتك وتهليلك وتحصينك في صفحة صافية'
                  : todayPage === 'worship'
                    ? 'العادات والخلوة — النية والعادات الخاصة والصلاة على النبي'
                    : 'سير اليوم الكامل — إيقاع يومك من الفجر إلى إغلاق النوم'}
              </p>
              <button
                type="button"
                data-testid="mobile-quick-istighfar-btn"
                onClick={() => {
                  handleIstighfarIncrement(1);
                  if (settings.sound_enabled) {
                    playTasbihSound((todayLog.istighfar_count + 1) % 100 === 0);
                  }
                  if (
                    settings.haptics_enabled &&
                    typeof navigator !== 'undefined' &&
                    navigator.vibrate
                  ) {
                    navigator.vibrate(14);
                  }
                }}
                aria-label={`استغفار سريع — عدد اليوم ${todayLog.istighfar_count}`}
                className="touch-manipulation inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C9A033]/40 bg-[#124E39] px-3 text-[11px] font-bold text-white shadow-xs transition-transform active:scale-95 lg:hidden dark:bg-[#0D1C19] dark:text-[#E9CE78]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E5C66F]" aria-hidden="true" />
                <span>استغفار</span>
                <span className="tabular-nums opacity-95">
                  {formatArabicNumber(todayLog.istighfar_count)}
                </span>
              </button>
            </div>

            {/* ============ صفحة الأساسيات الهادئة ============ */}
            {todayPage === 'essentials' && (
              <>
            <TodayQuickCompanionBar
              todayCairo={todayCairo}
              todayLog={todayLog}
              khatmah={khatmah}
              isFriday={fridayToday}
              prayerAlertEnabled={Boolean(settings.prayer_alert_enabled)}
              compact
              onToggleFardPrayer={handleToggleFardPrayer}
              onToggleRawatib={handleToggleRawatib}
              onSelectIntention={handleSelectDailyIntention}
              onTogglePrayerAlert={() =>
                handleUpdateSettings({
                  prayer_alert_enabled: !settings.prayer_alert_enabled,
                })
              }
              onJumpToAdhkar={() =>
                handleNavigateGlobalDestination({ tab: 'library', section: 'adhkar' })
              }
              onJumpToQuran={() => setActiveTab('quran')}
              onJumpToFridayHub={() =>
                handleNavigateGlobalDestination({
                  tab: 'record',
                  toolsSection: 'friday_seasons',
                })
              }
              onOpenQuickAccess={() => setQuickAccessOpen(true)}
            />

              <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 lg:items-start">
                <div className="space-y-3.5 sm:space-y-5 lg:col-span-5">
                  <TahlilCounterCard
                    period={tahlilPeriod}
                    onSelectPeriod={setTahlilPeriod}
                    morningCount={todayLog.morning_tahlil_count}
                    eveningCount={todayLog.evening_tahlil_count}
                    onIncrement={handleTahlilIncrement}
                    onDecrement={handleTahlilDecrement}
                    onReset={handleTahlilReset}
                    onOpenFocusMode={() => setFocusTarget({ kind: 'tahlil' })}
                    hapticsEnabled={settings.haptics_enabled}
                    soundEnabled={settings.sound_enabled}
                  />

                  <CairoPrayerCard
                    prayerLocation={settings.prayer_location ?? DEFAULT_PRAYER_LOCATION}
                    prayerTimeOffsetMinutes={settings.prayer_time_offset_minutes ?? 0}
                    prayerAlertEnabled={Boolean(settings.prayer_alert_enabled)}
                    onUpdatePrayerLocation={(prayer_location) =>
                      handleUpdateSettings({ prayer_location })
                    }
                    onTogglePrayerAlert={() =>
                      handleUpdateSettings({
                        prayer_alert_enabled: !settings.prayer_alert_enabled,
                      })
                    }
                    prayersDone={todayLog.prayers_done}
                    sunnahDone={todayLog.sunnah_done}
                    onToggleFardPrayer={handleToggleFardPrayer}
                    onToggleSunnahPrayer={handleToggleSunnahPrayer}
                  />
                </div>

                <div className="space-y-3.5 sm:space-y-5 lg:col-span-7">
                  <QuranProtectionSection
                    passages={passages}
                    todayLog={todayLog}
                    reciter={settings.preferred_reciter}
                    onChangeReciter={(preferred_reciter) =>
                      handleUpdateSettings({ preferred_reciter })
                    }
                    repeatMultiplier={settings.repeat_pause_multiplier}
                    onChangeMultiplier={(repeat_pause_multiplier) =>
                      handleUpdateSettings({ repeat_pause_multiplier })
                    }
                    fontSize={settings.quran_font_size}
                    onChangeFontSize={(quran_font_size) =>
                      handleUpdateSettings({ quran_font_size: clampQuranFontSize(quran_font_size) })
                    }
                    onToggleDone={handleToggleQuranDone}
                    onOpenFocusPassage={(passage) =>
                      setFocusTarget({ kind: 'passage', passage })
                    }
                    engineState={repeatEngine.state}
                    modes={repeatEngine.modes}
                    onChangeMode={repeatEngine.setPassageMode}
                    onStartOrToggle={repeatEngine.startOrTogglePassage}
                    onPlayVerseAt={repeatEngine.playVerseAt}
                    onSkipRepeat={repeatEngine.skipRepeatNow}
                    onReplayVerse={repeatEngine.replayCurrentVerse}
                    onStop={repeatEngine.stopPlayback}
                    jumpPassageSignal={jumpPassageSignal}
                  />

                  {/* Contextual Quick-Jump for Nightly Surah Al-Mulk / Friday Surah Al-Kahf */}
                  <section
                    aria-label="السور المباركة اليوم"
                    className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#16221E] dark:text-[#E9CE78]">
                        {fridayToday
                          ? 'نور ما بين الجمعتين — سورة الكهف'
                          : 'المنجية قبل النوم — سورة الملك'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                        {fridayToday
                          ? todayLog.kahf_done
                            ? 'أتممت سورة الكهف اليوم بحمد الله ✓'
                            : 'سُنّة يوم الجمعة مع التلاوة وحفظ موضع القراءة'
                          : todayLog.mulk_done
                            ? 'أتممت سورة الملك اليوم بحمد الله ✓'
                            : '٣٠ آية بالترديد وراء القارئ وحفظ آخر آية وصلت إليها'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToBlessedSurah(fridayToday ? 'kahf' : 'mulk')
                        }
                        className="btn-primary min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                      >
                        {fridayToday ? 'قراءة سورة الكهف' : 'قراءة سورة الملك'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLibraryJump({ section: 'ruqyah', nonce: Date.now() });
                          setLibraryPage('ruqyah');
                          setActiveTab('library');
                        }}
                        className="btn-secondary min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                      >
                        الرقية الشرعية
                      </button>
                    </div>
                  </section>
                </div>
              </div>
              </>
            )}

            {/* ============ صفحة العادات والخلوة ============ */}
            {todayPage === 'worship' && (
              <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 lg:items-start">
                <div className="space-y-3.5 sm:space-y-5 lg:col-span-7">
                  <DailyWorshipHubCard
                    todayCairo={todayCairo}
                    todayLog={todayLog}
                    khatmah={khatmah}
                    knowledgeProgress={knowledgeProgress}
                    prayerLocation={settings.prayer_location ?? DEFAULT_PRAYER_LOCATION}
                    customHabits={customHabits}
                    onToggleCustomHabit={handleToggleCustomHabitToday}
                    onAddCustomHabit={handleAddCustomHabit}
                    onDeleteCustomHabit={handleDeleteCustomHabit}
                    onQuickIstighfarAdd={handleIstighfarIncrement}
                    onNavigateTab={setActiveTab}
                    onNavigateTarget={navigateToSidebarTarget}
                    onGoToPrayerEssentials={handleGoToPrayerCompanion}
                    onJumpToHeartPharmacy={handleJumpToHeartPharmacy}
                  />
                </div>
                <div className="space-y-3.5 sm:space-y-5 lg:col-span-5">
                  <SalawatAndKhalwahCard
                    todayCairo={todayCairo}
                    todayLog={todayLog}
                    khatmah={khatmah}
                    hapticsEnabled={settings.haptics_enabled}
                    soundEnabled={settings.sound_enabled}
                    onSalawatAdd={handleSalawatAdd}
                    onSalawatReset={handleSalawatReset}
                    onChangeSalawatGoal={handleChangeSalawatGoal}
                    onToggleBirrKin={handleToggleBirrKin}
                    onLogKhalwahMinutes={handleLogKhalwahMinutes}
                  />

                  <JannahGardenCard
                    todayKey={todayCairo}
                    hapticsEnabled={settings.haptics_enabled}
                  />
                </div>
              </div>
            )}

            {/* ============ صفحة سير اليوم الكامل ============ */}
            {todayPage === 'flow' && (
              <div className="space-y-3.5 sm:space-y-5">
                <TodayQuickCompanionBar
                  todayCairo={todayCairo}
                  todayLog={todayLog}
                  khatmah={khatmah}
                  isFriday={fridayToday}
                  prayerAlertEnabled={Boolean(settings.prayer_alert_enabled)}
                  onToggleFardPrayer={handleToggleFardPrayer}
                  onToggleRawatib={handleToggleRawatib}
                  onSelectIntention={handleSelectDailyIntention}
                  onTogglePrayerAlert={() =>
                    handleUpdateSettings({
                      prayer_alert_enabled: !settings.prayer_alert_enabled,
                    })
                  }
                  onJumpToAdhkar={() =>
                    handleNavigateGlobalDestination({ tab: 'library', section: 'adhkar' })
                  }
                  onJumpToQuran={() => setActiveTab('quran')}
                  onJumpToFridayHub={() =>
                    handleNavigateGlobalDestination({
                      tab: 'record',
                      toolsSection: 'friday_seasons',
                    })
                  }
                  onOpenQuickAccess={() => setQuickAccessOpen(true)}
                />

                <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 lg:items-start">
                  <div className="space-y-3.5 sm:space-y-5 lg:col-span-5">
                    <NightClosingCard
                      todayLog={todayLog}
                      cairoHour={getCairoTimeParts().hour}
                      onToggleIsha={() => handleToggleFardPrayer('isha')}
                      onToggleWitr={() => handleToggleSunnahPrayer('witr')}
                      onToggleMulk={() => handleToggleExtraDone('mulk_done')}
                      onOpenSleepAdhkar={() =>
                        handleNavigateGlobalDestination({
                          tab: 'library',
                          section: 'adhkar',
                          category: 'sleep',
                        })
                      }
                      onOpenMuhasabah={() =>
                        handleNavigateGlobalDestination({
                          tab: 'record',
                          toolsSection: 'heart_daily',
                        })
                      }
                    />
                  </div>
                  <div className="space-y-3.5 sm:space-y-5 lg:col-span-7">
                    <Suspense fallback={null}>
                      <DailyReflectionShareCard
                        todayCairo={todayCairo}
                        onOpenCardsStudio={() => {
                          setActiveTab('record');
                          setRecordPage('tools');
                          setToolsJump({ section: 'cards_studio', nonce: Date.now() });
                        }}
                      />
                    </Suspense>

                    <WeeklySunnahChallengeCard />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'quran' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
          <FullQuranKhatmahView
            key={quranJump.nonce}
            initialSurahNumber={quranJump.surahNumber}
            initialDirectoryTab={quranJump.directoryTab}
            initialTopicsSubTab={quranJump.topicsSubTab}
            todayCairo={todayCairo}
            todayLog={todayLog}
            khatmah={khatmah}
            onUpdateKhatmah={handleUpdateKhatmah}
            onCompleteKhatmah={handleCompleteKhatmah}
            reciter={settings.preferred_reciter}
            onChangeReciter={(preferred_reciter) =>
              handleUpdateSettings({ preferred_reciter })
            }
            fontSize={settings.quran_font_size}
            onChangeFontSize={(quran_font_size) =>
              handleUpdateSettings({ quran_font_size })
            }
            readingFont={settings.reading_font_family ?? 'amiri'}
            onChangeReadingFont={(reading_font_family) =>
              handleUpdateSettings({ reading_font_family })
            }
            viewMode={settings.mushaf_view_mode ?? 'mushaf'}
            paperTheme={settings.mushaf_paper_theme ?? 'default'}
            onChangeViewMode={(mushaf_view_mode) =>
              handleUpdateSettings({ mushaf_view_mode })
            }
            onChangePaperTheme={(mushaf_paper_theme) =>
              handleUpdateSettings({ mushaf_paper_theme })
            }
            bookmarks={bookmarks}
            onSaveMushafBookmark={handleSaveMushafBookmark}
            hifzProgress={hifzProgress}
            onUpdateSurahHifz={handleUpdateSurahHifz}
            verseAnnotations={verseAnnotations}
            onUpsertVerseAnnotation={handleUpsertVerseAnnotation}
            onDeleteVerseAnnotation={handleDeleteVerseAnnotation}
            onToggleExtraDone={handleToggleExtraDone}
            onOpenFocusPassage={(passage) =>
              setFocusTarget({ kind: 'passage', passage })
            }
            engineState={repeatEngine.state}
            modes={repeatEngine.modes}
            onChangeMode={repeatEngine.setPassageMode}
            onSetPlaybackRate={repeatEngine.setPlaybackRate}
            onSetSleepTimer={repeatEngine.setSleepTimer}
            onStartOrToggle={repeatEngine.startOrTogglePassage}
            onPlayVerseAt={repeatEngine.playVerseAt}
            onStartRangeLoop={repeatEngine.startRangeLoop}
            onClearRangeLoop={repeatEngine.clearRangeLoop}
            onSkipRepeat={repeatEngine.skipRepeatNow}
            onReplayVerse={repeatEngine.replayCurrentVerse}
            onStop={repeatEngine.stopPlayback}
            beginnerStageIds={knowledgeProgress.beginnerQuranStageIds ?? []}
            onToggleBeginnerStage={handleToggleBeginnerStage}
            privacyPinHash={settings.privacy_pin_hash}
            isPrivacyUnlocked={isPrivacyUnlocked}
            onUnlockPrivacy={() => setIsPrivacyUnlocked(true)}
          />
          </Suspense>
        )}

        {activeTab === 'library' && libraryPage === 'portal' && (
          <LibraryPortalSection
            onNavigateTarget={navigateToSidebarTarget}
            activeTarget={null}
          />
        )}

        {activeTab === 'library' && libraryPage !== 'portal' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
          <AdhkarAndQuranLibraryView
            key={libraryJump.nonce}
            initialSection={libraryPage}
            lockedSection={libraryPage}
            adhkarJump={adhkarJump}
            todayCairo={todayCairo}
            todayLog={todayLog}
            prayerSchedule={currentPrayerContext.schedule}
            nowMinutesFromMidnight={currentPrayerContext.nowMinutesFromMidnight}
            reciter={settings.preferred_reciter}
            fontSize={settings.quran_font_size}
            hapticsEnabled={settings.haptics_enabled}
            soundEnabled={settings.sound_enabled}
            tasbihTone={(settings.tasbih_tone ?? 'wood') as TasbihTone}
            onChangeTasbihTone={(tasbih_tone) =>
              handleUpdateSettings({ tasbih_tone })
            }
            bookmarks={bookmarks}
            onIncrementDhikr={handleIncrementDhikr}
            onResetSingleDhikr={handleResetSingleDhikr}
            onResetAdhkarCategory={handleResetAdhkarCategory}
            onResetRuqyahDuas={handleResetRuqyahDuas}
            customAdhkar={customAdhkar}
            favoriteDhikrIds={favoriteDhikrIds}
            onAddCustomDhikr={handleAddCustomDhikr}
            onDeleteCustomDhikr={handleDeleteCustomDhikr}
            onToggleFavoriteDhikr={handleToggleFavoriteDhikr}
            tasbihItems={tasbihItems}
            onIncrementTasbih={handleIncrementTasbih}
            onResetTasbihRound={handleResetTasbihRound}
            onAddCustomTasbih={handleAddCustomTasbih}
            onDeleteCustomTasbih={handleDeleteCustomTasbih}
            onUpdateTasbihTarget={handleUpdateTasbihTarget}
            reflectedNameNumbers={reflectedNameNumbers}
            favoriteNameNumbers={favoriteNameNumbers}
            onToggleReflectedName={handleToggleReflectedName}
            onToggleFavoriteName={handleToggleFavoriteName}
            onToggleExtraDone={handleToggleExtraDone}
            onSaveBookmark={handleSaveBookmark}
            onOpenFocusPassage={(passage) =>
              setFocusTarget({ kind: 'passage', passage })
            }
            engineState={repeatEngine.state}
            modes={repeatEngine.modes}
            onChangeMode={repeatEngine.setPassageMode}
            onStartOrToggle={repeatEngine.startOrTogglePassage}
            onPlayVerseAt={repeatEngine.playVerseAt}
            onSkipRepeat={repeatEngine.skipRepeatNow}
            onReplayVerse={repeatEngine.replayCurrentVerse}
            onStop={repeatEngine.stopPlayback}
            ruqyahProgram={ruqyahProgram}
            onSelectRuqyahProgram={handleSelectRuqyahProgram}
            onChangeRuqyahTargetDays={handleChangeRuqyahTargetDays}
            onToggleRuqyahProgramToday={handleToggleRuqyahProgramToday}
            onResetRuqyahProgram={handleResetRuqyahProgram}
            onSaveComposedDuaToJournal={handleSaveComposedDuaToJournal}
            onJumpToDuasSection={handleJumpToDuasSection}
            onIncrementParadiseTreasure={handleIncrementParadiseTreasure}
            onToggleRevivedSunnah={handleToggleRevivedSunnah}
          />
          </Suspense>
        )}

        {activeTab === 'duas' && duasPage === 'portal' && (
          <DuasPortalSection
            onNavigateTarget={navigateToSidebarTarget}
            activeTarget={null}
            journalCount={duaJournal.length}
            belovedCount={belovedDuas.length}
          />
        )}

        {activeTab === 'duas' && duasPage !== 'portal' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
          <DuasAndJournalView
            key={`duas-${duasJump.nonce}`}
            initialSection={duasJump.nonce > 0 ? duasJump.section : undefined}
            lockedSection={duasPage}
            todayIstighfar={todayLog.istighfar_count}
            dailyGoal={settings.istighfar_daily_goal}
            allTimeIstighfar={lifetimeTotals.total_istighfar}
            selectedFormula={selectedFormula}
            onSelectFormula={setSelectedFormula}
            onIncrementIstighfar={handleIstighfarIncrement}
            onResetIstighfarToday={handleIstighfarReset}
            onUpdateGoal={(istighfar_daily_goal) =>
              handleUpdateSettings({ istighfar_daily_goal })
            }
            onOpenFocusIstighfar={() => setFocusTarget({ kind: 'istighfar' })}
            hapticsEnabled={settings.haptics_enabled}
            soundEnabled={settings.sound_enabled}
            tasbihItems={tasbihItems}
            onIncrementTasbih={handleIncrementTasbih}
            onResetTasbihRound={handleResetTasbihRound}
            onAddCustomTasbih={handleAddCustomTasbih}
            onDeleteCustomTasbih={handleDeleteCustomTasbih}
            onUpdateTasbihTarget={handleUpdateTasbihTarget}
            tasbihTone={(settings.tasbih_tone ?? 'wood') as TasbihTone}
            onChangeTasbihTone={(tasbih_tone) =>
              handleUpdateSettings({ tasbih_tone })
            }
            customDuas={customDuas}
            favoriteDuaIds={favoriteDuaIds}
            onToggleFavoriteDua={handleToggleFavoriteDua}
            onAddCustomDua={handleAddCustomDua}
            onDeleteCustomDua={handleDeleteCustomDua}
            dailyDuaWird={dailyDuaWird}
            onToggleDuaInWird={handleToggleDuaInWird}
            onToggleDuaWirdDoneToday={handleToggleDuaWirdDoneToday}
            duaJournal={duaJournal}
            onAddJournalEntry={handleAddJournalEntry}
            onEditJournalEntry={handleEditJournalEntry}
            onToggleJournalPin={handleToggleJournalPin}
            onToggleJournalPersistToday={handleToggleJournalPersistToday}
            onToggleJournalAnswered={handleToggleJournalAnswered}
            onSaveJournalGratitudeNote={handleSaveJournalGratitudeNote}
            onDeleteJournalEntry={handleDeleteJournalEntry}
            todayCairo={todayCairo}
            prayerSchedule={currentPrayerContext.schedule}
            nowMinutesFromMidnight={currentPrayerContext.nowMinutesFromMidnight}
            isFriday={fridayToday}
            istikharaLog={istikharaLog}
            onAddIstikharaRecord={handleAddIstikharaRecord}
            onUpdateIstikharaOutcome={handleUpdateIstikharaOutcome}
            onDeleteIstikharaRecord={handleDeleteIstikharaRecord}
            belovedDuas={belovedDuas}
            onAddBelovedPerson={handleAddBelovedPerson}
            onEditBelovedPerson={handleEditBelovedPerson}
            onToggleBelovedPrayedToday={handleToggleBelovedPrayedToday}
            onPrayAllBelovedToday={handlePrayAllBelovedToday}
            onDeleteBelovedPerson={handleDeleteBelovedPerson}
            privacyPinHash={settings.privacy_pin_hash}
            lockDuaJournal={Boolean(settings.lock_dua_journal)}
            isPrivacyUnlocked={isPrivacyUnlocked}
            onUnlockPrivacy={() => setIsPrivacyUnlocked(true)}
            onJumpToLibrarySection={handleJumpToLibrarySection}
          />
          </Suspense>
        )}

        {activeTab === 'knowledge' && knowledgePage === 'portal' && (
          <KnowledgePortalSection
            onNavigateTarget={navigateToSidebarTarget}
            activeTarget={null}
            lessonsDone={(knowledgeProgress.completedLessonIds ?? []).length}
            nawawiStudied={(knowledgeProgress.studiedHadithIds ?? []).length}
            gemsRead={(knowledgeProgress.readGemsIds ?? []).length}
            adabRead={(knowledgeProgress.readAdabIds ?? []).length}
            storiesRead={(knowledgeProgress.readStoryIds ?? []).length}
            sunnahsPracticed={(knowledgeProgress.practicedSunnahIds ?? []).length}
          />
        )}

        {activeTab === 'knowledge' && knowledgePage !== 'portal' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
          <IslamicKnowledgeView
            progress={knowledgeProgress}
            displayName={settings.display_name || ''}
            todayDateKey={todayCairo}
            lockedSection={knowledgePage}
            onToggleLessonCompleted={handleToggleLessonCompleted}
            onToggleBookmarkQa={handleToggleBookmarkQa}
            onRecordQuizResult={handleRecordQuizResult}
            onToggleStudiedHadith={handleToggleStudiedHadith}
            onToggleReadStory={handleToggleReadStory}
            onToggleReadGem={handleToggleReadGem}
            onToggleReadAdab={handleToggleReadAdab}
            onTogglePracticedSunnah={handleTogglePracticedSunnah}
            onTogglePracticedVirtue={handleTogglePracticedVirtue}
            onSaveLessonNote={handleSaveLessonNote}
            knowledgeJump={knowledgeJump}
          />
          </Suspense>
        )}

        {activeTab === 'record' && recordPage === 'portal' && (
          <RecordPortalSection
            onNavigateTarget={navigateToSidebarTarget}
            activeTarget={null}
            streakDays={streakDays}
            lifetimeTotal={lifetimeTotals.total_adhkar}
            settingsCount={0}
          />
        )}

        {activeTab === 'record' && recordPage !== 'portal' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
          <RecordAndSettingsView
            forcedPane={recordPage === 'tools' ? 'tools' : 'record'}
            todayCairo={todayCairo}
            logsMap={logsMap}
            heatmapDays={heatmapDays}
            streakDays={streakDays}
            lifetimeTotals={lifetimeTotals}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            notificationPermission={notificationPermission}
            notificationStatusMessage={notificationStatusMessage}
            onRequestNotificationPermission={handleRequestNotificationPermission}
            onSendTestNotification={handleSendTestNotification}
            lastBackupAt={lastBackupAt}
            onExportBackup={handleExportBackup}
            onImportBackupFile={handleImportBackupFile}
            onDownloadOfflinePack={handleDownloadOfflinePack}
            onResetHistory={handleResetHistory}
            fridaySunnahDone={todayLog.friday_sunnah_done}
            onToggleFridaySunnah={handleToggleFridaySunnah}
            onJumpToKahf={() => jumpToBlessedSurah('kahf')}
            muhasabahDone={todayLog.muhasabah_done}
            muhasabahNote={todayLog.muhasabah_note}
            onToggleMuhasabah={handleToggleMuhasabah}
            onUpdateMuhasabahNote={handleUpdateMuhasabahNote}
            sadaqahDone={todayLog.sadaqah_done}
            onToggleSadaqah={handleToggleSadaqah}
            fastingTracker={fastingTracker}
            onUpdateFastingTracker={handleUpdateFastingTracker}
            qadaPrayers={qadaPrayers}
            onUpdateQadaPrayers={handleUpdateQadaPrayers}
            wasiyyah={wasiyyah}
            onUpdateWasiyyah={handleUpdateWasiyyah}
            seasonalPlanner={seasonalPlanner}
            onUpdateSeasonalPlanner={handleUpdateSeasonalPlanner}
            manasik={manasik}
            onUpdateManasik={handleUpdateManasik}
            repentance={repentance}
            onUpdateRepentance={handleUpdateRepentance}
            salawatCount={todayLog.salawat_count ?? 0}
            onAddSalawat={handleSalawatAdd}
            heartJump={heartJump}
            toolsJump={toolsJump}
            onOpenKnowledgeGuide={(guideId) =>
              handleNavigateGlobalDestination({
                tab: 'knowledge',
                section: 'worship',
                guideId,
              })
            }
            isPrivacyUnlocked={isPrivacyUnlocked}
            onUnlockPrivacy={() => setIsPrivacyUnlocked(true)}
            onLockPrivacyNow={() => setIsPrivacyUnlocked(false)}
            practicedSunnahCount={(knowledgeProgress.practicedSunnahIds ?? []).length}
            zakatState={zakatState}
            onUpdateZakatState={handleUpdateZakatState}
            cardsStudio={cardsStudio}
            onUpdateCardsStudio={handleUpdateCardsStudio}
            duaJournalCount={duaJournal.length}
            belovedDuasCount={belovedDuas.length}
            onExportReadableJournal={handleExportReadableJournal}
            onTriggerAutoDhikrNow={triggerAutoDhikrWhisper}
            onOpenQuranRadio={() => setRadioOpen(true)}
          />
          </Suspense>
        )}

        {activeTab === 'ramadan' && (
          <Suspense fallback={<ViewSuspenseFallback />}>
            <RamadanSection
              page={ramadanPage}
              todayKey={todayCairo}
              deviceTimezone={DEVICE_TIMEZONE}
              onNavigatePage={setRamadanPage}
              prayerLocation={settings.prayer_location ?? DEFAULT_PRAYER_LOCATION}
              prayerOffsetMinutes={settings.prayer_time_offset_minutes ?? 0}
              onNavigateSidebarTarget={(ramadanTarget) =>
                navigateToSidebarTarget(
                  isValidSidebarTarget(ramadanTarget)
                    ? ramadanTarget
                    : 'ramadan'
                )
              }
            />
          </Suspense>
        )}

        {/* Permanent Subtle Aqeedah & Tawakkul Anchor Footer + Loved-Ones Gift Share */}
        <footer className="mt-8 border-t border-[#E5DEC9]/70 py-5 text-center dark:border-white/10">
          <div className="inline-flex items-center justify-center gap-2 text-[#14533D] dark:text-[#E9CE78]">
            <RubElHizbEmblem className="h-3.5 w-3.5 text-[#D4AF37]" />
            <p className="font-quran text-base sm:text-lg">{AQEEDAH_ANCHOR}</p>
            <RubElHizbEmblem className="h-3.5 w-3.5 text-[#D4AF37]" />
          </div>
          <div className="mt-3.5 flex justify-center">
            <ShareAppButton variant="default" />
          </div>
        </footer>
      </main>

      {/* Subtle Floating Quick-Istighfar Button (Desktop only — mobile uses non-overlapping inline button)
          مُخفى عند رسوّ الإذاعة حتى لا يُغطّيه الميني بار ولا العكس (جناح 15 P0) */}
      {activeTab === 'today' && !(radioStation && !radioOpen) && (
        <button
          type="button"
          data-testid="quick-istighfar-fab"
          onClick={() => {
            handleIstighfarIncrement(1);
            if (settings.sound_enabled) {
              playTasbihSound((todayLog.istighfar_count + 1) % 100 === 0);
            }
            if (
              settings.haptics_enabled &&
              typeof navigator !== 'undefined' &&
              navigator.vibrate
            ) {
              navigator.vibrate(15);
            }
          }}
          aria-label={`استغفار سريع — عدد اليوم ${todayLog.istighfar_count}`}
          className="touch-manipulation fixed bottom-5 left-5 z-30 hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#14533D]/95 px-3.5 py-2 text-xs font-bold text-white shadow-md backdrop-blur-md transition-transform active:scale-95 lg:flex dark:bg-[#0D1C19]/95 dark:text-[#E9CE78]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
          <span>استغفار</span>
          <span
            data-testid="quick-istighfar-count"
            className="tabular-nums opacity-95"
          >
            {formatArabicNumber(todayLog.istighfar_count)}
          </span>
        </button>
      )}

      {/* Distraction-Free Night Focus Overlay — lazy */}
      {focusTarget && (
        <Suspense fallback={null}>
          <NightFocusOverlay
            target={focusTarget}
            onClose={() => setFocusTarget(null)}
        tahlilPeriod={tahlilPeriod}
        tahlilCount={activeTahlilCount}
        onIncrementTahlil={() => handleTahlilIncrement(tahlilPeriod)}
        istighfarCount={todayLog.istighfar_count}
        selectedFormula={selectedFormula}
        onIncrementIstighfar={() => handleIstighfarIncrement(1)}
        fontSize={settings.quran_font_size}
        onChangeFontSize={(quran_font_size) =>
          handleUpdateSettings({ quran_font_size })
        }
        engineState={repeatEngine.state}
        modes={repeatEngine.modes}
        onChangeMode={repeatEngine.setPassageMode}
        onStartOrToggle={repeatEngine.startOrTogglePassage}
        onPlayVerseAt={repeatEngine.playVerseAt}
        onSkipRepeat={repeatEngine.skipRepeatNow}
        onReplayVerse={repeatEngine.replayCurrentVerse}
        onStopAudio={repeatEngine.stopPlayback}
        hapticsEnabled={settings.haptics_enabled}
        soundEnabled={settings.sound_enabled}
          />
        </Suspense>
      )}

      {/* Global Offline Search Overlay (Ctrl+K) — lazy: keeps the search corpus off first load */}
      {searchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchOverlay
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectDestination={handleNavigateGlobalDestination}
          />
        </Suspense>
      )}

      {/* Organized Quick Access Hub Modal — lazy */}
      {quickAccessOpen && (
        <Suspense fallback={null}>
          <QuickAccessHubModal
            isOpen={quickAccessOpen}
            onClose={() => setQuickAccessOpen(false)}
            onNavigate={handleNavigateGlobalDestination}
            resumeCard={
              resumePosition
                ? {
                    titleAr: resumePosition.titleAr,
                    subtitleAr: 'آخر موضع كنتَ فيه في وِرد — انقر لاستئناف رحلتك',
                    destination: { tab: 'today' },
                    resumeTarget: resumePosition.target,
                  }
                : null
            }
            todayRing={{
              percent: todayCompletionPct,
              captionAr: 'تقدم اليوم',
            }}
            onOpenSearch={() => setSearchOpen(true)}
            onResumeNavigate={(resumeTarget) => {
              if (isValidSidebarTarget(resumeTarget)) {
                setQuickAccessOpen(false);
                navigateToSidebarTarget(resumeTarget);
              }
            }}
          />
        </Suspense>
      )}

      {/* Wing 8: first-visit onboarding — مرة واحدة في العمر */}
      {onboardingOpen && (
        <Suspense fallback={null}>
          <FirstVisitOnboarding
            onFinish={() => {
              setOnboardingOpen(false);
              try {
                localStorage.setItem('wird.onboarding.v1', 'done');
              } catch {
                // التخزين غير متاح — لا شيء حرِج
              }
            }}
          />
        </Suspense>
      )}

      {/* Wing 8: smart rating prompt — يذكّر بلطف ولا يُلحّ */}
      <Suspense fallback={null}>
        <SmartRatingPrompt
          open={ratingOpen}
          onClose={() => setRatingOpen(false)}
          onSubmitted={(stars, note) => {
            const next = applyRatingSubmitted(ratingState, stars, note);
            setRatingState(next);
            setRatingOpen(false);
            try {
              localStorage.setItem('wird.rating.v1', JSON.stringify(next));
            } catch {
              // التخزين غير متاح — لا شيء حرِج
            }
          }}
          onDismissForever={() => {
            const next = { ...ratingState, dismissedForever: true };
            setRatingState(next);
            setRatingOpen(false);
            try {
              localStorage.setItem('wird.rating.v1', JSON.stringify(next));
            } catch {
              // التخزين غير متاح — لا شيء حرِج
            }
          }}
        />
      </Suspense>

      {/* Serene Auto-Dhikr Whisper Toast (Athkari-inspired) */}
      <AutoDhikrWhisperToast
        whisper={activeWhisper}
        onMarkRead={handleMarkAutoDhikrRead}
        onNextWhisper={triggerAutoDhikrWhisper}
        onDismiss={() => setActiveWhisper(null)}
      />

      {/* Operational reliability: connectivity guard + service worker update prompt */}
      <ConnectivityBanner />
      <ServiceWorkerUpdateToast />

      {/* 100% Offline Khushu Ambient Soundscape Modal — lazy */}
      {khushuOpen && (
        <Suspense fallback={null}>
          <KhushuAmbientModal
            isOpen={khushuOpen}
            onClose={() => setKhushuOpen(false)}
            isPlaying={khushuPlaying}
            levels={khushuLevels}
            sleepMinutes={khushuSleepMin}
            sleepRemainingSeconds={khushuSleepRemainingSec}
            onTogglePlay={handleToggleKhushuPlay}
            onChangeLevel={handleChangeKhushuLevel}
            onApplyPreset={handleApplyKhushuPreset}
            onSelectSleepTimer={handleSelectKhushuSleepTimer}
          />
        </Suspense>
      )}

      {/* Live 24/7 Quran Radio Modal & Docked Mini-Bar */}
      <QuranRadioModal
        open={radioOpen}
        onClose={() => setRadioOpen(false)}
        activeStation={radioStation}
        isPlaying={radioPlaying}
        isLoading={radioLoading}
        errorMessage={radioError}
        isOnline={isOnline}
        sleepTimerMin={radioSleepMin}
        sleepRemainingSec={radioSleepRemainingSec}
        onSelectStation={handleSelectRadioStation}
        onTogglePlay={handleToggleRadioPlay}
        onStop={handleStopRadio}
        onChangeSleepTimer={handleChangeRadioSleepTimer}
      />

      {!radioOpen && radioStation && (
        <QuranRadioMiniBar
          station={radioStation}
          isPlaying={radioPlaying}
          isLoading={radioLoading}
          sleepRemainingSec={radioSleepRemainingSec}
          onOpenModal={() => setRadioOpen(true)}
          onTogglePlay={handleToggleRadioPlay}
          onStop={handleStopRadio}
        />
      )}

      {/* شريط التنقل السفلي حُذف (المرحلة 4): القائمة الجانبية الخارقة أصبحت
          الملاحة الموحدة — زر عائم + همبرغر + سحب الحافة، ودائمة على الديسكتوب */}
    </div>
  );
}
