import { convertGregorianToHijri } from './athkariEnhancementsLogic';
import { formatArabicNumber } from './wirdLogic';

export type SunnahChallengeTrackId =
  | 'fajr_duha'
  | 'mulk_witr'
  | 'dhikr_1000'
  | 'salam_heart';

export interface SunnahChallengeTrack {
  id: SunnahChallengeTrackId;
  titleAr: string;
  subtitleAr: string;
  dailyChecklistAr: string[];
  virtueAr: string;
}

export const SUNNAH_CHALLENGE_TRACKS: SunnahChallengeTrack[] = [
  {
    id: 'fajr_duha',
    titleAr: 'تحدّي الفجر والضحى',
    subtitleAr: 'بركة البكور وذمّة الله طوال النهار',
    dailyChecklistAr: [
      'صلاة الفجر في وقتها',
      'أذكار الصباح كاملة',
      'ركعتا الضحى (الأوّابين)',
    ],
    virtueAr: '«من صلى الصبح فهو في ذمة الله» — صحيح مسلم.',
  },
  {
    id: 'mulk_witr',
    titleAr: 'تحدّي المنجية والوتر',
    subtitleAr: 'ختام الليل بنور القرآن وحصن النوم',
    dailyChecklistAr: [
      'قراءة سورة الملك قبل النوم',
      'صلاة الوتر ولو ركعة واحدة',
      'أذكار النوم وسلامة الصدر',
    ],
    virtueAr: 'سورة الملك هي المانعة المنجية من عذاب القبر.',
  },
  {
    id: 'dhikr_1000',
    titleAr: 'تحدّي اللسان الذاكر',
    subtitleAr: 'عمارة الأوقات البينية بالباقيات الصالحات',
    dailyChecklistAr: [
      'التهليل (١٠٠ صباحاً و١٠٠ مساءً)',
      'الاستغفار والصلاة على النبي ﷺ (١٠٠+)',
      'سبحان الله وبحمده ١٠٠ مرة',
    ],
    virtueAr: '«لا يزال لسانك رطباً من ذكر الله» — رواه الترمذي.',
  },
  {
    id: 'salam_heart',
    titleAr: 'تحدّي القلب السليم والبرّ',
    subtitleAr: 'تزكية النفس والإحسان للأهل والناس',
    dailyChecklistAr: [
      'برّ الوالدين أو صلة رحم بكلمة طيبة',
      'صدقة يومية ولو يسيرة أو جبر خاطر',
      'ترك الغيبة والجدال والصفح قبل النوم',
    ],
    virtueAr: '«أثقل ما يوضع في الميزان يوم القيامة حسن الخلق».',
  },
];

export interface WeeklyChallengeState {
  activeTrackId: SunnahChallengeTrackId;
  completedDaysByTrack: Record<SunnahChallengeTrackId, number[]>;
}

const WEEKLY_CHALLENGE_STORAGE_KEY = 'wird_weekly_challenge_v1';

const EMPTY_COMPLETED: Record<SunnahChallengeTrackId, number[]> = {
  fajr_duha: [],
  mulk_witr: [],
  dhikr_1000: [],
  salam_heart: [],
};

export function loadWeeklyChallengeState(): WeeklyChallengeState {
  if (typeof window === 'undefined') {
    return {
      activeTrackId: 'fajr_duha',
      completedDaysByTrack: { ...EMPTY_COMPLETED },
    };
  }
  try {
    const raw = window.localStorage.getItem(WEEKLY_CHALLENGE_STORAGE_KEY);
    if (!raw) {
      return {
        activeTrackId: 'fajr_duha',
        completedDaysByTrack: { ...EMPTY_COMPLETED },
      };
    }
    const parsed = JSON.parse(raw) as Partial<WeeklyChallengeState>;
    const validIds = new Set(SUNNAH_CHALLENGE_TRACKS.map((t) => t.id));
    const activeTrackId: SunnahChallengeTrackId =
      parsed.activeTrackId && validIds.has(parsed.activeTrackId)
        ? parsed.activeTrackId
        : 'fajr_duha';

    const completedDaysByTrack: Record<SunnahChallengeTrackId, number[]> = {
      fajr_duha: [],
      mulk_witr: [],
      dhikr_1000: [],
      salam_heart: [],
    };
    for (const track of SUNNAH_CHALLENGE_TRACKS) {
      const arr = parsed.completedDaysByTrack?.[track.id];
      if (Array.isArray(arr)) {
        completedDaysByTrack[track.id] = Array.from(
          new Set(
            arr
              .map((n) => Number(n))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7)
          )
        ).sort((a, b) => a - b);
      }
    }
    return { activeTrackId, completedDaysByTrack };
  } catch {
    return {
      activeTrackId: 'fajr_duha',
      completedDaysByTrack: { ...EMPTY_COMPLETED },
    };
  }
}

export function saveWeeklyChallengeState(state: WeeklyChallengeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WEEKLY_CHALLENGE_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleWeeklyChallengeDay(
  state: WeeklyChallengeState,
  trackId: SunnahChallengeTrackId,
  dayNumber: number
): WeeklyChallengeState {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 7) {
    return state;
  }
  const current = state.completedDaysByTrack[trackId] ?? [];
  const exists = current.includes(dayNumber);
  const nextDays = exists
    ? current.filter((d) => d !== dayNumber)
    : [...current, dayNumber].sort((a, b) => a - b);

  return {
    ...state,
    completedDaysByTrack: {
      ...state.completedDaysByTrack,
      [trackId]: nextDays,
    },
  };
}

export function resetWeeklyChallengeTrack(
  state: WeeklyChallengeState,
  trackId: SunnahChallengeTrackId
): WeeklyChallengeState {
  return {
    ...state,
    completedDaysByTrack: {
      ...state.completedDaysByTrack,
      [trackId]: [],
    },
  };
}

export interface SunnahFastingRadar {
  isSunnahFastToday: boolean;
  todayFastBadgeAr: string | null;
  nextMonThuLabelAr: string;
  nextMonThuDaysLeft: number;
  nextWhiteDayLabelAr: string;
  nextWhiteDaysLeft: number;
}

/**
 * Computes offline the upcoming Sunnah fasting opportunities:
 * Monday/Thursday and the White Days (13, 14, 15 Hijri).
 */
export function getUpcomingSunnahFastingRadar(
  referenceDate: Date = new Date()
): SunnahFastingRadar {
  const y = referenceDate.getUTCFullYear();
  const m = referenceDate.getUTCMonth() + 1;
  const d = referenceDate.getUTCDate();
  const baseUtc = Date.UTC(y, m - 1, d, 12, 0, 0);

  let nextMonThuDaysLeft = 0;
  let nextMonThuName = 'الاثنين';
  for (let offset = 0; offset <= 7; offset += 1) {
    const dt = new Date(baseUtc + offset * 86_400_000);
    const dow = dt.getUTCDay();
    if (dow === 1 || dow === 4) {
      nextMonThuDaysLeft = offset;
      nextMonThuName = dow === 1 ? 'الاثنين' : 'الخميس';
      break;
    }
  }

  let nextWhiteDaysLeft = 0;
  let nextWhiteMonthAr = '';
  let todayIsWhiteDay = false;
  for (let offset = 0; offset <= 32; offset += 1) {
    const dt = new Date(baseUtc + offset * 86_400_000);
    const hijri = convertGregorianToHijri(
      dt.getUTCFullYear(),
      dt.getUTCMonth() + 1,
      dt.getUTCDate()
    );
    if (hijri.day >= 13 && hijri.day <= 15) {
      nextWhiteDaysLeft = offset;
      nextWhiteMonthAr = hijri.monthNameAr;
      if (offset === 0) todayIsWhiteDay = true;
      break;
    }
  }

  const todayIsMonThu = nextMonThuDaysLeft === 0;
  const isSunnahFastToday = todayIsMonThu || todayIsWhiteDay;

  let todayFastBadgeAr: string | null = null;
  if (todayIsMonThu && todayIsWhiteDay) {
    todayFastBadgeAr = `اليوم يجمع سنّتين: ${nextMonThuName} والأيام البيض!`;
  } else if (todayIsWhiteDay) {
    todayFastBadgeAr = `اليوم من الأيام البيض المباركة (${nextWhiteMonthAr})`;
  } else if (todayIsMonThu) {
    todayFastBadgeAr = `اليوم يوم ${nextMonThuName} — تُعرض فيه الأعمال على الله`;
  }

  const nextMonThuLabelAr =
    nextMonThuDaysLeft === 0
      ? `اليوم (${nextMonThuName})`
      : nextMonThuDaysLeft === 1
        ? `غداً (${nextMonThuName})`
        : `${nextMonThuName} بعد ${formatArabicNumber(nextMonThuDaysLeft)} أيام`;

  const nextWhiteDayLabelAr =
    nextWhiteDaysLeft === 0
      ? `اليوم (${nextWhiteMonthAr})`
      : nextWhiteDaysLeft === 1
        ? `غداً (١٣ ${nextWhiteMonthAr})`
        : `بعد ${formatArabicNumber(nextWhiteDaysLeft)} يوماً (${nextWhiteMonthAr})`;

  return {
    isSunnahFastToday,
    todayFastBadgeAr,
    nextMonThuLabelAr,
    nextMonThuDaysLeft,
    nextWhiteDayLabelAr,
    nextWhiteDaysLeft,
  };
}

export function formatChallengeCompletionShare(
  track: SunnahChallengeTrack,
  completedCount: number
): string {
  return [
    `🏆 بفضل الله وتوفيقه أتممتُ ${formatArabicNumber(completedCount)} من ٧ أيام في «${track.titleAr}»`,
    '',
    `✨ ${track.subtitleAr}`,
    `🌿 ${track.virtueAr}`,
    '',
    'من تطبيق «وِرد» — رفيقك اليومي للقرآن والأذكار',
  ].join('\n');
}
