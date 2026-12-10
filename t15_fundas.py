"""v15: hoja con las 9 fundas nuevas (azul y roja), la vista previa de Premios, la vitrina y las fundas en la mesa."""
import json, sys, os, base64
from playwright.sync_api import sync_playwright
from harness import open_page
R = {}; C = 'v15_capturas/'; os.makedirs(C, exist_ok=True)
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v15.html?seed=12', 1200, 760)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.wait_for_timeout(1500)
    R['fundas'] = page.evaluate("()=>Object.keys(FUNDAS15).map(k=>[k, PREMIO['fu_'+k] && PREMIO['fu_'+k].precio, premioCondTxt(PREMIO['fu_'+k], true)])")
    u = page.evaluate("""()=>{ const ks = Object.keys(FUNDAS15), W = 256, H = 358, cv = document.createElement('canvas'); cv.width = ks.length * (W + 16) + 16; cv.height = 2 * (H + 46) + 16; const x = cv.getContext('2d');
      x.fillStyle = '#2a2420'; x.fillRect(0, 0, cv.width, cv.height); x.font = '600 15px Georgia'; x.fillStyle = '#f0d48a'; x.textAlign = 'center';
      ks.forEach((k, i) => ['azul', 'rojo'].forEach((v, j) => { const c = fundaCanvas(k, 512, 716, v); x.drawImage(c, 16 + i * (W + 16), 16 + j * (H + 46), W, H); x.fillText(FUNDAS15[k].nombre.replace('Funda ', '') + ' · ' + v, 16 + i * (W + 16) + W / 2, 16 + j * (H + 46) + H + 24); }));
      return cv.toDataURL('image/jpeg', 0.9); }""")
    open(C + '40_fundas_hoja.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    for k in ['roida', 'futuro', 'pop80', 'princesa']:
        u = page.evaluate(f"()=>fundaCanvas('{k}', 512, 716, 'rojo').toDataURL('image/png')"); open(C + f'41_funda_{k}_roja.png', 'wb').write(base64.b64decode(u.split(',')[1]))
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.abrir(); COL.puntos = 99999; ['fu_scout','fu_magica'].forEach(id=>comprarPremio(id)); }"); page.wait_for_timeout(500)
    page.evaluate("()=>{ M7.tabP='funda'; M7.ir('premios'); }"); page.wait_for_timeout(3500); page.screenshot(path=C + '42_premios_fundas.png')
    page.evaluate("()=>{ M13.ver('fu_barca'); }"); page.wait_for_timeout(4500); page.screenshot(path=C + '43_vitrina_azulgrana.png')
    page.evaluate("()=>M13.cerrar()"); page.wait_for_timeout(600)
    page.evaluate("()=>{ M13.ver('fu_magica'); }"); page.wait_for_timeout(4500); page.screenshot(path=C + '44_vitrina_magica.png')
    page.evaluate("()=>M13.cerrar()"); page.wait_for_timeout(600)
    # en la mesa
    page.evaluate("()=>{ usarPremio('fu_scout'); M7.cerrar(); showSetup(); selectNJ(4); showNamesSetup(); }"); page.wait_for_timeout(300)
    page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(1500)
    page.evaluate("()=>{ closePoster(); INTRO8.on=false; }"); page.wait_for_timeout(2500); page.screenshot(path=C + '45_mesa_funda_scout.png')
    R['fundaActual'] = page.evaluate("()=>fundaActual()")
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
