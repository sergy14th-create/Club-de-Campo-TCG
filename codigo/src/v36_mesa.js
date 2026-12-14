// ══════════════ v36 · BARRA DE ACCIONES, MENÚ DE LA CASITA Y SUPERLEGENDARIAS EN LOS SOBRES ══════════════
// 1) Una vez robada la carta, el botón «Robar» (que se quedaba apagado como «Robada») pasa a ser «Trato», el siguiente
//    paso. Si ya no puedes hacer trato, desaparece.
// 2) Fuera el botón ⋯: lo que tenía (empezar de nuevo, añadir jugador, ver el cementerio…) está ahora en la casita de
//    arriba a la derecha. En su sitio va un botón con el símbolo de descarte: descartar 3 cartas del mismo tipo y
//    robar 1. Brilla cuando lo puedes usar.
// 3) Sobres: «Qué puede salir» enseña también las superlegendarias (los 5 Jose), con su probabilidad.

// ── El icono de descarte: tres cartas que caen hacia abajo ──
(function () {
  const ref = document.getElementById('i-recycle'); if (!ref || document.getElementById('i-descarta36')) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
  s.setAttribute('id', 'i-descarta36'); s.setAttribute('viewBox', '0 0 24 24');
  s.innerHTML = '<rect x="2.6" y="4.2" width="7.4" height="10.4" rx="1.3" transform="rotate(-16 6.3 9.4)"/><rect x="14" y="4.2" width="7.4" height="10.4" rx="1.3" transform="rotate(16 17.7 9.4)"/><rect x="8.3" y="2.4" width="7.4" height="10.4" rx="1.3"/><path d="M12 15.6v6M9.3 19 12 21.7 14.7 19"/>';
  ref.parentNode.appendChild(s);
})();

// ── 1 y 2) La barra ──
function botonDescarte36() {
  const p = G.players[G.turn], cuenta = {};
  (p.hand || []).forEach(c => { cuenta[c.tipo_carta] = (cuenta[c.tipo_carta] || 0) + 1; });
  const hay = Object.values(cuenta).some(n => n >= 3), ok = G.robado && !G.discardMode && !G.attackMode;
  const t = 'Descartar 3 cartas del mismo tipo y robar 1' + (!G.robado ? ' (primero roba)' : hay ? '' : ' (no tienes 3 del mismo tipo)');
  return `<button class="btn icon d36${ok && hay ? ' listo' : ''}" onclick="showDescarte3Modal()"${ok ? '' : ' disabled'} title="${t}" aria-label="${t}">${ic('descarta36')}</button>`;
}
function barra36() {
  const ab = document.getElementById('ab'); if (!ab || !G || !G.players) return;
  // fuera el ⋯ y los iconos sueltos (descartar, añadir jugador, reiniciar): ya están en la casita y en el botón nuevo
  ab.querySelectorAll('.utils, .btn.more').forEach(e => { const s = e.previousElementSibling; if (s && s.classList.contains('sep')) s.remove(); e.remove(); });
  const ajeno = (modoIA() && turnoIA()) || (typeof turnoAjeno26 === 'function' && turnoAjeno26());
  if (ajeno || G.finished) return;
  // «Robada» → «Trato»
  const dr = ab.querySelector('button[onclick="doRobar()"]');
  if (dr && G.robado) {
    const tr = ab.querySelector('button[onclick^="iniciarTrato"], button[onclick="pickTratoTarget()"]');
    if (tr) dr.replaceWith(tr);
    else if (typeof tratoIAPosible36 === 'function' && tratoIAPosible36())
      dr.outerHTML = `<button class="btn w t36-trato" onclick="tratoIA36()" title="Proponer un trato" aria-label="Proponer un trato">${ic('mug')}<span class="l-long">Proponer trato</span><span class="l-short">Trato</span></button>`;
    else dr.remove();
  }
  ab.insertAdjacentHTML('beforeend', botonDescarte36());
}
renderActions = (o => function () {
  const r = o.apply(this, arguments);
  try { barra36(); } catch (e) { }
  return r;
})(renderActions);
window.renderActions = renderActions;

// ── 2) La casita: además de salir, las opciones de la partida ──
function opcionesCasita36() {
  if (!G || !G.players || G.finished) return;
  const m = document.getElementById('modal'); if (!m || m.querySelector('.c36-ops')) return;
  const h2 = m.querySelector('h2'); if (!h2) return;
  const red = typeof enRed25 === 'function' && enRed25(), ia = modoIA();
  let b = '';
  if (ia && !red) b += `<button class="btn" onclick="M9.reiniciarIA()">${ic('reset')}${G.capitulo ? 'Empezar de nuevo el capítulo' : 'Empezar de nuevo la partida'}</button>`;
  if (!ia) b += `<button class="btn" onclick="closePoster();showJoinModal()">${ic('userplus')}Añadir un jugador</button><button class="btn" onclick="askReset()">${ic('reset')}Reiniciar la partida</button>`;
  b += `<button class="btn" onclick="closePoster();verCementerio()">${ic('trash')}Ver el cementerio (${(G.cementerio || []).length})</button>`;
  h2.textContent = 'Menú de la partida';
  h2.insertAdjacentHTML('afterend', `<div class="c36-ops">${b}</div>`);
}
M9.salirPartida = (o => function () {
  const r = o.apply(this, arguments);
  try { opcionesCasita36(); } catch (e) { }
  return r;
})(M9.salirPartida);
showMoreMenu = function () { M9.salirPartida(); };   // por si algo lo llama todavía: abre la casita
window.showMoreMenu = showMoreMenu;
(function () { const h = document.getElementById('m9home'); if (h) { h.title = 'Menú de la partida'; h.setAttribute('aria-label', 'Menú de la partida'); } })();

// ── 3) Sobres: la tabla con las superlegendarias ──
M7.p_sobres = (o => function () {
  const h = o.apply(this, arguments);
  const ks = ['C', 'U', 'R', 'L', 'S'].filter(k => RAREZAS[k] && POOL_POR_RAREZA[k]);
  const pc = (hu, k) => `${(hu && hu[k]) || 0} %`;
  const sale = k => 1 - SOBRE_HUECOS.reduce((a, hu) => a * (1 - ((hu[k] || 0) / 100)), 1);   // al menos una en un sobre normal
  const cada = k => { const p = sale(k); return p > 0 ? Math.round(1 / p) : 0; };
  const fila = k => `<tr${k === 'S' ? ' class="m36-super"' : ''}><td><span class="m7-rar" style="--rc:${RAREZAS[k].col}">${RAREZAS[k].s}</span> ${RAREZAS[k].n}</td><td>${POOL_POR_RAREZA[k].length}</td>
    <td>${pc(SOBRE_HUECOS[0], k)}</td><td>${pc(SOBRE_HUECOS[3], k)}</td><td>${pc(SOBRE_HUECOS[4], k)}</td></tr>`;
  const sec = `<div class="m7-sec"><h2>Qué puede salir</h2>
      <table class="m7-tabla"><tr><th>Rareza</th><th>Cartas</th><th>Cartas 1–3</th><th>Carta 4</th><th>Carta 5</th></tr>${ks.map(fila).join('')}</table>
      <p class="m7-nota">Una legendaria sale más o menos en 1 de cada ${cada('L')} sobres, y una <b>superlegendaria</b> (uno de los 5 Jose), en 1 de cada ${cada('S')}. Además, 1 de cada ${Math.round(100 / SOBRE_DORADO)} es un <b>sobre dorado</b>: sus 5 cartas son raras, legendarias o superlegendarias.</p>
      <p class="m7-nota">◆ criaturas sin habilidad y objetos sencillos · ◆◆ criaturas con habilidad, hechizos y objetos especiales · ◆◆◆ instantáneas y criaturas de doble tipo · ♛ legendarias · ♛♛ superlegendarias: los 5 Jose</p>
    </div>`;
  return h.replace(/<div class="m7-sec"><h2>Qué puede salir<\/h2>[\s\S]*$/, sec);
})(M7.p_sobres);
