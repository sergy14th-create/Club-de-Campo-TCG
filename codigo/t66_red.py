"""v25 · Multijugador en línea con un Firebase de mentira compartido: un anfitrión y un invitado en dos páginas.
Sala → empezar → vistas sin cartas ajenas → ventanas y minijuegos en el móvil del invitado → chat → jugadas del invitado.
Uso: python3 t25_red.py [rapido]"""
import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer

TS = 'tweenspeed=1'   # ritmo real: los minijuegos de una persona se juegan de verdad
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception as e:
        print('ESPERA FALLA:', js[:160]); raise

def abrir(p, srv, uid, w=844, h=390):
    b, page, logs = open_page(p, f'club_de_campo_v66_ligero.html?{TS}&seed=5', w, h, True)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
    return b, page, logs

with sync_playwright() as p:
    srv = FBServer()
    bH, H, logH = abrir(p, srv, 'uAnf')
    bA, A, logA = abrir(p, srv, 'uInv')
    # ── sala ──
    H.evaluate("()=>{ M7.ir('multi'); }"); H.wait_for_timeout(300)
    menu = H.evaluate("()=>M7.el().innerText.slice(0,900)")
    res['menu_multi'] = {'ok': 'Crear sala privada' in menu and 'Próximamente' in menu.split('Crear sala privada')[0], 'txt': menu[:300]}
    # sin las reglas nuevas en Firebase: aviso claro
    H.evaluate("""async()=>{ await listo25(); const r0=EL24.db.ref; window.__r0=r0; EL24.db.ref=p=>{ const r=r0(p); if (String(p).startsWith('salas')) { r.set=()=>Promise.reject(Object.assign(new Error('PERMISSION_DENIED: Permission denied'),{code:'PERMISSION_DENIED'})); r.once=()=>Promise.resolve({exists:()=>false,val:()=>null}); } return r; }; await RED25.crear(); EL24.db.ref=r0; }""")
    espera(H, "()=>[...document.querySelectorAll('.m7-toast')].some(t=>/reglas nuevas de las salas/.test(t.innerText))")
    res['sin_reglas'] = {'ok': H.evaluate("()=>!RED.sala")}
    H.wait_for_timeout(2500)
    H.evaluate("()=>RED25.crear()")
    espera(H, "()=>RED.sala && RED.info && RED.info.anf==='uAnf'")
    cod = H.evaluate("()=>RED.sala")
    A.evaluate("()=>M7.ir('multi')"); A.wait_for_timeout(200)
    A.fill('.r25-unir input', cod.lower()); A.click('.r25-unir button')
    espera(A, "()=>RED.sala && RED.info && Object.keys(RED.jug).length===2")
    espera(H, "()=>Object.keys(RED.jug).length===2 && RED.con.uInv")
    H.evaluate("()=>{ RED25.ia(1); RED25.per('Sergy'); }"); A.evaluate("()=>RED25.per('Laura')")
    espera(H, "()=>RED.info.ias===1 && RED.jug.uInv && RED.jug.uInv.per==='Laura'")
    H.wait_for_timeout(400)
    sala = H.evaluate("()=>M7.el().innerText")
    H.screenshot(path='/tmp/v25/sala_anf.png'); A.screenshot(path='/tmp/v25/sala_inv.png')
    res['sala'] = {'ok': cod in sala and 'IA 1' in sala and 'Empezar la partida' in sala, 'cod': cod}
    # ── empezar ──
    H.evaluate("()=>RED25.empezar()")
    espera(H, "()=>G && G._red && RED.modo==='anfitrion'")
    espera(A, "()=>RED.modo==='invitado' && G && G.players && G.humano===1", 30000)
    A.wait_for_timeout(1200)
    v = A.evaluate("""()=>({ humano:G.humano, n:G.players.length, mia:G.players[1].hand.map(c=>c.uid).join(), ajenas:G.players[0].hand.every(c=>c.tipo_carta==='oculta') && G.players[2].hand.every(c=>c.tipo_carta==='oculta'),
        mazo:G.deck.length && G.deck.every(c=>c.tipo_carta==='oculta'), as:G._red.as.map(a=>a.t).join(), per:G.personajesAsign[1].name, nombres:G.playerNames })""")
    h = H.evaluate("()=>({ mia:G.players[1].hand.map(c=>c.uid).join(), deck:G.deck.length, per0:G.personajesAsign[0].name, as:G._red.as.map(a=>a.t).join() })")
    res['vista'] = {'ok': v['humano'] == 1 and v['n'] == 3 and v['mia'] == h['mia'] and v['ajenas'] and v['mazo'] and v['as'] == 'anfitrion,remoto,ia' and v['per'] == 'Laura' and h['per0'] == 'Sergy', 'v': v, 'h': h}
    A.screenshot(path='/tmp/v25/mesa_inv.png'); H.screenshot(path='/tmp/v25/mesa_anf.png')
    # ── una ventana del invitado: devuelve el valor original (aunque sea un objeto) ──
    H.evaluate("()=>{ window.__r=undefined; conDueno(1, ()=>ui.opcion({ titulo:'¿Cuál?', emoji:'❓', opciones:[{label:'Uno', value:{x:1}},{label:'Dos', value:{x:2}}] })).then(v=>window.__r=v); }")
    espera(A, "()=>RED.rpcAbierto && document.querySelector('#modal') && /¿Cuál\\?/.test(document.querySelector('#modal').innerText)")
    A.screenshot(path='/tmp/v25/rpc_inv.png')
    A.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>b.textContent.trim()==='Dos').click()")
    espera(H, "()=>window.__r!==undefined")
    res['rpc_opcion'] = {'ok': H.evaluate("()=>window.__r && window.__r.x===2")}
    # ── una tirada del anfitrión: el invitado la ve en un cartel ──
    H.evaluate("()=>{ window.__t=undefined; conDueno(0, ()=>ui.tirada({ titulo:'Moneda de prueba', emoji:'🪙', tipo:'moneda', resultados:[true,false] })).then(v=>window.__t=v); }")
    espera(A, "()=>{ const c=document.getElementById('c25'); return c && c.classList.contains('ver') && /Moneda de prueba/.test(c.innerText); }")
    A.screenshot(path='/tmp/v25/cartel_inv.png')
    H.evaluate("()=>{ if (_uiResolve) _uiPick(true); }")
    res['cartel'] = {'ok': True}
    # ── un minijuego de una persona: el número del Vidente lo apunta el invitado en su móvil ──
    H.evaluate("()=>{ window.__n=undefined; _numero23(1, 'Apunta un número', 'Del 1 al 10').then(v=>window.__n=v); }")
    espera(A, "()=>document.querySelector('#rt23 .rt23-nums button')")
    A.evaluate("()=>[...document.querySelectorAll('#rt23 .rt23-nums button')].find(b=>b.textContent.trim()==='7').click()")
    espera(H, "()=>window.__n!==undefined")
    res['minijuego'] = {'ok': H.evaluate("()=>window.__n") == 7}
    # ── chat: lo que dice el invitado llega a la mesa y lo que dice el anfitrión, al invitado ──
    A.evaluate("()=>M10.decir(G.humano, '¡Hola mesa!')")
    espera(H, "()=>(G._chat||[]).some(m=>m.p===1 && m.x==='¡Hola mesa!')")
    H.evaluate("()=>M10.decir(0, 'Bienvenida')")
    espera(A, "()=>[...document.querySelectorAll('.m10-burbuja')].some(b=>/Bienvenida/.test(b.innerText))")
    res['chat'] = {'ok': True}
    # ── el invitado juega su turno: le damos el turno y roba, pone criatura y pasa ──
    H.evaluate("()=>{ G.turn=1; G.robado=false; G.prepCerrada=false; render(); }")
    espera(A, "()=>G.turn===1 && G.humano===1 && !G.robado")
    n0 = H.evaluate("()=>G.players[1].hand.length")
    cri = A.evaluate("()=>{ const c=G.players[1].hand.find(c=>['criatura','legendaria'].includes(c.tipo_carta)); return c?c.uid:null; }")
    if cri:
        A.evaluate(f"()=>{{ selUID='{cri}'; G.selected='{cri}'; playCardBanca(); }}")
        try: espera(H, f"()=>G.players[1].puesto && G.players[1].puesto.uid==='{cri}'")
        except Exception:
            print('HOST', H.evaluate("()=>JSON.stringify({ turn:G.turn, flujo:G._flujo, ocup:IA8.ocupado, robado:G.robado, prep:G.prepCerrada, puesto:G.players[1].puesto&&G.players[1].puesto.uid, mano1:G.players[1].hand.map(c=>c.uid+':'+c.tipo_carta), fase:G.phase, disc:G.discardMode, combate:!!G.combate, modal:(document.querySelector('#modal')||{}).className, libre: (typeof libre25==='function')?libre25():'?' })"))
            print('INV', A.evaluate("()=>JSON.stringify({ turn:G.turn, puesto:G.players[1].puesto&&G.players[1].puesto.uid, robado:G.robado, prep:G.prepCerrada, mano1:G.players[1].hand.map(c=>c.uid+':'+c.tipo_carta), modal:(document.querySelector('#modal')||{}).className, modalTxt:((document.querySelector('#modal')||{}).innerText||'').slice(0,200) })"))
            print('LOGH', '\n'.join(l[:200] for l in logH[-25:])); print('LOGA', '\n'.join(l[:200] for l in logA[-25:]))
            raise
        espera(A, f"()=>G.players[1].puesto && G.players[1].puesto.uid==='{cri}'")
    A.evaluate("()=>doRobar()")
    espera(H, "()=>G.robado===true")
    espera(A, "()=>G.robado===true")
    A.evaluate("()=>endTurn()")
    espera(H, "()=>G.turn!==1 || G.discardMode", 15000)
    res['turno_invitado'] = {'ok': H.evaluate("()=>G.turn!==1 || G.discardMode"), 'robo': n0, 'criatura': cri}
    # ── no puede jugar fuera de su turno ──
    H.evaluate("()=>{ G.turn=0; G.robado=false; render(); }")
    espera(A, "()=>G.turn===0")
    A.evaluate("()=>doRobar()"); H.wait_for_timeout(1200)
    res['fuera_de_turno'] = {'ok': H.evaluate("()=>G.robado===false && G.turn===0")}
    res['errores'] = {'ok': not [l for l in logH + logA if 'PAGEERROR' in l], 'H': [l[:220] for l in logH if 'PAGEERROR' in l][:5], 'A': [l[:220] for l in logA if 'PAGEERROR' in l][:5]}
    bH.close(); bA.close()

for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
