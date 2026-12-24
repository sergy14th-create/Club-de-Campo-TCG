"""v24 · Meta de 10 Ferlaner, premio del tutorial, ficha de carta, refranero, premios bloqueados y «en línea»
(con un Firebase de mentira). Uso: python3 t24_detalles.py"""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
from t7r_habs import LIB
FB_FALSO = r"""
window.__firebaseCfg24 = { apiKey: 'x', databaseURL: 'https://x.firebaseio.com', projectId: 'x' };
(function () {
  const DB = { presencia: { otro1: { n: 'Zurdo Real', ti: 'El Ebrio', e: 'en el menú', v: 'v66', t: Date.now() }, viejo: { n: 'Fantasma', e: 'en el menú', t: Date.now() - 3600e3 } } }, oyentes = [];
  const avisa = () => oyentes.forEach(cb => cb({ val: () => JSON.parse(JSON.stringify(DB.presencia)) }));
  const ref = path => ({
    on(ev, cb) { if (path === '.info/connected') setTimeout(() => cb({ val: () => true }), 30); else if (path === '.info/serverTimeOffset') cb({ val: () => 0 }); else if (path === 'presencia') { oyentes.push(cb); setTimeout(avisa, 40); } },
    onDisconnect() { return { remove: async () => { window.__fbOnDisc = path; } }; },
    set: async v => { const id = path.split('/')[1]; DB.presencia[id] = { ...v, t: Date.now() }; window.__fbSet = DB.presencia[id]; avisa(); },
    update: async v => { },
  });
  const db = { ref };
  window.firebase = { apps: [], initializeApp(cfg, name) { const app = { name, auth: () => ({ currentUser: null, signInAnonymously: async () => ({ user: { uid: 'yo123' } }) }), database: () => db }; this.apps.push(app); return app; },
    database: Object.assign(() => db, { ServerValue: { TIMESTAMP: { '.sv': 'timestamp' } } }), auth: () => ({}) };
})();
"""
res = {}
with sync_playwright() as p:
    # ── meta de 10 Ferlaner (como en las pruebas automáticas) ──
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=60&seed=777', 900, 600)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.add_script_tag(content=LIB)
    page.evaluate("()=>{ renderer.render=function(){}; localStorage.clear(); }")
    res['meta_9'] = page.evaluate("async()=>{ await T.nueva(); G.players[1].ferlaner=9; const r=compruebaMeta24(); return {ok: r===false && G._av9[1]===9 && !G.finished && estadosDe(1).some(x=>x[0]==='⚠️'), log:G.logs[0].msg}; }")
    res['meta_10'] = page.evaluate("async()=>{ G.players[0].ferlaner=8; G.players[0].tratos=12; G.players[1].ferlaner=10; G.players[1].tratos=0; const r=compruebaMeta24(); await T.sleep(300); const m=document.getElementById('modal').innerText; return {ok: r===true && G._gana10===1 && G.finished && /llega a 10 fichas Ferlaner/.test(m) && /Gana\\s*\\n?\\s*J2/.test(m.replace(/\\s+/g,' ').replace('Gana J2','Gana\\nJ2')), modal: m.slice(0,240)}; }")
    res['meta_corrupta'] = page.evaluate("async()=>{ closePoster(); await T.nueva(); G.players[2].ferlaner=11; G.players[2].hand.push({...CORRUPTA_TPL, uid:uid()}); const r=compruebaMeta24(); const a=G._av9[2]; G.players[2].hand=G.players[2].hand.filter(c=>c.tipo_carta!=='corrupta'); G.turn=0; nextTurn(); await T.sleep(200); return {ok: r===false && a==='c' && G.finished && G._gana10===2, a, g:G._gana10}; }")
    # ── premio del tutorial ──
    res['tutorial'] = page.evaluate("""async()=>{ closePoster(); COL.stats = COL.stats || {}; delete COL.stats.tuto24; delete COL.stats.tutoAviso31; delete COL.retos.tuto; localStorage.removeItem('cdc_tutorial16'); const p0 = COL.puntos||0; const e0 = retoEstado(RETOS.find(r=>r.id==='tuto'));
      T16.abrir(); for (let c=0;c<TUTO16.length;c++){ T16.ir(c); T16.p = TUTO16[c].pasos.length-1; T16.pinta(); } const p1 = COL.puntos||0; T16.fin(); premioTuto24(); const p2 = COL.puntos||0; try{ T16.cerrar(); }catch(e){}
      const e1 = retoEstado(RETOS.find(r=>r.id==='tuto')), c1 = cobrarReto('tuto'), c2 = cobrarReto('tuto'), p3 = COL.puntos||0, e2 = retoEstado(RETOS.find(r=>r.id==='tuto'));
      return {ok: p1===p0 && p2===p0 && e0==='curso' && e1==='listo' && c1===300 && c2===0 && p3-p0===300 && e2==='cobrado' && COL.stats.tutoAviso31===true && !COL.stats.tuto24, p0, p1, p2, p3, e0, e1, e2, c1, c2}; }""")
    res['tutorial_texto'] = page.evaluate("()=>({ok: TUTO16.some(T=>T.pasos.some(p=>/10 fichas Ferlaner/.test(p.h)))})")
    res['refranero'] = page.evaluate("()=>({ok: !!PREMIO.fr_refranero && FRASES.refranero.frases.length===10 && !premioTiene('fr_refranero') && PREMIO.fr_refranero.precio===250})")
    res['orden_final'] = page.evaluate("()=>{ G._gana10=2; const s=[{i:0,total:30},{i:2,total:10},{i:1,total:20}].sort(ordenFinal).map(x=>x.i); G._gana10=undefined; const t=[{i:0,total:30},{i:2,total:10},{i:1,total:20}].sort(ordenFinal).map(x=>x.i); return {ok: s.join()==='2,0,1' && t.join()==='0,1,2', s, t}; }")
    res['errores_1'] = [l[:200] for l in logs if 'PAGEERROR' in l][:4]
    b.close()
    # ── en línea con un Firebase de mentira + premios bloqueados en el menú ──
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?seed=11', 844, 390, True)
    page.add_init_script(FB_FALSO)
    page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.ir('inicio'); }")
    page.wait_for_function("()=>{ const c=document.querySelector('.m24-el'); return c && /en línea/.test(c.innerText); }", timeout=15000, polling=200)
    chip = page.evaluate("()=>{ const c=document.querySelector('.m24-el'); return c ? c.innerText : null; }")
    page.screenshot(path='/tmp/v23/sc/el24_menu.png')
    page.evaluate("()=>document.querySelector('.m24-el').click()"); page.wait_for_timeout(400)
    lista = page.evaluate("()=>[...document.querySelectorAll('#el24 li')].map(l=>l.innerText.replace(/\\s+/g,' '))")
    page.screenshot(path='/tmp/v23/sc/el24_panel.png')
    page.evaluate("()=>document.querySelector('#el24 .el24-acc button').click()"); page.wait_for_timeout(500)
    aviso = page.evaluate("()=>!!document.getElementById('tr26')")   # v26: 🔁 Intercambio abre el intercambio en directo
    res['en_linea'] = {'ok': chip is not None and '2 en línea' in chip and len(lista) == 2 and 'Zurdo Real' in ' '.join(lista) and 'Fantasma' not in ' '.join(lista) and aviso,
                       'chip': chip, 'lista': lista, 'set': page.evaluate("()=>window.__fbSet"), 'onDisc': page.evaluate("()=>window.__fbOnDisc")}
    page.evaluate("()=>{ const e=document.getElementById('el24'); e && e.remove(); M7.ir('premios'); }"); page.wait_for_timeout(500)
    page.evaluate("()=>{ const t=[...document.querySelectorAll('button, .m9-tab')].find(b=>/Frases/.test(b.textContent)); t && t.click(); }"); page.wait_for_timeout(500)
    page.screenshot(path='/tmp/v23/sc/premios24.png')
    res['errores_2'] = [l[:200] for l in logs if 'PAGEERROR' in l][:4]
    b.close()
malos = [k for k, v in res.items() if isinstance(v, dict) and not v.get('ok')]
for k, v in res.items(): print(('MAL ' if k in malos else 'OK  ') + k, json.dumps(v, ensure_ascii=False)[:400])
print('MALOS', malos)
