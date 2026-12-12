// ══════════════ v25 · MULTIJUGADOR EN LÍNEA: LA PARTIDA ══════════════
// El anfitrión juega una partida «contra la IA» normal (G.modo = 'ia', G.humano = 0) en la que algunos asientos son
// personas en otro móvil (G._red.as[pid].t === 'remoto'). Lo que decide un asiento remoto (las ventanas de ui.*, sus
// minijuegos de una persona) se le pregunta por Firebase; sus jugadas llegan como llamadas a las mismas funciones que usa
// la IA (doRobar, playCardBanca, attackTarget, endTurn…) y el anfitrión las hace en su nombre.
// El invitado tiene una copia de G que le manda el anfitrión (con G.humano = su asiento) y solo la pinta: sus botones,
// en vez de jugar, mandan la jugada. Así las reglas solo viven en un sitio y no hay dos partidas que se desincronicen.

// ── Quién decide: la IA ya no juega por los asientos remotos ──
esIA = (o => function (pid) { if (RED.modo === 'invitado') return false; return o.apply(this, arguments) && !esRemoto(pid); })(esIA);
window.esIA = esIA;
_iaJugar = (o => function () { if (RED.modo === 'invitado' || esRemoto(G.turn)) return; return o.apply(this, arguments); })(_iaJugar);
_iaTick = (o => function () { if (RED.modo === 'invitado') return; return o.apply(this, arguments); })(_iaTick);
RT23.persona = (o => function (pid) {
  if (RED.modo === 'invitado') return pid === G.humano;
  if (RED.modo === 'anfitrion' && RED.simula) return false;
  if (RED.modo === 'anfitrion' && esRemoto(pid)) return !RED.sinPersona;
  return o(pid);
})(RT23.persona);

// ── Ventanas de decisión: si son de un invitado, se le preguntan a él ──
['jugador', 'opcion', 'cartas', 'reto', 'aviso', 'tirada'].forEach(k => {
  const o = ui[k];
  ui[k] = function (opts) {
    if (RED.modo !== 'anfitrion' || !enRed25()) return o.call(ui, opts);
    const d = duenoUI();
    if (k === 'aviso' || k === 'tirada') alFeed25({ k, de: d, o: limpiaOpts25(k, opts) });
    if (esRemoto(d)) return pedir25(d, k, opts);
    if (k === 'reto' && d === G.humano) return UI_BASE.reto(opts);   // en línea, el anfitrión contesta sus retos (contra la IA los decide la suerte)
    return o.call(ui, opts);
  };
});
// los minijuegos de una sola persona se juegan en el móvil de esa persona
const FN25 = ['equilibrio23', 'dibujo23', 'insultos23', '_numero23', 'pregunta23'];
FN25.forEach(f => {
  const o = window[f]; if (typeof o !== 'function') return;
  window[f] = function (pid, ...a) {
    if (RED.modo === 'anfitrion' && enRed25() && esRemoto(pid) && !RED.sinPersona && !RT23.auto()) return pedir25(pid, 'fn', { f, a: [pid, ...a] });
    return o.apply(this, arguments);
  };
});
// los duelos en directo con alguien de otro móvil se simulan en la mesa (los dos lados «solos»)
['duelo23', 'cancion23'].forEach(f => {
  const o = window[f]; if (typeof o !== 'function') return;
  window[f] = async function (...a) {
    const lados = f === 'duelo23' ? [a[1], a[2]] : [a[0], a[1]];
    if (!(RED.modo === 'anfitrion' && enRed25() && lados.some(esRemoto))) return o.apply(this, a);
    const prev = RED.simula; RED.simula = true;
    try { return await o.apply(this, a); } finally { RED.simula = prev; }
  };
});
// en la votación de dibujos, los de otro móvil votan al azar; grabarse cantando solo se puede en la mesa
votarDibujos23 = (o => async function () {
  if (!(RED.modo === 'anfitrion' && enRed25())) return o.apply(this, arguments);
  const prev = RED.sinPersona; RED.sinPersona = true;
  try { return await o.apply(this, arguments); } finally { RED.sinPersona = prev; }
})(votarDibujos23);
grabar23 = (o => function (pid) { if (RED.modo === 'anfitrion' && esRemoto(pid)) return Promise.resolve(null); return o.apply(this, arguments); })(grabar23);
window.votarDibujos23 = votarDibujos23; window.grabar23 = grabar23;
function limpiaOpts25(k, opts) {
  const o = Object.assign({}, opts || {});
  if (k === 'opcion' || k === 'reto') o.opciones = (o.opciones || []).map(x => ({ label: x.label, cls: x.cls }));
  return JSON.parse(JSON.stringify(o, (kk, v) => typeof v === 'function' ? undefined : v));
}

// ── Anfitrión: preguntar a un invitado y esperar su respuesta ──
function pedir25(pid, k, opts) {
  const a = G._red.as[pid], uid = a && a.uid;
  if (!uid || !RED.ref) return Promise.resolve(k === 'aviso' || k === 'tirada' ? true : null);
  const id = ++RED.pideN, o = k === 'fn' ? opts : limpiaOpts25(k, opts);
  return new Promise(res => {
    RED.esperas[uid] = { id, k, opts, res, pid, t: Date.now() };
    RED.ref.child('pide/' + uid).set({ id, h: RED.hses, k, o: JSON.stringify(o) }).catch(e => console.warn('RED pide', e));
    pintaEspera25();
  });
}
function recibeRespuesta25(pid, uid, v) {
  const e = RED.esperas[uid];
  if (!v || !e || v.id !== e.id || v.h !== RED.hses) return;
  delete RED.esperas[uid];
  let r = null; try { r = JSON.parse(v.v); } catch (x) { }
  if ((e.k === 'opcion' || e.k === 'reto') && r !== null) { const op = (e.opts.opciones || [])[r]; r = op ? op.value : null; }
  if (e.k === 'cartas' && Array.isArray(r)) { const ok = new Set((e.opts.cartas || []).map(c => c.uid)); r = r.filter(u => ok.has(u)); }
  if (e.k === 'jugador' && r !== null && !(e.opts.opciones || []).includes(r)) r = null;
  RED.ref.child('pide/' + uid).remove().catch(() => { });
  RED.ref.child('resp/' + uid).remove().catch(() => { });
  pintaEspera25();
  e.res(r);
}
// si un asiento pasa a la IA mientras se le esperaba, contesta la IA
async function contestaIA25(uid) {
  const e = RED.esperas[uid]; if (!e) return;
  delete RED.esperas[uid];
  RED.ref && RED.ref.child('pide/' + uid).remove().catch(() => { });
  let r = null;
  try {
    if (e.k === 'aviso' || e.k === 'tirada') r = true;
    else if (e.k === 'reto') { const ops = (e.opts.opciones || []).filter(x => x && x.value !== undefined); r = ops.length ? ops[Math.floor(Math.random() * ops.length)].value : null; }
    else if (e.k === 'fn') { const prev = RED.sinPersona; RED.sinPersona = true; try { r = await window[e.opts.f](...e.opts.a); } finally { RED.sinPersona = prev; } }
    else r = await _iaDecide(e.k, e.opts, e.pid);
  } catch (x) { console.error(x); }
  pintaEspera25();
  e.res(r);
}

// ── Anfitrión: las jugadas de los invitados ──
const TURNO25 = ['playCardBanca', 'playHechizo', 'jugarHechizo', 'playInstantanea', 'doRobar', 'doDiscard', 'doAtacar', 'attackTarget', 'cancelAttack', 'endTurn',
  'usarHabTurno', 'librarseCharry', 'librarseRecaida', 'pasarPatata', 'ejecutarDescarte3', 'invocarJoseEscaleraReal', 'equiparObjeto', 'desequiparObjeto'];
const COMBATE25 = ['usarHabCombate', 'instEnCombate', 'chisteAhijado', 'confirmarCombate'];
const ACCIONES25 = TURNO25.concat(COMBATE25, ['jugarInstantanea']);
function recibeAcciones25(pid, uid, v) {
  if (!v) return;
  Object.keys(v).sort().forEach(k => {
    const id = uid + '/' + k; if (RED.vistas.has(id)) return; RED.vistas.add(id);
    RED.cola.push({ pid, uid, k, x: v[k] });
  });
  procesarCola25();
}
const libre25 = () => !_uiResolve && !Object.keys(RED.esperas).length && !(typeof BATTLE !== 'undefined' && BATTLE.on) && !(G && G._flujo) && !IA8.ocupado;
async function procesarCola25() {
  if (RED.procesando) return; RED.procesando = true;
  try {
    while (RED.cola.length && RED.modo === 'anfitrion') {
      if (!libre25()) { await sleep25(100); continue; }
      const it = RED.cola.shift();
      if (RED.ref) RED.ref.child('acc/' + it.uid + '/' + it.k).remove().catch(() => { });
      await ejecutar25(it);
    }
  } finally { RED.procesando = false; }
}
function permitido25(pid, f, a) {
  const c = G.combate;
  if (f === 'jugarInstantanea') return a[0] === pid;
  if (f === 'usarHabCombate' || f === 'chisteAhijado') return !!c && ((a[0] === 'a' && c.atk === pid) || (a[0] === 'b' && c.def === pid));
  if (f === 'instEnCombate') return !!c && a[0] === pid;
  if (f === 'confirmarCombate') return !!c && (c.atk === pid || c.def === pid);
  return TURNO25.includes(f) && G.turn === pid && !c;
}
async function ejecutar25({ pid, x }) {
  if (!G || !G.players || G.finished || !esRemoto(pid)) return;
  const f = x.f; let a = []; try { a = JSON.parse(x.a || '[]'); } catch (e) { }
  if (!Array.isArray(a)) a = [];
  if (f === 'chat') {
    RED.eco = pid;
    try { M10.decir(pid, String(a[0] || '').slice(0, 80), a[1] && typeof a[1].para === 'number' ? { para: a[1].para } : undefined); M10.respondeIA(String(a[0] || ''), a[1] || undefined); } finally { RED.eco = null; }
    return;
  }
  if (!permitido25(pid, f, a) || typeof window[f] !== 'function') { console.warn('RED: jugada no permitida', pid, f, a); RED.forzar = true; return; }
  const mano = G.players[pid].hand, sel = x.sel && mano.some(cc => cc.uid === x.sel) ? x.sel : null;
  RED.actor = pid; IA8.ocupado = true;
  try {
    if (TURNO25.includes(f)) { selUID = sel; G.selected = sel; }
    await conDueno(pid, () => window[f](...a));
  } catch (e) { console.error('RED jugada', f, e); }
  finally {
    RED.actor = null; IA8.ocupado = false;
    if (G && G.players && TURNO25.includes(f)) { selUID = null; G.selected = null; }
    RED.forzar = true; try { render(); } catch (e) { }
  }
}
// La IA y el chat no hablan por las personas de los otros móviles
M10.decir = (o => function (pid) {
  if (RED.modo === 'anfitrion' && enRed25() && esRemoto(pid) && RED.eco !== pid) return;
  if (RED.modo === 'invitado' && enRed25() && !RED.eco) { if (pid === G.humano) enviar25('chat', [arguments[1], arguments[2] || null]); return; }
  return o.apply(this, arguments);
})(M10.decir);
M10.respondeIA = (o => function () { if (RED.modo === 'invitado') return; return o.apply(this, arguments); })(M10.respondeIA);

// ── El combate: «¡Al combate!» espera a que estén listas las dos personas ──
confirmarCombate = (o => async function () {
  if (RED.modo !== 'anfitrion' || !enRed25() || !G.combate) return o.apply(this, arguments);
  const ctx = G.combate, quien = RED.actor !== null ? RED.actor : G.humano;
  if (quien !== ctx.atk && quien !== ctx.def) return;
  ctx._listos = ctx._listos || {}; ctx._listos[quien] = true;
  const humanos = [ctx.atk, ctx.def].filter(p => !esIAenRed25(p));
  if (!humanos.every(p => ctx._listos[p])) { RED.forzar = true; if (!_uiResolve) showCombateModal(); return; }
  return o.apply(this, arguments);
})(confirmarCombate);
_iaCombate = (o => async function () {
  if (RED.modo !== 'anfitrion' || !enRed25()) return o.apply(this, arguments);
  const ctx = G.combate; if (!ctx || ctx._enPreguntas) return;
  for (const side of ['a', 'b']) {
    const pid = side === 'a' ? ctx.atk : ctx.def; if (!esIA(pid) || ctx['_ia_' + side]) continue;
    ctx['_ia_' + side] = true;
    const c = G.players[pid].puesto, H = c && HABS[habId(c)];
    if (H && ['combate', 'ambos'].includes(H.modo) && typeof H.usar === 'function' && (H.roles || ['a', 'b']).includes(side) && habUsable(c) && (!H.disponible || H.disponible(c, pid, ctx)) && IA8.rnd() < 0.75) {
      IA8.ocupado = true; try { await usarHabCombate(side); } finally { IA8.ocupado = false; } return;
    }
  }
  if ([ctx.atk, ctx.def].some(p => !esIAenRed25(p))) return;   // hay una persona: lo lanza ella
  if (!ctx._iaListo) { ctx._iaListo = performance.now(); return; }
  if (performance.now() - ctx._iaListo > _ritmo(1400)) { IA8.ocupado = true; try { await confirmarCombate(); } finally { IA8.ocupado = false; } }
})(_iaCombate);
showCombateModal = (o => function () {
  if (RED.modo === 'invitado' && enRed25()) {
    if (G.finished || RED.finVisto) return;                       // ya está la pantalla final
    if (G.combate) G.combate._preguntado = true;                  // las preguntas previas las hace la mesa, no el invitado
  }
  const r = o.apply(this, arguments);
  if (enRed25()) ajustarDuelo25();
  return r;
})(showCombateModal);
window.showCombateModal = showCombateModal; window.confirmarCombate = confirmarCombate;
function ajustarDuelo25() {
  const ctx = G.combate; if (!ctx) return;
  const yo = G.humano, mio = yo === ctx.atk || yo === ctx.def;
  document.querySelectorAll('#modal button').forEach(b => {
    const oc = b.getAttribute('onclick') || ''; let m;
    if ((m = oc.match(/(?:usarHabCombate|chisteAhijado)\('([ab])'\)/))) { if ((m[1] === 'a' ? ctx.atk : ctx.def) !== yo) b.remove(); }
    else if ((m = oc.match(/instEnCombate\((\d+),/))) { if (+m[1] !== yo) b.remove(); }
  });
  document.querySelectorAll('#modal .cb-inst').forEach(d => { if (!d.querySelector('button')) d.remove(); });
  const btn = [...document.querySelectorAll('#modal button')].find(b => /confirmarCombate/.test(b.getAttribute('onclick') || ''));
  if (!btn) return;
  const humanos = [ctx.atk, ctx.def].filter(p => !esIAenRed25(p)), listos = ctx._listos || {};
  if (!mio) { btn.disabled = true; btn.innerHTML = `⚔️ Combate entre ${esc(shortName(ctx.atk))} y ${esc(shortName(ctx.def))}`; }
  else if (listos[yo]) { const f = humanos.filter(p => !listos[p]); btn.disabled = true; btn.innerHTML = `⏳ Esperando a ${f.map(p => esc(shortName(p))).join(' y ') || 'la mesa'}…`; }
  else if (humanos.length > 1) btn.insertAdjacentHTML('afterend', `<p class="pnote r25-nota">El combate empieza cuando los dos pulséis «¡Al combate!».</p>`);
}
// el choque de cartas también se ve en los otros móviles
showVSCombate = (o => function (A, B, fa, fb, vis) {
  if (RED.modo === 'anfitrion' && enRed25()) {
    try { alFeed25({ k: 'vs', o: { a: A && A.uid, b: B && B.uid, atk: A ? _ownerOf(A) : -1, def: B ? _ownerOf(B) : (G._vsDefPid ?? -1), fa, fb, vis, an: A && A.name, bn: B && B.name } }); } catch (e) { }
  }
  return o.apply(this, arguments);
})(showVSCombate);
window.showVSCombate = showVSCombate;
_iaAviso = (o => function (txt) { const r = o.apply(this, arguments); if (RED.modo === 'anfitrion' && enRed25()) alFeed25({ k: 'toast', o: { texto: String(txt) } }); return r; })(_iaAviso);

// ── Anfitrión: avisos para todos ──
function alFeed25(e) {
  if (RED.modo !== 'anfitrion' || !RED.ref) return;
  e.id = ++RED.feedSeq;
  RED.feed.push(e); if (RED.feed.length > 12) RED.feed.shift();
  RED.ref.child('feed').set({ s: e.id, h: RED.hses, l: JSON.stringify(RED.feed) }).catch(() => { });
  if ((e.k === 'aviso' || e.k === 'tirada') && esRemoto(e.de)) cartel25(e);
}

// ── Anfitrión: lo que ve cada invitado ──
function _reemplazo25(k, v) {
  if (k.startsWith('_fx')) return undefined;
  if (k === 'logs' && Array.isArray(v)) return v.slice(-60);
  if (k === 'rest' && typeof v === 'number') return Math.round(v / 5000) * 5000;
  return v;
}
function ocultar25(g, pid) {
  g.humano = pid; g.selected = null; g.attackModeVista = undefined;
  if (g.finished) return g;
  const back = c => ({ uid: c.uid, red: !!c.red, tipo_carta: 'oculta', name: '', emoji: '' });
  g.deck = (g.deck || []).map(back);
  (g.players || []).forEach((p, i) => { if (i !== pid) p.hand = (p.hand || []).map(back); });
  return g;
}
function publicar25() {
  if (RED.modo !== 'anfitrion' || !enRed25() || !RED.ref) return;
  let base; try { base = JSON.stringify(G, _reemplazo25); } catch (e) { return; }
  if (base === RED.ultimaBase && !RED.forzar) return;
  const forzado = RED.forzar; RED.ultimaBase = base; RED.forzar = false;
  const upd = {};
  G._red.as.forEach((a, pid) => {
    if (!a.uid || a.uid === RED.uid) return;
    const g = ocultar25(JSON.parse(base), pid), prev = RED.ultimaVista[a.uid] || (RED.ultimaVista[a.uid] = {});
    let n = 0;
    Object.keys(g).forEach(k => { let s = JSON.stringify(g[k]); if (s === undefined) s = 'null'; if (prev[k] !== s) { upd['vista/' + a.uid + '/g/' + k] = s; prev[k] = s; n++; } });
    Object.keys(prev).forEach(k => { if (!(k in g)) { upd['vista/' + a.uid + '/g/' + k] = null; delete prev[k]; n++; } });
    if (n || forzado) { upd['vista/' + a.uid + '/s'] = ++RED.seqVista; upd['vista/' + a.uid + '/h'] = RED.hses; }   // forzado: el invitado sabe que su jugada ya se ha mirado
  });
  if (Object.keys(upd).length) RED.ref.update(upd).catch(e => console.warn('RED vista', e && e.message));
  if (G.finished && RED.info && RED.info.estado !== 'fin') { RED.ref.child('info/estado').set('fin').catch(() => { }); try { localStorage.removeItem(LS_ANF25); } catch (e) { } }
}
setInterval(() => { try { publicar25(); } catch (e) { console.error('RED', e); } }, 150);

// ── Anfitrión: empezar la partida ──
function empezarRed25() {
  const I = RED.info; if (!I || !esAnf25() || I.estado !== 'espera') return;
  const js = jugadores25(), yo = js.find(j => j.uid === RED.uid); if (!yo) return;
  const remotos = js.filter(j => j.uid !== RED.uid && j.on);
  const usados = new Set(js.map(j => j.per).filter(Boolean));
  const libres = PERSONAJES_CARTAS.map(p => p.name).filter(n => !usados.has(n)).sort(() => Math.random() - 0.5);
  const per = j => (j.per && PERSONAJES_CARTAS.some(p => p.name === j.per)) ? j.per : libres.pop();
  const as = [{ t: 'anfitrion', uid: RED.uid, n: yo.n, per: per(yo) }]
    .concat(remotos.map(j => ({ t: 'remoto', uid: j.uid, n: j.n, per: per(j) })))
    .concat(Array.from({ length: Math.min(I.ias || 0, MAX25 - 1 - remotos.length) }, () => { const p = libres.pop(); return { t: 'ia', uid: null, n: p, per: p }; }));
  if (as.length < 2) { M7.aviso('Hace falta al menos otro jugador o una IA'); return; }
  const vistos = {}; as.forEach(a => { const k = a.n; vistos[k] = (vistos[k] || 0) + 1; if (vistos[k] > 1) a.n = `${a.n} ${vistos[k]}`; });
  const cartas = as.map(a => PERSONAJES_CARTAS.find(p => p.name === a.per));
  M7.cerrar(); closePoster();
  setupState.numPlayers = cartas.length; setupState.finPartida = false;
  G = { persAsign: cartas, playerNames: as.map(a => a.n) };
  const escPrev = setupState.escenario; setupState.escenario = I.esc || 'terraza';
  try { beginGame(Math.floor(Math.random() * cartas.length)); } finally { setupState.escenario = escPrev; }
  Object.assign(G, { modo: 'ia', humano: 0, dificultad: 'normal', escenario: I.esc || 'terraza', capitulo: null, _red: { sala: RED.sala, as: as.map(a => ({ t: a.t, uid: a.uid })) } });
  if ((I.mazo || 'corto') === 'corto') _mazoCorto(70);
  prepararAnfitrion25();
  try { camForPlayer(0); render(); } catch (e) { }
  aplicarEscenario(G.escenario); introEscenario();
  RED.ref.child('info').update({ estado: 'jugando', as: JSON.stringify(as.map(a => ({ t: a.t, uid: a.uid }))) });
  guardarRed25();
  addLog(`📱 Partida en línea · sala ${RED.sala}: ${as.map(a => a.t === 'ia' ? `🤖 ${a.n}` : a.n).join(', ')}`);
}
function prepararAnfitrion25() {
  RED.modo = 'anfitrion'; RED.hses = Math.random().toString(36).slice(2, 8);
  Object.assign(RED, { ultimaBase: '', ultimaVista: {}, seqVista: 0, feed: [], feedSeq: 0, esperas: {}, cola: [], vistas: new Set(), procesando: false, actor: null, forzar: true });
  G._red.as.forEach((a, pid) => {
    if (!a.uid || a.uid === RED.uid) return;
    RED.ref.child('pide/' + a.uid).remove().catch(() => { });
    oir25(RED.ref.child('acc/' + a.uid), v => recibeAcciones25(pid, a.uid, v));
    oir25(RED.ref.child('resp/' + a.uid), v => recibeRespuesta25(pid, a.uid, v));
  });
  pintaEspera25();
}
// asientos: si alguien se va, juega la IA por él; si vuelve, recupera su sitio
function revisaAsientos25() {
  if (RED.modo !== 'anfitrion' || !enRed25()) return;
  G._red.as.forEach((a, pid) => {
    if (!a.uid || a.uid === RED.uid) return;
    const j = RED.jug[a.uid] || {}, on = !!RED.con[a.uid];
    if (a.t === 'remoto' && j.fuera) tomarIA25(pid, 'se ha ido');
    else if (a.t === 'ia' && on && !j.fuera && !(IA8.ocupado && G.turn === pid)) {
      a.t = 'remoto'; addLog(`📱 ${pName(pid)} vuelve a jugar desde su móvil`); RED.forzar = true; try { render(); } catch (e) { }
    }
  });
}
function tomarIA25(pid, motivo = '') {
  const a = G._red && G._red.as[pid]; if (!a || a.t !== 'remoto') return;
  a.t = 'ia'; addLog(`🤖 La IA juega por ${pName(pid)}${motivo ? ` (${motivo})` : ''}`);
  if (a.uid) contestaIA25(a.uid);
  RED.forzar = true; pintaEspera25(); try { render(); } catch (e) { }
}
window.tomarIA25 = tomarIA25;
// el anfitrión guarda la partida en su móvil para poder seguirla si sale (o se le cierra el juego)
const _puedeGuardar25 = canSaveNow;
canSaveNow = (o => function () { if (G && G._red) return false; return o.apply(this, arguments); })(canSaveNow);
window.canSaveNow = canSaveNow;
clearSave = (o => function () { if (G && G._red) return; return o.apply(this, arguments); })(clearSave);
window.clearSave = clearSave;
function guardarRed25() {
  if (RED.modo !== 'anfitrion' || !enRed25() || G.finished) return;
  const r = G._red; let ok = false; G._red = null; try { ok = _puedeGuardar25(); } finally { G._red = r; }
  if (!ok) return;
  try { localStorage.setItem(LS_ANF25, JSON.stringify({ sala: RED.sala, ts: Date.now(), d: snapshotGame() })); } catch (e) { console.warn('RED: no se pudo guardar', e); }
}
nextTurn = (o => function () { const r = o.apply(this, arguments); if (RED.modo === 'anfitrion') setTimeout(guardarRed25, 0); return r; })(nextTurn);
window.nextTurn = nextTurn;
document.addEventListener('visibilitychange', () => { if (document.hidden && RED.modo === 'anfitrion') guardarRed25(); });
async function reanudarRed25() {
  const r = partidaAnfGuardada25(); if (!r) return;
  let db; try { db = await listo25(); } catch (e) { M7.aviso('Sin conexión: ' + e.message); return; }
  const info = (await db.ref('salas/' + r.sala + '/info').once('value')).val();
  if (!info || info.anf !== EL24.uid || info.estado === 'fin') { M7.aviso('Esa sala ya no existe'); try { localStorage.removeItem(LS_ANF25); } catch (e) { } M7.pinta(); return; }
  const d = r.d;
  M7.cerrar(); closePoster();
  clearCards(); COINS.count = 0; STANDS.count = 0; focusLight.intensity = 0;
  GAME_SEED = d.seed >>> 0; window.GAME_SEED = GAME_SEED; gRnd = _mkRnd(GAME_SEED); gRnd.setState(d.rng);
  G = d.G; G.selected = null; G._fxDeal = false; G._flujo = false;
  let mx = d.uidn | 0; JSON.stringify(G, (k, v) => { if (k === 'uid' && typeof v === 'string' && v[0] === 'k') mx = Math.max(mx, parseInt(v.slice(1), 36) || 0); return v; }); UIDN = mx;
  setupState.numPlayers = G.numPlayers; setupState.finPartida = !!(d.setup && d.setup.finPartida);
  selUID = null; buildBoard(G.numPlayers);
  camPrev = -1; _ferPrev = null; _tratoPrev = null; _lastPhase = G.phase; _lastFer = ''; _lastTr = '';
  aplicarEscenario(G.escenario || 'terraza');
  await entrarSala25(r.sala, 'anfitrion', { juego: true });
  prepararAnfitrion25();
  RED.ref.child('info/estado').set('jugando');
  try { camForPlayer(G.humano); } catch (e) { }
  addLog(`💾 Partida en línea reanudada — turno de ${pName(G.turn)}, ronda ${G.round}`);
  needRebuild = true; shadowsDirty = true; render();
}

// ── Invitado: recibe la mesa ──
function recibeVista25(v) {
  if (!v || !v.g) return;
  if (v.h !== RED.vistaH) { RED.vistaH = v.h; RED.vistaS = -1; }
  if (typeof v.s === 'number' && v.s <= RED.vistaS) return;
  RED.vistaS = v.s;
  const g = {};
  try { for (const k in v.g) g[k] = JSON.parse(v.g[k]); } catch (e) { console.warn('RED: vista rota', e); return; }
  if (!g.players || !g._red) return;
  const primera = RED.modo !== 'invitado' || !G || !G._red || !G.players;
  g.selected = selUID || null;
  G = g;
  if (primera) montarInvitado25(); else { needRebuild = true; try { render(); } catch (e) { } }
  chatInvitado25();
  sincronizarCombate25();
  if (G.finished && !RED.finVisto) { RED.finVisto = true; setTimeout(finInvitado25, 900); }
  pintaEspera25();
}
function montarInvitado25() {
  RED.modo = 'invitado';
  M7.cerrar(); closePoster();
  clearCards(); COINS.count = 0; STANDS.count = 0; focusLight.intensity = 0;
  setupState.numPlayers = G.numPlayers; selUID = null;
  buildBoard(G.numPlayers);
  camPrev = -1; _ferPrev = null; _tratoPrev = null; _lastPhase = G.phase; _lastFer = ''; _lastTr = '';
  aplicarEscenario(G.escenario || 'terraza'); introEscenario();
  try { camForPlayer(G.humano); } catch (e) { }
  RED.chatVisto = new Set((G._chat || []).map(m => m.t + ':' + m.p));
  needRebuild = true; shadowsDirty = true; render();
  M7.aviso(`📱 Estás en la mesa de la sala ${RED.sala}`);
}
// el invitado no juega: manda la jugada al anfitrión
function enviar25(f, a) {
  if (!RED.ref) return Promise.resolve();
  const k = Date.now().toString(36).padStart(9, '0') + (++RED.accSeq).toString(36).padStart(4, '0');
  RED.ref.child('acc/' + RED.uid + '/' + k).set({ f, a: JSON.stringify(a || []), sel: selUID || null }).catch(e => { console.warn('RED acc', e); M7.aviso('No se ha podido mandar la jugada'); });
  if (['playCardBanca', 'playHechizo', 'jugarHechizo', 'playInstantanea', 'jugarInstantanea'].includes(f)) { selUID = null; if (G) G.selected = null; const ci = document.getElementById('ci'); if (ci) ci.style.display = 'none'; needRebuild = true; }
  if (COMBATE25.includes(f)) RED.firmaDuelo = '';
  return Promise.resolve();
}
ACCIONES25.forEach(f => {
  const o = window[f]; if (typeof o !== 'function') return;
  window[f] = function (...a) { if (RED.modo === 'invitado' && enRed25()) return enviar25(f, a); return o.apply(this, a); };
});
// lo que en el invitado no debe pasar nunca (lo hace la mesa del anfitrión)
['nextTurn', 'explotaPatata23', 'policia23', 'checkDiscard', 'saveGame'].forEach(f => {
  const o = window[f]; if (typeof o !== 'function') return;
  window[f] = function () { if (RED.modo === 'invitado' && enRed25()) return; return o.apply(this, arguments); };
});
compruebaMeta24 = (o => function () { if (RED.modo === 'invitado' && enRed25()) { try { avisos9_24(); } catch (e) { } return false; } return o.apply(this, arguments); })(compruebaMeta24);
window.compruebaMeta24 = compruebaMeta24;
// una decisión que le toca al invitado
const FN_OK25 = new Set(FN25);
async function recibePide25(v) {
  if (!v || !v.id) { if (RED.rpcAbierto && _uiResolve) _uiPick(null); return; }
  const key = v.h + ':' + v.id; if (RED.rpcVisto === key) return;
  RED.rpcVisto = key;
  let o = {}; try { o = JSON.parse(v.o || '{}'); } catch (e) { }
  RED.rpcAbierto = true;
  let r = null;
  try {
    if (v.k === 'fn') { if (FN_OK25.has(o.f) && typeof window[o.f] === 'function') r = await window[o.f](...(o.a || [])); }
    else if (UI_BASE[v.k]) {
      if (v.k === 'opcion' || v.k === 'reto') o.opciones = (o.opciones || []).map((x, i) => ({ ...x, value: i }));
      if (_uiResolve) _uiPick(null);
      try { sfx.whoosh(); } catch (e) { }
      r = await UI_BASE[v.k](o);
    }
  } catch (e) { console.error('RED', e); r = null; }
  RED.rpcAbierto = false;
  if (RED.rpcVisto === key && RED.ref) RED.ref.child('resp/' + RED.uid).set({ id: v.id, h: v.h, v: JSON.stringify(r === undefined ? null : r) }).catch(() => { });
  sincronizarCombate25(true);
}
// la ventana del combate en el móvil del invitado
const dueloVisible25 = () => { const ov = document.getElementById('overlay'); return !!(ov && ov.style.display === 'flex' && document.querySelector('#modal .duel')); };
function sincronizarCombate25(forzar) {
  if (RED.modo !== 'invitado' || !G || !G.players || G.finished || RED.finVisto) return;   // con la partida acabada manda la pantalla final
  if (RED.rpcAbierto || _uiResolve || (typeof BATTLE !== 'undefined' && BATTLE.on)) return;
  const duel = dueloVisible25(), c = G.combate;
  if (c && G.players[c.atk] && G.players[c.def] && G.players[c.atk].puesto && G.players[c.def].puesto) {
    const firma = JSON.stringify([c, G.players[c.atk].puesto, G.players[c.def].puesto, G.players[G.humano].hand.map(x => x.uid)]);
    if (forzar || !duel || firma !== RED.firmaDuelo) { RED.firmaDuelo = firma; try { showCombateModal(); } catch (e) { console.error(e); } }
  } else if (duel) { RED.firmaDuelo = ''; closePoster(); }
}
// el chat de los demás
function chatInvitado25() {
  if (!RED.chatVisto) RED.chatVisto = new Set();
  (G._chat || []).forEach(m => {
    const k = m.t + ':' + m.p; if (RED.chatVisto.has(k)) return; RED.chatVisto.add(k);
    if (m.p === G.humano) return;
    RED.eco = true; const g0 = G;
    try { const x = JSON.parse(JSON.stringify(G._chat)); M10.decir(m.p, m.x, m.a !== null && m.a !== undefined ? { para: m.a } : undefined); if (G === g0) G._chat = x; } catch (e) { } finally { RED.eco = false; }
  });
}
// fin de la partida en el móvil del invitado: la misma pantalla final y sus ClubCamperas
function finInvitado25() {
  if (RED.modo !== 'invitado' || !G || !G.players) return;
  try { if (_uiResolve) _uiPick(null); closePoster(); ['_premiosIA', '_vic17', '_celebrado'].forEach(k => delete G[k]); G.finished = false; endGame(); } catch (e) { console.error(e); }
  try { localStorage.removeItem(LS_SALA25); } catch (e) { }
}

// ── Avisos de la mesa para quien no decide (todos los móviles) ──
function recibeFeed25(v) {
  if (!v || !v.l) { if (RED.feedVisto < 0) RED.feedVisto = 0; return; }   // sala sin avisos todavía: nada que saltarse
  let l = []; try { l = JSON.parse(v.l); } catch (e) { return; }
  if (v.h !== RED.feedH) { RED.feedH = v.h; RED.feedVisto = RED.feedVisto < 0 ? Math.max(0, ...l.map(e => e.id)) : 0; if (RED.feedVisto) return; }
  if (RED.modo !== 'invitado') { RED.feedVisto = Math.max(RED.feedVisto, ...l.map(e => e.id)); return; }
  l.filter(e => e.id > RED.feedVisto).forEach(e => {
    RED.feedVisto = Math.max(RED.feedVisto, e.id);
    if ((e.k === 'aviso' || e.k === 'tirada') && e.de === G.humano) return;   // esa la contesta él
    if (e.k === 'toast') { M7.aviso(e.o.texto); return; }
    if (e.k === 'vs') { vsInvitado25(e.o); return; }
    cartel25(e);
  });
}
function vsInvitado25(o) {
  if (G.finished || RED.finVisto) return;
  const A = G.players[o.atk] && G.players[o.atk].puesto, B = o.def >= 0 && G.players[o.def] && G.players[o.def].puesto;
  if (A && A.uid === o.a && (!o.b || (B && B.uid === o.b)) && !(typeof BATTLE !== 'undefined' && BATTLE.on)) {
    if (!o.b) G._vsDefPid = o.def;
    if (dueloVisible25()) closePoster();
    try { showVSCombate(A, o.b ? B : null, o.fa, o.fb, o.vis, () => { needRebuild = true; sincronizarCombate25(true); }); return; } catch (e) { console.error(e); }
  }
  const quien = o.vis === 'a' ? o.an : o.vis === 'b' ? o.bn : null;
  cartel25({ k: 'aviso', o: { kick: 'Combate', emoji: '⚔️', titulo: `${o.an || '?'} (${o.fa}) contra ${o.bn || 'nadie'}${o.b ? ` (${o.fb})` : ''}`, texto: quien ? `Gana ${esc(quien)}` : 'Empate' } });
}
const CARTELES25 = [];
function cartel25(e) {
  CARTELES25.push(e); if (CARTELES25.length > 4) CARTELES25.splice(0, CARTELES25.length - 4);
  if (!cartel25.on) sigCartel25();
}
function sigCartel25() {
  const e = CARTELES25.shift(); let el = document.getElementById('c25');
  if (!e) { cartel25.on = false; if (el) el.classList.remove('ver'); return; }
  cartel25.on = true;
  if (!el) { el = document.createElement('div'); el.id = 'c25'; el.onclick = () => { clearTimeout(cartel25.t); sigCartel25(); }; document.body.appendChild(el); }
  const o = e.o || {}, quien = typeof e.de === 'number' && G && G.players && G.players[e.de] ? `<span class="ui-who" style="--pc:${PC[e.de % 8]}">${esc(shortName(e.de))}</span> · ` : '';
  let extra = '';
  if (e.k === 'tirada' && Array.isArray(o.resultados)) extra = `<div class="c25-tir">${o.resultados.map(r => `<span>${o.tipo === 'moneda' ? (r ? 'CARA' : 'CRUZ') : o.tipo === 'especial' ? (r ? '+' : '−') : (DADO[r - 1] || '') + ' ' + r}</span>`).join('')}</div>${o.nota ? `<p>${o.nota}</p>` : ''}`;
  el.innerHTML = `<small>${quien}${esc(o.kick || (e.k === 'tirada' ? 'Tirada' : 'Aviso'))}</small><b>${o.emoji || ''} ${esc(o.titulo || '')}</b>${o.texto ? `<p>${o.texto}</p>` : ''}${extra}`;
  el.classList.remove('ver'); void el.offsetWidth; el.classList.add('ver');
  clearTimeout(cartel25.t); cartel25.t = setTimeout(sigCartel25, CARTELES25.length > 1 ? 1600 : 2600);
}
function avisoRed25(titulo, texto) {
  try {
    if (_uiResolve) _uiPick(null);
    openPoster(`<div class="pk">Partida en línea</div><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><button class="btn primary" onclick="closePoster();RED25.fuera()">Volver al menú</button>`);
  } catch (e) { }
}

// ── Avisos fijos: a quién se espera, quién se ha desconectado ──
function pintaEspera25() {
  let el = document.getElementById('r25-espera');
  const off = () => { if (el) el.remove(); };
  if (!enRed25() || !RED.modo || G.finished) return off();
  let html = '';
  if (RED.modo === 'anfitrion') {
    const esp = Object.values(RED.esperas)[0];
    const pid = esp ? esp.pid : (esRemoto(G.turn) ? G.turn : -1);
    const a = pid >= 0 && G._red.as[pid], on = a && a.uid && RED.con[a.uid];
    if (pid >= 0 && (esp || !on)) {
      html = `${on ? '⏳' : '📴'} ${esp ? 'Esperando a' : 'Juega'} <b style="color:${PC[pid % 8]}">${esc(shortName(pid))}</b>${on ? (esp ? '…' : ' en su móvil…') : ' · se ha desconectado'}`
        + (on ? '' : ` <button onclick="tomarIA25(${pid},'desconectado')">🤖 Que juegue la IA</button>`);
    }
  } else if (RED.modo === 'invitado') {
    const I = RED.info || {}, on = I.anf && RED.con[I.anf];
    if (I.estado === 'pausa' || (I.anf && !on)) html = `⏸️ <b>${esc(shortName(0))}</b> (la mesa) ha salido. La partida sigue cuando vuelva.`;
  }
  if (!html) return off();
  if (!el) { el = document.createElement('div'); el.id = 'r25-espera'; document.body.appendChild(el); }
  if (el.innerHTML !== html) el.innerHTML = html;
}
setInterval(() => { try { if (RED.modo === 'anfitrion') revisaAsientos25(); if (RED.modo) pintaEspera25(); } catch (e) { } }, 1000);
// en el panel de rivales: 📱 juega desde su móvil · 🤖 la IA
renderRivals = (o => function () {
  const r = o.apply(this, arguments);
  if (!enRed25()) return r;
  const divs = document.querySelectorAll('#rivals .rb'); let k = 0;
  G.players.forEach((p, i) => {
    if (i === G.humano) return; const d = divs[k++]; if (!d) return;
    const a = G._red.as[i] || {}, ic_ = a.t === 'ia' ? '🤖' : a.t === 'anfitrion' ? '🏠' : (RED.modo === 'anfitrion' && a.uid && !RED.con[a.uid]) ? '📴' : '📱';
    const nm = d.querySelector('.rb-n'); if (nm && !d.querySelector('.r25-ic')) nm.insertAdjacentHTML('afterbegin', `<span class="r25-ic" title="${a.t === 'ia' ? 'Juega la IA' : a.t === 'anfitrion' ? 'El anfitrión (su móvil hace de mesa)' : 'Juega desde su móvil'}">${ic_}</span>`);
  });
  return r;
})(renderRivals);
window.renderRivals = renderRivals;

// ── Menú dentro de la partida: sin reiniciar; salir pausa (anfitrión) o deja el sitio a la IA (invitado) ──
showMoreMenu = (o => function () {
  o.apply(this, arguments);
  if (!enRed25()) return;
  document.querySelectorAll('#modal button').forEach(b => { const oc = b.getAttribute('onclick') || ''; if (/reiniciarIA|askReset|showJoinModal/.test(oc)) b.remove(); });
})(showMoreMenu);
window.showMoreMenu = showMoreMenu;
M9.salirPartida = (o => function () {
  if (!enRed25() || !RED.modo) return o.apply(this, arguments);
  if (G.finished) { RED25.fuera(); return; }
  if (RED.modo === 'anfitrion') openPoster(`<div class="pk">Partida en línea · sala ${esc(RED.sala || '')}</div><h2>¿Salir de la partida?</h2>
    <p>Tu móvil hace de mesa. Si sales, la partida se queda en pausa para todos y puedes seguirla desde <b>Multijugador</b>.</p>
    <div class="m18-salir"><button class="btn" onclick="closePoster()">Seguir jugando</button> <button class="btn primary" onclick="closePoster();RED25.pausar()">Pausar y salir</button></div>
    <div class="m18-aband"><button class="btn danger" onclick="closePoster();RED25.terminar()">🏳️ Terminar la partida para todos<small>Se cierra la sala y no cuenta para nadie</small></button></div>`);
  else openPoster(`<div class="pk">Partida en línea · sala ${esc(RED.sala || '')}</div><h2>¿Salir de la partida?</h2>
    <p>Si sales, la IA jugará por ti. Mientras la partida siga, puedes volver a tu sitio desde <b>Multijugador</b>.</p>
    <button class="btn" onclick="closePoster()">Seguir jugando</button> <button class="btn danger" onclick="closePoster();RED25.irse()">Salir</button>`);
})(M9.salirPartida);
Object.assign(RED25, {
  pausar() { guardarRed25(); const ref = RED.ref; if (ref) ref.child('info/estado').set('pausa').catch(() => { }); callar25(); RED.modo = null; RED.sala = null; RED.ref = null; M7.salirFin(); },
  terminar() { const ref = RED.ref; try { localStorage.removeItem(LS_ANF25); localStorage.removeItem(LS_SALA25); } catch (e) { } if (G && G.players) G._abandonada = true; RED.modo = null; callar25(); if (ref) ref.child('info/estado').set('fin').then(() => setTimeout(() => ref.remove().catch(() => { }), 3000)).catch(() => { }); RED.sala = null; RED.ref = null; M7.salirFin(); M7.aviso('Partida terminada'); },
  irse() { const ref = RED.ref, uid = RED.uid; if (ref) { ref.child('jug/' + uid + '/fuera').set(true).catch(() => { }); ref.child('con/' + uid).remove().catch(() => { }); } RED.modo = null; callar25(); RED.sala = null; RED.ref = null; M7.salirFin(); },
  fuera() {
    const ref = RED.ref, anf = RED.modo === 'anfitrion', fin = G && G.finished;
    RED.modo = null; callar25();
    if (anf && ref && fin) setTimeout(() => ref.remove().catch(() => { }), 20000);   // los demás ya tienen el final
    try { localStorage.removeItem(LS_SALA25); if (anf) localStorage.removeItem(LS_ANF25); } catch (e) { }
    RED.sala = null; RED.ref = null; M7.salirFin();
  },
});
// la pantalla final dice quién ha ganado (en línea no gana «la IA») y «Volver al menú» también cierra la sala
endGame = (o => function () {
  const r = o.apply(this, arguments);
  if (enRed25()) try {
    const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal), win = sc.find(x => !x.corrupta) || sc[0];
    const b = document.querySelector('#modal .m8-fin b'); if (b && win && win.i !== G.humano) b.textContent = `Ha ganado ${shortName(win.i)}`;
    const pk = document.querySelector('#modal .pk'); if (pk && RED.sala) pk.textContent = `Partida en línea · sala ${RED.sala}`;
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
M7.salirFin = (o => function () { if (RED.modo && G && G.finished) { RED25.fuera(); return; } return o.apply(this, arguments); })(M7.salirFin);
