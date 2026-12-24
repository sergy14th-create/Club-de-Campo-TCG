"""v51 · Dos celebraciones más: «Tu Personaje» (tu carta en grande, con destello y un guiño) y «Ferlaner loco».
Para el bucle de dibujo y avanza el reloj de la fiesta a mano: comprueba la carta de tu Personaje (la de la partida, o la
del modo historia en la vista previa), los rayos, el destello, el ojo que se cierra de verdad en la foto y la estrellita
(en las gafas si las lleva), que hay guiño preparado para todos los Personajes, que la moneda de Ferlaner va de un lado a
otro de la pantalla sin salirse, rebota, deja estela y acaba de cara en el centro, que todo se limpia, «reducir
movimiento», el móvil en vertical, fotos de cada una y, al final, los sonidos nuevos.
Uso: python3 t51_fiesta51.py"""
import base64, io, json, os, subprocess
import numpy as np
from PIL import Image
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v51/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v66_ligero.html'
res = {}

PASO = """([t, paso, foto])=>{ while (window._T51 < t - 1e-6) { const dt = Math.min(paso, t - window._T51); _fiPrev = performance.now() - dt * 1000; fxUpdate(dt); window._T51 += dt; }
  const e = V51.estado() || {}; e.mano = handG.visible;
  if (foto) { updateCam(paso, 10); renderer.render(scene, cam); e.foto = renderer.domElement.toDataURL('image/jpeg', 0.86); }
  return e; }"""


def paso(P, t, foto=None):
    e = P.evaluate(PASO, [t, 1 / 30, bool(foto)])
    if foto: open(f'{OUT}/{foto}.jpg', 'wb').write(base64.b64decode(e.pop('foto').split(',', 1)[1]))
    return e


def empieza(P, k):
    return P.evaluate("(k)=>{ window._T51 = 0; return M10.celebrar(k); }", k)


def limpio(e):
    return not e.get('ctl') and not e.get('carta') and not e.get('moneda') and not e.get('estrella') and e.get('rayos', 0) == 0 and e.get('estela', 0) == 0 and e.get('ojo', 0) == 0


def partida(P, yo):
    P.evaluate("(yo)=>{ _ctxLost = false; try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Mario','Kike'], yo, mazo:70 }); }", yo)
    P.wait_for_timeout(1500); P.evaluate("()=>{ try{ M48.ok('general'); }catch(e){} }"); P.wait_for_timeout(6000)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} IA8.ocupado = true; _ctxLost = true; }")


# píxeles del ojo en la carta (para ver que se cierra de verdad)
OJO = "()=>{ const C = V51._C, gi = C.gi; if (!gi || !gi.rect) return null; const [x, y, w, h] = gi.rect; return Array.from(C.ctx.getImageData(x, y, w, h).data); }"

with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # ── Premios: las dos nuevas, con su dibujo, precio, requisito y «Ver» ──
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); M7.abrir(); M7.pila=['inicio']; M7.tabP='celebracion'; M7.ir('premios'); }")
    P.wait_for_timeout(900)
    pr = P.evaluate("""()=>{ const it=[...document.querySelectorAll('#menu7 .m9-item')].map(x=>({ t: x.innerText.replace(/\\s+/g,' ').trim(), ver: !!x.querySelector('.m10-cele i') }));
      return { n: it.length, ver: it.every(x=>x.ver), items: it.map(x=>x.t.slice(0,70)),
        nuevas: ['personaje','ferloco'].map(k=>{ const p = PREMIO['ce_'+k], c = CELEBRACIONES[k]; return { k, tipo: p && p.tipo, precio: p && p.precio, cond: p && p.cond && p.cond[0][0], emoji: c && c.emoji, veces: PREMIOS.filter(x=>x.id==='ce_'+k).length }; }) }; }""")
    P.screenshot(path=f'{OUT}/premios.png')
    res['premios'] = {'ok': pr['n'] == 10 and pr['ver'] and all(x['tipo'] == 'celebracion' and x['veces'] == 1 and x['precio'] and x['cond'] and x['emoji'] for x in pr['nuevas'])
                      and any('Tu Personaje' in t for t in pr['items']) and any('Ferlaner loco' in t for t in pr['items']), **pr}

    # ── guiños preparados: todos los Personajes tienen el suyo y los párpados son imágenes que se cargan ──
    gu = P.evaluate("""async ()=>{ const nombres = PERSONAJES_CARTAS.map(p=>p.name).concat(['Eli']), out = {};
      for (const n of nombres) { const g = GUINO51[n]; if (!g) { out[n] = null; continue; }
        let ok = ['guino','gafas','chispa'].includes(g.modo) && g.ojo && g.ojo.length === 2;
        if (g.modo === 'guino') for (const k of ['medio','cerrado']) { const im = new Image(); im.src = g[k]; await im.decode().catch(()=>{}); ok = ok && im.naturalWidth === g.rect[2] && im.naturalHeight === g.rect[3]; }
        if (g.modo === 'gafas') ok = ok && !!g.ojo2;
        out[n] = [g.modo, ok]; }
      return out; }""")
    modos = [v[0] for v in gu.values() if v]
    res['guinos'] = {'ok': all(v and v[1] for v in gu.values()) and modos.count('guino') >= 8 and modos.count('gafas') >= 2, 'modos': gu}

    # ── vista previa desde Premios: «Ver» en Tu Personaje; sin partida sale tu Personaje del modo historia ──
    P.evaluate("()=>{ _ctxLost = true; window._T51 = 0; const x=[...document.querySelectorAll('#menu7 .m9-item')].find(x=>x.innerText.includes('Tu Personaje')); x.querySelector('.m10-cele i').click(); }")
    v1 = paso(P, 1.3); v1['aparta'] = P.evaluate("()=>document.getElementById('menu7').classList.contains('m11-aparta')"); v1['historia'] = P.evaluate("()=>HISTORIA.yo()")
    v2 = paso(P, 5.4); v2['aparta'] = P.evaluate("()=>document.getElementById('menu7').classList.contains('m11-aparta')")
    res['vista_previa'] = {'ok': v1['aparta'] and v1['carta'] and v1['nombre'] == v1['historia'] and v1['rayos'] > 0.5 and not v2['aparta'] and limpio(v2), 'durante': v1, 'despues': v2}
    P.evaluate("()=>{ _ctxLost = false; M7.cerrar(); }")

    # ── TU PERSONAJE en partida: la carta de con quien juegas, el destello, el guiño y se va ──
    partida(P, 'Celes')
    d = empieza(P, 'personaje')
    p0 = paso(P, 0.5)
    p1 = paso(P, 1.2, 'personaje_destello')
    p2 = paso(P, 2.15); ab = P.evaluate(OJO)
    p3 = paso(P, 2.4, 'personaje_guino'); ce = P.evaluate(OJO)
    p4 = paso(P, 2.9); ab2 = P.evaluate(OJO)
    p5 = paso(P, 4.3)
    p6 = paso(P, 5.2)
    dif = float(np.abs(np.array(ab, float) - np.array(ce, float)).mean()) if ab and ce else 0
    frac = float((np.abs(np.array(ab, float) - np.array(ce, float)).reshape(-1, 4)[:, :3].max(1) > 20).mean()) if ab and ce else 0
    vuelve = float(np.abs(np.array(ab, float) - np.array(ab2, float)).mean()) if ab and ab2 else 99
    res['personaje'] = {'ok': abs(d - 4.7) < 0.01 and p0['carta'] and p0['nombre'] == 'Celes' and p0['modo'] == 'guino' and p0['rayos'] > 0 and not p0['mano']
                        and p1['brillo'] > 0.3 and p2['ojo'] == 0 and p3['ojo'] == 2 and p3['estrella'] and dif > 2.5 and frac > 0.04 and p4['ojo'] == 0 and vuelve < 0.5 and not p4['estrella']
                        and p5['carta'] and limpio(p6) and p6['mano'],
                        'dur': d, 'llega': p0, 'destello': p1, 'guino': p3, 'cambio_ojo': round(dif, 1), 'pixeles_cambiados': round(frac, 3), 'vuelve_igual': round(vuelve, 2), 'se_va': p5, 'fin': p6}

    # con gafas de sol: no hay párpado, el destello sale en los cristales
    partida(P, 'Lele')
    empieza(P, 'personaje')
    g1 = paso(P, 2.45, 'personaje_gafas'); g2 = paso(P, 5.2)
    res['gafas'] = {'ok': g1['nombre'] == 'Lele' and g1['modo'] == 'gafas' and g1['estrella'] and g1['estrella2'] and g1['ojo'] in (0, 2) and limpio(g2), 'guino': g1}

    # ── FERLANER LOCO: de un lado a otro sin salirse, rebota, deja estela, tirita y acaba de cara en el centro ──
    d = empieza(P, 'ferloco')
    tray = P.evaluate("""()=>{ const out = []; while (window._T51 < 3.55) { const dt = 1/30; _fiPrev = performance.now() - dt * 1000; fxUpdate(dt); window._T51 += dt; const e = V51.estado(); out.push([e.pos, e.dentro, e.estela, e.cara]); } return out; }""")
    f1 = paso(P, 3.56)
    f2 = paso(P, 4.3, 'ferloco_final')
    f3 = paso(P, 5.05)
    f4 = paso(P, 5.6)
    xs = [x[0][0] for x in tray if x[0]]; ys = [x[0][1] for x in tray if x[0]]
    caras = [x[3] for x in tray if x[3] is not None]
    res['ferloco'] = {'ok': abs(d - 5.2) < 0.01 and all(x[1] for x in tray if x[0]) and min(xs) < -0.4 and max(xs) > 0.4 and max(ys) - min(ys) > 0.5 and any(x[2] > 0 for x in tray)
                      and f1['golpes'] >= 8 and f1['rebotes'] >= 2 and min(caras) < -0.5 and max(caras) > 0.5
                      and abs(f2['pos'][0]) < 0.08 and abs(f2['pos'][1]) < 0.12 and f2['cara'] > 0.95 and f2['estrella'] and f3['pos'][1] > 0.8 and limpio(f4) and f4['mano'],
                      'dur': d, 'x': [round(min(xs), 2), round(max(xs), 2)], 'y': [round(min(ys), 2), round(max(ys), 2)], 'medias_vueltas': [min(caras), max(caras)], 'a_media': f1, 'final': f2, 'se_va': f3, 'fin': f4}
    P.evaluate("()=>{ window._T51 = 0; M10.celebrar('ferloco'); }"); paso(P, 1.0, 'ferloco_loco1'); paso(P, 2.2, 'ferloco_loco2')

    # cambiar a mitad: lo de la anterior desaparece
    empieza(P, 'ferloco'); m1 = paso(P, 1.5)
    P.evaluate("()=>{ window._T51 = 0; M10.celebrar('personaje'); }"); m2 = paso(P, 1.0)
    P.evaluate("()=>{ window._T51 = 0; M10.celebrar('explosion'); }"); m3 = paso(P, 1.0); m3['v50'] = P.evaluate("()=>V50.estado().fuego")
    paso(P, 7)
    res['cambio'] = {'ok': m1['moneda'] and m2['carta'] and not m2['moneda'] and m2['estela'] == 0 and not m3['carta'] and not m3['moneda'] and m3['v50'] > 20, 'ferloco': m1, 'personaje': m2, 'explosion': m3}

    # «reducir movimiento»: el confeti plano de siempre
    rm = P.evaluate("()=>{ const o = REDUCED_MOTION; REDUCED_MOTION = true; const r = ['personaje','ferloco'].map(k => { const d = M10.celebrar(k); return { d, lienzo: !!document.getElementById('m10fiesta'), ctl: !!(V51.estado() || {}).ctl }; }); REDUCED_MOTION = o; return r; }")
    res['reducir_movimiento'] = {'ok': all(x['d'] == 4.3 and x['lienzo'] and not x['ctl'] for x in rm), 'r': rm}
    res['webgl'] = {'ok': P.evaluate("()=>renderer.getContext().getError()") == 0}
    errs = [l for l in logs if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # ── móvil en vertical: la carta cabe entera y la moneda no se sale ──
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P, 'Laura')
    empieza(P, 'personaje'); mp = paso(P, 2.4, 'movil_personaje')
    esq = P.evaluate("()=>{ const C = V51._C; C.g.updateMatrixWorld(true); return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => { const v = new THREE.Vector3(a * C.W / 2, b * C.H / 2, 0); C.g.localToWorld(v); v.project(cam); return [+v.x.toFixed(2), +v.y.toFixed(2)]; }); }")
    paso(P, 6)
    empieza(P, 'ferloco')
    tm = P.evaluate("""()=>{ const out = []; while (window._T51 < 4.5) { const dt = 1/30; _fiPrev = performance.now() - dt * 1000; fxUpdate(dt); window._T51 += dt; const e = V51.estado(); if (e.pos) out.push(e.dentro); } return out; }""")
    paso(P, 6)
    P.evaluate("()=>{ window._T51 = 0; M10.celebrar('ferloco'); }"); paso(P, 1.0, 'movil_ferloco')
    res['movil'] = {'ok': mp['nombre'] == 'Laura' and mp['modo'] == 'guino' and mp['ojo'] == 2 and all(abs(x) <= 1 and abs(y) <= 1 for x, y in esq) and all(tm) and len(tm) > 50, 'esquinas': esq, 'guino': mp}
    errs += [l for l in logs2 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # ── sonidos: muelle, destello, ting del guiño y la moneda tiritando ──
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5&debug=1', 800, 450)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){}; M7.abrir(); M7.ir('inicio'); }")
    sin_ctx = P.evaluate("()=>{ try { sfx.boing51(1); sfx.brillo51(); sfx.tin51(); sfx.traqueteo51(); return true; } catch (e) { return String(e); } }")
    P.mouse.click(5, 5); P.wait_for_timeout(800)
    P.evaluate("()=>{ SETTINGS.vol.musica = 0; SETTINGS.vol.ambiente = 0; SETTINGS.vol.interfaz = 0; sfx.applyVolumes(true); }"); P.wait_for_timeout(1500)

    def graba(nombre, js, seg):
        url = P.evaluate("([js, s])=>{ (new Function(js))(); return sfx.grabar47(s); }", [js, seg])
        if not url: return None
        open(f'{OUT}/{nombre}.webm', 'wb').write(base64.b64decode(url.split(',', 1)[1]))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{OUT}/{nombre}.webm', '-ar', '48000', '-ac', '2', f'{OUT}/{nombre}.wav'], check=True)
        sr, x = wavfile.read(f'{OUT}/{nombre}.wav'); m = x.astype(float).mean(axis=1) / 32768
        F = np.abs(np.fft.rfft(m)) ** 2; fr = np.fft.rfftfreq(len(m), 1 / sr); tot = F.sum() + 1e-12
        banda = lambda a, z: round(float(F[(fr >= a) & (fr < z)].sum() / tot), 3)
        return {'rms': round(float(20 * np.log10(np.sqrt(np.mean(m ** 2)) + 1e-12)), 1), 'pico': round(float(20 * np.log10(np.abs(x).max() / 32768 + 1e-12)), 1), 'graves': banda(60, 600), 'agudos': banda(1000, 9000)}
    s0 = graba('silencio', '', 1.2)
    sb = graba('boing', 'sfx.boing51(1)', 1.0)
    sbr = graba('brillo', 'sfx.brillo51()', 2.0)
    st = graba('tin', 'sfx.tin51()', 1.2)
    sq = graba('traqueteo', 'sfx.traqueteo51()', 1.2)
    res['sonidos'] = {'ok': sin_ctx is True and s0 and s0['rms'] < -70 and all(x and -45 < x['rms'] < -8 and x['pico'] < -0.2 for x in [sb, sbr, st, sq])
                      and sb['graves'] > 0.5 and sbr['agudos'] > 0.6 and st['agudos'] > 0.7 and sq['agudos'] > 0.5,
                      'sin_contexto': sin_ctx, 'silencio': s0, 'boing': sb, 'brillo': sbr, 'tin': st, 'traqueteo': sq}
    errs += [l for l in logs3 if 'PAGEERROR' in l]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, '' if v['ok'] else json.dumps(v, ensure_ascii=False, default=str)[:1500])
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
