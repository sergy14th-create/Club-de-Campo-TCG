"""v19: tapetes y fundas del PP, PSOE y Vox, y el tapete de España: texturas, vistas previas y en la mesa."""
import json, sys, base64
from playwright.sync_api import sync_playwright
from harness import open_page
HTML = sys.argv[1] if len(sys.argv) > 1 else 'club_de_campo_v20.html'
OUT = '/tmp/v19/shots'
R = {}
def guarda(page, js, path):
    d = page.evaluate(js); open(path, 'wb').write(base64.b64decode(d.split(',')[1]))
with sync_playwright() as p:
    b, page, logs = open_page(p, HTML + '?seed=7', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); ['ta_pp','ta_psoe','ta_vox','ta_espana','fu_pp','fu_psoe','fu_vox'].forEach(id=>COL.premios.comprados.push(id)); }")
    page.wait_for_timeout(600)
    R['premios'] = page.evaluate("()=>['ta_pp','ta_psoe','ta_vox','ta_espana','fu_pp','fu_psoe','fu_vox','esc_lucky','esc_plaza'].map(id=>[id, PREMIO[id].nombre, PREMIO[id].precio, premioCondTxt(PREMIO[id], true)])")
    # fundas: normal y de Personaje
    guarda(page, """()=>{ const c = document.createElement('canvas'); c.width = 6*270; c.height = 380; const x = c.getContext('2d'); x.fillStyle='#333'; x.fillRect(0,0,c.width,c.height);
      ['pp','psoe','vox'].forEach((k,i)=>['azul','rojo'].forEach((v,j)=>{ x.drawImage(fundaCanvas(k, 256, 358, v), (i*2+j)*270+7, 11); })); return c.toDataURL('image/png'); }""", f'{OUT}/fundas.png')
    # tapetes: la textura entera (con una partida de 4 para las marcas)
    page.evaluate("()=>partidaIA({rivales:['Zurdo','Alex','Kike'], escenario:'terraza', yo:'Sergy', mazo:60})"); page.wait_for_timeout(1500)
    page.evaluate("()=>{ IA8.ocupado = true; closePoster(); }")
    for k in ['pp', 'psoe', 'vox', 'espana']:
        page.evaluate(f"()=>{{ COL.premios.usar.tapete = '{k}'; aplicarTapete(); }}"); page.wait_for_timeout(1500)
        guarda(page, "()=>{ const t = feltTexture(G.players.length); return t.image.toDataURL('image/jpeg', 0.85); }", f'{OUT}/tex_{k}.jpg')
        page.evaluate("()=>closePoster()"); page.wait_for_timeout(300)
        page.screenshot(path=f'{OUT}/mesa_{k}.png')
    guarda(page, "()=>{ const c = document.createElement('canvas'); c.width = 4*250; c.height = 170; const x = c.getContext('2d'); let n = 0; const ps = ['pp','psoe','vox','espana'].map(k=>{ const i = new Image(); i.src = tapetePreview(k); return i; }); return new Promise(r=>setTimeout(()=>{ ps.forEach((i,j)=>x.drawImage(i, j*250, 5)); r(c.toDataURL('image/png')); }, 300)); }", f'{OUT}/tap_prev.png')
    R['errores'] = [l[:300] for l in logs if 'PAGEERROR' in l or '[error]' in l][:10]
    b.close()
print(json.dumps(R, indent=1, ensure_ascii=False))
