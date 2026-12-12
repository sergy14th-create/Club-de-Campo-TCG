"""Prueba real de la actualización automática: sirve la web en localhost, la abre, publica una «versión nueva» y comprueba
que la página se recarga sola con la nueva (y que si estás jugando sale el aviso en vez de recargar)."""
import sys, subprocess, time, re, json
from pathlib import Path
from playwright.sync_api import sync_playwright
SITE = Path(sys.argv[1])
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'], cwd=SITE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
def publica(n):
    sw = (SITE / 'sw.js').read_text(); sw = re.sub(r"club-de-campo-v\d+[a-z]*", f"club-de-campo-v17{n}", sw); (SITE / 'sw.js').write_text(sw)
    ix = (SITE / 'index.html').read_text(encoding='utf-8'); ix = re.sub(r'<title>Club de Campo · v\d+[a-z]*</title>', f'<title>Club de Campo · v27{n}</title>', ix, count=1); (SITE / 'index.html').write_text(ix, encoding='utf-8')
res = {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
        ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='allow')
        pg = ctx.new_page(); logs = []
        pg.on('pageerror', lambda e: logs.append(str(e)))
        pg.goto('http://localhost:8765/index.html', timeout=240000)
        pg.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        pg.wait_for_function("navigator.serviceWorker.controller !== null", timeout=120000, polling=500)
        t0 = pg.title(); pg.wait_for_timeout(1500)
        res['instala'] = {'ok': t0.endswith('v27') and pg.title() == t0, 'titulo': t0}   # la primera instalación no recarga
        # versión nueva publicada, en el menú: se recarga sola
        publica('b')
        pg.evaluate("()=>navigator.serviceWorker.getRegistration().then(r=>r.update())")
        pg.wait_for_function("document.title.endsWith('v27b')", timeout=180000, polling=500)
        pg.wait_for_function("!document.getElementById('loader')", timeout=240000, polling=500)
        res['recarga_sola'] = {'ok': True, 'titulo': pg.title()}
        # otra versión mientras se juega: aviso, sin recargar
        pg.wait_for_function("navigator.serviceWorker.controller !== null", timeout=120000, polling=500)
        pg.evaluate("()=>{ M7.invitado(); COL.bienvenida=true; closePoster(); partidaIA({ rivales:['Lele'], yo:'Sergy', mazo:70 }); }")
        pg.wait_for_function("G && G.players && G.players.length", timeout=60000, polling=300)
        publica('c')
        pg.evaluate("()=>navigator.serviceWorker.getRegistration().then(r=>r.update())")
        pg.wait_for_function("document.getElementById('v27-nueva')", timeout=180000, polling=500)
        res['aviso_en_partida'] = {'ok': pg.title().endswith('v27b'), 'titulo': pg.title(), 'texto': pg.evaluate("()=>document.getElementById('v27-nueva').innerText")}
        pg.screenshot(path='/tmp/v27/aviso.png')
        res['errores'] = {'ok': not logs, 'e': logs[:4]}
        b.close()
finally:
    srv.terminate()
for k, r in res.items(): print('OK ' if r.get('ok') else 'MAL', k, json.dumps({x: y for x, y in r.items() if x != 'ok'}, ensure_ascii=False)[:300])
print('MALOS', [k for k, r in res.items() if not r.get('ok')])
