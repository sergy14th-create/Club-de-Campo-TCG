"""v47 · Cada escenario suena a su sitio en partida; en los menús (y en la terraza), la guitarra de siempre.
Graba lo que sale por los altavoces en cada escenario y comprueba niveles, el cambio menú ↔ partida, la vista previa
de Premios, los ajustes de volumen, el modo ahorro, las pruebas automáticas y los cambios rápidos.
Uso: python3 t47_sonidos.py"""
import base64, json, os, subprocess
import numpy as np
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v47/t', exist_ok=True)
res = {}
ESC = ['bar', 'montana', 'rural', 'cerveceria', 'playa', 'plaza', 'lucky']
CON_MUSICA = {'bar', 'rural', 'cerveceria', 'plaza', 'lucky'}


def graba(P, nombre, seg):
    url = P.evaluate("(s)=>sfx.grabar47(s)", seg)
    if not url: return None
    open(f'/tmp/v47/t/{nombre}.webm', 'wb').write(base64.b64decode(url.split(',', 1)[1]))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/v47/t/{nombre}.webm', '-ar', '48000', '-ac', '2', f'/tmp/v47/t/{nombre}.wav'], check=True)
    sr, x = wavfile.read(f'/tmp/v47/t/{nombre}.wav'); m = x.astype(float).mean(axis=1) / 32768
    return {'rms': round(float(20 * np.log10(np.sqrt(np.mean(m ** 2)) + 1e-12)), 1), 'pico': round(float(20 * np.log10(np.abs(x).max() / 32768 + 1e-12)), 1), 'seg': round(len(m) / sr, 1)}


ESTADO = "()=>({ son: sfx.escenaSonando, guitarra: sfx._mus ? sfx._mus.on : null, nodos: sfx._escn47.nodos.length, mus: sfx._escn47.mus ? sfx._escn47.mus.n : null, ev: sfx._escn47.ev.length, menu: M7.abierto(), actual: ESC8.actual })"
with sync_playwright() as p:
    b, P, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=1&seed=3&debug=1', 800, 450)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){}; M7.abrir(); M7.ir('inicio'); }")
    sin_audio = P.evaluate("()=>{ const r = escenaSonora47(); return { r, son: sfx.escenaSonando, running: sfx.running }; }")   # antes de tocar: sin contexto de audio, no falla
    P.mouse.click(5, 5); P.wait_for_timeout(1500)

    # ── el menú: la guitarra de siempre ──
    m0 = P.evaluate(ESTADO)
    a0 = graba(P, 'menu', 4)
    res['menu'] = {'ok': sin_audio['son'] is None and m0['son'] is None and m0['guitarra'] is True and m0['menu'] and a0 and -60 < a0['rms'] < -25, 'estado': m0, 'audio': a0}

    # ── una partida de verdad en el bar: suena el bar y la guitarra se calla; al volver al menú, vuelve la guitarra ──
    P.evaluate("()=>{ partidaIA({ rivales:['Lele'], yo:'Sergy', escenario:'bar', mazo:60 }); IA8.ocupado=true; }")
    P.wait_for_timeout(4500)
    g1 = P.evaluate(ESTADO)
    ag = graba(P, 'partida_bar', 4)
    P.evaluate("()=>{ M7.abrir(); M7.ir('inicio'); }"); P.wait_for_timeout(1200)
    g2 = P.evaluate(ESTADO)
    P.wait_for_timeout(2500)
    buf = P.evaluate("()=>Object.keys(sfx._escn47).length && true")
    res['partida_y_menu'] = {'ok': g1['son'] == 'bar' and g1['guitarra'] is False and not g1['menu'] and (g1['mus'] or 0) >= 1 and g1['nodos'] > 5 and ag and -55 < ag['rms'] < -25
                             and g2['son'] is None and g2['guitarra'] is True and g2['nodos'] == 0 and g2['mus'] is None, 'partida': g1, 'audio': ag, 'menu': g2}

    # ── la terraza (no venía en la lista): su sonido de siempre también en partida ──
    P.evaluate("()=>{ M7.cerrar(); closePoster(); aplicarEscenario('terraza'); }"); P.wait_for_timeout(1500)
    te = P.evaluate(ESTADO)
    res['terraza'] = {'ok': te['son'] is None and te['guitarra'] is True and not te['menu'] and te['actual'] == 'terraza', 'estado': te}

    # ── cada escenario: suena, a un nivel razonable, sin saturar; con música donde la lleva ──
    por = {}
    for e in ESC:
        P.evaluate("(e)=>{ M7.cerrar(); closePoster(); aplicarEscenario(e); }", e)
        P.wait_for_timeout(5000)
        st = P.evaluate(ESTADO)
        au = graba(P, e, 5)
        por[e] = {'son': st['son'], 'guitarra': st['guitarra'], 'mus': st['mus'], 'ev': st['ev'], 'audio': au}
    res['escenarios'] = {'ok': all(v['son'] == e and v['guitarra'] is False and v['audio'] and -52 < v['audio']['rms'] < -28 and v['audio']['pico'] < -3 and v['ev'] >= 2
                                   and ((v['mus'] or 0) >= 1) == (e in CON_MUSICA) for e, v in por.items()), **por}

    # ── volúmenes: con la música a cero no se programan notas pero todo sigue; en combate se aparta como siempre ──
    P.evaluate("()=>{ M7.cerrar(); aplicarEscenario('plaza'); }"); P.wait_for_timeout(2500)
    vo = P.evaluate("""async ()=>{ const v0 = Object.assign({}, SETTINGS.vol); SETTINGS.vol.musica = 0; sfx.applyVolumes(true);
      const n0 = sfx._escn47.mus.n; await new Promise(r=>setTimeout(r, 4000)); const n1 = sfx._escn47.mus.n;
      SETTINGS.vol.musica = v0.musica; sfx.applyVolumes(true); sfx.combat(true); await new Promise(r=>setTimeout(r, 800)); sfx.combat(false);
      return { avanza: n1 > n0, piezas: sfx._escn47.mus.np, son: sfx.escenaSonando }; }""")
    av = graba(P, 'plaza_vol', 3)
    res['volumenes'] = {'ok': vo['avanza'] and vo['son'] == 'plaza' and av and av['rms'] > -60, **vo, 'audio': av}

    # ── en Premios, «Ver en 3D» de un escenario: se oye mientras se mira; al cerrar, la guitarra ──
    pid = P.evaluate("()=>Object.keys(PREMIO).find(k=>PREMIO[k].tipo==='escenario' && PREMIO[k].ref==='playa')")
    P.evaluate("()=>{ closePoster(); M7.abrir(); M7.ir('inicio'); }"); P.wait_for_timeout(1000)
    P.evaluate("(id)=>M13.ver(id)", pid); P.wait_for_timeout(1500)
    v1 = P.evaluate(ESTADO)
    P.evaluate("()=>M13.cerrar()"); P.wait_for_timeout(1200)
    v2 = P.evaluate(ESTADO)
    res['vista_previa'] = {'ok': bool(pid) and v1['son'] == 'playa' and v2['son'] is None and v2['guitarra'] is True, 'id': pid, 'viendo': v1['son'], 'despues': v2['son']}

    # ── en las pruebas automáticas no se enciende; en el modo ahorro, sin reverberación propia ──
    au_ = P.evaluate("""async ()=>{ M7.cerrar(); closePoster(); window.__retosAuto = true; aplicarEscenario('cerveceria'); await new Promise(r=>setTimeout(r, 1200));
      const auto = sfx.escenaSonando; window.__retosAuto = false; await new Promise(r=>setTimeout(r, 300)); escenaSonora47(); sfx.escena('bar'); sfx.escena('cerveceria');
      await new Promise(r=>setTimeout(r, 600)); const normal = sfx.escenaSonando;
      const q0 = SETTINGS.quality; SETTINGS.quality = 'ahorro'; sfx.escena(null); sfx.escena('plaza'); await new Promise(r=>setTimeout(r, 3000));
      const ahorro = { son: sfx.escenaSonando, rev: !!sfx._escn47.rev, mus: sfx._escn47.mus ? sfx._escn47.mus.n : 0 }; SETTINGS.quality = q0; sfx.escena(null); sfx.escena('cerveceria');
      await new Promise(r=>setTimeout(r, 300)); return { auto, normal, ahorro, rev: !!sfx._escn47.rev }; }""")
    res['auto_y_ahorro'] = {'ok': au_['auto'] is None and au_['normal'] == 'cerveceria' and au_['ahorro']['son'] == 'plaza' and not au_['ahorro']['rev'] and au_['rev'], **au_}

    # ── cambios rápidos de escenario: sin errores ni nodos de más ──
    ra = P.evaluate("""async ()=>{ const ks = ['bar','playa','lucky','montana','plaza','rural','cerveceria','lucky','bar','plaza','playa','rural'];
      for (const k of ks) { aplicarEscenario(k); escenaSonora47(); await new Promise(r=>setTimeout(r, 250)); }
      await new Promise(r=>setTimeout(r, 3000)); return { son: sfx.escenaSonando, nodos: sfx._escn47.nodos.length, voces: sfx.voices, running: sfx.running }; }""")
    res['cambios_rapidos'] = {'ok': ra['son'] == 'rural' and ra['nodos'] < 40 and ra['running'], **ra}

    errs = [l[:220] for l in logs if 'PAGEERROR' in l or 'escena47' in l or 'sonido47' in l]
    res['errores'] = {'ok': not errs, 'e': errs[:6]}
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1)[:7000])
print('TODO OK' if all(v.get('ok') for v in res.values()) else 'FALLOS: ' + ', '.join(k for k, v in res.items() if not v.get('ok')))
