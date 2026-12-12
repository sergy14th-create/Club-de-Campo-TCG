// ══════════════ v27 · TODOS CON LA MISMA VERSIÓN ══════════════
// Si un móvil se queda con una versión antigua abierta (la app en segundo plano), lo nuevo de los demás le llega raro:
// una solicitud de intercambio la tomaba por una invitación a una sala sin código. Ahora:
//  · el juego busca versión nueva al volver a él y cada 15 minutos; si la hay y no estás en mitad de nada, se recarga solo
//    (si estás jugando, te sale un aviso para actualizar cuando quieras);
//  · cada móvil dice en «en línea» qué versión tiene: si alguien tiene una antigua, se ve y no se le mandan cosas que
//    su móvil no entiende (se te dice que le pidas que cierre y vuelva a abrir el juego).
const VERSION_JUEGO = (document.title.match(/v\d+/) || ['v0'])[0];
const numV27 = v => parseInt(String(v || '').replace(/\D/g, ''), 10) || 0;
const MIN_TRUEQUE27 = 27, MIN_SALA27 = 25;
window.VERSION_JUEGO = VERSION_JUEGO;

// ── Actualizarse solo ──
function ocupado27() { return !!((G && G.players && G.players.length && !G.finished) || (typeof TRQ26 !== 'undefined' && TRQ26.id) || (typeof RED !== 'undefined' && RED.sala)); }
function avisoVersion27() {
  if (document.getElementById('v27-nueva')) return;
  const el = document.createElement('div'); el.id = 'v27-nueva';
  el.innerHTML = `🆕 Hay una versión nueva del juego <button onclick="v27Actualiza()">Actualizar</button><button class="x" onclick="this.parentNode.remove()" aria-label="Luego">✕</button>`;
  document.body.appendChild(el);
}
function v27Actualiza() {
  try { if (typeof RED !== 'undefined' && RED.modo === 'anfitrion' && typeof guardarRed25 === 'function') guardarRed25(); else if (typeof saveGame === 'function') saveGame('actualizar'); } catch (e) { }
  location.reload();
}
window.v27Actualiza = v27Actualiza;
(function actualizacion27() {
  if (!('serviceWorker' in navigator)) return;
  let antes = !!navigator.serviceWorker.controller;   // la primera vez que se instala no hay que recargar
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!antes) { antes = true; return; }
    if (ocupado27()) avisoVersion27(); else location.reload();
  });
  const busca = () => { try { navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { }); } catch (e) { } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) busca(); });
  setInterval(busca, 15 * 60000);
  setTimeout(busca, 8000);
})();

// ── «En línea»: quién tiene una versión antigua ──
const vieja27 = (x, min) => numV27(x && x.v) < min;
panelEnLinea24 = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const lis = document.querySelectorAll('#el24 li');
    EL24.lista.forEach((x, i) => {
      const li = lis[i]; if (!li || x.id === EL24.uid || !vieja27(x, numV27(VERSION_JUEGO)) || li.querySelector('.el27-vieja')) return;
      const d = li.querySelector('div'); if (d) d.insertAdjacentHTML('beforeend', `<small class="el27-vieja">⚠️ Tiene una versión antigua: que cierre el juego del todo y lo vuelva a abrir</small>`);
    });
  } catch (e) { }
  return r;
})(panelEnLinea24);
window.panelEnLinea24 = panelEnLinea24;
solicitud24 = (o => function (tipo, id) {
  const x = (EL24.lista || []).find(y => y.id === id), n = x ? x.n : 'Esa persona';
  const min = tipo === 'intercambio' ? MIN_TRUEQUE27 : MIN_SALA27;
  if (x && vieja27(x, min) && (tipo === 'intercambio' || tipo === 'partida')) {
    const el = document.getElementById('el24'); if (el) el.remove();   // si no, el aviso queda detrás de la lista
    openPoster(`<div class="pk">${tipo === 'intercambio' ? 'Intercambio' : 'Partida'}</div><div class="ui-emoji">🔄</div><h2>${esc(n)} tiene una versión antigua del juego</h2>
      <p>Su móvil no entendería tu ${tipo === 'intercambio' ? 'intercambio' : 'invitación'}. Dile que <b>cierre el juego del todo y lo vuelva a abrir</b> (o que recargue la página): en cuanto lo haga, aquí desaparece el aviso.</p>
      <button class="btn primary" onclick="closePoster()">Entendido</button>`);
    return;
  }
  return o.apply(this, arguments);
})(solicitud24);
window.solicitud24 = solicitud24;
// en la mesa del intercambio: si tarda en aceptar, una pista
pintaTrueque26 = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (TRQ26.id && TRQ26.d && TRQ26.d.estado === 'pide') {
      TRQ26._t0 = TRQ26._t0 || Date.now();
      const p = document.querySelector('#tr26 .tr26-esp');
      if (p && Date.now() - TRQ26._t0 > 20000 && !p.querySelector('.tr27-pista')) p.insertAdjacentHTML('beforeend', `<br><small class="tr27-pista">¿No le llega? Que cierre el juego del todo y lo vuelva a abrir para tener la última versión.</small>`);
      clearTimeout(TRQ26._tp); TRQ26._tp = setTimeout(() => { if (TRQ26.id) pintaTrueque26(); }, 21000);
    } else if (TRQ26.id === null) TRQ26._t0 = 0;
  } catch (e) { }
  return r;
})(pintaTrueque26);
window.pintaTrueque26 = pintaTrueque26;
entrarTrueque26 = (o => function () { TRQ26._t0 = 0; return o.apply(this, arguments); })(entrarTrueque26);
