"""v42 · Azulgrana y merengue con un balón de fútbol realista en lugar del escudo, sin rayos ni destellos; «tu imagen»
también en la de princesa (dentro del espejo), solo en el dispositivo. Uso: python3 t42_balon.py"""
import json, os, base64
from PIL import Image
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v42', exist_ok=True)
IMG = '/tmp/v42/prueba_verde.png'   # imagen de prueba: un rectángulo verde sobre fondo transparente
im = Image.new('RGBA', (300, 360), (0, 0, 0, 0)); im.paste((20, 200, 60, 255), (40, 40, 260, 320)); im.save(IMG)
res = {}
PX = """([k,v,fx,fy])=>{ const c=fundaCanvas(k,512,716,v); return Array.from(c.getContext('2d').getImageData(Math.round(512*fx),Math.round(716*fy),1,1).data.slice(0,3)); }"""
# en un círculo alrededor del centro del balón: cuánto hay de blanco, de negro y de color
ZONA = """([k,v,fy,fr])=>{ const W=256,H=358,c=fundaCanvas(k,W,H,v), d=c.getContext('2d').getImageData(0,0,W,H).data, cx=W/2, cy=H*fy, R=W*fr; let n=0,bl=0,ne=0,co=0;
  for (let y=Math.floor(cy-R);y<cy+R;y++) for (let x=Math.floor(cx-R);x<cx+R;x++) { if (Math.hypot(x-cx,y-cy)>R) continue; const i=(y*W+x)*4, r=d[i],g=d[i+1],b=d[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); n++;
    if (mx-mn>60) co++; else if (mx>175) bl++; else if (mx<70) ne++; }
  return { blanco: +(bl/n).toFixed(3), negro: +(ne/n).toFixed(3), color: +(co/n).toFixed(3) }; }"""
verde = lambda c: c[1] > 150 and c[0] < 90 and c[2] < 120
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=4', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); ['barca','madrid','princesa'].forEach(k=>{ try { localStorage.removeItem('cdc41_centro_'+k); } catch(e){} }); IMG41.refresca(); }")
    url = P.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=2*520; c.height=2*728; const x=c.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,c.width,c.height);
        ['barca','madrid'].forEach((k,i)=>['azul','rojo'].forEach((v,j)=>x.drawImage(fundaCanvas(k,512,716,v), 4+j*520, 6+i*728))); return c.toDataURL('image/png'); }""")
    open('/tmp/v42/fundas_balon.png', 'wb').write(base64.b64decode(url.split(',')[1]))
    # el balón: en el centro hay blanco y negro (pentágonos), y casi nada de color (ni escudo)
    bal = {f'{k}_{v}': P.evaluate(ZONA, [k, v, fy, fr]) for k, fy, fr in [('barca', 0.43, 0.15), ('madrid', 0.44, 0.12)] for v in ['azul', 'rojo']}
    res['balon'] = {'ok': all(z['blanco'] > 0.3 and 0.08 < z['negro'] < 0.55 and z['color'] < 0.03 for z in bal.values()), 'zonas': bal}
    # ya no se pintan los rayos de luz ni los destellos alrededor
    cuenta = P.evaluate("""()=>{ let r=0; const o1=window._rayos41; _rayos41=function(){ r++; return o1.apply(this,arguments); };
        for (const k of ['barca','madrid']) for (const v of ['azul','rojo']) fundaCanvas(k,128,179,v); _rayos41=o1;
        const src=FUNDAS15.barca.dibuja15.toString()+FUNDAS15.madrid.dibuja15.toString(); return { rayos: r, destellos: (src.match(/_brilla15|_rayos41/g)||[]).length }; }""")
    res['sin_brillos'] = {'ok': cuenta['rayos'] == 0 and cuenta['destellos'] == 0, 'c': cuenta}
    # los fondos: azulgrana a rayas y la de Personaje roja; merengue blanca y la de Personaje morada
    fb = {'azul': [P.evaluate(PX, ['barca', 'azul', fx, 0.9]) for fx in [0.12, 0.2, 0.28, 0.36]], 'rojo': P.evaluate(PX, ['barca', 'rojo', 0.2, 0.8]),
          'm_azul': P.evaluate(PX, ['madrid', 'azul', 0.2, 0.8]), 'm_rojo': P.evaluate(PX, ['madrid', 'rojo', 0.2, 0.8])}
    res['fondos'] = {'ok': any(c[2] > c[0] + 30 for c in fb['azul']) and any(c[0] > c[2] + 30 for c in fb['azul'])
        and fb['rojo'][0] > 1.8 * fb['rojo'][1] and min(fb['m_azul']) > 200 and fb['m_rojo'][2] > fb['m_rojo'][1] + 30 and fb['m_rojo'][0] > fb['m_rojo'][1], 'f': fb}
    desc = P.evaluate("()=>Object.fromEntries(['barca','madrid','princesa'].map(k=>[k,{ f: FUNDAS[k].desc, p: PREMIO['fu_'+k].desc }]))")
    res['descripciones'] = {'ok': all(desc[k]['f'] == desc[k]['p'] for k in desc) and 'balón' in desc['barca']['f'] and 'balón' in desc['madrid']['f'] and 'escudo' not in desc['barca']['f'] + desc['madrid']['f'] and 'espejo' in desc['princesa']['f'], 'd': desc}
    # la de princesa: el botón sale si es tuya, la imagen va dentro del espejo y el marco se queda
    P.evaluate("()=>{ COL.premios.comprados.push('fu_princesa'); COL.premios.usar.funda='princesa'; colGuardar(); M7.abrir(); M7.tabP='funda'; M7.ir('premios'); }"); P.wait_for_timeout(900)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('.m9-item')].find(n=>/princesa rosa/.test(n.textContent)); if (e) e.scrollIntoView({block:'center'}); }"); P.wait_for_timeout(400)
    marco0 = P.evaluate(PX, ['princesa', 'azul', 0.5, 0.45 - 0.335 - 0.004])
    with P.expect_file_chooser() as fc:
        P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('.m9-item')].find(n=>/princesa rosa/.test(n.textContent)); e.querySelector('.m41-img i').click(); }")
    fc.value.set_files(IMG)
    P.wait_for_function("()=>IMG41.tiene('princesa')", timeout=15000, polling=150); P.wait_for_timeout(900)
    P.screenshot(path='/tmp/v42/premios_princesa.png')
    pr = {v: [P.evaluate(PX, ['princesa', v, fx, fy]) for fx, fy in [(0.5, 0.45), (0.3, 0.3), (0.7, 0.6)]] for v in ['azul', 'rojo']}
    marco1 = P.evaluate(PX, ['princesa', 'azul', 0.5, 0.45 - 0.335 - 0.004])
    fuera = P.evaluate(PX, ['princesa', 'azul', 0.5, 0.9])
    res['princesa_imagen'] = {'ok': all(verde(c) for v in pr for c in pr[v]) and not verde(marco1) and not verde(fuera) and P.evaluate("()=>M7.el().innerText.includes('Cambiar imagen')"),
                              'dentro': pr, 'marco': [marco0, marco1], 'fuera': fuera}
    # en la azulgrana, tu imagen sigue sustituyendo al balón
    P.evaluate("()=>{ localStorage.setItem('cdc41_centro_barca', localStorage.getItem('cdc41_centro_princesa')); IMG41.refresca(); fundaCanvas('barca',32,45,'azul'); }"); P.wait_for_timeout(600)
    cb = P.evaluate(PX, ['barca', 'azul', 0.5, 0.44])
    res['azulgrana_imagen'] = {'ok': verde(cb), 'c': cb}
    # nada de esto va a la colección (la cuenta / la nube)
    res['solo_dispositivo'] = {'ok': not P.evaluate("()=>JSON.stringify(COL).includes('data:image') || JSON.stringify(COL).includes('cdc41')")}
    # en la mesa, con la de princesa y tu imagen
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===3", timeout=60000, polling=300)
    try: P.wait_for_function("()=>G.turn===G.humano && !IA8.ocupado && !document.querySelector('#modal.show, #poster.show')", timeout=120000, polling=300)
    except Exception: pass
    P.evaluate("()=>{ IA8.ocupado=true; closePoster(); }"); P.wait_for_timeout(1500)
    P.screenshot(path='/tmp/v42/mesa_princesa_imagen.png')
    res['en_la_mesa'] = {'ok': P.evaluate("()=>fundaActual()==='princesa' && !!backTex(false).image")}
    # quitarlas: vuelven el espejo de cuento y el balón
    P.evaluate("()=>{ IMG41.quitar('princesa'); IMG41.quitar('barca'); }"); P.wait_for_timeout(500)
    c0 = P.evaluate(PX, ['princesa', 'azul', 0.5, 0.45]); cb0 = P.evaluate(ZONA, ['barca', 'azul', 0.43, 0.15])
    res['quitar'] = {'ok': not verde(c0) and cb0['blanco'] > 0.3 and cb0['negro'] > 0.08, 'princesa': c0, 'balon': cb0}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
