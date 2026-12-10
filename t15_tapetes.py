"""v15: neón que gira, lava viva que chorrea por la mesa, y el tapete dibujado a mano alzada."""
import json, sys, os
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v15_capturas/'; os.makedirs(C, exist_ok=True)
solo = sys.argv[1:] or ['futuro', 'fuego', 'pintado']
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v15.html?seed=12', 1200, 760)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); COL.puntos = 99999; PREMIOS.filter(x=>x.tipo==='tapete').forEach(x=>comprarPremio(x.id)); M7.cerrar(); showSetup(); selectNJ(4); showNamesSetup(); }")
    page.wait_for_timeout(300)
    page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500)
    page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(1000)
    for t in solo:
        page.evaluate(f"()=>{{ COL.premios.usar.tapete = '{t}'; aplicarTapete(); }}"); page.wait_for_timeout(2500)
        R['efectos_' + t] = page.evaluate("()=>VFX15.g ? {hijos: VFX15.g.children.length, chorros: VFX15.chorros.length} : null")
        if t == 'fuego':
            # se adelanta el tiempo: los chorros llegan al canto y empiezan a gotear
            page.evaluate("()=>{ let t = performance.now()/1000; for (let i = 0; i < 200; i++) { t += 0.05; _paso15(0.05, t); } }")
            R['gotas'] = page.evaluate("()=>({gotas: VFX15.gotas.length, charcos: VFX15.charcos.length, prog: VFX15.chorros.map(c=>+c.m.uniforms.uProg.value.toFixed(2))})")
        page.screenshot(path=C + f'10_{t}_partida_a.png')
        page.wait_for_timeout(1500); page.screenshot(path=C + f'10_{t}_partida_b.png')
    # en la vitrina de Premios (la mesa entera, girando): se ve el borde y la lava cayendo
    page.evaluate("()=>{ M7.abrir(); }"); page.wait_for_timeout(800)
    for t in [x for x in solo if x in ('fuego', 'futuro')]:
        page.evaluate(f"()=>{{ M13.ver('ta_{t}'); }}"); page.wait_for_timeout(4500)
        if t == 'fuego': page.evaluate("()=>{ let t = performance.now()/1000; for (let i = 0; i < 160; i++) { t += 0.05; _paso15(0.05, t); } }")
        page.wait_for_timeout(1500); page.screenshot(path=C + f'20_{t}_vitrina.png')
        page.evaluate("()=>M13.cerrar()"); page.wait_for_timeout(800)
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
