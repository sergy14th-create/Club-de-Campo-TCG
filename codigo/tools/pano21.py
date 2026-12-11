# Prepara una foto de 360° (equirectangular 2:1) para el juego:
#  1) borra lo que hay en primer plano (mesa, bancos, sillas de la foto) para que no salga «tumbado» en el suelo
#  2) la cuadruplica con superresolución EDSR ×4 (si está el modelo; si no, FSRCNN ×2 o Lanczos), cerrando bien la vuelta
#  3) la deja en 4096×2048 y la guarda en webp
# Uso: python3 tools/pano21.py lucky        (lee assets21/fuentes/lucky360.png → assets21/lucky_360.webp)
# Modelos (opcionales) en tools/modelos/: EDSR_x4.pb (github.com/Saafke/EDSR_Tensorflow) o FSRCNN_x2.pb (github.com/Saafke/FSRCNN_Tensorflow).
import cv2, numpy as np, sys, os, time
nombre = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(AQUI, '..', 'assets21'); MOD = os.path.join(AQUI, 'modelos')
BORRA = {   # primer plano a borrar: desde qué fila hacia abajo y rectángulos [x0, y0, x1, y1] (en la foto de 1408×704)
    'plaza': {'desde': 640, 'cajas': [[0, 432, 190, 704], [1236, 432, 1408, 704]]},
    'lucky': {'desde': 556, 'cajas': []},
    'rural': {'desde': 512, 'cajas': []},
}[nombre]
im = cv2.imread(os.path.join(BASE, 'fuentes', f'{nombre}360.png'))
H, W = im.shape[:2]; k = W / 1408
m = np.zeros((H, W), np.uint8); m[int(BORRA['desde'] * k):] = 255
for x0, y0, x1, y1 in BORRA['cajas']: m[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = 255
P = 48   # la vuelta se cierra: se trabaja con un trozo del otro lado pegado a cada borde
ancho = lambda a: np.hstack([a[:, -P:], a, a[:, :P]])
lim = cv2.inpaint(ancho(im), ancho(m), 14, cv2.INPAINT_TELEA)[:, P:-P]
t0 = time.time()
def _trozos(sr, a, e, T=176, S=16):   # por trozos solapados (EDSR entero no cabe en memoria)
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
elif os.path.exists(os.path.join(MOD, 'FSRCNN_x2.pb')):
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(os.path.join(MOD, 'FSRCNN_x2.pb')); sr.setModel('fsrcnn', 2)
    up = sr.upsample(ancho(lim))[:, 2 * P:-2 * P]; metodo = 'FSRCNN x2'
else:
    up = cv2.resize(ancho(lim), None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)[:, 2 * P:-2 * P]; metodo = 'Lanczos'
fin = cv2.resize(up, (4096, 2048), interpolation=cv2.INTER_AREA if up.shape[1] > 4096 else cv2.INTER_LANCZOS4)
bl = cv2.GaussianBlur(fin, (0, 0), 1.4); fin = cv2.addWeighted(fin, 1.3, bl, -0.3, 0)   # un poco de nitidez
out = os.path.join(BASE, f'{nombre}_360.webp')
cv2.imwrite(out, fin, [cv2.IMWRITE_WEBP_QUALITY, 82])
print(nombre, metodo, round(time.time() - t0), 's', fin.shape, os.path.getsize(out) // 1024, 'KB')
