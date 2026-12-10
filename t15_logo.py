"""v15: logo Ferlaner en el escudo de inicio, en la cabecera del menú, al final de la partida y en el icono."""
import json, sys, os
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v15_capturas/'; os.makedirs(C, exist_ok=True)
svg = open('assets15/emblema.svg', encoding='utf-8').read()
with sync_playwright() as p:
    for movil in [False, True]:
        w, h = (390, 800) if movil else (1200, 760)
        b, page, logs = open_page(p, 'club_de_campo_v15.html?seed=12', w, h, movil)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        suf = '_movil' if movil else ''
        if not movil:
            page.evaluate("""svg => { const d = document.createElement('div'); d.id = 'loader'; d.innerHTML = '<div class="ld-emblema">' + svg + '</div><div class="ld-kick">Esta noche, en la terraza</div><div class="ld-logo">Club de Campo</div><div class="ld-sub">Gran partida de naipes</div><div class="ld-track"><div id="ld-bar" style="width:100%"></div></div><div id="ld-txt">Barajando cartas…</div>'; document.body.appendChild(d); }""", svg)
            page.wait_for_timeout(700); page.screenshot(path=C + '50_inicio_moneda_entra.png')
            page.wait_for_timeout(1800); page.screenshot(path=C + '51_inicio_emblema.png')
            page.evaluate("()=>document.getElementById('loader').remove()")
            R['favicon'] = page.evaluate("()=>{ const l = document.querySelector('link[rel=icon]'); return l ? l.href.slice(0, 30) : null }")
        page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.abrir(); }"); page.wait_for_timeout(2500)
        page.screenshot(path=C + f'52_menu{suf}.png')
        R['emblemas_menu' + suf] = page.evaluate("()=>document.querySelectorAll('.m15-emblema').length")
        if not movil:
            page.evaluate("()=>{ M7.cerrar(); showSetup(); selectNJ(3); showNamesSetup(); }"); page.wait_for_timeout(300)
            page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500)
            page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(1000)
            page.evaluate("()=>{ endGame(); }"); page.wait_for_timeout(9000); page.screenshot(path=C + '53_fin_partida.png')
            R['sello_fin'] = page.evaluate("()=>!!document.querySelector('.m15-sello img')")
        R['errores' + suf] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
        b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
