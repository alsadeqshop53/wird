export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const baseUrl = import.meta.env.BASE_URL || './';
    const reg = await navigator.serviceWorker.register(`${baseUrl}sw.js`, {
      scope: baseUrl,
      updateViaCache: 'none',
    });
    void reg.update();
    return reg;
  } catch {
    return null;
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestLocalNotificationPermission(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      message: 'هذا المتصفح لا يدعم إشعارات النظام؛ ستظهر لك التنبيهات الهادئة داخل التطبيق.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    await registerServiceWorker();
    return {
      ok: true,
      message: 'تم تفعيل التنبيهات المحلية الذكية بنجاح.',
    };
  }

  return {
    ok: false,
    message: 'لم يتم منح إذن الإشعارات؛ ستستمر التذكيرات الهادئة بالظهور داخل التطبيق.',
  };
}

export async function dispatchLocalNotification(payload: {
  title: string;
  body: string;
  tag?: string;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    const baseUrl = import.meta.env.BASE_URL || './';
    const reg = await navigator.serviceWorker?.getRegistration(baseUrl);
    if (reg && 'showNotification' in reg) {
      await reg.showNotification(payload.title, {
        body: payload.body,
        icon: `${baseUrl}pwa-192x192.png`,
        badge: `${baseUrl}pwa-192x192.png`,
        dir: 'rtl',
        lang: 'ar',
        tag: payload.tag || 'wird-local-reminder',
      });
      return true;
    }

    new Notification(payload.title, {
      body: payload.body,
      dir: 'rtl',
      lang: 'ar',
      tag: payload.tag || 'wird-local-reminder',
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendTestLocalNotification(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      message: 'المتصفح لا يدعم إشعارات النظام، لكن التذكيرات داخل التطبيق تعمل دائمًا.',
    };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      message: 'يرجى السماح بإذن الإشعارات من إعدّادات المتصفح أولًا.',
    };
  }

  const sent = await dispatchLocalNotification({
    title: 'وِرد — إشعار تجريبي',
    body: 'التنبيهات المحلية تعمل بنجاح ✨ أسأل الله أن ييسر أمرك ويحفظك.',
    tag: 'wird-local-test',
  });

  return sent
    ? { ok: true, message: 'تم إرسال الإشعار التجريبي على جهازك بنجاح.' }
    : { ok: false, message: 'تعذّر عرض الإشعار الآن على هذا المتصفح.' };
}
