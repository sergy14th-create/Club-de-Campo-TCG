"""v56 · El escenario del estudio de Nair Leblanc y cómo se desbloquea.
Comprueba que el escenario existe y está en Premios, bloqueado y sin precio; que no se desbloquea al ganar sin Vir ni
al perder con Vir; que sí se desbloquea al ganar con Vir de rival y también llevándola tú; que se monta en 3D con su
foto (textura cargada, paredes, suelo y alfombra), que se puede elegir para jugar, y que los demás escenarios siguen.
Uso: python3 t56_estudio56.py"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = str(pathlib.Path(__file__).resolve().parent / 'club_de_campo_v57.html'); OUT = '/tmp/v57/t'; pathlib.Path(OUT).mkdir(parents=True, exist_ok=True)
res = {}
def partida(P, q):
    P.evaluate("(q)=>{ IA8.ocupado = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(q); }", q)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(800)
FIN = """(gana)=>{ const h = G.humano, o = G.players.findIndex((p, i) => i !== h); G.players.forEach(p => { p.ferlaner = 0; p.hand = p.hand.filter(c => c.tipo_carta !== 'corrupta'); });
  G.players[gana ? h : o].ferlaner = 12; closePoster(); endGame(); endGame(); const r = { vir: COL.stats.ganadasVir || 0, tiene: premioTiene('esc_estudio'), quien: G.personajesAsign.map(p => p && p.name) }; try { closePoster(); } catch (e) {} return r; }"""
with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720, False)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; }")
    d = P.evaluate("""()=>{ const x = PREMIO.esc_estudio, E = ESCENARIOS.estudio, i = PREMIOS.indexOf(x); return { hay: !!x && !!E, nombre: E.nombre, tipo: x.tipo, ref: x.ref, precio: x.precio || 0, gratis: !!x.gratis, cond: premioCondTxt(x), tiene: premioTiene('esc_estudio'),
      trasEscenario: PREMIOS[i - 1].tipo === 'escenario', foto: (ESC_FOTOS.estudio || '').slice(0, 22), pano: (PANOS19.estudio || '').length, abierto: escenarioAbierto23('estudio'), corto: ESC_CORTO.estudio, n: Object.keys(ESCENARIOS).length }; }""")
    res['en_premios'] = {'ok': d['hay'] and d['tipo'] == 'escenario' and d['ref'] == 'estudio' and d['precio'] == 0 and not d['gratis'] and 'Vir' in d['cond'] and not d['tiene'] and d['trasEscenario'] and d['foto'].startswith('data:image/jpeg') and d['pano'] > 100000 and not d['abierto'] and d['n'] == 9, **d}
    partida(P, {'rivales': ['Kike'], 'yo': 'Sergy', 'mazo': 56}); a = P.evaluate(FIN, True)
    partida(P, {'rivales': ['Virginia'], 'yo': 'Sergy', 'mazo': 56}); b2 = P.evaluate(FIN, False)
    res['no_se_regala'] = {'ok': a['vir'] == 0 and not a['tiene'] and b2['vir'] == 0 and not b2['tiene'] and 'Virginia' in b2['quien'], 'ganar_sin_vir': a, 'perder_con_vir': b2}
    partida(P, {'rivales': ['Virginia'], 'yo': 'Sergy', 'mazo': 56}); c = P.evaluate(FIN, True)
    res['ganar_con_vir_de_rival'] = {'ok': c['vir'] == 1 and c['tiene'] and 'Virginia' in c['quien'], **c}
    partida(P, {'rivales': ['Kike'], 'yo': 'Virginia', 'mazo': 56}); e = P.evaluate(FIN, True)
    res['ganar_llevando_a_vir'] = {'ok': e['vir'] == 2 and e['tiene'] and e['quien'][P.evaluate("()=>G.humano")] == 'Virginia', **e}
    # el escenario en 3D
    partida(P, {'rivales': ['Kike', 'Nacho'], 'yo': 'Sergy', 'mazo': 64, 'escenario': 'estudio'})
    P.wait_for_function("(() => { const g = ESC8.grupos.estudio; if (!g) return false; const m = g.getObjectByName('pano21_estudio'); return m && m.material.uniforms.uListo.value === 1; })()", timeout=60000)
    P.evaluate("()=>{ try { document.querySelectorAll('.poster,#modal').forEach(x => x.style.display = 'none'); } catch (e) {} }"); P.wait_for_timeout(800); P.screenshot(path=f'{OUT}/pc.png')
    P.evaluate("()=>introEscenario(true)"); P.wait_for_timeout(1200); P.screenshot(path=f'{OUT}/pc_plano_general.png')
    s = P.evaluate("""()=>{ const g = ESC8.grupos.estudio, m = g.getObjectByName('pano21_estudio'), U = m.material.uniforms, im = U.uMap.value.image; let alf = 0, sombras = 0; g.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry') { if (o.material.type === 'ShadowMaterial') sombras++; else alf++; } });
      return { actual: ESC8.actual, visible: g.visible, otros: Object.entries(ESC8.grupos).filter(([k, v]) => k !== 'estudio' && v.visible).length, terraza: envG.visible, tex: [im.width, im.height], discos: alf, sombras, techo: U.uTecho.value, ojo: U.uOjo.value, paredes: (U.uPar ? U.uPar.value.length : 0), juego: G.escenario }; }""")
    res['en_3d'] = {'ok': s['actual'] == 'estudio' and s['visible'] and s['otros'] == 0 and not s['terraza'] and s['tex'] == [4096, 2048] and s['discos'] == 2 and s['sombras'] == 1 and s['juego'] == 'estudio' and s['paredes'] == 4 and s['techo'] > 40, **s}
    # se puede cambiar a otro y volver sin montar nada dos veces
    v = P.evaluate("()=>{ const n = scene.children.length; aplicarEscenario('rural'); const r = ESC8.grupos.rural.visible && !ESC8.grupos.estudio.visible; aplicarEscenario('estudio'); aplicarEscenario('terraza'); const t = envG.visible && !ESC8.grupos.estudio.visible; aplicarEscenario('estudio'); return { r, t, v: ESC8.grupos.estudio.visible, mas: scene.children.length - n }; }")
    res['cambiar_y_volver'] = {'ok': v['r'] and v['t'] and v['v'] and v['mas'] <= 1, **v}
    errs = [l for l in logs if 'PAGEERROR' in l]; res['sin_errores'] = {'ok': not errs, 'errores': errs[:3]}
    b.close()
    # móvil
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 780, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56, 'escenario': 'estudio'})
    P.wait_for_function("(() => { const g = ESC8.grupos.estudio; if (!g) return false; const m = g.getObjectByName('pano21_estudio'); return m && m.material.uniforms.uListo.value === 1; })()", timeout=60000)
    P.wait_for_function("Z55.estado().estado === 'listo' && Z55.visible", timeout=120000); P.wait_for_timeout(1500); P.screenshot(path=f'{OUT}/movil.png')
    m = P.evaluate("()=>{ const im = ESC8.grupos.estudio.getObjectByName('pano21_estudio').material.uniforms.uMap.value.image; return { tex: [im.width, im.height], guille: Z55.visible }; }")
    d = P.evaluate("""()=>{ const U = ESC8.grupos.estudio.getObjectByName('pano21_estudio').material.uniforms, off = U.uOff.value, c = Math.cos(off), s = Math.sin(off), r = 12.5 * VIEW.k; let min = 1e9;
      for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r, qx = -x * c + z * s + U.uMesa.value.x, qz = z * c + x * s + U.uMesa.value.y; for (const p of U.uPar.value) min = Math.min(min, p.z - (p.x * qx + p.y * qz)); }
      return { radio_camara: +r.toFixed(1), margen_a_la_pared_mas_cercana: +min.toFixed(1) }; }""")
    res['camara_dentro_de_la_sala'] = {'ok': d['margen_a_la_pared_mas_cercana'] > 2, **d}
    errs = [l for l in logs if 'PAGEERROR' in l]
    res['movil'] = {'ok': m['tex'] == [2048, 1024] and m['guille'] and not errs, **m, 'errores': errs[:3]}
    b.close()
for k, v in res.items(): print('OK ' if v['ok'] else 'MAL', k, json.dumps(v, ensure_ascii=False)[:600])
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS'); sys.exit(0 if all(v['ok'] for v in res.values()) else 1)
