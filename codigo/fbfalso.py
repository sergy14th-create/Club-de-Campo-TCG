"""Firebase de mentira compartido entre varias páginas de Playwright (para probar el multijugador sin internet).
Cada página lleva un firebase «compat» mínimo (auth anónima + Realtime Database) que habla con un servidor en Python
a través de page.route: escribe con POST y lee el árbol entero cuando cambia (sondeo cada 60 ms).
Uso: srv = FBServer(); srv.conectar(page, 'uid1')  (antes de cargar el juego) ... srv.desconectar('uid1')"""
import json, time
from urllib.parse import urlparse, parse_qs

URL = 'https://fakefb.test/'
FB_JS = r"""
(function () {
  const UID = '__UID__', URL = 'https://fakefb.test/';
  window.__firebaseCfg24 = { apiKey: 'falsa', databaseURL: 'https://falso.firebaseio.com', projectId: 'falso' };
  let arbol = null, version = -1;
  const oyentes = [];
  const partes = p => String(p || '').split('/').filter(Boolean);
  const leer = path => { if (path === '.info/connected') return true; if (path === '.info/serverTimeOffset') return 0; let n = arbol; for (const k of partes(path)) { if (n === null || typeof n !== 'object') return null; n = n[k]; if (n === undefined) return null; } return n === undefined ? null : n; };
  const snap = (path, v) => ({ val: () => v === null || v === undefined ? null : JSON.parse(JSON.stringify(v)), exists: () => v !== null && v !== undefined, key: partes(path).pop() || null });
  function notificar() {
    if (arbol === null) return;
    oyentes.slice().forEach(o => { if (!oyentes.includes(o)) return; const v = leer(o.path), s = JSON.stringify(v); if (s !== o.ultimo) { o.ultimo = s; try { o.cb(snap(o.path, v)); } catch (e) { console.error('fb cb', e); } } });
  }
  function aplicar(j) { if (j && typeof j.v === 'number' && j.v > version) { version = j.v; arbol = j.t || {}; notificar(); } }
  const post = (q, b) => fetch(URL + q, { method: 'POST', body: JSON.stringify(Object.assign({ uid: UID }, b)) }).then(r => r.json());
  const enviar = ops => post('w', { ops }).then(aplicar);
  (async function sondeo() { while (true) { try { aplicar(await (await fetch(URL + 'r?v=' + version)).json()); } catch (e) { } await new Promise(r => setTimeout(r, 60)); } })();
  function ref(path) {
    path = partes(path).join('/');
    return {
      key: partes(path).pop() || null, toString: () => URL + path,
      child: p => ref(path + '/' + p),
      on(ev, cb) { oyentes.push({ path, cb, ultimo: undefined }); setTimeout(notificar, 5); return cb; },
      off(ev, cb) { for (let i = oyentes.length - 1; i >= 0; i--) if (oyentes[i].path === path && (!cb || oyentes[i].cb === cb)) oyentes.splice(i, 1); },
      once() { return fetch(URL + 'r?v=-1').then(r => r.json()).then(j => { aplicar(j); return snap(path, leer(path)); }); },
      set: v => enviar([{ p: path, v: v === undefined ? null : v }]),
      update: o => enviar(Object.entries(o).map(([k, v]) => ({ p: path + '/' + partes(k).join('/'), v: v === undefined ? null : v }))),
      remove: () => enviar([{ p: path, v: null }]),
      onDisconnect: () => ({ remove: () => post('od', { op: { p: path, v: null } }), set: v => post('od', { op: { p: path, v } }), update: v => post('od', { op: { p: path, v, m: 1 } }), cancel: () => Promise.resolve() }),
    };
  }
  const DB = { ref }, AUTH = { currentUser: null, async signInAnonymously() { AUTH.currentUser = { uid: UID }; return { user: AUTH.currentUser }; } };
  window.firebase = { apps: [], initializeApp(cfg, name) { const app = { name, auth: () => AUTH, database: () => DB }; this.apps.push(app); return app; },
    database: Object.assign(() => DB, { ServerValue: { TIMESTAMP: { '.sv': 'timestamp' } } }), auth: () => AUTH };
})();
"""


class FBServer:
    def __init__(self):
        self.t, self.v, self.od, self.escrituras, self.bytes = {}, 0, {}, 0, 0

    def _ts(self, x):
        if isinstance(x, dict):
            if x == {'.sv': 'timestamp'}: return int(time.time() * 1000)
            return {k: self._ts(v) for k, v in x.items()}
        return x

    def _poda(self, n):
        if not isinstance(n, dict): return n
        for k in list(n):
            n[k] = self._poda(n[k])
            if n[k] is None or n[k] == {}: del n[k]
        return n

    def poner(self, path, val, merge=False):
        ps = [p for p in path.split('/') if p]
        val = self._ts(val)
        if not ps: self.t = val if isinstance(val, dict) else {}; return
        n = self.t
        for k in ps[:-1]:
            if not isinstance(n.get(k), dict): n[k] = {}
            n = n[k]
        if merge and isinstance(val, dict) and isinstance(n.get(ps[-1]), dict): n[ps[-1]].update(val)
        elif val is None: n.pop(ps[-1], None)
        else: n[ps[-1]] = val
        self._poda(self.t)

    def leer(self, path):
        n = self.t
        for k in [p for p in path.split('/') if p]:
            if not isinstance(n, dict) or k not in n: return None
            n = n[k]
        return n

    def ruta(self, route):
        req = route.request
        u = urlparse(req.url)
        h = {'Access-Control-Allow-Origin': '*', 'content-type': 'application/json'}
        try:
            if u.path == '/w':
                self.bytes += len(req.post_data or '')
                b = json.loads(req.post_data or '{}')
                for op in b.get('ops', []): self.poner(op['p'], op['v'])
                self.v += 1; self.escrituras += 1
                return route.fulfill(status=200, headers=h, body=json.dumps({'v': self.v, 't': self.t}))
            if u.path == '/r':
                since = int((parse_qs(u.query).get('v') or ['-1'])[0])
                return route.fulfill(status=200, headers=h, body='{}' if since == self.v else json.dumps({'v': self.v, 't': self.t}))
            if u.path == '/od':
                b = json.loads(req.post_data or '{}')
                self.od.setdefault(b['uid'], []).append(b['op'])
                return route.fulfill(status=200, headers=h, body='{}')
        except Exception as e:
            return route.fulfill(status=500, headers=h, body=json.dumps({'error': str(e)}))
        return route.fulfill(status=404, headers=h, body='{}')

    def conectar(self, page, uid):
        page.add_init_script(FB_JS.replace('__UID__', uid))
        page.route(URL + '**', self.ruta)

    def desconectar(self, uid):
        for op in self.od.pop(uid, []): self.poner(op['p'], op.get('v'), merge=bool(op.get('m')))
        self.v += 1
