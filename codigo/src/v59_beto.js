// ══════════════ v59 · BETO, CON SU MODELO GLB Y SU PIANO ══════════════
// Beto, con el mismo sistema que el Zurdo, Alex, Guille y Vir (rival53, en v53_zurdo_glb.js): su GLB tal cual, su clip
// «Partida» de 180 s y las cartas de verdad en sus manos. Lo suyo: el teclado (Piano, Tecla_01…16, Luz_01…16), que
// aparece sobre la mesa tres veces por vuelta, y el móvil. Todo lo mueve el clip; desde aquí no se toca nada.
// El teclado va apoyado en el tapete: por eso Beto se sienta arrimado a la mesa, como Vir (CFG.apoyo, aquí con el punto
// del modelo que tiene que caer sobre la mesa, porque no trae un nodo para eso).
// (arreglo) Dos retoques que pidió Ser, hechos sobre la malla al cargarla (el archivo GLB no se toca):
//  · el cuerpo, un poco más ancho: cada vértice se abre hacia los lados según cuánto dependa del hueso del torso (y, la
//    mitad, de la cadera), así los brazos, las manos y la cabeza se quedan donde estaban y la animación no cambia;
//  · la visera de la gorra, más larga: lo que sobresale de la copa por delante se estira hacia fuera, se ensancha y se
//    levanta un poco de la punta, para que desde la cámara del juego no le tape los ojos.
const RETOQUE59 = { ancho: 0.16, fondo: 0.08, visera: 0.2, viseraAncho: 1, viseraSube: 0.05, desdeZ: 0.335, hastaZ: 0.45, bajoY: 0.955 };
function retoque59(modelo) {
  const R = RETOQUE59, hecho = { cuerpo: 0, visera: 0 };
  modelo.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton || o.skeleton.bones.length !== 19) return;   // solo el cuerpo (19 huesos), no las manos articuladas ni lo demás
    const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, B = o.skeleton.bones.map(b => b.name), gorra = /^(Gorra|Ribete|Carbon)$/.test(o.material && o.material.name || '');
    if (!P || !SI || !SW || g.userData.retoque59) return; g.userData.retoque59 = true;
    const nor = SW.normalized ? (SW.array instanceof Uint8Array ? 255 : SW.array instanceof Uint16Array ? 65535 : 1) : 1;   // los pesos pueden venir como enteros
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = 0;
      const si = [SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)], sw = [SW.getX(i) / nor, SW.getY(i) / nor, SW.getZ(i) / nor, SW.getW(i) / nor];
      for (let k = 0; k < 4; k++) { const n = B[si[k]], p = sw[k]; if (n === 'Torso') w += p; else if (n === 'Cadera') w += p * 0.5; }
      if (w > 0.001) { x *= 1 + R.ancho * w; z = 0.03 + (z - 0.03) * (1 + R.fondo * w); hecho.cuerpo++; }
      if (gorra && z > R.desdeZ && y < R.bajoY) { const t = Math.min(1, (z - R.desdeZ) / (R.hastaZ - R.desdeZ)); z += R.visera * t; x *= 1 + R.viseraAncho * Math.sqrt(t); y += R.viseraSube * t; hecho.visera++; }
      P.setXYZ(i, x, y, z);
    }
    P.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
  });
  return hecho;
}
const Z59 = rival53({ nombre: 'Beto', url: 'modelos/beto.glb', retoque: retoque59, lados: [-0.6, 0.6], apoyo: { punto: [0, 0.224, 0.452], radio: 4.18 }, b64: () => (typeof BETO59_B64 === 'string' ? BETO59_B64 : null),
  audio: { url: 'modelos/beto_piano.mp3', b64: () => (typeof BETO59_MP3_B64 === 'string' ? BETO59_MP3_B64 : null), vol: 0.55, dura: 180 },
  activo: () => enfrente53('Beto') });
window.Z59 = Z59;

// ── La música del rival (el piano de Beto) ──
// Una pista de 180 s que va al compás del clip: el segundo 0 del sonido es el segundo 0 de la animación, y los silencios
// ya vienen dentro. Suena solo mientras ese rival está sentado enfrente; obedece al silencio y a los volúmenes del juego
// (general y música) y se para al salir de la partida, al cambiar de rival o al dejar la pantalla. Si el navegador no
// deja sonar todavía, se intenta de nuevo al primer toque. Si falta el archivo, no pasa nada: Beto toca igual, sin sonido.
const AUD59 = { el: null, de: null, lista: false, bloqueado: false, fallo: null, prev: 0, saltos: 0, intentos: 0 };
function _volumen59(r) { try { const V = SETTINGS.vol; return SETTINGS.muted ? 0 : Math.max(0, Math.min(1, V.master * V.master * V.musica * V.musica * r.audio.vol)); } catch (e) { return 0; } }
function _para59() { const a = AUD59.el; if (a && !a.paused) { try { a.pause(); } catch (e) { } } }
function audio59() {
  let r = null; try { r = RIVALES53.find(x => x.audio && x.visible && x.listo) || null; } catch (e) { }
  if (!r || AUD59.fallo || document.hidden) { _para59(); if (!r) AUD59.de = null; return; }
  if (AUD59.de !== r) {   // otro rival con música (o el primero): su pista
    _para59(); AUD59.de = r; AUD59.bloqueado = false;
    try {
      const b = r.audio.b64 && r.audio.b64(), a = new Audio(); a.loop = true; a.preload = 'auto'; a.addEventListener('error', () => { AUD59.fallo = 'no se ha podido cargar ' + r.audio.url; }); AUD59.el = a; AUD59.lista = false;
      if (typeof b === 'string') { a.src = 'data:audio/mpeg;base64,' + b; AUD59.lista = true; }
      else {   // se baja entera antes de sonar: así se puede saltar a cualquier segundo aunque el servidor no sirva trozos
        const url = r.audio.url; fetch(url).then(x => { if (!x.ok) throw new Error(x.status); return x.blob(); }).then(bl => { if (AUD59.el !== a) return; a.src = URL.createObjectURL(bl); AUD59.lista = true; }).catch(e => { if (AUD59.el === a) AUD59.fallo = 'no se ha podido cargar ' + url; });
      }
    } catch (e) { AUD59.fallo = String(e); return; }
  }
  if (!AUD59.lista) return;
  const a = AUD59.el, v = _volumen59(r); a.volume = v;
  if (v < 0.0005 || r.pausa) { _para59(); return; }
  const D = r.audio.dura, t = ((r.tiempo % D) + D) % D;
  if (a.paused) {
    if (AUD59.bloqueado) return;   // el navegador no deja: se espera al siguiente toque
    try { a.currentTime = Math.min(t, (a.duration || D) - 0.05); } catch (e) { }
    AUD59.intentos++; const p = a.play(); if (p && p.catch) p.catch(() => { AUD59.bloqueado = true; });
    AUD59.prev = performance.now(); return;
  }
  const ahora = performance.now(); if (ahora - AUD59.prev < 1000) return; AUD59.prev = ahora;   // se mira una vez por segundo, no cada fotograma
  let d = a.currentTime - t; if (d > D / 2) d -= D; if (d < -D / 2) d += D;
  if (Math.abs(d) > 0.3) { try { a.currentTime = Math.min(t, (a.duration || D) - 0.05); AUD59.saltos++; } catch (e) { } }
}
fxUpdate = (o => function (dt) { const x = o.apply(this, arguments); try { audio59(); } catch (e) { } return x; })(fxUpdate);
addEventListener('pointerdown', () => { AUD59.bloqueado = false; }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) _para59(); });
window.AUD59 = AUD59;
