  // ══ v8 · MÚSICA: una pieza de guitarra de unos 3 minutos con secciones distintas ══
  // Misma guitarra de nailon y mismo aire (cadencia andaluza a 72 ppm), pero con forma de canción:
  // intro → arpegio → melodía → rumba → trémolo en el relativo mayor → falseta en picado → vuelta → final.
  // Cada vuelta completa cambia las melodías (semilla por vuelta) y algunos patrones, así nunca suena igual.
  const ACORDES = {
    Am: { b: 45, n: [52, 57, 60, 64], alt: [52, 57, 60, 71, 69] }, G: { b: 43, n: [50, 55, 59, 62], alt: [50, 55, 59, 67, 66] },
    F: { b: 41, n: [48, 53, 57, 60], alt: [48, 53, 57, 65, 64] }, E: { b: 40, n: [47, 52, 56, 59], alt: [47, 52, 56, 64, 62] },
    C: { b: 48, n: [52, 55, 60, 64], alt: [52, 55, 60, 67, 64] }, Dm: { b: 50, n: [53, 57, 62, 65], alt: [53, 57, 62, 69, 65] },
    Em: { b: 40, n: [47, 52, 55, 59], alt: [47, 52, 55, 64, 62] }, Bb: { b: 46, n: [50, 53, 58, 62], alt: [50, 53, 58, 65, 62] },
    A: { b: 45, n: [52, 57, 61, 64], alt: [52, 57, 61, 69, 64] },
  };
  const S = (cs, p) => cs.map(c => [c, p]);
  const SONG = [].concat(
    S(['Am', 'F', 'E', 'E'], 'bajo'),                                   // intro, casi a solas
    S(['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'], 'arp'),                // el arpegio de siempre
    S(['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'], 'mel'),                // entra una melodía por encima
    S(['Dm', 'Am', 'E', 'Am', 'Dm', 'Am', 'Bb', 'E'], 'ras'),            // rumba con palmas
    S(['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'E'], 'trem'),              // trémolo en el relativo mayor
    S(['Am', 'Am', 'E', 'E', 'Am', 'Am', 'Bb', 'E'], 'pic'),             // falseta en picado
    S(['Am', 'G', 'F', 'E', 'Am', 'G', 'F'], 'arp2'), [['E', 'cierre']], // vuelta al tema
    S(['F', 'E', 'Am', 'A'], 'bajo'),                                   // final en La mayor (picardía) y vuelta a empezar
  );
  const BPM = 72, E8 = 60 / BPM / 2;
  const MUS = { next: 0, bar: 0, cycle: 0, on: false, fade: null, mel: 69 };
  // escalas: La menor armónica sobre Mi (sol sostenido) y La menor natural / Do mayor en el resto
  const ESC_ARM = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72, 74, 76, 77, 80, 81];
  const ESC_NAT = [57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81];
  const escalaDe = ch => (ch === 'E' || ch === 'A' || ch === 'Bb') ? ESC_ARM : ESC_NAT;
  function _semilla(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const RITMOS = [[1, 0, 1, 1, 0, 1, 0, 0], [1, 1, 1, 0, 1, 0, 1, 0], [1, 0, 0, 1, 1, 1, 1, 0], [1, 0, 1, 0, 1, 0, 1, 1], [1, 0, 0, 0, 1, 0, 1, 0], [0, 0, 1, 1, 1, 0, 1, 0]];
  // la nota de la escala más cercana a m que sea del acorde (para los tiempos fuertes)
  function notaDelAcorde(ch, m) {
    const pcs = ACORDES[ch].n.map(x => x % 12); let best = m, d = 99;
    for (let k = 60; k <= 81; k++) if (pcs.includes(k % 12) && Math.abs(k - m) < d) { d = Math.abs(k - m); best = k; }
    return best;
  }
  function pasoEscala(esc, m, k) {
    let i = esc.findIndex(x => x >= m); if (i < 0) i = esc.length - 1;
    return esc[Math.max(0, Math.min(esc.length - 1, i + k))];
  }
  // genera la melodía de un compás: tiempos fuertes en notas del acorde, el resto por grados, con un arco por frase
  function melodia(ch, pos, R) {
    const esc = escalaDe(ch), rit = RITMOS[Math.floor(R() * RITMOS.length)], enFrase = pos % 4, sube = enFrase < 2;
    const out = [];
    for (let i = 0; i < 8; i++) {
      if (!rit[i]) { out.push(null); continue; }
      let m = MUS.mel;
      if (i === 0 || i === 4) m = notaDelAcorde(ch, m + (sube ? 2 : -2));
      else m = pasoEscala(esc, m, (R() < (sube ? 0.7 : 0.3) ? 1 : -1) * (R() < 0.25 ? 2 : 1));
      if (m > 79) m = pasoEscala(esc, m, -3); if (m < 62) m = pasoEscala(esc, m, 3);
      MUS.mel = m; out.push(m);
    }
    if (enFrase === 3) { const fin = notaDelAcorde(ch, MUS.mel); for (let i = 5; i < 8; i++) out[i] = null; out[4] = fin; MUS.mel = fin; }
    return out;
  }
  function palma(at, v = 1) {
    if (!ctx || !noiseBuf) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + rnd(-200, 300); f.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.075 * v, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
    s.connect(f); f.connect(g); g.connect(duckMus); if (verb) g.connect(verb); s.start(at, rnd(0, 1.5)); s.stop(at + 0.12);
  }
  function scheduleBar(t0) {
    const L = SONG.length, pos = MUS.bar % L, vuelta = Math.floor(MUS.bar / L);
    let [ch, pat] = SONG[pos];
    // cada vuelta cambia algún patrón para que la pieza no se repita igual
    if (vuelta % 2 === 1 && pat === 'arp') pat = 'arp2';
    if (vuelta % 3 === 2 && pat === 'trem') pat = 'mel';
    if (vuelta % 2 === 1 && pat === 'mel' && pos >= 16 && pos < 20) pat = 'trem';
    const c = ACORDES[ch], R = _semilla(vuelta * 7919 + pos * 104729 + 17);
    const hum = () => rnd(-0.007, 0.007);
    if (pat === 'cierre') {   // rasgueo en el Mi para cerrar la vuelta
      pluck(c.b, t0 + hum(), 0.85);
      [c.b].concat(c.n).forEach((m, i) => pluck(m, t0 + E8 * 2 + i * 0.018 + hum(), 0.62 - i * 0.04));
      pluck(c.n[3] + 5, t0 + E8 * 5 + hum(), 0.45); pluck(c.n[3], t0 + E8 * 6 + hum(), 0.4);
      return;
    }
    if (pat === 'bajo') {     // bajo y armónicos, muy sereno
      pluck(c.b, t0 + hum(), 0.7);
      pluck(c.n[1] + 12, t0 + E8 * 3 + hum(), 0.26); pluck(c.n[3] + 12, t0 + E8 * 5 + hum(), 0.22);
      if (R() < 0.5) pluck(c.n[2] + 12, t0 + E8 * 6.5 + hum(), 0.18);
      return;
    }
    if (pat === 'arp' || pat === 'arp2') {
      pluck(c.b, t0 + hum(), 0.85);
      const p = pat === 'arp2' ? [c.alt[0], c.alt[1], c.alt[2], c.alt[3], c.alt[4], c.alt[2], c.alt[1]] : [c.n[0], c.n[1], c.n[2], c.n[3], c.n[2], c.n[1], c.n[0]];
      p.forEach((m, i) => pluck(m, t0 + E8 * (i + 1) + hum(), (i === 3 ? 0.62 : 0.48) + rnd(-0.06, 0.06)));
      return;
    }
    if (pat === 'mel') {      // acompañamiento ligero y melodía aguda
      pluck(c.b, t0 + hum(), 0.78); pluck(c.n[0], t0 + E8 * 2 + hum(), 0.32); pluck(c.n[1], t0 + E8 * 2 + 0.02 + hum(), 0.3);
      pluck(c.b + 7, t0 + E8 * 4 + hum(), 0.4); pluck(c.n[2], t0 + E8 * 6 + hum(), 0.28);
      melodia(ch, pos, R).forEach((m, i) => { if (m) pluck(m, t0 + E8 * i + 0.01 + hum(), 0.5 + (i % 4 === 0 ? 0.1 : 0) + rnd(-0.05, 0.05)); });
      return;
    }
    if (pat === 'ras') {      // rumba: rasgueos con acentos, bajo alterno y palmas suaves
      pluck(c.b, t0 + hum(), 0.82); pluck(c.b + 7, t0 + E8 * 4 + hum(), 0.6);
      const golpes = [[0, 0.5, 1], [2, 0.32, -1], [3, 0.46, 1], [5, 0.34, -1], [6, 0.44, 1], [7, 0.28, -1]];
      const notas = c.n.concat([c.n[0] + 12]);
      golpes.forEach(([s, v, dir]) => { const ms = dir > 0 ? notas : notas.slice().reverse(); ms.forEach((m, i) => pluck(m, t0 + E8 * s + i * 0.012 + hum(), v - i * 0.03)); });
      if (SETTINGS.vol.musica > 0.001) { palma(t0 + E8 * 2 + hum(), 0.8); palma(t0 + E8 * 6 + hum(), 0.9); if (R() < 0.4) palma(t0 + E8 * 7 + hum(), 0.5); }
      return;
    }
    if (pat === 'trem') {     // trémolo: pulgar en cada tiempo y tres repeticiones de la nota de arriba
      const mel = melodia(ch, pos, R), arriba = [0, 2, 4, 6].map(i => mel[i] || mel[i + 1] || notaDelAcorde(ch, MUS.mel));
      const bajos = [c.b, c.n[0], c.b + 7, c.n[1]];
      for (let k = 0; k < 4; k++) {
        const tb = t0 + E8 * 2 * k; pluck(bajos[k], tb + hum(), k ? 0.5 : 0.78);
        for (let r = 1; r <= 3; r++) pluck(arriba[k], tb + E8 * 2 * r / 4 + hum() * 0.5, 0.34 + (r === 1 ? 0.06 : 0));
      }
      return;
    }
    if (pat === 'pic') {      // picado: escalas en semicorcheas que suben y bajan y acaban en nota del acorde
      pluck(c.b, t0 + hum(), 0.8);
      const esc = escalaDe(ch); let m = notaDelAcorde(ch, R() < 0.5 ? 64 : 69);
      const dir0 = R() < 0.5 ? 1 : -1;
      for (let i = 0; i < 14; i++) {
        const dir = i < 7 ? dir0 : -dir0;
        pluck(m, t0 + E8 * (i + 1) / 2 + 0.02 + hum() * 0.4, 0.4 + (i % 4 === 0 ? 0.1 : 0) + rnd(-0.04, 0.04));
        m = pasoEscala(esc, m, dir); if (m > 81 || m < 57) m = pasoEscala(esc, m, -2 * dir);
      }
      pluck(notaDelAcorde(ch, m), t0 + E8 * 7.5 + hum(), 0.5); MUS.mel = notaDelAcorde(ch, m);
      return;
    }
  }
  // ── v8 · Ambientes de cada escenario (grillos, murmullo, olas, viento, chimenea) ──
  const AMB = { grillos: 1, murmullo: 1, olas: 0, viento: 0, fuego: 0, fuegoNext: 0 };
  let murG = null, olasN = null, vientoN = null;
  function _capaRuido(tipo) {
    // ruido en bucle → filtro → respiración (LFO sobre una ganancia de 1) → nivel de la capa (0 = no suena nada)
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(), mod = ctx.createGain(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    if (tipo === 'olas') { f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = 0.4; lfo.frequency.value = 0.09; lg.gain.value = 0.75; }
    else { f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.6; lfo.frequency.value = 0.05; lg.gain.value = 0.45; }
    mod.gain.value = 1; g.gain.value = 0; lfo.connect(lg); lg.connect(mod.gain);
    s.connect(f); f.connect(mod); mod.connect(g); g.connect(duckAmb); s.start(); lfo.start();
    return { g, nivel: tipo === 'olas' ? 0.08 : 0.035 };
  }
  function ponerAmbiente(cfg) {
    Object.assign(AMB, cfg);
    if (!ctx || !noiseBuf) return;
    const t = ctx.currentTime;
    if (murG) murG.gain.setTargetAtTime(AMB.murmullo ?? 1, t, 0.8);
    if (AMB.olas && !olasN) olasN = _capaRuido('olas');
    if (AMB.viento && !vientoN) vientoN = _capaRuido('viento');
    if (olasN) olasN.g.gain.setTargetAtTime(AMB.olas ? olasN.nivel * AMB.olas : 0, t, 0.8);
    if (vientoN) vientoN.g.gain.setTargetAtTime(AMB.viento ? vientoN.nivel * AMB.viento : 0, t, 0.8);
  }
  function chasquido(at) {   // leña que cruje
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800 + rnd(0, 2500);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.05 * rnd(0.3, 1), at + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, at + rnd(0.02, 0.06));
    s.connect(f); f.connect(g); g.connect(duckAmb); s.start(at, rnd(0, 1.8)); s.stop(at + 0.08);
  }
