// ══════════════ v39 · ROBAR A CIEGAS, LA PATATA EQUIPADA Y NEO NÀJERAYX QUE NO OLVIDA ══════════════
// 1) Cuando una persona roba una carta al azar de la mano de un rival (hechizos, instantáneas, habilidades o un trato
//    con la IA), ve la mano del rival boca abajo, en abanico y con el dorso de su funda, y elige una. La carta se da la
//    vuelta, se ve cuál era y se va a su mano. La IA (y las pruebas rápidas) siguen robando al azar. En línea lo elige
//    el invitado en su móvil (la ventana boca abajo viaja sin los datos de las cartas).
// 2) La patata caliente ahora es un objeto equipado a una criatura (ver v6_cartas, v6_turnos y v23_mesa): aquí, quién
//    la lleva en cada momento (si su criatura muere, se va con ella al cementerio).
// 3) Neo Nàjerayx: cada carta que descartes de tu mano le suma +1 para siempre (mientras siga en juego), también las
//    que descartes en combate con «Descartar para sumar».

// ── 1) Robar a ciegas ──
let _dorso39 = { k: null, url: '' };
function dorsoURL39() {   // el dorso de la funda que llevas (el mismo que se ve en las manos de la mesa)
  try {
    const k = typeof fundaActual === 'function' ? fundaActual() : '';
    if (_dorso39.k === k && _dorso39.url) return _dorso39.url;
    const im = backTex(false).image; let url = '';
    if (im && im.toDataURL) url = im.toDataURL('image/jpeg', 0.85); else if (im && im.src) url = im.src;
    _dorso39 = { k, url }; return url;
  } catch (e) { return ''; }
}
// devuelve la posición de la carta elegida en la mano del rival, o −1 si toca al azar (IA, pruebas rápidas)
async function eligeDeMano39(desde, hacia, sub = '') {
  const h = G && G.players && G.players[desde] && G.players[desde].hand; if (!h || !h.length) return -1;
  if (RT23.auto() || !RT23.persona(hacia)) return -1;
  const cartas = h.map((_, i) => ({ uid: 'd39_' + i, name: '' }));   // boca abajo: no viaja nada de las cartas de verdad
  const r = await conDueno(hacia, () => ui.cartas({ kick: sub ? `Robar a ciegas · ${sub}` : 'Robar a ciegas', titulo: `Elige una carta de ${esc(shortName(desde))}`, emoji: '🂠',
    texto: 'Están boca abajo: toca la que quieras llevarte.', cartas, n: 1, oculto: true }));
  const u = r && r[0], i = u ? parseInt(String(u).replace('d39_', ''), 10) : -1;
  return Number.isFinite(i) ? i : -1;
}
window.eligeDeMano39 = eligeDeMano39;
// el abanico boca abajo: decora la ventana de cartas ocultas (aquí y en el móvil del invitado)
function decora39() {
  document.querySelectorAll('#modal .ui-cards:not(.d39)').forEach(box => {
    if (!box.querySelector('.ui-back')) return;
    box.classList.add('d39');
    const url = dorsoURL39(), bs = [...box.querySelectorAll('.ui-card')], n = bs.length;
    bs.forEach((b, k) => {
      const d = k - (n - 1) / 2;
      b.style.setProperty('--n', n); b.style.setProperty('--rot', (d * Math.min(7, 36 / Math.max(1, n))).toFixed(1) + 'deg'); b.style.setProperty('--dy', (Math.abs(d) * Math.abs(d) * 2.2).toFixed(1) + 'px');
      const sp = b.querySelector('.ui-back'); if (sp && url) sp.style.backgroundImage = `url("${url}")`;
    });
  });
}
new MutationObserver(() => { try { decora39(); } catch (e) { } }).observe(document.body, { childList: true, subtree: true });

// se da la vuelta, se ve cuál era y se va a tu mano
function muestraRobo39(pid, card, de) {
  if (typeof RED !== 'undefined' && RED.sinPersona) return Promise.resolve(true);   // (si el invitado se fue, no se le enseña a nadie)
  return new Promise(res => {
    const viejo = document.getElementById('rev39'); if (viejo) viejo.remove();
    const el = document.createElement('div'); el.id = 'rev39'; el.className = 'r39';
    const quien = de !== undefined && de !== null && G && G.players && G.players[de] ? ` de ${esc(shortName(de))}` : '';
    el.innerHTML = `<div class="r39-carta"><div class="r39-in"><div class="r39-dorso"></div><div class="r39-cara"></div></div></div><div class="r39-txt">Te llevas <b>${esc(card.name || '')}</b>${quien}</div>`;
    const url = dorsoURL39(); if (url) el.querySelector('.r39-dorso').style.backgroundImage = `url("${url}")`;
    try { const cv = faceCanvas(card); if (cv) el.querySelector('.r39-cara').appendChild(cv); } catch (e) { }
    let hecho = false; const fin = () => { if (hecho) return; hecho = true; el.remove(); res(true); };
    el.onclick = fin;
    document.body.appendChild(el);
    void el.offsetWidth; el.classList.add('ver');
    setTimeout(() => el.classList.add('gira'), 380);
    setTimeout(() => el.classList.add('vuela'), 1650);
    setTimeout(fin, 2300);
    try { sfx.whoosh(); } catch (e) { }
  });
}
window.muestraRobo39 = muestraRobo39;
async function revela39(pid, card, de) {
  if (!card || !G || !G.players || RT23.auto() || !RT23.persona(pid)) return;
  const red = typeof enRed25 === 'function' && enRed25();
  if (red && RED.modo === 'anfitrion' && typeof esRemoto === 'function' && esRemoto(pid)) {
    if (RED.sinPersona) return;
    return pedir25(pid, 'fn', { f: 'muestraRobo39', a: [pid, JSON.parse(JSON.stringify(card)), de] });
  }
  if (red && RED.modo === 'invitado') return;
  return muestraRobo39(pid, card, de);
}
window.revela39 = revela39;
try { FN_OK25.add('muestraRobo39'); } catch (e) { }

// ── 2) La patata caliente: quién la lleva ──
function syncPatata39() {
  const P = G && G.players && G.patata; if (!P || P.explotando) return;
  if (!P.uid) {   // partidas guardadas con la patata de antes (en manos del jugador): se le pega a su criatura
    const q = G.players[P.pid];
    if (P.card && q && q.puesto) { const o = { ...P.card, equipadoEn: P.pid, equipadoPor: P.de }; (q.objetos = q.objetos || []).push(o); P.uid = o.uid; delete P.card; }
    return;
  }
  const i = G.players.findIndex(q => (q.objetos || []).some(o => o.uid === P.uid));
  if (i < 0) { G.patata = null; return; }   // se fue al cementerio con su criatura (o se la llevó otra carta)
  P.pid = i;
}
window.syncPatata39 = syncPatata39;

// ── 3) Neo Nàjerayx: lo descartado se queda ──
if (typeof HABS !== 'undefined' && HABS.neo) {
  HABS.neo.pasiva = c => c._cuentaDescartes || 0;
  HABS.neo.pasivaTxt = (c, pid, r, v) => `${v} carta${v > 1 ? 's' : ''} descartada${v > 1 ? 's' : ''} (se quedan)`;
  HABS.neo.usar = async function (c, pid, ctx, side) {
    const neo = G.players[pid].puesto || c, ya = neo._cuentaDescartes || 0;
    const mano = G.players[pid].hand.filter(x => x.tipo_carta !== 'corrupta');
    const riv = ((G.players[side === 'a' ? ctx.def : ctx.atk] || {}).puesto || {}).name || 'su rival';
    const n = await ui.numero({ kick: 'Neo Nàjerayx', titulo: `${shortName(pid)}, ¿cuántas cartas descartas?`, emoji: '🕶️',
      texto: `Neo (${fzEf(pid)}${ya ? `, ya lleva +${ya}` : ''}) se enfrenta a ${esc(riv)}. Cada carta que descartes de tu mano le suma +1 para siempre, mientras siga en juego. Con 0 no descartas ninguna.`, min: 0, max: mano.length });
    if (!n) return false;
    const ids = n >= mano.length ? mano.map(x => x.uid) : await ui.cartas({ kick: 'Neo Nàjerayx', titulo: `Elige ${n === 1 ? 'la carta' : `las ${n} cartas`} que descartas`, emoji: '🕶️', cartas: mano, n });
    if (!ids || !ids.length) return false;
    let k = 0; ids.forEach(u => { const x = sacarDeMano(pid, u); if (x) { aCementerio(x); k++; } });
    neo._cuentaDescartes = ya + k;
    FX6.magia(FX6.puesto(pid), 0x7fffd0); addLog(`🕶️ Neo Nàjerayx: ${pName(pid)} descarta ${k} → +${k} para siempre (lleva +${neo._cuentaDescartes})`, 'hab'); return true;
  };
}
