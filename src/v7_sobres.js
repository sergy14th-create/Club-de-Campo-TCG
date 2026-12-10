// ══════════════ v7 · ABRIR SOBRES ══════════════
// El sobre cae, se rasga deslizando el dedo por la línea de corte (o tocándolo), salen 5 cartas boca abajo y se
// destapan una a una. Las raras brillan antes de girarse y las legendarias llegan con arcoíris y fanfarria.

const SOBRE7 = { on: false };
function _s7el() {
  let el = document.getElementById('sobre7');
  if (!el) { el = document.createElement('div'); el.id = 'sobre7'; document.body.appendChild(el); }
  return el;
}
function sobreHTML(dorado = false, mini = false) {
  return `<div class="s7-sobre${dorado ? ' dorado' : ''}${mini ? ' mini' : ''}">
    <div class="s7-tapa"><i></i></div>
    <div class="s7-cuerpo">
      <div class="s7-marca">Club de<br>Campo</div>
      <div class="s7-sello">${dorado ? '★ Sobre dorado ★' : 'Sobre de 5 cartas'}</div>
      <div class="s7-dibujo"></div>
      <div class="s7-pie">Gran partida de naipes</div>
    </div>
    <div class="s7-brillo"></div>
  </div>`;
}
function mostrarApertura(res) {
  if (!res) return;
  const el = _s7el();
  SOBRE7.on = true; SOBRE7.res = res; SOBRE7.i = 0; SOBRE7.fase = 'sobre';
  el.className = 'show';
  el.innerHTML = `<div class="s7-fondo"></div>
    <div class="s7-escena">
      <div class="s7-pack">${sobreHTML(res.dorado)}<div class="s7-corte"><span></span></div></div>
      <div class="s7-pila"></div>
      <div class="s7-info"></div>
    </div>
    <div class="s7-hint">Desliza el dedo por la línea para abrirlo</div>
    <button class="s7-saltar" onclick="s7Saltar()">Saltar</button>`;
  try { sfx.whoosh(); } catch (e) { }
  const pack = el.querySelector('.s7-pack'), corte = el.querySelector('.s7-corte'), barra = corte.querySelector('span');
  let x0 = null, prog = 0;
  const w = () => pack.getBoundingClientRect().width;
  const fin = () => { if (SOBRE7.fase !== 'sobre') return; SOBRE7.fase = 'rasgando'; _s7Rasgar(); };
  pack.addEventListener('pointerdown', e => { x0 = e.clientX; prog = 0; pack.setPointerCapture && pack.setPointerCapture(e.pointerId); });
  pack.addEventListener('pointermove', e => {
    if (x0 === null || SOBRE7.fase !== 'sobre') return;
    prog = Math.max(prog, Math.min(1, Math.abs(e.clientX - x0) / (w() * 0.8)));
    barra.style.width = (prog * 100).toFixed(0) + '%'; corte.classList.add('vivo');
    if (prog >= 0.85) fin();
  });
  pack.addEventListener('pointerup', () => { if (x0 !== null && prog < 0.15) fin(); x0 = null; });   // un toque también lo abre
  setTimeout(() => pack.classList.add('listo'), 650);
}
function _s7Rasgar() {
  const el = _s7el(), pack = el.querySelector('.s7-pack');
  el.querySelector('.s7-hint').textContent = '';
  pack.classList.add('rasgado');
  try { sfx.hiss && sfx.hiss(); sfx.whoosh(); } catch (e) { }
  _s7Chispas(el.querySelector('.s7-escena'), SOBRE7.res.dorado ? ['#ffe08a', '#fff6d0', '#f0b84a'] : ['#fff6e0', '#e9d7a9', '#c99a3e'], 26, 0.32);
  setTimeout(() => { pack.classList.add('fuera'); _s7Pila(); }, 520);
}
function _s7Pila() {
  const el = _s7el(), pila = el.querySelector('.s7-pila'), cs = SOBRE7.res.cartas;
  SOBRE7.fase = 'cartas';
  pila.innerHTML = cs.map((x, i) => `<div class="s7-carta r${x.rar}" data-i="${i}" style="--k:${i}">
      <div class="s7-giro"><div class="s7-dorso"><img src="${CB_BLUE}" alt=""></div><div class="s7-cara"><div class="s7-holo"></div></div></div></div>`).join('');
  pila.querySelectorAll('.s7-carta').forEach((c, i) => {
    const cv = _makeFaceRaw(cartaDeTpl(cs[i].t)); c.querySelector('.s7-cara').insertBefore(cv, c.querySelector('.s7-holo'));
    c.addEventListener('click', () => _s7Toque(i));
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width).toFixed(3)); c.style.setProperty('--my', ((e.clientY - r.top) / r.height).toFixed(3)); });
  });
  requestAnimationFrame(() => pila.classList.add('sube'));
  el.querySelector('.s7-hint').textContent = 'Toca la carta para darle la vuelta';
  _s7Preparar(0);
}
// antes de girarse, la carta avisa de su rareza
function _s7Preparar(i) {
  const c = _s7el().querySelector(`.s7-carta[data-i="${i}"]`); if (!c) return;
  c.classList.add('arriba');
  const r = SOBRE7.res.cartas[i].rar;
  if (r === 'R' || r === 'L' || r === 'S') setTimeout(() => { c.classList.add('aviso'); try { r === 'L' || r === 'S' ? sfx.charge && sfx.charge() : sfx.tick(); } catch (e) { } }, 380);
}
function _s7Toque(i) {
  if (SOBRE7.fase !== 'cartas' || i !== SOBRE7.i) return;
  const el = _s7el(), c = el.querySelector(`.s7-carta[data-i="${i}"]`), x = SOBRE7.res.cartas[i];
  if (!c.classList.contains('vuelta')) {
    c.classList.add('vuelta');
    const t = x.t, R = RAREZAS[x.rar];
    el.querySelector('.s7-info').innerHTML = `<div class="s7-rar" style="--rc:${R.col}">${R.s} ${R.n}</div><div class="s7-nom">${esc(t.name)}</div>
      <div class="s7-tipo">${esc({ criatura: 'Criatura', legendaria: 'Criatura legendaria', jose: 'Criatura · Jose', hechizo: 'Hechizo', instantanea: 'Instantánea', objeto: 'Objeto' }[tipoCartaTpl(t)])} · nº ${t.n}</div>
      ${x.nueva ? '<div class="s7-nueva">¡Nueva!</div>' : `<div class="s7-rep">Ya tenías ${COL.cartas[t.id] - 1}</div>`}`;
    el.querySelector('.s7-info').className = 's7-info ver';
    try {
      if (x.rar === 'L' || x.rar === 'S') { sfx.fanfare(); sfx.holy && sfx.holy(); }
      else if (x.rar === 'R') sfx.spell();
      else sfx.clink();
    } catch (e) { }
    if (x.rar === 'L' || x.rar === 'S') _s7Chispas(el.querySelector('.s7-escena'), ['#ff5a5a', '#ffd25a', '#7aff7a', '#5ac8ff', '#c07aff', '#fff'], x.rar === 'S' ? 140 : 70, 0.9);
    else if (x.rar === 'R') _s7Chispas(el.querySelector('.s7-escena'), ['#7fd0ff', '#ffffff', '#c9e8ff'], 36, 0.6);
    el.querySelector('.s7-hint').textContent = i < SOBRE7.res.cartas.length - 1 ? 'Toca para la siguiente' : 'Toca para ver el sobre completo';
    return;
  }
  // fuera la carta: pasa a la siguiente
  c.classList.add('sale'); el.querySelector('.s7-info').className = 's7-info';
  try { sfx.whoosh(); } catch (e) { }
  SOBRE7.i++;
  if (SOBRE7.i >= SOBRE7.res.cartas.length) setTimeout(_s7Resumen, 320); else _s7Preparar(SOBRE7.i);
}
function s7Saltar() { if (!SOBRE7.on) return; _s7Resumen(); }
function _s7Resumen() {
  const el = _s7el(), cs = SOBRE7.res.cartas;
  SOBRE7.fase = 'resumen';
  el.innerHTML = `<div class="s7-fondo"></div><div class="s7-fin">
    <div class="s7-tit">${SOBRE7.res.dorado ? '★ ¡Sobre dorado! ★' : 'Tu sobre'}</div>
    <div class="s7-grid">${cs.map((x, i) => `<div class="s7-mini r${x.rar}" style="--d:${i * 90}ms"><div class="s7-mc" data-i="${i}"></div>
      <div class="s7-mr" style="--rc:${RAREZAS[x.rar].col}">${RAREZAS[x.rar].s}</div>${x.nueva ? '<div class="s7-mn">Nueva</div>' : ''}<small>${esc(x.t.name)}</small></div>`).join('')}</div>
    <div class="s7-cuenta">Colección: <b>${colDistintas()}</b> de ${POOL.length} · Te quedan <b>${COL.puntos}</b> 🏅</div>
    <div class="s7-bots">
      <button class="btn g big" ${COL.puntos >= PRECIO_SOBRE ? '' : 'disabled'} onclick="s7Otro()">Abrir otro · ${PRECIO_SOBRE} 🏅</button>
      <button class="btn" onclick="s7Cerrar('coleccion')">Ver la colección</button>
      <button class="btn" onclick="s7Cerrar()">Volver</button>
    </div></div>`;
  el.querySelectorAll('.s7-mc').forEach(m => { const x = cs[+m.dataset.i], cv = _makeFaceRaw(cartaDeTpl(x.t)); m.appendChild(cv); });
  if (typeof M7 !== 'undefined') M7.refrescar();
}
function s7Otro() { const r = abrirSobre(); if (r) mostrarApertura(r); }
function s7Cerrar(ir) { const el = _s7el(); el.className = ''; el.innerHTML = ''; SOBRE7.on = false; if (typeof M7 !== 'undefined') { if (ir) M7.ir(ir); else M7.refrescar(); } }
function _s7Chispas(cont, cols, n, fuerza) {
  if (!cont || (typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION)) return;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i'); s.className = 's7-chispa';
    const a = _rnd01() * Math.PI * 2, d = (120 + _rnd01() * 260) * fuerza * 1.6;
    s.style.cssText = `--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 60).toFixed(0)}px;--c:${cols[k % cols.length]};--t:${(600 + _rnd01() * 700).toFixed(0)}ms;--s:${(4 + _rnd01() * 7).toFixed(1)}px`;
    cont.appendChild(s); setTimeout(() => s.remove(), 1500);
  }
}
window.mostrarApertura = mostrarApertura; window.s7Saltar = s7Saltar; window.s7Otro = s7Otro; window.s7Cerrar = s7Cerrar;
