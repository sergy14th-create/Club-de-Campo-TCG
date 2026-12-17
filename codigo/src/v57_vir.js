// ══════════════ v57 · VIR, CON SU MODELO GLB ══════════════
// Vir (Virginia), con el mismo sistema que el Zurdo, Alex y Guille (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip
// «Partida» de 180 s y las cartas de verdad en sus manos. Lo suyo: la máquina de tatuar y la firma (una malla con su
// propio esqueleto, que se dibuja sola sobre la mesa) y el perrito que la visita. Nada de eso se toca desde aquí.
// La firma va apoyada en el tapete: por eso Vir se sienta un poco más arrimada que los demás (CFG.apoyo).
const Z57 = rival53({ nombre: 'Virginia', url: 'modelos/vir.glb', lados: [-0.62, 0.95], apoyo: { nodo: 'Centro_firma', radio: 4.02 }, b64: () => (typeof VIR57_B64 === 'string' ? VIR57_B64 : null),
  activo: () => G.modo === 'ia' ? (G.personajesAsign || []).findIndex((p, k) => p && p.name === 'Virginia' && k !== G.humano) : -1 });
window.Z57 = Z57;
