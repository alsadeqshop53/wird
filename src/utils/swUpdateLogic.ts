/**
 * Pure logic for the service worker update experience (operational reliability wing).
 * sw.js calls skipWaiting() on install, so a new worker activates immediately;
 * the page then receives a 'controllerchange' event. If a controller existed
 * before that moment, the app is now running a fresh version and deserves a
 * gentle refresh prompt — without ever auto-reloading under the user's feet.
 */

export type ServiceWorkerUpdatePhase = 'first-install' | 'updated-ready';

export const SW_RELOAD_GUARD_KEY = 'wird_sw_reload_guard_v1';

export interface ControllerChangeOutcome {
  phase: ServiceWorkerUpdatePhase;
  nextHadController: boolean;
}

/**
 * Classifies a controllerchange: the very first activation is a silent
 * first install, while any change over an existing controller means the
 * app just switched to a new version mid-session.
 */
export function resolveControllerChangeOutcome(
  hadController: boolean
): ControllerChangeOutcome {
  return hadController
    ? { phase: 'updated-ready', nextHadController: true }
    : { phase: 'first-install', nextHadController: true };
}

export interface ServiceWorkerUpdatePromptCopy {
  titleAr: string;
  detailAr: string;
  actionLabelAr: string;
  dismissLabelAr: string;
}

export function getServiceWorkerUpdatePromptCopy(): ServiceWorkerUpdatePromptCopy {
  return {
    titleAr: 'تحديث جديد يُزيّن وِرد',
    detailAr:
      'تُثبَّت الآن نسخة أحدث بأداءٍ أعلى وإصلاحات طيبة. وِردك وسجلّك وإعدّاداتك كما هي تمامًا — اضغط للبدء بها.',
    actionLabelAr: 'ابدأ النسخة الجديدة',
    dismissLabelAr: 'إغلاق',
  };
}

/**
 * Loop guard: after the user accepts a refresh, never re-prompt for a short
 * window, so a fast successive deployment cannot trap the page in reloads.
 */
export function shouldSuppressPromptAfterRecentReload(
  reloadTimestamp: number | null,
  now: number,
  windowMs = 45_000
): boolean {
  if (typeof reloadTimestamp !== 'number' || !Number.isFinite(reloadTimestamp) || reloadTimestamp <= 0) {
    return false;
  }
  const elapsed = now - reloadTimestamp;
  return elapsed >= 0 && elapsed < windowMs;
}

export function buildReloadGuardValue(now: number): string {
  return String(Math.round(now));
}
