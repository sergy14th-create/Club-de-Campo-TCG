"""v51 · El guiño de cada Personaje: busca la cara y los ojos en su carta (MediaPipe Face Mesh) y prepara el ojo que guiña,
medio cerrado y cerrado, como dos parches pequeños que el juego pinta encima de la foto. Si lleva gafas de sol, o tiene los
ojos casi cerrados o muy pequeños, no hay parche: el juego hace un destello en la gafa o en el ojo.
Uso (MediaPipe 0.10.21, con Python 3.12):
  python3.12 tools/guino51.py club_de_campo_v50.html assets51/guino51.json [hoja.jpg]"""
import sys, json, re, base64, io
import numpy as np, cv2, mediapipe as mp

html, salida = sys.argv[1], sys.argv[2]
hoja_ruta = sys.argv[3] if len(sys.argv) > 3 else None
GAFAS = {'Alex', 'Eli', 'Lele'}           # revisado a ojo: gafas de sol
UP = {'der': [246, 161, 160, 159, 158, 157, 173], 'izq': [466, 388, 387, 386, 385, 384, 398]}
LO = {'der': [33, 7, 163, 144, 145, 153, 154, 155, 133], 'izq': [263, 249, 390, 373, 374, 380, 381, 382, 362]}

s = open(html, encoding='utf-8').read()
cartas = {k: base64.b64decode(b) for k, b in re.findall(r'"([^"]+)_personaje"\s*:\s*"data:image/\w+;base64,([^"]+)"', s)}
fd = mp.solutions.face_detection.FaceDetection(model_selection=1, min_detection_confidence=0.3)
fm = mp.solutions.face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True, max_num_faces=1, min_detection_confidence=0.3)


def curva(pts, n=40):   # curva suave (Catmull-Rom) que pasa por los puntos
    P = np.array(pts, float); P = np.vstack([P[0], P, P[-1]]); o = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, max(3, n // (len(P) - 3)))[:-1]:
            o.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    o.append(P[-2]); return np.array(o)


def poligono(img, pol, crece):
    H, W = img.shape[:2]; m = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(m, [np.round(pol * 4).astype(np.int32)], 255, cv2.LINE_AA)
    k = (cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA) > 40).astype(np.uint8) * 255
    return cv2.dilate(k, np.ones((3, 3), np.uint8)) if crece else k


def png64(a):
    ok, b = cv2.imencode('.png', a); return 'data:image/png;base64,' + base64.b64encode(b.tobytes()).decode()


res, filas = {}, []
for k in sorted(cartas):
    img = cv2.imdecode(np.frombuffer(cartas[k], np.uint8), cv2.IMREAD_COLOR); H, W = img.shape[:2]; rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    d = fd.process(rgb)
    if not d.detections: res[k] = {'modo': 'nada', 'tam': [W, H]}; continue
    b = max(d.detections, key=lambda x: x.location_data.relative_bounding_box.width).location_data.relative_bounding_box
    x, y, w, h = b.xmin * W, b.ymin * H, b.width * W, b.height * H
    x0c, y0c, x1c, y1c = int(max(0, x - w * 0.9)), int(max(0, y - h * 0.9)), int(min(W, x + w * 1.9)), int(min(H, y + h * 1.9))
    sc = 320 / max(y1c - y0c, x1c - x0c); crop = cv2.resize(rgb[y0c:y1c, x0c:x1c], None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
    r = fm.process(crop)
    cara = [round(x + w / 2, 1), round(y + h * 0.4, 1)]
    if not r.multi_face_landmarks: res[k] = {'modo': 'chispa', 'tam': [W, H], 'ojo': cara, 'r': round(w * 0.12, 1)}; continue
    L = r.multi_face_landmarks[0].landmark
    P = lambda i: np.array([x0c + L[i].x * crop.shape[1] / sc, y0c + L[i].y * crop.shape[0] / sc])
    ojos = {}
    for lado in ('der', 'izq'):
        up = np.array([P(i) for i in UP[lado]]); lo = np.array([P(i) for i in LO[lado]])
        ancho = float(np.linalg.norm(lo[0] - lo[-1])); aper = float(np.linalg.norm(up[3] - lo[4])) / max(ancho, 1e-3)
        ojos[lado] = (up, lo, ancho, aper)
    lado = max(ojos, key=lambda l: ojos[l][2])
    up, lo, ancho, aper = ojos[lado]
    cx, cy = float(lo[:, 0].mean()), float((up[:, 1].mean() + lo[:, 1].mean()) / 2)
    info = {'tam': [W, H], 'lado': lado, 'ojo': [round(cx, 1), round(cy, 1)], 'r': round(ancho * 0.75, 1), 'ancho': round(ancho, 1), 'aper': round(aper, 2)}
    if k in GAFAS:
        info['modo'] = 'gafas'
        oo = ojos['izq' if lado == 'der' else 'der']; info['ojo2'] = [round(float(oo[1][:, 0].mean()), 1), round(float((oo[0][:, 1].mean() + oo[1][:, 1].mean()) / 2), 1)]
    elif ancho < 12 or aper < 0.2:
        info['modo'] = 'chispa'
    else:
        info['modo'] = 'guino'
        alto = aper * ancho
        x0, x1 = int(max(0, lo[:, 0].min() - ancho * 0.45)), int(min(W, lo[:, 0].max() + ancho * 0.45))
        y0, y1 = int(max(0, up[:, 1].min() - alto * 1.1 - 2)), int(min(H, lo[:, 1].max() + alto * 0.9 + 2))
        info['rect'] = [x0, y0, x1 - x0, y1 - y0]
        # en el sistema del ojo (de rabillo a rabillo en horizontal), para que los ojos inclinados también salgan bien
        c0 = (lo[0] + lo[-1]) / 2; eu = (lo[-1] - lo[0]) / max(1e-6, np.linalg.norm(lo[-1] - lo[0])); ev = np.array([-eu[1], eu[0]])
        aloc = lambda pts: np.stack([(pts - c0) @ eu, (pts - c0) @ ev], 1); amun = lambda q: c0 + np.outer(q[:, 0], eu) + np.outer(q[:, 1], ev)
        lol = aloc(lo); o_ = np.argsort(lol[:, 0]); abajo_v = 1 if (aloc(up)[:, 1].mean() < lol[:, 1].mean()) else -1
        Lh = float(np.linalg.norm(lo[-1] - lo[0])) / 2
        arco = lambda xl: abajo_v * alto * 0.26 * (1 - np.clip(xl / Lh, -1, 1) ** 2)   # el ojo cerrado: un arco limpio de rabillo a rabillo
        abajo_de = lambda pts: amun(np.array([[q[0], arco(q[0])] for q in aloc(pts)]))
        lin_up = curva(up, 30); vals = np.array([img[int(round(p[1])), int(round(p[0]))] for p in lin_up if 0 <= p[0] < W and 0 <= p[1] < H], float)
        lum = vals.mean(1); pest = vals[lum <= np.percentile(lum, 30)].mean(0) * 0.78   # color de las pestañas
        def cierra(fr):
            mid = up + (abajo_de(up) - up) * fr
            pol = np.vstack([lo[0:1], up, lo[-1:], mid[::-1]]) if fr < 1 else np.vstack([lo[0:1], up, lo[-1:], lo[::-1][1:-1]])
            mk = poligono(img, pol, ancho > 14)
            rr = cv2.inpaint(img, mk, max(2, alto * 0.9), cv2.INPAINT_TELEA)
            S = 4; big = cv2.resize(rr[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC).astype(float)
            c1 = np.zeros(big.shape[:2], np.uint8); c2 = np.zeros(big.shape[:2], np.uint8)
            medio_ = mid[1:-1] if fr < 1 else abajo_de(up)[1:-1]
            linea = curva(np.vstack([lo[0:1], medio_, lo[-1:]]), 40); t = max(1.0, ancho * 0.06) * S
            cv2.polylines(c1, [np.round((linea - [x0, y0]) * S).astype(np.int32)], False, 255, max(1, int(round(t))), cv2.LINE_AA)
            if fr >= 1 and ancho > 20:   # el pliegue del párpado, muy suave (solo en ojos grandes)
                cv2.polylines(c2, [np.round((curva(up, 30) - [x0, y0 + alto * 0.1]) * S).astype(np.int32)], False, 255, max(1, int(round(t * 0.7))), cv2.LINE_AA)
            a1 = cv2.GaussianBlur(c1, (0, 0), S * 0.35) / 255.0 * 0.86; a2 = cv2.GaussianBlur(c2, (0, 0), S * 0.9) / 255.0 * 0.12
            big = big * (1 - a1[..., None]) + pest[None, None, :] * a1[..., None]; big = big * (1 - a2[..., None])
            return np.clip(cv2.resize(big, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8)
        medio, cerrado = cierra(0.55), cierra(1.0)
        info['medio'], info['cerrado'] = png64(medio), png64(cerrado)
        a = img[y0:y1, x0:x1]; z = max(1, int(150 / a.shape[1]))
        fila = np.hstack([cv2.resize(t_, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC) for t_ in (a, medio, cerrado)])
        fila = cv2.copyMakeBorder(fila, 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=(255, 255, 255)); cv2.putText(fila, k, (6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1)
        filas.append(fila)
    res[k] = info
    print(k, info['modo'], info.get('ancho'), info.get('aper'))
json.dump(res, open(salida, 'w'), separators=(',', ':'))
if hoja_ruta and filas:
    Wm = max(f_.shape[1] for f_ in filas)
    cv2.imwrite(hoja_ruta, np.vstack([cv2.copyMakeBorder(f_, 0, 0, 0, Wm - f_.shape[1], cv2.BORDER_CONSTANT, value=(255, 255, 255)) for f_ in filas]))
