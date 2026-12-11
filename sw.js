// Club de Campo · para jugar sin conexión.
// Con conexión, siempre se pide la versión más nueva (si no ha cambiado, el servidor solo dice «igual» y no se descarga otra vez).
// Sin conexión, se abre la última que se guardó.
const CACHE = 'club-de-campo-v11';
const BASICOS = ['./', 'index.html', 'cartas.js', 'manifest.webmanifest', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(resp => { if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(r, copia)); } return resp; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
