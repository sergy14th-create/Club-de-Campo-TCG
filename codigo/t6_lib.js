// Utilidades de prueba para la v6 (se inyectan en la página)
window.T = (() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let reglas = [], log = [];
  // respondedor automático: elige el primer botón visible que case con una regla; si no, el primero que no sea Cancelar
  setInterval(() => {
    if (window._TPAUSE) return;
    if (BATTLE.on) { _battleEnd(true); return; }
    const ov = document.querySelector('#overlay.show'); if (!ov || ov.querySelector('.duel')) return;
    const bs = [...ov.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent);
    if (!bs.length) return;
    let b = null;
    for (const r of reglas) { b = bs.find(x => r.test(x.textContent)); if (b) break; }
    if (!b) b = bs.find(x => !/cancelar|cerrar|no responder/i.test(x.textContent)) || bs[0];
    log.push((document.querySelector('#modal h2')?.textContent || '') + ' → ' + b.textContent.trim().slice(0, 40));
    b.click();
  }, 15);
  const tpl = id => [].concat(CRIATURAS_TPL, LEGENDARIAS_TPL, JOSES_TPL, HECHIZOS_TPL, INSTANTANEAS_TPL, OBJETOS_TPL).find(t => t.id === id);
  const carta = (id, extra = {}) => { const t = tpl(id); if (!t) throw new Error('no existe ' + id); const tc = HECHIZOS_TPL.includes(t) ? 'hechizo' : INSTANTANEAS_TPL.includes(t) ? 'instantanea' : OBJETOS_TPL.includes(t) ? 'objeto' : t.legendaria ? 'legendaria' : JOSES_TPL.includes(t) ? 'jose' : 'criatura'; return Object.assign({ ...t, tipo_carta: t.tipo_carta || tc, uid: uid() }, extra); };
  async function nueva(n = 4) {
    reglas = []; log = [];
    G = {}; clearCards(); setupState.numPlayers = n; G.playerNames = Array.from({ length: n }, (_, i) => `J${i + 1}`);
    startGame(0); buildBoard(n);
    G.round = 3; G.phase = 3; G.robado = true; G.prepCerrada = false; G.discardMode = false;
    G.players.forEach(p => { aCementerio(p.hand.splice(0)); });
    await sleep(20);
  }
  function poner(pid, id, extra = {}) { const c = carta(id, extra); G.players[pid].puesto = { ...c, mod: 0, combateMod: 0, habUsada: false }; return G.players[pid].puesto; }
  function mano(pid, id, extra = {}) { const c = carta(id, extra); G.players[pid].hand.push(c); return c; }
  function personaje(pid, nombre) { const per = PERSONAJES_CARTAS.find(p => _nrm(p.name) === _nrm(nombre)); G.players[pid].banca.personaje = { ...per, uid: uid(), tipo_carta: 'personaje', personaje: per.name, red: true }; }
  async function hasta(fn, ms = 20000) { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout: ' + fn); await sleep(25); } }
  async function quieto() { await hasta(() => !G._flujo && !G.combate && !BATTLE.on && !document.querySelector('#overlay.show')); await sleep(30); }
  async function combate(atk, def, accion) {
    G.turn = atk; await declararAtaque(def);
    await hasta(() => G.combate || !G._flujo);
    if (G.combate) await hasta(() => !G.combate || !G.combate._enPreguntas);
    if (accion && G.combate) await accion(G.combate);
    if (G.combate) { closePoster(); await confirmarCombate(); }
    await quieto();
  }
  return { sleep, carta, poner, mano, personaje, nueva, hasta, quieto, combate, reglas: r => { reglas = r; }, log: () => log.slice(-12), tpl };
})();
