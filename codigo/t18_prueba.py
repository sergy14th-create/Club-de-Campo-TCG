"""v18: abandonar en modo prueba, el saldo con «ClubCamperas», el ajuste en partida y la pestaña de fichas."""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v18.html'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=5&tweenspeed=8', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; COL.puntos = 1234; closePoster(); M7.abrir(); }")
    page.wait_for_timeout(800); page.screenshot(path='/tmp/v18/home.png')
    page.evaluate("()=>{ M7.tabP = 'ficha'; M7.ir('premios'); }"); page.wait_for_timeout(1500); page.screenshot(path='/tmp/v18/premios_fichas.png')
    R['fichas_tab'] = page.evaluate("()=>[...document.querySelectorAll('.m7-sec, .m9-grid, body')].length && document.body.innerText.match(/Ficha de (diamante|chicle|carbón)/g)")
    page.evaluate("()=>{ M7.tabP = 'escenario'; M7.pinta(); }"); page.wait_for_timeout(800); page.screenshot(path='/tmp/v18/premios_esc.png')
    # modo prueba
    st0 = page.evaluate("()=>({prueba:COL.stats.prueba||0, pts:COL.puntos})")
    page.evaluate("()=>{ M7.cerrar ? M7.cerrar() : 0; localStorage.removeItem('cdc_save'); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
    page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(4000); page.evaluate("()=>closePoster()")
    page.evaluate("()=>showSettings()"); page.wait_for_timeout(400); page.screenshot(path='/tmp/v18/ajustes.png')
    page.evaluate("()=>closeSettings()"); page.wait_for_timeout(300)
    R['en_partida'] = page.evaluate("()=>({modo:G.modo||'prueba', jug:G.players.length})")
    page.evaluate("()=>{ try { saveGame('test'); } catch(e) {} }")
    page.evaluate("()=>document.getElementById('m9home').click()"); page.wait_for_timeout(300)
    R['dialogo'] = page.evaluate("()=>document.getElementById('modal').innerText.replace(/\\s+/g,' ').slice(0,300)")
    page.screenshot(path='/tmp/v18/salir_prueba.png')
    page.evaluate("()=>{ [...document.querySelectorAll('#modal button')].find(x=>/Abandonar/.test(x.textContent)).click(); }"); page.wait_for_timeout(300)
    page.evaluate("()=>{ [...document.querySelectorAll('#modal button')].find(x=>/Sí, abandonar/.test(x.textContent)).click(); }")
    page.wait_for_function("()=>M7.abierto()", timeout=15000); page.wait_for_timeout(300)
    R['despues'] = page.evaluate("()=>({menu:M7.abierto(), G:!!(G&&G.players), guardada:!!readSave(), prueba:COL.stats.prueba||0, pts:COL.puntos, continuar: !!document.querySelector('.m7-continuar')})")
    R['antes'] = st0
    # el menú ⋯ de la partida lleva a la misma ventana
    page.evaluate("()=>{ localStorage.removeItem('cdc_save'); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
    page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(3000); page.evaluate("()=>closePoster()")
    R['menu_mas'] = page.evaluate("()=>{ const s = document.documentElement.innerHTML; return s.includes('M9.salirPartida()\">') }")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
