// ══════════════ v36 · TRATOS CON LA IA ══════════════
// Hasta ahora los tratos solo existían en multijugador local (pasándoos el móvil). Ahora también contra la IA:
//  1) eliges con quién (cualquier rival, salvo con el que cerraste tu último trato);
//  2) qué le ofreces: una carta de tu mano o una al azar;
//  3) qué le pides: una al azar de su mano o una de un tipo (y elige él cuál te da: la que menos le duele);
//  4) la IA acepta si le conviene (cuenta también la ficha de trato que se lleva); la Carta Corrupta, ni regalada;
//  5) la prueba de confianza la decide el dado (con 4 o más coincidís): un intento más por cada ficha de trato.
// Si sale bien se cambian las cartas y cada uno se lleva su ficha de trato (con «Ataque a traición» incluido, por
// closeTrato). Si la prueba sale mal, ese turno ya no hay más tratos; si la IA no acepta, puedes ofrecerle otra cosa.
// En línea los tratos siguen sin estar (llegarán más adelante).

const TRATO36 = { pend: null, hecho: null, enCurso: false };
const PIDE36 = [
  { k: 'azar', label: '🎲 Una al azar', no: 'cartas en la mano', f: null },
  { k: 'criatura', label: '🐾 Una criatura', no: 'ninguna criatura', f: c => ['criatura', 'legendaria', 'jose'].includes(c.tipo_carta) },
  { k: 'objeto', label: '🧰 Un objeto', no: 'ningún objeto', f: c => c.tipo_carta === 'objeto' },
  { k: 'hechizo', label: '📖 Un hechizo', no: 'ningún hechizo', f: c => c.tipo_carta === 'hechizo' },
  { k: 'instantanea', label: '⚡ Una instantánea', no: 'ninguna instantánea', f: c => c.tipo_carta === 'instantanea' },
  { k: 'roja', label: '🟥 Una roja', sub: 'personaje, lugar o elemento', no: 'ninguna carta roja', f: c => !!c.red },
];
const NO36 = ['Eso no me renta', 'Ni de broma', 'Tendrás que ofrecer algo mejor', 'Mejor otro día', 'Me estás timando'];

const tratoIAvale36 = () => !!(G && G.players && typeof modoIA === 'function' && modoIA() && !(typeof enRed25 === 'function' && enRed25()) && G.humano >= 0);
function rivalesTrato36(pid) {
  const ult = G.players[pid] && G.players[pid].ultimoTratoWith;
  return G.players.map((_, i) => i).filter(i => i !== pid && i !== ult && G.players[i]);
}
// ¿se puede proponer un trato ahora mismo? (tu turno, ya has robado y no has hecho otro)
function tratoIAPosible36() {
  if (!tratoIAvale36() || G.turn !== G.humano || TRATO36.enCurso) return false;
  if (!G.robado || G.tratoHecho || G.discardMode || G.attackMode || G.combate || G.finished) return false;
  if (G._tratoFallo36 === G._turnoN) return false;
  return rivalesTrato36(G.turn).length > 0 && G.players[G.turn].hand.length > 0;
}
window.tratoIAPosible36 = tratoIAPosible36;

const _val36 = c => c ? (typeof _valorCarta === 'function' ? _valorCarta(c) : 3) : 0;
const _media36 = cs => cs.length ? cs.reduce((a, c) => a + _val36(c), 0) / cs.length : 0;
const _rnd36 = () => (typeof IA8 !== 'undefined' && IA8.rnd ? IA8.rnd() : Math.random());

// la IA decide: ¿le compensa? (lo que recibe + la ficha de trato que se lleva, contra lo que da)
function iaAcepta36(riv, doy, mano, pide, da) {
  const R = G.players[riv];
  const recibe = doy ? _val36(doy) : _media36(mano.filter(c => c.tipo_carta !== 'corrupta'));
  let pierde = da ? _val36(da) : _media36(R.hand);
  if (!da && R.hand.some(c => c.tipo_carta === 'corrupta')) pierde -= 3;   // a lo mejor cuela la Corrupta
  return recibe + 1.5 + (_rnd36() - 0.5) * 2 - pierde >= 0;
}
window.iaAcepta36 = iaAcepta36;

async function tratoIA36() {
  if (!tratoIAPosible36()) {
    if (G && G.players && !G.robado) addLog('Primero roba');
    else if (G && G.players && (G.tratoHecho || G._tratoFallo36 === G._turnoN)) addLog('Solo 1 trato por ronda');
    render(); return;
  }
  const yo = G.turn, me = G.players[yo];
  TRATO36.enCurso = true; G.tratoMode = true; selUID = null; G.selected = null; render();
  try {
    const ops = rivalesTrato36(yo), ult = me.ultimoTratoWith;
    const nota = ult !== undefined && ult !== null && G.players[ult] && ult !== yo ? `Con ${esc(shortName(ult))} no puedes: fue tu último trato.` : '';
    const riv = ops.length === 1 ? ops[0] : await ui.jugador({ kick: 'Trato', titulo: '¿Con quién quieres hacer un trato?', emoji: '🤝', texto: nota, opciones: ops, cancelar: true });
    if (riv === null || riv === undefined) return;
    const kick = `Trato con ${shortName(riv)}`;
    const modo = await ui.opcion({ kick, titulo: '¿Qué le ofreces?', emoji: '🤝', texto: 'Una carta de tu mano a cambio de otra suya. Si sale bien, cada uno se lleva además una ficha de trato.',
      opciones: [{ label: '🃏 Elegir una carta de mi mano', value: 'elegir' }, { label: '🎲 Una carta al azar de mi mano', value: 'azar' }], cancelar: true });
    if (!modo) return;
    let doy = null;
    if (modo === 'elegir') {
      const u = await ui.cartas({ kick, titulo: '¿Qué carta le ofreces?', emoji: '🃏', cartas: me.hand.slice(), n: 1, cancelar: true });
      if (!u || !u.length) return;
      doy = me.hand.find(c => c.uid === u[0]); if (!doy) return;
    }
    const pide = await ui.opcion({ kick, titulo: `¿Qué le pides a ${esc(shortName(riv))}?`, emoji: '🤝', cols: true,
      texto: 'No ves su mano: le pides una carta al azar o una de un tipo, y elige él cuál te da.',
      opciones: PIDE36.map(x => ({ label: x.label + (x.sub ? `<small>${x.sub}</small>` : ''), value: x.k })), cancelar: true });
    if (!pide) return;
    const R = G.players[riv], P = PIDE36.find(x => x.k === pide);
    const suyas = P.f ? R.hand.filter(P.f) : R.hand.slice();
    if (!suyas.length) { await ui.aviso({ kick, titulo: `${esc(shortName(riv))} no tiene ${P.no}`, emoji: '🤷', texto: 'Prueba a pedirle otra cosa.' }); return; }
    if (doy && doy.tipo_carta === 'corrupta') {
      await ui.aviso({ kick, titulo: `${esc(shortName(riv))} no lo quiere`, emoji: '☠️', texto: '«¿La Carta Corrupta? ¡Quita, quita!» Así, a la vista, no te la va a coger nadie.' });
      addLog(`🤝 ${pName(riv)} rechaza el trato de ${pName(yo)}`); return;
    }
    // si pide un tipo, la IA da la que menos le duele de ese tipo; si es al azar, se saca al cerrar el trato
    const da = P.f ? suyas.slice().sort((a, b) => _val36(a) - _val36(b))[0] : null;
    if (!iaAcepta36(riv, doy, me.hand, pide, da)) {
      await ui.aviso({ kick, titulo: `${esc(shortName(riv))} no acepta`, emoji: '🙅', texto: `«${NO36[Math.floor(_rnd36() * NO36.length)]}». Puedes ofrecerle otra cosa o probar con otro.` });
      addLog(`🤝 ${pName(riv)} rechaza el trato de ${pName(yo)}`); return;
    }
    // la prueba de confianza: contra la IA, el dado
    const max = 1 + (me.tratos || 0); let ok = false;
    for (let i = 1; i <= max && !ok; i++) {
      const r = 1 + Math.floor(gRnd() * 6); ok = r >= 4;
      const quedan = max - i;
      await ui.tirada({ titulo: `Prueba de confianza · intento ${i} de ${max}`, emoji: '🤝', tipo: 'dado', resultados: [r],
        texto: i === 1 ? `¡${esc(shortName(riv))} acepta el trato! Ahora tenéis que coincidir en una palabra.` + (typeof analogo23 === 'function' ? analogo23('Contra la IA no se puede buscar la palabra «a medio camino», así que lo decide el dado: con 4 o más, coincidís. Tienes un intento más por cada ficha de trato.') : '') : '',
        nota: ok ? '✅ ¡Coincidís! Trato cerrado' : quedan ? `❌ No coincidís. Te queda${quedan > 1 ? 'n' : ''} ${quedan} intento${quedan > 1 ? 's' : ''}` : '❌ No coincidís. No hay trato' });
    }
    if (!ok) { G._tratoFallo36 = G._turnoN; addLog(`🤝 ${pName(yo)} y ${pName(riv)} no coinciden en la palabra: no hay trato`); return; }
    TRATO36.pend = { a: yo, b: riv, doy: doy ? doy.uid : null, pide, da: da ? da.uid : null }; TRATO36.hecho = null;
    G.tratoTarget = riv;
    await closeTrato(true);
    const H = TRATO36.hecho;
    if (H) {
      const nom = c => c ? `<b>${esc(c.name)}</b>` : 'nada';
      const extra = H.da && H.da.tipo_carta === 'corrupta' ? '<br>☠️ ¡Le has colado la Carta Corrupta!' : H.recibe && H.recibe.tipo_carta === 'corrupta' ? '<br>☠️ Vaya… te ha tocado la Carta Corrupta.' : '';
      const txt = !H.recibe && H.da ? `Le das ${nom(H.da)}, pero ${esc(shortName(riv))} te ha traicionado: no te llevas nada.` : !H.da && H.recibe ? `Te llevas ${nom(H.recibe)} sin darle nada: ¡traición!` : `Le das ${nom(H.da)} y te llevas ${nom(H.recibe)}.`;
      await ui.aviso({ kick, titulo: 'Trato cerrado', emoji: '🍺', texto: txt + extra });
    }
  } finally {
    TRATO36.enCurso = false; G.tratoMode = false; TRATO36.pend = null; render();
  }
}
window.tratoIA36 = tratoIA36;

// closeTrato (v6) llama aquí después de «Ataque a traición»: cada uno se lleva su parte si no le han traicionado
async function tratoCumple36(a, b, premio) {   // (v39: async, para elegir boca abajo)
  const T = TRATO36.pend; TRATO36.pend = null;
  if (!T || T.a !== a || T.b !== b) return;
  const A = G.players[a], B = G.players[b], P = PIDE36.find(x => x.k === T.pide) || PIDE36[0];
  const cA = T.doy ? A.hand.find(c => c.uid === T.doy) : A.hand[Math.floor(gRnd() * A.hand.length)];
  let cB = T.da ? B.hand.find(c => c.uid === T.da) : null;
  if (!cB && P.f) { const L = B.hand.filter(P.f).sort((x, y) => _val36(x) - _val36(y)); cB = L[0] || null; }
  if (!cB && B.hand.length && premio[a]) {   // «una al azar»: si quien la recibe es una persona, la elige boca abajo (v39)
    let i = typeof eligeDeMano39 === 'function' ? await eligeDeMano39(b, a, '') : -1;
    if (!(i >= 0 && i < B.hand.length)) i = Math.floor(gRnd() * B.hand.length);
    cB = B.hand[i];
  }
  const mueve = (de, para, c) => { const x = c && sacarDeMano(de, c.uid); if (x) G.players[para].hand.push(x); return x; };
  const daA = premio[b] ? mueve(a, b, cA) : null, daB = premio[a] ? mueve(b, a, cB) : null;
  if (daB && !T.da && typeof revela39 === 'function') await revela39(a, daB, b);   // y ve cuál era (v39)
  TRATO36.hecho = { da: daA, recibe: daB };
  addLog(`🤝 ${pName(a)} y ${pName(b)} se cambian una carta`, 'trato');
  if (daA && daA.tipo_carta === 'corrupta') addLog(`☠️ ¡La Carta Corrupta pasa a ${pName(b)}!`, 'hab');
  if (daB && daB.tipo_carta === 'corrupta') addLog(`☠️ ¡La Carta Corrupta pasa a ${pName(a)}!`, 'hab');
}
window.tratoCumple36 = tratoCumple36;

// ── El tutorial lo cuenta ──
try {
  const T = TUTO16.find(x => x.id === 'tratos');
  if (T && !T.pasos.some(p => p.t === 'Contra la IA')) {
    const i = T.pasos.findIndex(p => p.t === 'Las normas');
    T.pasos.splice(i < 0 ? T.pasos.length : i + 1, 0, { t: 'Contra la IA', h: `<p>Después de robar, el botón <b>Robar</b> se convierte en <b>Trato</b>. Le ofreces una carta de tu mano (o una al azar) y le pides una de la suya: al azar o de un tipo.</p><p>La IA acepta si le compensa. Como con ella no se puede buscar la palabra a medio camino, la prueba de confianza la decide el dado: <b>con 4 o más coincidís</b>, con un intento más por cada ficha de trato.</p>`, f: () => F16.trato() });
  }
  TUTO16.forEach(X => X.pasos.forEach(p => { if (p.t === '2 · Trato' && !/se convierte en/.test(p.h)) p.h = p.h.replace('</p>', ' Después de robar, el botón <b>Robar</b> se convierte en <b>Trato</b>.</p>'); }));
} catch (e) { }
