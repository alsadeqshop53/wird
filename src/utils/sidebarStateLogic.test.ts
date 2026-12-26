import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIDEBAR_STATE_KEY,
  parseSidebarPersistedState,
  rankSidebarChapters,
  recordSidebarUsage,
  toggleSidebarPin,
  type SidebarPersistedState,
} from './sidebarStateLogic';

const PAGES = ['a', 'b', 'c', 'd'];

function base(): SidebarPersistedState {
  return { pinnedPageIds: [], usageCounts: {} };
}

test('corrupt, hostile or partial state always reduces to a safe shape', () => {
  for (const raw of [null, undefined, 42, 'x', [], {}, { pinnedPageIds: 'x' }]) {
    assert.deepEqual(parseSidebarPersistedState(raw, PAGES), base());
  }
  // معرفات غير معروفة تُساق، التكرارات تُدمج، السقف يُحترم
  const parsed = parseSidebarPersistedState(
    {
      pinnedPageIds: ['a', 'a', 'zzz', 'b', 5, 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
      usageCounts: { a: 5, b: -3, c: 0, d: 1.7, zzz: 9, e: Number.NaN },
    },
    PAGES
  );
  assert.deepEqual(parsed.pinnedPageIds.slice(0, 4), ['a', 'b', 'c', 'd']);
  assert.ok(parsed.pinnedPageIds.length <= 12);
  assert.deepEqual(parsed.usageCounts, { a: 5, d: 2 });
});

test('pin toggle adds and removes, honoring the cap and validity', () => {
  let state = base();
  state = toggleSidebarPin(state, 'a', PAGES);
  state = toggleSidebarPin(state, 'b', PAGES);
  assert.deepEqual(state.pinnedPageIds, ['a', 'b']);
  state = toggleSidebarPin(state, 'a', PAGES);
  assert.deepEqual(state.pinnedPageIds, ['b']);
  assert.equal(toggleSidebarPin(state, 'zzz', PAGES), state);
});

test('usage increments and clamps, invalid ids ignored', () => {
  let state = base();
  state = recordSidebarUsage(state, 'a', PAGES);
  state = recordSidebarUsage(state, 'a', PAGES);
  assert.equal(state.usageCounts.a, 2);
  assert.equal(recordSidebarUsage(state, 'zzz', PAGES), state);
  const clamped = recordSidebarUsage(
    { pinnedPageIds: [], usageCounts: { a: 999 } },
    'a',
    PAGES
  );
  assert.equal(clamped.usageCounts.a, 999);
});

test('ranking: pins dominate, then usage, then authored order (stable)', () => {
  const chapters = [
    { chapterId: 'ch1', pageIds: ['a'] },
    { chapterId: 'ch2', pageIds: ['b', 'c'] },
    { chapterId: 'ch3', pageIds: ['d'] },
  ];
  // الحالة الفارغة → الترتيب المؤلف يبقى
  assert.deepEqual(rankSidebarChapters(base(), chapters), ['ch1', 'ch2', 'ch3']);
  // تثبيت صفحة في ch3 يصعد بها للمقدمة
  const pinned = { pinnedPageIds: ['d'], usageCounts: {} };
  assert.deepEqual(rankSidebarChapters(pinned, chapters)[0], 'ch3');
  // استخدام بلا تثبيت يرفع ch2 فوق ch1
  const used = { pinnedPageIds: [], usageCounts: { b: 3, c: 2 } };
  const ranked = rankSidebarChapters(used, chapters);
  assert.equal(ranked[0], 'ch2');
  // التعادل يحفظ الترتيب المؤلف
  const tied = { pinnedPageIds: ['a', 'b'], usageCounts: {} };
  assert.deepEqual(rankSidebarChapters(tied, chapters), ['ch1', 'ch2', 'ch3']);
});

test('storage key contract', () => {
  assert.equal(SIDEBAR_STATE_KEY, 'wird_sidebar_state_v1');
});
