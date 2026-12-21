const CACHE_NAME = 'ritmo-pwa-v1';
const APP_SCOPE = self.registration.scope;
const APP_SHELL = new URL('./', APP_SCOPE).href;
const APP_ASSETS = [
  APP_SHELL,
  new URL('./manifest.webmanifest', APP_SCOPE).href,
  new URL('./icons/icon-192x192.png', APP_SCOPE).href,
  new URL('./icons/icon-512x512.png', APP_SCOPE).href,
  new URL('./icons/apple-touch-icon.png', APP_SCOPE).href,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('ritmo-pwa-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  const url = new URL(request.url);
  if (!url.href.startsWith(APP_SCOPE)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return await caches.match(request) || await caches.match(APP_SHELL) || Response.error();
      }
    })());
    return;
  }

  const isStaticAsset = ['script', 'style', 'image', 'font'].includes(request.destination) ||
    url.pathname.endsWith('/manifest.webmanifest');
  if (!isStaticAsset) return;

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
