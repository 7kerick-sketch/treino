const CACHE = "treino-v12";
const FILES = [
  "./", "./index.html", "./manifest.json", "./corredor-192.png", "./corredor-512.png", "./corredor-180.png",
  "./fonts/bc-700i.woff2", "./fonts/bc-800i.woff2",
  "./fonts/barlow-500.woff2", "./fonts/barlow-600.woff2", "./fonts/barlow-700.woff2"
];

// Ao instalar uma versão nova, baixa tudo direto do servidor (ignora cópias antigas do navegador).
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Com internet: sempre pega a versão nova (e guarda uma cópia). Sem internet: usa a cópia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(r => {
      if (r && r.ok) {
        const copy = r.clone();
        const key = e.request.mode === "navigate" ? "./index.html" : e.request;
        caches.open(CACHE).then(c => c.put(key, copy));
      }
      return r;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true })
        .then(hit => hit || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined))
    )
  );
});
