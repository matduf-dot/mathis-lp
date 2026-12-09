// Service worker minimal : l'appli s'ouvre même sans réseau.
// Les appels au tableau (API sur un autre domaine) passent toujours par le réseau ;
// les images vues (adresses « ?img=… » de l'API) sont gardées pour le hors ligne.
const CACHE = "brouillon-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icone-192.png"])));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const image = url.searchParams.has("img") && url.searchParams.has("k");
  if (url.origin !== location.origin && !image) return; // tableau (API) : réseau uniquement
  if (image) {
    // Image de l'API (autre domaine) : on la redemande en mode CORS pour pouvoir la garder.
    e.respondWith(caches.match(req.url, { ignoreVary: true }).then((r) => r || fetch(req.url, { mode: "cors", credentials: "omit" }).then((rep) => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req.url, copie)); }
      return rep;
    })));
    return;
  }
  if (url.pathname.includes("/assets/") || url.pathname.includes("/fonts/")) {
    // Fichiers qui ne changent jamais : cache d'abord
    e.respondWith(caches.match(req, { ignoreVary: true }).then((r) => r || fetch(req).then((rep) => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
      return rep;
    })));
    return;
  }
  // Page et reste : réseau d'abord, cache si hors ligne
  e.respondWith(fetch(req).then((rep) => {
    if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
    return rep;
  }).catch(() => caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((r) => r || caches.match("./index.html", { ignoreVary: true }))));
});
