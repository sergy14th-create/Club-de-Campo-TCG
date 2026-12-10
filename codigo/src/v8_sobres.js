// ══════════════ v8 · SOBRES MÁS REALISTAS ══════════════
// El sobre se pinta en un lienzo como un envoltorio de aluminio: costuras dentadas arriba y abajo con sus
// estrías, brillo metálico, arrugas, el arte de la edición y la letra pequeña. Al cortarlo, la tira de arriba
// se separa limpia por la línea de corte siguiendo el dedo, se ve el filo del aluminio y la boca del sobre,
// y las cartas salen de dentro.

const _PACK = {};
function packURL(dorado = false) {
  const k = dorado ? 'oro' : 'azul'; if (_PACK[k]) return _PACK[k];
  const W = 440, H = 660, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), R = _semillaPack(dorado ? 77 : 31);
  const P = dorado
    ? { a: '#5a3a08', b: '#b8862e', c: '#ffe7a6', d: '#8a5a12', tinta: '#2a1804', sello: '#e9c46a' }
    : { a: '#0c2442', b: '#23558A', c: '#7fb0e8', d: '#163a66', tinta: '#fff6e0', sello: '#c9d6e8' };
  const SEL = 30, DIE = 9;   // alto de las costuras y de los dientes
  // silueta con los bordes dentados (arriba y abajo)
  x.beginPath(); x.moveTo(0, DIE);
  for (let i = 0; i <= W; i += 12) x.lineTo(i, i / 12 % 2 ? 0 : DIE);
  x.lineTo(W, H - DIE);
  for (let i = W; i >= 0; i -= 12) x.lineTo(i, i / 12 % 2 ? H : H - DIE);
  x.closePath(); x.save(); x.clip();
  // aluminio: degradado metálico en diagonal
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, P.d); g.addColorStop(0.22, P.b); g.addColorStop(0.38, P.c); g.addColorStop(0.5, P.b); g.addColorStop(0.72, P.a); g.addColorStop(0.86, P.b); g.addColorStop(1, P.a);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // arrugas del aluminio: trazos finos claros y oscuros
  for (let i = 0; i < 260; i++) {
    const y0 = R() * H, x0 = R() * W, l = 20 + R() * 90, a = (R() - 0.5) * 0.6 + (R() < 0.5 ? 0 : Math.PI / 2);
    x.strokeStyle = R() < 0.5 ? `rgba(255,255,255,${0.03 + R() * 0.07})` : `rgba(0,0,0,${0.04 + R() * 0.08})`;
    x.lineWidth = 0.6 + R() * 1.6; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); x.stroke();
  }
  // volumen de almohada: bordes más oscuros, centro hinchado
  const v = x.createRadialGradient(W / 2, H * 0.52, W * 0.15, W / 2, H * 0.52, W * 0.85);
  v.addColorStop(0, 'rgba(255,255,255,0.10)'); v.addColorStop(0.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  const lado = (x0, dir) => { const s = x.createLinearGradient(x0, 0, x0 + dir * 34, 0); s.addColorStop(0, 'rgba(0,0,0,0.45)'); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(Math.min(x0, x0 + dir * 34), 0, 34, H); };
  lado(0, 1); lado(W, -1);
  // costuras de arriba y abajo: banda prensada con estrías verticales
  const costura = (y0, h) => {
    const s = x.createLinearGradient(0, y0, 0, y0 + h); s.addColorStop(0, 'rgba(255,255,255,0.25)'); s.addColorStop(0.5, 'rgba(0,0,0,0.12)'); s.addColorStop(1, 'rgba(255,255,255,0.18)');
    x.fillStyle = s; x.fillRect(0, y0, W, h);
    for (let i = 0; i < W; i += 4) { x.fillStyle = i % 8 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.16)'; x.fillRect(i, y0 + 2, 2, h - 4); }
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, y0 + (y0 ? 0 : h - 2), W, 2);
  };
  costura(0, SEL + DIE); costura(H - SEL - DIE, SEL + DIE);
  // línea de corte marcada en la tira de arriba (muesca de la esquina incluida)
  const yc = Math.round(H * 0.16);
  x.strokeStyle = dorado ? 'rgba(60,35,5,0.55)' : 'rgba(255,255,255,0.55)'; x.setLineDash([8, 6]); x.lineWidth = 2;
  x.beginPath(); x.moveTo(14, yc); x.lineTo(W - 14, yc); x.stroke(); x.setLineDash([]);
  x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.moveTo(0, yc - 7); x.lineTo(9, yc); x.lineTo(0, yc + 7); x.fill();
  x.font = '600 15px "CdC Gothic", sans-serif'; x.fillStyle = dorado ? 'rgba(42,24,4,0.75)' : 'rgba(255,246,224,0.75)'; x.textAlign = 'left';
  x.fillText('✂  ABRIR POR AQUÍ', 22, yc - 10);
  // arte: abanico de tres cartas con el dorso del juego
  const dorso = _imgPack(CB_BLUE);
  const cx = W / 2, cy = H * 0.56;
  [-16, 0, 16].forEach((rot, i) => {
    x.save(); x.translate(cx + (i - 1) * 38, cy + Math.abs(i - 1) * 10); x.rotate(rot * Math.PI / 180);
    x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 18; x.shadowOffsetY = 8;
    const cw = 150, chh = 210; x.fillStyle = '#123'; x.fillRect(-cw / 2, -chh / 2, cw, chh);
    x.shadowColor = 'transparent'; if (dorso && dorso.complete) x.drawImage(dorso, -cw / 2, -chh / 2, cw, chh);
    x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 2; x.strokeRect(-cw / 2 + 1, -chh / 2 + 1, cw - 2, chh - 2);
    x.restore();
  });
  // título
  x.textAlign = 'center';
  x.font = '64px "CdC Fat", "CdC Display", serif'; x.lineJoin = 'round';
  x.lineWidth = 10; x.strokeStyle = dorado ? '#fff1c0' : '#7a1d17'; x.fillStyle = dorado ? '#3a2408' : '#fff6e0';
  [['Club de', H * 0.255], ['Campo', H * 0.335]].forEach(([t, y]) => { x.strokeText(t, cx, y); x.fillText(t, cx, y); });
  x.font = '700 17px "CdC Gothic", sans-serif'; x.fillStyle = dorado ? '#fff1c0' : '#24160a';
  const bw = 250; x.fillStyle = dorado ? '#3a2408' : '#e9d7a9'; x.fillRect(cx - bw / 2, H * 0.36, bw, 26);
  x.fillStyle = dorado ? '#ffe7a6' : '#24160a'; x.fillText(dorado ? '★  SOBRE DORADO  ★' : 'SOBRE DE 5 CARTAS', cx, H * 0.36 + 19);
  // pie: edición, letra pequeña y código de barras
  x.font = '600 15px "CdC Gothic", sans-serif'; x.fillStyle = dorado ? 'rgba(42,24,4,0.8)' : 'rgba(255,246,224,0.85)';
  x.fillText('GRAN PARTIDA DE NAIPES · EDICIÓN 2026', cx, H * 0.82);
  x.font = '11px "CdC Text", serif'; x.fillStyle = dorado ? 'rgba(42,24,4,0.6)' : 'rgba(255,246,224,0.55)';
  x.fillText('Contiene 5 cartas al azar de las 245 del juego. Las legendarias salen muy de vez en cuando.', cx, H * 0.855);
  for (let i = 0; i < 34; i++) { x.fillStyle = dorado ? 'rgba(42,24,4,0.7)' : 'rgba(255,246,224,0.7)'; x.fillRect(W - 96 + i * 2.2, H * 0.875, R() < 0.5 ? 1 : 2, 22); }
  // reflejos especulares del aluminio
  [[0.18, 0.12], [0.62, 0.07]].forEach(([p, a]) => {
    const s = x.createLinearGradient(0, 0, W, H * 0.5); s.addColorStop(Math.max(0, p - 0.08), 'rgba(255,255,255,0)'); s.addColorStop(p, `rgba(255,255,255,${a})`); s.addColorStop(Math.min(1, p + 0.08), 'rgba(255,255,255,0)');
    x.fillStyle = s; x.fillRect(0, 0, W, H);
  });
  x.restore();
  const url = cv.toDataURL('image/png');
  if (dorso && dorso.complete) _PACK[k] = url;   // si el dorso aún no estaba listo, se repinta la próxima vez
  return url;
}
function _semillaPack(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const _IMGP = {};
function _imgPack(src) { if (!_IMGP[src]) { const i = new Image(); i.src = src; _IMGP[src] = i; } return _IMGP[src]; }

sobreHTML = function (dorado = false, mini = false) {
  const u = packURL(dorado);
  return `<div class="s7-sobre v8${dorado ? ' dorado' : ''}${mini ? ' mini' : ''}">
    <div class="s7-cuerpo2"><img src="${u}" alt="" draggable="false"></div>
    <div class="s7-boca"></div>
    <div class="s7-tira"><img src="${u}" alt="" draggable="false"></div>
    <div class="s7-filo"><i></i></div>
    <div class="s7-brillo"></div>
  </div>`;
};
window.sobreHTML = sobreHTML;

mostrarApertura = function (res) {
  if (!res) return;
  const el = _s7el();
  SOBRE7.on = true; SOBRE7.res = res; SOBRE7.i = 0; SOBRE7.fase = 'sobre';
  el.className = 'show';
  el.innerHTML = `<div class="s7-fondo"></div>
    <div class="s7-escena">
      <div class="s7-pila"></div>
      <div class="s7-pack">${sobreHTML(res.dorado)}</div>
      <div class="s7-info"></div>
    </div>
    <div class="s7-hint">Desliza el dedo por la línea de corte para abrirlo</div>
    <button class="s7-saltar" onclick="s7Saltar()">Saltar</button>`;
  try { sfx.whoosh(); } catch (e) { }
  const pack = el.querySelector('.s7-pack'), sob = pack.querySelector('.s7-sobre'), filo = sob.querySelector('.s7-filo');
  let x0 = null, prog = 0, ultimoRuido = 0;
  const fin = () => { if (SOBRE7.fase !== 'sobre') return; SOBRE7.fase = 'rasgando'; _s7Rasgar(); };
  const pinta = () => { sob.style.setProperty('--p', prog.toFixed(3)); filo.style.width = (prog * 100).toFixed(1) + '%'; };
  pack.addEventListener('pointerdown', e => {
    const r = sob.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
    x0 = e.clientX; pack.setPointerCapture && pack.setPointerCapture(e.pointerId);
    SOBRE7.cerca = y < 0.32;   // empezar cerca de la línea de corte
  });
  pack.addEventListener('pointermove', e => {
    const r = sob.getBoundingClientRect();
    if (x0 === null) { const mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5; sob.style.setProperty('--rx', (-my * 10).toFixed(2) + 'deg'); sob.style.setProperty('--ry', (mx * 14).toFixed(2) + 'deg'); return; }
    if (SOBRE7.fase !== 'sobre') return;
    const np = Math.max(prog, Math.min(1, (e.clientX - r.left) / r.width));
    if (!SOBRE7.cerca || e.clientX - x0 < 4) return;
    if (np - ultimoRuido > 0.09) { ultimoRuido = np; try { sfx.rasgar && sfx.rasgar(0.5); } catch (er) { } }
    prog = np; pinta(); sob.classList.add('cortando');
    if (prog >= 0.94) fin();
  });
  pack.addEventListener('pointerup', () => {
    if (x0 !== null && SOBRE7.fase === 'sobre' && prog < 0.06) {   // un toque: lo corta solo, de izquierda a derecha
      SOBRE7.fase = 'auto'; sob.classList.add('cortando');
      const t0 = performance.now();
      const anim = now => { prog = Math.min(1, (now - t0) / 520); pinta(); if (Math.floor(prog * 10) !== Math.floor((prog - 0.02) * 10)) { try { sfx.rasgar && sfx.rasgar(0.45); } catch (e) { } }
        if (prog < 1) requestAnimationFrame(anim); else { SOBRE7.fase = 'sobre'; fin(); } };
      requestAnimationFrame(anim);
    }
    x0 = null;
  });
  pack.addEventListener('pointerleave', () => { sob.style.setProperty('--rx', '0deg'); sob.style.setProperty('--ry', '0deg'); });
  setTimeout(() => pack.classList.add('listo'), 650);
};
window.mostrarApertura = mostrarApertura;

_s7Rasgar = function () {
  const el = _s7el(), pack = el.querySelector('.s7-pack'), sob = pack.querySelector('.s7-sobre');
  el.querySelector('.s7-hint').textContent = '';
  sob.style.setProperty('--p', '1'); sob.querySelector('.s7-filo').style.width = '100%';
  sob.classList.add('abierto');
  try { sfx.rasgar && sfx.rasgar(1); sfx.whoosh(); } catch (e) { }
  _s7Chispas(el.querySelector('.s7-escena'), SOBRE7.res.dorado ? ['#ffe08a', '#fff6d0', '#f0b84a'] : ['#ffffff', '#cfe2ff', '#9cc0f0'], 20, 0.26);
  // las cartas asoman por la boca del sobre y luego el sobre cae
  _s7Pila();
  const pila = el.querySelector('.s7-pila');
  pila.classList.remove('sube'); pila.classList.add('dentro');
  setTimeout(() => { pila.classList.add('asoma'); try { sfx.card && sfx.card(0.8); } catch (e) { } }, 380);
  setTimeout(() => { pack.classList.add('fuera'); pila.classList.remove('dentro', 'asoma'); pila.classList.add('sube'); }, 1250);
};
_s7Pila = function () {
  const el = _s7el(), pila = el.querySelector('.s7-pila'), cs = SOBRE7.res.cartas;
  SOBRE7.fase = 'saliendo';
  pila.innerHTML = cs.map((x, i) => `<div class="s7-carta r${x.rar}" data-i="${i}" style="--k:${i}">
      <div class="s7-giro"><div class="s7-dorso"><img src="${CB_BLUE}" alt=""></div><div class="s7-cara"><div class="s7-holo"></div></div></div></div>`).join('');
  pila.querySelectorAll('.s7-carta').forEach((c, i) => {
    const cv = _makeFaceRaw(cartaDeTpl(cs[i].t)); c.querySelector('.s7-cara').insertBefore(cv, c.querySelector('.s7-holo'));
    c.addEventListener('click', () => _s7Toque(i));
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width).toFixed(3)); c.style.setProperty('--my', ((e.clientY - r.top) / r.height).toFixed(3)); });
  });
  setTimeout(() => { if (SOBRE7.fase === 'saliendo') { SOBRE7.fase = 'cartas'; el.querySelector('.s7-hint').textContent = 'Toca la carta para darle la vuelta'; _s7Preparar(0); } }, 1300);
};
