// Iceman IMS - phone app cache (2026-11-03)
// Network first: when online the phone always gets the newest files; with no signal the app still opens from the cache.
// Only the app's own files are kept. Database and storage calls (supabase.co) and the OCR library are never cached here.
// 2026-12-07: ask the server every time (cache: no-cache = revalidate), so a new upload shows at once instead of after
// GitHub Pages' 10-minute browser cache.
const CACHE = 'ims-20261212-11';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match(e.request, {ignoreSearch: true})).then(m => m || caches.match('./index.html'))));
});