import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RADIO_CONNECT_TIMEOUT_MS,
  evaluateRadioWatchdog,
  getRadioConnectTimeoutMessageAr,
} from './radioResilienceLogic';

test('watchdog deadline is generous enough for slow mobile networks', () => {
  assert.equal(RADIO_CONNECT_TIMEOUT_MS, 15_000);
});

test('only a genuinely loading attempt can ever be given up', () => {
  assert.equal(evaluateRadioWatchdog(false, 60_000), 'continue');
  assert.equal(evaluateRadioWatchdog(true, 0), 'continue');
  assert.equal(evaluateRadioWatchdog(true, 1), 'continue');
  assert.equal(evaluateRadioWatchdog(true, 14_999), 'continue');
  assert.equal(evaluateRadioWatchdog(true, 15_000), 'give-up');
  assert.equal(evaluateRadioWatchdog(true, 60_000), 'give-up');
  // قيم محبطة أو لانهائية لا تُجهض بداية سليمة
  assert.equal(evaluateRadioWatchdog(true, -5), 'continue');
  assert.equal(evaluateRadioWatchdog(true, Number.NaN), 'continue');
  assert.equal(evaluateRadioWatchdog(true, Number.POSITIVE_INFINITY), 'continue');
});

test('custom limits honored (tests and special stations)', () => {
  assert.equal(evaluateRadioWatchdog(true, 4_999, 5_000), 'continue');
  assert.equal(evaluateRadioWatchdog(true, 5_000, 5_000), 'give-up');
});

test('timeout message is honest, calm and actionable Arabic', () => {
  const msg = getRadioConnectTimeoutMessageAr();
  assert.ok(msg.includes('الإذاعة'));
  assert.ok(msg.includes('أعد المحاولة') || msg.includes('محطة أخرى'));
  for (const scary of ['خطأ', 'فشل', 'عطل']) {
    assert.ok(!msg.includes(scary));
  }
});
