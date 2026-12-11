"""v19: los escenarios, tapetes y fundas nuevos en los menús (Premios, partida rápida, multijugador)."""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v20.html'
OUT = '/tmp/v19/shots'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=7', 1000, 700)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; COL.puntos = 5000; closePoster(); M7.abrir(); }"); page.wait_for_timeout(500)
    for tab in ['escenario', 'tapete', 'funda']:
        page.evaluate(f"()=>{{ M7.tabP = '{tab}'; M7.ir('premios'); }}"); page.wait_for_timeout(1500)
        page.evaluate("()=>{ const els=[...document.querySelectorAll('b')].filter(b=>/Lucky|Plaza Mayor|PP|PSOE|Vox|España/.test(b.textContent)); if(els.length) els[0].scrollIntoView({block:'center'}); }"); page.wait_for_timeout(600)
        page.screenshot(path=f'{OUT}/premios_{tab}.png')
    R['chips_multi'] = page.evaluate("()=>{ M7.ir('multi'); return [...document.querySelectorAll('.m8-esc')].map(b=>b.textContent.trim()); }")
    R['un'] = page.evaluate("()=>{ M7.ir('un'); return [...document.querySelectorAll('select option')].map(o=>o.textContent.trim()).filter(t=>/Lucky|Plaza|rural/i.test(t)); }")
    # comprar el Bar Lucky y usarlo en partida rápida
    R['compra'] = page.evaluate("()=>{ const ok = comprarPremio('esc_lucky'); return [ok, premioTiene('esc_lucky'), escenarioLibre('lucky'), COL.puntos]; }")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
