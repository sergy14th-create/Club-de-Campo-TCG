// ══════════════ v45 · ATRÁS DEL MÓVIL, COLECCIÓN POR TEMPORADAS, HECHIZOS DEL RIVAL A LA VISTA Y PERSONAJES ÚNICOS ══════════════
// Lo que pidió Ser:
//   1) El botón (o el gesto) de atrás del móvil no cierra la app: hace lo mismo que el «‹» del juego. Cierra lo que haya
//      abierto encima (zoom, carta, sobre, chat, aviso…), vuelve al menú anterior y, en partida, abre el menú de la partida.
//      En el inicio pide pulsar otra vez para salir.
//   2) Colección y mazos: arriba, solo Cartas, Mazos e Intercambios (siempre a la vista). En Cartas, en el editor de mazos
//      y al elegir cartas para un intercambio: 1.ª temporada / 2.ª temporada y, dentro, los filtros por tipo
//      (criaturas, legendarias, hechizos…, y en Cartas también Personajes y Especiales).
//   3) Cuando un rival usa un hechizo o una instantánea, sale siempre en grande con lo que hace (antes solo si iba contra
//      ti o contra todos: «Premios Club de Campo», que coge fichas del banco, no salía).
//   4) Solo puede haber un Personaje, un Elemento y un Lugar de cada en la partida. Al empezar se reparten las manos de una
//      en una; si a un jugador le salía el Personaje de otro que aún no lo tenía en juego, a ese otro se le hacía uno nuevo:
//      dos iguales. Ahora la copia que sobra sale de la mano y se repone con otra carta.

// ── 4) Personajes, Elementos y Lugares únicos ──
function unicasRojas45() {
  if (!G || !G.players || !G.deck) return 0;
  let quitadas = 0; const repone = [];
  ['personaje', 'elemento', 'lugar'].forEach(tipo => {
    const es = c => c && c.tipo_carta === tipo && c.personaje, dueño = new Map();
    // manda la que está en juego
    G.players.forEach(p => Object.values(p.banca || {}).forEach(c => { if (es(c) && !dueño.has(c.personaje)) dueño.set(c.personaje, c.uid); }));
    const sobra = c => { if (!es(c)) return false; if (!dueño.has(c.personaje)) { dueño.set(c.personaje, c.uid); return false; } return dueño.get(c.personaje) !== c.uid; };
    G.players.forEach((p, i) => { for (let k = 0; k < (p.hand || []).length; k++) if (sobra(p.hand[k])) { p.hand.splice(k--, 1); quitadas++; repone.push(i); } });
    G.deck = G.deck.filter(c => { if (sobra(c)) { quitadas++; return false; } return true; });
    if (G.cementerio) G.cementerio = G.cementerio.filter(c => { if (sobra(c)) { quitadas++; return false; } return true; });
  });
  repone.forEach(i => { try { drawFor(i, true); } catch (e) { } });
  if (quitadas) { try { addLog(`🧹 Había ${quitadas === 1 ? 'una carta repetida' : quitadas + ' cartas repetidas'} de Personaje, Elemento o Lugar: fuera (solo puede haber una de cada)`); } catch (e) { } }
  return quitadas;
}
window.unicasRojas45 = unicasRojas45;
// (ojo: el beginGame de la base llama a su propia copia del startGame original, así que lo que envuelve a startGame no se
//  ejecuta al empezar una partida normal: se engancha también a beginGame, que es por donde pasan todas)
startGame = (o => function () { const r = o.apply(this, arguments); try { unicasRojas45(); render(); } catch (e) { console.warn('unicas45', e); } return r; })(startGame);
window.startGame = startGame;
// también aquí: Eli no se reparte al azar (modo prueba, partida local) si nadie la ha elegido
beginGame = sinT2_43((o => function () { const r = o.apply(this, arguments); try { unicasRojas45(); render(); } catch (e) { console.warn('unicas45', e); } return r; })(beginGame),
  () => { try { return (G && G.persAsign || []).map(p => p.name); } catch (e) { return []; } });
window.beginGame = beginGame;
resumeGame = (o => function () { const r = o.apply(this, arguments); try { if (unicasRojas45()) { render(); try { saveGame && saveGame(modoIA() ? 'ia' : undefined); } catch (e) { } } } catch (e) { } return r; })(resumeGame);
window.resumeGame = resumeGame;

// ── 3) Los hechizos e instantáneas de los rivales, siempre a la vista ──
cartaRival35 = function (pid, d) {
  if (RT23.auto()) return Promise.resolve(true);
  return new Promise(res => {
    let el = document.getElementById('rival35');
    if (!el) { el = document.createElement('div'); el.id = 'rival35'; document.body.appendChild(el); }
    const t = TPL_POR_ID[d.id] || d, src = CARD_IMAGES[d.id] || (() => { try { return _makeFaceRaw(cartaDeTpl(t)).toDataURL('image/jpeg', 0.9); } catch (e) { return ''; } })();
    const tipo = d.tipo === 'instantanea' ? 'una instantánea' : 'un hechizo';
    const que = d.todos ? `lanza ${tipo} que os afecta a todos` : d.usado ? `ha usado ${tipo}` : `usa ${tipo} contra ti`;
    el.innerHTML = `<div class="r35-fondo"></div><div class="r35-caja">
      <div class="r35-kick" style="--pc:${PC[d.actor % 8] || '#e0b050'}">${d.usado ? '✨' : '⚠️'} ${esc(d.nombreActor)} ${que}</div>
      ${src ? `<img class="r35-carta" src="${src}" alt="${esc(d.name)}">` : ''}
      <div class="r35-nom">${esc(d.emoji)} ${esc(d.name)}</div>
      ${d.desc ? `<div class="r45-desc">${esc(d.desc)}</div>` : ''}
      <button class="btn g r35-ok">Entendido</button></div>`;
    let hecho = false;
    const cerrar = () => { if (hecho) return; hecho = true; clearTimeout(tm); el.classList.remove('ver'); setTimeout(() => { if (!el.classList.contains('ver')) el.innerHTML = ''; }, 250); res(true); };
    const tm = setTimeout(cerrar, d.usado ? 9000 : 12000);
    el.querySelector('.r35-ok').onclick = cerrar; el.querySelector('.r35-fondo').onclick = cerrar;
    void el.offsetWidth; el.classList.add('ver');
    try { sfx.spell(); } catch (e) { }
  });
};
window.cartaRival35 = cartaRival35;
// después del efecto, a quien aún no la haya visto (si iba contra ti o contra todos, ya salió antes, como siempre)
async function ensenaUsado45(actor, card) {
  if (!G || !G.players || !card || !card.uid || RT23.auto() || !modoIA() || RED.modo === 'invitado') return;
  for (let i = 0; i < G.players.length; i++) {
    if (i === actor || !RT23.persona(i)) continue;
    const k = card.uid + ':' + i; if (VISTA35.has(k)) continue; VISTA35.add(k);
    const d = Object.assign(_cartaVisible35(card), { actor, nombreActor: shortName(actor), usado: true });
    if (RED.modo === 'anfitrion' && enRed25() && esRemoto(i)) { if (!RED.sinPersona) await pedir25(i, 'fn', { f: 'cartaRival35', a: [i, d] }); continue; }
    if (i === G.humano) await cartaRival35(i, d);
  }
}
window.ensenaUsado45 = ensenaUsado45;
Object.keys(EF).forEach(k => {
  const o = EF[k]; if (typeof o !== 'function' || o._v45) return;
  const w = async function (pid, card) {
    const r = await o.apply(this, arguments);
    try { if (r !== 'sinEfecto' && card && card.uid && (card.tipo_carta === 'hechizo' || card.tipo_carta === 'instantanea')) await ensenaUsado45(pid, card); } catch (e) { console.warn('rival45', e); }
    return r;
  };
  w._v45 = true; EF[k] = w;
});

// ── 2) Colección y mazos: Cartas · Mazos · Intercambios; temporadas y filtros dentro ──
M7.temporada = M7.temporada || 1;
function conPersonajes45(quedan, fn) {   // llama a fn con PERSONAJES_CARTAS reducido a los que cumplen «quedan», y lo deja como estaba
  const fuera = [];
  for (let i = PERSONAJES_CARTAS.length - 1; i >= 0; i--) if (!quedan(PERSONAJES_CARTAS[i])) fuera.unshift([i, PERSONAJES_CARTAS.splice(i, 1)[0]]);
  try { return fn(); } finally { fuera.forEach(([i, p]) => PERSONAJES_CARTAS.splice(Math.min(i, PERSONAJES_CARTAS.length), 0, p)); }
}
const _TIPOS45 = [['todas', 'Todas'], ['criatura', 'Criaturas'], ['legendaria', 'Legendarias'], ['hechizo', 'Hechizos'], ['instantanea', 'Instantáneas'], ['objeto', 'Objetos']];
const _tipoDe45 = t => { const k = tipoCartaTpl(t); return k === 'jose' ? 'criatura' : k; };
const _deTipo45 = (t, f) => !f || f === 'todas' || _tipoDe45(t) === f;
function temporadas45(onclick) {
  const t = M7.temporada === 2 ? 2 : 1;
  return `<div class="m45-temp"><button class="${t === 1 ? 'on' : ''}" onclick="${onclick(1)}">1.ª temporada</button><button class="t2 ${t === 2 ? 'on' : ''}" onclick="${onclick(2)}">2.ª temporada</button></div>`;
}
const _temporadaM7 = n => `M7.temporada=${n};M7.filtro='todas';M7.pinta()`;
M7.filtros = (o => function (enMazo) {
  let h = o.apply(this, arguments).replace(/<button class="e43-chip[^"]*"[^>]*>[\s\S]*?<\/button>/, '');
  const t2 = this.temporada === 2, solo = `<label class="m7-solo"><input type="checkbox" ${this.soloMias ? 'checked' : ''} onchange="M7.soloMias=this.checked;M7.pinta()"> Solo las que tengo</label>`;
  const chip = (k, n) => `<button class="${this.filtro === k ? 'on' : ''}" onclick="M7.filtro='${k}';M7.pinta()">${n}</button>`;
  if (t2) {
    const hay = _TIPOS45.filter(([k]) => k === 'todas' || T2_TPL.some(t => _deTipo45(t, k)));
    h = `<div class="m7-filtros m45-t2">${hay.map(([k, n]) => chip(k, n)).join('')}${enMazo ? '' : chip('personajes', 'Personajes')}${enMazo ? '' : solo}</div>`;
  } else if (!enMazo) {
    const esp = typeof _cuantasEsp14 === 'function' ? ` <small>${_cuantasEsp14()}/10</small>` : '';
    h = h.replace(/(<label class="m7-solo")/, `${chip('personajes', 'Personajes')}<button class="m14-tabesp ${this.filtro === 'especiales' ? 'on' : ''}" onclick="M7.filtro='especiales';M7.pinta()">★ Especiales${esp}</button>$1`);
  }
  return (enMazo ? temporadas45(_temporadaM7) : '') + h;
})(M7.filtros);
M7.cartasFiltradas = (o => function (soloMias = this.soloMias) {
  if (this.temporada !== 2) { const f = this.filtro; if (f === 't2' || f === 'personajes' || f === 'especiales') this.filtro = 'todas'; try { return o.call(this, soloMias); } finally { this.filtro = f; } }
  return T2_TPL.slice().sort((a, b) => a.n - b.n).filter(t => _deTipo45(t, this.filtro) && (!soloMias || COL.cartas[t.id] > 0));
})(M7.cartasFiltradas);
M7.p_coleccion = (o => function () {
  // los nombres viejos de pestañas siguen valiendo (enlaces de otras pantallas)
  if (this.tab === 't2') { this.tab = 'cartas'; this.temporada = 2; this.filtro = 'todas'; }
  if (this.tab === 'personajes' || this.tab === 'especiales') { this.filtro = this.tab; this.tab = 'cartas'; if (this.filtro === 'especiales') this.temporada = 1; }
  if (!['cartas', 'mazos', 'intercambio'].includes(this.tab)) this.tab = 'cartas';
  const llama = (tab, envolver = f => f()) => { const t0 = this.tab; this.tab = tab; try { return envolver(() => o.apply(this, arguments)); } finally { this.tab = t0; } };
  const sinTabs = h => h.replace(/^<div class="m7-tabs">[\s\S]*?<\/div>/, '');
  let pend = 0; try { pend = _tq17().pendientes.length; } catch (e) { }
  const tabs = `<div class="m7-tabs m45-tabs">
      <button class="${this.tab === 'cartas' ? 'on' : ''}" onclick="M7.tab='cartas';M7.pinta()">Cartas</button>
      <button class="${this.tab === 'mazos' ? 'on' : ''}" onclick="M7.tab='mazos';M7.pinta()">Mazos <small>${COL.mazos.length}</small></button>
      <button class="${this.tab === 'intercambio' ? 'on' : ''}" onclick="M7.tab='intercambio';M7.pinta()">🤝 Intercambios${pend ? ` <small>${pend}</small>` : ''}</button></div>`;
  if (this.tab === 'mazos') return tabs + sinTabs(llama('mazos'));
  if (this.tab === 'intercambio') return tabs + sinTabs(llama('intercambio'));
  const t2 = this.temporada === 2;
  if (t2 && !['todas', 'criatura', 'legendaria', 'hechizo', 'personajes'].includes(this.filtro)) this.filtro = 'todas';
  const temp = temporadas45(_temporadaM7);
  if (this.filtro === 'personajes') {
    const quedan = t2 ? (p => !!p.t2) : (p => !p.t2);
    return tabs + temp + this.filtros(false) + sinTabs(llama('personajes', f => conPersonajes45(quedan, f)));
  }
  if (this.filtro === 'especiales') return tabs + temp + this.filtros(false) + sinTabs(llama('especiales'));
  if (!t2) return tabs + temp + sinTabs(llama('cartas'));
  const d = T2_TPL.filter(t => COL.cartas[t.id] > 0).length, lista = this.cartasFiltradas();
  return tabs + temp + `<div class="m7-prog e43-prog"><div><b>${d}</b> de ${T2_TPL.length} cartas de la 2.ª temporada</div><div class="bar"><i style="width:${(100 * d / T2_TPL.length).toFixed(1)}%"></i></div>
      <small>Salen en el sobre morado del evento de diciembre: gana a Eli para conseguirlo.</small></div>
    ${this.filtros(false)}
    <div class="m7-grid">${lista.map(t => this.celda(t)).join('') || '<p class="m7-p">Ninguna con este filtro.</p>'}</div>
    <p class="m7-p"><button class="btn e43-btn" onclick="M7.ir('evento')">❄️ Ir al evento de diciembre</button></p>`;
})(M7.p_coleccion);
// al elegir cartas para un intercambio: también por temporada y por tipo
INT17.tipo = INT17.tipo || 'todas';
_rejilla17 = (o => function (ids, que, cuenta) {
  const t2 = M7.temporada === 2, I = INT17;
  if (t2) {
    const ok = t => que === 'da' ? COL.cartas[t.id] > 0 : (I.modo === 'local' ? cuenta && cuenta[t.id] > 0 : true);
    ids = T2_TPL.filter(ok).map(t => t.id);
  }
  const hay = _TIPOS45.filter(([k]) => k === 'todas' || ids.some(id => _deTipo45(TPL_POR_ID[id], k)));
  if (!hay.some(([k]) => k === I.tipo)) I.tipo = 'todas';
  const filtradas = ids.filter(id => _deTipo45(TPL_POR_ID[id], I.tipo));
  const tipos = `<div class="m7-filtros m45-tipos">${hay.map(([k, n]) => `<button class="${I.tipo === k ? 'on' : ''}" onclick="INT17.tipo='${k}';M7.pinta()">${n}</button>`).join('')}</div>`;
  const temp = temporadas45(n => `M7.temporada=${n};INT17.tipo='todas';INT17.rar='';M7.pinta()`);
  return temp + tipos + (filtradas.length ? o.call(this, filtradas, que, cuenta) : `<p class="m7-p">${t2 ? (que === 'da' ? 'Aún no tienes cartas de la 2.ª temporada: salen en el sobre morado del evento de diciembre.' : 'Tu colega no tiene cartas de la 2.ª temporada.') : 'Ninguna con este filtro.'}</p>`);
})(_rejilla17);

// ── 1) El botón de atrás del móvil ──
const ATRAS45 = {
  listo: false, salir: 0,
  init() {
    if (this.listo || !window.history || !history.pushState) return; this.listo = true;
    try { history.replaceState({ cdc45: 'base' }, ''); history.pushState({ cdc45: 'app' }, ''); } catch (e) { this.listo = false; return; }
    window.addEventListener('popstate', () => this.atras());
  },
  rearma() { try { if (!history.state || history.state.cdc45 !== 'app') history.pushState({ cdc45: 'app' }, ''); } catch (e) { } },
  aviso(t) { try { if (typeof M7 !== 'undefined' && M7.abierto()) M7.aviso(t); else if (typeof showToast === 'function') showToast(t); else M7.aviso(t); } catch (e) { } },
  enPartida() { try { return !!(G && G.players && G.players.length && !G.finished); } catch (e) { return false; } },
  // un paso atrás: cierra lo de más arriba. Devuelve 'salir' si ya no queda nada que cerrar (en el inicio)
  paso() {
    const vis = id => { const e = document.getElementById(id); return e && (e.classList.contains('ver') || e.classList.contains('show') || e.className === 'show'); };
    if (typeof ZOOM34 !== 'undefined' && ZOOM34.abierto) { cerrarZoom34(); return 'hecho'; }
    if (vis('rival35')) { const b = document.querySelector('#rival35 .r35-ok'); if (b) b.click(); return 'hecho'; }
    if (vis('tuto16')) { T16.cerrar(); return 'hecho'; }
    if (typeof SOBRE7 !== 'undefined' && SOBRE7.on) { if (SOBRE7.fase === 'resumen') s7Cerrar(); else s7Saltar(); return 'hecho'; }
    if (typeof M10 !== 'undefined' && M10.abierto) { M10.cerrarChat(); return 'hecho'; }
    const ov = document.getElementById('overlay');
    if (ov && ov.style.display === 'flex') {
      if (_uiResolve) { this.aviso('Elige una opción para seguir'); return 'hecho'; }
      closePoster(); return 'hecho';
    }
    if (M7.abierto()) {
      if (M7.pila.length > 1) { M7.atras(); return 'hecho'; }
      return 'salir';   // en el inicio del menú no hay «anterior»
    }
    if (this.enPartida()) { M9.salirPartida(); return 'hecho'; }
    return 'salir';
  },
  atras() {
    let r = 'hecho'; try { r = this.paso(); } catch (e) { console.warn('atras45', e); }
    if (r !== 'salir') { this.salir = 0; this.rearma(); return; }
    // en el inicio: hay que darle otra vez para salir (si no, se queda)
    this.aviso('Pulsa atrás otra vez para salir');
    clearTimeout(this.salir); this.salir = setTimeout(() => { this.salir = 0; this.rearma(); }, 2200);
  },
};
window.ATRAS45 = ATRAS45;
if (document.readyState === 'complete') ATRAS45.init(); else window.addEventListener('load', () => ATRAS45.init());
