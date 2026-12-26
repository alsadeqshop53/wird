import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_RATING_STATE,
  parseRatingState,
  shouldShowRatingPrompt,
  applyRatingSeen,
  applyRatingSubmitted,
  RATING_MAX_SHOWS,
} from './smartRatingLogic';

const DAY = 24 * 60 * 60 * 1000;

test('parseRatingState survives corrupted storage safely', () => {
  assert.deepEqual(parseRatingState(null), DEFAULT_RATING_STATE);
  assert.deepEqual(parseRatingState('not-json{{'), DEFAULT_RATING_STATE);
  const weird = parseRatingState(
    JSON.stringify({ shownCount: 9.7, lastShownAt: 'x', rating: 12, dismissedForever: 'yes' })
  );
  assert.equal(weird.shownCount, 9);
  assert.equal(weird.lastShownAt, null);
  assert.equal(weird.rating, null);
  assert.equal(weird.dismissedForever, false);
});

test('prompt only reaches real users: streak gate, twice lifetime, 7-day cooldown', () => {
  const fresh = DEFAULT_RATING_STATE;
  assert.equal(shouldShowRatingPrompt(fresh, { streakDays: 3, now: 1000 }), false);
  assert.equal(shouldShowRatingPrompt(fresh, { streakDays: 4, now: 1000 }), true);

  const seen = applyRatingSeen(fresh, 1000);
  assert.equal(seen.shownCount, 1);
  assert.equal(shouldShowRatingPrompt(seen, { streakDays: 9, now: 1000 + 3 * DAY }), false);
  assert.equal(shouldShowRatingPrompt(seen, { streakDays: 9, now: 1000 + 7 * DAY }), true);

  const twice = applyRatingSeen(seen, 1000 + 7 * DAY);
  assert.equal(twice.shownCount, 2);
  assert.equal(shouldShowRatingPrompt(twice, { streakDays: 20, now: 1000 + 90 * DAY }), false);
  assert.equal(RATING_MAX_SHOWS, 2);

  const done = applyRatingSubmitted(twice, 5, 'تطبيق يريح القلب');
  assert.equal(done.dismissedForever, true);
  assert.equal(done.rating, 5);
  assert.equal(shouldShowRatingPrompt(done, { streakDays: 50, now: 1000 + 365 * DAY }), false);
});

test('dismissedForever alone silences the prompt', () => {
  const silenced = parseRatingState(
    JSON.stringify({ dismissedForever: true, shownCount: 0 })
  );
  assert.equal(shouldShowRatingPrompt(silenced, { streakDays: 30, now: 5000 }), false);
});

test('submitted stars clamp to 1-5 and notes trim to 200 chars', () => {
  const low = applyRatingSubmitted(DEFAULT_RATING_STATE, 0, null);
  assert.equal(low.rating, 1);
  const high = applyRatingSubmitted(DEFAULT_RATING_STATE, 9, '   '.repeat(3) + 'ا'.repeat(300));
  assert.equal(high.rating, 5);
  assert.ok((high.lastNote ?? '').length <= 200);
});
