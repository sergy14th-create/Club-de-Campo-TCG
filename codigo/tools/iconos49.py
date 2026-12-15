"""v49 · Iconos del menú (sprite SVG con <symbol>): codigo/assets49/iconos49.svg.
Un mismo estilo para todos: oro con filete de tinta parda, y algún toque de pergamino, madera o rojo. Los laureles se
generan aquí (hojas a lo largo de un arco). Uso: python3 tools/iconos49.py"""
import math, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
T = '#4a2c0f'          # tinta
SW = 'stroke="%s" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"' % T

DEFS = '''<linearGradient id="g49o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a4"/><stop offset=".45" stop-color="#e2b252"/><stop offset="1" stop-color="#a5711e"/></linearGradient>
<linearGradient id="g49h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#d9a647"/><stop offset="1" stop-color="#94621b"/></linearGradient>
<linearGradient id="g49c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e9d6ad"/></linearGradient>
<linearGradient id="g49m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6337"/><stop offset="1" stop-color="#5b3219"/></linearGradient>
<linearGradient id="g49r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8452f"/><stop offset="1" stop-color="#7c1c14"/></linearGradient>
<linearGradient id="g49a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d68a8"/><stop offset="1" stop-color="#14294d"/></linearGradient>
<linearGradient id="g49v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b5ad0"/><stop offset="1" stop-color="#4a1d78"/></linearGradient>
<linearGradient id="g49l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f601c"/><stop offset=".5" stop-color="#e9c368"/><stop offset="1" stop-color="#a8761f"/></linearGradient>'''

I = {}
# libro abierto: tapas de cuero y dos páginas con renglones
I['libro'] = f'''<path d="M2.5 14.5V38C10 36 17.5 37 24 41C30.5 37 38 36 45.5 38V14.5Z" fill="url(#g49m)" {SW}/>
<path d="M24 15C18 11 11 10.5 5 12V34.5C11 33 18 33.5 24 37.5Z" fill="url(#g49c)" {SW}/>
<path d="M24 15C30 11 37 10.5 43 12V34.5C37 33 30 33.5 24 37.5Z" fill="url(#g49c)" {SW}/>
<path d="M8.5 16.6C12.5 15.6 16.5 16 20.5 17.8M8.5 21C12.5 20 16.5 20.4 20.5 22.2M8.5 25.4C12.5 24.4 16.5 24.8 20.5 26.6M8.5 29.8C12.5 28.8 16.5 29.2 20.5 31M27.5 17.8C31.5 16 35.5 15.6 39.5 16.6M27.5 22.2C31.5 20.4 35.5 20 39.5 21M27.5 26.6C31.5 24.8 35.5 24.4 39.5 25.4M27.5 31C31.5 29.2 35.5 28.8 39.5 29.8" fill="none" stroke="#b49b70" stroke-width="1.1" stroke-linecap="round"/>
<path d="M24 15V37.5" stroke="{T}" stroke-width="1.4"/>'''
# copo de nieve
_brazo = 'M24 24V4.5M24 10.5L19.5 6.5M24 10.5L28.5 6.5M24 16.5L19.8 12.8M24 16.5L28.2 12.8'
_copo = ''.join(f'<path d="{_brazo}" transform="rotate({a} 24 24)"/>' for a in range(0, 360, 60))
I['copo'] = f'''<g fill="none" stroke="#3b1a63" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{_copo}</g>
<g fill="none" stroke="#f4f0ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{_copo}</g>
<circle cx="24" cy="24" r="3.6" fill="#f4f0ff" stroke="#3b1a63" stroke-width="1.6"/>'''
# copa de campeón
I['trofeo'] = f'''<path d="M14.5 11H9.5C7.6 11 7 12.8 7.4 14.6C8.3 18.8 11 21.6 15.4 22.6M33.5 11H38.5C40.4 11 41 12.8 40.6 14.6C39.7 18.8 37 21.6 32.6 22.6" fill="none" stroke="{T}" stroke-width="5" stroke-linecap="round"/>
<path d="M14.5 11H9.5C7.6 11 7 12.8 7.4 14.6C8.3 18.8 11 21.6 15.4 22.6M33.5 11H38.5C40.4 11 41 12.8 40.6 14.6C39.7 18.8 37 21.6 32.6 22.6" fill="none" stroke="url(#g49o)" stroke-width="2.4" stroke-linecap="round"/>
<path d="M13.5 6.5H34.5V17.5C34.5 25.5 30 30 24 30C18 30 13.5 25.5 13.5 17.5Z" fill="url(#g49h)" {SW}/>
<path d="M21.2 30H26.8L28 35H20Z" fill="url(#g49o)" {SW}/>
<path d="M15.5 35H32.5V39.5H15.5Z" fill="url(#g49o)" {SW}/>
<path d="M12 39.5H36V43.5H12Z" fill="url(#g49m)" {SW}/>
<path d="M24 11.5L25.6 15.4L29.7 15.7L26.6 18.4L27.6 22.4L24 20.2L20.4 22.4L21.4 18.4L18.3 15.7L22.4 15.4Z" fill="#fff4cc" stroke="#9a6a1f" stroke-width="1" stroke-linejoin="round"/>'''
# cofre del tesoro
I['cofre'] = f'''<path d="M5.5 22V16.5C5.5 10.5 10.5 7 16.5 7H31.5C37.5 7 42.5 10.5 42.5 16.5V22Z" fill="url(#g49m)" {SW}/>
<path d="M5.5 22H42.5V41.5H5.5Z" fill="url(#g49m)" {SW}/>
<path d="M11 7.8V41.5M37 7.8V41.5" stroke="{T}" stroke-width="5.6"/><path d="M11 7.8V41.5M37 7.8V41.5" stroke="url(#g49o)" stroke-width="3.2"/>
<path d="M5.5 22H42.5" stroke="{T}" stroke-width="5"/><path d="M5.5 22H42.5" stroke="url(#g49l)" stroke-width="2.6"/>
<path d="M20 19.5H28V28.5L24 31.5L20 28.5Z" fill="url(#g49h)" {SW}/>
<path d="M24 22.6A1.6 1.6 0 1 1 23.99 22.6ZM23.1 24H24.9L25.3 27.2H22.7Z" fill="{T}"/>
<path d="M8.5 15.5C9.5 12 12.5 10 16.5 10" fill="none" stroke="#c48a55" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>'''
# rayo
I['rayo'] = f'''<path d="M28 3L10.5 27.5H22L17.5 45L38 18.5H26.5Z" fill="url(#g49h)" {SW}/><path d="M26.5 8.5L15.8 24" stroke="#fff4cc" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>'''
# casa (sala privada)
I['casa'] = f'''<path d="M33 8.5H37.5V20L33 16Z" fill="url(#g49m)" {SW}/>
<path d="M9 21.5V42H39V21.5L24 9Z" fill="url(#g49c)" {SW}/>
<path d="M4.5 24L24 6.5L43.5 24L40.5 26.8L24 12.3L7.5 26.8Z" fill="url(#g49r)" {SW}/>
<path d="M19.5 42V32C19.5 28.5 28.5 28.5 28.5 32V42Z" fill="url(#g49m)" {SW}/>
<path d="M12.5 27.5H17V32H12.5ZM31 27.5H35.5V32H31Z" fill="url(#g49a)" stroke="{T}" stroke-width="1.4"/>'''
# llave
I['llave'] = f'''<g transform="rotate(-38 24 24)"><path d="M5 24A8.5 8.5 0 1 1 22 24A8.5 8.5 0 1 1 5 24ZM9.8 24A3.7 3.7 0 1 0 17.2 24A3.7 3.7 0 1 0 9.8 24Z" fill="url(#g49h)" fill-rule="evenodd" {SW}/>
<path d="M21.5 21.7H44.5V26.3H41V31.5H37.5V26.3H35.2V30.2H31.7V26.3H21.5Z" fill="url(#g49o)" {SW}/></g>'''
# wifi
def _arco(r):
    x1, x2, y = 24 - .707 * r, 24 + .707 * r, 39 - .707 * r
    return f'M{x1:.1f} {y:.1f}A{r} {r} 0 0 1 {x2:.1f} {y:.1f}'
_wifi = ''.join(_arco(r) for r in (8, 15.5, 23))
I['wifi'] = f'''<path d="{_wifi}" fill="none" stroke="{T}" stroke-width="6.2" stroke-linecap="round"/><path d="{_wifi}" fill="none" stroke="url(#g49o)" stroke-width="3.4" stroke-linecap="round"/>
<circle cx="24" cy="39" r="3.6" fill="url(#g49o)" {SW}/>'''
# un móvil
_movil = f'''<rect x="14" y="4" width="20" height="40" rx="4.2" fill="url(#g49h)" {SW}/><rect x="16.6" y="9" width="14.8" height="28.5" rx="1.6" fill="url(#g49a)" stroke="{T}" stroke-width="1.2"/>
<path d="M21 6.6H27" stroke="{T}" stroke-width="1.4" stroke-linecap="round"/><circle cx="24" cy="40.8" r="1.5" fill="{T}"/><path d="M18.6 12.5L22.5 10.8" stroke="#a9c4f0" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>'''
I['movil'] = _movil
I['moviles'] = f'''<g transform="translate(-9 3) rotate(-14 24 24) scale(.86) translate(4 4)">{_movil}</g><g transform="translate(9 3) rotate(14 24 24) scale(.86) translate(4 4)">{_movil}</g><g transform="translate(0 -1)">{_movil}</g>'''
# mapa con alfiler
I['mapa'] = f'''<path d="M4 13L16.5 9L31.5 13L44 9V36L31.5 40L16.5 36L4 40Z" fill="url(#g49c)" {SW}/>
<path d="M16.5 9V36L31.5 40V13Z" fill="#e3cfa2" stroke="{T}" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M8 33C12 30 14 31.5 18 28.5S25 27 29 24" fill="none" stroke="#9b2e22" stroke-width="1.5" stroke-dasharray="2.4 2.2" stroke-linecap="round"/>
<path d="M33 30C28.6 24.2 27.2 21.6 27.2 19A5.8 5.8 0 0 1 38.8 19C38.8 21.6 37.4 24.2 33 30Z" fill="url(#g49r)" {SW}/><circle cx="33" cy="19" r="2.1" fill="#fff1d6"/>'''
# cartas en abanico (mazo)
def _carta(a, g):
    return f'''<g transform="rotate({a} 24 42)"><rect x="14" y="8" width="20" height="29" rx="2.6" fill="url(#{g})" stroke="{T}" stroke-width="1.6"/><rect x="16.4" y="10.4" width="15.2" height="24.2" rx="1.4" fill="none" stroke="#f0d48a" stroke-width="1"/><path d="M24 17L27.5 22.5L24 28L20.5 22.5Z" fill="none" stroke="#f0d48a" stroke-width="1.1"/></g>'''
I['cartas'] = _carta(-16, 'g49r') + _carta(0, 'g49a') + _carta(16, 'g49a')
# luna
I['luna'] = f'''<path d="M30 6.5A18 18 0 1 0 41.5 34A14.5 14.5 0 1 1 30 6.5Z" fill="url(#g49h)" {SW}/>'''
# lugar (alfiler)
I['pin'] = f'''<path d="M24 45C15.5 33.5 10.5 27.5 10.5 19.5A13.5 13.5 0 0 1 37.5 19.5C37.5 27.5 32.5 33.5 24 45Z" fill="url(#g49v)" {SW}/><circle cx="24" cy="19.5" r="5" fill="#f6eefe" stroke="{T}" stroke-width="1.2"/>'''
# candado
I['candado'] = f'''<path d="M15.5 22V15.5A8.5 8.5 0 0 1 32.5 15.5V22" fill="none" stroke="{T}" stroke-width="6.4" stroke-linecap="round"/><path d="M15.5 22V15.5A8.5 8.5 0 0 1 32.5 15.5V22" fill="none" stroke="url(#g49l)" stroke-width="3.4" stroke-linecap="round"/>
<rect x="10.5" y="20.5" width="27" height="22" rx="3.2" fill="url(#g49h)" {SW}/><path d="M24 27.3A2.6 2.6 0 1 1 23.99 27.3ZM22.6 30.5H25.4L26.1 36.5H21.9Z" fill="{T}"/>'''
# hecho
I['check'] = '''<path d="M8.5 25.5L19 36L40 12.5" fill="none" stroke="#1f4d1c" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 25.5L19 36L40 12.5" fill="none" stroke="#4f9a3c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'''
# personajes (dos bustos)
_busto = lambda dx, g: f'''<g transform="translate({dx} 0)"><circle cx="24" cy="15.5" r="7.2" fill="url(#{g})" {SW}/><path d="M10.5 40C10.5 30.5 16.5 25.5 24 25.5S37.5 30.5 37.5 40Z" fill="url(#{g})" {SW}/></g>'''
I['personas'] = f'''<g transform="translate(0 -2) scale(.9) translate(2.6 2.6)">{_busto(9, 'g49m')}</g>{_busto(-6, 'g49h')}'''
# salir (puerta y flecha) y papelera: trazo claro, van sobre botones oscuros
I['salir'] = '''<path d="M21 7.5H9.5V40.5H21" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.5 24H41M33.5 16.5L41 24L33.5 31.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'''
I['papelera'] = '''<path d="M8.5 13H39.5M19 13V8.5H29V13M12 13L14.6 41H33.4L36 13M20 19.5V34.5M28 19.5V34.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'''
I['lista'] = '''<path d="M17 13H41M17 24H41M17 35H41" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="8.5" cy="13" r="2.6" fill="currentColor"/><circle cx="8.5" cy="24" r="2.6" fill="currentColor"/><circle cx="8.5" cy="35" r="2.6" fill="currentColor"/>'''
I['equis'] = '''<path d="M11 11L37 37M37 11L11 37" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'''
I['llavecita'] = f'''<g transform="rotate(-38 24 24)"><path d="M5 24A8.5 8.5 0 1 1 22 24A8.5 8.5 0 1 1 5 24ZM9.8 24A3.7 3.7 0 1 0 17.2 24A3.7 3.7 0 1 0 9.8 24Z" fill="url(#g49h)" fill-rule="evenodd" {SW}/><path d="M21.5 21.7H44.5V26.3H41V31.5H37.5V26.3H35.2V30.2H31.7V26.3H21.5Z" fill="url(#g49o)" {SW}/></g>'''

# laurel: dos ramas que suben por los lados de un círculo, abiertas arriba (para medallones)
def rama(lado):
    cx, cy, r, n = 60, 62, 45, 11
    a0, a1 = (102, 252) if lado < 0 else (78, -72)
    hojas = []
    for k in range(n):
        t = k / (n - 1)
        a = a0 + (a1 - a0) * t
        x, y = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
        tang = a + 90 if lado < 0 else a - 90
        L = 18 - 7 * t
        for s in ((-1, 1) if k < n - 1 else (0,)):
            hojas.append(f'<path transform="translate({x:.1f} {y:.1f}) rotate({tang + s * 42:.1f})" d="M0 0C{L*.25:.1f} -{L*.4:.1f} {L*.68:.1f} -{L*.42:.1f} {L:.1f} 0C{L*.68:.1f} {L*.42:.1f} {L*.25:.1f} {L*.4:.1f} 0 0Z"/>')
    p0 = (cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0)))
    p1 = (cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1)))
    tallo = f'<path d="M{p0[0]:.1f} {p0[1]:.1f}A{r} {r} 0 0 {1 if lado < 0 else 0} {p1[0]:.1f} {p1[1]:.1f}" fill="none" stroke="#8a5d1a" stroke-width="1.8"/>'
    return tallo + ''.join(hojas)
I['laurel'] = ('<g fill="url(#g49h)" stroke="#6b4512" stroke-width=".7" stroke-linejoin="round">' + rama(-1) + rama(1) + '</g>', '0 0 120 120')

# voluta para los lados de una figura (tutorial): tallo en S con dos espirales y hojitas
I['voluta'] = ('''<g fill="none" stroke="#b98a3a" stroke-width="2" stroke-linecap="round">
<path d="M20 6C33 22 7 36 20 60C33 84 7 98 20 114"/>
<path d="M20 6C14 6 11 11 14 14.5C16.5 17.4 21 15.5 19.5 12.5"/><path d="M20 114C14 114 11 109 14 105.5C16.5 102.6 21 104.5 19.5 107.5"/>
<path d="M24.5 33C30.5 31 33.5 25.5 31 21.5M15.5 87C9.5 89 6.5 94.5 9 98.5" stroke-width="1.5"/>
<path d="M20 60C26 56.5 30.5 57.5 31 61C31.4 64 27.8 65 26.6 62.6M20 60C14 63.5 9.5 62.5 9 59C8.6 56 12.2 55 13.4 57.4" stroke-width="1.5"/>
</g><path d="M20 53.5L23.5 60L20 66.5L16.5 60Z" fill="url(#g49h)" stroke="#7a521b" stroke-width=".8"/>''', '0 0 40 120')

out = ['<svg xmlns="http://www.w3.org/2000/svg" id="sprite49" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">', '<defs>', DEFS]
for k, v in I.items():
    body, vb = (v if isinstance(v, tuple) else (v, '0 0 48 48'))
    out.append(f'<symbol id="i49-{k}" viewBox="{vb}">{body}</symbol>')
out += ['</defs>', '</svg>']
(HERE / 'assets49' / 'iconos49.svg').write_text('\n'.join(out) + '\n', encoding='utf-8')
print('iconos:', len(I), 'bytes:', len('\n'.join(out)))
