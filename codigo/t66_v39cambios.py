"""v39 · La patata caliente equipada a una criatura (equipar, pasarla en tu Preparación sin devolverla, no se quita,
explota con su criatura, se va al cementerio si su criatura muere, la IA se la quita de encima), robar a ciegas de la
mano de un rival (abanico boca abajo con el dorso, eliges, se da la vuelta y va a tu mano; con una carta de verdad, con
la IA que roba al azar y con un trato), Neo Nàjerayx que acumula para siempre, el tutorial, y en línea el invitado que
roba a ciegas en su móvil.  Uso: python3 t39_cambios.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
os.makedirs('/tmp/v39', exist_ok=True)
V = 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5'
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:170], flush=True); raise
def pulsa(page, rx):
    ok = page.evaluate(f"()=>{{ const b=[...document.querySelectorAll('#modal button')].find(b=>/{rx}/.test(b.textContent)); if (b) b.click(); return !!b; }}")
    page.wait_for_timeout(350); return ok
def modal(page, rx, t=15000):
    espera(page, f"()=>_uiResolve && /{rx}/.test(document.getElementById('modal').innerText)", t)
    return page.evaluate("()=>document.getElementById('modal').innerText")
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:440], flush=True)
# el abanico boca abajo: cuántas, con dorso de verdad y en abanico
ABANICO = """()=>{ const box=document.querySelector('#modal .ui-cards.d39'); if (!box) return null; const bs=[...box.querySelectorAll('.ui-card')];
  return { n: bs.length, dorso: bs.every(b=>/url\\(/.test(b.querySelector('.ui-back').style.backgroundImage)), giro: bs.map(b=>getComputedStyle(b).transform!=='none'),
           caras: box.querySelectorAll('.ui-face').length, texto: box.innerText.trim(), titulo: document.getElementById('modal').innerText.split('\\n').slice(0,3).join(' | ') }; }"""
CARTA = "(id)=>Object.assign(cartaDeTpl(TPL_POR_ID[id]), {uid:id+'_'+Math.random().toString(36).slice(2,7)})"
NOMBRE = "(n)=>G.players.findIndex((_,i)=>i!==G.humano && shortName(i)===n)"

with sync_playwright() as p:
    b, P, logs = open_page(p, V, 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G.players && G.players.length===3", 60000)
    P.wait_for_timeout(2500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }")
    ids = P.evaluate(f"()=>{{ const nom={NOMBRE}; return {{ h: G.humano, lele: nom('Lele'), mario: nom('Mario') }}; }}")
    H, LE, MA = ids['h'], ids['lele'], ids['mario']
    PREP = f"""()=>{{ const t={CARTA}; G.players.forEach((q,i)=>{{ if (!q.puesto) q.puesto=t('pide_piti'); q.objetos=[]; q.hand=q.hand.filter(c=>c.especial!=='patata_caliente'); }});
      G.patata=null; G.turn=G.humano; G.robado=false; G.prepCerrada=false; G.objEquipThisTurn=false; G.discardMode=false; G.attackMode=false; G.combate=null; G._flujo=false; selUID=null; render(); }}"""
    P.evaluate(PREP)
    if not P.evaluate("()=>G.players.every(q=>q.puesto)"):
        P.evaluate("()=>{ const t=POOL.find(x=>tipoCartaTpl(x)==='criatura'); G.players.forEach(q=>{ if (!q.puesto) q.puesto=cartaDeTpl(t); }); }")

    # ── 1) La patata: se equipa a la criatura de un rival ──
    pat = P.evaluate(f"()=>{{ const c=({CARTA})('obj_patata'); G.players[G.humano].hand.push(c); render(); setTimeout(()=>equiparObjeto(c.uid),0); return c.uid; }}")
    t1 = modal(P, 'equipas la patata'); pulsa(P, 'Lele'); P.wait_for_timeout(500)
    eq = P.evaluate(f"""()=>({{ en: (G.players[{LE}].objetos||[]).some(o=>o.uid==='{pat}'), mano: G.players[G.humano].hand.some(c=>c.uid==='{pat}'), pat: G.patata && {{ uid: G.patata.uid, pid: G.patata.pid, de: G.patata.de }},
      gastado: G.objEquipThisTurn, log: G.logs[0].msg, estado: estadosDe({LE}).map(x=>x[1]).join(' | ') }})""")
    res['patata_equipar'] = {'ok': eq['en'] and not eq['mano'] and eq['pat'] == {'uid': pat, 'pid': LE, 'de': H} and eq['gastado'] and 'equipa la patata' in eq['log'] and 'Patata caliente' in eq['estado'] and 'pegada' in t1,
                             **{k: v for k, v in eq.items() if k != 'estado'}}; muestra('patata_equipar')

    # ── 2) Quien la lleva se la pasa en su Preparación (no a quien se la pasó), gastando su objeto del turno ──
    P.evaluate(f"""()=>{{ const L=G.players[{LE}].objetos, i=L.findIndex(o=>o.uid==='{pat}'), o=L.splice(i,1)[0]; o.equipadoEn=G.humano; o.equipadoPor={LE}; G.players[G.humano].objetos.push(o);
      G.patata={{ uid:'{pat}', pid:G.humano, de:{LE} }}; G.turn=G.humano; G.prepCerrada=false; G.objEquipThisTurn=false; render(); }}""")
    P.wait_for_timeout(500)
    bot = P.evaluate("()=>{ const b=[...document.querySelectorAll('#ab button')].find(x=>/Pasar la patata/.test(x.textContent)); return b ? { dis: b.disabled } : null; }")
    P.evaluate("()=>{ setTimeout(()=>pasarPatata(),0); }")
    t2 = modal(P, 'le pasas la patata')
    ops = P.evaluate("()=>[...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim()).filter(t=>!/Cancelar/.test(t))")
    P.screenshot(path='/tmp/v39/patata_pasar.png'); pulsa(P, 'Mario'); P.wait_for_timeout(500)
    pa = P.evaluate(f"""()=>({{ en: (G.players[{MA}].objetos||[]).some(o=>o.uid==='{pat}'), yo: (G.players[G.humano].objetos||[]).some(o=>o.uid==='{pat}'), pid: G.patata.pid, de: G.patata.de, gastado: G.objEquipThisTurn,
      boton: !!document.querySelector('#ab button') && [...document.querySelectorAll('#ab button')].some(x=>/Pasar la patata/.test(x.textContent)) }})""")
    # fuera de la Preparación no se puede, y no se quita como un objeto
    P.evaluate(f"""()=>{{ const L=G.players[{MA}].objetos, i=L.findIndex(o=>o.uid==='{pat}'), o=L.splice(i,1)[0]; o.equipadoEn=G.humano; G.players[G.humano].objetos.push(o);
      G.patata={{ uid:'{pat}', pid:G.humano, de:{MA} }}; G.prepCerrada=true; G.objEquipThisTurn=false; render(); }}""")
    P.wait_for_timeout(500)
    bot2 = P.evaluate("()=>{ const b=[...document.querySelectorAll('#ab button')].find(x=>/Pasar la patata/.test(x.textContent)); return b ? { dis: b.disabled } : null; }")
    P.evaluate("()=>pasarPatata()"); P.wait_for_timeout(300); l2 = P.evaluate("()=>G.logs[0].msg")
    P.evaluate(f"()=>{{ G.prepCerrada=false; desequiparObjeto('{pat}', G.humano); }}"); P.wait_for_timeout(300)
    no = P.evaluate(f"()=>({{ sigue: G.players[G.humano].objetos.some(o=>o.uid==='{pat}'), mano: G.players[G.humano].hand.some(c=>c.uid==='{pat}'), log: G.logs[0].msg }})")
    res['patata_pasar'] = {'ok': bot == {'dis': False} and len(ops) == 1 and 'Mario' in ops[0] and pa['en'] and not pa['yo'] and pa['pid'] == MA and pa['de'] == H and pa['gastado'] and not pa['boton']
                           and bot2 == {'dis': True} and 'Preparación' in l2 and no['sigue'] and not no['mano'] and 'no se quita' in no['log'],
                           'opciones': ops, 'pasada': pa, 'fuera_prep': bot2, 'quitar': no['log'][:60]}; muestra('patata_pasar')

    # ── 3) La IA se la quita de encima en su Preparación (y no a quien se la pasó) ──
    P.evaluate(f"""()=>{{ const L=G.players[G.humano].objetos, i=L.findIndex(o=>o.uid==='{pat}'), o=L.splice(i,1)[0]; o.equipadoEn={MA}; G.players[{MA}].objetos.push(o);
      G.patata={{ uid:'{pat}', pid:{MA}, de:G.humano }}; G.turn={MA}; G.robado=false; G.prepCerrada=false; G.objEquipThisTurn=false; G._turnoN=(G._turnoN||0)+1; IA8.turno=null; render(); }}""")
    ia = P.evaluate(f"""async ()=>{{ for (let k=0; k<6 && G.patata && G.patata.pid==={MA}; k++) await _iaJugar(); return {{ pid: G.patata && G.patata.pid, de: G.patata && G.patata.de, en: (G.players[{LE}].objetos||[]).some(o=>o.uid==='{pat}') }}; }}""")
    res['patata_ia'] = {'ok': ia['pid'] == LE and ia['de'] == MA and ia['en'], **ia}; muestra('patata_ia')

    # ── 4) Explota con la criatura que la lleva; y si su criatura muere antes, se va con ella ──
    P.evaluate("()=>{ G.turn=G.humano; G.robado=true; G.prepCerrada=true; G._flujo=false; G.discardMode=false; closePoster(); render(); }")   # (v45: el turno se pasa a mano, sin nextTurn; si la IA acabó descartando, discardMode se quedaba puesto)
    antes = P.evaluate(f"()=>({{ cri: G.players[{LE}].puesto && G.players[{LE}].puesto.uid }})")
    P.evaluate("()=>{ G.patata.rest=400; IA8.ocupado=false; }")   # (explota cuando la mesa está tranquila: con la IA «ocupada» espera)
    espera(P, "()=>!G.patata && !G._flujo", 30000); P.wait_for_timeout(600); P.evaluate("()=>{ IA8.ocupado=true; }")
    ex = P.evaluate(f"""()=>({{ muerta: !G.players[{LE}].puesto || G.players[{LE}].puesto.uid!=='{antes['cri']}', cem: G.cementerio.some(c=>c.uid==='{pat}'), objetos: (G.players[{LE}].objetos||[]).some(o=>o.uid==='{pat}'),
      log: G.logs.slice(0,6).map(l=>l.msg).join(' | ') }})""")
    P.evaluate("()=>closePoster()")
    # otra patata: su criatura muere en combate (o por lo que sea) → se va al cementerio con los objetos
    P.evaluate(f"""()=>{{ const t={CARTA}; if (!G.players[{MA}].puesto) G.players[{MA}].puesto=t('pide_piti'); const o=Object.assign(t('obj_patata'), {{equipadoEn:{MA}, equipadoPor:G.humano}});
      G.players[{MA}].objetos=[o]; G.patata={{ uid:o.uid, pid:{MA}, de:G.humano }}; window._p2=o.uid; limpiarAdjuntos({MA}); }}""")
    P.wait_for_timeout(700)
    se = P.evaluate("()=>({ nula: G.patata===null, cem: G.cementerio.some(c=>c.uid===window._p2) })")
    res['patata_explota'] = {'ok': ex['muerta'] and ex['cem'] and not ex['objetos'] and 'explota' in ex['log'] and se['nula'] and se['cem'], **{k: v for k, v in ex.items() if k != 'log'}, 'se_va_con_ella': se}; muestra('patata_explota')

    # ── 5) Robar a ciegas: la función común (te toca elegir; la IA, al azar) ──
    P.evaluate(f"""()=>{{ const t={CARTA}; G.players[{LE}].hand=['obj_mafia','h_charry','leg_padre','obj_estos'].map(t); G.turn=G.humano; G._flujo=false; closePoster(); render();
      window._antes=G.players[{LE}].hand.map(c=>c.uid); window._r39=null; robarAlAzar({LE}, G.humano, 1).then(g=>window._r39=g.map(c=>c.uid)); }}""")
    modal(P, 'Elige una carta de Lele'); P.wait_for_timeout(400)
    ab = P.evaluate(ABANICO); P.screenshot(path='/tmp/v39/abanico.png')
    P.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[2].click()")
    espera(P, "()=>document.querySelector('#rev39.gira')", 8000); P.wait_for_timeout(700)
    rv = P.evaluate("()=>{ const r=document.getElementById('rev39'); return { txt: r.innerText, cara: !!r.querySelector('.r39-cara canvas'), dorso: /url\\(/.test(r.querySelector('.r39-dorso').style.backgroundImage) }; }")
    P.screenshot(path='/tmp/v39/vuelta.png')
    espera(P, "()=>window._r39 && !document.getElementById('rev39')", 8000)
    ro = P.evaluate(f"()=>({{ cogida: window._r39[0], esperada: window._antes[2], mia: G.players[G.humano].hand.some(c=>c.uid===window._r39[0]), quedan: G.players[{LE}].hand.length, nombre: (G.players[G.humano].hand.find(c=>c.uid===window._r39[0])||{{}}).name }})")
    res['robo_ciegas'] = {'ok': ab and ab['n'] == 4 and ab['dorso'] and all(ab['giro']) and ab['caras'] == 0 and 'Lele' in ab['titulo'] and ro['cogida'] == ro['esperada'] and ro['mia'] and ro['quedan'] == 3
                          and rv['cara'] and rv['dorso'] and ro['nombre'] in rv['txt'] and 'Lele' in rv['txt'], 'abanico': ab, 'revela': rv, 'robo': ro}; muestra('robo_ciegas')
    ia2 = P.evaluate(f"""async ()=>{{ const n0=G.players[{LE}].hand.length, h0=G.players[G.humano].hand.length; const g=await robarAlAzar(G.humano, {LE}, 1);
      return {{ g: g.length, ui: !!_uiResolve, rev: !!document.getElementById('rev39'), le: G.players[{LE}].hand.length-n0, yo: h0-G.players[G.humano].hand.length }}; }}""")
    res['robo_ia'] = {'ok': ia2 == {'g': 1, 'ui': False, 'rev': False, 'le': 1, 'yo': 1}, **ia2}; muestra('robo_ia')

    # ── 6) Con una carta de verdad: «Pásate una, ¿no?» (dos turnos con la misma carta: robas dos veces) y «Espero que vengáis» (dos cartas) ──
    P.evaluate(f"""()=>{{ const t={CARTA}; G.players[{MA}].hand=['obj_mafia','h_charry','leg_padre'].map(t); window._fin=null; window._c6=t('i_pasate');
      EF[window._c6.effect](G.humano, window._c6).then(r=>window._fin='ok').catch(e=>window._fin='err '+e); }}""")
    t6 = modal(P, 'robas una carta al azar|A quién'); pulsa(P, 'Mario')
    modal(P, 'Elige una carta de Mario'); ab6 = P.evaluate(ABANICO); P.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[0].click()")
    espera(P, "()=>window._fin", 12000); P.wait_for_timeout(300)
    c6 = P.evaluate(f"()=>({{ fin: window._fin, quedan: G.players[{MA}].hand.length, log: G.logs.slice(0,3).map(l=>l.msg).join(' | ') }})")
    P.evaluate(f"""()=>{{ const t={CARTA}; G.players[{MA}].hand=['obj_mafia','h_charry','leg_padre','obj_estos'].map(t); window._fin=null; const c=t('h_espero');
      EF[c.effect](G.humano, c).then(r=>window._fin='ok').catch(e=>window._fin='err '+e); }}""")
    modal(P, 'robas dos cartas|A quién'); pulsa(P, 'Mario')
    d1 = modal(P, 'Elige una carta de Mario'); P.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[1].click()")
    espera(P, "()=>_uiResolve && /1 de 2|2 de 2/.test(document.getElementById('modal').innerText) && /2 de 2/.test(document.getElementById('modal').innerText)", 12000)
    n2 = P.evaluate(ABANICO); P.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[0].click()")
    espera(P, "()=>window._fin", 12000); P.wait_for_timeout(300)
    c7 = P.evaluate(f"()=>({{ fin: window._fin, quedan: G.players[{MA}].hand.length, log: G.logs.slice(0,4).map(l=>l.msg).join(' | ') }})")
    res['cartas_reales'] = {'ok': ab6 and ab6['n'] == 3 and c6['fin'] == 'ok' and c6['quedan'] == 2 and 'Pásate una' in c6['log'] and '1 de 2' in d1 and n2['n'] == 3 and c7['fin'] == 'ok' and c7['quedan'] == 2 and '2 carta' in c7['log'],
                            'pasate': c6, 'espero': c7}; muestra('cartas_reales')

    # ── 7) En un trato con la IA, «una al azar» también se elige boca abajo ──
    P.evaluate(f"""()=>{{ const t={CARTA}; const h=G.humano; G.turn=h; G.robado=true; G.tratoHecho=false; G._tratoFallo36=undefined; G._turnoN=(G._turnoN||0)+1; G.attackMode=false; G.discardMode=false; G.combate=null; G._flujo=false;
      G.players.forEach(q=>{{ q.ultimoTratoWith=null; q.hand=q.hand.filter(c=>c.effect!=='traicion'); }}); G.players[h].hand=[t('leg_padre')]; G.players[{LE}].hand=['obj_mafia','obj_estos','h_aqui'].map(t);
      window._ant7=G.players[{LE}].hand.map(c=>c.uid); window._gR=gRnd; gRnd=()=>0.9; window._iaR=IA8.rnd; IA8.rnd=()=>0.99; render(); }}""")
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")
    modal(P, 'Con quién'); pulsa(P, 'Lele'); modal(P, 'Qué le ofreces'); pulsa(P, 'Elegir una carta')
    modal(P, 'Qué carta'); P.evaluate("()=>document.querySelector('#modal .ui-face').closest('button').click()"); P.wait_for_timeout(350)
    modal(P, 'Qué le pides'); pulsa(P, 'Una al azar')
    modal(P, 'Prueba de confianza'); pulsa(P, 'Seguir')
    modal(P, 'Elige una carta de Lele', 20000); ab7 = P.evaluate(ABANICO); P.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[1].click()")
    espera(P, "()=>document.querySelector('#rev39')", 8000)
    t7 = modal(P, 'Trato cerrado', 20000); pulsa(P, 'Seguir'); P.wait_for_timeout(400)
    tr = P.evaluate("()=>({ tengo: G.players[G.humano].hand.some(c=>c.uid===window._ant7[1]), n: G.players[G.humano].hand.length })")
    P.evaluate("()=>{ gRnd=window._gR; IA8.rnd=window._iaR; }")
    res['trato_ciegas'] = {'ok': ab7 and ab7['n'] == 3 and tr['tengo'] and tr['n'] == 1 and 'te llevas' in t7.lower(), 'trato': tr, 'n': ab7 and ab7['n']}; muestra('trato_ciegas')

    # ── 8) Neo Nàjerayx: lo descartado se queda (combate y cualquier descarte) ──
    P.evaluate(f"""()=>{{ const t={CARTA}; const h=G.humano; G.players[h].puesto=t('leg_neo'); G.players[h].objetos=[]; G.players[h].hand=['obj_mafia','obj_estos','h_charry','h_aqui'].map(t); G.turn=h; render();
      window._f0=fzEf(h); window._fin=null; HABS.neo.usar(G.players[h].puesto, h, {{ atk: h, def: {LE} }}, 'a').then(r=>window._fin=r); }}""")
    t8 = modal(P, 'cuántas cartas descartas'); P.evaluate("()=>_uiPick(2)")
    modal(P, 'que descartas'); P.evaluate("()=>document.querySelectorAll('#modal .ui-face')[0].closest('button').click()"); P.wait_for_timeout(300)
    P.evaluate("()=>document.querySelectorAll('#modal .ui-face')[0].closest('button').click()")
    espera(P, "()=>window._fin!==null", 8000)
    neo = P.evaluate("""()=>{ const h=G.humano, c=G.players[h].puesto; const f1=fzEf(h); G.round+=1; G._turnoN=(G._turnoN||0)+1; const f2=fzEf(h); contarDescarte(h); const f3=fzEf(h);
      return { f0: window._f0, f1, f2, f3, cuenta: c._cuentaDescartes, mano: G.players[h].hand.length, combateMod: c.combateMod||0, txt: HABS.neo.pasivaTxt(c,h,null,c._cuentaDescartes) }; }""")
    res['neo'] = {'ok': neo['f1'] == neo['f0'] + 2 and neo['f2'] == neo['f1'] and neo['f3'] == neo['f2'] + 1 and neo['cuenta'] == 3 and neo['mano'] == 2 and neo['combateMod'] == 0 and 'para siempre' in t8 and 'se quedan' in neo['txt'], **neo}; muestra('neo')

    # ── 9) El tutorial y la carta lo cuentan ──
    tu = P.evaluate("""()=>{ const T=TUTO16.find(x=>x.id==='aclaraciones'); const h=T.pasos.map(p=>p.h).join(' ');
      return { patata: /se equipa a la criatura de un rival/.test(h) && /objeto del turno/.test(h), ciegas: /boca abajo/.test(h), carta: /Equípasela a la criatura/.test((TPL_POR_ID.obj_patata||{}).desc||'') }; }""")
    res['tutorial'] = {'ok': all(tu.values()), **tu}; muestra('tutorial')
    res['errores'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()

    # ── 10) En línea: el invitado roba a ciegas en su móvil ──
    srv = FBServer()
    def abrir(uid):
        bb, page, lg = open_page(p, V, 412, 860, True)
        srv.conectar(page, uid); page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
        return bb, page, lg
    bH, Hh, lH = abrir('uAnf'); bA, A, lA = abrir('uInv')
    Hh.evaluate("()=>{ M7.ir('multi'); }"); Hh.wait_for_timeout(300); Hh.evaluate("()=>RED25.crear()")
    espera(Hh, "()=>RED.sala && RED.info && RED.info.anf==='uAnf'"); cod = Hh.evaluate("()=>RED.sala")
    A.evaluate("()=>M7.ir('multi')"); A.wait_for_timeout(200); A.fill('.r25-unir input', cod.lower()); A.click('.r25-unir button')
    espera(Hh, "()=>Object.keys(RED.jug).length===2 && RED.con.uInv")
    Hh.evaluate("()=>{ RED25.ia(1); RED25.per('Sergy'); }"); A.evaluate("()=>RED25.per('Laura')")
    espera(Hh, "()=>RED.info.ias===1 && RED.jug.uInv && RED.jug.uInv.per==='Laura'")
    Hh.evaluate("()=>RED25.empezar()")
    espera(Hh, "()=>G && G._red && RED.modo==='anfitrion'"); espera(A, "()=>RED.modo==='invitado' && G && G.players && G.humano===1", 30000)
    A.wait_for_timeout(1500)
    espera(Hh, "()=>!IA8.ocupado && !G._flujo && !_uiResolve && !Object.keys(RED.esperas).length", 30000)
    Hh.evaluate(f"""()=>{{ IA8.ocupado=true; closePoster(); const t={CARTA}; G.players[2].hand=['obj_mafia','h_charry','leg_padre'].map(t); window._ant=G.players[2].hand.map(c=>c.uid);
      window._r=null; robarAlAzar(2, 1, 1).then(g=>window._r=g.map(c=>c.uid)); }}""")
    espera(A, "()=>document.querySelector('#modal .ui-cards.d39')", 25000); A.wait_for_timeout(400)
    abA = A.evaluate(ABANICO); A.screenshot(path='/tmp/v39/red_abanico.png')
    A.evaluate("()=>document.querySelectorAll('#modal .ui-cards.d39 .ui-card')[2].click()")
    espera(A, "()=>document.querySelector('#rev39')", 20000); rvA = A.evaluate("()=>document.getElementById('rev39').innerText")
    espera(Hh, "()=>window._r", 25000)
    rH = Hh.evaluate("()=>({ cogida: window._r[0], esperada: window._ant[2], mia: G.players[1].hand.some(c=>c.uid===window._r[0]), nombre: (G.players[1].hand.find(c=>c.uid===window._r[0])||{}).name })")
    sinDatos = A.evaluate("()=>[...document.querySelectorAll('#modal .ui-card')].every(b=>!b.title)") if A.evaluate("()=>!!document.querySelector('#modal .ui-card')") else True
    res['en_linea'] = {'ok': abA and abA['n'] == 3 and abA['dorso'] and abA['caras'] == 0 and rH['cogida'] == rH['esperada'] and rH['mia'] and rH['nombre'] in rvA, 'abanico': abA and abA['n'], 'revela': rvA[:60], 'host': rH}; muestra('en_linea')
    errs = [l[:220] for l in lH + lA if 'PAGEERROR' in l]
    res['errores_red'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
