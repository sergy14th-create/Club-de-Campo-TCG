// ══════════════ v24 · GANAR CON 10 FERLANER, PREMIO DEL TUTORIAL, FICHA DE CARTA Y REFRANERO ══════════════

// ── 1) Quien llegue a 10 fichas Ferlaner gana la partida (si no tiene la Carta Corrupta) ──
// Con 9 sale un aviso en grande para que los rivales se enteren. Con 10 o más y la Corrupta en la mano, no gana
// hasta que se libre de ella. Se comprueba al acabar cada combate, hechizo o instantánea, al pasar el turno y,
// fuera de las pruebas automáticas, cada medio segundo en cuanto no hay nada a medias.
const META_FER24 = 10;
function candidato10_24() {
  const c = G.players.map((_, i) => i).filter(i => (G.players[i].ferlaner || 0) >= META_FER24 && !hasCorrupta(i));
  if (!c.length) return null;
  c.sort((a, b) => (G.players[b].ferlaner - G.players[a].ferlaner) || (calcPts(G.players[b], b).total - calcPts(G.players[a], a).total) || (a - b));
  return c[0];
}
function avisoGrande24(html, col, emo = '⚠️') {
  if (RT23.auto()) return;
  const el = document.createElement('div'); el.className = 'av24'; el.style.setProperty('--pc', col || '#c99a3e');
  el.innerHTML = `<span class="av24-e">${emo}</span><span>${html}</span>`; document.body.appendChild(el);
  try { sfx.alert ? sfx.alert() : sfx.whoosh(); } catch (e) { }
  setTimeout(() => el.classList.add('fuera'), 4200); setTimeout(() => el.remove(), 4800);
}
function avisos9_24() {
  G._av9 = G._av9 || {};
  G.players.forEach((p, i) => {
    const f = p.ferlaner || 0, cor = hasCorrupta(i);
    if (f >= META_FER24 && cor) { if (G._av9[i] !== 'c') { G._av9[i] = 'c'; addLog(`☠️ ${pName(i)} tiene ${f} fichas Ferlaner pero lleva la Carta Corrupta: no puede ganar hasta librarse de ella`, 'combate'); avisoGrande24(`<b>${esc(shortName(i))}</b> tiene ${f} fichas, pero lleva la <b>Carta Corrupta</b>: no gana hasta librarse de ella`, PC[i % 8], '☠️'); } }
    else if (f === META_FER24 - 1) { if (G._av9[i] !== 9) { G._av9[i] = 9; addLog(`⚠️ A ${pName(i)} le falta 1 ficha Ferlaner para ganar`, 'combate'); avisoGrande24(`¡A <b>${esc(shortName(i))}</b> le falta <b>1 ficha Ferlaner</b> para ganar!`, PC[i % 8]); } }
    else if (G._av9[i] !== undefined && f < META_FER24 - 1) delete G._av9[i];
  });
}
function compruebaMeta24() {
  if (!G || !G.players || !G.players.length || G.finished || G._gana10 !== undefined) return false;
  avisos9_24();
  const w = candidato10_24(); if (w === null) return false;
  G._gana10 = w; addLog(`🏆 ${pName(w)} llega a ${META_FER24} fichas Ferlaner y gana la partida`, 'combate');
  try { closeInfo(); } catch (e) { }
  endGame(); return true;
}
window.compruebaMeta24 = compruebaMeta24;
nextTurn = (o => function () { if (compruebaMeta24()) return; return o.apply(this, arguments); })(nextTurn);
window.nextTurn = nextTurn;
confirmarCombate = (o => async function () { const r = await o.apply(this, arguments); compruebaMeta24(); return r; })(confirmarCombate);
window.confirmarCombate = confirmarCombate;
jugarHechizo = (o => async function () { const r = await o.apply(this, arguments); compruebaMeta24(); return r; })(jugarHechizo);
window.jugarHechizo = jugarHechizo;
jugarInstantanea = (o => async function () { const r = await o.apply(this, arguments); compruebaMeta24(); return r; })(jugarInstantanea);
window.jugarInstantanea = jugarInstantanea;
setInterval(() => { try { if (!RT23.auto() && G && G.players && !G.finished && _seguro23()) compruebaMeta24(); } catch (e) { } }, 500);
// en el recuento final se dice por qué gana
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const w = G && G._gana10;
    if (w !== undefined && w !== null) {
      const m = document.getElementById('modal'), ref = m && (m.querySelector('.pnote') || m.querySelector('table'));
      if (ref && !m.querySelector('.fin24')) ref.insertAdjacentHTML('beforebegin', `<div class="fin24" style="--pc:${PC[w % 8]}">🏆 ¡${esc(shortName(w))} llega a ${META_FER24} fichas Ferlaner y gana la partida!</div>`);
      m && m.querySelectorAll('.pnote').forEach(n => { if (/Ferlaner ×3/.test(n.textContent)) n.textContent = `Gana quien llegue a ${META_FER24} fichas Ferlaner; si no, Ferlaner ×3, Trato ×1, Afinidad completa +5`; });
    }
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
estadosDe = (o => function (pid) {
  const s = o.apply(this, arguments), f = (G.players[pid] && G.players[pid].ferlaner) || 0;
  if (f === META_FER24 - 1) s.unshift(['⚠️', 'Le falta 1 ficha Ferlaner para ganar']);
  else if (f >= META_FER24 && hasCorrupta(pid)) s.unshift(['☠️', `Tiene ${f} Ferlaner, pero con la Carta Corrupta no puede ganar`]);
  return s;
})(estadosDe);
window.estadosDe = estadosDe;
// el tutorial lo cuenta
(function () {
  try {
    const extra = `<p>También se gana <b>en cuanto alguien llega a ${META_FER24} fichas Ferlaner</b> (sin la Carta Corrupta en la mano). Cuando a alguien le falta una, sale un aviso para que los demás vayan a por él.</p>`;
    TUTO16.forEach(T => T.pasos.forEach(p => { if (p.t === 'Cómo se gana' || p.t === 'El recuento') p.h += extra; }));
  } catch (e) { }
})();

// ── 2) Premio por ver el tutorial entero: 300 ClubCamperas, una sola vez ──
const PREMIO_TUTO24 = 300;
function tutoEntero24() { const E = _t16Estado(); E.visto = E.visto || {}; return TUTO16.every(x => E.visto[x.id] || E.hecho[x.id]); }
function premioTuto24() {
  COL.stats = COL.stats || {};
  if (COL.stats.tuto24 || !tutoEntero24()) return false;
  COL.stats.tuto24 = true; colSumar(PREMIO_TUTO24, 'Tutorial completo');
  try { M7.aviso(`🎓 ¡Has visto el tutorial entero! Te llevas ${PREMIO_TUTO24} ClubCamperas 🏅`); } catch (e) { }
  return true;
}
window.premioTuto24 = premioTuto24;
T16.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try { const C = TUTO16[T16.c], E = _t16Estado(); E.visto = E.visto || {}; if (C && T16.p >= C.pasos.length - 1 && !E.visto[C.id]) { E.visto[C.id] = true; _t16Guarda(); } premioTuto24(); } catch (e) { }
  return r;
})(T16.pinta);
T16.fin = (o => function () { const r = o.apply(this, arguments); try { premioTuto24(); } catch (e) { } return r; })(T16.fin);
M7.p_inicio = (o => function () {
  let h = o.apply(this, arguments);
  try { premioTuto24(); if (!(COL.stats && COL.stats.tuto24)) h = h.replace(/(<button class="m7-tile t16-tile"[^>]*>[\s\S]*?<small>)([\s\S]*?)(<\/small>)/, `$1$2 · 🎁 ${PREMIO_TUTO24} 🏅 si lo ves entero$3`); } catch (e) { }
  return h;
})(M7.p_inicio);

// ── 3) La ficha de una carta no tapa la carta: más compacta, y en el móvil en vertical la carta se coloca encima ──
// La fuerza va en un círculo del color del tipo, como en la propia carta.
showInfo = (o => function (card) {
  const r = o.apply(this, arguments);
  try {
    const f = document.getElementById('ci-f'), t = f.textContent.replace(/^F:\s*/, '').trim();
    f.textContent = t; f.classList.toggle('cf24', !!t); f.classList.toggle('cf24-mod', !!t && card && card.fuerza === undefined);
    f.style.setProperty('--tc', (card && (TYPE_INK[card.tipo] || (card.legendaria ? TYPE_INK.Legendaria : ''))) || '#8a6416');
    document.body.classList.add('ci24');
  } catch (e) { }
  return r;
})(showInfo);
window.showInfo = showInfo;
closeInfo = (o => function () { document.body.classList.remove('ci24'); return o.apply(this, arguments); })(closeInfo);
window.closeInfo = closeInfo;
// Hueco libre para la carta ampliada en vertical: entre la barra de pasos y la ficha (o la barra de botones)
function hueco24(d) {
  const W = innerWidth, H = innerHeight; if (H <= W * 1.05) return null;
  const ci = document.getElementById('ci'), abierta = ci && ci.style.display === 'block';
  const sb = document.getElementById('stepbar'), tb = document.getElementById('topbar');
  const top = Math.max(sb && sb.getBoundingClientRect().bottom || 0, tb && tb.getBoundingClientRect().bottom || 0) + 10;
  const bottom = (abierta ? ci.getBoundingClientRect().top : document.getElementById('ab').getBoundingClientRect().top) - 10;
  const alto = bottom - top; if (alto < 120) return null;
  const vh = viewHalfH(d), vw = viewHalfW(d);
  const s = Math.min((alto / H) * 2 * vh / CH, ((W - 28) / W) * 2 * vw / CW);
  return { s, y: (H / 2 - (top + bottom) / 2) / (H / 2) * vh };
}
window.hueco24 = hueco24;

// ── 4) Frases: «El refranero español» (en la tienda de Premios › Frases) ──
FRASES.refranero = { nombre: 'El refranero español', precio: 250, cond: [['Cómpralo en la tienda con ClubCamperas', () => false]], frases: ['Leña al mono, Perico al torno', 'En casa ajena, mea sentado', 'El que no corre, vuela', 'Te están haciendo la cama', 'Aquí te pillo, aquí te mato', 'El que avisa no es traidor', "Qué es otra raya pa' un tigre", 'No está el horno para bollos', '¡Olé, olé, caracolé!', 'Tienes una flor en el culo'] };
(function () { const f = FRASES.refranero, x = { id: 'fr_refranero', tipo: 'frases', ref: 'refranero', nombre: f.nombre, desc: f.frases.slice(0, 4).join(' · ') + '…', gratis: false, precio: f.precio, cond: f.cond }; if (!PREMIO[x.id]) { PREMIOS.push(x); PREMIO[x.id] = x; } })();

// en los premios, el halago con género se enseña como «guapísimo/a»
M7.itemPremio = (o => function () { return o.apply(this, arguments).replace(/guapísim@/g, 'guapísimo/a'); })(M7.itemPremio);
