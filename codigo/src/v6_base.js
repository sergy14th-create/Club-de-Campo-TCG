// ══════════════ v6 · MOTOR DE REGLAS: BASE ══════════════
// Utilidades comunes a habilidades, hechizos, instantáneas y objetos. Toda la aleatoriedad usa gRnd (partida repetible).
const _nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const SIMBOLO = { Oscuridad: '☠', Fuego: '🌪', Agua: '💧', Planta: '☘', Luz: '☼', Legendaria: '♛' };

// ── Personajes activos (Lunes de Aguas permite dos) ──
function personajesDe(pid) { const b = (G.players[pid] && G.players[pid].banca) || {}; return [b.personaje, b.personaje2].filter(Boolean).map(c => _nrm(c.personaje || c.name)); }
function tienePersonaje(pid, ...noms) { const ps = personajesDe(pid); return noms.some(n => ps.includes(_nrm(n))); }

// ── Tipos de una criatura (Cambio de Elemento fuerza uno solo; las legendarias cuentan además como ♛) ──
function tiposDe(c) {
  if (!c) return [];
  const t = [];
  if (c._tipoForzado) t.push(c._tipoForzado);
  else { if (c.tipo && c.tipo !== 'Legendaria') t.push(c.tipo); if (c.tipo2 && c.tipo2 !== 'Legendaria') t.push(c.tipo2); }
  if (c.legendaria || c.tipo === 'Legendaria' || c.tipo2 === 'Legendaria') t.push('Legendaria');
  return t;
}
const esDe = (c, ...ts) => tiposDe(c).some(t => ts.includes(t));
function duenoDe(c) { return c ? G.players.findIndex(p => p.puesto === c || (p.puesto && p.puesto.uid === c.uid)) : -1; }
function rivalesDe(pid) { return G.players.map((_, i) => i).filter(i => i !== pid); }
function conCriatura(lista) { return lista.filter(i => G.players[i].puesto); }

// ── Clave de turno (para «una vez por turno») ──
function turnoKey() { return `${G.round}:${G.turn}:${G._turnoN || 0}`; }

// ── Orden de asientos y sentido de juego ──
function ordenMesa() { if (!Array.isArray(G.orden) || G.orden.length !== getN()) G.orden = Array.from({ length: getN() }, (_, i) => i); return G.orden; }
function posAsiento(pid) { const o = (G && Array.isArray(G.orden) && G.orden.length === getN()) ? G.orden : null; return o ? o.indexOf(pid) : pid; }
function pidEnAsiento(pos) { const o = (G && Array.isArray(G.orden) && G.orden.length === getN()) ? G.orden : null; return o ? o[pos] : pos; }
function vecino(pid, d) { const o = ordenMesa(), n = o.length, i = o.indexOf(pid); return o[((i + d) % n + n) % n]; }
function sigJugador(pid) { return vecino(pid, G.sentido === -1 ? -1 : 1); }

// ── Tregua: toda la primera ronda (cuenta desde quien empieza) y las rondas pactadas ──
function enTregua(r = G.round) { return !!((r <= 1) || (G._treguas || []).some(x => r >= x.desde && r <= x.hasta) || (G._tregua_ronda && r <= G._tregua_ronda && r > 1 && G._tregua_legacy)); }

// ── Zonas: mover cartas sin perder ninguna ──
const _OBJ_TEMP = ['_digAnulado', '_digineta', '_sobre', 'equipadoEn', 'equipadoPor', '_valor', '_factor'];
function aCementerio(...cs) { cs.flat().forEach(c => { if (!c) return; if (c.tipo_carta === 'objeto') _OBJ_TEMP.forEach(k => delete c[k]); G.cementerio.push(c); }); }
function sacarDeMano(pid, uid) { const h = G.players[pid].hand, i = h.findIndex(c => c.uid === uid); return i >= 0 ? h.splice(i, 1)[0] : null; }
// v39: si roba una persona, elige ella boca abajo de la mano del rival (y ve cuál era); la IA, al azar
async function robarAlAzar(desde, hacia, n = 1) {
  const got = [];
  for (let k = 0; k < n; k++) {
    const h = G.players[desde].hand; if (!h.length) break;
    let i = typeof eligeDeMano39 === 'function' ? await eligeDeMano39(desde, hacia, n > 1 ? `${k + 1} de ${n}` : '') : -1;
    if (!(i >= 0 && i < h.length)) i = Math.floor(gRnd() * h.length);
    const c = h.splice(i, 1)[0]; G.players[hacia].hand.push(c); got.push(c);
    if (typeof revela39 === 'function') await revela39(hacia, c, desde);
  }
  return got;
}
function robarDelMazo(pid, n) { for (let i = 0; i < n; i++) drawFor(pid, true); }
// cartas que acompañan a una criatura (objetos, fusionadas, hechizos colocados encima)
function limpiarAdjuntos(pid) {
  const p = G.players[pid];
  aCementerio(p.objetos || [], p.fusion || [], p.hechizosActivos || []);
  p.objetos = []; p.fusion = []; p.hechizosActivos = [];
}

// ── Estado de criatura retirada del Puesto (a la mano, capturada, intercambiada) ──
// Suma o resta a la fuerza de la criatura dejando apuntado quién lo hizo (para el desglose del combate)
function sumarMod(c, v, nombre, det = '') {
  if (!c || !v) return;
  c.mod = (c.mod || 0) + v;
  const L = c._mods = c._mods || [], u = L[L.length - 1];
  if (u && u.n === nombre) { u.v += v; if (det) u.d = det; } else L.push({ n: nombre, v, d: det });
}
function limpiarEstadoCriatura(c) {
  if (!c) return c;
  ['_charry', '_recaida', '_tipoForzado', 'combateMod', '_habTurno', '_hab_infinita', '_habCopiada', '_fijo', '_cuentaTratos', '_cuentaDescartes', '_combates', '_majUsado', '_mods', '_fijoDe'].forEach(k => delete c[k]);
  c.mod = 0; c.combateMod = 0;
  return c;
}
function retirarCriatura(pid, destino) {   // destino: 'mano' (del dueño) o pid que la recibe en la mano
  const p = G.players[pid], c = p.puesto; if (!c) return null;
  limpiarAdjuntos(pid); p.puesto = null; limpiarEstadoCriatura(c);
  const to = destino === 'mano' ? pid : destino;
  if (to !== null && to !== undefined) { G.players[to].hand.push(c); checkDiscard(to); }
  return c;
}

// ── Fuerza efectiva ──
function objetosVivos(pid) { return (G.players[pid].objetos || []).filter(o => !o._digAnulado || tienePersonaje(pid, 'Roman')); }
// Orden del recuento final: primero quien ha llegado a la meta de fichas Ferlaner (v24), después por puntos
function ordenFinal(a, b) { const g = G && G._gana10; if (g !== undefined && g !== null) { if (a.i === g && b.i !== g) return -1; if (b.i === g && a.i !== g) return 1; } return b.total - a.total; }
// Adictos a la tinta (v23): −2 si el Personaje de quien la lleva tiene algún tatuaje (se mira siempre el de ahora)
function valorObjeto(o, pid) { if (o.especial === 'tinta_dinamico' && typeof tatuado23 === 'function') return tatuado23(pid) ? -2 : 0; return o._valor !== undefined ? o._valor : (o.mod || 0); }
function sumaObjetos(pid) { let s = 0; for (const o of objetosVivos(pid)) s += valorObjeto(o, pid); return s; }
// ¿Quién puma? El fuma (v22): ×2 si el Personaje de quien la lleva es uno de estos; si no, ÷2 (se mira siempre el Personaje de ahora)
const PUMA_SI = ['Roman', 'Laura', 'Virginia', 'Naiara', 'Elvira', 'Jose Angel', 'Lele'];
function factorPuma(pid) { return tienePersonaje(pid, ...PUMA_SI) ? 2 : 0.5; }
function factorObjetos(pid) { let f = 1; for (const o of objetosVivos(pid)) { if (o.especial === 'div2') f *= 0.5; if (o.especial === 'mult_div2') f *= factorPuma(pid); } return f; }
// rival: criatura con la que se enfrenta (para tipos); ctx: combate en curso (para anulaciones)
function fzEf(pid, rival = null, ctx = null, side = null) {
  const p = G.players[pid], c = p && p.puesto; if (!c) return 0;
  if (G.ferfeccion && G.players[G.ferfeccion.pid] && G.players[G.ferfeccion.pid].puesto && G.players[G.ferfeccion.pid].puesto.uid === G.ferfeccion.uid) return 1;
  const habOn = !c._charry && !(ctx && side && ctx.noHab && ctx.noHab[side]);
  let base = (c._fijo !== undefined && c._fijo !== null) ? c._fijo : (c.fuerza || 0);
  const H = habOn && HABS[habId(c)];
  if (H && H.mulBase) base = base * H.mulBase(c, pid, rival);
  let f = base + (c.mod || 0) + sumaObjetos(pid) + (c.combateMod || 0);
  if (H && H.pasiva) f += H.pasiva(c, pid, rival, ctx) || 0;
  f = f * factorObjetos(pid);
  if (ctx && side) { const e = ctx._eval && ctx._eval[side]; if (e) { if (e.set !== null && e.set !== undefined) f = e.set; f = f * e.mult + e.add; } }
  return Math.max(0, Math.floor(f));
}
// fuerza que se muestra fuera del combate
function fzMostrar(pid) { return fzEf(pid); }

// ── Habilidades: disponibilidad y usos ──
function habId(c) { return c && ((c._habCopiada && c._habCopiada.id) || (c.hab && c.hab.id)); }
function esLegendariaHab(c) { return !!(c && (c.legendaria || c.jose || c._hab_infinita)); }
// SUPOSICIÓN (configurable): las legendarias usan su habilidad sin límite en la partida, pero una vez por turno,
// porque si no algunas se podrían encadenar sin fin en el mismo turno (El Zurdo, Las Supernenas…).
const LEG_UNA_VEZ_POR_TURNO = true;
function habUsable(c) {
  if (!c || !habId(c)) return false;
  if (c._charry) return false;
  if (G.opio && G.opio.activo) return false;
  if (esLegendariaHab(c)) return LEG_UNA_VEZ_POR_TURNO ? c._habTurno !== turnoKey() : true;
  return !c.habUsada;
}
function gastarHab(c) { if (esLegendariaHab(c)) c._habTurno = turnoKey(); else c.habUsada = true; }
// compatibilidad con la interfaz antigua
canUseHab = habUsable; markHabUsed = gastarHab;
window.canUseHab = habUsable; window.markHabUsed = gastarHab;

// ── Preguntas que se recuerdan durante la partida (edades entre Personajes, etc.) ──
async function preguntaMayor(pidA, pidB, que = 'Personaje') {
  const a = personajesDe(pidA)[0] || _nrm(G.personajesAsign[pidA].name), b = personajesDe(pidB)[0] || _nrm(G.personajesAsign[pidB].name);
  const k = [a, b].sort().join('|'); G._edades = G._edades || {};
  if (G._edades[k] === undefined) {
    const na = (G.players[pidA].banca.personaje || G.personajesAsign[pidA]).name, nb = (G.players[pidB].banca.personaje || G.personajesAsign[pidB]).name;
    const v = await ui.opcion({ kick: 'Pregunta a la mesa', titulo: `¿Quién tiene más edad?`, emoji: '🎂', texto: `Entre los ${que}s ${esc(na)} y ${esc(nb)}.`, opciones: [{ label: esc(na), value: a }, { label: esc(nb), value: b }] });
    G._edades[k] = v;
  }
  return G._edades[k] === a;   // true si el de pidA es mayor
}

// ── Muerte de una criatura (combate, bombas, explosiones…) con sus efectos de muerte ──
async function matarCriatura(pid, { por = null, causa = 'combate' } = {}) {
  const p = G.players[pid], c = p.puesto; if (!c) return false;
  const H = HABS[habId(c)], bloqueada = c._charry !== undefined;
  // Majquitos: con Fer o Kike como Personaje aguanta una vez más
  if (H && H.salvaMuerte && !bloqueada && await H.salvaMuerte(c, pid)) return false;
  limpiarAdjuntos(pid); p.puesto = null; limpiarEstadoCriatura(c); aCementerio(c);
  addLog(`⚰️ ${c.emoji || ''} ${c.name} (${pName(pid)}) va al cementerio`, 'combate');
  // apuesta de La Necroporra sobre este jugador en esta ronda
  const np = (G._necro || []).filter(x => x.sobre === pid && x.ronda === G.round);
  for (const x of np) { if (G.players[pid].ferlaner > 0) { G.players[pid].ferlaner--; G.players[x.de].ferlaner++; addLog(`💀 La Necroporra acierta: ${pName(x.de)} roba una ficha Ferlaner a ${pName(pid)}`, 'ferlaner'); FX6.monedas(pid); } }
  G._necro = (G._necro || []).filter(x => !np.includes(x));
  if (H && H.alMorir && !bloqueada) await H.alMorir(c, pid, por, causa);
  return true;
}
