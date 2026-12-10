"""Recorta la etiqueta de cada botella (ya procesada) para la calcomanía del vaso de caña."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]
# nombre: (cx, cy, semiejeX, semiejeY, forma) en px de la textura de 768 de alto
D = {'estrella': (108, 522, 96, 126, 'oval'), 'keler': (97, 452, 92, 84, 'rect'), 'sanmiguel': (100, 520, 98, 104, 'oval'),
     'victoria': (104, 512, 95, 114, 'oval'), 'mahou': (104, 565, 100, 132, 'oval')}
hoja = Image.new('RGBA', (5 * 210, 280), (60, 60, 60, 255))
for i, (n, (cx, cy, ax, ay, f)) in enumerate(D.items()):
    im = Image.open(f'{OUT}/{n}_f.webp').convert('RGBA')
    c = im.crop((cx - ax, cy - ay, cx + ax, cy + ay))
    m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m)
    if f == 'oval': d.ellipse((1, 1, c.width - 2, c.height - 2), fill=255)
    else: d.rounded_rectangle((1, 1, c.width - 2, c.height - 2), radius=8, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.2)); c.putalpha(m)
    c = c.resize((256, int(256 * c.height / c.width)), Image.LANCZOS)
    c.save(f'{OUT}/{n}_logo.webp', quality=88); hoja.paste(c.resize((200, int(200 * c.height / c.width))), (i * 210 + 5, 5), c.resize((200, int(200 * c.height / c.width))))
hoja.save('/tmp/decals13.png')
