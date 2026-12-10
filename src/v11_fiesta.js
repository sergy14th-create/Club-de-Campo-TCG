// ══════════════ v11 · CELEBRACIONES EN 3D sobre la mesa ══════════════
// Confeti de papel de verdad, cohetes con estela y palmeras de chispas que iluminan la mesa, fichas Ferlaner que caen y
// rebotan, brindis con dos jarras 3D que chocan y salpican espuma, y una traca que recorre la mesa petardo a petardo.

const FI = (() => {
  // ── chispas luminosas (un solo draw call, aditivas, con parpadeo) ──
  const N = Math.round(2600 * (FXQ < 1 ? 0.6 : 1));
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), siz = new Float32Array(N), alp = new Float32Array(N);
  const vel = new Float32Array(N * 3), vida = new Float32Array(N), max = new Float32Array(N), grav = new Float32Array(N), drag = new Float32Array(N), s0 = new Float32Array(N), tw = new Float32Array(N);
  const g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(pos, 3), aC = new THREE.BufferAttribute(col, 3), aS = new THREE.BufferAttribute(siz, 1), aA = new THREE.BufferAttribute(alp, 1);
  [aP, aC, aS, aA].forEach(a => a.setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('position', aP); g.setAttribute('aCol', aC); g.setAttribute('aSize', aS); g.setAttribute('aAlpha', aA);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: GLOW_TEX }, uScale: U_PSCALE },
    vertexShader: `attribute vec3 aCol; attribute float aSize; attribute float aAlpha; uniform float uScale; varying vec3 vC; varying float vA;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=aSize*uScale/max(0.1,-mv.z); vC=aCol; vA=aAlpha; }`,
    fragmentShader: `uniform sampler2D uMap; varying vec3 vC; varying float vA;
      void main(){ float t=texture2D(uMap,gl_PointCoord).r; if(vA<=0.001) discard; gl_FragColor=vec4(vC*t*vA*1.8, t*vA); }`,
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
  let ptr = 0, hay = false; const c = new THREE.Color();
  function chispa(p, v, color, size = 0.1, life = 1, gravity = -3, dragK = 1, twinkle = 0) {
    const i = ptr; ptr = (ptr + 1) % N; hay = true;
    pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; vel[i * 3] = v.x; vel[i * 3 + 1] = v.y; vel[i * 3 + 2] = v.z;
    c.set(color); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    s0[i] = siz[i] = size; vida[i] = max[i] = life; grav[i] = gravity; drag[i] = dragK; tw[i] = twinkle; alp[i] = 1;
  }
  let T = 0;
  function upChispas(dt) {
    if (!hay) return; let vivas = 0;
    for (let i = 0; i < N; i++) {
      if (vida[i] <= 0) { alp[i] = 0; continue; } vivas++;
      vida[i] -= dt; const k = Math.max(0, vida[i] / max[i]), dk = Math.max(0, 1 - drag[i] * dt);
      vel[i * 3] *= dk; vel[i * 3 + 1] = vel[i * 3 + 1] * dk + grav[i] * dt; vel[i * 3 + 2] *= dk;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      let a = Math.min(1, (1 - k) * 10) * Math.pow(k, 0.7); if (tw[i]) a *= 0.45 + 0.55 * Math.abs(Math.sin(T * 38 + i * 1.7));
      alp[i] = a; siz[i] = s0[i] * (0.5 + 0.5 * k);
    }
    aP.needsUpdate = aC.needsUpdate = aS.needsUpdate = aA.needsUpdate = true; if (!vivas) hay = false;
  }
  // ── objetos físicos instanciados (papelitos, espuma, fichas) ──
  function cuerpos(geo, material, n, opts = {}) {
    const im = new THREE.InstancedMesh(geo, material, n); im.count = 0; im.frustumCulled = false; im.castShadow = !!opts.sombra; im.receiveShadow = false; im.visible = false; scene.add(im);
    if (opts.color) { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); }
    return { im, n, L: [] };
  }
  const papel = cuerpos(new THREE.PlaneGeometry(0.05, 0.032), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.55, metalness: 0.25 }), 700, { color: true });
  const espuma = cuerpos(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0, color: 0xffffff, emissive: 0x6a6258 }), 380, { color: true });
  let fichas = null;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const R_MESA = 4.95;
  function upCuerpos(C, dt, modo) {
    if (!C.L.length) { if (C.im.visible) { C.im.visible = false; C.im.count = 0; } return; }
    C.im.visible = true; let k = 0;
    for (let i = C.L.length - 1; i >= 0; i--) {
      const o = C.L[i]; o.edad += dt;
      if (o.edad > o.vida) { C.L.splice(i, 1); continue; }
      if (!o.quieto) {
        o.vy += o.g * dt; const dk = Math.max(0, 1 - o.drag * dt); o.vx *= dk; o.vz *= dk; if (o.drag > 1) o.vy *= Math.max(0, 1 - (o.drag - 1) * 0.5 * dt);
        if (modo === 'papel') { o.x += (o.vx + Math.sin(o.edad * o.fr + o.fase) * 0.35) * dt; o.z += (o.vz + Math.cos(o.edad * o.fr * 0.8 + o.fase) * 0.35) * dt; }
        else { o.x += o.vx * dt; o.z += o.vz * dt; }
        o.y += o.vy * dt; o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
        const suelo = Math.hypot(o.x, o.z) < R_MESA ? TABLE_TOP + (o.alto || 0.002) : FLOOR_Y + 0.01;
        if (o.y <= suelo && o.vy < 0) {
          if (modo === 'ficha' && o.botes < 2 && o.vy < -1.2) { o.y = suelo; o.vy *= -0.32; o.vx *= 0.6; o.vz *= 0.6; o.wx *= 0.4; o.wz *= 0.4; o.botes++; if (o.botes === 1 && Math.random() < 0.5) try { sfx.coin(); } catch (e) { } }
          else { o.y = suelo; o.quieto = true; o.rx = modo === 'espuma' ? 0 : -Math.PI / 2 * (modo === 'papel' ? 1 : 0); o.rz = 0; if (modo === 'ficha') { o.rx = 0; o.rz = 0; } if (modo === 'espuma') o.sy = 0.35; }
        }
      }
      const fin = Math.min(1, Math.max(0, (o.vida - o.edad) / 0.5)), s = o.s * fin;
      E.set(o.rx, o.ry, o.rz); Q.setFromEuler(E); P.set(o.x, o.y, o.z); S.set(s, s * (o.sy || 1), s);
      M.compose(P, Q, S); C.im.setMatrixAt(k, M); if (C.im.instanceColor) C.im.instanceColor.setXYZ(k, o.r, o.gg, o.b); k++;
    }
    C.im.count = k; C.im.instanceMatrix.needsUpdate = true; if (C.im.instanceColor) C.im.instanceColor.needsUpdate = true;
  }
  // luz de los fogonazos (solo en equipos con luces extra)
  const luz = PERF.extraLights ? new THREE.PointLight(0xffffff, 0, 18, 2) : null; if (luz) { luz.position.set(0, 3, 0); scene.add(luz); }
  let luzV = 0;
  function fogonazo(p, color, fuerza = 4) { if (!luz) return; luz.position.copy(p); luz.color.set(color); luzV = Math.max(luzV, fuerza); }
  // ── tareas programadas y objetos sueltos (jarras, petardos, cohetes) ──
  const EV = [], VIVOS = [];
  let t0 = 0, activo = false;
  function en(t, f) { EV.push({ t: T + t, f }); EV.sort((a, b) => a.t - b.t); }
  function update(dt) {
    T += dt;
    while (EV.length && EV[0].t <= T) { const e = EV.shift(); try { e.f(); } catch (er) { console.error(er); } }
    for (let i = VIVOS.length - 1; i >= 0; i--) { const v = VIVOS[i]; v.edad += dt; let seguir = true; try { seguir = v.paso(dt, v.edad) !== false; } catch (er) { console.error(er); seguir = false; } if (!seguir) { VIVOS.splice(i, 1); try { v.fin && v.fin(); } catch (er) { } } }
    upChispas(dt); upCuerpos(papel, dt, 'papel'); upCuerpos(espuma, dt, 'espuma'); if (fichas) upCuerpos(fichas, dt, 'ficha');
    if (luz) { luzV = Math.max(0, luzV - dt * 9); luz.intensity = luzV; }
    if (activo && !EV.length && !VIVOS.length && !papel.L.length && !espuma.L.length && !(fichas && fichas.L.length) && !hay) activo = false;
  }
  function fichasCuerpos() {
    const { geo, mats } = ferCoinParts();
    if (!fichas || fichas.im.geometry !== geo) { if (fichas) scene.remove(fichas.im); fichas = cuerpos(geo, mats, 90, { sombra: true }); }
    return fichas;
  }
  function limpiar() { EV.length = 0; VIVOS.forEach(v => { try { v.fin && v.fin(); } catch (e) { } }); VIVOS.length = 0; papel.L.length = 0; espuma.L.length = 0; if (fichas) fichas.L.length = 0; }
  return { chispa, papel, espuma, fichasCuerpos, en, update, VIVOS, fogonazo, limpiar, get T() { return T; }, set activo(v) { activo = v; }, get activo() { return activo; } };
})();
let _fiPrev = 0;   // la fiesta va con su propio reloj (hasta 0,1 s por fotograma) para no ir a cámara lenta en equipos lentos
fxUpdate = (o => function (dt) { o.apply(this, arguments); const t = performance.now(), d = _fiPrev ? Math.min(0.1, (t - _fiPrev) / 1000) : dt; _fiPrev = t; FI.update(dt <= 0 ? 0 : d); })(fxUpdate);
window.fxUpdate = fxUpdate;

// ── referencias de cámara: delante, derecha y arriba (para colocar las cosas donde se ven) ──
function _base() {
  const f = new THREE.Vector3(); cam.getWorldDirection(f);
  const fx = new THREE.Vector3(f.x, 0, f.z).normalize(), r = new THREE.Vector3().crossVectors(fx, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(r, f).normalize();
  return { p: cam.position.clone(), f, fx, r, up };
}
const _rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const _rnd = (a, b) => a + Math.random() * (b - a);
const _ok = f => { try { f(); } catch (e) { } };
const COL_FIESTA = [0xffd24a, 0xd8473a, 0x3a7ad0, 0x3fae5a, 0xfff6e0, 0x9a6ad8, 0xf08a4a];

// ══ CONFETI: dos cañones a los lados y una lluvia desde arriba ══
function _confeti(B) {
  const disparo = (lado) => {
    const o = B.p.clone().addScaledVector(B.fx, 2.2).addScaledVector(B.r, lado * 2.3); o.y = TABLE_TOP + 0.15;
    for (let i = 0; i < 260; i++) {
      const c = _rgb(COL_FIESTA[i % COL_FIESTA.length]), v = B.fx.clone().multiplyScalar(_rnd(0.8, 2.4)).addScaledVector(B.r, -lado * _rnd(0.3, 1.6)); v.y = _rnd(4.2, 6.8);
      FI.papel.L.push({ x: o.x, y: o.y, z: o.z, vx: v.x, vy: v.y, vz: v.z, g: -4.2, drag: 1.9, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: _rnd(-9, 9), wy: _rnd(-6, 6), wz: _rnd(-9, 9), fr: _rnd(3, 6), fase: Math.random() * 6, s: _rnd(0.8, 1.3), r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(4.2, 5) });
    }
    for (let i = 0; i < 40; i++) FI.chispa(o, new THREE.Vector3(_rnd(-1, 1), _rnd(2, 5), _rnd(-1, 1)), 0xfff1c0, 0.12, 0.5, -4, 2);
    _ok(() => sfx.boom(0.25)); addTrauma(0.12);
  };
  disparo(-1); FI.en(0.12, () => disparo(1));
  FI.en(0.4, () => { for (let i = 0; i < 160; i++) { const c = _rgb(COL_FIESTA[i % COL_FIESTA.length]), p = B.p.clone().addScaledVector(B.fx, _rnd(2.5, 6.5)).addScaledVector(B.r, _rnd(-3, 3));
    FI.papel.L.push({ x: p.x, y: _rnd(3.5, 5.5), z: p.z, vx: 0, vy: _rnd(-1, 0), vz: 0, g: -2.6, drag: 2.2, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: _rnd(-8, 8), wy: _rnd(-5, 5), wz: _rnd(-8, 8), fr: _rnd(3, 6), fase: Math.random() * 6, s: _rnd(0.8, 1.3), r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(3.8, 4.6) }); } });
  _ok(() => sfx.victory());
  return 4.8;
}

// ══ FUEGOS ARTIFICIALES: cohetes con estela, palmeras, anillos y sauces dorados que iluminan la mesa ══
function _fuegos(B) {
  const tipos = ['palmera', 'anillo', 'sauce', 'palmera', 'doble', 'anillo', 'sauce', 'palmera', 'doble', 'final'];
  tipos.forEach((tipo, i) => FI.en(i * 0.36 + (tipo === 'final' ? 0.25 : 0), () => {
    const lado = _rnd(-1, 1), dest = B.p.clone().addScaledVector(B.fx, _rnd(5.5, 9.5)).addScaledVector(B.r, lado * 3.4); dest.y = _rnd(1.4, 2.8);
    const ini = dest.clone().addScaledVector(B.fx, 1.2); ini.y = TABLE_TOP - 1.5;
    const c1 = COL_FIESTA[Math.floor(Math.random() * COL_FIESTA.length)], c2 = COL_FIESTA[Math.floor(Math.random() * COL_FIESTA.length)];
    const cohete = { edad: 0, p: ini.clone(), dur: 0.62,
      paso(dt, t) {
        const k = Math.min(1, t / this.dur), e = 1 - Math.pow(1 - k, 2); this.p.lerpVectors(ini, dest, e);
        for (let j = 0; j < 3; j++) FI.chispa(this.p, new THREE.Vector3(_rnd(-0.2, 0.2), _rnd(-1.2, -0.4), _rnd(-0.2, 0.2)), 0xffc070, 0.09, 0.45, -2, 1.5, 1);
        if (k >= 1) { _explota(tipo, dest, c1, c2); return false; }
      } };
    FI.VIVOS.push(cohete); _ok(() => sfx.whoosh());
  }));
  return 5.2;
}
function _explota(tipo, p, c1, c2) {
  const n = { palmera: 150, anillo: 120, sauce: 170, doble: 110, final: 260 }[tipo] * (FXQ < 1 ? 0.6 : 1);
  const esfera = () => { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s); };
  for (let i = 0; i < n; i++) {
    let v;
    if (tipo === 'anillo') { const a = i / n * Math.PI * 2; v = new THREE.Vector3(Math.cos(a), Math.sin(a) * 0.35, Math.sin(a)).multiplyScalar(2.6); }
    else v = esfera().multiplyScalar(tipo === 'sauce' ? _rnd(1.4, 2.0) : tipo === 'final' ? _rnd(2.4, 3.6) : _rnd(2.2, 2.8));
    const col = tipo === 'sauce' ? (i % 3 ? 0xffc864 : 0xfff0c0) : tipo === 'doble' ? (i % 2 ? c1 : c2) : (i % 5 ? c1 : 0xfff6e0);
    FI.chispa(p, v, col, tipo === 'final' ? 0.16 : 0.13, tipo === 'sauce' ? _rnd(2.0, 2.8) : _rnd(1.2, 1.7), tipo === 'sauce' ? -1.4 : -0.9, tipo === 'sauce' ? 0.9 : 1.3, tipo === 'sauce' || i % 4 === 0 ? 1 : 0);
  }
  for (let i = 0; i < 30; i++) FI.chispa(p, esfera().multiplyScalar(0.4), 0xffffff, 0.3, 0.25, 0, 2);
  FI.fogonazo(p, tipo === 'sauce' ? 0xffc864 : c1, tipo === 'final' ? 9 : 5);
  if (tipo === 'final') { addTrauma(0.35); fxFlash(p, 0xffffff, 3.2, 0.3); }
  setTimeout(() => _ok(() => sfx.boom(tipo === 'final' ? 0.9 : 0.35)), 120);
  if (tipo === 'palmera' || tipo === 'final') FI.en(0.9, () => { for (let i = 0; i < 60; i++) FI.chispa(p.clone().add(esfera().multiplyScalar(_rnd(0.8, 1.8))), new THREE.Vector3(0, -0.2, 0), 0xffffff, 0.07, 0.35, -0.5, 1, 1); _ok(() => sfx.tick()); });
}

// ══ LLUVIA DE FERLANER: fichas de verdad (con su acuñación) que caen, giran, rebotan y se quedan en la mesa ══
function _lluviaFerlaner(B) {
  const C = FI.fichasCuerpos();
  const tanda = (n, retraso) => FI.en(retraso, () => {
    for (let i = 0; i < n; i++) {
      const p = B.p.clone().addScaledVector(B.fx, _rnd(1.8, 7.5)).addScaledVector(B.r, _rnd(-3.2, 3.2)); if (Math.hypot(p.x, p.z) > 4.3) p.multiplyScalar(4.3 / Math.hypot(p.x, p.z));
      C.L.push({ x: p.x, y: _rnd(3, 6), z: p.z, vx: _rnd(-0.4, 0.4), vy: _rnd(-1, 0), vz: _rnd(-0.4, 0.4), g: -9, drag: 0.2, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: _rnd(-14, 14), wy: _rnd(-4, 4), wz: _rnd(-14, 14), s: 1, r: 1, gg: 1, b: 1, edad: 0, vida: 5, botes: 0, alto: COIN_H / 2 });
    }
    _ok(() => sfx.coin());
  });
  tanda(30, 0); tanda(30, 0.45); tanda(25, 0.9);
  FI.en(1.6, () => { const p = new THREE.Vector3(0, TABLE_TOP + 0.3, 0); for (let i = 0; i < 80; i++) FI.chispa(p.clone().addScaledVector(B.r, _rnd(-3, 3)).addScaledVector(B.fx, _rnd(-1, 2)), new THREE.Vector3(0, _rnd(0.3, 1.2), 0), 0xffe08a, 0.08, _rnd(0.6, 1.2), 0.2, 1, 1); });
  return 5;
}

// ══ BRINDIS: dos jarras 3D (las tuyas) se acercan, chocan, salpican espuma y cerveza ══
function _brindis(B) {
  const J = JARRAS[jarraActual()] || JARRAS.cana, esc = 3.3;
  const centro = B.p.clone().addScaledVector(B.f, 2.25).addScaledVector(B.up, 0.16);
  const yaw = Math.atan2(-B.fx.x, -B.fx.z);   // las jarras miran a la cámara
  const jarras = [-1, 1].map(lado => { const g = new THREE.Group(), j = J.jar(); j.scale.multiplyScalar(esc); j.position.y = -0.4; j.rotation.y = lado < 0 ? Math.PI : 0; g.add(j); g.rotation.y = yaw; scene.add(g); return { g, lado }; });
  let choque = false;
  const anim = { edad: 0,
    paso(dt, t) {
      const ida = Math.min(1, t / 0.75), e = 1 - Math.pow(1 - ida, 3), vuelta = t > 3.2 ? Math.min(1, (t - 3.2) / 0.7) : 0;
      jarras.forEach(({ g, lado }) => {
        const sep = (1 - e) * 1.25 + 0.15 + (choque ? Math.max(0, 0.12 * Math.sin(Math.min(1, (t - 0.75) / 0.35) * Math.PI)) : 0);
        g.position.copy(centro).addScaledVector(B.r, lado * sep).addScaledVector(B.up, -0.6 * (1 - e) + 0.9 * vuelta * vuelta);
        const incl = lado * -(0.32 * e + (choque ? 0.18 * Math.exp(-(t - 0.75) * 6) : 0));
        g.rotation.set(0, yaw, 0); g.rotateOnAxis(new THREE.Vector3(0, 0, 1), incl); g.rotateOnAxis(new THREE.Vector3(1, 0, 0), -0.1);
        g.scale.setScalar(1 - vuelta);
      });
      if (!choque && t >= 0.75) { choque = true; _salpica(centro.clone().addScaledVector(B.up, 0.18), B); }
      return t < 3.95;
    },
    fin() { jarras.forEach(({ g }) => scene.remove(g)); } };
  FI.VIVOS.push(anim); _ok(() => sfx.whoosh());
  FI.en(0.85, () => _rotulo('¡SALUD!'));
  return 4.3;
}
function _salpica(p, B) {
  _ok(() => sfx.clink ? sfx.clink() : sfx.coin()); setTimeout(() => _ok(() => sfx.clink && sfx.clink()), 90); addTrauma(0.3);
  const espuma = [1, 0.98, 0.93], cerveza = _rgb(0xf0a21a);
  for (let i = 0; i < 230; i++) {
    const a = Math.random() * Math.PI * 2, s = _rnd(0.6, 2.4), v = B.up.clone().multiplyScalar(_rnd(1.2, 3.4)).addScaledVector(B.r, Math.cos(a) * s).addScaledVector(B.fx, Math.sin(a) * s * 0.6);
    const ces = i % 4 === 0, c = ces ? cerveza : espuma;
    FI.espuma.L.push({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, g: -7.5, drag: 0.5, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, s: ces ? _rnd(0.008, 0.016) : _rnd(0.012, 0.03), r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(2.2, 3.2) });
  }
  for (let i = 0; i < 60; i++) FI.chispa(p, new THREE.Vector3(_rnd(-2, 2), _rnd(0.5, 2.5), _rnd(-2, 2)), 0xfff1c0, 0.07, 0.6, -3, 1.5, 1);
  fxFlash(p, 0xfff1c0, 1.4, 0.25);
}

// ══ TRACA: una ristra de petardos recorre la mesa y acaba en un tracazo ══
function _traca(B) {
  const n = 30, pts = [], centro = B.p.clone().addScaledVector(B.fx, 5.2); centro.y = TABLE_TOP + 0.03;
  for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1, p = centro.clone().addScaledVector(B.r, s * 3.3).addScaledVector(B.fx, -Math.cos(s * Math.PI / 2) * 1.6 + Math.sin(s * 9) * 0.12); pts.push(p); }
  const geo = new THREE.CylinderGeometry(0.03, 0.03, 0.15, 10), mRojo = new THREE.MeshStandardMaterial({ color: lin(0xc8261a), roughness: 0.55 }), mBanda = new THREE.MeshStandardMaterial({ color: lin(0xf0d48a), roughness: 0.4, metalness: 0.6 });
  const banda = new THREE.CylinderGeometry(0.0315, 0.0315, 0.03, 10);
  const grupo = new THREE.Group(); scene.add(grupo);
  const petardos = pts.map((p, i) => { const g = new THREE.Group(), a = new THREE.Mesh(geo, mRojo), b2 = new THREE.Mesh(banda, mBanda); a.castShadow = true; g.add(a, b2); g.position.copy(p); g.position.y += 0.03;
    const d = (pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)])).normalize(); g.lookAt(p.clone().add(d)); g.rotateX(Math.PI / 2); g.rotateZ(i % 2 ? 0.5 : -0.5); grupo.add(g); return g; });
  const mecha = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p => p.clone().setY(p.y + 0.012))), new THREE.LineBasicMaterial({ color: 0x2a1a10 })); grupo.add(mecha);
  const grande = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 14), mRojo); grande.position.copy(pts[n - 1]).addScaledVector(B.fx, -0.35); grande.position.y = TABLE_TOP + 0.15; grande.castShadow = true; grupo.add(grande);
  const chispaMecha = { edad: 0, i: 0, p: pts[0].clone(), dur: 2.6,
    paso(dt, t) {
      if (t < 0.35) { FI.chispa(pts[0], new THREE.Vector3(_rnd(-0.5, 0.5), _rnd(0.5, 1.2), _rnd(-0.5, 0.5)), 0xffd28a, 0.08, 0.3, -2, 1, 1); return true; }
      const k = Math.min(1, (t - 0.35) / this.dur), f = k * (n - 1), i = Math.floor(f), fr = f - i;
      this.p.lerpVectors(pts[i], pts[Math.min(n - 1, i + 1)], fr); this.p.y += 0.02;
      for (let j = 0; j < 2; j++) FI.chispa(this.p, new THREE.Vector3(_rnd(-0.6, 0.6), _rnd(0.4, 1.4), _rnd(-0.6, 0.6)), 0xffe2a0, 0.07, 0.3, -3, 1, 1);
      while (this.i <= i) { _petardo(petardos[this.i], pts[this.i], B, this.i); this.i++; }
      if (k >= 1) { FI.en(0.35, () => _tracazo(grande, B, grupo)); return false; }
    } };
  FI.VIVOS.push(chispaMecha); _ok(() => sfx.hiss && sfx.hiss());
  FI.en(5.6, () => scene.remove(grupo));
  return 5.8;
}
function _petardo(g, p, B, i) {
  if (!g.visible) return; g.visible = false;
  const q = p.clone(); q.y += 0.06;
  fxFlash(q, 0xffd28a, 0.9, 0.12);
  for (let j = 0; j < 22; j++) FI.chispa(q, new THREE.Vector3(_rnd(-2.2, 2.2), _rnd(0.6, 2.6), _rnd(-2.2, 2.2)), j % 3 ? 0xffc864 : 0xffffff, 0.08, _rnd(0.25, 0.5), -6, 1.6, 1);
  for (let j = 0; j < 8; j++) { const c = _rgb(j % 2 ? 0xc8261a : 0xf0d48a); FI.papel.L.push({ x: q.x, y: q.y, z: q.z, vx: _rnd(-1.4, 1.4), vy: _rnd(1.5, 3.2), vz: _rnd(-1.4, 1.4), g: -6, drag: 1.4, rx: Math.random() * 6, ry: 0, rz: Math.random() * 6, wx: _rnd(-12, 12), wy: 0, wz: _rnd(-12, 12), fr: 4, fase: j, s: 0.6, r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(3, 3.6) }); }
  SMOKE.emit(q, { n: 3, color: 0xb8b0a8, size: 0.45, speed: 0.35, up: 0.6, life: 1.8, spread: 0.2 });
  FI.fogonazo(q, 0xffb860, 2.2); addTrauma(0.05);
  _ok(() => (i % 2 ? sfx.tick() : sfx.boom(0.14)));
}
function _tracazo(g, B, grupo) {
  const p = g.position.clone(); g.visible = false;
  fxFlash(p.clone().setY(p.y + 0.3), 0xffffff, 4.5, 0.45); FI.fogonazo(p, 0xfff0d0, 12);
  fxRing(new THREE.Vector3(p.x, TABLE_TOP + 0.015, p.z), 0xffc070, 4.5, 0.9, 0.1);
  for (let j = 0; j < 260 * (FXQ < 1 ? 0.6 : 1); j++) { const a = Math.random() * Math.PI * 2, s = _rnd(2, 6.5); FI.chispa(p, new THREE.Vector3(Math.cos(a) * s, _rnd(1, 5), Math.sin(a) * s), [0xffffff, 0xffd24a, 0xff8a3a, 0xd8473a][j % 4], 0.12, _rnd(0.6, 1.3), -7, 1.2, j % 3 === 0 ? 1 : 0); }
  for (let j = 0; j < 70; j++) { const c = _rgb(j % 2 ? 0xc8261a : 0xf0d48a); FI.papel.L.push({ x: p.x, y: p.y, z: p.z, vx: _rnd(-3, 3), vy: _rnd(2.5, 6), vz: _rnd(-3, 3), g: -5, drag: 1.5, rx: Math.random() * 6, ry: 0, rz: Math.random() * 6, wx: _rnd(-12, 12), wy: 0, wz: _rnd(-12, 12), fr: 4, fase: j, s: 0.8, r: c[0], gg: c[1], b: c[2], edad: 0, vida: _rnd(3, 4) }); }
  SMOKE.emit(p.clone().setY(p.y + 0.2), { n: 26, color: 0x9a948e, size: 1.5, speed: 1.4, up: 1.0, life: 3, spread: 0.8 });
  addTrauma(0.75); _ok(() => sfx.boom(1)); setTimeout(() => _ok(() => sfx.boom(0.4)), 160);
  _destello();
}
function _destello() { const d = document.createElement('div'); d.className = 'm11-destello'; document.body.appendChild(d); setTimeout(() => d.remove(), 700); }
function _rotulo(txt) {
  const d = document.createElement('div'); d.className = 'm11-rotulo';
  d.innerHTML = [...txt].map((ch, i) => `<span style="--i:${i}">${esc(ch)}</span>`).join('');
  document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), 2500); setTimeout(() => d.remove(), 3200);
}

// ══ Lanzador: sustituye a la celebración 2D de la v10 (que queda para «reducir movimiento») ══
M10.celebrar2D = M10.celebrar;
M10.celebrar = function (k = celebracionActual()) {
  if (typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION) { M10.celebrar2D(k); return 4.3; }
  FI.limpiar(); FI.activo = true;
  const B = _base();
  const dur = ({ confeti: _confeti, fuegos: _fuegos, ferlaner: _lluviaFerlaner, brindis: _brindis, traca: _traca }[k] || _confeti)(B);
  handG.visible = false; clearTimeout(M10._mano); FI.en(dur, () => { handG.visible = true; });   // la mano no tapa la fiesta (en el tiempo de la animación)
  M10._mano = setTimeout(() => { handG.visible = true; }, dur * 6000 + 2000);   // por si la animación se queda sin fotogramas
  return dur;
};
// vista previa desde Premios: se aparta el menú mientras dura
M10.verCelebracion = function (k) {
  const m = document.getElementById('menu7'); m.classList.add('m11-aparta');
  const dur = M10.celebrar(k);
  const vuelve = () => { m.classList.remove('m11-aparta'); document.removeEventListener('pointerdown', vuelve, true); };
  document.addEventListener('pointerdown', vuelve, true); FI.en(dur + 0.2, vuelve); setTimeout(vuelve, dur * 6000 + 2000);
};
// al ganar: primero la celebración sobre la mesa y después el cartel con los resultados (un toque lo adelanta)
M10.celebrarFin = function () {
  const ov = document.getElementById('overlay'); ov.style.display = 'none';
  const dur = M10.celebrar();
  let hecho = false;
  const muestra = () => { if (hecho) return; hecho = true; document.removeEventListener('pointerdown', muestra, true); if (G && G.finished) ov.style.display = 'flex'; };
  setTimeout(() => document.addEventListener('pointerdown', muestra, true), 400);
  FI.en(Math.min(dur, 4.6), muestra); setTimeout(muestra, Math.min(dur, 4.6) * 1600 + 500);   // en equipos lentos no se hace esperar
};
