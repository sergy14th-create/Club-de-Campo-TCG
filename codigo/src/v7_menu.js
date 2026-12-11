// ══════════════ v7 · MENÚ PRINCIPAL ══════════════
// Al abrir el juego ya no entra directamente una partida: sale el menú con Un jugador, Multijugador, Sobres,
// Colección y mazos, Retos y recompensas, Ajustes y el Modo prueba (el de siempre: un dispositivo controla a todos).

const M7 = {
  pila: [], filtro: 'todas', soloMias: false, mazoEd: null,
  el() {
    let el = document.getElementById('menu7');
    if (!el) { el = document.createElement('div'); el.id = 'menu7'; document.body.appendChild(el); }
    return el;
  },
  abrir() {
    closePoster && closePoster();
    this.pila = ['inicio']; this.pinta(); this.el().className = 'show'; document.body.classList.add('m7-on');
    if (!COL.bienvenida) setTimeout(() => this.bienvenida(), 500);
  },
  cerrar() { const el = this.el(); el.className = ''; el.innerHTML = ''; document.body.classList.remove('m7-on'); },
  abierto() { return this.el().className === 'show'; },
  ir(p) { if (p === 'ajustes') { showSettings('menu'); return; } if (this.pila[this.pila.length - 1] !== p) this.pila.push(p); this.pinta(); this.el().scrollTop = 0; },
  atras() { if (this.pila.length > 1) this.pila.pop(); this.pinta(); },
  refrescar() { if (this.abierto()) this.pinta(); },
  pinta() {
    const p = this.pila[this.pila.length - 1], el = this.el();
    const T = { inicio: '', un: 'Un jugador', multi: 'Multijugador', sobres: 'Sobres', coleccion: 'Colección y mazos', mazo: 'Editar mazo', retos: 'Retos y recompensas', prueba: 'Modo prueba' };
    const cuerpo = (this['p_' + p] || this.p_inicio).call(this);
    el.innerHTML = p === 'inicio' ? cuerpo : `<div class="m7-top">
        <button class="m7-atras" onclick="M7.atras()" aria-label="Volver">‹</button><h1>${T[p] || ''}</h1>${this.pill()}</div>
      <div class="m7-body">${cuerpo}</div>`;
    if (p === 'coleccion' || p === 'mazo') this.miniaturas();
  },
  aviso(msg) { const t = document.createElement('div'); t.className = 'm7-toast info'; t.innerHTML = `<span>${esc(msg)}</span>`; document.body.appendChild(t); setTimeout(() => t.classList.add('fuera'), 1800); setTimeout(() => t.remove(), 2400); },
  pill() { return `<span class="m7-pts" title="ClubCamperas: la moneda del Club. Se gastan en sobres, premios e intercambios">🏅 <b>${(COL.puntos || 0).toLocaleString('es-ES')}</b><small class="m18-cc">ClubCamperas</small></span>`; },
  puntos(p, motivo) {
    const t = document.createElement('div'); t.className = 'm7-toast' + (p < 0 ? ' neg' : '');
    t.innerHTML = `<b>${p > 0 ? '+' : ''}${p} 🏅</b>${motivo ? `<span>${esc(motivo)}</span>` : ''}`;
    document.body.appendChild(t); setTimeout(() => t.classList.add('fuera'), 2200); setTimeout(() => t.remove(), 2800);
    try { p > 0 && sfx.coin(); } catch (e) { }
    this.refrescar();
  },
  bienvenida() {
    if (COL.bienvenida || !this.abierto() || document.getElementById('overlay').style.display === 'flex') return;
    openPoster(`<div class="pk">Esta noche, en la terraza</div><h2>¡Bienvenido al Club!</h2>
      <div class="m7-regalo">${sobreHTML(false, true)}${sobreHTML(false, true)}${sobreHTML(true, true)}</div>
      <p>Para empezar tu colección te regalamos <b>${BIENVENIDA} ClubCamperas 🏅</b>, la moneda del Club: da para <b>${BIENVENIDA / PRECIO_SOBRE} sobres</b> de 5 cartas.</p>
      <p class="pnote">Cada día hay una recompensa nueva y los retos dan más ClubCamperas. Las legendarias salen muy de vez en cuando.</p>
      <button class="btn g big" onclick="M7.cogerBienvenida()">¡A por ellos!</button>`);
  },
  cogerBienvenida() { COL.bienvenida = true; closePoster(); colSumar(BIENVENIDA, 'Regalo de bienvenida'); this.ir('sobres'); },
  continuar() { this.cerrar(); resumeGame(); },
  // salir al menú en mitad de una partida de prueba sin perderla: se guarda y luego se puede continuar
  salir() {
    try { if (G && G.players && typeof canSaveNow === 'function' && canSaveNow()) saveGame('menu'); } catch (e) { }
    G = {}; clearCards(); COINS.count = 0; STANDS.count = 0; focusLight.intensity = 0; camPrev = -1; _ferPrev = null; _tratoPrev = null; _lastPhase = 0; shadowsDirty = true;
    this.abrir();
  },

  // ── Pantalla de inicio ──
  p_inicio() {
    const sv = typeof readSave === 'function' && readSave(), n = Math.floor((COL.puntos || 0) / PRECIO_SOBRE), listos = retosListos();
    const tile = (id, ico, t, sub, extra = '', cls = '') => `<button class="m7-tile ${cls}" onclick="M7.ir('${id}')"><span class="ico">${ico}</span><b>${t}</b><small>${sub}</small>${extra}</button>`;
    return `<div class="m7-home">
      <div class="m7-head"><span></span>${this.pill()}</div>
      <div class="m7-logo"><small>Esta noche, en la terraza</small><b>Club de<br>Campo</b><span>Gran partida de naipes</span></div>
      ${sv ? `<button class="m7-continuar" onclick="M7.continuar()">▶ Continuar la partida de prueba<small>Ronda ${sv.G.round}, ${sv.G.players.length} jugadores</small></button>` : ''}
      <div class="m7-tiles">
        ${tile('un', '🎯', 'Un jugador', 'Historia, partida rápida contra la IA y retos', '', 'grande')}
        ${tile('multi', '🌐', 'Multijugador', 'En línea o en local, cada uno con su mazo', '', 'grande')}
        ${tile('sobres', '', 'Sobres', n ? `Tienes para ${n} sobre${n > 1 ? 's' : ''}` : `${PRECIO_SOBRE} 🏅 cada uno`, `<div class="m7-tsobre">${sobreHTML(false, true)}</div>${n ? `<i class="m7-badge">${n}</i>` : ''}`, 'sobres')}
        ${tile('coleccion', '🃏', 'Colección y mazos', `${colDistintas()} de ${POOL.length} cartas · ${COL.mazos.length} mazo${COL.mazos.length === 1 ? '' : 's'}`)}
        ${tile('retos', '🏆', 'Retos y recompensas', diariaDisponible() ? '¡Recompensa diaria disponible!' : 'Recompensa diaria y retos', listos ? `<i class="m7-badge">${listos}</i>` : '')}
        ${tile('ajustes', '⚙️', 'Ajustes', 'Sonido, movimiento y gráficos')}
      </div>
      <button class="m7-prueba" onclick="M7.ir('prueba')">🧪 Modo prueba <small>un dispositivo controla a todos los jugadores</small></button>
    </div>`;
  },

  // ── Un jugador ──
  p_un() {
    const caps = [
      ['Esta noche, en la terraza', 'Aprende a jugar contra El Zurdo y su mazo de Fuego.', 300],
      ['Fiestas de pueblo', 'Tres rivales, una verbena y la Catapulta Infernal.', 300],
      ['Lunes de Aguas', 'Salamanca entera contra ti. Dos Personajes por cabeza.', 400],
      ['El Opio del pueblo', 'Nadie puede usar habilidades… salvo el jefe.', 400],
      ['El Padre Fundador', 'El capítulo final: el Club de Campo en juego.', 800],
    ];
    return `<div class="m7-sec">
      <h2>Modo historia</h2>
      <p class="m7-p">Capítulos con rivales de la IA, cada uno con su mazo y sus reglas. Al completar cada capítulo ganas ClubCamperas.</p>
      <div class="m7-caps">${caps.map((c, i) => `<div class="m7-cap off"><span class="n">${i + 1}</span><div><b>${c[0]}</b><small>${c[1]}</small></div><span class="r">+${c[2]} 🏅</span><span class="lock">🔒 Próximamente</span></div>`).join('')}</div>
    </div>
    <div class="m7-sec">
      <h2>Partida rápida contra la IA</h2>
      <p class="m7-p">Tú con tu mazo contra rivales controlados por el ordenador.</p>
      <div class="m7-form">
        <label>Rivales<select disabled><option>1</option><option selected>3</option><option>5</option></select></label>
        <label>Dificultad<select disabled><option>Fácil</option><option selected>Normal</option><option>Difícil</option></select></label>
        <label>Tu mazo${this.selMazo(true)}</label>
      </div>
      <button class="btn g big" disabled>Jugar · Próximamente</button>
      <p class="m7-nota">Victoria +100 🏅 · Derrota +20 🏅</p>
    </div>
    <div class="m7-sec"><h2>Retos</h2><p class="m7-p">Objetivos con premio en ClubCamperas: abrir sobres, completar la colección, ganar partidas…</p>
      <button class="btn" onclick="M7.ir('retos')">Ver los retos</button></div>`;
  },

  // ── Multijugador ──
  p_multi() {
    return `<div class="m7-sec">
      <h2>En línea</h2>
      <p class="m7-p">Cada jugador juega en su móvil, con su propio mazo y sin ver las cartas de los demás.</p>
      <div class="m7-opc">
        <button class="m7-op" disabled><b>⚡ Partida rápida</b><small>Te emparejamos con rivales de tu nivel</small><i>Próximamente</i></button>
        <button class="m7-op" disabled><b>🏠 Crear sala privada</b><small>Invita a tus amigos con un código</small><i>Próximamente</i></button>
        <div class="m7-op off"><b>🔑 Unirse con código</b><small>Escribe el código que te han pasado</small>
          <div class="m7-codigo"><input maxlength="6" placeholder="ABC123" disabled><button class="btn sm" disabled>Entrar</button></div><i>Próximamente</i></div>
      </div>
    </div>
    <div class="m7-sec">
      <h2>Local</h2>
      <div class="m7-opc">
        <button class="m7-op" disabled><b>📶 Misma wifi</b><small>Varios móviles en la misma mesa, cada uno con su mazo</small><i>Próximamente</i></button>
        <button class="m7-op" onclick="M7.ir('prueba')"><b>🧪 Un solo dispositivo</b><small>El modo prueba: un móvil controla a todos los jugadores</small></button>
      </div>
    </div>
    <div class="m7-sec"><h2>Tu mazo</h2><p class="m7-p">Para jugar en línea necesitas un mazo de ${TAM_MAZO} cartas de tu colección.</p>
      <div class="m7-form"><label>Mazo para jugar${this.selMazo()}</label></div>
      <button class="btn" onclick="M7.ir('coleccion');M7.tab='mazos';M7.pinta()">Preparar mazos</button></div>`;
  },
  selMazo(off) {
    const ms = COL.mazos;
    if (!ms.length) return `<select disabled><option>Aún no tienes mazos</option></select>`;
    return `<select ${off ? 'disabled' : ''} onchange="COL.mazoActivo=this.value;colGuardar()">${ms.map(m => `<option value="${m.id}"${m.id === COL.mazoActivo ? ' selected' : ''}>${esc(m.nombre)} (${mazoValido(m).n}/${TAM_MAZO}${mazoValido(m).ok ? '' : ', incompleto'})</option>`).join('')}</select>`;
  },

  // ── Sobres ──
  p_sobres() {
    const p = COL.puntos || 0, puede = p >= PRECIO_SOBRE, cuenta = k => POOL_POR_RAREZA[k].length;
    const pct = k => { const tot = SOBRE_HUECOS.reduce((a, h) => a + h[k], 0) / 100; return tot; };
    return `<div class="m7-sobres">
      <div class="m7-escaparate" onclick="${puede ? 'M7.abrirSobre()' : ''}">${sobreHTML(false)}</div>
      <div class="m7-precio">${PRECIO_SOBRE} 🏅 · 5 cartas al azar de las ${POOL.length} del juego</div>
      <button class="btn g big" ${puede ? '' : 'disabled'} onclick="M7.abrirSobre()">${puede ? 'Abrir un sobre' : `Te faltan ${PRECIO_SOBRE - p} 🏅`}</button>
      ${!puede ? `<p class="m7-nota">Consigue ClubCamperas con la <a href="#" onclick="M7.ir('retos');return false">recompensa diaria y los retos</a>.</p>` : ''}
    </div>
    <div class="m7-sec"><h2>Qué puede salir</h2>
      <table class="m7-tabla"><tr><th>Rareza</th><th>Cartas</th><th>Cartas 1–3</th><th>Carta 4</th><th>Carta 5</th></tr>
      ${['C', 'U', 'R', 'L'].map(k => `<tr><td><span class="m7-rar" style="--rc:${RAREZAS[k].col}">${RAREZAS[k].s}</span> ${RAREZAS[k].n}</td><td>${cuenta(k)}</td>
        <td>${SOBRE_HUECOS[0][k]} %</td><td>${SOBRE_HUECOS[3][k]} %</td><td>${SOBRE_HUECOS[4][k]} %</td></tr>`).join('')}</table>
      <p class="m7-nota">Una legendaria sale más o menos en 1 de cada 10 sobres. Además, 1 de cada ${Math.round(100 / SOBRE_DORADO)} es un <b>sobre dorado</b>: sus 5 cartas son raras o legendarias.</p>
      <p class="m7-nota">◆ criaturas sin habilidad y objetos sencillos · ◆◆ criaturas con habilidad, hechizos y objetos especiales · ◆◆◆ instantáneas, criaturas de doble tipo y los Jose · ♛ legendarias</p>
    </div>`;
  },
  abrirSobre() { const r = abrirSobre(); if (!r) { this.refrescar(); return; } this.refrescar(); mostrarApertura(r); },

  // ── Colección y mazos ──
  tab: 'cartas',
  p_coleccion() {
    const d = colDistintas(), tot = POOL.length;
    const tabs = `<div class="m7-tabs"><button class="${this.tab === 'cartas' ? 'on' : ''}" onclick="M7.tab='cartas';M7.pinta()">Cartas</button><button class="${this.tab === 'mazos' ? 'on' : ''}" onclick="M7.tab='mazos';M7.pinta()">Mazos (${COL.mazos.length})</button></div>`;
    if (this.tab === 'mazos') return tabs + this.listaMazos();
    return tabs + `<div class="m7-prog"><div><b>${d}</b> de ${tot} cartas</div><div class="bar"><i style="width:${(100 * d / tot).toFixed(1)}%"></i></div>
        <small>${['S', 'L', 'R', 'U', 'C'].map(k => `<span style="color:${RAREZAS[k].col}">${RAREZAS[k].s} ${POOL_POR_RAREZA[k].filter(t => COL.cartas[t.id] > 0).length}/${POOL_POR_RAREZA[k].length}</span>`).join(' · ')}</small></div>
      ${this.filtros()}
      <div class="m7-grid">${this.cartasFiltradas().map(t => this.celda(t)).join('') || '<p class="m7-p">No hay cartas con este filtro.</p>'}</div>`;
  },
  filtros(enMazo) {
    const F = [['todas', 'Todas'], ['criatura', 'Criaturas'], ['legendaria', 'Legendarias'], ['hechizo', 'Hechizos'], ['instantanea', 'Instantáneas'], ['objeto', 'Objetos']];
    return `<div class="m7-filtros">${F.map(([k, n]) => `<button class="${this.filtro === k ? 'on' : ''}" onclick="M7.filtro='${k}';M7.pinta()">${n}</button>`).join('')}
      ${enMazo ? '' : `<label class="m7-solo"><input type="checkbox" ${this.soloMias ? 'checked' : ''} onchange="M7.soloMias=this.checked;M7.pinta()"> Solo las que tengo</label>`}</div>`;
  },
  cartasFiltradas(soloMias = this.soloMias) {
    return POOL.filter(t => {
      const k = tipoCartaTpl(t);
      if (this.filtro === 'criatura' && !(k === 'criatura' || k === 'jose')) return false;
      if (this.filtro !== 'todas' && this.filtro !== 'criatura' && k !== this.filtro) return false;
      return !soloMias || COL.cartas[t.id] > 0;
    });
  },
  celda(t) {
    const n = COL.cartas[t.id] || 0, R = RAREZAS[rarezaDe(t)];
    if (!n) return `<button class="m7-cc no" onclick="M7.carta('${t.id}')"><span class="sil">?</span><span class="rr" style="--rc:${R.col}">${R.s}</span><small>nº ${t.n}</small></button>`;
    return `<button class="m7-cc" onclick="M7.carta('${t.id}')"><img data-mini="${t.id}" alt="${esc(t.name)}"><span class="rr" style="--rc:${R.col}">${R.s}</span>${n > 1 ? `<span class="cnt">×${n}</span>` : ''}<small>nº ${t.n}</small></button>`;
  },
  miniaturas() {
    const imgs = [...this.el().querySelectorAll('img[data-mini]')];
    const carga = img => { const t = TPL_POR_ID[img.dataset.mini]; if (t && !img.src) miniCara(t, u => { if (u) img.src = u; }); };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { carga(e.target); io.unobserve(e.target); } }), { root: this.el(), rootMargin: '300px' });
      imgs.forEach(i => io.observe(i));
    } else imgs.forEach(carga);
  },
  carta(id) {
    const t = TPL_POR_ID[id], n = COL.cartas[id] || 0, R = RAREZAS[rarezaDe(t)];
    const tipo = { criatura: 'Criatura', legendaria: 'Criatura legendaria', jose: 'Criatura · Jose', hechizo: 'Hechizo', instantanea: 'Instantánea', objeto: 'Objeto' }[tipoCartaTpl(t)];
    openPoster(`<div class="pk">nº ${t.n} · ${tipo}</div><h2>${n ? esc(t.name) : '¿?'}</h2>
      <div class="m7-det">${n ? '<div class="face" data-face="col"></div>' : '<div class="m7-sil">?</div>'}</div>
      <p><span class="m7-rar" style="--rc:${R.col}">${R.s}</span> <b>${R.n}</b> · ${n ? `Tienes ${n} ${n > 1 ? 'copias' : 'copia'}` : 'Todavía no la tienes'}</p>
      ${n ? `<p class="pnote">${esc((t.hab && t.hab.desc) || t.desc || '')}</p>` : '<p class="pnote">Abre sobres para conseguirla.</p>'}
      <button class="btn" onclick="closePoster()">Cerrar</button>`);
    if (n) { const el = document.querySelector('#modal [data-face="col"]'); if (el) el.appendChild(_makeFaceRaw(cartaDeTpl(t))); }
  },
  listaMazos() {
    const ms = COL.mazos;
    return `<div class="m7-sec"><p class="m7-p">Un mazo tiene ${TAM_MAZO} cartas de tu colección: como mucho 2 copias de cada carta y 1 de cada legendaria.</p>
      <button class="btn g" onclick="M7.nuevoMazo()">+ Nuevo mazo</button></div>
      <div class="m7-mazos">${ms.map(m => { const v = mazoValido(m); return `<div class="m7-mz${v.ok ? ' ok' : ''}"><div><b>${esc(m.nombre)}</b><small>${v.n}/${TAM_MAZO} cartas${v.ok ? ' · listo para jugar' : v.malas.length ? ' · faltan copias' : ''}${m.id === COL.mazoActivo ? ' · ★ en uso' : ''}</small></div>
        <button class="btn sm" onclick="M7.editarMazo('${m.id}')">Editar</button><button class="btn sm" onclick="M7.usarMazo('${m.id}')">Usar</button><button class="btn sm danger" onclick="M7.borrarMazo('${m.id}')">Borrar</button></div>`; }).join('') || '<p class="m7-p">Aún no tienes mazos.</p>'}</div>`;
  },
  nuevoMazo() { const m = { id: 'm' + Date.now().toString(36), nombre: `Mazo ${COL.mazos.length + 1}`, cartas: {} }; COL.mazos.push(m); if (!COL.mazoActivo) COL.mazoActivo = m.id; colGuardar(); this.editarMazo(m.id); },
  editarMazo(id) { this.mazoEd = id; this.filtro = 'todas'; this.ir('mazo'); },
  usarMazo(id) { COL.mazoActivo = id; colGuardar(); this.pinta(); },
  borrarMazo(id) { const m = COL.mazos.find(x => x.id === id); if (!m || !confirm(`¿Borrar el mazo «${m.nombre}»?`)) return; COL.mazos = COL.mazos.filter(x => x !== m); if (COL.mazoActivo === id) COL.mazoActivo = COL.mazos[0] ? COL.mazos[0].id : null; colGuardar(); this.pinta(); },
  p_mazo() {
    const m = COL.mazos.find(x => x.id === this.mazoEd); if (!m) { this.pila.pop(); return this.p_coleccion(); }
    const v = mazoValido(m);
    const lista = Object.entries(m.cartas).filter(([, k]) => k > 0).map(([id, k]) => [TPL_POR_ID[id], k]).filter(x => x[0]).sort((a, b) => a[0].n - b[0].n);
    return `<div class="m7-mzhead"><input class="m7-nombre" value="${esc(m.nombre)}" maxlength="24" onchange="M7.renombrar(this.value)">
        <div class="m7-mzcuenta${v.ok ? ' ok' : ''}"><b>${v.n}</b>/${TAM_MAZO}<small>${v.ok ? 'listo' : v.n < TAM_MAZO ? `faltan ${TAM_MAZO - v.n}` : v.n > TAM_MAZO ? `sobran ${v.n - TAM_MAZO}` : 'revisa las copias'}</small></div></div>
      <details class="m7-lista"${lista.length ? '' : ' open'}><summary>Cartas del mazo (${v.n})</summary>${lista.length ? lista.map(([t, k]) => `<button class="m7-li" onclick="M7.quitar('${t.id}')"><span style="color:${RAREZAS[rarezaDe(t)].col}">${RAREZAS[rarezaDe(t)].s}</span> ${esc(t.name)} <b>×${k}</b><i>−</i></button>`).join('') : '<p class="m7-p">Toca una carta de abajo para meterla.</p>'}</details>
      ${this.filtros(true)}
      <div class="m7-grid">${this.cartasFiltradas(true).map(t => { const k = m.cartas[t.id] || 0, max = Math.min(maxCopias(t), COL.cartas[t.id] || 0);
        return `<button class="m7-cc${k >= max ? ' lleno' : ''}" onclick="M7.meter('${t.id}')"><img data-mini="${t.id}" alt="${esc(t.name)}"><span class="rr" style="--rc:${RAREZAS[rarezaDe(t)].col}">${RAREZAS[rarezaDe(t)].s}</span><span class="cnt${k ? ' en' : ''}">${k}/${max}</span><small>${esc(t.name)}</small></button>`; }).join('') || '<p class="m7-p">Abre sobres para tener cartas que meter.</p>'}</div>`;
  },
  _mazo() { return COL.mazos.find(x => x.id === this.mazoEd); },
  renombrar(v) { const m = this._mazo(); if (m) { m.nombre = (v || '').trim() || m.nombre; colGuardar(); } },
  meter(id) {
    const m = this._mazo(), t = TPL_POR_ID[id]; if (!m || !t) return;
    const k = m.cartas[id] || 0, max = Math.min(maxCopias(t), COL.cartas[id] || 0);
    if (k >= max) { M7.aviso(rarezaDe(t) === 'L' ? 'Solo 1 copia de cada legendaria' : (COL.cartas[id] || 0) < 2 ? 'No tienes más copias de esta carta' : 'Como mucho 2 copias de cada carta'); return; }
    if (mazoValido(m).n >= TAM_MAZO) { M7.aviso(`El mazo ya tiene ${TAM_MAZO} cartas`); return; }
    m.cartas[id] = k + 1; colGuardar(); this.pintaConScroll();
  },
  quitar(id) { const m = this._mazo(); if (!m || !m.cartas[id]) return; m.cartas[id]--; if (!m.cartas[id]) delete m.cartas[id]; colGuardar(); this.pintaConScroll(); },
  pintaConScroll() { const el = this.el(), y = el.scrollTop, ab = el.querySelector('details.m7-lista') && el.querySelector('details.m7-lista').open; this.pinta(); const d = el.querySelector('details.m7-lista'); if (d && ab) d.open = true; el.scrollTop = y; },

  // ── Retos y recompensas ──
  p_retos() {
    const dd = diariaDisponible(), r = COL.diaria.racha || 0;
    const dias = Array.from({ length: 7 }, (_, i) => `<i class="${i < r ? 'ok' : ''}${i === 6 ? ' extra' : ''}">${i === 6 ? '🎁' : i + 1}</i>`).join('');
    return `<div class="m7-diaria${dd ? ' lista' : ''}">
        <div><b>Recompensa diaria</b><small>${DIARIA} 🏅 cada día. Siete días seguidos: +${RACHA_EXTRA} 🏅 más.</small><div class="m7-dias">${dias}</div></div>
        <button class="btn g" ${dd ? '' : 'disabled'} onclick="cobrarDiaria();M7.pinta()">${dd ? `Recoger ${DIARIA} 🏅` : 'Vuelve mañana'}</button></div>
      <div class="m7-retos">${RETOS.map(x => {
        const e = retoEstado(x), [a, b] = x.prog ? x.prog() : [0, 1];
        return `<div class="m7-reto ${e}"><div><b>${esc(x.t)}</b>${e === 'prox' ? '<small>Próximamente</small>' : `<div class="bar"><i style="width:${Math.min(100, 100 * a / b).toFixed(0)}%"></i></div><small>${Math.min(a, b)} / ${b}</small>`}</div>
          ${e === 'listo' ? `<button class="btn g sm" onclick="cobrarReto('${x.id}');M7.pinta()">Recoger ${x.p} 🏅</button>` : `<span class="m7-premio">${e === 'cobrado' ? '✔ Recogido' : `${x.p} 🏅`}</span>`}</div>`;
      }).join('')}</div>`;
  },

  // ── Modo prueba ──
  p_prueba() {
    return `<div class="m7-sec"><h2>Partida de prueba</h2>
      <p class="m7-p">La mesa de siempre: un solo dispositivo controla a todos los jugadores y se juega con todas las cartas del juego, no con tu colección. Sirve para probar cartas, reglas y habilidades.</p>
      <button class="btn g big" onclick="M7.cerrar();showSetup()">Empezar una partida de prueba</button></div>
    <div class="m7-sec"><h2>Herramientas de prueba</h2>
      <p class="m7-p">Para probar los sobres y los mazos sin esperar.</p>
      <button class="btn" onclick="colSumar(1000,'ClubCamperas de prueba')">+1.000 🏅</button>
      <button class="btn danger" onclick="M7.borrarTodo()">Borrar colección y ClubCamperas</button></div>`;
  },
  borrarTodo() {
    if (!confirm('Se borran tus cartas, mazos, ClubCamperas y retos de este dispositivo. ¿Seguro?')) return;
    localStorage.removeItem(COL_KEY);
    Object.keys(COL).forEach(k => delete COL[k]); Object.assign(COL, _colBase());
    colGuardar(); this.abrir();
  },
};
window.M7 = M7;

// La partida de prueba de siempre, con su vuelta al menú
showSetup = (function (orig) {
  return function () {
    M7.cerrar();
    orig.apply(this, arguments);
    const m = document.getElementById('modal'); if (!m) return;
    const pk = m.querySelector('.pk'); if (pk) pk.insertAdjacentHTML('beforebegin', '<div class="m7-tagprueba">🧪 Modo prueba</div>');
    const ln = m.querySelector('.setup-links'); if (ln) ln.insertAdjacentHTML('afterbegin', '<button class="linkbtn" onclick="M7.abrir()">‹ Menú principal</button>');
  };
})(showSetup);
window.showSetup = showSetup;
