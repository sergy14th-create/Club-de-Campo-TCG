"""v40 · Fundas más deseables con diseño propio: la de princesa con un espejo de cuento (castillo de piedra con almenas,
luna y tres princesas inventadas del Club), y escudos propios en la merengue y la azulgrana. Uso: python3 t40_fundas_nuevas.py"""
import json, base64, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v40', exist_ok=True)
res = {}
K = ['princesa', 'madrid', 'barca']
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=4', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    # las seis caras, normal y de Personaje
    url = P.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=3*520; c.height=2*728; const x=c.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,c.width,c.height);
        ['princesa','madrid','barca'].forEach((k,i)=>['azul','rojo'].forEach((v,j)=>x.drawImage(fundaCanvas(k,512,716,v), 4+i*520, 6+j*728))); return c.toDataURL('image/png'); }""")
    open('/tmp/v40/fundas.png', 'wb').write(base64.b64decode(url.split(',')[1]))
    # cada funda: se pinta sin errores, la normal y la de Personaje son distintas, y el dibujo nuevo no es el de la v15
    pinta = P.evaluate("""()=>{ const px=(cv,fx,fy)=>Array.from(cv.getContext('2d').getImageData(Math.round(cv.width*fx),Math.round(cv.height*fy),1,1).data.slice(0,3));
        const r={}; for (const k of ['princesa','madrid','barca']) { const a=fundaCanvas(k,256,358,'azul'), b=fundaCanvas(k,256,358,'rojo');
          const da=a.getContext('2d').getImageData(0,0,256,358).data, db=b.getContext('2d').getImageData(0,0,256,358).data; let dif=0; for (let i=0;i<da.length;i+=4) if (Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])>30) dif++;
          r[k]={ w:a.width, h:a.height, dif: dif/(256*358), centro: px(a,0.5,0.45) }; }
        return r; }""")
    # en la princesa: cielo de noche arriba dentro del espejo y la luna clara
    cielo = P.evaluate("""()=>{ const c=fundaCanvas('princesa',512,716,'azul'), x=c.getContext('2d'); const q=(fx,fy)=>Array.from(x.getImageData(Math.round(512*fx),Math.round(716*fy),1,1).data.slice(0,3));
        return { cielo: q(0.3,0.2), luna: q(0.6,0.23), escudoBarca: Array.from(fundaCanvas('barca',512,716,'azul').getContext('2d').getImageData(200,283,1,1).data.slice(0,3)),
                 jefeMadrid: Array.from(fundaCanvas('madrid',512,716,'azul').getContext('2d').getImageData(200,262,1,1).data.slice(0,3)) }; }""")
    res['dibujos'] = {'ok': all(pinta[k]['w'] == 256 and pinta[k]['h'] == 358 and pinta[k]['dif'] > 0.2 for k in K)
        and cielo['cielo'][2] > cielo['cielo'][0] and cielo['cielo'][2] > 150 and min(cielo['luna']) > 200
        , 'pinta': pinta, 'muestras': cielo}   # (v42: los escudos de la azulgrana y la merengue dejan paso al balón: lo prueba t42_balon.py)
    # las descripciones nuevas, en la funda y en el premio
    desc = P.evaluate("()=>Object.fromEntries(['princesa','madrid','barca'].map(k=>[k,{ f: FUNDAS[k].desc, p: PREMIO['fu_'+k].desc, l: PREMIOS.find(x=>x.id==='fu_'+k).desc }]))")
    res['descripciones'] = {'ok': all(desc[k]['f'] == desc[k]['p'] == desc[k]['l'] for k in K) and 'princesas' in desc['princesa']['f'] and 'balón' in desc['madrid']['f'] and 'balón' in desc['barca']['f'], 'd': desc}   # (v42: balón en lugar del escudo)
    # precio y requisitos como antes
    pre = P.evaluate("()=>['princesa','madrid','barca'].map(k=>[PREMIO['fu_'+k].precio, premioCondTxt(PREMIO['fu_'+k])])")
    res['precio_y_requisito'] = {'ok': [x[0] for x in pre] == [250, 350, 350] and all(x[1] for x in pre), 'p': pre}
    # en la tienda de premios
    P.evaluate("()=>{ COL.premios.comprados=COL.premios.comprados.filter(x=>!/^fu_(princesa|madrid|barca)$/.test(x)); colGuardar(); M7.abrir(); M7.tabP='funda'; M7.ir('premios'); }"); P.wait_for_timeout(1200)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('*')].find(n=>/Funda de princesa rosa/.test(n.textContent) && n.children.length<6); if (e) e.scrollIntoView({block:'center'}); }")
    P.wait_for_timeout(600); P.screenshot(path='/tmp/v40/premios.png')
    tienda = P.evaluate("()=>M7.el().innerText")
    res['tienda'] = {'ok': 'tres princesas mirando el castillo' in tienda, 'trozo': tienda[tienda.find('princesa rosa') - 20: tienda.find('princesa rosa') + 140] if 'princesa rosa' in tienda else tienda[:120]}
    # con la funda de princesa puesta, en la mesa y en el abanico de robar a ciegas
    P.evaluate("()=>{ COL.premios.comprados.push('fu_princesa'); COL.premios.usar.funda='princesa'; colGuardar(); M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===3", timeout=60000, polling=300)
    P.wait_for_timeout(3500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }"); P.wait_for_timeout(800)
    P.screenshot(path='/tmp/v40/mesa_princesa.png')
    mesa = P.evaluate("()=>({ f: fundaActual(), dorso: (()=>{ try { const t=backTex(false); return !!(t && t.image && t.image.width); } catch(e) { return String(e); } })() })")
    res['en_la_mesa'] = {'ok': mesa['f'] == 'princesa' and mesa['dorso'] is True, 'm': mesa}
    P.evaluate("()=>{ IA8.ocupado=false; }")   # que la IA acabe lo suyo y vuelva el turno a Sergy, para que nada tape el abanico
    try: P.wait_for_function("()=>G.turn===G.humano && !IA8.ocupado && !document.querySelector('#modal.show, #poster.show')", timeout=120000, polling=300)
    except Exception: pass
    P.evaluate("()=>{ IA8.ocupado=true; closePoster(); window._r=null; const h=G.humano>=0?G.humano:0; robarAlAzar((h+1)%3, h, 1).then(g=>window._r=g); }")
    try:
        P.wait_for_function("()=>document.querySelector('#modal .ui-cards.d39')", timeout=20000, polling=150); P.wait_for_timeout(500)
        P.screenshot(path='/tmp/v40/abanico_princesa.png')
        fan = P.evaluate("()=>{ const c=document.querySelector('#modal .ui-cards.d39 .ui-card .ui-back'); return c ? c.style.backgroundImage.slice(0,30) : ''; }")
    except Exception as ex:
        fan = 'sin abanico: ' + str(ex)[:80]
    res['abanico'] = {'ok': 'url(' in fan, 'bg': fan}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
