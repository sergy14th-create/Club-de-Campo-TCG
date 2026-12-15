  // ══════════════ v50 · Sonidos de las celebraciones nuevas: explosión, fuego y cuervos ══════════════
  // Búferes calculados la primera vez que se usan (a 24 kHz, como los de los escenarios) y tocados por el bus de efectos,
  // así que respetan el volumen de «Efectos» y el silencio.
  const BUF50 = {};
  function toca50(buf, at = 0, o = {}) {
    if (!ok() || !buf || voices > MAXV) return null;
    const t = ctx.currentTime + at, s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = o.rate || 1;
    const g = ctx.createGain(); g.gain.value = o.g == null ? 0.8 : o.g;
    s.connect(g); g.connect(o.pan ? pan47(o.pan, bus.efectos) : bus.efectos);
    s.start(t); voice(s, t + buf.duration / (o.rate || 1) + 0.05); return g;
  }
  // ── la explosión: chasquido, golpe grave que cae, estruendo largo y cascotes que van cayendo ──
  function bufExplosion50() {
    return BUF50.ex || (BUF50.ex = hazBuf47(4.4, 2, (ch, sr, n) => {
      for (let c = 0; c < 2; c++) {
        const d = ch[c];
        rafaga47(d, sr, 0, 0.012, 3600, 0.7, 1.1, 'hp');
        let ph = 0; const L = Math.floor(1.5 * sr);
        for (let i = 0; i < L; i++) { const x = i / sr, f = 27 + 70 * Math.exp(-x * 5); ph += 2 * Math.PI * f / sr; d[i] += 1.7 * Math.sin(ph) * Math.exp(-x * 3) * Math.min(1, i / (0.004 * sr)); }
        const lp = bq47('lp', 460, 0.7, sr), lp2 = bq47('lp', 150, 0.7, sr); let br = 0;
        for (let i = 0; i < n; i++) {
          const x = i / sr; br = br * 0.985 + (Math.random() * 2 - 1) * 0.15;
          const env = Math.min(1, x / 0.018) * Math.exp(-x * 1.05) * (1 + 0.28 * Math.sin(x * 8.5 + c * 1.3));
          d[i] += (lp(Math.random() * 2 - 1) * 0.85 + lp2(br) * 2.4) * env;
        }
        for (let k = 0; k < 28; k++) { const t0 = 0.22 + Math.random() * 2.8; rafaga47(d, sr, t0, 0.005 + Math.random() * 0.02, 800 + Math.random() * 3200, 1.2, 0.2 * Math.exp(-t0 * 0.7), 'bp'); }
      }
    }, 0.96));
  }
  // ── el fuego: chisporroteo de ascuas que crece hasta un rugido con un zumbido al prender del todo, y se apaga ──
  // (la curva de volumen va con el dibujo: ascuas 0-0,6 s, prende 0,6-3 s, gran fuego 3-5,3 s, se apaga hasta 7 s)
  const nivelFuego50 = x => x < 0.6 ? 0.06 + x * 0.1 : x < 3 ? 0.12 + (x - 0.6) / 2.4 * 0.45 : x < 3.35 ? 0.57 + (x - 3) / 0.35 * 0.43 : x < 5.3 ? 1 - (x - 3.35) * 0.06 : Math.max(0, 0.88 * (1 - (x - 5.3) / 1.6));
  function bufFuego50() {
    return BUF50.fu || (BUF50.fu = hazBuf47(7.1, 2, (ch, sr, n) => {
      for (let c = 0; c < 2; c++) {
        const d = ch[c], lp = bq47('lp', 700, 0.6, sr), lp2 = bq47('lp', 220, 0.7, sr), hp = bq47('hp', 2500, 0.7, sr);
        let br = 0, fl = 0.5;
        for (let i = 0; i < n; i++) {
          const x = i / sr, nv = nivelFuego50(x);
          if (i % 64 === 0) fl += (Math.random() - 0.5) * 0.18 - (fl - 0.6) * 0.05;
          br = br * 0.99 + (Math.random() * 2 - 1) * 0.12;
          d[i] += (lp(Math.random() * 2 - 1) * 0.55 + lp2(br) * 1.6) * nv * nv * (0.6 + Math.max(0, fl));
          // chasquidos: más cuanto más fuego, algunos «pops» más gordos
          if (Math.random() < (0.0012 + nv * 0.004) * (24000 / sr)) {
            const a = (0.25 + Math.random() * 0.75) * (0.35 + nv * 0.65), L = Math.floor((0.0008 + Math.random() * 0.003) * sr);
            for (let k = 0; k < L && i + k < n; k++) d[i + k] += a * hp(Math.random() * 2 - 1) * (1 - k / L) * 1.6;
            if (Math.random() < 0.12) rafaga47(d, sr, x, 0.01, 1200 + Math.random() * 1500, 2, a * 0.5, 'bp');
          }
        }
        // el zumbido al prender del todo (a los 3 s)
        const bp = bq47('bp', 500, 1.2, sr), i0 = Math.floor(2.85 * sr), L = Math.floor(1.1 * sr);
        for (let k = 0; k < L && i0 + k < n; k++) { const x = k / L; d[i0 + k] += bp(Math.random() * 2 - 1) * Math.sin(Math.PI * x) ** 1.5 * 1.3; }
      }
    }, 0.92));
  }
  // ── los cuervos: graznido áspero («craa») con tres voces, y el aleteo de la bandada que cruza de izquierda a derecha ──
  function bufGraznido50(v) {
    return hazBuf47(0.42, 1, (ch, sr) => {
      const d = ch[0], f0 = [540, 480, 610][v], L = Math.floor((0.28 + v * 0.03) * sr);
      const fA = bq47('bp', 1180 + v * 110, 3, sr), fB = bq47('bp', 2250 + v * 80, 4, sr), fC = bq47('bp', 720, 2, sr);
      let ph = 0, jit = 0;
      for (let i = 0; i < L; i++) {
        jit = jit * 0.996 + (Math.random() - 0.5) * 0.012;   // temblor de la voz: lo que la hace áspera
        const x = i / L, f = f0 * (1.1 - 0.3 * x) * (1 + jit + 0.03 * Math.sin(i / sr * 2 * Math.PI * 33));
        ph += 2 * Math.PI * f / sr;
        const saw = ((ph / (2 * Math.PI)) % 1) * 2 - 1, sub = 0.55 + 0.45 * Math.sin(ph / 2);   // subarmónico: el «craa» rasposo
        const src = saw * sub * 0.85 + (Math.random() * 2 - 1) * 0.5;
        const env = Math.min(1, x / 0.05) * Math.pow(1 - x, 0.7) * (0.85 + 0.15 * Math.sin(x * Math.PI * 3));
        d[i] = (fA(src) + fB(src) * 0.55 + fC(src) * 0.5) * env;
      }
    }, 0.9);
  }
  function bufAlas50() {
    return BUF50.al || (BUF50.al = hazBuf47(5.2, 2, (ch, sr, n) => {
      const bpL = bq47('bp', 430, 1.1, sr), bpR = bq47('bp', 470, 1.1, sr), lp = bq47('lp', 1400, 0.7, sr);
      const fases = Array.from({ length: 9 }, () => [3.6 + Math.random() * 1.4, Math.random() * 6.28]);
      for (let i = 0; i < n; i++) {
        const x = i / sr, pasa = Math.min(1, x / 0.6) * Math.max(0, Math.min(1, (5.1 - x) / 1.4));
        let am = 0; for (const [f, p] of fases) am += Math.max(0, Math.sin(2 * Math.PI * f * x + p)) ** 3;
        const s = lp(Math.random() * 2 - 1) * (0.25 + am * 0.32) * pasa, pan = Math.min(1, Math.max(0, (x - 0.4) / 4));
        ch[0][i] += bpL(s) * 2.2 * (1 - pan * 0.75); ch[1][i] += bpR(s) * 2.2 * (0.25 + pan * 0.75);
      }
    }, 0.85));
  }
  function explosion50(k = 1, rate = 1) { if (ok()) toca50(bufExplosion50(), 0, { g: 0.95 * k, rate }); }
  function fuego50() { if (ok()) toca50(bufFuego50(), 0, { g: 0.85 }); }
  function cuervos50() { if (ok()) toca50(bufAlas50(), 0, { g: 0.55 }); }
  function graznido50(pan = 0, g = 0.45, at = 0) {
    if (!ok()) return;
    const v = Math.floor(Math.random() * 3); BUF50['gr' + v] = BUF50['gr' + v] || bufGraznido50(v);
    toca50(BUF50['gr' + v], at, { g, pan, rate: 0.9 + Math.random() * 0.18 });
  }
