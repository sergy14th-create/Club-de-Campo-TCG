"""v49 · Fondo de las páginas del menú: el paisaje de la catedral (assets38) desenfocado y algo más oscuro, para que
el pergamino destaque. Pequeño: desenfocado no necesita resolución. Uso: python3 tools/fondo49.py"""
import pathlib
from PIL import Image, ImageFilter, ImageEnhance
HERE = pathlib.Path(__file__).resolve().parent.parent
for src, dst, esc in [('fondo_vertical.webp', 'fondo49_v.webp', 3), ('fondo_panoramico.webp', 'fondo49_h.webp', 3)]:
    im = Image.open(HERE / 'assets38' / src).convert('RGB')
    im = im.resize((im.width // esc, im.height // esc), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4))
    im = ImageEnhance.Brightness(im).enhance(0.5)
    im = ImageEnhance.Color(im).enhance(0.9)
    im.save(HERE / 'assets49' / dst, 'WEBP', quality=72, method=6)
    print(dst, im.size, (HERE / 'assets49' / dst).stat().st_size)
