"""v18: el turno de los rivales va más despacio (pausa entre jugadas) y el letrero cuenta lo que hacen."""
import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v18.html'
W, H, MOB = (int(sys.argv[2]), int(sys.argv[3]), sys.argv[4] == '1') if len(sys.argv) > 4 else (1000, 640, False)
VEL = sys.argv[5] if len(sys.argv) > 5 else 'normal'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=21', W, H, MOB)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ window._rr = renderer.render; renderer.render=function(){}; }")
    page.evaluate(f"()=>{{ M7.invitado(); COL.bienvenida = true; closePoster(); try {{ SETTINGS.velIA = '{VEL}'; }} catch(e) {{}} }}")
    page.wait_for_timeout(300)
    page.evaluate("()=>partidaIA({rivales:['Zurdo','Alex'], escenario:'terraza', yo:'Sergy', mazo:60})")
    page.wait_for_timeout(500)
    page.evaluate("""()=>{ G.humano = -1; window._T18 = []; const o = _iaJugar; }""")
    page.evaluate("""()=>{ const o = window.addLog; window._L18 = []; addLog = function(m){ _L18.push([performance.now(), String(m).replace(/<[^>]+>/g,'').slice(0,70)]); return o.apply(this, arguments); }; }""")
    t0 = time.time(); shots = 0
    while time.time() - t0 < 45:
        page.wait_for_timeout(1500)
        if page.evaluate("()=>document.getElementById('ia18') && document.getElementById('ia18').classList.contains('on') && IA18.pasos.length >= 2") and shots < 2:
            page.evaluate("()=>{ renderer.render = window._rr; }"); page.wait_for_timeout(250)
            page.screenshot(path=f'/tmp/v18/narra_{W}_{shots}.png'); shots += 1
            page.evaluate("()=>{ renderer.render=function(){}; }")
    L = page.evaluate("()=>_L18")
    R['logs'] = len(L)
    gaps = [round((L[i][0] - L[i-1][0]) / 1000, 2) for i in range(1, len(L))]
    R['huecos'] = gaps[:40]
    R['primeros'] = [[round((x[0]-L[0][0])/1000,1), x[1]] for x in L[:25]]
    R['estado'] = page.evaluate("()=>({ronda:G.round, turno:G.turn, pasos:IA18.pasos, on:document.getElementById('ia18').className, vel:velIA18()})")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
