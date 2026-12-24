"""v46 · En la colección, tocar (o mantener pulsada) una carta la abre en grande, también los Personajes; las fotos y textos
nuevos de Super Eli y Jose malo, nunca muere; Jose malo sin buscar a ciegas; el minijuego de las pizzas de Super Eli.
Uso: python3 t46_sonrisas.py"""
import base64, json, os, pathlib
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v46', exist_ok=True)
HERE = pathlib.Path(__file__).parent
res = {}


def desliza(P, x, y0, y1, lento=False):
    P.mouse.move(x, y0); P.mouse.down()
    if lento:
        for k in range(1, 5): P.mouse.move(x, y0 + (y1 - y0) * k / 4); P.wait_for_timeout(140)
    else: P.mouse.move(x, y1, steps=3)
    P.mouse.up()


with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=40&seed=7', 400, 820, mobile=True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){}; HISTORIA.desbloquear(['Eli']); }")

    # ── las cartas nuevas: fotos y textos ──
    f64 = {k: 'data:image/webp;base64,' + base64.b64encode((HERE / 'assets46' / 'cartas' / (k + '.webp')).read_bytes()).decode() for k in ['t2_super_eli', 't2_jose_malo']}
    cn = P.evaluate("""(f)=>({ fotos: Object.keys(f).map(k=>CARD_IMAGES[k]===f[k]), cargadas: Object.keys(f).map(k=>!!(CARD_IMG_CACHE[k] && CARD_IMG_CACHE[k].naturalWidth>0)),
      jose: T2_TPL.find(t=>t.id==='t2_jose_malo').desc, eli: T2_TPL.find(t=>t.id==='t2_super_eli').hab.desc, etiqueta: HABS.super_eli.etiqueta, tpl: TPL_POR_ID.t2_super_eli.hab.desc })""", f64)
    res['cartas_nuevas'] = {'ok': cn['fotos'] == [True, True] and cn['cargadas'] == [True, True] and cn['jose'].startswith('Si alguna Criatura Particular - Jose va al cementerio')
                            and 'Si sonríes más que tu rival' in cn['eli'] and cn['tpl'] == cn['eli'] and 'sonreír' in cn['etiqueta'], **cn}

    # ── Jose malo, nunca muere: directo a la mano, el último Jose que cayó; sin ventana de elegir a ciegas ──
    P.evaluate("()=>{ closePoster(); M7.cerrar(); partidaIA({ rivales:['Laura','Mario'], yo:'Sergy', mazo:70 }); IA8.ocupado=true; }"); P.wait_for_timeout(600)
    jm = P.evaluate("""async ()=>{ const out={}, card={...T2_TPL.find(t=>t.id==='t2_jose_malo'), uid:'jm1', tipo_carta:'hechizo'}, oc=ui.cartas, auto=RT23.auto; let ventanas=0; ui.cartas=async(...a)=>{ ventanas++; return oc.apply(ui, a); };
      G.cementerio=[]; out.vacio = await EF.jose_malo(0, card);
      for (const modo of ['auto','persona']) {
        RT23.auto = modo==='auto' ? (()=>true) : (()=>false);
        G.cementerio=[{...JOSES_TPL[0], uid:'j0_'+modo, tipo_carta:'jose', mod:2}, { id:'x1', name:'Otra', uid:'o_'+modo, tipo_carta:'criatura' }, {...JOSES_TPL[1], uid:'j1_'+modo, tipo_carta:'jose', mod:3}];
        G.players[0].hand=[];
        const r = await EF.jose_malo(0, {...card, uid:'jm_'+modo});
        out[modo] = { r: r===undefined?null:r, mano: G.players[0].hand.map(c=>c.uid), cem: G.cementerio.map(c=>c.uid), mod: (G.players[0].hand[0]||{}).mod };
        try { document.querySelectorAll('#rival35 .r35-ok, #modal .btn').forEach(b=>{}); } catch(e){}
      }
      RT23.auto=auto; ui.cartas=oc; out.ventanas=ventanas; out.envuelta = !!EF.jose_malo._v45; return out; }""")
    P.evaluate("()=>{ closePoster(); }")
    res['jose_malo'] = {'ok': jm['vacio'] == 'sinEfecto' and jm['ventanas'] == 0 and jm['envuelta']
                        and all(jm[m]['mano'] == ['j1_' + m] and jm[m]['cem'] == ['j0_' + m, 'o_' + m] and jm[m]['mod'] == 0 for m in ['auto', 'persona']), **jm}

    # ── Super Eli en las pruebas automáticas: +2 solo si sonríe más ──
    sa = P.evaluate("""async ()=>{ const out={};
      for (const [k, f] of [['gana',[60,40]], ['pierde',[40,60]], ['empate',[50,50]]]) { window.__forzar23={ sonrisa: f }; const ctx={ atk:0, def:1, efectos:[] }; await HABS.super_eli.usar({name:'Super Eli'}, 0, ctx, 'a'); out[k]=ctx.efectos.map(e=>[e.kind, e.v]); }
      window.__forzar23=null; const ctx={ atk:0, def:1, efectos:[] }; await HABS.super_eli.usar({name:'Super Eli'}, 0, ctx, 'a'); out.azar = ctx.efectos.length<=1; return out; }""")
    res['super_eli_auto'] = {'ok': sa['gana'] == [['add', 2]] and sa['pierde'] == [] and sa['empate'] == [] and sa['azar'], **sa}

    # ── quién juega y dónde (con el minijuego y el veredicto de pega) ──
    cl = P.evaluate("""async ()=>{ const out={}, oj=window.juegoSonrisa46, ov=window.veredicto46, op=window.pedir25, auto=RT23.auto; RT23.auto=()=>false; window.__forzar23={ sonrisaIA: 33 };
      let J=[], V=[], Q=[];
      window.juegoSonrisa46 = async (lados, o) => { J.push({ modos: lados.map(l=>l.modo), meta: lados.map(l=>l.meta===undefined?null:l.meta), atk: o && o.atk }); return lados.map(l=>l.modo==='persona'?50:l.modo==='ia'?l.meta:null); };
      window.veredicto46 = async (pids, pz, mio, o) => { V.push({ pids, pz, mio, persona: !!(o && o.persona) }); return true; };
      window.pedir25 = async (pid, k, o) => { Q.push({ pid, k, f: o.f, a: o.a }); return o.f==='sonrisaRed46' ? 70 : true; };
      const caso = async (k, a, d) => { J=[]; V=[]; Q=[]; const r = await duelSonrisa46(a, d); out[k] = { r, J, V, Q }; };
      await caso('tu_atacas', 0, 1); await caso('te_atacan', 1, 0); await caso('ia_contra_ia', 1, 2);
      const m0=G.modo; G.modo=null; await caso('mismo_movil', 0, 1); G.modo=m0;
      const r0=RED.modo, red0=G._red; RED.modo='anfitrion'; G._red={ as: { 1: { t:'remoto', uid:'u1' } } };
      await caso('en_linea', 0, 1); await caso('en_linea_ia', 2, 1);
      RED.modo=r0; G._red=red0;
      window.juegoSonrisa46=oj; window.veredicto46=ov; window.pedir25=op; RT23.auto=auto; window.__forzar23=null;
      out.fn = [FN_OK25.has('sonrisaRed46'), FN_OK25.has('veredicto46')]; return out; }""")
    c = cl
    res['quien_juega'] = {'ok': c['tu_atacas']['J'][0]['modos'] == ['persona', 'ia'] and c['tu_atacas']['r'] == {'a': 50, 'b': 33} and c['tu_atacas']['V'][0]['mio'] == 0 and c['tu_atacas']['V'][0]['persona']
        and c['te_atacan']['J'][0]['modos'] == ['ia', 'persona'] and c['te_atacan']['r'] == {'a': 33, 'b': 50} and c['te_atacan']['V'][0]['mio'] == 1
        and c['ia_contra_ia']['J'][0]['modos'] == ['ia', 'ia'] and c['ia_contra_ia']['V'][0]['mio'] == -1 and not c['ia_contra_ia']['V'][0]['persona']
        and c['mismo_movil']['J'][0]['modos'] == ['persona', 'persona'] and c['mismo_movil']['V'][0]['mio'] == -1 and c['mismo_movil']['V'][0]['persona']
        and c['en_linea']['J'][0]['modos'] == ['persona', 'oculto'] and c['en_linea']['r'] == {'a': 50, 'b': 70}
        and [q['f'] for q in c['en_linea']['Q']] == ['sonrisaRed46', 'veredicto46'] and c['en_linea']['Q'][0]['a'][3] == ['oculto', 'persona'] and c['en_linea']['Q'][1]['a'][2] == 1
        and c['en_linea_ia']['J'] == [] and c['en_linea_ia']['Q'][0]['a'][3] == ['ia', 'persona'] and c['en_linea_ia']['Q'][0]['a'][4][0] == 33 and c['en_linea_ia']['r'] == {'a': 33, 'b': 70}
        and c['fn'] == [True, True], 'c': {k: v for k, v in c.items()}}

    # ── el minijuego de verdad: atacas con Super Eli contra la IA (33 pizzas) ──
    P.evaluate("""()=>{ closePoster(); window._auto46=RT23.auto; RT23.auto=()=>false; window.__forzar23={ sonrisaIA: 33 }; window._ctx46={ atk:0, def:1, efectos:[] }; window._fin46=null;
      HABS.super_eli.usar({name:'Super Eli'}, 0, window._ctx46, 'a').then(r=>window._fin46=r); }""")
    P.wait_for_function("()=>document.querySelector('#rt23.rt23-sonrisa')", timeout=8000, polling=100)
    P.wait_for_timeout(600); P.screenshot(path='/tmp/v46/sonrisa_cuenta.png')
    ini = P.evaluate("()=>({ lados: [...document.querySelectorAll('.s46-lado')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()), ayuda: document.querySelector('.rt23-ayuda').innerText })")
    desliza(P, 200, 700, 450)   # en la cuenta atrás no cuenta
    P.wait_for_function("()=>{ const S=document.getElementById('rt23')._sonrisa; return S && S.t>=0.2; }", timeout=8000, polling=50)
    for k in range(6): desliza(P, 150 + k * 20, 720, 470); P.wait_for_timeout(110)
    desliza(P, 200, 720, 470, lento=True)
    for k in range(3): desliza(P, 220, 720, 470); P.wait_for_timeout(60)
    P.screenshot(path='/tmp/v46/sonrisa_juego.png')
    medio = P.evaluate("()=>{ const S=document.getElementById('rt23')._sonrisa; return { n: S.n.slice(), t: S.t, vuelan: S.vuelan.length, marc: [...document.querySelectorAll('.s46-lado em')].map(e=>e.textContent) }; }")
    P.wait_for_function("()=>document.querySelector('.s46-ver')", timeout=20000, polling=150)
    P.wait_for_timeout(500); P.screenshot(path='/tmp/v46/sonrisa_veredicto.png')
    ve = P.evaluate("()=>({ txt: document.querySelector('.s46-ver').innerText.replace(/\\s+/g,' '), seguir: !!document.querySelector('.s46-ver .rt23-btn') })")
    P.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    P.wait_for_function("()=>window._fin46!==null", timeout=5000, polling=100)
    fin = P.evaluate("()=>({ r: window._fin46, ef: window._ctx46.efectos.map(e=>[e.kind, e.v, e.det]), ov: !!document.getElementById('rt23'), log: G.log ? G.log.slice(-3).map(x=>x.t||x.txt||x[0]||JSON.stringify(x)).join(' | ') : '' })")
    n_esperado = 6 * 4 + 1 + 3 * 4
    res['minijuego_atacas'] = {'ok': len(ini['lados']) == 2 and 'Tú' in ini['lados'][0] and 'IA' in ini['lados'][1] and 'Desliza' in ini['ayuda']
        and medio['n'][0] in (n_esperado, n_esperado - 1 + 2) and medio['marc'][0] == '🍕 ' + str(medio['n'][0]) and medio['vuelan'] > 0
        and 'Super Eli suma +2' in ve['txt'] and ve['seguir'] and '🍕 33' in ve['txt'] and fin['r'] is True and fin['ef'] and fin['ef'][0][:2] == ['add', 2] and not fin['ov'],
        'ini': ini, 'medio': medio, 'veredicto': ve['txt'][:160], 'fin': fin}

    # ── te atacan con Super Eli (la IA hace 5 pizzas): tú defiendes con 12 y no suma nada ──
    P.evaluate("""()=>{ window.__forzar23={ sonrisaIA: 5 }; window._ctx46={ atk:1, def:0, efectos:[] }; window._fin46=null;
      HABS.super_eli.usar({name:'Super Eli'}, 1, window._ctx46, 'a').then(r=>window._fin46=r); }""")
    P.wait_for_function("()=>document.querySelector('#rt23.rt23-sonrisa')", timeout=8000, polling=100)
    de = P.evaluate("()=>({ lados: [...document.querySelectorAll('.s46-lado')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()), ayuda: document.querySelector('.rt23-ayuda').innerText })")
    P.wait_for_function("()=>{ const S=document.getElementById('rt23')._sonrisa; return S && S.t>=0.2; }", timeout=8000, polling=50)
    for k in range(3): desliza(P, 200, 720, 470); P.wait_for_timeout(100)
    P.wait_for_function("()=>{ const S=document.getElementById('rt23')._sonrisa; return S && S.t>=7; }", timeout=15000, polling=100)
    P.screenshot(path='/tmp/v46/sonrisa_defiendes.png')
    P.wait_for_function("()=>document.querySelector('.s46-ver')", timeout=20000, polling=150)
    ve2 = P.evaluate("()=>document.querySelector('.s46-ver').innerText.replace(/\\s+/g,' ')")
    P.evaluate("()=>document.querySelector('.s46-ver .rt23-btn').click()")
    P.wait_for_function("()=>window._fin46!==null", timeout=5000, polling=100)
    ef2 = P.evaluate("()=>window._ctx46.efectos.length")
    res['minijuego_defiendes'] = {'ok': 'IA' in de['lados'][0] and 'Tú' in de['lados'][1] and 'te ataca con Super Eli' in de['ayuda'] and 'no suma nada' in ve2 and '🍕 5' in ve2 and '🍕 12' in ve2 and ef2 == 0,
                                  'lados': de['lados'], 'veredicto': ve2[:160], 'ef': ef2}

    # ── IA contra IA: se ve deprisa y el veredicto se cierra solo ──
    P.evaluate("""()=>{ window.__forzar23={ sonrisaIA: 30 }; window._ctx46={ atk:1, def:2, efectos:[] }; window._fin46=null; window._t46=performance.now();
      HABS.super_eli.usar({name:'Super Eli'}, 1, window._ctx46, 'a').then(r=>{ window._fin46=r; window._t46=performance.now()-window._t46; }); }""")
    P.wait_for_function("()=>document.querySelector('#rt23.rt23-sonrisa')", timeout=8000, polling=100)
    P.wait_for_timeout(1200); P.screenshot(path='/tmp/v46/sonrisa_ia_ia.png')
    P.wait_for_function("()=>window._fin46!==null", timeout=15000, polling=100)
    ii = P.evaluate("()=>({ ms: Math.round(window._t46), ef: window._ctx46.efectos.length, ov: !!document.getElementById('rt23') })")
    res['ia_contra_ia'] = {'ok': ii['ms'] < 8000 and ii['ef'] == 0 and not ii['ov'], **ii}

    # ── dos personas en el mismo móvil: cada una en su mitad ──
    P.evaluate("()=>{ window._dos46=null; juegoSonrisa46([{ pid:0, modo:'persona' }, { pid:1, modo:'persona' }], { atk: 0 }).then(v=>window._dos46=v); }")
    P.wait_for_function("()=>{ const e=document.getElementById('rt23'); return e && e._sonrisa && e._sonrisa.t>=0.2; }", timeout=8000, polling=50)
    for k in range(2): desliza(P, 100, 720, 470); P.wait_for_timeout(90)
    for k in range(4): desliza(P, 300, 720, 470); P.wait_for_timeout(90)
    desliza(P, 300, 720, 700)   # casi sin subir: no cuenta
    desliza(P, 100, 600, 600)   # un toque: no cuenta
    P.screenshot(path='/tmp/v46/sonrisa_dos.png')
    P.wait_for_function("()=>window._dos46!==null", timeout=20000, polling=150)
    dos = P.evaluate("()=>{ const v=window._dos46; _cerrarOv23(); return v; }")
    res['dos_en_un_movil'] = {'ok': dos == [8, 16], 'v': dos}

    # ── el botón de atrás no saca de la prueba; si se quita la pantalla, el juego acaba con lo que lleve ──
    P.evaluate("()=>{ window._at46=null; juegoSonrisa46([{ pid:0, modo:'persona' }, { pid:1, modo:'ia', meta: 5 }], { atk: 0 }).then(v=>window._at46=v); }")
    P.wait_for_function("()=>{ const e=document.getElementById('rt23'); return e && e._sonrisa && e._sonrisa.t>=0.2; }", timeout=8000, polling=50)
    desliza(P, 200, 720, 470)
    at = P.evaluate("()=>({ paso: ATRAS45.paso(), sigue: !!document.getElementById('rt23') })")
    P.evaluate("()=>_cerrarOv23()"); P.wait_for_timeout(200)
    at['v'] = P.evaluate("()=>window._at46")
    res['atras_y_cierre'] = {'ok': at['paso'] == 'hecho' and at['sigue'] and at['v'] == [4, 5], **at}
    P.evaluate("()=>{ RT23.auto=window._auto46; window.__forzar23=null; }")

    # ── colección: tocar una carta la abre en grande ──
    P.evaluate("""()=>{ closePoster(); COL.cartas.t2_super_eli=1; COL.cartas.t2_jose_malo=2; COL.cartas[POOL[3].id]=2; COL.cartas[JOSES_TPL[0].id]=1; colGuardar();
      M7.abrir(); M7.ir('coleccion'); M7.tab='cartas'; M7.temporada=1; M7.filtro='personajes'; M7.pinta(); }"""); P.wait_for_timeout(700)
    ZO = "()=>{ const z=document.getElementById('zoom34'); return { ver: !!(z && z.classList.contains('ver')), img: z ? (z.querySelector('.z34-carta img').getAttribute('src')||'').slice(0,40) : '', pie: z ? z.querySelector('.z34-pie').innerText.replace(/\\s+/g,' ') : '', lista: ZOOM34.lista.length, ficha: document.getElementById('overlay').style.display==='flex', int: !!(z && z.querySelector('.z46-int')) }; }"
    # 1.ª temporada: el primero que tengas, y se desliza entre los que tienes
    caras = P.evaluate("()=>({ imgs: document.querySelectorAll('.m8-per:not(.no) [data-per] img').length, per: document.querySelectorAll('.m8-per:not(.no)').length, txt: (M7.el().innerText.match(/Tienes \\d+ de \\d+/)||[''])[0], n1: PERSONAJES_CARTAS.filter(p=>!p.t2 && HISTORIA.desbloqueados().includes(p.name)).length })")
    P.screenshot(path='/tmp/v46/personajes.png')
    p1 = P.evaluate("()=>{ const es=[...document.querySelectorAll('.m8-per:not(.no)')]; const e=es[0]; e.scrollIntoView({block:'center'}); const r=e.querySelector('[data-per]').getBoundingClientRect(); return { n: es.length, nombre: PERSONAJES_CARTAS.find(x=>x.id===e.querySelector('[data-per]').dataset.per).name, x: r.x+r.width/2, y: r.y+r.height/2 }; }")
    P.wait_for_timeout(300); P.touchscreen.tap(p1['x'], p1['y']); P.wait_for_timeout(500)
    z0 = P.evaluate(ZO); src0 = P.evaluate("(n)=>document.querySelector('#zoom34 .z34-carta img').src===(CARD_IMAGES[n+'_personaje']||'x')", p1['nombre'])
    P.evaluate("()=>cerrarZoom34()"); P.wait_for_timeout(300)
    # 2.ª temporada: Eli, como en la captura de Ser
    P.evaluate("()=>{ M7.temporada=2; M7.filtro='personajes'; M7.pinta(); }"); P.wait_for_timeout(500)
    eli = P.evaluate("()=>[...document.querySelectorAll('.m8-per:not(.no)')].length")
    txt2 = P.evaluate("()=>(M7.el().innerText.match(/Tienes \\d+ de \\d+/)||[''])[0]")
    P.screenshot(path='/tmp/v46/personajes_t2.png')
    bx = P.evaluate("()=>{ const e=[...document.querySelectorAll('.m8-per:not(.no)')].find(x=>/Eli/.test(x.textContent)); e.scrollIntoView({block:'center'}); const r=e.querySelector('[data-per]').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    P.wait_for_timeout(300); P.touchscreen.tap(bx[0], bx[1]); P.wait_for_timeout(500)
    z1 = P.evaluate(ZO); src_ok = P.evaluate("()=>document.querySelector('#zoom34 .z34-carta img').src===CARD_IMAGES['Eli_personaje']")
    P.screenshot(path='/tmp/v46/zoom_personaje.png')
    P.evaluate("()=>cerrarZoom34()"); P.wait_for_timeout(300)
    # mantener pulsado: se abre y el toque que la acaba no hace nada más; el menú del navegador no sale
    P.mouse.move(bx[0], bx[1]); P.mouse.down(); P.wait_for_timeout(650); z2 = P.evaluate(ZO); P.mouse.up(); P.wait_for_timeout(250)
    z2b = P.evaluate(ZO)
    P.evaluate("()=>cerrarZoom34()"); P.wait_for_timeout(300)
    cm = P.evaluate("()=>{ const im=document.querySelector('.m8-per:not(.no) img'); const ev=new MouseEvent('contextmenu', { bubbles:true, cancelable:true, button:0 }); const r=im.dispatchEvent(ev); const z=ZOOM34.abierto; cerrarZoom34(); ZOOM34.porPulsar=false; ZOOM34.comerHasta=0; return { bloqueado: !r, abre: z }; }")
    P.wait_for_timeout(300)
    # cartas: un toque abre en grande (con el botón de intercambiar); las que no tienes, la ficha de siempre
    P.evaluate("()=>{ M7.filtro='todas'; M7.temporada=2; M7.pinta(); }"); P.wait_for_timeout(500)
    bx2 = P.evaluate("()=>{ const e=document.querySelector('.m7-grid .m7-cc:not(.no) img[data-mini=\"t2_super_eli\"]').closest('.m7-cc'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    P.wait_for_timeout(300); P.touchscreen.tap(bx2[0], bx2[1]); P.wait_for_timeout(500)
    z3 = P.evaluate(ZO); src3 = P.evaluate("()=>document.querySelector('#zoom34 .z34-carta img').src===CARD_IMAGES['t2_super_eli']")
    P.screenshot(path='/tmp/v46/zoom_super_eli.png')
    P.evaluate("()=>document.querySelector('#zoom34 .z46-int').click()"); P.wait_for_timeout(500)
    tr = P.evaluate("()=>({ pila: M7.pila[M7.pila.length-1], da: INT17.da, zoom: ZOOM34.abierto })")
    P.evaluate("()=>{ M7.ir('coleccion'); M7.tab='cartas'; M7.temporada=2; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(400)
    bx4 = P.evaluate("()=>{ const e=document.querySelector('.m7-grid .m7-cc.no'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    P.wait_for_timeout(300); P.touchscreen.tap(bx4[0], bx4[1]); P.wait_for_timeout(500)
    z4 = P.evaluate(ZO); P.evaluate("()=>closePoster()"); P.wait_for_timeout(300)
    # especiales: los 5 Jose
    P.evaluate("()=>{ M7.temporada=1; M7.filtro='especiales'; M7.pinta(); }"); P.wait_for_timeout(500)
    bx5 = P.evaluate("()=>{ const e=document.querySelector('.m14-joses .m7-cc:not(.no)'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    P.wait_for_timeout(300); P.touchscreen.tap(bx5[0], bx5[1]); P.wait_for_timeout(500)
    z5 = P.evaluate(ZO); P.evaluate("()=>cerrarZoom34()"); P.wait_for_timeout(300)
    # en el editor de mazos un toque sigue metiendo la carta
    P.evaluate("()=>{ M7.nuevoMazo(); M7.temporada=2; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(500)
    bx6 = P.evaluate("()=>{ const e=document.querySelector('.m7-grid .m7-cc'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    P.wait_for_timeout(300); P.touchscreen.tap(bx6[0], bx6[1]); P.wait_for_timeout(500)
    z6 = P.evaluate(ZO); en6 = P.evaluate("()=>{ const m=M7._mazo(); return Object.values(m.cartas).reduce((a,b)=>a+b,0); }")
    # en el evento, las que ya tienes también
    P.evaluate("()=>{ M7.ir('evento'); }"); P.wait_for_timeout(600)
    bx7 = P.evaluate("()=>{ const e=document.querySelector('.e43-c.mia'); if (!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
    z7 = None
    if bx7:
        P.wait_for_timeout(300); P.touchscreen.tap(bx7[0], bx7[1]); P.wait_for_timeout(500); z7 = P.evaluate(ZO); P.evaluate("()=>cerrarZoom34()")
    # en la página del evento, atrás vuelve al inicio (antes pedía salir del juego)
    P.evaluate("()=>{ cerrarZoom34(); closePoster(); M7.pila=['inicio']; M7.ir('evento'); }"); P.wait_for_timeout(400)
    ev_atras = P.evaluate("()=>{ const a=M7.abierto(), r=ATRAS45.paso(); return { abierto: a, r, pila: M7.pila.slice() }; }")
    res['atras_evento'] = {'ok': ev_atras['abierto'] and ev_atras['r'] == 'hecho' and ev_atras['pila'][-1] == 'inicio', **ev_atras}
    res['zoom_coleccion'] = {'ok': caras['imgs'] == caras['per'] and caras['per'] >= 1 and caras['txt'] == f"Tienes {caras['n1']} de 20" and txt2 == 'Tienes 1 de 1' and z0['ver'] and src0 and z0['lista'] == p1['n'] and p1['n'] >= 1 and z1['ver'] and src_ok and 'Eli' in z1['pie'] and 'Posada de San Boal' in z1['pie'] and z1['lista'] == eli and not z1['ficha']
        and z2['ver'] and z2b['ver'] and not z2b['ficha'] and cm == {'bloqueado': True, 'abre': True}
        and z3['ver'] and src3 and z3['int'] and not z3['ficha'] and z3['lista'] == 2 and tr['pila'] == 'trueque17' and tr['da'] == 't2_super_eli' and not tr['zoom']
        and not z4['ver'] and z4['ficha'] and z5['ver'] and not z5['ficha'] and not z6['ver'] and en6 == 1 and z7 and z7['ver'],
        'caras': caras, 'txt2': txt2, 'primero': [p1, z0], 'personaje': z1, 'pulsado': [z2['ver'], z2b['ver'], z2b['ficha']], 'menu': cm, 'carta': z3, 'intercambio': tr, 'sin_tener': [z4['ver'], z4['ficha']], 'jose': z5['ver'], 'mazo': [z6['ver'], en6], 'evento': z7}

    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1)[:9000])
print('TODO OK' if all(v.get('ok') for v in res.values()) else 'FALLOS: ' + ', '.join(k for k, v in res.items() if not v.get('ok')))
