"""v37 · Tutorial con el tema «Excepciones y aclaraciones» (al final, 9 pasos y su pregunta), textos corregidos en
«Las normas» y «Robar», el premio del tutorial que no se pierde, el aviso en la portada, y los tratos «no con el mismo
jugador dos rondas seguidas» (en 1 contra 1, una ronda sí y otra no).  Uso: python3 t37_tutorial.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v37', exist_ok=True)
V = 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5'
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160], flush=True); raise
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:420], flush=True)

with sync_playwright() as p:
    b, P, logs = open_page(p, V, 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    # ── 1) El tema nuevo, al final ──
    t = P.evaluate("""()=>{ const T=TUTO16[TUTO16.length-1], tr=TUTO16.find(x=>x.id==='tratos'), rob=TUTO16.flatMap(x=>x.pasos).find(p=>p.t==='1 · Robar');
      return { id: T.id, t: T.t, n: TUTO16.length, pasos: T.pasos.map(p=>p.t), q: T.q && T.q.o[T.q.ok], unico: TUTO16.filter(x=>x.id==='aclaraciones').length,
               normas: tr.pasos.find(p=>p.t==='Las normas').h.includes('dos rondas seguidas'), robar: rob.h.includes('en cuanto robas eliges'), viejo: rob.h.includes('dárselas a otros') }; }""")
    res['tema'] = {'ok': t['id'] == 'aclaraciones' and t['t'] == 'Excepciones y aclaraciones' and len(t['pasos']) == 9 and t['unico'] == 1 and 'dado' in (t['q'] or '')
                   and t['normas'] and t['robar'] and not t['viejo'] and t['pasos'][:2] == ['Contra la IA', 'Uno contra uno'], **t}; muestra('tema')
    # ── 2) Se ve bien: cada paso con su dibujo, y la pregunta del final ──
    P.evaluate("()=>{ T16.abrir(TUTO16.length-1); }"); P.wait_for_timeout(600)
    pasos = []
    for i in range(9):
        P.evaluate(f"()=>{{ T16.p={i}; T16.pinta(); }}"); P.wait_for_timeout(500)
        info = P.evaluate("""()=>{ const el=document.getElementById('tuto16'), fig=el.querySelector('.t16-fig'), txt=el.querySelector('.t16-txt'), caja=el.querySelector('.t16-caja').getBoundingClientRect();
          return { h2: el.querySelector('h2').textContent, fig: fig ? Math.round(fig.getBoundingClientRect().height) : 0, li: txt ? txt.querySelectorAll('li').length : 0,
                   imgs: [...fig.querySelectorAll('figure.t16-c')].length, llenas: [...fig.querySelectorAll('figure.t16-c span')].filter(s=>s.children.length||getComputedStyle(s).backgroundImage!=='none').length,
                   ancho: Math.round(fig.scrollWidth - fig.clientWidth) }; }""")
        pasos.append(info)
        if i in (0, 1, 2, 5, 6): P.screenshot(path=f'/tmp/v37/paso_{i + 1}.png')
    P.evaluate("()=>{ T16.p=TUTO16[TUTO16.length-1].pasos.length; T16.pinta(); }"); P.wait_for_timeout(400)
    P.evaluate("()=>T16.responde(1)"); P.wait_for_timeout(400)
    qz = P.evaluate("()=>({ exp: (document.querySelector('#tuto16 .t16-exp')||{}).textContent, fin: [...document.querySelectorAll('#tuto16 button')].map(b=>b.textContent.trim()).filter(t=>/A jugar/.test(t)) })")
    P.screenshot(path='/tmp/v37/pregunta.png')
    res['pasos'] = {'ok': all(x['fig'] > 40 and x['ancho'] <= 2 for x in pasos) and all(x['li'] >= 3 for x in pasos) and pasos[2]['imgs'] == 2 and pasos[6]['imgs'] == 4
                    and 'dado' in (qz['exp'] or '') and qz['fin'], 'pasos': [(x['h2'], x['fig'], x['li'], x['imgs'], x['ancho']) for x in pasos], 'fin': qz['fin']}; muestra('pasos')
    P.evaluate("()=>T16.cerrar()")
    # ── 3) El premio del tutorial y el aviso de la portada ──
    pr = P.evaluate("""()=>{ const E=_t16Estado(); E.visto=E.visto||{}; E.hecho=E.hecho||{}; TUTO16.forEach(x=>{ if (x.id!=='aclaraciones') E.visto[x.id]=true; }); delete E.visto.aclaraciones; delete E.hecho.aclaraciones; E.completo=true;
      const R=RETOS.find(r=>r.id==='tuto'); COL.stats=COL.stats||{}; delete COL.stats.tutoAviso31; const sin=R.prog(); COL.stats.tutoAviso31=true; const con=R.prog();
      M7.abrir(); M7.ir('inicio'); const tile=(document.querySelector('.t16-tile small')||{}).textContent; return { sin, con, tile }; }""")
    P.wait_for_timeout(300); P.screenshot(path='/tmp/v37/portada.png')
    pr2 = P.evaluate("()=>{ const E=_t16Estado(); E.visto.aclaraciones=true; M7.ir('inicio'); return (document.querySelector('.t16-tile small')||{}).textContent; }")
    res['premio_y_portada'] = {'ok': pr['sin'][0] == pr['sin'][1] - 1 and pr['con'][0] == pr['con'][1] and 'Tema nuevo' in (pr['tile'] or '') and 'Tema nuevo' not in (pr2 or ''), **pr, 'despues': pr2}; muestra('premio_y_portada')

    # ── 4) Tratos en 1 contra 1: una ronda sí y otra no ──
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G.players && G.players.length===2", 60000)
    P.wait_for_timeout(2500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }")
    ronda = """([dr])=>{ const h=G.humano; G.round+=dr; G.turn=h; G.robado=true; G.tratoHecho=false; G._turnoN=(G._turnoN||0)+1; G.attackMode=false; G.discardMode=false; G.combate=null; G._flujo=false; render();
      return { posible: tratoIAPosible36(), rivales: rivalesTrato36(h), ult: G.players[h].ultimoTratoWith }; }"""
    antes = P.evaluate(ronda, [0])
    cierra = P.evaluate("""async ()=>{ const h=G.humano, r=1-h; G.players.forEach(p=>{ p.hand=p.hand.filter(c=>c.effect!=='traicion'); }); G.tratoTarget=r; await closeTrato(true);
      return { ronda: G.round, yo: [G.players[h].ultimoTratoWith, G.players[h]._tratoRonda37], el: [G.players[r].ultimoTratoWith, G.players[r]._tratoRonda37], t: [G.players[h].tratos, G.players[r].tratos] }; }""")
    sig = P.evaluate(ronda, [1]); P.wait_for_timeout(500)
    b1 = P.evaluate("()=>!!document.querySelector('#ab .t36-trato')")
    otra = P.evaluate(ronda, [1]); P.wait_for_timeout(500)
    espera(P, "()=>document.querySelector('#ab .t36-trato')")
    res['tratos_1v1'] = {'ok': antes['posible'] and cierra['yo'][0] == 1 - P.evaluate('()=>G.humano') and cierra['yo'][1] == cierra['ronda'] and cierra['el'][1] == cierra['ronda']
                         and not sig['posible'] and sig['rivales'] == [] and not b1 and otra['posible'] and len(otra['rivales']) == 1 and otra['ult'] is None,
                         'antes': antes, 'cierra': cierra, 'siguiente': sig, 'boton_siguiente': b1, 'otra': otra}; muestra('tratos_1v1')
    res['errores'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
