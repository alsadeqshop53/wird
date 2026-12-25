import { useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

/**
 * Keeps the screen awake during Quran recitation, Repeat-After-Me, or Night Focus Mode.
 * Silently no-ops on browsers that do not support the Screen Wake Lock API.
 */
export function useWakeLock(active: boolean): void {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    if (!active) {
      if (sentinelRef.current) {
        void sentinelRef.current.release().catch(() => undefined);
        sentinelRef.current = null;
      }
      return;
    }

    let cancelled = false;

    const acquire = async () => {
      if (
        cancelled ||
        typeof navigator === 'undefined' ||
        !('wakeLock' in navigator)
      ) {
        return;
      }
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        const lock = await nav.wakeLock?.request('screen');
        if (!lock) return;
        if (cancelled) {
          void lock.release().catch(() => undefined);
          return;
        }
        sentinelRef.current = lock;
      } catch {
        // Ignore permission/battery-saver rejections silently
      }
    };

    void acquire();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && active) {
        void acquire();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (sentinelRef.current) {
        void sentinelRef.current.release().catch(() => undefined);
        sentinelRef.current = null;
      }
    };
  }, [active]);
}
