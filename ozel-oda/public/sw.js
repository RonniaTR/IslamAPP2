/* Terabithia Odası PWA Service Worker — tam ekran kurulum desteği, sıfır veri önbellekleme */
const SW_VER = 'terabithia-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(SW_VER).then((cache) => cache.addAll(['/', '/manifest.webmanifest', '/icon-192.png']).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SW_VER).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Firestore / dış API isteklerine dokunma — fotolar/sesler/yazılar asla önbelleğe alınmaz
  const url = event.request.url;
  if (event.request.method !== 'GET' || !url.startsWith(self.location.origin)) {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((res) => res || caches.match('/')))
  );
});
