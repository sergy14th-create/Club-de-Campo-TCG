// ══════════════ v49 · LOS MENÚS, CON MÁS PERSONALIDAD ══════════════
// Rediseño de las pantallas del menú a partir de las imágenes de Ser: pergamino con un marco de oro y adornos pequeños
// en las esquinas, cintas rojas para los títulos, letra Crimson Pro (títulos y texto) con la romana Cinzel en las
// cintas, iconos dibujados en un mismo estilo en vez de emojis, y todo centrado y simétrico.
// Solo cambia la presentación: los botones, lo que hacen y los datos son los de siempre. Se hace en dos sitios:
//   · v49.css, con #menu7 delante para ganar a las hojas anteriores;
//   · aquí, después de pintar cada página (M7.pinta), se recoloca lo que hace falta en el DOM: la portada entera,
//     Un jugador (el modo historia pasa a su propia página, «historia»), Multijugador, Sobres, Mi perfil y el tutorial.
// ICONOS49 (el sprite de iconos, codigo/assets49/iconos49.svg) lo mete la construcción.

const i49 = (n, cls = '') => `<svg class="i49${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i49-${n}"/></svg>`;
function sprite49() { if (!document.getElementById('sprite49') && document.body) document.body.insertAdjacentHTML('afterbegin', ICONOS49); }
sprite49();
const cinta49 = (t, cls = '') => `<div class="c49-linea${cls ? ' ' + cls : ''}"><span class="c49">${t}</span></div>`;
const sinEmoji49 = t => String(t || '').replace(/^[\s‍️☀-➿\u{1f000}-\u{1faff}]+/u, '').trim();

const M49 = {
  // ── después de pintar cualquier página del menú ──
  decora(p, el) {
    sprite49();
    const h1 = el.querySelector('.m7-top h1');
    if (h1 && this.titulos[p]) h1.textContent = this.titulos[p];
    el.querySelectorAll('.m7-body .m7-sec').forEach(s => this.seccion(s));
    const f = this['p_' + p]; if (f) f.call(this, el);
  },
  titulos: { cuenta: 'Mi perfil', historia: 'Modo historia' },
  // los h2 de cada sección: los cortos van en cinta sobre el borde de arriba; los largos, como título con filete
  seccion(s) {
    if (s.dataset.v49) return; s.dataset.v49 = '1';
    const h = s.firstElementChild;
    if (h && h.tagName === 'H2') {
      const t = sinEmoji49(h.textContent);
      if (t.length <= 30) { h.classList.add('c49'); if (t.length > 20) h.classList.add('c49-mediana'); h.textContent = t; s.classList.add('m49-concinta'); }
      else h.classList.add('m49-h2largo');
    }
  },

  // ══ La portada ══
  p_inicio(el) {
    const home = el.querySelector('.m7-home'); if (!home || home.dataset.v49) return;
    home.dataset.v49 = '1';
    const tiles = home.querySelector('.m7-tiles'); if (!tiles) return;
    tiles.classList.add('m49-tiles');
    const hijos = [...tiles.children];
    const porIr = id => hijos.find(b => (b.getAttribute('onclick') || '').includes(`M7.ir('${id}')`));
    const ev = tiles.querySelector('.e43-tile'), tu = tiles.querySelector('.t16-tile');
    const un = porIr('un'), mu = porIr('multi'), so = porIr('sobres'), co = porIr('coleccion'), re = porIr('retos'), pr = porIr('premios');
    const badge = b => { const x = b && b.querySelector('.m7-badge'); return x ? x.outerHTML : ''; };
    const sub = b => { const x = b && b.querySelector('small'); return x ? x.innerHTML : ''; };
    // evento de diciembre: una franja morada con el copo
    if (ev) { ev.classList.add('m49-evento'); ev.innerHTML = `<span class="m49-ico">${i49('copo')}</span><b>${ev.querySelector('b') ? ev.querySelector('b').innerHTML : 'Evento de diciembre'}</b><small>${sub(ev)}</small>${badge(ev)}`; }
    // cómo se juega: el libro, el título y cuántos temas llevas con su barra
    if (tu) {
      let nota = tu.querySelector('small') ? tu.querySelector('small').textContent : '';
      const partes = nota.split(' · ');
      nota = partes.length > 1 ? partes.slice(1).join(' · ') : (/^(Aprende|Llevas|Repasa)/.test(nota) ? '' : nota);
      let n = 0, N = 15;
      try { const E = _t16Estado(); N = TUTO16.length; n = TUTO16.filter(x => E.hecho && E.hecho[x.id]).length; } catch (e) { }
      tu.classList.add('m49-tuto');
      tu.innerHTML = `<span class="m49-ico">${i49('libro')}</span><span class="m49-tt"><b>Cómo se juega</b><small>${esc(nota)}</small></span>
        <span class="m49-tprog"><em>${n} de ${N} temas</em><i class="m49-barra"><i style="width:${(100 * n / N).toFixed(1)}%"></i></i></span>`;
      if (!nota) tu.classList.add('sin-nota');
    }
    // jugar: dos tarjetas grandes con su mesa de fieltro
    const dorso = r => { try { return r ? CB_RED : CB_BLUE; } catch (e) { return ''; } };
    if (un) { un.classList.add('m49-juego'); un.innerHTML = `<span class="m49-mesa verde"><img src="${dorso(false)}" alt=""></span><b>Un jugador</b><span class="m49-orla"></span><small>Historia, partida rápida y retos</small>${badge(un)}`; }
    if (mu) { mu.classList.add('m49-juego'); mu.innerHTML = `<span class="m49-mesa azul"><img class="a" src="${dorso(true)}" alt=""><img class="b" src="${dorso(false)}" alt=""></span><b>Multijugador</b><span class="m49-orla"></span><small>En línea o en local</small>${badge(mu)}`; }
    // tu club: sobres, colección, retos y premios
    const casilla = (b, ilus, t) => { if (!b) return; b.classList.add('m49-club'); b.innerHTML = `<span class="m49-ilus">${ilus}</span><span class="m49-tt"><b>${t}</b><small>${sub(b)}</small></span>${badge(b)}`; };
    const sobre = so && so.querySelector('.m7-tsobre') ? so.querySelector('.m7-tsobre').innerHTML : '';
    casilla(so, `<span class="m49-sobre">${sobre}</span>`, 'Sobres');
    casilla(co, `<span class="m49-abanico">${this.tresCartas()}</span>`, 'Colección y mazos');
    casilla(re, i49('trofeo', 'grande'), 'Retos y recompensas');
    casilla(pr, i49('cofre', 'grande'), 'Premios');
    // el orden: evento, tutorial, JUGAR, las dos grandes, TU CLUB y el resto (lo que traiga otra versión, al final)
    const orden = [ev, tu, 'JUGAR', un, mu, 'TU CLUB', so, co, re, pr, ...hijos.filter(x => ![ev, tu, un, mu, so, co, re, pr].includes(x))];
    [[un, 'm49-un'], [mu, 'm49-mu'], [so, 'm49-so'], [co, 'm49-co'], [re, 'm49-re'], [pr, 'm49-pr']].forEach(([x, c]) => x && x.classList.add(c));
    tiles.classList.add(ev ? 'con-evento' : 'sin-evento');
    tiles.innerHTML = '';
    orden.forEach(x => { if (!x) return; if (typeof x === 'string') tiles.insertAdjacentHTML('beforeend', cinta49(x, 'm49-sep ' + (x === 'JUGAR' ? 'm49-s1' : 'm49-s2'))); else tiles.appendChild(x); });
    const pb = home.querySelector('.m7-prueba'); if (pb) { pb.innerHTML = `${i49('movil')}<span><b>Modo prueba</b><small>un dispositivo controla a todos los jugadores</small></span>`; home.appendChild(pb); }
    try { M7.miniaturas(); } catch (e) { }
  },
  // tres cartas de tu colección en abanico (las más raras que tengas); si aún no tienes, tres dorsos
  tresCartas() {
    let ids = [];
    try {
      const orden = { S: 0, L: 1, R: 2, U: 3, C: 4 };
      ids = POOL.filter(t => COL.cartas[t.id] > 0).sort((a, b) => (orden[rarezaDe(a)] ?? 5) - (orden[rarezaDe(b)] ?? 5) || a.n - b.n).slice(0, 3).map(t => t.id);
    } catch (e) { }
    if (ids.length < 3) { const d = (() => { try { return CB_BLUE; } catch (e) { return ''; } })(); return [0, 1, 2].map(k => `<img class="c${k}" src="${d}" alt="">`).join(''); }
    return ids.map((id, k) => `<img class="c${k}" data-mini="${id}" alt="">`).join('');
  },

  // ══ Un jugador: el modo historia va en su página; aquí queda una tarjeta que lleva a ella ══
  p_un(el) {
    const sec = [...el.querySelectorAll('.m7-body > .m7-sec')].find(s => s.querySelector('.m7-caps')); if (!sec) return;
    let caps = [], hechos = 0, sig = null, d = [];
    try { caps = HISTORIA.caps; hechos = caps.filter(c => HISTORIA.hecho(c.id)).length; sig = caps.find((c, i) => !HISTORIA.hecho(c.id) && HISTORIA.disponible(i)) || caps[caps.length - 1]; d = HISTORIA.desbloqueados(); } catch (e) { }
    const iS = caps.indexOf(sig), E = sig ? ESCENARIOS[sig.escenario] || {} : {}, foto = sig && typeof ESC_FOTOS !== 'undefined' ? ESC_FOTOS[sig.escenario] || '' : '';
    const fin = hechos >= caps.length && caps.length;
    const tarjeta = document.createElement('div');
    tarjeta.className = 'm7-sec m49-historia m49-concinta'; tarjeta.dataset.v49 = '1';
    tarjeta.innerHTML = `<h2 class="c49">Modo historia</h2>
      <button class="m49-hcuerpo" onclick="M7.ir('historia')">
        <span class="m49-hfoto">${foto ? `<img src="${foto}" alt="">` : ''}<i>${fin ? i49('check') : iS + 1}</i></span>
        <span class="m49-htxt"><b>La gran noche del Club</b>
          <small>${fin ? 'Historia completa: ya eres socio de honor' : `Nivel ${iS + 1} · ${esc(sig ? sig.titulo : '')}${sig ? ' · contra ' + esc(sig.rivales[0]) : ''}`}</small>
          <span class="m49-hprog"><i class="m49-barra"><i style="width:${caps.length ? (100 * hechos / caps.length).toFixed(1) : 0}%"></i></i><em>${hechos} de ${caps.length} niveles · ${d.length} de ${PERSONAJES_CARTAS.length} personajes</em></span>
        </span>
      </button>
      <button class="btn g big m49-hbtn" onclick="M7.ir('historia')">${hechos ? (fin ? 'Ver los niveles' : 'Seguir la historia') : 'Empezar la historia'}</button>`;
    sec.replaceWith(tarjeta);
  },
  // ══ La página del modo historia (mismo contenido que tenía Un jugador, en filas con su foto) ══
  p_historia(el) {
    const sec = el.querySelector('.m7-body > .m7-sec'); if (!sec) return;
    sec.classList.add('m49-hlista');
    const h2 = sec.querySelector('h2'); if (h2) { h2.className = 'm49-htitulo'; h2.innerHTML = 'La gran noche del Club'; h2.insertAdjacentHTML('afterend', '<i class="m49-filete" aria-hidden="true"></i>'); }
    const pr = sec.querySelector('.m8-hprog');
    if (pr) { const sp = pr.querySelectorAll('span'); if (sp[0]) sp[0].insertAdjacentHTML('afterbegin', i49('libro')); if (sp[1]) sp[1].insertAdjacentHTML('afterbegin', i49('personas')); }
    const caps = (() => { try { return HISTORIA.caps; } catch (e) { return []; } })();
    sec.querySelectorAll('.m7-cap').forEach((b, i) => {
      const c = caps[i]; if (!c) return;
      const n = b.querySelector('.n'), sm = b.querySelector('small'), r = b.querySelector('.r');
      if (n && /✔/.test(n.textContent)) n.innerHTML = i49('check');
      if (n) n.insertAdjacentHTML('afterend', `<span class="m49-mini"><img src="${(typeof ESC_FOTOS !== 'undefined' && ESC_FOTOS[c.escenario]) || ''}" alt=""></span>`);
      if (sm) sm.textContent = sinEmoji49(sm.textContent);
      if (r && /🔒/.test(r.textContent)) { r.innerHTML = i49('candado'); r.classList.add('m49-cerrado'); }
    });
  },

  // ══ Multijugador ══
  p_multi(el) {
    const ico = { '⚡': 'rayo', '🏠': 'casa', '🔑': 'llave', '📶': 'wifi', '🧪': 'movil' };
    el.querySelectorAll('.m7-op > b').forEach(b => {
      const t = b.textContent.trim(), k = Object.keys(ico).find(e => t.startsWith(e));
      if (k) b.innerHTML = `${i49(ico[k])}<span>${esc(sinEmoji49(t))}</span>`;
    });
    const secIco = { 'EN LÍNEA': 'cartas', 'LOCAL': 'moviles', 'ESCENARIO': 'mapa', 'TU MAZO': 'cartas' };
    el.querySelectorAll('.m7-body > .m7-sec').forEach(s => {
      const h = s.querySelector('h2.c49'); const k = h && h.textContent.trim().toUpperCase();
      if (k && secIco[k] && !s.querySelector('.m49-secico')) s.insertAdjacentHTML('afterbegin', `<span class="m49-secico">${i49(secIco[k])}</span>`);
    });
    this.escenarios(el);
    const tm = [...el.querySelectorAll('.m7-body > .m7-sec')].find(s => s.querySelector('.m7-form select') && /mazo/i.test(s.textContent) && s.querySelector('.btn'));
    if (tm && !tm.querySelector('.m49-fila')) { const f = tm.querySelector('.m7-form'), b = [...tm.querySelectorAll(':scope > .btn')].pop(); if (f && b) { const w = document.createElement('div'); w.className = 'm49-fila'; f.before(w); w.append(f, b); } }
  },
  // las casillas de escenario, con su foto (gris y con candado si aún no lo tienes)
  escenarios(el) {
    el.querySelectorAll('.m9-escs .m8-esc').forEach(b => {
      if (b.dataset.v49) return; b.dataset.v49 = '1';
      const k = b.dataset.esc, nom = b.textContent.replace(/^[^\wÁÉÍÓÚÑáéíóúñ]+/, '').trim();
      const foto = (typeof ESC_FOTOS !== 'undefined' && ESC_FOTOS[k]) || '';
      b.innerHTML = `<span class="m49-escfoto">${foto ? `<img src="${foto}" alt="">` : ''}</span><b>${esc(nom)}</b>${b.classList.contains('bloq') ? `<i class="m49-lock">${i49('candado')}</i>` : ''}${b.classList.contains('on') ? `<i class="m49-ok">${i49('check')}</i>` : ''}`;
    });
  },

  // ══ Retos y recompensas: una rayita por cada unidad (o 10 tramos si son muchas), lo recogido en gris y al final ══
  p_retos(el) {
    const lista = el.querySelector('.m7-retos'); if (!lista || lista.dataset.v49) return; lista.dataset.v49 = '1';
    const filas = [...lista.querySelectorAll(':scope > .m7-reto')];
    filas.forEach(f => {
      const sm = f.querySelector('small'), bar = f.querySelector('.bar');
      const m = sm && sm.textContent.match(/(\d[\d.]*)\s*\/\s*(\d[\d.]*)/);
      if (!bar || !m) return;
      const a = parseInt(m[1].replace(/\./g, ''), 10), b = parseInt(m[2].replace(/\./g, ''), 10); if (!(b > 0)) return;
      const n = b <= 25 ? b : 10, tramo = b / n;
      let h = '';
      for (let k = 0; k < n; k++) {
        const ll = Math.max(0, Math.min(1, (a - k * tramo) / tramo));
        h += `<i class="${ll >= 1 ? 'ok' : ll > 0 ? 'medio' : ''}"${ll > 0 && ll < 1 ? ` style="--p:${(ll * 100).toFixed(0)}%"` : ''}></i>`;
      }
      bar.className = 'bar m49-seg' + (n > 15 ? ' finas' : ''); bar.innerHTML = h; bar.title = `${a} de ${b}`;
    });
    const rango = f => ['listo', 'curso', 'prox', 'cobrado'].findIndex(c => f.classList.contains(c)) + 1 || 2;
    filas.map((f, i) => [f, rango(f), i]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).forEach(([f]) => lista.appendChild(f));
  },

  // ══ Sobres ══
  p_sobres(el) {
    const s = el.querySelector('.m7-sobres'); if (!s || s.querySelector('.m49-scol')) return;
    const pr = s.querySelector('.m7-precio'), b = s.querySelector(':scope > .btn'), n = s.querySelector(':scope > .m7-nota');
    const col = document.createElement('div'); col.className = 'm49-scol';
    if (pr) { pr.innerHTML = pr.innerHTML.replace(/^(\d[\d.]*)\s*🏅\s*·\s*/, '<b class="m49-precio">$1 🏅</b><span>') + '</span>'; col.appendChild(pr); }
    if (b) col.appendChild(b); if (n) col.appendChild(n);
    s.appendChild(col);
  },

  // ══ Mi perfil ══
  p_cuenta(el) {
    const ps = el.querySelector('.m8-perfilsec'); if (!ps || ps.querySelector('.m49-medalla')) return;
    const av = ps.querySelector('.m8-av'), cam = ps.querySelector('.m9-cambiar');
    const med = document.createElement('div'); med.className = 'm49-perfmed';
    med.innerHTML = `<span class="m49-medalla">${i49('laurel', 'lau')}<span class="av"></span></span>`;
    if (av) med.querySelector('.av').appendChild(av);
    if (cam) med.appendChild(cam);
    ps.prepend(med);
    ps.querySelectorAll('br').forEach(x => x.remove());
    // los botones de abajo, con su icono
    el.querySelectorAll('.m7-body .btn').forEach(b => {
      const t = b.textContent.trim();
      if (t === 'Cerrar sesión' && !b.querySelector('.i49')) b.insertAdjacentHTML('afterbegin', i49('salir'));
      if (t === 'Borrar la cuenta' && !b.querySelector('.i49')) b.insertAdjacentHTML('afterbegin', i49('papelera'));
    });
    const ult = [...el.querySelectorAll('.m7-body > .m7-sec')].find(s => /Cerrar sesión/.test(s.textContent) && !s.querySelector('h2'));
    if (ult) ult.classList.add('m49-salida');
    const g = [...el.querySelectorAll('.m7-body > .m7-sec')].find(s => s.querySelector('h2') && /^Google$/i.test(s.querySelector('h2').textContent.trim()));
    if (g && !g.querySelector('.m49-gfila')) {
      const p = g.querySelector('.m7-p'), b = [...g.querySelectorAll(':scope > .btn')].pop();
      if (p && b) { const f = document.createElement('div'); f.className = 'm49-gfila'; f.innerHTML = `<span class="m49-g">${M49.G}<i>${i49('check')}</i></span>`; p.before(f); f.append(p, b); }
    }
    const pw = [...el.querySelectorAll('.m7-body > .m7-sec')].find(s => s.querySelector('.m8-form'));
    if (pw) { const h = pw.querySelector('h2'); if (h && h.classList.contains('c49')) h.insertAdjacentHTML('afterbegin', i49('llavecita')); }
  },
  G: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-3.9 7-9.7 7-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>',
};
window.M49 = M49;

// la página nueva del modo historia: la sección de la historia que pintaba Un jugador, sola
M7.p_historia = function () {
  const h = this.p_un(), t = document.createElement('template'); t.innerHTML = h;
  const sec = [...t.content.querySelectorAll('.m7-sec')].find(s => s.querySelector('.m7-caps'));
  return sec ? sec.outerHTML : h;
};

M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  const p = this.pila[this.pila.length - 1], el = this.el();
  el.dataset.pag = p;   // (className no se toca: M7.abierto() mira que sea exactamente 'show')
  try { document.body.classList.toggle('m49-ahorro', SETTINGS.quality === 'ahorro'); } catch (e) { }
  try { M49.decora(p, el); } catch (e) { console.warn('v49 menú', e); }
  return r;
})(M7.pinta);

// ── El cartel de un capítulo: cinta con la luna, foto del sitio, el relato y los rivales en medallón con laurel ──
M7.capitulo = (o => function (id) {
  const r = o.apply(this, arguments);
  try { capitulo49(id); } catch (e) { console.warn('v49 capítulo', e); }
  return r;
})(M7.capitulo);
function capitulo49(id) {
  const c = HISTORIA.porId(id), m = document.getElementById('modal'); if (!c || !m) return;
  const E = ESCENARIOS[c.escenario] || {}, i = HISTORIA.caps.indexOf(c), yo = HISTORIA.yoPara(c.id), cambio = yo !== HISTORIA.yo();
  const foto = (typeof ESC_FOTOS !== 'undefined' && ESC_FOTOS[c.escenario]) || '';
  const rivales = c.rivales.map(n => {
    const p = PERSONAJES_CARTAS.find(x => x.name === n) || { name: n };
    let u = ''; try { if (p.id && PREMIO['av_' + p.id]) u = avatarURL('av_' + p.id); } catch (e) { }
    return `<div class="m49-rival"><span class="m49-medalla">${i49('laurel', 'lau')}<span class="av">${u ? `<img src="${u}" alt="">` : `<span class="m8-av">${esc((n[0] || '?').toUpperCase())}</span>`}</span></span>
      <span class="m49-rnom"><b>${esc(n)}</b>${p.lugar ? `<small>${i49('pin')}${esc(p.lugar)}</small>` : ''}</span></div>`;
  }).join('');
  const premio = `+${c.puntos} 🏅${c.personajes.length ? ' + ' + c.personajes.map(esc).join(' + ') : c.legendaria ? ' + una carta legendaria' : ''}`;
  m.innerHTML = `<div class="m49-cap">
    <div class="pk">${i49('luna')}<span>Nivel ${i + 1} · ${esc(E.nombre || '')}</span></div>
    <h2>${esc(c.titulo)}</h2>
    ${foto ? `<div class="m49-capfoto"><img src="${foto}" alt=""></div>` : ''}
    <p class="m8-relato">${esc(c.texto)}</p>
    <div class="m49-rivales n${c.rivales.length}">${rivales}</div>
    <p class="m49-capdatos">Juegas con <b>${esc(yo)}</b>${cambio ? ` (${esc(HISTORIA.yo())} es tu rival)` : ''} · Premio: <b>${premio}</b></p>
    ${HISTORIA.hecho(c.id) ? '<p class="m49-capya">Ya superado: ahora da 50 🏅</p>' : ''}
    <div class="m49-botones"><button class="btn" onclick="closePoster()">Volver</button><button class="btn primary g big" onclick="closePoster();HISTORIA.jugar('${c.id}')">¡A jugar!</button></div>
  </div>`;
}

// ── El tutorial «Cómo se juega»: iconos en la cabecera, cinta con el tema y adornos a los lados de la figura ──
T16.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const el = document.getElementById('tuto16'); if (!el) return r;
    sprite49();
    const x = el.querySelector('.t16-top .t16-x'); if (x) x.innerHTML = i49('equis');
    const t = el.querySelector('.t16-top > b'); if (t) t.innerHTML = `${i49('libro')}<span>Cómo se juega</span>`;
    const ib = el.querySelector('.t16-ib'); if (ib) ib.innerHTML = `${i49('lista')}<span>Temas</span>`;
    const k = el.querySelector('.t16-kick'); if (k) { k.textContent = sinEmoji49(k.textContent); k.classList.add('c49'); k.outerHTML = `<div class="c49-linea t49-cinta">${k.outerHTML}</div>`; }
    const h = el.querySelector('.t16-paso > h2'); if (h) h.insertAdjacentHTML('afterend', '<i class="m49-filete" aria-hidden="true"></i>');
    const f = el.querySelector('.t16-fig');
    // volutas solo si el dibujo es una carta sola (como en la imagen de referencia); con más cosas se montarían encima
    const fila = f && f.children.length === 1 ? f.firstElementChild : null;
    if (fila && (fila.matches('figure.t16-c') || (fila.matches('.t16-fila') && fila.children.length === 1 && fila.firstElementChild.matches('figure.t16-c')))) f.classList.add('m49-volutas');
  } catch (e) { console.warn('v49 tutorial', e); }
  return r;
})(T16.pinta);

// ── Dos dibujos del tutorial, rehechos ──
// · «Para que no se te olvide»: la Afinidad ya no son tres emojis, sino las tres cartas de verdad de un personaje (su
//   Personaje, su Elemento y su Lugar) en abanico.
// · «Cómo librarte» (la Carta Corrupta): en vez del recuadro «Vuelve al mazo», un mazo boca abajo con nuestros dorsos y
//   una flecha que sale de la Corrupta, baja y gira hacia el mazo.
try {
  F16.puntos = (o => function () {
    const abanico = `<span class="t49-abanico" aria-label="Personaje, Elemento y Lugar del mismo personaje">${_c16('personaje', '', 'mini')}${_c16('elemento', '', 'mini')}${_c16('lugar', '', 'mini')}</span>`;
    return o.apply(this, arguments).replace(/<span class="t16-big">👤🏠✨<\/span>/, abanico);
  })(F16.puntos);
} catch (e) { console.warn('v49 tutorial puntos', e); }
try {
  const T = TUTO16.find(x => x.id === 'corrupta'), p = T && T.pasos.find(x => x.t === 'Cómo librarte');
  const dorso = () => { try { return CB_BLUE; } catch (e) { return ''; } };
  if (p) p.f = () => `<div class="t49-librarte">
      <div class="t33-fers t49-lf"><span>${_fer16()}${_fer16()}${_fer16()}</span><small>${PRECIO_CORRUPTA33} fichas Ferlaner</small></div>
      <b class="t16-op t49-lo">+</b>
      <div class="t49-lc">${_c16('corrupta', 'Carta Corrupta')}</div>
      <div class="t49-lm"><span class="t49-mazo" aria-hidden="true"><i></i><i></i><i></i><img src="${dorso()}" alt=""></span><b>Vuelve al mazo</b></div>
      <svg class="t49-la" viewBox="0 0 100 86" aria-hidden="true"><defs><marker id="t49fl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#b0302a"/></marker></defs>
        <path d="M52 3C54 40 46 62 12 64" fill="none" stroke="#b0302a" stroke-width="6" stroke-linecap="round" marker-end="url(#t49fl)"/></svg>
    </div>`;
} catch (e) { console.warn('v49 tutorial corrupta', e); }
