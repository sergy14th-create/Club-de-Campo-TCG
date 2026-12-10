// ══════════════ v15 · TAPETES VIVOS: neón que gira, lava que fluye y chorrea, y dibujos a mano alzada ══════════════

// ── Trazo a mano alzada: ondulación suave (no temblor), grosor que cambia, se pasa un poco de largo y a veces repasa ──
function _mano15(x, pts, o = {}) {
  const W = o.W || x.canvas.width, w0 = o.w || W / 500, col = o.col || x.strokeStyle, R = Math.random;
  let P = pts.slice(); if (o.cerrado) P.push(pts[0]);
  const den = [];   // remuestreo denso
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(L / (W / 300))); for (let q = 0; q < n; q++) den.push([a + (c - a) * q / n, b + (d - b) * q / n]); }
  den.push(P[P.length - 1]);
  // se pasa de largo al principio y al final (en los cerrados, el final cruza el inicio)
  const ext = (i, j, k) => { const [a, b] = den[i], [c, d] = den[j], l = Math.hypot(a - c, b - d) || 1; return [a + (a - c) / l * k, b + (b - d) / l * k]; };
  if (den.length > 2) { den.unshift(ext(0, 1, W / (o.cerrado ? 900 : 320) * (0.4 + R()))); den.push(ext(den.length - 1, den.length - 2, W / (o.cerrado ? 160 : 300) * (0.3 + R()))); }
  const pasadas = o.repaso === false ? 1 : (R() < 0.55 ? 2 : 1);
  for (let ps = 0; ps < pasadas; ps++) {
    const f1 = 2 * Math.PI / (W / (7 + R() * 4)), f2 = 2 * Math.PI / (W / (28 + R() * 14)), f3 = 2 * Math.PI / (W / 18), A = W / (560 + R() * 260) * (ps ? 1.3 : 1), p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28;
    const dx = ps ? (R() - 0.5) * W / 500 : 0, dy = ps ? (R() - 0.5) * W / 500 : 0;
    let s = 0; const Q = den.map((p, i) => {
      if (i) s += Math.hypot(p[0] - den[i - 1][0], p[1] - den[i - 1][1]);
      const a = den[Math.max(0, i - 1)], b = den[Math.min(den.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const off = A * (0.65 * Math.sin(s * f1 + p1) + 0.35 * Math.sin(s * f2 + p2));
      return [p[0] + nx * off + dx, p[1] + ny * off + dy, s];
    });
    const i0 = ps ? Math.floor(Q.length * 0.08 * R()) : 0, i1 = ps ? Q.length - 1 - Math.floor(Q.length * 0.12 * R()) : Q.length - 1;
    x.save(); x.strokeStyle = col; x.lineCap = x.lineJoin = 'round'; x.globalAlpha *= ps ? 0.45 : 1;
    for (let i = i0; i < i1; i++) { x.lineWidth = w0 * (ps ? 0.7 : 1) * (0.72 + 0.45 * (0.5 + 0.5 * Math.sin(Q[i][2] * f3 + p3))); x.beginPath(); x.moveTo(Q[i][0], Q[i][1]); x.lineTo(Q[i + 1][0], Q[i + 1][1]); x.stroke(); }
    x.restore();
  }
}
function _circMano15(x, cx, cy, r, o = {}) {
  const a0 = Math.random() * 6.28, sw = 6.28 + 0.15 + Math.random() * 0.35, ex = 1 + (Math.random() - 0.5) * 0.12, ph = Math.random() * 6, pts = [];
  for (let i = 0; i <= 64; i++) { const a = a0 + sw * i / 64, q = r * (1 + 0.035 * Math.sin(2 * a + ph)); pts.push([cx + Math.cos(a) * q * ex, cy + Math.sin(a) * q / ex]); }
  _mano15(x, pts, Object.assign({ repaso: false }, o));
}
function _textoMano15(x, txt, cx, cy, tam, col, rot = 0) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = col; x.textBaseline = 'alphabetic';
  x.font = `${tam}px 'Segoe Print', 'Bradley Hand', 'Chalkboard SE', 'Comic Sans MS', 'Comic Neue', cursive`;
  const anchos = [...txt].map(c => x.measureText(c).width * 0.96), tot = anchos.reduce((a, b) => a + b, 0); let px = -tot / 2;
  [...txt].forEach((c, i) => { x.save(); x.translate(px + anchos[i] / 2, (Math.random() - 0.5) * tam * 0.1 + Math.sin(i * 0.9) * tam * 0.04); x.rotate((Math.random() - 0.5) * 0.14); x.scale(1 + (Math.random() - 0.5) * 0.08, 1 + (Math.random() - 0.5) * 0.1); x.textAlign = 'center'; x.fillText(c, 0, 0); x.restore(); px += anchos[i]; });
  x.restore();
}
// el tapete dibujado: madera y garabatos de verdad a mano alzada
TAP14.pintado.fondo = function (x, W, H, k) {
  x.fillStyle = '#c99c64'; x.fillRect(0, 0, W, H);
  _rn.sem(31);
  for (let i = 0; i < 260; i++) { const y0 = _rn.r() * H, amp = 3 + _rn.r() * 12, fr = 0.004 + _rn.r() * 0.01, ph = _rn.r() * 6; x.strokeStyle = `rgba(${_rn.r() < 0.5 ? '110,66,30' : '230,190,140'},${0.06 + _rn.r() * 0.14})`; x.lineWidth = 0.6 + _rn.r() * 2.4; x.beginPath(); for (let px = 0; px <= W; px += 10) x.lineTo(px, y0 + Math.sin(px * fr + ph) * amp); x.stroke(); }
  noiseSpeckle(x, W, H, (W * H) / 20, 'rgba(90,50,20,A)', 'rgba(255,230,190,A)', 0.03, 0.1, 1);
  const P = (wx, wz) => [(wx / FELT_R + 1) / 2 * W, (wz / FELT_R + 1) / 2 * H], u = W / 100;
  const negro = 'rgba(22,18,14,.88)', azul = 'rgba(28,44,130,.86)', rojo = 'rgba(176,28,28,.86)', w = W / 420;
  const L = (pts, col, ww = w, o = {}) => _mano15(x, pts, Object.assign({ col, w: ww, W }, o));
  // palotes de puntos junto a cada sitio (cuatro y el que tacha)
  for (let s = 0; s < 6; s++) { const a = s / 6 * 6.28 + 0.4, [cx, cy] = P(Math.sin(a) * 3.1, Math.cos(a) * 3.1); for (let q = 0; q < 4; q++) L([[cx + q * u * 0.55, cy - u * 0.9], [cx + q * u * 0.55 + u * 0.12, cy + u * 0.9]], azul, w * 0.9, { repaso: false }); L([[cx - u * 0.4, cy + u * 0.7], [cx + u * 2.1, cy - u * 0.5]], azul, w * 0.9, { repaso: false }); }
  // cara sonriente
  { const [cx, cy] = P(-1.3, 1.6), r = u * 2.4; _circMano15(x, cx, cy, r, { col: negro, w, W }); const sm = []; for (let i = 0; i <= 16; i++) { const a = 0.35 + (Math.PI - 0.7) * i / 16; sm.push([cx + Math.cos(a) * r * 0.55, cy + r * 0.08 + Math.sin(a) * r * 0.5]); } L(sm, negro, w, { repaso: false }); L([[cx - r * 0.35, cy - r * 0.35], [cx - r * 0.33, cy - r * 0.2]], negro, w * 1.6, { repaso: false }); L([[cx + r * 0.33, cy - r * 0.35], [cx + r * 0.35, cy - r * 0.2]], negro, w * 1.6, { repaso: false }); }
  // tres en raya con su partida
  { const [cx, cy] = P(1.6, -1.4), g = u * 2; [1, 2].forEach(i => { L([[cx + i * g, cy - g * 0.15], [cx + i * g + u * 0.2, cy + g * 3.1]], negro); L([[cx - g * 0.15, cy + i * g], [cx + g * 3.1, cy + i * g + u * 0.15]], negro); });
    _circMano15(x, cx + g * 0.5, cy + g * 0.5, g * 0.32, { col: rojo, w, W }); _circMano15(x, cx + g * 2.5, cy + g * 1.5, g * 0.32, { col: rojo, w, W });
    L([[cx + g * 1.25, cy + g * 1.25], [cx + g * 1.78, cy + g * 1.78]], azul, w, { repaso: false }); L([[cx + g * 1.78, cy + g * 1.22], [cx + g * 1.22, cy + g * 1.8]], azul, w, { repaso: false });
    L([[cx + g * 0.25, cy + g * 2.25], [cx + g * 0.78, cy + g * 2.78]], azul, w, { repaso: false }); L([[cx + g * 0.78, cy + g * 2.22], [cx + g * 0.22, cy + g * 2.8]], azul, w, { repaso: false }); }
  // corazón
  { const [cx, cy] = P(0.9, 2.3), q = u * 1.5, pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.28, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); pts.push([cx + hx * q / 16, cy + hy * q / 16]); } L(pts, rojo, w); }
  // estrellas
  for (const [wx, wz] of [[-2.4, -0.8], [2.5, 0.9], [-0.4, -2.6]]) { const [cx, cy] = P(wx, wz), r = u * 1.3, pts = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } L(pts, negro, w * 0.9); }
  // jarrita con espuma
  { const [cx, cy] = P(-2.1, 2.0), q = u * 1.5; L([[cx, cy], [cx + q * 0.05, cy + q * 1.8], [cx + q * 1.3, cy + q * 1.82], [cx + q * 1.32, cy]], negro); const asa = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; asa.push([cx + q * 1.32 + Math.cos(a) * q * 0.45, cy + q * 0.9 + Math.sin(a) * q * 0.45]); } L(asa, negro, w, { repaso: false });
    const esp = []; for (let i = 0; i <= 30; i++) { const t = i / 30; esp.push([cx - q * 0.1 + q * 1.5 * t, cy - Math.abs(Math.sin(t * Math.PI * 4)) * q * 0.3]); } L(esp, negro, w, { repaso: false }); }
  // flecha y frases
  { const [ax, ay] = P(2.3, 2.6), pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([ax - u * 6 * t, ay - u * 2.5 * Math.sin(t * Math.PI) * 0.8 + u * 0.6 * t]); } L(pts, azul, w); const [hx, hy] = pts[pts.length - 1]; L([[hx + u * 0.9, hy - u * 0.7], [hx, hy], [hx + u * 1.1, hy + u * 0.4]], azul, w, { repaso: false }); }
  _textoMano15(x, '¡Esa te la guardo!', ...P(1.9, 1.9), Math.round(W / 62), azul, -0.32);
  _textoMano15(x, 'Sergy ♥', ...P(-2.6, -2.0), Math.round(W / 64), rojo, 0.28);
  _textoMano15(x, 'nos debes 3 rondas', ...P(-0.6, -3.3), Math.round(W / 80), negro, 0.05);
};
// el de fuego: corteza de basalto partida en placas, con la lava viva asomando por las grietas y charcos fundidos
TAP14.fuego.fondo = function (x, W, H, k) {
  const S = Math.min(W, 768), memo = TAP14.fuego._memo || (TAP14.fuego._memo = {});
  if (memo[W]) { x.drawImage(memo[W], 0, 0, W, H); return; }
  const c = document.createElement('canvas'); c.width = c.height = S; const y = c.getContext('2d'), img = y.createImageData(S, S), d = img.data;
  const hs = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const vn = (px, py) => { const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hs(i, j), b = hs(i + 1, j), c2 = hs(i, j + 1), e = hs(i + 1, j + 1); return a + (b - a) * ux + (c2 - a) * uy + (a - b - c2 + e) * ux * uy; };
  const fbm = (px, py) => { let v = 0, a = 0.5; for (let o = 0; o < 4; o++) { v += a * vn(px, py); px = px * 2.07 + 5.3; py = py * 2.07 + 1.7; a *= 0.5; } return v; };
  const G1 = 10 / S, G2 = 27 / S;   // placas de corteza y grietas finas (voronoi en rejilla con jitter)
  const ramp = t => { t = Math.max(0, Math.min(1, t)); const r = t < 0.5 ? 70 + t * 2 * 185 : 255, g = t < 0.35 ? 10 + t / 0.35 * 55 : t < 0.8 ? 65 + (t - 0.35) / 0.45 * 135 : 200 + (t - 0.8) / 0.2 * 50, b = t < 0.7 ? 4 + t * 18 : 16 + (t - 0.7) / 0.3 * 140; return [r, g, b]; };
  const voro = (wx, wy, sal) => { const ix = Math.floor(wx), iy = Math.floor(wy); let d1 = 9, d2 = 9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i + hs(ix + i + sal, iy + j) * 0.9, cy = iy + j + hs(iy + j + 7, ix + i + 3 + sal) * 0.9, dd = Math.hypot(wx - cx, wy - cy); if (dd < d1) { d2 = d1; d1 = dd; id = hs(ix + i + 11, iy + j + 5 + sal); ox = wx - cx; oy = wy - cy; } else if (dd < d2) d2 = dd; }
    sal = d2 - d1; return [sal, id, ox, oy, d1]; };
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const u = px / S, v = py / S, wu = fbm(u * 5, v * 5) * 1.3, wv = fbm(u * 5 + 9, v * 5 + 3) * 1.3;
    const [b1, id, ox, oy, d1] = voro(px * G1 + wu, py * G1 + wv, 0), [b2] = voro(px * G2 + wu * 2, py * G2 + wv * 2, 40);
    const n = fbm(u * 26, v * 26), lo = fbm(u * 3 + 4, v * 3 + 8), vari = fbm(u * 6 + 20, v * 6 + 2);
    const rx = (u - 0.5) * 2, ry = (v - 0.5) * 2, rr2 = Math.hypot(rx, ry) * FELT_R;
    const viva = Math.max(0, Math.min(1, (vari - 0.36) / 0.2));                 // grietas con lava o ya frías
    const grieta = Math.exp(-b1 * b1 * 900) * (0.25 + 0.75 * viva) * (0.8 + 0.4 * n);
    const halo = Math.exp(-b1 * b1 * 70) * viva;                                // la corteza enrojece junto a la grieta
    const fundido = Math.max(0, Math.min(1, (lo - 0.6) / 0.08)) * 0.95 + Math.max(0, Math.min(1, (rr2 - 4.12) / 0.14)) * 0.9;
    const calor = Math.min(1, grieta * 1.1 + fundido * (0.68 + 0.4 * n));
    // corteza de basalto: cada placa con su tono, relieve (luz desde arriba a la izquierda) y grietas finas oscuras
    const rel = (-ox - oy) / (d1 + 0.05) * 0.5 * Math.min(1, d1 * 2.2);
    let cr = 16 + id * 13 + n * 24 + rel * 10 - Math.exp(-b2 * b2 * 2500) * 12 - Math.exp(-b1 * b1 * 30) * 6;
    cr = Math.max(4, cr); const crust = [cr * 1.08 + halo * 70, cr * 0.82 + halo * 10, cr * 0.74];
    const hot = ramp(calor * 0.95 + 0.05 * n), t = Math.min(1, calor * 1.3), o = (py * S + px) * 4;
    d[o] = crust[0] + (hot[0] - crust[0]) * t; d[o + 1] = crust[1] + (hot[1] - crust[1]) * t; d[o + 2] = crust[2] + (hot[2] - crust[2]) * t; d[o + 3] = 255;
  }
  y.putImageData(img, 0, 0); x.drawImage(c, 0, 0, W, H);
  // resplandor rojizo sobre la corteza que tiene lava debajo, y chispas de brasa
  x.save(); x.globalCompositeOperation = 'lighter'; _rn.sem(12);
  for (let i = 0; i < 30; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, r = (0.3 + _rn.r() * 0.6) * k, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(120,24,0,.18)'); g.addColorStop(1, 'rgba(120,24,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
  x.restore();
  noiseSpeckle(x, W, H, 1600, 'rgba(255,190,80,A)', 'rgba(255,110,30,A)', 0.25, 0.8, 1.4);
  const fin = document.createElement('canvas'); fin.width = W; fin.height = H; fin.getContext('2d').drawImage(x.canvas, 0, 0); memo[W] = fin;
};
TAP14.fuego.brillo = 0.62;
// el de neón, además, con estrellas y nebulosas (más espacial)
{
  const f0 = TAP14.futuro.fondo;
  TAP14.futuro.fondo = function (x, W, H, k) {
    f0.apply(this, arguments);
    _rn.sem(77);
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, r = (0.6 + _rn.r() * 1.2) * k, g = x.createRadialGradient(cx, cy, 0, cx, cy, r), c = ['90,40,180', '30,90,200', '160,30,140'][i % 3]; g.addColorStop(0, `rgba(${c},.22)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    for (let i = 0; i < 900; i++) { const a = _rn.r(); x.fillStyle = `rgba(${a < 0.2 ? '255,220,255' : a < 0.4 ? '200,230,255' : '255,255,255'},${0.3 + _rn.r() * 0.7})`; x.beginPath(); x.arc(_rn.r() * W, _rn.r() * H, W / (1500 + _rn.r() * 2500) * (_rn.r() < 0.05 ? 3 : 1), 0, 6.28); x.fill(); }
    x.restore();
  };
  TAP14.futuro.desc = 'Rejilla, estrellas y anillos de neón con luces que giran';
}

// ══ Efectos vivos sobre la mesa (shaders) ══
const _GLSL15 = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1.0,0.0)), u.x), mix(h21(i+vec2(0.0,1.0)), h21(i+vec2(1.0,1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < ${PERF.mobile ? 3 : 5}; i++) { v += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
vec3 toLin(vec3 c){ return pow(max(c, vec3(0.0)), vec3(2.2)); }
vec3 lava(float c){ vec3 a = mix(vec3(0.25,0.02,0.0), vec3(0.95,0.25,0.02), smoothstep(0.0,0.55,c)); a = mix(a, vec3(1.0,0.62,0.12), smoothstep(0.5,0.8,c)); return mix(a, vec3(1.0,0.93,0.6), smoothstep(0.82,1.0,c)); }
`;
const _VS_MUNDO15 = `varying vec2 vP; varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const _FIN15 = `\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n`;
function _matAditivo15(fs, uni = {}) {
  return new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: { value: 0 } }, uni), vertexShader: _VS_MUNDO15, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: true });
}
// neón: cometas que dan vueltas por los anillos, barrido de radar y estrellas que titilan
const _FS_NEON15 = `uniform float uT; varying vec2 vP; ${_GLSL15}
float anillo(float r, float r0, float w){ return exp(-pow((r - r0) / w, 2.0)); }
void main(){
  float r = length(vP), th = atan(vP.y, vP.x); vec3 col = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i), r0 = 1.15; if (i == 1) r0 = 2.2; if (i == 2) r0 = 3.3; if (i == 3) r0 = 4.16;
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0, vel = 0.55 - fi * 0.07, g = 0.0;
    for (int k = 0; k < 3; k++) { float ph = uT * vel * dir + float(k) * 2.0944 + fi * 1.3; float d = mod((th - ph) * dir, 6.28318); g += 0.9 * exp(-d * 1.8) + 3.5 * exp(-pow(min(d, 6.28318 - d) * 22.0, 2.0)); }
    vec3 c = mod(fi, 2.0) < 0.5 ? vec3(0.16, 0.9, 1.0) : vec3(1.0, 0.24, 0.95);
    col += c * g * anillo(r, r0, 0.04) + c * 0.22 * anillo(r, r0, 0.025) * (0.6 + 0.4 * sin(uT * 3.0 + fi * 1.7));
  }
  float sw = mod(th - uT * 0.45, 6.28318); col += vec3(0.25, 0.55, 1.0) * 0.16 * exp(-sw * 2.5) * smoothstep(4.25, 0.6, r);
  vec2 gp = floor(vP * 7.0); float hh = h21(gp); vec2 f = fract(vP * 7.0) - 0.5;
  col += vec3(0.85, 0.9, 1.0) * step(0.9, hh) * exp(-dot(f, f) * 120.0) * (0.5 + 0.5 * sin(uT * (1.5 + hh * 5.0) + hh * 40.0)) * 1.4;
  col *= smoothstep(4.32, 4.12, r);
  gl_FragColor = vec4(col, 1.0);
  ${_FIN15}
}`;
// lava viva en el tapete: solo donde el fondo tiene lava (grietas, charcos y el borde); fluye, late y lleva costras que flotan
const _FS_LAVA15 = `uniform float uT; uniform sampler2D uMask; varying vec2 vP; ${_GLSL15}
void main(){
  vec2 uv = vec2(vP.x / ${FELT_R.toFixed(3)} * 0.5 + 0.5, 0.5 - vP.y / ${FELT_R.toFixed(3)} * 0.5);
  vec3 m = texture2D(uMask, uv).rgb; float hot = smoothstep(0.42, 0.85, m.r) * smoothstep(0.08, 0.3, m.g);
  if (hot < 0.01) discard;
  vec2 p = vP * 1.6; float t = uT * 0.16;
  vec2 q = vec2(fbm(p * 0.8 + vec2(t, -t * 0.6)), fbm(p * 0.8 + vec2(5.2, 1.3) - t * 0.8));
  float f = fbm(p + 2.2 * q + vec2(t * 1.4, -t));
  float costra = smoothstep(0.58, 0.7, fbm(p * 1.7 - 1.6 * q + vec2(-t * 0.9, t * 0.5)));
  float calor = clamp(0.25 + f * 0.95 + 0.12 * sin(uT * 2.1 + f * 12.0), 0.0, 1.0) * (1.0 - costra * 0.85);
  vec3 c = toLin(lava(calor)) * (0.45 + calor * 1.9);
  c = mix(c, toLin(vec3(0.09, 0.035, 0.02)), costra * 0.8);
  gl_FragColor = vec4(c, hot * 0.93);
  ${_FIN15}
}`;
// lava que se derrama por el borde: avanza despacio, se hincha en la punta y fluye por dentro
const _VS_CHORRO15 = `uniform float uT; uniform float uProg; varying vec2 vUv; varying vec3 vN;
float h(float n){ return fract(sin(n) * 43758.5453); }
void main(){ vUv = uv; float punta = exp(-pow((uv.x - uProg) * 22.0, 2.0)); float bulto = 0.6 + 0.4 * sin(uv.x * 40.0 - uT * 1.3) * sin(uv.y * 6.283);
  vec3 p = position + normal * (0.028 * punta + 0.008 * bulto); vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const _FS_CHORRO15 = `uniform float uT; uniform float uProg; varying vec2 vUv; varying vec3 vN; ${_GLSL15}
void main(){
  if (vUv.x > uProg) discard;
  float n = fbm(vec2(vUv.x * 14.0 - uT * 0.5, vUv.y * 4.0 + vUv.x * 3.0));
  float corteza = smoothstep(0.5, 0.68, fbm(vec2(vUv.x * 7.0 - uT * 0.16, vUv.y * 3.0 + 3.0)));
  float punta = smoothstep(uProg - 0.06, uProg, vUv.x);
  float calor = clamp(0.18 + n * 0.85 - corteza * 0.75 + punta * 0.35, 0.0, 1.0);
  float lado = 1.0;
  vec3 c = toLin(lava(calor)) * (0.35 + calor * 2.2) * lado;
  c = mix(c, toLin(vec3(0.1, 0.045, 0.03)) * lado, corteza * (1.0 - punta) * 0.85);
  gl_FragColor = vec4(c, 1.0);
  ${_FIN15}
}`;
const _FS_GOTA15 = `uniform float uT; uniform float uFrio; varying vec2 vUv; varying vec2 vP; ${_GLSL15}
void main(){ float n = fbm(vUv * 6.0 + vec2(uT * 0.4, -uT * 0.3)); float r = length(vUv - 0.5) * 2.0, costra = smoothstep(0.45, 0.62, fbm(vUv * 9.0 - uT * 0.05)) * uFrio + smoothstep(0.6, 1.0, r) * 0.6 * uFrio; float calor = clamp((0.45 + n * 0.6) * (1.0 - uFrio * 0.75) - costra * 0.7, 0.0, 1.0); vec3 c = mix(toLin(lava(calor)) * (0.35 + calor * 2.0), toLin(vec3(0.09, 0.04, 0.03)), clamp(costra, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0); ${_FIN15} }`;
const _VS_GOTA15 = `varying vec2 vUv; varying vec2 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`;

// recorrido pegado a la mesa: tapete → cuero del borde (elipse r 4.68, semiejes .3 × .18 sobre TABLE_TOP+.1) → madera → canto
function _perfilBorde15(o) {
  const T = TABLE_TOP, P = [[4.02, T - 0.01], [4.16, T + o * 0.7], [4.3, T + o]], f0 = 2.75, f1 = -0.32;
  for (let q = 0; q <= 12; q++) { const f = f0 + (f1 - f0) * q / 12, cx = 0.3 * Math.cos(f), cy = 0.18 * Math.sin(f), nx = Math.cos(f) / 0.3, ny = Math.sin(f) / 0.18, l = Math.hypot(nx, ny); P.push([4.68 + cx + nx / l * o, T + 0.1 + cy + ny / l * o]); }
  P.push([5.0 + o, T - 0.05], [5.0 + o, T - 0.12], [5.0 + o, T - 0.19], [5.0 + o * 0.7, T - 0.25]);
  return P;
}
function _aplana15(geo, curva, seg, rad, r0) {   // la colada se aplasta contra lo que cubre y se ensancha (no es un tubo)
  const pos = geo.attributes.position, P = new THREE.Vector3(), V = new THREE.Vector3(), T = TABLE_TOP, Ns = [];
  for (let i = 0; i <= seg; i++) {
    curva.getPointAt(i / seg, P);
    const r = Math.hypot(P.x, P.z), ux = P.x / r, uz = P.z / r; let nr, ny;
    if (r < 4.36) { nr = 0; ny = 1; } else if (P.y < T - 0.02 && r > 4.95) { nr = 1; ny = 0; } else { nr = (r - 4.68) / 0.09; ny = (P.y - (T + 0.1)) / 0.0324; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; }
    Ns.push(new THREE.Vector3(ux * nr, ny, uz * nr));
  }
  for (let k = 0; k < 4; k++) { const c = Ns.map(n => n.clone()); for (let i = 1; i < seg; i++) Ns[i].copy(c[i - 1]).multiplyScalar(0.25).addScaledVector(c[i], 0.5).addScaledVector(c[i + 1], 0.25).normalize(); }   // sin escalones
  for (let i = 0; i <= seg; i++) {
    curva.getPointAt(i / seg, P); const N = Ns[i], ancho = 1.25 + 0.3 * Math.sin(i * 0.45) * Math.sin(i * 0.17 + 1);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; V.fromBufferAttribute(pos, k).sub(P); const h = V.dot(N); V.addScaledVector(N, -h).multiplyScalar(ancho * 1.1).addScaledVector(N, h * 0.36 - r0 * 0.3); pos.setXYZ(k, P.x + V.x, P.y + V.y, P.z + V.z); }
  }
  pos.needsUpdate = true; return geo;   // las normales de tubo se quedan: así no hay costura
}
const VFX15 = { g: null, mats: [], chorros: [], gotas: [], charcos: [], corre: false, t0: 0 };
function _quitaEfectos15() {
  if (VFX15.g) { VFX15.g.parent && VFX15.g.parent.remove(VFX15.g); VFX15.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  VFX15.mats.forEach(m => m.dispose()); if (VFX15.tex) VFX15.tex.dispose(); Object.assign(VFX15, { g: null, mats: [], chorros: [], gotas: [], charcos: [], tex: null });
}
function _efectos15() {
  _quitaEfectos15();
  const ref = tapeteActual(); if (ref !== 'futuro' && ref !== 'fuego') return;
  const g = new THREE.Group(); g.name = 'efectos15'; VFX15.g = g;
  const capa = (fs, uni, normal) => { const m = _matAditivo15(fs, uni); if (normal) m.blending = THREE.NormalBlending; VFX15.mats.push(m); const me = new THREE.Mesh(new THREE.CircleGeometry(FELT_R, 120), m); me.rotation.x = -Math.PI / 2; me.position.y = TABLE_TOP + 0.003; me.renderOrder = 2; me.raycast = () => { }; g.add(me); };
  if (ref === 'futuro') capa(_FS_NEON15);
  if (ref === 'fuego') {
    const memo = TAP14.fuego._memo || {}, cv = Object.values(memo).sort((a, b) => b.width - a.width)[0];
    if (cv) { const tm = new THREE.CanvasTexture(cv); VFX15.tex = tm; capa(_FS_LAVA15, { uMask: { value: tm } }, true); }
    // chorros de lava: rebosan el tapete, trepan el cuero del borde, bajan por el canto de la madera y gotean
    const T = TABLE_TOP, n = PERF.extraLights === false ? 5 : 7;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.35) / n * Math.PI * 2 + (_hr(i * 13) - 0.5) * 0.4, ws = (_hr(i * 7) - 0.5) * 0.05, rr0 = 0.05 + _hr(i * 3) * 0.02;
      const pr = _perfilBorde15(rr0 * 0.8);
      const curva = new THREE.CatmullRomCurve3(pr.map(([r, y], j) => { const aa = a + ws * j / pr.length; return new THREE.Vector3(Math.sin(aa) * r, y, Math.cos(aa) * r); }));
      const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uProg: { value: 0 } }, vertexShader: _VS_CHORRO15, fragmentShader: _FS_CHORRO15, toneMapped: true }); VFX15.mats.push(m);
      const tubo = new THREE.Mesh(_aplana15(new THREE.TubeGeometry(curva, 96, rr0, 10, false), curva, 96, 10, rr0), m); tubo.raycast = () => { }; g.add(tubo);
      // gota colgando del borde (se estira, se suelta y cae)
      const mg = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uFrio: { value: 0 } }, vertexShader: _VS_GOTA15, fragmentShader: _FS_GOTA15, toneMapped: true }); VFX15.mats.push(mg);
      const lag = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.01], [0.042, 0.0], [0.034, -0.03], [0.026, -0.07], [0.036, -0.1], [0.05, -0.128], [0.046, -0.152], [0.028, -0.17], [0, -0.176]].map(p => new THREE.Vector2(p[0], p[1])), 16), mg);
      const fin = curva.getPoint(1); lag.position.copy(fin); lag.scale.set(1, 0.01, 1); lag.raycast = () => { }; g.add(lag);
      const dur = 7 + _hr(i * 11) * 5; VFX15.chorros.push({ m, mg, lag, fin, t0: _hr(i * 5) * dur * 0.75, dur, sueltas: 0, ciclo: 2.6 + _hr(i * 17) * 2.4, fase: _hr(i * 19) });
    }
  }
  boardG.add(g); _anima15();
}
function _gota15(c) {
  const geo = new THREE.SphereGeometry(0.045, 12, 10), m = c.mg.clone(); m.uniforms = { uT: { value: 0 }, uFrio: { value: 0 } }; VFX15.mats.push(m);
  const s = new THREE.Mesh(geo, m); s.position.copy(c.fin).add(new THREE.Vector3(0, -0.14, 0)); s.scale.set(1, 1.4, 1); VFX15.g.add(s);
  VFX15.gotas.push({ s, vy: -0.3, c });
}
function _charco15(c, p) {
  let ch = c.charco;
  if (!ch) {
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uFrio: { value: 0 } }, vertexShader: _VS_GOTA15, fragmentShader: _FS_GOTA15, toneMapped: true }); VFX15.mats.push(m);
    const geo = new THREE.CircleGeometry(1, 48), ps = geo.attributes.position, f = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
    for (let i = 1; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), a = Math.atan2(y, x), k = 1 + 0.22 * Math.sin(3 * a + f[0]) + 0.12 * Math.sin(5 * a + f[1]) + 0.07 * Math.sin(9 * a + f[2]); ps.setXY(i, Math.cos(a) * k, Math.sin(a) * k); }
    const me = new THREE.Mesh(geo, m); me.rotation.x = -Math.PI / 2; me.rotation.z = Math.random() * 6.28; me.position.set(p.x, FLOOR_Y + 0.012 + VFX15.charcos.length * 0.0005, p.z); me.scale.setScalar(0.02); me.raycast = () => { }; VFX15.g.add(me);
    ch = c.charco = { me, m, edad: 0, r: 0.02, meta: 0.26, desde: 0 }; VFX15.charcos.push(ch);
  }
  ch.meta = Math.min(1.0, ch.meta + 0.1); ch.desde = 0;
  try { for (let i = 0; i < 14; i++) FI.chispa(new THREE.Vector3(p.x, FLOOR_Y + 0.03, p.z), new THREE.Vector3((Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.4, (Math.random() - 0.5) * 1.6), 0xffa040, 0.06, 0.5 + Math.random() * 0.4, -5, 1, 0); } catch (e) { }
}
function _paso15(dt, t) {
  VFX15.mats.forEach(m => { if (m.uniforms && m.uniforms.uT) m.uniforms.uT.value = t; });
  VFX15.chorros.forEach(c => {
    c.t0 += dt; const p = Math.min(1, Math.max(0, c.t0 / c.dur)); c.m.uniforms.uProg.value = 0.02 + 0.98 * (1 - Math.pow(1 - p, 2));
    if (p >= 1) {   // la gota cuelga del canto, se estira y se suelta
      c.fase += dt / c.ciclo; const f = c.fase % 1; c.lag.scale.set(1 + f * 0.15, 0.25 + f * 1.6, 1 + f * 0.15);
      if (Math.floor(c.fase) > (c.sueltas || 0)) { c.sueltas = Math.floor(c.fase); _gota15(c); }
    } else c.lag.scale.set(1, 0.01, 1);
  });
  for (let i = VFX15.gotas.length - 1; i >= 0; i--) {
    const d = VFX15.gotas[i]; d.vy -= 9.8 * dt; d.s.position.y += d.vy * dt; d.s.scale.y = 1.4 + Math.min(0.8, -d.vy * 0.12);
    if (d.s.position.y <= FLOOR_Y + 0.04) { _charco15(d.c, d.s.position); VFX15.g.remove(d.s); d.s.geometry.dispose(); VFX15.gotas.splice(i, 1); }
  }
  VFX15.charcos.forEach(c => { c.edad += dt; c.desde += dt; c.r += (c.meta - c.r) * Math.min(1, dt * 1.5); c.me.scale.setScalar(c.r); c.m.uniforms.uFrio.value = Math.min(0.85, Math.max(0, (c.desde - 1.2) / 8)); });
}
function _anima15() {
  if (VFX15.corre) return; VFX15.corre = true; let prev = performance.now();
  const paso = () => {
    if (!VFX15.g || !VFX15.g.parent) { VFX15.corre = false; return; }
    const now = performance.now(), dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    _paso15(dt, now / 1000); requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
_ajustaFieltro14 = (o => function () { o.apply(this, arguments); try { _efectos15(); } catch (e) { console.error(e); } })(_ajustaFieltro14);
TAP14.fuego.desc = 'Lava viva que fluye por el tapete y chorrea por el borde hasta el suelo';
{ const x = PREMIO.ta_fuego; if (x) x.desc = TAP14.fuego.desc; const y = PREMIO.ta_futuro; if (y) y.desc = TAP14.futuro.desc; }
