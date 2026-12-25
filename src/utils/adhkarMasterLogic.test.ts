import assert from 'node:assert/strict';
import test from 'node:test';
import { ADHKAR_ITEMS } from '../data/adhkarData';
import { RUQYAH_FAMILY_HOME_DUAS } from '../data/manasikAndRuqyahData';
import type { CairoPrayerSchedule, DhikrItem } from '../types/wird';
import {
  advancePostPrayerState,
  computeAdhkarPillarProgress,
  findNextUnfinishedDhikrIndex,
  getAdhkarTimeWindowGuidance,
  getDhikrSource,
  POST_PRAYER_TASBIH_STEPS,
  POST_PRAYER_TOTAL_TARGET,
  SUGGESTED_TASBIH_PRESETS,
} from './adhkarMasterLogic';
import { searchGlobalAppContent } from './globalSearchLogic';
import {
  DEFAULT_SETTINGS,
  parseAndValidateBackupPayload,
} from './wirdLogic';

const MOCK_SCHEDULE: CairoPrayerSchedule = {
  cairoDate: '2026-04-19',
  prayers: [
    { key: 'fajr', nameAr: 'الفجر', minutesFromMidnight: 255, formatted24: '04:15', formatted12Ar: '٤:١٥ ص' },
    { key: 'sunrise', nameAr: 'الشروق', minutesFromMidnight: 345, formatted24: '05:45', formatted12Ar: '٥:٤٥ ص' },
    { key: 'dhuhr', nameAr: 'الظهر', minutesFromMidnight: 720, formatted24: '12:00', formatted12Ar: '١٢:٠٠ م' },
    { key: 'asr', nameAr: 'العصر', minutesFromMidnight: 930, formatted24: '15:30', formatted12Ar: '٣:٣٠ م' },
    { key: 'maghrib', nameAr: 'المغرب', minutesFromMidnight: 1110, formatted24: '18:30', formatted12Ar: '٦:٣٠ م' },
    { key: 'isha', nameAr: 'العشاء', minutesFromMidnight: 1190, formatted24: '19:50', formatted12Ar: '٧:٥٠ م' },
  ],
};

test('ADHKAR_ITEMS expanded to >= 134 unique items and RUQYAH_FAMILY_HOME_DUAS has 4 authentic items', () => {
  assert.ok(ADHKAR_ITEMS.length >= 134, `Expected >= 134 adhkar, got ${ADHKAR_ITEMS.length}`);
  const ids = new Set(ADHKAR_ITEMS.map((i) => i.id));
  assert.equal(ids.size, ADHKAR_ITEMS.length, 'Every Dhikr ID must be unique');
  assert.equal(RUQYAH_FAMILY_HOME_DUAS.length, 4);
  assert.ok(SUGGESTED_TASBIH_PRESETS.length >= 5);
});

test('POST_PRAYER_TASBIH_STEPS sums to 100 and advancePostPrayerState auto-advances across all 4 steps', () => {
  assert.equal(POST_PRAYER_TASBIH_STEPS.length, 4);
  assert.equal(POST_PRAYER_TOTAL_TARGET, 100);

  let stepIdx = 0;
  let stepCount = 0;
  let totalDone = 0;
  let allCompleted = false;
  let stepCompletions = 0;

  for (let tap = 1; tap <= 100; tap++) {
    const res = advancePostPrayerState(stepIdx, stepCount);
    stepIdx = res.nextStepIndex;
    stepCount = res.nextStepCount;
    totalDone = res.totalDone;
    allCompleted = res.allCompleted;
    if (res.stepCompleted) stepCompletions++;

    if (tap === 33) {
      assert.equal(res.stepCompleted, true);
      assert.equal(res.nextStepIndex, 1);
      assert.equal(res.nextStepCount, 0);
    }
    if (tap === 66) {
      assert.equal(res.stepCompleted, true);
      assert.equal(res.nextStepIndex, 2);
      assert.equal(res.nextStepCount, 0);
    }
    if (tap === 99) {
      assert.equal(res.stepCompleted, true);
      assert.equal(res.nextStepIndex, 3);
      assert.equal(res.nextStepCount, 0);
      assert.equal(res.allCompleted, false);
    }
  }

  assert.equal(totalDone, 100);
  assert.equal(allCompleted, true);
  assert.equal(stepCompletions, 4);
});

test('computeAdhkarPillarProgress summarizes morning, evening, after_prayer, and sleep accurately', () => {
  const sample: DhikrItem[] = [
    { id: 'm1', category: 'morning', text: 'a', count: 1 },
    { id: 'm2', category: 'morning', text: 'b', count: 3 },
    { id: 'e1', category: 'evening', text: 'c', count: 1 },
    { id: 'ap1', category: 'after_prayer', text: 'd', count: 1 },
    { id: 'sl1', category: 'sleep', text: 'e', count: 1 },
  ];
  const progress = computeAdhkarPillarProgress(sample, {
    m1: 1,
    m2: 2,
    e1: 1,
  });
  assert.equal(progress.length, 4);
  assert.equal(progress[0].key, 'morning');
  assert.equal(progress[0].done, 1);
  assert.equal(progress[0].total, 2);
  assert.equal(progress[0].pct, 50);
  assert.equal(progress[1].key, 'evening');
  assert.equal(progress[1].pct, 100);
});

test('getAdhkarTimeWindowGuidance switches cleanly between morning, evening, and night', () => {
  const morning = getAdhkarTimeWindowGuidance(MOCK_SCHEDULE, 6 * 60);
  assert.equal(morning.phase, 'morning_now');
  assert.equal(morning.activeCategory, 'morning');

  const evening = getAdhkarTimeWindowGuidance(MOCK_SCHEDULE, 16 * 60);
  assert.equal(evening.phase, 'evening_now');
  assert.equal(evening.activeCategory, 'evening');

  const night = getAdhkarTimeWindowGuidance(MOCK_SCHEDULE, 22 * 60);
  assert.equal(night.phase, 'night_now');
  assert.equal(night.activeCategory, 'sleep');
});

test('getDhikrSource returns explicit source, custom label, or authentic collection fallback', () => {
  assert.equal(
    getDhikrSource({ id: 'x', category: 'morning', text: 't', count: 1, source: 'صحيح البخاري' }),
    'صحيح البخاري'
  );
  assert.equal(
    getDhikrSource({ id: 'c1', category: 'morning', text: 't', count: 1, isCustom: true }),
    'ذكر خاص بك'
  );
  assert.ok(getDhikrSource(ADHKAR_ITEMS[0]).length > 3);
});

test('findNextUnfinishedDhikrIndex wraps cleanly and returns -1 when all are complete', () => {
  const sample: DhikrItem[] = [
    { id: 'd1', category: 'morning', text: '1', count: 1 },
    { id: 'd2', category: 'morning', text: '2', count: 1 },
    { id: 'd3', category: 'morning', text: '3', count: 1 },
  ];
  assert.equal(findNextUnfinishedDhikrIndex(sample, { d1: 1 }, 0), 1);
  assert.equal(findNextUnfinishedDhikrIndex(sample, { d1: 1, d2: 1 }, 0), 2);
  assert.equal(findNextUnfinishedDhikrIndex(sample, { d2: 1, d3: 1 }, 1), 0);
  assert.equal(findNextUnfinishedDhikrIndex(sample, { d1: 1, d2: 1, d3: 1 }, 0), -1);
});

test('global search indexes children/home ruqyah and post-prayer automatic tasbih', () => {
  const ruqyahHits = searchGlobalAppContent('تحصين الأطفال');
  assert.ok(
    ruqyahHits.some((h) => h.destination.tab === 'library' && h.destination.section === 'ruqyah'),
    'Should find children protection ruqyah'
  );

  const tasbihHits = searchGlobalAppContent('تسبيح بعد الصلاة');
  assert.ok(
    tasbihHits.some((h) => h.destination.tab === 'library' && h.destination.section === 'tasbih'),
    'Should find post-prayer tasbih in library tasbih section'
  );
});

test('JSON backup validation preserves customAdhkar, favoriteDhikrIds, reflectedNameNumbers, favoriteNameNumbers, and tasbih_tone', () => {
  const payload = {
    version: 2,
    app: 'wird-ali',
    exportedAt: '2026-04-19T10:00:00.000Z',
    logs: {},
    settings: { ...DEFAULT_SETTINGS, tasbih_tone: 'soft' },
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    customAdhkar: [
      {
        id: 'custom-dhikr-1',
        category: 'morning',
        title: 'ذكري الخاص',
        text: 'اللهم بارك لي في يومي',
        count: 3,
        isCustom: true,
      },
    ],
    favoriteDhikrIds: ['m-kursi', 'custom-dhikr-1'],
    reflectedNameNumbers: [1, 2, 99, 120], // 120 out of bounds should be stripped
    favoriteNameNumbers: [5, 10],
  };

  const parsed = parseAndValidateBackupPayload(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.settings.tasbih_tone, 'soft');
    assert.equal(parsed.data.customAdhkar?.length, 1);
    assert.equal(parsed.data.customAdhkar?.[0].title, 'ذكري الخاص');
    assert.deepEqual(parsed.data.favoriteDhikrIds, ['m-kursi', 'custom-dhikr-1']);
    assert.deepEqual(parsed.data.reflectedNameNumbers, [1, 2, 99]);
    assert.deepEqual(parsed.data.favoriteNameNumbers, [5, 10]);
  }
});
