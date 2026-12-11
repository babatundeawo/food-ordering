/* Bukka service worker: offline shell and safe updates. The build id below is set at build time. */
const BUILD = '__BUILD_ID__';
const CORE = `bukka-core-${BUILD}`;
const RUNTIME = `bukka-runtime-${BUILD}`;
const scope = self.registration.scope;
const abs = (p) => new URL(p, scope).href;
const PRECACHE = ['./', 'offline.html', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png'].map(abs);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CORE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('bukka-') && key !== CORE && key !== RUNTIME) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

const remember = (req, res) => {
  if (res.ok) {
    const copy = res.clone();
    caches.open(RUNTIME).then((c) => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => remember(abs('./'), res))
        .catch(async () => (await caches.match(abs('./'))) || (await caches.match(abs('offline.html'))))
    );
    return;
  }

  if (url.pathname.includes('/assets/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => remember(req, res))));
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req).then((res) => remember(req, res)).catch(() => hit);
      return hit || network;
    })
  );
});
