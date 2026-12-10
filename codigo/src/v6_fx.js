// ══════════════ v6 · EFECTOS VISUALES DE HABILIDADES Y CARTAS ══════════════
// Recetas sobre el sistema de partículas de la v4 (FXP, ondas, destellos, círculo mágico, haz de luz)
// más un sistema propio de humo (partículas con mezcla normal, no aditiva).
const SMOKE = (() => {
  const tex = canvasTex(128, 128, (x, W, H) => {
    const g = x.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
  const pool = [], live = [];
  function get() {
    let s = pool.pop();
    if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); s.renderOrder = 6; s.raycast = () => { }; scene.add(s); }
    s.visible = true; return s;
  }
  function emit(p, { n = 14, color = 0x9a9a9a, size = 0.9, speed = 0.6, up = 0.5, life = 2.2, spread = 0.5 } = {}) {
    n = Math.round(n * (PERF.fireflies ? 1 : 0.5));
    for (let i = 0; i < n; i++) {
      const s = get(); s.material.color.set(color);
      const a = Math.random() * Math.PI * 2, r = Math.random() * spread;
      s.position.set(p.x + Math.cos(a) * r, p.y + Math.random() * 0.2, p.z + Math.sin(a) * r);
      s.userData = { t: 0, life: life * (0.7 + Math.random() * 0.5), v: new THREE.Vector3(Math.cos(a) * speed * Math.random(), up * (0.5 + Math.random()), Math.sin(a) * speed * Math.random()), s0: size * (0.5 + Math.random() * 0.5), rot: (Math.random() - 0.5) * 0.8 };
      live.push(s);
    }
  }
  function update(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const s = live[i], u = s.userData; u.t += dt; const k = u.t / u.life;
      if (k >= 1) { s.visible = false; live.splice(i, 1); pool.push(s); continue; }
      s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - dt * 0.9);
      s.scale.setScalar(u.s0 * (0.6 + k * 1.8)); s.material.rotation += u.rot * dt;
      s.material.opacity = Math.min(1, k * 6) * (1 - k) * 0.75;
    }
  }
  return { emit, update };
})();
fxUpdate = (function (orig) { return function (dt) { orig(dt); SMOKE.update(dt * FX_SPEED); }; })(fxUpdate);
window.fxUpdate = fxUpdate;

const FX6 = {
  // posiciones de referencia en la mesa
  puesto(pid) { if (!slots[pid]) return v3(0, TABLE_TOP + 0.4, 0); const a = slots[pid].angle; return v3(Math.sin(a) * 2.2, TABLE_TOP + 0.55, Math.cos(a) * 2.2); },
  asiento(pid) { if (!slots[pid]) return v3(0, TABLE_TOP + 0.3, 0); const a = slots[pid].angle; return v3(Math.sin(a) * 3.3, TABLE_TOP + 0.35, Math.cos(a) * 3.3); },
  cementerio() { return v3(CEM_X, TABLE_TOP + 0.2, CEM_Z); },
  mazo() { return v3(DECK_X_3D, TABLE_TOP + 0.3, DECK_Z_3D); },
  _suelo(p) { return v3(p.x, TABLE_TOP + 0.014, p.z); },
  // ── recetas ──
  explosion(p, k = 1) {
    fxFlash(p, 0xffc46a, 3.6 * k, 0.42);
    fxBurst(p, { n: Math.round(160 * k), colors: [0xffe08a, 0xff9a3a, 0xff4a1a, 0xffffff], speed: 6 * k, up: 2.2, gravity: -5, drag: 1.6, life: 1.0, size: 0.14 });
    fxBurst(p, { n: Math.round(60 * k), colors: [0x2a1a10, 0x4a3420], speed: 4 * k, up: 3, gravity: -9, drag: 0.6, life: 1.4, size: 0.08 });
    fxRing(FX6._suelo(p), 0xffb060, 3.2 * k, 0.8, 0.09);
    setTimeout(() => SMOKE.emit(v3(p.x, p.y + 0.2, p.z), { n: Math.round(22 * k), color: 0x3a3430, size: 1.3 * k, speed: 1.4, up: 1.1, life: 2.6, spread: 0.6 }), 120 / FX_SPEED);
    feedback(k >= 1 ? 'large' : 'medium', Math.min(1, k)); sfx.boom ? sfx.boom(k) : sfx.impact();
  },
  apocalipsis() {
    fxMagic(v3(0, TABLE_TOP + 0.02, 0), 0xff4a1a, 2.2, 5.4); fxBeam(v3(0, 0, 0), 0xff6a2a, 9, 1.8, 2.4);
    fxFlash(v3(0, 1.2, 0), 0xffffff, 6, 0.5); feedback('large'); showBanner('Día del juicio final', 'Todo lo que hay en la mesa va al cementerio', '#B0302A');
  },
  humo(p, k = 1) { SMOKE.emit(p, { n: Math.round(26 * k), color: 0xa9a4a0, size: 1.1 * k, speed: 1.0, up: 0.6, life: 2.4, spread: 0.7 * k }); fxRing(FX6._suelo(p), 0xd8d2cc, 1.6 * k, 0.9, 0.05); sfx.hiss ? sfx.hiss() : sfx.whoosh(); },
  sagrado(p, col = 0xffe9a8) { fxBeam(FX6._suelo(p), col, 5, 1.3, 0.8); fxBurst(p, { n: 90, colors: [0xffffff, col, 0xfff6d8], speed: 1.6, up: 2.6, gravity: 0.4, drag: 0.8, life: 1.5, size: 0.09 }); fxRing(FX6._suelo(p), col, 2.2, 1.1, 0.05); sfx.holy ? sfx.holy() : sfx.spell(); },
  maldicion(p) { fxMagic(FX6._suelo(p), 0x9a3aff, 1.4, 1.8); fxBurst(p, { n: 70, colors: [0x6a1aaa, 0x2a0a4a, 0xc07aff], speed: 1.2, up: -0.4, gravity: -1.5, drag: 1.2, life: 1.4, size: 0.1 }); fxRing(FX6._suelo(p), 0x7a2aff, 1.8, 0.9, 0.06); sfx.curse ? sfx.curse() : sfx.burn(); feedback('small'); },
  virus(p) { fxBurst(p, { n: 110, colors: [0x7aff4a, 0x2a9a1a, 0xc8ff7a], speed: 1.4, up: 1.2, gravity: 0.2, drag: 1.4, life: 2.2, size: 0.12 }); SMOKE.emit(p, { n: 12, color: 0x6aa04a, size: 1.0, speed: 0.6, up: 0.5, life: 2.4 }); sfx.curse ? sfx.curse() : sfx.burn(); },
  escudo(p, col = 0x7fd0ff) { fxRing(p, col, 1.4, 0.7, 0.07, true); fxFlash(p, col, 2.0, 0.3); fxRing(FX6._suelo(p), col, 1.6, 0.8, 0.05); sfx.clink(); feedback('small'); },
  agua(p) { fxBurst(p, { n: 120, colors: [0x7fd0ff, 0x3f86cf, 0xffffff], speed: 3.2, up: 3.2, gravity: -7, drag: 0.8, life: 1.1, size: 0.1 }); fxRing(FX6._suelo(p), 0x7fd0ff, 2.0, 0.9, 0.06); sfx.whoosh(); },
  fuego(p) { fxBurst(p, { n: 110, colors: [0xffe08a, 0xff7a2a, 0xff3a1a], speed: 1.2, up: 3.4, gravity: 1.2, drag: 1.6, life: 1.2, size: 0.12 }); fxFlash(p, 0xff7a2a, 1.8, 0.3); sfx.burn(); },
  monedas(pid) { const p = typeof pid === 'number' ? (G.players[pid] ? FX6.asiento(pid) : v3()) : pid; fxBurst(p, { n: 70, colors: [0xffd25a, 0xfff1c0, 0xc99a3e], speed: 2.4, up: 3, gravity: -6, life: 1.1, size: 0.1 }); sfx.coin(); },
  fiesta(p, cols = [0xff4a4a, 0xffd24a, 0x4aff7a, 0x4ab0ff, 0xc04aff]) { fxBurst(p, { n: 130, colors: cols, speed: 3, up: 3.4, gravity: -3, drag: 1, life: 1.6, size: 0.1 }); fxRing(FX6._suelo(p), cols[0], 1.8, 0.9, 0.05); sfx.fanfare ? sfx.fanfare() : sfx.victory(); },
  musica(p) { fxBurst(p, { n: 60, colors: [0xffffff, 0xffd25a, 0x7fd0ff], speed: 0.8, up: 2.4, gravity: 0.6, drag: 0.6, life: 2, size: 0.11 }); fxRing(FX6._suelo(p), 0xffd25a, 1.6, 1.2, 0.04); sfx.phase(); },
  tiempo(p) { fxMagic(FX6._suelo(p), 0x9ad8ff, 1.6, 2.4); fxRing(FX6._suelo(p), 0xbfe8ff, 2.4, 1.4, 0.04); fxRing(FX6._suelo(p), 0xbfe8ff, 1.2, 1.6, 0.03); sfx.spell(); },
  magia(p, col = 0xbfa0ff) { fxMagic(FX6._suelo(p), col, 1.3, 1.8); fxBurst(p, { n: 60, colors: [col, 0xffffff], speed: 1.2, up: 1.8, gravity: 0.3, life: 1.3, size: 0.09 }); sfx.spell(); },
  bebida(p) { fxBurst(p, { n: 70, colors: [0xffe9a8, 0xffffff, 0xe0b04a], speed: 0.5, up: 2.6, gravity: 1.4, drag: 0.4, life: 1.8, size: 0.08 }); sfx.clink(); },
  corazones(p, col = 0xff6ec7) { fxBurst(p, { n: 50, colors: [col, 0xffb0e0], speed: 0.9, up: 2.2, gravity: 0.6, drag: 0.8, life: 1.8, size: 0.13 }); sfx.tick(); },
  impacto(p) { fxRing(FX6._suelo(p), 0xffe0a0, 2.6, 0.6, 0.08); fxBurst(p, { n: 50, colors: [0xd8c8a8, 0x8a7a5a], speed: 3.5, up: 1.5, gravity: -6, life: 0.8, size: 0.08 }); feedback('medium'); sfx.impact(); },
  captura(p, ok) {
    fxRing(p, ok ? 0xff4a4a : 0xffffff, 1.2, 0.6, 0.08, true); fxBeam(FX6._suelo(p), ok ? 0xff6a6a : 0xffffff, 2.2, 0.7, 0.5);
    if (ok) { fxFlash(p, 0xffffff, 2.6, 0.3); fxBurst(p, { n: 90, colors: [0xff4a4a, 0xffffff], speed: 2.6, up: 1.4, life: 0.8, size: 0.1 }); feedback('medium'); sfx.summon(); }
    else { SMOKE.emit(p, { n: 10, color: 0xdddddd, size: 0.7, up: 0.4, life: 1.4 }); sfx.tie(); }
  },
  robo(de, a) {
    const p0 = FX6.asiento(de), p1 = FX6.asiento(a); fxBurst(p0, { n: 40, colors: [0xffd25a, 0xffffff], speed: 1.6, up: 1.2, life: 0.8, size: 0.08 });
    for (let i = 1; i <= 4; i++) setTimeout(() => { const k = i / 5, q = p0.clone().lerp(p1, k); q.y += Math.sin(k * Math.PI) * 1.2; fxBurst(q, { n: 14, colors: [0xffd25a, 0xfff1c0], speed: 0.4, up: 0.2, gravity: 0, life: 0.6, size: 0.08 }); }, i * 70 / FX_SPEED);
    setTimeout(() => { fxBurst(p1, { n: 40, colors: [0xffd25a, 0xffffff], speed: 1.4, up: 1.6, life: 0.9, size: 0.09 }); sfx.card(1); }, 380 / FX_SPEED);
  },
  intercambio(a, b) { const pa = FX6.asiento(a), pb = FX6.asiento(b); fxRing(FX6._suelo(pa), 0x7fd0ff, 1.4, 0.9, 0.06); fxRing(FX6._suelo(pb), 0xffd25a, 1.4, 0.9, 0.06); FX6.robo(a, b); setTimeout(() => FX6.robo(b, a), 200 / FX_SPEED); },
  objeto(pid, o) { const p = FX6.puesto(pid), pos = (o._valor ?? o.mod ?? 0) >= 0 && o._factor !== 0.5 && o.especial !== 'div2'; fxBurst(p, { n: 50, colors: pos ? [0x8aff7a, 0xffffff] : [0xff5a5a, 0x5a1a1a], speed: 1.3, up: 1.8, life: 1, size: 0.09 }); fxRing(FX6._suelo(p), pos ? 0x8aff7a : 0xff5a5a, 1.2, 0.7, 0.05); sfx.clink(); },
  // al lanzar un hechizo o instantánea: círculo bajo el asiento de quien la juega
  lanzar(card, pid) { const col = card.tipo_carta === 'hechizo' ? 0x58e0c8 : 0xffc35a; fxMagic(FX6._suelo(FX6.asiento(pid)), col, 1.2, 1.6); },
};
// receta por hechizo/instantánea para el cartel del centro (además de la propia de cada efecto)
