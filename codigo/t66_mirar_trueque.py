"""v26 · Mirar cartas en el turno de otro (contra la IA) e intercambio en directo entre dos móviles (Firebase de mentira).
Uso: python3 t26_mirar_trueque.py"""
import json
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:180]); raise
def abrir(p, srv, uid, w=390, h=844):
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=8', w, h, True)
    if srv: srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    return b, page, logs
with sync_playwright() as p:
    # ── A) contra la IA: en el turno de la IA se puede mirar todo, pero no jugar ──
    b, P, lP = abrir(p, None, None, 844, 390)
    P.evaluate("()=>{ partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    espera(P, "()=>G && G.modo==='ia' && G.players")
    espera(P, "()=>!IA8.ocupado && !G._flujo", 30000)
    P.evaluate("()=>{ IA8.ocupado=true; closePoster(); G.turn=1; G.robado=true; render(); }")   # turno de la IA (quieta mientras se mira)
    P.wait_for_timeout(1500)
    P.evaluate("()=>{ IA8.ocupado=true; closePoster(); G.turn=1; G.robado=true; render(); }")   # por si una jugada de antes de congelar pasó el turno
    espera(P, "()=>G.turn===1")
    pos = P.evaluate("""()=>{ buildCards(); const e=handClickable.filter(c=>c.pid===G.humano).pop(); cam.updateMatrixWorld(); const v=e.mesh.getWorldPosition(new THREE.Vector3()).project(cam);
        return { x:(v.x+1)/2*innerWidth, y:(1-v.y)/2*innerHeight, uid:e.card.uid }; }""")
    r = P.evaluate(f"()=>{{ const r=pickAt({pos['x']},{pos['y']}); return r && r.entry && r.entry.card ? r.entry.card.uid : null; }}")
    P.evaluate(f"()=>{{ const r=pickAt({pos['x']},{pos['y']}); onClick3d(r.entry); }}")
    P.wait_for_timeout(300)
    mano = P.evaluate("()=>({ sel: selUID, ci: document.getElementById('ci').style.display, ab: document.getElementById('ab').innerText })")
    P.screenshot(path='/tmp/v26/mirar_mano.png')
    # una carta de la mesa (la criatura de la IA) y, en modo ataque de la IA, tocarla no ataca
    P.evaluate("""async()=>{ closeInfo(); const i=G.deck.findIndex(c=>c.tipo_carta==='criatura'); const c=G.deck.splice(i,1)[0]; await ponerEnPuesto(2, c, {silencioso:true}); G.attackMode=true; render(); buildCards(); }""")
    mesa = P.evaluate("""()=>{ const e=clickable.find(c=>c.card && G.players[2].puesto && c.card.uid===G.players[2].puesto.uid); if (!e) return {nada:true}; onClick3d(e);
        return { sel: selUID===G.players[2].puesto.uid, ci: document.getElementById('ci').style.display, ataque: G.attackMode, combate: !!G.combate }; }""")
    P.screenshot(path='/tmp/v26/mirar_mesa.png')
    # una jugada de la IA no le cierra lo que estaba mirando
    P.evaluate("()=>{ G.attackMode=false; closeInfo(); const c=G.players[0].hand[0]; selUID=c.uid; G.selected=c.uid; showInfo(c); window.__mio=c.uid; IA8.ocupado=false; G.robado=false; G.prepCerrada=false; }")
    P.evaluate("async()=>{ IA8.ocupado=true; try { await _iaJugar(); } finally { IA8.ocupado=false; } }")
    sigue = P.evaluate("()=>selUID===window.__mio")
    res['mirar_turno_ia'] = {'ok': r is not None and mano['sel'] == r and mano['ci'] != 'none' and 'Solo mirar' in mano['ab'] and mesa.get('sel') and mesa.get('ataque') and not mesa.get('combate') and sigue,
                             'mano': mano, 'mesa': mesa, 'sigue_mirando': sigue}
    res['errores_ia'] = {'ok': not [l for l in lP if 'PAGEERROR' in l], 'e': [l[:200] for l in lP if 'PAGEERROR' in l][:4]}
    b.close()
    # ── B) intercambio en directo entre dos móviles ──
    srv = FBServer()
    bA, A, lA = abrir(p, srv, 'uA'); bB, B, lB = abrir(p, srv, 'uB')
    # v32: se cambian cartas de cualquier tipo (aquí un hechizo, un objeto y una instantánea), no solo criaturas
    ids = A.evaluate("()=>{ const de=k=>POOL.filter(t=>tipoCartaTpl(t)===k); return [de('hechizo')[0].id, de('objeto')[0].id, de('instantanea')[0].id, de('criatura')[0].id]; }")
    X, Y, Z, CR = ids
    A.evaluate(f"()=>{{ COL.cartas={{'{X}':2,'{CR}':1}}; COL.puntos=500; colGuardar(); M7.pila=['inicio']; M7.pinta(); }}")
    B.evaluate(f"()=>{{ COL.cartas={{'{Y}':1,'{Z}':1}}; COL.puntos=400; colGuardar(); M7.pila=['inicio']; M7.pinta(); }}")
    espera(A, "()=>EL24.conectado && EL24.lista.some(x=>x.id==='uB')")
    A.evaluate("()=>{ panelEnLinea24(); }"); A.wait_for_timeout(300)
    A.evaluate("()=>[...document.querySelectorAll('#el24 .el24-acc button')].find(b=>/Intercambio/.test(b.textContent)).click()")
    espera(A, "()=>document.getElementById('tr26') && /Esperando a que/.test(document.getElementById('tr26').innerText)")
    espera(B, "()=>document.getElementById('tr26-si')")
    B.screenshot(path='/tmp/v26/trueque_aviso.png')
    B.click('#tr26-si')
    espera(B, "()=>document.getElementById('tr26') && TRQ26.d && TRQ26.d.estado==='abierto'")
    espera(A, "()=>TRQ26.d && TRQ26.d.estado==='abierto'")
    lista = A.evaluate("""()=>{ const n=()=>document.querySelectorAll('#tr26 .tr26-grid .m7-cc').length; TRQ26.eligiendo=true; TRQ26.tipo=''; pintaTrueque26(); const n0=n(), chips=[...document.querySelectorAll('#tr26 .tr26-tipo')].map(b=>b.innerText.replace(/\\s+/g,' ').trim());
      TRQ26.tipo='hechizo'; pintaTrueque26(); const n1=n(); TRQ26.tipo='criatura'; pintaTrueque26(); const n2=n(); TRQ26.tipo='objeto'; pintaTrueque26(); const n3=n(), vacio=/No tienes cartas de este tipo/.test(document.getElementById('tr26').innerText);
      TRQ26.tipo=''; pintaTrueque26(); return {n0,n1,n2,n3,vacio,chips}; }""")
    A.wait_for_timeout(600); A.screenshot(path='/tmp/v26/trueque_lista.png')
    res['lista_todas'] = {'ok': lista['n0'] == 2 and lista['n1'] == 1 and lista['n2'] == 1 and lista['n3'] == 0 and lista['vacio'] and lista['chips'][:5] == ['Todas 2', 'Criaturas 1', 'Hechizos 1', 'Instantáneas 0', 'Objetos 0'], **lista}
    A.evaluate("()=>{ TRQ26.eligiendo=false; pintaTrueque26(); }")
    A.evaluate(f"()=>TRQ26.elegir('{X}')"); B.evaluate(f"()=>TRQ26.elegir('{Z}')")
    espera(A, f"()=>TRQ26.d.of && TRQ26.d.of.uB==='{Z}' && TRQ26.d.of.uA==='{X}'")
    espera(B, f"()=>TRQ26.d.of && TRQ26.d.of.uA==='{X}'")
    # A acepta y B cambia de carta: la aceptación de A se borra
    A.evaluate("()=>TRQ26.aceptar()"); espera(B, "()=>TRQ26.d.ok && TRQ26.d.ok.uA")
    B.evaluate(f"()=>TRQ26.elegir('{Y}')")
    espera(A, f"()=>TRQ26.d.of.uB==='{Y}' && !(TRQ26.d.ok && TRQ26.d.ok.uA)")
    A.wait_for_timeout(500)
    A.screenshot(path='/tmp/v26/trueque_mesa.png')
    txtA = A.evaluate("()=>document.getElementById('tr26').innerText")
    A.evaluate("()=>TRQ26.aceptar()"); B.evaluate("()=>TRQ26.aceptar()")
    espera(A, "()=>document.getElementById('tr26-anim')"); espera(B, "()=>document.getElementById('tr26-anim')")
    for i, ms in enumerate([700, 1500, 1500, 2300]):
        A.wait_for_timeout(ms); A.screenshot(path=f'/tmp/v26/anim_{i}.png')
    ca = A.evaluate(f"()=>({{ x: COL.cartas['{X}']||0, y: COL.cartas['{Y}']||0, p: COL.puntos, hist: (COL.trueques&&COL.trueques.historial||[])[0] }})")
    cb = B.evaluate(f"()=>({{ x: COL.cartas['{X}']||0, y: COL.cartas['{Y}']||0, z: COL.cartas['{Z}']||0, p: COL.puntos }})")
    tasas = A.evaluate(f"()=>[_tasa17('{X}'), _tasa17('{Y}')]")
    res['trueque'] = {'ok': ca['x'] == 1 and ca['y'] == 1 and ca['p'] == 500 - tasas[1] and cb['x'] == 1 and cb['y'] == 0 and cb['z'] == 1 and cb['p'] == 400 - tasas[0]
                      and 'Te cuesta' in txtA and 'le cuesta' in txtA, 'A': ca, 'B': cb, 'tasas': tasas}
    espera(A, "()=>!TRQ26.id", 15000); espera(B, "()=>!TRQ26.id", 15000)
    A.wait_for_timeout(1500)
    res['limpio'] = {'ok': srv.leer('intercambios') in (None, {}), 'quedan': srv.leer('intercambios')}
    # ── C) la otra persona dice «Ahora no» ──
    A.evaluate("()=>{ const a=document.getElementById('tr26-anim'); if (a) a.remove(); }"); B.evaluate("()=>{ const a=document.getElementById('tr26-anim'); if (a) a.remove(); }")
    A.evaluate("()=>solicitud24('intercambio','uB')")
    espera(B, "()=>document.getElementById('tr26-no')"); B.click('#tr26-no')
    espera(A, "()=>!document.getElementById('tr26') && [...document.querySelectorAll('.m7-toast')].some(t=>/no puede ahora/.test(t.innerText))")
    res['ahora_no'] = {'ok': True}
    errs = [l[:220] for l in lA + lB if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    bA.close(); bB.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
