import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUNNAH_CHALLENGE_TRACKS,
  toggleWeeklyChallengeDay,
  resetWeeklyChallengeTrack,
  getUpcomingSunnahFastingRadar,
  formatChallengeCompletionShare,
  type WeeklyChallengeState,
} from './weeklyChallengeLogic';
import { INSTANT_MOMENT_ADHKAR } from '../data/instantMomentDhikrData';
import { KHUSHU_CHANNELS, KHUSHU_PRESETS } from './khushuAmbientAudio';

test('SUNNAH_CHALLENGE_TRACKS provides 4 distinct structured 7-day tracks', () => {
  assert.equal(SUNNAH_CHALLENGE_TRACKS.length, 4);
  const ids = new Set(SUNNAH_CHALLENGE_TRACKS.map((t) => t.id));
  assert.equal(ids.size, 4);
  for (const track of SUNNAH_CHALLENGE_TRACKS) {
    assert.ok(track.titleAr.trim().length > 3);
    assert.ok(track.subtitleAr.trim().length > 5);
    assert.ok(track.dailyChecklistAr.length >= 3);
    assert.ok(track.virtueAr.trim().length > 5);
  }
});

test('toggleWeeklyChallengeDay toggles sorted days 1..7 and ignores out-of-range days', () => {
  let state: WeeklyChallengeState = {
    activeTrackId: 'fajr_duha',
    completedDaysByTrack: {
      fajr_duha: [],
      mulk_witr: [],
      dhikr_1000: [],
      salam_heart: [],
    },
  };

  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 3);
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 1);
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 7);
  assert.deepEqual(state.completedDaysByTrack.fajr_duha, [1, 3, 7]);

  // Toggle off day 3
  state = toggleWeeklyChallengeDay(state, 'fajr_duha', 3);
  assert.deepEqual(state.completedDaysByTrack.fajr_duha, [1, 7]);

  // Out-of-range and non-integer inputs are ignored safely
  const unchanged1 = toggleWeeklyChallengeDay(state, 'fajr_duha', 0);
  const unchanged2 = toggleWeeklyChallengeDay(state, 'fajr_duha', 8);
  const unchanged3 = toggleWeeklyChallengeDay(state, 'fajr_duha', 2.5);
  assert.deepEqual(unchanged1.completedDaysByTrack.fajr_duha, [1, 7]);
  assert.deepEqual(unchanged2.completedDaysByTrack.fajr_duha, [1, 7]);
  assert.deepEqual(unchanged3.completedDaysByTrack.fajr_duha, [1, 7]);
});

test('resetWeeklyChallengeTrack resets only the targeted track without affecting others', () => {
  const initial: WeeklyChallengeState = {
    activeTrackId: 'fajr_duha',
    completedDaysByTrack: {
      fajr_duha: [1, 2, 3],
      mulk_witr: [1, 4],
      dhikr_1000: [],
      salam_heart: [],
    },
  };

  const reset = resetWeeklyChallengeTrack(initial, 'fajr_duha');
  assert.deepEqual(reset.completedDaysByTrack.fajr_duha, []);
  assert.deepEqual(reset.completedDaysByTrack.mulk_witr, [1, 4]);
});

test('formatChallengeCompletionShare includes track title, progress count, and app signature', () => {
  const track = SUNNAH_CHALLENGE_TRACKS[0];
  const shareText = formatChallengeCompletionShare(track, 7);
  assert.ok(shareText.includes(track.titleAr));
  assert.ok(shareText.includes('٧'));
  assert.ok(shareText.includes('وِرد'));
});

test('getUpcomingSunnahFastingRadar detects Monday, Thursday, and upcoming White Days offline', () => {
  // 2026-12-28 is a Monday
  const monday = new Date('2026-12-28T12:00:00Z');
  const monRadar = getUpcomingSunnahFastingRadar(monday);
  assert.equal(monRadar.isSunnahFastToday, true);
  assert.equal(monRadar.nextMonThuDaysLeft, 0);
  assert.ok(monRadar.nextMonThuLabelAr.includes('الاثنين'));
  assert.ok(monRadar.todayFastBadgeAr && monRadar.todayFastBadgeAr.includes('الاثنين'));

  // 2026-12-29 is a Tuesday -> next Mon/Thu is Thursday (2 days left)
  const tuesday = new Date('2026-12-29T12:00:00Z');
  const tueRadar = getUpcomingSunnahFastingRadar(tuesday);
  assert.equal(tueRadar.nextMonThuDaysLeft, 2);
  assert.ok(tueRadar.nextMonThuLabelAr.includes('الخميس'));
  assert.ok(tueRadar.nextWhiteDaysLeft >= 0 && tueRadar.nextWhiteDaysLeft <= 31);
  assert.ok(tueRadar.nextWhiteDayLabelAr.length > 0);
});

test('INSTANT_MOMENT_ADHKAR provides 12 distinct real-life moments with complete content', () => {
  assert.equal(INSTANT_MOMENT_ADHKAR.length, 12);
  const ids = new Set(INSTANT_MOMENT_ADHKAR.map((m) => m.id));
  assert.equal(ids.size, 12);
  for (const moment of INSTANT_MOMENT_ADHKAR) {
    assert.ok(moment.shortLabel.trim().length > 1);
    assert.ok(moment.title.trim().length > 3);
    assert.ok(moment.text.trim().length > 10);
    assert.ok(moment.source.trim().length > 2);
    assert.ok(moment.virtue.trim().length > 5);
    assert.ok(moment.repeatTarget >= 1);
  }
});

test('KHUSHU_CHANNELS and KHUSHU_PRESETS have valid 4-channel soundscape definitions', () => {
  assert.equal(KHUSHU_CHANNELS.length, 4);
  assert.equal(KHUSHU_PRESETS.length, 4);
  const channelIds = KHUSHU_CHANNELS.map((c) => c.id);
  for (const preset of KHUSHU_PRESETS) {
    assert.ok(preset.labelAr.trim().length > 2);
    for (const chId of channelIds) {
      const val = preset.levels[chId];
      assert.equal(typeof val, 'number');
      assert.ok(val >= 0 && val <= 100);
    }
  }
});
