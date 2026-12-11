"""v18: fichas de diamante, chicle y carbón, y el doblón más brillante: vitrina 3D, mesa y vistas previas."""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v18.html'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=12', 900, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); COL.premios.comprados.push('fi_diamante','fi_chicle','fi_carbon','fi_doblon'); }")
    page.wait_for_timeout(500)
    # vistas previas 2D en una sola imagen
    page.evaluate("""()=>{ const d = document.createElement('div'); d.id='prev18'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#2a1a10;display:flex;flex-wrap:wrap;gap:14px;padding:20px;align-items:center;justify-content:center';
      ['clasica','doblon','diamante','chicle','carbon','precolombina'].forEach(k=>{ const i=new Image(); i.src=fichaPreview(k); i.style.width='200px'; d.appendChild(i); }); document.body.appendChild(d); }""")
    page.wait_for_timeout(600); page.screenshot(path='/tmp/v18/prev.png'); page.evaluate("()=>document.getElementById('prev18').remove()")
    # vitrina 3D de cada una
    for k in ['doblon', 'diamante', 'chicle', 'carbon']:
        page.evaluate(f"()=>M13.ver('fi_{k}')"); page.wait_for_timeout(2500)
        page.screenshot(path=f'/tmp/v18/vit_{k}.png')
        R['vit_' + k] = page.evaluate("()=>document.querySelector('#m13-vista .m13-panel').innerText.replace(/\\s+/g,' ').slice(0,200)")
        page.evaluate("()=>M13.cerrar()"); page.wait_for_timeout(400)
    # en la mesa
    page.evaluate("()=>partidaIA({rivales:['Zurdo','Alex'], escenario:'terraza', yo:'Sergy', mazo:60})")
    page.wait_for_timeout(5000); page.evaluate("()=>closePoster()")
    for k in ['doblon', 'diamante', 'chicle', 'carbon']:
        page.evaluate(f"()=>{{ COL.premios.usar.ficha = '{k}'; aplicarFicha(); }}"); page.wait_for_timeout(1800)
        R['mat_' + k] = page.evaluate("()=>{ const m = ferCoinParts().mats; return [m[1].emissiveIntensity.toFixed(2), m[1].roughness, m[0].emissive.getHexString(), BRILLAN18.size, DESTELLO18.sprites.filter(s=>s.visible).length, COINS.count]; }")
        page.screenshot(path=f'/tmp/v18/mesa_{k}.png')
    page.evaluate("()=>{ COL.premios.usar.ficha = 'clasica'; aplicarFicha(); }"); page.wait_for_timeout(600)
    R['mat_clasica'] = page.evaluate("()=>{ const m = ferCoinParts().mats; return [m[1].emissiveIntensity, m[0].emissive.getHexString(), m[1].envMapIntensity, BRILLAN18.size]; }")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
