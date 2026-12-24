"""v31 · Funda del mono de Celes (azul y roja) que se desbloquea al ganar una partida jugando con Celes, y el tutorial
como logro que se recoge en «Retos y recompensas».  Uso: python3 t31_mono.py"""
import json, base64, os
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v31', exist_ok=True)
res = {}
FIN = """([yo, gana])=>{ const h=G.humano, o=G.players.findIndex((p,i)=>i!==h);
  G.players.forEach(p=>{ p.hand=p.hand.filter(c=>c.tipo_carta!=='corrupta'); p.ferlaner=0; p.tratos=0; });
  G.players[gana ? h : o].ferlaner = 12; G._gana10 = undefined; closePoster(); endGame(); return true; }"""
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=5', 900, 700)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); }")
    P.wait_for_function("()=>_ok31()", timeout=20000, polling=200)
    # las dos caras de la funda
    url = P.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=2*272; c.height=380; const x=c.getContext('2d'); x.fillStyle='#555'; x.fillRect(0,0,c.width,c.height);
        ['azul','rojo'].forEach((v,i)=>x.drawImage(fundaCanvas('mono',256,358,v), 8+i*272, 11)); return c.toDataURL('image/png'); }""")
    open('/tmp/v31/funda_mono.png', 'wb').write(base64.b64decode(url.split(',')[1]))
    # al principio, bloqueada y con su objetivo
    P.evaluate("()=>{ delete COL.stats.celesGanadas; COL.premios.comprados=COL.premios.comprados.filter(x=>x!=='fu_mono'); colGuardar(); }")
    res['bloqueada'] = P.evaluate("()=>({ ok: !premioTiene('fu_mono') && /Celes/.test(premioCondTxt(PREMIO.fu_mono)) && PREMIO.fu_mono.precio===null, cond: premioCondTxt(PREMIO.fu_mono) })")
    P.evaluate("()=>{ M7.abrir(); M7.ir('premios'); }"); P.wait_for_timeout(600)
    P.evaluate("()=>{ const t=[...M7.el().querySelectorAll('button,[onclick]')].find(n=>/^\\s*Fundas/.test(n.textContent)); if (t) t.click(); }"); P.wait_for_timeout(400)
    P.evaluate("()=>{ const e=[...M7.el().querySelectorAll('*')].find(n=>/mono de Celes/.test(n.textContent) && n.children.length<6); if (e) e.scrollIntoView({block:'center'}); }")
    P.wait_for_timeout(500); P.screenshot(path='/tmp/v31/premios_bloq.png')
    # ganar con otro personaje no cuenta; perder con Celes tampoco
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Sergy', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===3 && G.personajesAsign[0].name==='Sergy'", timeout=60000, polling=300)
    P.evaluate("()=>{ IA8.ocupado=true; }"); P.evaluate(FIN, ['Sergy', True]); P.wait_for_timeout(500)
    res['sergy_gana'] = P.evaluate("()=>({ ok: celesGanadas31()===0 && !premioTiene('fu_mono') })")
    P.evaluate("()=>{ closePoster(); M7.cerrar(); window._g0=G; G=null; partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    P.wait_for_function("()=>G && G!==window._g0 && G.players && G.personajesAsign[0].name==='Celes' && !G.finished", timeout=60000, polling=300)
    P.evaluate("()=>{ IA8.ocupado=true; }"); P.evaluate(FIN, ['Celes', False]); P.wait_for_timeout(500)
    res['celes_pierde'] = P.evaluate("()=>({ ok: celesGanadas31()===0 && !premioTiene('fu_mono') })")
    # ganar con Celes: se desbloquea y lo dice la pantalla final (una sola vez aunque se llame dos veces)
    P.evaluate("()=>{ closePoster(); M7.cerrar(); window._g0=G; G=null; partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    P.wait_for_function("()=>G && G!==window._g0 && G.players && G.personajesAsign[0].name==='Celes' && !G.finished", timeout=60000, polling=300)
    P.evaluate("()=>{ IA8.ocupado=true; }"); P.evaluate(FIN, ['Celes', True]); P.wait_for_timeout(300)
    P.evaluate("()=>{ endGame(); }"); P.wait_for_timeout(600)
    res['celes_gana'] = P.evaluate("()=>({ ok: celesGanadas31()===1 && premioTiene('fu_mono') && document.querySelectorAll('#modal .v31-logro').length===1 && /mono de Celes/.test(document.getElementById('modal').innerText), n: celesGanadas31(), txt: (document.querySelector('#modal .v31-logro')||{}).innerText })")
    P.screenshot(path='/tmp/v31/fin_celes.png')
    # en línea (la partida del anfitrión es G con _red) también cuenta, sin repetir el aviso
    res['en_linea'] = P.evaluate("""()=>{ closePoster(); const n0=celesGanadas31(); window._g0=G; G=null; partidaIA({ rivales:['Lele'], yo:'Celes', mazo:70 }); return n0; }""")
    P.wait_for_function("()=>G && G!==window._g0 && G.players && G.players.length===2 && !G.finished", timeout=60000, polling=300)
    P.evaluate("()=>{ IA8.ocupado=true; G._red={sala:'X',as:[{t:'anfitrion'},{t:'ia'}]}; }"); P.evaluate(FIN, ['Celes', True]); P.wait_for_timeout(400)
    res['en_linea'] = P.evaluate(f"()=>({{ ok: celesGanadas31()==={res['en_linea']}+1 && !document.querySelector('#modal .v31-logro'), n: celesGanadas31() }})")
    P.evaluate("()=>{ G._red=null; closePoster(); }")
    # la funda en la mesa
    P.evaluate("()=>{ COL.premios.usar.funda='mono'; colGuardar(); M7.cerrar(); window._g0=G; G=null; partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    P.wait_for_function("()=>G && G!==window._g0 && G.players && G.players.length===3 && !G.finished", timeout=60000, polling=300)
    P.wait_for_timeout(3500); P.evaluate("()=>{ closePoster(); IA8.ocupado=true; }"); P.wait_for_timeout(800)
    res['mesa'] = P.evaluate("()=>({ ok: fundaActual()==='mono' })")
    P.screenshot(path='/tmp/v31/mesa_mono.png')
    # ── tutorial: ya no suma solo; aparece el reto listo y se recoge una vez ──
    res['tutorial'] = P.evaluate("""async()=>{ closePoster(); G=null; COL.stats.tuto24=false; delete COL.stats.tutoAviso31; delete COL.retos.tuto; localStorage.removeItem('cdc_tutorial16'); COL.puntos=1000; colGuardar();
      const tuto = () => RETOS.find(r=>r.id==='tuto'), e0 = retoEstado(tuto()), t0 = M7.p_inicio();
      T16.abrir(); for (let c=0;c<TUTO16.length;c++){ T16.ir(c); T16.p = TUTO16[c].pasos.length-1; T16.pinta(); } T16.fin(); try{ T16.cerrar(); }catch(e){}
      const p1 = COL.puntos, e1 = retoEstado(tuto()), t1 = M7.p_inicio(), listos = retosListos();
      const toast = [...document.querySelectorAll('.m7-toast')].map(t=>t.innerText).join(' | ');
      return { e0, e1, p1, listos, toast, t0: /al completarlo/.test(t0), t1: /para recoger en Retos/.test(t1), primero: RETOS[0].id==='tuto' }; }""")
    P.evaluate("()=>{ M7.abrir(); M7.ir('retos'); }"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v31/retos_tuto.png')
    cobro = P.evaluate("""()=>{ const b=[...M7.el().querySelectorAll('button')].find(x=>/cobrarReto\\('tuto'\\)|'tuto'/.test(x.getAttribute('onclick')||'')); if (b) b.click(); else cobrarReto('tuto');
      return { boton: !!b, p: COL.puntos, e: retoEstado(RETOS.find(r=>r.id==='tuto')), otra: cobrarReto('tuto'), t: /🎁/.test(M7.p_inicio().match(/t16-tile[\\s\\S]*?<\\/small>/)[0]) }; }""")
    t = res['tutorial']
    res['tutorial'] = {'ok': t['e0'] == 'curso' and t['e1'] == 'listo' and t['p1'] == 1000 and t['listos'] >= 1 and 'Retos y recompensas' in t['toast'] and t['t0'] and t['t1'] and t['primero']
                       and cobro['p'] == 1300 and cobro['e'] == 'cobrado' and cobro['otra'] == 0 and not cobro['t'], **t, 'cobro': cobro}
    # quien ya las cobró antes (se daban solas) no las cobra otra vez
    res['ya_cobrado'] = P.evaluate("()=>{ delete COL.retos.tuto; COL.stats.tuto24=true; const e=retoEstado(RETOS.find(r=>r.id==='tuto')), c=cobrarReto('tuto'); return { ok: e==='cobrado' && c===0, e, c }; }")
    res['errores'] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
    b.close()
for k, v in res.items(): print('OK ' if v.get('ok') else 'MAL', k, json.dumps(v, ensure_ascii=False)[:300])
print('MALOS', [k for k, v in res.items() if not v.get('ok')])
