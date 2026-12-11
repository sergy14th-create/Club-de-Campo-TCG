"""v21: el modo prueba pide el código; con uno malo no entra.
El código bueno no se guarda aquí: se pasa en la variable de entorno CDC_CODIGO_PRUEBA."""
import os
COD = os.environ.get("CDC_CODIGO_PRUEBA", "")
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v21.html'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=5', 1000, 700)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.abrir(); }"); page.wait_for_timeout(500)
    page.evaluate("()=>document.querySelector('.m7-prueba').click()"); page.wait_for_timeout(400)
    R['pide'] = page.evaluate("()=>({titulo: document.getElementById('modal').innerText.replace(/\\s+/g,' ').slice(0,80), pantalla: M7.pila.slice(-1)[0]})")
    page.screenshot(path='/tmp/v21/out/codigo.png')
    page.fill('#m21c', '1234'); page.click('text=Entrar'); page.wait_for_timeout(300)
    R['malo'] = page.evaluate("()=>({err: (document.getElementById('m21e')||{}).textContent, pantalla: M7.pila.slice(-1)[0], abierto: PRUEBA21.abierto()})")
    page.fill('#m21c', COD[:4] + ' ' + COD[4:]); page.keyboard.press('Enter'); page.wait_for_timeout(1500)
    R['bueno'] = page.evaluate("()=>({pantalla: M7.pila.slice(-1)[0], abierto: PRUEBA21.abierto(), herramientas: /Herramientas de prueba/.test(document.body.innerText), guardado: sessionStorage.getItem('cdc_prueba21')})")
    # segunda vez en la misma sesión: entra directo
    page.evaluate("()=>{ M7.ir('inicio'); }"); page.wait_for_timeout(200); page.evaluate("()=>M7.ir('prueba')"); page.wait_for_timeout(300)
    R['otra_vez'] = page.evaluate("()=>M7.pila.slice(-1)[0]")
    # al reabrir la app se vuelve a pedir; desde Multijugador también
    page.evaluate("()=>{ sessionStorage.clear(); PRUEBA21._ok = false; M7.ir('multi'); }"); page.wait_for_timeout(300)
    page.evaluate("()=>{ [...document.querySelectorAll('.m7-op')].find(b=>/Un solo dispositivo/.test(b.textContent)).click(); }"); page.wait_for_timeout(300)
    R['multi'] = page.evaluate("()=>({codigo: !!document.getElementById('m21c'), pantalla: M7.pila.slice(-1)[0]})")
    page.evaluate("()=>closePoster()")
    R['fuente'] = page.evaluate("(c)=>!!c && document.documentElement.innerHTML.includes(c)", COD)
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
