const CACHE = "pulsebox-v2";
const SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/apple-touch-icon.png",
  "./js/core.js",
  "./js/icons.js",
  "./js/id3.js",
  "./js/offline.js",
  "./js/equalizer.js",
  "./js/volume.js",
  "./js/shuffle-repeat.js",
  "./js/playback.js",
  "./js/queue.js",
  "./js/favorites.js",
  "./js/lyrics.js",
  "./js/search.js",
  "./js/playlists.js",
  "./js/albums.js",
  "./js/artists.js",
  "./js/recent.js",
  "./js/genres.js",
  "./js/recommendations.js",
  "./js/share.js",
  "./js/background.js",
  "./js/visualizer.js",
  "./js/mini-player.js",
  "./js/sleep.js",
  "./js/help.js",
  "./js/theme.js",
  "./js/library.js",
  "./js/app.js",
  "./js/pwa.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => req.mode === "navigate" ? caches.match("./index.html") : undefined);
    })
  );
});
