/* Trippy Trail service worker. Bump CACHE on every release.
   - Precache only the small site shell, so a first visit doesn't download every photo and the 1.3 MB PDF tool.
   - Pages, JS, CSS and the manifest: network first (always fresh after a deploy), cached copy only when offline.
   - Photos, fonts and icons: cache first, saved the first time they are actually used. */
const CACHE = 'trippy-trail-v65';
const PRECACHE = [
 "./",
 "./index.html",
 "./privacy.html",
  "./terms.html",
 "./manifest.webmanifest",
 "./assets/css/site.css",
 "./assets/css/privacy.css",
  "./assets/css/terms.css",
 "./assets/js/config.js",
 "./assets/js/app.js",
 "./assets/js/live.js",
 "./assets/js/trust.js",
 "./assets/js/privacy.js",
 "./assets/js/theme-scene.js",
 "./assets/fonts/dm-sans-400.woff2",
 "./assets/fonts/dm-sans-600.woff2",
 "./assets/fonts/manrope-800.woff2",
 "./assets/icons/favicon-32.png",
 "./assets/icons/icon-192.png",
 "./assets/img/jibhi-mist-hills-hero-800.webp",
 "./assets/img/manali-sissu-illustration.svg"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });

const save = (key, res) => { if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(api|admin)(\/|$)/.test(url.pathname)) return; // live seats, prices and the admin page are never cached

  if (req.mode === 'navigate') {
    // Store pages without their ?query so tracking links don't fill the cache with copies.
    const key = url.origin + url.pathname;
    e.respondWith(fetch(req).then(r => save(key, r)).catch(() => caches.match(key).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  if (/\.(js|css|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => save(req, r)).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => save(req, r))));
});
