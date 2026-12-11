// ══════════════ v19 · GUIÑO POLÍTICO: TAPETES Y FUNDAS DEL PP, EL PSOE Y VOX, Y EL TAPETE DE ESPAÑA ══════════════
// Los logos son los que mandó Ser (assets19/logos, recortados a una máscara blanca para teñirlos del color que toque).
// Los tres partidos van igual: mismo tamaño de logo, mismo precio y mismo requisito.
// El tapete de España es la bandera en paño: tejido, costuras entre franjas, algún pliegue y el escudo bordado.

const _LG19 = {};
Object.entries(LOGOS19).forEach(([k, src]) => { const im = new Image(); im.onload = () => _refresca19(); im.src = src; _LG19[k] = im; });
function _refresca19() {   // cuando el logo ya está cargado, se rehacen los tapetes y fundas que lo usan
  try { Object.keys(_FELT_CACHE).forEach(c => { if (/:(pp|psoe|vox)$/.test(c)) delete _FELT_CACHE[c]; }); } catch (e) { }
  try { if (['pp', 'psoe', 'vox'].includes(tapeteActual()) && G && G.players) aplicarTapete(); } catch (e) { }
}
function _logo19(x, k, cx, cy, ancho, color, { alfa = 1, rot = 0, sombra = null } = {}) {
  const im = _LG19[k]; if (!im || !im.complete || !im.naturalWidth) return false;
  const w = Math.max(2, Math.round(ancho)), h = Math.max(2, Math.round(ancho * im.naturalHeight / im.naturalWidth));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const y = c.getContext('2d');
  y.drawImage(im, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = alfa;
  if (sombra) { x.shadowColor = sombra; x.shadowBlur = w * 0.02; x.shadowOffsetY = w * 0.012; }
  x.drawImage(c, -w / 2, -h / 2); x.restore();
  return true;
}
// hacia dónde mira quien juega: el logo y la bandera se leen al derecho desde tu sitio
function _giroTapete19() {
  try {
    if (!G || !G.players) return 0;
    const n = G.players.length, s = G.modo === 'ia' && G.humano >= 0 ? posAsiento(G.humano) : 0, za = ((s + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    return -za;
  } catch (e) { return 0; }
}
function _fieltro19(x, W, H, c0, c1, c2) {   // paño de mesa de juego: degradado, fibra y un leve rayado
  const g = x.createRadialGradient(W / 2, H / 2, W * 0.05, W / 2, H / 2, W * 0.53); g.addColorStop(0, c0); g.addColorStop(0.72, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  noiseSpeckle(x, W, H, (W * H) / 16, 'rgba(255,255,255,A)', 'rgba(0,0,0,A)', 0.02, 0.07, 1);
  for (let y = 0; y < H; y += 2) { x.fillStyle = `rgba(0,0,0,${0.015 + 0.01 * Math.sin(y * 0.9)})`; x.fillRect(0, y, W, 1); }
}
function _tinta19(x, W, H) {   // la impresión coge la textura del paño
  noiseSpeckle(x, W, H, (W * H) / 40, 'rgba(255,255,255,A)', 'rgba(0,0,0,A)', 0.015, 0.05, 1);
}
const _PARTIDO19 = {
  pp: { tap: ['#0d62b0', '#0a4f94', '#06315f'], logo: '#86dcfa', marca: a => `rgba(140,214,246,${a})`, ancho: 3.3 },
  psoe: { tap: ['#d8131f', '#b80d18', '#74060d'], logo: '#ffffff', marca: a => `rgba(255,232,232,${a})`, ancho: 2.6 },
  vox: { tap: ['#34925a', '#287a48', '#164a2a'], logo: '#ffffff', marca: a => `rgba(232,248,236,${a})`, ancho: 3.1 },
};
['pp', 'psoe', 'vox'].forEach(k => {
  const P = _PARTIDO19[k];
  TAP14[k] = {
    nombre: { pp: 'Tapete del PP', psoe: 'Tapete del PSOE', vox: 'Tapete de Vox' }[k], paleta: P.tap, marca: P.marca,
    fondo(x, W, H, kk) {
      _fieltro19(x, W, H, P.tap[0], P.tap[1], P.tap[2]);
      const rot = W < 600 ? 0 : _giroTapete19(), d = 0.45 * kk;   // un poco hacia ti desde el centro, para que el mazo no lo tape entero (en la vista previa, derecho)
      _logo19(x, k, W / 2 - Math.sin(rot) * d, H / 2 + Math.cos(rot) * d, P.ancho * kk, P.logo, { alfa: 0.95, rot });
      _tinta19(x, W, H);
    },
  };
  TAPETES[k] = P.tap;
});

// ── España: la bandera hecha tapete ──
const ROJO19 = '#ad1519', ORO19 = '#fabd00';
function _escudoEspana19(S) {   // el escudo de España dibujado en un lienzo de S×S (diseño sobre 600×600)
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.scale(S / 600, S / 600);
  const OR = '#e8b62c', ORo = '#7a5410', PL = '#f4f1ea', RO = '#c8102e', AZ = '#1f3f94', MO = '#7b2d82', VE = '#1d7a3a', TR = '#4a2c0a';
  const linea = (w = 2.2, c = ORo) => { x.lineWidth = w; x.strokeStyle = c; x.lineJoin = 'round'; x.lineCap = 'round'; };
  const oro = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.45, OR); g.addColorStop(1, '#a87818'); return g; };
  // ── olas bajo las columnas ──
  for (let i = 0; i < 4; i++) { x.beginPath(); for (let px = 70; px <= 530; px += 4) { const py = 506 + i * 9 + Math.sin(px / 14 + i) * 3; px === 70 ? x.moveTo(px, py) : x.lineTo(px, py); } x.lineWidth = 6; x.strokeStyle = i % 2 ? PL : '#3a6ab8'; x.stroke(); }
  // ── columnas de Hércules con coronas y la cinta PLVS VLTRA ──
  const columna = (cx, imperial) => {
    x.fillStyle = oro(cx - 30, 0, cx + 30, 0); x.fillRect(cx - 30, 478, 60, 22); linea(); x.strokeRect(cx - 30, 478, 60, 22);   // basa
    const g = x.createLinearGradient(cx - 18, 0, cx + 18, 0); g.addColorStop(0, '#cfc8bc'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#a8a196'); x.fillStyle = g;
    x.fillRect(cx - 18, 214, 36, 264); linea(2, '#5a5248'); x.strokeRect(cx - 18, 214, 36, 264);
    x.fillStyle = oro(cx - 28, 0, cx + 28, 0); x.fillRect(cx - 28, 196, 56, 18); linea(); x.strokeRect(cx - 28, 196, 56, 18);   // capitel
    // corona sobre la columna
    x.fillStyle = oro(cx - 26, 150, cx + 26, 196); x.beginPath(); x.moveTo(cx - 26, 196); x.lineTo(cx - 26, 172); x.quadraticCurveTo(cx - 14, 150, cx, 146); x.quadraticCurveTo(cx + 14, 150, cx + 26, 172); x.lineTo(cx + 26, 196); x.closePath(); x.fill(); linea(); x.stroke();
    if (imperial) { x.fillStyle = RO; x.beginPath(); x.ellipse(cx, 172, 16, 18, 0, Math.PI, 0); x.fill(); }
    [-14, 0, 14].forEach((dx, i) => { x.fillStyle = [RO, VE, RO][i]; x.beginPath(); x.ellipse(cx + dx, 188, 4, 5, 0, 0, 7); x.fill(); });
    x.fillStyle = oro(cx - 5, 126, cx + 5, 146); x.fillRect(cx - 2.5, 126, 5, 20); x.fillRect(cx - 8, 132, 16, 5);   // cruz
    // cinta roja en ese con el lema
    x.save(); x.translate(cx, 330); x.rotate(imperial ? -0.32 : 0.32);
    x.fillStyle = RO; x.beginPath(); x.moveTo(-52, -16); x.quadraticCurveTo(0, -26, 52, -16); x.lineTo(52, 16); x.quadraticCurveTo(0, 6, -52, 16); x.closePath(); x.fill(); linea(1.6, '#6a0a14'); x.stroke();
    x.fillStyle = OR; x.font = "bold 22px Georgia, 'Times New Roman', serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(imperial ? 'PLVS' : 'VLTRA', 0, -3);
    x.restore();
  };
  columna(112, true); columna(488, false);
  // ── el escudo ──
  const forma = () => { x.beginPath(); x.moveTo(188, 168); x.lineTo(412, 168); x.lineTo(412, 360); x.arc(300, 360, 112, 0, Math.PI); x.closePath(); };
  x.save(); forma(); x.clip();
  // 1.º Castilla: castillo de oro sobre gules
  x.fillStyle = RO; x.fillRect(188, 168, 112, 112);
  const torre = (tx, ty, w, h) => { x.fillStyle = oro(tx, ty, tx + w, ty + h); x.fillRect(tx, ty, w, h); for (let i = 0; i < 3; i++) x.fillRect(tx + i * w / 2.5, ty - 6, w / 5, 6); linea(1.6, TR); x.strokeRect(tx, ty, w, h); };
  torre(214, 232, 62, 36); torre(234, 202, 22, 30); torre(218, 214, 14, 18); torre(258, 214, 14, 18);
  x.fillStyle = AZ; x.beginPath(); x.moveTo(238, 268); x.lineTo(238, 252); x.arc(245, 252, 7, Math.PI, 0); x.lineTo(252, 268); x.fill();
  [[241, 210], [222, 220], [262, 220]].forEach(([wx, wy]) => { x.fillRect(wx, wy, 5, 8); });
  // 2.º León: león púrpura coronado sobre plata
  x.fillStyle = PL; x.fillRect(300, 168, 112, 112);
  x.save(); x.translate(358, 228);   // león rampante, mirando a la izquierda
  const pata = (pts, w) => { x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.lineWidth = w; x.strokeStyle = MO; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
  pata([[12, 20], [22, 30], [12, 42], [4, 44]], 7.5);                               // pata trasera de atrás
  x.beginPath(); x.moveTo(14, 16); x.bezierCurveTo(34, 10, 40, -10, 30, -28); x.lineWidth = 3.4; x.strokeStyle = MO; x.stroke();   // cola
  x.fillStyle = MO; x.beginPath(); x.ellipse(30, -31, 5, 7, 0.4, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-10, -20); x.bezierCurveTo(-20, -2, -12, 18, 2, 24); x.bezierCurveTo(14, 28, 20, 18, 16, 8); x.bezierCurveTo(12, -4, 4, -16, -2, -22); x.closePath(); x.fill();   // cuerpo
  pata([[2, 20], [-6, 32], [-2, 44], [-12, 46]], 8);                                // pata trasera
  pata([[-6, -12], [-18, -20], [-30, -18]], 6.5); pata([[-4, -4], [-18, -4], [-30, 2]], 6.5);   // garras delanteras
  [[-31, -18], [-31, 2], [-13, 46], [3, 44]].forEach(([cx, cy]) => { x.strokeStyle = '#3a0f40'; x.lineWidth = 1.2; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - 4, cy + i * 2.5); x.stroke(); } });
  x.fillStyle = MO; for (let i = 0; i < 7; i++) { const a = -0.4 + i * 0.75; x.beginPath(); x.arc(-8 + Math.cos(a) * 9, -27 + Math.sin(a) * 9, 6, 0, 7); x.fill(); }   // melena
  x.beginPath(); x.arc(-14, -28, 8.5, 0, 7); x.fill();                                // cabeza
  x.beginPath(); x.moveTo(-20, -30); x.lineTo(-27, -27); x.lineTo(-20, -23); x.fill();   // hocico
  x.fillStyle = RO; x.beginPath(); x.moveTo(-25, -26); x.lineTo(-30, -23); x.lineTo(-24, -24); x.fill();   // lengua
  x.fillStyle = '#fff'; x.beginPath(); x.arc(-16, -31, 1.4, 0, 7); x.fill();
  x.fillStyle = OR; x.beginPath(); x.moveTo(-22, -36); x.lineTo(-21, -46); x.lineTo(-17, -40); x.lineTo(-13, -48); x.lineTo(-9, -40); x.lineTo(-5, -46); x.lineTo(-5, -36); x.closePath(); x.fill(); linea(1, ORo); x.stroke();   // corona
  x.restore();
  // 3.º Aragón: cuatro palos de gules sobre oro
  x.fillStyle = OR; x.fillRect(188, 280, 112, 200);
  x.fillStyle = RO; for (let i = 0; i < 4; i++) x.fillRect(188 + 12.4 * (2 * i + 1), 280, 12.4, 200);
  // 4.º Navarra: cadenas de oro sobre gules, con la esmeralda
  x.fillStyle = RO; x.fillRect(300, 280, 112, 200);
  x.save(); x.beginPath(); x.rect(300, 280, 112, 200); x.clip();
  const cadena = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 9); for (let i = 0; i <= n; i++) { const t = i / n; x.beginPath(); x.ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 4.2, 2.6, Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? Math.PI / 2 : 0), 0, 7); x.strokeStyle = OR; x.lineWidth = 2.2; x.stroke(); } };
  cadena(308, 288, 404, 288); cadena(308, 288, 308, 400); cadena(404, 288, 404, 400);
  cadena(356, 288, 356, 400); cadena(308, 344, 404, 344); cadena(312, 292, 400, 396); cadena(400, 292, 312, 396);
  x.fillStyle = VE; x.beginPath(); x.ellipse(356, 344, 7, 9, 0, 0, 7); x.fill(); x.strokeStyle = OR; x.lineWidth = 2; x.stroke();
  x.restore();
  // en punta, Granada: granada sobre plata
  x.fillStyle = PL; x.beginPath(); x.moveTo(300, 396); x.quadraticCurveTo(276, 420, 241, 455); x.arc(300, 360, 112, Math.PI * 0.68, Math.PI * 0.32, true); x.quadraticCurveTo(324, 420, 300, 396); x.fill(); linea(1.8, '#5a5248'); x.stroke();
  x.fillStyle = VE; x.beginPath(); x.ellipse(289, 430, 9, 4, -0.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(311, 430, 9, 4, 0.6, 0, 7); x.fill();
  x.fillStyle = '#d0304a'; x.beginPath(); x.arc(300, 446, 13, 0, 7); x.fill(); linea(1.4, '#6a0a14'); x.stroke();
  x.fillStyle = '#ff8aa0'; x.beginPath(); x.arc(300, 449, 5, Math.PI * 1.1, Math.PI * 1.9); x.fill();
  x.restore();
  // divisiones y bordura
  linea(2.4); x.beginPath(); x.moveTo(300, 168); x.lineTo(300, 396); x.moveTo(188, 280); x.lineTo(412, 280); x.stroke();
  forma(); x.lineWidth = 6; x.strokeStyle = oro(188, 168, 412, 472); x.stroke(); linea(1.6); x.stroke();
  // escusón de Borbón-Anjou: azur con tres lises de oro, bordura de gules
  x.fillStyle = RO; x.beginPath(); x.ellipse(300, 282, 33, 41, 0, 0, 7); x.fill(); linea(1.6); x.stroke();
  x.fillStyle = AZ; x.beginPath(); x.ellipse(300, 282, 25, 33, 0, 0, 7); x.fill();
  const lis = (cx, cy, u) => { x.fillStyle = OR; x.beginPath(); x.moveTo(cx, cy - u); x.quadraticCurveTo(cx + u * 0.45, cy - u * 0.4, cx, cy + u * 0.2); x.quadraticCurveTo(cx - u * 0.45, cy - u * 0.4, cx, cy - u); x.fill();
    x.beginPath(); x.moveTo(cx - u * 0.15, cy); x.quadraticCurveTo(cx - u * 0.9, cy - u * 0.6, cx - u * 0.6, cy + u * 0.3); x.quadraticCurveTo(cx - u * 0.4, cy + u * 0.05, cx - u * 0.1, cy + u * 0.2); x.fill();
    x.beginPath(); x.moveTo(cx + u * 0.15, cy); x.quadraticCurveTo(cx + u * 0.9, cy - u * 0.6, cx + u * 0.6, cy + u * 0.3); x.quadraticCurveTo(cx + u * 0.4, cy + u * 0.05, cx + u * 0.1, cy + u * 0.2); x.fill();
    x.fillRect(cx - u * 0.45, cy + u * 0.18, u * 0.9, u * 0.14); x.beginPath(); x.moveTo(cx - u * 0.12, cy + u * 0.3); x.lineTo(cx, cy + u * 0.75); x.lineTo(cx + u * 0.12, cy + u * 0.3); x.fill(); };
  lis(289, 270, 10); lis(311, 270, 10); lis(300, 296, 10);
  // corona real
  x.fillStyle = RO; x.beginPath(); x.moveTo(214, 150); x.quadraticCurveTo(300, 40, 386, 150); x.closePath(); x.fill();
  x.strokeStyle = oro(210, 60, 390, 150); x.lineWidth = 7;
  [[214, 150, 238, 82, 300, 70], [386, 150, 362, 82, 300, 70], [258, 150, 268, 90, 300, 72], [342, 150, 332, 90, 300, 72]].forEach(([a, b, c, d, e, f]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c, d, e, f); x.stroke(); });
  x.fillStyle = oro(204, 140, 396, 170); x.beginPath(); x.moveTo(204, 168); x.lineTo(396, 168); x.lineTo(392, 146); x.lineTo(208, 146); x.closePath(); x.fill(); linea(); x.stroke();
  [[222, RO], [252, VE], [282, AZ], [318, AZ], [348, VE], [378, RO]].forEach(([gx, c]) => { x.fillStyle = c; x.beginPath(); x.ellipse(gx, 157, 6, 7, 0, 0, 7); x.fill(); });
  [214, 258, 300, 342, 386].forEach(px => { x.fillStyle = oro(px - 8, 128, px + 8, 146); x.beginPath(); x.moveTo(px - 8, 146); x.lineTo(px, 126); x.lineTo(px + 8, 146); x.fill(); });
  x.fillStyle = oro(286, 36, 314, 72); x.beginPath(); x.arc(300, 64, 9, 0, 7); x.fill(); x.fillRect(297, 30, 6, 28); x.fillRect(289, 38, 22, 6);
  return cv;
}
let _ESC19 = null;
TAP14.espana = {
  nombre: 'Tapete de España', paleta: [ROJO19, '#8a1014', '#5a0a0c'], marca: a => `rgba(255,236,170,${a})`,
  fondo(x, W, H, k) {
    const rot = W < 600 ? 0 : _giroTapete19();
    x.save(); x.translate(W / 2, H / 2); x.rotate(rot); x.translate(-W / 2, -H / 2);
    const D = W * 0.75;   // se pinta más grande que el lienzo para que al girar no queden esquinas
    x.fillStyle = ROJO19; x.fillRect(-D, -D, W + 2 * D, H + 2 * D);
    x.fillStyle = ORO19; x.fillRect(-D, H * 0.25, W + 2 * D, H * 0.5);
    // tejido: trama y urdimbre finas
    x.globalAlpha = 0.09; x.strokeStyle = '#000'; x.lineWidth = Math.max(1, W / 1400);
    for (let i = -D; i < W + D; i += W / 340) { x.beginPath(); x.moveTo(i, -D); x.lineTo(i, H + D); x.stroke(); }
    x.globalAlpha = 0.06; x.strokeStyle = '#fff';
    for (let j = -D; j < H + D; j += W / 300) { x.beginPath(); x.moveTo(-D, j); x.lineTo(W + D, j); x.stroke(); }
    x.globalAlpha = 1;
    // costuras entre franjas: doble pespunte
    [H * 0.25, H * 0.75].forEach(yy => {
      x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(-D, yy - W / 900, W + 2 * D, W / 450);
      x.strokeStyle = 'rgba(70,20,0,.45)'; x.lineWidth = W / 1200; x.setLineDash([W / 260, W / 420]);
      [-W / 160, W / 160].forEach(o => { x.beginPath(); x.moveTo(-D, yy + o); x.lineTo(W + D, yy + o); x.stroke(); });
      x.setLineDash([]);
    });
    // el escudo, bordado, hacia el asta (a la izquierda de quien mira)
    if (!_ESC19 || _ESC19.width !== Math.round(W * 0.34)) _ESC19 = _escudoEspana19(Math.round(W * 0.34));
    const ex = W / 2 - 2.05 * k, ey = H / 2;
    x.save(); x.shadowColor = 'rgba(40,10,0,.45)'; x.shadowBlur = W / 300; x.shadowOffsetX = W / 900; x.shadowOffsetY = W / 700;
    x.drawImage(_ESC19, ex - _ESC19.width / 2, ey - _ESC19.height / 2); x.restore();
    // pliegues suaves del paño
    for (let i = 0; i < 7; i++) {
      const y0 = H * (0.08 + _hr(i * 3.1 + 2) * 0.84), a = (_hr(i * 5.3) - 0.5) * 0.5, gw = W * (0.02 + _hr(i * 7.7) * 0.03);
      x.save(); x.translate(W / 2, y0); x.rotate(a);
      const g = x.createLinearGradient(0, -gw, 0, gw); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,.08)'); g.addColorStop(0.55, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(-W, -gw, W * 2, gw * 2); x.restore();
    }
    x.restore();
    noiseSpeckle(x, W, H, (W * H) / 14, 'rgba(255,255,255,A)', 'rgba(0,0,0,A)', 0.02, 0.07, 1);
    const v = x.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.55); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  },
};
TAPETES.espana = TAP14.espana.paleta;

// ── Fundas: color del partido con su logo; la de Personaje, en blanco con el logo de color ──
const _funda19 = (k, nombre, desc, normal, pers, logoN, logoP, ancho) => ({
  nombre, desc, precio: 300, cond: [C9.sobres(15)],
  dibuja15(x, W, H, roja, e) {
    const V = roja ? pers : normal; _fondoRad15(x, W, H, V[0], V[1]);
    x.strokeStyle = roja ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.05)'; x.lineWidth = 5 * e; for (let i = -H; i < W + H; i += 16 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H * 0.35, H); x.stroke(); }
    _marco15(x, W, H, roja ? logoP : logoN, (roja ? logoP : logoN) + '66');
    _logo19(x, k, W / 2, H * 0.43, W * ancho, roja ? logoP : logoN, { sombra: roja ? 'rgba(0,0,0,.18)' : 'rgba(0,0,0,.35)' });
  },
  letrero15: roja => ({ col: roja ? logoP : logoN, sombra: roja ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.35)', colP: roja ? logoP : logoN }),
  borde15: '#f2f2f0',
});
Object.assign(FUNDAS15, {
  pp: _funda19('pp', 'Funda del PP', 'Azul con la gaviota; la de Personaje, en blanco', ['#0f66b4', '#033a74'], ['#ffffff', '#d8eef9'], '#67caf0', '#0a4f94', 0.66),
  psoe: _funda19('psoe', 'Funda del PSOE', 'Roja con su logo; la de Personaje, en blanco', ['#e5101d', '#8e0710'], ['#ffffff', '#f6dcdc'], '#ffffff', '#d8131f', 0.56),
  vox: _funda19('vox', 'Funda de Vox', 'Verde con su logo; la de Personaje, en blanco', ['#36955c', '#174d2c'], ['#ffffff', '#dcefe2'], '#ffffff', '#287a48', 0.66),
});

// ── Premios ──
{
  const tap = [
    { id: 'ta_pp', ref: 'pp', nombre: 'Tapete del PP', desc: 'Fieltro azul con la gaviota del Partido Popular' },
    { id: 'ta_psoe', ref: 'psoe', nombre: 'Tapete del PSOE', desc: 'Fieltro rojo con el logo del PSOE' },
    { id: 'ta_vox', ref: 'vox', nombre: 'Tapete de Vox', desc: 'Fieltro verde con el logo de Vox' },
  ].map(x => Object.assign({ tipo: 'tapete', precio: 400, cond: [C9.partidas(12)] }, x));
  tap.push({ id: 'ta_espana', tipo: 'tapete', ref: 'espana', nombre: 'Tapete de España', desc: 'La rojigualda en paño, con sus costuras y el escudo bordado', precio: 600, cond: [C9.ia(15)] });
  const i = PREMIOS.map(x => x.tipo).lastIndexOf('tapete'); PREMIOS.splice(i + 1, 0, ...tap);
  ['pp', 'psoe', 'vox'].forEach(k => {
    const f = FUNDAS15[k];
    FUNDAS[k] = { nombre: f.nombre, desc: f.desc, precio: f.precio, cond: f.cond, v15: true };
    FUNDA_VAR[k] = { azul: { fondo: ['#23558A', '#0e2440'] }, rojo: { fondo: ['#B0302A', '#4a0e0a'] } };
  });
  const j = PREMIOS.map(x => x.tipo).lastIndexOf('funda');
  PREMIOS.splice(j + 1, 0, ...['pp', 'psoe', 'vox'].map(k => ({ id: 'fu_' + k, tipo: 'funda', ref: k, nombre: FUNDAS15[k].nombre, desc: FUNDAS15[k].desc, precio: 300, cond: [C9.sobres(15)] })));
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}
