// ══════════════ v8 · PARTIDAS CONTRA LA IA ══════════════
// Tú juegas en el asiento 1 y el ordenador lleva a los demás. La mesa y tu mano se ven siempre desde tu sitio.
// Cada decisión tiene dueño: si es tuya (te atacan, te lanzan algo, tu Neo pregunta…) sale la ventana; si es de la
// IA, la toma ella y lo cuenta en un aviso. Los retos sociales (miradas, pulsos, canciones) los decide la suerte.

const IA8 = { ocupado: false, turno: '', hechos: new Set(), pasos: 0, esperaHumano: 0, objetivo: null, pref: null, rnd: Math.random };
function modoIA() { return !!(G && G.players && G.modo === 'ia'); }
function esIA(pid) { return modoIA() && pid !== G.humano; }
function turnoIA() { return modoIA() && G.turn !== G.humano; }
const _esCriatura = c => c && ['criatura', 'legendaria', 'jose'].includes(c.tipo_carta);
const _ritmo = ms => ms / Math.max(1, (typeof TWEEN_SPEED !== 'undefined' ? TWEEN_SPEED : 1));

// ── Dueño de cada decisión ──
const UI_PILA = [];
function duenoUI() { return UI_PILA.length ? UI_PILA[UI_PILA.length - 1] : (G && G.players ? G.turn : 0); }
async function conDueno(pid, fn) { UI_PILA.push(pid); try { return await fn(); } finally { UI_PILA.pop(); } }
reaccion = (o => function (opts) { return conDueno(opts && opts.objetivo !== undefined && opts.objetivo !== null ? opts.objetivo : duenoUI(), () => o.apply(this, arguments)); })(reaccion);
usarHabCombate = (o => function (side) { const c = G.combate; return conDueno(c ? (side === 'a' ? c.atk : c.def) : G.turn, () => o.apply(this, arguments)); })(usarHabCombate);
jugarInstantanea = (o => function (pid) { return conDueno(pid, () => o.apply(this, arguments)); })(jugarInstantanea);
matarCriatura = (o => function (pid) { return conDueno(pid, () => o.apply(this, arguments)); })(matarCriatura);
window.reaccion = reaccion; window.usarHabCombate = usarHabCombate; window.jugarInstantanea = jugarInstantanea; window.matarCriatura = matarCriatura;

function _iaAviso(txt) { if (typeof M7 !== 'undefined' && M7.aviso) M7.aviso(txt); }
function _iaNombre(pid) { return shortName(pid); }

// ── Las ventanas de decisión pasan por aquí ──
['jugador', 'opcion', 'cartas', 'reto', 'aviso', 'tirada'].forEach(k => {
  const o = ui[k];
  ui[k] = function (opts) {
    if (!modoIA()) return o.call(ui, opts);
    const d = duenoUI();
    if (k === 'reto') return _iaReto(o, opts);
    if (k === 'aviso' || k === 'tirada') return (esIA(d) || turnoIA()) ? _iaAutoCerrar(o, opts) : _iaHumano(o, opts);
    if (esIA(d)) return _iaDecide(k, opts, d);
    return _iaHumano(o, opts);
  };
});
function _iaHumano(o, opts) { IA8.esperaHumano++; return Promise.resolve(o.call(ui, opts)).finally(() => { IA8.esperaHumano = Math.max(0, IA8.esperaHumano - 1); }); }
function _iaAutoCerrar(o, opts) {
  const p = o.call(ui, opts), mio = _uiResolve;
  setTimeout(() => { if (_uiResolve === mio && mio) _uiPick(true); }, _ritmo(opts && opts.resultados ? 1900 : 1500));
  return p;
}
function _iaReto(o, opts) {
  const p = o.call(ui, opts), mio = _uiResolve, ops = (opts.opciones || []).filter(x => x && x.value !== undefined);
  setTimeout(() => {
    if (_uiResolve !== mio || !mio || !ops.length) return;
    const elegida = ops[Math.floor(IA8.rnd() * ops.length)];
    _iaAviso(`🎲 La suerte decide el reto: ${String(elegida.label).replace(/<[^>]+>/g, '')}`);
    _uiPick(elegida.value);
  }, _ritmo(1700));
  return p;
}
function _iaDecide(k, opts, pid) {
  let v = null;
  if (k === 'jugador') {
    const ops = opts.opciones || [];
    if (!ops.length) return Promise.resolve(null);
    if (IA8.pref === 'yo' && ops.includes(pid)) v = pid;
    else { const otros = ops.filter(x => x !== pid); v = otros.includes(G.humano) && IA8.rnd() < 0.55 ? G.humano : (otros.length ? otros : ops)[Math.floor(IA8.rnd() * (otros.length || ops.length))]; }
    _iaAviso(`🤖 ${_iaNombre(pid)} elige a ${_iaNombre(v)}`);
  } else if (k === 'opcion') {
    const ops = (opts.opciones || []).filter(x => x && x.value !== null && x.value !== undefined);
    if (!ops.length) return Promise.resolve(null);
    const nums = ops.every(x => typeof x.value === 'number');
    if (nums) { const vals = ops.map(x => x.value); v = Math.min(Math.max(...vals), Math.max(Math.min(...vals), 2)); }
    else if (ops.length === 2 && ops.every(x => typeof x.value === 'boolean')) v = IA8.rnd() < 0.65;
    else v = ops[Math.floor(IA8.rnd() * ops.length)].value;
    const lab = (ops.find(x => x.value === v) || {}).label; if (lab) _iaAviso(`🤖 ${_iaNombre(pid)}: ${String(lab).replace(/<[^>]+>/g, '')}`);
  } else if (k === 'cartas') {
    const cs = (opts.cartas || []).slice(), n = Math.min(opts.n || 1, cs.length);
    cs.sort((a, b) => _valorCarta(a) - _valorCarta(b) + (IA8.rnd() - 0.5) * 0.5);
    v = cs.slice(0, n).map(c => c.uid);
  }
  return new Promise(r => setTimeout(() => r(v), _ritmo(450)));
}
function _valorCarta(c) {
  if (!c) return 0;
  if (_esCriatura(c)) return (c.fuerza || 0) + (c.legendaria ? 4 : 0);
  if (c.tipo_carta === 'objeto') return (c.mod || 0) + (c.especial ? 2 : 0);
  return { hechizo: 3, instantanea: 4, personaje: 5, lugar: 5, elemento: 5 }[c.tipo_carta] || 2;
}

// ── El turno de la IA, un paso cada medio segundo para que se pueda seguir ──
function _fuerzaContra(pid, rival) { const p = G.players[pid]; return p && p.puesto ? fzEf(pid, rival && G.players[rival] ? G.players[rival].puesto : null) : 0; }
function _mejorObjetivo(pid) {
  const ts = getTargets(pid).filter(t => !protegidoContra(t, pid));
  let best = null, bd = -99;
  for (const t of ts) {
    const tp = G.players[t];
    const d = !tp.puesto ? 5 : _fuerzaContra(pid, t) - _fuerzaContra(t, pid) + (t === G.humano ? 0.3 : 0) + IA8.rnd() * 0.4;
    if (d > bd) { bd = d; best = t; }
  }
  return { t: best, d: bd };
}
async function _iaJugar() {
  const pid = G.turn, p = G.players[pid];
  const k = G.round + ':' + pid + ':' + (G._turnoN || 0);
  if (IA8.turno !== k) { IA8.turno = k; IA8.hechos = new Set(); IA8.pasos = 0; IA8.objetivo = null; }
  if (++IA8.pasos > 45) {   // red de seguridad: si algo se enquista, la IA descarta lo que sobre y pasa
    G.attackMode = false; let n = 20;
    while (p.hand.length > handLimit(pid) && n--) { const c = p.hand.filter(x => x.tipo_carta !== 'corrupta').sort((a, b) => _valorCarta(a) - _valorCarta(b))[0]; if (!c) break; G.discardMode = true; doDiscard(c.uid); }
    G.discardMode = false; G.robado = true; console.warn('IA: turno forzado', pid); nextTurn(); return;
  }
  if (G.discardMode) { const c = p.hand.filter(x => x.tipo_carta !== 'corrupta').sort((a, b) => _valorCarta(a) - _valorCarta(b))[0]; if (c) doDiscard(c.uid); else G.discardMode = false; return; }
  if (G.attackMode) { const t = IA8.objetivo !== null && getTargets(pid).includes(IA8.objetivo) ? IA8.objetivo : _mejorObjetivo(pid).t; if (t !== null && t !== undefined) attackTarget(t); else cancelAttack(); return; }
  const H = p.puesto && HABS[habId(p.puesto)];
  if (!G.robado && !G.prepCerrada) {
    if (!p.puesto && !IA8.hechos.has('criatura')) { IA8.hechos.add('criatura'); const c = p.hand.filter(_esCriatura).sort((a, b) => _valorCarta(b) - _valorCarta(a))[0]; if (c) { selUID = c.uid; G.selected = c.uid; await playCardBanca(); return; } }
    if (!IA8.hechos.has('banca')) { IA8.hechos.add('banca'); const b = p.hand.find(c => ['personaje', 'lugar', 'elemento'].includes(c.tipo_carta) && !p.banca[c.tipo_carta]); if (b) { selUID = b.uid; G.selected = b.uid; await playCardBanca(); return; } }
    // v39: si su criatura lleva la patata caliente, se la pasa a otra (es su objeto del turno)
    if (G.patata && G.patata.pid === pid && canEquipObj() && !IA8.hechos.has('patata')) { IA8.hechos.add('patata'); IA8.pref = 'rival'; try { await pasarPatata(); } finally { IA8.pref = null; } return; }
    if (p.puesto && !G.objEquipThisTurn && !IA8.hechos.has('objeto')) {
      IA8.hechos.add('objeto');
      const o = p.hand.filter(c => c.tipo_carta === 'objeto').sort((a, b) => _valorCarta(b) - _valorCarta(a))[0];
      if (o && IA8.rnd() < 0.8) { IA8.pref = (o.mod || 0) < 0 || o.especial === 'patata_caliente' ? 'rival' : 'yo'; selUID = o.uid; G.selected = o.uid; try { await playCardBanca(); } finally { IA8.pref = null; } return; }
    }
  }
  if (!G.robado) { doRobar(); return; }
  if (p.puesto && p.puesto._charry !== undefined && (p.ferlaner || 0) >= 2 && !IA8.hechos.has('charry')) { IA8.hechos.add('charry'); await librarseCharry(); return; }
  const max = G.phase >= 3 ? 2 : 1;
  if (G.hechizoCount < max && !IA8.hechos.has('h' + G.hechizoCount) && IA8.rnd() < (G.dificultad === 'facil' ? 0.3 : 0.6)) {
    IA8.hechos.add('h' + G.hechizoCount);
    const hs = p.hand.filter(c => c.tipo_carta === 'hechizo'), h = hs[Math.floor(IA8.rnd() * hs.length)];
    if (h) { selUID = h.uid; G.selected = h.uid; await jugarHechizo(h.uid); return; }
  }
  if (H && ['turno', 'ambos'].includes(H.modo) && typeof H.usar === 'function' && habUsable(p.puesto) && !IA8.hechos.has('hab') && IA8.rnd() < 0.6) { IA8.hechos.add('hab'); await usarHabTurno(); return; }
  if (!IA8.hechos.has('inst') && IA8.rnd() < 0.2) { IA8.hechos.add('inst'); const i = p.hand.find(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect]); if (i) { await jugarInstantanea(pid, i.uid); return; } }
  if (!IA8.hechos.has('ataque') && p.puesto && !puedeAtacar(pid)) {   // puedeAtacar devuelve el motivo por el que NO se puede (o null)
    IA8.hechos.add('ataque');
    const { t, d } = _mejorObjetivo(pid);
    const atrevida = G.dificultad === 'facil' ? 0.35 : 0.15;
    if (t !== null && t !== undefined && (d > 0 || (d > -0.5 && IA8.rnd() < 0.45) || IA8.rnd() < atrevida)) { IA8.objetivo = t; doAtacar(); return; }
  }
  endTurn();
}
async function _iaCombate() {
  const ctx = G.combate; if (!ctx || ctx._enPreguntas) return;
  for (const side of ['a', 'b']) {
    const pid = side === 'a' ? ctx.atk : ctx.def; if (!esIA(pid) || ctx['_ia_' + side]) continue;
    ctx['_ia_' + side] = true;
    const c = G.players[pid].puesto, H = c && HABS[habId(c)];
    if (H && ['combate', 'ambos'].includes(H.modo) && typeof H.usar === 'function' && (H.roles || ['a', 'b']).includes(side) && habUsable(c) && (!H.disponible || H.disponible(c, pid, ctx)) && IA8.rnd() < 0.75) {
      IA8.ocupado = true; try { await usarHabCombate(side); } finally { IA8.ocupado = false; } return;
    }
  }
  const humano = ctx.atk === G.humano || ctx.def === G.humano;
  if (humano) return;   // si estás en el combate, lo lanzas tú con «¡Al combate!»
  if (!ctx._iaListo) { ctx._iaListo = performance.now(); return; }
  if (performance.now() - ctx._iaListo > _ritmo(1400)) { IA8.ocupado = true; try { await confirmarCombate(); } finally { IA8.ocupado = false; } }
}
async function _iaTick() {
  if (!modoIA() || IA8.ocupado || G.finished) return;
  if (typeof BATTLE !== 'undefined' && BATTLE.on) return;
  const ov = document.getElementById('overlay').style.display === 'flex';
  if (ov) {
    if (IA8.esperaHumano > 0 || _uiResolve) return;
    if (G.combate && document.querySelector('#modal .duel')) return _iaCombate();
    if (!turnoIA()) return;
    // carteles de la mesa (cambio de fase, avisos…) durante el turno de la IA: se cierran solos
    if (!IA8._cartel) { IA8._cartel = performance.now(); return; }
    if (performance.now() - IA8._cartel < _ritmo(1300)) return;
    IA8._cartel = 0;
    const bs = [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent);
    const b = bs.find(x => /primary|danger/.test(x.className) && !/cancel|cerrar|volver/i.test(x.textContent)) || bs.find(x => !/cancel|cerrar|volver/i.test(x.textContent)) || bs[0];
    if (b) b.click(); else closePoster();
    return;
  }
  IA8._cartel = 0;
  if (G._flujo || !turnoIA()) return;
  IA8.ocupado = true;
  const g0 = G;   // si mientras tanto se sale de la partida (G nuevo), el error de la jugada a medias no importa
  try { await _iaJugar(); } catch (e) { if (G === g0 && G.players) console.error('IA', e); } finally { IA8.ocupado = false; }
}
setInterval(() => { _iaTick(); }, Math.max(60, _ritmo(420)));

// ── Pasar turno con demasiadas cartas en la mano (p. ej. tras recuperar cartas del cementerio): primero se descarta ──
// Vale para todos los modos: antes «Pasar» solo decía «aún tienes demasiadas cartas» y no ofrecía descartar.
endTurn = (o => function () {
  if (G && G.players && G.robado && !G.discardMode) { const p = G.players[G.turn]; if (p && p.hand.length > handLimit(G.turn) && p.hand.some(c => c.tipo_carta !== 'corrupta')) { checkDiscard(G.turn); return; } }
  return o.apply(this, arguments);
})(endTurn);
window.endTurn = endTurn;

// ── La mesa vista desde tu asiento ──
camForPlayer = (o => function (pid) { return o.call(this, modoIA() && G.humano >= 0 ? G.humano : pid); })(camForPlayer);
renderActions = (o => function () {
  o.apply(this, arguments);
  if (!modoIA()) return;
  const ab = document.getElementById('ab'); if (!ab) return;
  if (turnoIA()) { ab.innerHTML = `<span class="m8-iaturno"><i></i>Juega ${esc(shortName(G.turn))} (${esc(G.personajesAsign[G.turn].name)})…</span><span class="sep"></span><button class="btn icon more" onclick="showMoreMenu()" title="Más opciones" aria-label="Más opciones">${ic('more')}</button>`; return; }
  ab.querySelectorAll('button').forEach(b => { const oc = b.getAttribute('onclick') || ''; if (/iniciarTrato|pickTratoTarget|showJoinModal|askReset/.test(oc)) b.remove(); });
})(renderActions);
pickAt = (o => function () { if (turnoIA()) return null; return o.apply(this, arguments); })(pickAt);
panelInstantaneas = (o => function (pid) { if (modoIA() && pid !== G.humano) return; return o.apply(this, arguments); })(panelInstantaneas);
// Contra la IA el panel de la izquierda son siempre los rivales (el que juega, resaltado) y el de abajo, siempre tú
renderRivals = (o => function () {
  if (!modoIA() || G.humano < 0) return o.apply(this, arguments);
  const t = G.turn; G.turn = G.humano;
  try { o.apply(this, arguments); } finally { G.turn = t; }
  const divs = document.querySelectorAll('#rivals .rb'); let k = 0;
  G.players.forEach((p, i) => {
    if (i === G.humano) return; const d = divs[k++]; if (!d) return;
    d.querySelectorAll('.rb-inst').forEach(b => b.remove());
    if (turnoIA()) d.querySelectorAll('.btn').forEach(b => b.remove());
    if (i === t) { d.classList.add('m8-enturno'); d.insertAdjacentHTML('beforeend', '<span class="m8-juega">juega</span>'); }
  });
})(renderRivals);
renderHUD = (o => function () {
  const r = o.apply(this, arguments);
  if (!modoIA() || G.humano < 0) return r;
  const h = G.humano, yo = G.players[h], per = G.personajesAsign && G.personajesAsign[h], own = document.getElementById('own'); if (!own || !yo) return r;
  const inst = turnoIA() ? yo.hand.filter(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect]).length : 0;
  own.style.setProperty('--pc', PC[h % 8]);
  const av = typeof avatarActual === 'function' && avatarActual(), avu = av && avatarURL(av);
  own.innerHTML = `${avu ? `<img class="m9-avmini" src="${avu}" alt="">` : ''}<span class="nm">${esc(shortName(h))}${per ? ` <em>${per.emoji} ${esc(per.name)}</em>` : ''}</span>
    <span class="k coin" title="Fichas Ferlaner">${ic('coin')}${yo.ferlaner}</span>
    <span class="k mug" title="Fichas de Trato">${ic('mug')}${yo.tratos}</span>
    <span class="k cards" title="Cartas en mano">${ic('cards')}${yo.hand.length}</span>
    ${yo.puesto ? `<span class="k fz" title="Fuerza de tu criatura">${ic('swords')}${fzEf(h)}</span>` : ''}
    ${inst ? `<button class="m8-instown" onclick="panelInstantaneas(${h})" title="Jugar una instantánea fuera de tu turno">⚡ ${inst}</button>` : ''}`;
  return r;
})(renderHUD);
showCombateModal = (o => function () {
  o.apply(this, arguments);
  if (!modoIA() || !G.combate) return;
  const ctx = G.combate, btn = [...document.querySelectorAll('#modal button')].find(b => /confirmarCombate/.test(b.getAttribute('onclick') || ''));
  if (!btn) return;
  if (ctx.def === G.humano) btn.insertAdjacentHTML('beforebegin', '<p class="m8-iatip">Te atacan. Si quieres, usa tu habilidad o una instantánea, y luego pulsa «¡Al combate!».</p>');
  else if (ctx.atk !== G.humano) { btn.disabled = true; btn.textContent = 'La IA resuelve el combate…'; }
})(showCombateModal);
window.renderHUD = renderHUD; window.camForPlayer = camForPlayer; window.renderActions = renderActions; window.pickAt = pickAt; window.panelInstantaneas = panelInstantaneas; window.renderRivals = renderRivals; window.showCombateModal = showCombateModal;

// ── Empezar una partida contra la IA ──
function _mazoCorto(n) {
  const fases = G.deck.filter(c => c.tipo_carta === 'fase'), resto = G.deck.filter(c => c.tipo_carta !== 'fase');
  if (resto.length <= n) return;
  const keep = resto.slice(-n);   // se roba por el final: estas son las de arriba
  if (fases[0]) keep.splice(Math.floor(keep.length * 0.62), 0, fases[0]);
  if (fases[1]) keep.splice(Math.floor(keep.length * 0.3), 0, fases[1]);
  G.deck = keep;
}
// puntos ganados en partida: suben el saldo y el total ganado (que desbloquea premios)
function colGanar(p) { COL.puntos = (COL.puntos || 0) + p; COL.stats.ganados = (COL.stats.ganados || 0) + p; }
function partidaIA({ rivales, escenario = 'terraza', yo, capitulo = null, mazo = 70, dificultad = 'normal' }) {
  const cartas = [yo].concat(rivales).map(n => PERSONAJES_CARTAS.find(p => p.name === n)).filter(Boolean);
  if (cartas.length < 2) return;
  M7.cerrar(); closePoster();
  setupState.numPlayers = cartas.length; setupState.finPartida = false;
  G = { persAsign: cartas, playerNames: [nombreJugador()].concat(rivales) };
  const escPrev = setupState.escenario; setupState.escenario = escenario;   // beginGame ya monta el escenario
  try { beginGame(Math.floor(Math.random() * cartas.length)); } finally { setupState.escenario = escPrev; }
  Object.assign(G, { modo: 'ia', humano: 0, dificultad, escenario, capitulo, iaOpts: { rivales, escenario, yo, capitulo, mazo, dificultad } });
  if (mazo) _mazoCorto(mazo);
  try { camForPlayer(0); render(); } catch (e) { }
  aplicarEscenario(escenario); introEscenario();   // ya se sabe tu asiento: el fondo del escenario queda enfrente
  try { saveGame && saveGame('ia'); } catch (e) { }
}
window.partidaIA = partidaIA;

// al continuar una partida guardada vuelven su escenario y su modo
resumeGame = (o => function () { const r = o.apply(this, arguments); try { aplicarEscenario((G && G.escenario) || 'terraza'); if (modoIA()) { camForPlayer(G.humano); render(); } } catch (e) { } return r; })(resumeGame);
window.resumeGame = resumeGame;

// ── Fin de partida: premios, progreso del modo historia y personajes nuevos ──
endGame = (o => function () {
  if (!modoIA()) return o.apply(this, arguments);
  if (G._premiosIA) return;   // la partida ya se cerró (p. ej. se acaba el mazo dos veces seguidas)
  G._premiosIA = true;
  const scores = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal);
  const win = scores.find(s => !s.corrupta) || scores[0], gana = win.i === G.humano, cap = G.capitulo ? HISTORIA.porId(G.capitulo) : null;
  const r = o.apply(this, arguments);
  COL.stats.prueba = Math.max(0, (COL.stats.prueba || 0) - 1);   // no es una partida de prueba
  COL.stats.ia = (COL.stats.ia || 0) + 1;
  const premios = [];
  if (gana) {
    COL.stats.iaGanadas = (COL.stats.iaGanadas || 0) + 1;
    if (cap) {
      const primera = !COL.historia.hechos[cap.id];
      COL.historia.hechos[cap.id] = Date.now();
      const pts = primera ? cap.puntos : 50; colGanar(pts); premios.push(`+${pts} 🏅`);
      if (primera) {
        const nuevos = HISTORIA.desbloquear(cap.personajes);
        nuevos.forEach(n => premios.push(`Nuevo personaje: ${n}`));
        if (cap.legendaria) { const L = POOL_POR_RAREZA.L[Math.floor(Math.random() * POOL_POR_RAREZA.L.length)]; COL.cartas[L.id] = (COL.cartas[L.id] || 0) + 1; premios.push(`Carta legendaria: ${L.name}`); }
      }
    } else { colGanar(100); premios.push('+100 🏅'); }
  } else { colGanar(20); premios.push('+20 🏅 por jugar'); }
  colGuardar();
  const m = document.getElementById('modal');
  if (m) {
    const btn = [...m.querySelectorAll('button')].find(b => /doReset/.test(b.getAttribute('onclick') || ''));
    const bloque = `<div class="m8-fin ${gana ? 'gana' : 'pierde'}"><b>${gana ? (cap ? `¡Capítulo superado: ${esc(cap.titulo)}!` : '¡Has ganado!') : (cap ? 'Esta vez no ha podido ser' : 'Ha ganado la IA')}</b>
      <div>${premios.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`;
    if (btn) {
      btn.insertAdjacentHTML('beforebegin', bloque);
      btn.outerHTML = `${cap && !gana ? `<button class="btn" onclick="closePoster();HISTORIA.jugar('${cap.id}')">Reintentar</button> ` : ''}<button class="btn primary big" onclick="closePoster();M7.salirFin()">Volver al menú</button>`;
    }
  }
  return r;
})(endGame);
window.endGame = endGame;

// ── Efectos retardados que llegan cuando ya se ha salido de la partida (menú, reintentar…): no hacen nada ──
fxSummon = (o => function (pid) { if (!G || !G.players || !slots[pid]) return; return o.apply(this, arguments); })(fxSummon);
fxAfinidad = (o => function (pid) { if (!G || !G.players || !slots[pid]) return; return o.apply(this, arguments); })(fxAfinidad);
_worldOfPuesto = (o => function (pid) { if (!slots[pid]) return v3(0, TABLE_TOP, 0); return o.apply(this, arguments); })(_worldOfPuesto);
