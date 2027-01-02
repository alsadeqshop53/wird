const APP_CACHE = 'wird-shell-v7';
const QURAN_API_CACHE = 'wird-ali-quran-api-v1';
const QURAN_AUDIO_CACHE = 'wird-ali-quran-audio-v1';
const MAX_AUDIO_CACHE_ENTRIES = 200;

// Keeps device storage bounded: evicts the oldest cached audio segments first.
async function trimAudioCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_AUDIO_CACHE_ENTRIES) return;
  await Promise.all(
    keys.slice(0, keys.length - MAX_AUDIO_CACHE_ENTRIES).map((k) => cache.delete(k)),
  );
}

const SHELL_ASSETS = [
  './',
  './manifest.json',
  './icon.svg',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const allowed = new Set([APP_CACHE, QURAN_API_CACHE, QURAN_AUDIO_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => !allowed.has(k)).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept Vite dev modules or HMR endpoints
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/@') ||
      url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/'))
  ) {
    return;
  }

  // Cache Al-Quran Cloud API JSON (Stale-While-Revalidate)
  if (url.hostname === 'api.alquran.cloud') {
    event.respondWith(
      caches.open(QURAN_API_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // Cache Quran audio MP3 segments (Cache-First for reliable offline repeat-after-me)
  if (
    url.hostname.includes('islamic.network') ||
    url.pathname.endsWith('.mp3')
  ) {
    event.respondWith(
      caches.open(QURAN_AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone());
            await trimAudioCache(cache);
          }
          return response;
        } catch {
          return new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // Google Fonts & static icons: Cache-First
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com' ||
    (url.origin === self.location.origin &&
      /\.(png|svg|ico|webp|woff2?)$/i.test(url.pathname))
  ) {
    event.respondWith(
      caches.open(APP_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          return cached || new Response('', { status: 503 });
        }
      })
    );
    return;
  }

  // أصول البيلد المُلوَّنة بالبصمة (/assets/*.hash.js|css): Cache-First مع تحديث خلفي —
  // البصمة في الاسم تضمن الجِدّة، والزيارة المتكررة تعمل من الكاش بلا انتظار شبكة
  if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(APP_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => undefined);
        return cached || (await network) || new Response('', { status: 503 });
      })
    );
    return;
  }

  // Navigation & same-origin app bundles: Network-First so updates appear immediately while keeping offline fallback
  if (request.mode === 'navigate' || url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(APP_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return (
              (await caches.match('/')) ||
              new Response('Offline', { status: 503 })
            );
          }
          return new Response('', { status: 503 });
        })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientsList) => {
        for (const client of clientsList) {
          if ('focus' in client) {
            client.focus();
            return;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});

/* ── رسائل الصلاة على النبي ﷺ بعد الإغلاق (أفضل جهد) ──
   periodicSync يوقظ الدرج عند دعم المتصفح وتثبيت التطبيق؛
   نصوص احتياطية ثابتة هنا لأن الدرج لا يصل إلى localStorage الصفحة. */
const SALAWAT_FALLBACK = [
  'اللهم صلِّ وسلم على نبينا محمد.',
  'اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.',
  'سبحان الله وبحمده، سبحان الله العظيم.',
  'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
  'أستغفر الله العظيم وأتوب إليه.',
  'اللهم صلِّ وسلم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين.',
  'لا حول ولا قوة إلا بالله.',
  'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك.',
];

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'wird-salawat-sync') return;
  event.waitUntil(
    (async () => {
      try {
        const message =
          SALAWAT_FALLBACK[Math.floor(Math.random() * SALAWAT_FALLBACK.length)];
        await self.registration.showNotification('وِرد — صلاة على النبي ﷺ', {
          body: message,
          icon: './pwa-192x192.png',
          badge: './pwa-192x192.png',
          dir: 'rtl',
          lang: 'ar',
          tag: 'wird-salawat-periodic',
        });
      } catch {
        // لا إذن إشعارات أو فشل عرض — نتجاهل بهدوء
      }
    })()
  );
});
