/* Nota Atölyesi service worker: uygulama kabuğunu önbelleğe alır, çevrimdışı açılır. */
const CACHE = 'nota-fdaab3004eb2';
const SHELL = ["./", "fonts.css", "fonts/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGGInHWVyNJtvI.woff2", "fonts/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGHInHWVyNJtvI.woff2", "fonts/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGIInHWVyNJ.woff2", "fonts/_Xms-HUzqDCFdgfMm4S9DaRvzig.woff2", "fonts/_Xms-HUzqDCFdgfMm4q9DaRvziissg.woff2", "fonts/pe0rMIiSN5pO63htf1sxEkW7I9tAcVwob5A.woff2", "fonts/pe0rMIiSN5pO63htf1sxEt6aBvRoe1QQVg.woff2", "fonts/pe0rMIiSN5pO63htf1sxEtCaBvRoe1Q.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPx3cwgknk-6nFg.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPx7cwgknk-6nFg.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwgknk-4.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxPcwgknk-6nFg.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxTcwgknk-6nFg.woff2", "fonts/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPx_cwgknk-6nFg.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png", "index.html", "manifest.webmanifest"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nota-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const scope = new URL(self.registration.scope);
  const inScope = u => u.origin === scope.origin && u.pathname.startsWith(scope.pathname);
  if (!inScope(url)) return;
  if (e.request.mode === 'navigate') {
    let update;
    const response = fetch(e.request).then(r => {
      if (r.ok && r.url && inScope(new URL(r.url))) {
        const copy = r.clone();
        update = caches.open(CACHE).then(c => c.put(url.href, copy))
          .catch(error => console.warn('Sayfa önbelleğe alınamadı.', error));
      }
      return r;
    }, () => caches.open(CACHE).then(c => c.match('./')));
    e.respondWith(response);
    e.waitUntil(response.then(() => update, () => undefined));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request)));
});
