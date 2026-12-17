// ══════════════ v9 · PREMIOS: escenarios, avatares, jarras y tapetes ══════════════
// Cada premio se consigue de dos formas: avanzando (capítulos, cartas, puntos ganados, victorias…) o comprándolo con 🏅.
// Lo elegido se guarda en la cuenta: COL.premios = { comprados, vistos, usar: { avatar, jarra, tapete } }.

const _capHecho = id => { try { return HISTORIA.hecho(id); } catch (e) { return false; } };
const _capNum = id => HISTORIA.caps.findIndex(c => c.id === (HISTORIA.AHORA[id] || id)) + 1;
const _cuantas = {
  cartas: () => colDistintas(),
  ganados: () => COL.stats.ganados || 0,
  ia: () => COL.stats.iaGanadas || 0,
  legend: () => POOL_POR_RAREZA.L.filter(t => (COL.cartas[t.id] || 0) > 0).length,
  jose: () => POOL.filter(t => tipoCartaTpl(t) === 'jose' && (COL.cartas[t.id] || 0) > 0).length,
  pers: () => HISTORIA.desbloqueados().length,
};
// condiciones: [texto, se cumple, [llevas, meta]]
const C9 = {
  cap: id => { const c = HISTORIA.porId(HISTORIA.AHORA[id] || id); return [`Gana a ${c ? c.rivales[0] : '…'} en el modo historia (nivel ${_capNum(id)})`, () => _capHecho(id)]; },
  cartas: n => [`Consigue ${n} cartas distintas`, () => _cuantas.cartas() >= n, () => [_cuantas.cartas(), n]],
  ganados: n => [`Gana ${n.toLocaleString('es-ES')} ClubCamperas en total`, () => _cuantas.ganados() >= n, () => [_cuantas.ganados(), n]],
  ia: n => [`Gana ${n} partida${n > 1 ? 's' : ''} contra la IA`, () => _cuantas.ia() >= n, () => [_cuantas.ia(), n]],
  legend: n => [`Reúne ${n} legendarias`, () => _cuantas.legend() >= n, () => [_cuantas.legend(), n]],
  jose: () => ['Reúne a los 5 Jose', () => _cuantas.jose() >= 5, () => [_cuantas.jose(), 5]],
  pers: n => [`Desbloquea a los ${n} personajes`, () => _cuantas.pers() >= n, () => [_cuantas.pers(), n]],
  dorado: () => ['Abre un sobre dorado', () => (COL.stats.dorados || 0) >= 1],
  personaje: n => [`Desbloquea a ${n} en el modo historia`, () => HISTORIA.desbloqueados().includes(n)],
};

const TAPETES = {
  azul: ['#24578c', '#1b4675', '#123257'], verde: ['#2a7a4a', '#1f6038', '#123f24'], granate: ['#8a2a32', '#6e1f27', '#48121a'],
  negro: ['#3d3936', '#2a2725', '#171514'], morado: ['#5e3a8a', '#4a2c70', '#2e1a4a'],
};

const PREMIOS = [
  // ── Escenarios (la terraza es de todos) ──
  { id: 'esc_terraza', tipo: 'escenario', ref: 'terraza', gratis: true },
  { id: 'esc_bar', tipo: 'escenario', ref: 'bar', precio: 300, cond: [C9.cap('n2'), C9.cartas(40)] },
  { id: 'esc_montana', tipo: 'escenario', ref: 'montana', precio: 400, cond: [C9.cap('n5'), C9.cartas(80)] },
  { id: 'esc_rural', tipo: 'escenario', ref: 'rural', precio: 400, cond: [C9.cap('n7'), C9.ganados(1500)] },
  { id: 'esc_cerveceria', tipo: 'escenario', ref: 'cerveceria', precio: 500, cond: [C9.cap('n9'), C9.ganados(3000)] },
  { id: 'esc_playa', tipo: 'escenario', ref: 'playa', precio: 600, cond: [C9.cap('n12'), C9.cartas(120)] },
  // ── Avatares dibujados ──
  { id: 'av_farol', tipo: 'avatar', nombre: 'Farolillo', gratis: true },
  { id: 'av_ficha', tipo: 'avatar', nombre: 'Ficha Ferlaner', gratis: true },
  { id: 'av_jarra', tipo: 'avatar', nombre: 'La caña', gratis: true },
  { id: 'av_naipe', tipo: 'avatar', nombre: 'Naipe del Club', precio: 150 },
  { id: 'av_luna', tipo: 'avatar', nombre: 'Luna de la terraza', precio: 150 },
  { id: 'av_hoguera', tipo: 'avatar', nombre: 'Hoguera', precio: 200, cond: [C9.cap('c3')] },
  { id: 'av_pretzel', tipo: 'avatar', nombre: 'Pretzel', precio: 200, cond: [C9.cap('c5')] },
  { id: 'av_ola', tipo: 'avatar', nombre: 'Atardecer', precio: 200, cond: [C9.cap('c6')] },
  { id: 'av_dorado', tipo: 'avatar', nombre: 'Sobre dorado', precio: 400, cond: [C9.dorado()] },
  { id: 'av_corona', tipo: 'avatar', nombre: 'Corona legendaria', precio: 400, cond: [C9.legend(5)] },
  { id: 'av_jose', tipo: 'avatar', nombre: 'Los cinco Jose', precio: 500, cond: [C9.jose()] },
  { id: 'av_socio', tipo: 'avatar', nombre: 'Socio de honor', precio: null, cond: [C9.cap('c10')] },
  // (los 20 avatares con la foto de cada personaje se añaden abajo)
  // ── Jarras: cómo se ven en la mesa las fichas de Trato (jarra) y de Supertrato (cada 3) ──
  { id: 'ja_cana', tipo: 'jarra', ref: 'cana', nombre: 'Caña del Club', desc: 'Jarra de caña · botellín', gratis: true },
  { id: 'ja_barro', tipo: 'jarra', ref: 'barro', nombre: 'Jarra de barro', desc: 'Jarra de barro · porrón de tinto', precio: 300, cond: [C9.cap('c4')] },
  { id: 'ja_tinto', tipo: 'jarra', ref: 'tinto', nombre: 'Copa de tinto', desc: 'Copa de vino · botella de reserva', precio: 350, cond: [C9.cartas(60)] },
  { id: 'ja_bavara', tipo: 'jarra', ref: 'bavara', nombre: 'Jarra bávara', desc: 'Jarra de gres con tapa · barril', precio: 400, cond: [C9.cap('c5')] },
  { id: 'ja_dorada', tipo: 'jarra', ref: 'dorada', nombre: 'Jarra de oro', desc: 'Jarra dorada · copa de campeón', precio: 800, cond: [C9.ia(10)] },
  // ── Tapetes de la mesa ──
  { id: 'ta_azul', tipo: 'tapete', ref: 'azul', nombre: 'Azul Club', gratis: true },
  { id: 'ta_verde', tipo: 'tapete', ref: 'verde', nombre: 'Verde casino', precio: 200, cond: [C9.cartas(30)] },
  { id: 'ta_granate', tipo: 'tapete', ref: 'granate', nombre: 'Granate', precio: 250, cond: [C9.ia(3)] },
  { id: 'ta_negro', tipo: 'tapete', ref: 'negro', nombre: 'Negro noche', precio: 300, cond: [C9.ganados(2000)] },
  { id: 'ta_morado', tipo: 'tapete', ref: 'morado', nombre: 'Morado de los 20', precio: 600, cond: [C9.pers(20)] },
];
PERSONAJES_CARTAS.forEach(p => PREMIOS.push({ id: 'av_' + p.id, tipo: 'avatar', nombre: p.name, per: p, precio: 250, cond: [C9.personaje(p.name)] }));
const PREMIO = Object.fromEntries(PREMIOS.map(x => [x.id, x]));
PREMIOS.filter(x => x.tipo === 'escenario').forEach(x => { const E = ESCENARIOS[x.ref]; x.nombre = E.nombre; x.desc = E.desc; });

// ── Estado ──
function _premiosMigrar() {
  if (!COL.premios) COL.premios = { comprados: [], vistos: [], usar: {} };
  const P = COL.premios; P.comprados = P.comprados || []; P.vistos = P.vistos || []; P.usar = Object.assign({ avatar: null, jarra: 'cana', tapete: 'azul' }, P.usar || {});
  if (COL.stats.ganados === undefined) COL.stats.ganados = (COL.puntos || 0) + (COL.stats.sobres || 0) * PRECIO_SOBRE;
  if (!P.iniciado) { P.iniciado = 1; P.vistos = PREMIOS.filter(x => premioTiene(x.id)).map(x => x.id); }   // lo que ya tenías no sale como «nuevo»
}
function premioTiene(id) {
  const x = PREMIO[id]; if (!x) return false;
  if (x.gratis || (COL.premios && COL.premios.comprados.includes(id))) return true;
  return !!(x.cond && x.cond.some(c => { try { return c[1](); } catch (e) { return false; } }));
}
function premioCondTxt(x, corto) {
  if (!x.cond) return '';
  return x.cond.map(c => { const p = c[2] && c[2](); return c[0] + (p && !corto ? ` (${Math.min(p[0], p[1]).toLocaleString('es-ES')}/${p[1].toLocaleString('es-ES')})` : ''); }).join(' o ');
}
function comprarPremio(id) {
  const x = PREMIO[id]; if (!x || premioTiene(id) || !x.precio) return false;
  if ((COL.puntos || 0) < x.precio) return false;
  COL.puntos -= x.precio; COL.premios.comprados.push(id); if (!COL.premios.vistos.includes(id)) COL.premios.vistos.push(id);
  colGuardar(); return true;
}
// premios que se acaban de conseguir avanzando (no comprados): se marcan como vistos al leerlos
function premiosNuevos(marcar = true) {
  const n = PREMIOS.filter(x => !x.gratis && !COL.premios.vistos.includes(x.id) && premioTiene(x.id));
  if (marcar && n.length) { n.forEach(x => COL.premios.vistos.push(x.id)); colGuardar(); }
  return n;
}
function escenarioLibre(ref) { return premioTiene('esc_' + ref); }
function jarraActual() { const r = COL.premios && COL.premios.usar.jarra; return r && premioTiene('ja_' + r) ? r : 'cana'; }
function tapeteActual() { const r = COL.premios && COL.premios.usar.tapete; return r && premioTiene('ta_' + r) ? r : 'azul'; }
function tapeteColores() { return TAPETES[tapeteActual()] || TAPETES.azul; }
colSumar = (o => function (p) { if (p > 0) COL.stats.ganados = (COL.stats.ganados || 0) + p; return o.apply(this, arguments); })(colSumar);
colCargar = (o => function () { const r = o.apply(this, arguments); _premiosMigrar(); return r; })(colCargar);
window.colSumar = colSumar; window.colCargar = colCargar;
_premiosMigrar();

// ══ Avatares: medallón de 192 px dibujado en lienzo (o la foto del personaje) ══
const _AV = new Map(), _AVIMG = {};
Object.entries(typeof AV_FOTOS !== 'undefined' ? AV_FOTOS : {}).forEach(([n, u]) => { const i = new Image(); i.src = u; _AVIMG[n] = i; });
const AV_FONDO = {
  av_farol: ['#1d2b55', '#0b1230'], av_ficha: ['#9a2a22', '#4e100c'], av_jarra: ['#2f6b3a', '#123a1c'], av_naipe: ['#3a2a20', '#140c08'],
  av_luna: ['#2b2a66', '#0d0c2a'], av_hoguera: ['#4a2410', '#160804'], av_pretzel: ['#e8eef8', '#9ab4dc'], av_ola: ['#e8804a', '#5a2a5a'],
  av_dorado: ['#2a2012', '#0e0904'], av_corona: ['#5a2a7a', '#22103a'], av_jose: ['#1f5a5a', '#0a2626'], av_socio: ['#2f6b3a', '#0e2a14'],
};
function _avBase(x, R, c1, c2) {
  const g = x.createRadialGradient(R * 0.8, R * 0.7, R * 0.1, R, R, R * 1.05); g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, Math.PI * 2); x.fill();
}
function _avAro(x, R) {
  x.strokeStyle = '#f0d48a'; x.lineWidth = R * 0.07; x.beginPath(); x.arc(R, R, R * 0.93, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(27,20,16,.55)'; x.lineWidth = R * 0.02; x.beginPath(); x.arc(R, R, R * 0.86, 0, Math.PI * 2); x.stroke();
}
const _estrella = (x, cx, cy, r, n = 5, k = 0.45) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * k : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); };
const AV_DIBUJO = {
  av_farol(x, R) {
    x.fillStyle = 'rgba(255,190,90,.25)'; x.beginPath(); x.arc(R, R * 1.05, R * 0.62, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#1b1410'; x.lineWidth = R * 0.03; x.beginPath(); x.moveTo(R, R * 0.22); x.lineTo(R, R * 0.42); x.stroke();
    const g = x.createRadialGradient(R * 0.9, R, R * 0.05, R, R * 1.05, R * 0.5); g.addColorStop(0, '#ffe7a0'); g.addColorStop(0.5, '#f06a2a'); g.addColorStop(1, '#a8261a');
    x.fillStyle = g; x.beginPath(); x.ellipse(R, R * 1.05, R * 0.42, R * 0.52, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(90,20,10,.55)'; x.lineWidth = R * 0.022;
    [-0.25, 0, 0.25].forEach(k => { x.beginPath(); x.ellipse(R, R * 1.05, R * 0.42 * Math.abs(Math.cos(k * 3.5)) + 1, R * 0.52, 0, 0, Math.PI * 2); x.stroke(); });
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(R - R * 0.42 * Math.sqrt(1 - (i / 2.6) ** 2), R * 1.05 + i * R * 0.19); x.lineTo(R + R * 0.42 * Math.sqrt(1 - (i / 2.6) ** 2), R * 1.05 + i * R * 0.19); x.stroke(); }
    x.fillStyle = '#1b1410'; x.fillRect(R - R * 0.2, R * 0.47, R * 0.4, R * 0.1); x.fillRect(R - R * 0.2, R * 1.53, R * 0.4, R * 0.1);
  },
  av_ficha(x, R) {
    const g = x.createLinearGradient(R * 0.4, R * 0.4, R * 1.6, R * 1.6); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.45, '#d6a84a'); g.addColorStop(1, '#7a5214');
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R * 0.6, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#7a5214'; x.lineWidth = R * 0.04; x.beginPath(); x.arc(R, R, R * 0.5, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(R + Math.cos(a) * R * 0.53, R + Math.sin(a) * R * 0.53); x.lineTo(R + Math.cos(a) * R * 0.58, R + Math.sin(a) * R * 0.58); x.stroke(); }
    x.fillStyle = '#5a3a0c'; x.font = `${Math.round(R * 0.62)}px 'CdC Fat', Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('F', R, R * 1.04);
  },
  av_jarra(x, R) {
    x.fillStyle = 'rgba(255,255,255,.18)'; x.strokeStyle = '#f3e7c9'; x.lineWidth = R * 0.06;
    x.beginPath(); x.arc(R * 1.36, R * 1.08, R * 0.2, -Math.PI / 2, Math.PI / 2); x.stroke();
    const g = x.createLinearGradient(R * 0.6, 0, R * 1.36, 0); g.addColorStop(0, '#c87a12'); g.addColorStop(0.5, '#f4b42a'); g.addColorStop(1, '#b86a08');
    x.fillStyle = g; x.beginPath(); x.moveTo(R * 0.62, R * 0.72); x.lineTo(R * 1.34, R * 0.72); x.lineTo(R * 1.3, R * 1.5); x.quadraticCurveTo(R, R * 1.58, R * 0.66, R * 1.5); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = R * 0.035; x.beginPath(); x.moveTo(R * 0.74, R * 0.82); x.lineTo(R * 0.76, R * 1.4); x.stroke();
    x.fillStyle = '#fbf5e6'; x.beginPath(); [[0.66, 0.74, 0.16], [0.88, 0.62, 0.2], [1.12, 0.64, 0.19], [1.3, 0.76, 0.14]].forEach(([a, b, r]) => { x.moveTo(R * a + R * r, R * b); x.arc(R * a, R * b, R * r, 0, Math.PI * 2); }); x.fill();
  },
  av_naipe(x, R) {
    x.save(); x.translate(R, R); x.rotate(-0.18);
    x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, -R * 0.4 + 6, -R * 0.56 + 6, R * 0.8, R * 1.12, R * 0.08); x.fill();
    x.fillStyle = '#f6ecd2'; rr(x, -R * 0.4, -R * 0.56, R * 0.8, R * 1.12, R * 0.08); x.fill();
    x.strokeStyle = '#b0302a'; x.lineWidth = R * 0.025; rr(x, -R * 0.33, -R * 0.49, R * 0.66, R * 0.98, R * 0.05); x.stroke();
    x.fillStyle = '#b0302a'; x.font = `${Math.round(R * 0.34)}px 'CdC Fat', Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('C', 0, -R * 0.1);
    x.font = `${Math.round(R * 0.13)}px 'CdC Gothic', Georgia, serif`; x.fillText('de CAMPO', 0, R * 0.2);
    x.fillStyle = '#1b1410'; _estrella(x, 0, R * 0.38, R * 0.07); x.fill();
    x.restore();
  },
  av_luna(x, R) {
    for (let i = 0; i < 14; i++) { const a = _hr(i * 3.3) * Math.PI * 2, d = R * (0.3 + _hr(i * 7.1) * 0.5); x.fillStyle = `rgba(255,246,220,${0.4 + _hr(i) * 0.6})`; _estrella(x, R + Math.cos(a) * d, R + Math.sin(a) * d, R * (0.025 + _hr(i * 2.2) * 0.03), 4, 0.35); x.fill(); }
    x.fillStyle = '#fff1c0'; x.shadowColor = 'rgba(255,230,150,.8)'; x.shadowBlur = R * 0.25; x.beginPath(); x.arc(R * 0.92, R * 0.95, R * 0.42, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0;
    x.fillStyle = AV_FONDO.av_luna[0]; x.beginPath(); x.arc(R * 1.1, R * 0.82, R * 0.36, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#1b1410'; x.fillRect(R * 0.25, R * 1.46, R * 1.5, R * 0.06);
    for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(R * 0.36 + i * R * 0.215, R * 1.62, R * 0.05, R * 0.12, 0, 0, Math.PI * 2); x.fill(); }
  },
  av_hoguera(x, R) {
    x.fillStyle = 'rgba(255,140,40,.28)'; x.beginPath(); x.arc(R, R * 1.05, R * 0.6, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#5a3416'; x.save(); x.translate(R, R * 1.44);
    [-0.35, 0.35].forEach(a => { x.save(); x.rotate(a); x.fillRect(-R * 0.48, -R * 0.07, R * 0.96, R * 0.14); x.restore(); }); x.restore();
    const llama = (cx, h, w, c1, c2) => { const g = x.createLinearGradient(0, R * 1.4, 0, R * 1.4 - h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g;
      x.beginPath(); x.moveTo(cx - w, R * 1.38); x.quadraticCurveTo(cx - w * 1.1, R * 1.38 - h * 0.5, cx, R * 1.38 - h); x.quadraticCurveTo(cx + w * 1.1, R * 1.38 - h * 0.5, cx + w, R * 1.38); x.closePath(); x.fill(); };
    llama(R - R * 0.2, R * 0.6, R * 0.17, '#c8261a', '#f06a2a'); llama(R + R * 0.22, R * 0.55, R * 0.16, '#c8261a', '#f06a2a');
    llama(R, R * 0.88, R * 0.24, '#f06a2a', '#ffd24a'); llama(R, R * 0.5, R * 0.12, '#ffd24a', '#fff6d0');
  },
  av_pretzel(x, R) {
    x.fillStyle = 'rgba(42,74,138,.9)';
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ((i + j) % 2 === 0) { x.beginPath(); const cx = R + i * R * 0.32, cy = R + j * R * 0.32; x.moveTo(cx, cy - R * 0.16); x.lineTo(cx + R * 0.16, cy); x.lineTo(cx, cy + R * 0.16); x.lineTo(cx - R * 0.16, cy); x.fill(); }
    x.lineCap = 'round'; x.lineJoin = 'round';
    const traza = () => { x.beginPath(); x.moveTo(R * 0.62, R * 1.3); x.bezierCurveTo(R * 0.2, R * 0.9, R * 0.55, R * 0.45, R, R * 0.7); x.bezierCurveTo(R * 1.45, R * 0.45, R * 1.8, R * 0.9, R * 1.38, R * 1.3);
      x.moveTo(R * 0.62, R * 1.3); x.bezierCurveTo(R * 0.9, R * 1.05, R * 1.1, R * 1.0, R * 1.3, R * 0.82); x.moveTo(R * 1.38, R * 1.3); x.bezierCurveTo(R * 1.1, R * 1.05, R * 0.9, R * 1.0, R * 0.7, R * 0.82); x.stroke(); };
    x.strokeStyle = '#5a2e10'; x.lineWidth = R * 0.24; traza(); x.strokeStyle = '#a8602a'; x.lineWidth = R * 0.17; traza();
    x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { x.fillRect(R * (0.45 + _hr(i * 5.1) * 1.1), R * (0.65 + _hr(i * 9.7) * 0.7), R * 0.03, R * 0.03); }
  },
  av_ola(x, R) {
    const g = x.createLinearGradient(0, 0, 0, R * 2); g.addColorStop(0, '#f6c070'); g.addColorStop(0.5, '#e8804a'); g.addColorStop(0.51, '#2a6a8a'); g.addColorStop(1, '#0e2a40'); x.fillStyle = g; x.fillRect(0, 0, R * 2, R * 2);
    x.fillStyle = '#fff1c0'; x.beginPath(); x.arc(R, R, R * 0.3, Math.PI, 0); x.fill();
    x.strokeStyle = 'rgba(255,241,192,.7)'; x.lineWidth = R * 0.03; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(R * (0.6 + i * 0.05), R * (1.1 + i * 0.12)); x.lineTo(R * (1.4 - i * 0.05), R * (1.1 + i * 0.12)); x.stroke(); }
    x.strokeStyle = '#f3e7c9'; x.lineWidth = R * 0.06; x.lineCap = 'round';
    x.beginPath(); x.moveTo(R * 0.25, R * 1.62); x.bezierCurveTo(R * 0.6, R * 1.3, R * 0.95, R * 1.3, R * 1.05, R * 1.5); x.bezierCurveTo(R * 0.9, R * 1.55, R * 0.85, R * 1.42, R * 0.95, R * 1.4); x.stroke();
    x.beginPath(); x.moveTo(R * 1.05, R * 1.7); x.bezierCurveTo(R * 1.3, R * 1.5, R * 1.6, R * 1.55, R * 1.75, R * 1.65); x.stroke();
    x.strokeStyle = '#1b1410'; x.lineWidth = R * 0.05; x.beginPath(); x.moveTo(R * 1.55, R * 1.45); x.quadraticCurveTo(R * 1.5, R * 0.9, R * 1.62, R * 0.55); x.stroke();
    x.fillStyle = '#1f4a22'; [-0.9, -0.3, 0.3, 0.9, 1.6].forEach(a => { x.save(); x.translate(R * 1.62, R * 0.55); x.rotate(a); x.beginPath(); x.ellipse(R * 0.18, 0, R * 0.2, R * 0.05, 0, 0, Math.PI * 2); x.fill(); x.restore(); });
  },
  av_dorado(x, R) {
    x.fillStyle = 'rgba(255,220,120,.25)'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.moveTo(R, R); x.arc(R, R, R * 0.85, a, a + 0.14); x.fill(); }
    x.save(); x.translate(R, R); x.rotate(0.12);
    const g = x.createLinearGradient(-R * 0.34, -R * 0.5, R * 0.34, R * 0.5); g.addColorStop(0, '#8a5a12'); g.addColorStop(0.3, '#e8c060'); g.addColorStop(0.5, '#fff1c0'); g.addColorStop(0.7, '#d6a84a'); g.addColorStop(1, '#6e4a16');
    x.fillStyle = g; x.fillRect(-R * 0.34, -R * 0.5, R * 0.68, R * 1.0);
    x.fillStyle = 'rgba(80,50,10,.6)'; for (let i = 0; i < 12; i++) { x.fillRect(-R * 0.34 + i * R * 0.0567, -R * 0.5, R * 0.03, R * 0.07); x.fillRect(-R * 0.34 + i * R * 0.0567, R * 0.43, R * 0.03, R * 0.07); }
    x.fillStyle = '#fff6d0'; _estrella(x, 0, 0, R * 0.2); x.fill(); x.restore();
  },
  av_corona(x, R) {
    const g = x.createLinearGradient(0, R * 0.6, 0, R * 1.45); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#e0b050'); g.addColorStop(1, '#8a5a12'); x.fillStyle = g;
    x.beginPath(); x.moveTo(R * 0.45, R * 1.38); x.lineTo(R * 0.4, R * 0.7); x.lineTo(R * 0.7, R * 1.0); x.lineTo(R, R * 0.55); x.lineTo(R * 1.3, R * 1.0); x.lineTo(R * 1.6, R * 0.7); x.lineTo(R * 1.55, R * 1.38); x.closePath(); x.fill();
    x.fillStyle = '#8a5a12'; x.fillRect(R * 0.45, R * 1.3, R * 1.1, R * 0.14);
    [[0.4, 0.66], [1, 0.5], [1.6, 0.66]].forEach(([a, b]) => { x.fillStyle = '#fff1c0'; x.beginPath(); x.arc(R * a, R * b, R * 0.07, 0, Math.PI * 2); x.fill(); });
    [['#c8261a', 0.72], ['#2a6ac8', 1], ['#2f9a4a', 1.28]].forEach(([c, a]) => { x.fillStyle = c; x.beginPath(); x.arc(R * a, R * 1.17, R * 0.065, 0, Math.PI * 2); x.fill(); });
  },
  av_jose(x, R) {
    for (let i = 0; i < 5; i++) {
      x.save(); x.translate(R, R * 1.45); x.rotate((i - 2) * 0.28); x.translate(0, -R * 0.55);
      x.fillStyle = '#f6ecd2'; rr(x, -R * 0.2, -R * 0.3, R * 0.4, R * 0.58, R * 0.04); x.fill(); x.strokeStyle = '#1b1410'; x.lineWidth = R * 0.015; x.stroke();
      x.fillStyle = ['#b0302a', '#23558A', '#2F6B3A', '#8a5a12', '#5E4590'][i]; x.font = `${Math.round(R * 0.26)}px 'CdC Fat', Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('J', 0, -R * 0.03);
      x.restore();
    }
  },
  av_socio(x, R) {
    x.fillStyle = '#b0302a'; x.beginPath(); x.moveTo(R * 0.7, R * 0.3); x.lineTo(R * 0.92, R * 0.3); x.lineTo(R * 1.02, R * 0.95); x.lineTo(R * 0.82, R * 0.95); x.fill();
    x.fillStyle = '#23558A'; x.beginPath(); x.moveTo(R * 1.3, R * 0.3); x.lineTo(R * 1.08, R * 0.3); x.lineTo(R * 0.98, R * 0.95); x.lineTo(R * 1.18, R * 0.95); x.fill();
    const g = x.createLinearGradient(R * 0.6, R * 0.8, R * 1.4, R * 1.6); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#d6a84a'); g.addColorStop(1, '#7a5214');
    x.fillStyle = g; x.beginPath(); x.arc(R, R * 1.2, R * 0.42, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#7a5214'; x.lineWidth = R * 0.03; x.beginPath(); x.arc(R, R * 1.2, R * 0.34, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#7a5214'; _estrella(x, R, R * 1.2, R * 0.22); x.fill();
    x.strokeStyle = '#2f6b3a'; x.lineWidth = R * 0.04; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + s * (0.5 + i * 0.32); x.beginPath(); x.ellipse(R + Math.cos(a) * R * 0.55, R * 1.2 + Math.sin(a) * R * 0.55, R * 0.1, R * 0.04, a + s * 1.2, 0, Math.PI * 2); x.stroke(); }
  },
};
function avatarURL(id) {
  if (_AV.has(id)) return _AV.get(id);
  const x0 = PREMIO[id]; if (!x0) return '';
  const S = 192, R = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  x.save(); x.beginPath(); x.arc(R, R, R * 0.965, 0, Math.PI * 2); x.clip();   // el aro dorado tapa el borde
  if (x0.per) {
    const cara = _AVIMG[x0.per.name];
    if (cara && cara.complete && cara.naturalWidth) x.drawImage(cara, 0, 0, S, S);   // recorte de la cara ya preparado (assets9/caras)
    else {
      const img = typeof CARD_IMG_CACHE !== 'undefined' && CARD_IMG_CACHE[x0.per.name + '_personaje'];
      if (!img || !img.naturalWidth || cara) { x.restore(); return ''; }   // aún cargando: se intenta otra vez luego
      const w = img.naturalWidth, h = img.naturalHeight, sw = w * 0.58;
      x.fillStyle = '#2a1f16'; x.fillRect(0, 0, S, S); x.drawImage(img, w * 0.1, h * 0.075, sw, sw, 0, 0, S, S);
    }
  } else {
    const f = AV_FONDO[id] || ['#5a3c26', '#2a170c']; _avBase(x, R, f[0], f[1]);
    try { AV_DIBUJO[id] && AV_DIBUJO[id](x, R); } catch (e) { }
  }
  x.restore(); _avAro(x, R);
  const u = cv.toDataURL('image/png'); _AV.set(id, u); return u;
}
function avatarActual() { const a = COL.premios && COL.premios.usar.avatar; return a && premioTiene(a) ? a : null; }

// ══ Jarras: modelos 3D de las fichas de Trato y Supertrato ══
const _mt = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.6, metalness: 0 }, o));
const _lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
const _compartir = o => { Object.values(o).forEach(v => { if (v && v.isBufferGeometry) v.userData.shared = true; }); return o; };
const _grupo = (partes, escala) => { const g = new THREE.Group(); partes.forEach(([geo, mat, ro]) => { const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent; if (ro) m.renderOrder = ro; g.add(m); }); g.scale.setScalar(escala); return g; };
const _JSK = {};
const _jarOrig = makeJarrita, _botOrig = makeBotellin;
const JARRAS = {
  cana: { jar: () => _jarOrig(), bot: () => _botOrig() },
  barro: {
    jar() {
      const P = _JSK.barroJ || (_JSK.barroJ = _compartir({
        cuerpo: mergeGeos([_lathe([[0, 0], [0.064, 0], [0.071, 0.012], [0.077, 0.07], [0.072, 0.125], [0.076, 0.133], [0.068, 0.135], [0.063, 0.02], [0, 0.02]]), xf(new THREE.TorusGeometry(0.036, 0.014, 8, 14, Math.PI), { x: 0.076, y: 0.07, rz: -Math.PI / 2 })]),
        franja: xf(new THREE.CylinderGeometry(0.0775, 0.0765, 0.016, 24, 1, true), { y: 0.085 }),
        espuma: jarParts().foamGeo, mBarro: _mt(0xb0603a, { roughness: 0.92 }), mFranja: _mt(0xe8d4a8, { roughness: 0.85 }),
      }));
      return _grupo([[P.cuerpo, P.mBarro], [P.franja, P.mFranja], [P.espuma, jarParts().foam]], 1.25);
    },
    bot() {
      const P = _JSK.barroB || (_JSK.barroB = _compartir({
        cuerpo: _lathe([[0, 0], [0.05, 0], [0.068, 0.035], [0.064, 0.075], [0.034, 0.115], [0.019, 0.17], [0.021, 0.205], [0.025, 0.21], [0, 0.21]]),
        vino: _lathe([[0, 0.004], [0.047, 0.004], [0.062, 0.035], [0.058, 0.07], [0, 0.07]]),
        pitorro: xf(new THREE.CylinderGeometry(0.005, 0.013, 0.16, 8), { x: 0.085, y: 0.115, rz: -0.85 }),
        mVidrio: _mt(0xe8f0f0, { roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }), mVino: _mt(0x6a0a1a, { roughness: 0.2, emissive: lin(0x2a0008), emissiveIntensity: 0.4 }),
      }));
      return _grupo([[P.vino, P.mVino], [P.cuerpo, P.mVidrio, 3], [P.pitorro, P.mVidrio, 3]], 1.2);
    },
  },
  tinto: {
    jar() {
      const P = _JSK.tintoJ || (_JSK.tintoJ = _compartir({
        copa: _lathe([[0.002, 0.075], [0.03, 0.078], [0.052, 0.1], [0.06, 0.13], [0.058, 0.16], [0.053, 0.175]]),
        pie: mergeGeos([xf(new THREE.CylinderGeometry(0.006, 0.007, 0.072, 8), { y: 0.039 }), xf(new THREE.CylinderGeometry(0.042, 0.044, 0.005, 24), { y: 0.0025 })]),
        vino: _lathe([[0, 0.077], [0.03, 0.08], [0.05, 0.1], [0.056, 0.12], [0, 0.12]]),
        mVidrio: _mt(0xf0f4f4, { roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), mPie: _mt(0xe8f0f0, { roughness: 0.05, transparent: true, opacity: 0.5 }),
        mVino: _mt(0x7a0c1e, { roughness: 0.15, emissive: lin(0x300008), emissiveIntensity: 0.5 }),
      }));
      return _grupo([[P.vino, P.mVino], [P.pie, P.mPie, 3], [P.copa, P.mVidrio, 3]], 1.2);
    },
    bot() {
      const P = _JSK.tintoB || (_JSK.tintoB = _compartir({
        cuerpo: _lathe([[0, 0], [0.042, 0], [0.045, 0.006], [0.045, 0.15], [0.04, 0.178], [0.021, 0.205], [0.018, 0.255], [0, 0.255]]),
        capsula: xf(new THREE.CylinderGeometry(0.0195, 0.0195, 0.045, 14), { y: 0.25 }),
        etiqueta: xf(new THREE.CylinderGeometry(0.0458, 0.0458, 0.065, 24, 1, true), { y: 0.075 }),
        mVidrio: _mt(0x1f3a1a, { roughness: 0.12, metalness: 0.1 }), mCap: _mt(0x8a1020, { roughness: 0.35, metalness: 0.4 }), mEtq: _mt(0xf0e4c4, { roughness: 0.7 }),
      }));
      return _grupo([[P.cuerpo, P.mVidrio], [P.capsula, P.mCap], [P.etiqueta, P.mEtq]], 1.1);
    },
  },
  bavara: {
    jar() {
      const P = _JSK.bavJ || (_JSK.bavJ = _compartir({
        cuerpo: mergeGeos([_lathe([[0, 0], [0.066, 0], [0.071, 0.008], [0.069, 0.16], [0.073, 0.165], [0.066, 0.167], [0.062, 0.014], [0, 0.014]]), xf(new THREE.TorusGeometry(0.042, 0.013, 8, 14, Math.PI), { x: 0.07, y: 0.085, rz: -Math.PI / 2 })]),
        bandas: mergeGeos([xf(new THREE.CylinderGeometry(0.0705, 0.0712, 0.014, 24, 1, true), { y: 0.03 }), xf(new THREE.CylinderGeometry(0.0702, 0.0702, 0.014, 24, 1, true), { y: 0.14 })]),
        tapa: mergeGeos([xf(new THREE.CylinderGeometry(0.074, 0.076, 0.012, 24), { y: 0.173 }), xf(new THREE.SphereGeometry(0.018, 10, 8), { y: 0.188 })]),
        mGres: _mt(0xd2cec2, { roughness: 0.75 }), mAzul: _mt(0x2a4a8a, { roughness: 0.6 }), mPeltre: _mt(0xa4a6a8, { roughness: 0.32, metalness: 0.85 }),
      }));
      return _grupo([[P.cuerpo, P.mGres], [P.bandas, P.mAzul], [P.tapa, P.mPeltre]], 1.15);
    },
    bot() {
      const P = _JSK.bavB || (_JSK.bavB = _compartir({
        cuerpo: _lathe([[0, 0], [0.055, 0], [0.064, 0.035], [0.068, 0.08], [0.064, 0.125], [0.055, 0.16], [0, 0.16]], 18),
        aros: mergeGeos([xf(new THREE.TorusGeometry(0.063, 0.004, 6, 24), { y: 0.03, rx: Math.PI / 2 }), xf(new THREE.TorusGeometry(0.063, 0.004, 6, 24), { y: 0.13, rx: Math.PI / 2 })]),
        grifo: mergeGeos([xf(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 8), { x: 0.07, y: 0.04, rz: Math.PI / 2 }), xf(new THREE.CylinderGeometry(0.006, 0.006, 0.025, 8), { x: 0.088, y: 0.052 })]),
        mMadera: _mt(0x8a5a2a, { roughness: 0.8, flatShading: true }), mHierro: _mt(0x3a3634, { roughness: 0.4, metalness: 0.8 }), mLaton: _mt(0xd2a64a, { roughness: 0.3, metalness: 0.9 }),
      }));
      return _grupo([[P.cuerpo, P.mMadera], [P.aros, P.mHierro], [P.grifo, P.mLaton]], 1.25);
    },
  },
  dorada: {
    jar() {
      const P = _JSK.oroJ || (_JSK.oroJ = { mOro: _mt(0xe8b84a, { roughness: 0.3, metalness: 0.7, emissive: lin(0x5a3a08), emissiveIntensity: 0.45 }) });
      const J = jarParts(); return _grupo([[J.glassGeo, P.mOro], [J.foamGeo, J.foam]], 1.25);
    },
    bot() {
      const P = _JSK.oroB || (_JSK.oroB = _compartir({
        copa: _lathe([[0, 0], [0.048, 0], [0.048, 0.014], [0.018, 0.024], [0.011, 0.07], [0.016, 0.085], [0.042, 0.105], [0.058, 0.16], [0.062, 0.205], [0.056, 0.205], [0.05, 0.16], [0, 0.12]]),
        asas: mergeGeos([xf(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), { x: 0.062, y: 0.16, rz: -Math.PI / 2 }), xf(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), { x: -0.062, y: 0.16, rz: Math.PI / 2 })]),
        mOro: _mt(0xf0c050, { roughness: 0.25, metalness: 0.7, emissive: lin(0x5a3a08), emissiveIntensity: 0.45 }),
      }));
      return _grupo([[P.copa, P.mOro], [P.asas, P.mOro]], 1.2);
    },
  },
};
makeJarrita = function () { return (JARRAS[jarraActual()] || JARRAS.cana).jar(); };
makeBotellin = function () { return (JARRAS[jarraActual()] || JARRAS.cana).bot(); };
window.makeJarrita = makeJarrita; window.makeBotellin = makeBotellin;

// vista previa de una jarra con un renderizador pequeño aparte (se crea y se suelta al terminar)
const _JPREV = new Map();
function jarraPreview(ref) {
  if (_JPREV.has(ref)) return _JPREV.get(ref);
  let url = '';
  try {
    const cv = document.createElement('canvas'), W = 240, H = 160;
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(W, H, false); r.outputEncoding = renderer.outputEncoding; r.toneMapping = renderer.toneMapping; r.toneMappingExposure = 1.15;
    const sc = new THREE.Scene(); if (typeof ENV_CUBE !== 'undefined') sc.environment = ENV_CUBE; sc.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2a1a, 1.1));
    const dl = new THREE.DirectionalLight(0xfff0d8, 1.6); dl.position.set(1.2, 2, 1.6); sc.add(dl);
    const rl = new THREE.DirectionalLight(0x9ab8ff, 0.6); rl.position.set(-1.5, 1, -1); sc.add(rl);
    const J = JARRAS[ref] || JARRAS.cana, a = J.jar(), b = J.bot();
    a.position.set(-0.11, 0, 0); b.position.set(0.12, 0, 0); a.rotation.y = 0.6; b.rotation.y = -0.3; sc.add(a, b);
    const cam = new THREE.PerspectiveCamera(30, W / H, 0.01, 10); cam.position.set(0, 0.26, 0.82); cam.lookAt(0, 0.13, 0);
    r.render(sc, cam); url = cv.toDataURL('image/png'); r.dispose(); try { r.forceContextLoss(); } catch (e) { }
  } catch (e) { url = ''; }
  _JPREV.set(ref, url); return url;
}
// muestra de tapete (dibujo plano)
function tapetePreview(ref) {
  const c = TAPETES[ref] || TAPETES.azul, cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const x = cv.getContext('2d');
  x.fillStyle = '#5a3820'; x.beginPath(); x.ellipse(120, 80, 116, 76, 0, 0, Math.PI * 2); x.fill();
  const g = x.createRadialGradient(120, 80, 6, 120, 80, 110); g.addColorStop(0, c[0]); g.addColorStop(0.75, c[1]); g.addColorStop(1, c[2]);
  x.fillStyle = g; x.beginPath(); x.ellipse(120, 80, 104, 66, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(222,184,96,.7)'; x.lineWidth = 1.5; [96, 92].forEach(r => { x.beginPath(); x.ellipse(120, 80, r, r * 0.635, 0, 0, Math.PI * 2); x.stroke(); });
  x.fillStyle = 'rgba(222,184,96,.35)'; x.font = "700 11px 'CdC Gothic', Georgia, serif"; x.textAlign = 'center'; x.fillText('CLUB DE CAMPO', 120, 70);
  x.fillStyle = '#f6ecd2'; x.save(); x.translate(104, 92); x.rotate(-0.1); x.fillRect(-10, -14, 20, 28); x.restore(); x.save(); x.translate(136, 92); x.rotate(0.12); x.fillStyle = '#23558A'; x.fillRect(-10, -14, 20, 28); x.restore();
  return cv.toDataURL('image/png');
}
// aplicar un tapete nuevo: se rehace la mesa si hay partida
function aplicarTapete() {
  try { if (G && G.players && typeof _rehacerMesa === 'function') _rehacerMesa(); else { for (const k in _FELT_CACHE) { try { _FELT_CACHE[k].dispose(); } catch (e) { } delete _FELT_CACHE[k]; } if (typeof buildBoard === 'function') buildBoard(typeof getN === 'function' && G && G.players ? getN() : (setupState.numPlayers || 4)); } } catch (e) { }
}
function usarPremio(id) {
  const x = PREMIO[id]; if (!x || !premioTiene(id)) return false;
  if (x.tipo === 'escenario') { COL.escenario = x.ref; setupState.escenario = x.ref; }
  else if (x.tipo === 'avatar') COL.premios.usar.avatar = COL.premios.usar.avatar === id ? null : id;
  else if (x.tipo === 'jarra') { COL.premios.usar.jarra = x.ref; try { needRebuild = true; } catch (e) { } }
  else if (x.tipo === 'tapete') { COL.premios.usar.tapete = x.ref; aplicarTapete(); }
  colGuardar(); return true;
}
function premioEnUso(x) {
  if (x.tipo === 'escenario') return (COL.escenario || 'terraza') === x.ref;
  if (x.tipo === 'avatar') return avatarActual() === x.id;
  if (x.tipo === 'jarra') return jarraActual() === x.ref;
  if (x.tipo === 'tapete') return tapeteActual() === x.ref;
  return false;
}
window.PREMIOS = PREMIOS; window.premioTiene = premioTiene; window.comprarPremio = comprarPremio; window.usarPremio = usarPremio; window.avatarURL = avatarURL;
