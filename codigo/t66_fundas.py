"""v28 · Premios por intercambiar: fundas de Lucky Luke, San Mikel Oyarzabal y España (con su versión de Personaje),
cuenta de intercambios, retos con ClubCamperas, aviso en la animación y reto de ganar en línea. Uso: python3 t28_fundas.py"""
import json, base64
from playwright.sync_api import sync_playwright
from harness import open_page
res = {}
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=4', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    P.wait_for_function("()=>['lucky','oyarzabal','espana'].every(k=>_ok28(k))", timeout=20000, polling=200)
    # las seis caras: normal y de Personaje
    url = P.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=3*272; c.height=2*380; const x=c.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,c.width,c.height);
        ['lucky','oyarzabal','espana'].forEach((k,i)=>['azul','rojo'].forEach((v,j)=>x.drawImage(fundaCanvas(k,256,358,v), 8+i*272, 11+j*380))); return c.toDataURL('image/png'); }""")
    open('/tmp/v28/fundas.png', 'wb').write(base64.b64decode(url.split(',')[1]))
    # cuenta: los que ya estaban apuntados cuentan; al principio, bloqueadas
    P.evaluate("()=>{ delete COL.stats.trueques; COL.trueques={pendientes:[],usados:[],historial:[]}; COL.retos={}; COL.puntos=0; COL.premios.comprados=COL.premios.comprados.filter(x=>!/^fu_(lucky|oyarzabal|espana)$/.test(x)); }")
    ini = P.evaluate("()=>({ n: cuentaTrueques28(), t: ['lucky','oyarzabal','espana'].map(k=>premioTiene('fu_'+k)), reto: retoEstado(RETOS.find(r=>r.id==='trueque1')), cond: premioCondTxt(PREMIO.fu_oyarzabal) })")
    P.evaluate("()=>M7.ir('premios')"); P.wait_for_timeout(600)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('*')].find(n=>/Funda de Lucky Luke/.test(n.textContent) && n.children.length<6); if (e) e.scrollIntoView({block:'center'}); }")
    P.wait_for_timeout(500); P.screenshot(path='/tmp/v28/premios_bloq.png')
    # 1 intercambio: Lucky Luke + aviso + reto de 100
    P.evaluate("()=>_hist17(COL, { con:'Laura', da:'x', recibe:'y', fee:0 })")
    P.wait_for_function("()=>[...document.querySelectorAll('.m7-toast')].some(t=>/Lucky Luke/.test(t.innerText))", timeout=10000, polling=100)
    uno = P.evaluate("()=>({ n: cuentaTrueques28(), t: ['lucky','oyarzabal','espana'].map(k=>premioTiene('fu_'+k)), toast: [...document.querySelectorAll('.m7-toast')].map(t=>t.innerText).join(' | '), reto: retoEstado(RETOS.find(r=>r.id==='trueque1')) })")
    cobro = P.evaluate("()=>{ const a=COL.puntos; cobrarReto('trueque1'); return COL.puntos-a; }")
    # del 2 al 5 (el 5.º, en directo: el aviso sale dentro de la animación y no como cartel)
    P.evaluate("()=>{ for (let i=0;i<3;i++) _hist17(COL, { con:'Laura', da:'x', recibe:'y', fee:0 }); }")
    P.evaluate("()=>{ document.querySelectorAll('.m7-toast').forEach(t=>t.remove()); M7.cerrar(); const cs=POOL.filter(t=>tipoCartaTpl(t)==='criatura'); _hist17(COL, { con:'Laura', da:cs[0].id, recibe:cs[1].id, fee:20, directo:true }); animaTrueque26(cs[0].id, cs[1].id, 'Laura', 20); }")
    P.wait_for_timeout(5200)
    P.screenshot(path='/tmp/v28/anim_logro.png')
    cinco = P.evaluate("()=>({ n: cuentaTrueques28(), oy: premioTiene('fu_oyarzabal'), logro: (document.querySelector('#tr26-anim .tra-logro')||{}).innerText||'', toast: [...document.querySelectorAll('.m7-toast')].some(t=>/Oyarzabal/.test(t.innerText)) })")
    P.evaluate("()=>{ document.getElementById('tr26-anim').remove(); for (let i=0;i<15;i++) _hist17(COL, { con:'Mario', da:'x', recibe:'y', fee:0 }); }")
    veinte = P.evaluate("()=>({ n: cuentaTrueques28(), es: premioTiene('fu_espana'), retos: ['trueque5','trueque20'].map(id=>retoEstado(RETOS.find(r=>r.id===id))), p: [cobrarReto('trueque5'), cobrarReto('trueque20')] })")
    res['cuenta_y_desbloqueo'] = {'ok': ini['n'] == 0 and ini['t'] == [False, False, False] and ini['reto'] == 'curso' and 'Haz 5 intercambios' in ini['cond']
        and uno['n'] == 1 and uno['t'] == [True, False, False] and 'Lucky Luke' in uno['toast'] and cobro == 100
        and cinco['n'] == 5 and cinco['oy'] and 'Oyarzabal' in cinco['logro'] and not cinco['toast']
        and veinte['n'] == 20 and veinte['es'] and veinte['p'] == [300, 1000], 'ini': ini, 'uno': uno, 'cobro': cobro, 'cinco': cinco, 'veinte': veinte}
    # los que ya tenías apuntados del intercambio con código también cuentan
    mig = P.evaluate("()=>{ delete COL.stats.trueques; COL.trueques.historial=[{},{},{}]; return cuentaTrueques28(); }")
    res['ya_apuntados'] = {'ok': mig == 3, 'n': mig}
    P.evaluate("()=>{ COL.stats.trueques=20; colGuardar(); M7.abrir(); M7.ir('premios'); }"); P.wait_for_timeout(600)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('*')].find(n=>/Funda de Lucky Luke/.test(n.textContent) && n.children.length<6); if (e) e.scrollIntoView({block:'center'}); }")
    P.wait_for_timeout(500); P.screenshot(path='/tmp/v28/premios_libres.png')
    P.evaluate("()=>M7.ir('retos')"); P.wait_for_timeout(400)
    retos_txt = P.evaluate("()=>M7.el().innerText")
    prox = P.evaluate("()=>RETOS.find(r=>r.id==='online1').prox===true")
    res['retos'] = {'ok': 'funda de Lucky Luke' in retos_txt and 'funda de España' in retos_txt and 'Gana tu primera partida en línea' in retos_txt and not prox, 'online1_prox': prox}
    # con la funda puesta, en la mesa
    P.evaluate("()=>{ COL.premios.usar.funda='espana'; colGuardar(); M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===3", timeout=60000, polling=300)
    P.wait_for_timeout(3500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }"); P.wait_for_timeout(800)
    P.screenshot(path='/tmp/v28/mesa_espana.png')
    res['en_la_mesa'] = {'ok': P.evaluate("()=>fundaActual()==='espana'")}
    # ganar en línea cuenta una vez
    gana = P.evaluate("""()=>{ G._red={ sala:'X', as:[{t:'anfitrion',uid:'a'},{t:'ia'},{t:'ia'}] }; G.players[0].ferlaner=12; G.players[1].ferlaner=0; G.players[2].ferlaner=0;
        G.players.forEach(p=>p.hand=p.hand.filter(c=>c.tipo_carta!=='corrupta')); const a=COL.stats.redGanadas||0; endGame(); endGame(); return (COL.stats.redGanadas||0)-a; }""")
    res['gana_en_linea'] = {'ok': gana == 1, 'sumadas': gana}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
