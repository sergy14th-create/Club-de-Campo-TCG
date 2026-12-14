// ══════════════ v43 · EVENTO DE DICIEMBRE: ELI Y LAS PRIMERAS CARTAS DE LA 2.ª TEMPORADA ══════════════
// Lo que pidió Ser:
//   · En el inicio, la primera casilla: «Evento de diciembre», morada (las demás son de pergamino), a lo ancho y fina.
//   · Dentro, un combate 1 contra 1 contra Eli, la nueva personaje de la 2.ª temporada (Personaje Eli, Elemento Pizza y
//     Lugar Posada de San Boal). Cada victoria da un sobre morado «2.ª temporada»; la primera, además, desbloquea a Eli.
//   · El sobre morado trae 1 carta de estas 5: Carlos Klaroh (246), Jose malo nunca muere (247), El «Cho» (248),
//     La joven del aro (249, legendaria) y Super Eli (250). Las 3 criaturas son las más fáciles; el hechizo sale la
//     mitad de veces que una criatura y la legendaria, un tercio (pesos 1 · 1 · 1 · ½ · ⅓).
//   · En la colección, una pestaña más: «2.ª temporada». En el editor de mazos, un filtro para meterlas en tus mazos.
//   · Las 5 cartas se juegan con sus habilidades: entran en el mazo de las partidas como las demás.
// Las 245 cartas de la 1.ª temporada (y el sobre azul) no cambian: estas van aparte.

// ── 1) Las cartas de la 2.ª temporada ──
const T2_TPL = [
  { id: 't2_klaroh', n: 246, name: 'Carlos Klaroh', emoji: '🧢', fuerza: 2, tipo: 'Agua', desc: '«Dinamita, Marchita, Guita, Guita».', t2: true },
  { id: 't2_jose_malo', n: 247, name: 'Jose malo, nunca muere', emoji: '⚰️', effect: 'jose_malo', dirigido: false, persistente: false, t2: true,
    desc: 'Si alguna Criatura Particular - Jose está en el cementerio, recupérala y llévatela a tu mano. Tendrás que acertar a cogerla sin mirar dónde está' },
  { id: 't2_cho', n: 248, name: 'El «Cho»', emoji: '✊', fuerza: 2, tipo: 'Fuego', desc: '«¿Qué pasó putos?».', t2: true },
  { id: 't2_joven_aro', n: 249, name: 'La joven del aro', emoji: '🎨', fuerza: 5, tipo: 'Legendaria', legendaria: true, t2: true,
    hab: { tipo: 'B', id: 'joven_aro', desc: 'Tira el dado especial. Si sale +, ningún rival con un Personaje femenino activo podrá atacarte; si sale −, lo mismo con los masculinos (hasta tu próximo turno)' } },
  { id: 't2_super_eli', n: 250, name: 'Super Eli', emoji: '🦸‍♀️', fuerza: 4, tipo: 'Luz', t2: true,
    hab: { tipo: 'O', id: 'super_eli', desc: 'Hay que sonreír. Si el rival sonríe cuando decides atacarle, esta criatura suma +2 a su ataque' } },
];
const T2_POR_ID = Object.fromEntries(T2_TPL.map(t => [t.id, t]));
// entran en el mazo de las partidas (no en el sobre azul: POOL ya está hecho y no se toca)
// (?sint2=1 en la dirección las deja fuera del mazo: solo para comparar las pruebas con las referencias de la 1.ª temporada,
//  porque 5 cartas más cambian la secuencia de azar con la que se baraja)
const SIN_T2_43 = /[?&]sint2=1/.test(location.search);
T2_TPL.forEach(t => {
  if (!SIN_T2_43) {
    if (t.effect) HECHIZOS_TPL.push(t);
    else if (t.legendaria) LEGENDARIAS_TPL.push(t);
    else CRIATURAS_TPL.push(t);
  }
  TPL_POR_ID[t.id] = t;
});
const PESO_T2 = t => t.legendaria ? 1 / 3 : t.effect ? 1 / 2 : 1;   // criatura 1 · hechizo ½ · legendaria ⅓
function probT2(t) { const tot = T2_TPL.reduce((a, x) => a + PESO_T2(x), 0); return PESO_T2(t) / tot; }
function cartaT2Azar() { const tot = T2_TPL.reduce((a, x) => a + PESO_T2(x), 0); let r = _rnd01() * tot; for (const t of T2_TPL) { r -= PESO_T2(t); if (r < 0) return t; } return T2_TPL[0]; }
window.T2_TPL = T2_TPL; window.probT2 = probT2; window.cartaT2Azar = cartaT2Azar;

// ── 2) Eli: Personaje, Elemento (Pizza) y Lugar (Posada de San Boal) ──
const ELI43 = { id: 'per_XXI', name: 'Eli', emoji: '👩', elemento: 'Pizza', elEmoji: '🍕', lugar: 'Posada de San Boal', luEmoji: '🏛️', t2: true };
if (!PERSONAJES_CARTAS.some(p => p.name === 'Eli')) PERSONAJES_CARTAS.push(ELI43);
const eliDesbloqueada43 = () => { try { return HISTORIA.desbloqueados().includes('Eli'); } catch (e) { return false; } };
// donde se reparten personajes al azar (modo prueba, salas en línea…), Eli no sale hasta que es tuya / la eliges
function sinT2_43(fn, deja = () => []) {
  return function () {
    const quedan = new Set(deja.apply(this, arguments) || []), fuera = [];
    for (let i = PERSONAJES_CARTAS.length - 1; i >= 0; i--) if (PERSONAJES_CARTAS[i].t2 && !quedan.has(PERSONAJES_CARTAS[i].name)) fuera.unshift([i, PERSONAJES_CARTAS.splice(i, 1)[0]]);
    try { return fn.apply(this, arguments); } finally { fuera.forEach(([i, p]) => PERSONAJES_CARTAS.splice(Math.min(i, PERSONAJES_CARTAS.length), 0, p)); }
  };
}
startGame = sinT2_43(startGame); window.startGame = startGame;
showDadoModal = sinT2_43(showDadoModal); window.showDadoModal = showDadoModal;
showJoinModal = sinT2_43(showJoinModal); window.showJoinModal = showJoinModal;
joinPlayer = sinT2_43(joinPlayer); window.joinPlayer = joinPlayer;
if (typeof empezarRed25 === 'function') { empezarRed25 = sinT2_43(empezarRed25, () => { try { return jugadores25().map(j => j.per).filter(Boolean); } catch (e) { return []; } }); window.empezarRed25 = empezarRed25; }
if (M7.p_sala) M7.p_sala = sinT2_43(M7.p_sala, () => eliDesbloqueada43() ? ['Eli'] : []);
// partida rápida: Eli solo sale de rival si ya la has desbloqueado
M7.rapida = function () {
  const n = +document.getElementById('m8riv').value, yo = document.getElementById('m8yo2').value, esc8 = document.getElementById('m8esc').value, dif = document.getElementById('m8dif').value;
  COL.escenario = esc8; colGuardar();
  const pool = PERSONAJES_CARTAS.filter(p => !p.t2 || eliDesbloqueada43()).map(p => p.name).filter(x => x !== yo);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  partidaIA({ rivales: pool.slice(0, n), escenario: esc8, yo, dificultad: dif, mazo: 70 });
};
// el reto de los 20 personajes sigue siendo de los 20 de la 1.ª temporada
{ const r = RETOS.find(x => x.id === 'pers20'); if (r) r.prog = () => [HISTORIA.desbloqueados().filter(n => !PERSONAJES_CARTAS.some(p => p.t2 && p.name === n)).length, PERSONAJES_CARTAS.filter(p => !p.t2).length]; }
// su cara para el avatar
if (typeof AV_FOTOS !== 'undefined' && typeof FOTOS43 !== 'undefined' && FOTOS43.Eli) { AV_FOTOS.Eli = FOTOS43.Eli; try { const i = new Image(); i.src = FOTOS43.Eli; _AVIMG.Eli = i; } catch (e) { } }

// ── 3) Habilidades ──
// el género del Personaje activo de un jugador ('f' / 'm'), o null si no tiene ninguno
function generoPersonaje43(pid) {
  const c = G && G.players && G.players[pid] && G.players[pid].banca && G.players[pid].banca.personaje; if (!c) return null;
  const p = PERSONAJES_CARTAS.find(x => x.name === (c.personaje || c.name)) || c;
  return p.emoji === '👩' ? 'f' : 'm';
}
window.generoPersonaje43 = generoPersonaje43;
HABS.super_eli = { modo: 'combate', roles: ['a'], etiqueta: '¿Ha sonreído?', fx: 'sagrado',
  async usar(c, pid, ctx, side) {
    const si = await ui.siNo({ kick: 'Super Eli', titulo: `¿${esc(shortName(ctx.def))} ha sonreído cuando has decidido atacarle?`, emoji: '😄', texto: 'Hay que sonreír. Si ha sonreído, Super Eli suma +2 a su ataque.' });
    if (si) { _ef(ctx, side, 'add', 2, 'Super Eli', 'el rival ha sonreído'); try { FX6.sagrado(FX6.puesto(pid), 0xffe6f4); } catch (e) { } addLog(`😄 Super Eli: ${pName(ctx.def)} ha sonreído, +2 al ataque`, 'hab'); }
    else addLog(`😐 Super Eli: ${pName(ctx.def)} no ha sonreído`, 'hab');
    return true;
  } };
HABS.joven_aro = { modo: 'turno', etiqueta: 'Tirar el dado especial', fx: 'dados',
  async usar(c, pid) {
    const r = await tirarEspecial('La joven del aro', '🎨', r => r ? '+ · Ningún rival con un Personaje femenino activo podrá atacarte' : '− · Ningún rival con un Personaje masculino activo podrá atacarte');
    const genero = r ? 'f' : 'm';
    G._escudos = (G._escudos || []).filter(x => !(x.pid === pid && x.genero));
    G._escudos.push({ pid, motivo: 'La joven del aro', genero });
    try { FX6.escudo(FX6.puesto(pid)); } catch (e) { }
    addLog(`🎨 La joven del aro: hasta su próximo turno, ningún rival con un Personaje ${r ? 'femenino' : 'masculino'} activo puede atacar a ${pName(pid)}`, 'hab');
    return true;
  } };
// el escudo de La joven del aro solo para a los rivales del género que salió en el dado
protegidoContra = (o => function (defPid, atkPid) {
  const E = G._escudos || [], quita = E.filter(x => x.pid === defPid && x.genero && generoPersonaje43(atkPid) !== x.genero);
  if (!quita.length) return o.apply(this, arguments);
  G._escudos = E.filter(x => !quita.includes(x));
  try { return o.apply(this, arguments); } finally { G._escudos = E; }
})(protegidoContra);
window.protegidoContra = protegidoContra;
estadosDe = (o => function (pid) {
  const s = o.apply(this, arguments), E = (G._escudos || []).filter(x => x.pid === pid);
  if (E.length && E.every(x => x.genero)) { const i = s.findIndex(x => x[0] === '🛡️'); if (i >= 0) s[i] = ['🛡️', `No le pueden atacar los rivales con Personaje ${E[0].genero === 'f' ? 'femenino' : 'masculino'}`]; }
  return s;
})(estadosDe);
window.estadosDe = estadosDe;
// Jose malo, nunca muere: busca un Jose en el cementerio, boca abajo
const _esJose43 = c => !!c && (c.jose || c.tipo_carta === 'jose');
EF.jose_malo = async (pid, card) => {
  const cem = G.cementerio || [], joses = cem.filter(_esJose43);
  if (!joses.length) { addLog(`⚰️ ${card.name}: no hay ningún Jose en el cementerio`); try { showToast && showToast('No hay ningún Jose en el cementerio'); } catch (e) { } return 'sinEfecto'; }
  // hasta 6 cartas del cementerio boca abajo (los Jose siempre entre ellas), barajadas
  const mezcla = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(gRnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const otras = mezcla(cem.filter(c => !_esJose43(c))), sel = mezcla(joses.slice(0, 6).concat(otras.slice(0, Math.max(0, 6 - joses.length))));
  let i = -1;
  if (!RT23.auto() && RT23.persona(pid)) {
    const r = await conDueno(pid, () => ui.cartas({ kick: card.name, titulo: 'Busca al Jose sin mirar', emoji: '⚰️',
      texto: `Hay ${sel.length} cartas del cementerio boca abajo. Si coges un Jose, vuelve a tu mano.`, cartas: sel.map((_, k) => ({ uid: 'd43_' + k, name: '' })), n: 1, oculto: true }));
    const u = r && r[0]; i = u ? parseInt(String(u).replace('d43_', ''), 10) : -1; if (!Number.isFinite(i)) i = -1;
  }
  if (i < 0 || i >= sel.length) i = Math.floor(gRnd() * sel.length);
  const c = sel[i];
  if (!_esJose43(c)) {
    addLog(`⚰️ ${pName(pid)} busca un Jose en el cementerio… y saca ${c.emoji || ''} ${c.name}. ¡No era un Jose!`, 'hab');
    try { showToast && showToast(`Has sacado ${c.name}: no era un Jose`); } catch (e) { }
    return;
  }
  G.cementerio.splice(G.cementerio.indexOf(c), 1);
  Object.assign(c, { mod: 0, combateMod: 0, habUsada: false });
  G.players[pid].hand.push(c);
  try { FX6.maldicion(FX6.cementerio()); } catch (e) { }
  addLog(`⚰️ Jose malo, nunca muere: ${pName(pid)} recupera a ${c.emoji || ''} ${c.name} del cementerio`, 'hab');
  try { await revela39(pid, c); } catch (e) { }
  try { checkDiscard(pid); } catch (e) { }
};

// ── 4) El evento: combate contra Eli ──
const EV43 = {
  datos() { COL.t2 = Object.assign({ sobres: 0, victorias: 0, partidas: 0 }, COL.t2 || {}); return COL.t2; },
  yo() { const d = HISTORIA.desbloqueados().filter(n => n !== 'Eli'); const y = HISTORIA.yo(); return y !== 'Eli' && d.includes(y) ? y : (d[0] || 'Sergy'); },
  jugar() { const D = this.datos(); D.partidas++; colGuardar(); partidaIA({ rivales: ['Eli'], escenario: 'bar', yo: this.yo(), mazo: 60, evento: 'eli' }); },
  // las 5 cartas de la 2.ª temporada siempre están en este mazo: Eli juega con su temporada
  conSuTemporada() {
    // también su Personaje, su Pizza y su Posada de San Boal (en partidas cortas el mazo se recorta y podían quedarse fuera)
    const todas = () => G.deck.concat(...G.players.map(p => p.hand.concat(Object.values(p.banca || {}).filter(Boolean))));
    [['personaje', () => Object.assign({}, ELI43, { uid: uid(), tipo_carta: 'personaje', personaje: 'Eli', red: true })],
     ['elemento', () => ({ id: 'el_' + ELI43.id, name: ELI43.elemento, emoji: ELI43.elEmoji, tipo_carta: 'elemento', personaje: 'Eli', uid: uid(), red: true })],
     ['lugar', () => ({ id: 'lu_' + ELI43.id, name: ELI43.lugar, emoji: ELI43.luEmoji, tipo_carta: 'lugar', personaje: 'Eli', uid: uid(), red: true })]].forEach(([k, nueva]) => {
      if (todas().some(c => c.tipo_carta === k && c.personaje === 'Eli')) return;
      const huecos = G.deck.map((c, i) => [c, i]).filter(([c]) => !c.red && !c.t2 && c.tipo_carta !== 'fase' && c.tipo_carta !== 'corrupta');
      if (huecos.length) G.deck[huecos[Math.floor(gRnd() * huecos.length)][1]] = nueva(); else G.deck.splice(Math.floor(gRnd() * (G.deck.length + 1)), 0, nueva());
    });
    const enMazo = new Set(G.deck.map(c => c.id));
    T2_TPL.forEach(t => {
      if (enMazo.has(t.id)) return;
      const tc = t.effect ? 'hechizo' : t.legendaria ? 'legendaria' : 'criatura';
      const huecos = G.deck.map((c, k) => [c, k]).filter(([c]) => c.tipo_carta === tc && !c.t2);
      const nueva = Object.assign({}, t, { uid: uid(), tipo_carta: tc, mod: 0, combateMod: 0, habUsada: false });
      if (huecos.length) G.deck[huecos[Math.floor(gRnd() * huecos.length)][1]] = nueva; else G.deck.splice(Math.floor(gRnd() * (G.deck.length + 1)), 0, nueva);
    });
  },
};
window.EV43 = EV43;
partidaIA = (o => function (opts = {}) {
  const r = o.apply(this, arguments);
  if (opts.evento === 'eli' && G && G.players) {
    G.evento = 'eli'; G.iaOpts = Object.assign(G.iaOpts || {}, { evento: 'eli' });
    try { EV43.conSuTemporada(); render(); } catch (e) { console.warn('evento43', e); }
    try { saveGame && saveGame('ia'); } catch (e) { }
  }
  return r;
})(partidaIA);
window.partidaIA = partidaIA;
// al acabar: sobre morado por cada victoria, y la primera desbloquea a Eli
endGame = (o => function () {
  const evento = modoIA() && G && (G.evento === 'eli' || (G.iaOpts && G.iaOpts.evento === 'eli')) && !G._premios43;
  let gana = false;
  if (evento) {
    G._premios43 = true;
    try { const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal); const w = sc.find(s => !s.corrupta) || sc[0]; gana = w.i === G.humano; } catch (e) { }
  }
  const r = o.apply(this, arguments);
  if (!evento) return r;
  const D = EV43.datos(), premios = [];
  if (gana) {
    D.victorias++; D.sobres++; premios.push('🟣 Sobre morado de la 2.ª temporada');
    const nuevos = HISTORIA.desbloquear(['Eli']); if (nuevos.length) premios.push('Nueva personaje: Eli (con la Pizza y la Posada de San Boal)');
  }
  colGuardar();
  const m = document.getElementById('modal'), fin = m && m.querySelector('.m8-fin');
  if (fin) {
    fin.classList.add('e43-fin');
    const b = fin.querySelector('b'); if (b) b.textContent = gana ? '¡Has derrotado a Eli!' : 'Eli gana esta vez';
    const caja = fin.querySelector('div'); if (caja) premios.forEach(x => caja.insertAdjacentHTML('beforeend', `<span class="e43-premio">${esc(x)}</span>`));
    const volver = [...m.querySelectorAll('button')].find(x => /salirFin/.test(x.getAttribute('onclick') || ''));
    if (volver) volver.insertAdjacentHTML('beforebegin', gana
      ? `<button class="btn e43-btn big" onclick="closePoster();M7.salirFin();setTimeout(()=>{M7.ir('evento');T2_43.abrir()},60)">🟣 Abrir el sobre morado</button> `
      : `<button class="btn" onclick="closePoster();EV43.jugar()">Reintentar</button> `);
  }
  return r;
})(endGame);
window.endGame = endGame;

// ── 5) El sobre morado ──
const T2_43 = {
  _morado: false,
  abrir() {
    const D = EV43.datos(); if (!(D.sobres > 0)) { try { M7.aviso('No tienes sobres morados: gana a Eli para conseguir uno'); } catch (e) { } return null; }
    const t = cartaT2Azar(), nueva = !(COL.cartas[t.id] > 0);
    D.sobres--; COL.cartas[t.id] = (COL.cartas[t.id] || 0) + 1; D.abiertos = (D.abiertos || 0) + 1;
    if (t.legendaria) COL.stats.legendarias = (COL.stats.legendarias || 0) + 1;
    colGuardar();
    document.querySelectorAll('.v17-vic').forEach(e => e.remove());   // si vienes del final de la partida, fuera el «¡VICTORIA!»
    const res = { cartas: [{ t, rar: rarezaDe(t), nueva }], dorado: false, morado: true };
    this._morado = true; try { mostrarApertura(res); } finally { this._morado = false; }
    try { _s7el().classList.add('e43-abre'); } catch (e) { }
    return res;
  },
  sobre(mini = false) { this._morado = true; try { return sobreHTML(false, mini).replace('class="s7-sobre v8', 'class="s7-sobre v8 morado'); } finally { this._morado = false; } },
};
window.T2_43 = T2_43;
const _PACK43 = {};
function packMorado43() {
  if (_PACK43.u) return _PACK43.u;
  const W = 440, H = 660, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), R = _semillaPack(43);
  const P = { a: '#240a3a', b: '#5b2a86', c: '#c9a6f0', d: '#3a1660', tinta: '#fff6e0' };
  const SEL = 30, DIE = 9;
  x.beginPath(); x.moveTo(0, DIE);
  for (let i = 0; i <= W; i += 12) x.lineTo(i, i / 12 % 2 ? 0 : DIE);
  x.lineTo(W, H - DIE);
  for (let i = W; i >= 0; i -= 12) x.lineTo(i, i / 12 % 2 ? H : H - DIE);
  x.closePath(); x.save(); x.clip();
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, P.d); g.addColorStop(0.22, P.b); g.addColorStop(0.38, P.c); g.addColorStop(0.5, P.b); g.addColorStop(0.72, P.a); g.addColorStop(0.86, P.b); g.addColorStop(1, P.a);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const y0 = R() * H, x0 = R() * W, l = 20 + R() * 90, a = (R() - 0.5) * 0.6 + (R() < 0.5 ? 0 : Math.PI / 2);
    x.strokeStyle = R() < 0.5 ? `rgba(255,255,255,${0.03 + R() * 0.07})` : `rgba(0,0,0,${0.04 + R() * 0.08})`;
    x.lineWidth = 0.6 + R() * 1.6; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); x.stroke();
  }
  const v = x.createRadialGradient(W / 2, H * 0.52, W * 0.15, W / 2, H * 0.52, W * 0.85);
  v.addColorStop(0, 'rgba(255,255,255,0.10)'); v.addColorStop(0.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  const lado = (x0, dir) => { const s = x.createLinearGradient(x0, 0, x0 + dir * 34, 0); s.addColorStop(0, 'rgba(0,0,0,0.45)'); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(Math.min(x0, x0 + dir * 34), 0, 34, H); };
  lado(0, 1); lado(W, -1);
  const costura = (y0, h) => {
    const s = x.createLinearGradient(0, y0, 0, y0 + h); s.addColorStop(0, 'rgba(255,255,255,0.25)'); s.addColorStop(0.5, 'rgba(0,0,0,0.12)'); s.addColorStop(1, 'rgba(255,255,255,0.18)');
    x.fillStyle = s; x.fillRect(0, y0, W, h);
    for (let i = 0; i < W; i += 4) { x.fillStyle = i % 8 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)'; x.fillRect(i, y0 + 2, 2, h - 4); }
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, y0 + (y0 ? 0 : h - 2), W, 2);
  };
  costura(0, SEL + DIE); costura(H - SEL - DIE, SEL + DIE);
  const yc = Math.round(H * 0.16);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.setLineDash([8, 6]); x.lineWidth = 2;
  x.beginPath(); x.moveTo(14, yc); x.lineTo(W - 14, yc); x.stroke(); x.setLineDash([]);
  x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.moveTo(0, yc - 7); x.lineTo(9, yc); x.lineTo(0, yc + 7); x.fill();
  x.font = '600 15px "CdC Gothic", sans-serif'; x.fillStyle = 'rgba(255,246,224,0.75)'; x.textAlign = 'left';
  x.fillText('✂  ABRIR POR AQUÍ', 22, yc - 10);
  // arte: una sola carta (el sobre trae una), con el dorso del juego y un halo violeta
  const dorso = _imgPack(CB_BLUE), cx = W / 2, cy = H * 0.585;
  const halo = x.createRadialGradient(cx, cy, 20, cx, cy, 200); halo.addColorStop(0, 'rgba(230,200,255,.45)'); halo.addColorStop(1, 'rgba(230,200,255,0)'); x.fillStyle = halo; x.fillRect(0, 0, W, H);
  x.save(); x.translate(cx, cy); x.rotate(-4 * Math.PI / 180);
  x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 20; x.shadowOffsetY = 8;
  const cw = 168, chh = 235; x.fillStyle = '#123'; x.fillRect(-cw / 2, -chh / 2, cw, chh);
  x.shadowColor = 'transparent'; if (dorso && dorso.complete) x.drawImage(dorso, -cw / 2, -chh / 2, cw, chh);
  x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 2; x.strokeRect(-cw / 2 + 1, -chh / 2 + 1, cw - 2, chh - 2);
  x.restore();
  x.textAlign = 'center';
  x.font = '64px "CdC Fat", "CdC Display", serif'; x.lineJoin = 'round';
  x.lineWidth = 10; x.strokeStyle = '#2a0a44'; x.fillStyle = '#fff6e0';
  [['Club de', H * 0.255], ['Campo', H * 0.335]].forEach(([t, y]) => { x.strokeText(t, cx, y); x.fillText(t, cx, y); });
  const bw = 270; x.fillStyle = '#f3e6ff'; x.fillRect(cx - bw / 2, H * 0.36, bw, 28);
  x.font = '700 18px "CdC Gothic", sans-serif'; x.fillStyle = '#3a0f5e'; x.fillText('★  2.ª TEMPORADA  ★', cx, H * 0.36 + 20);
  x.font = '600 15px "CdC Gothic", sans-serif'; x.fillStyle = 'rgba(255,246,224,0.88)';
  x.fillText('SOBRE MORADO · EVENTO DE DICIEMBRE', cx, H * 0.82);
  x.font = '11px "CdC Text", serif'; x.fillStyle = 'rgba(255,246,224,0.6)';
  x.fillText('Contiene 1 carta al azar de las 5 primeras de la segunda temporada.', cx, H * 0.855);
  for (let i = 0; i < 34; i++) { x.fillStyle = 'rgba(255,246,224,0.7)'; x.fillRect(W - 96 + i * 2.2, H * 0.875, R() < 0.5 ? 1 : 2, 22); }
  [[0.18, 0.12], [0.62, 0.07]].forEach(([p, a]) => {
    const s = x.createLinearGradient(0, 0, W, H * 0.5); s.addColorStop(Math.max(0, p - 0.08), 'rgba(255,255,255,0)'); s.addColorStop(p, `rgba(255,255,255,${a})`); s.addColorStop(Math.min(1, p + 0.08), 'rgba(255,255,255,0)');
    x.fillStyle = s; x.fillRect(0, 0, W, H);
  });
  x.restore();
  const u = cv.toDataURL('image/png'); if (dorso && dorso.complete) _PACK43.u = u; return u;
}
packURL = (o => function () { return T2_43._morado ? packMorado43() : o.apply(this, arguments); })(packURL);
window.packURL = packURL;
s7Otro = (o => function () { if (SOBRE7.res && SOBRE7.res.morado) { T2_43.abrir(); return; } return o.apply(this, arguments); })(s7Otro);
window.s7Otro = s7Otro;
_s7Resumen = (o => function () {
  const r = o.apply(this, arguments); if (!(SOBRE7.res && SOBRE7.res.morado)) return r;
  const el = _s7el(), D = EV43.datos(), tengo = T2_TPL.filter(t => COL.cartas[t.id] > 0).length;
  el.classList.add('e43-abre');
  const tit = el.querySelector('.s7-tit'); if (tit) tit.textContent = 'Sobre morado · 2.ª temporada';
  const cu = el.querySelector('.s7-cuenta'); if (cu) cu.innerHTML = `2.ª temporada: <b>${tengo}</b> de ${T2_TPL.length} cartas · Te ${D.sobres === 1 ? 'queda' : 'quedan'} <b>${D.sobres}</b> ${D.sobres === 1 ? 'sobre morado' : 'sobres morados'}`;
  const bo = el.querySelector('.s7-bots'); if (bo) bo.innerHTML = `${D.sobres > 0 ? `<button class="btn e43-btn big" onclick="s7Otro()">Abrir otro sobre morado (${D.sobres})</button>` : ''}
      <button class="btn" onclick="s7Cerrar();M7.tab='t2';M7.ir('coleccion')">Ver la 2.ª temporada</button>
      <button class="btn" onclick="s7Cerrar()">Volver</button>`;
  return r;
})(_s7Resumen);

// ── 6) Menú: la casilla morada, la página del evento y la pestaña de la colección ──
M7.p_inicio = (o => function () {
  const D = EV43.datos(), h = o.apply(this, arguments);
  const sub = D.sobres > 0 ? `Tienes ${D.sobres} ${D.sobres === 1 ? 'sobre morado' : 'sobres morados'} por abrir` : 'Derrota a Eli y gana sobres morados de la 2.ª temporada';
  const tile = `<button class="m7-tile e43-tile" onclick="M7.ir('evento')"><span class="ico">❄️</span><b>Evento de diciembre</b><small>${sub}</small>${D.sobres > 0 ? `<i class="m7-badge">${D.sobres}</i>` : ''}</button>`;
  const j = h.indexOf('<div class="m7-tiles'); if (j < 0) return h;
  const k = h.indexOf('>', j) + 1;
  return h.slice(0, k) + tile + h.slice(k);
})(M7.p_inicio);
M7.p_evento = function () {
  const D = EV43.datos(), ok = eliDesbloqueada43(), img = typeof CARD_IMAGES !== 'undefined' ? CARD_IMAGES.Eli_personaje : '';
  const yo = EV43.yo(), py = PERSONAJES_CARTAS.find(p => p.name === yo) || { emoji: '🙂' };
  const tengo = T2_TPL.filter(t => COL.cartas[t.id] > 0).length;
  const cartas = T2_TPL.slice().sort((a, b) => PESO_T2(b) - PESO_T2(a) || a.n - b.n).map(t => {
    const n = COL.cartas[t.id] || 0, R = RAREZAS[rarezaDe(t)], tipo = t.effect ? 'Hechizo' : t.legendaria ? 'Legendaria' : 'Criatura';
    return `<button class="e43-c${n ? ' mia' : ''}" onclick="M7.carta('${t.id}')"><img src="${(typeof CARD_IMAGES !== 'undefined' && CARD_IMAGES[t.id]) || ''}" alt="${esc(t.name)}">
      <b>${esc(t.name)}</b><small><span style="color:${R.col}">${R.s}</span> ${tipo} · ${(probT2(t) * 100).toFixed(1).replace('.', ',')} %</small><em>${n ? `✔ La tienes${n > 1 ? ` ×${n}` : ''}` : 'Te falta'}</em></button>`;
  }).join('');
  return `<div class="e43">
    <div class="e43-hero">
      <div class="e43-carta">${img ? `<img src="${img}" alt="Eli">` : ''}</div>
      <div class="e43-txt"><div class="e43-kick">❄️ Evento de diciembre · 2.ª temporada</div><h2>Derrota a Eli</h2>
        <p>Eli llega al Club para la segunda temporada y te espera en la <b>Posada de San Boal</b>, con su Pizza. Una partida tú contra ella: si le ganas, te da un <b>sobre morado</b> con una carta de la 2.ª temporada. Cada victoria, un sobre.</p>
        <button class="btn e43-btn big" onclick="EV43.jugar()">⚔️ Combatir contra Eli</button>
        <small class="e43-nota">Juegas con ${py.emoji} ${esc(yo)}${HISTORIA.desbloqueados().filter(n => n !== 'Eli').length > 1 ? ' (lo cambias en Un jugador → Historia)' : ''} · Eli juega con su Personaje, la Pizza y la Posada de San Boal</small></div>
    </div>
    <div class="e43-estado">
      <div class="e43-sobre" ${D.sobres > 0 ? 'onclick="T2_43.abrir()"' : ''}>${T2_43.sobre(true)}${D.sobres > 0 ? `<i class="m7-badge">${D.sobres}</i>` : ''}</div>
      <div><b>${D.sobres > 0 ? `Tienes ${D.sobres} ${D.sobres === 1 ? 'sobre morado' : 'sobres morados'} por abrir` : 'Todavía no tienes sobres morados'}</b>
        <small>Victorias contra Eli: ${D.victorias} · 2.ª temporada: ${tengo} de ${T2_TPL.length} cartas</small>
        <small>${ok ? '✔ Eli ya es tuya: puedes jugar con ella, su Pizza y su Posada de San Boal' : '🔒 La primera vez que le ganes, Eli se une a tus personajes'}</small>
        ${D.sobres > 0 ? '<button class="btn e43-btn" onclick="T2_43.abrir()">🟣 Abrir sobre morado</button>' : ''}</div>
    </div>
    <div class="m7-sec"><h2>Qué puede salir en el sobre morado</h2>
      <p class="m7-p">Una carta de estas cinco. Las tres criaturas salen igual; el hechizo, la mitad de veces que una criatura, y la legendaria, un tercio.</p>
      <div class="e43-cartas">${cartas}</div></div>
  </div>`;
};
M7.pinta = (o => function () {
  const r = o.apply(this, arguments), p = this.pila[this.pila.length - 1];
  if (p === 'evento') { const h = this.el().querySelector('.m7-top h1'); if (h) h.textContent = 'Evento de diciembre'; this.el().classList.add('e43-pag'); }
  else this.el().classList.remove('e43-pag');
  return r;
})(M7.pinta);
// la pestaña «2.ª temporada» de la colección
M7.p_coleccion = (o => function () {
  const t2 = this.tab === 't2';
  if (t2) this.tab = 'cartas';
  let h; try { h = o.apply(this, arguments); } finally { if (t2) this.tab = 't2'; }
  const m = h.match(/^<div class="m7-tabs">[\s\S]*?<\/div>/); if (!m) return h;
  let tabs = m[0];
  if (t2) tabs = tabs.replace(/ class="on"/g, ' class=""');
  const boton = `<button class="e43-tab${t2 ? ' on' : ''}" onclick="M7.tab='t2';M7.pinta()">2.ª temporada</button>`;
  const fin = tabs.indexOf('</button>') + '</button>'.length;   // justo después de «Cartas»
  tabs = tabs.slice(0, fin) + boton + tabs.slice(fin);
  if (!t2) return tabs + h.slice(m[0].length);
  const d = T2_TPL.filter(t => COL.cartas[t.id] > 0).length, lista = T2_TPL.slice().sort((a, b) => a.n - b.n);
  return tabs + `<div class="m7-prog e43-prog"><div><b>${d}</b> de ${T2_TPL.length} cartas de la 2.ª temporada</div><div class="bar"><i style="width:${(100 * d / T2_TPL.length).toFixed(1)}%"></i></div>
      <small>Salen en el sobre morado del evento de diciembre: gana a Eli para conseguirlo.</small></div>
    <div class="m7-grid">${lista.map(t => this.celda(t)).join('')}</div>
    <p class="m7-p"><button class="btn e43-btn" onclick="M7.ir('evento')">❄️ Ir al evento de diciembre</button></p>`;
})(M7.p_coleccion);
// en la pestaña de personajes, Eli se consigue en el evento
M7.p_coleccion = (o => function () {
  const h = o.apply(this, arguments); if (this.tab !== 'personajes') return h;
  return h.replace(/(<b>👩 Eli<\/b><small>🔒 )Modo historia/, '$1Evento de diciembre');
})(M7.p_coleccion);
// en el editor de mazos, un filtro para las cartas de la 2.ª temporada
M7.filtros = (o => function (enMazo) {
  const h = o.apply(this, arguments); if (!enMazo) return h;
  const b = `<button class="e43-chip${this.filtro === 't2' ? ' on' : ''}" onclick="M7.filtro='t2';M7.pinta()">2.ª temporada</button>`;
  const k = h.indexOf('</div>'); return k < 0 ? h + b : h.slice(0, k) + b + h.slice(k);
})(M7.filtros);
M7.cartasFiltradas = (o => function (soloMias = this.soloMias) {
  if (this.filtro !== 't2') return o.apply(this, arguments);
  return T2_TPL.slice().sort((a, b) => a.n - b.n).filter(t => !soloMias || COL.cartas[t.id] > 0);
})(M7.cartasFiltradas);
// la ficha de una carta de la 2.ª temporada que aún no tienes: dónde se consigue
M7.carta = (o => function (id) {
  const r = o.apply(this, arguments);
  if (T2_POR_ID[id] && !(COL.cartas[id] > 0)) { const p = document.querySelector('#modal .pnote'); if (p) p.textContent = 'Sale en el sobre morado del evento de diciembre: gana a Eli para conseguirlo.'; }
  return r;
})(M7.carta);
