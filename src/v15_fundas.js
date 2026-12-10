// ══════════════ v15 · FUNDAS NUEVAS: roída, mágica, del futuro, Edad Media, pop de los 80, princesa rosa, merengue, azulgrana y scout ══════════════
// Todas a dos colores, como las demás: la «azul» para las cartas normales y la «roja» para las de Personaje.
// Las de fútbol van con los colores del equipo y un balón: sin escudos ni nombres oficiales de los clubes.

const _rnd15 = sd => { let s = sd * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function _balon15(x, cx, cy, r) {
  x.save(); x.translate(cx, cy);
  x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = r * 0.18; x.shadowOffsetY = r * 0.08;
  x.fillStyle = '#fbfbf6'; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.clip();
  const pent = (px, py, s, rot, sx = 1, sy = 1) => { x.beginPath(); for (let i = 0; i < 5; i++) { const a = rot - Math.PI / 2 + i * 1.2566; const qx = Math.cos(a) * s * sx, qy = Math.sin(a) * s * sy; i ? x.lineTo(px + qx, py + qy) : x.moveTo(px + qx, py + qy); } x.closePath(); };
  x.fillStyle = '#16161a'; x.strokeStyle = '#3a3a40'; x.lineWidth = r * 0.03;
  pent(0, 0, r * 0.3, 0); x.fill();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566, vx = Math.cos(a) * r * 0.3, vy = Math.sin(a) * r * 0.3; x.beginPath(); x.moveTo(vx, vy); x.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); x.stroke();
    const b = a + 0.6283, d = r * 0.92; x.save(); x.translate(Math.cos(b) * d, Math.sin(b) * d); x.rotate(b + Math.PI / 2); pent(0, 0, r * 0.3, 0, 1, 0.62); x.restore(); x.fill();
    x.beginPath(); x.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); x.lineTo(Math.cos(a - 0.33) * r * 0.8, Math.sin(a - 0.33) * r * 0.8); x.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); x.lineTo(Math.cos(a + 0.33) * r * 0.8, Math.sin(a + 0.33) * r * 0.8); x.stroke(); }
  const g = x.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.45)'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2);
  x.restore(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = r * 0.04; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.stroke();
  x.restore();
}
function _laurel15(x, cx, cy, r, col, osc) {
  x.save(); x.translate(cx, cy);
  [-1, 1].forEach(s => {
    x.strokeStyle = osc; x.lineWidth = r * 0.035; x.beginPath(); x.arc(0, 0, r, Math.PI / 2 + s * 0.25, Math.PI / 2 + s * 2.55, s < 0); x.stroke();
    for (let i = 0; i < 11; i++) { const a = Math.PI / 2 + s * (0.35 + i * 0.205), px = Math.cos(a) * r, py = Math.sin(a) * r, t = a + s * Math.PI / 2;
      [-1, 1].forEach(lado => { x.save(); x.translate(px, py); x.rotate(t + lado * 0.55 * s); x.fillStyle = col; x.strokeStyle = osc; x.lineWidth = r * 0.012; x.beginPath(); x.ellipse(-s * r * 0.11, 0, r * 0.12, r * 0.045, 0, 0, 6.2832); x.fill(); x.stroke(); x.restore(); }); }
  });
  x.restore();
}
function _lis15(x, cx, cy, u, fill, linea) {
  x.save(); x.translate(cx, cy);
  const p = new Path2D();
  p.moveTo(0, -1.12 * u); p.bezierCurveTo(0.42 * u, -0.62 * u, 0.36 * u, -0.08 * u, 0.13 * u, 0.2 * u); p.lineTo(-0.13 * u, 0.2 * u); p.bezierCurveTo(-0.36 * u, -0.08 * u, -0.42 * u, -0.62 * u, 0, -1.12 * u); p.closePath();
  [-1, 1].forEach(s => {
    p.moveTo(s * 0.12 * u, 0.2 * u); p.bezierCurveTo(s * 0.18 * u, -0.38 * u, s * 0.88 * u, -0.7 * u, s * 0.98 * u, -0.22 * u); p.bezierCurveTo(s * 1.03 * u, 0.05 * u, s * 0.78 * u, 0.2 * u, s * 0.64 * u, 0.04 * u);
    p.bezierCurveTo(s * 0.72 * u, -0.02 * u, s * 0.66 * u, -0.17 * u, s * 0.54 * u, -0.1 * u); p.bezierCurveTo(s * 0.38 * u, -0.02 * u, s * 0.3 * u, 0.14 * u, s * 0.3 * u, 0.22 * u); p.closePath();
    p.moveTo(s * 0.08 * u, 0.36 * u); p.bezierCurveTo(s * 0.32 * u, 0.4 * u, s * 0.52 * u, 0.55 * u, s * 0.46 * u, 0.74 * u); p.bezierCurveTo(s * 0.36 * u, 0.6 * u, s * 0.22 * u, 0.5 * u, s * 0.04 * u, 0.48 * u); p.closePath();
  });
  p.moveTo(-0.11 * u, 0.36 * u); p.bezierCurveTo(-0.08 * u, 0.55 * u, -0.02 * u, 0.7 * u, 0, 0.8 * u); p.bezierCurveTo(0.02 * u, 0.7 * u, 0.08 * u, 0.55 * u, 0.11 * u, 0.36 * u); p.closePath();
  p.moveTo(-0.52 * u, 0.2 * u); p.lineTo(0.52 * u, 0.2 * u); p.lineTo(0.48 * u, 0.36 * u); p.lineTo(-0.48 * u, 0.36 * u); p.closePath();
  x.fillStyle = fill; x.fill(p); if (linea) { x.strokeStyle = linea; x.lineWidth = u * 0.05; x.lineJoin = 'round'; x.stroke(p); }
  x.restore();
}
const _fondoRad15 = (x, W, H, c0, c1, cy = 0.42) => { const g = x.createRadialGradient(W * 0.5, H * cy, W * 0.06, W * 0.5, H * 0.5, H * 0.66); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const _marco15 = (x, W, H, c1, c2) => { const R = W * 0.06; x.strokeStyle = c1; x.lineWidth = W * 0.012; rr(x, W * 0.09, H * 0.07, W * 0.82, H * 0.86, R * 0.45); x.stroke(); if (c2) { x.strokeStyle = c2; x.lineWidth = W * 0.004; rr(x, W * 0.115, H * 0.088, W * 0.77, H * 0.824, R * 0.35); x.stroke(); } };
const _brilla15 = (x, cx, cy, r, col) => { x.save(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.22 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); x.restore(); };
const _corazon15 = (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.45); x.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9); x.closePath(); };

const FUNDAS15 = {
  // ── Roída: cartón descolorido, arañazos, café, un pliegue y mordiscos de ratón en los bordes ──
  roida: {
    nombre: 'Funda roída', desc: 'Descolorida, con arañazos, un cerco de café y mordiscos de ratón', precio: 150, cond: [C9.partidas(2)],
    var: { azul: { fondo: ['#6f86a2', '#34465e'] }, rojo: { fondo: ['#a8665c', '#58241e'] } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 9 : 4); _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      noiseSpeckle(x, W, H, W * H / 30, 'rgba(255,245,225,A)', 'rgba(20,10,0,A)', 0.03, 0.12, 1.2);
      for (let i = 0; i < 40; i++) { const cx = rnd() * W, cy = rnd() * H, r = (20 + rnd() * 70) * e, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(235,225,205,${0.06 + rnd() * 0.12})`); g.addColorStop(1, 'rgba(235,225,205,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      x.strokeStyle = 'rgba(240,212,138,.4)'; x.lineWidth = W * 0.01; x.setLineDash([30 * e, 7 * e, 12 * e, 9 * e]); rr(x, W * 0.09, H * 0.07, W * 0.82, H * 0.86, W * 0.027); x.stroke(); x.setLineDash([]);
      x.globalAlpha = 0.5; _escudo11(x, W / 2, H * 0.45, W * 0.24, roja ? '#6a2a26' : '#2a3e5e'); x.globalAlpha = 1;
      // cerco de café
      x.strokeStyle = 'rgba(92,52,18,.45)'; x.lineWidth = 5 * e; x.beginPath(); x.arc(W * 0.7, H * 0.66, W * 0.15, 0.4, 5.6); x.stroke(); x.lineWidth = 2 * e; x.beginPath(); x.arc(W * 0.71, H * 0.665, W * 0.14, 0, 6.28); x.stroke();
      // pliegue en diagonal
      x.strokeStyle = 'rgba(255,250,235,.35)'; x.lineWidth = 3 * e; x.beginPath(); x.moveTo(-10, H * 0.28); x.lineTo(W + 10, H * 0.12); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 2 * e; x.beginPath(); x.moveTo(-10, H * 0.28 + 4 * e); x.lineTo(W + 10, H * 0.12 + 4 * e); x.stroke();
    },
    letrero15: roja => ({ col: 'rgba(240,212,138,.62)' }),
    encima15(x, W, H, roja, e) {   // arañazos por encima de todo, también del letrero
      const rnd = _rnd15(roja ? 21 : 17);
      for (let i = 0; i < 150; i++) { const px = rnd() * W, py = rnd() * H, a = rnd() * 6.28, l = (8 + rnd() * 70) * e; x.strokeStyle = `rgba(245,238,220,${0.12 + rnd() * 0.35})`; x.lineWidth = (0.6 + rnd() * 1.6) * e; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.3) * l / 2, py + Math.sin(a + 0.3) * l / 2, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    },
    fuera15(x, W, H, roja, e) {   // mordiscos: falta un trozo de funda y se ve la carta de debajo, con el borde mordisqueado
      const rnd = _rnd15(roja ? 5 : 3), mord = [[0, 0.3, 0, 3], [1, 0.6, Math.PI, 4], [0.62, 1, -Math.PI / 2, 3], [0.3, 0, Math.PI / 2, 2]];
      mord.forEach(([fx, fy, ang, n]) => {
        x.save(); x.translate(fx * W, fy * H); x.rotate(ang);
        const p = new Path2D(), R0 = (26 + rnd() * 14) * e;
        for (let g = 0; g < n - 1; g++) {   // cada mordisco: un hueco con el borde festoneado por los dientes
          const oy = (g - (n - 2) / 2) * R0 * 1.5 + (rnd() - 0.5) * R0 * 0.4, Rg = R0 * (0.8 + rnd() * 0.45);
          p.moveTo(0, oy); p.arc(0, oy, Rg * 0.7, 0, 6.2832);
          for (let q = 0; q <= 9; q++) { const a = -1.45 + q / 9 * 2.9, rr3 = Rg * (0.3 + rnd() * 0.08), cx2 = Math.cos(a) * Rg * 0.78, cy2 = oy + Math.sin(a) * Rg * 0.78; p.moveTo(cx2 + rr3, cy2); p.arc(cx2, cy2, rr3, 0, 6.2832); }
        }
        x.strokeStyle = 'rgba(255,235,215,.35)'; x.lineWidth = 9 * e; x.stroke(p);   // el plástico cortado brilla un poco
        x.strokeStyle = 'rgba(45,22,8,.7)'; x.lineWidth = 4.5 * e; x.stroke(p);      // y tiene su grosor (los trazos de dentro los tapa el relleno)
        const g2 = x.createLinearGradient(0, 0, R0 * 1.3, 0); g2.addColorStop(0, '#f2eadb'); g2.addColorStop(1, '#ddd0b2'); x.fillStyle = g2; x.fill(p);
        x.save(); x.clip(p); x.fillStyle = 'rgba(120,90,50,.28)'; for (let i = 0; i < 60; i++) x.fillRect(rnd() * R0 * 1.4, (rnd() - 0.5) * R0 * n * 1.5, 2.4 * e, 0.7 * e);
        x.restore(); x.restore(); });
      // esquina doblada y pelada
      x.fillStyle = '#e6dcc6'; x.beginPath(); x.moveTo(W, H * 0.9); x.lineTo(W, H); x.lineTo(W * 0.86, H); x.closePath(); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(W, H * 0.9); x.lineTo(W * 0.86, H); x.lineTo(W * 0.9, H * 0.935); x.closePath(); x.fill();
    },
    brillo15: 0.35,
  },
  // ── Mágica: noche de nebulosas, sello arcano dorado con runas y una luna creciente ──
  magica: {
    nombre: 'Funda mágica', desc: 'Sello arcano dorado con runas, luna creciente y estrellas sobre una nebulosa', precio: 500, cond: [C9.legend(5)],
    var: { azul: { fondo: ['#3d2c9a', '#07041f'], neb: ['90,60,220', '30,110,220', '150,60,200'] }, rojo: { fondo: ['#9a1d62', '#1e030e'], neb: ['220,40,120', '240,110,60', '160,30,160'] } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 31 : 29); _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.save(); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { const cx = rnd() * W, cy = rnd() * H, r = (80 + rnd() * 140) * e, g = x.createRadialGradient(cx, cy, 0, cx, cy, r), c = V.neb[i % 3]; g.addColorStop(0, `rgba(${c},.22)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,${230 + rnd() * 25 | 0},${200 + rnd() * 55 | 0},${0.3 + rnd() * 0.7})`; x.beginPath(); x.arc(rnd() * W, rnd() * H, (0.4 + rnd() * 1.3) * e, 0, 6.28); x.fill(); }
      for (let i = 0; i < 14; i++) _brilla15(x, rnd() * W, rnd() * H, (6 + rnd() * 10) * e, 'rgba(255,244,210,.85)');
      x.restore();
      const cx = W / 2, cy = H * 0.45, oro = '#f3d58a';
      x.save(); x.shadowColor = 'rgba(255,214,120,.9)'; x.shadowBlur = 12 * e; x.strokeStyle = oro; x.fillStyle = oro;
      x.lineWidth = 3 * e; [0.36, 0.335].forEach(r => { x.beginPath(); x.arc(cx, cy, W * r, 0, 6.28); x.stroke(); });
      x.lineWidth = 2 * e; [0.27, 0.15].forEach(r => { x.beginPath(); x.arc(cx, cy, W * r, 0, 6.28); x.stroke(); });
      // runas entre los dos anillos de fuera
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28, rq = W * 0.305; x.save(); x.translate(cx + Math.cos(a) * rq, cy + Math.sin(a) * rq); x.rotate(a + Math.PI / 2); const u = 7 * e; x.lineWidth = 1.8 * e; x.beginPath();
        const t = Math.floor(rnd() * 6); x.moveTo(0, -u); x.lineTo(0, u); if (t === 0) { x.moveTo(0, -u * 0.4); x.lineTo(u * 0.7, -u); } else if (t === 1) { x.moveTo(-u * 0.6, -u * 0.6); x.lineTo(u * 0.6, 0); } else if (t === 2) { x.moveTo(0, 0); x.lineTo(u * 0.6, -u * 0.5); x.lineTo(u * 0.6, u * 0.5); } else if (t === 3) { x.moveTo(-u * 0.6, u); x.lineTo(u * 0.6, -u); } else if (t === 4) { x.moveTo(-u * 0.6, -u * 0.2); x.lineTo(0, -u * 0.8); x.lineTo(u * 0.6, -u * 0.2); } else { x.moveTo(-u * 0.5, 0); x.lineTo(u * 0.5, 0); x.moveTo(u * 0.5, -u * 0.5); x.lineTo(u * 0.5, u * 0.5); }
        x.stroke(); x.restore(); }
      // dos triángulos entrelazados
      x.lineWidth = 2.2 * e; [-Math.PI / 2, Math.PI / 2].forEach(a0 => { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = a0 + i * 2.094; x.lineTo(cx + Math.cos(a) * W * 0.27, cy + Math.sin(a) * W * 0.27); } x.stroke(); });
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * 1.047; x.beginPath(); x.arc(cx + Math.cos(a) * W * 0.27, cy + Math.sin(a) * W * 0.27, 5 * e, 0, 6.28); x.fill(); }
      // luna creciente con su estrella
      x.save(); x.beginPath(); x.rect(0, 0, W, H); x.arc(cx + W * 0.05, cy - W * 0.025, W * 0.092, 0, 6.28); x.clip('evenodd'); x.beginPath(); x.arc(cx, cy, W * 0.11, 0, 6.28); x.fill(); x.restore();
      _estrella(x, cx + W * 0.06, cy - W * 0.005, W * 0.035); x.fill();
      x.restore();
    },
    letrero15: roja => ({ glow: 'rgba(255,214,120,.9)' }),
  },
  // ── Del futuro: rejilla, circuitos y un visor holográfico de neón ──
  futuro: {
    nombre: 'Funda del futuro', desc: 'Circuitos, rejilla y un visor holográfico de neón', precio: 600, cond: [C9.ia(10)],
    var: { azul: { fondo: ['#0d2148', '#02040c'], neon: '#29e6ff', neon2: '#8a6cff', rgb: '41,230,255' }, rojo: { fondo: ['#3a0820', '#06010a'], neon: '#ff3d7a', neon2: '#ffae3d', rgb: '255,61,122' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 43 : 41); _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.strokeStyle = `rgba(${V.rgb},.12)`; x.lineWidth = 1 * e; const s = 22 * e;
      for (let j = -1; j < H / (s * 1.5) + 1; j++) for (let i = -1; i < W / (s * 1.732) + 1; i++) { const cx = i * s * 1.732 + (j % 2) * s * 0.866, cy = j * s * 1.5; x.beginPath(); for (let q = 0; q <= 6; q++) { const a = Math.PI / 6 + q * Math.PI / 3; x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } x.stroke(); }
      x.save(); x.shadowColor = V.neon; x.shadowBlur = 8 * e;
      for (let i = 0; i < 34; i++) { let px = rnd() * W, py = rnd() * H, d = Math.floor(rnd() * 4); x.strokeStyle = rnd() < 0.6 ? `rgba(${V.rgb},.55)` : V.neon2 + '88'; x.lineWidth = 1.6 * e; x.beginPath(); x.moveTo(px, py);
        for (let n = 0; n < 5; n++) { const l = (20 + rnd() * 50) * e; if (rnd() < 0.5) { px += [l, 0, -l, 0][d]; py += [0, l, 0, -l][d]; } else { px += [l, l, -l, -l][d] * 0.7; py += [l, -l, l, -l][d] * 0.7; } x.lineTo(px, py); d = (d + (rnd() < 0.5 ? 1 : 3)) % 4; }
        x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(px, py, 3 * e, 0, 6.28); x.fill(); }
      // visor holográfico
      const cx = W / 2, cy = H * 0.45;
      x.strokeStyle = V.neon; x.lineWidth = 3 * e; x.shadowBlur = 16 * e;
      [[0.3, 0.2, 2.6], [0.3, 3.4, 5.9], [0.25, -0.6, 1.2], [0.25, 1.7, 4.4]].forEach(([r, a0, a1]) => { x.beginPath(); x.arc(cx, cy, W * r, a0, a1); x.stroke(); });
      x.lineWidth = 1.5 * e; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.28, r0 = W * 0.33, r1 = W * (i % 5 ? 0.345 : 0.36); x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); }
      x.strokeStyle = V.neon2; x.lineWidth = 2.5 * e; x.beginPath(); for (let q = 0; q <= 6; q++) { const a = q * Math.PI / 3; x.lineTo(cx + Math.cos(a) * W * 0.17, cy + Math.sin(a) * W * 0.17); } x.stroke();
      x.fillStyle = `rgba(${V.rgb},.12)`; x.fill();
      x.fillStyle = '#fff'; x.shadowColor = V.neon; x.shadowBlur = 18 * e; x.font = `700 ${Math.round(W * 0.11)}px 'Courier New', monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CdC', cx, cy + 2 * e);
      // esquinas de visor
      x.strokeStyle = V.neon; x.lineWidth = 3 * e; const c = 26 * e;
      [[W * 0.12, H * 0.09, 1, 1], [W * 0.88, H * 0.09, -1, 1], [W * 0.12, H * 0.91, 1, -1], [W * 0.88, H * 0.91, -1, -1]].forEach(([px, py, sx, sy]) => { x.beginPath(); x.moveTo(px, py + sy * c); x.lineTo(px, py); x.lineTo(px + sx * c, py); x.stroke(); });
      x.restore();
      x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 4 * e) x.fillRect(0, y, W, 1.4 * e);
    },
    letrero15: roja => { const V = FUNDAS15.futuro.var[roja ? 'rojo' : 'azul']; return { texto: 'CLUB·DE·CAMPO', font: `700 ${Math.round(W15(0.066))}px 'Courier New', monospace`, col: '#eaffff', glow: V.neon, font2: `700 ${Math.round(W15(0.04))}px 'Courier New', monospace` }; },
  },
  // ── Edad Media: pergamino iluminado con cenefa trenzada y el castillo en el escudo ──
  medieval: {
    nombre: 'Funda de la Edad Media', desc: 'Pergamino iluminado: cenefa trenzada, escudo con castillo y filacteria', precio: 400, cond: [C9.cap('c4')],
    var: { azul: { campo: '#1f3a8a', tinta: '#1f3a8a' }, rojo: { campo: '#9a1c1c', tinta: '#9a1c1c' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 53 : 51);
      _fondoRad15(x, W, H, '#f1e2b8', '#c49c5c', 0.45);
      noiseSpeckle(x, W, H, W * H / 18, 'rgba(255,250,230,A)', 'rgba(90,50,10,A)', 0.03, 0.1, 1.2);
      for (let i = 0; i < 10; i++) { const cx = rnd() * W, cy = rnd() * H, r = (20 + rnd() * 60) * e, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(120,80,30,.12)'); g.addColorStop(0.8, 'rgba(120,80,30,.06)'); g.addColorStop(1, 'rgba(120,80,30,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      // cenefa trenzada (dos cabos que se cruzan) entre dos filetes
      const x0 = W * 0.085, y0 = H * 0.065, x1 = W * 0.915, y1 = H * 0.935, b = 20 * e;
      x.fillStyle = V.campo; x.fillRect(x0, y0, x1 - x0, b); x.fillRect(x0, y1 - b, x1 - x0, b); x.fillRect(x0, y0, b, y1 - y0); x.fillRect(x1 - b, y0, b, y1 - y0);
      x.strokeStyle = '#e9c46a'; x.lineWidth = 2.4 * e;
      const trenza = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / (14 * e)), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
        [0, Math.PI].forEach(f => { x.beginPath(); for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6), o = Math.sin(t * n * Math.PI + f) * b * 0.3; x.lineTo(ax + ux * L * t + nx * o, ay + uy * L * t + ny * o); } x.stroke(); }); };
      trenza(x0 + b, y0 + b / 2, x1 - b, y0 + b / 2); trenza(x0 + b, y1 - b / 2, x1 - b, y1 - b / 2); trenza(x0 + b / 2, y0 + b, x0 + b / 2, y1 - b); trenza(x1 - b / 2, y0 + b, x1 - b / 2, y1 - b);
      x.strokeStyle = '#3a2208'; x.lineWidth = 1.5 * e; x.strokeRect(x0, y0, x1 - x0, y1 - y0); x.strokeRect(x0 + b, y0 + b, x1 - x0 - b * 2, y1 - y0 - b * 2);
      [[x0, y0], [x1 - b, y0], [x0, y1 - b], [x1 - b, y1 - b]].forEach(([px, py]) => { x.fillStyle = '#d6a940'; x.fillRect(px, py, b, b); x.fillStyle = V.campo; x.beginPath(); x.arc(px + b / 2, py + b / 2, b * 0.25, 0, 6.28); x.fill(); });
      // escudo con castillo
      const cx = W / 2, cy = H * 0.43, r = W * 0.25;
      const forma = () => { x.beginPath(); x.moveTo(cx - r * 0.82, cy - r * 0.9); x.lineTo(cx + r * 0.82, cy - r * 0.9); x.lineTo(cx + r * 0.82, cy + r * 0.05); x.quadraticCurveTo(cx + r * 0.78, cy + r * 0.78, cx, cy + r * 1.08); x.quadraticCurveTo(cx - r * 0.78, cy + r * 0.78, cx - r * 0.82, cy + r * 0.05); x.closePath(); };
      x.save(); x.shadowColor = 'rgba(60,30,0,.45)'; x.shadowBlur = 10 * e; x.shadowOffsetY = 4 * e; x.fillStyle = '#d6a940'; forma(); x.fill(); x.restore();
      x.save(); x.translate(cx, cy); x.scale(0.9, 0.9); x.translate(-cx, -cy); x.fillStyle = V.campo; forma(); x.fill();
      const g = x.createLinearGradient(cx, cy - r, cx, cy + r); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; forma(); x.fill(); x.restore();
      x.strokeStyle = '#5a3a0c'; x.lineWidth = 2.5 * e; forma(); x.stroke();
      const oro = '#f0c860', u = r * 0.12, bx = cx, by = cy + r * 0.35; x.fillStyle = oro; x.strokeStyle = '#5a3a0c'; x.lineWidth = 1.4 * e;
      const torre = (tx, ty, w, h) => { x.beginPath(); x.moveTo(tx - w / 2, ty); x.lineTo(tx - w / 2, ty - h); for (let i = 0; i < 3; i++) { const q = tx - w / 2 + i * w / 3; x.lineTo(q, ty - h - u * 0.5); x.lineTo(q + w / 6, ty - h - u * 0.5); x.lineTo(q + w / 6, ty - h); x.lineTo(q + w / 3, ty - h); } x.lineTo(tx + w / 2, ty); x.closePath(); x.fill(); x.stroke(); };
      torre(bx, by, u * 7, u * 3.2); torre(bx - u * 2.4, by - u * 3.2, u * 1.8, u * 1.6); torre(bx + u * 2.4, by - u * 3.2, u * 1.8, u * 1.6); torre(bx, by - u * 3.2, u * 2.2, u * 2.8);
      x.fillStyle = V.campo; x.beginPath(); x.moveTo(bx - u * 0.9, by); x.lineTo(bx - u * 0.9, by - u * 1.5); x.arc(bx, by - u * 1.5, u * 0.9, Math.PI, 0); x.lineTo(bx + u * 0.9, by); x.fill();
      [[-2.4, -3.9], [2.4, -3.9], [0, -4.6], [-2.2, -1.8], [2.2, -1.8]].forEach(([dx, dy]) => x.fillRect(bx + dx * u - u * 0.18, by + dy * u - u * 0.4, u * 0.36, u * 0.8));
      // filacteria para el letrero
      const fy = H * 0.8, fw = W * 0.74, fh = 50 * e;
      x.fillStyle = '#ead7a6'; x.strokeStyle = '#5a3a0c'; x.lineWidth = 2 * e;
      [-1, 1].forEach(s => { x.beginPath(); x.moveTo(W / 2 + s * fw / 2, fy - fh / 2 + 8 * e); x.lineTo(W / 2 + s * (fw / 2 + 26 * e), fy - fh / 2 + 6 * e); x.lineTo(W / 2 + s * (fw / 2 + 14 * e), fy + 4 * e); x.lineTo(W / 2 + s * (fw / 2 + 26 * e), fy + fh / 2 + 8 * e); x.lineTo(W / 2 + s * fw / 2, fy + fh / 2 + 8 * e); x.closePath(); x.fill(); x.stroke(); });
      x.beginPath(); x.moveTo(W / 2 - fw / 2, fy - fh / 2); x.quadraticCurveTo(W / 2, fy - fh / 2 - 12 * e, W / 2 + fw / 2, fy - fh / 2); x.lineTo(W / 2 + fw / 2, fy + fh / 2); x.quadraticCurveTo(W / 2, fy + fh / 2 - 12 * e, W / 2 - fw / 2, fy + fh / 2); x.closePath(); x.fill(); x.stroke();
    },
    letrero15: roja => ({ y: 0.795, col: '#2a1606', font: `${Math.round(W15(0.07))}px 'CdC Gothic', 'Old English Text MT', Georgia, serif`, colP: FUNDAS15.medieval.var[roja ? 'rojo' : 'azul'].tinta, yP: 0.875 }),
    borde15: '#d9c8a0',
  },
  // ── Pop de los 80: estilo Memphis (garabatos, triángulos, puntos) y un sol de casete ──
  pop80: {
    nombre: 'Funda pop de los 80', desc: 'Garabatos Memphis, triángulos y un sol de rayas con letras cromadas', precio: 300, cond: [C9.tratos(15)],
    var: { azul: { fondo: ['#2ec4d6', '#1660a8'], acento: '#ff4fa0' }, rojo: { fondo: ['#ff5fa8', '#a8165e'], acento: '#2ec4d6' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 63 : 61), cols = ['#ffe04a', '#ffffff', '#16161a', V.acento, '#7a5cff'];
      _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      // trama de puntos
      x.fillStyle = 'rgba(255,255,255,.28)'; for (let j = 0; j < H / (14 * e); j++) for (let i = 0; i < W / (14 * e); i++) if ((i + j) % 2 === 0) { x.beginPath(); x.arc(i * 14 * e, j * 14 * e, 1.8 * e, 0, 6.28); x.fill(); }
      for (let i = 0; i < 30; i++) { const px = rnd() * W, py = rnd() * H, c = cols[Math.floor(rnd() * cols.length)], t = Math.floor(rnd() * 5), s = (14 + rnd() * 26) * e; x.save(); x.translate(px, py); x.rotate(rnd() * 6.28); x.strokeStyle = x.fillStyle = c; x.lineWidth = 4 * e; x.lineCap = x.lineJoin = 'round';
        if (t === 0) { x.beginPath(); for (let q = 0; q <= 20; q++) x.lineTo(-s + q * s / 10, Math.sin(q * 0.9) * s * 0.25); x.stroke(); }
        else if (t === 1) { x.beginPath(); x.moveTo(0, -s * 0.6); x.lineTo(s * 0.55, s * 0.4); x.lineTo(-s * 0.55, s * 0.4); x.closePath(); rnd() < 0.5 ? x.fill() : x.stroke(); }
        else if (t === 2) { x.beginPath(); for (let q = 0; q <= 6; q++) x.lineTo(-s + q * s / 3, q % 2 ? -s * 0.25 : s * 0.25); x.stroke(); }
        else if (t === 3) { x.beginPath(); x.arc(0, 0, s * 0.35, 0, 6.28); rnd() < 0.5 ? x.fill() : x.stroke(); }
        else { x.fillRect(-s * 0.5, -s * 0.12, s, s * 0.24); }
        x.restore(); }
      // sol de rayas con sombra dura
      const cx = W / 2, cy = H * 0.44, r = W * 0.27;
      x.fillStyle = '#16161a'; x.beginPath(); x.arc(cx + 8 * e, cy + 8 * e, r, 0, 6.28); x.fill();
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.clip();
      const g = x.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#fff36a'); g.addColorStop(0.45, '#ff9a3c'); g.addColorStop(1, '#ff3d8a'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.fillStyle = V.fondo[1]; for (let i = 0; i < 6; i++) { const yy = cy + r * (0.05 + i * 0.17), hh = r * (0.03 + i * 0.022); x.fillRect(cx - r, yy, r * 2, hh); }
      // rejilla de suelo
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5 * e; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(cx + i * r * 0.08, cy + r * 0.55); x.lineTo(cx + i * r * 0.4, cy + r); x.stroke(); }
      x.restore();
      x.strokeStyle = '#16161a'; x.lineWidth = 5 * e; x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.stroke();
    },
    letrero15: roja => ({ font: `italic 900 ${Math.round(W15(0.082))}px 'Arial Black', Impact, sans-serif`, col: (x, W, H) => { const g = x.createLinearGradient(0, H * 0.8, 0, H * 0.86); g.addColorStop(0, '#ffffff'); g.addColorStop(0.48, '#b8c8e8'); g.addColorStop(0.52, '#3a4a78'); g.addColorStop(1, '#e0f0ff'); return g; }, trazo: '#16161a', trazoW: 6, sombra: FUNDAS15.pop80.var[roja ? 'rojo' : 'azul'].acento, font2: `italic 900 ${Math.round(W15(0.042))}px 'Arial Black', Impact, sans-serif`, colP: '#ffe04a' }),
    borde15: '#f4f0f8',
  },
  // ── Princesa rosa: encaje, corazones, purpurina y una tiara con gemas ──
  princesa: {
    nombre: 'Funda de princesa rosa', desc: 'Rosa con encaje, corazones, perlas y tiara con gemas', precio: 250, cond: [C9.sobres(5)],
    var: { azul: { fondo: ['#ffe0ee', '#f2a6c8'], acento: '#8f9cff', metal: ['#ffffff', '#b8c0d8', '#7a84a8'], gema: '#6aa8ff', letra: '#ffffff', trazo: '#a6508a' },
           rojo: { fondo: ['#ff7fb0', '#b01858'], acento: '#ffd36a', metal: ['#fff6c8', '#e8b84a', '#9a6a14'], gema: '#ff2a5a', letra: '#fff4c8', trazo: '#7a0a3a' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 73 : 71); _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.fillStyle = 'rgba(255,255,255,.22)'; for (let j = 0; j < 20; j++) for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * 40 * e, j * 38 * e, 4 * e, 0, 6.28); x.fill(); }
      for (let i = 0; i < 26; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.55)' : V.acento + 'aa'; _corazon15(x, rnd() * W, rnd() * H, (5 + rnd() * 9) * e); x.fill(); }
      for (let i = 0; i < 40; i++) _brilla15(x, rnd() * W, rnd() * H, (3 + rnd() * 7) * e, 'rgba(255,255,255,.9)');
      // encaje festoneado alrededor
      const x0 = W * 0.09, y0 = H * 0.07, x1 = W * 0.91, y1 = H * 0.93, s = 18 * e;
      x.fillStyle = 'rgba(255,255,255,.92)'; x.strokeStyle = V.trazo + '88'; x.lineWidth = 1.2 * e;
      const festón = (ax, ay, bx, by, nx, ny) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / s), ux = (bx - ax) / L, uy = (by - ay) / L, st = L / n; for (let i = 0; i < n; i++) { const px = ax + ux * st * (i + 0.5), py = ay + uy * st * (i + 0.5); x.beginPath(); x.arc(px, py, st * 0.55, Math.atan2(ny, nx) - Math.PI / 2, Math.atan2(ny, nx) + Math.PI / 2); x.fill(); x.stroke(); x.save(); x.fillStyle = V.fondo[1]; x.beginPath(); x.arc(px + nx * st * 0.22, py + ny * st * 0.22, st * 0.1, 0, 6.28); x.fill(); x.restore(); } };
      festón(x0, y0, x1, y0, 0, 1); festón(x0, y1, x1, y1, 0, -1); festón(x0, y0, x0, y1, 1, 0); festón(x1, y0, x1, y1, -1, 0);
      // corazón grande
      const cx = W / 2, cy = H * 0.5, hs = W * 0.2;
      x.save(); x.shadowColor = 'rgba(120,0,60,.35)'; x.shadowBlur = 14 * e; x.shadowOffsetY = 5 * e; const hg = x.createLinearGradient(cx - hs, cy - hs, cx + hs, cy + hs); hg.addColorStop(0, roja ? '#ffffff' : '#e6deff'); hg.addColorStop(1, roja ? '#ffb3d1' : '#9d8cf2'); x.fillStyle = hg; _corazon15(x, cx, cy, hs); x.fill(); x.restore();
      x.strokeStyle = V.metal[1]; x.lineWidth = 5 * e; _corazon15(x, cx, cy, hs); x.stroke(); x.strokeStyle = V.metal[0]; x.lineWidth = 1.5 * e; _corazon15(x, cx, cy, hs * 0.9); x.stroke();
      x.save(); x.globalAlpha = 0.55; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - hs * 0.45, cy - hs * 0.25, hs * 0.18, hs * 0.08, -0.7, 0, 6.28); x.fill(); x.restore();
      for (let i = 0; i < 7; i++) _brilla15(x, cx + (rnd() - 0.5) * hs * 1.6, cy + (rnd() - 0.3) * hs * 1.1, (4 + rnd() * 6) * e, 'rgba(255,255,255,.95)');
      // tiara
      const ty = cy - hs * 0.6, tw = hs * 1.6;
      const mg = x.createLinearGradient(0, ty - hs * 0.7, 0, ty + hs * 0.1); mg.addColorStop(0, V.metal[0]); mg.addColorStop(0.5, V.metal[1]); mg.addColorStop(1, V.metal[2]);
      x.fillStyle = mg; x.strokeStyle = V.metal[2]; x.lineWidth = 1.5 * e; x.beginPath(); x.moveTo(cx - tw / 2, ty);
      for (let i = 0; i <= 4; i++) { const px = cx - tw / 2 + i * tw / 4, pk = ty - hs * (i === 2 ? 0.62 : i % 2 ? 0.42 : 0.3); x.lineTo(px, pk); if (i < 4) x.lineTo(px + tw / 8, ty - hs * 0.14); }
      x.lineTo(cx + tw / 2, ty); x.quadraticCurveTo(cx, ty + hs * 0.14, cx - tw / 2, ty); x.fill(); x.stroke();
      for (let i = 0; i <= 4; i++) { const px = cx - tw / 2 + i * tw / 4, pk = ty - hs * (i === 2 ? 0.62 : i % 2 ? 0.42 : 0.3); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, pk - 4 * e, (i === 2 ? 6 : 4.5) * e, 0, 6.28); x.fill(); x.stroke(); }
      x.fillStyle = V.gema; x.beginPath(); x.moveTo(cx, ty - hs * 0.36); x.lineTo(cx + 9 * e, ty - hs * 0.2); x.lineTo(cx, ty - hs * 0.04); x.lineTo(cx - 9 * e, ty - hs * 0.2); x.closePath(); x.fill(); x.stroke();
      [-1, 1].forEach(sg => { x.beginPath(); x.arc(cx + sg * tw * 0.28, ty - hs * 0.12, 5 * e, 0, 6.28); x.fill(); x.stroke(); });
      _brilla15(x, cx + 6 * e, ty - hs * 0.3, 9 * e, '#fff');
      // collar de perlas
      for (let i = 0; i <= 18; i++) { const t = i / 18, px = cx - hs * 1.2 + t * hs * 2.4, py = cy + hs * 1.05 + Math.sin(t * Math.PI) * hs * 0.28, pg = x.createRadialGradient(px - 2 * e, py - 2 * e, 0, px, py, 6 * e); pg.addColorStop(0, '#fff'); pg.addColorStop(1, roja ? '#f0c0d0' : '#d8d0e8'); x.fillStyle = pg; x.beginPath(); x.arc(px, py, 5.5 * e, 0, 6.28); x.fill(); }
    },
    letrero15: roja => { const V = FUNDAS15.princesa.var[roja ? 'rojo' : 'azul']; return { y: 0.845, texto: 'Club de Campo', font: `italic 700 ${Math.round(W15(0.09))}px 'Segoe Script', 'Brush Script MT', 'Lucida Handwriting', cursive`, col: V.letra, trazo: V.trazo, trazoW: 5, font2: `700 ${Math.round(W15(0.04))}px Georgia, serif`, yP: 0.9 }; },
    borde15: '#fff0f6',
  },
  // ── Scout: tela caqui, cuerda con nudo, pañoleta y la flor de lis en una insignia bordada ──
  scout: {
    nombre: 'Funda scout', desc: 'Tela caqui, cuerda con nudo, pañoleta, insignias bordadas y la flor de lis', precio: 300, cond: [C9.cap('c3')],
    var: { azul: { pano: '#1f3f8a', ribete: '#ffd23a' }, rojo: { pano: '#b0302a', ribete: '#ffd23a' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 83 : 81);
      _fondoRad15(x, W, H, '#c4b07a', '#7f6c3a', 0.45);
      x.strokeStyle = 'rgba(60,45,15,.16)'; x.lineWidth = 1.2 * e; for (let i = -H; i < W; i += 5 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
      noiseSpeckle(x, W, H, W * H / 25, 'rgba(255,245,210,A)', 'rgba(40,30,0,A)', 0.03, 0.1, 1);
      // pañoleta (triángulo con ribete)
      x.fillStyle = V.pano; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W / 2, H * 0.2); x.closePath(); x.fill();
      x.strokeStyle = V.ribete; x.lineWidth = 6 * e; x.beginPath(); x.moveTo(0, H * 0.012); x.lineTo(W / 2, H * 0.2); x.lineTo(W, H * 0.012); x.stroke();
      // cuerda alrededor con nudo abajo
      const camino = []; const x0 = W * 0.09, y0 = H * 0.075, x1 = W * 0.91, y1 = H * 0.925;
      const seg = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / (7 * e)); for (let i = 0; i < n; i++) camino.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n, Math.atan2(by - ay, bx - ax)]); };
      seg(x0, y0, x1, y0); seg(x1, y0, x1, y1); seg(x1, y1, W / 2 + 34 * e, y1); seg(W / 2 - 34 * e, y1, x0, y1); seg(x0, y1, x0, y0);
      camino.forEach(([px, py, a], i) => { x.save(); x.translate(px, py); x.rotate(a + 0.7); x.fillStyle = i % 2 ? '#e8d6a8' : '#cdb680'; x.strokeStyle = '#6a5428'; x.lineWidth = 1 * e; x.beginPath(); x.ellipse(0, 0, 6 * e, 3.4 * e, 0, 0, 6.28); x.fill(); x.stroke(); x.restore(); });
      x.save(); x.translate(W / 2, y1); x.fillStyle = '#d9c48e'; x.strokeStyle = '#6a5428'; x.lineWidth = 2 * e;
      [-1, 1].forEach(s => { x.beginPath(); x.ellipse(s * 14 * e, 0, 20 * e, 10 * e, s * 0.35, 0, 6.28); x.fill(); x.stroke(); }); x.beginPath(); x.ellipse(0, 0, 9 * e, 12 * e, 0, 0, 6.28); x.fill(); x.stroke(); x.restore();
      // insignia central con la flor de lis
      const cx = W / 2, cy = H * 0.47, r = W * 0.22;
      x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 8 * e; x.shadowOffsetY = 3 * e; x.fillStyle = '#f4ead0'; x.beginPath(); x.arc(cx, cy, r * 1.08, 0, 6.28); x.fill(); x.restore();
      x.fillStyle = V.pano; x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2 * e; x.setLineDash([5 * e, 4 * e]); x.beginPath(); x.arc(cx, cy, r * 0.9, 0, 6.28); x.stroke(); x.setLineDash([]);
      _lis15(x, cx, cy + r * 0.05, r * 0.7, (() => { const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#fff2b8'); g.addColorStop(0.5, '#f2c94c'); g.addColorStop(1, '#b8860b'); return g; })(), '#5a3a0c');
      // insignias de mérito bordadas
      const ins = (px, py, fondo, dib) => { const q = W * 0.07; x.fillStyle = '#f4ead0'; x.beginPath(); x.arc(px, py, q * 1.12, 0, 6.28); x.fill(); x.fillStyle = fondo; x.beginPath(); x.arc(px, py, q, 0, 6.28); x.fill(); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.4 * e; x.setLineDash([3 * e, 3 * e]); x.beginPath(); x.arc(px, py, q * 0.86, 0, 6.28); x.stroke(); x.setLineDash([]); dib(px, py, q); };
      ins(W * 0.24, H * 0.27, '#2f6b3a', (px, py, q) => { x.fillStyle = '#f2e6c0'; x.beginPath(); x.moveTo(px, py - q * 0.55); x.lineTo(px + q * 0.6, py + q * 0.4); x.lineTo(px - q * 0.6, py + q * 0.4); x.closePath(); x.fill(); x.fillStyle = '#2f6b3a'; x.beginPath(); x.moveTo(px, py - q * 0.1); x.lineTo(px + q * 0.18, py + q * 0.4); x.lineTo(px - q * 0.18, py + q * 0.4); x.fill(); });
      ins(W * 0.76, H * 0.27, '#c25a12', (px, py, q) => { x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(px, py - q * 0.6); x.quadraticCurveTo(px + q * 0.5, py, px, py + q * 0.25); x.quadraticCurveTo(px - q * 0.5, py, px, py - q * 0.6); x.fill(); x.strokeStyle = '#5a3008'; x.lineWidth = 3 * e; x.beginPath(); x.moveTo(px - q * 0.5, py + q * 0.5); x.lineTo(px + q * 0.5, py + q * 0.3); x.moveTo(px + q * 0.5, py + q * 0.5); x.lineTo(px - q * 0.5, py + q * 0.3); x.stroke(); });
      ins(W * 0.24, H * 0.67, '#1f5a8a', (px, py, q) => { x.fillStyle = '#f2e6c0'; x.beginPath(); x.moveTo(px, py - q * 0.65); x.lineTo(px + q * 0.15, py); x.lineTo(px, py + q * 0.65); x.lineTo(px - q * 0.15, py); x.closePath(); x.fill(); x.fillStyle = '#ff5a4a'; x.beginPath(); x.moveTo(px, py - q * 0.65); x.lineTo(px + q * 0.15, py); x.lineTo(px - q * 0.15, py); x.fill(); x.fillStyle = '#f2e6c0'; x.beginPath(); x.moveTo(px - q * 0.6, py); x.lineTo(px, py + q * 0.12); x.lineTo(px + q * 0.6, py); x.lineTo(px, py - q * 0.12); x.fill(); });
      ins(W * 0.76, H * 0.67, '#6a4a22', (px, py, q) => { x.fillStyle = '#3f8a4a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(px, py - q * (0.62 - i * 0.28)); x.lineTo(px + q * (0.28 + i * 0.12), py - q * (0.25 - i * 0.28)); x.lineTo(px - q * (0.28 + i * 0.12), py - q * (0.25 - i * 0.28)); x.fill(); } x.fillStyle = '#3a2208'; x.fillRect(px - q * 0.07, py + q * 0.3, q * 0.14, q * 0.25); });
      x.fillStyle = '#3a2a10'; x.font = `700 ${Math.round(W * 0.034)}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('· SIEMPRE LISTOS ·', cx, cy + r * 1.32);
    },
    letrero15: roja => ({ col: '#3a2a10', font: `900 ${Math.round(W15(0.074))}px 'Arial Black', Impact, sans-serif`, sombra: 'rgba(255,245,210,.6)', colP: '#3a2a10' }),
    borde15: '#e6dcc0',
  },
  // ── Merengue: blanca impoluta con oro (y morada la de Personaje), balón y laurel ──
  madrid: {
    nombre: 'Funda merengue', desc: 'Blanca impoluta con oro y azul marino; la de Personaje, morada. Para los madridistas', precio: 350, cond: [C9.ia(4)],
    var: { azul: { fondo: ['#ffffff', '#dfe3ec'], linea: 'rgba(29,44,107,.07)', acento: '#1d2c6b', oro: '#c9a03a', letra: '#1d2c6b' }, rojo: { fondo: ['#5a2a86', '#1c0a2c'], linea: 'rgba(255,255,255,.06)', acento: '#ffffff', oro: '#e9c25a', letra: '#f6dc8a' } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul']; _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.strokeStyle = V.linea; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      // cuello de camiseta y franjas
      x.fillStyle = V.acento; x.beginPath(); x.moveTo(W * 0.3, 0); x.quadraticCurveTo(W / 2, H * 0.12, W * 0.7, 0); x.lineTo(W * 0.64, 0); x.quadraticCurveTo(W / 2, H * 0.085, W * 0.36, 0); x.closePath(); x.fill();
      x.fillStyle = V.oro; x.fillRect(0, H * 0.9, W, 6 * e); x.fillRect(0, H * 0.915, W, 2 * e);
      _marco15(x, W, H, V.oro, V.oro + '88');
      const cx = W / 2, cy = H * 0.46;
      _laurel15(x, cx, cy, W * 0.25, V.oro, roja ? '#6a4a10' : '#8a6a1a');
      _balon15(x, cx, cy, W * 0.16);
      x.fillStyle = V.oro; [-1, 0, 1].forEach(i => { _estrella(x, cx + i * W * 0.09, cy - W * 0.32 + Math.abs(i) * 6 * e, W * 0.03); x.fill(); });
    },
    letrero15: roja => { const V = FUNDAS15.madrid.var[roja ? 'rojo' : 'azul']; return { col: V.letra, sombra: roja ? 'rgba(0,0,0,.4)' : 'rgba(201,160,58,.45)', colP: V.oro }; },
    borde15: '#f2f2f2',
  },
  // ── Azulgrana: rayas azules y granas, ribete dorado y el balón en un medallón ──
  barca: {
    nombre: 'Funda azulgrana', desc: 'A rayas azulgrana con el balón en un medallón dorado. Para los culés', precio: 350, cond: [C9.ia(4)],
    var: { azul: { a: '#0b4ea2', b: '#a3134a', ka: 1.45, kb: 0.75 }, rojo: { a: '#a3134a', b: '#0b4ea2', ka: 1.45, kb: 0.75 } },
    dibuja15(x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], uw = W / 9; let px = -uw * 0.3, i = 0;
      while (px < W) { const w = uw * (i % 2 ? V.kb : V.ka); x.fillStyle = i % 2 ? V.b : V.a; x.fillRect(px, 0, w + 1, H); px += w; i++; }
      const sg = x.createLinearGradient(0, 0, W, 0); [0, 0.25, 0.5, 0.75, 1].forEach((t, j) => sg.addColorStop(t, j % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.14)')); x.fillStyle = sg; x.fillRect(0, 0, W, H);
      const vg = x.createRadialGradient(W / 2, H * 0.45, W * 0.1, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,20,.45)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      _marco15(x, W, H, '#f2c94c', 'rgba(242,201,76,.5)');
      const cx = W / 2, cy = H * 0.46, r = W * 0.24;
      x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 12 * e; x.shadowOffsetY = 5 * e; x.fillStyle = '#f2c94c'; x.beginPath(); x.arc(cx, cy, r * 1.1, 0, 6.28); x.fill(); x.restore();
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.clip(); x.fillStyle = V.a; x.fillRect(cx - r, cy - r, r, r * 2); x.fillStyle = V.b; x.fillRect(cx, cy - r, r, r * 2); x.restore();
      x.strokeStyle = '#7a5a10'; x.lineWidth = 2 * e; x.beginPath(); x.arc(cx, cy, r * 1.1, 0, 6.28); x.stroke(); x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.stroke();
      _balon15(x, cx, cy, r * 0.62);
      x.fillStyle = '#f2c94c'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.32; _estrella(x, cx + Math.cos(a) * r * 1.32, cy + Math.sin(a) * r * 1.32, W * 0.022); x.fill(); }
    },
    letrero15: roja => ({ col: '#f2c94c', sombra: 'rgba(0,0,0,.45)' }),
    borde15: '#e8e4dc',
  },
};
let _W15 = 512; const W15 = f => _W15 * f;   // tamaños de letra relativos a la funda que se está pintando

function _funda15(k, W, H, variante) {
  const f = FUNDAS15[k], roja = variante === 'rojo', e = W / 512, R = W * 0.06; _W15 = W;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = f.borde15 || '#d8d4cc'; rr(x, 0, 0, W, H, R); x.fill();
  x.save(); rr(x, W * 0.035, H * 0.03, W * 0.93, H * 0.94, R * 0.7); x.clip();
  f.dibuja15(x, W, H, roja, e);
  const L = Object.assign({ y: 0.83, col: '#f0d48a', font: `${Math.round(W * 0.075)}px 'CdC Gothic', Georgia, serif`, texto: 'CLUB DE CAMPO' }, f.letrero15 ? f.letrero15(roja) : {});
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  const escribe = (t, y, font, col) => {
    x.font = font; let w = x.measureText(t).width; if (w > W * 0.78) { x.save(); x.translate(W / 2, y); x.scale(W * 0.78 / w, 1); x.translate(-W / 2, -y); }
    if (L.sombra) { x.fillStyle = L.sombra; x.fillText(t, W / 2 + 3 * e, y + 3 * e); }
    if (L.trazo) { x.strokeStyle = L.trazo; x.lineWidth = (L.trazoW || 4) * e; x.lineJoin = 'round'; x.strokeText(t, W / 2, y); }
    if (L.glow) { x.shadowColor = L.glow; x.shadowBlur = 14 * e; }
    x.fillStyle = typeof col === 'function' ? col(x, W, H) : col; x.fillText(t, W / 2, y); x.shadowColor = 'transparent';
    if (w > W * 0.78) x.restore();
  };
  escribe(L.texto, H * L.y, L.font, L.col);
  if (roja) escribe('★  PERSONAJE  ★', H * (L.yP || L.y + 0.055), L.font2 || `${Math.round(W * 0.042)}px 'CdC Gothic', Georgia, serif`, L.colP || (typeof L.col === 'function' ? '#f0d48a' : L.col));
  x.restore();
  if (f.encima15) f.encima15(x, W, H, roja, e);
  x.restore();
  if (f.fuera15) f.fuera15(x, W, H, roja, e);
  // brillo del plástico de la funda
  const k2 = f.brillo15 == null ? 1 : f.brillo15, b = x.createLinearGradient(0, 0, W, H);
  b.addColorStop(0.25, 'rgba(255,255,255,0)'); b.addColorStop(0.4, `rgba(255,255,255,${0.22 * k2})`); b.addColorStop(0.5, 'rgba(255,255,255,0)'); b.addColorStop(0.72, `rgba(255,255,255,${0.08 * k2})`); b.addColorStop(0.8, 'rgba(255,255,255,0)');
  x.fillStyle = b; rr(x, 0, 0, W, H, R); x.fill();
  x.strokeStyle = `rgba(255,255,255,${0.5 * k2})`; x.lineWidth = 3 * e; rr(x, 1.5, 1.5, W - 3, H - 3, R); x.stroke();
  return cv;
}
fundaCanvas = (o => function (k, W = 512, H = 716, variante = 'azul') { return FUNDAS15[k] ? _funda15(k, W, H, variante) : o.apply(this, arguments); })(fundaCanvas);
window.fundaCanvas = fundaCanvas;

// ── Registro: fundas, variantes y premios ──
{
  Object.entries(FUNDAS15).forEach(([k, f]) => {
    FUNDAS[k] = { nombre: f.nombre, desc: f.desc, precio: f.precio, cond: f.cond, v15: true };
    FUNDA_VAR[k] = { azul: { fondo: ['#23558A', '#0e2440'] }, rojo: { fondo: ['#B0302A', '#4a0e0a'] } };
    if (!PREMIOS.some(x => x.id === 'fu_' + k)) PREMIOS.push({ id: 'fu_' + k, tipo: 'funda', ref: k, nombre: f.nombre, desc: f.desc, precio: f.precio, cond: f.cond });
  });
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}
