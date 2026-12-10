// ══════════════ v14 · COLECCIÓN: superlegendarias, la supermegalegendaria y las cartas especiales ══════════════

// ── Los 5 Jose pasan a Superlegendarias: salen en los sobres, pero muy de vez en cuando ──
RAREZAS.S = { n: 'Superlegendaria', s: '♛♛', col: '#c46cf0', orden: 4 };
rarezaDe = (o => function (t) { return JOSES_TPL.includes(t) ? 'S' : o.apply(this, arguments); })(rarezaDe);
window.rarezaDe = rarezaDe;
POOL_POR_RAREZA.S = POOL.filter(t => JOSES_TPL.includes(t));
POOL_POR_RAREZA.R = POOL_POR_RAREZA.R.filter(t => !JOSES_TPL.includes(t));
// probabilidad en %: 4.ª carta 0,5 %, 5.ª carta 1,5 %, sobre dorado 8 %
Object.assign(SOBRE_HUECOS[3], { R: 16.5, S: 0.5 }); Object.assign(SOBRE_HUECOS[4], { U: 54, R: 36.5, S: 1.5 }); Object.assign(HUECO_DORADO, { R: 56, L: 36, S: 8 });
_rareza = function (h) { let r = _rnd01() * 100; for (const k of ['C', 'U', 'R', 'L', 'S']) { const p = h[k] || 0; if (r < p) return k; r -= p; } return 'U'; };
maxCopias = function (t) { return ['L', 'S'].includes(rarezaDe(t)) ? 1 : 2; };
window.maxCopias = maxCopias;

// ── Cartas especiales: no salen en los sobres; se ganan en la partida ──
const ESCALERA14 = { id: 'jose_escalera', name: 'Jose Escalera Real', emoji: '🌟', fuerza: 20, tipo: 'Legendaria', legendaria: true, mod: 0, combateMod: 0, uid: 'col_escalera', hab: { tipo: 'B', id: 'jose_real', desc: 'El más poderoso. F:20. Legendaria especial.' } };
const ESPECIALES14 = [
  { id: 'fase', nombre: 'Cambio de Fase', como: 'Te tiene que tocar a ti en mitad de una partida.', carta: () => ({ id: 'fase', name: 'Cambio de Fase', emoji: '🌀', tipo_carta: 'fase', uid: 'col_fase' }), txt: 'Al robarla, la partida pasa a la fase siguiente.' },
  { id: 'weide', nombre: 'Directed by Robert B. Weide', como: 'Te tiene que tocar a ti en mitad de una partida (y se acaba en el acto).', carta: () => ({ id: 'fin_partida', name: 'Directed by Robert B. Weide', emoji: '🎬', tipo_carta: 'fin_partida', uid: 'col_weide' }), txt: 'Quien la roba termina la partida.' },
  { id: 'corrupta', nombre: 'Carta Corrupta', como: 'Te tiene que llegar a la mano en una partida.', carta: () => ({ ...CORRUPTA_TPL, uid: 'col_corrupta' }), txt: CORRUPTA_TPL.desc },
  { id: 'elementos', nombre: 'Rueda de Elementos', como: 'Consúltala en una partida: tócala en la mesa.', img: () => CB_ELEM, txt: 'Las ventajas entre los tipos de criatura.' },
];
const _esp14 = () => (COL.especiales = COL.especiales || {});
function _humano14(pid) { return !!(G && G.players && (G.modo === 'ia' ? pid === G.humano : pid >= 0)); }
function especialConseguida(id) {
  if (_esp14()[id]) return; _esp14()[id] = Date.now(); colGuardar();
  const nom = id === 'escalera' ? 'Jose Escalera Real' : (ESPECIALES14.find(e => e.id === id) || {}).nombre;
  const d = document.createElement('div'); d.className = 'm14-toast' + (id === 'escalera' ? ' arcoiris' : '');
  d.innerHTML = `<b>${id === 'escalera' ? '✦ ¡Supermegalegendaria!' : '★ Carta especial'}</b><span>${esc(nom || '')} ya está en tu colección</span>`;
  document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), 3600); setTimeout(() => d.remove(), 4200);
  try { addLog(`📚 Nueva en tu colección: ${nom}`, 'hab'); } catch (e) { }
}
window.especialConseguida = especialConseguida;
triggerFase = (o => function (pid) { try { if (_humano14(pid)) especialConseguida('fase'); } catch (e) { } return o.apply(this, arguments); })(triggerFase);
triggerFinPartida = (o => function (pid) { try { if (_humano14(pid)) especialConseguida('weide'); } catch (e) { } return o.apply(this, arguments); })(triggerFinPartida);
invocarJoseEscaleraReal = (o => function (pid) { const r = o.apply(this, arguments); try { if (_humano14(pid) && G.players[pid].puesto && G.players[pid].puesto.id === 'jose_escalera') especialConseguida('escalera'); } catch (e) { } return r; })(invocarJoseEscaleraReal);
renderHUD = (o => function () {
  const r = o.apply(this, arguments);
  try { if (G && G.players && !_esp14().corrupta) G.players.forEach((p, i) => { if (_humano14(i) && p.hand && p.hand.some(c => c.tipo_carta === 'corrupta')) especialConseguida('corrupta'); }); } catch (e) { }
  return r;
})(renderHUD);
buildCards = (o => function () { const r = o.apply(this, arguments); try { if (selUID === '__elementos__' && G && G.players) especialConseguida('elementos'); } catch (e) { } return r; })(buildCards);
Object.assign(window, { triggerFase, triggerFinPartida, invocarJoseEscaleraReal, renderHUD, buildCards });

// ── Pestaña «Especiales» en Colección y mazos ──
const _MINI14 = new Map();
function _mini14(key, hacer) {
  if (_MINI14.has(key)) return _MINI14.get(key);
  let u = '';
  try { const big = hacer(); if (typeof big === 'string') u = big; else { const cv = document.createElement('canvas'); cv.width = 192; cv.height = 268; cv.getContext('2d').drawImage(big, 0, 0, 192, 268); u = cv.toDataURL('image/jpeg', 0.88); } } catch (e) { console.error(e); }
  _MINI14.set(key, u); return u;
}
const _cuantasEsp14 = () => (_esp14().escalera ? 1 : 0) + JOSES_TPL.filter(t => COL.cartas[t.id] > 0).length + ESPECIALES14.filter(e => _esp14()[e.id]).length;
M7.p_coleccion = (o => function () {
  const tabs = `<div class="m7-tabs"><button class="${this.tab === 'cartas' ? 'on' : ''}" onclick="M7.tab='cartas';M7.pinta()">Cartas</button><button class="${this.tab === 'mazos' ? 'on' : ''}" onclick="M7.tab='mazos';M7.pinta()">Mazos (${COL.mazos.length})</button><button class="${this.tab === 'personajes' ? 'on' : ''}" onclick="M7.tab='personajes';M7.pinta()">Personajes</button><button class="m14-tabesp ${this.tab === 'especiales' ? 'on' : ''}" onclick="M7.tab='especiales';M7.pinta()">★ Especiales <small>${_cuantasEsp14()}/10</small></button></div>`;
  if (this.tab !== 'especiales') return o.apply(this, arguments).replace(/^<div class="m7-tabs">[\s\S]*?<\/div>/, tabs);
  const E = _esp14(), esc1 = !!E.escalera;
  const escalera = `<div class="m14-escalera${esc1 ? '' : ' no'}" onclick="M7.especial('escalera')">
      <div class="m14-ecarta">${esc1 ? '<img data-esp="escalera" alt="">' : '<span>?</span>'}</div>
      <div class="m14-etxt"><small>✦ Supermegalegendaria · única</small><b>${esc1 ? 'Jose Escalera Real' : '¿?'}</b>
        <span>${esc1 ? 'Fuerza 20. Prácticamente imbatible. La invocaste reuniendo a los 5 Jose.' : 'No sale en los sobres. Solo aparece aquí si consigues invocarla en una partida: reúne en tu mano a los 5 Jose.'}</span>
        ${esc1 ? `<em>Conseguida el ${new Date(E.escalera).toLocaleDateString('es-ES')}</em>` : '<em>🔒 Por desbloquear</em>'}</div></div>`;
  const joses = `<h3 class="m9-h3">♛♛ Superlegendarias · los 5 Jose <small>${JOSES_TPL.filter(t => COL.cartas[t.id] > 0).length}/5</small></h3>
    <p class="m7-p m14-p">Salen en los sobres, pero muy de vez en cuando (sobre todo en los dorados). Con los 5 en la mano se invoca a Jose Escalera Real.</p>
    <div class="m7-grid m14-joses">${JOSES_TPL.map(t => this.celda(t)).join('')}</div>`;
  const esp = `<h3 class="m9-h3">★ Cartas especiales del mazo <small>${ESPECIALES14.filter(e => E[e.id]).length}/4</small></h3>
    <p class="m7-p m14-p">No salen en los sobres: se ganan jugando, cuando te tocan en mitad de una partida.</p>
    <div class="m14-esp">${ESPECIALES14.map(e => { const ok = !!E[e.id]; return `<button class="m14-ec${ok ? '' : ' no'}" onclick="M7.especial('${e.id}')">
      <div class="m14-ecc">${ok ? `<img data-esp="${e.id}" alt="">` : '<span>?</span>'}</div><b>${ok ? esc(e.nombre) : '¿?'}</b><small>${ok ? '✓ En tu colección' : '🔒 ' + esc(e.como)}</small></button>`; }).join('')}</div>`;
  return tabs + `<p class="m7-p" style="color:var(--marfil2)">Las cartas que no se consiguen como las demás. Tienes ${_cuantasEsp14()} de 10.</p>` + escalera + joses + esp;
})(M7.p_coleccion);
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (this.pila && this.pila.slice(-1)[0] === 'coleccion' && this.tab === 'especiales') {
      const pon = () => this.el().querySelectorAll('img[data-esp]').forEach(img => {
        const id = img.dataset.esp, e = ESPECIALES14.find(x => x.id === id);
        img.src = _mini14(id, () => id === 'escalera' ? _makeFaceRaw(ESCALERA14) : e.img ? e.img() : _makeFaceRaw(e.carta()));
      });
      setTimeout(pon, 30);
    }
  } catch (e) { console.error(e); }
  return r;
})(M7.pinta);
M7.especial = function (id) {
  const E = _esp14(), ok = !!E[id], e = ESPECIALES14.find(x => x.id === id), es = id === 'escalera';
  const nom = es ? 'Jose Escalera Real' : e.nombre, txt = es ? 'Fuerza 20. La única supermegalegendaria del juego: aparece cuando alguien reúne a los 5 Jose y la invoca.' : e.txt;
  openPoster(`<div class="pk">${es ? '✦ Supermegalegendaria' : '★ Carta especial'}</div><h2>${ok ? esc(nom) : '¿?'}</h2>
    <div class="m7-det">${ok ? '<div class="face" data-face="esp"></div>' : '<div class="m7-sil">?</div>'}</div>
    <p class="pnote">${ok ? esc(txt) : '🔒 ' + esc(es ? 'No sale en los sobres. Solo se consigue invocándola en una partida: reúne a los 5 Jose.' : e.como)}</p>
    ${ok ? `<p class="pnote">Conseguida el ${new Date(E[id]).toLocaleDateString('es-ES')}</p>` : ''}<button class="btn" onclick="closePoster()">Cerrar</button>`);
  if (ok) { const el = document.querySelector('#modal [data-face="esp"]'); if (el) { if (e && e.img) { const im = new Image(); im.src = e.img(); im.style.cssText = 'width:100%;border-radius:10px'; el.appendChild(im); } else el.appendChild(_makeFaceRaw(es ? ESCALERA14 : e.carta())); } }
};
