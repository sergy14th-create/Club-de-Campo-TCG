// ══════════════ v64 · CELES, CON SU MODELO GLB ══════════════
// Celes, con el mismo sistema que los otros nueve (rival53, en v53_zurdo_glb.js): su GLB, su clip «Partida» de 180 s y
// las cartas de verdad en sus manos. Lo suyo: el móvil (un minijuego de palas, dos veces) y la esfera de la que sale el
// mono, con su destello, su anillo y sus chispas. Todo lo mueve el clip.
// El mono se posa en la mesa (Y = 0,224 del modelo): se sienta arrimado como Vir, Beto, Román, Eli, Laura y Jose Angel
// (CFG.apoyo). El mono y las cartas llegan a ±0,77 a los lados: se le reserva ese ancho.
// El GLB publicado sale de tools/esfera64.py: la esfera es una cápsula propia del juego (nodo «Esfera»).
const Z64 = rival53({ nombre: 'Celes', url: 'modelos/celes.glb', alto: 1.247, lados: [-0.8, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof CELES64_B64 === 'string' ? CELES64_B64 : null),
  activo: () => enfrente53('Celes') });
window.Z64 = Z64;
