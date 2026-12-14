// ══════════════ v35 · REGLAS PARA CREAR TU BARAJA Y QUITAR UNA CARTA VOLVIENDO A TOCARLA ══════════════
// Reglas que dio Ser:
//   · 40 cartas exactas, sin excepciones.
//   · Mínimo 20 criaturas (las legendarias y los Jose cuentan como criaturas). Máximo 3 criaturas legendarias.
//   · Máximo 10 hechizos, 6 instantáneas y 8 objetos (puede haber 0 de cada).
//   · Hasta 2 copias de la misma carta (antes las legendarias iban de una en una).
// En el editor, tocar una carta la mete; cuando ya está todas las veces que se puede (o no cabe más de su tipo),
// el siguiente toque la quita del mazo.
const REGLAS_MAZO35 = { total: TAM_MAZO, minCri: 20, maxLeg: 3, max: { hechizo: 10, instantanea: 6, objeto: 8 } };
const NOMBRE35 = { criatura: ['criatura', 'criaturas'], legendaria: ['legendaria', 'legendarias'], hechizo: ['hechizo', 'hechizos'], instantanea: ['instantánea', 'instantáneas'], objeto: ['objeto', 'objetos'] };
const _pl35 = (n, k) => `${n} ${NOMBRE35[k][n === 1 ? 0 : 1]}`;
function grupoMazo35(t) { const k = tipoCartaTpl(t); return k === 'jose' ? 'criatura' : k; }
maxCopias = function () { return 2; };
window.maxCopias = maxCopias;
function cuentasMazo35(m) {
  const c = { total: 0, cri: 0, leg: 0, hechizo: 0, instantanea: 0, objeto: 0 };
  Object.entries(m.cartas || {}).forEach(([id, k]) => {
    const t = TPL_POR_ID[id]; if (!t || !(k > 0)) return;
    c.total += k; const g = grupoMazo35(t);
    if (g === 'criatura' || g === 'legendaria') c.cri += k;
    if (g === 'legendaria') c.leg += k;
    if (g in c && g !== 'criatura' && g !== 'legendaria') c[g] += k;
  });
  return c;
}
mazoValido = function (m) {
  const c = cuentasMazo35(m), R = REGLAS_MAZO35, f = [];
  const malas = Object.entries(m.cartas || {}).filter(([id, k]) => !TPL_POR_ID[id] || k > Math.min(maxCopias(TPL_POR_ID[id]), COL.cartas[id] || 0));
  if (c.total < R.total) f.push(`faltan ${R.total - c.total} cartas`); else if (c.total > R.total) f.push(`sobran ${c.total - R.total} cartas`);
  if (c.cri < R.minCri) f.push(`faltan ${_pl35(R.minCri - c.cri, 'criatura')}`);
  if (c.leg > R.maxLeg) f.push(`sobran ${_pl35(c.leg - R.maxLeg, 'legendaria')}`);
  for (const k of ['hechizo', 'instantanea', 'objeto']) if (c[k] > R.max[k]) f.push(`sobran ${_pl35(c[k] - R.max[k], k)}`);
  if (malas.length) f.push('revisa las copias');
  return { n: c.total, ok: !f.length, malas, c, fallos: f };
};
window.mazoValido = mazoValido;
// por qué no cabe una copia más (o null si cabe)
function bloqueo35(m, t) {
  const c = cuentasMazo35(m), R = REGLAS_MAZO35, g = grupoMazo35(t);
  if (c.total >= R.total) return `El mazo ya tiene ${R.total} cartas`;
  if (g === 'legendaria' && c.leg >= R.maxLeg) return `Como mucho ${R.maxLeg} criaturas legendarias`;
  if (R.max[g] !== undefined && c[g] >= R.max[g]) return `Como mucho ${_pl35(R.max[g], g)}`;
  if (g !== 'criatura' && g !== 'legendaria' && (c.total - c.cri) >= R.total - R.minCri) return `Tiene que haber sitio para ${R.minCri} criaturas: como mucho ${R.total - R.minCri} cartas que no sean criaturas`;
  return null;
}
window.bloqueo35 = bloqueo35;
M7.meter = function (id) {
  const m = this._mazo(), t = TPL_POR_ID[id]; if (!m || !t) return;
  const k = m.cartas[id] || 0, max = Math.min(maxCopias(t), COL.cartas[id] || 0);
  const quitar = () => { delete m.cartas[id]; colGuardar(); this.pintaConScroll(); };
  if (!max) { M7.aviso('No tienes esta carta'); return; }
  if (k >= max) return quitar();   // ya está todas las veces que se puede: el toque la quita
  const por = bloqueo35(m, t);
  if (por) { if (k > 0) return quitar(); M7.aviso(por); return; }
  m.cartas[id] = k + 1; colGuardar(); this.pintaConScroll();
};
M7.reglas35 = function () {
  const R = REGLAS_MAZO35;
  ui.aviso({ kick: 'Tu baraja', titulo: 'Reglas para crear tu baraja', emoji: '🃏', texto: `<ul style="text-align:left;margin:6px 0 0;padding-left:18px;line-height:1.45">
    <li><b>${R.total} cartas exactas</b>, sin excepciones.</li>
    <li>Mínimo <b>${R.minCri} criaturas</b>, incluyendo las legendarias.</li>
    <li>Máximo <b>${R.maxLeg} criaturas legendarias</b>.</li>
    <li>Máximo <b>${R.max.instantanea} instantáneas</b>, <b>${R.max.objeto} objetos</b> y <b>${R.max.hechizo} hechizos</b>. Puedes llevar 0 de cada.</li>
    <li>Hasta <b>2 copias</b> de la misma carta (no 3 ni más).</li></ul>
    <p style="margin-top:8px">Toca una carta para meterla; si ya está todas las veces que se puede, el siguiente toque la quita.</p>` });
};
// la barra con las cuentas del mazo, debajo del nombre
function barraReglas35(m) {
  const v = mazoValido(m), c = v.c, R = REGLAS_MAZO35;
  const s = (txt, n, lim, min) => { const cls = min ? (n >= lim ? 'ok' : 'falta') : n > lim ? 'mal' : n === lim ? 'lleno' : ''; return `<span class="${cls}">${txt} <b>${n}</b>/${lim}${min ? '+' : ''}</span>`; };
  return `<div class="m35-reglas">${s('🐾 Criaturas', c.cri, R.minCri, true)}${s('👑 Legendarias', c.leg, R.maxLeg)}${s('📖 Hechizos', c.hechizo, R.max.hechizo)}${s('⚡ Instantáneas', c.instantanea, R.max.instantanea)}${s('🧪 Objetos', c.objeto, R.max.objeto)}<button class="m35-info" onclick="M7.reglas35()">Reglas</button></div>`;
}
M7.p_mazo = (o => function () {
  let h = o.apply(this, arguments);
  try {
    const m = this._mazo(); if (!m) return h;
    const v = mazoValido(m);
    h = h.replace(/(<div class="m7-mzcuenta(?: ok)?"><b>\d+<\/b>\/\d+<small>)[^<]*(<\/small><\/div>)/, `$1${v.ok ? 'listo' : esc(v.fallos[0] || '')}$2`);
    h = h.replace('<details class="m7-lista"', barraReglas35(m) + '<details class="m7-lista"');
    h = h.replace('<p class="m7-p">Toca una carta de abajo para meterla.</p>', '<p class="m7-p">Toca una carta de abajo para meterla; vuelve a tocarla para quitarla.</p>');
  } catch (e) { console.warn('mazo35', e); }
  return h;
})(M7.p_mazo);
M7.listaMazos = function () {
  const ms = COL.mazos, R = REGLAS_MAZO35;
  return `<div class="m7-sec"><p class="m7-p">Un mazo tiene ${R.total} cartas de tu colección: al menos ${R.minCri} criaturas (como mucho ${R.maxLeg} legendarias), hasta ${R.max.hechizo} hechizos, ${R.max.instantanea} instantáneas y ${R.max.objeto} objetos, y como mucho 2 copias de cada carta. <a href="#" onclick="M7.reglas35();return false">Ver las reglas</a></p>
      <button class="btn g" onclick="M7.nuevoMazo()">+ Nuevo mazo</button></div>
      <div class="m7-mazos">${ms.map(m => { const v = mazoValido(m); return `<div class="m7-mz${v.ok ? ' ok' : ''}"><div><b>${esc(m.nombre)}</b><small>${v.n}/${R.total} cartas${v.ok ? ' · listo para jugar' : v.fallos.length ? ' · ' + esc(v.fallos[0]) : ''}${m.id === COL.mazoActivo ? ' · ★ en uso' : ''}</small></div>
        <button class="btn sm" onclick="M7.editarMazo('${m.id}')">Editar</button><button class="btn sm" onclick="M7.usarMazo('${m.id}')">Usar</button><button class="btn sm danger" onclick="M7.borrarMazo('${m.id}')">Borrar</button></div>`; }).join('') || '<p class="m7-p">Aún no tienes mazos.</p>'}</div>`;
};
