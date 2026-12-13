import sys, os
from PIL import Image, ImageDraw
CLAVES = ['h_irrespons', 'h_fiestas_sala', 'h_fiesta_pueblo', 'h_catapulta', 'h_caseteo', 'h_aqui', 'funko_vir', 'von_hof', 'h_llamas', 'motumbo', 'h_penultima', 'manueclin', 'h_busqueda']
src, dst = sys.argv[1], sys.argv[2]
for i, k in enumerate(CLAVES, 1):
    im = Image.open(os.path.join(src, '%02d.png' % i)).convert('RGBA')
    fondo = Image.new('RGBA', im.size, (0, 0, 0, 255)); fondo.alpha_composite(im)
    rgb = fondo.convert('RGB'); W, H = rgb.size
    for xy in ((0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)):   # fuera de la esquina redondeada: negro, como las demás
        if sum(rgb.getpixel(xy)) > 60: ImageDraw.floodfill(rgb, xy, (0, 0, 0), thresh=40)
    out = rgb.resize((512, 716), Image.LANCZOS)
    p = os.path.join(dst, k + '.webp'); out.save(p, 'WEBP', quality=84, method=6)
    print(k, os.path.getsize(p), out.getpixel((1, 1)), out.getpixel((510, 714)))
