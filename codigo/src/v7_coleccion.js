// ══════════════ v7 · COLECCIÓN, PUNTOS Y SOBRES (datos) ══════════════
// Cada jugador va consiguiendo sus cartas abriendo sobres. Los puntos salen del regalo de bienvenida, la
// recompensa diaria y los retos (y más adelante de ganar partidas en el modo un jugador y el modo historia).
// Todo se guarda en este dispositivo (localStorage). Cuando haya servidor, esto pasará a la cuenta del jugador.

let COL_KEY = 'cdc_coleccion'; const PRECIO_SOBRE = 100, BIENVENIDA = 500, DIARIA = 100, RACHA_EXTRA = 200;
const TAM_MAZO = 40;
const RAREZAS = {
  C: { n: 'Común', s: '◆', col: '#8b8478', orden: 0 },
  U: { n: 'Poco común', s: '◆◆', col: '#3f8a5c', orden: 1 },
  R: { n: 'Rara', s: '◆◆◆', col: '#2f6fb0', orden: 2 },
  L: { n: 'Legendaria', s: '♛', col: '#c99a3e', orden: 3 },
};
// probabilidad de cada rareza en cada una de las 5 cartas del sobre (en %); la 4.ª y la 5.ª son las buenas
const SOBRE_HUECOS = [
  { C: 66, U: 30, R: 4, L: 0 }, { C: 66, U: 30, R: 4, L: 0 }, { C: 66, U: 30, R: 4, L: 0 },
  { C: 30, U: 50, R: 17, L: 3 },
  { C: 0, U: 55, R: 37, L: 8 },
];
const SOBRE_DORADO = 0.5;   // % de sobres dorados: las 5 cartas son raras o legendarias
const HUECO_DORADO = { C: 0, U: 0, R: 60, L: 40 };

function _rnd01() { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
function _hoy() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function _ayer() { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

// ── Cartas que salen en los sobres: las del Excel (una por número) ──
const _HIBRIDAS = new Set(['ghost_driver', 'femme_fatale', 'von_hof', 'marine', 'batanas', 'elias', 'alba_caves', 'pinto_loco', 'aristoclaudio', 'oleada']);
function tipoCartaTpl(t) {
  return HECHIZOS_TPL.includes(t) ? 'hechizo' : INSTANTANEAS_TPL.includes(t) ? 'instantanea' : OBJETOS_TPL.includes(t) ? 'objeto' : JOSES_TPL.includes(t) ? 'jose' : t.legendaria ? 'legendaria' : 'criatura';
}
function rarezaDe(t) {
  const k = tipoCartaTpl(t);
  if (k === 'legendaria') return 'L';
  if (k === 'jose' || k === 'instantanea' || _HIBRIDAS.has(t.id)) return 'R';
  if (k === 'hechizo') return 'U';
  if (k === 'objeto') return t.especial ? 'U' : 'C';
  const H = t.hab && HABS[t.hab.id];
  return H && H.modo !== 'nada' ? 'U' : 'C';
}
const POOL = (function () {
  const vistos = new Set(), out = [];
  [].concat(CRIATURAS_TPL, LEGENDARIAS_TPL, JOSES_TPL, HECHIZOS_TPL, INSTANTANEAS_TPL, OBJETOS_TPL).forEach(t => {
    if (t.n === undefined || t.n === null || vistos.has(t.n)) return;
    vistos.add(t.n); out.push(t);
  });
  out.sort((a, b) => a.n - b.n);
  return out;
})();
const POOL_POR_RAREZA = { C: [], U: [], R: [], L: [] };
POOL.forEach(t => POOL_POR_RAREZA[rarezaDe(t)].push(t));
const TPL_POR_ID = Object.fromEntries(POOL.map(t => [t.id, t]));
function cartaDeTpl(t) { return { ...t, tipo_carta: tipoCartaTpl(t), uid: 'col_' + t.id }; }

// ── Estado guardado ──
// v8: cada cuenta tiene su propia colección (el invitado usa la de siempre)
function _colBase() { return { v: 1, nombre: '', puntos: 0, cartas: {}, bienvenida: false, diaria: { ultima: '', racha: 0 }, retos: {}, mazos: [], mazoActivo: null, stats: { sobres: 0, dorados: 0, legendarias: 0, prueba: 0, ia: 0, iaGanadas: 0 }, historia: { hechos: {}, personajes: null }, escenario: 'terraza' }; }
function _colLeer(clave) {
  const base = _colBase();
  try { const d = JSON.parse(localStorage.getItem(clave) || 'null'); if (d && d.v === 1) return Object.assign(base, d, { stats: Object.assign(base.stats, d.stats || {}), diaria: Object.assign(base.diaria, d.diaria || {}), historia: Object.assign(base.historia, d.historia || {}) }); } catch (e) { }
  return base;
}
const COL = _colLeer(COL_KEY);
function colCargar(clave) { COL_KEY = clave; const d = _colLeer(clave); Object.keys(COL).forEach(k => delete COL[k]); Object.assign(COL, d); }
function colGuardar() { try { localStorage.setItem(COL_KEY, JSON.stringify(COL)); } catch (e) { } }
function colDistintas() { return POOL.filter(t => (COL.cartas[t.id] || 0) > 0).length; }
function colSumar(p, motivo) { COL.puntos = Math.max(0, (COL.puntos || 0) + p); colGuardar(); if (typeof M7 !== 'undefined') M7.puntos(p, motivo); }

// ── Abrir un sobre ──
function _rareza(h) { let r = _rnd01() * 100; for (const k of ['C', 'U', 'R', 'L']) { if (r < h[k]) return k; r -= h[k]; } return 'U'; }
function _cartaDe(rar) { const L = POOL_POR_RAREZA[rar].length ? POOL_POR_RAREZA[rar] : POOL_POR_RAREZA.U; return L[Math.floor(_rnd01() * L.length)]; }
function abrirSobre() {
  if ((COL.puntos || 0) < PRECIO_SOBRE) return null;
  COL.puntos -= PRECIO_SOBRE;
  const dorado = _rnd01() * 100 < SOBRE_DORADO;
  const cartas = SOBRE_HUECOS.map(h => { const rar = _rareza(dorado ? HUECO_DORADO : h); const t = _cartaDe(rar); return { t, rar }; });
  cartas.forEach(x => { x.nueva = !(COL.cartas[x.t.id] > 0); COL.cartas[x.t.id] = (COL.cartas[x.t.id] || 0) + 1; if (x.rar === 'L') COL.stats.legendarias++; });
  // si la misma carta sale dos veces en el sobre, solo la primera es «nueva»
  const vistas = new Set(); cartas.forEach(x => { if (vistas.has(x.t.id)) x.nueva = false; vistas.add(x.t.id); });
  COL.stats.sobres++; if (dorado) COL.stats.dorados++;
  colGuardar();
  return { cartas, dorado };
}

// ── Recompensa diaria y retos ──
function diariaDisponible() { return COL.diaria.ultima !== _hoy(); }
function cobrarDiaria() {
  if (!diariaDisponible()) return 0;
  COL.diaria.racha = COL.diaria.ultima === _ayer() ? (COL.diaria.racha % 7) + 1 : 1;
  COL.diaria.ultima = _hoy();
  const p = DIARIA + (COL.diaria.racha === 7 ? RACHA_EXTRA : 0);
  colSumar(p, COL.diaria.racha === 7 ? 'Recompensa diaria · ¡7 días seguidos!' : 'Recompensa diaria');
  return p;
}
const _josesIds = () => JOSES_TPL.map(t => t.id);
const _funkos = () => POOL.filter(t => /\(Funko\)/.test(t.name));
const RETOS = [
  { id: 'sobre1', t: 'Abre tu primer sobre', p: 50, prog: () => [COL.stats.sobres, 1] },
  { id: 'sobre10', t: 'Abre 10 sobres', p: 200, prog: () => [COL.stats.sobres, 10] },
  { id: 'sobre50', t: 'Abre 50 sobres', p: 600, prog: () => [COL.stats.sobres, 50] },
  { id: 'leg1', t: 'Consigue tu primera legendaria', p: 150, prog: () => [POOL_POR_RAREZA.L.filter(t => COL.cartas[t.id] > 0).length, 1] },
  { id: 'dist50', t: 'Colecciona 50 cartas distintas', p: 200, prog: () => [colDistintas(), 50] },
  { id: 'dist120', t: 'Colecciona 120 cartas distintas', p: 500, prog: () => [colDistintas(), 120] },
  { id: 'distAll', t: `Completa la colección (${POOL.length} cartas)`, p: 2000, prog: () => [colDistintas(), POOL.length] },
  { id: 'jose5', t: 'Reúne a los 5 Jose', p: 300, prog: () => [_josesIds().filter(id => COL.cartas[id] > 0).length, 5] },
  { id: 'funkos', t: 'Reúne los 20 Funkos', p: 400, prog: () => [_funkos().filter(t => COL.cartas[t.id] > 0).length, _funkos().length] },
  { id: 'mazo1', t: 'Crea tu primer mazo de 40 cartas', p: 100, prog: () => [COL.mazos.some(m => mazoValido(m).ok) ? 1 : 0, 1] },
  { id: 'prueba1', t: 'Termina una partida en el modo prueba', p: 50, prog: () => [COL.stats.prueba, 1] },
  { id: 'ia1', t: 'Gana tu primera partida contra la IA', p: 150, prox: true },
  { id: 'hist1', t: 'Completa el capítulo 1 del modo historia', p: 300, prox: true },
  { id: 'online1', t: 'Gana tu primera partida en línea', p: 300, prox: true },
];
function retoEstado(r) {
  if (r.prox) return 'prox';
  if (COL.retos[r.id]) return 'cobrado';
  const [a, b] = r.prog(); return a >= b ? 'listo' : 'curso';
}
function cobrarReto(id) { const r = RETOS.find(x => x.id === id); if (!r || retoEstado(r) !== 'listo') return 0; COL.retos[id] = _hoy(); colSumar(r.p, r.t); return r.p; }
function retosListos() { return RETOS.filter(r => retoEstado(r) === 'listo').length + (diariaDisponible() ? 1 : 0); }

// ── Mazos: 40 cartas, como mucho 2 copias de cada una (1 si es legendaria) y solo cartas que tengas ──
function maxCopias(t) { return rarezaDe(t) === 'L' ? 1 : 2; }
function mazoValido(m) {
  const n = Object.values(m.cartas || {}).reduce((a, b) => a + b, 0);
  const malas = Object.entries(m.cartas || {}).filter(([id, k]) => !TPL_POR_ID[id] || k > Math.min(maxCopias(TPL_POR_ID[id]), COL.cartas[id] || 0));
  return { n, ok: n === TAM_MAZO && !malas.length, malas };
}

// las partidas de prueba terminadas cuentan para su reto
endGame = (function (orig) { return function () { try { COL.stats.prueba++; colGuardar(); } catch (e) { } return orig.apply(this, arguments); }; })(endGame);
window.endGame = endGame;

// ── Miniaturas de las cartas para la colección (se dibujan poco a poco y se guardan) ──
const _MINI = new Map(); let _miniCola = [], _miniOcupado = false;
function miniCara(t, cb) {
  if (_MINI.has(t.id)) return cb(_MINI.get(t.id));
  _miniCola.push([t, cb]); if (!_miniOcupado) _miniTrabaja();
}
function _miniTrabaja() {
  _miniOcupado = true;
  const t0 = performance.now();
  while (_miniCola.length && performance.now() - t0 < 24) {
    const [t, cb] = _miniCola.shift();
    if (_MINI.has(t.id)) { cb(_MINI.get(t.id)); continue; }
    try {
      const big = _makeFaceRaw(cartaDeTpl(t)), cv = document.createElement('canvas'); cv.width = 192; cv.height = 268;
      const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, cv.width, cv.height);
      const url = cv.toDataURL('image/webp', 0.82); _MINI.set(t.id, url); cb(url);
    } catch (e) { cb(null); }
  }
  if (_miniCola.length) setTimeout(_miniTrabaja, 16); else _miniOcupado = false;
}
