export type ReciterId =
  | 'ar.husary'
  | 'ar.minshawi'
  | 'ar.alafasy'
  | 'ar.abdulbasit'
  | 'ea.yasser'
  | 'ea.qatami';

export type MushafViewMode = 'mushaf' | 'verses';
export type MushafPaperTheme = 'default' | 'cream' | 'night' | 'amoled';
export type BookmarkColor = 'gold' | 'emerald' | 'sky' | 'rose';
export type HifzStatus = 'none' | 'in_progress' | 'memorized';
export type TafsirEditionKey = 'muyassar' | 'jalalayn';
export type PlaybackSpeedRate = 0.75 | 0.85 | 1 | 1.25 | 1.5;
export type SleepTimerMode = 'off' | 'end_of_surah' | 10 | 15 | 30 | 60;
export type TasbihTone = 'wood' | 'soft' | 'silent';

export type TahlilPeriod = 'morning' | 'evening';

export type AppTheme = 'dark' | 'light' | 'system';
export type UiFontScale = 'normal' | 'comfortable' | 'large';
export type ReadingFontFamily = 'amiri' | 'scheherazade' | 'noto_naskh' | 'ibm_plex';
export type AutoDhikrIntervalMinutes = 0 | 5 | 10 | 15 | 30 | 60;
export type AutoDhikrCategory = 'all' | 'tasbih' | 'istighfar' | 'salawat' | 'dua';
export type ParadiseTreasureKey =
  | 'palm_tree'
  | 'treasure_hawqalah'
  | 'palace_ikhlas'
  | 'heavy_scales'
  | 'trees_baqiyat';

export type AppTab =
  | 'today'
  | 'quran'
  | 'library'
  | 'duas'
  | 'knowledge'
  | 'record'
  | 'ramadan';

export type QuranPassageKey =
  | 'ayat_kursi'
  | 'baqarah_last3'
  | 'falaq'
  | 'nas';

export type ExtendedPassageKey =
  | QuranPassageKey
  | 'ruqyah'
  | 'shifa_ayahs'
  | 'sakinah_ayahs'
  | 'mulk'
  | 'kahf'
  | `surah_${number}`;

export type AdhkarCategoryKey =
  | 'morning'
  | 'evening'
  | 'after_prayer'
  | 'sleep'
  | 'wakeup'
  | 'mosque_adhan'
  | 'home_travel'
  | 'distress_illness'
  | 'occasions_daily';

export type DuaCategoryKey =
  | 'rabbana'
  | 'jawami'
  | 'taysir'
  | 'karb'
  | 'shifa'
  | 'rizq'
  | 'hifz'
  | 'quranic'
  | 'prophets'
  | 'family'
  | 'knowledge_work'
  | 'travel_oppressed'
  | 'dead_akhira'
  | 'custom';

export type DuaJournalCategory =
  | 'general'
  | 'rizq'
  | 'shifa'
  | 'family'
  | 'knowledge_work'
  | 'tawbah'
  | 'goal';

export type BelovedSituationKey =
  | 'general'
  | 'sick'
  | 'traveler'
  | 'student'
  | 'marriage'
  | 'distressed'
  | 'deceased';

export type IstikharaOutcome = 'pending' | 'ease' | 'turned_away';

export interface IstikharaRecord {
  id: string;
  matter: string;
  date: string; // Cairo YYYY-MM-DD
  hijriDate: string;
  outcome: IstikharaOutcome;
  note?: string;
  createdAt: string;
}

export interface DailyDuaWirdState {
  duaIds: string[];
  completedDate?: string; // Cairo YYYY-MM-DD
  completedIds?: string[];
}

export type RuqyahProgramId =
  | 'daily_shield'
  | 'envy_eye'
  | 'anxiety_waswas'
  | 'illness_pain'
  | 'sleep_insomnia';

export interface RuqyahProgramTrackerState {
  activeProgramId: RuqyahProgramId;
  durationDays: 7 | 21;
  completedDates: string[]; // Cairo YYYY-MM-DD
}

export type AllahNameThemeKey =
  | 'mercy'
  | 'rizq'
  | 'protection'
  | 'shifa'
  | 'guidance'
  | 'strength';

export type IstighfarFormulaId =
  | 'kabir'
  | 'short'
  | 'nabawi'
  | 'salawat'
  | 'baqiyat'
  | 'hawqalah'
  | 'tasbih_azim';

export type FardPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type SunnahPrayerKey = 'rawatib' | 'duha' | 'witr' | 'qiyam';

export type FridaySunnahKey =
  | 'ghusl'
  | 'kahf'
  | 'salawat'
  | 'early_mosque'
  | 'dua_hour'
  | 'perfume_siwak'
  | 'best_clothes'
  | 'walk_listen';

export type RawatibKey =
  | 'fajr_before_2'
  | 'dhuhr_before_4'
  | 'dhuhr_after_2'
  | 'maghrib_after_2'
  | 'isha_after_2';

export type BirrKinKey =
  | 'parents_call'
  | 'parents_dua'
  | 'silat_rahim'
  | 'kindness_family'
  | 'smile_help';

export type MuhasabahKey =
  | 'prayers_on_time'
  | 'tongue_gaze'
  | 'parents_kin'
  | 'secret_deed'
  | 'repentance'
  | 'forgive_heart';

export type SadaqahKey =
  | 'money'
  | 'kind_word'
  | 'help_someone'
  | 'feed_water'
  | 'dua_unseen';

export type KnowledgeTrackKey =
  | 'aqeedah'
  | 'fiqh'
  | 'quran_tajweed'
  | 'usul_keys'
  | 'muamalat'
  | 'contemporary'
  | 'tazkiyah'
  | 'family'
  | 'nawawi'
  | 'seerah';

export type QACategoryKey =
  | 'aqeedah'
  | 'ibadat'
  | 'quran_usul'
  | 'muamalat'
  | 'contemporary'
  | 'akhlaq'
  | 'shubuhat';

export interface KnowledgeLesson {
  id: string;
  track: KnowledgeTrackKey;
  order: number;
  title: string;
  subtitle: string;
  summary: string;
  evidence: string;
  evidenceSource: string;
  keyPoints: string[];
  practicalLife: string;
  howToReply: string;
}

export interface IslamicQAItem {
  id: string;
  category: QACategoryKey;
  question: string;
  shortAnswer: string;
  detailedAnswer: string;
  evidence: string;
  wiseReplyTip: string;
}

export interface KnowledgeQuizQuestion {
  id: string;
  track: KnowledgeTrackKey;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  evidence: string;
}

export interface KnowledgeProgress {
  completedLessonIds: string[];
  bookmarkedQaIds: string[];
  studiedHadithIds?: number[];
  readStoryIds?: string[];
  readGemsIds?: string[];
  readAdabIds?: string[];
  practicedSunnahIds?: string[];
  practicedVirtueIds?: string[];
  beginnerQuranStageIds?: string[];
  lessonNotes?: Record<string, string>;
  bestQuizScorePct: number;
  totalQuizzesTaken: number;
  lastStudiedAt: string;
}

export type CustomHabitCategory = 'ibadah' | 'akhlaq' | 'ilm' | 'discipline';

export interface CustomDailyHabit {
  id: string;
  title: string;
  category: CustomHabitCategory;
  note?: string;
}

export interface RamadanDayEntry {
  fasting?: boolean;
  taraweeh?: boolean;
  juz?: boolean;
  sadaqah?: boolean;
  dua?: boolean;
}

export interface SeasonalPlannerState {
  ramadanDays: Record<number, RamadanDayEntry>; // 1..30
  dhulHijjahDays: Record<number, boolean>; // 1..10
}

export interface RepentanceHabit {
  id: string;
  title: string;
  alternativeAction: string;
  triggers?: string;
  startedAt: string; // Cairo YYYY-MM-DD
  lastSlipDate?: string | null;
  cleanDates: string[];
  bestStreakDays: number;
  slipCount: number;
  createdAt: string;
}

export interface RepentanceState {
  habits: RepentanceHabit[];
  totalRepentanceSessions: number;
}

export interface ManasikJamaratCounts {
  sughra: number; // 0..7
  wusta: number; // 0..7
  kubra: number; // 0..7
}

export interface ManasikProgress {
  umrahDoneSteps: string[];
  hajjDoneSteps: string[];
  tawafLap: number; // 0..7
  saiLap: number; // 0..7
  jamaratCounts?: ManasikJamaratCounts;
  packingCheckedIds?: string[];
}

export type MuslimToolsSectionKey =
  | 'heart_daily'
  | 'friday_seasons'
  | 'manasik'
  | 'repentance_privacy'
  | 'finance_qibla'
  | 'cards_studio';

export type KnowledgeSectionKey =
  | 'lessons'
  | 'encyclopedia'
  | 'seerah_sunnah'
  | 'nawawi'
  | 'gems'
  | 'adab'
  | 'stories'
  | 'worship'
  | 'qa'
  | 'quiz';

export type BelovedDuaRelation =
  | 'parents'
  | 'family'
  | 'friend'
  | 'deceased'
  | 'other';

export interface BelovedDuaPerson {
  id: string;
  name: string;
  relation: BelovedDuaRelation;
  customDua: string;
  needs?: string[];
  situation?: BelovedSituationKey;
  sadaqahNote?: string;
  prayedDates: string[]; // Cairo YYYY-MM-DD
  createdAt: string;
}

export type ShareCardCategoryKey =
  | 'ayah'
  | 'hadith'
  | 'dua'
  | 'dhikr'
  | 'friday'
  | 'hope';

export type ShareCardThemeId =
  | 'emerald_royal'
  | 'ivory_manuscript'
  | 'midnight_sahar'
  | 'rawdah_green'
  | 'fajr_sand';

export type ShareCardAspect = 'square' | 'story';

export interface DailyReflectionCardItem {
  id: string;
  kind: 'ayah' | 'hadith';
  category?: ShareCardCategoryKey;
  text: string;
  source: string;
  reflection: string;
}

export interface CustomShareCard {
  id: string;
  kicker?: string;
  title?: string;
  text: string;
  source: string;
  reflection?: string;
  signature?: string;
  themeId: ShareCardThemeId;
  aspect: ShareCardAspect;
  createdAt: string;
}

export interface CardsStudioState {
  favoriteCardIds: string[];
  customCards: CustomShareCard[];
}

export type ZakatNisabStandard = 'gold' | 'silver';

export interface ZakatRecord {
  id: string;
  date: string; // Cairo YYYY-MM-DD
  hijriDate: string;
  kind: 'mal' | 'fitr';
  amount: number;
  currencyLabel: string;
  note?: string;
  createdAt: string;
}

export interface ZakatState {
  hawlDate?: string; // Next Hawl reminder date YYYY-MM-DD
  hawlHijriNote?: string;
  records: ZakatRecord[];
}

export interface KhatmahProgress {
  currentPage: number; // 1..604
  dailyGoalPages: number; // e.g., 4, 10, 20
  targetDays?: number; // e.g., 15, 30, 45, 60
  prayerWirdDate?: string; // Cairo YYYY-MM-DD for daily 5-prayer khatmah checkmarks
  prayerWirdDone?: Partial<Record<FardPrayerKey, boolean>>;
  completedKhatmahs: number;
  lastUpdatedAt: string;
}

export interface SurahHifzRecord {
  status: HifzStatus;
  memorizedAyahs?: number;
  lastReviewedAt?: string; // Cairo YYYY-MM-DD
}

export type HifzProgressMap = Record<number, SurahHifzRecord>;

export interface VerseAnnotation {
  id: string; // `${surahNumber}:${ayahNumber}`
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  versePreview: string;
  color?: BookmarkColor;
  note?: string;
  updatedAt: string;
}

export interface JuzMeta {
  juz: number;
  nameAr: string;
  startSurah: number;
  startAyah: number;
  startPage: number;
  openingPhrase: string;
}

export interface SurahMaqasid {
  theme: string;
  virtue: string;
  reflection: string;
}

export interface DailyWirdLog {
  wird_date: string; // Cairo date YYYY-MM-DD
  morning_tahlil_count: number; // 0..100
  evening_tahlil_count: number; // 0..100
  ayat_kursi_done: boolean;
  baqarah_last3_done: boolean;
  falaq_done: boolean;
  nas_done: boolean;
  istighfar_count: number;
  daily_dua_note: string | null;
  adhkar_counts?: Record<string, number>;
  prayers_done?: Partial<Record<FardPrayerKey, boolean>>;
  sunnah_done?: Partial<Record<SunnahPrayerKey, boolean>>;
  rawatib_done?: Partial<Record<RawatibKey, boolean>>;
  friday_sunnah_done?: Partial<Record<FridaySunnahKey, boolean>>;
  muhasabah_done?: Partial<Record<MuhasabahKey, boolean>>;
  muhasabah_note?: string | null;
  sadaqah_done?: Partial<Record<SadaqahKey, boolean>>;
  birr_done?: Partial<Record<BirrKinKey, boolean>>;
  salawat_count?: number;
  salawat_goal?: number;
  daily_intention_id?: string | null;
  khalwah_minutes?: number;
  custom_habits_done?: Record<string, boolean>;
  ruqyah_done?: boolean;
  mulk_done?: boolean;
  kahf_done?: boolean;
  paradise_treasures?: Partial<Record<ParadiseTreasureKey, number>>;
  revived_sunnah_done?: string[];
  updated_at: string; // ISO timestamptz
}

export type PrayerCalculationMethod = 'egypt' | 'umm_al_qura' | 'mwl' | 'gulf';

export interface PrayerLocationConfig {
  id: string;
  nameAr: string;
  lat: number;
  lng: number;
  timeZone: string;
  method: PrayerCalculationMethod;
  isCustomGps?: boolean;
}

export interface TasbihItem {
  id: string;
  title: string;
  text: string;
  virtue?: string;
  target: number;
  count: number;
  totalAllTime: number;
  roundsCompleted?: number;
  unlimited?: boolean;
  isCustom?: boolean;
}

export type FastingKind =
  | 'monday_thursday'
  | 'white_days'
  | 'ramadan_qada'
  | 'shawwal'
  | 'arafah_ashura'
  | 'voluntary';

export interface FastingTrackerState {
  fastedDates: Record<string, FastingKind>;
  ramadanQadaTotal: number;
  ramadanQadaCompleted: number;
  shawwalCompleted: number;
}

export interface QadaPrayersState {
  remaining: Record<FardPrayerKey, number>;
  completedTotal: number;
  dailyPacePerFard: number;
}

export type WasiyyahItemKind =
  | 'debt_owed_by_me'
  | 'debt_owed_to_me'
  | 'trust_amanah'
  | 'sadaqah_jariyah';

export interface WasiyyahItem {
  id: string;
  kind: WasiyyahItemKind;
  personName: string;
  amountOrDetail: string;
  notes?: string;
  settled: boolean;
  createdAt: string;
}

export interface WasiyyahState {
  personalMessage: string;
  executorName?: string;
  executorPhone?: string;
  digitalNotes?: string;
  items: WasiyyahItem[];
  updatedAt: string;
}

export interface UserSettings {
  preferred_reciter: ReciterId;
  repeat_pause_multiplier: number; // 1.0, 1.2, 1.5
  istighfar_daily_goal: number; // default 500
  morning_reminder_time: string; // HH:mm default '06:30'
  evening_reminder_time: string; // HH:mm default '15:45'
  mulk_reminder_time: string; // HH:mm default '21:30'
  custom_reminder_enabled?: boolean; // Wing 8 — التذكير الخاص باسم المستخدم
  custom_reminder_time?: string; // HH:mm default '12:30'
  custom_reminder_label?: string; // ≤ 40 chars
  istighfar_nudge_enabled: boolean;
  local_reminders_enabled: boolean;
  haptics_enabled: boolean;
  sound_enabled: boolean;
  theme: AppTheme;
  quran_font_size: number; // 18..36 default 24
  mushaf_view_mode?: MushafViewMode;
  mushaf_paper_theme?: MushafPaperTheme;
  display_name?: string;
  prayer_location?: PrayerLocationConfig;
  prayer_alert_enabled?: boolean;
  keep_screen_awake?: boolean;
  privacy_pin_hash?: string | null;
  ui_font_scale?: UiFontScale;
  prayer_time_offset_minutes?: number; // -15..+15
  lock_dua_journal?: boolean;
  today_compact_mode?: boolean;
  tasbih_tone?: TasbihTone;
  reading_font_family?: ReadingFontFamily;
  auto_dhikr_interval_min?: AutoDhikrIntervalMinutes;
  auto_dhikr_category?: AutoDhikrCategory;
}

export interface QuranVerse {
  surahNumber: number;
  surahName?: string;
  numberInSurah: number;
  globalNumber: number;
  text: string;
  audioUrl: string;
}

export interface QuranPassage {
  key: ExtendedPassageKey;
  title: string;
  subtitle: string;
  showBasmalah: boolean;
  verses: QuranVerse[];
  doneField?:
    | 'ayat_kursi_done'
    | 'baqarah_last3_done'
    | 'falaq_done'
    | 'nas_done'
    | 'ruqyah_done'
    | 'mulk_done'
    | 'kahf_done';
  reciter: ReciterId;
}

export interface SurahMeta {
  number: number;
  name: string;
  revelationType: 'مكية' | 'مدنية';
  ayahCount: number;
  startPage: number;
  juz: number;
}

export interface NameOfAllah {
  number: number;
  name: string;
  meaning: string;
}

export interface DhikrItem {
  id: string;
  category: AdhkarCategoryKey;
  title?: string;
  text: string;
  count: number;
  virtue?: string;
  source?: string;
  isCustom?: boolean;
}

export interface DuaItem {
  id: string;
  category: DuaCategoryKey;
  title: string;
  text: string;
  source?: string;
  isCustom?: boolean;
}

export interface DuaJournalEntry {
  id: string;
  date: string; // Cairo YYYY-MM-DD
  hijriDate: string;
  gregorianDate: string;
  text: string;
  category?: DuaJournalCategory;
  pinned?: boolean;
  persistedDates?: string[]; // Cairo YYYY-MM-DD dates when user persisted in this Dua
  answered?: boolean;
  answeredDate?: string;
  gratitudeNote?: string;
  createdAt: string;
}

export interface ReadingBookmarks {
  ruqyah?: number;
  mulk?: number;
  kahf?: number;
  mushaf?: {
    surahNumber: number;
    verseIndex: number;
  };
}

export interface WirdBackupPayload {
  version: 2;
  app: 'wird-ali';
  exportedAt: string;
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
}

export interface LifetimeTotals {
  total_tahlil: number;
  total_istighfar: number;
  total_adhkar: number;
  total_prayers_logged: number;
  total_sadaqah_days: number;
  total_salawat: number;
  total_rawatib_rakahs: number;
  total_khalwah_minutes: number;
  completed_days: number;
  longest_streak: number;
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  dayNumber: number;
  weekdayShort: string;
  status: 'complete' | 'partial' | 'missed';
  percentage: number;
  isToday: boolean;
  tahlilTotal: number;
  istighfarCount: number;
}

export interface ReciterOption {
  id: ReciterId;
  name: string;
  note: string;
}

export interface IstighfarFormula {
  id: IstighfarFormulaId;
  label: string;
  text: string;
  group?: 'istighfar' | 'tasbih';
}

export type PrayerNameKey =
  | 'fajr'
  | 'sunrise'
  | 'dhuhr'
  | 'asr'
  | 'maghrib'
  | 'isha';

export interface PrayerTimeEntry {
  key: PrayerNameKey;
  nameAr: string;
  minutesFromMidnight: number;
  formatted24: string;
  formatted12Ar: string;
}

export interface CairoPrayerSchedule {
  cairoDate: string;
  prayers: PrayerTimeEntry[];
}

export type FocusModeTarget =
  | { kind: 'tahlil' }
  | { kind: 'istighfar' }
  | { kind: 'passage'; passage: QuranPassage };
