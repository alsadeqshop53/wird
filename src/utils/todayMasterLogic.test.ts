import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTodayUnifiedPulse,
  getNextSmartWirdAction,
  getTimeOfDaySanctuaryContext,
} from './todayMasterLogic';
import { buildAppGiftShareMessage } from './shareUtils';
import { createEmptyDailyLog } from './wirdLogic';

// الأحد ٢٠ ديسمبر ٢٠٢٦ — يوم ثابت يجعل دوران الافتتاحيات محدداً في الاختبارات
const SUNDAY = new Date(2026, 11, 20);

test('getTimeOfDaySanctuaryContext maps all 6 Islamic periods cleanly with optional display name', () => {
  assert.equal(getTimeOfDaySanctuaryContext(4, 'علي', SUNDAY).periodKey, 'fajr_dawn');
  assert.match(getTimeOfDaySanctuaryContext(4, 'علي', SUNDAY).greetingAr, /فجرٌ مبارك يا علي/);
  assert.equal(getTimeOfDaySanctuaryContext(4, '', SUNDAY).greetingAr, 'فجرٌ مبارك');
  assert.doesNotMatch(getTimeOfDaySanctuaryContext(22, '', SUNDAY).greetingAr, /علي/);

  assert.equal(getTimeOfDaySanctuaryContext(9, 'علي', SUNDAY).periodKey, 'morning_duha');
  assert.match(getTimeOfDaySanctuaryContext(9, 'علي', SUNDAY).greetingAr, /صباح النور/);

  assert.equal(getTimeOfDaySanctuaryContext(13, 'علي', SUNDAY).periodKey, 'midday_dhuhr');
  assert.equal(getTimeOfDaySanctuaryContext(16, 'علي', SUNDAY).periodKey, 'afternoon_asr');
  assert.equal(getTimeOfDaySanctuaryContext(19, 'علي', SUNDAY).periodKey, 'sunset_maghrib');
  assert.equal(getTimeOfDaySanctuaryContext(22, 'علي', SUNDAY).periodKey, 'night_isha');
  assert.equal(getTimeOfDaySanctuaryContext(1, 'علي', SUNDAY).periodKey, 'night_isha');
});

test('buildAppGiftShareMessage personalizes loved-one name, note, and link cleanly under Wird brand', () => {
  const generic = buildAppGiftShareMessage({ appUrl: 'https://wird.app' });
  assert.match(generic, /تطبيق «وِرد»/);
  assert.match(generic, /https:\/\/wird\.app/);
  assert.doesNotMatch(generic, /وِرد علي/);

  const personalized = buildAppGiftShareMessage({
    recipientName: 'أمي الغالية',
    personalNote: 'لا تنسيني من صالح دعائك',
    appUrl: 'https://wird.app',
  });
  assert.match(personalized, /هدية طيبة لـ أمي الغالية/);
  assert.match(personalized, /لا تنسيني من صالح دعائك/);
});

test('getNextSmartWirdAction prioritizes morning Tahlil in morning and evening Tahlil after 15:00', () => {
  const emptyLog = createEmptyDailyLog('2026-12-21');

  const morningAction = getNextSmartWirdAction(emptyLog, 9, false);
  assert.equal(morningAction.targetType, 'morning');
  assert.equal(morningAction.isComplete, false);

  const eveningAction = getNextSmartWirdAction(emptyLog, 17, false);
  assert.equal(eveningAction.targetType, 'evening');
  assert.equal(eveningAction.isComplete, false);
});

test('getNextSmartWirdAction surfaces Surah Al-Kahf on Friday daytime after morning Tahlil', () => {
  const log = {
    ...createEmptyDailyLog('2026-12-25'),
    morning_tahlil_count: 100,
  };
  const fridayAction = getNextSmartWirdAction(log, 10, true);
  assert.equal(fridayAction.targetType, 'kahf');
});

test('getNextSmartWirdAction progresses through Quranic fortresses and celebrates 100% completion', () => {
  const base = {
    ...createEmptyDailyLog('2026-12-21'),
    morning_tahlil_count: 100,
    evening_tahlil_count: 100,
  };

  assert.equal(getNextSmartWirdAction(base, 11, false).targetType, 'kursi');

  const afterKursi = { ...base, ayat_kursi_done: true };
  assert.equal(getNextSmartWirdAction(afterKursi, 11, false).targetType, 'baqarah');

  const afterBaqarah = { ...afterKursi, baqarah_last3_done: true };
  assert.equal(getNextSmartWirdAction(afterBaqarah, 11, false).targetType, 'falaq');

  const afterFalaq = { ...afterBaqarah, falaq_done: true };
  assert.equal(getNextSmartWirdAction(afterFalaq, 11, false).targetType, 'nas');

  const allSixDay = { ...afterFalaq, nas_done: true };
  const completeAction = getNextSmartWirdAction(allSixDay, 11, false);
  assert.equal(completeAction.targetType, 'complete');
  assert.equal(completeAction.isComplete, true);

  // At night, if Al-Mulk is not done yet, recommend Surah Al-Mulk
  const nightAction = getNextSmartWirdAction(allSixDay, 22, false);
  assert.equal(nightAction.targetType, 'mulk');

  const allNightDone = { ...allSixDay, mulk_done: true };
  assert.equal(getNextSmartWirdAction(allNightDone, 22, false).isComplete, true);
});

test('computeTodayUnifiedPulse calculates core milestones, fard prayers, and rawatib rakahs accurately', () => {
  const log = {
    ...createEmptyDailyLog('2026-12-21'),
    morning_tahlil_count: 100,
    ayat_kursi_done: true,
    prayers_done: { fajr: true, dhuhr: true },
    rawatib_done: { fajr_before_2: true, dhuhr_before_4: true },
    istighfar_count: 45,
    salawat_count: 30,
  };

  const pulse = computeTodayUnifiedPulse(log);
  assert.equal(pulse.coreDone, 2);
  assert.equal(pulse.coreTotal, 6);
  assert.equal(pulse.corePct, 33);
  assert.equal(pulse.fardDone, 2);
  assert.equal(pulse.fardTotal, 5);
  assert.equal(pulse.rawatibRakahs, 6);
  assert.equal(pulse.rawatibTotal, 12);
  assert.equal(pulse.istighfarCount, 45);
  assert.equal(pulse.salawatCount, 30);
});

test('warm greetings rotate deterministically across weekdays', () => {
  const monday = new Date(2026, 11, 21);
  const sunday = getTimeOfDaySanctuaryContext(22, '', SUNDAY).greetingAr;
  const mondayGreeting = getTimeOfDaySanctuaryContext(22, '', monday).greetingAr;
  assert.notEqual(sunday, mondayGreeting);
  assert.equal(sunday, 'ليلة هادئة بحفظ الله');
});
