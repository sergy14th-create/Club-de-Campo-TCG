// ══════════════ v53 · EL ZURDO DE VERDAD: el modelo GLB con sus 180 segundos de animación ══════════════
// Sustituye al muñeco hecho con figuras de la v52 (que queda solo de respaldo por si el GLB no carga).
// · Se carga UNA vez con GLTFLoader (modelos/zurdo.glb), la primera vez que hace falta, y se reutiliza siempre.
// · La animación «Partida» va con un AnimationMixer en bucle infinito, a su velocidad (timeScale 1) y con el tiempo real
//   de cada fotograma. No se reinicia al cambiar de turno, de fase ni al jugar cartas. No se le añade ningún movimiento.
// · No se toca nada del modelo: geometría, proporciones, materiales, esqueleto y animación van tal cual vienen.
// · Las cartas: el GLB trae seis (Carta_01…Carta_06) con su posición y su animación. Aquí no se dibujan esas seis, sino
//   las cartas DE VERDAD de la mano del rival (dorso azul del juego, las que roba, juega y descarta), colocadas cada
//   fotograma donde el GLB dice que van. Así el número es el real, no hay cartas duplicadas flotando delante y siguen
//   las animaciones del juego. Como no van pegadas a los huesos de las manos, cuando las suelta se quedan en el aire.
// · Tamaño: un 35 % más de lo que cabría sin meterse debajo de los paneles de arriba (así lo pidió Ser: el pelo puede
//   quedar un poco por detrás de ellos), bajado hasta que el canto de la mesa le queda por la cintura.

const Z53 = (() => {
  const URL53 = 'modelos/zurdo.glb', CARTAS = ['Carta_01', 'Carta_02', 'Carta_03', 'Carta_04', 'Carta_05', 'Carta_06'];
  const ANCHO_CABEZA = 0.723, ALTO = 1.22, ALTO_CARTA = 0.212;      // medidas del modelo, en sus unidades
  const E = { estado: 'sin_cargar', error: null, cargas: 0, mezcladores: 0 };
  let HOLD = null, MODELO = null, mixer = null, accion = null, clip = null, nodos = {}, slots53 = [], pid = -1, esc = 0, escObj = 0, techo = -1, cuadro = 0, prev = 0, pausa = false;
  // luz frontal suave y cálida para la cara: existe siempre (apagada) para no recompilar materiales al encenderla
  const LUZ = new THREE.PointLight(lin(0xffe2bd), 0, 8, 2); LUZ.position.set(0, 3, 0); scene.add(LUZ);
  let CUELLO = null;
  function subeCascos() { if (!CUELLO) return; const y = nodos.Cascos.position.y, k = Math.max(0, Math.min(1, (y - 0.46) / 0.16)); CUELLO.position.y = Z53.subeCascos * (1 - k * k * (3 - 2 * k)); }
  const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _mi = new THREE.Matrix4(), _qa = new THREE.Quaternion(), _pa = new THREE.Vector3();
  const GIRA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);   // el dorso de la carta del juego, hacia el jugador

  function activo() {
    try {
      if (!G || !G.players || G.modo !== 'ia' || G.capitulo !== 'c1' || !slots.length) return -1;
      const i = (G.personajesAsign || []).findIndex((p, k) => p && p.name === 'Zurdo' && k !== G.humano);
      return i >= 0 && slots[i] ? i : -1;
    } catch (e) { return -1; }
  }
  function falla(e) { E.estado = 'error'; E.error = String(e && (e.message || e.type) || e); Z52.cedido = false; console.warn('Z53: no se pudo cargar el modelo; se usa el de respaldo.', E.error); }
  function cargar() {
    if (E.estado !== 'sin_cargar') return; E.estado = 'cargando'; E.cargas++;
    try {
      const L = new THREE.GLTFLoader();
      if (Z53.url == null && typeof ZURDO53_B64 === 'string') {   // copia de trabajo (un solo archivo .html): el GLB va dentro
        const bin = atob(ZURDO53_B64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        L.parse(u8.buffer, '', monta, falla);
      } else L.load(Z53.url || URL53, monta, undefined, falla);
    } catch (e) { falla(e); }
  }
  function monta(gltf) {
    try {
      clip = gltf.animations.find(a => a.name === 'Partida') || gltf.animations[0]; if (!clip) throw new Error('el GLB no trae animación');
      MODELO = gltf.scene; HOLD = new THREE.Group(); HOLD.visible = false; HOLD.add(MODELO); scene.add(HOLD);
      MODELO.traverse(o => {
        if (o.name) nodos[o.name] = o;
        if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false; o.raycast = () => { }; }
      });
      slots53 = CARTAS.map(n => nodos[n]); if (slots53.some(x => !x)) throw new Error('faltan las cartas del GLB');
      slots53.forEach(c => { c.visible = false; });   // sus cartas no se dibujan: en su sitio van las de verdad
      // Arreglo: los cascos, cuando van al cuello, un poco más arriba (parecía que le salían de los hombros). Sus tres piezas
      // se meten en un grupo que solo sube mientras están al cuello; su animación no se toca y, puestos, quedan donde estaban.
      if (nodos.Cascos && nodos.Casco_R && nodos.Casco_L) { CUELLO = new THREE.Group(); CUELLO.name = 'Cascos_al_cuello'; nodos.Cascos.parent.add(CUELLO); CUELLO.add(nodos.Cascos, nodos.Casco_R, nodos.Casco_L); }
      mixer = new THREE.AnimationMixer(MODELO); E.mezcladores++;
      accion = mixer.clipAction(clip); accion.setLoop(THREE.LoopRepeat, Infinity); accion.timeScale = 1; mixer.timeScale = 1; accion.play();
      E.estado = 'listo'; E.dur = clip.duration; prev = 0;
    } catch (e) { falla(e); }
  }

  // Tamaño y sitio. El modelo está sentado con el asiento en y=0 y las cartas 0,36 por delante, a la altura del regazo:
  // se pone justo por fuera del borde de la mesa (rodillas y pies no la tocan; las piernas quedan tapadas por ella) y a la
  // altura en que las cartas asoman por encima del canto.
  function mideTecho() {   // hasta dónde bajan los paneles de arriba en la franja central de la pantalla
    try {
      const W = innerWidth; let y = 0;
      for (const id of ['topbar', 'stepbar', 'rivals', 'ia18', 'log']) {
        const el = document.getElementById(id); if (!el) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        for (const x of (id === 'rivals' ? el.children : [el])) { const r = x.getBoundingClientRect(); if (r.width > 20 && r.height > 8 && r.left < W * 0.62 && r.right > W * 0.38 && r.top < innerHeight * 0.3) y = Math.max(y, r.bottom); }
      }
      techo = y;
    } catch (e) { }
  }
  const radio = s => 5.06 + 0.42 * s, suelo0 = s => 0.24 - 0.14 * s;
  // Arreglo del mismo día: un 35 % más grande que lo que cabría bajo los paneles, y más abajo. El borde de la mesa le
  // queda por la cintura: se baja hasta que el canto de la mesa (visto desde el jugador) tapa justo hasta el pie de las
  // cartas, así que piernas y pantalón quedan detrás de la mesa y las manos y las cartas asoman por encima.
  const FACTOR = 1.35, PIE_CARTAS = 0.145;   // altura del modelo (en sus unidades) que queda a ras del canto
  let suelo = suelo0;
  function tapaMesa(r, uc, yc) {   // hasta qué altura tapa la mesa (canto de cuero y tablero) a esa distancia del centro
    let m = -9; const P = [[5.0, 0.008]]; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI; P.push([4.68 + 0.3 * Math.cos(t), 0.112 + 0.18 * Math.sin(t)]); }
    for (const [rp, yp] of P) if (rp < r) m = Math.max(m, yc + (yp - yc) * (r - uc) / (rp - uc)); return m;
  }
  // Se mide con la cámara en su sitio de reposo (la del jugador), no con la del momento: así no cambia de tamaño cuando
  // la cámara se balancea, tiembla o hace un plano de duelo. Solo se recalcula si cambia la pantalla o los paneles.
  let camRef = null, clave = '';
  function coloca(ya) {
    mideTecho();
    const a = slots[pid].angle, ah = slots[G.humano >= 0 ? G.humano : 0].angle, H = innerHeight, k = VIEW.k, c = [a, ah, innerWidth, H, cam.fov.toFixed(2), cam.aspect.toFixed(3), k.toFixed(3), Math.round(techo)].join('|');
    if (c !== clave || ya) {
      clave = c; camRef = camRef || cam.clone(); camRef.fov = cam.fov; camRef.aspect = cam.aspect; camRef.near = cam.near; camRef.far = cam.far; camRef.updateProjectionMatrix();
      camRef.position.set(Math.sin(ah) * CAM_D * k, CAM_Y * Math.pow(k, 0.9), Math.cos(ah) * CAM_D * k); camRef.lookAt(0, .1 - BOARD_VERTICAL_SCREEN_OFFSET + VIEW.lookY, 0); camRef.updateMatrixWorld(true); camRef.matrixWorldInverse.copy(camRef.matrixWorld).invert();
      const lim = techo + 14;
      // tope: la cabeza, el 60 % del ancho con que se ve el respaldo (que está más lejos que él)
      const dC = Math.hypot(camRef.position.x - Math.sin(a) * 6.3, camRef.position.z - Math.cos(a) * 6.3), dR = Math.hypot(camRef.position.x - Math.sin(a) * 8.9, camRef.position.z - Math.cos(a) * 8.9);
      let s = 0.6 * 5.3 * (dC / dR) / ANCHO_CABEZA;
      for (; s > 0.8; s -= 0.025) { _v.set(Math.sin(a) * radio(s), suelo0(s) + (ALTO + 0.07) * s, Math.cos(a) * radio(s)).project(camRef); if ((1 - _v.y) / 2 * H >= lim) break; }
      E.escBase = +s.toFixed(3); s *= FACTOR;
      const uc = camRef.position.x * Math.sin(a) + camRef.position.z * Math.cos(a), y0 = tapaMesa(radio(s) - 0.36 * s, uc, camRef.position.y) - PIE_CARTAS * s; suelo = () => y0;
      escObj = s; E.relRespaldo = 5.3 * dC / dR; E.factor = FACTOR;
    }
    esc = ya || !esc ? escObj : esc + (escObj - esc) * 0.35;
    HOLD.position.set(Math.sin(a) * radio(esc), suelo(esc), Math.cos(a) * radio(esc)); HOLD.rotation.y = a + Math.PI; HOLD.scale.setScalar(esc); HOLD.updateMatrixWorld(true);
    LUZ.position.set(Math.sin(a) * (radio(esc) - 1.5 * esc), suelo(esc) + 1.15 * esc, Math.cos(a) * (radio(esc) - 1.5 * esc)); LUZ.distance = 5 * esc;
    E.cabezaRespaldo = +(ANCHO_CABEZA * esc / E.relRespaldo).toFixed(3);
  }

  // Las cartas de verdad, donde el GLB dice. Con 6 o menos, cada una en uno de sus seis sitios, repartidas entre las dos
  // manos (así cada mano sujeta su parte); con más de 6, repartidas por igual entre el primer sitio y el último.
  function sitios(n) {
    if (n <= 0) return [];
    if (n <= 6) { const izq = Math.ceil(n / 2), o = []; for (let i = 0; i < izq; i++) o.push(i); for (let i = 6 - (n - izq); i < 6; i++) o.push(i); return o; }
    return Array.from({ length: n }, (_, i) => i * 5 / (n - 1));
  }
  function pose(f, p, q) {
    const i = Math.min(4, Math.floor(f)), k = f - i, A = slots53[i], B = slots53[Math.min(5, i + 1)];
    A.matrixWorld.decompose(p, q, _s);
    if (k > 1e-4) { B.matrixWorld.decompose(_pa, _qa, _s); p.lerp(_pa, k); q.slerp(_qa, k); }
  }
  function cartas() {
    if (E.estado !== 'listo' || pid < 0 || !HOLD.visible) return 0;
    const mano = G.players[pid].hand, n = mano.length, ss = sitios(n), idx = new Map(mano.map((c, i) => [c.uid, i]));
    cardG.updateMatrixWorld(true); _mi.copy(cardG.matrixWorld).invert(); MODELO.updateMatrixWorld(true);
    const sc = ALTO_CARTA * esc / CH; let k = 0;
    for (const m of cardG.children) {
      const u = m.userData; if (u.role !== 'rhand' || !u.base) continue; const i = idx.get(u.tk); if (i == null) continue;
      pose(ss[i], _p, _q); _q.multiply(GIRA); _s.setScalar(sc); _m.compose(_p, _q, _s).premultiply(_mi); _m.decompose(u.base.p, u.base.q, u.base.s);
      if (!u.tw && !(u.hov > 0.01) && u.pop == null) { m.position.copy(u.base.p); m.quaternion.copy(u.base.q); m.scale.copy(u.base.s); }
      k++;
    }
    return k;
  }

  function update() {
    const p = activo();
    if (p < 0) { if (HOLD && HOLD.visible) { HOLD.visible = false; LUZ.intensity = 0; shadowsDirty = true; needRebuild = true; } pid = -1; return; }
    if (E.estado === 'sin_cargar') cargar();   // mientras llega no sale el de respaldo: solo si falla
    if (E.estado !== 'listo') return;
    if (p !== pid || !HOLD.visible) { pid = p; HOLD.visible = true; coloca(true); prev = 0; }
    else if (cuadro % 20 === 0 || Math.abs(esc - escObj) > 0.004) coloca();
    cuadro++;
    const ahora = performance.now(), dt = prev ? (ahora - prev) / 1000 : 0; prev = ahora;
    if (!pausa) mixer.update(dt);
    subeCascos();
    if (nodos.Canguro) nodos.Canguro.visible = nodos.Canguro.scale.x > 0.001;   // mientras no ha salido (escala 0 en la animación) no se manda a dibujar
    LUZ.intensity = Z53.luz;
    cartas();
    if (cuadro % (FXQ >= 1 ? 2 : 6) === 0) shadowsDirty = true;
  }
  fxUpdate = (o => function (dt) { o.apply(this, arguments); try { update(); } catch (e) { if (!E.fallo) { E.fallo = String(e && e.stack || e); console.error('Z53', e); } } })(fxUpdate);
  window.fxUpdate = fxUpdate;
  // al rehacer las cartas (robar, jugar, descartar), las del Zurdo van directas a su sitio del GLB
  buildCards = (o => function () { const r = o.apply(this, arguments); try { cartas(); } catch (e) { } return r; })(buildCards);
  window.buildCards = buildCards;
  // sus cartas se mueven todo el rato: no se pueden «congelar» en un lote como las de los rivales quietos
  updateRivalBatch = (o => function () {
    if (E.estado === 'listo' && pid >= 0 && HOLD.visible) { if (RB.on) { for (const m of cardG.children) if (m.userData.role === 'rhand') m.visible = true; rbG.visible = false; RB.on = false; shadowsDirty = true; } return; }
    return o.apply(this, arguments);
  })(updateRivalBatch);

  // para las pruebas
  function estado() {
    const o = Object.assign({ visible: !!(HOLD && HOLD.visible), pid }, E);
    if (!o.visible) return o;
    const pr = v => { const w = v.clone().project(cam); return [+w.x.toFixed(3), +w.y.toFixed(3)]; }, W = n => nodos[n].getWorldPosition(new THREE.Vector3()), S = n => nodos[n].getWorldScale(new THREE.Vector3()).x / esc;
    const rh = cardG.children.filter(m => m.userData.role === 'rhand');
    return Object.assign(o, { t: +accion.time.toFixed(3), bucle: accion.loop === THREE.LoopRepeat && accion.repetitions === Infinity, vel: accion.timeScale * mixer.timeScale, corriendo: accion.isRunning(), esc: +esc.toFixed(3),
      n: G.players[pid].hand.length, cartasJuego: rh.length, cartasGLBvisibles: slots53.filter(c => c.visible).length, lote: RB.on,
      cabeza: pr(W('Cabeza')), arriba: (1 - _v.set(0, ALTO, 0).applyMatrix4(HOLD.matrixWorld).project(cam).y) / 2 * innerHeight, techo,
      manos: [W('Mano_R'), W('Mano_L')].map(v => v.toArray().map(x => +x.toFixed(3))), cascos: +S('Cascos').toFixed(3), cascosY: +((W('Cascos').y - HOLD.position.y) / esc).toFixed(3), canguro: +S('Canguro').toFixed(3), canguroP: pr(W('Canguro')),
      cartasP: rh.map(m => m.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3))), sitiosGLB: slots53.map(c => c.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3))), luz: LUZ.intensity });
  }
  function ir(t) { if (accion) { accion.time = ((t % clip.duration) + clip.duration) % clip.duration; mixer.update(0); subeCascos(); if (nodos.Canguro) nodos.Canguro.visible = nodos.Canguro.scale.x > 0.001; MODELO.updateMatrixWorld(true); cartas(); shadowsDirty = true; } }
  return { estado, ir, cargar, sitios, luz: 1.1, subeCascos: 0.07, url: null, get pausa() { return pausa; }, set pausa(v) { pausa = !!v; prev = 0; }, get nodos() { return nodos; }, get HOLD() { return HOLD; }, get _d() { return { esc, escObj, techo, cuadro }; }, get mixer() { return mixer; }, _reintenta() { if (E.estado === 'error') { E.estado = 'sin_cargar'; E.error = null; Z52.cedido = true; } } };
})();
window.Z53 = Z53;
Z52.cedido = true;   // el muñeco de la v52 solo sale si el GLB falla
