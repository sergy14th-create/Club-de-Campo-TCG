"""Prepara las imágenes de las fundas v28 (las tres que mandó Ser): Lucky Luke sin el fondo amarillo, San Oyarzabal tal cual
(un poco más nítido) y la máscara del escudo de España para teñirla. Uso: python3 -I prepara.py luke.jpg oyar.jpg esp.jpg salida/"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
luke, oyar, esp, out = sys.argv[1:5]
# ── Lucky Luke: la ilustración sin el fondo amarillo (solo el amarillo que toca los bordes; la camisa se queda) ──
Y0 = 116
im = Image.open(luke).convert('RGB').crop((8, Y0, 1066, 2106))   # sin el marco oscuro de la ilustración
a = np.asarray(im).astype(int)
fondo = (np.abs(a[..., 0] - 252) < 50) & (a[..., 1] > 160) & (a[..., 2] < 160) & (a[..., 1] - a[..., 2] > 70)   # la piel tiene más azul: se queda
arriba = np.zeros_like(fondo); arriba[:90] = True   # arriba del todo el amarillo es más pálido (casi crema)
fondo = fondo | (arriba & (a[..., 0] > 225) & (a[..., 1] > 195) & (a[..., 2] < 205) & (a[..., 0] - a[..., 2] > 35))
lab, n = ndimage.label(fondo)
borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
# la camisa amarilla está en el torso y los brazos: el resto del amarillo (entre las piernas, dentro del humo) es fondo
cy = ndimage.center_of_mass(np.ones_like(lab), lab, range(1, n + 1))
camisa = lambda c: 430 <= c[1] <= 860 and 860 - Y0 <= c[0] <= 1330 - Y0
fuera = [i + 1 for i, c in enumerate(cy) if (i + 1) in borde or not camisa(c)]
quita = np.isin(lab, fuera)
halo = (a[..., 0] > 170) & (a[..., 1] > 130) & (a[..., 1] - a[..., 2] > 65)
for _ in range(2): quita = quita | (ndimage.binary_dilation(quita) & halo)
alfa = (~quita).astype(np.uint8) * 255
alfa = np.asarray(Image.fromarray(alfa).filter(ImageFilter.GaussianBlur(0.8)))
rgba = np.dstack([a.astype(np.uint8), alfa])
ys, xs = np.where(alfa > 40)
y0, y1, x0, x1 = max(0, ys.min() - 6), ys.max() + 6, max(0, xs.min() - 6), xs.max() + 6
L = Image.fromarray(rgba, 'RGBA').crop((x0, y0, x1, y1))
L = L.resize((round(L.width * 760 / L.height), 760), Image.LANCZOS)
L.save(out + '/lucky.webp', 'WEBP', quality=86, method=6)
print('lucky', L.size)
# ── San Oyarzabal: el cuadro entero ──
O = Image.open(oyar).convert('RGB')
O = O.resize((O.width * 2, O.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
O = O.resize((540, round(540 * O.height / O.width)), Image.LANCZOS)
O.save(out + '/oyarzabal.webp', 'WEBP', quality=84, method=6)
print('oyarzabal', O.size)
# ── España: el escudo y las dos estrellas como máscara blanca (luego se tiñe de oro o de rojo) ──
E = Image.open(esp).convert('RGB'); E = E.resize((E.width * 3, E.height * 3), Image.LANCZOS)
e = np.asarray(E).astype(float)
g = np.clip((e[..., 1] - 45) / 100, 0, 1)
g = np.clip((g - 0.5) * 1.6 + 0.5, 0, 1)          # bordes más limpios
ys, xs = np.where(g > 0.3)
cx = E.width // 2
sel = np.abs(xs - cx) < E.width * 0.25                # solo lo del centro (el escudo), nada del dibujo del fondo
ys, xs = ys[sel], xs[sel]
y0, y1, x0, x1 = ys.min() - 8, ys.max() + 8, xs.min() - 8, xs.max() + 8
m = (g[y0:y1, x0:x1] * 255).astype(np.uint8)
blanco = np.full(m.shape + (3,), 255, np.uint8)
M = Image.fromarray(np.dstack([blanco, m]), 'RGBA')
M.save(out + '/espana.png', optimize=False)
print('espana', M.size)
