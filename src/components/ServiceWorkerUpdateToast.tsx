import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  SW_RELOAD_GUARD_KEY,
  buildReloadGuardValue,
  getServiceWorkerUpdatePromptCopy,
  resolveControllerChangeOutcome,
  shouldSuppressPromptAfterRecentReload,
} from '../utils/swUpdateLogic';

/**
 * Gentle "new version ready" prompt. sw.js activates new workers
 * immediately (skipWaiting), so we detect the resulting controllerchange:
 * if a controller already existed, the app silently switched to the new
 * version and we offer a one-tap refresh. Never auto-reloads.
 */
export const ServiceWorkerUpdateToast: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const copy = getServiceWorkerUpdatePromptCopy();

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    try {
      const guardRaw = window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY);
      if (
        shouldSuppressPromptAfterRecentReload(
          guardRaw ? Number(guardRaw) : null,
          Date.now()
        )
      ) {
        return;
      }
    } catch {
      // Storage may be restricted — proceed without the loop guard
    }

    let hadController = Boolean(navigator.serviceWorker.controller);
    const handleControllerChange = () => {
      const outcome = resolveControllerChangeOutcome(hadController);
      hadController = outcome.nextHadController;
      if (outcome.phase === 'updated-ready') {
        setVisible(true);
      }
    };
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      handleControllerChange
    );
    return () => {
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange
      );
    };
  }, []);

  const handleRefresh = useCallback(() => {
    try {
      window.sessionStorage.setItem(
        SW_RELOAD_GUARD_KEY,
        buildReloadGuardValue(Date.now())
      );
    } catch {
      // غير حرِج — الحماية إضافية فقط
    }
    window.location.reload();
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="sw-update-toast"
      className="fixed inset-x-3 bottom-[74px] z-[63] mx-auto max-w-md lg:bottom-6"
    >
      <div className="sanctuary-card relative overflow-hidden rounded-2xl border border-[#14533D]/30 bg-white/95 p-3.5 shadow-2xl backdrop-blur-xl dark:border-[#D4AF37]/35 dark:bg-[#0F1F1C]/95">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#14533D] via-[#D4AF37] to-[#14533D]"
        />

        <div className="flex items-start gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
            <RefreshCw className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
              {copy.titleAr}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              {copy.detailAr}
            </p>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                data-testid="sw-update-apply-btn"
                onClick={handleRefresh}
                className="min-h-[36px] rounded-xl bg-[#14533D] px-3.5 text-xs font-bold text-white shadow-md transition active:scale-95 dark:bg-[#D4AF37] dark:text-[#15241F]"
              >
                {copy.actionLabelAr}
              </button>
              <button
                type="button"
                data-testid="sw-update-dismiss-btn"
                onClick={() => setVisible(false)}
                className="min-h-[36px] rounded-xl px-3 text-xs font-semibold text-[#586A63] transition hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
              >
                {copy.dismissLabelAr}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label={copy.dismissLabelAr}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#586A63] transition hover:bg-black/5 hover:text-[#15241F] dark:text-[#98ACA5] dark:hover:bg-white/10 dark:hover:text-[#F4EFE4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
