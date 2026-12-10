// ══════════════ v12 · AJUSTES: fichas concéntricas, caras claras en las monedas, jarra bávara, brindis épico y títulos de la pandilla ══════════════

// ── 1) El logo Ferlaner, recortado por su anillo dorado real ──
// El círculo del logo no está en el centro de la imagen: su anillo dorado exterior está centrado en (252,5 · 262,9) de 512 px
// y mide 185 px de radio (medido ajustando un círculo al borde dorado). Antes se recortaba desde el centro de la imagen
// y por eso los dos círculos (el canto de la moneda y el aro del logo) no quedaban concéntricos.
const FER_LOGO = { cx: 252.53 / 512, cy: 262.86 / 512, r: 184.4 / 512 };
_logoCirculo = function (S) {
  const im = _img10(FERLANER_IMG_SRC); if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), W = im.naturalWidth, r = W * FER_LOGO.r;
  x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); x.clip();
  x.drawImage(im, W * FER_LOGO.cx - r, W * FER_LOGO.cy - r, r * 2, r * 2, 0, 0, S, S);
  return cv;
};
// todo lo dibujado con el recorte anterior se vuelve a hacer
[_FICHA_TX11, _FICHA_BUMP, _FIPREV, _FIDISCO, _MON, _FUNDA_TX2, _FPREV].forEach(o => { for (const k in o) delete o[k]; });
_MON_CRUZ = '';

// ── 2) Monedas de cara o cruz: la cara pintada (se reconoce) con un relieve suave por encima ──
function _retrato12(img, P) {
  const c = document.createElement('canvas'); c.width = c.height = P; const x = c.getContext('2d');
  const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w, h) / 1.06; x.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, P, P);
  const d = x.getImageData(0, 0, P, P), p = d.data, N = P * P, L = new Float32Array(N);
  for (let i = 0; i < N; i++) L[i] = (p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11) / 255;
  const ord = Float32Array.from(L).sort(), lo = ord[Math.floor(N * 0.02)], hi = ord[Math.floor(N * 0.985)], k = 1 / Math.max(0.2, hi - lo);
  const A = _caja(_caja(L, P, 1), P, 1);
  for (let yy = 0; yy < P; yy++) for (let xx = 0; xx < P; xx++) {
    const i = yy * P + xx;
    let r = (p[i * 4] / 255 - lo) * k, g = (p[i * 4 + 1] / 255 - lo) * k, b = (p[i * 4 + 2] / 255 - lo) * k;
    const l = Math.max(0, Math.min(1, 0.3 * r + 0.59 * g + 0.11 * b));
    // 60 % la foto y 40 % su luz en oro: sigue siendo la persona, pero acuñada
    r = 0.6 * r + 0.4 * l * 1.12; g = 0.6 * g + 0.4 * l * 0.9; b = 0.6 * b + 0.4 * l * 0.5;
    // relieve muy suave (solo da volumen, no tapa los rasgos)
    const gx = xx > 0 && xx < P - 1 ? (A[i + 1] - A[i - 1]) * 0.5 : 0, gy = yy > 0 && yy < P - 1 ? (A[i + P] - A[i - P]) * 0.5 : 0;
    const sh = Math.max(-0.1, Math.min(0.1, -(gx * 0.7 + gy * 0.7) * 3.2));
    // cúpula: el medallón sobresale, con la luz arriba a la izquierda
    const u = xx / P * 2 - 1, v = yy / P * 2 - 1, cup = 1 + 0.1 * (-u * 0.6 - v * 0.8) - 0.14 * (u * u + v * v);
    p[i * 4] = Math.max(0, Math.min(255, (r + sh) * cup * 255)); p[i * 4 + 1] = Math.max(0, Math.min(255, (g + sh) * cup * 255)); p[i * 4 + 2] = Math.max(0, Math.min(255, (b + sh * 0.8) * cup * 255));
  }
  x.putImageData(d, 0, 0);
  const br = x.createRadialGradient(P * 0.3, P * 0.26, 0, P * 0.3, P * 0.26, P * 0.45); br.addColorStop(0, 'rgba(255,248,225,.22)'); br.addColorStop(1, 'rgba(255,248,225,0)');
  x.fillStyle = br; x.fillRect(0, 0, P, P);
  return c;
}
const RM = { ri: 0.75, re: 0.905 };   // el retrato ocupa más moneda; el anillo azul es más fino
function _anillo12(x, R, txt) {
  const g = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.1, R, R, R); g.addColorStop(0, ESMALTE.oro[0]); g.addColorStop(0.55, ESMALTE.oro[1]); g.addColorStop(1, ESMALTE.oro[2]);
  x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 84; i++) { const a = i / 84 * Math.PI * 2; x.fillStyle = 'rgba(110,70,10,.6)'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.955 + 0.6, R + Math.sin(a) * R * 0.955 + 0.8, R * 0.019, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,246,205,.95)'; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.955 - 0.3, R + Math.sin(a) * R * 0.955 - 0.4, R * 0.013, 0, Math.PI * 2); x.fill(); }
  const az = x.createRadialGradient(R * 0.8, R * 0.7, R * 0.3, R, R, R * 0.92); az.addColorStop(0, ESMALTE.azul[0]); az.addColorStop(1, ESMALTE.azul[1]);
  x.fillStyle = az; x.beginPath(); x.arc(R, R, R * RM.re, 0, Math.PI * 2); x.arc(R, R, R * RM.ri, 0, Math.PI * 2, true); x.fill();
  const vid = x.createLinearGradient(0, 0, 0, R * 2); vid.addColorStop(0, 'rgba(255,255,255,.22)'); vid.addColorStop(0.35, 'rgba(255,255,255,0)'); x.fillStyle = vid; x.beginPath(); x.arc(R, R, R * RM.re, 0, Math.PI * 2); x.arc(R, R, R * RM.ri, 0, Math.PI * 2, true); x.fill();
  const filete = (r, w) => { x.lineWidth = w; x.strokeStyle = '#8a5a14'; x.beginPath(); x.arc(R + 0.8, R + 1.2, r, 0, Math.PI * 2); x.stroke(); x.strokeStyle = '#f6d98a'; x.beginPath(); x.arc(R, R, r, 0, Math.PI * 2); x.stroke(); };
  filete(R * (RM.re + 0.005), R * 0.028);
  _textoCirculo(x, txt, R, R, R * (RM.ri + RM.re) / 2, Math.round(R * 0.105), ESMALTE.texto, ['rgba(20,10,0,.75)', 'rgba(255,250,220,.55)']);
  x.fillStyle = ESMALTE.rojo[0]; _estrella(x, R, R + R * (RM.ri + RM.re) / 2, R * 0.05); x.fill(); x.strokeStyle = '#f6d98a'; x.lineWidth = 1.2; x.stroke();
}
// el medallón central sobresale: sombra sobre el anillo, bisel de oro con luz arriba y sombra abajo
function _medallon(x, R, pinta) {
  const r = R * RM.ri;
  x.save(); x.filter = 'blur(3px)'; x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(R + R * 0.025, R + R * 0.04, r, 0, Math.PI * 2); x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(R, R, r, 0, Math.PI * 2); x.clip(); pinta(r); x.restore();
  const b = x.createLinearGradient(R - r, R - r, R + r, R + r); b.addColorStop(0, '#fff4c8'); b.addColorStop(0.45, '#e0b050'); b.addColorStop(1, '#6a4210');
  x.lineWidth = R * 0.045; x.strokeStyle = b; x.beginPath(); x.arc(R, R, r - R * 0.012, 0, Math.PI * 2); x.stroke();
  x.lineWidth = R * 0.012; x.strokeStyle = 'rgba(60,30,0,.55)'; x.beginPath(); x.arc(R, R, r - R * 0.04, 0, Math.PI * 2); x.stroke();
}
monedaCara = function (id) {
  if (_MON[id]) return _MON[id];
  const x0 = PREMIO[id]; if (!x0 || id === 'mo_clasica') return '';
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  if (!x0.per) {
    const logo = _logoCirculo(Math.round(R * 1.6)); if (!logo) return '';
    _anillo12(x, R, '· FERLANER · MÜNCHEN · CLUB DE CAMPO ·');
    _medallon(x, R, r => x.drawImage(logo, R - r, R - r, r * 2, r * 2));
  } else {
    const img = _AVIMG[x0.per.name]; if (!img || !img.complete || !img.naturalWidth) return '';
    _anillo12(x, R, `· CLUB DE CAMPO · ${x0.per.name.toUpperCase()} · MMXXVI ·`);
    const P = Math.round(R * RM.ri * 2), ret = _retrato12(img, P);
    _medallon(x, R, r => {
      const rj = x.createRadialGradient(R, R, r * 0.4, R, R, r); rj.addColorStop(0, ESMALTE.rojo[0]); rj.addColorStop(1, ESMALTE.rojo[1]); x.fillStyle = rj; x.fillRect(0, 0, S, S);
      x.drawImage(ret, R - r, R - r, r * 2, r * 2);
      const v = x.createRadialGradient(R, R, r * 0.78, R, R, r); v.addColorStop(0, 'rgba(120,14,20,0)'); v.addColorStop(1, 'rgba(120,14,20,.55)'); x.fillStyle = v; x.fillRect(0, 0, S, S);
    });
  }
  const br = x.createLinearGradient(0, 0, S, S); br.addColorStop(0.12, 'rgba(255,255,255,.14)'); br.addColorStop(0.36, 'rgba(255,255,255,0)'); x.fillStyle = br; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  return (_MON[id] = cv.toDataURL('image/png'));
};
window.monedaCara = monedaCara;
monedaCruz = function () {
  if (_MON_CRUZ) return _MON_CRUZ;
  const S = 256, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  _anillo12(x, R, '· CARA O CRUZ · CLUB DE CAMPO ·');
  _medallon(x, R, r => {
    const rj = x.createRadialGradient(R * 0.85, R * 0.8, r * 0.1, R, R, r); rj.addColorStop(0, ESMALTE.rojo[0]); rj.addColorStop(1, ESMALTE.rojo[1]); x.fillStyle = rj; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#e0b050'; x.lineWidth = R * 0.035;
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + s * (0.35 + i * 0.3); x.beginPath(); x.ellipse(R + Math.cos(a) * r * 0.74, R + Math.sin(a) * r * 0.74, R * 0.09, R * 0.035, a + s * 1.3, 0, Math.PI * 2); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.round(S * 0.17)}px 'CdC Fat', Georgia, serif`;
    x.fillStyle = 'rgba(40,0,0,.7)'; x.fillText('CRUZ', R + 2, R + 3); x.fillStyle = '#fff1c0'; x.fillText('CRUZ', R - 1.2, R - 1.2); x.fillStyle = '#d9a845'; x.fillText('CRUZ', R, R);
    x.fillStyle = '#f0c860'; _estrella(x, R, R - r * 0.48, R * 0.09); x.fill(); _estrella(x, R, R + r * 0.48, R * 0.09); x.fill();
  });
  const br = x.createLinearGradient(0, 0, S, S); br.addColorStop(0.12, 'rgba(255,255,255,.14)'); br.addColorStop(0.36, 'rgba(255,255,255,0)'); x.fillStyle = br; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
  return (_MON_CRUZ = cv.toDataURL('image/png'));
};
window.monedaCruz = monedaCruz;

// ── 3) Jarra bávara: la jarra de gres (Trato) más grande y el barril (Supertrato, cada tres) más pequeño ──
// Van dentro de un grupo propio para que las animaciones de la mesa, que escalan el grupo entero, respeten las proporciones.
{
  const J = JARRAS.bavara, jar0 = J.jar, bot0 = J.bot;
  J.jar = function () { const g = jar0(); g.scale.set(1.18, 1.5, 1.18); const w = new THREE.Group(); w.add(g); return w; };   // antes 1,15
  J.bot = function () { const g = bot0(); g.scale.setScalar(0.82 / 1.2); const w = new THREE.Group(); w.add(g); w.scale.setScalar(1.2); return w; };   // antes 1,25
  _JPREV.delete('bavara');
}

// ── 4) BRINDIS ÉPICO: las jarras se levantan, cogen impulso y chocan justo por el borde (nunca se atraviesan) ──
// El choque se calcula con la forma real de la jarra: se toman sus vértices y, para cada inclinación, se mide cuánto
// sobresale hacia el centro. Así cada jarra se coloca exactamente a esa distancia (más un pelo) del plano del choque.
{
  const u0 = FI.update; FI.escala = 1; FI.update = dt => u0(dt * (FI.escala || 1));   // cámara lenta en el choque
  const l0 = FI.limpiar; FI.limpiar = () => { FI.escala = 1; l0(); };
}
function _vasoBrindis(J) { return J.vaso === 'bot' ? J.bot() : J.jar(); }   // con qué se brinda (la jarra bávara: con la de gres)
function _vineta(dur) { const d = document.createElement('div'); d.className = 'm12-vineta'; document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), dur * 1000); setTimeout(() => d.remove(), dur * 1000 + 700); }
_brindis = function (B) {
  const J = JARRAS[jarraActual()] || JARRAS.cana, esc = 3.0, gap = 0.004, vino = !!J.vino;
  const centro = B.p.clone().addScaledVector(B.f, 2.05).addScaledVector(B.up, -0.04);
  const rig = new THREE.Group(); rig.name = 'brindis12'; rig.position.copy(centro);
  rig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.r, B.up, B.f.clone().negate()));   // de frente a la cámara
  scene.add(rig);
  // forma de la jarra
  const j0 = _vasoBrindis(J); j0.updateMatrixWorld(true); const s0 = j0.scale.x, pts = [], v = new THREE.Vector3();
  j0.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, paso = Math.max(1, Math.floor(P.count / 900)); for (let i = 0; i < P.count; i += paso) pts.push(v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone()); });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
  const asa = x1 > -x0 ? 1 : -1, hc = (y0 + y1) / 2 * esc, giro = 0.28;
  const jarras = [-1, 1].map(lado => {
    const piv = new THREE.Group(), j = _vasoBrindis(J);
    const yaw = (asa === lado ? 0 : Math.PI) + lado * giro;   // el asa mira hacia fuera, un poco girada hacia la cámara
    j.rotation.y = yaw; j.scale.multiplyScalar(esc); j.position.y = -hc; piv.add(j); rig.add(piv);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const loc = pts.map(p => [(c * p.x + s * p.z) * esc, p.y * esc - hc, (-s * p.x + c * p.z) * esc]);   // en el marco del pivote, sin inclinar
    const borde = pts.filter(p => p.y > y1 - (y1 - y0) * 0.06).map(p => p.clone().divideScalar(s0));   // puntos del borde (para la espuma que rebosa)
    return { lado, piv, j, loc, borde };
  });
  // cuánto sobresale hacia el centro con una inclinación dada (y el punto que toca)
  const sobresale = (J1, inc) => {
    const c = Math.cos(inc), s = Math.sin(inc); let m = -1e9, q = null;
    for (const [x, y, z] of J1.loc) { const xr = c * x - s * y, val = -J1.lado * xr; if (val > m) { m = val; q = [xr, s * x + c * y, z]; } }
    return { m, q };
  };
  let choque = false, tc = 0;
  const INC = 0.3, T1 = 0.55, T2 = 0.8;
  const anim = { edad: 0,
    paso(dt, t) {
      let contacto = null;
      jarras.forEach(J1 => {
        const L = J1.lado; let inc, extra, sube, haciaCam = 0, cab = 0;
        if (t < T1) { const e = 1 - Math.pow(1 - t / T1, 3); inc = L * (-0.18 + 0.26 * e); extra = 1.25 - 0.7 * e; sube = -1.7 * (1 - e); }
        else if (t < T2) { const e = Math.pow((t - T1) / (T2 - T1), 2); inc = L * (0.08 + (INC - 0.08) * e); extra = 0.55 * (1 - e); sube = 0.03 * e; }
        else {
          const tau = t - T2, rebote = 0.2 * Math.exp(-tau * 4.2) * Math.abs(Math.sin(tau * 10));
          inc = L * (INC + 0.09 * Math.exp(-tau * 4.5) * Math.sin(tau * 13)); extra = rebote + 0.006 * Math.sin(t * 2.1 + L); sube = 0.03 + 0.015 * Math.sin(t * 1.7);
          if (t > 3.25) { const e = Math.min(1, (t - 3.25) / 0.8), e2 = e * e; extra += e2 * 0.9; sube += e2 * 1.5; haciaCam = e2 * 0.5; cab = -e2 * 0.7; inc = L * (INC + 0.25 * e); }
        }
        const { m, q } = sobresale(J1, inc);
        J1.piv.position.set(L * (m + gap + extra), sube, haciaCam); J1.piv.rotation.set(cab, 0, inc);
        if (L > 0 && q) contacto = q;
      });
      if (!choque && t >= T2) {
        choque = true; tc = t; rig.updateMatrixWorld(true);
        const p = contacto ? rig.localToWorld(new THREE.Vector3(0, contacto[1] + jarras[1].piv.position.y, contacto[2])) : centro.clone();
        _choque12(p, B, vino);
      }
      if (choque && t - tc < 1.2 && t - tc > 0.05) {   // la espuma rebosa por el borde después del golpe
        jarras.forEach(J1 => { for (let k = 0; k < 2; k++) { const b = J1.borde[Math.floor(Math.random() * J1.borde.length)]; if (!b) continue; const w = J1.j.localToWorld(b.clone());
          const c = vino ? [0.42, 0.02, 0.06] : [1, 0.97, 0.9];
          FI.espuma.L.push({ x: w.x, y: w.y, z: w.z, vx: _rnd(-0.3, 0.3), vy: _rnd(-0.2, 0.4), vz: _rnd(-0.3, 0.3), g: -4.5, drag: 1.2, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, s: vino ? _rnd(0.008, 0.014) : _rnd(0.014, 0.03), r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(0.9, 1.5) }); } });
      }
      return t < 4.1;
    },
    fin() { scene.remove(rig); } };
  FI.VIVOS.push(anim);
  _ok(() => sfx.whoosh()); FI.en(T1, () => _ok(() => sfx.whoosh()));
  FI.en(T2 + 0.04, () => _rotulo('¡SALUD!'));
  _vineta(4.0);
  return 4.4;
};
function _choque12(p, B, vino) {
  FI.escala = 0.2; FI.en(0.11, () => { FI.escala = 1; });   // medio segundo de cámara lenta justo en el choque
  _ok(() => { sfx.clink(); setTimeout(() => sfx.clink(), 70); setTimeout(() => sfx.coin(), 140); setTimeout(() => sfx.victory(), 420); });
  addTrauma(0.38); fxFlash(p, 0xffe2a0, 1.5, 0.4); fxRing(p, 0xffe6a0, 1.1, 0.7, 0.06, true); FI.fogonazo(p, 0xffd890, 9);
  // estrella de chispas en el punto del choque
  for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI * 2, s = _rnd(1.2, 4.2); FI.chispa(p, new THREE.Vector3().addScaledVector(B.r, Math.cos(a) * s).addScaledVector(B.up, Math.sin(a) * s).addScaledVector(B.f, -_rnd(0, 1.2)), i % 3 ? 0xfff1c0 : 0xffc864, _rnd(0.05, 0.1), _rnd(0.35, 0.8), -2, 2.5, i % 2); }
  // espuma y cerveza (o vino, con la copa): un abanico hacia arriba y hacia los lados, y algo hacia la cámara;
  // sale de todo el borde que choca, no de un punto
  const espuma = vino ? _rgb(0x8a0c1e) : [1, 0.98, 0.93], cerveza = vino ? _rgb(0x5a0410) : _rgb(0xf0a21a);
  const n = FXQ < 1 ? 170 : 300;
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1, a = _rnd(0.15, 1.35), s = _rnd(1.2, 3.6);
    const vv = new THREE.Vector3().addScaledVector(B.up, Math.sin(a) * s + 0.6).addScaledVector(B.r, lado * Math.cos(a) * s * 0.85).addScaledVector(B.f, -_rnd(-0.4, 1.4));
    const ces = i % 3 === 0, c = ces ? cerveza : espuma;
    const o = p.clone().addScaledVector(B.r, _rnd(-0.07, 0.07)).addScaledVector(B.up, _rnd(-0.08, 0.03)).addScaledVector(B.f, _rnd(-0.12, 0.12));
    FI.espuma.L.push({ x: o.x, y: o.y, z: o.z, vx: vv.x, vy: vv.y, vz: vv.z, g: -7.8, drag: 0.45, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, s: ces || vino ? _rnd(0.007, 0.016) : _rnd(0.012, 0.032), r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(2.0, 3.0) });
  }
}

// ── 5) Títulos de los personajes: tres por personaje, como los ha escrito la pandilla, en masculino o en femenino ──
// [masculino, femenino, forma original]. La forma original es la que se escribió; en Premios se puede elegir la otra.
const TITULOS12 = {
  Naiara: [['El borracho del Bender', 'La borracha del Bender', 'f'], ['El Papá pato', 'La Mamá pato', 'f'], ['El Jefe', 'La Jefa', 'f']],
  Guille: [['El monstruo del Kindin', 'La monstrua del Kindin', 'm'], ['Lokineh', 'Lokineh', 'm'], ['El Potix', 'La Potix', 'm']],
  'Román': [['El púgil del Camelot', 'La púgil del Camelot', 'm'], ['El Ayudante', 'La Ayudante', 'm'], ['Manny manitas', 'Manny manitas', 'm']],
  Plaza: [['El adepto del Paki', 'La adepta del Paki', 'm'], ['Patriota', 'Patriota', 'm'], ['El Crack del futbolín', 'La Crack del futbolín', 'm']],
  Alex: [['El niñito del Barvel', 'La niñita del Barvel', 'm'], ['El Ebrio', 'La Ebria', 'm'], ['El Perlita', 'La Perlita', 'm']],
  Virginia: [['El exclusivo del The Doctor', 'La exclusiva del The Doctor', 'f'], ['El del Desparpajo', 'La del Desparpajo', 'f'], ['El VIP', 'La VIP', 'f']],
  Zurdo: [['El que pincha en Berlín', 'La que pincha en Berlín', 'm'], ['El Polinizador', 'La Polinizadora', 'm'], ['El viajero', 'La viajera', 'm']],
  Celes: [['El camarero del Peters', 'La camarera del Peters', 'm'], ['El del TDAH', 'La del TDAH', 'm'], ['El Coleccionista de monos', 'La Coleccionista de monos', 'm']],
  Sergy: [['El guitarrista de la imprenta', 'La guitarrista de la imprenta', 'm'], ['El del País Vasco', 'La del País Vasco', 'm'], ['El Creativo', 'La Creativa', 'm']],
  Laura: [['El habitual del Lucky', 'La habitual del Lucky', 'f'], ['El Risueño', 'La Risueña', 'f'], ['El Loco de los gatos', 'La Loca de los gatos', 'f']],
  Beto: [['El productor del Cocoon Club', 'La productora del Cocoon Club', 'm'], ['El de las ocurrencias', 'La de las ocurrencias', 'm'], ['Don Beethoven', 'Doña Beethoven', 'm']],
  'Jose Angel': [['El pesado del Pippers', 'La pesada del Pippers', 'm'], ['El gracioso', 'La graciosa', 'm'], ['El Pescador Canario', 'La Pescadora Canaria', 'm']],
  Kike: [['El ingeniero Paniagua', 'La ingeniera Paniagua', 'm'], ['El que las mata callando', 'La que las mata callando', 'm'], ['El del Manolo 72', 'La del Manolo 72', 'm']],
  Elvira: [['El surfero de La Latina', 'La surfera de La Latina', 'm'], ['El Naturalista', 'La Naturalista', 'm'], ['El Garrapatero', 'La Garrapatera', 'm']],
  Mario: [['El del Bar Caribe', 'La del Bar Caribe', 'm'], ['El de los Gstar', 'La de los Gstar', 'm'], ['Fucking Panza', 'Fucking Panza', 'm']],
  Nacho: [['El famoso del Kandhavia', 'La famosa del Kandhavia', 'm'], ['El Pacense', 'La Pacense', 'm'], ['El Humilde', 'La Humilde', 'm']],
  Lele: [['El que cierra Ambigú', 'La que cierra Ambigú', 'm'], ['El de las liadas', 'La de las liadas', 'm'], ['El Xulo', 'La Xula', 'm']],
  Fer: [['El partidazo de la Perla', 'La partidaza de la Perla', 'm'], ['El mozo rural', 'La moza rural', 'm'], ['El del vozarrón', 'La del vozarrón', 'm']],
  More: [['El de los bailoteos del Cotton', 'La de los bailoteos del Cotton', 'm'], ['El desaparecido', 'La desaparecida', 'm'], ['El Alcalde', 'La Alcaldesa', 'm']],
  Lidia: [['El Historiador del Centenera', 'La Historiadora del Centenera', 'f'], ['El Amable', 'La Amable', 'f'], ['El Ávido Lector', 'La Ávida Lectora', 'f']],
};
// victorias contra la IA con cada personaje (desbloquean el 2.º y el 3.º título)
const _conPers = () => (COL.stats.conPers = COL.stats.conPers || {});
C9.conPers = (n, k) => [`Gana ${k} partida${k > 1 ? 's' : ''} contra la IA jugando con ${n}`, () => (_conPers()[n] || 0) >= k, () => [_conPers()[n] || 0, k]];
endGame = (o => function () {
  try {
    if (modoIA() && !G._premiosIA && G.iaOpts && G.iaOpts.yo) {
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort((a, b) => b.total - a.total);
      const w = sc.find(s => !s.corrupta) || sc[0];
      if (w && w.i === G.humano) { const c = _conPers(); c[G.iaOpts.yo] = (c[G.iaOpts.yo] || 0) + 1; }
    }
  } catch (e) { console.error(e); }
  return o.apply(this, arguments);
})(endGame);
window.endGame = endGame;
// forma elegida: 'orig' (como se escribió), 'm' o 'f'
const formaTitulo = () => (COL.premios && COL.premios.formaTitulo) || 'orig';
const _tituloTxt = x => x.formas[formaTitulo() === 'orig' ? (x.formas[2] === 'f' ? 1 : 0) : formaTitulo() === 'f' ? 1 : 0];
{
  const precios = [300, 450, 600];
  PERSONAJES_CARTAS.forEach(p => {
    const T = TITULOS12[p.name]; if (!T) return;
    const i0 = PREMIOS.findIndex(x => x.id === 'ti_' + p.id);
    const objs = T.map((f, k) => {
      const x = k === 0 && i0 >= 0 ? PREMIOS[i0] : { id: `ti_${p.id}_${k + 1}`, tipo: 'titulo', per: p };
      Object.assign(x, { formas: f, precio: precios[k], cond: k === 0 ? [C9.personaje(p.name)] : [C9.conPers(p.name, k === 1 ? 1 : 3)] });
      delete x.nombre; Object.defineProperty(x, 'nombre', { get() { return _tituloTxt(this); }, configurable: true, enumerable: true });
      return x;
    });
    if (i0 >= 0) PREMIOS.splice(i0 + 1, 0, objs[1], objs[2]); else PREMIOS.push(...objs);
  });
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}
M7.formaTitulo = function (f) { COL.premios.formaTitulo = f; colGuardar(); this.pinta(); };
M7.p_premios = (o => function () {
  const h = o.apply(this, arguments);
  if (this.tabP !== 'titulo') return h;
  const f = formaTitulo(), b = (k, t) => `<button class="${f === k ? 'on' : ''}" onclick="M7.formaTitulo('${k}')">${t}</button>`;
  const ctl = `<div class="m12-forma"><span>Tus títulos en</span>${b('orig', 'Como los escribió la pandilla')}${b('m', 'Masculino · «El…»')}${b('f', 'Femenino · «La…»')}</div>`;
  return h.replace(/(<p class="m7-p m9-intro">[\s\S]*?<\/p>)/, '$1' + ctl);
})(M7.p_premios);
{ const t = TIPOS10.find(t => t[0] === 'titulo'); if (t) t[2] = 'La frase que sale bajo tu nombre. Cada personaje trae tres: el de su sitio, que llega con él, y dos más que se ganan jugando con él contra la IA. Puedes ponerlos en masculino o en femenino.'; }
// la espuma brillaba sola (emisiva) y el vino salía rosado: ahora el color lo pone la luz de la escena
try { FI.espuma.im.material.emissive.setHex(0x2a2620); } catch (e) { }
