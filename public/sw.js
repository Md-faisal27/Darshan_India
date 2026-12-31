const CACHE_VERSION = "wayvoice-shell-v1";
const PACK_CACHE = "wayvoice-city-packs-v1";
const SHELL_URLS = ["/", "/app", "/app/guide", "/app/translate", "/app/scan", "/pricing", "/cities", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_URLS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_VERSION && k !== PACK_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // City pack endpoints: stale-while-revalidate / cache-first for offline playback
  if (url.pathname.startsWith("/api/v1/cities/")) {
    event.respondWith(
      caches.open(PACK_CACHE).then(async (cache) => {
        try {
          const networkRes = await fetch(req);
          if (networkRes.ok) cache.put(req, networkRes.clone());
          return networkRes;
        } catch {
          const cached = await cache.match(req);
          return cached || new Response(JSON.stringify({ error: { code: "OFFLINE", message: "Offline" } }), { status: 503 });
        }
      })
    );
    return;
  }

  // Skip mutating or session API calls
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        return cached || caches.match("/app") || new Response("Offline — reconnect to use WayVoice.", { status: 503 });
      })
  );
});
