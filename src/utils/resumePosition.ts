/**
 * «عودًا بحير» — موضعك الأخير في وِرد.
 * يُحفظ محليًا فقط (localStorage) ويظهر في ديوان الوصول وبوابة اليوم
 * لاستئناف الرحلة من حيث كان آخر توقف المستخدم، بعبارة لائقة ودون إلحاح.
 */

import type { AppTab } from '../types/wird';

const RESUME_STORAGE_KEY = 'wird_resume_position_v1';
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000; // أسبوعان ثم يهدأ الأثر

export interface ResumePosition {
  /** الوجهة الهرمية للسلم — تُعاد إلى navigateToSidebarTarget */
  target: string;
  /** عنوان عربي قصير للموضع، مثل: الأساسيات الهادئة */
  titleAr: string;
  /** سطر وصف لطيف، مثل: آخر موضع لك في وِرد */
  subtitleAr?: string;
  /** أي تبويب تطبيق — للاستخدام الداخلي فقط */
  tab?: AppTab;
  at: number;
}

export function saveResumePosition(position: Omit<ResumePosition, 'at'>): void {
  try {
    const next: ResumePosition = { ...position, at: Date.now() };
    window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // التخزين غير متاح — الاستئناف ميزة تكميلية وليست شرطًا
  }
}

export function loadResumePosition(): ResumePosition | null {
  try {
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ResumePosition>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.target !== 'string' ||
      typeof parsed.titleAr !== 'string' ||
      typeof parsed.at !== 'number' ||
      !Number.isFinite(parsed.at)
    ) {
      return null;
    }
    if (Date.now() - parsed.at > MAX_AGE_MS) {
      window.localStorage.removeItem(RESUME_STORAGE_KEY);
      return null;
    }
    return {
      target: parsed.target,
      titleAr: parsed.titleAr,
      subtitleAr:
        typeof parsed.subtitleAr === 'string' ? parsed.subtitleAr : undefined,
      tab: typeof parsed.tab === 'string' ? (parsed.tab as AppTab) : undefined,
      at: parsed.at,
    };
  } catch {
    return null;
  }
}

export function clearResumePosition(): void {
  try {
    window.localStorage.removeItem(RESUME_STORAGE_KEY);
  } catch {
    // تجاهل آمن
  }
}
