"""v45 · Atrás del móvil dentro del juego; Colección con Cartas · Mazos · Intercambios y las temporadas y filtros dentro;
los hechizos del rival siempre a la vista; Personajes, Elementos y Lugares únicos. Uso: python3 t45_arreglos.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v45', exist_ok=True)
res = {}
DUP = """()=>{ const todas=[].concat(G.deck||[], G.cementerio||[], ...G.players.map(p=>(p.hand||[]).concat(Object.values(p.banca||{}).filter(Boolean), p.puesto?[p.puesto]:[])));
  const m={}; todas.filter(c=>c && c.red).forEach(c=>{ const k=c.tipo_carta+':'+c.personaje; m[k]=(m[k]||0)+1; }); return Object.entries(m).filter(([k,v])=>v>1); }"""
ATRAS = "()=>new Promise(r=>{ history.back(); setTimeout(r, 450); })"
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=40&seed=12', 400, 820, mobile=True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){}; HISTORIA.desbloquear(['Eli']); }")
    # ── 4) únicas: con la semilla en la que salían dos Eli, y en muchas partidas más ──
    P.evaluate("()=>{ EV43.jugar(); M48.ok('general');   /* v48: antes se elige el mazo */ IA8.ocupado=true; }"); P.wait_for_timeout(500)
    d0 = P.evaluate(DUP)
    tot = P.evaluate("""()=>{ let malas=0, n=0; const nombres=PERSONAJES_CARTAS.filter(p=>!p.t2).map(p=>p.name);
      for (let k=0;k<40;k++) { closePoster(); const yo=nombres[(k*7)%nombres.length], r=nombres.filter(n=>n!==yo).slice(k%15, k%15+3); partidaIA({ rivales: r.concat(k%2?['Eli']:[]), yo, mazo: 0 }); IA8.ocupado=true; n++;
        const todas=[].concat(G.deck, ...G.players.map(p=>p.hand.concat(Object.values(p.banca||{}).filter(Boolean)))); const m={}; todas.filter(c=>c.red).forEach(c=>{ const kk=c.tipo_carta+':'+c.personaje; m[kk]=(m[kk]||0)+1; });
        if (Object.values(m).some(v=>v>1)) malas++; if (G.players.some(p=>p.hand.length!==6)) malas += 100; } return { n, malas }; }""")
    # a mano: una copia del Personaje de un rival en tu mano sale y se repone
    fx = P.evaluate("""()=>{ closePoster(); partidaIA({ rivales:['Eli'], yo:'Sergy', mazo:60 }); IA8.ocupado=true; const e=G.players[1].banca.personaje, n0=G.players[0].hand.length;
      G.players[0].hand.push({ ...e, uid:'copia45' }); const q=unicasRojas45(); return { q, quedaCopia: G.players[0].hand.some(c=>c.uid==='copia45'), mano: G.players[0].hand.length, n0, enJuego: G.players[1].banca.personaje.uid===e.uid }; }""")
    res['personajes_unicos'] = {'ok': d0 == [] and tot['malas'] == 0 and fx['q'] == 1 and not fx['quedaCopia'] and fx['mano'] == fx['n0'] + 1 and fx['enJuego'], 'semilla12': d0, 'partidas': tot, 'a_mano': fx}
    # ── 3) hechizos del rival a la vista ──
    P.evaluate("()=>{ closePoster(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); IA8.ocupado=true; window._auto45=RT23.auto; RT23.auto=()=>false; }"); P.wait_for_timeout(400)
    P.evaluate("()=>{ window._sp=null; const t=HECHIZOS_TPL.find(x=>x.id==='h_premios'); EF.steal_ferlaner(1, { ...t, uid:'sp1', tipo_carta:'hechizo' }).then(()=>window._sp='fin'); }")
    try: P.wait_for_function("()=>document.querySelector('#rival35.ver .r35-ok')", timeout=8000, polling=100); ve = True
    except Exception: ve = False
    P.wait_for_timeout(300); P.screenshot(path='/tmp/v45/hechizo_rival.png')
    txt = P.evaluate("()=>(document.querySelector('#rival35')||{}).innerText||''")
    P.evaluate("()=>{ const b=document.querySelector('#rival35 .r35-ok'); if (b) b.click(); }"); P.wait_for_timeout(400)
    fin = P.evaluate("()=>window._sp")
    # el tuyo no sale; uno que ya salió «contra ti» no sale dos veces; uno que no hace nada, tampoco
    cuenta = P.evaluate("""async ()=>{ let n=0; const o=cartaRival35; cartaRival35=async()=>{ n++; return true; };
      const t=HECHIZOS_TPL.find(x=>x.id==='h_premios'); await EF.steal_ferlaner(0, { ...t, uid:'sp2', tipo_carta:'hechizo' }); const tuyo=n;
      VISTA35.add('sp3:0'); await EF.steal_ferlaner(2, { ...t, uid:'sp3', tipo_carta:'hechizo' }); const repetido=n-tuyo;
      const j=T2_TPL.find(x=>x.id==='t2_jose_malo'); G.cementerio=[]; await EF.jose_malo(1, { ...j, uid:'sp4', tipo_carta:'hechizo' }); const sinEfecto=n-tuyo-repetido;
      cartaRival35=o; return { tuyo, repetido, sinEfecto }; }""")
    P.evaluate("()=>{ RT23.auto=window._auto45; }")
    res['hechizo_rival'] = {'ok': ve and 'ha usado un hechizo' in txt and 'Premios Club de Campo' in txt and 'fichas Ferlaner' in txt and fin == 'fin' and cuenta == {'tuyo': 0, 'repetido': 0, 'sinEfecto': 0}, 'texto': txt[:200], 'c': cuenta}
    # ── 2) colección: Cartas · Mazos · Intercambios, y las temporadas dentro ──
    P.evaluate("()=>{ closePoster(); COL.cartas.t2_cho=1; COL.cartas[POOL[3].id]=2; colGuardar(); M7.abrir(); M7.ir('coleccion'); M7.tab='cartas'; M7.temporada=1; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v45/coleccion.png')
    LEE = """()=>{ const t=document.querySelector('.m7-tabs'), r=t.getBoundingClientRect(); const bs=[...t.querySelectorAll('button')];
      return { tabs: bs.map(b=>b.innerText.replace(/\\s+/g,' ').trim()), caben: bs.every(b=>{ const q=b.getBoundingClientRect(); return q.left>=r.left-1 && q.right<=r.right+1; }), scroll: t.scrollWidth<=t.clientWidth+1,
        temp: [...document.querySelectorAll('.m45-temp button')].map(b=>b.innerText.trim()+(b.classList.contains('on')?'*':'')), filtros: [...document.querySelectorAll('.m7-filtros button')].map(b=>b.innerText.replace(/\\s+/g,' ').trim()+(b.classList.contains('on')?'*':'')),
        celdas: document.querySelectorAll('.m7-grid .m7-cc').length, pers: document.querySelectorAll('.m8-per').length, esp: !!document.querySelector('.m14-esp, .m14-escalera, .m14-card, .m14-grid') || /Tienes \\d+ de 10/.test(document.body.innerText) }; }"""
    c1 = P.evaluate(LEE)
    P.evaluate("()=>{ M7.filtro='personajes'; M7.pinta(); }"); P.wait_for_timeout(300); c1p = P.evaluate(LEE)
    P.evaluate("()=>{ M7.filtro='especiales'; M7.pinta(); }"); P.wait_for_timeout(300); c1e = P.evaluate(LEE)
    P.evaluate("()=>{ M7.temporada=2; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(300); c2 = P.evaluate(LEE)
    P.evaluate("()=>{ M7.filtro='criatura'; M7.pinta(); }"); P.wait_for_timeout(300); c2c = P.evaluate(LEE)
    P.evaluate("()=>{ M7.filtro='personajes'; M7.pinta(); }"); P.wait_for_timeout(300); c2p = P.evaluate(LEE)
    P.evaluate("()=>{ M7.tab='t2'; M7.temporada=1; M7.pinta(); }"); P.wait_for_timeout(300); viejo = P.evaluate("()=>({ tab: M7.tab, t: M7.temporada })")
    res['coleccion'] = {'ok': c1['tabs'][0] == 'Cartas' and c1['tabs'][1].startswith('Mazos') and 'Intercambios' in c1['tabs'][2] and len(c1['tabs']) == 3 and c1['caben'] and c1['scroll']
        and c1['temp'] == ['1.ª temporada*', '2.ª temporada'] and 'Personajes' in c1['filtros'] and any('Especiales' in x for x in c1['filtros']) and c1['celdas'] == 245
        and c1p['pers'] == 20 and 'Personajes*' in c1p['filtros'] and c1e['esp'] and c2['temp'][1] == '2.ª temporada*' and c2['celdas'] == 5 and c2c['celdas'] == 3
        and not any('Instantáneas' in x or 'Objetos' in x for x in c2['filtros']) and c2p['pers'] == 1 and viejo == {'tab': 'cartas', 't': 2},
        'c1': c1, 'pers1': c1p['pers'], 'c2': c2, 'c2crit': c2c['celdas'], 'pers2': c2p['pers'], 'viejo': viejo}
    # en el editor de mazos y al elegir carta para un intercambio
    P.evaluate("()=>{ M7.nuevoMazo(); M7.temporada=2; M7.filtro='todas'; M7.pinta(); }"); P.wait_for_timeout(500)
    ed = P.evaluate("()=>({ temp: [...document.querySelectorAll('.m45-temp button')].map(b=>b.innerText.trim()+(b.classList.contains('on')?'*':'')), ids: [...document.querySelectorAll('.m7-grid .m7-cc img[data-mini]')].map(i=>i.dataset.mini) })")
    P.evaluate("()=>{ M7.temporada=1; M7.pinta(); }"); P.wait_for_timeout(300)
    ed1 = P.evaluate("()=>[...document.querySelectorAll('.m7-grid .m7-cc img[data-mini]')].map(i=>i.dataset.mini)")
    P.evaluate("()=>{ M7.ir('coleccion'); M7.tab='intercambio'; M7.pinta(); M7.temporada=1; INT17.nueva('codigo'); }"); P.wait_for_timeout(500)
    in1 = P.evaluate("()=>({ temp: document.querySelectorAll('.m45-temp button').length, ids: [...document.querySelectorAll('.m17-grid .m7-cc img[data-mini]')].map(i=>i.dataset.mini) })")
    P.evaluate("()=>{ M7.temporada=2; M7.pinta(); }"); P.wait_for_timeout(400)
    P.screenshot(path='/tmp/v45/intercambio_t2.png')
    in2 = P.evaluate("()=>({ ids: [...document.querySelectorAll('.m17-grid .m7-cc img[data-mini]')].map(i=>i.dataset.mini), tipos: [...document.querySelectorAll('.m45-tipos button')].map(b=>b.innerText.trim()) })")
    id3 = P.evaluate("()=>POOL[3].id")
    res['mazos_e_intercambios'] = {'ok': ed['temp'][1] == '2.ª temporada*' and ed['ids'] == ['t2_cho'] and 't2_cho' not in ed1 and id3 in ed1
        and in1['temp'] == 2 and 't2_cho' not in in1['ids'] and in2['ids'] == ['t2_cho'] and 'Todas' in in2['tipos'],
        'editor': ed, 'editor_t1': len(ed1), 'int1': len(in1['ids']), 'int2': in2}
    # ── 1) el botón de atrás del móvil ──
    P.evaluate("()=>{ M7.cerrar(); closePoster(); M7.abrir(); M7.ir('inicio'); }"); P.wait_for_timeout(300)
    a0 = P.evaluate("()=>({ listo: ATRAS45.listo, st: history.state && history.state.cdc45, url: location.href })")
    P.evaluate("()=>{ M7.ir('coleccion'); }"); P.wait_for_timeout(200)
    P.evaluate(ATRAS); m1 = P.evaluate("()=>({ pila: M7.pila.slice(), st: history.state && history.state.cdc45 })")
    P.evaluate("()=>M7.carta(POOL[3].id)"); P.wait_for_timeout(300)
    P.evaluate(ATRAS); m2 = P.evaluate("()=>({ ov: document.getElementById('overlay').style.display, pila: M7.pila.length })")
    P.evaluate(ATRAS); P.wait_for_timeout(200)
    m3 = P.evaluate("()=>({ st: history.state && history.state.cdc45, url: location.href, aviso: document.body.innerText.includes('Pulsa atrás otra vez para salir'), abierto: M7.abierto() })")
    P.wait_for_timeout(2600); m4 = P.evaluate("()=>history.state && history.state.cdc45")
    # en partida: atrás abre el menú de la partida; otra vez, lo cierra; con una decisión pendiente no se cierra
    P.evaluate("()=>{ closePoster(); partidaIA({ rivales:['Lele'], yo:'Sergy', mazo:60 }); IA8.ocupado=true; }"); P.wait_for_timeout(500)
    P.evaluate(ATRAS); g1 = P.evaluate("()=>({ ov: document.getElementById('overlay').style.display, txt: (document.querySelector('#modal h2')||{}).textContent })")
    P.evaluate(ATRAS); g2 = P.evaluate("()=>document.getElementById('overlay').style.display")
    P.evaluate("()=>{ window._dec=null; conDueno(0, ()=>ui.siNo({ titulo:'¿Seguro?', texto:'prueba' })).then(v=>window._dec=v); }"); P.wait_for_timeout(300)
    P.evaluate(ATRAS); g3 = P.evaluate("()=>({ ov: document.getElementById('overlay').style.display, dec: window._dec, en: G && !!G.players })")
    P.evaluate("()=>{ _uiPick(false); }"); P.wait_for_timeout(200)
    # el sobre morado: atrás salta al resumen y, otra vez, lo cierra
    P.evaluate("()=>{ closePoster(); M7.abrir(); M7.ir('evento'); COL.t2.sobres=1; T2_43.abrir(); }"); P.wait_for_timeout(500)
    P.evaluate(ATRAS); s1 = P.evaluate("()=>({ on: SOBRE7.on, fase: SOBRE7.fase })")
    P.evaluate(ATRAS); s2 = P.evaluate("()=>({ on: SOBRE7.on, pag: M7.pila.slice(-1)[0] })")
    res['atras'] = {'ok': a0['listo'] and a0['st'] == 'app' and m1['pila'] == ['inicio'] and m1['st'] == 'app' and m2['ov'] == 'none' and m2['pila'] == 1
        and m3['st'] == 'base' and m3['url'] == a0['url'] and m3['aviso'] and m3['abierto'] and m4 == 'app'
        and g1['ov'] == 'flex' and g1['txt'] == 'Menú de la partida' and g2 == 'none' and g3['ov'] == 'flex' and g3['dec'] is None and g3['en']
        and s1['on'] and s1['fase'] == 'resumen' and not s2['on'] and s2['pag'] == 'evento',
        'inicio': a0, 'menu': [m1, m2, m3, m4], 'partida': [g1, g2, g3], 'sobre': [s1, s2]}
    errs = [l[:220] for l in logs if 'PAGEERROR' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:5]}
    b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:700])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
