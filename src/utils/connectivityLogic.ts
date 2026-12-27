/**
 * Pure logic for the connectivity guard (operational reliability wing).
 * وِرد is offline-first: losing the network is never an error here, so the
 * banner speaks reassurance, not alarm — and the reconnected note only
 * mentions what genuinely changes (streamed audio).
 */

export type ConnectivityStatus = 'online' | 'offline' | 'reconnected';

/** How long the "connection restored" note lingers before fading out. */
export const RECONNECT_ANNOUNCEMENT_HOLD_MS = 6000;

export interface ConnectivityCopy {
  titleAr: string;
  detailAr: string;
}

export function getConnectivityCopy(
  status: ConnectivityStatus
): ConnectivityCopy | null {
  if (status === 'online') return null;
  if (status === 'offline') {
    return {
      titleAr: 'أنت الآن بلا اتصال — ولا داعي للقلق',
      detailAr:
        'وِرد يعمل الآن بكامل قوته دون إنترنت: أذكارك وتسبيحك والمصحف والمواقيت وسجلّك كله محفوظ ومتاح. الإذاعة والتلاوات الصوتية تعود مع الاتصال.',
    };
  }
  return {
    titleAr: 'عاد الاتصال — بارك الله فيك',
    detailAr:
      'يمكنك الآن تشغيل إذاعة القرآن والتلاوات الصوتية من جديد. وِرد لم يتوقف لحظة واحدة.',
  };
}

/**
 * The reconnected note auto-fades after its hold window — but only if the
 * user did not drop offline again while it was showing.
 */
export function shouldClearReconnectedAnnouncement(
  status: ConnectivityStatus,
  elapsedMs: number,
  holdMs: number = RECONNECT_ANNOUNCEMENT_HOLD_MS
): boolean {
  return status === 'reconnected' && elapsedMs >= holdMs;
}
