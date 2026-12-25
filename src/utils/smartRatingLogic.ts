/**
 * منطق طلب التقييم الذكي — الجناح الثامن (الانضمام والاحتفاظ)
 *
 * القاعدة: لا نسأل إلا من استخدم وِرد فعلاً (سلسلة ≥ 4 أيام)،
 * مرتين على الأكثر في عمر التطبيق، وبفاصل لا يقل عن 7 أيام،
 * وأي تقييم يقدّمه المستخدم يوقف الأسئلة نهائياً.
 */
export interface RatingPromptState {
  shownCount: number;
  lastShownAt: number | null;
  rating: number | null;
  lastNote: string | null;
  dismissedForever: boolean;
}

export const DEFAULT_RATING_STATE: RatingPromptState = {
  shownCount: 0,
  lastShownAt: null,
  rating: null,
  lastNote: null,
  dismissedForever: false,
};

export const RATING_MIN_STREAK_DAYS = 4;
export const RATING_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
export const RATING_MAX_SHOWS = 2;

/** يقرأ الحالة من localStorage بأمان تام — أي فساد يعيد الافتراضي. */
export function parseRatingState(raw: unknown): RatingPromptState {
  try {
    if (typeof raw === 'string') {
      raw = JSON.parse(raw);
    }
    if (typeof raw !== 'object' || raw === null) return DEFAULT_RATING_STATE;
    const obj = raw as Record<string, unknown>;
    return {
      shownCount:
        typeof obj.shownCount === 'number' && Number.isFinite(obj.shownCount)
          ? Math.max(0, Math.floor(obj.shownCount))
          : 0,
      lastShownAt:
        typeof obj.lastShownAt === 'number' && Number.isFinite(obj.lastShownAt)
          ? obj.lastShownAt
          : null,
      rating:
        typeof obj.rating === 'number' &&
        obj.rating >= 1 &&
        obj.rating <= 5
          ? Math.floor(obj.rating)
          : null,
      lastNote:
        typeof obj.lastNote === 'string' && obj.lastNote.trim().length > 0
          ? obj.lastNote.trim().slice(0, 200)
          : null,
      dismissedForever: obj.dismissedForever === true,
    };
  } catch {
    return DEFAULT_RATING_STATE;
  }
}

export function shouldShowRatingPrompt(
  state: RatingPromptState,
  options: { streakDays: number; now: number }
): boolean {
  if (state.dismissedForever) return false;
  if (state.shownCount >= RATING_MAX_SHOWS) return false;
  if (options.streakDays < RATING_MIN_STREAK_DAYS) return false;
  if (
    state.lastShownAt !== null &&
    options.now - state.lastShownAt < RATING_COOLDOWN_MS
  ) {
    return false;
  }
  return true;
}

export function applyRatingSeen(
  state: RatingPromptState,
  now: number
): RatingPromptState {
  return {
    ...state,
    shownCount: state.shownCount + 1,
    lastShownAt: now,
  };
}

export function applyRatingSubmitted(
  state: RatingPromptState,
  stars: number,
  note: string | null
): RatingPromptState {
  const safeStars = Math.min(5, Math.max(1, Math.floor(stars)));
  return {
    ...state,
    rating: safeStars,
    lastNote:
      typeof note === 'string' && note.trim().length > 0
        ? note.trim().slice(0, 200)
        : null,
    dismissedForever: true,
  };
}
