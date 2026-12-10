// ══════════════ v13 · VITRINA 3D: ver los premios antes de comprarlos ══════════════
// Jarras, fichas, monedas y fundas se ven en una vitrina 3D (girando sobre una peana; se pueden girar con el dedo).
// Tapetes y escenarios se ven en la propia mesa: se aplican un momento y la cámara da la vuelta.
// Si el premio está bloqueado, delante cuelga un candado con su precio y dos cadenas cruzadas: se ve, pero no del todo.
// Al comprarlo desde la vitrina, el candado se abre y las cadenas caen.

const VER13 = ['jarra', 'ficha', 'moneda', 'funda', 'tapete', 'escenario'];
const VIT = { on: false, modo: null, id: null, r: null, sc: null, cam: null, giro: null, cont: null, lock: null, t: 0, prev: 0, rot: 0, auto: 0.35, arr: null, fit: null, deshacer: null, luzCam: null, raf: 0 };
const _TIPO13 = { jarra: 'Jarras', ficha: 'Fichas Ferlaner', moneda: 'Moneda de cara o cruz', funda: 'Fundas', tapete: 'Tapete', escenario: 'Escenario' };

// ── Materiales del candado y las cadenas (una vez) ──
const _LK = {};
function _lkMats() {
  if (_LK.oro) return _LK;
  _LK.oro = new THREE.MeshStandardMaterial({ color: lin(0xd8a83e), metalness: 0.92, roughness: 0.26, envMapIntensity: 1.3 });
  _LK.acero = new THREE.MeshStandardMaterial({ color: lin(0xdfe3e8), metalness: 0.95, roughness: 0.16, envMapIntensity: 1.4 });
  _LK.cadena = new THREE.MeshStandardMaterial({ color: lin(0xb4b8be), metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2 });
  _LK.negro = new THREE.MeshStandardMaterial({ color: 0x0c0806, roughness: 0.6 });
  const rr2 = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  _LK.cuerpo = new THREE.ExtrudeGeometry(rr2(1, 0.82, 0.16), { depth: 0.26, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 8 }); _LK.cuerpo.translate(0, 0, -0.13);
  const ojo = new THREE.Shape(); ojo.absarc(0, 0.07, 0.085, 0, Math.PI * 2); const pie = new THREE.Shape(); pie.moveTo(-0.045, 0.02); pie.lineTo(0.045, 0.02); pie.lineTo(0.07, -0.2); pie.lineTo(-0.07, -0.2); pie.closePath();
  _LK.ojo = mergeGeos([new THREE.ShapeGeometry(ojo, 24), new THREE.ShapeGeometry(pie)]);
  _LK.arco = mergeGeos([new THREE.TorusGeometry(0.29, 0.075, 16, 40, Math.PI).translate(0, 0.62, 0), new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16).translate(-0.29, 0.41, 0), new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16).translate(0.29, 0.41, 0)]);
  _LK.arco.translate(0.29, 0, 0);   // el pivote del arco es la pata izquierda (así se abre girando)
  _LK.eslabon = new THREE.TorusGeometry(0.1, 0.026, 8, 18); _LK.eslabon.scale(1.55, 1, 1);
  _LK.etiq = new THREE.PlaneGeometry(0.78, 0.44);
  return _LK;
}
function _etiquetaTex(x) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 288; const c = cv.getContext('2d');
  c.fillStyle = '#f4e8cc'; rr(c, 8, 8, 496, 272, 28); c.fill(); c.lineWidth = 10; c.strokeStyle = '#a8231e'; rr(c, 18, 18, 476, 252, 22); c.stroke();
  c.fillStyle = '#5a3a14'; c.beginPath(); c.arc(62, 144, 18, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f4e8cc'; c.beginPath(); c.arc(62, 144, 9, 0, Math.PI * 2); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (x.precio) {
    c.fillStyle = '#2a1806'; c.font = "700 46px 'CdC Gothic', Georgia, serif"; c.fillText('BLOQUEADO', 290, 78);
    c.font = "128px 'CdC Fat', Georgia, serif"; const t = String(x.precio); c.fillStyle = '#7a1410'; c.fillText(t, 262, 178);
    const w = c.measureText(t).width; const mx = 262 + w / 2 + 52, my = 172;   // medalla
    c.fillStyle = '#c0281e'; c.beginPath(); c.moveTo(mx - 22, my - 58); c.lineTo(mx - 4, my - 20); c.lineTo(mx + 4, my - 20); c.lineTo(mx + 22, my - 58); c.closePath(); c.fill();
    const g = c.createRadialGradient(mx - 8, my - 8, 4, mx, my, 34); g.addColorStop(0, '#fff1b8'); g.addColorStop(0.6, '#e0ac3c'); g.addColorStop(1, '#8a5a14'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, 32, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a5a14'; _estrella(c, mx, my, 16); c.fill();
  } else {
    c.fillStyle = '#2a1806'; c.font = "700 46px 'CdC Gothic', Georgia, serif"; c.fillText('BLOQUEADO', 290, 84);
    c.font = "30px Georgia, serif"; c.fillStyle = '#7a1410';
    const txt = premioCondTxt(x, true) || 'Se gana jugando', pal = txt.split(' '); let l = '', ys = 150; const lin2 = [];
    pal.forEach(p => { if (c.measureText(l + p).width > 380) { lin2.push(l); l = ''; } l += p + ' '; }); lin2.push(l);
    lin2.slice(0, 3).forEach((t, i) => c.fillText(t.trim(), 290, ys + i * 38));
  }
  const t = new THREE.CanvasTexture(cv); prepTex(t); return t;
}
// El candado: cuerpo de latón, arco de acero, bocallave, etiqueta con el precio y dos cadenas cruzadas detrás
function candado13(x, ancho) {
  const L = _lkMats(), g = new THREE.Group(), cuerpo = new THREE.Mesh(L.cuerpo, L.oro), ojo = new THREE.Mesh(L.ojo, L.negro), arco = new THREE.Mesh(L.arco, L.acero);
  ojo.position.z = 0.196; arco.position.set(-0.29, 0, 0);
  const tex = _etiquetaTex(x), etq = new THREE.Mesh(L.etiq, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.7, side: THREE.DoubleSide }));
  const piv = new THREE.Group(); piv.position.set(0.5, -0.28, 0.12); etq.position.set(0.34, -0.3, 0); piv.add(etq);
  const hilo = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, -0.08, 0)]), new THREE.LineBasicMaterial({ color: 0x3a2a14 }));
  piv.add(hilo);
  const cuerpoG = new THREE.Group(); cuerpoG.add(cuerpo, ojo, arco, piv); g.add(cuerpoG);
  // cadenas: eslabones alternos a lo largo de dos diagonales que se cruzan en el candado
  const n = Math.ceil(ancho / 0.17) + 4, cad = new THREE.InstancedMesh(L.eslabon, L.cadena, n * 2), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
  const eje = [];
  [0.62, -0.62].forEach((ang, c) => {
    const d = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0); eje.push(d);
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * 0.17; V.copy(d).multiplyScalar(s); V.z = -0.32 - c * 0.05;
      Q.setFromEuler(new THREE.Euler(i % 2 ? Math.PI / 2 : 0, 0, ang)); M.compose(V, Q, S); cad.setMatrixAt(c * n + i, M);
    }
  });
  cad.instanceMatrix.needsUpdate = true; g.add(cad);
  [cuerpo, arco, cad].forEach(m => { m.castShadow = true; });
  const st = { g, cuerpoG, arco, piv, cad, n, eje, t: 0, abriendo: -1, base: cad.instanceMatrix.array.slice() };
  st.paso = dt => {
    st.t += dt; piv.rotation.z = Math.sin(st.t * 1.7) * 0.16; cuerpoG.rotation.z = Math.sin(st.t * 1.1) * 0.025;
    if (st.abriendo >= 0) {
      const a = (st.abriendo += dt);
      arco.position.y = Math.min(1, a / 0.22) * 0.24; arco.rotation.y = -Math.min(1, Math.max(0, (a - 0.2) / 0.3)) * 1.3;   // salta el arco y gira
      if (a > 0.45) { const b = a - 0.45; cuerpoG.position.y = -4.5 * b * b; cuerpoG.rotation.z = b * 2.2; }
      if (a > 0.3) {   // las cadenas se sueltan hacia los lados y caen
        const b = a - 0.3, arr = cad.instanceMatrix.array;
        for (let i = 0; i < n * 2; i++) { const c = i < n ? 0 : 1, lado = (i % n) < n / 2 ? -1 : 1, e = st.eje[c];
          arr[i * 16 + 12] = st.base[i * 16 + 12] + e.x * lado * b * 1.6; arr[i * 16 + 13] = st.base[i * 16 + 13] + e.y * lado * b * 1.6 - 3.5 * b * b; }
        cad.instanceMatrix.needsUpdate = true;
      }
      if (a > 1.4) { g.visible = false; st.abriendo = -2; }
    }
  };
  st.abrir = () => { if (st.abriendo < 0 && st.abriendo !== -2) st.abriendo = 0; };
  return st;
}

// ── Lo que se enseña de cada tipo (en la vitrina) ──
function _texDataURL13(url) { const im = new Image(), t = new THREE.Texture(im); prepTex(t); im.onload = () => { t.needsUpdate = true; }; im.src = url; return t; }
function _monedaLisa13(txt) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  const g = c.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.55, '#e0b050'); g.addColorStop(1, '#8a5a14');
  c.fillStyle = g; c.beginPath(); c.arc(128, 128, 128, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(90,58,10,.6)'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "60px 'CdC Fat', Georgia, serif"; c.fillStyle = 'rgba(60,30,0,.6)'; c.fillText(txt, 130, 132); c.fillStyle = '#fff4c8'; c.fillText(txt, 127, 128);
  return cv.toDataURL('image/png');
}
function _matsFicha13(k) {
  if (!_fichaBase) try { aplicarFicha(); } catch (e) { }
  const { mats } = ferCoinParts(), e = mats[0].clone(), f = mats[1].clone(), F = FICHAS[k];
  if (!_FICHA_TX11[k]) { const cv = fichaCanvas(k); if (cv) { _FICHA_TX11[k] = prepTex(new THREE.CanvasTexture(cv)); _FICHA_BUMP[k] = new THREE.CanvasTexture(_alturas(cv)); } }
  f.map = f.emissiveMap = _FICHA_TX11[k] || f.map; f.bumpMap = _FICHA_BUMP[k] || null; f.bumpScale = k === 'clasica' ? 0.0012 : 0.0028;
  if (k === 'clasica') { if (_fichaBase) { f.color.copy(_fichaBase.color); f.metalness = _fichaBase.m; f.roughness = _fichaBase.r; e.color.copy(_fichaBase.edge); } e.map = _BASE11.edgeMap; e.bumpMap = _BASE11.edgeBump; e.metalness = 0.92; e.roughness = 0.3; }
  else { f.color.set(0xffffff); f.metalness = Math.min(0.75, F.metal * 0.8); f.roughness = F.rugos; e.color.copy(lin(F.canto)); e.metalness = F.metal; e.roughness = F.rugos + 0.05; e.map = null; e.bumpMap = k === 'plata' ? _BASE11.edgeBump : null; }
  return [e, f];
}
function _conFunda13(ref, f) { const o = fundaActual; fundaActual = () => ref; try { return f(); } finally { fundaActual = o; } }
const _CONT13 = {
  jarra(x) {
    const J = JARRAS[x.ref] || JARRAS.cana, g = new THREE.Group(), a = J.jar(), b = J.bot();
    const ba = new THREE.Box3().setFromObject(a), bb = new THREE.Box3().setFromObject(b), wa = ba.max.x - ba.min.x, wb = bb.max.x - bb.min.x;
    a.position.x = -(wa / 2 + 0.03); b.position.x = wb / 2 + 0.03; a.rotation.y = 0.35; b.rotation.y = -0.2; g.add(a, b); return g;
  },
  ficha(x) {
    const k = x.ref, g = new THREE.Group(), mats = _matsFicha13(k), F = FORMA_FICHA[k] || {}, geo = F.bisel ? geoFicha(k) : _BASE11.geo;
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(geo, mats); m.position.set(-0.17 + (_hr(i * 7) - 0.5) * 0.01, COIN_H / 2 + i * COIN_H, (_hr(i * 3) - 0.5) * 0.01); m.rotation.y = i * 0.9; m.castShadow = true; g.add(m); }
    const de = new THREE.Mesh(geo, mats); de.position.set(0.16, COIN_R * 0.98, 0.02); de.rotation.set(Math.PI / 2 - 0.25, 0, 0); de.castShadow = true; g.add(de);
    g.userData.limpia = () => mats.forEach(m => m.dispose());
    return g;
  },
  moneda(x) {
    const R = 0.2, H = 0.028, g = new THREE.Group(), w = new THREE.Group();
    const cara = x.id === 'mo_clasica' ? _monedaLisa13('CARA') : monedaCara(x.id), cruz = x.id === 'mo_clasica' ? _monedaLisa13('CRUZ') : monedaCruz();
    const tc = _texDataURL13(cara), tx = _texDataURL13(cruz);
    const mc = new THREE.MeshStandardMaterial({ map: tc, metalness: 0.35, roughness: 0.35, emissive: 0xffffff, emissiveMap: tc, emissiveIntensity: 0.18 }), mx = new THREE.MeshStandardMaterial({ map: tx, metalness: 0.35, roughness: 0.35, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.18 });
    const me = new THREE.MeshStandardMaterial({ color: lin(0xe0b050), metalness: 0.95, roughness: 0.25, bumpMap: _BASE11.edgeBump || null, bumpScale: 0.004 });
    const f = new THREE.Mesh(new THREE.CircleGeometry(R, 72), mc); f.position.z = H / 2;
    const b = new THREE.Mesh(new THREE.CircleGeometry(R, 72), mx); b.rotation.y = Math.PI; b.position.z = -H / 2;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 72, 1, true), me); c.rotation.x = Math.PI / 2;
    [f, b, c].forEach(m => { m.castShadow = true; w.add(m); });
    w.position.y = R + 0.02; g.add(w); g.userData.moneda = w;
    g.userData.limpia = () => { [tc, tx].forEach(t => t.dispose()); [mc, mx, me].forEach(m => m.dispose()); [f, b, c].forEach(m => m.geometry.dispose()); };
    return g;
  },
  funda(x) {
    const [ta, tr] = _conFunda13(x.ref, () => [backTex(false), backTex(true)]), g = new THREE.Group();
    const a = new THREE.Mesh(CARD_GEO, [EDGE_MAT.paper(), faceMatLit(ta)]), r = new THREE.Mesh(CARD_GEO, [EDGE_MAT.red(), faceMatLit(tr)]);
    a.position.set(-CW * 0.42, CH / 2 + 0.01, 0.06); a.rotation.set(0, 0.28, 0.06); r.position.set(CW * 0.42, CH / 2 + 0.01, -0.06); r.rotation.set(0, -0.28, -0.06);
    a.castShadow = r.castShadow = true; g.add(r, a); return g;
  },
};

// ── La vitrina (un renderizador aparte, solo mientras está abierta) ──
function _vitInit() {
  if (VIT.r) return;
  const cv = document.createElement('canvas'); cv.className = 'm13-lienzo';
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.outputEncoding = renderer.outputEncoding; r.toneMapping = renderer.toneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new THREE.Scene(); sc.environment = ENV_CUBE;
  sc.add(new THREE.HemisphereLight(lin(0xfff1dc), lin(0x2a1a10), 0.75));
  const key = new THREE.DirectionalLight(lin(0xfff0d8), 2.1); key.position.set(1.6, 3.2, 2.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 0.5; key.shadow.camera.far = 12; ['left', 'bottom'].forEach(k => key.shadow.camera[k] = -1.6); ['right', 'top'].forEach(k => key.shadow.camera[k] = 1.6); key.shadow.bias = -0.0006; sc.add(key);
  const rim = new THREE.DirectionalLight(lin(0x9ab8ff), 1.0); rim.position.set(-2.2, 1.4, -1.8); sc.add(rim);
  const spot = new THREE.SpotLight(lin(0xffe2b0), 1.6, 9, 0.5, 0.6); spot.position.set(0, 4.2, 0.6); sc.add(spot); sc.add(spot.target);
  // peana de madera con aro de latón
  const peana = new THREE.Group();
  const mad = new THREE.MeshStandardMaterial({ color: lin(0x5a3418), roughness: 0.55, metalness: 0.05 }), lat = new THREE.MeshStandardMaterial({ color: lin(0xd2a64a), roughness: 0.3, metalness: 0.9 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 0.08, 64), mad); top.position.y = -0.04; top.receiveShadow = true;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.012, 8, 96), lat); aro.rotation.x = Math.PI / 2;
  const fieltro = new THREE.Mesh(new THREE.CircleGeometry(0.94, 64), new THREE.MeshStandardMaterial({ color: lin(0x23365a), roughness: 0.95 })); fieltro.rotation.x = -Math.PI / 2; fieltro.position.y = 0.001; fieltro.receiveShadow = true;
  peana.add(top, aro, fieltro); sc.add(peana);
  const giro = new THREE.Group(); sc.add(giro);
  const cam = new THREE.PerspectiveCamera(34, 1, 0.01, 40);
  Object.assign(VIT, { r, sc, cam, giro, peana, key, spot });
}
function _vitAjusta() {
  if (!VIT.r) return;
  const w = window.innerWidth, h = window.innerHeight; VIT.r.setSize(w, h, false); VIT.cam.aspect = w / h; VIT.cam.updateProjectionMatrix();
  // encuadre: la esfera que envuelve el premio entra entera, algo por encima del centro (abajo va el panel)
  const s = VIT.fit; if (!s) return;
  const fov = VIT.cam.fov * Math.PI / 180, fovH = 2 * Math.atan(Math.tan(fov / 2) * VIT.cam.aspect), d = Math.max(s.r / Math.sin(fov / 2), s.r / Math.sin(fovH / 2)) * 1.12;
  VIT.cam.position.set(0, s.c.y + s.r * 0.55 - (w < 700 ? 0 : 0), d); VIT.cam.lookAt(0, s.c.y - s.r * 0.18, 0);
  VIT.dist = d;
  if (VIT.lock) {   // el candado, entre la cámara y el premio, a un 55 % del camino
    const dl = d * 0.5, vis = 2 * dl * Math.tan(fov / 2), k = Math.min(vis, vis * VIT.cam.aspect) * 0.2;   // en vertical (móvil) manda el ancho
    VIT.lock.g.scale.setScalar(k); VIT.lock.g.position.set(0, s.c.y + s.r * 0.3, d - dl);
    VIT.lock.g.lookAt(VIT.cam.position);
  }
}
function _vitFrame() {
  if (!VIT.on || VIT.modo !== 'vitrina') return;
  VIT.raf = requestAnimationFrame(_vitFrame);
  const now = performance.now(), dt = Math.min(0.05, (now - (VIT.prev || now)) / 1000); VIT.prev = now; VIT.t += dt;
  if (!VIT.arr) VIT.rot += VIT.auto * dt;
  VIT.giro.rotation.y = VIT.rot; VIT.peana.rotation.y = VIT.rot;
  const mo = VIT.cont && VIT.cont.userData.moneda; if (mo) { mo.rotation.y = VIT.t * 1.6; mo.position.y = 0.22 + Math.sin(VIT.t * 1.2) * 0.02; }
  if (VIT.lock) VIT.lock.paso(dt);
  VIT.r.render(VIT.sc, VIT.cam);
}

// ── En la mesa (tapetes y escenarios): se aplica un momento y la cámara da la vuelta ──
updateCam = (o => function (dt, t) {
  o.apply(this, arguments);
  if (!(VIT.on && VIT.modo === 'mesa')) return;
  VIT.t += Math.min(0.05, dt || 0.016); if (!VIT.arr) VIT.rot += 0.16 * Math.min(0.05, dt || 0.016);
  const a = VIT.rot, x = PREMIO[VIT.id], vk = (typeof VIEW !== 'undefined' && VIEW.k) || 1;
  if (x && x.tipo === 'escenario') { cam.position.set(Math.sin(a) * 12.5 * vk, 5.2, Math.cos(a) * 12.5 * vk); cam.lookAt(-Math.sin(a) * 40, -1.5, -Math.cos(a) * 40); }
  else { cam.position.set(Math.sin(a) * 5.4, TABLE_TOP + 6.6, Math.cos(a) * 5.4); cam.lookAt(0, TABLE_TOP, 0); }
  if (VIT.lock) VIT.lock.paso(Math.min(0.05, dt || 0.016));
})(updateCam);
window.updateCam = updateCam;

// ── Panel de abajo: nombre, estado y botones ──
function _vitPanel() {
  const x = PREMIO[VIT.id], tiene = premioTiene(x.id), pts = COL.puntos || 0;
  // en la mesa, el tapete o el escenario que se ve es el de la vista previa: «en uso» se mira en lo guardado
  const uso = tiene && (x.tipo === 'tapete' ? ((COL.premios.usar.tapete || 'azul') === x.ref) : x.tipo === 'escenario' ? (COL.escenario || 'terraza') === x.ref : (typeof premioEnUso === 'function') && premioEnUso(x));
  let estado, bot = '';
  if (tiene) { estado = `<p class="m13-ok">✓ Es tuyo${uso ? ' · lo tienes puesto' : ''}</p>`; bot = uso ? '<button class="btn m13-b" disabled>En uso</button>' : `<button class="btn primary m13-b" onclick="M13.usar()">Usar</button>`; }
  else {
    const cond = premioCondTxt(x); estado = `<p class="m13-bloq">🔒 Bloqueado${cond ? ` · se gana: ${esc(cond)}` : ''}</p>`;
    if (x.precio) bot = pts >= x.precio ? `<button class="btn primary m13-b" onclick="M13.comprar()">Comprar · ${x.precio} 🏅</button>` : `<button class="btn m13-b" disabled>Te faltan ${x.precio - pts} 🏅</button>`;
  }
  const nombre = x.tipo === 'escenario' ? (ESCENARIOS[x.ref] && ESCENARIOS[x.ref].nombre) || x.nombre : x.nombre;
  document.querySelector('#m13-vista .m13-panel').innerHTML = `<small class="m13-tipo">${esc(_TIPO13[x.tipo] || '')}</small><b>${esc(nombre || '')}</b>${x.desc ? `<span>${esc(x.desc)}</span>` : ''}${estado}<div class="m13-bots">${bot}<button class="btn m13-b" onclick="M13.cerrar()">Volver</button></div>`;
}
const M13 = {
  ver(id) {
    const x = PREMIO[id]; if (!x || !VER13.includes(x.tipo)) return;
    if (VIT.on) this.cerrar(true);
    Object.assign(VIT, { on: true, id, t: 0, prev: 0, rot: x.tipo === 'escenario' ? (typeof camCur !== 'undefined' ? camCur : 0) : 0.4, arr: null, lock: null, cont: null, deshacer: null });
    const ov = document.createElement('div'); ov.id = 'm13-vista';
    ov.innerHTML = `<div class="m13-arriba"><button class="m13-x" onclick="M13.cerrar()" aria-label="Volver">‹</button><span>Vista previa</span></div><div class="m13-pista">Arrastra para girar</div><div class="m13-panel"></div>`;
    document.body.appendChild(ov);
    const bloq = !premioTiene(id);
    if (x.tipo === 'tapete' || x.tipo === 'escenario') {
      VIT.modo = 'mesa'; ov.classList.add('m13-mesa'); document.body.classList.add('m13-enmesa');
      const manoV = handG.visible; handG.visible = false; VIT.usado = false;
      if (x.tipo === 'escenario') { const prev = (typeof ESC8 !== 'undefined' && ESC8.actual) || COL.escenario || 'terraza'; aplicarEscenario(x.ref); VIT.deshacer = () => { if (!VIT.usado) aplicarEscenario(prev); handG.visible = manoV; }; }
      else { const prevF = tapeteActual; tapeteActual = () => x.ref; aplicarTapete(); VIT.deshacer = () => { tapeteActual = prevF; aplicarTapete(); handG.visible = manoV; }; }
      if (bloq) {
        const fov = cam.fov * Math.PI / 180, dl = 2.2, vis = 2 * dl * Math.tan(fov / 2);
        VIT.lock = candado13(x, 6.5 * Math.max(1, cam.aspect) + 3); VIT.lock.g.scale.setScalar(Math.min(vis, vis * cam.aspect) * 0.2); VIT.lock.g.position.set(0, -vis * 0.04, -dl); cam.add(VIT.lock.g);
        VIT.luzCam = new THREE.PointLight(lin(0xfff0d0), 1.4, 5); VIT.luzCam.position.set(0.6, 0.8, -1.2); cam.add(VIT.luzCam);
      }
    } else {
      VIT.modo = 'vitrina'; ov.classList.add('m13-vitrina'); _vitInit(); ov.insertBefore(VIT.r.domElement, ov.firstChild);
      const cont = _CONT13[x.tipo](x); VIT.cont = cont; VIT.giro.add(cont);
      const bx = new THREE.Box3().setFromObject(cont), sp = bx.getBoundingSphere(new THREE.Sphere());
      const k = 0.62 / Math.max(0.05, sp.radius); cont.scale.setScalar(k); cont.position.y = -bx.min.y * k + 0.001;   // todos los premios, al mismo tamaño
      const bx2 = new THREE.Box3().setFromObject(cont), sp2 = bx2.getBoundingSphere(new THREE.Sphere());
      VIT.fit = { c: sp2.center, r: Math.max(sp2.radius, 0.55) };
      if (bloq) { const L = candado13(x, 6.5 * Math.max(1, window.innerWidth / window.innerHeight) + 3); VIT.lock = L; VIT.sc.add(L.g); }
      _vitAjusta(); VIT.prev = 0; _vitFrame();
    }
    // girar con el dedo o el ratón
    let x0 = 0, r0 = 0;
    ov.addEventListener('pointerdown', e => { if (e.target.closest('.m13-panel, .m13-arriba')) return; VIT.arr = true; x0 = e.clientX; r0 = VIT.rot; ov.setPointerCapture && ov.setPointerCapture(e.pointerId); });
    ov.addEventListener('pointermove', e => { if (VIT.arr) VIT.rot = r0 + (e.clientX - x0) * 0.01; });
    const suelta = () => { VIT.arr = null; }; ov.addEventListener('pointerup', suelta); ov.addEventListener('pointercancel', suelta);
    VIT.tecla = e => { if (e.key === 'Escape') M13.cerrar(); }; document.addEventListener('keydown', VIT.tecla);
    VIT.redim = () => _vitAjusta(); window.addEventListener('resize', VIT.redim);
    _vitPanel();
    try { sfx.whoosh(); } catch (e) { }
  },
  comprar() {
    const x = PREMIO[VIT.id]; if (!x || !comprarPremio(x.id)) { _vitPanel(); return; }
    try { sfx.coin(); setTimeout(() => sfx.clink(), 180); setTimeout(() => sfx.victory(), 520); } catch (e) { }
    if (VIT.lock) VIT.lock.abrir();
    _vitPanel(); if (typeof M7 !== 'undefined' && M7.aviso) M7.aviso(`¡Desbloqueado! ${x.nombre}`);
  },
  usar() { const x = PREMIO[VIT.id]; if (!x) return; usarPremio(x.id); VIT.usado = true; _vitPanel(); try { sfx.click(); } catch (e) { } },
  cerrar(sinPintar) {
    if (!VIT.on) return;
    VIT.on = false; cancelAnimationFrame(VIT.raf);
    if (VIT.lock) { VIT.lock.g.parent && VIT.lock.g.parent.remove(VIT.lock.g); VIT.lock = null; }
    if (VIT.luzCam) { cam.remove(VIT.luzCam); VIT.luzCam = null; }
    if (VIT.cont) { VIT.giro.remove(VIT.cont); try { VIT.cont.userData.limpia && VIT.cont.userData.limpia(); } catch (e) { } VIT.cont = null; }
    if (VIT.deshacer) { try { VIT.deshacer(); } catch (e) { console.error(e); } VIT.deshacer = null; }
    document.body.classList.remove('m13-enmesa');
    const ov = document.getElementById('m13-vista'); if (ov) ov.remove();
    document.removeEventListener('keydown', VIT.tecla); window.removeEventListener('resize', VIT.redim);
    VIT.modo = null;
    if (!sinPintar && typeof M7 !== 'undefined' && M7.pila && M7.pila.slice(-1)[0] === 'premios') M7.pinta();
  },
};
window.M13 = M13;

// ── En Premios: botón «Ver en 3D» y, si está bloqueado, tocarlo abre la vitrina ──
M7.itemPremio = (o => function (x) {
  const h = o.call(this, x);
  if (!VER13.includes(x.tipo)) return h;
  return h.replace('<div class="m9-prev">', `<div class="m9-prev"><i class="m13-ver" onclick="event.stopPropagation();M13.ver('${x.id}')">👁 Ver en 3D</i>`);
})(M7.itemPremio);
M7.premioClick = (o => function (id) {
  const x = PREMIO[id];
  if (x && VER13.includes(x.tipo) && !premioTiene(id)) { M13.ver(id); return; }
  return o.apply(this, arguments);
})(M7.premioClick);
