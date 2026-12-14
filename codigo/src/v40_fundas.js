// ══════════════ v40 · FUNDAS MÁS DESEABLES: PRINCESAS DE CUENTO Y ESCUDOS PROPIOS DE FÚTBOL ══════════════
// Diseños propios del Club (no copian a nadie):
// - Princesa rosa: un espejo ornamentado con una escena de cuento dentro (cielo de atardecer, luna, castillo de piedra con
//   almenas en la colina) y tres princesas inventadas del Club, de espaldas, mirando el castillo: Olivia, Candela y Valeria.
// - Merengue y azulgrana: en lugar del balón suelto, un escudo propio de heráldica clásica con los colores de la
//   funda (azulgrana: escudo francés partido con un cabrío de oro, estrellas y el balón; merengue: escudo español con
//   jefe blanco, lucero de oro y punta azul —morada en la de Personaje— con el balón).

// ── Escudos ──
function _bisel40(x, path, s, oro) {   // borde de oro con relieve
  const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, oro[0]); g.addColorStop(0.35, oro[1]); g.addColorStop(0.55, oro[0]); g.addColorStop(1, oro[2]);
  x.lineJoin = 'round'; x.strokeStyle = g; x.lineWidth = s * 0.13; x.stroke(path);
  x.strokeStyle = 'rgba(40,24,4,.85)'; x.lineWidth = s * 0.025; x.stroke(path);
}
const ORO40 = ['#fff1b8', '#e2b23c', '#8a5a12'];
function _barniz40(x, P, s) {   // brillo de esmalte en diagonal, como un escudo bordado de lujo
  x.save(); x.clip(P); const g = x.createLinearGradient(-s, -s * 1.2, s * 0.6, s * 0.4);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.38, 'rgba(255,255,255,0)'); g.addColorStop(0.46, 'rgba(255,255,255,.32)'); g.addColorStop(0.52, 'rgba(255,255,255,.06)'); g.addColorStop(0.6, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(-s * 1.3, -s * 1.4, s * 2.6, s * 3); x.restore();
}
function _escudoAzulgrana40(x, cx, cy, s, e) {
  x.save(); x.translate(cx, cy);
  const P = new Path2D(); P.moveTo(-s, -1.02 * s); P.quadraticCurveTo(0, -1.2 * s, s, -1.02 * s); P.lineTo(s, 0.15 * s); P.bezierCurveTo(s, 0.75 * s, 0.45 * s, 1.08 * s, 0, 1.3 * s); P.bezierCurveTo(-0.45 * s, 1.08 * s, -s, 0.75 * s, -s, 0.15 * s); P.closePath();
  x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 16 * e; x.shadowOffsetY = 6 * e; x.fillStyle = '#000'; x.fill(P); x.restore();
  x.save(); x.clip(P);
  x.fillStyle = '#12306e'; x.fillRect(-s * 1.2, -s * 1.4, s * 1.2, s * 3); x.fillStyle = '#8e1238'; x.fillRect(0, -s * 1.4, s * 1.2, s * 3);   // partido: azul y grana
  const lg = x.createLinearGradient(-s, -s, s, s); lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = lg; x.fillRect(-s * 1.2, -s * 1.4, s * 2.4, s * 3);
  // cabrío de oro
  const cg = x.createLinearGradient(0, -0.4 * s, 0, 0.7 * s); cg.addColorStop(0, ORO40[0]); cg.addColorStop(0.5, ORO40[1]); cg.addColorStop(1, ORO40[2]);
  x.fillStyle = cg; x.beginPath(); x.moveTo(-s * 1.1, 0.42 * s); x.lineTo(0, -0.42 * s); x.lineTo(s * 1.1, 0.42 * s); x.lineTo(s * 1.1, 0.7 * s); x.lineTo(0, -0.14 * s); x.lineTo(-s * 1.1, 0.7 * s); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(60,36,4,.7)'; x.lineWidth = s * 0.02; x.stroke();
  // tres estrellas en el jefe
  [[-0.52, -0.68, 0.13], [0, -0.8, 0.17], [0.52, -0.68, 0.13]].forEach(([px, py, r]) => { x.fillStyle = cg; _estrella(x, px * s, py * s, r * s); x.fill(); x.strokeStyle = 'rgba(60,36,4,.6)'; x.lineWidth = s * 0.012; x.stroke(); });
  x.restore();
  _barniz40(x, P, s); _bisel40(x, P, s, ORO40);
  _balon15(x, 0, 0.62 * s, 0.3 * s);
  x.restore();
}
function _escudoMerengue40(x, cx, cy, s, e, roja) {
  x.save(); x.translate(cx, cy);
  const P = new Path2D(); P.moveTo(-s, -1.05 * s); P.lineTo(s, -1.05 * s); P.lineTo(s, 0.25 * s); P.arc(0, 0.25 * s, s, 0, Math.PI); P.closePath();
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 16 * e; x.shadowOffsetY = 6 * e; x.fillStyle = '#000'; x.fill(P); x.restore();
  x.save(); x.clip(P);
  const bg = x.createLinearGradient(0, -s, 0, 0); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#e6e9f0'); x.fillStyle = bg; x.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 1.15);   // jefe blanco
  const azul = roja ? ['#6e3aa0', '#2e0f50'] : ['#2a3d8a', '#101a48'];
  const pg = x.createLinearGradient(0, -0.05 * s, 0, 1.3 * s); pg.addColorStop(0, azul[0]); pg.addColorStop(1, azul[1]); x.fillStyle = pg; x.fillRect(-s * 1.2, -0.05 * s, s * 2.4, s * 1.5);   // punta azul (o morada)
  const cg = x.createLinearGradient(0, -0.15 * s, 0, 0.05 * s); cg.addColorStop(0, ORO40[0]); cg.addColorStop(0.5, ORO40[1]); cg.addColorStop(1, ORO40[2]);
  x.fillStyle = cg; x.fillRect(-s * 1.2, -0.13 * s, s * 2.4, 0.13 * s); x.strokeStyle = 'rgba(60,36,4,.55)'; x.lineWidth = s * 0.015; x.strokeRect(-s * 1.2, -0.13 * s, s * 2.4, 0.13 * s);   // faja de oro
  // lucero de ocho puntas en el jefe
  x.save(); x.translate(0, -0.6 * s); x.fillStyle = cg; x.beginPath();
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = (i % 2 ? 0.13 : (i % 4 ? 0.26 : 0.36)) * s; i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,36,4,.6)'; x.lineWidth = s * 0.014; x.stroke(); x.restore();
  // dos estrellitas plateadas a los lados de la punta
  [-0.62, 0.62].forEach(px => { x.fillStyle = 'rgba(255,255,255,.85)'; _estrella(x, px * s, 0.25 * s, 0.09 * s); x.fill(); });
  x.restore();
  _barniz40(x, P, s); _bisel40(x, P, s, ORO40);
  _balon15(x, 0, 0.52 * s, 0.32 * s);
  x.restore();
}

// ── Las princesas (de espaldas, mirando el castillo) ──
function _princesa40(x, cx, by, h, c, e) {
  const u = h;
  x.save(); x.translate(cx, by);
  x.fillStyle = 'rgba(40,0,40,.22)'; x.beginPath(); x.ellipse(0, 0, u * 0.42, u * 0.05, 0, 0, 6.28); x.fill();   // sombra en el suelo
  // falda de baile con cola
  const yw = -0.6 * u, falda = new Path2D();
  falda.moveTo(-0.08 * u, yw); falda.bezierCurveTo(-0.14 * u, yw + 0.22 * u, -0.42 * u, -0.22 * u, -0.4 * u + c.cola * u, 0);
  falda.quadraticCurveTo(0, 0.06 * u, 0.4 * u + c.cola * u, 0); falda.bezierCurveTo(0.42 * u, -0.22 * u, 0.14 * u, yw + 0.22 * u, 0.08 * u, yw); falda.closePath();
  const fg = x.createLinearGradient(-0.4 * u, 0, 0.4 * u, 0); fg.addColorStop(0, c.vestido[2]); fg.addColorStop(0.42, c.vestido[0]); fg.addColorStop(0.62, c.vestido[1]); fg.addColorStop(1, c.vestido[2]);
  x.fillStyle = fg; x.fill(falda);
  x.save(); x.clip(falda);
  for (let i = -5; i <= 5; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.12)'; x.lineWidth = 2.2 * e; x.beginPath(); x.moveTo(i * 0.012 * u, yw); x.quadraticCurveTo(i * 0.05 * u, -0.28 * u, i * 0.075 * u + c.cola * u * 0.5, 0.02 * u); x.stroke(); }   // pliegues
  if (c.falda === 'volantes') for (let k = 0; k < 3; k++) {   // volantes en capas
    const y = -0.4 * u + k * 0.14 * u, w = 0.2 * u + k * 0.08 * u, n = 7 + k * 2;
    x.fillStyle = k % 2 ? c.vestido[0] : c.vestido[1]; x.strokeStyle = c.adorno; x.lineWidth = 1.4 * e; x.beginPath(); x.moveTo(-w * 1.6, y - 0.05 * u);
    for (let i = 0; i < n; i++) { const a = -w + (i + 0.5) * 2 * w / n; x.arc(a, y, w / n, Math.PI, 0, true); }
    x.lineTo(w * 1.6, y - 0.05 * u); x.closePath(); x.globalAlpha = 0.55; x.fill(); x.globalAlpha = 1;
    x.beginPath(); for (let i = 0; i < n; i++) { const a = -w + (i + 0.5) * 2 * w / n; x.moveTo(a - w / n, y); x.arc(a, y, w / n, Math.PI, 0, true); } x.stroke();
  }
  if (c.falda === 'estrellas') { x.fillStyle = c.adorno; for (let i = 0; i < 18; i++) { const t = (i * 37 % 18) / 18, px = (t - 0.5) * 0.7 * u, py = -0.05 * u - ((i * 53) % 13) / 13 * 0.44 * u; _estrella(x, px, py, (1.6 + (i % 3)) * e); x.fill(); } }
  x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 16; i++) { const t = (i * 29 % 16) / 16, px = (t - 0.5) * 0.7 * u, py = -0.04 * u - ((i * 41) % 11) / 11 * 0.42 * u; x.beginPath(); x.arc(px, py, 1.2 * e, 0, 6.28); x.fill(); }   // purpurina
  x.restore();
  x.strokeStyle = c.adorno; x.lineWidth = 2.6 * e; x.beginPath(); x.moveTo(-0.4 * u + c.cola * u, 0); x.quadraticCurveTo(0, 0.06 * u, 0.4 * u + c.cola * u, 0); x.stroke();   // ribete del bajo
  x.strokeStyle = 'rgba(40,10,30,.35)'; x.lineWidth = 1 * e; x.stroke(falda);
  // brazos
  [-1, 1].forEach(sg => { x.fillStyle = c.piel; x.beginPath(); x.moveTo(sg * 0.085 * u, -0.8 * u); x.quadraticCurveTo(sg * 0.13 * u, -0.7 * u, sg * 0.11 * u, -0.57 * u); x.lineTo(sg * 0.085 * u, -0.57 * u); x.quadraticCurveTo(sg * 0.1 * u, -0.69 * u, sg * 0.06 * u, -0.79 * u); x.closePath(); x.fill(); });
  // cuerpo (espalda) con cordón y lazo en la cintura
  const cg = x.createLinearGradient(0, -0.82 * u, 0, yw); cg.addColorStop(0, c.vestido[0]); cg.addColorStop(1, c.vestido[1]);
  x.fillStyle = cg; x.beginPath(); x.moveTo(-0.08 * u, yw); x.lineTo(-0.095 * u, -0.79 * u); x.quadraticCurveTo(0, -0.81 * u, 0.095 * u, -0.79 * u); x.lineTo(0.08 * u, yw); x.closePath(); x.fill();
  x.strokeStyle = c.adorno; x.lineWidth = 1.2 * e; for (let i = 0; i < 4; i++) { const y = -0.77 * u + i * 0.045 * u; x.beginPath(); x.moveTo(-0.025 * u, y); x.lineTo(0.025 * u, y + 0.04 * u); x.moveTo(0.025 * u, y); x.lineTo(-0.025 * u, y + 0.04 * u); x.stroke(); }
  x.fillStyle = c.adorno; x.beginPath(); x.ellipse(-0.035 * u, yw + 0.01 * u, 0.04 * u, 0.018 * u, -0.3, 0, 6.28); x.ellipse(0.035 * u, yw + 0.01 * u, 0.04 * u, 0.018 * u, 0.3, 0, 6.28); x.fill();
  [-1, 1].forEach(sg => { x.fillStyle = c.vestido[0]; x.beginPath(); x.ellipse(sg * 0.1 * u, -0.79 * u, 0.045 * u, 0.032 * u, sg * 0.4, 0, 6.28); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1 * e; x.stroke(); });   // mangas abullonadas
  if (c.capa) {   // capa de tul con estrellitas
    const cp = new Path2D(); cp.moveTo(-0.11 * u, -0.8 * u); cp.quadraticCurveTo(0, -0.84 * u, 0.11 * u, -0.8 * u); cp.bezierCurveTo(0.2 * u, -0.6 * u, 0.24 * u, -0.38 * u, 0.3 * u + c.cola * u, -0.12 * u);
    cp.quadraticCurveTo(0.02 * u, -0.08 * u, -0.28 * u + c.cola * u, -0.14 * u); cp.bezierCurveTo(-0.22 * u, -0.38 * u, -0.2 * u, -0.6 * u, -0.11 * u, -0.8 * u); cp.closePath();
    const kg = x.createLinearGradient(0, -0.8 * u, 0, -0.1 * u); kg.addColorStop(0, 'rgba(255,255,255,.55)'); kg.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = kg; x.fill(cp);
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1 * e; x.stroke(cp);
    x.save(); x.clip(cp); for (let i = 0; i < 12; i++) _brilla15(x, ((i * 31 % 12) / 12 - 0.5) * 0.4 * u, -0.72 * u + ((i * 17) % 12) / 12 * 0.58 * u, 2.6 * e, 'rgba(255,255,255,.95)'); x.restore();
  }
  x.fillStyle = c.piel; x.fillRect(-0.022 * u, -0.86 * u, 0.044 * u, 0.06 * u);   // cuello
  const hy = -0.91 * u, hr = 0.07 * u, pg = x.createLinearGradient(0, hy - hr, 0, hy + hr); pg.addColorStop(0, c.pelo[1]); pg.addColorStop(1, c.pelo[0]);
  x.fillStyle = pg;
  if (c.peinado === 'rizos') {   // melena de rizos con mucho volumen
    for (let i = 0; i < 16; i++) { const a = -Math.PI * 1.05 + i * (Math.PI * 1.1 / 15), r = hr * (1.05 + 0.12 * Math.sin(i * 2.3)); x.beginPath(); x.arc(Math.cos(a) * r * 1.1, hy + Math.sin(a) * r * 0.95 + hr * 0.45, hr * 0.5, 0, 6.28); x.fill(); }
    for (let i = 0; i < 7; i++) { x.beginPath(); x.arc((i - 3) * hr * 0.42, hy + hr * (1.05 + (i % 2) * 0.25), hr * 0.42, 0, 6.28); x.fill(); }
    x.strokeStyle = c.pelo[1]; x.lineWidth = 1 * e; for (let i = 0; i < 10; i++) { const a = i * 0.63; x.beginPath(); x.arc(Math.cos(a) * hr * 0.9, hy + hr * 0.4 + Math.sin(a) * hr * 0.7, hr * 0.22, 0, 4.2); x.stroke(); }
  }
  if (c.peinado === 'trenza') {   // trenza larga por la espalda
    for (let i = 0; i < 8; i++) { const y = hy + hr * 0.6 + i * 0.045 * u, w = hr * (0.62 - i * 0.035); x.beginPath(); x.ellipse((i % 2 ? 1 : -1) * w * 0.12, y, w, 0.03 * u, (i % 2 ? 0.35 : -0.35), 0, 6.28); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 0.8 * e; x.stroke(); }
    x.fillStyle = c.adorno; x.beginPath(); x.arc(0, hy + hr * 0.6 + 8.2 * 0.045 * u, 0.018 * u, 0, 6.28); x.fill();
  }
  x.fillStyle = pg; x.beginPath(); x.arc(0, hy, hr, 0, 6.28); x.fill();   // la cabeza, de espaldas
  if (c.peinado === 'coleta') {   // coleta alta con lazo
    x.fillStyle = pg; x.beginPath(); x.moveTo(-hr * 0.3, hy - hr * 0.55); x.bezierCurveTo(-hr * 1.1, hy + hr * 0.8, hr * 0.9, hy + hr * 1.6, -hr * 0.2, -0.7 * u);
    x.bezierCurveTo(hr * 1.6, hy + hr * 1.7, hr * 0.9, hy + hr * 0.4, hr * 0.3, hy - hr * 0.55); x.closePath(); x.fill();
    x.strokeStyle = c.pelo[1]; x.lineWidth = 1 * e; x.beginPath(); x.moveTo(0, hy - hr * 0.3); x.bezierCurveTo(-hr * 0.5, hy + hr * 0.9, hr * 0.6, hy + hr * 1.5, 0, -0.71 * u); x.stroke();
    x.fillStyle = c.lazo || c.adorno; x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 0.8 * e;
    [-1, 1].forEach(sg => { x.beginPath(); x.moveTo(0, hy - hr * 0.5); x.quadraticCurveTo(sg * hr * 0.9, hy - hr * 1.15, sg * hr * 0.85, hy - hr * 0.25); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(0, hy - hr * 0.45); x.lineTo(sg * hr * 0.35, hy + hr * 0.45); x.lineTo(sg * hr * 0.15, hy + hr * 0.4); x.closePath(); x.fill(); });
    x.beginPath(); x.arc(0, hy - hr * 0.5, hr * 0.16, 0, 6.28); x.fill();
  }
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.2 * e; x.beginPath(); x.arc(-hr * 0.2, hy - hr * 0.1, hr * 0.7, 3.6, 4.6); x.stroke();   // brillo del pelo
  if (c.corona === 'flores') {   // corona de flores
    const fl = ['#fff4fa', c.adorno, '#ffd1e3', '#fff6b8'];
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14), px = Math.cos(a) * hr * 1.02, py = hy + Math.sin(a) * hr * 0.92;
      x.fillStyle = fl[i % 4]; for (let k = 0; k < 5; k++) { const b = k * 1.2566; x.beginPath(); x.arc(px + Math.cos(b) * hr * 0.12, py + Math.sin(b) * hr * 0.12, hr * 0.1, 0, 6.28); x.fill(); }
      x.fillStyle = '#ffcf4a'; x.beginPath(); x.arc(px, py, hr * 0.07, 0, 6.28); x.fill(); }
    x.fillStyle = '#7fbf7a'; [-1, 1].forEach(sg => { x.beginPath(); x.ellipse(sg * hr * 1.02, hy + hr * 0.05, hr * 0.16, hr * 0.06, sg * 1.2, 0, 6.28); x.fill(); });
  } else {   // tiara pequeña
    const ty = hy - hr * 0.82, tg = x.createLinearGradient(0, ty - hr * 0.5, 0, ty + hr * 0.1); tg.addColorStop(0, c.tiara[0]); tg.addColorStop(1, c.tiara[1]);
    x.fillStyle = tg; x.beginPath(); x.moveTo(-hr * 0.85, ty);
    [[-0.55, -0.35], [-0.3, -0.12], [0, -0.55], [0.3, -0.12], [0.55, -0.35], [0.85, 0]].forEach(([px, py]) => x.lineTo(px * hr, ty + py * hr)); x.quadraticCurveTo(0, ty + 0.18 * hr, -hr * 0.85, ty); x.fill();
    x.fillStyle = c.gema; x.beginPath(); x.arc(0, ty - 0.28 * hr, 0.11 * hr, 0, 6.28); x.fill();
    _brilla15(x, hr * 0.15, ty - 0.6 * hr, 4 * e, 'rgba(255,255,255,.95)');
  }
  x.restore();
}
// Tres princesas del Club, inventadas: Olivia (coleta con lazo), Candela (rizos y corona de flores) y Valeria (trenza y capa de tul).
// En la funda normal y en la de Personaje llevan vestidos de gala distintos.
const _P40 = {
  olivia: { piel: '#f2c9ad', pelo: ['#5a3018', '#9a5e34'], peinado: 'coleta', corona: 'tiara', tiara: ['#ffffff', '#a8b0cc'], cola: -0.06 },
  candela: { piel: '#9a6244', pelo: ['#1a100c', '#4a3226'], peinado: 'rizos', corona: 'flores', cola: 0 },
  valeria: { piel: '#e8bc98', pelo: ['#120c10', '#3a2a34'], peinado: 'trenza', corona: 'tiara', tiara: ['#fff6c8', '#d9a83a'], capa: true, cola: 0.06 },
};
const PRINCESAS40 = {
  azul: [
    Object.assign({}, _P40.olivia, { vestido: ['#e6dcff', '#b9a4f2', '#7a62c8'], adorno: '#ffffff', lazo: '#ff8ab8', falda: 'estrellas', gema: '#7ad0ff' }),
    Object.assign({}, _P40.candela, { vestido: ['#ffd6c4', '#ff9478', '#d0583e'], adorno: '#ffe9a8', falda: 'volantes' }),
    Object.assign({}, _P40.valeria, { vestido: ['#fff3e6', '#f2d2c4', '#c49a8c'], adorno: '#e2b84a', falda: '', gema: '#ff5a8a' }),
  ],
  rojo: [
    Object.assign({}, _P40.olivia, { vestido: ['#c84a6a', '#8a1438', '#4a0820'], adorno: '#ffd36a', lazo: '#ffd36a', falda: 'estrellas', tiara: ['#fff6c8', '#d9a83a'], gema: '#ff3a5a' }),
    Object.assign({}, _P40.candela, { vestido: ['#6a8ae8', '#2a3e9a', '#121c5a'], adorno: '#dfe6ff', falda: 'volantes' }),
    Object.assign({}, _P40.valeria, { vestido: ['#ffffff', '#f2e6dc', '#c8b2a6'], adorno: '#ffd36a', falda: '', gema: '#ff3a5a' }),
  ],
};
function _escenaPrincesas40(x, W, H, roja, e) {
  const cx = W / 2, cy = H * 0.45, rx = W * 0.37, ry = H * 0.335;
  const esp = new Path2D(); esp.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
  x.save(); x.shadowColor = roja ? 'rgba(90,0,40,.55)' : 'rgba(120,40,110,.45)'; x.shadowBlur = 18 * e; x.shadowOffsetY = 6 * e; x.fillStyle = '#000'; x.fill(esp); x.restore();
  x.save(); x.clip(esp);
  // cielo al atardecer, estrellas y luna
  const cielo = x.createLinearGradient(0, cy - ry, 0, cy + ry * 0.4);
  (roja ? [['#2a0626', 0], ['#7a1250', 0.45], ['#ff7aa8', 0.85], ['#ffc2a0', 1]] : [['#3e2c86', 0], ['#8a62c8', 0.45], ['#ffb0d4', 0.85], ['#ffe0cc', 1]]).forEach(([c, t]) => cielo.addColorStop(t, c));
  x.fillStyle = cielo; x.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const rnd = _rnd15(roja ? 404 : 402);
  for (let i = 0; i < 46; i++) { const px = cx - rx + rnd() * rx * 2, py = cy - ry + rnd() * ry * 0.9, r = (0.6 + rnd() * 1.6) * e; x.fillStyle = `rgba(255,255,255,${0.5 + rnd() * 0.5})`; x.beginPath(); x.arc(px, py, r, 0, 6.28); x.fill(); }
  for (let i = 0; i < 6; i++) _brilla15(x, cx - rx * 0.8 + rnd() * rx * 1.6, cy - ry * 0.9 + rnd() * ry * 0.6, (4 + rnd() * 5) * e, 'rgba(255,255,255,.95)');
  const mx = cx + rx * 0.42, my = cy - ry * 0.62, mr = rx * 0.16;
  x.save(); x.shadowColor = 'rgba(255,250,220,.9)'; x.shadowBlur = 22 * e; x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(mx, my, mr, 0, 6.28); x.fill(); x.restore();
  x.fillStyle = roja ? '#6a1046' : '#7a58c0'; x.beginPath(); x.arc(mx + mr * 0.45, my - mr * 0.25, mr * 0.9, 0, 6.28); x.fill();   // luna creciente
  // colinas y castillo de piedra, con almenas, como los de Castilla
  const lejos = roja ? '#b83a78' : '#b58ad8', cerca = roja ? '#5a0a30' : '#5a3a8a';
  x.fillStyle = lejos; x.beginPath(); x.moveTo(cx - rx, cy + ry * 0.2); x.bezierCurveTo(cx - rx * 0.4, cy - ry * 0.02, cx + rx * 0.2, cy + ry * 0.05, cx + rx, cy + ry * 0.12); x.lineTo(cx + rx, cy + ry); x.lineTo(cx - rx, cy + ry); x.fill();
  const kx = cx - rx * 0.05, ky = cy + ry * 0.05, ku = rx * 0.5, pie = roja ? '#ffe4d8' : '#f6e6dc', som = roja ? '#e6b0a4' : '#d8c0cc', luz = '#ffd56a';
  const almenas = (x0, x1, y, m) => { const n = Math.max(3, Math.round((x1 - x0) / (m * 1.6))), w = (x1 - x0) / (n * 2 - 1); for (let i = 0; i < n; i++) x.fillRect(x0 + i * 2 * w, y - m, w, m); };
  const bloque = (x0, x1, top, sombra) => { x.fillStyle = pie; x.fillRect(x0, top, x1 - x0, ky - top); x.fillStyle = som; x.fillRect(x1 - (x1 - x0) * sombra, top, (x1 - x0) * sombra, ky - top); x.fillStyle = pie; almenas(x0 - 1 * e, x1 + 1 * e, top, 0.06 * ku); };
  const ventana = (px, py, w, hh) => { x.fillStyle = luz; x.beginPath(); x.moveTo(px - w / 2, py + hh); x.lineTo(px - w / 2, py + w / 2); x.arc(px, py + w / 2, w / 2, Math.PI, 0); x.lineTo(px + w / 2, py + hh); x.closePath(); x.fill(); };
  bloque(kx - 0.8 * ku, kx + 0.8 * ku, ky - 0.36 * ku, 0.12);   // muralla
  [-0.86, 0.86].forEach(p => { bloque(kx + p * ku - 0.13 * ku, kx + p * ku + 0.13 * ku, ky - 0.62 * ku, 0.35); ventana(kx + p * ku, ky - 0.5 * ku, 0.05 * ku, 0.08 * ku); });   // torres de los extremos
  [-0.42, 0.42].forEach(p => { bloque(kx + p * ku - 0.11 * ku, kx + p * ku + 0.11 * ku, ky - 0.56 * ku, 0.35); });   // cubos de la muralla
  bloque(kx - 0.24 * ku, kx + 0.24 * ku, ky - 1.06 * ku, 0.3);   // la torre del homenaje
  [-1, 1].forEach(sg => { const gx = kx + sg * 0.24 * ku; x.fillStyle = pie; x.beginPath(); x.moveTo(gx - 0.06 * ku, ky - 1.0 * ku); x.lineTo(gx + 0.06 * ku, ky - 1.0 * ku); x.lineTo(gx + 0.04 * ku, ky - 0.86 * ku); x.lineTo(gx, ky - 0.82 * ku); x.lineTo(gx - 0.04 * ku, ky - 0.86 * ku); x.closePath(); x.fill(); almenas(gx - 0.065 * ku, gx + 0.065 * ku, ky - 1.0 * ku, 0.04 * ku); });   // garitas en las esquinas
  [[-0.1, -0.92], [0.1, -0.92], [0, -0.72]].forEach(([px, py]) => ventana(kx + px * ku, ky + py * ku, 0.06 * ku, 0.1 * ku));
  [-0.62, -0.2, 0.2, 0.62].forEach(p => ventana(kx + p * ku, ky - 0.25 * ku, 0.04 * ku, 0.06 * ku));
  x.strokeStyle = '#e8c86a'; x.lineWidth = 1.2 * e; x.beginPath(); x.moveTo(kx, ky - 1.12 * ku); x.lineTo(kx, ky - 1.42 * ku); x.stroke();   // el estandarte del Club en lo alto
  x.fillStyle = roja ? '#ffd36a' : '#ff7ab0'; x.beginPath(); x.moveTo(kx, ky - 1.42 * ku); x.quadraticCurveTo(kx + 0.14 * ku, ky - 1.4 * ku, kx + 0.26 * ku, ky - 1.34 * ku); x.lineTo(kx + 0.14 * ku, ky - 1.32 * ku); x.lineTo(kx + 0.22 * ku, ky - 1.26 * ku); x.quadraticCurveTo(kx + 0.1 * ku, ky - 1.28 * ku, kx, ky - 1.28 * ku); x.closePath(); x.fill();
  [-0.62, 0.62].forEach(p => { x.fillStyle = roja ? '#7a1846' : '#6a4aa0'; x.beginPath(); x.moveTo(kx + p * ku - 0.05 * ku, ky); x.lineTo(kx + p * ku - 0.05 * ku, ky - 0.08 * ku); x.arc(kx + p * ku, ky - 0.08 * ku, 0.05 * ku, Math.PI, 0); x.lineTo(kx + p * ku + 0.05 * ku, ky); x.fill(); });   // los portones
  // la colina de delante, con flores y luciérnagas
  x.fillStyle = cerca; x.beginPath(); x.moveTo(cx - rx, cy + ry * 0.42); x.bezierCurveTo(cx - rx * 0.3, cy + ry * 0.3, cx + rx * 0.3, cy + ry * 0.34, cx + rx, cy + ry * 0.48); x.lineTo(cx + rx, cy + ry); x.lineTo(cx - rx, cy + ry); x.fill();
  for (let i = 0; i < 26; i++) { const px = cx - rx + rnd() * rx * 2, py = cy + ry * (0.45 + rnd() * 0.5); x.fillStyle = ['#ffd1e8', '#fff3b0', '#d8c8ff'][i % 3]; x.beginPath(); x.arc(px, py, (1.2 + rnd() * 1.6) * e, 0, 6.28); x.fill(); }
  for (let i = 0; i < 10; i++) { const px = cx - rx * 0.9 + rnd() * rx * 1.8, py = cy + ry * (0.05 + rnd() * 0.4); x.save(); x.shadowColor = '#fff3a0'; x.shadowBlur = 8 * e; x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(px, py, 1.6 * e, 0, 6.28); x.fill(); x.restore(); }
  // las tres princesas
  const L = PRINCESAS40[roja ? 'rojo' : 'azul'], base = cy + ry * 0.93;
  _princesa40(x, cx - rx * 0.52, base - ry * 0.07, ry * 0.8, L[0], e);
  _princesa40(x, cx + rx * 0.52, base - ry * 0.05, ry * 0.84, L[2], e);
  _princesa40(x, cx, base, ry * 0.95, L[1], e);
  x.restore();
  // el marco del espejo, ornamentado
  const M = roja ? ['#fff6c8', '#e2b23c', '#8a5a12'] : ['#ffffff', '#c8cee6', '#7a84a8'];
  const mg = x.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); mg.addColorStop(0, M[0]); mg.addColorStop(0.35, M[1]); mg.addColorStop(0.55, M[0]); mg.addColorStop(1, M[2]);
  x.strokeStyle = mg; x.lineWidth = 11 * e; x.stroke(esp);
  x.strokeStyle = M[2]; x.lineWidth = 1.4 * e; x.beginPath(); x.ellipse(cx, cy, rx + 5.5 * e, ry + 5.5 * e, 0, 0, 6.28); x.stroke(); x.beginPath(); x.ellipse(cx, cy, rx - 5.5 * e, ry - 5.5 * e, 0, 0, 6.28); x.stroke();
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; x.fillStyle = i % 2 ? '#ffffff' : M[0]; x.beginPath(); x.arc(px, py, 2.1 * e, 0, 6.28); x.fill(); }   // perlas del marco
  // volutas y corazón con gema arriba y abajo
  [[-1, -1], [1, -1]].forEach(([sg]) => { x.strokeStyle = mg; x.lineWidth = 5 * e; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy - ry - 4 * e); x.bezierCurveTo(cx + sg * rx * 0.18, cy - ry - 26 * e, cx + sg * rx * 0.38, cy - ry - 6 * e, cx + sg * rx * 0.3, cy - ry + 8 * e); x.stroke(); });
  [[-1], [1]].forEach(([sg]) => { x.strokeStyle = mg; x.lineWidth = 5 * e; x.beginPath(); x.moveTo(cx, cy + ry + 4 * e); x.bezierCurveTo(cx + sg * rx * 0.2, cy + ry + 22 * e, cx + sg * rx * 0.4, cy + ry + 2 * e, cx + sg * rx * 0.32, cy + ry - 9 * e); x.stroke(); });
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 6 * e; x.fillStyle = mg; _corazon15(x, cx, cy - ry - 8 * e, 15 * e); x.fill(); x.restore();
  x.fillStyle = roja ? '#ff2a5a' : '#6aa8ff'; _corazon15(x, cx, cy - ry - 7 * e, 8 * e); x.fill(); _brilla15(x, cx - 3 * e, cy - ry - 12 * e, 5 * e, '#fff');
  [-1, 1].forEach(sg => { x.fillStyle = roja ? '#ff2a5a' : '#6aa8ff'; x.beginPath(); x.arc(cx + sg * rx, cy, 5 * e, 0, 6.28); x.fill(); x.strokeStyle = M[2]; x.lineWidth = 1.2 * e; x.stroke(); _brilla15(x, cx + sg * rx - 1.5 * e, cy - 2 * e, 3.5 * e, '#fff'); });
}

// ── Se cambian los dibujos (y lo que dicen) de las tres fundas ──
(function () {
  const F = typeof FUNDAS15 !== 'undefined' ? FUNDAS15 : null; if (!F) return;
  if (F.barca) {
    F.barca.desc = 'A rayas azulgrana, con el escudo propio del Club en oro: partido azul y grana, cabrío, estrellas y balón. Para los culés';
    F.barca.dibuja15 = function (x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], uw = W / 9; let px = -uw * 0.3, i = 0;
      while (px < W) { const w = uw * (i % 2 ? V.kb : V.ka); x.fillStyle = i % 2 ? V.b : V.a; x.fillRect(px, 0, w + 1, H); px += w; i++; }
      const sg = x.createLinearGradient(0, 0, W, 0); [0, 0.25, 0.5, 0.75, 1].forEach((t, j) => sg.addColorStop(t, j % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.14)')); x.fillStyle = sg; x.fillRect(0, 0, W, H);
      const vg = x.createRadialGradient(W / 2, H * 0.45, W * 0.1, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,20,.45)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      _marco15(x, W, H, '#f2c94c', 'rgba(242,201,76,.5)');
      const cx = W / 2, cy = H * 0.45, s = W * 0.22;
      x.save(); const halo = x.createRadialGradient(cx, cy, s * 0.4, cx, cy, s * 1.9); halo.addColorStop(0, 'rgba(255,230,150,.35)'); halo.addColorStop(1, 'rgba(255,230,150,0)'); x.fillStyle = halo; x.fillRect(0, 0, W, H); x.restore();
      _escudoAzulgrana40(x, cx, cy, s, e);
      x.fillStyle = '#f2c94c'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.3; _estrella(x, cx + Math.cos(a) * s * 1.72, cy - s * 0.05 + Math.sin(a) * s * 1.72, W * 0.022); x.fill(); }
    };
  }
  if (F.madrid) {
    F.madrid.desc = 'Blanca impoluta con oro y el escudo propio del Club: jefe blanco con lucero, faja de oro y balón; la de Personaje, morada. Para los madridistas';
    F.madrid.dibuja15 = function (x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul']; _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.strokeStyle = V.linea; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      x.fillStyle = V.acento; x.beginPath(); x.moveTo(W * 0.3, 0); x.quadraticCurveTo(W / 2, H * 0.12, W * 0.7, 0); x.lineTo(W * 0.64, 0); x.quadraticCurveTo(W / 2, H * 0.085, W * 0.36, 0); x.closePath(); x.fill();
      x.fillStyle = V.oro; x.fillRect(0, H * 0.9, W, 6 * e); x.fillRect(0, H * 0.915, W, 2 * e);
      _marco15(x, W, H, V.oro, V.oro + '88');
      const cx = W / 2, cy = H * 0.46;
      _laurel15(x, cx, cy + W * 0.02, W * 0.3, V.oro, roja ? '#6a4a10' : '#8a6a1a');
      _escudoMerengue40(x, cx, cy - W * 0.01, W * 0.2, e, roja);
      x.fillStyle = V.oro; [-1, 0, 1].forEach(i => { _estrella(x, cx + i * W * 0.09, cy - W * 0.36 + Math.abs(i) * 6 * e, W * 0.03); x.fill(); });
    };
  }
  if (F.princesa) {
    F.princesa.desc = 'Rosa con encaje y perlas, y un espejo de cuento: tres princesas mirando el castillo bajo la luna';
    F.princesa.dibuja15 = function (x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul'], rnd = _rnd15(roja ? 73 : 71); _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.fillStyle = 'rgba(255,255,255,.22)'; for (let j = 0; j < 20; j++) for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * 40 * e, j * 38 * e, 4 * e, 0, 6.28); x.fill(); }
      for (let i = 0; i < 22; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.55)' : V.acento + 'aa'; _corazon15(x, rnd() * W, rnd() * H, (5 + rnd() * 9) * e); x.fill(); }
      for (let i = 0; i < 40; i++) _brilla15(x, rnd() * W, rnd() * H, (3 + rnd() * 7) * e, 'rgba(255,255,255,.9)');
      // el encaje festoneado de siempre
      const x0 = W * 0.09, y0 = H * 0.07, x1 = W * 0.91, y1 = H * 0.93, s = 18 * e;
      x.fillStyle = 'rgba(255,255,255,.92)'; x.strokeStyle = V.trazo + '88'; x.lineWidth = 1.2 * e;
      const feston = (ax, ay, bx, by, nx, ny) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / s), ux = (bx - ax) / L, uy = (by - ay) / L, st = L / n; for (let i = 0; i < n; i++) { const px = ax + ux * st * (i + 0.5), py = ay + uy * st * (i + 0.5); x.beginPath(); x.arc(px, py, st * 0.5, Math.atan2(ny, nx) - Math.PI / 2 + Math.PI, Math.atan2(ny, nx) + Math.PI / 2 + Math.PI); x.fill(); x.stroke(); } };
      feston(x0, y0, x1, y0, 0, 1); feston(x0, y1, x1, y1, 0, -1); feston(x0, y0, x0, y1, 1, 0); feston(x1, y0, x1, y1, -1, 0);
      _escenaPrincesas40(x, W, H, roja, e);
    };
  }
  ['barca', 'madrid', 'princesa'].forEach(k => {   // la descripción, también en la tienda y en los premios
    if (!F[k]) return;
    if (typeof FUNDAS !== 'undefined' && FUNDAS[k]) FUNDAS[k].desc = F[k].desc;
    if (typeof PREMIO !== 'undefined' && PREMIO['fu_' + k]) PREMIO['fu_' + k].desc = F[k].desc;
    if (typeof PREMIOS !== 'undefined') PREMIOS.filter(p => p.id === 'fu_' + k).forEach(p => { p.desc = F[k].desc; });
  });
})();
