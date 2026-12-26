import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RECONNECT_ANNOUNCEMENT_HOLD_MS,
  getConnectivityCopy,
  shouldClearReconnectedAnnouncement,
} from './connectivityLogic';

test('online status renders nothing (no banner noise)', () => {
  assert.equal(getConnectivityCopy('online'), null);
});

test('offline copy reassures: full functionality, audio is the only exception', () => {
  const copy = getConnectivityCopy('offline');
  assert.ok(copy !== null);
  assert.ok(copy.titleAr.includes('بلا اتصال'));
  assert.ok(copy.titleAr.includes('لا داعي للقلق'));
  assert.ok(copy.detailAr.includes('دون إنترنت'));
  assert.ok(copy.detailAr.includes('الإذاعة'));
  // لا رسالة خطأ مرعبة
  for (const scary of ['خطأ', 'فشل', 'انقطع!']) {
    assert.ok(!copy.titleAr.includes(scary) && !copy.detailAr.includes(scary));
  }
});

test('reconnected copy confirms return and stays honest', () => {
  const copy = getConnectivityCopy('reconnected');
  assert.ok(copy !== null);
  assert.ok(copy.titleAr.includes('عاد الاتصال'));
  assert.ok(copy.detailAr.includes('إذاعة القرآن'));
});

test('reconnected announcement clears only after its hold window', () => {
  assert.equal(
    shouldClearReconnectedAnnouncement('reconnected', RECONNECT_ANNOUNCEMENT_HOLD_MS - 1),
    false
  );
  assert.equal(
    shouldClearReconnectedAnnouncement('reconnected', RECONNECT_ANNOUNCEMENT_HOLD_MS),
    true
  );
  assert.equal(shouldClearReconnectedAnnouncement('reconnected', 60_000), true);
  // لو سقط الاتصال أثناء ظهور الإعلان لا يُمسح الحارس إلا بحالة معادة الاتصال
  assert.equal(shouldClearReconnectedAnnouncement('offline', 60_000), false);
  assert.equal(shouldClearReconnectedAnnouncement('online', 60_000), false);
});
