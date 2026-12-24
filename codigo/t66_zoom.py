"""v34 · Mantener pulsada una carta para verla en grande: colección, editar mazo, resumen del sobre (ahí basta tocarla) y
botón derecho. La pulsación larga no mete la carta en el mazo ni abre su ficha.  Uso: python3 t34_zoom.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v34', exist_ok=True)
res = {}
def espera(page, js, t=15000):
    try: page.wait_for_function(js, timeout=t, polling=100)
    except Exception:
        print('ESPERA FALLA:', js[:160]); raise
def mantener(P, sel, idx=0, ms=900):
    box = P.locator(sel).nth(idx).bounding_box(); x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    P.mouse.move(x, y); P.mouse.down(); P.wait_for_timeout(ms); P.mouse.up(); P.wait_for_timeout(250)
    return x, y
def tocar_fuera(P):
    P.mouse.click(30, 200); P.wait_for_timeout(350)
ABIERTO = "()=>{ const z=document.getElementById('zoom34'); return !!(z && z.classList.contains('ver')); }"
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); const ids=POOL.slice(0,12).map(t=>t.id); COL.cartas={}; ids.forEach(id=>COL.cartas[id]=2); COL.stats=COL.stats||{}; delete COL.stats.zoomAviso34; colGuardar(); }")
    # ── colección ──
    P.evaluate("()=>{ M7.abrir(); M7.ir('coleccion'); }"); P.wait_for_timeout(1500)
    aviso = P.evaluate("()=>[...document.querySelectorAll('.m7-toast')].some(t=>/Toca una carta para verla en grande|Mantén pulsada una carta/.test(t.innerText))")   # v46: «Toca una carta…»
    P.wait_for_timeout(3500)
    sel = '#menu7 .m7-grid .m7-cc:not(.no)'
    id0 = P.evaluate(f"()=>document.querySelectorAll('{sel}')[0].querySelector('img').dataset.mini")
    mantener(P, sel, 0)
    z = P.evaluate("""()=>({ ver: document.getElementById('zoom34').classList.contains('ver'), src: document.querySelector('#zoom34 img').src.slice(0,40), igual: null,
      pie: document.querySelector('#zoom34 .z34-pie').innerText, ficha: !!(document.getElementById('modal') && document.getElementById('modal').classList.contains('show') && /Intercambiar/.test(document.getElementById('modal').innerText)) })""")
    z['igual'] = P.evaluate(f"()=>document.querySelector('#zoom34 img').src===CARD_IMAGES['{id0}']")
    P.screenshot(path='/tmp/v34/coleccion_zoom.png')
    # deslizar a la siguiente y cerrar con un toque
    P.mouse.move(330, 400); P.mouse.down(); P.mouse.move(150, 410, steps=6); P.mouse.up(); P.wait_for_timeout(400)
    id1 = P.evaluate(f"()=>document.querySelectorAll('{sel}')[1].querySelector('img').dataset.mini")
    sig = P.evaluate(f"()=>document.querySelector('#zoom34 img').src===CARD_IMAGES['{id1}']")
    tocar_fuera(P)
    cerrado = not P.evaluate(ABIERTO)
    # v46: en la colección, un toque también la abre en grande (con el «Intercambiar» que tenía la ficha)
    P.locator(sel).nth(0).click(); P.wait_for_timeout(600)
    ficha = P.evaluate("()=>document.getElementById('zoom34').classList.contains('ver') && !!document.querySelector('#zoom34 .z46-int') && document.getElementById('overlay').style.display!=='flex'")
    P.evaluate("()=>{ cerrarZoom34(); closePoster(); }"); P.wait_for_timeout(300)
    res['coleccion'] = {'ok': aviso and z['ver'] and z['igual'] and not z['ficha'] and 'nº' in z['pie'] and sig and cerrado and ficha and not P.evaluate(ABIERTO),
                        'aviso': aviso, 'z': z, 'sig': sig, 'cerrado': cerrado, 'toque_en_grande': ficha}
    # botón derecho (ordenador)
    P.locator(sel).nth(2).click(button='right'); P.wait_for_timeout(400)
    der = P.evaluate(ABIERTO); P.keyboard.press('Escape'); P.wait_for_timeout(300)
    res['boton_derecho'] = {'ok': der and not P.evaluate(ABIERTO)}
    # ── editar mazo: la pulsación larga no mete la carta; el toque sí ──
    P.evaluate("()=>{ COL.mazos=[{id:'mz', nombre:'Prueba', cartas:{}}]; colGuardar(); M7.editarMazo('mz'); }"); P.wait_for_timeout(1500)
    mantener(P, sel, 0)
    abierto = P.evaluate(ABIERTO); n1 = P.evaluate("()=>Object.values(COL.mazos[0].cartas).reduce((a,b)=>a+b,0)")
    P.screenshot(path='/tmp/v34/mazo_zoom.png')
    tocar_fuera(P)
    P.locator(sel).nth(0).click(); P.wait_for_timeout(500)
    n2 = P.evaluate("()=>Object.values(COL.mazos[0].cartas).reduce((a,b)=>a+b,0)")
    res['mazo'] = {'ok': abierto and n1 == 0 and n2 == 1, 'abierto': abierto, 'tras_pulsar': n1, 'tras_tocar': n2}
    # pulsación con el dedo (eventos táctiles): tampoco mete la carta
    t = P.evaluate("""async()=>{ const c=document.querySelectorAll('#menu7 .m7-grid .m7-cc:not(.no)')[1], r=c.getBoundingClientRect(), o={bubbles:true, cancelable:true, pointerType:'touch', isPrimary:true, pointerId:7, clientX:r.x+r.width/2, clientY:r.y+r.height/2};
      const antes=Object.values(COL.mazos[0].cartas).reduce((a,b)=>a+b,0);
      c.dispatchEvent(new PointerEvent('pointerdown', o)); await new Promise(f=>setTimeout(f,650)); const abierto=document.getElementById('zoom34').classList.contains('ver');
      c.dispatchEvent(new PointerEvent('pointerup', o)); const alSoltar=document.getElementById('zoom34').classList.contains('ver'); c.click(); await new Promise(f=>setTimeout(f,200));
      const despues=Object.values(COL.mazos[0].cartas).reduce((a,b)=>a+b,0); cerrarZoom34(); return {abierto: abierto || alSoltar, aTiempo: abierto, antes, despues}; }""")   # con la máquina cargada el temporizador llega tarde: al soltar se abre igual
    res['tactil'] = {'ok': t['abierto'] and t['antes'] == t['despues'], **t}
    # moverse (desplazar la lista) cancela la pulsación
    P.wait_for_timeout(800)
    box = P.locator(sel).nth(0).bounding_box(); P.mouse.move(box['x'] + 40, box['y'] + 60); P.mouse.down(); P.mouse.move(box['x'] + 40, box['y'] + 140, steps=5); P.wait_for_timeout(600); P.mouse.up(); P.wait_for_timeout(300)
    res['desplazar'] = {'ok': not P.evaluate(ABIERTO), 'z': P.evaluate("()=>({ab: ZOOM34.abierto, timer: !!ZOOM34.timer})")}
    P.evaluate("()=>cerrarZoom34()")
    for k, r in res.items(): print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:300], flush=True)
    # ── el resumen del sobre: tocar una carta la abre en grande ──
    P.evaluate("()=>{ COL.puntos=500; colGuardar(); M7.cerrar(); const r=abrirSobre(); mostrarApertura(r); s7Saltar(); }"); P.wait_for_timeout(1500)
    tip = P.evaluate("()=>/Toca una carta para verla en grande/.test(document.getElementById('sobre7').innerText)")
    P.locator('#sobre7 .s7-mini').nth(2).click(); P.wait_for_timeout(500)
    s = P.evaluate("()=>({ ver: document.getElementById('zoom34').classList.contains('ver'), ok: document.querySelector('#zoom34 img').src===CARD_IMAGES[SOBRE7.res.cartas[2].t.id], n: ZOOM34.lista.length, i: ZOOM34.i })")
    P.screenshot(path='/tmp/v34/sobre_zoom.png')
    P.evaluate("()=>_ir34(1)"); s2 = P.evaluate("()=>document.querySelector('#zoom34 img').src===CARD_IMAGES[SOBRE7.res.cartas[3].t.id]")
    tocar_fuera(P)
    res['sobre'] = {'ok': tip and s['ver'] and s['ok'] and s['n'] == 5 and s['i'] == 2 and s2 and not P.evaluate(ABIERTO) and P.evaluate("()=>SOBRE7.on"), 'tip': tip, 's': s, 'siguiente': s2}
    P.evaluate("()=>s7Cerrar()")
    res['errores'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:400])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
