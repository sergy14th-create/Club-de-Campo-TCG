"""Convierte el juego construido (club_de_campo_vN.html) en la página de la web: ../index.html.
Añade lo necesario para el móvil: manifest (instalar en la pantalla de inicio), icono del iPhone,
modo sin conexión (sw.js) y que no salga en los buscadores. El juego en sí no cambia.
También saca las imágenes de las cartas (CARD_IMAGES, unos 24 MB) a ../cartas.js, que se carga justo antes
del juego: así ningún archivo pasa de 25 MB y se pueden subir arrastrándolos en github.com.
El modelo 3D del Zurdo (v53) tampoco va dentro: la página lo pide a ../modelos/zurdo.glb cuando hace falta.
Uso:  python3 web.py club_de_campo_v70.html"""
import sys, re, pathlib
HERE = pathlib.Path(__file__).parent
src = HERE / (sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v70.html')
s = src.read_text(encoding='utf-8')
s, n = re.subn(r'<link rel="apple-touch-icon" href="data:[^"]*">', '', s, count=1)
extra = ('<meta name="robots" content="noindex,nofollow">'
         '<meta name="apple-mobile-web-app-title" content="Club de Campo">'
         '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
         '<link rel="manifest" href="manifest.webmanifest">'
         '<link rel="apple-touch-icon" href="iconos/icono-180.png">')
k = s.index('</title>') + len('</title>'); s = s[:k] + extra + s[k:]
reg = "<script>if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>"
k = s.rindex('</body>'); s = s[:k] + reg + s[k:]
# las imágenes de las cartas, a su propio archivo
a = s.index('\nconst CARD_IMAGES = {') + 1; i = s.index('{', a); prof = 0; q = None; j = i
while True:
    c = s[j]
    if q:
        if c == '\\': j += 2; continue
        if c == q: q = None
    elif c in '"\'`': q = c
    elif c == '{': prof += 1
    elif c == '}':
        prof -= 1
        if prof == 0: break
    j += 1
fin = s.index(';', j) + 1
(HERE.parent / 'cartas.js').write_text(s[a:fin] + '\n', encoding='utf-8')
s = s[:a] + '/* CARD_IMAGES: en cartas.js */' + s[fin:]
k = s.rindex('<script>', 0, a); s = s[:k] + '<script src="cartas.js"></script>' + s[k:]
# v53: el modelo del Zurdo no va dentro de la página: se carga de modelos/zurdo.glb la primera vez que hace falta
a = s.index('const ZURDO53_B64 = "'); fin = s.index('";', a) + 2
s = s[:a] + '/* el GLB del Zurdo: en modelos/zurdo.glb */' + s[fin:]
assert (HERE.parent / 'modelos' / 'zurdo.glb').exists()
# v54: lo mismo con el de Alex (modelos/alex.glb)
a = s.index('const ALEX54_B64 = "'); fin = s.index('";', a) + 2
s = s[:a] + '/* el GLB de Alex: en modelos/alex.glb */' + s[fin:]
assert (HERE.parent / 'modelos' / 'alex.glb').exists()
# v55: y con el de Guille (modelos/guille.glb)
a = s.index('const GUILLE55_B64 = "'); fin = s.index('";', a) + 2
s = s[:a] + '/* el GLB de Guille: en modelos/guille.glb */' + s[fin:]
assert (HERE.parent / 'modelos' / 'guille.glb').exists()
# v57: y con el de Vir (modelos/vir.glb)
a = s.index('const VIR57_B64 = "'); fin = s.index('";', a) + 2
s = s[:a] + '/* el GLB de Vir: en modelos/vir.glb */' + s[fin:]
assert (HERE.parent / 'modelos' / 'vir.glb').exists()
# v59: y con el de Beto y su piano (modelos/beto.glb y modelos/beto_piano.mp3)
for _c, _f in (('BETO59_B64', 'beto.glb'), ('BETO59_MP3_B64', 'beto_piano.mp3'), ('ROMAN60_B64', 'roman.glb'), ('ELI61_B64', 'eli.glb'), ('LAURA62_B64', 'laura.glb'), ('JOSEANGEL63_B64', 'jose_angel.glb'), ('CELES64_B64', 'celes.glb'), ('SERGY65_B64', 'sergy.glb'), ('KIKE66_B64', 'kike.glb'), ('ELVIRA67_B64', 'elvira.glb'), ('NAIARA68_B64', 'naiara.glb'), ('MARIO69_B64', 'mario.glb'), ('NACHO70_B64', 'nacho.glb')):   # v60: y el de Román; v61: y el de Eli; v62: y el de Laura
    a = s.index('const ' + _c + ' = "'); fin = s.index('";', a) + 2
    s = s[:a] + '/* ' + _f + ': en modelos/ */' + s[fin:]
    assert (HERE.parent / 'modelos' / _f).exists()
out = HERE.parent / 'index.html'; out.write_text(s, encoding='utf-8')
print('cartas.js', round((fin - a) / 1e6, 2), 'MB')
print('OK', out, round(len(s) / 1e6, 2), 'MB', '(icono de datos sustituido)' if n else '')
