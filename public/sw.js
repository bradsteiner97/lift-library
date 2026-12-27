// Lets pages already visited open without signal.
// Pages and drawings: newest from the network, saved copy if offline. Built files under /_astro/ never change, so the saved copy is used first.
const CACHE = 'lifts-v2';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add('/')).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? url.pathname : e.request;
  const fresh = async (cache) => {
    const res = await fetch(e.request);
    if (res.ok) e.waitUntil(cache.put(key, res.clone()));
    return res;
  };
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    if (url.pathname.startsWith('/_astro/')) return (await cache.match(key)) ?? fresh(cache);
    try { return await fresh(cache); } catch (err) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw err;
    }
  }));
});
