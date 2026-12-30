// Service worker: deixa o site instalável e funcionando offline (o que já foi aberto).
const VERSAO = "psjb-v3";
const BASE = [
  "./", "./index.html", "./css/style.css", "./manifest.webmanifest",
  "./js/app.js", "./js/admin.js", "./js/config.js", "./js/data.js", "./js/store.js",
  "./js/santos.js", "./js/liturgia.js", "./js/escalas.js",
  "./assets/logo.png", "./assets/padre-rubens.jpg", "./assets/icon-192.png", "./assets/favicon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Nunca guardar dados do Firebase nem APIs de notícias/liturgia (precisam ser atuais)
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com/.test(url.host + url.pathname)) return;
  if (/firestore|identitytoolkit|securetoken/.test(url.host)) return;
  // Arquivos do próprio site: rede primeiro (sempre atualizado), cache se estiver offline
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200) { const copy = res.clone(); caches.open(VERSAO).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});