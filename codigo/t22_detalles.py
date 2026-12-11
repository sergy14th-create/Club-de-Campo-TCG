"""v22: orden de edad (Santo Ramón), ¿Quién puma? por Personaje y la carta de cambio de fase al centro."""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v22.html'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=7', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }")
    page.evaluate("()=>partidaIA({rivales:['Zurdo','Lele'], escenario:'terraza', yo:'Roman', mazo:60})"); page.wait_for_timeout(1500)
    page.evaluate("()=>{ IA8.ocupado = true; closePoster(); }"); page.wait_for_timeout(2500); page.evaluate("()=>closePoster()")
    R['personajes'] = page.evaluate("()=>G.players.map((_,i)=>[i, personajesDe(i)[0] || _nrm(G.personajesAsign[i].name), puestoEdad22(personajesDe(i)[0] || G.personajesAsign[i].name)])")
    R['edad'] = page.evaluate("""async ()=>{ G._edades = {}; const r = {}; r.romanMayorQueZurdo = await preguntaMayor(0, 1); r.zurdoMayorQueRoman = await preguntaMayor(1, 0); r.log = G.logs.slice(0,2).map(l=>l.msg); return r; }""")
    R['todos'] = page.evaluate("()=>['Naiara','Roman','Plaza','Alex','Virginia','Zurdo','Guille','Celes','Sergy','Laura','Beto','Jose Angel','Kike','Elvira','Mario','Nacho','Lele','Fer','More','Lidia'].map(n=>[n, puestoEdad22(n)])")
    R['personajes_cartas'] = page.evaluate("()=>PERSONAJES_CARTAS.map(c=>[c.name, puestoEdad22(c.personaje || c.name)])")
    # ¿Quién puma?: Román (×2), Zurdo (÷2), Lele (×2)
    R['puma'] = page.evaluate("()=>G.players.map((_,i)=>[personajesDe(i)[0], factorPuma(i)])")
    R['puma_desc'] = page.evaluate("()=>(POOL.find(c=>c.id==='obj_quien_puma')||{}).desc")
    # equipar de verdad la carta a la criatura del Zurdo: sin pregunta
    R['puma_equipa'] = page.evaluate("""async ()=>{
      const t = 1; if (!G.players[t].puesto) { const cr = POOL.find(c=>c.tipo_carta==='criatura'); G.players[t].puesto = { ...cr, uid: 'cz1' }; }
      const fz0 = fzEf(t); const c = { ...POOL.find(c=>c.id==='obj_quien_puma'), uid: 'pm1' }; G.players[G.turn].hand.push(c);
      G.prepCerrada = false; G.objEquipThisTurn = false; const orx = window.reaccion; reaccion = async () => null;
      let preguntas = 0; const o1 = ui.siNo; ui.siNo = async (...a) => { preguntas++; return o1(...a); };
      const oj = ui.jugador; ui.jugador = async () => t;
      await equiparObjetoV6('pm1'); ui.jugador = oj; ui.siNo = o1; reaccion = orx;
      return { fz0, fz1: fzEf(t), preguntas, factor: factorObjetos(t), log: G.logs.slice(0,2).map(l=>l.msg), puedeObj: puedeUsarObjetos(G.turn) }; }""")
    # cambio de fase: la carta al centro y el cartel con la carta
    page.evaluate("()=>{ window._rr22 = renderer.render.bind(renderer); G.phase = 1; G.turn = G.humano; window._t22 = performance.now(); triggerFase(G.turn); }")
    def espera_hasta(ms): page.wait_for_function(f"()=>performance.now() - window._t22 > {ms}", timeout=30000)
    espera_hasta(550); page.screenshot(path='/tmp/v21/out/fase_vuelo.png')
    R['fase_vuelo'] = page.evaluate("()=>({activa: !!FASE22.activa, t: Math.round(performance.now() - window._t22)})")
    espera_hasta(1900)
    R['fase_cartel'] = page.evaluate("()=>({cartel: !!document.querySelector('#fase-ann'), carta: !!document.querySelector('#fase-ann .fa22-carta'), fase: G.phase})")
    page.screenshot(path='/tmp/v21/out/fase_cartel.png')
    page.evaluate("()=>{ const f = document.getElementById('fase-ann'); if (f) f.click(); }"); espera_hasta(2600)
    page.screenshot(path='/tmp/v21/out/fase_centro.png')
    page.wait_for_timeout(5000)
    R['fase_fin'] = page.evaluate("()=>({activa: !!FASE22.activa})")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
