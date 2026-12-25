import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSacredNightAndDayWindows,
  computeKhuffainRemaining,
  evaluateTravelQasrDistance,
  getJannahGardenRank,
  JANNAH_SEEDS,
  plantJannahSeed,
  createEmptyJannahGarden,
  resolveSujudSahwGuidance,
  SUJUD_SAHW_SCENARIOS,
} from './signatureExpansionLogic';
import {
  isTemporaryPreviewHost,
  normalizeShareUrl,
  resolveEffectiveShareUrl,
} from './shareUtils';

test('resolveEffectiveShareUrl prioritizes custom URL, then env URL, then preserves subpath on GitHub Pages', () => {
  assert.equal(
    resolveEffectiveShareUrl({
      customUrl: 'wird.vercel.app',
      envUrl: 'https://env.example.com',
      windowOrigin: 'https://ais-dev-123.run.app',
      windowPathname: '/',
    }),
    'https://wird.vercel.app'
  );

  assert.equal(
    resolveEffectiveShareUrl({
      customUrl: '',
      envUrl: 'https://wirddaily.pages.dev',
      windowOrigin: 'https://ais-dev-123.run.app',
      windowPathname: '/',
    }),
    'https://wirddaily.pages.dev'
  );

  assert.equal(
    resolveEffectiveShareUrl({
      windowOrigin: 'https://alsadeqshop53.github.io',
      windowPathname: '/wird/',
    }),
    'https://alsadeqshop53.github.io/wird/'
  );

  assert.equal(
    resolveEffectiveShareUrl({
      windowOrigin: 'https://wird.vercel.app',
      windowPathname: '/index.html',
    }),
    'https://wird.vercel.app'
  );

  assert.equal(normalizeShareUrl('not a url'), '');
  assert.equal(isTemporaryPreviewHost('ais-dev-abc.europe-west2.run.app'), true);
  assert.equal(isTemporaryPreviewHost('localhost'), true);
  assert.equal(isTemporaryPreviewHost('wird.vercel.app'), false);
  assert.equal(isTemporaryPreviewHost('wirddaily.pages.dev'), false);
});

test('calculateSacredNightAndDayWindows computes Maghrib-to-Fajr thirds, Islamic midnight, Duha, and 3 forbidden windows', () => {
  // Maghrib = 18:00 (1080), Fajr = 06:00 (360) => Night = 12 hours (720 mins)
  // First third end = 22:00, Islamic midnight = 00:00, Last third start = 02:00
  const schedule = {
    prayers: [
      { key: 'fajr' as const, nameAr: 'الفجر', time24: '06:00', time12Ar: '٦:٠٠ ص', minutesFromMidnight: 360, isObligatory: true },
      { key: 'sunrise' as const, nameAr: 'الشروق', time24: '07:00', time12Ar: '٧:٠٠ ص', minutesFromMidnight: 420, isObligatory: false },
      { key: 'dhuhr' as const, nameAr: 'الظهر', time24: '12:00', time12Ar: '١٢:٠٠ م', minutesFromMidnight: 720, isObligatory: true },
      { key: 'asr' as const, nameAr: 'العصر', time24: '15:00', time12Ar: '٣:٠٠ م', minutesFromMidnight: 900, isObligatory: true },
      { key: 'maghrib' as const, nameAr: 'المغرب', time24: '18:00', time12Ar: '٦:٠٠ م', minutesFromMidnight: 1080, isObligatory: true },
      { key: 'isha' as const, nameAr: 'العشاء', time24: '19:30', time12Ar: '٧:٣٠ م', minutesFromMidnight: 1170, isObligatory: true },
    ],
  };

  // At 03:00 AM (180 mins), user is inside Last Third (02:00..06:00)
  const nightView = calculateSacredNightAndDayWindows(schedule, 180);
  assert.equal(nightView.nightDurationMinutes, 720);
  assert.equal(nightView.isNowInLastThird, true);
  assert.equal(nightView.isNowInDuha, false);
  assert.equal(nightView.forbiddenTimes.length, 3);
  assert.ok(nightView.islamicMidnightLabel.includes('١٢:٠٠'));
  assert.ok(nightView.lastThirdStartLabel.includes('٢:٠٠'));

  // At 09:00 AM (540 mins), user is inside Duha (07:15..11:50)
  const dayView = calculateSacredNightAndDayWindows(schedule, 540);
  assert.equal(dayView.isNowInLastThird, false);
  assert.equal(dayView.isNowInDuha, true);
});

test('evaluateTravelQasrDistance and computeKhuffainRemaining handle resident/traveler rules accurately', () => {
  assert.equal(evaluateTravelQasrDistance(50).eligibleForQasr, false);
  assert.equal(evaluateTravelQasrDistance(80).eligibleForQasr, true);
  assert.equal(evaluateTravelQasrDistance(240).eligibleForQasr, true);

  const startMs = Date.UTC(2026, 11, 25, 10, 0, 0);
  const startIso = new Date(startMs).toISOString();

  // Resident 24h after 5h30m => 18h30m left
  const res = computeKhuffainRemaining(
    { startedAtIso: startIso, mode: 'resident' },
    startMs + (5 * 60 + 30) * 60000
  );
  assert.equal(res.active, true);
  assert.equal(res.expired, false);
  assert.equal(res.remainingHours, 18);
  assert.equal(res.remainingMinutes, 30);

  // Traveler 72h after 73h => expired
  const expired = computeKhuffainRemaining(
    { startedAtIso: startIso, mode: 'traveler' },
    startMs + 73 * 3600 * 1000
  );
  assert.equal(expired.active, true);
  assert.equal(expired.expired, true);
});

test('plantJannahSeed increments today and lifetime counts and resets daily counts on date change', () => {
  assert.equal(JANNAH_SEEDS.length, 3);
  let state = createEmptyJannahGarden('2026-12-25');
  state = plantJannahSeed(state, 'palm', '2026-12-25');
  state = plantJannahSeed(state, 'palm', '2026-12-25');
  state = plantJannahSeed(state, 'treasure', '2026-12-25');
  assert.equal(state.todayCounts.palm, 2);
  assert.equal(state.totalCounts.palm, 2);
  assert.equal(state.todayCounts.treasure, 1);

  // Next day resets todayCounts while preserving totalCounts
  state = plantJannahSeed(state, 'tree', '2026-12-26');
  assert.equal(state.todayCounts.palm, 0);
  assert.equal(state.todayCounts.tree, 1);
  assert.equal(state.totalCounts.palm, 2);
  assert.equal(state.totalCounts.tree, 1);

  assert.ok(getJannahGardenRank(0).titleAr.length > 0);
  assert.ok(getJannahGardenRank(1000).nextMilestone > 1000);
});

test('SUJUD_SAHW_SCENARIOS covers 6 everyday scenarios with authentic timings and steps', () => {
  assert.equal(SUJUD_SAHW_SCENARIOS.length, 6);
  const missedTashahhud = resolveSujudSahwGuidance('missed_first_tashahhud');
  assert.equal(missedTashahhud.timingCode, 'before_salam');
  assert.ok(missedTashahhud.stepsAr.length >= 3);

  const extraAction = resolveSujudSahwGuidance('extra_action');
  assert.equal(extraAction.timingCode, 'after_salam');

  const equalDoubt = resolveSujudSahwGuidance('doubt_equal');
  assert.equal(equalDoubt.timingCode, 'before_salam');
});
