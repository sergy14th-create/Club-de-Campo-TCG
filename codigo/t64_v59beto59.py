"""v59 · Beto con su modelo GLB y su piano (el mismo sistema que el Zurdo, Alex, Guille y Vir).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, la expresión alegre, el teclado (sale tres veces, se encienden luces y bajan teclas, las frases son
distintas, el abanico se aparta), que el teclado cae sobre el tapete y no pisa cartas, el móvil (lo coge, sonríe, lo
guarda, la otra mano sujeta las cartas), que no quedan accesorios, el empalme, el cambio entre los cinco rivales, la
música (al compás del clip, obedece al silencio y al volumen, se para al cambiar de rival) y qué pasa si falla el GLB.
Uso: python3 t59_beto59.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v64/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v64.html'
res = {}
UNO = {'rivales': ['Beto'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Beto', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z59'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z59.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z59.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z59.mixer instanceof THREE.AnimationMixer && Z59.mixer !== Z53.mixer && Z59.mixer !== Z54.mixer && Z59.mixer !== Z55.mixer && Z59.mixer !== Z57.mixer && Z59.mixer.getRoot() === Z59.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z59.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z59.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z59.mixer._actions.length === 1 && Z59.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z59.estado(), H = Z59.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z59.pausa = true; Z59.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z59.estado(), s = Z59.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z59.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z59.ir(t); const e = Z59.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (N.Piano.scale.x > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const luces = [], teclas = []; for (let k = 1; k <= 16; k++) { const s = String(k).padStart(2, '0'); if (N['Luz_' + s].scale.x > 0.5) luces.push(k); const q = N['Tecla_' + s].quaternion; if (Math.abs(q.x) + Math.abs(q.z) > 0.01) teclas.push(k); }
        humo.push([+N.Piano.scale.x.toFixed(2), +(Math.max(W('Mano_R').distanceTo(W('Piano')), W('Mano_L').distanceTo(W('Piano'))) / e.esc).toFixed(3), +(N.Pose_R.morphTargetInfluences.reduce((a, b) => a + b, 0)).toFixed(2), luces.join('.'), teclas.join('.'), +((_v0.set(0, 0.224, 0.452).applyMatrix4(Z59.HOLD.matrixWorld).y - 0.008) / e.esc).toFixed(4), +(slotsX()).toFixed(3)]);
        jarra.push([+N.Movil.scale.x.toFixed(2), +(Math.min(W('Mano_R').distanceTo(W('Movil')), W('Mano_L').distanceTo(W('Movil'))) / e.esc).toFixed(3), +(N.Pose_L.morphTargetInfluences.reduce((a, b) => a + b, 0)).toFixed(2), +(N.Pose_R.morphTargetInfluences.reduce((a, b) => a + b, 0)).toFixed(2), N.Cabeza.quaternion.toArray().map(x => +x.toFixed(2)).join(','), libre(W('Movil')) ? 1 : 0]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Piano', 'Movil']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z59.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_mientras_toca': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    mor = P.evaluate("""()=>{ const N = Z59.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z59.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name).sort(); o.enlazadas = Z59.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name).sort();
      const quiero = ['Piano', 'Movil', 'Alegria_R', 'Alegria_L', 'Ojo_L', 'Ojo_R', 'Ceja_L', 'Ceja_R']; for (let k = 1; k <= 16; k++) { quiero.push('Tecla_' + String(k).padStart(2, '0')); quiero.push('Luz_' + String(k).padStart(2, '0')); }
      o.faltan = quiero.filter(n => !N[n]); o.huesos = N.Beto_Sentado.children[0].skeleton.bones.length;
      o.sinClic = [N.Piano, N.Movil, N.Tecla_01, N.Luz_01].every(m => { let ok = true; m.traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; }); return o; }""")
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] >= 1 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Pose_L.morphTargetInfluences', 'Pose_R.morphTargetInfluences'] and mor['enlazadas'] == ['Pose_L', 'Pose_R']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and len(set(v[2] for v in T)) > 3 and len(set(v[2] for v in D)) > 3,
                    'pose_L': mor['Pose_L']['dic'], 'pose_R': mor['Pose_R']['dic'], 'pistas': mor['pistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos']}
    rq = P.evaluate("""()=>{ const e = Z59.estado().retoque, b = {}; Z59.HOLD.traverse(o => { if (o.isSkinnedMesh && o.skeleton.bones.length === 19) { o.geometry.computeBoundingBox(); b[o.material.name] = [+o.geometry.boundingBox.max.z.toFixed(3), +o.geometry.boundingBox.max.x.toFixed(3)]; } }); return { e, gorra: b.Gorra, tejano: b.Tejano, otros: [Z53, Z54, Z55, Z57].map(z => z.estado().retoque || null) }; }""")
    res['retoques'] = {'ok': rq['e']['cuerpo'] > 1000 and rq['e']['visera'] > 100 and 0.62 < rq['gorra'][0] < 0.68 and rq['otros'] == [None] * 4, **rq, 'visera_antes': 0.45}
    res['expresiones'] = {'ok': X[9][0] > 0.5 and X[100][0] < 0.1 and X[100][1] > 0.5 and len(set(x[2] for x in X)) > 5, 'alegre_4_4': X[9], 'a_los_50': X[100]}
    hay = seg(T, lambda v: v[0] > 0.5); ratos = [t for i, t in enumerate(hay) if i == 0 or t - hay[i - 1] > 2]; fines = [t for i, t in enumerate(hay) if i == len(hay) - 1 or hay[i + 1] - t > 2]
    luz = seg(T, lambda v: v[3] != ''); primeras = [next((t for t in luz if t >= r), None) for r in ratos]
    frase = lambda a, b: [v[3] for v in T[a * 2:b * 2]]
    toca = [v for v in T if v[0] > 0.95]
    res['teclado'] = {'ok': len(ratos) == 3 and 16 <= ratos[0] <= 19 and 29.5 <= fines[0] <= 33.5 and 116 <= ratos[1] <= 119 and 129.5 <= fines[1] <= 133.5 and 150 <= ratos[2] <= 153 and 163.5 <= fines[2] <= 167.5
                      and primeras[0] is not None and 20 <= primeras[0] <= 20.5 and 120 <= primeras[1] <= 120.5 and 154 <= primeras[2] <= 154.5 and frase(120, 132) != frase(154, 166) and frase(20, 32) != frase(120, 132) and len(set(v[4] for v in toca)) > 4 and any(v[4] for v in toca)
                      and max(v[1] for v in T[42:58]) < 0.45 and T[0][0] == 0 and T[100][0] == 0 and T[359][0] == 0 and all(v[3] == '' for v in T if v[0] < 0.5) and rec['juguetesFuera'] == 0
                      and max(v[6] for v in T[42:58]) > 0.04 and abs(T[10][6]) < 0.02,
                      'sale': ratos, 'se_va': fines, 'primera_luz': primeras, 'frases_distintas': [frase(20, 32) != frase(120, 132), frase(120, 132) != frase(154, 166)], 'teclas_distintas_pulsadas': len(set(k for v in toca for k in v[4].split('.') if k)), 'luces_distintas': len(set(k for v in toca for k in v[3].split('.') if k)),
                      'manos_al_teclado_max': max(v[1] for v in T[42:62]), 'abanico_en_pantalla_reposo_y_tocando': [T[10][6], max(v[6] for v in T[42:62])]}
    mesa = P.evaluate("""()=>{ const o = {}; for (const t of [21, 122]) { Z59.ir(t); const N = Z59.nodos, e = Z59.estado(), H = Z59.HOLD, p = new THREE.Vector3(0, 0.224, 0.452).applyMatrix4(H.matrixWorld), b = new THREE.Box3().setFromObject(N.Piano); let pisa = [];
        for (const m of cardG.children) if (m.userData.role !== 'rhand') { const w = m.getWorldPosition(new THREE.Vector3()); if (w.x > b.min.x && w.x < b.max.x && w.z > b.min.z && w.z < b.max.z && w.y < 1.2) pisa.push(m.userData.role || '?'); }
        const esquina = Math.max(Math.hypot(b.min.x, b.min.z), Math.hypot(b.max.x, b.min.z), Math.hypot(b.min.x, b.max.z), Math.hypot(b.max.x, b.max.z)), q = N.Piano.getWorldPosition(new THREE.Vector3()).project(cam);
        o[t] = { r: +Math.hypot(p.x, p.z).toFixed(3), y: +p.y.toFixed(3), sobre_el_tapete: +((p.y - 0.008) / e.esc).toFixed(4), piano_de: +Math.hypot(0, b.max.z).toFixed(2), piano_a: +Math.abs(b.min.z).toFixed(2), ancho: +(b.max.x - b.min.x).toFixed(2), esquina_mas_lejos: +esquina.toFixed(2), pisa, en_pantalla: [+q.x.toFixed(2), +q.y.toFixed(2)], apoyo: e.apoyo }; } return o; }""")
    res['teclado_sobre_la_mesa'] = {'ok': all(abs(m['r'] - 4.18) < 0.02 and 0 <= m['sobre_el_tapete'] < 0.012 and not m['pisa'] and m['esquina_mas_lejos'] < 4.98 and abs(m['en_pantalla'][0]) < 0.3 for m in mesa.values()), **{'a_los_' + k: v for k, v in mesa.items()}}
    mov = seg(D, lambda v: v[0] > 0.5)
    res['telefono'] = {'ok': bool(mov) and 78 <= mov[0] <= 81 and 85.5 <= mov[-1] <= 89 and D[0][0] == 0 and D[100][0] == 0 and D[359][0] == 0 and D[164][1] < 0.2 and X[168][0] > 0.5 and X[158][0] < 0.1 and len(set(v[4] for v in D[158:178])) > 3 and max(v[5] for v in D[162:172]) == 1
                    and min(min(m) for m in rec['mano'][160:174]) < 0.2,
                    'desde': mov[0] if mov else None, 'hasta': mov[-1] if mov else None, 'mano_al_movil_a_los_82': D[164][1], 'sonrie_a_los_84': X[168][0], 'la_otra_mano_a_las_cartas': round(min(min(m) for m in rec['mano'][160:174]), 3), 'se_ve': max(v[5] for v in D[162:172])}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(44, 58) for a, b2 in zip(C[i], C[44]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(min(m) for m in M[44:58]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_mientras_toca': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z59.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z59.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z59.ir(179.2); Z59.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z59.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z59.pausa = true; }")
    for t in [4.4, 24, 83.8]: P.evaluate("(t)=>Z59.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z59.pausa = false; }")

    # cambio entre los cinco: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    ALEX = {'rivales': ['Alex'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; GUI = {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; VIR = {'rivales': ['Virginia'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
    tg = P.evaluate("()=>Z59.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, scene.children.length]")
    partida(P, ALEX, 'Z54'); a1 = vis(); partida(P, C1, 'Z53'); a2 = vis(); partida(P, UNO, 'Z59'); a3 = vis(); tg2 = P.evaluate("()=>Z59.estado().t")
    partida(P, GUI, 'Z55'); a4 = vis(); partida(P, VIR, 'Z57'); a5 = vis(); partida(P, UNO, 'Z59'); a6 = vis()
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59].map(z => [z.estado().cargas, z.estado().mezcladores])"); F = [False] * 5; uno = lambda k: [j == k for j in range(5)]
    res['cambio'] = {'ok': a1[:5] == uno(1) and a2[:5] == uno(0) and a3[:5] == uno(4) and a4[:5] == uno(2) and a5[:5] == uno(3) and a6[:5] == uno(4) and cu == [[1, 1]] * 5 and a6[5] == n0 + 4 and tg2 > tg, 'visibles': [a1, a2, a3, a4, a5, a6], 'cargas_y_mezcladores': cu}
    # la música: al compás del clip, obedece al silencio y al volumen, y se para al cambiar de rival
    P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} SETTINGS.muted = false; SETTINGS.vol.master = 1; SETTINGS.vol.musica = 1; }"); P.mouse.click(640, 330); P.wait_for_timeout(2500)
    au = lambda: P.evaluate("()=>{ const a = AUD59.el; return a ? { sonando: !a.paused, t: +a.currentTime.toFixed(2), clip: +Z59.tiempo.toFixed(2), vol: +a.volume.toFixed(3), dur: +(a.duration || 0).toFixed(1), bucle: a.loop, fallo: AUD59.fallo, bloq: AUD59.bloqueado, de: AUD59.de && AUD59.de.nombre } : null; }")
    s1 = au(); P.wait_for_timeout(3000); s2 = au()
    P.evaluate("()=>{ SETTINGS.vol.musica = 0.5; }"); P.wait_for_timeout(600); s3 = au()
    P.evaluate("()=>{ SETTINGS.muted = true; }"); P.wait_for_timeout(600); s4 = au()
    P.evaluate("()=>{ SETTINGS.muted = false; SETTINGS.vol.musica = 1; }"); P.wait_for_timeout(2500); s5 = au()
    P.evaluate("()=>{ Z59.ir(119.5); }"); P.wait_for_timeout(2600); s6 = au()
    cerca = lambda s: s and abs(((s['t'] - s['clip'] + 90) % 180) - 90) < 0.9   # la máquina de pruebas va a 2 fotogramas por segundo: el clip avanza a saltos de medio segundo
    partida(P, ALEX, 'Z54'); s7 = au(); P.evaluate("()=>{ try { closePoster(); } catch (e) {} G = {}; M7.abrir(); }"); P.wait_for_timeout(800); s8 = au(); P.evaluate("()=>M7.cerrar()")
    res['musica'] = {'ok': bool(s1) and s1['sonando'] and s1['bucle'] and abs(s1['dur'] - 180) < 0.5 and cerca(s1) and cerca(s2) and s2['t'] > s1['t'] and abs(s1['vol'] - 0.55) < 0.01 and abs(s3['vol'] - 0.55 * 0.25) < 0.01 and not s4['sonando'] and s5['sonando'] and cerca(s5) and cerca(s6) and 119 < s6['t'] < 125
                     and not s7['sonando'] and not s8['sonando'] and not s1['fallo'], 'al_empezar': s1, 'tres_segundos_despues': s2, 'musica_a_la_mitad': s3['vol'], 'en_silencio': s4['sonando'], 'al_quitar_el_silencio': s5, 'tras_saltar_al_119_5': s6, 'con_otro_rival': s7['sonando'], 'en_el_menu': s8['sonando']}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z59.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z59.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z59.estado().estado, vis: Z59.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z59.pausa = true; Z59.ir(24); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z59.estado()")
    P.evaluate("()=>Z59.ir(83.8)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_telefono.png'); P.evaluate("()=>{ Z59.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z59.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'teclado', 'teclado_sobre_la_mesa', 'telefono', 'musica', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
