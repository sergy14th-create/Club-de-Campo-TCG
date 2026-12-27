// ══════════════ v68 · NAIARA, CON SU MODELO GLB ══════════════
// Naiara (Nai), con el mismo sistema que los otros trece (rival53, en v53_zurdo_glb.js): su GLB, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo: el patito al que acuna y acaricia (dos veces) y el saludo de tres
// dedos con la mano en el pecho mientras enseña su insignia. La diadema de leopardo, los aros y los anillos son del
// modelo: aquí no se añade ninguna joya ni textura. Todo lo mueve el clip.
// Su modelo tiene la mesa a la misma altura que los demás (Y = 0,224): se sienta arrimada como ellos (CFG.apoyo).
// El GLB publicado sale de tools/insignia68.py: la insignia es una de campamento propia del juego.
const Z68 = rival53({ nombre: 'Naiara', url: 'modelos/naiara.glb', alto: 1.234, lados: [-0.85, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof NAIARA68_B64 === 'string' ? NAIARA68_B64 : null),
  activo: () => enfrente53('Naiara') });
window.Z68 = Z68;
