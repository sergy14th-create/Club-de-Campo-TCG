// ══════════════ v6 · HECHIZOS, INSTANTÁNEAS Y OBJETOS (según el catálogo Excel) ══════════════
// Cada efecto es una función async (pid = quien la juega, card = la carta). Devuelve 'queda' si la carta se
// queda sobre la mesa (Charry Blinders, Recaída); en otro caso la carta va al cementerio al terminar.

// Objetivo con turno de respuesta: devuelve [actor, objetivo] tras Escudo/Instinto o null si se anula
async function _objetivo(pid, card, tipo, opts) {
  if (!(opts.opciones || []).length) { G._sinEfecto = true; addLog(`${card.emoji || ''} ${card.name}: no hay a quién lanzársela ahora mismo`); return null; }
  const t = await ui.jugador(Object.assign({ kick: card.name, emoji: card.emoji || '🎯', cancelar: false }, opts));
  if (t === null || t === undefined) return null;
  const r = await reaccion({ actor: pid, objetivo: t, tipo, nombre: card.name });
  if (r === 'anulado') return null;
  if (r && r.rebote) return [t, pid];
  if (r && r.redirige !== undefined) return [pid, r.redirige];
  return [pid, t];
}
// efecto global con posible «Va a ser que no» de cualquier otro jugador
async function _global(pid, card, tipo) {
  for (const i of rivalesDe(pid)) { if (_cartasDe(i, 'cancel_play').length || _cartasDe(i, 'esquiva').length) { const r = await reaccion({ actor: pid, objetivo: i, tipo, nombre: card.name }); if (r === 'anulado') return false; } }
  return true;
}
const _manos = (lista) => lista.filter(i => G.players[i].hand.length);
const _conBanca = (lista, k) => lista.filter(i => G.players[i].banca[k]);

const EF = {
  // ─────────── HECHIZOS ───────────
  no_attack: async (pid, card) => {   // Pacto de Intereses
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Quién no podrá atacarte en sus 2 próximos turnos?', opciones: rivalesDe(pid) }); if (!o) return;
    (G._pactos = G._pactos || []).push({ prot: o[0], contra: o[1], turnos: 2 }); FX6.escudo(FX6.asiento(o[0]));
    addLog(`🤝 Pacto de intereses: ${pName(o[1])} no podrá atacar a ${pName(o[0])} en sus 2 próximos turnos`, 'hab');
  },
  return_creature: async (pid, card) => {   // Bomba de Humo (cualquier criatura en juego)
    const ops = conCriatura(G.players.map((_, i) => i)); if (!ops.length) { addLog('💨 Bomba de humo: no hay criaturas en juego'); return 'sinEfecto'; }
    const t = await ui.jugador({ kick: card.name, titulo: '¿Qué criatura vuelve a la mano de su jugador?', emoji: '💨', opciones: ops }); if (t === null) return;
    let tt = t; if (t !== pid) { const r = await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }); if (r === 'anulado') return; if (r && r.rebote) tt = G.players[pid].puesto ? pid : null; if (r && r.redirige !== undefined) tt = G.players[r.redirige].puesto ? r.redirige : null; }
    if (tt === null) return;
    FX6.humo(FX6.puesto(tt), 1.4); const c = retirarCriatura(tt, 'mano'); addLog(`💨 Bomba de humo: ${c.name} vuelve a la mano de ${pName(tt)}`, 'hab');
  },
  coin_power: async (pid, card) => {   // Vendemotos
    const c = G.players[pid].puesto; if (!c) { addLog('🏍️ Vendemotos: necesitas una criatura en juego'); return 'sinEfecto'; }
    const [r] = await tirarMonedas(1, 'Vendemotos', '🏍️', r => r[0] ? 'Cara: tu poder se duplica' : 'Cruz: tu poder se reduce a la mitad');
    const f = fzEf(pid), nuevo = r ? f * 2 : Math.floor(f / 2); sumarMod(c, nuevo - f, 'Vendemotos', r ? 'cara: ×2' : 'cruz: ÷2');
    (r ? FX6.monedas : FX6.humo)(r ? pid : FX6.puesto(pid)); addLog(`🏍️ Vendemotos: ${r ? 'cara' : 'cruz'} → ${f} pasa a ${nuevo}`, 'hab');
  },
  steal_cards: async (pid, card) => {   // Espero que vengáis: dos cartas al azar, sin mirarlas
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A quién le robas dos cartas?', opciones: _manos(rivalesDe(pid)) }); if (!o) return;
    const got = await robarAlAzar(o[1], o[0], 2); FX6.robo(o[1], o[0]); checkDiscard(o[0]); addLog(`🎒 Espero que vengáis: ${pName(o[0])} roba ${got.length} carta(s) al azar a ${pName(o[1])}`, 'hab');
  },
  swap_hands: async (pid, card) => {   // Amores que matan
    const me = G.players[pid]; if (me.hand.length < 1) { addLog('💘 Amores que matan: te tiene que quedar al menos 1 carta'); return 'sinEfecto'; }
    const max = Math.max(...rivalesDe(pid).map(i => G.players[i].hand.length));
    const ops = rivalesDe(pid).filter(i => G.players[i].hand.length === max);
    const t = ops.length > 1 ? await ui.jugador({ kick: card.name, titulo: 'Empate: ¿con quién cambias la mano?', emoji: '💘', opciones: ops }) : ops[0];
    if (t === null || t === undefined) return;
    if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') return;
    const a = me.hand; me.hand = G.players[t].hand; G.players[t].hand = a; FX6.intercambio(pid, t); checkDiscard(pid);
    addLog(`💘 Amores que matan: ${pName(pid)} y ${pName(t)} se cambian la mano`, 'hab');
  },
  copia_cementerio: async (pid, card) => {   // La búsqueda del Doble
    const c = G.players[pid].puesto; if (!c) { addLog('🪞 Necesitas una criatura en juego'); return 'sinEfecto'; }
    const cs = G.cementerio.filter(x => ['criatura', 'legendaria', 'jose'].includes(x.tipo_carta)); if (!cs.length) { addLog('🪞 No hay criaturas en el cementerio'); return 'sinEfecto'; }
    const ids = await ui.cartas({ kick: card.name, titulo: '¿A qué criatura del cementerio copias?', emoji: '🪞', cartas: cs, n: 1 }); if (!ids) return;
    const x = cs.find(k => k.uid === ids[0]);
    const que = x.hab ? await ui.opcion({ kick: card.name, titulo: `¿Copias los puntos o la habilidad de ${x.name}?`, emoji: '🪞', opciones: [{ label: `Sus puntos (${x.fuerza || 0})`, value: 'pts' }, { label: 'Su habilidad', value: 'hab' }] }) : 'pts';
    if (que === 'pts') { c._fijo = x.fuerza || 0; c._fijoDe = `La búsqueda del Doble · puntos de ${x.name}`; addLog(`🪞 ${c.name} copia los puntos de ${x.name}: ${x.fuerza || 0}`, 'hab'); }
    else { c._habCopiada = { ...x.hab }; c.hab = c.hab || { ...x.hab }; c.habUsada = false; c._habTurno = null; addLog(`🪞 ${c.name} copia la habilidad de ${x.name}`, 'hab'); }
    FX6.magia(FX6.puesto(pid), 0xbfe8ff);
  },
  steal_ferlaner: async (pid) => { const n = Math.min(2, G.ferlaner_bank ?? 2); G.players[pid].ferlaner += n; if (typeof G.ferlaner_bank === 'number') G.ferlaner_bank -= n; FX6.monedas(pid); FX6.fiesta(FX6.asiento(pid)); addLog(`🏅 Premios Club de Campo: ${pName(pid)} se lleva ${n} fichas Ferlaner`, 'ferlaner'); },
  board_wipe: async (pid, card) => {   // Día del juicio final: todo lo que está en juego o sobre la mesa
    if (!await _global(pid, card, 'hechizo')) return;
    FX6.apocalipsis();
    let n = 0;
    for (let i = 0; i < getN(); i++) {
      const p = G.players[i];
      if (p.puesto) { FX6.explosion(FX6.puesto(i), 0.8); limpiarAdjuntos(i); aCementerio(limpiarEstadoCriatura(p.puesto)); p.puesto = null; n++; }
      ['personaje', 'personaje2', 'lugar', 'elemento'].forEach(k => { if (p.banca[k]) { aCementerio(p.banca[k]); p.banca[k] = null; n++; } });
      if (p.malditos && p.malditos.length) { aCementerio(p.malditos); p.malditos = []; }
    }
    if (G.patata) { if (G.patata.card) aCementerio(G.patata.card); G.patata = null; }   // (v39: si iba equipada, ya se fue con los objetos)
    G.ferfeccion = null;
    addLog(`☄️ Día del juicio final: ${n} cartas de la mesa van al cementerio`, 'combate');
  },
  malas_influencias: async (pid, card) => {
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Quién tiene que conseguirte un cigarro?', opciones: rivalesDe(pid) }); if (!o) return;
    const v = await ui.reto({ titulo: 'Malas influencias', emoji: '🚬', texto: `${_who(o[1])} tiene que conseguir un cigarro para ${_who(o[0])}, y no puede pedirlo en esta mesa.`, opciones: [{ label: 'Lo ha conseguido', value: 1 }, { label: 'No lo ha conseguido', value: 0, cls: 'danger' }] });
    if (!v) { const q = Math.min(3, G.players[o[1]].tratos || 0); G.players[o[1]].tratos -= q; FX6.humo(FX6.asiento(o[1])); addLog(`🚬 Malas influencias: ${pName(o[1])} pierde ${q} ficha(s) de trato`, 'hab'); }
    else addLog(`🚬 ${pName(o[1])} consigue el cigarro`, 'hab');
  },
  chupitos_mult: async (pid) => {   // Juglandrews
    const c = G.players[pid].puesto; if (!c) { addLog('🥃 Juglandrews: necesitas una criatura en juego'); return 'sinEfecto'; }
    const n = await ui.numero({ kick: 'Juglandrews', titulo: '¿Cuántos chupitos te bebes?', emoji: '🥃', texto: 'Multiplicas por ese número los puntos de tu criatura.', min: 1, max: 5 });
    const f = fzEf(pid); sumarMod(c, f * n - f, 'Juglandrews', `${n} chupito${n > 1 ? 's' : ''}: ×${n}`); FX6.bebida(FX6.puesto(pid)); addLog(`🥃 Juglandrews: ${n} chupito(s) → ${f} × ${n} = ${f * n}`, 'combate');
  },
  descarta_todos_lugares: async (pid, card) => {   // Cambio de Aires: los rivales se deshacen de su Lugar
    if (!await _global(pid, card, 'hechizo')) return;
    let n = 0; rivalesDe(pid).forEach(i => { const b = G.players[i].banca; if (b.lugar) { aCementerio(b.lugar); b.lugar = null; n++; FX6.humo(FX6.asiento(i)); } });
    addLog(`🎶 Cambio de aires: ${n} Lugar(es) rival(es) al cementerio`, 'hab');
  },
  intercambia_carta_rival: async (pid, card) => {   // Día de Juego
    const k = await ui.opcion({ kick: card.name, titulo: '¿Qué tipo de carta intercambias?', emoji: '🎲', opciones: [{ label: 'Lugar', value: 'lugar' }, { label: 'Elemento', value: 'elemento' }, { label: 'Personaje', value: 'personaje' }] });
    const a = await ui.jugador({ kick: card.name, titulo: `¿De qué rival es el ${k}?`, emoji: '🎲', opciones: _conBanca(rivalesDe(pid), k), cancelar: true }); if (a === null) return 'sinEfecto';
    const b = await ui.jugador({ kick: card.name, titulo: '¿Con quién lo intercambias?', emoji: '🎲', opciones: G.players.map((_, i) => i).filter(i => i !== a), cancelar: true }); if (b === null) return 'sinEfecto';
    if (await reaccion({ actor: pid, objetivo: a, tipo: 'hechizo', nombre: card.name }) === 'anulado') return;
    const A = G.players[a].banca, B = G.players[b].banca; const t = A[k]; A[k] = B[k]; B[k] = t; FX6.intercambio(a, b);
    marcarDesvalijado(a, b, k); if (B[k] === null) marcarDesvalijado(b, a, k);
    addLog(`🎲 Día de juego: ${pName(a)} y ${pName(b)} intercambian su ${k}`, 'hab'); checkAfin(a); checkAfin(b);
  },
  limosna: async (pid, card) => {   // Limosna Charra (5 versiones, según el número de la carta)
    const n = card.n || 61;
    const o = await _objetivo(pid, card, 'hechizo', { titulo: n >= 67 ? '¿A quién le quitas una carta al azar?' : '¿Quién te da limosna?', opciones: _manos(rivalesDe(pid)) }); if (!o) return;
    const [yo, el] = o;
    if (n === 67 || n === 68) {
      const g = await robarAlAzar(el, yo, 1); FX6.robo(el, yo); addLog(`🪙 Limosna charra: ${pName(yo)} quita una carta al azar a ${pName(el)}`, 'hab');
      if (n === 68 && G.players[yo].hand.length) { await robarAlAzar(yo, el, 1); FX6.robo(yo, el); addLog(`🪙 …y ${pName(el)} le quita otra al azar a ${pName(yo)}`, 'hab'); checkDiscard(el); }
      checkDiscard(yo); return g;
    }
    const k = n === 63 ? 2 : 1;
    const ids = await ui.cartas({ kick: `Limosna charra · decide ${shortName(el)}`, titulo: `${shortName(el)}: elige ${k === 2 ? 'las dos cartas' : 'la carta'} que le das a ${shortName(yo)}`, emoji: '🪙', cartas: G.players[el].hand, n: k });
    (ids || []).forEach(u => { const c = sacarDeMano(el, u); if (c) G.players[yo].hand.push(c); });
    FX6.robo(el, yo); checkDiscard(yo); addLog(`🪙 Limosna charra: ${pName(el)} le da ${ids ? ids.length : 0} carta(s) a ${pName(yo)}`, 'hab');
  },
  draw3keep2: async (pid, card) => {   // La Penúltima: de la pila de bajas (cementerio)
    if (G.cementerio.length < 1) { addLog('🃏 La Penúltima: el cementerio está vacío'); return 'sinEfecto'; }
    G.cementerio = shuffle(G.cementerio); const k = Math.min(3, G.cementerio.length);
    G.limbo = G.cementerio.splice(-k, k); FX6.maldicion(FX6.cementerio());
    let devolver = null;
    if (G.limbo.length === 3) { const ids = await ui.cartas({ kick: 'La Penúltima', titulo: 'Elige la carta que devuelves a la pila de bajas', emoji: '🃏', texto: 'Las otras dos se quedan en tu mano.', cartas: G.limbo, n: 1 }); devolver = ids && ids[0]; }
    G.limbo.forEach(c => { if (c.uid === devolver) G.cementerio.push(c); else G.players[pid].hand.push(c); });
    G.limbo = []; checkDiscard(pid); addLog(`🃏 La Penúltima: ${pName(pid)} rescata ${k === 3 ? 2 : k} carta(s) del cementerio`, 'hab');
  },
  coin_turno: async (pid) => {   // Fuera de juego
    const [r] = await tirarMonedas(1, 'Fuera de juego', '🟡', r => r[0] ? 'Cara: el próximo jugador pierde 1 turno' : 'Cruz: pierde 2 turnos');
    const t = sigJugador(pid); G._skip_turns = G._skip_turns || {}; G._skip_turns[t] = (G._skip_turns[t] || 0) + (r ? 1 : 2);
    FX6.tiempo(FX6.asiento(t)); addLog(`🟡 Fuera de juego: ${pName(t)} pierde ${r ? 1 : 2} turno(s)`, 'hab');
  },
  charry_blinders: async (pid, card) => {
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Sobre qué criatura rival pones Los Charry Blinders?', opciones: conCriatura(rivalesDe(pid)) }); if (!o) return;
    const [yo, el] = o, p = G.players[el]; if (!p.puesto) return;
    p.puesto._charry = { de: yo }; (p.hechizosActivos = p.hechizosActivos || []).push(card); FX6.maldicion(FX6.puesto(el));
    addLog(`🎩 Los Charry Blinders: la criatura de ${pName(el)} queda inutilizada. Para librarse, 2 fichas Ferlaner para ${pName(yo)}`, 'hab'); return 'queda';
  },
  recaida: async (pid, card) => {
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Sobre qué criatura rival pones Recaída?', opciones: conCriatura(rivalesDe(pid)) }); if (!o) return;
    const p = G.players[o[1]]; if (!p.puesto) return;
    p.puesto._recaida = true; (p.hechizosActivos = p.hechizosActivos || []).push(card); FX6.fuego(FX6.puesto(o[1]));
    addLog(`🔥 Recaída: la criatura de ${pName(o[1])} ya no puede defenderse, solo atacar`, 'hab'); return 'queda';
  },
  teletrans: async (pid, card) => {   // Teletransportación
    const o = ordenMesa().filter(i => i !== pid);
    if (o.length < 2) return;
    const ops = o.map((a, k) => ({ label: `Entre ${esc(shortName(a))} y ${esc(shortName(o[(k + 1) % o.length]))}`, value: k }));
    const k = await ui.opcion({ kick: card.name, titulo: '¿Entre quién te sientas?', emoji: '✨', opciones: ops }); if (k === null) return;
    G.orden = o.slice(0, k + 1).concat([pid], o.slice(k + 1)); FX6.magia(FX6.asiento(pid), 0x7fd0ff);
    _rehacerMesa(); addLog(`✨ Teletransportación: ${pName(pid)} se sienta ahora entre ${pName(o[k])} y ${pName(o[(k + 1) % o.length])}`, 'hab');
  },
  padrino: async (pid, card) => {   // Instinto paternal
    const t = await ui.jugador({ kick: card.name, titulo: '¿Quién se hace cargo de ti durante una ronda?', emoji: '👨‍👦', opciones: rivalesDe(pid) }); if (t === null) return;
    if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') return;
    (G._padrinos = G._padrinos || []).push({ hijo: pid, padre: t, hasta: G.round + 1 }); FX6.corazones(FX6.asiento(t));
    addLog(`👨‍👦 Instinto paternal: ${pName(t)} se hace cargo de ${pName(pid)} durante una ronda`, 'hab');
  },
  scouts_robo: async (pid, card) => {   // Scouts
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Qué rival roba para ti?', opciones: rivalesDe(pid) }); if (!o) return;
    const scout = o[1], ops = _manos(G.players.map((_, i) => i).filter(i => i !== scout && i !== o[0]));
    const v = await ui.jugador({ kick: `Scouts · elige ${shortName(scout)}`, titulo: `${shortName(scout)}: ¿a quién le robas dos cartas?`, emoji: '⛺', opciones: ops }); if (v === null) return 'sinEfecto';
    const g = await robarAlAzar(v, o[0], 2); FX6.robo(v, o[0]); checkDiscard(o[0]); addLog(`⛺ Scouts: ${pName(scout)} roba ${g.length} carta(s) de ${pName(v)} para ${pName(o[0])}`, 'hab');
  },
  resurrect_5: async (pid) => {   // Domingo de Resurrección
    if (!G.cementerio.length) { addLog('✝️ El cementerio está vacío'); return 'sinEfecto'; }
    const last = G.cementerio.slice(-5);
    const ids = await ui.cartas({ kick: 'Domingo de Resurrección', titulo: 'Elige la carta que resucita', emoji: '✝️', cartas: last, n: 1 });
    const c = ids && G.cementerio.find(x => x.uid === ids[0]); if (!c) return;
    G.cementerio.splice(G.cementerio.indexOf(c), 1); G.players[pid].hand.push(c); checkDiscard(pid);
    FX6.sagrado(FX6.cementerio()); addLog(`✝️ ${pName(pid)} resucita ${c.name}`, 'hab');
  },
  neuro: async (pid) => {   // Neurodivergencia: en tu turno, si te han desvalijado desde tu último turno
    const d = (G._desvalijos || []).filter(x => x.victima === pid && x.ronda >= G.round - 1);
    if (!d.length) { addLog('🌈 Neurodivergencia: nadie te ha quitado un Lugar, Personaje o Elemento desde tu último turno'); return 'sinEfecto'; }
    const x = d[d.length - 1], b = G.players[x.ladron].banca;
    const ks = ['personaje', 'lugar', 'elemento'].filter(k => b[k]); if (!ks.length) return;
    const k = ks.length > 1 ? await ui.opcion({ kick: 'Neurodivergencia', titulo: `¿Qué le quitas a ${shortName(x.ladron)}?`, emoji: '🌈', opciones: ks.map(k => ({ label: `${k}: ${b[k].name}`, value: k })) }) : ks[0];
    G.players[pid].hand.push(b[k]); b[k] = null; G._desvalijos = G._desvalijos.filter(y => y !== x); checkDiscard(pid);
    FX6.robo(x.ladron, pid); addLog(`🌈 Neurodivergencia: ${pName(pid)} se lleva el ${k} de ${pName(x.ladron)}`, 'hab');
  },
  reorder_deck: async (pid) => {   // El prestidigitador
    const n = Math.min(5, G.deck.length); if (!n) return;
    const top = G.deck.slice(-n).reverse(), orden = [];
    while (orden.length < n) {
      const rest = top.filter(c => !orden.includes(c));
      const ids = await ui.cartas({ kick: `El prestidigitador · ${orden.length + 1}.ª carta`, titulo: orden.length ? '¿Cuál va después?' : '¿Qué carta quieres arriba del todo?', emoji: '🎩', cartas: rest, n: 1 });
      orden.push(rest.find(c => c.uid === ids[0]));
    }
    G.deck.splice(-n, n, ...orden.slice().reverse());
    const bm = await ui.siNo({ kick: 'El prestidigitador', titulo: '¿Barajas después el mazo entero?', emoji: '🎩', texto: 'Si barajas, el orden que acabas de elegir se pierde.' });
    if (bm) G.deck = shuffle(G.deck);
    const bc = await ui.siNo({ kick: 'El prestidigitador', titulo: '¿Barajas también el cementerio?', emoji: '🎩' });
    if (bc) G.cementerio = shuffle(G.cementerio);
    FX6.magia(FX6.mazo(), 0xd4b0ff); addLog(`🎩 El prestidigitador ordena las 5 primeras cartas${bm ? ' y baraja el mazo' : ''}${bc ? ' y el cementerio' : ''}`, 'hab');
  },
  llamas_pecado: async (pid, card) => {
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A quién le extiendes Las llamas del pecado?', opciones: rivalesDe(pid) }); if (!o) return;
    G.players[o[1]]._llamas = 'pendiente'; FX6.fuego(FX6.asiento(o[1]));
    addLog(`🔥 Las llamas del pecado: ${pName(o[1])} no podrá robar ni usar hechizos en su próximo turno`, 'hab');
  },
  pierde_turno: async (pid, card) => {
    if (card.id === 'h_iman') return EF.iman(pid, card);
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Quién necesita un par de sesiones?', opciones: rivalesDe(pid) }); if (!o) return;
    G._skip_turns = G._skip_turns || {}; G._skip_turns[o[1]] = (G._skip_turns[o[1]] || 0) + 1; FX6.tiempo(FX6.asiento(o[1]));
    addLog(`🛋️ Ve al psicólogo: ${pName(o[1])} pierde su próximo turno`, 'hab');
  },
  iman: async (pid, card) => {   // ¡Y no te olvides del imán!
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A quién mandas de vacaciones sorpresa?', opciones: rivalesDe(pid) }); if (!o) return;
    const [pais, capital] = PAISES[Math.floor(gRnd() * PAISES.length)];
    G.players[o[1]]._vacaciones = { pais, capital }; FX6.magia(FX6.asiento(o[1]), 0x7fd0ff);
    addLog(`🧲 ${pName(o[1])} se va de vacaciones a ${pais}. Para volver tendrá que decir la capital`, 'hab');
  },
  bloquea_habs: async (pid, card) => {   // El Opio del pueblo
    if (!await _global(pid, card, 'hechizo')) return;
    G.opio = { pid, activo: true }; FX6.humo(v3(0, TABLE_TOP, 0), 2);
    addLog(`📱 El Opio del pueblo: nadie puede usar habilidades hasta que vuelva el turno de ${pName(pid)}`, 'hab');
  },
  a_sus_ordenes: async (pid, card) => {   // ¡A sus órdenes!
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A quién le pides una carta?', opciones: _manos(rivalesDe(pid)) }); if (!o) return;
    G.players[o[1]].hand = shuffle(G.players[o[1]].hand); await robarAlAzar(o[1], o[0], 1); FX6.robo(o[1], o[0]); checkDiscard(o[0]);
    addLog(`🫡 ¡A sus órdenes!: ${pName(o[1])} baraja su mano y le da una carta a ${pName(o[0])}`, 'hab');
  },
  descarta_objeto: async (pid, card) => {   // Paco con las rebajas
    const ops = G.players.map((_, i) => i).filter(i => (G.players[i].objetos || []).length); if (!ops.length) { addLog('🛍️ No hay objetos en juego'); return 'sinEfecto'; }
    const t = await ui.jugador({ kick: card.name, titulo: '¿De quién es el objeto?', emoji: '🛍️', opciones: ops }); if (t === null) return;
    if (t !== pid && await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') return;
    const objs = G.players[t].objetos; const ids = objs.length > 1 ? await ui.cartas({ kick: card.name, titulo: '¿Qué objeto descartas?', emoji: '🛍️', cartas: objs, n: 1 }) : [objs[0].uid];
    const o = objs.find(x => x.uid === ids[0]); objs.splice(objs.indexOf(o), 1); quitarEfectoObjeto(t, o); aCementerio(o);
    FX6.humo(FX6.puesto(t)); addLog(`🛍️ Paco con las rebajas: ${o.name} de ${pName(t)} al cementerio`, 'hab');
  },
  return_creature_liada: async (pid, card) => {   // Liada: desbarata el próximo ataque de un rival
    const t = await ui.jugador({ kick: card.name, titulo: '¿El ataque de quién desbaratas?', emoji: '🌀', texto: 'Su próximo ataque no llegará a nada.', opciones: rivalesDe(pid) }); if (t === null) return;
    (G._liadas = G._liadas || []).push({ de: pid, contra: t }); FX6.humo(FX6.asiento(t)); addLog(`🌀 Liada: ${pName(pid)} ya tiene preparado cómo desbaratar el próximo ataque de ${pName(t)}`, 'hab');
  },
  fusion: async (pid) => {   // ¡FUUUU-SIIIIONNN!
    const p = G.players[pid]; if (!p.puesto) { addLog('🌟 Necesitas una criatura en juego'); return 'sinEfecto'; }
    const cs = p.hand.filter(c => ['criatura', 'legendaria'].includes(c.tipo_carta)); if (!cs.length) { addLog('🌟 No tienes criaturas en la mano'); return 'sinEfecto'; }
    const ids = await ui.cartas({ kick: '¡FUUUU-SIIIIONNN!', titulo: '¿Qué criatura se une a la tuya?', emoji: '🌟', cartas: cs, n: 1 }); if (!ids) return;
    const c = sacarDeMano(pid, ids[0]); (p.fusion = p.fusion || []).push(c); sumarMod(p.puesto, c.fuerza || 0, '¡FUUUU-SIIIIONNN!', `fusionada con ${c.name}`);
    FX6.magia(FX6.puesto(pid), 0xffd25a); FX6.impacto(FX6.puesto(pid)); addLog(`🌟 Fusión: ${p.puesto.name} + ${c.name} → ${fzEf(pid)}`, 'combate');
  },
  necroporra: async (pid, card) => {
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Sobre quién apuestas?', emoji: '💀', texto: 'Si pierde una criatura en esta ronda, le robas una ficha Ferlaner.', opciones: rivalesDe(pid) }); if (!o) return;
    (G._necro = G._necro || []).push({ de: o[0], sobre: o[1], ronda: G.round }); FX6.maldicion(FX6.asiento(o[1]));
    addLog(`💀 La Necroporra: ${pName(o[0])} apuesta por la caída de ${pName(o[1])} esta ronda`, 'hab');
  },
  bimbas: async (pid, card) => {   // Bimbas y Lolas
    const chicas = await ui.numero({ kick: card.name, titulo: '¿Cuántas chicas están jugando esta partida?', emoji: '👯', min: 0, max: getN() });
    const pares = Math.floor(chicas / 2); if (!pares) { addLog('👯 Bimbas y Lolas: no hay ningún par'); return 'sinEfecto'; }
    const usados = new Set(); let n = 0;
    for (let k = 0; k < pares; k++) {
      const ops = _manos(rivalesDe(pid)).filter(i => !usados.has(i)); if (!ops.length) break;
      const t = await ui.jugador({ kick: `${card.name} · ${k + 1} de ${pares}`, titulo: '¿A qué rival le robas una carta al azar?', emoji: '👯', texto: 'No puedes robar dos veces al mismo jugador.', opciones: ops }); if (t === null) break;
      usados.add(t); if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') continue;
      await robarAlAzar(t, pid, 1); FX6.robo(t, pid); n++;
    }
    checkDiscard(pid); addLog(`👯 Bimbas y Lolas: ${pares} par(es), ${pName(pid)} roba ${n} carta(s)`, 'hab');
  },
  roba_trato_quita_per: async (pid, card) => {   // Los 5 Fantasmikos
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A qué rival le robas una ficha de trato?', opciones: rivalesDe(pid) }); if (!o) return;
    const [yo, el] = o, p = G.players[el];
    if (p.tratos > 0) { p.tratos--; G.players[yo].tratos++; }
    if (p.banca.personaje) { aCementerio(p.banca.personaje); addLog(`👻 …y su Personaje ${p.banca.personaje.name} va a la pila de descartes`, 'hab'); p.banca.personaje = null; marcarDesvalijado(el, yo, 'personaje'); }
    FX6.maldicion(FX6.asiento(el)); addLog(`👻 Los 5 Fantasmikos: ${pName(yo)} roba una ficha de trato a ${pName(el)}`, 'hab');
  },
  dos_personajes: async (pid) => { G.players[pid]._doble_personaje = true; FX6.agua(FX6.asiento(pid)); addLog(`💧 Lunes de Aguas: ${pName(pid)} puede tener dos Personajes activos a la vez`, 'hab'); },
  tregua_ronda: async (pid, card) => { if (!await _global(pid, card, 'hechizo')) return; (G._treguas = G._treguas || []).push({ desde: G.round + 1, hasta: G.round + 1 }); FX6.fiesta(v3(0, TABLE_TOP, 0)); addLog('🎉 Siempre hay algo que celebrar: tregua general la próxima ronda', 'phase'); },
  informe_vida: async (pid) => { (G._informes = G._informes || []).push({ pid }); FX6.magia(FX6.puesto(pid), 0xd6d2cc); addLog(`💼 Informe de vida laboral: se aplicará en el próximo combate de ${pName(pid)}`, 'hab'); },
  descarta2_o_no_entra: async (pid) => {   // Porteros de Discoteca
    const cs = G.players[pid].hand.filter(c => c.tipo_carta !== 'corrupta'); if (!cs.length) return;
    const ids = await ui.cartas({ kick: 'Porteros de discoteca', titulo: 'Deshazte de dos cartas, a ver si así cuela', emoji: '🕴️', cartas: cs, n: 2 });
    (ids || []).forEach(u => { const c = sacarDeMano(pid, u); if (c) { aCementerio(c); contarDescarte(pid); } }); addLog(`🕴️ Porteros de discoteca: ${pName(pid)} se deshace de ${ids ? ids.length : 0} carta(s)`, 'hab');
  },
  pesca_canaria: async (pid, card) => {
    const me = G.players[pid]; const els = me.hand.filter(c => c.tipo_carta === 'elemento').concat(me.banca.elemento ? [me.banca.elemento] : []);
    if (!els.length) { addLog('🎣 Pesca canaria: no tienes ninguna carta de Elemento'); return 'sinEfecto'; }
    const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿A quién le entregas un Elemento?', opciones: rivalesDe(pid) }); if (!o) return;
    const ids = els.length > 1 ? await ui.cartas({ kick: card.name, titulo: '¿Qué Elemento entregas?', emoji: '🎣', cartas: els, n: 1 }) : [els[0].uid];
    const e = els.find(c => c.uid === ids[0]); if (me.banca.elemento === e) me.banca.elemento = null; else sacarDeMano(pid, e.uid);
    G.players[o[1]].hand.push(e); if (G.players[o[1]].ferlaner > 0) { G.players[o[1]].ferlaner--; me.ferlaner++; }
    FX6.agua(FX6.asiento(o[1])); FX6.monedas(pid); checkDiscard(o[1]); addLog(`🎣 Pesca canaria: ${pName(pid)} entrega ${e.name} a ${pName(o[1])} y le quita una ficha Ferlaner`, 'hab');
  },
  roba_rojas_terraza: async (pid) => {   // De aquí no nos mueven
    const si = await ui.siNo({ kick: 'De aquí no nos mueven', titulo: '¿Estáis jugando en una terraza?', emoji: '⛱️' });
    if (!si) { addLog('⛱️ De aquí no nos mueven: no estáis en una terraza'); return 'sinEfecto'; }
    let n = 0; for (let k = 0; k < 2; k++) { const rs = G.deck.map((c, i) => c.red ? i : -1).filter(i => i >= 0); if (!rs.length) break; const c = G.deck.splice(rs[Math.floor(gRnd() * rs.length)], 1)[0]; G.players[pid].hand.push(c); n++; }
    FX6.fiesta(FX6.asiento(pid), [0xb0302a, 0xffd25a]); checkDiscard(pid); addLog(`⛱️ De aquí no nos mueven: ${pName(pid)} roba ${n} carta(s) roja(s) al azar`, 'hab');
  },
  sancion_objetos: async (pid, card) => {   // Caseteo rural
    if (!await _global(pid, card, 'hechizo')) return;
    const t = await ui.jugador({ kick: 'Caseteo rural · votan los demás', titulo: '¿A quién sancionáis?', emoji: '🇺🇳', texto: 'No podrá usar objetos durante esta fase.', opciones: rivalesDe(pid) }); if (t === null) return;
    G._sancion = { pid: t, fase: G.phase }; FX6.maldicion(FX6.asiento(t)); addLog(`🇺🇳 Caseteo rural: ${pName(t)} no puede usar objetos en esta fase`, 'hab');
  },
  cambia_sentido: async (pid) => { G._catapulta = pid; FX6.tiempo(v3(0, TABLE_TOP, 0)); addLog(`🏹 La Catapulta Infernal: al terminar el turno de ${pName(pid)} cambia el sentido de juego`, 'phase'); },
  descarta_lugares: async (pid, card) => {   // Fiestas de pueblo
    if (!await _global(pid, card, 'hechizo')) return;
    let n = 0; G.players.forEach((p, i) => { if (p.banca.lugar) { G.deck.push(p.banca.lugar); p.banca.lugar = null; n++; FX6.fiesta(FX6.asiento(i)); } }); G.deck = shuffle(G.deck);
    addLog(`🎡 Fiestas de pueblo: ${n} Lugar(es) mezclados en la baraja`, 'hab');
  },
  draw3_tregua: async (pid) => {   // Fiestas de Salamanca
    robarDelMazo(pid, 3); G._sinLimite = turnoKey(); G.discardMode = false; FX6.fiesta(FX6.asiento(pid));
    addLog(`🎉 Fiestas de Salamanca: ${pName(pid)} roba 3 cartas y este turno puede tener más en la mano`, 'hab');
  },
  hab_infinita: async (pid, card) => {   // Irresponsabilidad responsable
    const ops = conCriatura(G.players.map((_, i) => i)); if (!ops.length) return 'sinEfecto';
    const t = await ui.jugador({ kick: card.name, titulo: '¿Qué criatura usará su habilidad sin límites?', emoji: '♾️', opciones: ops }); if (t === null) return;
    const c = G.players[t].puesto; c._hab_infinita = true; c.habUsada = false; FX6.magia(FX6.puesto(t), 0xffd25a); addLog(`♾️ Irresponsabilidad responsable: ${c.name} puede usar su habilidad sin límites hasta caer`, 'hab');
  },
  // ─────────── INSTANTÁNEAS ───────────
  covid: async (pid, card) => {
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿A quién le haces el test?', opciones: rivalesDe(pid) }); if (!o) return;
    for (const [quien, tit] of [[o[1], `Test de ${shortName(o[1])}`], [o[0], `Ahora te toca a ti, ${shortName(o[0])}`]]) {
      const r = await tirarEspecial(tit, '🦠', r => r ? '«+»: positivo, descarta toda la mano' : '«−»: negativo, se libra');
      if (r) { const n = G.players[quien].hand.length; aCementerio(G.players[quien].hand.splice(0)); FX6.virus(FX6.asiento(quien)); addLog(`🦠 COVID: ${pName(quien)} da positivo y descarta ${n} carta(s)`, 'instant'); }
      else addLog(`🦠 COVID: ${pName(quien)} da negativo`, 'instant');
    }
  },
  spy_swap: async (pid, card) => {   // Convenio de Plutón
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿La mano de quién miras?', opciones: _manos(rivalesDe(pid)) }); if (!o) return;
    const [yo, el] = o, veces = tienePersonaje(yo, 'Alex', 'Laura') ? 2 : 1;
    for (let k = 0; k < veces; k++) {
      if (!G.players[el].hand.length || !G.players[yo].hand.length) break;
      const a = await ui.cartas({ kick: `Convenio de Plutón ${veces > 1 ? `· ${k + 1} de ${veces}` : ''}`, titulo: `¿Qué carta de ${shortName(el)} te llevas?`, emoji: '🔭', cartas: G.players[el].hand, n: 1 });
      const b = await ui.cartas({ kick: 'Convenio de Plutón', titulo: '¿Qué carta tuya le das a cambio?', emoji: '🔭', cartas: G.players[yo].hand, n: 1 });
      const ca = sacarDeMano(el, a[0]), cb = sacarDeMano(yo, b[0]); G.players[yo].hand.push(ca); G.players[el].hand.push(cb); FX6.intercambio(yo, el);
    }
    addLog(`🔭 Convenio de Plutón: ${pName(yo)} cambia ${veces} carta(s) con ${pName(el)}`, 'instant');
  },
  roba_personaje: async (pid, card) => {   // Better than yours
    const veces = tienePersonaje(pid, 'Fer') ? 2 : 1;
    for (let k = 0; k < veces; k++) {
      const ops = _conBanca(rivalesDe(pid), 'personaje'); if (!ops.length) break;
      const o = await _objetivo(pid, card, 'instantanea', { titulo: veces > 1 ? `¿A quién le robas el Personaje? (${k + 1} de ${veces})` : '¿A quién le robas el Personaje?', opciones: ops }); if (!o) continue;
      const b = G.players[o[1]].banca; if (!b.personaje) continue;
      G.players[o[0]].hand.push(b.personaje); addLog(`💅 Better than yours: ${pName(o[0])} se lleva ${b.personaje.name} de ${pName(o[1])}`, 'instant'); b.personaje = null; marcarDesvalijado(o[1], o[0], 'personaje'); FX6.robo(o[1], o[0]); checkDiscard(o[0]);
    }
  },
  swap_personajes: async (pid, card) => {   // Identidad múltiple
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Con quién cambias tu Personaje activo?', opciones: rivalesDe(pid) }); if (!o) return;
    const A = G.players[o[0]].banca, B = G.players[o[1]].banca; const t = A.personaje; A.personaje = B.personaje; B.personaje = t;
    FX6.intercambio(o[0], o[1]); marcarDesvalijado(o[1], o[0], 'personaje'); addLog(`🎭 Identidad múltiple: ${pName(o[0])} y ${pName(o[1])} se cambian el Personaje`, 'instant'); checkAfin(o[0]); checkAfin(o[1]);
  },
  roba_mano_azar: async (pid, card) => {   // Pásate una, ¿no?
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿A quién le robas una carta al azar?', opciones: _manos(rivalesDe(pid)) }); if (!o) return;
    await robarAlAzar(o[1], o[0], 1); FX6.robo(o[1], o[0]); checkDiscard(o[0]); addLog(`🤝 Pásate una: ${pName(o[0])} roba una carta al azar a ${pName(o[1])}`, 'instant');
  },
  capture_normal: async (pid, card) => _captura(pid, card, (d, f) => d > f, false),
  capture_all: async (pid, card) => _captura(pid, card, (d, f) => d >= f, true),
  capture_ferlaner: async (pid, card) => _captura(pid, card, () => true, true),
  concurso_dibujo: async (pid) => {   // Obra de arte
    await ui.reto({ titulo: 'Todos a dibujar', emoji: '🎨', segundos: 60, texto: 'Sacad una hoja: cada uno dibuja al que tiene a su derecha. Cuando acabéis, votad el más guapo.', opciones: [{ label: 'Ya hemos votado', value: 1 }] });
    const w = await ui.jugador({ kick: 'Obra de arte', titulo: '¿Quién ha hecho el dibujo más guapo?', emoji: '🖼️', opciones: G.players.map((_, i) => i) }); if (w === null) return;
    const roja = G.deck.map((c, i) => c.red ? i : -1).filter(i => i >= 0), azul = G.deck.map((c, i) => !c.red && c.tipo_carta !== 'fase' && c.tipo_carta !== 'fin_partida' ? i : -1).filter(i => i >= 0);
    const coge = (lista, k) => { const got = []; for (let j = 0; j < k && lista.length; j++) got.push(lista.splice(Math.floor(gRnd() * lista.length), 1)[0]); return got; };
    const idx = coge(roja, 2).concat(coge(azul, 1)).sort((a, b) => b - a); idx.forEach(i => G.players[w].hand.push(G.deck.splice(i, 1)[0]));
    FX6.fiesta(FX6.asiento(w)); checkDiscard(w); addLog(`🎨 Obra de arte: gana ${pName(w)} y roba ${idx.length} carta(s)`, 'instant');
  },
  swap_lugares: async (pid, card) => {   // Chaquetero
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Con quién cambias tu Lugar activo?', opciones: rivalesDe(pid) }); if (!o) return;
    const A = G.players[o[0]].banca, B = G.players[o[1]].banca; const t = A.lugar; A.lugar = B.lugar; B.lugar = t;
    FX6.intercambio(o[0], o[1]); marcarDesvalijado(o[1], o[0], 'lugar'); addLog(`🧥 Chaquetero: ${pName(o[0])} y ${pName(o[1])} se cambian el Lugar`, 'instant'); checkAfin(o[0]); checkAfin(o[1]);
  },
  humor_negro: async (pid) => {
    const ops = _conBanca(rivalesDe(pid), 'elemento');
    const v = await ui.reto({ titulo: 'Humor negro', emoji: '🖤', texto: `${_who(pid)} suelta una de sus sobradas. ¿Se ha reído alguien?`, opciones: ops.map(i => ({ label: `Se ha reído ${esc(shortName(i))}`, value: i })).concat([{ label: 'Nadie', value: -1, cls: '' }]) });
    if (v < 0) { addLog('🖤 Humor negro: nadie se ríe', 'instant'); return 'sinEfecto'; }
    if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: 'Humor negro' }) === 'anulado') return;
    const b = G.players[v].banca; G.players[pid].hand.push(b.elemento); addLog(`🖤 Humor negro: ${pName(v)} se ríe y ${pName(pid)} se queda su Elemento ${b.elemento.name}`, 'instant'); b.elemento = null; marcarDesvalijado(v, pid, 'elemento'); FX6.robo(v, pid); checkDiscard(pid);
  },
  apuesta_ferlaner: async (pid, card) => {   // Lunes de imprenta
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Contra quién te juegas una ficha Ferlaner?', opciones: rivalesDe(pid) }); if (!o) return;
    let apuesta = 1;
    while (true) {
      const v = await ui.reto({ titulo: `Reto estúpido · ${apuesta} ficha${apuesta > 1 ? 's' : ''}`, emoji: '🖨️', texto: `El jugador de más edad elige el reto para ${_who(o[0])} y ${_who(o[1])}.`, opciones: [{ label: `Gana ${esc(shortName(o[0]))}`, value: o[0] }, { label: `Gana ${esc(shortName(o[1]))}`, value: o[1] }] });
      const pierde = v === o[0] ? o[1] : o[0], q = Math.min(apuesta, G.players[pierde].ferlaner);
      G.players[pierde].ferlaner -= q; G.players[v].ferlaner += q; FX6.monedas(v); addLog(`🖨️ Lunes de imprenta: ${pName(v)} gana ${q} ficha(s) Ferlaner`, 'instant');
      if (apuesta >= 4 || !G.players[pierde].ferlaner) break;
      const otra = await ui.siNo({ kick: 'Lunes de imprenta', titulo: `${shortName(pierde)}: ¿doble o nada?`, emoji: '🖨️', si: 'Doble o nada', no: 'Me planto' }); if (!otra) break; apuesta *= 2;
    }
  },
  pierde_dos_turnos: async (pid, card) => {   // Tu Ex
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿A quién se le aparece su ex?', opciones: rivalesDe(pid) }); if (!o) return;
    G._skip_turns = G._skip_turns || {}; G._skip_turns[o[1]] = (G._skip_turns[o[1]] || 0) + 2; FX6.corazones(FX6.asiento(o[1]), 0x6a2a4a);
    addLog(`💔 Tu Ex: ${pName(o[1])} pierde dos turnos en una larga conversación`, 'instant');
  },
  clausulazo: async (pid, card) => {
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿A qué rival le haces el clausulazo?', opciones: rivalesDe(pid).filter(i => G.players[i].hand.length || G.players[i].puesto || Object.values(G.players[i].banca).some(Boolean)) }); if (!o) return;
    const [yo, el] = o, p = G.players[el];
    const ops = p.hand.map(c => ({ c, z: 'mano' })).concat(p.puesto ? [{ c: p.puesto, z: 'puesto' }] : [], ['personaje', 'personaje2', 'lugar', 'elemento'].filter(k => p.banca[k]).map(k => ({ c: p.banca[k], z: k })), (p.objetos || []).map(c => ({ c, z: 'objeto' })));
    if (!ops.length) return 'sinEfecto';
    const ids = await ui.cartas({ kick: 'Clausulazo', titulo: `¿Qué carta de ${shortName(el)} te quedas?`, emoji: '💸', texto: 'Le pagas una ficha Ferlaner a cambio.', cartas: ops.map(x => x.c), n: 1 });
    const x = ops.find(k => k.c.uid === ids[0]);
    if (x.z === 'mano') sacarDeMano(el, x.c.uid);
    else if (x.z === 'puesto') { limpiarAdjuntos(el); p.puesto = null; limpiarEstadoCriatura(x.c); }
    else if (x.z === 'objeto') { p.objetos.splice(p.objetos.indexOf(x.c), 1); quitarEfectoObjeto(el, x.c); }
    else { p.banca[x.z] = null; marcarDesvalijado(el, yo, x.z); }
    G.players[yo].hand.push(x.c); if (G.players[yo].ferlaner > 0) { G.players[yo].ferlaner--; p.ferlaner++; }
    FX6.robo(el, yo); checkDiscard(yo); addLog(`💸 Clausulazo: ${pName(yo)} se queda ${x.c.name} de ${pName(el)} y le paga una ficha`, 'instant');
  },
  taco_roba: async (pid) => {   // Malhablado/a
    const v = await ui.jugador({ kick: 'Malhablado/a', titulo: '¿Quién ha soltado el taco?', emoji: '🤬', opciones: _manos(rivalesDe(pid)) }); if (v === null) return 'sinEfecto';
    if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: 'Malhablado/a' }) === 'anulado') return;
    await robarAlAzar(v, pid, 1); FX6.robo(v, pid); checkDiscard(pid); addLog(`🤬 Malhablado/a: ${pName(pid)} le roba una carta a ${pName(v)} por soltar un taco`, 'instant');
  },
  alcoholemia: async (pid, card) => {   // Control de alcoholemia
    const ops = _conBanca(rivalesDe(pid), 'personaje'); if (ops.length < 2) { addLog('🚓 Control de alcoholemia: hacen falta dos rivales con Personaje'); return 'sinEfecto'; }
    const a = await ui.jugador({ kick: card.name, titulo: 'Primer rival al control', emoji: '🚓', opciones: ops }); const b = await ui.jugador({ kick: card.name, titulo: 'Segundo rival al control', emoji: '🚓', opciones: ops.filter(i => i !== a) });
    let v = await ui.reto({ titulo: 'Sople aquí', emoji: '🚓', texto: `${_who(a)} y ${_who(b)} se hacen el test. Si está muy claro, no hace falta ni comprobarlo.`, opciones: [{ label: `Da más ${esc(shortName(a))}`, value: a }, { label: `Da más ${esc(shortName(b))}`, value: b }, { label: 'Sin alcoholímetro: decidid con el dado', value: -1, cls: '' }] });
    if (v === -1) { const r = await tirarDados(2, 'Control de alcoholemia', '🚓', r => r[0] === r[1] ? 'Empate: nadie da positivo' : `Da más ${shortName(r[0] > r[1] ? a : b)}`); if (r[0] === r[1]) return; v = r[0] > r[1] ? a : b; }
    if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: card.name }) === 'anulado') return;
    const bb = G.players[v].banca; G.players[pid].hand.push(bb.personaje); addLog(`🚓 Alcoholemia: ${pName(v)} da positivo y entrega su Personaje a ${pName(pid)}`, 'instant'); bb.personaje = null; marcarDesvalijado(v, pid, 'personaje'); FX6.robo(v, pid); checkDiscard(pid);
  },
  intercambio_total: async (pid, card) => {   // Jugar al intercambio
    const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Con quién te cambias el sitio?', opciones: rivalesDe(pid) }); if (!o) return;
    const [x, y] = o, A = G.players[x], B = G.players[y];
    [A.puesto, B.puesto] = [B.puesto, A.puesto]; [A.objetos, B.objetos] = [B.objetos || [], A.objetos || []]; [A.fusion, B.fusion] = [B.fusion || [], A.fusion || []]; [A.hechizosActivos, B.hechizosActivos] = [B.hechizosActivos || [], A.hechizosActivos || []];
    [A.banca, B.banca] = [B.banca, A.banca];
    const ord = ordenMesa(), ix = ord.indexOf(x), iy = ord.indexOf(y); ord[ix] = y; ord[iy] = x; _rehacerMesa();
    FX6.intercambio(x, y); addLog(`🔄 Jugar al intercambio: ${pName(x)} y ${pName(y)} se cambian el sitio y todo lo que tienen en juego`, 'instant');
  },
  inspeccion: async (pid) => {
    const ops = G.players.map((_, i) => i).filter(i => i !== pid && G.players[i].hand.length > handLimit(i));
    if (!ops.length) { addLog('📋 Inspección sorpresa: nadie supera el máximo de cartas', 'instant'); return 'sinEfecto'; }
    const t = await ui.jugador({ kick: 'Inspección sorpresa', titulo: '¿A quién sancionas?', emoji: '📋', opciones: ops }); if (t === null) return;
    const exc = G.players[t].hand.length - handLimit(t);
    const ids = await ui.cartas({ kick: `Inspección · descarta ${shortName(t)}`, titulo: `${shortName(t)}: descarta ${exc} carta(s) sobrante(s)`, emoji: '📋', cartas: G.players[t].hand.filter(c => c.tipo_carta !== 'corrupta'), n: exc });
    (ids || []).forEach(u => aCementerio(sacarDeMano(t, u))); FX6.maldicion(FX6.asiento(t)); addLog(`📋 Inspección sorpresa: ${pName(t)} descarta ${exc} carta(s)`, 'instant');
  },
  tuna: async (pid) => {   // La Tuna
    const caen = [];
    for (let i = 0; i < getN(); i++) { const r = await tirarEspecial(`La Tuna · ${shortName(i)}`, '🪕', r => r ? '«+»: se libra' : '«−»: se queda con la Tuna 1 turno'); if (!r) { G._skip_turns = G._skip_turns || {}; G._skip_turns[i] = (G._skip_turns[i] || 0) + 1; caen.push(i); FX6.musica(FX6.asiento(i)); } }
    addLog(`🪕 La Tuna: ${caen.length ? caen.map(pName).join(', ') + ' pierden 1 turno' : 'nadie se queda'}`, 'instant');
  },
  banish: async (pid) => {   // Apareció Tinín: fuera del juego
    const ops = [];
    G.players.forEach((p, i) => { if (p.puesto) ops.push({ c: p.puesto, i, z: 'puesto' }); ['personaje', 'personaje2', 'lugar', 'elemento'].forEach(k => p.banca[k] && ops.push({ c: p.banca[k], i, z: k })); (p.objetos || []).forEach(o => ops.push({ c: o, i, z: 'objeto' })); });
    if (!ops.length) return 'sinEfecto';
    const ids = await ui.cartas({ kick: 'Apareció Tinín', titulo: '¿Qué carta eliminas del juego para siempre?', emoji: '🦸', cartas: ops.map(x => x.c), n: 1 });
    const x = ops.find(k => k.c.uid === ids[0]);
    if (x.i !== pid && await reaccion({ actor: pid, objetivo: x.i, tipo: 'instantanea', nombre: 'Apareció Tinín' }) === 'anulado') return;
    const p = G.players[x.i];
    if (x.z === 'puesto') { FX6.explosion(FX6.puesto(x.i), 0.6); limpiarAdjuntos(x.i); p.puesto = null; }
    else if (x.z === 'objeto') { p.objetos.splice(p.objetos.indexOf(x.c), 1); quitarEfectoObjeto(x.i, x.c); }
    else p.banca[x.z] = null;
    (G.exilio = G.exilio || []).push(x.c); addLog(`🦸 Apareció Tinín: ${x.c.name} queda fuera del juego`, 'instant');
  },
};
EF.iman = EF.iman;
const _EF_POR_ID = { h_liada: 'return_creature_liada', h_iman: 'iman', h_humor_negro: 'a_sus_ordenes' };
const PAISES = [['Mongolia', 'Ulán Bator'], ['Australia', 'Canberra'], ['Canadá', 'Ottawa'], ['Kazajistán', 'Astaná'], ['Nueva Zelanda', 'Wellington'], ['Marruecos', 'Rabat'], ['Turquía', 'Ankara'], ['Brasil', 'Brasilia'], ['Suiza', 'Berna'], ['Bolivia', 'Sucre'], ['Islandia', 'Reikiavik'], ['Vietnam', 'Hanói'], ['Eslovenia', 'Liubliana'], ['Tanzania', 'Dodoma'], ['Birmania', 'Naipyidó'], ['Sri Lanka', 'Sri Jayawardenapura Kotte'], ['Nigeria', 'Abuya'], ['Malta', 'La Valeta'], ['Letonia', 'Riga'], ['Perú', 'Lima']];

async function _captura(pid, card, ok, legOk) {
  const ops = conCriatura(rivalesDe(pid)).filter(i => legOk || !esDe(G.players[i].puesto, 'Legendaria'));
  if (!ops.length) { addLog(`${card.emoji} ${card.name}: no hay criaturas que capturar${legOk ? '' : ' (no sirve con legendarias)'}`); return 'sinEfecto'; }
  const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Qué criatura intentas capturar?', opciones: ops }); if (!o) return;
  const [yo, el] = o, c = G.players[el].puesto; if (!c || (!legOk && esDe(c, 'Legendaria'))) return;
  const f = fzEf(el); let intentos = 1;
  const mine = G.players[yo].puesto; if (mine && HABS[habId(mine)] && HABS[habId(mine)].reintento && !(G.opio && G.opio.activo)) intentos = 2;
  for (let k = 0; k < intentos; k++) {
    const [d] = await tirarDados(1, `${card.name}${k ? ' · segundo intento' : ''}`, card.emoji || '⚪', r => ok(r[0], f) ? `${r[0]} contra ${f}: ¡capturada!` : `${r[0]} contra ${f}: se escapa`);
    if (ok(d, f)) { FX6.captura(FX6.puesto(el), true); retirarCriatura(el, yo); addLog(`🎉 ${card.name}: ${pName(yo)} captura ${c.name} de ${pName(el)}`, 'combate'); return; }
    FX6.captura(FX6.puesto(el), false);
    if (k === 0 && intentos === 2) addLog(`🎣 ${mine.name}: segundo intento de captura`, 'hab');
  }
  addLog(`${card.emoji} ${card.name}: ${c.name} se escapa`, 'combate');
}

// ── Jugar un hechizo (solo en tu turno) ──
async function jugarHechizo(uid) {
  const pid = G.turn, p = G.players[pid], card = p.hand.find(c => c.uid === uid);
  if (!card || card.tipo_carta !== 'hechizo' || G._flujo) return;
  if (G.discardMode || !G.robado) { addLog('Primero roba'); return; }
  if (G.combate || G.combatePendiente) { addLog('No puedes usar hechizos durante un combate'); return; }
  if ((p.malditos || []).length && !(p.puesto && habId(p.puesto) === 'dofla')) { addLog('🦩 Doflamingo: estás maldito y no puedes usar hechizos'); showToast && showToast('Maldición de Doflamingo: no puedes usar hechizos'); return; }
  if (p._llamas === 'activa') { addLog('🔥 Las llamas del pecado: este turno no puedes usar hechizos'); return; }
  const max = G.phase >= 3 ? 2 : 1; if (G.hechizoCount >= max) { addLog(`Máximo ${max} hechizo(s) por turno en la fase ${G.phase}`); return; }
  sacarDeMano(pid, uid); G.limboHechizo = card; G.hechizoCount++; G._flujo = true; selUID = null; G.selected = null; render();
  FX6.lanzar(card, pid); sfx.spell();
  let r; G._sinEfecto = false;
  try { const k = _EF_POR_ID[card.id] || card.effect; r = EF[k] ? await EF[k](pid, card) : (addLog(`${card.name}: sin efecto definido`), undefined); }
  catch (e) { console.error(e); }
  G.limboHechizo = null;
  if (r === 'sinEfecto' || (G._sinEfecto && r !== 'queda')) { p.hand.push(card); G.hechizoCount--; G._sinEfecto = false; addLog(`↩️ ${card.emoji || ''} ${card.name} no ha tenido efecto: vuelve a tu mano`); G._flujo = false; render(); return; }
  else if (r !== 'queda') aCementerio(card);
  addLog(`✨ ${pName(pid)} lanza ${card.emoji || ''} ${card.name}`, 'hab');
  G._flujo = false; render();
}
// ── Jugar una instantánea (en cualquier momento, cualquier jugador) ──
const _SOLO_RESPUESTA = { esquiva: 'Toreando se usa como respuesta: aparecerá cuando te ataquen o te lancen algo.', rebote: 'Escudo para siempre se usa como respuesta: aparecerá cuando te lancen un hechizo o una instantánea.', cancel_play: 'Va a ser que no se usa como respuesta o durante un combate.', cancel_hab: 'Policía Salmantina se usa durante un combate.', swap_combat: 'Movida Australiana aparecerá cuando te ataquen.', traicion: 'Ataque a traición aparecerá al cerrar un trato.' };
async function jugarInstantanea(pid, uid, opts = {}) {
  const p = G.players[pid], card = p.hand.find(c => c.uid === uid);
  if (!card || card.tipo_carta !== 'instantanea') return;
  if (_SOLO_RESPUESTA[card.effect]) { await ui.aviso({ kick: card.name, titulo: 'Carta de respuesta', emoji: card.emoji || '⚡', texto: _SOLO_RESPUESTA[card.effect] }); return; }
  sacarDeMano(pid, uid); G.limboHechizo = card; G._flujo = true; selUID = null; G.selected = null; render();
  FX6.lanzar(card, pid); sfx.spell();
  let r; G._sinEfecto = false;
  try { if (EF[card.effect]) r = await EF[card.effect](pid, card); } catch (e) { console.error(e); }
  G.limboHechizo = null;
  if (r === 'sinEfecto' || G._sinEfecto) { G.players[pid].hand.push(card); G._sinEfecto = false; addLog(`↩️ ${card.emoji || ''} ${card.name} no ha tenido efecto: vuelve a la mano`); G._flujo = !!opts.enCombate; render(); return; }
  aCementerio(card);
  addLog(`⚡ ${pName(pid)} usa ${card.emoji || ''} ${card.name}`, 'instant');
  G._flujo = !!opts.enCombate; render();
}
playHechizo = function () { if (G.selected) jugarHechizo(G.selected); };
playInstantanea = function (uid, pid) { jugarInstantanea(pid === undefined ? G.turn : pid, uid); };
window.playHechizo = playHechizo; window.playInstantanea = playInstantanea;
window.jugarHechizo = jugarHechizo; window.jugarInstantanea = jugarInstantanea;

// ── Objetos ──
function quitarEfectoObjeto(pid, o) {
  const c = G.players[pid].puesto;
  if (o.especial && o.especial.startsWith('cambio_tipo_') && c) delete c._tipoForzado;
  if (o.especial === 'anula_objeto') { (G.players.flatMap(p => p.objetos || [])).forEach(x => { if (x._digineta === o.uid) { delete x._digAnulado; delete x._digineta; } }); }
}
function puedeUsarObjetos(pid) { return !(G._sancion && G._sancion.pid === pid && G._sancion.fase === G.phase); }
canEquipObj = function () { return !G.prepCerrada && !G.objEquipThisTurn && !G.discardMode && puedeUsarObjetos(G.turn); };
window.canEquipObj = canEquipObj;
showEquiparModal = function (uid) { equiparObjetoV6(uid); };
window.showEquiparModal = showEquiparModal;
async function equiparObjetoV6(uid) {
  const pid = G.turn, p = G.players[pid], card = p.hand.find(c => c.uid === uid); if (!card) return;
  if (!puedeUsarObjetos(pid)) { addLog('🇺🇳 Caseteo rural: no puedes usar objetos en esta fase'); return; }
  if (!canEquipObj()) { addLog(G.prepCerrada ? '⚠️ La Preparación ya cerró: no puedes equipar objetos' : '⚠️ Ya equipaste o quitaste un objeto este turno'); return; }
  const e = card.especial || '';
  G._flujo = true; closePoster();
  try {
    // objetos que no se equipan a una criatura
    if (e === 'maldicion_hechizos') {   // Doflamingo: se entrega a un jugador
      const t = await ui.jugador({ kick: card.name, titulo: '¿A quién le entregas el objeto maldito?', emoji: '🦩', opciones: rivalesDe(pid), cancelar: true }); if (t === null) return;
      if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') { sacarDeMano(pid, uid); aCementerio(card); G.objEquipThisTurn = true; return; }
      sacarDeMano(pid, uid); (G.players[t].malditos = G.players[t].malditos || []).push(card); FX6.maldicion(FX6.asiento(t)); G.objEquipThisTurn = true;
      addLog(`🦩 Doflamingo: ${pName(t)} queda maldito y no puede usar hechizos`, 'hab'); return;
    }
    if (e === 'elimina_maldicion') {   // Agua Charra sin filtrar
      const ops = G.players.map((_, i) => i).filter(i => (G.players[i].malditos || []).length || (G.players[i].puesto && (G.players[i].puesto._charry !== undefined || G.players[i].puesto._recaida)) || G.players[i]._llamas);
      if (!ops.length) { addLog('💧 Agua Charra: no hay ninguna maldición en juego'); return; }
      const t = await ui.jugador({ kick: card.name, titulo: '¿A quién le quitas las maldiciones?', emoji: '💧', opciones: ops, cancelar: true }); if (t === null) return;
      sacarDeMano(pid, uid); quitarMaldiciones(t); aCementerio(card); FX6.sagrado(FX6.asiento(t)); G.objEquipThisTurn = true;
      addLog(`💧 Agua Charra sin filtrar: ${pName(t)} queda libre de maldiciones`, 'hab'); return;
    }
    if (e === 'trueque') {
      const mios = p.objetos || [], suyos = rivalesDe(pid).filter(i => (G.players[i].objetos || []).some(o => !o._sobre));
      if (!mios.some(o => !o._sobre) || !suyos.length) { addLog('🔄 Trueque: hacen falta un objeto tuyo y uno de un rival sobre la mesa'); return; }
      const a = await ui.cartas({ kick: 'Trueque', titulo: '¿Qué objeto tuyo cambias?', emoji: '🔄', cartas: mios.filter(o => !o._sobre), n: 1, cancelar: true }); if (!a) return;
      const t = await ui.jugador({ kick: 'Trueque', titulo: '¿Con qué rival?', emoji: '🔄', opciones: suyos }); const b = await ui.cartas({ kick: 'Trueque', titulo: '¿Qué objeto suyo te llevas?', emoji: '🔄', cartas: G.players[t].objetos.filter(o => !o._sobre), n: 1 });
      if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: 'Trueque' }) === 'anulado') { sacarDeMano(pid, uid); aCementerio(card); G.objEquipThisTurn = true; return; }
      const oa = mios.find(x => x.uid === a[0]), ob = b && G.players[t].objetos.find(x => x.uid === b[0]); if (!oa || !ob) return;
      mios.splice(mios.indexOf(oa), 1); G.players[t].objetos.splice(G.players[t].objetos.indexOf(ob), 1); quitarEfectoObjeto(pid, oa); quitarEfectoObjeto(t, ob);
      mios.push(ob); G.players[t].objetos.push(oa); _aplicarObjeto(pid, ob); _aplicarObjeto(t, oa);
      _moverEncima(pid, t, oa.uid); _moverEncima(t, pid, ob.uid);   // la Digineta viaja con el objeto que tapa
      sacarDeMano(pid, uid); aCementerio(card); FX6.intercambio(pid, t); G.objEquipThisTurn = true; addLog(`🔄 Trueque: ${pName(pid)} cambia ${oa.name} por ${ob.name} de ${pName(t)}`, 'hab'); return;
    }
    if (e === 'anula_objeto') {   // La Digineta
      const todos = G.players.flatMap((q, i) => (q.objetos || []).filter(o => !o._digAnulado).map(o => ({ o, i })));
      if (!todos.length) { addLog('🧥 La Digineta: no hay objetos en juego'); return; }
      const ids = await ui.cartas({ kick: 'La Digineta', titulo: '¿Sobre qué objeto la pones?', emoji: '🧥', cartas: todos.map(x => x.o), n: 1, cancelar: true }); if (!ids) return;
      const x = todos.find(k => k.o.uid === ids[0]);
      sacarDeMano(pid, uid); x.o._digAnulado = true; x.o._digineta = card.uid; G.players[x.i].objetos.push({ ...card, _sobre: x.o.uid }); G.objEquipThisTurn = true;
      FX6.humo(FX6.puesto(x.i)); addLog(`🧥 La Digineta: ${x.o.name} pasa a valer +0${tienePersonaje(x.i, 'Roman') ? ' (pero con Román de Personaje no hace nada)' : ''}`, 'hab'); return;
    }
    if (e === 'patata_caliente') {   // v39: se equipa a la criatura de un rival y se queda pegada a ella, como un objeto
      const ops = conCriatura(rivalesDe(pid)); if (!ops.length) { addLog('🥔 Ningún rival tiene una criatura en juego para equiparle la patata caliente'); return; }
      const t = await ui.jugador({ kick: card.name, titulo: '¿A qué criatura le equipas la patata caliente?', emoji: '🥔', texto: 'Se queda pegada a esa criatura, como un objeto. A los 9 minutos pasa la policía y explota: la criatura que la lleve en ese momento, muere.', opciones: ops, cancelar: true }); if (t === null) return;
      sacarDeMano(pid, uid); const o = { ...card, equipadoEn: t, equipadoPor: pid };
      (G.players[t].objetos = G.players[t].objetos || []).push(o); G.patata = { uid: o.uid, pid: t, de: pid }; G.objEquipThisTurn = true;
      FX6.objeto(t, o); FX6.fuego(FX6.puesto(t));
      addLog(`🥔 ${pName(pid)} le equipa la patata caliente a ${(G.players[t].puesto || {}).name || 'su criatura'} (${pName(t)})`, 'hab'); return;
    }
    // objetos que se equipan a una criatura
    const ops = conCriatura(G.players.map((_, i) => i)); if (!ops.length) { addLog('No hay criaturas en juego'); return; }
    const t = await ui.jugador({ kick: `${card.name}${card.mod ? ` · ${card.mod > 0 ? '+' : ''}${card.mod}` : ''}`, titulo: '¿A qué criatura se lo equipas?', emoji: card.emoji || '🎒', texto: esc(card.desc || ''), opciones: ops, cancelar: true }); if (t === null) return;
    if (t !== pid && await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') { sacarDeMano(pid, uid); aCementerio(card); G.objEquipThisTurn = true; return; }
    sacarDeMano(pid, uid); const o = { ...card, equipadoEn: t, equipadoPor: pid };
    if (e === 'tinta_dinamico') addLog(`💉 Adictos a la tinta: ${typeof tatuado23 === 'function' && tatuado23(t) ? `${nomPer23(t)} tiene tatuajes → −2` : `${typeof nomPer23 === 'function' ? nomPer23(t) : shortName(t)} no tiene tatuajes → no resta nada`}`, 'hab');
    if (e === 'mult_div2') { o._factor = factorPuma(t); const per = (G.players[t].banca.personaje || G.personajesAsign[t] || {}).name || shortName(t); addLog(`🚬 ¿Quién puma? El fuma: ${per} ${o._factor > 1 ? 'es de los del puma → ×2' : 'no es de los del puma → ÷2'} al poder de su criatura`, 'hab'); }
    (G.players[t].objetos = G.players[t].objetos || []).push(o); _aplicarObjeto(t, o); G.objEquipThisTurn = true;
    FX6.objeto(t, o); addLog(`🎒 ${pName(pid)} equipa ${o.emoji || ''} ${o.name} a ${(G.players[t].puesto || {}).name || 'su criatura'} (${pName(t)}) → ${fzEf(t)}`, 'hab');
  } catch (err) { console.error(err); }
  finally { G._flujo = false; G.selected = null; render(); }
}
equiparObjeto = function (uid) { equiparObjetoV6(uid); };
window.equiparObjeto = equiparObjeto;
function _moverEncima(de, a, objUid) { const L = G.players[de].objetos || []; for (const d of L.filter(x => x._sobre === objUid)) { L.splice(L.indexOf(d), 1); (G.players[a].objetos = G.players[a].objetos || []).push(d); } }
function _aplicarObjeto(pid, o) { const c = G.players[pid].puesto; if (c && o.especial && o.especial.startsWith('cambio_tipo_')) c._tipoForzado = o.especial.replace('cambio_tipo_', ''); }
function quitarMaldiciones(pid) {
  const p = G.players[pid];
  if (p.malditos && p.malditos.length) { aCementerio(p.malditos); p.malditos = []; }
  if (p.puesto) { const hs = (p.hechizosActivos || []).filter(h => ['charry_blinders', 'recaida'].includes(h.effect)); hs.forEach(h => p.hechizosActivos.splice(p.hechizosActivos.indexOf(h), 1)); aCementerio(hs); delete p.puesto._charry; delete p.puesto._recaida; }
  delete p._llamas;
}
desequiparObjeto = function (objUid, fromPid) {
  { const o0 = ((G.players[fromPid] || {}).objetos || []).find(o => o.uid === objUid); if (o0 && o0.especial === 'patata_caliente') { addLog('🥔 La patata caliente no se quita: en tu turno puedes pasársela a otra criatura'); return; } }   // v39
  if (!canEquipObj()) { addLog('Solo puedes equipar o quitar un objeto por turno, en Preparación'); return; }
  const t = G.players[fromPid], i = (t.objetos || []).findIndex(o => o.uid === objUid); if (i < 0) return;
  const o = t.objetos.splice(i, 1)[0]; quitarEfectoObjeto(fromPid, o);
  if (o._sobre) { const base = (t.objetos || []).find(x => x.uid === o._sobre); if (base) { delete base._digAnulado; delete base._digineta; } }
  for (const d of (t.objetos || []).filter(x => x._sobre === o.uid)) { t.objetos.splice(t.objetos.indexOf(d), 1); aCementerio(d); }   // la Digineta que lo tapaba se descarta
  delete o._digAnulado; delete o._digineta; delete o._sobre;
  const dueno = o.equipadoPor !== undefined ? o.equipadoPor : G.turn; G.players[dueno].hand.push({ ...o, equipadoEn: null }); G.objEquipThisTurn = true;
  addLog(`🎒 ${pName(G.turn)} quita ${o.name} de ${pName(fromPid)}`, 'hab'); render();
};
window.desequiparObjeto = desequiparObjeto;
