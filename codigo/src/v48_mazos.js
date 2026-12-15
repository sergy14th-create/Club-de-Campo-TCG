// ══════════════ v48 · ELEGIR MAZO ANTES DE EMPEZAR: EL GENERAL O CADA UNO EL SUYO ══════════════
// Lo que pidió Ser: antes de empezar una partida (en línea, el evento contra Eli, la partida rápida…) se elige si se juega
// con el mazo general, del que roban todos, o con el mazo individual de cada uno (el de 40 cartas que te has creado).
// El modo historia es siempre con el mazo general.
// Cómo funciona con mazos individuales:
//   · Cada jugador roba de su mazo. Tú, del tuyo (40 cartas de tu colección). Las IA, de uno de 40 hecho al azar con las
//     mismas reglas (Eli, en su evento, con las 5 cartas de la 2.ª temporada). En línea, cada persona con el suyo.
//   · A cada mazo se le añaden el Elemento y el Lugar de su Personaje (el Personaje empieza en la banca, como siempre).
//   · Las 2 cartas de Cambio de fase, la Carta Corrupta y, si se juega con ella, «Directed by Robert B. Weide», se meten
//     en mazos de jugadores al azar, a la misma altura que en el mazo general.
//   · Los efectos que miran o sacan cartas «del mazo» usan el de quien juega la carta. La partida acaba cuando a alguien
//     le toca robar y su mazo está vacío (igual que cuando se acababa el mazo general).
// Por dentro: G.mazos[i] guarda el mazo de cada jugador y G.deck es siempre el del jugador «activo» (G._mazoAct): el del
// turno, o el de quien roba o juega en ese momento. Así todo el código que ya usaba G.deck sigue valiendo.

const MAZO48 = { siguiente: null, enOtro: false, prueba: null };
const ESPECIALES48 = new Set(['fase', 'corrupta', 'fin_partida']);

// ── el mazo del que se roba ahora ──
function mazoActivo48(pid) {
  if (!G || !G.mazos || pid == null || !G.mazos[pid]) return;
  if (typeof RED !== 'undefined' && RED.modo === 'invitado') return;
  if (pid === G._mazoAct) { G.mazos[pid] = G.deck; return; }
  if (G._mazoAct != null && G.mazos[G._mazoAct] !== undefined) G.mazos[G._mazoAct] = G.deck;   // por si alguien reasignó G.deck
  G.deck = G.mazos[pid]; G._mazoAct = pid;
}
window.mazoActivo48 = mazoActivo48;
const individual48 = () => !!(G && G.mazos);

// ── cartas: de una plantilla a una carta de la partida ──
function nuevaCarta48(t) {
  const k = tipoCartaTpl(t), c = { ...t, uid: uid(), tipo_carta: k };
  if (k === 'criatura' || k === 'jose') Object.assign(c, { mod: 0, combateMod: 0, habUsada: false });
  if (k === 'legendaria') Object.assign(c, { mod: 0, combateMod: 0, habUsadaEsteTurno: false });
  if (k === 'objeto') Object.assign(c, { mod: t.mod || 0, equipadoEn: null });
  return c;
}
// la lista de 40 ids de uno de tus mazos guardados (o null si no está completo)
function idsDeMazo48(id) {
  const m = (COL.mazos || []).find(x => x.id === id); if (!m || !mazoValido(m).ok) return null;
  const out = []; Object.entries(m.cartas || {}).forEach(([k, n]) => { if (TPL_POR_ID[k]) for (let i = 0; i < n; i++) out.push(k); });
  return out.length === REGLAS_MAZO35.total ? out : null;
}
// ¿cumple las reglas de la baraja? (para los mazos que llegan de otros móviles)
function reglasOk48(ids) {
  if (!Array.isArray(ids) || ids.length !== REGLAS_MAZO35.total || !ids.every(k => TPL_POR_ID[k])) return false;
  const m = { cartas: {} }; ids.forEach(k => { m.cartas[k] = (m.cartas[k] || 0) + 1; });
  if (Object.values(m.cartas).some(n => n > 2)) return false;
  const c = cuentasMazo35(m), R = REGLAS_MAZO35;
  return c.total === R.total && c.cri >= R.minCri && c.leg <= R.maxLeg && ['hechizo', 'instantanea', 'objeto'].every(k => c[k] <= R.max[k]);
}
window.reglasOk48 = reglasOk48;
// un mazo de 40 al azar que cumple las reglas: 23 criaturas (2 legendarias), 7 hechizos, 4 instantáneas y 6 objetos
function mazoAzar48(fijas = []) {
  const pool = POOL.concat((typeof T2_TPL !== 'undefined' ? T2_TPL : []).filter(t => !POOL.includes(t)));
  const de = k => pool.filter(t => grupoMazo35(t) === k), n = {}, out = [];
  const mete = (t, max) => { if (!t || (n[t.id] || 0) >= max) return false; n[t.id] = (n[t.id] || 0) + 1; out.push(t.id); return true; };
  fijas.forEach(id => mete(TPL_POR_ID[id], 2));
  const cuenta = () => cuentasMazo35({ cartas: n });
  const quiere = [['legendaria', c => c.leg, 2, 1], ['criatura', c => c.cri, 23, 2], ['hechizo', c => c.hechizo, 7, 2], ['instantanea', c => c.instantanea, 4, 2], ['objeto', c => c.objeto, 6, 2]];
  for (const [k, f, q, max] of quiere) { const L = de(k); let g = 0; while (f(cuenta()) < q && g++ < 500) mete(L[Math.floor(gRnd() * L.length)], max); }
  const cri = de('criatura'); let g = 0;
  while (out.length < REGLAS_MAZO35.total && g++ < 500) mete(cri[Math.floor(gRnd() * cri.length)], 2);
  return out.slice(0, REGLAS_MAZO35.total);
}
window.mazoAzar48 = mazoAzar48;
function baraja48(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(gRnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ── montar los mazos de cada jugador (con la partida ya empezada con el mazo general) ──
// listas[i]: los 40 ids del mazo del jugador i, o null para hacerle uno al azar. fijas[i]: cartas que debe llevar sí o sí.
function aplicaMazos48(listas, o = {}) {
  if (!G || !G.players) return;
  const n = G.players.length, nombres = [];
  G.mazos = G.players.map((p, i) => {
    let ids = listas[i];
    if (!ids || !reglasOk48(ids)) { ids = mazoAzar48((o.fijas && o.fijas[i]) || []); nombres[i] = null; } else nombres[i] = (o.nombres && o.nombres[i]) || 'su mazo';
    const per = G.personajesAsign[i], cartas = ids.map(id => nuevaCarta48(TPL_POR_ID[id]));
    cartas.push({ id: 'el_' + per.id, name: per.elemento, emoji: per.elEmoji, tipo_carta: 'elemento', personaje: per.name, uid: uid(), red: true });
    cartas.push({ id: 'lu_' + per.id, name: per.lugar, emoji: per.luEmoji, tipo_carta: 'lugar', personaje: per.name, uid: uid(), red: true });
    return baraja48(cartas);
  });
  // las especiales, en mazos al azar y a la misma altura que en el mazo general (se roba por el final)
  const en = (carta, desde, hasta) => { const m = G.mazos[Math.floor(gRnd() * n)], pos = Math.floor(m.length * (desde + gRnd() * (hasta - desde))); m.splice(pos, 0, carta); };
  en({ id: 'fase', name: 'Cambio de Fase', emoji: '🌀', tipo_carta: 'fase', uid: uid() }, 0.6, 0.72);
  en({ id: 'fase', name: 'Cambio de Fase', emoji: '🌀', tipo_carta: 'fase', uid: uid() }, 0.28, 0.38);
  en({ ...CORRUPTA_TPL, uid: uid() }, 0.2, 0.8);
  if (setupState && setupState.finPartida) en({ id: 'fin_partida', name: 'Directed by Robert B. Weide', emoji: '🎬', tipo_carta: 'fin_partida', uid: uid() }, 0.3, 0.8);
  // el mazo general se retira: las manos se rehacen con 6 cartas del mazo de cada uno
  G.players.forEach(p => { p.hand = []; });
  G._mazoAct = 0; G.deck = G.mazos[0]; G.mazoModo = 'individual'; G.mazoNombres = nombres;
  G.players.forEach((p, i) => { for (let j = 0; j < 6; j++) drawFor(i, true); });
  mazoActivo48(G.turn);
  addLog(`🎴 Cada jugador roba de su propio mazo: ${G.players.map((p, i) => `${shortName(i)} (${nombres[i] ? esc(nombres[i]) : 'al azar'})`).join(', ')}`);
  try { render(); } catch (e) { }
}
window.aplicaMazos48 = aplicaMazos48;

// ── robar, cambiar de turno y jugar cartas usan el mazo de quien toca ──
drawFor = (o => function (pid) {
  if (!individual48()) return o.apply(this, arguments);
  const prev = G._mazoAct; mazoActivo48(pid);
  try { return o.apply(this, arguments); } finally { if (individual48()) mazoActivo48(prev); }
})(drawFor);
window.drawFor = drawFor;
_resetTurno = (o => function () { const r = o.apply(this, arguments); if (individual48()) mazoActivo48(G.turn); return r; })(_resetTurno);
doRobar = (o => function () { if (individual48()) mazoActivo48(G.turn); return o.apply(this, arguments); })(doRobar);
window.doRobar = doRobar;
Object.keys(EF).forEach(k => {
  const o = EF[k]; if (typeof o !== 'function' || o._v48) return;
  const w = async function (pid) {
    if (!individual48()) return o.apply(this, arguments);
    mazoActivo48(pid);
    try { return await o.apply(this, arguments); } finally { if (individual48()) mazoActivo48(G.turn); }
  };
  w._v45 = o._v45; w._v48 = true; EF[k] = w;
});
// quien se sienta a mitad de partida (modo prueba) trae su mazo al azar
joinPlayer = (o => function () {
  if (individual48()) { mazoActivo48(G.turn); G.mazos.push(baraja48(mazoAzar48().map(id => nuevaCarta48(TPL_POR_ID[id])))); (G.mazoNombres || []).push(null); }
  return o.apply(this, arguments);
})(joinPlayer);
window.joinPlayer = joinPlayer;
// al guardar, el mazo activo queda en su sitio; al continuar, G.deck vuelve a ser el mismo array que su mazo
snapshotGame = (o => function () { if (individual48()) mazoActivo48(G._mazoAct); return o.apply(this, arguments); })(snapshotGame);
resumeGame = (o => function () { const r = o.apply(this, arguments); try { if (individual48() && G._mazoAct != null) G.mazos[G._mazoAct] = G.deck; } catch (e) { } return r; })(resumeGame);
window.resumeGame = resumeGame;
// en línea, los mazos de los demás tampoco se ven
if (typeof ocultar25 === 'function') ocultar25 = (o => function (g, pid) {
  const r = o.apply(this, arguments);
  if (r && r.mazos && !r.finished) r.mazos = r.mazos.map(m => (m || []).map(c => ({ uid: c.uid, red: !!c.red, tipo_carta: 'oculta', name: '', emoji: '' })));
  return r;
})(ocultar25);

// ══ la elección antes de empezar ══
const M48 = {
  validos() { return (COL.mazos || []).filter(m => mazoValido(m).ok); },
  motivo() {
    const ms = COL.mazos || []; if (!ms.length) return 'Aún no tienes ningún mazo.';
    const m = ms.find(x => x.id === COL.mazoActivo) || ms[0], f = mazoValido(m).fallos || [];
    return `Tu mazo «${esc(m.nombre)}» aún no está listo${f.length ? ': ' + esc(f[0]) : ''}.`;
  },
  // rivales: texto de con qué mazo juegan ellos
  elegir(titulo, rivales, seguir) {
    const vs = this.validos(), pref = COL.prefMazo48 === 'propio' && vs.length ? 'propio' : 'general';
    const act = (vs.find(m => m.id === COL.mazoActivo) || vs[0] || {}).id;
    this._seguir = seguir;
    openPoster(`<div class="pk">${esc(titulo)}</div><h2>¿Con qué mazo jugáis?</h2>
      <div class="m48-ops">
        <button class="m48-op${pref === 'general' ? ' on' : ''}" onclick="M48.ok('general')"><span class="m48-ic">🃏</span><b>Mazo general</b><small>Todos robáis del mismo mazo, como siempre.</small></button>
        <div class="m48-op${pref === 'propio' ? ' on' : ''}${vs.length ? '' : ' off'}"><span class="m48-ic">🎴</span><b>Tu mazo</b><small>Cada uno roba del suyo: tú, de tu mazo de ${REGLAS_MAZO35.total} cartas; ${rivales}.</small>
          ${vs.length ? `${vs.length > 1 ? `<select id="m48sel">${vs.map(m => `<option value="${m.id}"${m.id === act ? ' selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select>` : `<em>«${esc(vs[0].nombre)}»</em>`}
            <button class="btn g" onclick="M48.ok('propio')">Jugar con mi mazo</button>`
          : `<em>${this.motivo()}</em><button class="btn" onclick="closePoster();M7.ir('coleccion');M7.tab='mazos';M7.pinta()">Preparar un mazo</button>`}
        </div>
      </div>
      <button class="btn" onclick="closePoster()">Cancelar</button>`);
  },
  ok(modo) {
    const vs = this.validos(), sel = document.getElementById('m48sel'), id = modo === 'propio' ? (sel ? sel.value : (vs[0] || {}).id) : null;
    if (modo === 'propio' && !idsDeMazo48(id)) { M7.aviso('Ese mazo aún no está completo'); return; }
    COL.prefMazo48 = modo; if (id) COL.mazoActivo = id; colGuardar();
    MAZO48.siguiente = { modo, id };
    closePoster();
    const f = this._seguir; this._seguir = null; if (f) f();
  },
};
window.M48 = M48;

// partida contra la IA (partida rápida, evento, «otra vez»): el modo historia, siempre con el mazo general
partidaIA = (o => function (opts = {}) {
  const elec = opts.capitulo ? null : (opts.mazo48 || MAZO48.siguiente); MAZO48.siguiente = null;
  MAZO48.enOtro = true; let r;
  try { r = o.apply(this, arguments); } finally { MAZO48.enOtro = false; }
  try {
    if (G && G.players && G.modo === 'ia') {
      if (G.iaOpts) G.iaOpts.mazo48 = elec && elec.modo === 'propio' ? elec : null;
      if (elec && elec.modo === 'propio') {
        const listas = G.players.map((p, i) => i === G.humano ? idsDeMazo48(elec.id) : null);
        const fijas = G.players.map((p, i) => (G.personajesAsign[i] && G.personajesAsign[i].name === 'Eli' && typeof T2_TPL !== 'undefined') ? T2_TPL.map(t => t.id) : []);
        const m = (COL.mazos || []).find(x => x.id === elec.id);
        aplicaMazos48(listas, { fijas, nombres: G.players.map((p, i) => i === G.humano && m ? m.nombre : null) });
        try { saveGame && saveGame('ia'); } catch (e) { }
      }
    }
  } catch (e) { console.warn('mazos48', e); }
  return r;
})(partidaIA);
window.partidaIA = partidaIA;
M7.rapida = (o => function () { const self = this; M48.elegir('Partida rápida', 'tus rivales, de uno de 40 hecho a su medida', () => o.call(self)); })(M7.rapida);
const jugarEli48 = EV43.jugar;
EV43.jugar = function () { M48.elegir('Combate contra Eli', 'Eli, de uno de 40 con las cartas de su temporada', () => jugarEli48.call(EV43)); };
// «Reintentar» al perder contra Eli repite con el mismo mazo, sin volver a preguntar (como «Otra vez»)
EV43.reintentar = function () { MAZO48.siguiente = (G && G.iaOpts && G.iaOpts.mazo48) || { modo: 'general' }; jugarEli48.call(EV43); };
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try { document.querySelectorAll('#modal button').forEach(x => { if ((x.getAttribute('onclick') || '') === 'closePoster();EV43.jugar()') x.setAttribute('onclick', 'closePoster();EV43.reintentar()'); }); } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;

// ── modo prueba (un solo móvil): el mazo general o uno para cada asiento ──
const M48P = {
  modo(m) { setupState.mazo48 = m; document.querySelectorAll('#modal .m48-chips .chip').forEach(b => b.classList.toggle('selected', b.dataset.m === m)); },
};
window.M48P = M48P;
showSetup = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const bt = [...document.querySelectorAll('#modal button')].find(b => /showNamesSetup/.test(b.getAttribute('onclick') || ''));
    const ind = setupState.mazo48 === 'propio';
    if (bt) bt.insertAdjacentHTML('beforebegin', `<div class="pq">¿Con qué mazo?</div><div class="chips m48-chips">
      <button class="chip${ind ? '' : ' selected'}" data-m="general" onclick="M48P.modo('general')">🃏 Mazo general</button>
      <button class="chip${ind ? ' selected' : ''}" data-m="propio" onclick="M48P.modo('propio')">🎴 Cada uno el suyo</button></div>`);
  } catch (e) { }
  return r;
})(showSetup);
window.showSetup = showSetup;
showNamesSetup = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (setupState.mazo48 === 'propio') {
      const vs = M48.validos(), act = (vs.find(m => m.id === COL.mazoActivo) || vs[0] || {}).id;
      document.querySelectorAll('#modal .seat').forEach((s, i) => s.insertAdjacentHTML('beforeend', `<select class="m48-seat" data-i="${i}" title="Mazo de este asiento">
        <option value="">🎲 Mazo al azar</option>${vs.map(m => `<option value="${m.id}"${i === 0 && m.id === act ? ' selected' : ''}>🎴 ${esc(m.nombre)}</option>`).join('')}</select>`));
      const nota = document.querySelector('#modal .pnote'); if (nota) nota.insertAdjacentHTML('afterend', `<p class="pnote m48-nota">Cada asiento roba de su mazo: uno de los que tienes en este móvil o uno de 40 al azar.</p>`);
    }
  } catch (e) { }
  return r;
})(showNamesSetup);
window.showNamesSetup = showNamesSetup;
showDadoModal = (o => function () {
  MAZO48.prueba = setupState.mazo48 === 'propio' ? { ids: [...document.querySelectorAll('#modal .m48-seat')].map(s => s.value || null) } : null;
  return o.apply(this, arguments);
})(showDadoModal);
window.showDadoModal = showDadoModal;
beginGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (MAZO48.prueba && !MAZO48.enOtro && G && G.players && !G.modo) {
      const P = MAZO48.prueba; MAZO48.prueba = null;
      const nombres = P.ids.map(id => { const m = id && (COL.mazos || []).find(x => x.id === id); return m ? m.nombre : null; });
      aplicaMazos48(G.players.map((p, i) => P.ids[i] ? idsDeMazo48(P.ids[i]) : null), { nombres });
      setTimeout(() => { try { saveGame('inicio'); } catch (e) { } }, 0);
    }
  } catch (e) { console.warn('mazos48', e); }
  return r;
})(beginGame);
window.beginGame = beginGame;

// ── en línea: el anfitrión elige en la sala; cada persona juega con su mazo (si no tiene uno completo, uno al azar) ──
if (typeof RED25 !== 'undefined') {
  RED25.miMazo = function (id) {
    if (!RED.ref) return;
    const ids = id ? idsDeMazo48(id) : null, m = id && (COL.mazos || []).find(x => x.id === id);
    if (id && !ids) { M7.aviso('Ese mazo aún no está completo'); return; }
    if (id) { COL.mazoActivo = id; colGuardar(); }
    RED.ref.child('jug/' + RED.uid).update({ mazo: ids ? JSON.stringify(ids) : null, mzn: m ? m.nombre : null });
  };
  M7.p_sala = (o => function () {
    let h = o.apply(this, arguments);
    const I = RED.info; if (!I || !RED.sala) return h;
    const anf = esAnf25(), modo = I.mazo || 'corto', empezada = I.estado !== 'espera';
    const ops = [['corto', '⚡ Mazo general corto (70 cartas)'], ['completo', '🃏 Mazo general completo'], ['propio', '🎴 Cada uno con su mazo']];
    h = h.replace(/<div class="r25-mazo">[\s\S]*?<\/div>/, `<div class="r25-mazo m48-sala">${ops.map(([m, t]) => `<button class="r25-per${modo === m ? ' on' : ''}" onclick="RED25.mazo('${m}')">${t}</button>`).join('')}</div>`);
    h = h.replace(/(⚡ mazo corto \(70 cartas\)|🃏 mazo completo)/, modo === 'propio' ? '🎴 cada uno con su mazo' : modo === 'corto' ? '⚡ mazo general corto (70 cartas)' : '🃏 mazo general completo');
    if (modo === 'propio') {
      const js = jugadores25(), yo = RED.jug[RED.uid] || {}, vs = M48.validos();
      // la primera vez, tu mazo de siempre (si está completo)
      if (!empezada && !yo.mazo && M48._publicado !== RED.sala && vs.length) { M48._publicado = RED.sala; const a = vs.find(m => m.id === COL.mazoActivo) || vs[0]; setTimeout(() => RED25.miMazo(a.id), 0); }
      const mio = vs.find(m => m.nombre === yo.mzn && idsDeMazo48(m.id) && JSON.stringify(idsDeMazo48(m.id)) === yo.mazo);
      const bloque = `<h3>Los mazos</h3><p class="m7-p">Cada uno roba del suyo. Las IA juegan con uno de 40 hecho a su medida.</p>
        <ul class="m48-lista">${js.map(j => `<li><b>${esc(j.n || 'Invitado')}</b><span>${j.mazo && j.mzn ? '🎴 ' + esc(j.mzn) : '🎲 mazo al azar'}</span></li>`).join('')}</ul>
        ${empezada ? '' : vs.length ? `<label class="m48-tu">Tu mazo <select onchange="RED25.miMazo(this.value)"><option value="">🎲 Uno al azar</option>${vs.map(m => `<option value="${m.id}"${mio && mio.id === m.id ? ' selected' : ''}>🎴 ${esc(m.nombre)}</option>`).join('')}</select></label>`
          : `<p class="m7-nota">${M48.motivo()} Jugarás con uno al azar. <a href="#" onclick="M7.ir('coleccion');M7.tab='mazos';M7.pinta();return false">Preparar un mazo</a></p>`}`;
      h = h.replace(/(<h3>La mesa<\/h3>)/, bloque + '$1');
    }
    return h;
  })(M7.p_sala);
  empezarRed25 = (o => function () {
    const I = RED.info, propio = !!(I && I.mazo === 'propio');
    MAZO48.enOtro = true; let r;
    try { r = o.apply(this, arguments); } finally { MAZO48.enOtro = false; }
    try {
      if (propio && G && G._red && RED.modo === 'anfitrion') {
        const listas = [], nombres = [];
        G._red.as.forEach((a, i) => { const j = a.uid && RED.jug[a.uid]; let ids = null; try { ids = j && j.mazo ? JSON.parse(j.mazo) : null; } catch (e) { } listas[i] = ids && reglasOk48(ids) ? ids : null; nombres[i] = listas[i] ? (j.mzn || 'su mazo') : null; });
        aplicaMazos48(listas, { nombres });
        RED.forzar = true; try { guardarRed25(); } catch (e) { }
      }
    } catch (e) { console.warn('mazos48', e); }
    return r;
  })(empezarRed25);
  window.empezarRed25 = empezarRed25;
  // en Multijugador, el texto de los mazos ya no dice que solo se usan en la partida rápida
  M7.p_multi = (o => function () { return o.apply(this, arguments).replace(/En línea se juega con el mazo central de la mesa[^<]*/, 'En la sala, el anfitrión elige si se juega con el mazo general o cada uno con el suyo. Este es el tuyo:'); })(M7.p_multi);
}
