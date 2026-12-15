// ══════════════ v46 · CARTAS EN GRANDE AL TOCARLAS, CARTAS NUEVAS DE SUPER ELI Y JOSE MALO, Y EL MINIJUEGO DE LAS PIZZAS ══════════════
// Lo que pidió Ser:
//   · En Colección y mazos, tocar una carta (o mantenerla pulsada) la abre en grande. En Personajes no hacía nada y al
//     mantener pulsado salía el menú del navegador («Copiar imagen, Descargar imagen…»).
//   · Las fotos nuevas de Super Eli (250) y de Jose malo, nunca muere (247), con sus textos nuevos.
//   · Jose malo, nunca muere: ya no se busca a ciegas. Si hay una Criatura Particular - Jose en el cementerio, va directa a
//     tu mano.
//   · Super Eli: «Hay que sonreír». Al atacar con ella sale un minijuego: dos caras sonrientes, una por cada jugador del
//     combate, frente a frente. En 10 segundos hay que darle pizzas a la tuya deslizando el dedo deprisa de abajo arriba:
//     cuanto más rápido, más pizzas por deslizamiento y más sonríe. Si la tuya sonríe más que la del rival, +2 al ataque.

// ── 0) El menú está abierto aunque lleve otra clase (en el evento lleva «e43-pag»): con className === 'show', en la página
//       del evento el botón de atrás pedía salir del juego en vez de volver al inicio ──
M7.abierto = function () { const e = this.el(); return !!e && e.classList.contains('show'); };

// ── 1) Colección: tocar una carta la abre en grande (también los Personajes y las cartas del evento que ya tienes) ──
const ZOOM46 = { col: false };
const EXTRA46 = '.m8-per:not(.no), .e43-c.mia';
const SEL46 = SEL34 + ', ' + EXTRA46;
_info34 = (o => function (tile) {
  if (tile && tile.classList) {
    if (tile.classList.contains('m8-per')) { const d = tile.querySelector('[data-per]'), p = d && PERSONAJES_CARTAS.find(x => x.id === d.dataset.per); return p ? { per: p } : null; }
    if (tile.classList.contains('e43-c')) { const m = (tile.getAttribute('onclick') || '').match(/M7\.carta\('([^']+)'\)/), t = m && TPL_POR_ID[m[1]]; return t ? { t, id: m[1] } : null; }
  }
  return o.apply(this, arguments);
})(_info34);
_src34 = (o => function (inf) {
  if (inf && inf.per) { const p = inf.per; return CARD_IMAGES[p.name + '_personaje'] || _url34(_makeFaceRaw({ ...p, tipo_carta: 'personaje', personaje: p.name, uid: 'per_' + p.id, red: true })); }
  return o.apply(this, arguments);
})(_src34);
_pie34 = (o => function (inf) {
  if (inf && inf.per) { const p = inf.per; return `<b>${p.emoji} ${esc(p.name)}</b><small>Personaje${p.t2 ? ' · 2.ª temporada' : ''} · ${p.luEmoji} ${esc(p.lugar)} · ${p.elEmoji} ${esc(p.elemento)}</small>`; }
  return o.apply(this, arguments);
})(_pie34);
// la lista para deslizar de una a otra incluye ahora los Personajes y las cartas del evento
abrirZoom34 = function (tile) {
  const inf = _info34(tile); if (!inf) return false;
  const cont = tile.parentElement;
  ZOOM34.lista = [...(cont ? cont.querySelectorAll(SEL46) : [tile])].filter(x => x.parentElement === cont && _info34(x));
  ZOOM34.i = Math.max(0, ZOOM34.lista.indexOf(tile)); if (ZOOM34.lista.indexOf(tile) < 0) ZOOM34.lista = [tile];
  ZOOM34.abierto = true; ZOOM34.armado = false;
  const el = _el34(); _pinta34();
  el.classList.remove('fuera'); void el.offsetWidth; el.classList.add('ver');
  try { sfx.tick && sfx.tick(); } catch (e) { }
  return true;
};
window.abrirZoom34 = abrirZoom34;
cerrarZoom34 = (o => function () { ZOOM46.col = false; return o.apply(this, arguments); })(cerrarZoom34);
window.cerrarZoom34 = cerrarZoom34;
// abierta desde la colección: debajo, el botón de intercambiar que tenía la ficha
_pinta34 = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const el = _el34(), inf = _info34(ZOOM34.lista[ZOOM34.i]), pie = el.querySelector('.z34-pie');
    if (ZOOM46.col && inf && inf.t && COL.cartas[inf.id] > 0 && pie) pie.insertAdjacentHTML('beforeend', `<button class="z34-nav z46-int" onclick="cerrarZoom34();INT17.nueva('codigo','${inf.id}')">🤝 Intercambiar</button>`);
  } catch (e) { }
  return r;
})(_pinta34);
// la pulsación larga, también para los Personajes y las cartas del evento (las demás ya la tenían)
document.addEventListener('pointerdown', e => {
  if (ZOOM34.abierto || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const tile = e.target.closest && e.target.closest(EXTRA46); if (!tile || !_info34(tile)) return;
  ZOOM34.tile = tile; ZOOM34.x = e.clientX; ZOOM34.y = e.clientY; ZOOM34.t0 = performance.now();
  clearTimeout(ZOOM34.timer);
  ZOOM34.timer = setTimeout(() => {
    ZOOM34.timer = setTimeout(() => {
      ZOOM34.timer = null;
      if (ZOOM34.tile === tile && document.body.contains(tile) && abrirZoom34(tile)) { ZOOM34.porPulsar = true; try { navigator.vibrate && navigator.vibrate(12); } catch (x) { } }
    }, 40);
  }, ESPERA34 - 40);
}, true);
// sin el menú del navegador («Copiar imagen…») al mantener pulsado un Personaje: se abre en grande
document.addEventListener('contextmenu', e => {
  const tile = e.target.closest && e.target.closest(EXTRA46); if (!tile) return;
  e.preventDefault();
  if (!ZOOM34.abierto && _info34(tile)) { if (ZOOM34.timer) { clearTimeout(ZOOM34.timer); ZOOM34.timer = null; } if (abrirZoom34(tile) && e.button !== 2) ZOOM34.porPulsar = true; }
}, true);
// un toque en una carta tuya de la colección (o del evento) la abre en grande; en el editor de mazos un toque la sigue
// metiendo en el mazo, y en los intercambios la sigue eligiendo (ahí se ve en grande manteniéndola pulsada)
document.addEventListener('click', e => {
  if ((ZOOM34.porPulsar || Date.now() < ZOOM34.comerHasta) && e.target.closest && e.target.closest(EXTRA46)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  if (ZOOM34.abierto || ZOOM34.porPulsar || Date.now() < ZOOM34.comerHasta) return;
  if (typeof M7 === 'undefined' || !M7.abierto()) return;
  const pg = M7.pila[M7.pila.length - 1];
  if (!((pg === 'coleccion' && M7.tab === 'cartas') || pg === 'evento')) return;
  const t = e.target.closest && e.target.closest('.m7-cc:not(.no), .m8-per:not(.no), .m14-ec:not(.no), .m14-escalera:not(.no), .e43-c.mia');
  if (!t || t.closest('.m17-grid, #modal, #zoom34')) return;
  const tile = t.classList.contains('m14-ec') ? t.querySelector('.m14-ecc') : t.classList.contains('m14-escalera') ? t.querySelector('.m14-ecarta') : t;
  if (!tile || !_info34(tile)) return;
  e.stopImmediatePropagation(); e.preventDefault();
  ZOOM46.col = true;
  if (!abrirZoom34(tile)) ZOOM46.col = false;
}, true);
// desde la v45, Personajes es un filtro de Cartas y sus caras se quedaban sin pintar (salía el marco vacío)
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try { const p = this.pila[this.pila.length - 1]; if (p === 'coleccion' && this.tab === 'cartas' && this.filtro === 'personajes') this.carasPersonajes(); } catch (e) { }
  return r;
})(M7.pinta);
// y el «Tienes 4 de 1» de Personajes: contaba los desbloqueados de las dos temporadas
M7.p_coleccion = (o => function () {
  const h = o.apply(this, arguments);
  if (this.tab !== 'cartas' || this.filtro !== 'personajes') return h;
  const t2 = this.temporada === 2, d = HISTORIA.desbloqueados(), lista = PERSONAJES_CARTAS.filter(p => !!p.t2 === t2);
  return h.replace(/Tienes \d+ de \d+\./, `Tienes ${lista.filter(p => d.includes(p.name)).length} de ${lista.length}.`);
})(M7.p_coleccion);
// el aviso de la primera vez ya habla de tocar
M7.aviso = (o => function (txt) { return o.call(this, txt === '💡 Mantén pulsada una carta para verla en grande' ? '💡 Toca una carta para verla en grande' : txt); })(M7.aviso);

// ── 2) Las cartas nuevas: fotos (en build_v46.py, assets46) y textos ──
{
  const J = T2_TPL.find(t => t.id === 't2_jose_malo'), S = T2_TPL.find(t => t.id === 't2_super_eli');
  if (J) J.desc = 'Si alguna Criatura Particular - Jose va al cementerio, usa esta carta para recuperarla y llevártela a tu mano';
  if (S) S.hab = Object.assign(S.hab || {}, { desc: 'Hay que sonreír. Si sonríes más que tu rival, cuando decidas atacarle, esta criatura suma +2 puntos a su poder de ataque' });
}

// ── 3) Jose malo, nunca muere: el Jose del cementerio va directo a tu mano (el último que cayó, si hay varios) ──
{
  const jose46 = async (pid, card) => {
    const cem = G.cementerio || [], joses = cem.filter(_esJose43);
    if (!joses.length) { addLog(`⚰️ ${card.name}: no hay ningún Jose en el cementerio`); try { showToast && showToast('No hay ningún Jose en el cementerio'); } catch (e) { } return 'sinEfecto'; }
    const c = joses[joses.length - 1];
    cem.splice(cem.indexOf(c), 1);
    Object.assign(c, { mod: 0, combateMod: 0, habUsada: false });
    G.players[pid].hand.push(c);
    try { FX6.maldicion(FX6.cementerio()); } catch (e) { }
    addLog(`⚰️ Jose malo, nunca muere: ${pName(pid)} recupera a ${c.emoji || ''} ${c.name} del cementerio`, 'hab');
    try { await revela39(pid, c); } catch (e) { }
    try { checkDiscard(pid); } catch (e) { }
  };
  // como todos los hechizos desde la v45: después, se le enseña a quien no lo haya visto
  EF.jose_malo = async function (pid, card) {
    const r = await jose46.apply(this, arguments);
    try { if (r !== 'sinEfecto' && card && card.uid && (card.tipo_carta === 'hechizo' || card.tipo_carta === 'instantanea')) await ensenaUsado45(pid, card); } catch (e) { console.warn('rival46', e); }
    return r;
  };
  EF.jose_malo._v45 = true;
}

// ── 4) Super Eli: «Hay que sonreír» ──
const SONRISA46 = { seg: 10, k: 45 };                    // la sonrisa sube con las pizzas: 1 − e^(−pizzas/45)
const IA_PIZZAS46 = [[40, 65], [60, 90], [80, 115]];    // la IA, según la dificultad (fácil, normal, difícil)
const sonrisaDe46 = n => 1 - Math.exp(-Math.max(0, n) / SONRISA46.k);
function pizzasIA46() {
  const f = RT23.forzado('sonrisaIA'); if (f !== undefined) return f;
  const [lo, hi] = IA_PIZZAS46[RT23.nivel()]; return Math.round(lo + RT23.rnd() * (hi - lo));
}
// pizzas por deslizamiento según la velocidad (en alturas de pantalla por segundo)
const pizzasPorGesto46 = v => v >= 2.6 ? 4 : v >= 1.6 ? 3 : v >= 0.8 ? 2 : 1;

// ── el dibujo: la cara, la pizza y el fondo ──
function pintaCara46(g, x, y, r, s, o = {}) {
  g.save(); g.translate(x, y); const k = 1 + (o.bote || 0) * 0.08; g.scale(k, k);
  if (!o.oculto && s > 0.55) {
    const a = Math.min(1, (s - 0.55) / 0.4), h = g.createRadialGradient(0, 0, r * 0.85, 0, 0, r * (1.3 + 0.3 * a));
    h.addColorStop(0, `rgba(255,214,90,${0.5 * a})`); h.addColorStop(1, 'rgba(255,214,90,0)');
    g.fillStyle = h; g.beginPath(); g.arc(0, 0, r * 1.6, 0, Math.PI * 2); g.fill();
  }
  const f = g.createRadialGradient(-r * 0.3, -r * 0.38, r * 0.08, 0, 0, r);
  if (o.oculto) { f.addColorStop(0, '#a49b8c'); f.addColorStop(1, '#5a5348'); } else { f.addColorStop(0, '#fff3b0'); f.addColorStop(0.55, '#ffd23f'); f.addColorStop(1, '#f0a012'); }
  g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.lineWidth = Math.max(2, r * 0.045); g.strokeStyle = o.oculto ? '#2e2a24' : '#8a4b08'; g.stroke();
  if (o.oculto) {
    g.fillStyle = '#f1e8d4'; g.font = `700 ${Math.round(r * 1.05)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, r * 0.06);
    g.restore(); return;
  }
  const tinta = '#3b1f0a';
  // mofletes
  g.fillStyle = `rgba(255,90,90,${0.12 + 0.5 * s})`;
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * r * 0.56, r * 0.16, r * 0.17, r * 0.105, 0, 0, Math.PI * 2); g.fill(); }
  // ojos: abiertos y mirando al rival; con mucha sonrisa se cierran en arco (^ ^)
  const ex = r * 0.34, ey = -r * 0.2, mira = (o.mira || 0) * r * 0.06, cierre = Math.max(0, Math.min(1, (s - 0.5) / 0.3));
  g.fillStyle = tinta; g.strokeStyle = tinta; g.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const cx = sx * ex + mira;
    if (cierre < 1) {
      g.beginPath(); g.ellipse(cx, ey, r * 0.085, Math.max(0.5, r * 0.15 * (1 - cierre)), 0, 0, Math.PI * 2); g.fill();
      if (cierre < 0.6) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(cx - r * 0.025 + mira * 0.3, ey - r * 0.06 * (1 - cierre), r * 0.03, 0, Math.PI * 2); g.fill(); g.fillStyle = tinta; }
    }
    if (cierre > 0) { g.globalAlpha = cierre; g.lineWidth = r * 0.07; g.beginPath(); g.arc(sx * ex, ey + r * 0.07, r * 0.13, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.globalAlpha = 1; }
  }
  // cejas
  g.lineWidth = r * 0.04; const by = ey - r * (0.25 + 0.08 * s);
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * ex - r * 0.1, by + r * 0.025); g.quadraticCurveTo(sx * ex, by - r * 0.035 - s * r * 0.04, sx * ex + r * 0.1, by + r * 0.025); g.stroke(); }
  // boca: de una raya a una sonrisa de oreja a oreja, con dientes y lengua
  const w = r * (0.5 + 0.66 * s), yl = r * (0.34 - 0.08 * s) - r * 0.13 * s, abre = Math.max(0, (s - 0.12) / 0.88);
  const top = yl + r * 0.07 * s, bot = yl + r * (0.07 + 0.5 * abre);
  const cT = 2 * top - yl, cB = 2 * bot - yl;
  if (abre <= 0.02) {
    g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(-w / 2, yl); g.quadraticCurveTo(0, yl + r * 0.2 * s + r * 0.02, w / 2, yl); g.stroke();
  } else {
    const boca = () => { g.beginPath(); g.moveTo(-w / 2, yl); g.quadraticCurveTo(0, cT, w / 2, yl); g.quadraticCurveTo(0, cB, -w / 2, yl); g.closePath(); };
    boca(); g.fillStyle = '#5b1410'; g.fill();
    g.save(); boca(); g.clip();
    if (s > 0.35) { const th = r * (0.05 + 0.07 * s); g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-w / 2, yl); g.quadraticCurveTo(0, cT, w / 2, yl); g.lineTo(w / 2, yl + th); g.quadraticCurveTo(0, cT + th, -w / 2, yl + th); g.closePath(); g.fill(); }
    g.fillStyle = '#e8566a'; g.beginPath(); g.ellipse(0, bot + r * 0.04, w * 0.27, r * (0.04 + 0.15 * abre), 0, 0, Math.PI * 2); g.fill();
    g.restore();
    boca(); g.lineWidth = r * 0.045; g.strokeStyle = tinta; g.stroke();
  }
  g.restore();
  // con la sonrisa muy grande, brillos alrededor
  if (s > 0.8) {
    const a = Math.min(1, (s - 0.8) / 0.15), t = (o.t || 0);
    for (let i = 0; i < 6; i++) {
      const ang = t * 0.9 + i * Math.PI / 3, d = r * (1.22 + 0.08 * Math.sin(t * 3 + i)), px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d, q = r * 0.09 * (0.7 + 0.3 * Math.sin(t * 5 + i * 2));
      g.globalAlpha = a; g.fillStyle = '#fff2b0'; g.beginPath();
      g.moveTo(px, py - q * 2); g.quadraticCurveTo(px, py, px + q * 2, py); g.quadraticCurveTo(px, py, px, py + q * 2); g.quadraticCurveTo(px, py, px - q * 2, py); g.quadraticCurveTo(px, py, px, py - q * 2); g.fill();
    }
    g.globalAlpha = 1;
  }
}
function pintaPizza46(g, x, y, sz, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(-sz * 0.5, -sz * 0.3); g.quadraticCurveTo(0, -sz * 0.5, sz * 0.5, -sz * 0.3); g.lineTo(0, sz * 0.58); g.closePath(); g.fill();
  g.lineWidth = Math.max(1, sz * 0.05); g.strokeStyle = '#c46a12'; g.stroke();
  g.fillStyle = '#d88a2c'; g.beginPath(); g.moveTo(-sz * 0.56, -sz * 0.36); g.quadraticCurveTo(0, -sz * 0.66, sz * 0.56, -sz * 0.36); g.lineTo(sz * 0.5, -sz * 0.24); g.quadraticCurveTo(0, -sz * 0.5, -sz * 0.5, -sz * 0.24); g.closePath(); g.fill();
  g.fillStyle = '#c8322b';
  for (const [px, py, pr] of [[-0.17, -0.16, 0.1], [0.16, -0.12, 0.09], [0, 0.16, 0.08]]) { g.beginPath(); g.arc(px * sz, py * sz, pr * sz, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
function fondo46(W, H) {   // el mantel de cuadros de la pizzería, dibujado una vez
  const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const y0 = H * 0.7, lado = Math.max(26, W / 14);
  g.save(); g.beginPath(); g.rect(0, y0, W, H - y0); g.clip();
  g.fillStyle = '#efe4cf'; g.fillRect(0, y0, W, H - y0);
  g.fillStyle = 'rgba(176,34,34,.55)';
  for (let x = 0; x < W; x += lado * 2) g.fillRect(x, y0, lado, H - y0);
  for (let y = y0; y < H; y += lado * 2) g.fillRect(0, y, W, lado);
  const v = g.createLinearGradient(0, y0, 0, H); v.addColorStop(0, 'rgba(12,6,3,.85)'); v.addColorStop(0.35, 'rgba(12,6,3,.45)'); v.addColorStop(1, 'rgba(12,6,3,.7)');
  g.fillStyle = v; g.fillRect(0, y0, W, H - y0);
  g.restore();
  return c;
}

// ── el minijuego en una pantalla ──
// lados: [{ pid, modo: 'persona' | 'ia' | 'oculto', meta }] (meta: las pizzas que hará la IA).
// Devuelve las pizzas de cada lado (null si es de otro móvil). Al acabar deja la pantalla puesta: el veredicto la sustituye.
function juegoSonrisa46(lados, { seg = SONRISA46.seg, atk } = {}) {
  return new Promise(res => {
    const pers = lados.map(l => l.modo === 'persona'), dos = pers[0] && pers[1], uno = pers.indexOf(true), nadie = uno < 0;
    const dueno = atk !== undefined ? atk : lados[0].pid, rival = lados.find(l => l.pid !== dueno) || lados[1];
    const etiqueta = l => l.modo === 'persona' ? (dos ? 'Desliza en tu mitad' : 'Tú') : l.modo === 'ia' ? '🤖 IA' : '📱 Juega en su móvil';
    const ayuda = nadie ? `${_who23(dueno)} ataca con Super Eli: si su cara sonríe más que la de ${_who23(rival.pid)}, suma +2.`
      : dos ? 'Cada uno en su mitad: desliza el dedo hacia arriba, rápido, para darle pizzas a tu cara. Cuanto más rápido, más pizzas. Gana la que más sonría.'
      : `${lados[uno].pid === dueno ? 'Si tu cara sonríe más que la del rival, Super Eli suma +2.' : `${_who23(dueno)} te ataca con Super Eli: si su cara sonríe más que la tuya, suma +2.`} Desliza el dedo hacia arriba, rápido, para darle pizzas a tu cara: cuanto más rápido, más pizzas.`;
    const el = _ov23('rt23-sonrisa', `<canvas class="rt23-cv"></canvas>
      ${lados.map((l, i) => `<div class="s46-lado l${i}" style="--pc:${_col23(l.pid)}"><b>${_nom23(l.pid)}</b><small>${etiqueta(l)}</small><em>${l.modo === 'oculto' ? '🍕 ?' : '🍕 0'}</em></div>`).join('')}
      <div class="rt23-hud"><div class="rt23-tit">😄 Hay que sonreír</div><div class="rt23-reloj">${seg}</div></div>
      <div class="rt23-centro"><div class="rt23-cuenta"></div><p class="rt23-ayuda">${ayuda}</p></div>`);
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), reloj = el.querySelector('.rt23-reloj'), cuenta = el.querySelector('.rt23-cuenta'), ayudaEl = el.querySelector('.rt23-ayuda');
    const marc = [0, 1].map(i => el.querySelector(`.s46-lado.l${i} em`)), cajas = [0, 1].map(i => el.querySelector(`.s46-lado.l${i}`));
    let W = 0, H = 0, fondo = null;
    const cara = i => { const r = Math.min(W * 0.165, H * 0.15); return { x: W * (i ? 0.74 : 0.26), y: H * 0.33, r }; };
    const medir = () => {
      const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      fondo = fondo46(W, H);
      cajas.forEach((c, i) => { const f = cara(i); c.style.top = Math.round(f.y + f.r * 1.12) + 'px'; });
    };
    medir(); addEventListener('resize', medir);
    const S = { t: nadie ? 0 : -3.2, a: 0, fin: false, n: [0, 0], vis: [0, 0], s: [0, 0], bote: [0, 0], vuelan: [], textos: [], trazos: new Map(), cp: '' };
    const escala = nadie ? 4 : 1;
    // la IA: sus pizzas, en tandas de 1 a 4 repartidas por los 10 segundos
    const plan = lados.map(l => {
      if (l.modo !== 'ia') return [];
      const tandas = []; let q = Math.max(0, Math.round(l.meta || 0));
      while (q > 0) { const b = Math.min(q, 1 + Math.floor(Math.random() * 4)); tandas.push(b); q -= b; }
      const ts = tandas.map(() => 0.2 + Math.random() * (seg - 0.6)).sort((a, b) => a - b);
      return tandas.map((n, j) => ({ t: ts[j], n }));
    });
    const ladoDe = x => dos ? (x < W / 2 ? 0 : 1) : uno;
    const lanzar = (i, x, y, n) => {
      S.n[i] += n;
      if (lados[i].modo !== 'oculto') marc[i].textContent = '🍕 ' + S.n[i];
      const f = cara(i);
      for (let j = 0; j < n; j++) S.vuelan.push({ i, x0: x + (j - (n - 1) / 2) * 14, y0: y, x1: f.x, y1: f.y + f.r * 0.32, t0: S.a + j * 0.06 * escala, dur: (0.36 + Math.random() * 0.08) * escala, giro: (Math.random() - 0.5) * 8, lado: (Math.random() - 0.5) * W * 0.18 });
      if (pers[i]) S.textos.push({ x, y: y - 10, t0: S.a, txt: '+' + n + (n === 4 ? ' ¡Volando!' : n === 3 ? ' ¡Rápido!' : '') });
      _sfx23('whoosh');
    };
    // deslizar hacia arriba: al levantar el dedo (o a mitad, si el gesto es muy largo)
    const gesto = (d, x, y, ahora) => {
      const dy = d.y - y, dx = x - d.x, dt = Math.max(16, ahora - d.t);
      if (dy < Math.max(26, H * 0.035) || dy < Math.abs(dx) * 0.7) return false;
      const v = (dy / H) / (dt / 1000);
      if (!S.fin && S.t >= 0) lanzar(d.i, x, y, pizzasPorGesto46(v));
      return true;
    };
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); if (nadie) return;
      const i = ladoDe(ev.clientX); if (i < 0 || !pers[i]) return;
      S.trazos.set(ev.pointerId, { i, x: ev.clientX, y: ev.clientY, t: performance.now(), pts: [[ev.clientX, ev.clientY, S.t]] });
    }, { passive: false });
    el.addEventListener('pointermove', ev => {
      const d = S.trazos.get(ev.pointerId); if (!d) return; ev.preventDefault();
      d.pts.push([ev.clientX, ev.clientY, S.t]); if (d.pts.length > 12) d.pts.shift();
      if (d.y - ev.clientY > H * 0.3 && gesto(d, ev.clientX, ev.clientY, performance.now())) { d.x = ev.clientX; d.y = ev.clientY; d.t = performance.now(); }
    }, { passive: false });
    const suelta = ev => { const d = S.trazos.get(ev.pointerId); if (!d) return; S.trazos.delete(ev.pointerId); gesto(d, ev.clientX, ev.clientY, performance.now()); };
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
    let hecho = false;
    const valores = () => lados.map((l, i) => l.modo === 'persona' ? S.n[i] : l.modo === 'ia' ? Math.max(0, Math.round(l.meta || 0)) : null);
    const resolver = () => { if (hecho) return; hecho = true; res(valores()); };
    const acabar = () => {
      S.fin = true; reloj.textContent = '0'; reloj.classList.remove('prisa');
      cuenta.textContent = '¡Tiempo!'; _sfx23('victory');
      const otro = lados.find(l => l.modo === 'oculto');
      setTimeout(() => {
        if (OV23.el === el) {
          cuenta.textContent = '';
          if (otro) { ayudaEl.innerHTML = `⏳ Esperando a ${_who23(otro.pid)}…`; ayudaEl.style.opacity = 1; }
          // por si nadie la sustituye (se cae la conexión…), no se queda puesta
          setTimeout(() => { if (OV23.el === el) _cerrarOv23(); }, 30000);
        }
        resolver();
      }, nadie ? 500 : 950);
    };
    let ult = performance.now();
    const paso = ahora => {
      if (!OV23.el || OV23.el !== el) return;
      const dt = Math.min(0.05, (ahora - ult) / 1000) * escala; ult = ahora;
      if (!S.fin) S.t += dt;
      S.a += dt;
      if (S.t < 0) { const c = Math.ceil(-S.t), s = c > 3 ? '' : String(c); if (s !== S.cp) { S.cp = s; cuenta.textContent = s; if (s) _sfx23('tick'); } }
      else if (!S.fin) {
        if (S.cp !== '¡YA!' && S.t < 0.6) { S.cp = '¡YA!'; cuenta.textContent = nadie ? '' : '¡YA!'; _sfx23('whoosh'); if (!nadie) ayudaEl.style.opacity = 0; }
        else if (S.t >= 0.6 && cuenta.textContent && S.cp === '¡YA!') cuenta.textContent = '';
        const q = Math.max(0, Math.ceil(seg - S.t)); if (reloj.textContent !== String(q)) { reloj.textContent = q; reloj.classList.toggle('prisa', q <= 3); }
        plan.forEach((p, i) => { while (p.length && p[0].t <= S.t) { const e = p.shift(); const cx = W * (i ? 0.75 : 0.25); lanzar(i, cx + (Math.random() - 0.5) * W * 0.22, H * (0.86 + Math.random() * 0.06), e.n); } });
        if (S.t >= seg) { plan.forEach((p, i) => { const r = p.reduce((a, e) => a + e.n, 0); if (r) lanzar(i, W * (i ? 0.75 : 0.25), H * 0.9, r); p.length = 0; }); acabar(); }
      }
      // las pizzas en el aire: al llegar a la boca, la cara sonríe un poco más
      S.vuelan = S.vuelan.filter(p => {
        if (S.a - p.t0 < p.dur) return true;
        S.vis[p.i]++; S.bote[p.i] = 1; return false;
      });
      for (const i of [0, 1]) {
        const meta = sonrisaDe46(S.vis[i]); S.s[i] += (meta - S.s[i]) * Math.min(1, dt / escala * 7);
        S.bote[i] = Math.max(0, S.bote[i] - dt / escala * 5);
      }
      // dibujo
      g.clearRect(0, 0, W, H);
      if (fondo) g.drawImage(fondo, 0, 0, W, H);
      g.save(); g.font = `700 ${Math.round(Math.min(W, H) * 0.06)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,231,166,.75)';
      g.fillText('vs', W / 2, cara(0).y); g.restore();
      const tt = performance.now() / 1000;
      lados.forEach((l, i) => { const f = cara(i); pintaCara46(g, f.x, f.y, f.r, S.s[i], { mira: i ? -1 : 1, bote: S.bote[i], oculto: l.modo === 'oculto', t: tt }); });
      if (dos) { g.save(); g.strokeStyle = 'rgba(255,231,166,.35)'; g.lineWidth = 2; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(W / 2, cara(0).y + cara(0).r * 1.9); g.lineTo(W / 2, H); g.stroke(); g.restore(); }
      // la pista: una pizza con una flecha hacia arriba en la parte de abajo de quien juega
      if (!S.fin && !nadie) {
        const ps = dos ? [0, 1] : [uno];
        ps.forEach(i => {
          const px = dos ? W * (i ? 0.75 : 0.25) : W / 2, py = H * 0.86, b = Math.sin(tt * 5) * 6;
          pintaPizza46(g, px, py, Math.min(W, H) * 0.07, 0);
          g.save(); g.strokeStyle = 'rgba(255,231,166,.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(px, py - H * 0.06 - b); g.lineTo(px, py - H * 0.15 - b); g.moveTo(px - 12, py - H * 0.13 - b); g.lineTo(px, py - H * 0.15 - b - 2); g.lineTo(px + 12, py - H * 0.13 - b); g.stroke(); g.restore();
        });
      }
      // el rastro del dedo
      S.trazos.forEach(d => { if (d.pts.length < 2) return; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,244,214,.5)'; g.lineWidth = 6; g.beginPath(); d.pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); });
      // pizzas volando
      const sz = Math.min(W, H) * 0.06;
      S.vuelan.forEach(p => {
        const u = Math.max(0, Math.min(1, (S.a - p.t0) / p.dur)); if (S.a < p.t0) return;
        const e = u * u * (3 - 2 * u), mx = (p.x0 + p.x1) / 2 + p.lado, my = Math.min(p.y0, p.y1) - H * 0.06;
        const x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * mx + e * e * p.x1, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * my + e * e * p.y1;
        pintaPizza46(g, x, y, sz * (1 - 0.45 * e), p.giro * u);
      });
      // +3 ¡Rápido!
      S.textos = S.textos.filter(t => S.a - t.t0 < 0.8);
      S.textos.forEach(t => { const u = (S.a - t.t0) / 0.8; g.save(); g.globalAlpha = 1 - u; g.font = `700 ${Math.round(Math.min(W, H) * 0.05)}px Georgia, serif`; g.textAlign = 'center'; g.fillStyle = '#ffe7a6'; g.strokeStyle = 'rgba(40,20,5,.9)'; g.lineWidth = 4; g.strokeText(t.txt, t.x, t.y - u * 50); g.fillText(t.txt, t.x, t.y - u * 50); g.restore(); });
      requestAnimationFrame(paso);
    };
    el._fin = () => { removeEventListener('resize', medir); resolver(); };   // si la quita otra pantalla, cuenta lo que lleve
    el._sonrisa = S;
    requestAnimationFrame(paso);
  });
}
window.juegoSonrisa46 = juegoSonrisa46;

// ── el veredicto: las dos caras como han quedado ──
// mio: el lado de quien lo ve (−1 si solo mira). En la mesa, si no juega nadie en persona, se cierra solo.
function veredicto46(pids, pz, mio = -1, { atk, persona = mio >= 0 } = {}) {
  if (RED.modo === 'anfitrion' && RED.sinPersona) return Promise.resolve(true);
  return new Promise(res => {
    const dueno = atk !== undefined ? atk : pids[0], a = pids.indexOf(dueno), b = 1 - a;
    const gana = pz[a] > pz[b] ? a : pz[b] > pz[a] ? b : -1;
    const titulo = gana < 0 ? '¡Empate de sonrisas!' : `¡Sonríe más ${_who23(pids[gana])}!`;
    const texto = gana === a ? 'Super Eli suma <b>+2</b> a su ataque' : 'Super Eli no suma nada';
    const el = _ov23('rt23-sonrisa s46-v', `<div class="rt23-res"><div class="rt23-res-in s46-ver">
      <div class="s46-caras">${pids.map((p, i) => `<figure class="${i === gana ? 'gana' : ''}"><canvas width="240" height="240"></canvas><figcaption><b class="rt23-who" style="--pc:${_col23(p)}">${_nom23(p)}${i === mio ? ' (tú)' : ''}</b><span>🍕 ${pz[i]}</span></figcaption></figure>`).join('<span class="s46-vs">vs</span>')}</div>
      <h3>${titulo}</h3><p>${texto}</p>${persona ? '<button class="rt23-btn oro">Seguir</button>' : ''}</div></div>`);
    el.querySelectorAll('.s46-caras canvas').forEach((c, i) => { const g = c.getContext('2d'); pintaCara46(g, 120, 118, 92, sonrisaDe46(pz[i]), { mira: i ? -1 : 1, t: 0.4 }); });
    _sfx23(gana < 0 ? 'tie' : 'victory');
    let hecho = false; const fin = () => { if (hecho) return; hecho = true; clearTimeout(tm); if (OV23.el === el) _cerrarOv23(); res(true); };
    const tm = setTimeout(fin, persona ? 12000 : 2600);
    const bt = el.querySelector('.rt23-btn'); if (bt) bt.onclick = fin;
  });
}
window.veredicto46 = veredicto46;
// en línea, en el móvil de quien juega
async function sonrisaRed46(pid, i, pids, modos, meta, atk) {
  if (RED.modo === 'anfitrion' && RED.sinPersona) return pizzasIA46();   // el asiento ha pasado a la IA
  const v = await juegoSonrisa46(pids.map((p, j) => ({ pid: p, modo: modos[j], meta: meta[j] })), { atk });
  return v[i];
}
window.sonrisaRed46 = sonrisaRed46;
try { FN_OK25.add('sonrisaRed46'); FN_OK25.add('veredicto46'); } catch (e) { }

// ── quién juega y dónde: en este móvil (una persona o dos, cada una en su mitad), en el de un invitado, o la IA ──
async function duelSonrisa46(atk, def) {
  if (RT23.auto()) { const f = RT23.forzado('sonrisa'); if (f) return { a: f[0], b: f[1] }; return { a: Math.floor(gRnd() * 121), b: Math.floor(gRnd() * 121) }; }
  const pids = [atk, def], red = RED.modo === 'anfitrion' && enRed25();
  const T = pids.map(p => red && esRemoto(p) ? (RT23.persona(p) ? 'remoto' : 'ia') : RT23.persona(p) ? 'local' : 'ia');
  const meta = T.map(t => t === 'ia' ? pizzasIA46() : null), pz = [null, null], tareas = [];
  const cuenta = v => { const n = Math.round(+v); return Number.isFinite(n) ? Math.max(0, Math.min(500, n)) : null; };
  if (T.includes('local')) {
    tareas.push(juegoSonrisa46(pids.map((p, i) => ({ pid: p, modo: T[i] === 'local' ? 'persona' : T[i] === 'ia' ? 'ia' : 'oculto', meta: meta[i] })), { atk })
      .then(v => T.forEach((t, i) => { if (t === 'local') pz[i] = v[i]; })));
  }
  T.forEach((t, i) => {
    if (t !== 'remoto') return;
    const modos = T.map((u, j) => j === i ? 'persona' : u === 'ia' ? 'ia' : 'oculto');
    tareas.push(pedir25(pids[i], 'fn', { f: 'sonrisaRed46', a: [pids[i], i, pids, modos, meta, atk] }).then(v => { pz[i] = cuenta(v); }));
  });
  if (!tareas.length) await juegoSonrisa46(pids.map((p, i) => ({ pid: p, modo: 'ia', meta: meta[i] })), { atk });   // IA contra IA: se ve deprisa
  await Promise.all(tareas);
  T.forEach((t, i) => { if (t === 'ia') pz[i] = meta[i]; if (pz[i] === null) pz[i] = pizzasIA46(); });
  // el veredicto, a cada uno en su pantalla
  const vs = [];
  const locales = [0, 1].filter(i => T[i] === 'local');
  vs.push(veredicto46(pids, pz, locales.length === 1 ? locales[0] : -1, { atk, persona: locales.length > 0 }));
  T.forEach((t, i) => { if (t === 'remoto' && esRemoto(pids[i])) vs.push(pedir25(pids[i], 'fn', { f: 'veredicto46', a: [pids, pz, i, { atk, persona: true }] })); });   // (si ya juega la IA por él, no)
  await Promise.all(vs);
  return { a: pz[0], b: pz[1] };
}
window.duelSonrisa46 = duelSonrisa46;

HABS.super_eli = { modo: 'combate', roles: ['a'], etiqueta: '😄 Hay que sonreír', fx: 'sagrado',
  async usar(c, pid, ctx, side) {
    const atk = pid, def = side === 'a' ? ctx.def : ctx.atk;
    const r = await duelSonrisa46(atk, def);
    if (r.a > r.b) {
      _ef(ctx, side, 'add', 2, 'Super Eli', `sonríe más (${r.a} contra ${r.b} pizzas)`);
      try { FX6.sagrado(FX6.puesto(pid), 0xffe6f4); } catch (e) { }
      addLog(`😄 Super Eli: ${pName(atk)} sonríe más que ${pName(def)} (${r.a} pizzas contra ${r.b}) y suma +2 al ataque`, 'hab');
    } else addLog(`😐 Super Eli: ${pName(atk)} no sonríe más que ${pName(def)} (${r.a} pizzas contra ${r.b}), no suma nada`, 'hab');
    return true;
  } };

// ── el botón de atrás no saca de un minijuego a medias ──
if (typeof ATRAS45 !== 'undefined') ATRAS45.paso = (o => function () {
  if (typeof OV23 !== 'undefined' && OV23.abierto) { this.aviso('Termina la prueba para seguir'); return 'hecho'; }
  return o.apply(this, arguments);
})(ATRAS45.paso);
