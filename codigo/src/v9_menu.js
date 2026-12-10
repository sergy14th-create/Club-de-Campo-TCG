// ══════════════ v9 · MENÚ: salir de la partida, tienda de premios y escenarios con candado ══════════════
const M9 = {
  // ── Salir de la partida al menú, en cualquier modo ──
  salirPartida() {
    if (!G || !G.players) { M7.abrir(); return; }
    const cap = G.modo === 'ia' && G.capitulo ? HISTORIA.porId(G.capitulo) : null;
    const k = cap ? `Capítulo ${HISTORIA.caps.indexOf(cap) + 1} · ${esc(cap.titulo)}` : G.modo === 'ia' ? 'Partida contra la IA' : 'Modo prueba';
    openPoster(`<div class="pk">${k}</div><h2>¿Volver al menú principal?</h2>
      <p>La partida se guarda tal como está. Desde el menú puedes seguirla con <b>«Continuar»</b>.</p>
      <button class="btn" onclick="closePoster()">Seguir jugando</button> <button class="btn primary" onclick="closePoster();M9.salirCuandoPueda()">Salir al menú</button>`);
  },
  // espera a que termine lo que esté en marcha (una jugada de la IA, una animación) para guardar en un punto estable
  salirCuandoPueda(t0 = performance.now()) {
    const ocupado = (typeof IA8 !== 'undefined' && IA8.ocupado) || (G && (G._flujo || G.combate)) || (typeof BATTLE !== 'undefined' && BATTLE.on);
    if (ocupado && performance.now() - t0 < 4000) { if (!this._msg) { this._msg = 1; M7.aviso('Guardando la partida…'); } setTimeout(() => this.salirCuandoPueda(t0), 150); return; }
    this._msg = 0; M7.salir();
  },
  // ── Escenarios con candado (modo prueba, partida rápida y multijugador) ──
  chips(sel, donde) {
    return Object.entries(ESCENARIOS).map(([k, e]) => { const ok = escenarioLibre(k);
      return `<button class="m8-esc${k === sel ? ' on' : ''}${ok ? '' : ' bloq'}" data-esc="${k}" onclick="M9.chipEsc('${k}','${donde}')" title="${esc(e.nombre + (ok ? ': ' + e.desc : ' · ' + premioCondTxt(PREMIO['esc_' + k], true)))}"><span>${ok ? e.emoji : '🔒'}</span>${esc(ESC_CORTO[k] || e.nombre)}</button>`; }).join('');
  },
  chipEsc(k, donde) {
    if (!escenarioLibre(k)) { this.bloqueado('esc_' + k, donde); return; }
    if (donde === 'setup') { M7.elegirEscenario(k); return; }
    COL.escenario = k; setupState.escenario = k; colGuardar(); M7.pinta();
  },
  // cartel de un premio bloqueado: cómo se consigue y botón para comprarlo
  bloqueado(id, volver) {
    const x = PREMIO[id], p = COL.puntos || 0, puede = x.precio && p >= x.precio;
    const prev = x.tipo === 'escenario' ? `<img class="m9-cprev" src="${ESC_FOTOS[x.ref] || ''}" alt="">` : x.tipo === 'avatar' ? `<img class="m9-cav" src="${avatarURL(id) || ''}" alt="">` : '';
    openPoster(`<div class="pk">${{ escenario: 'Escenario', avatar: 'Avatar', jarra: 'Jarras', tapete: 'Tapete' }[x.tipo]} bloqueado</div><h2>${esc(x.nombre)}</h2>${prev}
      ${x.cond ? `<p>Se desbloquea si: <b>${esc(premioCondTxt(x))}</b></p>` : ''}
      ${x.precio ? `<p class="pnote">O cómpralo ya por <b>${x.precio} 🏅</b> (tienes ${p.toLocaleString('es-ES')}).</p>` : '<p class="pnote">Este no se puede comprar: hay que ganárselo.</p>'}
      <button class="btn" onclick="M9.volver('${volver}')">Volver</button>
      ${x.precio ? `<button class="btn primary" ${puede ? '' : 'disabled'} onclick="M9.comprar('${id}','${volver}')">${puede ? `Comprar · ${x.precio} 🏅` : `Te faltan ${x.precio - p} 🏅`}</button>` : ''}`);
  },
  comprar(id, volver) {
    if (!comprarPremio(id)) return;
    usarPremio(id); try { sfx.coin && sfx.coin(); } catch (e) { }
    M7.aviso(`¡Conseguido: ${PREMIO[id].nombre}!`);
    if (PREMIO[id].tipo === 'escenario' && volver === 'setup') setupState.escenario = PREMIO[id].ref;
    this.volver(volver);
  },
  volver(donde) { closePoster(); if (donde === 'setup') showSetup(); else if (M7.abierto()) M7.pinta(); },
};
window.M9 = M9;

// ── Botón «menú» siempre a mano durante la partida (arriba a la derecha) ──
(function () {
  const cfg = document.getElementById('cfg'); if (!cfg || document.getElementById('m9home')) return;
  cfg.insertAdjacentHTML('afterend', `<button id="m9home" title="Volver al menú principal" aria-label="Volver al menú principal" onclick="event.stopPropagation();M9.salirPartida()">
    <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></svg></button>`);
})();

// ── «Más opciones» contra la IA: sin «Añadir jugador»; «Reiniciar» vuelve a empezar el capítulo o la partida ──
showMoreMenu = (o => function () {
  o.apply(this, arguments);
  if (!(G && G.modo === 'ia')) return;
  document.querySelectorAll('#modal button').forEach(b => {
    const oc = b.getAttribute('onclick') || '';
    if (/showJoinModal/.test(oc)) b.remove();
    if (/askReset/.test(oc)) { b.setAttribute('onclick', 'M9.reiniciarIA()'); b.innerHTML = `${ic('reset')}${G.capitulo ? 'Empezar de nuevo el capítulo' : 'Empezar de nuevo la partida'}`; }
  });
})(showMoreMenu);
window.showMoreMenu = showMoreMenu;
M9.reiniciarIA = function () {
  openPoster(`<h2>¿Empezar de nuevo?</h2><p>Se pierde la partida en curso.</p>
    <button class="btn" onclick="closePoster()">Seguir jugando</button> <button class="btn danger" onclick="closePoster();M9._reinicia()">${ic('reset')}Empezar de nuevo</button>`);
};
M9._reinicia = function () {
  const o = G.iaOpts, cap = G.capitulo;
  try { clearSave(); } catch (e) { }
  G = {}; clearCards(); COINS.count = 0; STANDS.count = 0; camPrev = -1; _ferPrev = null; _tratoPrev = null; _lastPhase = 0; shadowsDirty = true;
  if (cap) HISTORIA.jugar(cap); else if (o) partidaIA(o); else M7.abrir();
};

// ── Inicio: tile de Premios (con aviso de lo nuevo), Ajustes en un botón arriba y «Continuar» que dice qué partida es ──
M7.p_inicio = (o => function () {
  let h = o.call(this);
  const nuevos = premiosNuevos(false).length;
  h = h.replace(/<button class="m7-tile[^"]*" onclick="M7\.ir\('ajustes'\)">[\s\S]*?<\/button>/,
    `<button class="m7-tile" onclick="M7.ir('premios')"><span class="ico">🎁</span><b>Premios</b><small>Escenarios, avatares, jarras y tapetes</small>${nuevos ? `<i class="m7-badge">${nuevos}</i>` : ''}</button>`);
  h = h.replace(/(<div class="m7-head">[\s\S]*?)(<\/div>)/, `$1<button class="m9-gear" onclick="M7.ir('ajustes')" title="Ajustes" aria-label="Ajustes">${ic('gear')}</button>$2`);
  const sv = typeof readSave === 'function' && readSave();
  if (sv && sv.G && sv.G.modo === 'ia') {
    const cap = sv.G.capitulo && HISTORIA.porId(sv.G.capitulo), E = ESCENARIOS[sv.G.escenario] || ESCENARIOS.terraza;
    h = h.replace(/▶ Continuar la partida de prueba<small>[^<]*<\/small>/, `▶ ${cap ? `Continuar el capítulo ${HISTORIA.caps.indexOf(cap) + 1}: ${esc(cap.titulo)}` : 'Continuar la partida contra la IA'}<small>Ronda ${sv.G.round} · ${E.emoji} ${esc(E.nombre)}</small>`);
  }
  return h;
})(M7.p_inicio);

// ── Avatar en el perfil ──
M7.avatar = (o => function (c, grande) {
  const a = avatarActual(), u = a && avatarURL(a);
  return u ? `<img class="m8-av${grande ? ' g' : ''}" src="${u}" alt="">` : o.apply(this, arguments);
})(M7.avatar);
M7.p_cuenta = (o => function () {
  const h = o.call(this);
  const btn = `<button class="btn sm m9-cambiar" onclick="M7.tabP='avatar';M7.ir('premios')">Cambiar avatar</button>`;
  return cuentaActual() ? h.replace(/(<small>@[\s\S]*?<\/small>)/, `$1${btn}`) : h.replace('<div class="m7-sec">', `<div class="m7-sec m8-perfilsec">${this.avatar(null, true)}<div><b>Invitado</b><br>${btn}</div></div><div class="m7-sec">`);
})(M7.p_cuenta);

// ── Escenario elegible solo si está desbloqueado ──
showSetup = (o => function () {
  if (!setupState.escenario || !escenarioLibre(setupState.escenario)) setupState.escenario = escenarioLibre(COL.escenario || 'terraza') ? (COL.escenario || 'terraza') : 'terraza';
  o.apply(this, arguments);
  const box = document.querySelector('#modal .m8-escs'); if (box) box.innerHTML = M9.chips(setupState.escenario, 'setup');
})(showSetup);
window.showSetup = showSetup;
M7.elegirEscenario = (o => function (k) { if (!escenarioLibre(k)) { M9.bloqueado('esc_' + k, 'setup'); return; } return o.apply(this, arguments); })(M7.elegirEscenario);
M7.p_un = (o => function () {
  const sel = escenarioLibre(COL.escenario || 'terraza') ? (COL.escenario || 'terraza') : 'terraza';
  return o.call(this).replace(/<select id="m8esc">[\s\S]*?<\/select>/, `<select id="m8esc">${Object.entries(ESCENARIOS).map(([k, e]) => { const ok = escenarioLibre(k);
    return `<option value="${k}"${k === sel ? ' selected' : ''}${ok ? '' : ' disabled'}>${ok ? e.emoji : '🔒'} ${esc(e.nombre)}</option>`; }).join('')}</select>`)
    .replace('<p class="m7-nota">Victoria +100 🏅 · Derrota +20 🏅</p>', '<p class="m7-nota">Victoria +100 🏅 · Derrota +20 🏅 · Los escenarios con 🔒 se consiguen en <a href="#" onclick="M7.tabP=\'escenario\';M7.ir(\'premios\');return false">Premios</a>.</p>');
})(M7.p_un);
M7.p_multi = (o => function () {
  const sel = escenarioLibre(COL.escenario || 'terraza') ? (COL.escenario || 'terraza') : 'terraza';
  const sec = `<div class="m7-sec"><h2>Escenario</h2><p class="m7-p">Dónde se juegan tus partidas con amigos (también el modo de un solo dispositivo). Los que tienen 🔒 se consiguen avanzando o en Premios.</p>
    <div class="m8-escs m9-escs">${M9.chips(sel, 'multi')}</div></div>`;
  const h = o.call(this), i = h.lastIndexOf('<div class="m7-sec"><h2>Tu mazo</h2>');
  return i >= 0 ? h.slice(0, i) + sec + h.slice(i) : h + sec;
})(M7.p_multi);

// ── Pantalla de Premios ──
M7.tabP = 'escenario';
M7.ir = (o => function (p) { if (p === 'premios') this._nuevos9 = null; return o.apply(this, arguments); })(M7.ir);
M7.p_premios = function () {
  if (!this._nuevos9) this._nuevos9 = new Set(premiosNuevos(true).map(x => x.id));   // lo nuevo se resalta durante esta visita
  const T = [['escenario', 'Escenarios'], ['avatar', 'Avatares'], ['jarra', 'Jarras'], ['tapete', 'Tapetes']];
  const cuenta = t => { const l = PREMIOS.filter(x => x.tipo === t); return `${l.filter(x => premioTiene(x.id)).length}/${l.length}`; };
  const tabs = `<div class="m7-tabs m9-tabs">${T.map(([k, n]) => `<button class="${this.tabP === k ? 'on' : ''}" onclick="M7.tabP='${k}';M7.pinta()">${n} <small>${cuenta(k)}</small></button>`).join('')}</div>`;
  const intro = {
    escenario: 'Dónde se juega en el modo prueba, la partida rápida y el multijugador. El modo historia lleva siempre el suyo.',
    avatar: 'Tu foto en el menú y en tu cuenta. Las fotos de los personajes se desbloquean con ellos en el modo historia.',
    jarra: 'Cómo se ven en la mesa tus fichas de Trato (la jarra) y las de Supertrato (cada tres).',
    tapete: 'El color del tapete de la mesa en tus partidas.',
  }[this.tabP];
  const lista = PREMIOS.filter(x => x.tipo === this.tabP);
  const grupos = this.tabP === 'avatar' ? [['Personajes', lista.filter(x => x.per)], ['Dibujos', lista.filter(x => !x.per)]] : [['', lista]];
  return tabs + `<p class="m7-p m9-intro">${intro}</p>` + grupos.map(([t, l]) => `${t ? `<h3 class="m9-h3">${t}</h3>` : ''}<div class="m9-grid ${this.tabP}">${l.map(x => this.itemPremio(x)).join('')}</div>`).join('')
    + (this.tabP === 'avatar' ? `<p class="m7-nota" style="color:var(--marfil2)">Toca el avatar que llevas para quitarlo y volver a tu inicial${cuentaActual() && cuentaActual().google && cuentaActual().google.foto ? ' (o tu foto de Google)' : ''}.</p>` : '');
};
M7.itemPremio = function (x) {
  const tiene = premioTiene(x.id), uso = tiene && premioEnUso(x), nuevo = this._nuevos9 && this._nuevos9.has(x.id);
  const prev = x.tipo === 'escenario' ? `<img src="${ESC_FOTOS[x.ref] || ''}" alt="">` : x.tipo === 'avatar' ? `<img data-av="${x.id}" alt="">` : x.tipo === 'jarra' ? `<img data-jarra="${x.ref}" alt="">` : `<img src="${tapetePreview(x.ref)}" alt="">`;
  const pie = tiene ? (uso ? '<span class="m9-uso">✔ En uso</span>' : '<span class="m9-usar">Usar</span>')
    : `<span class="m9-cond">🔒 ${esc(premioCondTxt(x))}</span>${x.precio ? `<span class="m9-precio">o ${x.precio} 🏅</span>` : ''}`;
  return `<button class="m9-item${tiene ? '' : ' bloq'}${uso ? ' uso' : ''}" onclick="M7.premioClick('${x.id}')">
    <div class="m9-prev">${prev}${nuevo ? '<i class="m9-nuevo">¡Nuevo!</i>' : ''}</div><b>${esc(x.nombre)}</b>${x.desc && x.tipo !== 'escenario' ? `<small>${esc(x.desc)}</small>` : ''}${pie}</button>`;
};
M7.premioClick = function (id) {
  const x = PREMIO[id];
  if (!premioTiene(id)) { M9.bloqueado(id, 'premios'); return; }
  usarPremio(id); this.pinta();
  if (x.tipo === 'avatar') this.aviso(avatarActual() ? `Avatar: ${x.nombre}` : 'Sin avatar: vuelve tu inicial');
  else this.aviso(`${{ escenario: 'Escenario', jarra: 'Jarras', tapete: 'Tapete' }[x.tipo]}: ${x.nombre}`);
};
// imágenes que se generan al pintar (avatares con foto y jarras en 3D)
M7.pinta = (o => function () {
  o.apply(this, arguments);
  const p = this.pila[this.pila.length - 1];
  if (p === 'premios') this.previas();
})(M7.pinta);
M7.previas = function (n = 0) {
  let faltan = 0;
  this.el().querySelectorAll('img[data-av]').forEach(img => { if (img.getAttribute('src')) return; const u = avatarURL(img.dataset.av); if (u) img.src = u; else faltan++; });
  const js = [...this.el().querySelectorAll('img[data-jarra]')].filter(i => !i.getAttribute('src'));
  if (js.length) setTimeout(() => { js.forEach(img => { const u = jarraPreview(img.dataset.jarra); if (u) img.src = u; }); }, 30);
  if (faltan && n < 20) setTimeout(() => { if (this.pila[this.pila.length - 1] === 'premios') this.previas(n + 1); }, 500);
};
M7.pinta = (o => function () {
  const T = { premios: 'Premios' }, p = this.pila[this.pila.length - 1];
  o.apply(this, arguments);
  if (T[p]) { const h = this.el().querySelector('.m7-top h1'); if (h) h.textContent = T[p]; }
})(M7.pinta);

// ── Fin de partida contra la IA: también los premios que se acaban de desbloquear ──
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (G && G.modo === 'ia') {
      const n = premiosNuevos(true), box = document.querySelector('#modal .m8-fin div');
      if (n.length && box) box.insertAdjacentHTML('beforeend', n.map(x => `<span>🎁 ${{ escenario: 'Escenario', avatar: 'Avatar', jarra: 'Jarras', tapete: 'Tapete', titulo: 'Título', funda: 'Funda', ficha: 'Fichas', moneda: 'Moneda', celebracion: 'Celebración', frases: 'Frases' }[x.tipo] || 'Premio'}: ${esc(x.nombre)}</span>`).join(''));
    }
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
