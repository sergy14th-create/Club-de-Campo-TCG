// ══════════════ v67 · ELVIRA, CON SU MODELO GLB Y SU SILBIDO ══════════════
// Elvira, con el mismo sistema que los otros doce (rival53, en v53_zurdo_glb.js): su GLB tal cual (los colores van
// pintados por vértice: la sombra de barba y el rapado), su clip «Partida» de 180 s y las cartas de verdad en sus manos.
// Lo suyo: el águila (dos veces), la manguera con su chorro y la llama, y el silbido con sus doce notas. Todo lo mueve el
// clip. El fuego y las salpicaduras caen sobre la mesa (Y = 0,224 del modelo): se sienta arrimada como los demás.
const Z67 = rival53({ nombre: 'Elvira', url: 'modelos/elvira.glb', alto: 1.21, lados: [-0.9, 1.0], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof ELVIRA67_B64 === 'string' ? ELVIRA67_B64 : null),
  activo: () => enfrente53('Elvira') });
window.Z67 = Z67;

// ── El silbido ──
// El sonido viene dentro del GLB (userData.silbido de la raíz: el MP3 en base64, a qué segundo del clip empieza y cuánto
// dura). Se decodifica una sola vez y suena con el reloj del clip, no con un temporizador: mientras el clip está entre
// «inicio» e «inicio + segundos» hay una fuente sonando desde el desfase que toque; fuera, ninguna. Si el clip se para o
// salta, la fuente se corta y se vuelve a enganchar. Si no se puede oír (silencio, audio dormido, fallo al decodificar),
// las notas salen igual: son del clip.
const SIL67 = { datos: null, buf: null, estado: 'sin_cargar', fuente: null, arranques: 0, cortes: 0, decodificaciones: 0, fallo: null, prevT: -1, quieto: 0, vol: 0.9 };
function _para67() { if (SIL67.fuente) { if (!SIL67.fuente.fin) SIL67.cortes++; SIL67.fuente.para(); SIL67.fuente = null; } }
function silbido67() {
  const r = Z67; let on = false; try { on = r.visible && r.listo; } catch (e) { }
  if (!on || document.hidden) { _para67(); return; }
  if (!SIL67.datos) {
    try { r.HOLD.traverse(x => { if (!SIL67.datos && x.userData && x.userData.silbido) SIL67.datos = x.userData.silbido; }); } catch (e) { }
    if (!SIL67.datos) { SIL67.datos = {}; SIL67.estado = 'fallo'; SIL67.fallo = 'el modelo no trae el silbido'; }
  }
  const S = SIL67.datos;
  if (SIL67.estado === 'sin_cargar') {   // hace falta el audio despierto (el primer toque): hasta entonces se reintenta
    let p = null;
    try { const b = atob(String(S.audioDataUri).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); p = sfx.decodifica67(u.buffer); }
    catch (e) { SIL67.estado = 'fallo'; SIL67.fallo = String(e); return; }
    if (p) { SIL67.decodificaciones++; SIL67.estado = 'decodificando'; p.then(buf => { SIL67.buf = buf; SIL67.estado = 'listo'; }).catch(e => { SIL67.estado = 'fallo'; SIL67.fallo = 'no se ha podido decodificar: ' + e; }); }
    return;
  }
  if (SIL67.estado !== 'listo') return;
  const t = ((r.tiempo % 180) + 180) % 180, d = t - S.inicio;
  SIL67.quieto = t === SIL67.prevT ? SIL67.quieto + 1 : 0; SIL67.prevT = t;
  if (d < 0 || d >= S.segundos || r.pausa || SIL67.quieto > 3) { _para67(); return; }
  const f = SIL67.fuente;
  if (f && !f.fin && Math.abs(f.pos() - d) < 0.35) return;     // sonando y al compás
  if (f && f.fin && d > SIL67.buf.duration - 0.15) return;     // ya ha sonado entero en esta vuelta
  _para67();
  const n = sfx.muestra67(SIL67.buf, d, SIL67.vol); if (n) { SIL67.fuente = n; SIL67.arranques++; }
}
fxUpdate = (o => function (dt) { const x = o.apply(this, arguments); try { silbido67(); } catch (e) { } return x; })(fxUpdate);
document.addEventListener('visibilitychange', () => { if (document.hidden) _para67(); });
window.SIL67 = SIL67;
