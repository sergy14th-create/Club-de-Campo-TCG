// ══════════════ v23 · LA MESA: TUS FICHAS A LA VISTA, LA FECHA DE MADRID, SITIOS ABIERTOS, LA PATATA CON RELOJ… ══════════════

// ── 1) Las fichas Ferlaner de quien mira la mesa (tú contra la IA; el del turno en un solo dispositivo) van más
//       cerca del borde y a la izquierda, por debajo de la mano, para que la mano no las tape ──
ferlanerBase = function (pid) {
  const sl = slots[pid]; if (!sl) return null;
  const ang = sl.angle, quienMira = (G && G.modo === 'ia' && G.humano >= 0) ? G.humano : (G ? G.turn : -1), isOwn = pid === quienMira;
  const pDist = isOwn ? 2.85 : 3.05, off = isOwn ? 1.95 : 0.62;
  const baseX = Math.sin(ang) * pDist, baseZ = Math.cos(ang) * pDist, leftX = -Math.cos(ang), leftZ = Math.sin(ang);
  return { x: baseX + leftX * off, z: baseZ + leftZ * off, leftX, leftZ, ang, isOwn };
};
window.ferlanerBase = ferlanerBase;

// ── 2) La fecha de hoy en Madrid, sacada de internet (cabecera Date del propio servidor de la web) ──
const FECHA23 = { mes: null, dia: null, cuando: 0, pidiendo: false };
async function pedirFecha23() {
  if (FECHA23.pidiendo || !/^https?:$/.test(location.protocol)) return;
  FECHA23.pidiendo = true;
  try {
    const r = await fetch(location.href.split('#')[0].split('?')[0] + '?fecha=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
    const d = r.headers.get('Date'); if (!d) throw new Error('sin fecha');
    const f = new Date(d), partes = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', month: 'numeric', day: 'numeric' }).formatToParts(f);
    FECHA23.mes = +partes.find(p => p.type === 'month').value; FECHA23.dia = +partes.find(p => p.type === 'day').value; FECHA23.cuando = Date.now();
  } catch (e) { if (Date.now() - FECHA23.cuando > 6 * 3600e3) FECHA23.mes = null; }
  finally { FECHA23.pidiendo = false; }
}
function mesMadrid23() { if (!FECHA23.cuando || Date.now() - FECHA23.cuando > 30 * 60000) pedirFecha23(); return FECHA23.mes; }
window.mesMadrid23 = mesMadrid23; window.FECHA23 = FECHA23;
pedirFecha23(); setInterval(() => { if (G && G.players) pedirFecha23(); }, 30 * 60000);
addEventListener('online', pedirFecha23);

// ── 3) Sitios abiertos (De aquí no nos mueven): los cerrados no valen. Un escenario nuevo es cerrado si no se dice. ──
const ABIERTOS23 = new Set(['terraza', 'montana', 'playa', 'lucky', 'plaza']);
Object.entries(ESCENARIOS).forEach(([k, E]) => { E.abierto = ABIERTOS23.has(k); });
function escenarioAbierto23(id) { const E = ESCENARIOS[id]; return !!(E && E.abierto); }
window.escenarioAbierto23 = escenarioAbierto23;

// ── 4) Patata caliente: a los 9 minutos pasa la policía (cruza la pantalla) y explota ──
// El reloj corre mientras se juega (no cuenta con la app en segundo plano ni con el menú abierto) y no se
// reinicia al rularla. Se ve en el marcador 🥔 de arriba y en los estados del jugador; tocándolo, los detalles.
const PATATA_MS23 = 9 * 60000;
const _mmss23 = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
(function () {
  const hud = document.getElementById('hud'); if (!hud || document.getElementById('pat23')) return;
  hud.insertAdjacentHTML('beforeend', '<button id="pat23" hidden title="Patata caliente"></button>');
  document.getElementById('pat23').onclick = ev => { ev.stopPropagation(); infoPatata23(); };
})();
function infoPatata23() {
  const P = G && G.patata; if (!P) return;
  if (document.getElementById('overlay').style.display === 'flex' || OV23.abierto) return;
  ui.aviso({ kick: 'Patata caliente', titulo: `Explota en ${_mmss23(P.rest === undefined ? PATATA_MS23 : P.rest)}`, emoji: '🥔', texto: `La lleva la criatura de ${_who(P.pid)}. A los 9 minutos pasa un coche de la policía 🚓 y la patata explota: la criatura que la tenga en ese momento muere.${analogo23('En persona explotaría cuando pasara un coche de policía de verdad. Aquí el coche pasa a los 9 minutos exactos de ponerla en juego.')}` });
}
let _ultP23 = performance.now();
function _seguro23() {
  if (!G || !G.players || G.finished) return false;
  if (G._flujo || G.combate || G.combatePendiente || G.attackMode || G.tratoMode || G.discardMode) return false;
  if ((typeof BATTLE !== 'undefined' && BATTLE.on) || OV23.abierto || _uiResolve) return false;
  if (document.getElementById('overlay').style.display === 'flex') return false;
  if (typeof IA8 !== 'undefined' && IA8.ocupado) return false;
  return true;
}
function _pintaPatata23() {
  const b = document.getElementById('pat23'); if (!b) return;
  const P = G && G.players && G.patata, menu = typeof M7 !== 'undefined' && M7.abierto && M7.abierto();
  if (!P || menu) { b.hidden = true; return; }
  b.hidden = false; b.style.setProperty('--pc', PC[P.pid % 8]);
  const r = P.rest === undefined ? PATATA_MS23 : P.rest; b.classList.toggle('prisa', r < 60000);
  b.innerHTML = `🥔 <b>${_mmss23(r)}</b><small>${esc(shortName(P.pid))}</small>`;
}
setInterval(() => {
  const ahora = performance.now(), dt = ahora - _ultP23; _ultP23 = ahora;
  try {
    if (typeof syncPatata39 === 'function') syncPatata39();   // v39: quién la lleva (o si se fue al cementerio con su criatura)
    const P = G && G.players && G.patata; _pintaPatata23(); if (!P) return;
    if (RT23.auto()) return;   // en las pruebas automáticas el reloj no corre ni toca nada (la partida tiene que ser repetible)
    if (P.rest === undefined) P.rest = PATATA_MS23;
    const menu = typeof M7 !== 'undefined' && M7.abierto && M7.abierto();
    if (!document.hidden && !menu && dt < 3000 && !G.finished && P.rest > 0) P.rest -= dt;
    if (P.rest <= 0 && !P.policia) { P.policia = true; policia23(P.pid); }
    if (P.policia && !P.explotando && _seguro23()) explotaPatata23();
  } catch (e) { }
}, 250);
function policia23(pid) {
  const el = document.createElement('div'); el.className = 'pol23';
  el.innerHTML = `<div class="pol23-coche">🚓</div><div class="pol23-txt">¡Pasa la policía! La patata explota en manos de <b style="color:${PC[pid % 8]}">${esc(shortName(pid))}</b></div>`;
  document.body.appendChild(el); setTimeout(() => el.remove(), 4200);
  try { sfx.whoosh(); } catch (e) { }
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; g.gain.value = 0.05; o.connect(g); g.connect(ac.destination); const t = ac.currentTime; for (let k = 0; k < 6; k++) { o.frequency.setValueAtTime(k % 2 ? 620 : 900, t + k * 0.35); } o.start(t); o.stop(t + 2.1); setTimeout(() => ac.close(), 2600); } catch (e) { }
  addLog(`🚓 ¡Pasa la policía! Han pasado los 9 minutos de la patata caliente`, 'combate');
}
async function explotaPatata23() {   // v39: la patata va equipada a una criatura: explota con ella
  if (typeof syncPatata39 === 'function') syncPatata39();
  const P = G.patata; if (!P) return; P.explotando = true; G._flujo = true;
  try {
    const pid = P.pid, L = G.players[pid].objetos || [], i = P.uid ? L.findIndex(o => o.uid === P.uid) : -1;
    G.patata = null; if (i >= 0) aCementerio({ ...L.splice(i, 1)[0], equipadoEn: null }); else if (P.card) aCementerio(P.card);
    FX6.explosion(G.players[pid].puesto ? FX6.puesto(pid) : FX6.asiento(pid), 1.2);
    addLog(`🚓💥 La patata caliente explota en ${(G.players[pid].puesto || {}).name || 'la mesa'} de ${pName(pid)}`, 'combate'); try { sfx.impact(); } catch (e) { }
    if (G.players[pid].puesto) await matarCriatura(pid, { causa: 'explosion' });
  } catch (e) { console.error(e); }
  finally { G._flujo = false; render(); _pintaPatata23(); try { saveGame('patata'); } catch (e) { } }
}
// El botón «¡Pasa la policía!» ya no hace explotar la patata: enseña cuánto le queda
pasaLaPolicia = async function () {
  const P = G.patata; if (!P) return;
  await ui.aviso({ kick: 'Patata caliente', titulo: `Explota en ${_mmss23(P.rest === undefined ? PATATA_MS23 : P.rest)}`, emoji: '🥔', texto: `La lleva la criatura de ${_who(P.pid)}. El coche de la policía pasa solo a los 9 minutos.` });
};
window.pasaLaPolicia = pasaLaPolicia;
estadosDe = (o => function (pid) {
  const s = o.apply(this, arguments);
  if (G.patata && G.patata.pid === pid) { const i = s.findIndex(x => x[0] === '🥔'); const t = ['🥔', `Patata caliente: explota en ${_mmss23(G.patata.rest === undefined ? PATATA_MS23 : G.patata.rest)}`]; if (i >= 0) s[i] = t; else s.push(t); }
  if (G._racha && G._racha[pid] && G._racha[pid].n >= 3) s.push(['📋', `Lleva ${G._racha[pid].n} ataques seguidos a ${shortName(G._racha[pid].a)}`]);
  return s;
})(estadosDe);
window.estadosDe = estadosDe;

// ── 5) Los Charry Blinders: en cada turno suyo, el afectado decide si paga 2 fichas Ferlaner para librarse (v35; antes, de trato).
//    Se le pregunta a quien juega en persona, también al invitado en su móvil; la IA decide en su turno ──
nextTurn = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const pid = G.turn, p = G.players && G.players[pid], c = p && p.puesto;
    if (c && c._charry !== undefined && c._charry && !G.finished && RT23.persona(pid)) {
      const de = c._charry.de;
      if ((p.ferlaner || 0) < 2) addLog(`🎩 Los Charry Blinders: ${pName(pid)} no tiene 2 fichas Ferlaner para librarse`, 'hab');
      else { G._flujo = true; setTimeout(async () => {
        if (G.turn !== pid || !G.players[pid].puesto || G.players[pid].puesto._charry === undefined) { G._flujo = false; return; }
        let si = false;
        try { si = await conDueno(pid, () => ui.siNo({ kick: 'Los Charry Blinders', titulo: `${shortName(pid)}: ¿le das 2 fichas Ferlaner a ${shortName(de)} para librarte?`, emoji: '🎩', texto: `Tu criatura está inutilizada por Los Charry Blinders. Tienes ${G.players[pid].ferlaner} fichas Ferlaner. Si dices que no, tu criatura sigue inutilizada y te lo volverá a preguntar en tu próximo turno.`, si: 'Sí, se las doy', no: 'No' })); }
        finally { G._flujo = false; }
        if (si && G.turn === pid) await librarseCharry(); else { addLog(`🎩 ${pName(pid)} sigue con Los Charry Blinders`, 'hab'); render(); }
      }, 0); }
    }
  } catch (e) { console.error(e); }
  return r;
})(nextTurn);
window.nextTurn = nextTurn;

// ── 6) Ataques seguidos al mismo rival (Inspección sorpresa). En la Fase 1 no cuenta: ahí solo se puede atacar al de la derecha ──
declararAtaque = (o => async function (tid) {
  try {
    const atk = G.turn;
    if (!puedeAtacar(atk) && !protegidoContra(tid, atk)) {
      G._racha = G._racha || {};
      if (G.phase < 2) delete G._racha[atk];
      else { const r = G._racha[atk]; G._racha[atk] = r && r.a === tid ? { a: tid, n: r.n + 1 } : { a: tid, n: 1 }; if (G._racha[atk].n === 3) addLog(`📋 ${pName(atk)} ataca por tercera vez seguida a ${pName(tid)}`, 'hab'); }
    }
  } catch (e) { }
  return o.apply(this, arguments);
})(declararAtaque);

// ── 7) La IA espera mientras hay un minijuego en pantalla ──
_iaTick = (o => function () { if (OV23.abierto) return; return o.apply(this, arguments); })(_iaTick);
