// ══════════════ v6 · TURNOS, ESTADOS Y MESA ══════════════

// ── Objetivos de ataque según los asientos reales (Teletransportación / Jugar al intercambio los cambian) ──
getTargets = function (pid) {
  if (G.phase === 1) return [vecino(pid, 1)];
  if (G.phase === 2) return [...new Set([vecino(pid, 1), vecino(pid, -1)])];
  return G.players.map((_, i) => i).filter(i => i !== pid);
};
getObjFase1 = function (pid) { return vecino(pid, 1); };
isTregua = function () { return enTregua(); };
handLimit = (function (orig) { return function (pid) { if (G._sinLimite && G._sinLimite === turnoKey() && pid === G.turn) return 99; return orig(pid); }; })(handLimit);
window.getTargets = getTargets; window.getObjFase1 = getObjFase1; window.isTregua = isTregua; window.handLimit = handLimit;

// ── Paso de turno ──
function _resetTurno() { G.robado = false; G.prepCerrada = false; G.hechizoCount = 0; G.tratoHecho = false; G.objEquipThisTurn = false; G._turnoN = (G._turnoN || 0) + 1; }
function _finDeTurno(pid) {
  const p = G.players[pid];
  (G._pactos || []).forEach(x => { if (x.contra === pid) x.turnos--; }); G._pactos = (G._pactos || []).filter(x => x.turnos > 0);
  if (p._llamas === 'activa') delete p._llamas;
  if (G._sinLimite) G._sinLimite = null;
  if (G._catapulta === pid) { G.sentido = G.sentido === -1 ? 1 : -1; G._catapulta = null; addLog('🏹 La Catapulta Infernal: cambia el sentido de juego', 'phase'); FX6.tiempo(v3(0, TABLE_TOP, 0)); }
}
function _nuevaRonda() {
  G.round++;
  G._necro = (G._necro || []).filter(x => x.ronda >= G.round);
  G._padrinos = (G._padrinos || []).filter(x => x.hasta >= G.round);
  G._treguas = (G._treguas || []).filter(x => x.hasta >= G.round);
  G._desvalijos = (G._desvalijos || []).filter(x => x.ronda >= G.round - 1);
}
nextTurn = function () {
  const prev = G.turn;
  G.attackMode = false; G.tratoMode = false; G.selected = null; G.combatePendiente = null; G.combate = null; G.discardMode = false; G._flujo = false;
  _finDeTurno(prev);
  if (G.players[prev].extraTurn) {
    G.players[prev].extraTurn = false; G._esExtra = true; _resetTurno();
    G.players.forEach(p => { if (p.puesto) p.puesto.habUsadaEsteTurno = false; });
    addLog(`⏳ ${pName(prev)} juega su turno extra`, 'hab'); _inicioDeTurno(prev); render(); return;
  }
  G._esExtra = false;
  ordenMesa(); if (G.startPid === undefined) G.startPid = 0;
  let next = sigJugador(prev);
  if (next === G.startPid) _nuevaRonda();
  let guard = 0;
  while (G._skip_turns && G._skip_turns[next] > 0 && guard++ < getN() * 4) {
    G._skip_turns[next]--; addLog(`⏭️ ${pName(next)} pierde este turno`, 'hab');
    next = sigJugador(next); if (next === G.startPid) _nuevaRonda();
  }
  G.turn = next; _resetTurno();
  G.players.forEach(p => { if (p.puesto) p.puesto.habUsadaEsteTurno = false; });
  addLog(`— Turno de ${pName(G.turn)} (Ronda ${G.round})${enTregua() ? ' 🕊️' : ''} —`);
  if (G.deck.length === 0) { endGame(); return; }
  _inicioDeTurno(next);
  render();
};
window.nextTurn = nextTurn;

function _inicioDeTurno(pid) {
  const p = G.players[pid];
  G._escudos = (G._escudos || []).filter(x => x.pid !== pid);
  if (G.opio && G.opio.pid === pid) { G.opio = null; addLog('📱 El Opio del pueblo se acaba: vuelven las habilidades', 'hab'); }
  if (p._llamas === 'pendiente') { p._llamas = 'activa'; G.robado = true; G.prepCerrada = true; addLog(`🔥 Las llamas del pecado: ${pName(pid)} no roba ni usa hechizos este turno`, 'hab'); FX6.fuego(FX6.asiento(pid)); }
  if (p._vacaciones) setTimeout(() => _vuelveDeVacaciones(pid), 350);
}
async function _vuelveDeVacaciones(pid) {
  const p = G.players[pid]; if (!p._vacaciones || G.turn !== pid) return;
  const v = p._vacaciones;
  const ok = await ui.reto({ titulo: `De vacaciones en ${v.pais}`, emoji: '🧲', texto: `${_who(pid)}, para volver tienes que decir en alto la capital de ${esc(v.pais)}.`, opciones: [{ label: 'La ha dicho bien', value: 1 }, { label: 'Ha fallado', value: 0, cls: 'danger' }] });
  if (ok) { delete p._vacaciones; FX6.fiesta(FX6.asiento(pid)); addLog(`🧲 ${pName(pid)} vuelve de ${v.pais} (era ${v.capital})`, 'hab'); render(); }
  else { addLog(`🧲 ${pName(pid)} no sabe la capital de ${v.pais} (es ${v.capital}): pierde el turno`, 'hab'); await ui.aviso({ kick: 'Sigues de vacaciones', titulo: `La capital es ${v.capital}`, emoji: '🧳', texto: 'Pierdes este turno. Podrás volver a intentarlo en el siguiente.' }); nextTurn(); }
}

// ── Robar y descartar ──
doRobar = (function (orig) { return function () { const p = G.players[G.turn]; if (p._llamas === 'activa') { G.robado = true; addLog('🔥 Las llamas del pecado: este turno no puedes robar'); render(); return; } orig(); }; })(doRobar);
doDiscard = (function (orig) { return function (u) { const n0 = G.players[G.turn].hand.length; orig(u); if (G.players[G.turn].hand.length < n0) contarDescarte(G.turn); }; })(doDiscard);
ejecutarDescarte3 = (function (orig) { return function (t) { const n0 = G.cementerio.length; orig(t); const d = G.cementerio.length - n0; for (let i = 0; i < d; i++) contarDescarte(G.turn); }; })(ejecutarDescarte3);
window.doRobar = doRobar; window.doDiscard = doDiscard; window.ejecutarDescarte3 = ejecutarDescarte3;

// ── Poner cartas en juego ──
async function ponerEnPuesto(pid, card, { silencioso = false } = {}) {
  const p = G.players[pid];
  p.puesto = { ...card, mod: 0, combateMod: 0, habUsada: !!card.habUsada };
  if (!silencioso) addLog(`${pName(pid)} pone en juego ${card.emoji || ''} ${card.name} [${tiposDe(card).map(t => SIMBOLO[t] || t).join('')}] · ${card.fuerza}`);
  const H = HABS[habId(p.puesto)];
  if (H && H.modo === 'entrada' && habUsable(p.puesto)) { await H.alEntrar(p.puesto, pid); }
}
playCardBanca = async function () {
  if (G.prepCerrada) { addLog('La Preparación ya cerró'); return; }
  if (G.discardMode) { addLog('Primero descarta'); return; }
  const pid = G.turn, p = G.players[pid]; if (!G.selected) return;
  const card = p.hand.find(c => c.uid === G.selected); if (!card) return;
  const t = card.tipo_carta;
  if (t === 'objeto') { await equiparObjetoV6(card.uid); return; }
  if (t === 'criatura' || t === 'legendaria' || t === 'jose') {
    if (p.puesto) { addLog(p.puesto._charry ? '🎩 Los Charry Blinders: no puedes sacar otra criatura' : 'Ya tienes una criatura en el Puesto'); return; }
    sacarDeMano(pid, card.uid); G._flujo = true; G.selected = null; selUID = null;
    try { await ponerEnPuesto(pid, card); } catch (e) { console.error(e); }
    G._flujo = false; render(); return;
  }
  if (!['personaje', 'lugar', 'elemento'].includes(t)) { addLog('Esta carta no se activa en Preparación'); return; }
  let k = t;
  if (t === 'personaje' && p._doble_personaje && p.banca.personaje && !p.banca.personaje2) k = 'personaje2';
  if (p.banca[k]) p.hand.push(p.banca[k]);
  sacarDeMano(pid, card.uid); p.banca[k] = card;
  addLog(`${pName(pid)} activa ${card.emoji || ''} ${card.name} en la Banca${k === 'personaje2' ? ' (segundo Personaje, Lunes de Aguas)' : ''}`);
  checkAfin(pid); G.selected = null; render();
};
window.playCardBanca = playCardBanca;

// ── Tratos: Ataque a traición y Viryeñía nabad ──
closeTrato = async function (ok) {
  document.getElementById('overlay').style.display = 'none'; G.tratoMode = false;
  if (!ok) { render(); return; }
  const a = G.turn, b = G.tratoTarget; const premio = { [a]: true, [b]: true };
  G._flujo = true;
  for (const [x, y] of [[a, b], [b, a]]) {
    const tr = _cartasDe(x, 'traicion')[0]; if (!tr || !premio[x] || !premio[y]) continue;
    const si = await conDueno(x, () => ui.siNo({ kick: `Ataque a traición · ${shortName(x)}`, titulo: `${shortName(x)}: ¿traicionas a ${shortName(y)}?`, emoji: '🗡️', texto: 'No se llevará su parte acordada ni una ficha de trato.' }));   // v36: contesta quien tiene la carta
    if (si) { sacarDeMano(x, tr.uid); aCementerio(tr); premio[y] = false; FX6.maldicion(FX6.asiento(y)); addLog(`🗡️ Ataque a traición: ${pName(x)} engaña a ${pName(y)}, que se queda sin su parte ni ficha de trato`, 'instant'); }
  }
  G._flujo = false;
  try { if (typeof tratoCumple36 === 'function') await tratoCumple36(a, b, premio); } catch (e) { }   // v36: el cambio de cartas acordado (tratos con la IA)
  if (premio[a]) G.players[a].tratos++; if (premio[b]) G.players[b].tratos++;
  G.tratoHecho = true; G.players[a].ultimoTratoWith = b;
  // tratos cerrados por cada jugador en toda la partida (Viryeñía nabad los suma todos, v23)
  [a, b].forEach(i => { G.players[i]._tratosHechos = (G.players[i]._tratosHechos || 0) + 1; const c = G.players[i].puesto; if (c && habId(c) === 'viryenia' && !c._charry) { c._cuentaTratos = (c._cuentaTratos || 0) + 1; addLog(`🕌 Viryeñía nabad: ${pName(i)} lleva ${G.players[i]._tratosHechos} trato(s) en la partida`, 'hab'); } });
  addLog(`🍺 Trato: ${pName(a)} y ${pName(b)}`, 'trato');
  render();
};
window.closeTrato = closeTrato;

// ── Estados que se quitan desde la barra de acciones ──
async function librarseCharry() {
  const pid = G.turn, c = G.players[pid].puesto; if (!c || c._charry === undefined) return;
  const de = c._charry.de; if ((G.players[pid].ferlaner || 0) < 2) { addLog('🎩 Necesitas 2 fichas Ferlaner para librarte'); return; }
  G.players[pid].ferlaner -= 2; if (G.players[de]) G.players[de].ferlaner = (G.players[de].ferlaner || 0) + 2; delete c._charry;   // v35: 2 fichas Ferlaner (antes, de trato)
  const h = (G.players[pid].hechizosActivos || []).find(x => x.effect === 'charry_blinders'); if (h) { G.players[pid].hechizosActivos.splice(G.players[pid].hechizosActivos.indexOf(h), 1); aCementerio(h); }
  FX6.sagrado(FX6.puesto(pid)); addLog(`🎩 ${pName(pid)} se libra de Los Charry Blinders pagando 2 fichas Ferlaner a ${pName(de)}`, 'hab'); render(); try { compruebaMeta24(); } catch (e) { }
}
async function librarseRecaida() {
  const pid = G.turn, p = G.players[pid], c = p.puesto; if (!c || !c._recaida) return;
  const ks = ['personaje', 'personaje2', 'lugar', 'elemento'].filter(k => p.banca[k]); if (!ks.length) { addLog('🔥 No tienes Personaje, Lugar ni Elemento que sacrificar'); return; }
  const k = await ui.opcion({ kick: 'Recaída', titulo: '¿Qué sacrificas para librarte?', emoji: '🔥', opciones: ks.map(k => ({ label: `${p.banca[k].name} (${k.replace('2', '')})`, value: k })), cancelar: true }); if (!k) return;
  aCementerio(p.banca[k]); p.banca[k] = null; delete c._recaida;
  const h = (p.hechizosActivos || []).find(x => x.effect === 'recaida'); if (h) { p.hechizosActivos.splice(p.hechizosActivos.indexOf(h), 1); aCementerio(h); }
  FX6.sagrado(FX6.puesto(pid)); addLog(`🔥 ${pName(pid)} se libra de Recaída sacrificando una carta de su Banca`, 'hab'); render();
}
async function pasarPatata() {   // v39: quien la lleva, en su turno y gastando su objeto del turno, se la pasa a otra criatura
  if (typeof syncPatata39 === 'function') syncPatata39();
  const P = G.patata; if (!P || P.pid !== G.turn) return;
  if (!canEquipObj()) { addLog(G.prepCerrada ? '🥔 La patata se pasa en la Preparación, como cualquier objeto' : '🥔 Ya equipaste o quitaste un objeto este turno'); return; }
  const ops = conCriatura(rivalesDe(P.pid)).filter(i => i !== P.de);
  if (!ops.length) { addLog('🥔 No hay ninguna criatura a la que pasarle la patata (a quien te la pasó no se la puedes devolver)'); return; }
  const t = await ui.jugador({ kick: 'Patata caliente', titulo: '¿A qué criatura le pasas la patata?', emoji: '🥔', texto: 'Cuenta como tu objeto de este turno. No puedes devolvérsela a quien te la pasó.', opciones: ops, cancelar: true }); if (t === null) return;
  const de = P.pid, L = G.players[de].objetos || [], i = P.uid ? L.findIndex(o => o.uid === P.uid) : -1;
  let o = null;
  if (i >= 0) o = L.splice(i, 1)[0]; else if (P.card) o = { ...P.card }; else return;
  o.equipadoEn = t; o.equipadoPor = de; (G.players[t].objetos = G.players[t].objetos || []).push(o);
  G.patata = { uid: o.uid, pid: t, de, rest: P.rest }; G.objEquipThisTurn = true;
  FX6.fuego(FX6.puesto(t)); addLog(`🥔 ${pName(de)} le pasa la patata caliente a ${(G.players[t].puesto || {}).name || 'la criatura'} de ${pName(t)}`, 'hab'); render();
}
async function pasaLaPolicia() {
  const P = G.patata; if (!P) return;
  const si = await ui.siNo({ kick: 'Patata caliente', titulo: '¿Acaba de pasar un coche de policía?', emoji: '🚓', texto: `La patata la tiene ${_who(P.pid)}. Si explota, su criatura muere.` }); if (!si) return;
  G.patata = null; aCementerio(P.card); FX6.explosion(G.players[P.pid].puesto ? FX6.puesto(P.pid) : FX6.asiento(P.pid), 1.2);
  addLog(`🚓💥 ¡Pasa la policía! La patata caliente explota en manos de ${pName(P.pid)}`, 'combate');
  if (G.players[P.pid].puesto) await matarCriatura(P.pid, { causa: 'explosion' });
  render();
}
window.librarseCharry = librarseCharry; window.librarseRecaida = librarseRecaida; window.pasarPatata = pasarPatata; window.pasaLaPolicia = pasaLaPolicia;

// ── Habilidad en tu turno ──
async function usarHabTurno() {
  if (G.discardMode || G._flujo || G.combate) return;   // primero descarta; nunca dos flujos a la vez
  const pid = G.turn, c = G.players[pid].puesto, H = c && HABS[habId(c)];
  if (!H || !['turno', 'ambos'].includes(H.modo) || typeof H.usar !== 'function' || !habUsable(c) || (H.disponible && !H.disponible(c, pid))) return;
  G._flujo = true; G.selected = null; selUID = null;
  try { if (await H.usar(c, pid, null, null)) { gastarHab(c); addLog(`⭐ ${pName(pid)} usa la habilidad de ${c.name}`, 'hab'); sfx.spell(); } }
  catch (e) { console.error(e); }
  G._flujo = false; render();
}
window.usarHabTurno = usarHabTurno;

// ── Instantáneas fuera de turno (desde el panel de cada rival) ──
async function panelInstantaneas(pid) {
  const cs = G.players[pid].hand.filter(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect]);
  if (!cs.length) return;
  const ids = await ui.cartas({ kick: `Instantáneas de ${shortName(pid)}`, titulo: '¿Qué instantánea juegas ahora?', emoji: '⚡', texto: 'Se pueden usar en cualquier momento, también fuera de tu turno.', cartas: cs, n: 1, cancelar: true });
  if (ids && ids.length) await jugarInstantanea(pid, ids[0]);
}
window.panelInstantaneas = panelInstantaneas;

// botones extra para la barra de acciones (se insertan en renderActions)
function v6Acciones(cp) {
  const pid = G.turn, B = (cls, icon, label, on, dis, title) => `<button class="btn ${cls}" onclick="${on}"${dis ? ' disabled' : ''}${title ? ` title="${esc(title)}" aria-label="${esc(title)}"` : ''}>${icon ? ic(icon) : ''}${label}</button>`;
  let b = '';
  const c = cp.puesto, H = c && HABS[habId(c)];
  if (H && (H.modo === 'turno' || H.modo === 'ambos') && !G.discardMode) {
    const ok = habUsable(c) && (!H.disponible || H.disponible(c, pid));
    b += B('g', 'star', `<span class="l-long">${esc(H.etiqueta || 'Habilidad')}</span><span class="l-short">Habilidad</span>`, 'usarHabTurno()', !ok, `${c.name}: ${c.hab ? c.hab.desc : ''}${ok ? '' : ' (no disponible ahora)'}`);
  }
  const sel = selUID ? cp.hand.find(x => x.uid === selUID) : null;
  if (sel && sel.tipo_carta === 'instantanea') b += B('u', 'spell', '<span class="l-long">Usar instantánea</span><span class="l-short">Usar</span>', `jugarInstantanea(${pid},'${sel.uid}')`);
  if (c && c._charry !== undefined) b += B('w', '', '🎩 Librarse (2 Ferlaner)', 'librarseCharry()', (cp.ferlaner || 0) < 2, 'Los Charry Blinders: paga 2 fichas Ferlaner para librarte');
  if (c && c._recaida) b += B('w', '', '🔥 Librarse de Recaída', 'librarseRecaida()', false, 'Sacrifica un Personaje, Lugar o Elemento');
  if (G.patata && G.patata.pid === pid) b += B('w', '', '🥔 Pasar la patata', 'pasarPatata()', !canEquipObj(), 'Pásale la patata caliente a otra criatura (cuenta como tu objeto del turno, en la Preparación)');
  return b;
}

// ── Panel de rivales: fuerza real, estados y botón de instantáneas ──
function estadosDe(pid) {
  const p = G.players[pid], c = p.puesto, s = [];
  if (c && c._charry !== undefined) s.push(['🎩', 'Charry Blinders: inutilizada']);
  if (c && c._recaida) s.push(['🔥', 'Recaída: no puede defenderse']);
  if ((p.malditos || []).length) s.push(['🦩', 'Maldito: no puede usar hechizos']);
  if (G.patata && G.patata.pid === pid) s.push(['🥔', 'Su criatura lleva la patata caliente']);
  if ((G._escudos || []).some(x => x.pid === pid)) s.push(['🛡️', 'Nadie puede atacarle esta ronda']);
  if (p._vacaciones) s.push(['🧲', `De vacaciones en ${p._vacaciones.pais}`]);
  if (p._llamas) s.push(['♨️', 'Las llamas del pecado']);
  if (G._skip_turns && G._skip_turns[pid] > 0) s.push(['⏭️', `Pierde ${G._skip_turns[pid]} turno(s)`]);
  if (G._sancion && G._sancion.pid === pid && G._sancion.fase === G.phase) s.push(['🇺🇳', 'No puede usar objetos esta fase']);
  if (c && c._hab_infinita) s.push(['♾️', 'Habilidad sin límites']);
  return s;
}
renderRivals = (function (orig) {
  return function () {
    orig();
    if (!G?.players) return;
    const cont = document.getElementById('rivals'); if (!cont) return;
    const divs = cont.querySelectorAll('.rb'); let k = 0;
    G.players.forEach((p, i) => {
      if (i === G.turn) return; const d = divs[k++]; if (!d) return;
      const fz = d.querySelector('.k.fz'); if (fz && p.puesto) fz.innerHTML = `${ic('swords')}${fzMostrar(i)}`;
      const est = estadosDe(i); if (est.length) { const e = document.createElement('div'); e.className = 'rb-est'; e.innerHTML = est.map(([ic_, t]) => `<span title="${esc(t)}">${ic_}</span>`).join(''); d.appendChild(e); }
      const inst = p.hand.filter(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect]).length;
      if (inst) { const bt = document.createElement('button'); bt.className = 'rb-inst'; bt.title = `Instantáneas de ${shortName(i)} (fuera de turno)`; bt.innerHTML = `⚡${inst}`; bt.onclick = ev => { ev.stopPropagation(); panelInstantaneas(i); }; d.appendChild(bt); }
    });
  };
})(renderRivals);
window.renderRivals = renderRivals;
fz = function (c) { const i = duenoDe(c); return i >= 0 ? fzEf(i) : (c.fuerza || 0) + (c.mod || 0) + (c.combateMod || 0); };
window.fz = fz;

// ── Ficha de carta: modo de la habilidad ──
showInfo = (function (orig) {
  return function (card) {
    orig(card);
    try {
      const el = document.getElementById('ci-h'); if (!el || !card || !card.hab) return;
      const H = HABS[habId(card)]; const usada = !esLegendariaHab(card) && card.habUsada;
      el.innerHTML = `${esc({ O: '⚔️ Ofensiva', D: '🛡️ Defensiva', B: '⭐ Bonus', S: '· Sin símbolo' }[card.hab.tipo] || '')} · ${esc(habModoTxt(card))}${usada ? ' · ya usada' : ''}${esLegendariaHab(card) ? ' · sin límite de usos' : H && H.modo !== 'pasiva' && H.modo !== 'nada' ? ' · un solo uso' : ''}`;
      el.style.display = 'block';
      const i = duenoDe(card); const f = document.getElementById('ci-f'); if (f && i >= 0) f.textContent = 'F:' + fzEf(i);
    } catch (e) { }
  };
})(showInfo);
window.showInfo = showInfo;

// ── Asientos: rehacer la mesa cuando cambia el orden ──
function _rehacerMesa() {
  for (const k in _FELT_CACHE) { try { _FELT_CACHE[k].dispose(); } catch (e) { } delete _FELT_CACHE[k]; }
  buildBoard(getN());
  if (typeof chairHidden !== 'undefined') chairHidden = -99;
  if (slots[G.turn]) { camCur = camTgt = slots[G.turn].angle; camPrev = G.turn; camAnim = false; }
  needRebuild = true; shadowsDirty = true;
}
joinPlayer = (function (orig) { return function () { ordenMesa(); const n = getN(); orig(); if (getN() > n) { G.orden.push(n); _rehacerMesa(); } }; })(joinPlayer);
window.joinPlayer = joinPlayer;
