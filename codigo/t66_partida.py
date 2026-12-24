"""v25 · Una partida en línea entera con un Firebase de mentira: anfitrión + invitado + una IA, cada móvil con su piloto
automático (el anfitrión juega su asiento con la lógica de la IA; el invitado solo manda jugadas y contesta lo que le piden).
Comprueba que la partida avanza sin atascarse, que el invitado juega turnos y combates y que nadie ve cartas ajenas.
Uso: python3 t25_partida.py [segundos]"""
import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
from fbfalso import FBServer
SEG = int(sys.argv[1]) if len(sys.argv) > 1 else 240
PILOTO_H = r"""
window.__pil = setInterval(async () => {
  if (!G || !G.players || G.finished || window.__pilOcu) return;
  window.__pilOcu = true;
  try {
    const ov = document.getElementById('overlay'), visible = ov && ov.style.display === 'flex';
    const boton = re => [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent && !/salir|volver al men|terminar/i.test(b.textContent)).find(b => re ? re.test(b.getAttribute('onclick') || '') : true);
    if (_uiResolve) { const bs = [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent); const b = bs.find(x => !/cancel/i.test(x.textContent)) || bs[0]; if (b) b.click(); return; }
    if (G.combate && document.querySelector('#modal .duel')) { if (G.combate.atk === G.humano || G.combate.def === G.humano) { const b = boton(/confirmarCombate/); if (b) b.click(); } return; }
    if (visible && G.turn === G.humano) { const b = boton(); if (b) b.click(); return; }
    if (G.turn === G.humano && !IA8.ocupado && !G._flujo && !visible && !(typeof BATTLE !== 'undefined' && BATTLE.on) && !RED.procesando) { IA8.ocupado = true; Promise.resolve(_iaJugar()).catch(e => console.error('piloto', e)).finally(() => { IA8.ocupado = false; }); }
  } catch (e) { console.error('piloto', e); } finally { window.__pilOcu = false; }
}, 250);
"""
PILOTO_A = r"""
window.__v = -1; window.__vt = 0; window.__mem = {}; window.__stats = { rpc: 0, turnos: 0, acciones: 0, combates: 0, fuga: 0 };
setInterval(() => {
  try {
    if (RED.modo !== 'invitado' || !G || !G.players || G.finished) return;
    const ov = document.getElementById('overlay'), visible = ov && ov.style.display === 'flex';
    // lo que pide la mesa (ventana o minijuego)
    if (RED.rpcAbierto) { const rt = document.querySelector('#rt23 button'); if (rt) { rt.click(); return; } const bs = [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent); const b = bs[Math.floor(Math.random() * bs.length)]; if (b) { __stats.rpc++; b.click(); } return; }
    // nadie ve cartas ajenas
    G.players.forEach((p, i) => { if (i !== G.humano && p.hand.some(c => c.tipo_carta !== 'oculta')) __stats.fuga++; });
    if (G.deck.some(c => c.tipo_carta !== 'oculta')) __stats.fuga++;
    if (G.combate && document.querySelector('#modal .duel')) {
      if (G.combate.atk === G.humano || G.combate.def === G.humano) {
        const k = 'c' + G.round + ':' + G.turn; if (__mem.comb !== k) { __mem.comb = k; __stats.combates++; }
        const b = [...document.querySelectorAll('#modal button')].find(x => /confirmarCombate/.test(x.getAttribute('onclick') || '') && !x.disabled); if (b) b.click();
      }
      return;
    }
    if (visible) { const b = [...document.querySelectorAll('#modal button:not([disabled])')].filter(x => x.offsetParent).find(x => /doDiscard|primary/.test((x.getAttribute('onclick') || '') + x.className) && !/salir|volver al men/i.test(x.textContent)); if (b) b.click(); return; }
    if (G.turn !== G.humano) return;
    if (RED.vistaS === __v && performance.now() - __vt < 4000) return;
    __v = RED.vistaS; __vt = performance.now();
    const k = G.round + ':' + G.turn + ':' + (G._turnoN || 0); if (__mem.k !== k) { window.__mem = { k }; __stats.turnos++; }
    const p = G.players[G.humano]; __stats.acciones++;
    if (G.discardMode) { const c = p.hand.find(c => c.tipo_carta !== 'corrupta'); if (c) doDiscard(c.uid); return; }
    if (G.attackMode) { const t = getTargets(G.turn)[0]; if (t !== undefined) attackTarget(t); else cancelAttack(); return; }
    if (!G.robado && !G.prepCerrada && !p.puesto && !__mem.cri) { __mem.cri = 1; const c = p.hand.find(c => ['criatura', 'legendaria'].includes(c.tipo_carta)); if (c) { selUID = c.uid; G.selected = c.uid; playCardBanca(); return; } }
    if (!G.robado) { doRobar(); return; }
    if (!__mem.hech && G.hechizoCount < 1) { __mem.hech = 1; const h = p.hand.find(c => c.tipo_carta === 'hechizo'); if (h && Math.random() < 0.6) { jugarHechizo(h.uid); return; } }
    if (!__mem.chat && Math.random() < 0.15) { __mem.chat = 1; M10.decir(G.humano, '😂'); }
    if (!__mem.atk && p.puesto && !puedeAtacar(G.humano)) { __mem.atk = 1; doAtacar(); return; }
    endTurn();
  } catch (e) { console.error('pilotoA', e); }
}, 300);
"""
def abrir(p, srv, uid):
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=40&seed=9', 900, 600)
    srv.conectar(page, uid)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    page.evaluate("()=>{ renderer.render=function(){}; M7.invitado(); COL.bienvenida=true; closePoster(); }")
    return b, page, logs
res = {}
with sync_playwright() as p:
    srv = FBServer()
    bH, H, logH = abrir(p, srv, 'uAnf'); bA, A, logA = abrir(p, srv, 'uInv')
    H.evaluate("()=>RED25.crear()"); H.wait_for_function("()=>RED.sala && RED.info", timeout=20000, polling=150)
    cod = H.evaluate("()=>RED.sala"); A.evaluate(f"()=>RED25.unirse('{cod}')")
    H.wait_for_function("()=>RED.con.uInv && RED.jug.uInv", timeout=20000, polling=150)
    H.evaluate("()=>RED25.ia(1)"); H.wait_for_function("()=>RED.info.ias===1", timeout=10000, polling=150)
    H.evaluate("()=>RED25.empezar()")
    A.wait_for_function("()=>RED.modo==='invitado' && G && G.players", timeout=30000, polling=200)
    H.evaluate(PILOTO_H); A.evaluate(PILOTO_A)
    t0 = time.time(); ultimo = None; quieto = 0; atasco = 0; hist = []; duelo_viejo = 0; peor_duelo = 0
    while time.time() - t0 < SEG:
        H.wait_for_timeout(2000)
        dv = A.evaluate("()=>document.getElementById('overlay').style.display==='flex' && !!document.querySelector('#modal .duel') && !G.combate")
        if dv and duelo_viejo == 4: print('DUELO VIEJO', A.evaluate("()=>({ battle: typeof BATTLE!=='undefined' && BATTLE.on, ui: !!_uiResolve, rpc: RED.rpcAbierto, ov: document.getElementById('overlay').style.display, firma: RED.firmaDuelo.slice(0,60), modal: document.getElementById('modal').innerText.slice(0,120) })"))
        if dv: duelo_viejo = duelo_viejo + 2
        else: duelo_viejo = 0
        peor_duelo = max(peor_duelo, duelo_viejo)
        e = H.evaluate("()=>({ r:G.round, t:G.turn, f:!!G.finished, d:G.deck.length, k:G._turnoN||0, cola:RED.cola.length, esp:Object.keys(RED.esperas).length, ov:document.getElementById('overlay').style.display, comb:!!G.combate, fl:!!G._flujo, oc:IA8.ocupado })")
        sig = (e['r'], e['t'], e['k'], e['d'])
        quieto = quieto + 2 if sig == ultimo else 0; ultimo = sig; atasco = max(atasco, quieto)
        if len(hist) % 10 == 0: print(int(time.time() - t0), 's', e, flush=True)
        hist.append(e)
        if quieto >= 16: print('ATASCO H', H.evaluate("()=>({ modal:(document.getElementById('modal')||{}).innerText.slice(0,400), ui:!!_uiResolve, btns:[...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim()+'|'+(b.getAttribute('onclick')||'')+'|'+b.disabled) })")); print('ATASCO', e, H.evaluate("()=>G.logs.slice(-6).map(l=>l.msg)"), A.evaluate("()=>({rpc:RED.rpcAbierto, ov:document.getElementById('overlay').style.display, modal:(document.getElementById('modal')||{}).innerText.slice(0,160), comb: G.combate, battle: typeof BATTLE!=='undefined' && BATTLE.on, vs: RED.vistaS, ui: !!_uiResolve})")); break
        if e['f']: break
    st = A.evaluate("()=>__stats")
    fin_h = H.evaluate("()=>({ f:!!G.finished, r:G.round, logs:G.logs.length, red:G.logs.filter(l=>/Invitado 2/.test(l.msg)).length })")
    if not fin_h['f']:
        H.evaluate("()=>{ clearInterval(window.__pil); endGame(); }")
    A.wait_for_function("()=>G.finished && /Fin de la partida/i.test((document.getElementById('modal')||{}).innerText||'')", timeout=20000, polling=300)
    A.wait_for_timeout(2500)
    A.screenshot(path='/tmp/v25/fin_inv.png')
    fin_a = A.evaluate("()=>({ modal:(document.getElementById('modal')||{}).innerText.slice(0,300), manos: G.players.map(p=>p.hand.filter(c=>c.tipo_carta==='oculta').length) })")
    res['partida'] = {'ok': st['turnos'] >= 3 and st['fuga'] == 0 and atasco < 40 and peor_duelo < 6, 'duelo_viejo_s': peor_duelo, 'stats': st, 'atasco_max_s': atasco, 'fin_anfitrion': fin_h, 'rondas': hist[-1]['r'] if hist else 0}
    res['fin_invitado'] = {'ok': 'FIN DE LA PARTIDA' in fin_a['modal'].upper() and sum(fin_a['manos']) == 0, 'fin': fin_a}
    res['trafico'] = {'ok': True, 'escrituras': srv.escrituras, 'kB_subidos': round(srv.bytes / 1024), 'kB_por_escritura': round(srv.bytes / 1024 / max(1, srv.escrituras), 1)}
    errs = [l[:240] for l in logH + logA if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l)]
    res['errores'] = {'ok': not errs, 'e': errs[:8]}
    bH.close(); bA.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:700])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
