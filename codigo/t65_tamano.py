"""v55 (arreglo) · El rival en 3D no cambia de tamaño durante la partida.
El panel de lo que va pasando (ia18) crece y encoge con cada jugada; antes eso encogía al Zurdo, a Alex y a Guille.
Se juega un rato en móvil (contra el Zurdo y contra Guille) y se comprueba que el panel sí cambia y el tamaño no.
Uso: python3 t55_tamano.py"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = str(pathlib.Path(__file__).resolve().parent / 'club_de_campo_v65.html')
CASOS = [('uno_contra_uno', {'rivales': ['Zurdo'], 'yo': 'Sergy', 'mazo': 56, 'capitulo': 'c1', 'escenario': 'terraza'}, ['Z53']),
         ('contra_guille', {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'bar'}, ['Z55'])]   # (v58) con tres jugadores ya no hay rivales en 3D
res = {}
with sync_playwright() as p:
    for nombre, part, zs in CASOS:
        b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 780, True)
        P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        P.evaluate("(q)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(q); }", part)
        P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
        P.evaluate("()=>{ try{ closePoster(); }catch(e){} }")
        for z in zs: P.wait_for_function(f"{z}.estado().estado === 'listo' && {z}.visible", timeout=120000)
        P.wait_for_timeout(4000)   # que termine de asentarse el tamaño al aparecer
        P.evaluate("""(zs)=>{ window.MU = { panel: new Set(), esc: {}, obj: {} }; for (const z of zs) { MU.esc[z] = []; MU.obj[z] = new Set(); }
          setInterval(()=>{ const el = document.getElementById('ia18'); if (el) MU.panel.add((el.classList.contains('on') ? 1 : 0) + ':' + Math.round(el.getBoundingClientRect().height));
            for (const z of zs) { const e = window[z].estado(); MU.esc[z].push(e.esc); MU.obj[z].add(e.techo); } }, 150); }""", zs)
        for i in range(12):
            P.wait_for_timeout(5000)
            P.evaluate("()=>{ try{ closePoster(); }catch(e){} try { if (G.turn === G.humano) { const b = [...document.querySelectorAll('button')].find(x => /Robar|Pasar/.test(x.textContent) && !x.disabled && x.offsetParent); if (b) b.click(); } } catch (e) {} }")
        m = P.evaluate("()=>({ panel: [...MU.panel], esc: Object.fromEntries(Object.entries(MU.esc).map(([k, v]) => [k, [Math.min(...v), Math.max(...v)]])), techo: Object.fromEntries(Object.entries(MU.obj).map(([k, v]) => [k, [...v]])) })")
        errs = [l for l in logs if 'PAGEERROR' in l]
        res[nombre] = {'ok': len(m['panel']) >= 2 and all(hi - lo < 0.01 for lo, hi in m['esc'].values()) and all(len(v) == 1 for v in m['techo'].values()) and not errs, 'panel_cambia': m['panel'], 'escala_min_max': m['esc'], 'errores': errs[:3]}
        b.close()
for k, v in res.items(): print('OK ' if v['ok'] else 'MAL', k, json.dumps(v, ensure_ascii=False))
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS'); sys.exit(0 if all(v['ok'] for v in res.values()) else 1)
