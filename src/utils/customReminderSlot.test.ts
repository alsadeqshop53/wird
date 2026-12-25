import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, evaluateLocalReminders } from './wirdLogic';

const BASE_SETTINGS = {
  morning_reminder_time: DEFAULT_SETTINGS.morning_reminder_time,
  evening_reminder_time: DEFAULT_SETTINGS.evening_reminder_time,
  mulk_reminder_time: DEFAULT_SETTINGS.mulk_reminder_time,
  istighfar_nudge_enabled: true,
  local_reminders_enabled: true,
};

test('custom personal reminder stays silent unless explicitly enabled', () => {
  // 12:30 بعيد عن كل التذكيرات الافتراضية — لا شيء يجب أن يطلق دون التذكير الخاص
  const quiet = evaluateLocalReminders('12:30', { ...BASE_SETTINGS }, null, {});
  assert.equal(quiet.length, 0);

  const enabled = evaluateLocalReminders(
    '12:30',
    {
      ...BASE_SETTINGS,
      custom_reminder_enabled: true,
      custom_reminder_time: '12:30',
      custom_reminder_label: 'ورد قبلة العباد',
    },
    null,
    {}
  );
  assert.equal(enabled.length, 1);
  assert.equal(enabled[0].kind, 'custom');
  assert.equal(enabled[0].title, 'ورد قبلة العباد');
  assert.equal(enabled[0].tag, 'wird-custom');
});

test('custom reminder respects its own time window and default label', () => {
  const near = evaluateLocalReminders(
    '12:38',
    {
      ...BASE_SETTINGS,
      custom_reminder_enabled: true,
      custom_reminder_time: '12:30',
      custom_reminder_label: '',
    },
    null,
    { windowMinutes: 15 }
  );
  assert.equal(near.length, 1);
  assert.equal(near[0].title, DEFAULT_SETTINGS.custom_reminder_label);

  const far = evaluateLocalReminders(
    '18:00',
    {
      ...BASE_SETTINGS,
      custom_reminder_enabled: true,
      custom_reminder_time: '12:30',
      custom_reminder_label: 'ورد قبلة العباد',
    },
    null,
    { windowMinutes: 15 }
  );
  assert.equal(far.length, 0);
});

test('master switch still silences the custom reminder entirely', () => {
  const off = evaluateLocalReminders(
    '12:30',
    {
      ...BASE_SETTINGS,
      local_reminders_enabled: false,
      custom_reminder_enabled: true,
      custom_reminder_time: '12:30',
      custom_reminder_label: 'ورد قبلة العباد',
    },
    null,
    {}
  );
  assert.equal(off.length, 0);
});
