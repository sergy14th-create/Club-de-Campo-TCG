"""v53 · El Zurdo de verdad: el modelo GLB con su animación de 180 segundos, en el capítulo 1 del modo historia.
Comprueba la carga (una sola vez, un solo mezclador), el bucle infinito a velocidad 1 con el tiempo real, que no se reinicia
al cambiar de turno ni al empezar otra partida, que las cartas que se ven son las de verdad del rival (tantas como tiene,
en los sitios del GLB, siempre de espaldas al jugador y sin las seis del GLB duplicadas), que se quedan en el aire cuando
las suelta, los cascos, el canguro, que el final del bucle empalma con el principio, el tamaño en PC y en móvil, que el
muñeco de la v52 solo sale si el GLB falla, y que en otros capítulos todo sigue igual.
Uso: python3 t53_zurdo53.py"""
import json, os, time
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v53/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v53.html'
res = {}
LISTO = "Z53.estado().estado === 'listo' && Z53.estado().visible"


def partida(P, cap='c1', rivales=('Zurdo',), espera=True):
    P.evaluate("([cap, riv])=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales: riv, yo:'Sergy', mazo:56, capitulo: cap, escenario:'terraza' }); }", [cap, list(rivales)])
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)
    if espera: P.wait_for_function(LISTO, timeout=90000)


def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    antes = P.evaluate("()=>Z53.estado()")
    partida(P)
    e = P.evaluate("()=>Z53.estado()"); v52 = P.evaluate("()=>Z52.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['carga'] = {'ok': antes['estado'] == 'sin_cargar' and not antes['visible'] and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['dur'] == 180 and not e['error'] and not e.get('fallo')
                    and P.evaluate("()=>typeof THREE.GLTFLoader === 'function' && Z53.mixer instanceof THREE.AnimationMixer"), 'antes': antes['estado'], 'e': {k: e[k] for k in ['estado', 'cargas', 'mezcladores', 'dur', 'error']}}
    res['sin_el_de_respaldo'] = {'ok': v52 == {'visible': False}, 'v52': v52}

    # animación: bucle infinito, velocidad 1, tiempo real (aunque el dibujo vaya lento)
    t0 = P.evaluate("()=>[Z53.estado().t, performance.now()]"); P.wait_for_timeout(4000); t1 = P.evaluate("()=>[Z53.estado().t, performance.now()]")
    real = (t1[1] - t0[1]) / 1000; anim = t1[0] - t0[0]
    res['animacion'] = {'ok': e['bucle'] and e['vel'] == 1 and e['corriendo'] and abs(anim - real) < 0.35, 'bucle': e['bucle'], 'vel': e['vel'], 'segundos_reales': round(real, 2), 'segundos_animacion': round(anim, 2)}

    # las cartas: las de verdad, tantas como tiene, en los sitios del GLB (con 6 o menos, en sus mismos sitios)
    P.evaluate("()=>{ Z53.pausa = true; Z53.ir(20); }")
    cartas = P.evaluate("""async ()=>{ const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 2, 3, 5, 6, 7, 9, 12]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'zt' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300);
        const e = Z53.estado(), s = Z53.sitios(n), orden = p.hand.map(c => cardG.children.find(m => m.userData.tk === c.uid));
        const pos = orden.map(m => m.getWorldPosition(new THREE.Vector3()).toArray()), alto = orden.map(m => m.getWorldScale(new THREE.Vector3()).y * CH);
        const deEspaldas = orden.every(m => { const z = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())), c = cam.position.clone().sub(m.getWorldPosition(new THREE.Vector3())); return z.dot(c) < 0; });
        out[n] = { n: e.n, juego: e.cartasJuego, glb: e.cartasGLBvisibles, lote: e.lote, sitios: s, pos, slots: e.sitiosGLB, alto, altoGLB: 0.212 * e.esc, deEspaldas, sinCara: orden.every(m => !m.userData.card) };
      }
      p.hand = base; buildCards(); await espera(2500); Z53.pausa = false; return out; }""")
    okc = True; det = {}
    for k, v in cartas.items():
        n = int(k); bien = v['n'] == n and v['juego'] == n and v['glb'] == 0 and not v['lote'] and v['deEspaldas'] and len(v['sitios']) == n
        if 0 < n <= 6: bien = bien and all(float(s).is_integer() and dist(v['pos'][i], v['slots'][int(s)]) < 0.02 for i, s in enumerate(v['sitios'])) and len(set(v['sitios'])) == n and 0 in v['sitios'] and (n == 1 or 5 in v['sitios'])
        if n > 6: bien = bien and dist(v['pos'][0], v['slots'][0]) < 0.02 and dist(v['pos'][-1], v['slots'][5]) < 0.02 and all(v['pos'][i][0] != v['pos'][i + 1][0] for i in range(n - 1))
        if n: bien = bien and all(abs(a - v['altoGLB']) < 0.01 for a in v['alto'])
        det[k] = {'ok': bien, 'sitios': [round(float(s), 2) for s in v['sitios']]} if bien else {'ok': bien, 'n': v['n'], 'juego': v['juego'], 'glb': v['glb'], 'lote': v['lote'], 'esp': v['deEspaldas'], 'alto': [round(x, 3) for x in v['alto'][:2]], 'altoGLB': v['altoGLB'], 'd': [round(dist(v['pos'][i], v['slots'][int(s)]), 3) for i, s in enumerate(v['sitios'])][:6]}; okc = okc and bien
    res['cartas'] = {'ok': okc, 'd': det}

    # no se reinicia: al rehacer las cartas, al pasar el turno ni al empezar otra partida del capítulo (ni se carga otra vez)
    a = P.evaluate("()=>Z53.estado().t"); P.evaluate("()=>{ buildCards(); needRebuild = true; }"); P.wait_for_timeout(700)
    b1 = P.evaluate("()=>Z53.estado().t"); P.evaluate("()=>{ IA8.ocupado = false; try { if (G.turn === G.humano) { if (!G.robado) doRobar(); } } catch (e) {} }"); P.wait_for_timeout(2500)
    P.evaluate("()=>{ try { endTurn(); } catch (e) {} }"); P.wait_for_timeout(6000)
    c = P.evaluate("()=>({ t: Z53.estado().t, turno: G.turn, ronda: G.round, n: Z53.estado().n, cj: Z53.estado().cartasJuego })")
    partida(P); d = P.evaluate("()=>Z53.estado()")
    P.evaluate("()=>{ Z53.pausa = true; Z53.ir(20); }")
    res['no_se_reinicia'] = {'ok': a < b1 < c['t'] < d['t'] and d['cargas'] == 1 and d['mezcladores'] == 1 and c['n'] == c['cj'], 'tiempos': [a, b1, c['t'], d['t']], 'tras_turno': c, 'cargas': d['cargas'], 'mezcladores': d['mezcladores']}

    # recorrido entero de la animación: cartas siempre de espaldas, dentro de la pantalla, cabeza por debajo de la barra
    rec = P.evaluate("""()=>{ let frente = 0, fuera = 0, maxArriba = 1e9, nan = 0, tapadas = 0, manosTapadas = 0, piesVistos = 0; const cas = [], kan = [];
      for (let t = 0; t < 180; t += 0.5) { Z53.ir(t); const e = Z53.estado();
        for (const m of cardG.children) if (m.userData.role === 'rhand') { m.position.copy(m.userData.base.p); m.quaternion.copy(m.userData.base.q); m.updateMatrixWorld(true);
          const z = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())), w = m.getWorldPosition(new THREE.Vector3()), c = cam.position.clone().sub(w); if (z.dot(c) >= 0) frente++;
          const q = w.project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) fuera++; if (!Number.isFinite(q.x)) nan++; }
        const top = new THREE.Vector3(); Z53.nodos.Cabeza.getWorldPosition(top); top.y += 0.6 * e.esc; top.project(cam); maxArriba = Math.min(maxArriba, (1 - top.y) / 2 * innerHeight);
        // el pie de las cartas y las manos, por encima del canto de la mesa visto desde el jugador (rayo de la cámara a ese punto: no cruza el canto de cuero)
        const libre = w => { const c = cam.position, d = w.clone().sub(c); for (let i = 1; i < 200; i++) { const q = c.clone().addScaledVector(d, i / 200), r = Math.hypot(q.x, q.z); if (r < 5.0 && q.y < 0.008) return false; const dr = (r - 4.68) / 0.3, dy = (q.y - 0.112) / 0.18; if (dr * dr + dy * dy < 1) return false; } return true; };
        for (const n of ['Carta_01', 'Carta_03', 'Carta_06']) { if (!libre(Z53.nodos[n].localToWorld(new THREE.Vector3(0, -0.07, 0)))) tapadas++; }
        for (const n of ['Mano_R', 'Mano_L']) if (!libre(Z53.nodos[n].getWorldPosition(new THREE.Vector3()))) manosTapadas++;
        { const rod = Z53.nodos.Pierna_R.getWorldPosition(new THREE.Vector3()); if (libre(rod) && libre(Z53.nodos.Pie_R.getWorldPosition(new THREE.Vector3()))) piesVistos++; }
        cas.push(e.cascosY); kan.push([e.canguro, e.canguroP[0], e.canguroP[1]]); }
      return { frente, fuera, nan, maxArriba, cas, kan, techo: Z53.estado().techo, tapadas, manosTapadas, piesVistos, esc: Z53.estado().esc, base: Z53.estado().escBase }; }""")
    cas = rec['cas']; kan = rec['kan']
    res['recorrido'] = {'ok': rec['frente'] == 0 and rec['fuera'] == 0 and rec['nan'] == 0 and abs(rec['esc'] / rec['base'] - 1.35) < 0.01 and rec['tapadas'] == 0 and rec['manosTapadas'] == 0 and rec['piesVistos'] == 0 and rec['maxArriba'] > rec['techo'] - 40,
                        'cartas_de_frente': rec['frente'], 'fuera': rec['fuera'], 'aumento': round(rec['esc'] / rec['base'], 3), 'cartas_tapadas_por_la_mesa': rec['tapadas'], 'manos_tapadas': rec['manosTapadas'], 'pies_a_la_vista': rec['piesVistos'], 'cabeza_px': round(rec['maxArriba']), 'barra_px': rec['techo']}
    puestos = [i * 0.5 for i, y in enumerate(cas) if y > 0.7]
    sube = P.evaluate("()=>{ const g = Z53.nodos.Cascos.parent, o = {}; for (const t of [10, 40, 62, 100, 136, 170]) { Z53.ir(t); o[t] = [+g.position.y.toFixed(4), +Z53.nodos.Cascos.position.y.toFixed(3)]; } return { o, nombre: g.name, hijos: g.children.map(c => c.name) }; }")
    saltos = max(abs(a - b2) for a, b2 in zip(cas, cas[1:]))
    res['cascos'] = {'ok': max(cas[:118]) < 0.56 and min(cas[:118]) > 0.49 and puestos and 60 < puestos[0] < 66 and 130 < puestos[-1] < 140 and max(cas[290:]) < 0.56 and sube['nombre'] == 'Cascos_al_cuello' and sorted(sube['hijos']) == ['Casco_L', 'Casco_R', 'Cascos']
                     and abs(sube['o']['10'][0] - 0.07) < 1e-3 and sube['o']['100'][0] == 0 and abs(sube['o']['170'][0] - 0.07) < 1e-3 and 0 < sube['o']['62'][0] < 0.07 and saltos < 0.15, 'al_cuello': round(cas[20], 3), 'puestos': round(cas[200], 3), 'subida': sube['o'], 'mayor_paso': round(saltos, 3), 'se_los_pone': puestos[0] if puestos else None, 'se_los_quita': puestos[-1] if puestos else None}
    sale = [i * 0.5 for i, k in enumerate(kan) if k[0] > 0.5]
    res['canguro'] = {'ok': bool(sale) and 150 < sale[0] < 154 and 160 < sale[-1] < 164 and all(abs(k[1]) < 0.95 and abs(k[2]) < 0.95 for k in kan if k[0] > 0.5) and all(k[0] < 0.01 for k in kan[:300]), 'desde': sale[0] if sale else None, 'hasta': sale[-1] if sale else None}

    # las cartas se quedan en el aire cuando las suelta para ponerse los cascos
    fl = P.evaluate("""()=>{ const mide = t => { Z53.ir(t); const e = Z53.estado(); return { manos: e.manos, cartas: e.sitiosGLB, esc: e.esc }; }; return [mide(58), mide(62.5)]; }""")
    lejos = [min(dist(m, c) for c in fl[1]['cartas']) / fl[1]['esc'] for m in fl[1]['manos']]; cerca = [min(dist(m, c) for c in fl[0]['cartas']) / fl[0]['esc'] for m in fl[0]['manos']]
    quietas = max(dist(a, b2) for a, b2 in zip(fl[0]['cartas'], fl[1]['cartas'])) / fl[0]['esc']
    res['cartas_en_el_aire'] = {'ok': min(lejos) > 0.25 and max(cerca) < 0.2 and quietas < 0.06, 'manos_a_cartas_antes': [round(x, 2) for x in cerca], 'con_las_manos_en_los_cascos': [round(x, 2) for x in lejos], 'se_mueven': round(quietas, 3)}

    # el final del bucle empalma con el principio (sin salto) y el reloj da la vuelta solo
    emp = P.evaluate("""()=>{ const foto = t => { Z53.ir(t); const o = []; for (const n of ['Cabeza', 'Mano_R', 'Mano_L', 'Carta_01', 'Carta_06', 'Cascos', 'Torso']) { const x = Z53.nodos[n]; o.push(...x.getWorldPosition(new THREE.Vector3()).toArray(), ...x.getWorldQuaternion(new THREE.Quaternion()).toArray()); } return o; };
      const a = foto(179.98), b = foto(0), c = foto(0.02); return { salto: Math.max(...a.map((v, i) => Math.abs(v - b[i]))), paso: Math.max(...b.map((v, i) => Math.abs(v - c[i]))) }; }""")
    P.evaluate("()=>{ Z53.ir(179.2); Z53.pausa = false; }"); P.wait_for_timeout(2200); vuelta = P.evaluate("()=>Z53.estado()")
    res['empalme'] = {'ok': emp['salto'] < 0.004 and 0 <= vuelta['t'] < 6 and vuelta['corriendo'], 'salto': round(emp['salto'], 5), 'tras_la_vuelta': vuelta['t']}

    # fotos
    P.evaluate("()=>{ Z53.pausa = true; }")
    for t in [10, 62.5, 100, 157]: P.evaluate("(t)=>Z53.ir(t)", t); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/pc_{t}.png')
    luz = P.evaluate("()=>Z53.estado().luz")

    # solo en el capítulo 1: en otro capítulo no sale y las cartas del rival siguen como siempre
    P.evaluate("()=>{ Z53.pausa = false; }")
    partida(P, 'c2', ('Alex', 'Guille'), espera=False); c2 = P.evaluate("()=>({ z: Z53.estado().visible, v52: Z52.estado().visible, luz: Z53.estado().luz || 0, rh: cardG.children.filter(m => m.userData.role === 'rhand').length, y: Math.max(...cardG.children.filter(m => m.userData.role === 'rhand').map(m => m.userData.base.s.x)) })")
    res['solo_c1'] = {'ok': not c2['z'] and not c2['v52'] and c2['rh'] > 0 and abs(c2['y'] - 0.72) < 0.01 and luz > 0, **c2}
    res['webgl'] = {'ok': P.evaluate("()=>renderer.getContext().getError()") == 0}
    errs = [l for l in logs if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # si el GLB no carga, sale el muñeco de respaldo (el de la v52) y las cartas van como antes
    b, P, logs1 = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z53.url = 'modelos/no_existe.glb'; }")
    partida(P, espera=False); P.wait_for_timeout(3000)
    f = P.evaluate("()=>({ z: Z53.estado(), v52: Z52.estado().visible, err: Z52._err || null })")
    P.screenshot(path=f'{OUT}/respaldo.png')
    res['respaldo'] = {'ok': f['z']['estado'] == 'error' and not f['z']['visible'] and f['v52'] and not f['err'], 'estado': f['z']['estado'], 'error': f['z']['error'], 'v52': f['v52']}
    b.close()

    # móvil en vertical
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P); P.wait_for_timeout(1500)
    P.evaluate("()=>{ Z53.pausa = true; Z53.ir(10); }"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil.png')
    em = P.evaluate("()=>Z53.estado()")
    P.evaluate("()=>Z53.ir(157)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_canguro.png'); ek = P.evaluate("()=>Z53.estado()")
    P.evaluate("()=>Z53.ir(100)"); P.wait_for_timeout(500); P.screenshot(path=f'{OUT}/movil_cascos.png')
    res['movil'] = {'ok': em['estado'] == 'listo' and em['arriba'] >= em['techo'] - 40 and abs(em['esc'] / em['escBase'] - 1.35) < 0.01 and em['esc'] > 2.2 and abs(ek['canguroP'][0]) < 0.95 and ek['canguro'] > 0.5 and em['cartasJuego'] == em['n'] and not em.get('fallo'),
                    'esc': em['esc'], 'cabeza_px': round(em['arriba']), 'paneles_px': round(em['techo']), 'cabeza_respaldo': em['cabezaRespaldo'], 'canguro': ek['canguroP']}
    errs += [l for l in logs2 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

res['pc_tamano'] = {'ok': True, 'nota': 'informativo', 'cabeza_respaldo_960x540': e['cabezaRespaldo'], 'esc': e['esc']}
res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:1500] if (not v['ok'] or k in ('animacion', 'cascos', 'canguro', 'empalme', 'cartas_en_el_aire', 'movil', 'pc_tamano', 'recorrido')) else '')
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
