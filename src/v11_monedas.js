// ══════════════ v11 · FICHAS, MONEDAS Y FUNDAS ══════════════
// 1) Las fichas Ferlaner usan solo el círculo del logo (sin el cuadrado azul de fondo), encajado en la moneda.
// 2) Cada acuñación tiene su propia forma 3D: canto biselado y, en las antiguas, contorno irregular de moneda sellada.
//    Además llevan relieve (mapa de relieve sacado de la propia imagen).
// 3) Las monedas de cara o cruz: retrato en relieve dorado sobre esmalte rojo, anillo de esmalte azul con letras de oro.
// 4) Cada funda tiene dos colores: uno para las cartas normales (azul) y otro para las de Personaje (rojo).

// ── El logo Ferlaner recortado a su círculo (el anillo dorado exterior acaba a 190 px de 256) ──
const FER_LOGO_R = 0.745;
function _logoCirculo(S) {
  const im = _img10(FERLANER_IMG_SRC); if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), W = im.naturalWidth, r = W / 2 * FER_LOGO_R;
  x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); x.clip(); x.drawImage(im, W / 2 - r, W / 2 - r, r * 2, r * 2, 0, 0, S, S);
  return cv;
}
// ── Contornos: perfectos o irregulares (mismo contorno en la forma 3D y en el dibujo de la cara) ──
const FORMA_FICHA = {
  clasica: { irr: 0, bisel: 0 },
  plata: { irr: 0, bisel: 0.006, grosor: 0.048 },
  antigua: { irr: 0.06, bisel: 0.008, grosor: 0.046, semilla: 3 },
  peseta: { irr: 0.03, bisel: 0.006, grosor: 0.047, semilla: 7 },
  precolombina: { irr: 0.075, bisel: 0.012, grosor: 0.049, semilla: 11 },
  doblon: { irr: 0.11, bisel: 0.011, grosor: 0.049, semilla: 17 },
};
function _contorno(k) {
  const F = FORMA_FICHA[k] || FORMA_FICHA.clasica, s = F.semilla || 1, fa = [_hr(s) * 6.28, _hr(s * 2.3) * 6.28, _hr(s * 5.1) * 6.28, _hr(s * 7.7) * 6.28];
  return a => 1 - F.irr * (0.5 + 0.5 * (0.45 * Math.sin(3 * a + fa[0]) + 0.3 * Math.sin(5 * a + fa[1]) + 0.15 * Math.sin(9 * a + fa[2]) + 0.1 * Math.sin(14 * a + fa[3])));
}
const _GEO_FICHA = {};
function geoFicha(k) {
  const F = FORMA_FICHA[k] || FORMA_FICHA.clasica;
  if (!F.bisel) return _BASE11.geo;
  if (_GEO_FICHA[k]) return _GEO_FICHA[k];
  const R = COIN_R - F.bisel, rf = _contorno(k), forma = new THREE.Shape(), n = 72;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = R * rf(a); i ? forma.lineTo(Math.cos(a) * r, Math.sin(a) * r) : forma.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const RR = COIN_R;
  const uv = {
    generateTopUV(g, v, a, b, c) { return [a, b, c].map(i => new THREE.Vector2(v[i * 3] / (2 * RR) + 0.5, v[i * 3 + 1] / (2 * RR) + 0.5)); },
    generateSideWallUV(g, v, a, b, c, d) { return [a, b, c, d].map((i, j) => new THREE.Vector2(Math.atan2(v[i * 3 + 1], v[i * 3]) / (Math.PI * 2) + 0.5, j < 2 ? 0 : 1)); },
  };
  const prof = Math.max(0.004, F.grosor - 2 * F.bisel);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: true, bevelThickness: F.bisel, bevelSize: F.bisel, bevelSegments: 4, curveSegments: 1, UVGenerator: uv });
  geo.rotateX(-Math.PI / 2); geo.translate(0, -prof / 2, 0);
  geo.groups.forEach(gr => { gr.materialIndex = gr.materialIndex === 0 ? 1 : 0; });   // tapas → cara (1), canto y bisel → canto (0)
  geo.computeVertexNormals(); _suavizarCanto(geo); geo.userData.shared = true;
  return (_GEO_FICHA[k] = geo);
}
// ExtrudeGeometry sale con normales planas: se promedian en el canto y el bisel para que el metal brille redondeado
function _suavizarCanto(geo) {
  const P = geo.attributes.position, N = geo.attributes.normal, acc = new Map(), key = i => `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`;
  const lados = geo.groups.filter(g => g.materialIndex === 0);
  lados.forEach(g => { for (let i = g.start; i < g.start + g.count; i++) { const k = key(i), v = acc.get(k) || [0, 0, 0]; v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); acc.set(k, v); } });
  lados.forEach(g => { for (let i = g.start; i < g.start + g.count; i++) { const v = acc.get(key(i)), l = Math.hypot(v[0], v[1], v[2]) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } });
  N.needsUpdate = true;
}
// ── La cara de cada acuñación, sobre el logo circular ──
fichaCanvas = function (k, S = 512) {
  const logo = _logoCirculo(S); if (!logo) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), R = S / 2, rf = _contorno(k);
  const tonos = { plata: [[46, 50, 58], [240, 244, 250]], antigua: [[52, 30, 12], [200, 146, 86]], peseta: [[104, 78, 20], [250, 232, 150]], precolombina: [[90, 38, 6], [255, 206, 96]], doblon: [[120, 72, 8], [255, 230, 128]] }[k];
  const metal = tonos ? `rgb(${tonos[1].map((v, i) => Math.round(v * 0.82 + tonos[0][i] * 0.18)).join(',')})` : '#d9a845';
  // fondo de metal hasta el contorno
  x.fillStyle = metal; x.fillRect(0, 0, S, S);
  const dentro = { clasica: 0.985, plata: 0.94, antigua: 0.93, peseta: 0.72, precolombina: 0.7, doblon: 0.74 }[k] || 0.95;
  const lc = document.createElement('canvas'); lc.width = lc.height = S; const y = lc.getContext('2d'); y.drawImage(logo, 0, 0);
  if (tonos) {   // el logo pasa a un solo metal (se conserva el dibujo)
    const d = y.getImageData(0, 0, S, S), p = d.data;
    for (let i = 0; i < p.length; i += 4) { let l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; l = Math.pow(l, 0.85); if (k === 'antigua') l *= 0.82 + Math.random() * 0.22; for (let c = 0; c < 3; c++) p[i + c] = tonos[0][c] + (tonos[1][c] - tonos[0][c]) * l; }
    y.putImageData(d, 0, 0);
  }
  const lr = R * dentro, dx = 0, dy = 0, cx = R + dx, cy = R + dy;   // v12: el logo siempre centrado (concéntrico con la moneda)
  if (tonos) {   // el troquel hunde el campo: sombra bajo el logo
    x.fillStyle = 'rgba(40,20,0,.28)'; x.beginPath(); x.arc(cx + S * 0.006, cy + S * 0.009, lr * 1.01, 0, Math.PI * 2); x.fill();
  }
  x.save(); x.beginPath(); x.arc(cx, cy, lr, 0, Math.PI * 2); x.clip(); x.drawImage(lc, cx - lr, cy - lr, lr * 2, lr * 2); x.restore();
  // bisel interior del logo: sombra abajo a la derecha, luz arriba a la izquierda (sensación de relieve)
  x.lineWidth = S * 0.012; x.strokeStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(cx + 1.5, cy + 2, lr, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,250,225,.5)'; x.beginPath(); x.arc(cx - 1, cy - 1.5, lr, Math.PI * 0.95, Math.PI * 1.75); x.stroke();
  if (k === 'peseta') {
    _textoCirculo(x, '· CLUB DE CAMPO · UNA PESETA · 1966 ·', R, R, R * 0.83, Math.round(S * 0.062), '#7a5a10', ['rgba(80,55,5,.6)', 'rgba(255,250,210,.85)']);
    for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2, rr2 = R * 0.925 * rf(a); x.fillStyle = 'rgba(150,120,40,.9)'; x.beginPath(); x.arc(R + Math.cos(a) * rr2, R - Math.sin(a) * rr2, S * 0.0065, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,248,200,.8)'; x.beginPath(); x.arc(R + Math.cos(a) * rr2 - 0.8, R - Math.sin(a) * rr2 - 0.8, S * 0.003, 0, Math.PI * 2); x.fill(); }
  }
  if (k === 'precolombina') {
    x.fillStyle = 'rgba(120,52,10,.55)'; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.arc(R, R, R * 0.71, 0, Math.PI * 2, true); x.fill();
    x.fillStyle = '#ffd068';
    for (let i = 0; i < 20; i++) { x.save(); x.translate(R, R); x.rotate(i / 20 * Math.PI * 2); const u = R * 0.042, y0 = -R * 0.93;
      x.beginPath(); x.moveTo(-u * 2.5, y0 + u * 3.6); x.lineTo(-u * 2.5, y0 + u * 0.6); x.lineTo(u * 1.5, y0 + u * 0.6); x.lineTo(u * 1.5, y0 + u * 2.2); x.lineTo(-u * 0.5, y0 + u * 2.2); x.lineTo(-u * 0.5, y0 + u * 3.6); x.closePath();
      x.shadowColor = 'rgba(60,20,0,.7)'; x.shadowOffsetX = 1.5; x.shadowOffsetY = 2; x.fill(); x.shadowColor = 'transparent'; x.fillRect(u * 2.3, y0 + u * 0.6, u * 0.9, u * 3); x.restore(); }
  }
  if (k === 'doblon') {
    _textoCirculo(x, '· HISPANIARVM REX · VIII · CLVB DE CAMPO ·', R, R, R * 0.83, Math.round(S * 0.05), '#6a3e06', ['rgba(60,35,0,.5)', 'rgba(255,240,180,.75)']);
  }
  if (k === 'antigua') {
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(40,80,60,${Math.random() * 0.2})`; x.beginPath(); x.arc(Math.random() * S, Math.random() * S, 4 + Math.random() * 28, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = 'rgba(30,15,5,.45)'; for (let i = 0; i < 24; i++) { x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const a = Math.random() * S, b = Math.random() * S; x.moveTo(a, b); x.lineTo(a + (Math.random() - 0.5) * 60, b + (Math.random() - 0.5) * 60); x.stroke(); }
  }
  // labio del contorno: el borde de la moneda (sigue la misma forma que la pieza 3D) más oscuro hacia fuera
  const lab = x.createRadialGradient(R, R, R * 0.8, R, R, R); lab.addColorStop(0, 'rgba(0,0,0,0)'); lab.addColorStop(1, 'rgba(60,35,5,.35)');
  x.fillStyle = lab; x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, r = R * rf(a); i ? x.lineTo(R + Math.cos(a) * r, R - Math.sin(a) * r) : x.moveTo(R + Math.cos(a) * r, R - Math.sin(a) * r); } x.closePath(); x.fill();
  // brillo general
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  return cv;
};
window.fichaCanvas = fichaCanvas;
// relieve: un lienzo de alturas a partir del dibujo (más claro = más alto) suavizado
function _alturas(cv) {
  const S = cv.width, h = document.createElement('canvas'); h.width = h.height = S; const x = h.getContext('2d');
  x.filter = 'grayscale(1) blur(1.2px) contrast(1.15)'; x.drawImage(cv, 0, 0); x.filter = 'none'; return h;
}
const _FICHA_TX11 = {}, _FICHA_BUMP = {};
// lo original de la ficha clásica, guardado al cargar (antes de cambiar nada)
const _BASE11 = (() => { const { geo, mats } = ferCoinParts(); return { geo, edgeMap: mats[0].map, edgeBump: mats[0].bumpMap }; })();
aplicarFicha = function () {
  try {
    const { mats } = ferCoinParts(), k = fichaActual(), F = FICHAS[k], forma = FORMA_FICHA[k] || {};
    if (!_fichaBase) _fichaBase = { map: mats[1].map, color: mats[1].color.clone(), m: mats[1].metalness, r: mats[1].roughness, edge: mats[0].color.clone() };
    Object.assign(_fichaBase, _BASE11);
    if (!_FICHA_TX11[k]) { const cv = fichaCanvas(k); if (!cv) { setTimeout(aplicarFicha, 400); return; } _FICHA_TX11[k] = prepTex(new THREE.CanvasTexture(cv)); _FICHA_BUMP[k] = new THREE.CanvasTexture(_alturas(cv)); }
    const geo = forma.bisel ? geoFicha(k) : _fichaBase.geo;
    _ferGeo = geo; COINS.geometry = geo;
    mats[1].map = mats[1].emissiveMap = _FICHA_TX11[k]; mats[1].bumpMap = _FICHA_BUMP[k]; mats[1].bumpScale = k === 'clasica' ? 0.0012 : 0.0028;
    if (k === 'clasica') { mats[1].color.copy(_fichaBase.color); mats[1].metalness = _fichaBase.m; mats[1].roughness = _fichaBase.r; mats[0].color.copy(_fichaBase.edge); mats[0].map = _fichaBase.edgeMap; mats[0].bumpMap = _fichaBase.edgeBump; mats[0].metalness = 0.92; mats[0].roughness = 0.3; }
    else {
      mats[1].color.set(0xffffff); mats[1].metalness = Math.min(0.75, F.metal * 0.8); mats[1].roughness = F.rugos;
      mats[0].color.copy(lin(F.canto)); mats[0].metalness = F.metal; mats[0].roughness = F.rugos + 0.05;
      mats[0].map = null; mats[0].bumpMap = k === 'plata' ? _fichaBase.edgeBump : null;   // la plata conserva el estriado del canto; las antiguas, canto liso
    }
    mats[0].needsUpdate = mats[1].needsUpdate = true; shadowsDirty = true;
  } catch (e) { console.error(e); }
};
window.aplicarFicha = aplicarFicha;
for (const k in _FIPREV) delete _FIPREV[k];
fichaPreview = function (k) {
  if (_FIPREV[k]) return _FIPREV[k];
  const cv = fichaCanvas(k, 220); if (!cv) return '';
  const o = document.createElement('canvas'); o.width = o.height = 240; const x = o.getContext('2d'), rf = _contorno(k), F = FICHAS[k];
  const camino = (dx, dy, esc) => { x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, r = 110 * esc * rf(a); i ? x.lineTo(120 + dx + Math.cos(a) * r, 120 + dy - Math.sin(a) * r) : x.moveTo(120 + dx + Math.cos(a) * r, 120 + dy - Math.sin(a) * r); } x.closePath(); };
  x.fillStyle = 'rgba(0,0,0,.4)'; camino(3, 6, 1.04); x.fill();   // sombra
  const canto = '#' + (F.canto || 0xd9b45a).toString(16).padStart(6, '0'); x.fillStyle = canto; camino(0, 0, 1.035); x.fill();   // canto (concéntrico)
  x.save(); camino(0, 0, 1); x.clip(); x.drawImage(cv, 10, 10, 220, 220); x.restore();
  const g = x.createLinearGradient(20, 20, 220, 220); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); x.fillStyle = g; camino(0, 0, 1); x.fill();
  x.strokeStyle = 'rgba(255,250,220,.6)'; x.lineWidth = 2; camino(0, 0, 1); x.stroke();
  return (_FIPREV[k] = o.toDataURL('image/png'));
};
window.fichaPreview = fichaPreview;
// también la ficha que sale en el cartel de fichas Ferlaner (2D): moneda redonda, sin el cuadrado azul
const _FIDISCO = {};
function fichaDisco(k) { if (_FIDISCO[k]) return _FIDISCO[k]; const cv = fichaCanvas(k, 176); return cv ? (_FIDISCO[k] = cv.toDataURL('image/jpeg', 0.9)) : FERLANER_IMG_SRC; }
window.fichaDisco = fichaDisco;
showFerlanerShowcase = (o => function () { const r = o.apply(this, arguments); try { const u = fichaDisco(fichaActual()); document.querySelectorAll('#fer-showcase .fc-coin').forEach(c => { c.style.backgroundImage = `url('${u}')`; }); } catch (e) { } return r; })(showFerlanerShowcase);
window.showFerlanerShowcase = showFerlanerShowcase;
setTimeout(() => { try { aplicarFicha(); } catch (e) { } }, 500);

// ══ Monedas de cara o cruz: retrato en relieve de oro sobre esmalte rojo y anillo de esmalte azul ══
const ESMALTE = { azul: ['#2a4c92', '#0e1e48'], rojo: ['#c4262a', '#6a0c12'], oro: ['#fff1c0', '#e0b050', '#8a5a14'], texto: '#f6dc8e' };
function _caja(A, P, r) {   // desenfoque de caja separable (horizontal y luego vertical)
  const T = new Float32Array(P * P), O = new Float32Array(P * P);
  for (let y = 0; y < P; y++) { let s = 0, n = 0; for (let x = -r; x <= r; x++) if (x >= 0 && x < P) { s += A[y * P + x]; n++; }
    for (let x = 0; x < P; x++) { T[y * P + x] = s / n; const xa = x - r, xb = x + r + 1; if (xa >= 0) { s -= A[y * P + xa]; n--; } if (xb < P) { s += A[y * P + xb]; n++; } } }
  for (let x = 0; x < P; x++) { let s = 0, n = 0; for (let y = -r; y <= r; y++) if (y >= 0 && y < P) { s += T[y * P + x]; n++; }
    for (let y = 0; y < P; y++) { O[y * P + x] = s / n; const ya = y - r, yb = y + r + 1; if (ya >= 0) { s -= T[ya * P + x]; n--; } if (yb < P) { s += T[yb * P + x]; n++; } } }
  return O;
}
function _retrato(img, P) {
  const c = document.createElement('canvas'); c.width = c.height = P; const x = c.getContext('2d'); x.drawImage(img, 0, 0, P, P);
  const d = x.getImageData(0, 0, P, P), p = d.data, L = new Float32Array(P * P);
  for (let i = 0; i < P * P; i++) L[i] = (p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11) / 255;
  const ord = Float32Array.from(L).sort(), lo = ord[Math.floor(P * P * 0.03)], hi = ord[Math.floor(P * P * 0.97)];   // niveles automáticos: más contraste en la cara
  for (let i = 0; i < P * P; i++) L[i] = Math.min(1, Math.max(0, (L[i] - lo) / (hi - lo + 1e-6)));
  // contraste local (que ojos, cejas, nariz y boca destaquen) y alturas suavizadas para un relieve limpio
  const fondo = _caja(_caja(L, P, 7), P, 7), C = new Float32Array(P * P);
  for (let i = 0; i < P * P; i++) C[i] = Math.min(1, Math.max(0, L[i] + 0.75 * (L[i] - fondo[i])));
  L.set(C);
  const A = _caja(_caja(C, P, 1), P, 2);
  const stops = [[58, 8, 14], [146, 34, 30], [208, 150, 62], [255, 236, 170]], xs = [0, 0.3, 0.64, 1];
  const col = t => { let i = 0; while (i < 2 && t > xs[i + 1]) i++; const f = (t - xs[i]) / (xs[i + 1] - xs[i]); return [0, 1, 2].map(c => stops[i][c] + (stops[i + 1][c] - stops[i][c]) * f); };
  for (let yy = 1; yy < P - 1; yy++) for (let xx = 1; xx < P - 1; xx++) {
    const k = yy * P + xx, gx = (A[k + 1] - A[k - 1]) * 0.5, gy = (A[k + P] - A[k - P]) * 0.5;
    const sh = Math.max(0, Math.min(1, 0.5 - (gx * 0.7 + gy * 0.7) * 12));
    const t = Math.max(0, Math.min(1, 0.12 + 0.62 * L[k] + 0.5 * (sh - 0.5))), c3 = col(t), esp = Math.pow(Math.max(0, sh - 0.72) / 0.28, 2) * 0.12;
    p[k * 4] = Math.min(255, c3[0] + 255 * esp); p[k * 4 + 1] = Math.min(255, c3[1] + 240 * esp); p[k * 4 + 2] = Math.min(255, c3[2] + 200 * esp); p[k * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0); return c;
}
function _anilloEsmalte(x, R, txt) {
  // canto de oro con perlas
  const g = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.1, R, R, R); g.addColorStop(0, ESMALTE.oro[0]); g.addColorStop(0.55, ESMALTE.oro[1]); g.addColorStop(1, ESMALTE.oro[2]);
  x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 84; i++) { const a = i / 84 * Math.PI * 2; x.fillStyle = 'rgba(110,70,10,.6)'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.955 + 0.6, R + Math.sin(a) * R * 0.955 + 0.8, R * 0.019, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,246,205,.95)'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.955 - 0.3, R + Math.sin(a) * R * 0.955 - 0.4, R * 0.013, 0, Math.PI * 2); x.fill(); }
  // anillo de esmalte azul (con su brillo vidriado)
  const az = x.createRadialGradient(R * 0.8, R * 0.7, R * 0.3, R, R, R * 0.9); az.addColorStop(0, ESMALTE.azul[0]); az.addColorStop(1, ESMALTE.azul[1]);
  x.fillStyle = az; x.beginPath(); x.arc(R, R, R * 0.885, 0, Math.PI * 2); x.arc(R, R, R * 0.69, 0, Math.PI * 2, true); x.fill();
  const vid = x.createLinearGradient(0, 0, 0, R * 2); vid.addColorStop(0, 'rgba(255,255,255,.22)'); vid.addColorStop(0.35, 'rgba(255,255,255,0)'); x.fillStyle = vid; x.beginPath(); x.arc(R, R, R * 0.885, 0, Math.PI * 2); x.arc(R, R, R * 0.69, 0, Math.PI * 2, true); x.fill();
  // filetes de oro en relieve
  const filete = (r, w) => { x.lineWidth = w; x.strokeStyle = '#8a5a14'; x.beginPath(); x.arc(R + 0.8, R + 1.2, r, 0, Math.PI * 2); x.stroke(); x.strokeStyle = '#f6d98a'; x.beginPath(); x.arc(R, R, r, 0, Math.PI * 2); x.stroke(); };
  filete(R * 0.89, R * 0.03); filete(R * 0.685, R * 0.035);
  _textoCirculo(x, txt, R, R, R * 0.79, Math.round(R * 0.13), ESMALTE.texto, ['rgba(20,10,0,.75)', 'rgba(255,250,220,.55)']);
  x.fillStyle = ESMALTE.rojo[0]; _estrella(x, R, R + R * 0.79, R * 0.06); x.fill(); x.strokeStyle = '#f6d98a'; x.lineWidth = 1.2; x.stroke();
}
for (const k in _MON) delete _MON[k];
monedaCara = function (id) {
  if (_MON[id]) return _MON[id];
  const x0 = PREMIO[id]; if (!x0 || id === 'mo_clasica') return '';
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  if (!x0.per) {   // la Ferlaner: el logo a color con relieve suave dentro del canto de oro
    const logo = _logoCirculo(Math.round(R * 1.8)); if (!logo) return '';
    _anilloEsmalte(x, R, '· FERLANER · MÜNCHEN · CLUB DE CAMPO ·'); const P = Math.round(R * 1.38);
    x.save(); x.beginPath(); x.arc(R, R, R * 0.68, 0, Math.PI * 2); x.clip(); x.drawImage(logo, R - P / 2, R - P / 2, P, P); x.restore();
  } else {
    const img = _AVIMG[x0.per.name]; if (!img || !img.complete || !img.naturalWidth) return '';
    _anilloEsmalte(x, R, `· CLUB DE CAMPO · ${x0.per.name.toUpperCase()} · MMXXVI ·`);
    const P = Math.round(R * 1.37), ret = _retrato(img, P);
    x.save(); x.beginPath(); x.arc(R, R, R * 0.682, 0, Math.PI * 2); x.clip();
    const rj = x.createRadialGradient(R, R, R * 0.3, R, R, R * 0.7); rj.addColorStop(0, ESMALTE.rojo[0]); rj.addColorStop(1, ESMALTE.rojo[1]); x.fillStyle = rj; x.fillRect(0, 0, S, S);
    x.drawImage(ret, R - P / 2, R - P / 2);
    // el retrato se funde con el esmalte rojo hacia el borde, como un medallón
    const v = x.createRadialGradient(R, R, R * 0.46, R, R, R * 0.69); v.addColorStop(0, 'rgba(110,12,18,0)'); v.addColorStop(1, 'rgba(110,12,18,.78)'); x.fillStyle = v; x.fillRect(0, 0, S, S);
    x.restore();
  }
  // sombra interior: el campo queda por debajo del anillo (relieve)
  const sh = x.createRadialGradient(R - 4, R - 6, R * 0.5, R, R, R * 0.69); sh.addColorStop(0.85, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.4)');
  x.fillStyle = sh; x.beginPath(); x.arc(R, R, R * 0.682, 0, Math.PI * 2); x.fill();
  const br = x.createLinearGradient(0, 0, S, S); br.addColorStop(0.15, 'rgba(255,255,255,.18)'); br.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = br; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  return (_MON[id] = cv.toDataURL('image/png'));
};
window.monedaCara = monedaCara;
_MON_CRUZ = '';
monedaCruz = function () {
  if (_MON_CRUZ) return _MON_CRUZ;
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  _anilloEsmalte(x, R, '· CARA O CRUZ · CLUB DE CAMPO ·');
  const rj = x.createRadialGradient(R * 0.85, R * 0.8, R * 0.1, R, R, R * 0.7); rj.addColorStop(0, ESMALTE.rojo[0]); rj.addColorStop(1, ESMALTE.rojo[1]);
  x.fillStyle = rj; x.beginPath(); x.arc(R, R, R * 0.682, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#e0b050'; x.lineWidth = R * 0.035;
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + s * (0.35 + i * 0.3); x.beginPath(); x.ellipse(R + Math.cos(a) * R * 0.52, R + Math.sin(a) * R * 0.52, R * 0.09, R * 0.035, a + s * 1.3, 0, Math.PI * 2); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.round(S * 0.16)}px 'CdC Fat', Georgia, serif`;
  x.fillStyle = 'rgba(40,0,0,.7)'; x.fillText('CRUZ', R + 2, R + 3); x.fillStyle = '#fff1c0'; x.fillText('CRUZ', R - 1.2, R - 1.2); x.fillStyle = '#d9a845'; x.fillText('CRUZ', R, R);
  x.fillStyle = '#f0c860'; _estrella(x, R, R - R * 0.34, R * 0.09); x.fill(); _estrella(x, R, R + R * 0.34, R * 0.09); x.fill();
  const br = x.createLinearGradient(0, 0, S, S); br.addColorStop(0.15, 'rgba(255,255,255,.18)'); br.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = br; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  return (_MON_CRUZ = cv.toDataURL('image/png'));
};
window.monedaCruz = monedaCruz;

// ══ Fundas a dos colores: azul para las cartas normales y roja para las de Personaje (como el dorso Ferlaner) ══
const FUNDA_VAR = {
  club: { azul: { fondo: ['#24488a', '#0a1838'], campo: '#1f3f7a' }, rojo: { fondo: ['#7a1f2b', '#3e0c14'], campo: '#7a1f2b' } },
  terraza: { azul: { fondo: ['#1d2b55', '#080c22'] }, rojo: { fondo: ['#5e1a2c', '#1e0610'] } },
  bavara: { azul: { fondo: ['#f2f6fc', '#c6d6ee'], rombo: 'rgba(42,90,170,.88)', letra: '#10213f' }, rojo: { fondo: ['#fcf3f0', '#eecdc8'], rombo: 'rgba(176,36,34,.88)', letra: '#3a0c0a' } },
  playa: { azul: { fondo: ['#6a8ad0', '#141a46'], sol: 'rgba(220,235,255,.9)' }, rojo: { fondo: ['#f2a25a', '#5a2a5a'], sol: 'rgba(255,236,170,.95)' } },
  cuero: { azul: { fondo: ['#2c4270', '#0c1428'] }, rojo: { fondo: ['#702222', '#2e0808'] } },
  holo: { azul: { fondo: ['#dfeaf8', '#4f6e9e'], holo: ['rgba(120,180,255,.32)', 'rgba(210,235,255,.3)', 'rgba(150,140,255,.3)', 'rgba(130,240,230,.28)', 'rgba(200,225,255,.32)'], letra: '#0e1e3a' },
          rojo: { fondo: ['#f6d77a', '#8a2a12'], holo: ['rgba(255,110,110,.32)', 'rgba(255,200,120,.3)', 'rgba(255,250,140,.3)', 'rgba(255,130,190,.28)', 'rgba(255,150,90,.32)'], letra: '#2a0c04' } },
};
Object.keys(FUNDAS).forEach(k => { if (FUNDAS[k].logoURL && !FUNDA_VAR[k]) FUNDA_VAR[k] = { azul: { fondo: ['#23558A', '#0e2440'] }, rojo: { fondo: ['#B0302A', '#4a0e0a'] } }; });
function _escudo11(x, cx, cy, r, campo) {
  x.save(); x.translate(cx, cy);
  const forma = (k) => { x.beginPath(); x.moveTo(-r * 0.8 * k, -r * 0.9 * k); x.lineTo(r * 0.8 * k, -r * 0.9 * k); x.lineTo(r * 0.8 * k, r * 0.1 * k); x.quadraticCurveTo(r * 0.75 * k, r * 0.75 * k, 0, r * 1.05 * k); x.quadraticCurveTo(-r * 0.75 * k, r * 0.75 * k, -r * 0.8 * k, r * 0.1 * k); x.closePath(); };
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = r * 0.12; x.shadowOffsetY = r * 0.06;
  const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#d6a84a'); g.addColorStop(1, '#7a5214'); x.fillStyle = g; forma(1); x.fill(); x.shadowColor = 'transparent';
  x.strokeStyle = '#5a3a0c'; x.lineWidth = r * 0.05; x.stroke();
  const c = x.createLinearGradient(0, -r, 0, r); c.addColorStop(0, campo); c.addColorStop(1, '#000'); x.fillStyle = campo; forma(0.83); x.fill(); x.globalAlpha = 0.35; x.fillStyle = c; x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#f0d48a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${Math.round(r * 0.62)}px 'CdC Fat', Georgia, serif`; x.fillText('C', -r * 0.26, -r * 0.18); x.fillText('C', r * 0.3, r * 0.22);
  x.font = `italic ${Math.round(r * 0.26)}px Georgia, serif`; x.fillText('de', r * 0.02, -r * 0.02);
  _estrella(x, 0, -r * 1.12, r * 0.16); x.fill();
  x.restore();
}
fundaCanvas = function (k, W = 512, H = 716, variante = 'azul') {
  const f = FUNDAS[k] || FUNDAS.club, V = (FUNDA_VAR[k] || FUNDA_VAR.club)[variante === 'rojo' ? 'rojo' : 'azul'];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), R = W * 0.06, roja = variante === 'rojo';
  x.fillStyle = '#d8d4cc'; rr(x, 0, 0, W, H, R); x.fill();
  x.save(); rr(x, W * 0.035, H * 0.03, W * 0.93, H * 0.94, R * 0.7); x.clip();
  const g = x.createRadialGradient(W * 0.5, H * 0.42, W * 0.08, W * 0.5, H * 0.5, H * 0.65); g.addColorStop(0, V.fondo[0]); g.addColorStop(1, V.fondo[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const P = f.patron, e = W / 512;
  if (P === 'rombos') { x.fillStyle = V.rombo; const s = W / 8; for (let i = -1; i < 10; i++) for (let j = -1; j < 14; j++) if ((i + j) % 2 === 0) { const cx = i * s, cy = j * s * 0.9; x.beginPath(); x.moveTo(cx, cy - s * 0.45); x.lineTo(cx + s / 2, cy); x.lineTo(cx, cy + s * 0.45); x.lineTo(cx - s / 2, cy); x.fill(); } }
  else if (P === 'bombillas') { for (let r = 0; r < 6; r++) { const y0 = H * (0.1 + r * 0.17); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2 * e; x.beginPath(); for (let i = 0; i <= 20; i++) { const xx = i / 20 * W, yy = y0 + Math.sin(i / 20 * Math.PI) * 26 * e; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
      for (let i = 1; i < 20; i += 2) { const xx = i / 20 * W, yy = y0 + Math.sin(i / 20 * Math.PI) * 26 * e + 8 * e; const gg = x.createRadialGradient(xx, yy, 1, xx, yy, 14 * e); gg.addColorStop(0, roja ? 'rgba(255,214,150,1)' : 'rgba(255,236,170,1)'); gg.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = gg; x.beginPath(); x.arc(xx, yy, 14 * e, 0, Math.PI * 2); x.fill(); } } }
  else if (P === 'rayas') { const sg = x.createRadialGradient(W / 2, H * 0.5, 4, W / 2, H * 0.5, W * 0.42); sg.addColorStop(0, V.sol); sg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H);
    x.fillStyle = roja ? 'rgba(60,20,40,.35)' : 'rgba(10,14,40,.4)'; x.fillRect(0, H * 0.62, W, H * 0.4); for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,255,255,${0.06 + (i % 2) * 0.06})`; x.fillRect(W * (0.12 + (i % 3) * 0.05), H * 0.64 + i * 22 * e, W * (0.6 - (i % 3) * 0.1), 5 * e); } }
  else if (P === 'damasco') { x.strokeStyle = 'rgba(240,212,138,.2)'; x.lineWidth = 2 * e; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const cx = (i + (j % 2) * 0.5) * W / 5, cy = j * H / 7; x.beginPath(); x.ellipse(cx, cy, 26 * e, 40 * e, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx, cy - 40 * e); x.lineTo(cx, cy + 40 * e); x.stroke(); } }
  else if (P === 'cuero') { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9000 * e * e; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,220,180'},${rnd() * 0.06})`; x.fillRect(rnd() * W, rnd() * H, (2 + rnd() * 3) * e, (1 + rnd() * 2) * e); }
    x.strokeStyle = 'rgba(240,200,120,.55)'; x.setLineDash([7 * e, 6 * e]); x.lineWidth = 2 * e; rr(x, W * 0.07, H * 0.055, W * 0.86, H * 0.89, R * 0.5); x.stroke(); x.setLineDash([]); }
  else if (P === 'holo') { const h = x.createLinearGradient(0, 0, W, H); V.holo.forEach((c, i, a) => h.addColorStop(i / (a.length - 1), c)); x.fillStyle = h; x.fillRect(0, 0, W, H);
    let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; x.lineWidth = (1 + rnd() * 3) * e; x.beginPath(); x.moveTo(rnd() * W, 0); x.lineTo(rnd() * W, H); x.stroke(); } }
  // marco interior
  x.strokeStyle = 'rgba(240,212,138,.8)'; x.lineWidth = W * 0.012; rr(x, W * 0.09, H * 0.07, W * 0.82, H * 0.86, R * 0.45); x.stroke();
  x.strokeStyle = 'rgba(240,212,138,.38)'; x.lineWidth = W * 0.004; rr(x, W * 0.115, H * 0.088, W * 0.77, H * 0.824, R * 0.35); x.stroke();
  // logo
  const cx = W / 2, cy = H * 0.47, lr = W * 0.27;
  const medallon = () => { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.arc(cx + 5 * e, cy + 7 * e, lr * 1.06, 0, Math.PI * 2); x.fill(); };
  if (f.logo === 'escudo') _escudo11(x, cx, cy, lr * 0.95, V.campo || (roja ? '#7a1f2b' : '#1f3f7a'));
  else if (f.logo === 'ferlaner' || f.logo === 'ferlaner_oro') {
    const lc = _logoCirculo(Math.round(lr * 2)); medallon();
    if (lc) { x.save(); x.beginPath(); x.arc(cx, cy, lr, 0, Math.PI * 2); x.clip(); x.drawImage(lc, cx - lr, cy - lr, lr * 2, lr * 2);
      if (f.logo === 'ferlaner_oro') { x.globalCompositeOperation = 'color'; x.fillStyle = '#c99a3e'; x.fillRect(cx - lr, cy - lr, lr * 2, lr * 2); x.globalCompositeOperation = 'source-over'; }
      x.restore(); }
    x.strokeStyle = '#f0d48a'; x.lineWidth = W * 0.014; x.beginPath(); x.arc(cx, cy, lr, 0, Math.PI * 2); x.stroke();
  } else if (f.logo && AV_DIBUJO[f.logo]) {
    medallon(); const r = Math.round(lr); const c2 = document.createElement('canvas'); c2.width = c2.height = r * 2; const y = c2.getContext('2d');
    y.save(); y.beginPath(); y.arc(r, r, r, 0, Math.PI * 2); y.clip(); const fb = AV_FONDO[f.logo]; _avBase(y, r, fb[0], fb[1]); AV_DIBUJO[f.logo](y, r); y.restore(); _avAro(y, r);
    x.drawImage(c2, cx - r, cy - r);
  } else if (f.logoURL) { const im = _img10(f.logoURL); if (im) { const k2 = Math.min(lr * 2 / im.naturalWidth, lr * 2 / im.naturalHeight) * 1.15; x.drawImage(im, cx - im.naturalWidth * k2 / 2, cy - im.naturalHeight * k2 / 2, im.naturalWidth * k2, im.naturalHeight * k2); } }
  // letrero
  x.fillStyle = V.letra || '#f0d48a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${Math.round(W * 0.075)}px 'CdC Gothic', Georgia, serif`; x.fillText('CLUB DE CAMPO', cx, H * 0.83);
  if (roja) { x.font = `${Math.round(W * 0.042)}px 'CdC Gothic', Georgia, serif`; x.fillText('★  PERSONAJE  ★', cx, H * 0.885); }
  x.restore();
  // brillo del plástico de la funda
  const b = x.createLinearGradient(0, 0, W, H); b.addColorStop(0.25, 'rgba(255,255,255,0)'); b.addColorStop(0.4, 'rgba(255,255,255,.22)'); b.addColorStop(0.5, 'rgba(255,255,255,0)'); b.addColorStop(0.72, 'rgba(255,255,255,.08)'); b.addColorStop(0.8, 'rgba(255,255,255,0)');
  x.fillStyle = b; rr(x, 0, 0, W, H, R); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3 * e; rr(x, 1.5, 1.5, W - 3, H - 3, R); x.stroke();
  return cv;
};
window.fundaCanvas = fundaCanvas;
const _FUNDA_TX2 = {};
fundaTex = function (k, variante = 'azul') {
  const key = k + ':' + variante; if (_FUNDA_TX2[key]) return _FUNDA_TX2[key];
  const f = FUNDAS[k], t = prepTex(new THREE.CanvasTexture(fundaCanvas(k, 512, 716, variante)));
  const src = f.logo && f.logo.startsWith('ferlaner') ? FERLANER_IMG_SRC : f.logoURL;
  t._provisional = !!(src && !_img10(src));
  if (t._provisional) setTimeout(() => { if (_FUNDA_TX2[key] === t) { delete _FUNDA_TX2[key]; try { needRebuild = true; } catch (e) { } } }, 400);
  return (_FUNDA_TX2[key] = t);
};
window.fundaTex = fundaTex;
backTex = (o => function (isRed) { const k = fundaActual(); return k === 'ferlaner' ? o.call(this, isRed) : fundaTex(k, isRed ? 'rojo' : 'azul'); })(backTex);
window.backTex = backTex;
// vista previa: las dos fundas, la azul delante y la roja detrás
for (const k in _FPREV) delete _FPREV[k];
fundaPreview = function (k) {
  if (_FPREV[k]) return _FPREV[k];
  const f = FUNDAS[k] || {}, src = f.logo && f.logo.startsWith('ferlaner') ? FERLANER_IMG_SRC : f.logoURL;
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 224; const x = cv.getContext('2d');
  const dib = (c, dx, ang) => { x.save(); x.translate(dx, 112); x.rotate(ang); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 4; x.drawImage(c, -66, -94, 132, 188); x.restore(); };
  let listo = true;
  if (k === 'ferlaner') { const a = getTx(CB_RED)._img, b = getTx(CB_BLUE)._img; if (a && b && a.complete && b.complete && a.naturalWidth && b.naturalWidth) { dib(a, 148, 0.13); dib(b, 92, -0.1); } else return CB_BLUE; }
  else { dib(fundaCanvas(k, 264, 376, 'rojo'), 148, 0.13); dib(fundaCanvas(k, 264, 376, 'azul'), 92, -0.1); listo = !src || !!_img10(src); }
  const u = cv.toDataURL('image/png'); if (listo) _FPREV[k] = u; return u;
};
window.fundaPreview = fundaPreview;

// ── Cara o cruz: la moneda con grosor (canto de oro) para que el relieve se vea en 3D al girar ──
ui.tirada = (o => function (opts) {
  const p = o.call(ui, opts);
  try {
    document.querySelectorAll('#modal .tc-in.m10-rel').forEach(el => {
      if (el.classList.contains('m11-grueso')) return;
      el.classList.add('m11-grueso');
      for (let i = 0; i < 9; i++) { const c = document.createElement('i'); c.className = 'm11-canto'; c.style.setProperty('--z', (i - 4) * 0.9 + 'px'); el.insertBefore(c, el.firstChild); }
    });
  } catch (e) { }
  return p;
})(ui.tirada);

// ── Textos de Premios al día con lo nuevo ──
{
  const D = { club: 'Escudo dorado, en azul y en granate', terraza: 'Noche con guirnaldas, en azul y en burdeos', bavara: 'Rombos azules y, su contraria, rojos', playa: 'Hora azul y puesta de sol', cuero: 'Piel azul marino y piel granate, con la ficha en oro', holo: 'Lámina plateada y lámina dorada, con reflejos' };
  Object.entries(D).forEach(([k, d]) => { if (FUNDAS[k]) FUNDAS[k].desc = d; const x = PREMIO['fu_' + k]; if (x) x.desc = d; });
  Object.keys(FUNDAS).forEach(k => { if (FUNDAS[k].logoURL) { const x = PREMIO['fu_' + k]; if (x) x.desc = 'Vuestro logo, en azul y en rojo'; } });
  const F = { plata: 'Plata pulida con canto estriado', antigua: 'Bronce gastado, acuñada a martillo', peseta: 'Bronce de aluminio, con su leyenda y su gráfila', precolombina: 'Oro sellado a mano, con grecas escalonadas', doblon: 'Ocho escudos de oro, de los del galeón' };
  Object.entries(F).forEach(([k, d]) => { FICHAS[k].desc = d; const x = PREMIO['fi_' + k]; if (x) x.desc = d; });
  PREMIOS.filter(x => x.tipo === 'moneda' && x.per).forEach(x => { x.desc = 'Su cara en relieve de oro, con esmalte'; });
}

// ── Robustez: si se sale de la partida mientras la IA está haciendo algo, su anotación en el registro ya no falla ──
addLog = (o => function () { if (!G || !Array.isArray(G.logs)) return; return o.apply(this, arguments); })(addLog);
window.addLog = addLog;
