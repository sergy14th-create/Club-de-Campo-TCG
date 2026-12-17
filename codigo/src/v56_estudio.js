// ══════════════ v56 · ESCENARIO NUEVO: EL ESTUDIO DE NAIR LEBLANC ══════════════
// El estudio de tatuajes, hecho con la foto de 360° que mandó Ser, con el mismo sistema que el Bar Lucky y la Plaza
// (v19–v21), pero con la sala medida: cuatro paredes rectas, suelo y techo planos, y la foto pintada en ellos.
// Se desbloquea ganando a Vir en su nivel del modo historia (v58; antes, ganando una partida en la que estuviera Vir).
// PANOS56 y ESC_FOTOS56 los mete la construcción (imágenes en codigo/assets56, preparadas con tools/pano56.py).

Object.assign(PANOS19, PANOS56);
try { Object.assign(ESC_FOTOS, ESC_FOTOS56); } catch (e) { }
try { Object.assign(ESC_CORTO, { estudio: 'Estudio' }); } catch (e) { }
Object.assign(ESCENARIOS, {
  estudio: { nombre: 'Estudio de Nair Leblanc', emoji: '🖋️', desc: 'El estudio de tatuajes: ladrillo visto, el altillo, el suelo de cristal y los dibujos en la pared.',
    luz: { fondo: 0x3a2a20, niebla: [0x5a4434, 0.0012], hemi: [0xffe6c8, 0x5a3626, 0.98], sol: [0xfff2e0, 0.6, [16, 30, 14]], rim: [0xffc890, 0.4], linterna: [0xffdcb0, 1.9], exp: 1.03 },
    son: { grillos: 0, murmullo: 0.35, olas: 0, viento: 0.1, fuego: 0 } },
});
// El local, medido en la foto: una sala recta de cuatro paredes, con suelo y techo planos. De cada pared se sabe hacia
// dónde cae en la foto (grados; 0 = centro de la foto, hacia la derecha en positivo) y a qué distancia está de la cámara,
// que sale de la línea donde esa pared toca el suelo. La altura del techo sale de dónde se junta con las paredes
// (coincide en las dos paredes largas). Todo va a 1,4 veces el tamaño real para que la cámara del juego, que gira
// alrededor de la mesa, quede siempre dentro de la sala.
//   ojo: altura a la que estaba la cámara de la foto · techo: altura del techo sobre la cámara
//   mesa: dónde se pone la mesa de juego respecto a la cámara de la foto [hacia la pared derecha, hacia el fondo]
const SALA56 = { ojo: 13.5, techo: 56.8, paredes: [[-121, 25.2], [59, 32.9], [149, 15.4], [-31, 86.8]], mesa: [3.85, 14.6], fondo: -31 };
PANO19.estudio = { heroe: SALA56.fondo * Math.PI / 180, ojo: SALA56.ojo, brillo: 0.98, arriba: [226, 220, 208], abajo: [96, 44, 30], suelo: 'estudio' };
const _nor56 = g => [Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)];
const _mesa56 = (() => { const r = _nor56(59), f = _nor56(-31); return [SALA56.mesa[0] * r[0] + SALA56.mesa[1] * f[0], SALA56.mesa[0] * r[1] + SALA56.mesa[1] * f[1]]; })();   // en el plano de la foto

// La foto se ve como desde dentro de esa sala: cada rayo de la cámara del juego choca con una pared, el suelo o el techo,
// y se pinta lo que la foto veía en ese punto. Las paredes son rectas y verticales: no hay cúpulas ni cortes.
const _FS56 = `uniform sampler2D uMap; uniform vec3 uCam, uArriba, uAbajo; uniform vec4 uPar[4]; uniform vec2 uMesa; uniform float uOjo, uSuelo, uTecho, uOff, uBrillo, uListo; varying vec3 vL;
  vec2 gira(vec2 v){ float c = cos(uOff), s = sin(uOff); return vec2(-v.x * c + v.y * s, v.y * c + v.x * s); }   // del juego al plano de la foto
  void main(){
    vec3 rw = normalize(vL - uCam);
    vec2 rq = gira(rw.xz), cq = gira(uCam.xz) + uMesa;
    vec3 r = vec3(rq.x, rw.y, rq.y), c = vec3(cq.x, uCam.y - uOjo, cq.y);
    float t = 1.0e5;
    for (int i = 0; i < 4; i++) { float den = dot(uPar[i].xy, r.xz); if (den > 1.0e-5) { float ti = (uPar[i].z - dot(uPar[i].xy, c.xz)) / den; if (ti > 0.0) t = min(t, ti); } }
    if (r.y < -1.0e-5) { float tf = (uSuelo - uOjo - c.y) / r.y; if (tf > 0.0) t = min(t, tf); }
    if (r.y > 1.0e-5) { float tc = (uTecho - c.y) / r.y; if (tc > 0.0) t = min(t, tc); }
    vec3 n = normalize(c + r * t);
    float th = atan(n.x, n.z);
    float u1 = fract(th / 6.2831853 + 0.5), u2 = fract(th / 6.2831853) - 0.5;
    float uu = fwidth(u1) <= fwidth(u2) + 1.0e-6 ? u1 : u2;
    float phi = asin(clamp(n.y, -1.0, 1.0));
    vec3 col = texture2D(uMap, vec2(uu, clamp(0.5 + phi / 3.1415927, 0.0005, 0.9995))).rgb;
    col = mix(phi > 0.0 ? uArriba : uAbajo, col, uListo);
    gl_FragColor = vec4(col * uBrillo, 1.0);
  }`;
function _fondo56() {
  const P = PANO19.estudio;
  const U = { uMap: { value: null }, uCam: { value: new THREE.Vector3() }, uOjo: { value: SALA56.ojo }, uSuelo: { value: FLOOR_Y }, uTecho: { value: SALA56.techo }, uOff: { value: P.heroe + ANG_FONDO },
    uPar: { value: SALA56.paredes.map(([g, d]) => { const n = _nor56(g); return new THREE.Vector4(n[0], n[1], d, 0); }) }, uMesa: { value: new THREE.Vector2(_mesa56[0], _mesa56[1]) },
    uArriba: { value: _c255(P.arriba) }, uAbajo: { value: _c255(P.abajo) }, uBrillo: { value: P.brillo }, uListo: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: _VS19, fragmentShader: _FS56, side: THREE.BackSide, depthWrite: false, fog: false });
  mat.extensions = { derivatives: true };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 'pano21_estudio';
  m.onBeforeRender = (r, s, cam) => { U.uCam.value.copy(cam.position); m.worldToLocal(U.uCam.value); };
  _texPano19('estudio', t => { U.uMap.value = t; U.uListo.value = 1; });
  return m;
}
// de un punto del plano de la foto (respecto a su cámara) al sitio del escenario
function _aSitio56(qx, qz) { const x = qx - _mesa56[0], z = qz - _mesa56[1], o = PANO19.estudio.heroe + ANG_FONDO, c = Math.cos(o), s = Math.sin(o); return [-(x * c - z * s), z * c + x * s]; }

SUELO19.estudio = g => {   // tarima rojiza donde estaba apoyada la cámara (la foto ahí no ve el suelo) y, bajo la mesa, una alfombra como las suyas
  const tar = canvasTex(1024, 1024, _tablas(1024, 1024, '#6a2a1c', 14, 0.07), { repeat: [3, 3] });
  const d = _discoSuelo19(19, tar, { borde: 0.7, color: 0xf0d8c8, rugos: 0.55 }), p = _aSitio56(0, 0); d.position.x = p[0]; d.position.z = p[1]; g.add(d);
  const alfTex = canvasTex(1024, 1024, (x, W, H) => {
    const C = W / 2; x.fillStyle = '#b9b0a2'; x.fillRect(0, 0, W, H);
    [[500, '#4a4640', 22], [470, '#d6cdbd', 10], [440, '#6b6258', 26], [404, '#cfc6b6', 8]].forEach(([r, c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(C, C, r, 0, Math.PI * 2); x.stroke(); });
    for (let k = 0; k < 4; k++) {   // cenefas de rombos, cada vez más pequeñas
      const r = 350 - k * 78, n = 20 - k * 4, t = 26 - k * 3;
      for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * Math.PI * 2; x.save(); x.translate(C + Math.cos(a) * r, C + Math.sin(a) * r); x.rotate(a);
        x.fillStyle = i % 2 ? '#5a5248' : '#7e7468'; x.beginPath(); x.moveTo(0, -t); x.lineTo(t * 0.8, 0); x.lineTo(0, t); x.lineTo(-t * 0.8, 0); x.closePath(); x.fill();
        x.fillStyle = '#d8d0c2'; x.beginPath(); x.moveTo(0, -t * 0.4); x.lineTo(t * 0.32, 0); x.lineTo(0, t * 0.4); x.lineTo(-t * 0.32, 0); x.closePath(); x.fill(); x.restore(); }
      x.strokeStyle = 'rgba(70,64,56,.55)'; x.lineWidth = 4; x.beginPath(); x.arc(C, C, r - 40, 0, Math.PI * 2); x.stroke();
    }
    x.fillStyle = '#6b6258'; x.beginPath(); x.arc(C, C, 70, 0, Math.PI * 2); x.fill(); x.fillStyle = '#cfc6b6'; x.beginPath(); x.arc(C, C, 46, 0, Math.PI * 2); x.fill();
    noiseSpeckle(x, W, H, 140000, 'rgba(255,250,240,A)', 'rgba(30,24,20,A)', 0.05, 0.14, 1);
  });
  const alf = new THREE.Mesh(new THREE.CircleGeometry(10.6, 64), new THREE.MeshStandardMaterial({ map: alfTex, roughness: 1, color: lin(0xc4bcb0) }));
  alf.rotation.x = -Math.PI / 2; alf.position.y = FLOOR_Y + 0.06; alf.receiveShadow = true; g.add(alf);
  g.add(_sombras19(30));
};
Object.assign(_CONSTRUYE, { estudio: g => { g.add(_fondo56()); SUELO19.estudio(g); } });

// ── Cómo se consigue: ganar contra la máquina una partida en la que esté Vir ──
const _vir56 = () => (COL.stats && COL.stats.ganadasVir) || 0;
// (v58) Ahora es el escenario de Vir en el modo historia: se gana venciéndola en su nivel (el 4). Quien ya lo tuviera
// por la regla anterior (ganar una partida en la que estuviera Vir) lo conserva.
C9.vir = () => ['Gana a Virginia en el modo historia (nivel 4)', () => HISTORIA.hecho('n4') || _vir56() >= 1];
{
  const x = { id: 'esc_estudio', tipo: 'escenario', ref: 'estudio', cond: [C9.vir()], nombre: ESCENARIOS.estudio.nombre, desc: ESCENARIOS.estudio.desc };
  const i = PREMIOS.map(p => p.tipo).lastIndexOf('escenario'); PREMIOS.splice(i + 1, 0, x); PREMIO[x.id] = x;
}
endGame = (o => function () {
  try {
    if (modoIA() && !G._premiosIA && !G._vir56) {
      G._vir56 = true;
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal), win = sc.find(s => !s.corrupta) || sc[0];
      if (win.i === G.humano && (G.personajesAsign || []).some(p => p && p.name === 'Virginia')) COL.stats.ganadasVir = _vir56() + 1;
    }
  } catch (e) { console.warn('v56', e); }
  return o.apply(this, arguments);
})(endGame);
window.endGame = endGame;
