// ══════════════ v17 · INTERCAMBIO DE CARTAS ENTRE JUGADORES ══════════════
// Dos maneras:
//  · Con un código: propones qué das y qué quieres, te sale un código y se lo mandas a tu colega (WhatsApp…).
//    Él lo pega en el juego, acepta y le sale otro código de vuelta; tú lo pegas y te llega su carta.
//    Tu carta y lo que cuesta quedan reservados mientras tanto (si lo anulas, te lo devuelve).
//  · En este dispositivo: con otra cuenta guardada en el mismo móvil o tablet, los dos delante.
// Cada uno paga según lo rara que sea la carta que RECIBE.

const TARIFA17 = { C: 20, U: 50, R: 120, L: 300, S: 750 };
const _tpl17 = id => TPL_POR_ID[id];
const _rar17 = id => rarezaDe(_tpl17(id));
const _tasa17 = id => id ? TARIFA17[_rar17(id)] || 0 : 0;
function _tq17(col = COL) {
  if (!col.trueques) col.trueques = {};
  const T = col.trueques; T.pendientes = T.pendientes || []; T.usados = T.usados || []; T.historial = T.historial || [];
  if (!T.yo) { const a = new Uint8Array(6); crypto.getRandomValues(a); T.yo = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); }
  return T;
}
function _hist17(col, h) { const T = _tq17(col); T.historial.unshift(Object.assign({ t: Date.now() }, h)); T.historial.length = Math.min(T.historial.length, 30); }

// ── Códigos ──
const _crc17 = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).toUpperCase().padStart(7, '0').slice(-4); };
const _b64u17 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const _unb64u17 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))));
function codigo17(o) { const b = _b64u17(JSON.stringify(o)); return 'CDC-' + b + '-' + _crc17('cdc17' + b); }
function leeCodigo17(txt) {
  const m = String(txt || '').replace(/\s+/g, '').match(/CDC-([A-Za-z0-9_-]{8,})-([0-9A-Z]{4})/);
  if (!m) throw new Error('No encuentro ningún código de intercambio. Tiene que empezar por «CDC-».');
  if (_crc17('cdc17' + m[1]) !== m[2]) throw new Error('El código está incompleto o mal copiado. Pídele que te lo vuelva a mandar.');
  let o; try { o = JSON.parse(_unb64u17(m[1])); } catch (e) { throw new Error('El código está estropeado.'); }
  if (!o || o.v !== 1 || !o.id) throw new Error('Ese código no es de un intercambio.');
  if (o.da && !_tpl17(o.da) || o.pide && !_tpl17(o.pide)) throw new Error('Ese código habla de una carta que no existe en esta versión del juego.');
  return o;
}
const _nomCarta17 = id => id ? `«${_tpl17(id).name}»` : 'nada';

// ── Operaciones ──
function _usoEnMazos17(id, col = COL) { const n = (col.cartas[id] || 0) - 1; return (col.mazos || []).filter(m => (m.cartas || {})[id] > Math.max(0, n)).map(m => m.nombre || 'Mazo'); }
function proponer17(da, pide) {
  if (!da || !(COL.cartas[da] > 0)) throw new Error('No tienes esa carta.');
  if (da === pide) throw new Error('No tiene sentido cambiar una carta por ella misma.');
  const fee = _tasa17(pide); if ((COL.puntos || 0) < fee) throw new Error(`Te faltan ClubCamperas: necesitas ${fee} 🏅.`);
  const T = _tq17(), id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const o = { v: 1, k: 'o', id, de: { n: nombreJugador(), c: T.yo }, da, pide: pide || null, t: Date.now() };
  COL.cartas[da]--; COL.puntos -= fee;
  const cod = codigo17(o); T.pendientes.unshift({ id, da, pide: pide || null, fee, t: o.t, cod }); colGuardar();
  return cod;
}
function anular17(id) {
  const T = _tq17(), i = T.pendientes.findIndex(x => x.id === id); if (i < 0) return;
  const p = T.pendientes[i]; COL.cartas[p.da] = (COL.cartas[p.da] || 0) + 1; COL.puntos = (COL.puntos || 0) + (p.fee || 0);
  T.pendientes.splice(i, 1); colGuardar();
}
function aceptar17(o) {
  const T = _tq17();
  if (o.k !== 'o') throw new Error('Este código es una respuesta: pégalo en el móvil del que hizo la propuesta.');
  if (o.de && o.de.c === T.yo) throw new Error('Esta propuesta es tuya: mándasela a tu colega.');
  if (T.usados.includes(o.id)) throw new Error('Este intercambio ya lo aceptaste.');
  if (o.pide && !(COL.cartas[o.pide] > 0)) throw new Error(`No tienes ${_nomCarta17(o.pide)}, que es lo que te pide.`);
  const fee = _tasa17(o.da); if ((COL.puntos || 0) < fee) throw new Error(`Te faltan ClubCamperas: este intercambio te cuesta ${fee} 🏅.`);
  if (o.pide) COL.cartas[o.pide]--;
  COL.cartas[o.da] = (COL.cartas[o.da] || 0) + 1; COL.puntos -= fee;
  T.usados.push(o.id); T.usados = T.usados.slice(-300);
  _hist17(COL, { con: o.de && o.de.n, da: o.pide, recibe: o.da, fee });
  colGuardar();
  return codigo17({ v: 1, k: 'r', id: o.id, de: { n: nombreJugador() }, ok: 1 });
}
function cerrar17(o) {
  const T = _tq17(), i = T.pendientes.findIndex(x => x.id === o.id);
  if (o.k !== 'r') throw new Error('Este código es una propuesta: tiene que aceptarla otra persona.');
  if (i < 0) throw new Error(T.historial.some(h => h.id === o.id) ? 'Este intercambio ya estaba cerrado.' : 'Esta respuesta no es de ninguna propuesta tuya pendiente (¿la anulaste?).');
  const p = T.pendientes[i]; T.pendientes.splice(i, 1);
  if (p.pide) COL.cartas[p.pide] = (COL.cartas[p.pide] || 0) + 1;
  _hist17(COL, { id: o.id, con: o.de && o.de.n, da: p.da, recibe: p.pide, fee: p.fee }); colGuardar();
  return p;
}
// Con otra cuenta del mismo dispositivo: todo en el acto
function otrasCuentas17() {
  const L = Object.values(CUENTAS.cuentas).filter(c => c.id !== CUENTAS.sesion).map(c => ({ id: c.id, nombre: c.nombre || c.usuario, pass: !!c.huella, google: !!c.google }));
  if (CUENTAS.sesion !== 'invitado' && localStorage.getItem('cdc_coleccion')) L.push({ id: 'invitado', nombre: 'Invitado', pass: false });
  return L;
}
const _colDe17 = id => _colLeer(claveColeccion(id === 'invitado' ? null : id));
async function local17(otraId, da, pide, pass) {
  const otra = otrasCuentas17().find(x => x.id === otraId); if (!otra) throw new Error('Esa cuenta ya no está en este dispositivo.');
  if (otra.pass) { const c = CUENTAS.cuentas[otraId]; if (!_iguales(await _huella(pass || '', c.sal, c.iter), c.huella)) throw new Error(`La contraseña de ${otra.nombre} no es correcta.`); }
  const O = _colDe17(otraId), feeYo = _tasa17(pide), feeOtra = _tasa17(da);
  if (da && !(COL.cartas[da] > 0)) throw new Error('Ya no tienes esa carta.');
  if (pide && !(O.cartas[pide] > 0)) throw new Error(`${otra.nombre} ya no tiene esa carta.`);
  if ((COL.puntos || 0) < feeYo) throw new Error(`Te faltan ClubCamperas: necesitas ${feeYo} 🏅.`);
  if ((O.puntos || 0) < feeOtra) throw new Error(`A ${otra.nombre} le faltan ClubCamperas: necesita ${feeOtra} 🏅.`);
  if (da) { COL.cartas[da]--; O.cartas[da] = (O.cartas[da] || 0) + 1; }
  if (pide) { O.cartas[pide]--; COL.cartas[pide] = (COL.cartas[pide] || 0) + 1; }
  COL.puntos -= feeYo; O.puntos -= feeOtra;
  _hist17(COL, { con: otra.nombre, da, recibe: pide, fee: feeYo }); _hist17(O, { con: nombreJugador(), da: pide, recibe: da, fee: feeOtra });
  localStorage.setItem(claveColeccion(otraId === 'invitado' ? null : otraId), JSON.stringify(O)); colGuardar();
}

// ── Pantallas ──
const INT17 = { modo: 'codigo', paso: 'inicio', da: null, pide: null, otra: null, busca: '', rar: '', cod: '', oferta: null, err: '' };
INT17.nueva = function (modo, da) { Object.assign(INT17, { modo, paso: modo === 'local' ? 'otra' : 'dar', da: null, pide: null, otra: null, busca: '', rar: '', cod: '', err: '' }); if (da && COL.cartas[da] > 0) { INT17.da = da; INT17.paso = modo === 'local' ? 'otra' : 'pedir'; } try { closePoster(); } catch (e) { } M7.ir('trueque17'); };
INT17.leer = function () { Object.assign(INT17, { modo: 'leer', paso: 'leer', oferta: null, cod: '', err: '' }); M7.ir('trueque17'); };
INT17.elige = function (que, id) {
  INT17[que] = id; INT17.busca = ''; INT17.rar = '';
  INT17.paso = que === 'otra' ? (INT17.da ? 'pedir' : 'dar') : que === 'da' ? 'pedir' : 'resumen';
  M7.pinta(); M7.el().scrollTop = 0;
};
INT17.atras = function () {
  const orden = INT17.modo === 'local' ? ['otra', 'dar', 'pedir', 'resumen'] : ['dar', 'pedir', 'resumen'];
  const i = orden.indexOf(INT17.paso); if (i > 0) { INT17.paso = orden[i - 1]; M7.pinta(); } else M7.atras();
};
INT17.confirmar = async function () {
  try {
    if (INT17.modo === 'local') {
      const pass = (document.getElementById('m17pass') || {}).value, ok = document.getElementById('m17ok');
      if (ok && !ok.checked) throw new Error('Marca la casilla: la otra persona tiene que estar de acuerdo.');
      await local17(INT17.otra, INT17.da, INT17.pide, pass);
      INT17.paso = 'hecho';
    } else { INT17.cod = proponer17(INT17.da, INT17.pide); INT17.paso = 'codigo'; }
    INT17.err = ''; try { sfx.coin && sfx.coin(); } catch (e) { }
  } catch (e) { INT17.err = e.message; }
  M7.pinta(); M7.el().scrollTop = 0;
};
INT17.mensaje = function (cod, o) {
  if (o && o.k === 'r') return `🤝 Club de Campo: ¡acepto el intercambio! Pega este código en Colección › Intercambios › «Tengo un código» para recibir tu carta:\n${cod}`;
  const p = _tq17().pendientes.find(x => x.cod === cod) || {};
  return `🤝 Club de Campo: te doy ${_nomCarta17(p.da)}${p.pide ? ` a cambio de tu ${_nomCarta17(p.pide)}` : ' (es un regalo)'}. Abre el juego › Colección › Intercambios › «Tengo un código» y pega esto:\n${cod}`;
};
INT17.copiar = async function (cod, o) {
  const t = INT17.mensaje(cod, o);
  try { await navigator.clipboard.writeText(t); M7.aviso('Copiado: pégalo en WhatsApp'); }
  catch (e) { const a = document.getElementById('m17cod'); if (a) { a.select(); try { document.execCommand('copy'); M7.aviso('Copiado'); } catch (e2) { M7.aviso('Selecciona el texto y cópialo'); } } }
};
INT17.compartir = async function (cod, o) { const t = INT17.mensaje(cod, o); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } INT17.copiar(cod, o); };
INT17.leerCodigo = function () {
  const v = (document.getElementById('m17in') || {}).value || '';
  try {
    const o = leeCodigo17(v);
    if (o.k === 'r') { const p = cerrar17(o); INT17.paso = 'cerrado'; INT17.oferta = { ...o, da: p.da, pide: p.pide }; try { sfx.coin && sfx.coin(); } catch (e) { } }
    else { INT17.oferta = o; INT17.paso = 'oferta'; }
    INT17.err = '';
  } catch (e) { INT17.err = e.message; }
  M7.pinta();
};
INT17.aceptar = function () {
  try { INT17.cod = aceptar17(INT17.oferta); INT17.paso = 'aceptado'; INT17.err = ''; try { sfx.coin && sfx.coin(); } catch (e) { } }
  catch (e) { INT17.err = e.message; }
  M7.pinta(); M7.el().scrollTop = 0;
};
INT17.anular = function (id) { if (!confirm('Se anula la propuesta y te devuelve la carta y las ClubCamperas. Si tu colega ya la aceptó, se quedaría sin su carta: avísale. ¿Anular?')) return; anular17(id); M7.pinta(); M7.aviso('Propuesta anulada'); };

const _tarifas17 = () => `<div class="m17-tarifas">${['C', 'U', 'R', 'L', 'S'].map(k => `<span style="--rc:${RAREZAS[k].col}"><i>${RAREZAS[k].s}</i>${RAREZAS[k].n}<b>${TARIFA17[k]} 🏅</b></span>`).join('')}</div>`;
const _cartaMini17 = (id, pie) => id ? `<figure class="m17-c"><img data-mini="${id}" alt=""><figcaption><b>${esc(_tpl17(id).name)}</b><small style="color:${RAREZAS[_rar17(id)].col}">${RAREZAS[_rar17(id)].s} ${RAREZAS[_rar17(id)].n}</small>${pie ? `<em>${pie}</em>` : ''}</figcaption></figure>` : `<figure class="m17-c nada"><span>🎁</span><figcaption><b>Nada</b><small>Es un regalo</small></figcaption></figure>`;
const _trato17 = (da, pide, tu = 'Das', el = 'Recibes') => `<div class="m17-trato">${_cartaMini17(da, tu)}<span class="m17-flecha">⇄</span>${_cartaMini17(pide, el)}</div>`;

M7.p_intercambio17 = function () {
  const T = _tq17();
  const pend = T.pendientes.map(p => `<div class="m17-fila">${_trato17(p.da, p.pide, 'Das', p.pide ? 'Pides' : '')}<div class="m17-fila-b"><small>Propuesta del ${new Date(p.t).toLocaleDateString('es-ES')} · ${p.fee} 🏅 reservados</small>
      <button class="btn" onclick="INT17.compartir('${p.cod}')">📤 Mandar otra vez</button><button class="btn" onclick="INT17.anular('${p.id}')">Anular</button></div></div>`).join('');
  const hist = T.historial.slice(0, 10).map(h => `<li><b>${esc(h.con || '¿?')}</b>: diste ${esc(_nomCarta17(h.da))} y recibiste ${esc(_nomCarta17(h.recibe))}${h.fee ? ` · ${h.fee} 🏅` : ''} <small>${new Date(h.t).toLocaleDateString('es-ES')}</small></li>`).join('');
  const otras = otrasCuentas17();
  return `<div class="m17-int"><p class="m7-p">Cambia cartas con tus colegas. Cada uno paga según lo rara que sea la carta que <b>recibe</b>:</p>${_tarifas17()}
    <div class="m17-ops">
      <button class="m7-op" onclick="INT17.nueva('codigo')"><b>🔁 Proponer un intercambio</b><small>Eliges qué das y qué quieres a cambio, y te sale un código para mandárselo por WhatsApp.</small></button>
      <button class="m7-op" onclick="INT17.leer()"><b>📥 Tengo un código</b><small>Pega aquí el código que te han mandado: una propuesta o la respuesta a la tuya.</small></button>
      ${otras.length ? `<button class="m7-op" onclick="INT17.nueva('local')"><b>📱 Con otra cuenta de este móvil</b><small>Los dos delante, con cuentas guardadas en este mismo dispositivo. Se hace en el acto.</small></button>` : ''}
    </div>
    ${pend ? `<h3 class="m9-h3">Esperando respuesta <small>${T.pendientes.length}</small></h3><div class="m17-lista">${pend}</div>` : ''}
    ${hist ? `<h3 class="m9-h3">Últimos intercambios</h3><ul class="m17-hist">${hist}</ul>` : ''}</div>`;
};

function _rejilla17(ids, que, cuenta) {
  const q = INT17.busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const vis = ids.filter(id => { const t = _tpl17(id); if (INT17.rar && _rar17(id) !== INT17.rar) return false; return !q || t.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q) || String(t.n) === q; });
  return `<div class="m17-filtro"><input id="m17busca" placeholder="Buscar por nombre o número…" value="${esc(INT17.busca)}" oninput="INT17.busca=this.value;clearTimeout(INT17._tb);INT17._tb=setTimeout(()=>{M7.pinta();const i=document.getElementById('m17busca');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)">
      <div class="m7-filtros">${[['', 'Todas'], ['C', 'Comunes'], ['U', 'Poco comunes'], ['R', 'Raras'], ['L', 'Legendarias'], ['S', 'Superlegendarias']].filter(([k]) => !k || ids.some(id => _rar17(id) === k)).map(([k, n]) => `<button class="${INT17.rar === k ? 'on' : ''}" onclick="INT17.rar='${k}';M7.pinta()">${n}</button>`).join('')}</div></div>
    <div class="m7-grid m17-grid">${vis.map(id => { const t = _tpl17(id), R = RAREZAS[_rar17(id)], n = cuenta ? cuenta[id] || 0 : 0;
      return `<button class="m7-cc" onclick="INT17.elige('${que}','${id}')"><img data-mini="${id}" alt="${esc(t.name)}"><span class="rr" style="--rc:${R.col}">${R.s}</span>${n > 1 ? `<span class="cnt">×${n}</span>` : ''}<small>${TARIFA17[_rar17(id)]} 🏅</small></button>`; }).join('') || '<p class="m7-p">No hay cartas con este filtro.</p>'}</div>`;
}
function _trueque17() {
  const I = INT17, err = I.err ? `<p class="m8-error m17-err">${esc(I.err)}</p>` : '';
  const pasos = I.modo === 'local' ? ['otra', 'dar', 'pedir', 'resumen'] : ['dar', 'pedir', 'resumen'];
  const migas = pasos.includes(I.paso) ? `<div class="m17-migas">${pasos.map((p, i) => `<span class="${p === I.paso ? 'on' : pasos.indexOf(I.paso) > i ? 'ya' : ''}">${i + 1}. ${{ otra: 'Con quién', dar: 'Qué das', pedir: 'Qué quieres', resumen: 'Confirmar' }[p]}</span>`).join('')}</div>` : '';
  const volver = pasos.includes(I.paso) && pasos.indexOf(I.paso) > 0 ? `<button class="btn m17-volver" onclick="INT17.atras()">‹ Paso anterior</button>` : '';
  const otra = I.otra && otrasCuentas17().find(x => x.id === I.otra);
  if (I.paso === 'otra') return migas + `<h2 class="m17-h">¿Con quién cambias?</h2><div class="m17-ops">${otrasCuentas17().map(c => `<button class="m7-op" onclick="INT17.elige('otra','${c.id}')"><b>${esc(c.nombre)}</b><small>${c.pass ? 'Tendrá que poner su contraseña para aceptar' : 'Tendrá que estar delante para aceptarlo'}</small></button>`).join('')}</div>`;
  if (I.paso === 'dar') return migas + `<h2 class="m17-h">¿Qué carta das?</h2><p class="m7-p">Solo salen las que tienes.</p>` + err + _rejilla17(POOL.filter(t => COL.cartas[t.id] > 0).map(t => t.id), 'da', COL.cartas);
  if (I.paso === 'pedir') {
    const O = I.modo === 'local' ? _colDe17(I.otra) : null, ids = O ? POOL.filter(t => O.cartas[t.id] > 0).map(t => t.id) : POOL.map(t => t.id);
    return migas + volver + `<h2 class="m17-h">¿Qué quieres a cambio?</h2><p class="m7-p">${O ? `Las cartas que tiene ${esc(otra.nombre)}.` : 'Cualquier carta del juego: si tu colega no la tiene, no podrá aceptar.'} Debajo de cada una, lo que te costará recibirla.</p>
      <button class="btn m17-regalo" onclick="INT17.elige('pide',null)">🎁 No pido nada: es un regalo</button>` + err + _rejilla17(ids, 'pide', O ? O.cartas : COL.cartas);
  }
  if (I.paso === 'resumen') {
    const feeYo = _tasa17(I.pide), feeOtra = _tasa17(I.da), mazos = _usoEnMazos17(I.da);
    const avisos = [mazos.length ? `Ojo: ${mazos.map(esc).join(', ')} se quedará${mazos.length > 1 ? 'n' : ''} sin esta carta.` : '', COL.cartas[I.da] === 1 ? 'Es la única copia que tienes.' : ''].filter(Boolean);
    return migas + volver + `<h2 class="m17-h">Confirma el intercambio</h2>${_trato17(I.da, I.pide, 'Das', I.pide ? 'Recibes' : '')}
      <div class="m17-coste"><div><span>Te cuesta</span><b>${feeYo} 🏅</b><small>Tienes ${(COL.puntos || 0).toLocaleString('es-ES')} 🏅</small></div><div><span>A ${otra ? esc(otra.nombre) : 'tu colega'} le cuesta</span><b>${feeOtra} 🏅</b><small>por recibir ${esc(_nomCarta17(I.da))}</small></div></div>
      ${avisos.map(a => `<p class="m17-aviso">⚠️ ${a}</p>`).join('')}
      ${I.modo === 'local' ? (otra.pass ? `<label class="m8-lbl m17-pass">Contraseña de ${esc(otra.nombre)}<input id="m17pass" type="password" autocomplete="off"></label>` : `<label class="m8-check m17-pass"><input type="checkbox" id="m17ok"> ${esc(otra.nombre)} está aquí y está de acuerdo</label>`)
        : `<p class="m7-p">Al confirmar, tu carta y los ${feeYo} 🏅 quedan reservados y te sale un código para mandárselo. Cuando lo acepte, te mandará otro código de vuelta y te llegará su carta.</p>`}
      ${err}<button class="btn g big" onclick="INT17.confirmar()">${I.modo === 'local' ? 'Intercambiar ahora' : 'Confirmar y sacar el código'}</button>`;
  }
  if (I.paso === 'hecho') return `<div class="m17-ok"><span>🤝</span><h2>¡Intercambio hecho!</h2>${_trato17(I.da, I.pide, 'Diste', 'Recibiste')}<button class="btn g big" onclick="M7.atras()">Volver a Intercambios</button></div>`;
  if (I.paso === 'codigo') return `<div class="m17-ok"><span>📤</span><h2>Mándale este código</h2>${_trato17(I.da, I.pide, 'Das', I.pide ? 'Pides' : '')}
      <textarea id="m17cod" readonly onclick="this.select()">${esc(INT17.mensaje(I.cod))}</textarea>
      <div class="m17-bt"><button class="btn g big" onclick="INT17.compartir(INT17.cod)">📤 Compartir</button><button class="btn big" onclick="INT17.copiar(INT17.cod)">📋 Copiar</button></div>
      <ol class="m17-pasos"><li>Tu colega lo pega en Colección › Intercambios › «Tengo un código» y lo acepta.</li><li>A él le saldrá otro código: que te lo mande.</li><li>Lo pegas tú en «Tengo un código» y te llega su carta.</li></ol>
      <button class="btn" onclick="M7.atras()">Hecho</button></div>`;
  if (I.paso === 'leer') return `<h2 class="m17-h">Pega el código</h2><p class="m7-p">Vale con pegar el mensaje entero: el juego busca el código dentro.</p>
      <textarea id="m17in" placeholder="CDC-…" autocapitalize="none" spellcheck="false"></textarea>${err}<button class="btn g big" onclick="INT17.leerCodigo()">Leer código</button>`;
  if (I.paso === 'oferta') {
    const o = I.oferta, fee = _tasa17(o.da), tengo = !o.pide || COL.cartas[o.pide] > 0;
    return `<h2 class="m17-h">${esc(o.de && o.de.n || 'Alguien')} te propone</h2>${_trato17(o.pide, o.da, o.pide ? 'Das' : '', 'Recibes')}
      <div class="m17-coste"><div><span>Te cuesta</span><b>${fee} 🏅</b><small>Tienes ${(COL.puntos || 0).toLocaleString('es-ES')} 🏅</small></div>${o.pide ? `<div><span>Tienes</span><b>${COL.cartas[o.pide] || 0}</b><small>${COL.cartas[o.pide] === 1 ? 'Es tu única copia' : 'copias de la que te pide'}</small></div>` : ''}</div>
      ${!tengo ? `<p class="m17-aviso">⚠️ No tienes ${esc(_nomCarta17(o.pide))}, así que no puedes aceptarlo.</p>` : ''}${err}
      <div class="m17-bt"><button class="btn g big" ${tengo ? '' : 'disabled'} onclick="INT17.aceptar()">Aceptar</button><button class="btn big" onclick="M7.atras()">No, gracias</button></div>`;
  }
  if (I.paso === 'aceptado') return `<div class="m17-ok"><span>🤝</span><h2>¡Hecho! Ya es tuya</h2>${_trato17(I.oferta.pide, I.oferta.da, I.oferta.pide ? 'Diste' : '', 'Recibiste')}
      <p class="m7-p">Ahora mándale este código para que le llegue ${I.oferta.pide ? 'tu carta' : 'la confirmación'}:</p>
      <textarea id="m17cod" readonly onclick="this.select()">${esc(INT17.mensaje(I.cod, { k: 'r' }))}</textarea>
      <div class="m17-bt"><button class="btn g big" onclick="INT17.compartir(INT17.cod,{k:'r'})">📤 Compartir</button><button class="btn big" onclick="INT17.copiar(INT17.cod,{k:'r'})">📋 Copiar</button></div>
      <button class="btn" onclick="M7.atras()">Hecho</button></div>`;
  if (I.paso === 'cerrado') return `<div class="m17-ok"><span>🎉</span><h2>¡Intercambio cerrado!</h2>${_trato17(I.oferta.da, I.oferta.pide, 'Diste', I.oferta.pide ? 'Recibiste' : '')}<button class="btn g big" onclick="M7.atras()">Volver</button></div>`;
  return '';
}
M7.p_trueque17 = function () { return `<div class="m17-int">${_trueque17()}</div>`; };

// pestaña en Colección, botón en el detalle de cada carta y miniaturas
M7.p_coleccion = (o => function () {
  const btn = `<button class="m17-tab ${this.tab === 'intercambio' ? 'on' : ''}" onclick="M7.tab='intercambio';M7.pinta()">🤝 Intercambios${_tq17().pendientes.length ? ` <small>${_tq17().pendientes.length}</small>` : ''}</button>`;
  if (this.tab !== 'intercambio') return o.apply(this, arguments).replace(/(<div class="m7-tabs">[\s\S]*?)(<\/div>)/, `$1${btn}$2`);
  const t0 = this.tab; this.tab = 'personajes'; const tabs = (o.apply(this, arguments).match(/^<div class="m7-tabs">[\s\S]*?<\/div>/) || [''])[0].replace(/ class="on"/, ' class=""'); this.tab = t0;
  return tabs.replace(/<\/div>$/, btn + '</div>') + this.p_intercambio17();
})(M7.p_coleccion);
M7.carta = (o => function (id) {
  const r = o.apply(this, arguments);
  try { if (COL.cartas[id] > 0) { const b = document.querySelector('#overlay .btn'); if (b) b.insertAdjacentHTML('beforebegin', `<button class="btn g" onclick="INT17.nueva('codigo','${id}')">🤝 Intercambiar</button> `); } } catch (e) { }
  return r;
})(M7.carta);
M7.pinta = (o => function () {
  const r = o.apply(this, arguments);
  const p = this.pila[this.pila.length - 1];
  if (p === 'trueque17' || (p === 'coleccion' && this.tab === 'intercambio')) {
    if (p === 'trueque17') { const h = this.el().querySelector('.m7-top h1'); if (h) h.textContent = INT17.modo === 'leer' ? 'Tengo un código' : 'Intercambio'; }
    this.miniaturas();
  }
  return r;
})(M7.pinta);
Object.assign(window, { INT17 });
