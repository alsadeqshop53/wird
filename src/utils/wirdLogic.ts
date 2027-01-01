import type {
  AdhkarCategoryKey,
  AppTheme,
  BelovedDuaPerson,
  BelovedDuaRelation,
  BelovedSituationKey,
  BookmarkColor,
  CardsStudioState,
  CustomDailyHabit,
  CustomHabitCategory,
  CustomShareCard,
  DailyDuaWirdState,
  DailyWirdLog,
  DhikrItem,
  DuaItem,
  DuaJournalCategory,
  DuaJournalEntry,
  FastingKind,
  FastingTrackerState,
  HeatmapDay,
  HifzProgressMap,
  HifzStatus,
  IstikharaOutcome,
  IstikharaRecord,
  ManasikProgress,
  PrayerCalculationMethod,
  PrayerLocationConfig,
  QadaPrayersState,
  QuranPassageKey,
  RamadanDayEntry,
  ReadingBookmarks,
  ReadingFontFamily,
  RepentanceHabit,
  RepentanceState,
  RuqyahProgramId,
  RuqyahProgramTrackerState,
  SeasonalPlannerState,
  ShareCardAspect,
  ShareCardThemeId,
  TahlilPeriod,
  TasbihItem,
  TasbihTone,
  UiFontScale,
  UserSettings,
  VerseAnnotation,
  WasiyyahItem,
  WasiyyahItemKind,
  WasiyyahState,
  WirdBackupPayload,
  ZakatNisabStandard,
  ZakatRecord,
  ZakatState,
} from '../types/wird';
import { DEVICE_TIMEZONE } from './deviceTimezone';

/**
 * المنطقة الزمنية المرجعية لكل حسابات الأوقات والتواريخ.
 * كانت ثابتة على القاهرة؛ أصبحت المنطقة الزمنية الحقيقية للجهاز —
 * فاليوم الهجري والفجر والإذان يتبعان ساعات المستخدم أينما كان.
 * (الاسم التاريخي CAIRO_TIMEZONE بقي للتوافق مع كل مواضع الاستدعاء.)
 */
export const CAIRO_TIMEZONE = DEVICE_TIMEZONE;

export const DEFAULT_SETTINGS: UserSettings = {
  preferred_reciter: 'ar.husary',
  repeat_pause_multiplier: 1.2,
  istighfar_daily_goal: 500,
  morning_reminder_time: '06:30',
  evening_reminder_time: '15:45',
  mulk_reminder_time: '21:30',
  custom_reminder_enabled: false,
  custom_reminder_time: '12:30',
  custom_reminder_label: 'وردك الخاص',
  istighfar_nudge_enabled: true,
  local_reminders_enabled: true,
  haptics_enabled: true,
  sound_enabled: false,
  theme: 'dark',
  quran_font_size: 24,
  mushaf_view_mode: 'mushaf',
  mushaf_paper_theme: 'default',
  display_name: '',
  prayer_location: {
    id: 'cairo',
    nameAr: 'القاهرة، مصر',
    lat: 30.0444,
    lng: 31.2357,
    timeZone: 'Africa/Cairo',
    method: 'egypt',
  },
  prayer_alert_enabled: false,
  keep_screen_awake: true,
  privacy_pin_hash: null,
  ui_font_scale: 'normal',
  prayer_time_offset_minutes: 0,
  lock_dua_journal: false,
  today_compact_mode: false,
  reading_font_family: 'amiri',
  auto_dhikr_interval_min: 15,
  auto_dhikr_category: 'all',
};

export type ResolvedTheme = 'dark' | 'light';

/**
 * يفصل اختيار المستخدم عن التفضيل الفعلي للواجهة:
 * «متابعة النظام» تُحسم بنتيجة matchMedia الحية، والاختيار الصريح يبقى ثابتًا.
 */
export function resolveThemePreference(
  theme: AppTheme,
  systemPrefersDark: boolean
): ResolvedTheme {
  if (theme === 'system') return systemPrefersDark ? 'dark' : 'light';
  return theme === 'light' ? 'light' : 'dark';
}

export function createEmptyDailyLog(wirdDate: string): DailyWirdLog {
  return {
    wird_date: wirdDate,
    morning_tahlil_count: 0,
    evening_tahlil_count: 0,
    ayat_kursi_done: false,
    baqarah_last3_done: false,
    falaq_done: false,
    nas_done: false,
    istighfar_count: 0,
    daily_dua_note: null,
    adhkar_counts: {},
    prayers_done: {},
    sunnah_done: {},
    rawatib_done: {},
    friday_sunnah_done: {},
    muhasabah_done: {},
    muhasabah_note: null,
    sadaqah_done: {},
    birr_done: {},
    salawat_count: 0,
    salawat_goal: 100,
    daily_intention_id: null,
    khalwah_minutes: 0,
    custom_habits_done: {},
    ruqyah_done: false,
    mulk_done: false,
    kahf_done: false,
    paradise_treasures: {},
    revived_sunnah_done: [],
    updated_at: new Date().toISOString(),
  };
}

/**
 * Returns Cairo date string formatted as YYYY-MM-DD (using Latin digits).
 */
export function getCairoDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: CAIRO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Returns true if the given moment is Friday in Africa/Cairo timezone.
 */
export function isCairoFriday(date: Date = new Date()): boolean {
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: CAIRO_TIMEZONE,
    weekday: 'short',
  }).format(date);
  return weekday === 'Fri';
}

/**
 * Returns Cairo hour (0-23) and minute (0-59).
 */
export function getCairoTimeParts(
  date: Date = new Date(),
  /** المنطقة الزمنية الحقيقية للجهاز افتراضيًا؛ الاختبارات تثبّت القاهرة صراحة */
  timeZone: string = CAIRO_TIMEZONE
): {
  hour: number;
  minute: number;
  hhmm: string;
} {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const hour = Number.parseInt(hourStr, 10) % 24;
  const minute = Number.parseInt(minuteStr, 10) % 60;

  return {
    hour,
    minute,
    hhmm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

/**
 * Smart Auto-Switch (Cairo Time):
 * Morning: 03:00 to 14:59
 * Evening (آخر النهار): 15:00 to 02:59
 */
export function getDefaultTahlilPeriod(
  date: Date = new Date(),
  timeZone: string = CAIRO_TIMEZONE
): TahlilPeriod {
  const { hour } = getCairoTimeParts(date, timeZone);
  return hour >= 3 && hour < 15 ? 'morning' : 'evening';
}

/**
 * Smart Cairo-time default for Adhkar category:
 * 03:00-14:59 -> morning, 15:00-20:59 -> evening, 21:00-02:59 -> sleep
 */
export function getDefaultAdhkarCategory(
  date: Date = new Date(),
  timeZone: string = CAIRO_TIMEZONE
): AdhkarCategoryKey {
  const { hour } = getCairoTimeParts(date, timeZone);
  if (hour >= 3 && hour < 15) return 'morning';
  if (hour >= 15 && hour < 21) return 'evening';
  return 'sleep';
}

/**
 * Returns formatted Arabic Hijri & Gregorian dates in Cairo timezone.
 */
export function getCairoFormattedDates(date: Date = new Date()): {
  hijri: string;
  gregorian: string;
  weekday: string;
} {
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      timeZone: CAIRO_TIMEZONE,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {
      timeZone: CAIRO_TIMEZONE,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  const gregorian = new Intl.DateTimeFormat('ar-EG', {
    timeZone: CAIRO_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const weekday = new Intl.DateTimeFormat('ar-EG', {
    timeZone: CAIRO_TIMEZONE,
    weekday: 'long',
  }).format(date);

  return { hijri, gregorian, weekday };
}

export interface DailyCompletionStats {
  completedCount: number;
  totalCount: number;
  percentage: number;
  isFullyComplete: boolean;
  hasAnyProgress: boolean;
  milestones: {
    morningTahlil: boolean;
    eveningTahlil: boolean;
    ayatKursi: boolean;
    baqarahLast3: boolean;
    falaq: boolean;
    nas: boolean;
  };
}

/**
 * Computes completion across the 6 core daily milestones:
 * Morning 100, Evening 100, Ayat al-Kursi, Last 3 of Al-Baqarah, Al-Falaq, An-Nas.
 */
export function getDailyCompletionStats(log: DailyWirdLog): DailyCompletionStats {
  const milestones = {
    morningTahlil: log.morning_tahlil_count >= 100,
    eveningTahlil: log.evening_tahlil_count >= 100,
    ayatKursi: Boolean(log.ayat_kursi_done),
    baqarahLast3: Boolean(log.baqarah_last3_done),
    falaq: Boolean(log.falaq_done),
    nas: Boolean(log.nas_done),
  };

  const completedCount = Object.values(milestones).filter(Boolean).length;
  const totalCount = 6;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const hasAnyProgress =
    completedCount > 0 ||
    log.morning_tahlil_count > 0 ||
    log.evening_tahlil_count > 0 ||
    log.istighfar_count > 0 ||
    Boolean(log.mulk_done || log.kahf_done || log.ruqyah_done);

  return {
    completedCount,
    totalCount,
    percentage,
    isFullyComplete: completedCount === totalCount,
    hasAnyProgress,
    milestones,
  };
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function calculateCurrentStreak(
  logsByDate: Record<string, DailyWirdLog>,
  todayCairo: string
): number {
  const todayLog = logsByDate[todayCairo];
  const todayComplete = todayLog
    ? getDailyCompletionStats(todayLog).isFullyComplete
    : false;

  let cursor = todayComplete ? todayCairo : shiftDateString(todayCairo, -1);
  let streak = 0;

  for (let i = 0; i < 3650; i += 1) {
    const entry = logsByDate[cursor];
    if (!entry || !getDailyCompletionStats(entry).isFullyComplete) {
      break;
    }
    streak += 1;
    cursor = shiftDateString(cursor, -1);
  }

  return streak;
}

/**
 * Computes the longest consecutive streak of 100%-complete days across all stored logs.
 */
export function calculateLongestStreak(
  logsByDate: Record<string, DailyWirdLog>
): number {
  const completeDates = Object.values(logsByDate)
    .filter((entry) => getDailyCompletionStats(entry).isFullyComplete)
    .map((entry) => entry.wird_date)
    .sort();

  if (completeDates.length === 0) return 0;

  let longest = 1;
  let current = 1;
  for (let i = 1; i < completeDates.length; i += 1) {
    if (shiftDateString(completeDates[i - 1], 1) === completeDates[i]) {
      current += 1;
      if (current > longest) longest = current;
    } else if (completeDates[i] !== completeDates[i - 1]) {
      current = 1;
    }
  }
  return longest;
}

export function buildLast30DaysHeatmap(
  logsByDate: Record<string, DailyWirdLog>,
  todayCairo: string,
  daysCount = 30
): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const weekdayFormatter = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'short',
    timeZone: 'UTC',
  });

  const safeDays = Math.max(7, Math.min(365, Math.floor(daysCount) || 30));
  for (let offset = -(safeDays - 1); offset <= 0; offset += 1) {
    const dateStr = shiftDateString(todayCairo, offset);
    const [y, m, d] = dateStr.split('-').map(Number);
    const utcDate = new Date(Date.UTC(y, m - 1, d));
    const entry = logsByDate[dateStr];
    const stats = entry ? getDailyCompletionStats(entry) : null;

    let status: HeatmapDay['status'] = 'missed';
    if (stats) {
      if (stats.isFullyComplete) {
        status = 'complete';
      } else if (stats.hasAnyProgress) {
        status = 'partial';
      }
    }

    days.push({
      date: dateStr,
      dayNumber: d,
      weekdayShort: weekdayFormatter.format(utcDate),
      status,
      percentage: stats ? stats.percentage : 0,
      isToday: dateStr === todayCairo,
      tahlilTotal: entry
        ? entry.morning_tahlil_count + entry.evening_tahlil_count
        : 0,
      istighfarCount: entry ? entry.istighfar_count : 0,
    });
  }

  return days;
}

export function reconcileWirdLog(
  local: DailyWirdLog | null,
  remote: DailyWirdLog | null,
  fallbackDate: string
): DailyWirdLog {
  if (!local && !remote) return createEmptyDailyLog(fallbackDate);
  if (local && !remote) return local;
  if (!local && remote) return remote;

  const l = local as DailyWirdLog;
  const r = remote as DailyWirdLog;

  if (l.wird_date !== r.wird_date) {
    return l.wird_date > r.wird_date ? l : r;
  }

  const localTime = Date.parse(l.updated_at) || 0;
  const remoteTime = Date.parse(r.updated_at) || 0;
  const newestIsLocal = localTime >= remoteTime;

  const mergedAdhkar: Record<string, number> = { ...(r.adhkar_counts ?? {}) };
  for (const [k, v] of Object.entries(l.adhkar_counts ?? {})) {
    mergedAdhkar[k] = Math.max(mergedAdhkar[k] ?? 0, v);
  }

  const mergeBoolRecord = <K extends string>(
    a?: Partial<Record<K, boolean>>,
    b?: Partial<Record<K, boolean>>
  ): Partial<Record<K, boolean>> => {
    const out: Partial<Record<K, boolean>> = { ...(b ?? {}) };
    for (const [k, v] of Object.entries(a ?? {}) as Array<[K, boolean | undefined]>) {
      if (v || out[k]) out[k] = true;
    }
    return out;
  };

  return {
    wird_date: l.wird_date,
    morning_tahlil_count: Math.min(
      100,
      Math.max(l.morning_tahlil_count, r.morning_tahlil_count)
    ),
    evening_tahlil_count: Math.min(
      100,
      Math.max(l.evening_tahlil_count, r.evening_tahlil_count)
    ),
    ayat_kursi_done: Boolean(l.ayat_kursi_done || r.ayat_kursi_done),
    baqarah_last3_done: Boolean(l.baqarah_last3_done || r.baqarah_last3_done),
    falaq_done: Boolean(l.falaq_done || r.falaq_done),
    nas_done: Boolean(l.nas_done || r.nas_done),
    istighfar_count: Math.max(l.istighfar_count, r.istighfar_count),
    daily_dua_note: newestIsLocal
      ? (l.daily_dua_note ?? r.daily_dua_note)
      : (r.daily_dua_note ?? l.daily_dua_note),
    adhkar_counts: mergedAdhkar,
    prayers_done: mergeBoolRecord(l.prayers_done, r.prayers_done),
    sunnah_done: mergeBoolRecord(l.sunnah_done, r.sunnah_done),
    rawatib_done: mergeBoolRecord(l.rawatib_done, r.rawatib_done),
    friday_sunnah_done: mergeBoolRecord(l.friday_sunnah_done, r.friday_sunnah_done),
    muhasabah_done: mergeBoolRecord(l.muhasabah_done, r.muhasabah_done),
    muhasabah_note: newestIsLocal
      ? (l.muhasabah_note ?? r.muhasabah_note ?? null)
      : (r.muhasabah_note ?? l.muhasabah_note ?? null),
    sadaqah_done: mergeBoolRecord(l.sadaqah_done, r.sadaqah_done),
    birr_done: mergeBoolRecord(l.birr_done, r.birr_done),
    salawat_count: Math.max(l.salawat_count || 0, r.salawat_count || 0),
    salawat_goal: newestIsLocal
      ? (l.salawat_goal ?? r.salawat_goal ?? 100)
      : (r.salawat_goal ?? l.salawat_goal ?? 100),
    daily_intention_id: newestIsLocal
      ? (l.daily_intention_id ?? r.daily_intention_id ?? null)
      : (r.daily_intention_id ?? l.daily_intention_id ?? null),
    khalwah_minutes: Math.max(l.khalwah_minutes || 0, r.khalwah_minutes || 0),
    custom_habits_done: mergeBoolRecord(l.custom_habits_done, r.custom_habits_done) as Record<
      string,
      boolean
    >,
    ruqyah_done: Boolean(l.ruqyah_done || r.ruqyah_done),
    mulk_done: Boolean(l.mulk_done || r.mulk_done),
    kahf_done: Boolean(l.kahf_done || r.kahf_done),
    paradise_treasures: (() => {
      const merged: NonNullable<DailyWirdLog['paradise_treasures']> = {
        ...(r.paradise_treasures ?? {}),
      };
      for (const [k, v] of Object.entries(l.paradise_treasures ?? {}) as Array<
        [keyof NonNullable<DailyWirdLog['paradise_treasures']>, number | undefined]
      >) {
        if (typeof v === 'number') {
          merged[k] = Math.max(merged[k] ?? 0, v);
        }
      }
      return merged;
    })(),
    revived_sunnah_done: Array.from(
      new Set([...(l.revived_sunnah_done ?? []), ...(r.revived_sunnah_done ?? [])])
    ),
    updated_at: newestIsLocal ? l.updated_at : r.updated_at,
  };
}

export function stripLeadingBasmalah(verseText: string): string {
  const trimmed = verseText.trim();
  const patterns = [
    /^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/u,
    /^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/u,
    /^بِسْمِ\s+اللَّهِ\s+الرَّحْمَنِ\s+الرَّحِيمِ\s*/u,
    /^بسم\s+الله\s+الرحمن\s+الرحيم\s*/u,
  ];
  for (const regex of patterns) {
    if (regex.test(trimmed)) {
      const cleaned = trimmed.replace(regex, '').trim();
      if (cleaned.length > 0) return cleaned;
    }
  }
  return trimmed;
}

export function computeRepeatDurationSeconds(
  audioDurationSeconds: number,
  multiplier: number,
  fallbackText?: string
): number {
  const safeMult = Number.isFinite(multiplier)
    ? Math.min(2.5, Math.max(0.8, multiplier))
    : 1.2;

  if (Number.isFinite(audioDurationSeconds) && audioDurationSeconds > 0.5) {
    return Number((audioDurationSeconds * safeMult).toFixed(2));
  }

  const words = fallbackText ? fallbackText.trim().split(/\s+/).length : 6;
  const estimated = Math.max(3, Math.min(40, words * 0.75));
  return Number((estimated * safeMult).toFixed(2));
}

export function parseHHMMToMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
}

export function isWithinReminderWindow(
  currentHHMM: string,
  targetHHMM: string,
  windowMinutes = 15
): boolean {
  const current = parseHHMMToMinutes(currentHHMM);
  const target = parseHHMMToMinutes(targetHHMM);
  if (current === null || target === null) return false;
  const diff = (current - target + 1440) % 1440;
  return diff >= 0 && diff < windowMinutes;
}

export interface LocalReminderNotification {
  kind: 'morning' | 'evening' | 'istighfar' | 'mulk' | 'kahf' | 'custom';
  title: string;
  body: string;
  tag: string;
  targetTab: 'today' | 'library' | 'duas';
}

/**
 * Evaluates local smart reminders for Cairo HH:mm time, automatically skipping
 * reminders for Wird items already completed today.
 */
export function evaluateLocalReminders(
  currentCairoHHMM: string,
  settings: Pick<
    UserSettings,
    | 'morning_reminder_time'
    | 'evening_reminder_time'
    | 'mulk_reminder_time'
    | 'istighfar_nudge_enabled'
    | 'local_reminders_enabled'
    | 'custom_reminder_enabled'
    | 'custom_reminder_time'
    | 'custom_reminder_label'
  >,
  todayLog: DailyWirdLog | null,
  options: { isFriday?: boolean; windowMinutes?: number } = {}
): LocalReminderNotification[] {
  if (!settings.local_reminders_enabled) return [];

  const windowMinutes = options.windowMinutes ?? 15;
  const notifications: LocalReminderNotification[] = [];

  const morningCount = todayLog?.morning_tahlil_count ?? 0;
  const eveningCount = todayLog?.evening_tahlil_count ?? 0;
  const quranAllDone = Boolean(
    todayLog?.ayat_kursi_done &&
      todayLog?.baqarah_last3_done &&
      todayLog?.falaq_done &&
      todayLog?.nas_done
  );

  if (
    isWithinReminderWindow(
      currentCairoHHMM,
      settings.morning_reminder_time,
      windowMinutes
    ) &&
    (morningCount < 100 || !quranAllDone)
  ) {
    notifications.push({
      kind: 'morning',
      title: 'وِرد الصبح والتحصين القرآني',
      body: 'صباح الخير والبركة 🌿 حان وقت وِرد الصبح (١٠٠ تهليلة + التحصين القرآني).',
      tag: 'wird-morning',
      targetTab: 'today',
    });
  }

  if (
    isWithinReminderWindow(
      currentCairoHHMM,
      settings.evening_reminder_time,
      windowMinutes
    ) &&
    eveningCount < 100
  ) {
    notifications.push({
      kind: 'evening',
      title: 'وِرد آخر النهار',
      body: 'مساء الطمأنينة 🌅 لا تنسَ وِرد آخر النهار (١٠٠ مرة) — بحفظ الله لا يضرك شيء.',
      tag: 'wird-evening',
      targetTab: 'today',
    });
  }

  if (
    isWithinReminderWindow(
      currentCairoHHMM,
      settings.mulk_reminder_time || '21:30',
      windowMinutes
    ) &&
    !todayLog?.mulk_done
  ) {
    notifications.push({
      kind: 'mulk',
      title: 'سورة الملك قبل النوم',
      body: 'تذكير لطيف 🌙 سورة الملك المنجية قبل النوم (٣٠ آية).',
      tag: 'wird-mulk',
      targetTab: 'library',
    });
  }

  if (
    settings.custom_reminder_enabled &&
    isWithinReminderWindow(
      currentCairoHHMM,
      settings.custom_reminder_time || '12:30',
      windowMinutes
    )
  ) {
    notifications.push({
      kind: 'custom',
      title: settings.custom_reminder_label || 'وردك الخاص',
      body: 'تذكيرك الخاص 🤍 حان الوقت الذي اخترته لنفسك — أتمّ وردك وأنت مطمئن.',
      tag: 'wird-custom',
      targetTab: 'today',
    });
  }

  if (
    options.isFriday &&
    isWithinReminderWindow(currentCairoHHMM, '10:00', windowMinutes) &&
    !todayLog?.kahf_done
  ) {
    notifications.push({
      kind: 'kahf',
      title: 'نور الجمعة — سورة الكهف',
      body: 'جمعة مباركة ✨ لا تنسَ قراءة سورة الكهف اليوم.',
      tag: 'wird-kahf',
      targetTab: 'library',
    });
  }

  if (
    settings.istighfar_nudge_enabled &&
    (isWithinReminderWindow(currentCairoHHMM, '11:00', windowMinutes) ||
      isWithinReminderWindow(currentCairoHHMM, '20:00', windowMinutes))
  ) {
    notifications.push({
      kind: 'istighfar',
      title: 'مسبحة الاستغفار',
      body: 'رطّب لسانك بالاستغفار الآن ✨',
      tag: 'wird-istighfar',
      targetTab: 'duas',
    });
  }

  return notifications;
}

export function getPassageDoneField(
  key: QuranPassageKey
): 'ayat_kursi_done' | 'baqarah_last3_done' | 'falaq_done' | 'nas_done' {
  switch (key) {
    case 'ayat_kursi':
      return 'ayat_kursi_done';
    case 'baqarah_last3':
      return 'baqarah_last3_done';
    case 'falaq':
      return 'falaq_done';
    case 'nas':
      return 'nas_done';
  }
}

export function formatArabicNumber(value: number): string {
  return new Intl.NumberFormat('ar-EG').format(value);
}

/**
 * Validates and sanitizes an imported JSON backup payload before restoring into localStorage.
 */
export function parseAndValidateBackupPayload(
  rawText: string
): { ok: true; data: WirdBackupPayload } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'الملف غير صالح (ليس ملف JSON صحيحًا).' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'بنية ملف النسخة الاحتياطية غير صحيحة.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'wird-ali' && obj.app !== 'wird') {
    return { ok: false, error: 'هذا الملف لا يخص تطبيق وِرد.' };
  }

  const rawLogs = obj.logs;
  const sanitizedLogs: Record<string, DailyWirdLog> = {};
  if (rawLogs && typeof rawLogs === 'object' && !Array.isArray(rawLogs)) {
    for (const [dateKey, entry] of Object.entries(
      rawLogs as Record<string, unknown>
    )) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const adhkarCounts: Record<string, number> = {};
      if (e.adhkar_counts && typeof e.adhkar_counts === 'object') {
        for (const [ak, av] of Object.entries(
          e.adhkar_counts as Record<string, unknown>
        )) {
          const n = Number(av);
          if (Number.isFinite(n) && n >= 0 && n <= 1000) {
            adhkarCounts[String(ak).slice(0, 64)] = Math.floor(n);
          }
        }
      }

      const sanitizeBoolFlags = <K extends string>(
        raw: unknown,
        allowed: readonly K[]
      ): Partial<Record<K, boolean>> => {
        const res: Partial<Record<K, boolean>> = {};
        if (!raw || typeof raw !== 'object') return res;
        const src = raw as Record<string, unknown>;
        for (const k of allowed) {
          if (typeof src[k] === 'boolean') res[k] = src[k] as boolean;
        }
        return res;
      };

      sanitizedLogs[dateKey] = {
        wird_date: dateKey,
        morning_tahlil_count: Math.min(
          100,
          Math.max(0, Math.floor(Number(e.morning_tahlil_count) || 0))
        ),
        evening_tahlil_count: Math.min(
          100,
          Math.max(0, Math.floor(Number(e.evening_tahlil_count) || 0))
        ),
        ayat_kursi_done: Boolean(e.ayat_kursi_done),
        baqarah_last3_done: Boolean(e.baqarah_last3_done),
        falaq_done: Boolean(e.falaq_done),
        nas_done: Boolean(e.nas_done),
        istighfar_count: Math.max(
          0,
          Math.floor(Number(e.istighfar_count) || 0)
        ),
        daily_dua_note:
          typeof e.daily_dua_note === 'string'
            ? e.daily_dua_note.slice(0, 280)
            : null,
        adhkar_counts: adhkarCounts,
        prayers_done: sanitizeBoolFlags(e.prayers_done, [
          'fajr',
          'dhuhr',
          'asr',
          'maghrib',
          'isha',
        ] as const),
        sunnah_done: sanitizeBoolFlags(e.sunnah_done, [
          'rawatib',
          'duha',
          'witr',
          'qiyam',
        ] as const),
        friday_sunnah_done: sanitizeBoolFlags(e.friday_sunnah_done, [
          'ghusl',
          'kahf',
          'salawat',
          'early_mosque',
          'dua_hour',
        ] as const),
        muhasabah_done: sanitizeBoolFlags(e.muhasabah_done, [
          'prayers_on_time',
          'tongue_gaze',
          'parents_kin',
          'secret_deed',
          'repentance',
          'forgive_heart',
        ] as const),
        muhasabah_note:
          typeof e.muhasabah_note === 'string'
            ? e.muhasabah_note.slice(0, 600)
            : null,
        sadaqah_done: sanitizeBoolFlags(e.sadaqah_done, [
          'money',
          'kind_word',
          'help_someone',
          'feed_water',
          'dua_unseen',
        ] as const),
        custom_habits_done: (() => {
          const out: Record<string, boolean> = {};
          if (e.custom_habits_done && typeof e.custom_habits_done === 'object') {
            for (const [hk, hv] of Object.entries(
              e.custom_habits_done as Record<string, unknown>
            )) {
              if (typeof hv === 'boolean') {
                out[String(hk).slice(0, 64)] = hv;
              }
            }
          }
          return out;
        })(),
        ruqyah_done: Boolean(e.ruqyah_done),
        mulk_done: Boolean(e.mulk_done),
        kahf_done: Boolean(e.kahf_done),
        updated_at:
          typeof e.updated_at === 'string'
            ? e.updated_at
            : new Date().toISOString(),
      };
    }
  }

  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Partial<UserSettings>)
      : {};
  const validReciters = new Set([
    'ar.husary',
    'ar.minshawi',
    'ar.alafasy',
    'ar.abdulbasit',
    'ea.yasser',
    'ea.qatami',
  ]);
  const validPaperThemes = new Set(['default', 'cream', 'night', 'amoled']);
  const sanitizedSettings: UserSettings = {
    preferred_reciter: validReciters.has(String(rawSettings.preferred_reciter))
      ? (rawSettings.preferred_reciter as UserSettings['preferred_reciter'])
      : DEFAULT_SETTINGS.preferred_reciter,
    repeat_pause_multiplier: Math.min(
      2.5,
      Math.max(
        0.8,
        Number(rawSettings.repeat_pause_multiplier) ||
          DEFAULT_SETTINGS.repeat_pause_multiplier
      )
    ),
    istighfar_daily_goal: Math.min(
      100000,
      Math.max(
        10,
        Math.floor(
          Number(rawSettings.istighfar_daily_goal) ||
            DEFAULT_SETTINGS.istighfar_daily_goal
        )
      )
    ),
    morning_reminder_time:
      typeof rawSettings.morning_reminder_time === 'string' &&
      parseHHMMToMinutes(rawSettings.morning_reminder_time) !== null
        ? rawSettings.morning_reminder_time
        : DEFAULT_SETTINGS.morning_reminder_time,
    evening_reminder_time:
      typeof rawSettings.evening_reminder_time === 'string' &&
      parseHHMMToMinutes(rawSettings.evening_reminder_time) !== null
        ? rawSettings.evening_reminder_time
        : DEFAULT_SETTINGS.evening_reminder_time,
    mulk_reminder_time:
      typeof rawSettings.mulk_reminder_time === 'string' &&
      parseHHMMToMinutes(rawSettings.mulk_reminder_time) !== null
        ? rawSettings.mulk_reminder_time
        : DEFAULT_SETTINGS.mulk_reminder_time,
    custom_reminder_time:
      typeof rawSettings.custom_reminder_time === 'string' &&
      parseHHMMToMinutes(rawSettings.custom_reminder_time) !== null
        ? rawSettings.custom_reminder_time
        : DEFAULT_SETTINGS.custom_reminder_time,
    custom_reminder_enabled:
      typeof rawSettings.custom_reminder_enabled === 'boolean'
        ? rawSettings.custom_reminder_enabled
        : DEFAULT_SETTINGS.custom_reminder_enabled,
    custom_reminder_label:
      typeof rawSettings.custom_reminder_label === 'string' &&
      rawSettings.custom_reminder_label.trim().length > 0
        ? rawSettings.custom_reminder_label.trim().slice(0, 40)
        : DEFAULT_SETTINGS.custom_reminder_label,
    istighfar_nudge_enabled:
      typeof rawSettings.istighfar_nudge_enabled === 'boolean'
        ? rawSettings.istighfar_nudge_enabled
        : DEFAULT_SETTINGS.istighfar_nudge_enabled,
    local_reminders_enabled:
      typeof rawSettings.local_reminders_enabled === 'boolean'
        ? rawSettings.local_reminders_enabled
        : DEFAULT_SETTINGS.local_reminders_enabled,
    haptics_enabled:
      typeof rawSettings.haptics_enabled === 'boolean'
        ? rawSettings.haptics_enabled
        : DEFAULT_SETTINGS.haptics_enabled,
    sound_enabled:
      typeof rawSettings.sound_enabled === 'boolean'
        ? rawSettings.sound_enabled
        : DEFAULT_SETTINGS.sound_enabled,
    theme:
      rawSettings.theme === 'light' || rawSettings.theme === 'system'
        ? rawSettings.theme
        : 'dark',
    quran_font_size: Math.min(
      36,
      Math.max(
        18,
        Math.floor(
          Number(rawSettings.quran_font_size) || DEFAULT_SETTINGS.quran_font_size
        )
      )
    ),
    mushaf_view_mode:
      rawSettings.mushaf_view_mode === 'verses' ? 'verses' : 'mushaf',
    mushaf_paper_theme: validPaperThemes.has(String(rawSettings.mushaf_paper_theme))
      ? (rawSettings.mushaf_paper_theme as UserSettings['mushaf_paper_theme'])
      : DEFAULT_SETTINGS.mushaf_paper_theme,
    display_name:
      typeof rawSettings.display_name === 'string' &&
      rawSettings.display_name.trim().length > 0
        ? rawSettings.display_name.trim().slice(0, 40)
        : DEFAULT_SETTINGS.display_name,
    prayer_location: (() => {
      const loc = rawSettings.prayer_location as Partial<PrayerLocationConfig> | undefined;
      const validMethods = new Set<PrayerCalculationMethod>([
        'egypt',
        'umm_al_qura',
        'mwl',
        'gulf',
      ]);
      if (
        loc &&
        typeof loc === 'object' &&
        Number.isFinite(Number(loc.lat)) &&
        Number.isFinite(Number(loc.lng)) &&
        typeof loc.nameAr === 'string' &&
        loc.nameAr.trim()
      ) {
        return {
          id: String(loc.id || 'custom').slice(0, 40),
          nameAr: loc.nameAr.trim().slice(0, 60),
          lat: Math.max(-65, Math.min(65, Number(loc.lat))),
          lng: Math.max(-180, Math.min(180, Number(loc.lng))),
          timeZone:
            typeof loc.timeZone === 'string' && loc.timeZone.trim()
              ? loc.timeZone.trim().slice(0, 64)
              : CAIRO_TIMEZONE,
          method: validMethods.has(loc.method as PrayerCalculationMethod)
            ? (loc.method as PrayerCalculationMethod)
            : 'egypt',
          isCustomGps: Boolean(loc.isCustomGps),
        };
      }
      return DEFAULT_SETTINGS.prayer_location;
    })(),
    prayer_alert_enabled:
      typeof rawSettings.prayer_alert_enabled === 'boolean'
        ? rawSettings.prayer_alert_enabled
        : DEFAULT_SETTINGS.prayer_alert_enabled,
    keep_screen_awake:
      typeof rawSettings.keep_screen_awake === 'boolean'
        ? rawSettings.keep_screen_awake
        : DEFAULT_SETTINGS.keep_screen_awake,
    privacy_pin_hash:
      typeof rawSettings.privacy_pin_hash === 'string' &&
      rawSettings.privacy_pin_hash.startsWith('pinv1_')
        ? rawSettings.privacy_pin_hash.slice(0, 48)
        : null,
    ui_font_scale: (['normal', 'comfortable', 'large'] as UiFontScale[]).includes(
      rawSettings.ui_font_scale as UiFontScale
    )
      ? (rawSettings.ui_font_scale as UiFontScale)
      : 'normal',
    prayer_time_offset_minutes: Number.isFinite(Number(rawSettings.prayer_time_offset_minutes))
      ? Math.max(-15, Math.min(15, Math.round(Number(rawSettings.prayer_time_offset_minutes))))
      : 0,
    lock_dua_journal:
      typeof rawSettings.lock_dua_journal === 'boolean'
        ? rawSettings.lock_dua_journal
        : false,
    today_compact_mode:
      typeof rawSettings.today_compact_mode === 'boolean'
        ? rawSettings.today_compact_mode
        : false,
    tasbih_tone: (['wood', 'soft', 'silent'] as TasbihTone[]).includes(
      rawSettings.tasbih_tone as TasbihTone
    )
      ? (rawSettings.tasbih_tone as TasbihTone)
      : 'wood',
    reading_font_family: (
      ['amiri', 'scheherazade', 'noto_naskh', 'ibm_plex'] as ReadingFontFamily[]
    ).includes(rawSettings.reading_font_family as ReadingFontFamily)
      ? (rawSettings.reading_font_family as ReadingFontFamily)
      : 'amiri',
  };

  const validJournalCategories = new Set<DuaJournalCategory>([
    'general',
    'rizq',
    'shifa',
    'family',
    'knowledge_work',
    'tawbah',
    'goal',
  ]);
  const duaJournal: DuaJournalEntry[] = Array.isArray(obj.duaJournal)
    ? (obj.duaJournal as unknown[])
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 500)
        .map((item) => ({
          id: String(item.id || crypto.randomUUID()),
          date:
            typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
              ? item.date
              : getCairoDateString(),
          hijriDate: String(item.hijriDate || '').slice(0, 80),
          gregorianDate: String(item.gregorianDate || '').slice(0, 80),
          text: String(item.text || '').slice(0, 1000),
          category: validJournalCategories.has(item.category as DuaJournalCategory)
            ? (item.category as DuaJournalCategory)
            : undefined,
          pinned: typeof item.pinned === 'boolean' ? item.pinned : undefined,
          persistedDates: Array.isArray(item.persistedDates)
            ? Array.from(
                new Set(
                  (item.persistedDates as unknown[]).filter(
                    (d): d is string =>
                      typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                  )
                )
              ).slice(0, 1500)
            : undefined,
          answered: Boolean(item.answered),
          answeredDate:
            typeof item.answeredDate === 'string'
              ? item.answeredDate.slice(0, 80)
              : undefined,
          gratitudeNote:
            typeof item.gratitudeNote === 'string' && item.gratitudeNote.trim()
              ? item.gratitudeNote.trim().slice(0, 800)
              : undefined,
          createdAt: String(item.createdAt || new Date().toISOString()),
        }))
        .filter((j) => j.text.trim().length > 0)
    : [];

  const customDuas: DuaItem[] = Array.isArray(obj.customDuas)
    ? (obj.customDuas as unknown[])
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 200)
        .map((item) => ({
          id: String(item.id || crypto.randomUUID()),
          category: 'custom' as const,
          title: String(item.title || 'دعاء خاص').slice(0, 120),
          text: String(item.text || '').slice(0, 1200),
          isCustom: true,
        }))
        .filter((d) => d.text.trim().length > 0)
    : [];

  const favoriteDuaIds: string[] = Array.isArray(obj.favoriteDuaIds)
    ? (obj.favoriteDuaIds as unknown[])
        .filter((id): id is string => typeof id === 'string')
        .slice(0, 300)
    : [];

  const rawBookmarks =
    obj.bookmarks && typeof obj.bookmarks === 'object'
      ? (obj.bookmarks as Record<string, unknown>)
      : {};
  const rawMushaf =
    rawBookmarks.mushaf && typeof rawBookmarks.mushaf === 'object'
      ? (rawBookmarks.mushaf as Record<string, unknown>)
      : null;

  const bookmarks: ReadingBookmarks = {
    ruqyah:
      Number.isFinite(Number(rawBookmarks.ruqyah)) && Number(rawBookmarks.ruqyah) >= 0
        ? Math.floor(Number(rawBookmarks.ruqyah))
        : undefined,
    mulk:
      Number.isFinite(Number(rawBookmarks.mulk)) && Number(rawBookmarks.mulk) >= 0
        ? Math.floor(Number(rawBookmarks.mulk))
        : undefined,
    kahf:
      Number.isFinite(Number(rawBookmarks.kahf)) && Number(rawBookmarks.kahf) >= 0
        ? Math.floor(Number(rawBookmarks.kahf))
        : undefined,
    mushaf:
      rawMushaf &&
      Number.isFinite(Number(rawMushaf.surahNumber)) &&
      Number(rawMushaf.surahNumber) >= 1 &&
      Number(rawMushaf.surahNumber) <= 114
        ? {
            surahNumber: Math.floor(Number(rawMushaf.surahNumber)),
            verseIndex: Math.max(0, Math.floor(Number(rawMushaf.verseIndex) || 0)),
          }
        : undefined,
  };

  const rawKhatmah =
    obj.khatmah && typeof obj.khatmah === 'object'
      ? (obj.khatmah as Record<string, unknown>)
      : null;

  const khatmah = rawKhatmah
    ? {
        currentPage: Math.min(
          604,
          Math.max(1, Math.floor(Number(rawKhatmah.currentPage) || 1))
        ),
        dailyGoalPages: Math.min(
          100,
          Math.max(1, Math.floor(Number(rawKhatmah.dailyGoalPages) || 20))
        ),
        targetDays:
          Number.isFinite(Number(rawKhatmah.targetDays)) &&
          Number(rawKhatmah.targetDays) >= 7
            ? Math.min(180, Math.floor(Number(rawKhatmah.targetDays)))
            : undefined,
        prayerWirdDate:
          typeof rawKhatmah.prayerWirdDate === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(rawKhatmah.prayerWirdDate)
            ? rawKhatmah.prayerWirdDate
            : undefined,
        prayerWirdDone:
          rawKhatmah.prayerWirdDone && typeof rawKhatmah.prayerWirdDone === 'object'
            ? (rawKhatmah.prayerWirdDone as Record<string, boolean>)
            : undefined,
        completedKhatmahs: Math.max(
          0,
          Math.floor(Number(rawKhatmah.completedKhatmahs) || 0)
        ),
        lastUpdatedAt:
          typeof rawKhatmah.lastUpdatedAt === 'string'
            ? rawKhatmah.lastUpdatedAt
            : new Date().toISOString(),
      }
    : undefined;

  const rawKnowledge =
    obj.knowledgeProgress && typeof obj.knowledgeProgress === 'object'
      ? (obj.knowledgeProgress as Record<string, unknown>)
      : null;

  const knowledgeProgress = rawKnowledge
    ? {
        completedLessonIds: Array.isArray(rawKnowledge.completedLessonIds)
          ? (rawKnowledge.completedLessonIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 200)
          : [],
        bookmarkedQaIds: Array.isArray(rawKnowledge.bookmarkedQaIds)
          ? (rawKnowledge.bookmarkedQaIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 200)
          : [],
        studiedHadithIds: Array.isArray(rawKnowledge.studiedHadithIds)
          ? (rawKnowledge.studiedHadithIds as unknown[])
              .map((n) => Math.floor(Number(n)))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= 42)
              .slice(0, 42)
          : [],
        readStoryIds: Array.isArray(rawKnowledge.readStoryIds)
          ? (rawKnowledge.readStoryIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 150)
          : [],
        readGemsIds: Array.isArray(rawKnowledge.readGemsIds)
          ? (rawKnowledge.readGemsIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 200)
          : [],
        readAdabIds: Array.isArray(rawKnowledge.readAdabIds)
          ? (rawKnowledge.readAdabIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 200)
          : [],
        practicedSunnahIds: Array.isArray(rawKnowledge.practicedSunnahIds)
          ? (rawKnowledge.practicedSunnahIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 100)
          : [],
        practicedVirtueIds: Array.isArray(rawKnowledge.practicedVirtueIds)
          ? (rawKnowledge.practicedVirtueIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 100)
          : [],
        beginnerQuranStageIds: Array.isArray(rawKnowledge.beginnerQuranStageIds)
          ? (rawKnowledge.beginnerQuranStageIds as unknown[])
              .filter((id): id is string => typeof id === 'string')
              .slice(0, 100)
          : [],
        lessonNotes:
          rawKnowledge.lessonNotes &&
          typeof rawKnowledge.lessonNotes === 'object' &&
          !Array.isArray(rawKnowledge.lessonNotes)
            ? Object.fromEntries(
                Object.entries(
                  rawKnowledge.lessonNotes as Record<string, unknown>
                )
                  .filter(
                    ([k, v]) =>
                      typeof k === 'string' &&
                      typeof v === 'string' &&
                      k.trim().length > 0 &&
                      v.trim().length > 0
                  )
                  .slice(0, 200)
                  .map(([k, v]) => [k, (v as string).slice(0, 2000)])
              )
            : {},
        bestQuizScorePct: Math.min(
          100,
          Math.max(0, Math.floor(Number(rawKnowledge.bestQuizScorePct) || 0))
        ),
        totalQuizzesTaken: Math.max(
          0,
          Math.floor(Number(rawKnowledge.totalQuizzesTaken) || 0)
        ),
        lastStudiedAt:
          typeof rawKnowledge.lastStudiedAt === 'string'
            ? rawKnowledge.lastStudiedAt
            : new Date().toISOString(),
      }
    : undefined;

  const validHifzStatuses = new Set<HifzStatus>([
    'none',
    'in_progress',
    'memorized',
  ]);
  const hifzProgress: HifzProgressMap = {};
  if (obj.hifzProgress && typeof obj.hifzProgress === 'object') {
    for (const [k, rawRec] of Object.entries(
      obj.hifzProgress as Record<string, unknown>
    )) {
      const sNum = Number(k);
      if (!Number.isInteger(sNum) || sNum < 1 || sNum > 114) continue;
      if (!rawRec || typeof rawRec !== 'object') continue;
      const r = rawRec as Record<string, unknown>;
      const status = validHifzStatuses.has(r.status as HifzStatus)
        ? (r.status as HifzStatus)
        : 'none';
      hifzProgress[sNum] = {
        status,
        memorizedAyahs: Math.max(0, Math.floor(Number(r.memorizedAyahs) || 0)),
        lastReviewedAt:
          typeof r.lastReviewedAt === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(r.lastReviewedAt)
            ? r.lastReviewedAt
            : undefined,
      };
    }
  }

  const validBookmarkColors = new Set<BookmarkColor>([
    'gold',
    'emerald',
    'sky',
    'rose',
  ]);
  const verseAnnotations: Record<string, VerseAnnotation> = {};
  if (obj.verseAnnotations && typeof obj.verseAnnotations === 'object') {
    for (const [k, rawAnn] of Object.entries(
      obj.verseAnnotations as Record<string, unknown>
    )) {
      if (!/^\d{1,3}:\d{1,3}$/.test(k)) continue;
      if (!rawAnn || typeof rawAnn !== 'object') continue;
      const a = rawAnn as Record<string, unknown>;
      const surahNumber = Math.floor(Number(a.surahNumber));
      const ayahNumber = Math.floor(Number(a.ayahNumber));
      if (surahNumber < 1 || surahNumber > 114 || ayahNumber < 1) continue;
      const color = validBookmarkColors.has(a.color as BookmarkColor)
        ? (a.color as BookmarkColor)
        : undefined;
      const note =
        typeof a.note === 'string' && a.note.trim().length > 0
          ? a.note.trim().slice(0, 800)
          : undefined;
      if (!color && !note) continue;
      verseAnnotations[k] = {
        id: `${surahNumber}:${ayahNumber}`,
        surahNumber,
        ayahNumber,
        surahName: String(a.surahName || '').slice(0, 60),
        versePreview: String(a.versePreview || a.verseExcerpt || '').slice(0, 240),
        color,
        note,
        updatedAt:
          typeof a.updatedAt === 'string'
            ? a.updatedAt
            : new Date().toISOString(),
      };
    }
  }

  const tasbihItems: TasbihItem[] | undefined = Array.isArray(obj.tasbihItems)
    ? (obj.tasbihItems as unknown[])
        .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === 'object'))
        .slice(0, 60)
        .map((it) => ({
          id: String(it.id || `tasbih-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
          title: String(it.title || 'تسبيح').slice(0, 80),
          text: String(it.text || '').slice(0, 400),
          virtue: typeof it.virtue === 'string' ? it.virtue.slice(0, 300) : undefined,
          target: Math.min(10000, Math.max(1, Math.floor(Number(it.target) || 33))),
          count: Math.max(0, Math.floor(Number(it.count) || 0)),
          totalAllTime: Math.max(0, Math.floor(Number(it.totalAllTime) || 0)),
          roundsCompleted: Math.max(0, Math.floor(Number(it.roundsCompleted) || 0)),
          unlimited: Boolean(it.unlimited),
          isCustom: Boolean(it.isCustom),
        }))
        .filter((it) => it.text.trim().length > 0)
    : undefined;

  const validFastingKinds = new Set<FastingKind>([
    'monday_thursday',
    'white_days',
    'ramadan_qada',
    'shawwal',
    'arafah_ashura',
    'voluntary',
  ]);
  const rawFasting =
    obj.fastingTracker && typeof obj.fastingTracker === 'object'
      ? (obj.fastingTracker as Record<string, unknown>)
      : null;
  const fastingTracker: FastingTrackerState | undefined = rawFasting
    ? (() => {
        const fastedDates: Record<string, FastingKind> = {};
        if (rawFasting.fastedDates && typeof rawFasting.fastedDates === 'object') {
          for (const [dk, kind] of Object.entries(
            rawFasting.fastedDates as Record<string, unknown>
          )) {
            if (
              /^\d{4}-\d{2}-\d{2}$/.test(dk) &&
              validFastingKinds.has(kind as FastingKind)
            ) {
              fastedDates[dk] = kind as FastingKind;
            }
          }
        }
        return {
          fastedDates,
          ramadanQadaTotal: Math.min(
            365,
            Math.max(0, Math.floor(Number(rawFasting.ramadanQadaTotal) || 0))
          ),
          ramadanQadaCompleted: Math.min(
            365,
            Math.max(0, Math.floor(Number(rawFasting.ramadanQadaCompleted) || 0))
          ),
          shawwalCompleted: Math.min(
            6,
            Math.max(0, Math.floor(Number(rawFasting.shawwalCompleted) || 0))
          ),
        };
      })()
    : undefined;

  const rawQada =
    obj.qadaPrayers && typeof obj.qadaPrayers === 'object'
      ? (obj.qadaPrayers as Record<string, unknown>)
      : null;
  const qadaPrayers: QadaPrayersState | undefined = rawQada
    ? (() => {
        const rem =
          rawQada.remaining && typeof rawQada.remaining === 'object'
            ? (rawQada.remaining as Record<string, unknown>)
            : {};
        const clampPrayer = (v: unknown) =>
          Math.min(50000, Math.max(0, Math.floor(Number(v) || 0)));
        return {
          remaining: {
            fajr: clampPrayer(rem.fajr),
            dhuhr: clampPrayer(rem.dhuhr),
            asr: clampPrayer(rem.asr),
            maghrib: clampPrayer(rem.maghrib),
            isha: clampPrayer(rem.isha),
          },
          completedTotal: Math.max(0, Math.floor(Number(rawQada.completedTotal) || 0)),
          dailyPacePerFard: Math.min(
            10,
            Math.max(1, Math.floor(Number(rawQada.dailyPacePerFard) || 1))
          ),
        };
      })()
    : undefined;

  const validWasiyyahKinds = new Set<WasiyyahItemKind>([
    'debt_owed_by_me',
    'debt_owed_to_me',
    'trust_amanah',
    'sadaqah_jariyah',
  ]);
  const rawWasiyyah =
    obj.wasiyyah && typeof obj.wasiyyah === 'object'
      ? (obj.wasiyyah as Record<string, unknown>)
      : null;
  const wasiyyah: WasiyyahState | undefined = rawWasiyyah
    ? {
        personalMessage:
          typeof rawWasiyyah.personalMessage === 'string'
            ? rawWasiyyah.personalMessage.slice(0, 4000)
            : '',
        executorName:
          typeof rawWasiyyah.executorName === 'string' &&
          rawWasiyyah.executorName.trim()
            ? rawWasiyyah.executorName.trim().slice(0, 100)
            : undefined,
        executorPhone:
          typeof rawWasiyyah.executorPhone === 'string' &&
          rawWasiyyah.executorPhone.trim()
            ? rawWasiyyah.executorPhone.trim().slice(0, 60)
            : undefined,
        digitalNotes:
          typeof rawWasiyyah.digitalNotes === 'string' &&
          rawWasiyyah.digitalNotes.trim()
            ? rawWasiyyah.digitalNotes.trim().slice(0, 1500)
            : undefined,
        items: Array.isArray(rawWasiyyah.items)
          ? (rawWasiyyah.items as unknown[])
              .filter((it): it is Record<string, unknown> =>
                Boolean(it && typeof it === 'object')
              )
              .slice(0, 200)
              .map(
                (it): WasiyyahItem => ({
                  id: String(it.id || crypto.randomUUID()),
                  kind: validWasiyyahKinds.has(it.kind as WasiyyahItemKind)
                    ? (it.kind as WasiyyahItemKind)
                    : 'trust_amanah',
                  personName: String(it.personName || '').slice(0, 100),
                  amountOrDetail: String(it.amountOrDetail || '').slice(0, 200),
                  notes:
                    typeof it.notes === 'string' ? it.notes.slice(0, 400) : undefined,
                  settled: Boolean(it.settled),
                  createdAt: String(it.createdAt || new Date().toISOString()),
                })
              )
              .filter((it) => it.personName.trim().length > 0 || it.amountOrDetail.trim().length > 0)
          : [],
        updatedAt:
          typeof rawWasiyyah.updatedAt === 'string'
            ? rawWasiyyah.updatedAt
            : new Date().toISOString(),
      }
    : undefined;

  const validHabitCats = new Set<CustomHabitCategory>([
    'ibadah',
    'akhlaq',
    'ilm',
    'discipline',
  ]);
  const customHabits: CustomDailyHabit[] | undefined = Array.isArray(obj.customHabits)
    ? (obj.customHabits as unknown[])
        .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
        .slice(0, 60)
        .map((h) => ({
          id: String(h.id || `habit-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
          title: String(h.title || '').trim().slice(0, 120),
          category: validHabitCats.has(h.category as CustomHabitCategory)
            ? (h.category as CustomHabitCategory)
            : 'ibadah',
          note: typeof h.note === 'string' ? h.note.slice(0, 180) : undefined,
        }))
        .filter((h) => h.title.length > 0)
    : undefined;

  const rawSeasonal =
    obj.seasonalPlanner && typeof obj.seasonalPlanner === 'object'
      ? (obj.seasonalPlanner as Record<string, unknown>)
      : null;
  const seasonalPlanner: SeasonalPlannerState | undefined = rawSeasonal
    ? (() => {
        const ramadanDays: Record<number, RamadanDayEntry> = {};
        if (rawSeasonal.ramadanDays && typeof rawSeasonal.ramadanDays === 'object') {
          for (const [k, v] of Object.entries(
            rawSeasonal.ramadanDays as Record<string, unknown>
          )) {
            const d = Number(k);
            if (!Number.isInteger(d) || d < 1 || d > 30 || !v || typeof v !== 'object') {
              continue;
            }
            const e = v as Record<string, unknown>;
            ramadanDays[d] = {
              fasting: Boolean(e.fasting),
              taraweeh: Boolean(e.taraweeh),
              juz: Boolean(e.juz),
              sadaqah: Boolean(e.sadaqah),
              dua: Boolean(e.dua),
            };
          }
        }
        const dhulHijjahDays: Record<number, boolean> = {};
        if (
          rawSeasonal.dhulHijjahDays &&
          typeof rawSeasonal.dhulHijjahDays === 'object'
        ) {
          for (const [k, v] of Object.entries(
            rawSeasonal.dhulHijjahDays as Record<string, unknown>
          )) {
            const d = Number(k);
            if (Number.isInteger(d) && d >= 1 && d <= 10) {
              dhulHijjahDays[d] = Boolean(v);
            }
          }
        }
        return { ramadanDays, dhulHijjahDays };
      })()
    : undefined;

  const rawRepentance =
    obj.repentance && typeof obj.repentance === 'object'
      ? (obj.repentance as Record<string, unknown>)
      : null;
  const repentance: RepentanceState | undefined = rawRepentance
    ? {
        habits: Array.isArray(rawRepentance.habits)
          ? (rawRepentance.habits as unknown[])
              .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
              .slice(0, 40)
              .map(
                (h): RepentanceHabit => ({
                  id: String(h.id || `rep-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
                  title: String(h.title || '').trim().slice(0, 120),
                  alternativeAction: String(h.alternativeAction || '').trim().slice(0, 200),
                  triggers:
                    typeof h.triggers === 'string' && h.triggers.trim()
                      ? h.triggers.trim().slice(0, 200)
                      : undefined,
                  startedAt:
                    typeof h.startedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(h.startedAt)
                      ? h.startedAt
                      : getCairoDateString(),
                  lastSlipDate:
                    typeof h.lastSlipDate === 'string' &&
                    /^\d{4}-\d{2}-\d{2}$/.test(h.lastSlipDate)
                      ? h.lastSlipDate
                      : null,
                  cleanDates: Array.isArray(h.cleanDates)
                    ? (h.cleanDates as unknown[])
                        .filter(
                          (d): d is string =>
                            typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                        )
                        .slice(0, 1500)
                    : [],
                  bestStreakDays: Math.max(0, Math.floor(Number(h.bestStreakDays) || 0)),
                  slipCount: Math.max(0, Math.floor(Number(h.slipCount) || 0)),
                  createdAt: String(h.createdAt || new Date().toISOString()),
                })
              )
              .filter((h) => h.title.length > 0)
          : [],
        totalRepentanceSessions: Math.max(
          0,
          Math.floor(Number(rawRepentance.totalRepentanceSessions) || 0)
        ),
      }
    : undefined;

  const rawManasik =
    obj.manasik && typeof obj.manasik === 'object'
      ? (obj.manasik as Record<string, unknown>)
      : null;
  const manasik: ManasikProgress | undefined = rawManasik
    ? (() => {
        const rawJam =
          rawManasik.jamaratCounts && typeof rawManasik.jamaratCounts === 'object'
            ? (rawManasik.jamaratCounts as Record<string, unknown>)
            : null;
        return {
          umrahDoneSteps: Array.isArray(rawManasik.umrahDoneSteps)
            ? (rawManasik.umrahDoneSteps as unknown[])
                .filter((s): s is string => typeof s === 'string')
                .slice(0, 40)
            : [],
          hajjDoneSteps: Array.isArray(rawManasik.hajjDoneSteps)
            ? (rawManasik.hajjDoneSteps as unknown[])
                .filter((s): s is string => typeof s === 'string')
                .slice(0, 40)
            : [],
          tawafLap: Math.min(7, Math.max(0, Math.floor(Number(rawManasik.tawafLap) || 0))),
          saiLap: Math.min(7, Math.max(0, Math.floor(Number(rawManasik.saiLap) || 0))),
          jamaratCounts: rawJam
            ? {
                sughra: Math.min(7, Math.max(0, Math.floor(Number(rawJam.sughra) || 0))),
                wusta: Math.min(7, Math.max(0, Math.floor(Number(rawJam.wusta) || 0))),
                kubra: Math.min(7, Math.max(0, Math.floor(Number(rawJam.kubra) || 0))),
              }
            : undefined,
          packingCheckedIds: Array.isArray(rawManasik.packingCheckedIds)
            ? Array.from(
                new Set(
                  (rawManasik.packingCheckedIds as unknown[])
                    .filter((x): x is string => typeof x === 'string')
                    .slice(0, 40)
                )
              )
            : undefined,
        };
      })()
    : undefined;

  const validBelovedRels = new Set<BelovedDuaRelation>([
    'parents',
    'family',
    'friend',
    'deceased',
    'other',
  ]);
  const validBelovedSituations = new Set<BelovedSituationKey>([
    'general',
    'sick',
    'traveler',
    'student',
    'marriage',
    'distressed',
    'deceased',
  ]);
  const belovedDuas: BelovedDuaPerson[] | undefined = Array.isArray(obj.belovedDuas)
    ? (obj.belovedDuas as unknown[])
        .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
        .slice(0, 100)
        .map(
          (b): BelovedDuaPerson => ({
            id: String(b.id || `beloved-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
            name: String(b.name || '').trim().slice(0, 80),
            relation: validBelovedRels.has(b.relation as BelovedDuaRelation)
              ? (b.relation as BelovedDuaRelation)
              : 'family',
            customDua: String(b.customDua || '').trim().slice(0, 600),
            needs: Array.isArray(b.needs)
              ? (b.needs as unknown[])
                  .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
                  .map((n) => n.trim().slice(0, 160))
                  .slice(0, 12)
              : undefined,
            situation: validBelovedSituations.has(b.situation as BelovedSituationKey)
              ? (b.situation as BelovedSituationKey)
              : undefined,
            sadaqahNote:
              typeof b.sadaqahNote === 'string' && b.sadaqahNote.trim()
                ? b.sadaqahNote.trim().slice(0, 500)
                : undefined,
            prayedDates: Array.isArray(b.prayedDates)
              ? (b.prayedDates as unknown[])
                  .filter(
                    (d): d is string =>
                      typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                  )
                  .slice(0, 1500)
              : [],
            createdAt: String(b.createdAt || new Date().toISOString()),
          })
        )
        .filter((b) => b.name.length > 0)
    : undefined;

  const validAdhkarCats = new Set<AdhkarCategoryKey>([
    'morning',
    'evening',
    'after_prayer',
    'sleep',
    'wakeup',
    'mosque_adhan',
    'home_travel',
    'distress_illness',
    'occasions_daily',
  ]);
  const customAdhkar: DhikrItem[] | undefined = Array.isArray(obj.customAdhkar)
    ? (obj.customAdhkar as unknown[])
        .filter((it): it is Record<string, unknown> =>
          Boolean(it && typeof it === 'object')
        )
        .slice(0, 150)
        .map((it) => ({
          id: String(
            it.id || `custom-dhikr-${Math.random().toString(36).slice(2, 8)}`
          ).slice(0, 60),
          category: validAdhkarCats.has(it.category as AdhkarCategoryKey)
            ? (it.category as AdhkarCategoryKey)
            : 'morning',
          title:
            typeof it.title === 'string' && it.title.trim()
              ? it.title.trim().slice(0, 100)
              : undefined,
          text: String(it.text || '').trim().slice(0, 1000),
          count: Math.min(1000, Math.max(1, Math.floor(Number(it.count) || 1))),
          virtue:
            typeof it.virtue === 'string' && it.virtue.trim()
              ? it.virtue.trim().slice(0, 300)
              : undefined,
          source:
            typeof it.source === 'string' && it.source.trim()
              ? it.source.trim().slice(0, 120)
              : 'ذكر خاص',
          isCustom: true,
        }))
        .filter((it) => it.text.length > 0)
    : undefined;

  const favoriteDhikrIds: string[] | undefined = Array.isArray(
    obj.favoriteDhikrIds
  )
    ? Array.from(
        new Set(
          (obj.favoriteDhikrIds as unknown[])
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim().slice(0, 80))
        )
      ).slice(0, 300)
    : undefined;

  const reflectedNameNumbers: number[] | undefined = Array.isArray(
    obj.reflectedNameNumbers
  )
    ? Array.from(
        new Set(
          (obj.reflectedNameNumbers as unknown[])
            .map((n) => Math.floor(Number(n)))
            .filter((n) => Number.isFinite(n) && n >= 1 && n <= 99)
        )
      )
    : undefined;

  const favoriteNameNumbers: number[] | undefined = Array.isArray(
    obj.favoriteNameNumbers
  )
    ? Array.from(
        new Set(
          (obj.favoriteNameNumbers as unknown[])
            .map((n) => Math.floor(Number(n)))
            .filter((n) => Number.isFinite(n) && n >= 1 && n <= 99)
        )
      )
    : undefined;

  const rawDailyDuaWird =
    obj.dailyDuaWird && typeof obj.dailyDuaWird === 'object'
      ? (obj.dailyDuaWird as Record<string, unknown>)
      : null;
  const dailyDuaWird: DailyDuaWirdState | undefined = rawDailyDuaWird
    ? {
        duaIds: Array.isArray(rawDailyDuaWird.duaIds)
          ? Array.from(
              new Set(
                (rawDailyDuaWird.duaIds as unknown[])
                  .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                  .map((x) => x.trim().slice(0, 80))
              )
            ).slice(0, 120)
          : [],
        completedDate:
          typeof rawDailyDuaWird.completedDate === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(rawDailyDuaWird.completedDate)
            ? rawDailyDuaWird.completedDate
            : undefined,
        completedIds: Array.isArray(rawDailyDuaWird.completedIds)
          ? Array.from(
              new Set(
                (rawDailyDuaWird.completedIds as unknown[])
                  .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                  .map((x) => x.trim().slice(0, 80))
              )
            ).slice(0, 120)
          : [],
      }
    : undefined;

  const validIstikharaOutcomes = new Set<IstikharaOutcome>([
    'pending',
    'ease',
    'turned_away',
  ]);
  const istikharaLog: IstikharaRecord[] | undefined = Array.isArray(obj.istikharaLog)
    ? (obj.istikharaLog as unknown[])
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .slice(0, 200)
        .map(
          (r): IstikharaRecord => ({
            id: String(r.id || `istikhara-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
            matter: String(r.matter || '').trim().slice(0, 240),
            date:
              typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date)
                ? r.date
                : getCairoDateString(),
            hijriDate: String(r.hijriDate || '').slice(0, 80),
            outcome: validIstikharaOutcomes.has(r.outcome as IstikharaOutcome)
              ? (r.outcome as IstikharaOutcome)
              : 'pending',
            note:
              typeof r.note === 'string' && r.note.trim()
                ? r.note.trim().slice(0, 600)
                : undefined,
            createdAt: String(r.createdAt || new Date().toISOString()),
          })
        )
        .filter((r) => r.matter.length > 0)
    : undefined;

  const validRuqyahPrograms = new Set<RuqyahProgramId>([
    'daily_shield',
    'envy_eye',
    'anxiety_waswas',
    'illness_pain',
    'sleep_insomnia',
  ]);
  const rawRuqyahProgram =
    obj.ruqyahProgram && typeof obj.ruqyahProgram === 'object'
      ? (obj.ruqyahProgram as Record<string, unknown>)
      : null;
  const ruqyahProgram: RuqyahProgramTrackerState | undefined = rawRuqyahProgram
    ? {
        activeProgramId: validRuqyahPrograms.has(
          rawRuqyahProgram.activeProgramId as RuqyahProgramId
        )
          ? (rawRuqyahProgram.activeProgramId as RuqyahProgramId)
          : 'daily_shield',
        durationDays: rawRuqyahProgram.durationDays === 21 ? 21 : 7,
        completedDates: Array.isArray(rawRuqyahProgram.completedDates)
          ? Array.from(
              new Set(
                (rawRuqyahProgram.completedDates as unknown[]).filter(
                  (d): d is string =>
                    typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
                )
              )
            ).slice(0, 365)
          : [],
      }
    : undefined;

  const rawZakatState =
    obj.zakatState && typeof obj.zakatState === 'object'
      ? (obj.zakatState as Record<string, unknown>)
      : null;
  const zakatState: ZakatState | undefined = rawZakatState
    ? {
        hawlDate:
          typeof rawZakatState.hawlDate === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(rawZakatState.hawlDate)
            ? rawZakatState.hawlDate
            : undefined,
        hawlHijriNote:
          typeof rawZakatState.hawlHijriNote === 'string' &&
          rawZakatState.hawlHijriNote.trim()
            ? rawZakatState.hawlHijriNote.trim().slice(0, 120)
            : undefined,
        records: Array.isArray(rawZakatState.records)
          ? (rawZakatState.records as unknown[])
              .filter((r): r is Record<string, unknown> =>
                Boolean(r && typeof r === 'object')
              )
              .slice(0, 100)
              .map(
                (r): ZakatRecord => ({
                  id: String(r.id || `zk-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
                  date:
                    typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date)
                      ? r.date
                      : getCairoDateString(),
                  hijriDate: String(r.hijriDate || r.hijriLabel || '').slice(0, 60),
                  kind: r.kind === 'fitr' ? 'fitr' : 'mal',
                  amount: Math.max(0, Number(r.amount ?? r.zakatAmount) || 0),
                  currencyLabel: String(r.currencyLabel || r.currency || 'ج.م').slice(0, 20),
                  note:
                    typeof r.note === 'string' && r.note.trim()
                      ? r.note.trim().slice(0, 200)
                      : undefined,
                  createdAt: String(r.createdAt || new Date().toISOString()),
                })
              )
          : [],
      }
    : undefined;

  const validCardThemes = new Set<ShareCardThemeId>([
    'emerald_royal',
    'ivory_manuscript',
    'midnight_sahar',
    'rawdah_green',
    'fajr_sand',
  ]);
  const rawCardsStudio =
    obj.cardsStudio && typeof obj.cardsStudio === 'object'
      ? (obj.cardsStudio as Record<string, unknown>)
      : null;
  const cardsStudio: CardsStudioState | undefined = rawCardsStudio
    ? {
        favoriteCardIds: Array.isArray(rawCardsStudio.favoriteCardIds)
          ? Array.from(
              new Set(
                (rawCardsStudio.favoriteCardIds as unknown[])
                  .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                  .map((x) => x.trim().slice(0, 80))
              )
            ).slice(0, 200)
          : [],
        customCards: Array.isArray(rawCardsStudio.customCards)
          ? (rawCardsStudio.customCards as unknown[])
              .filter((c): c is Record<string, unknown> =>
                Boolean(c && typeof c === 'object')
              )
              .slice(0, 60)
              .map(
                (c): CustomShareCard => {
                  const kickerVal = String(c.kicker || c.title || 'بطاقة إيمانية')
                    .trim()
                    .slice(0, 80);
                  return {
                    id: String(c.id || `cc-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
                    kicker: kickerVal,
                    title: kickerVal,
                    text: String(c.text || '').trim().slice(0, 400),
                    source: String(c.source || '').trim().slice(0, 100),
                    reflection:
                      typeof c.reflection === 'string' && c.reflection.trim()
                        ? c.reflection.trim().slice(0, 240)
                        : undefined,
                    signature:
                      typeof c.signature === 'string' && c.signature.trim()
                        ? c.signature.trim().slice(0, 80)
                        : undefined,
                    themeId: validCardThemes.has(c.themeId as ShareCardThemeId)
                      ? (c.themeId as ShareCardThemeId)
                      : 'emerald_royal',
                    aspect: (c.aspect === 'story' ? 'story' : 'square') as ShareCardAspect,
                    createdAt: String(c.createdAt || new Date().toISOString()),
                  };
                }
              )
              .filter((c) => c.text.length > 0)
          : [],
      }
    : undefined;

  return {
    ok: true,
    data: {
      version: 2,
      app: 'wird-ali',
      exportedAt:
        typeof obj.exportedAt === 'string'
          ? obj.exportedAt
          : new Date().toISOString(),
      logs: sanitizedLogs,
      settings: sanitizedSettings,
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
    },
  };
}
