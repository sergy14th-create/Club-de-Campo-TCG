"""v68 · Prepara el GLB de Nai para publicarlo: la insignia que enseña pasa a ser una insignia de campamento propia del juego
(una tienda, una hoguera, dos abetos y una estrella, en violeta sobre blanco, con doble aro liso). Solo se cambia esa imagen
(mismo tamaño, mismo sitio en la malla) y su nombre; la geometría, los materiales, el esqueleto y las 55 pistas quedan como vienen.
Uso: python3 -I tools/insignia68.py <entrada.glb> <salida.glb> [vista_previa.png]"""
import io, json, math, struct, sys
from PIL import Image, ImageDraw

src, dst = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read(); assert d[:4] == b'glTF'
n = struct.unpack('<I', d[12:16])[0]; assert d[16:20] == b'JSON'
J = json.loads(d[20:20 + n]); m = struct.unpack('<I', d[20 + n:24 + n])[0]; assert d[24 + n:28 + n] == b'BIN\x00'; B = d[28 + n:28 + n + m]

k = [i for i, im in enumerate(J['images']) if im.get('name') == 'Flor_de_lis_scout']; assert len(k) == 1; k = k[0]
bv = J['bufferViews'][J['images'][k]['bufferView']]; off, lon = bv.get('byteOffset', 0), bv['byteLength']
W, H = Image.open(io.BytesIO(B[off:off + lon])).size

# ── la insignia nueva, dibujada al doble y reducida ──
S = 2; w, h = W * S, H * S; V = (74, 30, 140, 255); im = Image.new('RGBA', (w, h), (255, 255, 255, 255)); g = ImageDraw.Draw(im)
cx, cy, R = w * 0.5, h * 0.47, w * 0.455
g.ellipse([cx - R, cy - R, cx + R, cy + R], outline=V, width=int(w * 0.022))
r2 = R * 0.9; g.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], outline=V, width=int(w * 0.008))
suelo = cy + R * 0.46
g.line([cx - R * 0.72, suelo, cx + R * 0.72, suelo], fill=V, width=int(w * 0.014))
def abeto(x, alto, ancho):
    for i in range(3):
        y0 = suelo - alto * (0.22 + 0.26 * i); a = ancho * (1 - 0.24 * i)
        g.polygon([(x - a, y0), (x + a, y0), (x, y0 - alto * 0.36)], fill=V)
    g.rectangle([x - ancho * 0.12, suelo - alto * 0.24, x + ancho * 0.12, suelo], fill=V)
abeto(cx - R * 0.52, R * 0.62, R * 0.17); abeto(cx + R * 0.56, R * 0.5, R * 0.14)
tx, ta, tw = cx - R * 0.02, R * 0.62, R * 0.36                                   # la tienda
g.polygon([(tx - tw, suelo), (tx + tw, suelo), (tx, suelo - ta)], fill=V)
g.polygon([(tx - tw * 0.22, suelo), (tx + tw * 0.22, suelo), (tx, suelo - ta * 0.52)], fill=(255, 255, 255, 255))
g.line([tx, suelo - ta, tx - tw * 0.16, suelo - ta * 1.14], fill=V, width=int(w * 0.008)); g.line([tx, suelo - ta, tx + tw * 0.16, suelo - ta * 1.14], fill=V, width=int(w * 0.008))
def estrella(x, y, r, puntas=4, dentro=0.38, giro=0):
    p = [(x + (r if i % 2 == 0 else r * dentro) * math.sin(giro + math.pi * i / puntas), y - (r if i % 2 == 0 else r * dentro) * math.cos(giro + math.pi * i / puntas)) for i in range(puntas * 2)]
    g.polygon(p, fill=V)
estrella(cx + R * 0.02, cy - R * 0.52, R * 0.17); estrella(cx - R * 0.42, cy - R * 0.4, R * 0.06); estrella(cx + R * 0.44, cy - R * 0.34, R * 0.07)
for i, (dx, a) in enumerate([(-0.1, 0.16), (0.0, 0.24), (0.1, 0.16)]):               # la hoguera, bajo el suelo de la tienda
    x = cx + R * dx; y = suelo + R * 0.3
    g.polygon([(x - R * 0.05, y), (x + R * 0.05, y), (x, y - R * a)], fill=V)
g.line([cx - R * 0.17, suelo + R * 0.3, cx + R * 0.17, suelo + R * 0.36], fill=V, width=int(w * 0.012)); g.line([cx - R * 0.17, suelo + R * 0.36, cx + R * 0.17, suelo + R * 0.3], fill=V, width=int(w * 0.012))
im = im.resize((W, H), Image.LANCZOS).convert('RGB')
if len(sys.argv) > 3: im.save(sys.argv[3])
buf = io.BytesIO(); im.save(buf, 'PNG'); png = buf.getvalue(); png += b'\x00' * (-len(png) % 4)

# ── se cambia el trozo del binario y se corren los que van detrás ──
viejo = lon + (-lon % 4); delta = len(png) - viejo
B2 = B[:off] + png + B[off + viejo:]
for v in J['bufferViews']:
    if v is not bv and v.get('byteOffset', 0) >= off + lon: v['byteOffset'] = v['byteOffset'] + delta
bv['byteLength'] = len(png); J['buffers'][0]['byteLength'] = len(B2); J['images'][k]['name'] = 'Insignia_campamento'
j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).replace('Flor_de_lis_scout', 'Insignia_campamento').replace('"name":"Flor_de_lis"', '"name":"Insignia"').encode('utf-8'); j += b' ' * (-len(j) % 4); B2 += b'\x00' * (-len(B2) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(B2)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(B2)) + b'BIN\x00' + B2
open(dst, 'wb').write(out); print('OK', dst, len(out), 'imagen', W, H, 'antes', lon, 'ahora', len(png))
