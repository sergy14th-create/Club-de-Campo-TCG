// ══════════════ v8 · ESCENARIOS ══════════════
// La mesa se puede montar en distintos sitios: la terraza del Club (la de siempre), dentro de un bar, en la montaña,
// en una casa rural, en una cervecería alemana o en la playa. Cada escenario se construye la primera vez que se usa
// y se guarda; cambiar de uno a otro solo enciende y apaga grupos y ajusta las luces que ya existían (no se crean
// luces nuevas, así no se recompilan los materiales).

const ESC8 = { actual: 'terraza', grupos: {}, base: null, fuegos: [] };
const ANG_FONDO = Math.PI * 0.75;   // lo que ve el jugador 1 detrás de la mesa
const _pol = (a, r, y = FLOOR_Y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
const _m = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.8, metalness: 0 }, o));

const ESCENARIOS = {
  terraza: { nombre: 'La terraza del Club', emoji: '🌙', desc: 'Noche de verano junto a la balaustrada, con farolas y guirnaldas.' },
  bar: { nombre: 'Dentro del bar', emoji: '🍺', desc: 'Barra de madera, grifos de cerveza, botellas al fondo y el rótulo de neón.',
    luz: { fondo: 0x0d0805, niebla: [0x1a0f08, 0.007], hemi: [0xffc896, 0x2a1a0e, 0.7], sol: [0xffd8a8, 0.32, [12, 30, 8]], rim: [0xff9a50, 0.4], linterna: [0xffd2a0, 2.5], exp: 1.08 },
    son: { grillos: 0, murmullo: 1.8, olas: 0, viento: 0, fuego: 0 } },
  montana: { nombre: 'En la montaña', emoji: '⛰️', desc: 'Atardecer en la sierra: pinos, rocas, una hoguera y las cumbres nevadas.',
    luz: { fondo: 0x2a3250, niebla: [0x8a7f90, 0.0042], hemi: [0x9ab0dc, 0x3a3020, 0.95], sol: [0xffc48a, 1.15, [Math.sin(ANG_FONDO - 0.4) * 60, 22, Math.cos(ANG_FONDO - 0.4) * 60]], rim: [0xff8a40, 0.45], linterna: [0xffd2a0, 1.6], exp: 1.0 },
    son: { grillos: 0.6, murmullo: 0.15, olas: 0, viento: 1, fuego: 0.6 } },
  rural: { nombre: 'Casa rural', emoji: '🏡', desc: 'Paredes de piedra, vigas de madera y la chimenea encendida.',
    luz: { fondo: 0x0a0705, niebla: [0x140c07, 0.008], hemi: [0xd8a070, 0x1e140c, 0.62], sol: [0xffb070, 0.3, [20, 18, -20]], rim: [0xff7a30, 0.6], linterna: [0xffd2a0, 2.3], exp: 1.06 },
    son: { grillos: 0.35, murmullo: 0.15, olas: 0, viento: 0.25, fuego: 1 } },
  cerveceria: { nombre: 'Cervecería alemana', emoji: '🥨', desc: 'Bóveda de ladrillo, mesas largas, barriles y banderines azules y blancos.',
    luz: { fondo: 0x120a05, niebla: [0x1e120a, 0.006], hemi: [0xffd0a0, 0x2a1a0e, 0.8], sol: [0xffe0b0, 0.35, [0, 34, 0]], rim: [0xffa050, 0.35], linterna: [0xffd2a0, 2.3], exp: 1.1 },
    son: { grillos: 0, murmullo: 2.4, olas: 0, viento: 0, fuego: 0 } },
  playa: { nombre: 'En la playa', emoji: '🏖️', desc: 'Puesta de sol junto al mar, palmeras y el chiringuito con sus bombillas.',
    luz: { fondo: 0x3a2a4a, niebla: [0xd09a80, 0.0032], hemi: [0xa8c0e8, 0x8a6a40, 1.0], sol: [0xffb070, 1.25, [Math.sin(ANG_FONDO + 0.25) * 60, 14, Math.cos(ANG_FONDO + 0.25) * 60]], rim: [0xff9050, 0.5], linterna: [0xffd2a0, 1.4], exp: 1.02 },
    son: { grillos: 0, murmullo: 0.35, olas: 1, viento: 0.35, fuego: 0 } },
};

// ── Piezas comunes ──
function _cielo(top, mid, hor, sunDir, sunCol, estrellas = 0) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: U_TIME, uTop: { value: lin(top) }, uMid: { value: lin(mid) }, uHor: { value: lin(hor) }, uSun: { value: new THREE.Vector3(...sunDir).normalize() }, uSunC: { value: lin(sunCol) }, uStars: { value: estrellas } },
    vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uTop,uMid,uHor,uSun,uSunC; uniform float uStars; varying vec3 vDir;
      float h31(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 d=normalize(vDir); float h=d.y;
        vec3 c=mix(uHor,uMid,smoothstep(0.0,0.25,h)); c=mix(c,uTop,smoothstep(0.2,0.85,h));
        float s=max(dot(d,uSun),0.0); c+=uSunC*(pow(s,600.0)*3.0+pow(s,24.0)*0.35+pow(s,4.0)*0.12);
        c=mix(uHor*0.85,c,smoothstep(-0.05,0.05,h));
        if(uStars>0.0){ vec3 sp=d*260.0; float r=h31(floor(sp)); if(r>0.985){ float tw=0.5+0.5*sin(uTime*(0.8+r*3.0)+r*91.0); c+=vec3(1.0,0.95,0.86)*smoothstep(0.25,0.0,length(fract(sp)-0.5))*tw*smoothstep(0.15,0.6,h)*uStars; } }
        gl_FragColor=vec4(c,1.0); }`
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1900, 40, 20), mat); m.renderOrder = -10; return m;
}
function _panorama(draw, r, h, y, W = 4096, H = 512, color = 0xffffff) {
  const t = canvasTex(W, H, (x, w, hh) => { x.clearRect(0, 0, w, hh); draw(x, w, hh); });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, color }));
  m.position.y = y; m.renderOrder = -9; return m;
}
function _glows(lista) {   // [[x,y,z,r,g,b,tam], ...] con el sombreador de bombillas de la terraza
  const P = [], C = [], S = [], F = [];
  lista.forEach((g, i) => { P.push(g[0], g[1], g[2]); C.push(g[3], g[4], g[5]); S.push(g[6]); F.push(i * 1.37); });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(S, 1)); geo.setAttribute('aPh', new THREE.Float32BufferAttribute(F, 1));
  const p = new THREE.Points(geo, ENV.glowMat); p.frustumCulled = false; return p;
}
function _instancias(geo, mat, posiciones, { sombra = false } = {}) {   // posiciones: [[x,y,z,rotY,escala], ...]
  const im = new THREE.InstancedMesh(geo, mat, posiciones.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  posiciones.forEach((p, i) => { M4.compose(new THREE.Vector3(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, p[3] || 0, 0)), new THREE.Vector3(p[4] || 1, p[5] || p[4] || 1, p[4] || 1)); im.setMatrixAt(i, M4); });
  im.receiveShadow = true; im.castShadow = sombra; return im;
}
function _sala(g, { r, h, lados, pared, techo, suelo, repPared = 1 }) {
  const wt = pared; wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(-repPared, 1);   // negativo: vista desde dentro, los carteles se leen al derecho
  const paredes = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, lados, 1, true), new THREE.MeshStandardMaterial({ map: wt, side: THREE.BackSide, roughness: 0.88 }));
  paredes.position.y = FLOOR_Y + h / 2; paredes.rotation.y = Math.PI / lados; g.add(paredes);
  const t = new THREE.Mesh(new THREE.CircleGeometry(r, lados), new THREE.MeshStandardMaterial({ map: techo, roughness: 0.9 }));
  t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI / lados; t.position.y = FLOOR_Y + h; g.add(t);
  const s = new THREE.Mesh(new THREE.CircleGeometry(r, lados), new THREE.MeshStandardMaterial({ map: suelo, roughness: 0.82 }));
  s.rotation.x = -Math.PI / 2; s.position.y = FLOOR_Y; s.receiveShadow = true; g.add(s);
}
function _llama(ancho, alto) {   // llama animada (hoguera, chimenea): plano con ruido en el sombreador, aditivo
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: U_TIME },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv;
      float n2(vec2 p){ return sin(p.x*3.1+uTime*2.3)*sin(p.y*2.7-uTime*4.1)*0.5+0.5; }
      void main(){ vec2 p=vUv; float t=uTime;
        float w=n2(vec2(p.x*6.0, p.y*4.0-t*1.5))*0.6+n2(vec2(p.x*13.0+3.0, p.y*9.0-t*3.0))*0.4;
        float x=abs(p.x-0.5+(w-0.5)*0.22*p.y)*2.0;
        float forma=smoothstep(1.0,0.0,x/(1.0-p.y*0.85+0.05))*smoothstep(1.0,0.35,p.y+w*0.25);
        vec3 c=mix(vec3(1.0,0.25,0.04),vec3(1.0,0.75,0.25),smoothstep(0.2,0.9,forma)); c=mix(c,vec3(1.0,0.97,0.8),smoothstep(0.85,1.0,forma));
        gl_FragColor=vec4(c*forma*1.6,forma); }`
  });
  const g = new THREE.Group();
  [0, Math.PI / 2].forEach(a => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat); m.position.y = alto / 2; m.rotation.y = a; g.add(m); });
  return g;
}
function _tablas(W, H, base, n, vetas = 0.06) {   // suelo o pared de tablones
  return (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); const s = h / n;
    for (let i = 0; i < n; i++) {
      const v = 0.8 + _hr(i * 11) * 0.35; x.fillStyle = `rgba(${(60 * v) | 0},${(36 * v) | 0},${(20 * v) | 0},0.35)`; x.fillRect(0, i * s, w, s);
      for (let k = 0; k < 30; k++) { x.strokeStyle = `rgba(20,10,4,${vetas * Math.random()})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const yy = i * s + Math.random() * s; x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 6, w * 0.6, yy - 6, w, yy + 2); x.stroke(); }
      x.fillStyle = 'rgba(10,5,2,0.6)'; x.fillRect(0, i * s, w, 2);
      const j = (_hr(i * 7) * w) | 0; x.fillRect(j, i * s, 2, s);
    }
    noiseSpeckle(x, w, h, 6000, 'rgba(255,230,200,A)', 'rgba(10,5,2,A)', 0.02, 0.08);
  };
}

// ── DENTRO DEL BAR ──
function _construirBar(g) {
  const paredTex = canvasTex(2048, 512, (x, W, H) => {
    x.fillStyle = '#b88a52'; x.fillRect(0, 0, W, H);
    noiseSpeckle(x, W, H, 30000, 'rgba(255,230,190,A)', 'rgba(60,35,15,A)', 0.03, 0.09, 2);
    // zócalo de madera
    const zh = H * 0.42; x.fillStyle = '#3a2214'; x.fillRect(0, H - zh, W, zh);
    for (let i = 0; i < W; i += 46) { x.fillStyle = `rgba(0,0,0,${0.2 + _hr(i) * 0.2})`; x.fillRect(i, H - zh, 3, zh); x.fillStyle = 'rgba(255,200,140,0.05)'; x.fillRect(i + 3, H - zh, 10, zh); }
    x.fillStyle = '#24140a'; x.fillRect(0, H - zh - 10, W, 12);
    // cuadros, fotos y carteles inventados
    const marco = (px, py, w, h, dibujo) => { x.fillStyle = '#20120a'; x.fillRect(px - 8, py - 8, w + 16, h + 16); x.fillStyle = '#d8c8a0'; x.fillRect(px, py, w, h); dibujo(px, py, w, h); };
    marco(120, 70, 150, 110, (px, py, w, h) => { x.fillStyle = '#7a1d17'; x.fillRect(px + 10, py + 10, w - 20, h - 20); x.fillStyle = '#f0e0b0'; x.font = 'bold 22px serif'; x.textAlign = 'center'; x.fillText('CERVEZAS', px + w / 2, py + 48); x.fillText('LA CHARRA', px + w / 2, py + 76); });
    marco(420, 60, 120, 150, (px, py, w, h) => { const gg = x.createLinearGradient(px, py, px, py + h); gg.addColorStop(0, '#5a7890'); gg.addColorStop(1, '#2a3a2a'); x.fillStyle = gg; x.fillRect(px + 6, py + 6, w - 12, h - 12); x.fillStyle = '#111'; for (let k = 0; k < 6; k++) x.fillRect(px + 16 + k * 16, py + 70 + _hr(k) * 20, 9, 40); });
    marco(700, 80, 180, 100, (px, py, w, h) => { x.fillStyle = '#e8c860'; x.fillRect(px, py, w, h); x.fillStyle = '#1a3a7a'; x.font = 'bold 20px serif'; x.textAlign = 'center'; x.fillText('VERMUT', px + w / 2, py + 40); x.fillText('DOÑA NÁJERA', px + w / 2, py + 70); });
    // bufanda de fútbol
    x.fillStyle = '#1f7a3a'; x.fillRect(1000, 60, 320, 34); for (let k = 0; k < 10; k++) { x.fillStyle = k % 2 ? '#fff' : '#1f7a3a'; x.fillRect(1000 + k * 32, 60, 32, 34); }
    x.fillStyle = '#fff'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center';
    marco(1420, 70, 200, 130, (px, py, w, h) => { x.fillStyle = '#2a2018'; x.fillRect(px, py, w, h); x.fillStyle = '#f0e0b0'; x.font = 'italic 20px serif'; x.fillText('Menú del día', px + w / 2, py + 34); x.font = '15px serif'; ['Callos 6 €', 'Oreja 5 €', 'Bravas 4 €', 'Caña 1,50 €'].forEach((t, k) => x.fillText(t, px + w / 2, py + 62 + k * 18)); });
    marco(1760, 90, 140, 100, (px, py, w, h) => { x.fillStyle = '#c8a060'; x.fillRect(px, py, w, h); x.fillStyle = '#3a2214'; x.beginPath(); x.arc(px + w / 2, py + h / 2, 32, 0, Math.PI * 2); x.fill(); });
  });
  const techoTex = canvasTex(1024, 1024, _tablas(1024, 1024, '#2a180c', 16), { repeat: [2, 2] });
  const sueloTex = canvasTex(1024, 1024, (x, W, H) => {
    const n = 8, s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#1c1a18' : '#d6cdb8'; x.fillRect(i * s, j * s, s, s); }
    noiseSpeckle(x, W, H, 40000, 'rgba(255,240,220,A)', 'rgba(20,14,10,A)', 0.02, 0.12, 2);
  }, { repeat: [7, 7] });
  _sala(g, { r: 30, h: 26, lados: 10, pared: paredTex, techo: techoTex, suelo: sueloTex, repPared: 5 });
  // barra
  const A = ANG_FONDO, R = 21, cx = Math.sin(A) * R, cz = Math.cos(A) * R;
  const madera = _m(0x5a3218, { roughness: 0.55 }), encimera = _m(0x2a1408, { roughness: 0.3, metalness: 0.1 }), laton = _m(0xd8a84a, { roughness: 0.25, metalness: 0.9 });
  const barra = new THREE.Group(); barra.position.set(cx, FLOOR_Y, cz); barra.rotation.y = A;
  const frente = new THREE.Mesh(new THREE.BoxGeometry(30, 10.5, 4.5), madera); frente.position.y = 5.25; barra.add(frente);
  const top = new THREE.Mesh(new THREE.BoxGeometry(31.5, 0.8, 6), encimera); top.position.y = 10.9; barra.add(top);
  const reposapies = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 30, 8), laton); reposapies.rotation.z = Math.PI / 2; reposapies.position.set(0, 1.6, -2.9); barra.add(reposapies);
  for (let k = -1; k <= 1; k++) {   // grifos de cerveza
    const grifo = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.2, 10), laton); grifo.position.set(k * 3.2, 12.9, 0.6); barra.add(grifo);
    const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 2.4, 8), _m([0x7a1d17, 0x1a3a7a, 0x1f7a3a][k + 1], { roughness: 0.4 })); mango.position.set(k * 3.2, 15.4, 0.6); barra.add(mango);
  }
  // cañas sobre la barra
  const vaso = new THREE.MeshStandardMaterial({ color: lin(0xe8a838), roughness: 0.15, metalness: 0, transparent: true, opacity: 0.85 });
  [[-10, 1], [-7.5, 0.6], [8, 1.2], [11, 0.4]].forEach(([px, pz]) => { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 2.6, 12), vaso); v.position.set(px, 12.6, pz); barra.add(v);
    const espuma = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.5, 12), _m(0xfff6e8)); espuma.position.set(px, 14.1, pz); barra.add(espuma); });
  g.add(barra);
  // estantería de botellas detrás de la barra
  const botTex = canvasTex(1024, 512, (x, W, H) => {
    x.fillStyle = '#1a0f08'; x.fillRect(0, 0, W, H);
    const esp = x.createLinearGradient(0, 0, 0, H); esp.addColorStop(0, 'rgba(255,190,110,0.18)'); esp.addColorStop(1, 'rgba(255,190,110,0.05)'); x.fillStyle = esp; x.fillRect(0, 0, W, H);
    [0.3, 0.62, 0.94].forEach(fy => {
      const y = H * fy; x.fillStyle = '#3a2214'; x.fillRect(0, y, W, 14);
      for (let i = 0; i < 26; i++) {
        const bx = 14 + i * 39 + _hr(i * fy * 9) * 8, bh = 70 + _hr(i * 3 + fy * 50) * 50, cols = ['#2a6a2a', '#7a3010', '#c8a040', '#2a2a6a', '#e8e0c8', '#5a1020', '#3a7a6a'];
        x.fillStyle = cols[(i + (fy * 10 | 0)) % cols.length]; x.fillRect(bx, y - bh, 24, bh); x.fillRect(bx + 8, y - bh - 26, 8, 28);
        x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(bx + 4, y - bh + 6, 4, bh - 12);
        x.fillStyle = 'rgba(240,230,200,0.75)'; x.fillRect(bx + 3, y - bh * 0.6, 18, 18);
      }
    });
  });
  const estante = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), new THREE.MeshBasicMaterial({ map: botTex, color: lin(0xb0a090), toneMapped: true }));
  estante.position.copy(_pol(A, 28.6, FLOOR_Y + 15)); estante.lookAt(0, FLOOR_Y + 15, 0); g.add(estante);
  // taburetes
  const taburete = mergeGeos([xf(new THREE.CylinderGeometry(1.4, 1.4, 0.6, 14), { y: 8.2 }), xf(new THREE.CylinderGeometry(0.3, 0.45, 8, 8), { y: 4 }), xf(new THREE.TorusGeometry(1.0, 0.12, 6, 14), { y: 2.6, rx: Math.PI / 2 }), xf(new THREE.CylinderGeometry(1.3, 1.5, 0.3, 14), { y: 0.15 })]);
  g.add(_instancias(taburete, _m(0x7a1d17, { roughness: 0.5 }), [-1.5, -0.75, 0, 0.75, 1.5].map(k => { const p = _pol(A + k * 0.17, 16.5); return [p.x, FLOOR_Y, p.z, 0, 1]; })));
  // lámparas colgantes y rótulo de neón
  const pantalla = mergeGeos([xf(new THREE.ConeGeometry(2.2, 1.8, 16, 1, true), { y: 0 }), xf(new THREE.CylinderGeometry(0.06, 0.06, 7, 4), { y: 4.4 })]);
  const lamparas = [[A - 0.25, 18], [A + 0.25, 18], [A + Math.PI / 2, 22], [A - Math.PI / 2, 22], [A + Math.PI, 20]].map(([a, r]) => { const p = _pol(a, r, FLOOR_Y + 21); return [p.x, p.y, p.z, 0, 1]; });
  g.add(_instancias(pantalla, _m(0x1f4a2a, { roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide }), lamparas));
  const neonTex = canvasTex(512, 160, (x, W, H) => { x.clearRect(0, 0, W, H); x.font = 'bold 110px "CdC Fat", sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff3a9a'; x.shadowBlur = 30; x.fillStyle = '#ffd0ea'; x.fillText('BAR', W / 2, 118); x.shadowBlur = 12; x.fillText('BAR', W / 2, 118); }, { srgb: true });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.1), new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  neon.position.copy(_pol(A + Math.PI / 2.6, 29.4, FLOOR_Y + 20)); neon.lookAt(0, FLOOR_Y + 20, 0); g.add(neon);
  const gl = lamparas.map(l => [l[0], l[1] - 1.2, l[2], 1.0, 0.72, 0.38, 4.5]);
  const np = _pol(A + Math.PI / 2.6, 28.8, FLOOR_Y + 20); gl.push([np.x, np.y, np.z, 1.0, 0.25, 0.6, 9]);
  [-12, -6, 0, 6, 12].forEach(k => { const p = _pol(A + k / 28, 27.5, FLOOR_Y + 8.5); gl.push([p.x, p.y, p.z, 1.0, 0.65, 0.3, 2.6]); });
  g.add(_glows(gl));
}

// ── CERVECERÍA ALEMANA ──
function _construirCerveceria(g) {
  const paredTex = canvasTex(2048, 512, (x, W, H) => {
    x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, W, H); noiseSpeckle(x, W, H, 26000, 'rgba(255,250,235,A)', 'rgba(80,60,40,A)', 0.03, 0.08, 2);
    const zh = H * 0.45; x.fillStyle = '#4a2a14'; x.fillRect(0, H - zh, W, zh);
    for (let i = 0; i < W; i += 128) { x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 3; x.strokeRect(i + 10, H - zh + 14, 108, zh - 28); }
    // banderines bávaros en guirnalda
    for (let row = 0; row < 2; row++) { const y0 = 40 + row * 60;
      for (let i = 0; i < W / 40; i++) { x.fillStyle = (i + row) % 2 ? '#1f5fae' : '#ffffff'; const px = i * 40, py = y0 + Math.sin(i / (W / 40) * Math.PI * 8) * 10;
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + 36, py); x.lineTo(px + 18, py + 34); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.stroke(); } }
    // escudos con rombos azules y blancos, cuernas y cartel
    const rombos = (px, py, w, h) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#1f5fae' : '#f4f4f4'; x.save(); x.translate(px + i * w / 6, py + j * h / 8); x.rotate(0.5); x.fillRect(0, 0, w / 6 + 2, h / 8 + 2); x.restore(); } };
    [[260, 170], [1100, 170], [1800, 170]].forEach(([px, py]) => { x.save(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 110, py); x.lineTo(px + 110, py + 80); x.quadraticCurveTo(px + 55, py + 140, px, py + 80); x.closePath(); x.clip(); rombos(px - 20, py - 20, 150, 180); x.restore(); });
    x.fillStyle = '#3a2214'; x.font = 'bold 54px "CdC Fat", serif'; x.textAlign = 'center'; x.fillText('¡PROST!', 700, 235);
    x.strokeStyle = '#d8c090'; x.lineWidth = 9; [[1500, 180]].forEach(([px, py]) => { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(px, py + 60); x.quadraticCurveTo(px + s * 30, py, px + s * 70, py - 30); x.stroke(); x.beginPath(); x.moveTo(px + s * 35, py + 10); x.lineTo(px + s * 60, py + 5); x.stroke(); } });
  });
  const techoTex = canvasTex(1024, 1024, (x, W, H) => { x.fillStyle = '#6a3018'; x.fillRect(0, 0, W, H); for (let j = 0; j < 32; j++) for (let i = 0; i < 16; i++) { const v = 0.75 + _hr(i * 13 + j * 7) * 0.45; x.fillStyle = `rgb(${(150 * v) | 0},${(70 * v) | 0},${(40 * v) | 0})`; x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26); } noiseSpeckle(x, W, H, 20000, 'rgba(255,220,180,A)', 'rgba(20,8,4,A)', 0.03, 0.1); }, { repeat: [2, 2] });
  const sueloTex = canvasTex(1024, 1024, _tablas(1024, 1024, '#5a3a20', 12), { repeat: [4, 4] });
  _sala(g, { r: 40, h: 34, lados: 12, pared: paredTex, techo: techoTex, suelo: sueloTex, repPared: 4 });
  const madera = _m(0x6a4020, { roughness: 0.65 }), oscura = _m(0x3a2010, { roughness: 0.7 });
  // mesas largas con bancos
  const mesa = mergeGeos([xf(new THREE.BoxGeometry(22, 0.9, 5), { y: 7.4 }), xf(new THREE.BoxGeometry(0.8, 7, 4), { x: -9, y: 3.5 }), xf(new THREE.BoxGeometry(0.8, 7, 4), { x: 9, y: 3.5 }),
    xf(new THREE.BoxGeometry(22, 0.6, 1.8), { y: 4.4, z: 4.2 }), xf(new THREE.BoxGeometry(22, 0.6, 1.8), { y: 4.4, z: -4.2 }), xf(new THREE.BoxGeometry(0.5, 4.2, 1.4), { x: -9, y: 2.1, z: 4.2 }), xf(new THREE.BoxGeometry(0.5, 4.2, 1.4), { x: 9, y: 2.1, z: 4.2 }),
    xf(new THREE.BoxGeometry(0.5, 4.2, 1.4), { x: -9, y: 2.1, z: -4.2 }), xf(new THREE.BoxGeometry(0.5, 4.2, 1.4), { x: 9, y: 2.1, z: -4.2 })]);
  const mesas = [ANG_FONDO - 0.55, ANG_FONDO + 0.55, ANG_FONDO + Math.PI / 2 + 0.4, ANG_FONDO - Math.PI / 2 - 0.4, ANG_FONDO + Math.PI].map(a => { const p = _pol(a, 26); return [p.x, FLOOR_Y, p.z, a, 1]; });
  g.add(_instancias(mesa, madera, mesas));
  // jarras de cerveza (vidrio ámbar + espuma) encima de las mesas
  const jarras = [], espumas = [];
  mesas.forEach(([mx, , mz, a], k) => { for (let i = -3; i <= 3; i += 2) { const ox = Math.cos(a) * i * 2.6, oz = -Math.sin(a) * i * 2.6, s = 0.9 + _hr(k * 9 + i) * 0.2; jarras.push([mx + ox, FLOOR_Y + 7.85, mz + oz, 0, s]); espumas.push([mx + ox, FLOOR_Y + 7.85 + 2.9 * s, mz + oz, 0, s]); } });
  g.add(_instancias(new THREE.CylinderGeometry(0.85, 0.8, 2.8, 12).translate(0, 1.4, 0), new THREE.MeshStandardMaterial({ color: lin(0xd8902a), roughness: 0.15, transparent: true, opacity: 0.88 }), jarras));
  g.add(_instancias(new THREE.CylinderGeometry(0.88, 0.85, 0.6, 12), _m(0xfff8ec, { roughness: 0.9 }), espumas));
  // barriles en su soporte
  const barrilTex = canvasTex(512, 256, (x, W, H) => { x.fillStyle = '#6a3a18'; x.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 32) { x.fillStyle = `rgba(0,0,0,${0.15 + _hr(i) * 0.2})`; x.fillRect(i, 0, 3, H); } [0.16, 0.84].forEach(f => { x.fillStyle = '#2a2a2a'; x.fillRect(0, H * f - 9, W, 18); x.fillStyle = 'rgba(255,255,255,0.15)'; x.fillRect(0, H * f - 9, W, 3); }); });
  const barril = new THREE.CylinderGeometry(3.1, 3.1, 7, 18); barril.rotateZ(Math.PI / 2);
  const bp = []; for (let i = -2; i <= 2; i++) { const p = _pol(ANG_FONDO + Math.PI * 0.62 + i * 0.13, 36, FLOOR_Y + 3.2); bp.push([p.x, p.y, p.z, ANG_FONDO + Math.PI * 0.62 + i * 0.13 + Math.PI / 2, 1]); if (Math.abs(i) < 2) { const q = _pol(ANG_FONDO + Math.PI * 0.62 + (i + 0.5) * 0.13, 36, FLOOR_Y + 9.2); bp.push([q.x, q.y, q.z, ANG_FONDO + Math.PI * 0.62 + (i + 0.5) * 0.13 + Math.PI / 2, 1]); } }
  g.add(_instancias(barril, new THREE.MeshStandardMaterial({ map: barrilTex, roughness: 0.6 }), bp));
  // vigas y lámparas de rueda de carro
  for (let i = -1; i <= 1; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(80, 1.6, 1.8), oscura); v.position.set(0, FLOOR_Y + 31.5, i * 18); v.rotation.y = ANG_FONDO; g.add(v); }
  const rueda = mergeGeos([xf(new THREE.TorusGeometry(4.5, 0.35, 6, 24), { rx: Math.PI / 2 }), xf(new THREE.BoxGeometry(9, 0.3, 0.4)), xf(new THREE.BoxGeometry(0.4, 0.3, 9)), xf(new THREE.CylinderGeometry(0.08, 0.08, 9, 4), { y: 4.5 })]);
  const ruedas = [[0, 0], [ANG_FONDO, 22], [ANG_FONDO + Math.PI * 0.66, 22], [ANG_FONDO - Math.PI * 0.66, 22]].map(([a, r]) => { const p = _pol(a, r, FLOOR_Y + 24); return [p.x, p.y, p.z, 0, 1]; });
  g.add(_instancias(rueda, oscura, ruedas));
  const gl = []; ruedas.forEach(([px, py, pz]) => { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; gl.push([px + Math.sin(a) * 4.5, py + 0.6, pz + Math.cos(a) * 4.5, 1.0, 0.7, 0.35, 2.4]); } });
  g.add(_glows(gl));
}

// ── CASA RURAL ──
function _construirRural(g) {
  const piedra = (x, W, H, cols) => {
    x.fillStyle = '#5a4c3e'; x.fillRect(0, 0, W, H);
    let y = 0; while (y < H) { const fh = 30 + Math.random() * 26; let px = -Math.random() * 40; while (px < W) { const w = 40 + Math.random() * 70, v = 0.75 + Math.random() * 0.45;
      const c = cols[(Math.random() * cols.length) | 0]; x.fillStyle = `rgb(${(c[0] * v) | 0},${(c[1] * v) | 0},${(c[2] * v) | 0})`;
      x.beginPath(); x.ellipse(px + w / 2, y + fh / 2, w / 2 - 3, fh / 2 - 3, (Math.random() - 0.5) * 0.15, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(255,240,220,0.08)'; x.beginPath(); x.ellipse(px + w / 2 - 4, y + fh / 2 - 4, w / 3, fh / 4, 0, 0, Math.PI * 2); x.fill(); px += w; } y += fh; }
    noiseSpeckle(x, W, H, 24000, 'rgba(255,240,220,A)', 'rgba(10,6,4,A)', 0.03, 0.1);
  };
  const paredTex = canvasTex(2048, 512, (x, W, H) => {
    piedra(x, W, H, [[150, 128, 104], [126, 110, 92], [170, 150, 120], [110, 96, 80]]);
    // ventana con la noche de fuera
    const vx = 1300, vy = 110, vw = 220, vh = 230;
    const nc = x.createLinearGradient(0, vy, 0, vy + vh); nc.addColorStop(0, '#0b1430'); nc.addColorStop(1, '#2a3a60'); x.fillStyle = nc; x.fillRect(vx, vy, vw, vh);
    x.fillStyle = '#f4f0dc'; x.beginPath(); x.arc(vx + 160, vy + 60, 18, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,240,0.8)'; x.fillRect(vx + Math.random() * vw, vy + Math.random() * vh * 0.6, 1.5, 1.5); }
    x.fillStyle = '#10141c'; x.beginPath(); x.moveTo(vx, vy + vh); for (let i = 0; i <= 10; i++) x.lineTo(vx + i * vw / 10, vy + vh - 40 - _hr(i) * 40); x.lineTo(vx + vw, vy + vh); x.fill();
    x.strokeStyle = '#3a2214'; x.lineWidth = 16; x.strokeRect(vx, vy, vw, vh); x.lineWidth = 8; x.beginPath(); x.moveTo(vx + vw / 2, vy); x.lineTo(vx + vw / 2, vy + vh); x.moveTo(vx, vy + vh / 2); x.lineTo(vx + vw, vy + vh / 2); x.stroke();
    // estante con tarros y aperos
    x.fillStyle = '#3a2214'; x.fillRect(320, 200, 300, 14);
    for (let i = 0; i < 7; i++) { x.fillStyle = ['#c8a050', '#8a3a20', '#d8d0b0', '#5a7a3a'][i % 4]; x.fillRect(332 + i * 40, 150 + (i % 2) * 8, 28, 50 - (i % 2) * 8); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(336 + i * 40, 156, 5, 36); }
    x.strokeStyle = '#2a1a10'; x.lineWidth = 7; x.beginPath(); x.moveTo(800, 120); x.lineTo(800, 330); x.stroke(); x.beginPath(); x.moveTo(770, 120); x.lineTo(830, 120); x.stroke();
  });
  const techoTex = canvasTex(1024, 1024, _tablas(1024, 1024, '#4a2c16', 10), { repeat: [2, 2] });
  const sueloTex = canvasTex(1024, 1024, _tablas(1024, 1024, '#6a4424', 9), { repeat: [4, 4] });
  _sala(g, { r: 30, h: 24, lados: 8, pared: paredTex, techo: techoTex, suelo: sueloTex, repPared: 4 });
  // vigas
  const viga = _m(0x2e1a0c, { roughness: 0.85 });
  for (let i = -2; i <= 2; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(62, 1.8, 1.6), viga); v.position.set(0, FLOOR_Y + 22.8, 0); v.rotation.y = ANG_FONDO + Math.PI / 2; v.translateZ(i * 11); g.add(v); }
  // alfombra
  const alfTex = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#7a1d17'; x.fillRect(0, 0, W, H); for (let r = 240; r > 20; r -= 26) { x.strokeStyle = r % 52 ? '#d8a848' : '#1a3a5a'; x.lineWidth = 10; x.beginPath(); x.arc(W / 2, H / 2, r, 0, Math.PI * 2); x.stroke(); } noiseSpeckle(x, W, H, 18000, 'rgba(255,230,200,A)', 'rgba(20,6,4,A)', 0.04, 0.14); });
  const alf = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshStandardMaterial({ map: alfTex, roughness: 1 })); alf.rotation.x = -Math.PI / 2; alf.position.y = FLOOR_Y + 0.04; alf.receiveShadow = true; g.add(alf);
  // chimenea de piedra con fuego
  const A = ANG_FONDO, chTex = canvasTex(512, 512, (x, W, H) => piedra(x, W, H, [[120, 110, 100], [96, 88, 80], [140, 128, 112]]));
  const chim = new THREE.Group(); chim.position.copy(_pol(A, 27.2)); chim.rotation.y = A + Math.PI;
  const pm = new THREE.MeshStandardMaterial({ map: chTex, roughness: 0.95 });
  [[-6, 7, 3.2, 14], [6, 7, 3.2, 14]].forEach(([px, py, w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), pm); b.position.set(px, py, 0); chim.add(b); });
  const dintel = new THREE.Mesh(new THREE.BoxGeometry(16, 3, 4.6), _m(0x3a2214)); dintel.position.set(0, 15.5, 0); chim.add(dintel);
  const campana = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 3.6), pm); campana.position.set(0, 22, -0.4); chim.add(campana);
  const hogar = new THREE.Mesh(new THREE.BoxGeometry(9, 12, 0.5), _m(0x0a0604, { roughness: 1 })); hogar.position.set(0, 6.2, -1.8); chim.add(hogar);
  const lenas = mergeGeos([xf(new THREE.CylinderGeometry(0.45, 0.45, 6, 7), { y: 0.6, rz: Math.PI / 2, ry: 0.3 }), xf(new THREE.CylinderGeometry(0.4, 0.4, 5.5, 7), { y: 1.2, rz: Math.PI / 2, ry: -0.4 })]);
  const lm = new THREE.Mesh(lenas, _m(0x2a1408)); lm.position.set(0, 0.2, -0.2); chim.add(lm);
  const fuego = _llama(5.5, 6.5); fuego.position.set(0, 0.8, -0.2); chim.add(fuego);
  g.add(chim);
  const fp = _pol(A, 25.5, FLOOR_Y + 3);
  g.add(_glows([[fp.x, fp.y, fp.z, 1.0, 0.45, 0.12, 14], [fp.x, fp.y + 2, fp.z, 1.0, 0.7, 0.3, 7]].concat([A + Math.PI / 2, A - Math.PI / 2].map(a => { const p = _pol(a, 28.5, FLOOR_Y + 15); return [p.x, p.y, p.z, 1.0, 0.68, 0.32, 4]; }))));
}

// ── MONTAÑA ──
function _construirMontana(g) {
  g.add(_cielo(0x1c2a5a, 0x6a6aa0, 0xf0a070, [Math.sin(ANG_FONDO - 0.4), 0.1, Math.cos(ANG_FONDO - 0.4)], 0xffb060, 0.6));
  const sierra = (x, W, H, capa) => {
    const cfg = [{ y: 0.38, a: 120, c: '#8a8cb0', nieve: true }, { y: 0.55, a: 95, c: '#5a5a80', nieve: true }, { y: 0.72, a: 70, c: '#3a3a58' }, { y: 0.86, a: 45, c: '#22263a' }][capa];
    x.fillStyle = cfg.c; x.beginPath(); x.moveTo(0, H);
    const pts = []; for (let i = 0; i <= 96; i++) { const px = i / 96 * W, py = H * cfg.y - Math.abs(Math.sin(i * 0.37 + capa * 2)) * cfg.a - _hr(i + capa * 100) * cfg.a * 0.5; pts.push([px, py]); x.lineTo(px, py); }
    x.lineTo(W, H); x.fill();
    if (cfg.nieve) { x.fillStyle = 'rgba(245,245,255,0.85)'; pts.forEach(([px, py], i) => { if (i && py < H * cfg.y - cfg.a * 0.75) { x.beginPath(); x.moveTo(px - 18, py + 22); x.lineTo(px, py); x.lineTo(px + 18, py + 22); x.fill(); } }); }
  };
  [0, 1, 2, 3].forEach(k => { const p = _panorama((x, W, H) => sierra(x, W, H, k), 1500 - k * 260, 400, FLOOR_Y + 110 + k * 4, 4096, 512); p.renderOrder = -9 + k * 0.1; g.add(p); });
  const hierba = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#3a5a26'; x.fillRect(0, 0, W, H); noiseSpeckle(x, W, H, 30000, 'rgba(120,160,70,A)', 'rgba(10,20,6,A)', 0.08, 0.3, 2); }, { repeat: [60, 60] });
  const prado = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), new THREE.MeshStandardMaterial({ map: hierba, roughness: 1 })); prado.rotation.x = -Math.PI / 2; prado.position.y = FLOOR_Y - 0.05; prado.receiveShadow = true; g.add(prado);
  // tarima de madera bajo la mesa
  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(14, 14.5, 0.8, 36), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, _tablas(512, 512, '#7a5030', 8), { repeat: [3, 3] }), roughness: 0.8 }));
  tarima.position.y = FLOOR_Y + 0.38; tarima.receiveShadow = true; g.add(tarima);
  // pinos y rocas
  const pino = mergeGeos([xf(new THREE.CylinderGeometry(0.5, 0.8, 5, 6), { y: 2.5 }), xf(new THREE.ConeGeometry(4.2, 8, 8), { y: 7 }), xf(new THREE.ConeGeometry(3.3, 7, 8), { y: 11 }), xf(new THREE.ConeGeometry(2.3, 6, 8), { y: 14.5 })]);
  const pinos = []; for (let i = 0; i < 150; i++) { const a = _hr(i * 3.1) * Math.PI * 2, r = 34 + _hr(i * 7.7) * 220, s = 0.9 + _hr(i * 5.3) * 1.3; if (Math.abs(Math.atan2(Math.sin(a - ANG_FONDO), Math.cos(a - ANG_FONDO))) < 0.75 && r < 190) continue; /* hueco para ver las cumbres */ const p = _pol(a, r); pinos.push([p.x, FLOOR_Y, p.z, a, s]); }
  g.add(_instancias(pino, _m(0x1f3a24, { roughness: 0.95 }), pinos));
  const roca = new THREE.DodecahedronGeometry(1, 0);
  const rocas = []; for (let i = 0; i < 40; i++) { const a = _hr(i * 9.1) * Math.PI * 2, r = 20 + _hr(i * 4.2) * 70, s = 1 + _hr(i * 2.7) * 3; const p = _pol(a, r, FLOOR_Y + s * 0.3); rocas.push([p.x, p.y, p.z, a, s * 1.3, s * 0.8]); }
  g.add(_instancias(roca, _m(0x7a7468, { roughness: 0.95, flatShading: true }), rocas));
  // ladera cercana por el fondo: lo que asoma por encima de la mesa desde tu asiento
  const ladera = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: hierba, roughness: 1, flatShading: false }));
  ladera.scale.set(70, 26, 40); ladera.position.copy(_pol(ANG_FONDO, 105, FLOOR_Y - 2)); ladera.rotation.y = ANG_FONDO; ladera.receiveShadow = true; g.add(ladera);
  const enLadera = []; for (let i = 0; i < 34; i++) { const u = _hr(i * 13.7) * 2 - 1, v = _hr(i * 5.9) * 0.85; const lx = u * 62 * Math.sqrt(1 - v * v), lz = -v * 36; const hy = 26 * Math.sqrt(Math.max(0, 1 - (lx / 70) ** 2 - (lz / 40) ** 2));
    const c = Math.cos(ANG_FONDO), sn = Math.sin(ANG_FONDO), cx = 105 * sn, cz = 105 * c; const wx = cx + lx * c + lz * sn, wz = cz - lx * sn + lz * c; enLadera.push([wx, FLOOR_Y - 2 + hy - 0.5, wz, i, 0.6 + _hr(i * 2.3) * 0.6]); }
  g.add(_instancias(pino, _m(0x1f3a24, { roughness: 0.95 }), enLadera));
  // hoguera
  const hp = _pol(ANG_FONDO + 0.5, 22);
  const piedras = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; piedras.push([hp.x + Math.sin(a) * 2.6, FLOOR_Y + 0.5, hp.z + Math.cos(a) * 2.6, a, 0.9, 0.7]); }
  g.add(_instancias(roca, _m(0x5a5650, { flatShading: true }), piedras));
  const lena = new THREE.Mesh(mergeGeos([xf(new THREE.CylinderGeometry(0.35, 0.35, 4.5, 6), { y: 0.5, rz: Math.PI / 2 }), xf(new THREE.CylinderGeometry(0.35, 0.35, 4.5, 6), { y: 0.7, rz: Math.PI / 2, ry: 1.2 })]), _m(0x2a1408));
  lena.position.set(hp.x, FLOOR_Y, hp.z); g.add(lena);
  const fuego = _llama(4, 6); fuego.position.set(hp.x, FLOOR_Y + 0.6, hp.z); g.add(fuego);
  // tienda de campaña
  const tienda = new THREE.Mesh(new THREE.ConeGeometry(4.2, 5, 4, 1), _m(0xc8642a, { roughness: 0.9 })); tienda.position.copy(_pol(ANG_FONDO - 0.55, 32, FLOOR_Y + 2.5)); tienda.rotation.y = 0.7; g.add(tienda);
  g.add(_glows([[hp.x, FLOOR_Y + 2.2, hp.z, 1.0, 0.5, 0.15, 3.2], [hp.x, FLOOR_Y + 3.4, hp.z, 1.0, 0.75, 0.35, 1.6]]));
}

// ── PLAYA ──
const ORILLA8 = 34;   // distancia del centro de la mesa a la orilla, por el lado del fondo
function _construirPlaya(g) {
  g.add(_cielo(0x2a2a6a, 0xc06a8a, 0xffb070, [Math.sin(ANG_FONDO + 0.25), 0.06, Math.cos(ANG_FONDO + 0.25)], 0xffa050, 0.35));
  // mar
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), new THREE.ShaderMaterial({
    fog: false, uniforms: { uTime: U_TIME, uSun: { value: new THREE.Vector3(Math.sin(ANG_FONDO + 0.25), 0.06, Math.cos(ANG_FONDO + 0.25)).normalize() } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSun; varying vec3 vW;
      void main(){ vec2 p=vW.xz; float t=uTime;
        float h=sin(p.x*0.06+t*0.9)*0.5+sin(p.y*0.08-t*1.1)*0.5+sin((p.x+p.y)*0.15+t*1.7)*0.25+sin((p.x-p.y)*0.31-t*2.3)*0.12;
        vec3 n=normalize(vec3(cos(p.x*0.06+t*0.9)*0.03+cos((p.x+p.y)*0.15+t*1.7)*0.04, 1.0, cos(p.y*0.08-t*1.1)*0.04+cos((p.x-p.y)*0.31-t*2.3)*0.04));
        vec3 v=normalize(cameraPosition-vW); float d=length(vW.xz);
        vec3 deep=vec3(0.02,0.07,0.16), sh=vec3(0.05,0.25,0.32), hor=vec3(0.75,0.42,0.38);
        vec3 c=mix(sh,deep,smoothstep(40.0,300.0,d)); c+=h*0.012;
        vec3 r=reflect(-v,n); float sp=pow(max(dot(r,uSun),0.0),180.0); c+=vec3(1.0,0.72,0.4)*sp*2.2+vec3(1.0,0.55,0.3)*pow(max(dot(r,uSun),0.0),12.0)*0.25;
        float esp=smoothstep(0.55,1.0,sin(d*0.9-t*1.4)*0.5+0.5)*smoothstep(64.0,36.0,d); c=mix(c,vec3(0.9,0.92,0.95),esp*0.55);
        c=mix(c,hor,smoothstep(300.0,1800.0,d));
        gl_FragColor=vec4(c,1.0); }`
  }));
  mar.rotation.x = -Math.PI / 2; const mc = _pol(ANG_FONDO, 2000 + ORILLA8, FLOOR_Y - 0.35); mar.position.copy(mc); mar.rotation.z = ANG_FONDO; g.add(mar);
  const arenaTex = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#d8b884'; x.fillRect(0, 0, W, H); noiseSpeckle(x, W, H, 40000, 'rgba(255,240,210,A)', 'rgba(120,90,50,A)', 0.06, 0.25, 1.6); }, { repeat: [80, 80] });
  arenaTex.repeat.set(115, 115);
  const arena = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ map: arenaTex, roughness: 1 }));
  arena.rotation.x = -Math.PI / 2; arena.rotation.z = ANG_FONDO; arena.position.copy(_pol(ANG_FONDO, ORILLA8 + 1.5 - 2000, FLOOR_Y - 0.05)); arena.receiveShadow = true; g.add(arena);
  // orilla mojada (franja más oscura junto al agua)
  const orilla = new THREE.Mesh(new THREE.PlaneGeometry(4000, 9), new THREE.MeshBasicMaterial({ color: lin(0x6a5030), transparent: true, opacity: 0.4, depthWrite: false }));
  orilla.rotation.x = -Math.PI / 2; orilla.rotation.z = ANG_FONDO; orilla.position.copy(_pol(ANG_FONDO, ORILLA8 - 3, FLOOR_Y - 0.02)); g.add(orilla);
  // una barca fondeada y unas boyas, para dar escala al mar
  const barca = new THREE.Group(); barca.position.copy(_pol(ANG_FONDO - 0.18, ORILLA8 + 26, FLOOR_Y - 0.2)); barca.rotation.y = ANG_FONDO + 1.2;
  const casco = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 0.9, 9, 10, 1, false, 0, Math.PI), _m(0xf2ece0, { roughness: 0.6 })); casco.rotation.z = Math.PI / 2; casco.rotation.y = Math.PI / 2; casco.position.y = 0.7; barca.add(casco);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.35, 3.3), _m(0x2a6a9a)); franja.position.y = 0.75; barca.add(franja);
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9, 5), _m(0x8a6440)); mastil.position.y = 5; barca.add(mastil);
  g.add(barca);
  const boyas = []; for (let k = 0; k < 6; k++) { const p = _pol(ANG_FONDO + (k - 2.5) * 0.22, ORILLA8 + 14 + (k % 2) * 4, FLOOR_Y - 0.1); boyas.push([p.x, p.y, p.z, 0, 0.8]); }
  g.add(_instancias(new THREE.SphereGeometry(1, 10, 8), _m(0xe8562a, { roughness: 0.5 }), boyas));
  // tarima del chiringuito bajo la mesa
  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.5, 0.7, 36), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, _tablas(512, 512, '#b08458', 8), { repeat: [3, 3] }), roughness: 0.85 }));
  tarima.position.y = FLOOR_Y + 0.33; tarima.receiveShadow = true; g.add(tarima);
  // palmeras
  const hojaTex = canvasTex(128, 512, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#2f6a2a'; x.beginPath(); x.moveTo(W / 2, 0); for (let i = 0; i <= 20; i++) { const y = i / 20 * H; x.lineTo(W / 2 + Math.sin(i / 20 * Math.PI) * W * 0.48 * (i % 2 ? 0.75 : 1), y); } for (let i = 20; i >= 0; i--) { const y = i / 20 * H; x.lineTo(W / 2 - Math.sin(i / 20 * Math.PI) * W * 0.48 * (i % 2 ? 0.75 : 1), y); } x.fill(); x.strokeStyle = '#5a8a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); }, { srgb: true });
  const hojaMat = new THREE.MeshStandardMaterial({ map: hojaTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 });
  const troncoMat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 512, (x, W, H) => { x.fillStyle = '#7a6040'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 18) { x.fillStyle = 'rgba(40,25,10,0.5)'; x.fillRect(0, y, W, 5); } }), roughness: 0.9 });
  const palmera = (pos, alt, incl, giro) => {
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(incl * 0.3, alt * 0.35, 0), new THREE.Vector3(incl * 0.75, alt * 0.7, 0), new THREE.Vector3(incl, alt, 0)]);
    const tronco = new THREE.Mesh(new THREE.TubeGeometry(curva, 12, 0.7, 7, false), troncoMat);
    const copa = new THREE.Group(); copa.position.set(incl, alt, 0);
    const hojas = []; for (let k = 0; k < 8; k++) { const h = new THREE.PlaneGeometry(2.6, 12, 1, 6); const p = h.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 6; p.setY(i, y); p.setZ(i, -Math.pow(y / 12, 2) * 4.5); } h.computeVertexNormals(); h.rotateX(-Math.PI / 2 + 0.35); h.rotateY(k / 8 * Math.PI * 2); hojas.push(h); }
    copa.add(new THREE.Mesh(mergeGeos(hojas), hojaMat));
    const p = new THREE.Group(); p.add(tronco, copa); p.position.copy(pos); p.rotation.y = giro; return p;
  };
  [[ANG_FONDO + 0.75, 24, 26, 4], [ANG_FONDO - 0.8, 27, 30, -5], [ANG_FONDO + 1.9, 30, 24, 3], [ANG_FONDO - 2.0, 26, 28, -4], [ANG_FONDO + Math.PI, 34, 27, 5], [ANG_FONDO + 0.42, 27, 32, 6]].forEach(([a, r, alt, inc], i) => g.add(palmera(_pol(a, r), alt, inc, a + i)));
  // chiringuito con techo de paja
  const ch = new THREE.Group(); ch.position.copy(_pol(ANG_FONDO - 1.25, 32)); ch.rotation.y = ANG_FONDO - 1.25 + Math.PI;
  const mad = _m(0x8a6440, { roughness: 0.8 });
  const caseta = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 8), mad); caseta.position.y = 5; ch.add(caseta);
  [[-8, -4], [8, -4], [-8, 4], [8, 4]].forEach(([px, pz]) => { const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 15, 6), mad); poste.position.set(px, 7.5, pz); ch.add(poste); });
  const paja = canvasTex(512, 256, (x, W, H) => { x.fillStyle = '#c8a058'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { x.strokeStyle = `rgba(${90 + Math.random() * 80},${60 + Math.random() * 50},20,0.5)`; x.beginPath(); const px = Math.random() * W; x.moveTo(px, Math.random() * H); x.lineTo(px + (Math.random() - 0.5) * 6, Math.random() * H); x.stroke(); } });
  const techo = new THREE.Mesh(new THREE.ConeGeometry(13, 6, 4, 1), new THREE.MeshStandardMaterial({ map: paja, roughness: 1 })); techo.position.y = 17.5; techo.rotation.y = Math.PI / 4; techo.scale.set(1, 1, 0.75); ch.add(techo);
  const rotulo = canvasTex(512, 128, (x, W, H) => { x.fillStyle = '#1f6a8a'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff6e0'; x.font = 'bold 64px "CdC Fat", serif'; x.textAlign = 'center'; x.fillText('Chiringuito', W / 2, 88); });
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: rotulo })); cartel.position.set(0, 11.6, -4.05); cartel.rotation.y = Math.PI; ch.add(cartel);
  g.add(ch);
  // sombrillas
  const sombTex = canvasTex(512, 64, (x, W, H) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fff6e0' : '#c83a2a'; x.fillRect(i * W / 12, 0, W / 12, H); } });
  const somb = mergeGeos([xf(new THREE.ConeGeometry(6, 2.2, 12, 1, true), { y: 13 }), xf(new THREE.CylinderGeometry(0.15, 0.15, 13, 5), { y: 6.5 })]);
  g.add(_instancias(somb, new THREE.MeshStandardMaterial({ map: sombTex, side: THREE.DoubleSide, roughness: 0.8 }), [ANG_FONDO + 1.3, ANG_FONDO - 1.6, ANG_FONDO + 2.6].map((a, i) => { const p = _pol(a, 22 + i * 3); return [p.x, FLOOR_Y, p.z, a, 1]; })));
  // guirnalda de bombillas del chiringuito
  const gl = []; for (let k = 0; k < 18; k++) { const a = ANG_FONDO - 1.25 + (k - 9) * 0.06, p = _pol(a, 24, FLOOR_Y + 15 - Math.sin(k / 17 * Math.PI) * 2); gl.push([p.x, p.y, p.z, 1.0, 0.75, 0.4, 1.8]); }
  g.add(_glows(gl));
}

const _CONSTRUYE = { bar: _construirBar, cerveceria: _construirCerveceria, rural: _construirRural, montana: _construirMontana, playa: _construirPlaya };

function _giroEscenario() {
  try { if (G && G.players && G.modo === 'ia' && G.humano >= 0 && slots[G.humano]) return slots[G.humano].angle + Math.PI - ANG_FONDO; } catch (e) { }
  return 0;
}
// ── Plano general del escenario: al empezar la partida la cámara arranca lejos, mirando al fondo, y baja a tu asiento ──
const INTRO8 = { on: false, hold: false, t0: 0, dur: 3.2, p: new THREE.Vector3(), l: new THREE.Vector3() };
function introEscenario(hold) { INTRO8.on = true; INTRO8.hold = !!hold; INTRO8.t0 = performance.now() + (hold ? 0 : 500); }
updateCam = (o => function (dt, t) {
  o.apply(this, arguments);
  if (!INTRO8.on) return;
  let k = INTRO8.hold ? 0 : Math.max(0, (performance.now() - INTRO8.t0) / (INTRO8.dur * 1000 / Math.max(1, (typeof TWEEN_SPEED !== 'undefined' ? TWEEN_SPEED : 1))));
  if (k >= 1 || (typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION && !INTRO8.hold)) { INTRO8.on = false; return; }
  const e = k * k * (3 - 2 * k), a = camCur, vk = (typeof VIEW !== 'undefined' && VIEW.k) || 1;
  INTRO8.p.set(Math.sin(a) * 12.5 * vk, 5.2, Math.cos(a) * 12.5 * vk).lerp(cam.position, e);
  INTRO8.l.set(-Math.sin(a) * 40, -1.5, -Math.cos(a) * 40).lerp(_camLook, e);
  cam.position.copy(INTRO8.p); cam.lookAt(INTRO8.l);
})(updateCam);
window.updateCam = updateCam; window.introEscenario = introEscenario;

function aplicarEscenario(id) {
  if (!ESCENARIOS[id]) id = 'terraza';
  const L = { lantern, moon, hemi, rimLight };
  if (!ESC8.base) ESC8.base = { fondo: scene.background.clone(), niebla: [scene.fog.color.clone(), scene.fog.density], hemi: [hemi.color.clone(), hemi.groundColor.clone(), hemi.intensity], sol: [moon.color.clone(), moon.intensity, moon.position.clone()], rim: [rimLight.color.clone(), rimLight.intensity], linterna: [lantern.color.clone(), lantern.intensity], exp: renderer.toneMappingExposure };
  if (id !== 'terraza' && !ESC8.grupos[id]) {
    const g = new THREE.Group(); g.name = 'esc_' + id;
    try { _CONSTRUYE[id](g); } catch (e) { console.error('escenario', id, e); }
    scene.add(g); ESC8.grupos[id] = g;
  }
  const th = _giroEscenario(); if (ESC8.grupos[id]) ESC8.grupos[id].rotation.y = th;
  envG.visible = id === 'terraza';
  for (const k in ESC8.grupos) ESC8.grupos[k].visible = k === id;
  const B = ESC8.base, C = ESCENARIOS[id].luz;
  if (!C) {
    scene.background.copy(B.fondo); scene.fog.color.copy(B.niebla[0]); scene.fog.density = B.niebla[1];
    hemi.color.copy(B.hemi[0]); hemi.groundColor.copy(B.hemi[1]); hemi.intensity = B.hemi[2];
    moon.color.copy(B.sol[0]); moon.intensity = B.sol[1]; moon.position.copy(B.sol[2]);
    rimLight.color.copy(B.rim[0]); rimLight.intensity = B.rim[1]; lantern.color.copy(B.linterna[0]); lantern.intensity = B.linterna[1];
    renderer.toneMappingExposure = B.exp;
  } else {
    scene.background = lin(C.fondo); scene.fog.color.copy(lin(C.niebla[0])); scene.fog.density = C.niebla[1];
    hemi.color.copy(lin(C.hemi[0])); hemi.groundColor.copy(lin(C.hemi[1])); hemi.intensity = C.hemi[2];
    moon.color.copy(lin(C.sol[0])); moon.intensity = C.sol[1]; moon.position.set(...C.sol[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), th);
    rimLight.color.copy(lin(C.rim[0])); rimLight.intensity = C.rim[1]; lantern.color.copy(lin(C.linterna[0])); lantern.intensity = C.linterna[1];
    renderer.toneMappingExposure = C.exp;
  }
  if (typeof FOG_COLOR !== 'undefined' && FOG_COLOR.copy) { /* la niebla de la terraza conserva su color de diseño */ }
  ESC8.actual = id;
  try { sfx.ambiente && sfx.ambiente(ESCENARIOS[id].son || { grillos: 1, murmullo: 1, olas: 0, viento: 0, fuego: 0 }); } catch (e) { }
  try { shadowsDirty = true; } catch (e) { }
  return id;
}
window.aplicarEscenario = aplicarEscenario; window.ESCENARIOS = ESCENARIOS;
