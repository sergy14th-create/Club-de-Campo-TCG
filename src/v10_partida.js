// ══════════════ v10 · EN LA PARTIDA: frases rápidas, celebración, monedas, títulos y estadísticas ══════════════
const M10 = { abierto: false, ultimo: 0 };
window.M10 = M10;
const _hayPartida = () => !!(G && G.players && G.players.length);
M10.yo = () => (G && G.modo === 'ia' && G.humano >= 0) ? G.humano : (G ? G.turn : 0);

// ── Estadísticas: combates ganados contra la IA y tratos cerrados ──
finCombate = (o => async function (res) {
  const c = G && G.combate, atk = c && c.atk, def = c && c.def;
  const r = await o.apply(this, arguments);
  try {
    if (G && G.modo === 'ia' && G.humano >= 0 && ((res === 'a' && atk === G.humano) || (res === 'b' && def === G.humano))) { COL.stats.combatesGanados = (COL.stats.combatesGanados || 0) + 1; colGuardar(); }
    M10.charlaCombate(res, atk, def);
  } catch (e) { }
  return r;
})(finCombate);
window.finCombate = finCombate;
closeTrato = (o => async function (ok) { const r = await o.apply(this, arguments); if (ok) { COL.stats.tratos = (COL.stats.tratos || 0) + 1; colGuardar(); } return r; })(closeTrato);
window.closeTrato = closeTrato;

// ══ Frases rápidas ══
(function () {
  const hud = document.getElementById('hud'); if (!hud || document.getElementById('m10chat')) return;
  hud.insertAdjacentHTML('beforeend', `<button id="m10chat" title="Frases rápidas" aria-label="Frases rápidas" onclick="event.stopPropagation();M10.chat()">💬</button>`);
  document.body.insertAdjacentHTML('beforeend', '<div id="m10chatp" role="dialog" aria-label="Frases rápidas"></div><div id="m10burbujas"></div>');
  document.addEventListener('pointerdown', e => { if (M10.abierto && !e.target.closest('#m10chatp') && !e.target.closest('#m10chat')) M10.cerrarChat(); });
})();
M10.chat = function () {
  if (this.abierto) { this.cerrarChat(); return; }
  if (!_hayPartida()) return;
  const p = document.getElementById('m10chatp');
  p.innerHTML = `<div class="m10-chead"><b>Frases rápidas</b><button onclick="M10.cerrarChat()" aria-label="Cerrar">✕</button></div>` + frasesMias().map(([k, f]) =>
    `<div class="m10-cgrupo"><small>${esc(f.nombre)}</small><div class="${f.emojis ? 'm10-emojis' : 'm10-frases'}">${f.frases.map(t => `<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`).join('')
    + `<p class="m10-cmas">Más frases en el menú, en <b>Premios › Frases</b>.</p>`;
  p.querySelectorAll('button[data-t]').forEach(b => b.onclick = () => { M10.decir(M10.yo(), b.dataset.t); M10.cerrarChat(); M10.respondeIA(b.dataset.t); });
  p.classList.add('show'); this.abierto = true; try { sfx.click && sfx.click(); } catch (e) { }
};
M10.cerrarChat = function () { document.getElementById('m10chatp').classList.remove('show'); this.abierto = false; };
// bocadillo encima del asiento de quien habla (el tuyo, abajo en el centro)
M10.decir = function (pid, txt) {
  if (!_hayPartida() || pid === undefined || pid === null || !G.players[pid]) return;
  const box = document.getElementById('m10burbujas'), b = document.createElement('div');
  const emoji = /^\p{Extended_Pictographic}[\p{Extended_Pictographic}‍️]*$/u.test(txt.trim());
  b.className = 'm10-burbuja' + (emoji ? ' emoji' : '');
  b.style.setProperty('--pc', PC[pid % 8]);
  b.innerHTML = `<small>${esc(shortName(pid))}</small><span>${esc(txt)}</span>`;
  let px = innerWidth / 2, py = innerHeight - 190, abajo = pid === M10.yo();
  if (!abajo) { try { const w = _worldOfPuesto(pid).clone(); w.y += 0.75; w.project(cam); px = (w.x + 1) / 2 * innerWidth; py = (1 - w.y) / 2 * innerHeight; } catch (e) { } }
  px = Math.max(90, Math.min(innerWidth - 90, px)); py = Math.max(90, Math.min(innerHeight - 120, py));
  b.style.left = px + 'px'; b.style.top = py + 'px';
  box.querySelectorAll('.m10-burbuja').forEach(o => { if (o._pid === pid) o.remove(); }); b._pid = pid;
  box.appendChild(b); try { sfx.card && sfx.card(0.5); } catch (e) { }
  setTimeout(() => b.classList.add('fuera'), 2600); setTimeout(() => b.remove(), 3100);
};
const RESPUESTAS = {
  '¡Salud!': ['¡Salud!', '🍺', '¡Y por muchas más!'], 'Esa te la guardo': ['Uy, qué miedo 😏', 'Apúntatela', '😂'], '¡Tramposo!': ['¿Yo? Jamás 😇', 'Pruébalo', '🤫'],
  '¿A que te gano?': ['Ni lo sueñes', 'Eso habrá que verlo', '😎'], 'Sí': ['👍', 'Eso'], 'No': ['🙄', '¿Cómo que no?'], 'Bien jugado': ['Gracias, gracias 👏', '😎'],
  '¡Ups!': ['😂', 'Eso ha dolido'], 'Me la juego': ['🔥', 'Valiente…'], 'Ni de broma': ['Ya veremos', '🙄'], '¡Prost!': ['¡Prost!', '🍺'], 'Ein Bier, bitte': ['Zwei! 🍺🍺'],
  '¡Otra ronda!': ['¡Esa la pagas tú!', '🍺🍺'], 'Paga la ronda': ['Hoy no llevo suelto', '🙄'], 'La última y pa casa': ['Eso dijiste hace tres', '😂'],
  'Mírame': ['Te estoy mirando 👀'], 'No tienes ni idea': ['Qué dices anda'], 'Qué dices anda': ['No tienes ni idea'], 'Venga hermano, otra': ['Venga 🍺'], 'Vamos queee': ['Vamos queee 🔥'],
};
const RESP_PERS = {
  Guille: 'Ni uno, que son míos 🌭', Kike: 'Está en el taller ✈️', Nacho: 'La pala no se toca 🏓', Zurdo: 'Luego, que estoy ganando 🎛️', Plaza: 'Cuando quieras ⚽', Sergy: 'Solo si gano 🎸',
  Fer: 'Brrrrum 🚜', 'Jose Angel': 'De Canarias, mi niño 🍌', 'Román': 'Para el que me ataque 🥊', Lele: 'Jamás 🕶️', Laura: 'Durmiendo, como debe ser 🐱', Celes: 'Mi primo lo tiene 🐒',
};
const _al = a => a[Math.floor(Math.random() * a.length)];
M10.respondeIA = function (txt) {
  if (!(G && G.modo === 'ia')) return;
  const rivales = G.players.map((p, i) => i).filter(i => i !== G.humano);
  const aludido = rivales.find(i => { const n = G.personajesAsign[i].name; return txt.startsWith(n + ',') && RESP_PERS[n]; });
  if (aludido !== undefined) { setTimeout(() => M10.decir(aludido, RESP_PERS[G.personajesAsign[aludido].name]), 900 + Math.random() * 700); return; }
  if (Math.random() > 0.6) return;
  const quien = _al(rivales), emoji = !/[a-záéíóúñ]/i.test(txt);
  const r = RESPUESTAS[txt] ? _al(RESPUESTAS[txt]) : emoji ? _al(['😂', '😏', '🙄', '👀', txt]) : _al(['😂', '🙄', 'Ya, ya…', 'Concéntrate en tu jugada', '😏', '¿Perdona?']);
  setTimeout(() => M10.decir(quien, r), 1000 + Math.random() * 900);
};
// la IA también habla: después de un combate
M10.charlaCombate = function (res, atk, def) {
  if (!(G && G.modo === 'ia') || res === 'empate' || atk === undefined) return;
  const gana = res === 'a' ? atk : def, pierde = res === 'a' ? def : atk;
  const humano = gana === G.humano || pierde === G.humano;
  if (Math.random() > (humano ? 0.55 : 0.2)) return;
  if (gana !== G.humano && Math.random() < 0.5) setTimeout(() => M10.decir(gana, _al(['¡Toma!', '😎', 'Así se juega', '¡Al cementerio!', 'Vamos queee'])), 700);
  else if (pierde !== G.humano) setTimeout(() => M10.decir(pierde, _al(['Esa te la guardo', '😡', '¡Tramposo!', 'Bah, suerte', 'Mírame'])), 700);
};

// ══ Celebración de victoria (lienzo encima de todo, sin tapar los botones) ══
M10.celebrar = function (k = celebracionActual(), dur = 4300) {
  const vieja = document.getElementById('m10fiesta'); if (vieja) vieja.remove();
  const cv = document.createElement('canvas'); cv.id = 'm10fiesta'; document.body.appendChild(cv);
  const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const COLS = ['#f0d48a', '#d8473a', '#3a7ad0', '#3f9a52', '#fff6e0', '#8a6ad0', '#f08a4a'], P = [], EV = [], t0 = performance.now();
  const ok = f => { try { f(); } catch (e) { } };
  const chispas = (cx, cy, n, v0, v1, cols, g = 140, vida = 1.3, tam = 2.6) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = v0 + Math.random() * (v1 - v0); P.push({ t: 'c', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, vida, edad: 0, c: _al(cols), r: tam * (0.6 + Math.random() * 0.8) }); } };
  let sprite = null, jarra = null, rotulo = null;
  if (k === 'confeti') { for (let i = 0; i < 240; i++) P.push({ t: 'p', x: W * Math.random(), y: H * 0.15 - Math.random() * H * 0.55, vx: (Math.random() - 0.5) * 50, vy: 110 + Math.random() * 170, a: Math.random() * 6, va: (Math.random() - 0.5) * 9, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, c: COLS[i % COLS.length], fase: Math.random() * 6 }); ok(() => sfx.victory()); }
  if (k === 'fuegos') for (let i = 0; i < 9; i++) EV.push({ t: i * 0.38, f: () => { const tx = W * (0.15 + Math.random() * 0.7), ty = H * (0.14 + Math.random() * 0.3); P.push({ t: 'r', x: tx + (Math.random() - 0.5) * 80, y: H + 10, tx, ty, v: 0, c: _al(COLS) }); } });
  if (k === 'ferlaner') { const fc = fichaCanvas(fichaActual(), 96); sprite = fc; for (let i = 0; i < 46; i++) P.push({ t: 'm', x: W * Math.random(), y: H * 0.1 - Math.random() * H * 0.6, vy: 170 + Math.random() * 160, fase: Math.random() * 6, vf: 4 + Math.random() * 5, s: 30 + Math.random() * 26 }); ok(() => sfx.coin()); EV.push({ t: 0.5, f: () => ok(() => sfx.coin()) }, { t: 1.1, f: () => ok(() => sfx.coin()) }); }
  if (k === 'brindis') { const j = document.createElement('canvas'); j.width = j.height = 220; AV_DIBUJO.av_jarra(j.getContext('2d'), 110); jarra = j;
    EV.push({ t: 0.85, f: () => { ok(() => sfx.clink ? sfx.clink() : sfx.coin()); chispas(W / 2, H * 0.36, 70, 60, 260, ['#fffaf0', '#fbf0d0', '#f0d48a'], 220, 1.1, 4); rotulo = { t: 0.85 }; } }); }
  if (k === 'traca') { const n = 34; for (let i = 0; i < n; i++) EV.push({ t: 0.15 + i * 0.075, f: () => { const px = W * (0.05 + 0.9 * i / (n - 1)), py = H * 0.74 - Math.random() * 30; P.push({ t: 'f', x: px, y: py, edad: 0, vida: 0.18 }); chispas(px, py, 12, 60, 180, ['#fff6d0', '#ffd24a', '#f08a4a'], 260, 0.6, 2.2); P.push({ t: 's', x: px, y: py, r: 10, edad: 0, vida: 1.6 }); if (i % 3 === 0) ok(() => sfx.boom(0.18)); } });
    EV.push({ t: 2.95, f: () => { P.push({ t: 'f', x: W / 2, y: H * 0.55, edad: 0, vida: 0.35, gran: 1 }); chispas(W / 2, H * 0.55, 160, 100, 520, ['#fff6d0', '#ffd24a', '#f08a4a', '#d8473a'], 300, 1.4, 3); ok(() => sfx.boom(1)); } }); }
  let prev = t0;
  const paso = now => {
    const T = (now - t0) / 1000, dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    while (EV.length && EV[0].t <= T) EV.shift().f();
    x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, Math.max(0, (dur / 1000 - T) / 0.6));
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      if (p.t === 'p') { p.x += (p.vx + Math.sin(T * 3 + p.fase) * 40) * dt; p.y += p.vy * dt; p.a += p.va * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(T * 6 + p.fase)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
      else if (p.t === 'r') { p.v += 900 * dt; const dy = p.ty - p.y; p.y += Math.max(dy, -p.v * dt); p.x += (p.tx - p.x) * 3 * dt; x.fillStyle = '#fff6d0'; x.fillRect(p.x - 1.5, p.y, 3, 14);
        if (p.y <= p.ty + 2) { P.splice(i, 1); const cs = [p.c, _al(COLS), '#fff6e0']; chispas(p.x, p.y, 80, 80, 260, cs, 90, 1.6, 2.6); ok(() => sfx.boom(0.3)); continue; } }
      else if (p.t === 'c') { p.edad += dt; if (p.edad > p.vida) { P.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        x.globalAlpha = Math.max(0, 1 - p.edad / p.vida) * Math.min(1, Math.max(0, (dur / 1000 - T) / 0.6)); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); x.globalAlpha = Math.min(1, Math.max(0, (dur / 1000 - T) / 0.6)); }
      else if (p.t === 'm') { p.y += p.vy * dt; const sx = Math.cos(T * p.vf + p.fase); x.save(); x.translate(p.x, p.y); x.scale(Math.abs(sx) < 0.08 ? 0.08 : sx, 1);
        if (sprite) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, Math.PI * 2); x.clip(); x.drawImage(sprite, -p.s / 2, -p.s / 2, p.s, p.s); } else { x.fillStyle = '#d9a845'; x.beginPath(); x.arc(0, 0, p.s / 2, 0, Math.PI * 2); x.fill(); } x.restore(); }
      else if (p.t === 'f') { p.edad += dt; if (p.edad > p.vida) { P.splice(i, 1); continue; } const r = (p.gran ? 220 : 46) * (0.4 + p.edad / p.vida), g2 = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g2.addColorStop(0, 'rgba(255,250,220,.9)'); g2.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g2; x.beginPath(); x.arc(p.x, p.y, r, 0, Math.PI * 2); x.fill(); }
      else if (p.t === 's') { p.edad += dt; if (p.edad > p.vida) { P.splice(i, 1); continue; } p.y -= 30 * dt; p.r += 26 * dt; x.fillStyle = `rgba(200,195,190,${0.35 * (1 - p.edad / p.vida)})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); }
    }
    if (jarra) {   // dos jarras que se acercan, chocan y se inclinan
      const e = Math.min(1, T / 0.85), ease = 1 - Math.pow(1 - e, 3), sep = (1 - ease) * W * 0.32 + 52, rot = T < 0.85 ? 0 : Math.sin(Math.min(1, (T - 0.85) / 0.25) * Math.PI) * 0.25;
      for (const s of [-1, 1]) { x.save(); x.translate(W / 2 + s * sep, H * 0.38); x.rotate(-s * (0.18 + rot)); x.scale(s > 0 ? -1 : 1, 1); x.drawImage(jarra, -90, -100, 180, 180); x.restore(); }
    }
    if (rotulo) { const e = Math.min(1, (T - rotulo.t) / 0.3), s = 0.6 + 0.4 * (1 - Math.pow(1 - e, 3)) + Math.sin(Math.min(1, e) * Math.PI) * 0.12;
      x.save(); x.translate(W / 2, H * 0.62); x.scale(s, s); x.font = `${Math.round(Math.min(W, 900) * 0.11)}px 'CdC Fat', Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = '#b0302a'; x.fillText('¡SALUD!', 4, 5); x.fillStyle = '#fff6e0'; x.fillText('¡SALUD!', 0, 0); x.restore(); }
    if (T < dur / 1000) requestAnimationFrame(paso); else cv.remove();
  };
  requestAnimationFrame(paso);
};

// ── Al terminar la partida: celebración si ganas (contra la IA) o para quien gane (modo prueba) ──
endGame = (o => function () {
  let celebra = false;
  try {
    if (G && G.players && !G._celebrado) {
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort((a, b) => b.total - a.total), win = sc.find(s => !s.corrupta) || sc[0];
      celebra = G.modo === 'ia' ? win.i === G.humano : true; G._celebrado = true;
    }
  } catch (e) { }
  const r = o.apply(this, arguments);
  if (celebra) { if (M10.celebrarFin) M10.celebrarFin(); else setTimeout(() => M10.celebrar(), 350); }
  return r;
})(endGame);
window.endGame = endGame;

// ── Cara o cruz con tu moneda ──
ui.tirada = (o => function (opts) {
  const p = o.call(ui, opts);
  try {
    const m = monedaActual();
    if (opts && opts.tipo === 'moneda' && m !== 'mo_clasica') {
      const cara = monedaCara(m), cruz = monedaCruz();
      if (cara) document.querySelectorAll('#modal .tc-in').forEach(el => { el.classList.add('m10-rel'); el.parentElement.classList.add('m10-grande'); el.querySelector('b.f').style.backgroundImage = `url(${cara})`; el.querySelector('b.b').style.backgroundImage = `url(${cruz})`; });
    }
  } catch (e) { }
  return p;
})(ui.tirada);

// ── Títulos: en tu perfil, en tu cuenta y en tu panel de la partida ──
M7.perfilChip = function () { const c = cuentaActual(); return `<button class="m8-perfil m10-perfil" onclick="M7.ir('cuenta')">${this.avatar(c)}<span><b>${esc(nombreJugador())}</b><small>${esc(tituloActual())}</small></span></button>`; };
M7.p_cuenta = (o => function () {
  const h = o.call(this), t = `<p class="m10-tcuenta">«${esc(tituloActual())}» <button class="btn sm" onclick="M7.tabP='titulo';M7.ir('premios')">Cambiar título</button></p>`;
  return h.replace(/(<button class="btn sm m9-cambiar"[^>]*>Cambiar avatar<\/button>)/, `$1${t}`);
})(M7.p_cuenta);
renderHUD = (o => function () {
  const r = o.apply(this, arguments);
  try { if (G && G.modo === 'ia' && G.humano >= 0) { const nm = document.querySelector('#own .nm'); if (nm && !nm.querySelector('.m10-tit')) nm.insertAdjacentHTML('beforeend', ` <small class="m10-tit">· ${esc(tituloActual())}</small>`); } } catch (e) { }
  const b = document.getElementById('m10chat'); if (b) b.style.display = _hayPartida() ? '' : 'none';
  return r;
})(renderHUD);
window.renderHUD = renderHUD;

// ══ Pantalla de Premios con los 10 tipos ══
const TIPOS10 = [
  ['escenario', 'Escenarios', 'Dónde se juega en el modo prueba, la partida rápida y el multijugador. El modo historia lleva siempre el suyo.'],
  ['avatar', 'Avatares', 'Tu foto en el menú y en tu cuenta. Las fotos de los personajes se desbloquean con ellos en el modo historia.'],
  ['titulo', 'Títulos', 'La frase que sale bajo tu nombre. Cada personaje trae la suya, con su Lugar y su Elemento.'],
  ['funda', 'Fundas', 'Lo que se ve por detrás de las cartas en la mesa: el mazo, las manos de los rivales y las cartas boca abajo.'],
  ['ficha', 'Fichas', 'Tus fichas Ferlaner con otra acuñación. La imagen es siempre la misma.'],
  ['moneda', 'Monedas', 'La moneda de «cara o cruz»: con la cara de cada personaje en relieve.'],
  ['jarra', 'Jarras', 'Cómo se ven en la mesa tus fichas de Trato (la jarra) y las de Supertrato (cada tres).'],
  ['tapete', 'Tapetes', 'El color del tapete de la mesa en tus partidas.'],
  ['celebracion', 'Celebraciones', 'Lo que pasa en la pantalla cuando ganas una partida.'],
  ['frases', 'Frases', 'Frases y emojis para soltar durante la partida con el botón 💬. Todos los paquetes que tengas salen a la vez.'],
];
M7.p_premios = function () {
  if (!this._nuevos9) this._nuevos9 = new Set(premiosNuevos(true).map(x => x.id));
  if (!TIPOS10.some(t => t[0] === this.tabP)) this.tabP = 'escenario';
  const cuenta = t => { const l = PREMIOS.filter(x => x.tipo === t); return `${l.filter(x => premioTiene(x.id)).length}/${l.length}`; };
  const nuevoEn = t => PREMIOS.some(x => x.tipo === t && this._nuevos9.has(x.id));
  const tabs = `<div class="m7-tabs m9-tabs m10-tabs">${TIPOS10.map(([k, n]) => `<button class="${this.tabP === k ? 'on' : ''}" onclick="M7.tabP='${k}';M7.pinta()">${n}${nuevoEn(k) ? '<i class="m10-punto"></i>' : ''} <small>${cuenta(k)}</small></button>`).join('')}</div>`;
  const intro = TIPOS10.find(t => t[0] === this.tabP)[2], lista = PREMIOS.filter(x => x.tipo === this.tabP);
  const grupos = ['avatar', 'titulo', 'moneda'].includes(this.tabP) ? [['De los personajes', lista.filter(x => x.per)], ['Del Club', lista.filter(x => !x.per)]].sort((a, b) => this.tabP === 'avatar' ? 0 : (a[0] === 'Del Club' ? -1 : 1)) : [['', lista]];
  return tabs + `<p class="m7-p m9-intro">${intro}</p>` + grupos.map(([t, l]) => `${t ? `<h3 class="m9-h3">${t}</h3>` : ''}<div class="m9-grid ${this.tabP}">${l.map(x => this.itemPremio(x)).join('')}</div>`).join('');
};
M7.itemPremio = (o => function (x) {
  if (['escenario', 'avatar', 'jarra', 'tapete'].includes(x.tipo)) return o.call(this, x);
  const tiene = premioTiene(x.id), uso = tiene && premioEnUso(x), nuevo = this._nuevos9 && this._nuevos9.has(x.id);
  let prev = '';
  if (x.tipo === 'titulo') prev = `<div class="m10-cinta">${x.per ? `<img data-av="av_${x.per.id}" alt="">` : ''}<span>«${esc(x.nombre)}»</span></div>`;
  else if (x.tipo === 'funda') prev = `<img data-funda="${x.ref}" alt="">`;
  else if (x.tipo === 'ficha') prev = `<img data-ficha="${x.ref}" alt="">`;
  else if (x.tipo === 'moneda') prev = x.id === 'mo_clasica' ? '<div class="m10-monclas"><b>CARA</b><b>CRUZ</b></div>' : `<div class="m10-mon"><img data-moneda="${x.id}" alt=""><img src="${monedaCruz()}" alt=""></div>`;
  else if (x.tipo === 'celebracion') prev = `<div class="m10-cele"><span>${CELEBRACIONES[x.ref].emoji}</span><i onclick="event.stopPropagation();(M10.verCelebracion || M10.celebrar)('${x.ref}')">▶ Ver</i></div>`;
  else if (x.tipo === 'frases') prev = `<div class="m10-fr">${FRASES[x.ref].frases.slice(0, 8).map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
  const pie = tiene ? (x.tipo === 'frases' ? '<span class="m9-uso">✔ En tu 💬</span>' : uso ? '<span class="m9-uso">✔ En uso</span>' : '<span class="m9-usar">Usar</span>')
    : `<span class="m9-cond">🔒 ${esc(premioCondTxt(x))}</span>${x.precio ? `<span class="m9-precio">o ${x.precio} 🏅</span>` : ''}`;
  return `<button class="m9-item${tiene ? '' : ' bloq'}${uso ? ' uso' : ''}" onclick="M7.premioClick('${x.id}')">
    <div class="m9-prev">${prev}${nuevo ? '<i class="m9-nuevo">¡Nuevo!</i>' : ''}</div>${x.tipo === 'titulo' ? '' : `<b>${esc(x.nombre)}</b>`}${x.desc && x.tipo !== 'frases' ? `<small>${esc(x.desc)}</small>` : ''}${pie}</button>`;
})(M7.itemPremio);
M7.premioClick = (o => function (id) {
  const x = PREMIO[id];
  if (['escenario', 'avatar', 'jarra', 'tapete'].includes(x.tipo) || !premioTiene(id)) return o.call(this, id);
  if (x.tipo === 'frases') { this.aviso('Ya la tienes en las frases rápidas 💬'); return; }
  usarPremio(id); this.pinta();
  this.aviso(`${{ titulo: 'Título', funda: 'Funda', ficha: 'Fichas', moneda: 'Moneda', celebracion: 'Celebración' }[x.tipo]}: ${x.nombre}`);
  if (x.tipo === 'celebracion') (M10.verCelebracion || M10.celebrar)(x.ref);
})(M7.premioClick);
M7.previas = (o => function (n = 0) {
  o.call(this, n);
  let falta = 0;
  const llena = (sel, fn) => this.el().querySelectorAll(sel).forEach(img => { if (img.getAttribute('src')) return; const u = fn(img); if (u) img.src = u; else falta++; });
  llena('img[data-funda]', i => fundaPreview(i.dataset.funda));
  llena('img[data-ficha]', i => fichaPreview(i.dataset.ficha));
  const ms = [...this.el().querySelectorAll('img[data-moneda]')].filter(i => !i.getAttribute('src'));   // de una en una: el relieve cuesta un poco
  const sig = () => { const i = ms.shift(); if (!i) return; const u = monedaCara(i.dataset.moneda); if (u) i.src = u; setTimeout(sig, 0); };
  setTimeout(sig, 30);
  if (falta && n < 20) setTimeout(() => { if (this.pila[this.pila.length - 1] === 'premios') this.previas(n + 1); }, 500);
})(M7.previas);
M7.p_inicio = (o => function () { return o.call(this).replace('<small>Escenarios, avatares, jarras y tapetes</small>', '<small>Escenarios, avatares, títulos, fundas, fichas, monedas, celebraciones y frases</small>'); })(M7.p_inicio);
// el cartel de un premio bloqueado también enseña los nuevos tipos
M9.bloqueado = (o => function (id, volver) {
  o.call(this, id, volver);
  const x = PREMIO[id], k = document.querySelector('#modal .pk');
  const n = { titulo: 'Título', funda: 'Funda', ficha: 'Fichas', moneda: 'Moneda', celebracion: 'Celebración', frases: 'Frases' }[x.tipo];
  if (k && n) k.textContent = `${n} bloqueado`;
  const h2 = document.querySelector('#modal h2');
  if (h2 && n) { const pv = x.tipo === 'funda' ? `<img class="m10-pfunda" src="${fundaPreview(x.ref)}" alt="">` : x.tipo === 'moneda' && x.id !== 'mo_clasica' ? `<img class="m9-cav" src="${monedaCara(x.id) || ''}" alt="">` : x.tipo === 'ficha' ? `<img class="m9-cav" src="${fichaPreview(x.ref) || ''}" alt="">` : '';
    if (pv) h2.insertAdjacentHTML('afterend', pv); }
})(M9.bloqueado);
