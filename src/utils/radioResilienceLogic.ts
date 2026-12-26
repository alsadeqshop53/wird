/**
 * Pure logic for radio stream resilience (wing 11 — live diagnosis fixes).
 * A hung radio host (connection accepted but no media) never fires 'error'
 * or 'playing', leaving the UI spinning forever. The watchdog gives every
 * connect attempt a generous deadline, then speaks honestly to the user.
 */

export const RADIO_CONNECT_TIMEOUT_MS = 15_000;

export type RadioWatchdogVerdict = 'continue' | 'give-up';

/**
 * Judges a connect attempt: only a genuinely loading state can ever be
 * abandoned, and negative/nonsense elapsed values never abort a healthy
 * start. The verdict drives the page-side watchdog timer.
 */
export function evaluateRadioWatchdog(
  isLoading: boolean,
  elapsedMs: number,
  limitMs: number = RADIO_CONNECT_TIMEOUT_MS
): RadioWatchdogVerdict {
  if (!isLoading) return 'continue';
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return 'continue';
  return elapsedMs >= limitMs ? 'give-up' : 'continue';
}

export function getRadioConnectTimeoutMessageAr(): string {
  return 'استغرق الاتصال بهذه الإذاعة أطول من المعتاد — تأكد من الشبكة ثم جرّب محطة أخرى أو أعد المحاولة.';
}
