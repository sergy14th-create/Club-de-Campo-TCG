// ══════════════ v14 · TAPETES NUEVOS: futuro, Edad Media, fuego, bar de siempre, dibujado en la mesa y picnic ══════════════
// Cada tapete nuevo pinta su fondo y elige el color de las marcas (asientos, mazo, rueda, letrero).
// El de fuego y el de neón brillan solos; el de fuego, además, parpadea.

const _rn = (() => { let s = 1; return { sem(v) { s = v; }, r() { s = (s * 16807) % 2147483647; return s / 2147483647; } }; })();
const TAP14 = {
  futuro: {
    nombre: 'Neón del futuro', paleta: ['#0e1838', '#0a1028', '#05060f'], marca: a => `rgba(41,230,255,${a})`, brillo: 0.6,
    fondo(x, W, H, k) {
      const g = x.createRadialGradient(W / 2, H / 2, W * 0.04, W / 2, H / 2, W * 0.55); g.addColorStop(0, '#132250'); g.addColorStop(0.6, '#0a1028'); g.addColorStop(1, '#04050c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      // rejilla hexagonal
      const s = W / 36; x.strokeStyle = 'rgba(70,130,255,.13)'; x.lineWidth = Math.max(1, W / 1400);
      for (let j = -1; j < H / (s * 1.5) + 1; j++) for (let i = -1; i < W / (s * 1.732) + 1; i++) {
        const cx = i * s * 1.732 + (j % 2) * s * 0.866, cy = j * s * 1.5; x.beginPath();
        for (let q = 0; q <= 6; q++) { const a = Math.PI / 6 + q * Math.PI / 3; q ? x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s) : x.moveTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } x.stroke();
      }
      // pistas de circuito
      _rn.sem(7); x.lineWidth = Math.max(1, W / 900);
      for (let i = 0; i < 70; i++) {
        let px = _rn.r() * W, py = _rn.r() * H, d = Math.floor(_rn.r() * 4); x.strokeStyle = _rn.r() < 0.5 ? 'rgba(41,230,255,.32)' : 'rgba(255,61,242,.26)'; x.beginPath(); x.moveTo(px, py);
        for (let n = 0; n < 6; n++) { const l = (0.3 + _rn.r()) * W / 22; px += [l, 0, -l, 0][d]; py += [0, l, 0, -l][d]; x.lineTo(px, py); d = (d + (_rn.r() < 0.5 ? 1 : 3)) % 4; }
        x.stroke(); x.fillStyle = x.strokeStyle.replace(/[\d.]+\)$/, '.8)'); x.beginPath(); x.arc(px, py, W / 500, 0, Math.PI * 2); x.fill();
      }
      // anillos de neón con resplandor
      const neon = (r, col, w) => { x.save(); x.shadowColor = col; x.shadowBlur = W / 60; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(W / 2, H / 2, r * k, 0, Math.PI * 2); x.stroke(); x.restore(); };
      neon(1.15, 'rgba(255,61,242,.9)', W / 400); neon(3.3, 'rgba(41,230,255,.85)', W / 500); neon(4.16, 'rgba(255,61,242,.7)', W / 600);
      x.strokeStyle = 'rgba(41,230,255,.14)'; x.lineWidth = W / 1200;
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 1.2 * k, H / 2 + Math.sin(a) * 1.2 * k); x.lineTo(W / 2 + Math.cos(a) * 4.1 * k, H / 2 + Math.sin(a) * 4.1 * k); x.stroke(); }
    },
  },
  medieval: {
    nombre: 'Edad Media', paleta: ['#6a1a1e', '#4a1014', '#2a0608'], marca: a => `rgba(232,196,110,${a})`,
    fondo(x, W, H, k) {
      const g = x.createRadialGradient(W / 2, H / 2, W * 0.05, W / 2, H / 2, W * 0.52); g.addColorStop(0, '#6e1c20'); g.addColorStop(0.7, '#4a1014'); g.addColorStop(1, '#260507'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      noiseSpeckle(x, W, H, (W * H) / 24, 'rgba(255,200,160,A)', 'rgba(20,0,0,A)', 0.02, 0.07, 1);
      // celosía de rombos con flores de lis
      const s = W / 14; x.strokeStyle = 'rgba(232,196,110,.16)'; x.lineWidth = Math.max(1, W / 900);
      for (let i = -14; i < 30; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s + H, H); x.stroke(); x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s - H, H); x.stroke(); }
      const lis = (cx, cy, u) => { x.beginPath(); x.moveTo(cx, cy - u * 1.1); x.bezierCurveTo(cx + u * 0.45, cy - u * 0.6, cx + u * 0.3, cy - u * 0.1, cx, cy + u * 0.15); x.bezierCurveTo(cx - u * 0.3, cy - u * 0.1, cx - u * 0.45, cy - u * 0.6, cx, cy - u * 1.1);
        x.moveTo(cx - u * 0.15, cy); x.bezierCurveTo(cx - u * 0.9, cy - u * 0.5, cx - u * 1.1, cy + u * 0.2, cx - u * 0.55, cy + u * 0.25); x.bezierCurveTo(cx - u * 0.45, cy + u * 0.05, cx - u * 0.3, cy + u * 0.1, cx - u * 0.15, cy + u * 0.2);
        x.moveTo(cx + u * 0.15, cy); x.bezierCurveTo(cx + u * 0.9, cy - u * 0.5, cx + u * 1.1, cy + u * 0.2, cx + u * 0.55, cy + u * 0.25); x.bezierCurveTo(cx + u * 0.45, cy + u * 0.05, cx + u * 0.3, cy + u * 0.1, cx + u * 0.15, cy + u * 0.2);
        x.fill(); x.fillRect(cx - u * 0.45, cy + u * 0.28, u * 0.9, u * 0.14); x.beginPath(); x.moveTo(cx - u * 0.12, cy + u * 0.42); x.lineTo(cx, cy + u * 0.8); x.lineTo(cx + u * 0.12, cy + u * 0.42); x.fill(); };
      x.fillStyle = 'rgba(232,196,110,.2)';
      for (let j = 0; j < 30; j++) for (let i = 0; i < 30; i++) { const cx = (i + (j % 2) * 0.5) * s, cy = j * s * 0.5; if (cx < W + s && cy < H + s) lis(cx, cy, s * 0.16); }
      // cenefa de pergamino con trenzado
      const r0 = 3.9 * k, r1 = 4.22 * k; x.fillStyle = '#d6bd86'; x.beginPath(); x.arc(W / 2, H / 2, r1, 0, Math.PI * 2); x.arc(W / 2, H / 2, r0, 0, Math.PI * 2, true); x.fill();
      x.strokeStyle = 'rgba(90,40,10,.75)'; x.lineWidth = W / 700;
      [0, Math.PI].forEach(f => { x.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * Math.PI * 2, rr2 = (r0 + r1) / 2 + Math.sin(a * 60 + f) * (r1 - r0) * 0.3; i ? x.lineTo(W / 2 + Math.cos(a) * rr2, H / 2 + Math.sin(a) * rr2) : x.moveTo(W / 2 + Math.cos(a) * rr2, H / 2 + Math.sin(a) * rr2); } x.stroke(); });
      x.strokeStyle = 'rgba(232,196,110,.9)'; x.lineWidth = W / 500; [r0, r1].forEach(r => { x.beginPath(); x.arc(W / 2, H / 2, r, 0, Math.PI * 2); x.stroke(); });
      // escudo en el centro
      x.globalAlpha = 0.5; _escudo11(x, W / 2, H / 2 + 0.25 * k, 0.55 * k, '#5a1418'); x.globalAlpha = 1;
    },
  },
  fuego: {
    nombre: 'Tapete de fuego', paleta: ['#5a1404', '#300802', '#120302'], marca: a => `rgba(255,196,90,${Math.min(1, a * 1.4)})`, brillo: 0.85, parpadeo: true,
    fondo(x, W, H, k) {
      const g = x.createRadialGradient(W / 2, H / 2, W * 0.05, W / 2, H / 2, W * 0.52); g.addColorStop(0, '#2a0804'); g.addColorStop(0.75, '#160402'); g.addColorStop(1, '#3a0c02'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      noiseSpeckle(x, W, H, (W * H) / 30, 'rgba(60,20,10,A)', 'rgba(0,0,0,A)', 0.1, 0.3, 1.4);
      // grietas de lava: un trazo ancho anaranjado con resplandor y el corazón amarillo
      _rn.sem(11); const grietas = [];
      for (let i = 0; i < 80; i++) { let px = _rn.r() * W, py = _rn.r() * H, a = _rn.r() * 6.28; const pts = [[px, py]]; const n = 8 + Math.floor(_rn.r() * 16); for (let s = 0; s < n; s++) { a += (_rn.r() - 0.5) * 1.1; const l = W / (55 + _rn.r() * 40); px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); } grietas.push(pts); }
      const traza = (w, col, blur) => { x.save(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = col; x.lineWidth = w; x.shadowColor = col; x.shadowBlur = blur; grietas.forEach(p => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }); x.restore(); };
      traza(W / 160, 'rgba(255,80,10,.75)', W / 70); traza(W / 420, 'rgba(255,170,40,.95)', W / 200); traza(W / 1100, 'rgba(255,245,180,1)', 0);
      // llamas en el borde y brasas
      const b = x.createRadialGradient(W / 2, H / 2, 3.4 * k, W / 2, H / 2, 4.3 * k); b.addColorStop(0, 'rgba(255,90,10,0)'); b.addColorStop(0.75, 'rgba(255,120,20,.55)'); b.addColorStop(1, 'rgba(255,220,120,.85)'); x.fillStyle = b; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 220; i++) { const a = _rn.r() * 6.28, r = (3.75 + _rn.r() * 0.45) * k, h = (0.12 + _rn.r() * 0.3) * k, cx = W / 2 + Math.cos(a) * r, cy = H / 2 + Math.sin(a) * r;
        x.save(); x.translate(cx, cy); x.rotate(a - Math.PI / 2); const f = x.createLinearGradient(0, 0, 0, -h); f.addColorStop(0, 'rgba(255,120,20,.0)'); f.addColorStop(0.3, 'rgba(255,140,30,.55)'); f.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = f;
        x.beginPath(); x.moveTo(-h * 0.22, 0); x.quadraticCurveTo(-h * 0.1, -h * 0.6, 0, -h); x.quadraticCurveTo(h * 0.1, -h * 0.6, h * 0.22, 0); x.fill(); x.restore(); }
      noiseSpeckle(x, W, H, 2500, 'rgba(255,200,80,A)', 'rgba(255,120,30,A)', 0.3, 0.9, 1.8);
    },
  },
  cutre: {
    nombre: 'El tapete del bar de siempre', paleta: ['#355e3e', '#284a30', '#18301e'], marca: a => `rgba(214,190,120,${a * 0.75})`,
    fondo(x, W, H, k) {
      const g = x.createRadialGradient(W / 2, H / 2, W * 0.05, W / 2, H / 2, W * 0.52); g.addColorStop(0, '#3a6444'); g.addColorStop(0.75, '#2a4c32'); g.addColorStop(1, '#1a3020'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      noiseSpeckle(x, W, H, (W * H) / 14, 'rgba(255,255,220,A)', 'rgba(0,10,0,A)', 0.02, 0.08, 1);
      _rn.sem(23);
      const mancha = (cx, cy, r, rel, borde) => { x.beginPath(); const n = 40, f = [_rn.r() * 6, _rn.r() * 6, _rn.r() * 6]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = r * (1 + 0.22 * Math.sin(a * 3 + f[0]) + 0.12 * Math.sin(a * 5 + f[1]) + 0.08 * Math.sin(a * 9 + f[2])); i ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fillStyle = rel; x.fill(); if (borde) { x.strokeStyle = borde; x.lineWidth = W / 500; x.stroke(); } };
      // desgaste (más claro) y humedad (más oscura, con su cerco)
      for (let i = 0; i < 9; i++) mancha(_rn.r() * W, _rn.r() * H, (0.3 + _rn.r() * 0.6) * k, 'rgba(190,200,140,.08)');
      for (let i = 0; i < 9; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, r = (0.16 + _rn.r() * 0.42) * k; mancha(cx, cy, r, 'rgba(10,25,10,.15)', 'rgba(80,66,28,.4)'); mancha(cx + r * 0.1, cy - r * 0.08, r * 0.6, 'rgba(10,20,8,.1)'); }
      // cercos de vasos de cerveza y de café
      for (let i = 0; i < 16; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, r = (0.14 + _rn.r() * 0.1) * k; x.strokeStyle = `rgba(${_rn.r() < 0.5 ? '120,80,30' : '70,40,15'},${0.25 + _rn.r() * 0.3})`; x.lineWidth = W / (300 + _rn.r() * 500);
        x.beginPath(); x.arc(cx, cy, r, _rn.r() * 6, _rn.r() * 6 + 4 + _rn.r() * 2.2); x.stroke(); if (_rn.r() < 0.4) { x.beginPath(); x.arc(cx + r * 0.3, cy + r * 0.15, r, 0, 6.28); x.stroke(); } }
      // quemaduras de cigarro
      for (let i = 0; i < 26; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, r = (0.025 + _rn.r() * 0.035) * k, q = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.2);
        q.addColorStop(0, 'rgba(10,6,2,.95)'); q.addColorStop(0.35, 'rgba(40,22,8,.9)'); q.addColorStop(0.6, 'rgba(120,80,30,.45)'); q.addColorStop(1, 'rgba(120,80,30,0)'); x.fillStyle = q; x.beginPath(); x.arc(cx, cy, r * 2.2, 0, 6.28); x.fill(); }
      // colillas y ceniza
      for (let i = 0; i < 11; i++) {
        const cx = _rn.r() * W, cy = _rn.r() * H, a = _rn.r() * 6.28, L = (0.14 + _rn.r() * 0.08) * k, w = 0.03 * k; x.save(); x.translate(cx, cy); x.rotate(a);
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = W / 400; x.shadowOffsetY = W / 900;
        x.fillStyle = '#d8883a'; rr(x, -L / 2, -w / 2, L * 0.45, w, w * 0.3); x.fill(); x.shadowColor = 'transparent';
        x.fillStyle = 'rgba(120,60,20,.5)'; for (let s = 0; s < 14; s++) x.fillRect(-L / 2 + _rn.r() * L * 0.45, -w / 2 + _rn.r() * w, w * 0.12, w * 0.12);
        x.fillStyle = '#ece6da'; x.beginPath(); x.moveTo(-L / 2 + L * 0.45, -w / 2); x.lineTo(L / 2 - w * 0.2, -w * 0.38); x.lineTo(L / 2, w * 0.1); x.lineTo(L / 2 - w * 0.25, w * 0.45); x.lineTo(-L / 2 + L * 0.45, w / 2); x.fill();
        x.fillStyle = 'rgba(60,55,50,.85)'; x.beginPath(); x.arc(L / 2 - w * 0.1, 0, w * 0.32, 0, 6.28); x.fill(); x.restore();
        for (let s = 0; s < 40; s++) { x.fillStyle = `rgba(${150 + _rn.r() * 60 | 0},${150 + _rn.r() * 60 | 0},${150 + _rn.r() * 60 | 0},${0.25 + _rn.r() * 0.4})`; x.beginPath(); x.arc(cx + (_rn.r() - 0.5) * k * 0.3, cy + (_rn.r() - 0.5) * k * 0.3, W / (700 + _rn.r() * 900), 0, 6.28); x.fill(); }
      }
    },
  },
  pintado: {
    nombre: 'Dibujado en la mesa', paleta: ['#c89a62', '#b88a52', '#8a6032'], marca: a => `rgba(24,20,16,${Math.min(1, a * 1.5)})`, mano: true,
    fondo(x, W, H, k) {
      x.fillStyle = '#c99c64'; x.fillRect(0, 0, W, H);
      _rn.sem(31);
      for (let i = 0; i < 260; i++) { const y0 = _rn.r() * H, amp = 3 + _rn.r() * 12, fr = 0.004 + _rn.r() * 0.01, ph = _rn.r() * 6; x.strokeStyle = `rgba(${_rn.r() < 0.5 ? '110,66,30' : '230,190,140'},${0.06 + _rn.r() * 0.14})`; x.lineWidth = 0.6 + _rn.r() * 2.4; x.beginPath(); for (let px = 0; px <= W; px += 10) x.lineTo(px, y0 + Math.sin(px * fr + ph) * amp); x.stroke(); }
      noiseSpeckle(x, W, H, (W * H) / 20, 'rgba(90,50,20,A)', 'rgba(255,230,190,A)', 0.03, 0.1, 1);
      // garabatos a rotulador
      const rot = (col, w) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; };
      const tem = v => v + (_rn.r() - 0.5) * W / 500;
      const linea = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(tem(a), tem(b)) : x.moveTo(tem(a), tem(b))); x.stroke(); };
      const P = (wx, wz) => [(wx / FELT_R + 1) / 2 * W, (wz / FELT_R + 1) / 2 * H];
      // palotes de puntos junto a cada sitio
      rot('rgba(30,40,120,.8)', W / 450);
      for (let s = 0; s < 6; s++) { const a = s / 6 * 6.28 + 0.4, [cx, cy] = P(Math.sin(a) * 3.1, Math.cos(a) * 3.1), u = W / 120; for (let q = 0; q < 4; q++) linea([[cx + q * u * 0.5, cy - u], [cx + q * u * 0.5 + u * 0.1, cy + u]]); linea([[cx - u * 0.3, cy + u * 0.6], [cx + u * 2, cy - u * 0.6]]); }
      // cara sonriente, estrellas, tres en raya, corazón, flecha
      rot('rgba(20,18,14,.85)', W / 500);
      { const [cx, cy] = P(-1.3, 1.6), r = W / 40; x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.stroke(); x.beginPath(); x.arc(cx, cy + r * 0.1, r * 0.55, 0.3, Math.PI - 0.3); x.stroke(); x.beginPath(); x.arc(cx - r * 0.35, cy - r * 0.3, W / 600, 0, 6.28); x.fill(); x.beginPath(); x.arc(cx + r * 0.35, cy - r * 0.3, W / 600, 0, 6.28); x.fill(); }
      { const [cx, cy] = P(1.6, -1.4), u = W / 50; [[1, 0], [2, 0]].forEach(([i]) => { linea([[cx + i * u, cy - u * 0.2], [cx + i * u, cy + u * 3.2]]); linea([[cx - u * 0.2 + 0, cy + i * u], [cx + u * 3.2, cy + i * u]]); });
        rot('rgba(180,30,30,.85)', W / 500); x.beginPath(); x.arc(cx + u * 0.5, cy + u * 0.5, u * 0.32, 0, 6.28); x.stroke(); linea([[cx + u * 1.2, cy + u * 1.2], [cx + u * 1.8, cy + u * 1.8]]); linea([[cx + u * 1.8, cy + u * 1.2], [cx + u * 1.2, cy + u * 1.8]]); }
      rot('rgba(180,30,30,.8)', W / 480);
      { const [cx, cy] = P(0.9, 2.3), u = W / 70; x.beginPath(); x.moveTo(cx, cy + u); x.bezierCurveTo(cx - u * 2, cy - u * 0.4, cx - u * 0.8, cy - u * 1.8, cx, cy - u * 0.6); x.bezierCurveTo(cx + u * 0.8, cy - u * 1.8, cx + u * 2, cy - u * 0.4, cx, cy + u); x.stroke(); }
      rot('rgba(20,18,14,.8)', W / 520);
      for (const [wx, wz] of [[-2.4, -0.8], [2.5, 0.9], [-0.4, -2.6]]) { const [cx, cy] = P(wx, wz), r = W / 80; x.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; i ? x.lineTo(tem(cx + Math.cos(a) * q), tem(cy + Math.sin(a) * q)) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.stroke(); }
      // jarrita dibujada
      { const [cx, cy] = P(-2.1, 2.0), u = W / 60; rot('rgba(20,18,14,.8)', W / 520); linea([[cx, cy], [cx, cy + u * 1.8], [cx + u * 1.3, cy + u * 1.8], [cx + u * 1.3, cy]]); x.beginPath(); x.arc(cx + u * 1.3, cy + u * 0.9, u * 0.45, -Math.PI / 2, Math.PI / 2); x.stroke(); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(cx + u * (0.2 + i * 0.32), cy - u * 0.05, u * 0.24, Math.PI, 0); x.stroke(); } }
      x.font = `italic ${Math.round(W / 70)}px Georgia, 'Comic Sans MS', cursive`; x.fillStyle = 'rgba(30,40,120,.85)'; x.save(); x.translate(...P(1.9, 1.9)); x.rotate(-0.35); x.fillText('¡Esa te la guardo!', 0, 0); x.restore();
      x.save(); x.translate(...P(-2.6, -2.0)); x.rotate(0.3); x.fillStyle = 'rgba(180,30,30,.85)'; x.fillText('Sergy ♥', 0, 0); x.restore();
    },
  },
  picnic: {
    nombre: 'Mantel de picnic', paleta: ['#f2ece0', '#e8dccb', '#c8b8a0'], marca: a => `rgba(120,24,24,${Math.min(1, a * 1.3)})`,
    fondo(x, W, H, k) {
      x.fillStyle = '#f5f0e6'; x.fillRect(0, 0, W, H);
      const s = W / 13;
      x.fillStyle = 'rgba(196,30,40,.5)'; for (let i = 0; i < W / s + 1; i += 2) x.fillRect(i * s, 0, s, H);
      for (let j = 0; j < H / s + 1; j += 2) x.fillRect(0, j * s, W, s);
      // trama del algodón
      x.globalAlpha = 0.18; for (let y = 0; y < H; y += 3) { x.fillStyle = y % 6 ? '#fff' : '#000'; x.fillRect(0, y, W, 1); } for (let xx = 0; xx < W; xx += 3) { x.fillStyle = xx % 6 ? '#fff' : '#000'; x.fillRect(xx, 0, 1, H); } x.globalAlpha = 1;
      noiseSpeckle(x, W, H, (W * H) / 18, 'rgba(255,255,255,A)', 'rgba(60,20,10,A)', 0.03, 0.1, 1);
      // pliegues del mantel
      _rn.sem(5);
      for (let i = 0; i < 5; i++) { const y0 = _rn.r() * H, g = x.createLinearGradient(0, y0 - W / 30, 0, y0 + W / 30); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.09)'); g.addColorStop(0.56, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(W / 2, H / 2); x.rotate((_rn.r() - 0.5) * 0.6); x.translate(-W / 2, -H / 2); x.fillStyle = g; x.fillRect(-W, y0 - W / 30, W * 3, W / 15); x.restore(); }
      // migas y dos hormigas
      for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(${190 + _rn.r() * 40 | 0},${140 + _rn.r() * 40 | 0},${70 + _rn.r() * 30 | 0},.9)`; x.beginPath(); x.arc(_rn.r() * W, _rn.r() * H, W / (500 + _rn.r() * 600), 0, 6.28); x.fill(); }
      for (let i = 0; i < 3; i++) { const cx = _rn.r() * W, cy = _rn.r() * H, u = W / 600; x.save(); x.translate(cx, cy); x.rotate(_rn.r() * 6.28); x.fillStyle = '#1a1210'; [[-2.4, 1], [0, 0.8], [2.4, 1.3]].forEach(([dx, r]) => { x.beginPath(); x.ellipse(dx * u, 0, r * u * 1.2, r * u, 0, 0, 6.28); x.fill(); }); x.strokeStyle = '#1a1210'; x.lineWidth = u * 0.35; for (const sx of [-1, 0, 1]) { x.beginPath(); x.moveTo(sx * u, 0); x.lineTo(sx * u - u, -u * 2); x.moveTo(sx * u, 0); x.lineTo(sx * u - u, u * 2); x.stroke(); } x.restore(); }
    },
  },
};
Object.entries(TAP14).forEach(([k, t]) => { TAPETES[k] = t.paleta; });

// ── Textura del tapete (misma composición que la de siempre, con fondo y marcas a elegir) ──
feltTexture = (o => function (n) {
  const ref = typeof tapeteActual === 'function' ? tapeteActual() : 'azul', T = TAP14[ref];
  if (!T) return o.apply(this, arguments);
  const _fk = n + ':' + ((G && Array.isArray(G.orden) && G.orden.length === n) ? G.orden.join('.') : '') + ':' + ref; if (_FELT_CACHE[_fk]) return _FELT_CACHE[_fk];
  const S = PERF.texSize, M = T.marca;
  const t = canvasTex(S, S, (x, W, H) => {
    const toPx = (wx, wz) => [(wx / FELT_R + 1) / 2 * W, (wz / FELT_R + 1) / 2 * H], k = W / (FELT_R * 2);
    T.fondo(x, W, H, k);
    const tem = v => T.mano ? v + (Math.random() - 0.5) * W / 600 : v;
    const arco = (r, a0, a1) => { x.beginPath(); if (!T.mano) { x.arc(W / 2, H / 2, r, a0, a1); return; } const n2 = 72, pts = []; for (let q = 0; q <= n2; q++) { const a = a0 + (a1 - a0) * q / n2; pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]); } _mano15(x, pts, { w: x.lineWidth, col: x.strokeStyle, W }); x.beginPath(); };   // v15: a mano alzada
    x.strokeStyle = M(0.55); x.lineWidth = Math.max(2, W / 600) * (T.mano ? 1.6 : 1);
    [4.08, 3.98].forEach(r => { arco(r * k, 0, Math.PI * 2); x.stroke(); });
    for (let i = 0; i < n; i++) {
      const za = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2, th = Math.PI / 2 - za, D = Math.PI / n * 0.72;
      x.strokeStyle = PC[pidEnAsiento(i) % 8] + (T.mano ? 'dd' : 'aa'); x.lineWidth = W / 220; x.lineCap = 'round';
      arco(3.78 * k, th - D, th + D); x.stroke();
      x.lineWidth = W / 900 * (T.mano ? 2 : 1); x.strokeStyle = M(0.45); arco(3.62 * k, th - D * 0.9, th + D * 0.9); x.stroke();
      const [dx, dy] = toPx(Math.sin(za) * 3.78, Math.cos(za) * 3.78), s = W / 120;
      x.fillStyle = PC[pidEnAsiento(i) % 8]; x.beginPath(); x.moveTo(dx, dy - s); x.lineTo(dx + s, dy); x.lineTo(dx, dy + s); x.lineTo(dx - s, dy); x.fill();
      x.save(); const [cx, cy] = toPx(Math.sin(za) * 2.2, Math.cos(za) * 2.2); x.translate(cx, cy); x.rotate(-za);
      x.strokeStyle = M(T.mano ? 0.6 : 0.32); x.lineWidth = W / 1000 * (T.mano ? 2.4 : 1); if (!T.mano) x.setLineDash([W / 160, W / 220]);
      const zw = 1.25 * k, zh = 0.62 * k;
      if (T.mano) _mano15(x, [[-zw / 2, -zh / 2], [zw / 2, -zh / 2], [zw / 2, zh / 2], [-zw / 2, zh / 2]], { cerrado: true, w: x.lineWidth, col: x.strokeStyle, W }); else x.strokeRect(-zw / 2, -zh / 2, zw, zh);
      x.restore();
    }
    const spot = (wx, wz, label) => {
      const [cx, cy] = toPx(wx, wz), w = CW * 1.16 * k, h = CH * 1.16 * k;
      x.strokeStyle = M(0.6); x.lineWidth = W / 700 * (T.mano ? 2.2 : 1);
      if (T.mano) _mano15(x, [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], { cerrado: true, w: x.lineWidth, col: x.strokeStyle, W });
      else { rr(x, cx - w / 2, cy - h / 2, w, h, w * 0.08); x.stroke(); }
      x.fillStyle = M(0.55); x.font = T.mano ? `italic ${Math.round(W / 80)}px Georgia, 'Comic Sans MS', cursive` : `600 ${Math.round(W / 95)}px 'CdC Gothic', Georgia, serif`; x.textAlign = 'center';
      if (T.mano) _textoMano15(x, label.charAt(0) + label.slice(1).toLowerCase(), cx, cy + h / 2 + W / 70, Math.round(W / 70), x.fillStyle, 0); else x.fillText(label, cx, cy + h / 2 + W / 70);
    };
    spot(DECK_X_3D, DECK_Z_3D, 'MAZO'); spot(REF_X, REF_Z, 'RUEDA');
    x.save(); x.translate(W / 2, H / 2 - 0.95 * k); x.fillStyle = M(T.mano ? 0.75 : 0.3);
    x.font = T.mano ? `italic 700 ${Math.round(W / 40)}px Georgia, 'Comic Sans MS', cursive` : `700 ${Math.round(W / 48)}px 'CdC Gothic', Georgia, serif`; x.textAlign = 'center';
    if (T.mano) { x.restore(); _textoMano15(x, 'Club de Campo', W / 2, H / 2 - 0.95 * k, Math.round(W / 34), M(0.8), -0.06); } else { x.fillText('CLUB DE CAMPO', 0, 0); x.restore(); }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData = { tapete14: ref };
  _FELT_CACHE[_fk] = t; return t;
})(feltTexture);
window.feltTexture = feltTexture;

// ── El fieltro brilla solo (neón, fuego) y el de fuego parpadea ──
let _fieltro14 = null;
function _buscaFieltro() {
  _fieltro14 = null; scene.traverse(o => { if (!_fieltro14 && o.isMesh && o.material && o.material.map && _FELT_TEX14(o.material.map)) _fieltro14 = o; });
  return _fieltro14;
}
const _FELT_TEX14 = t => Object.values(_FELT_CACHE).includes(t);
function _ajustaFieltro14() {
  const m = _buscaFieltro(); if (!m) return;
  const T = TAP14[tapeteActual()], mat = m.material;
  if (T && T.brillo) { mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = T.brillo; if (T.parpadeo) _parpadeo14(); }
  else { mat.emissive.set(0x000000); mat.emissiveMap = null; mat.emissiveIntensity = 1; }
  mat.needsUpdate = true;
}
buildBoard = (o => function () { const r = o.apply(this, arguments); try { _ajustaFieltro14(); } catch (e) { } return r; })(buildBoard);
window.buildBoard = buildBoard;
aplicarTapete = (o => function () { const r = o.apply(this, arguments); try { setTimeout(_ajustaFieltro14, 0); } catch (e) { } return r; })(aplicarTapete);
window.aplicarTapete = aplicarTapete;
let _parp14 = false;   // el fuego parpadea mientras esté puesto (también en el menú)
function _parpadeo14() {
  if (_parp14) return; _parp14 = true;
  const paso = () => { const T = TAP14[tapeteActual()]; if (!(T && T.parpadeo && _fieltro14 && _fieltro14.parent)) { _parp14 = false; return; }
    const t = performance.now() / 1000; _fieltro14.material.emissiveIntensity = T.brillo + 0.16 * Math.sin(t * 6.3) + 0.08 * Math.sin(t * 13.7 + 1.3) + 0.05 * Math.sin(t * 29.1); requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

// ── Vista previa en Premios (dibujo plano, con el mismo fondo) ──
tapetePreview = (o => function (ref) {
  const T = TAP14[ref]; if (!T) return o.apply(this, arguments);
  const S = 360, sq = document.createElement('canvas'); sq.width = sq.height = S; const y = sq.getContext('2d'); T.fondo(y, S, S, S / (FELT_R * 2));
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const x = cv.getContext('2d');
  x.fillStyle = '#5a3820'; x.beginPath(); x.ellipse(120, 80, 116, 76, 0, 0, Math.PI * 2); x.fill();
  x.save(); x.beginPath(); x.ellipse(120, 80, 104, 66, 0, 0, Math.PI * 2); x.clip(); x.drawImage(sq, 16, 14, 208, 132); x.restore();
  x.strokeStyle = T.marca(0.75); x.lineWidth = 1.5; [96, 92].forEach(r => { x.beginPath(); x.ellipse(120, 80, r, r * 0.635, 0, 0, Math.PI * 2); x.stroke(); });
  x.fillStyle = T.marca(0.6); x.font = "700 11px 'CdC Gothic', Georgia, serif"; x.textAlign = 'center'; x.fillText('CLUB DE CAMPO', 120, 70);
  x.fillStyle = '#f6ecd2'; x.save(); x.translate(104, 92); x.rotate(-0.1); x.fillRect(-10, -14, 20, 28); x.restore(); x.save(); x.translate(136, 92); x.rotate(0.12); x.fillStyle = '#23558A'; x.fillRect(-10, -14, 20, 28); x.restore();
  return cv.toDataURL('image/png');
})(tapetePreview);
window.tapetePreview = tapetePreview;

// ── Premios ──
{
  const nuevos = [
    { id: 'ta_picnic', ref: 'picnic', nombre: 'Mantel de picnic', desc: 'Cuadros rojos y blancos, migas y alguna hormiga', precio: 200, cond: [C9.partidas(5)] },
    { id: 'ta_pintado', ref: 'pintado', nombre: 'Dibujado en la mesa', desc: 'Madera pintada a rotulador: palotes, garabatos y «esa te la guardo»', precio: 250, cond: [C9.tratos(20)] },
    { id: 'ta_cutre', ref: 'cutre', nombre: 'El tapete del bar de siempre', desc: 'Quemaduras de cigarro, colillas, cercos de cañas y humedad', precio: 300, cond: [C9.cap('c2')] },
    { id: 'ta_medieval', ref: 'medieval', nombre: 'Edad Media', desc: 'Terciopelo granate con flores de lis, cenefa y escudo', precio: 400, cond: [C9.cap('c4')] },
    { id: 'ta_futuro', ref: 'futuro', nombre: 'Neón del futuro', desc: 'Rejilla hexagonal y anillos de neón que brillan', precio: 500, cond: [C9.ia(8)] },
    { id: 'ta_fuego', ref: 'fuego', nombre: 'Tapete de fuego', desc: 'Grietas de lava y llamas en el borde; brilla y parpadea', precio: 700, cond: [C9.combates(25)] },
  ].map(x => Object.assign({ tipo: 'tapete' }, x));
  const i = PREMIOS.map(x => x.tipo).lastIndexOf('tapete'); PREMIOS.splice(i + 1, 0, ...nuevos);
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}
