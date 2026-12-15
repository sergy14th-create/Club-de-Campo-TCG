  // ══════════════ v51 · Sonidos de «Tu Personaje» y «Ferlaner loco» ══════════════
  // Búferes calculados la primera vez (como los de la v50) y tocados por el bus de efectos.
  const BUF51 = {};
  // muelle de dibujos animados: un «boing» que baja y tiembla, con el tintineo de la moneda al principio
  function bufBoing51(f) {
    const k = 'b' + Math.round(f * 10);
    return BUF51[k] || (BUF51[k] = hazBuf47(0.6, 1, (ch, sr, n) => {
      const d = ch[0]; let ph = 0;
      for (let i = 0; i < n; i++) {
        const x = i / sr, fr = 150 * f * (1 + 0.7 * Math.exp(-x * 11)) * (1 + 0.09 * Math.sin(2 * Math.PI * 15 * x) * Math.exp(-x * 2.5));
        ph += 2 * Math.PI * fr / sr; d[i] += (Math.sin(ph) + 0.25 * Math.sin(2 * ph)) * Math.exp(-x * 5.5) * Math.min(1, i / (0.003 * sr));
      }
      modos47(d, sr, 0, [[2950, 0.35, 0.05], [4380, 0.22, 0.035], [6100, 0.12, 0.02]], 0.25, 5000);
    }, 0.85));
  }
  // destello: arpegio de campanitas que sube y un soplo brillante
  function bufBrillo51() {
    return BUF51.br || (BUF51.br = hazBuf47(1.9, 2, (ch, sr) => {
      [1046.5, 1318.5, 1568, 2093, 2637, 3136, 4186].forEach((f, j) => { for (let c = 0; c < 2; c++) modos47(ch[c], sr, 0.02 + j * 0.055 + c * 0.004, [[f, 0.5, 0.45], [f * 2.76, 0.12, 0.12], [f * 5.4, 0.05, 0.05]]); });
      for (let c = 0; c < 2; c++) rafaga47(ch[c], sr, 0, 0.35, 7000, 0.7, 0.25, 'hp', 0.12);
    }, 0.8));
  }
  // el guiño: un «ting» limpio con chispita
  function bufTin51() {
    return BUF51.tin || (BUF51.tin = hazBuf47(1.1, 1, (ch, sr) => {
      modos47(ch[0], sr, 0, [[2637, 0.6, 0.28], [5274, 0.22, 0.12], [7910, 0.08, 0.05], [3951, 0.12, 0.18]], 0.15, 8000);
      rafaga47(ch[0], sr, 0.01, 0.05, 9000, 0.8, 0.15, 'hp');
    }, 0.8));
  }
  // la moneda tiritando: clics metálicos muy seguidos que se van parando
  function bufTraqueteo51() {
    return BUF51.tq || (BUF51.tq = hazBuf47(1.0, 1, (ch, sr) => {
      let t = 0, k = 0;
      while (t < 0.9) { const a = 0.5 * (1 - t / 1.1); modos47(ch[0], sr, t, [[3100 + (k % 3) * 260, a, 0.025], [5200, a * 0.4, 0.015]], a * 0.4, 4200); t += 0.024 + t * 0.035 + Math.random() * 0.01; k++; }
    }, 0.75));
  }
  function boing51(f = 1, pan = 0) { if (ok()) toca50(bufBoing51(Math.max(0.6, Math.min(1.8, f))), 0, { g: 0.55, pan }); }
  function brillo51() { if (ok()) toca50(bufBrillo51(), 0, { g: 0.5 }); }
  function tin51(pan = 0) { if (ok()) toca50(bufTin51(), 0, { g: 0.6, pan }); }
  function traqueteo51() { if (ok()) toca50(bufTraqueteo51(), 0, { g: 0.5 }); }
