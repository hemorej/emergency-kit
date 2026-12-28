// Offline support: use the network when it answers quickly, otherwise the saved copy.
// Every successful visit refreshes the saved copy, so there is no version number to bump.
const CACHE = 'emergency-kit-offline';
const WAIT = 3000; // ms before a slow connection falls back to the saved copy
const PAGE = new URL('index.html', self.registration.scope).href;
const FILES = [PAGE, ...['manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']
  .map(f => new URL(f, self.registration.scope).href)];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  const key = url.href === self.registration.scope ? PAGE : url.href;
  if (!FILES.includes(key)) return; // anything else goes to the network as usual

  const network = fetch(event.request).then(async response => {
    if (response.status === 200) {
      const copy = response.clone();
      try { await (await caches.open(CACHE)).put(key, copy); } catch {} // storage full: still show the page
    }
    return response;
  });
  event.waitUntil(network.catch(() => {})); // a slow answer still refreshes the saved copy
  event.respondWith((async () => {
    const slow = new Promise(resolve => setTimeout(resolve, WAIT));
    const first = await Promise.race([network.catch(() => {}), slow]);
    if (first?.ok) return first;
    return await (await caches.open(CACHE)).match(key) || network;
  })());
});
