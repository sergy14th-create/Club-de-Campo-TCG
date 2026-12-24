// ══════════════ v66 · KIKE, CON SU MODELO GLB ══════════════
// Kike, con el mismo sistema que los otros once (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo: la bandera de Alemania (la tela ondea con sus morph targets) y el
// avión turquesa con las luces de las alas; al final, los dos a la vez. Todo lo mueve el clip.
// Su modelo tiene la mesa a la misma altura que los demás (Y = 0,224): se sienta arrimado como ellos (CFG.apoyo).
const Z66 = rival53({ nombre: 'Kike', url: 'modelos/kike.glb', alto: 1.282, lados: [-0.82, 0.78], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof KIKE66_B64 === 'string' ? KIKE66_B64 : null),
  activo: () => enfrente53('Kike') });
window.Z66 = Z66;
