/* Trippy Trail service worker. Bump CACHE on every release.
   - Precache only the small site shell, so a first visit doesn't download every photo and the 1.3 MB PDF tool.
   - Pages, JS, CSS and the manifest: network first (always fresh after a deploy), cached copy only when offline.
   - Photos, fonts and icons: cache first, saved the first time they are actually used. */
const CACHE = 'trippy-trail-v83';
const PRECACHE = [
  './',
  './index.html',
  './privacy.html',
  './terms.html',
  './manifest.webmanifest',
  './assets/css/home/tokens.css',
  './assets/css/home/base.css',
  './assets/css/home/background.css',
  './assets/css/home/header.css',
  './assets/css/home/hero.css',
  './assets/css/home/trips.css',
  './assets/css/home/trip-details.css',
  './assets/css/home/quick-compare.css',
  './assets/css/home/gallery.css',
  './assets/css/home/reviews.css',
  './assets/css/home/stories.css',
  './assets/css/home/faq.css',
  './assets/css/home/contact.css',
  './assets/css/home/footer.css',
  './assets/css/home/dialogs.css',
  './assets/css/home/booking.css',
  './assets/css/home/festive.css',
  './assets/css/privacy.css',
  './assets/css/terms.css',
  './assets/js/config.js',
  './assets/js/helpers.js',
  './assets/js/live.js',
  './assets/js/theme-scene.js',
  './assets/js/home/trips.js',
  './assets/js/home/departures.js',
  './assets/js/home/autoplay.js',
  './assets/js/home/menu.js',
  './assets/js/home/trip-list.js',
  './assets/js/home/trip-dialogs.js',
  './assets/js/home/pricing.js',
  './assets/js/home/pdf.js',
  './assets/js/home/trip-details.js',
  './assets/js/home/booking.js',
  './assets/js/home/gallery.js',
  './assets/js/home/review-store.js',
  './assets/js/home/review-carousel.js',
  './assets/js/home/reviews.js',
  './assets/js/home/hero.js',
  './assets/js/home/scroll-effects.js',
  './assets/js/home/pointer-effects.js',
  './assets/js/home/quick-compare.js',
  './assets/js/home/compare-trail.js',
  './assets/js/home/walkers.js',
  './assets/js/home/sky.js',
  './assets/js/home/theme.js',
  './assets/js/home/faq.js',
  './assets/js/home/policies.js',
  './assets/js/home/contact.js',
  './assets/js/home/founder.js',
  './assets/js/home/festive.js',
  './assets/js/trust.js',
  './assets/js/privacy.js',
  './assets/fonts/dm-sans-400.woff2',
  './assets/fonts/dm-sans-600.woff2',
  './assets/fonts/manrope-800.woff2',
  './assets/icons/favicon-32.png',
  './assets/icons/icon-192.png',
  './assets/img/jibhi-mist-hills-hero-800.webp',
  './assets/img/manali-sissu-snow-800.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  const deleteOldCaches = names => Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name)));
  event.waitUntil(caches.keys().then(deleteOldCaches).then(() => self.clients.claim()));
});

/** Keeps a copy of a good response for offline use, and passes the response on. */
function save(key, response) {
  if (response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(key, copy));
  }
  return response;
}
/** Fresh from the network; the saved copy (or the home page, for pages) only when offline. */
async function networkFirst(request, key, isPage) {
  try {
    return save(key, await fetch(request));
  } catch (error) {
    const saved = await caches.match(key, { ignoreSearch: true }) || (isPage && await caches.match('./index.html'));
    if (saved) return saved;
    throw error;
  }
}
async function cacheFirst(request) {
  return await caches.match(request) || save(request, await fetch(request));
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(api|admin)(\/|$)/.test(url.pathname)) return; // live seats, prices and the admin page are never cached

  if (request.mode === 'navigate') {
    // Store pages without their ?query so tracking links don't fill the cache with copies.
    event.respondWith(networkFirst(request, url.origin + url.pathname, true));
  } else if (/\.(js|css|webmanifest)$/.test(url.pathname)) {
    event.respondWith(networkFirst(request, request, false));
  } else {
    event.respondWith(cacheFirst(request));
  }
});
