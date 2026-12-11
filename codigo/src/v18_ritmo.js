// ══════════════ v18 · EL TURNO DE LOS RIVALES, A UN RITMO QUE SE PUEDE SEGUIR ══════════════
// Antes la IA hacía una jugada en cuanto acababa la anterior (cada ~0,4 s) y el turno se pasaba volando.
// Ahora deja una pausa entre jugada y jugada (Ajustes → Partida → Turno de los rivales: Pausado, Normal o Rápido)
// y un letrero cuenta, paso a paso, lo que va haciendo cada rival (roba, baja una carta, lanza un hechizo, ataca…).

const PAUSA18 = { lenta: 1900, normal: 1150, rapida: 520 };
const IA18 = { ultima: 0, turno: '', pasos: [], ocultar: 0, quien: -1 };
function velIA18() { try { return PAUSA18[SETTINGS.velIA] ? SETTINGS.velIA : 'normal'; } catch (e) { return 'normal'; } }
function pausaIA18() { return _ritmo(PAUSA18[velIA18()]); }
const _espera18 = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
function _iaSigue18(g0) {
  return G === g0 && modoIA() && turnoIA() && !G.finished && !G._flujo && !(typeof BATTLE !== 'undefined' && BATTLE.on)
    && document.getElementById('overlay').style.display !== 'flex';
}

// ── Una pausa antes de cada jugada de la IA (la primera del turno, algo más larga, para ver de quién es) ──
_iaJugar = (o => async function () {
  const g0 = G, k = G.round + ':' + G.turn + ':' + (G._turnoN || 0), nuevo = IA18.turno !== k;
  const falta = nuevo ? pausaIA18() * 0.8 : pausaIA18() - (performance.now() - IA18.ultima);
  if (nuevo) { IA18.turno = k; if (IA18.quien !== G.turn) narrador18.turno(G.turn); }
  if (falta > 0) { await _espera18(falta); if (!_iaSigue18(g0)) return; }
  try { return await o.apply(this, arguments); }
  finally { IA18.ultima = performance.now(); }
})(_iaJugar);

// ── El letrero: «Turno de Alex» y sus últimos pasos ──
const narrador18 = {
  el() {
    let e = document.getElementById('ia18');
    if (!e) { e = document.createElement('div'); e.id = 'ia18'; e.setAttribute('aria-live', 'polite'); document.body.appendChild(e); }
    return e;
  },
  turno(pid) {
    if (!G || !G.players || !G.players[pid]) return;
    clearTimeout(IA18.ocultar); IA18.quien = pid; IA18.pasos = [];
    this.pinta(); this.el().classList.add('on');
  },
  limpia(msg) {
    let t = String(msg || '').replace(/<[^>]+>/g, '').trim();
    t = t.replace(/\bJ(\d{1,2})\b/g, (m, n) => (G.players && G.players[n - 1]) ? shortName(n - 1) : m);   // «J3» → su nombre
    t = t.replace(/\s*\(🧑?\s*[^()]*\)/g, (m) => /\d/.test(m) ? m : '');   // «Alex (🧑Alex)» → «Alex»
    return t.replace(/^—\s*|\s*—$/g, '').trim();
  },
  paso(msg) {
    if (!modoIA() || !turnoIA() || IA18.quien !== G.turn) return;
    const t = this.limpia(msg); if (!t || /^Turno de /.test(t)) return;
    if (IA18.pasos.length && IA18.pasos[IA18.pasos.length - 1] === t) return;
    IA18.pasos.push(t); if (IA18.pasos.length > 4) IA18.pasos.shift();
    this.pinta(true);
  },
  pinta(nuevo) {
    const pid = IA18.quien; if (!G || !G.players || !G.players[pid]) return;
    const col = (typeof PC !== 'undefined' && PC[pid % 8]) || '#e0b050', n = IA18.pasos.length;
    this.el().innerHTML = `<div class="ia18-cab"><i style="background:${col}"></i><span>🤖 Turno de <b>${esc(shortName(pid))}</b></span><small>${velIA18() === 'lenta' ? 'pausado' : velIA18() === 'rapida' ? 'rápido' : ''}</small></div>
      <ol>${IA18.pasos.map((t, i) => `<li class="${i === n - 1 ? 'ult' + (nuevo ? ' entra' : '') : ''}">${esc(t)}</li>`).join('') || '<li class="ult piensa">Pensando la jugada…</li>'}</ol>`;
  },
  fin() { clearTimeout(IA18.ocultar); IA18.ocultar = setTimeout(() => { const e = document.getElementById('ia18'); if (e) e.classList.remove('on'); IA18.quien = -1; }, 1600); },
  quita() { clearTimeout(IA18.ocultar); const e = document.getElementById('ia18'); if (e) e.classList.remove('on'); IA18.quien = -1; IA18.turno = ''; },
};
window.narrador18 = narrador18;

// todo lo que pasa en la mesa ya se apunta en el registro: durante el turno de un rival, también sale en el letrero
addLog = (o => function (msg) {
  const r = o.apply(this, arguments);
  try {
    if (modoIA() && G.players && !G.finished) {
      if (turnoIA()) { if (IA18.quien !== G.turn) narrador18.turno(G.turn); narrador18.paso(msg); }
      else if (IA18.quien >= 0 && G.turn !== IA18.quien) narrador18.fin();
    }
  } catch (e) { }
  return r;
})(addLog);
window.addLog = addLog;
// las decisiones de la IA dentro de una ventana (a quién elige, qué carta…) también son pasos
_iaAviso = (o => function (txt) { const r = o.apply(this, arguments); try { if (modoIA() && turnoIA()) narrador18.paso(txt); } catch (e) { } return r; })(_iaAviso);
// al salir de la partida o terminarla, fuera el letrero
setInterval(() => { try { if (IA18.quien >= 0 && (!G || !G.players || G.finished || !modoIA())) narrador18.quita(); } catch (e) { } }, 500);

// ── Ajuste: velocidad del turno de los rivales ──
showSettings = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const cfg = document.querySelector('#overlay .cfg');
    if (cfg && !cfg.querySelector('.ia18-cfg')) {
      const v = velIA18();
      const fila = `<div class="cfg-h ia18-cfg">Partida</div>
        <div class="cfg-row"><span>Turno de los rivales</span>${_seg('velIA', v, [['lenta', 'Pausado'], ['normal', 'Normal'], ['rapida', 'Rápido']])}</div>
        <p class="cfg-note">${v === 'lenta' ? 'Pausado: casi dos segundos entre jugada y jugada, para ver con calma lo que hace cada rival.' : v === 'rapida' ? 'Rápido: medio segundo entre jugadas. Para cuando ya conoces a la pandilla.' : 'Normal: algo más de un segundo entre jugada y jugada; un letrero va contando lo que hace cada rival.'}</p>`;
      const h = [...cfg.querySelectorAll('.cfg-h')].find(x => /Gráficos/.test(x.textContent));
      if (h) h.insertAdjacentHTML('beforebegin', fila); else cfg.insertAdjacentHTML('beforeend', fila);
    }
  } catch (e) { }
  return r;
})(showSettings);
window.showSettings = showSettings;
