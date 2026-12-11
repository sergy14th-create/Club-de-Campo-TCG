// ══════════════ v20 · ESCENARIOS CON FOTO DE 360° DE VERDAD Y EL ESCUDO DE ESPAÑA OFICIAL ══════════════
// Las cuatro fotos sueltas de la v19 no casaban. Ahora cada escenario es una sola foto equirectangular de 360°×180°
// (la que mandó Ser), sin costuras: arriba el cielo o el techo, abajo el suelo, y la mesa de la foto borrada
// (tools/pano20.py) para que no salga tumbada en el suelo. Se ve como si estuvieras sentado allí:
// · el suelo de la foto queda plano bajo la mesa y las paredes, cada una a su distancia (en la calle, las fachadas
//   cerca y la calle larga a lo lejos; en la casa rural, también el techo de bóveda a su altura);
// · el horizonte de la foto va a la altura de tus ojos sentado a la mesa.
// PANOS20, ESC_FOTOS20 y ESCUDO20 los mete la construcción (imágenes en codigo/assets20).

Object.assign(PANOS19, PANOS20);
try { Object.assign(ESC_FOTOS, ESC_FOTOS20); } catch (e) { }
// heroe: hacia dónde mira lo principal de la foto (0 = centro de la foto; en radianes, girando a la derecha)
// radio: [paredes de los lados, a lo largo de la calle, cuánto cambia] · techo: altura del techo (0 = cielo)
Object.assign(PANO19.lucky, { heroe: -80 * Math.PI / 180, ojo: 4, radio: [27, 90, 3], techo: 0, brillo: 0.97, arriba: [214, 212, 212], abajo: [150, 148, 146] });
Object.assign(PANO19.plaza, { heroe: 0, ojo: 4, radio: [158, 158, 1], techo: 0, brillo: 0.97, arriba: [150, 184, 222], abajo: [120, 118, 116], suelo: 'ninguno' });
Object.assign(PANO19.rural, { heroe: 0, ojo: 4, radio: [16, 16, 1], techo: 13.5, brillo: 0.96, arriba: [150, 92, 60], abajo: [150, 96, 62] });
SUELO19.ninguno = g => g.add(_sombras19(40));   // en la plaza el suelo de la foto llega hasta la mesa: solo hacen falta las sombras

// ── La foto: en un lienzo potencia de 2 (4096×2048; en el móvil, 2048×1024) para tener mipmaps en todos los móviles ──
_texPano19 = function (k, listo) {
  if (_TX19[k]) { if (_TX19[k].tex) listo(_TX19[k].tex); else _TX19[k].cola.push(listo); return; }
  const E = _TX19[k] = { tex: null, image: null, cola: [listo] }, im = new Image();
  im.onload = () => {
    const chico = PERF.mobile || _perfLow, c = document.createElement('canvas'); c.width = chico ? 2048 : 4096; c.height = c.width / 2;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    const t = new THREE.Texture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(8, MAX_ANISO); t.needsUpdate = true;
    E.tex = t; E.image = c; E.cola.forEach(f => f(t)); E.cola = [];
  };
  im.src = PANOS19[k];
};

const _FS20 = `uniform sampler2D uMap; uniform vec3 uCam, uArriba, uAbajo, uRad; uniform float uOjo, uSuelo, uTecho, uOff, uBrillo, uListo; varying vec3 vL;
  float radio(vec3 d){ return mix(uRad.x, uRad.y, pow(abs(cos(atan(-d.x, d.z) + uOff)), uRad.z)); }
  float esfera(vec3 o, vec3 rd, float R){ float b = dot(o, rd), c = dot(o, o) - R * R; return -b + sqrt(max(b * b - c, 0.0)); }
  void main(){
    vec3 rd = normalize(vL - uCam), o = uCam - vec3(0.0, uOjo, 0.0);
    float t = esfera(o, rd, radio(rd));                                    // paredes, cada una a su distancia
    t = esfera(o, rd, radio(o + rd * t)); t = esfera(o, rd, radio(o + rd * t));
    if (rd.y < -1e-4) { float tf = (uSuelo - uCam.y) / rd.y; if (tf > 0.0) t = min(t, tf); }        // suelo plano
    if (uTecho > 0.0 && rd.y > 1e-4) { float tc = (uTecho - uCam.y) / rd.y; if (tc > 0.0) t = min(t, tc); }   // techo plano
    vec3 n = normalize(o + rd * t);
    float th = atan(-n.x, n.z) + uOff;
    float u1 = fract(th / 6.2831853 + 0.5), u2 = fract(th / 6.2831853) - 0.5;
    float uu = fwidth(u1) <= fwidth(u2) + 1e-6 ? u1 : u2;                  // sin costura donde se cierra la vuelta
    float phi = asin(clamp(n.y, -1.0, 1.0));
    vec3 col = texture2D(uMap, vec2(uu, clamp(0.5 + phi / 3.1415927, 0.0005, 0.9995))).rgb;
    col = mix(phi > 0.0 ? uArriba : uAbajo, col, uListo);
    gl_FragColor = vec4(col * uBrillo, 1.0);
  }`;
_fondo19 = function (k) {
  const P = PANO19[k];
  const U = { uMap: { value: null }, uCam: { value: new THREE.Vector3() }, uOjo: { value: P.ojo }, uRad: { value: new THREE.Vector3(...P.radio) }, uSuelo: { value: FLOOR_Y }, uTecho: { value: P.techo || 0 },
    uOff: { value: P.heroe + ANG_FONDO }, uArriba: { value: _c255(P.arriba) }, uAbajo: { value: _c255(P.abajo) }, uBrillo: { value: P.brillo }, uListo: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: _VS19, fragmentShader: _FS20, side: THREE.BackSide, depthWrite: false, fog: false });
  mat.extensions = { derivatives: true };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 'pano20_' + k;
  m.onBeforeRender = (r, s, cam) => { U.uCam.value.copy(cam.position); m.worldToLocal(U.uCam.value); };
  _texPano19(k, t => { U.uMap.value = t; U.uListo.value = 1; });
  return m;
};

// ── Tapete de España con el escudo oficial ──
const _ESCUDO20 = new Image();
_ESCUDO20.onload = () => {
  try { Object.keys(_FELT_CACHE).forEach(c => { if (/:espana$/.test(c)) delete _FELT_CACHE[c]; }); } catch (e) { }
  try { _ESC19 = null; if (tapeteActual() === 'espana' && G && G.players) aplicarTapete(); } catch (e) { }
};
_ESCUDO20.src = ESCUDO20;
_escudoEspana19 = (o => function (S) {
  if (!_ESCUDO20.complete || !_ESCUDO20.naturalWidth) return o.apply(this, arguments);   // mientras carga, el dibujado
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const w = _ESCUDO20.naturalWidth, h = _ESCUDO20.naturalHeight, s = S / Math.max(w, h);
  x.imageSmoothingQuality = 'high'; x.drawImage(_ESCUDO20, (S - w * s) / 2, (S - h * s) / 2, w * s, h * s);
  return cv;
})(_escudoEspana19);
