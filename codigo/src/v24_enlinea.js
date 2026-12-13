// ══════════════ v24 · QUIÉN ESTÁ EN LÍNEA (Firebase) ══════════════
// Cada móvil con el juego abierto apunta en Firebase «estoy conectado» (presencia/<uid>) y lo borra al cerrarse.
// En el menú principal se ve cuántos hay y, tocando, quiénes son. Las solicitudes de intercambio y de partida
// quedan preparadas para cuando exista el multijugador en línea.
// · La configuración (codigo/firebase_config.json) se mete al construir; sin ella, no se enseña nada.
// · Firebase: Realtime Database + inicio de sesión anónimo. Las reglas solo dejan a cada uno escribir lo suyo.
const FIREBASE24 = __FIREBASE_CONFIG24__;
const SDK24 = 'https://www.gstatic.com/firebasejs/10.12.2/';
const EL24 = { listo: false, iniciando: false, conectado: false, uid: null, db: null, ref: null, lista: [], error: null, desfase: 0, ultimo: '' };
const cfg24 = () => window.__firebaseCfg24 || FIREBASE24;
function _script24(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = () => rej(new Error('no se ha podido cargar Firebase')); document.head.appendChild(s); }); }
// Errores de Firebase dichos en cristiano (y qué paso de la consola falta)
function errorLegible24(e) {
  const t = String((e && (e.code || e.message)) || e || '').toLowerCase();
  if (/admin-restricted|operation-not-allowed/.test(t)) return 'falta activar el inicio de sesión «Anónimo» en Firebase → Authentication';
  if (/permission|denied/.test(t)) return 'faltan las reglas de «presencia» en Firebase → Realtime Database → Reglas';
  if (/api-key|invalid-api|api key/.test(t)) return 'la clave de Firebase no es válida';
  if (/network|no se ha podido cargar|failed to fetch|unavailable/.test(t)) return 'no hay conexión a internet o no carga Firebase';
  return (e && (e.code || e.message)) || String(e);
}
window.errorLegible24 = errorLegible24;
function estado24() { return G && G.players && G.players.length && !G.finished ? (G.modo === 'ia' ? 'jugando contra la IA' : 'jugando una partida') : 'en el menú'; }
function datos24() {
  let ti = ''; try { ti = tituloActual(); } catch (e) { }
  return { n: String(nombreJugador() || 'Invitado').slice(0, 40), ti: String(ti || '').slice(0, 40), e: estado24(), v: (typeof VERSION_JUEGO !== 'undefined' ? VERSION_JUEGO : 'v24'), t: firebase.database.ServerValue.TIMESTAMP };
}
async function iniciarEnLinea24() {
  const cfg = cfg24(); if (!cfg || EL24.listo || EL24.iniciando) return;
  if (!window.firebase && !/^https?:$/.test(location.protocol)) return;
  EL24.iniciando = true; EL24.error = null; pintaEnLinea24();
  try {
    if (!window.firebase || !firebase.database || !firebase.auth) { await _script24(SDK24 + 'firebase-app-compat.js'); await _script24(SDK24 + 'firebase-auth-compat.js'); await _script24(SDK24 + 'firebase-database-compat.js'); }
    const app = (firebase.apps || []).find(a => a.name === 'cdc') || firebase.initializeApp(cfg, 'cdc');
    const auth = app.auth(), db = app.database();
    const user = auth.currentUser || (await auth.signInAnonymously()).user;
    EL24.uid = user.uid; EL24.db = db; EL24.ref = db.ref('presencia/' + EL24.uid);
    db.ref('.info/serverTimeOffset').on('value', s => { EL24.desfase = s.val() || 0; });
    db.ref('.info/connected').on('value', s => {
      EL24.conectado = s.val() === true;
      if (EL24.conectado) EL24.ref.onDisconnect().remove().then(() => { EL24.ultimo = JSON.stringify([nombreJugador(), estado24()]); return EL24.ref.set(datos24()); }).catch(e => { EL24.error = errorLegible24(e); pintaEnLinea24(); });
      pintaEnLinea24();
    });
    db.ref('presencia').on('value', s => {
      const v = s.val() || {}, ahora = Date.now() + EL24.desfase;
      EL24.lista = Object.entries(v).map(([id, x]) => ({ id, ...x })).filter(x => !x.t || ahora - x.t < 12 * 60000)
        .sort((a, b) => (b.id === EL24.uid) - (a.id === EL24.uid) || String(a.n).localeCompare(String(b.n), 'es'));
      pintaEnLinea24();
    }, e => { EL24.error = errorLegible24(e); pintaEnLinea24(); });
    EL24.listo = true;
    // cada 4 minutos se dice «sigo aquí»; cada 15 s se actualiza el nombre o lo que se está haciendo si ha cambiado
    setInterval(() => { if (EL24.conectado) EL24.ref.update({ t: firebase.database.ServerValue.TIMESTAMP }).catch(() => { }); }, 4 * 60000);
    setInterval(() => { if (!EL24.conectado) return; const k = JSON.stringify([nombreJugador(), estado24()]); if (k !== EL24.ultimo) { EL24.ultimo = k; EL24.ref.set(datos24()).catch(() => { }); } }, 15000);
  } catch (e) { EL24.error = errorLegible24(e); console.warn('En línea:', e); }
  finally { EL24.iniciando = false; pintaEnLinea24(); }
}
window.EL24 = EL24; window.iniciarEnLinea24 = iniciarEnLinea24;

// ── En el menú principal: «🟢 N en línea» ──
const sinWeb24 = () => !window.firebase && !/^https?:$/.test(location.protocol);   // abierto como archivo: no puede conectar
function chipEnLinea24() {
  if (!cfg24() || sinWeb24()) return '';
  const ok = EL24.conectado && !EL24.error;
  const txt = ok ? `<b>${EL24.lista.length}</b> en línea` : EL24.error ? 'Sin conexión' : 'Conectando…';
  return `<button class="m24-el${ok ? ' on' : ''}" onclick="event.stopPropagation();panelEnLinea24()" title="Usuarios conectados ahora mismo"><i></i><span>${txt}</span></button>`;
}
function pintaEnLinea24() {
  document.querySelectorAll('.m24-el').forEach(b => { b.outerHTML = chipEnLinea24(); });
  if (document.getElementById('el24')) panelEnLinea24(true);
}
M7.p_inicio = (o => function () {
  const h = o.apply(this, arguments);
  if (!cfg24() || sinWeb24()) return h;
  setTimeout(iniciarEnLinea24, 50);
  return h.replace('<div class="m7-head">', `<div class="m7-head">${chipEnLinea24()}`);
})(M7.p_inicio);
function panelEnLinea24(refresco) {
  let el = document.getElementById('el24');
  if (!el) { if (refresco) return; el = document.createElement('div'); el.id = 'el24'; el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el); }
  const ini = s => esc(String(s || '?').trim().charAt(0).toUpperCase());
  const fila = x => {
    const yo = x.id === EL24.uid;
    return `<li class="${yo ? 'yo' : ''}"><span class="el24-av">${ini(x.n)}</span><div><b>${esc(x.n || 'Invitado')}${yo ? ' <small>(tú)</small>' : ''}</b><small>${x.ti ? esc(x.ti) + ' · ' : ''}${esc(x.e || '')}</small></div>
      ${yo ? '' : `<span class="el24-acc"><button onclick="solicitud24('intercambio','${esc(x.id)}')">🔁 Intercambio</button><button onclick="solicitud24('partida','${esc(x.id)}')">⚔️ Partida</button></span>`}</li>`;
  };
  const cuerpo = EL24.error ? `<p class="el24-nota">No se ha podido conectar: ${esc(EL24.error)}.</p>`
    : !EL24.conectado ? '<p class="el24-nota">Conectando…</p>'
    : `<ul>${EL24.lista.map(fila).join('')}</ul>`;
  el.innerHTML = `<div class="el24-caja"><button class="el24-x" onclick="document.getElementById('el24').remove()" aria-label="Cerrar">✕</button>
    <h3><i class="el24-dot${EL24.conectado && !EL24.error ? '' : ' off'}"></i>${EL24.conectado && !EL24.error ? `${EL24.lista.length} ${EL24.lista.length === 1 ? 'persona' : 'personas'} en línea` : 'En línea'}</h3>${cuerpo}
    ${EL24.conectado && !EL24.error ? '<p class="el24-nota"><b>⚔️ Partida</b>: le invitas a tu sala (si no tienes, se crea una). <b>🔁 Intercambio</b>: elegís una carta cada uno (criatura, hechizo, instantánea u objeto) y, si los dos aceptáis, os la cambiáis al momento.</p>' : ''}</div>`;
}
window.panelEnLinea24 = panelEnLinea24;
function solicitud24(tipo, id) {
  const x = EL24.lista.find(y => y.id === id), n = x ? x.n : 'ese jugador';
  try { M7.aviso(`${tipo === 'intercambio' ? '🔁' : '⚔️'} Las solicitudes de ${tipo} a ${n} llegarán con el multijugador en línea. ¡Muy pronto!`); } catch (e) { alert('Muy pronto'); }
}
window.solicitud24 = solicitud24;
