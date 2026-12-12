/* 마인드맵 공개판 설치 앱 — 자기 파일만 보관해 끊겨도 열림 · 바깥 주소는 건드리지 않음 · 늘 새 판 먼저(망 먼저, 안 되면 보관본) */
const C = 'mm-pub-v1';
const FILES = ['./', 'index.html', 'app.js', 'themes.js', 'templates.json', 'site.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/Freesentation-400.woff2', 'fonts/Freesentation-500.woff2', 'fonts/Freesentation-600.woff2', 'fonts/Freesentation-700.woff2', 'fonts/Freesentation-800.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
