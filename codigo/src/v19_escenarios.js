// ══════════════ v19 · ESCENARIOS CON FOTO 360°: BAR LUCKY, PLAZA MAYOR DE SALAMANCA Y LA CASA RURAL NUEVA ══════════════
// Cada escenario sale de 4 fotos (frente, derecha, detrás, izquierda) unidas en una franja de 360° (tools/pano19.py).
// La franja se pinta en una esfera enorme con «proyección al suelo»: lo que en la foto es suelo se ve como un suelo
// de verdad bajo la mesa (plano), y lo demás como paredes lejanas. Debajo de la mesa, una tarima, losas o alfombra
// tapan lo que la foto no llega a ver (justo a los pies de quien la hizo).
// PANOS19 y ESC_FOTOS19 los mete la construcción (imágenes en codigo/assets19).

const PANO19 = {
  // radio: distancia de las paredes [en las fachadas de los lados, a lo largo de la calle, cuánto cambia]: la calle es estrecha y larga
  lucky: { heroe: Math.PI / 2, ojo: -0.5, radio: [17, 62, 3], brillo: 0.96, arriba: [202, 201, 198], abajo: [136, 134, 132], suelo: 'tarima' },
  plaza: { heroe: 0, ojo: -0.5, radio: [70, 70, 1], brillo: 0.97, arriba: [128, 168, 218], abajo: [130, 126, 122], suelo: 'losas' },
  rural: { heroe: 0, ojo: -0.5, radio: [31, 31, 1], brillo: 0.95, arriba: [140, 88, 56], abajo: [145, 110, 79], suelo: 'alfombra' },
};
Object.assign(ESCENARIOS, {
  lucky: { nombre: 'Bar Lucky', emoji: '🍻', desc: 'En la puerta de la cervecería Lucky Luke, en la calle Varillas de Salamanca.',
    luz: { fondo: 0x8f8a84, niebla: [0xa8a29a, 0.0018], hemi: [0xe6ecf4, 0x7a7068, 1.1], sol: [0xfff0dc, 0.75, [-14, 34, 18]], rim: [0xffe2c4, 0.32], linterna: [0xffe0bc, 1.5], exp: 1.0 },
    son: { grillos: 0, murmullo: 1.4, olas: 0, viento: 0.3, fuego: 0 } },
  plaza: { nombre: 'Plaza Mayor de Salamanca', emoji: '🏛️', desc: 'En medio de la Plaza Mayor, entre los soportales y el Ayuntamiento.',
    luz: { fondo: 0x8fb0d8, niebla: [0xb8c4d0, 0.0012], hemi: [0xcfe0f6, 0x9a8a72, 1.15], sol: [0xffe8c8, 1.2, [24, 30, -16]], rim: [0xffd8a8, 0.35], linterna: [0xffe6c4, 1.2], exp: 1.0 },
    son: { grillos: 0, murmullo: 1.1, olas: 0, viento: 0.45, fuego: 0 } },
});
Object.assign(ESCENARIOS.rural, { desc: 'Salón de casa rural: bóvedas de ladrillo, vigas, chimenea, sofás y futbolín.',
  luz: { fondo: 0x6a4a30, niebla: [0x7a5838, 0.0015], hemi: [0xffd8b0, 0x6a4830, 0.92], sol: [0xfff0dc, 0.55, [18, 30, -14]], rim: [0xffb070, 0.45], linterna: [0xffd8a8, 2.0], exp: 1.04 },
  son: { grillos: 0.2, murmullo: 0.25, olas: 0, viento: 0.15, fuego: 0.35 } });
try { Object.assign(ESC_CORTO, { lucky: 'Bar Lucky', plaza: 'Plaza Mayor' }); } catch (e) { }
try { Object.assign(ESC_FOTOS, ESC_FOTOS19); } catch (e) { }

// ── La foto: se carga una vez (en el móvil, a la mitad de tamaño) ──
const _TX19 = {};
function _texPano19(k, listo) {
  if (_TX19[k]) { if (_TX19[k].image) listo(_TX19[k].tex); else _TX19[k].cola.push(listo); return; }
  const E = _TX19[k] = { tex: null, image: null, cola: [listo] }, im = new Image();
  im.onload = () => {
    let src = im;
    if (PERF.mobile || _perfLow) { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; c.getContext('2d').drawImage(im, 0, 0, 2048, 512); src = c; }
    const t = new THREE.Texture(src); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(8, MAX_ANISO); t.needsUpdate = true;
    E.tex = t; E.image = src; E.cola.forEach(f => f(t)); E.cola = [];
  };
  im.src = PANOS19[k];
}

const _VS19 = `varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const _FS19 = `uniform sampler2D uMap; uniform vec3 uCam, uArriba, uAbajo, uRad; uniform float uOjo, uSuelo, uOff, uBrillo, uListo; varying vec3 vL;
  float radio(vec3 d){ return mix(uRad.x, uRad.y, pow(abs(cos(atan(-d.x, d.z) + uOff)), uRad.z)); }
  float esfera(vec3 o, vec3 rd, float R){ float b = dot(o, rd), c = dot(o, o) - R * R; return -b + sqrt(max(b * b - c, 0.0)); }
  void main(){
    vec3 rd = normalize(vL - uCam), o = uCam - vec3(0.0, uOjo, 0.0);
    float t = esfera(o, rd, radio(rd));                          // las paredes, a la distancia que toca en cada dirección
    t = esfera(o, rd, radio(o + rd * t)); t = esfera(o, rd, radio(o + rd * t));
    if (rd.y < -1e-4) { float tf = (uSuelo - uCam.y) / rd.y; if (tf > 0.0) t = min(t, tf); }   // el suelo de la foto, plano
    vec3 n = normalize(o + rd * t);
    float th = atan(-n.x, n.z) + uOff;
    float u1 = fract(th / 6.2831853 + 0.5), u2 = fract(th / 6.2831853) - 0.5;      // sin costura donde la vuelta se cierra
    float uu = fwidth(u1) <= fwidth(u2) + 1e-6 ? u1 : u2;
    float phi = asin(clamp(n.y, -1.0, 1.0)), fuera = max(0.0, abs(phi) - 0.7853982);
    vec3 col = texture2D(uMap, vec2(uu, clamp(0.5 + phi / 1.5707963, 0.001, 0.999)), fuera * 9.0).rgb;
    vec3 lejos = phi > 0.0 ? uArriba : uAbajo;
    col = mix(col, lejos, smoothstep(0.0, 0.55, fuera));
    col = mix(lejos, col, uListo);
    gl_FragColor = vec4(col * uBrillo, 1.0);
  }`;
const _c255 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);
function _fondo19(k) {
  const P = PANO19[k];
  const U = { uMap: { value: null }, uCam: { value: new THREE.Vector3() }, uOjo: { value: P.ojo }, uRad: { value: new THREE.Vector3(...P.radio) }, uSuelo: { value: FLOOR_Y },
    uOff: { value: P.heroe + ANG_FONDO }, uArriba: { value: _c255(P.arriba) }, uAbajo: { value: _c255(P.abajo) }, uBrillo: { value: P.brillo }, uListo: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: _VS19, fragmentShader: _FS19, side: THREE.BackSide, depthWrite: false, fog: false });
  mat.extensions = { derivatives: true };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 'pano19_' + k;
  m.onBeforeRender = (r, s, cam) => { U.uCam.value.copy(cam.position); m.worldToLocal(U.uCam.value); };
  _texPano19(k, t => { U.uMap.value = t; U.uListo.value = 1; });
  return m;
}

// ── Lo que hay bajo la mesa ──
function _discoSuelo19(r, tex, { borde = 0.82, color = 0xffffff, rugos = 0.9 } = {}) {   // disco que se funde con el suelo de la foto
  const alfa = canvasTex(256, 256, (x, W, H) => { const g = x.createRadialGradient(W / 2, H / 2, W / 2 * borde, W / 2, H / 2, W / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = g; x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); x.fill(); }, { srgb: false });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshStandardMaterial({ map: tex, alphaMap: alfa, transparent: true, depthWrite: false, color: lin(color), roughness: rugos, metalness: 0 }));
  m.rotation.x = -Math.PI / 2; m.position.y = FLOOR_Y + 0.02; m.receiveShadow = true; m.renderOrder = -5; return m;
}
function _sombras19(r) {   // las sombras de la mesa y las sillas caen sobre el suelo de la foto
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.ShadowMaterial({ opacity: 0.32, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = FLOOR_Y + 0.03; m.receiveShadow = true; m.renderOrder = -4; return m;
}
const SUELO19 = {
  tarima(g) {   // tarima de terraza de bar, redonda, con canto de aluminio
    const top = canvasTex(1024, 1024, _tablas(1024, 1024, '#7a5636', 12, 0.08), { repeat: [2, 2] });
    const R = 12.5, h = 0.32;
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshStandardMaterial({ map: top, roughness: 0.82, color: lin(0xd8c8b4) }));
    tapa.rotation.x = -Math.PI / 2; tapa.position.y = FLOOR_Y + h; tapa.receiveShadow = true; g.add(tapa);
    const canto = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 0.06, h, 72, 1, true), new THREE.MeshStandardMaterial({ color: lin(0x9aa0a6), metalness: 0.75, roughness: 0.38 }));
    canto.position.y = FLOOR_Y + h / 2; canto.receiveShadow = true; g.add(canto);
    const r0 = R / (R + 1.6), anillo = canvasTex(256, 256, (x, W, H) => { const gg = x.createRadialGradient(W / 2, H / 2, W / 2 * r0, W / 2, H / 2, W / 2); gg.addColorStop(0, 'rgba(0,0,0,.3)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(0, 0, W, H); });
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(R + 1.6, 72), new THREE.MeshBasicMaterial({ map: anillo, transparent: true, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = FLOOR_Y + 0.02; sombra.renderOrder = -5; g.add(sombra);
    g.add(_sombras19(30));
  },
  losas(g) {   // losas de granito de la plaza, que se funden con las de la foto
    const tex = canvasTex(1024, 1024, (x, W, H) => {
      x.fillStyle = '#8a8580'; x.fillRect(0, 0, W, H);
      const n = 6, s = W / n;   // hiladas de losas a matacán
      for (let j = 0; j < n * 2; j++) for (let i = -1; i < n; i++) {
        const off = (j % 2) * s * 0.5, l = 128 + (_hr(i * 7.1 + j * 3.3 + 11) - 0.5) * 22;
        x.fillStyle = `rgb(${l + 4 | 0},${l | 0},${l - 6 | 0})`; x.fillRect(i * s + off + 2, j * s / 2 + 2, s - 4, s / 2 - 4);
      }
      noiseSpeckle(x, W, H, 90000, 'rgba(255,250,240,A)', 'rgba(20,18,16,A)', 0.05, 0.16, 1.4);
    }, { repeat: [3, 3] });
    g.add(_discoSuelo19(17, tex, { borde: 0.62, color: 0xffffff, rugos: 0.95 }));
    g.add(_sombras19(32));
  },
  alfombra(g) {   // baldosas de barro como las de la foto y una alfombra
    const bal = canvasTex(1024, 1024, (x, W, H) => {
      const n = 8, s = W / n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const v = 1 + (_hr(i * 5.7 + j * 9.1) - 0.5) * 0.12; x.fillStyle = `rgb(${196 * v | 0},${118 * v | 0},${70 * v | 0})`; x.fillRect(i * s, j * s, s, s);
        x.save(); x.translate(i * s + s / 2, j * s + s / 2); x.rotate(Math.PI / 4); x.fillStyle = 'rgba(232,206,160,.55)'; x.fillRect(-s * 0.12, -s * 0.12, s * 0.24, s * 0.24); x.strokeStyle = 'rgba(120,60,30,.45)'; x.lineWidth = 3; x.strokeRect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.4); x.restore();
        x.strokeStyle = 'rgba(70,40,20,.55)'; x.lineWidth = 4; x.strokeRect(i * s, j * s, s, s);
      }
      noiseSpeckle(x, W, H, 60000, 'rgba(255,230,200,A)', 'rgba(40,20,10,A)', 0.04, 0.12, 1.2);
    }, { repeat: [3, 3] });
    g.add(_discoSuelo19(17, bal, { borde: 0.6, color: 0xf2e2d2, rugos: 0.7 }));
    const alfTex = canvasTex(1024, 1024, (x, W, H) => {
      x.fillStyle = '#6a1a18'; x.fillRect(0, 0, W, H);
      const C = W / 2; [[470, '#d8b064'], [440, '#2a3a5a'], [380, '#c8a050'], [300, '#7a2420'], [200, '#d8b064'], [120, '#2a3a5a']].forEach(([r, c]) => { x.strokeStyle = c; x.lineWidth = 16; x.beginPath(); x.arc(C, C, r, 0, Math.PI * 2); x.stroke(); });
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.fillStyle = i % 2 ? '#d8b064' : '#2a3a5a'; x.save(); x.translate(C + Math.cos(a) * 410, C + Math.sin(a) * 410); x.rotate(a); x.beginPath(); x.moveTo(0, -18); x.lineTo(14, 0); x.lineTo(0, 18); x.lineTo(-14, 0); x.fill(); x.restore(); }
      noiseSpeckle(x, W, H, 120000, 'rgba(255,220,180,A)', 'rgba(20,0,0,A)', 0.04, 0.12, 1);
    });
    const alf = new THREE.Mesh(new THREE.CircleGeometry(11, 64), new THREE.MeshStandardMaterial({ map: alfTex, roughness: 1 }));
    alf.rotation.x = -Math.PI / 2; alf.position.y = FLOOR_Y + 0.06; alf.receiveShadow = true; g.add(alf);
    g.add(_sombras19(26));
  },
};
function _construirPano19(g, k) {
  g.add(_fondo19(k));
  SUELO19[PANO19[k].suelo](g);
}
Object.assign(_CONSTRUYE, { lucky: g => _construirPano19(g, 'lucky'), plaza: g => _construirPano19(g, 'plaza'), rural: g => _construirPano19(g, 'rural') });

// ── Premios: los dos escenarios nuevos (después de la playa) ──
{
  const nuevos = [
    { id: 'esc_lucky', tipo: 'escenario', ref: 'lucky', precio: 700, cond: [C9.cap('n14')] },
    { id: 'esc_plaza', tipo: 'escenario', ref: 'plaza', precio: 800, cond: [C9.cap('n16')] },
  ].map(x => Object.assign(x, { nombre: ESCENARIOS[x.ref].nombre, desc: ESCENARIOS[x.ref].desc }));
  const i = PREMIOS.map(x => x.tipo).lastIndexOf('escenario'); PREMIOS.splice(i + 1, 0, ...nuevos);
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
  PREMIO.esc_rural.desc = ESCENARIOS.rural.desc;
}
