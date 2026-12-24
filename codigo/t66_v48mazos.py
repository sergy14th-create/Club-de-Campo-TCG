"""v48 · Antes de empezar se elige el mazo general o el de cada uno (partida rápida, evento contra Eli, «otra vez» y modo
prueba; el modo historia, siempre el general). Con mazos individuales cada jugador roba del suyo.
Uso: python3 t48_mazos.py"""
import json, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v48', exist_ok=True)
res = {}
# una colección con un mazo completo («Mi mazo») y otro a medias
PREP = """()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){};
  const ids = mazoAzar48(); const cartas = {}; ids.forEach(k => cartas[k] = (cartas[k] || 0) + 1);
  Object.keys(cartas).forEach(k => COL.cartas[k] = Math.max(COL.cartas[k] || 0, 2));
  COL.mazos = [{ id: 'mzP', nombre: 'Mi mazo', cartas }, { id: 'mzQ', nombre: 'A medias', cartas: { [ids[0]]: 1 } }]; COL.mazoActivo = 'mzP'; colGuardar();
  window._mio = ids.slice().sort(); return { n: ids.length, ok: mazoValido(COL.mazos[0]).ok }; }"""
# reparto: cartas de cada jugador (mazo + mano), que no se mezclan entre jugadores
REPARTO = """()=>{ const r = { modo: G.mazoModo || null, n: G.players.length, act: G._mazoAct, turn: G.turn, mismo: G.mazos ? G.deck === G.mazos[G._mazoAct] : null };
  if (!G.mazos) return r;
  r.mazos = G.mazos.map(m => m.length); r.manos = G.players.map(p => p.hand.length);
  const norm = (i) => G.mazos[i].concat(G.players[i].hand).filter(c => !['fase','corrupta','fin_partida'].includes(c.tipo_carta) && !c.red).map(c => c.id).sort();
  r.mio = JSON.stringify(norm(G.humano ?? 0)) === JSON.stringify(window._mio);
  r.reglas = G.players.map((p, i) => reglasOk48(norm(i)));
  r.rojas = G.players.map((p, i) => G.mazos[i].concat(p.hand).filter(c => c.red).map(c => c.tipo_carta + ':' + (c.personaje === G.personajesAsign[i].name)).sort().join(','));
  r.esp = ['fase', 'corrupta'].map(t => G.mazos.reduce((a, m, i) => a + m.concat(G.players[i].hand).filter(c => c.tipo_carta === t).length, 0));
  const uids = []; G.mazos.forEach((m, i) => m.concat(G.players[i].hand).forEach(c => uids.push(c.uid))); r.repes = uids.length - new Set(uids).size;
  return r; }"""
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=40&seed=21', 400, 820, mobile=True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    pr = P.evaluate(PREP)

    # ── la ventana de elegir, en la partida rápida ──
    P.evaluate("()=>{ M7.abrir(); M7.ir('un'); }"); P.wait_for_timeout(500)
    P.evaluate("()=>{ document.getElementById('m8riv').value='2'; M7.rapida(); }"); P.wait_for_timeout(500)
    P.screenshot(path='/tmp/v48/elegir.png')
    ve = P.evaluate("()=>({ txt: document.getElementById('modal').innerText.replace(/\\s+/g,' '), sel: [...document.querySelectorAll('#m48sel option')].map(o=>o.textContent), boton: !!document.querySelector('#modal .m48-op .btn.g') })")
    P.evaluate("()=>{ M48.ok('propio'); IA8.ocupado = true; }"); P.wait_for_timeout(800)   # la IA quieta mientras se mira el reparto
    r1 = P.evaluate(REPARTO)
    res['rapida_con_tu_mazo'] = {'ok': pr['ok'] and 'Mazo general' in ve['txt'] and 'Tu mazo' in ve['txt'] and ve['sel'] == [] and '«Mi mazo»' in ve['txt'] and ve['boton']
        and r1['modo'] == 'individual' and r1['n'] == 3 and r1['mismo'] and r1['mio'] and all(r1['reglas']) and r1['manos'] == [6, 6, 6]
        and all(x == 'elemento:true,lugar:true' for x in r1['rojas']) and r1['esp'] == [2, 1] and r1['repes'] == 0 and sum(r1['mazos']) == 3 * 42 + 3 - 18,
        'ventana': ve['txt'][:220], 'reparto': r1}

    # ── robar y pasar turno: cada uno de su mazo ──
    rb = P.evaluate("""()=>{ IA8.ocupado = true; G.turn = 0; mazoActivo48(0); G.robado = false; G.discardMode = false;
      const antes = G.mazos.map(m => m.length), arriba = G.mazos[0][G.mazos[0].length - 1].uid; doRobar();
      const tras = G.mazos.map(m => m.length), enMano = G.players[0].hand.some(c => c.uid === arriba) || G.phase > 1;
      drawFor(2, true); const tras2 = G.mazos.map(m => m.length);
      G.robado = true; nextTurn(); const turno = G.turn, act = G._mazoAct;
      return { antes, tras, tras2, enMano, turno, act, mismo: G.deck === G.mazos[G._mazoAct] }; }""")
    res['robar_y_turnos'] = {'ok': rb['tras'][0] in (rb['antes'][0] - 1, rb['antes'][0] - 2) and rb['tras'][1:] == rb['antes'][1:] and rb['enMano']
        and rb['tras2'][2] == rb['tras'][2] - 1 and rb['act'] == rb['turno'] and rb['mismo'], **rb}

    # ── un efecto que saca cartas del mazo usa el de quien lo juega ──
    ef = P.evaluate("""async ()=>{ mazoActivo48(G.turn); const otro = (G.turn + 1) % G.players.length, rojas = () => G.mazos.map(m => m.filter(c => c.red).length);
      const antes = rojas(), o = ui.siNo; ui.siNo = async () => true;
      try { await EF.roba_rojas_terraza(otro, { uid: 'efx', name: 'De aquí no nos mueven', tipo_carta: 'hechizo' }); } finally { ui.siNo = o; }
      return { otro, antes, tras: rojas(), act: G._mazoAct, turno: G.turn, mismo: G.deck === G.mazos[G._mazoAct] }; }""")
    cambia = [i for i in range(len(ef['antes'])) if ef['antes'][i] != ef['tras'][i]]
    res['efectos'] = {'ok': ef['act'] == ef['turno'] and ef['mismo'] and cambia == [ef['otro']] and ef['tras'][ef['otro']] == max(0, ef['antes'][ef['otro']] - 2), **ef, 'cambian': cambia}

    # ── se acaba el mazo de quien tiene que robar: se acaba la partida ──
    fi = P.evaluate("""()=>{ const t = G.turn; G.mazos[t].length = 0; G.robado = false; G.discardMode = false; G._flujo = false; doRobar(); return { fin: !!G.finished }; }""")
    P.wait_for_timeout(800)
    res['fin_de_mazo'] = {'ok': fi['fin'], **fi}

    # ── «otra vez» repite con el mismo mazo; guardar y continuar ──
    P.evaluate("()=>{ closePoster(); }")
    ot = P.evaluate("""()=>{ const o = G.iaOpts; partidaIA(o); IA8.ocupado = true; return { m48: o.mazo48, modo: G.mazoModo || null }; }""")
    gs = P.evaluate("""()=>{ const tam = G.mazos.map(m => m.length), act = G._mazoAct; saveGame('prueba'); const d = readSave(); G = {}; resumeGame();
      return { tam0: tam, tam1: G.mazos.map(m => m.length), act0: act, act1: G._mazoAct, mismo: G.deck === G.mazos[G._mazoAct], modo: G.mazoModo }; }""")
    res['otra_vez_y_guardar'] = {'ok': ot['modo'] == 'individual' and ot['m48'] and ot['m48']['id'] == 'mzP' and gs['tam0'] == gs['tam1'] and gs['act0'] == gs['act1'] and gs['mismo'] and gs['modo'] == 'individual', 'otra': ot, 'guardar': gs}

    # ── el mazo general: como siempre ──
    P.evaluate("()=>{ closePoster(); M7.abrir(); M7.ir('un'); }"); P.wait_for_timeout(400)
    P.evaluate("()=>{ M7.rapida(); }"); P.wait_for_timeout(400)
    pref = P.evaluate("()=>!!document.querySelector('#modal .m48-op.on .btn.g')")
    P.evaluate("()=>M48.ok('general')"); P.wait_for_timeout(600)
    ge = P.evaluate("()=>({ mazos: !!G.mazos, deck: G.deck.length, manos: G.players.map(p=>p.hand.length), modo: G.modo, m48: G.iaOpts.mazo48 })")
    res['mazo_general'] = {'ok': pref and not ge['mazos'] and ge['deck'] > 20 and all(x == 6 for x in ge['manos']) and ge['m48'] is None, **ge, 'recuerda_propio': pref}

    # ── sin un mazo completo: «Tu mazo» no se puede elegir y dice por qué ──
    P.evaluate("()=>{ closePoster(); COL.mazoActivo='mzQ'; COL.mazos=[COL.mazos[1]]; colGuardar(); M7.abrir(); M7.ir('un'); }"); P.wait_for_timeout(400)
    P.evaluate("()=>{ M7.rapida(); }"); P.wait_for_timeout(400)
    P.screenshot(path='/tmp/v48/sin_mazo.png')
    sm = P.evaluate("()=>({ txt: document.getElementById('modal').innerText.replace(/\\s+/g,' '), off: !!document.querySelector('#modal .m48-op.off'), jugar: !!document.querySelector('#modal .m48-op .btn.g') })")
    P.evaluate("()=>{ M48.ok('propio'); }"); P.wait_for_timeout(300)
    sigue = P.evaluate("()=>document.getElementById('overlay').style.display==='flex'")
    res['sin_mazo_completo'] = {'ok': sm['off'] and not sm['jugar'] and 'A medias' in sm['txt'] and 'Preparar un mazo' in sm['txt'] and sigue, 'txt': sm['txt'][:240]}

    # ── el evento contra Eli: ella juega con las 5 cartas de su temporada ──
    P.evaluate(PREP); P.evaluate("()=>{ closePoster(); HISTORIA.desbloquear(['Eli']); M7.abrir(); M7.ir('evento'); }"); P.wait_for_timeout(500)
    P.evaluate("()=>EV43.jugar()"); P.wait_for_timeout(400)
    tit = P.evaluate("()=>document.getElementById('modal').innerText.slice(0, 160)")
    P.evaluate("()=>M48.ok('propio')"); P.wait_for_timeout(800)
    el = P.evaluate("""()=>{ const e = G.personajesAsign.findIndex(p => p.name === 'Eli'); const suyas = G.mazos[e].concat(G.players[e].hand).map(c => c.id);
      return { e, t2: T2_TPL.every(t => suyas.includes(t.id)), evento: G.evento, n: G.players.length, reglas: reglasOk48(suyas.filter(k => TPL_POR_ID[k])) }; }""")
    # perder y «Reintentar»: sin volver a preguntar, con el mismo mazo
    P.evaluate("()=>{ IA8.ocupado=true; const o = calcPts; calcPts = function(p, i){ const r = o(p, i); return {...r, total: i === G.humano ? 1 : 99}; }; try { endGame(); } finally { calcPts = o; } }"); P.wait_for_timeout(600)
    bt = P.evaluate("()=>[...document.querySelectorAll('#modal button')].map(b=>b.getAttribute('onclick')||'').filter(x=>/EV43/.test(x))")
    P.evaluate("()=>{ const b=[...document.querySelectorAll('#modal button')].find(b=>/Reintentar/.test(b.textContent)); if (b) b.click(); }"); P.wait_for_timeout(800)
    rt = P.evaluate("()=>({ fin: !!G.finished, modo: G.mazoModo || null, evento: G.evento, ventana: /mazo jugáis/.test((document.getElementById('modal')||{}).innerText||'') && document.getElementById('overlay').style.display==='flex' })")
    el['reintentar'] = rt; el['botones'] = bt
    res['evento_eli'] = {'ok': rt['modo'] == 'individual' and not rt['fin'] and rt['evento'] == 'eli' and not rt['ventana'] and 'closePoster();EV43.reintentar()' in bt and 'Eli' in tit and el['e'] >= 0 and el['t2'] and el['evento'] == 'eli' and el['n'] == 2 and el['reglas'], 'titulo': tit[:80], **el}

    # ── el modo historia: siempre el mazo general, sin preguntar ──
    hi = P.evaluate("""()=>{ closePoster(); MAZO48.siguiente = { modo: 'propio', id: 'mzP' }; const cap = HISTORIA.caps[0]; HISTORIA.jugar(cap.id); IA8.ocupado = true;
      return { mazos: !!G.mazos, capitulo: G.capitulo, ventana: document.getElementById('overlay').style.display === 'flex' && /mazo jugáis/.test(document.getElementById('modal').innerText), sig: MAZO48.siguiente }; }""")
    res['modo_historia'] = {'ok': not hi['mazos'] and hi['capitulo'] and not hi['ventana'] and hi['sig'] is None, **hi}

    # ── modo prueba: «cada uno el suyo», con un mazo por asiento ──
    P.evaluate("()=>{ closePoster(); M7.cerrar(); setupState.mazo48='general'; showSetup(); }"); P.wait_for_timeout(500)
    ch = P.evaluate("()=>[...document.querySelectorAll('#modal .m48-chips .chip')].map(b=>b.innerText.trim()+(b.classList.contains('selected')?'*':''))")
    P.evaluate("()=>{ selectNJ(3); M48P.modo('propio'); showNamesSetup(); }"); P.wait_for_timeout(400)
    P.screenshot(path='/tmp/v48/prueba_asientos.png')
    se = P.evaluate("()=>[...document.querySelectorAll('#modal .m48-seat')].map(s=>s.value)")
    P.evaluate("()=>{ document.querySelectorAll('#modal .m48-seat')[2].value='mzP'; showDadoModal(); }"); P.wait_for_timeout(500)
    P.evaluate("()=>{ closePoster(); beginGame(0); }")   # (los dados se tiran a mano: aquí se empieza directamente)
    try:
        P.wait_for_function("()=>G && G.players && G.players.length===3 && G.mazos", timeout=20000, polling=200)
        pb = P.evaluate("""()=>{ const norm = i => G.mazos[i].concat(G.players[i].hand).filter(c => TPL_POR_ID[c.id]).map(c => c.id).sort();
          return { modo: G.mazoModo, nombres: G.mazoNombres, j1: JSON.stringify(norm(0)) === JSON.stringify(window._mio), j3: JSON.stringify(norm(2)) === JSON.stringify(window._mio), j2: reglasOk48(norm(1)) && JSON.stringify(norm(1)) !== JSON.stringify(window._mio) }; }""")
    except Exception as ex:
        pb = {'err': str(ex)[:150]}
    res['modo_prueba'] = {'ok': ch == ['🃏 Mazo general*', '🎴 Cada uno el suyo'] and se == ['mzP', '', ''] and pb.get('modo') == 'individual' and pb.get('j1') and pb.get('j3') and pb.get('j2')
                          and pb.get('nombres') == ['Mi mazo', None, 'Mi mazo'], 'chips': ch, 'asientos': se, **pb}

    errs = [l[:220] for l in logs if 'PAGEERROR' in l or 'mazos48' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:6]}
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1)[:9000])
print('TODO OK' if all(v.get('ok') for v in res.values()) else 'FALLOS: ' + ', '.join(k for k, v in res.items() if not v.get('ok')))
