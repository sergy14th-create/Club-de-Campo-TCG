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

// v54: lo mismo sirve para cualquier rival con su GLB (el mismo esqueleto, las mismas seis cartas y un clip «Partida»):
// cada uno es una instancia de rival53() con su archivo, su mezclador y su condición para salir. Si en la mesa hay dos
// (v55: Alex y Guille en el capítulo 2), salen los dos, cada uno en su sitio; la luz frontal va con el que tiene el turno.
// (v58) Los rivales en 3D solo salen cuando sois dos en la mesa: el que tienes enfrente. Con tres o más jugadores, las
// sillas se quedan vacías, se elija el personaje que se elija. «Quién mira»: contra la máquina (y en línea), tú; en una
// partida en el mismo dispositivo, el jugador al que le toca (la cámara se sienta en su sitio).
function visor53() { try { if (G.modo === 'ia') return G.humano >= 0 ? G.humano : 0; return (typeof camPrev === 'number' && camPrev >= 0) ? camPrev : (G.turn || 0); } catch (e) { return 0; } }
function enfrente53(nombre) { try { if (!G || !G.players || G.players.length !== 2 || !slots.length) return -1; const o = 1 - visor53(), p = (G.personajesAsign || [])[o]; return p && p.name === nombre && slots[o] ? o : -1; } catch (e) { return -1; } }
window.visor53 = visor53; window.enfrente53 = enfrente53;
const RIVALES53 = [];
// luz frontal suave y cálida para la cara: existe siempre (apagada) para no recompilar materiales al encenderla
const LUZ53 = new THREE.PointLight(lin(0xffe2bd), 0, 8, 2); LUZ53.position.set(0, 3, 0); scene.add(LUZ53);
function rival53(CFG) {
  const URL53 = CFG.url, LUZ = LUZ53, CARTAS = ['Carta_01', 'Carta_02', 'Carta_03', 'Carta_04', 'Carta_05', 'Carta_06'];
  const ANCHO_CABEZA = 0.723, ALTO = CFG.alto || 1.22, ALTO_CARTA = 0.212;      // medidas del modelo, en sus unidades
  const E = { estado: 'sin_cargar', error: null, cargas: 0, mezcladores: 0 };
  let HOLD = null, MODELO = null, mixer = null, accion = null, clip = null, nodos = {}, slots53 = [], pid = -1, esc = 0, escObj = 0, techo = -1, cuadro = 0, prev = 0, pausa = false;
  let CUELLO = null;
  function subeCascos() { if (!CUELLO) return; const y = nodos.Cascos.position.y, k = Math.max(0, Math.min(1, (y - 0.46) / 0.16)); CUELLO.position.y = API.subeCascos * (1 - k * k * (3 - 2 * k)); }
  const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _mi = new THREE.Matrix4(), _qa = new THREE.Quaternion(), _pa = new THREE.Vector3();
  const GIRA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);   // el dorso de la carta del juego, hacia el jugador

  function activo() {
    try {
      if (!G || !G.players || !slots.length) return -1;
      const i = CFG.activo(); return i >= 0 && slots[i] ? i : -1;
    } catch (e) { return -1; }
  }
  function falla(e) { E.estado = 'error'; E.error = String(e && (e.message || e.type) || e); if (CFG.respaldo) Z52.cedido = false; console.warn('Z53: no se pudo cargar el modelo de ' + CFG.nombre + '.', E.error); }
  function cargar() {
    if (E.estado !== 'sin_cargar') return; E.estado = 'cargando'; E.cargas++;
    try {
      const L = new THREE.GLTFLoader();
      const b64 = API.url == null ? CFG.b64() : null;
      if (typeof b64 === 'string') {   // copia de trabajo (un solo archivo .html): el GLB va dentro
        const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        L.parse(u8.buffer, '', monta, falla);
      } else L.load(API.url || URL53, monta, undefined, falla);
    } catch (e) { falla(e); }
  }
  function monta(gltf) {
    try {
      clip = gltf.animations.find(a => a.name === 'Partida') || gltf.animations[0]; if (!clip) throw new Error('el GLB no trae animación');
      MODELO = gltf.scene; HOLD = new THREE.Group(); HOLD.visible = false; HOLD.add(MODELO); scene.add(HOLD);
      MODELO.traverse(o => {
        if (o.name) nodos[o.name] = o;
        if (o.isMesh) {
          o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false; o.raycast = () => { };
          // el humo: transparente como viene (BLEND), sin escribir profundidad y sin sombra
          for (const m of [].concat(o.material)) if (m && (m.name === 'Humo' || m.name === 'Vapor')) { m.transparent = true; m.depthWrite = false; m.depthTest = true; o.castShadow = false; o.renderOrder = 8; E.humo = (E.humo || 0) + 1; }
        }
      });
      slots53 = CARTAS.map(n => nodos[n]); if (slots53.some(x => !x)) throw new Error('faltan las cartas del GLB');
      slots53.forEach(c => { c.visible = false; });   // sus cartas no se dibujan: en su sitio van las de verdad
      // Arreglo: los cascos, cuando van al cuello, un poco más arriba (parecía que le salían de los hombros). Sus tres piezas
      // se meten en un grupo que solo sube mientras están al cuello; su animación no se toca y, puestos, quedan donde estaban.
      if (nodos.Cascos && nodos.Casco_R && nodos.Casco_L) { CUELLO = new THREE.Group(); CUELLO.name = 'Cascos_al_cuello'; nodos.Cascos.parent.add(CUELLO); CUELLO.add(nodos.Cascos, nodos.Casco_R, nodos.Casco_L); }
      // (v57) retoques de color por nombre de material (el pelo del Zurdo, más rubio): solo cambia el color, no el modelo
      if (CFG.colores) { const hechos = new Set(); MODELO.traverse(o => { for (const m of (o.isMesh ? [].concat(o.material) : [])) if (m && CFG.colores[m.name] !== undefined && !hechos.has(m)) { hechos.add(m); m.color.copy(lin(CFG.colores[m.name])); } }); E.colores = [...hechos].map(m => m.name); }
      // (v59) retoques de forma que pida Ser sobre el modelo ya cargado (Beto: cuerpo más ancho y visera más larga)
      if (CFG.retoque) { try { E.retoque = CFG.retoque(MODELO, nodos); } catch (e) { console.warn('Z53 retoque ' + CFG.nombre, e); } }
      mixer = new THREE.AnimationMixer(MODELO); E.mezcladores++;
      accion = mixer.clipAction(clip); accion.setLoop(THREE.LoopRepeat, Infinity); accion.timeScale = 1; mixer.timeScale = 1; accion.play();
      E.estado = 'listo'; E.dur = clip.duration; prev = 0;
    } catch (e) { falla(e); }
  }

  // Tamaño y sitio. El modelo está sentado con el asiento en y=0 y las cartas 0,36 por delante, a la altura del regazo:
  // se pone justo por fuera del borde de la mesa (rodillas y pies no la tocan; las piernas quedan tapadas por ella) y a la
  // altura en que las cartas asoman por encima del canto.
  let claveT = '', techoMin = 1e9;
  let fxc = 0.5;   // en qué parte del ancho de la pantalla cae (0,5 = centrado, enfrente del jugador)
  function mideTecho() {   // hasta dónde bajan los paneles de arriba en la franja de la pantalla donde está él
    try {
      const W = innerWidth; let y = 0;
      // El panel de lo que va pasando (ia18) no cuenta: crece y encoge con cada jugada y le cambiaba el tamaño al rival.
      // El tamaño se fija con los paneles que no se mueven, que es el tamaño grande del principio.
      for (const id of ['topbar', 'stepbar', 'rivals', 'log']) {
        const el = document.getElementById(id); if (!el) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        for (const x of (id === 'rivals' ? el.children : [el])) { const r = x.getBoundingClientRect(); if (r.width > 20 && r.height > 8 && r.left < W * (fxc + 0.12) && r.right > W * (fxc - 0.12) && r.top < innerHeight * 0.3) y = Math.max(y, r.bottom); }
      }
      // A los rivales de los lados ese panel les cae justo encima: para ellos cuenta siempre igual: su cabecera más dos renglones (46 px), tenga los que tenga.
      if (!enfrente) { let el = document.getElementById('ia18'); if (!el) { try { el = narrador18.el(); } catch (e) { } }
        if (el && el.offsetWidth > 20) { const cab = el.querySelector('.ia18-cab'), l = el.offsetLeft, t = el.offsetTop; if (l < W * (fxc + 0.12) && l + el.offsetWidth > W * (fxc - 0.12)) y = Math.max(y, t + (cab && cab.offsetHeight > 8 ? cab.offsetHeight : 36) + 46); } }
      // La ficha del rival también crece (le sale otro renglón al poner criatura): se toma la medida más baja que se
      // haya visto con esta pantalla y este sitio, que es la del principio, y ya no se le encoge.
      const kt = [pid, W, innerHeight, fxc.toFixed(2), enfrente].join('|'); if (kt !== claveT) { claveT = kt; techoMin = 1e9; }
      if (y > 0) techoMin = Math.min(techoMin, y); techo = techoMin < 1e9 ? techoMin : y;
    } catch (e) { }
  }
  let enfrente = true;
  const radio = s => 5.06 + (enfrente ? 0.42 : 0.5) * s, suelo0 = s => 0.24 - 0.14 * s;
  // Arreglo del mismo día: un 35 % más grande que lo que cabría bajo los paneles, y más abajo. El borde de la mesa le
  // queda por la cintura: se baja hasta que el canto de la mesa (visto desde el jugador) tapa justo hasta el pie de las
  // cartas, así que piernas y pantalón quedan detrás de la mesa y las manos y las cartas asoman por encima.
  const FACTOR = 1.35, PIE_CARTAS = 0.145;   // altura del modelo (en sus unidades) que queda a ras del canto
  let suelo = suelo0, radioPos = radio;
  // (v57) Modelos con algo apoyado en la mesa (CFG.apoyo: la firma de Vir): en vez de sentarlos donde a los demás, se
  // arrima y se baja el contenedor entero lo justo para que ese punto del modelo caiga sobre el tapete, a «radio» del
  // centro (por dentro del canto de cuero). No se toca nada de dentro del modelo.
  const TAPETE = 0.008;
  let AP = null;
  function radioApoyo(s, a, g) {   // a qué distancia del centro va el origen del modelo para que el punto de apoyo quede a CFG.apoyo.radio
    const cg = Math.cos(g), sg = Math.sin(g), dx = (AP.x * cg + AP.z * sg) * s, dz = (-AP.x * sg + AP.z * cg) * s, sa = Math.sin(a), ca = Math.cos(a);
    let lo = 0, hi = CFG.apoyo.radio + 3 * s; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; Math.hypot(sa * m + dx, ca * m + dz) < CFG.apoyo.radio ? lo = m : hi = m; } return hi;
  }
  function tapaMesa(r, uc, yc) {   // hasta qué altura tapa la mesa (canto de cuero y tablero) a esa distancia del centro
    let m = -9; const P = [[5.0, 0.008]]; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI; P.push([4.68 + 0.3 * Math.cos(t), 0.112 + 0.18 * Math.sin(t)]); }
    for (const [rp, yp] of P) if (rp < r) m = Math.max(m, yc + (yp - yc) * (r - uc) / (rp - uc)); return m;
  }
  // Si no está justo enfrente (partidas de tres o más): lo mismo, pero con el rayo de verdad desde la cámara hasta el punto
  function libre(P) { const c = camRef.position; for (let i = 1; i < 160; i++) { const k = i / 160, x = c.x + (P.x - c.x) * k, y = c.y + (P.y - c.y) * k, z = c.z + (P.z - c.z) * k, r = Math.hypot(x, z); if (r < 5.0 && y < 0.008 && y > -0.24) return false; const dr = (r - 4.68) / 0.3, dy = (y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; }
  function tapaMesa3D(x, z) { let a = -2, b = 2; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; libre(_v.set(x, m, z)) ? b = m : a = m; } return b; }
  // Se mide con la cámara en su sitio de reposo (la del jugador), no con la del momento: así no cambia de tamaño cuando
  // la cámara se balancea, tiembla o hace un plano de duelo. Solo se recalcula si cambia la pantalla o los paneles.
  let camRef = null, clave = '';
  let giro = 0, angulo = 0;
  function ajusta(a, H) {   // tamaño, altura y giro para sentarlo en esa dirección de la mesa
    _v.set(Math.sin(a) * 6, 1.5, Math.cos(a) * 6).project(camRef); const f = enfrente ? 0.5 : (_v.x + 1) / 2; if (Math.abs(f - fxc) > 0.005) { fxc = f; mideTecho(); }
    const lim = techo + 14;
    // tope: la cabeza, el 60 % del ancho con que se ve el respaldo (que está más lejos que él)
    const dC = Math.hypot(camRef.position.x - Math.sin(a) * 6.3, camRef.position.z - Math.cos(a) * 6.3), dR = Math.hypot(camRef.position.x - Math.sin(a) * 8.9, camRef.position.z - Math.cos(a) * 8.9);
    let s = 0.6 * 5.3 * (dC / dR) / ANCHO_CABEZA;
    for (; s > 0.8; s -= 0.025) { _v.set(Math.sin(a) * radio(s), suelo0(s) + (ALTO + 0.07) * s, Math.cos(a) * radio(s)).project(camRef); if ((1 - _v.y) / 2 * H >= lim) break; }
    const base = s; s *= FACTOR;
    let y0, g;
    if (enfrente) { g = a + Math.PI; const uc = camRef.position.x * Math.sin(a) + camRef.position.z * Math.cos(a); y0 = tapaMesa(radio(s) - 0.36 * s, uc, camRef.position.y) - PIE_CARTAS * s; }
    else {   // mira al jugador; se baja hasta que el canto tapa justo hasta el pie de la carta que más tapada queda
      const px = Math.sin(a) * radio(s), pz = Math.cos(a) * radio(s); g = Math.atan2(camRef.position.x - px, camRef.position.z - pz);
      const cg = Math.cos(g), sg = Math.sin(g); let m = -9;
      for (const lx of [-0.2, 0, 0.2]) { const lz = 0.36; m = Math.max(m, tapaMesa3D(px + (lx * cg + lz * sg) * s, pz + (-lx * sg + lz * cg) * s)); }
      y0 = m - PIE_CARTAS * s;
    }
    // ¿cabe a lo ancho? (hombros, brazos y lo que lleve en las manos: medio metro del modelo a cada lado)
    let xm = 0; const px = Math.sin(a) * radio(s), pz = Math.cos(a) * radio(s);
    for (const lx of (CFG.lados || [-0.5, 0.5])) { _v.set(px + lx * Math.cos(g) * s, y0 + 0.7 * s, pz - lx * Math.sin(g) * s).project(camRef); xm = Math.max(xm, Math.abs(_v.x)); }
    return { a, s, base, y0, g, cabe: xm <= 0.96, rel: 5.3 * dC / dR };
  }
  function coloca(ya) {
    const a = slots[pid].angle, ah = slots[visor53()].angle; enfrente = Math.abs(Math.abs(Math.atan2(Math.sin(a - ah), Math.cos(a - ah))) - Math.PI) < 0.02; mideTecho();
    const H = innerHeight, k = VIEW.k, c = [a, ah, innerWidth, H, cam.fov.toFixed(2), cam.aspect.toFixed(3), k.toFixed(3), Math.round(techo)].join('|');
    if (c !== clave || ya) {
      clave = c; camRef = camRef || cam.clone(); camRef.fov = cam.fov; camRef.aspect = cam.aspect; camRef.near = cam.near; camRef.far = cam.far; camRef.updateProjectionMatrix();
      camRef.position.set(Math.sin(ah) * CAM_D * k, CAM_Y * Math.pow(k, 0.9), Math.cos(ah) * CAM_D * k); camRef.lookAt(0, .1 - BOARD_VERTICAL_SCREEN_OFFSET + VIEW.lookY, 0); camRef.updateMatrixWorld(true); camRef.matrixWorldInverse.copy(camRef.matrixWorld).invert();
      const da = Math.atan2(Math.sin(a - ah), Math.cos(a - ah)); enfrente = Math.abs(Math.abs(da) - Math.PI) < 0.02;
      let r = ajusta(a, H); E.corrido = 0;
      // Con varios rivales su silla puede caer fuera de la pantalla (móvil en vertical): entonces se le corre por el borde
      // de la mesa hacia el fondo, lo justo para que se le vea entero.
      if (!enfrente && !r.cabe) { const hasta = Math.atan2(Math.sin(ah + Math.PI - a), Math.cos(ah + Math.PI - a)); for (let t = 0.04; t <= 0.9001; t += 0.04) { r = ajusta(a + hasta * t, H); if (r.cabe) break; } E.corrido = +Math.abs(Math.atan2(Math.sin(r.a - a), Math.cos(r.a - a)) * 180 / Math.PI).toFixed(1); }
      angulo = r.a; giro = r.g; const y0 = r.y0; suelo = () => y0; radioPos = radio; E.escBase = +r.base.toFixed(3);
      if (CFG.apoyo && (CFG.apoyo.punto || nodos[CFG.apoyo.nodo])) { AP = AP || (CFG.apoyo.punto ? new THREE.Vector3().fromArray(CFG.apoyo.punto) : nodos[CFG.apoyo.nodo].position.clone()); suelo = s => TAPETE + 0.006 * s - AP.y * s; radioPos = s => radioApoyo(s, angulo, giro); E.apoyo = { sin_arrimar: [+radio(r.s).toFixed(3), +y0.toFixed(3)], arrimada: [+radioPos(r.s).toFixed(3), +suelo(r.s).toFixed(3)] }; }
      escObj = r.s; E.relRespaldo = r.rel; E.factor = FACTOR; clave = [a, ah, innerWidth, H, cam.fov.toFixed(2), cam.aspect.toFixed(3), k.toFixed(3), Math.round(techo)].join('|');
    }
    esc = ya || !esc ? escObj : esc + (escObj - esc) * 0.35;
    { const R = radioPos(esc); HOLD.position.set(Math.sin(angulo) * R, suelo(esc), Math.cos(angulo) * R); } HOLD.rotation.y = giro; HOLD.scale.setScalar(esc); HOLD.updateMatrixWorld(true);
    API.luzEn.set(HOLD.position.x + Math.sin(giro) * 1.5 * esc, suelo(esc) + 1.15 * esc, HOLD.position.z + Math.cos(giro) * 1.5 * esc); API.luzDist = 5 * esc;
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
    if (p < 0) { if (HOLD && HOLD.visible) { HOLD.visible = false; clave = ''; shadowsDirty = true; needRebuild = true; } pid = -1; return; }
    if (E.estado === 'sin_cargar') cargar();   // mientras llega no sale el de respaldo: solo si falla
    if (E.estado !== 'listo') return;
    if (p !== pid || !HOLD.visible) { pid = p; HOLD.visible = true; coloca(true); prev = 0; }
    else if (cuadro % 20 === 0 || Math.abs(esc - escObj) > 0.004) coloca();
    cuadro++;
    const ahora = performance.now(), dt = prev ? (ahora - prev) / 1000 : 0; prev = ahora;
    if (!pausa) mixer.update(dt);
    subeCascos();
    if (nodos.Canguro) nodos.Canguro.visible = nodos.Canguro.scale.x > 0.001;   // mientras no ha salido (escala 0 en la animación) no se manda a dibujar
    cartas();
    if (cuadro % (FXQ >= 1 ? 2 : 6) === 0) shadowsDirty = true;
  }
  // para las pruebas
  function estado() {
    const o = Object.assign({ visible: !!(HOLD && HOLD.visible), pid }, E);
    if (!o.visible) return o;
    const pr = v => { const w = v.clone().project(cam); return [+w.x.toFixed(3), +w.y.toFixed(3)]; }, W = n => nodos[n].getWorldPosition(new THREE.Vector3()), S = n => nodos[n].getWorldScale(new THREE.Vector3()).x / esc;
    const mias = new Set(G.players[pid].hand.map(c => c.uid)), rh = cardG.children.filter(m => m.userData.role === 'rhand' && mias.has(m.userData.tk));
    return Object.assign(o, { t: +accion.time.toFixed(3), bucle: accion.loop === THREE.LoopRepeat && accion.repetitions === Infinity, vel: accion.timeScale * mixer.timeScale, corriendo: accion.isRunning(), esc: +esc.toFixed(3),
      n: G.players[pid].hand.length, cartasJuego: rh.length, cartasGLBvisibles: slots53.filter(c => c.visible).length, lote: RB.on,
      cabeza: pr(W('Cabeza')), arriba: (1 - _v.set(0, ALTO, 0).applyMatrix4(HOLD.matrixWorld).project(cam).y) / 2 * innerHeight, techo,
      manos: [W('Mano_R'), W('Mano_L')].map(v => v.toArray().map(x => +x.toFixed(3))), cascos: nodos.Cascos ? +S('Cascos').toFixed(3) : null, cascosY: nodos.Cascos ? +((W('Cascos').y - HOLD.position.y) / esc).toFixed(3) : null, canguro: nodos.Canguro ? +S('Canguro').toFixed(3) : null, canguroP: nodos.Canguro ? pr(W('Canguro')) : null, giro: +giro.toFixed(3), enfrente, fxc: +fxc.toFixed(3),
      cartasP: rh.map(m => m.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3))), sitiosGLB: slots53.map(c => c.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3))), luz: LUZ.intensity });
  }
  function ir(t) { if (accion) { accion.time = ((t % clip.duration) + clip.duration) % clip.duration; mixer.update(0); subeCascos(); if (nodos.Canguro) nodos.Canguro.visible = nodos.Canguro.scale.x > 0.001; MODELO.updateMatrixWorld(true); cartas(); shadowsDirty = true; } }
  const API = { nombre: CFG.nombre, audio: CFG.audio || null, get tiempo() { return accion ? accion.time : 0; }, get listo() { return E.estado === 'listo'; }, luzEn: new THREE.Vector3(), luzDist: 8, get pid() { return pid; }, get visible() { return !!(HOLD && HOLD.visible); }, update, cartas, fallo: e => { if (!E.fallo) { E.fallo = String(e && e.stack || e); console.error('Z53 ' + CFG.nombre, e); } }, estado, ir, cargar, sitios, luz: 1.1, subeCascos: 0.07, url: null, get pausa() { return pausa; }, set pausa(v) { pausa = !!v; prev = 0; }, get nodos() { return nodos; }, get HOLD() { return HOLD; }, get _d() { return { esc, escObj, techo, cuadro }; }, get mixer() { return mixer; }, _reintenta() { if (E.estado === 'error') { E.estado = 'sin_cargar'; E.error = null; if (CFG.respaldo) Z52.cedido = true; } } };
  RIVALES53.push(API); return API;
}
// una sola vez para todos: avanzar cada fotograma, recolocar sus cartas al rehacerlas y no «congelarlas» en un lote
// La luz frontal es una sola: va con el rival en 3D que tiene el turno (o con el único que haya). Al cambiar, se apaga,
// salta y se enciende, en vez de cruzar la mesa.
const LZ53 = { de: null, k: 0, prev: 0 };
function luz53() {
  const vis = RIVALES53.filter(r => r.visible), ahora = performance.now(), dt = Math.min(0.1, LZ53.prev ? (ahora - LZ53.prev) / 1000 : 0); LZ53.prev = ahora;
  let quiere = null; if (vis.length) { quiere = vis.find(r => G && r.pid === G.turn) || (vis.includes(LZ53.de) ? LZ53.de : vis[0]); }
  if (LZ53.de !== quiere) { LZ53.k = Math.max(0, LZ53.k - dt / 0.25); if (LZ53.k <= 0 || !vis.includes(LZ53.de)) { LZ53.de = quiere; LZ53.k = vis.length <= 1 ? 1 : 0; } }
  else if (quiere) LZ53.k = Math.min(1, LZ53.k + dt / 0.25);
  if (LZ53.de && LZ53.de.visible) { LUZ53.position.copy(LZ53.de.luzEn); LUZ53.distance = LZ53.de.luzDist; LUZ53.intensity = LZ53.de.luz * LZ53.k; } else LUZ53.intensity = 0;
}
fxUpdate = (o => function (dt) { o.apply(this, arguments); for (const r of RIVALES53) { try { r.update(); } catch (e) { r.fallo(e); } } try { luz53(); } catch (e) { } })(fxUpdate);
window.fxUpdate = fxUpdate;
buildCards = (o => function () { const r = o.apply(this, arguments); for (const x of RIVALES53) { try { x.cartas(); } catch (e) { } } return r; })(buildCards);
window.buildCards = buildCards;
updateRivalBatch = (o => function () {
  if (RIVALES53.some(r => r.visible)) { if (RB.on) { for (const m of cardG.children) if (m.userData.role === 'rhand') m.visible = true; rbG.visible = false; RB.on = false; shadowsDirty = true; } return; }
  return o.apply(this, arguments);
})(updateRivalBatch);

// El Zurdo: solo en el capítulo 1 del modo historia (si su GLB falla, sale el muñeco de la v52)
const Z53 = rival53({ nombre: 'Zurdo', url: 'modelos/zurdo.glb', respaldo: true, colores: { Castano: 0xb89152 }, b64: () => (typeof ZURDO53_B64 === 'string' ? ZURDO53_B64 : null),
  activo: () => enfrente53('Zurdo') });
window.Z53 = Z53;
Z52.cedido = true;   // el muñeco de la v52 solo sale si el GLB falla

// (v58, arreglo) El modelo del rival se empieza a descargar en cuanto abres el cartel de su nivel (o empiezas una partida
// de dos), y no al sentarse a la mesa: así ya está cuando empieza la partida, aunque la conexión vaya lenta.
function precarga53(nombre) { try { const r = RIVALES53.find(x => x.nombre === nombre); if (r) r.cargar(); } catch (e) { } }
window.precarga53 = precarga53;
try {
  M7.capitulo = (o => function (id) { try { const c = HISTORIA.porId(id); if (c) precarga53(c.rivales[0]); } catch (e) { } return o.apply(this, arguments); })(M7.capitulo);
  partidaIA = (o => function (opts = {}) { try { if (opts.rivales && opts.rivales.length === 1) precarga53(opts.rivales[0]); } catch (e) { } return o.apply(this, arguments); })(partidaIA);
  window.partidaIA = partidaIA;
} catch (e) { console.warn('precarga53', e); }
