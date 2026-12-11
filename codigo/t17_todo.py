"""v17: intercambios (código entre dos móviles y en el mismo móvil), premios con el requisito tachado,
Google sin perder lo que llevas, la capital a mano y ¡VICTORIA!"""
import json, sys, os, base64
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v17_capturas/'; os.makedirs(C, exist_ok=True)
html = 'club_de_campo_v17.html'
solo = sys.argv[1:] or ['intercambio', 'local', 'premios', 'google', 'capital', 'victoria']
INI = "()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }"
def foto(page, n): page.screenshot(path=C + n)
with sync_playwright() as p:
    if 'intercambio' in solo:
        bA, A, logsA = open_page(p, html + '?seed=12', 1200, 760)
        A.wait_for_function("!document.getElementById('loader')", timeout=240000); A.evaluate(INI)
        A.evaluate("()=>{ COL.puntos = 1000; ['valle_gogh','augusto','leg_padre','i_vasqno','h_pacto'].forEach(id => COL.cartas[id] = 2); colGuardar(); M7.abrir(); M7.tab='intercambio'; M7.ir('coleccion'); }")
        A.wait_for_timeout(1200); foto(A, '10_intercambios.png')
        A.evaluate("()=>INT17.nueva('codigo')"); A.wait_for_timeout(1200); foto(A, '11_que_das.png')
        A.evaluate("()=>INT17.elige('da','leg_padre')"); A.wait_for_timeout(1000); foto(A, '12_que_quieres.png')
        A.evaluate("()=>{ INT17.busca = 'Ronaldinho'; M7.pinta(); }"); A.wait_for_timeout(600)
        pide = A.evaluate("()=>{ const t = POOL.find(x => rarezaDe(x) === 'R' && !COL.cartas[x.id]); return t.id; }")
        A.evaluate(f"()=>INT17.elige('pide','{pide}')"); A.wait_for_timeout(1000); foto(A, '13_resumen.png')
        antes = A.evaluate("()=>({p: COL.puntos, leg: COL.cartas.leg_padre})")
        A.evaluate("()=>INT17.confirmar()"); A.wait_for_timeout(1000); foto(A, '14_codigo.png')
        cod = A.evaluate("()=>INT17.cod"); despues = A.evaluate("()=>({p: COL.puntos, leg: COL.cartas.leg_padre, pend: _tq17().pendientes.length})")
        R['A_reserva'] = {'antes': antes, 'despues': despues, 'tasa': A.evaluate(f"()=>_tasa17('{pide}')")}
        # el colega, en «otro móvil» (otro navegador con su propio almacenamiento)
        bB, B, logsB = open_page(p, html + '?seed=13', 1200, 760)
        B.wait_for_function("!document.getElementById('loader')", timeout=240000); B.evaluate(INI)
        B.evaluate(f"()=>{{ COL.puntos = 500; COL.cartas['{pide}'] = 1; colGuardar(); M7.abrir(); M7.tab='intercambio'; M7.ir('coleccion'); INT17.leer(); }}"); B.wait_for_timeout(800)
        msg = A.evaluate("()=>INT17.mensaje(INT17.cod)")
        B.fill('#m17in', msg); B.evaluate("()=>INT17.leerCodigo()"); B.wait_for_timeout(1000); foto(B, '15_colega_oferta.png')
        B.evaluate("()=>INT17.aceptar()"); B.wait_for_timeout(1000); foto(B, '16_colega_aceptado.png')
        resp = B.evaluate("()=>INT17.cod")
        R['B'] = B.evaluate(f"()=>({{p: COL.puntos, leg: COL.cartas.leg_padre, pide: COL.cartas['{pide}']}})")
        R['B_otra_vez'] = B.evaluate(f"()=>{{ try {{ aceptar17(leeCodigo17({json.dumps(cod)})); return 'aceptó dos veces'; }} catch (e) {{ return e.message; }} }}")
        R['B_roto'] = B.evaluate(f"()=>{{ try {{ leeCodigo17({json.dumps(cod[:-6] + 'xx' + cod[-4:])}); return 'aceptó un código roto'; }} catch (e) {{ return e.message; }} }}")
        R['A_su_propia'] = A.evaluate(f"()=>{{ try {{ aceptar17(leeCodigo17({json.dumps(cod)})); return 'se aceptó a sí mismo'; }} catch (e) {{ return e.message; }} }}")
        A.evaluate("()=>INT17.leer()"); A.wait_for_timeout(500); A.fill('#m17in', resp); A.evaluate("()=>INT17.leerCodigo()"); A.wait_for_timeout(1000); foto(A, '17_cerrado.png')
        R['A_final'] = A.evaluate(f"()=>({{p: COL.puntos, leg: COL.cartas.leg_padre, pide: COL.cartas['{pide}'], pend: _tq17().pendientes.length, hist: _tq17().historial.length}})")
        # anular devuelve carta y puntos
        A.evaluate("()=>{ proponer17('valle_gogh', 'leg_padre'); }")
        R['A_anula'] = A.evaluate("()=>{ const a = {p: COL.puntos, c: COL.cartas.valle_gogh}; anular17(_tq17().pendientes[0].id); return [a, {p: COL.puntos, c: COL.cartas.valle_gogh}]; }")
        A.evaluate("()=>{ M7.tab='intercambio'; M7.pila=['inicio','coleccion']; proponer17('augusto', null); M7.pinta(); }"); A.wait_for_timeout(1000); foto(A, '18_pendiente.png')
        A.evaluate("()=>{ M7.pila=['inicio','coleccion']; M7.tab='cartas'; M7.pinta(); M7.carta('h_pacto'); }"); A.wait_for_timeout(800); foto(A, '19_carta_intercambiar.png')
        R['errores_A'] = [l[:300] for l in logsA if 'PAGEERROR' in l or '[error]' in l][:6]; R['errores_B'] = [l[:300] for l in logsB if 'PAGEERROR' in l or '[error]' in l][:6]
        bB.close(); bA.close()
    if 'local' in solo:
        b, page, logs = open_page(p, html + '?seed=12', 390, 800, True)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.evaluate("async()=>{ closePoster(); await crearCuenta({ usuario: 'zurdo', nombre: 'Zurdo', pass: 'secreto1', pass2: 'secreto1' }); COL.bienvenida = true; COL.puntos = 400; COL.cartas.augusto = 1; colGuardar(); await crearCuenta({ usuario: 'ser', nombre: 'Ser', pass: 'secreto2', pass2: 'secreto2' }); COL.bienvenida = true; COL.puntos = 400; COL.cartas.valle_gogh = 2; colGuardar(); closePoster(); }")
        page.evaluate("()=>{ M7.abrir(); INT17.nueva('local'); }"); page.wait_for_timeout(900); foto(page, '20_local_quien.png')
        zid = page.evaluate("()=>otrasCuentas17().find(c => c.nombre === 'Zurdo').id")
        page.evaluate(f"()=>{{ INT17.elige('otra','{zid}'); INT17.elige('da','valle_gogh'); }}"); page.wait_for_timeout(800); foto(page, '21_local_pedir.png')
        page.evaluate("()=>INT17.elige('pide','augusto')"); page.wait_for_timeout(800)
        page.fill('#m17pass', 'malamala'); page.evaluate("()=>INT17.confirmar()"); page.wait_for_timeout(1500); foto(page, '22_local_mal_pass.png')
        page.fill('#m17pass', 'secreto1'); page.evaluate("()=>INT17.confirmar()"); page.wait_for_timeout(1800); foto(page, '23_local_hecho.png')
        R['local'] = page.evaluate(f"()=>{{ const Z = _colLeer(claveColeccion('{zid}')); return {{ yo: {{p: COL.puntos, valle: COL.cartas.valle_gogh, aug: COL.cartas.augusto}}, zurdo: {{p: Z.puntos, valle: Z.cartas.valle_gogh, aug: Z.cartas.augusto}} }}; }}")
        R['errores_local'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:6]
        b.close()
    b, page, logs = open_page(p, html + '?seed=12', 1200, 760)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate(INI)
    if 'premios' in solo:
        page.evaluate("()=>{ COL.stats.sobres = 6; COL.puntos = 2000; comprarPremio('fu_futuro'); colGuardar(); M7.abrir(); M7.tabP='funda'; M7.ir('premios'); }"); page.wait_for_timeout(3500)
        page.evaluate("()=>{ const e = [...M7.el().querySelectorAll('.m9-item')].find(x => /princesa/i.test(x.textContent)); if (e) e.scrollIntoView({block:'center'}); }"); page.wait_for_timeout(1200); foto(page, '30_premios_tachado.png')
        R['tachados'] = page.evaluate("()=>[...M7.el().querySelectorAll('.m17-logro')].map(e => e.closest('.m9-item').querySelector('b').textContent + ': ' + e.textContent)")
        page.evaluate("()=>{ M7.pila=['inicio']; M7.pinta(); }")
    if 'google' in solo:
        tok = "()=>{ const enc = o => btoa(JSON.stringify(o)).replace(/=+$/,'').replace(/\\+/g,'-').replace(/\\//g,'_'); return 'x.' + enc({sub:'g123', email:'ser.club@gmail.com', name:'Ser Club', aud:'prueba.apps.googleusercontent.com'}) + '.y'; }"
        page.evaluate("()=>{ localStorage.setItem('cdc_google_client_id','prueba.apps.googleusercontent.com'); CUENTAS.sesion = null; cuentasGuardar(); entrarInvitado(); COL.bienvenida = true; COL.puntos = 777; COL.cartas.leg_padre = 1; COL.stats.sobres = 3; colGuardar(); closePoster(); M7.abrir(); M7.ir('cuenta'); }")
        page.wait_for_timeout(1200); foto(page, '40_invitado_cuenta_google.png')
        t = page.evaluate(tok)
        page.evaluate(f"()=>_respuestaGoogle({json.dumps(t)})"); page.wait_for_timeout(1200); foto(page, '41_google_nueva.png')
        R['google_nueva'] = page.evaluate("()=>({sesion: cuentaActual() && cuentaActual().nombre, p: COL.puntos, leg: COL.cartas.leg_padre, sobres: COL.stats.sobres, invitadoGuardado: !!localStorage.getItem('cdc_coleccion')})")
        # vuelve a jugar de invitado, gana algo y entra otra vez con la misma cuenta de Google
        page.evaluate("()=>{ cerrarSesion(); entrarInvitado(); COL.bienvenida = true; COL.puntos = 100; COL.cartas.augusto = 2; colGuardar(); closePoster(); }")
        page.evaluate(f"()=>_respuestaGoogle({json.dumps(t)})"); page.wait_for_timeout(1000); foto(page, '42_google_juntar.png')
        page.evaluate("()=>{ [...document.querySelectorAll('#overlay .btn')].find(b => /juntarlo/.test(b.textContent)).click(); }"); page.wait_for_timeout(800)
        R['google_juntada'] = page.evaluate("()=>({sesion: cuentaActual() && cuentaActual().nombre, p: COL.puntos, leg: COL.cartas.leg_padre, aug: COL.cartas.augusto, cuentas: Object.keys(CUENTAS.cuentas).length, invitadoGuardado: !!localStorage.getItem('cdc_coleccion')})")
        page.evaluate("()=>{ localStorage.removeItem('cdc_google_client_id'); }")
    if 'capital' in solo:
        page.evaluate("()=>{ closePoster(); M7.cerrar(); showSetup(); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
        page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500); page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(4000); page.evaluate("()=>closePoster()")
        def vacaciones(txt, nombre, espera=0):
            page.evaluate("()=>{ G.players[G.turn]._vacaciones = { pais: 'Islandia', capital: 'Reikiavik' }; window._v17 = _vuelveDeVacaciones(G.turn); }"); page.wait_for_timeout(700)
            if nombre: foto(page, nombre)
            if txt is not None: page.fill('#overlay #c17in', txt); page.keyboard.press('Enter')
            page.wait_for_timeout(espera or 900)
            r = page.evaluate("()=>({modal: (document.querySelector('#overlay.show h2')||{}).textContent, kick: (document.querySelector('#overlay.show .pk')||{}).textContent, sigue: !!G.players[G.turn]._vacaciones})")
            return r
        R['capital_bien'] = vacaciones('reikiavik', '50_capital_escribe.png'); foto(page, '51_capital_bien.png'); page.evaluate("()=>closePoster()")
        page.evaluate("()=>{ G.players[G.turn]._vacaciones = null; }")
        R['capital_mal'] = vacaciones('Oslo', None); foto(page, '52_capital_mal.png'); page.evaluate("()=>{ [...document.querySelectorAll('#overlay .btn')].forEach(b => b.click()); }"); page.wait_for_timeout(800)
        R['capital_tiempo'] = vacaciones(None, None, 11500); foto(page, '53_capital_tiempo.png'); page.evaluate("()=>{ [...document.querySelectorAll('#overlay .btn')].forEach(b => b.click()); }"); page.wait_for_timeout(800)
        R['variantes'] = page.evaluate("()=>[capitalOk17('Islandia','Reikiavik','Reykjavík'), capitalOk17('Vietnam','Hanói','HANOI'), capitalOk17('Malta','La Valeta','la valeta'), capitalOk17('Suiza','Berna','Zurich'), capitalOk17('Mongolia','Ulán Bator','ulan-bator')]")
    if 'victoria' in solo:
        if 'capital' not in solo:
            page.evaluate("()=>{ closePoster(); M7.cerrar(); showSetup(); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
            page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500); page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(1000)
        page.evaluate("()=>{ G.players[1].fichas = 6; endGame(); }"); page.wait_for_timeout(1300); foto(page, '60_victoria.png')
        page.wait_for_timeout(9000); foto(page, '61_victoria_cartel.png')
        R['victoria'] = page.evaluate("()=>({ban: (document.querySelector('#overlay .v17-ban')||{}).textContent})")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
