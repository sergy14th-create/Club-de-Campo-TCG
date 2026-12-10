// ══════════════ v6 · CARTAS GASTADAS EN EL CEMENTERIO ══════════════
// Cada carta muerta se pinta envejecida y sucia: color apagado y tostado, manchas de café y barro, arañazos,
// una doblez, esquinas sobadas y una oreja doblada. La suciedad sale de su uid, así que siempre es la misma.
const _WORN = new Map(), WORN_MAX = 24;
function _rndUid(uid) { let h = 2166136261 >>> 0; for (const ch of String(uid)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return _mkRnd(h); }
function wornCanvas(card) {
  const cv = _makeFaceRaw(card), W = cv.width, H = cv.height, x = cv.getContext('2d'), R = _rndUid(card.uid || card.id || card.name);
  x.save();
  // 1) color apagado y tostado
  x.globalCompositeOperation = 'saturation'; x.fillStyle = 'hsla(30,10%,50%,0.74)'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(212,176,122,0.62)'; x.fillRect(0, 0, W, H);
  // grano de suciedad por toda la carta y mugre acumulada en el borde de abajo
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${50 + R() * 40},${32 + R() * 25},${14 + R() * 14},${0.05 + R() * 0.12})`; x.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 3); }
  const bg = x.createLinearGradient(0, H, 0, H * 0.72); bg.addColorStop(0, 'rgba(70,44,18,0.42)'); bg.addColorStop(1, 'rgba(70,44,18,0)'); x.fillStyle = bg; x.fillRect(0, H * 0.72, W, H * 0.28);
  // 2) bordes y esquinas sobados
  const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,45,20,0.75)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  // 3) manchas: café (con cerco) y barro
  for (let i = 0; i < 4 + Math.floor(R() * 4); i++) {
    const cx = R() * W, cy = R() * H, r = 30 + R() * 90, g = x.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    g.addColorStop(0, `rgba(${105 + R() * 40},${66 + R() * 25},${28 + R() * 20},${0.34 + R() * 0.28})`); g.addColorStop(0.8, 'rgba(120,80,40,0.16)'); g.addColorStop(1, 'rgba(120,80,40,0)');
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r, r * (0.6 + R() * 0.5), R() * Math.PI, 0, Math.PI * 2); x.fill();
  }
  if (R() < 0.7) { const cx = W * (0.25 + R() * 0.5), cy = H * (0.3 + R() * 0.5), r = 46 + R() * 30; x.strokeStyle = 'rgba(95,55,20,0.58)'; x.lineWidth = 4 + R() * 3; x.beginPath(); x.arc(cx, cy, r, R() * 2, R() * 2 + Math.PI * (1.4 + R() * 0.5)); x.stroke(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(60,40,20,${0.2 + R() * 0.4})`; const cx = R() * W, cy = H * (0.6 + R() * 0.4); x.beginPath(); x.arc(cx, cy, 1 + R() * 4, 0, Math.PI * 2); x.fill(); }
  // 4) arañazos claros
  x.globalCompositeOperation = 'screen';
  for (let i = 0; i < 14 + Math.floor(R() * 10); i++) {
    x.strokeStyle = `rgba(255,240,215,${0.12 + R() * 0.22})`; x.lineWidth = 0.6 + R() * 1.4;
    const x0 = R() * W, y0 = R() * H, a = R() * Math.PI, l = 30 + R() * 160;
    x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5 + (R() - 0.5) * 20, y0 + Math.sin(a) * l * 0.5, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); x.stroke();
  }
  // 5) doblez: línea clara con sombra al lado
  const fy = H * (0.35 + R() * 0.3), tilt = (R() - 0.5) * 80;
  x.strokeStyle = 'rgba(255,245,225,0.45)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, fy); x.lineTo(W, fy + tilt); x.stroke();
  const fx2 = W * (0.3 + R() * 0.4), tv = (R() - 0.5) * 40, dobleV = R() < 0.55; if (dobleV) { x.beginPath(); x.moveTo(fx2, 0); x.lineTo(fx2 + tv, H); x.stroke(); }
  x.globalCompositeOperation = 'multiply'; x.strokeStyle = 'rgba(80,55,30,0.55)'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, fy + 3); x.lineTo(W, fy + tilt + 3); x.stroke();
  if (dobleV) { x.beginPath(); x.moveTo(fx2 + 3, 0); x.lineTo(fx2 + tv + 3, H); x.stroke(); }
  // 6) oreja doblada en una esquina
  x.globalCompositeOperation = 'source-over';
  const s = 46 + R() * 30, esq = Math.floor(R() * 4), ex = esq % 2 ? W : 0, ey = esq > 1 ? H : 0, dx = esq % 2 ? -1 : 1, dy = esq > 1 ? -1 : 1;
  x.fillStyle = 'rgba(40,26,12,0.9)'; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + dx * s, ey); x.lineTo(ex, ey + dy * s); x.closePath(); x.fill();
  const fg = x.createLinearGradient(ex + dx * s, ey, ex, ey + dy * s); fg.addColorStop(0, '#cdb48a'); fg.addColorStop(1, '#a88a5e');
  x.fillStyle = fg; x.beginPath(); x.moveTo(ex + dx * s, ey); x.lineTo(ex + dx * s, ey + dy * s); x.lineTo(ex, ey + dy * s); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(60,40,20,0.5)'; x.lineWidth = 1.5; x.stroke();
  x.restore();
  return cv;
}
function wornTex(card) {
  const k = 'w:' + (card.uid || card.id);
  let t = _WORN.get(k); if (t) { _WORN.delete(k); _WORN.set(k, t); return t; }
  t = prepTex(new THREE.CanvasTexture(wornCanvas(card))); _WORN.set(k, t);
  if (_WORN.size > WORN_MAX) { const old = _WORN.keys().next().value, ot = _WORN.get(old); _WORN.delete(old); ['fl:', 'fu:', 'fh:'].forEach(p => { const m = _MATS.get(p + ot.uuid); if (m) { _MATS.delete(p + ot.uuid); m.dispose(); } }); ot.dispose(); }
  return t;
}
function mkCardWorn(card) {
  const mesh = new THREE.Mesh(CARD_GEO, [EDGE_MAT.dark ? EDGE_MAT.dark() : edgeFor(card, false), faceMatLit(wornTex(card))]);
  mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
// Visor del cementerio (desde «Más»): todas las cartas muertas, con su aspecto gastado
async function verCementerio() {
  const cs = G.cementerio.slice().reverse();
  if (!cs.length) { showToast && showToast('El cementerio está vacío'); return; }
  closePoster(); _posterDismiss = true;
  openPoster(`<div class="pk">${cs.length} carta${cs.length > 1 ? 's' : ''}</div><h2>El cementerio</h2><p class="ui-txt">La de arriba es la última en llegar.</p>
    <div class="ui-cards cem">${cs.map(c => `<div class="ui-card worn"><span class="ui-face" data-uid="${c.uid}"></span><small>${esc(c.name)}</small></div>`).join('')}</div>
    <button class="btn" onclick="closePoster()">Cerrar</button>`);
  _posterDismiss = true;
  document.querySelectorAll('#modal .ui-face').forEach((el, i) => { if (i > 40) return; const c = cs.find(x => x.uid === el.dataset.uid); if (c) { const cv = wornCanvas(c); el.appendChild(cv); } });
}
window.verCementerio = verCementerio;
