// ══════════════ v26 · INTERCAMBIO EN DIRECTO CON QUIEN ESTÉ EN LÍNEA ══════════════
// Desde la lista «en línea» → 🔁 Intercambio: a la otra persona le llega la propuesta; si la acepta, los dos veis la
// misma mesa de intercambio. Cada uno elige una carta de su colección (criatura, hechizo, instantánea u objeto; desde v32,
// antes solo criaturas), ve la que le ofrece el otro y lo que le cuesta
// recibirla (la tarifa del intercambio de siempre, según la rareza) y, cuando los dos pulsáis «Aceptar», se cambian
// con una animación. Si alguien cambia su carta, las dos aceptaciones se borran (nadie acepta algo que no ha visto).
//   intercambios/<id> = { a, b, na, nb, t, estado: pide·abierto·no·ocupado·cancelado, por, of: {uid: carta}, ok: {uid: firma}, fin: {uid: true} }

const TRQ26 = { id: null, ref: null, yo: null, otro: null, nOtro: '', d: null, eligiendo: false, busca: '', tipo: '', aplicado: false, cerrando: false };
window.TRQ26 = TRQ26;
const trocable26 = id => !!TPL_POR_ID[id] && POOL.includes(TPL_POR_ID[id]);   // cualquier carta de la colección
const TIPOS26 = [['', 'Todas'], ['criatura', 'Criaturas'], ['hechizo', 'Hechizos'], ['instantanea', 'Instantáneas'], ['objeto', 'Objetos']];
const grupo26 = id => { const k = tipoCartaTpl(TPL_POR_ID[id]); return ['legendaria', 'jose'].includes(k) ? 'criatura' : k; };
const rar26 = id => { const r = rarezaDe(TPL_POR_ID[id]); return RAREZAS[r] || { n: r, s: '◆', col: '#888' }; };
const tasa26 = id => _tasa17(id);
const firma26 = d => d && d.of ? `${d.of[d.a] || ''}|${d.of[d.b] || ''}` : '';

// ── Pedir un intercambio (botón 🔁 de la lista «en línea») ──
async function pedirTrueque26(uid) {
  if (TRQ26.id) { pintaTrueque26(); return; }
  if (uid === EL24.uid) return;
  const x = (EL24.lista || []).find(y => y.id === uid);
  try {
    const db = await listo25();
    const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await db.ref('intercambios/' + id).set({ a: EL24.uid, b: uid, na: nombreRed25(), nb: x ? String(x.n || '').slice(0, 40) : '', t: TS25(), estado: 'pide' });
    await db.ref('solicitudes/' + uid + '/' + EL24.uid).set({ n: nombreRed25(), tipo: 'intercambio', id, t: TS25() });
    const el = document.getElementById('el24'); if (el) el.remove();
    entrarTrueque26(id, uid, x ? x.n : 'tu colega');
  } catch (e) { console.warn('TRQ', e); M7.aviso(/permission|denied/i.test(String(e && (e.code || e.message))) ? 'Faltan las reglas nuevas de los intercambios en Firebase (Realtime Database → Reglas)' : 'No se ha podido pedir el intercambio'); }
}
// ── Te piden un intercambio ──
function recibeTrueque26(de, x) {
  const ref = EL24.db.ref('intercambios/' + x.id);
  const ocupado = (G && G.players && G.players.length) || TRQ26.id;
  if (ocupado) { ref.update({ estado: 'ocupado' }).catch(() => { }); M7.aviso(`🔁 ${x.n} quería hacer un intercambio contigo`); return; }
  openPoster(`<div class="pk">Intercambio en directo</div><div class="ui-emoji">🔁</div><h2>${esc(x.n)} quiere hacer un intercambio contigo</h2>
    <p>Cada uno elige una carta de su colección: una criatura, un hechizo, una instantánea o un objeto. Veréis las dos y lo que cuesta recibirla; si os parece bien a los dos, se cambian al momento.</p>
    <button class="btn" id="tr26-no">Ahora no</button> <button class="btn primary" id="tr26-si">¡Vamos!</button>`);
  const si = document.getElementById('tr26-si'), no = document.getElementById('tr26-no');
  if (no) no.onclick = () => { closePoster(); ref.update({ estado: 'no' }).catch(() => { }); };
  if (si) si.onclick = async () => {
    closePoster();
    try { await ref.update({ estado: 'abierto' }); entrarTrueque26(x.id, de, x.n); }
    catch (e) { M7.aviso('Ese intercambio ya no está'); }
  };
}
window.pedirTrueque26 = pedirTrueque26; window.recibeTrueque26 = recibeTrueque26;

// ── La mesa del intercambio ──
function entrarTrueque26(id, otro, nOtro) {
  Object.assign(TRQ26, { id, ref: EL24.db.ref('intercambios/' + id), yo: EL24.uid, otro, nOtro: nOtro || 'tu colega', d: null, eligiendo: true, busca: '', aplicado: false, cerrando: false, acepte: '' });
  TRQ26._cb = s => recibeDatos26(s.val());
  TRQ26.ref.on('value', TRQ26._cb, () => { if (!TRQ26.aplicado) salirTrueque26('El intercambio se ha cerrado'); });
  pintaTrueque26();
}
function salirTrueque26(msg, borrar) {
  const ref = TRQ26.ref;
  if (ref && TRQ26._cb) ref.off('value', TRQ26._cb);
  if (ref && borrar) setTimeout(() => ref.remove().catch(() => { }), borrar === true ? 0 : borrar);
  Object.assign(TRQ26, { id: null, ref: null, d: null, eligiendo: false });
  const el = document.getElementById('tr26'); if (el) el.remove();
  if (msg) M7.aviso(msg);
}
function recibeDatos26(d) {
  if (!TRQ26.id) return;
  if (!d) { salirTrueque26(TRQ26.aplicado ? '' : 'El intercambio se ha cerrado'); return; }
  TRQ26.d = d;
  const soyA = d.a === TRQ26.yo;
  if (['no', 'ocupado', 'cancelado'].includes(d.estado)) {
    if (TRQ26.aplicado) return;
    const m = d.estado === 'no' ? `${TRQ26.nOtro} no puede ahora` : d.estado === 'ocupado' ? `${TRQ26.nOtro} está ocupado (jugando o en otro intercambio)` : d.por === TRQ26.yo ? '' : `${TRQ26.nOtro} ha cancelado el intercambio`;
    salirTrueque26(m, soyA ? 1500 : false); return;
  }
  // los dos han aceptado exactamente lo mismo: se hace el cambio (cada uno en su colección)
  const f = firma26(d), ok = d.ok || {};
  if (!TRQ26.aplicado && d.of && d.of[d.a] && d.of[d.b] && ok[d.a] === f && ok[d.b] === f && TRQ26.acepte === f) { aplicarTrueque26(d); return; }
  if (TRQ26.aplicado) { if (d.fin && d.fin[d.a] && d.fin[d.b]) salirTrueque26('', soyA ? 4000 : false); return; }
  pintaTrueque26();
}
function misCartas26() {
  return POOL.filter(t => COL.cartas[t.id] > 0).map(t => t.id);
}
function cartaGrande26(id, pie, cls = '') {
  if (!id) return `<div class="tr26-hueco ${cls}">${pie}</div>`;
  const t = TPL_POR_ID[id], R = rar26(id);
  return `<figure class="tr26-carta ${cls}"><div class="tr26-cara" data-cara="${id}"></div><figcaption><b>${esc(t.name)}</b><small style="color:${R.col}">${R.s} ${R.n}</small>${pie ? `<em>${pie}</em>` : ''}</figcaption></figure>`;
}
function pintaTrueque26() {
  if (!TRQ26.id) return;
  let el = document.getElementById('tr26');
  if (!el) { el = document.createElement('div'); el.id = 'tr26'; document.body.appendChild(el); }
  const d = TRQ26.d || {}, yo = TRQ26.yo, otro = TRQ26.otro, n = esc(TRQ26.nOtro), of = d.of || {}, ok = d.ok || {}, f = firma26(d);
  const mio = of[yo], suyo = of[otro], yaYo = ok[yo] && ok[yo] === f, yaEl = ok[otro] && ok[otro] === f;
  const espera = !d.estado || d.estado === 'pide';
  const feeYo = suyo ? tasa26(suyo) : 0, feeEl = mio ? tasa26(mio) : 0, puntos = COL.puntos || 0;
  const falta = suyo && puntos < feeYo;
  const todas = misCartas26(), ids = todas.filter(id => !TRQ26.tipo || grupo26(id) === TRQ26.tipo), q = TRQ26.busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const vis = ids.filter(id => !q || TPL_POR_ID[id].name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q) || String(TPL_POR_ID[id].n) === q);
  const mazos = mio ? _usoEnMazos17(mio) : [];
  el.innerHTML = `<div class="tr26-caja">
    <button class="tr26-x" onclick="TRQ26.cancelar()" aria-label="Cancelar el intercambio">✕</button>
    <h3>🔁 Intercambio con <b>${n}</b></h3>
    ${espera ? `<p class="tr26-esp">⏳ Esperando a que ${n} acepte el intercambio… Mientras, ya puedes elegir tu carta.</p>` : ''}
    <div class="tr26-mesa">
      <div class="tr26-lado yo"><small>Tú das</small>${cartaGrande26(mio, mio ? `A ${n} le cuesta ${feeEl} 🏅` : 'Elige una carta de tu colección', yaYo ? 'listo' : '')}
        ${yaYo ? '<span class="tr26-ok">✓ Aceptado</span>' : ''}</div>
      <div class="tr26-flecha">⇄</div>
      <div class="tr26-lado el"><small>Recibes</small>${cartaGrande26(suyo, suyo ? `Te cuesta ${feeYo} 🏅` : espera ? `Esperando a ${n}…` : `${n} está eligiendo…`, yaEl ? 'listo' : '')}
        ${yaEl ? `<span class="tr26-ok">✓ ${n} ha aceptado</span>` : ''}</div>
    </div>
    ${mazos.length && (COL.cartas[mio] || 0) <= 1 ? `<p class="tr26-aviso">⚠ Es tu única copia: tu mazo «${esc(mazos[0])}» se quedará incompleto.</p>` : ''}
    ${falta ? `<p class="tr26-aviso">Te faltan ClubCamperas: tienes ${puntos} 🏅 y necesitas ${feeYo} 🏅.</p>` : `<p class="tr26-info">Tienes ${puntos.toLocaleString('es-ES')} 🏅 ClubCamperas.</p>`}
    <div class="tr26-bot">
      ${yaYo && !yaEl ? `<p class="tr26-esp">⏳ Esperando a que ${n} acepte…</p>` : `<button class="btn primary big" onclick="TRQ26.aceptar()" ${mio && suyo && !falta && !yaYo ? '' : 'disabled'}>✅ Aceptar el cambio</button>`}
      <button class="btn" onclick="TRQ26.eligiendo=!TRQ26.eligiendo;pintaTrueque26()">${TRQ26.eligiendo ? 'Ocultar mis cartas' : (mio ? 'Cambiar mi carta' : 'Elegir mi carta')}</button>
    </div>
    ${TRQ26.eligiendo ? `<div class="tr26-elige"><input id="tr26-busca" placeholder="Buscar por nombre o número…" value="${esc(TRQ26.busca)}" oninput="TRQ26.busca=this.value;clearTimeout(TRQ26._tb);TRQ26._tb=setTimeout(()=>{pintaTrueque26();const i=document.getElementById('tr26-busca');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)">
      <div class="tr26-tipos">${TIPOS26.map(([k, nom]) => { const c = k ? todas.filter(id => grupo26(id) === k).length : todas.length; return `<button class="tr26-tipo${TRQ26.tipo === k ? ' on' : ''}" onclick="TRQ26.tipo='${k}';pintaTrueque26()">${nom} <small>${c}</small></button>`; }).join('')}</div>
      <div class="tr26-grid">${vis.map(id => { const t = TPL_POR_ID[id], R = rar26(id), c = COL.cartas[id] || 0;
        return `<button class="m7-cc${id === mio ? ' on' : ''}" onclick="TRQ26.elegir('${id}')"><img data-mini26="${id}" alt="${esc(t.name)}"><span class="rr" style="--rc:${R.col}">${R.s}</span>${c > 1 ? `<span class="cnt">×${c}</span>` : ''}<small>${tasa26(id)} 🏅</small></button>`; }).join('') || `<p class="m7-p">${ids.length ? 'No hay cartas con ese nombre.' : todas.length ? 'No tienes cartas de este tipo.' : 'No tienes cartas en tu colección: abre sobres para conseguirlas.'}</p>`}</div>
      <p class="tr26-nota">Debajo de cada una, lo que le costará a ${n} recibirla.</p></div>` : ''}
  </div>`;
  el.querySelectorAll('[data-cara]').forEach(x => { try { const cv = _makeFaceRaw(cartaDeTpl(TPL_POR_ID[x.dataset.cara])); if (cv) x.appendChild(cv); } catch (e) { } });
  const imgs = [...el.querySelectorAll('img[data-mini26]')], carga = img => { const t = TPL_POR_ID[img.dataset.mini26]; if (t && !img.src) miniCara(t, u => { if (u) img.src = u; }); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { carga(e.target); io.unobserve(e.target); } }), { root: el, rootMargin: '300px' }); imgs.forEach(i => io.observe(i)); }
  else imgs.forEach(carga);
}
window.pintaTrueque26 = pintaTrueque26;
Object.assign(TRQ26, {
  elegir(id) {
    if (!TRQ26.ref || !(COL.cartas[id] > 0) || !trocable26(id)) return;
    TRQ26.acepte = ''; TRQ26.eligiendo = false;
    TRQ26.ref.update({ ['of/' + TRQ26.yo]: id, ok: null }).catch(() => M7.aviso('No se ha podido elegir la carta'));
    try { sfx.card && sfx.card(0.5); } catch (e) { }
  },
  aceptar() {
    const d = TRQ26.d; if (!d || !TRQ26.ref) return;
    const of = d.of || {}, mio = of[TRQ26.yo], suyo = of[TRQ26.otro];
    if (!mio || !suyo) return;
    if (!(COL.cartas[mio] > 0)) { M7.aviso('Ya no tienes esa carta'); return; }
    if ((COL.puntos || 0) < tasa26(suyo)) { M7.aviso(`Te faltan ClubCamperas: necesitas ${tasa26(suyo)} 🏅`); return; }
    TRQ26.acepte = firma26(d);
    TRQ26.ref.child('ok/' + TRQ26.yo).set(TRQ26.acepte).catch(() => { });
  },
  cancelar() {
    const ref = TRQ26.ref, soyA = TRQ26.d && TRQ26.d.a === TRQ26.yo;
    if (ref && !TRQ26.aplicado) ref.update({ estado: 'cancelado', por: TRQ26.yo }).catch(() => { });
    salirTrueque26('Intercambio cancelado', soyA ? 1500 : false);
  },
});
// ── El cambio, en la colección de cada uno ──
function aplicarTrueque26(d) {
  const mio = d.of[TRQ26.yo], suyo = d.of[TRQ26.otro], fee = tasa26(suyo);
  if (!(COL.cartas[mio] > 0) || (COL.puntos || 0) < fee) { M7.aviso('No se ha podido hacer el cambio: revisa tu carta y tus ClubCamperas'); TRQ26.cancelar(); return; }
  TRQ26.aplicado = true;
  COL.cartas[mio]--; COL.cartas[suyo] = (COL.cartas[suyo] || 0) + 1; COL.puntos = (COL.puntos || 0) - fee;
  try { _hist17(COL, { id: TRQ26.id, con: TRQ26.nOtro, da: mio, recibe: suyo, fee, directo: true }); } catch (e) { }
  colGuardar();
  TRQ26.ref.child('fin/' + TRQ26.yo).set(true).catch(() => { });
  const id0 = TRQ26.id; setTimeout(() => { if (TRQ26.id === id0) salirTrueque26('', TRQ26.d && TRQ26.d.a === TRQ26.yo ? true : false); }, 20000);   // por si el otro se queda sin conexión
  const el = document.getElementById('tr26'); if (el) el.remove();
  animaTrueque26(mio, suyo, TRQ26.nOtro, fee);
}
// ── La animación: tu carta se va en una bola de luz y llega la suya (como en los intercambios de Pokémon) ──
function animaTrueque26(da, recibe, quien, fee) {
  let el = document.getElementById('tr26-anim'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'tr26-anim';
  const tD = TPL_POR_ID[da], tR = TPL_POR_ID[recibe], R = rar26(recibe);
  el.innerHTML = `<div class="tra-cielo"></div>
    <p class="tra-txt t1">Envías <b>${esc(tD.name)}</b> a ${esc(quien)}…</p>
    <div class="tra-carta sale"><div class="tra-cara" data-c="da"></div></div>
    <div class="tra-bola sube"></div><div class="tra-bola baja"></div><div class="tra-flash"></div>
    <p class="tra-txt t2">${esc(quien)} te envía…</p>
    <div class="tra-carta llega"><div class="tra-cara" data-c="re"></div><i class="tra-brillo"></i></div>
    <div class="tra-fin"><p class="tra-tit">¡Has recibido <b>${esc(tR.name)}</b>!</p><p class="tra-sub" style="color:${R.col}">${R.s} ${R.n}${fee ? ` · −${fee} 🏅` : ''}</p>
      <div><button class="btn" onclick="document.getElementById('tr26-anim').remove()">Cerrar</button> <button class="btn primary" onclick="document.getElementById('tr26-anim').remove();M7.abrir();M7.ir('coleccion')">Ver en la colección</button></div></div>
    <div class="tra-chispas">${Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${(i % 3) * 0.12}s"></i>`).join('')}</div>`;
  document.body.appendChild(el);
  [['da', tD], ['re', tR]].forEach(([k, t]) => { const c = el.querySelector(`[data-c="${k}"]`); try { const cv = _makeFaceRaw(cartaDeTpl(t)); if (c && cv) c.appendChild(cv); } catch (e) { } });
  const s = n => { try { sfx[n] && sfx[n](); } catch (e) { } };
  s('whoosh'); setTimeout(() => s('whoosh'), 1900); setTimeout(() => s('coin'), 2900); setTimeout(() => s('fanfare'), 3200);
  requestAnimationFrame(() => el.classList.add('va'));
}
window.animaTrueque26 = animaTrueque26;

// ── Enganches: el botón 🔁 de la lista y las solicitudes que llegan ──
solicitud24 = (o => function (tipo, id) { if (tipo === 'intercambio') return pedirTrueque26(id); return o.apply(this, arguments); })(solicitud24);
window.solicitud24 = solicitud24;
