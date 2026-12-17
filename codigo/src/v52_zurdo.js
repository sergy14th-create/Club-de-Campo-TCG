// ══════════════ v52 · EL ZURDO, SENTADO ENFRENTE (capítulo 1 del modo historia) ══════════════
// Un muñeco cabezón en 3D del Zurdo, hecho aquí a partir del vídeo de referencia: flequillo, ojos negros brillantes, cejas,
// bigote y perilla, pendientes y camiseta blanca. Está sentado en su sitio y sujeta SU mano de cartas de verdad: las manos
// se colocan en las esquinas del abanico según cuántas cartas tenga (y se apoyan en la mesa si no le queda ninguna).
// No tiene una animación grabada que se repita: respira y se balancea siempre un poco distinto, parpadea a su aire y va
// encadenando gestos de una lista larga (mirar a los lados, mirar sus cartas, sacar una y pensárselo, reordenarlas,
// rascarse la perilla, estirarse, suspirar…). La primera vuelta entera dura unos tres minutos y las siguientes se barajan.
// De vez en cuando asoma un canguro por detrás de la mesa: saluda, le cotillea las cartas, juega al escondite…

const Z52 = (() => {
  const RF = 4.45, HOMBRO = 0.56, R_MANO = 0.105, Y = new THREE.Vector3(0, 1, 0);
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  let listo = false, ROOT, FIG, TOR, HEAD, P = {}, pid = -1, T = 0, cuadro = 0;
  const noRay = o => { o.traverse(m => { m.raycast = () => { }; m.frustumCulled = false; }); return o; };

  // ── piezas ──
  function superE(sx, sy, sz, n = 3.2, ws = 30, hs = 22) {   // «caja redonda» (superelipsoide) con normales exactas
    const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, -1 / n);
      const X = x * k, Yv = y * k, Z = z * k; p.setXYZ(i, X * sx, Yv * sy, Z * sz);
      const gx = Math.sign(X) * Math.abs(X) ** (n - 1) / sx, gy = Math.sign(Yv) * Math.abs(Yv) ** (n - 1) / sy, gz = Math.sign(Z) * Math.abs(Z) ** (n - 1) / sz, l = Math.hypot(gx, gy, gz) || 1;
      nn.setXYZ(i, gx / l, gy / l, gz / l);
    }
    return g;
  }
  const esf = (sx, sy, sz, o = {}) => xf(new THREE.SphereGeometry(1, o.w || 14, o.h || 10), Object.assign({ sx, sy, sz }, o));
  function capsula(r, len, seg = 10) {   // de y=0 a y=len
    return mergeGeos([xf(new THREE.CylinderGeometry(r, r, len, seg, 1, true), { y: len / 2 }), xf(new THREE.SphereGeometry(r, seg, 8), {}), xf(new THREE.SphereGeometry(r, seg, 8), { y: len })]);
  }
  const mat = (hex, rough = 0.62, metal = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(hex), roughness: rough, metalness: metal }, extra));
  const malla = (g, m, padre, sombra = true) => { const x = new THREE.Mesh(g, m); x.castShadow = sombra && FXQ >= 1; padre.add(x); return x; };

  const HX = 0.65, HY = 0.52, HZ = 0.55, HN = 3.2;
  const zCara = (x, y, k = 1) => HZ * k * Math.pow(Math.max(0.0001, 1 - Math.abs(x / (HX * k)) ** HN - Math.abs(y / (HY * k)) ** HN), 1 / HN);
  const yCima = (x, z, k = 1) => HY * k * Math.pow(Math.max(0.0001, 1 - Math.abs(x / (HX * k)) ** HN - Math.abs(z / (HZ * k)) ** HN), 1 / HN);

  function cabeza(M) {
    const g = new THREE.Group();
    // piel: cabeza, orejas y nariz
    const piel = [superE(HX, HY, HZ, HN, 36, 26)];
    for (const s of [-1, 1]) piel.push(esf(0.07, 0.1, 0.085, { x: s * 0.655, y: -0.07, z: 0 }));
    piel.push(xf(new THREE.ConeGeometry(0.058, 0.15, 10), { rx: 0.5, y: -0.16, z: zCara(0, -0.16) + 0.012 }), esf(0.05, 0.035, 0.04, { y: -0.215, z: zCara(0, -0.2) + 0.012 }));
    malla(mergeGeos(piel), M.piel, g);
    // pelo: casquete con el corte del flequillo, mechones que caen por la frente y surcos por arriba
    const cas = superE(HX * 1.06, HY * 1.1, HZ * 1.07, HN, 36, 26), p = cas.attributes.position, idx = cas.index.array, keep = [];
    const corte = (x, z) => { const f = z / HZ; return f > 0.3 ? 0.2 : f > -0.15 ? lerp(-0.04, 0.2, sm((f + 0.15) / 0.45)) : lerp(-0.3, -0.04, sm((f + 0.75) / 0.6)); };
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2], cy = (p.getY(a) + p.getY(b) + p.getY(c)) / 3 - 0.03, cx = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, cz = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
      if (cy > corte(cx, cz)) keep.push(a, b, c);
    }
    cas.setIndex(keep); cas.translate(0, 0.03, 0);
    const pelo = [cas], bajos = [0.2, 0.15, 0.19, 0.13, 0.17, 0.11, 0.16, 0.12, 0.18, 0.14, 0.2, 0.16, 0.21];   // hasta dónde baja cada mechón del flequillo
    bajos.forEach((yb, i) => {
      const x = -0.57 + i * 0.095, ya = 0.47, L = (ya - yb) / 2, yc = (ya + yb) / 2;
      pelo.push(esf(0.058, L, 0.045, { x, y: yc, z: zCara(x * 0.97, yc * 0.75, 1.03) + 0.012, rz: (i - 6) * -0.03 + (i % 2 ? 0.06 : -0.04) }));
    });
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) pelo.push(esf(0.045, 0.13 - j * 0.02, 0.07, { x: s * (HX * 1.03), y: 0.06 - j * 0.02, z: 0.33 - j * 0.14 }));   // patillas
    for (let j = 0; j < 11; j++) {   // surcos del peinado: tiras largas del remolino hacia el flequillo
      const x = -0.52 + j * 0.104 + (j % 2 ? 0.012 : -0.01), z = 0.16;
      pelo.push(esf(0.05, 0.03, 0.34, { x, y: yCima(x, z, 1.09) + 0.02, z, rx: 0.09, ry: (j - 5) * -0.06 }));
    }
    malla(mergeGeos(pelo), M.pelo, g);
    // cejas (se mueven), bigote y perilla
    P.cejas = [-1, 1].map(s => { const c = malla(xf(capsula(0.027, 0.2, 8), { rz: Math.PI / 2, x: 0.1 }), M.pelo, g, false); c.position.set(s * 0.275, 0.115, zCara(0.275, 0.115) + 0.012); c.userData = { s, y0: 0.115 }; return c; });
    const big = [];
    for (const s of [-1, 1]) big.push(xf(capsula(0.019, 0.17, 6), { rz: -s * (Math.PI / 2 + 0.3), x: s * 0.012, y: -0.262, z: zCara(0.08, -0.28) + 0.006 }));
    big.push(esf(0.05, 0.036, 0.02, { y: -0.375, z: zCara(0, -0.375) + 0.004 }));
    malla(mergeGeos(big), M.pelo, g, false);
    // ojos negros brillantes (se aplastan al parpadear) con su reflejo
    const gOjo = new THREE.SphereGeometry(0.118, 18, 14), gBr = new THREE.SphereGeometry(0.02, 8, 6);
    P.ojos = [-1, 1].map(s => {
      const o = new THREE.Group(); o.position.set(s * 0.275, -0.06, zCara(0.275, -0.06) - 0.03); g.add(o);
      const e = malla(gOjo, M.ojo, o, false); e.scale.z = 0.55;
      const b = malla(gBr, M.brillo, o, false); b.position.set(-0.04, 0.045, 0.062); o.userData.b = b; return o;
    });
    // pendientes
    for (const s of [-1, 1]) { const a = malla(new THREE.TorusGeometry(0.042, 0.011, 6, 14), M.metal, g, false); a.position.set(s * 0.675, -0.185, 0.02); a.rotation.y = Math.PI / 2 - s * 0.3; }
    return g;
  }
  function mano(M, s) {
    const g = new THREE.Group(), gs = [esf(R_MANO, 0.115, 0.08, {})];
    for (let i = 0; i < 4; i++) gs.push(esf(0.034, 0.036, 0.05, { x: -s * 0.02, y: 0.075 - i * 0.05, z: 0.07 }));   // dedos por delante de las cartas
    gs.push(esf(0.04, 0.055, 0.04, { x: -s * 0.07, y: 0.06, z: -0.045 }));                                             // pulgar por detrás
    malla(mergeGeos(gs), M.piel, g); return g;
  }
  function canguro(M) {
    const g = new THREE.Group(), cu = new THREE.Group(); g.add(cu);
    malla(mergeGeos([esf(0.2, 0.27, 0.18, { y: 0.27, w: 16, h: 12 }), xf(capsula(0.045, 0.3, 8), { rx: -2.0, y: 0.1, z: -0.12 })]), M.kNar, cu);
    malla(esf(0.14, 0.2, 0.09, { y: 0.25, z: 0.105 }), M.kCre, cu, false);
    const h = new THREE.Group(); h.position.y = 0.52; cu.add(h);
    const orejas = []; for (const s of [-1, 1]) orejas.push(xf(new THREE.ConeGeometry(0.075, 0.24, 10), { x: s * 0.115, y: 0.3, rz: -s * 0.3 }));
    malla(mergeGeos([esf(0.215, 0.19, 0.2, { y: 0.1, w: 18, h: 14 }), ...orejas]), M.kNar, h);
    const dentro = []; for (const s of [-1, 1]) dentro.push(xf(new THREE.ConeGeometry(0.042, 0.17, 8), { x: s * 0.118, y: 0.29, z: 0.03, rz: -s * 0.3 }));
    malla(mergeGeos(dentro), M.kCre, h, false);
    malla(esf(0.105, 0.075, 0.085, { y: 0.05, z: 0.165 }), M.kOsc, h, false);
    const negro = [esf(0.033, 0.026, 0.026, { y: 0.085, z: 0.245 })]; for (const s of [-1, 1]) negro.push(esf(0.036, 0.04, 0.028, { x: s * 0.09, y: 0.14, z: 0.172 }));
    malla(mergeGeos(negro), M.ojo, h, false);
    const brazos = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * 0.17, 0.4, 0.05); cu.add(b); malla(xf(capsula(0.04, 0.15, 8), { rz: Math.PI }), M.kNar, b, false); b.userData.s = s; return b; });
    g.userData = { cu, h, brazos }; g.visible = false; return g;
  }

  function init() {
    if (listo) return; listo = true;
    const M = { piel: mat(0xf0a25c, 0.6), pelo: mat(0x54290f, 0.55), camisa: mat(0xf1eee8, 0.8), ojo: mat(0x040404, 0.06, 0.1), brillo: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      metal: mat(0xd5d8dd, 0.25, 0.9), kNar: mat(0xe2701c, 0.75), kCre: mat(0xf0c78e, 0.8), kOsc: mat(0xb9520f, 0.75) };
    ROOT = new THREE.Group(); ROOT.visible = false; scene.add(ROOT);
    FIG = new THREE.Group(); FIG.position.z = RF; FIG.rotation.y = Math.PI; ROOT.add(FIG);
    TOR = new THREE.Group(); FIG.add(TOR);
    P.torso = malla(mergeGeos([superE(0.36, 0.37, 0.25, 2.5, 22, 16).translate(0, 0.37, 0), xf(new THREE.TorusGeometry(0.16, 0.035, 8, 18), { rx: Math.PI / 2, y: 0.715, z: 0.01 })]), M.camisa, TOR);
    malla(xf(new THREE.CylinderGeometry(0.14, 0.15, 0.16, 12), { y: 0.76 }), M.piel, TOR, false);
    HEAD = new THREE.Group(); HEAD.position.set(0, 0.78, 0.02); HEAD.rotation.order = 'YXZ'; TOR.add(HEAD);
    P.cab = cabeza(M); P.cab.position.y = 0.5; HEAD.add(P.cab);
    // brazos: manga corta blanca + brazo, antebrazo y mano (se colocan por cinemática inversa)
    P.brazos = [-1, 1].map(s => {
      const up = new THREE.Group(), fo = new THREE.Group(); FIG.add(up, fo);
      malla(capsula(0.085, HOMBRO, 10), M.piel, up); malla(capsula(0.108, HOMBRO * 0.42, 10), M.camisa, up, false);
      malla(capsula(0.08, HOMBRO, 10), M.piel, fo);
      const ma = mano(M, s); FIG.add(ma);
      return { s, up, fo, ma, pos: new THREE.Vector3(s * 0.3, 0.1, 0.9), q: new THREE.Quaternion() };
    });
    // la carta que saca para mirarla
    P.carta = mkCard(null, false, false); P.carta.scale.setScalar(0.72); P.carta.visible = false; FIG.add(P.carta);
    P.kan = canguro(M); FIG.add(P.kan);
    noRay(ROOT);
  }

  // ── gestos: pistas de claves [segundo, valor]; lo que no se nombra vale 0 ──
  // cabeza: hy (girar), hp (agachar +), hr (ladear) · cuerpo: tl (echarse adelante +), tw (girar), ts (ladearse), sh (hombros), br (aire)
  // cara: bl/bd (subir cejas), bf (fruncir), eo (cerrar ojos) · manos a/b: aw (suelta el abanico), ax ay az (dónde, respecto a su sitio o absoluto con abs)
  // carta: cd (se ve), cm (en qué mano: 0 a, 1 b) · canguro: ku (asoma), ks (lado), ky (gira), kh (salto), kw (saluda), kn (asiente), kt (se ladea)
  const pulso = (t0, v, sube = 0.35, dura = 1.2, baja = 0.5) => [[t0, 0], [t0 + sube, v], [t0 + sube + dura, v], [t0 + sube + dura + baja, 0]];
  const G0 = {
    mira_izq: { d: 3.6, hy: pulso(0.1, 0.6, 0.6, 1.7, 0.7), hr: pulso(0.3, 0.06, 0.5, 1.5, 0.6), bl: pulso(0.9, 0.5, 0.2, 0.5, 0.3) },
    mira_der: { d: 4.0, hy: pulso(0.1, -0.65, 0.7, 1.9, 0.8), hr: pulso(0.3, -0.08, 0.6, 1.6, 0.7), hp: pulso(0.6, 0.06, 0.5, 1.2, 0.6) },
    mira_cartas: { d: 3.6, hp: pulso(0.1, 0.34, 0.5, 2.0, 0.6), bf: pulso(0.6, 1, 0.3, 1.4, 0.5), tl: pulso(0.2, 0.06, 0.6, 1.8, 0.6) },
    mira_jugador: { d: 3.2, hp: pulso(0.1, -0.2, 0.4, 1.6, 0.6), bl: pulso(0.5, 1, 0.2, 0.9, 0.4), bd: pulso(0.5, 1, 0.2, 0.9, 0.4), tl: pulso(0.2, -0.04, 0.5, 1.4, 0.6) },
    cejas: { d: 1.8, bl: [[0.1, 0], [0.3, 1], [0.6, 1], [0.8, 0.1], [1.0, 1], [1.3, 1], [1.6, 0]], bd: [[0.1, 0], [0.3, 1], [0.6, 1], [0.8, 0.1], [1.0, 1], [1.3, 1], [1.6, 0]], hp: pulso(0.1, -0.06, 0.3, 1.0, 0.3) },
    ceja_sola: { d: 2.4, bl: pulso(0.2, 1, 0.25, 1.2, 0.4), bf: pulso(0.2, 0.5, 0.25, 1.2, 0.4), hr: pulso(0.1, 0.12, 0.4, 1.3, 0.5), hy: pulso(0.1, 0.12, 0.4, 1.3, 0.5) },
    suspiro: { d: 3.6, eo: pulso(0.4, 1, 0.25, 1.7, 0.4), br: [[0.3, 0], [1.3, 1], [2.6, -0.3], [3.4, 0]], sh: [[0.3, 0], [1.3, 0.045], [2.6, -0.01], [3.4, 0]], hp: [[0.3, 0], [1.3, -0.12], [2.6, 0.14], [3.5, 0]] },
    piensa: { d: 5.0, hr: [[0.2, 0], [0.9, 0.22], [2.0, 0.2], [2.8, -0.16], [3.9, -0.15], [4.7, 0]], eo: pulso(0.6, 0.55, 0.3, 3.2, 0.4), hp: pulso(0.4, 0.1, 0.5, 3.2, 0.6), bf: pulso(0.8, 0.7, 0.3, 2.8, 0.5) },
    asiente: { d: 2.4, hp: [[0.1, 0], [0.4, 0.2], [0.75, -0.03], [1.1, 0.17], [1.5, -0.02], [1.85, 0.1], [2.3, 0]], eo: pulso(0.3, 0.35, 0.2, 1.2, 0.3) },
    niega: { d: 2.4, hy: [[0.1, 0], [0.4, 0.22], [0.8, -0.22], [1.2, 0.18], [1.6, -0.14], [2.2, 0]], eo: pulso(0.2, 0.6, 0.2, 1.4, 0.3), bf: pulso(0.2, 0.6, 0.2, 1.4, 0.3) },
    saca_carta: { d: 4.4, aw: pulso(0.2, 1, 0.3, 3.0, 0.5), ay: pulso(0.3, 0.5, 0.5, 2.4, 0.6), az: pulso(0.3, -0.1, 0.5, 2.4, 0.6), ax: pulso(0.3, -0.16, 0.5, 2.4, 0.6), cd: [[0.3, 0], [0.31, 1], [3.9, 1], [3.91, 0]],
      hp: pulso(0.5, 0.2, 0.4, 2.2, 0.6), hy: pulso(0.5, -0.2, 0.4, 2.2, 0.6), bl: pulso(1.8, 1, 0.2, 0.7, 0.3), bd: pulso(1.8, 1, 0.2, 0.7, 0.3) },
    reordena: { d: 5.2, aw: pulso(0.2, 1, 0.3, 3.9, 0.5), ay: [[0.3, 0], [0.9, 0.5], [2.6, 0.5], [3.4, 0.08], [4.6, 0]], ax: [[0.9, 0], [2.4, 0.55], [3.6, 0.55], [4.7, 0]], az: pulso(0.3, -0.1, 0.5, 3.0, 0.6),
      cd: [[0.3, 0], [0.31, 1], [3.4, 1], [3.41, 0]], hp: pulso(0.3, 0.3, 0.4, 3.6, 0.6), hy: [[0.5, 0], [1.0, -0.18], [2.6, 0.14], [4.0, 0.1], [4.8, 0]], bf: pulso(0.6, 0.8, 0.3, 3.2, 0.5) },
    estira: { d: 4.0, tl: pulso(0.2, -0.2, 0.8, 1.6, 0.9), hp: pulso(0.3, -0.2, 0.8, 1.4, 0.9), sh: pulso(0.4, 0.05, 0.7, 1.3, 0.8), eo: pulso(0.9, 1, 0.3, 1.2, 0.4), br: pulso(0.4, 0.8, 0.8, 1.0, 0.9), hr: pulso(1.0, 0.1, 0.5, 0.8, 0.6) },
    asoma: { d: 3.6, tl: pulso(0.2, 0.17, 0.6, 1.8, 0.7), hp: pulso(0.3, 0.12, 0.5, 1.8, 0.6), hy: [[0.3, 0], [1.0, 0.2], [2.0, -0.18], [3.3, 0]], bl: pulso(1.0, 0.6, 0.2, 0.8, 0.3), bd: pulso(1.0, 0.6, 0.2, 0.8, 0.3) },
    rasca: { d: 4.2, abs: 1, mano: 1, aw: pulso(0.1, 1, 0.5, 2.7, 0.6), ax: [[0, 0.14], [9, 0.14]], ay: [[0, 0.8], [1.0, 0.8], [1.25, 0.85], [1.5, 0.78], [1.75, 0.85], [2.0, 0.78], [2.25, 0.85], [2.6, 0.8], [9, 0.8]], az: [[0, 0.8], [9, 0.8]],
      hr: pulso(0.3, 0.12, 0.5, 2.6, 0.6), hp: pulso(0.3, -0.06, 0.5, 2.6, 0.6), eo: pulso(0.8, 0.4, 0.3, 2.0, 0.4), bf: pulso(0.8, 0.5, 0.3, 2.0, 0.4) },
    mira_arriba: { d: 3.6, hp: pulso(0.2, -0.34, 0.6, 1.7, 0.7), hy: pulso(0.2, 0.22, 0.6, 1.7, 0.7), bl: pulso(0.5, 0.8, 0.3, 1.6, 0.5), bd: pulso(0.5, 0.8, 0.3, 1.6, 0.5) },
    encoge: { d: 2.2, sh: pulso(0.2, 0.075, 0.25, 0.7, 0.5), bl: pulso(0.2, 1, 0.25, 0.7, 0.5), bd: pulso(0.2, 1, 0.25, 0.7, 0.5), hr: pulso(0.2, 0.1, 0.25, 0.7, 0.5), eo: pulso(0.3, 0.5, 0.2, 0.6, 0.4) },
    espia: { d: 4.2, ts: pulso(0.2, 0.2, 0.7, 2.0, 0.8), hy: pulso(0.4, -0.12, 0.6, 2.0, 0.7), hp: pulso(0.4, 0.14, 0.6, 2.0, 0.7), eo: pulso(0.9, 0.45, 0.3, 1.7, 0.4), hr: pulso(0.2, -0.14, 0.7, 2.0, 0.8), bf: pulso(0.9, 0.6, 0.3, 1.7, 0.4) },
    tamborilea: { d: 4.0, abs: 1, mano: 0, aw: pulso(0.1, 1, 0.5, 2.6, 0.6), ax: [[0, -0.62], [9, -0.62]], az: [[0, 0.62], [9, 0.62]],
      ay: [[0, 0.1], [0.8, 0.1], [0.95, 0.16], [1.1, 0.09], [1.25, 0.16], [1.4, 0.09], [1.55, 0.16], [1.7, 0.09], [2.1, 0.09], [2.25, 0.16], [2.4, 0.09], [2.55, 0.16], [2.7, 0.09], [9, 0.1]], hy: pulso(0.6, 0.3, 0.5, 1.8, 0.7), hp: pulso(0.6, -0.08, 0.5, 1.8, 0.7) },
    cuello: { d: 5.0, hr: [[0.2, 0], [1.0, 0.26], [2.0, 0.1], [3.0, -0.26], [4.0, -0.08], [4.8, 0]], hp: [[0.2, 0], [1.0, 0.1], [2.0, 0.26], [3.0, 0.1], [4.0, -0.14], [4.8, 0]], eo: pulso(0.6, 1, 0.3, 3.2, 0.5), sh: pulso(0.6, 0.03, 0.5, 3.0, 0.6) },
    mira_montones: { d: 4.4, hy: [[0.2, 0], [0.9, 0.34], [1.9, 0.3], [2.6, -0.3], [3.5, -0.28], [4.2, 0]], hp: pulso(0.3, 0.2, 0.5, 3.0, 0.6), tl: pulso(0.3, 0.08, 0.5, 3.0, 0.6) },
    se_recoloca: { d: 3.4, ts: [[0.2, 0], [0.8, -0.12], [1.6, 0.1], [2.4, -0.04], [3.2, 0]], tl: [[0.2, 0], [0.9, -0.1], [2.0, 0.06], [3.2, 0]], sh: pulso(0.4, 0.03, 0.4, 1.4, 0.6), hp: pulso(0.4, 0.08, 0.5, 1.6, 0.6) },
    dormita: { d: 6.4, eo: [[0.3, 0], [1.2, 0.7], [1.6, 0.4], [2.6, 1], [4.6, 1], [4.75, 0], [5.0, 0.3], [5.2, 0]], hp: [[0.5, 0], [2.6, 0.2], [4.5, 0.36], [4.7, -0.12], [5.4, 0.04], [6.2, 0]], hr: [[1.0, 0], [4.5, 0.12], [4.8, 0], [6, 0]],
      bl: pulso(4.7, 1, 0.12, 0.6, 0.5), bd: pulso(4.7, 1, 0.12, 0.6, 0.5), hy: [[4.7, 0], [5.1, 0.25], [5.5, -0.2], [6.2, 0]] },
  };
  // las del canguro, para un lado u otro
  const K = {
    saluda: s => ({ d: 7.6, ks: [[0, s], [99, s]], ku: [[0.2, 0], [0.6, 1.12], [0.85, 1], [6.5, 1], [7.1, 0]], ky: [[0.8, 0], [1.4, 0.5 * s], [2.2, -0.9 * s], [5.6, -0.9 * s], [6.3, 0]], kw: pulso(2.6, 1, 0.3, 2.0, 0.4),
      kh: [[5.3, 0], [5.5, 1], [5.7, 0], [5.9, 1], [6.1, 0]], kt: pulso(2.6, 0.2 * s, 0.4, 1.8, 0.5),
      hy: pulso(1.6, 0.68 * s, 0.6, 3.7, 0.8), hr: pulso(1.8, 0.08 * s, 0.5, 3.3, 0.8), bl: pulso(2.1, 1, 0.2, 1.0, 0.4), bd: pulso(2.1, 1, 0.2, 1.0, 0.4), hp: [[3.6, 0], [3.9, 0.14], [4.2, 0], [4.5, 0.12], [4.9, 0]] }),
    cotilla: s => ({ d: 8.6, ks: [[0, s], [99, s]], ku: [[0.2, 0], [1.2, 0.55], [2.6, 0.6], [3.0, 1], [6.0, 1], [7.6, 0]], kt: pulso(3.0, -0.38 * s, 0.6, 2.2, 0.6), ky: [[0, -0.5 * s], [99, -0.5 * s]], kn: [[5.9, 0], [6.4, 0.5], [7.6, 0.5], [8, 0]],
      hy: [[3.4, 0], [3.9, 0.66 * s], [4.9, 0.6 * s], [5.3, -0.25 * s], [7.2, -0.2 * s], [8.3, 0]], bf: pulso(3.9, 1, 0.2, 3.2, 0.6), tw: [[4.7, 0], [5.3, -0.42 * s], [7.4, -0.4 * s], [8.4, 0]], ts: [[4.7, 0], [5.3, -0.1 * s], [7.4, -0.1 * s], [8.4, 0]],
      hp: [[5.4, 0], [5.8, 0.1], [7.2, 0.08], [8.2, 0]], eo: pulso(5.4, 0.5, 0.2, 1.6, 0.4) }),
    carta: s => ({ d: 9.6, mano: s > 0 ? 1 : 0, ks: [[0, s], [99, s]], ku: [[0.2, 0], [0.7, 1.1], [0.95, 1], [8.4, 1], [9.0, 0]], ky: [[0, -0.7 * s], [99, -0.7 * s]], kt: pulso(1.2, 0.22 * s, 0.4, 1.2, 0.4),
      kn: [[4.2, 0], [4.45, 0.4], [4.7, 0], [4.95, 0.4], [5.2, 0], [5.45, 0.3], [5.8, 0]], kh: [[6.3, 0], [6.5, 1], [6.7, 0], [6.9, 1], [7.1, 0], [7.3, 0.7], [7.5, 0]], kw: pulso(6.3, 1, 0.2, 1.1, 0.3),
      hy: pulso(1.4, 0.62 * s, 0.6, 6.0, 0.9), hp: [[2.4, 0], [2.8, 0.16], [3.4, 0.02], [6.2, 0], [6.5, 0.14], [6.8, 0], [7.1, 0.12], [7.5, 0]], bl: pulso(2.0, 0.8, 0.2, 0.8, 0.3), bd: pulso(2.0, 0.8, 0.2, 0.8, 0.3),
      aw: pulso(2.6, 1, 0.4, 3.4, 0.6), ax: pulso(2.8, 0.42 * s, 0.6, 2.8, 0.7), ay: pulso(2.7, 0.45, 0.5, 3.1, 0.7), az: pulso(2.8, -0.2, 0.6, 2.8, 0.7), cd: [[2.7, 0], [2.71, 1], [6.5, 1], [6.51, 0]], cg: pulso(3.0, 0.9 * s, 0.5, 2.7, 0.6) }),
    escondite: s => ({ d: 10.4, ks: [[0, s], [4.3, s], [4.31, -s], [99, -s]], ku: [[0.9, 0], [1.3, 1.1], [1.5, 1], [3.1, 1], [3.35, 0], [5.3, 0], [5.7, 1.1], [5.9, 1], [7.4, 1], [7.65, 0], [8.6, 0], [8.9, 0.5], [9.5, 0.5], [9.9, 0]],
      kw: [[1.7, 0], [1.9, 1], [2.9, 1], [3.1, 0], [6.1, 0], [6.3, 1], [7.2, 1], [7.4, 0]], ky: [[0, 0.5 * s], [4.3, 0.5 * s], [4.31, -0.5 * s], [99, -0.5 * s]],
      hy: [[0.1, 0], [0.7, -0.6 * s], [2.9, -0.58 * s], [3.6, 0.66 * s], [5.1, 0.62 * s], [5.5, 0.62 * s], [7.3, 0.6 * s], [8.0, -0.66 * s], [8.9, -0.6 * s], [9.6, 0]], hp: [[3.7, 0], [4.2, 0.1], [5.0, 0]],
      bl: [[3.7, 0], [3.9, 1], [4.9, 1], [5.2, 0], [8.1, 0], [8.3, 1], [9.0, 1], [9.4, 0]], bd: [[3.7, 0], [3.9, 1], [4.9, 1], [5.2, 0], [8.1, 0], [8.3, 1], [9.0, 1], [9.4, 0]], sh: pulso(8.4, 0.07, 0.25, 0.6, 0.5), hr: pulso(8.4, 0.1, 0.25, 0.6, 0.5) }),
  };
  const haz = id => { const [a, b] = id.split(':'); return a === 'k' ? Object.assign({ id }, K[b.slice(0, -1)](b.endsWith('+') ? 1 : -1)) : Object.assign({ id }, G0[id]); };
  // primera vuelta, en este orden (unos tres minutos); después se barajan
  const ORDEN = ['mira_cartas', 'mira_izq', 'cejas', 'saca_carta', 'mira_jugador', 'suspiro', 'k:saluda+', 'piensa', 'mira_der', 'reordena', 'asiente', 'tamborilea', 'mira_arriba', 'se_recoloca', 'k:cotilla-', 'encoge', 'rasca',
    'mira_montones', 'estira', 'ceja_sola', 'espia', 'niega', 'k:carta+', 'cuello', 'asoma', 'dormita', 'mira_cartas', 'k:escondite-', 'saca_carta', 'mira_jugador'];
  const BOLSA = Object.keys(G0).concat(['k:saluda-', 'k:cotilla+', 'k:carta-', 'k:escondite+', 'k:saluda+', 'k:carta+']);
  let seed = 5252; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const S = { g: null, t0: 0, espera: 2.5, i: 0, bolsa: [], hechos: 0, ultimo: '', parp: 2, parpT: -9, doble: false };
  function siguiente() {
    let id;
    if (S.i < ORDEN.length) id = ORDEN[S.i++];
    else { if (!S.bolsa.length) { S.bolsa = BOLSA.slice(); for (let i = S.bolsa.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [S.bolsa[i], S.bolsa[j]] = [S.bolsa[j], S.bolsa[i]]; } if (S.bolsa[S.bolsa.length - 1] === S.ultimo) S.bolsa.reverse(); } id = S.bolsa.pop(); }
    S.g = haz(id); S.t0 = T; S.ultimo = id; S.hechos++;
  }
  const C = {};   // canales de este cuadro
  function pista(k, t) {
    const a = S.g && S.g[k]; if (!a || !a.length) return 0;
    if (t <= a[0][0]) return a[0][1]; const n = a.length; if (t >= a[n - 1][0]) return a[n - 1][1];
    for (let i = 1; i < n; i++) if (t < a[i][0]) { const [t0, v0] = a[i - 1], [t1, v1] = a[i]; return v0 + (v1 - v0) * sm((t - t0) / (t1 - t0)); }
    return 0;
  }
  const CAN = ['hy', 'hp', 'hr', 'tl', 'tw', 'ts', 'sh', 'br', 'bl', 'bd', 'bf', 'eo', 'aw', 'ax', 'ay', 'az', 'cd', 'cg', 'ku', 'ks', 'ky', 'kh', 'kw', 'kn', 'kt'];

  // ── el abanico de cartas que sujeta (las mismas cuentas que las cartas del rival en la mesa) ──
  const _piv = new THREE.Vector3(), _qF = new THREE.Quaternion(), _qFig = new THREE.Quaternion(), _qW = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
  const SC = 0.72;
  function abanico(n, lado, out, qOut) {   // dónde va la mano de ese lado (−1 / +1 en el espacio del muñeco)
    const ch = CH * SC, Rp = ch * 2.6, step = Math.min(0.2, 0.95 / Math.max(1, n - 1)), ang = ROOT.rotation.y;
    if (n <= 0) { out.set(lado * 0.2, 0.085, 0.86); qOut.setFromEuler(_e.set(-1.1, lado * -0.5, 0)); return; }
    _piv.set(Math.sin(ang) * 3.55, 0.6 - Rp + ch * 0.05, Math.cos(ang) * 3.55); _qF.setFromEuler(_e.set(-0.16, ang + Math.PI, 0, 'YXZ'));
    // en el espacio del muñeco el abanico se ve del revés en x: su lado +1 es el ángulo negativo (la primera carta)
    const med = (n - 1) / 2 * step, th = lado * (med + Math.min(0.17, 0.1 + 0.02 * n)), rad = Rp - ch * 0.37, ci = lado < 0 ? 0 : n - 1;
    out.set(Math.sin(th) * rad, Math.cos(th) * rad, -ci * (CD * SC + 0.0035) - 0.045).applyQuaternion(_qF).add(_piv); FIG.worldToLocal(out);
    FIG.getWorldQuaternion(_qW); qOut.copy(_qW).invert().multiply(_qF).multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), -th * 0.8));
  }
  function brazo(b, hombro, mano) {   // dos huesos: hombro → codo → mano
    const d0 = _v.subVectors(mano, hombro), L = d0.length(), d = Math.min(Math.max(L, 0.08), HOMBRO * 2 - 0.004), dir = d0.clone().multiplyScalar(1 / (L || 1));
    const polo = new THREE.Vector3(b.s * 0.85, -0.5, -0.45); polo.addScaledVector(dir, -polo.dot(dir)).normalize();
    const h = Math.sqrt(Math.max(0, HOMBRO * HOMBRO - d * d / 4)), codo = hombro.clone().addScaledVector(dir, d / 2).addScaledVector(polo, h);
    b.up.position.copy(hombro); b.up.quaternion.setFromUnitVectors(Y, _v2.subVectors(codo, hombro).normalize());
    const fin = L > d ? mano : hombro.clone().addScaledVector(dir, d);
    b.fo.position.copy(codo); b.fo.quaternion.setFromUnitVectors(Y, _v2.subVectors(fin, codo).normalize()); b.fo.scale.y = Math.max(1, codo.distanceTo(mano) / HOMBRO);
    b.codo = codo;
  }

  function activo() {
    try {
      if (!G || !G.players || G.modo !== 'ia' || G.players.length !== 2 || !slots.length) return -1;   // (v58) solo uno contra uno
      const i = (G.personajesAsign || []).findIndex((p, k) => p && p.name === 'Zurdo' && k !== G.humano);
      return i >= 0 && slots[i] ? i : -1;
    } catch (e) { return -1; }
  }
  // Tamaño: todo lo grande que quepa sin que el pelo se meta debajo de los paneles de arriba (en vertical cabe mucho más)
  let escObj = 1, techo = -1;
  function mideTecho() {
    try {
      const W = innerWidth, H = innerHeight, cv = renderer.domElement; let peor = 0;
      for (const fx of [0.4, 0.5, 0.6]) { let y = 0; for (; y < H * 0.45; y += 6) { if (document.elementFromPoint(W * fx, y) === cv) break; } if (y >= H * 0.45) return; peor = Math.max(peor, y); }
      techo = peor;
    } catch (e) { }
  }
  function coloca(ya) {
    if (cuadro % 90 === 0 || techo < 0) mideTecho();
    ROOT.rotation.y = slots[pid].angle; const a = ROOT.rotation.y, H = innerHeight, lim = (techo < 0 ? H * 0.11 : techo) + 8;
    let e = 1.8;
    for (; e > 1.0001; e -= 0.05) { const r = RF + (e - 1) * 0.55 - 0.1 * e; _v.set(Math.sin(a) * r, 1.93 * e, Math.cos(a) * r).project(cam); if ((1 - _v.y) / 2 * H >= lim) break; }
    escObj = Math.max(1, e);
    const esc = ya || !P.esc ? escObj : P.esc + (escObj - P.esc) * 0.5;
    FIG.scale.setScalar(esc); FIG.position.z = RF + (esc - 1) * 0.55; ROOT.updateMatrixWorld(true); P.esc = esc;
  }
  const _hA = new THREE.Vector3(), _hQ = new THREE.Quaternion(), _libre = new THREE.Vector3(), _qLibre = new THREE.Quaternion();
  function update(dt) {
    if (Z52.cedido) { if (listo && ROOT.visible) { ROOT.visible = false; shadowsDirty = true; } pid = -1; return; }   // v53: manda el modelo GLB; este queda de respaldo
    const p = activo();
    if (p < 0) { if (listo && ROOT.visible) { ROOT.visible = false; shadowsDirty = true; } pid = -1; return; }
    init();
    if (p !== pid || !ROOT.visible) { pid = p; ROOT.visible = true; techo = -1; coloca(true); P.brazos.forEach(b => { b.ini = false; }); }
    else if (cuadro % 30 === 0 || Math.abs(P.esc - escObj) > 0.004) coloca();
    dt = Math.max(0, Math.min(0.1, dt || 0)); T += dt; cuadro++;
    const quieto = typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION;
    // qué gesto toca
    if (!quieto) {
      if (S.g && T - S.t0 >= S.g.d) { S.g = null; S.espera = T + 2.2 + rnd() * 3.6; }
      if (!S.g && T >= S.espera) siguiente();
    } else S.g = null;
    const tg = S.g ? T - S.t0 : 0; for (const k of CAN) C[k] = pista(k, tg);
    // respirar y balancearse, siempre un poco distinto (senos que no cuadran entre sí)
    const resp = Math.sin(T * 1.72) * 0.5 + Math.sin(T * 0.83 + 1) * 0.12, mv = quieto ? 0.4 : 1;
    C.hy += (0.04 * Math.sin(T * 0.31) + 0.022 * Math.sin(T * 0.73 + 1.1) + 0.012 * Math.sin(T * 1.37 + 2)) * mv; C.hr += (0.022 * Math.sin(T * 0.23 + 2) + 0.01 * Math.sin(T * 0.91)) * mv;
    C.hp += 0.012 * resp + 0.014 * Math.sin(T * 0.41 + 0.7) * mv; C.tl += 0.012 * Math.sin(T * 0.19) * mv; C.ts += 0.012 * Math.sin(T * 0.27 + 0.5) * mv; C.tw += 0.015 * Math.sin(T * 0.17 + 1.9) * mv;
    // parpadeo
    if (T >= S.parp) { S.parpT = T; S.doble = rnd() < 0.2; S.parp = T + 1.8 + rnd() * 4.2; }
    const pe = T - S.parpT, parpa = pe < 0.2 ? Math.sin(pe / 0.2 * Math.PI) : S.doble && pe > 0.28 && pe < 0.48 ? Math.sin((pe - 0.28) / 0.2 * Math.PI) : 0;
    const cierra = Math.max(C.eo, parpa);
    // cuerpo y cabeza
    TOR.position.set(0, 0.03 + 0.004 * resp, 0); TOR.rotation.set(0.2 + C.tl, C.tw, C.ts, 'YXZ');
    P.torso.scale.set(1 + 0.012 * resp + 0.03 * C.br, 1 + 0.008 * resp + 0.02 * C.br, 1 + 0.03 * resp + 0.08 * C.br);
    HEAD.rotation.set(-0.14 + C.hp, C.hy, C.hr); HEAD.position.y = 0.78 + C.sh * 0.3;
    P.ojos.forEach(o => { o.scale.y = lerp(1, 0.07, cierra); o.userData.b.visible = cierra < 0.5; });
    P.cejas.forEach(c => { const s = c.userData.s, sube = s < 0 ? C.bl : C.bd; c.position.y = c.userData.y0 + 0.05 * sube - 0.022 * C.bf - 0.03 * Math.max(0, cierra - 0.3); c.rotation.z = s * (0.05 + 0.26 * C.bf - 0.1 * sube); });
    TOR.updateMatrix();
    // manos: en las esquinas del abanico (según cuántas cartas tiene), o donde las lleve el gesto
    const n = G.players[pid].hand.length, cual = S.g && S.g.mano != null ? S.g.mano : 0;
    P.brazos.forEach((b, i) => {
      abanico(n, b.s, _hA, _hQ);
      const w = i === cual ? Math.max(0, Math.min(1, C.aw)) : 0;
      if (w > 0) {
        if (S.g.abs) _libre.set(C.ax, C.ay, C.az); else _libre.set(_hA.x + C.ax, _hA.y + C.ay, _hA.z + C.az);
        _hA.lerp(_libre, w); _hQ.slerp(_qLibre.setFromEuler(_e.set(S.g.abs ? -0.5 : -0.25, 0, b.s * -0.15)), w * 0.8);
      }
      if (!b.ini) { b.pos.copy(_hA); b.q.copy(_hQ); b.ini = true; }
      const k = 1 - Math.exp(-dt * (w > 0 ? 30 : 9)); b.pos.lerp(_hA, k); b.q.slerp(_hQ, k);   // al cambiar el número de cartas, las manos se recolocan con suavidad
      const hombro = new THREE.Vector3(b.s * 0.33, 0.6 + C.sh, 0.03).applyMatrix4(TOR.matrix);
      brazo(b, hombro, b.pos); b.ma.position.copy(b.pos); b.ma.quaternion.copy(b.q);
      b.falta = b.pos.distanceTo(_hA); b.suelta = w;
    });
    // la carta que saca
    const bc = P.brazos[cual]; P.carta.visible = C.cd > 0.5 && n > 0;
    if (P.carta.visible) { P.carta.quaternion.copy(bc.q).multiply(_q.setFromEuler(_e.set(0, C.cg || 0, 0))); P.carta.position.copy(bc.pos).add(_v.set(bc.s * -0.12, CH * SC * 0.4, 0.035).applyQuaternion(P.carta.quaternion)); P.carta.scale.setScalar(SC / (P.esc || 1)); }
    // el canguro: asoma por detrás de la mesa
    const kan = P.kan, U = kan.userData; kan.visible = C.ku > 0.01;
    if (kan.visible) {
      const s = C.ks >= 0 ? 1 : -1; kan.position.set(s * 1.2, -1.0 + Math.min(1.15, C.ku) * 1.02 + Math.max(0, C.kh) * 0.16, -0.62); kan.rotation.y = C.ky; kan.scale.setScalar(1.15);
      U.cu.rotation.z = C.kt; U.cu.scale.y = 1 + 0.05 * Math.sin(T * 2.3) * 0.3 - 0.06 * Math.max(0, C.kh - 0.6); U.h.rotation.x = C.kn + 0.05 * Math.sin(T * 1.3); U.h.rotation.z = C.kt * 0.5 + 0.04 * Math.sin(T * 0.9);
      U.brazos.forEach(br => { const sal = br.userData.s === -s ? C.kw : C.kw * 0.25; br.rotation.z = br.userData.s * (0.35 + sal * (2.3 + 0.45 * Math.sin(T * 13))); br.rotation.x = -0.3; });
    }
    if (FXQ >= 1 && cuadro % 4 === 0) shadowsDirty = true;
  }
  fxUpdate = (o => function (dt) { o.apply(this, arguments); try { if (!Z52.pausa) update(dt); } catch (e) { if (!Z52._err) { Z52._err = String(e && e.stack || e); console.error('Z52', e); } } })(fxUpdate);
  window.fxUpdate = fxUpdate;

  // para las pruebas
  function estado() {
    if (!listo || !ROOT.visible) return { visible: false };
    const n = G.players[pid].hand.length, pr = o => { const v = o.getWorldPosition(new THREE.Vector3()).project(cam); return [+v.x.toFixed(3), +v.y.toFixed(3)]; };
    return { visible: true, pid, n, t: +T.toFixed(2), gesto: S.g ? S.g.id : null, hechos: S.hechos, esc: P.esc,
      manos: P.brazos.map(b => ({ falta: +b.falta.toFixed(3), suelta: +b.suelta.toFixed(2), x: +b.pos.x.toFixed(3), y: +b.pos.y.toFixed(3), z: +b.pos.z.toFixed(3), codo: +b.codo.distanceTo(b.pos).toFixed(3), pantalla: pr(b.ma) })),
      cabeza: pr(P.cab), giro: [+HEAD.rotation.y.toFixed(3), +HEAD.rotation.x.toFixed(3), +HEAD.rotation.z.toFixed(3)], ojos: +P.ojos[0].scale.y.toFixed(2), carta: P.carta.visible,
      canguro: P.kan.visible ? { lado: P.kan.position.x > 0 ? 1 : -1, y: +P.kan.position.y.toFixed(2), pantalla: pr(P.kan.userData.h) } : null };
  }
  function forzar(id) { init(); S.g = haz(id); S.t0 = T; S.hechos++; }
  function reinicia() { T = 0; seed = 5252; Object.assign(S, { g: null, t0: 0, espera: 2.5, i: 0, bolsa: [], hechos: 0, ultimo: '', parp: 2, parpT: -9 }); }
  return { update, estado, forzar, reinicia, ORDEN, BOLSA, gestos: () => Object.keys(G0).concat(Object.keys(K).map(k => 'k:' + k)), duracion: id => haz(id).d, get ROOT() { return ROOT; }, get P() { return P; } };
})();
window.Z52 = Z52;
