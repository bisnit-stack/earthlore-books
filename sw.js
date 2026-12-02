/* Earthlore Books: keeps the app itself on the device so it opens without a connection. Version c2619bc134 */
const CACHE = 'earthlore-c2619bc134';
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./maskable-192.png", "./maskable-512.png", "./apple-touch-icon.png", "./favicon.png", "./fb.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* Ask the host first, so a new version is picked up at once. If the host cannot be reached, or it answers with an error
     (the site is taken down for a while, or the host is in trouble), use the copy kept on this device. */
  const kept = () => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.status >= 400) return kept().then(c => c || r);
      if (r && r.ok && !u.search){ const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
      return r;
    }).catch(() => kept().then(r => r || caches.match('./index.html')))
  );
});
