import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import {
  RECONNECT_ANNOUNCEMENT_HOLD_MS,
  getConnectivityCopy,
  shouldClearReconnectedAnnouncement,
  type ConnectivityStatus,
} from '../utils/connectivityLogic';

/**
 * Offline-first reassurance banner. وِرد never treats a dropped connection
 * as an error — the banner calms the user while offline, and briefly
 * confirms what genuinely returns with the network (streamed audio).
 */
export const ConnectivityBanner: React.FC = () => {
  const [status, setStatus] = useState<ConnectivityStatus>('online');
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (navigator.onLine === false) {
      setStatus('offline');
    }

    const goOffline = () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      setStatus('offline');
    };
    const goOnline = () => {
      setStatus('reconnected');
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        setStatus((prev) =>
          shouldClearReconnectedAnnouncement(
            prev,
            RECONNECT_ANNOUNCEMENT_HOLD_MS
          )
            ? 'online'
            : prev
        );
      }, RECONNECT_ANNOUNCEMENT_HOLD_MS);
    };

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const copy = getConnectivityCopy(status);
  if (!copy) return null;

  const isOffline = status === 'offline';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid={`connectivity-banner-${status}`}
      className="fixed top-3 inset-x-3 z-[58] mx-auto max-w-md lg:top-4"
    >
      <div
        className={`sanctuary-card relative flex items-start gap-2.5 overflow-hidden rounded-2xl border p-3 shadow-xl backdrop-blur-xl ${
          isOffline
            ? 'border-[#9A7418]/35 bg-[#FDF8EC]/95 dark:border-[#D4AF37]/30 dark:bg-[#1A1708]/95'
            : 'border-[#14533D]/30 bg-white/95 dark:border-[#D4AF37]/35 dark:bg-[#0F1F1C]/95'
        }`}
      >
        <span
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isOffline
              ? 'bg-[#9A7418]/12 text-[#9A7418] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
              : 'bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
          }`}
        >
          {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#15241F] dark:text-[#F4EFE4]">
            {copy.titleAr}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            {copy.detailAr}
          </p>
        </div>
      </div>
    </div>
  );
};
