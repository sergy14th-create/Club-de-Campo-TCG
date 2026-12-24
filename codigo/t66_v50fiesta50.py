"""v50 · Tres celebraciones nuevas en 3D: Explosión, Mesa en llamas y Cuervos.
Para el bucle de dibujo y avanza el reloj de la fiesta a mano: comprueba en cada momento qué hay vivo (bocanadas de fuego
y humo, lenguas de fuego, resplandor y chamuscado en la mesa, cascotes, cuervos, el que se posa, plumas, el velo oscuro),
que todo se limpia al acabar o al cambiar de celebración, la vista previa de Premios, «reducir movimiento», el móvil en
vertical, fotos de cada una y, al final, graba los sonidos nuevos (explosión, fuego, aleteo y graznidos) y mide sus niveles.
Uso: python3 t50_fiesta50.py"""
import base64, io, json, os, subprocess
import numpy as np
from PIL import Image
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
from harness import open_page
OUT = '/tmp/v50/t'
os.makedirs(OUT, exist_ok=True)
HTML = 'club_de_campo_v66_ligero.html'
res = {}

PASO = """([t, paso, foto])=>{ while (window._T50 < t - 1e-6) { const dt = Math.min(paso, t - window._T50); _fiPrev = performance.now() - dt * 1000; fxUpdate(dt); window._T50 += dt; }
  const e = V50.estado() || {}; e.mano = handG.visible; e.fiActivo = FI.activo;
  if (foto) { updateCam(paso, 10); if (shadowsDirty && renderer.shadowMap.enabled) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; } renderer.render(scene, cam); e.foto = renderer.domElement.toDataURL('image/jpeg', 0.86); }
  return e; }"""


def paso(P, t, foto=None):
    e = P.evaluate(PASO, [t, 1 / 30, bool(foto)])
    if foto:
        data = base64.b64decode(e.pop('foto').split(',', 1)[1]); open(f'{OUT}/{foto}.jpg', 'wb').write(data)
        e['_img'] = Image.open(io.BytesIO(data)).convert('RGB')
    return e


def fuego_px(img):   # píxeles de fuego: rojos/naranjas/amarillos muy vivos
    a = np.asarray(img).astype(int); m = (a[..., 0] > 200) & (a[..., 1] > 80) & (a[..., 0] > a[..., 2] + 90)
    return round(float(m.mean()), 4)


def limpio(e):
    return not e.get('ctl') and all(e.get(k, 0) in (0, False, None) for k in ['fuego', 'humo', 'llamas', 'brillo', 'marcas', 'cascotes', 'cuervos', 'posado', 'patas', 'plumas', 'velo'])


def sin_img(e):
    return {k: v for k, v in e.items() if k != '_img'}


def empieza(P, k):
    return P.evaluate("(k)=>{ window._T50 = 0; return M10.celebrar(k); }", k)


def partida(P):
    P.evaluate("()=>{ try{M7.invitado();}catch(e){} closePoster(); COL.bienvenida=true; M7.cerrar(); partidaIA({ rivales:['Lele','Mario'], yo:'Celes', mazo:70 }); }")
    P.wait_for_timeout(9000)
    P.evaluate("()=>{ try{ closePoster(); }catch(e){} document.querySelectorAll('.m48-elige,.poster,#overlay').forEach(x=>x.style.display='none'); IA8.ocupado = true; _ctxLost = true; }")


with sync_playwright() as p:
    b, P, logs = open_page(p, HTML + '?tweenspeed=1&seed=5', 960, 540)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)

    # ── Premios: las tres nuevas en Celebraciones, con su dibujo, precio y requisito ──
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); M7.abrir(); M7.pila=['inicio']; M7.tabP='celebracion'; M7.ir('premios'); }")
    P.wait_for_timeout(900)
    pr = P.evaluate("""()=>{ const it=[...document.querySelectorAll('#menu7 .m9-item')].map(x=>({ t: x.innerText.replace(/\\s+/g,' ').trim(), ver: !!x.querySelector('.m10-cele i') }));
      const nu = ['explosion','llamas','cuervos'].map(k=>({ k, p: PREMIO['ce_'+k], c: CELEBRACIONES[k] }));
      return { n: it.length, items: it.map(x=>x.t.slice(0,90)), ver: it.every(x=>x.ver),
        nuevas: nu.map(({k,p,c})=>({ k, id: p && p.id, tipo: p && p.tipo, precio: p && p.precio, cond: p && p.cond && p.cond[0][0], emoji: c && c.emoji, enLista: PREMIOS.filter(x=>x.id==='ce_'+k).length })) }; }""")
    P.screenshot(path=f'{OUT}/premios.png')
    res['premios'] = {'ok': pr['n'] == 10 and pr['ver'] and all(x['tipo'] == 'celebracion' and x['enLista'] == 1 and x['precio'] and x['cond'] and x['emoji'] for x in pr['nuevas'])
                      and any('Explosión' in t for t in pr['items']) and any('Mesa en llamas' in t for t in pr['items']) and any('Cuervos' in t for t in pr['items']), **pr}

    # ── Vista previa desde Premios: «Ver» aparta el menú, sale la explosión y el menú vuelve al acabar ──
    P.evaluate("()=>{ _ctxLost = true; window._T50 = 0; }")
    P.evaluate("()=>{ const x=[...document.querySelectorAll('#menu7 .m9-item')].find(x=>x.innerText.includes('Explosión')); x.querySelector('.m10-cele i').click(); }")
    v1 = paso(P, 1.2); v1['aparta'] = P.evaluate("()=>document.getElementById('menu7').classList.contains('m11-aparta')")
    v2 = paso(P, 6.2); v2['aparta'] = P.evaluate("()=>document.getElementById('menu7').classList.contains('m11-aparta')")
    res['vista_previa'] = {'ok': v1['aparta'] and v1['ctl'] and v1['fuego'] > 30 and not v2['aparta'] and limpio(v2), 'durante': v1, 'despues': v2}
    P.evaluate("()=>{ _ctxLost = false; M7.cerrar(); }")

    # ── en partida ──
    partida(P)
    base = P.evaluate("()=>{ updateCam(1/30,10); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.86); }")
    fx0 = fuego_px(Image.open(io.BytesIO(base64.b64decode(base.split(',', 1)[1]))).convert('RGB'))

    # EXPLOSIÓN: carga (núcleo que late y se oscurece todo) → estallido (bola de fuego, humo, cascotes, chamuscado) → se disipa
    d = empieza(P, 'explosion')
    e0 = paso(P, 0.3)
    e1 = paso(P, 1.4, 'explosion_1')
    e2 = paso(P, 3.0, 'explosion_2')
    e3 = paso(P, 6.0)
    res['explosion'] = {'ok': abs(d - 5.4) < 0.01 and e0['fuego'] > 0 and e0['velo'] > 0 and e0['cascotes'] == 0 and not e0['mano']
                        and e1['fuego'] > 60 and e1['humo'] > 20 and e1['cascotes'] >= 20 and e1['marcas'] >= 1 and e1['brillo'] >= 1 and fuego_px(e1['_img']) > max(0.03, fx0 * 3)
                        and e2['humo'] > 10 and e2['cascotes'] > 0 and e2['fuego'] < e1['fuego'] and limpio(e3) and e3['mano'],
                        'dur': d, 'carga': sin_img(e0), 'estallido': sin_img(e1), 'fuego_px': [fx0, fuego_px(e1['_img'])], 'humo': sin_img(e2), 'fin': e3}

    # MESA EN LLAMAS: ascuas → llamas por toda la mesa, cada vez más → gran llama → se apaga y quedan brasas y la mesa chamuscada
    d = empieza(P, 'llamas')
    l0 = paso(P, 0.7)
    l1 = paso(P, 1.6)
    l2 = paso(P, 2.6)
    l3 = paso(P, 4.2, 'llamas_1')
    l4 = paso(P, 6.3, 'llamas_2')
    l5 = paso(P, 7.6)
    res['llamas'] = {'ok': abs(d - 7) < 0.01 and l0['brillo'] > 0 and l0['fuego'] > 0 and l0['llamas'] < l1['llamas'] < l2['llamas'] < l3['llamas'] and l3['llamas'] >= 60 and l3['humo'] > 0
                     and fuego_px(l3['_img']) > max(0.02, fx0 * 3) and l3['velo'] > 0.2 and l4['tamLlamas'] < l3['tamLlamas'] / 4 and l4['marcas'] > 10 and limpio(l5) and l5['mano'],
                     'dur': d, 'cuantas': [l0['llamas'], l1['llamas'], l2['llamas'], l3['llamas'], l4['llamas']], 'tam': [l1['tamLlamas'], l2['tamLlamas'], l3['tamLlamas'], l4['tamLlamas']], 'ascuas': sin_img(l0), 'gran_llama': sin_img(l3), 'fuego_px': fuego_px(l3['_img']), 'brasas': sin_img(l4), 'fin': l5}

    # CUERVOS: entra la bandada, dos te pasan rozando, uno se posa delante de ti, grazna, salta y se va
    d = empieza(P, 'cuervos')
    c0 = paso(P, 0.5)
    c1 = paso(P, 2.0, 'cuervos_1')
    c2 = paso(P, 3.3, 'cuervos_2')
    c3 = paso(P, 5.4)
    c4 = paso(P, 7.0)
    pos = c2.get('posadoEn') or [9, 9, 9]
    res['cuervos'] = {'ok': abs(d - 6.3) < 0.01 and c0['cuervos'] > 0 and c1['cuervos'] >= 20 and c1['posado']
                      and c2['posado'] and c2['patas'] and abs(pos[0]) < 0.9 and abs(pos[1]) < 0.95 and c2['velo'] > 0.3 and c3['posado'] and not c3['patas'] and c3['plumas'] > 0 and limpio(c4) and c4['mano'],
                      'dur': d, 'entrada': c0, 'bandada': sin_img(c1), 'posado': sin_img(c2), 'se_va': c3, 'fin': c4}

    # cambiar de celebración a mitad: lo de la anterior desaparece (y la nueva va bien)
    empieza(P, 'llamas'); m1 = paso(P, 3.5)
    P.evaluate("()=>{ window._T50 = 0; M10.celebrar('confeti'); }"); m2 = paso(P, 0.5)
    m2['papel'] = P.evaluate("()=>FI.papel.L.length")
    empieza(P, 'cuervos'); m3 = paso(P, 2.5)
    P.evaluate("()=>{ window._T50 = 0; M10.celebrar('explosion'); }"); m4 = paso(P, 1.2)
    res['cambio'] = {'ok': m1['llamas'] > 30 and limpio({**m2, 'ctl': False}) and not m2['ctl'] and m2['papel'] > 100 and m3['cuervos'] > 10 and m4['cuervos'] == 0 and not m4['posado'] and m4['fuego'] > 30,
                     'llamas': m1, 'confeti': m2, 'cuervos': m3, 'explosion': m4}
    paso(P, 7)

    # «reducir movimiento»: en vez de 3D, el confeti plano de siempre
    rm = P.evaluate("()=>{ const o = REDUCED_MOTION; REDUCED_MOTION = true; const d = M10.celebrar('llamas'); const r = { d, lienzo: !!document.getElementById('m10fiesta'), ctl: !!(V50.estado() || {}).ctl }; REDUCED_MOTION = o; return r; }")
    res['reducir_movimiento'] = {'ok': rm['d'] == 4.3 and rm['lienzo'] and not rm['ctl'], **rm}

    # fotos sin fallos de WebGL
    gl = P.evaluate("()=>{ const g = renderer.getContext(); return g.getError(); }")
    res['webgl'] = {'ok': gl == 0, 'error': gl}
    errs = [l for l in logs if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # ── móvil en vertical: más lejos, así que todo un poco más grande; las tres van ──
    b, P, logs2 = open_page(p, HTML + '?tweenspeed=1&seed=5', 360, 740, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    partida(P)
    k = P.evaluate("()=>VIEW.k")
    mv = {}
    for cel, t in [('explosion', 1.4), ('llamas', 4.2), ('cuervos', 3.3)]:
        empieza(P, cel); mv[cel] = sin_img(paso(P, t, f'movil_{cel}')); paso(P, 8)
    res['movil'] = {'ok': k > 1.3 and mv['explosion']['fuego'] > 60 and mv['llamas']['llamas'] >= 60 and mv['cuervos']['posado'] and abs((mv['cuervos']['posadoEn'] or [9])[0]) < 0.9, 'k': k, **mv}
    errs += [l for l in logs2 if 'PAGEERROR' in l or ('[error]' in l and 'favicon' not in l and 'net::' not in l)]
    b.close()

    # ── sonidos: se graban solos (sin música ni ambiente) y se miden ──
    b, P, logs3 = open_page(p, HTML + '?tweenspeed=1&seed=5&debug=1', 800, 450)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate("()=>{ CUENTAS.sesion=null; M7.invitado(); COL.bienvenida=true; closePoster(); renderer.render=function(){}; M7.abrir(); M7.ir('inicio'); }")
    sin_ctx = P.evaluate("()=>{ try { sfx.explosion50(); sfx.fuego50(); sfx.cuervos50(); sfx.graznido50(0, 0.5); return true; } catch (e) { return String(e); } }")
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
        ven = [float(np.sqrt(np.mean(m[i:i + sr // 4] ** 2))) for i in range(0, len(m) - sr // 4, sr // 4)]
        return {'rms': round(float(20 * np.log10(np.sqrt(np.mean(m ** 2)) + 1e-12)), 1), 'pico': round(float(20 * np.log10(np.abs(x).max() / 32768 + 1e-12)), 1), 'seg': round(len(m) / sr, 1),
                'graves': banda(20, 150), 'medios': banda(150, 800), 'voz': banda(800, 3000), 'agudos': banda(3000, 12000), 'env': [round(20 * np.log10(v + 1e-9)) for v in ven]}
    s0 = graba('silencio', '', 1.5)
    sx = graba('explosion', 'sfx.explosion50(1)', 4.5)
    sf = graba('fuego', 'sfx.fuego50()', 7.4)
    sc = graba('cuervos', "sfx.cuervos50(); sfx.graznido50(-0.6, 0.4, 0.4); sfx.graznido50(0.5, 0.4, 1.6); sfx.graznido50(0, 0.75, 3.0);", 5.5)
    sg = graba('graznido', 'sfx.graznido50(0, 0.75)', 1.2)
    env_f = sf['env'] if sf else []
    res['sonidos'] = {'ok': sin_ctx is True and s0 and s0['rms'] < -70 and all(x and -40 < x['rms'] < -8 and x['pico'] < -0.2 for x in [sx, sf, sc])
                      and sx['graves'] > 0.3 and sg and sg['voz'] > 0.35 and len(env_f) > 20 and max(env_f[12:20]) > max(env_f[0:3]) + 6 and env_f[-1] < max(env_f) - 15,
                      'sin_contexto': sin_ctx, 'silencio': s0, 'explosion': sx, 'fuego': sf, 'cuervos': sc, 'graznido': sg}
    errs += [l for l in logs3 if 'PAGEERROR' in l]
    b.close()

res['errores'] = {'ok': not errs, 'lista': errs[:10]}
for k, v in res.items():
    print(('OK  ' if v['ok'] else 'MAL ') + k, '' if v['ok'] else json.dumps(v, ensure_ascii=False, default=str)[:1500])
print('TODO OK' if all(v['ok'] for v in res.values()) else 'HAY FALLOS')
