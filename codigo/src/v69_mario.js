// ══════════════ v69 · MARIO, CON SU MODELO GLB Y SU CLAXON ══════════════
// Mario, con el mismo sistema que los otros catorce (rival53, en v53_zurdo_glb.js): su GLB tal cual (los tatuajes son
// texturas del modelo y la piel va pintada por vértice), su clip «Partida» de 180 s y las cartas de verdad en sus manos.
// Lo suyo: el volante de camión, con el pulsador y las ondas del claxon (dos veces), y la cajetilla, con su tapa y sus
// filtros. Todo lo mueve el clip. Su modelo tiene la mesa a la misma altura que los demás (Y = 0,224): se sienta arrimado.
const Z69 = rival53({ nombre: 'Mario', url: 'modelos/mario.glb', alto: 1.255, lados: [-0.8, 0.8], apoyo: { punto: [0, 0.224, 0.41], radio: 4.18 }, b64: () => (typeof MARIO69_B64 === 'string' ? MARIO69_B64 : null),
  activo: () => enfrente53('Mario') });
window.Z69 = Z69;

// ── El claxon ──
// Como el silbido de Elvira (v67): el sonido viene dentro del GLB (userData.claxon de la raíz: el MP3 en base64, los
// segundos del clip en que pita y cuánto dura) y suena con el reloj del clip por el bus de efectos (sfx.muestra67).
// Una pulsación por cada rato: si ya ha sonado entera no se repite aunque el clip vaya lento; si el clip se para o salta
// se corta y, al seguir dentro del rato, se engancha en el desfase que toque. Las ondas son del clip: salen aunque no suene.
const CLX69 = { datos: null, buf: null, estado: 'sin_cargar', fuente: null, cual: -1, arranques: 0, cortes: 0, decodificaciones: 0, fallo: null, prevT: -1, quieto: 0, vol: 0.8 };
function _para69() { if (CLX69.fuente) { if (!CLX69.fuente.fin) CLX69.cortes++; CLX69.fuente.para(); CLX69.fuente = null; } CLX69.cual = -1; }
function claxon69() {
  const r = Z69; let on = false; try { on = r.visible && r.listo; } catch (e) { }
  if (!on || document.hidden) { _para69(); return; }
  if (!CLX69.datos) {
    try { r.HOLD.traverse(x => { if (!CLX69.datos && x.userData && x.userData.claxon) CLX69.datos = x.userData.claxon; }); } catch (e) { }
    if (!CLX69.datos) { CLX69.datos = {}; CLX69.estado = 'fallo'; CLX69.fallo = 'el modelo no trae el claxon'; }
  }
  const S = CLX69.datos;
  if (CLX69.estado === 'sin_cargar') {   // hace falta el audio despierto (el primer toque): hasta entonces se reintenta
    let p = null;
    try { const b = atob(String(S.audioDataUri).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); p = sfx.decodifica67(u.buffer); }
    catch (e) { CLX69.estado = 'fallo'; CLX69.fallo = String(e); return; }
    if (p) { CLX69.decodificaciones++; CLX69.estado = 'decodificando'; p.then(buf => { CLX69.buf = buf; CLX69.estado = 'listo'; }).catch(e => { CLX69.estado = 'fallo'; CLX69.fallo = 'no se ha podido decodificar: ' + e; }); }
    return;
  }
  if (CLX69.estado !== 'listo') return;
  const t = ((r.tiempo % 180) + 180) % 180;
  CLX69.quieto = t === CLX69.prevT ? CLX69.quieto + 1 : 0; CLX69.prevT = t;
  let k = -1; for (let i = 0; i < S.inicios.length; i++) if (t >= S.inicios[i] && t < S.inicios[i] + S.segundos) k = i;
  if (k < 0 || r.pausa || CLX69.quieto > 3) { _para69(); return; }
  const d = t - S.inicios[k], f = CLX69.fuente;
  if (f && CLX69.cual === k) {
    if (f.fin) return;                                   // esta pulsación ya ha sonado entera
    if (Math.abs(f.pos() - d) < 0.35) return;            // sonando y al compás
  }
  if (f) { if (!f.fin) CLX69.cortes++; f.para(); CLX69.fuente = null; }
  const n = sfx.muestra67(CLX69.buf, d, CLX69.vol); if (n) { CLX69.fuente = n; CLX69.cual = k; CLX69.arranques++; }
}
fxUpdate = (o => function (dt) { const x = o.apply(this, arguments); try { claxon69(); } catch (e) { } return x; })(fxUpdate);
document.addEventListener('visibilitychange', () => { if (document.hidden) _para69(); });
window.CLX69 = CLX69;
