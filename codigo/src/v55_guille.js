// ══════════════ v55 · GUILLE, con su modelo GLB ══════════════
// Otro rival del mismo sistema (rival53): su GLB se carga una vez con GLTFLoader y su clip «Partida» de 180 s va en su
// propio AnimationMixer en bucle. Todo lo que hace viene animado dentro del GLB y aquí no se corrige ni se añade nada:
// las manos (Pose_L y Pose_R, con sus morph targets y sus pistas «weights»), la locomotora con sus ruedas y su biela, el
// perrito y la caricia, las cejas, los ojos y los ojos alegres. Las cartas que se ven son las de verdad de su mano.
// Sale siempre que Guille sea uno de tus rivales contra la máquina (capítulo 2 y partidas sueltas). En el capítulo 2
// están los dos, Alex y Guille, cada uno en su sitio.
const Z55 = rival53({ nombre: 'Guille', url: 'modelos/guille.glb', lados: [-0.62, 0.9], b64: () => (typeof GUILLE55_B64 === 'string' ? GUILLE55_B64 : null),
  activo: () => G.modo === 'ia' ? (G.personajesAsign || []).findIndex((p, k) => p && p.name === 'Guille' && k !== G.humano) : -1 });
window.Z55 = Z55;
