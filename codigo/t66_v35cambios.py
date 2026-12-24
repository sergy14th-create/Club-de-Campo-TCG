"""v35 · Charry Blinders con 2 fichas Ferlaner (cada turno se ofrece; IA y en línea), De aquí no nos mueven (abierto/cerrado,
2/1/0 cartas rojas), el hechizo del rival en grande (contra la IA y en el móvil del invitado), el panel del turno arriba
a la derecha (sin el recuadro del registro) y el editor de mazos (quitar con otro toque y las reglas de la baraja).
Uso: python3 t35_cambios.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
os.makedirs('/tmp/v35', exist_ok=True)
res = {}
def espera(page, js, t=90000):
    try: page.wait_for_function(js, timeout=t, polling=150)
    except Exception:
        print('ESPERA FALLA:', js[:160], flush=True); raise
def pulsa(page, rx):   # pulsa el botón de la ventana que tenga ese texto
    page.evaluate(f"()=>{{ const b=[...document.querySelectorAll('#modal button')].find(b=>/{rx}/.test(b.textContent)); if (b) b.click(); return !!b; }}")
    page.wait_for_timeout(350)
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:330], flush=True)
MODAL = "()=>_uiResolve && document.getElementById('modal') && document.getElementById('modal').innerText"
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    espera(P, "()=>G && G.players && G.players.length===3", 60000)
    P.wait_for_timeout(2500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }")
    # ── panel del turno: arriba a la derecha, sin el recuadro del registro, también en tu turno ──
    P.evaluate("()=>{ G.turn=G.humano; G.robado=false; render(); addLog('Entrada de relleno uno'); addLog('Entrada de relleno dos'); addLog('Prueba del panel 35'); }"); P.wait_for_timeout(700)
    pan = P.evaluate("""()=>{ const e=document.getElementById('ia18'), r=e.getBoundingClientRect(), lg=document.getElementById('log');
      return { on:e.classList.contains('on'), txt:e.innerText, top:Math.round(r.top), der:Math.round(innerWidth-r.right), ancho:Math.round(r.width), alto:Math.round(r.height), log:getComputedStyle(lg).display }; }""")
    P.screenshot(path='/tmp/v35/panel_tu_turno.png')
    P.evaluate("()=>document.getElementById('ia18').click()"); P.wait_for_timeout(400)
    abierto = P.evaluate("()=>document.getElementById('ia18').classList.contains('abierto') && document.querySelectorAll('#ia18 li').length>3")
    P.screenshot(path='/tmp/v35/panel_abierto.png')
    P.evaluate("()=>document.getElementById('ia18').click()"); P.wait_for_timeout(300)
    P.evaluate("()=>{ G.turn=1; render(); addLog('Mario hace algo de prueba'); }"); P.wait_for_timeout(700)
    pan_ia = P.evaluate("()=>document.getElementById('ia18').innerText")
    res['panel'] = {'ok': pan['on'] and 'Tu turno' in pan['txt'] and 'Prueba del panel 35' in pan['txt'] and pan['log'] == 'none' and pan['top'] < 200 and pan['der'] <= 12 and pan['ancho'] < 230 and pan['alto'] < 100 and abierto and 'Turno de' in pan_ia,
                    'pan': {k: v for k, v in pan.items() if k != 'txt'}, 'abierto': abierto, 'ia': pan_ia[:60]}; muestra('panel')
    # ── Los Charry Blinders: al empezar tu turno, ¿pagas 2 fichas Ferlaner? ──
    P.evaluate("""()=>{ const h=G.humano, p=G.players[h]; if (!p.puesto) { const c=p.hand.find(c=>['criatura','legendaria'].includes(c.tipo_carta)) || cartaDeTpl(POOL.find(t=>tipoCartaTpl(t)==='criatura')); p.hand=p.hand.filter(x=>x!==c); p.puesto=c; }
      p.puesto._charry={de:1}; (p.hechizosActivos=p.hechizosActivos||[]).push(cartaDeTpl(TPL_POR_ID.h_charry)); p.ferlaner=3; G.players[1].ferlaner=1; G.turn=2; G._flujo=false; nextTurn(); }""")
    espera(P, MODAL + " && /2 fichas Ferlaner/.test(document.getElementById('modal').innerText)")
    P.screenshot(path='/tmp/v35/charry_pregunta.png')
    pulsa(P, '^No$'); P.wait_for_timeout(300)
    no = P.evaluate("()=>({ sigue: G.players[G.humano].puesto._charry!==undefined, f: G.players[G.humano].ferlaner })")
    P.evaluate("()=>{ G.turn=2; G._flujo=false; nextTurn(); }")
    espera(P, MODAL + " && /2 fichas Ferlaner/.test(document.getElementById('modal').innerText)")
    pulsa(P, 'se las doy'); P.wait_for_timeout(500)
    si = P.evaluate("()=>({ libre: G.players[G.humano].puesto._charry===undefined, f: G.players[G.humano].ferlaner, caster: G.players[1].ferlaner })")
    # sin 2 fichas no se pregunta
    P.evaluate("()=>{ const p=G.players[G.humano]; p.puesto._charry={de:1}; p.ferlaner=1; G.turn=2; G._flujo=false; nextTurn(); }"); P.wait_for_timeout(600)
    sin = P.evaluate("()=>({ modal: !!_uiResolve, log: G.logs.slice(0,4).map(l=>l.msg).join(' | ') })")
    # la IA paga si tiene 2 fichas
    ia = P.evaluate("""async()=>{ const p=G.players[2]; if (!p.puesto) { const t=POOL.find(t=>tipoCartaTpl(t)==='criatura'); p.puesto=cartaDeTpl(t); } p.puesto._charry={de:0}; p.ferlaner=2; const f0=G.players[0].ferlaner;
      G.turn=2; G.robado=true; G.prepCerrada=true; G.discardMode=false; G.attackMode=false; G.combate=null; IA8.turno=null; IA8.hechos=new Set(); await _iaJugar(); return { libre: p.puesto._charry===undefined, f: p.ferlaner, cobra: G.players[0].ferlaner-f0 }; }""")
    P.evaluate("()=>{ delete G.players[G.humano].puesto._charry; G.players[G.humano].hechizosActivos=[]; }")
    res['charry'] = {'ok': no == {'sigue': True, 'f': 3} and si == {'libre': True, 'f': 1, 'caster': 3} and not sin['modal'] and 'no tiene 2 fichas Ferlaner' in sin['log'] and ia == {'libre': True, 'f': 0, 'cobra': 2},
                     'no': no, 'si': si, 'sin': sin['log'][:120], 'ia': ia}; muestra('charry')
    # ── De aquí no nos mueven ──
    def aqui(esc, rojas):
        return P.evaluate(f"""()=>{{ const h=G.humano, p=G.players[h]; G.escenario='{esc}'; let n=0; G.deck=G.deck.filter(c=>!c.red || n++<{rojas});
          const c=Object.assign(cartaDeTpl(TPL_POR_ID.h_aqui), {{uid:'aq'+Math.random().toString(36).slice(2)}}); p.hand.push(c); G.turn=h; G.robado=true; G.discardMode=false; G.combate=null; G._flujo=false; G.hechizoCount=0;
          window.__m0=p.hand.length; window.__r0=G.deck.filter(c=>c.red).length; jugarHechizo(c.uid); return c.uid; }}""")
    out = {}
    for k, esc_, rojas in [('cerrado', 'rural', 5), ('dos', 'terraza', 5), ('una', 'playa', 1), ('ninguna', 'terraza', 0)]:
        uid = aqui(esc_, rojas)
        espera(P, MODAL)
        txt = P.evaluate("()=>document.getElementById('modal').innerText")
        if k == 'una': P.screenshot(path='/tmp/v35/aqui_una.png')
        pulsa(P, '.'); P.wait_for_timeout(500)
        st = P.evaluate(f"()=>({{ mano: G.players[G.humano].hand.length-window.__m0, enMano: G.players[G.humano].hand.some(c=>c.uid==='{uid}'), rojas: window.__r0-G.deck.filter(c=>c.red).length }})")
        out[k] = {'txt': txt[:110].replace('\n', ' '), **st}
    res['aqui'] = {'ok': 'sitio cerrado' in out['cerrado']['txt'] and out['cerrado']['enMano'] and out['cerrado']['rojas'] == 0
                   and 'Robas 2 cartas rojas' in out['dos']['txt'] and out['dos']['rojas'] == 2 and not out['dos']['enMano']
                   and 'Solo quedaba 1 carta roja' in out['una']['txt'] and out['una']['rojas'] == 1
                   and 'No queda ninguna carta roja' in out['ninguna']['txt'] and out['ninguna']['enMano'], **out}; muestra('aqui')
    # ── el hechizo de un rival contra ti, en grande ──
    P.evaluate("""()=>{ const h=G.humano; G.players.forEach((p,i)=>{ if (i!==h) p.puesto=null; delete (G.players[h].puesto||{})._charry; });
      const c=Object.assign(cartaDeTpl(TPL_POR_ID.h_charry), {uid:'hcR'}); G.players[1].hand.push(c); G.turn=1; G.robado=true; G.combate=null; G._flujo=false; G.hechizoCount=0; G.discardMode=false; jugarHechizo('hcR'); }""")
    espera(P, "()=>document.getElementById('rival35') && document.getElementById('rival35').classList.contains('ver')")
    P.wait_for_timeout(500)
    rv = P.evaluate("()=>({ txt: document.getElementById('rival35').innerText, img: (document.querySelector('#rival35 img')||{}).src===CARD_IMAGES.h_charry, sigue: G.players[G.humano].puesto && G.players[G.humano].puesto._charry===undefined })")
    P.screenshot(path='/tmp/v35/rival_hechizo.png')
    P.evaluate("()=>document.querySelector('#rival35 .r35-ok').click()")
    espera(P, "()=>G.players[G.humano].puesto && G.players[G.humano].puesto._charry!==undefined", 15000)
    res['rival'] = {'ok': 'contra ti' in rv['txt'] and 'Charry' in rv['txt'] and rv['img'] and rv['sigue'] and not P.evaluate("()=>document.getElementById('rival35').classList.contains('ver')"), 'txt': rv['txt'][:90], 'img': rv['img'], 'antes_de_aplicar': rv['sigue']}; muestra('rival')
    # ── editor de mazos: tocar de nuevo quita; reglas de la baraja ──
    P.evaluate("""()=>{ closePoster(); G=null; COL.cartas={}; const de=k=>POOL.filter(t=>tipoCartaTpl(t)===k);
      [...de('criatura').slice(0,24), ...de('legendaria').slice(0,5), ...de('hechizo').slice(0,12), ...de('instantanea').slice(0,8), ...de('objeto').slice(0,10)].forEach(t=>COL.cartas[t.id]=2);
      COL.cartas[de('criatura')[30].id]=1; COL.mazos=[{id:'mz', nombre:'Prueba', cartas:{}}]; COL.stats=COL.stats||{}; COL.stats.zoomAviso34=true; colGuardar(); M7.abrir(); M7.editarMazo('mz'); }""")
    P.wait_for_timeout(1200)
    mz = P.evaluate("""()=>{ const de=k=>POOL.filter(t=>tipoCartaTpl(t)===k), m=()=>COL.mazos[0], k=id=>m().cartas[id]||0, avisos=[]; const a0=M7.aviso; M7.aviso=t=>avisos.push(t);
      const uno=de('criatura')[30].id, dos=de('criatura')[0].id, r={};
      M7.meter(uno); r.uno1=k(uno); M7.meter(uno); r.uno2=k(uno);
      M7.meter(dos); r.dos1=k(dos); M7.meter(dos); r.dos2=k(dos); M7.meter(dos); r.dos3=k(dos);
      de('hechizo').slice(0,6).forEach(t=>{ M7.meter(t.id); M7.meter(t.id); }); r.hech=mazoValido(m()).c.hechizo; r.av_hech=avisos.slice(-1)[0];
      const h1=de('hechizo')[0].id; M7.meter(h1); r.hech_quita=k(h1);
      de('legendaria').slice(0,5).forEach(t=>M7.meter(t.id)); r.leg=mazoValido(m()).c.leg; r.av_leg=avisos.slice(-1)[0];
      m().cartas={}; de('criatura').slice(0,10).forEach(t=>{ m().cartas[t.id]=2; }); de('instantanea').slice(0,3).forEach(t=>m().cartas[t.id]=2); de('objeto').slice(0,4).forEach(t=>m().cartas[t.id]=2); de('hechizo').slice(0,3).forEach(t=>m().cartas[t.id]=2);
      const v=mazoValido(m()); r.valido=v.ok; r.n=v.n; r.cuentas=v.c;
      delete m().cartas[de('criatura')[0].id]; m().cartas[de('hechizo')[3].id]=2; const v2=mazoValido(m()); r.mal=v2.ok; r.fallos=v2.fallos;
      M7.aviso=a0; M7.pinta(); return r; }""")
    P.wait_for_timeout(800)
    barra = P.evaluate("()=>(document.querySelector('.m35-reglas')||{}).innerText || ''")
    P.screenshot(path='/tmp/v35/mazo.png')
    res['mazo'] = {'ok': mz['uno1'] == 1 and mz['uno2'] == 0 and mz['dos1'] == 1 and mz['dos2'] == 2 and mz['dos3'] == 0 and mz['hech'] == 10 and 'Como mucho 10 hechizos' in (mz['av_hech'] or '')
                   and mz['hech_quita'] == 0 and mz['leg'] == 3 and 'legendarias' in (mz['av_leg'] or '') and mz['valido'] and mz['n'] == 40 and not mz['mal'] and 'faltan 2 criaturas' in mz['fallos'] and 'Criaturas' in barra and 'Hechizos' in barra,
                   **mz, 'barra': barra.replace('\n', ' ')[:120]}; muestra('mazo')
    res['errores_local'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()
    # ── en línea: la pregunta de los Charry y el hechizo del rival, en el móvil del invitado ──
    srv = FBServer()
    def abrir(uid):
        bb, page, lg = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 412, 860, True)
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
    A.wait_for_timeout(1500); H.evaluate("()=>{ IA8.ocupado=true; }")
    # el hechizo de la IA (asiento 2) contra el invitado: lo ve en su móvil
    H.evaluate("""()=>{ G.players.forEach((p,i)=>{ if (i!==1) p.puesto=null; }); const p=G.players[1]; if (!p.puesto) { const t=POOL.find(t=>tipoCartaTpl(t)==='criatura'); p.puesto=cartaDeTpl(t); }
      const c=Object.assign(cartaDeTpl(TPL_POR_ID.h_charry), {uid:'hcG'}); G.players[2].hand.push(c); G.turn=2; G.robado=true; G.combate=null; G._flujo=false; G.hechizoCount=0; G.discardMode=false; jugarHechizo('hcG'); }""")
    espera(A, "()=>document.getElementById('rival35') && document.getElementById('rival35').classList.contains('ver')", 25000)
    rvA = A.evaluate("()=>({ txt: document.getElementById('rival35').innerText, img: (document.querySelector('#rival35 img')||{}).src===CARD_IMAGES.h_charry })")
    A.screenshot(path='/tmp/v35/rival_invitado.png')
    A.evaluate("()=>document.querySelector('#rival35 .r35-ok').click()")
    espera(H, "()=>G.players[1].puesto && G.players[1].puesto._charry!==undefined", 20000)
    # en su turno, al invitado le pregunta si paga 2 fichas Ferlaner
    H.evaluate("()=>{ G.players[1].ferlaner=4; G.players[2].ferlaner=0; G.turn=0; G._flujo=false; nextTurn(); }")
    espera(A, "()=>RED.rpcAbierto && document.querySelector('#modal') && /2 fichas Ferlaner/.test(document.querySelector('#modal').innerText)", 25000)
    A.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>/se las doy/.test(b.textContent)).click()")
    espera(H, "()=>G.players[1].puesto._charry===undefined && G.players[1].ferlaner===2 && G.players[2].ferlaner===2", 20000)
    res['en_linea'] = {'ok': 'contra ti' in rvA['txt'] and rvA['img'], 'txt': rvA['txt'][:80]}; muestra('en_linea')
    errs = [l[:220] for l in lH + lA if 'PAGEERROR' in l]
    res['errores_red'] = {'ok': not errs, 'e': errs[:5]}
    bH.close(); bA.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:500])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
