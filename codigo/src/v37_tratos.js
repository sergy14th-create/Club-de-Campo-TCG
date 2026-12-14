// ══════════════ v37 · TRATOS: «NO CON EL MISMO JUGADOR DOS RONDAS SEGUIDAS» ══════════════
// El manual dice que no se puede cerrar trato con el mismo jugador dos rondas seguidas. El juego guardaba con quién
// fue tu último trato y te lo bloqueaba hasta que hicieras otro con alguien distinto: en un 1 contra 1, después del
// primer trato ya no había ninguno más en toda la partida. Ahora se apunta también la ronda, y el bloqueo dura solo
// la ronda siguiente (vale para los dos del trato). En 1 contra 1: trato una ronda sí y otra no.

// quita el bloqueo cuando ya ha pasado una ronda entera desde el trato
function limpiaUltimoTrato37() {
  if (!G || !G.players) return;
  G.players.forEach(p => {
    if (!p || p.ultimoTratoWith === undefined || p.ultimoTratoWith === null) return;
    if (p._tratoRonda37 === undefined || G.round - p._tratoRonda37 >= 2) { p.ultimoTratoWith = null; delete p._tratoRonda37; }
  });
}
window.limpiaUltimoTrato37 = limpiaUltimoTrato37;

// al cerrar un trato: la ronda, para los dos
closeTrato = (o => async function (ok) {
  const a = G && G.turn, b = G && G.tratoTarget;
  const r = await o.apply(this, arguments);
  try {
    if (ok && G.players[a] && G.players[b] && G.players[a].ultimoTratoWith === b) {
      G.players[a]._tratoRonda37 = G.round;
      G.players[b].ultimoTratoWith = a; G.players[b]._tratoRonda37 = G.round;
    }
  } catch (e) { }
  return r;
})(closeTrato);
window.closeTrato = closeTrato;

// antes de decidir con quién se puede: el de siempre (local) y el de la IA (v36)
iniciarTrato = (o => function () { limpiaUltimoTrato37(); return o.apply(this, arguments); })(iniciarTrato);
window.iniciarTrato = iniciarTrato;
rivalesTrato36 = (o => function () { limpiaUltimoTrato37(); return o.apply(this, arguments); })(rivalesTrato36);
window.rivalesTrato36 = rivalesTrato36;
