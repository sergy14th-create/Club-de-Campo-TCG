"""v53 · La página de la web (../index.html), servida por HTTP como en GitHub Pages: el modelo del Zurdo NO va dentro de la
página; se pide a modelos/zurdo.glb con GLTFLoader, una sola vez, y sale en el capítulo 1. Hay que haber pasado web.py.
Uso: python3 t53_web53.py"""
import json, pathlib, subprocess, sys, time, socket
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent
s = socket.socket(); s.bind(('127.0.0.1', 0)); PUERTO = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PUERTO), '--bind', '127.0.0.1'], cwd=RAIZ, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
res = {}
try:
    time.sleep(1.2)
    with sync_playwright() as p:
        br = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
        ctx = br.new_context(viewport={'width': 960, 'height': 540}, service_workers='block'); P = ctx.new_page()
        logs = []; pedidos = []
        P.on('console', lambda m: logs.append(f'[{m.type}] {m.text}')); P.on('pageerror', lambda e: logs.append(f'[PAGEERROR] {e}'))
        P.on('response', lambda r: pedidos.append((r.url.split('/')[-1].split('?')[0], r.status, r.headers.get('content-length'))) if ('zurdo' in r.url or 'alex.glb' in r.url or 'guille.glb' in r.url or 'vir.glb' in r.url) else None)
        P.route('**/*', lambda r: r.fulfill(status=200, content_type='text/css', body='') if ('fonts.googleapis' in r.request.url or 'fonts.gstatic' in r.request.url) else (r.abort() if ('firebase' in r.request.url or 'gstatic.com' in r.request.url or 'googleapis.com' in r.request.url) else r.continue_()))
        P.goto(f'http://127.0.0.1:{PUERTO}/index.html?tweenspeed=1&seed=5', wait_until='load', timeout=240000)
        P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        dentro = P.evaluate("()=>typeof ZURDO53_B64")
        antes = len(pedidos)
        for vez in range(2):
            P.evaluate("()=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Zurdo'], yo:'Sergy', mazo:56, capitulo:'c1', escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z53.estado().estado === 'listo' && Z53.estado().visible", timeout=120000)
        e = P.evaluate("()=>Z53.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v57/t/web.png')
        # v54: Alex, igual: su GLB se pide aparte, una vez, aunque se juegue dos veces contra él
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Alex'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z54.estado().estado === 'listo' && Z54.estado().visible", timeout=120000)
        ea = P.evaluate("()=>Z54.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v57/t/web_alex.png')
        tama = (RAIZ / 'modelos' / 'alex.glb').stat().st_size; pa = [x for x in pedidos if x[0] == 'alex.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'alex.glb']
        res['web_alex'] = {'ok': P.evaluate("()=>typeof ALEX54_B64") == 'undefined' and len(pa) == 1 and pa[0][1] == 200 and int(pa[0][2] or 0) == tama and ea['estado'] == 'listo' and ea['cargas'] == 1 and ea['mezcladores'] == 1 and ea['corriendo'] and ea['cartasJuego'] == ea['n'] and not P.evaluate("()=>Z53.estado().visible"),
                           'pedidos': pa, 'tamano': tama, 'estado': ea['estado']}
        # v55: Guille, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Guille'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z55.estado().estado === 'listo' && Z55.estado().visible", timeout=120000)
        eg = P.evaluate("()=>Z55.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v57/t/web_guille.png')
        tamg = (RAIZ / 'modelos' / 'guille.glb').stat().st_size; pg = [x for x in pedidos if x[0] == 'guille.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'guille.glb']
        res['web_guille'] = {'ok': P.evaluate("()=>typeof GUILLE55_B64") == 'undefined' and len(pg) == 1 and pg[0][1] == 200 and int(pg[0][2] or 0) == tamg and eg['estado'] == 'listo' and eg['cargas'] == 1 and eg['mezcladores'] == 1 and eg['corriendo'] and eg['cartasJuego'] == eg['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible")
                             and "'modelos/guille.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v55'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pg, 'tamano': tamg, 'estado': eg['estado']}
        # v57: Vir, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Virginia'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z57.estado().estado === 'listo' && Z57.estado().visible", timeout=120000)
        ev = P.evaluate("()=>Z57.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v57/t/web_vir.png')
        tamv = (RAIZ / 'modelos' / 'vir.glb').stat().st_size; pv = [x for x in pedidos if x[0] == 'vir.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'vir.glb']
        res['web_vir'] = {'ok': P.evaluate("()=>typeof VIR57_B64") == 'undefined' and len(pv) == 1 and pv[0][1] == 200 and int(pv[0][2] or 0) == tamv and ev['estado'] == 'listo' and ev['cargas'] == 1 and ev['mezcladores'] == 1 and ev['corriendo'] and ev['cartasJuego'] == ev['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible")
                             and "'modelos/vir.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v55'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pv, 'tamano': tamv, 'estado': ev['estado']}
        tam = (RAIZ / 'modelos' / 'zurdo.glb').stat().st_size
        res['web'] = {'ok': dentro == 'undefined' and antes == 0 and len(pedidos) == 1 and pedidos[0][0] == 'zurdo.glb' and pedidos[0][1] == 200 and int(pedidos[0][2] or 0) == tam
                      and e['estado'] == 'listo' and e['cargas'] == 1 and e['mezcladores'] == 1 and e['corriendo'] and e['cartasJuego'] == e['n'] and e['cartasGLBvisibles'] == 0 and not e.get('fallo') and not P.evaluate("()=>Z52.estado().visible"),
                      'glb_dentro_de_la_pagina': dentro, 'pedidos': pedidos, 'tamano': tam, 'estado': e['estado'], 'cargas': e['cargas'], 't': e['t']}
        errs = [l for l in logs if 'PAGEERROR' in l]
        res['errores'] = {'ok': not errs, 'lista': errs[:8]}
        br.close()
finally:
    srv.terminate()
for k, v in res.items(): print(('OK  ' if v['ok'] else 'MAL ') + k, json.dumps(v, ensure_ascii=False, default=str)[:900])
print('TODO OK' if res and all(v['ok'] for v in res.values()) else 'HAY FALLOS')
