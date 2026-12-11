// ══════════════ v17 · ENTRAR CON GOOGLE SIN PERDER LO QUE LLEVAS ══════════════
// · El juego trae de serie su ID de cliente de Google (lo pone la construcción desde codigo/google_client_id.txt);
//   se puede seguir cambiando en «Configurar el acceso con Google».
// · Si entras con Google cuando ibas como invitado, tu colección, tus ClubCamperas, tus premios y tu progreso pasan a tu
//   cuenta: si la cuenta es nueva, tal cual; si ya existía en este dispositivo, te pregunta si lo juntas.
// · No se toca la partida que tengas a medias: sigue guardada y puedes continuarla con tu cuenta.

const GOOGLE_CLIENT_ID17 = '__GOOGLE_CLIENT_ID17__';
googleClientId = function () { const v = (localStorage.getItem('cdc_google_client_id') || '').trim(); return v || (/^__/.test(GOOGLE_CLIENT_ID17) ? '' : GOOGLE_CLIENT_ID17) || GOOGLE_CLIENT_ID || ''; };
window.googleClientId = googleClientId;

function _hayProgreso17(c) {
  if (!c) return false;
  return !!((c.puntos || 0) > 0 || Object.values(c.cartas || {}).some(n => n > 0) || (c.stats && (c.stats.sobres || c.stats.ia || c.stats.prueba)) || (c.historia && Object.keys(c.historia.hechos || {}).length) || (c.premios && (c.premios.comprados || []).length));
}
// Junta lo del invitado (b) en la cuenta (a): cartas y puntos se suman, lo conseguido se une y lo elegido se queda como estaba
function juntarColecciones17(a, b) {
  a.cartas = a.cartas || {}; Object.entries(b.cartas || {}).forEach(([id, n]) => { if (n > 0) a.cartas[id] = (a.cartas[id] || 0) + n; });
  a.puntos = (a.puntos || 0) + (b.puntos || 0);
  a.stats = a.stats || {}; Object.entries(b.stats || {}).forEach(([k, v]) => { if (typeof v === 'number') a.stats[k] = (a.stats[k] || 0) + v; else if (a.stats[k] === undefined) a.stats[k] = v; });
  a.retos = Object.assign({}, b.retos || {}, a.retos || {});
  a.bienvenida = !!(a.bienvenida || b.bienvenida);
  if (b.premios) { a.premios = a.premios || { comprados: [], vistos: [], usar: {} }; ['comprados', 'vistos'].forEach(k => { a.premios[k] = [...new Set([...(a.premios[k] || []), ...(b.premios[k] || [])])]; }); }
  if (b.historia) { a.historia = a.historia || { hechos: {} }; a.historia.hechos = Object.assign({}, b.historia.hechos || {}, a.historia.hechos || {}); if (!a.historia.personajes && b.historia.personajes) a.historia.personajes = b.historia.personajes; }
  const ids = new Set((a.mazos || []).map(m => m.id)); a.mazos = (a.mazos || []).concat((b.mazos || []).map(m => ({ ...m, id: ids.has(m.id) ? m.id + '_inv' : m.id, nombre: (m.nombre || 'Mazo') + ' (invitado)' })));
  if (b.especiales) a.especiales = Object.assign({}, b.especiales, a.especiales || {});
  if (b.trueques) { const T = a.trueques = a.trueques || {}; T.pendientes = (T.pendientes || []).concat(b.trueques.pendientes || []); T.usados = [...new Set([...(T.usados || []), ...(b.trueques.usados || [])])]; T.historial = (T.historial || []).concat(b.trueques.historial || []).sort((x, y) => y.t - x.t).slice(0, 30); }
  Object.keys(b).forEach(k => { if (a[k] === undefined) a[k] = b[k]; });
  return a;
}
function _pasarInvitado17(destId, juntar) {
  const inv = _colLeer(claveColeccion(null)), clave = claveColeccion(destId);
  const dest = juntar ? juntarColecciones17(_colLeer(clave), inv) : inv;
  localStorage.setItem(clave, JSON.stringify(dest));
  localStorage.removeItem(claveColeccion(null));   // ya está en la cuenta: así no se puede pasar dos veces
}
function _entra17(id, txt) {
  _iniciarSesion(id);
  M7.aviso(txt || `¡Hola, ${nombreJugador()}!`); M7.abrir();
}
_respuestaGoogle = function (token) {
  const d = _leerJWT(token);
  if (!d || !d.sub || (d.aud && d.aud !== googleClientId())) { M7.aviso('Google no ha devuelto una cuenta válida'); return; }
  const g = { sub: d.sub, email: d.email || '', nombre: d.name || d.given_name || '', foto: d.picture || '' };
  const ya = Object.values(CUENTAS.cuentas).find(c => c.google && c.google.sub === g.sub);
  if (CUENTA8.vincular && cuentaActual()) {
    if (ya && ya.id !== cuentaActual().id) { M7.aviso('Esa cuenta de Google ya está vinculada a otro usuario'); return; }
    cuentaActual().google = g; cuentasGuardar(); M7.aviso('Cuenta de Google vinculada'); M7.pinta(); return;
  }
  // ¿lleva algo como invitado? (lo que hay cargado ahora mismo es lo del invitado)
  const desdeInv = !cuentaActual(); if (desdeInv) colGuardar();
  const trae = desdeInv && _hayProgreso17(_colLeer(claveColeccion(null)));
  if (ya) {
    if (ya.google) Object.assign(ya.google, g);
    if (!trae) return _entra17(ya.id);
    const nom = esc(ya.nombre || ya.usuario);
    openPoster(`<div class="pk">Entrar con Google</div><h2>¡Hola de nuevo, ${nom}!</h2>
      <p>Como invitado llevas cartas, ClubCamperas o progreso. ¿Lo juntamos con tu cuenta?</p>
      <p class="pnote">Se suman las cartas y las ClubCamperas, y se junta todo lo que hayas conseguido. Lo de invitado deja de estar aparte.</p>
      <button class="btn g big" onclick="closePoster();_pasarInvitado17('${ya.id}',true);_entra17('${ya.id}','Hecho: lo de invitado ya está en tu cuenta')">Sí, juntarlo</button>
      <button class="btn" onclick="closePoster();_entra17('${ya.id}')">No, entrar sin juntarlo</button>`);
    return;
  }
  let base = (g.email.split('@')[0] || 'jugador').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 16) || 'jugador', u = base, k = 2;
  while (_buscarUsuario(u)) u = base + (k++);
  const c = { id: _nuevoId(), usuario: u, nombre: g.nombre || u, sal: null, iter: 0, huella: null, google: g, creada: Date.now(), ultima: Date.now() };
  CUENTAS.cuentas[c.id] = c; cuentasGuardar();
  if (trae) _pasarInvitado17(c.id, false);
  _entra17(c.id, trae ? `¡Hola, ${c.nombre}! Todo lo que llevabas ya está en tu cuenta` : null);
};
window._respuestaGoogle = _respuestaGoogle;

// Invitado › Mi cuenta: también se puede entrar con Google desde ahí, quedándose con todo
M7.p_cuenta = (o => function () {
  const h = o.apply(this, arguments);
  if (cuentaActual()) return h;
  return h + `<div class="m7-sec"><h2>Entrar con Google</h2><p class="m7-p">Entra con tu cuenta de Google y <b>te quedas con todo lo que llevas</b>: cartas, ClubCamperas, premios y la partida que tengas a medias.</p>
    <div id="m8google" class="m8-google"></div>${this.ajusteGoogle()}</div>`;
})(M7.p_cuenta);
M7.p_acceso = (o => function () {
  return o.apply(this, arguments).replace('<div id="m8google" class="m8-google"></div>', `<div id="m8google" class="m8-google"></div>${_hayProgreso17(_colLeer(claveColeccion(null))) ? '<p class="m17-gnota">Si entras con Google, lo que llevas como invitado pasa a tu cuenta.</p>' : ''}`);
})(M7.p_acceso);
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  const p = this.pila[this.pila.length - 1];
  if (p === 'cuenta' && !cuentaActual()) pintarBotonGoogle(document.getElementById('m8google'), 'entrar');
  return r;
})(M7.pinta);
Object.assign(window, { juntarColecciones17, _pasarInvitado17, _entra17 });
