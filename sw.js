// offline support: always try the network first so updates show up,
// and fall back to the saved copy when there's no connection
const CACHE = "mcu-watch-order-v62";
const FILES = [
  "./", "index.html", "favicon.svg", "manifest.webmanifest",
  "css/style.css?v=62", "js/data.js?v=62", "js/app.js?v=62", "js/stars.js?v=62", "js/features.js?v=62",
  "icons/icon-192.png", "icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // leave the visitor counter alone: each count is a one-off request, so caching it would only fill the cache
  const host = new URL(e.request.url).hostname;
  if (host.endsWith("goatcounter.com") || host === "gc.zgo.at") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(hit => hit || (e.request.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
