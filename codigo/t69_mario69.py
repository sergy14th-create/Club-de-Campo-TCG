"""v69 · Mario con su modelo GLB y su claxon (el mismo sistema que los otros catorce rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, la piel por vértice y los tatuajes con su textura, el volante (dos veces, con las dos manos, gira, el
pulsador se hunde y las ondas salen justo a los 26, 33 y 141 s, otro ritmo la segunda vez), la cajetilla (en la mano, la
tapa se abre y se cierra, los filtros asoman, a los 83 s se ven) y el sonido del claxon (se decodifica una vez, una
pulsación por rato con el desfase del clip, no se repite aunque el clip vaya lento, se corta en pausa y al cambiar de
rival, callado en silencio con las ondas a la vista, vuelve a sonar tras el reinicio), que no quedan accesorios, el
empalme, el cambio entre los quince rivales y qué pasa si falla el GLB.
Uso: python3 t69_mario69.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v69/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v69.html'
res = {}
UNO = {'rivales': ['Mario'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Mario', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z69'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z69.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z69.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z69.mixer instanceof THREE.AnimationMixer && Z69.mixer !== Z53.mixer && Z69.mixer !== Z54.mixer && Z69.mixer !== Z55.mixer && Z69.mixer !== Z57.mixer && Z69.mixer !== Z59.mixer && Z69.mixer !== Z60.mixer && Z69.mixer !== Z61.mixer && Z69.mixer !== Z62.mixer && Z69.mixer !== Z63.mixer && Z69.mixer !== Z64.mixer && Z69.mixer !== Z65.mixer && Z69.mixer !== Z66.mixer && Z69.mixer !== Z67.mixer && Z69.mixer !== Z68.mixer && Z69.mixer.getRoot() === Z69.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z69.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z69.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z69.mixer._actions.length === 1 && Z69.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z69.estado(), H = Z69.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z69.pausa = true; Z69.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z69.estado(), s = Z69.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z69.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z69.ir(t); const e = Z69.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Volante.scale.x, N.Cajetilla.scale.x) > 0.02 || Math.abs(slotsX()) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const P3 = n => N[n].position.toArray().map(x => +x.toFixed(3)).join(','), dd = (a, b2) => +(W(a).distanceTo(W(b2)) / e.esc).toFixed(3), centro = n => new THREE.Box3().setFromObject(N[n]).getCenter(new THREE.Vector3()), pose = n => { let r = null; N[n].traverse(x => { if (!r && x.morphTargetInfluences) r = x.morphTargetInfluences; }); return r ? r.map(v => +v.toFixed(2)) : []; };
        const cV = S('Volante') > 0.5 ? centro('Volante') : null;
        humo.push([S('Volante'), cV ? +(Math.max(cV.distanceTo(W('Mano_L')), cV.distanceTo(W('Mano_R'))) / e.esc).toFixed(3) : null, Q('Volante'), +N.Pulsador.position.z.toFixed(4), S('Ondas_claxon'), +(slotsX()).toFixed(3), cV ? +cV.clone().project(cam).x.toFixed(3) : null, +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), Q('Mano_R') + '|' + Q('Mano_L')]);
        const cC = S('Cajetilla') > 0.5 ? centro('Cajetilla') : null;
        jarra.push([S('Cajetilla'), cC ? +(Math.min(cC.distanceTo(W('Mano_L')), cC.distanceTo(W('Mano_R'))) / e.esc).toFixed(3) : null, +Math.abs(N.Tapa.quaternion.x).toFixed(2), S('Filtros'), +N.Filtros.position.y.toFixed(3), +(slotsX()).toFixed(3), cC ? +cC.clone().project(cam).x.toFixed(3) : null, Q('Cajetilla') + '|' + P3('Cajetilla')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Volante', 'Cajetilla']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z69.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z69.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const pz = []; N[n].traverse(x => { if (x.isMesh) pz.push({ dic: Object.keys(x.morphTargetDictionary || {}), n: x.morphTargetInfluences ? x.morphTargetInfluences.length : 0, mat: [].concat(x.material).map(m => m.name + (m.morphTargets ? '' : '!')).join() }); }); o[n] = { piezas: pz, padre: N[n].parent.name }; }
      o.pistas = Z69.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z69.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort(); o.nPistas = Z69.mixer._actions[0].getClip().tracks.length;
      const quiero = ['Volante', 'Pulsador', 'Ondas_claxon', 'Cajetilla', 'Tapa', 'Filtros', 'Alegria_R', 'Alegria_L', 'Mario_Sentado', 'Pose_L', 'Pose_R'];
      o.faltan = quiero.filter(n => !N[n]); let sk = null; N.Mario_Sentado.traverse(x => { if (!sk && x.skeleton) sk = x.skeleton; }); o.huesos = sk ? sk.bones.length : 0; o.padres = [N.Volante.parent.name, N.Cajetilla.parent.name, N.Pulsador.parent.name, N.Ondas_claxon.parent.name, N.Tapa.parent.name, N.Filtros.parent.name];
      const mats = {}; Z69.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Piel|Tatuaje_brazo|Tatuaje_antebrazo|Bocina|Carmesi|Filtro)$/.test(m.name)) mats[m.name] = { textura: !!(m.map && m.map.image), tam: m.map && m.map.image ? [m.map.image.width, m.map.image.height] : null, porVertice: !!m.vertexColors && !!x.geometry.attributes.color, color: '#' + m.color.getHexString(), luz: m.emissive ? +(m.emissive.r + m.emissive.g + m.emissive.b).toFixed(2) : 0, en: x.isSkinnedMesh ? 'el cuerpo' : x.parent.name }; }); o.mats = mats;
      let rz = null; Z69.HOLD.traverse(x => { if (x.name === 'Mario_Club_de_Campo_180s') rz = x; }); const c = rz.userData.claxon || {}; o.claxon = { inicios: c.inicios, segundos: c.segundos, mp3: String(c.audioDataUri || '').slice(0, 22), bytes: String(c.audioDataUri || '').length };
      o.sinClic = ['Volante', 'Pulsador', 'Ondas_claxon', 'Cajetilla', 'Tapa', 'Filtros', 'Pose_L'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      return o; }""")
    V = mor['mats']
    res['manos'] = {'ok': all(len(mor[n]['piezas']) >= 1 and all(p['n'] >= 1 and '!' not in p['mat'] for p in mor[n]['piezas']) for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and len(mor['pistas']) >= 2 and mor['enlazadas'] == mor['pistas']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'] == ['Mario_Club_de_Campo_180s'] * 2 + ['Volante', 'Volante', 'Cajetilla', 'Cajetilla'], 'pose_L': mor['Pose_L'], 'pose_R': mor['Pose_R'], 'pistas': mor['pistas'], 'pistas_del_clip': mor['nPistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'padres': mor['padres']}
    res['aspecto'] = {'ok': V['Piel']['porVertice'] and not V['Piel']['textura'] and all(V[n]['textura'] and V[n]['tam'] == [512, 512] and V[n]['color'] == '#ffffff' and V[n]['en'] == 'el cuerpo' for n in ('Tatuaje_brazo', 'Tatuaje_antebrazo')) and V['Bocina']['luz'] > 0, **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    vo = ratos(T, lambda v: v[0] > 0.5); a1, b1, a2, b2 = int(vo[0][0] * 2), int(vo[1][0] * 2), int(vo[0][1] * 2), int(vo[1][1] * 2); U1 = T[a1 + 4:b1 - 3]; U2 = T[a2 + 4:b2 - 3]; rit = lambda a, n: [v[2] + '|' + v[8] for v in T[a:a + n]]
    pulsa = seg(T, lambda v: v[3] > 0.004); ondas = seg(T, lambda v: v[4] > 0.5); toca = lambda t: any(i <= t <= i + 1.52 for i in mor['claxon']['inicios'])
    res['volante'] = {'ok': len(vo[0]) == 2 and 17 <= vo[0][0] <= 21 and 34 <= vo[1][0] <= 38 and 132 <= vo[0][1] <= 136 and 146 <= vo[1][1] <= 150 and max(v[1] for v in U1 + U2) < 0.45 and len(set(v[2] for v in U1)) > 10 and len(set(v[2] for v in U2)) > 8 and rit(a1 + 4, 16) != rit(a2 + 4, 16)
                      and pulsa == [26.0, 26.5, 27.0, 33.0, 33.5, 34.0, 141.0, 141.5, 142.0] and all(toca(t) for t in ondas) and all(t in ondas for t in (26.5, 27.0, 33.5, 34.0, 141.5, 142.0)) and all(T[i][7] > 0.5 for i in (53, 67, 283)) and min(abs(v[5]) for v in U1 + U2) > 0.03 and len(set(v[5] > 0 for v in U1 + U2)) == 1 and abs(T[10][5]) < 0.02
                      and max(abs(v[6]) for v in U1 + U2) < 0.9 and all(v[0] < 0.02 and v[4] < 0.02 for v in (T[0], T[20], T[100], T[160], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0, 'volante': vo, 'con_las_dos_manos_max': max(v[1] for v in U1 + U2), 'giros_distintos': [len(set(v[2] for v in U1)), len(set(v[2] for v in U2))],
                      'pulsador_hundido_en': pulsa, 'ondas_en': ondas, 'ojos_alegres_al_pitar': [T[i][7] for i in (53, 67, 283)], 'otro_ritmo': rit(a1 + 4, 16) != rit(a2 + 4, 16), 'abanico_en_pantalla': [min(v[5] for v in U1 + U2), max(v[5] for v in U1 + U2)]}
    ca = ratos(D, lambda v: v[0] > 0.5); ab = ratos(D, lambda v: v[2] > 0.5); c, d2 = int(ca[0][0] * 2), int(ca[1][0] * 2); K1 = D[c + 4:d2 - 3]; abierta = [v for v in D if v[2] > 0.7]
    res['cajetilla'] = {'ok': len(ca[0]) == 1 and 67 <= ca[0][0] <= 72 and 98 <= ca[1][0] <= 103 and max(v[1] for v in K1) < 0.3 and len(ab[0]) == 1 and 75 <= ab[0][0] <= 80 and 89 <= ab[1][0] <= 94 and D[148][2] < 0.05 and D[190][2] < 0.05 and D[166][2] > 0.7 and D[166][3] > 0.95
                        and len(set(v[4] for v in abierta)) >= 4 and max(v[4] for v in abierta) > min(v[4] for v in D[c + 4:c + 8]) + 0.02 and len(set(v[7] for v in K1)) > 8 and min(abs(v[5]) for v in K1) > 0.03 and len(set(v[5] > 0 for v in K1)) == 1 and max(abs(v[6]) for v in K1) < 0.9
                        and all(max(v[0], v[3]) < 0.02 for v in (D[0], D[60], D[120], D[220], D[310], D[359])), 'cajetilla': ca, 'en_la_mano_max': max(v[1] for v in K1), 'tapa_abierta': ab, 'a_los_83': {'tapa': D[166][2], 'filtros': D[166][3], 'filtros_altura': D[166][4]}, 'filtros_alturas_distintas': len(set(v[4] for v in abierta)), 'filtros_suben': round(max(v[4] for v in abierta) - min(v[4] for v in D[c + 4:c + 8]), 3), 'abanico_en_pantalla': [min(v[5] for v in K1), max(v[5] for v in K1)], 'en_el_glb': mor['claxon']}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z69.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z69.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z69.ir(179.2); Z69.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z69.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z69.pausa = true; }")
    for t in [10, 26.5, 83, 141.5]: P.evaluate("(t)=>Z69.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z69.pausa = false; }")

    # el sonido del claxon: con el reloj del clip. Cada arranque se apunta en la propia página (a qué segundo del clip y con qué desfase)
    partida(P, UNO, 'Z69'); P.mouse.click(180, 300); P.wait_for_timeout(400)
    P.evaluate("()=>{ SETTINGS.muted = false; window._arr69 = []; const o = sfx.muestra67; sfx.muestra67 = function (buf, desde, g) { const r = o(buf, desde, g); if (r && buf === CLX69.buf) window._arr69.push([+(Z69.tiempo % 180).toFixed(2), +desde.toFixed(2)]); return r; }; Z69.pausa = false; Z69.ir(20); }")
    try: P.wait_for_function("()=>CLX69.estado === 'listo' || CLX69.estado === 'fallo'", timeout=60000, polling=200)
    except Exception: pass
    def hasta(js, ms=60000):
        try: P.wait_for_function(js, timeout=ms, polling=50); return True
        except Exception: return False
    arr = lambda: P.evaluate("()=>window._arr69.slice()")
    s0 = P.evaluate("()=>({ estado: CLX69.estado, fallo: CLX69.fallo, suena: !!CLX69.fuente, dec: CLX69.decodificaciones, dura: CLX69.buf ? +CLX69.buf.duration.toFixed(2) : null, arranques: window._arr69.length })")
    P.evaluate("()=>Z69.ir(25.7)"); ok1 = hasta("()=>Z69.tiempo % 180 > 28.2"); a1 = arr(); lib1 = P.evaluate("()=>!CLX69.fuente")                      # primera pulsación: una sola, y al acabar el rato se libera
    # segunda: en cuanto suena, pausa (se mira fotograma a fotograma, dentro de la página)
    P.evaluate("()=>{ window._pau69 = { fase: 0 }; fxUpdate = (o => function (dt) { const x = o.apply(this, arguments), q = window._pau69; if (q.fase === 0 && CLX69.fuente && !CLX69.fuente.fin) { q.fase = 1; q.sonaba = true; q.clip = +(Z69.tiempo % 180).toFixed(2); Z69.pausa = true; q.n = 0; } else if (q.fase === 1 && ++q.n >= 2) { q.fase = 2; q.tras_la_pausa = !!CLX69.fuente; q.cortes = CLX69.cortes; } return x; })(fxUpdate); Z69.ir(32.8); }")
    ok2 = hasta("()=>window._pau69.fase === 2", 60000); pau = P.evaluate("()=>window._pau69")
    a2 = arr(); P.evaluate("()=>{ Z69.ir(33.2); Z69.pausa = false; }"); ok3 = hasta("()=>Z69.tiempo % 180 > 35.2"); a3 = arr()                          # al seguir dentro del rato: se engancha con su desfase
    P.evaluate("()=>{ SETTINGS.muted = true; Z69.ir(140.8); }")                                                                                           # en silencio: ondas sí, sonido no
    mud = P.evaluate("()=>new Promise(res => { const t0 = Date.now(), iv = setInterval(() => { if (Z69.nodos.Ondas_claxon.scale.x > 0.5) { clearInterval(iv); res({ ondas: true, suena: !!CLX69.fuente, clip: +(Z69.tiempo % 180).toFixed(2) }); } else if (Date.now() - t0 > 40000) { clearInterval(iv); res({ ondas: false }); } }, 15); })")
    ok5 = hasta("()=>Z69.tiempo % 180 > 143"); a5 = arr()
    P.evaluate("()=>{ SETTINGS.muted = false; Z69.ir(179.2); }"); ok6 = hasta("()=>Z69.tiempo % 180 > 1 && Z69.tiempo % 180 < 20"); P.evaluate("()=>Z69.ir(25.8)"); ok7 = hasta("()=>Z69.tiempo % 180 > 28.2"); a7 = arr()   # tras el reinicio: vuelve a pitar
    P.evaluate("()=>Z69.ir(32.9)"); hasta("()=>CLX69.fuente && !CLX69.fuente.fin", 40000)
    partida(P, {'rivales': ['Kike'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}, 'Z66'); P.wait_for_timeout(600); s9 = P.evaluate("()=>({ suena: !!CLX69.fuente, dec: CLX69.decodificaciones, estado: CLX69.estado })")   # cambio de rival a mitad de un pitido: se limpia
    bien = lambda x, ini: ini <= x[0] < ini + 1.52 and abs(x[1] - (x[0] - ini)) < 0.03
    res['claxon_sonido'] = {'ok': s0['estado'] == 'listo' and not s0['suena'] and s0['dec'] == 1 and 1.5 < s0['dura'] < 1.62 and s0['arranques'] == 0 and ok1 and len(a1) == 1 and bien(a1[0], 26) and lib1 and ok2 and pau.get('sonaba') and not pau['tras_la_pausa'] and pau['cortes'] >= 1 and len(a2) == 2 and bien(a2[1], 33)
                            and ok3 and len(a3) == 3 and bien(a3[2], 33) and a3[2][0] >= 33.2 and mud['ondas'] and not mud['suena'] and ok5 and len(a5) == 3 and ok6 and ok7 and len(a7) == 4 and bien(a7[3], 26) and not s9['suena'] and s9['dec'] == 1 and s9['estado'] == 'listo',
                            'antes': s0, 'arranques_[segundo_del_clip, desfase]': a7, 'primera_una_sola_y_se_libera': [len(a1), lib1], 'pausa_a_mitad': pau, 'al_seguir': a3[-1] if a3 else None, 'en_silencio_a_los_141': mud, 'arranques_en_silencio': len(a5) - len(a3), 'tras_el_reinicio': a7[-1] if a7 else None, 'al_cambiar_de_rival': s9}
    # cambio entre los quince: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    partida(P, UNO, 'Z69')
    R = lambda n: {'rivales': [n], 'yo': 'Zurdo' if n == 'Sergy' else 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63', 'Z64', 'Z65', 'Z66', 'Z67', 'Z68', 'Z69']
    tg = P.evaluate("()=>Z69.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, Z63.visible, Z64.visible, Z65.visible, Z66.visible, Z67.visible, Z68.visible, Z69.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(15)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (14, 'Mario'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel'), (9, 'Celes'), (10, 'Sergy'), (11, 'Kike'), (12, 'Elvira'), (13, 'Naiara'), (14, 'Mario')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:15] == uno(k), v[15]])
        if k == 14 and len(pasos) == 3: tg2 = P.evaluate("()=>Z69.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68, Z69].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 15 and pasos[-1][2] == n0 + 13 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Mario')") == 11, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z69.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z69.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z69.estado().estado, vis: Z69.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z69.pausa = true; Z69.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z69.estado()")
    P.evaluate("()=>Z69.ir(26.5)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_claxon.png'); P.evaluate("()=>{ Z69.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z69.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'volante', 'cajetilla', 'claxon_sonido', 'aspecto', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
