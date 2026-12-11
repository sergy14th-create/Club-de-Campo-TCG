"""v22 · Entrar con Google de serie: el ID de cliente viene en el juego y no hay nada que configurar.
Sirve la web en local (Google solo funciona por http/https) y sustituye el script de Google por uno falso
que apunta con qué client_id se inicializa.  Uso: python3 t22_google.py  (con la web en http://localhost:8765)"""
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from playwright.sync_api import sync_playwright
import harness
GID = (pathlib.Path(__file__).parent / 'google_client_id.txt').read_text().strip()
FALSO = """window.google={accounts:{id:{initialize:o=>{window.__gis=o.client_id;},renderButton:(el)=>{el.innerHTML='<div id="gbtn-falso">Iniciar sesión con Google</div>';}}}};"""
def ruta(r):
    u = r.request.url
    if 'accounts.google.com/gsi/client' in u: return r.fulfill(status=200, content_type='application/javascript', body=FALSO)
    if 'three' in u and u.endswith('.js'): return r.fulfill(status=200, content_type='application/javascript', body=harness.THREE)
    if 'fonts.g' in u: return r.fulfill(status=200, content_type='text/css', body='')
    return r.continue_()
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
    ctx = br.new_context(viewport={"width": 900, "height": 700}); page = ctx.new_page(); logs = []
    page.on("pageerror", lambda e: logs.append(str(e)))
    page.route("**/*", ruta)
    # un ID viejo pegado a mano en este dispositivo no debe estorbar
    page.add_init_script("try{localStorage.setItem('cdc_google_client_id','111-viejo.apps.googleusercontent.com')}catch(e){}")
    page.goto("http://localhost:8765/index.html", wait_until="load", timeout=240000)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.evaluate("()=>M7.abrirAcceso('entrar')")
    page.wait_for_function("!!document.getElementById('gbtn-falso')", timeout=20000)
    res['entrar'] = page.evaluate("""()=>({id: googleClientId(), gis: window.__gis, posible: googlePosible(),
        configurar: !!document.querySelector('#m7 .m8-adv, .m8-adv'), boton: !!document.getElementById('gbtn-falso')})""")
    page.screenshot(path='/tmp/v21/sc/acceso22.png')
    res['ok'] = res['entrar']['id'] == GID and res['entrar']['gis'] == GID and res['entrar']['posible'] and not res['entrar']['configurar'] and res['entrar']['boton']
    res['errores'] = logs[:5]
    br.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
