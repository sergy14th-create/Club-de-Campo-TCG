"""Saca de cada foto de botella: silueta (perfil de radios por altura), textura recortada y centrada, y la versión trasera (desenfocada)."""
import sys, json, numpy as np, cv2
from PIL import Image, ImageFilter, ImageEnhance
SRC, OUT = sys.argv[1], sys.argv[2]
res = {}
for n in sys.argv[3:]:
    im = Image.open(f'{SRC}/{n}.png').convert('RGBA'); a = np.array(im).astype(np.int16)
    rgb, al = a[..., :3], a[..., 3]
    if (al < 250).mean() > 0.05: fondo = al < 128
    else: fondo = (rgb.min(2) > 226) & ((rgb.max(2) - rgb.min(2)) < 20)
    m = (~fondo).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    nlab, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == k)
    H, W = m.shape
    filas = np.where(m.any(1))[0]; y0, y1 = filas[0], filas[-1]
    L = np.full(H, -1); R = np.full(H, -1)
    for y in range(y0, y1 + 1):
        xs = np.where(m[y])[0]
        if len(xs): L[y], R[y] = xs[0], xs[-1]
    hb = y1 - y0
    cuerpo = [y for y in range(int(y0 + hb * 0.55), int(y0 + hb * 0.9)) if L[y] >= 0]
    cx = float(np.median([(L[y] + R[y]) / 2 for y in cuerpo]))
    r = np.array([min(cx - L[y], R[y] - cx) if L[y] >= 0 else 0 for y in range(y0, y1 + 1)], float)
    r = np.maximum(r, 0)
    from scipy.ndimage import maximum_filter1d, median_filter
    w = max(3, int(hb * 0.03)); rf = median_filter(maximum_filter1d(r, w), max(3, int(hb * 0.015)))
    rmax = float(np.percentile(rf[int(hb * 0.5):int(hb * 0.92)], 90)); rf = np.minimum(rf, rmax)
    # la base: el último 1,5 % se redondea hacia dentro
    nb = max(2, int(hb * 0.015)); rf[-nb:] = rf[-nb:] * np.linspace(1, 0.85, nb)
    # recorte centrado en cx
    half = int(np.ceil(rmax)) + 4; xa, xb = int(round(cx)) - half, int(round(cx)) + half
    crop = Image.fromarray(np.array(im)[y0:y1 + 1, max(0, xa):min(W, xb)])
    if xa < 0 or xb > W:
        c2 = Image.new('RGBA', (xb - xa, y1 + 1 - y0), (0, 0, 0, 0)); c2.paste(crop, (max(0, -xa), 0)); crop = c2
    alto = 768; esc = alto / crop.height; crop = crop.resize((max(8, int(round(crop.width * esc))), alto), Image.LANCZOS)
    # fuera de la silueta: el color del cristal (para que el borde no tenga halo blanco)
    cr = np.array(crop).astype(np.float32); ms = cv2.resize(m[y0:y1 + 1, max(0, xa):min(W, xb)].astype(np.uint8), (crop.width, alto), interpolation=cv2.INTER_NEAREST) if (xa >= 0 and xb <= W) else None
    if ms is not None:
        ms = cv2.erode(ms, np.ones((3, 3), np.uint8)); dist, idx = None, None
        inv = (ms == 0).astype(np.uint8)
        # rellena hacia fuera con el color del borde más cercano
        for c in range(3):
            ch = cr[..., c].copy(); ch[inv == 1] = 0
            cr[..., c] = cv2.inpaint(cr[..., c].astype(np.uint8), inv, 3, cv2.INPAINT_TELEA)
        cr[..., 3] = 255
    front = Image.fromarray(cr.clip(0, 255).astype(np.uint8)).convert('RGB')
    front.save(f'{OUT}/{n}_f.webp', quality=86)
    back = ImageEnhance.Brightness(front.filter(ImageFilter.GaussianBlur(9))).enhance(0.72)
    back.resize((back.width // 2, back.height // 2), Image.LANCZOS).save(f'{OUT}/{n}_b.webp', quality=70)
    # perfil: 90 muestras (radio y altura en fracción de la altura total)
    ys = np.linspace(0, hb, 90).astype(int)
    perfil = [[round(float(rf[y]) / hb, 5), round(float(y) / hb, 5)] for y in ys]
    res[n] = {'perfil': perfil, 'aspecto': round(float(rmax) / hb, 5), 'texW': front.width, 'texH': front.height, 'rpx': round(float(rmax) * esc, 2)}
    print(n, 'alto', hb, 'rmax', round(rmax, 1), 'cx', round(cx, 1), 'tex', front.size)
json.dump(res, open(f'{OUT}/perfiles.json', 'w'))
