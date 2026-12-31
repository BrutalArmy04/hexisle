// Network first, so a new deploy shows up on the next visit. The cache is only the offline fallback.
const CACHE = 'hexisle-v5';
const FILES = ['./', 'index.html', 'engine.js', 'maps.js', 'pick.js', 'prep.js', 'brief.js', 'art.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'fonts/fonts.css', 'fonts/alegreya-latin-700-normal.woff2', 'fonts/alegreya-latin-800-normal.woff2', 'fonts/alegreya-sans-latin-400-normal.woff2',
  'fonts/alegreya-sans-latin-500-normal.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2', 'fonts/alegreya-sans-latin-800-normal.woff2'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hexisle-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
