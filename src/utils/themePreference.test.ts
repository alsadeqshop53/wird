import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveThemePreference } from './wirdLogic';

test('resolveThemePreference: «متابعة الجهاز» تتبع النظام والاختيار الصريح ثابت', () => {
  assert.equal(resolveThemePreference('system', true), 'dark');
  assert.equal(resolveThemePreference('system', false), 'light');
  assert.equal(resolveThemePreference('dark', false), 'dark');
  assert.equal(resolveThemePreference('light', true), 'light');
  assert.equal(resolveThemePreference('dark', true), 'dark');
  assert.equal(resolveThemePreference('light', false), 'light');
});
