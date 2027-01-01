// À chaque modification, augmenter le numéro de C ici et VERSION dans app.js.
// « no-cache » : on demande toujours à GitHub s'il y a du neuf, au lieu de garder l'ancienne version 10 minutes.
// Hors ligne : tout le jeu, sauf les vidéos. Réseau d'abord, copie locale en secours.
const C = "onze-serrures-4", F = ["./", "index.html", "style.css", "data.js", "precis.js", "theorie.js", "corrige.js", "labs.js", "app.js", "manifest.webmanifest", "icon.png", "fonts/lilita-one-latin-400-normal.woff2", "fonts/nunito-latin-wght-normal.woff2"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: "no-cache" }))))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("onze-serrures") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/videos/")) return;
  e.respondWith(caches.open(C).then((c) => fetch(e.request.url, { cache: "no-cache" }).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? c.match("index.html") : Response.error())))));
});
