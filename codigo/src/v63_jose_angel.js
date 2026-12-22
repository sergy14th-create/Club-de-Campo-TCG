// ══════════════ v63 · JOSE ANGEL, CON SU MODELO GLB ══════════════
// Jose Angel, con el mismo sistema que los otros ocho (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida»
// de 180 s y las cartas de verdad en sus manos. Lo suyo: el plátano (lo pela y le da tres bocados), el antifaz de
// carnaval y la bandera de Canarias, cuya tela ondea con sus propios morph targets. Todo lo mueve el clip.
// No apoya nada en la mesa, pero su modelo tiene la mesa a la misma altura que Vir, Beto, Román, Eli y Laura (Y = 0,224):
// se sienta arrimado como ellos (CFG.apoyo). La bandera llega a 0,75 a los lados: se le reserva ese ancho.
const Z63 = rival53({ nombre: 'Jose Angel', url: 'modelos/jose_angel.glb', alto: 1.3, lados: [-0.8, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof JOSEANGEL63_B64 === 'string' ? JOSEANGEL63_B64 : null),
  activo: () => enfrente53('Jose Angel') });
window.Z63 = Z63;
