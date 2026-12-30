// Service worker do Treino Carlos Costa: permite instalar o app e abrir as telas sem internet.
// Sempre tenta a versão nova na rede primeiro; usa a cópia salva só quando estiver sem conexão.
// Não guarda nada do Supabase (dados e login) nem de outros sites.
const VERSAO = "treino-cc-v2";
const ARQUIVOS = ["./", "index.html", "config.js", "protocolo.js", "animacoes.js", "musculos.js", "privacidade.html",
  "manifest.webmanifest", "logo-256.png", "icone-192.png", "icone-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(chaves => Promise.all(chaves.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (/\.(mp4|webm)$/i.test(url.pathname) || req.headers.has("range")) return;   // vídeos: deixa o navegador cuidar
  e.respondWith(
    fetch(req)
      .then(resp => {
        if (resp.ok) { const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
        return resp;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
