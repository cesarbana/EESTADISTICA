// Sin conexión: guarda el «esqueleto» del sitio (páginas, estilos, scripts, simuladores).
// Los PDF de Drive y la zona docente siempre se piden a la red.
const V = "matest-v1";
const BASE = ["./", "index.html", "privacidad.html", "manifest.webmanifest", "assets/style.css", "assets/app.js", "assets/data.js",
  "assets/estadistica.js", "assets/simulacros.js", "assets/sims.js", "assets/icono.svg", "assets/icono-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;            // Drive, Supabase, fuentes: red directa
  if (/\/(docente|admin|cuenta)\//.test(u.pathname) || /supabase|config\.js|cuenta\.js|docente\.js|admin\.js/.test(u.pathname)) return;
  // Red primero (contenido fresco); si no hay conexión, lo guardado.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && !/\.pdf$/.test(u.pathname)) { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
});
