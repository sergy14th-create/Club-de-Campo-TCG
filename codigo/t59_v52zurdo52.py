"""v52 (desde la v53, el muñeco de RESPALDO: aquí se hace fallar la carga del GLB para que salga) · El Zurdo en 3D, sentado enfrente en el capítulo 1 del modo historia, con su mano de cartas y el canguro.
Comprueba que sale solo en ese capítulo, que las manos van a las esquinas del abanico con cualquier número de cartas (y a
la mesa si no tiene), que la primera vuelta de gestos dura unos tres minutos sin repetir dos seguidos, que el canguro asoma
por los dos lados, que parpadea, que cabe en pantalla en PC y en móvil, «reducir movimiento» y que no hay errores.
Uso: python3 t52_zurdo52.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v52/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v59.html'
res = {}


def partida(P, cap='c1', rivales=('Zurdo',)):
    P.evaluate("([cap, riv])=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales: riv, yo:'Sergy', mazo:56, capitulo: cap, escenario:'terraza' }); }", [cap, list(rivales)])
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(2500)


SIMULA = """(seg)=>{ Z52.pausa = true; Z52.reinicia(); const ids = [], kan = [], ini = []; let ult = null, parp = 0, cerr = false, mal = 0, fuera = 0, t = 0, maxFalta = 0;
  while (t < seg) { Z52.update(1/30); t += 1/30; const e = Z52.estado();
    if (e.gesto !== ult) { if (e.gesto) { ids.push(e.gesto); ini.push(+t.toFixed(1)); } ult = e.gesto; }
    if (e.canguro && (!kan.length || kan[kan.length-1][0] !== e.gesto || kan[kan.length-1][1] !== e.canguro.lado)) kan.push([e.gesto, e.canguro.lado]);
    const c = e.ojos < 0.5; if (c && !cerr) parp++; cerr = c;
    if (![e.cabeza[0], e.cabeza[1], e.giro[0], e.manos[0].x, e.manos[1].x, e.manos[0].y, e.manos[1].y].every(Number.isFinite)) mal++;
    if (Math.abs(e.cabeza[0]) > 0.95 || e.cabeza[1] > 0.97) fuera++;
    for (const m of e.manos) if (m.suelta === 0) maxFalta = Math.max(maxFalta, m.falta);
  }
  return { ids, ini, kan, parp, mal, fuera, maxFalta, err: Z52._err || null }; }"""

with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z53.url = 'modelos/no_existe.glb'; }")   # v53: este muñeco es ya solo el de respaldo; se prueba haciendo fallar el GLB
    antes = P.evaluate("()=>Z52.estado()")
    partida(P)
    e0 = P.evaluate("()=>Z52.estado()")
    P.screenshot(path=f'{OUT}/pc.png')
    res['sale_en_c1'] = {'ok': e0['visible'] and e0['pid'] == 1 and e0['n'] > 0 and abs(e0['cabeza'][0]) < 0.2 and 0.5 < e0['cabeza'][1] < 0.95, 'e': e0}

    # las manos, con cualquier número de cartas
    manos = P.evaluate("""async ()=>{ Z52.pausa = true; const p = G.players[1], base = p.hand.slice(), out = {}, espera = ms => new Promise(r => setTimeout(r, ms));
      for (const n of [0, 1, 2, 3, 5, 7, 9, 12]) {
        p.hand = Array.from({ length: n }, (_, i) => Object.assign({}, base[i % base.length], { uid: 'zt' + n + '_' + i })); buildCards(); for (let i = 0; i < 300; i++) { await espera(200); if (i > 2 && cardG.children.every(m => m.userData.role !== 'rhand' || !m.userData.tw)) break; } await espera(300); Z52.reinicia();
        for (let i = 0; i < 70; i++) Z52.update(1/30);
        const e = Z52.estado(), xs = cardG.children.filter(m => m.userData.role === 'rhand').map(m => m.position.clone().project(cam).x);
        out[n] = { falta: Math.max(e.manos[0].falta, e.manos[1].falta), codo: Math.max(e.manos[0].codo, e.manos[1].codo), sep: +(e.manos[1].x - e.manos[0].x).toFixed(3), y: [e.manos[0].y, e.manos[1].y],
          px: [e.manos[0].pantalla[0], e.manos[1].pantalla[0]].sort((a, b) => a - b), cartas: xs.length ? [+Math.min(...xs).toFixed(3), +Math.max(...xs).toFixed(3)] : null, nc: xs.length };
      }
      p.hand = base; buildCards(); await espera(1200); for (let i = 0; i < 90; i++) Z52.update(1/30); return out; }""")
    ok = all(v['falta'] < 0.01 and v['codo'] < 0.575 for v in manos.values())
    ok = ok and all(v['px'][0] < v['cartas'][0] and v['px'][1] > v['cartas'][1] for k, v in manos.items() if k != '0')      # cada mano, por fuera de la carta de su extremo
    ok = ok and manos['1']['sep'] < manos['3']['sep'] < manos['5']['sep'] < manos['7']['sep'] and max(manos['0']['y']) < 0.12 and all(v['nc'] == int(k) for k, v in manos.items())
    res['manos'] = {'ok': ok, 'm': manos}

    # la primera vuelta: en su orden, unos tres minutos; luego barajado sin repetir dos seguidos
    sim = P.evaluate(SIMULA, 420)
    orden = P.evaluate("()=>Z52.ORDEN")
    n1 = len(orden); fin1 = sim['ini'][n1] if len(sim['ini']) > n1 else None
    lados = set(k[1] for k in sim['kan']); kg = [k[0] for k in sim['kan']]
    seguidos = [a for a, c in zip(sim['ids'], sim['ids'][1:]) if a == c]
    res['secuencia'] = {'ok': sim['ids'][:n1] == orden and fin1 and 150 <= fin1 <= 300 and not seguidos and len(set(sim['ids'])) >= 24 and sim['mal'] == 0 and sim['fuera'] == 0 and sim['maxFalta'] < 0.06 and not sim['err'],
                        'primera_vuelta_seg': fin1, 'gestos': len(sim['ids']), 'distintos': len(set(sim['ids'])), 'seguidos': seguidos, 'mal': sim['mal'], 'fuera': sim['fuera'], 'maxFalta': sim['maxFalta'], 'err': sim['err']}
    res['canguro'] = {'ok': len([k for k in kg[:8]]) >= 4 and lados == {1, -1} and len(set(kg)) >= 6, 'veces': len(kg), 'lados': sorted(lados), 'cuales': sorted(set(kg))}
    res['parpadea'] = {'ok': 60 <= sim['parp'] <= 260, 'veces': sim['parp']}

    # fotos de unos cuantos gestos (y que la carta que saca y el canguro se ven dentro de la pantalla)
    fotos = {}
    for gid, t in [('saca_carta', 2.0), ('k:saluda+', 3.2), ('k:cotilla-', 5.6), ('rasca', 1.6), ('k:carta+', 4.0)]:
        fotos[gid] = P.evaluate("([id, t])=>{ Z52.forzar(id); let x = 0; while (x < t) { Z52.update(1/30); x += 1/30; } return Z52.estado(); }", [gid, t])
        P.wait_for_timeout(300); P.screenshot(path=f"{OUT}/pc_{gid.replace(':', '_').replace('+', 'p').replace('-', 'm')}.png")
    okf = fotos['saca_carta']['carta'] and fotos['saca_carta']['manos'][0]['suelta'] > 0.9 and fotos['rasca']['manos'][1]['y'] > 0.6 and fotos['k:carta+']['carta']
    okf = okf and all(fotos[k]['canguro'] and abs(fotos[k]['canguro']['pantalla'][0]) < 0.9 and fotos[k]['canguro']['pantalla'][1] < 0.95 for k in ['k:saluda+', 'k:cotilla-', 'k:carta+'])
    okf = okf and fotos['k:saluda+']['canguro']['lado'] == 1 and fotos['k:cotilla-']['canguro']['lado'] == -1 and fotos['k:saluda+']['giro'][0] > 0.4
    res['gestos'] = {'ok': okf, 'f': {k: {'carta': v['carta'], 'canguro': v['canguro'], 'giro': v['giro']} for k, v in fotos.items()}}

    # «reducir movimiento»: respira y parpadea, pero no hace gestos ni sale el canguro
    rm = P.evaluate("()=>{ const o = REDUCED_MOTION; REDUCED_MOTION = true; Z52.reinicia(); let g = 0, k = 0, parp = 0; for (let i = 0; i < 1800; i++) { Z52.update(1/30); const e = Z52.estado(); if (e.gesto) g++; if (e.canguro) k++; if (e.ojos < 0.5) parp++; } REDUCED_MOTION = o; return { g, k, parp }; }")
    res['reducir_movimiento'] = {'ok': rm['g'] == 0 and rm['k'] == 0 and rm['parp'] > 0, **rm}

    # solo en el capítulo 1: ni en otro capítulo ni en una partida suelta contra él
    P.evaluate("()=>{ Z52.pausa = false; }")
    partida(P, 'c2', ('Alex', 'Guille')); c2 = P.evaluate("()=>Z52.estado()")
    partida(P, None, ('Zurdo', 'Mario')); suelta = P.evaluate("()=>Z52.estado()")
    partida(P); otra = P.evaluate("()=>Z52.estado()")
    res['solo_c1'] = {'ok': c2 == {'visible': False} and suelta == {'visible': False} and otra['visible'], 'c2': c2, 'suelta': suelta}
    res['webgl'] = {'ok': P.evaluate("()=>renderer.getContext().getError()") == 0 and not P.evaluate("()=>Z52._err || null")}
    errs = [l for l in logs if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l and 'no_existe.glb' not in l and 'CORS' not in l)]
    b.close()

    # móvil en vertical: más grande, entero en pantalla y por debajo de los paneles de arriba
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ Z53.url = 'modelos/no_existe.glb'; }")   # v53: este muñeco es ya solo el de respaldo; se prueba haciendo fallar el GLB
    partida(P)
    P.screenshot(path=f'{OUT}/movil.png')
    em = P.evaluate("()=>{ const e = Z52.estado(), P = Z52.P, top = new THREE.Vector3(0, 0.62, 0); P.cab.localToWorld(top); top.project(cam); e.arriba = (1 - top.y) / 2 * innerHeight; e.panel = Math.max(...[...document.querySelectorAll('#rivals .rb, #log, .log')].map(x => x.getBoundingClientRect().bottom).filter(v => v < 400), 0); return e; }")
    P.wait_for_timeout(6000)   # que termine de ajustar su tamaño a la pantalla
    simm = P.evaluate(SIMULA, 200)
    P.evaluate("()=>{ Z52.forzar('k:carta+'); let x = 0; while (x < 4) { Z52.update(1/30); x += 1/30; } }"); P.wait_for_timeout(300); P.screenshot(path=f'{OUT}/movil_canguro.png')
    res['movil'] = {'ok': em['visible'] and em['esc'] > 1.3 and em['arriba'] > em['panel'] and em['arriba'] > 60 and simm['fuera'] == 0 and simm['mal'] == 0 and simm['maxFalta'] < 0.1 and not simm['err'],
                    'esc': em['esc'], 'arriba_px': round(em['arriba']), 'panel_px': round(em['panel']), 'fuera': simm['fuera'], 'maxFalta': simm['maxFalta']}
    errs += [l for l in logs2 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l and 'no_existe.glb' not in l and 'CORS' not in l)]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, '' if v['ok'] else json.dumps(v, ensure_ascii=False, default=str)[:1600])
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
