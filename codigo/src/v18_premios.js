// ══════════════ v18 · PREMIOS: UN SOLO REQUISITO CADA UNO, Y MÁS VARIADOS ══════════════
// Cada premio se desbloquea con una sola cosa (o comprándolo con ClubCamperas). Los escenarios ya solo piden su capítulo.
// Además de capítulos, cartas, victorias, tratos o sobres, ahora hay requisitos de tutorial, multijugador,
// intercambios de cartas y… derrotas (la ficha de carbón).
// Lo que ya tenías desbloqueado con los requisitos de antes se queda: se apunta en COL.premios.logrados.

// ── Requisitos nuevos ──
const _tuto18 = () => { try { const E = _t16Estado(); return TUTO16.filter(x => E.hecho[x.id]).length; } catch (e) { return 0; } };
const _derrotas18 = () => Math.max(0, (COL.stats.ia || 0) - (COL.stats.iaGanadas || 0));
Object.assign(C9, {
  tutorial: n => [n >= TUTO16.length ? `Completa el tutorial «Cómo se juega» (los ${TUTO16.length} temas)` : `Completa ${n} temas del tutorial «Cómo se juega»`, () => _tuto18() >= n, () => [_tuto18(), n]],
  multi: n => [`Juega ${n} partida${n > 1 ? 's' : ''} multijugador en un solo dispositivo`, () => (COL.stats.prueba || 0) >= n, () => [COL.stats.prueba || 0, n]],
  intercambios: n => [`Haz ${n} intercambio${n > 1 ? 's' : ''} de cartas con otros jugadores`, () => (COL.stats.intercambios || 0) >= n, () => [COL.stats.intercambios || 0, n]],
  derrotas: n => [`Pierde ${n} partidas contra la IA`, () => _derrotas18() >= n, () => [_derrotas18(), n]],
});

// ── Un solo requisito por premio, y más variedad ──
const REQ18 = {
  esc_bar: [C9.cap('n2')], esc_montana: [C9.cap('n5')], esc_rural: [C9.cap('n7')], esc_cerveceria: [C9.cap('n9')], esc_playa: [C9.cap('n12')],
  ja_estrella: [C9.multi(3)],      // antes: capítulo 3
  ta_picnic: [C9.multi(5)],        // antes: jugar 5 partidas
  fu_scout: [C9.tutorial(TUTO16.length)],   // antes: capítulo 3
  fr_emojis2: [C9.tutorial(3)],    // antes: capítulo 3
  fu_pop80: [C9.intercambios(5)],  // antes: 15 tratos
};
Object.entries(REQ18).forEach(([id, c]) => { const x = PREMIO[id]; if (!x) return; x._cond17 = x.cond; x.cond = c; });
// cualquier otro con más de una forma de conseguirlo se queda con la primera
PREMIOS.forEach(x => { if (x.cond && x.cond.length > 1) { x._cond17 = x._cond17 || x.cond; x.cond = [x.cond[0]]; } });

// ── Lo que ya tenías se queda ──
const _ok18 = c => { try { return !!c[1](); } catch (e) { return false; } };
function _premiosMigrar18() {
  const P = COL.premios; if (!P) return;
  P.logrados = P.logrados || [];
  if (!P.v18) {
    P.v18 = 1;
    const ya = PREMIOS.filter(x => x._cond17 && !x.gratis && !P.comprados.includes(x.id) && x._cond17.some(_ok18)).map(x => x.id);
    P.logrados = [...new Set([...P.logrados, ...ya])];
  }
  if (COL.stats && COL.stats.intercambios === undefined) COL.stats.intercambios = (COL.trueques && COL.trueques.historial && COL.trueques.historial.length) || 0;
}
_premiosMigrar18();
colCargar = (o => function () { const r = o.apply(this, arguments); _premiosMigrar18(); return r; })(colCargar);
window.colCargar = colCargar;
premioTiene = (o => function (id) { if (o.apply(this, arguments)) return true; const P = COL.premios; return !!(P && P.logrados && P.logrados.includes(id)); })(premioTiene);
window.premioTiene = premioTiene;
// si lo tienes por el requisito de antes, se enseña ese (tachado) y no el nuevo
premioCondTxt = (o => function (x, corto) {
  if (x && x._cond17 && COL.premios && (COL.premios.logrados || []).includes(x.id) && !(x.cond || []).some(_ok18)) {
    const c = x._cond17.find(_ok18) || x._cond17[0]; return c[0];
  }
  return o.apply(this, arguments);
})(premioCondTxt);
window.premioCondTxt = premioCondTxt;
// al juntar lo del invitado con una cuenta de Google, también se juntan los premios que se quedaron
if (typeof juntarColecciones17 === 'function') {
  juntarColecciones17 = (o => function (a, b) {
    const la = (a.premios && a.premios.logrados) || [], lb = (b.premios && b.premios.logrados) || [];
    const r = o.apply(this, arguments);
    if (r.premios) r.premios.logrados = [...new Set([...la, ...lb])];
    return r;
  })(juntarColecciones17);
}

// ── Cada intercambio cerrado cuenta (para los premios de intercambios) ──
_hist17 = (o => function (col, h) { const r = o.apply(this, arguments); try { col.stats = col.stats || {}; col.stats.intercambios = (col.stats.intercambios || 0) + 1; } catch (e) { } return r; })(_hist17);
// el tutorial también desbloquea: al aprobar un tema, se avisa si cae algún premio
T16.responde = (o => function () {
  const antes = new Set(PREMIOS.filter(x => !x.gratis && premioTiene(x.id)).map(x => x.id));
  const r = o.apply(this, arguments);
  try { const nuevos = PREMIOS.filter(x => !x.gratis && !antes.has(x.id) && premioTiene(x.id)); if (nuevos.length) { const el = document.querySelector('#tuto16 .t16-paso'), t = `🎁 <b>Premio desbloqueado:</b> ${nuevos.map(x => esc(x.nombre)).join(', ')}. Lo tienes en Premios.`; if (el) el.insertAdjacentHTML('beforeend', `<p class="t16-exp ok m18-premio">${t}</p>`); else M7.aviso(t.replace(/<[^>]+>/g, '')); } } catch (e) { }
  return r;
})(T16.responde);
