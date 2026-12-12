// ══════════════ v25 · MULTIJUGADOR EN LÍNEA: SALAS CON CÓDIGO ══════════════
// Quien crea la sala es el anfitrión: su móvil hace de mesa (lleva el mazo, las reglas y la IA) y a cada invitado le
// manda lo que ve desde su sitio (sin las manos de los demás ni el mazo). Los invitados mandan sus jugadas y el
// anfitrión las hace como si fueran suyas. Todo pasa por Firebase (Realtime Database), el mismo proyecto que «en línea».
//   salas/<código>/info          estado de la sala (espera · jugando · pausa · fin), anfitrión, escenario, mazo, IAs
//   salas/<código>/jug/<uid>     quién está en la sala (nombre, título, personaje elegido)
//   salas/<código>/con/<uid>     conectado ahora mismo (se borra solo al cerrar el juego)
//   salas/<código>/vista/<uid>   lo que ve cada invitado (solo lo lee él)
//   salas/<código>/pide/<uid>    una decisión que le toca a ese invitado (elegir, responder, minijuego…)
//   salas/<código>/resp/<uid>    su respuesta
//   salas/<código>/acc/<uid>     sus jugadas (robar, poner carta, atacar…), en orden
//   salas/<código>/feed          avisos, tiradas y combates para que los vean todos
//   solicitudes/<uid>/<de>       invitaciones a una sala (desde la lista de «en línea»)

const RED = {
  modo: null,            // null · 'anfitrion' · 'invitado' (solo mientras hay partida en línea)
  rol: null, sala: null, ref: null, uid: null,
  info: null, jug: {}, con: {}, oyentes: [], hses: '',
  // anfitrión
  ultimaBase: '', ultimaVista: {}, seqVista: 0, feed: [], feedSeq: 0, esperas: {}, cola: [], vistas: new Set(),
  procesando: false, actor: null, pideN: 0, forzar: false, sinPersona: false,
  // invitado
  vistaS: -1, vistaH: '', rpcVisto: '', rpcAbierto: false, accSeq: 0, feedVisto: -1, feedH: '', finVisto: false,
  firmaDuelo: '', chatVisto: null, solOn: false, solVistas: new Set(),
};
window.RED = RED;
const MAX25 = 6;
const ALFA25 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LS_SALA25 = 'cdc_red25', LS_ANF25 = 'cdc_red25_anf';
const sleep25 = ms => new Promise(r => setTimeout(r, ms));
const TS25 = () => firebase.database.ServerValue.TIMESTAMP;
const enRed25 = () => !!(G && G.players && G._red);
const esRemoto = pid => !!(G && G._red && G._red.as && G._red.as[pid] && G._red.as[pid].t === 'remoto');
const esIAenRed25 = pid => !!(G && G._red && G._red.as && G._red.as[pid] && G._red.as[pid].t === 'ia');
window.esRemoto = esRemoto;

// ── Firebase listo (el mismo que el contador «en línea») ──
async function listo25() {
  if (!cfg24()) throw new Error('El juego no tiene configurado Firebase');
  iniciarEnLinea24();
  const t0 = Date.now();
  while (!EL24.listo && Date.now() - t0 < 15000) { if (!EL24.iniciando && EL24.error) break; await sleep25(100); }
  if (!EL24.listo || !EL24.db) throw new Error(EL24.error || 'No se ha podido conectar');
  return EL24.db;
}
function oir25(ref, fn) {
  const cb = s => { try { fn(s.val()); } catch (e) { console.error('RED', e); } };
  ref.on('value', cb, e => console.warn('RED: no se puede leer', e && e.message));
  RED.oyentes.push(() => { try { ref.off('value', cb); } catch (e) { } });
}
function callar25() { RED.oyentes.splice(0).forEach(f => f()); }
const nombreRed25 = () => String(nombreJugador() || 'Invitado').slice(0, 24);
function tituloRed25() { try { return String(tituloActual() || '').slice(0, 40); } catch (e) { return ''; } }
function codigoNuevo25() { let c = ''; for (let i = 0; i < 5; i++) c += ALFA25[Math.floor(Math.random() * ALFA25.length)]; return c; }
const limpiaCod25 = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

// ── Crear sala, unirse, salir ──
async function crearSala25() {
  const db = await listo25();
  let cod = codigoNuevo25();
  for (let n = 0; n < 6 && (await db.ref('salas/' + cod + '/info').once('value')).exists(); n++) cod = codigoNuevo25();
  await db.ref('salas/' + cod + '/info').set({ anf: EL24.uid, estado: 'espera', t: TS25(), v: 'v25', esc: (COL && COL.escenario) || setupState.escenario || 'terraza', mazo: 'corto', ias: 0 });
  await entrarSala25(cod, 'anfitrion');
  return cod;
}
async function unirseSala25(cod) {
  cod = limpiaCod25(cod);
  if (cod.length < 4) { M7.aviso('Escribe el código de la sala'); return false; }
  const db = await listo25();
  const info = (await db.ref('salas/' + cod + '/info').once('value')).val();
  if (!info) { M7.aviso('No hay ninguna sala con ese código'); return false; }
  if (info.anf === EL24.uid) { await entrarSala25(cod, 'anfitrion'); return true; }
  const yo = (await db.ref('salas/' + cod + '/jug/' + EL24.uid).once('value')).val();
  const asientos = (() => { try { return JSON.parse(info.as || '[]'); } catch (e) { return []; } })();
  if (info.estado === 'fin') { M7.aviso('Esa partida ya ha terminado'); return false; }
  if (info.estado !== 'espera' && !asientos.some(a => a.uid === EL24.uid)) { M7.aviso('Esa partida ya ha empezado'); return false; }
  if (info.estado === 'espera' && !yo) {
    const jug = (await db.ref('salas/' + cod + '/jug').once('value')).val() || {};
    if (Object.keys(jug).length + (info.ias || 0) >= MAX25) { M7.aviso(`La sala está llena (${MAX25} como mucho)`); return false; }
  }
  await entrarSala25(cod, 'invitado');
  return true;
}
async function entrarSala25(cod, rol, { juego = false } = {}) {
  callar25();
  const db = EL24.db;
  Object.assign(RED, { rol, sala: cod, ref: db.ref('salas/' + cod), uid: EL24.uid, info: null, jug: {}, con: {}, vistaS: -1, vistaH: '', rpcVisto: '', feedVisto: -1, feedH: '', finVisto: false, chatVisto: null });
  try { localStorage.setItem(LS_SALA25, JSON.stringify({ sala: cod, rol, t: Date.now() })); } catch (e) { }
  const yo = RED.ref.child('jug/' + RED.uid), prev = (await yo.once('value')).val() || {};
  await yo.set({ n: nombreRed25(), ti: tituloRed25(), per: prev.per || '', t: prev.t || TS25() });
  const con = RED.ref.child('con/' + RED.uid);
  const conecta = () => { con.onDisconnect().remove().then(() => con.set(true)).catch(() => { }); };
  oir25(db.ref('.info/connected'), v => { if (v === true) conecta(); });
  oir25(RED.ref.child('info'), v => { RED.info = v; cambioSala25(); });
  oir25(RED.ref.child('jug'), v => { RED.jug = v || {}; cambioSala25(); });
  oir25(RED.ref.child('con'), v => { RED.con = v || {}; cambioSala25(); });
  oir25(RED.ref.child('feed'), v => { try { recibeFeed25(v); } catch (e) { console.error(e); } });
  if (rol === 'invitado') {
    oir25(RED.ref.child('vista/' + RED.uid), v => recibeVista25(v));
    oir25(RED.ref.child('pide/' + RED.uid), v => recibePide25(v));
  }
  if (!juego) M7.ir('sala');
}
// Salir de la sala de espera (o dejar de escuchar una que ya no existe)
async function salirSala25({ borrar = true, silencioso = false } = {}) {
  const ref = RED.ref, uid = RED.uid, anf = RED.info && RED.info.anf === uid, rol = RED.rol;
  callar25();
  Object.assign(RED, { modo: null, rol: null, sala: null, ref: null, info: null, jug: {}, con: {} });
  try { localStorage.removeItem(LS_SALA25); } catch (e) { }
  if (ref && borrar) {
    try { await ref.child('con/' + uid).remove(); } catch (e) { }
    if (anf) { try { await ref.child('info/estado').set('fin'); await ref.remove(); } catch (e) { } }
    else if (rol) { try { await ref.child('jug/' + uid).remove(); } catch (e) { } }
  }
  if (!silencioso && M7.abierto()) { M7.pila = ['inicio', 'multi']; M7.pinta(); }
}
// errores de Firebase en cristiano (sobre todo: faltan las reglas nuevas de las salas)
function msgRed25(e) {
  const t = String((e && (e.code || e.message)) || e || '').toLowerCase();
  if (/permission|denied/.test(t)) return 'Faltan las reglas nuevas de las salas en Firebase (Realtime Database → Reglas)';
  return 'No se ha podido conectar con la sala: ' + ((typeof errorLegible24 === 'function' && errorLegible24(e)) || t);
}
window.RED25 = {
  async crear() { try { await crearSala25(); } catch (e) { console.warn('RED', e); M7.aviso(msgRed25(e)); } },
  async unirse(c) { try { await unirseSala25(c); } catch (e) { console.warn('RED', e); M7.aviso(msgRed25(e)); } },
  salir() { salirSala25(); },
  copiar() { const c = RED.sala; if (!c) return; try { navigator.clipboard.writeText(c); M7.aviso('Código copiado: ' + c); } catch (e) { M7.aviso('El código es ' + c); } },
  per(n) {
    if (!RED.ref) return;
    if (n && Object.entries(RED.jug).some(([u, j]) => u !== RED.uid && j.per === n)) { M7.aviso('Ese personaje ya lo ha cogido otro'); return; }
    RED.ref.child('jug/' + RED.uid + '/per').set(n || '');
  },
  ia(d) { if (!esAnf25()) return; const n = Math.max(0, Math.min(MAX25 - Object.keys(RED.jug).length, ((RED.info && RED.info.ias) || 0) + d)); RED.ref.child('info/ias').set(n); },
  esc(k) { if (!esAnf25()) return; if (!escenarioLibre(k)) { M9.bloqueado('esc_' + k, 'sala'); return; } RED.ref.child('info/esc').set(k); },
  mazo(m) { if (esAnf25()) RED.ref.child('info/mazo').set(m); },
  invitar() { try { panelEnLinea24(); } catch (e) { } },
  empezar() { empezarRed25(); },
  continuar() { reanudarRed25(); },
  volver() { const r = salaGuardada25(); if (r) RED25.unirse(r.sala); },
  olvidar() { try { localStorage.removeItem(LS_SALA25); localStorage.removeItem(LS_ANF25); } catch (e) { } M7.pinta(); },
};
const esAnf25 = () => !!(RED.info && RED.uid && RED.info.anf === RED.uid);

// ── Algo ha cambiado en la sala ──
function cambioSala25() {
  const I = RED.info;
  if (!I && RED.sala && RED.ref) {   // la sala ya no existe
    if (RED.modo === 'invitado') { callar25(); if (G && G.players && !G.finished) avisoRed25('🚪 La sala se ha cerrado', 'El anfitrión ha terminado la partida.'); return; }
    if (RED.modo !== 'anfitrion') { salirSala25({ borrar: false }); if (M7.abierto()) M7.aviso('La sala se ha cerrado'); }
    return;
  }
  if (RED.modo === 'anfitrion') { revisaAsientos25(); pintaEspera25(); return; }
  if (RED.modo === 'invitado') {
    if (I && I.estado === 'fin') setTimeout(() => { if (RED.modo === 'invitado' && RED.info && RED.info.estado === 'fin' && G && G.players && !G.finished) avisoRed25('🏁 Partida terminada', 'El anfitrión ha terminado la partida.'); }, 2500);
    pintaEspera25(); return;
  }
  if (M7.abierto() && M7.pila[M7.pila.length - 1] === 'sala') M7.pinta();
}
function jugadores25() {
  const I = RED.info || {};
  return Object.entries(RED.jug || {}).map(([uid, j]) => ({ uid, ...j, anf: uid === I.anf, on: !!RED.con[uid] }))
    .sort((a, b) => (b.anf - a.anf) || ((a.t || 0) - (b.t || 0)));
}

// ── Página de la sala (en el menú) ──
M7.p_sala = function () {
  const I = RED.info, cod = RED.sala;
  if (!cod) return `<div class="m7-sec"><p class="m7-p">No estás en ninguna sala.</p><button class="btn" onclick="M7.ir('multi')">Volver</button></div>`;
  if (!I) return `<div class="m7-sec"><p class="m7-p">Conectando con la sala ${esc(cod)}…</p></div>`;
  const anf = esAnf25(), js = jugadores25(), ias = I.ias || 0, n = js.length + ias, empezada = I.estado !== 'espera';
  const yo = RED.jug[RED.uid] || {}, cogidos = new Set(js.filter(j => j.uid !== RED.uid).map(j => j.per).filter(Boolean));
  const fila = j => `<li class="${j.on ? 'on' : 'off'}${j.uid === RED.uid ? ' yo' : ''}"><span class="r25-av">${esc(String(j.n || '?').charAt(0).toUpperCase())}</span>
      <div><b>${esc(j.n || 'Invitado')}${j.uid === RED.uid ? ' <small>(tú)</small>' : ''}${j.anf ? ' <em>anfitrión</em>' : ''}</b>
      <small>${j.per ? esc(j.per) : 'Personaje al azar'}${j.ti ? ' · ' + esc(j.ti) : ''}${j.on ? '' : ' · desconectado'}</small></div><i class="r25-pt"></i></li>`;
  const filaIA = i => `<li class="ia"><span class="r25-av">🤖</span><div><b>IA ${i + 1}</b><small>Personaje al azar</small></div>${anf ? `<button class="r25-x" onclick="RED25.ia(-1)" aria-label="Quitar IA">✕</button>` : ''}</li>`;
  const pers = PERSONAJES_CARTAS.map(p => `<button class="r25-per${yo.per === p.name ? ' on' : ''}" ${cogidos.has(p.name) ? 'disabled' : ''} onclick="RED25.per('${esc(p.name)}')">${p.emoji} ${esc(p.name)}</button>`).join('');
  const escs = Object.entries(ESCENARIOS).map(([k, e]) => { const ok = escenarioLibre(k); return `<button class="m8-esc${k === I.esc ? ' on' : ''}${ok ? '' : ' bloq'}" ${anf ? `onclick="RED25.esc('${k}')"` : 'disabled'}><span>${ok ? (e.emoji || '') : '🔒'}</span><b>${esc(e.nombre)}</b></button>`; }).join('');
  return `<div class="m7-sec r25-sala">
    <div class="r25-cod"><small>Código de la sala</small><b>${esc(cod)}</b><button class="btn sm" onclick="RED25.copiar()">Copiar</button></div>
    <p class="m7-p">${anf ? 'Pásales este código a tus amigos: lo escriben en <b>Multijugador → Unirse con código</b>. También puedes invitar a quien esté en línea.' : `Estás en la sala de <b>${esc((js.find(j => j.anf) || {}).n || 'el anfitrión')}</b>.`}</p>
    ${anf && !empezada ? `<button class="btn" onclick="RED25.invitar()">📨 Invitar a alguien en línea</button>` : ''}
    <h3>Jugadores <small>${n} de ${MAX25}</small></h3>
    <ul class="r25-jug">${js.map(fila).join('')}${Array.from({ length: ias }, (_, i) => filaIA(i)).join('')}</ul>
    ${anf && !empezada && n < MAX25 ? `<button class="btn" onclick="RED25.ia(1)">🤖 Añadir una IA</button>` : ''}
    ${!empezada ? `<h3>Tu personaje</h3><div class="r25-pers"><button class="r25-per${!yo.per ? ' on' : ''}" onclick="RED25.per('')">🎲 Al azar</button>${pers}</div>` : ''}
    <h3>La mesa</h3>
    ${anf ? `<div class="m8-escs r25-escs">${escs}</div>
    <div class="r25-mazo">${['corto', 'completo'].map(m => `<button class="r25-per${(I.mazo || 'corto') === m ? ' on' : ''}" onclick="RED25.mazo('${m}')">${m === 'corto' ? '⚡ Mazo corto (70 cartas)' : '🃏 Mazo completo'}</button>`).join('')}</div>`
    : `<p class="m7-p r25-mesa">${(ESCENARIOS[I.esc] || {}).emoji || '🌙'} ${esc((ESCENARIOS[I.esc] || {}).nombre || 'La terraza del Club')} · ${(I.mazo || 'corto') === 'corto' ? '⚡ mazo corto (70 cartas)' : '🃏 mazo completo'}<br><small>Lo elige el anfitrión.</small></p>`}
    ${empezada ? `<p class="m7-p r25-esp">${(() => { try { return JSON.parse(I.as || '[]').some(a => a.uid === RED.uid); } catch (e) { return false; } })() ? '⏳ La partida ha empezado. Cargando la mesa…' : 'La partida ha empezado sin ti.'}</p>`
    : anf ? `<button class="btn primary big" onclick="RED25.empezar()" ${n >= 2 ? '' : 'disabled'}>Empezar la partida</button>${n < 2 ? '<p class="m7-nota">Hace falta al menos otro jugador o una IA.</p>' : ''}`
      : `<p class="m7-p r25-esp">⏳ Esperando a que el anfitrión empiece la partida…</p>`}
    <button class="btn" onclick="RED25.salir()">Salir de la sala</button>
    <p class="m7-nota">Cada uno juega en su móvil y decide lo suyo. Los duelos en directo (miradas, pulsos, canciones) se simulan; los tratos llegarán más adelante. El móvil del anfitrión hace de mesa: si lo cierra, la partida se pausa hasta que vuelva.</p>
  </div>`;
};
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  if (this.pila[this.pila.length - 1] === 'sala') { const h = this.el().querySelector('.m7-top h1'); if (h) h.textContent = RED.sala ? `Sala ${RED.sala}` : 'Sala en línea'; }
  return r;
})(M7.pinta);

// ── Multijugador: crear sala, unirse y volver a una partida ──
function salaGuardada25() { try { return JSON.parse(localStorage.getItem(LS_SALA25) || 'null'); } catch (e) { return null; } }
function partidaAnfGuardada25() { try { const r = JSON.parse(localStorage.getItem(LS_ANF25) || 'null'); return r && r.d && r.sala ? r : null; } catch (e) { return null; } }
function ticketRed25() {
  const a = partidaAnfGuardada25(), s = salaGuardada25();
  if (a) return `<div class="r25-ticket"><button class="ticket resume" onclick="RED25.continuar()"><span>▶</span><span><b>Continuar la partida en línea</b><small>Sala ${esc(a.sala)} · ${a.d.G.numPlayers} jugadores · ronda ${a.d.G.round} · ${_ago(a.ts)}</small></span></button><button class="r25-x" onclick="RED25.olvidar()" title="Olvidar esta partida">✕</button></div>`;
  if (s && s.rol === 'invitado' && !RED.sala) return `<div class="r25-ticket"><button class="ticket resume" onclick="RED25.volver()"><span>▶</span><span><b>Volver a la sala ${esc(s.sala)}</b><small>Si la partida sigue, vuelves a tu sitio</small></span></button><button class="r25-x" onclick="RED25.olvidar()" title="Olvidar">✕</button></div>`;
  return '';
}
M7.p_multi = (o => function () {
  let h = o.apply(this, arguments);
  h = h.replace(/Cada jugador juega en su móvil, con su propio mazo y sin ver las cartas de los demás\./, 'Cada jugador juega en su móvil y no ve las cartas de los demás. Quien crea la sala hace de mesa.');
  h = h.replace(/<button class="m7-op" disabled><b>🏠 Crear sala privada<\/b>[\s\S]*?<\/button>/, `<button class="m7-op" onclick="RED25.crear()"><b>🏠 Crear sala privada</b><small>Invita a tus amigos con un código</small></button>`);
  h = h.replace(/<div class="m7-op off"><b>🔑 Unirse con código<\/b>[\s\S]*?<i>Próximamente<\/i><\/div>/, `<div class="m7-op r25-unir"><b>🔑 Unirse con código</b><small>Escribe el código que te han pasado</small>
      <form class="m7-codigo" onsubmit="event.preventDefault();RED25.unirse(this.querySelector('input').value)"><input maxlength="6" placeholder="ABCDE" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn sm">Entrar</button></form></div>`);
  h = h.replace(/(<b>📶 Misma wifi<\/b><small>)[^<]*/, '$1Varios móviles en la misma mesa. De momento, usad «Crear sala privada»: funciona igual estando juntos');
  h = h.replace(/Para jugar en línea necesitas un mazo de [^<]*/, 'En línea se juega con el mazo central de la mesa, como en las demás partidas. Tus mazos se usarán en la partida rápida.');
  const t = ticketRed25();
  if (t) h = h.replace('<div class="m7-sec">', `<div class="m7-sec">${t}`);
  if (RED.sala && RED.info && !RED.modo) h = h.replace('<div class="m7-sec">', `<div class="m7-sec"><button class="btn primary" onclick="M7.ir('sala')">Volver a tu sala ${esc(RED.sala)}</button>`);
  return h;
})(M7.p_multi);
// en la portada también se ofrece volver a la partida en línea
M7.p_inicio = (o => function () {
  const h = o.apply(this, arguments), t = ticketRed25();
  if (!t) return h;
  const i = h.indexOf('<button class="ticket resume"');
  if (i >= 0) return h.slice(0, i) + t + h.slice(i);
  const j = h.indexOf('<div class="m7-tiles');
  return j >= 0 ? h.slice(0, j) + `<div class="r25-home">${t}</div>` + h.slice(j) : h + t;
})(M7.p_inicio);

// ── Invitaciones desde la lista de «en línea» ──
solicitud24 = (o => async function (tipo, id) {
  if (tipo !== 'partida') return o.apply(this, arguments);
  const x = EL24.lista.find(y => y.id === id), n = x ? x.n : 'ese jugador';
  try {
    if (!(RED.sala && esAnf25() && RED.info && RED.info.estado === 'espera')) await crearSala25();
    await EL24.db.ref('solicitudes/' + id + '/' + EL24.uid).set({ n: nombreRed25(), sala: RED.sala, t: TS25() });
    const el = document.getElementById('el24'); if (el) el.remove();
    M7.aviso(`📨 Invitación enviada a ${n}`);
  } catch (e) { console.warn('RED', e); M7.aviso(/permission|denied/i.test(String(e && (e.code || e.message))) ? msgRed25(e) : 'No se ha podido enviar la invitación'); }
})(solicitud24);
window.solicitud24 = solicitud24;
iniciarEnLinea24 = (o => async function () {
  const r = await o.apply(this, arguments);
  if (EL24.listo && EL24.uid && !RED.solOn) { RED.solOn = true; oirSolicitudes25(); }
  return r;
})(iniciarEnLinea24);
window.iniciarEnLinea24 = iniciarEnLinea24;
function oirSolicitudes25() {
  const ref = EL24.db.ref('solicitudes/' + EL24.uid);
  ref.on('value', s => {
    const v = s.val() || {}, ahora = Date.now() + (EL24.desfase || 0);
    Object.entries(v).forEach(([de, x]) => {
      if (!x || RED.solVistas.has(de + ':' + x.t)) return;
      RED.solVistas.add(de + ':' + x.t);
      if (x.t && ahora - x.t > 15 * 60000) { ref.child(de).remove(); return; }
      const borrar = () => ref.child(de).remove().catch(() => { });
      if (x.tipo === 'intercambio') { borrar(); if (typeof recibeTrueque26 === 'function') recibeTrueque26(de, x); return; }   // v26
      if (x.tipo || !x.sala) { borrar(); M7.aviso(`📨 ${x.n || 'Alguien'} te ha mandado algo que esta versión no entiende: cierra el juego y vuelve a abrirlo para actualizarlo`); return; }   // v27
      if ((G && G.players && G.players.length) || RED.sala === x.sala) { M7.aviso(`📨 ${x.n} te invita a su sala ${x.sala}`); borrar(); return; }
      openPoster(`<div class="pk">Invitación</div><div class="ui-emoji">📨</div><h2>${esc(x.n)} te invita a jugar</h2><p>Sala <b>${esc(x.sala)}</b>. Cada uno juega desde su móvil.</p>
        <button class="btn" id="r25-no">Ahora no</button> <button class="btn primary" id="r25-si">Unirme</button>`);
      const si = document.getElementById('r25-si'), no = document.getElementById('r25-no');
      if (si) si.onclick = () => { closePoster(); borrar(); if (!M7.abierto()) M7.abrir(); RED25.unirse(x.sala); };
      if (no) no.onclick = () => { closePoster(); borrar(); };
    });
  }, () => { });
}

// ── Lo que se ve en presencia: «jugando en línea» ──
estado24 = (o => function () { return (G && G._red && G.players && !G.finished) ? 'jugando en línea' : o.apply(this, arguments); })(estado24);
window.estado24 = estado24;
