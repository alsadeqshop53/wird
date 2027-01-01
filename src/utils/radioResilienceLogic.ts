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

export interface RadioPlaybackAttempt {
  url: string;
  useHls: boolean;
}

const HLS_URL_PATTERN = /\.m3u8(?=$|[?#])/;

/**
 * Builds an ordered playback chain for a station: primary URL first, then
 * every declared fallback. Each HLS url is tried through hls.js and, right
 * after it, natively — so Safari/iOS can still rescue an m3u8 stream when
 * the library path dies. A station with no fallbacks yields a short chain,
 * and a fully exhausted chain speaks honestly instead of failing silently.
 */
export function buildRadioPlaybackChain(
  station: { streamUrl: string; isHls?: boolean; fallbackUrls?: readonly string[] }
): RadioPlaybackAttempt[] {
  const urls = [station.streamUrl, ...(station.fallbackUrls ?? [])]
    .map((url) => (typeof url === 'string' ? url.trim() : ''))
    .filter((url) => url.length > 0);
  const attempts: RadioPlaybackAttempt[] = [];
  urls.forEach((url, index) => {
    // علم isHls يوصف الرابط الأساسي فقط؛ البدائل تُحكم من امتدادها
    const wantsHls =
      index === 0
        ? station.isHls === true || HLS_URL_PATTERN.test(url)
        : HLS_URL_PATTERN.test(url);
    if (wantsHls) {
      attempts.push({ url, useHls: true });
      attempts.push({ url, useHls: false });
    } else {
      attempts.push({ url, useHls: false });
    }
  });
  return attempts;
}

export function getRadioSourceUnavailableMessageAr(): string {
  return 'مصدر هذه الإذاعة متقطع الآن — جرّب محطة أخرى أو أعد المحاولة بعد قليل.';
}
