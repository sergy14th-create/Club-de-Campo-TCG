"""v18: premios con un requisito (y lo ya conseguido se queda), fichas nuevas, abandonar, edades, ajustes y ClubCamperas."""
import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v18.html'
R = {}
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=12&tweenspeed=8', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); }")
    page.wait_for_timeout(400)
    # ── premios ──
    R['reqs'] = page.evaluate("""()=>['esc_bar','esc_playa','ja_estrella','ta_picnic','fu_scout','fr_emojis2','fu_pop80','fi_diamante','fi_chicle','fi_carbon','fi_doblon'].map(id=>[id, PREMIO[id].cond.length, premioCondTxt(PREMIO[id])])""")
    R['multi_cond'] = page.evaluate("()=>PREMIOS.filter(x=>x.cond&&x.cond.length>1).map(x=>x.id)")
    # cuenta vieja: 125 cartas, sin capítulo 6, 6 legendarias… y sin migrar a v18
    R['abuelo'] = page.evaluate("""()=>{
      const d = JSON.parse(JSON.stringify(COL)); d.cartas = {}; POOL.slice(0,125).forEach(t=>d.cartas[t.id]=1); d.historia = {hechos:{c1:1,c2:1,c3:1}}; d.premios = {comprados:[], vistos:[], usar:{}, iniciado:1};
      d.stats = Object.assign({}, d.stats, {tratos: 16, prueba: 0}); delete d.stats.intercambios;
      d.trueques = {historial:[{t:1},{t:2}], pendientes:[], usados:[]};
      localStorage.setItem('cdc_prueba18', JSON.stringify(d)); const k0 = COL_KEY; colCargar('cdc_prueba18');
      const r = { playa: premioTiene('esc_playa'), playaTxt: premioCondTxt(PREMIO.esc_playa), bar: premioTiene('esc_bar'), barTxt: premioCondTxt(PREMIO.esc_bar), estrella: premioTiene('ja_estrella'), estrellaTxt: premioCondTxt(PREMIO.ja_estrella),
        pop80: premioTiene('fu_pop80'), pop80Txt: premioCondTxt(PREMIO.fu_pop80), logrados: COL.premios.logrados, inter: COL.stats.intercambios, montana: premioTiene('esc_montana'), cerveceria: premioTiene('esc_cerveceria') };
      colCargar(k0); localStorage.removeItem('cdc_prueba18'); return r; }""")
    # cuenta nueva: no hereda nada
    R['nueva'] = page.evaluate("()=>({logrados: COL.premios.logrados, playa: premioTiene('esc_playa'), inter: COL.stats.intercambios})")
    # requisitos nuevos en marcha
    R['nuevos'] = page.evaluate("""()=>{ const s = {...COL.stats}; const out = {};
      COL.stats.prueba = 3; out.estrella = premioTiene('ja_estrella'); out.picnic = premioTiene('ta_picnic');
      COL.stats.ia = 7; COL.stats.iaGanadas = 2; out.carbon = premioTiene('fi_carbon'); out.carbonTxt = premioCondTxt(PREMIO.fi_carbon);
      COL.stats.intercambios = 3; out.chicle = premioTiene('fi_chicle'); out.pop80 = premioTiene('fu_pop80');
      const E = _t16Estado(); const h0 = {...E.hecho}; TUTO16.slice(0,3).forEach(x=>E.hecho[x.id]=true); out.emojis2 = premioTiene('fr_emojis2'); out.scout = premioTiene('fu_scout');
      TUTO16.forEach(x=>E.hecho[x.id]=true); out.scout2 = premioTiene('fu_scout'); out.scoutTxt = premioCondTxt(PREMIO.fu_scout); E.hecho = h0;
      Object.assign(COL.stats, s); return out; }""")
    # un intercambio local suma al contador
    R['cuenta_intercambio'] = page.evaluate("""()=>{ const c = {stats:{}}; _hist17(c, {da:'a', recibe:'b'}); _hist17(c, {da:'a'}); return c.stats.intercambios; }""")
    # ── ClubCamperas ──
    R['pill'] = page.evaluate("()=>{ const d = document.createElement('div'); d.innerHTML = M7.pill(); return [d.firstChild.title, d.innerText]; }")
    R['ganados'] = page.evaluate("()=>C9.ganados(1500)[0]")
    # ── ajustes ──
    page.evaluate("()=>showSettings('setup')"); page.wait_for_timeout(300)
    R['ajuste'] = page.evaluate("()=>{ const r=[...document.querySelectorAll('#overlay .cfg-row')].find(x=>/rivales/.test(x.textContent)); return r? r.innerText.replace(/\\s+/g,' ') : null; }")
    page.evaluate("()=>{ const b=[...document.querySelectorAll('#overlay .cfg-row button')].find(x=>x.textContent.trim()==='Pausado'); b && b.click(); }"); page.wait_for_timeout(200)
    R['ajuste_lenta'] = page.evaluate("()=>[SETTINGS.velIA, velIA18(), JSON.parse(localStorage.getItem(SETTINGS_KEY)).velIA, Math.round(pausaIA18())]")
    page.evaluate("()=>{ setCfg('velIA','normal'); closeSettings(); }")
    page.screenshot(path='/tmp/v18/menu.png')
    # ── edades: sin fechas pregunta; con fechas decide solo ──
    page.evaluate("()=>partidaIA({rivales:['Zurdo'], escenario:'terraza', yo:'Román', mazo:60})")
    page.wait_for_timeout(4500); page.evaluate("()=>closePoster()")
    R['edad'] = page.evaluate("""async ()=>{ const out = {}; const a = 0, b = 1;
      out.nombres = [personajesDe(a)[0] || _nrm(G.personajesAsign[a].name), personajesDe(b)[0] || _nrm(G.personajesAsign[b].name)];
      _NAC18[out.nombres[0]] = {t: Date.UTC(1990,4,3), txt:'03/05/1990'}; _NAC18[out.nombres[1]] = {t: Date.UTC(1988,0,9), txt:'09/01/1988'};
      G._edades = {}; out.aMayor = await preguntaMayor(a, b); out.bMayor = await preguntaMayor(b, a); out.log = G.logs[0].msg;
      delete _NAC18[out.nombres[0]]; delete _NAC18[out.nombres[1]]; G._edades = {};
      return out; }""")
    # ── abandonar (contra la IA) ──
    page.evaluate("()=>{ G.humano = 0; }")
    st0 = page.evaluate("()=>({ia:COL.stats.ia, prueba:COL.stats.prueba, pts:COL.puntos})")
    page.evaluate("()=>M9.salirPartida()"); page.wait_for_timeout(300)
    R['dialogo'] = page.evaluate("()=>[...document.querySelectorAll('#modal button')].map(b=>b.innerText.replace(/\\s+/g,' ').trim())")
    page.screenshot(path='/tmp/v18/salir.png')
    page.evaluate("()=>M18.abandonar()"); page.wait_for_timeout(300)
    R['confirma'] = page.evaluate("()=>document.getElementById('modal').innerText.replace(/\\s+/g,' ').slice(0,260)")
    page.evaluate("()=>{ const b=[...document.querySelectorAll('#modal button')].find(x=>/Sí, abandonar/.test(x.textContent)); b.click(); }")
    t0 = time.time()
    page.wait_for_function("()=>M7.abierto()", timeout=15000)
    R['abandonada'] = page.evaluate("()=>({menu:M7.abierto(), G:!!(G&&G.players), guardada:!!readSave(), ia:COL.stats.ia, prueba:COL.stats.prueba, pts:COL.puntos})")
    R['abandonada']['antes'] = st0; R['abandonada']['seg'] = round(time.time() - t0, 1)
    # ── abandonar (modo prueba) ──
    page.evaluate("()=>{ M7.ir('prueba'); }"); page.wait_for_timeout(300)
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
