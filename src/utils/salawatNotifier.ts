/**
 * محرك رسائل «الصلاة على النبي ﷺ» الخلفي.
 * - يعمل أثناء فتح التطبيق (حتى بالخلفية) عبر مؤقّت الجهاز مع إشعارات النظام.
 * - الاستمرار بعد الإغلاق الكلي للبرنامج: أفضل جهد ممكن على الويب:
 *   1) Notification Triggers (TimestampTrigger) عند دعم المتصفح — جدولة ٢٤ ساعة مسبقًا.
 *   2) periodicSync (يتطلب تثبيت التطبيق كـ PWA ودعم كروميوم) — يوقظ الدرج ويُرسل رسالة.
 * الحالة والتفضيلات على الجهاز فقط (localStorage) — لا سيرفر ولا أثر جانبي.
 */

import { pickSalawatMessage } from '../data/salawatMessages';
import {
  dispatchLocalNotification,
  registerServiceWorker,
} from '../services/pushService';

const SALAWAT_NOTIFY_KEY = 'wird_salawat_notify_v1';
const SALAWAT_FIRED_KEY = 'wird_salawat_fired_v1';
/** التزامنا القناني بعد الإغلاق: ٤ رسائل موزعة على اليوم */
const CLOSED_STATE_HOURS = [9, 13, 17, 21] as const;

export type SalawatNotifyPerDay = 2 | 4 | 6 | 12;

export interface SalawatNotifyPrefs {
  enabled: boolean;
  perDay: SalawatNotifyPerDay;
}

const DEFAULT_PREFS: SalawatNotifyPrefs = { enabled: false, perDay: 4 };

/** مواعيد الساعات للتردد المختار — من صباحًا هادئًا إلى آخر الليل الطيب */
const SCHEDULE_MAP: Record<SalawatNotifyPerDay, readonly number[]> = {
  2: [9, 20],
  4: [9, 13, 17, 21],
  6: [8, 11, 14, 17, 19, 21],
  12: [7, 9, 10, 12, 14, 16, 17, 19, 20, 21, 22, 23],
};

export function loadSalawatNotifyPrefs(): SalawatNotifyPrefs {
  try {
    const raw = window.localStorage.getItem(SALAWAT_NOTIFY_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<SalawatNotifyPrefs>;
    const perDay = ([2, 4, 6, 12] as SalawatNotifyPerDay[]).includes(
      parsed.perDay as SalawatNotifyPerDay
    )
      ? (parsed.perDay as SalawatNotifyPerDay)
      : DEFAULT_PREFS.perDay;
    return { enabled: Boolean(parsed.enabled), perDay };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveSalawatNotifyPrefs(prefs: SalawatNotifyPrefs): void {
  try {
    window.localStorage.setItem(SALAWAT_NOTIFY_KEY, JSON.stringify(prefs));
  } catch {
    // التخزين غير متاح — تعمل الجلسة الحالية دون حفظ
  }
}

function loadFiredMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SALAWAT_FIRED_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function markFired(key: string): void {
  try {
    const map = loadFiredMap();
    map[key] = true;
    // نمسك بآخر ٤٠ إطلاقًا فقط ثم نُنظف — لا نموّ بلا حدود
    const keys = Object.keys(map);
    if (keys.length > 40) {
      for (const stale of keys.slice(0, keys.length - 40)) delete map[stale];
    }
    window.localStorage.setItem(SALAWAT_FIRED_KEY, JSON.stringify(map));
  } catch {
    // تجاهل آمن
  }
}

/** هل دعم المتصفح الجدولة بعد الإغلاق عبر TimestampTrigger؟ */
export function supportsClosedStateTriggers(): boolean {
  try {
    return (
      typeof (globalThis as unknown as Record<string, unknown>)
        .TimestampTrigger === 'function'
    );
  } catch {
    return false;
  }
}

/** هل دعم المتصفح periodicSync (تطبيق مثبّت + كروميوم)؟ */
export function supportsPeriodicSync(): boolean {
  try {
    return 'periodicSync' in navigator;
  } catch {
    return false;
  }
}

/** إرسال رسالة الآن باختيار مناسب للوقت الحالي */
export async function sendSalawatNow(): Promise<boolean> {
  const message = pickSalawatMessage(new Date().getHours());
  return dispatchLocalNotification({
    title: 'وِرد — صلاة على النبي ﷺ',
    body: message.text,
    tag: 'wird-salawat',
  });
}

/**
 * جدولة «ما بعد الإغلاق» بأفضل جهد:
 * TimestampTrigger للمواعيد القادمة + periodicSync إن توفر.
 * يعيد وصفًا عربيًا لما نجم عليه فعليًا على هذا المتصفح.
 */
export async function armClosedStateSalawat(): Promise<string> {
  const notes: string[] = [];

  // 1) TimestampTrigger — جدولة حقيقية تعمل والمتصفح مغلق (كروم سطح المكتب تجريبيًا)
  if (supportsClosedStateTriggers()) {
    try {
      const reg = await registerServiceWorker();
      if (reg) {
        const now = new Date();
        let armed = 0;
        for (let day = 0; day < 2 && armed < 8; day += 1) {
          for (const hour of CLOSED_STATE_HOURS) {
            const when = new Date(now);
            when.setDate(now.getDate() + day);
            when.setHours(hour, 0, 0, 0);
            if (when.getTime() <= Date.now()) continue;
            const message = pickSalawatMessage(hour);
            const TriggerCtor = (
              globalThis as unknown as Record<string, unknown>
            ).TimestampTrigger as
              | (new (timestamp: number) => unknown)
              | undefined;
            if (!TriggerCtor) continue;
            await reg.showNotification('وِرد — صلاة على النبي ﷺ', {
              body: message.text,
              icon: `${import.meta.env.BASE_URL || './'}pwa-192x192.png`,
              badge: `${import.meta.env.BASE_URL || './'}pwa-192x192.png`,
              dir: 'rtl',
              lang: 'ar',
              tag: `wird-salawat-${when.getTime()}`,
              // @ts-expect-error showTrigger مدعوم فقط في المتصفحات الداعمة
              showTrigger: new TriggerCtor(when.getTime()),
            });
            armed += 1;
          }
        }
        if (armed > 0) notes.push(`جدولة ${armed} رسالة تعمل حتى والبرنامج مغلق`);
      }
    } catch {
      // لا جدولة مغلقة على هذا المتصفح — نكمل بالآليات الأخرى
    }
  }

  // 2) periodicSync — عند تثبيت التطبيق ودعم المتصفح
  try {
    const reg = await registerServiceWorker();
    const periodicSync = (
      reg as (ServiceWorkerRegistration & {
        periodicSync?: { register: (tag: string, o: { minInterval: number }) => Promise<void> };
      }) | null
    )?.periodicSync;
    if (periodicSync && supportsPeriodicSync()) {
      await periodicSync.register('wird-salawat-sync', {
        minInterval: 4 * 60 * 60 * 1000,
      });
      notes.push('نبض دوري خلفي بعد الإغلاق (PWA مثبّتة)');
    }
  } catch {
    // periodicSync غير متاح — طبيعي على معظم المتصفحات
  }

  return notes.length > 0
    ? notes.join(' • ')
    : 'الإشعارات تعمل أثناء فتح التطبيق؛ الاستمرار بعد الإغلاق الكلي يعتمد على دعم متصفحك (تثبيت التطبيق كـ PWA يرفع الالتزام).';
}

/**
 * حلقة الجدولة أثناء تشغيل التطبيق — تُنادى من App في effect واحد.
 * تفحص كل دقيقة: إن بلغتِ الساعة موعدًا لم تُطلق بعد → ترسل رسالة.
 */
export function startSalawatNotifier(): () => void {
  if (typeof window === 'undefined') return () => undefined;
  let timer: number | null = null;

  const tick = () => {
    const prefs = loadSalawatNotifyPrefs();
    if (!prefs.enabled) return;
    const now = new Date();
    const hours = SCHEDULE_MAP[prefs.perDay];
    const dueHour = hours.find((h) => h === now.getHours());
    if (dueHour === undefined) return;
    const firedKey = `${now.toISOString().slice(0, 10)}:${dueHour}`;
    if (loadFiredMap()[firedKey]) return;
    markFired(firedKey);
    void sendSalawatNow();
  };

  tick();
  timer = window.setInterval(tick, 60 * 1000);
  return () => {
    if (timer !== null) window.clearInterval(timer);
  };
}
