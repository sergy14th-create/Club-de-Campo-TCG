// ══════════════ v8 · MENÚ: acceso, cuenta, un jugador con historia, personajes y escenarios ══════════════
M7.abrir = (o => function () { if (typeof INTRO8 !== 'undefined') INTRO8.on = false; return o.apply(this, arguments); })(M7.abrir);
// el regalo de bienvenida sale solo si sigues en la pantalla de inicio (no encima de la de acceso)
M7.bienvenida = (o => function () { if (!this.abierto() || this.pila[this.pila.length - 1] !== 'inicio' || COL.bienvenida) return; return o.apply(this, arguments); })(M7.bienvenida);
Object.assign(M7, {
  pestAcceso: 'entrar',
  abrirAcceso(pest) {
    closePoster && closePoster();
    if (pest) this.pestAcceso = pest;
    this.pila = ['acceso']; this.pinta(); this.el().className = 'show'; document.body.classList.add('m7-on');
  },
  pinta() {
    const p = this.pila[this.pila.length - 1], el = this.el();
    const T = { un: 'Un jugador', multi: 'Multijugador', sobres: 'Sobres', coleccion: 'Colección y mazos', mazo: 'Editar mazo', retos: 'Retos y recompensas', prueba: 'Modo prueba', cuenta: 'Mi cuenta' };
    const cuerpo = (this['p_' + p] || this.p_inicio).call(this);
    el.innerHTML = (p === 'inicio' || p === 'acceso') ? cuerpo : `<div class="m7-top">
        <button class="m7-atras" onclick="M7.atras()" aria-label="Volver">‹</button><h1>${T[p] || ''}</h1>${this.pill()}</div>
      <div class="m7-body">${cuerpo}</div>`;
    if (p === 'coleccion' || p === 'mazo') this.miniaturas();
    if (p === 'acceso') pintarBotonGoogle(document.getElementById('m8google'), 'entrar');
    if (p === 'cuenta' && cuentaActual() && !cuentaActual().google) pintarBotonGoogle(document.getElementById('m8google'), 'vincular');
    if (p === 'coleccion' && this.tab === 'personajes') this.carasPersonajes();
  },
  avatar(c, grande) {
    const n = c ? (c.nombre || c.usuario) : 'Invitado';
    if (c && c.google && c.google.foto) return `<img class="m8-av${grande ? ' g' : ''}" src="${esc(c.google.foto)}" alt="" referrerpolicy="no-referrer">`;
    return `<span class="m8-av${grande ? ' g' : ''}">${esc((n[0] || '?').toUpperCase())}</span>`;
  },
  perfilChip() { const c = cuentaActual(); return `<button class="m8-perfil" onclick="M7.ir('cuenta')">${this.avatar(c)}<span>${esc(nombreJugador())}</span></button>`; },

  // ── Acceso: entrar, crear cuenta, Google o invitado ──
  p_acceso() {
    const e = this.pestAcceso === 'entrar', hayInv = !!localStorage.getItem('cdc_coleccion');
    return `<div class="m7-home m8-acceso">
      <div class="m7-logo"><small>Esta noche, en la terraza</small><b>Club de<br>Campo</b><span>Gran partida de naipes</span></div>
      <div class="m8-caja">
        <div class="m7-tabs"><button class="${e ? 'on' : ''}" onclick="M7.pestAcceso='entrar';M7.pinta()">Entrar</button><button class="${e ? '' : 'on'}" onclick="M7.pestAcceso='crear';M7.pinta()">Crear cuenta</button></div>
        <form onsubmit="event.preventDefault();M7.${e ? 'entrar' : 'crear'}()" autocomplete="on">
          <label>Usuario<input id="m8u" autocomplete="username" maxlength="20" autocapitalize="none" spellcheck="false"></label>
          ${e ? '' : '<label>Nombre en la mesa<input id="m8n" maxlength="16" placeholder="Como quieres que te llamen"></label>'}
          <label>Contraseña<input id="m8p" type="password" autocomplete="${e ? 'current-password' : 'new-password'}"></label>
          ${e ? '' : `<label>Repite la contraseña<input id="m8p2" type="password" autocomplete="new-password"></label>
            ${hayInv ? '<label class="m8-check"><input type="checkbox" id="m8inv" checked> Pasar a esta cuenta lo que llevo como invitado</label>' : ''}`}
          <p class="m8-error" id="m8err"></p>
          <button class="btn g big" type="submit">${e ? 'Entrar' : 'Crear cuenta'}</button>
        </form>
        <div class="m8-o"><span>o</span></div>
        <div id="m8google" class="m8-google"></div>
        ${this.ajusteGoogle()}
        <button class="m8-invitado" onclick="M7.invitado()">Jugar sin cuenta (invitado)</button>
        <p class="m7-nota">Las cuentas se guardan en este dispositivo. La contraseña no se guarda: solo una huella cifrada.</p>
      </div></div>`;
  },
  ajusteGoogle() {
    return `<details class="m8-adv"><summary>Configurar el acceso con Google</summary>
      <p>Para que el botón funcione, el juego tiene que estar publicado en una web (https) y tener un ID de cliente OAuth de Google (tipo «Aplicación web») con esa web autorizada. Pégalo aquí:</p>
      <input id="m8gid" value="${esc(googleClientId())}" placeholder="1234…apps.googleusercontent.com" spellcheck="false" autocapitalize="none">
      <button class="btn" type="button" onclick="M7.guardarGid()">Guardar</button></details>`;
  },
  guardarGid() {
    const v = (document.getElementById('m8gid').value || '').trim();
    if (v && !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(v)) { this.aviso('Ese no parece un ID de cliente de Google'); return; }
    try { v ? localStorage.setItem('cdc_google_client_id', v) : localStorage.removeItem('cdc_google_client_id'); } catch (e) { }
    _gisCargado = null; this.pinta(); this.aviso(v ? 'ID de Google guardado' : 'ID de Google borrado');
  },
  _err(t) { const e = document.getElementById('m8err'); if (e) e.textContent = t || ''; },
  async entrar() {
    const u = document.getElementById('m8u').value, p = document.getElementById('m8p').value;
    if (!u || !p) return this._err('Escribe tu usuario y tu contraseña.');
    this._err('Comprobando…');
    try { await entrarConPass(u, p); this._err(''); this.abrir(); this.aviso(`¡Hola, ${nombreJugador()}!`); } catch (e) { this._err(e.message); }
  },
  async crear() {
    const v = id => (document.getElementById(id) || {}).value || '', inv = document.getElementById('m8inv');
    this._err('Creando la cuenta…');
    try { await crearCuenta({ usuario: v('m8u'), nombre: v('m8n'), pass: v('m8p'), pass2: v('m8p2'), traerInvitado: !!(inv && inv.checked) }); this._err(''); this.abrir(); this.aviso(`Cuenta creada. ¡Bienvenido, ${nombreJugador()}!`); }
    catch (e) { this._err(e.message); }
  },
  invitado() { entrarInvitado(); this.abrir(); },

  // ── Mi cuenta ──
  p_cuenta() {
    const c = cuentaActual();
    if (!c) return `<div class="m7-sec"><h2>Estás jugando como invitado</h2><p class="m7-p">Tu colección y tu progreso solo están en este dispositivo y no tienen nombre. Crea una cuenta para guardarlos a tu nombre y poder entrar con Google.</p>
      <button class="btn g big" onclick="M7.abrirAcceso('crear')">Crear una cuenta</button> <button class="btn" onclick="M7.abrirAcceso('entrar')">Entrar con otra cuenta</button></div>`;
    const f = new Date(c.creada).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<div class="m7-sec m8-perfilsec">${this.avatar(c, true)}<div><label class="m8-lbl">Nombre en la mesa<input id="m8nom" value="${esc(c.nombre || '')}" maxlength="16" onchange="M7.renombrarCuenta(this.value)"></label>
        <small>@${esc(c.usuario)} · cuenta creada el ${f}</small></div></div>
      <div class="m7-sec"><h2>Google</h2>
        ${c.google ? `<p class="m7-p">Vinculada con <b>${esc(c.google.email || c.google.nombre)}</b>. Puedes entrar con el botón de Google.</p><button class="btn" onclick="desvincularGoogle()">Desvincular Google</button>`
          : `<p class="m7-p">Vincula tu cuenta de Google para entrar con un toque.</p><div id="m8google" class="m8-google"></div>${this.ajusteGoogle()}`}
      </div>
      <div class="m7-sec"><h2>${c.huella ? 'Cambiar la contraseña' : 'Ponerle contraseña'}</h2>
        <form class="m8-form" onsubmit="event.preventDefault();M7.cambiarPass()">
          ${c.huella ? '<label>Contraseña actual<input id="m8pa" type="password" autocomplete="current-password"></label>' : ''}
          <label>Nueva contraseña<input id="m8pn" type="password" autocomplete="new-password"></label><label>Repítela<input id="m8pn2" type="password" autocomplete="new-password"></label>
          <p class="m8-error" id="m8err"></p><button class="btn g" type="submit">Guardar</button></form></div>
      <div class="m7-sec"><button class="btn big" onclick="M7.salirCuenta()">Cerrar sesión</button>
        <button class="btn danger" onclick="M7.borrarCuenta()">Borrar la cuenta</button></div>`;
  },
  renombrarCuenta(v) { const c = cuentaActual(); if (!c) return; c.nombre = (v || '').trim().slice(0, 16) || c.usuario; cuentasGuardar(); this.aviso('Nombre guardado'); },
  async cambiarPass() {
    const v = id => (document.getElementById(id) || {}).value || '';
    try { await cambiarPass(v('m8pa'), v('m8pn'), v('m8pn2')); this.aviso('Contraseña guardada'); this.pinta(); } catch (e) { this._err(e.message); }
  },
  salirCuenta() { cerrarSesion(); this.abrirAcceso('entrar'); },
  borrarCuenta() { if (!confirm('Se borran la cuenta, su colección, sus mazos y su progreso de este dispositivo. ¿Seguro?')) return; borrarCuenta(); this.abrirAcceso('entrar'); },
  salirFin() { try { clearSave(); } catch (e) { } G = {}; clearCards(); COINS.count = 0; STANDS.count = 0; focusLight.intensity = 0; camPrev = -1; _ferPrev = null; _tratoPrev = null; _lastPhase = 0; shadowsDirty = true; this.abrir(); },

  // ── Un jugador: historia y partida rápida ──
  p_un() {
    const d = HISTORIA.desbloqueados(), yo = HISTORIA.yo(), hechos = HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length;
    const selPer = (id, val, on) => `<select id="${id}" onchange="${on}">${d.map(n => { const p = PERSONAJES_CARTAS.find(x => x.name === n); return `<option value="${esc(n)}"${n === val ? ' selected' : ''}>${p.emoji} ${esc(n)}</option>`; }).join('')}</select>`;
    const selEsc = (id, val) => `<select id="${id}">${Object.entries(ESCENARIOS).map(([k, e]) => `<option value="${k}"${k === val ? ' selected' : ''}>${e.emoji} ${esc(e.nombre)}</option>`).join('')}</select>`;
    return `<div class="m7-sec">
      <h2>Modo historia · La gran noche del Club</h2>
      <p class="m7-p">Eres nuevo en la pandilla y quieres ser socio de honor del Club. Gánate a los veinte, uno a uno: cada nivel que superas desbloquea a ese personaje, con su Lugar y su Elemento, y su escenario si lo tiene.</p>
      <div class="m8-hprog"><span>${hechos} de ${HISTORIA.caps.length} niveles</span><span>${d.length} de ${PERSONAJES_CARTAS.length} personajes</span></div>
      <div class="m7-form"><label>Juegas con${selPer('m8yo', yo, 'HISTORIA.elegirYo(this.value)')}</label></div>
      <div class="m7-caps">${HISTORIA.caps.map((c, i) => { const ok = HISTORIA.hecho(c.id), disp = HISTORIA.disponible(i), E = ESCENARIOS[c.escenario];
        return `<button class="m7-cap ${ok ? 'hecho' : disp ? 'disp' : 'off'}" ${disp ? `onclick="M7.capitulo('${c.id}')"` : 'disabled'}><span class="n">${ok ? '✔' : i + 1}</span>
          <div><b>${esc(c.titulo)}</b><small>${E.emoji} ${esc(E.nombre)} · contra ${c.rivales.map(esc).join(', ')}</small></div>
          <span class="r">${disp ? `+${c.puntos} 🏅${c.personajes.length ? `<br><em>${c.personajes.map(esc).join(', ')}</em>` : c.legendaria ? '<br><em>Carta legendaria</em>' : ''}` : '🔒'}</span></button>`; }).join('')}</div>
    </div>
    <div class="m7-sec">
      <h2>Partida rápida contra la IA</h2>
      <p class="m7-p">Tú contra el ordenador, con la mesa que quieras. Partida corta (unas 70 cartas en el mazo).</p>
      <div class="m7-form">
        <label>Rivales<select id="m8riv">${[1, 2, 3, 4, 5].map(n => `<option value="${n}"${n === 3 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Dificultad<select id="m8dif"><option value="facil">Fácil</option><option value="normal" selected>Normal</option></select></label>
        <label>Tu personaje${selPer('m8yo2', yo, '')}</label>
        <label>Escenario${selEsc('m8esc', COL.escenario || 'terraza')}</label>
      </div>
      <button class="btn g big" onclick="M7.rapida()">Jugar</button>
      <p class="m7-nota">Victoria +100 🏅 · Derrota +20 🏅</p>
    </div>
    <div class="m7-sec"><h2>Tus personajes</h2><p class="m7-p">Tienes ${d.length} de ${PERSONAJES_CARTAS.length}. Los demás se desbloquean en el modo historia.</p>
      <button class="btn" onclick="M7.tab='personajes';M7.ir('coleccion')">Ver los personajes</button></div>`;
  },
  capitulo(id) {
    const c = HISTORIA.porId(id), E = ESCENARIOS[c.escenario], i = HISTORIA.caps.indexOf(c);
    openPoster(`<div class="pk">Nivel ${i + 1} · ${E.emoji} ${esc(E.nombre)}</div><h2>${esc(c.titulo)}</h2>
      <p class="m8-relato">${esc(c.texto)}</p>
      <div class="m8-rivales">${c.rivales.map(n => { const p = PERSONAJES_CARTAS.find(x => x.name === n); return `<span>${p.emoji} ${esc(n)}<small>${p.luEmoji} ${esc(p.lugar)}</small></span>`; }).join('')}</div>
      <p class="pnote">Juegas con ${PERSONAJES_CARTAS.find(x => x.name === HISTORIA.yoPara(c.id)).emoji} ${esc(HISTORIA.yoPara(c.id))} · Premio: +${c.puntos} 🏅${c.personajes.length ? ` y ${c.personajes.map(esc).join(' y ')}` : c.legendaria ? ' y una carta legendaria' : ''}${HISTORIA.hecho(c.id) ? ' (ya superado: ahora da 50 🏅)' : ''}</p>
      <button class="btn" onclick="closePoster()">Volver</button> <button class="btn primary big" onclick="closePoster();HISTORIA.jugar('${c.id}')">¡A jugar!</button>`);
  },
  rapida() {
    const n = +document.getElementById('m8riv').value, yo = document.getElementById('m8yo2').value, esc8 = document.getElementById('m8esc').value, dif = document.getElementById('m8dif').value;
    COL.escenario = esc8; colGuardar();
    const pool = PERSONAJES_CARTAS.map(p => p.name).filter(x => x !== yo);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    partidaIA({ rivales: pool.slice(0, n), escenario: esc8, yo, dificultad: dif, mazo: 70 });
  },

  // ── Colección: pestaña de personajes ──
  carasPersonajes() {
    this.el().querySelectorAll('[data-per]').forEach(el => {
      const p = PERSONAJES_CARTAS.find(x => x.id === el.dataset.per); if (!p || el.firstChild) return;
      const k = 'per_' + p.id;
      if (!_MINI.has(k)) { try { const big = _makeFaceRaw({ ...p, tipo_carta: 'personaje', personaje: p.name, uid: k, red: true }), cv = document.createElement('canvas'); cv.width = 192; cv.height = 268; cv.getContext('2d').drawImage(big, 0, 0, 192, 268); _MINI.set(k, cv.toDataURL('image/webp', 0.82)); } catch (e) { return; } }
      const img = new Image(); img.src = _MINI.get(k); el.appendChild(img);
    });
  },
});
// pestañas de la colección: cartas, mazos y personajes
M7.p_coleccion = (o => function () {
  const tabs = `<div class="m7-tabs"><button class="${this.tab === 'cartas' ? 'on' : ''}" onclick="M7.tab='cartas';M7.pinta()">Cartas</button><button class="${this.tab === 'mazos' ? 'on' : ''}" onclick="M7.tab='mazos';M7.pinta()">Mazos (${COL.mazos.length})</button><button class="${this.tab === 'personajes' ? 'on' : ''}" onclick="M7.tab='personajes';M7.pinta()">Personajes</button></div>`;
  if (this.tab !== 'personajes') return o.call(this).replace(/^<div class="m7-tabs">[\s\S]*?<\/div>/, tabs);
  const d = HISTORIA.desbloqueados();
  return tabs + `<p class="m7-p" style="color:var(--marfil2)">Los personajes principales: cada uno con su Personaje, su Lugar y su Elemento. Tienes ${d.length} de ${PERSONAJES_CARTAS.length}.</p>
    <div class="m8-pers">${PERSONAJES_CARTAS.map(p => { const ok = d.includes(p.name), cap = HISTORIA.capituloDe(p.name);
      return `<div class="m8-per${ok ? '' : ' no'}">${ok ? `<div class="m8-pcara" data-per="${p.id}"></div>` : '<div class="m8-pcara"><span>?</span></div>'}
        <b>${p.emoji} ${esc(p.name)}</b>${ok ? `<small>${p.luEmoji} ${esc(p.lugar)}<br>${p.elEmoji} ${esc(p.elemento)}</small>` : `<small>🔒 ${cap ? `Nivel ${cap}` : 'Modo historia'}</small>`}</div>`; }).join('')}</div>`;
})(M7.p_coleccion);
// el perfil arriba a la izquierda del inicio
M7.p_inicio = (o => function () { return o.call(this).replace('<div class="m7-head"><span></span>', `<div class="m7-head">${this.perfilChip()}`); })(M7.p_inicio);

// ── Escenario en el modo prueba: se elige en la pantalla de la partida y se ve al momento ──
showSetup = (o => function () {
  o.apply(this, arguments);
  const ch = document.querySelector('#modal .chips'); if (!ch) return;
  const sel = setupState.escenario || 'terraza';
  ch.insertAdjacentHTML('afterend', `<div class="pq">¿Dónde jugáis?</div><div class="m8-escs">${Object.entries(ESCENARIOS).map(([k, e]) => `<button class="m8-esc${k === sel ? ' on' : ''}" data-esc="${k}" onclick="M7.elegirEscenario('${k}')" title="${esc(e.nombre + ': ' + e.desc)}"><span>${e.emoji}</span>${esc(ESC_CORTO[k] || e.nombre)}</button>`).join('')}</div>`);
  aplicarEscenario(sel); introEscenario(true);   // mientras eliges, plano general del sitio
})(showSetup);
window.showSetup = showSetup;
const ESC_CORTO = { terraza: 'Terraza', bar: 'Bar', montana: 'Montaña', rural: 'Casa rural', cerveceria: 'Cervecería', playa: 'Playa' };
M7.elegirEscenario = function (k) { setupState.escenario = k; document.querySelectorAll('#modal .m8-esc').forEach(b => b.classList.toggle('on', b.dataset.esc === k)); aplicarEscenario(k); };
beginGame = (o => function () { const r = o.apply(this, arguments); try { if (G && G.players && !G.modo) { G.escenario = setupState.escenario || 'terraza'; aplicarEscenario(G.escenario); introEscenario(); } } catch (e) { } return r; })(beginGame);
window.beginGame = beginGame;
