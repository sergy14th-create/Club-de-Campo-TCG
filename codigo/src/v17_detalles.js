// ══════════════ v17 · DETALLES: Naiara, premios conseguidos, la capital a mano y ¡VICTORIA! ══════════════

// ── El Elemento de Naiara es el Patito Soviético (como en su carta y en el manual) ──
{ const n = PERSONAJES_CARTAS.find(p => p.id === 'per_I'); if (n) { n.elemento = 'Patito Soviético'; n.elEmoji = '🦆'; } }

// ── Premios: lo que ya tienes enseña el requisito tachado (por qué lo conseguiste) ──
M7.itemPremio = (o => function (x) {
  let h = o.call(this, x);
  try {
    if (!x || x.gratis || !premioTiene(x.id)) return h;
    const cumple = (x.cond || []).filter(c => { try { return c[1](); } catch (e) { return false; } });
    const comprado = COL.premios && (COL.premios.comprados || []).includes(x.id);
    const txt = cumple.length ? `<span class="m17-logro" title="Conseguido">✓ <s>${esc(cumple.map(c => c[0]).join(' o '))}</s></span>`
      : comprado ? `<span class="m17-logro compra">🏅 Comprado${x.precio ? ` por ${x.precio} 🏅` : ''}</span>` : '';
    if (txt) h = h.replace(/(<span class="m9-(?:uso|usar)">)/, txt + '$1');
  } catch (e) { }
  return h;
})(M7.itemPremio);

// ── ¡Y no te olvides del imán!: la capital se escribe a mano, el juego la corrige y hay 10 segundos ──
const CAPITALES17 = {   // otras formas de escribirla que también valen
  'Mongolia': ['Ulan Bator', 'Ulaanbaatar', 'Ulán Bator'], 'Canadá': ['Otawa'], 'Kazajistán': ['Astana', 'Nursultán', 'Nur-Sultán'],
  'Brasil': ['Brasília'], 'Suiza': ['Bern', 'Berne'], 'Bolivia': ['La Paz'], 'Islandia': ['Reykjavik', 'Reikiavik', 'Reykiavik'],
  'Vietnam': ['Hanoi'], 'Eslovenia': ['Ljubljana', 'Lubliana'], 'Birmania': ['Naypyidaw', 'Nay Pyi Taw', 'Naipyido', 'Naypyitaw'],
  'Sri Lanka': ['Kotte', 'Sri Jayewardenepura Kotte', 'Sri Jayawardenepura Kotte', 'Colombo'], 'Nigeria': ['Abuja'], 'Malta': ['Valeta', 'Valletta', 'La Valletta'],
  'Nueva Zelanda': ['Welington'], 'Turquía': ['Ankára'],
};
const _normCap17 = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
function capitalOk17(pais, capital, txt) {
  const t = _normCap17(txt); if (!t) return false;
  return [capital, ...(CAPITALES17[pais] || [])].some(c => _normCap17(c) === t);
}
const CAP17_SEG = 10;
function preguntaCapital17(pid, v) {
  return new Promise(res => {
    const vel = Math.max(1, typeof TWEEN_SPEED !== 'undefined' ? TWEEN_SPEED : 1);
    openPoster(`<div class="pk">Reto en la mesa</div><div class="ui-emoji">🧲</div><h2>De vacaciones en ${esc(v.pais)}</h2>
      <p class="ui-txt">${_who(pid)}, para volver escribe la capital de <b>${esc(v.pais)}</b>. Tienes ${CAP17_SEG} segundos.</p>
      <form class="c17-cap" onsubmit="event.preventDefault();window._c17fin && window._c17fin(false)">
        <input id="c17in" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" maxlength="40" placeholder="Escribe la capital…">
        <div class="c17-timer" style="--s:${CAP17_SEG / vel}s"><i></i><span>${CAP17_SEG}</span></div>
        <div class="ui-grid"><button class="btn primary" type="submit">Comprobar</button></div></form>`);
    const inp = document.querySelector('#overlay #c17in'), num = document.querySelector('#overlay .c17-timer span');
    setTimeout(() => { try { inp && inp.focus(); } catch (e) { } }, 60);
    let hecho = false; const t0 = performance.now(), dur = CAP17_SEG * 1000 / vel;   // reloj de verdad, aunque el móvil vaya a tirones
    const iv = setInterval(() => { const q = dur - (performance.now() - t0); if (num && num.isConnected) num.textContent = Math.max(0, Math.ceil(q / (1000 / vel))); if (q <= 0) fin(true); }, 100);
    function fin(tiempo) {
      if (hecho) return; hecho = true; clearInterval(iv); window._c17fin = null;
      const txt = inp ? inp.value : '';
      closePoster(); res({ ok: capitalOk17(v.pais, v.capital, txt), txt, tiempo });
    }
    window._c17fin = fin;
  });
}
const _vuelveOrig17 = _vuelveDeVacaciones;
_vuelveDeVacaciones = async function (pid) {
  const p = G.players[pid]; if (!p || !p._vacaciones || G.turn !== pid) return;
  if (typeof esIA === 'function' && esIA(pid)) return _vuelveOrig17(pid);   // la IA sigue con su suerte
  const v = p._vacaciones, ia = typeof modoIA === 'function' && modoIA();
  if (ia) IA8.esperaHumano++;
  let r; try { r = await preguntaCapital17(pid, v); } finally { if (ia) IA8.esperaHumano = Math.max(0, IA8.esperaHumano - 1); }
  if (r.ok) {
    delete p._vacaciones; FX6.fiesta(FX6.asiento(pid)); addLog(`🧲 ${pName(pid)} acierta: la capital de ${v.pais} es ${v.capital}. ¡De vuelta!`, 'hab');
    await ui.aviso({ kick: '¡Correcto!', titulo: `${v.capital}, sí señor`, emoji: '✈️', texto: 'Vuelves de vacaciones y sigues con tu turno.' });
    render();
  } else {
    const dijo = (r.txt || '').trim();
    addLog(`🧲 ${pName(pid)} ${dijo ? `escribe «${esc(dijo)}»` : 'no escribe nada a tiempo'}: la capital de ${v.pais} es ${v.capital}. Pierde el turno`, 'hab');
    await ui.aviso({ kick: dijo ? 'Mal escrita' : 'Se acabó el tiempo', titulo: `La capital es ${v.capital}`, emoji: '🧳', texto: `${dijo ? `Has puesto «${esc(dijo)}». ` : ''}Pierdes este turno. Podrás volver a intentarlo en el siguiente.` });
    nextTurn();
  }
};
window._vuelveDeVacaciones = _vuelveDeVacaciones;

// ── ¡VICTORIA! en grande cuando ganas ──
function _ganador17() {
  const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort((a, b) => b.total - a.total);
  return sc.find(s => !s.corrupta) || sc[0];
}
function _textoVictoria17(w) {
  const tuya = G.modo === 'ia' || (typeof modoIA === 'function' && modoIA());
  return tuya ? `Has ganado la partida · ${w.total} puntos` : `Gana ${pName(w.i)} · ${w.total} puntos`;
}
function victoria17() {
  const w = _ganador17(); if (!w) return;
  document.querySelectorAll('.v17-vic').forEach(e => e.remove());
  const d = document.createElement('div'); d.className = 'v17-vic';
  d.innerHTML = `<div class="v17-rayos"></div><b>${[...'¡VICTORIA!'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</b><small>${esc(_textoVictoria17(w))}</small>`;
  document.body.appendChild(d);
  setTimeout(() => d.classList.add('fuera'), 4300); setTimeout(() => d.remove(), 5200);
  try { sfx.coin && sfx.coin(); } catch (e) { }
}
M10.celebrarFin = (o => function () { try { victoria17(); } catch (e) { } return o.apply(this, arguments); })(M10.celebrarFin);
endGame = (o => function () {
  let gana = false;
  try { if (G && G.players && !G._vic17) { G._vic17 = true; const w = _ganador17(); gana = G.modo === 'ia' ? w.i === G.humano : true; } } catch (e) { }
  const r = o.apply(this, arguments);
  try {
    if (gana) {
      const w = _ganador17(), pk = [...document.querySelectorAll('#overlay .pk')].find(p => /Se acabó la noche/.test(p.textContent));
      if (pk && !pk.parentNode.querySelector('.v17-ban')) { const s = pk.parentNode.querySelector('.m15-sello'); pk.parentNode.insertBefore(Object.assign(document.createElement('div'), { className: 'v17-ban', innerHTML: `<b>¡VICTORIA!</b><small>${esc(_textoVictoria17(w))}</small>` }), s || pk); }
    }
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
