import { SURAH_CATALOG } from '../data/surahCatalog';

export type BeginnerAudioSpeed = 0.75 | 0.85 | 1;

export const BEGINNER_AUDIO_SPEEDS: Array<{
  rate: BeginnerAudioSpeed;
  label: string;
}> = [
  { rate: 0.75, label: 'بطيء جداً 0.75x' },
  { rate: 0.85, label: 'معلّم 0.85x' },
  { rate: 1, label: 'طبيعي 1x' },
];

/**
 * Computes the exact global ayah index (1..6236) from the 114-Surah catalog.
 */
export function getGlobalAyahNumber(
  surahNumber: number,
  ayahNumber: number
): number {
  const safeSurah = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  let offset = 0;
  for (const s of SURAH_CATALOG) {
    if (s.number < safeSurah) {
      offset += s.ayahCount;
    } else if (s.number === safeSurah) {
      const clampedAyah = Math.max(1, Math.min(s.ayahCount, Math.floor(ayahNumber)));
      return offset + clampedAyah;
    }
  }
  return 1;
}

/**
 * Builds the primary Sheikh Mahmoud Khalil Al-Husary MP3 URL for any Surah & Ayah.
 */
export function buildHusaryAyahUrl(
  surahNumber: number,
  ayahNumber: number
): string {
  const globalNumber = getGlobalAyahNumber(surahNumber, ayahNumber);
  return `https://cdn.islamic.network/quran/audio/128/ar.husary/${globalNumber}.mp3`;
}

/**
 * Builds the EveryAyah fallback MP3 URL for Sheikh Al-Husary (SSSAAA.mp3).
 */
export function buildHusaryFallbackUrl(
  surahNumber: number,
  ayahNumber: number
): string {
  const s = String(Math.max(1, Math.min(114, Math.floor(surahNumber)))).padStart(
    3,
    '0'
  );
  const a = String(Math.max(1, Math.floor(ayahNumber))).padStart(3, '0');
  return `https://everyayah.com/data/Husary_128kbps/${s}${a}.mp3`;
}

export function stopArabicSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancel errors
  }
}

export function isArabicSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Speaks a short Arabic letter, harakah syllable, or drill word slowly using the device's
 * Arabic speech synthesizer. Returns true if speech started, false if unavailable.
 */
export function speakArabicPhrase(
  text: string,
  rate: BeginnerAudioSpeed,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onUnavailable?: () => void;
  } = {}
): boolean {
  if (!isArabicSpeechSupported()) {
    callbacks.onUnavailable?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = Math.max(0.55, Math.min(1.0, rate * 0.9));
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
      utterance.lang = arabicVoice.lang;
    }

    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = () => callbacks.onEnd?.();
    utterance.onerror = () => callbacks.onEnd?.();

    synth.speak(utterance);
    callbacks.onStart?.();
    return true;
  } catch {
    callbacks.onUnavailable?.();
    return false;
  }
}
