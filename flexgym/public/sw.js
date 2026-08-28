// Cache-first pour l'app shell : la salle de sport n'a pas toujours de réseau fiable.
// Les données (transactions) ne passent JAMAIS par ce cache — elles vivent dans IndexedDB
// (voir lib/offlineQueue.ts) et sont synchronisées séparément avec Supabase.

const CACHE_NAME = "flexgym-shell-v1";
const APP_SHELL = ["/", "/app", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request)
          .then((response) => {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            return response;
          })
          .catch(() => cached)
    )
  );
});
