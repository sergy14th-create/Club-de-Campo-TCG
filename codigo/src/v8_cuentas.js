// ══════════════ v8 · CUENTAS DE JUGADOR ══════════════
// Usuario y contraseña (la contraseña nunca se guarda: solo su huella PBKDF2-SHA-256 con sal) y acceso con Google
// (Google Identity Services). Cada cuenta tiene su colección, sus puntos, sus mazos y su progreso del modo historia.
// Hoy las cuentas viven en este dispositivo; con el servidor del modo en línea pasarán a la nube.
const CUENTAS_KEY = 'cdc_cuentas';
const GOOGLE_CLIENT_ID = '';   // ID de cliente OAuth de Google (también se puede pegar en la pantalla de acceso › «Configurar el acceso con Google»)
const PBKDF2_ITER = 150000;

const CUENTAS = (function () {
  try { const d = JSON.parse(localStorage.getItem(CUENTAS_KEY) || 'null'); if (d && d.v === 1) return d; } catch (e) { }
  return { v: 1, cuentas: {}, sesion: null };
})();
function cuentasGuardar() { try { localStorage.setItem(CUENTAS_KEY, JSON.stringify(CUENTAS)); } catch (e) { } }
function cuentaActual() { return CUENTAS.sesion && CUENTAS.sesion !== 'invitado' ? CUENTAS.cuentas[CUENTAS.sesion] || null : null; }
function esInvitado() { return CUENTAS.sesion === 'invitado'; }
function claveColeccion(id) { return id && id !== 'invitado' ? 'cdc_col_' + id : 'cdc_coleccion'; }
function nombreJugador() { const c = cuentaActual(); return c ? (c.nombre || c.usuario) : 'Invitado'; }

const _b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const _deb64 = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
async function _huella(pass, sal, iter) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return _b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: _deb64(sal), iterations: iter, hash: 'SHA-256' }, k, 256));
}
function _iguales(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function _buscarUsuario(u) { u = (u || '').trim().toLowerCase(); return Object.values(CUENTAS.cuentas).find(c => c.usuario === u) || null; }
function _nuevoId() { const a = new Uint8Array(8); crypto.getRandomValues(a); return 'u' + [...a].map(x => x.toString(16).padStart(2, '0')).join(''); }

async function crearCuenta({ usuario, nombre, pass, pass2, traerInvitado }) {
  usuario = (usuario || '').trim().toLowerCase(); nombre = (nombre || '').trim();
  if (!/^[a-z0-9._ñ-]{3,20}$/.test(usuario)) throw new Error('El usuario debe tener de 3 a 20 letras, números, puntos o guiones, sin espacios.');
  if (_buscarUsuario(usuario)) throw new Error('Ese nombre de usuario ya existe en este dispositivo.');
  if ((pass || '').length < 6) throw new Error('La contraseña tiene que tener al menos 6 caracteres.');
  if (pass !== pass2) throw new Error('Las dos contraseñas no coinciden.');
  const sal = _b64(crypto.getRandomValues(new Uint8Array(16)));
  const c = { id: _nuevoId(), usuario, nombre: nombre || usuario, sal, iter: PBKDF2_ITER, huella: await _huella(pass, sal, PBKDF2_ITER), google: null, creada: Date.now(), ultima: Date.now() };
  CUENTAS.cuentas[c.id] = c;
  if (traerInvitado) { try { const g = localStorage.getItem('cdc_coleccion'); if (g) localStorage.setItem(claveColeccion(c.id), g); } catch (e) { } }
  _iniciarSesion(c.id); return c;
}
async function entrarConPass(usuario, pass) {
  const c = _buscarUsuario(usuario);
  if (!c || !c.huella) { await _huella(pass || 'x', 'AAAAAAAAAAAAAAAAAAAAAA==', 2000); throw new Error(c ? 'Esta cuenta entra con Google. Usa el botón de Google o ponle una contraseña desde Mi cuenta.' : 'Usuario o contraseña incorrectos.'); }
  if (!_iguales(await _huella(pass || '', c.sal, c.iter), c.huella)) throw new Error('Usuario o contraseña incorrectos.');
  _iniciarSesion(c.id); return c;
}
function _iniciarSesion(id) {
  CUENTAS.sesion = id; if (CUENTAS.cuentas[id]) CUENTAS.cuentas[id].ultima = Date.now();
  cuentasGuardar(); colCargar(claveColeccion(id));
}
function entrarInvitado() { CUENTAS.sesion = 'invitado'; cuentasGuardar(); colCargar(claveColeccion(null)); }
function cerrarSesion() {
  CUENTAS.sesion = null; cuentasGuardar(); colCargar(claveColeccion(null));
  try { if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect(); } catch (e) { }
}
async function cambiarPass(actual, nueva, nueva2) {
  const c = cuentaActual(); if (!c) throw new Error('No has iniciado sesión.');
  if (c.huella && !_iguales(await _huella(actual || '', c.sal, c.iter), c.huella)) throw new Error('La contraseña actual no es correcta.');
  if ((nueva || '').length < 6) throw new Error('La nueva contraseña tiene que tener al menos 6 caracteres.');
  if (nueva !== nueva2) throw new Error('Las dos contraseñas nuevas no coinciden.');
  c.sal = _b64(crypto.getRandomValues(new Uint8Array(16))); c.iter = PBKDF2_ITER; c.huella = await _huella(nueva, c.sal, c.iter); cuentasGuardar();
}
function borrarCuenta() {
  const c = cuentaActual(); if (!c) return;
  delete CUENTAS.cuentas[c.id]; try { localStorage.removeItem(claveColeccion(c.id)); } catch (e) { }
  cerrarSesion();
}

// ── Google Identity Services ──
function googleClientId() { return (localStorage.getItem('cdc_google_client_id') || GOOGLE_CLIENT_ID || '').trim(); }
function googlePosible() { return !!googleClientId() && /^https?:$/.test(location.protocol); }
function googleMotivo() {
  if (!googleClientId()) return 'Falta el ID de cliente de Google del juego.';
  if (!/^https?:$/.test(location.protocol)) return 'Google solo deja entrar cuando el juego se abre desde una web (https), no como archivo.';
  return '';
}
let _gisCargado = null;
function _cargarGIS() {
  if (_gisCargado) return _gisCargado;
  _gisCargado = new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.id) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = () => res(); s.onerror = () => { _gisCargado = null; rej(new Error('No se ha podido cargar Google. ¿Hay conexión?')); };
    document.head.appendChild(s);
  });
  return _gisCargado;
}
async function pintarBotonGoogle(el, modo = 'entrar') {
  if (!el) return;
  if (!googlePosible()) { el.innerHTML = `<button class="m8-gbtn off" disabled>${_GLOGO}Continuar con Google</button><small class="m8-gnota">${esc(googleMotivo())}</small>`; return; }
  el.innerHTML = '<small class="m8-gnota">Cargando Google…</small>';
  try {
    await _cargarGIS();
    google.accounts.id.initialize({ client_id: googleClientId(), callback: r => _respuestaGoogle(r && r.credential), ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true });
    el.innerHTML = '';
    CUENTA8.vincular = modo === 'vincular';
    google.accounts.id.renderButton(el, { theme: 'filled_blue', size: 'large', shape: 'pill', text: modo === 'vincular' ? 'continue_with' : 'signin_with', locale: 'es', width: Math.min(320, el.clientWidth || 300) });
  } catch (e) { el.innerHTML = `<small class="m8-gnota">${esc(e.message)}</small>`; }
}
// La credencial de Google es un JWT firmado. Aquí solo se lee su contenido; cuando haya servidor, el servidor
// tiene que comprobar la firma con las claves públicas de Google antes de fiarse de él.
function _leerJWT(t) {
  const p = (t || '').split('.')[1]; if (!p) return null;
  try { return JSON.parse(decodeURIComponent(escape(atob(p.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((p.length + 3) % 4))))); } catch (e) { return null; }
}
function _respuestaGoogle(token) {
  const d = _leerJWT(token);
  if (!d || !d.sub || (d.aud && d.aud !== googleClientId())) { M7.aviso('Google no ha devuelto una cuenta válida'); return; }
  const g = { sub: d.sub, email: d.email || '', nombre: d.name || d.given_name || '', foto: d.picture || '' };
  const ya = Object.values(CUENTAS.cuentas).find(c => c.google && c.google.sub === g.sub);
  if (CUENTA8.vincular && cuentaActual()) {
    if (ya && ya.id !== cuentaActual().id) { M7.aviso('Esa cuenta de Google ya está vinculada a otro usuario'); return; }
    cuentaActual().google = g; cuentasGuardar(); M7.aviso('Cuenta de Google vinculada'); M7.pinta(); return;
  }
  if (ya) { _iniciarSesion(ya.id); }
  else {
    let base = (g.email.split('@')[0] || 'jugador').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 16) || 'jugador', u = base, k = 2;
    while (_buscarUsuario(u)) u = base + (k++);
    const c = { id: _nuevoId(), usuario: u, nombre: g.nombre || u, sal: null, iter: 0, huella: null, google: g, creada: Date.now(), ultima: Date.now() };
    CUENTAS.cuentas[c.id] = c; _iniciarSesion(c.id);
  }
  M7.aviso(`¡Hola, ${nombreJugador()}!`); M7.abrir();
}
function desvincularGoogle() { const c = cuentaActual(); if (!c) return; if (!c.huella) { M7.aviso('Ponle antes una contraseña: si no, no podrías volver a entrar'); return; } c.google = null; cuentasGuardar(); M7.pinta(); }
const _GLOGO = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-3.9 7-9.7 7-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

// ── Arranque: si hay sesión se entra directo al menú; si no, la pantalla de acceso ──
const CUENTA8 = {
  vincular: false,
  arranque() {
    if (CUENTAS.sesion === 'invitado') colCargar(claveColeccion(null));
    else if (cuentaActual()) colCargar(claveColeccion(CUENTAS.sesion));
    else { CUENTAS.sesion = null; M7.abrirAcceso(); return; }
    M7.abrir();
  },
};
window.CUENTA8 = CUENTA8;
