/* deja la app lista para abrir sin internet; los datos de la red no pasan por aqui */
const V = "red-1-fb32c83b";
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(["./", "app.webmanifest", "icono.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith("red-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const nav = e.request.mode === "navigate", k = nav ? "./" : e.request;
  e.respondWith((async () => {
    const c = await caches.open(V), g = await c.match(k);
    const red = fetch(nav ? "./" : e.request, { cache: "no-cache" }).then(r => { if (r.ok) c.put(k, r.clone()); return r; });
    if (!g) return red; red.catch(() => {});
    return Promise.race([red.then(r => r.ok ? r : g, () => g), new Promise(s => setTimeout(() => s(g), 3500))]);
  })());
});
