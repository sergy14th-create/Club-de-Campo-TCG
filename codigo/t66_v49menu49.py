"""v49 · Los menús, con más personalidad: pergamino con marco de oro (border-image SVG) y cintas, letra Crimson Pro,
iconos dibujados, la portada con JUGAR / TU CLUB, el modo historia en su propia página con miniaturas, el cartel del
capítulo con medallones, Multijugador con escenarios en foto, Sobres con el precio al lado, Mi perfil con medallón y
el tutorial con cinta y volutas. Comprueba también que nada se sale de la pantalla (móvil pequeño, móvil y PC) y que
los carteles de la partida (fuera del menú) siguen como estaban.
Uso: python3 t49_menu49.py"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from harness import open_page
os.makedirs('/tmp/v49', exist_ok=True)
V = 'club_de_campo_v66_ligero.html'
res = {}
def muestra(k):
    r = res[k]; print('…', 'OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:480], flush=True)

ARRANQUE = "()=>{ try{M7.invitado();}catch(e){} COL.bienvenida=true; COL.puntos=Math.max(COL.puntos||0,150); closePoster(); M7.abrir(); }"
DESBORDA = """()=>{ const m=document.getElementById('menu7'), W=innerWidth; const fuera=[...m.querySelectorAll('.m7-sec, .m7-tile, .btn, h1, h2, .m7-op, .m8-esc, .m7-cap, .c49, table')]
  .filter(x=>x.offsetParent).filter(x=>{ const r=x.getBoundingClientRect(); return r.right > W + 1.5 || r.left < -1.5; }).map(x=>(x.className||x.tagName)+':'+(x.textContent||'').trim().slice(0,24));
  const cintas=[...m.querySelectorAll('.c49')].filter(x=>x.offsetParent && x.scrollWidth > x.clientWidth + 2).map(x=>x.textContent.trim());
  return { ancho: m.scrollWidth <= W + 1, fuera: fuera.slice(0,6), cintas }; }"""

with sync_playwright() as p:
    # ── 1) La portada en el móvil ──
    b, P, logs = open_page(p, V + '?tweenspeed=1&seed=5', 412, 860, True)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate(ARRANQUE); P.wait_for_timeout(1500)
    P.screenshot(path='/tmp/v49/t_inicio.png')
    ini = P.evaluate("""async ()=>{ await document.fonts.ready; const m=document.getElementById('menu7'), t=m.querySelector('.m49-tiles'); if(!t) return {t:false};
      const hijos=[...t.children].map(x=>x.classList.contains('c49-linea') ? 'cinta:'+x.textContent.trim() : (x.querySelector('b')||x).textContent.trim());
      const r=s=>{ const e=m.querySelector(s); if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]; };
      const un=m.querySelector('.m49-un'), cs=getComputedStyle(un), b=getComputedStyle(un.querySelector('b'));
      return { t:true, hijos, escudo:r('.m15-emblema'), titulo:r('.t38-titulo'), juego:r('.t38-juego'), marco: cs.borderImageSource.includes('data:image/svg+xml'), letra: b.fontFamily, cargada: document.fonts.check('700 20px "CdC Libro"'),
        iconos: document.querySelectorAll('#sprite49 symbol').length, copo: !!m.querySelector('.m49-evento use[href="#i49-copo"]'), libro: !!m.querySelector('.m49-tuto use[href="#i49-libro"]'),
        temas: (m.querySelector('.m49-tuto em')||{}).textContent, barra: !!m.querySelector('.m49-tuto .m49-barra > i'), mesas: m.querySelectorAll('.m49-mesa img').length,
        badge: !!m.querySelector('.m49-so .m7-badge'), sobre: !!m.querySelector('.m49-so .s7-sobre'), trofeo: !!m.querySelector('.m49-re use[href="#i49-trofeo"]'), cofre: !!m.querySelector('.m49-pr use[href="#i49-cofre"]'),
        abanico: m.querySelectorAll('.m49-co .m49-abanico img').length, prueba: !!m.querySelector('.m7-home > .m7-prueba .i49'), pag: m.dataset.pag, clase: m.className }; }""")
    des = P.evaluate(DESBORDA)
    orden = ['Evento de diciembre', 'Cómo se juega', 'cinta:JUGAR', 'Un jugador', 'Multijugador', 'cinta:TU CLUB', 'Sobres', 'Colección y mazos', 'Retos y recompensas', 'Premios']
    res['portada_movil'] = {'ok': ini['t'] and ini['hijos'][:10] == orden and ini['escudo'][2] <= ini['titulo'][0] and ini['escudo'][2] <= ini['juego'][0] and ini['marco'] and 'CdC Libro' in ini['letra'] and ini['cargada']
                            and ini['iconos'] >= 20 and ini['copo'] and ini['libro'] and ini['temas'] == f"0 de {P.evaluate('()=>TUTO16.length')} temas" and ini['barra'] and ini['mesas'] == 3 and ini['badge'] and ini['sobre']
                            and ini['trofeo'] and ini['cofre'] and ini['abanico'] == 3 and ini['prueba'] and ini['pag'] == 'inicio' and ini['clase'] == 'show' and des['ancho'] and not des['fuera'] and not des['cintas'],
                            **{k: ini[k] for k in ('hijos', 'escudo', 'titulo', 'letra', 'temas', 'clase')}, 'desborda': des}; muestra('portada_movil')
    # las casillas siguen llevando a su sitio
    va = P.evaluate("""()=>{ const out={}; for (const [c,p] of [['.m49-un','un'],['.m49-mu','multi'],['.m49-so','sobres'],['.m49-co','coleccion'],['.m49-re','retos'],['.m49-pr','premios'],['.m49-evento','evento']]) {
        M7.pila=['inicio']; M7.pinta(); document.querySelector('#menu7 '+c).click(); out[c]=M7.pila[M7.pila.length-1]===p; } M7.pila=['inicio']; M7.pinta();
      document.querySelector('#menu7 .t16-tile').click(); const tu=document.getElementById('tuto16').className==='show'; T16.cerrar(); return { ...out, tu }; }""")
    res['casillas'] = {'ok': all(va.values()), **va}; muestra('casillas')

    # ── 2) Un jugador y el modo historia ──
    P.evaluate("()=>{ M7.pila=['inicio']; M7.ir('un'); }"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v49/t_un.png')
    un = P.evaluate("""()=>{ const m=document.getElementById('menu7'); return { tarjeta: !!m.querySelector('.m49-historia'), caps: m.querySelectorAll('.m7-cap').length,
      rapida: ['m8riv','m8dif','m8yo2','m8esc'].every(i=>document.getElementById(i)), cintas: [...m.querySelectorAll('.m7-sec > h2.c49')].map(h=>h.textContent),
      boton: (m.querySelector('.m49-hbtn')||{}).textContent, foto: ((m.querySelector('.m49-hfoto img')||{}).src||'').slice(0,15) }; }""")
    res['un_jugador'] = {'ok': un['tarjeta'] and un['caps'] == 0 and un['rapida'] and un['cintas'][0] == 'Modo historia' and 'Partida rápida contra la IA' in un['cintas'] and un['boton'] == 'Empezar la historia'
                         and un['foto'].startswith('data:image/'), **un}; muestra('un_jugador')
    P.evaluate("()=>document.querySelector('#menu7 .m49-hbtn').click()"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v49/t_historia.png')
    hi = P.evaluate("""()=>{ const m=document.getElementById('menu7'), caps=[...m.querySelectorAll('.m7-cap')];
      return { pag: M7.pila[M7.pila.length-1], h1: m.querySelector('.m7-top h1').textContent, titulo: (m.querySelector('.m49-htitulo')||{}).textContent, yo: !!document.getElementById('m8yo'),
        n: caps.length, fotos: caps.filter(c=>((c.querySelector('.m49-mini img')||{}).src||'').startsWith('data:image')).length, candados: caps.filter(c=>c.querySelector('use[href="#i49-candado"]')).length,
        primera: caps[0].getAttribute('onclick'), cerradas: caps.filter(c=>c.disabled).length, emojis: caps.filter(c=>/^[\\u{1f300}-\\u{1faff}\\u2600-\\u27bf]/u.test(c.querySelector('small').textContent)).length,
        prog: m.querySelectorAll('.m8-hprog .i49').length }; }""")
    res['modo_historia'] = {'ok': hi['pag'] == 'historia' and hi['h1'] == 'Modo historia' and hi['titulo'] == 'La gran noche del Club' and hi['yo'] and hi['n'] == 20 and hi['fotos'] == 20
                            and hi['candados'] == hi['cerradas'] == 19 and hi['primera'] == "M7.capitulo('n1')" and hi['emojis'] == 0 and hi['prog'] == 2, **hi}; muestra('modo_historia')
    # el cartel de un capítulo
    P.evaluate("()=>M7.capitulo(HISTORIA.caps[1].id)"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v49/t_capitulo.png')
    ca = P.evaluate("""()=>{ const m=document.getElementById('modal'); const bs=[...m.querySelectorAll('.m49-botones button')];
      return { cap: !!m.querySelector('.m49-cap'), pk: m.querySelector('.pk').textContent.trim(), luna: !!m.querySelector('.pk use[href="#i49-luna"]'), foto: !!m.querySelector('.m49-capfoto img'),
        rivales: [...m.querySelectorAll('.m49-rival b')].map(x=>x.textContent), laurel: m.querySelectorAll('.m49-rival use[href="#i49-laurel"]').length, av: m.querySelectorAll('.m49-rival .av img').length,
        botones: bs.map(x=>x.textContent.trim()), jugar: bs[1] && bs[1].getAttribute('onclick'), marco: getComputedStyle(m).borderImageSource.includes('svg'), dentro: m.scrollWidth <= m.clientWidth + 1 }; }""")
    c2 = P.evaluate("()=>({ riv: HISTORIA.caps[1].rivales, id: HISTORIA.caps[1].id })")
    res['cartel_capitulo'] = {'ok': ca['cap'] and ca['pk'].startswith('Nivel 2 ·') and ca['luna'] and ca['foto'] and ca['rivales'] == c2['riv'] and ca['laurel'] == len(c2['riv']) and ca['av'] == len(c2['riv'])
                              and ca['botones'] == ['Volver', '¡A jugar!'] and ca['jugar'] == f"closePoster();HISTORIA.jugar('{c2['id']}')" and ca['marco'] and ca['dentro'], **ca}; muestra('cartel_capitulo')
    P.evaluate("()=>closePoster()")

    # ── 3) Multijugador, Sobres, Mi perfil ──
    P.evaluate("()=>{ M7.pila=['inicio']; M7.ir('multi'); }"); P.wait_for_timeout(600)
    mu = P.evaluate("""()=>{ const m=document.getElementById('menu7'), e=[...m.querySelectorAll('.m9-escs .m8-esc')];
      return { iconos: [...m.querySelectorAll('.m7-op > b use')].map(u=>u.getAttribute('href').replace('#i49-','')), cintas: [...m.querySelectorAll('.m7-sec > h2.c49')].map(h=>h.textContent),
        secico: m.querySelectorAll('.m49-secico').length, esc: e.length, fotos: e.filter(x=>x.querySelector('img')).length, candados: e.filter(x=>x.classList.contains('bloq')).every(x=>x.querySelector('.m49-lock')),
        ok: e.filter(x=>x.querySelector('.m49-ok')).map(x=>x.dataset.esc), unir: !!m.querySelector('.r25-unir input') && m.querySelector('.r25-unir input').offsetParent !== null }; }""")
    P.fill('.r25-unir input', 'abcde')
    res['multijugador'] = {'ok': mu['iconos'] == ['rayo', 'casa', 'llave', 'wifi', 'movil'] and mu['cintas'] == ['En línea', 'Local', 'Escenario', 'Tu mazo'] and mu['secico'] == 4 and mu['esc'] == 8
                           and mu['fotos'] == 8 and mu['candados'] and mu['ok'] == ['terraza'] and mu['unir'], **mu}; muestra('multijugador')
    P.evaluate("()=>{ M7.pila=['inicio']; M7.ir('sobres'); }"); P.wait_for_timeout(600)
    so = P.evaluate("""()=>{ const m=document.getElementById('menu7'), c=m.querySelector('.m49-scol'); return { col: !!c, precio: c && (c.querySelector('.m49-precio')||{}).textContent, boton: c && (c.querySelector('.btn')||{}).textContent,
      lado: (()=>{ const a=m.querySelector('.m7-escaparate').getBoundingClientRect(), b=c.getBoundingClientRect(); return a.right <= b.left + 1; })(), filas: m.querySelectorAll('.m7-tabla tr').length, cinta: (m.querySelector('.m7-sec > h2.c49')||{}).textContent }; }""")
    res['sobres'] = {'ok': so['col'] and so['precio'] == '100 🏅' and so['boton'] == 'Abrir un sobre' and so['lado'] and so['filas'] == 6 and so['cinta'] == 'Qué puede salir', **so}; muestra('sobres')
    P.evaluate("()=>{ M7.pila=['inicio']; M7.ir('cuenta'); }"); P.wait_for_timeout(600)
    cu = P.evaluate("""()=>{ const m=document.getElementById('menu7'); return { h1: m.querySelector('.m7-top h1').textContent, med: !!m.querySelector('.m8-perfilsec .m49-medalla .av .m8-av'), laurel: !!m.querySelector('.m49-perfmed use[href="#i49-laurel"]'),
      cambiar: !!m.querySelector('.m49-perfmed .m9-cambiar') }; }""")
    res['mi_perfil'] = {'ok': cu['h1'] == 'Mi perfil' and cu['med'] and cu['laurel'] and cu['cambiar'], **cu}; muestra('mi_perfil')
    # con cuenta: Google vinculado, contraseña y los dos botones de abajo con su icono
    P.evaluate("async ()=>{ await crearCuenta({usuario:'ser49', nombre:'Sergy', pass:'clave4949', pass2:'clave4949'}); const c=cuentaActual(); c.google={email:'s••••@gmail.com', nombre:'Sergy'}; M7.pila=['inicio']; M7.ir('cuenta'); }")
    P.wait_for_timeout(700); P.screenshot(path='/tmp/v49/t_perfil.png', full_page=True)
    cu2 = P.evaluate("""()=>{ const m=document.getElementById('menu7'); return { g: !!m.querySelector('.m49-gfila .m49-g svg'), salir: !!m.querySelector('.m49-salida use[href="#i49-salir"]'), borrar: !!m.querySelector('.m49-salida use[href="#i49-papelera"]'),
      llave: !!m.querySelector('h2.c49 use[href="#i49-llavecita"]'), input: (document.getElementById('m8nom')||{}).value }; }""")
    res['mi_perfil_cuenta'] = {'ok': cu2['g'] and cu2['salir'] and cu2['borrar'] and cu2['llave'] and cu2['input'] == 'Sergy', **cu2}; muestra('mi_perfil_cuenta')

    # ── 4) El tutorial ──
    P.evaluate("()=>{ M7.pila=['inicio']; M7.pinta(); T16.abrir(); T16.ir(12); }"); P.wait_for_timeout(600)
    P.screenshot(path='/tmp/v49/t_tuto.png')
    tu = P.evaluate("""()=>{ const el=document.getElementById('tuto16'); return { cinta: (el.querySelector('.t49-cinta .c49')||{}).textContent, x: !!el.querySelector('.t16-x use[href="#i49-equis"]'), libro: !!el.querySelector('.t16-top use[href="#i49-libro"]'),
      temas: !!el.querySelector('.t16-ib use[href="#i49-lista"]'), volutas: !!el.querySelector('.t16-fig.m49-volutas'), marco: getComputedStyle(el.querySelector('.t16-caja')).borderImageSource.includes('svg'),
      filete: !!el.querySelector('.t16-paso > .m49-filete'), n: TUTO16.length }; }""")
    res['tutorial'] = {'ok': (tu['cinta'] or '').startswith(f"Tema 13 de {tu['n']} ·") and tu['x'] and tu['libro'] and tu['temas'] and tu['volutas'] and tu['marco'] and tu['filete'], **tu}; muestra('tutorial')
    P.evaluate("()=>{ T16.sig(); T16.sig(); T16.sig(); }"); P.wait_for_timeout(300)
    tq = P.evaluate("()=>({ cinta: (document.querySelector('#tuto16 .t49-cinta .c49')||{}).textContent, err: 0 })")
    P.evaluate("()=>T16.cerrar()")
    res['tutorial_pregunta'] = {'ok': bool(tq['cinta']), **tq}; muestra('tutorial_pregunta')

    # ── 5) Ningún menú se sale de la pantalla en un móvil pequeño (360 px) ──
    P.set_viewport_size({'width': 360, 'height': 780}); P.wait_for_timeout(300)
    fuera = {}
    for pg in ['inicio', 'un', 'historia', 'multi', 'sobres', 'coleccion', 'retos', 'premios', 'cuenta', 'evento', 'prueba']:
        P.evaluate(f"()=>{{ closePoster(); M7.pila=['inicio']; M7.ir('{pg}'); }}"); P.wait_for_timeout(350)
        d = P.evaluate(DESBORDA)
        if not d['ancho'] or d['fuera'] or d['cintas']: fuera[pg] = d
    P.evaluate("()=>{ M7.pila=['inicio']; M7.ir('inicio'); }"); P.wait_for_timeout(300); P.screenshot(path='/tmp/v49/t_inicio360.png')
    res['movil_pequeno'] = {'ok': not fuera, 'fuera': fuera}; muestra('movil_pequeno')
    # la portada entera de un vistazo en un móvil de 360 x 703 (como el de Ser), con «en línea», perfil, ClubCamperas y ajustes
    # en la misma fila, y «13 de 15 temas» dentro de su recuadro aunque haya tema nuevo
    P.set_viewport_size({'width': 360, 'height': 703}); P.wait_for_timeout(200)
    P.evaluate("""()=>{ const E=_t16Estado(); E.hecho=E.hecho||{}; E.visto=E.visto||{}; TUTO16.slice(0,13).forEach(x=>{E.hecho[x.id]=true; E.visto[x.id]=true;}); E.completo=true; delete E.visto.aclaraciones; delete E.hecho.aclaraciones;
      COL.puntos=1250; closePoster(); M7.pila=['inicio']; M7.pinta(); document.querySelector('#menu7 .m7-head').insertAdjacentHTML('afterbegin', '<button class="m24-el on"><i></i><span><b>12</b> en línea</span></button>'); }""")
    P.wait_for_timeout(400); P.screenshot(path='/tmp/v49/t_inicio_vistazo.png')
    vi = P.evaluate("""()=>{ const m=document.getElementById('menu7'), W=innerWidth, H=innerHeight, r=e=>e.getBoundingClientRect();
      const cab=[...m.querySelectorAll('.m7-head > *')].map(x=>{ const q=r(x); return [x.className.split(' ')[0], Math.round(q.left), Math.round(q.right), Math.round(q.top)]; });
      const tu=r(m.querySelector('.m49-tuto')), em=r(m.querySelector('.m49-tuto em')), ba=r(m.querySelector('.m49-tuto .m49-barra'));
      return { cab, dentro: cab.every(c=>c[1] >= 0 && c[2] <= W), unaFila: Math.max(...cab.map(c=>c[3])) - Math.min(...cab.map(c=>c[3])) < 12,
        temas: m.querySelector('.m49-tuto em').textContent, temasDentro: em.left >= tu.left && em.right <= tu.right - 4 && ba.right <= tu.right - 4,
        nota: m.querySelector('.m49-tuto small').textContent, abajo: Math.round(r(m.querySelector('.m49-pr')).bottom), alto: H, evento: Math.round(r(m.querySelector('.m49-evento')).height), tuto: Math.round(tu.height) }; }""")
    res['portada_de_un_vistazo'] = {'ok': vi['dentro'] and vi['unaFila'] and len(vi['cab']) == 4 and vi['temasDentro'] and vi['temas'].startswith('13 de') and 'Tema nuevo' in vi['nota']
                                    and vi['abajo'] <= vi['alto'] and vi['evento'] <= 56 and vi['tuto'] <= 56, **vi}; muestra('portada_de_un_vistazo')
    # en una pantalla más alta, la portada la llena: sin hueco debajo del modo prueba y con aire entre el título y el evento
    P.set_viewport_size({'width': 360, 'height': 780}); P.wait_for_timeout(300)
    ll = P.evaluate("""()=>{ const m=document.getElementById('menu7'), r=s=>m.querySelector(s).getBoundingClientRect();
      return { prueba: Math.round(r('.m7-prueba').bottom), alto: innerHeight, scroll: m.scrollHeight, aire: Math.round(r('.m49-evento').top - r('.t38-juego').bottom), arriba: Math.round(r('.m15-emblema').top - r('.m7-head').bottom) }; }""")
    res['portada_llena'] = {'ok': ll['scroll'] <= ll['alto'] + 1 and ll['prueba'] >= ll['alto'] - 30 and ll['aire'] >= 20 and ll['arriba'] >= 10, **ll}; muestra('portada_llena')
    # premios: más casillas de un vistazo en el móvil
    pv = {}
    for t in ['avatar', 'funda', 'ficha', 'moneda']:
        P.set_viewport_size({'width': 360, 'height': 703})
        P.evaluate(f"()=>{{ M7.pila=['inicio']; M7.tabP='{t}'; M7.ir('premios'); }}"); P.wait_for_timeout(500)
        pv[t] = P.evaluate("()=>{ const H=innerHeight; return [...document.querySelectorAll('#menu7 .m9-item')].filter(x=>x.getBoundingClientRect().bottom<=H).length; }")
    P.screenshot(path='/tmp/v49/t_premios.png')
    res['premios_de_un_vistazo'] = {'ok': pv['avatar'] >= 12 and pv['funda'] >= 6 and pv['ficha'] >= 6 and pv['moneda'] >= 5, **pv}; muestra('premios_de_un_vistazo')
    # el tutorial en el móvil: ningún dibujo se sale del recuadro, la cabecera y la cinta en una línea, los avisos de la
    # prueba de confianza a lo ancho (comparten clase con el botón de cerrar) y volutas solo junto a una carta sola
    tut = P.evaluate("""()=>{ T16.abrir(); const malos=[], vol=[], alto=new Set(); let meld=null;
      for (let c=0;c<TUTO16.length;c++) { T16.ir(c); for (let k=0;k<TUTO16[c].pasos.length;k++) { if (k) T16.sig();
        const el=document.getElementById('tuto16'), C=el.querySelector('.t16-caja').getBoundingClientRect();
        const fuera=[...el.querySelectorAll('.t16-cuerpo *')].some(x=>{ const r=x.getBoundingClientRect(); return r.width>2 && (r.left<C.left+5 || r.right>C.right-5); });
        if (fuera) malos.push((c+1)+'.'+(k+1));
        const f=el.querySelector('.t16-fig.m49-volutas'); if (f) vol.push(f.querySelectorAll('.t16-c').length);
        alto.add(Math.round(el.querySelector('.t16-top > b').getBoundingClientRect().height)); alto.add('c'+Math.round(el.querySelector('.t16-kick').getBoundingClientRect().height));
        const m=el.querySelector('.t16-meld .t16-x'); if (m) meld=Math.round(m.getBoundingClientRect().width); } }
      T16.cerrar(); return { malos, vol: [...new Set(vol)], alto: [...alto], meld }; }""")
    dib = P.evaluate("""()=>{ T16.abrir(); const r={};
      T16.ir(TUTO16.findIndex(x=>x.id==='final')); T16.sig(); T16.sig(); let el=document.getElementById('tuto16');
      r.abanico=[...el.querySelectorAll('.t49-abanico .t16-c')].map(f=>f.dataset.c); r.emojis=/👤🏠✨/.test(el.innerHTML);
      const fila=el.querySelector('.t49-abanico').closest('.t16-pts > div').getBoundingClientRect(), ab=[...el.querySelectorAll('.t49-abanico img')].map(i=>i.getBoundingClientRect());
      r.abDentro=ab.length===3 && ab.every(q=>q.left>=fila.left-1 && q.right<=fila.right+1);
      T16.ir(TUTO16.findIndex(x=>x.id==='corrupta')); T16.sig(); el=document.getElementById('tuto16');
      const c=el.querySelector('.t49-lc .t16-c').getBoundingClientRect(), m=el.querySelector('.t49-mazo').getBoundingClientRect(), a=el.querySelector('.t49-la').getBoundingClientRect();
      r.mazo=!!el.querySelector('.t49-mazo img[src^="data:image"]'); r.texto=(el.querySelector('.t49-lm b')||{}).textContent; r.recuadro=!!el.querySelector('.t16-res');
      r.debajo=m.top > c.top + c.height*0.6 && m.right <= a.left + 4 && a.top >= c.bottom - 4; T16.cerrar(); return r; }""")
    res['dibujos_nuevos'] = {'ok': dib['abanico'] == ['personaje', 'elemento', 'lugar'] and not dib['emojis'] and dib['abDentro'] and dib['mazo'] and dib['texto'] == 'Vuelve al mazo' and not dib['recuadro'] and dib['debajo'], **dib}; muestra('dibujos_nuevos')
    res['tutorial_movil'] = {'ok': not tut['malos'] and tut['vol'] == [1] and tut['meld'] and tut['meld'] > 120 and all((isinstance(x, int) and x <= 30) or (isinstance(x, str) and int(x[1:]) <= 30) for x in tut['alto']), **tut}; muestra('tutorial_movil')
    # retos: más juntos, barra de rayitas (una por cada cosa, o 10 tramos), primero lo que se puede recoger y lo recogido al final y en gris
    re_ = P.evaluate("""()=>{ POOL.slice(0,60).forEach(t=>COL.cartas[t.id]=1); RETOS.slice(0,3).forEach(r=>COL.retos[r.id]=_hoy()); M7.pila=['inicio']; M7.ir('retos');
      const H=innerHeight, f=[...document.querySelectorAll('#menu7 .m7-reto')], est=x=>['listo','curso','prox','cobrado'].find(c=>x.classList.contains(c));
      const seg=x=>{ const m=(x.querySelector('small')||{}).textContent||''; const r=m.match(/(\\d+)\\s*\\/\\s*(\\d+)/); return r ? [+r[2], x.querySelectorAll('.m49-seg > i').length, x.querySelectorAll('.m49-seg > i.ok').length, +r[1]] : null; };
      const orden=f.map(est), rk=['listo','curso','prox','cobrado'];
      const gris=f.filter(x=>est(x)==='cobrado').every(x=>getComputedStyle(x.querySelector('b')).color==='rgb(141, 133, 121)');
      return { n: f.length, vistos: f.filter(x=>x.getBoundingClientRect().bottom<=H).length, ordenado: orden.every((e,i)=>!i || rk.indexOf(orden[i-1])<=rk.indexOf(e)),
        segs: f.map(seg).filter(Boolean).slice(0,30), gris }; }""")
    bien = all((s[1] == s[0] if s[0] <= 25 else s[1] == 10) and s[2] == (min(s[3], s[0]) if s[0] <= 25 else int(10 * min(s[3], s[0]) / s[0] + 1e-9)) for s in re_['segs'])
    P.screenshot(path='/tmp/v49/t_retos.png')
    res['retos'] = {'ok': re_['ordenado'] and re_['gris'] and bien and re_['vistos'] >= 9, **{k: re_[k] for k in ('n', 'vistos', 'ordenado', 'gris')}, 'segs': re_['segs'][:8], 'rayitas_bien': bien}; muestra('retos')

    # ── 6) Los carteles de la partida (fuera del menú) siguen como estaban ──
    P.set_viewport_size({'width': 412, 'height': 860})
    P.evaluate("()=>{ M7.cerrar(); partidaIA({ rivales:['Lele'], yo:'Celes', mazo:70 }); }")
    P.wait_for_function("()=>G && G.players && G.players.length===2", timeout=60000)
    P.wait_for_timeout(1500)
    fu = P.evaluate("()=>{ openPoster('<div class=\"pk\">Prueba</div><h2>Hola</h2><button class=\"btn primary\">Vale</button>'); const m=document.getElementById('modal'); const r={ m7on: document.body.classList.contains('m7-on'), marco: getComputedStyle(m).borderImageSource, letra: getComputedStyle(m.querySelector('h2')).fontFamily }; closePoster(); return r; }")
    res['carteles_partida'] = {'ok': not fu['m7on'] and fu['marco'] == 'none' and 'CdC Libro' not in fu['letra'], **fu}; muestra('carteles_partida')
    res['errores_movil'] = {'ok': not [l for l in logs if 'PAGEERROR' in l or 'v66' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l or 'v66' in l][:4]}; muestra('errores_movil')
    b.close()

    # ── 7) En el PC: JUGAR a la izquierda y TU CLUB a la derecha, todo en una pantalla ──
    b, P, logs = open_page(p, V + '?tweenspeed=1&seed=5', 1280, 720, False)
    P.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
    P.evaluate(ARRANQUE); P.wait_for_timeout(1500)
    P.screenshot(path='/tmp/v49/t_inicio_pc.png')
    pc = P.evaluate("""()=>{ const m=document.getElementById('menu7'), r=s=>{ const q=m.querySelector(s).getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]; };
      return { ev: r('.m49-evento'), tu: r('.m49-tuto'), un: r('.m49-un'), mu: r('.m49-mu'), so: r('.m49-so'), co: r('.m49-co'), re: r('.m49-re'), pr: r('.m49-pr'), alto: innerHeight, ancho: innerWidth }; }""")
    des = P.evaluate(DESBORDA)
    mitad = (pc['un'][0] + pc['pr'][2]) / 2
    res['portada_pc'] = {'ok': abs(pc['ev'][1] - pc['tu'][1]) < 3 and pc['ev'][2] <= pc['tu'][0] and pc['mu'][2] <= mitad <= pc['so'][0] and pc['un'][3] >= pc['re'][3] - 2 and pc['so'][1] == pc['co'][1]
                         and pc['re'][1] > pc['so'][3] and pc['pr'][3] <= pc['alto'] and des['ancho'] and not des['fuera'], **pc}; muestra('portada_pc')
    res['errores_pc'] = {'ok': not [l for l in logs if 'PAGEERROR' in l or 'v66' in l], 'e': [l[:200] for l in logs if 'PAGEERROR' in l or 'v66' in l][:4]}; muestra('errores_pc')
    b.close()

for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:700])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
