// ══════════════ v47 · CADA ESCENARIO SUENA A SU SITIO ══════════════
// Lo que pidió Ser: en el menú de inicio y los demás menús, la música de siempre (la guitarra). En partida, el sonido
// del sitio donde se juega:
//   · Dentro del bar: ruido de bar y música de bar de fondo.
//   · En la montaña: pájaros, grillos, viento y árboles.
//   · Casa rural: música, sonido de juegos, conversaciones y la chimenea.
//   · Cervecería alemana: jarras, fiesta, música de fondo y jaleo.
//   · En la playa: olas, viento y arena.
//   · Plaza Mayor de Salamanca: gente animada, música de fondo y espectáculos.
//   · Bar Lucky: música de rock.
// La terraza del Club no venía en la lista: se queda con su sonido de siempre (la guitarra, los grillos y el murmullo).
// El motor está dentro de sfx (v47_escenas.inc.js); aquí solo se decide qué suena en cada momento:
//   · con el menú abierto → la guitarra de siempre;
//   · fuera del menú (partida, preparar la partida de prueba, pantalla final…) → el escenario que se ve;
//   · en Premios, «Ver en 3D» de un escenario → se oye ese escenario mientras se mira.
const SON47 = { id: undefined };
function escenaSonora47() {
  let id = null;
  try {
    const vista = typeof VIT !== 'undefined' && VIT.on && VIT.modo === 'mesa' && typeof PREMIO !== 'undefined' && PREMIO[VIT.id];
    if (vista && vista.tipo === 'escenario') id = vista.ref;
    else if (!(typeof M7 !== 'undefined' && M7.abierto())) id = (typeof ESC8 !== 'undefined' && ESC8.actual) || 'terraza';
  } catch (e) { }
  if (id !== SON47.id) { SON47.id = id; try { sfx.escena && sfx.escena(id); } catch (e) { console.warn('sonido47', e); } }
  return id;
}
window.escenaSonora47 = escenaSonora47;
setInterval(escenaSonora47, 400);
