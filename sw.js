/* =====================================================================
   COACH service worker — offline app shell
   Bump CACHE_VERSION whenever a deployed app shell/assets change.
   ===================================================================== */
const CACHE_VERSION = 'coach-pwa-shell-v1';
const CACHE_PREFIX = 'coach-pwa-shell-';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const APP_ROOT = new URL('./', self.registration.scope);
const APP_SHELL_URL = APP_ROOT.href;
const PRECACHE_URLS = [
  APP_SHELL_URL,
  new URL('index.html', APP_ROOT).href,
  new URL('manifest.json', APP_ROOT).href,
  new URL('apple-touch-icon.png', APP_ROOT).href,
  new URL('icons/icon-192.png', APP_ROOT).href,
  new URL('icons/icon-512.png', APP_ROOT).href,
  new URL('icons/icon-512-maskable.png', APP_ROOT).href,
  new URL('icons/favicon-48.png', APP_ROOT).href
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(APP_ROOT.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          await cache.put(request, response.clone());
          if (url.pathname === APP_ROOT.pathname || url.pathname.endsWith('/index.html')) {
            await cache.put(APP_SHELL_URL, response.clone());
          }
        }
        return response;
      } catch (_) {
        return (await cache.match(request, { ignoreSearch: true })) ||
          (await cache.match(APP_SHELL_URL)) ||
          new Response('COACH is offline and its app shell is not cached yet. Open it online once, then try again.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      throw error;
    }
  })());
});
