// ══════════════ v28 · PREMIOS POR INTERCAMBIAR: CLUBCAMPERAS Y TRES FUNDAS ══════════════
// Se cuentan los intercambios hechos (en directo o con código): COL.stats.trueques. Al hacer 1, 5 y 20 se desbloquean las
// fundas de Lucky Luke, San Mikel Oyarzabal y España, y en «Retos y recompensas» se recogen sus ClubCamperas.
// Las imágenes son las que mandó Ser (assets28, preparadas con assets28/prepara.py): Lucky Luke recortado sin el fondo
// amarillo, el cuadro de San Oyarzabal y el escudo de España como máscara para teñirlo (oro sobre granate y, en la de
// Personaje, granate sobre blanco). Las tres, como todas, con su versión para las cartas de Personaje.

const _IM28 = {};
Object.entries(FOTOS28).forEach(([k, src]) => { const im = new Image(); im.onload = () => _refresca28(k); im.src = src; _IM28[k] = im; });
const _ok28 = k => { const im = _IM28[k]; return im && im.complete && im.naturalWidth ? im : null; };
function _refresca28(k) {   // la imagen ya está: se rehacen la funda en la mesa y su vista previa
  ['azul', 'rojo'].forEach(v => { delete _FUNDA_TX2[k + ':' + v]; });
  delete _FPREV[k];
  try { if (fundaActual() === k && G && G.players) needRebuild = true; } catch (e) { }
}
function _tinta28(x, im, cx, cy, w, color, sombra) {   // el escudo (máscara blanca) del color que toque
  const W = Math.max(2, Math.round(w)), H = Math.max(2, Math.round(w * im.naturalHeight / im.naturalWidth));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const y = c.getContext('2d');
  y.drawImage(im, 0, 0, W, H); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, W, H);
  x.save(); if (sombra) { x.shadowColor = sombra; x.shadowBlur = W * 0.03; x.shadowOffsetY = W * 0.015; }
  x.drawImage(c, cx - W / 2, cy - H / 2); x.restore();
}
function _rayos28(x, W, H, cx, cy, col) {   // rayos de tebeo detrás del dibujo
  x.save(); x.translate(cx, cy); x.fillStyle = col;
  for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(-W * 0.09, -H); x.lineTo(W * 0.09, -H); x.closePath(); x.fill(); }
  x.restore();
}

Object.assign(FUNDAS15, {
  // ── Lucky Luke: el amarillo de sus tebeos, con rayos y su sombra en el suelo; la de Personaje, en blanco con el rojo del pañuelo ──
  lucky: {
    nombre: 'Funda de Lucky Luke', desc: 'El hombre que dispara más rápido que su sombra, en el amarillo de sus tebeos; la de Personaje, en blanco. Por tu primer intercambio',
    precio: null, cond: [],
    dibuja15(x, W, H, roja, e) {
      if (roja) _fondoRad15(x, W, H, '#ffffff', '#efe6d4'); else _fondoRad15(x, W, H, '#fde66e', '#e9b41c');
      _rayos28(x, W, H, W / 2, H * 0.44, roja ? 'rgba(200,50,31,.06)' : 'rgba(255,255,255,.2)');
      _marco15(x, W, H, roja ? '#c8321f' : '#3a2310', roja ? 'rgba(200,50,31,.4)' : 'rgba(58,35,16,.35)');
      const im = _ok28('lucky'); if (!im) return;
      const hh = H * 0.69, ww = hh * im.naturalWidth / im.naturalHeight, x0 = W / 2 - ww / 2 + W * 0.015, y0 = H * 0.085;
      x.fillStyle = roja ? 'rgba(58,35,16,.16)' : 'rgba(58,35,16,.25)'; x.beginPath(); x.ellipse(W / 2 + W * 0.05, y0 + hh - 5 * e, ww * 0.38, 9 * e, 0, 0, 6.2832); x.fill();
      x.drawImage(im, x0, y0, ww, hh);
    },
    letrero15: roja => ({ col: roja ? '#c8321f' : '#3a2310', font: `${Math.round(W15(0.08))}px 'CdC Fat', Rockwell, Georgia, serif`, sombra: roja ? 'rgba(0,0,0,.12)' : 'rgba(255,250,220,.55)', colP: roja ? '#3a2310' : '#c8321f' }),
    borde15: '#f4efe4',
  },
  // ── San Mikel Oyarzabal: el cuadro entero; la de Personaje, en blanco con el cuadro en un marco dorado ──
  oyarzabal: {
    nombre: 'Funda de San Mikel Oyarzabal', desc: '«Yo tengo un ángel que protege de los envidiosos». El cuadro entero; la de Personaje, en blanco con marco dorado. Por 5 intercambios',
    precio: null, cond: [],
    dibuja15(x, W, H, roja, e) {
      const im = _ok28('oyarzabal');
      if (!roja) {
        x.fillStyle = '#3a1608'; x.fillRect(0, 0, W, H);
        if (im) { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
        return;
      }
      _fondoRad15(x, W, H, '#ffffff', '#f0e6d0');
      _rayos28(x, W, H, W / 2, H * 0.4, 'rgba(201,154,62,.09)');
      _marco15(x, W, H, '#c99a3e', 'rgba(201,154,62,.4)');
      if (!im) return;
      const hh = H * 0.64, ww = hh * im.naturalWidth / im.naturalHeight, x0 = W / 2 - ww / 2, y0 = H * 0.11, m = 9 * e;
      const g = x.createLinearGradient(x0, y0, x0 + ww, y0 + hh); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#c99a3e'); g.addColorStop(1, '#7a5214');
      x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 14 * e; x.shadowOffsetY = 6 * e; x.fillStyle = g; rr(x, x0 - m, y0 - m, ww + m * 2, hh + m * 2, 5 * e); x.fill(); x.restore();
      x.drawImage(im, x0, y0, ww, hh);
    },
    letrero15: roja => roja ? ({ col: '#8a5a12', colP: '#9b1b2a', sombra: 'rgba(0,0,0,.1)' }) : ({ texto: '' }),
    borde15: '#f2ead8',
  },
  // ── España: granate con el escudo dorado y las dos estrellas, como la imagen; la de Personaje, en blanco con el escudo granate ──
  espana: {
    nombre: 'Funda de España', desc: 'Granate con el escudo dorado y sus dos estrellas; la de Personaje, en blanco con el escudo granate. Por 20 intercambios',
    precio: null, cond: [],
    dibuja15(x, W, H, roja, e) {
      const V = roja ? { f0: '#ffffff', f1: '#efe7df', trama: 'rgba(122,18,32,.05)', esc: '#a3122a', marco: '#a3122a' }
        : { f0: '#6e1320', f1: '#2e0509', trama: 'rgba(241,191,59,.05)', esc: '#f1bf3b', marco: '#f1bf3b' };
      _fondoRad15(x, W, H, V.f0, V.f1);
      x.save(); x.strokeStyle = V.trama; x.lineWidth = 1.6 * e; const s = 22 * e;   // la trama fina del fondo
      for (let j = 0; j < H / s + 1; j++) for (let i = 0; i < W / s + 1; i++) { const cx = i * s + (j % 2) * s / 2, cy = j * s * 0.9; x.beginPath(); x.moveTo(cx, cy - s * 0.3); x.lineTo(cx + s * 0.22, cy); x.lineTo(cx, cy + s * 0.3); x.lineTo(cx - s * 0.22, cy); x.closePath(); x.stroke(); }
      x.restore();
      _marco15(x, W, H, V.marco, V.marco + '66');
      const im = _ok28('espana'); if (!im) return;
      const hh = H * 0.56; _tinta28(x, im, W / 2, H * 0.43, hh * im.naturalWidth / im.naturalHeight, V.esc, roja ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.45)');
    },
    letrero15: roja => ({ col: roja ? '#a3122a' : '#f1bf3b', colP: roja ? '#a3122a' : '#f1bf3b', sombra: roja ? 'rgba(0,0,0,.1)' : 'rgba(0,0,0,.4)' }),
    borde15: '#efe9e0',
  },
});
// la vista previa no se guarda hasta que la imagen está cargada
fundaPreview = (o => function (k) { const u = o.apply(this, arguments); if (FOTOS28[k] && !_ok28(k)) delete _FPREV[k]; return u; })(fundaPreview);
window.fundaPreview = fundaPreview;

// ── Cuántos intercambios llevas ──
function cuentaTrueques28(col = COL) {
  if (!col || !col.stats) return 0;
  if (typeof col.stats.trueques !== 'number') col.stats.trueques = ((col.trueques && col.trueques.historial) || []).length;   // los que ya tenías apuntados
  return col.stats.trueques;
}
window.cuentaTrueques28 = cuentaTrueques28;
C9.trueques = n => [`Haz ${n} intercambio${n > 1 ? 's' : ''}`, () => cuentaTrueques28() >= n, () => [cuentaTrueques28(), n]];
const LOGROS28 = [{ n: 1, funda: 'lucky', p: 100 }, { n: 5, funda: 'oyarzabal', p: 300 }, { n: 20, funda: 'espana', p: 1000 }];
_hist17 = (o => function (col, h) {
  const antes = cuentaTrueques28(col);
  const r = o.apply(this, arguments);
  if (col && col.stats) { col.stats.trueques = antes + 1; if (col === COL) logro28(antes + 1); }
  return r;
})(_hist17);
function logro28(n) {
  const l = LOGROS28.find(x => x.n === n); if (!l) return;
  window._logro28 = { nombre: FUNDAS15[l.funda].nombre, p: l.p };
  setTimeout(() => {   // en un intercambio en directo lo cuenta la animación; si no, un aviso
    if (!window._logro28 || document.getElementById('tr26-anim')) return;
    M7.aviso(`🎁 ¡${window._logro28.nombre} desbloqueada! En Retos tienes ${window._logro28.p} 🏅 para recoger`); window._logro28 = null;
  }, 300);
}
animaTrueque26 = (o => function () {
  const r = o.apply(this, arguments);
  const L = window._logro28, fin = document.querySelector('#tr26-anim .tra-fin > div');
  if (L && fin) { fin.insertAdjacentHTML('beforebegin', `<p class="tra-logro">🎁 ¡${esc(L.nombre)} desbloqueada! · ${L.p} 🏅 para recoger en Retos</p>`); window._logro28 = null; }
  return r;
})(animaTrueque26);
window.animaTrueque26 = animaTrueque26;

// ── Registro: las fundas (solo se consiguen intercambiando) y los retos con sus ClubCamperas ──
{
  LOGROS28.forEach(l => {
    const k = l.funda, f = FUNDAS15[k]; f.cond = [C9.trueques(l.n)];
    FUNDAS[k] = { nombre: f.nombre, desc: f.desc, precio: null, cond: f.cond, v15: true };
    FUNDA_VAR[k] = { azul: { fondo: ['#23558A', '#0e2440'] }, rojo: { fondo: ['#B0302A', '#4a0e0a'] } };
  });
  const j = PREMIOS.map(x => x.tipo).lastIndexOf('funda');
  PREMIOS.splice(j + 1, 0, ...LOGROS28.map(l => ({ id: 'fu_' + l.funda, tipo: 'funda', ref: l.funda, nombre: FUNDAS15[l.funda].nombre, desc: FUNDAS15[l.funda].desc, precio: null, cond: FUNDAS15[l.funda].cond })));
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
  const i = RETOS.findIndex(r => r.id === 'online1');
  RETOS.splice(i < 0 ? RETOS.length : i, 0,
    { id: 'trueque1', t: 'Haz tu primer intercambio · 🎁 funda de Lucky Luke', p: 100, prog: () => [cuentaTrueques28(), 1] },
    { id: 'trueque5', t: 'Haz 5 intercambios · 🎁 funda de San Mikel Oyarzabal', p: 300, prog: () => [cuentaTrueques28(), 5] },
    { id: 'trueque20', t: 'Haz 20 intercambios · 🎁 funda de España', p: 1000, prog: () => [cuentaTrueques28(), 20] });
  // el multijugador en línea ya existe: su reto deja de estar «Próximamente»
  const o = RETOS.find(r => r.id === 'online1'); if (o) { delete o.prox; o.prog = () => [(COL.stats && COL.stats.redGanadas) || 0, 1]; }
}
// ganar una partida en línea (en el móvil de cada uno; la marca no va dentro de G para que no viaje al invitado)
const _contada28 = new WeakSet();
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (G && G._red && G.players && !G._abandonada && !_contada28.has(G)) {
      _contada28.add(G);
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal), win = sc.find(x => !x.corrupta) || sc[0];
      if (win && win.i === G.humano) { COL.stats.redGanadas = (COL.stats.redGanadas || 0) + 1; colGuardar(); }
    }
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
