// ══════════════ v6 · RESPUESTAS, ATAQUE Y COMBATE ══════════════

// ── Ventana de respuesta: Toreando, Escudo para siempre, Va a ser que no, Instinto paternal ──
// tipo: 'ataque' | 'hechizo' | 'instantanea' | 'habilidad'. Devuelve 'ok' | 'anulado' | {rebote:true} | {redirige:pid}
const _cartasDe = (pid, eff) => G.players[pid].hand.filter(c => c.effect === eff);
async function reaccion({ actor, objetivo, tipo, nombre }) {
  if (objetivo === null || objetivo === undefined || objetivo === actor || !G.players[objetivo]) return 'ok';
  const ops = [];
  const tor = _cartasDe(objetivo, 'esquiva')[0], vaq = _cartasDe(objetivo, 'cancel_play')[0], esc_ = _cartasDe(objetivo, 'rebote')[0];
  if (tor) ops.push({ label: `🐂 Toreando: esquivarlo`, value: { k: 'esquiva', c: tor } });
  if (vaq) ops.push({ label: `😎 Va a ser que no: anularlo`, value: { k: 'anula', c: vaq } });
  if (esc_ && (tipo === 'hechizo' || tipo === 'instantanea')) ops.push({ label: `🔰 Escudo para siempre: devolverlo`, value: { k: 'rebote', c: esc_ } });
  const pad = (G._padrinos || []).find(x => x.hijo === objetivo && x.hasta >= G.round && x.padre !== actor);
  if (pad && tipo !== 'ataque') ops.push({ label: `👨‍👦 Que se lo coma ${esc(shortName(pad.padre))} (Instinto paternal)`, value: { k: 'padre', p: pad.padre } });
  if (!ops.length) return 'ok';
  ops.push({ label: 'No responder', value: null, cls: '' });
  const qu = { ataque: 'te ataca', hechizo: 'te lanza un hechizo', instantanea: 'te lanza una instantánea', habilidad: 'usa una habilidad contra ti' }[tipo];
  const v = await ui.opcion({ kick: `Turno de respuesta · ${shortName(objetivo)}`, titulo: `${shortName(actor)} ${qu}`, emoji: '⚡', texto: nombre ? `«${esc(nombre)}». ¿Respondes?` : '¿Respondes?', opciones: ops });
  if (!v) return 'ok';
  if (v.k === 'padre') { FX6.intercambio(objetivo, v.p); addLog(`👨‍👦 Instinto paternal: ${pName(v.p)} se come el efecto en lugar de ${pName(objetivo)}`, 'hab'); return { redirige: v.p }; }
  sacarDeMano(objetivo, v.c.uid); aCementerio(v.c);
  if (v.k === 'esquiva') { FX6.humo(FX6.asiento(objetivo)); addLog(`🐂 ${pName(objetivo)} lo esquiva con Toreando`, 'instant'); sfx.whoosh(); return 'anulado'; }
  if (v.k === 'anula') { FX6.escudo(FX6.asiento(objetivo)); addLog(`😎 ${pName(objetivo)}: Va a ser que no`, 'instant'); return 'anulado'; }
  FX6.escudo(FX6.asiento(objetivo)); FX6.intercambio(objetivo, actor); addLog(`🔰 ${pName(objetivo)} devuelve el efecto a ${pName(actor)} (Escudo para siempre)`, 'instant'); return { rebote: true };
}

// ── Escudos de ronda (Dupla sobre ruedas, El Zurdo) y pactos ──
function protegidoContra(defPid, atkPid) {
  const e = (G._escudos || []).find(x => x.pid === defPid); if (e) return e.motivo;
  const p = (G._pactos || []).find(x => x.prot === defPid && x.contra === atkPid && x.turnos > 0); if (p) return 'Pacto de Intereses';
  if (G.noAttackShields && G.noAttackShields[defPid] && G.noAttackShields[defPid] >= G.round) return 'Protegido';
  return null;
}
function puedeAtacar(pid) {
  const p = G.players[pid];
  if (enTregua()) return 'Ronda de tregua: todavía nadie puede atacar';
  if (!p.puesto) return 'Necesitas una criatura en el Puesto';
  if (p.puesto._charry) return 'Los Charry Blinders: tu criatura está inutilizada';
  if ((p.objetos || []).some(o => o.especial === 'bloquea_ataque')) return 'Leche de Mípalo: tu criatura solo puede defenderse';
  return null;
}

// ── Declarar ataque ──
doAtacar = function () {
  selUID = null; G.selected = null;
  if (G.discardMode || !G.robado) { addLog('Primero roba'); return; }
  const why = puedeAtacar(G.turn); if (why) { addLog('⚠ ' + why); showToast && showToast(why); return; }
  if (G.phase === 1) { declararAtaque(getTargets(G.turn)[0]); return; }
  G.attackMode = true; render();
};
attackTarget = function (tid) { if (!G.attackMode) return; G.attackMode = false; declararAtaque(tid); };
ejecutarAtaque = function (tid) { declararAtaque(tid); };
window.doAtacar = doAtacar; window.attackTarget = attackTarget; window.ejecutarAtaque = ejecutarAtaque;

async function declararAtaque(tid) {
  const atk = G.turn; G.attackMode = false;
  const why = puedeAtacar(atk); if (why) { addLog('⚠ ' + why); render(); return; }
  const prot = protegidoContra(tid, atk); if (prot) { addLog(`🛡️ ${pName(tid)} está protegido (${prot})`); showToast && showToast(`${shortName(tid)} está protegido: ${prot}`); render(); return; }
  G._flujo = true;
  try {
    // Liada: el ataque de este jugador estaba desbaratado de antemano
    const li = (G._liadas || []).findIndex(x => x.contra === atk);
    if (li >= 0) { const x = G._liadas.splice(li, 1)[0]; FX6.humo(FX6.puesto(atk)); addLog(`🌀 Liada: ${pName(x.de)} desbarata el ataque de ${pName(atk)}`, 'hab'); await ui.aviso({ kick: 'Liada', titulo: 'Ataque desbaratado', emoji: '🌀', texto: `${_who(x.de)} ya lo tenía preparado: el ataque de ${_who(atk)} no llega a nada.` }); nextTurn(); return; }
    // La Ferfección se acaba cuando su dueño decide atacar
    if (G.ferfeccion && G.ferfeccion.pid === atk) { G.ferfeccion = null; addLog('✨ La Ferfección termina: cada criatura recupera su poder', 'hab'); }
    const a = G.players[atk].puesto;
    if (a && habId(a) === 'mario_atom' && !(G.opio && G.opio.activo)) { robarDelMazo(atk, 2); checkDiscard(atk); FX6.fiesta(FX6.asiento(atk), [0xff4a4a, 0x4a90ff]); addLog('🍄 Mario Atom: roba dos cartas al atacar', 'hab'); }
    // Celestino Doflamingo desvía el golpe con un «+» del dado especial
    let def = tid; const dC = G.players[def].puesto;
    if (dC && habId(dC) === 'dofla' && !dC._charry && !(G.opio && G.opio.activo)) {
      const r = await tirarEspecial('Celestino Doflamingo', '🦩', r => r ? '«+»: desvía el golpe' : '«−»: le toca aguantar');
      const otros = rivalesDe(def).filter(i => i !== atk);
      if (r && otros.length) { const n = await ui.jugador({ kick: 'Celestino Doflamingo', titulo: '¿A quién desvías el golpe?', emoji: '🦩', opciones: otros }); if (n !== null) { FX6.intercambio(def, n); addLog(`🦩 Doflamingo desvía el ataque de ${pName(atk)} hacia ${pName(n)}`, 'hab'); def = n; } }
    }
    // respuesta del defensor (Toreando / Va a ser que no / Movida Australiana)
    const rr = await reaccion({ actor: atk, objetivo: def, tipo: 'ataque', nombre: 'Ataque' });
    if (rr === 'anulado') { addLog(`🛡️ El ataque de ${pName(atk)} queda en nada`, 'combate'); nextTurn(); return; }
    const mov = _cartasDe(def, 'swap_combat')[0];
    if (mov) {
      const ops = rivalesDe(def).filter(i => i !== atk);
      const sust = ops.length ? await ui.jugador({ kick: `Movida Australiana · ${shortName(def)}`, titulo: '¿Te piras y pones a otro en tu lugar?', emoji: '🦘', opciones: ops, cancelar: true }) : null;
      if (sust !== null) { sacarDeMano(def, mov.uid); aCementerio(mov); FX6.intercambio(def, sust); addLog(`🦘 Movida Australiana: ${pName(sust)} ocupa el lugar de ${pName(def)}`, 'instant'); def = sust; }
    }
    const dP = G.players[def];
    if (!dP.puesto || dP.puesto._charry) { await ataqueDirecto(atk, def); return; }
    if (dP.puesto._recaida) addLog(`🔥 Recaída: la criatura de ${pName(def)} no puede defenderse`, 'hab');
    G.combate = { atk, def, efectos: [], usadas: { a: false, b: false }, noHabInst: { a: false, b: false }, chiste: false };
    G.combatePendiente = { atkPid: atk, defPid: def };
    G._flujo = false;
    showCombateModal();
  } catch (e) { console.error(e); G._flujo = false; render(); }
  finally { if (!G.combate) G._flujo = false; }
}

async function ataqueDirecto(atk, def) {
  const a = G.players[atk], d = G.players[def];
  const fa = fzEf(atk);
  const fin = () => {
    if (d.ferlaner > 0) { d.ferlaner--; a.ferlaner++; addLog(`🏆 ${pName(atk)} ataca a ${pName(def)}${d.puesto && d.puesto._charry ? ' (criatura inutilizada)' : ''} indefenso: le roba una ficha Ferlaner`, 'ferlaner'); }
    else addLog(`${pName(def)} no tiene fichas Ferlaner que robar`);
    G.combate = null; G.combatePendiente = null; G._flujo = false; G.selected = null; nextTurn();
  };
  document.getElementById('overlay').style.display = 'none';
  if (a.puesto) { G._vsDefPid = def; showVSCombate(a.puesto, null, fa, null, 'a', fin); } else fin();
}

// ── Evaluación del combate: suma todos los efectos activos ──
function evaluarCombate(ctx) {
  const noHab = { a: !!ctx.noHabInst.a, b: !!ctx.noHabInst.b };
  // El futuro suegro (si su propia habilidad no está anulada) inutiliza la del rival
  for (const e of ctx.efectos) if (e.kind === 'noHabRival' && !noHab[e.origen || e.side]) noHab[_otro(e.origen || e.side)] = true;
  const ev = { a: { set: null, mult: 1, add: 0 }, b: { set: null, mult: 1, add: 0 } }, out = { anula: false, ganador: null, noPierde: { a: false, b: false }, directo: false, noHab, lineas: [] };
  for (const e of ctx.efectos) {
    const src = e.origen || e.side;
    if (e.fuente === 'hab' && noHab[src]) continue;
    const s = e.side;
    if (e.kind === 'add') ev[s].add += e.v;
    else if (e.kind === 'mult') ev[s].mult *= e.v;
    else if (e.kind === 'set') ev[s].set = e.v;
    else if (e.kind === 'anula') out.anula = true;
    else if (e.kind === 'ganador') out.ganador = e.v;
    else if (e.kind === 'noPierde') out.noPierde[s] = true;
    else if (e.kind === 'directo') out.directo = true;
    if (e.kind !== 'noHabRival' && e.kind !== 'cambiaDefensor') out.lineas.push({ s, k: e.kind, txt: `${e.nombre}: ${{ add: (e.v > 0 ? '+' : '') + e.v, mult: '×' + e.v, set: '= ' + e.v, anula: 'anula el ataque', ganador: 'gana ' + (e.v === 'a' ? 'el atacante' : 'el defensor'), noPierde: 'no puede perder', directo: 'ataque directo' }[e.kind] || ''}` });
  }
  ctx._eval = ev; ctx._noHab = noHab;
  const A = G.players[ctx.atk].puesto, B = G.players[ctx.def].puesto;
  out.fa = fzEf(ctx.atk, B, ctx, 'a'); out.fb = fzEf(ctx.def, A, ctx, 'b');
  // inmunidades pasivas (Guerrera Animalista, Patrón, Elvira) salvo que su habilidad esté anulada
  for (const [s, pid, c, r] of [['a', ctx.atk, A, B], ['b', ctx.def, B, A]]) { const H = HABS[habId(c)]; if (H && H.inmune && !noHab[s] && !c._charry && H.inmune(c, pid, r)) out.noPierde[s] = true; }
  return out;
}
function resultadoBase(ctx, ev) {
  const A = G.players[ctx.atk].puesto, B = G.players[ctx.def].puesto;
  if (ev.anula) return 'nada';
  if (ev.ganador) return ev.ganador;
  if (B._recaida) return 'a';
  if (ev.fa > ev.fb) return 'a'; if (ev.fb > ev.fa) return 'b';
  // empate a fuerza: Super Saiyajin 3 Beto y Los niñitos de Mutxamel ganan siempre; si no, la Rueda de los 5 tipos
  const empA = (HABS[habId(A)] || {}).ganaEmpate && !ev.noHab.a, empB = (HABS[habId(B)] || {}).ganaEmpate && !ev.noHab.b;
  const mutA = (G.players[ctx.atk].objetos || []).some(o => o.especial === 'siempre_empate_gana'), mutB = (G.players[ctx.def].objetos || []).some(o => o.especial === 'siempre_empate_gana');
  if ((empA || mutA) && !(empB || mutB)) return 'a';
  if ((empB || mutB) && !(empA || mutA)) return 'b';
  const ta = { ...A, tipo: tiposDe(A).filter(t => t !== 'Legendaria')[0] || A.tipo, tipo2: tiposDe(A).filter(t => t !== 'Legendaria')[1] };
  const tb = { ...B, tipo: tiposDe(B).filter(t => t !== 'Legendaria')[0] || B.tipo, tipo2: tiposDe(B).filter(t => t !== 'Legendaria')[1] };
  const sa = tieneVentajaSobre(ta, tb), sb = tieneVentajaSobre(tb, ta);
  return sa > sb ? 'a' : sb > sa ? 'b' : 'empate';
}
// el veredicto final necesita a veces preguntar (Santo Ramón del Vaticano: edades de los Personajes)
async function resultadoFinal(ctx) {
  const ev = evaluarCombate(ctx); let res = resultadoBase(ctx, ev);
  const noPierde = { ...ev.noPierde };
  for (const [s, pid, rpid] of [['a', ctx.atk, ctx.def], ['b', ctx.def, ctx.atk]]) {
    const c = G.players[pid].puesto, H = HABS[habId(c)];
    if (H && H.inmuneSantos && !ev.noHab[s] && res === _otro(s)) { const rivalMayor = await preguntaMayor(rpid, pid); if (!rivalMayor) noPierde[s] = true; }
  }
  if (res === 'a' && noPierde.b) res = 'empate';
  if (res === 'b' && noPierde.a) res = 'empate';
  return { res, ev };
}
resolverCombateConExtras = function (atkPid, defPid) { const ctx = G.combate || { atk: atkPid, def: defPid, efectos: [], noHabInst: {} }; const ev = evaluarCombate(ctx); return resultadoBase(ctx, ev); };
window.resolverCombateConExtras = resolverCombateConExtras;

// ── Ventana del combate ──
function _botonesHab(ctx, side) {
  const pid = side === 'a' ? ctx.atk : ctx.def, c = G.players[pid].puesto; if (!c) return '';
  const H = HABS[habId(c)]; let h = '';
  const ev = evaluarCombate(ctx);
  if (H && (H.modo === 'combate' || H.modo === 'ambos') && (H.roles || ['a', 'b']).includes(side)) {
    const ok = habUsable(c) && !ev.noHab[side] && (!H.disponible || H.disponible(c, pid, ctx));
    const why = !habUsable(c) ? (G.opio && G.opio.activo ? 'Opio del pueblo' : 'ya usada') : ev.noHab[side] ? 'anulada' : 'no se puede ahora';
    h += `<button class="btn g hb" ${ok ? '' : 'disabled'} onclick="usarHabCombate('${side}')" title="${esc(c.hab.desc || '')}">${ic('star')}${esc(H.etiqueta || 'Habilidad')}${ok ? '' : ` <small>(${why})</small>`}</button>`;
  }
  // debilidad del rival: El Ahijado
  const r = G.players[side === 'a' ? ctx.def : ctx.atk].puesto;
  if (r && habId(r) === 'ahijado' && !(HABS.ahijado && HABS.ahijado.porChat) && !ctx.chiste && !ev.noHab[_otro(side)]) h += `<button class="btn hb" onclick="chisteAhijado('${side}')">🤡 Contar un chiste malo</button>`;
  return h;
}
const _INST_COMBATE = ['cancel_hab', 'capture_normal', 'capture_all', 'capture_ferlaner', 'cancel_play'];
function _botonesInst(ctx) {
  let h = '';
  G.players.forEach((p, pid) => {
    const cs = p.hand.filter(c => c.tipo_carta === 'instantanea' && _INST_COMBATE.includes(c.effect));
    cs.forEach(c => { h += `<button class="btn purple sm" onclick="instEnCombate(${pid},'${c.uid}')" title="${esc(c.desc || '')}">${esc(shortName(pid))}: ${c.emoji || ''} ${esc(c.name)}</button>`; });
  });
  return h ? `<div class="cb-inst"><p>Instantáneas (en cualquier momento)</p>${h}</div>` : '';
}
showCombateModal = function () {
  const ctx = G.combate;
  if (!ctx || !G.players[ctx.atk].puesto || !G.players[ctx.def].puesto) { closePoster(); if (ctx) finCombate('nada'); return; }
  const A = G.players[ctx.atk].puesto, B = G.players[ctx.def].puesto, ev = evaluarCombate(ctx);
  const pre = resultadoBase(ctx, ev);
  const verdict = ev.anula ? 'El ataque queda anulado' : ev.directo ? 'La criatura del defensor vuelve a su mano: ataque directo' : pre === 'a' ? `Gana ${esc(A.name)}` : pre === 'b' ? `${esc(B.name)} resiste` : 'Empate: nadie cae';
  const mods = s => ev.lineas.filter(l => l.s === s).map(l => `<div class="cb-mod">${esc(l.txt)}</div>`).join('');
  const fighter = (c, pid, side) => `<div class="f"><div class="face" data-face="${side}"></div>
      <div class="nm">${esc(c.name)}</div><div class="who">${esc(shortName(pid))}, con ${G.personajesAsign[pid].emoji} ${esc(G.personajesAsign[pid].name)}</div>
      <div class="fz" style="color:${PC[pid % 8]}">${side === 'a' ? ev.fa : ev.fb}</div>
      <div class="ty" style="--tc:${TYPE_INK[tiposDe(c)[0]] || '#555'}">${tiposDe(c).map(t => (SIMBOLO[t] || '') + ' ' + t).join(' / ')}</div>
      ${c.hab ? `<div class="hab${habUsable(c) && !ev.noHab[side] ? '' : ' off'}"><b>${esc(habModoTxt(c))}</b> · ${esc(c.hab.desc || '')}</div>` : ''}
      ${mods(side)}<div class="cb-btns">${_botonesHab(ctx, side)}</div></div>`;
  openPoster(`<div class="pk">Ronda ${G.round}, fase ${ROMAN[G.phase]}</div><h2 style="font-size:40px;color:var(--almagre)">Mano a mano</h2>
    ${ev.fa === ev.fb && !ev.anula && !ev.ganador ? `<p class="pnote" style="margin-top:-6px">Misma fuerza: decide la Rueda de los 5 tipos</p>` : ''}
    <div class="duel">${fighter(A, ctx.atk, 'a')}<div class="vs">vs</div>${fighter(B, ctx.def, 'b')}</div>
    <div class="verdict">${verdict}</div>
    ${_botonesInst(ctx)}
    <button class="btn danger big" onclick="confirmarCombate()">${ic('swords')}¡Al combate!</button>
    <p class="pnote" style="margin:10px 0 0">Al terminar el combate pasa el turno.</p>`);
  [['a', A], ['b', B]].forEach(([k, c]) => { const el = document.querySelector(`#modal [data-face="${k}"]`), cv = faceCanvas(c); if (el && cv) el.appendChild(cv); });
};
window.showCombateModal = showCombateModal;

async function usarHabCombate(side) {
  const ctx = G.combate; if (!ctx) return;
  const pid = side === 'a' ? ctx.atk : ctx.def, c = G.players[pid].puesto, H = HABS[habId(c)];
  if (!c || !H || !['combate', 'ambos'].includes(H.modo) || typeof H.usar !== 'function' || !habUsable(c)) return;
  closePoster(); G._flujo = true;
  try {
    // el rival puede responder a la habilidad
    const r = await reaccion({ actor: pid, objetivo: side === 'a' ? ctx.def : ctx.atk, tipo: 'habilidad', nombre: c.name });
    if (r === 'anulado') { gastarHab(c); }
    else if (await H.usar(c, pid, ctx, side)) { gastarHab(c); addLog(`⭐ ${pName(pid)} usa la habilidad de ${c.name}`, 'hab'); sfx.spell(); }
    // El sabor de la vida: el rival cambia de criatura
    const cd = ctx.efectos.find(e => e.kind === 'cambiaDefensor' && !e.hecho);
    if (cd) { cd.hecho = true; await cambiarDefensor(ctx); }
  } catch (e) { console.error(e); }
  G._flujo = false;
  if (G.combate) showCombateModal(); else render();
}
window.usarHabCombate = usarHabCombate;

async function cambiarDefensor(ctx) {
  const def = ctx.def, viejo = G.players[def].puesto;
  retirarCriatura(def, 'mano'); FX6.humo(FX6.puesto(def));
  addLog(`🌿 El sabor de la vida: ${pName(def)} tiene que cambiar ${viejo.name} por otra`, 'hab');
  const cs = G.players[def].hand.filter(c => ['criatura', 'legendaria'].includes(c.tipo_carta) && c.uid !== viejo.uid);
  const ids = cs.length ? await ui.cartas({ kick: `El sabor de la vida · ${shortName(def)}`, titulo: 'Elige otra criatura para defenderte', emoji: '🌿', cartas: cs, n: 1, cancelar: true }) : null;
  if (ids && ids.length) { const c = sacarDeMano(def, ids[0]); ponerEnPuesto(def, c, { silencioso: true }); addLog(`🌿 ${pName(def)} saca a ${c.name}`, 'hab'); }
  if (!G.players[def].puesto) { G.combate = null; G.combatePendiente = null; await ataqueDirecto(ctx.atk, def); }
  else ctx.efectos = ctx.efectos.filter(e => e.side === 'a' && e.origen !== 'b');   // lo del defensor anterior ya no cuenta
}
async function chisteAhijado(side) {
  const ctx = G.combate; if (!ctx || ctx.chiste) return;
  const victim = _otro(side), vpid = victim === 'a' ? ctx.atk : ctx.def;
  closePoster(); ctx.chiste = true;
  const v = await ui.reto({ titulo: 'Un chiste malo', emoji: '🤡', texto: `${_who(side === 'a' ? ctx.atk : ctx.def)} cuenta un chiste malo. Si ${_who(vpid)} se ríe, El Ahijado pasa a valer 1.`, opciones: [{ label: 'Se ha reído', value: 1 }, { label: 'Ni una sonrisa', value: 0, cls: '' }] });
  if (v) { ctx.efectos.push({ side: victim, fuente: 'hab', origen: side, kind: 'set', v: 1, nombre: 'El Ahijado (se ha reído)' }); FX6.fiesta(FX6.puesto(vpid), [0xffd25a, 0xff7a2a]); addLog('🤡 El Ahijado se ríe con el chiste: vale 1', 'hab'); }
  showCombateModal();
}
window.chisteAhijado = chisteAhijado;

async function instEnCombate(pid, uid) {
  const ctx = G.combate; if (!ctx) return;
  const c = G.players[pid].hand.find(x => x.uid === uid); if (!c) return;
  closePoster(); G._flujo = true;
  try {
    if (c.effect === 'cancel_hab') {
      const lado = pid === ctx.atk ? 'b' : pid === ctx.def ? 'a' : await ui.opcion({ kick: 'Policía Salmantina', titulo: '¿La habilidad de quién anulas?', emoji: '🚔', opciones: [{ label: shortName(ctx.atk), value: 'a' }, { label: shortName(ctx.def), value: 'b' }] });
      sacarDeMano(pid, uid); aCementerio(c); ctx.noHabInst[lado] = true; FX6.escudo(FX6.puesto(lado === 'a' ? ctx.atk : ctx.def), 0x3f86cf);
      addLog(`🚔 Policía Salmantina: la habilidad de ${G.players[lado === 'a' ? ctx.atk : ctx.def].puesto.name} queda anulada en este combate`, 'instant'); sfx.spell();
    } else if (c.effect === 'cancel_play') {
      sacarDeMano(pid, uid); aCementerio(c);
      if (pid === ctx.atk) { ctx.noHabInst.b = true; addLog(`😎 Va a ser que no: ${pName(pid)} anula la jugada del defensor`, 'instant'); }
      else { ctx.efectos.push({ side: 'b', fuente: 'inst', kind: 'anula', v: true, nombre: 'Va a ser que no' }); addLog(`😎 Va a ser que no: ${pName(pid)} anula el ataque`, 'instant'); }
      FX6.escudo(FX6.asiento(pid));
    } else {
      await jugarInstantanea(pid, uid, { enCombate: true });
    }
  } catch (e) { console.error(e); }
  G._flujo = false;
  if (G.combate && G.players[G.combate.atk].puesto && G.players[G.combate.def].puesto) showCombateModal();
  else if (G.combate) { const cx = G.combate; G.combate = null; G.combatePendiente = null; if (!G.players[cx.atk].puesto) { addLog('El atacante se ha quedado sin criatura: no hay combate', 'combate'); nextTurn(); } else await ataqueDirecto(cx.atk, cx.def); }
  else render();
}
window.instEnCombate = instEnCombate;

// ── ¡Al combate! ──
async function decideInforme(yo, riv) { return ui.siNo({ kick: 'Informe de vida laboral', titulo: `¿Tiene ${shortName(yo)} más años cotizados que ${shortName(riv)}?`, emoji: '💼' }); }
confirmarCombate = async function () {
  const ctx = G.combate; if (!ctx) { closePoster(); render(); return; }
  closePoster(); G._flujo = true;
  // Informe de vida laboral (hechizo lanzado antes): pregunta por los años cotizados
  const inf = (G._informes || []).find(x => x.pid === ctx.atk || x.pid === ctx.def);
  if (inf) {
    G._informes = G._informes.filter(x => x !== inf);
    const yo = inf.pid, riv = yo === ctx.atk ? ctx.def : ctx.atk;
    const si = await decideInforme(yo, riv);
    if (si) ctx.efectos.push({ side: yo === ctx.atk ? 'a' : 'b', fuente: 'hech', kind: 'ganador', v: yo === ctx.atk ? 'a' : 'b', nombre: 'Informe de vida laboral' });
  }
  const { res, ev } = await resultadoFinal(ctx);
  const A = G.players[ctx.atk].puesto, B = G.players[ctx.def].puesto;
  if (ev.directo) { addLog(`🤬 ${B.name} vuelve a la mano de ${pName(ctx.def)}: ataque directo`, 'hab'); retirarCriatura(ctx.def, 'mano'); G.combate = null; G.combatePendiente = null; await ataqueDirecto(ctx.atk, ctx.def); return; }
  if (res === 'nada') { addLog(`🛡️ El ataque de ${pName(ctx.atk)} queda anulado`, 'combate'); FX6.escudo(FX6.puesto(ctx.def)); finCombate('nada'); return; }
  A._combates = (A._combates || 0) + 1; B._combates = (B._combates || 0) + 1;
  const vis = res === 'a' || res === 'b' ? res : 'empate';
  G._flujo = true;
  showVSCombate(A, B, ev.fa, ev.fb, vis, () => finCombate(res));
};
window.confirmarCombate = confirmarCombate;

async function finCombate(res) {
  const ctx = G.combate; if (!ctx) return;
  const { atk, def } = ctx;
  try {
    if (res === 'a') { const c = G.players[atk].puesto; if (await matarCriatura(def, { por: atk })) { const H = HABS[habId(c)]; if (c && H && H.alGanar) await H.alGanar(c, atk, def); } }
    else if (res === 'b') { const c = G.players[def].puesto; if (await matarCriatura(atk, { por: def })) { const H = HABS[habId(c)]; if (c && H && H.alGanar) await H.alGanar(c, def, atk); } }
    else if (res === 'empate') addLog('🤝 Empate: nadie cae', 'combate');
  } catch (e) { console.error(e); }
  [atk, def].forEach(i => { const c = G.players[i].puesto; if (c) c.combateMod = 0; });
  G.combate = null; G.combatePendiente = null; G._flujo = false; G.selected = null;
  nextTurn();
}
