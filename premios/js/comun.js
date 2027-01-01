/* Utilidades compartidas por la pantalla, el móvil, el mando y el editor. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const QS = new URLSearchParams(location.search);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (n = 8, abc = 'abcdefghjkmnpqrstuvwxyz23456789') =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)), b => abc[b % abc.length]).join('');
const leer = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const azar = a => a[Math.floor(Math.random() * a.length)];

/* ---------- Contenido de la gala ---------- */
const Gala = {
  CLAVE: 'ferlaner.gala.v1',
  origen: 'repositorio',
  deRepo() { this.origen = 'repositorio'; return this.normalizar(JSON.parse(JSON.stringify(window.GALA || {}))); },     // la gala publicada, tal cual
  cargar() {
    const base = window.GALA || {}, loc = leer(this.CLAVE);
    const usaLocal = !!loc && (loc.actualizado || '') >= (base.actualizado || '');
    this.origen = usaLocal ? 'navegador' : 'repositorio';
    const g = JSON.parse(JSON.stringify(usaLocal ? loc : base));
    if (usaLocal) g.ajustes = Object.assign({}, base.ajustes || {}, g.ajustes || {});   // ajustes nuevos que aún no tenía este navegador
    if (loc && !usaLocal) {          // llega una gala nueva del repositorio: se conservan el logo, la música y la gente de este navegador
      g.ajustes = Object.assign({}, g.ajustes, loc.ajustes || {});
      if ((loc.personas || []).length) g.personas = loc.personas;
      guardar(this.CLAVE, g);
    }
    return this.normalizar(g);
  },
  normalizar(g) {
    g.presenta ??= 'Ferlaner Munchen presenta:';
    g.titulo ??= 'Premios Club de Campo';
    g.subtitulo ??= '';
    g.despedida ??= '¡¡Hasta el año que viene!!';
    g.felicitacion ??= '';
    g.ajustes = Object.assign({ segundosVoto: 40, autovoto: false, urlPublica: '', logo: '' }, g.ajustes || {});
    g.ajustes.musica = Object.assign({ lobby: '', votacion: '', ganador: '' }, g.ajustes.musica || {});
    g.ajustes.logoAjuste = Object.assign({ z: 100, x: 0, y: 0 }, g.ajustes.logoAjuste || {});
    g.ajustes.logoAro ??= true; g.ajustes.videoIntro ??= ''; g.ajustes.invitados ??= true;
    g.personas = (g.personas || []).filter(p => p && p.nombre).map(p => ({ id: p.id || 'p' + uid(5), nombre: p.nombre, foto: p.foto || '', fotoOrig: p.fotoOrig || '', fotoAj: p.fotoAj || null }));
    g.bloques = (g.bloques || []).filter(b => b && b.tipo);
    for (const b of g.bloques) {
      b.id ||= 'b' + uid(6);
      if (b.tipo === 'premio') { b.modo ||= 'nominados'; b.nominados ||= []; b.candidatos ||= []; b.ganador ||= {}; }
      if (b.tipo === 'quiz') b.preguntas ||= [];
      if (b.tipo === 'probable') b.frases ||= [];
      if (b.tipo === 'encuesta') b.opciones ||= [];
    }
    return g;
  },
  activos: g => g.bloques.filter(b => b.activo !== false),
  nombres(g, ids) {
    const n = (ids || []).map(id => g.personas.find(p => p.id === id)?.nombre).filter(Boolean);
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : (n[0] || '');
  },
  nomNombre(g, n) { return (n && (n.nombre || this.nombres(g, n.personas))) || 'Sin nombre'; },
  /* minutos aproximados de gala */
  duracion(g) {
    let s = 120;
    for (const b of this.activos(g)) {
      if (b.tipo === 'premio') s += b.modo === 'directo' ? 40 : 12 + (b.modo === 'nominados' ? b.nominados.length * 16 : 0) + 70;
      if (b.tipo === 'quiz') s += 20 + b.preguntas.length * 32 + 20;
      if (b.tipo === 'probable') s += 20 + b.frases.length * 28;
      if (b.tipo === 'encuesta') s += 40;
      if (b.tipo === 'nube') s += 50;
      if (b.tipo === 'carrera') s += 75;
      if (b.tipo === 'ruleta') s += 30;
    }
    return Math.round(s / 60);
  },
  aTexto(g) {
    return '/* Contenido de la gala. Puedes editarlo a mano o desde index.html?editor (botón «Descargar gala.js»). */\n' +
      'window.GALA = ' + JSON.stringify(g, null, 2) + ';\n';
  },
};

/* ---------- Fotos, vídeos y YouTube ---------- */
function tipoMedia(s) {
  if (!s) return '';
  if (/youtu\.?be/i.test(s)) return 'yt';
  if (/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(s)) return 'video';
  if (/\.(mp3|m4a|ogg|wav|aac|flac)(\?|#|$)/i.test(s)) return 'audio';
  return 'img';
}
const soloImagen = s => (tipoMedia(s) === 'img' ? s : '');
function htmlMedia(s, { auto = true, mudo = false, bucle = false } = {}) {
  const t = tipoMedia(s), u = Medios.url(s);
  if (Medios.es(s) && !u) return '<div class="media falta">Este archivo se guardó en otro navegador. Vuelve a elegirlo en el editor.</div>';
  if (t === 'img') return `<img class="media" src="${esc(u)}" alt="">`;
  if (t === 'video') return `<video class="media" src="${esc(u)}" ${auto ? 'autoplay' : ''} ${mudo ? 'muted' : ''} ${bucle ? 'loop' : ''} playsinline controls></video>`;
  if (t === 'yt') {
    const id = (s.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{6,})/) || [])[1] || '';
    return `<iframe class="media" src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=${auto ? 1 : 0}&mute=${mudo ? 1 : 0}&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Vídeo"></iframe>`;
  }
  return '';
}
/* ---------- Vídeos con bandas negras grabadas ----------
   Muchos vídeos exportados del móvil llevan el vídeo vertical dentro de un marco negro. Aquí se detecta
   dónde está la imagen de verdad y se amplía para que ocupe todo el hueco. */
const bandas = {};        // dirección del vídeo → { x, y, w, h } del contenido real, en fracción del fotograma
const limpiaPor = t => String(t || '').trim().replace(/^["“”«»'‘’]+|["“”«»'‘’]+$/g, '').trim();
function detectarBandas(v, clave) {
  const W = v.videoWidth, H = v.videoHeight; if (!W || !H) return false;
  const cw = 120, ch = Math.max(8, Math.round(120 * H / W)), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  let d; try { const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, cw, ch); d = x.getImageData(0, 0, cw, ch).data; } catch (e) { return false; }
  const luz = (X, Y) => { const i = (Y * cw + X) * 4; return Math.max(d[i], d[i + 1], d[i + 2]) > 22; };
  const fila = Y => { let n = 0; for (let X = 0; X < cw; X++) if (luz(X, Y)) n++; return n > cw * .04; };
  const col = X => { let n = 0; for (let Y = 0; Y < ch; Y++) if (luz(X, Y)) n++; return n > ch * .04; };
  let y0 = 0, y1 = ch - 1, x0 = 0, x1 = cw - 1;
  while (y0 < y1 && !fila(y0)) y0++; while (y1 > y0 && !fila(y1)) y1--; while (x0 < x1 && !col(x0)) x0++; while (x1 > x0 && !col(x1)) x1--;
  if (y1 - y0 < ch * .2 || x1 - x0 < cw * .12) return false;          // fotograma casi negro: no sirve para medir
  const a = bandas[clave], n = { x: x0 / cw, y: y0 / ch, x2: (x1 + 1) / cw, y2: (y1 + 1) / ch };
  const u = a ? { x: Math.min(a.x, n.x), y: Math.min(a.y, n.y), x2: Math.max(a.x + a.w, n.x2), y2: Math.max(a.y + a.h, n.y2) } : n;   // nunca se recorta más que el fotograma más claro
  const r = { x: u.x, y: u.y, w: u.x2 - u.x, h: u.y2 - u.y }, cambia = !a || Math.abs(a.x - r.x) + Math.abs(a.y - r.y) + Math.abs(a.w - r.w) + Math.abs(a.h - r.h) > .01;
  bandas[clave] = r; return cambia;
}
function escanearVideo(src) {          // mira cinco momentos del vídeo sin enseñarlo, para saberlo antes de proyectarlo
  return new Promise(ok => {
    if (!src || bandas[src]) return ok();
    const v = document.createElement('video'), ts = [.06, .28, .5, .72, .92]; let i = 0;
    const fin = () => { clearTimeout(t); try { v.removeAttribute('src'); v.load(); } catch (e) { } ok(); }, t = setTimeout(fin, 7000);
    v.muted = true; v.preload = 'auto'; v.playsInline = true;
    v.addEventListener('loadedmetadata', () => { if (isFinite(v.duration) && v.duration > 0) v.currentTime = v.duration * ts[0]; else fin(); });
    v.addEventListener('seeked', () => { detectarBandas(v, src); if (++i < ts.length) v.currentTime = v.duration * ts[i]; else fin(); });
    v.addEventListener('error', fin);
    v.src = src;
  });
}
function ajustarVideo(v) {             // coloca y amplía el vídeo para que su contenido real llene el hueco
  const caja = v.parentNode, W = v.videoWidth, H = v.videoHeight;
  if (!caja || !W || !H || !caja.classList) return;
  const nom = caja.classList.contains('nom-media'), gan = caja.classList.contains('gan-media');
  if (!nom && !gan) return;
  const r = bandas[v.currentSrc || v.src] || { x: 0, y: 0, w: 1, h: 1 }, cw = W * r.w, ch = H * r.h;
  if (nom && caja.closest('.paso')) caja.closest('.paso').classList.toggle('apais', cw / ch > 1.15);
  const pw = caja.clientWidth, ph = caja.clientHeight; if (!pw || !ph) return;
  const k = gan ? Math.max(pw / cw, ph / ch) : Math.min(pw / cw, ph / ch);
  v.style.cssText = `position:absolute;inset:auto;max-width:none;width:${W * k}px;height:${H * k}px;left:${(pw - cw * k) / 2 - r.x * W * k}px;top:${(ph - ch * k) / 2 - r.y * H * k}px;object-fit:fill`;
  if (r.w * r.h < .95) v.removeAttribute('controls');        // los mandos propios quedarían fuera de la vista: se usa clic o la tecla P
  if (!v.dataset.listo) {
    v.dataset.listo = '1';
    if (nom) v.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
    if (window.ResizeObserver) new ResizeObserver(() => { if (v.isConnected) ajustarVideo(v); }).observe(caja);
  }
}
function vigilarVideo(e) {
  const v = e.target; if (v.tagName !== 'VIDEO' || !v.classList.contains('media') || v.id === 'vidintro') return;
  const clave = v.currentSrc || v.src;
  if (e.type === 'timeupdate') { if (v.currentTime < 6 && detectarBandas(v, clave)) ajustarVideo(v); return; }
  if (e.type === 'loadeddata') detectarBandas(v, clave);
  ajustarVideo(v);
}
['loadedmetadata', 'loadeddata', 'timeupdate'].forEach(t => document.addEventListener(t, vigilarVideo, true));

/* Si falta un archivo, se avisa en su sitio en vez de dejar un hueco. */
document.addEventListener('error', e => {
  const el = e.target;
  if (!el.classList || !el.classList.contains('media') || el.classList.contains('falta')) return;
  const d = document.createElement('div');
  d.className = 'media falta';
  d.textContent = 'No encuentro ' + (el.getAttribute('src') || 'el archivo');
  el.replaceWith(d);
}, true);

/* ---------- Dibujos: QR, medalla, emblema, fondo ---------- */
function qrSvg(texto) {
  const q = qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><path fill="#0c0a1d" d="${d}"/></svg>`;
}
function medalla(emoji = '★', foto = '') {
  const cinta = '<rect x="80" y="-20" width="40" height="170" fill="#c8102e"/><rect x="90" y="-20" width="20" height="170" fill="#ffc400"/>';
  const centro = foto
    ? `<clipPath id="mCara"><circle cx="100" cy="200" r="63"/></clipPath><image href="${esc(foto)}" x="37" y="137" width="126" height="126" clip-path="url(#mCara)" preserveAspectRatio="xMidYMid slice"/><circle cx="100" cy="200" r="63" fill="none" stroke="#8a5f0e" stroke-width="3"/>`
    : `<circle cx="100" cy="200" r="64" fill="none" stroke="#8a5f0e" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 5"/><text x="100" y="224" text-anchor="middle" font-size="66">${esc(emoji)}</text>`;
  return `<svg class="medalla" viewBox="0 0 200 284" aria-hidden="true">
<defs><linearGradient id="mOro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#f6c445"/><stop offset="1" stop-color="#a87412"/></linearGradient></defs>
<g transform="rotate(-17 100 150)">${cinta}</g><g transform="rotate(17 100 150)">${cinta}</g>
<circle cx="100" cy="200" r="80" fill="url(#mOro)" stroke="#8a5f0e" stroke-width="3"/>${centro}</svg>`;
}
function emblema(g) {
  const lg = Medios.url(g.ajustes.logo);
  if (lg) {      // el logo va siempre dentro de un círculo, con su aro claro; zoom y posición se ajustan en el editor
    const a = g.ajustes.logoAjuste || {}, t = `transform:translate(${Number(a.x) || 0}%,${Number(a.y) || 0}%) scale(${(Number(a.z) || 100) / 100})`;
    return `<span class="emblema logo ${g.ajustes.logoAro === false ? 'sinaro' : ''}"><img ${logoListo[lg] ? 'data-ok="1"' : ''} src="${logoListo[lg] ? logoListo[lg].url : esc(lg)}" style="${t}" alt=""></span>`;
  }
  const p = (g.presenta || '').replace(/presenta.*$/i, '').trim().toUpperCase().split(/\s+/);
  const arriba = p[0] || 'FERLANER', abajo = p.slice(1).join(' ') || 'MUNCHEN';
  return `<svg class="emblema" viewBox="0 0 300 300" role="img" aria-label="${esc(arriba + ' ' + abajo)}">
<circle cx="150" cy="150" r="148" fill="#f6c445"/><circle cx="150" cy="150" r="139" fill="#17132f"/>
<circle cx="150" cy="150" r="92" fill="#8f7fd6" stroke="#f6c445" stroke-width="5"/>
<path id="eArr" d="M38 150a112 112 0 0 1 224 0" fill="none"/><path id="eAba" d="M24 150a126 126 0 0 0 252 0" fill="none"/>
<g fill="#fff7e3" font-family="Archivo,sans-serif" font-weight="800" font-size="34" letter-spacing="3" text-anchor="middle">
<text><textPath href="#eArr" startOffset="50%">${esc(arriba)}</textPath></text>
<text><textPath href="#eAba" startOffset="50%">${esc(abajo)}</textPath></text></g>
<text x="26" y="160" font-size="20" fill="#f6c445" text-anchor="middle">★</text><text x="274" y="160" font-size="20" fill="#f6c445" text-anchor="middle">★</text>
<text x="150" y="186" font-size="100" text-anchor="middle">🍺</text></svg>`;
}
/* El logo se recorta solo: se quitan los márgenes que traiga la imagen y se centra en un cuadrado,
   para que un logo redondo quede clavado en su círculo aunque el archivo no sea cuadrado. */
const logoListo = {};
function cuadrarLogo(img) {
  const orig = img.getAttribute('src'); img.dataset.ok = '1';
  try {
    const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data, px = (X, Y) => (Y * W + X) * 4;
    const esq = [px(0, 0), px(W - 1, 0), px(0, H - 1), px(W - 1, H - 1)], f = esq[0];
    const dif = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
    const fondo = i => (d[f + 3] < 24 ? d[i + 3] < 24 : d[i + 3] < 24 || dif(i, f) < 60);
    let x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1;
    if (esq.every(fondo)) {          // hay margen alrededor: se busca dónde empieza el dibujo
      x0 = W; y0 = H; x1 = y1 = -1;
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!fondo(px(X, Y))) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
      if (x1 < 0 || (x1 - x0) * (y1 - y0) < W * H * .1) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    }
    const lado = Math.max(x1 - x0, y1 - y0) + 1, o = document.createElement('canvas'); o.width = o.height = lado;
    o.getContext('2d').drawImage(c, (x0 + x1 + 1 - lado) / 2, (y0 + y1 + 1 - lado) / 2, lado, lado, 0, 0, lado, lado);
    const e = o.getContext('2d').getImageData(0, 0, lado, lado).data, q = (X, Y) => (Y * lado + X) * 4, m = Math.round(lado * .04);
    const vacio = i => e[i + 3] < 24 || (d[f + 3] >= 24 && Math.abs(e[i] - d[f]) + Math.abs(e[i + 1] - d[f + 1]) + Math.abs(e[i + 2] - d[f + 2]) < 60);
    const redondo = [q(m, m), q(lado - 1 - m, m), q(m, lado - 1 - m), q(lado - 1 - m, lado - 1 - m)].every(vacio);
    logoListo[orig] = { url: o.toDataURL('image/png'), redondo };
    img.src = logoListo[orig].url;
  } catch (err) { }
}
document.addEventListener('load', e => { const el = e.target; if (el.tagName === 'IMG' && el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('logo') && !el.dataset.ok) cuadrarLogo(el); }, true);
/* Focos de gala: haces de luz que barren la pantalla y destellos de flash */
function focosHtml(n = 12) {
  let h = '<div class="focos" aria-hidden="true"><i></i><i></i><i></i><i></i>';
  for (let i = 0; i < n; i++) h += `<b style="left:${(Math.random() * 96 + 2).toFixed(1)}%;top:${(Math.random() * 90 + 4).toFixed(1)}%;animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(2.4 + Math.random() * 2.6).toFixed(2)}s"></b>`;
  return h + '</div>';
}
function ponerBokeh(n = 26) {
  const b = document.createElement('div'); b.className = 'bokeh';
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = 4 + Math.random() * 16;
    h += `<i style="width:${s}vmax;height:${s}vmax;left:${Math.random() * 100 - 8}%;top:${Math.random() * 100 - 8}%;--a:${(.07 + Math.random() * .2).toFixed(2)};--t:${(14 + Math.random() * 18).toFixed(0)}s;--dx:${(Math.random() * 8 - 4).toFixed(1)}vmax;--dy:${(Math.random() * 8 - 4).toFixed(1)}vmax"></i>`;
  }
  b.innerHTML = h; document.body.prepend(b);
}

/* ---------- Conexión en tiempo real ----------
   La pantalla manda; los móviles le envían mensajes. Se usa un servidor MQTT público
   (no hace falta cuenta). Con ?local se usa el propio navegador, para ensayar sin internet. */
const Red = {
  /* Los dos últimos van por el puerto 443, el de cualquier web: sirven en redes que cortan los demás puertos. No cambies el orden: el número va en el código de sala. */
  SERVIDORES: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io:443'],
  ORDEN: [0, 3, 1, 4, 2],
  /* indice: número de servidor, 'L' (local), 'X' (el de ?broker=) o null para que la pantalla pruebe hasta dar con uno */
  conectar({ sala, anfitrion, indice, alMensaje, alCambio }) {
    const yo = { conectado: false, indice, enviar() { } };
    if (indice === 'L') {
      const bc = new BroadcastChannel('ferlaner-' + sala);
      bc.onmessage = e => { if (e.data.c === (anfitrion ? 'in' : 'est')) alMensaje(e.data.d); };
      yo.enviar = d => bc.postMessage({ c: anfitrion ? 'est' : 'in', d });
      yo.conectado = true; setTimeout(() => alCambio(true), 0);
      return yo;
    }
    const tema = 'ferlaner/v1/' + sala + '/';
    const lista = indice == null ? this.ORDEN : [indice];
    let c, n = 0;
    const intenta = () => {
      const i = lista[n % lista.length], fijo = yo.indice != null;
      const url = i === 'X' ? QS.get('broker') : this.SERVIDORES[i];
      let ok = false, muerto = false;
      yo.intento = n + 1; if (!fijo) setTimeout(() => { if (!yo.conectado) alCambio(false); }, 0);
      c = mqtt.connect(url, { clientId: 'fm_' + uid(12), clean: true, keepalive: 30, connectTimeout: fijo ? 8000 : 5000, reconnectPeriod: fijo ? 2000 : 0, queueQoSZero: false });
      c.on('connect', () => {
        ok = true; yo.indice = i; c.options.reconnectPeriod = 2000;
        c.subscribe(tema + (anfitrion ? 'in' : 'est'), { qos: 1 });
        yo.conectado = true; alCambio(true);
      });
      c.on('message', (t, p) => { let m; try { m = JSON.parse(new TextDecoder().decode(p)); } catch (e) { return; } alMensaje(m); });
      c.on('error', () => { });
      c.on('close', () => {
        yo.conectado = false; alCambio(false);
        if (!ok && !fijo && !muerto) { muerto = true; try { c.end(true); } catch (e) { } n++; setTimeout(intenta, 500); }
      });
    };
    intenta();
    yo.enviar = (d, qos = 1) => {
      if (c) c.publish(tema + (anfitrion ? 'est' : 'in'), JSON.stringify(d), anfitrion ? { qos: 0, retain: true } : { qos });
    };
    return yo;
  },
};

/* ---------- Sonidos (sintetizados, sin archivos) ---------- */
const Son = (() => {
  let ctx, activo = true, rol = null;
  const ac = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function ruido(dur) {
    const c = ac(), b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; return s;
  }
  function golpe(t, vol, dur, frec, tipo = 'bandpass') {
    const c = ac(), s = ruido(dur), f = c.createBiquadFilter(), g = c.createGain();
    f.type = tipo; f.frequency.value = frec; f.Q.value = .7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur);
  }
  function nota(d, frec, dur, vol = .12, tipo = 'triangle') {
    const c = ac(), t = c.currentTime + d, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = frec;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  function tom(d, f) {
    const c = ac(), t = c.currentTime + d, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f / 2, t + .18);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + .25);
  }
  const seguro = fn => (...a) => { if (!activo) return; try { fn(...a); } catch (e) { } };
  return {
    activar(v) { activo = v; if (!v) this.parar(); },
    get activo() { return activo; },
    parar() { clearInterval(rol); rol = null; },
    redoble: seguro(() => {
      clearInterval(rol); const c = ac(); let t = c.currentTime + .05;
      rol = setInterval(() => { while (t < c.currentTime + .3) { golpe(t, .14 + Math.random() * .12, .05, 1400 + Math.random() * 700); t += .043 + Math.random() * .012; } }, 100);
    }),
    platillo: seguro(() => golpe(ac().currentTime, .45, 1.8, 5200, 'highpass')),
    fanfarria: seguro(() => [[523, 0, .2], [659, .15, .2], [784, .3, .2], [1047, .45, .8], [784, .45, .8], [1319, .6, 1]].forEach(([f, d, l]) => { nota(d, f, l, .1, 'sawtooth'); nota(d, f / 2, l, .07, 'square'); })),
    pop: seguro(() => { nota(0, 880, .08, .07, 'sine'); nota(.06, 1320, .12, .07, 'sine'); }),
    tic: seguro(() => golpe(ac().currentTime, .2, .03, 3200)),
    pito: seguro(agudo => nota(0, agudo ? 1320 : 660, agudo ? .55 : .16, .14, 'square')),
    aplausos: seguro(() => { const t = ac().currentTime; for (let i = 0; i < 280; i++) { const d = Math.random() * 2.8; golpe(t + d, (.05 + Math.random() * .13) * Math.sin(Math.PI * d / 2.8), .03, 900 + Math.random() * 2600); } }),
    bocina: seguro(() => [[0, .16], [.22, .16], [.44, .9]].forEach(([d, l]) => [466, 554, 698].forEach(f => nota(d, f, l, .08, 'sawtooth')))),
    badum: seguro(() => { tom(0, 190); tom(.17, 140); setTimeout(() => golpe(ac().currentTime, .4, 1.1, 5200, 'highpass'), 430); }),
    trombon: seguro(() => [[0, 311, .34], [.36, 294, .34], [.72, 277, .34], [1.08, 262, 1.1]].forEach(([d, f, l]) => { nota(d, f, l, .11, 'sawtooth'); nota(d, f / 2, l, .07, 'square'); })),
    acierto: seguro(() => { nota(0, 659, .14, .1); nota(.12, 988, .3, .1); }),
  };
})();

/* ---------- Confeti y serpentinas ---------- */
const Confeti = (() => {
  let cv, cx, ps = [], st = [], raf = 0;
  const cols = ['#f6c445', '#cfc6ff', '#e0334a', '#fff7e3', '#8f7fd6'];
  function prepara() {
    cv ||= $('#confeti'); if (!cv) return false;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    cx = cv.getContext('2d'); return true;
  }
  function bucle() {
    raf = 0; cx.clearRect(0, 0, cv.width, cv.height);
    ps = ps.filter(p => p.y < cv.height + 40 && p.v > 0);
    for (const p of ps) {
      p.vy += .16 * p.g; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.v--;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 1); cx.restore();
    }
    st = st.filter(t => t.v > 0 && t.pts[0].y < cv.height + 60);
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const t of st) {          // cada serpentina es una cinta que se va desenrollando y cae haciendo eses
      t.vy += .11 * t.g; t.vx *= .988; t.x += t.vx; t.y += t.vy; t.f += .33; t.v--;
      t.pts.push({ x: t.x + Math.sin(t.f) * t.a, y: t.y + Math.cos(t.f * .7) * t.a * .4 });
      if (t.pts.length > t.n) t.pts.shift();
      cx.strokeStyle = t.c; cx.lineWidth = t.w; cx.beginPath(); cx.moveTo(t.pts[0].x, t.pts[0].y);
      for (let i = 1; i < t.pts.length; i++) cx.lineTo(t.pts[i].x, t.pts[i].y);
      cx.stroke();
    }
    if (ps.length || st.length) raf = requestAnimationFrame(bucle);
  }
  return {
    lanzar(n = 180) {
      if (!prepara()) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = Math.min(n, 24);
      const W = cv.width, H = cv.height, s = Math.max(.5, W / 1400);
      for (let i = 0; i < n; i++) {
        const der = i % 2;
        ps.push({ x: der ? W + 10 : -10, y: H * (.3 + Math.random() * .45), vx: (der ? -1 : 1) * (5 + Math.random() * 14) * s, vy: -(5 + Math.random() * 11) * s, g: s, w: (6 + Math.random() * 8) * s, h: (10 + Math.random() * 10) * s, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], v: 300 });
      }
      if (!raf) raf = requestAnimationFrame(bucle);
    },
    serpentinas(n = 16) {
      if (!prepara()) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = Math.min(n, 4);
      const W = cv.width, H = cv.height, s = Math.max(.5, W / 1400);
      for (let i = 0; i < n; i++) {
        const der = i % 2;
        st.push({ x: der ? W + 10 : -10, y: H * (.45 + Math.random() * .4), vx: (der ? -1 : 1) * (7 + Math.random() * 13) * s, vy: -(9 + Math.random() * 11) * s, g: s, a: (10 + Math.random() * 16) * s, f: Math.random() * 6, w: (4 + Math.random() * 4) * s, n: 34 + Math.floor(Math.random() * 26), c: cols[(i + 1) % cols.length], v: 420, pts: [{ x: der ? W + 10 : -10, y: H * .6 }] });
      }
      if (!raf) raf = requestAnimationFrame(bucle);
    },
  };
})();

const REACCIONES = ['😂', '🔥', '👏', '🍺', '😱', '❤️', '🤡', '💀'];
const FICHAS = ['🦊', '🐸', '🦄', '🐷', '🐔', '🦖', '🐙', '🦍', '🐧', '🦉', '🐺', '🐮', '🦁', '🐵', '🦈', '🐢', '👽', '🤠'];

/* ---------- Música propia (archivos de audio en media/) ---------- */
const Musica = (() => {
  let a = null, actual = '', vol = .5;
  return {
    pon(src, bucle = true) {
      if (!src || tipoMedia(src) !== 'audio') return this.para();
      if (src === actual && a && !a.paused) return;
      this.para(true); actual = src;
      const el = a = new Audio(Medios.url(src)); el.loop = bucle; el.volume = 0; el.play().catch(() => { if (a === el) { a = null; actual = ''; } });
      const id = setInterval(() => { if (el !== a) return clearInterval(id); el.volume = Math.min(vol, el.volume + vol / 12); if (el.volume >= vol) clearInterval(id); }, 50);
    },
    para(ya) {
      const el = a; a = null; actual = ''; if (!el) return;
      if (ya) return el.pause();
      const id = setInterval(() => { el.volume = Math.max(0, el.volume - .05); if (el.volume <= .01) { el.pause(); clearInterval(id); } }, 50);
    },
  };
})();

/* ---------- Selfis y diplomas ---------- */
function reducirFoto(file, lado = 160) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = lado;
      const m = Math.min(i.width, i.height);
      c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, lado, lado);
      URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .72));
    };
    i.onerror = no; i.src = u;
  });
}
/* Diploma 1080×1350 para compartir. d: { gala, presenta, premio, emoji, nombre, por, foto } */
async function diploma(d) {
  try { await Promise.all(['900 italic 90px Archivo', '800 40px Archivo', '600 30px Archivo'].map(f => document.fonts.load(f))); } catch (e) { }
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), F = "Archivo, system-ui, sans-serif";
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#231b4b'); g.addColorStop(.45, '#151130'); g.addColorStop(1, '#0c0a1d');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 24; i++) {
    const R = 50 + r() * 150; x.beginPath(); x.arc(r() * W, r() * H, R, 0, 7);
    x.fillStyle = `rgba(150,132,235,${.05 + r() * .11})`; x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(200,188,255,.14)'; x.stroke();
  }
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.strokeRect(40, 40, W - 80, H - 80);
  const ajusta = (t, peso, tam, y, max = 940) => { do { x.font = `${peso} ${tam}px ${F}`; tam -= 4; } while (x.measureText(t).width > max && tam > 30); x.fillText(t, W / 2, y); };
  x.textAlign = 'center';
  x.fillStyle = '#fff7e3'; ajusta((d.presenta || '').toUpperCase(), '800', 30, 122);
  x.fillStyle = '#cfc6ff'; ajusta(d.gala || '', '600', 36, 172);
  for (const a of [-17, 17]) { x.save(); x.translate(W / 2, 470); x.rotate(a * Math.PI / 180); x.fillStyle = '#c8102e'; x.fillRect(-52, -250, 104, 270); x.fillStyle = '#ffc400'; x.fillRect(-26, -250, 52, 270); x.restore(); }
  const cy = 560, R = 190, og = x.createLinearGradient(W / 2 - R, cy - R, W / 2 + R, cy + R);
  og.addColorStop(0, '#fff0b8'); og.addColorStop(.45, '#f6c445'); og.addColorStop(1, '#a87412');
  x.beginPath(); x.arc(W / 2, cy, R, 0, 7); x.fillStyle = og; x.fill(); x.lineWidth = 6; x.strokeStyle = '#8a5f0e'; x.stroke();
  const img = d.foto ? await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = d.foto; }) : null;
  if (img) { x.save(); x.beginPath(); x.arc(W / 2, cy, R - 28, 0, 7); x.clip(); x.drawImage(img, W / 2 - R + 28, cy - R + 28, 2 * (R - 28), 2 * (R - 28)); x.restore(); x.beginPath(); x.arc(W / 2, cy, R - 28, 0, 7); x.stroke(); }
  else { x.font = '170px sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(d.emoji || '🏅', W / 2, cy + 12); x.textBaseline = 'alphabetic'; }
  x.fillStyle = '#cfc6ff'; ajusta('El premio a', '600', 38, 850);
  x.fillStyle = '#fff7e3'; ajusta((d.premio || '').toUpperCase(), '800', 66, 928);
  x.fillStyle = '#f6c445'; ajusta(d.nombre || '', '900 italic', 132, 1078);
  if (d.por) { x.fillStyle = '#fff7e3'; ajusta('“' + d.por + '”', '900 italic', 48, 1160); }
  x.fillStyle = '#cfc6ff'; ajusta(new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }), '600', 30, 1262);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}

/* ---------- Fotos, vídeos y música guardados en este navegador ----------
   El editor guarda aquí los archivos que eliges, así no hay que subir nada a ningún sitio.
   En la gala se referencian como «idb:clave.ext». */
const Medios = (() => {
  const urls = {}, minis = {}; let db = null;
  const abrir = () => db ? Promise.resolve(db) : new Promise((ok, no) => {
    const r = indexedDB.open('ferlaner-medios', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(db = r.result); r.onerror = () => no(r.error);
  });
  const op = (modo, fn) => abrir().then(d => new Promise((ok, no) => { const t = d.transaction('m', modo), q = fn(t.objectStore('m')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }));
  const todo = () => Promise.all([op('readonly', s => s.getAllKeys()), op('readonly', s => s.getAll())]);
  const aDataUrl = b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); });
  return {
    async cargar() {
      try { const [ks, vs] = await todo(); ks.forEach((k, i) => { if (k.startsWith('mini:')) minis[k.slice(5)] = vs[i]; else if (!urls[k]) urls[k] = URL.createObjectURL(vs[i]); }); } catch (e) { }
    },
    es: s => typeof s === 'string' && s.startsWith('idb:'),
    url(s) { return this.es(s) ? urls[s.slice(4)] || '' : s || ''; },
    paraMovil(s) { return this.es(s) ? minis[s.slice(4)] || '' : s || ''; },   // a los móviles solo viaja una miniatura
    async guardar(file) {
      let ext = ((file.name.match(/\.(\w{2,5})$/) || [])[1] || 'bin').toLowerCase(), blob = file, mini = '';
      if (file.type.startsWith('image/')) {
        const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
        const dib = (max, cuadrado) => {
          const c = document.createElement('canvas'), x = c.getContext('2d');
          if (cuadrado) { const m = Math.min(img.width, img.height); c.width = c.height = max; x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, max, max); }
          else { const k = Math.min(1, max / Math.max(img.width, img.height)); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); x.drawImage(img, 0, 0, c.width, c.height); }
          return c;
        };
        const png = /png/.test(file.type);
        mini = dib(88, true).toDataURL(png ? 'image/png' : 'image/jpeg', .7);
        if (!/gif|svg/.test(file.type)) { blob = await new Promise(ok => dib(1920).toBlob(ok, png ? 'image/png' : 'image/jpeg', .88)); ext = png ? 'png' : 'jpg'; }
      }
      const k = uid(8) + '.' + ext;
      await op('readwrite', s => { s.put(blob, k); if (mini) s.put(mini, 'mini:' + k); });
      urls[k] = URL.createObjectURL(blob); if (mini) minis[k] = mini;
      return 'idb:' + k;
    },
    /* Recorta una foto en cuadrado con el zoom y la posición elegidos en el editor: así queda igual en todas partes */
    async recortar(ref, aj = {}, lado = 640) {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = this.url(ref); });
      const c = document.createElement('canvas'); c.width = c.height = lado; const x = c.getContext('2d');
      const k = lado / Math.min(img.width, img.height) * (Number(aj.z) || 100) / 100;
      x.fillStyle = '#17132f'; x.fillRect(0, 0, lado, lado);
      x.translate(lado / 2 + (Number(aj.x) || 0) / 100 * lado, lado / 2 + (Number(aj.y) || 0) / 100 * lado); x.scale(k, k); x.drawImage(img, -img.width / 2, -img.height / 2);
      const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88));
      const m = document.createElement('canvas'); m.width = m.height = 88; m.getContext('2d').drawImage(c, 0, 0, 88, 88);
      const key = uid(8) + '.jpg', mini = m.toDataURL('image/jpeg', .7);
      await op('readwrite', s => { s.put(blob, key); s.put(mini, 'mini:' + key); });
      urls[key] = URL.createObjectURL(blob); minis[key] = mini;
      return 'idb:' + key;
    },
    async borrar(ref) {
      if (!this.es(ref)) return; const k = ref.slice(4); delete urls[k]; delete minis[k];
      try { await op('readwrite', s => { s.delete(k); s.delete('mini:' + k); }); } catch (e) { }
    },
    /* Recorre todo lo guardado de uno en uno (clave, texto), sin tener todos los archivos en memoria a la vez */
    async cadaUno(f) { const [ks, vs] = await todo(); for (let i = 0; i < ks.length; i++) await f(ks[i], typeof vs[i] === 'string' ? vs[i] : await aDataUrl(vs[i]), i, ks.length); },
    async exportar() { const o = {}, [ks, vs] = await todo(); for (let i = 0; i < ks.length; i++) o[ks[i]] = typeof vs[i] === 'string' ? vs[i] : await aDataUrl(vs[i]); return o; },
    async importar(o) { for (const k in o) { const v = k.startsWith('mini:') ? o[k] : await (await fetch(o[k])).blob(); await op('readwrite', s => s.put(v, k)); } await this.cargar(); },
  };
})();
