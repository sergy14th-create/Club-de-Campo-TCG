"""v55 · Guille con su modelo GLB (el mismo sistema que el Zurdo y Alex), cuando es tu rival contra la máquina.
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets (Pose_L y Pose_R: abrir, cabina y acariciar), los ojos alegres, la locomotora (sale tres veces, giran las
ruedas, la mano va con la cabina), el perrito y la caricia, que las cartas se quedan en el aire, el empalme, el cambio
entre Guille, Alex y el Zurdo sin duplicados, el capítulo 2 con Alex y Guille a la vez, y qué pasa si su GLB no carga.
Uso: python3 t55_guille55.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v57/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v57.html'
res = {}
UNO = {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Alex', 'Guille'], 'yo': 'Sergy', 'mazo': 64, 'capitulo': 'c2', 'escenario': 'bar'}


def partida(P, cfg, z='Z55'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z55.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z55.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>Z54.estado().estado") == 'sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z55.mixer instanceof THREE.AnimationMixer && Z55.mixer !== Z53.mixer && Z55.mixer !== Z54.mixer && Z55.mixer.getRoot() === Z55.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z55.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z55.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z55.mixer._actions.length === 1 && Z55.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z55.estado(), H = Z55.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z55.pausa = true; Z55.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z55.estado(), s = Z55.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, pies = 0; const N = Z55.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3());
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z55.ir(t); const e = Z55.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) tapadas++;
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        humo.push([+N.Tren.scale.x.toFixed(2), +(W('Mano_R').distanceTo(W('Tren')) / e.esc).toFixed(3), +N.Pose_R.morphTargetInfluences[1].toFixed(2), N.Eje_1.quaternion.toArray().map(x => +x.toFixed(3)).join(','), libre(W('Tren').add(new THREE.Vector3(0, 0.08 * e.esc, 0))) ? 1 : 0]);
        jarra.push([+N.Perrito.scale.x.toFixed(2), +(W('Mano_L').distanceTo(W('Cabeza_Perrito')) / e.esc).toFixed(3), +N.Pose_L.morphTargetInfluences[1].toFixed(2), +N.Pose_L.morphTargetInfluences[0].toFixed(2), +N.Ojito_L.scale.y.toFixed(2), libre(W('Cabeza_Perrito')) ? 1 : 0, N.Cola.quaternion.toArray().map(x => +x.toFixed(3)).join(',')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Tren', 'Perrito']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z55.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    mor = P.evaluate("""()=>{ const N = Z55.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name, geo: Object.keys(m.geometry.morphAttributes) }; }
      o.pistas = Z55.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name); o.enlazadas = Z55.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name);
      o.faltan = ['Tren', 'Eje_1', 'Eje_2', 'Eje_3', 'Biela', 'Perrito', 'Cabeza_Perrito', 'Oreja_L', 'Oreja_R', 'Ojito_L', 'Ojito_R', 'Patita_L', 'Patita_R', 'Cola', 'Ceja_L', 'Ceja_R', 'Ojo_L', 'Ojo_R', 'Alegria_L', 'Alegria_R'].filter(n => !N[n]); return o; }""")
    abre = seg(D, lambda v: v[2] > 0.5); cab = seg(T, lambda v: v[2] > 0.5)
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] == 2 and mor[n]['mat'] and 'position' in mor[n]['geo'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and len(mor['pistas']) == 2 and sorted(mor['enlazadas']) == ['Pose_L', 'Pose_R']
                    and bool(abre) and 80 <= abre[0] <= 83 and 85 <= abre[-1] <= 88 and bool(cab) and 17 <= cab[0] <= 20 and D[0][2] == 0 and D[0][3] == 0 and T[0][2] == 0 and D[158][2] < 0.05 and not mor['faltan'],
                    'pose_L': mor['Pose_L'], 'pose_R': mor['Pose_R'], 'pistas': mor['pistas'], 'enlazadas': mor['enlazadas'], 'acaricia': [abre[0], abre[-1]] if abre else None, 'cabina_desde': cab[0] if cab else None, 'faltan': mor['faltan']}
    res['expresiones'] = {'ok': X[9][0] > 0.5 and X[17][0] < 0.1 and X[17][1] > 0.8 and X[167][0] > 0.3 and len(set(x[2] for x in X)) > 5, 'alegres_4_4': X[9], 'concentrado_8_5': X[17], 'con_el_perrito_83_5': X[167]}
    tren = seg(T, lambda v: v[0] > 0.5); ratos = [t for i, t in enumerate(tren) if i == 0 or t - tren[i - 1] > 2]
    en_mano = [v[1] for v in T if v[0] > 0.9]
    res['locomotora'] = {'ok': len(ratos) == 3 and 17 <= ratos[0] <= 20 and 117 <= ratos[1] <= 120 and 151 <= ratos[2] <= 154 and T[0][0] == 0 and T[100][0] == 0 and T[44][3] != T[48][3] and max(en_mano) < 0.3 and max(v[4] for v in T[40:56]) == 1 and rec['juguetesFuera'] == 0,
                         'sale_en': ratos, 'mano_a_cabina_max': max(en_mano), 'ruedas_giran': T[44][3] != T[48][3], 'se_ve_sobre_la_mesa': max(v[4] for v in T[40:56]), 'fuera': rec['juguetesFuera']}
    perro = seg(D, lambda v: v[0] > 0.5); car = [v[1] for v in D[166:172]]
    res['perrito'] = {'ok': bool(perro) and 74 <= perro[0] <= 77 and 90 <= perro[-1] <= 93 and D[0][0] == 0 and D[300][0] == 0 and min(car) < 0.2 and D[158][1] > 0.3 and D[167][4] < 0.6 and D[156][4] > 0.8 and X[167][1] < 0.7 and len(set(v[6] for v in D[152:182])) > 5 and max(v[5] for v in D[160:176]) == 1,
                      'desde': perro[0] if perro else None, 'hasta': perro[-1] if perro else None, 'mano_a_cabeza_en_la_caricia': min(car), 'antes_79': D[158][1], 'ojitos_83_5': D[167][4], 'ojitos_78': D[156][4], 'ojos_de_guille_83_5': X[167][1], 'se_ve': max(v[5] for v in D[160:176])}
    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(164, 174) for a, b2 in zip(C[i], C[158]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.3 and max(max(m) for m in M[164:174]) > 0.25 and mov < 0.08 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_en_la_caricia': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z55.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z55.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z55.ir(179.2); Z55.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z55.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z55.pausa = true; }")
    for t in [4.4, 24, 83.4]: P.evaluate("(t)=>Z55.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z55.pausa = false; }")

    # cambio entre Guille, Alex y el Zurdo: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    ALEX = {'rivales': ['Alex'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
    tg = P.evaluate("()=>Z55.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, scene.children.length]")
    partida(P, ALEX, 'Z54'); a1 = vis(); partida(P, C1, 'Z53'); a2 = vis(); partida(P, UNO, 'Z55'); a3 = vis(); tg2 = P.evaluate("()=>Z55.estado().t")
    partida(P, ALEX, 'Z54'); a4 = vis(); partida(P, UNO, 'Z55'); a5 = vis()
    cu = P.evaluate("()=>[Z53, Z54, Z55].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': a1[:3] == [False, True, False] and a2[:3] == [True, False, False] and a3[:3] == [False, False, True] and a4[:3] == [False, True, False] and a5[:3] == [False, False, True] and cu == [[1, 1]] * 3
                     and a3[3] == a4[3] == a5[3] == n0 + 2 and tg2 > tg, 'visibles': [a1, a2, a3, a4, a5], 'cargas_y_mezcladores': cu, 'objetos_en_escena': [n0, a1[3], a2[3], a3[3], a4[3], a5[3]]}

    # capítulo 2 (Alex y Guille, a los lados): Alex en su silla, a la vista; las cartas de Guille, como siempre
    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, C2); P.wait_for_function("Z54.estado().estado === 'listo' && Z54.visible", timeout=90000)
    P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z55.pausa = true; Z54.pausa = true; Z55.ir(83.4); Z54.ir(21); }"); P.wait_for_timeout(600); P.screenshot(path=f'{OUT}/c2_pc.png')
    c2 = P.evaluate("""()=>{ const g = Z55.estado(), a = Z54.estado(), pos = e => G.players[e.pid].hand.map(c => cardG.children.find(m => m.userData.tk === c.uid).getWorldPosition(new THREE.Vector3()).toArray());
      const cerca = (P1, S) => Math.max(...P1.map(p => Math.min(...S.map(s => Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2])))));
      return { g: [g.visible, g.pid, g.n, g.cartasJuego, g.corrido, g.cabeza], a: [a.visible, a.pid, a.n, a.cartasJuego, a.corrido, a.cabeza], cartasG: +cerca(pos(g), g.sitiosGLB).toFixed(3), cartasA: +cerca(pos(a), a.sitiosGLB).toFixed(3), z: Z53.visible, mix: Z55.mixer !== Z54.mixer, luz: LUZ53.intensity, lote: g.lote }; }""")
    res['capitulo_2_pc'] = {'ok': c2['g'][0] and c2['a'][0] and c2['g'][1] != c2['a'][1] and c2['g'][2] == c2['g'][3] and c2['a'][2] == c2['a'][3] and c2['cartasG'] < 0.6 and c2['cartasA'] < 0.6 and not c2['z'] and c2['mix'] and c2['luz'] > 0 and not c2['lote']
                            and all(abs(v) < 0.97 for v in c2['g'][5] + c2['a'][5]) and c2['g'][5][0] < 0 < c2['a'][5][0], **c2}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z55.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z55.estado().estado, vis: Z55.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z55.pausa = true; Z55.ir(24); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z55.estado()")
    P.evaluate("()=>Z55.ir(83.4)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_perrito.png'); P.evaluate("()=>{ Z55.pausa = false; }")
    partida(P, C2); P.wait_for_function("Z54.estado().estado === 'listo' && Z54.visible", timeout=90000); P.wait_for_timeout(1500); P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z55.pausa = true; Z54.pausa = true; Z55.ir(83.4); Z54.ir(21); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_c2.png'); m2 = P.evaluate("()=>Z55.estado()"); m2a = P.evaluate("()=>Z54.estado()")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['visible'] and not m2['enfrente'] and m2['corrido'] > 5 and abs(m2['cabeza'][0]) < 0.8 and m2['cargas'] == 1 and not m2.get('fallo') and m2a['visible'] and abs(m2a['cabeza'][0]) < 0.8 and m2['cabeza'][0] < 0 < m2a['cabeza'][0],
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'capitulo_2': {'guille': [m2['esc'], m2['corrido'], m2['cabeza']], 'alex': [m2a['esc'], m2a['corrido'], m2a['cabeza']]}}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'locomotora', 'perrito', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_2_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
