import test from 'node:test';
import assert from 'node:assert/strict';
import { searchGlobalAppContent } from './globalSearchLogic';

test('short and empty queries return nothing (no noise)', () => {
  assert.deepEqual(searchGlobalAppContent(''), []);
  assert.deepEqual(searchGlobalAppContent('   '), []);
  assert.deepEqual(searchGlobalAppContent('ا'), []);
  assert.deepEqual(searchGlobalAppContent('??'), []);
});

test('surah search lands on the exact mushaf destination', () => {
  const results = searchGlobalAppContent('الفاتحة');
  assert.ok(results.length > 0);
  const top = results[0];
  assert.equal(top.id, 'surah-1');
  assert.equal(top.title, 'سورة الفاتحة');
  assert.equal(top.category, 'quran');
  assert.equal(top.destination.tab, 'quran');
  if ('surahNumber' in top.destination) {
    assert.equal(top.destination.surahNumber, 1);
  }
  assert.ok(top.snippet.includes('آية'));
});

test('diacritic-insensitive: fully vocalized query still finds the surah', () => {
  const vocalized = searchGlobalAppContent('الْفَاتِحَة');
  assert.ok(vocalized.length > 0);
  assert.equal(vocalized[0].id, 'surah-1');
});

test('exact-title queries outrank body-only mentions (score ordering)', () => {
  const results = searchGlobalAppContent('سورة الفاتحة');
  assert.ok(results.length >= 1);
  assert.equal(results[0].id, 'surah-1');
  assert.equal(results[0].score, 110); // تطابق عنوان تام (100) + 10 سور
  for (let i = 1; i < results.length; i += 1) {
    assert.ok(results[i - 1].score >= results[i].score);
  }
});

test('results are score-descending and respect maxResults', () => {
  const capped = searchGlobalAppContent('الله', 5);
  assert.ok(capped.length <= 5);
  for (let i = 1; i < capped.length; i += 1) {
    assert.ok(capped[i - 1].score >= capped[i].score);
  }
  const all = searchGlobalAppContent('الله');
  assert.ok(all.length > 5);
  assert.ok(all.length <= 32);
});

test('other sections are searchable (ruqyah, adhkar, knowledge)', () => {
  for (const q of ['الرقية', 'أذكار الصباح', 'الاستخارة']) {
    const results = searchGlobalAppContent(q);
    assert.ok(results.length > 0, `no results for ${q}`);
    for (const r of results) {
      assert.ok(r.title.trim().length > 0);
      assert.ok(r.score > 0);
    }
  }
});
