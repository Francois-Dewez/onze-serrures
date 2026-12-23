// Hors ligne : tout le jeu, sauf les vidéos. Réseau d'abord, copie locale en secours.
const C = "onze-serrures-1", F = ["./", "index.html", "style.css", "data.js", "labs.js", "app.js", "manifest.webmanifest", "icon.png", "fonts/lilita-one-latin-400-normal.woff2", "fonts/nunito-latin-wght-normal.woff2"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("onze-serrures") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/videos/")) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
