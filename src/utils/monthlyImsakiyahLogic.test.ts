import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMinutesToArabic12,
  generateMonthlyImsakiyah,
  getLocalTimeSnapshot,
  getLiveBlessedWindowStatus,
  formatWeeklyImsakiyahForShare,
} from './monthlyImsakiyahLogic';
import { DEFAULT_PRAYER_LOCATION } from './companionToolsLogic';
import type { CairoPrayerSchedule } from '../types/wird';

test('minutes → Arabic 12h clock: normalization, midnight noon, padding', () => {
  assert.equal(formatMinutesToArabic12(0), '١٢:٠٠ ص');
  assert.equal(formatMinutesToArabic12(480), '٨:٠٠ ص');
  assert.equal(formatMinutesToArabic12(720), '١٢:٠٠ م');
  assert.equal(formatMinutesToArabic12(789), '١:٠٩ م');
  assert.equal(formatMinutesToArabic12(1385), '١١:٠٥ م');
  assert.equal(formatMinutesToArabic12(1439), '١١:٥٩ م');
  assert.equal(formatMinutesToArabic12(1440), '١٢:٠٠ ص');
  assert.equal(formatMinutesToArabic12(-60), '١١:٠٠ م');
  assert.equal(formatMinutesToArabic12(1500), '١:٠٠ ص');
});

test('local time snapshot reads the requested timezone (UTC and Cairo)', () => {
  const utc = getLocalTimeSnapshot('UTC', new Date(Date.UTC(2026, 0, 2, 3, 30)));
  assert.equal(utc.nowMinutes, 210);
  assert.equal(utc.isFriday, true); // ٢ يناير ٢٠٢٦ جمعة

  const cairo = getLocalTimeSnapshot('Africa/Cairo', new Date(Date.UTC(2026, 0, 2, 3, 30)));
  assert.equal(cairo.nowMinutes, 330); // توقيت القاهرة شتاءً = UTC+2
  assert.equal(cairo.isFriday, true);

  const fallback = getLocalTimeSnapshot('Not/ARealZone', new Date(2026, 0, 2, 5, 30));
  assert.ok(Number.isInteger(fallback.nowMinutes));
  assert.equal(typeof fallback.isFriday, 'boolean');
});

function buildSchedule(entries: Array<[string, string, number]>): CairoPrayerSchedule {
  return {
    cairoDate: '2026-01-01',
    prayers: entries.map(([key, nameAr, minutesFromMidnight]) => ({
      key: key as never,
      nameAr,
      minutesFromMidnight,
      formatted24: `${String(Math.floor(minutesFromMidnight / 60)).padStart(2, '0')}:${String(minutesFromMidnight % 60).padStart(2, '0')}`,
      formatted12Ar: formatMinutesToArabic12(minutesFromMidnight),
    })),
  };
}

// فجر ٠٥:٠٠، شروق ٠٦:٢٠، ظهر ١٢:٠٠، عصر ١٥:٣٠، مغرب ١٨:٠٠، عشاء ٢١:٣٠
const SCHEDULE = buildSchedule([
  ['fajr', 'الفجر', 300],
  ['sunrise', 'الشروق', 380],
  ['dhuhr', 'الظهر', 720],
  ['asr', 'العصر', 930],
  ['maghrib', 'المغرب', 1080],
  ['isha', 'العشاء', 1290],
]);

test('blessed windows: last third across midnight boundary', () => {
  // الليل ٦٦٠ دقيقة → الثلث الأخير يبدأ ٠١:٢٠ (٨٠ دقيقة) حتى الفجر
  const deep = getLiveBlessedWindowStatus(SCHEDULE, 200, false);
  assert.equal(deep.isBlessedNow, true);
  assert.equal(deep.windowKey, 'last_third');
  assert.ok(deep.nextWindowLabelAr.includes('الفجر'));
  const boundary = getLiveBlessedWindowStatus(SCHEDULE, 80, false);
  assert.equal(boundary.windowKey, 'last_third');
  const after = getLiveBlessedWindowStatus(SCHEDULE, 79, false);
  assert.notEqual(after.windowKey, 'last_third');
});

test('blessed windows: fajr-ishraq, duha, Friday answer hour, quiet fallback', () => {
  const fajrWindow = getLiveBlessedWindowStatus(SCHEDULE, 300, false);
  assert.equal(fajrWindow.windowKey, 'fajr_ishraq');
  assert.equal(fajrWindow.isBlessedNow, true);

  const duha = getLiveBlessedWindowStatus(SCHEDULE, 450, false);
  assert.equal(duha.windowKey, 'duha');

  const fridayHour = getLiveBlessedWindowStatus(SCHEDULE, 1000, true);
  assert.equal(fridayHour.windowKey, 'friday_asr_maghrib');
  // نفس اللحظة بغير الجمعة ليست موعَد إجابة خاصاً
  const nonFriday = getLiveBlessedWindowStatus(SCHEDULE, 1000, false);
  assert.notEqual(nonFriday.windowKey, 'friday_asr_maghrib');

  const quiet = getLiveBlessedWindowStatus(SCHEDULE, 720, false);
  assert.equal(quiet.isBlessedNow, false);
  assert.equal(quiet.windowKey, 'upcoming_last_third');
  assert.ok(quiet.detailAr.includes('الثلث الأخير'));
});

test('monthly imsakiyah: row count clamps 1..60 and imsak is fajr minus ten', () => {
  const one = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, new Date(Date.UTC(2026, 0, 1, 12)), 0);
  assert.equal(one.length, 1);
  const sixty = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, new Date(Date.UTC(2026, 0, 1, 12)), 100);
  assert.equal(sixty.length, 60);
  const month = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, new Date(Date.UTC(2026, 0, 1, 12)), 30);
  assert.equal(month.length, 30);
  for (const row of month) {
    assert.equal(row.imsakMinutes, row.fajrMinutes - 10);
    assert.match(row.imsak12Ar, /^[\u0660-\u0669]{1,2}:[\u0660-\u0669]{2} (ص|م)$/);
    assert.match(row.fajr12Ar, /^[\u0660-\u0669]{1,2}:[\u0660-\u0669]{2} (ص|م)$/);
  }
  // تواريخ متسلسلة صارمة بلا فجوات أو تكرار
  for (let i = 1; i < month.length; i += 1) {
    const prev = new Date(`${month[i - 1].isoDate}T00:00:00Z`).getTime();
    const curr = new Date(`${month[i].isoDate}T00:00:00Z`).getTime();
    assert.equal(curr - prev, 86_400_000);
  }
});

test('imsakiyah: Friday flag matches weekday, white days match Hijri 13-15, offset shifts prayers', () => {
  const month = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, new Date(Date.UTC(2026, 0, 1, 12)), 30);
  for (const row of month) {
    assert.equal(row.isFriday, row.weekdayAr === 'الجمعة');
    assert.equal(row.isWhiteDay, row.hijriDay >= 13 && row.hijriDay <= 15);
    assert.ok(row.hijriLabel.length > 0);
  }
  const shifted = generateMonthlyImsakiyah(
    DEFAULT_PRAYER_LOCATION,
    new Date(Date.UTC(2026, 0, 1, 12)),
    30,
    15
  );
  for (let i = 0; i < month.length; i += 1) {
    assert.equal(shifted[i].fajrMinutes, month[i].fajrMinutes + 15);
    assert.equal(shifted[i].imsakMinutes, shifted[i].fajrMinutes - 10);
    assert.notEqual(shifted[i].maghrib12Ar, month[i].maghrib12Ar);
  }
});

test('weekly imsakiyah share: first 7 rows with tags and signature', () => {
  const rows = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, new Date(Date.UTC(2026, 0, 2, 12)), 10);
  const share = formatWeeklyImsakiyahForShare(rows, 'القاهرة');
  const lines = share.split('\n');
  assert.ok(lines[0].includes('القاهرة'));
  const bullets = lines.filter((l) => l.startsWith('•'));
  assert.equal(bullets.length, 7);
  const fridayBullets = bullets.filter((l) => l.includes('الجمعة'));
  assert.equal(fridayBullets.length, rows.slice(0, 7).filter((r) => r.isFriday).length);
  assert.ok(share.endsWith('من تطبيق «وِرد» — مواقيت دقيقة بدون إنترنت'));
});
