"""v36 · Superlegendarias en la tabla de los sobres, «Robada» → «Trato», tratos con la IA (aceptar, rechazar, Corrupta,
sin ese tipo, prueba fallida, Ataque a traición), sin el botón ⋯ (descarte de 3 en su sitio), la casita con las opciones
de la partida, y lo mismo en local y en línea.  Uso: python3 t36_cambios.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
os.makedirs('/tmp/v36', exist_ok=True)
V = 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5'
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160], flush=True); raise
def pulsa(page, rx):   # pulsa el botón de la ventana que tenga ese texto
    ok = page.evaluate(f"()=>{{ const b=[...document.querySelectorAll('#modal button')].find(b=>/{rx}/.test(b.textContent)); if (b) b.click(); return !!b; }}")
    page.wait_for_timeout(350); return ok
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:360], flush=True)
MODAL = "()=>_uiResolve && document.getElementById('modal') && document.getElementById('modal').innerText"
def modal(page, rx, t=15000):
    try: page.wait_for_function(f"()=>_uiResolve && /{rx}/.test(document.getElementById('modal').innerText)", timeout=t, polling=150)
    except Exception:
        print('MODAL FALLA:', rx, json.dumps(page.evaluate("()=>({ ui: !!_uiResolve, m: (document.getElementById('modal')||{}).innerText, mano: G.players && G.players[G.humano].hand.length, enCurso: TRATO36.enCurso, log: G.logs.slice(0,3).map(l=>l.msg) })"), ensure_ascii=False)[:600], flush=True); raise
    return page.evaluate("()=>document.getElementById('modal').innerText")
BARRA = """()=>{ const ab=document.getElementById('ab'), bs=[...ab.querySelectorAll('button')];
  return { on: bs.map(b=>b.getAttribute('onclick')||''), txt: ab.innerText.replace(/\\s+/g,' '), more: !!ab.querySelector('.more'), utils: !!ab.querySelector('.utils'),
           d36: (b=>b ? {dis: b.disabled, listo: b.classList.contains('listo'), ancho: Math.round(b.getBoundingClientRect().width)} : null)(ab.querySelector('.d36')) }; }"""
# prepara un trato: mano del humano y del rival, sin cartas de traición por medio
PREPARA = """([nom, mia, suya])=>{ const h=G.humano, riv=G.players.findIndex((_,i)=>i!==h && shortName(i)===nom); G.turn=h; G.robado=true; G.tratoHecho=false; G._tratoFallo36=undefined; G._turnoN=(G._turnoN||0)+1;
  G.attackMode=false; G.discardMode=false; G.combate=null; G._flujo=false; G.players[h].ultimoTratoWith=undefined; selUID=null;
  const t=id=>Object.assign(cartaDeTpl(TPL_POR_ID[id]), {uid:id+'_'+Math.random().toString(36).slice(2,7)});
  G.players[h].hand=mia.map(t); G.players[riv].hand=suya.map(t); render(); return { riv, mia: G.players[h].hand.map(c=>c.uid), suya: G.players[riv].hand.map(c=>c.uid) }; }"""

with sync_playwright() as p:
    b, P, logs = open_page(p, V, 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('sobres'); }"); P.wait_for_timeout(600)
    # ── 1) Sobres: la fila de las superlegendarias ──
    so = P.evaluate("""()=>{ const fs=[...document.querySelectorAll('.m7-tabla tr')].slice(1).map(tr=>[...tr.children].map(td=>td.innerText.trim()));
      const notas=[...document.querySelectorAll('.m7-sec .m7-nota')].map(n=>n.innerText); return { fs, notas, total: POOL.length }; }""")
    P.evaluate("()=>{ const t=document.querySelector('.m7-tabla'); if (t) t.scrollIntoView({block:'center'}); }"); P.wait_for_timeout(300)
    P.screenshot(path='/tmp/v36/sobres.png')
    s = so['fs'][-1] if so['fs'] else []
    suma = sum(int(f[1]) for f in so['fs']) if so['fs'] else 0
    res['sobres'] = {'ok': len(so['fs']) == 5 and 'Superlegendaria' in s[0] and s[1:] == ['5', '0 %', '0.5 %', '1.5 %'] and so['fs'][3][3:] == ['3 %', '8 %']
                     and suma == so['total'] and any('superlegendaria' in n and '1 de cada 50' in n for n in so['notas']) and not any('y los Jose' in n for n in so['notas']),
                     'super': s, 'suma': suma, 'notas': [n[:110] for n in so['notas']]}; muestra('sobres')

    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G.players && G.players.length===3", 60000)
    P.wait_for_timeout(2500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }")
    # ── 2) La barra antes y después de robar ──
    P.evaluate("()=>{ const h=G.humano; G.turn=h; G.robado=false; G.tratoHecho=false; G.attackMode=false; G.discardMode=false; selUID=null; render(); }"); P.wait_for_timeout(300)
    antes = P.evaluate(BARRA)
    P.evaluate(PREPARA, ['Lele', ['obj_mafia', 'obj_mafia', 'obj_mafia'], ['obj_mafia']]); P.wait_for_timeout(300)
    desp = P.evaluate(BARRA)
    P.screenshot(path='/tmp/v36/barra_trato.png')
    res['barra'] = {'ok': 'doRobar()' in antes['on'] and not antes['more'] and not antes['utils'] and antes['d36'] and antes['d36']['dis']
                    and 'doRobar()' not in desp['on'] and desp['on'][0] == 'tratoIA36()' and 'Trato' in desp['txt'] and not desp['more'] and desp['d36'] and not desp['d36']['dis'] and desp['d36']['listo'],
                    'antes': antes['on'], 'despues': desp['on'], 'd36': desp['d36']}; muestra('barra')
    # turno de la IA: ni ⋯ ni descarte
    P.evaluate("()=>{ G.turn=(G.humano+1)%3; render(); }"); P.wait_for_timeout(300)
    ia = P.evaluate(BARRA)
    res['turno_ia'] = {'ok': not ia['more'] and not ia['d36'] and 'Juega' in ia['txt'], 'txt': ia['txt'][:60]}; muestra('turno_ia')

    # ── 3) Trato aceptado: le das una legendaria y le pides un objeto (te da el que menos le duele) ──
    hs = P.evaluate(PREPARA, ['Lele', ['leg_padre', 'h_charry'], ['obj_mafia', 'obj_estos', 'h_aqui']])
    P.evaluate("()=>{ window._gR=gRnd; gRnd=()=>0.9; window._iaR=IA8.rnd; IA8.rnd=()=>0.99; window._st=(COL.stats&&COL.stats.tratos)||0; }")
    R1 = hs['riv']; val = P.evaluate("([r,a,b])=>[_valorCarta(G.players[r].hand.find(c=>c.uid===a)), _valorCarta(G.players[r].hand.find(c=>c.uid===b))]", [R1, hs['suya'][0], hs['suya'][1]])
    barata = hs['suya'][0] if val[0] <= val[1] else hs['suya'][1]
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    t1 = modal(P, 'Con quién'); pulsa(P, 'Lele')
    modal(P, 'Qué le ofreces'); pulsa(P, 'Elegir una carta')
    modal(P, 'Qué carta'); P.evaluate(f"()=>document.querySelector('#modal .ui-face[data-uid=\"{hs['mia'][0]}\"]').closest('button').click()"); P.wait_for_timeout(350)
    t2 = modal(P, 'Qué le pides'); pulsa(P, 'Un objeto')
    t3 = modal(P, 'Prueba de confianza'); P.screenshot(path='/tmp/v36/trato_dado.png'); pulsa(P, 'Seguir')
    t4 = modal(P, 'Trato cerrado'); P.screenshot(path='/tmp/v36/trato_cerrado.png'); pulsa(P, 'Seguir')
    P.wait_for_timeout(400)
    espera(P, "()=>!document.querySelector('#ab .t36-trato')")
    ok1 = P.evaluate(f"""()=>{{ const h=G.humano, yo=G.players[h], r=G.players[{R1}];
      return {{ recibo: yo.hand.some(c=>c.uid==='{barata}'), doy: r.hand.some(c=>c.uid==='{hs['mia'][0]}'), tYo: yo.tratos, tR: r.tratos, hecho: G.tratoHecho, ult: yo.ultimoTratoWith,
               st: ((COL.stats&&COL.stats.tratos)||0)-window._st, log: G.logs.slice(0,6).map(l=>l.msg).join(' | '), barra: [...document.querySelectorAll('#ab button')].map(b=>b.getAttribute('onclick')) }}; }}""")
    res['trato_ok'] = {'ok': ok1['recibo'] and ok1['doy'] and ok1['tYo'] == 1 and ok1['tR'] == 1 and ok1['hecho'] and ok1['ult'] == R1 and ok1['st'] == 1
                       and 'Trato' in ok1['log'] and 'tratoIA36()' not in ok1['barra'] and 'doRobar()' not in ok1['barra'] and 'acepta' in t3 and 'te llevas' in t4.lower(),
                       **{k: v for k, v in ok1.items() if k not in ('log', 'barra')}, 'dado': t3[:90].replace('\n', ' ')}; muestra('trato_ok')

    # ── 4) La IA no acepta: le ofreces poco y le pides mucho ──
    hs = P.evaluate(PREPARA, ['Mario', ['obj_mafia', 'h_charry'], ['leg_padre']])
    P.evaluate("()=>{ IA8.rnd=()=>0; }")
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    modal(P, 'Con quién'); pulsa(P, 'Mario'); modal(P, 'Qué le ofreces'); pulsa(P, 'Elegir una carta')
    modal(P, 'Qué carta'); P.evaluate(f"()=>document.querySelector('#modal .ui-face[data-uid=\"{hs['mia'][0]}\"]').closest('button').click()"); P.wait_for_timeout(350)
    modal(P, 'Qué le pides'); pulsa(P, 'Una criatura')
    tn = modal(P, 'no acepta'); pulsa(P, 'Seguir'); P.wait_for_timeout(300)
    no = P.evaluate(f"()=>({{ hecho: G.tratoHecho, igual: G.players[G.humano].hand.some(c=>c.uid==='{hs['mia'][0]}') && G.players[{hs['riv']}].hand.length===1, boton: !!document.querySelector('#ab .t36-trato') }})")
    res['trato_no'] = {'ok': not no['hecho'] and no['igual'] and no['boton'], **no, 'txt': tn[:80].replace('\n', ' ')}; muestra('trato_no')

    # ── 5) Ofrecer la Carta Corrupta a la vista y pedir un tipo que no tiene ──
    P.evaluate("""()=>{ const h=G.humano; let c=null; for (const p of G.players) { const i=p.hand.findIndex(x=>x.tipo_carta==='corrupta'); if (i>=0) c=p.hand.splice(i,1)[0]; }
      if (!c) { const i=G.deck.findIndex(x=>x.tipo_carta==='corrupta'); c=G.deck.splice(i,1)[0]; } G.players[h].hand.unshift(c); render(); }""")
    cu = P.evaluate("()=>G.players[G.humano].hand[0].uid")
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    modal(P, 'Con quién'); pulsa(P, 'Mario'); modal(P, 'Qué le ofreces'); pulsa(P, 'Elegir una carta')
    modal(P, 'Qué carta'); P.evaluate(f"()=>document.querySelector('#modal .ui-face[data-uid=\"{cu}\"]').closest('button').click()"); P.wait_for_timeout(350)
    modal(P, 'Qué le pides'); pulsa(P, 'Una criatura')
    tc = modal(P, 'no lo quiere'); pulsa(P, 'Seguir')
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    modal(P, 'Con quién'); pulsa(P, 'Mario'); modal(P, 'Qué le ofreces'); pulsa(P, 'al azar')
    modal(P, 'Qué le pides'); pulsa(P, 'Un hechizo')
    th = modal(P, 'no tiene'); pulsa(P, 'Seguir'); P.wait_for_timeout(300)
    co = P.evaluate(f"()=>({{ sigue: G.players[G.humano].hand.some(c=>c.uid==='{cu}'), hecho: G.tratoHecho }})")
    res['corrupta_y_tipo'] = {'ok': 'Quita' in tc and 'ningún hechizo' in th and co['sigue'] and not co['hecho'], 'c': tc[:70].replace('\n', ' '), 't': th[:70].replace('\n', ' ')}; muestra('corrupta_y_tipo')
    P.evaluate("()=>{ const h=G.humano, i=G.players[h].hand.findIndex(x=>x.tipo_carta==='corrupta'); const c=G.players[h].hand.splice(i,1)[0]; G.deck.push(c); }")

    # ── 6) La prueba de confianza sale mal (1 ficha de trato → 2 intentos): ese turno ya no hay más tratos ──
    hs = P.evaluate(PREPARA, ['Mario', ['leg_padre'], ['obj_mafia']])
    P.evaluate("()=>{ gRnd=()=>0; IA8.rnd=()=>0.99; G.players[G.humano].tratos=1; }")
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    modal(P, 'Con quién'); pulsa(P, 'Mario'); modal(P, 'Qué le ofreces'); pulsa(P, 'al azar')
    modal(P, 'Qué le pides'); pulsa(P, 'Un objeto')
    d1 = modal(P, 'intento 1 de 2'); pulsa(P, 'Seguir')
    d2 = modal(P, 'intento 2 de 2'); pulsa(P, 'Seguir'); P.wait_for_timeout(400)
    espera(P, "()=>!document.querySelector('#ab .t36-trato')")
    fa = P.evaluate(f"()=>({{ fallo: G._tratoFallo36===G._turnoN, boton: !!document.querySelector('#ab .t36-trato'), igual: G.players[G.humano].hand.some(c=>c.uid==='{hs['mia'][0]}'), tr: G.players[G.humano].tratos, log: G.logs[0].msg }})")
    res['prueba_falla'] = {'ok': fa['fallo'] and not fa['boton'] and fa['igual'] and fa['tr'] == 1 and 'no coinciden' in fa['log'] and 'Te queda 1 intento' in d1 and 'No hay trato' in d2, **fa}; muestra('prueba_falla')

    # ── 7) Ataque a traición: Mario la usa al cerrar el trato (contesta la IA, no tú) ──
    hs = P.evaluate(PREPARA, ['Mario', ['leg_padre'], ['obj_mafia', 'i_ataque']])
    R2 = hs['riv']; P.evaluate(f"()=>{{ gRnd=()=>0.9; IA8.rnd=()=>0; G.players[G.humano].tratos=0; G.players[{R2}].tratos=0; }}")
    espera(P, "()=>document.querySelector('#ab .t36-trato')"); P.evaluate("()=>document.querySelector('#ab .t36-trato').click()")   # la barra se repinta en el siguiente fotograma
    modal(P, 'Con quién'); pulsa(P, 'Mario'); modal(P, 'Qué le ofreces'); pulsa(P, 'Elegir una carta')
    modal(P, 'Qué carta'); P.evaluate(f"()=>document.querySelector('#modal .ui-face[data-uid=\"{hs['mia'][0]}\"]').closest('button').click()"); P.wait_for_timeout(350)
    modal(P, 'Qué le pides'); pulsa(P, 'Un objeto')
    modal(P, 'Prueba de confianza'); pulsa(P, 'Seguir')
    tt = modal(P, 'Trato cerrado', 20000); pulsa(P, 'Seguir'); P.wait_for_timeout(400)
    tr = P.evaluate(f"""()=>({{ dio: G.players[{R2}].hand.some(c=>c.uid==='{hs['mia'][0]}'), nada: !G.players[G.humano].hand.some(c=>c.uid==='{hs['suya'][0]}'), tYo: G.players[G.humano].tratos, tM: G.players[{R2}].tratos,
      cem: (G.cementerio||[]).some(c=>c.uid==='{hs['suya'][1]}'), log: G.logs.slice(0,5).map(l=>l.msg).join(' | ') }})""")
    res['traicion'] = {'ok': tr['dio'] and tr['nada'] and tr['tYo'] == 0 and tr['tM'] == 1 and tr['cem'] and 'traicionado' in tt and 'traición' in tr['log'].lower(), **{k: v for k, v in tr.items() if k != 'log'}, 'txt': tt[:90].replace('\n', ' ')}; muestra('traicion')
    P.evaluate("()=>{ gRnd=window._gR; IA8.rnd=window._iaR; }")

    # ── 8) La casita: menú de la partida con empezar de nuevo y el cementerio ──
    P.evaluate("()=>{ closePoster(); document.getElementById('m9home').click(); }"); P.wait_for_timeout(500)
    ca = P.evaluate("()=>({ h2: (document.querySelector('#modal h2')||{}).textContent, ops: [...document.querySelectorAll('#modal .c36-ops button')].map(b=>b.textContent.trim()), todo: document.getElementById('modal').innerText })")
    P.screenshot(path='/tmp/v36/casita.png')
    pulsa(P, 'Empezar de nuevo'); re = P.evaluate("()=>(document.querySelector('#modal h2')||{}).textContent"); pulsa(P, 'Seguir jugando')
    res['casita'] = {'ok': ca['h2'] == 'Menú de la partida' and any('Empezar de nuevo la partida' in o for o in ca['ops']) and any('Ver el cementerio' in o for o in ca['ops'])
                     and 'Guardar y salir' in ca['todo'] and 'Abandonar' in ca['todo'] and re == '¿Empezar de nuevo?', 'ops': ca['ops'], 'reinicio': re}; muestra('casita')
    # el tutorial lo cuenta
    tu = P.evaluate("()=>{ const T=TUTO16.find(x=>x.id==='tratos'), r=TUTO16.flatMap(x=>x.pasos).find(p=>p.t==='2 · Trato'); return { ia: !!T.pasos.find(p=>p.t==='Contra la IA'), paso: /se convierte en/.test(r.h) }; }")
    res['tutorial'] = {'ok': tu['ia'] and tu['paso'], **tu}; muestra('tutorial')
    res['errores_ia'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()

    # ── 9) Local (pasándoos el móvil): el trato de siempre ocupa el sitio de «Robar» y la casita trae añadir y reiniciar ──
    b, L, logs = open_page(p, V, 412, 860, True)
    L.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    L.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); M7.cerrar(); showSetup(); selectNJ(3); showNamesSetup(); }"); L.wait_for_timeout(300)
    L.evaluate("()=>beginGame(0)"); L.wait_for_timeout(1500); L.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); L.wait_for_timeout(1500)
    L.evaluate("()=>{ closePoster(); G.robado=false; G.tratoHecho=false; G.attackMode=false; G.discardMode=false; selUID=null; render(); }"); L.wait_for_timeout(300)
    la = L.evaluate(BARRA)
    L.evaluate("()=>{ G.robado=true; render(); }"); L.wait_for_timeout(300)
    ld = L.evaluate(BARRA); L.screenshot(path='/tmp/v36/local_barra.png')
    L.evaluate("()=>document.getElementById('m9home').click()"); L.wait_for_timeout(500)
    lc = L.evaluate("()=>[...document.querySelectorAll('#modal .c36-ops button')].map(b=>b.textContent.trim())")
    res['local'] = {'ok': 'doRobar()' in la['on'] and 'doRobar()' not in ld['on'] and ld['on'] and ('iniciarTrato' in ld['on'][0] or ld['on'][0] == 'pickTratoTarget()') and not ld['more'] and ld['d36']
                    and any('Añadir un jugador' in o for o in lc) and any('Reiniciar la partida' in o for o in lc) and any('cementerio' in o for o in lc),
                    'despues': ld['on'], 'casita': lc}; muestra('local')
    res['errores_local'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()

    # ── 10) En línea: el invitado roba y el botón desaparece (los tratos en línea aún no están); la casita, sin reiniciar ──
    srv = FBServer()
    def abrir(uid):
        bb, page, lg = open_page(p, V, 412, 860, True)
        srv.conectar(page, uid); page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
        return bb, page, lg
    bH, H, lH = abrir('uAnf'); bA, A, lA = abrir('uInv')
    H.evaluate("()=>{ M7.ir('multi'); }"); H.wait_for_timeout(300); H.evaluate("()=>RED25.crear()")
    espera(H, "()=>RED.sala && RED.info && RED.info.anf==='uAnf'"); cod = H.evaluate("()=>RED.sala")
    A.evaluate("()=>M7.ir('multi')"); A.wait_for_timeout(200); A.fill('.r25-unir input', cod.lower()); A.click('.r25-unir button')
    espera(H, "()=>Object.keys(RED.jug).length===2 && RED.con.uInv")
    H.evaluate("()=>{ RED25.ia(1); RED25.per('Sergy'); }"); A.evaluate("()=>RED25.per('Laura')")
    espera(H, "()=>RED.info.ias===1 && RED.jug.uInv && RED.jug.uInv.per==='Laura'")
    H.evaluate("()=>RED25.empezar()")
    espera(H, "()=>G && G._red && RED.modo==='anfitrion'"); espera(A, "()=>RED.modo==='invitado' && G && G.players && G.humano===1", 30000)
    A.wait_for_timeout(1500)
    espera(H, "()=>!IA8.ocupado && !G._flujo && !_uiResolve && !Object.keys(RED.esperas).length", 30000)   # la IA del anfitrión, quieta antes de tocar el turno
    H.evaluate("()=>{ IA8.ocupado=true; closePoster(); G.players[1].hand.splice(4); G.turn=0; G._flujo=false; G.combate=null; nextTurn(); }")   # con 4 cartas, al robar no tiene que descartar
    espera(A, "()=>G.turn===1 && !G.robado && document.querySelector('#ab button[onclick=\"doRobar()\"]')", 25000)
    A.evaluate("()=>{ closePoster(); }"); A.wait_for_timeout(300)
    ra = A.evaluate(BARRA)
    H.evaluate("()=>{ closePoster(); IA8.ocupado=false; }")   # el anfitrión atiende las jugadas del invitado cuando su IA no está en pausa
    A.evaluate("()=>document.querySelector('#ab button[onclick=\"doRobar()\"]').click()")
    try: espera(A, "()=>G.robado && !document.querySelector('#ab button[onclick=\"doRobar()\"]') && document.querySelector('#ab .d36:not([disabled])')", 20000)
    except Exception:
        print('DIAG H', json.dumps(H.evaluate("()=>({ libre: libre25(), ocu: IA8.ocupado, ui: !!_uiResolve, flujo: !!G._flujo, esperas: Object.keys(RED.esperas||{}), cola: RED.cola.map(c=>c.x&&c.x.f), turn: G.turn, robado: G.robado, logs: G.logs.slice(0,6).map(l=>l.msg), modal: (document.getElementById('modal')||{}).innerText })"), ensure_ascii=False)[:900], flush=True)
        print('DIAG A', json.dumps(A.evaluate("()=>({ robado: G.robado, turn: G.turn, ui: !!_uiResolve, modal: (document.getElementById('modal')||{}).innerText, botones: [...document.querySelectorAll('#ab button')].map(b=>(b.getAttribute('onclick')||'')+(b.disabled?' (off)':'')) })"), ensure_ascii=False)[:700], flush=True); raise
    A.wait_for_timeout(300)
    rd = A.evaluate(BARRA); A.screenshot(path='/tmp/v36/red_invitado.png')
    A.evaluate("()=>document.getElementById('m9home').click()"); A.wait_for_timeout(500)
    rc = A.evaluate("()=>({ ops: [...document.querySelectorAll('#modal .c36-ops button')].map(b=>b.textContent.trim()), h2: (document.querySelector('#modal h2')||{}).textContent })")
    res['en_linea'] = {'ok': 'doRobar()' in ra['on'] and not ra['more'] and ra['d36'] and 'doRobar()' not in rd['on'] and 'tratoIA36()' not in rd['on'] and not rd['more'] and rd['d36'] and not rd['d36']['dis']
                       and rc['h2'] == 'Menú de la partida' and rc['ops'] and all('cementerio' in o for o in rc['ops']),
                       'antes': ra['on'], 'despues': rd['on'], 'd36': [ra['d36'], rd['d36']], 'casita': rc}; muestra('en_linea')
    errs = [l[:220] for l in lH + lA if 'PAGEERROR' in l]
    res['errores_red'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
