"""Modo historia: premios, personajes desbloqueados, capítulos disponibles, repetir y perder."""
import json
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}
FIN = """(gana)=>{ const o = window._calcOrig || (window._calcOrig = calcPts);
  calcPts = function(p, i){ const r = o(p, i); return {...r, total: (i === G.humano) === gana ? 99 : 1}; };
  try { endGame(); } finally { calcPts = o; } }"""
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v21.html?seed=3&tweenspeed=40', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ renderer.render=function(){}; }")
    page.on("pageerror", lambda e: R.setdefault('pilas', []).append((e.stack or '')[:700]))
    page.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); }")
    R['antes'] = page.evaluate("()=>({pts:COL.puntos, disp:HISTORIA.caps.map((c,i)=>HISTORIA.disponible(i)).filter(Boolean).length, pers:HISTORIA.desbloqueados()})")
    page.evaluate("()=>HISTORIA.jugar('c1')"); page.wait_for_timeout(400)
    R['c1'] = page.evaluate("()=>({modo:G.modo, cap:G.capitulo, jug:G.players.length, nombres:G.playerNames, pers:G.personajesAsign.map(x=>x.name), esc:G.escenario, mazo:G.deck.length})")
    page.evaluate(FIN, True); page.wait_for_timeout(300)
    R['c1gana'] = page.evaluate("()=>({pts:COL.puntos, hecho:!!COL.historia.hechos.c1, pers:HISTORIA.desbloqueados(), disp2:HISTORIA.disponible(1), bloque:(document.querySelector('.m8-fin')||{}).innerText, botones:[...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim())})")
    page.evaluate("()=>{ closePoster(); M7.salirFin(); M7.ir('un'); }"); page.wait_for_timeout(300)
    page.screenshot(path='v17_capturas/08_historia_c1_hecho.png')
    R['lista'] = page.evaluate("()=>({hecho:document.querySelectorAll('.m7-cap.hecho').length, disp:document.querySelectorAll('.m7-cap.disp').length, yo:[...document.querySelectorAll('#m8yo option')].map(o=>o.value)})")
    # repetir el capítulo 1: 50 puntos y nada nuevo
    page.evaluate("()=>HISTORIA.jugar('c1')"); page.wait_for_timeout(300)
    p0 = page.evaluate("()=>COL.puntos"); page.evaluate(FIN, True); page.wait_for_timeout(200)
    R['c1otra'] = page.evaluate(f"()=>({{suma:COL.puntos-{p0}, pers:HISTORIA.desbloqueados().length}})")
    page.evaluate("()=>{ closePoster(); M7.salirFin(); }")
    # jugar con Zurdo: no puede ser rival de sí mismo
    page.evaluate("()=>{ HISTORIA.elegirYo('Zurdo'); HISTORIA.jugar('c1'); }"); page.wait_for_timeout(300)
    R['c1zurdo'] = page.evaluate("()=>({pers:G.personajesAsign.map(x=>x.name), nombres:G.playerNames})")
    page.evaluate("()=>{ closePoster(); M7.salirFin(); HISTORIA.elegirYo('Sergy'); }")
    # perder el capítulo 2: Reintentar
    page.evaluate("()=>HISTORIA.jugar('c2')"); page.wait_for_timeout(300)
    R['c2'] = page.evaluate("()=>({jug:G.players.length, esc:G.escenario, pers:G.personajesAsign.map(x=>x.name)})")
    p0 = page.evaluate("()=>COL.puntos"); page.evaluate(FIN, False); page.wait_for_timeout(200)
    R['c2pierde'] = page.evaluate(f"()=>({{suma:COL.puntos-{p0}, hecho:!!COL.historia.hechos.c2, bloque:(document.querySelector('.m8-fin')||{{}}).innerText, botones:[...document.querySelectorAll('#modal button')].map(b=>b.textContent.trim())}})")
    page.screenshot(path='v17_capturas/09_fin_pierde.png')
    page.evaluate("()=>{ [...document.querySelectorAll('#modal button')].find(b=>/Reintentar/.test(b.textContent)).click(); }"); page.wait_for_timeout(400)
    R['reintento'] = page.evaluate("()=>({modo:G.modo, cap:G.capitulo, fin:!!G.finished, menu:M7.abierto()})")
    # guardar y continuar una partida contra la IA
    page.evaluate("()=>{ saveGame('menu'); }")
    R['guardado'] = page.evaluate("()=>{ const s = readSave(); return s ? {modo:s.G.modo, cap:s.G.capitulo, esc:s.G.escenario, humano:s.G.humano} : null; }")
    page.evaluate("()=>{ M7.salir(); }"); page.wait_for_timeout(300)
    page.evaluate("()=>{ document.querySelector('.m7-continuar').click(); }"); page.wait_for_timeout(600)
    R['continuar'] = page.evaluate("()=>({modo:G.modo, cap:G.capitulo, esc:G.escenario, menu:M7.abierto(), escActivo:ESC8.actual})")
    # retos del modo historia y de la IA
    R['retos'] = page.evaluate("()=>RETOS.filter(r=>/hist|ia|pers/.test(r.id)).map(r=>({id:r.id, estado:retoEstado(r)}))")
    # todos los capítulos ganados: 20 personajes
    page.evaluate("()=>{ closePoster(); M7.salirFin(); }")
    for c in ['c2','c3','c4','c5','c6','c7','c8','c9','c10']:
        page.evaluate(f"()=>HISTORIA.jugar('{c}')"); page.wait_for_timeout(150); page.evaluate(FIN, True); page.evaluate("()=>{ closePoster(); M7.salirFin(); }")
    R['todo'] = page.evaluate("()=>({pers:HISTORIA.desbloqueados().length, hechos:Object.keys(COL.historia.hechos).length, pts:COL.puntos, legend:Object.keys(COL.cartas).length})")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
