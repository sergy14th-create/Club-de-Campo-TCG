# Prepara una foto de 360° (equirectangular 2:1) para el juego:
#  1) borra lo que hay en primer plano (mesa, bancos, sillas de la foto) para que no salga «tumbado» en el suelo
#  2) la duplica de tamaño (superresolución FSRCNN si está el modelo; si no, Lanczos) cerrando bien la vuelta
#  3) la guarda en webp
# Uso: python3 tools/pano20.py lucky        (lee assets20/fuentes/lucky360.webp → assets20/lucky_360.webp)
# El modelo FSRCNN_x2.pb (opcional) se descarga de github.com/Saafke/FSRCNN_Tensorflow y se deja en tools/modelos/.
import cv2, numpy as np, sys, os
nombre = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(AQUI, '..', 'assets20')
# primer plano a borrar: desde qué fila hacia abajo (toda la vuelta) y rectángulos [x0, y0, x1, y1] (en la foto de 1408×704)
BORRA = {
    'plaza': {'desde': 640, 'cajas': [[0, 432, 190, 704], [1236, 432, 1408, 704]]},
    'lucky': {'desde': 558, 'cajas': []},
    'rural': {'desde': 512, 'cajas': []},
}[nombre]
im = cv2.imread(os.path.join(BASE, 'fuentes', f'{nombre}360.webp'))
H, W = im.shape[:2]; k = W / 1408
m = np.zeros((H, W), np.uint8); m[int(BORRA['desde'] * k):] = 255
for x0, y0, x1, y1 in BORRA['cajas']: m[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = 255
P = 64   # la vuelta se cierra: se trabaja con un trozo del otro lado pegado a cada borde
ancho = lambda a: np.hstack([a[:, -P:], a, a[:, :P]])
lim = cv2.inpaint(ancho(im), ancho(m), 14, cv2.INPAINT_TELEA)[:, P:-P]
modelo = os.path.join(AQUI, 'modelos', 'FSRCNN_x2.pb')
if os.path.exists(modelo):
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(modelo); sr.setModel('fsrcnn', 2)
    up = sr.upsample(ancho(lim))[:, 2 * P:-2 * P]
else:
    up = cv2.resize(ancho(lim), None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)[:, 2 * P:-2 * P]
# un poco de nitidez
bl = cv2.GaussianBlur(up, (0, 0), 1.2); up = cv2.addWeighted(up, 1.35, bl, -0.35, 0)
cv2.imwrite(os.path.join(BASE, f'{nombre}_360.webp'), up, [cv2.IMWRITE_WEBP_QUALITY, 84])
print(nombre, up.shape, os.path.getsize(os.path.join(BASE, f'{nombre}_360.webp')) // 1024, 'KB')
