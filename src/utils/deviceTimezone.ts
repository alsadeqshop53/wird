/**
 * المنطقة الزمنية الحقيقية للجهاز — المرجع الوحيد لكل الأوقات في وِرد:
 * مفتاح اليوم، التاريخ الهجري، مواقيت الصلاة، الإذان، وتوزيع الأذكار.
 * لا مدينة ثابتة إطلاقًا: الجهاز هو مصدر الحقيقة، مع سلسلة احتياط آمنة.
 */

const DEVICE_TZ_STORAGE_KEY = 'wird_device_timezone_v1';

function resolveDeviceTimezone(): string {
  // 1) المنطقة الزمنية التي يبلّغ بها النظام نفسه
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (typeof tz === 'string' && tz.length > 0) return tz;
  } catch {
    // Intl غير متاح في هذه البيئة — ننتقل للاحتياط
  }

  // 2) آخر قيمة معروفة من نفس الجهاز (ثبات بين الجلسات)
  try {
    const stored = window.localStorage.getItem(DEVICE_TZ_STORAGE_KEY);
    if (typeof stored === 'string' && stored.length > 0) return stored;
  } catch {
    // التخزين غير متاح — نكمل للاحتياط الأخير
  }

  // 3) احتياط أخير محايد
  return 'UTC';
}

export const DEVICE_TIMEZONE: string = resolveDeviceTimezone();

// نحفظ القيمة لثباتها على نفس الجهاز (تفشل بهدوء إن لم يتاح التخزين)
try {
  window.localStorage.setItem(DEVICE_TZ_STORAGE_KEY, DEVICE_TIMEZONE);
} catch {
  // تجاهل آمن — القيمة تُعاد حسابها في كل جلسة
}

export function getDeviceTimezone(): string {
  return DEVICE_TIMEZONE;
}

/** وصف مختصر بالعربية للإزاحة الحالية مثل GMT+03:00 — للعرض في الإعدادات */
export function describeDeviceTimezoneOffset(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: DEVICE_TIMEZONE,
      timeZoneName: 'shortOffset',
    }).formatToParts(now);
    const tzName = parts.find((p) => p.type === 'timeZoneName')?.value;
    return tzName ?? DEVICE_TIMEZONE;
  } catch {
    return DEVICE_TIMEZONE;
  }
}
