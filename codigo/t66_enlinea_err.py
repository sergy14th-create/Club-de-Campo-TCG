"""v24.1 · «En línea» con la configuración real metida en el juego y avisos claros si falta un paso de Firebase
(con un Firebase de mentira que falla a propósito). Uso: python3 t24_enlinea_err.py"""
import json
from playwright.sync_api import sync_playwright
from harness import open_page
BASE = r"""
(function () {
  const MODO = '%s';
  const err = (code, message) => Object.assign(new Error(message || code), { code });
  const ref = path => ({
    on(ev, cb, ecb) { if (path === '.info/connected') setTimeout(() => cb({ val: () => true }), 30); else if (path === '.info/serverTimeOffset') cb({ val: () => 0 });
      else if (path === 'presencia') setTimeout(() => MODO === 'reglas' ? ecb && ecb(err('PERMISSION_DENIED', 'permission_denied at /presencia: Client doesn\'t have permission to access the desired data.')) : cb({ val: () => ({}) }), 40); },
    onDisconnect() { return { remove: async () => { if (MODO === 'reglas') throw err('PERMISSION_DENIED', 'PERMISSION_DENIED: Permission denied'); } }; },
    set: async v => { }, update: async v => { },
  });
  const db = { ref };
  window.firebase = { apps: [], initializeApp(cfg, name) { window.__cfgUsada = cfg; const app = { name, auth: () => ({ currentUser: null,
      signInAnonymously: async () => { if (MODO === 'anonimo') throw err('auth/admin-restricted-operation', 'Firebase: Error (auth/admin-restricted-operation).'); return { user: { uid: 'yo1' } }; } }), database: () => db }; this.apps.push(app); return app; },
    database: Object.assign(() => db, { ServerValue: { TIMESTAMP: { '.sv': 'timestamp' } } }), auth: () => ({}) };
})();
"""
res = {}
with sync_playwright() as p:
    for modo, clave in (('anonimo', 'Anónimo'), ('reglas', 'Reglas')):
        b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?seed=11', 844, 390, True)
        page.add_init_script(BASE % modo)
        page.reload(timeout=240000); page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.evaluate("()=>{ M7.invitado(); COL.bienvenida = true; closePoster(); M7.ir('inicio'); }")
        page.wait_for_function("()=>{ const c=document.querySelector('.m24-el'); return c && /Sin conexión/.test(c.innerText); }", timeout=15000, polling=200)
        page.evaluate("()=>document.querySelector('.m24-el').click()"); page.wait_for_timeout(300)
        panel = page.evaluate("()=>document.getElementById('el24').innerText.replace(/\\s+/g,' ')")
        cfg = page.evaluate("()=>window.__cfgUsada")
        if modo == 'reglas': page.screenshot(path='/tmp/v23/sc/el24_error.png')
        res[modo] = {'ok': clave in panel and cfg['projectId'] == 'club-de-campo-1e175'
                     and cfg['databaseURL'] == 'https://club-de-campo-1e175-default-rtdb.europe-west1.firebasedatabase.app',
                     'panel': panel[:200], 'errores': [l[:160] for l in logs if 'PAGEERROR' in l][:3]}
        b.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
print('TODO OK' if all(v['ok'] for v in res.values()) else 'FALLA')
