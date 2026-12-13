// ══════════════ v31 · FUNDA DEL MONO DE CELES Y EL TUTORIAL COMO LOGRO ══════════════
// 1) Funda del mono de Celes: la foto que mandó Ser, recortada sin el fondo (assets31/prepara.py), sobre fondo azul para
//    las cartas normales y rojo para las de Personaje. Se desbloquea al ganar una partida jugando con Celes
//    (contra la IA, en el modo historia o en línea, como anfitrión o como invitado).
// 2) El tutorial ya no da las ClubCamperas de golpe al acabarlo: al completarlo aparece listo un reto en
//    «Retos y recompensas» y se recogen pulsando en él, como los demás logros. Quien ya las cobró no las cobra otra vez.

// ── 1) La funda ──
const _IM31 = new Image();
_IM31.onload = () => {   // la imagen ya está: se rehacen la funda en la mesa y su vista previa
  ['azul', 'rojo'].forEach(v => { delete _FUNDA_TX2['mono:' + v]; });
  delete _FPREV.mono;
  try { if (fundaActual() === 'mono' && G && G.players) needRebuild = true; } catch (e) { }
};
_IM31.src = FOTOS31.mono;
const _ok31 = () => (_IM31.complete && _IM31.naturalWidth ? _IM31 : null);

FUNDAS15.mono = {
  nombre: 'Funda del mono de Celes',
  desc: 'El mono de Celes, en pijama y sonriendo: con fondo azul en las cartas normales y rojo en las de Personaje. Por ganar una partida jugando con Celes',
  precio: null, cond: [],
  dibuja15(x, W, H, roja, e) {
    if (roja) _fondoRad15(x, W, H, '#d94a3c', '#4a0e0a', 0.36); else _fondoRad15(x, W, H, '#3f86d6', '#0c2547', 0.36);
    _rayos28(x, W, H, W / 2, H * 0.36, 'rgba(255,255,255,.07)');
    const g = x.createRadialGradient(W / 2, H * 0.34, W * 0.05, W / 2, H * 0.38, W * 0.48);   // luz detrás del mono
    g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    _marco15(x, W, H, 'rgba(255,244,214,.85)', 'rgba(255,244,214,.35)');
    const im = _ok31(); if (!im) return;
    const hh = H * 0.68, ww = hh * im.naturalWidth / im.naturalHeight;
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 18 * e; x.shadowOffsetY = 8 * e;
    x.drawImage(im, W / 2 - ww / 2, H * 0.1, ww, hh); x.restore();
  },
  letrero15: roja => ({ col: '#fff4d6', sombra: 'rgba(0,0,0,.45)', colP: '#ffd36b' }),
  borde15: '#f4efe4',
};
// la vista previa no se guarda hasta que la imagen está cargada
fundaPreview = (o => function (k) { const u = o.apply(this, arguments); if (k === 'mono' && !_ok31()) delete _FPREV[k]; return u; })(fundaPreview);
window.fundaPreview = fundaPreview;

// ── Ganar con Celes ──
const celesGanadas31 = () => (COL && COL.stats && COL.stats.celesGanadas) || 0;
window.celesGanadas31 = celesGanadas31;
C9.celes = () => ['Gana una partida jugando con Celes (contra la IA o en línea)', () => celesGanadas31() >= 1, () => [Math.min(celesGanadas31(), 1), 1]];
{
  const f = FUNDAS15.mono; f.cond = [C9.celes()];
  FUNDAS.mono = { nombre: f.nombre, desc: f.desc, precio: null, cond: f.cond, v15: true };
  FUNDA_VAR.mono = { azul: { fondo: ['#23558A', '#0e2440'] }, rojo: { fondo: ['#B0302A', '#4a0e0a'] } };
  const j = PREMIOS.map(x => x.tipo).lastIndexOf('funda');
  PREMIOS.splice(j + 1, 0, { id: 'fu_mono', tipo: 'funda', ref: 'mono', nombre: f.nombre, desc: f.desc, precio: null, cond: f.cond });
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}
const _contada31 = new WeakSet();   // cada partida cuenta una vez (la marca no va dentro de G para que no viaje al invitado)
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const h = G && G.humano;
    if (G && G.players && G.personajesAsign && typeof h === 'number' && !G._abandonada && !_contada31.has(G)) {
      _contada31.add(G);
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal), win = sc.find(x => !x.corrupta) || sc[0];
      const per = G.personajesAsign[h];
      if (win && win.i === h && per && per.name === 'Celes') {
        const antes = celesGanadas31();
        COL.stats.celesGanadas = antes + 1; colGuardar();
        if (!antes) {
          const txt = `🐒 ¡${FUNDAS15.mono.nombre} desbloqueada! Póntela en Premios → Fundas`, fin = document.querySelector('#modal .m8-fin');
          if (fin) fin.insertAdjacentHTML('afterend', `<p class="tra-logro v31-logro">${esc(txt)}</p>`); else M7.aviso(txt);
        }
      }
    }
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;

// ── 2) El tutorial, como un logro que se recoge ──
function tutoVistos31() {
  try { const E = _t16Estado(); E.visto = E.visto || {}; E.hecho = E.hecho || {}; return TUTO16.filter(x => E.visto[x.id] || E.hecho[x.id]).length; } catch (e) { return 0; }
}
RETOS.unshift({ id: 'tuto', t: 'Completa el tutorial «Cómo se juega»', p: PREMIO_TUTO24, prog: () => [tutoVistos31(), TUTO16.length] });
// quien ya cobró las ClubCamperas del tutorial (se daban solas hasta la v30) lo tiene como recogido
retoEstado = (o => function (r) {
  if (r && r.id === 'tuto' && COL.stats && COL.stats.tuto24 && !COL.retos.tuto) return 'cobrado';
  return o.apply(this, arguments);
})(retoEstado);
window.retoEstado = retoEstado;
// al completar el tutorial ya no se suman: se avisa de que están para recoger
premioTuto24 = function () {
  COL.stats = COL.stats || {};
  if (COL.stats.tuto24 || COL.stats.tutoAviso31 || !tutoEntero24()) return false;
  COL.stats.tutoAviso31 = true; colGuardar();
  try { M7.aviso(`🎓 ¡Tutorial completado! En «Retos y recompensas» tienes ${PREMIO_TUTO24} 🏅 para recoger`); } catch (e) { }
  return true;
};
window.premioTuto24 = premioTuto24;
// el botón del tutorial en el menú dice dónde están las ClubCamperas
M7.p_inicio = (o => function () {
  let h = o.apply(this, arguments);
  try {
    const est = retoEstado(RETOS.find(r => r.id === 'tuto')), viejo = ` · 🎁 ${PREMIO_TUTO24} 🏅 si lo ves entero`;
    h = h.replace(viejo, est === 'listo' ? ` · 🎁 ${PREMIO_TUTO24} 🏅 para recoger en Retos` : est === 'cobrado' ? '' : ` · 🎁 ${PREMIO_TUTO24} 🏅 al completarlo`);
  } catch (e) { }
  return h;
})(M7.p_inicio);
