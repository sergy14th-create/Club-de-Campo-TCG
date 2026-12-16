// ══════════════ v54 · ALEX, con su modelo GLB (el Funko de su carta de Personaje) ══════════════
// Usa lo mismo que el Zurdo (rival53, en v53_zurdo_glb.js): su GLB se carga una vez con GLTFLoader, su clip «Partida» de
// 180 s va en su propio AnimationMixer en bucle, y las cartas que se ven son las de verdad de su mano, en los sitios de
// Carta_01…Carta_06. El cigarro, la brasa, el humo y la jarra vienen animados dentro del GLB: aquí no se añade nada.
// Sale siempre que Alex sea uno de tus rivales contra la máquina: en el capítulo 2 del modo historia y en las partidas
// sueltas en las que te toque contra él. El Zurdo sigue como estaba (solo en el capítulo 1).
const Z54 = rival53({ nombre: 'Alex', url: 'modelos/alex.glb', alto: 1.245, b64: () => (typeof ALEX54_B64 === 'string' ? ALEX54_B64 : null),
  activo: () => G.modo === 'ia' ? (G.personajesAsign || []).findIndex((p, k) => p && p.name === 'Alex' && k !== G.humano) : -1 });
window.Z54 = Z54;
