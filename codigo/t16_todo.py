"""v16: la carta del rival en la ventana de respuesta, el sobre al abrirse y el tutorial."""
import json, sys, os
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v16_capturas/'; os.makedirs(C, exist_ok=True)
html = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v16.html'
solo = sys.argv[2:] or ['respuesta', 'sobre', 'tutorial', 'movil']
SOBRE = """()=>{ COL.puntos = 99999; const r = abrirSobre(); mostrarApertura(r); }"""
with sync_playwright() as p:
    b, page, logs = open_page(p, html + '?seed=12', 1200, 760)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }")
    if 'sobre' in solo:
        for nombre, dor in [('normal', 'false'), ('dorado', 'true')]:
            page.evaluate(f"()=>{{ COL.puntos = 99999; const r = abrirSobre(); r.dorado = {dor}; mostrarApertura(r); }}"); page.wait_for_timeout(1200)
            # se congela el momento en que las cartas asoman (sin que el sobre caiga todavía)
            page.evaluate("()=>{ const st = window.setTimeout; window.setTimeout = (f, t, ...a) => t >= 1000 ? 0 : st(f, t, ...a); SOBRE7.fase = 'rasgando'; _s7Rasgar(); window.setTimeout = st; }")
            page.wait_for_timeout(2500); page.screenshot(path=C + f'21_sobre_{nombre}_asoma.png', clip={'x': 330, 'y': 20, 'width': 540, 'height': 600})
            page.evaluate("()=>{ const p = document.querySelector('#sobre7 .s7-pila'); p.style.transition = 'none'; p.style.transform = 'translate(-50%,-60%) scale(.84)'; }")
            page.wait_for_timeout(600); page.screenshot(path=C + f'20_sobre_{nombre}_abre.png', clip={'x': 330, 'y': 20, 'width': 540, 'height': 600})
            page.evaluate("()=>{ try { s7Saltar(); } catch(e){} const e = document.getElementById('sobre7'); if (e) { e.className=''; e.innerHTML=''; } SOBRE7.on = false; }"); page.wait_for_timeout(400)
    if 'tutorial' in solo:
        page.evaluate("()=>M7.abrir()"); page.wait_for_timeout(1500); page.screenshot(path=C + '30_menu_tutorial.png')
        page.evaluate("()=>{ localStorage.removeItem('cdc_tutorial16'); T16.estado = null; T16.abrir(); }"); page.wait_for_timeout(1200)
        shots = [(0, 0), (0, 1), (2, 0), (3, 0), (3, 2), (4, 1), (5, 1), (7, 1), (8, 0), (9, 1), (10, 1), (11, 0), (12, 1)]
        for c, s in shots:
            page.evaluate(f"()=>{{ T16.ir({c}); T16.p = {s}; T16.pinta(); }}"); page.wait_for_timeout(700)
            page.screenshot(path=C + f'31_tuto_{c:02d}_{s}.png')
        page.evaluate("()=>{ T16.ir(9); T16.p = 1; T16.tipo = 'Fuego'; T16.pinta(); }"); page.wait_for_timeout(500); page.screenshot(path=C + '32_tuto_rueda_fuego.png')
        page.evaluate("()=>{ T16.ir(3); T16.p = 0; T16.fase = 3; T16.pinta(); }"); page.wait_for_timeout(500); page.screenshot(path=C + '32_tuto_fase3_toque.png')
        page.evaluate("()=>{ T16.ir(9); T16.p = TUTO16[9].pasos.length; T16.pinta(); T16.responde(0); }"); page.wait_for_timeout(500); page.screenshot(path=C + '33_tuto_pregunta.png')
        page.evaluate("()=>{ T16.indice = true; T16.pinta(); }"); page.wait_for_timeout(400); page.screenshot(path=C + '34_tuto_indice.png')
        R['tutorial'] = page.evaluate("()=>({temas: TUTO16.length, pasos: TUTO16.reduce((a,x)=>a+x.pasos.length,0), hecho: _t16Estado().hecho, imgs: Object.entries(_T16IMG).filter(([k,v])=>!v).map(([k])=>k)})")
        # recorrido completo con «Siguiente» y respuestas
        R['recorrido'] = page.evaluate("""()=>{ T16.indice = false; T16.ir(0); let n = 0, err = null; try { for (let g = 0; g < 200; g++) { const C = TUTO16[T16.c]; if (T16.p >= C.pasos.length && T16.quiz === null) T16.responde(C.q.ok); const antes = T16.c + ':' + T16.p; if (T16.c === TUTO16.length - 1 && T16.p >= C.pasos.length) { T16.fin(); break; } T16.sig(); n++; } } catch (e) { err = String(e); }
           return { pasos: n, err, completo: _t16Estado().completo, abierto: (document.getElementById('tuto16')||{}).className, hechos: Object.keys(_t16Estado().hecho).length }; }""")
        page.evaluate("()=>{ M7.abrir(); }"); page.wait_for_timeout(800)
        page.evaluate("()=>showSettings('menu')"); page.wait_for_timeout(800); page.screenshot(path=C + '35_ajustes_tutorial.png')
        R['boton_ajustes'] = page.evaluate("()=>!!document.querySelector('#overlay .t16-aj')")
        page.evaluate("()=>closePoster()")
    if 'respuesta' in solo:
        page.evaluate("()=>{ M7.cerrar(); showSetup(); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
        page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500)
        page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(1500)
        page.evaluate("""()=>{ const t = POOL.find(x => x.id === 'i_vasqno'); G.players[1].hand.push({ ...cartaDeTpl(t), uid: 'resp16' });
            const h = POOL.find(x => x.id === 'h_pacto'); window._r16 = reaccion({ actor: 0, objetivo: 1, tipo: 'hechizo', nombre: h.name }); }""")
        page.wait_for_timeout(1200); page.screenshot(path=C + '10_respuesta_hechizo.png')
        R['carta_en_ventana'] = page.evaluate("()=>!!document.querySelector('#overlay .r16-carta canvas')")
        page.click('#overlay .r16-carta'); page.wait_for_timeout(700); page.screenshot(path=C + '11_respuesta_zoom.png')
        page.click('#r16-zoom'); page.wait_for_timeout(400)
        page.evaluate("()=>{ [...document.querySelectorAll('#overlay .btn')].find(b => /No responder/.test(b.textContent)).click(); }"); page.wait_for_timeout(400)
        R['resultado'] = page.evaluate("async()=>await window._r16")
        # un ataque: se ve la criatura que ataca
        page.evaluate("""()=>{ const t = POOL.find(x => x.id === 'i_vasqno'); G.players[1].hand.push({ ...cartaDeTpl(t), uid: 'resp16b' });
            if (!G.players[0].puesto) G.players[0].puesto = { ...cartaDeTpl(POOL.find(x => x.id === 'valle_gogh')), uid: 'atk16' };
            window._r16b = reaccion({ actor: 0, objetivo: 1, tipo: 'ataque', nombre: 'Ataque' }); }""")
        page.wait_for_timeout(1000); page.screenshot(path=C + '12_respuesta_ataque.png')
        R['ataque_carta'] = page.evaluate("()=>!!document.querySelector('#overlay .r16-carta canvas')")
        page.evaluate("()=>{ [...document.querySelectorAll('#overlay .btn')].find(b => /No responder/.test(b.textContent)).click(); }")
        # sin respuesta posible no sale ventana
        R['sin_cartas'] = page.evaluate("async()=>{ G.players[2].hand = G.players[2].hand.filter(c => !['cancel_play','esquiva','rebote'].includes(c.effect)); return await reaccion({ actor: 0, objetivo: 2, tipo: 'hechizo', nombre: 'Pacto de Intereses' }); }")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
    if 'movil' in solo:
        b, page, logs = open_page(p, html + '?seed=12', 390, 800, True)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.abrir(); }"); page.wait_for_timeout(1500)
        page.screenshot(path=C + '40_movil_menu.png')
        page.evaluate("()=>T16.abrir(0)"); page.wait_for_timeout(1000); page.screenshot(path=C + '41_movil_tuto_0.png')
        for c, s in [(2, 0), (4, 0), (5, 1), (9, 1), (10, 1), (12, 1)]:
            page.evaluate(f"()=>{{ T16.ir({c}); T16.p = {s}; T16.pinta(); }}"); page.wait_for_timeout(600); page.screenshot(path=C + f'42_movil_tuto_{c:02d}_{s}.png')
        page.evaluate("()=>{ T16.ir(4); T16.p = TUTO16[4].pasos.length; T16.pinta(); }"); page.wait_for_timeout(400); page.screenshot(path=C + '43_movil_pregunta.png')
        R['errores_movil'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
        b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
