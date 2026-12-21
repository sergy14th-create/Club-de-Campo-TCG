// ══════════════ v62 · LAURA, CON SU MODELO GLB ══════════════
// Laura, con el mismo sistema que los otros siete (rival53, en v53_zurdo_glb.js): su GLB tal cual (el archivo se llama
// «Aura_Club_de_Campo_180s»; en el juego el personaje es Laura), su clip «Partida» de 180 s y las cartas de verdad en
// sus manos. Lo suyo: el gato siamés, que la visita dos veces, y el portátil, con sus ocho teclas, el corazón y los
// destellos. Todo lo mueve el clip.
// El gato y el portátil van apoyados en el tapete: se sienta arrimada a la mesa, como Vir, Beto, Román y Eli
// (CFG.apoyo, con el punto del modelo que tiene que caer sobre la mesa: la base del portátil).
const Z62 = rival53({ nombre: 'Laura', url: 'modelos/laura.glb', alto: 1.236, lados: [-0.7, 0.7], apoyo: { punto: [0, 0.224, 0.357], radio: 4.18 }, b64: () => (typeof LAURA62_B64 === 'string' ? LAURA62_B64 : null),
  activo: () => enfrente53('Laura') });
window.Z62 = Z62;
