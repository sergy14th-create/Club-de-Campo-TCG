"""v31 · Prepara la foto del mono de Celes para su funda.
Uso: python3 -I prepara.py <foto_original.png> <carpeta_salida>
1) Recorta el mono quitando el fondo (rembg, modelo u2net, con alpha matting).
2) Ajusta al contorno y difumina el borde de abajo (la foto corta el cuerpo en recto) para que se funda con el fondo.
Sale mono.webp (con transparencia)."""
import sys, os
import numpy as np
from PIL import Image
from rembg import remove, new_session
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
out = remove(im, session=new_session('u2net'), alpha_matting=True, alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=12, alpha_matting_erode_size=6)
a = np.asarray(out).copy()
al = a[:, :, 3].astype(np.float32)
al[al < 10] = 0   # restos sueltos del fondo
ys, xs = np.nonzero(al > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
a[:, :, 3] = al.astype(np.uint8); a = a[y0:y1, x0:x1]
h = a.shape[0]; f = int(h * 0.16)   # los últimos 16 %: de opaco a transparente
ramp = np.linspace(1, 0, f) ** 1.6
a[h - f:, :, 3] = (a[h - f:, :, 3].astype(np.float32) * ramp[:, None]).astype(np.uint8)
Image.fromarray(a, 'RGBA').save(os.path.join(dst, 'mono.webp'), 'WEBP', quality=88, method=6)
print(a.shape, os.path.getsize(os.path.join(dst, 'mono.webp')))
