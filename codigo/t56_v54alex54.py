"""v54 · Alex con su modelo GLB (el mismo sistema que el Zurdo), cuando es tu rival contra la máquina.
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s a velocidad 1 y con tiempo real, el encuadre igual
que el del Zurdo (el 35 % ya aplicado una sola vez), las cartas de verdad en los sitios del GLB, el humo (transparente, sin
sombra), el cigarro, la jarra y el beso, que las cartas se quedan en el aire, el empalme del bucle, el cambio entre el
Zurdo y Alex (solo uno a la vez, sin acumular modelos ni mezcladores), el capítulo 2 (con dos rivales) en PC y en móvil, y
qué pasa si su GLB no carga.
Uso: python3 t54_alex54.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v56/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v56.html'
res = {}
UNO = {'rivales': ['Alex'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Alex', 'Guille'], 'yo': 'Sergy', 'mazo': 64, 'capitulo': 'c2', 'escenario': 'bar'}


def partida(P, cfg, z='Z54'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z54.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z54.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible']
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z54.mixer instanceof THREE.AnimationMixer && Z54.mixer !== Z53.mixer && Z54.mixer.getRoot() === Z54.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z54.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z54.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z54.mixer._actions.length === 1 && Z54.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z54.estado(), H = Z54.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z54.pausa = true; Z54.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z54.estado(), s = Z54.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, pies = 0; const N = Z54.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = [];
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z54.ir(t); const e = Z54.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) tapadas++;
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        let h = 0; for (let i = 1; i <= 7; i++) h = Math.max(h, N['Humo_' + i].scale.x); humo.push(+h.toFixed(3)); jarra.push(+N.Jarra.scale.x.toFixed(3)); ojoJ.push(+N.Ojo_L.scale.y.toFixed(3)); ascua.push(+N.Ascua.scale.x.toFixed(3));
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, pies, humo, jarra, ojoJ, ascua, mano, cart, techo: Z54.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    H = rec['humo']; fuma = lambda a, z: max(H[int(a * 2):int(z * 2)])
    mat = P.evaluate("""()=>{ const hm = [], op = new Set(); Z54.HOLD.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (m.name === 'Humo') hm.push([m.transparent, m.depthWrite, m.depthTest, o.castShadow, !!m.map, +m.opacity.toFixed(2), m.side === THREE.DoubleSide]); else { op.add(m.name + ':' + m.transparent); } } });
      return { hm, otros: [...op], nodos: ['Cigarro', 'Ascua', 'Jarra', 'Jarra_Ojo_L', 'Jarra_Ojo_R', 'Humo_1', 'Humo_2', 'Humo_3', 'Humo_4', 'Humo_5', 'Humo_6', 'Humo_7'].filter(n => !Z54.nodos[n]) }; }""")
    res['humo'] = {'ok': fuma(16, 27) > 0.1 and fuma(64, 75) > 0.1 and fuma(142, 153) > 0.1 and max(H[0:20]) < 0.02 and fuma(40, 55) < 0.02 and fuma(110, 135) < 0.02 and len(mat['hm']) == 7 and all(m == [True, False, True, False, True, mat['hm'][0][5], True] for m in mat['hm']) and mat['hm'][0][5] < 1
                   and len(mat['otros']) >= 20 and all(o.endswith(':false') for o in mat['otros']) and not mat['nodos'], 'caladas': [fuma(16, 27), fuma(64, 75), fuma(142, 153)], 'material': mat['hm'][0] if mat['hm'] else None, 'otros_materiales': len(mat['otros']), 'faltan': mat['nodos']}
    J = rec['jarra']; fuera_j = [i * 0.5 for i, v in enumerate(J) if v > 0.5]; O = rec['ojoJ']
    res['jarra'] = {'ok': bool(fuera_j) and 91 <= fuera_j[0] <= 96 and 99 <= fuera_j[-1] <= 104 and max(J[:170]) < 0.05 and max(J[215:]) < 0.05 and min(O[194:197]) < 0.2 and O[188] > 0.9 and O[200] > 0.9, 'desde': fuera_j[0] if fuera_j else None, 'hasta': fuera_j[-1] if fuera_j else None, 'ojos_de_alex_antes': O[188], 'ojos_de_alex_en_el_beso': min(O[194:197])}
    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(184, 206) for a, b2 in zip(C[i], C[180]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.3 and max(max(m) for m in M[184:206]) > 0.25 and mov < 0.08 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_la_jarra': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z54.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Cigarro']) { const x = Z54.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z54.ir(179.2); Z54.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z54.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z54.pausa = true; }")
    for t in [0, 21, 97.5]: P.evaluate("(t)=>Z54.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z54.pausa = false; }")

    # cambio entre el Zurdo y Alex: solo uno a la vez, sin acumular modelos ni mezcladores, y sin reiniciar su animación
    ta = P.evaluate("()=>Z54.estado().t"); n0 = P.evaluate("()=>scene.children.length")
    partida(P, C1, 'Z53'); s1 = P.evaluate("()=>({ z: Z53.estado().visible, a: Z54.estado().visible, luz: Z53.estado().luz, encZ: [Z53.estado().esc, Z53.estado().escBase, Z53.estado().enfrente], n: scene.children.length, tz: Z53.estado().t })")
    partida(P, UNO, 'Z54'); s2 = P.evaluate("()=>({ z: Z53.estado().visible, a: Z54.estado().visible, ta: Z54.estado().t, n: scene.children.length, enc: [Z54.estado().esc, Z54.estado().escBase] })")
    partida(P, C1, 'Z53'); s3 = P.evaluate("()=>({ z: Z53.estado().visible, a: Z54.estado().visible, tz: Z53.estado().t, n: scene.children.length, ca: [Z53.estado().cargas, Z54.estado().cargas, Z53.estado().mezcladores, Z54.estado().mezcladores], rh: cardG.children.filter(m => m.userData.role === 'rhand').length, nz: Z53.estado().n })")
    res['cambio'] = {'ok': s1['z'] and not s1['a'] and s2['a'] and not s2['z'] and s3['z'] and not s3['a'] and s3['ca'] == [1, 1, 1, 1] and s1['n'] == s2['n'] == s3['n'] == n0 + 1 and s2['ta'] > ta and s3['tz'] > s1['tz'] and s3['rh'] == s3['nz']
                     and abs(s1['encZ'][0] / s1['encZ'][1] - 1.35) < 0.01 and s1['encZ'][2] and abs(s2['enc'][1] - s1['encZ'][1]) < 0.12, 's1': s1, 's2': s2, 's3': s3, 'objetos_en_escena': [n0, s1['n'], s2['n'], s3['n']]}

    # capítulo 2 (Alex y Guille, a los lados): Alex en su silla, a la vista; y desde la v55 Guille también, con sus cartas en las manos
    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, C2); P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z54.pausa = true; Z54.ir(21); }"); P.wait_for_timeout(600); P.screenshot(path=f'{OUT}/c2_pc.png')
    c2 = P.evaluate("()=>{ const e = Z54.estado(), g = G.players[2].hand.map(c => cardG.children.find(m => m.userData.tk === c.uid)).filter(Boolean); return { vis: e.visible, corrido: e.corrido, enfrente: e.enfrente, cabeza: e.cabeza, n: e.n, pid: e.pid, guille: g.length, escG: g.length ? +g[0].userData.base.s.x.toFixed(2) : null, arriba: e.arriba, techo: e.techo, g3d: Z55.visible, z: Z53.estado().visible }; }")
    res['capitulo_2_pc'] = {'ok': c2['vis'] and not c2['enfrente'] and c2['corrido'] == 0 and abs(c2['cabeza'][0]) < 0.95 and abs(c2['cabeza'][1]) < 0.95 and c2['guille'] > 0 and c2['escG'] != 0.72 and c2['g3d'] and not c2['z'], **c2}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z54.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z54.estado().estado, vis: Z54.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z54.pausa = true; Z54.ir(21); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z54.estado()")
    P.evaluate("()=>Z54.ir(97.5)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_jarra.png'); P.evaluate("()=>{ Z54.pausa = false; }")
    partida(P, C2); P.wait_for_timeout(1500); P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} Z54.pausa = true; Z54.ir(21); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_c2.png'); m2 = P.evaluate("()=>Z54.estado()")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['visible'] and not m2['enfrente'] and m2['corrido'] > 5 and abs(m2['cabeza'][0]) < 0.8 and m2['cargas'] == 1 and not m2.get('fallo'),
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'capitulo_2': {'esc': m2['esc'], 'corrido_grados': m2['corrido'], 'cabeza': m2['cabeza']}}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'humo', 'jarra', 'cartas_en_el_aire', 'empalme', 'movil', 'capitulo_2_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
