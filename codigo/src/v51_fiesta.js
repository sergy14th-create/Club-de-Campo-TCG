// ══════════════ v51 · DOS CELEBRACIONES MÁS: «Tu Personaje» y «Ferlaner loco» ══════════════
// Tu Personaje: la carta del Personaje con el que juegas sale volando en grande al centro, con rayos de luz detrás, un
// destello que la cruza y chispas; luego te guiña un ojo (el ojo de la foto se cierra de verdad: los párpados vienen
// preparados por tools/guino51.py) con una estrellita, y se va. Si lleva gafas de sol, el destello sale en la gafa.
// Ferlaner loco: el escudo de Ferlaner, como una moneda gorda, se vuelve loco por toda la pantalla: va de un lado a otro,
// rebota en los bordes, da medias vueltas, tirita, y al final se planta en el centro, brilla y se va de un salto.

const V51 = (() => {
  let listo = false, CTL = null, CARTA = null, RAYOS = null, FER = null;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const atras = (x, s = 1.6) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);   // se pasa un poco y vuelve
  const mitad = d => d * Math.tan(cam.fov * Math.PI / 360);   // medio alto visible a esa distancia de la cámara
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
  const EJE_Y = new THREE.Vector3(0, 1, 0), EJE_X = new THREE.Vector3(1, 0, 0), EJE_Z = new THREE.Vector3(0, 0, 1);

  function texEstrella() {
    return canvasTex(128, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      [[0, 1], [0.1, 0.85], [0.3, 0.2], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(255,246,214,${a})`)); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff'; x.translate(w / 2, h / 2);
      for (const [L, A, G] of [[63, 0, 6], [63, Math.PI / 2, 6], [34, Math.PI / 4, 3.5], [34, -Math.PI / 4, 3.5]]) { x.save(); x.rotate(A); x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -G, L, 0); x.quadraticCurveTo(0, G, -L, 0); x.fill(); x.restore(); }
    }, { srgb: false });
  }
  function forma(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function geoCara(sh, w, h, espejo) {
    const g = new THREE.ShapeGeometry(sh, 6), p = g.getAttribute('position'), uv = g.getAttribute('uv');
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + w / 2) / w, v = (p.getY(i) + h / 2) / h; uv.setXY(i, espejo ? 1 - u : u, v); }
    return g;
  }
  const VS_UV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

  // ── la carta grande ──
  function hazCarta() {
    const W = 0.707, H = 1, D = 0.014, sh = forma(W, H, 0.04);
    const g = new THREE.Group(); g.visible = false; cam.add(g);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 724;
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = MAX_ANISO;
    const frente = new THREE.Mesh(geoCara(sh, W, H, false), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
    frente.position.z = D / 2 + 0.0006;
    const dorso = new THREE.Mesh(geoCara(sh, W, H, true), new THREE.MeshBasicMaterial({ map: getTx(CB_RED), toneMapped: false, transparent: true }));
    dorso.rotation.y = Math.PI; dorso.position.z = -D / 2 - 0.0006;
    const canto = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 6 }), [new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshStandardMaterial({ color: lin(0xf1e7cf), roughness: 0.45, transparent: true })]);
    canto.position.z = -D / 2;
    const brillo = new THREE.Mesh(geoCara(sh, W, H, false), new THREE.ShaderMaterial({
      uniforms: { uP: { value: -1 }, uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: VS_UV,
      fragmentShader: `uniform float uP, uA; varying vec2 vUv; void main(){ float d = (vUv.x * 0.75 + vUv.y) * 0.58 - uP; float b = exp(-d * d / 0.0028) + 0.3 * exp(-d * d / 0.03); gl_FragColor = vec4(vec3(1.0, 0.95, 0.82) * b * uA, 1.0); }`,
    }));
    brillo.position.z = D / 2 + 0.002;
    const est = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texEstrella(), color: new THREE.Color(1.7, 1.6, 1.35), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    est.position.z = D / 2 + 0.004; est.visible = false;
    const est2 = est.clone(); est2.material = est.material; est2.visible = false;
    [frente, dorso, canto].forEach(m => { m.renderOrder = 12; }); brillo.renderOrder = 13; est.renderOrder = est2.renderOrder = 14;
    g.add(frente, dorso, canto, brillo, est, est2);
    return { g, cv, ctx: cv.getContext('2d'), tex, brillo, est, est2, W, H, fase: 0, img: null, gi: null, pm: null, pc: null };
  }
  function hazRayos() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: VS_UV,
      fragmentShader: `uniform float uT, uA; varying vec2 vUv; void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0, a = atan(p.y, p.x);
        float ra = pow(abs(sin(a * 9.0 + uT * 0.45)), 10.0) * 0.6 + pow(abs(sin(a * 5.0 - uT * 0.3 + 1.3)), 16.0) * 0.45;
        float f = (ra * smoothstep(1.0, 0.12, r) + 0.5 * exp(-r * r * 10.0)) * uA;
        gl_FragColor = vec4(vec3(1.0, 0.78, 0.38) * f, 1.0); }`,
    }));
    m.renderOrder = 11; m.visible = false; m.frustumCulled = false; cam.add(m); return m;
  }
  // ── la moneda gorda de Ferlaner (y tres copias que dejan estela) ──
  function hazFerlaner() {
    const { geo, mats } = ferCoinParts(), tx = ferlanerTex();
    const borde = typeof _BASE11 !== 'undefined' ? _BASE11 : { edgeMap: mats[0].map, edgeBump: mats[0].bumpMap };
    const mat = op => [
      new THREE.MeshStandardMaterial({ map: borde.edgeMap, bumpMap: borde.edgeBump, bumpScale: 0.004, color: lin(0xf0cf72), roughness: 0.28, metalness: 0.92, transparent: true, opacity: op, depthWrite: op >= 1 }),
      new THREE.MeshStandardMaterial({ map: tx, color: lin(0xf2e6c8), roughness: 0.34, metalness: 0.4, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.34, transparent: true, opacity: op, depthWrite: op >= 1 }),
    ];
    const una = (op, orden) => { const piv = new THREE.Group(), m = new THREE.Mesh(geo, mat(op)); m.renderOrder = orden; m.frustumCulled = false; piv.add(m); piv.visible = false; cam.add(piv); return { piv, m }; };
    const est = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: CARTA ? CARTA.est.material.map : texEstrella(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    est.renderOrder = 14; est.visible = false; cam.add(est);
    return { yo: una(1, 12), sombras: [una(0.3, 11.9), una(0.18, 11.8), una(0.09, 11.7)], est, hist: [] };
  }
  function init() {
    if (listo) return; listo = true;
    CARTA = hazCarta(); RAYOS = hazRayos(); FER = hazFerlaner();
  }

  // ── control: avanza con el reloj de la fiesta y lo recoge todo al acabar ──
  function limpia() {
    if (!listo) return;
    CARTA.g.visible = false; CARTA.est.visible = CARTA.est2.visible = false; CARTA.brillo.material.uniforms.uA.value = 0; ojo(0);
    RAYOS.visible = false; RAYOS.material.uniforms.uA.value = 0;
    FER.yo.piv.visible = false; FER.sombras.forEach(s => { s.piv.visible = false; }); FER.est.visible = false; FER.hist.length = 0;
    try { V50.oscurece(0); } catch (e) { }
  }
  function control(dur, tick) {
    if (CTL) { const i = FI.VIVOS.indexOf(CTL); if (i >= 0) FI.VIVOS.splice(i, 1); CTL = null; }
    limpia();
    const c = { edad: 0, dur, paso(dt, t) { tick(dt, t); return t < dur; }, fin() { if (CTL === c) CTL = null; limpia(); } };
    FI.VIVOS.push(c); CTL = c; return c;
  }
  const chispasDe = (obj, n, cols, vel, vida, g = -2) => { obj.updateMatrixWorld(true); for (let i = 0; i < n; i++) { const p = new THREE.Vector3(_rnd(-0.5, 0.5), _rnd(-0.5, 0.5), 0); const s = Math.max(Math.abs(p.x), Math.abs(p.y)) || 1; p.multiplyScalar(0.5 / s).multiply(obj.userData.tam || new THREE.Vector3(1, 1, 1)); obj.localToWorld(p); FI.chispa(p, new THREE.Vector3(_rnd(-1, 1), _rnd(-0.6, 1.4), _rnd(-1, 1)).multiplyScalar(vel), cols[i % cols.length], _rnd(0.012, 0.026), _rnd(vida * 0.6, vida), g, 1.2, i % 2); } };

  // ══════════ TU PERSONAJE ══════════
  function miPersonaje() {
    try { const A = G && G.players && (G.personajesAsign || G.persEnJuego || G.persAsign); if (A) { const p = A[G.humano >= 0 ? G.humano : 0]; if (p && p.name) return p.name; } } catch (e) { }
    try { return HISTORIA.yo(); } catch (e) { }
    return PERSONAJES_CARTAS[0].name;
  }
  function pintaCarta(nombre) {
    const C = CARTA, img = (typeof CARD_IMG_CACHE !== 'undefined') && CARD_IMG_CACHE[nombre + '_personaje'];
    C.img = img && img.naturalWidth ? img : null; C.nombre = nombre;
    const w = C.img ? C.img.naturalWidth : 512, h = C.img ? C.img.naturalHeight : 724;
    if (C.cv.width !== w || C.cv.height !== h) { C.cv.width = w; C.cv.height = h; }
    const x = C.ctx;
    if (C.img) x.drawImage(C.img, 0, 0, w, h);
    else { x.fillStyle = '#f3ead4'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1e22'; x.font = 'bold 64px serif'; x.textAlign = 'center'; x.fillText(nombre, w / 2, h / 2); }
    C.tex.needsUpdate = true; C.fase = 0;
    C.gi = (typeof GUINO51 !== 'undefined' && GUINO51[nombre]) || null;
    C.pm = C.pc = null;
    if (C.gi && C.gi.modo === 'guino' && C.img) { C.pm = new Image(); C.pm.src = C.gi.medio; C.pc = new Image(); C.pc.src = C.gi.cerrado; }
  }
  function ojo(fase) {   // 0 abierto, 1 a medias, 2 cerrado
    const C = CARTA; if (!C || C.fase === fase) return;
    const gi = C.gi; C.fase = fase;
    if (!gi || gi.modo !== 'guino' || !C.img) return;
    const [x, y, w, h] = gi.rect, sx = C.cv.width / gi.tam[0], sy = C.cv.height / gi.tam[1];
    if (fase === 0) C.ctx.drawImage(C.img, x * C.img.naturalWidth / gi.tam[0], y * C.img.naturalHeight / gi.tam[1], w * C.img.naturalWidth / gi.tam[0], h * C.img.naturalHeight / gi.tam[1], x * sx, y * sy, w * sx, h * sy);
    else { const im = fase === 1 ? C.pm : C.pc; if (im && im.complete && im.naturalWidth) C.ctx.drawImage(im, x * sx, y * sy, w * sx, h * sy); }
    C.tex.needsUpdate = true;
  }
  const aCarta = (px, py) => { const gi = CARTA.gi, T = gi && gi.tam ? gi.tam : [512, 724]; return [(px / T[0] - 0.5) * CARTA.W, (0.5 - py / T[1]) * CARTA.H]; };
  function _personaje(B) {
    init(); const C = CARTA, nombre = miPersonaje(); pintaCarta(nombre);
    const asp = cam.aspect || 1, frac = Math.min(0.64, 0.8 * asp / C.W), d = C.H / (2 * Math.tan(cam.fov * Math.PI / 360) * frac), hh = mitad(d), hw = hh * asp;
    const T1 = 0.85, TD = 0.95, TG = 2.25, TS = 3.95, DUR = 4.7;
    const gi = C.gi || { modo: 'chispa', ojo: [256, 200], r: 14, tam: [512, 724] };
    // la estrellita, en el rabillo de fuera del ojo que guiña (en las gafas, en el cristal); la cabeza se ladea hacia ese lado
    const fuera = gi.lado === 'izq' ? 1 : -1, an = gi.ancho || 14, lado = -fuera;
    const [ex, ey] = gi.modo === 'gafas' ? aCarta(gi.ojo[0], gi.ojo[1]) : aCarta(gi.ojo[0] + fuera * an * 0.85, gi.ojo[1] - an * 0.35);
    const tamEst = Math.max(0.13, an / (gi.tam || [512])[0] * C.W * (gi.modo === 'gafas' ? 6 : 5));
    let sonoTin = false, rafagas = 0;
    control(DUR + 0.1, (dt, t) => {
      RAYOS.material.uniforms.uT.value += dt; RAYOS.material.uniforms.uA.value = 0.95 * sm(0.25, 0.9, t) * (1 - sm(TS, TS + 0.6, t));
      V50.oscurece(0.5 * sm(0, 0.6, t) * (1 - sm(TS + 0.1, DUR, t)), [0.02, 0.015, 0.035]);
      // posición, vuelta y tamaño
      let x = 0, y = 0.02 * hh, z = -d, fl = 0, rz = 0, s = 1;
      if (t < T1) { const k = t / T1, e = 1 - Math.pow(1 - k, 3); x = 0.45 * hw * (1 - e); y = -1.35 * hh * (1 - e) + Math.sin(k * Math.PI) * 0.18 * hh; z = -d * (1.5 - 0.5 * e); fl = -3 * Math.PI * (1 - e); s = 0.55 + 0.45 * atras(k); rz = 0.5 * (1 - e); }
      else if (t < TS) {
        const e = t - T1; y += Math.sin(e * 2.1) * 0.012 * hh; rz = Math.sin(e * 1.6) * 0.025 + Math.exp(-e * 7) * Math.sin(e * 18) * 0.05;
        rz += lado * 0.13 * sm(TG - 0.02, TG + 0.1, t) * (1 - sm(TG + 0.42, TG + 0.8, t));   // ladea la cabeza al guiñar
        fl = Math.exp(-e * 6) * Math.sin(e * 14) * 0.12;
      } else { const k = (t - TS) / (DUR - TS), e = k * k; y += e * 1.6 * hh; fl = Math.PI * sm(0, 0.7, k); s = 1 - 0.55 * e; rz = -0.4 * e; if (Math.random() < 0.6) chispasDe(C.g, 3, [0xffe9a8, 0xffffff], 0.4, 0.5, -0.5); }
      C.g.position.set(x, y, z); C.g.quaternion.setFromAxisAngle(EJE_Z, rz).multiply(_q.setFromAxisAngle(EJE_Y, fl)); C.g.scale.setScalar(s);
      // destellos que cruzan la carta
      const b1 = (t - TD) / 0.55, b2 = (t - 3.25) / 0.6, U = C.brillo.material.uniforms;
      if (b1 >= 0 && b1 <= 1) { U.uP.value = -0.15 + b1 * 1.45; U.uA.value = 1.5 * Math.sin(b1 * Math.PI); } else if (b2 >= 0 && b2 <= 1) { U.uP.value = -0.15 + b2 * 1.45; U.uA.value = 0.8 * Math.sin(b2 * Math.PI); } else U.uA.value = 0;
      // el guiño: el ojo se cierra a medias, del todo, a medias y se abre; la estrellita sale en el ojo (o en la gafa)
      const g0 = t - TG; ojo(g0 < 0 ? 0 : g0 < 0.05 ? 1 : g0 < 0.38 ? 2 : g0 < 0.44 ? 1 : 0);
      const pe = (g0 - 0.04) / 0.55;
      C.est.visible = pe > 0 && pe < 1;
      if (C.est.visible) { const k = Math.sin(pe * Math.PI); C.est.position.set(ex, ey, C.est.position.z); C.est.scale.setScalar(tamEst * (0.25 + 1.1 * k)); C.est.rotation.z = pe * 1.6; C.est.material.opacity = Math.min(1, k * 1.6); }
      const pe2 = (g0 - 0.16) / 0.45;
      C.est2.visible = gi.modo === 'gafas' && !!gi.ojo2 && pe2 > 0 && pe2 < 1;
      if (C.est2.visible) { const [e2x, e2y] = aCarta(gi.ojo2[0], gi.ojo2[1]), k = Math.sin(pe2 * Math.PI); C.est2.position.set(e2x, e2y + 0.004, C.est.position.z); C.est2.scale.setScalar(tamEst * 0.7 * (0.25 + k)); C.est2.rotation.z = -pe2 * 1.4; }
      if (!sonoTin && g0 >= 0.04) { sonoTin = true; _ok(() => sfx.tin51 && sfx.tin51(lado * -0.2)); }
      if (rafagas < 1 && t >= TD) { rafagas = 1; C.g.updateMatrixWorld(true); const p = C.g.getWorldPosition(new THREE.Vector3()); fxFlash(p, 0xfff0c8, 3.6 * C.H, 0.5); addTrauma(0.15); chispasDe(C.g, 150, [0xffe9a8, 0xffffff, 0xffc860], 2.2, 1.3); _ok(() => sfx.brillo51 && sfx.brillo51()); }
    });
    C.g.userData.tam = new THREE.Vector3(C.W, C.H, 1); C.g.visible = true; C.g.position.set(0, -2 * hh, -d);
    RAYOS.visible = true; RAYOS.position.set(0, 0, -d - 0.4); RAYOS.scale.setScalar(mitad(d + 0.4) * 3.4);
    _ok(() => sfx.whoosh()); FI.en(TS, () => _ok(() => sfx.whoosh()));
    return DUR;
  }

  // ══════════ FERLANER LOCO ══════════
  function _ferloco(B) {
    init(); const F = FER, asp = cam.aspect || 1, D0 = 2.1, DUR = 5.2;
    const radio = d => Math.min(0.3 * mitad(d), 0.42 * mitad(d) * asp);
    const S0 = radio(D0) / COIN_R;
    const st = { x: 0, y: 0, vx: 0, vy: 0, fl: 0, flObj: 0, rol: 0, vrol: 0, wob: 0, sqx: 1, sqy: 1, vsx: 0, vsy: 0, rebotes: 0, golpes: 0, dir: Math.random() < 0.5 ? -1 : 1, quieto: false };
    const patadas = [0.55, 0.92, 1.22, 1.5, 1.75, 2.62, 2.88, 3.1, 3.34];
    let ip = 0, sonoLoco = false, sonoFin = false, salida = false;
    const patada = (fuerza = 1) => {
      st.dir = Math.abs(st.x) < 0.25 * mitad(D0) * asp ? -st.dir : -Math.sign(st.x); const a = _rnd(0.1, 0.7) * (st.y > 0 ? -1 : 1) * (Math.random() < 0.8 ? 1 : -1), v = _rnd(4.4, 5.8) * fuerza;   // de un lado al otro, cruzando también de arriba abajo
      st.vx = Math.cos(a) * v * st.dir * mitad(D0) * Math.max(1, asp) * 1.15; st.vy = Math.sin(a) * v * mitad(D0); st.flObj += Math.PI * (Math.random() < 0.5 ? 1 : -1); st.vrol += _rnd(-14, 14); st.golpes++;
      _ok(() => sfx.whoosh());
    };
    control(DUR + 0.1, (dt, t) => {
      V50.oscurece(0.3 * sm(0, 0.4, t) * (1 - sm(4.7, DUR, t)), [0.02, 0.02, 0.04]);
      const d = D0 + 0.35 * Math.sin(t * 3.1) * sm(0.4, 0.8, t) * (1 - sm(3.5, 4, t)), hh = mitad(d), hw = hh * asp, R = radio(D0) * (1 + 0.05 * Math.sin(t * 3.1)), mx = hw - R * 1.05, my = hh - R * 1.05;
      // aparece en el centro con un ¡pop!
      let s = S0;
      if (t < 0.5) { const k = t / 0.5; s = S0 * atras(k, 2.2); st.vrol = 9; st.fl = st.flObj = 2 * Math.PI * (1 - k) * 2; }
      while (ip < patadas.length && t >= patadas[ip]) { patada(ip === 5 ? 1.25 : 1); ip++; }
      const loco = t >= 1.95 && t < 2.58, vuelta = t >= 3.6 && t < 4.6;
      if (loco) {   // se para y se vuelve loco: tirita, gira sobre sí misma y da medias vueltas muy seguidas
        st.vx *= Math.exp(-dt * 18); st.vy *= Math.exp(-dt * 18); st.vrol = 28 * Math.sin((t - 1.95) * 9);
        if (Math.floor((t - 1.95) / 0.11) !== Math.floor((t - 1.95 - dt) / 0.11)) st.flObj += Math.PI;
        if (!sonoLoco) { sonoLoco = true; _ok(() => sfx.traqueteo51 && sfx.traqueteo51()); }
      } else if (vuelta) {   // vuelve al centro, de cara, con un muelle
        const k = 1 - Math.exp(-dt * 9); st.vx += (-st.x * 60 - st.vx * 11) * dt; st.vy += ((0.04 * hh - st.y) * 60 - st.vy * 11) * dt;
        st.flObj = Math.round(st.flObj / (2 * Math.PI)) * 2 * Math.PI; st.vrol *= Math.exp(-dt * 6); st.rol += (Math.round(st.rol / (2 * Math.PI)) * 2 * Math.PI - st.rol) * k * 0.5;
        if (!sonoFin && t >= 4.05) { sonoFin = true; _ok(() => sfx.brillo51 && sfx.brillo51()); FI.fogonazo(F.yo.piv.getWorldPosition(new THREE.Vector3()), 0xffe0a0, 5); chispasDe(F.yo.piv, 90, [0xffe9a8, 0xffffff, 0xf0cf72], 1.8, 1.1); fxFlash(F.yo.piv.getWorldPosition(new THREE.Vector3()), 0xfff0c8, 2.6, 0.45); }
      } else if (t >= 4.6) {   // y se va de un salto, girando
        if (!salida) { salida = true; st.vy = 4.2 * hh; st.vx = _rnd(-0.6, 0.6) * hw; st.flObj += 3 * Math.PI; st.vrol = 16; _ok(() => sfx.boing51 && sfx.boing51(1.6)); }
        st.vy += 2.5 * hh * dt;
      }
      if (t >= 0.5) st.vrol *= Math.exp(-dt * 1.2);
      st.x += st.vx * dt; st.y += st.vy * dt;
      // rebotes en los bordes de la pantalla (no al irse)
      if (!salida) {
        if (Math.abs(st.x) > mx) { st.x = Math.sign(st.x) * mx; st.vx = -st.vx * 0.92; st.vsx -= 9 * Math.min(1, Math.abs(st.vx) / (2 * hh)); st.vsy += 5; st.flObj += Math.PI; st.rebotes++; if (!vuelta) { _ok(() => sfx.boing51 && sfx.boing51(_rnd(0.85, 1.3), Math.sign(st.x) * 0.7)); FI.chispa(F.yo.piv.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(0, 1, 0), 0xffffff, 0.08, 0.2, 0, 2); addTrauma(0.08); } }
        if (Math.abs(st.y) > my) { st.y = Math.sign(st.y) * my; st.vy = -st.vy * 0.92; st.vsy -= 9 * Math.min(1, Math.abs(st.vy) / (2 * hh)); st.vsx += 5; st.flObj += Math.PI; st.rebotes++; if (!vuelta) _ok(() => sfx.boing51 && sfx.boing51(_rnd(0.8, 1.2), st.x / hw)); }
      }
      // aplastado al rebotar (muelle) y media vuelta que llega rápido
      st.vsx += (-(st.sqx - 1) * 260 - st.vsx * 14) * dt; st.vsy += (-(st.sqy - 1) * 260 - st.vsy * 14) * dt; st.sqx = cl(st.sqx + st.vsx * dt, 0.55, 1.5); st.sqy = cl(st.sqy + st.vsy * dt, 0.55, 1.5);
      st.fl += (st.flObj - st.fl) * (1 - Math.exp(-dt * 13)); st.rol += st.vrol * dt + st.vx / (R * 6) * dt * (loco ? 0 : 1);
      st.wob = Math.sin(t * 7.3) * 0.35 * (vuelta || t < 0.5 ? 0.3 : 1);
      const jx = loco ? Math.sin(t * 190) * 0.06 * hh : 0, jy = loco ? Math.cos(t * 170) * 0.05 * hh : 0;
      const piv = F.yo.piv; piv.position.set(st.x + jx, st.y + jy, -d); piv.scale.set(st.sqx, st.sqy, 1);
      F.yo.m.scale.set(s, s * 0.75, s);
      F.yo.m.quaternion.setFromAxisAngle(EJE_Y, st.fl).multiply(_q.setFromAxisAngle(EJE_X, st.wob)).multiply(_q2.setFromAxisAngle(EJE_X, Math.PI / 2)).multiply(_q.setFromAxisAngle(EJE_Y, st.rol));
      piv.userData.tam = new THREE.Vector3(R * 1.6, R * 1.6, 1);
      // estela: tres copias con lo que hacía hace un momento
      F.hist.push({ t, p: piv.position.clone(), sc: piv.scale.clone(), q: F.yo.m.quaternion.clone(), s }); while (F.hist.length && F.hist[0].t < t - 0.2) F.hist.shift();
      const rapido = Math.hypot(st.vx, st.vy) > 1.2 * hh || loco;
      F.sombras.forEach((sh, j) => { const h = F.hist.find(x => x.t >= t - 0.04 * (j + 1)); sh.piv.visible = rapido && !!h && t > 0.5; if (sh.piv.visible) { sh.piv.position.copy(h.p); sh.piv.scale.copy(h.sc); sh.m.quaternion.copy(h.q); sh.m.scale.set(h.s, h.s * 0.75, h.s); } });
      if (t > 0.5 && Math.random() < 0.8) { const p = piv.getWorldPosition(new THREE.Vector3()); FI.chispa(p.add(new THREE.Vector3(_rnd(-1, 1), _rnd(-1, 1), _rnd(-1, 1)).multiplyScalar(R * 0.6)), new THREE.Vector3(_rnd(-0.3, 0.3), _rnd(-0.2, 0.4), _rnd(-0.3, 0.3)), [0xffe9a8, 0xf0cf72, 0xffffff][Math.floor(Math.random() * 3)], 0.022, 0.45, -0.6, 1, 1); }
      // la estrellita del brillo final, en el canto de arriba a la derecha
      const pe = (t - 4.05) / 0.5; F.est.visible = pe > 0 && pe < 1;
      if (F.est.visible) { const k = Math.sin(pe * Math.PI); F.est.position.set(st.x + R * 0.62, st.y + R * 0.62, -d + R * 0.5); F.est.scale.setScalar(R * (0.4 + 1.6 * k)); F.est.rotation.z = pe * 1.8; }
      st.d = d; st.hw = hw; st.hh = hh;
    });
    FER.st = st; F.yo.piv.visible = true; F.yo.piv.position.set(0, 0, -D0); F.yo.m.scale.setScalar(0.001);
    return DUR;
  }

  // para las pruebas: qué se ve ahora
  function estado() {
    if (!listo) return null;
    const st = FER.st || {};
    return { ctl: !!CTL, carta: CARTA.g.visible, nombre: CARTA.nombre || null, modo: CARTA.gi ? CARTA.gi.modo : null, ojo: CARTA.fase, estrella: CARTA.est.visible || FER.est.visible, estrella2: CARTA.est2.visible,
      brillo: +CARTA.brillo.material.uniforms.uA.value.toFixed(2), rayos: RAYOS.visible ? +RAYOS.material.uniforms.uA.value.toFixed(2) : 0,
      moneda: FER.yo.piv.visible, estela: FER.sombras.filter(s => s.piv.visible).length, rebotes: st.rebotes || 0, golpes: st.golpes || 0,
      dentro: FER.yo.piv.visible && st.hw ? Math.abs(FER.yo.piv.position.x) <= st.hw + 1e-3 && Math.abs(FER.yo.piv.position.y) <= st.hh + 1e-3 : null,
      pos: FER.yo.piv.visible && st.hw ? [+(FER.yo.piv.position.x / st.hw).toFixed(2), +(FER.yo.piv.position.y / st.hh).toFixed(2)] : null,
      cara: FER.yo.piv.visible ? +Math.cos(st.fl || 0).toFixed(2) : null };
  }
  return { personaje: _personaje, ferloco: _ferloco, init, estado, miPersonaje, get CTL() { return CTL; }, get _C() { return CARTA; }, get _F() { return FER; } };
})();
window.V51 = V51;

// ── premios (SUPOSICIÓN: precio y forma de conseguirlas) ──
Object.assign(CELEBRACIONES, {
  personaje: { nombre: 'Tu Personaje', desc: 'Tu carta sale en grande, brilla y te guiña un ojo', precio: 400, cond: [C9.ia(5)], emoji: '😉' },
  ferloco: { nombre: 'Ferlaner loco', desc: 'El escudo de Ferlaner se vuelve loco por la pantalla', precio: 400, cond: [C9.tratos(20)], emoji: '🌀' },
});
['personaje', 'ferloco'].forEach(k => { const c = CELEBRACIONES[k], x = { id: 'ce_' + k, tipo: 'celebracion', ref: k, nombre: c.nombre, desc: c.desc, gratis: false, precio: c.precio, cond: c.cond }; if (!PREMIO[x.id]) { PREMIOS.push(x); PREMIO[x.id] = x; } });

M10.celebrar = (o => function (k = celebracionActual()) {
  const f = { personaje: V51.personaje, ferloco: V51.ferloco }[k];
  if (!f) return o.apply(this, arguments);
  if (typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION) { M10.celebrar2D('confeti'); return 4.3; }
  FI.limpiar(); FI.activo = true;
  const dur = f(_base());
  handG.visible = false; clearTimeout(M10._mano); FI.en(dur, () => { handG.visible = true; });
  M10._mano = setTimeout(() => { handG.visible = true; }, dur * 6000 + 2000);
  return dur;
})(M10.celebrar);
