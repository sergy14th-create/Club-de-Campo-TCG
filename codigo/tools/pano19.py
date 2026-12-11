# Une los 4 paneles (0°, 90°, 180°, 270°) en una franja equirectangular 4096x1024 (de +45° a -45° de elevación).
# Uso: python3 tools/pano19.py lucky 98 assets19/fuentes assets19 202,201,198   (lee lucky1..4; el último es el color del cielo/techo)
#   plaza: 128,168,218 · rural: 140,88,56 · sexto argumento «estira»: sin rellenos, cada columna se estira hasta ±45° (lo que usa el juego)
import cv2, numpy as np, sys, math
name = sys.argv[1]; FOV = float(sys.argv[2]) if len(sys.argv) > 2 else 98.0
CIELO = [int(c) for c in sys.argv[5].split(',')] if len(sys.argv) > 5 else None   # color de arriba (R,G,B): cielo o techo
ESTIRA = len(sys.argv) > 6 and sys.argv[6] == 'estira'   # por encima y por debajo de la foto, se estira cada columna (sin rellenos)
REPITE = int(sys.argv[6]) if len(sys.argv) > 6 and sys.argv[6].isdigit() else 0   # >0: por encima de la foto se repite la última planta
SRC = sys.argv[3] if len(sys.argv) > 3 else 'assets19/fuentes'; OUT = sys.argv[4] if len(sys.argv) > 4 else 'assets19'
W0, H0 = 1344, 756                    # panel original
cx, cy = W0 / 2, H0 / 2               # centro óptico del panel
f = (W0 / 2) / math.tan(math.radians(FOV / 2))
WO, HO, PHI = 4096, 1024, math.radians(45)
u = (np.arange(WO, dtype=np.float32) + 0.5) / WO
v = (np.arange(HO, dtype=np.float32) + 0.5) / HO
TH = (u - 0.5) * 2 * np.pi                    # 0 = panel 1 (frente); crece girando a la derecha
PH = PHI - v * 2 * PHI                        # arriba +45°, abajo -45°
TH, PH = np.meshgrid(TH, PH)
acc = np.zeros((HO, WO, 3), np.float32); wsum = np.zeros((HO, WO), np.float32)
B = math.radians(FOV / 2) - math.radians(45)  # media zona de mezcla
for k in range(4):
    im0 = next(cv2.imread(f'{SRC}/{name}{k+1}.{e}') for e in ('png', 'jpg') if __import__('os').path.exists(f'{SRC}/{name}{k+1}.{e}')); dk = (im0.max(axis=2) < 60).mean(axis=1); y = 700
    while y < H0 and dk[y] < 0.9: y += 1
    HC = y - 4                                 # alto útil: sin la barra del pie
    im = im0[:HC].astype(np.float32)
    a = (TH - k * np.pi / 2 + np.pi) % (2 * np.pi) - np.pi
    ok = np.abs(a) < math.radians(FOV / 2) - 1e-3
    ca = np.cos(a); ta = np.tan(np.where(ok, a, 0))
    mx = (cx + f * ta).astype(np.float32)
    my = (cy - f * np.tan(PH) / np.where(ok, ca, 1)).astype(np.float32)
    val = ok & (mx >= 0) & (mx <= W0 - 1) & (my >= 0) & (my <= HC - 1)
    s = cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    # peso: rampa en la costura y suavizado cerca del borde de arriba/abajo del panel
    wa = np.clip((math.radians(45) + B - np.abs(a)) / (2 * B), 0, 1) if B > 0 else (np.abs(a) <= math.radians(45)).astype(np.float32)
    wy = np.clip(np.minimum(my, HC - 1 - my) / 24.0, 0, 1)
    w = (wa * wy * val).astype(np.float32)
    acc += s * w[..., None]; wsum += w
cob = wsum > 1e-3
img = np.where(cob[..., None], acc / np.maximum(wsum, 1e-6)[..., None], 0)
# relleno de lo que no cubre ningún panel: se alarga cada columna desde su último píxel bueno, y se difumina
top = np.argmax(cob, axis=0); bot = HO - 1 - np.argmax(cob[::-1], axis=0)
cols = np.arange(WO)
fill = img.copy()
rows = np.arange(HO)[:, None]
up = rows < top[None, :]; dn = rows > bot[None, :]
fill = np.where(up[..., None], img[top, cols][None, :, :], fill)
fill = np.where(dn[..., None], img[bot, cols][None, :, :], fill)
fill = fill.astype(np.float32)
if REPITE:   # las fachadas siguen hacia arriba repitiendo su última planta
    rr = np.broadcast_to(rows, (HO, WO)); tt = np.broadcast_to(top[None, :], (HO, WO))
    src_r = tt + (tt - rr) % REPITE; src_r = np.clip(src_r, 0, HO - 1)
    rep = img[src_r, np.broadcast_to(cols[None, :], (HO, WO))].astype(np.float32)
    fill = np.where(up[..., None], rep, fill)
d = np.where(up, top[None, :] - rows, np.where(dn, rows - bot[None, :], 0)).astype(np.float32)
# difuminado sobre todo en horizontal (que no queden rayas verticales) y cada vez más fuerte
b1 = cv2.GaussianBlur(fill, (0, 0), sigmaX=14, sigmaY=4); b2 = cv2.GaussianBlur(fill, (0, 0), sigmaX=40, sigmaY=12); b3 = cv2.GaussianBlur(fill, (0, 0), sigmaX=90, sigmaY=30)
t1 = np.clip(d / 14, 0, 1)[..., None]; t2 = np.clip((d - 14) / 50, 0, 1)[..., None]; t3 = np.clip((d - 64) / 100, 0, 1)[..., None]
if REPITE:
    t1 = np.where(up[..., None], np.clip(d / 120, 0, 1)[..., None] * 0.6, t1); t2 = np.where(up[..., None], np.clip((d - 120) / 200, 0, 1)[..., None], t2); t3 = np.where(up[..., None], 0, t3)
res = fill * (1 - t1) + b1 * t1; res = res * (1 - t2) + b2 * t2; res = res * (1 - t3) + b3 * t3
# y lejos de la foto, al color medio de arriba (cielo o techo) o de abajo (suelo)
mtop = np.array([img[top[c], c] for c in range(0, WO, 8)]).mean(axis=0); mbot = np.array([img[bot[c], c] for c in range(0, WO, 8)]).mean(axis=0)
if CIELO: mtop = np.array(CIELO[::-1], np.float32)   # (BGR)
tz = np.clip((d - 40) / 160, 0, 1)[..., None] * 0.85
tu = (np.clip((d - 60) / 260, 0, 1) if REPITE else np.clip((d - 4) / 46, 0, 1))[..., None]   # arriba, al color del cielo/techo
res = np.where(up[..., None], res * (1 - tu) + mtop * tu, np.where(dn[..., None], res * (1 - tz) + mbot * tz, res))
res = np.where(cob[..., None], img, res)
if ESTIRA:   # cada columna: de ±5° hacia fuera se estira lo que hay de foto hasta llegar a ±45°
    r_a = (45 - 5) / 90 * HO; r_b = (45 + 5) / 90 * HO
    rt = (top + 3).astype(np.float32)[None, :]; rb = (bot - 3).astype(np.float32)[None, :]; rr = rows.astype(np.float32)
    src = np.where(rr < r_a, r_a - (r_a - rr) * (r_a - rt) / r_a, np.where(rr > r_b, r_b + (rr - r_b) * (rb - r_b) / (HO - 1 - r_b), rr))
    mx = np.broadcast_to(cols[None, :].astype(np.float32), (HO, WO)).copy()
    res = cv2.remap(img.astype(np.float32), mx, src.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
# costura horizontal (u=0 y u=1) ya es continua; se guarda
out = np.clip(res, 0, 255).astype(np.uint8)
cv2.imwrite(f'{OUT}/{name}_pano.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 80])
print(name, [int(c) for c in mtop[::-1]], [int(c) for c in mbot[::-1]], 'f=%.0f' % f, 'cubierto %.1f%%' % (cob.mean() * 100), 'filas', int(top.min()), int(top.max()), int(bot.min()), int(bot.max()))
