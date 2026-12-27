/**
 * Daily completion state for detail pages — on-device only. Every detail
 * page carries a «أنجزته اليوم» toggle keyed by the Cairo calendar day, so
 * the commitment renews every dawn without any server or identity.
 */

export const DETAIL_PROGRESS_KEY = 'wird_detail_progress_v1';

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

import { DEVICE_TIMEZONE } from './deviceTimezone';

export function getDayKeyCairo(
  now: Date = new Date(),
  /** المنطقة الزمنية الحقيقية للجهاز افتراضيًا؛ الاختبارات تثبّت القاهرة صراحة */
  timeZone: string = DEVICE_TIMEZONE
): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export interface DetailProgressState {
  /** detailId → آخر يوم إنجاز بصيغة YYYY-MM-DD (بتوقيت القاهرة) */
  completions: Record<string, string>;
}

export function parseDetailProgress(
  raw: unknown,
  validDetailIds: readonly string[]
): DetailProgressState {
  const valid = new Set(validDetailIds);
  if (typeof raw !== 'object' || raw === null) {
    return { completions: {} };
  }
  const record = (raw as Record<string, unknown>).completions;
  if (typeof record !== 'object' || record === null) {
    return { completions: {} };
  }
  const completions: Record<string, string> = {};
  for (const [key, value] of Object.entries(
    record as Record<string, unknown>
  )) {
    if (
      valid.has(key) &&
      typeof value === 'string' &&
      DAY_KEY_PATTERN.test(value)
    ) {
      completions[key] = value;
    }
  }
  return { completions };
}

export function isDetailDoneOnDay(
  state: DetailProgressState,
  detailId: string,
  dayKey: string
): boolean {
  return state.completions[detailId] === dayKey;
}

export function isDetailDoneToday(
  state: DetailProgressState,
  detailId: string,
  now: Date = new Date()
): boolean {
  return isDetailDoneOnDay(state, detailId, getDayKeyCairo(now));
}

export function toggleDetailDoneToday(
  state: DetailProgressState,
  detailId: string,
  validDetailIds: readonly string[],
  now: Date = new Date()
): DetailProgressState {
  if (!validDetailIds.includes(detailId)) return state;
  const dayKey = getDayKeyCairo(now);
  const completions = { ...state.completions };
  if (completions[detailId] === dayKey) {
    delete completions[detailId];
  } else {
    completions[detailId] = dayKey;
  }
  return { completions };
}

export function countTodayCompletions(
  state: DetailProgressState,
  validDetailIds: readonly string[],
  now: Date = new Date()
): number {
  const dayKey = getDayKeyCairo(now);
  return validDetailIds.filter(
    (detailId) => state.completions[detailId] === dayKey
  ).length;
}
