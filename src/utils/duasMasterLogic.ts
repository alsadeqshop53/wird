import { ALLAH_NAME_THEMES } from '../data/duasMasterData';
import type {
  AllahNameThemeKey,
  BelovedDuaPerson,
  BelovedDuaRelation,
  CairoPrayerSchedule,
  DuaJournalCategory,
  DuaJournalEntry,
  NameOfAllah,
  RuqyahProgramTrackerState,
} from '../types/wird';
import { normalizeArabicForSearch } from './islamicToolsLogic';
import { shiftDateString } from './wirdLogic';

export interface LiveDuaAnswerStatus {
  isBlessedNow: boolean;
  activeWindowId:
    | 'last_third'
    | 'between_adhan_iqamah'
    | 'friday_hour'
    | 'sahar'
    | null;
  headline: string;
  detail: string;
  nextWindowLabel: string;
  minutesUntilNext: number;
  lastThirdStart12Ar: string;
  minutesUntilLastThird: number;
  isFridayHourNow: boolean;
  fridayHourNote: string;
}

function formatArabicTimeFromMinutes(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const numFmt = new Intl.NumberFormat('ar-EG', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const hrFmt = new Intl.NumberFormat('ar-EG', { useGrouping: false });
  return `${hrFmt.format(h12)}:${numFmt.format(m)} ${period}`;
}

export function formatMinutesAsArabicDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  const fmt = new Intl.NumberFormat('ar-EG');
  if (hrs === 0) return `${fmt.format(mins)} دقيقة`;
  if (mins === 0) return `${fmt.format(hrs)} ساعة`;
  return `${fmt.format(hrs)} س و${fmt.format(mins)} د`;
}

/**
 * Evaluates live blessed Dua-answering windows from the user's offline prayer schedule.
 */
export function evaluateLiveDuaAnswerTime(
  schedule: CairoPrayerSchedule,
  nowMinutesFromMidnight: number,
  isFriday: boolean
): LiveDuaAnswerStatus {
  const now = ((Math.floor(nowMinutesFromMidnight) % 1440) + 1440) % 1440;
  const getMin = (key: string, fallback: number) =>
    schedule.prayers.find((p) => p.key === key)?.minutesFromMidnight ?? fallback;

  const fajr = getMin('fajr', 300);
  const dhuhr = getMin('dhuhr', 720);
  const asr = getMin('asr', 930);
  const maghrib = getMin('maghrib', 1080);
  const isha = getMin('isha', 1170);

  const nightDuration = (fajr + 1440 - maghrib) % 1440;
  const lastThirdStart = (maghrib + Math.round((nightDuration * 2) / 3)) % 1440;
  const lastThirdStart12Ar = formatArabicTimeFromMinutes(lastThirdStart);

  // Check if now is within [lastThirdStart .. fajr) handling midnight wrap
  const inLastThird =
    lastThirdStart < fajr
      ? now >= lastThirdStart && now < fajr
      : now >= lastThirdStart || now < fajr;

  const minutesUntilLastThird = inLastThird
    ? 0
    : (lastThirdStart - now + 1440) % 1440;

  // Check if now is within 20 minutes after any of the 5 Fard Adhans
  const fardTimes: Array<{ nameAr: string; min: number }> = [
    { nameAr: 'الفجر', min: fajr },
    { nameAr: 'الظهر', min: dhuhr },
    { nameAr: 'العصر', min: asr },
    { nameAr: 'المغرب', min: maghrib },
    { nameAr: 'العشاء', min: isha },
  ];

  const activeAdhan = fardTimes.find((f) => {
    const diff = (now - f.min + 1440) % 1440;
    return diff >= 0 && diff <= 20;
  });

  // Friday golden hour: last 60 minutes before Maghrib on Friday
  const fridayHourStart = (maghrib - 60 + 1440) % 1440;
  const isFridayHourNow =
    isFriday && now >= fridayHourStart && now < maghrib;

  const fridayHourNote = isFriday
    ? isFridayHourNow
      ? `أنت الآن في أرجى ساعة استجابة يوم الجمعة (يتبقى ${formatMinutesAsArabicDuration(maghrib - now)} قبل المغرب)`
      : now < fridayHourStart
        ? `ساعة الاستجابة اليوم تبدأ ${formatArabicTimeFromMinutes(fridayHourStart)} (قبل المغرب بساعة)`
        : 'انقضت ساعة الاستجابة قبل مغرب الجمعة — واصل الدعاء في سائر الأوقات'
    : `ساعة الاستجابة يوم الجمعة قبل المغرب (${formatArabicTimeFromMinutes(fridayHourStart)} – ${formatArabicTimeFromMinutes(maghrib)})`;

  // Compute nearest upcoming Fard Adhan or Last Third
  let nextWindowLabel = `الثلث الأخير (${lastThirdStart12Ar})`;
  let minutesUntilNext = minutesUntilLastThird;

  for (const f of fardTimes) {
    const diff = (f.min - now + 1440) % 1440;
    if (diff > 0 && diff < minutesUntilNext) {
      minutesUntilNext = diff;
      nextWindowLabel = `بين أذان وإقامة ${f.nameAr}`;
    }
  }
  if (isFriday && now < fridayHourStart) {
    const diffFri = fridayHourStart - now;
    if (diffFri < minutesUntilNext) {
      minutesUntilNext = diffFri;
      nextWindowLabel = 'ساعة الاستجابة يوم الجمعة';
    }
  }

  if (isFridayHourNow) {
    return {
      isBlessedNow: true,
      activeWindowId: 'friday_hour',
      headline: 'أنت الآن في ساعة الاستجابة يوم الجمعة!',
      detail: `تبقّى ${formatMinutesAsArabicDuration(maghrib - now)} على أذان المغرب — تفرّغ للدعاء الخالص الآن ولا تترك هذه الساعة تفوتك.`,
      nextWindowLabel: `الثلث الأخير (${lastThirdStart12Ar})`,
      minutesUntilNext: minutesUntilLastThird,
      lastThirdStart12Ar,
      minutesUntilLastThird,
      isFridayHourNow: true,
      fridayHourNote,
    };
  }

  if (inLastThird) {
    const remainingToFajr = (fajr - now + 1440) % 1440;
    return {
      isBlessedNow: true,
      activeWindowId: 'last_third',
      headline: 'أنت الآن في الثلث الأخير من الليل (وقت السَّحَر)!',
      detail: `ينزل ربنا إلى السماء الدنيا ويقول: «هل من داعٍ فأستجيب له» — يتبقى ${formatMinutesAsArabicDuration(remainingToFajr)} حتى الفجر.`,
      nextWindowLabel: 'بين أذان وإقامة الفجر',
      minutesUntilNext: remainingToFajr,
      lastThirdStart12Ar,
      minutesUntilLastThird: 0,
      isFridayHourNow: false,
      fridayHourNote,
    };
  }

  if (activeAdhan) {
    const elapsed = (now - activeAdhan.min + 1440) % 1440;
    const left = Math.max(1, 20 - elapsed);
    return {
      isBlessedNow: true,
      activeWindowId: 'between_adhan_iqamah',
      headline: `أنت الآن في نافذة ما بين أذان وإقامة ${activeAdhan.nameAr}!`,
      detail: `الدعاء لا يُردّ بين الأذان والإقامة — اغتنم هذه الدقائق المباركة الآن (نحو ${formatMinutesAsArabicDuration(left)}).`,
      nextWindowLabel,
      minutesUntilNext,
      lastThirdStart12Ar,
      minutesUntilLastThird,
      isFridayHourNow: false,
      fridayHourNote,
    };
  }

  return {
    isBlessedNow: false,
    activeWindowId: null,
    headline: `أقرب وقت إجابة قادم: ${nextWindowLabel}`,
    detail: `يتبقى ${formatMinutesAsArabicDuration(minutesUntilNext)} — وتذكّر أن الدعاء مفتوح في كل لحظة، وأقربه في السجود وبظهر الغيب.`,
    nextWindowLabel,
    minutesUntilNext,
    lastThirdStart12Ar,
    minutesUntilLastThird,
    isFridayHourNow: false,
    fridayHourNote,
  };
}

/**
 * Builds the authentic Sahih al-Bukhari Istikhara Dua with the user's specific matter
 * cleanly embedded inside both clauses (or default "هذا الأمر" if empty).
 */
export function buildPersonalizedIstikharaDua(rawMatter: string): string {
  const clean = rawMatter.trim();
  const phrase = clean ? `هَذَا الْأَمْرَ (${clean})` : 'هَذَا الْأَمْرَ';
  return `اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ؛ فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ ${phrase} خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ ${phrase} شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ.`;
}

export interface DuaJournalStats {
  total: number;
  answeredCount: number;
  pendingCount: number;
  answeredRatePct: number;
  pinnedCount: number;
  totalPersistenceTaps: number;
  longestPersistenceCount: number;
}

export function computeDuaJournalStats(
  entries: DuaJournalEntry[]
): DuaJournalStats {
  const total = entries.length;
  let answeredCount = 0;
  let pinnedCount = 0;
  let totalPersistenceTaps = 0;
  let longestPersistenceCount = 0;

  for (const e of entries) {
    if (e.answered) answeredCount += 1;
    if (e.pinned) pinnedCount += 1;
    const persistLen = e.persistedDates?.length ?? 0;
    totalPersistenceTaps += persistLen;
    if (persistLen > longestPersistenceCount) {
      longestPersistenceCount = persistLen;
    }
  }

  return {
    total,
    answeredCount,
    pendingCount: total - answeredCount,
    answeredRatePct: total > 0 ? Math.round((answeredCount / total) * 100) : 0,
    pinnedCount,
    totalPersistenceTaps,
    longestPersistenceCount,
  };
}

export function toggleJournalPersistToday(
  entry: DuaJournalEntry,
  todayCairo: string
): DuaJournalEntry {
  const existing = entry.persistedDates ?? [];
  const hasToday = existing.includes(todayCairo);
  const nextDates = hasToday
    ? existing.filter((d) => d !== todayCairo)
    : [...existing, todayCairo].sort();
  return {
    ...entry,
    persistedDates: nextDates,
  };
}

export function sortAndFilterJournalEntries(
  entries: DuaJournalEntry[],
  options: {
    statusFilter: 'all' | 'pending' | 'answered' | 'pinned';
    categoryFilter: 'all' | DuaJournalCategory;
    query: string;
  }
): DuaJournalEntry[] {
  const q = normalizeArabicForSearch(options.query);
  const filtered = entries.filter((e) => {
    if (options.statusFilter === 'answered' && !e.answered) return false;
    if (options.statusFilter === 'pending' && e.answered) return false;
    if (options.statusFilter === 'pinned' && !e.pinned) return false;
    if (
      options.categoryFilter !== 'all' &&
      (e.category ?? 'general') !== options.categoryFilter
    ) {
      return false;
    }
    if (!q) return true;
    const combined = normalizeArabicForSearch(
      `${e.text} ${e.hijriDate} ${e.gregorianDate} ${e.gratitudeNote ?? ''}`
    );
    return combined.includes(q);
  });

  return [...filtered].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function filterBelovedPeople(
  people: BelovedDuaPerson[],
  filter: 'all' | 'unprayed_today' | BelovedDuaRelation,
  todayCairo: string
): BelovedDuaPerson[] {
  if (filter === 'all') return people;
  if (filter === 'unprayed_today') {
    return people.filter((p) => !p.prayedDates.includes(todayCairo));
  }
  return people.filter((p) => p.relation === filter);
}

/**
 * Composes a structured, Sunnah-etiquette personal Dua opening with Praise +
 * Calling Allah by 1-3 chosen Names + Salawat + User's personal need + Closing.
 */
export function composeDuaWithAllahNames(
  selectedNames: NameOfAllah[],
  rawNeed: string
): string {
  const cleanNeed = rawNeed.trim();
  const namesList = selectedNames.slice(0, 3);
  const vocative =
    namesList.length > 0
      ? namesList
          .map((n) => `يَا ${n.name.replace(/^ال/, '').replace(/^ٱل/, '')}`)
          .join('، ')
      : 'يَا اللَّهُ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ';

  const coreRequest =
    cleanNeed.length > 0
      ? cleanNeed
      : 'أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَارْزُقْنِي مِنَ الْخَيْرِ كُلِّهِ عَاجِلِهِ وَآجِلِهِ';

  return `اللَّهُمَّ لَكَ الْحَمْدُ كَمَا يَنْبَغِي لِجَلَالِ وَجْهِكَ وَعَظِيمِ سُلْطَانِكَ، وَصَلِّ اللَّهُمَّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ. ${vocative}، أَسْأَلُكَ بِأَسْمَائِكَ الْحُسْنَى وَصِفَاتِكَ الْعُلَى أَنْ: ${coreRequest}. اللَّهُمَّ اسْتَجِبْ لِي بِرَحْمَتِكَ وَفَضْلِكَ، وَصَلِّ اللَّهُمَّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، آمِينَ.`;
}

export function getNameThemeKey(nameNumber: number): AllahNameThemeKey {
  for (const theme of ALLAH_NAME_THEMES) {
    if (theme.numbers.includes(nameNumber)) return theme.key;
  }
  return 'strength';
}

export function getNamesByTheme(
  names: NameOfAllah[],
  themeKey: 'all' | AllahNameThemeKey
): NameOfAllah[] {
  if (themeKey === 'all') return names;
  const theme = ALLAH_NAME_THEMES.find((t) => t.key === themeKey);
  if (!theme) return names;
  const set = new Set(theme.numbers);
  return names.filter((n) => set.has(n.number));
}

export interface RuqyahProgramProgressSummary {
  completedCount: number;
  durationDays: 7 | 21;
  pct: number;
  doneToday: boolean;
  streakDays: number;
  isFinished: boolean;
}

export function computeRuqyahProgramProgress(
  state: RuqyahProgramTrackerState,
  todayCairo: string
): RuqyahProgramProgressSummary {
  const uniqueDates = Array.from(new Set(state.completedDates)).sort();
  const completedCount = uniqueDates.length;
  const pct = Math.min(
    100,
    Math.round((completedCount / Math.max(1, state.durationDays)) * 100)
  );
  const doneToday = uniqueDates.includes(todayCairo);

  let streakDays = 0;
  let cursor = doneToday ? todayCairo : shiftDateString(todayCairo, -1);
  const set = new Set(uniqueDates);
  for (let i = 0; i < 365; i += 1) {
    if (!set.has(cursor)) break;
    streakDays += 1;
    cursor = shiftDateString(cursor, -1);
  }

  return {
    completedCount,
    durationDays: state.durationDays,
    pct,
    doneToday,
    streakDays,
    isFinished: completedCount >= state.durationDays,
  };
}

export const DEFAULT_RUQYAH_PROGRAM_TRACKER: RuqyahProgramTrackerState = {
  activeProgramId: 'daily_shield',
  durationDays: 7,
  completedDates: [],
};

export const DEFAULT_DAILY_DUA_WIRD = {
  duaIds: ['quranic-1', 'taysir-1', 'jawami-1', 'karb-1', 'family-1'],
  completedDate: undefined as string | undefined,
  completedIds: [] as string[],
};
