"""v66 · Kike con su modelo GLB (el mismo sistema que los otros once rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, la bandera de Alemania (a la derecha de la pantalla, en la mano, la tela ondea, a doble cara, negro-rojo-
dorado de arriba abajo, el abanico a la izquierda), el avión (en la mano derecha, despega, se inclina y gira, las luces de
las alas van con él, el abanico a la derecha), el rato con los dos a la vez (la pose de los 142 s, con otro ritmo de
bandera), que no quedan accesorios, el empalme, el cambio entre los doce rivales y qué pasa si falla el GLB.
Uso: python3 t66_kike66.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v66/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v66.html'
res = {}
UNO = {'rivales': ['Kike'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Kike', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z66'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z66.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z66.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z66.mixer instanceof THREE.AnimationMixer && Z66.mixer !== Z53.mixer && Z66.mixer !== Z54.mixer && Z66.mixer !== Z55.mixer && Z66.mixer !== Z57.mixer && Z66.mixer !== Z59.mixer && Z66.mixer !== Z60.mixer && Z66.mixer !== Z61.mixer && Z66.mixer !== Z62.mixer && Z66.mixer !== Z63.mixer && Z66.mixer !== Z64.mixer && Z66.mixer !== Z65.mixer && Z66.mixer.getRoot() === Z66.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z66.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z66.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z66.mixer._actions.length === 1 && Z66.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z66.estado(), H = Z66.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z66.pausa = true; Z66.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z66.estado(), s = Z66.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z66.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z66.ir(t); const e = Z66.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Asta.scale.x, N.Avion.scale.x) > 0.02 || Math.abs(slotsX()) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const P3 = n => N[n].position.toArray().map(x => +x.toFixed(3)).join(','), dd = (a, b2) => +(W(a).distanceTo(W(b2)) / e.esc).toFixed(3), TELA = () => { let r = null; N.Bandera_Alemania.traverse(x => { if (!r && x.morphTargetInfluences) r = x.morphTargetInfluences; }); return r ? r.map(x => +x.toFixed(2)).join(',') : ''; };
        const centro = n => { const bb = new THREE.Box3().setFromObject(N[n]); return bb.getCenter(new THREE.Vector3()); };
        humo.push([S('Asta'), Math.min(dd('Mano_R', 'Asta'), dd('Mano_L', 'Asta')), TELA(), Q('Asta') + '|' + P3('Asta'), +(slotsX()).toFixed(3), S('Asta') > 0.5 ? +centro('Bandera_Alemania').project(cam).x.toFixed(3) : null, dd('Mano_L', 'Asta') < dd('Mano_R', 'Asta') ? 'L' : 'R']);
        jarra.push([S('Avion'), dd('Mano_R', 'Avion'), Q('Avion'), P3('Avion'), S('Luz_R'), S('Luz_L'), +(slotsX()).toFixed(3), S('Avion') > 0.5 ? +centro('Avion').project(cam).x.toFixed(3) : null, +((W('Avion').y - 0.008) / e.esc).toFixed(3), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), +(N.Luz_R.getWorldPosition(new THREE.Vector3()).distanceTo(N.Luz_L.getWorldPosition(new THREE.Vector3())) / e.esc).toFixed(3)]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Asta', 'Avion']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z66.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z66.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z66.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z66.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort(); o.nPistas = Z66.mixer._actions[0].getClip().tracks.length;
      const quiero = ['Asta', 'Bandera_Alemania', 'Avion', 'Luz_R', 'Luz_L', 'Alegria_R', 'Alegria_L', 'Kike_Sentado'];
      o.faltan = quiero.filter(n => !N[n]); const sk = N.Kike_Sentado.children[0] && N.Kike_Sentado.children[0].skeleton ? N.Kike_Sentado.children[0].skeleton : N.Kike_Sentado.skeleton; o.huesos = sk ? sk.bones.length : 0; o.padres = [N.Asta.parent.name, N.Avion.parent.name, N.Bandera_Alemania.parent.name, N.Luz_R.parent.name, N.Luz_L.parent.name];
      Z66.ir(26); const fr = {}, mats = {}; N.Bandera_Alemania.traverse(x => { if (x.isMesh) { const m = [].concat(x.material)[0], bb = new THREE.Box3().setFromObject(x); fr[m.name] = +bb.getCenter(new THREE.Vector3()).y.toFixed(3); mats[m.name] = { dosCaras: m.side === THREE.DoubleSide, morph: !!m.morphTargets, n: x.morphTargetInfluences ? x.morphTargetInfluences.length : 0, color: '#' + m.color.getHexString() }; } }); o.franjas = fr;
      Z66.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Luz_babor|Luz_estribor|Turquesa)$/.test(m.name)) mats[m.name] = { luz: m.emissive ? +(m.emissive.r + m.emissive.g + m.emissive.b).toFixed(2) : 0, color: '#' + m.color.getHexString() }; }); o.mats = mats;
      o.sinClic = ['Asta', 'Bandera_Alemania', 'Avion', 'Luz_R', 'Luz_L'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      return o; }""")
    V = mor['mats']; F = mor['franjas']
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] >= 1 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Pose_L', 'Pose_R', 'Tricolor', 'Tricolor_1', 'Tricolor_2'] and mor['enlazadas'] == mor['pistas']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'] == ['Kike_Club_de_Campo_180s'] * 2 + ['Asta', 'Avion', 'Avion'], 'pose_R': mor['Pose_R']['dic'], 'pose_L': mor['Pose_L']['dic'], 'pistas': mor['pistas'], 'pistas_del_clip': mor['nPistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'padres': mor['padres']}
    res['telas'] = {'ok': all(V[n]['dosCaras'] and V[n]['morph'] and V[n]['n'] == 4 for n in ('Negro', 'Rojo', 'Dorado')) and F['Negro'] > F['Rojo'] > F['Dorado'] and V['Luz_babor']['color'] != V['Luz_estribor']['color'], 'franjas_altura': F, **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    ba = ratos(T, lambda v: v[0] > 0.5); a1, b1, a2, b2 = int(ba[0][0] * 2), int(ba[1][0] * 2), int(ba[0][1] * 2), int(ba[1][1] * 2); B1 = T[a1 + 5:b1 - 4]; B2 = T[a2 + 5:b2 - 4]; cad = lambda a, n: [v[2] + '|' + v[3] for v in T[a:a + n]]
    res['bandera'] = {'ok': len(ba[0]) == 2 and 17 <= ba[0][0] <= 21 and 34 <= ba[1][0] <= 38 and 132 <= ba[0][1] <= 136 and 146 <= ba[1][1] <= 150 and max(v[1] for v in B1 + B2) < 0.3 and len(set(v[2] for v in B1)) > 12 and len(set(v[3] for v in B1)) > 8 and len(set(v[2] for v in B2)) > 8
                      and cad(a1 + 5, 16) != cad(a2 + 5, 16) and min(v[5] for v in B1) > 0.03 and max(v[5] for v in B1 + B2) < 0.95 and max(v[4] for v in B1) < -0.03 and abs(T[10][4]) < 0.02 and all(v[0] < 0.02 for v in (T[0], T[20], T[100], T[160], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0,
                      'bandera': ba, 'en_la_mano_max': max(v[1] for v in B1 + B2), 'con_la_mano': sorted(set(v[6] for v in B1 + B2)), 'formas_de_la_tela': [len(set(v[2] for v in B1)), len(set(v[2] for v in B2))], 'posturas_del_asta': len(set(v[3] for v in B1)), 'otra_cadencia': cad(a1 + 5, 16) != cad(a2 + 5, 16), 'en_pantalla_x': [min(v[5] for v in B1 + B2), max(v[5] for v in B1 + B2)], 'abanico_en_pantalla_17_38': [min(v[4] for v in B1), max(v[4] for v in B1)]}
    av = ratos(D, lambda v: v[0] > 0.5); c1, d1, c2, d2 = int(av[0][0] * 2), int(av[1][0] * 2), int(av[0][1] * 2), int(av[1][1] * 2); A1 = D[c1 + 5:d1 - 4]; A2 = D[c2 + 5:d2 - 4]
    res['avion'] = {'ok': len(av[0]) == 2 and 67 <= av[0][0] <= 71 and 99 <= av[1][0] <= 103 and 132 <= av[0][1] <= 137 and 145 <= av[1][1] <= 150 and max(v[1] for v in A1 + A2) < 0.3 and all(D[i][1] < 0.3 for i in (150, 164, 188)) and len(set(v[2] for v in A1)) > 20 and len(set(v[3] for v in A1)) > 20
                    and max(v[8] for v in A1) - min(v[8] for v in A1) > 0.1 and all(v[4] > 0.9 and v[5] > 0.9 for v in A1 + A2) and max(v[10] for v in A1) - min(v[10] for v in A1) < 0.01 and min(v[6] for v in A1) > 0.03 and all(max(v[0], v[4], v[5]) < 0.02 for v in (D[0], D[60], D[120], D[220], D[310], D[359])),
                    'avion': av, 'en_la_mano_derecha_max': max(v[1] for v in A1 + A2), 'agarre_75_82_94': [D[150][1], D[164][1], D[188][1]], 'inclinaciones_distintas': len(set(v[2] for v in A1)), 'sube_y_baja': round(max(v[8] for v in A1) - min(v[8] for v in A1), 3), 'luces_con_el_avion': True, 'envergadura_fija': [min(v[10] for v in A1), max(v[10] for v in A1)], 'en_pantalla_x': [min(v[7] for v in A1 + A2), max(v[7] for v in A1 + A2)], 'abanico_en_pantalla_67_103': [min(v[6] for v in A1), max(v[6] for v in A1)]}
    res['los_dos_a_la_vez'] = {'ok': T[284][0] > 0.95 and D[284][0] > 0.95 and T[284][1] < 0.3 and D[284][1] < 0.3 and T[284][5] > 0.03 and D[284][7] < T[284][5] - 0.05 and all(T[i][0] > 0.95 and D[i][0] > 0.95 for i in range(276, 292)) and T[300][0] < 0.02 and D[300][0] < 0.02 and abs(T[304][4]) < 0.03,
                               'a_los_142': {'bandera': T[284][0], 'avion': D[284][0], 'bandera_en_la_mano': T[284][1], 'avion_en_la_mano': D[284][1], 'bandera_en_pantalla_x': T[284][5], 'avion_en_pantalla_x': D[284][7], 'abanico': T[284][4]}, 'abanico_de_vuelta_152': T[304][4]}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z66.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z66.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z66.ir(179.2); Z66.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z66.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z66.pausa = true; }")
    for t in [10, 26, 82, 142]: P.evaluate("(t)=>Z66.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z66.pausa = false; }")

    # cambio entre los doce: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Zurdo' if n == 'Sergy' else 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63', 'Z64', 'Z65', 'Z66']
    tg = P.evaluate("()=>Z66.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, Z63.visible, Z64.visible, Z65.visible, Z66.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(12)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (11, 'Kike'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel'), (9, 'Celes'), (10, 'Sergy'), (11, 'Kike')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:12] == uno(k), v[12]])
        if k == 11 and len(pasos) == 3: tg2 = P.evaluate("()=>Z66.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 12 and pasos[-1][2] == n0 + 11 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Kike')") == 4, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z66.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z66.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z66.estado().estado, vis: Z66.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z66.pausa = true; Z66.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z66.estado()")
    P.evaluate("()=>Z66.ir(142)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_los_dos.png'); P.evaluate("()=>{ Z66.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z66.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'bandera', 'avion', 'los_dos_a_la_vez', 'telas', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
