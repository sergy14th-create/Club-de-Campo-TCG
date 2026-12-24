"""v41 · Funda azulgrana con rayos de luz blanca y la de Personaje toda roja; «tu imagen en el centro» de la azulgrana y la
merengue, guardada solo en el dispositivo. Uso: python3 t41_fundas_luz.py"""
import json, os
from PIL import Image
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v41', exist_ok=True)
IMG = '/tmp/v41/prueba_verde.png'   # una imagen de prueba: un rectángulo verde sobre fondo transparente
Image.new('RGBA', (300, 360), (0, 0, 0, 0)).save(IMG)
im = Image.open(IMG); im.paste((20, 200, 60, 255), (40, 40, 260, 320)); im.save(IMG)
res = {}
PX = """([k,v,fx,fy])=>{ const c=fundaCanvas(k,512,716,v); return Array.from(c.getContext('2d').getImageData(Math.round(512*fx),Math.round(716*fy),1,1).data.slice(0,3)); }"""
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=4', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); try { localStorage.removeItem('cdc41_centro_barca'); localStorage.removeItem('cdc41_centro_madrid'); } catch(e){} IMG41.refresca(); }")
    # la de Personaje, toda roja; la normal, a rayas
    rojo = [P.evaluate(PX, ['barca', 'rojo', fx, fy]) for fx, fy in [(0.16, 0.9), (0.84, 0.9), (0.5, 0.96)]]
    azul = [P.evaluate(PX, ['barca', 'azul', fx, 0.9]) for fx in [0.12, 0.2, 0.28, 0.36, 0.64, 0.72, 0.8, 0.88]]
    res['personaje_roja'] = {'ok': all(c[0] > 90 and c[0] > 1.8 * c[1] and c[0] > 1.5 * c[2] for c in rojo) and any(c[2] > c[0] for c in azul), 'rojo': rojo, 'azul': azul}
    # los rayos: con ellos, el anillo alrededor del escudo es bastante más claro
    luz = P.evaluate("""()=>{ const media=()=>{ const c=fundaCanvas('barca',256,358,'azul'), d=c.getContext('2d').getImageData(0,0,256,358).data; let s=0,n=0;
          for (let y=0;y<358;y+=2) for (let x=0;x<256;x+=2) { const r=Math.hypot(x-128,y-157.5); if (r>80&&r<120) { const i=(y*256+x)*4; s+=(d[i]+d[i+1]+d[i+2])/3; n++; } } return s/n; };
        const con=media(), o=window._rayos41; _rayos41=function(){}; const sin=media(); _rayos41=o; return { con, sin }; }""")
    res['sin_rayos'] = {'ok': abs(luz['con'] - luz['sin']) < 1, 'luz': luz}   # (v42: se quitan los rayos de luz)
    # sin imagen propia: el escudo del Club en el centro
    c0 = {k: P.evaluate(PX, [k, 'azul', 0.5, 0.43]) for k in ['barca', 'madrid']}
    res['sin_imagen'] = {'ok': not P.evaluate("()=>IMG41.tiene('barca')||IMG41.tiene('madrid')") and not any(c[1] > 150 and c[0] < 90 and c[2] < 110 for c in c0.values()), 'c': c0}
    # en Premios: el botón solo sale si la funda es tuya
    P.evaluate("()=>{ COL.premios.comprados=COL.premios.comprados.filter(x=>!/^fu_(madrid|barca)$/.test(x)); colGuardar(); M7.abrir(); M7.tabP='funda'; M7.ir('premios'); }"); P.wait_for_timeout(900)
    nobot = P.evaluate("()=>M7.el().querySelectorAll('.m41-img').length")
    P.evaluate("()=>{ COL.premios.comprados.push('fu_barca','fu_madrid'); COL.premios.usar.funda='barca'; colGuardar(); M7.pinta(); }"); P.wait_for_timeout(900)
    bots = P.evaluate("()=>[...M7.el().querySelectorAll('.m41-img')].map(e=>e.innerText)")
    res['boton_en_premios'] = {'ok': nobot == 0 and len(bots) == 2 and all('Tu imagen' in t for t in bots), 'antes': nobot, 'botones': bots}
    # elegir la imagen con el selector de archivos (la de la azulgrana)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('.m9-item')].find(n=>/Funda azulgrana/.test(n.textContent)); if (e) e.scrollIntoView({block:'center'}); }"); P.wait_for_timeout(400)
    with P.expect_file_chooser() as fc:
        P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('.m9-item')].find(n=>/Funda azulgrana/.test(n.textContent)); e.querySelector('.m41-img i').click(); }")
    fc.value.set_files(IMG)
    P.wait_for_function("()=>IMG41.tiene('barca')", timeout=15000, polling=150); P.wait_for_timeout(900)
    P.screenshot(path='/tmp/v41/premios_imagen.png')
    c1 = P.evaluate(PX, ['barca', 'azul', 0.5, 0.44]); c1r = P.evaluate(PX, ['barca', 'rojo', 0.5, 0.44])
    estado = P.evaluate("""()=>({ menu: M7.el().innerText.includes('Cambiar imagen') && M7.el().innerText.includes('Quitar'), escena: (()=>{ const t=backTex(false); return !!(t && t.image); })(),
        nube: JSON.stringify(COL).includes('data:image') || JSON.stringify(COL).includes('cdc41'), clave: (localStorage.getItem('cdc41_centro_barca')||'').slice(0,22) })""")
    verde = lambda c: c[1] > 150 and c[0] < 90 and c[2] < 120
    res['imagen_propia'] = {'ok': verde(c1) and verde(c1r) and estado['menu'] and estado['escena'] and not estado['nube'] and estado['clave'].startswith('data:image/'), 'c': [c1, c1r], 'e': estado}
    # la merengue va aparte: sigue con su escudo hasta que le pongas otra
    c2 = P.evaluate(PX, ['madrid', 'azul', 0.5, 0.43])
    P.evaluate("()=>{ localStorage.setItem('cdc41_centro_madrid', localStorage.getItem('cdc41_centro_barca')); IMG41.refresca(); }"); P.wait_for_timeout(600)
    P.evaluate("()=>fundaCanvas('madrid',64,90,'azul')"); P.wait_for_timeout(400)
    c3 = P.evaluate(PX, ['madrid', 'azul', 0.5, 0.45])
    res['merengue'] = {'ok': not verde(c2) and verde(c3), 'antes': c2, 'despues': c3}
    # en la mesa y en el abanico de robar a ciegas, con la imagen puesta
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===3", timeout=60000, polling=300)
    try: P.wait_for_function("()=>G.turn===G.humano && !IA8.ocupado && !document.querySelector('#modal.show, #poster.show')", timeout=120000, polling=300)
    except Exception: pass
    P.evaluate("()=>{ IA8.ocupado=true; closePoster(); }"); P.wait_for_timeout(1500)
    P.screenshot(path='/tmp/v41/mesa_imagen.png')
    online = P.evaluate("()=>{ try { return JSON.stringify(snapshotGame()).includes((localStorage.getItem('cdc41_centro_barca')||'xx').slice(30,90)); } catch(e) { return 'ERR '+e; } }")
    P.evaluate("()=>{ const h=G.humano>=0?G.humano:0; robarAlAzar((h+1)%3, h, 1); }")
    try: P.wait_for_function("()=>document.querySelector('#modal .ui-cards.d39')", timeout=20000, polling=150); P.wait_for_timeout(600)
    except Exception: pass
    P.screenshot(path='/tmp/v41/abanico_imagen.png')
    fan = P.evaluate("()=>{ const c=document.querySelector('#modal .ui-cards.d39 .ui-card .ui-back'); return c ? c.style.backgroundImage.slice(0,30) : ''; }")
    res['en_partida'] = {'ok': online is False and 'url(' in fan, 'en_la_partida_en_linea': online, 'abanico': fan}
    # quitarla: vuelve el escudo del Club
    P.evaluate("()=>{ IMG41.quitar('barca'); IMG41.quitar('madrid'); }"); P.wait_for_timeout(500)
    c4 = P.evaluate(PX, ['barca', 'azul', 0.5, 0.44])
    res['quitar'] = {'ok': not verde(c4) and not P.evaluate("()=>IMG41.tiene('barca')"), 'c': c4}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
