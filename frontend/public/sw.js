/* FoodScope Service Worker - Offline cache + fallback */
const CACHE_NAME = 'foodscope-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate' && !request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone();
        if (request.mode === 'navigate' && response.ok) {
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => {
        if (request.mode === 'navigate') {
          return caches.match(request).then((cached) =>
            cached || caches.match('/').then((r) => r || new Response('Offline', { status: 503, statusText: 'Offline' }))
          );
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
