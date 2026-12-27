import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getGlobalAyahNumber,
  buildHusaryAyahUrl,
  buildHusaryFallbackUrl,
  stopArabicSpeech,
} from './beginnerAudioHelper';

test('global ayah numbering across the whole 6236-ayah mushaf', () => {
  assert.equal(getGlobalAyahNumber(1, 1), 1);
  assert.equal(getGlobalAyahNumber(1, 7), 7);
  assert.equal(getGlobalAyahNumber(2, 1), 8); // أول البقرة بعد الفاتحة
  assert.equal(getGlobalAyahNumber(2, 255), 262); // آية الكرسي
  assert.equal(getGlobalAyahNumber(2, 286), 293);
  assert.equal(getGlobalAyahNumber(114, 6), 6236); // آخر الآيات
});

test('global ayah numbering clamps out-of-range inputs safely', () => {
  assert.equal(getGlobalAyahNumber(1, 99), 7); // آية فوق عدد آيات الفاتحة
  assert.equal(getGlobalAyahNumber(1, 0), 1);
  assert.equal(getGlobalAyahNumber(115, 1), 6231); // سورة غير موجودة → تُقلّص إلى الناس (أولها ٦٢٣١)
  assert.equal(getGlobalAyahNumber(0, 3), 3);
  assert.equal(getGlobalAyahNumber(2.9, 5.8), 12); // كسور تُقرّب للأسفل: البقرة آية ٥
});

test('Husary primary CDN url uses the global ayah number', () => {
  assert.equal(
    buildHusaryAyahUrl(2, 255),
    'https://cdn.islamic.network/quran/audio/128/ar.husary/262.mp3'
  );
  assert.equal(
    buildHusaryAyahUrl(1, 1),
    'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3'
  );
});

test('Husary everyayah fallback uses zero-padded SSSAAA.mp3 naming', () => {
  assert.equal(
    buildHusaryFallbackUrl(1, 1),
    'https://everyayah.com/data/Husary_128kbps/001001.mp3'
  );
  assert.equal(
    buildHusaryFallbackUrl(2, 255),
    'https://everyayah.com/data/Husary_128kbps/002255.mp3'
  );
  assert.equal(
    buildHusaryFallbackUrl(114, 6),
    'https://everyayah.com/data/Husary_128kbps/114006.mp3'
  );
  assert.equal(
    buildHusaryFallbackUrl(0, 0),
    'https://everyayah.com/data/Husary_128kbps/001001.mp3'
  );
});

test('speech stopper is callable in a bare environment without throwing', () => {
  assert.doesNotThrow(() => stopArabicSpeech());
});
