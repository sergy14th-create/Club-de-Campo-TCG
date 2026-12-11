// ══════════════ v18 · FICHAS FERLANER: EL DOBLÓN QUE BRILLA Y TRES ACUÑACIONES NUEVAS ══════════════
// 1) El doblón de oro brilla mucho más: oro más vivo, reflejos que laten y destellos que saltan sobre las fichas de la mesa.
// 2) Tres fichas nuevas, cada una con su forma, su cara y su material:
//    · Diamante: talla brillante de doce caras, casi blanca, con destellos azulados.
//    · Chicle: chicle de fresa, blandito y con brillo de goma (de los que venían con los cromos).
//    · Carbón: carbón de Reyes, negro y basto, con las brasas aún encendidas en las grietas.
// Todo lo aleatorio de los dibujos sale de _hr (determinista): no toca el azar de la partida.

// ── Las tres fichas nuevas (premios de tipo ficha) ──
Object.assign(FICHAS, {
  diamante: { nombre: 'Ficha de diamante', desc: 'Talla brillante de doce caras, con destellos', canto: 0xe8f7ff, metal: 0.6, rugos: 0.05, precio: 1500, cond: [C9.cartas(150)] },
  chicle: { nombre: 'Ficha de chicle', desc: 'Chicle de fresa, de los que venían con los cromos', canto: 0xff8fc2, metal: 0, rugos: 0.42, precio: 350, cond: [C9.intercambios(3)] },
  carbon: { nombre: 'Ficha de carbón', desc: 'Carbón de Reyes, con las brasas aún encendidas', canto: 0x2c2826, metal: 0.05, rugos: 0.93, precio: 250, cond: [C9.derrotas(5)] },
});
['diamante', 'chicle', 'carbon'].forEach(k => { const f = FICHAS[k]; PREMIOS.push({ id: 'fi_' + k, tipo: 'ficha', ref: k, nombre: f.nombre, desc: f.desc, precio: f.precio, cond: f.cond }); });
Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
Object.assign(FORMA_FICHA, {
  diamante: { irr: 0, bisel: 0.012, grosor: 0.05, facetas: 12 },
  chicle: { irr: 0.075, bisel: 0.018, grosor: 0.054, semilla: 23 },
  carbon: { irr: 0.14, bisel: 0.009, grosor: 0.05, semilla: 31 },
});
// contorno facetado (polígono regular) para el diamante; el resto, como siempre
_contorno = (o => function (k) {
  const F = FORMA_FICHA[k];
  if (F && F.facetas) { const n = F.facetas, paso = Math.PI * 2 / n, ap = Math.cos(Math.PI / n); return a => { const r = ((a % paso) + paso) % paso; return ap / Math.cos(r - Math.PI / n); }; }
  return o.apply(this, arguments);
})(_contorno);

// ── Ayudas de dibujo ──
function _tinte18(cv, lo, hi, gamma = 0.85) {
  const S = cv.width, x = cv.getContext('2d'), d = x.getImageData(0, 0, S, S), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = Math.pow((p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, gamma); for (let c = 0; c < 3; c++) p[i + c] = lo[c] + (hi[c] - lo[c]) * l; }
  x.putImageData(d, 0, 0); return cv;
}
function _estrella18(x, cx, cy, r, color = 'rgba(255,255,255,1)', halo = 'rgba(255,240,200,.55)') {
  x.save(); x.translate(cx, cy);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, r * 0.7); g.addColorStop(0, halo); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 0.7, 0, Math.PI * 2); x.fill();
  x.fillStyle = color; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.13 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.restore();
}
function _logoEn18(x, S, dentro, lo, hi, gamma) {
  const logo = _logoCirculo(S); if (!logo) return false;
  _tinte18(logo, lo, hi, gamma);
  const R = S / 2, lr = R * dentro;
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(R + S * 0.006, R + S * 0.009, lr * 1.01, 0, Math.PI * 2); x.fill();
  x.save(); x.beginPath(); x.arc(R, R, lr, 0, Math.PI * 2); x.clip(); x.drawImage(logo, R - lr, R - lr, lr * 2, lr * 2); x.restore();
  x.lineWidth = S * 0.012; x.strokeStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.arc(R + 1.5, R + 2, lr, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(R - 1, R - 1.5, lr, Math.PI * 0.95, Math.PI * 1.75); x.stroke();
  return true;
}
function _contornoCamino18(x, k, R, esc = 1) {
  const rf = _contorno(k); x.beginPath();
  for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, r = R * esc * rf(a); i ? x.lineTo(R + Math.cos(a) * r, R - Math.sin(a) * r) : x.moveTo(R + Math.cos(a) * r, R - Math.sin(a) * r); }
  x.closePath();
}

// ── Las caras ──
const CARA18 = {
  diamante(S) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = S / 2;
    x.fillStyle = '#d8f1ff'; x.fillRect(0, 0, S, S);
    // talla brillante: corona de 24 facetas alrededor de la tabla, cada una con su luz
    for (let i = 0; i < 24; i++) {
      const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2, am = (a0 + a1) / 2, h = _hr(i * 9.1 + 4);
      const L = [96, 84, 92, 74, 98, 88][i % 6] - h * 8, tono = 196 + _hr(i * 3.3) * 18;
      x.fillStyle = `hsl(${tono},${55 + h * 25}%,${L}%)`;
      x.beginPath(); x.moveTo(R + Math.cos(am) * R * 0.52, R + Math.sin(am) * R * 0.52); x.lineTo(R + Math.cos(a0) * R * 1.02, R + Math.sin(a0) * R * 1.02); x.lineTo(R + Math.cos(a1) * R * 1.02, R + Math.sin(a1) * R * 1.02); x.closePath(); x.fill();
      x.fillStyle = `hsla(${tono + 10},70%,${L > 85 ? 70 : 97}%,.55)`;
      x.beginPath(); x.moveTo(R, R); x.lineTo(R + Math.cos(a0) * R * 0.62, R + Math.sin(a0) * R * 0.62); x.lineTo(R + Math.cos(am) * R * 0.52, R + Math.sin(am) * R * 0.52); x.closePath(); x.fill();
    }
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = S * 0.004;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(R + Math.cos(a) * R * 0.6, R + Math.sin(a) * R * 0.6); x.lineTo(R + Math.cos(a) * R, R + Math.sin(a) * R); x.stroke(); }
    // fuego: chispas de color en algunas facetas
    [[0.75, 0.2, 'rgba(255,120,200,.35)'], [0.8, 2.3, 'rgba(120,255,220,.3)'], [0.7, 4.1, 'rgba(255,230,120,.35)'], [0.85, 5.2, 'rgba(140,160,255,.35)']].forEach(([r, a, c]) => {
      const g = x.createRadialGradient(R + Math.cos(a) * R * r, R + Math.sin(a) * R * r, 0, R + Math.cos(a) * R * r, R + Math.sin(a) * R * r, R * 0.22); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); });
    _logoEn18(x, S, 0.6, [70, 112, 150], [250, 254, 255], 0.8);
    // brillo de la tabla y destellos
    const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,110,160,.25)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    [[0.3, 0.28, 0.11], [0.74, 0.36, 0.07], [0.62, 0.78, 0.09], [0.22, 0.7, 0.05], [0.5, 0.13, 0.05]].forEach(([u, v, r]) => _estrella18(x, u * S, v * S, r * S, '#fff', 'rgba(200,235,255,.7)'));
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = S * 0.01; _contornoCamino18(x, 'diamante', R, 0.985); x.stroke();
    return cv;
  },
  chicle(S) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = S / 2;
    const g = x.createRadialGradient(R * 0.8, R * 0.75, R * 0.1, R, R, R * 1.05); g.addColorStop(0, '#ffc4de'); g.addColorStop(0.6, '#ff8fc0'); g.addColorStop(1, '#e85c9c');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { const a = _hr(i * 1.7) * Math.PI * 2, r = Math.sqrt(_hr(i * 2.9)) * R, s = (0.4 + _hr(i * 5.3)) * S * 0.006; x.fillStyle = i % 3 ? 'rgba(255,230,240,.35)' : 'rgba(200,40,110,.18)'; x.beginPath(); x.arc(R + Math.cos(a) * r, R + Math.sin(a) * r, s, 0, Math.PI * 2); x.fill(); }
    _logoEn18(x, S, 0.76, [150, 28, 84], [255, 214, 232], 0.85);
    // la goma: brillo húmedo arriba a la izquierda y una pompa en el borde
    x.save(); x.filter = `blur(${Math.round(S * 0.02)}px)`; x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(R * 0.62, R * 0.5, R * 0.32, R * 0.13, -0.6, 0, Math.PI * 2); x.fill(); x.restore();
    const bx = R * 1.52, by = R * 1.5, br = R * 0.17;
    const gb = x.createRadialGradient(bx - br * 0.3, by - br * 0.35, br * 0.1, bx, by, br); gb.addColorStop(0, 'rgba(255,255,255,.75)'); gb.addColorStop(0.5, 'rgba(255,190,220,.35)'); gb.addColorStop(1, 'rgba(255,120,180,.55)');
    x.fillStyle = gb; x.beginPath(); x.arc(bx, by, br, 0, Math.PI * 2); x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = S * 0.005; x.stroke();
    const lab = x.createRadialGradient(R, R, R * 0.78, R, R, R); lab.addColorStop(0, 'rgba(0,0,0,0)'); lab.addColorStop(1, 'rgba(150,20,80,.3)'); x.fillStyle = lab; _contornoCamino18(x, 'chicle', R); x.fill();
    return cv;
  },
  carbon(S, brasas) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = S / 2;
    x.fillStyle = brasas ? '#000' : '#1b1917'; x.fillRect(0, 0, S, S);
    if (!brasas) {
      // carbón basto: facetas de luz distinta, polvo y vetas
      for (let i = 0; i < 70; i++) { const cx = _hr(i * 3.1) * S, cy = _hr(i * 4.7) * S, r = (0.05 + _hr(i * 6.1) * 0.12) * S, l = 14 + _hr(i * 8.3) * 22;
        x.fillStyle = `rgb(${l},${l - 2},${l - 4})`; x.beginPath(); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 + _hr(i + j) * 0.9; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); }
      for (let i = 0; i < 900; i++) { const v = 40 + _hr(i * 1.3) * 70; x.fillStyle = `rgba(${v},${v},${v},${0.15 + _hr(i * 2.2) * 0.3})`; x.fillRect(_hr(i * 7.7) * S, _hr(i * 9.9) * S, 1.5, 1.5); }
      _logoEn18(x, S, 0.74, [12, 11, 10], [118, 112, 106], 0.95);
    }
    // grietas con brasas (en el mapa de brillo, solo las grietas)
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    for (let k = 0; k < 8; k++) {   // grietas sobre todo por el borde, rodeando el retrato
      const a0 = k / 8 * Math.PI * 2 + _hr(k * 2.7) * 0.6, r0 = R * (0.7 + _hr(k * 3.3) * 0.22);
      let px = R + Math.cos(a0) * r0, py = R + Math.sin(a0) * r0;
      const pts = [[px, py]]; let a = a0 + Math.PI / 2 * (k % 2 ? 1 : -1);
      for (let j = 0; j < 6; j++) { a += (_hr(k * 11 + j) - 0.5) * 1.3; const nx = px + Math.cos(a) * S * 0.034, ny = py + Math.sin(a) * S * 0.034; if (Math.hypot(nx - R, ny - R) < R * 0.6) a += Math.PI / 2; px = nx; py = ny; pts.push([px, py]); }
      for (const [w, c, b] of [[S * 0.022, 'rgba(255,70,10,.35)', S * 0.03], [S * 0.009, '#ff6a18', S * 0.012], [S * 0.0035, '#ffd27a', 0]]) {
        x.strokeStyle = c; x.lineWidth = w; x.shadowColor = b ? '#ff4a00' : 'transparent'; x.shadowBlur = b;
        x.beginPath(); pts.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.stroke();
      }
    }
    x.restore();
    if (!brasas) { const lab = x.createRadialGradient(R, R, R * 0.75, R, R, R); lab.addColorStop(0, 'rgba(0,0,0,0)'); lab.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = lab; _contornoCamino18(x, 'carbon', R); x.fill(); }
    return cv;
  },
};
fichaCanvas = (o => function (k, S = 512) {
  if (CARA18[k]) { if (!_img10(FERLANER_IMG_SRC)) return null; return CARA18[k](S); }
  const cv = o.apply(this, arguments);
  if (cv && k === 'doblon') _dorar18(cv);
  return cv;
})(fichaCanvas);
window.fichaCanvas = fichaCanvas;
// el doblón: oro más vivo y con destellos pintados en la cara
function _dorar18(cv) {
  const S = cv.width, R = S / 2, x = cv.getContext('2d');
  x.save(); x.globalCompositeOperation = 'overlay'; const g = x.createRadialGradient(R * 0.75, R * 0.7, 0, R, R, R); g.addColorStop(0, 'rgba(255,236,150,.85)'); g.addColorStop(1, 'rgba(255,186,40,.55)'); x.fillStyle = g; x.fillRect(0, 0, S, S); x.restore();
  x.save(); x.globalCompositeOperation = 'screen'; const h = x.createLinearGradient(0, 0, S, S); h.addColorStop(0, 'rgba(255,250,210,.4)'); h.addColorStop(0.35, 'rgba(255,230,140,.05)'); h.addColorStop(0.5, 'rgba(255,255,230,.3)'); h.addColorStop(0.62, 'rgba(255,220,120,0)'); x.fillStyle = h; x.fillRect(0, 0, S, S); x.restore();
  [[0.28, 0.26, 0.1], [0.72, 0.3, 0.07], [0.66, 0.74, 0.085], [0.3, 0.72, 0.05]].forEach(([u, v, r]) => _estrella18(x, u * S, v * S, r * S, '#fffbe6', 'rgba(255,220,120,.75)'));
}
const _BRASAS18 = {};
function brasas18() { if (!_BRASAS18.tx) { const cv = CARA18.carbon(256, true); _BRASAS18.tx = prepTex(new THREE.CanvasTexture(cv)); } return _BRASAS18.tx; }

// ── Materiales: cuánto brilla cada acuñación ──
// emis: luz propia de la cara · late: cuánto sube y baja · canto: brillo del canto · env: reflejos del entorno · destellos: chispas sobre la mesa
const BRILLO18 = {
  doblon: { emis: 0.42, late: 0.2, canto: 0xffa526, cantoI: 0.32, env: 1.9, rugos: 0.12, metal: 0.8, destellos: 'oro' },
  diamante: { emis: 0.36, late: 0.14, canto: 0xbfe6ff, cantoI: 0.28, env: 2.2, rugos: 0.04, metal: 0.55, destellos: 'hielo' },
  chicle: { emis: 0.16, late: 0, env: 0.7, rugos: 0.38, metal: 0 },
  carbon: { emis: 1.1, late: 0.45, brasas: true, env: 0.25, rugos: 0.95, metal: 0.04 },
};
const BASE18 = { emis: 0.12, env: 1.1 };
function estiloFicha18(k, f, e) {   // f: cara · e: canto
  const B = BRILLO18[k];
  f.emissiveIntensity = BASE18.emis; f.envMapIntensity = BASE18.env; if (e.emissive) { e.emissive.setRGB(0, 0, 0); e.emissiveIntensity = 1; } e.envMapIntensity = 1;
  f.userData.brillo18 = null; e.userData.brillo18c = null;
  if (!B) return;
  f.emissiveIntensity = B.emis; f.envMapIntensity = B.env; f.roughness = B.rugos; f.metalness = B.metal;
  e.envMapIntensity = B.env; e.roughness = Math.min(1, B.rugos + 0.03);
  if (B.canto) { e.emissive.copy(lin(B.canto)); e.emissiveIntensity = B.cantoI; }
  if (B.brasas) f.emissiveMap = brasas18();
  f.userData.brillo18 = B; e.userData.brillo18c = B;
  f.needsUpdate = e.needsUpdate = true;
  BRILLAN18.add(f); BRILLAN18.add(e); _anima18();
}
aplicarFicha = (o => function () {
  const r = o.apply(this, arguments);
  try { const { mats } = ferCoinParts(), k = fichaActual(); if (_FICHA_TX11[k] || k === 'clasica') { estiloFicha18(k, mats[1], mats[0]); shadowsDirty = true; } } catch (e) { console.error(e); }
  return r;
})(aplicarFicha);
window.aplicarFicha = aplicarFicha;
// la vitrina de premios (fichas de muestra girando) también
if (typeof _matsFicha13 === 'function') {
  _matsFicha13 = (o => function (k) {
    const m = o.apply(this, arguments);
    try { estiloFicha18(k, m[1], m[0]); m.forEach(x => x.addEventListener('dispose', () => BRILLAN18.delete(x))); } catch (e) { }
    return m;
  })(_matsFicha13);
}

// ── Animación: el brillo late y salen destellos sobre las fichas de la mesa ──
const BRILLAN18 = new Set();
let _raf18 = 0, _t18 = 0, _sem18 = 7;
const _rnd18 = () => { _sem18 = (_sem18 * 16807) % 2147483647; return _sem18 / 2147483647; };   // su propio azar (no toca el de la partida)
const DESTELLO18 = { sprites: [], tx: {}, prox: 0 };
function _txDestello18(tipo) {
  if (DESTELLO18.tx[tipo]) return DESTELLO18.tx[tipo];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  _estrella18(x, 64, 64, 62, tipo === 'hielo' ? '#f4fbff' : '#fffbe8', tipo === 'hielo' ? 'rgba(170,220,255,.8)' : 'rgba(255,200,90,.8)');
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return (DESTELLO18.tx[tipo] = t);
}
function _anima18() { if (!_raf18) { _t18 = performance.now(); _raf18 = requestAnimationFrame(_paso18); } }
function _paso18(now) {
  const real = Math.min(0.5, (now - _t18) / 1000), dt = Math.min(0.1, real); _t18 = now;
  let vivos = 0;
  BRILLAN18.forEach(m => {
    const B = m.userData.brillo18 || m.userData.brillo18c; if (!B) { BRILLAN18.delete(m); return; }
    vivos++;
    const ola = 0.5 + 0.5 * Math.sin(now / 1000 * (B.brasas ? 1.7 : 2.6)) * (B.brasas ? 0.7 + 0.3 * Math.sin(now / 1000 * 5.3) : 1);
    if (m.userData.brillo18) m.emissiveIntensity = B.emis + B.late * (ola - 0.5) * 2;
    else if (B.canto) m.emissiveIntensity = B.cantoI * (0.75 + 0.5 * ola);
  });
  try { _destellos18(real, now); } catch (e) { }
  if (vivos || DESTELLO18.sprites.some(s => s.visible)) _raf18 = requestAnimationFrame(_paso18); else _raf18 = 0;
}
function _destellos18(dt, now) {
  const k = fichaActual(), B = BRILLO18[k], hay = B && B.destellos && COINS.count > 0 && G && G.players && !(SETTINGS.quality === 'ahorro');
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3();
  DESTELLO18.sprites.forEach(s => { if (!s.visible) return; const U = s.userData; U.t += dt; const u = U.t / U.dur; if (u >= 1 || U.i >= COINS.count) { s.visible = false; return; }
    COINS.getMatrixAt(U.i, m4); p.setFromMatrixPosition(m4); s.position.copy(p).add(U.off);   // sigue a su ficha si se mueve
    const e = Math.sin(u * Math.PI); s.scale.setScalar(U.tam * e); s.material.rotation = U.rot + u * 0.8; s.material.opacity = e; });
  if (!hay || now < DESTELLO18.prox) return;
  DESTELLO18.prox = now + 140 + _rnd18() * 260;
  let s = DESTELLO18.sprites.find(x => !x.visible);
  if (!s) { if (DESTELLO18.sprites.length >= 8) return; s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 5; scene.add(s); DESTELLO18.sprites.push(s); }
  s.material.map = _txDestello18(B.destellos); s.material.needsUpdate = true;
  // la ficha de arriba de un montón al azar: destello en la cara o en el canto que mira a la cámara
  const tops = new Map();
  for (let i = 0; i < COINS.count; i++) { COINS.getMatrixAt(i, m4); p.setFromMatrixPosition(m4); const key = Math.round(p.x * 8) + ':' + Math.round(p.z * 8), t = tops.get(key); if (!t || p.y > t.y) tops.set(key, { x: p.x, y: p.y, z: p.z, i }); }
  const L = [...tops.values()]; if (!L.length) return;
  const c = L[Math.floor(_rnd18() * L.length)], off = new THREE.Vector3();
  if (_rnd18() < 0.55) { const a = _rnd18() * Math.PI * 2, r = Math.sqrt(_rnd18()) * COIN_R * 0.75; off.set(Math.cos(a) * r, COIN_H * 0.55, Math.sin(a) * r); }
  else { const a = Math.atan2(camera.position.x - c.x, camera.position.z - c.z) + (_rnd18() - 0.5) * 1.4; off.set(Math.sin(a) * COIN_R, (_rnd18() - 0.5) * COIN_H * 0.6, Math.cos(a) * COIN_R); }
  s.position.set(c.x, c.y, c.z).add(off);
  s.userData = { t: 0, dur: 0.5 + _rnd18() * 0.45, tam: COIN_R * (0.9 + _rnd18() * 0.9), rot: _rnd18() * 6, i: c.i, off };
  s.scale.setScalar(0.0001); s.visible = true;
}
setTimeout(() => { try { aplicarFicha(); } catch (e) { } }, 650);
