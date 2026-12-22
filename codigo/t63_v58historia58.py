"""v58 · El modo historia nuevo (veinte niveles, uno contra cada personaje) y los rivales en 3D solo cuando sois dos.
Comprueba los veinte niveles y su orden, que se empieza solo con Sergy, que ganar un nivel desbloquea al personaje y su
escenario, que se puede elegir con quién juegas, qué pasa en el nivel de Sergy si juegas con Sergy, que quien ya tenía
capítulos antiguos superados conserva lo suyo, el menú, y que los Funkos salen con dos jugadores (contra la máquina y
en el mismo dispositivo, cambiando con el turno) y nunca con tres o más.
Uso: python3 t58_historia58.py"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = str(pathlib.Path(__file__).resolve().parent / 'club_de_campo_v63.html'); OUT = '/tmp/v63/t'; pathlib.Path(OUT).mkdir(parents=True, exist_ok=True)
res = {}
ORDEN = ['Zurdo', 'Alex', 'Guille', 'Virginia', 'Kike', 'Nacho', 'Elvira', 'Celes', 'Fer', 'Beto', 'Jose Angel', 'Mario', 'Naiara', 'More', 'Lele', 'Lidia', 'Román', 'Laura', 'Plaza', 'Sergy']
def entra(P):
    P.evaluate("()=>{ IA8.ocupado = false; }"); P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6500)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; }"); P.wait_for_timeout(800)
def partida(P, q):
    P.evaluate("(q)=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA(q); }", q); entra(P)
GANA = """()=>{ const h = G.humano; G.players.forEach(p => { p.ferlaner = 0; p.hand = p.hand.filter(c => c.tipo_carta !== 'corrupta'); }); G.players[h].ferlaner = 12; closePoster(); endGame(); try { closePoster(); } catch (e) {} return true; }"""
with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 1280, 720, False)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; }")
    d = P.evaluate("""()=>({ ids: HISTORIA.caps.map(c => c.id), riv: HISTORIA.caps.map(c => c.rivales), per: HISTORIA.caps.map(c => c.personajes), esc: HISTORIA.caps.map(c => !!ESCENARIOS[c.escenario]), txt: HISTORIA.caps.every(c => c.titulo && c.texto && c.puntos > 0 && c.mazo > 0),
      todos: PERSONAJES_CARTAS.filter(p => !p.t2).map(p => p.name).sort(), mios: HISTORIA.desbloqueados(), yo: HISTORIA.yo(), disp: HISTORIA.caps.map((c, i) => HISTORIA.disponible(i)), hechos: HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length, final: HISTORIA.caps[19].legendaria === true })""")
    res['veinte_niveles'] = {'ok': d['ids'] == [f'n{i}' for i in range(1, 21)] and d['riv'] == [[n] for n in ORDEN] and d['per'] == [[n] for n in ORDEN] and all(d['esc']) and d['txt'] and sorted(ORDEN) == d['todos'] and d['final'], 'orden': [r[0] for r in d['riv']]}
    res['se_empieza_con_sergy'] = {'ok': d['mios'] == ['Sergy'] and d['yo'] == 'Sergy' and d['disp'] == [True] + [False] * 19 and d['hechos'] == 0, 'personajes': d['mios'], 'niveles_abiertos': sum(d['disp'])}
    # al abrir el cartel de un nivel ya se empieza a descargar el modelo de ese rival
    pre = P.evaluate("()=>{ const a = Z53.estado().estado; M7.abrir(); M7.capitulo('n1'); const b = Z53.estado().estado; closePoster(); return [a, b, Z54.estado().estado]; }"); P.wait_for_function("Z53.estado().estado === 'listo'", timeout=120000)
    res['precarga'] = {'ok': pre[0] == 'sin_cargar' and pre[1] in ('cargando', 'listo') and pre[2] == 'sin_cargar' and P.evaluate("()=>Z53.estado().cargas") == 1, 'antes_y_despues_de_abrir_el_cartel': pre}
    # nivel 1: contra el Zurdo, solo y enfrente; al ganar se desbloquea
    p0 = P.evaluate("()=>COL.puntos || 0")
    P.evaluate("()=>{ M7.cerrar(); HISTORIA.jugar('n1'); }"); entra(P)
    P.wait_for_function("Z53.estado().estado === 'listo' && Z53.visible", timeout=120000)
    j1 = P.evaluate("()=>({ n: G.players.length, quien: G.personajesAsign.map(p => p.name), cap: G.capitulo, esc: G.escenario, enfrente: Z53.estado().enfrente, otros: [Z54.visible, Z55.visible, Z57.visible] })"); P.screenshot(path=f'{OUT}/nivel1.png')
    P.evaluate(GANA)
    g1 = P.evaluate("()=>({ mios: HISTORIA.desbloqueados(), hecho: HISTORIA.hecho('n1'), disp: HISTORIA.caps.map((c, i) => HISTORIA.disponible(i)).filter(Boolean).length, pts: COL.puntos || 0 })")
    res['nivel_1'] = {'ok': j1['n'] == 2 and j1['quien'] == ['Sergy', 'Zurdo'] and j1['cap'] == 'n1' and j1['esc'] == 'terraza' and j1['enfrente'] and j1['otros'] == [False] * 3 and g1['mios'] == ['Sergy', 'Zurdo'] and g1['hecho'] and g1['disp'] == 2 and g1['pts'] - p0 >= 150, **j1, **g1, 'puntos_ganados': g1['pts'] - p0}
    # elegir con quién juegas (entre los desbloqueados) y nivel 2: Alex, y su escenario (el bar)
    e = P.evaluate("()=>{ HISTORIA.elegirYo('Alex'); const no = HISTORIA.yo(); HISTORIA.elegirYo('Zurdo'); return { no, si: HISTORIA.yo(), bar: premioTiene('esc_bar') }; }")
    P.evaluate("()=>{ HISTORIA.jugar('n2'); }"); entra(P); P.wait_for_function("Z54.estado().estado === 'listo' && Z54.visible", timeout=120000)
    j2 = P.evaluate("()=>({ quien: G.personajesAsign.map(p => p.name), esc: G.escenario, zurdo: Z53.visible })"); P.evaluate(GANA)
    g2 = P.evaluate("()=>({ mios: HISTORIA.desbloqueados(), bar: premioTiene('esc_bar'), estudio: premioTiene('esc_estudio') })")
    res['elegir_personaje_y_nivel_2'] = {'ok': e['no'] == 'Sergy' and e['si'] == 'Zurdo' and not e['bar'] and j2['quien'] == ['Zurdo', 'Alex'] and j2['esc'] == 'bar' and not j2['zurdo'] and g2['mios'] == ['Sergy', 'Zurdo', 'Alex'] and g2['bar'] and not g2['estudio'], 'no_deja_elegir_a_alex_antes': e['no'], **j2, **g2}
    # nivel 4: Vir, en su estudio; al ganar, el personaje y el escenario
    P.evaluate("()=>{ COL.historia.hechos.n3 = Date.now(); HISTORIA.elegirYo('Sergy'); HISTORIA.jugar('n4'); }"); entra(P); P.wait_for_function("Z57.estado().estado === 'listo' && Z57.visible", timeout=120000)
    j4 = P.evaluate("()=>({ quien: G.personajesAsign.map(p => p.name), esc: G.escenario, antes: premioTiene('esc_estudio'), cond: premioCondTxt(PREMIO.esc_estudio) })"); P.wait_for_timeout(1500); P.screenshot(path=f'{OUT}/nivel4.png'); P.evaluate(GANA)
    g4 = P.evaluate("()=>({ mios: HISTORIA.desbloqueados(), estudio: premioTiene('esc_estudio') })")
    res['nivel_4_vir_y_su_estudio'] = {'ok': j4['quien'] == ['Sergy', 'Virginia'] and j4['esc'] == 'estudio' and not j4['antes'] and 'Virginia' in j4['cond'] and 'Virginia' in g4['mios'] and g4['estudio'], **j4, **g4}
    # el último nivel: Sergy. Si juegas con Sergy, te toca otro de los tuyos y el rival sigue siendo Sergy
    f = P.evaluate("()=>{ HISTORIA.elegirYo('Sergy'); const a = HISTORIA.yoPara('n20'); HISTORIA.elegirYo('Zurdo'); const b = HISTORIA.yoPara('n20'); HISTORIA.elegirYo('Sergy'); return { con_sergy: a, con_zurdo: b, normal: HISTORIA.yoPara('n5') }; }")
    P.evaluate("()=>{ HISTORIA.jugar('n20'); }"); entra(P); j20 = P.evaluate("()=>G.personajesAsign.map(p => p.name)")
    res['nivel_20_sergy'] = {'ok': f['con_sergy'] != 'Sergy' and f['con_sergy'] in ORDEN and f['con_zurdo'] == 'Zurdo' and f['normal'] == 'Sergy' and j20[1] == 'Sergy' and j20[0] == f['con_sergy'], **f, 'partida': j20}
    # quien ya tenía capítulos antiguos: conserva lo ganado
    v = P.evaluate("""()=>{ const g = JSON.stringify(COL.historia); COL.historia.hechos = { c1: 1, c2: 1, c3: 1 }; COL.historia.personajes = ['Sergy', 'Laura', 'Plaza', 'Zurdo', 'Alex', 'Guille', 'Kike', 'Nacho'];
      const o = { hechos: HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).map(c => c.rivales[0]), disp: HISTORIA.caps.filter((c, i) => HISTORIA.disponible(i) && !HISTORIA.hecho(c.id)).map(c => c.rivales[0]), bar: premioTiene('esc_bar'), montana: premioTiene('esc_montana'), rural: premioTiene('esc_rural'), estudio: HISTORIA.hecho('n4'),
        viejo_c2: HISTORIA.hecho('c2'), viejo_c4: HISTORIA.hecho('c4'), texto: C9.cap('c3')[0] };
      COL.historia.hechos = { c10: 1 }; o.final = HISTORIA.hecho('n20'); COL.historia = JSON.parse(g); return o; }""")
    res['partidas_guardadas_de_antes'] = {'ok': v['hechos'] == ['Zurdo', 'Alex', 'Guille', 'Kike', 'Nacho'] and v['disp'] == ['Virginia', 'Elvira'] and v['bar'] and v['montana'] and not v['rural'] and not v['estudio'] and v['viejo_c2'] and not v['viejo_c4'] and 'Nacho' in v['texto'] and 'nivel 6' in v['texto'] and v['final'], **v}
    # el menú
    P.evaluate("()=>{ try { closePoster(); } catch (e) {} G = {}; M7.abrir(); M7.ir('historia'); }"); P.wait_for_timeout(900); P.screenshot(path=f'{OUT}/menu_historia.png')
    m = P.evaluate("""()=>{ const bs = [...document.querySelectorAll('.m7-cap')]; return { n: bs.length, primero: bs[0] && bs[0].textContent.replace(/\\s+/g, ' ').trim().slice(0, 80), cuarto: bs[3] && bs[3].textContent.replace(/\\s+/g, ' ').trim().slice(0, 80), prog: (document.querySelector('.m8-hprog') || {}).textContent, sel: [...document.querySelectorAll('#m8yo option')].map(o => o.value), capitulos: /cap[ií]tulo/i.test(document.querySelector('.m7-body').textContent) }; }""")
    P.evaluate("()=>M7.capitulo('n5')"); P.wait_for_timeout(600); P.screenshot(path=f'{OUT}/cartel_nivel.png')
    c = P.evaluate("()=>({ pk: (document.querySelector('#modal .pk') || {}).textContent, riv: [...document.querySelectorAll('#modal .m49-rival b')].map(x => x.textContent), datos: (document.querySelector('#modal .m49-capdatos') || {}).textContent })"); P.evaluate("()=>closePoster()")
    res['menu'] = {'ok': m['n'] == 20 and 'Zurdo' in m['primero'] and 'Virginia' in m['cuarto'] and 'niveles' in m['prog'] and set(m['sel']) == {'Sergy', 'Zurdo', 'Alex', 'Virginia'} and not m['capitulos'] and c['pk'].startswith('Nivel 5') and c['riv'] == ['Kike'] and 'Kike' in c['datos'], **m, **c}
    # Funkos: con dos jugadores, el de enfrente; con tres o más, nadie
    vis = "()=>[Z53.visible, Z54.visible, Z55.visible, Z57.visible, Z52.estado().visible]"
    P.evaluate("()=>M7.cerrar()"); partida(P, {'rivales': ['Guille'], 'yo': 'Sergy', 'mazo': 56}); P.wait_for_function("Z55.estado().estado === 'listo' && Z55.visible", timeout=120000); a1 = P.evaluate(vis)
    partida(P, {'rivales': ['Alex', 'Guille'], 'yo': 'Sergy', 'mazo': 64}); P.wait_for_timeout(2500); a3 = P.evaluate(vis); P.screenshot(path=f'{OUT}/tres_jugadores.png')
    partida(P, {'rivales': ['Zurdo', 'Alex', 'Guille', 'Virginia', 'Kike'], 'yo': 'Sergy', 'mazo': 70}); P.wait_for_timeout(2500); a6 = P.evaluate(vis)
    rh = P.evaluate("()=>cardG.children.filter(m => m.userData.role === 'rhand').map(m => +m.userData.base.s.x.toFixed(2))")
    res['funkos_contra_la_maquina'] = {'ok': a1 == [False, False, True, False, False] and a3 == [False] * 5 and a6 == [False] * 5 and rh and all(x == 0.72 for x in rh), 'uno_contra_uno': a1, 'tres': a3, 'seis': a6, 'cartas_de_los_rivales_como_siempre': len(rh)}
    # mismo dispositivo, dos jugadores: cada uno ve enfrente al otro
    P.evaluate("""()=>{ try { closePoster(); } catch (e) {} try { clearSave(); } catch (e) {} G = { persAsign: ['Zurdo', 'Alex'].map(n => PERSONAJES_CARTAS.find(p => p.name === n)), playerNames: ['Uno', 'Dos'] }; setupState.numPlayers = 2; startGame(0); try { closePoster(); } catch (e) {} }""")
    P.wait_for_function("Z54.estado().estado === 'listo' && Z54.visible", timeout=120000); l1 = P.evaluate("()=>({ modo: G.modo || null, turno: G.turn, v: [Z53.visible, Z54.visible, Z55.visible, Z57.visible], enfrente: Z54.estado().enfrente, cartas: [Z54.estado().n, Z54.estado().cartasJuego] })"); P.wait_for_timeout(800); P.screenshot(path=f'{OUT}/local_turno_1.png')
    P.evaluate("()=>{ try { closePoster(); } catch (e) {} G.turn = 1; G.robado = false; try { render(); } catch (e) {} }")
    P.wait_for_function("Z53.estado().estado === 'listo' && Z53.visible && !Z54.visible", timeout=120000); l2 = P.evaluate("()=>({ turno: G.turn, v: [Z53.visible, Z54.visible, Z55.visible, Z57.visible], enfrente: Z53.estado().enfrente, cartas: [Z53.estado().n, Z53.estado().cartasJuego] })"); P.wait_for_timeout(2500); P.screenshot(path=f'{OUT}/local_turno_2.png')
    P.evaluate("""()=>{ G = { persAsign: ['Zurdo', 'Alex', 'Guille'].map(n => PERSONAJES_CARTAS.find(p => p.name === n)), playerNames: ['Uno', 'Dos', 'Tres'] }; setupState.numPlayers = 3; startGame(0); try { closePoster(); } catch (e) {} }"""); P.wait_for_timeout(2500); l3 = P.evaluate(vis)
    res['funkos_en_el_mismo_dispositivo'] = {'ok': l1['modo'] != 'ia' and l1['v'] == [False, True, False, False] and l1['enfrente'] and l1['cartas'][0] == l1['cartas'][1] and l2['v'] == [True, False, False, False] and l2['enfrente'] and l2['cartas'][0] == l2['cartas'][1] and l3 == [False] * 5, 'turno_del_primero': l1, 'turno_del_segundo': l2, 'tres': l3}
    errs = [l for l in logs if 'PAGEERROR' in l]; res['sin_errores'] = {'ok': not errs, 'errores': errs[:4]}
    b.close()
for k, v in res.items(): print('OK ' if v['ok'] else 'MAL', k, json.dumps(v, ensure_ascii=False)[:900])
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS'); sys.exit(0 if all(v['ok'] for v in res.values()) else 1)
