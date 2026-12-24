"""Partidas contra la IA de principio a fin: (1) toda la mesa la lleva la IA, (2) un humano simulado en el asiento 1."""
import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
N_RIV = int(sys.argv[1]) if len(sys.argv) > 1 else 3
MODO = sys.argv[2] if len(sys.argv) > 2 else 'auto'
ESC = sys.argv[3] if len(sys.argv) > 3 else 'bar'
R = {}
HUMANO = r"""
window._HUM = { turnos: 0, prompts: 0, combates: 0 };
setInterval(async () => {
  if (!G || !G.players || G.finished || G.modo !== 'ia' || G.humano < 0) return;
  if (window._HUMB) return; window._HUMB = true;
  try {
    const ov = document.getElementById('overlay').style.display === 'flex';
    if (_uiResolve && ov) {   // una ventana de decisión mía: elijo lo primero que se pueda
      const bs = [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent);
      const b = bs.find(x => /primary/.test(x.className)) || bs[0]; _HUM.prompts++; if (b) b.click(); return;
    }
    if (ov && G.combate && document.querySelector('#modal .duel')) {
      const ctx = G.combate; if (ctx._enPreguntas) return;
      if (ctx.atk === G.humano || ctx.def === G.humano) { const b = [...document.querySelectorAll('#modal button')].find(b => /confirmarCombate/.test(b.getAttribute('onclick') || '')); if (b && !b.disabled) { _HUM.combates++; b.click(); } }
      return;
    }
    if (ov) { if (G.turn === G.humano) { const bs = [...document.querySelectorAll('#modal button:not([disabled])')].filter(b => b.offsetParent); const b = bs.find(x => /primary/.test(x.className)) || bs[0]; if (b) b.click(); else closePoster(); } return; }
    if (G.turn !== G.humano || G._flujo || (typeof BATTLE !== 'undefined' && BATTLE.on)) return;
    const p = G.players[G.humano];
    if (G.discardMode) { const c = p.hand.find(x => x.tipo_carta !== 'corrupta'); if (c) doDiscard(c.uid); return; }
    if (G.attackMode) { const t = getTargets(G.humano)[0]; if (t !== undefined) attackTarget(t); else cancelAttack(); return; }
    if (!G.robado && !p.puesto) { const c = p.hand.find(x => ['criatura','legendaria','jose'].includes(x.tipo_carta)); if (c && !window._humC) { window._humC = 1; selUID = c.uid; G.selected = c.uid; await playCardBanca(); return; } }
    if (!G.robado) { window._humC = 0; doRobar(); return; }
    if (p.puesto && !puedeAtacar(G.humano) && !window._humA && Math.random() < 0.5) { window._humA = 1; doAtacar(); return; }
    window._humA = 0; _HUM.turnos++; endTurn();
  } catch (e) { console.error('HUM', e); } finally { window._HUMB = false; }
}, 90);
"""
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?seed=11&tweenspeed=40', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ renderer.render=function(){}; }")
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }")
    page.wait_for_timeout(300)
    riv = ['Zurdo', 'Alex', 'Guille', 'Kike', 'Nacho'][:N_RIV]
    page.evaluate(f"()=>partidaIA({{rivales:{json.dumps(riv)}, escenario:'{ESC}', yo:'Sergy', mazo:60}})")
    page.wait_for_timeout(300)
    R['inicio'] = page.evaluate("()=>({modo:G.modo, humano:G.humano, jugadores:G.players.length, mazo:G.deck.length, fases:G.deck.filter(c=>c.tipo_carta==='fase').length, escenario:G.escenario, nombres:G.playerNames, menu:M7.abierto()})")
    page.evaluate('''()=>{ window._CNT = {combates:0, hechizos:0, habTurno:0, habCombate:0, bajadas:0, ataques:0, instant:0};
      const w = (n, k) => { const o = window[n]; window[n] = function(){ _CNT[k]++; return o.apply(this, arguments); }; try { eval(n + ' = window.' + n); } catch(e){} };
      w('confirmarCombate','combates'); w('jugarHechizo','hechizos'); w('usarHabTurno','habTurno'); w('usarHabCombate','habCombate'); w('playCardBanca','bajadas'); w('doAtacar','ataques'); w('jugarInstantanea','instant'); }''')
    if MODO == 'auto':
        page.evaluate("()=>{ G.humano = -1; }")
    else:
        page.add_script_tag(content=HUMANO)
    t0 = time.time(); last = None; quieto = 0; muestras = []
    while time.time() - t0 < 900:
        page.wait_for_timeout(3000)
        st = page.evaluate("()=>({fin:!!G.finished, r:G.round, t:G.turn, f:G.phase, d:G.deck?G.deck.length:-1, ov:document.getElementById('overlay').style.display, ia:IA8.ocupado, flujo:!!G._flujo, comb:!!G.combate, ui:!!_uiResolve, esp:IA8.esperaHumano, robado:G.robado})")
        if st['fin']: break
        k = json.dumps(st, sort_keys=True)
        quieto = quieto + 1 if k == last else 0; last = k
        if len(muestras) < 400: muestras.append(st)
        if quieto >= 6:
            R['atascado'] = st
            R['modal'] = page.evaluate("()=>document.getElementById('modal').innerText.slice(0,400)")
            break
    R['segundos'] = round(time.time() - t0)
    R['fin'] = page.evaluate("()=>({fin:!!G.finished, ronda:G.round, puntos:G.players&&G.players.map((p,i)=>calcPts(p,i).total), bloque:(document.querySelector('.m8-fin')||{}).innerText, botones:[...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim()), statsIA:COL.stats.ia, ganadas:COL.stats.iaGanadas, pts:COL.puntos})")
    R['hum'] = page.evaluate("()=>window._HUM||null")
    R['cuenta'] = page.evaluate("()=>window._CNT")
    R['cementerio'] = page.evaluate("()=>G.cementerio?G.cementerio.length:0")
    if R['fin']['fin']:
        page.evaluate("()=>{ closePoster(); M7.salirFin(); }"); page.wait_for_timeout(400)
        R['vuelta'] = page.evaluate("()=>({menu:M7.abierto(), pantalla:M7.pila.slice(-1)[0], guardada:!!readSave()})")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
