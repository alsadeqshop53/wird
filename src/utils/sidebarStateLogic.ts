/**
 * On-device sidebar state: pins, custom ordering score, and usage counts.
 * 100% local (localStorage) — nothing leaves the phone. Corrupt or hostile
 * values are always reduced to a safe shape.
 */

export const SIDEBAR_STATE_KEY = 'wird_sidebar_state_v1';

const MAX_PINS = 12;
const MAX_USAGE_VALUE = 999;

export interface SidebarPersistedState {
  pinnedPageIds: string[];
  usageCounts: Record<string, number>;
}

export function parseSidebarPersistedState(
  raw: unknown,
  validPageIds: readonly string[]
): SidebarPersistedState {
  const valid = new Set(validPageIds);
  if (typeof raw !== 'object' || raw === null) {
    return { pinnedPageIds: [], usageCounts: {} };
  }
  const record = raw as Record<string, unknown>;

  const pinned: string[] = Array.isArray(record.pinnedPageIds)
    ? [...new Set(record.pinnedPageIds.filter((id): id is string => typeof id === 'string' && valid.has(id)))]
    : [];

  const usageRaw =
    typeof record.usageCounts === 'object' && record.usageCounts !== null
      ? (record.usageCounts as Record<string, unknown>)
      : {};
  const usageCounts: Record<string, number> = {};
  for (const [key, value] of Object.entries(usageRaw)) {
    if (
      valid.has(key) &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      value > 0
    ) {
      usageCounts[key] = Math.min(MAX_USAGE_VALUE, Math.round(value));
    }
  }

  return {
    pinnedPageIds: pinned.slice(0, MAX_PINS),
    usageCounts,
  };
}

export function toggleSidebarPin(
  state: SidebarPersistedState,
  pageId: string,
  validPageIds: readonly string[]
): SidebarPersistedState {
  if (!validPageIds.includes(pageId)) return state;
  const pinnedPageIds = state.pinnedPageIds.includes(pageId)
    ? state.pinnedPageIds.filter((id) => id !== pageId)
    : [...state.pinnedPageIds, pageId].slice(0, MAX_PINS);
  return { ...state, pinnedPageIds };
}

/**
 * حفظ ترتيب جديد للمثبّتات بعد السحب والإفلات — يفلتر المعرفات غير الصالحة
 * ويحافظ على الحد الأقصى، فلا يتجاوز السحب حدود الأمان أبدًا.
 */
export function setPinnedPageOrder(
  state: SidebarPersistedState,
  orderedIds: readonly string[],
  validPageIds: readonly string[]
): SidebarPersistedState {
  const valid = new Set(validPageIds);
  const deduped = [...new Set(orderedIds.filter((id) => valid.has(id)))];
  // المثبّتات التي لم تمر عبر السحب تحتفظ بمكانها في نهاية الترتيب
  const rest = state.pinnedPageIds.filter((id) => !deduped.includes(id));
  return { ...state, pinnedPageIds: [...deduped, ...rest].slice(0, MAX_PINS) };
}

export const SIDEBAR_MAX_PINS = MAX_PINS;

export function recordSidebarUsage(
  state: SidebarPersistedState,
  pageId: string,
  validPageIds: readonly string[]
): SidebarPersistedState {
  if (!validPageIds.includes(pageId)) return state;
  const next = (state.usageCounts[pageId] ?? 0) + 1;
  return {
    ...state,
    usageCounts: {
      ...state.usageCounts,
      [pageId]: Math.min(MAX_USAGE_VALUE, next),
    },
  };
}

export interface SidebarRankInput {
  chapterId: string;
  pageIds: readonly string[];
}

/**
 * Chapter ranking: pinned pages dominate, then genuine usage, then the
 * authored order — so the list always feels alive yet never chaotic.
 */
export function rankSidebarChapters(
  state: SidebarPersistedState,
  chapters: readonly SidebarRankInput[]
): string[] {
  return chapters
    .map((chapter, index) => {
      const pinnedCount = chapter.pageIds.filter((pageId) =>
        state.pinnedPageIds.includes(pageId)
      ).length;
      const usageSum = chapter.pageIds.reduce(
        (sum, pageId) => sum + (state.usageCounts[pageId] ?? 0),
        0
      );
      return {
        chapterId: chapter.chapterId,
        index,
        score: pinnedCount * 100 + Math.min(50, usageSum),
      };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.chapterId);
}
