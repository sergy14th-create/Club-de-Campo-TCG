// ══════════════ v23 · LO QUE EL JUEGO YA SABE DE LA PANDILLA Y LAS JUGADAS ANÁLOGAS ══════════════
// Datos que dio el usuario para que las cartas no tengan que preguntar a la mesa: idiomas, años trabajados,
// tatuajes, mascotas y quién es chica (los iconos 👩 de los Personajes). La edad está en v22 (solo el orden).
// El «Personaje» de cada jugador es el de su Banca y, si no tiene, el que le tocó al empezar (igual que la edad).

const _N23 = s => _nrm(s);
function perDe23(pid) {
  if (!G || !G.players || !G.players[pid]) return '';
  return personajesDe(pid)[0] || _N23((G.personajesAsign && G.personajesAsign[pid] || {}).name);
}
function nomPer23(pid) { const b = G.players[pid] && G.players[pid].banca; return ((b && b.personaje) || (G.personajesAsign && G.personajesAsign[pid]) || { name: shortName(pid) }).name; }
window.perDe23 = perDe23; window.nomPer23 = nomPer23;
const _tabla23 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [_N23(k), v]));

// Idiomas que habla cada uno (Imperio Bompiani D'Ancora)
const IDIOMAS23 = _tabla23({ Naiara: 3, Roman: 1, Plaza: 1, Alex: 2, Virginia: 2, Zurdo: 2, Guille: 2.5, Celes: 2.5, Sergy: 3, Laura: 2, Beto: 5,
  'Jose Angel': 2, Kike: 3, Elvira: 2, Mario: 1, Nacho: 2, Lele: 1, Fer: 3, More: 2, Lidia: 2 });
// Cuánto han trabajado (Informe de vida laboral): 1 = los que más, 4 = los que menos
const TRABAJO23 = _tabla23({ Alex: 1, Mario: 1, Roman: 1, Virginia: 1,
  Naiara: 2, Sergy: 2, Celes: 2, Guille: 2, 'Jose Angel': 2, Kike: 2, Fer: 2, Nacho: 2,
  Zurdo: 3, Beto: 3, Plaza: 3, Lele: 3,
  Laura: 4, Lidia: 4, More: 4, Elvira: 4 });
// Con tatuaje (Adictos a la tinta)
const TATUADOS23 = new Set(['Naiara', 'Virginia', 'Zurdo', 'Celes', 'Laura', 'Jose Angel', 'Mario', 'Lele', 'Lidia'].map(_N23));
// Con mascota (La loca de los gatos). Nombres dados por el usuario (v24.2). Una lista vacía: la mesa decide.
const MASCOTAS23 = _tabla23({ Naiara: ['Maya', 'Toby', 'Peligro'], Virginia: ['Rulo'], Laura: ['Plutón', 'Cookie', 'Wilson', 'Daryl'],
  'Jose Angel': ['Bibi'], Elvira: [], Mario: ['Toby', 'Jack'], Lidia: ['Niké', 'Tuno'] });
// Chicas (los Personajes con icono 👩)
const CHICAS23 = new Set(['Naiara', 'Virginia', 'Laura', 'Elvira', 'Lele', 'More', 'Lidia'].map(_N23));
const idiomasDe23 = pid => { const k = perDe23(pid); return k in IDIOMAS23 ? IDIOMAS23[k] : null; };
const trabajoDe23 = pid => { const k = perDe23(pid); return k in TRABAJO23 ? TRABAJO23[k] : null; };
const tatuado23 = pid => TATUADOS23.has(perDe23(pid));
const mascotasDe23 = pid => MASCOTAS23[perDe23(pid)] || null;   // null: no tiene mascota
const esChica23 = pid => CHICAS23.has(perDe23(pid));
// «A, B y C»
const listaY23 = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
// ¿Ha dicho todos los nombres? Da igual el orden, las tildes, las mayúsculas y las comas; se perdona una letra.
function sabeMascotas23(resp, nombres) {
  const pal = _nrm(resp).split(/[^a-z0-9]+/).filter(Boolean), todo = _canon23(resp);
  return nombres.every(x => { const c = _canon23(x); return pal.some(w => w === c || (c.length >= 4 && w.length >= 3 && _lev23(w, c) <= 1)) || (c.length >= 6 && todo.includes(c)); });
}
Object.assign(window, { idiomasDe23, trabajoDe23, tatuado23, mascotasDe23, esChica23, listaY23, sabeMascotas23 });

// ── Recuadro «jugada análoga»: lo que en persona se comprobaría en la mesa y aquí se hace de otra forma ──
function analogo23(txt) { return `<div class="an23"><b>🔁 Jugada análoga</b><span>${txt}</span></div>`; }
window.analogo23 = analogo23;

// ── Monedas seguidas: se tiran hasta que sale cruz (como mucho «max»). Devuelve cuántas caras seguidas. ──
async function carasSeguidas23(max, titulo, emoji, nota, texto = '') {
  const r = []; for (let i = 0; i < max; i++) { const x = gRnd() < 0.5; r.push(x); if (!x) break; }
  const n = r.filter(x => x).length;
  await ui.tirada({ titulo, emoji, tipo: 'moneda', resultados: r, texto, nota: nota ? nota(n, r) : '' });
  return n;
}
window.carasSeguidas23 = carasSeguidas23;

// ── ¿Quién decide cada cosa? En la partida contra la IA, el ordenador lleva a todos menos a G.humano;
// en el modo de un solo dispositivo todos son personas. En las pruebas automáticas (tweenspeed alto) los
// retos se resuelven al momento con gRnd para que la partida sea repetible. ──
const RT23 = {
  auto: () => (typeof TWEEN_SPEED !== 'undefined' && TWEEN_SPEED >= 20) || !!window.__retosAuto,
  persona: pid => !(typeof modoIA === 'function' && modoIA()) || pid === G.humano,
  rnd: () => (typeof IA8 !== 'undefined' && IA8.rnd ? IA8.rnd() : Math.random()),
  nivel: () => (G && G.dificultad === 'facil') ? 0 : (G && G.dificultad === 'dificil') ? 2 : 1,
  ms: s => s * 1000,
  // solo pruebas: window.__forzar23 = { duelo: 'a'|'b'|'empate', vidente: true, insultos: [5, 2], cancion: 'a'|'b'|'nadie', equilibrio: [8, 3] }
  forzado: k => (window.__forzar23 && k in window.__forzar23) ? window.__forzar23[k] : undefined,
};
window.RT23 = RT23;

// ── Textos de las cartas que cambian (cara de la carta y ventana de información) ──
function textoCarta23(id, desc) {
  const pon = t => { if (!t) return; if (t.hab && !['hechizo', 'instantanea', 'objeto'].includes(t.tipo_carta) && !t.effect) t.hab.desc = desc; else t.desc = desc; };
  try { pon(TPL_POR_ID[id]); } catch (e) { }
  try { POOL.forEach(t => { if (t.id === id) pon(t); }); } catch (e) { }
  try { [].concat(CRIATURAS_TPL, LEGENDARIAS_TPL, HECHIZOS_TPL, INSTANTANEAS_TPL, OBJETOS_TPL).forEach(t => { if (t.id === id) pon(t); }); } catch (e) { }
  try { if (G && G.players) [G.deck || [], ...G.players.flatMap(p => [p.hand || [], [p.puesto].filter(Boolean)])].forEach(L => L.forEach(c => { if (c && c.id === id) pon(c); })); } catch (e) { }
}
window.textoCarta23 = textoCarta23;
const TEXTOS23 = {
  barvel: 'Tira una moneda: si sale cara, +1. Si vuelve a salir cara, +2. Y si sale cara una tercera vez, +3.',
  h_jugl: 'Tira monedas hasta que salga cruz (como mucho 3): cada cara es un chupito. Multiplica los puntos de tu criatura por los chupitos que te bebas.',
  h_malas: 'Elige a un rival: tendrá que conseguirte un cigarro. Se tira una moneda: si sale cruz, no lo ha conseguido y pierde 3 fichas de trato, que van a la banca.',
  florentino: 'Por cada ficha de trato que le des al rival, súmate un punto, hasta el poder de la criatura que tenga en juego.',
  ignacio: 'Si algún jugador te ha halagado por el chat durante la partida, tu ataque con Ignacio VI de Extremadura podrá hacer el doble de daño.',
  ahijado: 'El Ahijado es vulnerable a las tontadas: cada vez que su dueño suelte por el chat unas risas, un emoji gracioso o un chiste, pierde un punto (como mucho, se queda en 1).',
  quebrant: 'Suena una canción muy conocida. Si adivinas su nombre antes que tu rival, tu ataque se duplica.',
  obj_tinta: '¿Tatuajes? Eso significa que en cualquier momento puede caer el próximo. Esta carta resta 2 puntos a la criatura si su propietario tiene algún tatuaje.',
  obj_patata: 'Equípasela a la criatura de un rival: se queda pegada a ella, como un objeto. En su turno, quien la lleve puede pasársela a otra criatura gastando su objeto del turno (nunca a la de quien se la pasó). A los 9 minutos pasa un coche de la policía y explota: la criatura que la lleve en ese momento muere.',
  i_inspeccion: 'Si ves a un rival atacar tres veces seguidas al mismo jugador, sanciónale: tendrá que descartarse de una carta.',
  h_aqui: 'Si se está jugando la partida en un sitio abierto (una terraza, la plaza, la playa, la montaña…), podrás robar dos cartas «rojas» al azar de la baraja.',
  i_humor_neg: 'Suelta una sobrada por el chat. Si algún rival te contesta, muestra esta carta y quédate con su Elemento activo.',
  i_malha: 'Usa esta carta cuando uno de los jugadores suelte un taco por el chat. Róbale una carta.',
  h_charry: 'Coloca esta carta sobre una criatura rival. La criatura quedará inutilizable y tampoco podrá sacar otra. En cada uno de sus turnos podrá librarse dándote dos fichas Ferlaner.',
};
Object.entries(TEXTOS23).forEach(([id, d]) => textoCarta23(id, d));
