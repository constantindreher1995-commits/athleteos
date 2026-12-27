/**
 * AthleteOS v11.0 - Service Worker (Stale-While-Revalidate App-Shell)
 * - Lädt Oberfläche & Skripte in ~50 ms direkt aus dem lokalen Handy-Cache
 * - Prüft bei jedem Öffnen still im Hintergrund auf neue GitHub-Commits
 * - Lässt API-Anfragen an Google Apps Script (POST / script.google.com) unangetastet durch
 */

const CACHE_NAME = 'athleteos-shell-v110';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './app-info.js',
  './app-charts.js',
  './app-plan.js',
  './app.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        APP_SHELL.map(url =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Google Apps Script & fremde APIs niemals aus dem Cache bedienen
  if (url.hostname.includes('google.com') || url.hostname.includes('googleusercontent.com')) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const isCdnAsset = url.hostname === 'cdn.jsdelivr.net';
  if (!isSameOrigin && !isCdnAsset) return;

  // Stale-While-Revalidate: Sofort aus dem Handy-Cache ausliefern + still im Hintergrund aktualisieren
  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(req, { ignoreSearch: isSameOrigin }).then(cached => {
        const networkFetch = fetch(req).then(netRes => {
          if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
            cache.put(req, netRes.clone()).catch(() => {});
          }
          return netRes;
        }).catch(() => {
          if (req.mode === 'navigate') {
            return cache.match('./index.html');
          }
          return cached;
        });

        return cached || networkFetch;
      })
    )
  );
});
