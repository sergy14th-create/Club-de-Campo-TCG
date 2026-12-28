"""v70 · Nacho con su modelo GLB (el mismo sistema que los otros quince rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, la pala y la pelota (dos veces, la pala en la mano, la pelota toca la pala y bota: contacto a los 23,5 s
y arriba a los 24 s, varios toques, sin salirse de la pantalla ni subir a los avisos, otro ritmo la segunda vez), la
pancarta (con las dos manos, de cara al jugador y sin espejar, con su textura de «Soy buenísimo», se mueve, ojos alegres a
los 78,5 s), que no quedan accesorios, el empalme, el cambio entre los dieciséis rivales y qué pasa si falla el GLB.
Uso: python3 t70_nacho70.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v70/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v70.html'
res = {}
UNO = {'rivales': ['Nacho'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Nacho', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z70'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z70.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z70.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68, Z69].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z70.mixer instanceof THREE.AnimationMixer && Z70.mixer !== Z53.mixer && Z70.mixer !== Z54.mixer && Z70.mixer !== Z55.mixer && Z70.mixer !== Z57.mixer && Z70.mixer !== Z59.mixer && Z70.mixer !== Z60.mixer && Z70.mixer !== Z61.mixer && Z70.mixer !== Z62.mixer && Z70.mixer !== Z63.mixer && Z70.mixer !== Z64.mixer && Z70.mixer !== Z65.mixer && Z70.mixer !== Z66.mixer && Z70.mixer !== Z67.mixer && Z70.mixer !== Z68.mixer && Z70.mixer !== Z69.mixer && Z70.mixer.getRoot() === Z70.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z70.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z70.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z70.mixer._actions.length === 1 && Z70.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z70.estado(), H = Z70.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z70.pausa = true; Z70.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z70.estado(), s = Z70.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z70.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z70.ir(t); const e = Z70.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Pala.scale.x, N.Pancarta.scale.x) > 0.02 || Math.abs(slotsX()) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const P3 = n => N[n].position.toArray().map(x => +x.toFixed(3)).join(','), dd = (a, b2) => +(W(a).distanceTo(W(b2)) / e.esc).toFixed(3), centro = n => new THREE.Box3().setFromObject(N[n]).getCenter(new THREE.Vector3()), pose = n => { let r = null; N[n].traverse(x => { if (!r && x.morphTargetInfluences) r = x.morphTargetInfluences; }); return r ? r.map(v => +v.toFixed(2)) : []; };
        const hay = S('Pala') > 0.5, cL = hay ? centro('Pala') : null, cB = hay ? centro('Pelota') : null, qB = hay ? cB.clone().project(cam) : null;
        humo.push([S('Pala'), hay ? +(Math.min(cL.distanceTo(W('Mano_L')), cL.distanceTo(W('Mano_R'))) / e.esc).toFixed(3) : null, S('Pelota'), hay ? +((cB.y - 0.008) / e.esc).toFixed(3) : null, hay ? +(new THREE.Box3().setFromObject(N.Pala).distanceToPoint(cB) / e.esc).toFixed(3) : null, Q('Pala') + '|' + P3('Pala'), +(slotsX()).toFixed(3), hay ? [+qB.x.toFixed(3), +((1 - qB.y) / 2 * innerHeight).toFixed(0)] : null, +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2), hay ? +cL.clone().project(cam).x.toFixed(3) : null]);
        let px = null, ptop = null, cara = null, dcha = null, pm = null; if (S('Pancarta') > 0.5) { const bb = new THREE.Box3().setFromObject(N.Pancarta), c = [bb.min, bb.max], cc = bb.getCenter(new THREE.Vector3()); let x0 = 9, x1 = -9, yy = -9; for (const X of [0, 1]) for (const Y of [0, 1]) for (const Z of [0, 1]) { const q = new THREE.Vector3(c[X].x, c[Y].y, c[Z].z).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); yy = Math.max(yy, q.y); } px = [+x0.toFixed(2), +x1.toFixed(2)]; ptop = +((1 - yy) / 2 * innerHeight).toFixed(0);
          const m4 = N.Pancarta.matrixWorld, ex = new THREE.Vector3().setFromMatrixColumn(m4, 0).normalize(), ez = new THREE.Vector3().setFromMatrixColumn(m4, 2).normalize(), aCam = cam.position.clone().sub(cc).normalize(), dCam = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); cara = +ez.dot(aCam).toFixed(2); dcha = +ex.dot(dCam).toFixed(2); pm = +(Math.max(cc.distanceTo(W('Mano_L')), cc.distanceTo(W('Mano_R'))) / e.esc).toFixed(3); }
        jarra.push([S('Pancarta'), pm, Q('Pancarta') + '|' + P3('Pancarta'), cara, dcha, px, ptop, +(slotsX()).toFixed(3), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2)]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Pala', 'Pelota', 'Pancarta']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z70.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z70.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const pz = []; N[n].traverse(x => { if (x.isMesh) pz.push({ dic: Object.keys(x.morphTargetDictionary || {}), n: x.morphTargetInfluences ? x.morphTargetInfluences.length : 0, mat: [].concat(x.material).map(m => m.name + (m.morphTargets ? '' : '!')).join() }); }); o[n] = { piezas: pz, padre: N[n].parent.name }; }
      o.pistas = Z70.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z70.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort(); o.nPistas = Z70.mixer._actions[0].getClip().tracks.length;
      const quiero = ['Pala', 'Pelota', 'Pancarta', 'Alegria_R', 'Alegria_L', 'Nacho_Sentado', 'Pose_L', 'Pose_R'];
      o.faltan = quiero.filter(n => !N[n]); let sk = null; N.Nacho_Sentado.traverse(x => { if (!sk && x.skeleton) sk = x.skeleton; }); o.huesos = sk ? sk.bones.length : 0; o.padres = [N.Pala.parent.name, N.Pelota.parent.name, N.Pancarta.parent.name];
      const mats = {}; Z70.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Piel|Soy buenísimo|Pelota de pádel)$/.test(m.name)) mats[m.name] = { textura: !!(m.map && m.map.image), tam: m.map && m.map.image ? [m.map.image.width, m.map.image.height] : null, porVertice: !!m.vertexColors && !!x.geometry.attributes.color, color: '#' + m.color.getHexString() }; }); o.mats = mats;
      let rz = null; Z70.HOLD.traverse(x => { if (x.name === 'Nacho_Club_de_Campo_180s') rz = x; }); o.extras = rz.userData; o.rotulosHtml = [...document.querySelectorAll('body *')].filter(el => !/^(SCRIPT|STYLE)$/.test(el.tagName) && /buen[ií]simo/i.test(el.textContent || '') && el.children.length === 0).length;
      o.sinClic = ['Pala', 'Pelota', 'Pancarta', 'Pose_L'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      return o; }""")
    V = mor['mats']; Ex = mor['extras']
    res['manos'] = {'ok': all(len(mor[n]['piezas']) >= 1 and all(p['n'] >= 1 and '!' not in p['mat'] for p in mor[n]['piezas']) for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and len(mor['pistas']) >= 2 and mor['enlazadas'] == mor['pistas'] and mor['nPistas'] == 43
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'] == ['Nacho_Club_de_Campo_180s'] * 3, 'pose_L': mor['Pose_L'], 'pose_R': mor['Pose_R'], 'pistas': mor['pistas'], 'pistas_del_clip': mor['nPistas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'padres': mor['padres']}
    res['aspecto'] = {'ok': V['Piel']['porVertice'] and not V['Piel']['textura'] and V['Soy buenísimo']['textura'] and V['Soy buenísimo']['tam'] == [2048, 576] and V['Soy buenísimo']['color'] == '#ffffff' and Ex.get('mensaje') == 'Soy buenísimo' and mor['rotulosHtml'] == 0, 'mensaje': Ex.get('mensaje'), 'rotulos_html_por_encima': mor['rotulosHtml'], **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    pa = ratos(T, lambda v: v[0] > 0.5); pe = ratos(T, lambda v: v[2] > 0.5); a1, b1, a2, b2 = int(pa[0][0] * 2), int(pa[1][0] * 2), int(pa[0][1] * 2), int(pa[1][1] * 2); U1 = T[a1 + 4:b1 - 3]; U2 = T[a2 + 4:b2 - 3]; rit = lambda a, n: [v[5] + '|' + str(v[3]) for v in T[a:a + n]]
    toq = lambda U: [i for i, v in enumerate(U) if v[4] < 0.03]; bx = [v[7] for v in U1 + U2]
    res['padel'] = {'ok': pa == pe and len(pa[0]) == 2 and 17 <= pa[0][0] <= 21 and 34 <= pa[1][0] <= 38 and 132 <= pa[0][1] <= 136 and 146 <= pa[1][1] <= 150 and max(v[1] for v in U1 + U2) < 0.3 and T[47][4] < 0.03 and T[48][4] > 0.25 and T[48][3] > T[47][3] + 0.2 and len(toq(U1)) >= 4 and len(toq(U2)) >= 2
                    and len(set(v[3] for v in U1)) > 10 and max(v[3] for v in U1) - min(v[3] for v in U1) > 0.3 and len(set(v[5] for v in U1)) > 10 and rit(a1 + 4, 16) != rit(a2 + 4, 16) and max(abs(b[0]) for b in bx) < 0.95 and min(b[1] for b in bx) > rec['techo'] and max(abs(v[9]) for v in U1 + U2) < 0.9
                    and min(abs(v[6]) for v in U1 + U2) > 0.03 and len(set(v[6] > 0 for v in U1 + U2)) == 1 and abs(T[10][6]) < 0.02 and all(max(v[0], v[2]) < 0.02 for v in (T[0], T[20], T[100], T[160], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0,
                    'pala_y_pelota': pa, 'pala_en_la_mano_max': max(v[1] for v in U1 + U2), 'a_los_23_5_pelota_a_la_pala': T[47][4], 'a_los_24_pelota_a_la_pala': T[48][4], 'sube_entre_23_5_y_24': round(T[48][3] - T[47][3], 3), 'toques': [len(toq(U1)), len(toq(U2))], 'alturas_distintas': len(set(v[3] for v in U1)), 'recorrido_del_bote': round(max(v[3] for v in U1) - min(v[3] for v in U1), 3),
                    'otro_ritmo': rit(a1 + 4, 16) != rit(a2 + 4, 16), 'pelota_en_pantalla_x': [min(b[0] for b in bx), max(b[0] for b in bx)], 'pelota_lo_mas_alto_px': min(b[1] for b in bx), 'avisos_px': rec['techo'], 'abanico_en_pantalla': [min(v[6] for v in U1 + U2), max(v[6] for v in U1 + U2)]}
    pn = ratos(D, lambda v: v[0] > 0.5); c, d2 = int(pn[0][0] * 2), int(pn[1][0] * 2); K1 = D[c + 2:d2 - 1]
    res['pancarta'] = {'ok': len(pn[0]) == 1 and 70 <= pn[0][0] <= 75 and 90 <= pn[1][0] <= 95 and max(v[1] for v in K1) < 0.5 and all(v[3] > 0.85 and v[4] > 0.85 for v in K1) and D[157][0] > 0.95 and D[157][8] > 0.5 and len(set(v[2] for v in D[160:177])) > 6 and len(set(v[2] for v in K1)) > 12
                       and all(v[5][0] > -0.97 and v[5][1] < 0.97 for v in K1) and min(v[6] for v in K1) > rec['techo'] and min(abs(v[7]) for v in K1) > 0.03 and len(set(v[7] > 0 for v in K1)) == 1 and all(v[0] < 0.02 for v in (D[0], D[60], D[120], D[136], D[196], D[220], D[310], D[359])),
                       'pancarta': pn, 'con_las_dos_manos_max': max(v[1] for v in K1), 'de_cara_al_jugador_min': min(v[3] for v in K1), 'sin_espejar_min': min(v[4] for v in K1), 'a_los_78_5': {'pancarta': D[157][0], 'ojos_alegres': D[157][8]}, 'posturas_80_88': len(set(v[2] for v in D[160:177])), 'en_pantalla_x': [min(v[5][0] for v in K1), max(v[5][1] for v in K1)], 'lo_mas_alto_px': min(v[6] for v in K1), 'abanico_en_pantalla': [min(v[7] for v in K1), max(v[7] for v in K1)]}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z70.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z70.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z70.ir(179.2); Z70.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z70.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z70.pausa = true; }")
    for t in [10, 23.5, 24, 78.4, 140]: P.evaluate("(t)=>Z70.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z70.pausa = false; }")

    # cambio entre los dieciséis: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Zurdo' if n == 'Sergy' else 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63', 'Z64', 'Z65', 'Z66', 'Z67', 'Z68', 'Z69', 'Z70']; NZ = len(ZS)
    tg = P.evaluate("()=>Z70.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68, Z69, Z70].map(z => z.visible).concat([scene.children.length])"); uno = lambda k: [j == k for j in range(NZ)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (15, 'Nacho'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel'), (9, 'Celes'), (10, 'Sergy'), (11, 'Kike'), (12, 'Elvira'), (13, 'Naiara'), (14, 'Mario'), (15, 'Nacho')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:NZ] == uno(k), v[NZ]])
        if k == 15 and len(pasos) == 3: tg2 = P.evaluate("()=>Z70.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63, Z64, Z65, Z66, Z67, Z68, Z69, Z70].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * NZ and pasos[-1][2] == n0 + NZ - 1 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Nacho')") == 5, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z70.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z70.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z70.estado().estado, vis: Z70.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z70.pausa = true; Z70.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z70.estado()")
    P.evaluate("()=>Z70.ir(78.4)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_pancarta.png'); P.evaluate("()=>{ Z70.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z70.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'padel', 'pancarta', 'aspecto', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
