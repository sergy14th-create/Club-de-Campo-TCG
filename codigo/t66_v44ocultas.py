"""v44 · En el evento de diciembre, las cartas de la 2.ª temporada que aún no tienes salen ocultas (a oscuras, solo la forma
de la carta, sin foto ni nombre) y, en cuanto las consigues, tal cual son. Uso: python3 t44_ocultas.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v44', exist_ok=True)
res = {}
LEE = """()=>[...document.querySelectorAll('.e43-c')].map(b=>({ id: (b.getAttribute('onclick')||'').match(/'([^']+)'/)[1], oculta: b.classList.contains('oculta'), mia: b.classList.contains('mia'),
  img: !!b.querySelector('img'), forma: !!b.querySelector('.e44-oculta .e44-arte'), nombre: (b.querySelector('b')||{}).textContent, small: (b.querySelector('small')||{}).innerText,
  datos: b.innerHTML.includes('data:image'), alto: Math.round(b.getBoundingClientRect().height) }))"""
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=40&seed=5', 420, 860, mobile=True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); T2_TPL.forEach(t=>{ delete COL.cartas[t.id]; }); colGuardar(); M7.abrir(); M7.ir('evento'); }")
    P.wait_for_timeout(800)
    P.evaluate("()=>{ const s=document.querySelector('.e43-cartas'); if (s) s.scrollIntoView({block:'center'}); }"); P.wait_for_timeout(400)
    P.screenshot(path='/tmp/v44/ocultas.png')
    a = P.evaluate(LEE)
    nombres = P.evaluate("()=>T2_TPL.map(t=>t.name)")
    html = P.evaluate("()=>document.querySelector('.e43-cartas').innerHTML")
    res['todas_ocultas'] = {'ok': len(a) == 5 and all(x['oculta'] and not x['img'] and x['forma'] and x['nombre'] == 'Carta oculta' and not x['datos'] for x in a)
                            and not any(n in html for n in nombres) and all('%' in x['small'] for x in a), 'cartas': a}
    # la ficha de una oculta tampoco la enseña
    P.evaluate(f"()=>M7.carta('{a[0]['id']}')"); P.wait_for_timeout(300)
    fi = P.evaluate("()=>({ h: (document.querySelector('#modal h2')||{}).textContent, cara: !!document.querySelector('#modal [data-face]'), nota: (document.querySelector('#modal .pnote')||{}).textContent })")
    P.evaluate("()=>closePoster()")
    res['ficha_oculta'] = {'ok': fi['h'] == '¿?' and not fi['cara'] and 'sobre morado' in fi['nota'], **fi}
    # consigues dos: esas salen tal cual; las otras siguen ocultas
    P.evaluate("()=>{ COL.cartas.t2_super_eli=1; COL.cartas.t2_joven_aro=1; colGuardar(); M7.pinta(); }"); P.wait_for_timeout(600)
    P.evaluate("()=>{ const s=document.querySelector('.e43-cartas'); if (s) s.scrollIntoView({block:'center'}); }"); P.wait_for_timeout(400)
    P.screenshot(path='/tmp/v44/dos_desbloqueadas.png')
    d = {x['id']: x for x in P.evaluate(LEE)}
    res['desbloqueadas'] = {'ok': all(d[k]['mia'] and d[k]['img'] and not d[k]['oculta'] and d[k]['nombre'] == n for k, n in [('t2_super_eli', 'Super Eli'), ('t2_joven_aro', 'La joven del aro')])
                            and all(d[k]['oculta'] and not d[k]['img'] for k in ['t2_cho', 't2_klaroh', 't2_jose_malo']), 'cartas': list(d.values())}
    # abriendo un sobre morado, la que sale se descubre
    P.evaluate("()=>{ COL.t2=Object.assign(COL.t2||{}, { sobres: 1 }); T2_43.abrir(); s7Saltar(); s7Cerrar(); M7.ir('evento'); }"); P.wait_for_timeout(700)
    tocada = P.evaluate("()=>T2_TPL.filter(t=>COL.cartas[t.id]>0).map(t=>t.id)")
    d2 = {x['id']: x for x in P.evaluate(LEE)}
    res['tras_el_sobre'] = {'ok': all((k in tocada) == (not d2[k]['oculta']) and (k in tocada) == d2[k]['img'] for k in d2), 'tengo': tocada}
    # todas: ninguna oculta
    P.evaluate("()=>{ T2_TPL.forEach(t=>{ COL.cartas[t.id]=1; }); colGuardar(); M7.pinta(); }"); P.wait_for_timeout(500)
    t = P.evaluate(LEE)
    res['todas_tuyas'] = {'ok': all(x['mia'] and x['img'] and not x['oculta'] for x in t)}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
