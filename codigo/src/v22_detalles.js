// ══════════════ v22 · LA EDAD DE LA PANDILLA, ¿QUIÉN PUMA? Y LA CARTA DE CAMBIO DE FASE A LA VISTA ══════════════
// 1) Santo Ramón del Vaticano (y todo lo que pregunte «¿quién tiene más edad?»): el juego ya sabe quién es mayor.
//    Solo se guarda el ORDEN de edad, no las fechas (el repositorio es público). Si dos van empatados (mismo mes y año
//    sin día: Guille y Lele), se pregunta a la mesa como antes.
// 2) ¿Quién puma? El fuma: ×2 si el Personaje es Román, Laura, Virginia, Naiara, Elvira, Jose Angel o Lele; ÷2 el resto
//    (factorPuma en v6_base.js). Ya no pregunta nada.
// 3) Al robar la carta de Cambio de fase, la carta sale del mazo al centro de la mesa, se da la vuelta y se queda a la
//    vista mientras sale el cartel de la fase (que también la enseña). Así se sabe que ha salido del mazo.

// ── 1) Orden de edad, de mayor a menor (en el mismo grupo: no se sabe quién es mayor) ──
const ORDEN_EDAD22 = [['Plaza'], ['Alex'], ['Roman'], ['Beto'], ['Celes'], ['Virginia'], ['Sergy'], ['Elvira'], ['Jose Angel'], ['More'],
  ['Guille', 'Lele'], ['Mario'], ['Kike'], ['Lidia'], ['Laura'], ['Fer'], ['Naiara'], ['Zurdo'], ['Nacho']];
const _EDAD22 = {}; ORDEN_EDAD22.forEach((g, i) => g.forEach(n => { _EDAD22[_nrm(n)] = i; }));
function puestoEdad22(nombre) { const k = _nrm(nombre); return k in _EDAD22 ? _EDAD22[k] : null; }
window.puestoEdad22 = puestoEdad22;
preguntaMayor = (o => async function (pidA, pidB) {
  const a = personajesDe(pidA)[0] || _nrm(G.personajesAsign[pidA].name), b = personajesDe(pidB)[0] || _nrm(G.personajesAsign[pidB].name);
  const ea = puestoEdad22(a), eb = puestoEdad22(b);
  if (ea === null || eb === null || ea === eb || a === b) return o.apply(this, arguments);   // sin datos o empatados: se pregunta
  const k = [a, b].sort().join('|'); G._edades = G._edades || {};
  if (G._edades[k] === undefined) {
    const mayor = ea < eb ? a : b; G._edades[k] = mayor;
    const nom = pid => (G.players[pid].banca.personaje || G.personajesAsign[pid]).name;
    const [nm, nn] = mayor === a ? [nom(pidA), nom(pidB)] : [nom(pidB), nom(pidA)];
    addLog(`🎂 ${nm} tiene más edad que ${nn}`, 'hab');
    try { M7.aviso(`🎂 ${nm} es mayor que ${nn}`); } catch (e) { }
  }
  return G._edades[k] === a;
})(preguntaMayor);
window.preguntaMayor = preguntaMayor;

// ── 2) El texto de la carta ──
(() => {
  const d = 'Equipa a una criatura: ×2 a su poder si su Personaje es Román, Laura, Virginia, Naiara, Elvira, Jose Angel o Lele; si no, lo divide entre 2';
  try { POOL.forEach(c => { if (c.id === 'obj_quien_puma') c.desc = d; }); } catch (e) { }
  try { if (TPL_POR_ID.obj_quien_puma) TPL_POR_ID.obj_quien_puma.desc = d; } catch (e) { }
})();

// ── 3) La carta de Cambio de fase, del mazo al centro de la mesa ──
const FASE22 = { activa: null };
const CARTA_FASE22 = () => ({ id: 'fase', name: 'Cambio de Fase', emoji: '🌀', tipo_carta: 'fase', uid: 'fase22' });
function cartaFaseAlCentro22() {
  try {
    if (FASE22.activa) { scene.remove(FASE22.activa.g); FASE22.activa = null; }
    if (!G || !G.players || typeof mkCard !== 'function') return;
    const g = new THREE.Group(), m = mkCard(null, false, false);   // empieza bocabajo (se ve el dorso)
    g.add(m); scene.add(g);
    const yaw = Math.atan2(cam.position.x, cam.position.z);
    // va a ponerse en medio, entre la mesa y quien juega, de pie y mirándole de frente (sigue a la cámara si se mueve)
    const centro = new THREE.Vector3(0, TABLE_TOP + 0.6, 0), desde = deckTopWorld();
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), mira = new THREE.Object3D(), hasta = new THREE.Vector3();
    const objetivo = () => { hasta.copy(centro).lerp(cam.position, 0.42); mira.position.copy(hasta); mira.lookAt(cam.position); return mira.quaternion; };
    const A = { g, m, t0: performance.now(), girada: false };
    const cara = () => { if (A.girada) return; A.girada = true; m.material = [m.material[0], faceMatLit(makeFace(CARTA_FASE22()))]; };
    FASE22.activa = A;
    const vuelo = _ritmo(1100), espera = _ritmo(4300), salida = _ritmo(650), ESC = 2.0;
    const paso = () => {
      if (FASE22.activa !== A) return;
      const t = performance.now() - A.t0, q1 = objetivo();
      if (t < vuelo) {
        const u = t / vuelo, e = 1 - Math.pow(1 - u, 3);
        g.position.lerpVectors(desde, hasta, e); g.position.y += Math.sin(u * Math.PI) * 0.6;
        g.quaternion.slerpQuaternions(q0, q1, e); g.scale.setScalar(1 + (ESC - 1) * e);
        // vuelta: de 0 a π/2 se ve el dorso; en el canto se cambia a la cara; de -π/2 a 0 aparece la cara
        const giro = u * Math.PI;
        if (giro >= Math.PI / 2) cara();
        m.rotation.set(-Math.PI / 2 * (1 - e), giro < Math.PI / 2 ? giro : giro - Math.PI, 0);
      } else if (t < vuelo + espera) {
        cara();   // por si el vuelo se saltó fotogramas: en el centro siempre se ve la cara
        const u = (t - vuelo) / 1000;
        g.position.copy(hasta); g.position.y += Math.sin(u * 2.4) * 0.04; g.quaternion.copy(q1); g.scale.setScalar(ESC);
        m.rotation.set(0, Math.sin(u * 1.3) * 0.06, Math.sin(u * 1.7) * 0.02);
      } else if (t < vuelo + espera + salida) {   // se va: sube, se encoge y desaparece
        const u = (t - vuelo - espera) / salida, e = u * u;
        g.position.copy(hasta); g.position.y += e * 1.4; g.quaternion.copy(q1); g.scale.setScalar(ESC * (1 - e)); m.rotation.set(0, e * Math.PI * 2, 0);
      } else { scene.remove(g); FASE22.activa = null; return; }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  } catch (e) { console.error(e); }
}
window.cartaFaseAlCentro22 = cartaFaseAlCentro22;
// el cartel de la fase sale cuando la carta ya está en el centro, y lleva la carta dibujada
showFaseAnnounce = (o => function (phase, pid) {
  const args = arguments, self = this, reducido = typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION;
  if (!reducido) cartaFaseAlCentro22();
  setTimeout(() => {
    o.apply(self, args);
    try {
      const im = CARD_IMG_CACHE && CARD_IMG_CACHE.fase, pos = document.querySelector('#fase-ann .fa-poster');
      if (pos && im && im.src) pos.insertAdjacentHTML('afterbegin', `<img class="fa22-carta" src="${im.src}" alt="Carta de cambio de fase">`);
    } catch (e) { }
  }, reducido ? 0 : _ritmo(1150));
})(showFaseAnnounce);
window.showFaseAnnounce = showFaseAnnounce;
