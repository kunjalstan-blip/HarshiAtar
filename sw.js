// Offline support: always try the network first so updates arrive straight away,
// and fall back to the last cached copy when offline. Only this site's own files are cached.
const CACHE = "atar-coach-v10";
const SHELL = ["./", "./index.html", "./mathgen.js", "./games.js", "./content.js", "./more.js", "./teach.js", "./cloud.js", "./brain3d.js", "./vendor/supabase.js", "./parent.html", "./config.js", "./dashboard.html", "./manifest.webmanifest", "./icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then((m) => m || caches.match("./index.html"))));
});
