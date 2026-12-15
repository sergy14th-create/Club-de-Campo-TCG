// ══════════════ v50 · TRES CELEBRACIONES NUEVAS EN 3D: Explosión, Mesa en llamas y Cuervos ══════════════
// Fuego y humo «de verdad»: cada bocanada es un sprite con ruido animado en el shader (se deshilacha, hierve y se enfría
// de blanco a amarillo, naranja y rojo oscuro), las llamas son lenguas que suben con turbulencia, el humo se ilumina por
// arriba y tapa lo de detrás, y la mesa se tiñe con el resplandor y queda chamuscada un rato.
// Los cuervos son modelos 3D hechos aquí (cuerpo, pico, cola en abanico y alas de dos tramos con las plumas de la punta
// abiertas en dedos): aletean, planean, se ladean al girar, proyectan sombra… y uno se posa delante de ti, grazna y se va.

const V50 = (() => {
  let listo = false;
  const UP = new THREE.Vector3(0, 1, 0);
  const U = { uT: { value: 0 }, uN: { value: null } };
  const bajo = () => FXQ < 1;
  const lejos = (a) => 1 + Math.max(0, ((typeof VIEW !== 'undefined' && VIEW.k) || 1) - 1) * a;   // en vertical la cámara está más lejos: todo un poco más grande
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const esfera = () => { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s); };

  // ── ruido que se repite sin costuras (4 capas en los 4 canales) para el fuego y el humo ──
  function texRuido() {
    const S = 128, d = new Uint8Array(S * S * 4);
    const capa = f0 => {
      const out = new Float32Array(S * S); let amp = 1;
      for (let o = 0; o < 4; o++) {
        const f = f0 << o, g = new Float32Array(f * f); for (let i = 0; i < f * f; i++) g[i] = Math.random();
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const fx = x / S * f, fy = y / S * f, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
          const x1 = (x0 + 1) % f, y1 = (y0 + 1) % f, a = g[y0 * f + x0], b = g[y0 * f + x1], c = g[y1 * f + x0], e = g[y1 * f + x1];
          const ab = a + (b - a) * sx; out[y * S + x] += amp * (ab + (c + (e - c) * sx - ab) * sy);
        }
        amp *= 0.5;
      }
      let mn = 1e9, mx = -1e9; for (const v of out) { if (v < mn) mn = v; if (v > mx) mx = v; }
      for (let i = 0; i < out.length; i++) out[i] = (out[i] - mn) / (mx - mn);
      return out;
    };
    const cs = [capa(4), capa(4), capa(8), capa(2)];
    for (let i = 0; i < S * S; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = Math.round(cs[c][i] * 255);
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  }

  // ── shaders ──
  const RAMPA = `vec3 rampa(float t){ t=clamp(t,0.0,1.4);
    vec3 c=vec3(0.42,0.035,0.0)*smoothstep(0.0,0.2,t);
    c=mix(c,vec3(0.95,0.25,0.02),smoothstep(0.14,0.42,t));
    c=mix(c,vec3(1.0,0.58,0.1),smoothstep(0.36,0.66,t));
    c=mix(c,vec3(1.0,0.84,0.42),smoothstep(0.6,0.9,t));
    c=mix(c,vec3(1.0,0.98,0.9),smoothstep(0.88,1.25,t)); return c; }`;
  // bocanadas (fuego y humo): miran siempre a la cámara; la profundidad se adelanta un poco para que la mesa no las corte en seco
  const VS_NUBE = `attribute vec3 aPos; attribute vec4 aDat; attribute vec4 aCol;
    varying vec2 vUv; varying vec4 vD; varying vec4 vC; varying float vY;
    void main(){
      float c=cos(aDat.y), s=sin(aDat.y);
      vec2 q=vec2(position.x*c-position.y*s, position.x*s+position.y*c)*aDat.x;
      vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      vec4 mv=viewMatrix*vec4(aPos+R*q.x+Up*q.y,1.0);
      gl_Position=projectionMatrix*mv;
      vec4 c2=projectionMatrix*vec4(mv.xy,min(mv.z+aDat.x*0.45,-0.12),1.0);
      gl_Position.z=c2.z/c2.w*gl_Position.w;
      vUv=uv; vD=aDat; vC=aCol; vY=q.y/max(0.001,aDat.x);
    }`;
  const FS_FUEGO = `uniform sampler2D uN; uniform float uT; varying vec2 vUv; varying vec4 vD; varying vec4 vC; varying float vY;
    ${RAMPA}
    void main(){
      vec2 p=vUv-0.5; float d=length(p)*2.0, s=vD.w;
      float n=texture2D(uN,vUv*0.45+vec2(s*4.1,s*7.7-uT*0.09)).r;
      float n2=texture2D(uN,vUv*0.9+vec2(s*2.3+uT*0.05,s*1.9-uT*0.22)).b;
      float m=smoothstep(1.0,0.15,d+(n-0.5)*0.95+(n2-0.5)*0.45);
      if(m<=0.002) discard;
      float heat=vC.x*m*(0.45+0.95*n2)*(0.85+0.3*n);
      gl_FragColor=vec4(rampa(heat)*vC.y, m*vC.w);
    }`;
  const FS_HUMO = `uniform sampler2D uN; uniform float uT; varying vec2 vUv; varying vec4 vD; varying vec4 vC; varying float vY;
    void main(){
      vec2 p=vUv-0.5; float d=length(p)*2.0, s=vD.w;
      float n=texture2D(uN,vUv*0.5+vec2(s*5.3,s*2.9+uT*0.025)).r;
      float n2=texture2D(uN,vUv*1.15+vec2(s*1.7-uT*0.02,s*8.1)).g;
      float m=smoothstep(1.0,0.3,d+(n-0.5)*0.8+(n2-0.5)*0.4);
      float a=m*vC.a*(0.5+0.7*n);
      if(a<=0.003) discard;
      gl_FragColor=vec4(vC.rgb*(0.72+0.55*vY+0.35*(n2-0.5)), a);
    }`;
  // lenguas de fuego: quads verticales que miran a la cámara girando solo en vertical; ruido que sube y se deshilacha
  const VS_LLAMA = `attribute vec3 aPos; attribute vec4 aDat; varying vec2 vUv; varying vec4 vD;
    void main(){
      vec3 toC=cameraPosition-aPos; toC.y=0.0; toC=normalize(toC+vec3(0.0001,0.0,0.0));
      vec3 R=vec3(toC.z,0.0,-toC.x);
      vec3 w=aPos+R*position.x*aDat.x+vec3(0.0,1.0,0.0)*(position.y+0.5)*aDat.y;
      vec4 mv=viewMatrix*vec4(w,1.0);
      gl_Position=projectionMatrix*mv;
      vec4 c2=projectionMatrix*vec4(mv.xy,min(mv.z+aDat.x*0.35,-0.12),1.0);
      gl_Position.z=c2.z/c2.w*gl_Position.w;
      vUv=uv; vD=aDat;
    }`;
  const FS_LLAMA = `uniform sampler2D uN; uniform float uT; varying vec2 vUv; varying vec4 vD;
    ${RAMPA}
    void main(){
      float s=vD.w, I=vD.z, y=vUv.y, t=uT*(1.0+fract(s*13.7)*0.35);
      float sw=(texture2D(uN,vec2(s*3.1+y*0.35,s*5.9-t*0.45)).r-0.5)*0.6*y;
      float x=(vUv.x-0.5)*2.0+sw;
      float n1=texture2D(uN,vec2(vUv.x*0.7+s*7.3,y*0.55-t*1.05)).g;
      float n2=texture2D(uN,vec2(vUv.x*1.6+s*2.1,y*1.2-t*1.9)).b;
      float n=n1*0.65+n2*0.35;
      float wid=mix(0.8,0.05,pow(y,0.8))*(0.55+0.45*smoothstep(0.0,0.22,y))*(0.85+0.3*(n2-0.5));
      float body=smoothstep(wid,wid*0.1,abs(x));
      float f=(body*(1.1-y*1.0)-(n-0.43)*(0.6+0.75*y))*I*smoothstep(0.0,0.05,y);
      if(f<=0.02) discard;
      gl_FragColor=vec4(rampa(f*1.22), smoothstep(0.02,0.2,f));
    }`;
  // manchas planas sobre la mesa: resplandor (aditivo) y chamuscado (normal)
  const VS_DECAL = `attribute vec3 aPos; attribute vec4 aDat; attribute vec4 aCol; varying vec2 vUv; varying vec4 vC;
    void main(){ float c=cos(aDat.y), s=sin(aDat.y); vec2 q=vec2(position.x*c-position.y*s, position.x*s+position.y*c)*aDat.x;
      gl_Position=projectionMatrix*viewMatrix*vec4(aPos+vec3(q.x,0.0,q.y),1.0); vUv=uv; vC=aCol; }`;
  const FS_BRILLO = `uniform sampler2D uMap; varying vec2 vUv; varying vec4 vC; void main(){ float t=texture2D(uMap,vUv).a; gl_FragColor=vec4(vC.rgb*t, vC.a); }`;
  const FS_MARCA = `uniform sampler2D uMap; varying vec2 vUv; varying vec4 vC; void main(){ float t=texture2D(uMap,vUv).a; if(t*vC.a<0.004) discard; gl_FragColor=vec4(vC.rgb, t*vC.a); }`;

  let FUEGO, HUMO, LLAMA, BRILLO, MARCA, VELO, ESC, PLUMAS, CUERVOS, POSADO;

  // ── sistema de quads instanciados (bocanadas, llamas o manchas) ──
  function instancias(N, vs, fs, opts) {
    const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.getAttribute('position')); g.setAttribute('uv', base.getAttribute('uv'));
    const at = (k, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    const S = { N, L: [], aP: at('aPos', 3), aD: at('aDat', 4), aC: opts.col ? at('aCol', 4) : null, g };
    g.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({ uniforms: opts.uniforms || U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, depthTest: true, blending: opts.aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    S.m = new THREE.Mesh(g, mat); S.m.frustumCulled = false; S.m.renderOrder = opts.orden; S.m.visible = false; S.m.raycast = () => { }; scene.add(S.m);
    return S;
  }
  function pon(S, o) {
    if (S.L.length >= S.N) return null;
    o.e = 0; if (o.r == null) o.r = Math.random() * 6.28; if (o.wr == null) o.wr = (Math.random() - 0.5) * 1.2; o.sd = Math.random();
    if (o.dr == null) o.dr = 2; if (o.by == null) o.by = 0; if (o.y0 == null) o.y0 = TABLE_TOP + 0.04;
    S.L.push(o); return o;
  }
  const fuego = o => pon(FUEGO, o), humo = o => pon(HUMO, o);
  function upNube(S, dt, esFuego) {
    const L = S.L;
    for (let i = L.length - 1; i >= 0; i--) {
      const o = L[i]; o.e += dt; if (o.e >= o.v) { L[i] = L[L.length - 1]; L.pop(); continue; }
      const dk = Math.exp(-o.dr * dt); o.vx *= dk; o.vz *= dk; o.vy = o.vy * dk + o.by * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.r += o.wr * dt;
      if (o.y < o.y0) { o.y = o.y0; if (o.vy < 0) o.vy = 0; }
    }
    if (!esFuego && L.length > 1) { const c = cam.position; for (const o of L) o.dd = (o.x - c.x) ** 2 + (o.y - c.y) ** 2 + (o.z - c.z) ** 2; L.sort((a, b) => b.dd - a.dd); }
    const n = L.length, P = S.aP.array, D = S.aD.array, C = S.aC.array;
    for (let i = 0; i < n; i++) {
      const o = L[i], k = o.e / o.v, s = o.s0 + (o.s1 - o.s0) * (1 - Math.pow(1 - k, 2.4)), j = i * 4;
      P[i * 3] = o.x; P[i * 3 + 1] = o.y; P[i * 3 + 2] = o.z;
      D[j] = s; D[j + 1] = o.r; D[j + 2] = k; D[j + 3] = o.sd;
      if (esFuego) { C[j] = o.h * Math.pow(1 - k, o.hp || 1.3); C[j + 1] = o.b || 1; C[j + 2] = 0; C[j + 3] = Math.min(1, o.e / 0.05) * Math.pow(1 - k, 0.8) * (o.a || 1); }
      else {
        const t = Math.min(1, k * (o.lk || 3)), a = (o.a || 0.8) * sm(0, o.fi || 0.12, k) * Math.pow(1 - k, 1.2);
        C[j] = o.c1[0] + (o.c0[0] - o.c1[0]) * (1 - t); C[j + 1] = o.c1[1] + (o.c0[1] - o.c1[1]) * (1 - t); C[j + 2] = o.c1[2] + (o.c0[2] - o.c1[2]) * (1 - t); C[j + 3] = a;
      }
    }
    fija(S, n);
  }
  function fija(S, n) { S.g.instanceCount = n; S.m.visible = n > 0; S.aP.needsUpdate = S.aD.needsUpdate = true; if (S.aC) S.aC.needsUpdate = true; }
  // llamas: cada una es {x,y,z,w,h,I,sd}, las mueve quien las crea
  function upLlamas() {
    const L = LLAMA.L, P = LLAMA.aP.array, D = LLAMA.aD.array; let n = 0;
    for (const o of L) { if (o.h < 0.01 || o.I < 0.01) continue; P[n * 3] = o.x; P[n * 3 + 1] = o.y; P[n * 3 + 2] = o.z; D[n * 4] = o.w; D[n * 4 + 1] = o.h; D[n * 4 + 2] = o.I; D[n * 4 + 3] = o.sd; n++; }
    fija(LLAMA, n);
  }
  // manchas: {x,y,z,s,r,c:[r,g,b],a}
  function upManchas(S) {
    const L = S.L, P = S.aP.array, D = S.aD.array, C = S.aC.array; let n = 0;
    for (const o of L) { if (o.a <= 0.003 || o.s <= 0.001) continue; P[n * 3] = o.x; P[n * 3 + 1] = o.y; P[n * 3 + 2] = o.z; D[n * 4] = o.s; D[n * 4 + 1] = o.r || 0; C[n * 4] = o.c[0]; C[n * 4 + 1] = o.c[1]; C[n * 4 + 2] = o.c[2]; C[n * 4 + 3] = o.a; n++; }
    fija(S, n);
  }
  const brillo = (x, z, s, c, a = 0) => { const o = { x, y: TABLE_TOP + 0.007, z, s, r: Math.random() * 6.28, c, a }; BRILLO.L.push(o); return o; };
  const marca = (x, z, s, a = 0) => { const o = { x, y: TABLE_TOP + 0.004 + Math.random() * 0.001, z, s, r: Math.random() * 6.28, c: [0.035, 0.025, 0.02], a }; MARCA.L.push(o); return o; };

  // ── velo: oscurece (y tiñe) la escena para que el fuego o los cuervos destaquen; va antes de los efectos ──
  function velo() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(0, 0, 0) } }, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,0.0,1.0); }`,
      fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vP; void main(){ float v=mix(0.62,1.0,smoothstep(0.25,1.35,length(vP))); gl_FragColor=vec4(uC, uA*v); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 6.5; m.visible = false; m.raycast = () => { }; scene.add(m);
    return m;
  }
  function oscurece(a, c) { VELO.material.uniforms.uA.value = a; if (c) VELO.material.uniforms.uC.value.setRGB(c[0], c[1], c[2]); VELO.visible = a > 0.004; }

  // ── cascotes (con sombra) ──
  function cascotes() {
    const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.055, 0), new THREE.MeshStandardMaterial({ color: lin(0x2e2722), roughness: 0.92, metalness: 0.05, flatShading: true }), 48);
    im.count = 0; im.frustumCulled = false; im.castShadow = true; im.visible = false; scene.add(im);
    return { im, L: [] };
  }
  const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
  let _par = 0;
  function upCascotes(dt) {
    const L = ESC.L; let k = 0; _par++;
    for (let i = L.length - 1; i >= 0; i--) {
      const o = L[i]; o.e += dt; if (o.e > o.v) { L.splice(i, 1); continue; }
      if (!o.quieto) {
        o.vy -= 9.8 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
        const suelo = Math.hypot(o.x, o.z) < 4.95 ? TABLE_TOP + 0.035 * o.s : FLOOR_Y + 0.04;
        if (o.y <= suelo && o.vy < 0) {
          if (o.botes < 3 && o.vy < -1) { o.y = suelo; o.vy *= -0.33; o.vx *= 0.55; o.vz *= 0.55; o.wx *= 0.5; o.wz *= 0.5; o.botes++; if (o.botes === 1 && Math.random() < 0.25) _ok(() => sfx.tick()); }
          else { o.y = suelo; o.quieto = true; }
        }
        if (o.arde && o.e < o.ta && (_par + o.id) % 2 === 0) {
          fuego({ x: o.x, y: o.y, z: o.z, vx: 0, vy: 0.3, vz: 0, dr: 3, by: 0.4, v: 0.38, s0: 0.1, s1: 0.32, h: 1.05 * (1 - o.e / o.ta) + 0.25, hp: 1.1, a: 0.9 });
          if (Math.random() < 0.4) FI.chispa(new THREE.Vector3(o.x, o.y, o.z), new THREE.Vector3(_rnd(-0.3, 0.3), _rnd(0, 0.6), _rnd(-0.3, 0.3)), 0xffb050, 0.06, 0.5, -1, 1, 1);
        }
      }
      const f = Math.min(1, (o.v - o.e) / 0.5);
      _E.set(o.rx, o.ry, o.rz); _Q.setFromEuler(_E); _P.set(o.x, o.y, o.z); _S.set(o.sx * o.s * f, o.sy * o.s * f, o.sz * o.s * f);
      _M.compose(_P, _Q, _S); ESC.im.setMatrixAt(k++, _M);
    }
    ESC.im.count = k; ESC.im.visible = k > 0; ESC.im.instanceMatrix.needsUpdate = true;
    if (k) shadowsDirty = true;
  }

  // ── plumas negras que caen dando vueltas ──
  function plumas() {
    const tex = canvasTex(32, 96, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.fillStyle = '#121216'; x.beginPath(); x.moveTo(w / 2, 4); x.bezierCurveTo(w * 0.95, h * 0.25, w * 0.85, h * 0.75, w / 2 + 1, h - 10); x.bezierCurveTo(w * 0.2, h * 0.75, w * 0.05, h * 0.3, w / 2, 4); x.fill();
      x.strokeStyle = 'rgba(70,78,98,.55)'; x.lineWidth = 1; for (let i = 0; i < 16; i++) { const y = 12 + i * 4.6; x.beginPath(); x.moveTo(w / 2, y); x.lineTo(w * (i % 2 ? 0.86 : 0.14), y + 7); x.stroke(); }
      x.strokeStyle = '#4a4a52'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(w / 2, 6); x.lineTo(w / 2 + 1, h - 2); x.stroke();
    });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.15), new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.1 }), 40);
    im.count = 0; im.frustumCulled = false; im.castShadow = true; im.visible = false; scene.add(im);
    return { im, L: [] };
  }
  function pluma(p) { if (PLUMAS.L.length >= 40) return; PLUMAS.L.push({ x: p.x, y: p.y, z: p.z, vx: _rnd(-0.3, 0.3), vy: _rnd(-0.2, 0.2), vz: _rnd(-0.3, 0.3), rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: _rnd(-3, 3), wy: _rnd(-2, 2), wz: _rnd(-3, 3), fa: Math.random() * 6, e: 0, v: 99, quieto: false }); }
  function upPlumas(dt, fade) {
    const L = PLUMAS.L; let k = 0;
    for (const o of L) {
      o.e += dt;
      if (!o.quieto) {
        o.vy += -1.4 * dt; const dk = Math.exp(-3 * dt); o.vx *= dk; o.vz *= dk; o.vy *= Math.exp(-2.2 * dt);
        o.x += (o.vx + Math.sin(o.e * 3.1 + o.fa) * 0.32) * dt; o.z += (o.vz + Math.cos(o.e * 2.6 + o.fa) * 0.3) * dt; o.y += o.vy * dt;
        o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
        const suelo = Math.hypot(o.x, o.z) < 4.95 ? TABLE_TOP + 0.004 : FLOOR_Y + 0.01;
        if (o.y <= suelo) { o.y = suelo; o.quieto = true; o.rx = -Math.PI / 2; o.rz = 0; }
      }
      _E.set(o.rx, o.ry, o.rz); _Q.setFromEuler(_E); _P.set(o.x, o.y, o.z); _S.setScalar(fade);
      _M.compose(_P, _Q, _S); PLUMAS.im.setMatrixAt(k++, _M);
    }
    PLUMAS.im.count = k; PLUMAS.im.visible = k > 0 && fade > 0.01; PLUMAS.im.instanceMatrix.needsUpdate = true;
  }

  // ══ el cuervo en 3D ══
  function junta(geos) {
    const pos = [], nor = [];
    for (let g of geos) { g.computeVertexNormals(); if (g.index) g = g.toNonIndexed(); const p = g.getAttribute('position').array, n = g.getAttribute('normal').array; for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return out;
  }
  function geoCuervo() {
    const perfil = [[0, -0.47], [0.03, -0.44], [0.075, -0.34], [0.118, -0.2], [0.132, -0.08], [0.127, 0.04], [0.1, 0.15], [0.084, 0.22], [0.092, 0.29], [0.086, 0.35], [0.066, 0.41], [0.032, 0.448], [0, 0.46]].map(([r, y]) => new THREE.Vector2(r, y));
    const cuerpo = new THREE.LatheGeometry(perfil, 12); cuerpo.rotateX(Math.PI / 2); cuerpo.scale(1, 0.82, 1);
    const p = cuerpo.getAttribute('position'); for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.12) p.setY(i, p.getY(i) + (z - 0.12) * 0.3); if (z < -0.2) p.setY(i, p.getY(i) + (z + 0.2) * -0.08); }
    const pico = new THREE.ConeGeometry(0.04, 0.17, 8); pico.rotateX(Math.PI / 2); pico.rotateX(0.16); pico.translate(0, 0.093, 0.468);
    const sc = new THREE.Shape(); sc.moveTo(-0.045, 0.02); sc.lineTo(0.045, 0.02); sc.lineTo(0.1, -0.25); sc.quadraticCurveTo(0, -0.3, -0.1, -0.25); sc.lineTo(-0.045, 0.02);
    const cola = new THREE.ShapeGeometry(sc, 4); cola.rotateX(Math.PI / 2); cola.rotateX(0.1); cola.translate(0, 0.03, -0.33);
    return junta([cuerpo, pico, cola]);
  }
  function geoAlas() {
    const a1 = new THREE.Shape(); a1.moveTo(0, 0.1); a1.quadraticCurveTo(0.2, 0.165, 0.4, 0.1); a1.lineTo(0.4, -0.165); a1.quadraticCurveTo(0.2, -0.2, 0, -0.12); a1.lineTo(0, 0.1);
    const a2 = new THREE.Shape(), P2 = [[0, 0.1], [0.18, 0.085], [0.33, 0.04], [0.47, -0.005], [0.47, -0.035], [0.36, -0.03], [0.485, -0.06], [0.47, -0.09], [0.35, -0.07], [0.46, -0.12], [0.44, -0.15], [0.33, -0.11], [0.41, -0.18], [0.38, -0.2], [0.29, -0.15], [0.33, -0.22], [0.3, -0.235], [0.22, -0.18], [0.1, -0.19], [0, -0.165]];
    a2.moveTo(P2[0][0], P2[0][1]); P2.slice(1).forEach(([x, y]) => a2.lineTo(x, y)); a2.lineTo(P2[0][0], P2[0][1]);
    const hz = (sh, curva) => { const g = new THREE.ShapeGeometry(sh, 6); g.rotateX(Math.PI / 2); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i); p.setY(i, curva * Math.max(0, 1 - ((z + 0.02) / 0.19) ** 2) * (1 - x * 0.8)); } g.computeVertexNormals(); return g; };
    const L1 = hz(a1, 0.035), L2 = hz(a2, 0.02), R1 = L1.clone(), R2 = L2.clone(); R1.scale(-1, 1, 1); R2.scale(-1, 1, 1);
    return { L1, L2, R1, R2 };
  }
  function geoPatas() {
    const gs = [];
    for (const sx of [-1, 1]) {
      const pata = new THREE.CylinderGeometry(0.009, 0.012, 0.16, 5); pata.translate(sx * 0.045, -0.14, 0.01); gs.push(pata);
      for (const a of [-0.45, 0, 0.45, Math.PI]) { const d = new THREE.BoxGeometry(0.009, 0.007, a === Math.PI ? 0.05 : 0.075); d.translate(0, 0, a === Math.PI ? 0.025 : 0.037); d.rotateY(a); d.translate(sx * 0.045, -0.218, 0.01); gs.push(d); }
    }
    return junta(gs);
  }
  const MAT_CUERVO = () => new THREE.MeshStandardMaterial({ color: lin(0x060608), roughness: 0.8, metalness: 0, envMapIntensity: 0.1, side: THREE.DoubleSide });
  function cuervos() {
    const N = 30, cg = geoCuervo(), A = geoAlas(), mat = MAT_CUERVO();
    const hazIM = g => { const im = new THREE.InstancedMesh(g, mat, N); im.count = 0; im.frustumCulled = false; im.castShadow = true; im.visible = false; scene.add(im); return im; };
    const ims = [hazIM(cg), hazIM(A.L1), hazIM(A.R1), hazIM(A.L2), hazIM(A.R2)];
    // el que se posa: piezas sueltas, con patas y la parte de abajo del pico (para abrirlo al graznar)
    const suelta = g => { const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = true; m.visible = false; m.frustumCulled = false; scene.add(m); return m; };
    const pico2 = new THREE.ConeGeometry(0.03, 0.15, 6); pico2.rotateX(Math.PI / 2); pico2.translate(0, 0, 0.075);
    const posado = { cuerpo: suelta(cg), alas: [suelta(A.L1), suelta(A.R1), suelta(A.L2), suelta(A.R2)], patas: suelta(geoPatas()), pico: suelta(pico2) };
    return { N, ims, posado };
  }
  // pose de las alas: vuelo (fase y amplitud del aleteo) mezclada con alas plegadas (pl 0..1)
  function pose(fase, A, pl) {
    const s = Math.sin(fase), c = Math.cos(fase), s2 = Math.sin(fase - 0.9);
    const v = { hx: 0.085, fl: 0.12 + A * 0.85 * s, sw: 0.05 + A * 0.22 * (0.5 - 0.5 * s), tw: A * 0.22 * c, s1: 1, fl2: A * 0.45 * s2 - 0.04, sw2: 0.1 + A * 0.35 * (0.5 - 0.5 * Math.sin(fase - 0.5)), tw2: 0, s2: 1, s2c: 1 };
    if (pl > 0) { const P = { hx: 0.118, fl: -0.08, sw: 1.48, tw: -1.32, s1: 0.75, fl2: 0, sw2: 0.02, tw2: 0, s2: 0.45, s2c: 0.85 }; for (const k in P) v[k] += (P[k] - v[k]) * pl; }
    return v;
  }
  const _Mt = new THREE.Matrix4(), _Mr = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
  function matCuerpo(out, p, f, roll, esc) {
    _z.copy(f).normalize(); _x.crossVectors(UP, _z); if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), x0 = _x.clone(); _x.multiplyScalar(c).addScaledVector(_y, -s); _y.multiplyScalar(c).addScaledVector(x0, s); }
    out.makeBasis(_x, _y, _z); out.scale(_S.setScalar(esc)); out.setPosition(p); return out;
  }
  function matAlas(Mb, v, m, o1, o2) {
    o1.copy(Mb).multiply(_Mt.makeTranslation(m * v.hx, 0.05, 0.09)).multiply(_Mr.makeRotationY(m * v.sw)).multiply(_Mr.makeRotationZ(m * v.fl)).multiply(_Mr.makeRotationX(v.tw));
    o2.copy(o1).multiply(_Mt.makeTranslation(m * 0.4 * v.s1, 0, 0)).multiply(_Mr.makeRotationY(m * v.sw2)).multiply(_Mr.makeRotationZ(m * v.fl2)).multiply(_Mr.makeRotationX(v.tw2)).multiply(_Mt.makeScale(v.s2, 1, v.s2c));
    o1.multiply(_Mt.makeScale(v.s1, 1, 1));
  }
  const _Mb = new THREE.Matrix4(), _W = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()];
  function dibujaCuervo(i, p, f, roll, esc, v) {
    matCuerpo(_Mb, p, f, roll, esc); const [b, l1, r1, l2, r2] = CUERVOS.ims;
    b.setMatrixAt(i, _Mb); matAlas(_Mb, v, 1, _W[0], _W[1]); matAlas(_Mb, v, -1, _W[2], _W[3]);
    l1.setMatrixAt(i, _W[0]); l2.setMatrixAt(i, _W[1]); r1.setMatrixAt(i, _W[2]); r2.setMatrixAt(i, _W[3]);
  }

  function init() {
    if (listo) return; listo = true;
    U.uN.value = texRuido();
    FUEGO = instancias(700, VS_NUBE, FS_FUEGO, { aditivo: true, orden: 10, col: true });
    HUMO = instancias(360, VS_NUBE, FS_HUMO, { aditivo: false, orden: 9.5, col: true });
    LLAMA = instancias(160, VS_LLAMA, FS_LLAMA, { aditivo: true, orden: 10.5 });
    const texBrillo = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); [[0, 1], [0.18, 0.72], [0.38, 0.36], [0.6, 0.12], [0.8, 0.03], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, w, h); }, { srgb: false });
    BRILLO = instancias(80, VS_DECAL, FS_BRILLO, { aditivo: true, orden: 7, col: true, uniforms: { uMap: { value: texBrillo } } });
    const texMarca = canvasTex(128, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const r = _rnd(10, 34), a = Math.random() * 6.28, d = _rnd(0, 30), cx = w / 2 + Math.cos(a) * d, cy = h / 2 + Math.sin(a) * d, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.45, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    }, { srgb: false });
    MARCA = instancias(80, VS_DECAL, FS_MARCA, { aditivo: false, orden: 5, col: true, uniforms: { uMap: { value: texMarca } } });
    VELO = velo(); ESC = cascotes(); PLUMAS = plumas(); CUERVOS = cuervos(); POSADO = CUERVOS.posado;
  }

  // ══ control de cada celebración: avanza los sistemas con el reloj de la fiesta y lo limpia todo al acabar ══
  let CTL = null;
  function limpia() {
    for (const S of [FUEGO, HUMO, LLAMA, BRILLO, MARCA]) { S.L.length = 0; fija(S, 0); }
    ESC.L.length = 0; ESC.im.count = 0; ESC.im.visible = false; PLUMAS.L.length = 0; PLUMAS.im.count = 0; PLUMAS.im.visible = false;
    CUERVOS.ims.forEach(im => { im.count = 0; im.visible = false; }); Object.values(POSADO).forEach(m => [].concat(m).forEach(x => { x.visible = false; }));
    oscurece(0); shadowsDirty = true;
  }
  function control(dur) {
    if (CTL) { const v = FI.VIVOS.indexOf(CTL); if (v >= 0) FI.VIVOS.splice(v, 1); CTL = null; }
    limpia();
    const c = {
      edad: 0, dur, tick: null, oscuro: null,
      paso(dt, t) {
        U.uT.value += dt;
        if (c.tick) c.tick(dt, t);
        upNube(FUEGO, dt, true); upNube(HUMO, dt, false); upLlamas(); upManchas(BRILLO); upManchas(MARCA); upCascotes(dt);
        if (c.oscuro) { const [a, col] = c.oscuro(t); oscurece(a, col); }
        return t < dur;
      },
      fin() { if (CTL === c) CTL = null; limpia(); },
    };
    FI.VIVOS.push(c); CTL = c; return c;
  }

  // ══════════ EXPLOSIÓN ══════════
  function bolaDeFuego(P, s, k) {
    const n = Math.round(80 * s * k);
    for (let i = 0; i < n; i++) {
      const d = esfera(); d.y = Math.abs(d.y) * 0.8 + 0.15; d.normalize(); const v = _rnd(2.4, 6) * s, r0 = _rnd(0, 0.25) * s;
      fuego({ x: P.x + d.x * r0, y: P.y + d.y * r0, z: P.z + d.z * r0, vx: d.x * v, vy: d.y * v + _rnd(0.5, 1.5), vz: d.z * v, dr: _rnd(2.8, 4), by: _rnd(0.8, 1.7), v: _rnd(1.0, 2.1) * Math.sqrt(s), s0: _rnd(0.35, 0.6) * s, s1: _rnd(1.3, 2.3) * s, h: _rnd(1.0, 1.35), hp: 1.25 });
    }
    for (let i = 0; i < Math.round(10 * s); i++) { const d = esfera(); fuego({ x: P.x + d.x * 0.1, y: P.y + Math.abs(d.y) * 0.15, z: P.z + d.z * 0.1, vx: d.x * 0.8, vy: 0.6, vz: d.z * 0.8, dr: 3, by: 0.5, v: 0.5, s0: 0.8 * s, s1: 2.6 * s, h: 1.6, hp: 1.6 }); }
    for (let i = 0; i < Math.round(55 * s * k); i++) FI.en(_rnd(0.06, 0.4), () => {
      const d = esfera(); d.y = Math.abs(d.y) * 0.7 + 0.25; d.normalize(); const r0 = _rnd(0.3, 0.9) * s, v = _rnd(1, 2.6) * s, g = _rnd(0.1, 0.15);
      humo({ x: P.x + d.x * r0, y: P.y + d.y * r0, z: P.z + d.z * r0, vx: d.x * v, vy: d.y * v + _rnd(0.4, 1), vz: d.z * v, dr: 2.2, by: 0.55, v: _rnd(2.8, 4.2), s0: 0.7 * s, s1: _rnd(2.2, 3.2) * s, c0: [0.62, 0.3, 0.12], c1: [g, g * 0.92, g * 0.85], a: _rnd(0.7, 0.9), lk: 3.5 });
    });
    for (let i = 0; i < Math.round(26 * s * k); i++) {
      const a = i / Math.round(26 * s * k) * Math.PI * 2 + _rnd(-0.1, 0.1), v = _rnd(3, 5) * s;
      humo({ x: P.x + Math.cos(a) * 0.5 * s, y: TABLE_TOP + 0.15, z: P.z + Math.sin(a) * 0.5 * s, vx: Math.cos(a) * v, vy: 0.2, vz: Math.sin(a) * v, dr: 2.6, by: 0.15, v: _rnd(1.6, 2.4), s0: 0.4 * s, s1: 1.4 * s, c0: [0.4, 0.34, 0.28], c1: [0.33, 0.29, 0.25], a: 0.5, y0: TABLE_TOP + 0.12 });
    }
    const cols = [0xffffff, 0xfff0b0, 0xffc860, 0xff8a30];
    for (let i = 0; i < Math.round(220 * s * k); i++) { const d = esfera(); d.y = Math.abs(d.y) * 0.9 + 0.1; FI.chispa(P, d.multiplyScalar(_rnd(3, 9) * s), cols[i % 4], _rnd(0.06, 0.12), _rnd(0.5, 1.5), -7, 0.9, i % 3 === 0 ? 1 : 0); }
    for (let i = 0; i < Math.round(50 * s * k); i++) FI.chispa(P.clone().add(esfera().multiplyScalar(_rnd(0.2, 1) * s)), new THREE.Vector3(_rnd(-0.6, 0.6), _rnd(0.4, 1.6), _rnd(-0.6, 0.6)), i % 2 ? 0xff7a28 : 0xffb050, 0.07, _rnd(1.8, 3), 0.3, 1.1, 1);
  }
  function _explosion(B) {
    init(); const k = bajo() ? 0.6 : 1, KV = lejos(0.45), C = new THREE.Vector3(0, TABLE_TOP, 0), P = C.clone().setY(TABLE_TOP + 0.35 * KV), T0 = 0.55;
    const ctl = control(5.6);
    let tCol = -1;
    ctl.oscuro = t => [t < T0 ? 0.3 * (t / T0) : t < T0 + 0.12 ? 0 : 0.34 * sm(T0 + 0.12, T0 + 0.6, t) * (1 - sm(3.6, 5.4, t)), [0.02, 0.01, 0.005]];
    ctl.tick = (dt, t) => {
      if (t < T0) {   // la carga: un núcleo que brilla y late, y chispas que se meten hacia dentro
        const q = t / T0, pul = 0.8 + 0.2 * Math.sin(t * 40);
        fuego({ x: P.x, y: P.y, z: P.z, vx: 0, vy: 0, vz: 0, v: 0.12, s0: (0.15 + q * 0.75) * pul, s1: (0.2 + q * 0.9) * pul, h: 1.25, hp: 0.6 });
        for (let i = 0; i < 3; i++) { const d = esfera(), r = _rnd(0.9, 1.5); FI.chispa(P.clone().addScaledVector(d, r), d.clone().multiplyScalar(-r / 0.26), 0xffe0a0, 0.06, 0.25, 0, 0, 1); }
        if (Math.random() < 0.3) addTrauma(0.04);
      }
      if (tCol >= 0 && t - tCol < 1.1 && Math.random() < 0.9) {   // la columna que sube detrás de la bola
        const e = (t - tCol) / 1.1;
        fuego({ x: P.x + _rnd(-0.15, 0.15), y: P.y + 0.1, z: P.z + _rnd(-0.15, 0.15), vx: _rnd(-0.2, 0.2), vy: _rnd(2.2, 3.2), vz: _rnd(-0.2, 0.2), dr: 1.5, by: 1, v: _rnd(0.7, 1.1), s0: 0.4, s1: 1.1, h: 0.95 * (1 - e) + 0.3, hp: 1.4 });
        if (Math.random() < 0.5) humo({ x: P.x + _rnd(-0.2, 0.2), y: P.y + 0.3, z: P.z + _rnd(-0.2, 0.2), vx: _rnd(-0.3, 0.3), vy: _rnd(1.4, 2), vz: _rnd(-0.3, 0.3), dr: 1.2, by: 0.3, v: _rnd(2.6, 3.4), s0: 0.6, s1: 2.3, c0: [0.5, 0.25, 0.1], c1: [0.12, 0.11, 0.1], a: 0.75 });
      }
    };
    const br = brillo(C.x, C.z, 4.6, [1, 0.4, 0.1]), mc = marca(C.x, C.z, 3.4);
    const luces = { edad: 0, paso(dt, t) { if (tCol < 0) return true; const e = t; br.a = 0.75 * Math.exp(-e * 1.5) * (0.85 + 0.15 * Math.sin(e * 30)); mc.a = 0.85 * sm(0, 0.15, e) * (1 - sm(4.1, 4.9, e)); return e < 5; } };
    _ok(() => sfx.whoosh());
    FI.en(T0, () => {
      tCol = ctl.edad; luces.edad = 0; FI.VIVOS.push(luces);
      _ok(() => (sfx.explosion50 ? sfx.explosion50(1) : sfx.boom(1)));
      _destello(); fxFlash(P.clone().setY(1), 0xfff2d0, 7, 0.55); FI.fogonazo(P.clone().setY(1.3), 0xffa050, 18); addTrauma(1);
      fxRing(new THREE.Vector3(C.x, TABLE_TOP + 0.02, C.z), 0xffd8a0, 6, 0.8, 0.05);
      fxRing(P.clone().setY(0.9), 0xfff0e0, 3.4, 0.42, 0.035, true);
      bolaDeFuego(P, KV, k);
      for (let i = 0; i < Math.round(38 * k); i++) {
        const a = Math.random() * Math.PI * 2, h = _rnd(1.5, 4.6), s = _rnd(0.6, 1.7);
        ESC.L.push({ id: i, x: P.x + Math.cos(a) * 0.2, y: P.y, z: P.z + Math.sin(a) * 0.2, vx: Math.cos(a) * h, vy: _rnd(2.5, 7), vz: Math.sin(a) * h, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: _rnd(-12, 12), wy: _rnd(-8, 8), wz: _rnd(-12, 12), s, sx: _rnd(0.7, 1.3), sy: _rnd(0.5, 1), sz: _rnd(0.7, 1.4), e: 0, v: _rnd(4.3, 4.9), botes: 0, arde: i < 14 * k, ta: _rnd(0.5, 0.9) });
      }
    });
    const secundaria = (Q, s, r) => {
      _ok(() => (sfx.explosion50 ? sfx.explosion50(0.55, r) : sfx.boom(0.5)));
      fxFlash(Q.clone().setY(0.6), 0xffe0b0, 3.6, 0.35); FI.fogonazo(Q.clone().setY(0.9), 0xff9040, 9); addTrauma(0.4);
      bolaDeFuego(Q, s, k);
      const b2 = brillo(Q.x, Q.z, 2.4, [1, 0.38, 0.08]), m2 = marca(Q.x, Q.z, 1.6);
      FI.VIVOS.push({ edad: 0, paso(dt, e) { b2.a = 0.6 * Math.exp(-e * 2); m2.a = 0.8 * sm(0, 0.15, e) * (1 - sm(3.2, 4, e)); return e < 4.1; } });
    };
    FI.en(T0 + 0.75, () => secundaria(C.clone().addScaledVector(B.r, -1.75).addScaledVector(B.fx, 0.55).setY(TABLE_TOP + 0.25), 0.5 * KV, 1.15));
    FI.en(T0 + 1.0, () => secundaria(C.clone().addScaledVector(B.r, 1.6).addScaledVector(B.fx, -0.45).setY(TABLE_TOP + 0.25), 0.45 * KV, 1.3));
    return 5.4;
  }

  // ══════════ MESA EN LLAMAS: de ascuas a una gran llama ══════════
  function _llamas(B) {
    init(); const k = bajo() ? 0.65 : 1, ctl = control(7.1), KV = lejos(0.3);
    const semillas = [0, 1, 2].map(i => { const a = i * 2.1 + _rnd(-0.4, 0.4), r = _rnd(0.9, 2.6); return [Math.cos(a) * r, Math.sin(a) * r]; });
    semillas[0] = [B.fx.x * -1.6 + _rnd(-0.4, 0.4), B.fx.z * -1.6 + _rnd(-0.4, 0.4)];   // una cerca de ti, para que se vea prender
    const focos = [], nf = Math.round(38 * k);
    const foco = (x, z, o) => {
      const f = Object.assign({ x, z, ph: Math.random() * 6.28, w1: _rnd(7, 11), w2: _rnd(3, 5) }, o);
      f.q = [];
      const nq = f.grande ? 3 : (Math.random() < 0.5 ? 3 : 2);
      for (let j = 0; j < nq; j++) { const q = { x, y: TABLE_TOP + 0.01, z, w: 0, h: 0, I: 0, sd: Math.random(), ws: j ? _rnd(0.55, 0.75) : 1, hs: j ? _rnd(0.6, 0.85) : 1, ox: j ? _rnd(-0.14, 0.14) * (f.grande ? 2.5 : 1) : 0, oz: j ? _rnd(-0.14, 0.14) * (f.grande ? 2.5 : 1) : 0 }; q.x += q.ox; q.z += q.oz; LLAMA.L.push(q); f.q.push(q); }
      f.gl = brillo(x, z, 0, [1, 0.5, 0.15]); f.mc = marca(x, z, 0);
      focos.push(f); return f;
    };
    for (let i = 0; i < nf; i++) {
      const a = Math.random() * Math.PI * 2, r = 4.1 * Math.sqrt(Math.random()), x = Math.cos(a) * r, z = Math.sin(a) * r;
      const d = Math.min(...semillas.map(([sx, sz]) => Math.hypot(x - sx, z - sz)));
      const H = _rnd(0.45, 1.05) * KV;
      foco(x, z, { t0: cl(0.35 + d * 0.42 + _rnd(0, 0.3), 0.35, 2.7), dc: _rnd(1, 1.4), H, W: H * _rnd(0.62, 0.88), tf: _rnd(5, 5.7), da: _rnd(0.9, 1.3) });
    }
    for (let i = 0; i < (bajo() ? 5 : 7); i++) {
      const a = i / 7 * Math.PI * 2 + _rnd(-0.3, 0.3), r = i ? _rnd(0.5, 1.35) : 0, H = _rnd(2.1, 3.0) * KV;
      foco(Math.cos(a) * r, Math.sin(a) * r, { grande: true, t0: 2.85 + _rnd(0, 0.25), dc: 0.45, H, W: H * _rnd(0.48, 0.58), tf: _rnd(4.9, 5.4), da: 1.1 });
    }
    let nivelS = 0;
    const maxN = focos.reduce((s, f) => s + f.H * f.W, 0) || 1;
    ctl.oscuro = t => [0.55 * Math.min(1, nivelS) * (1 - sm(6.2, 7, t)), [0.035, 0.012, 0]];
    ctl.tick = (dt, t) => {
      let nivel = 0;
      for (const f of focos) {
        const asc = sm(f.t0 - 0.6, f.t0, t) * (1 - sm(f.tf + f.da, f.tf + f.da + 0.9, t));
        const cre = sm(f.t0, f.t0 + f.dc, t), apaga = 1 - sm(f.tf, f.tf + f.da, t);
        const gran = f.grande ? 1 : 1 + 0.75 * sm(2.9, 3.4, t) * (1 - sm(4.7, 5.5, t)) * (1 - Math.min(1, Math.hypot(f.x, f.z) / 6));
        const fl = 0.86 + 0.14 * Math.sin(t * f.w1 + f.ph) * Math.sin(t * f.w2 + f.ph * 2);
        const I = cre * apaga, h = f.H * cre * gran * apaga * fl, w = f.W * Math.sqrt(cre) * Math.sqrt(gran) * (0.7 + 0.3 * apaga);
        f.q.forEach(q => { q.h = h * q.hs; q.w = w * q.ws; q.I = I * (q.hs < 1 ? 1.1 : 1); });
        f.gl.s = (0.55 + (f.W * 2 + 0.2) * cre) * (f.grande ? 1.5 : 1); f.gl.a = (0.45 * asc * (1 - 0.5 * I) + (f.grande ? 0.55 : 0.38) * I) * fl;
        f.gl.c[0] = 1; f.gl.c[1] = 0.16 + 0.2 * I; f.gl.c[2] = 0.03 + 0.05 * I;
        f.mc.s = f.W * 2.4 * (0.4 + 0.6 * cre) * (f.grande ? 1.2 : 1); f.mc.a = 0.8 * Math.max(asc * 0.35, cre) * (1 - sm(6.1, 6.9, t));
        nivel += I * f.H * f.W * gran;
        // brasas que laten antes de prender (y quedan al apagarse), ascuas que saltan y humo de las llamas grandes
        if (asc > 0.05 && I < 0.85 && !f.grande && Math.random() < dt * 9) fuego({ x: f.x + _rnd(-0.12, 0.12), y: TABLE_TOP + 0.05, z: f.z + _rnd(-0.12, 0.12), vx: 0, vy: 0.12, vz: 0, dr: 2, by: 0.1, v: _rnd(0.35, 0.6), s0: _rnd(0.1, 0.18), s1: _rnd(0.2, 0.32), h: _rnd(0.38, 0.6) * asc + 0.1, hp: 0.8, a: 0.9 });
        if (asc > 0.05 && Math.random() < dt * (f.grande ? 30 : 3 + 6 * I)) FI.chispa(new THREE.Vector3(f.x + _rnd(-0.1, 0.1) * f.W * 2, TABLE_TOP + 0.05 + Math.random() * h * 0.6, f.z + _rnd(-0.1, 0.1) * f.W * 2), new THREE.Vector3(_rnd(-0.35, 0.35), _rnd(0.6, 2.2) * (0.5 + I), _rnd(-0.35, 0.35)), [0xffb050, 0xff7a28, 0xffd890][Math.floor(Math.random() * 3)], _rnd(0.05, 0.09), _rnd(1, 2.2), 0.5, 0.6, 1);
        if (I > 0.3 && Math.random() < dt * (f.grande ? 6 : 0.7)) { const g = _rnd(0.08, 0.12); humo({ x: f.x + _rnd(-0.1, 0.1), y: TABLE_TOP + h * 0.8, z: f.z + _rnd(-0.1, 0.1), vx: _rnd(-0.15, 0.15), vy: _rnd(0.9, 1.5), vz: _rnd(-0.15, 0.15), dr: 0.8, by: 0.35, v: _rnd(2.2, 3.2), s0: 0.25 * f.W + 0.1, s1: f.W * 1.6 + 0.6, c0: [0.4, 0.2, 0.08], c1: [g, g * 0.95, g * 0.9], a: f.grande ? 0.6 : 0.4, lk: 2, y0: TABLE_TOP + 0.3 }); }
      }
      const n = nivel / maxN; nivelS += (n - nivelS) * Math.min(1, dt * 5);
      if (n > 0.01) FI.fogonazo(new THREE.Vector3(0, TABLE_TOP + 1.3, 0), 0xff8a3a, Math.min(9, 1 + n * 9) * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7)));
      if (n > 0.2) shadowsDirty = true;
    };
    _ok(() => sfx.fuego50 && sfx.fuego50());
    FI.en(3.0, () => {   // la gran llama: todo prende de golpe
      addTrauma(0.32); fxFlash(new THREE.Vector3(0, TABLE_TOP + 1.1, 0), 0xffb060, 4.2, 0.5); _ok(() => sfx.whoosh());
      for (let i = 0; i < Math.round(45 * k); i++) { const a = Math.random() * 6.28, r = _rnd(0, 1.3); fuego({ x: Math.cos(a) * r, y: TABLE_TOP + 0.2, z: Math.sin(a) * r, vx: Math.cos(a) * _rnd(0.2, 0.8), vy: _rnd(2, 3.6), vz: Math.sin(a) * _rnd(0.2, 0.8), dr: 1.6, by: 0.8, v: _rnd(0.8, 1.35), s0: _rnd(0.4, 0.7), s1: _rnd(1.2, 1.9), h: _rnd(0.85, 1.1), hp: 1.3 }); }
      for (let i = 0; i < Math.round(130 * k); i++) FI.chispa(new THREE.Vector3(_rnd(-1, 1), TABLE_TOP + _rnd(0.2, 1.2), _rnd(-1, 1)), new THREE.Vector3(_rnd(-1.4, 1.4), _rnd(2, 5), _rnd(-1.4, 1.4)), i % 3 ? 0xffb050 : 0xffe0a0, _rnd(0.06, 0.1), _rnd(1.2, 2.4), 0.2, 0.7, 1);
    });
    return 7;
  }

  // ══════════ CUERVOS ══════════
  function _cuervos(B) {
    init(); const ctl = control(6.4), n = bajo() ? 16 : 26, ESCL = 0.8 * lejos(0.35), ESCP = 0.95 * lejos(0.45), C = new THREE.Vector3(0, 0, 0);
    const D = Math.hypot(B.p.x, B.p.z), haciaMi = B.fx.clone().negate();
    const bandada = [];
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1;
      bandada.push({
        tIn: _rnd(0, 1.1), tOut: _rnd(3.7, 4.9), R: _rnd(1.4, 3.4), H: _rnd(0.85, 2.3), w: _rnd(0.85, 1.25), th0: Math.random() * 6.28, bf: _rnd(0.6, 1.1), bp: Math.random() * 6.28,
        S: C.clone().addScaledVector(B.r, lado * _rnd(7, 9.5)).addScaledVector(B.fx, _rnd(-1.5, 4)).setY(_rnd(1.8, 3.6)),
        E: C.clone().addScaledVector(B.fx, _rnd(8, 12)).addScaledVector(B.r, _rnd(-6, 6)).setY(_rnd(4, 6.5)),
        fr: _rnd(3.2, 4.2), fa: Math.random() * 6.28, A: 1, roll: 0, psi: null, gp: Math.random() * 6.28, f: new THREE.Vector3(0, 0, 1),
      });
    }
    const orbita = (c, t, out) => { const th = c.th0 + c.w * t, r = c.R * (1 + 0.12 * Math.sin(t * 0.8 + c.bp)); return out.set(Math.cos(th) * r, c.H + 0.25 * Math.sin(t * c.bf + c.bp), Math.sin(th) * r); };
    const _o = new THREE.Vector3(), _o2 = new THREE.Vector3();
    const posB = (c, t, out) => {
      orbita(c, t, out);
      const a = sm(0, 1, (t - c.tIn) / 1.5), b = sm(0, 1, (t - c.tOut) / 1.6);
      if (a < 1) out.lerpVectors(c.S, out, a);
      if (b > 0) out.lerp(c.E, b);
      return out;
    };
    // dos que pasan rozándote, por un lado y por el otro
    const pasadas = [[1.25, 1], [3.45, -1]].map(([t0, s]) => ({
      t0, dur: 1.35, fr: 5, fa: 0, A: 1, roll: 0, psi: null, f: new THREE.Vector3(0, 0, 1),
      curva: new THREE.CatmullRomCurve3([
        C.clone().addScaledVector(B.fx, 6).addScaledVector(B.r, s * 2.2).setY(2.6),
        C.clone().addScaledVector(B.r, s * 0.8).setY(1.7),
        B.p.clone().addScaledVector(B.r, s * 1.25).addScaledVector(B.fx, 0.7).add(new THREE.Vector3(0, -0.45, 0)),
        B.p.clone().addScaledVector(B.r, s * 2.6).addScaledVector(B.fx, -3).add(new THREE.Vector3(0, 0.6, 0)),
      ]),
    }));
    // el que se posa delante de ti
    const rL = cl(D - 2.7, 1.8, 3.4), PL = C.clone().addScaledVector(haciaMi, rL).setY(TABLE_TOP + 0.22 * ESCP);
    const lander = {
      llega: new THREE.CatmullRomCurve3([C.clone().addScaledVector(B.r, 7.5).addScaledVector(B.fx, 1).setY(3.2), PL.clone().addScaledVector(B.r, 2.1).addScaledVector(B.fx, 0.8).setY(1.5), PL.clone().addScaledVector(B.r, 0.35).setY(PL.y + 0.32), PL.clone()]),
      vete: new THREE.CatmullRomCurve3([PL.clone(), PL.clone().addScaledVector(B.fx, 0.6).setY(PL.y + 0.5), C.clone().addScaledVector(B.r, -1.5).addScaledVector(B.fx, 2).setY(2.4), C.clone().addScaledVector(B.fx, 9).addScaledVector(B.r, -3).setY(5.5)]),
      fa: 0, yaw: 0,
    };
    const T_L0 = 1.5, T_L1 = 2.75, T_V = 4.8, T_V1 = 6.1;
    const caw = [3.05, 4.05];
    const panDe = p => { const v = p.clone().project(cam); return cl(v.x, -1, 1); };
    const ctlVuelo = (c, f, dt, gl) => {
      const psi = Math.atan2(f.x, f.z);
      if (c.psi != null) { let d = psi - c.psi; d = Math.atan2(Math.sin(d), Math.cos(d)); const obj = cl(d / Math.max(dt, 1e-3) * 0.32, -0.85, 0.85); c.roll += (obj - c.roll) * Math.min(1, dt * 6); }
      c.psi = psi;
      c.A += ((gl ? 0.1 : 1) - c.A) * Math.min(1, dt * 4);
      c.fa += dt * Math.PI * 2 * c.fr * (c.A > 0.5 ? 1 : 0.55);
    };
    const _v = new THREE.Vector3(), _f = new THREE.Vector3();
    ctl.oscuro = t => [0.42 * sm(0, 0.6, t) * (1 - sm(5.3, 6.3, t)), [0.015, 0.02, 0.045]];
    ctl.tick = (dt, t) => {
      const [bIM, ...wIM] = CUERVOS.ims; let i = 0;
      for (const c of bandada) {
        if (t < c.tIn || t > c.tOut + 1.6) continue;
        posB(c, t, _o); posB(c, t + 0.03, _o2); _f.subVectors(_o2, _o); if (_f.lengthSq() > 1e-8) c.f.copy(_f.normalize());
        const enOrbita = t > c.tIn + 1.4 && t < c.tOut, gl = enOrbita && Math.sin(t * 0.9 + c.gp * 5) > 0.3 && c.f.y < 0.05;
        ctlVuelo(c, c.f, dt, gl);
        dibujaCuervo(i++, _o.setY(_o.y - c.A * 0.02 * Math.sin(c.fa)), c.f, c.roll, ESCL, pose(c.fa, c.A, 0));
        if (Math.random() < dt * 0.12) pluma(_o);
      }
      for (const c of pasadas) {
        const u = (t - c.t0) / c.dur; if (u < 0 || u > 1) continue;
        c.curva.getPointAt(u, _o); c.curva.getPointAt(Math.min(1, u + 0.01), _o2); _f.subVectors(_o2, _o); if (_f.lengthSq() > 1e-8) c.f.copy(_f.normalize());
        ctlVuelo(c, c.f, dt, false); dibujaCuervo(i++, _o, c.f, c.roll, ESCL, pose(c.fa, c.A, 0));
      }
      [bIM, ...wIM].forEach(im => { im.count = i; im.visible = i > 0; im.instanceMatrix.needsUpdate = true; });
      // el que se posa
      const L = lander, vis = t >= T_L0 && t < T_V1; let p = _v, f = _f, pl = 0, A = 1, roll = 0, fr = 4.2, pata = 0, abre = 0, cabeceo = 0;
      if (vis) {
        if (t < T_L1) {
          const x = (t - T_L0) / (T_L1 - T_L0), u = 1 - (1 - x) * (1 - x);
          L.llega.getPointAt(u, p); L.llega.getTangentAt(Math.min(0.999, u), f); f.y *= 0.4; f.normalize();
          const fl = sm(0.72, 1, x); fr = 4 + fl * 3; A = 1; pata = sm(0.55, 0.9, x); cabeceo = fl * 0.55; L.yaw = Math.atan2(f.x, f.z);
        } else if (t < T_V) {
          const e = t - T_L1, mira = Math.atan2(haciaMi.x, haciaMi.z) + (t < 3.7 ? 1.15 : 0.6);
          L.yaw += Math.atan2(Math.sin(mira - L.yaw), Math.cos(mira - L.yaw)) * Math.min(1, dt * (e < 0.3 ? 2.5 : 7));
          p.copy(PL); pata = 1; A = 0; pl = sm(0, 0.35, e);
          if (t > 3.55 && t < 3.85) { p.y += Math.sin((t - 3.55) / 0.3 * Math.PI) * 0.13; pl = Math.min(pl, 0.72); }
          for (const tc of caw) { const d = t - tc; if (d > -0.08 && d < 0.5) { const g = sm(-0.08, 0.04, d) * (1 - sm(0.3, 0.5, d)); abre = Math.max(abre, g * 0.5); cabeceo = Math.min(cabeceo, -0.45 * g); pl = Math.min(pl, 1 - 0.1 * g); } }
          cabeceo += 0.3 * sm(0, 0.3, e) + 0.05 * Math.sin(t * 2.3);
          f.set(Math.sin(L.yaw), 0, Math.cos(L.yaw));
        } else {
          const x = (t - T_V) / (T_V1 - T_V), u = x * x;
          L.vete.getPointAt(u, p); L.vete.getTangentAt(Math.max(0.001, u), f);
          const yawV = Math.atan2(f.x, f.z); L.yaw += Math.atan2(Math.sin(yawV - L.yaw), Math.cos(yawV - L.yaw)) * Math.min(1, dt * 5);
          f.set(Math.sin(L.yaw), f.y * 0.5, Math.cos(L.yaw)).normalize();
          pl = 1 - sm(0, 0.12, x); A = 1; fr = 5; pata = 1 - sm(0.15, 0.35, x); cabeceo = 0.3 * (1 - sm(0, 0.3, x));
        }
        L.fa += dt * Math.PI * 2 * fr;
        if (cabeceo) { f.y += cabeceo; f.normalize(); }
        matCuerpo(_Mb, p, f, roll, ESCP); POSADO.cuerpo.matrix.copy(_Mb);
        const v = pose(L.fa, A, pl);
        matAlas(_Mb, v, 1, POSADO.alas[0].matrix, POSADO.alas[2].matrix); matAlas(_Mb, v, -1, POSADO.alas[1].matrix, POSADO.alas[3].matrix);
        POSADO.patas.matrix.copy(_Mb).multiply(_Mt.makeTranslation(0, 0.1 * (1 - pata), 0)).multiply(_Mr.makeScale(1, Math.max(0.05, pata), 1));
        POSADO.pico.matrix.copy(_Mb).multiply(_Mt.makeTranslation(0, 0.07, 0.385)).multiply(_Mr.makeRotationX(0.12 + abre));
      }
      POSADO.patas.visible = vis && pata > 0.05; POSADO.cuerpo.visible = POSADO.pico.visible = vis; POSADO.alas.forEach(m => { m.visible = vis; m.matrixWorldNeedsUpdate = true; });
      [POSADO.cuerpo, POSADO.pico, POSADO.patas].forEach(m => { m.matrixWorldNeedsUpdate = true; });
      upPlumas(dt, 1 - sm(5.6, 6.3, t));
      shadowsDirty = true;
    };
    // sonido: aleteo de la bandada, graznidos sueltos y los del que se posa
    _ok(() => sfx.cuervos50 && sfx.cuervos50());
    [0.25, 0.7, 1.25, 1.9, 2.45, 3.4, 4.5, 5.1].forEach((tc, j) => FI.en(tc, () => _ok(() => sfx.graznido50 && sfx.graznido50(_rnd(-0.9, 0.9), _rnd(0.18, 0.34)))));
    caw.forEach(tc => FI.en(tc - 0.03, () => _ok(() => sfx.graznido50 && sfx.graznido50(panDe(PL), 0.75))));
    pasadas.forEach(c => FI.en(c.t0 + c.dur * 0.55, () => _ok(() => sfx.whoosh())));
    FI.en(T_V, () => { for (let j = 0; j < 3; j++) pluma(PL.clone().setY(PL.y + 0.15)); _ok(() => sfx.whoosh()); });
    return 6.3;
  }

  // para las pruebas: qué hay vivo ahora mismo
  function estado() {
    if (!listo) return null;
    return { ctl: !!CTL, fuego: FUEGO.L.length, humo: HUMO.L.length, llamas: LLAMA.L.filter(o => o.h > 0.01 && o.I > 0.01).length, tamLlamas: +LLAMA.L.reduce((t, o) => t + (o.I > 0.01 ? o.h * o.w * o.I : 0), 0).toFixed(2), brillo: BRILLO.L.filter(o => o.a > 0.003).length, marcas: MARCA.L.filter(o => o.a > 0.003).length,
      cascotes: ESC.L.length, cuervos: CUERVOS.ims[0].visible ? CUERVOS.ims[0].count : 0, posado: POSADO.cuerpo.visible, posadoEn: POSADO.cuerpo.visible ? new THREE.Vector3().setFromMatrixPosition(POSADO.cuerpo.matrix).project(cam).toArray().map(v => +v.toFixed(2)) : null, patas: POSADO.patas.visible, plumas: PLUMAS.im.visible ? PLUMAS.L.length : 0, velo: VELO.visible ? +VELO.material.uniforms.uA.value.toFixed(2) : 0 };
  }
  return { explosion: _explosion, llamas: _llamas, cuervos: _cuervos, init, estado, oscurece: (a, c) => { init(); oscurece(a, c); }, get CTL() { return CTL; } };
})();
window.V50 = V50;

// ── premios: las tres celebraciones nuevas (SUPOSICIÓN: precio y forma de conseguirlas) ──
Object.assign(CELEBRACIONES, {
  explosion: { nombre: 'Explosión', desc: 'Una explosión enorme en mitad de la mesa', precio: 500, cond: [C9.ia(10)], emoji: '💥' },
  llamas: { nombre: 'Mesa en llamas', desc: 'De unas ascuas a una gran llama', precio: 600, cond: [C9.cap('c10')], emoji: '🔥' },
  cuervos: { nombre: 'Cuervos', desc: 'Una bandada cruza la mesa y uno se posa', precio: 500, cond: [C9.legend(10)], emoji: '🐦‍⬛' },
});
['explosion', 'llamas', 'cuervos'].forEach(k => { const c = CELEBRACIONES[k], x = { id: 'ce_' + k, tipo: 'celebracion', ref: k, nombre: c.nombre, desc: c.desc, gratis: false, precio: c.precio, cond: c.cond }; if (!PREMIO[x.id]) { PREMIOS.push(x); PREMIO[x.id] = x; } });

// ── lanzador: las nuevas van por aquí; las de siempre, como estaban ──
M10.celebrar = (o => function (k = celebracionActual()) {
  const f = { explosion: V50.explosion, llamas: V50.llamas, cuervos: V50.cuervos }[k];
  if (!f) return o.apply(this, arguments);
  if (typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION) { M10.celebrar2D('confeti'); return 4.3; }
  FI.limpiar(); FI.activo = true;
  const dur = f(_base());
  handG.visible = false; clearTimeout(M10._mano); FI.en(dur, () => { handG.visible = true; });
  M10._mano = setTimeout(() => { handG.visible = true; }, dur * 6000 + 2000);
  return dur;
})(M10.celebrar);
