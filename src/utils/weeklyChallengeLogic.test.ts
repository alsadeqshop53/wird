import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUNNAH_CHALLENGE_TRACKS,
  loadWeeklyChallengeState,
  saveWeeklyChallengeState,
  toggleWeeklyChallengeDay,
  resetWeeklyChallengeTrack,
  getUpcomingSunnahFastingRadar,
  formatChallengeCompletionShare,
  type WeeklyChallengeState,
} from './weeklyChallengeLogic';

const freshState = (): WeeklyChallengeState => ({
  activeTrackId: 'fajr_duha',
  completedDaysByTrack: { fajr_duha: [], mulk_witr: [], dhikr_1000: [], salam_heart: [] },
});

test('sunnah tracks integrity: four unique tracks with complete Arabic copy', () => {
  assert.equal(SUNNAH_CHALLENGE_TRACKS.length, 4);
  const ids = new Set(SUNNAH_CHALLENGE_TRACKS.map((t) => t.id));
  assert.equal(ids.size, 4);
  for (const track of SUNNAH_CHALLENGE_TRACKS) {
    assert.ok(track.titleAr.trim().length > 0);
    assert.ok(track.subtitleAr.trim().length > 0);
    assert.ok(track.virtueAr.trim().length > 0);
  }
});

test('load defaults and save are safe without window', () => {
  const state = loadWeeklyChallengeState();
  assert.equal(state.activeTrackId, 'fajr_duha');
  for (const days of Object.values(state.completedDaysByTrack)) {
    assert.deepEqual(days, []);
  }
  assert.doesNotThrow(() => saveWeeklyChallengeState(freshState()));
});

test('day toggle: rejects invalid day numbers by reference, sorts valid ones', () => {
  const base = freshState();
  for (const bad of [0, 8, -1, 2.5, Number.NaN]) {
    assert.equal(toggleWeeklyChallengeDay(base, 'fajr_duha', bad), base);
  }

  let state = toggleWeeklyChallengeDay(base, 'fajr_duha', 3);
  assert.deepEqual(state.completedDaysByTrack.fajr_duha, [3]);
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 5);
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 4);
  assert.deepEqual(state.completedDaysByTrack.fajr_duha, [3, 4, 5]);
  // المسارات الأخرى معزولة تماماً
  assert.deepEqual(state.completedDaysByTrack.mulk_witr, []);
  state = toggleWeeklyChallengeDay(state, 'salam_heart', 7);
  assert.deepEqual(state.completedDaysByTrack.salam_heart, [7]);
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 3);
  assert.deepEqual(state.completedDaysByTrack.fajr_duha, [4, 5]);
});

test('track reset clears only the target track', () => {
  let state = toggleWeeklyChallengeDay(freshState(), 'dhikr_1000', 1);
  state = toggleWeeklyChallengeDay(state, 'dhikr_1000', 2);
  state = toggleWeeklyChallengeDay(state, 'mulk_witr', 6);
  state = resetWeeklyChallengeTrack(state, 'dhikr_1000');
  assert.deepEqual(state.completedDaysByTrack.dhikr_1000, []);
  assert.deepEqual(state.completedDaysByTrack.mulk_witr, [6]);
});

test('fasting radar: Monday/Thursday detection is exact on known dates', () => {
  // الخميس ١ يناير ٢٠٢٦
  const thursday = getUpcomingSunnahFastingRadar(new Date(Date.UTC(2026, 0, 1, 12)));
  assert.equal(thursday.nextMonThuDaysLeft, 0);
  assert.equal(thursday.isSunnahFastToday, true);
  assert.ok(thursday.todayFastBadgeAr !== null && thursday.todayFastBadgeAr.includes('الخميس'));

  // السبت ٣ يناير ٢٠٢٦ = ١٣ رجب (يوم أبيض) → شارة الأيام البيض وإن لم يكن اثنين/خميس
  const saturday = getUpcomingSunnahFastingRadar(new Date(Date.UTC(2026, 0, 3, 12)));
  assert.equal(saturday.nextMonThuDaysLeft, 2);
  assert.ok(saturday.nextMonThuLabelAr.includes('الاثنين'));
  assert.equal(saturday.isSunnahFastToday, true);
  assert.ok(saturday.todayFastBadgeAr !== null && saturday.todayFastBadgeAr.includes('الأيام البيض'));

  // الاثنين ٥ يناير
  const monday = getUpcomingSunnahFastingRadar(new Date(Date.UTC(2026, 0, 5, 12)));
  assert.equal(monday.nextMonThuDaysLeft, 0);
  assert.ok(monday.todayFastBadgeAr !== null && monday.todayFastBadgeAr.includes('الاثنين'));
});

test('fasting radar invariants hold for any date: ranges, consistency, labels', () => {
  for (const day of [1, 5, 9, 13, 17, 21, 25]) {
    const radar = getUpcomingSunnahFastingRadar(new Date(Date.UTC(2026, 0, day, 12)));
    assert.ok(radar.nextMonThuDaysLeft >= 0 && radar.nextMonThuDaysLeft <= 7);
    assert.ok(radar.nextWhiteDaysLeft >= 0 && radar.nextWhiteDaysLeft <= 32);
    assert.ok(radar.nextWhiteDayLabelAr.length > 0);
    assert.ok(radar.nextMonThuLabelAr.length > 0);
    const todayFast = radar.nextMonThuDaysLeft === 0 || radar.nextWhiteDaysLeft === 0;
    assert.equal(radar.isSunnahFastToday, todayFast);
    if (!todayFast) {
      assert.equal(radar.todayFastBadgeAr, null);
    }
  }
});

test('challenge completion share: counts in Arabic digits with track identity', () => {
  const track = SUNNAH_CHALLENGE_TRACKS[0];
  const share = formatChallengeCompletionShare(track, 5);
  assert.ok(share.includes(track.titleAr));
  assert.ok(share.includes('٥') && share.includes('٧ أيام'));
  assert.ok(share.includes(track.virtueAr));
  assert.ok(share.endsWith('من تطبيق «وِرد» — رفيقك اليومي للقرآن والأذكار'));
});
