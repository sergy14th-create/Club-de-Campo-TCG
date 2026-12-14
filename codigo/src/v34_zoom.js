// ══════════════ v34 · MANTÉN PULSADA UNA CARTA PARA VERLA EN GRANDE ══════════════
// En la colección, al editar un mazo, en las listas de intercambio y en el resumen del sobre: si mantienes pulsada una
// carta (o la tocas con el botón derecho en el ordenador), se abre en grande con su foto a toda resolución. En el resumen
// del sobre basta con tocarla. Dentro, se desliza (o se usan las flechas) para pasar a la de al lado; un toque cierra.
// La pulsación larga no cuenta como toque: no mete la carta en el mazo ni abre su ficha.
const ZOOM34 = { abierto: false, lista: [], i: 0, timer: null, x: 0, y: 0, tile: null, porPulsar: false, comerHasta: 0, armado: false, x0: null };
const SEL34 = '.m7-cc:not(.no), .m17-c, .m14-ecc, .m14-ecarta, .s7-mini';
const ESPERA34 = 420;

function _info34(tile) {
  if (!tile) return null;
  let img = tile.querySelector('img[data-mini], img[data-mini26]');
  if (img) { const id = img.dataset.mini || img.dataset.mini26, t = TPL_POR_ID[id]; if (t) return { t, id }; }
  img = tile.querySelector('img[data-esp]');
  if (img) return { esp: img.dataset.esp };
  const mc = tile.querySelector('.s7-mc[data-i]');
  if (mc && SOBRE7.res) { const x = SOBRE7.res.cartas[+mc.dataset.i]; if (x) return { t: x.t, id: x.t.id, sobre: x }; }
  return null;
}
const _url34 = big => (typeof big === 'string' ? big : big.toDataURL('image/jpeg', 0.92));
function _src34(inf) {
  if (inf.t) return CARD_IMAGES[inf.id] || _url34(_makeFaceRaw(cartaDeTpl(inf.t)));
  const id = inf.esp, e = ESPECIALES14.find(x => x.id === id);
  if (id === 'escalera') return CARD_IMAGES.jose_escalera || _url34(_makeFaceRaw(ESCALERA14));
  const c = e && e.carta ? e.carta() : null;
  if (c && CARD_IMAGES[c.id]) return CARD_IMAGES[c.id];
  return _url34(e && e.img ? e.img() : _makeFaceRaw(c));
}
function _pie34(inf) {
  if (inf.t) {
    const t = inf.t, R = RAREZAS[rarezaDe(t)], tipo = { criatura: 'Criatura', legendaria: 'Criatura legendaria', jose: 'Criatura · Jose', hechizo: 'Hechizo', instantanea: 'Instantánea', objeto: 'Objeto' }[tipoCartaTpl(t)] || '';
    const n = (COL.cartas && COL.cartas[t.id]) || 0;
    return `<b>${esc(t.name)}</b><small><span style="color:${R.col}">${R.s} ${R.n}</span> · ${esc(tipo)}${t.n !== undefined ? ' · nº ' + t.n : ''}${n ? ` · tienes ${n}` : ''}</small>`;
  }
  const e = ESPECIALES14.find(x => x.id === inf.esp);
  return `<b>${esc(inf.esp === 'escalera' ? 'Jose Escalera Real' : e ? e.nombre : '')}</b><small>Carta especial</small>`;
}
function _el34() {
  let el = document.getElementById('zoom34');
  if (!el) {
    el = document.createElement('div'); el.id = 'zoom34';
    el.innerHTML = `<div class="z34-fondo"></div><figure class="z34-carta"><img alt=""></figure><div class="z34-pie"></div>
      <button class="z34-nav ant" aria-label="Carta anterior">‹</button><button class="z34-nav sig" aria-label="Carta siguiente">›</button>
      <div class="z34-hint">Toca para cerrar · desliza para ver otra</div>`;
    document.body.appendChild(el);
    el.querySelector('.ant').addEventListener('click', e => { e.stopPropagation(); _ir34(-1); });
    el.querySelector('.sig').addEventListener('click', e => { e.stopPropagation(); _ir34(1); });
    el.addEventListener('pointerdown', e => { if (e.target.closest('.z34-nav')) return; ZOOM34.armado = true; ZOOM34.x0 = e.clientX; });
    el.addEventListener('pointerup', e => {
      if (e.target.closest('.z34-nav') || !ZOOM34.armado) return;
      const dx = e.clientX - (ZOOM34.x0 ?? e.clientX); ZOOM34.armado = false; ZOOM34.x0 = null;
      if (Math.abs(dx) > 45) _ir34(dx < 0 ? 1 : -1); else cerrarZoom34();
    });
  }
  return el;
}
function _pinta34() {
  const el = _el34(), tile = ZOOM34.lista[ZOOM34.i], inf = _info34(tile); if (!inf) return;
  const img = el.querySelector('.z34-carta img');
  img.src = _src34(inf);
  img.alt = inf.t ? inf.t.name : '';
  el.querySelector('.z34-pie').innerHTML = _pie34(inf);
  const varias = ZOOM34.lista.length > 1;
  el.querySelector('.ant').hidden = !varias || ZOOM34.i === 0;
  el.querySelector('.sig').hidden = !varias || ZOOM34.i === ZOOM34.lista.length - 1;
  el.querySelector('.z34-hint').textContent = varias ? 'Toca para cerrar · desliza para ver otra' : 'Toca para cerrar';
}
function abrirZoom34(tile) {
  const inf = _info34(tile); if (!inf) return false;
  const cont = tile.parentElement;
  ZOOM34.lista = [...(cont ? cont.querySelectorAll(SEL34) : [tile])].filter(x => x.parentElement === cont && _info34(x));
  ZOOM34.i = Math.max(0, ZOOM34.lista.indexOf(tile)); if (ZOOM34.lista.indexOf(tile) < 0) ZOOM34.lista = [tile];
  ZOOM34.abierto = true; ZOOM34.armado = false;
  const el = _el34(); _pinta34();
  el.classList.remove('fuera'); void el.offsetWidth; el.classList.add('ver');
  try { sfx.tick && sfx.tick(); } catch (e) { }
  return true;
}
function _ir34(d) {
  const j = ZOOM34.i + d; if (j < 0 || j >= ZOOM34.lista.length) return;
  ZOOM34.i = j; _pinta34();
  const c = _el34().querySelector('.z34-carta'); c.classList.remove('d-1', 'd1'); void c.offsetWidth; c.classList.add('d' + d);
}
function cerrarZoom34() {
  const el = document.getElementById('zoom34'); if (!el || !ZOOM34.abierto) return;
  ZOOM34.abierto = false; ZOOM34.lista = []; el.classList.remove('ver');
}
window.abrirZoom34 = abrirZoom34; window.cerrarZoom34 = cerrarZoom34;

// ── la pulsación larga ──
document.addEventListener('pointerdown', e => {
  if (ZOOM34.abierto || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const tile = e.target.closest && e.target.closest(SEL34); if (!tile || !_info34(tile)) return;
  ZOOM34.tile = tile; ZOOM34.x = e.clientX; ZOOM34.y = e.clientY; ZOOM34.t0 = performance.now();
  clearTimeout(ZOOM34.timer);
  // en dos pasos: el segundo, muy corto, deja pasar antes los movimientos que estuvieran en cola (si el móvil iba
  // cargado, el temporizador puede llegar tarde y el dedo ya se había movido para desplazar la lista)
  ZOOM34.timer = setTimeout(() => {
    ZOOM34.timer = setTimeout(() => {
      ZOOM34.timer = null;
      if (ZOOM34.tile === tile && document.body.contains(tile) && abrirZoom34(tile)) { ZOOM34.porPulsar = true; try { navigator.vibrate && navigator.vibrate(12); } catch (e) { } }
    }, 40);
  }, ESPERA34 - 40);
}, true);
document.addEventListener('pointermove', e => {
  if (ZOOM34.timer && Math.hypot(e.clientX - ZOOM34.x, e.clientY - ZOOM34.y) > 10) { clearTimeout(ZOOM34.timer); ZOOM34.timer = null; }
}, true);
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => {
  if (ZOOM34.timer) {
    clearTimeout(ZOOM34.timer); ZOOM34.timer = null;
    // si el móvil iba cargado y el temporizador llegó tarde, cuenta lo que ha durado de verdad la pulsación
    const t = ZOOM34.tile;
    if (ev === 'pointerup' && performance.now() - ZOOM34.t0 >= ESPERA34 && t && document.body.contains(t) && abrirZoom34(t)) ZOOM34.porPulsar = true;
  }
  if (ZOOM34.porPulsar) { ZOOM34.porPulsar = false; ZOOM34.comerHasta = Date.now() + 700; }
}, true));
// el toque que acaba una pulsación larga no hace lo de siempre (meter la carta en el mazo, abrir su ficha…)
document.addEventListener('click', e => {
  const tile = e.target.closest && e.target.closest(SEL34);
  if ((ZOOM34.porPulsar || Date.now() < ZOOM34.comerHasta) && (tile || (e.target.closest && e.target.closest('#zoom34')))) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  // en el resumen del sobre las cartas no hacen nada más: basta con tocarlas
  if (tile && tile.classList.contains('s7-mini') && !ZOOM34.abierto) { e.stopPropagation(); abrirZoom34(tile); }
}, true);
// sin el menú del navegador al mantener pulsado; con el botón derecho del ratón también se abre
document.addEventListener('contextmenu', e => {
  const tile = e.target.closest && e.target.closest(SEL34);
  if (!tile && !(e.target.closest && e.target.closest('#zoom34'))) return;
  e.preventDefault();
  if (tile && !ZOOM34.abierto && _info34(tile)) { if (ZOOM34.timer) { clearTimeout(ZOOM34.timer); ZOOM34.timer = null; } if (abrirZoom34(tile) && e.pointerType !== 'mouse' && e.button !== 2) ZOOM34.porPulsar = true; }
}, true);
document.addEventListener('keydown', e => {
  if (!ZOOM34.abierto) return;
  if (e.key === 'Escape') { e.stopPropagation(); cerrarZoom34(); }
  else if (e.key === 'ArrowRight') _ir34(1); else if (e.key === 'ArrowLeft') _ir34(-1);
}, true);

// ── cómo se descubre: un aviso la primera vez y una línea en el resumen del sobre ──
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const p = this.pila && this.pila.slice(-1)[0];
    if ((p === 'coleccion' || p === 'mazo') && !(COL.stats && COL.stats.zoomAviso34)) {
      COL.stats = COL.stats || {}; COL.stats.zoomAviso34 = true; colGuardar();
      setTimeout(() => M7.aviso('💡 Mantén pulsada una carta para verla en grande'), 600);
    }
  } catch (e) { }
  return r;
})(M7.pinta);
_s7Resumen = (o => function () {
  const r = o.apply(this, arguments);
  try { const g = _s7el().querySelector('.s7-grid'); if (g) g.insertAdjacentHTML('afterend', '<div class="z34-tip">Toca una carta para verla en grande</div>'); } catch (e) { }
  return r;
})(_s7Resumen);
