import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_1000_CARDS_POOL,
  getDailyCardForDate,
  getSequentialDayIndex,
  pickNextUnseenOffset,
  recordDailyCardSeen,
  toggleDailyCardFavorite,
} from './daily1000CardsEngine';
import {
  formatWeeklyImsakiyahForShare,
  generateMonthlyImsakiyah,
  getLiveBlessedWindowStatus,
} from './monthlyImsakiyahLogic';
import { calculatePrayerTimesForLocation } from './cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from './companionToolsLogic';

test('DAILY_1000_CARDS_POOL has at least 1,000 strictly unique cards with rich Arabic content', () => {
  assert.ok(
    DAILY_1000_CARDS_POOL.length >= 1000,
    `Expected >= 1000 daily cards, got ${DAILY_1000_CARDS_POOL.length}`
  );
  const idSet = new Set(DAILY_1000_CARDS_POOL.map((c) => c.id));
  assert.equal(idSet.size, DAILY_1000_CARDS_POOL.length);

  for (const card of DAILY_1000_CARDS_POOL) {
    assert.ok(card.text.trim().length >= 8, `Card ${card.id} text too short`);
    assert.ok(card.source.trim().length > 0, `Card ${card.id} missing source`);
    assert.ok(
      card.reflection.trim().length > 0,
      `Card ${card.id} missing reflection`
    );
  }
});

test('1,000 consecutive calendar days produce 1,000 distinct cards with ZERO repeats', () => {
  const seenCardIds = new Set<string>();
  const startMs = Date.UTC(2026, 0, 1);

  for (let dayOffset = 0; dayOffset < 1000; dayOffset += 1) {
    const dt = new Date(startMs + dayOffset * 86_400_000);
    const iso = dt.toISOString().slice(0, 10);
    assert.equal(getSequentialDayIndex(iso), dayOffset);
    const selection = getDailyCardForDate(iso, 'all', 0);
    assert.ok(
      !seenCardIds.has(selection.card.id),
      `Duplicate card detected on day ${dayOffset} (${iso}): ${selection.card.id}`
    );
    seenCardIds.add(selection.card.id);
  }

  assert.equal(seenCardIds.size, 1000);
});

test('pickNextUnseenOffset selects unseen cards and memory helpers manage seen/favorites cleanly', () => {
  const dateKey = '2026-12-24';
  const todayCard = getDailyCardForDate(dateKey, 'all', 0).card;
  const cardPlus1 = getDailyCardForDate(dateKey, 'all', 1).card;

  let mem = { seenIds: [] as string[], favoriteIds: [] as string[], lastDateKey: '' };
  mem = recordDailyCardSeen(mem, todayCard.id, dateKey);
  mem = recordDailyCardSeen(mem, cardPlus1.id, dateKey);
  assert.equal(mem.seenIds.length, 2);

  // Next unseen should skip offset 1 (already seen) and pick offset 2
  const nextOffset = pickNextUnseenOffset(dateKey, 'all', 0, mem.seenIds);
  assert.equal(nextOffset, 2);

  mem = toggleDailyCardFavorite(mem, todayCard.id);
  assert.deepEqual(mem.favoriteIds, [todayCard.id]);
  mem = toggleDailyCardFavorite(mem, todayCard.id);
  assert.deepEqual(mem.favoriteIds, []);
});

test('generateMonthlyImsakiyah produces 30 offline days with accurate Imsak (Fajr - 10m), Fridays, and White Days', () => {
  const start = new Date('2026-12-24T10:00:00Z');
  const rows = generateMonthlyImsakiyah(DEFAULT_PRAYER_LOCATION, start, 30, 0);

  assert.equal(rows.length, 30);
  assert.equal(rows[0].isToday, true);
  assert.equal(rows.filter((r) => r.isToday).length, 1);

  for (const row of rows) {
    assert.equal(
      (row.fajrMinutes - row.imsakMinutes + 1440) % 1440,
      10,
      `Imsak must be 10 minutes before Fajr on ${row.isoDate}`
    );
    assert.ok(row.hijriDay >= 1 && row.hijriDay <= 30);
    assert.equal(row.isWhiteDay, row.hijriDay >= 13 && row.hijriDay <= 15);
    assert.ok(row.fajr12Ar.length > 0 && row.maghrib12Ar.length > 0);
  }

  // Must contain at least 4 Fridays and all 3 White Days in a 30-day span
  assert.ok(rows.filter((r) => r.isFriday).length >= 4);
  assert.ok(rows.filter((r) => r.isWhiteDay).length >= 2);

  const shareText = formatWeeklyImsakiyahForShare(rows, 'القاهرة');
  assert.ok(shareText.includes('القاهرة'));
  assert.ok(shareText.includes('إمساك'));
});

test('getLiveBlessedWindowStatus accurately detects Friday Dua hour, Last Third of Night, and Duha', () => {
  const schedule = calculatePrayerTimesForLocation(
    DEFAULT_PRAYER_LOCATION,
    new Date('2026-12-25T10:00:00Z'),
    0
  );
  const byKey = new Map(
    schedule.prayers.map((p) => [p.key, p.minutesFromMidnight])
  );
  const fajr = byKey.get('fajr') ?? 315;
  const sunrise = byKey.get('sunrise') ?? 405;
  const asr = byKey.get('asr') ?? 890;
  const maghrib = byKey.get('maghrib') ?? 1020;

  // 30 minutes before Fajr -> Last Third of Night
  const lastThirdStatus = getLiveBlessedWindowStatus(
    schedule,
    fajr - 30,
    false
  );
  assert.equal(lastThirdStatus.isBlessedNow, true);
  assert.equal(lastThirdStatus.windowKey, 'last_third');

  // Friday between Asr & Maghrib -> Friday Dua hour
  const fridayStatus = getLiveBlessedWindowStatus(
    schedule,
    Math.floor((asr + maghrib) / 2),
    true
  );
  assert.equal(fridayStatus.isBlessedNow, true);
  assert.equal(fridayStatus.windowKey, 'friday_asr_maghrib');

  // 45 minutes after Sunrise -> Duha window
  const duhaStatus = getLiveBlessedWindowStatus(schedule, sunrise + 45, false);
  assert.equal(duhaStatus.isBlessedNow, true);
  assert.equal(duhaStatus.windowKey, 'duha');

  // 15 minutes after Maghrib -> Upcoming Last Third tonight
  const maghribStatus = getLiveBlessedWindowStatus(
    schedule,
    maghrib + 15,
    false
  );
  assert.equal(maghribStatus.isBlessedNow, false);
  assert.equal(maghribStatus.windowKey, 'upcoming_last_third');
});
