const CACHE_NAME = "badminton-play-v10";
const appUrl = (path = "") => new URL(path, self.registration.scope).toString();
const APP_SHELL = [
  appUrl(),
  appUrl("index.html"),
  appUrl("manifest.webmanifest?v=9"),
  appUrl("assets/index-v10.js"),
  appUrl("assets/index-8MUQfGE8.css"),
  appUrl("assets/mobile-ux-v8.css"),
  appUrl("icons/favicon-16.png?v=9"),
  appUrl("icons/favicon-32.png?v=9"),
  appUrl("icons/apple-touch-icon.png?v=9"),
  appUrl("icons/apple-touch-icon-167.png?v=9"),
  appUrl("icons/apple-touch-icon-152.png?v=9"),
  appUrl("icons/apple-touch-icon-120.png?v=9"),
  appUrl("icons/app-icon-192.png?v=9"),
  appUrl("icons/app-icon-512.png?v=9"),
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(appUrl(), copy));
          return response;
        })
        .catch(() => caches.match(appUrl())),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ??
        fetch(event.request).then((response) => {
          if (response.ok && new URL(event.request.url).origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        }),
    ),
  );
});
