// Club de Campo · para jugar sin conexión.
// Con conexión, siempre se pide la versión más nueva al servidor (si no ha cambiado, solo contesta «igual» y no se descarga
// otra vez). Sin conexión, se abre la última que se guardó. v27: se salta la caché del navegador («no-cache»), así un móvil
// que vuelve al juego no se queda con la versión de hace un rato.
const CACHE = 'club-de-campo-v70';
const BASICOS = ['./', 'index.html', 'cartas.js', 'manifest.webmanifest', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'modelos/zurdo.glb', 'modelos/alex.glb', 'modelos/guille.glb', 'modelos/vir.glb', 'modelos/beto.glb', 'modelos/beto_piano.mp3', 'modelos/roman.glb', 'modelos/eli.glb', 'modelos/laura.glb', 'modelos/jose_angel.glb', 'modelos/celes.glb', 'modelos/sergy.glb', 'modelos/kike.glb', 'modelos/elvira.glb', 'modelos/naiara.glb', 'modelos/mario.glb', 'modelos/nacho.glb'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(resp => { if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(r, copia)); } return resp; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
