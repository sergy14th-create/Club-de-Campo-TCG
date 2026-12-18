"""v61 · Eli con su modelo GLB (el mismo sistema que los otros seis rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, el plato de pasta (en la palma, en el aire, con el pulgar arriba y los ojos sonriendo; el abanico a la
izquierda), las banderas (España a la izquierda del jugador e Italia a la derecha, la tela ondea, no se recortan, el
abanico centrado; la segunda vez con otra cadencia), que no quedan accesorios, las telas a doble cara con su textura, el
empalme, el cambio entre los siete rivales, que sale en su evento y se desbloquea al ganar, y qué pasa si falla el GLB.
Uso: python3 t61_eli61.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v61/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v61.html'
res = {}
UNO = {'rivales': ['Eli'], 'yo': 'Sergy', 'mazo': 60, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Eli', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z61'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z61.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z61.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z61.mixer instanceof THREE.AnimationMixer && Z61.mixer !== Z53.mixer && Z61.mixer !== Z54.mixer && Z61.mixer !== Z55.mixer && Z61.mixer !== Z57.mixer && Z61.mixer !== Z59.mixer && Z61.mixer !== Z60.mixer && Z61.mixer.getRoot() === Z61.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z61.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z61.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z61.mixer._actions.length === 1 && Z61.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z61.estado(), H = Z61.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z61.pausa = true; Z61.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z61.estado(), s = Z61.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z61.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z61.ir(t); const e = Z61.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (N.Plato_pasta.scale.x > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        humo.push([S('Plato_pasta'), +N.Pose_R.morphTargetInfluences[3].toFixed(2), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), +((W('Plato_pasta').y - 0.008) / e.esc).toFixed(3), +(W('Mano_L').distanceTo(W('Plato_pasta')) / e.esc).toFixed(3), 0, 0, +(slotsX()).toFixed(3), +(W('Mano_R').distanceTo(W('Plato_pasta')) / e.esc).toFixed(3)]);
        let bx0 = 9, bx1 = -9, by1 = -9; if (S('Asta_Espana') > 0.5) for (const n of ['Bandera_Espana', 'Bandera_Italia', 'Asta_Espana', 'Asta_Italia']) { const b = new THREE.Box3().setFromObject(N[n]); for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = _v0.set(x, y, z).project(cam); bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); by1 = Math.max(by1, p.y); } }
        jarra.push([S('Asta_Espana'), S('Asta_Italia'), N.Bandera_Espana.morphTargetInfluences.map(x => x.toFixed(1)).join('/'), N.Bandera_Italia.morphTargetInfluences.map(x => x.toFixed(1)).join('/'), +W('Asta_Espana').project(cam).x.toFixed(3), +W('Asta_Italia').project(cam).x.toFixed(3), +bx0.toFixed(3), +bx1.toFixed(3), +by1.toFixed(3), +(W('Mano_R').distanceTo(W('Asta_Espana')) / e.esc).toFixed(3), +(W('Mano_L').distanceTo(W('Asta_Italia')) / e.esc).toFixed(3)]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Plato_pasta']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z61.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z61.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R', 'Bandera_Espana', 'Bandera_Italia']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name, dosCaras: m.material.side === THREE.DoubleSide, textura: !!m.material.map, material: m.material.name }; }
      o.pistas = Z61.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name).sort(); o.enlazadas = Z61.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name).sort();
      const quiero = ['Plato_pasta', 'Asta_Espana', 'Asta_Italia', 'Bandera_Espana', 'Bandera_Italia', 'Alegria_R', 'Alegria_L', 'Ojo_L', 'Ojo_R', 'Ceja_L', 'Ceja_R'];
      o.faltan = quiero.filter(n => !N[n]); o.huesos = N.Eli_Sentada.children[0].skeleton.bones.length; o.raiz = Z61.HOLD.children[0] ? Z61.HOLD.children[0].name : null;
      o.sinClic = ['Plato_pasta', 'Asta_Espana', 'Asta_Italia', 'Bandera_Espana', 'Bandera_Italia'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; }); return o; }""")
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] == 4 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R', 'Bandera_Espana', 'Bandera_Italia')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['Bandera_Espana']['padre'] == 'Asta_Espana' and mor['Bandera_Italia']['padre'] == 'Asta_Italia'
                    and mor['pistas'] == ['Bandera_Espana.morphTargetInfluences', 'Bandera_Italia.morphTargetInfluences', 'Pose_L.morphTargetInfluences', 'Pose_R.morphTargetInfluences'] and mor['enlazadas'] == ['Bandera_Espana', 'Bandera_Italia', 'Pose_L', 'Pose_R']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'], 'pose_R': mor['Pose_R']['dic'], 'bandera': mor['Bandera_Espana']['dic'], 'pistas': mor['pistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'raiz': mor['raiz']}
    res['telas'] = {'ok': all(mor[n]['dosCaras'] and mor[n]['textura'] for n in ('Bandera_Espana', 'Bandera_Italia')) and mor['Bandera_Espana']['material'] == 'Espana' and mor['Bandera_Italia']['material'] == 'Italia', 'espana': mor['Bandera_Espana'], 'italia': mor['Bandera_Italia']}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8 and X[9][0] > 0.5, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X)), 'alegre_4_5': X[9]}
    pl = ratos(T, lambda v: v[0] > 0.5); pu = ratos(T, lambda v: v[1] > 0.9)
    res['plato_de_pasta'] = {'ok': len(pl[0]) == 1 and 17 <= pl[0][0] <= 20.5 and 32 <= pl[1][0] <= 35 and len(pu[0]) == 1 and pu[0][0] <= 26 <= pu[1][0] and T[52][2] > 0.5 and T[52][3] > 0.12 and T[52][4] < 0.2 and T[52][8] > 0.25 and min(v[3] for v in T[44:62]) > 0.1 and T[52][7] < -0.04 and abs(T[10][7]) < 0.02
                             and all(v[0] < 0.02 and v[1] < 0.02 for v in (T[0], T[20], T[100], T[220], T[330], T[359])) and rec['juguetesFuera'] == 0,
                             'plato': pl, 'pulgar_arriba': pu, 'a_los_26': {'ojos_sonriendo': T[52][2], 'plato_sobre_el_tapete': T[52][3], 'mano_izquierda_al_plato': T[52][4], 'mano_derecha_al_plato': T[52][8], 'abanico_en_pantalla': T[52][7]}, 'altura_minima_del_plato': min(v[3] for v in T[44:62])}
    ba = ratos(D, lambda v: v[0] > 0.5 and v[1] > 0.5); alza = [v for v in D if v[0] > 0.95 and v[1] > 0.95]
    onda = lambda a, b: [v[2] + '|' + v[3] for v in D[a * 2:b * 2]]
    res['banderas'] = {'ok': len(ba[0]) == 2 and 68 <= ba[0][0] <= 71 and 86 <= ba[1][0] <= 89 and 128 <= ba[0][1] <= 131.5 and 143 <= ba[1][1] <= 146 and all(v[4] < -0.01 and v[5] > 0.01 for v in alza) and len(set(onda(72, 78))) > 8 and len(set(v[2] for v in D[144:156])) > 8 and len(set(v[3] for v in D[144:156])) > 8
                       and max(max(abs(v[6]), abs(v[7])) for v in alza) < 0.97 and max(v[8] for v in alza) < 0.62 and max(max(v[9], v[10]) for v in alza) < 0.2 and onda(71, 85) != onda(131, 145) and max(abs(T[i][7]) for i in range(146, 172)) < 0.03 and max(abs(T[i][7]) for i in range(266, 286)) < 0.03
                       and all(v[0] < 0.02 and v[1] < 0.02 and v[2] == '0.0/0.0/0.0/0.0' for v in (D[0], D[60], D[120], D[200], D[320], D[359])),
                       'banderas': ba, 'espana_e_italia_en_pantalla_74': [D[148][4], D[148][5]], 'formas_de_la_tela_72_78': len(set(onda(72, 78))), 'de_lado_a_lado': [min(v[6] for v in alza), max(v[7] for v in alza)], 'lo_mas_alto': max(v[8] for v in alza), 'manos_a_las_astas_max': max(max(v[9], v[10]) for v in alza), 'otra_cadencia': onda(71, 85) != onda(131, 145), 'abanico_centrado': max(abs(T[i][7]) for i in range(146, 172))}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 60) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(min(m) for m in M[46:60]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_plato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z61.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z61.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z61.ir(179.2); Z61.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z61.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z61.pausa = true; }")
    for t in [10, 26, 74]: P.evaluate("(t)=>Z61.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z61.pausa = false; }")

    # cambio entre los siete: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
    tg = P.evaluate("()=>Z61.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, scene.children.length]")
    partida(P, R('Alex'), 'Z54'); a1 = vis(); partida(P, C1, 'Z53'); a2 = vis(); partida(P, UNO, 'Z61'); a3 = vis(); tg2 = P.evaluate("()=>Z61.estado().t")
    partida(P, R('Guille'), 'Z55'); a4 = vis(); partida(P, R('Virginia'), 'Z57'); a5 = vis(); partida(P, R('Beto'), 'Z59'); a6 = vis(); partida(P, R('Román'), 'Z60'); a7 = vis(); partida(P, UNO, 'Z61'); a8 = vis()
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61].map(z => [z.estado().cargas, z.estado().mezcladores])"); uno = lambda k: [j == k for j in range(7)]
    res['cambio'] = {'ok': a1[:7] == uno(1) and a2[:7] == uno(0) and a3[:7] == uno(6) and a4[:7] == uno(2) and a5[:7] == uno(3) and a6[:7] == uno(4) and a7[:7] == uno(5) and a8[:7] == uno(6) and cu == [[1, 1]] * 7 and a8[7] == n0 + 6 and tg2 > tg,
                     'visibles': [a1, a2, a3, a4, a5, a6, a7, a8], 'cargas_y_mezcladores': cu}
    # su evento: el combate contra Eli es uno contra uno, así que sale ella; al ganar se desbloquea y luego puede ser tu rival en partidas de dos
    P.evaluate("()=>{ try { closePoster(); } catch (e) {} G = {}; M7.abrir(); }"); ev0 = P.evaluate("()=>({ mia: HISTORIA.desbloqueados().includes('Eli'), nivel: HISTORIA.caps.some(c => c.rivales.includes('Eli')) })")
    P.evaluate("()=>{ M7.cerrar(); EV43.jugar(); }"); P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500); P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
    P.wait_for_function("Z61.estado().estado === 'listo' && Z61.visible", timeout=120000); ev1 = P.evaluate("()=>({ evento: G.evento, n: G.players.length, quien: G.personajesAsign.map(p => p.name), enfrente: Z61.estado().enfrente, cartas: [Z61.estado().n, Z61.estado().cartasJuego], otros: [Z53, Z54, Z55, Z57, Z59, Z60].some(z => z.visible) })"); P.wait_for_timeout(1500); P.screenshot(path=f'{OUT}/evento.png')
    P.evaluate("()=>{ const h = G.humano; G.players.forEach(p => { p.ferlaner = 0; p.hand = p.hand.filter(c => c.tipo_carta !== 'corrupta'); }); G.players[h].ferlaner = 12; closePoster(); endGame(); try { closePoster(); } catch (e) {} }")
    ev2 = P.evaluate("()=>HISTORIA.desbloqueados().includes('Eli')")
    res['evento'] = {'ok': not ev0['mia'] and not ev0['nivel'] and ev1['evento'] == 'eli' and ev1['n'] == 2 and ev1['quien'][1] == 'Eli' and ev1['enfrente'] and ev1['cartas'][0] == ev1['cartas'][1] and not ev1['otros'] and ev2, 'antes': ev0, 'en_el_combate': ev1, 'desbloqueada_al_ganar': ev2}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z61.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z61.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z61.estado().estado, vis: Z61.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z61.pausa = true; Z61.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z61.estado()")
    P.evaluate("()=>Z61.ir(74)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_banderas.png'); P.evaluate("()=>{ Z61.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z61.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'plato_de_pasta', 'banderas', 'telas', 'evento', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
