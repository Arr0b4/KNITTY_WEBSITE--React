const CACHE_NAME = "knitty-pwa-v1";
const OFFLINE_PAGE = "/offline.html";
const PRECACHE_URLS = ["/", "/index.html", "/offline.html", "/manifest.json", "/knitty-icon-192.png", "/knitty-icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((cacheName) => cacheName.startsWith("knitty-pwa-") && cacheName !== CACHE_NAME)
      .map((cacheName) => caches.delete(cacheName)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const cache = await caches.open(CACHE_NAME);
        if (url.pathname === "/" || url.pathname === "/index.html") {
          return (await cache.match("/")) || (await cache.match(OFFLINE_PAGE)) || Response.error();
        }
        return (await cache.match(OFFLINE_PAGE)) || Response.error();
      }
    })());
    return;
  }

  if (!url.pathname.startsWith("/assets/") && !PRECACHE_URLS.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;
    const response = await fetch(request);
    if (response.ok && response.type === "basic" && url.pathname.startsWith("/assets/")) {
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
