"""v20: los escenarios con foto 360° (Bar Lucky, Plaza Mayor y casa rural): en partida y en el plano general."""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v20.html'
W, H, MOB = (int(sys.argv[2]), int(sys.argv[3]), sys.argv[4] == '1') if len(sys.argv) > 4 else (1000, 640, False)
ESCS = sys.argv[5].split(',') if len(sys.argv) > 5 else ['lucky', 'plaza', 'rural']
OUT = '/tmp/v19/shots'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=7', W, H, MOB)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }")
    for e in ESCS:
        page.evaluate(f"()=>{{ try{{ M7.salirFin(); }}catch(e){{}} partidaIA({{rivales:['Zurdo','Alex','Kike'], escenario:'{e}', yo:'Sergy', mazo:60}}); }}")
        page.evaluate("()=>{ IA8.ocupado = true; }"); page.wait_for_timeout(1500)
        page.evaluate("()=>{ closePoster(); introEscenario(true); }"); page.wait_for_timeout(2500)
        page.screenshot(path=f'{OUT}/{e}_{W}_intro.png')
        page.evaluate("()=>{ INTRO8.on = false; closePoster(); }"); page.wait_for_timeout(2500); page.evaluate("()=>closePoster()"); page.wait_for_timeout(800)
        page.screenshot(path=f'{OUT}/{e}_{W}_mesa.png')
        R[e] = page.evaluate("()=>({esc: ESC8.actual, g: !!ESC8.grupos[ESC8.actual], tex: !!(_TX19[ESC8.actual]||{}).tex, cam:[cam.position.x,cam.position.y,cam.position.z].map(v=>+v.toFixed(2))})")
        page.evaluate("()=>{ IA8.ocupado = false; }")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
