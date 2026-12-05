const CACHE_NAME = 'babycare-mm-v19.4.5-V5.2-idb';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './js/extras-v19.4.5.js',
  './js/app-01-data-store-pin.js',
  './js/app-02-native-init.js',
  './js/app-03-child-daily.js',
  './js/app-04-health-growth-reports.js',
  './js/app-05-settings-i18n-qr.js',
  './js/app-06-v11-v16-features.js',
  './js/app-07-v17-plus-boot.js',
  './js/modules-v18.js',
  './js/modules-v18.2.js',
  './js/modules-v18.3.js',
  './vaccines.json',
  './sounds/tone_lullaby.wav',
  './sounds/tone_chime.wav',
  './sounds/tone_bell.wav',
  './sounds/tone_marimba.wav',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/ic_launcher_foreground.png',
  './icons/splash.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => caches.match('./index.html')))
  );
});
