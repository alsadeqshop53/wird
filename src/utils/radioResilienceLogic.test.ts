import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RADIO_CONNECT_TIMEOUT_MS,
  buildRadioPlaybackChain,
  evaluateRadioWatchdog,
  getRadioConnectTimeoutMessageAr,
  getRadioSourceUnavailableMessageAr,
} from './radioResilienceLogic';
import { QURAN_RADIO_STATIONS } from '../data/athkariEnhancementsData';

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

test('playback chain: primary HLS then native, then fallbacks in declared order', () => {
  const chain = buildRadioPlaybackChain({
    streamUrl: 'https://a.example/live.m3u8',
    isHls: true,
    fallbackUrls: ['https://b.example/stream.mp3', 'https://c.example/live.m3u8'],
  });
  assert.deepEqual(chain, [
    { url: 'https://a.example/live.m3u8', useHls: true },
    { url: 'https://a.example/live.m3u8', useHls: false },
    { url: 'https://b.example/stream.mp3', useHls: false },
    { url: 'https://c.example/live.m3u8', useHls: true },
    { url: 'https://c.example/live.m3u8', useHls: false },
  ]);
});

test('playback chain: plain audio station without fallbacks yields one native attempt', () => {
  assert.deepEqual(buildRadioPlaybackChain({ streamUrl: 'https://x.example/live.aac' }), [
    { url: 'https://x.example/live.aac', useHls: false },
  ]);
});

test('playback chain: blank or non-string fallback entries are ignored', () => {
  const chain = buildRadioPlaybackChain({
    streamUrl: 'https://x.example/live.mp3',
    fallbackUrls: ['  ', 'https://y.example/live.mp3'],
  });
  assert.deepEqual(chain, [
    { url: 'https://x.example/live.mp3', useHls: false },
    { url: 'https://y.example/live.mp3', useHls: false },
  ]);
});

test('source-unavailable message is honest, calm and actionable Arabic', () => {
  const msg = getRadioSourceUnavailableMessageAr();
  assert.ok(msg.includes('متقطع'));
  assert.ok(msg.includes('محطة أخرى') || msg.includes('أعد المحاولة'));
  for (const scary of ['خطأ', 'فشل', 'عطل']) {
    assert.ok(!msg.includes(scary));
  }
});

test('every station stream is HTTPS and the Cairo station declares fallbacks', () => {
  for (const station of QURAN_RADIO_STATIONS) {
    assert.ok(station.streamUrl.startsWith('https://'), station.id);
  }
  const cairo = QURAN_RADIO_STATIONS.find((s) => s.id === 'cairo-quran');
  assert.ok(cairo, 'cairo-quran station exists');
  assert.ok((cairo.fallbackUrls?.length ?? 0) >= 1, 'cairo has fallback urls');
});
