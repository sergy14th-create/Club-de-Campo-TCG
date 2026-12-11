// ══════════════ v18 · ABANDONAR LA PARTIDA Y LA EDAD DE LA PANDILLA ══════════════
// 1) Al salir de una partida (historia, contra la IA o modo prueba) ya no solo se puede «guardar y salir»:
//    también se puede abandonar. La partida se borra y no cuenta para nada (ni victoria, ni derrota, ni ClubCamperas).
// 2) Santo Ramón del Vaticano y todo lo que pregunte «¿quién tiene más edad?»: si están las fechas de nacimiento de los
//    dos Personajes, lo decide el juego solo; si falta alguna, se sigue preguntando a la mesa como hasta ahora.

// ── 1) Salir: seguir, guardar y salir, o abandonar ──
M9.salirPartida = function () {
  if (!G || !G.players) { M7.abrir(); return; }
  const cap = G.modo === 'ia' && G.capitulo ? HISTORIA.porId(G.capitulo) : null;
  const k = cap ? `Capítulo ${HISTORIA.caps.indexOf(cap) + 1} · ${esc(cap.titulo)}` : G.modo === 'ia' ? 'Partida contra la IA' : 'Modo prueba';
  openPoster(`<div class="pk">${k}</div><h2>¿Salir de la partida?</h2>
    <p>Si sales al menú, la partida se guarda tal como está y puedes seguirla con <b>«Continuar»</b>.</p>
    <div class="m18-salir"><button class="btn" onclick="closePoster()">Seguir jugando</button> <button class="btn primary" onclick="closePoster();M9.salirCuandoPueda()">Guardar y salir al menú</button></div>
    <div class="m18-aband"><button class="btn danger" onclick="M18.abandonar()">🏳️ Abandonar la partida<small>Se borra y no cuenta: ni victoria, ni derrota, ni ClubCamperas</small></button></div>`);
};
const M18 = {
  abandonar() {
    if (!G || !G.players) { closePoster(); M7.abrir(); return; }
    const cap = G.modo === 'ia' && G.capitulo ? HISTORIA.porId(G.capitulo) : null;
    openPoster(`<div class="pk">Abandonar</div><h2>¿Seguro que la abandonas?</h2>
      <p>${cap ? `El capítulo <b>${esc(cap.titulo)}</b> queda sin superar; puedes volver a jugarlo cuando quieras.` : 'La partida no se guarda.'} Nadie gana ni pierde y no se reparten ClubCamperas.</p>
      <button class="btn" onclick="M9.salirPartida()">No, volver</button> <button class="btn danger" onclick="closePoster();M18.abandonarYa()">Sí, abandonar</button>`);
  },
  // como al guardar, se espera a que acabe lo que esté en marcha (una jugada de la IA, un combate) para no dejar nada a medias
  abandonarYa(t0 = performance.now()) {
    if (G && G.players) G._abandonada = true;
    try { if (typeof BATTLE !== 'undefined' && BATTLE.on && typeof _battleEnd === 'function') _battleEnd(true); } catch (e) { }   // la escena del combate se salta
    const ocupado = (typeof IA8 !== 'undefined' && IA8.ocupado) || (G && (G._flujo || G.combate)) || (typeof BATTLE !== 'undefined' && BATTLE.on);
    if (ocupado && performance.now() - t0 < 4000) { if (!this._msg) { this._msg = 1; M7.aviso('Recogiendo la mesa…'); } setTimeout(() => this.abandonarYa(t0), 150); return; }
    this._msg = 0;
    try { if (typeof narrador18 !== 'undefined') narrador18.quita(); } catch (e) { }
    M7.salirFin();
    M7.aviso('Partida abandonada');
  },
};
window.M18 = M18;
// mientras se espera para abandonar, la IA no empieza jugadas nuevas
_iaTick = (o => function () { if (G && G._abandonada) return; return o.apply(this, arguments); })(_iaTick);

// ── 2) Fechas de nacimiento de los Personajes (día/mes/año) ──
// Se rellena con las fechas de la pandilla: 'Nombre': 'AAAA-MM-DD'. Si un nombre no está, se pregunta a la mesa.
const NACIMIENTOS18 = {
  // 'Naiara': 'AAAA-MM-DD', 'Román': 'AAAA-MM-DD', 'Plaza': 'AAAA-MM-DD', 'Alex': 'AAAA-MM-DD', 'Virginia': 'AAAA-MM-DD',
  // 'Zurdo': 'AAAA-MM-DD', 'Guille': 'AAAA-MM-DD', 'Celes': 'AAAA-MM-DD', 'Sergy': 'AAAA-MM-DD', 'Laura': 'AAAA-MM-DD',
  // 'Beto': 'AAAA-MM-DD', 'Jose Angel': 'AAAA-MM-DD', 'Kike': 'AAAA-MM-DD', 'Elvira': 'AAAA-MM-DD', 'Mario': 'AAAA-MM-DD',
  // 'Nacho': 'AAAA-MM-DD', 'Lele': 'AAAA-MM-DD', 'Fer': 'AAAA-MM-DD', 'More': 'AAAA-MM-DD', 'Lidia': 'AAAA-MM-DD',
};
const _NAC18 = {};
Object.entries(NACIMIENTOS18).forEach(([n, f]) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(f).trim()); if (m) _NAC18[_nrm(n)] = { t: Date.UTC(+m[1], +m[2] - 1, +m[3]), txt: `${m[3]}/${m[2]}/${m[1]}` }; });
function nacimiento18(nombre) { return _NAC18[_nrm(nombre)] || null; }
window.nacimiento18 = nacimiento18;
preguntaMayor = (o => async function (pidA, pidB, que = 'Personaje') {
  const a = personajesDe(pidA)[0] || _nrm(G.personajesAsign[pidA].name), b = personajesDe(pidB)[0] || _nrm(G.personajesAsign[pidB].name);
  const fa = _NAC18[a], fb = _NAC18[b];
  if (!fa || !fb || a === b) return o.apply(this, arguments);
  const k = [a, b].sort().join('|'); G._edades = G._edades || {};
  if (G._edades[k] === undefined) {
    const mayor = fa.t <= fb.t ? a : b;   // nacer antes = tener más edad (el mismo día: el primero)
    G._edades[k] = mayor;
    const na = (G.players[pidA].banca.personaje || G.personajesAsign[pidA]).name, nb = (G.players[pidB].banca.personaje || G.personajesAsign[pidB]).name;
    const [nm, fm, nn, fn] = mayor === a ? [na, fa, nb, fb] : [nb, fb, na, fa];
    addLog(`🎂 ${nm} (${fm.txt}) tiene más edad que ${nn} (${fn.txt})`, 'hab');
    try { M7.aviso(`🎂 ${nm} es mayor que ${nn}`); } catch (e) { }
  }
  return G._edades[k] === a;   // true si el de pidA es mayor
})(preguntaMayor);
window.preguntaMayor = preguntaMayor;
