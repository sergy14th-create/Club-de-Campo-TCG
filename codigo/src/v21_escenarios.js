// ══════════════ v21 · BAR LUCKY Y PLAZA MAYOR SIN DOBLECES ══════════════
// 1) Fotos nuevas, a 4096×2048 con superresolución EDSR ×4 (tools/pano21.py): mucha más nitidez.
// 2) Cada pared está justo donde la foto dice que toca el suelo. Para cada dirección se mide en la foto la línea en la
//    que el suelo se encuentra con la pared (PANO21.*.base) y de ahí sale a qué distancia está esa pared. Así las
//    esquinas y la parte de abajo de las fachadas ya no se doblan sobre el suelo. La plaza es un cuadrado de verdad.
// 3) La casa rural se queda como estaba (con la chimenea encendida de la foto nueva).
// PANOS21 lo mete la construcción (imágenes en codigo/assets21).

Object.assign(PANOS19, PANOS21);
const PANO21 = {
  // base: puntos [x, y] de la foto (1408×704) donde el suelo toca la pared, de izquierda a derecha
  lucky: { base: [[0, 360], [20, 365], [50, 410], [70, 432], [100, 434], [140, 437], [180, 431], [220, 426], [260, 431], [300, 436], [340, 441], [420, 441], [460, 438], [500, 431],
    [540, 422], [570, 412], [600, 398], [630, 386], [660, 372], [690, 360], [705, 356], [725, 365], [750, 372], [775, 380], [800, 388], [825, 400], [850, 408], [875, 415], [900, 432],
    [950, 440], [975, 446], [1000, 448], [1075, 448], [1100, 447], [1125, 444], [1150, 440], [1175, 435], [1200, 425], [1225, 422], [1250, 417], [1275, 412], [1300, 404], [1325, 398],
    [1350, 385], [1375, 375], [1400, 366]], sesgo: 0.93, max: 220 },
  plaza: { caja: 143, sesgo: 0.95, max: 400 },   // los cuatro lados de la plaza, a 143 del centro
  rural: { radio: 16 },                          // como en la v20
};
Object.assign(PANO19.lucky, { heroe: -80 * Math.PI / 180, ojo: 4, techo: 0 });
Object.assign(PANO19.plaza, { heroe: 0, ojo: 4, techo: 0 });

// Distancia a la pared en cada dirección (512 muestras alrededor), guardada como 1/distancia en una textura de una fila
const RREF21 = 8;
function _radios21(k) {
  const C = PANO21[k], P = PANO19[k], h = P.ojo - FLOOR_Y, N = 512, d = new Uint8Array(N * 4);
  const yEn = x => {   // la línea de la base, interpolada y dando la vuelta
    const B = C.base; x = ((x % 1408) + 1408) % 1408;
    for (let i = 0; i < B.length; i++) { const a = B[i], b = B[(i + 1) % B.length], bx = b[0] + (i + 1 === B.length ? 1408 : 0); if (x >= a[0] && x <= bx) return a[1] + (b[1] - a[1]) * (x - a[0]) / Math.max(1, bx - a[0]); }
    return B[0][1];
  };
  for (let i = 0; i < N; i++) {
    const th = (i + 0.5) / N * Math.PI * 2 - Math.PI;   // dirección de la foto (0 = centro)
    let R;
    if (C.radio) R = C.radio;
    else if (C.caja) R = C.caja / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) * C.sesgo;
    else { const phi = (yEn((i + 0.5) / N * 1408) - 352) / 704 * Math.PI; R = phi > 0.002 ? C.sesgo * h / Math.tan(phi) : C.max; }
    R = Math.min(C.max || 400, Math.max(RREF21, R));
    const v = Math.max(1, Math.min(255, Math.round(255 * RREF21 / R)));
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// ── La foto ya viene en 4096×2048 (en el móvil, a la mitad) ──
_texPano19 = function (k, listo) {
  if (_TX19[k]) { if (_TX19[k].tex) listo(_TX19[k].tex); else _TX19[k].cola.push(listo); return; }
  const E = _TX19[k] = { tex: null, image: null, cola: [listo] }, im = new Image();
  im.onload = () => {
    let src = im;
    const chico = PERF.mobile || _perfLow;
    if (chico || im.naturalWidth & (im.naturalWidth - 1)) { const c = document.createElement('canvas'); c.width = chico ? 2048 : 4096; c.height = c.width / 2; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); src = c; }
    const t = new THREE.Texture(src); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(16, MAX_ANISO); t.needsUpdate = true;
    E.tex = t; E.image = src; E.cola.forEach(f => f(t)); E.cola = [];
  };
  im.src = PANOS19[k];
};

const _FS21 = `uniform sampler2D uMap, uRadios; uniform vec3 uCam, uArriba, uAbajo; uniform float uOjo, uSuelo, uTecho, uOff, uBrillo, uListo; varying vec3 vL;
  float radio(vec3 d){ float u = fract((atan(-d.x, d.z) + uOff) / 6.2831853 + 0.5); return ${RREF21.toFixed(1)} / max(texture2D(uRadios, vec2(u, 0.5)).r, 0.004); }
  float esfera(vec3 o, vec3 rd, float R){ float b = dot(o, rd), c = dot(o, o) - R * R; return -b + sqrt(max(b * b - c, 0.0)); }
  void main(){
    vec3 rd = normalize(vL - uCam), o = uCam - vec3(0.0, uOjo, 0.0);
    float t = esfera(o, rd, radio(rd));                                     // la pared de esa dirección, a su distancia
    t = esfera(o, rd, radio(o + rd * t)); t = esfera(o, rd, radio(o + rd * t)); t = esfera(o, rd, radio(o + rd * t));
    if (rd.y < -1e-4) { float tf = (uSuelo - uCam.y) / rd.y; if (tf > 0.0) t = min(t, tf); }         // suelo plano
    if (uTecho > 0.0 && rd.y > 1e-4) { float tc = (uTecho - uCam.y) / rd.y; if (tc > 0.0) t = min(t, tc); }   // techo plano
    vec3 n = normalize(o + rd * t);
    float th = atan(-n.x, n.z) + uOff;
    float u1 = fract(th / 6.2831853 + 0.5), u2 = fract(th / 6.2831853) - 0.5;
    float uu = fwidth(u1) <= fwidth(u2) + 1e-6 ? u1 : u2;                   // sin costura donde se cierra la vuelta
    float phi = asin(clamp(n.y, -1.0, 1.0));
    vec3 col = texture2D(uMap, vec2(uu, clamp(0.5 + phi / 3.1415927, 0.0005, 0.9995))).rgb;
    col = mix(phi > 0.0 ? uArriba : uAbajo, col, uListo);
    gl_FragColor = vec4(col * uBrillo, 1.0);
  }`;
_fondo19 = function (k) {
  const P = PANO19[k];
  const U = { uMap: { value: null }, uRadios: { value: _radios21(k) }, uCam: { value: new THREE.Vector3() }, uOjo: { value: P.ojo }, uSuelo: { value: FLOOR_Y }, uTecho: { value: P.techo || 0 },
    uOff: { value: P.heroe + ANG_FONDO }, uArriba: { value: _c255(P.arriba) }, uAbajo: { value: _c255(P.abajo) }, uBrillo: { value: P.brillo }, uListo: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: _VS19, fragmentShader: _FS21, side: THREE.BackSide, depthWrite: false, fog: false });
  mat.extensions = { derivatives: true };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 'pano21_' + k;
  m.onBeforeRender = (r, s, cam) => { U.uCam.value.copy(cam.position); m.worldToLocal(U.uCam.value); };
  _texPano19(k, t => { U.uMap.value = t; U.uListo.value = 1; });
  return m;
};
