// ══════════════ v13 · JARRAS NUEVAS: cervezas de marca y Don Simón, y la jarra bávara en su sitio ══════════════
// Las botellas salen de las fotos: de cada foto se sacó la silueta (radio a cada altura) y con ella se tornea la botella
// en 3D. La foto se proyecta de frente sobre esa misma forma, así que la etiqueta encaja en la botella. Por detrás va
// la misma foto desenfocada y más oscura (no se lee la etiqueta al revés).
// IMG13 y PERFIL13 los mete build_v13.py (assets13/out).

const _TX13 = {};
function tex13(k, srgb = true) {
  if (_TX13[k]) return _TX13[k];
  const im = new Image(), t = new THREE.Texture(im); if (srgb) prepTex(t);
  im.onload = () => { t.needsUpdate = true; try { shadowsDirty = true; } catch (e) { } };
  im.src = IMG13[k]; t.userData = { shared: true };
  return (_TX13[k] = t);
}
const _M13 = {}, _G13 = {};
const _m13 = (k, f) => _M13[k] || (_M13[k] = Object.assign(f(), { userData: { shared: true } }));
const _g13 = (k, f) => { if (_G13[k]) return _G13[k]; const g = f(); g.userData.shared = true; return (_G13[k] = g); };

// ── Botella torneada desde la silueta de la foto ──
function geoBotella13(n, alto) {
  // v14: dos mitades con la misma foto (delante y detrás), cada una vista de frente; normales calculadas con la silueta
  return _g13('bot2:' + n + ':' + alto, () => {
    const P = PERFIL13[n], per = [[0, 0]].concat(P.perfil, [[0, 1]]), seg = 24, texH = P.texH, texW = P.texW, N = per.length;
    const pos = [], nor = [], uv = [], idx = [];
    const nr = per.map((p, i) => { const a = per[Math.max(0, i - 1)], b = per[Math.min(N - 1, i + 1)]; const dr = (b[0] - a[0]) * alto, dy = -(b[1] - a[1]) * alto, l = Math.hypot(dr, dy) || 1; return [-dy / l, dr / l]; });
    for (let h = 0; h < 2; h++) {
      const base = pos.length / 3;
      per.forEach(([r, y], i) => {
        for (let j = 0; j <= seg; j++) {
          const f = -Math.PI / 2 + j / seg * Math.PI, th = f + h * Math.PI, s = Math.sin(th), c = Math.cos(th);
          pos.push(r * alto * s, (1 - y) * alto, r * alto * c); nor.push(nr[i][0] * s, nr[i][1], nr[i][0] * c);
          uv.push(0.5 + (r * texH * Math.sin(f)) / texW, 1 - y);
        }
      });
      for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) {
        const a = base + i * (seg + 1) + j, b2 = a + 1, c2 = a + seg + 1, d = c2 + 1;
        idx.push(a, c2, b2, b2, c2, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    return g;
  });
}
const _matFoto13 = (k, brillo = 0.32) => _m13('foto:' + k, () => {
  const t = tex13(k);
  return new THREE.MeshStandardMaterial({ map: t, color: lin(0xdedad6), emissive: 0xffffff, emissiveMap: t, emissiveIntensity: brillo, roughness: 0.16, metalness: 0.05, envMapIntensity: 1.2 });
});
function botella13(n, alto = 0.29) {
  const m = new THREE.Mesh(geoBotella13(n, alto), _matFoto13(n + '_f'));   // v14: detrás, la misma foto nítida
  m.castShadow = true; const g = new THREE.Group(); g.add(m); return g;
}
// ── Caña de marca: vaso con cerveza, espuma y la etiqueta de la marca impresa ──
const CERVEZAS13 = {
  mahou: { nombre: 'Mahou Clásica', color: 0xdc9a28, asp: 1.32 }, sanmiguel: { nombre: 'San Miguel', color: 0xd8962a, asp: 1.06 },
  victoria: { nombre: 'Victoria', color: 0xd48a24, asp: 1.2 }, estrella: { nombre: 'Estrella Galicia', color: 0xbe6a14, asp: 1.31 }, keler: { nombre: 'Keler', color: 0xb4621a, asp: 0.91 },
};
function cana13(n) {
  const h = 0.15, r0 = 0.034, r1 = 0.046, e = 0.0028;
  const geo = _g13('cana', () => _lathe([[0, 0], [r0, 0], [r0 + 0.002, 0.004], [r1, h], [r1 - e, h], [r0 - e + 0.002, 0.012], [0, 0.012]], 30));
  const cerv = _g13('cana:cerv', () => _lathe([[0, 0.012], [r0 - e + 0.002, 0.012], [r1 - e - 0.0015, h * 0.84], [0, h * 0.84]], 28));
  const esp = _g13('cana:esp', () => mergeGeos([_lathe([[0, h * 0.84], [r1 - e - 0.0015, h * 0.84], [r1 - e, h * 0.97], [0, h * 0.97]], 28), xf(new THREE.SphereGeometry(r1 - e, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), { y: h * 0.97, sy: 0.22 })]));
  const P = jarParts(), C = CERVEZAS13[n];
  const mCerv = _m13('cerv:' + n, () => new THREE.MeshStandardMaterial({ color: lin(C.color), roughness: 0.15, emissive: lin(C.color), emissiveIntensity: 0.45 }));
  // etiqueta: un trozo de cono pegado al cristal, centrado delante
  const lt = tex13(n + '_logo'), asp = C.asp, y0 = h * 0.28, alt = Math.min(0.07, 0.062 * Math.sqrt(asp)), ra = r0 + (r1 - r0) * (y0 / h), rb = r0 + (r1 - r0) * ((y0 + alt) / h);
  const dec = _g13('cana:dec:' + n, () => { const g = new THREE.CylinderGeometry(rb + 0.0012, ra + 0.0012, alt, 24, 1, true, -alt / asp / ((ra + rb) / 2) / 2 * 1.0, alt / asp / ((ra + rb) / 2)); g.translate(0, y0 + alt / 2, 0); return g; });
  const mDec = _m13('dec:' + n, () => new THREE.MeshStandardMaterial({ map: lt, transparent: true, alphaTest: 0.04, roughness: 0.35, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 0.28, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const g = new THREE.Group();
  const c = new THREE.Mesh(cerv, mCerv), s = new THREE.Mesh(esp, P.foam), v = new THREE.Mesh(geo, P.glass), d = new THREE.Mesh(dec, mDec);
  c.castShadow = s.castShadow = true; v.renderOrder = 3; d.renderOrder = 4;
  const d2 = new THREE.Mesh(dec, mDec); d2.rotation.y = Math.PI; d2.renderOrder = 4;   // v14: la etiqueta también por detrás
  g.add(c, s, v, d, d2); return g;
}
// ── Don Simón: vasito de plástico con tinto y el cartón ──
function vasito13() {
  const h = 0.085, r0 = 0.027, r1 = 0.038;
  const geo = _g13('vasito', () => mergeGeos([_lathe([[0, 0], [r0, 0], [r1, h], [r1 - 0.0012, h], [r0 - 0.0012, 0.003], [0, 0.003]], 32), xf(new THREE.TorusGeometry(r1, 0.0018, 6, 32), { y: h, rx: Math.PI / 2 })]));
  const vino = _g13('vasito:vino', () => _lathe([[0, 0.004], [r0 - 0.0014, 0.004], [r0 + (r1 - r0) * 0.62 - 0.0014, h * 0.62], [0, h * 0.62]], 28));
  const mPl = _m13('plastico', () => new THREE.MeshStandardMaterial({ color: lin(0xf4f8ff), roughness: 0.12, metalness: 0, transparent: true, opacity: 0.26, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide }));
  const mVino = _m13('vinoPeleon', () => new THREE.MeshStandardMaterial({ color: lin(0x6a0a18), roughness: 0.12, emissive: lin(0x2a0008), emissiveIntensity: 0.5 }));
  const g = new THREE.Group(), v = new THREE.Mesh(geo, mPl), w = new THREE.Mesh(vino, mVino); v.renderOrder = 3; w.castShadow = true; g.add(w, v);
  g.scale.setScalar(1.15); return g;
}
function carton13(alto = 0.29) {
  const w = alto * 0.487, d = alto * 0.323;
  const geo = _g13('carton', () => new THREE.BoxGeometry(w, alto, d));
  const tf = tex13('donsimon_f'), ts = tex13('donsimon_s');
  const mf = _m13('ds:f', () => new THREE.MeshStandardMaterial({ map: tf, color: lin(0xe2ded8), emissive: 0xffffff, emissiveMap: tf, emissiveIntensity: 0.3, roughness: 0.55 }));
  const ms = _m13('ds:s', () => new THREE.MeshStandardMaterial({ map: ts, color: lin(0xe2ded8), emissive: 0xffffff, emissiveMap: ts, emissiveIntensity: 0.3, roughness: 0.55 }));
  const mt = _m13('ds:t', () => new THREE.MeshStandardMaterial({ color: lin(0xe9dcc4), roughness: 0.6 }));
  const mr = _m13('ds:r', () => new THREE.MeshStandardMaterial({ color: lin(0xd42a1a), roughness: 0.4 }));
  const caja = new THREE.Mesh(geo, [ms, ms, mt, mt, mf, mf]); caja.position.y = alto / 2; caja.castShadow = true;
  const tapon = new THREE.Mesh(_g13('ds:tapon', () => mergeGeos([new THREE.CylinderGeometry(0.019, 0.02, 0.016, 20), xf(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 20), { y: -0.008 })])), mr);
  tapon.position.set(w * 0.22, alto + 0.008, -d * 0.12); tapon.castShadow = true;
  const g = new THREE.Group(); g.add(caja, tapon); return g;
}
// ── Envoltorios con la escala que esperan las animaciones de la mesa ──
// Trato (jar): el grupo de fuera va a escala 1. Supertrato (bot): el de fuera va a 1,2, como el botellín de siempre.
const _trato13 = f => () => { const g = new THREE.Group(); g.add(f()); return g; };
const _super13 = f => () => { const w = new THREE.Group(), i = f(); i.scale.multiplyScalar(1 / 1.2); w.add(i); w.scale.setScalar(1.2); return w; };
Object.keys(CERVEZAS13).forEach(n => { JARRAS[n] = { jar: _trato13(() => cana13(n)), bot: _super13(() => botella13(n)) }; });
JARRAS.donsimon = { jar: _trato13(vasito13), bot: _super13(() => carton13()), vino: true };
JARRAS.tinto.vino = true;

// ── Jarra bávara: el barril pequeño es el Trato (a la izquierda) y la jarra de gres grande el Supertrato (a la derecha) ──
{
  const J = JARRAS.bavara, jarra12 = J.jar, barril12 = J.bot;
  J.jar = function () { const w = barril12(); w.scale.setScalar(1); w.children[0].scale.setScalar(0.82); return w; };
  J.bot = function () { const w = jarra12(); w.scale.setScalar(1.2); w.children[0].scale.set(1.1 / 1.2, 1.55 / 1.2, 1.1 / 1.2); w.userData.asaFuera = true; return w; };
  J.vaso = 'bot';   // en el brindis chocan las jarras de gres, no los barriles
  _JPREV.delete('bavara');
}
// las jarras de gres en fila (Supertratos) con el asa hacia fuera de la mesa, para que no se claven en la de al lado
buildCards = (o => function () {
  const r = o.apply(this, arguments);
  try { cardG.children.forEach(m => { if (m.userData && m.userData.asaFuera) { const p = m.position, l = Math.hypot(p.x, p.z) || 1; m.rotation.y = Math.atan2(-p.z / l, p.x / l); } }); } catch (e) { }
  return r;
})(buildCards);
window.buildCards = buildCards;

// ── Premios nuevos ──
{
  const nuevos = [
    { id: 'ja_donsimon', ref: 'donsimon', nombre: 'Don Simón', desc: 'Vasito de plástico de tinto · cartón de Don Simón', precio: 200, cond: [C9.tratos(5)] },
    { id: 'ja_mahou', ref: 'mahou', nombre: 'Mahou Clásica', desc: 'Caña de Mahou · botellín de Mahou Clásica', precio: 250, cond: [C9.partidas(3)] },
    { id: 'ja_sanmiguel', ref: 'sanmiguel', nombre: 'San Miguel', desc: 'Caña de San Miguel · botellín de San Miguel Especial', precio: 300, cond: [C9.tratos(12)] },
    { id: 'ja_victoria', ref: 'victoria', nombre: 'Victoria', desc: 'Caña de Victoria · botellín de Victoria Málaga', precio: 350, cond: [C9.ia(3)] },
    { id: 'ja_estrella', ref: 'estrella', nombre: 'Estrella Galicia', desc: 'Caña de Estrella · botellín de Estrella Galicia', precio: 450, cond: [C9.cap('c3')] },
    { id: 'ja_keler', ref: 'keler', nombre: 'Keler', desc: 'Caña de Keler · botellín de Keler 18', precio: 500, cond: [C9.cap('c6')] },
  ].map(x => Object.assign({ tipo: 'jarra' }, x));
  const orden = ['ja_cana', 'ja_donsimon', 'ja_mahou', 'ja_sanmiguel', 'ja_barro', 'ja_tinto', 'ja_victoria', 'ja_bavara', 'ja_estrella', 'ja_keler', 'ja_dorada'];
  const viejos = PREMIOS.filter(x => x.tipo === 'jarra'), i0 = PREMIOS.findIndex(x => x.tipo === 'jarra');
  const todos = viejos.concat(nuevos).sort((a, b) => (orden.indexOf(a.id) + 1 || 99) - (orden.indexOf(b.id) + 1 || 99));
  for (let i = PREMIOS.length - 1; i >= 0; i--) if (PREMIOS[i].tipo === 'jarra') PREMIOS.splice(i, 1);
  PREMIOS.splice(i0, 0, ...todos);
  PREMIO.ja_bavara.desc = 'Barril · jarra de gres con tapa';
  Object.assign(PREMIO, Object.fromEntries(PREMIOS.map(x => [x.id, x])));
}

// las fotos se cargan ya, y en cuanto están se rehacen las vistas previas de Premios que se pintaron sin ellas
{
  const ks = Object.keys(IMG13); let faltan = ks.length;
  ks.forEach(k => { const t = tex13(k), im = t.image; const listo = () => { if (--faltan === 0) { ['donsimon'].concat(Object.keys(CERVEZAS13)).forEach(n => _JPREV.delete(n)); try { if (typeof M7 !== 'undefined' && M7.pila && M7.pila.slice(-1)[0] === 'premios' && M7.tabP === 'jarra') M7.pinta(); } catch (e) { } } };
    if (im.complete && im.naturalWidth) listo(); else im.addEventListener('load', listo, { once: true }); });
}
