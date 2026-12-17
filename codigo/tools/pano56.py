# Prepara la foto de 360° del estudio (v56), igual que tools/pano21.py pero con su propia lista de cosas a borrar:
#  1) borra lo que hay a los pies de la cámara (el tablero donde estaba apoyada, los cojines) y la silla de mimbre,
#     que al estar tan cerca saldrían «tumbados» en el suelo, y el columpio, que cuelga donde va la mesa de juego
#  2) la cuadruplica con superresolución EDSR ×4 (si está el modelo), cerrando bien la vuelta
#  3) la deja en 4096×2048 (webp) y saca la miniatura del menú
# Uso: python3 tools/pano56.py      (lee assets56/fuentes/estudio360.png → assets56/estudio_360.webp y esc_estudio.jpg)
import cv2, numpy as np, os, time
AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(AQUI, '..', 'assets56'); MOD = os.path.join(AQUI, 'modelos')
im = cv2.imread(os.path.join(BASE, 'fuentes', 'estudio360.png'))
H, W = im.shape[:2]; k = W / 1408
m = np.zeros((H, W), np.uint8); m[int(590 * k):] = 255
cv2.ellipse(m, (int(303 * k), int(520 * k)), (int(88 * k), int(82 * k)), 0, 0, 360, 255, -1)          # la silla de mimbre
cv2.fillPoly(m, [(np.array([[330, 560], [400, 520], [420, 600], [330, 600]]) * k).astype(np.int32)], 255)   # su pata
# el columpio (las dos cuerdas y la tabla): cuelga en medio del local, justo donde va la mesa de juego
for pts in ([[616, 55], [617, 300], [618, 505]], [[708, 78], [706, 300], [705, 470]]):
    cv2.polylines(m, [(np.array(pts) * k).astype(np.int32)], False, 255, max(3, int(9 * k)))
cv2.fillPoly(m, [(np.array([[604, 462], [722, 444], [724, 470], [624, 494], [624, 510], [606, 510]]) * k).astype(np.int32)], 255)
cv2.circle(m, (int(616 * k), int(66 * k)), int(8 * k), 255, -1); cv2.circle(m, (int(708 * k), int(86 * k)), int(8 * k), 255, -1)
P = 48
ancho = lambda a: np.hstack([a[:, -P:], a, a[:, :P]])
lim = cv2.inpaint(ancho(im), ancho(m), 14, cv2.INPAINT_TELEA)[:, P:-P]
t0 = time.time()
def _trozos(sr, a, e, T=176, S=16):
    h, w = a.shape[:2]; out = np.zeros((h * e, w * e, 3), np.float32); pes = np.zeros((h * e, w * e, 1), np.float32)
    ys = list(range(0, max(1, h - T), T - 2 * S)) + [max(0, h - T)]; xs = list(range(0, max(1, w - T), T - 2 * S)) + [max(0, w - T)]
    for y in sorted(set(ys)):
        for x in sorted(set(xs)):
            t = sr.upsample(np.ascontiguousarray(a[y:y + T, x:x + T])).astype(np.float32); th, tw = t.shape[:2]
            wy = np.minimum(np.arange(th) + 1, th - np.arange(th)).clip(1, S * e)[:, None, None]; wx = np.minimum(np.arange(tw) + 1, tw - np.arange(tw)).clip(1, S * e)[None, :, None]
            wgt = (wy * wx).astype(np.float32); out[y * e:y * e + th, x * e:x * e + tw] += t * wgt; pes[y * e:y * e + th, x * e:x * e + tw] += wgt
    return np.clip(out / np.maximum(pes, 1e-6), 0, 255).astype(np.uint8)
if os.path.exists(os.path.join(MOD, 'EDSR_x4.pb')):
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(os.path.join(MOD, 'EDSR_x4.pb')); sr.setModel('edsr', 4)
    up = _trozos(sr, ancho(lim), 4)[:, 4 * P:-4 * P]; metodo = 'EDSR x4'
else:
    up = cv2.resize(ancho(lim), None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)[:, 2 * P:-2 * P]; metodo = 'Lanczos'
fin = cv2.resize(up, (4096, 2048), interpolation=cv2.INTER_AREA if up.shape[1] > 4096 else cv2.INTER_LANCZOS4)
bl = cv2.GaussianBlur(fin, (0, 0), 1.4); fin = cv2.addWeighted(fin, 1.3, bl, -0.3, 0)
out = os.path.join(BASE, 'estudio_360.webp')
cv2.imwrite(out, fin, [cv2.IMWRITE_WEBP_QUALITY, 82])
# miniatura del menú (408×168): el altillo, el columpio y los cuadros
x0, y0, x1, y1 = [int(v * 4096 / 1408) for v in (400, 130, 900, 336)]
cv2.imwrite(os.path.join(BASE, 'esc_estudio.jpg'), cv2.resize(fin[y0:y1, x0:x1], (408, 168), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 82])
print('estudio', metodo, round(time.time() - t0), 's', fin.shape, os.path.getsize(out) // 1024, 'KB')
