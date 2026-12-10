// ══════════════ v10 · MÁS PREMIOS: títulos, fundas, fichas Ferlaner, monedas con relieve, celebraciones y frases ══════════════
// Se suman a la lista PREMIOS de la v9 (mismas reglas: se desbloquean avanzando o se compran con 🏅).

// ── Estadísticas nuevas que desbloquean premios ──
['tratos', 'combatesGanados'].forEach(k => { if (COL.stats[k] === undefined) COL.stats[k] = 0; });
colCargar = (o => function () { const r = o.apply(this, arguments); ['tratos', 'combatesGanados'].forEach(k => { if (COL.stats[k] === undefined) COL.stats[k] = 0; }); return r; })(colCargar);
window.colCargar = colCargar;
const _partidas = () => (COL.stats.prueba || 0) + (COL.stats.ia || 0);
Object.assign(C9, {
  tratos: n => [`Cierra ${n} tratos`, () => (COL.stats.tratos || 0) >= n, () => [COL.stats.tratos || 0, n]],
  combates: n => [`Gana ${n} combates contra la IA`, () => (COL.stats.combatesGanados || 0) >= n, () => [COL.stats.combatesGanados || 0, n]],
  partidas: n => [`Juega ${n} partidas`, () => _partidas() >= n, () => [_partidas(), n]],
  sobres: n => [`Abre ${n} sobres`, () => (COL.stats.sobres || 0) >= n, () => [COL.stats.sobres || 0, n]],
});

// ══ Títulos: frases del juego, de los roles y de las bromas de la pandilla ══
const TITULOS_PERS = {
  Naiara: 'La de la navaja del Bender', 'Román': 'El púgil de Camelot', Plaza: 'Crack del futbolín de Pakipalla', Alex: 'La gorra más chula del Barvel',
  Virginia: 'La de la boquilla de The Doctor', Zurdo: 'El que pincha en Berlín', Guille: 'El de los perritos del Kindin Kandan', Celes: 'El del mono de Peters',
  Sergy: 'El guitarrista de la Imprenta', Laura: 'La del gato siamés', Beto: 'El productor del Cocoon Club', 'Jose Angel': 'Plátano de Canaria con denominación de origen',
  Kike: 'El piloto de Paniagua', Elvira: 'Surfera de La Latina', Mario: 'El del carro del Bar Caribe', Nacho: 'El del pádel de Kandhavia',
  Lele: 'La de las gafas de xulo', Fer: 'El del tractor pa ligar', More: 'La del atril del Cotton Club', Lidia: 'La lectora de Centenera',
};
[
  { id: 'ti_novato', nombre: 'Nuevo en la pandilla', gratis: true },
  { id: 'ti_socio', nombre: 'Socio del Club', precio: 150, cond: [C9.partidas(5)] },
  { id: 'ti_trato', nombre: 'Maestro del Trato', precio: 500, cond: [C9.tratos(15)] },
  { id: 'ti_picado', nombre: 'Rey del Picado', precio: 500, cond: [C9.combates(15)] },
  { id: 'ti_guardo', nombre: 'Esa te la guardo', precio: 200, cond: [C9.combates(3)] },
  { id: 'ti_ronda', nombre: 'El que nunca paga la ronda', precio: 250, cond: [C9.cap('c2')] },
  { id: 'ti_tahur', nombre: 'Tahúr de terraza', precio: 400, cond: [C9.ia(5)] },
  { id: 'ti_sobres', nombre: 'Abridor compulsivo de sobres', precio: 300, cond: [C9.sobres(30)] },
  { id: 'ti_leyendas', nombre: 'Cazador de legendarias', precio: 600, cond: [C9.legend(8)] },
  { id: 'ti_jose', nombre: 'El de los cinco Jose', precio: null, cond: [C9.jose()] },
  { id: 'ti_necro', nombre: 'Experto en la Necroporra', precio: 300, cond: [C9.cartas(100)] },
  { id: 'ti_leyenda', nombre: 'Leyenda del Club', precio: null, cond: [C9.ia(25)] },
  { id: 'ti_honor', nombre: 'Socio de honor', precio: null, cond: [C9.cap('c10')] },
].forEach(x => PREMIOS.push(Object.assign({ tipo: 'titulo' }, x)));
PERSONAJES_CARTAS.forEach(p => PREMIOS.push({ id: 'ti_' + p.id, tipo: 'titulo', nombre: TITULOS_PERS[p.name] || p.name, per: p, precio: 300, cond: [C9.personaje(p.name)] }));

// ══ Fundas: lo que se ve por detrás de las cartas en la mesa (mazo, manos de los rivales, cartas boca abajo) ══
// Para añadir una funda con un logo vuestro: deja el PNG (fondo transparente) en assets10/logos/ y vuelve a construir;
// sale sola como «Funda · nombre del archivo». También se pueden añadir a mano en FUNDAS.
const FUNDAS = {
  ferlaner: { nombre: 'Ferlaner München', desc: 'La de siempre', gratis: true },
  club: { nombre: 'Escudo del Club', desc: 'Granate con el escudo dorado', fondo: ['#7a1f2b', '#3e0c14'], patron: 'damasco', logo: 'escudo', precio: 200, cond: [C9.cartas(20)] },
  terraza: { nombre: 'Noche en la terraza', desc: 'Azul noche con guirnaldas', fondo: ['#1d2b55', '#080c22'], patron: 'bombillas', logo: 'av_luna', precio: 200, cond: [C9.cap('c1')] },
  bavara: { nombre: 'Rombos bávaros', desc: 'Azul y blanco, con la ficha Ferlaner', fondo: ['#f2f6fc', '#c6d6ee'], patron: 'rombos', logo: 'ferlaner', precio: 300, cond: [C9.cap('c5')] },
  playa: { nombre: 'Atardecer', desc: 'Puesta de sol del chiringuito', fondo: ['#f2a25a', '#5a2a5a'], patron: 'rayas', logo: 'av_ola', precio: 300, cond: [C9.cap('c6')] },
  cuero: { nombre: 'Cuero y oro', desc: 'Piel con la ficha grabada en oro', fondo: ['#6a3e22', '#2e1708'], patron: 'cuero', logo: 'ferlaner_oro', precio: 400, cond: [C9.ia(10)] },
  holo: { nombre: 'Holográfica dorada', desc: 'Lámina dorada con reflejos', fondo: ['#f6d77a', '#8a5a12'], patron: 'holo', logo: 'ferlaner', precio: 600, cond: [C9.legend(5)] },
};
Object.entries(typeof FUNDA_LOGOS !== 'undefined' ? FUNDA_LOGOS : {}).forEach(([n, u], i) => {
  FUNDAS['logo' + i] = { nombre: n, desc: 'Funda con vuestro logo', fondo: [['#23558A', '#0e2440'], ['#2F6B3A', '#0e2a14'], ['#1b1410', '#000'], ['#7a1f2b', '#3e0c14']][i % 4], patron: 'liso', logoURL: u, precio: 150 };
});
Object.entries(FUNDAS).forEach(([k, f]) => PREMIOS.push({ id: 'fu_' + k, tipo: 'funda', ref: k, nombre: f.nombre, desc: f.desc, gratis: !!f.gratis, precio: f.precio, cond: f.cond }));

const _IMGS10 = {};
function _img10(src) { if (!_IMGS10[src]) { const i = new Image(); i.src = src; _IMGS10[src] = i; } const i = _IMGS10[src]; return i.complete && i.naturalWidth ? i : null; }
function _escudo(x, cx, cy, r) {   // escudo del Club: blasón con «C de C» y estrella
  x.save(); x.translate(cx, cy);
  const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#d6a84a'); g.addColorStop(1, '#7a5214');
  x.fillStyle = g; x.beginPath(); x.moveTo(-r * 0.8, -r * 0.9); x.lineTo(r * 0.8, -r * 0.9); x.lineTo(r * 0.8, r * 0.1); x.quadraticCurveTo(r * 0.75, r * 0.75, 0, r * 1.05); x.quadraticCurveTo(-r * 0.75, r * 0.75, -r * 0.8, r * 0.1); x.closePath(); x.fill();
  x.strokeStyle = '#5a3a0c'; x.lineWidth = r * 0.05; x.stroke();
  x.fillStyle = '#7a1f2b'; x.beginPath(); x.moveTo(-r * 0.66, -r * 0.76); x.lineTo(r * 0.66, -r * 0.76); x.lineTo(r * 0.66, r * 0.08); x.quadraticCurveTo(r * 0.62, r * 0.62, 0, r * 0.88); x.quadraticCurveTo(-r * 0.62, r * 0.62, -r * 0.66, r * 0.08); x.closePath(); x.fill();
  x.fillStyle = '#f0d48a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${Math.round(r * 0.62)}px 'CdC Fat', Georgia, serif`; x.fillText('C', -r * 0.26, -r * 0.18); x.fillText('C', r * 0.3, r * 0.22);
  x.font = `italic ${Math.round(r * 0.26)}px Georgia, serif`; x.fillText('de', r * 0.02, -r * 0.02);
  _estrella(x, 0, -r * 1.12, r * 0.16); x.fill();
  x.restore();
}
const _FUNDA_TX = {};
function fundaCanvas(k, W = 512, H = 716) {
  const f = FUNDAS[k] || FUNDAS.club, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const R = W * 0.06;
  // la funda: plástico con borde algo más claro y el dorso de la carta dentro
  x.fillStyle = '#d8d4cc'; rr(x, 0, 0, W, H, R); x.fill();
  x.save(); rr(x, W * 0.035, H * 0.03, W * 0.93, H * 0.94, R * 0.7); x.clip();
  const g = x.createRadialGradient(W * 0.5, H * 0.42, W * 0.08, W * 0.5, H * 0.5, H * 0.65); g.addColorStop(0, f.fondo[0]); g.addColorStop(1, f.fondo[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const P = f.patron;
  if (P === 'rombos') { x.fillStyle = 'rgba(42,90,170,.85)'; const s = W / 8; for (let i = -1; i < 10; i++) for (let j = -1; j < 14; j++) if ((i + j) % 2 === 0) { const cx = i * s, cy = j * s * 0.9; x.beginPath(); x.moveTo(cx, cy - s * 0.45); x.lineTo(cx + s / 2, cy); x.lineTo(cx, cy + s * 0.45); x.lineTo(cx - s / 2, cy); x.fill(); } }
  else if (P === 'bombillas') { for (let r = 0; r < 6; r++) { const y0 = H * (0.1 + r * 0.17); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 20; i++) { const xx = i / 20 * W, yy = y0 + Math.sin(i / 20 * Math.PI) * 26; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
      for (let i = 1; i < 20; i += 2) { const xx = i / 20 * W, yy = y0 + Math.sin(i / 20 * Math.PI) * 26 + 8; const gg = x.createRadialGradient(xx, yy, 1, xx, yy, 14); gg.addColorStop(0, 'rgba(255,230,160,1)'); gg.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = gg; x.beginPath(); x.arc(xx, yy, 14, 0, Math.PI * 2); x.fill(); } } }
  else if (P === 'rayas') { for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,255,255,${0.05 + (i % 2) * 0.05})`; x.fillRect(0, H * 0.5 + i * 22, W, 10); } }
  else if (P === 'damasco') { x.strokeStyle = 'rgba(240,212,138,.18)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const cx = (i + (j % 2) * 0.5) * W / 5, cy = j * H / 7; x.beginPath(); x.ellipse(cx, cy, 26, 40, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx, cy + 40); x.stroke(); } }
  else if (P === 'cuero') { for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,220,180'},${Math.random() * 0.06})`; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 1 + Math.random() * 2); }
    x.strokeStyle = 'rgba(240,200,120,.55)'; x.setLineDash([7, 6]); x.lineWidth = 2; rr(x, W * 0.07, H * 0.055, W * 0.86, H * 0.89, R * 0.5); x.stroke(); x.setLineDash([]); }
  else if (P === 'holo') { const h = x.createLinearGradient(0, 0, W, H); ['rgba(255,120,200,.28)', 'rgba(120,220,255,.28)', 'rgba(255,255,140,.28)', 'rgba(140,255,170,.28)', 'rgba(255,140,120,.28)'].forEach((c, i, a) => h.addColorStop(i / (a.length - 1), c)); x.fillStyle = h; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.1})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); x.moveTo(Math.random() * W, 0); x.lineTo(Math.random() * W, H); x.stroke(); } }
  // marco interior
  x.strokeStyle = 'rgba(240,212,138,.75)'; x.lineWidth = W * 0.012; rr(x, W * 0.09, H * 0.07, W * 0.82, H * 0.86, R * 0.45); x.stroke();
  x.strokeStyle = 'rgba(240,212,138,.35)'; x.lineWidth = W * 0.004; rr(x, W * 0.115, H * 0.088, W * 0.77, H * 0.824, R * 0.35); x.stroke();
  // logo
  const cx = W / 2, cy = H * 0.47, lr = W * 0.27;
  const medallon = () => { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(cx + 5, cy + 7, lr * 1.08, 0, Math.PI * 2); x.fill(); };
  if (f.logo === 'escudo') _escudo(x, cx, cy, lr * 0.95);
  else if (f.logo === 'ferlaner' || f.logo === 'ferlaner_oro') {
    const im = _img10(FERLANER_IMG_SRC); medallon();
    if (im) { x.save(); x.beginPath(); x.arc(cx, cy, lr, 0, Math.PI * 2); x.clip(); x.drawImage(im, cx - lr, cy - lr, lr * 2, lr * 2);
      if (f.logo === 'ferlaner_oro') { x.globalCompositeOperation = 'color'; x.fillStyle = '#c99a3e'; x.fillRect(cx - lr, cy - lr, lr * 2, lr * 2); x.globalCompositeOperation = 'source-over'; }
      x.restore(); }
    x.strokeStyle = '#f0d48a'; x.lineWidth = W * 0.014; x.beginPath(); x.arc(cx, cy, lr, 0, Math.PI * 2); x.stroke();
  } else if (f.logo && AV_DIBUJO[f.logo]) {
    medallon(); const r = lr; const c2 = document.createElement('canvas'); c2.width = c2.height = r * 2; const y = c2.getContext('2d');
    y.save(); y.beginPath(); y.arc(r, r, r, 0, Math.PI * 2); y.clip(); const fb = AV_FONDO[f.logo]; _avBase(y, r, fb[0], fb[1]); AV_DIBUJO[f.logo](y, r); y.restore(); _avAro(y, r);
    x.drawImage(c2, cx - r, cy - r);
  } else if (f.logoURL) { const im = _img10(f.logoURL); if (im) { const k2 = Math.min(lr * 2 / im.naturalWidth, lr * 2 / im.naturalHeight) * 1.15; x.drawImage(im, cx - im.naturalWidth * k2 / 2, cy - im.naturalHeight * k2 / 2, im.naturalWidth * k2, im.naturalHeight * k2); } }
  // letrero
  x.fillStyle = P === 'rombos' || P === 'holo' ? '#1b1410' : '#f0d48a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${Math.round(W * 0.075)}px 'CdC Gothic', Georgia, serif`; x.fillText('CLUB DE CAMPO', cx, H * 0.83);
  x.restore();
  // brillo del plástico de la funda
  const b = x.createLinearGradient(0, 0, W, H); b.addColorStop(0.25, 'rgba(255,255,255,0)'); b.addColorStop(0.4, 'rgba(255,255,255,.22)'); b.addColorStop(0.5, 'rgba(255,255,255,0)'); b.addColorStop(0.72, 'rgba(255,255,255,.08)'); b.addColorStop(0.8, 'rgba(255,255,255,0)');
  x.fillStyle = b; rr(x, 0, 0, W, H, R); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; rr(x, 1.5, 1.5, W - 3, H - 3, R); x.stroke();
  return cv;
}
function fundaActual() { const r = COL.premios && COL.premios.usar.funda; return r && FUNDAS[r] && premioTiene('fu_' + r) ? r : 'ferlaner'; }
function fundaTex(k) {
  if (_FUNDA_TX[k]) return _FUNDA_TX[k];
  const f = FUNDAS[k], cv = fundaCanvas(k), t = prepTex(new THREE.CanvasTexture(cv));
  // si el logo aún no había cargado, se rehace en cuanto esté
  const src = f.logo && f.logo.startsWith('ferlaner') ? FERLANER_IMG_SRC : f.logoURL;
  t._provisional = !!(src && !_img10(src));
  if (t._provisional) setTimeout(() => { const viejo = _FUNDA_TX[k]; if (viejo && viejo._provisional) { delete _FUNDA_TX[k]; try { needRebuild = true; } catch (e) { } } }, 400);
  _FUNDA_TX[k] = t; return t;
}
backTex = (o => function (isRed) { const k = fundaActual(); return isRed || k === 'ferlaner' ? o.apply(this, arguments) : fundaTex(k); })(backTex);
window.backTex = backTex;
const _FPREV = {};
function fundaPreview(k) {
  if (_FPREV[k]) return _FPREV[k];
  if (k === 'ferlaner') return CB_BLUE;
  const f = FUNDAS[k], src = f.logo && f.logo.startsWith('ferlaner') ? FERLANER_IMG_SRC : f.logoURL;
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 224; cv.getContext('2d').drawImage(fundaCanvas(k), 0, 0, 160, 224);
  const u = cv.toDataURL('image/png'); if (!src || _img10(src)) _FPREV[k] = u; return u;
}

// ══ Fichas Ferlaner: la misma imagen en otras monedas ══
const FICHAS = {
  clasica: { nombre: 'Ferlaner clásica', desc: 'La de siempre', gratis: true },
  plata: { nombre: 'Plata de ley', desc: 'Plata pulida', canto: 0xdfe4ea, metal: 0.92, rugos: 0.25, precio: 200, cond: [C9.partidas(10)] },
  antigua: { nombre: 'Moneda antigua', desc: 'Bronce gastado por los siglos', canto: 0x8a5a2a, metal: 0.6, rugos: 0.6, precio: 250, cond: [C9.cap('c3')] },
  peseta: { nombre: 'Peseta rubia', desc: 'Bronce de aluminio, con su leyenda', canto: 0xe6cf72, metal: 0.85, rugos: 0.3, precio: 300, cond: [C9.cap('c4')] },
  precolombina: { nombre: 'Oro precolombino', desc: 'Oro con grecas escalonadas', canto: 0xd09a2a, metal: 0.9, rugos: 0.35, precio: 400, cond: [C9.legend(3)] },
  doblon: { nombre: 'Doblón de oro', desc: 'Ocho escudos, de los del galeón', canto: 0xf0c048, metal: 0.95, rugos: 0.22, precio: 600, cond: [C9.ia(8)] },
};
Object.entries(FICHAS).forEach(([k, f]) => PREMIOS.push({ id: 'fi_' + k, tipo: 'ficha', ref: k, nombre: f.nombre, desc: f.desc, gratis: !!f.gratis, precio: f.precio, cond: f.cond }));
function _textoCirculo(x, txt, cx, cy, r, size, color, sombra) {
  x.save(); x.font = `${size}px 'CdC Gothic', Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const chars = [...txt], total = chars.reduce((a, c) => a + x.measureText(c).width, 0), ang0 = -Math.PI / 2 - total / r / 2; let a = ang0;
  for (const c of chars) { const w = x.measureText(c).width; a += w / 2 / r; x.save(); x.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.rotate(a + Math.PI / 2);
    if (sombra) { x.fillStyle = sombra[0]; x.fillText(c, 1, 1.5); x.fillStyle = sombra[1]; x.fillText(c, -0.8, -0.8); }
    x.fillStyle = color; x.fillText(c, 0, 0); x.restore(); a += w / 2 / r; }
  x.restore();
}
function fichaCanvas(k, S = 512) {
  const im = _img10(FERLANER_IMG_SRC); if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = S / 2;
  x.drawImage(im, 0, 0, S, S);
  if (k === 'clasica') return cv;
  // la imagen pasa a un solo tono de metal (se conserva el dibujo)
  const d = x.getImageData(0, 0, S, S), p = d.data;
  const tonos = { plata: [[40, 44, 52], [236, 240, 246]], antigua: [[48, 26, 10], [196, 140, 82]], peseta: [[96, 70, 16], [246, 226, 140]], precolombina: [[80, 34, 6], [250, 200, 90]], doblon: [[110, 66, 8], [255, 226, 120]] }[k];
  for (let i = 0; i < p.length; i += 4) {
    let l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; l = Math.pow(l, k === 'antigua' ? 1.1 : 0.9);
    if (k === 'antigua') l *= 0.82 + Math.random() * 0.25;
    for (let c = 0; c < 3; c++) p[i + c] = tonos[0][c] + (tonos[1][c] - tonos[0][c]) * l;
  }
  x.putImageData(d, 0, 0);
  // relieve suave: brillo arriba a la izquierda, sombra abajo
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (k === 'antigua') {   // pátina, golpes y borde irregular
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(40,70,50,${Math.random() * 0.18})`; x.beginPath(); x.arc(Math.random() * S, Math.random() * S, 4 + Math.random() * 26, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = 'rgba(30,15,5,.5)'; for (let i = 0; i < 25; i++) { x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const a = Math.random() * S, b = Math.random() * S; x.moveTo(a, b); x.lineTo(a + (Math.random() - 0.5) * 60, b + (Math.random() - 0.5) * 60); x.stroke(); }
    const v = x.createRadialGradient(R, R, R * 0.6, R, R, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,0,.55)'); x.fillStyle = v; x.fillRect(0, 0, S, S);
  }
  if (k === 'peseta') {   // anillo con leyenda y gráfila de perlas
    x.fillStyle = 'rgba(246,226,140,1)'; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.arc(R, R, R * 0.8, 0, Math.PI * 2, true); x.fill();
    _textoCirculo(x, '· CLUB DE CAMPO · UNA PESETA · 1966 ·', R, R, R * 0.895, Math.round(S * 0.06), '#7a5a10', ['rgba(80,55,5,.6)', 'rgba(255,250,210,.8)']);
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; x.fillStyle = '#b89a3a'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.975, R + Math.sin(a) * R * 0.975, S * 0.007, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = '#a08428'; x.lineWidth = S * 0.006; x.beginPath(); x.arc(R, R, R * 0.8, 0, Math.PI * 2); x.stroke();
  }
  if (k === 'precolombina') {   // greca escalonada alrededor
    x.fillStyle = '#7a3a08'; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.arc(R, R, R * 0.79, 0, Math.PI * 2, true); x.fill();
    x.fillStyle = '#f0b840';
    for (let i = 0; i < 20; i++) { x.save(); x.translate(R, R); x.rotate(i / 20 * Math.PI * 2); const u = R * 0.045, y0 = -R * 0.985;   // greca escalonada
      x.beginPath(); x.moveTo(-u * 2.5, y0 + u * 3.6); x.lineTo(-u * 2.5, y0 + u * 0.6); x.lineTo(u * 1.5, y0 + u * 0.6); x.lineTo(u * 1.5, y0 + u * 2.2); x.lineTo(-u * 0.5, y0 + u * 2.2); x.lineTo(-u * 0.5, y0 + u * 3.6); x.closePath(); x.fill();
      x.fillRect(u * 2.3, y0 + u * 0.6, u * 0.9, u * 3); x.restore(); }
    x.strokeStyle = '#f0b840'; x.lineWidth = S * 0.01; x.beginPath(); x.arc(R, R, R * 0.78, 0, Math.PI * 2); x.stroke();
  }
  if (k === 'doblon') {   // cruz de Jerusalén al fondo y contorno de moneda acuñada a martillo
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(200,140,40,.35)';
    x.fillRect(R - S * 0.035, S * 0.05, S * 0.07, S * 0.9); x.fillRect(S * 0.05, R - S * 0.035, S * 0.9, S * 0.07); x.restore();
    x.save(); x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2);   // borde irregular de moneda acuñada a martillo
    for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr2 = R * (0.88 + _hr(i * 3.7) * 0.09), px = R + Math.cos(a) * rr2, py = R + Math.sin(a) * rr2; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath();
    x.fillStyle = 'rgba(120,72,8,.9)'; x.fill('evenodd'); x.restore();
    const v = x.createRadialGradient(R, R, R * 0.7, R, R, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(120,70,5,.6)'); x.fillStyle = v; x.fillRect(0, 0, S, S);
    _textoCirculo(x, '· HISPANIARVM REX · VIII · CLVB DE CAMPO ·', R, R, R * 0.9, Math.round(S * 0.05), '#6a3e06', ['rgba(60,35,0,.5)', 'rgba(255,240,180,.7)']);
  }
  return cv;
}
const _FICHA_TX = {};
function fichaActual() { const r = COL.premios && COL.premios.usar.ficha; return r && FICHAS[r] && premioTiene('fi_' + r) ? r : 'clasica'; }
let _fichaBase = null;
function aplicarFicha() {
  try {
    const { mats } = ferCoinParts(), k = fichaActual(), F = FICHAS[k];
    if (!_fichaBase) _fichaBase = { map: mats[1].map, color: mats[1].color.clone(), m: mats[1].metalness, r: mats[1].roughness, edge: mats[0].color.clone() };
    if (k === 'clasica') { mats[1].map = mats[1].emissiveMap = _fichaBase.map; mats[1].color.copy(_fichaBase.color); mats[1].metalness = _fichaBase.m; mats[1].roughness = _fichaBase.r; mats[0].color.copy(_fichaBase.edge); }
    else {
      if (!_FICHA_TX[k]) { const cv = fichaCanvas(k); if (!cv) { setTimeout(aplicarFicha, 400); return; } _FICHA_TX[k] = prepTex(new THREE.CanvasTexture(cv)); }
      mats[1].map = mats[1].emissiveMap = _FICHA_TX[k]; mats[1].color.set(0xffffff); mats[1].metalness = Math.min(0.6, F.metal * 0.6); mats[1].roughness = F.rugos;
      mats[0].color.copy(lin(F.canto)); mats[0].metalness = F.metal; mats[0].roughness = F.rugos;
    }
    mats[0].needsUpdate = mats[1].needsUpdate = true; shadowsDirty = true;
  } catch (e) { }
}
const _FIPREV = {};
function fichaPreview(k) {
  if (_FIPREV[k]) return _FIPREV[k];
  const cv = fichaCanvas(k, 200); if (!cv) return '';
  const o = document.createElement('canvas'); o.width = o.height = 220; const x = o.getContext('2d');
  x.fillStyle = '#' + (FICHAS[k].canto || 0xf0cf72).toString(16).padStart(6, '0'); x.beginPath(); x.arc(110, 112, 104, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(110, 114, 104, 0, Math.PI * 2); x.arc(110, 110, 104, 0, Math.PI * 2, true); x.fill();
  x.save(); x.beginPath(); x.arc(110, 110, 96, 0, Math.PI * 2); x.clip(); x.drawImage(cv, 10, 10, 200, 200); x.restore();
  return (_FIPREV[k] = o.toDataURL('image/png'));
}

// ══ Monedas de «cara o cruz» con vuestra cara en relieve ══
[{ id: 'mo_clasica', nombre: 'Moneda del Club', desc: 'La de siempre', gratis: true },
 { id: 'mo_ferlaner', nombre: 'Moneda Ferlaner', desc: 'La ficha Ferlaner acuñada', precio: 150, cond: [C9.partidas(3)] }]
  .forEach(x => PREMIOS.push(Object.assign({ tipo: 'moneda' }, x)));
PERSONAJES_CARTAS.forEach(p => PREMIOS.push({ id: 'mo_' + p.id, tipo: 'moneda', nombre: `Moneda de ${p.name}`, desc: 'Su cara en relieve', per: p, precio: 300, cond: [C9.personaje(p.name)] }));
const _MON = {};
// convierte una foto en relieve metálico: altura = luminancia suavizada; luz desde arriba a la izquierda
function _relieve(img, S, metal) {
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
  const d = x.getImageData(0, 0, S, S), p = d.data, L = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) L[i] = (p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11) / 255;
  const B = new Float32Array(S * S);
  for (let pass = 0; pass < 2; pass++) { const src = pass ? B.slice() : L, dst = B; for (let y = 1; y < S - 1; y++) for (let xx = 1; xx < S - 1; xx++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += src[(y + j) * S + xx + i]; dst[y * S + xx] = s / 9; } }
  const [r0, g0, b0] = metal.oscuro, [r1, g1, b1] = metal.claro;
  for (let y = 1; y < S - 1; y++) for (let xx = 1; xx < S - 1; xx++) {
    const k = y * S + xx, dx = B[k + 1] - B[k - 1], dy = B[k + S] - B[k - S];
    let sh = 0.5 - (dx * 0.75 + dy * 0.75) * 5.5; sh = Math.max(0, Math.min(1, sh));
    const t = Math.max(0, Math.min(1, 0.22 + 0.5 * sh + 0.38 * B[k])), esp = Math.pow(Math.max(0, sh - 0.62) / 0.38, 3) * 0.6;
    p[k * 4] = Math.min(255, r0 + (r1 - r0) * t + 255 * esp); p[k * 4 + 1] = Math.min(255, g0 + (g1 - g0) * t + 240 * esp); p[k * 4 + 2] = Math.min(255, b0 + (b1 - b0) * t + 200 * esp); p[k * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0); return c;
}
const METAL_ORO = { oscuro: [92, 58, 10], claro: [255, 224, 140], base: ['#fff1c0', '#d9a845', '#7a5214'], texto: '#5a3a08' };
function _disco(x, R, M) {
  const g = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.1, R, R, R); g.addColorStop(0, M.base[0]); g.addColorStop(0.55, M.base[1]); g.addColorStop(1, M.base[2]);
  x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; x.fillStyle = i % 2 ? 'rgba(90,60,10,.55)' : 'rgba(255,245,200,.7)'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.955, R + Math.sin(a) * R * 0.955, R * 0.018, 0, Math.PI * 2); x.fill(); }
  x.strokeStyle = 'rgba(90,60,10,.6)'; x.lineWidth = R * 0.02; x.beginPath(); x.arc(R, R, R * 0.9, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,245,200,.6)'; x.beginPath(); x.arc(R, R, R * 0.89 - 1.5, Math.PI, Math.PI * 1.5); x.stroke();
  x.strokeStyle = 'rgba(90,60,10,.5)'; x.lineWidth = R * 0.012; x.beginPath(); x.arc(R, R, R * 0.7, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,245,200,.55)'; x.beginPath(); x.arc(R, R, R * 0.7 + 2, Math.PI * 1.1, Math.PI * 1.6); x.stroke();
}
function monedaCara(id) {
  if (_MON[id]) return _MON[id];
  const x0 = PREMIO[id]; if (!x0 || id === 'mo_clasica') return '';
  const img = x0.per ? _AVIMG[x0.per.name] : _img10(FERLANER_IMG_SRC);
  if (!img || !img.complete || !img.naturalWidth) return '';
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  _disco(x, R, METAL_ORO);
  const P = Math.round(R * 1.38), rel = _relieve(img, P, METAL_ORO);
  x.save(); x.beginPath(); x.arc(R, R, R * 0.68, 0, Math.PI * 2); x.clip(); x.drawImage(rel, R - P / 2, R - P / 2);
  const v = x.createRadialGradient(R, R, R * 0.45, R, R, R * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(80,50,5,.45)'); x.fillStyle = v; x.fillRect(0, 0, S, S); x.restore();
  const nombre = x0.per ? x0.per.name.toUpperCase() : 'FERLANER';
  _textoCirculo(x, `· CLUB DE CAMPO · ${nombre} · MMXXVI ·`, R, R, R * 0.8, Math.round(S * 0.068), METAL_ORO.texto, ['rgba(70,45,5,.55)', 'rgba(255,248,210,.85)']);
  return (_MON[id] = cv.toDataURL('image/png'));
}
let _MON_CRUZ = '';
function monedaCruz() {
  if (_MON_CRUZ) return _MON_CRUZ;
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  _disco(x, R, METAL_ORO);
  x.strokeStyle = 'rgba(90,60,10,.75)'; x.lineWidth = R * 0.035;
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + s * (0.35 + i * 0.3); x.beginPath(); x.ellipse(R + Math.cos(a) * R * 0.52, R + Math.sin(a) * R * 0.52, R * 0.09, R * 0.035, a + s * 1.3, 0, Math.PI * 2); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.round(S * 0.17)}px 'CdC Fat', Georgia, serif`;
  x.fillStyle = 'rgba(70,45,5,.6)'; x.fillText('CRUZ', R + 2, R + 3); x.fillStyle = 'rgba(255,248,210,.9)'; x.fillText('CRUZ', R - 1.5, R - 1.5); x.fillStyle = '#b8862e'; x.fillText('CRUZ', R, R);
  x.fillStyle = '#7a5214'; _estrella(x, R, R - R * 0.34, R * 0.1); x.fill(); _estrella(x, R, R + R * 0.34, R * 0.1); x.fill();
  _textoCirculo(x, '· CARA O CRUZ · CLUB DE CAMPO ·', R, R, R * 0.8, Math.round(S * 0.068), METAL_ORO.texto, ['rgba(70,45,5,.55)', 'rgba(255,248,210,.85)']);
  return (_MON_CRUZ = cv.toDataURL('image/png'));
}
function monedaActual() { const r = COL.premios && COL.premios.usar.moneda; return r && PREMIO[r] && premioTiene(r) ? r : 'mo_clasica'; }

// ══ Celebraciones de victoria ══
const CELEBRACIONES = {
  confeti: { nombre: 'Confeti', desc: 'Lluvia de papelitos de colores', gratis: true, emoji: '🎊' },
  fuegos: { nombre: 'Fuegos artificiales', desc: 'Cohetes sobre la mesa', precio: 300, cond: [C9.ia(3)], emoji: '🎆' },
  ferlaner: { nombre: 'Lluvia de Ferlaner', desc: 'Caen tus fichas, con su estilo', precio: 300, cond: [C9.cap('c4')], emoji: '🪙' },
  brindis: { nombre: 'Brindis', desc: 'Dos jarras chocan: ¡Salud!', precio: 400, cond: [C9.tratos(10)], emoji: '🍻' },
  traca: { nombre: 'Traca', desc: 'Petardos de punta a punta y tracazo final', precio: 400, cond: [C9.cap('c8')], emoji: '🧨' },
};
Object.entries(CELEBRACIONES).forEach(([k, c]) => PREMIOS.push({ id: 'ce_' + k, tipo: 'celebracion', ref: k, nombre: c.nombre, desc: c.desc, gratis: !!c.gratis, precio: c.precio, cond: c.cond }));
function celebracionActual() { const r = COL.premios && COL.premios.usar.celebracion; return r && CELEBRACIONES[r] && premioTiene('ce_' + r) ? r : 'confeti'; }

// ══ Frases rápidas para la partida ══
const FRASES = {
  basicas: { nombre: 'Las de siempre', gratis: true, frases: ['¡Salud!', 'Esa te la guardo', '¡Tramposo!', '¿A que te gano?', 'Sí', 'No', 'Bien jugado', '¡Ups!', 'Me la juego', 'Ni de broma'] },
  emojis: { nombre: 'Emojis', gratis: true, emojis: true, frases: ['🍺', '😂', '😡', '😏', '👏', '🔥', '💀', '🙄', '😎', '🤫', '🃏', '🎉'] },
  cartas: { nombre: 'Frases de las cartas', precio: 250, cond: [C9.cartas(40)], frases: ['Mírame', 'Fuera coñas', 'No tienes ni idea', 'Qué dices anda', 'Be water my friend', 'Venga hermano, otra', 'Alucinas niño', '¿Qué dicen mis panas?', 'Hay que saber vivir', 'Vamos queee', 'Cabeza chavales, cabeza', 'Oh vaya'] },
  pandilla: { nombre: 'La pandilla', precio: 300, cond: [C9.pers(10)], frases: ['Guille, comparte los perritos 🌭', 'Kike, ¿y la avioneta? ✈️', 'Nacho, suelta la pala 🏓', 'Zurdo, pincha algo 🎛️', 'Plaza, te reto al futbolín ⚽', 'Sergy, saca la guitarra 🎸', 'Fer, arranca el tractor 🚜', 'Jose Angel, ¿un plátano? 🍌', 'Román, guarda los guantes 🥊', 'Lele, quítate las gafas 🕶️', 'Laura, ¿y el gato? 🐱', 'Celes, ¿dónde está el mono? 🐒'] },
  barra: { nombre: 'Barra libre', precio: 300, cond: [C9.ia(5)], frases: ['¡Otra ronda!', 'Paga la ronda', 'La última y pa casa', 'Sábado travieso, domingo tieso', 'Acho, qué bien me lo he pasado', 'Tú no sabes lo a gusto que se está sentao', 'Hoy sale todo a pedir de Milhouse'] },
  bavaro: { nombre: 'Bávaro', precio: 200, cond: [C9.cap('c5')], frases: ['¡Prost!', 'Ein Bier, bitte', 'Esto en Múnich no pasa', '¡Ferlaner München!', 'Oktoberfest charro'] },
  emojis2: { nombre: 'Emojis del Club', precio: 200, cond: [C9.cap('c3')], emojis: true, frases: ['🥨', '🏖️', '⛰️', '🍷', '🎸', '🥊', '⚽', '🐱', '🌭', '✈️', '🚜', '🍌'] },
};
Object.entries(FRASES).forEach(([k, f]) => PREMIOS.push({ id: 'fr_' + k, tipo: 'frases', ref: k, nombre: f.nombre, desc: f.frases.slice(0, 4).join(' · ') + (f.frases.length > 4 ? '…' : ''), gratis: !!f.gratis, precio: f.precio, cond: f.cond }));
function frasesMias() { return Object.entries(FRASES).filter(([k]) => premioTiene('fr_' + k)); }

// ══ Integración con la v9: estado, usar, en uso ══
Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
function _usar10() { const U = COL.premios.usar; Object.entries({ titulo: 'ti_novato', funda: 'ferlaner', ficha: 'clasica', moneda: 'mo_clasica', celebracion: 'confeti' }).forEach(([k, v]) => { if (!U[k]) U[k] = v; }); }
_usar10();
colCargar = (o => function () { const r = o.apply(this, arguments); _usar10(); try { aplicarFicha(); needRebuild = true; } catch (e) { } return r; })(colCargar);
window.colCargar = colCargar;
function tituloActual() { const r = COL.premios && COL.premios.usar.titulo; return r && PREMIO[r] && premioTiene(r) ? PREMIO[r].nombre : PREMIO.ti_novato.nombre; }
usarPremio = (o => function (id) {
  const x = PREMIO[id]; if (!x || !premioTiene(id)) return false;
  const U = COL.premios.usar;
  if (x.tipo === 'titulo') U.titulo = id;
  else if (x.tipo === 'funda') { U.funda = x.ref; try { needRebuild = true; } catch (e) { } }
  else if (x.tipo === 'ficha') { U.ficha = x.ref; aplicarFicha(); }
  else if (x.tipo === 'moneda') U.moneda = id;
  else if (x.tipo === 'celebracion') U.celebracion = x.ref;
  else if (x.tipo === 'frases') return true;
  else return o.apply(this, arguments);
  colGuardar(); return true;
})(usarPremio);
premioEnUso = (o => function (x) {
  const U = COL.premios.usar;
  if (x.tipo === 'titulo') return (U.titulo || 'ti_novato') === x.id && premioTiene(x.id);
  if (x.tipo === 'funda') return fundaActual() === x.ref;
  if (x.tipo === 'ficha') return fichaActual() === x.ref;
  if (x.tipo === 'moneda') return monedaActual() === x.id;
  if (x.tipo === 'celebracion') return celebracionActual() === x.ref;
  if (x.tipo === 'frases') return premioTiene(x.id);
  return o.apply(this, arguments);
})(premioEnUso);
window.usarPremio = usarPremio;
setTimeout(aplicarFicha, 300);
