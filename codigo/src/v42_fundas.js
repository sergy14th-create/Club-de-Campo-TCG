// ══════════════ v42 · FUNDAS DE FÚTBOL CON UN BALÓN REALISTA, SIN ESCUDOS NI BRILLOS; TU IMAGEN TAMBIÉN EN LA DE PRINCESA ══════════════
// - Azulgrana y merengue: en el centro, un balón de fútbol realista (el clásico de 12 pentágonos negros y 20 hexágonos
//   blancos, en 3D, con sombreado, reflejo y sombra en el suelo) en lugar del escudo. Fuera los rayos de luz y los destellos.
//   La azulgrana sigue a rayas (la de Personaje, toda roja); la merengue, blanca con oro (la de Personaje, morada), con su laurel.
// - «Tu imagen en el centro» sigue en las dos y llega a la de princesa: la imagen va dentro del espejo. Solo en el dispositivo.

// ── El balón: un icosaedro truncado proyectado sobre una esfera ──
const BALON42 = (function () {
  const f = (1 + Math.sqrt(5)) / 2, V = [];
  // las 12 esquinas del icosaedro: permutaciones cíclicas de (0, ±1, ±φ)
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) { V.push([0, s1, s2 * f]); V.push([s1, s2 * f, 0]); V.push([s2 * f, 0, s1]); }
  const nor = p => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };
  const vecinos = V.map((v, i) => V.map((w, j) => j).filter(j => j !== i && Math.abs(Math.hypot(v[0] - V[j][0], v[1] - V[j][1], v[2] - V[j][2]) - 2) < 1e-6));
  const q = (i, j) => nor([V[i][0] + (V[j][0] - V[i][0]) / 3, V[i][1] + (V[j][1] - V[i][1]) / 3, V[i][2] + (V[j][2] - V[i][2]) / 3]);
  const pent = V.map((v, i) => {   // los 5 vértices de cada pentágono, en orden alrededor de su centro
    const c = nor(v), t1 = nor(Math.abs(c[0]) < 0.9 ? [0, -c[2], c[1]] : [-c[2], 0, c[0]]), t2 = [c[1] * t1[2] - c[2] * t1[1], c[2] * t1[0] - c[0] * t1[2], c[0] * t1[1] - c[1] * t1[0]];
    const ps = vecinos[i].map(j => q(i, j)); ps.sort((a, b) => Math.atan2(a[0] * t2[0] + a[1] * t2[1] + a[2] * t2[2], a[0] * t1[0] + a[1] * t1[1] + a[2] * t1[2]) - Math.atan2(b[0] * t2[0] + b[1] * t2[1] + b[2] * t2[2], b[0] * t1[0] + b[1] * t1[1] + b[2] * t1[2]));
    return { c, ps };
  });
  const costuras = [];   // las aristas de los pentágonos y los tramos que unen dos pentágonos
  pent.forEach(P => P.ps.forEach((a, k) => costuras.push([a, P.ps[(k + 1) % 5]])));
  V.forEach((v, i) => vecinos[i].forEach(j => { if (j > i) costuras.push([q(i, j), q(j, i)]); }));
  return { pent, costuras };
})();
function _balonReal42(x, cx, cy, r, e, giro = [0.42, -0.5, 0.18]) {
  const [ax, ay, az] = giro, cX = Math.cos(ax), sX = Math.sin(ax), cY = Math.cos(ay), sY = Math.sin(ay), cZ = Math.cos(az), sZ = Math.sin(az);
  const rot = p => { let [a, b, c] = p; [b, c] = [b * cX - c * sX, b * sX + c * cX]; [a, c] = [a * cY + c * sY, -a * sY + c * cY]; [a, b] = [a * cZ - b * sZ, a * sZ + b * cZ]; return [a, b, c]; };
  const slerp = (a, b, t) => { const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(d); if (w < 1e-6) return a; const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s; return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]; };
  const pr = p => [cx + p[0] * r, cy - p[1] * r];
  // sombra en el suelo
  x.save(); x.filter = `blur(${Math.max(1, 8 * e)}px)`; x.fillStyle = 'rgba(0,0,0,.42)'; x.beginPath(); x.ellipse(cx + r * 0.1, cy + r * 0.95, r * 0.9, r * 0.16, 0, 0, 6.2832); x.fill(); x.restore();
  x.save(); x.filter = `blur(${Math.max(1, 3 * e)}px)`; x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(cx + r * 0.06, cy + r * 0.97, r * 0.45, r * 0.07, 0, 0, 6.2832); x.fill(); x.restore();
  const bola = new Path2D(); bola.arc(cx, cy, r, 0, 6.2832);
  x.save(); x.clip(bola);
  x.fillStyle = '#fbfbf8'; x.fill(bola);
  // los pentágonos negros (los del borde se pegan al horizonte)
  BALON42.pent.forEach(P => {
    const c = rot(P.c); if (c[2] < -0.3) return;
    const pts = []; const ps = P.ps.map(rot);
    ps.forEach((a, k) => { const b = ps[(k + 1) % 5]; for (let s = 0; s < 6; s++) { let p = slerp(a, b, s / 6); if (p[2] < 0) { const l = Math.hypot(p[0], p[1]) || 1; p = [p[0] / l, p[1] / l, 0]; } pts.push(pr(p)); } });
    x.fillStyle = '#17181a'; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
  });
  // las costuras
  const cose = (color, ancho) => { x.strokeStyle = color; x.lineWidth = ancho; x.lineCap = 'round';
  BALON42.costuras.forEach(([a0, b0]) => {
    const a = rot(a0), b = rot(b0); if (a[2] < 0 && b[2] < 0) return;
    x.beginPath(); let dentro = false;
    for (let s = 0; s <= 8; s++) { const p = slerp(a, b, s / 8); if (p[2] < 0) { dentro = false; continue; } const q = pr(p); if (dentro) x.lineTo(q[0], q[1]); else { x.moveTo(q[0], q[1]); dentro = true; } }
    x.stroke();
  }); };
  cose('rgba(0,0,0,.09)', Math.max(2, 5 * e)); cose('rgba(60,60,64,.65)', Math.max(0.8, 1.2 * e));
  // la textura del cuero: un granulado muy fino
  const rnd = _rnd15(42); x.fillStyle = 'rgba(0,0,0,.05)';
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * r; x.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, Math.max(1, 1.1 * e), Math.max(1, 1.1 * e)); }
  // volumen: luz arriba a la izquierda, sombra abajo a la derecha, borde más oscuro
  const lx = cx - r * 0.38, ly = cy - r * 0.42;
  let g = x.createRadialGradient(lx, ly, r * 0.05, lx + r * 0.2, ly + r * 0.25, r * 1.55);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.4, 'rgba(0,0,0,.08)'); g.addColorStop(0.7, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,.74)');
  x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g = x.createRadialGradient(cx, cy, r * 0.78, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.32)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g = x.createRadialGradient(cx + r * 0.5, cy + r * 0.62, 0, cx + r * 0.5, cy + r * 0.62, r * 0.5); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);   // luz rebotada del suelo
  // el reflejo de la luz, suave (el cuero es mate)
  g = x.createRadialGradient(lx, ly, 0, lx, ly, r * 0.36); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.4, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  x.restore();
  x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = Math.max(1, 1.4 * e); x.stroke(bola);
}

(function () {
  const F = typeof FUNDAS15 !== 'undefined' ? FUNDAS15 : null; if (!F) return;
  if (F.barca) {
    F.barca.desc = 'A rayas azulgrana y, la de Personaje, toda roja, con un balón de fútbol de verdad en el centro. Puedes poner tu imagen en el centro. Para los culés';
    F.barca.dibuja15 = function (x, W, H, roja, e) {
      if (!roja) {   // la normal: a rayas azulgrana
        const V = this.var.azul, uw = W / 9; let px = -uw * 0.3, i = 0;
        while (px < W) { const w = uw * (i % 2 ? V.kb : V.ka); x.fillStyle = i % 2 ? V.b : V.a; x.fillRect(px, 0, w + 1, H); px += w; i++; }
        const sg = x.createLinearGradient(0, 0, W, 0); [0, 0.25, 0.5, 0.75, 1].forEach((t, j) => sg.addColorStop(t, j % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.14)')); x.fillStyle = sg; x.fillRect(0, 0, W, H);
      } else {       // la de Personaje: toda roja
        const g = x.createRadialGradient(W / 2, H * 0.44, W * 0.05, W / 2, H / 2, H * 0.72); g.addColorStop(0, '#e8243f'); g.addColorStop(0.55, '#b3102a'); g.addColorStop(1, '#5a0412');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      }
      const vg = x.createRadialGradient(W / 2, H * 0.45, W * 0.1, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,20,.45)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      _marco15(x, W, H, '#f2c94c', 'rgba(242,201,76,.5)');
      const im = IMG41.img('barca');
      if (im) IMG41.pinta(x, im, W / 2, H * 0.44, W * 0.5, H * 0.4, e);
      else _balonReal42(x, W / 2, H * 0.43, W * 0.21, e);
    };
  }
  if (F.madrid) {
    F.madrid.desc = 'Blanca impoluta con oro y laurel, y un balón de fútbol de verdad en el centro; la de Personaje, morada. Puedes poner tu imagen en el centro. Para los madridistas';
    F.madrid.dibuja15 = function (x, W, H, roja, e) {
      const V = this.var[roja ? 'rojo' : 'azul']; _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.strokeStyle = V.linea; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      x.fillStyle = V.acento; x.beginPath(); x.moveTo(W * 0.3, 0); x.quadraticCurveTo(W / 2, H * 0.12, W * 0.7, 0); x.lineTo(W * 0.64, 0); x.quadraticCurveTo(W / 2, H * 0.085, W * 0.36, 0); x.closePath(); x.fill();
      x.fillStyle = V.oro; x.fillRect(0, H * 0.9, W, 6 * e); x.fillRect(0, H * 0.915, W, 2 * e);
      _marco15(x, W, H, V.oro, V.oro + '88');
      const cx = W / 2, cy = H * 0.46;
      _laurel15(x, cx, cy + W * 0.02, W * 0.3, V.oro, roja ? '#6a4a10' : '#8a6a1a');
      const im = IMG41.img('madrid');
      if (im) IMG41.pinta(x, im, cx, cy - W * 0.01, W * 0.46, H * 0.36, e);
      else _balonReal42(x, cx, cy - W * 0.02, W * 0.175, e);
      x.fillStyle = V.oro; [-1, 0, 1].forEach(i => { _estrella(x, cx + i * W * 0.09, cy - W * 0.36 + Math.abs(i) * 6 * e, W * 0.03); x.fill(); });
    };
  }
  if (F.princesa) {   // con tu imagen, la imagen va dentro del espejo (el marco de perlas se queda)
    const dib40 = F.princesa.dibuja15;
    F.princesa.dibuja15 = function (x, W, H, roja, e) {
      dib40.call(this, x, W, H, roja, e);
      const im = IMG41.img('princesa'); if (!im) return;
      const cx = W / 2, cy = H * 0.45, rx = W * 0.37 - 5.5 * e, ry = H * 0.335 - 5.5 * e;
      x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); x.clip();
      const fg = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry)); fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, roja ? '#ffc4d8' : '#ffe2ee'); x.fillStyle = fg; x.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);   // fondo suave, por si la imagen tiene transparencias
      const s = Math.max(2 * rx / im.naturalWidth, 2 * ry / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;   // la llena entera, recortando lo que sobre
      x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.restore();
      x.strokeStyle = roja ? '#8a5a12' : '#7a84a8'; x.lineWidth = 1.4 * e; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); x.stroke();
    };
  }
  ['barca', 'madrid', 'princesa'].forEach(k => {
    if (!F[k]) return;
    if (k === 'princesa') F[k].desc = F[k].desc.replace(/\. Puedes poner tu imagen.*$/, '') + '. Puedes poner tu imagen dentro del espejo';
    if (typeof FUNDAS !== 'undefined' && FUNDAS[k]) FUNDAS[k].desc = F[k].desc;
    if (typeof PREMIO !== 'undefined' && PREMIO['fu_' + k]) PREMIO['fu_' + k].desc = F[k].desc;
    if (typeof PREMIOS !== 'undefined') PREMIOS.filter(p => p.id === 'fu_' + k).forEach(p => { p.desc = F[k].desc; });
  });
})();

// ── «Tu imagen en el centro»: también en la de princesa, y sin el resplandor blanco ──
if (typeof IMG41 !== 'undefined') {
  if (!IMG41.fundas.includes('princesa')) IMG41.fundas.push('princesa');
  IMG41.refresca = function () {
    const re = new RegExp('^(' + this.fundas.join('|') + ')(:|$)');
    [typeof _FUNDA_TX !== 'undefined' && _FUNDA_TX, typeof _FUNDA_TX2 !== 'undefined' && _FUNDA_TX2, typeof _FPREV !== 'undefined' && _FPREV]
      .forEach(c => { if (c) for (const key in c) if (re.test(key)) delete c[key]; });
    try { if (typeof _dorso39 !== 'undefined') { _dorso39.k = null; _dorso39.url = ''; } } catch (e) { }
    try { needRebuild = true; } catch (e) { }
    try { if (typeof M7 !== 'undefined' && M7.pila && M7.pila.slice(-1)[0] === 'premios') M7.pinta(); } catch (e) { }
  };
  IMG41.pinta = function (x, im, cx, cy, maxW, maxH, e) {   // centrada, con una sombra suave debajo
    const r = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 10 * e; x.shadowOffsetY = 4 * e; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.restore();
  };
}
