"""v27 · Versiones: en «en línea» se ve quién tiene una versión antigua y no se le mandan intercambios ni invitaciones
que su móvil no entiende; una solicitud desconocida ya no se toma por invitación a sala. Uso: python3 t27_version.py"""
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
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=8', 390, 844, True)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); M7.pila=['inicio']; M7.pinta(); }")
    return b, page, logs
with sync_playwright() as p:
    srv = FBServer()
    bA, A, lA = abrir(p, srv, 'uA'); bB, B, lB = abrir(p, srv, 'uB')
    espera(A, "()=>EL24.conectado && EL24.lista.some(x=>x.id==='uB')")
    res['version_propia'] = {'ok': A.evaluate("()=>VERSION_JUEGO") == 'v66' and (srv.leer('presencia/uA') or {}).get('v') == 'v66', 'v': (srv.leer('presencia/uA') or {}).get('v')}
    # alguien con la versión de antes (v25/v26 decían «v24»)
    import time
    srv.poner('presencia/uViejo', {'n': 'Laura', 'ti': '', 'e': 'en el menú', 'v': 'v24', 't': int(time.time() * 1000)}); srv.v += 1
    espera(A, "()=>EL24.lista.some(x=>x.id==='uViejo')")
    A.evaluate("()=>panelEnLinea24()"); A.wait_for_timeout(300)
    lista = A.evaluate("()=>[...document.querySelectorAll('#el24 li')].map(l=>l.innerText.replace(/\\s+/g,' '))")
    A.screenshot(path='/tmp/v27/lista.png')
    A.evaluate("()=>solicitud24('intercambio','uViejo')"); A.wait_for_timeout(600)
    aviso = A.evaluate("()=>document.getElementById('modal').innerText") if A.evaluate("()=>!document.getElementById('el24') && document.getElementById('overlay').style.display==='flex'") else ''
    A.screenshot(path='/tmp/v27/aviso_vieja.png')
    res['vieja'] = {'ok': any('Laura' in l and 'versión antigua' in l for l in lista) and not any('Invitado' in l and 'versión antigua' in l and '(tú)' not in l for l in lista)
                    and 'versión antigua' in aviso and srv.leer('intercambios') is None and srv.leer('solicitudes/uViejo') is None, 'lista': lista}
    A.evaluate("()=>{ closePoster(); const e=document.getElementById('el24'); if (e) e.remove(); }")
    # con la misma versión el intercambio sigue funcionando
    A.evaluate("()=>solicitud24('intercambio','uB')")
    espera(B, "()=>document.getElementById('tr26-si')"); B.click('#tr26-si')
    espera(A, "()=>TRQ26.d && TRQ26.d.estado==='abierto'")
    res['misma_version'] = {'ok': True}
    A.evaluate("()=>TRQ26.cancelar()"); espera(B, "()=>!TRQ26.id")
    # una solicitud que esta versión no conoce no se toma por invitación a una sala
    srv.poner('solicitudes/uB/uX', {'n': 'Mario', 'tipo': 'algo_nuevo', 't': int(time.time() * 1000)}); srv.v += 1
    espera(B, "()=>[...document.querySelectorAll('.m7-toast')].some(t=>/no entiende/.test(t.innerText))")
    res['desconocida'] = {'ok': not B.evaluate("()=>!!document.getElementById('r25-si')")}
    errs = [l[:220] for l in lA + lB if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    bA.close(); bB.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:400])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
