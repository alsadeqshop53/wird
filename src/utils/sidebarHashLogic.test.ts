import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIDEBAR_HASH_PREFIX,
  buildSidebarHash,
  parseSidebarPageHash,
} from './sidebarHashLogic';

test('build/parse roundtrip is lossless for valid page ids', () => {
  for (const id of ['daily-wird', 'mushaf', 'live-radio', 'a1', 'x']) {
    const hash = buildSidebarHash(id);
    assert.ok(hash.startsWith(SIDEBAR_HASH_PREFIX));
    assert.equal(parseSidebarPageHash(hash), id);
  }
});

test('foreign or malformed hashes are rejected, never crash', () => {
  assert.equal(parseSidebarPageHash(''), null);
  assert.equal(parseSidebarPageHash('#/other'), null);
  assert.equal(parseSidebarPageHash('#/p/'), null);
  assert.equal(parseSidebarPageHash('#p/daily-wird'), null);
  assert.equal(parseSidebarPageHash('#/p/UPPER-CASE'), null);
  assert.equal(parseSidebarPageHash('#/p/has space'), null);
  assert.equal(parseSidebarPageHash('#/p/<script>alert(1)</script>'), null);
  assert.equal(parseSidebarPageHash('#/p/../../etc/passwd'), null);
  assert.equal(parseSidebarPageHash('#/p/a'.repeat(200)), null);
});

test('encoded ids decode safely but must still match the pattern', () => {
  assert.equal(parseSidebarPageHash('#/p/daily%2Dwird'), 'daily-wird');
  // id مشفّر يفك إلى محارف ممنوعة → يرفض
  assert.equal(parseSidebarPageHash('#/p/%2E%2E%2Fetc'), null);
  // تسلسل بايت غير سليم → يرفض بلا انهيار
  assert.equal(parseSidebarPageHash('#/p/%E0%A4%A'), null);
});
