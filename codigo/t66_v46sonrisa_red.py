"""v46 · El minijuego de Super Eli en línea (Firebase de mentira): cada persona juega en su móvil a la vez, la IA se ve
moverse en el del invitado, y los dos ven el veredicto. Uso: python3 t46_sonrisa_red.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer

os.makedirs('/tmp/v46', exist_ok=True)
res = {}


def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160]); raise


def abrir(p, srv, uid, w=400, h=820):
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', w, h, True)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
    return b, page, logs


def desliza(P, x, y0, y1):
    P.mouse.move(x, y0); P.mouse.down(); P.mouse.move(x, y1, steps=3); P.mouse.up()


with sync_playwright() as p:
    srv = FBServer()
    bH, H, logH = abrir(p, srv, 'uAnf')
    bA, A, logA = abrir(p, srv, 'uInv', 844, 390)   # el invitado, en horizontal
    H.evaluate("()=>{ M7.ir('multi'); }"); H.wait_for_timeout(300)
    H.evaluate("()=>RED25.crear()")
    espera(H, "()=>RED.sala && RED.info && RED.info.anf==='uAnf'")
    cod = H.evaluate("()=>RED.sala")
    A.evaluate("()=>M7.ir('multi')"); A.wait_for_timeout(200)
    A.fill('.r25-unir input', cod.lower()); A.click('.r25-unir button')
    espera(H, "()=>Object.keys(RED.jug).length===2 && RED.con.uInv")
    H.evaluate("()=>{ RED25.ia(1); RED25.per('Sergy'); }"); A.evaluate("()=>RED25.per('Laura')")
    espera(H, "()=>RED.info.ias===1 && RED.jug.uInv && RED.jug.uInv.per==='Laura'")
    H.wait_for_timeout(400)
    H.evaluate("()=>RED25.empezar()")
    espera(H, "()=>G && G._red && RED.modo==='anfitrion'")
    espera(A, "()=>RED.modo==='invitado' && G && G.players && G.humano===1", 30000)
    A.wait_for_timeout(1000)

    # ── tú (la mesa) atacas con Super Eli al invitado: los dos jugáis a la vez, cada uno en su móvil ──
    H.evaluate("()=>{ closePoster(); window._r46=null; duelSonrisa46(0, 1).then(r=>window._r46=r); }")
    espera(H, "()=>document.querySelector('#rt23.rt23-sonrisa')")
    espera(A, "()=>document.querySelector('#rt23.rt23-sonrisa')", 15000)
    lados = {'H': H.evaluate("()=>[...document.querySelectorAll('.s46-lado')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())"),
             'A': A.evaluate("()=>[...document.querySelectorAll('.s46-lado')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())")}
    espera(H, "()=>{ const S=document.getElementById('rt23')._sonrisa; window._S=S; return S && S.t>=0.2; }")
    espera(A, "()=>{ const S=document.getElementById('rt23')._sonrisa; window._S=S; return S && S.t>=0.2; }")
    for k in range(5): desliza(H, 200, 720, 470); H.wait_for_timeout(80)
    for k in range(3): desliza(A, 420, 360, 200); A.wait_for_timeout(80)
    A.wait_for_timeout(300); A.screenshot(path='/tmp/v46/red_invitado_juega.png')
    espera(H, "()=>document.querySelector('.s46-ver')", 25000)
    espera(A, "()=>document.querySelector('.s46-ver')", 25000)
    A.wait_for_timeout(400); A.screenshot(path='/tmp/v46/red_invitado_veredicto.png')
    ver = {'H': H.evaluate("()=>document.querySelector('.s46-ver').innerText.replace(/\\s+/g,' ')"), 'A': A.evaluate("()=>document.querySelector('.s46-ver').innerText.replace(/\\s+/g,' ')")}
    H.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    A.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    espera(H, "()=>window._r46!==null", 15000)
    r1 = H.evaluate("()=>window._r46")
    nH = H.evaluate("()=>window._S.n.slice()"); nA = A.evaluate("()=>window._S.n.slice()")
    gana1 = r1['a'] > r1['b']
    A.wait_for_timeout(600)
    queda = {'H': H.evaluate("()=>!!document.getElementById('rt23')"), 'A': A.evaluate("()=>!!document.getElementById('rt23')"), 'esperas': H.evaluate("()=>Object.keys(RED.esperas).length")}
    res['mesa_contra_invitado'] = {'ok': r1 == {'a': nH[0], 'b': nA[1]} and nH[0] >= 5 and nA[1] >= 3 and 'Tú' in lados['H'][0] and 'su móvil' in lados['H'][1] and 'su móvil' in lados['A'][0] and 'Tú' in lados['A'][1]
        and '(tú)' in ver['A'] and all(('Super Eli suma +2' in v) == gana1 for v in ver.values()) and all(f"🍕 {r1['a']}" in v and f"🍕 {r1['b']}" in v for v in ver.values())
        and not queda['H'] and not queda['A'] and queda['esperas'] == 0, 'r': r1, 'n': [nH, nA], 'lados': lados, 'ver': ver, 'queda': queda}

    # ── la IA (asiento 2) ataca con Super Eli al invitado: él juega en su móvil viendo moverse a la IA; la mesa solo mira ──
    H.evaluate("()=>{ window.__forzar23={ sonrisaIA: 30 }; window._r46=null; duelSonrisa46(2, 1).then(r=>window._r46=r); }")
    espera(A, "()=>document.querySelector('#rt23.rt23-sonrisa')", 15000)
    hostJuega = H.evaluate("()=>!!document.querySelector('#rt23.rt23-sonrisa')")
    espera(A, "()=>{ const S=document.getElementById('rt23')._sonrisa; window._S=S; return S && S.t>=4; }", 15000)
    A.screenshot(path='/tmp/v46/red_invitado_contra_ia.png')
    ia_mueve = A.evaluate("()=>document.getElementById('rt23')._sonrisa.n[0]")
    for k in range(9): desliza(A, 420, 360, 200); A.wait_for_timeout(80)
    espera(A, "()=>document.querySelector('.s46-ver')", 25000)
    espera(H, "()=>document.querySelector('.s46-ver')", 25000)
    mesa_ver = H.evaluate("()=>({ txt: document.querySelector('.s46-ver').innerText.replace(/\\s+/g,' '), boton: !!document.querySelector('.s46-ver .rt23-btn') })")
    A.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    espera(H, "()=>window._r46!==null", 15000)
    r2 = H.evaluate("()=>{ window.__forzar23=null; return window._r46; }")
    nA2 = A.evaluate("()=>window._S.n.slice()")
    res['ia_contra_invitado'] = {'ok': r2 == {'a': 30, 'b': nA2[1]} and nA2[0] == 30 and nA2[1] >= 9 and not hostJuega and 0 < ia_mueve <= 30 and not mesa_ver['boton']
                                 and ('no suma nada' in mesa_ver['txt']) == (r2['b'] >= 30),
                                 'r': r2, 'n': nA2, 'ia_a_mitad': ia_mueve, 'mesa': mesa_ver}

    # ── si el invitado se va a mitad, contesta la IA y nadie se queda esperando ──
    H.evaluate("()=>{ window.__forzar23={ sonrisaIA: 25 }; window._r46=null; duelSonrisa46(0, 1).then(r=>window._r46=r); }")
    espera(A, "()=>document.querySelector('#rt23.rt23-sonrisa')", 15000)
    H.evaluate("()=>{ const uid=G._red.as[1].uid; tomarIA25(1, 'desconectado'); }")
    espera(H, "()=>document.querySelector('.s46-ver')", 30000)
    H.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    espera(H, "()=>window._r46!==null", 15000)
    r3 = H.evaluate("()=>{ window.__forzar23=null; return window._r46; }")
    res['invitado_se_va'] = {'ok': r3 is not None and r3['b'] == 25, 'r': r3}

    errs = [l[:200] for l in logH + logA if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
print(json.dumps(res, ensure_ascii=False, indent=1)[:6000])
print('TODO OK' if all(v.get('ok') for v in res.values()) else 'FALLOS: ' + ', '.join(k for k, v in res.items() if not v.get('ok')))
