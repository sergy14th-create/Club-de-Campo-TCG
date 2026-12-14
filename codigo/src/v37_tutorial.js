// ══════════════ v37 · TUTORIAL: «EXCEPCIONES Y ACLARACIONES» ══════════════
// Un tema nuevo, al final, con lo que cambia contra la IA y en 1 contra 1, y la letra pequeña que el resto del
// tutorial no contaba: habilidades, cartas que se quedan encima, lo que el juego ya sabe, descartes, la baraja,
// en línea y en local, y los trucos de la mesa. Además, «Las normas» de los tratos dicen «dos rondas seguidas».

const _icos37 = xs => `<div class="t37-icos">${xs.map(([e, t]) => `<div><span>${e}</span><small>${t}</small></div>`).join('')}</div>`;
const ACLARA37 = {
  id: 'aclaraciones', ico: '📌', t: 'Excepciones y aclaraciones', pasos: [
    { t: 'Contra la IA', h: `<p>Contra el ordenador se juega igual, con estas diferencias:</p><ul>
      <li><b>Los retos en persona</b> (miradas, pulsos, canciones…) se juegan como minijuegos en la pantalla: tú haces tu parte y la IA simula la suya.</li>
      <li>Lo que no se puede comprobar con el móvil sale como <b>«🔁 Jugada análoga»</b>: lo decide una moneda, un dado o una votación, y la carta te explica cómo.</li>
      <li><b>Tratos:</b> la IA acepta si le compensa, y la prueba de confianza la decide el dado: <b>con 4 o más coincidís</b>. La Carta Corrupta, a la vista, no te la coge.</li>
      <li>Solo te sale una ventana cuando <b>la decisión es tuya</b>. Lo que decide la IA lo ves en el panel de arriba a la derecha.</li></ul>`,
      f: () => _icos37([['🤖', 'Simula su parte'], ['🔁', 'Jugada análoga'], ['🎲', 'Trato: 4 o más']]) },
    { t: 'Uno contra uno', h: `<p>Si solo sois dos (tú y un rival de la IA, o dos personas):</p><ul>
      <li><b>Siempre atacas al otro</b>, en todas las fases. La noche avanza igual: cada cambio de fase da 1 ficha Ferlaner a cada uno, y en la Fase 3 hay dos hechizos por turno.</li>
      <li>Las cartas que hablan del jugador <b>de tu derecha o de tu izquierda</b> se refieren a tu rival.</li>
      <li><b>Tratos, una ronda sí y otra no:</b> con el mismo jugador no se puede dos rondas seguidas, y no hay otro.</li>
      <li><b>Ojo con «Inspección sorpresa»:</b> desde la Fase 2, si atacas tres veces seguidas a tu único rival, te la puede jugar.</li></ul>`,
      f: () => `<div class="t37-vs"><span>🧑</span><b>1 contra 1</b><span>🤖</span></div>` },
    { t: 'Habilidades y hechizos', h: `<ul>
      <li>Una <b>criatura común</b> usa su habilidad <b>una vez en toda la partida</b>, y queda gastada aunque vuelva a la mano o resucite.</li>
      <li>Las <b>legendarias</b> (y los Jose) no tienen límite, pero <b>como mucho una vez por turno</b>.</li>
      <li>Lo que es de la propia carta (dobles tipos, extras por Personaje, contadores) <b>siempre está activo</b> y no gasta nada.</li>
      <li>Los hechizos van <b>después de robar</b> y nunca en mitad de un combate.</li>
      <li>Si un hechizo o una instantánea <b>no puede hacer nada</b>, no se gasta: vuelve a tu mano.</li></ul>`,
      f: () => F16.cartas([['criatura', '1 vez por partida'], ['legendaria', '1 vez por turno']]) },
    { t: 'Cartas que se quedan encima', h: `<ul>
      <li><b>Los Charry Blinders:</b> tu criatura queda inutilizada: no ataca ni usa su habilidad, y si te atacan estás indefenso. En cada uno de tus turnos puedes librarte <b>dándole 2 fichas Ferlaner</b> a quien te la lanzó.</li>
      <li><b>Recaída:</b> si atacan a esa criatura, no puede defenderse. Te libras <b>sacrificando un Personaje, un Lugar o un Elemento</b>.</li>
      <li><b>Patata caliente:</b> se equipa a la criatura de un rival y se queda pegada a ella, como un objeto. En su turno, quien la lleve puede pasársela a otra criatura gastando su objeto del turno (nunca a la de quien se la pasó). A los <b>9 minutos</b> pasa la policía 🚓 y explota: muere la criatura que la lleve. Pasarla no reinicia el reloj.</li></ul>`,
      f: () => _icos37([['🎩', '2 fichas Ferlaner'], ['🔥', 'Sacrifica una roja'], ['🥔', '9 minutos']]) },
    { t: 'Lo que el juego ya sabe', h: `<p>Algunas cartas preguntan cosas de la pandilla. El juego ya se las sabe y no pregunta:</p><ul>
      <li><b>Quién es mayor</b> (Santo Ramón, Mr. Fanso Green), <b>idiomas</b>, <b>vida laboral</b>, <b>tatuajes</b>, <b>chicas</b> y <b>mascotas</b>: van por el Personaje de cada uno.</li>
      <li><b>De aquí no nos mueven</b> solo vale en un <b>sitio abierto</b> (terraza, montaña, playa, Bar Lucky o Plaza Mayor): robas 2 cartas rojas. Si solo queda una, te llevas esa; si no queda ninguna, la carta vuelve a tu mano.</li>
      <li><b>El chat 💬 cuenta:</b> los halagos, las risas y los tacos activan cartas como Ignacio VI, El Ahijado o Malhablado.</li></ul>`,
      f: () => _icos37([['🎂', 'Edades'], ['⛱️', 'Sitio abierto'], ['💬', 'El chat cuenta']]) },
    { t: 'Descartes y mano llena', h: `<ul>
      <li><b>Tres del mismo tipo:</b> en tu turno, después de robar, puedes descartar 3 cartas del mismo tipo (3 objetos, 3 hechizos…) y robar 1. Es el botón de descarte de abajo a la derecha, que brilla cuando puedes.</li>
      <li><b>Se roba siempre</b>, aunque ya tengas la mano llena.</li>
      <li><b>Si te pasas</b> de 6 cartas (7 con el Lugar de tu Personaje), en cuanto robas eliges cuáles van al cementerio. La Carta Corrupta no se puede descartar así.</li></ul>`,
      f: () => `<div class="t16-fila eq t37-tres">${_c16('objeto', '', 'mini')}${_c16('objeto', '', 'mini')}${_c16('objeto', '', 'mini')}<b class="t16-op">➜</b><div class="t16-res">Robas<br><b>1</b></div></div>` },
    { t: 'Tu baraja', h: `<p>Al crear tus mazos en <b>Colección y mazos</b>:</p><ul>
      <li><b>40 cartas exactas</b>.</li>
      <li><b>Mínimo 20 criaturas</b>, contando las legendarias, y <b>como mucho 3 legendarias</b>.</li>
      <li>Como mucho <b>10 hechizos, 6 instantáneas y 8 objetos</b>. Puedes no llevar ninguno.</li>
      <li><b>Hasta 2 copias</b> de la misma carta.</li></ul>
      <p>Tocar una carta la mete en el mazo y volver a tocarla la quita. De momento, las partidas se juegan con el mazo común de la mesa, como en el juego de cartas de verdad.</p>`,
      f: () => `<div class="t16-fila t37-baraja">${[['criatura', '20 o más'], ['hechizo', '10 máx.'], ['instantanea', '6 máx.'], ['objeto', '8 máx.']].map(([k, t]) => _c16(k, t, 'mini')).join('')}</div>` },
    { t: 'En línea y en local', h: `<ul>
      <li><b>En línea</b>, el móvil del anfitrión hace de mesa y nadie ve las cartas de los demás. Los duelos en directo entre dos móviles se simulan, y los tratos en línea todavía no están.</li>
      <li>Si alguien se desconecta, el anfitrión puede dejar que <b>la IA juegue por él</b> hasta que vuelva a su sitio.</li>
      <li><b>En local</b> (pasándoos el móvil), desde la 🏠 se puede <b>añadir a alguien que llega tarde</b>: roba 6 cartas, recibe un Personaje con su Lugar y su Elemento ya activos, y tantas fichas Ferlaner como quien menos tenga.</li></ul>`,
      f: () => _icos37([['🏠', 'Hace de mesa'], ['📱', 'Cada uno, su móvil'], ['🤖', 'Cubre al que se va']]) },
    { t: 'Trucos de la mesa', h: `<ul>
      <li><b>Mantén pulsada</b> cualquier carta para verla en grande.</li>
      <li>Cuando robas una carta <b>al azar</b> de la mano de un rival, la eliges tú: ves su mano boca abajo, tocas una y se da la vuelta para que veas cuál era.</li>
      <li>Fuera de tu turno puedes tocar tus cartas y las de la mesa para leerlas: es <b>solo mirar</b>, no juegas nada.</li>
      <li>Cuando un rival usa un hechizo o una instantánea <b>contra ti</b>, la carta sale en grande antes de hacer efecto.</li>
      <li>El <b>panel de arriba a la derecha</b> cuenta lo que pasa: tócalo para ver todo lo último.</li>
      <li>La <b>🏠</b> es el menú de la partida: empezar de nuevo, ver el cementerio, guardar y salir o abandonar.</li></ul>`,
      f: () => _icos37([['👆', 'Mantén pulsado'], ['👀', 'Solo mirar'], ['🏠', 'Menú de la partida']]) },
  ],
  q: { p: 'Juegas contra la IA y acepta tu trato. ¿Cómo se decide la prueba de confianza?', o: ['Escribiendo los dos la misma palabra', 'Con el dado: con 4 o más, coincidís', 'Pagando una ficha Ferlaner'], ok: 1,
    e: 'Con la IA no se puede buscar la palabra a medio camino, así que lo decide el dado. Tienes un intento más por cada ficha de trato.' },
};
(function () {
  try {
    if (!TUTO16.some(T => T.id === ACLARA37.id)) TUTO16.push(ACLARA37);   // al final: es el apéndice
    // «Las normas» de los tratos: dos rondas seguidas (no «dos veces»)
    const tr = TUTO16.find(T => T.id === 'tratos'), no = tr && tr.pasos.find(p => p.t === 'Las normas');
    if (no) no.h = no.h.replace('no con el mismo jugador dos veces seguidas', 'no con el mismo jugador dos rondas seguidas');
    // «Robar»: en la app, las que sobran se descartan
    TUTO16.forEach(X => X.pasos.forEach(p => { if (p.t === '1 · Robar') p.h = p.h.replace('tendrás que quitarte las que sobren antes de acabar el turno: dárselas a otros o descartarlas.', 'en cuanto robas eliges cuáles van al cementerio.'); }));
  } catch (e) { }
})();

// quien ya tenía el tutorial completado (y las 300 ClubCamperas para recoger) no las pierde por el tema nuevo
(function () {
  try {
    const R = RETOS.find(r => r.id === 'tuto'); if (!R || R._v37) return;
    const o = R.prog; R._v37 = true;
    R.prog = () => { const v = o(); return COL.stats && COL.stats.tutoAviso31 ? [v[1], v[1]] : v; };
  } catch (e) { }
})();
// en la portada, a quien ya lo había terminado se le avisa del tema nuevo
M7.p_inicio = (o => function () {
  let h = o.apply(this, arguments);
  try {
    const E = _t16Estado(); E.visto = E.visto || {}; E.hecho = E.hecho || {};
    if (E.completo && !E.visto[ACLARA37.id] && !E.hecho[ACLARA37.id])
      h = h.replace(/(<button class="m7-tile t16-tile"[^>]*>[\s\S]*?<small>)([\s\S]*?)(<\/small>)/, '$1📌 Tema nuevo: Excepciones y aclaraciones$3');
  } catch (e) { }
  return h;
})(M7.p_inicio);
