"""Genera assets38/emblema.svg: el escudo del Club, más realista (v38).
- Oro con relieve (biselado y sombra), campo azul con el rayado heráldico del azur y sombra interior.
- Laurel verde y tupido: tres hojas por nudo (fuera, dentro y de frente), con nervio, dos tonos y bayas.
- Estrella tallada en facetas; cartas con trama, marco y adorno.
- Pergamino (cinta roja con pliegues y colas en cola de golondrina) con «CLVB DE CAMPO» letra a letra sobre el arco,
  medido con la fuente de verdad (Cinzel) para que quede centrado.
Conserva las clases y centros de las animaciones (ld-cartas, ld-laurel, ld-ferlaner 120,138, ld-estrella 120,34,
ld-brillo) y los ids son de dos letras empezando por «l» (el menú los renombra para no repetirlos).
Uso: python3 tools/emblema38.py  (lee la foto Ferlaner del escudo de la v15 y escribe assets38/emblema.svg)"""
import math, re
from pathlib import Path
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent.parent
viejo = (HERE / 'assets15' / 'emblema.svg').read_text(encoding='utf-8')
FOTO = re.search(r'href="(data:image/webp;base64,[A-Za-z0-9+/=]+)"', viejo).group(1)
F = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.') if abs(v - round(v)) > 1e-6 else str(int(round(v)))

out = []
A = out.append
A('<svg class="ld-svg" viewBox="-8 0 256 284" xmlns="http://www.w3.org/2000/svg" aria-label="Club de Campo">')
A('<defs>')
A('<linearGradient id="lo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c0"/><stop offset=".5" stop-color="#e0b050"/><stop offset="1" stop-color="#8a5a14"/></linearGradient>')
# oro de metal (varias bandas de luz)
A('<linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".16" stop-color="#f2cb63"/><stop offset=".38" stop-color="#a8741c"/>'
  '<stop offset=".55" stop-color="#f8e09a"/><stop offset=".74" stop-color="#c08a2c"/><stop offset="1" stop-color="#5e3a0c"/></linearGradient>')
A('<linearGradient id="ln" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".5" stop-color="#fff0c0" stop-opacity=".15"/><stop offset="1" stop-color="#2a1804" stop-opacity=".8"/></linearGradient>')
A('<radialGradient id="lc" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#3a6cc0"/><stop offset=".55" stop-color="#1b3c7c"/><stop offset="1" stop-color="#07122c"/></radialGradient>')
A('<linearGradient id="lb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>')
# hojas de laurel: clara (cara a la luz) y oscura (a la sombra), de la base a la punta
A('<linearGradient id="lg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#244a16"/><stop offset=".45" stop-color="#4f8a2a"/><stop offset=".8" stop-color="#7fb24a"/><stop offset="1" stop-color="#9cc866"/></linearGradient>')
A('<linearGradient id="lh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#11280b"/><stop offset=".55" stop-color="#2f5a1a"/><stop offset="1" stop-color="#4f7e2e"/></linearGradient>')
A('<radialGradient id="lw" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#7a78b0"/><stop offset=".5" stop-color="#2c2850"/><stop offset="1" stop-color="#100c20"/></radialGradient>')
# cinta: roja con luz arriba; las colas, más oscuras
A('<linearGradient id="lr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#de5142"/><stop offset=".5" stop-color="#ad2a20"/><stop offset="1" stop-color="#6c1410"/></linearGradient>')
A('<linearGradient id="ls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93231a"/><stop offset="1" stop-color="#4a0d08"/></linearGradient>')
A('<linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#e0ac48"/></linearGradient>')
# cartas
A('<linearGradient id="lj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b7cc6"/><stop offset="1" stop-color="#12335f"/></linearGradient>')
A('<linearGradient id="lm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4473b"/><stop offset="1" stop-color="#6e1610"/></linearGradient>')
A('<pattern id="li" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 3H6" stroke="#fff" stroke-opacity=".1" stroke-width="1.2"/></pattern>')
# el rayado del azur (horizontal, como en heráldica)
A('<pattern id="lu" width="4" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 1.6H4" stroke="#bcd4ff" stroke-opacity=".09" stroke-width=".8"/></pattern>')
A('<filter id="lp" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>')
A('<clipPath id="lf"><circle cx="120" cy="138" r="47"/></clipPath><clipPath id="le"><path d="M62 58H178V132Q176 198 120 234Q64 198 62 132Z"/></clipPath>')
A('<clipPath id="lk"><path d="M72 67H168V130Q166 188 120 220Q74 188 72 130Z"/></clipPath>')
A('</defs>')

# ── las cartas de detrás ──
def carta(rot, grad):
    return (f'<g transform="rotate({rot} 120 196)"><rect x="82" y="44" width="76" height="110" rx="8" fill="url(#{grad})" stroke="#f0d48a" stroke-width="3"/>'
            '<rect x="82" y="44" width="76" height="110" rx="8" fill="url(#li)"/>'
            '<rect x="89.5" y="51.5" width="61" height="95" rx="5" fill="none" stroke="#f0d48a" stroke-opacity=".6" stroke-width="1.4"/>'
            '<path d="M120 84L131 99L120 114L109 99Z" fill="none" stroke="#f0d48a" stroke-opacity=".75" stroke-width="1.8"/>'
            '<circle cx="120" cy="99" r="3" fill="#f0d48a" fill-opacity=".8"/>'
            '<rect x="82" y="44" width="76" height="110" rx="8" fill="none" stroke="#3a2406" stroke-opacity=".5" stroke-width=".8"/></g>')
A('<g class="ld-cartas">' + carta(-27, 'lj') + carta(27, 'lm') + '</g>')

# ── el laurel ──
CX, CY, R = 120, 150, 103
def hoja(px, py, ang, L, grad):
    W = L * 0.38
    d = f'M0 0C{F(L*.25)} {F(-W)} {F(L*.7)} {F(-W*.9)} {F(L)} 0C{F(L*.7)} {F(W*.9)} {F(L*.25)} {F(W)} 0 0Z'
    return (f'<g transform="translate({F(px)} {F(py)}) rotate({F(ang)})"><path d="{d}" fill="url(#{grad})" stroke="#163210" stroke-width=".5"/>'
            f'<path d="M{F(L*.06)} 0Q{F(L*.45)} {F(-W*.12)} {F(L*.84)} 0" fill="none" stroke="#c4e696" stroke-opacity=".7" stroke-width=".5"/></g>')
def rama(lado):
    s = []
    t0, t1 = 104, 226
    p = lambda th: (CX + R * math.cos(math.radians(th)), CY + R * math.sin(math.radians(th)))
    x0, y0 = p(t0); x1, y1 = p(t1)
    mx = (lambda x: x) if lado < 0 else (lambda x: 240 - x)
    sweep = 1 if lado < 0 else 0
    s.append(f'<path d="M{F(mx(x0))} {F(y0)}A{R} {R} 0 0 {sweep} {F(mx(x1))} {F(y1)}" fill="none" stroke="#2f4f18" stroke-width="2.8" stroke-linecap="round"/>')
    s.append(f'<path d="M{F(mx(x0))} {F(y0)}A{R} {R} 0 0 {sweep} {F(mx(x1))} {F(y1)}" fill="none" stroke="#7a9a44" stroke-opacity=".6" stroke-width=".8" stroke-linecap="round"/>')
    n = 20
    capa_atras, capa_frente, bayas = [], [], []
    for k in range(n):
        t = k / (n - 1)
        th = t0 + (t1 - t0) * t
        x, y = p(th)
        tx, ty = -math.sin(math.radians(th)), math.cos(math.radians(th))   # hacia donde crece la rama
        nx, ny = math.cos(math.radians(th)), math.sin(math.radians(th))    # hacia fuera
        L = 20 - 9 * t
        def dir_(a):   # gira la tangente hacia fuera (a>0) o hacia dentro (a<0)
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            dx, dy = tx * ca + nx * sa, ty * ca + ny * sa
            if lado > 0: dx = -dx
            return math.degrees(math.atan2(dy, dx))
        X = mx(x)
        capa_atras.append(hoja(X + (nx if lado < 0 else -nx) * -.8, y - ny * .8, dir_(-40), L * .95, 'lh'))   # hacia dentro, a la sombra
        capa_frente.append(hoja(X + (nx if lado < 0 else -nx) * .8, y + ny * .8, dir_(42), L, 'lg'))         # hacia fuera, a la luz
        capa_frente.append(hoja(X, y, dir_(16 if k % 2 else 4), L * .8, 'lg' if k % 2 else 'lh'))               # de frente: más tupido
        if k in (2, 6, 10, 14):
            bx, by = X - (nx if lado < 0 else -nx) * 5.2, y - ny * 5.2
            bayas.append(f'<circle cx="{F(bx)}" cy="{F(by)}" r="2.5" fill="url(#lw)" stroke="#0a0814" stroke-width=".4"/>')
    # la punta de la rama
    X1, Y1 = mx(x1), y1
    tx, ty = -math.sin(math.radians(t1)), math.cos(math.radians(t1))
    if lado > 0: tx = -tx
    capa_frente.append(hoja(X1, Y1, math.degrees(math.atan2(ty, tx)), 13, 'lg'))
    return ''.join(capa_atras) + ''.join(s) + ''.join(capa_frente) + ''.join(bayas)
A('<g class="ld-laurel">' + rama(-1) + rama(1) + '</g>')

# ── el escudo: sombra, oro biselado, campo azul ──
ESC = 'M62 58H178V132Q176 198 120 234Q64 198 62 132Z'
A(f'<path d="{ESC}" transform="translate(1.5 5)" fill="#000" fill-opacity=".55" filter="url(#lp)"/>')
A(f'<path d="{ESC}" fill="url(#la)" stroke="#3e2606" stroke-width="2.4"/>')
A('<path d="M66.5 62.5H173.5V131.6Q171.6 194.4 120 228.8Q68.4 194.4 66.5 131.6Z" fill="none" stroke="url(#ln)" stroke-width="2.4"/>')
CAMPO = 'M72 67H168V130Q166 188 120 220Q74 188 72 130Z'
A(f'<path d="{CAMPO}" fill="url(#lc)"/><path d="{CAMPO}" fill="url(#lu)"/>')
A(f'<g clip-path="url(#lk)"><path d="{CAMPO}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="9"/></g>')
A(f'<path d="{CAMPO}" fill="none" stroke="#3e2606" stroke-width="1.6"/><path d="{CAMPO}" fill="none" stroke="#f6dc8e" stroke-opacity=".35" stroke-width=".7" transform="translate(.6 .8)"/>')

# ── la moneda Ferlaner (gira) ──
A('<g class="ld-ferlaner"><circle cx="120" cy="140.5" r="52" fill="#000" fill-opacity=".45" filter="url(#lp)"/><circle cx="120" cy="138" r="51" fill="#05070f" stroke="#3e2606" stroke-width="2.5"/>'
  f'<image href="{FOTO}" x="73" y="91" width="94" height="94" clip-path="url(#lf)" preserveAspectRatio="xMidYMid slice"/>'
  '<circle cx="120" cy="138" r="48.5" fill="none" stroke="url(#la)" stroke-width="4.8"/>'
  '<circle cx="120" cy="138" r="46.1" fill="none" stroke="#2a1804" stroke-opacity=".7" stroke-width=".8"/>'
  '<path d="M84 117A48.5 48.5 0 0 1 141 94.6" fill="none" stroke="#fffbe6" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/></g>')
A('<g clip-path="url(#le)"><rect class="ld-brillo" x="-60" y="40" width="50" height="220" fill="url(#lb)" transform="rotate(18 120 150)"/></g>')

# ── la estrella tallada ──
cx, cy, Ro, Ri = 120, 34, 20, 8.3
O = [(cx + Ro * math.sin(math.radians(72 * i)), cy - Ro * math.cos(math.radians(72 * i))) for i in range(5)]
I = [(cx + Ri * math.sin(math.radians(72 * i + 36)), cy - Ri * math.cos(math.radians(72 * i + 36))) for i in range(5)]
est = ['<g class="ld-estrella">']
for i in range(5):
    o, a, b = O[i], I[i], I[i - 1]
    est.append(f'<path d="M{cx} {cy}L{F(o[0])} {F(o[1])}L{F(a[0])} {F(a[1])}Z" fill="#fde9a8"/>')
    est.append(f'<path d="M{cx} {cy}L{F(b[0])} {F(b[1])}L{F(o[0])} {F(o[1])}Z" fill="#c38c2c"/>')
pts = ' '.join(f'{F(O[i][0])},{F(O[i][1])} {F(I[i][0])},{F(I[i][1])}' for i in range(5))
est.append(f'<polygon points="{pts}" fill="none" stroke="#4a2e08" stroke-width="1.3" stroke-linejoin="round"/></g>')
A(''.join(est))

# ── el pergamino: colas detrás, pliegues, la cinta y las letras ──
A('<path d="M50 247L16 253L27 264L15 276L54 270Z" fill="url(#ls)" stroke="#3a0a06" stroke-width="1.2" stroke-linejoin="round"/>')
A('<path d="M190 247L224 253L213 264L225 276L186 270Z" fill="url(#ls)" stroke="#3a0a06" stroke-width="1.2" stroke-linejoin="round"/>')
A('<path d="M40 259L54 270L50 247Z" fill="#3e0906"/><path d="M200 259L186 270L190 247Z" fill="#3e0906"/>')
BANDA = 'M36 238Q120 208 204 238L200 259Q120 229 40 259Z'
A(f'<path d="{BANDA}" transform="translate(0 3)" fill="#000" fill-opacity=".45" filter="url(#lp)"/>')
A(f'<path d="{BANDA}" fill="url(#lr)" stroke="#4a0d08" stroke-width="1.6" stroke-linejoin="round"/>')
A('<path d="M39 239.6Q120 211 201 239.6" fill="none" stroke="#ff9a84" stroke-opacity=".55" stroke-width="1.1"/>')
A('<path d="M42 256.4Q120 227.8 198 256.4" fill="none" stroke="#2a0604" stroke-opacity=".5" stroke-width=".8"/>')

# letras sobre el arco central, medidas con Cinzel
font = TTFont(str(HERE / 'assets38' / 'cinzel-700.woff2'))
upm = font['head'].unitsPerEm; cmap = font.getBestCmap(); hmtx = font['hmtx']
TXT, FS, ESP = 'CLVB DE CAMPO', 12.4, 1.7
adv = [hmtx[cmap[ord(c)]][0] * FS / upm + ESP for c in TXT]
P0, P1, P2 = (38, 248.5), (120, 218.5), (202, 248.5)
def q(t):
    x = (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t ** 2 * P2[0]
    y = (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t ** 2 * P2[1]
    dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]); dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1])
    return x, y, math.degrees(math.atan2(dy, dx))
ts = [i / 2000 for i in range(2001)]
pt = [q(t) for t in ts]
acum = [0.0]
for i in range(1, len(pt)): acum.append(acum[-1] + math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]))
total = acum[-1]; ancho = sum(adv) - ESP
def en(s):
    for i in range(1, len(acum)):
        if acum[i] >= s: return pt[i]
    return pt[-1]
s, letras = (total - ancho) / 2, []
for c, a in zip(TXT, adv):
    if c != ' ':
        x, y, ang = en(s + (a - ESP) / 2)
        nx, ny = -math.sin(math.radians(ang)), math.cos(math.radians(ang))   # hacia abajo del arco
        bx, by = x + nx * FS * 0.36, y + ny * FS * 0.36                       # la línea base, para centrar la mayúscula
        letras.append(f'<text x="{F(bx)}" y="{F(by)}" transform="rotate({F(ang)} {F(bx)} {F(by)})" text-anchor="middle">{c}</text>')
    s += a
A(f'<g font-family="\'CdC Romana\', Georgia, serif" font-weight="700" font-size="{FS}" fill="url(#lt)" stroke="#3a0804" stroke-width=".55" paint-order="stroke" aria-hidden="true">' + ''.join(letras) + '</g>')
A('</svg>')
svg = '\n'.join(out)
(HERE / 'assets38').mkdir(exist_ok=True)
(HERE / 'assets38' / 'emblema.svg').write_text(svg, encoding='utf-8')
print('emblema', len(svg), 'bytes;', len(re.sub(r'base64,[A-Za-z0-9+/=]+', 'base64,', svg)), 'sin la foto')
