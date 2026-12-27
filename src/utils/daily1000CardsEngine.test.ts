import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_1000_CARDS_POOL,
  getSequentialDayIndex,
  filterDaily1000Pool,
  getDailyCardForDate,
  pickNextUnseenOffset,
  loadDailyCardsMemory,
  saveDailyCardsMemory,
  recordDailyCardSeen,
  toggleDailyCardFavorite,
  type Daily1000CardItem,
} from './daily1000CardsEngine';

test('daily 1000 pool integrity: unique ids, five kinds, complete fields', () => {
  assert.equal(DAILY_1000_CARDS_POOL.length, 1132);
  const kinds = new Set(DAILY_1000_CARDS_POOL.map((c) => c.kind));
  assert.equal(kinds.size, 5);
  const ids = new Set(DAILY_1000_CARDS_POOL.map((c) => c.id));
  assert.equal(ids.size, DAILY_1000_CARDS_POOL.length);
  for (const card of DAILY_1000_CARDS_POOL as Daily1000CardItem[]) {
    assert.ok(card.id.startsWith('d1000-'), card.id);
    assert.ok(card.text.trim().length > 0, card.id);
    assert.ok(card.source.trim().length > 0, card.id);
    assert.ok(card.reflection.trim().length > 0, card.id);
    assert.ok(card.badgeAr.trim().length > 0, card.id);
  }
});

test('sequential day index: strict calendar arithmetic with invalid fallback', () => {
  assert.equal(getSequentialDayIndex('2026-01-01'), 0);
  assert.equal(getSequentialDayIndex('2026-01-02'), 1);
  assert.equal(getSequentialDayIndex('2025-12-31'), -1);
  assert.equal(getSequentialDayIndex('2027-01-01'), 365);
  assert.equal(getSequentialDayIndex('2026-12-31'), 364);
  assert.equal(getSequentialDayIndex('  not-a-date '), 0);
  assert.equal(getSequentialDayIndex(''), 0);
});

test('pool filters: kinds, favorites with empty-fallback', () => {
  assert.equal(filterDaily1000Pool('all').length, 1132);
  const ayahs = filterDaily1000Pool('ayah');
  assert.ok(ayahs.length > 0 && ayahs.length < 1132);
  assert.ok(ayahs.every((c) => c.kind === 'ayah'));
  // مفضلة فارغة أو لا تطابق → تراجع آمن للبركة الكاملة
  assert.equal(filterDaily1000Pool('favorites', []).length, 1132);
  const first = filterDaily1000Pool('favorites', ['d1000-not-exist']);
  assert.equal(first.length, 1132);
  const one = filterDaily1000Pool('favorites', [DAILY_1000_CARDS_POOL[0].id]);
  assert.equal(one.length, 1);
  assert.equal(one[0].id, DAILY_1000_CARDS_POOL[0].id);
});

test('1132 consecutive days produce a strict zero-repetition permutation', () => {
  const seen = new Set<number>();
  for (let i = 0; i < DAILY_1000_CARDS_POOL.length; i += 1) {
    const y = 2026;
    const d = new Date(Date.UTC(y, 0, 1 + i, 12));
    const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    const sel = getDailyCardForDate(iso);
    seen.add(sel.poolIndex);
    assert.equal(sel.cycleTotal, 1132);
    assert.equal(sel.dayInCycle, sel.poolIndex + 1);
    assert.ok(sel.card.id.length > 0);
  }
  assert.equal(seen.size, 1132);
  // الإزاحة السالبة تلتف بأمان داخل الدائرة
  const a = getDailyCardForDate('2026-01-01', 'all', -1);
  const b = getDailyCardForDate('2025-12-31');
  assert.equal(a.card.id, b.card.id);
});

test('pickNextUnseenOffset always advances to unseen and falls back +1', () => {
  const fresh = pickNextUnseenOffset('2026-01-01', 'all', 0, []);
  assert.equal(fresh, 1);
  // البطاقة التالية مرئية → تقفز فوقها
  const nextCard = getDailyCardForDate('2026-01-01', 'all', 1).card;
  const skip = pickNextUnseenOffset('2026-01-01', 'all', 0, [nextCard.id]);
  assert.equal(skip, 2);
  // كل البطاقات مرئية → تقدّم نظيف بلا تجمّد
  const allSeen = DAILY_1000_CARDS_POOL.map((c) => c.id);
  const wrap = pickNextUnseenOffset('2026-01-01', 'all', 500, allSeen);
  assert.equal(wrap, 501);
});

test('memory: seen dedupe, same-day no-op by reference, favorite toggle', () => {
  let state = { seenIds: [] as string[], favoriteIds: [] as string[], lastDateKey: '' };
  state = recordDailyCardSeen(state, 'd1000-a', '2026-01-01');
  assert.deepEqual(state.seenIds, ['d1000-a']);
  assert.equal(state.lastDateKey, '2026-01-01');
  const sameDay = recordDailyCardSeen(state, 'd1000-a', '2026-01-01');
  assert.equal(sameDay, state); // لا حالة جديدة بلا داعٍ
  const nextDay = recordDailyCardSeen(state, 'd1000-a', '2026-01-02');
  assert.deepEqual(nextDay.seenIds, ['d1000-a']);
  assert.equal(nextDay.lastDateKey, '2026-01-02');
  assert.equal(recordDailyCardSeen(state, 'd1000-a', '2026-01-02').seenIds.length, 1);

  state = toggleDailyCardFavorite(state, 'd1000-b');
  assert.deepEqual(state.favoriteIds, ['d1000-b']);
  state = toggleDailyCardFavorite(state, 'd1000-c');
  assert.deepEqual(state.favoriteIds, ['d1000-b', 'd1000-c']);
  state = toggleDailyCardFavorite(state, 'd1000-b');
  assert.deepEqual(state.favoriteIds, ['d1000-c']);
});

test('storage helpers degrade safely without window', () => {
  assert.equal(loadDailyCardsMemory().seenIds.length, 0);
  assert.equal(loadDailyCardsMemory().lastDateKey, '');
  assert.doesNotThrow(() =>
    saveDailyCardsMemory({ seenIds: ['x'], favoriteIds: ['y'], lastDateKey: '2026-01-01' })
  );
});
