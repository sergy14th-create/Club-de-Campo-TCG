"""v63 · Jose Angel con su modelo GLB (el mismo sistema que los otros ocho rivales).
Comprueba la carga (una vez, con su propio mezclador), el bucle de 180 s, el encuadre, las cartas de verdad, las manos con
sus morph targets, el plátano (lo saca, lo pela, tres bocados que acortan la fruta, lo guarda; el abanico a la derecha),
el antifaz (se lo pone, sigue a la cabeza, el mango se recoge, los ojos se ven por los huecos) y la bandera de Canarias
(dos veces, la segunda sin antifaz y con otra cadencia; la tela ondea, a doble cara, blanco-azul-amarillo desde el asta;
no se recorta; el abanico a la izquierda), que no quedan accesorios, el empalme, el cambio entre los nueve rivales y
qué pasa si falla el GLB.
Uso: python3 t63_jose_angel63.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v63/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v63.html'
res = {}
UNO = {'rivales': ['Jose Angel'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}
C1 = {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}
C2 = {'rivales': ['Jose Angel', 'Lidia'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'rural'}


def partida(P, cfg, z='Z63'):
    P.evaluate("(cfg)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(cfg); }", cfg)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if z: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.estado().visible", timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>[Z63.estado().estado, Z53.estado().estado, scene.children.length]")
    partida(P, UNO)
    e = P.evaluate("()=>Z63.estado()"); z = P.evaluate("()=>Z53.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes[:2] == ['sin_cargar', 'sin_cargar'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e.get('fallo') and z['estado'] == 'sin_cargar' and not z['visible'] and P.evaluate("()=>[Z54, Z55, Z57, Z59, Z60, Z61, Z62].map(z => z.estado().estado).join()") == 'sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar,sin_cargar'
                    and not P.evaluate("()=>Z52.estado().visible") and P.evaluate("()=>Z63.mixer instanceof THREE.AnimationMixer && Z63.mixer !== Z53.mixer && Z63.mixer !== Z54.mixer && Z63.mixer !== Z55.mixer && Z63.mixer !== Z57.mixer && Z63.mixer !== Z59.mixer && Z63.mixer !== Z60.mixer && Z63.mixer !== Z61.mixer && Z63.mixer !== Z62.mixer && Z63.mixer.getRoot() === Z63.HOLD.children[0]"), 'alex': e['estado'], 'zurdo': z['estado']}
    t0 = P.evaluate("()=>[Z63.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z63.estado().t, performance.now()]")
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs((t1[0] - t0[0]) - (t1[1] - t0[1]) / 1000) < 0.35 and P.evaluate("()=>Z63.mixer._actions.length === 1 && Z63.mixer._actions[0].getClip().name === 'Partida'"), 'reales': round((t1[1] - t0[1]) / 1000, 2), 'animacion': round(t1[0] - t0[0], 2)}

    # el encuadre: el mismo que el Zurdo (misma regla, el 35 % una sola vez, el GLB a escala 1 dentro del contenedor)
    enc = P.evaluate("()=>{ const e = Z63.estado(), H = Z63.HOLD, m = H.children[0]; return { esc: e.esc, base: e.escBase, enfrente: e.enfrente, corrido: e.corrido, local: m.scale.toArray(), giro: e.giro, x: +H.position.x.toFixed(3), y: +H.position.y.toFixed(3), z: +H.position.z.toFixed(3) }; }")

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB, de espaldas
    P.evaluate("()=>{ Z63.pausa = true; Z63.ir(5); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 3, 6, 9]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'za' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z63.estado(), s = Z63.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos: orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), slots: e.sitiosGLB,
          esp: orden.every(m => new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3()))) < 0) };
      }
      p.hand = base; buildCards(); await espera(2500); return out; }""")
    okc = all(v['n'] == int(k) and v['juego'] == int(k) and v['glb'] == 0 and not v['lote'] and v['esp'] and (int(k) == 0 or (dist(v['pos'][0], v['slots'][0]) < 0.02 and (int(k) == 1 or dist(v['pos'][-1], v['slots'][5]) < 0.02))) for k, v in cartas.items())
    res['cartas'] = {'ok': okc, 'd': {k: [v['n'], v['juego'], v['glb'], v['esp']] for k, v in cartas.items()}}

    # los 180 segundos: cartas de espaldas y dentro de la pantalla, cartas y manos por encima del canto, pies tapados, gorro
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, top = 1e9, tapadas = 0, tapadasTocando = 0, pies = 0; const N = Z63.nodos, humo = [], jarra = [], ojoJ = [], ascua = [], mano = [], cart = []; let juguetesFuera = 0; const W = n => N[n].getWorldPosition(new THREE.Vector3()); const _v0 = new THREE.Vector3(); const slotsX = () => { let s = 0; for (let k = 1; k <= 6; k++) s += W('Carta_0' + k).project(cam).x; return s / 6; };
      const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
      for (let t = 0; t < 180; t += 0.5) { Z63.ir(t); const e = Z63.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const w = m.getWorldPosition(new THREE.Vector3()); if (new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())).dot(cam.position.clone().sub(w)) >= 0) frente++; const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; }
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) if (!libre(N[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) { if (Math.max(N.Platano.scale.x, N.Asta.scale.x, N.Antifaz.scale.x) > 0.02) tapadasTocando++; else tapadas++; }
        if (libre(N.Pierna_R.getWorldPosition(new THREE.Vector3())) && libre(N.Pie_R.getWorldPosition(new THREE.Vector3()))) pies++;
        const v = N.Cabeza.localToWorld(new THREE.Vector3(0, 0.36, 0)).project(cam); top = Math.min(top, (1 - v.y) / 2 * innerHeight);
        const S = n => +(N[n].getWorldScale(_v0).x / e.esc).toFixed(2), cerca = n => +(Math.min(W('Mano_R').distanceTo(W(n)), W('Mano_L').distanceTo(W(n))) / e.esc).toFixed(3);
        const Q = n => N[n].quaternion.toArray().map(x => +x.toFixed(2)).join(',');
        const boca = N.Cabeza.localToWorld(new THREE.Vector3(0, -0.19, 0.27)), inf = n => (N[n].morphTargetInfluences || (N[n].children[0] && N[n].children[0].morphTargetInfluences) || []).map(x => +x.toFixed(2)).join(',');
        humo.push([S('Platano'), +(N.Fruta.scale.y).toFixed(2), cerca('Platano'), +(W('Fruta').distanceTo(boca) / e.esc).toFixed(3), inf('Cascara_1') + '|' + inf('Cascara_2') + '|' + inf('Cascara_3'), S('Fruta'), +(slotsX()).toFixed(3), Q('Cabeza'), +(N.Alegria_L.getWorldScale(_v0).x / e.esc).toFixed(2)]);
        let bx0 = 9, bx1 = -9, by1 = -9; if (S('Asta') > 0.5) { const bb = new THREE.Box3().setFromObject(N.Bandera_Canarias), c = [bb.min, bb.max]; for (const X of [0, 1]) for (const Y of [0, 1]) for (const Z of [0, 1]) { const q = new THREE.Vector3(c[X].x, c[Y].y, c[Z].z).project(cam); bx0 = Math.min(bx0, q.x); bx1 = Math.max(bx1, q.x); by1 = Math.max(by1, q.y); } }
        const ojos = N.Ojo_R.getWorldPosition(new THREE.Vector3()).add(W('Ojo_L')).multiplyScalar(0.5);
        jarra.push([S('Antifaz'), S('Mango_antifaz'), +(N.Antifaz.localToWorld(new THREE.Vector3(0, 0, 0)).distanceTo(W('Cabeza')) / e.esc).toFixed(3), S('Asta'), inf('Bandera_Canarias'), cerca('Asta'), [+bx0.toFixed(2), +bx1.toFixed(2), +((1 - by1) / 2 * innerHeight).toFixed(0)], +(slotsX()).toFixed(3), Q('Antifaz') + '|' + N.Antifaz.position.toArray().map(x => +x.toFixed(2)).join(','), Q('Asta')]);
        ojoJ.push([+N.Alegria_L.scale.x.toFixed(2), +N.Ojo_L.scale.y.toFixed(2), +N.Ceja_L.rotation.z.toFixed(3)]);
        for (const n of ['Platano', 'Asta']) if (N[n].scale.x > 0.5) { const q = W(n).project(cam); if (Math.abs(q.x) > 0.97 || Math.abs(q.y) > 0.97) juguetesFuera++; }
        mano.push(e.manos.map(m => Math.min(...e.sitiosGLB.map(c => Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]))) / e.esc)); cart.push(e.sitiosGLB.map(c => c.map(x => x / e.esc))); }
      return { frente, fuera, top, tapadas, tapadasTocando, pies, humo, jarra, ojoJ, ascua, mano, cart, juguetesFuera, techo: Z63.estado().techo }; }""")
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['tapadas'] == 0 and rec['pies'] == 0 and rec['top'] > rec['techo'] - 40 and abs(enc['esc'] / enc['base'] - 1.35) < 0.01 and enc['enfrente'] and enc['corrido'] == 0 and enc['local'] == [1, 1, 1],
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'cartas_tapadas': rec['tapadas'], 'medio_tapadas_por_el_canto_con_el_abanico_apartado': rec['tapadasTocando'], 'pies_a_la_vista': rec['pies'], 'gorro_px': round(rec['top']), 'paneles_px': rec['techo'], 'aumento': round(enc['esc'] / enc['base'], 3), 'escala_local_del_glb': enc['local']}
    T = rec['humo']; D = rec['jarra']; X = rec['ojoJ']; seg = lambda L, f: [i * 0.5 for i, v in enumerate(L) if f(v)]
    def ratos(L, f):
        h = seg(L, f); return [[t for i, t in enumerate(h) if i == 0 or t - h[i - 1] > 1], [t for i, t in enumerate(h) if i == len(h) - 1 or h[i + 1] - t > 1]]
    mor = P.evaluate("""()=>{ const N = Z63.nodos, o = {}; for (const n of ['Pose_L', 'Pose_R']) { const m = N[n]; o[n] = { malla: !!m.isMesh, n: m.morphTargetInfluences ? m.morphTargetInfluences.length : 0, dic: Object.keys(m.morphTargetDictionary || {}), mat: !!m.material.morphTargets, padre: m.parent.name }; }
      o.pistas = Z63.mixer._actions[0].getClip().tracks.filter(t => /morphTargetInfluences/.test(t.name)).map(t => t.name.split('.')[0]).sort(); o.enlazadas = [...new Set(Z63.mixer._bindings.filter(b => /morphTargetInfluences/.test(b.binding.path)).map(b => b.binding.node && b.binding.node.name))].sort();
      const quiero = ['Platano', 'Cascara_1', 'Cascara_2', 'Cascara_3', 'Fruta', 'Antifaz', 'Mango_antifaz', 'Asta', 'Bandera_Canarias', 'Alegria_R', 'Alegria_L', 'Jose_Angel_Sentado'];
      o.faltan = quiero.filter(n => !N[n]); o.huesos = N.Jose_Angel_Sentado.children[0] ? N.Jose_Angel_Sentado.children[0].skeleton.bones.length : (N.Jose_Angel_Sentado.skeleton ? N.Jose_Angel_Sentado.skeleton.bones.length : 0); o.raiz = Z63.HOLD.children[0] ? Z63.HOLD.children[0].name : null; o.padres = [N.Antifaz.parent.name, N.Asta.parent.name, N.Platano.parent.name, N.Bandera_Canarias.parent.name, N.Mango_antifaz.parent.name];
      const mats = {}; Z63.HOLD.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material)) if (m && /^(Blanco|Azul|Amarillo|Laguna|Oceano|Cristal)$/.test(m.name)) mats[m.name] = { dosCaras: m.side === THREE.DoubleSide, morph: !!m.morphTargets, luz: m.emissive ? +(m.emissive.r + m.emissive.g + m.emissive.b).toFixed(2) : 0, color: '#' + m.color.getHexString() }; }); o.mats = mats;
      // el orden de las franjas: distancia media de cada color al asta (eje local de la bandera)
      const fr = {}; N.Bandera_Canarias.traverse(x => { if (x.isMesh) { const g = x.geometry, p = g.attributes.position, mm = [].concat(x.material); const grupos = g.groups.length ? g.groups : [{ start: 0, count: g.index ? g.index.count : p.count, materialIndex: 0 }];
        for (const gr of grupos) { let s = 0, n = 0; for (let i = gr.start; i < gr.start + gr.count; i++) { const k = g.index ? g.index.getX(i) : i; s += Math.hypot(p.getX(k), p.getZ(k)); n++; } const nm = mm[gr.materialIndex].name; fr[nm] = +((fr[nm] || 0) + s / n).toFixed(3); } } }); o.franjas = fr;
      o.sinClic = ['Platano', 'Fruta', 'Cascara_1', 'Antifaz', 'Mango_antifaz', 'Asta', 'Bandera_Canarias'].every(n => { let ok = true; N[n].traverse(x => { if (x.isMesh) { const h = []; x.raycast(new THREE.Raycaster(cam.position, new THREE.Vector3(0, 0, -1)), h); if (h.length) ok = false; } }); return ok; });
      // los ojos, a través del antifaz: un rayo de la cámara a cada ojo no debe tocar el antifaz antes
      const veo = t => { Z63.ir(t); let tapa = 0; for (const n of ['Ojo_R', 'Ojo_L']) { const w = N[n].getWorldPosition(new THREE.Vector3()), d = w.clone().sub(cam.position), L = d.length(), rc = new THREE.Raycaster(cam.position.clone(), d.normalize(), 0, L - 0.02 * Z63.estado().esc); N.Antifaz.traverse(x => { if (x.isMesh && x.name !== 'Mango_antifaz' && x.parent.name !== 'Mango_antifaz') { const h = []; THREE.Mesh.prototype.raycast.call(x, rc, h); if (h.length) tapa++; } }); } return tapa; };
      o.ojosTapados = [79, 82, 85, 88, 92].map(veo);
      // y el antifaz sí está delante de la cara: un rayo a la frente, entre los ojos, sí lo toca
      Z63.ir(85); { const w = N.Ojo_R.getWorldPosition(new THREE.Vector3()).add(N.Ojo_L.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5), d = w.clone().sub(cam.position), L = d.length(), rc = new THREE.Raycaster(cam.position.clone(), d.normalize(), 0, L + 1); let toca = 0; N.Antifaz.traverse(x => { if (x.isMesh) { const h = []; THREE.Mesh.prototype.raycast.call(x, rc, h); if (h.length) toca++; } }); o.puente = toca; }
      return o; }""")
    V = mor['mats']; F = mor['franjas']
    res['manos'] = {'ok': all(mor[n]['malla'] and mor[n]['n'] >= 1 and mor[n]['mat'] for n in ('Pose_L', 'Pose_R')) and mor['Pose_L']['padre'] == 'Mano_L' and mor['Pose_R']['padre'] == 'Mano_R' and mor['pistas'] == ['Bandera_Canarias_1', 'Bandera_Canarias_2', 'Bandera_Canarias_3', 'Cascara_1', 'Cascara_2', 'Cascara_3', 'Pose_L', 'Pose_R'] and mor['enlazadas'] == mor['pistas']
                    and not mor['faltan'] and mor['huesos'] == 19 and mor['sinClic'] and mor['padres'][:3] == ['Jose_Angel_Club_de_Campo_180s'] * 3 and mor['padres'][3] == 'Asta' and mor['padres'][4] == 'Antifaz', 'pose_R': mor['Pose_R']['dic'], 'pistas': mor['pistas'], 'enlazadas': mor['enlazadas'], 'faltan': mor['faltan'], 'huesos': mor['huesos'], 'raiz': mor['raiz'], 'padres': mor['padres']}
    res['telas'] = {'ok': all(V[n]['dosCaras'] and V[n]['morph'] for n in ('Blanco', 'Azul', 'Amarillo')) and F['Blanco'] < F['Azul'] < F['Amarillo'] and V['Laguna']['dosCaras'] and V['Oceano']['dosCaras'] and V['Cristal']['luz'] > 0, 'franjas_distancia_al_asta': F, **V}
    res['expresiones'] = {'ok': len(set(x[2] for x in X)) > 5 and len(set(x[1] for x in X)) > 2 and max(x[1] for x in X) > 0.8, 'cejas_distintas': len(set(x[2] for x in X)), 'ojos_distintos': len(set(x[1] for x in X))}
    pl = ratos(T, lambda v: v[0] > 0.5); fru = [v[1] for v in T]; cortes = [i * 0.5 for i in range(1, 360) if T[i][0] > 0.5 and T[i - 1][0] > 0.5 and fru[i] < fru[i - 1] - 0.1]; a0, b0 = int(pl[0][0] * 2), int(pl[1][0] * 2)
    res['platano'] = {'ok': len(pl[0]) == 1 and 17 <= pl[0][0] <= 21 and 34 <= pl[1][0] <= 38 and len(cortes) == 3 and abs(cortes[0] - 26) <= 1 and abs(cortes[1] - 29.5) <= 1 and abs(cortes[2] - 33) <= 1 and fru[46] > 0.95 and all(min(T[int(c * 2) - k][3] for k in range(0, 4)) < 0.2 for c in cortes)
                      and len(set(v[4] for v in T[a0:b0])) > 4 and max(v[2] for v in T[a0 + 4:b0 - 4]) < 0.3 and min(v[6] for v in T[46:68]) > 0.03 and abs(T[10][6]) < 0.02 and all(v[0] < 0.02 for v in (T[0], T[20], T[100], T[200], T[330], T[359])) and rec['juguetesFuera'] == 0,
                      'platano': pl, 'bocados': cortes, 'fruta_tras_cada_bocado': [fru[int(c * 2)] for c in cortes], 'fruta_a_la_boca': [min(T[int(c * 2) - k][3] for k in range(0, 4)) for c in cortes], 'formas_de_la_cascara': len(set(v[4] for v in T[a0:b0])), 'en_la_mano_max': max(v[2] for v in T[a0 + 4:b0 - 4]), 'abanico_en_pantalla': [min(v[6] for v in T[46:68]), max(v[6] for v in T[46:68])]}
    an = ratos(D, lambda v: v[0] > 0.5); ma = ratos(D, lambda v: v[1] > 0.5); puesto = D[158:186]
    res['antifaz'] = {'ok': len(an[0]) == 1 and 67 <= an[0][0] <= 71 and 99 <= an[1][0] <= 103 and len(ma[0]) == 2 and ma[1][0] <= 76 and ma[0][1] >= 94 and all(v[1] < 0.1 for v in puesto) and max(v[2] for v in puesto) - min(v[2] for v in puesto) < 0.03 and len(set(v[8] for v in puesto)) > 5
                      and mor['ojosTapados'] == [0] * 5 and mor['puente'] >= 1 and all(v[0] < 0.02 for v in (D[0], D[60], D[120], D[240], D[290], D[359])), 'antifaz': an, 'con_mango': ma, 'se_mueve_con_la_cabeza_holgura': round(max(v[2] for v in puesto) - min(v[2] for v in puesto), 3), 'posturas_distintas': len(set(v[8] for v in puesto)), 'rayos_a_los_ojos_tapados_79_82_85_88_92': mor['ojosTapados'], 'el_puente_si_tapa': mor['puente']}
    ba = ratos(D, lambda v: v[3] > 0.5); a1, b1, a2, b2 = int(ba[0][0] * 2), int(ba[1][0] * 2), int(ba[0][1] * 2), int(ba[1][1] * 2); V1 = D[a1 + 4:b1 - 3]; V2 = D[a2 + 4:b2 - 3]; cad = lambda a, n: [v[4] + '|' + v[9] for v in D[a:a + n]]
    xs = [v[6] for v in D if v[3] > 0.95]
    res['bandera'] = {'ok': len(ba[0]) == 2 and 73 <= ba[0][0] <= 77 and 93 <= ba[1][0] <= 97 and 132 <= ba[0][1] <= 136 and 146 <= ba[1][1] <= 150 and len(set(v[4] for v in D[158:184])) > 12 and len(set(v[9] for v in V1)) > 6 and max(v[5] for v in V1 + V2) < 0.3
                      and cad(a1 + 4, 20) != cad(a2 + 4, 20) and all(v[0] < 0.02 for v in D[a2:b2 + 1]) and all(v[0] > 0.95 for v in V1) and max(x[1] for x in xs) < 0.97 and min(x[0] for x in xs) > -0.97 and min(x[2] for x in xs) > rec['techo'] and max(v[7] for v in V1 + V2) < -0.03
                      and all(v[3] < 0.02 for v in (D[0], D[60], D[120], D[240], D[310], D[359])), 'bandera': ba, 'formas_de_la_tela_79_92': len(set(v[4] for v in D[158:184])), 'otra_cadencia': cad(a1 + 4, 20) != cad(a2 + 4, 20), 'la_segunda_sin_antifaz': all(v[0] < 0.02 for v in D[a2:b2 + 1]), 'en_pantalla_x': [min(x[0] for x in xs), max(x[1] for x in xs)], 'lo_mas_alto_px': min(x[2] for x in xs), 'avisos_px': rec['techo'], 'en_la_mano_max': max(v[5] for v in V1 + V2), 'abanico_en_pantalla': max(v[7] for v in V1 + V2)}

    # las cartas se quedan en el aire cuando suelta una mano (calada y jarra)
    M = rec['mano']; lejos = max(max(m) for m in M); cuando = max(range(len(M)), key=lambda i: max(M[i])) * 0.5; C = rec['cart']
    mov = max(dist(a, b2) for i in range(46, 66) for a, b2 in zip(C[i], C[46]))
    res['cartas_en_el_aire'] = {'ok': lejos > 0.15 and min(max(m) for m in M[46:66]) > 0.15 and mov < 0.1 and max(max(m) for m in M[:20]) < 0.2, 'mano_mas_lejos': round(lejos, 2), 'en_el_segundo': cuando, 'se_mueven_con_el_gato': round(mov, 3)}
    emp = P.evaluate("""()=>{ const foto = t => { Z63.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Torso', 'Ceja_L']) { const x = Z63.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }""")
    P.evaluate("()=>{ Z63.ir(179.2); Z63.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z63.estado().t")
    res['empalme'] = {'ok': emp < 0.004 and 0 <= vuelta < 6, 'salto': round(emp, 5), 'tras_la_vuelta': vuelta}
    P.evaluate("()=>{ Z63.pausa = true; }")
    for t in [10, 26, 85]: P.evaluate("(t)=>Z63.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    P.evaluate("()=>{ Z63.pausa = false; }")

    # cambio entre los nueve: cada uno en su partida, sin acumular modelos ni mezcladores ni reiniciar animaciones
    R = lambda n: {'rivales': [n], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'terraza'}; ZS = ['Z53', 'Z54', 'Z55', 'Z57', 'Z59', 'Z60', 'Z61', 'Z62', 'Z63']
    tg = P.evaluate("()=>Z63.estado().t"); n0 = P.evaluate("()=>scene.children.length"); vis = lambda: P.evaluate("()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z59.visible, Z60.visible, Z61.visible, Z62.visible, Z63.visible, scene.children.length]"); uno = lambda k: [j == k for j in range(9)]; pasos = []
    for k, n in [(1, 'Alex'), (0, None), (8, 'Jose Angel'), (2, 'Guille'), (3, 'Virginia'), (4, 'Beto'), (5, 'Román'), (6, 'Eli'), (7, 'Laura'), (8, 'Jose Angel')]:
        partida(P, C1 if n is None else R(n), ZS[k]); v = vis(); pasos.append([n or 'Zurdo', v[:9] == uno(k), v[9]])
        if k == 8 and len(pasos) == 3: tg2 = P.evaluate("()=>Z63.estado().t")
    cu = P.evaluate("()=>[Z53, Z54, Z55, Z57, Z59, Z60, Z61, Z62, Z63].map(z => [z.estado().cargas, z.estado().mezcladores])")
    res['cambio'] = {'ok': all(p[1] for p in pasos) and cu == [[1, 1]] * 9 and pasos[-1][2] == n0 + 8 and tg2 > tg and P.evaluate("()=>HISTORIA.caps.findIndex(c => c.rivales[0] === 'Jose Angel')") == 10, 'pasos': pasos, 'cargas_y_mezcladores': cu}

    b.close()
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # (v58) con tres jugadores ya no hay rivales en 3D
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/c8_pc.png')
    c2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z63.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['capitulo_8_pc'] = {'ok': c2['n'] == 3 and c2['v'] == [False] * 5 and bool(c2['rh']) and all(x == 0.72 for x in c2['rh']), 'jugadores': c2['n'], 'funkos': c2['v'], 'cartas_de_rivales': len(c2['rh'])}
    errs = [l for l in logs + logs1 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB de Alex no carga: no sale nada raro, la partida va como siempre
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z63.url = 'modelos/no_existe.glb'; }")
    partida(P, UNO, None); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ e: Z63.estado().estado, vis: Z63.estado().visible, v52: Z52.estado().visible, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['si_falla'] = {'ok': f['e'] == 'error' and not f['vis'] and not f['v52'] and f['rh'] and all(x == 0.72 for x in f['rh']), **f}
    b.close()

    # móvil en vertical: uno contra uno (como el Zurdo) y capítulo 2 (se le corre por el borde hasta que se ve entero)
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, UNO); P.wait_for_timeout(1500); P.evaluate("()=>{ Z63.pausa = true; Z63.ir(26); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png'); m1 = P.evaluate("()=>Z63.estado()")
    P.evaluate("()=>Z63.ir(85)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_bandera.png'); P.evaluate("()=>{ Z63.pausa = false; }")
    partida(P, C2, None); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/movil_c8.png'); m2 = P.evaluate("()=>({ v: [Z53.visible, Z54.visible, Z55.visible, Z63.visible, Z52.estado().visible], n: G.players.length, rh: cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2)) })")
    res['movil'] = {'ok': m1['enfrente'] and m1['esc'] > 2.2 and abs(m1['esc'] / m1['escBase'] - 1.35) < 0.01 and abs(m1['cabeza'][0]) < 0.1 and m1['arriba'] > m1['techo'] - 40 and m1['cartasJuego'] == m1['n']
                    and m2['n'] == 3 and m2['v'] == [False] * 5,
                    'uno_contra_uno': {'esc': m1['esc'], 'gorro_px': round(m1['arriba']), 'paneles_px': round(m1['techo'])}, 'con_tres_jugadores': m2['v']}
    errs += [l for l in logs3 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1600] if (not v['ok'] or k in ('animacion', 'recorrido', 'manos', 'expresiones', 'platano', 'antifaz', 'bandera', 'telas', 'cartas_en_el_aire', 'empalme', 'cambio', 'movil', 'capitulo_8_pc')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
