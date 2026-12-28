"""v68 · Naiara con su modelo GLB (el mismo sistema que los otros trece rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus tres poses (Cuna, Saludo, Pecho) y sus anillos, la diadema de leopardo con su textura repetida, los aros, la revisión 3
del modelo y que no queda nada de la v2, el patito (dos veces, en las manos, lo acuna y lo acaricia, se mueve, otro ritmo),
el saludo (tres dedos con la izquierda, a la derecha del jugador; la derecha en el pecho; la insignia a la izquierda con sus
destellos, sin taparse con los avisos, y que es la del juego), que no quedan accesorios, el empalme, el cambio entre los
catorce rivales y qué pasa si falla el GLB.
Uso: python3 t68_naiara68.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v69/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v69.html'
res = {}
UNO = {'rivales': ['Naiara'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Naiara', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z68'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z68.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z68.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z68.mixer instanceof THREE.AnimationMixer && Z68.mixer !== Z53.mixer && Z68.mixer !== Z54.mixer && Z68.mixer !== Z55.mixer && Z68.mixer !== Z57.mixer && Z68.mixer !== Z59.mixer && Z68.mixer !== Z60.mixer && Z68.mixer !== Z61.mixer && Z68.mixer !== Z62.mixer && Z68.mixer !== Z63.mixer && Z68.mixer !== Z64.mixer && Z68.mixer !== Z65.mixer && Z68.mixer !== Z66.mixer && Z68.mixer !== Z67.mixer && Z68.mixer.getRoot() === Z68.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z68.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z68.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z68.mixer._actions.length === 1 && Z68.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z68.estado(), H = Z68.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z68.pausa = true; Z68.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z68.estado(), s = Z68.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z68.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z68.ir(t); const e = Z68.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Patito.scale.x, N.Insignia_scout.scale.x) > 0.02 || Math.abs(slotsX()) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const P3 = n => N[n].position.toArray().map(x => +x.toFixed(3)).join(','), dd = (a, b2) => +(W(a).distanceTo(W(b2)) / e.esc).toFixed(3), centro = n => new THREE.Box3().setFromObject(N[n]).getCenter(new THREE.Vector3()), pose = n => { let r = null; N[n].traverse(x => { if (!r && x.morphTargetInfluences) r = x.morphTargetInfluences; }); return r ? r.map(v => +v.toFixed(2)) : []; };
        const cP = S('Patito') > 0.5 ? centro('Patito') : null;
        humo.push([S('Patito'), cP ? +(Math.max(cP.distanceTo(W('Mano_L')), cP.distanceTo(W('Mano_R'))) / e.esc).toFixed(3) : null, pose('Pose_L'), Q('Cabecita') + '|' + Q('Ala_R') + '|' + Q('Ala_L') + '|' + Q('Colita') + '|' + P3('Patito'), +(slotsX()).toFixed(3), cP ? +cP.clone().project(cam).x.toFixed(3) : null, Q('Cabeza'), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), pose('Pose_R')]);
        let ix = null, itop = null; if (S('Insignia_scout') > 0.5) { const bb = new THREE.Box3().setFromObject(N.Insignia_scout), c = [bb.min, bb.max]; let x0 = 9, x1 = -9, yy = -9; for (const X of [0, 1]) for (const Y of [0, 1]) for (const Z of [0, 1]) { const q = new THREE.Vector3(c[X].x, c[Y].y, c[Z].z).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); yy = Math.max(yy, q.y); } ix = [+x0.toFixed(2), +x1.toFixed(2)]; itop = +((1 - yy) / 2 * innerHeight).toFixed(0); }
        jarra.push([S('Insignia_scout'), [1, 2, 3].filter(k => S('Destello_' + k) > 0.5).join(''), pose('Pose_L'), pose('Pose_R'), ix, itop, +(slotsX()).toFixed(3), +W('Mano_L').project(cam).x.toFixed(3), dd('Mano_R', 'Torso'), +W('Mano_R').project(cam).x.toFixed(3), +((W('Mano_L').y - W('Mano_R').y) / e.esc).toFixed(3)]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Patito', 'Insignia_scout']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z68.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z68.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const pz = []; N[n].traverse(x => { if (x.isMesh) pz.push({ dic: Object.keys(x.morphTargetDictionary || {}), n: x.morphTargetInfluences ? x.morphTargetInfluences.length : 0, mat: [].concat(x.material).map(m => m.name + (m.morphTargets ? '' : '!')).join() }); }); o[n] = { piezas: pz, padre: N[n].parent.name }; }
      o.pistas = Z68.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z68.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort(); o.nPistas = Z68.mixer._actions[0].getClip().tracks.length;
      const quiero = ['Patito', 'Cabecita', 'Ala_R', 'Ala_L', 'Colita', 'Insignia_scout', 'Destello_1', 'Destello_2', 'Destello_3', 'Alegria_R', 'Alegria_L', 'Nai_Sentada', 'Pose_L', 'Pose_R'];
      o.faltan = quiero.filter(n => !N[n]); let sk = null; N.Nai_Sentada.traverse(x => { if (!sk && x.skeleton) sk = x.skeleton; }); o.huesos = sk ? sk.bones.length : 0; o.padres = [N.Patito.parent.name, N.Insignia_scout.parent.name, N.Cabecita.parent.name, N.Destello_1.parent.name];
      const mats = {}, nombres = []; Z68.HOLD.traverse(x => { nombres.push(x.name); if (x.isMesh) for (const m of [].concat(x.material)) { nombres.push(m.name); if (m.map && m.map.name) nombres.push(m.map.name); if (m && /^(Diadema_leopardo|Aros|Anillos_plata|Esmalte_scout|Piel)$/.test(m.name)) { const u = x.geometry.attributes.uv; let umax = 0; if (u) for (let i = 0; i < u.count; i += 7) umax = Math.max(umax, Math.abs(u.getX(i)), Math.abs(u.getY(i)));
        mats[m.name] = { textura: !!(m.map && m.map.image), tam: m.map && m.map.image ? [m.map.image.width, m.map.image.height] : null, repite: m.map ? m.map.wrapS === THREE.RepeatWrapping && m.map.wrapT === THREE.RepeatWrapping : null, uv_hasta: +umax.toFixed(2), dosCaras: m.side === THREE.DoubleSide, metal: +m.metalness.toFixed(2), rugoso: +m.roughness.toFixed(2), color: '#' + m.color.getHexString(), porVertice: !!m.vertexColors }; } } }); o.mats = mats;
      o.v2 = nombres.filter(n => /circonita/i.test(n)).length; o.marca = nombres.filter(n => /flor_de_lis|lis_scout/i.test(n)).length;
      let rz = null; Z68.HOLD.traverse(x => { if (x.name === 'Nai_Club_de_Campo_180s') rz = x; }); o.extras = rz.userData;
      o.sinClic = ['Patito', 'Cabecita', 'Insignia_scout', 'Destello_1', 'Pose_L'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      return o; }""")
    V = mor['mats']; Ex = mor['extras']; anillos = lambda n: sum(1 for p in mor[n]['piezas'] if 'Anillos_plata' in p['mat'])
    res['manos'] = {'ok': all(len(mor[n]['piezas']) >= 2 and all(p['dic'] == ['Cuna', 'Saludo', 'Pecho'] and p['n'] == 3 and '!' not in p['mat'] for p in mor[n]['piezas']) and anillos(n) == 1 for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R'
                    and len(mor['pistas']) == 4 and mor['enlazadas'] == mor['pistas'] and mor['nPistas'] == 57 and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'] == ['Nai_Club_de_Campo_180s'] * 2 + ['Patito', 'Insignia_scout'], 'pose_L': mor['Pose_L'], 'pose_R': mor['Pose_R'], 'pistas': mor['pistas'], 'pistas_del_clip_55_mas_2_por_pieza': mor['nPistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'padres': mor['padres']}
    res['aspecto'] = {'ok': V['Diadema_leopardo']['textura'] and V['Diadema_leopardo']['tam'] == [640, 640] and V['Diadema_leopardo']['repite'] and V['Diadema_leopardo']['dosCaras'] and V['Diadema_leopardo']['color'] == '#ffffff' and V['Aros']['metal'] > 0.6 and V['Anillos_plata']['metal'] > 0.6 and V['Aros']['color'] != V['Anillos_plata']['color']
                      and V['Piel']['porVertice'] and mor['v2'] == 0 and Ex.get('revision') == 3 and Ex.get('personaje') == 'Nai' and V['Esmalte_scout']['textura'] and V['Esmalte_scout']['tam'] == [1308, 1536] and mor['marca'] == 0, 'revision': Ex.get('revision'), 'restos_de_la_v2': mor['v2'], 'nombres_de_marca': mor['marca'], **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    pa = ratos(T, lambda v: v[0] > 0.5); a1, b1, a2, b2 = int(pa[0][0] * 2), int(pa[1][0] * 2), int(pa[0][1] * 2), int(pa[1][1] * 2); U1 = T[a1 + 4:b1 - 3]; U2 = T[a2 + 4:b2 - 3]; rit = lambda a, n: [v[3] + '|' + str(v[2]) + '|' + v[6] for v in T[a:a + n]]
    res['patito'] = {'ok': len(pa[0]) == 2 and 17 <= pa[0][0] <= 21 and 34 <= pa[1][0] <= 38 and 132 <= pa[0][1] <= 136 and 146 <= pa[1][1] <= 150 and max(v[1] for v in U1 + U2) < 0.4 and max(v[2][0] for v in U1) > 0.8 and max(v[8][0] for v in U1) > 0.8 and len(set(v[3] for v in U1)) > 10 and len(set(v[3] for v in U2)) > 8
                     and T[45][7] < 0.1 and T[49][7] > 0.5 and T[279][7] > 0.5 and len(set(v[6] for v in U1)) > 4 and rit(a1 + 4, 16) != rit(a2 + 4, 16) and max(abs(v[5]) for v in U1 + U2) < 0.9 and min(abs(v[4]) for v in U1) > 0.03 and abs(T[10][4]) < 0.02 and T[3][2][0] < 0.05
                     and all(v[0] < 0.02 for v in (T[0], T[20], T[100], T[160], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0, 'patito': pa, 'en_las_manos_max': max(v[1] for v in U1 + U2), 'pose_cuna_max': [max(v[2][0] for v in U1), max(v[8][0] for v in U1)], 'posturas_del_patito': [len(set(v[3] for v in U1)), len(set(v[3] for v in U2))],
                     'ojos_alegres_22_4_24_5_139_5': [T[45][7], T[49][7], T[279][7]], 'otro_ritmo': rit(a1 + 4, 16) != rit(a2 + 4, 16), 'en_pantalla_x': [min(v[5] for v in U1 + U2), max(v[5] for v in U1 + U2)], 'abanico_en_pantalla': [min(v[4] for v in U1), max(v[4] for v in U1)]}
    ins = ratos(D, lambda v: v[0] > 0.5); sa = ratos(D, lambda v: v[2][1] > 0.5); pe = ratos(D, lambda v: v[3][2] > 0.5); c, d2 = int(ins[0][0] * 2), int(ins[1][0] * 2); I1 = D[c + 1:d2]; K = D[169]; des = [v[1] for v in I1]
    res['saludo'] = {'ok': len(ins[0]) == 1 and 76 <= ins[0][0] <= 78 and 92.5 <= ins[1][0] <= 94 and Ex['insignia'][0] <= ins[0][0] and ins[1][0] <= Ex['insignia'][1] and len(sa[0]) == 1 and 67 <= sa[0][0] <= ins[0][0] and ins[1][0] <= sa[1][0] <= 103 and len(pe[0]) == 1 and pe[0][0] <= ins[0][0] and ins[1][0] <= pe[1][0]
                     and K[2][1] > 0.9 and K[3][2] > 0.9 and K[2][2] < 0.1 and K[3][1] < 0.1 and K[7] > 0.03 and K[8] < 0.45 and K[10] > 0.1 and K[0] > 0.95 and all(v[4][1] < -0.03 and v[4][0] > -0.97 for v in I1) and min(v[5] for v in I1) > rec['techo'] and len(set(des)) >= 3 and all(len(x) <= 2 for x in des) and sum(1 for x in des if x) >= 0.6 * len(des)
                     and max(v[6] for v in I1) < -0.03 and all(v[0] < 0.02 and v[1] == '' for v in (D[0], D[60], D[120], D[140], D[220], D[310], D[359])) and all(max(v[2][1], v[3][2]) < 0.05 for v in D[:130] + D[210:]),
                     'insignia': ins, 'saludo_mano_izquierda': sa, 'mano_derecha_al_pecho': pe, 'a_los_84_5': {'saludo_izq': K[2][1], 'pecho_dcha': K[3][2], 'mano_izq_en_pantalla_x': K[7], 'mano_dcha_al_torso': K[8], 'izq_mas_alta_que_dcha': K[10], 'insignia_en_pantalla_x': K[4], 'abanico': K[6]}, 'insignia_lo_mas_alto_px': min(v[5] for v in I1), 'avisos_px': rec['techo'], 'destellos_combinaciones': sorted(set(des))}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z68.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z68.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z68.ir(179.2); Z68.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z68.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z68.pausa = true; }")
    for t in [1.8, 24.68, 84.62, 139.5]: P.evaluate("(t)=>Z68.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z68.pausa = false; }")

    # cambio entre los catorce: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Zurdo' if n == 'Sergy' else 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63', 'Z64', 'Z65', 'Z66', 'Z67', 'Z68']
    tg = P.evaluate("()=>Z68.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, Z63.visible, Z64.visible, Z65.visible, Z66.visible, Z67.visible, Z68.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(14)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (13, 'Naiara'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel'), (9, 'Celes'), (10, 'Sergy'), (11, 'Kike'), (12, 'Elvira'), (13, 'Naiara')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:14] == uno(k), v[14]])
        if k == 13 and len(pasos) == 3: tg2 = P.evaluate("()=>Z68.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 14 and pasos[-1][2] == n0 + 13 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Naiara')") == 12, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z68.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z68.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z68.estado().estado, vis: Z68.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z68.pausa = true; Z68.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z68.estado()")
    P.evaluate("()=>Z68.ir(84.62)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_saludo.png'); P.evaluate("()=>{ Z68.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z68.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'patito', 'saludo', 'aspecto', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
