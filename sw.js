const cachePrefix = 'nikhil-kundli-' + self.registration.scope + '-';
const cacheName = cachePrefix + 'chart-copy-toast-v1';
const shell = new URL('index.html', self.registration.scope).href;
const runtime = new URL('swiss-08fb05f6c708.js', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(shell, {cache:'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && event.request.url === runtime) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const saved = await cache.match(runtime);
      if (saved) return saved;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(runtime,response.clone()).catch(() => {});
      return response;
    })());
    return;
  }
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' ||
      (url.origin + url.pathname !== self.registration.scope && url.origin + url.pathname !== shell)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request, {cache:'no-cache'});
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        await cache.put(shell,response.clone()).catch(() => {});
      }
      if (response.status < 500) return response;
      return (await cache.match(shell)) || response;
    } catch (error) {
      const saved = await cache.match(shell);
      if (saved) return saved;
      throw error;
    }
  })());
});
