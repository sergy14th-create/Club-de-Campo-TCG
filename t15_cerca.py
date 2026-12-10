"""v15: primeros planos (cámara aparte) del borde de la mesa con lava y del tapete de neón."""
import json, sys, os, base64
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v15_capturas/'; os.makedirs(C, exist_ok=True)
FOTO = """([px,py,pz,tx,ty,tz,fov]) => { const c = new THREE.PerspectiveCamera(fov, 1200/760, 0.05, 80); c.position.set(px,py,pz); c.lookAt(tx,ty,tz); renderer.render(scene, c); return renderer.domElement.toDataURL('image/png'); }"""
def foto(page, nombre, args):
    u = page.evaluate(FOTO, args); open(C + nombre, 'wb').write(base64.b64decode(u.split(',')[1]))
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v15.html?seed=12', 1200, 760)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); COL.puntos = 99999; PREMIOS.filter(x=>x.tipo==='tapete').forEach(x=>comprarPremio(x.id)); M7.cerrar(); showSetup(); selectNJ(4); showNamesSetup(); }")
    page.wait_for_timeout(300); page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500)
    page.evaluate("()=>{ closePoster(); INTRO8.on=false; COL.premios.usar.tapete = 'fuego'; aplicarTapete(); }"); page.wait_for_timeout(2500)
    R['T'] = page.evaluate("()=>[TABLE_TOP, FLOOR_Y]")
    # se para el bucle propio y se avanza a mano
    page.evaluate("()=>{ VFX15.g.parent.remove(VFX15.g); boardG.add(VFX15.g); window._t = performance.now()/1000; window._av = (n, dt=0.05) => { for (let i = 0; i < n; i++) { _t += dt; _paso15(dt, _t); } }; }")
    page.evaluate("()=>{ VFX15.chorros.forEach(c => { c.t0 = c.dur * 0.55; }); _av(1); }")
    a = page.evaluate("()=>{ const f = VFX15.chorros[0].fin; return Math.atan2(f.x, f.z); }")
    import math
    T, F = R['T']
    def vista(nombre, ang, dist=6.4, alto=0.5, mira=-0.3, fov=40):
        px, pz = math.sin(ang) * dist, math.cos(ang) * dist; tx, tz = math.sin(ang) * 4.9, math.cos(ang) * 4.9
        foto(page, nombre, [px + math.cos(ang) * 0.9, T + alto, pz - math.sin(ang) * 0.9, tx, T + mira, tz, fov])
    vista('30_lava_avanza.png', a)
    page.evaluate("()=>{ VFX15.chorros.forEach(c => { c.t0 = c.dur; c.fase = 0.7; }); _av(1); }"); vista('31_lava_gota_cuelga.png', a)
    page.evaluate("()=>_av(8)"); vista('32_lava_gota_estira.png', a)
    page.evaluate("()=>_av(5)"); R['gotas_tras'] = page.evaluate("()=>[VFX15.gotas.length, VFX15.charcos.length]"); vista('33_lava_cae.png', a, alto=-0.4, mira=-1.0)
    page.evaluate("()=>_av(60)"); R['gotas_luego'] = page.evaluate("()=>[VFX15.gotas.length, VFX15.charcos.length]"); vista('34_lava_charcos.png', a, dist=7.4, alto=0.2, mira=-1.6, fov=46)
    foto(page, '35_lava_mesa_alta.png', [0, T + 7.5, 9.5, 0, T - 0.5, 0, 45])
    # el dibujado, de cerca
    page.evaluate("()=>{ COL.premios.usar.tapete = 'pintado'; aplicarTapete(); }"); page.wait_for_timeout(2500)
    foto(page, '37_pintado_cerca.png', [0.4, T + 4.2, 4.2, -0.2, T, 0.2, 48])
    # neón: tres instantes seguidos para ver los cometas girar
    page.evaluate("()=>{ COL.premios.usar.tapete = 'futuro'; aplicarTapete(); }"); page.wait_for_timeout(2500)
    for i, tt in enumerate([0, 1.2, 2.4]):
        page.evaluate(f"()=>{{ VFX15.mats.forEach(m => m.uniforms.uT.value = 100 + {tt}); }}")
        foto(page, f'36_neon_{i}.png', [0, T + 6.5, 6.8, 0, T, 0.3, 50])
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
