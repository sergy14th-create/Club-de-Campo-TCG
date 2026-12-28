// ══════════════ v70 · NACHO, CON SU MODELO GLB ══════════════
// Nacho, con el mismo sistema que los otros quince (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo: la pala de pádel y la pelota, a la que da toques (dos veces), y la
// pancarta de «Soy buenísimo», cuyo texto es una textura del modelo. Los botes son del clip: aquí no hay físicas ni
// texto por encima. Su modelo tiene la mesa a la misma altura que los demás (Y = 0,224): se sienta arrimado como ellos.
const Z70 = rival53({ nombre: 'Nacho', url: 'modelos/nacho.glb', alto: 1.263, lados: [-0.8, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof NACHO70_B64 === 'string' ? NACHO70_B64 : null),
  activo: () => enfrente53('Nacho') });
window.Z70 = Z70;
