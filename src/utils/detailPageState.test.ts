import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DETAIL_PROGRESS_KEY,
  countTodayCompletions,
  getDayKeyCairo,
  isDetailDoneToday,
  parseDetailProgress,
  toggleDetailDoneToday,
} from './detailPageState';

const DETAILS = ['a', 'b', 'c'];

test('Cairo day key crosses midnight correctly (UTC 22:30 is tomorrow in Cairo)', () => {
  assert.equal(
    getDayKeyCairo(new Date('2026-12-27T22:30:00Z'), 'Africa/Cairo'),
    '2026-12-28'
  );
  assert.equal(
    getDayKeyCairo(new Date('2026-12-27T00:30:00Z'), 'Africa/Cairo'),
    '2026-12-27'
  );
  assert.equal(
    getDayKeyCairo(new Date('2026-12-27T21:30:00Z'), 'Africa/Cairo'),
    '2026-12-27'
  );
});

test('hostile or partial progress always reduces to a safe shape', () => {
  for (const raw of [null, undefined, 7, 'x', [], { completions: 'no' }]) {
    assert.deepEqual(parseDetailProgress(raw, DETAILS), { completions: {} });
  }
  const parsed = parseDetailProgress(
    {
      completions: {
        a: '2026-12-27',
        b: 'bad-key',
        c: 42,
        zzz: '2026-12-27',
        e: '9999-99-99',
      },
    },
    DETAILS
  );
  assert.deepEqual(parsed.completions, { a: '2026-12-27' });
});

test('toggle marks today and unmarks the same day only', () => {
  const now = new Date('2026-12-27T10:00:00Z');
  let state = parseDetailProgress(null, DETAILS);
  state = toggleDetailDoneToday(state, 'a', DETAILS, now);
  assert.equal(isDetailDoneToday(state, 'a', now), true);
  state = toggleDetailDoneToday(state, 'a', DETAILS, now);
  assert.equal(isDetailDoneToday(state, 'a', now), false);
  // معرف غير معروف يُتجاهل بهدوء
  assert.equal(toggleDetailDoneToday(state, 'zzz', DETAILS, now), state);
});

test('yesterday completion does not leak into today', () => {
  const yesterday = new Date('2026-12-26T10:00:00Z');
  const today = new Date('2026-12-27T10:00:00Z');
  let state = parseDetailProgress(null, DETAILS);
  state = toggleDetailDoneToday(state, 'a', DETAILS, yesterday);
  assert.equal(isDetailDoneToday(state, 'a', today), false);
  assert.equal(countTodayCompletions(state, DETAILS, today), 0);
  assert.equal(countTodayCompletions(state, DETAILS, yesterday), 1);
});

test('countTodayCompletions counts only today across all details', () => {
  const now = new Date('2026-12-27T10:00:00Z');
  let state = parseDetailProgress(null, DETAILS);
  state = toggleDetailDoneToday(state, 'a', DETAILS, now);
  state = toggleDetailDoneToday(state, 'b', DETAILS, now);
  assert.equal(countTodayCompletions(state, DETAILS, now), 2);
});

test('storage key contract', () => {
  assert.equal(DETAIL_PROGRESS_KEY, 'wird_detail_progress_v1');
});
