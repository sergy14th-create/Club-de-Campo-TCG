"""v62 · Laura con su modelo GLB (el mismo sistema que los otros siete rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, el gato siamés (sale dos veces, a la derecha del jugador; la caricia y la mejilla en la palma; la cola
y la cabeza se mueven; la segunda vez con otro ritmo; el abanico a la izquierda), el portátil (se abre, teclas, corazón y
destellos con la cara alegre, se cierra y se guarda), que el gato y el portátil caen sobre el tapete y no pisan cartas,
la pantalla a doble cara con su ilustración, que no quedan accesorios, el empalme, el cambio entre los ocho rivales y
qué pasa si falla el GLB.
Uso: python3 t62_laura62.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v64/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v64.html'
res = {}
UNO = {'rivales': ['Laura'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Laura', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z62'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z62.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z62.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z62.mixer instanceof THREE.AnimationMixer && Z62.mixer !== Z53.mixer && Z62.mixer !== Z54.mixer && Z62.mixer !== Z55.mixer && Z62.mixer !== Z57.mixer && Z62.mixer !== Z59.mixer && Z62.mixer !== Z60.mixer && Z62.mixer !== Z61.mixer && Z62.mixer.getRoot() === Z62.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z62.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z62.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z62.mixer._actions.length === 1 && Z62.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z62.estado(), H = Z62.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z62.pausa = true; Z62.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z62.estado(), s = Z62.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z62.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z62.ir(t); const e = Z62.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Siames.scale.x, N.Portatil.scale.x) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        humo.push([S('Siames'), +(W('Mano_L').distanceTo(W('Cabeza_gato')) / e.esc).toFixed(3), +(W('Mano_R').distanceTo(W('Cabeza_gato')) / e.esc).toFixed(3), +((W('Siames').y - 0.008) / e.esc).toFixed(4), Q('Cola'), Q('Cabeza_gato'), +W('Siames').project(cam).x.toFixed(3), +(slotsX()).toFixed(3), Q('Cabeza'), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2)]);
        const pul = [1, 2, 3, 4, 5, 6, 7, 8].map(k => +N['Tecla_0' + k].position.y.toFixed(4));
        jarra.push([S('Portatil'), +N.Pantalla.quaternion.x.toFixed(2), pul, S('Corazon'), [0, 1, 2, 3, 4].filter(k => S('Destello_' + k) > 0.5).length, +(Math.max(W('Mano_R').distanceTo(W('Portatil')), W('Mano_L').distanceTo(W('Portatil'))) / e.esc).toFixed(3), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), +((W('Portatil').y - 0.008) / e.esc).toFixed(4), +W('Corazon').project(cam).y.toFixed(3)]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Siames', 'Portatil']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z62.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    import collections; base = [collections.Counter(v[2][k] for v in D[140:200]).most_common(1)[0][0] for k in range(8)]
    for v in D: v[2] = ''.join(str(k + 1) for k in range(8) if v[0] > 0.5 and abs(v[2][k] - base[k]) > 0.0005)
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z62.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z62.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name).sort(); o.enlazadas = Z62.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name).sort();
      const quiero = ['Siames', 'Cabeza_gato', 'Cola', 'Ojo_gato_R', 'Ojo_gato_L', 'Portatil', 'Pantalla', 'Corazon', 'Tecla_01', 'Tecla_02', 'Tecla_03', 'Tecla_04', 'Tecla_05', 'Tecla_06', 'Tecla_07', 'Tecla_08', 'Destello_0', 'Destello_1', 'Destello_2', 'Destello_3', 'Destello_4', 'Alegria_R', 'Alegria_L', 'Aura_Sentada'];
      o.faltan = quiero.filter(n => !N[n]); o.huesos = N.Aura_Sentada.children[0].skeleton.bones.length; o.raiz = Z62.HOLD.children[0] ? Z62.HOLD.children[0].name : null;
      const mats = {}; Z62.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Pantalla|Frambuesa|Lucero)$/.test(m.name)) mats[m.name] = { dosCaras: m.side === THREE.DoubleSide, textura: !!m.map, luz: m.emissive ? +(m.emissive.r + m.emissive.g + m.emissive.b).toFixed(2) : 0 }; }); o.mats = mats;
      o.sinClic = ['Siames', 'Cabeza_gato', 'Cola', 'Portatil', 'Pantalla', 'Corazon', 'Tecla_01', 'Destello_0'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; }); return o; }""")
    V = mor['mats']
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] >= 1 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Pose_L.morphTargetInfluences', 'Pose_R.morphTargetInfluences'] and mor['enlazadas'] == ['Pose_L', 'Pose_R']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'], 'pose_R': mor['Pose_R']['dic'], 'pose_L': mor['Pose_L']['dic'], 'pistas': mor['pistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'raiz': mor['raiz']}
    res['pantalla_y_luces'] = {'ok': V['Pantalla']['dosCaras'] and V['Pantalla']['textura'] and V['Pantalla']['luz'] > 0 and V['Frambuesa']['luz'] > 0 and V['Lucero']['luz'] > 0, **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8 and X[9][0] > 0.5, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X)), 'alegre_4_5': X[9]}
    ga = ratos(T, lambda v: v[0] > 0.5); a0, b0, a1, b1 = int(ga[0][0] * 2), int(ga[1][0] * 2), int(ga[0][1] * 2), int(ga[1][1] * 2); esta = [v for v in T if v[0] > 0.95]
    ritmo = lambda a, n: [v[4] + '|' + v[5] + '|' + str(v[1]) for v in T[a:a + n]]
    res['gato_siames'] = {'ok': len(ga[0]) == 2 and 17 <= ga[0][0] <= 20 and 35 <= ga[1][0] <= 38 and 132 <= ga[0][1] <= 135.5 and 147 <= ga[1][1] <= 150 and T[50][1] < 0.2 and T[58][1] < 0.25 and T[44][1] > T[50][1] and min(v[1] for v in T[a1:b1]) < 0.2
                          and len(set(v[4] for v in T[a0:b0])) > 6 and len(set(v[5] for v in T[a0:b0])) > 4 and len(set(v[8] for v in T[a0:b0])) > 3 and ritmo(a0, 28) != ritmo(a1, 28) and all(v[6] > 0.02 for v in esta) and all(abs(v[3] - 0.006) < 0.004 for v in T[42:70] + T[272:294])
                          and min(v[7] for v in T[46:66]) < -0.03 and abs(T[10][7]) < 0.02 and all(v[0] < 0.02 for v in (T[0], T[20], T[100], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0,
                          'gato': ga, 'caricia_25_mano_a_la_cabeza': T[50][1], 'mejilla_29': T[58][1], 'la_segunda_vez_min': min(v[1] for v in T[a1:b1]), 'colas_distintas': len(set(v[4] for v in T[a0:b0])), 'otro_ritmo': ritmo(a0, 28) != ritmo(a1, 28), 'gato_en_pantalla_x': [min(v[6] for v in esta), max(v[6] for v in esta)], 'abanico_en_pantalla': min(v[7] for v in T[46:66])}
    po = ratos(D, lambda v: v[0] > 0.5); ab = ratos(D, lambda v: v[1] > 0.7); co = ratos(D, lambda v: v[3] > 0.5); de = seg(D, lambda v: v[4] > 0); te = seg(D, lambda v: v[2] != ''); todas = set(k for v in D for k in v[2])
    res['portatil'] = {'ok': len(po[0]) == 1 and 67 <= po[0][0] <= 71 and 100 <= po[1][0] <= 103 and len(ab[0]) == 1 and 72 <= ab[0][0] <= 75 and 95 <= ab[1][0] <= 98 and len(te) >= 5 and 75 <= te[0] and te[-1] <= 89.5 and len(todas) >= 4 and max(v[5] for v in D[150:178]) < 0.45
                       and len(co[0]) == 1 and co[0][0] <= 91 <= co[1][0] and 88 <= co[0][0] and co[1][0] <= 96 and bool(de) and de[0] >= co[0][0] and de[-1] <= co[1][0] and max(v[4] for v in D) >= 3 and D[182][6] > 0.5 and D[160][6] < 0.1 and D[182][8] < 0.62
                       and D[198][1] == 0 and all(abs(v[7] - 0.006) < 0.004 for v in D[145:196]) and all(max(v[0], v[3]) < 0.02 and v[4] == 0 and v[2] == '' for v in (D[0], D[60], D[120], D[240], D[330], D[359])) and max(abs(T[i][7]) for i in range(150, 190)) > 0.03,
                       'portatil': po, 'abierto': ab, 'teclea_de': [te[0], te[-1]] if te else None, 'veces_tecleando': len(te), 'teclas_distintas': len(todas), 'manos_al_portatil_max': max(v[5] for v in D[150:178]), 'corazon': co, 'destellos_de': [de[0], de[-1]] if de else None, 'destellos_a_la_vez': max(v[4] for v in D), 'alegre_a_los_91': D[182][6], 'corazon_en_pantalla_y': D[182][8]}
    mesa = P.evaluate("""()=>{ const o = {}; for (const [t, n, base] of [[25, 'Siames', [0.388, 0.224, 0.366]], [81, 'Portatil', [0, 0.224, 0.357]], [140, 'Siames', [0.388, 0.224, 0.366]]]) { Z62.ir(t); const N = Z62.nodos, e = Z62.estado(), H = Z62.HOLD, p = new THREE.Vector3().fromArray(base).applyMatrix4(H.matrixWorld), w = N[n].getWorldPosition(new THREE.Vector3()), b = new THREE.Box3().setFromObject(N[n]); let pisa = [];
        for (const m of cardG.children) if (m.userData.role !== 'rhand') { const c = m.getWorldPosition(new THREE.Vector3()); if (c.x > b.min.x && c.x < b.max.x && c.z > b.min.z && c.z < b.max.z && c.y < 1.2) pisa.push(m.userData.role || '?'); }
        const q0 = b.min.clone().project(cam), q1 = b.max.clone().project(cam);
        o[t + '_' + n] = { nodo_en_su_sitio: +w.distanceTo(p).toFixed(3), r: +Math.hypot(p.x, p.z).toFixed(3), sobre_el_tapete: +((p.y - 0.008) / e.esc).toFixed(4), pisa, en_pantalla_x: [+Math.min(q0.x, q1.x).toFixed(2), +Math.max(q0.x, q1.x).toFixed(2)], base_del_objeto: +((b.min.y - 0.008) / e.esc).toFixed(4), apoyo: e.apoyo }; } return o; }""")
    res['sobre_la_mesa'] = {'ok': all(m['nodo_en_su_sitio'] < 0.02 and 0 <= m['sobre_el_tapete'] < 0.012 and not m['pisa'] and max(abs(x) for x in m['en_pantalla_x']) < 0.97 and -0.01 <= m['base_del_objeto'] < 0.02 for m in mesa.values()) and abs(mesa['81_Portatil']['r'] - 4.18) < 0.02, **mesa}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z62.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z62.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z62.ir(179.2); Z62.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z62.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z62.pausa = true; }")
    for t in [10, 25, 91]: P.evaluate("(t)=>Z62.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z62.pausa = false; }")

    # cambio entre los ocho: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62']
    tg = P.evaluate("()=>Z62.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(8)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (7, 'Laura'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:8] == uno(k), v[8]])
        if k == 7 and len(pasos) == 3: tg2 = P.evaluate("()=>Z62.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 8 and pasos[-1][2] == n0 + 7 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Laura')") == 17, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z62.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z62.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z62.estado().estado, vis: Z62.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z62.pausa = true; Z62.ir(25); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z62.estado()")
    P.evaluate("()=>Z62.ir(91)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_portatil.png'); P.evaluate("()=>{ Z62.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z62.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'gato_siames', 'portatil', 'sobre_la_mesa', 'pantalla_y_luces', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
