// ══════════════ v35 · EN LA MESA: DE AQUÍ NO NOS MUEVEN, EL HECHIZO DEL RIVAL EN GRANDE Y EL PANEL DEL TURNO ══════════════

// un aviso solo para un jugador (lo que ha robado no lo tiene que ver nadie más: en línea no va al resto de móviles)
function avisoPrivado35(pid, opts) {
  if (RT23.auto() || !G || !G.players || !RT23.persona(pid)) return Promise.resolve(true);
  if (RED.modo === 'anfitrion' && enRed25() && esRemoto(pid)) return RED.sinPersona ? Promise.resolve(true) : pedir25(pid, 'aviso', opts);
  if (modoIA() && pid !== G.humano) return Promise.resolve(true);
  return UI_BASE.aviso(opts);
}
window.avisoPrivado35 = avisoPrivado35;

// ── 1) De aquí no nos mueven: solo en un escenario abierto (terraza, playa, montaña…; la casa rural, los bares y la
//    cervecería son cerrados). Roba 2 cartas rojas (Personaje, Lugar o Elemento) del mazo. Si solo queda una, se lleva
//    esa y avisa de que no quedan más; si no queda ninguna, lo dice y la carta vuelve a la mano (no se gasta). ──
const _ROJA35 = { personaje: 'Personaje', lugar: 'Lugar', elemento: 'Elemento' };
EF.roba_rojas_terraza = async (pid) => {
  const E = ESCENARIOS[G.escenario] || {}, nombre = E.nombre || E.name || G.escenario || 'este sitio';
  if (!escenarioAbierto23(G.escenario)) {
    addLog(`⛱️ De aquí no nos mueven: estáis en ${nombre}, que es un sitio cerrado`);
    await _aviso23({ kick: 'De aquí no nos mueven', titulo: 'No es un sitio abierto', emoji: '⛱️', texto: `Estáis jugando en ${esc(nombre)}, que es un sitio cerrado. Solo vale en sitios abiertos (la terraza, la playa, la montaña…).` });
    return 'sinEfecto';
  }
  const quedan = G.deck.filter(c => c.red).length;
  if (!quedan) {
    addLog(`⛱️ De aquí no nos mueven: no queda ninguna carta roja en el mazo`);
    await _aviso23({ kick: 'De aquí no nos mueven', titulo: 'No queda ninguna carta roja', emoji: '⛱️', texto: 'En el mazo ya no quedan cartas rojas (Personajes, Lugares ni Elementos). La carta vuelve a tu mano.' });
    return 'sinEfecto';
  }
  const robadas = [];
  for (let k = 0; k < 2; k++) {
    const rs = G.deck.map((c, i) => c.red ? i : -1).filter(i => i >= 0); if (!rs.length) break;
    const c = G.deck.splice(rs[Math.floor(gRnd() * rs.length)], 1)[0]; G.players[pid].hand.push(c); robadas.push(c);
  }
  FX6.fiesta(FX6.asiento(pid), [0xb0302a, 0xffd25a]);
  const que = robadas.map(c => `${c.emoji || ''} ${c.name} (${_ROJA35[c.tipo_carta] || 'roja'})`.trim());
  addLog(`⛱️ De aquí no nos mueven: estáis en ${nombre} (sitio abierto) y ${pName(pid)} roba ${robadas.length === 1 ? 'la única carta roja que quedaba' : '2 cartas rojas'} del mazo`, 'hab');
  await avisoPrivado35(pid, { kick: 'De aquí no nos mueven', titulo: robadas.length === 1 ? 'Solo quedaba 1 carta roja' : 'Robas 2 cartas rojas', emoji: '⛱️',
    texto: `${que.map(esc).join('<br>')}${robadas.length === 1 ? '<br><br>⚠️ Era la última: ya no quedan más cartas rojas en el mazo.' : G.deck.some(c => c.red) ? '' : '<br><br>⚠️ Ya no quedan más cartas rojas en el mazo.'}` });
  checkDiscard(pid);
};

// ── 2) Cuando un rival usa un hechizo o una instantánea contra ti, la carta sale en grande delante de la pantalla ──
const VISTA35 = new Set();   // «uid de la carta:jugador», para enseñarla una sola vez
function _cartaVisible35(card) {   // lo justo para pintarla en otro móvil
  return { id: card.id, uid: card.uid, name: card.name, emoji: card.emoji || '', tipo: card.tipo_carta, desc: card.desc || '' };
}
function cartaRival35(pid, d) {
  if (RT23.auto()) return Promise.resolve(true);
  return new Promise(res => {
    let el = document.getElementById('rival35');
    if (!el) { el = document.createElement('div'); el.id = 'rival35'; document.body.appendChild(el); }
    const t = TPL_POR_ID[d.id] || d, src = CARD_IMAGES[d.id] || (() => { try { return _makeFaceRaw(cartaDeTpl(t)).toDataURL('image/jpeg', 0.9); } catch (e) { return ''; } })();
    const tipo = d.tipo === 'instantanea' ? 'una instantánea' : 'un hechizo';
    el.innerHTML = `<div class="r35-fondo"></div><div class="r35-caja">
      <div class="r35-kick" style="--pc:${PC[d.actor % 8] || '#e0b050'}">⚠️ ${esc(d.nombreActor)} ${d.todos ? `lanza ${tipo} que os afecta a todos` : `usa ${tipo} contra ti`}</div>
      ${src ? `<img class="r35-carta" src="${src}" alt="${esc(d.name)}">` : ''}
      <div class="r35-nom">${esc(d.emoji)} ${esc(d.name)}</div>
      <button class="btn g r35-ok">Entendido</button></div>`;
    let hecho = false;
    const cerrar = () => { if (hecho) return; hecho = true; clearTimeout(tm); el.classList.remove('ver'); setTimeout(() => { if (!el.classList.contains('ver')) el.innerHTML = ''; }, 250); res(true); };
    const tm = setTimeout(cerrar, 12000);
    el.querySelector('.r35-ok').onclick = cerrar; el.querySelector('.r35-fondo').onclick = cerrar;
    void el.offsetWidth; el.classList.add('ver');
    try { sfx.spell(); } catch (e) { }
  });
}
window.cartaRival35 = cartaRival35;
FN_OK25.add('cartaRival35');   // en línea, el anfitrión se la enseña al invitado en su móvil
async function ensenaRival35(actor, objetivo, todos) {
  const card = G && G.limboHechizo;
  if (!card || actor === objetivo || !G.players[objetivo] || RT23.auto() || !modoIA() || !RT23.persona(objetivo)) return;
  if (RED.modo === 'invitado') return;
  const k = card.uid + ':' + objetivo; if (VISTA35.has(k)) return; VISTA35.add(k);
  const d = Object.assign(_cartaVisible35(card), { actor, nombreActor: shortName(actor), todos: !!todos });
  if (RED.modo === 'anfitrion' && enRed25() && esRemoto(objetivo)) { if (!RED.sinPersona) await pedir25(objetivo, 'fn', { f: 'cartaRival35', a: [objetivo, d] }); return; }
  if (objetivo === G.humano) await cartaRival35(objetivo, d);
}
reaccion = (o => async function (opts) {
  try { if (opts && (opts.tipo === 'hechizo' || opts.tipo === 'instantanea')) await ensenaRival35(opts.actor, opts.objetivo, false); } catch (e) { console.warn('rival35', e); }
  return o.apply(this, arguments);
})(reaccion);
window.reaccion = reaccion;
_global = (o => async function (pid, card, tipo) {
  try { for (const i of rivalesDe(pid)) await ensenaRival35(pid, i, true); } catch (e) { console.warn('rival35', e); }
  return o.apply(this, arguments);
})(_global);

// ── 3) El panel del turno: el letrero de los turnos de la IA pasa a ser el único registro de la mesa. Va arriba a la
//    derecha, donde estaba el recuadro pequeño (que se quita), sale en todos los turnos (también en el tuyo, con lo
//    que vas haciendo) y, tocándolo, se despliega con lo último que ha pasado. ──
IA18.abierto = false;
const _quien35 = pid => {
  if (!modoIA()) return { ic: '🎲', txt: `Turno de <b>${esc(shortName(pid))}</b>`, vacio: 'Le toca jugar' };
  if (pid === G.humano) return { ic: '🎮', txt: '<b>Tu turno</b>', vacio: 'Te toca jugar' };
  if (typeof esRemoto === 'function' && enRed25() && esRemoto(pid)) return { ic: '📱', txt: `Turno de <b>${esc(shortName(pid))}</b>`, vacio: 'Juega desde su móvil…' };
  return { ic: '🤖', txt: `Turno de <b>${esc(shortName(pid))}</b>`, vacio: 'Pensando la jugada…' };
};
narrador18.paso = function (msg) {
  if (!G || !G.players || G.finished) return;
  if (IA18.quien !== G.turn) this.turno(G.turn);
  const t = this.limpia(msg); if (!t || /^Turno de /.test(t)) return;
  if (IA18.pasos.length && IA18.pasos[IA18.pasos.length - 1] === t) return;
  IA18.pasos.push(t); if (IA18.pasos.length > 4) IA18.pasos.shift();
  this.pinta(true);
};
narrador18.pinta = function (nuevo) {
  const pid = IA18.quien; if (!G || !G.players || !G.players[pid]) return;
  const col = (typeof PC !== 'undefined' && PC[pid % 8]) || '#e0b050', n = IA18.pasos.length, Q = _quien35(pid), e = this.el();
  e.classList.toggle('abierto', IA18.abierto);
  const lista = IA18.abierto
    ? (G.logs || []).slice(0, 20).reverse().map(l => this.limpia(l.msg)).filter(Boolean).map((t, i, a) => `<li class="${/^Turno de /.test(t) ? 'sep' : i === a.length - 1 ? 'ult' : ''}">${esc(t)}</li>`).join('')
    : IA18.pasos.map((t, i) => `<li class="${i === n - 1 ? 'ult' + (nuevo ? ' entra' : '') : ''}">${esc(t)}</li>`).join('') || `<li class="ult piensa">${Q.vacio}</li>`;
  e.innerHTML = `<div class="ia18-cab"><i style="background:${col}"></i><span>${Q.ic} ${Q.txt}</span><small>${IA18.abierto ? 'cerrar ▴' : '▾'}</small></div><ol>${lista}</ol>`;
  if (IA18.abierto) { const ol = e.querySelector('ol'); if (ol) ol.scrollTop = ol.scrollHeight; }
};
narrador18.fin = function () { };   // ya no se esconde al acabar el turno de la IA: sigue con el siguiente
narrador18.quita = (o => function () {
  if (G && G.players && !G.finished && !(typeof M7 !== 'undefined' && M7.abierto && M7.abierto())) return;
  IA18.abierto = false; return o.apply(this, arguments);
})(narrador18.quita);
addLog = (o => function (msg) {
  const r = o.apply(this, arguments);
  try { if (G && G.players && !G.finished && !(modoIA() && turnoIA())) narrador18.paso(msg); } catch (e) { }   // los turnos de la IA ya los apunta el v18
  return r;
})(addLog);
window.addLog = addLog;
(function () {
  const e = narrador18.el();
  e.addEventListener('click', ev => { ev.stopPropagation(); IA18.abierto = !IA18.abierto; narrador18.pinta(); });
  e.title = 'Toca para ver lo último que ha pasado';
})();
// siempre a la vista durante la partida (y fuera en el menú o al terminar)
setInterval(() => {
  try {
    const menu = typeof M7 !== 'undefined' && M7.abierto && M7.abierto(), activa = G && G.players && !G.finished && !menu;
    const e = document.getElementById('ia18');
    if (!activa) { if (e && e.classList.contains('on')) { IA18.abierto = false; e.classList.remove('on', 'abierto'); IA18.quien = -1; } return; }
    if (IA18.quien !== G.turn) narrador18.turno(G.turn);
    else if (e && !e.classList.contains('on')) e.classList.add('on');
  } catch (err) { }
}, 300);
