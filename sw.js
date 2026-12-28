// Service worker بسيط: يعمل التطبيق بدون إنترنت بعد أول زيارة
const CACHE = 'kiwi-english-v18';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'extra.js', 'personal.js', 'app.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// الشبكة أولاً (لتصلك التحديثات)، ثم الكاش عند انقطاع الإنترنت
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // لا نخزّن الطلبات الخارجية (YouGlish / YouTube / إلخ)
  if (url.origin !== location.origin) return;
  // الصوت يُترك للمتصفح (يدعم Range على iOS/Safari)
  if (url.pathname.includes('/audio/')) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
