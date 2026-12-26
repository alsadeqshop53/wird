/**
 * Clean, cancel-safe Arabic SpeechSynthesis helper for Duas, 99 Names,
 * Istikhara, Istighfar, and Guided Ruqyah prompts.
 */

export function isArabicSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopArabicSpeech(): void {
  if (!isArabicSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation errors
  }
}

export function speakArabicText(
  text: string,
  options?: { rate?: number; onEnd?: () => void; onError?: () => void }
): boolean {
  if (!isArabicSpeechSupported()) return false;
  const clean = text.trim();
  if (!clean) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'ar-SA';
    utterance.rate = options?.rate ?? 0.88;
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) {
      utterance.voice = arVoice;
    }
    if (options?.onEnd) utterance.onend = options.onEnd;
    if (options?.onError) utterance.onerror = options.onError;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onError?.();
    return false;
  }
}
