"""v60 · Román con su modelo GLB (el mismo sistema que el Zurdo, Alex, Guille, Vir y Beto).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, las dos soldaduras (placa, bobina y soldador; puntas juntas con brillo y vapor; el piloto al acabar),
la caja de herramientas (sale, se abren los cierres y la tapa, la llave inglesa, el destornillador, se guarda todo), que
la placa y la caja caen sobre el tapete y no pisan cartas, que el abanico se aparta, que no quedan accesorios, el vapor
transparente y los materiales con luz propia, el empalme, el cambio entre los seis rivales y qué pasa si falla el GLB.
Uso: python3 t60_roman60.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v64/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v64.html'
res = {}
UNO = {'rivales': ['Román'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Román', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z60'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z60.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z60.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z60.mixer instanceof THREE.AnimationMixer && Z60.mixer !== Z53.mixer && Z60.mixer !== Z54.mixer && Z60.mixer !== Z55.mixer && Z60.mixer !== Z57.mixer && Z60.mixer !== Z59.mixer && Z60.mixer.getRoot() === Z60.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z60.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z60.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z60.mixer._actions.length === 1 && Z60.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z60.estado(), H = Z60.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z60.pausa = true; Z60.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z60.estado(), s = Z60.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z60.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z60.ir(t); const e = Z60.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Circuito.scale.x, N.Caja_herramientas.scale.x) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        humo.push([S('Circuito'), S('Soldador'), S('Punto_soldadura'), S('Vapor_A'), S('Piloto'), S('Bobina_cable'), +((_v0.set(0, 0.224, 0.41).applyMatrix4(Z60.HOLD.matrixWorld).y - 0.008) / e.esc).toFixed(4), +(slotsX()).toFixed(3), cerca('Soldador'), S('Testigo'), S('Vapor_B')]);
        jarra.push([S('Caja_herramientas'), +N.Tapa.quaternion.x.toFixed(2), +N.Cierre_R.quaternion.x.toFixed(2), +N.Llave_inglesa.position.y.toFixed(3), +N.Destornillador.position.y.toFixed(3), cerca('Llave_inglesa'), cerca('Destornillador'), +N.Cierre_L.quaternion.x.toFixed(2), S('Llave_inglesa'), S('Destornillador')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Circuito', 'Caja_herramientas']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z60.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z60.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z60.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name).sort(); o.enlazadas = Z60.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name).sort();
      const quiero = ['Circuito', 'Bobina_cable', 'Soldador', 'Piloto', 'Punto_soldadura', 'Vapor_A', 'Vapor_B', 'Testigo', 'Caja_herramientas', 'Tapa', 'Llave_inglesa', 'Destornillador', 'Cierre_R', 'Cierre_L', 'Alegria_R', 'Alegria_L', 'Ojo_L', 'Ojo_R', 'Ceja_L', 'Ceja_R'];
      o.faltan = quiero.filter(n => !N[n]); o.huesos = N.Roman_Sentado.children[0].skeleton.bones.length; o.raiz = Z60.HOLD.children[0] && Z60.HOLD.children[0].children.map(c => c.name).join();
      const mats = {}; Z60.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Vapor|Encendido|Fundente|Reserva_24)$/.test(m.name)) mats[m.name] = { transparente: m.transparent, escribeFondo: m.depthWrite, opacidad: +m.opacity.toFixed(2), luz: m.emissive ? +(m.emissive.r + m.emissive.g + m.emissive.b).toFixed(2) : 0, sombra: x.castShadow }; }); o.mats = mats;
      o.sinClic = ['Circuito', 'Soldador', 'Bobina_cable', 'Caja_herramientas', 'Llave_inglesa', 'Destornillador', 'Vapor_A'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; }); return o; }""")
    V = mor['mats']
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] == 3 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Pose_L.morphTargetInfluences', 'Pose_R.morphTargetInfluences'] and mor['enlazadas'] == ['Pose_L', 'Pose_R']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'], 'pose_L': mor['Pose_L']['dic'], 'pose_R': mor['Pose_R']['dic'], 'pistas': mor['pistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos']}
    res['vapor_y_luces'] = {'ok': V['Vapor']['transparente'] and not V['Vapor']['escribeFondo'] and V['Vapor']['opacidad'] == 0.23 and not V['Vapor']['sombra'] and V['Encendido']['luz'] > 0.5 and V['Fundente']['luz'] > 0.5 and not V['Encendido']['transparente'], **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    pl = ratos(T, lambda v: v[0] > 0.5); so = ratos(T, lambda v: v[1] > 0.5); pu = ratos(T, lambda v: v[2] > 0.5); va = ratos(T, lambda v: v[3] > 0.5 and v[10] > 0.5); pi = ratos(T, lambda v: v[4] > 0.5); toca = [v for v in T if v[1] > 0.95]
    res['soldaduras'] = {'ok': len(pl[0]) == 2 and 17 <= pl[0][0] <= 20.5 and 32 <= pl[1][0] <= 35 and 128 <= pl[0][1] <= 131.5 and 143 <= pl[1][1] <= 146 and len(so[0]) == 2 and len(pu[0]) == 4 and pu == va
                         and T[48][2] > 0.5 and T[55][2] > 0.5 and T[270][2] > 0.5 and T[277][2] > 0.5 and T[44][2] < 0.1 and T[52][2] < 0.1 and len(pi[0]) == 2 and pl[1][0] - 6 <= pi[0][0] <= pl[1][0] and pi[1][0] >= pl[1][0] - 0.5 and T[48][4] < 0.1 and T[62][4] > 0.5 and T[284][4] > 0.5
                         and all(v[5] > 0.5 for v in T if v[0] > 0.95) and max(v[8] for v in toca) < 0.2 and all(max(v[0], v[1], v[2], v[3], v[4], v[5], v[9]) < 0.02 for v in (T[0], T[20], T[100], T[220], T[330], T[359])) and rec['juguetesFuera'] == 0
                         and max(v[7] for v in T[44:62]) > 0.04 and abs(T[10][7]) < 0.02,
                         'placa': pl, 'soldador': so, 'puntas_juntas_con_brillo': pu, 'vapor': va, 'piloto': pi, 'mano_al_soldador_max': max(v[8] for v in toca), 'abanico_en_pantalla_reposo_y_soldando': [T[10][7], max(v[7] for v in T[44:62])]}
    cj = ratos(D, lambda v: v[0] > 0.5); tp = ratos(D, lambda v: v[1] < -0.6); ci = ratos(D, lambda v: v[2] > 0.6 and v[7] != 0); ll = ratos(D, lambda v: v[3] > 0.12); de = ratos(D, lambda v: v[4] > 0.12)
    res['caja_de_herramientas'] = {'ok': cj[0] and len(cj[0]) == 1 and 68 <= cj[0][0] <= 71 and 98 <= cj[1][0] <= 101 and len(tp[0]) == 1 and 74 <= tp[0][0] <= 76 and D[152][1] < -0.6 and 92 <= tp[1][0] <= 95 and len(ci[0]) == 1 and ci[0][0] < tp[0][0] and ci[1][0] >= tp[1][0]
                                   and len(ll[0]) == 1 and ll[0][0] <= 81 <= ll[1][0] and D[162][5] < 0.1 and len(de[0]) == 1 and de[0][0] <= 89 <= de[1][0] and D[178][6] < 0.1 and ll[1][0] < de[0][0] and de[1][0] < tp[1][0] and abs(D[190][3] - D[150][3]) < 0.005 and abs(D[190][4] - D[150][4]) < 0.005
                                   and D[146][1] == 0 and D[196][1] == 0 and D[196][2] == 0 and all(max(v[0], v[8], v[9]) < 0.02 for v in (D[0], D[60], D[120], D[210], D[359])) and max(v[7] for v in T[146:194]) > 0.04,
                                   'caja': cj, 'cierres_sueltos': ci, 'tapa_abierta': tp, 'llave_inglesa_fuera': ll, 'destornillador_fuera': de, 'mano_a_la_llave_81': D[162][5], 'mano_al_destornillador_89': D[178][6], 'abanico_apartado': max(v[7] for v in T[146:194])}
    mesa = P.evaluate("""()=>{ const o = {}; for (const [t, n, base] of [[24, 'Circuito', [0, 0.224, 0.416]], [81, 'Caja_herramientas', [0, 0.224, 0.404]], [135, 'Circuito', [0, 0.224, 0.416]]]) { Z60.ir(t); const N = Z60.nodos, e = Z60.estado(), H = Z60.HOLD, p = new THREE.Vector3().fromArray(base).applyMatrix4(H.matrixWorld), w = N[n].getWorldPosition(new THREE.Vector3()), b = new THREE.Box3().setFromObject(n === 'Circuito' ? N.Circuito : N.Caja_herramientas); let pisa = [];
        const x0 = n === 'Circuito' ? b.min.x : -0.225 * e.esc, x1 = n === 'Circuito' ? b.max.x : 0.225 * e.esc, z0 = n === 'Circuito' ? b.min.z : p.z - 0.105 * e.esc, z1 = n === 'Circuito' ? b.max.z : p.z + 0.105 * e.esc;
        for (const m of cardG.children) if (m.userData.role !== 'rhand') { const c = m.getWorldPosition(new THREE.Vector3()); if (c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1 && c.y < 1.2) pisa.push(m.userData.role || '?'); }
        const q = w.clone().project(cam);
        o[t + '_' + n] = { nodo_en_su_sitio: +w.distanceTo(p).toFixed(3), r: +Math.hypot(p.x, p.z).toFixed(3), sobre_el_tapete: +((p.y - 0.008) / e.esc).toFixed(4), zona_de: +Math.abs(z1).toFixed(2), zona_a: +Math.abs(z0).toFixed(2), ancho: +(x1 - x0).toFixed(2), pisa, en_pantalla: [+q.x.toFixed(2), +q.y.toFixed(2)], base_del_objeto: +((b.min.y - 0.008) / e.esc).toFixed(4), apoyo: e.apoyo }; } return o; }""")
    res['sobre_la_mesa'] = {'ok': all(m['nodo_en_su_sitio'] < 0.02 and abs(m['r'] - 4.18) < 0.06 and 0 <= m['sobre_el_tapete'] < 0.012 and not m['pisa'] and abs(m['en_pantalla'][0]) < 0.3 and -0.005 <= m['base_del_objeto'] < 0.02 for m in mesa.values()), **mesa}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(44, 60) for a, b2 in zip(C[i], C[44]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(min(m) for m in M[44:60]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_mientras_suelda': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z60.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z60.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z60.ir(179.2); Z60.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z60.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z60.pausa = true; }")
    for t in [10, 27.5, 81]: P.evaluate("(t)=>Z60.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z60.pausa = false; }")

    # cambio entre los seis: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones; y el piano de Beto no suena con Román
    ALEX = {'rivales': ['Alex'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; GUI = {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; VIR = {'rivales': ['Virginia'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; BETO = {'rivales': ['Beto'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
    tg = P.evaluate("()=>Z60.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, scene.children.length]")
    partida(P, ALEX, 'Z54'); a1 = vis(); partida(P, C1, 'Z53'); a2 = vis(); partida(P, UNO, 'Z60'); a3 = vis(); tg2 = P.evaluate("()=>Z60.estado().t")
    partida(P, GUI, 'Z55'); a4 = vis(); partida(P, VIR, 'Z57'); a5 = vis(); partida(P, BETO, 'Z59'); a6 = vis()
    P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} SETTINGS.muted = false; SETTINGS.vol.master = 1; SETTINGS.vol.musica = 1; }"); P.mouse.click(640, 330); P.wait_for_timeout(2500); so1 = P.evaluate("()=>!!AUD59.el && !AUD59.el.paused")
    partida(P, UNO, 'Z60'); a7 = vis(); P.wait_for_timeout(800); so2 = P.evaluate("()=>!!AUD59.el && !AUD59.el.paused")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60].map(z => [z.estado().cargas, z.estado().mezcladores])"); uno = lambda k: [j == k for j in range(6)]
    res['cambio'] = {'ok': a1[:6] == uno(1) and a2[:6] == uno(0) and a3[:6] == uno(5) and a4[:6] == uno(2) and a5[:6] == uno(3) and a6[:6] == uno(4) and a7[:6] == uno(5) and cu == [[1, 1]] * 6 and a7[6] == n0 + 5 and tg2 > tg and so1 and not so2,
                     'visibles': [a1, a2, a3, a4, a5, a6, a7], 'cargas_y_mezcladores': cu, 'piano_con_beto_y_con_roman': [so1, so2], 'retoques_solo_beto': P.evaluate("()=>[!!Z59.estado().retoque, Z60.estado().retoque || null]")}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z60.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z60.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z60.estado().estado, vis: Z60.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z60.pausa = true; Z60.ir(27.5); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z60.estado()")
    P.evaluate("()=>Z60.ir(81)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_caja.png'); P.evaluate("()=>{ Z60.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z60.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'soldaduras', 'caja_de_herramientas', 'sobre_la_mesa', 'vapor_y_luces', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
