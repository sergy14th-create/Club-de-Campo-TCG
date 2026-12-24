"""v25 · Multijugador en línea, casos difíciles (Firebase de mentira, tres móviles: anfitrión y dos invitados).
Invitación desde «en línea» · combate entre dos invitados (los dos pulsan «¡Al combate!») · un invitado se va y vuelve ·
el anfitrión pausa y reanuda · un invitado se desconecta y juega la IA por él.  Uso: python3 t25_red2.py"""
import json
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:180]); raise
def abrir(p, srv, uid):
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=21', 844, 390, True)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
    return b, page, logs
with sync_playwright() as p:
    srv = FBServer()
    bH, H, lH = abrir(p, srv, 'uAnf'); bA, A, lA = abrir(p, srv, 'uA'); bB, B, lB = abrir(p, srv, 'uB')
    for pg in (H, A, B): espera(pg, "()=>EL24.conectado")
    # ── sala + invitación desde la lista de «en línea» ──
    H.evaluate("()=>RED25.crear()"); espera(H, "()=>RED.sala && RED.info")
    cod = H.evaluate("()=>RED.sala"); A.evaluate(f"()=>RED25.unirse('{cod}')")
    espera(H, "()=>EL24.lista.some(x=>x.id==='uB')")
    H.evaluate("()=>solicitud24('partida','uB')")
    espera(B, "()=>document.getElementById('r25-si')")
    B.screenshot(path='/tmp/v25/invitacion.png')
    B.click('#r25-si')
    espera(H, "()=>RED.jug.uA && RED.jug.uB && RED.con.uA && RED.con.uB")
    res['invitacion'] = {'ok': B.evaluate("()=>RED.sala") == cod}
    H.evaluate("()=>RED25.empezar()")
    espera(A, "()=>RED.modo==='invitado' && G.players && G.humano===1", 30000); espera(B, "()=>RED.modo==='invitado' && G.players && G.humano===2", 30000)
    res['tres_moviles'] = {'ok': H.evaluate("()=>G._red.as.map(a=>a.t).join()") == 'anfitrion,remoto,remoto'}
    # ── combate entre los dos invitados: hace falta que los dos lo lancen ──
    H.evaluate("""async()=>{ const take=()=>{ const i=G.deck.findIndex(c=>c.tipo_carta==='criatura' && !c.hab); return G.deck.splice(i,1)[0]; };
      [1,2].forEach(i=>{ G.players[i].hand=G.players[i].hand.filter(c=>c.tipo_carta!=='instantanea'); });
      if (!G.players[1].puesto) await ponerEnPuesto(1, take(), {silencioso:true}); if (!G.players[2].puesto) await ponerEnPuesto(2, take(), {silencioso:true});
      G.turn=1; G.round=4; G.phase=3; G.robado=true; G.prepCerrada=true; G.attackMode=false; G._escudos=[]; G._pactos=[]; render(); }""")
    espera(A, "()=>G.turn===1 && G.robado && G.players[2].puesto")
    A.evaluate("()=>doAtacar()"); espera(A, "()=>G.attackMode")
    A.evaluate("()=>attackTarget(2)")
    espera(H, "()=>G.combate && G.combate.atk===1 && G.combate.def===2")
    espera(A, "()=>document.getElementById('overlay').style.display==='flex' && document.querySelector('#modal .duel')")
    espera(B, "()=>document.getElementById('overlay').style.display==='flex' && document.querySelector('#modal .duel')")
    H.wait_for_timeout(500)
    btnH = H.evaluate("()=>{ const b=[...document.querySelectorAll('#modal button')].find(x=>/confirmarCombate/.test(x.getAttribute('onclick')||'')); return b ? [b.disabled, b.textContent] : null; }")
    A.screenshot(path='/tmp/v25/duelo_atk.png')
    A.evaluate("()=>[...document.querySelectorAll('#modal button')].find(x=>/confirmarCombate/.test(x.getAttribute('onclick')||'')).click()")
    espera(A, "()=>/Esperando a/.test(document.getElementById('modal').innerText)")
    A.screenshot(path='/tmp/v25/duelo_espera.png')
    H.wait_for_timeout(800)
    sigue = H.evaluate("()=>!!G.combate")
    B.evaluate("()=>[...document.querySelectorAll('#modal button')].find(x=>/confirmarCombate/.test(x.getAttribute('onclick')||'')).click()")
    espera(H, "()=>!G.combate", 30000)
    espera(B, "()=>!G.combate", 30000)
    res['combate_dos_invitados'] = {'ok': sigue and btnH and btnH[0] and 'Combate entre' in btnH[1], 'anfitrion': btnH}
    # ── un invitado se va: juega la IA; vuelve: recupera su sitio ──
    B.evaluate("()=>RED25.irse()")
    espera(H, "()=>G._red.as[2].t==='ia'")
    res['se_va'] = {'ok': H.evaluate("()=>G.logs.some(l=>/La IA juega por/.test(l.msg))")}
    B.evaluate("()=>{ M7.ir('multi'); }"); B.wait_for_timeout(300)
    ticket = B.evaluate("()=>M7.el().innerText.includes('Volver a la sala')")
    B.evaluate("()=>RED25.volver()")
    espera(H, "()=>G._red.as[2].t==='remoto'", 30000)
    espera(B, "()=>RED.modo==='invitado' && G.players && G.humano===2", 30000)
    res['vuelve'] = {'ok': ticket and H.evaluate("()=>G.logs.some(l=>/vuelve a jugar desde su móvil/.test(l.msg))"), 'ticket': ticket}
    # ── el anfitrión pausa y reanuda ──
    H.evaluate("()=>{ if (_uiResolve) _uiPick(null); closePoster(); G.combate=null; G._flujo=false; G.turn=0; G.robado=false; G.prepCerrada=false; render(); }")
    H.wait_for_timeout(600)
    H.evaluate("()=>RED25.pausar()")
    espera(A, "()=>{ const e=document.getElementById('r25-espera'); return e && /ha salido/.test(e.innerText); }")
    A.screenshot(path='/tmp/v25/pausa_inv.png')
    H.evaluate("()=>M7.ir('multi')"); H.wait_for_timeout(300)
    tk = H.evaluate("()=>M7.el().innerText.includes('Continuar la partida en línea')")
    H.evaluate("()=>RED25.continuar()")
    espera(H, "()=>RED.modo==='anfitrion' && G.players && G._red")
    espera(A, "()=>!document.getElementById('r25-espera') && RED.vistaH && G.players", 30000)
    H.evaluate("()=>{ G.turn=1; G.robado=false; G.prepCerrada=false; render(); }")
    espera(A, "()=>G.turn===1")
    A.evaluate("()=>doRobar()")
    try: espera(H, "()=>RED.vistas.size>=1 && !RED.cola.length && !RED.procesando")   # la jugada del invitado llega a la mesa reanudada
    except Exception:
        print('DIAG H', H.evaluate("()=>({cola:RED.cola.length, proc:RED.procesando, esp:Object.keys(RED.esperas), ui:!!_uiResolve, fl:G._flujo, oc:IA8.ocupado, battle: typeof BATTLE!=='undefined' && BATTLE.on, turn:G.turn, as:G._red.as.map(a=>a.t), vistas:RED.vistas.size, logs:G.logs.slice(-5).map(l=>l.msg)})"))
        print('DIAG A', A.evaluate("()=>({modo:RED.modo, turn:G.turn, h:G.humano, acc:RED.accSeq, sala:RED.sala})"))
        print('DIAG srv', json.dumps(srv.leer('salas/' + cod + '/acc'))[:300], json.dumps(srv.leer('salas/' + cod + '/info'))[:200])
        raise
    res['pausa_y_sigue'] = {'ok': tk, 'ticket': tk}
    # ── un invitado pierde la conexión: el anfitrión puede pasarle el sitio a la IA ──
    srv.desconectar('uA')
    H.evaluate("()=>{ G.turn=1; G.robado=false; render(); }")
    espera(H, "()=>{ const e=document.getElementById('r25-espera'); return e && /desconectado/.test(e.innerText) && e.querySelector('button'); }")
    H.screenshot(path='/tmp/v25/desconectado_anf.png')
    H.evaluate("()=>document.querySelector('#r25-espera button').click()")
    espera(H, "()=>G._red.as[1].t==='ia'")
    espera(H, "()=>G.turn!==1", 30000)
    res['desconexion'] = {'ok': True}
    errs = [l[:240] for l in lH + lA + lB if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:6]}
    for b in (bH, bA, bB): b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:400])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
