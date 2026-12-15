"""v43 · Evento de diciembre: casilla morada, combate 1 contra 1 contra Eli, sobre morado de la 2.ª temporada (1 carta de 5,
pesos 1·1·1·½·⅓), Eli desbloqueada, pestaña «2.ª temporada» y filtro en el editor de mazos, y las habilidades de
Super Eli, La joven del aro y Jose malo nunca muere. Uso: python3 t43_evento.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v43', exist_ok=True)
res = {}
FIN = """(gana)=>{ const o = window._calcOrig || (window._calcOrig = calcPts);
  calcPts = function(p, i){ const r = o(p, i); return {...r, total: (i === G.humano) === gana ? 99 : 1}; };
  try { endGame(); } finally { calcPts = o; } }"""
IDS = ['t2_klaroh', 't2_jose_malo', 't2_cho', 't2_joven_aro', 't2_super_eli']
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v45.html?tweenspeed=40&seed=5', 420, 860, mobile=True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); }")
    # ── datos: las 5 cartas, sus fotos, Eli y su banca, fuera del sobre azul ──
    d = P.evaluate("""()=>({ t2: T2_TPL.map(t=>[t.id, t.n, rarezaDe(t), tipoCartaTpl(t)]), enPool: POOL.filter(t=>t.t2).length, pool: POOL.length,
      enMazoPartida: [CRIATURAS_TPL.filter(t=>t.t2).length, LEGENDARIAS_TPL.filter(t=>t.t2).length, HECHIZOS_TPL.filter(t=>t.t2).length],
      fotos: ['t2_klaroh','t2_jose_malo','t2_cho','t2_joven_aro','t2_super_eli','Eli_personaje','Eli_elemento','Eli_lugar'].map(k=>!!(CARD_IMG_CACHE[k] && CARD_IMG_CACHE[k].naturalWidth>0)),
      eli: PERSONAJES_CARTAS.find(p=>p.name==='Eli'), npers: PERSONAJES_CARTAS.length, avatar: !!(typeof AV_FOTOS!=='undefined' && AV_FOTOS.Eli),
      habs: [!!HABS.super_eli, !!HABS.joven_aro, typeof EF.jose_malo], pers20: RETOS.find(r=>r.id==='pers20').prog() })""")
    rar = {x[0]: x[2] for x in d['t2']}
    res['datos'] = {'ok': d['enPool'] == 0 and d['pool'] == 245 and d['enMazoPartida'] == [3, 1, 1] and all(d['fotos']) and d['eli'] and d['eli']['elemento'] == 'Pizza'
                    and d['eli']['lugar'] == 'Posada de San Boal' and d['npers'] == 21 and d['avatar'] and d['habs'] == [True, True, 'function'] and d['pers20'][1] == 20
                    and rar == {'t2_klaroh': 'C', 't2_cho': 'C', 't2_super_eli': 'U', 't2_jose_malo': 'U', 't2_joven_aro': 'L'}, **d}
    # ── la casilla morada: la primera, a lo ancho y fina ──
    P.evaluate("()=>{ M7.abrir(); M7.ir('inicio'); }"); P.wait_for_timeout(900)
    P.screenshot(path='/tmp/v43/inicio.png')
    t = P.evaluate("""()=>{ const g=document.querySelector('.m7-tiles'), a=g.children[0], b=g.children[1], c=[...g.children].find(x=>/Un jugador/.test(x.textContent));
      const ra=a.getBoundingClientRect(), rg=g.getBoundingClientRect(), rc=c.getBoundingClientRect(), cs=getComputedStyle(a);
      return { primera: a.classList.contains('e43-tile'), texto: a.innerText.replace(/\\s+/g,' '), ancho: +(ra.width/rg.width).toFixed(2), alto: Math.round(ra.height), altoOtra: Math.round(rc.height),
        fondo: cs.backgroundImage.includes('linear-gradient') && /rgb\\((59, 17, 102|106, 42, 168|155, 82, 214)/.test(cs.backgroundImage), segunda: b.innerText.split('\\n')[0] }; }""")
    res['casilla_morada'] = {'ok': t['primera'] and 'Evento de diciembre' in t['texto'] and t['ancho'] > 0.97 and t['alto'] < 0.7 * t['altoOtra'] and t['fondo'], **t}
    # ── la página del evento ──
    P.evaluate("()=>M7.ir('evento')"); P.wait_for_timeout(800)
    P.screenshot(path='/tmp/v43/evento.png')
    ev = P.evaluate("""()=>({ tit: document.querySelector('.m7-top h1').textContent, boton: !!document.querySelector('.e43-btn'), cartas: document.querySelectorAll('.e43-c').length,
      probs: [...document.querySelectorAll('.e43-c small')].map(s=>s.innerText), sobre: !!document.querySelector('.e43-sobre .s7-sobre.morado') })""")
    res['pagina_evento'] = {'ok': ev['tit'] == 'Evento de diciembre' and ev['boton'] and ev['cartas'] == 5 and ev['sobre'], **ev}
    # ── las probabilidades del sobre morado: 1 · 1 · 1 · ½ · ⅓ ──
    pr = P.evaluate("""()=>{ const n=60000, c={}; for (let i=0;i<n;i++){ const t=cartaT2Azar(); c[t.id]=(c[t.id]||0)+1; }
      return { teo: Object.fromEntries(T2_TPL.map(t=>[t.id, +(probT2(t)*100).toFixed(2)])), real: Object.fromEntries(Object.entries(c).map(([k,v])=>[k, +(v/n*100).toFixed(2)])) }; }""")
    teo, real = pr['teo'], pr['real']
    res['probabilidades'] = {'ok': abs(teo['t2_cho'] - 26.09) < 0.05 and abs(teo['t2_jose_malo'] - 13.04) < 0.05 and abs(teo['t2_joven_aro'] - 8.70) < 0.05
                             and all(abs(real[k] - teo[k]) < 1.0 for k in IDS) and real['t2_jose_malo'] < real['t2_cho'] and real['t2_joven_aro'] < real['t2_jose_malo'], **pr}
    # ── el combate contra Eli: 1 contra 1, en la Posada (bar), con las 5 cartas en el mazo ──
    P.evaluate("()=>{ renderer.render=function(){}; EV43.jugar(); }"); P.wait_for_timeout(700)
    c = P.evaluate("""()=>({ modo: G.modo, evento: G.evento, jug: G.players.length, pers: G.personajesAsign.map(x=>x.name), esc: G.escenario,
      t2: T2_TPL.map(t=>G.deck.some(c=>c.id===t.id) || G.players.some(p=>p.hand.some(c=>c.id===t.id))), banca: ['personaje','elemento','lugar'].map(k=>G.deck.concat(...G.players.map(p=>p.hand.concat(Object.values(p.banca||{}).filter(Boolean)))).some(c=>c.tipo_carta===k && c.personaje==='Eli')), activa: (G.players[1].banca.personaje||{}).personaje })""")
    res['combate_eli'] = {'ok': c['modo'] == 'ia' and c['evento'] == 'eli' and c['jug'] == 2 and c['pers'][1] == 'Eli' and c['pers'][0] != 'Eli' and c['esc'] == 'bar' and all(c['t2']) and all(c['banca']) and c['activa'] == 'Eli', **c}
    # perder: no hay sobre, y se puede reintentar
    P.evaluate(FIN, False); P.wait_for_timeout(300)
    pe = P.evaluate("()=>({ sobres: COL.t2.sobres, eli: HISTORIA.desbloqueados().includes('Eli'), fin: (document.querySelector('.m8-fin')||{}).innerText, bot: [...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim()) })")
    P.evaluate("()=>{ [...document.querySelectorAll('#modal button')].find(b=>/Reintentar/.test(b.textContent)).click(); }"); P.wait_for_timeout(500)
    re = P.evaluate("()=>({ evento: G.evento, fin: !!G.finished, pers: G.personajesAsign.map(x=>x.name) })")
    res['perder'] = {'ok': pe['sobres'] == 0 and not pe['eli'] and 'Eli gana' in pe['fin'] and any('Reintentar' in x for x in pe['bot']) and re['evento'] == 'eli' and not re['fin'] and re['pers'][1] == 'Eli', 'p': pe, 'reintento': re}
    # ganar: un sobre morado y Eli desbloqueada; ganar otra vez: otro sobre
    P.evaluate(FIN, True); P.wait_for_timeout(300)
    P.screenshot(path='/tmp/v43/fin_gana.png')
    g1 = P.evaluate("()=>({ sobres: COL.t2.sobres, vic: COL.t2.victorias, eli: HISTORIA.desbloqueados().includes('Eli'), fin: (document.querySelector('.m8-fin')||{}).innerText, bot: [...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim()) })")
    P.evaluate("()=>{ closePoster(); M7.salirFin(); EV43.jugar(); }"); P.wait_for_timeout(500)
    P.evaluate(FIN, True); P.wait_for_timeout(300)
    g2 = P.evaluate("()=>({ sobres: COL.t2.sobres, vic: COL.t2.victorias, fin: (document.querySelector('.m8-fin')||{}).innerText })")
    res['ganar'] = {'ok': g1['sobres'] == 1 and g1['vic'] == 1 and g1['eli'] and '¡Has derrotado a Eli!' in g1['fin'] and 'Sobre morado' in g1['fin'] and 'Nueva personaje: Eli' in g1['fin']
                    and any('Abrir el sobre morado' in x for x in g1['bot']) and g2['sobres'] == 2 and g2['vic'] == 2 and 'Nueva personaje' not in g2['fin'], 'g1': g1, 'g2': g2}
    # ── abrir el sobre morado desde el final de la partida ──
    antes = P.evaluate("()=>JSON.stringify(Object.fromEntries(T2_TPL.map(t=>[t.id, COL.cartas[t.id]||0])))")
    P.evaluate("()=>{ [...document.querySelectorAll('#modal button')].find(b=>/Abrir el sobre morado/.test(b.textContent)).click(); }"); P.wait_for_timeout(900)
    P.screenshot(path='/tmp/v43/sobre_morado.png')
    so = P.evaluate("""()=>({ on: SOBRE7.on, morado: !!(SOBRE7.res && SOBRE7.res.morado), n: SOBRE7.res && SOBRE7.res.cartas.length, carta: SOBRE7.res && SOBRE7.res.cartas[0].t.id,
      img: (document.querySelector('#s7 .s7-sobre img, .s7-pack .s7-sobre img')||{}).src === packMorado43(), sobres: COL.t2.sobres, pag: M7.pila.slice(-1)[0], vic: !!document.querySelector('.v17-vic') })""")
    P.evaluate("()=>s7Saltar()"); P.wait_for_timeout(700)
    P.screenshot(path='/tmp/v43/sobre_resumen.png')
    rs = P.evaluate("()=>{ const el=_s7el(); return { tit: (el.querySelector('.s7-tit')||{}).textContent, cuenta: (el.querySelector('.s7-cuenta')||{}).innerText, bots: [...el.querySelectorAll('.s7-bots button')].map(b=>b.textContent.trim()) }; }")
    P.evaluate("()=>s7Otro()"); P.wait_for_timeout(700); P.evaluate("()=>s7Saltar()"); P.wait_for_timeout(500)
    rs2 = P.evaluate("()=>({ sobres: COL.t2.sobres, bots: [..._s7el().querySelectorAll('.s7-bots button')].map(b=>b.textContent.trim()), cartas: Object.fromEntries(T2_TPL.map(t=>[t.id, COL.cartas[t.id]||0])) })")
    tot = sum(rs2['cartas'].values()) - sum(json.loads(antes).values())
    res['sobre_morado'] = {'ok': so['on'] and so['morado'] and so['n'] == 1 and so['carta'] in IDS and so['img'] and so['sobres'] == 1 and so['pag'] == 'evento'
                           and rs['tit'] == 'Sobre morado · 2.ª temporada' and not so['vic'] and any('Abrir otro sobre morado (1)' in x for x in rs['bots']) and rs2['sobres'] == 0
                           and not any('Abrir otro' in x for x in rs2['bots']) and tot == 2, 'abre': so, 'resumen': rs, 'despues': rs2}
    # sin sobres no se abre nada
    P.evaluate("()=>s7Cerrar()"); vacio = P.evaluate("()=>T2_43.abrir()")
    res['sin_sobres'] = {'ok': vacio is None}
    # ── la pestaña «2.ª temporada» en la colección ──
    P.evaluate("()=>{ COL.cartas.t2_cho=(COL.cartas.t2_cho||0)+1; COL.cartas.t2_klaroh=(COL.cartas.t2_klaroh||0)+2; COL.cartas.t2_super_eli=(COL.cartas.t2_super_eli||0)+1; colGuardar(); M7.tab='t2'; M7.ir('coleccion'); }"); P.wait_for_timeout(900)
    P.screenshot(path='/tmp/v43/coleccion_t2.png')
    co = P.evaluate("""()=>({ tabs: [...document.querySelectorAll('.m7-tabs button')].map(b=>b.textContent.trim()), on: (document.querySelector('.m45-temp button.on')||{}).textContent,
      celdas: document.querySelectorAll('.m7-grid .m7-cc').length, mias: document.querySelectorAll('.m7-grid .m7-cc:not(.no)').length, prog: (document.querySelector('.e43-prog')||{}).innerText || '' })""")
    P.evaluate("()=>{ M7.tab='cartas'; M7.temporada=1; M7.pinta(); }"); P.wait_for_timeout(300)
    co1 = P.evaluate("()=>({ celdas: document.querySelectorAll('.m7-grid .m7-cc').length, t2: [...document.querySelectorAll('.m7-grid .m7-cc small')].some(s=>/nº 24[6-9]|nº 250/.test(s.textContent)) })")
    res['pestana_t2'] = {'ok': co['tabs'][0] == 'Cartas' and len(co['tabs']) == 3 and co['on'] == '2.ª temporada' and co['celdas'] == 5 and co['mias'] >= 3 and 'de 5 cartas' in co['prog'] and co1['celdas'] == 245 and not co1['t2'], 'c': co, 'cartas': co1}
    # ── y en el editor de mazos: un filtro para meterlas ──
    P.evaluate("()=>{ M7.nuevoMazo(); }"); P.wait_for_timeout(500)
    P.evaluate("()=>{ M7.temporada=2; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(500)
    P.screenshot(path='/tmp/v43/mazo_t2.png')
    mz = P.evaluate("""()=>{ const chip=document.querySelector('.m45-temp button.t2'); const ids=[...document.querySelectorAll('.m7-grid .m7-cc img[data-mini]')].map(i=>i.dataset.mini);
      M7.meter('t2_cho'); M7.meter('t2_klaroh'); const m=M7._mazo(); return { chip: !!chip && chip.classList.contains('on'), ids, mazo: m.cartas }; }""")
    res['mazo_t2'] = {'ok': mz['chip'] and set(mz['ids']) <= set(IDS) and 't2_cho' in mz['ids'] and mz['mazo'].get('t2_cho') == 1 and mz['mazo'].get('t2_klaroh') == 1, **mz}
    # ── Eli desbloqueada: jugable, con su avatar; la pestaña de personajes ──
    P.evaluate("()=>{ M7.filtro='todas'; M7.tab='personajes'; M7.ir('coleccion'); }"); P.wait_for_timeout(500)
    pe2 = P.evaluate("()=>{ const e=[...document.querySelectorAll('.m8-per')].find(x=>/Eli/.test(x.textContent)); return e ? { no: e.classList.contains('no'), txt: e.innerText } : null; }")
    res['eli_jugable'] = {'ok': pe2 and not pe2['no'] and 'Posada de San Boal' in pe2['txt'] and 'Pizza' in pe2['txt'], 'p': pe2}
    # ── modo prueba: Eli no sale al azar; el resto de personajes sí ──
    sp = P.evaluate("""()=>{ let eli=0; const o=Math.random; for (let i=0;i<40;i++) { const f=sinT2_43(()=>PERSONAJES_CARTAS.map(p=>p.name)); if (f().includes('Eli')) eli++; } return { eli, n: PERSONAJES_CARTAS.length, conDeja: sinT2_43(()=>PERSONAJES_CARTAS.map(p=>p.name), ()=>['Eli'])().includes('Eli') }; }""")
    res['eli_al_azar'] = {'ok': sp['eli'] == 0 and sp['n'] == 21 and sp['conDeja'], **sp}
    # ── habilidades ──
    P.evaluate("()=>{ closePoster(); M7.cerrar(); partidaIA({ rivales:['Laura','Mario'], yo:'Sergy', mazo:70 }); IA8.ocupado=true; }"); P.wait_for_timeout(600)
    se = P.evaluate("""async ()=>{ const o=ui.siNo, out={}; const ctx={ atk: 0, def: 1, efectos: [] };
      ui.siNo=async()=>true; await HABS.super_eli.usar({name:'Super Eli'}, 0, ctx, 'a'); out.si = ctx.efectos.map(e=>[e.kind, e.v]);
      const ctx2={ atk: 0, def: 1, efectos: [] }; ui.siNo=async()=>false; await HABS.super_eli.usar({name:'Super Eli'}, 0, ctx2, 'a'); out.no = ctx2.efectos.length; ui.siNo=o; return out; }""")
    res['super_eli'] = {'ok': se['si'] == [['add', 2]] and se['no'] == 0, **se}
    ja = P.evaluate("""async ()=>{ const o=window.tirarEspecial, P0=G.players[0], L=PERSONAJES_CARTAS.find(p=>p.name==='Laura'), M=PERSONAJES_CARTAS.find(p=>p.name==='Mario');
      G.players[1].banca.personaje = { ...L, personaje: 'Laura', tipo_carta: 'personaje' }; G.players[2].banca.personaje = { ...M, personaje: 'Mario', tipo_carta: 'personaje' };
      const out = { genero: [generoPersonaje43(1), generoPersonaje43(2)] };
      window.tirarEspecial = async()=>true; await HABS.joven_aro.usar({name:'La joven del aro'}, 0);
      out.mas = [protegidoContra(0, 1), protegidoContra(0, 2)]; out.estado = estadosDe(0).map(x=>x[1]).join(' | ');
      window.tirarEspecial = async()=>false; await HABS.joven_aro.usar({name:'La joven del aro'}, 0);
      out.menos = [protegidoContra(0, 1), protegidoContra(0, 2)]; out.escudos = (G._escudos||[]).filter(x=>x.pid===0).length;
      G.players[1].banca.personaje = null; out.sinPersonaje = protegidoContra(0, 1);
      window.tirarEspecial = o; return out; }""")
    res['joven_aro'] = {'ok': ja['genero'] == ['f', 'm'] and ja['mas'] == ['La joven del aro', None] and ja['menos'] == [None, 'La joven del aro'] and ja['escudos'] == 1
                        and ja['sinPersonaje'] is None and 'femenino' in ja['estado'], **ja}
    jm = P.evaluate("""async ()=>{ const out={}, J=JOSES_TPL[0], card={...T2_TPL.find(t=>t.id==='t2_jose_malo')}, auto=RT23.auto; RT23.auto=()=>true;
      G.cementerio = []; out.vacio = await EF.jose_malo(0, card);
      let exitos=0, mal=0, rotos=0;
      for (let k=0;k<60;k++) {
        const jose={...J, uid:'jt'+k, tipo_carta:'jose', mod:3}; const otras=[1,2,3,4,5,6,7].map(i=>({ id:'x'+i, name:'Otra '+i, uid:'o'+k+'_'+i, tipo_carta:'criatura' }));
        G.cementerio = otras.concat([jose]); G.players[0].hand = [];
        await EF.jose_malo(0, card);
        const enMano = G.players[0].hand.some(c=>c.uid===jose.uid), enCem = G.cementerio.some(c=>c.uid===jose.uid);
        if (enMano && !enCem && jose.mod===0) exitos++; else if (!enMano && enCem && G.cementerio.length===8) mal++; else rotos++;
      }
      RT23.auto=auto; return { ...out, exitos, mal, rotos }; }""")
    res['jose_malo_azar'] = {'ok': jm['vacio'] == 'sinEfecto' and jm['rotos'] == 0 and jm['exitos'] >= 3 and jm['mal'] >= 30, **jm}
    # una persona elige boca abajo: con un solo Jose en el cementerio, lo encuentra seguro y le sale el abanico
    P.evaluate("""()=>{ window._auto43=RT23.auto; RT23.auto=()=>false; const J=JOSES_TPL[1]; G.cementerio=[{...J, uid:'jx', tipo_carta:'jose'}]; G.players[0].hand=[]; window._jm=null;
      EF.jose_malo(0, {...T2_TPL.find(t=>t.id==='t2_jose_malo')}).then(r=>window._jm='hecho'); }""")
    try:
        P.wait_for_function("()=>document.querySelector('#modal .ui-cards.d39 .ui-card')", timeout=15000, polling=150); P.wait_for_timeout(500)
        P.screenshot(path='/tmp/v43/jose_malo_abanico.png')
        P.evaluate("()=>document.querySelector('#modal .ui-cards.d39 .ui-card').click()"); P.wait_for_timeout(300)
        P.evaluate("()=>{ const b=[...document.querySelectorAll('#modal button')].find(b=>/Aceptar|Elegir|Coger|Listo|Hecho/.test(b.textContent)); if (b) b.click(); }")
        P.wait_for_function("()=>window._jm==='hecho'", timeout=15000, polling=150)
        jh = P.evaluate("()=>({ mano: G.players[0].hand.map(c=>c.uid), cem: G.cementerio.length })")
        P.evaluate("()=>{ RT23.auto=window._auto43; }")
    except Exception as ex:
        jh = {'err': str(ex)[:120]}
    res['jose_malo_persona'] = {'ok': jh.get('mano') == ['jx'] and jh.get('cem') == 0, **jh}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:6]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
