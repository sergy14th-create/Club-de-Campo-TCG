"""v67 · Elvira con su modelo GLB y su silbido (el mismo sistema que los otros doce rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, los colores por vértice y el aro de la oreja, el águila (dos veces, a la derecha, se posa en el antebrazo,
mueve las alas, el abanico a la izquierda), la manguera (válvula en dos tandas, chorro, gotas y salpicaduras, la llama que
se apaga, el fuego sobre el tapete; la segunda vez cerrada), el silbido (las doce notas solo en su rato, ojos cerrados,
cabeza levantada) y su sonido (se decodifica una vez, arranca con el desfase del clip, una fuente por vuelta, se corta en
pausa, salto, silencio, fin del rato y cambio de rival; las notas salen aunque no suene), que no quedan accesorios, el
empalme, el cambio entre los trece rivales y qué pasa si falla el GLB.
Uso: python3 t67_elvira67.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v69/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v69.html'
res = {}
UNO = {'rivales': ['Elvira'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Elvira', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z67'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z67.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z67.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z67.mixer instanceof THREE.AnimationMixer && Z67.mixer !== Z53.mixer && Z67.mixer !== Z54.mixer && Z67.mixer !== Z55.mixer && Z67.mixer !== Z57.mixer && Z67.mixer !== Z59.mixer && Z67.mixer !== Z60.mixer && Z67.mixer !== Z61.mixer && Z67.mixer !== Z62.mixer && Z67.mixer !== Z63.mixer && Z67.mixer !== Z64.mixer && Z67.mixer !== Z65.mixer && Z67.mixer !== Z66.mixer && Z67.mixer.getRoot() === Z67.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z67.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z67.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z67.mixer._actions.length === 1 && Z67.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z67.estado(), H = Z67.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z67.pausa = true; Z67.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z67.estado(), s = Z67.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z67.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z67.ir(t); const e = Z67.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Aguila.scale.x, N.Manguera.scale.x) > 0.02 || Math.abs(slotsX()) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const P3 = n => N[n].position.toArray().map(x => +x.toFixed(3)).join(','), dd = (a, b2) => +(W(a).distanceTo(W(b2)) / e.esc).toFixed(3), centro = n => new THREE.Box3().setFromObject(N[n]).getCenter(new THREE.Vector3()), cuantos = (pre, n, dos) => { let k = 0; for (let i = 0; i < n; i++) if (S(pre + (dos ? String(i + 1).padStart(2, '0') : i)) > 0.5) k++; return k; };
        const cA = S('Aguila') > 0.5 ? centro('Aguila') : null;
        humo.push([S('Aguila'), cA ? +(Math.min(cA.distanceTo(W('Antebrazo_L')), cA.distanceTo(W('Antebrazo_R')), cA.distanceTo(W('Mano_L')), cA.distanceTo(W('Mano_R'))) / e.esc).toFixed(3) : null, Q('Ala_R') + '|' + Q('Ala_L'), Q('Aguila') + '|' + P3('Aguila'), +(slotsX()).toFixed(3), cA ? +cA.clone().project(cam).x.toFixed(3) : null, Q('Mirada_aguila') + '|' + Q('Cola')]);
        let fy = null; if (S('Llama_1') > 0.5) { const bb = new THREE.Box3().setFromObject(N.Fuego); fy = +((bb.min.y - 0.008) / e.esc).toFixed(3); }
        let ci = ''; N.Chorro.traverse(x => { if (!ci && x.morphTargetInfluences) ci = x.morphTargetInfluences.map(v => +v.toFixed(2)).join(','); });
        const notas = []; for (let i = 1; i <= 12; i++) if (S('Nota_' + String(i).padStart(2, '0')) > 0.5) notas.push(i);
        jarra.push([S('Manguera'), Math.min(dd('Mano_R', 'Manguera'), dd('Mano_L', 'Manguera')), Q('Valvula'), S('Chorro'), ci, cuantos('Gota_', 10), S('Salpicaduras'), cuantos('Rocio_', 13), [1, 2, 3, 4, 5].filter(k => S('Llama_' + k) > 0.5).length, fy, +(slotsX()).toFixed(3), S('Manguera') > 0.5 ? +centro('Manguera').project(cam).x.toFixed(3) : null, notas, +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), Q('Cabeza')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Aguila', 'Manguera', 'Nota_01', 'Nota_12', 'Llama_1', 'Chorro']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z67.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z67.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z67.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z67.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort(); o.nPistas = Z67.mixer._actions[0].getClip().tracks.length;
      const quiero = ['Aguila', 'Mirada_aguila', 'Ala_R', 'Ala_L', 'Cola', 'Manguera', 'Valvula', 'Chorro', 'Salpicaduras', 'Fuego', 'Silbido', 'Alegria_R', 'Alegria_L', 'Elvira_Sentado'].concat([...Array(12)].map((_, i) => 'Nota_' + String(i + 1).padStart(2, '0')), [...Array(10)].map((_, i) => 'Gota_' + i), [...Array(13)].map((_, i) => 'Rocio_' + i), [1, 2, 3, 4, 5].map(i => 'Llama_' + i));
      o.faltan = quiero.filter(n => !N[n]); const sk = N.Elvira_Sentado.children[0] && N.Elvira_Sentado.children[0].skeleton ? N.Elvira_Sentado.children[0].skeleton : N.Elvira_Sentado.skeleton; o.huesos = sk ? sk.bones.length : 0; o.padres = [N.Aguila.parent.name, N.Manguera.parent.name, N.Fuego.parent.name, N.Salpicaduras.parent.name, N.Silbido.parent.name, N.Chorro.parent.name, N.Nota_01.parent.name, N.Ala_R.parent.name];
      const mats = {}; let aros = 0, aroPadre = null, aroX = null; Z67.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) { if (m && /^(Miel|Vello|Cejas|Aro_plata_izquierdo|Agua|Silbido_Oro|Silbido_Turquesa|Silbido_Coral)$/.test(m.name)) mats[m.name] = { porVertice: !!m.vertexColors && !!x.geometry.attributes.color, metal: +m.metalness.toFixed(2), rugoso: +m.roughness.toFixed(2), color: '#' + m.color.getHexString(), textura: !!m.map };
        if (m && m.name === 'Aro_plata_izquierdo') { aros++; aroPadre = x.isSkinnedMesh ? 'malla con esqueleto' : x.parent.name; const g = x.geometry; g.computeBoundingBox(); aroX = +((g.boundingBox.min.x + g.boundingBox.max.x) / 2).toFixed(3); } } }); o.mats = mats; o.aro = { cuantos: aros, en: aroPadre, x_local: aroX };
      o.sinClic = ['Aguila', 'Ala_R', 'Manguera', 'Chorro', 'Salpicaduras', 'Fuego', 'Silbido', 'Nota_01'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      let rz = null; Z67.HOLD.traverse(x => { if (x.name === 'Elvira_Club_de_Campo_180s') rz = x; }); const S = rz.userData.silbido || {}; o.silbido = { en: rz.name, inicio: S.inicio, segundos: S.segundos, notas: (S.notas || []).length, mp3: String(S.audioDataUri || '').slice(0, 22), bytes: String(S.audioDataUri || '').length };
      Z67.ir(77); { const w = N.Fuego.getWorldPosition(new THREE.Vector3()), w2 = N.Salpicaduras.getWorldPosition(new THREE.Vector3()), b = new THREE.Box3().setFromObject(N.Fuego); let pisa = []; for (const c0 of cardG.children) if (c0.userData.role !== 'rhand') { const c = c0.getWorldPosition(new THREE.Vector3()); if (c.x > b.min.x && c.x < b.max.x && c.z > b.min.z && c.z < b.max.z && c.y < 1.2) pisa.push(c0.userData.role || '?'); }
        o.mesa = { fuego: rz.worldToLocal(w.clone()).toArray().map(x => +x.toFixed(3)), salpicaduras: rz.worldToLocal(w2.clone()).toArray().map(x => +x.toFixed(3)), r: +Math.hypot(w.x, w.z).toFixed(2), pisa }; }
      return o; }""")
    V = mor['mats']; Ms = mor['mesa']
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] >= 1 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and 'Pose_L' in mor['pistas'] and 'Pose_R' in mor['pistas'] and len(mor['pistas']) >= 3 and mor['enlazadas'] == mor['pistas']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'] == ['Elvira_Club_de_Campo_180s'] * 5 + ['Manguera', 'Silbido', 'Aguila'], 'pose_R': mor['Pose_R']['dic'], 'pose_L': mor['Pose_L']['dic'], 'pistas': mor['pistas'], 'pistas_del_clip': mor['nPistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'padres': mor['padres']}
    res['aspecto'] = {'ok': V['Miel']['porVertice'] and not V['Miel']['textura'] and V['Vello']['porVertice'] and V['Aro_plata_izquierdo']['metal'] > 0.6 and V['Aro_plata_izquierdo']['rugoso'] < 0.3 and mor['aro']['cuantos'] == 1 and mor['aro']['x_local'] > 0.1
                      and len(set(V[n]['color'] for n in ('Silbido_Oro', 'Silbido_Turquesa', 'Silbido_Coral'))) == 3, 'aro': mor['aro'], **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    ag = ratos(T, lambda v: v[0] > 0.5); a1, b1, a2, b2 = int(ag[0][0] * 2), int(ag[1][0] * 2), int(ag[0][1] * 2), int(ag[1][1] * 2); E1 = T[a1 + 2:b1 - 1]; E2 = T[a2 + 2:b2 - 1]; posada = [v for v in E1 if v[1] is not None and v[1] < 0.25]
    res['aguila'] = {'ok': len(ag[0]) == 2 and 17 <= ag[0][0] <= 22 and 33 <= ag[1][0] <= 38 and 132 <= ag[0][1] <= 137 and 145 <= ag[1][1] <= 150 and len(posada) >= 6 and len(set(v[2] for v in E1)) >= 5 and len(set(v[3] for v in E1)) > 8 and len(set(v[6] for v in E1)) > 3
                     and all(v[5] > 0.03 for v in posada) and max(v[5] for v in E1 + E2) < 0.97 and max(v[4] for v in E1[4:-4]) < -0.03 and abs(T[10][4]) < 0.02 and len(set(v[2] for v in E2)) >= 4 and all(v[0] < 0.02 for v in (T[0], T[20], T[100], T[160], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0,
                     'aguila': ag, 'posada_en_el_brazo_muestras': len(posada), 'mas_cerca_del_brazo': min(v[1] for v in E1), 'posturas_de_las_alas': [len(set(v[2] for v in E1)), len(set(v[2] for v in E2))], 'en_pantalla_x': [min(v[5] for v in E1 + E2), max(v[5] for v in E1 + E2)], 'abanico_en_pantalla_17_38': [min(v[4] for v in E1[4:-4]), max(v[4] for v in E1[4:-4])]}
    ma = ratos(D, lambda v: v[0] > 0.5); ch = ratos(D, lambda v: v[3] > 0.5); ll = ratos(D, lambda v: v[8] > 0); c1, d1, c2, d2 = int(ma[0][0] * 2), int(ma[1][0] * 2), int(ma[0][1] * 2), int(ma[1][1] * 2); M1 = D[c1 + 4:d1 - 3]; M2 = D[c2 + 4:d2 - 3]; con = [v for v in D if v[3] > 0.95]; fu = [v[9] for v in D if v[9] is not None]
    res['manguera'] = {'ok': len(ma[0]) == 2 and 67 <= ma[0][0] <= 71 and 99 <= ma[1][0] <= 103 and 132 <= ma[0][1] <= 136 and 146 <= ma[1][1] <= 150 and max(v[1] for v in M1 + M2) < 0.3 and len(ch[0]) == 2 and 74 <= ch[0][0] <= 79 and ch[1][1] <= 94 and ch[0][1] - ch[1][0] >= 1.5
                       and len(set(v[2] for v in M1)) >= 3 and len(set(v[2] for v in M2)) == 1 and all(v[3] < 0.02 for v in D[c2:d2 + 1]) and len(set(v[4] for v in con)) >= 4 and max(v[5] for v in con) >= 5 and max(v[7] for v in D) >= 5 and sum(1 for v in con if v[6] > 0.5) >= 0.8 * len(con)
                       and len(ll[0]) == 1 and 69 <= ll[0][0] <= 73 and 77 <= ll[1][0] <= 82 and ll[0][0] < ch[0][0] < ll[1][0] and D[154][3] > 0.5 and D[154][8] >= 1 and all(abs(y - 0.006) < 0.03 for y in fu) and abs(Ms['fuego'][0] + 0.67) < 0.03 and abs(Ms['fuego'][1] - 0.224) < 0.01 and abs(Ms['fuego'][2] - 0.428) < 0.03 and abs(Ms['salpicaduras'][0] + 0.67) < 0.03 and not Ms['pisa'] and Ms['r'] < 4.6
                       and min(v[10] for v in M1) > 0.03 and all(max(v[0], v[3], v[6]) < 0.02 and v[8] == 0 and v[5] == 0 and v[7] == 0 for v in (D[0], D[60], D[120], D[220], D[310], D[359])),
                       'manguera': ma, 'en_la_mano_max': max(v[1] for v in M1 + M2), 'chorro_dos_tandas': ch, 'valvula_posturas': [len(set(v[2] for v in M1)), len(set(v[2] for v in M2))], 'formas_del_chorro': len(set(v[4] for v in con)), 'gotas_a_la_vez': max(v[5] for v in con), 'salpicaduras_a_la_vez': max(v[7] for v in D), 'llama': ll, 'a_los_77_chorro_y_llamas': [D[154][3], D[154][8]], 'fuego_sobre_el_tapete': [min(fu), max(fu)], 'fuego_y_salpicaduras_local': [Ms['fuego'], Ms['salpicaduras']], 'pisa': Ms['pisa'], 'abanico_en_pantalla_67_103': [min(v[10] for v in M1), max(v[10] for v in M1)]}
    no = ratos(D, lambda v: len(v[12]) > 0); vistas = sorted(set(k for v in D for k in v[12])); orden = [v[12][0] for v in D if v[12]]
    res['silbido_notas'] = {'ok': len(no[0]) == 1 and 50 <= no[0][0] <= 50.5 and 56.5 <= no[1][0] <= 58.6 and vistas == list(range(1, 13)) and orden == sorted(orden) and len(D[102][12]) >= 1 and D[102][13] > 0.5 and D[104][14] != D[92][14] and D[104][14] != D[122][14] and D[92][0] < 0.02 and T[104][0] < 0.02
                            and all(len(v[12]) == 0 for v in D[:100] + D[118:]) and max(len(v[12]) for v in D) <= 4, 'notas': no, 'notas_vistas': vistas, 'en_orden': orden == sorted(orden), 'a_los_51': {'notas': D[102][12], 'ojos_cerrados': D[102][13]}, 'cabeza_levantada': D[104][14] != D[92][14], 'a_la_vez_max': max(len(v[12]) for v in D), 'en_el_glb': mor['silbido']}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z67.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z67.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z67.ir(179.2); Z67.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z67.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z67.pausa = true; }")
    for t in [10, 26, 51.12, 77, 141.5]: P.evaluate("(t)=>Z67.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z67.pausa = false; }")

    # el sonido del silbido: con el reloj del clip
    partida(P, UNO, 'Z67'); P.mouse.click(180, 300); P.wait_for_timeout(400)
    P.evaluate("()=>{ SETTINGS.muted = false; window._dec67 = 0; const o = sfx.decodifica67; sfx.decodifica67 = function (ab) { const r = o(ab); if (r) window._dec67++; return r; }; Z67.pausa = false; Z67.ir(40); }")
    try: P.wait_for_function("()=>SIL67.estado === 'listo' || SIL67.estado === 'fallo'", timeout=60000, polling=200)
    except Exception: pass
    est = lambda: P.evaluate("()=>{ const f = SIL67.fuente, t = Z67.tiempo % 180; return { estado: SIL67.estado, fallo: SIL67.fallo, suena: !!(f && !f.fin), pos: f && !f.fin ? +f.pos().toFixed(2) : null, clip: +(t - 50).toFixed(2), arranques: SIL67.arranques, dec: SIL67.decodificaciones, dura: SIL67.buf ? +SIL67.buf.duration.toFixed(2) : null, reloj: sfx.reloj67(), notas: [...Array(12)].filter((_, i) => Z67.nodos['Nota_' + String(i + 1).padStart(2, '0')].scale.x > 0.5).length }; }")
    def hasta(js, ms=40000):
        try: P.wait_for_function(js, timeout=ms, polling=100); return True
        except Exception: return False
    s0 = est()                                                                   # antes del rato: nada suena
    P.evaluate("()=>Z67.ir(49.7)"); ok1 = hasta("()=>SIL67.fuente && !SIL67.fuente.fin"); s1 = est()          # entra en el rato: arranca sola, con el desfase
    P.evaluate("()=>{ Z67.pausa = true; }"); ok2 = hasta("()=>!SIL67.fuente", 8000); s2 = est()                 # pausa a mitad: se corta
    P.evaluate("()=>{ Z67.pausa = false; }"); ok3 = hasta("()=>SIL67.fuente && !SIL67.fuente.fin"); s3 = est()  # sigue: se engancha donde va el clip
    P.evaluate("()=>Z67.ir(52.5)"); P.wait_for_timeout(900); ok4 = hasta("()=>SIL67.fuente && !SIL67.fuente.fin && Math.abs(SIL67.fuente.pos() - (Z67.tiempo % 180 - 50)) < 0.6"); s4 = est()   # salto: se vuelve a enganchar
    P.evaluate("()=>{ SETTINGS.muted = true; }"); ok5 = hasta("()=>!SIL67.fuente || SIL67.fuente.fin", 8000); P.evaluate("()=>Z67.ir(51.2)"); P.wait_for_timeout(700); s5 = est()   # en silencio: no suena y las notas salen
    P.evaluate("()=>{ SETTINGS.muted = false; Z67.ir(51.2); }"); ok6 = hasta("()=>SIL67.fuente && !SIL67.fuente.fin"); s6 = est()
    P.evaluate("()=>Z67.ir(57.5)"); ok7 = hasta("()=>!SIL67.fuente", 8000); s7 = est()                           # acaba el rato: se libera
    n7 = s7['arranques']; P.evaluate("()=>Z67.ir(179)"); P.wait_for_timeout(600); P.evaluate("()=>Z67.ir(49.8)"); ok8 = hasta("()=>SIL67.fuente && !SIL67.fuente.fin"); s8 = est()   # la vuelta siguiente: otra vez
    partida(P, {'rivales': ['Kike'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}, 'Z66'); P.wait_for_timeout(500); s9 = est()   # cambio de rival: se limpia
    cerca = lambda s: s['pos'] is not None and abs(s['pos'] - s['clip']) < 0.9
    res['silbido_sonido'] = {'ok': s0['estado'] == 'listo' and not s0['suena'] and s0['dec'] == 1 and 6.9 < s0['dura'] < 7.2 and ok1 and s1['suena'] and cerca(s1) and s1['arranques'] >= 1 and ok2 and not s2['suena'] and ok3 and s3['suena'] and cerca(s3) and ok4 and cerca(s4) and s4['pos'] > 2.4
                             and ok5 and not s5['suena'] and s5['notas'] >= 1 and ok6 and s6['suena'] and ok7 and not s7['suena'] and ok8 and s8['suena'] and s8['arranques'] > n7 and not s9['suena'] and s9['dec'] == 1 and s9['estado'] == 'listo',
                             'antes': s0, 'al_entrar': s1, 'en_pausa': s2, 'al_seguir': s3, 'tras_un_salto_a_52_5': s4, 'en_silencio': s5, 'con_sonido_otra_vez': s6, 'al_acabar': s7, 'vuelta_siguiente': s8, 'al_cambiar_de_rival': s9}
    # cambio entre los trece: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    partida(P, UNO, 'Z67')
    R = lambda n: {'rivales': [n], 'yo': 'Zurdo' if n == 'Sergy' else 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63', 'Z64', 'Z65', 'Z66', 'Z67']
    tg = P.evaluate("()=>Z67.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, Z63.visible, Z64.visible, Z65.visible, Z66.visible, Z67.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(13)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (12, 'Elvira'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel'), (9, 'Celes'), (10, 'Sergy'), (11, 'Kike'), (12, 'Elvira')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:13] == uno(k), v[13]])
        if k == 12 and len(pasos) == 3: tg2 = P.evaluate("()=>Z67.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 13 and pasos[-1][2] == n0 + 11 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Elvira')") == 6, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z67.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z67.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z67.estado().estado, vis: Z67.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z67.pausa = true; Z67.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z67.estado()")
    P.evaluate("()=>Z67.ir(51.12)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_silbido.png'); P.evaluate("()=>{ Z67.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z67.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'aguila', 'manguera', 'silbido_notas', 'silbido_sonido', 'aspecto', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
