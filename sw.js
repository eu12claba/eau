const VERSION = 'eau-1';
const FICHIERS = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'img/gourde.webp',
  'img/verre25.webp',
  'img/tasse20.webp',
  'img/verre20.webp',
  'icone-180.png',
  'icone-192.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// On sert tout de suite ce qu'on a, et on rafraîchit en arrière-plan.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const reseau = fetch(e.request).then((r) => {
    if (r && r.ok) {
      const copie = r.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copie));
    }
    return r;
  });
  e.waitUntil(reseau.catch(() => null));
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((ancien) => ancien || reseau)
  );
});
