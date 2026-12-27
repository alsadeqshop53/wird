import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCairoPrayerTimes,
  getNextCairoPrayer,
} from './cairoPrayerTimes';

test('calculateCairoPrayerTimes computes strictly ordered valid Cairo prayer times', () => {
  const winterDate = new Date('2026-12-18T10:00:00Z'); // Dec 18 Cairo
  const schedule = calculateCairoPrayerTimes(winterDate);

  assert.equal(schedule.cairoDate, '2026-12-18');
  assert.equal(schedule.prayers.length, 6);

  const [fajr, sunrise, dhuhr, asr, maghrib, isha] = schedule.prayers;
  assert.ok(fajr.minutesFromMidnight < sunrise.minutesFromMidnight);
  assert.ok(sunrise.minutesFromMidnight < dhuhr.minutesFromMidnight);
  assert.ok(dhuhr.minutesFromMidnight < asr.minutesFromMidnight);
  assert.ok(asr.minutesFromMidnight < maghrib.minutesFromMidnight);
  assert.ok(maghrib.minutesFromMidnight < isha.minutesFromMidnight);

  // Sanity range for December in Cairo (UTC+2):
  // Fajr ~05:10-05:30, Dhuhr ~11:50-12:05, Maghrib ~16:50-17:15
  assert.ok(fajr.minutesFromMidnight >= 4 * 60 + 50 && fajr.minutesFromMidnight <= 5 * 60 + 40);
  assert.ok(dhuhr.minutesFromMidnight >= 11 * 60 + 40 && dhuhr.minutesFromMidnight <= 12 * 60 + 15);
  assert.ok(maghrib.minutesFromMidnight >= 16 * 60 + 45 && maghrib.minutesFromMidnight <= 17 * 60 + 20);
});

test('getNextCairoPrayer returns upcoming prayer and valid countdown', () => {
  // 10:00 UTC => 12:00 Cairo (around Dhuhr, before Asr)
  const now = new Date('2026-12-18T10:30:00Z'); // 12:30 Cairo
  const schedule = calculateCairoPrayerTimes(now);
  const next = getNextCairoPrayer(schedule, now, 'Africa/Cairo');

  assert.equal(next.nextPrayer.key, 'asr');
  assert.ok(next.remainingSeconds > 0);
  assert.match(next.formattedCountdown, /^\d{2}:\d{2}:\d{2}$/);
});

test('getNextCairoPrayer wraps to Fajr after Isha', () => {
  // 21:00 UTC => 23:00 Cairo (well past Isha)
  const lateNight = new Date('2026-12-18T21:00:00Z');
  const schedule = calculateCairoPrayerTimes(lateNight);
  const next = getNextCairoPrayer(schedule, lateNight, 'Africa/Cairo');

  assert.equal(next.nextPrayer.key, 'fajr');
  assert.ok(next.remainingSeconds > 4 * 3600);
});
