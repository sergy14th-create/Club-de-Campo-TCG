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
        P.on('response', lambda r: pedidos.append((r.url.split('/')[-1].split('?')[0], r.status, r.headers.get('content-length'))) if ('zurdo' in r.url or 'alex.glb' in r.url or 'guille.glb' in r.url or 'vir.glb' in r.url or 'beto' in r.url or 'roman.glb' in r.url or 'eli.glb' in r.url or 'laura.glb' in r.url or 'jose_angel.glb' in r.url or 'celes.glb' in r.url or 'sergy.glb' in r.url or 'kike.glb' in r.url or 'elvira.glb' in r.url or 'naiara.glb' in r.url or 'mario.glb' in r.url or 'nacho.glb' in r.url) else None)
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
        e = P.evaluate("()=>Z53.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web.png')
        # v54: Alex, igual: su GLB se pide aparte, una vez, aunque se juegue dos veces contra él
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Alex'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z54.estado().estado === 'listo' && Z54.estado().visible", timeout=120000)
        ea = P.evaluate("()=>Z54.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_alex.png')
        tama = (RAIZ / 'modelos' / 'alex.glb').stat().st_size; pa = [x for x in pedidos if x[0] == 'alex.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'alex.glb']
        res['web_alex'] = {'ok': P.evaluate("()=>typeof ALEX54_B64") == 'undefined' and len(pa) == 1 and pa[0][1] == 200 and int(pa[0][2] or 0) == tama and ea['estado'] == 'listo' and ea['cargas'] == 1 and ea['mezcladores'] == 1 and ea['corriendo'] and ea['cartasJuego'] == ea['n'] and not P.evaluate("()=>Z53.estado().visible"),
                           'pedidos': pa, 'tamano': tama, 'estado': ea['estado']}
        # v55: Guille, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Guille'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z55.estado().estado === 'listo' && Z55.estado().visible", timeout=120000)
        eg = P.evaluate("()=>Z55.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_guille.png')
        tamg = (RAIZ / 'modelos' / 'guille.glb').stat().st_size; pg = [x for x in pedidos if x[0] == 'guille.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'guille.glb']
        res['web_guille'] = {'ok': P.evaluate("()=>typeof GUILLE55_B64") == 'undefined' and len(pg) == 1 and pg[0][1] == 200 and int(pg[0][2] or 0) == tamg and eg['estado'] == 'listo' and eg['cargas'] == 1 and eg['mezcladores'] == 1 and eg['corriendo'] and eg['cartasJuego'] == eg['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible")
                             and "'modelos/guille.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pg, 'tamano': tamg, 'estado': eg['estado']}
        # v57: Vir, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Virginia'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z57.estado().estado === 'listo' && Z57.estado().visible", timeout=120000)
        ev = P.evaluate("()=>Z57.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_vir.png')
        tamv = (RAIZ / 'modelos' / 'vir.glb').stat().st_size; pv = [x for x in pedidos if x[0] == 'vir.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'vir.glb']
        res['web_vir'] = {'ok': P.evaluate("()=>typeof VIR57_B64") == 'undefined' and len(pv) == 1 and pv[0][1] == 200 and int(pv[0][2] or 0) == tamv and ev['estado'] == 'listo' and ev['cargas'] == 1 and ev['mezcladores'] == 1 and ev['corriendo'] and ev['cartasJuego'] == ev['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible")
                             and "'modelos/vir.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pv, 'tamano': tamv, 'estado': ev['estado']}
        # v59: Beto, igual; y su piano se pide una vez y suena
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Beto'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z59.estado().estado === 'listo' && Z59.estado().visible", timeout=120000)
        eb = P.evaluate("()=>Z59.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_beto.png')
        tamb = (RAIZ / 'modelos' / 'beto.glb').stat().st_size; pb = [x for x in pedidos if x[0] == 'beto.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'beto.glb']
        res['web_beto'] = {'ok': P.evaluate("()=>typeof BETO59_B64") == 'undefined' and len(pb) == 1 and pb[0][1] == 200 and int(pb[0][2] or 0) == tamb and eb['estado'] == 'listo' and eb['cargas'] == 1 and eb['mezcladores'] == 1 and eb['corriendo'] and eb['cartasJuego'] == eb['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible")
                             and "'modelos/beto.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pb, 'tamano': tamb, 'estado': eb['estado']}
        # el piano: el MP3 va aparte (no dentro de la página), se pide y suena; y si faltara, Beto sale igual
        P.evaluate("()=>{ SETTINGS.muted = false; SETTINGS.vol.master = 1; SETTINGS.vol.musica = 1; try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} }"); P.mouse.click(480, 250); P.wait_for_timeout(3000)
        mp = [x for x in pedidos if x[0] == 'beto_piano.mp3']; pedidos[:] = [x for x in pedidos if x[0] != 'beto_piano.mp3']
        am = P.evaluate("()=>({ dentro: typeof BETO59_MP3_B64, src: AUD59.el ? AUD59.el.src.slice(0, 5) : null, sonando: !!AUD59.el && !AUD59.el.paused, fallo: AUD59.fallo, d: AUD59.el ? Math.abs(AUD59.el.currentTime - Z59.tiempo) : null })")
        res['web_piano'] = {'ok': am['dentro'] == 'undefined' and am['src'] == 'blob:' and len(mp) >= 1 and all(x[1] in (200, 206) for x in mp) and am['sonando'] and not am['fallo'] and am['d'] < 1.0 and "'modelos/beto_piano.mp3'" in (RAIZ / 'sw.js').read_text(), **am, 'pedidos': mp[:3]}
        P.evaluate("()=>{ AUD59.el.pause(); AUD59.el = null; AUD59.de = null; RIVALES53.find(r => r.nombre === 'Beto').audio.url = 'modelos/no_existe.mp3'; }"); P.wait_for_timeout(3000)
        sm = P.evaluate("()=>({ fallo: AUD59.fallo, beto: Z59.visible, corriendo: Z59.estado().corriendo })")
        res['sin_el_mp3'] = {'ok': bool(sm['fallo']) and sm['beto'] and sm['corriendo'], **sm}
        P.evaluate("()=>{ RIVALES53.find(r => r.nombre === 'Beto').audio.url = 'modelos/beto_piano.mp3'; AUD59.fallo = null; }")
        # v60: Román, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Román'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z60.estado().estado === 'listo' && Z60.estado().visible", timeout=120000)
        er = P.evaluate("()=>Z60.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_roman.png')
        tamr = (RAIZ / 'modelos' / 'roman.glb').stat().st_size; pr = [x for x in pedidos if x[0] == 'roman.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'roman.glb']
        res['web_roman'] = {'ok': P.evaluate("()=>typeof ROMAN60_B64") == 'undefined' and len(pr) == 1 and pr[0][1] == 200 and int(pr[0][2] or 0) == tamr and er['estado'] == 'listo' and er['cargas'] == 1 and er['mezcladores'] == 1 and er['corriendo'] and er['cartasJuego'] == er['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible")
                             and "'modelos/roman.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pr, 'tamano': tamr, 'estado': er['estado']}
        # v61: Eli, igual
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Eli'], yo:'Sergy', mazo:56, escenario:'terraza' }); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z61.estado().estado === 'listo' && Z61.estado().visible", timeout=120000)
        ee = P.evaluate("()=>Z61.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_eli.png')
        tame = (RAIZ / 'modelos' / 'eli.glb').stat().st_size; pe = [x for x in pedidos if x[0] == 'eli.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'eli.glb']
        res['web_eli'] = {'ok': P.evaluate("()=>typeof ELI61_B64") == 'undefined' and len(pe) == 1 and pe[0][1] == 200 and int(pe[0][2] or 0) == tame and ee['estado'] == 'listo' and ee['cargas'] == 1 and ee['mezcladores'] == 1 and ee['corriendo'] and ee['cartasJuego'] == ee['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible")
                             and "'modelos/eli.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pe, 'tamano': tame, 'estado': ee['estado']}
        # v62: Laura, igual (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n17 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n18'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z62.estado().estado === 'listo' && Z62.estado().visible", timeout=120000)
        el = P.evaluate("()=>Z62.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_laura.png')
        taml = (RAIZ / 'modelos' / 'laura.glb').stat().st_size; pl = [x for x in pedidos if x[0] == 'laura.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'laura.glb']
        res['web_laura'] = {'ok': P.evaluate("()=>typeof LAURA62_B64") == 'undefined' and len(pl) == 1 and pl[0][1] == 200 and int(pl[0][2] or 0) == taml and el['estado'] == 'listo' and el['cargas'] == 1 and el['mezcladores'] == 1 and el['corriendo'] and el['cartasJuego'] == el['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible") and P.evaluate("()=>G.capitulo") == 'n18'
                             and "'modelos/laura.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pl, 'tamano': taml, 'estado': el['estado']}
        # v63: Jose Angel, igual (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n10 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n11'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z63.estado().estado === 'listo' && Z63.estado().visible", timeout=120000)
        ej = P.evaluate("()=>Z63.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_jose_angel.png')
        tamj = (RAIZ / 'modelos' / 'jose_angel.glb').stat().st_size; pj = [x for x in pedidos if x[0] == 'jose_angel.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'jose_angel.glb']
        res['web_jose_angel'] = {'ok': P.evaluate("()=>typeof JOSEANGEL63_B64") == 'undefined' and len(pj) == 1 and pj[0][1] == 200 and int(pj[0][2] or 0) == tamj and ej['estado'] == 'listo' and ej['cargas'] == 1 and ej['mezcladores'] == 1 and ej['corriendo'] and ej['cartasJuego'] == ej['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible") and P.evaluate("()=>G.capitulo") == 'n11'
                             and "'modelos/jose_angel.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pj, 'tamano': tamj, 'estado': ej['estado']}
        # v64: Celes, igual (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n7 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n8'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z64.estado().estado === 'listo' && Z64.estado().visible", timeout=120000)
        ec = P.evaluate("()=>Z64.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_celes.png')
        tamc = (RAIZ / 'modelos' / 'celes.glb').stat().st_size; pc = [x for x in pedidos if x[0] == 'celes.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'celes.glb']
        res['web_celes'] = {'ok': P.evaluate("()=>typeof CELES64_B64") == 'undefined' and len(pc) == 1 and pc[0][1] == 200 and int(pc[0][2] or 0) == tamc and ec['estado'] == 'listo' and ec['cargas'] == 1 and ec['mezcladores'] == 1 and ec['corriendo'] and ec['cartasJuego'] == ec['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible") and P.evaluate("()=>G.capitulo") == 'n8'
                             and "'modelos/celes.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pc, 'tamano': tamc, 'estado': ec['estado']}
        # v65: Sergy, igual (nivel 20; el jugador lleva otro personaje) (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n1 = Date.now(); COL.historia.hechos.n19 = Date.now(); HISTORIA.elegirYo('Zurdo'); HISTORIA.jugar('n20'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z65.estado().estado === 'listo' && Z65.estado().visible", timeout=120000)
        es = P.evaluate("()=>Z65.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_sergy.png')
        tams = (RAIZ / 'modelos' / 'sergy.glb').stat().st_size; ps = [x for x in pedidos if x[0] == 'sergy.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'sergy.glb']
        res['web_sergy'] = {'ok': P.evaluate("()=>typeof SERGY65_B64") == 'undefined' and len(ps) == 1 and ps[0][1] == 200 and int(ps[0][2] or 0) == tams and es['estado'] == 'listo' and es['cargas'] == 1 and es['mezcladores'] == 1 and es['corriendo'] and es['cartasJuego'] == es['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible") and P.evaluate("()=>G.capitulo") == 'n20'
                             and "'modelos/sergy.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': ps, 'tamano': tams, 'estado': es['estado']}
        # v66: Kike, igual (nivel 5) (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n4 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n5'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z66.estado().estado === 'listo' && Z66.estado().visible", timeout=120000)
        ek = P.evaluate("()=>Z66.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_kike.png')
        tamk = (RAIZ / 'modelos' / 'kike.glb').stat().st_size; pk = [x for x in pedidos if x[0] == 'kike.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'kike.glb']
        res['web_kike'] = {'ok': P.evaluate("()=>typeof KIKE66_B64") == 'undefined' and len(pk) == 1 and pk[0][1] == 200 and int(pk[0][2] or 0) == tamk and ek['estado'] == 'listo' and ek['cargas'] == 1 and ek['mezcladores'] == 1 and ek['corriendo'] and ek['cartasJuego'] == ek['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible || Z65.estado().visible") and P.evaluate("()=>G.capitulo") == 'n5'
                             and "'modelos/kike.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pk, 'tamano': tamk, 'estado': ek['estado']}
        # v67: Elvira, igual (nivel 7); el silbido viene dentro del GLB (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n6 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n7'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z67.estado().estado === 'listo' && Z67.estado().visible", timeout=120000)
        ev = P.evaluate("()=>Z67.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_elvira.png')
        tamv = (RAIZ / 'modelos' / 'elvira.glb').stat().st_size; pv = [x for x in pedidos if x[0] == 'elvira.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'elvira.glb']
        res['web_elvira'] = {'ok': P.evaluate("()=>typeof ELVIRA67_B64") == 'undefined' and len(pv) == 1 and pv[0][1] == 200 and int(pv[0][2] or 0) == tamv and ev['estado'] == 'listo' and ev['cargas'] == 1 and ev['mezcladores'] == 1 and ev['corriendo'] and ev['cartasJuego'] == ev['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible || Z65.estado().visible || Z66.estado().visible") and P.evaluate("()=>G.capitulo") == 'n7'
                             and "'modelos/elvira.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pv, 'tamano': tamv, 'estado': ev['estado']}
        # v68: Naiara, igual (nivel 13) (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n12 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n13'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z68.estado().estado === 'listo' && Z68.estado().visible", timeout=120000)
        en = P.evaluate("()=>Z68.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_naiara.png')
        tamn = (RAIZ / 'modelos' / 'naiara.glb').stat().st_size; pn = [x for x in pedidos if x[0] == 'naiara.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'naiara.glb']
        res['web_naiara'] = {'ok': P.evaluate("()=>typeof NAIARA68_B64") == 'undefined' and len(pn) == 1 and pn[0][1] == 200 and int(pn[0][2] or 0) == tamn and en['estado'] == 'listo' and en['cargas'] == 1 and en['mezcladores'] == 1 and en['corriendo'] and en['cartasJuego'] == en['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible || Z65.estado().visible || Z66.estado().visible || Z67.estado().visible") and P.evaluate("()=>G.capitulo") == 'n13'
                             and "'modelos/naiara.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pn, 'tamano': tamn, 'estado': en['estado']}
        # v69: Mario, igual (nivel 12); el claxon viene dentro del GLB (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n11 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n12'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z69.estado().estado === 'listo' && Z69.estado().visible", timeout=120000)
        em = P.evaluate("()=>Z69.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_mario.png')
        tamm = (RAIZ / 'modelos' / 'mario.glb').stat().st_size; pm = [x for x in pedidos if x[0] == 'mario.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'mario.glb']
        res['web_mario'] = {'ok': P.evaluate("()=>typeof MARIO69_B64") == 'undefined' and len(pm) == 1 and pm[0][1] == 200 and int(pm[0][2] or 0) == tamm and em['estado'] == 'listo' and em['cargas'] == 1 and em['mezcladores'] == 1 and em['corriendo'] and em['cartasJuego'] == em['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible || Z65.estado().visible || Z66.estado().visible || Z67.estado().visible || Z68.estado().visible") and P.evaluate("()=>G.capitulo") == 'n12'
                             and "'modelos/mario.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': pm, 'tamano': tamm, 'estado': em['estado']}
        # v70: Nacho, igual (nivel 6) (y entrando por su nivel del modo historia)
        for vez in range(2):
            P.evaluate("()=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); COL.historia.hechos.n5 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n6'); }")
            P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }")
            P.wait_for_function("Z70.estado().estado === 'listo' && Z70.estado().visible", timeout=120000)
        eh = P.evaluate("()=>Z70.estado()"); P.wait_for_timeout(1500); P.screenshot(path='/tmp/v70/t/web_nacho.png')
        tamh = (RAIZ / 'modelos' / 'nacho.glb').stat().st_size; ph = [x for x in pedidos if x[0] == 'nacho.glb']; pedidos[:] = [x for x in pedidos if x[0] != 'nacho.glb']
        res['web_nacho'] = {'ok': P.evaluate("()=>typeof NACHO70_B64") == 'undefined' and len(ph) == 1 and ph[0][1] == 200 and int(ph[0][2] or 0) == tamh and eh['estado'] == 'listo' and eh['cargas'] == 1 and eh['mezcladores'] == 1 and eh['corriendo'] and eh['cartasJuego'] == eh['n'] and not P.evaluate("()=>Z53.estado().visible || Z54.estado().visible || Z55.estado().visible || Z57.estado().visible || Z59.estado().visible || Z60.estado().visible || Z61.estado().visible || Z62.estado().visible || Z63.estado().visible || Z64.estado().visible || Z65.estado().visible || Z66.estado().visible || Z67.estado().visible || Z68.estado().visible || Z69.estado().visible") and P.evaluate("()=>G.capitulo") == 'n6'
                             and "'modelos/nacho.glb'" in (RAIZ / 'sw.js').read_text() and "'club-de-campo-v70'" in (RAIZ / 'sw.js').read_text(), 'pedidos': ph, 'tamano': tamh, 'estado': eh['estado']}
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
