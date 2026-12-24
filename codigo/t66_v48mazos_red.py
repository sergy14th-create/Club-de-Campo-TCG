"""v48 · En línea (Firebase de mentira): en la sala, el anfitrión elige «Cada uno con su mazo»; cada persona juega con el
suyo, la IA con uno al azar, y en el móvil del invitado no se ven los mazos de los demás. Uso: python3 t48_mazos_red.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
os.makedirs('/tmp/v48', exist_ok=True)
res = {}


def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160]); raise


MAZO = """(n)=>{ const ids = mazoAzar48(); const c = {}; ids.forEach(k => c[k] = (c[k] || 0) + 1); Object.keys(c).forEach(k => COL.cartas[k] = 2);
  COL.mazos = [{ id: 'mz' + n, nombre: n, cartas: c }]; COL.mazoActivo = 'mz' + n; colGuardar(); return ids.slice().sort(); }"""


def abrir(p, srv, uid):
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 400, 820, True)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }")
    return b, page, logs


with sync_playwright() as p:
    srv = FBServer()
    bH, H, logH = abrir(p, srv, 'uAnf')
    bA, A, logA = abrir(p, srv, 'uInv')
    idsH = H.evaluate(MAZO, 'Mazo de la mesa'); idsA = A.evaluate(MAZO, 'Mazo del invitado')
    H.evaluate("()=>{ M7.ir('multi'); }"); H.wait_for_timeout(300)
    multi = H.evaluate("()=>M7.el().innerText")
    H.evaluate("()=>RED25.crear()")
    espera(H, "()=>RED.sala && RED.info && RED.info.anf==='uAnf'")
    cod = H.evaluate("()=>RED.sala")
    A.evaluate("()=>M7.ir('multi')"); A.wait_for_timeout(200)
    A.fill('.r25-unir input', cod.lower()); A.click('.r25-unir button')
    espera(H, "()=>Object.keys(RED.jug).length===2 && RED.con.uInv")
    H.evaluate("()=>{ RED25.ia(1); RED25.per('Sergy'); RED25.mazo('propio'); }"); A.evaluate("()=>RED25.per('Laura')")
    espera(H, "()=>RED.info.mazo==='propio' && RED.info.ias===1")
    espera(A, "()=>RED.info && RED.info.mazo==='propio'")
    A.evaluate("()=>M7.pinta()"); H.evaluate("()=>M7.pinta()")
    espera(H, "()=>RED.jug.uInv && RED.jug.uInv.mzn==='Mazo del invitado' && RED.jug.uAnf && RED.jug.uAnf.mzn==='Mazo de la mesa'", 15000)
    H.evaluate("()=>M7.pinta()"); A.evaluate("()=>M7.pinta()"); H.wait_for_timeout(400)
    sala = {'H': H.evaluate("()=>M7.el().innerText.replace(/\\s+/g,' ')"), 'A': A.evaluate("()=>M7.el().innerText.replace(/\\s+/g,' ')")}
    A.screenshot(path='/tmp/v48/sala_invitado.png'); H.screenshot(path='/tmp/v48/sala_anfitrion.png')
    res['sala'] = {'ok': 'Cada uno con su mazo' in sala['H'] and 'Los mazos' in sala['H'] and 'Mazo del invitado' in sala['H'] and 'Mazo de la mesa' in sala['H']
                   and 'cada uno con su mazo' in sala['A'] and 'Tu mazo' in sala['A'] and 'anfitrión elige si se juega con el mazo general o cada uno con el suyo' in multi,
                   'H': sala['H'][sala['H'].find('Los mazos'):][:200], 'A': sala['A'][sala['A'].find('La mesa'):][:160]}

    # ── empezar: cada uno con su mazo ──
    H.evaluate("()=>RED25.empezar()")
    espera(H, "()=>G && G._red && RED.modo==='anfitrion' && G.mazos")
    espera(A, "()=>RED.modo==='invitado' && G && G.players && G.humano===1", 30000)
    A.wait_for_timeout(1500)
    norm = "(i)=>G.mazos[i].concat(G.players[i].hand).filter(c=>TPL_POR_ID[c.id] && !c.red).map(c=>c.id).sort()"
    h = H.evaluate(f"""()=>{{ const norm = {norm}; return {{ as: G._red.as.map(a=>a.t), n0: norm(0), n1: norm(1), ia: reglasOk48(norm(2)), nombres: G.mazoNombres, modo: G.mazoModo, tam: G.mazos.map(m=>m.length), manos: G.players.map(p=>p.hand.length) }}; }}""")
    v = A.evaluate("""()=>({ mazos: (G.mazos||[]).map(m=>m.length), ocultos: (G.mazos||[]).every(m=>m.every(c=>c.tipo_carta==='oculta')), deck: G.deck.every(c=>c.tipo_carta==='oculta'), mia: G.players[1].hand.every(c=>c.tipo_carta!=='oculta'), ajenas: G.players[0].hand.every(c=>c.tipo_carta==='oculta') })""")
    res['cada_uno_el_suyo'] = {'ok': h['modo'] == 'individual' and h['n0'] == idsH and h['n1'] == idsA and h['ia'] and h['nombres'] == ['Mazo de la mesa', 'Mazo del invitado', None]
                               and h['manos'] == [6, 6, 6] and v['mazos'] == h['tam'] and v['ocultos'] and v['deck'] and v['mia'] and v['ajenas'], 'anfitrion': {k: h[k] for k in ['as', 'nombres', 'tam', 'manos']}, 'invitado': v}

    # ── el invitado roba en su turno: sale de su mazo ──
    H.evaluate("()=>{ G.turn = 1; mazoActivo48(1); G.robado = false; G.discardMode = false; G._flujo = false; IA8.ocupado = false; RED.forzar = true; render(); }")
    antes = H.evaluate("()=>G.mazos.map(m=>m.length)")
    A.wait_for_timeout(1500)
    A.evaluate("()=>doRobar()")
    try: espera(H, f"()=>G.mazos[1].length < {antes[1]}", 15000); ok_r = True
    except Exception: ok_r = False
    tras = H.evaluate("()=>G.mazos.map(m=>m.length)")
    res['robo_del_invitado'] = {'ok': ok_r and tras[0] == antes[0] and tras[2] == antes[2] and tras[1] in (antes[1] - 1, antes[1] - 2), 'antes': antes, 'tras': tras}

    errs = [l[:200] for l in logH + logA if 'PAGEERROR' in l or 'mazos48' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
print(json.dumps(res, ensure_ascii=False, indent=1)[:6000])
print('TODO OK' if all(v.get('ok') for v in res.values()) else 'FALLOS: ' + ', '.join(k for k, v in res.items() if not v.get('ok')))
