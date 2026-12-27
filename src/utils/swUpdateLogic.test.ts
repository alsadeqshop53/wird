import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SW_RELOAD_GUARD_KEY,
  buildReloadGuardValue,
  getServiceWorkerUpdatePromptCopy,
  resolveControllerChangeOutcome,
  shouldSuppressPromptAfterRecentReload,
} from './swUpdateLogic';

test('first activation is silent, a change over an existing controller is an update', () => {
  const first = resolveControllerChangeOutcome(false);
  assert.equal(first.phase, 'first-install');
  assert.equal(first.nextHadController, true);

  const update = resolveControllerChangeOutcome(true);
  assert.equal(update.phase, 'updated-ready');
  assert.equal(update.nextHadController, true);
});

test('update prompt copy is complete and reassuring (no scary wording)', () => {
  const copy = getServiceWorkerUpdatePromptCopy();
  for (const value of [copy.titleAr, copy.detailAr, copy.actionLabelAr, copy.dismissLabelAr]) {
    assert.ok(value.trim().length > 0);
  }
  assert.ok(copy.actionLabelAr.includes('النسخة'));
  assert.ok(copy.detailAr.includes('وِردك') || copy.detailAr.includes('سجلّك'));
  // لا كلمات تُفزع المستخدم
  for (const scary of ['خطأ', 'فشل', 'تحذير', 'خطر']) {
    assert.ok(!copy.titleAr.includes(scary) && !copy.detailAr.includes(scary));
  }
});

test('reload loop guard: only a genuine recent reload suppresses the prompt', () => {
  const now = 1_000_000;
  assert.equal(shouldSuppressPromptAfterRecentReload(null, now), false);
  assert.equal(shouldSuppressPromptAfterRecentReload(0, now), false);
  assert.equal(shouldSuppressPromptAfterRecentReload(Number.NaN, now), false);
  assert.equal(shouldSuppressPromptAfterRecentReload(-5, now), false);
  // تحديث مستقبلي خاطئ لا يُسكّت التنبية
  assert.equal(shouldSuppressPromptAfterRecentReload(now + 10_000, now), false);
  assert.equal(shouldSuppressPromptAfterRecentReload(now - 1_000, now), true);
  assert.equal(shouldSuppressPromptAfterRecentReload(now - 44_999, now), true);
  assert.equal(shouldSuppressPromptAfterRecentReload(now - 45_000, now), false);
  assert.equal(shouldSuppressPromptAfterRecentReload(now - 60_000, now), false);
});

test('guard storage key and value contract', () => {
  assert.equal(SW_RELOAD_GUARD_KEY, 'wird_sw_reload_guard_v1');
  assert.equal(buildReloadGuardValue(1_700_000_000_123), '1700000000123');
  assert.ok(!Number.isNaN(Number(buildReloadGuardValue(Date.now()))));
});
