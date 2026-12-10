"""Recorta el logo Ferlaner (círculo dorado real) de la imagen incrustada en v5.html y lo guarda en varios tamaños."""
import sys, re, base64, io, pathlib
from PIL import Image, ImageDraw
src, outdir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
s = src.read_text(encoding='utf-8')
m = re.search(r'FERLANER_IMG_SRC\s*=\s*"data:image/webp;base64,([A-Za-z0-9+/=]+)"', s)
im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
W = im.width; cx, cy, r = W * 252.53 / 512, W * 262.86 / 512, W * 184.4 / 512
crop = im.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
for n in (64, 180, 192, 256):
    big = crop.resize((n * 4, n * 4), Image.LANCZOS)
    mask = Image.new('L', big.size, 0); ImageDraw.Draw(mask).ellipse((0, 0, big.width - 1, big.height - 1), fill=255)
    big.putalpha(mask); out = big.resize((n, n), Image.LANCZOS)
    out.save(outdir / f'ferlaner_{n}.png', optimize=True)
    out.save(outdir / f'ferlaner_{n}.webp', quality=88)
print('ok', im.size)
