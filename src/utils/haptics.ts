/**
 * لمسية موحدة خفيفة — نبضة قصيرة ثابتة لكل الأزرار المهمة.
 * تحترم تفضيل المستخدم (settings.haptics_enabled يُمرَّر من المواضع التي
 * تعرف الإعداد، والافتراضي نبضة خفيفة جدًا ٨ ميلي ثانية لا تُزعج).
 */

export function pulseHaptic(enabled = true, durationMs = 8): void {
  if (!enabled) return;
  try {
    if (typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate !== 'function') return;
    navigator.vibrate(durationMs);
  } catch {
    // الاهتزاز غير متاح — لا شيء حرِج
  }
}
