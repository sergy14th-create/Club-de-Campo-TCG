"""v33 · Librarse de la Carta Corrupta pagando 3 fichas Ferlaner (vuelve barajada al mazo) y el tutorial que lo cuenta:
«Fin de la partida» con las 10 fichas y el tema nuevo «La Carta Corrupta». En una partida contra la IA, con la IA y en
línea (el invitado manda la jugada y la pregunta le sale en su móvil).  Uso: python3 t33_corrupta.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
os.makedirs('/tmp/v33', exist_ok=True)
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160]); raise
# da la Corrupta (sacándola del mazo) a pid, con f fichas Ferlaner
DAR = """([pid, f])=>{ let c=null; for (const p of G.players) { const i=p.hand.findIndex(x=>x.tipo_carta==='corrupta'); if (i>=0) c=p.hand.splice(i,1)[0]; }
  if (!c) { const i=G.deck.findIndex(x=>x.tipo_carta==='corrupta'); c=G.deck.splice(i,1)[0]; }
  G.players[pid].hand.push(c); G.players[pid].ferlaner=f; G._gana10=undefined; return c.uid; }"""
with sync_playwright() as p:
    # ── A) una sola página: tutorial, partida contra la IA y la IA ──
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    t = P.evaluate("""()=>{ const ids=TUTO16.map(T=>T.id), fin=TUTO16.find(T=>T.id==='final'), co=TUTO16.find(T=>T.id==='corrupta'), esp=TUTO16.find(T=>T.id==='especiales');
      const h=k=>fin.pasos.find(p=>p.t===k).h;
      return { ids, n: TUTO16.length, antes: ids.indexOf('corrupta')===ids.indexOf('final')-1, cuando: h('Cuándo termina'), recuento: h('El recuento'),
        pasos: co.pasos.map(p=>p.t+': '+p.h.replace(/<[^>]+>/g,'')), q: co.q, esp: esp.pasos.find(p=>p.t==='La Carta Corrupta').h, desc: CORRUPTA_TPL.desc }; }""")
    txt = ' '.join(t['pasos'])
    res['tutorial'] = {'ok': t['n'] == 15 and t['antes'] and '10 fichas Ferlaner' in t['cuando'] and 'gana en el acto' in t['cuando'] and 'Carta Corrupta' in t['cuando']
                       and 'También se gana' not in t['recuento'] and '3 fichas Ferlaner' in txt and 'mezclar con el mazo' in txt and t['q']['ok'] == 1 and 'La Carta Corrupta' in t['esp'] and '3 fichas Ferlaner' in t['desc'],
                       'n': t['n'], 'pasos': [x[:70] for x in t['pasos']]}
    for k, (tema, paso) in {'tuto_fin': ('final', 0), 'tuto_corrupta': ('corrupta', 1), 'tuto_vuelve': ('corrupta', 2)}.items():
        P.evaluate(f"()=>{{ T16.abrir(TUTO16.findIndex(T=>T.id==='{tema}')); T16.p={paso}; T16.pinta(); }}"); P.wait_for_timeout(700)
        P.screenshot(path=f'/tmp/v33/{k}.png')
    P.evaluate("()=>{ try{ T16.cerrar(); }catch(e){} closePoster(); }")
    # partida contra la IA: el botón, la pregunta, «Me la quedo» y «Pagar 3»
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G.players && G.players.length===3", 60000)
    P.wait_for_timeout(2500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; G.turn=G.humano; G.robado=true; G.prepCerrada=true; G.discardMode=false; G.attackMode=false; }")
    cu = P.evaluate(DAR, [0, 2]); P.evaluate("()=>render()"); P.wait_for_timeout(600)
    b2 = P.evaluate("()=>{ const b=[...document.querySelectorAll('#ab button')].find(x=>/Corrupta/.test(x.textContent)); return b ? {dis:b.disabled, t:b.title} : null; }")
    P.evaluate("()=>{ G.players[0].ferlaner=5; render(); }"); P.wait_for_timeout(600)
    b5 = P.evaluate("()=>{ const b=[...document.querySelectorAll('#ab button')].find(x=>/Corrupta/.test(x.textContent)); return b ? {dis:b.disabled, t:b.title} : null; }")
    P.screenshot(path='/tmp/v33/boton.png')
    d0 = P.evaluate("()=>G.deck.length")
    P.evaluate("()=>{ [...document.querySelectorAll('#ab button')].find(x=>/Corrupta/.test(x.textContent)).click(); }")
    espera(P, "()=>_uiResolve && /Pagas 3 fichas Ferlaner/.test(document.getElementById('modal').innerText)")
    P.screenshot(path='/tmp/v33/pregunta.png')
    P.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>/Me la quedo/.test(b.textContent)).click()"); P.wait_for_timeout(400)
    queda = P.evaluate("()=>({ c: hasCorrupta(0), f: G.players[0].ferlaner, d: G.deck.length })")
    P.evaluate("()=>{ librarseCorrupta(); }")
    espera(P, "()=>_uiResolve && /Pagas 3 fichas Ferlaner/.test(document.getElementById('modal').innerText)")
    P.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>/Pagar 3/.test(b.textContent)).click()"); P.wait_for_timeout(500)
    paga = P.evaluate(f"()=>({{ c: hasCorrupta(0), f: G.players[0].ferlaner, d: G.deck.length, enMazo: G.deck.some(x=>x.uid==='{cu}'), cem: (G.cementerio||[]).some(x=>x.tipo_carta==='corrupta'), log: (G.log||[]).slice(-6).map(l=>l.t||l.msg||String(l)).join(' | '), boton: [...document.querySelectorAll('#ab button')].some(x=>/Corrupta/.test(x.textContent)) }})")
    res['partida'] = {'ok': b2 and b2['dis'] and b5 and not b5['dis'] and queda == {'c': True, 'f': 5, 'd': d0} and not paga['c'] and paga['f'] == 2 and paga['d'] == d0 + 1 and paga['enMazo'] and not paga['cem'] and not paga['boton'],
                      'b2': b2, 'b5': b5, 'queda': queda, 'paga': {k: v for k, v in paga.items() if k != 'log'}}
    # descartarla sin más no vale (y dice cómo)
    P.evaluate(DAR, [0, 1]); P.evaluate("()=>{ G.discardMode=true; doDiscard(G.players[0].hand.find(c=>c.tipo_carta==='corrupta').uid); G.discardMode=false; }")
    res['descartar'] = {'ok': P.evaluate("()=>hasCorrupta(0) && G.players[0].ferlaner===1")}
    # con 13 fichas y la Corrupta no gana; al pagar se queda en 10 y gana en el acto
    P.evaluate(DAR, [0, 13]); P.evaluate("()=>{ G._gana10=undefined; G.discardMode=false; }")
    antes = P.evaluate("()=>compruebaMeta24()")
    P.evaluate("()=>librarseCorrupta33(true)"); P.wait_for_timeout(600)
    res['gana_10'] = {'ok': antes is False and P.evaluate("()=>G._gana10===0 && G.players[0].ferlaner===10"), 'g': P.evaluate("()=>G._gana10")}
    # la IA: con 7 fichas se libra; con 4 y mazo largo, no
    P.evaluate("()=>{ closePoster(); window._g0=G; G=null; M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G!==window._g0 && G.players && G.players.length===3 && !G.finished", 60000)
    P.wait_for_timeout(2000); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }")
    P.evaluate(DAR, [1, 4]); ia4 = P.evaluate("async()=>{ G.turn=1; G.robado=true; G.prepCerrada=true; G.discardMode=false; G.attackMode=false; IA8.turno=null; const d=G.deck.length; await _iaJugar(); return { c: hasCorrupta(1), f: G.players[1].ferlaner, largo: d>12 }; }")
    P.evaluate(DAR, [1, 7]); ia7 = P.evaluate("async()=>{ G.turn=1; G.robado=true; G.prepCerrada=true; G.discardMode=false; G.attackMode=false; G.combate=null; IA8.turno=null; await _iaJugar(); return { c: hasCorrupta(1), f: G.players[1].ferlaner, mazo: G.deck.some(x=>x.tipo_carta==='corrupta') }; }")
    res['ia'] = {'ok': ia4['c'] and ia4['f'] == 4 and ia4['largo'] and not ia7['c'] and ia7['f'] == 4 and ia7['mazo'], 'ia4': ia4, 'ia7': ia7}
    res['errores_local'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()
    # ── B) en línea: el invitado se libra de la Corrupta desde su móvil ──
    srv = FBServer()
    def abrir(uid):
        bb, page, lg = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 844, 390, True)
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
    A.wait_for_timeout(1200)
    # la IA del anfitrión, quieta antes de tocar el turno (si no, su jugada a medias sigue con la mano del invitado)
    espera(H, "()=>!IA8.ocupado && !G._flujo && !_uiResolve && !Object.keys(RED.esperas).length", 30000); H.evaluate("()=>{ IA8.ocupado=true; }")
    H.evaluate(DAR, [1, 6]); H.evaluate("()=>{ G.turn=1; G.robado=true; G.prepCerrada=true; G.discardMode=false; G.attackMode=false; render(); }")
    espera(A, "()=>G.turn===1 && G.players[1].hand.some(c=>c.tipo_carta==='corrupta') && G.players[1].ferlaner===6")
    A.wait_for_timeout(500); A.evaluate("()=>render()")
    boton = A.evaluate("()=>{ const b=[...document.querySelectorAll('#ab button')].find(x=>/Corrupta/.test(x.textContent)); return b ? !b.disabled : null; }")
    H.evaluate("()=>{ IA8.ocupado=false; }")   # el anfitrión atiende las jugadas del invitado
    A.evaluate("()=>[...document.querySelectorAll('#ab button')].find(x=>/Corrupta/.test(x.textContent)).click()")
    espera(A, "()=>RED.rpcAbierto && document.querySelector('#modal') && /Pagas 3 fichas Ferlaner/.test(document.querySelector('#modal').innerText)")
    A.screenshot(path='/tmp/v33/pregunta_invitado.png')
    A.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>/Pagar 3/.test(b.textContent)).click()")
    espera(H, "()=>!hasCorrupta(1) && G.players[1].ferlaner===3")
    espera(A, "()=>!G.players[1].hand.some(c=>c.tipo_carta==='corrupta') && G.players[1].ferlaner===3")
    hh = H.evaluate("()=>({ mazo: G.deck.some(x=>x.tipo_carta==='corrupta'), f: G.players[1].ferlaner })")
    # fuera de su turno no puede
    H.evaluate(DAR, [1, 6]); H.evaluate("()=>{ G.turn=0; render(); }"); espera(A, "()=>G.turn===0 && G.players[1].ferlaner===6")
    A.evaluate("()=>{ librarseCorrupta(); }"); H.wait_for_timeout(1500)
    fuera = H.evaluate("()=>hasCorrupta(1) && G.players[1].ferlaner===6")
    res['en_linea'] = {'ok': boton is True and hh['mazo'] and hh['f'] == 3 and fuera, 'boton': boton, 'h': hh, 'fuera_de_turno': fuera}
    errs = [l[:220] for l in lH + lA if 'PAGEERROR' in l]
    res['errores_red'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
