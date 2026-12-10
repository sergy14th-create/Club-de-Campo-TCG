"""Iconos de la web (pantalla de inicio del móvil): el logo Ferlaner sobre fondo oscuro, en 180, 192 y 512 px."""
import sys, re, base64, io, pathlib
from PIL import Image, ImageDraw
src, outdir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
s = src.read_text(encoding='utf-8')
m = re.search(r'FERLANER_IMG_SRC\s*=\s*"data:image/webp;base64,([A-Za-z0-9+/=]+)"', s)
im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
W = im.width; cx, cy, r = W * 252.53 / 512, W * 262.86 / 512, W * 184.4 / 512
crop = im.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
for n in (180, 192, 512):
    k = 4; S = n * k; fondo = Image.new('RGBA', (S, S), (18, 10, 6, 255))
    d = round(S * 0.86); logo = crop.resize((d, d), Image.LANCZOS)
    mask = Image.new('L', (d, d), 0); ImageDraw.Draw(mask).ellipse((0, 0, d - 1, d - 1), fill=255)
    o = (S - d) // 2; fondo.paste(logo, (o, o), mask)
    fondo.convert('RGB').resize((n, n), Image.LANCZOS).save(outdir / f'icono-{n}.png', optimize=True)
print('ok')
