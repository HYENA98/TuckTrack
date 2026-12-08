// sw.js
const CACHE_NAME = 'tucktrack-v2';
const APP_SHELL = [
  '/',
  '/index.html',
  '/inventory.html',
  '/reports.html',
  '/css/style.css',
  '/js/supabase-client.js',
  '/js/ui.js',
  '/js/app.js',
  '/js/inventory.js',
  '/js/reports.js',
  '/js/scanner.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// Install: cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: cache-first for app shell, network-first for everything else
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Only handle same-origin requests with cache-first; let Supabase/API calls go to network
  if (requestUrl.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  }
  // External requests (Supabase, CDNs) fall through to the network by default
});