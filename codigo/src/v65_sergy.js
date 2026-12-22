// ══════════════ v65 · SERGY, CON SU MODELO GLB ══════════════
// Sergy, con el mismo sistema que los otros diez (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo: la guitarra (dos veces) y el caballete con el cuadro de la bahía,
// que se va pintando con los siete morph targets del lienzo. Todo lo mueve el clip.
// Su modelo tiene la mesa a la misma altura que los demás (Y = 0,224): se sienta arrimado como ellos (CFG.apoyo).
const Z65 = rival53({ nombre: 'Sergy', url: 'modelos/sergy.glb', alto: 1.301, lados: [-0.8, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof SERGY65_B64 === 'string' ? SERGY65_B64 : null),
  activo: () => enfrente53('Sergy') });
window.Z65 = Z65;
