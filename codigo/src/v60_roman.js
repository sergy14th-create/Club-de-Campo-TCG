// ══════════════ v60 · ROMÁN, CON SU MODELO GLB ══════════════
// Román, con el mismo sistema que los otros cinco (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo es el taller: la placa (Circuito), la bobina, el soldador con su
// vapor y su piloto, y la caja de herramientas con la llave inglesa y el destornillador. Todo lo mueve el clip.
// La placa y la caja van apoyadas en el tapete: por eso se sienta arrimado a la mesa, como Vir y Beto (CFG.apoyo, con el
// punto del modelo que tiene que caer sobre la mesa: entre la base de la placa y la de la caja).
const Z60 = rival53({ nombre: 'Román', url: 'modelos/roman.glb', alto: 1.232, lados: [-0.6, 0.6], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof ROMAN60_B64 === 'string' ? ROMAN60_B64 : null),
  activo: () => enfrente53('Román') });
window.Z60 = Z60;
