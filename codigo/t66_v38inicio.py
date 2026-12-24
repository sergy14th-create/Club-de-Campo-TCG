"""v38 · El inicio: escudo nuevo (laurel verde y tupido, pergamino «CLVB DE CAMPO», sin MMXXVI), el título
«CLVB DE CAMPO · EL JUEGO» en letra romana (Cinzel) en la pantalla de carga y en la cabecera del menú, y el fondo de la
catedral (vertical en el móvil, panorámico en horizontal) en la carga, la portada y la de entrar; el resto del menú, igual.
Uso: python3 t38_inicio.py"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v38', exist_ok=True)
V = 'club_de_campo_v66_ligero.html'
M7_PORTADA49 = True   # v49: escudo al lado del título también en vertical (portada y entrar)
URL = 'file://' + str(Path(V).resolve())
res = {}
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:420], flush=True)

CARGA = """async ()=>{ await document.fonts.ready; const L=document.getElementById('loader'), cs=getComputedStyle(L), svg=L.querySelector('.ld-emblema svg');
  const t=L.querySelector('.t38-titulo'), j=L.querySelector('.t38-juego'), e=L.querySelector('.ld-emblema').getBoundingClientRect(), tr=t.getBoundingClientRect(), bar=L.querySelector('.ld-track').getBoundingClientRect();
  const letras=[...svg.querySelectorAll('text')].map(x=>x.textContent).join('');
  return { titulo: t.textContent, juego: j.textContent, fuente: getComputedStyle(t).fontFamily, fuenteJ: getComputedStyle(j).fontFamily, cargada: document.fonts.check('700 20px "CdC Romana"'),
           fondo: cs.backgroundImage.includes('data:image/webp') ? cs.backgroundImage.length : 0, mmxxvi: svg.outerHTML.includes('MMXXVI'), letras,
           verdes: svg.querySelectorAll('path[fill="url(#lg)"],path[fill="url(#lh)"]').length, kick: !!L.querySelector('.ld-kick'),
           clases: ['ld-cartas','ld-laurel','ld-ferlaner','ld-estrella','ld-brillo'].every(c=>svg.querySelector('.'+c)),
           escudo: [Math.round(e.left), Math.round(e.top), Math.round(e.right), Math.round(e.bottom)], tit: [Math.round(tr.left), Math.round(tr.top), Math.round(tr.bottom)],
           barra: Math.round(bar.top), alto: innerHeight, ancho: innerWidth }; }"""

with sync_playwright() as p:
    # ── 1) La pantalla de carga (sin JavaScript se queda quieta para mirarla) ──
    br = p.chromium.launch(args=['--use-gl=swiftshader'])
    carga = {}
    for nom, w, h, mob in [('vert', 412, 860, True), ('horiz', 1280, 720, False)]:
        ctx = br.new_context(java_script_enabled=False, viewport={'width': w, 'height': h}, device_scale_factor=2 if mob else 1, is_mobile=mob, has_touch=mob)
        pg = ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(2600)
        pg.screenshot(path=f'/tmp/v38/carga_{nom}.png')
        carga[nom] = pg.evaluate(CARGA); ctx.close()
    br.close()
    cv, ch = carga['vert'], carga['horiz']
    def bien(c):
        return (c['titulo'] == 'CLVB DE CAMPO' and c['juego'] == 'EL JUEGO' and 'CdC Romana' in c['fuente'] and 'CdC Romana' in c['fuenteJ'] and c['cargada'] and c['fondo'] > 1000
                and not c['mmxxvi'] and c['letras'] == 'CLVBDECAMPO' and c['verdes'] >= 100 and not c['kick'] and c['clases'])
    res['carga'] = {'ok': bien(cv) and bien(ch)
                    # vertical: escudo encima del título, todo en el tercio de arriba; horizontal: escudo a la izquierda del título, arriba; la barra, abajo
                    and cv['escudo'][3] <= cv['tit'][1] + 2 and cv['tit'][2] < cv['alto'] * 0.4 and cv['barra'] > cv['alto'] * 0.8
                    and ch['escudo'][2] <= ch['tit'][0] and ch['escudo'][3] < ch['alto'] * 0.4 and ch['barra'] > ch['alto'] * 0.8
                    and cv['fondo'] != ch['fondo'],
                    'vert': {k: cv[k] for k in ('escudo', 'tit', 'barra', 'verdes', 'letras', 'fuente')}, 'horiz': {k: ch[k] for k in ('escudo', 'tit', 'barra')}}; muestra('carga')

    # ── 2) El menú: la de entrar y la portada con título y fondo; el resto, sin el fondo ──
    for nom, w, h, mob in [('vert', 412, 860, True), ('horiz', 1280, 720, False)]:
        b, P, logs = open_page(p, V + '?tweenspeed=1&seed=5', w, h, mob)
        P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        MENU = """()=>{ const m=document.getElementById('menu7'), lg=m.querySelector('.m7-logo'), e=lg && lg.querySelector('.m15-emblema'), t=lg && lg.querySelector('.t38-titulo'), j=lg && lg.querySelector('.t38-juego'), f=m.querySelector('.m38-fondo');
          const ids=[...document.querySelectorAll('[id]')].map(x=>x.id), dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
          const r=x=>x ? (b=>[Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)])(x.getBoundingClientRect()) : null;
          return { titulo: t && t.textContent, juego: j && j.textContent, viejo: /Gran partida de naipes|Esta noche, en la terraza/.test(lg ? lg.textContent : ''), fondo: !!f,
                   fondoImg: f ? getComputedStyle(f).backgroundImage.includes('data:image/webp') : false, fijo: f ? getComputedStyle(f).position : '',
                   escudo: r(e), tit: r(t), jue: r(j), mmxxvi: !!(e && e.innerHTML.includes('MMXXVI')), dup: dup.slice(0,5), alto: innerHeight }; }"""
        P.evaluate("()=>{ closePoster(); M7.abrir(); M7.pila=['acceso']; M7.pinta(); }"); P.wait_for_timeout(1200)
        ac = P.evaluate(MENU); P.screenshot(path=f'/tmp/v38/acceso_{nom}.png')
        P.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); M7.ir('inicio'); }"); P.wait_for_timeout(1200)
        po = P.evaluate(MENU); P.screenshot(path=f'/tmp/v38/portada_{nom}.png')
        P.evaluate("()=>M7.ir('sobres')"); P.wait_for_timeout(600)
        so = P.evaluate("()=>({ fondo: !!document.querySelector('#menu7 .m38-fondo') })")
        P.evaluate("()=>M7.ir('inicio')"); P.wait_for_timeout(600)
        vuelta = P.evaluate("()=>document.querySelectorAll('#menu7 .m38-fondo').length")
        def cab(x):
            ok = x['titulo'] == 'CLVB DE CAMPO' and x['juego'] == 'EL JUEGO' and not x['viejo'] and x['fondo'] and x['fondoImg'] and x['fijo'] == 'fixed' and not x['mmxxvi'] and not x['dup'] and x['escudo']
            if not ok: return False
            if nom == 'vert' and M7_PORTADA49: return x['escudo'][2] <= x['tit'][0] and x['tit'][3] <= x['jue'][1] + 4 and x['jue'][3] < x['alto'] * 0.3   # v49: en la portada, el escudo al lado
            if nom == 'vert': return x['escudo'][3] <= x['tit'][1] + 4 and x['tit'][3] <= x['jue'][1] + 4   # uno debajo de otro
            return x['escudo'][2] <= x['tit'][0] and x['jue'][3] < x['alto'] * 0.36                         # al lado, y por encima del sol
        res['menu_' + nom] = {'ok': cab(ac) and cab(po) and not so['fondo'] and vuelta == 1,
                              'acceso': {k: ac[k] for k in ('titulo', 'escudo', 'tit', 'jue', 'dup')}, 'portada': {k: po[k] for k in ('escudo', 'tit', 'jue')}, 'sobres_sin_fondo': not so['fondo']}; muestra('menu_' + nom)
        res['errores_' + nom] = {'ok': not [l for l in logs if 'PAGEERROR' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l][:4]}
        b.close()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:600])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
