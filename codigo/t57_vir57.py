"""v57 · Vir con su modelo GLB (el mismo sistema que el Zurdo, Alex y Guille), cuando es tu rival contra la máquina.
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, la sonrisa, las dos firmas (la máquina en la mano derecha, la firma que se dibuja poco a poco sobre el
tapete y se retira, el abanico flotando), el perrito (se miran y sonríen, Vir no suelta el abanico), que la firma cae
sobre la mesa y no pisa cartas, el empalme, el cambio entre los cuatro rivales sin duplicados, el capítulo 8 con Vir a
un lado, y qué pasa si su GLB no carga.
Uso: python3 t57_vir57.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v57/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v57.html'
res = {}
UNO = {'rivales': ['Virginia'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Virginia', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'capitulo': 'c8', 'escenario': 'rural'}


def partida(P, cfg, z='Z57'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z57.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z57.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z57.mixer instanceof THREE.AnimationMixer && Z57.mixer !== Z53.mixer && Z57.mixer !== Z54.mixer && Z57.mixer !== Z55.mixer && Z57.mixer.getRoot() === Z57.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z57.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z57.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z57.mixer._actions.length === 1 && Z57.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z57.estado(), H = Z57.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z57.pausa = true; Z57.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z57.estado(), s = Z57.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, pies = 0; const N = Z57.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3());
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z57.ir(t); const e = Z57.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) tapadas++;
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        humo.push([+N.Maquina.scale.x.toFixed(2), +(W('Mano_R').distanceTo(W('Maquina')) / e.esc).toFixed(3), +N.Pose_R.morphTargetInfluences[1].toFixed(2), N.Firma_Vir.skeleton.bones.filter(b => b.scale.x > 0.5).length, +((W('Punta').y - 0.008) / e.esc).toFixed(4), +(Math.hypot(W('Punta').x - W('Centro_firma').x, W('Punta').z - W('Centro_firma').z) / e.esc).toFixed(3)]);
        jarra.push([+N.Perrito.scale.x.toFixed(2), +N.Alegria_Perro_L.scale.x.toFixed(2), +N.Pose_L.morphTargetInfluences[1].toFixed(2), +N.Pose_L.morphTargetInfluences[0].toFixed(2), +N.Ojito_L.scale.y.toFixed(2), libre(W('Cabeza_Perrito')) ? 1 : 0, N.Cola.quaternion.toArray().map(x => +x.toFixed(3)).join(','), N.Patita_L.quaternion.toArray().map(x => +x.toFixed(2)).join(',') + '|' + N.Patita_R.quaternion.toArray().map(x => +x.toFixed(2)).join(','), N.Cabeza.quaternion.toArray().map(x => +x.toFixed(2)).join(',')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Maquina', 'Perrito']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z57.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    mor = P.evaluate("""()=>{ const N = Z57.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name, geo: Object.keys(m.geometry.morphAttributes) }; }
      o.pistas = Z57.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name); o.enlazadas = Z57.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name);
      o.faltan = ['Alegria_R', 'Alegria_L', 'Alegria_Perro_R', 'Alegria_Perro_L', 'Ojo_L', 'Ojo_R', 'Ceja_L', 'Ceja_R', 'Coleta', 'Oreja_L', 'Oreja_R', 'Cola', 'Maquina', 'Punta', 'Firma', 'Centro_firma', 'Firma_Vir', 'Perrito', 'Cabeza_Perrito', 'Patita_L', 'Patita_R'].filter(n => !N[n]);
      const F = N.Firma_Vir; o.firma = { piel: !!F.isSkinnedMesh, huesos: F.skeleton.bones.length, trazos: F.skeleton.bones.filter(b => /^Trazo_/.test(b.name)).length, otra: F.skeleton !== N.Vir_Sentada.children[0].skeleton, cuerpo: N.Vir_Sentada.children[0].skeleton.bones.length, sinRecorte: F.frustumCulled === false, mat: F.material.name, sinClic: [F, N.Maquina, N.Perrito].every(m => { const h = []; m.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); return !h.length; }) };
      return o; }""")
    maq = seg(T, lambda v: v[2] > 0.5)
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] == 2 and mor[n]['mat'] and 'position' in mor[n]['geo'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Pose_R.morphTargetInfluences'] and mor['enlazadas'] == ['Pose_R']
                    and bool(maq) and T[0][2] == 0 and T[160][2] == 0 and not mor['faltan'] and mor['firma']['piel'] and mor['firma']['huesos'] == 118 and mor['firma']['otra'] and mor['firma']['cuerpo'] == 19 and mor['firma']['sinRecorte'] and mor['firma']['sinClic'],
                    'pose_L': mor['Pose_L']['dic'], 'pose_R': mor['Pose_R']['dic'], 'pistas': mor['pistas'], 'sujeta_la_maquina': [maq[0], maq[-1]] if maq else None, 'faltan': mor['faltan'], 'firma': mor['firma']}
    res['expresiones'] = {'ok': X[9][0] > 0.5 and X[40][0] < 0.1 and X[40][1] > 0.5 and len(set(x[2] for x in X)) > 5, 'sonrisa_4_4': X[9], 'a_los_20': X[40]}
    hay = seg(T, lambda v: v[0] > 0.5); ratos = [t for i, t in enumerate(hay) if i == 0 or t - hay[i - 1] > 2]; fines = [t for i, t in enumerate(hay) if i == len(hay) - 1 or hay[i + 1] - t > 2]
    tr = [v[3] for v in T]; lleno = max(tr); escribe = [v for v in T[40:64] if v[0] > 0.9]
    res['firma'] = {'ok': len(ratos) == 2 and 16 <= ratos[0] <= 19 and 34 <= fines[0] <= 36.5 and 116 <= ratos[1] <= 119 and 134 <= fines[1] <= 136.5 and lleno >= 100 and tr[65] == lleno and tr[265] == lleno and tr[0] == 0 and tr[30] == 0 and tr[80] == 0 and tr[160] == 0 and tr[280] == 0 and tr[359] == 0
                    and 0 < tr[44] < tr[52] < tr[60] <= lleno and tr[40:66] == sorted(tr[40:66]) and max(v[1] for v in T if v[0] > 0.9) < 0.3 and min(v[4] for v in escribe) < 0.02 and max(v[4] for v in escribe) < 0.12 and max(v[5] for v in escribe) < 0.2 and [v[3] for v in T[240:266]] == [v[3] for v in T[40:66]] and rec['juguetesFuera'] == 0,
                    'maquina_de': ratos, 'a': fines, 'trazos_en_total': lleno, 'trazos_a_los_22_26_30_32_5': [tr[44], tr[52], tr[60], tr[65]], 'restos_a_0_40_80_140_179_5': [tr[0], tr[80], tr[160], tr[280], tr[359]], 'mano_a_maquina_max': max(v[1] for v in T if v[0] > 0.9),
                    'punta_sobre_el_tapete_min_max': [min(v[4] for v in escribe), max(v[4] for v in escribe)], 'punta_al_centro_max': max(v[5] for v in escribe), 'segunda_igual': [v[3] for v in T[240:266]] == [v[3] for v in T[40:66]]}
    perro = seg(D, lambda v: v[0] > 0.5); M0 = rec['mano']
    res['perrito'] = {'ok': bool(perro) and 74 <= perro[0] <= 77 and 90 <= perro[-1] <= 93 and D[0][0] == 0 and D[300][0] == 0 and D[163][1] < 0.1 and X[163][0] < 0.1 and D[163][4] > 0.5 and X[163][1] > 0.5 and D[168][1] > 0.5 and X[168][0] > 0.5
                      and len(set(v[6] for v in D[152:182])) > 5 and len(set(v[7] for v in D[152:182])) > 2 and len(set(v[8] for v in D[152:182])) > 2 and max(v[5] for v in D[160:176]) == 1 and max(max(m) for m in M0[150:184]) < 0.2 and max(v[2] + v[3] for v in D[150:184]) < 0.05 and max(v[2] for v in T[150:184]) < 0.05,
                      'desde': perro[0] if perro else None, 'hasta': perro[-1] if perro else None, 'a_los_81_5_ojos_abiertos': [D[163][1], X[163][0], D[163][4], X[163][1]], 'a_los_84_sonrien': [D[168][1], X[168][0]], 'manos_al_abanico_max': round(max(max(m) for m in M0[150:184]), 3), 'se_ve': max(v[5] for v in D[160:176])}
    mesa = P.evaluate("""()=>{ Z57.ir(32.5); const N = Z57.nodos, e = Z57.estado(), c = N.Centro_firma.getWorldPosition(new THREE.Vector3()), H = Z57.HOLD, inv = H.matrixWorld.clone().invert(); let cerca = 9, quien = '';
      const mira = (o, n) => { const p = o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv); if (Math.abs(p.y - 0.224) < 0.25) { const d = Math.max(Math.abs(p.x + 0.351) / 0.11, Math.abs(p.z - 0.403) / 0.045); if (d < cerca) { cerca = d; quien = n; } } };
      for (const m of cardG.children) if (!(m.userData.role === 'rhand')) mira(m, 'carta ' + (m.userData.role || ''));
      const lado = new THREE.Vector3(1, 0, 0).applyQuaternion(H.getWorldQuaternion(new THREE.Quaternion())), alCam = cam.position.clone().sub(c).setY(0).normalize(), der = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), alCam);
      return { r: +Math.hypot(c.x, c.z).toFixed(3), y: +c.y.toFixed(3), sobre_el_tapete: +((c.y - 0.008) / e.esc).toFixed(4), dentro_del_canto: Math.hypot(c.x, c.z) + 0.11 * e.esc < 4.68 - 0.3 + 0.12, apoyo: e.apoyo, mas_cerca: +cerca.toFixed(2), quien, padres: new Set(['Carta_01', 'Carta_02', 'Carta_03', 'Carta_04', 'Carta_05', 'Carta_06'].map(n => N[n].parent)).size * (N.Carta_01.parent === N.Centro_firma.parent ? 1 : 9), se_lee_de_frente: +lado.dot(der).toFixed(3) }; }""")
    res['firma_sobre_la_mesa'] = {'ok': abs(mesa['r'] - 4.02) < 0.02 and 0 <= mesa['sobre_el_tapete'] < 0.012 and mesa['mas_cerca'] > 1 and mesa['se_lee_de_frente'] > 0.9 and mesa['padres'] == 1, **mesa}
    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(40, 66) for a, b2 in zip(C[i], C[30]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and max(m[0] for m in M[44:64]) > 0.15 and mov < 0.2 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_al_firmar': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z57.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z57.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z57.ir(179.2); Z57.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z57.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z57.pausa = true; }")
    for t in [4.4, 32.5, 83.8]: P.evaluate("(t)=>Z57.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z57.pausa = false; }")

    # cambio entre Vir, Guille, Alex y el Zurdo: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    ALEX = {'rivales': ['Alex'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; GUI = {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
    tg = P.evaluate("()=>Z57.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, scene.children.length]")
    partida(P, ALEX, 'Z54'); a1 = vis(); partida(P, C1, 'Z53'); a2 = vis(); partida(P, UNO, 'Z57'); a3 = vis(); tg2 = P.evaluate("()=>Z57.estado().t")
    partida(P, GUI, 'Z55'); a4 = vis(); partida(P, UNO, 'Z57'); a5 = vis()
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': a1[:4] == [False, True, False, False] and a2[:4] == [True, False, False, False] and a3[:4] == [False, False, False, True] and a4[:4] == [False, False, True, False] and a5[:4] == [False, False, False, True] and cu == [[1, 1]] * 4
                     and a5[4] == a3[4] + 1 == n0 + 3 and tg2 > tg, 'visibles': [a1, a2, a3, a4, a5], 'cargas_y_mezcladores': cu, 'objetos_en_escena': [n0, a1[4], a2[4], a3[4], a4[4], a5[4]]}

    # capítulo 8 (Virginia y Lidia, a los lados): Vir a la vista, con sus cartas y la firma sobre el tapete
    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, C2)
    P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z57.pausa = true; Z57.ir(32.5); }"); P.wait_for_timeout(600); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("""()=>{ const g = Z57.estado(), c = Z57.nodos.Centro_firma.getWorldPosition(new THREE.Vector3()), pos = e => G.players[e.pid].hand.map(c => cardG.children.find(m => m.userData.tk === c.uid).getWorldPosition(new THREE.Vector3()).toArray());
      const cerca = (P1, S) => Math.max(...P1.map(p => Math.min(...S.map(s => Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2])))));
      return { g: [g.visible, g.pid, g.n, g.cartasJuego, g.corrido, g.cabeza], enfrente: g.enfrente, cartas: +cerca(pos(g), g.sitiosGLB).toFixed(3), otros: [Z53.visible, Z54.visible, Z55.visible], luz: LUZ53.intensity, lote: g.lote, firma_r: +Math.hypot(c.x, c.z).toFixed(3), firma_sobre_el_tapete: +((c.y - 0.008) / g.esc).toFixed(4) }; }""")
    res['capitulo_8_pc'] = {'ok': c2['g'][0] and not c2['enfrente'] and c2['g'][2] == c2['g'][3] and c2['cartas'] < 0.6 and c2['otros'] == [False, False, False] and c2['luz'] > 0 and not c2['lote'] and all(abs(v) < 0.97 for v in c2['g'][5]) and abs(c2['firma_r'] - 4.02) < 0.02 and 0 <= c2['firma_sobre_el_tapete'] < 0.012, **c2}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z57.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z57.estado().estado, vis: Z57.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z57.pausa = true; Z57.ir(32.5); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z57.estado()")
    P.evaluate("()=>Z57.ir(83.8)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_perrito.png'); P.evaluate("()=>{ Z57.pausa = false; }")
    partida(P, C2); P.wait_for_timeout(1500); P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z57.pausa = true; Z57.ir(32.5); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>Z57.estado()")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['visible'] and not m2['enfrente'] and abs(m2['cabeza'][0]) < 0.85 and m2['cargas'] == 1 and not m2.get('fallo'),
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'capitulo_8': [m2['esc'], m2['corrido'], m2['cabeza']]}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'firma', 'perrito', 'firma_sobre_la_mesa', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
