import type {
  BelovedDuaPerson,
  CardsStudioState,
  CustomDailyHabit,
  CustomShareCard,
  DailyDuaWirdState,
  DailyWirdLog,
  DhikrItem,
  DuaItem,
  DuaJournalEntry,
  FastingTrackerState,
  HifzProgressMap,
  IstikharaRecord,
  KhatmahProgress,
  KnowledgeProgress,
  LifetimeTotals,
  ManasikProgress,
  QadaPrayersState,
  ReadingBookmarks,
  RepentanceHabit,
  RepentanceState,
  RuqyahProgramTrackerState,
  SeasonalPlannerState,
  TasbihItem,
  UserSettings,
  VerseAnnotation,
  WasiyyahItem,
  WasiyyahState,
  WirdBackupPayload,
  ZakatRecord,
  ZakatState,
} from '../types/wird';
import {
  DEFAULT_FASTING_TRACKER,
  DEFAULT_QADA_PRAYERS,
  DEFAULT_TASBIH_ITEMS,
  DEFAULT_WASIYYAH_STATE,
} from '../utils/companionToolsLogic';
import {
  DEFAULT_CUSTOM_HABITS,
  DEFAULT_SEASONAL_PLANNER,
} from '../utils/dailyHubLogic';
import {
  DEFAULT_DAILY_DUA_WIRD,
  DEFAULT_RUQYAH_PROGRAM_TRACKER,
} from '../utils/duasMasterLogic';
import { DEFAULT_KHATMAH_PROGRESS } from '../utils/islamicToolsLogic';
import {
  computeRawatibSummary,
  DEFAULT_MANASIK_PROGRESS,
  DEFAULT_REPENTANCE_STATE,
} from '../utils/superCompanionLogic';
import {
  DEFAULT_CARDS_STUDIO_STATE,
  DEFAULT_ZAKAT_STATE,
} from '../utils/toolsMasterLogic';
import {
  calculateLongestStreak,
  createEmptyDailyLog,
  DEFAULT_SETTINGS,
  getCairoDateString,
  parseAndValidateBackupPayload,
  reconcileWirdLog,
} from '../utils/wirdLogic';

const LOGS_STORAGE_KEY = 'wird_ali_logs_v1';
const SETTINGS_STORAGE_KEY = 'wird_ali_settings_v1';
const JOURNAL_STORAGE_KEY = 'wird_ali_dua_journal_v1';
const CUSTOM_DUAS_STORAGE_KEY = 'wird_ali_custom_duas_v1';
const FAVORITE_DUAS_STORAGE_KEY = 'wird_ali_favorite_duas_v1';
const BOOKMARKS_STORAGE_KEY = 'wird_ali_bookmarks_v1';
const KHATMAH_STORAGE_KEY = 'wird_ali_khatmah_v1';
const KNOWLEDGE_STORAGE_KEY = 'wird_ali_knowledge_v1';
const HIFZ_STORAGE_KEY = 'wird_ali_hifz_v1';
const ANNOTATIONS_STORAGE_KEY = 'wird_ali_annotations_v1';
const TASBIH_STORAGE_KEY = 'wird_ali_tasbih_v1';
const FASTING_STORAGE_KEY = 'wird_ali_fasting_v1';
const QADA_STORAGE_KEY = 'wird_ali_qada_v1';
const WASIYYAH_STORAGE_KEY = 'wird_ali_wasiyyah_v1';
const CUSTOM_HABITS_STORAGE_KEY = 'wird_ali_custom_habits_v1';
const SEASONAL_PLANNER_STORAGE_KEY = 'wird_ali_seasonal_planner_v1';
const REPENTANCE_STORAGE_KEY = 'wird_ali_repentance_v1';
const MANASIK_STORAGE_KEY = 'wird_ali_manasik_v1';
const BELOVED_DUAS_STORAGE_KEY = 'wird_ali_beloved_duas_v1';
const CUSTOM_ADHKAR_STORAGE_KEY = 'wird_ali_custom_adhkar_v1';
const FAVORITE_ADHKAR_STORAGE_KEY = 'wird_ali_favorite_adhkar_v1';
const REFLECTED_NAMES_STORAGE_KEY = 'wird_ali_reflected_names_v1';
const FAVORITE_NAMES_STORAGE_KEY = 'wird_ali_favorite_names_v1';
const DAILY_DUA_WIRD_STORAGE_KEY = 'wird_ali_daily_dua_wird_v1';
const ISTIKHARA_LOG_STORAGE_KEY = 'wird_ali_istikhara_log_v1';
const RUQYAH_PROGRAM_STORAGE_KEY = 'wird_ali_ruqyah_program_v1';
const ZAKAT_STATE_STORAGE_KEY = 'wird_ali_zakat_state_v1';
const CARDS_STUDIO_STORAGE_KEY = 'wird_ali_cards_studio_v1';
const LAST_BACKUP_STORAGE_KEY = 'wird_ali_last_backup_at_v1';
const CLEAN_SLATE_FLAG_KEY = 'wird_ali_clean_slate_v2';

export const DEFAULT_KNOWLEDGE_PROGRESS: KnowledgeProgress = {
  completedLessonIds: [],
  bookmarkedQaIds: [],
  studiedHadithIds: [],
  readStoryIds: [],
  readGemsIds: [],
  readAdabIds: [],
  practicedSunnahIds: [],
  practicedVirtueIds: [],
  beginnerQuranStageIds: [],
  lessonNotes: {},
  bestQuizScorePct: 0,
  totalQuizzesTaken: 0,
  lastStudiedAt: new Date(0).toISOString(),
};

export function loadLocalLogsMap(): Record<string, DailyWirdLog> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DailyWirdLog>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocalLogsMap(logs: Record<string, DailyWirdLog>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalSettings(): UserSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLocalSettings(settings: UserSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDuaJournal(): DuaJournalEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DuaJournalEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDuaJournal(entries: DuaJournalEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomDuas(): DuaItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_DUAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DuaItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomDuas(duas: DuaItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_DUAS_STORAGE_KEY, JSON.stringify(duas));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFavoriteDuaIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_DUAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavoriteDuaIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITE_DUAS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadReadingBookmarks(): ReadingBookmarks {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ReadingBookmarks;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveReadingBookmarks(bookmarks: ReadingBookmarks): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadKhatmahProgress(): KhatmahProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_KHATMAH_PROGRESS };
  try {
    const raw = window.localStorage.getItem(KHATMAH_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_KHATMAH_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<KhatmahProgress>;
    return {
      ...DEFAULT_KHATMAH_PROGRESS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_KHATMAH_PROGRESS };
  }
}

export function saveKhatmahProgress(progress: KhatmahProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KHATMAH_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadKnowledgeProgress(): KnowledgeProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_KNOWLEDGE_PROGRESS };
  try {
    const raw = window.localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_KNOWLEDGE_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<KnowledgeProgress>;
    return {
      ...DEFAULT_KNOWLEDGE_PROGRESS,
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      bookmarkedQaIds: Array.isArray(parsed.bookmarkedQaIds)
        ? parsed.bookmarkedQaIds
        : [],
      studiedHadithIds: Array.isArray(parsed.studiedHadithIds)
        ? parsed.studiedHadithIds
        : [],
      readStoryIds: Array.isArray(parsed.readStoryIds) ? parsed.readStoryIds : [],
      readGemsIds: Array.isArray(parsed.readGemsIds) ? parsed.readGemsIds : [],
      readAdabIds: Array.isArray(parsed.readAdabIds) ? parsed.readAdabIds : [],
      practicedSunnahIds: Array.isArray(parsed.practicedSunnahIds)
        ? parsed.practicedSunnahIds
        : [],
      practicedVirtueIds: Array.isArray(parsed.practicedVirtueIds)
        ? parsed.practicedVirtueIds
        : [],
      beginnerQuranStageIds: Array.isArray(parsed.beginnerQuranStageIds)
        ? parsed.beginnerQuranStageIds
        : [],
      lessonNotes:
        parsed.lessonNotes && typeof parsed.lessonNotes === 'object'
          ? parsed.lessonNotes
          : {},
    };
  } catch {
    return { ...DEFAULT_KNOWLEDGE_PROGRESS };
  }
}

export function saveKnowledgeProgress(progress: KnowledgeProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHifzProgress(): HifzProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(HIFZ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as HifzProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveHifzProgress(hifz: HifzProgressMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HIFZ_STORAGE_KEY, JSON.stringify(hifz));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadVerseAnnotations(): Record<string, VerseAnnotation> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, VerseAnnotation>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveVerseAnnotations(
  annotations: Record<string, VerseAnnotation>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ANNOTATIONS_STORAGE_KEY,
      JSON.stringify(annotations)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTasbihItems(): TasbihItem[] {
  if (typeof window === 'undefined') return DEFAULT_TASBIH_ITEMS.map((i) => ({ ...i }));
  try {
    const raw = window.localStorage.getItem(TASBIH_STORAGE_KEY);
    if (!raw) return DEFAULT_TASBIH_ITEMS.map((i) => ({ ...i }));
    const parsed = JSON.parse(raw) as TasbihItem[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_TASBIH_ITEMS.map((i) => ({ ...i }));
  } catch {
    return DEFAULT_TASBIH_ITEMS.map((i) => ({ ...i }));
  }
}

export function saveTasbihItems(items: TasbihItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFastingTracker(): FastingTrackerState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_FASTING_TRACKER, fastedDates: {} };
  }
  try {
    const raw = window.localStorage.getItem(FASTING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_FASTING_TRACKER, fastedDates: {} };
    const parsed = JSON.parse(raw) as Partial<FastingTrackerState>;
    return {
      ...DEFAULT_FASTING_TRACKER,
      ...parsed,
      fastedDates:
        parsed.fastedDates && typeof parsed.fastedDates === 'object'
          ? parsed.fastedDates
          : {},
    };
  } catch {
    return { ...DEFAULT_FASTING_TRACKER, fastedDates: {} };
  }
}

export function saveFastingTracker(state: FastingTrackerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FASTING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadQadaPrayers(): QadaPrayersState {
  if (typeof window === 'undefined') {
    return {
      ...DEFAULT_QADA_PRAYERS,
      remaining: { ...DEFAULT_QADA_PRAYERS.remaining },
    };
  }
  try {
    const raw = window.localStorage.getItem(QADA_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_QADA_PRAYERS,
        remaining: { ...DEFAULT_QADA_PRAYERS.remaining },
      };
    }
    const parsed = JSON.parse(raw) as Partial<QadaPrayersState>;
    return {
      ...DEFAULT_QADA_PRAYERS,
      ...parsed,
      remaining: {
        ...DEFAULT_QADA_PRAYERS.remaining,
        ...(parsed.remaining ?? {}),
      },
    };
  } catch {
    return {
      ...DEFAULT_QADA_PRAYERS,
      remaining: { ...DEFAULT_QADA_PRAYERS.remaining },
    };
  }
}

export function saveQadaPrayers(state: QadaPrayersState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QADA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWasiyyahState(): WasiyyahState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_WASIYYAH_STATE, items: [] };
  }
  try {
    const raw = window.localStorage.getItem(WASIYYAH_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_WASIYYAH_STATE, items: [] };
    const parsed = JSON.parse(raw) as Partial<WasiyyahState>;
    return {
      ...DEFAULT_WASIYYAH_STATE,
      ...parsed,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { ...DEFAULT_WASIYYAH_STATE, items: [] };
  }
}

export function saveWasiyyahState(state: WasiyyahState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WASIYYAH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomHabits(): CustomDailyHabit[] {
  if (typeof window === 'undefined') {
    return DEFAULT_CUSTOM_HABITS.map((h) => ({ ...h }));
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_HABITS_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOM_HABITS.map((h) => ({ ...h }));
    const parsed = JSON.parse(raw) as CustomDailyHabit[];
    return Array.isArray(parsed) ? parsed : DEFAULT_CUSTOM_HABITS.map((h) => ({ ...h }));
  } catch {
    return DEFAULT_CUSTOM_HABITS.map((h) => ({ ...h }));
  }
}

export function saveCustomHabits(habits: CustomDailyHabit[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_HABITS_STORAGE_KEY, JSON.stringify(habits));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSeasonalPlanner(): SeasonalPlannerState {
  if (typeof window === 'undefined') {
    return { ramadanDays: {}, dhulHijjahDays: {} };
  }
  try {
    const raw = window.localStorage.getItem(SEASONAL_PLANNER_STORAGE_KEY);
    if (!raw) return { ramadanDays: {}, dhulHijjahDays: {} };
    const parsed = JSON.parse(raw) as Partial<SeasonalPlannerState>;
    return {
      ramadanDays:
        parsed.ramadanDays && typeof parsed.ramadanDays === 'object'
          ? parsed.ramadanDays
          : {},
      dhulHijjahDays:
        parsed.dhulHijjahDays && typeof parsed.dhulHijjahDays === 'object'
          ? parsed.dhulHijjahDays
          : {},
    };
  } catch {
    return { ...DEFAULT_SEASONAL_PLANNER, ramadanDays: {}, dhulHijjahDays: {} };
  }
}

export function saveSeasonalPlanner(state: SeasonalPlannerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEASONAL_PLANNER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRepentanceState(): RepentanceState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_REPENTANCE_STATE, habits: [] };
  }
  try {
    const raw = window.localStorage.getItem(REPENTANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REPENTANCE_STATE, habits: [] };
    const parsed = JSON.parse(raw) as Partial<RepentanceState>;
    return {
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      totalRepentanceSessions: Math.max(
        0,
        Math.floor(Number(parsed.totalRepentanceSessions) || 0)
      ),
    };
  } catch {
    return { ...DEFAULT_REPENTANCE_STATE, habits: [] };
  }
}

export function saveRepentanceState(state: RepentanceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REPENTANCE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadManasikProgress(): ManasikProgress {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_MANASIK_PROGRESS, umrahDoneSteps: [], hajjDoneSteps: [] };
  }
  try {
    const raw = window.localStorage.getItem(MANASIK_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_MANASIK_PROGRESS, umrahDoneSteps: [], hajjDoneSteps: [] };
    }
    const parsed = JSON.parse(raw) as Partial<ManasikProgress>;
    return {
      umrahDoneSteps: Array.isArray(parsed.umrahDoneSteps) ? parsed.umrahDoneSteps : [],
      hajjDoneSteps: Array.isArray(parsed.hajjDoneSteps) ? parsed.hajjDoneSteps : [],
      tawafLap: Math.min(7, Math.max(0, Math.floor(Number(parsed.tawafLap) || 0))),
      saiLap: Math.min(7, Math.max(0, Math.floor(Number(parsed.saiLap) || 0))),
      jamaratCounts: parsed.jamaratCounts
        ? {
            sughra: Math.min(7, Math.max(0, Math.floor(Number(parsed.jamaratCounts.sughra) || 0))),
            wusta: Math.min(7, Math.max(0, Math.floor(Number(parsed.jamaratCounts.wusta) || 0))),
            kubra: Math.min(7, Math.max(0, Math.floor(Number(parsed.jamaratCounts.kubra) || 0))),
          }
        : undefined,
      packingCheckedIds: Array.isArray(parsed.packingCheckedIds)
        ? parsed.packingCheckedIds.filter((x): x is string => typeof x === 'string')
        : undefined,
    };
  } catch {
    return { ...DEFAULT_MANASIK_PROGRESS, umrahDoneSteps: [], hajjDoneSteps: [] };
  }
}

export function saveManasikProgress(progress: ManasikProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MANASIK_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBelovedDuas(): BelovedDuaPerson[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BELOVED_DUAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BelovedDuaPerson[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBelovedDuas(list: BelovedDuaPerson[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BELOVED_DUAS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastBackupAt(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveLastBackupAt(iso: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_BACKUP_STORAGE_KEY, iso);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Requests browser persistent storage so mobile OS never evicts localStorage or offline Quran caches.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return false;
  }
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

/**
 * One-time clean-slate migration so any legacy pre-release test/demo numbers
 * in localStorage are wiped once and Ali begins cleanly at 0 on day 1.
 * Runs only once per device; all subsequent real progress is preserved forever.
 */
export function ensureFreshStartMigrationOnce(todayCairo: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(CLEAN_SLATE_FLAG_KEY) === '1') {
      return;
    }
    const cleanLogs = { [todayCairo]: createEmptyDailyLog(todayCairo) };
    saveLocalLogsMap(cleanLogs);
    saveKhatmahProgress({ ...DEFAULT_KHATMAH_PROGRESS });
    saveKnowledgeProgress({ ...DEFAULT_KNOWLEDGE_PROGRESS });
    saveReadingBookmarks({});
    window.localStorage.removeItem(LAST_BACKUP_STORAGE_KEY);
    window.localStorage.setItem(CLEAN_SLATE_FLAG_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

/**
 * Loads authentic user logs starting cleanly with today's Cairo date (no synthetic fake history).
 */
export function ensureInitialLocalLogs(
  todayCairo: string
): Record<string, DailyWirdLog> {
  ensureFreshStartMigrationOnce(todayCairo);
  const existing = loadLocalLogsMap();
  if (existing[todayCairo]) {
    return existing;
  }
  const initialized = {
    ...existing,
    [todayCairo]: createEmptyDailyLog(todayCairo),
  };
  saveLocalLogsMap(initialized);
  return initialized;
}

/**
 * Allows resetting all historical records cleanly if user wants a fresh start while keeping custom Duas/settings.
 */
export function resetLogsToTodayOnly(
  todayCairo: string
): Record<string, DailyWirdLog> {
  const clean = { [todayCairo]: createEmptyDailyLog(todayCairo) };
  saveLocalLogsMap(clean);
  return clean;
}

/**
 * Full fresh-start reset: wipes daily logs, khatmah progress, knowledge mastery,
 * reading bookmarks, and last-backup timestamp cleanly to 0 while keeping
 * user settings (theme/reciter/reminders) and personal custom Duas.
 */
export function resetAllProgressForFreshStart(todayCairo: string): {
  logs: Record<string, DailyWirdLog>;
  khatmah: KhatmahProgress;
  knowledgeProgress: KnowledgeProgress;
  bookmarks: ReadingBookmarks;
  hifzProgress: HifzProgressMap;
  verseAnnotations: Record<string, VerseAnnotation>;
  tasbihItems: TasbihItem[];
  fastingTracker: FastingTrackerState;
  qadaPrayers: QadaPrayersState;
  seasonalPlanner: SeasonalPlannerState;
  manasik: ManasikProgress;
} {
  const logs = { [todayCairo]: createEmptyDailyLog(todayCairo) };
  const khatmah = { ...DEFAULT_KHATMAH_PROGRESS };
  const knowledgeProgress = { ...DEFAULT_KNOWLEDGE_PROGRESS };
  const bookmarks: ReadingBookmarks = {};
  const hifzProgress: HifzProgressMap = {};
  const verseAnnotations: Record<string, VerseAnnotation> = {};
  const tasbihItems = DEFAULT_TASBIH_ITEMS.map((i) => ({ ...i }));
  const fastingTracker: FastingTrackerState = {
    ...DEFAULT_FASTING_TRACKER,
    fastedDates: {},
  };
  const qadaPrayers: QadaPrayersState = {
    ...DEFAULT_QADA_PRAYERS,
    remaining: { ...DEFAULT_QADA_PRAYERS.remaining },
  };
  const seasonalPlanner: SeasonalPlannerState = {
    ramadanDays: {},
    dhulHijjahDays: {},
  };
  const manasik: ManasikProgress = {
    umrahDoneSteps: [],
    hajjDoneSteps: [],
    tawafLap: 0,
    saiLap: 0,
  };

  saveLocalLogsMap(logs);
  saveKhatmahProgress(khatmah);
  saveKnowledgeProgress(knowledgeProgress);
  saveReadingBookmarks(bookmarks);
  saveHifzProgress(hifzProgress);
  saveVerseAnnotations(verseAnnotations);
  saveTasbihItems(tasbihItems);
  saveFastingTracker(fastingTracker);
  saveQadaPrayers(qadaPrayers);
  saveSeasonalPlanner(seasonalPlanner);
  saveManasikProgress(manasik);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LAST_BACKUP_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return {
    logs,
    khatmah,
    knowledgeProgress,
    bookmarks,
    hifzProgress,
    verseAnnotations,
    tasbihItems,
    fastingTracker,
    qadaPrayers,
    seasonalPlanner,
    manasik,
  };
}

export function computeLocalLifetimeTotals(
  logsMap: Record<string, DailyWirdLog>
): LifetimeTotals {
  let total_tahlil = 0;
  let total_istighfar = 0;
  let total_adhkar = 0;
  let total_prayers_logged = 0;
  let total_sadaqah_days = 0;
  let total_salawat = 0;
  let total_rawatib_rakahs = 0;
  let total_khalwah_minutes = 0;
  let completed_days = 0;

  for (const log of Object.values(logsMap)) {
    total_tahlil +=
      (log.morning_tahlil_count || 0) + (log.evening_tahlil_count || 0);
    total_istighfar += log.istighfar_count || 0;
    total_salawat += log.salawat_count || 0;
    total_khalwah_minutes += log.khalwah_minutes || 0;
    if (log.rawatib_done) {
      total_rawatib_rakahs += computeRawatibSummary(log.rawatib_done).completedRakahs;
    }
    if (log.adhkar_counts) {
      for (const val of Object.values(log.adhkar_counts)) {
        total_adhkar += Number(val) || 0;
      }
    }
    if (log.prayers_done) {
      total_prayers_logged += Object.values(log.prayers_done).filter(Boolean).length;
    }
    if (
      log.sadaqah_done &&
      Object.values(log.sadaqah_done).some(Boolean)
    ) {
      total_sadaqah_days += 1;
    }
    if (
      log.morning_tahlil_count >= 100 &&
      log.evening_tahlil_count >= 100 &&
      log.ayat_kursi_done &&
      log.baqarah_last3_done &&
      log.falaq_done &&
      log.nas_done
    ) {
      completed_days += 1;
    }
  }

  return {
    total_tahlil,
    total_istighfar,
    total_adhkar,
    total_prayers_logged,
    total_sadaqah_days,
    total_salawat,
    total_rawatib_rakahs,
    total_khalwah_minutes,
    completed_days,
    longest_streak: calculateLongestStreak(logsMap),
  };
}

export function exportBackupFile(state: {
  logs: Record<string, DailyWirdLog>;
  settings: UserSettings;
  duaJournal: DuaJournalEntry[];
  customDuas: DuaItem[];
  favoriteDuaIds: string[];
  bookmarks: ReadingBookmarks;
  khatmah?: KhatmahProgress;
  knowledgeProgress?: KnowledgeProgress;
  hifzProgress?: HifzProgressMap;
  verseAnnotations?: Record<string, VerseAnnotation>;
  tasbihItems?: TasbihItem[];
  fastingTracker?: FastingTrackerState;
  qadaPrayers?: QadaPrayersState;
  wasiyyah?: WasiyyahState;
  customHabits?: CustomDailyHabit[];
  seasonalPlanner?: SeasonalPlannerState;
  repentance?: RepentanceState;
  manasik?: ManasikProgress;
  belovedDuas?: BelovedDuaPerson[];
  customAdhkar?: DhikrItem[];
  favoriteDhikrIds?: string[];
  reflectedNameNumbers?: number[];
  favoriteNameNumbers?: number[];
  dailyDuaWird?: DailyDuaWirdState;
  istikharaLog?: IstikharaRecord[];
  ruqyahProgram?: RuqyahProgramTrackerState;
  zakatState?: ZakatState;
  cardsStudio?: CardsStudioState;
}): string {
  const exportedAt = new Date().toISOString();
  const payload: WirdBackupPayload = {
    version: 2,
    app: 'wird-ali',
    exportedAt,
    ...state,
  };

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `wird-backup-${getCairoDateString()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  saveLastBackupAt(exportedAt);
  return exportedAt;
}

export function loadCustomAdhkar(): DhikrItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_ADHKAR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DhikrItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomAdhkar(items: DhikrItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_ADHKAR_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFavoriteDhikrIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_ADHKAR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveFavoriteDhikrIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITE_ADHKAR_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadReflectedNameNumbers(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REFLECTED_NAMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is number => typeof x === 'number' && x >= 1 && x <= 99)
      : [];
  } catch {
    return [];
  }
}

export function saveReflectedNameNumbers(nums: number[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REFLECTED_NAMES_STORAGE_KEY, JSON.stringify(nums));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFavoriteNameNumbers(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_NAMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is number => typeof x === 'number' && x >= 1 && x <= 99)
      : [];
  } catch {
    return [];
  }
}

export function saveFavoriteNameNumbers(nums: number[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITE_NAMES_STORAGE_KEY, JSON.stringify(nums));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDailyDuaWird(): DailyDuaWirdState {
  if (typeof window === 'undefined') return { ...DEFAULT_DAILY_DUA_WIRD };
  try {
    const raw = window.localStorage.getItem(DAILY_DUA_WIRD_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DAILY_DUA_WIRD };
    const parsed = JSON.parse(raw) as Partial<DailyDuaWirdState>;
    return {
      duaIds: Array.isArray(parsed.duaIds)
        ? parsed.duaIds.filter((x): x is string => typeof x === 'string')
        : [...DEFAULT_DAILY_DUA_WIRD.duaIds],
      completedDate:
        typeof parsed.completedDate === 'string' ? parsed.completedDate : undefined,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { ...DEFAULT_DAILY_DUA_WIRD };
  }
}

export function saveDailyDuaWird(state: DailyDuaWirdState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_DUA_WIRD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadIstikharaLog(): IstikharaRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ISTIKHARA_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IstikharaRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveIstikharaLog(records: IstikharaRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ISTIKHARA_LOG_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRuqyahProgram(): RuqyahProgramTrackerState {
  if (typeof window === 'undefined') return { ...DEFAULT_RUQYAH_PROGRAM_TRACKER };
  try {
    const raw = window.localStorage.getItem(RUQYAH_PROGRAM_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RUQYAH_PROGRAM_TRACKER };
    const parsed = JSON.parse(raw) as Partial<RuqyahProgramTrackerState>;
    return {
      activeProgramId: parsed.activeProgramId ?? 'daily_shield',
      durationDays: parsed.durationDays === 21 ? 21 : 7,
      completedDates: Array.isArray(parsed.completedDates)
        ? parsed.completedDates.filter((d): d is string => typeof d === 'string')
        : [],
    };
  } catch {
    return { ...DEFAULT_RUQYAH_PROGRAM_TRACKER };
  }
}

export function saveRuqyahProgram(state: RuqyahProgramTrackerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RUQYAH_PROGRAM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadZakatState(): ZakatState {
  if (typeof window === 'undefined') return { ...DEFAULT_ZAKAT_STATE, records: [] };
  try {
    const raw = window.localStorage.getItem(ZAKAT_STATE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ZAKAT_STATE, records: [] };
    const parsed = JSON.parse(raw) as Partial<ZakatState>;
    return {
      hawlDate: typeof parsed.hawlDate === 'string' ? parsed.hawlDate : undefined,
      hawlHijriNote:
        typeof parsed.hawlHijriNote === 'string' ? parsed.hawlHijriNote : undefined,
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return { ...DEFAULT_ZAKAT_STATE, records: [] };
  }
}

export function saveZakatState(state: ZakatState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ZAKAT_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCardsStudioState(): CardsStudioState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_CARDS_STUDIO_STATE, favoriteCardIds: [], customCards: [] };
  }
  try {
    const raw = window.localStorage.getItem(CARDS_STUDIO_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_CARDS_STUDIO_STATE, favoriteCardIds: [], customCards: [] };
    }
    const parsed = JSON.parse(raw) as Partial<CardsStudioState>;
    return {
      favoriteCardIds: Array.isArray(parsed.favoriteCardIds)
        ? parsed.favoriteCardIds.filter((x): x is string => typeof x === 'string')
        : [],
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
    };
  } catch {
    return { ...DEFAULT_CARDS_STUDIO_STATE, favoriteCardIds: [], customCards: [] };
  }
}

export function saveCardsStudioState(state: CardsStudioState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CARDS_STUDIO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Emergency backup export directly from localStorage (used by ErrorBoundary if needed).
 */
export function exportEmergencyBackupFromStorage(): void {
  exportBackupFile({
    logs: loadLocalLogsMap(),
    settings: loadLocalSettings(),
    duaJournal: loadDuaJournal(),
    customDuas: loadCustomDuas(),
    favoriteDuaIds: loadFavoriteDuaIds(),
    bookmarks: loadReadingBookmarks(),
    khatmah: loadKhatmahProgress(),
    knowledgeProgress: loadKnowledgeProgress(),
    hifzProgress: loadHifzProgress(),
    verseAnnotations: loadVerseAnnotations(),
    tasbihItems: loadTasbihItems(),
    fastingTracker: loadFastingTracker(),
    qadaPrayers: loadQadaPrayers(),
    wasiyyah: loadWasiyyahState(),
    customHabits: loadCustomHabits(),
    seasonalPlanner: loadSeasonalPlanner(),
    repentance: loadRepentanceState(),
    manasik: loadManasikProgress(),
    belovedDuas: loadBelovedDuas(),
    customAdhkar: loadCustomAdhkar(),
    favoriteDhikrIds: loadFavoriteDhikrIds(),
    reflectedNameNumbers: loadReflectedNameNumbers(),
    favoriteNameNumbers: loadFavoriteNameNumbers(),
    dailyDuaWird: loadDailyDuaWird(),
    istikharaLog: loadIstikharaLog(),
    ruqyahProgram: loadRuqyahProgram(),
    zakatState: loadZakatState(),
    cardsStudio: loadCardsStudioState(),
  });
}

export function mergeImportedBackup(
  rawJsonText: string,
  currentLogs: Record<string, DailyWirdLog>
):
  | { ok: true; data: WirdBackupPayload }
  | { ok: false; error: string } {
  const validated = parseAndValidateBackupPayload(rawJsonText);
  if (!validated.ok) return validated;

  // Safely reconcile logs so higher progress on current device is preserved
  const mergedLogs: Record<string, DailyWirdLog> = { ...currentLogs };
  for (const [dateKey, importedLog] of Object.entries(validated.data.logs)) {
    mergedLogs[dateKey] = reconcileWirdLog(
      mergedLogs[dateKey] ?? null,
      importedLog,
      dateKey
    );
  }

  // Merge journal entries by ID without duplicates
  const existingJournal = loadDuaJournal();
  const journalMap = new Map<string, DuaJournalEntry>();
  for (const e of [...validated.data.duaJournal, ...existingJournal]) {
    const prev = journalMap.get(e.id);
    if (!prev) {
      journalMap.set(e.id, e);
    } else {
      journalMap.set(e.id, {
        ...prev,
        category: prev.category ?? e.category,
        pinned: Boolean(prev.pinned || e.pinned),
        persistedDates: Array.from(
          new Set([...(prev.persistedDates ?? []), ...(e.persistedDates ?? [])])
        ).sort(),
        answered: Boolean(prev.answered || e.answered),
        answeredDate: prev.answeredDate || e.answeredDate,
        gratitudeNote: prev.gratitudeNote || e.gratitudeNote,
      });
    }
  }
  const mergedJournal = Array.from(journalMap.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  // Merge custom Duas by ID without duplicates
  const existingCustom = loadCustomDuas();
  const customMap = new Map<string, DuaItem>();
  for (const d of [...validated.data.customDuas, ...existingCustom]) {
    if (!customMap.has(d.id)) customMap.set(d.id, d);
  }
  const mergedCustom = Array.from(customMap.values());

  // Union favorite Dua IDs
  const mergedFavorites = Array.from(
    new Set([...loadFavoriteDuaIds(), ...validated.data.favoriteDuaIds])
  );

  // Union Knowledge progress so mastered lessons and best quiz scores are preserved
  const existingKnowledge = loadKnowledgeProgress();
  const importedKnowledge = validated.data.knowledgeProgress;
  const mergedKnowledge: KnowledgeProgress = importedKnowledge
    ? {
        completedLessonIds: Array.from(
          new Set([
            ...existingKnowledge.completedLessonIds,
            ...importedKnowledge.completedLessonIds,
          ])
        ),
        bookmarkedQaIds: Array.from(
          new Set([
            ...existingKnowledge.bookmarkedQaIds,
            ...importedKnowledge.bookmarkedQaIds,
          ])
        ),
        studiedHadithIds: Array.from(
          new Set([
            ...(existingKnowledge.studiedHadithIds ?? []),
            ...(importedKnowledge.studiedHadithIds ?? []),
          ])
        ),
        readStoryIds: Array.from(
          new Set([
            ...(existingKnowledge.readStoryIds ?? []),
            ...(importedKnowledge.readStoryIds ?? []),
          ])
        ),
        readGemsIds: Array.from(
          new Set([
            ...(existingKnowledge.readGemsIds ?? []),
            ...(importedKnowledge.readGemsIds ?? []),
          ])
        ),
        readAdabIds: Array.from(
          new Set([
            ...(existingKnowledge.readAdabIds ?? []),
            ...(importedKnowledge.readAdabIds ?? []),
          ])
        ),
        practicedSunnahIds: Array.from(
          new Set([
            ...(existingKnowledge.practicedSunnahIds ?? []),
            ...(importedKnowledge.practicedSunnahIds ?? []),
          ])
        ),
        practicedVirtueIds: Array.from(
          new Set([
            ...(existingKnowledge.practicedVirtueIds ?? []),
            ...(importedKnowledge.practicedVirtueIds ?? []),
          ])
        ),
        beginnerQuranStageIds: Array.from(
          new Set([
            ...(existingKnowledge.beginnerQuranStageIds ?? []),
            ...(importedKnowledge.beginnerQuranStageIds ?? []),
          ])
        ),
        lessonNotes: {
          ...(existingKnowledge.lessonNotes ?? {}),
          ...(importedKnowledge.lessonNotes ?? {}),
        },
        bestQuizScorePct: Math.max(
          existingKnowledge.bestQuizScorePct,
          importedKnowledge.bestQuizScorePct
        ),
        totalQuizzesTaken: Math.max(
          existingKnowledge.totalQuizzesTaken,
          importedKnowledge.totalQuizzesTaken
        ),
        lastStudiedAt:
          importedKnowledge.lastStudiedAt > existingKnowledge.lastStudiedAt
            ? importedKnowledge.lastStudiedAt
            : existingKnowledge.lastStudiedAt,
      }
    : existingKnowledge;

  const existingHifz = loadHifzProgress();
  const mergedHifz: HifzProgressMap = {
    ...existingHifz,
    ...(validated.data.hifzProgress ?? {}),
  };

  const existingAnnotations = loadVerseAnnotations();
  const mergedAnnotations: Record<string, VerseAnnotation> = {
    ...existingAnnotations,
    ...(validated.data.verseAnnotations ?? {}),
  };

  const existingTasbih = loadTasbihItems();
  const mergedTasbih: TasbihItem[] = validated.data.tasbihItems
    ? (() => {
        const map = new Map<string, TasbihItem>();
        for (const item of existingTasbih) map.set(item.id, item);
        for (const item of validated.data.tasbihItems) {
          const prev = map.get(item.id);
          if (!prev) {
            map.set(item.id, item);
          } else {
            map.set(item.id, {
              ...prev,
              count: Math.max(prev.count, item.count),
              totalAllTime: Math.max(prev.totalAllTime, item.totalAllTime),
            });
          }
        }
        return Array.from(map.values());
      })()
    : existingTasbih;

  const existingFasting = loadFastingTracker();
  const mergedFasting: FastingTrackerState = validated.data.fastingTracker
    ? {
        fastedDates: {
          ...existingFasting.fastedDates,
          ...validated.data.fastingTracker.fastedDates,
        },
        ramadanQadaTotal: Math.max(
          existingFasting.ramadanQadaTotal,
          validated.data.fastingTracker.ramadanQadaTotal
        ),
        ramadanQadaCompleted: Math.max(
          existingFasting.ramadanQadaCompleted,
          validated.data.fastingTracker.ramadanQadaCompleted
        ),
        shawwalCompleted: Math.max(
          existingFasting.shawwalCompleted,
          validated.data.fastingTracker.shawwalCompleted
        ),
      }
    : existingFasting;

  const existingQada = loadQadaPrayers();
  const mergedQada: QadaPrayersState = validated.data.qadaPrayers ?? existingQada;

  const existingWasiyyah = loadWasiyyahState();
  const mergedWasiyyah: WasiyyahState = validated.data.wasiyyah
    ? (() => {
        const map = new Map<string, WasiyyahItem>();
        for (const it of [...validated.data.wasiyyah.items, ...existingWasiyyah.items]) {
          if (!map.has(it.id)) map.set(it.id, it);
        }
        return {
          personalMessage:
            validated.data.wasiyyah.personalMessage || existingWasiyyah.personalMessage,
          executorName:
            validated.data.wasiyyah.executorName || existingWasiyyah.executorName,
          executorPhone:
            validated.data.wasiyyah.executorPhone || existingWasiyyah.executorPhone,
          digitalNotes:
            validated.data.wasiyyah.digitalNotes || existingWasiyyah.digitalNotes,
          items: Array.from(map.values()),
          updatedAt: new Date().toISOString(),
        };
      })()
    : existingWasiyyah;

  const existingHabits = loadCustomHabits();
  const mergedHabits: CustomDailyHabit[] = validated.data.customHabits
    ? (() => {
        const map = new Map<string, CustomDailyHabit>();
        for (const h of existingHabits) map.set(h.id, h);
        for (const h of validated.data.customHabits) {
          if (!map.has(h.id)) map.set(h.id, h);
        }
        return Array.from(map.values());
      })()
    : existingHabits;

  const existingSeasonal = loadSeasonalPlanner();
  const mergedSeasonal: SeasonalPlannerState = validated.data.seasonalPlanner
    ? {
        ramadanDays: {
          ...existingSeasonal.ramadanDays,
          ...validated.data.seasonalPlanner.ramadanDays,
        },
        dhulHijjahDays: {
          ...existingSeasonal.dhulHijjahDays,
          ...validated.data.seasonalPlanner.dhulHijjahDays,
        },
      }
    : existingSeasonal;

  const existingRepentance = loadRepentanceState();
  const mergedRepentance: RepentanceState = validated.data.repentance
    ? (() => {
        const map = new Map<string, RepentanceHabit>();
        for (const h of existingRepentance.habits) map.set(h.id, h);
        for (const h of validated.data.repentance.habits) {
          const prev = map.get(h.id);
          if (!prev) {
            map.set(h.id, h);
          } else {
            map.set(h.id, {
              ...prev,
              triggers: prev.triggers || h.triggers,
              cleanDates: Array.from(new Set([...prev.cleanDates, ...h.cleanDates])).sort(),
              bestStreakDays: Math.max(prev.bestStreakDays, h.bestStreakDays),
            });
          }
        }
        return {
          habits: Array.from(map.values()),
          totalRepentanceSessions: Math.max(
            existingRepentance.totalRepentanceSessions,
            validated.data.repentance.totalRepentanceSessions
          ),
        };
      })()
    : existingRepentance;

  const existingManasik = loadManasikProgress();
  const mergedManasik: ManasikProgress = validated.data.manasik
    ? {
        umrahDoneSteps: Array.from(
          new Set([...existingManasik.umrahDoneSteps, ...validated.data.manasik.umrahDoneSteps])
        ),
        hajjDoneSteps: Array.from(
          new Set([...existingManasik.hajjDoneSteps, ...validated.data.manasik.hajjDoneSteps])
        ),
        tawafLap: Math.max(existingManasik.tawafLap, validated.data.manasik.tawafLap),
        saiLap: Math.max(existingManasik.saiLap, validated.data.manasik.saiLap),
        jamaratCounts:
          validated.data.manasik.jamaratCounts || existingManasik.jamaratCounts
            ? {
                sughra: Math.max(
                  existingManasik.jamaratCounts?.sughra ?? 0,
                  validated.data.manasik.jamaratCounts?.sughra ?? 0
                ),
                wusta: Math.max(
                  existingManasik.jamaratCounts?.wusta ?? 0,
                  validated.data.manasik.jamaratCounts?.wusta ?? 0
                ),
                kubra: Math.max(
                  existingManasik.jamaratCounts?.kubra ?? 0,
                  validated.data.manasik.jamaratCounts?.kubra ?? 0
                ),
              }
            : undefined,
        packingCheckedIds: Array.from(
          new Set([
            ...(existingManasik.packingCheckedIds ?? []),
            ...(validated.data.manasik.packingCheckedIds ?? []),
          ])
        ),
      }
    : existingManasik;

  const existingBeloved = loadBelovedDuas();
  const mergedBeloved: BelovedDuaPerson[] = validated.data.belovedDuas
    ? (() => {
        const map = new Map<string, BelovedDuaPerson>();
        for (const p of existingBeloved) map.set(p.id, p);
        for (const p of validated.data.belovedDuas) {
          const prev = map.get(p.id);
          if (!prev) {
            map.set(p.id, p);
          } else {
            map.set(p.id, {
              ...prev,
              needs: prev.needs?.length ? prev.needs : p.needs,
              situation: prev.situation ?? p.situation,
              sadaqahNote: prev.sadaqahNote || p.sadaqahNote,
              prayedDates: Array.from(new Set([...prev.prayedDates, ...p.prayedDates])).sort(),
            });
          }
        }
        return Array.from(map.values());
      })()
    : existingBeloved;

  const existingCustomAdhkar = loadCustomAdhkar();
  const mergedCustomAdhkar: DhikrItem[] = validated.data.customAdhkar
    ? (() => {
        const map = new Map<string, DhikrItem>();
        for (const it of existingCustomAdhkar) map.set(it.id, it);
        for (const it of validated.data.customAdhkar) map.set(it.id, it);
        return Array.from(map.values());
      })()
    : existingCustomAdhkar;

  const mergedFavAdhkar = Array.from(
    new Set([
      ...loadFavoriteDhikrIds(),
      ...(validated.data.favoriteDhikrIds ?? []),
    ])
  );
  const mergedReflectedNames = Array.from(
    new Set([
      ...loadReflectedNameNumbers(),
      ...(validated.data.reflectedNameNumbers ?? []),
    ])
  ).sort((a, b) => a - b);
  const mergedFavNames = Array.from(
    new Set([
      ...loadFavoriteNameNumbers(),
      ...(validated.data.favoriteNameNumbers ?? []),
    ])
  ).sort((a, b) => a - b);

  const existingDailyWird = loadDailyDuaWird();
  const mergedDailyDuaWird: DailyDuaWirdState = validated.data.dailyDuaWird
    ? {
        duaIds: Array.from(
          new Set([
            ...existingDailyWird.duaIds,
            ...validated.data.dailyDuaWird.duaIds,
          ])
        ),
        completedDate:
          validated.data.dailyDuaWird.completedDate ??
          existingDailyWird.completedDate,
        completedIds: Array.from(
          new Set([
            ...(existingDailyWird.completedIds ?? []),
            ...(validated.data.dailyDuaWird.completedIds ?? []),
          ])
        ),
      }
    : existingDailyWird;

  const existingIstikhara = loadIstikharaLog();
  const mergedIstikharaLog: IstikharaRecord[] = validated.data.istikharaLog
    ? (() => {
        const map = new Map<string, IstikharaRecord>();
        for (const r of [...validated.data.istikharaLog, ...existingIstikhara]) {
          if (!map.has(r.id)) map.set(r.id, r);
        }
        return Array.from(map.values()).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
      })()
    : existingIstikhara;

  const existingRuqyahProgram = loadRuqyahProgram();
  const mergedRuqyahProgram: RuqyahProgramTrackerState = validated.data.ruqyahProgram
    ? {
        activeProgramId: validated.data.ruqyahProgram.activeProgramId,
        durationDays: validated.data.ruqyahProgram.durationDays,
        completedDates: Array.from(
          new Set([
            ...existingRuqyahProgram.completedDates,
            ...validated.data.ruqyahProgram.completedDates,
          ])
        ).sort(),
      }
    : existingRuqyahProgram;

  const existingZakat = loadZakatState();
  const mergedZakatState: ZakatState = validated.data.zakatState
    ? (() => {
        const map = new Map<string, ZakatRecord>();
        for (const r of [...validated.data.zakatState.records, ...existingZakat.records]) {
          if (!map.has(r.id)) map.set(r.id, r);
        }
        return {
          hawlDate: validated.data.zakatState.hawlDate ?? existingZakat.hawlDate,
          hawlHijriNote:
            validated.data.zakatState.hawlHijriNote ?? existingZakat.hawlHijriNote,
          records: Array.from(map.values()).slice(0, 100),
        };
      })()
    : existingZakat;

  const existingCardsStudio = loadCardsStudioState();
  const mergedCardsStudio: CardsStudioState = validated.data.cardsStudio
    ? (() => {
        const map = new Map<string, CustomShareCard>();
        for (const c of [
          ...validated.data.cardsStudio.customCards,
          ...existingCardsStudio.customCards,
        ]) {
          if (!map.has(c.id)) map.set(c.id, c);
        }
        return {
          favoriteCardIds: Array.from(
            new Set([
              ...existingCardsStudio.favoriteCardIds,
              ...validated.data.cardsStudio.favoriteCardIds,
            ])
          ),
          customCards: Array.from(map.values()).slice(0, 60),
        };
      })()
    : existingCardsStudio;

  const finalPayload: WirdBackupPayload = {
    ...validated.data,
    logs: mergedLogs,
    duaJournal: mergedJournal,
    customDuas: mergedCustom,
    favoriteDuaIds: mergedFavorites,
    knowledgeProgress: mergedKnowledge,
    hifzProgress: mergedHifz,
    verseAnnotations: mergedAnnotations,
    tasbihItems: mergedTasbih,
    fastingTracker: mergedFasting,
    qadaPrayers: mergedQada,
    wasiyyah: mergedWasiyyah,
    customHabits: mergedHabits,
    seasonalPlanner: mergedSeasonal,
    repentance: mergedRepentance,
    manasik: mergedManasik,
    belovedDuas: mergedBeloved,
    customAdhkar: mergedCustomAdhkar,
    favoriteDhikrIds: mergedFavAdhkar,
    reflectedNameNumbers: mergedReflectedNames,
    favoriteNameNumbers: mergedFavNames,
    dailyDuaWird: mergedDailyDuaWird,
    istikharaLog: mergedIstikharaLog,
    ruqyahProgram: mergedRuqyahProgram,
    zakatState: mergedZakatState,
    cardsStudio: mergedCardsStudio,
  };

  saveLocalLogsMap(finalPayload.logs);
  saveLocalSettings(finalPayload.settings);
  saveDuaJournal(finalPayload.duaJournal);
  saveCustomDuas(finalPayload.customDuas);
  saveFavoriteDuaIds(finalPayload.favoriteDuaIds);
  saveReadingBookmarks(finalPayload.bookmarks);
  if (finalPayload.khatmah) {
    saveKhatmahProgress(finalPayload.khatmah);
  }
  saveKnowledgeProgress(mergedKnowledge);
  saveHifzProgress(mergedHifz);
  saveVerseAnnotations(mergedAnnotations);
  saveTasbihItems(mergedTasbih);
  saveFastingTracker(mergedFasting);
  saveQadaPrayers(mergedQada);
  saveWasiyyahState(mergedWasiyyah);
  saveCustomHabits(mergedHabits);
  saveSeasonalPlanner(mergedSeasonal);
  saveRepentanceState(mergedRepentance);
  saveManasikProgress(mergedManasik);
  saveBelovedDuas(mergedBeloved);
  saveCustomAdhkar(mergedCustomAdhkar);
  saveFavoriteDhikrIds(mergedFavAdhkar);
  saveReflectedNameNumbers(mergedReflectedNames);
  saveFavoriteNameNumbers(mergedFavNames);
  saveDailyDuaWird(mergedDailyDuaWird);
  saveIstikharaLog(mergedIstikharaLog);
  saveRuqyahProgram(mergedRuqyahProgram);
  saveZakatState(mergedZakatState);
  saveCardsStudioState(mergedCardsStudio);

  return { ok: true, data: finalPayload };
}
