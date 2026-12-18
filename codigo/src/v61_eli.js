// ══════════════ v61 · ELI, CON SU MODELO GLB ══════════════
// Eli, con el mismo sistema que los otros seis (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip «Partida» de
// 180 s y las cartas de verdad en sus manos. Lo suyo: el plato de pasta, que presenta en la palma (en el aire, no sobre
// la mesa), y las dos banderas, cuya tela ondea con sus propios morph targets. Todo lo mueve el clip.
// No está en el modo historia: sale en su evento (el combate contra Eli de la 2.ª temporada, que es uno contra uno) y,
// como los demás, en cualquier partida de dos en la que sea la rival.
// No apoya nada en la mesa, pero su modelo tiene la mesa a la misma altura que Vir, Beto y Román (Y = 0,224): se sienta
// arrimada como ellos (CFG.apoyo), con ese plano sobre el tapete; así la cabeza queda bajo los avisos y las rodillas,
// bajo la mesa. Las banderas llegan a ±0,73 a los lados: se le reserva ese ancho para que no se corten en la pantalla.
const Z61 = rival53({ nombre: 'Eli', url: 'modelos/eli.glb', alto: 1.231, lados: [-0.78, 0.78], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof ELI61_B64 === 'string' ? ELI61_B64 : null),
  activo: () => enfrente53('Eli') });
window.Z61 = Z61;
// su modelo se empieza a descargar al abrir la página del evento, para que ya esté cuando empiece el combate
try { if (M7.p_evento) M7.p_evento = (o => function () { try { precarga53('Eli'); } catch (e) { } return o.apply(this, arguments); })(M7.p_evento); } catch (e) { }
