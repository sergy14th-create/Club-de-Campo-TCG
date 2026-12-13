// ══════════════ v33 · LIBRARSE DE LA CARTA CORRUPTA Y EL TUTORIAL ══════════════
// Regla que pidió Ser: quien tiene la Carta Corrupta puede librarse de ella, si quiere, descartándose de 3 fichas
// Ferlaner. La Corrupta no va al cementerio: vuelve barajada al mazo, así que puede volver a salir.
// SUPOSICIÓN: se hace en tu turno (como el resto de acciones de la barra), sin combate a medias ni descarte pendiente.
// Las 3 fichas se pierden (no se las lleva nadie). El hueco del mazo se elige con el azar de la partida (gRnd).
// Además, el tutorial lo cuenta: «Fin de la partida» explica que con 10 fichas Ferlaner se gana (salvo con la
// Corrupta) y hay un tema nuevo, «La Carta Corrupta».
const PRECIO_CORRUPTA33 = 3;
CORRUPTA_TPL.desc = `No puedes ganar mientras la tengas. Pásasela a alguien o paga ${PRECIO_CORRUPTA33} fichas Ferlaner: vuelve barajada al mazo.`;
try { const e = ESPECIALES14.find(x => x.id === 'corrupta'); if (e) e.txt = CORRUPTA_TPL.desc; } catch (e) { }

const puedeLibrarse33 = pid => !!(G && G.players && G.players[pid] && hasCorrupta(pid) && (G.players[pid].ferlaner || 0) >= PRECIO_CORRUPTA33);
async function librarseCorrupta33(sinPreguntar) {
  if (!G || !G.players || G.finished || G.discardMode || G.attackMode || G._flujo || G.combate) return false;
  const pid = G.turn, p = G.players[pid];
  if (!hasCorrupta(pid)) return false;
  if ((p.ferlaner || 0) < PRECIO_CORRUPTA33) { addLog(`☠️ Necesitas ${PRECIO_CORRUPTA33} fichas Ferlaner para librarte de la Carta Corrupta`); return false; }
  if (!sinPreguntar) {
    const si = await ui.siNo({ kick: 'Carta Corrupta', titulo: `¿Pagas ${PRECIO_CORRUPTA33} fichas Ferlaner para librarte?`, emoji: '☠️',
      texto: `Te quedarás con ${(p.ferlaner || 0) - PRECIO_CORRUPTA33}. La Corrupta no se va al cementerio: vuelve barajada al mazo y le puede tocar a cualquiera… también a ti.`, si: `Pagar ${PRECIO_CORRUPTA33}`, no: 'Me la quedo' });
    if (!si || !G || !G.players || G.turn !== pid || !hasCorrupta(pid) || (p.ferlaner || 0) < PRECIO_CORRUPTA33) return false;
  }
  const i = p.hand.findIndex(c => c.tipo_carta === 'corrupta'); if (i < 0) return false;
  const [c] = p.hand.splice(i, 1);
  p.ferlaner -= PRECIO_CORRUPTA33;
  G.deck.splice(Math.floor(gRnd() * (G.deck.length + 1)), 0, c);
  if (selUID === c.uid) { selUID = null; G.selected = null; }
  try { FX6.humo(FX6.asiento(pid), 1.2); } catch (e) { }
  try { sfx.whoosh && sfx.whoosh(); } catch (e) { }
  addLog(`☠️ ${pName(pid)} se descarta de ${PRECIO_CORRUPTA33} fichas Ferlaner y se libra de la Carta Corrupta: vuelve barajada al mazo`, 'combate');
  try { if (G._av9) delete G._av9[pid]; } catch (e) { }
  needRebuild = true; render();
  try { compruebaMeta24(); } catch (e) { }
  return true;
}
// en línea, el invitado manda la jugada a la mesa del anfitrión (como el resto de acciones del turno)
TURNO25.push('librarseCorrupta');
function librarseCorrupta(sinPreguntar) {
  if (RED.modo === 'invitado' && enRed25()) return enviar25('librarseCorrupta', []);
  return librarseCorrupta33(sinPreguntar === true && esIA(G.turn));
}
window.librarseCorrupta = librarseCorrupta;

// el botón, en la barra de acciones de tu turno
v6Acciones = (o => function (cp) {
  let b = o.apply(this, arguments);
  try {
    const pid = G.turn;
    if (cp && cp.hand && cp.hand.some(c => c.tipo_carta === 'corrupta') && !G.attackMode && !G.combate) {
      const ok = (cp.ferlaner || 0) >= PRECIO_CORRUPTA33 && !G.discardMode;
      const t = ok ? `Paga ${PRECIO_CORRUPTA33} fichas Ferlaner: la Carta Corrupta vuelve barajada al mazo` : `Necesitas ${PRECIO_CORRUPTA33} fichas Ferlaner para librarte de la Carta Corrupta`;
      b += `<button class="btn w v33-corrupta" onclick="librarseCorrupta()"${ok ? '' : ' disabled'} title="${esc(t)}" aria-label="${esc(t)}"><span class="l-long">☠️ Librarse de la Corrupta (${PRECIO_CORRUPTA33} Ferlaner)</span><span class="l-short">☠️ Corrupta (−${PRECIO_CORRUPTA33})</span></button>`;
    }
  } catch (e) { }
  return b;
})(v6Acciones);
window.v6Acciones = v6Acciones;
// si intentas descartarla sin más, te dice cómo librarte
doDiscard = (o => function (cuid) {
  try {
    const p = G && G.players && G.players[G.turn], c = p && p.hand.find(x => x.uid === cuid);
    if (c && c.tipo_carta === 'corrupta') { addLog(`☠️ La Carta Corrupta no se descarta como las demás: para librarte de ella, paga ${PRECIO_CORRUPTA33} fichas Ferlaner (botón «Librarse de la Corrupta»)`); return; }
  } catch (e) { }
  return o.apply(this, arguments);
})(doDiscard);
window.doDiscard = doDiscard;

// la IA también se libra de ella cuando le compensa: si le sobran fichas o si se acaba el mazo
_iaJugar = (o => async function () {
  try {
    const pid = G && G.turn, p = G && G.players && G.players[pid];
    if (p && esIA(pid) && !G.discardMode && !G.attackMode && !G.combate && puedeLibrarse33(pid) && !IA8.hechos.has('corrupta33')) {
      const f = p.ferlaner || 0;
      if (f >= 6 || (G.deck.length <= 12 && f >= PRECIO_CORRUPTA33)) { IA8.hechos.add('corrupta33'); if (await librarseCorrupta33(true)) return; }
    }
  } catch (e) { console.warn('IA corrupta', e); }
  return o.apply(this, arguments);
})(_iaJugar);
window._iaJugar = _iaJugar;

// ── El tutorial ──
(function () {
  try {
    const fer3 = () => `<div class="t16-fila eq"><div class="t33-fers"><span>${_fer16()}${_fer16()}${_fer16()}</span><small>${PRECIO_CORRUPTA33} fichas Ferlaner</small></div><b class="t16-op">+</b>${_c16('corrupta', 'Carta Corrupta')}<b class="t16-op">➜</b><div class="t16-res">Vuelve<br><b>al mazo</b></div></div>`;
    const tema = { id: 'corrupta', ico: '☠️', t: 'La Carta Corrupta', pasos: [
      { t: 'Qué es', h: `<p>Está escondida en el mazo y nadie sabe cuándo va a salir. <b>Mientras la tengas en la mano, no puedes ganar</b>: ni con ${META_FER24} fichas Ferlaner ni en el recuento final.</p>`, f: () => F16.cartas([['corrupta', 'Carta Corrupta']]) },
      { t: 'Cómo librarte', h: `<p>No se descarta como las demás cartas. Tienes dos maneras de quitártela de encima:</p><ul><li><b>Pasársela a otro</b>, con un trato o con una carta que te deje dar o cambiar cartas.</li><li><b>Descartarte de ${PRECIO_CORRUPTA33} fichas Ferlaner</b>, si quieres: en tu turno, con el botón «☠️ Librarse de la Corrupta». Esas fichas se pierden.</li></ul>`, f: fer3 },
      { t: 'Vuelve al juego', h: `<p>Ojo: si pagas las ${PRECIO_CORRUPTA33} fichas, la Corrupta <b>no se va al cementerio</b>. <b>Se vuelve a mezclar con el mazo</b>, así que sigue en juego y le puede tocar a cualquiera… también a ti otra vez.</p><p>Por eso, cuanto más cerca está el final, más vale librarse de ella.</p>`, f: () => F16.cartas([['corrupta', 'Al mazo, barajada']]) },
    ], q: { p: `Tienes la Carta Corrupta y 5 fichas Ferlaner. Pagas ${PRECIO_CORRUPTA33} para librarte de ella. ¿Qué pasa con la Corrupta?`, o: ['Va al cementerio y ya no vuelve', 'Se vuelve a mezclar con el mazo y puede volver a salir', 'Se la queda el jugador de tu derecha'], ok: 1, e: `Se mezcla otra vez con el mazo: sigue en juego. Tú te quedas con 2 fichas Ferlaner.` } };
    const i = TUTO16.findIndex(T => T.id === 'final');
    if (!TUTO16.some(T => T.id === 'corrupta')) TUTO16.splice(i < 0 ? TUTO16.length : i, 0, tema);
    // en «Cartas especiales», la Corrupta remite a su tema
    const esp = TUTO16.find(T => T.id === 'especiales'), pc = esp && esp.pasos.find(p => p.t === 'La Carta Corrupta');
    if (pc) pc.h = `<p>Está escondida en el mazo. <b>Mientras la tengas en la mano, no puedes ganar.</b></p><p>Para librarte de ella puedes pasársela a otro o pagar ${PRECIO_CORRUPTA33} fichas Ferlaner, pero entonces vuelve al mazo. Lo tienes todo en el tema <b>«La Carta Corrupta»</b>.</p>`;
    // en «Fin de la partida», lo de las 10 fichas, en «Cuándo termina» (y no repetido en «El recuento»)
    const fin = TUTO16.find(T => T.id === 'final');
    if (fin) fin.pasos.forEach(p => {
      if (p.t === 'Cuándo termina') p.h = `<p>La noche acaba cuando <b>se termina el mazo</b>, o cuando alguien <b>roba la carta de Fin de partida</b> si jugáis con ella.</p><p>Y también <b>en cuanto alguien llega a ${META_FER24} fichas Ferlaner: gana en el acto</b>, a no ser que tenga la <b>Carta Corrupta</b> en la mano. Con la Corrupta no gana: la partida sigue hasta que se libre de ella. Cuando a alguien le falta una ficha, sale un aviso para que los demás vayan a por él.</p>`;
      if (p.t === 'El recuento') p.h = p.h.replace(/<p>También se gana <b>en cuanto alguien llega a[\s\S]*?<\/p>/, '');
    });
  } catch (e) { console.warn('tutorial v33', e); }
})();
