"""v64 · Prepara el GLB de Celes para publicarlo: la esfera de la que sale el mono pasa a ser una cápsula propia del juego.
Solo toca el JSON del GLB (nombres, colores de los tres materiales que usa únicamente la esfera y el botón central, que se
quita); la geometría, el esqueleto y las 100 pistas de la animación quedan como vienen (van por índice de nodo).
Uso: python3 -I tools/esfera64.py <entrada.glb> <salida.glb>"""
import json, struct, sys

src, dst = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read()
assert d[:4] == b'glTF'
n = struct.unpack('<I', d[12:16])[0]; assert d[16:20] == b'JSON'
J = json.loads(d[20:20 + n]); resto = d[20 + n:]

for lista in (J['nodes'], J['meshes']):
    for x in lista:
        if x.get('name') == 'PokeBall': x['name'] = 'Esfera'
COL = {'Esmalte_cereza': ('Esmalte_tapa', [0.007, 0.188, 0.223, 1.0]),    # tapa: verde azulado
       'Marfil': ('Esmalte_base', [0.020, 0.040, 0.120, 1.0]),            # base: azul noche
       'Junta': ('Junta', [0.800, 0.520, 0.100, 1.0])}                    # aro: dorado, como los bordes de las cartas
for m in J['materials']:
    if m['name'] in COL:
        m['name'], m['pbrMetallicRoughness']['baseColorFactor'] = COL[m['name']]
acero = [i for i, m in enumerate(J['materials']) if m['name'] == 'Acero'][0]
for m in J['meshes']:
    if m['name'] == 'Esfera':
        antes = len(m['primitives']); m['primitives'] = [p for p in m['primitives'] if p['material'] != acero]; assert len(m['primitives']) == antes - 1

j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode('utf-8'); j += b' ' * (-len(j) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + len(resto)) + struct.pack('<I', len(j)) + b'JSON' + j + resto
open(dst, 'wb').write(out); print('OK', dst, len(out))
