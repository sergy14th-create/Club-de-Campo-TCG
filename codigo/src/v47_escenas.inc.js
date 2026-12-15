  // ══ v47 · EL SONIDO DE CADA ESCENARIO EN PARTIDA (dentro del cierre de sfx) ══
  // En los menús, y en la terraza del Club, sigue la guitarra de siempre con su ambiente. En partida, cada escenario
  // tiene el suyo, sintetizado aquí mismo (sin archivos):
  //   · Dentro del bar: bossa por los altavoces, charla, vasos, tazas, cafetera, caja registradora y el grifo de cerveza.
  //   · En la montaña: viento a rachas, hojas de los árboles, pájaros (y algún cuco), grillos y la hoguera baja.
  //   · Casa rural: guitarra folk con flauta, la chimenea, conversación y risas, futbolín, dados y barajar cartas.
  //   · Cervecería alemana: polka (tuba, acordeón, trompeta y caja), jaleo, jarras, palmas y ovaciones.
  //   · En la playa: olas que rompen y se retiran, viento, la arena que arrastra y alguna gaviota lejana.
  //   · Plaza Mayor de Salamanca: una tuna (bandurrias en trémolo, guitarras y pandereta) con aplausos y «¡bravo!»,
  //     gente animada, niños, pasos, palomas y las campanas a lo lejos.
  //   · Bar Lucky: rock (batería, bajo y guitarras con distorsión) y el ambiente de la calle a la puerta del bar.
  // La música va por el bus de música y el resto por el de ambiente: los deslizadores de Ajustes los regulan, y en
  // combate se apartan como siempre. En las pruebas automáticas (RT23.auto) no se enciende nada.
  let guitG = null;
  const ESCN = { id: null, quiere: null, son: null, gMus: null, gAmb: null, rev: null, nodos: [], ev: [], deriva: [], mus: null, timer: 0, racha: 0.5 };
  const R47 = (a, b) => a + Math.random() * (b - a);
  const ELIGE = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : undefined;
  const mtof47 = m => 440 * Math.pow(2, (m - 69) / 12);
  const hum47 = () => R47(-0.008, 0.008);
  const BUF47 = {};
  const nodo47 = n => { ESCN.nodos.push(n); return n; };
  function gan47(v, dest) { const g = ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; }
  function filt47(tipo, f, q, dest) { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q == null ? 0.7 : q; if (dest) b.connect(dest); return b; }
  function pan47(p, dest) { if (!ctx.createStereoPanner) return dest; const s = ctx.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, p)); s.connect(dest); return s; }
  function osc47(tipo, f) { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; return o; }

  // ── ruido rosa y marrón (estéreo, 4 s, con el empalme del bucle sin chasquido) ──
  let rosaBuf = null, marronBuf = null;
  function buffersRuido47() {
    if (rosaBuf) return;
    const sr = ctx.sampleRate, n = sr * 4, K = Math.floor(sr * 0.25);
    rosaBuf = ctx.createBuffer(2, n, sr); marronBuf = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const P = new Float32Array(n + K), M = new Float32Array(n + K);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
      for (let i = 0; i < n + K; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        P[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        br = (br + 0.02 * w) / 1.02; M[i] = br * 3.5;
      }
      const p = rosaBuf.getChannelData(c), m = marronBuf.getChannelData(c);
      for (let i = 0; i < n; i++) { const a = i < K ? i / K : 1; p[i] = P[i] * a + (i < K ? P[n + i] * (1 - a) : 0); m[i] = M[i] * a + (i < K ? M[n + i] * (1 - a) : 0); }
    }
  }
  // ── búferes hechos a mano (golpes, vasos, pájaros…): se calculan una vez y se reutilizan ──
  const SR47 = () => Math.min(24000, ctx.sampleRate);
  function hazBuf47(seg, canales, fn, pico = 0.9, alta = false) {
    const sr = alta ? ctx.sampleRate : SR47(), n = Math.max(2, Math.floor(sr * seg)), b = ctx.createBuffer(canales, n, sr), ch = [];
    for (let c = 0; c < canales; c++) ch.push(b.getChannelData(c));
    fn(ch, sr, n);
    let mx = 0; for (const d of ch) for (let i = 0; i < n; i++) { const x = d[i] < 0 ? -d[i] : d[i]; if (x > mx) mx = x; }
    if (mx > 0) { const k = pico / mx; for (const d of ch) for (let i = 0; i < n; i++) d[i] *= k; }
    return b;
  }
  function bq47(tipo, f, q, sr) {   // biquad RBJ para calcular búferes
    const w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
    if (tipo === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else if (tipo === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    const B0 = b0 / a0, B1 = b1 / a0, B2 = b2 / a0, A1 = a1 / a0, A2 = a2 / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return x => { const y = B0 * x + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  // modos que decaen (vidrio, cerámica, madera, campana…) y un golpe de ruido al principio
  function modos47(d, sr, ini, modos, ruido = 0, nf = 3000) {
    const n = d.length, k0 = Math.floor(ini * sr);
    for (const [f, a, tau] of modos) {
      const w = 2 * Math.PI * f / sr, ph = Math.random() * 6.28, lim = Math.min(n, k0 + Math.floor(tau * 7 * sr)), e = Math.exp(-1 / (tau * sr));
      let env = 1; for (let i = k0; i < lim; i++) { d[i] += a * env * Math.sin(w * (i - k0) + ph); env *= e; }
    }
    if (ruido) { const L = Math.floor(0.006 * sr), bp = bq47('bp', nf, 1, sr); for (let i = 0; i < L && k0 + i < n; i++) d[k0 + i] += ruido * 4 * bp(Math.random() * 2 - 1) * (1 - i / L); }
  }
  function rafaga47(d, sr, ini, dur, f, q, a, tipo = 'bp', att = 0.001) {   // ruido filtrado que se apaga
    const k0 = Math.floor(ini * sr), L = Math.floor(dur * 6 * sr), fl = bq47(tipo, f, q, sr), A = Math.max(1, att * sr), e = Math.exp(-1 / (dur * sr));
    let env = 1; for (let i = 0; i < L && k0 + i < d.length; i++) { d[k0 + i] += a * fl(Math.random() * 2 - 1) * env * Math.min(1, i / A); env *= e; }
  }
  // un tono con la frecuencia que se mueve (pájaros, cuco, gaviota)
  function tono47(d, sr, ini, dur, f0, f1, a, o = {}) {
    const k0 = Math.floor(ini * sr), L = Math.floor(dur * sr); let ph = 0;
    for (let i = 0; i < L && k0 + i < d.length; i++) {
      const x = i / L, f = (o.curva ? f0 * Math.pow(f1 / f0, x) : f0 + (f1 - f0) * x) * (1 + (o.vib || 0) * Math.sin(2 * Math.PI * (o.vf || 30) * i / sr));
      ph += 2 * Math.PI * f / sr; const env = Math.pow(Math.sin(Math.PI * x), o.forma || 0.6);
      let s = Math.sin(ph); if (o.arm) for (let h = 2; h <= o.arm.length + 1; h++) s += o.arm[h - 2] * Math.sin(h * ph);
      d[k0 + i] += a * env * s;
    }
  }
  function suena47(buf, at, o = {}) {
    if (!buf || !ESCN.gAmb) return;
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = o.rate || 1;
    let n = s; if (o.f) { const lp = filt47('lowpass', o.f, 0.6); s.connect(lp); n = lp; }
    const g = gan47(o.g == null ? 0.3 : o.g); n.connect(g);
    if (o.fin) { g.gain.setValueAtTime(o.g == null ? 0.3 : o.g, at + o.fin); g.gain.setTargetAtTime(0, at + o.fin, o.rel || 0.06); }
    const dest = o.dest || ESCN.gAmb, out = o.pan ? pan47(o.pan, dest) : dest; g.connect(out);
    if (o.rev && ESCN.rev) { const rg = gan47(o.rev, ESCN.rev); g.connect(rg); }
    s.start(at); s.stop(at + (o.fin ? o.fin + 0.5 : buf.duration / (o.rate || 1) + 0.05));
  }
  // capa continua: ruido en bucle → filtros en serie → nivel
  function capa47(buf, cadena, nivel, o = {}) {
    const s = nodo47(ctx.createBufferSource()); s.buffer = buf; s.loop = true; if (o.rate) s.playbackRate.value = o.rate;
    let n = s; const fs = [];
    for (const [tipo, f, q, gdb] of cadena) { const b = nodo47(filt47(tipo, f, q)); if (gdb != null) b.gain.value = gdb; n.connect(b); n = b; fs.push(b); }
    const g = nodo47(gan47(nivel)); n.connect(g);
    let out = o.dest || ESCN.gAmb; if (o.pan) out = nodo47(pan47(o.pan, out)); g.connect(out);
    if (o.rev && ESCN.rev) g.connect(nodo47(gan47(o.rev, ESCN.rev)));
    s.start(ctx.currentTime, R47(0, buf.duration - 0.2));
    return { s, fs, g, nivel };
  }
  // reverberación de cada sitio (sala, bóveda, soportales…)
  function irSala47(o) {
    const sr = ctx.sampleRate, n = Math.floor(sr * o.seg), b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0; const pre = Math.floor((o.pre || 0.012) * sr);
      for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * (o.brillo || 0.4); d[i] = i < pre ? 0 : lp * Math.pow(1 - i / n, o.decay) * (o.nivel || 0.4); }
      (o.ecos || []).forEach(([ts, a]) => { const k = Math.floor((ts + R47(-0.004, 0.004)) * sr); for (let j = 0; j < 40 && k + j < n; j++) d[k + j] += a * (Math.random() * 2 - 1) * (1 - j / 40); });
    }
    return b;
  }

  // ── voces: sílabas con formantes (charla de fondo, risas y gritos de ánimo) ──
  const VOC47 = { a: [730, 1250, 2550], e: [480, 1850, 2550], i: [320, 2250, 2950], o: [480, 880, 2500], u: [340, 760, 2350] };
  function frase47(at, o = {}) {
    if (!ESCN.gAmb) return at;
    const mujer = o.f0 ? o.f0 > 165 : Math.random() < 0.5, f0 = o.f0 || (mujer ? R47(175, 250) : R47(95, 140)), kf = (mujer ? 1.14 : 1) * (o.nino ? 1.25 : 1);
    const n = o.silabas || Math.floor(R47(3, 11)), nivel = o.nivel == null ? 0.05 : o.nivel;
    const os = osc47('sawtooth', f0), src = gan47(1); os.connect(src);
    const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true; ns.connect(gan47(o.risa ? 0.55 : 0.07, src));
    const amp = gan47(0);
    const F = [6, 9, 11].map((q, i) => { const b = filt47('bandpass', 1000, q); src.connect(b); b.connect(gan47([1, 0.55, 0.22][i], amp)); return b; });
    const cs = ctx.createBufferSource(); cs.buffer = noiseBuf; cs.loop = true; const cg = gan47(0); cs.connect(filt47('highpass', 3800, 0.7, cg));
    const lejos = o.lejos == null ? 0.5 : o.lejos, lp = filt47('lowpass', 4200 - 2900 * lejos, 0.5);
    amp.connect(lp); cg.connect(lp);
    lp.connect(pan47(o.pan == null ? R47(-0.85, 0.85) : o.pan, o.dest || ESCN.gAmb));
    if (ESCN.rev && o.rev !== 0) lp.connect(gan47(o.rev == null ? 0.25 + 0.6 * lejos : o.rev, ESCN.rev));
    let t = at + 0.06;
    for (let k = 0; k < n; k++) {
      const v = o.grito ? VOC47[o.vocal || ELIGE('eoa')] : o.risa ? VOC47.a : VOC47[ELIGE('aaaeeeiioou')];
      const dur = o.grito ? R47(0.4, 0.85) : o.risa ? R47(0.08, 0.12) : R47(0.08, 0.19);
      const decl = 1.08 - 0.14 * k / n, acento = Math.random() < 0.25 ? R47(1.05, 1.16) : R47(0.96, 1.03);
      const fp = f0 * (o.grito ? 1.25 : o.risa ? 1.35 - 0.45 * k / n : decl * acento);
      os.frequency.setTargetAtTime(fp, t, 0.03); if (o.grito) os.frequency.setTargetAtTime(fp * 1.25, t + dur * 0.3, dur * 0.4);
      F.forEach((b, i) => b.frequency.setTargetAtTime(v[i] * kf * R47(0.95, 1.05), t, 0.02));
      if (!o.risa && !o.grito && Math.random() < 0.55) { cg.gain.setTargetAtTime(nivel * R47(0.15, 0.4) * Math.max(0.15, 1.05 - lejos), t - 0.05, 0.012); cg.gain.setTargetAtTime(0, t - 0.012, 0.008); }
      const a = nivel * (o.grito ? 1.6 : o.risa ? 1.1 - 0.6 * k / n : R47(0.6, 1));
      amp.gain.setTargetAtTime(a, t, o.grito ? 0.05 : 0.014); amp.gain.setTargetAtTime(0, t + dur * (o.grito ? 0.85 : 0.75), o.grito ? 0.08 : 0.025);
      t += dur + (o.risa ? R47(0.03, 0.06) : R47(0.015, 0.055)) + (!o.risa && !o.grito && Math.random() < 0.2 ? R47(0.1, 0.25) : 0);
    }
    const fin = t + 0.35;
    os.start(at); ns.start(at, R47(0, 1.5)); cs.start(at, R47(0, 1.5)); os.stop(fin); ns.stop(fin); cs.stop(fin);
    return fin;
  }
  const risa47 = (at, o = {}) => frase47(at, Object.assign({ risa: true, silabas: Math.floor(R47(4, 9)), nivel: 0.045 }, o));
  function ovacion47(at, n = 6, o = {}) { for (let k = 0; k < n; k++) frase47(at + R47(0, 0.35), Object.assign({ grito: true, silabas: Math.random() < 0.4 ? 2 : 1, nivel: 0.04, lejos: R47(0.3, 0.7) }, o)); }

  // ── cuerdas pulsadas (Karplus-Strong) de distintos tipos ──
  const KS47 = new Map();
  const KS_TIPOS47 = {
    nylon: { s: 0.5, beta: 0.17, pasadas: 2, t60: 2.4, dur: 1.8, graves: 1.4 },
    acero: { s: 0.42, beta: 0.13, pasadas: 1, t60: 3.0, dur: 2.0, graves: 1.3 },
    elec: { s: 0.36, beta: 0.11, pasadas: 0, t60: 4.5, dur: 1.6, graves: 1 },
    band: { s: 0.4, beta: 0.08, pasadas: 0, t60: 0.8, dur: 0.9, graves: 1 },
    bajo: { s: 0.5, beta: 0.25, pasadas: 3, t60: 1.8, dur: 1.6, graves: 1 },
  };
  function ks47(m, tipo) {
    const key = tipo + ':' + m; let r = KS47.get(key); if (r) return r;
    const P = KS_TIPOS47[tipo], sr = SR47(), f = mtof47(m), Nx = sr / f, s = P.s, N = Math.max(2, Math.floor(Nx - s)), len = Math.floor(sr * P.dur);
    const out = new Float32Array(len), dl = new Float32Array(N), beta = Math.max(1, Math.floor(N * P.beta));
    for (let i = 0; i < N; i++) dl[i] = Math.random() * 2 - 1;
    for (let i = N - 1; i >= beta; i--) dl[i] -= dl[i - beta];
    for (let p = 0; p < P.pasadas; p++) for (let i = 1; i < N; i++) dl[i] = 0.5 * (dl[i] + dl[i - 1]);
    const g = Math.pow(0.001, 1 / (f * P.t60 * (m < 48 ? P.graves : 1)));
    let idx = 0, peak = 0;
    for (let i = 0; i < len; i++) { const a = dl[idx], nx = idx + 1 < N ? idx + 1 : 0, b = dl[nx]; out[i] = a; dl[idx] = g * ((1 - s) * a + s * b); idx = nx; const x = a < 0 ? -a : a; if (x > peak) peak = x; }
    const nrm = peak > 0 ? 0.9 / peak : 1, fade = Math.floor(sr * 0.05);
    for (let i = 0; i < len; i++) out[i] *= nrm * (i < 16 ? i / 16 : 1) * (i > len - fade ? (len - i) / fade : 1);
    const ab = ctx.createBuffer(1, len, sr); ab.getChannelData(0).set(out);
    r = { buf: ab, rate: (N + s) / Nx }; KS47.set(key, r); return r;
  }
  function cuerda47(m, at, vel, tipo, dest, o = {}) {
    const p = ks47(m, tipo), s = ctx.createBufferSource(); s.buffer = p.buf; s.playbackRate.value = p.rate * (o.det ? Math.pow(2, o.det / 1200) : 1);
    const gv = (o.g || 0.3) * vel, g = gan47(gv);
    if (o.lp === false) s.connect(g); else { const lp = filt47('lowpass', o.lp || (1400 + vel * 3800), 0.5); s.connect(lp); lp.connect(g); }
    g.connect(dest);
    if (o.dur) { g.gain.setValueAtTime(gv, at + o.dur); g.gain.setTargetAtTime(0, at + o.dur, o.rel || 0.03); }
    s.start(at); s.stop(at + (o.dur ? o.dur + 0.3 : p.buf.duration / s.playbackRate.value));
  }
  // piano eléctrico (FM, con la campanita del ataque), notas calculadas una vez
  function epBuf47(m) {
    const k = 'ep' + m; if (BUF47[k]) return BUF47[k];
    const f = mtof47(m), tau = 1.4 * Math.pow(440 / f, 0.3);
    return BUF47[k] = hazBuf47(2.6, 1, (ch, sr, n) => { const d = ch[0]; for (let i = 0; i < n; i++) { const t = i / sr, I = 1.5 * Math.exp(-t / 0.35) + 0.12; d[i] = Math.sin(2 * Math.PI * f * t + I * Math.sin(2 * Math.PI * f * t)) * Math.min(1, t / 0.004) * Math.exp(-t / tau) + (f * 14 < 11000 ? 0.22 : 0) * Math.sin(2 * Math.PI * f * 14 * t) * Math.exp(-t / 0.018) * Math.min(1, t / 0.002); } });
  }
  // vientos y fuelle con osciladores
  function acordeon47(ms, at, dur, vel, dest) {
    const g = gan47(0, dest), pk = filt47('peaking', 1100, 1, g); pk.gain.value = 4; const lp = filt47('lowpass', 2600, 0.7, pk);
    ms.forEach(m => { for (const c of [-7, 7]) { const o = osc47('sawtooth', mtof47(m)); o.detune.value = c; o.connect(lp); o.start(at); o.stop(at + dur + 0.25); } });
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.056, at + 0.015); g.gain.setValueAtTime(vel * 0.056, at + dur); g.gain.setTargetAtTime(0, at + dur, 0.035);
  }
  function tuba47(m, at, dur, vel, dest) {
    const f = mtof47(m), g = gan47(0, dest), lp = filt47('lowpass', 420, 0.9, g), a = osc47('sawtooth', f), b = osc47('sine', f);
    a.connect(lp); b.connect(gan47(0.6, lp));
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.05, at + 0.03); g.gain.setTargetAtTime(vel * 0.034, at + 0.04, 0.08); g.gain.setValueAtTime(vel * 0.034, at + dur); g.gain.setTargetAtTime(0, at + dur, 0.04);
    for (const o of [a, b]) { o.start(at); o.stop(at + dur + 0.3); }
  }
  function trompeta47(m, at, dur, vel, dest) {
    const f = mtof47(m), o = osc47('sawtooth', f), g = gan47(0, dest), lp = filt47('lowpass', 700, 1.4, g);
    const v = osc47('sine', 5.6), vg = gan47(0); v.connect(vg); vg.connect(o.detune); vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(dur > 0.3 ? 14 : 0, at + 0.3);
    lp.frequency.setValueAtTime(600, at); lp.frequency.linearRampToValueAtTime(2400 + vel * 1600, at + 0.04); lp.frequency.setTargetAtTime(1900, at + 0.05, 0.12);
    o.connect(lp); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.16, at + 0.025); g.gain.setTargetAtTime(vel * 0.125, at + 0.03, 0.08); g.gain.setValueAtTime(vel * 0.125, at + dur - 0.02); g.gain.setTargetAtTime(0, at + dur - 0.02, 0.03);
    o.start(at); v.start(at); o.stop(at + dur + 0.25); v.stop(at + dur + 0.25);
  }
  function flauta47(m, at, dur, vel, dest) {
    const f = mtof47(m), a = osc47('sine', f), b = osc47('sine', 2 * f), g = gan47(0, dest);
    a.connect(g); b.connect(gan47(0.1, g));
    const v = osc47('sine', 5.2), vg = gan47(0); v.connect(vg); vg.connect(a.detune); vg.connect(b.detune); vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(dur > 0.35 ? 11 : 3, at + 0.35);
    const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true; const ng = gan47(0, dest); ns.connect(filt47('bandpass', Math.min(9000, f * 2.2), 1.2, ng));
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vel * 0.09, at + 0.06); g.gain.setValueAtTime(vel * 0.085, at + dur); g.gain.setTargetAtTime(0, at + dur, 0.06);
    ng.gain.setValueAtTime(0, at); ng.gain.linearRampToValueAtTime(vel * 0.035, at + 0.03); ng.gain.setTargetAtTime(vel * 0.01, at + 0.06, 0.1); ng.gain.setTargetAtTime(0, at + dur, 0.05);
    for (const o of [a, b, v]) { o.start(at); o.stop(at + dur + 0.4); } ns.start(at, R47(0, 1.5)); ns.stop(at + dur + 0.4);
  }

  // ── batería y percusiones (búferes) ──
  const metal47 = (dur, a) => ([d], sr, n) => { const fs = [205.3, 304.4, 369.6, 522.7, 540, 800].map(x => x * 1.6), hp = bq47('hp', 7000, 0.7, sr), hp2 = bq47('hp', 7000, 0.7, sr); for (let i = 0; i < n; i++) { const t = i / sr; let s = 0; for (const f of fs) s += ((t * f) % 1 < 0.5 ? 1 : -1); d[i] = hp2(hp(s * 0.15 + (Math.random() * 2 - 1) * a)) * Math.exp(-t / dur); } };
  const percusion47 = () => [
    ['bombo', () => hazBuf47(0.5, 1, ([d], sr, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, f = 46 + 95 * Math.exp(-t / 0.035); ph += 2 * Math.PI * f / sr; d[i] = Math.sin(ph) * Math.exp(-t / 0.22) * Math.min(1, t / 0.001); } rafaga47(d, sr, 0, 0.004, 3000, 0.8, 0.4); }, 0.9, true)],
    ['bomboPolka', () => hazBuf47(0.6, 1, ([d], sr, n) => { let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, f = 58 + 40 * Math.exp(-t / 0.05); ph += 2 * Math.PI * f / sr; d[i] = Math.sin(ph) * Math.exp(-t / 0.3) * Math.min(1, t / 0.002); } rafaga47(d, sr, 0, 0.03, 600, 0.7, 0.3, 'lp'); }, 0.9, true)],
    ['caja', () => hazBuf47(0.4, 1, ([d], sr) => { modos47(d, sr, 0, [[185, 0.6, 0.07], [330, 0.35, 0.05]]); rafaga47(d, sr, 0, 0.11, 3200, 0.6, 0.9); rafaga47(d, sr, 0, 0.05, 7000, 0.8, 0.4, 'hp'); }, 0.9, true)],
    ['cajaPolka', () => hazBuf47(0.3, 1, ([d], sr) => { modos47(d, sr, 0, [[240, 0.4, 0.04]]); rafaga47(d, sr, 0, 0.07, 4200, 0.8, 0.9); }, 0.9, true)],
    ['charles', () => hazBuf47(0.15, 1, metal47(0.032, 0.6), 0.9, true)],
    ['charlesAb', () => hazBuf47(0.6, 1, metal47(0.2, 0.6), 0.9, true)],
    ['plato', () => hazBuf47(2.4, 1, ([d], sr, n) => { metal47(0.7, 1)([d], sr, n); rafaga47(d, sr, 0, 0.5, 4500, 0.5, 0.25, 'hp'); }, 0.9, true)],
    ['escobilla', () => hazBuf47(0.3, 1, ([d], sr) => rafaga47(d, sr, 0, 0.09, 2600, 0.6, 1, 'bp', 0.03), 0.9, true)],
    ['shaker', () => hazBuf47(0.12, 1, ([d], sr) => rafaga47(d, sr, 0, 0.03, 6500, 1.2, 1, 'bp', 0.012), 0.9, true)],
    ['palmas', () => hazBuf47(0.25, 1, ([d], sr) => { for (const t of [0, 0.011, 0.022]) rafaga47(d, sr, t, 0.006, 1300, 1.3, 1); rafaga47(d, sr, 0.022, 0.05, 1200, 1, 0.5); }, 0.9, true)],
    ['pandereta', () => hazBuf47(0.45, 1, ([d], sr, n) => { rafaga47(d, sr, 0, 0.14, 7200, 2.2, 1); rafaga47(d, sr, 0.004, 0.12, 9500, 3, 0.7); for (let i = 0; i < n; i++) d[i] *= 0.75 + 0.25 * Math.sin(2 * Math.PI * 32 * i / sr); modos47(d, sr, 0, [[220, 0.25, 0.03]]); }, 0.9, true)],
    ['panderetaS', () => hazBuf47(0.35, 1, ([d], sr, n) => { rafaga47(d, sr, 0, 0.09, 7800, 2.2, 1, 'bp', 0.04); for (let i = 0; i < n; i++) d[i] *= 0.7 + 0.3 * Math.sin(2 * Math.PI * 28 * i / sr); }, 0.9, true)],
  ];

  // ── sonidos de cada sitio (búferes): se preparan de uno en uno, en segundo plano, para que entrar en un escenario no
  //    dé tirones; el que aún no esté listo simplemente no suena esa vez ──
  const COLA47 = []; let colaT47 = 0;
  function prepara47(...grupos) { for (const g of grupos) for (const [k, fn] of g()) if (!(k in BUF47) && !COLA47.some(x => x[0] === k)) COLA47.push([k, fn]); sigue47(); }
  function sigue47() { if (colaT47 || !COLA47.length) return; colaT47 = setTimeout(() => { colaT47 = 0; const x = COLA47.shift(); if (x && ctx) { try { if (!(x[0] in BUF47)) BUF47[x[0]] = x[1](); } catch (e) { console.warn('sonido47', x[0], e); } } sigue47(); }, 25); }
  function ya47(k, grupo) { if (!(k in BUF47)) { const x = grupo().find(e => e[0] === k); if (x) BUF47[k] = x[1](); } return BUF47[k]; }
  const vidrio47 = (f0, a = 1) => [[f0, a, 0.42], [f0 * 1.004, a * 0.6, 0.5], [f0 * 2.71, a * 0.45, 0.2], [f0 * 5.2, a * 0.2, 0.07]];
  const jarra47 = (f0, a = 1) => [[f0, a, 0.11], [f0 * 2.3, a * 0.55, 0.075], [f0 * 3.9, a * 0.33, 0.05], [f0 * 6.1, a * 0.18, 0.03]];
  const sonidosBar47 = () => [
    ['brindis', () => [0, 1, 2].map(() => hazBuf47(1.3, 1, ([d], sr) => { const f = R47(2300, 3500); modos47(d, sr, 0, vidrio47(f), 0.6, 4000); modos47(d, sr, R47(0.015, 0.04), vidrio47(f * R47(0.85, 1.15), 0.8), 0.5, 4000); }, 0.9, true))],
    ['vasoBarra', () => [0, 1].map(() => hazBuf47(0.7, 1, ([d], sr) => { modos47(d, sr, 0, [[R47(110, 150), 0.9, 0.04], [R47(380, 520), 0.4, 0.02]], 0.6, 1500); modos47(d, sr, 0.003, vidrio47(R47(1800, 2600), 0.35)); }, 0.9, true))],
    ['taza', () => [0, 1].map(() => hazBuf47(0.6, 1, ([d], sr) => { const f = R47(1700, 2300); modos47(d, sr, 0, [[f, 1, 0.08], [f * 1.63, 0.6, 0.05], [f * 2.45, 0.35, 0.03]], 0.4); modos47(d, sr, R47(0.05, 0.09), [[f * 1.02, 0.7, 0.07], [f * 1.6, 0.4, 0.04]], 0.3); }))],
    ['cucharilla', () => hazBuf47(0.9, 1, ([d], sr) => { for (let k = 0; k < 5; k++) modos47(d, sr, k * R47(0.11, 0.14), [[R47(5000, 5600), 0.8 - k * 0.1, 0.025], [R47(7200, 7800), 0.4, 0.015]]); }, 0.9, true)],
    ['cafetera', () => hazBuf47(3.6, 1, ([d], sr, n) => { const bp = bq47('bp', 4200, 0.6, sr), hp = bq47('hp', 1500, 0.7, sr), lp = bq47('lp', 380, 0.8, sr); let fl = 0; for (let i = 0; i < n; i++) { const t = i / sr, env = Math.min(1, t / 0.15) * Math.min(1, (3.6 - t) / 0.45); fl += (Math.random() - 0.5) * 0.02; fl *= 0.999; const w = Math.random() * 2 - 1; d[i] = env * (hp(bp(w)) * (0.8 + 0.4 * Math.sin(t * 7.3) * Math.sin(t * 2.1) + fl * 3) + lp(w) * 0.6 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (19 + 4 * Math.sin(t * 3)) * t))); } })],
    ['registradora', () => hazBuf47(1.4, 1, ([d], sr) => { modos47(d, sr, 0, [[2093, 1, 0.45], [2637, 0.45, 0.35], [4190, 0.25, 0.2]], 0.3); for (let k = 0; k < 6; k++) modos47(d, sr, 0.35 + k * R47(0.03, 0.06), [[R47(5500, 8000), 0.35, 0.02], [R47(3000, 4000), 0.2, 0.03]], 0.15); })],
    ['grifo', () => hazBuf47(2.6, 1, ([d], sr, n) => { let f = 420; for (let i = 0; i < n; i += 64) { const t = i / sr, bp = bq47('bp', f + 900 * t / 2.6, 4, sr), env = Math.min(1, t / 0.08) * Math.min(1, (2.6 - t) / 0.3); for (let j = 0; j < 64 && i + j < n; j++) d[i + j] = env * (bp(Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * (i + j) / sr)) + 0.15 * (Math.random() * 2 - 1)); } })],
  ];
  const sonidosCampo47 = () => [
    ['pajaros', () => [
      hazBuf47(0.6, 1, ([d], sr) => { let t = 0; for (let k = 0; k < Math.floor(R47(3, 6)); k++) { const up = Math.random() < 0.5; tono47(d, sr, t, R47(0.04, 0.06), up ? 2900 : 4300, up ? 4400 : 3000, 1, { arm: [0.08] }); t += R47(0.07, 0.11); } }),   // gorrión
      hazBuf47(1.1, 1, ([d], sr) => { let t = 0; const n = Math.floor(R47(10, 18)); for (let k = 0; k < n; k++) { tono47(d, sr, t, 0.035, k % 2 ? 4400 : 3800, k % 2 ? 4200 : 3900, 1 - 0.3 * k / n, { vib: 0.02, vf: 70 }); t += 0.055; } }),   // trino
      hazBuf47(1.0, 1, ([d], sr) => { let t = 0; for (let k = 0; k < 3; k++) { tono47(d, sr, t, 0.08, 4500, 4350, 1); tono47(d, sr, t + 0.1, 0.1, 3350, 3250, 0.85); t += 0.27; } }),   // carbonero «ti-tu»
      hazBuf47(1.6, 1, ([d], sr) => { let t = 0; for (let k = 0; k < Math.floor(R47(5, 9)); k++) { const f = ELIGE([1800, 2100, 2400, 2700, 3000]), dur = R47(0.1, 0.22); tono47(d, sr, t, dur, f, f * R47(0.85, 1.15), 1, { arm: [0.12, 0.04], forma: 0.4 }); t += dur + R47(0.03, 0.08); } for (let k = 0; k < 4; k++) tono47(d, sr, t + k * 0.05, 0.035, 5000, 5600, 0.5); }),   // mirlo
      hazBuf47(1.5, 1, ([d], sr) => { let t = 0, f = 5200, gap = 0.12; for (let k = 0; k < 8; k++) { tono47(d, sr, t, 0.05, f, f * 0.92, 0.9); t += gap; gap *= 0.88; f *= 0.95; } for (let k = 0; k < 3; k++) tono47(d, sr, t + 0.05 + k * 0.09, 0.08, 3200 + k * 500, 2800 + k * 600, 1); }),   // pinzón
    ]],
    ['cuco', () => hazBuf47(1.9, 1, ([d], sr) => { for (let k = 0; k < 2; k++) { tono47(d, sr, k * 0.85, 0.22, 690, 680, 1, { arm: [0.06], forma: 0.35 }); tono47(d, sr, k * 0.85 + 0.3, 0.3, 575, 560, 0.95, { arm: [0.06], forma: 0.35 }); } })],
    ['gaviota', () => hazBuf47(1.8, 1, ([d], sr, n) => { let t = 0; for (let k = 0; k < Math.floor(R47(2, 5)); k++) { const L = Math.floor(0.32 * sr), k0 = Math.floor(t * sr); let ph = 0; for (let i = 0; i < L && k0 + i < n; i++) { const x = i / L, f = x < 0.2 ? 750 + 850 * x / 0.2 : 1600 - 650 * (x - 0.2) / 0.8; ph += 2 * Math.PI * f / sr; let s = 0; for (let h = 1; h <= 8; h++) s += Math.sin(h * ph) * (h === 2 || h === 3 ? 0.9 : 0.5) / h; d[k0 + i] += s * Math.pow(Math.sin(Math.PI * x), 0.5) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 55 * i / sr)); } t += R47(0.38, 0.5); } const lp = bq47('lp', 3500, 0.7, sr); for (let i = 0; i < n; i++) d[i] = lp(d[i]); })],
    ['arena', () => hazBuf47(3, 2, (ch, sr, n) => { for (const d of ch) { const hp = bq47('hp', 4500, 0.7, sr); for (let i = 0; i < n; i++) { const x = Math.random() < 0.035 ? (Math.random() * 2 - 1) : 0; d[i] = hp(x + (Math.random() * 2 - 1) * 0.04); } } })],
    ['pop', () => [0, 1, 2].map(() => hazBuf47(0.25, 1, ([d], sr) => { modos47(d, sr, 0, [[R47(400, 900), 1, 0.018], [R47(1500, 3000), 0.5, 0.01]], 0.9, R47(2500, 5000)); rafaga47(d, sr, 0.003, 0.02, 5000, 0.7, 0.4, 'hp'); }))],
    ['tronco', () => hazBuf47(1.2, 1, ([d], sr) => { modos47(d, sr, 0, [[70, 1, 0.12], [140, 0.5, 0.06], [260, 0.25, 0.04]], 0.5, 800); for (let k = 0; k < 9; k++) rafaga47(d, sr, 0.05 + R47(0, 0.6), R47(0.004, 0.02), R47(1500, 6000), 1.5, R47(0.1, 0.4)); })],
  ];
  const sonidosJuegos47 = () => [
    ['dados', () => hazBuf47(1.1, 1, ([d], sr) => { for (const off of [0, 0.03]) { let t = off, gap = 0.1, a = 1; for (let k = 0; k < 7; k++) { rafaga47(d, sr, t, 0.006, R47(2500, 4000), 1.5, a * 0.8); modos47(d, sr, t, [[R47(600, 750), a * 0.5, 0.012], [R47(1300, 1600), a * 0.3, 0.008]]); if (!k) modos47(d, sr, t, [[120, 0.4, 0.02]]); t += gap; gap *= 0.78; a *= 0.72; } } })],
    ['barajar', () => hazBuf47(1.3, 1, ([d], sr) => { const N = 55; for (let k = 0; k < N; k++) rafaga47(d, sr, 0.8 * Math.pow(k / N, 0.9) + R47(-0.006, 0.006), 0.0016, 3600, 1, R47(0.3, 1)); rafaga47(d, sr, 0.82, 0.16, 2500, 0.5, 0.5, 'bp', 0.08); modos47(d, sr, 1.12, [[180, 0.8, 0.02], [900, 0.3, 0.01]], 0.4, 1200); })],
    ['futbolin', () => [0, 1, 2].map(v => hazBuf47(4.2, 1, ([d], sr, n) => {
      let t = 0.05; const golpes = Math.floor(R47(3, 7));
      for (let k = 0; k < golpes; k++) {
        rafaga47(d, sr, t, 0.004, 2800, 1.2, 1); modos47(d, sr, t, [[R47(1150, 1350), 0.7, 0.015], [R47(2400, 2800), 0.4, 0.01]]);
        const rueda = R47(0.22, 0.55), lp = bq47('lp', 330, 0.8, sr), k0 = Math.floor(t * sr); for (let i = 0; i < rueda * sr && k0 + i < n; i++) d[k0 + i] += 0.18 * lp(Math.random() * 2 - 1) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 17 * i / sr));
        if (Math.random() < 0.3) { const k1 = Math.floor((t + 0.05) * sr), bp = bq47('bp', 1800, 1.5, sr); for (let i = 0; i < 0.3 * sr && k1 + i < n; i++) d[k1 + i] += 0.25 * bp(Math.random() * 2 - 1) * (Math.sin(2 * Math.PI * 34 * i / sr) > 0 ? 1 : 0.2); }
        t += rueda;
      }
      if (v < 2) { modos47(d, sr, t, [[420, 1.2, 0.06], [950, 0.6, 0.03]], 0.8, 1200); const lp = bq47('lp', 500, 0.8, sr), k0 = Math.floor((t + 0.15) * sr); for (let i = 0; i < 0.7 * sr && k0 + i < n; i++) d[k0 + i] += 0.25 * lp(Math.random() * 2 - 1) * (1 - i / (0.7 * sr)); modos47(d, sr, t + 0.9, [[300, 0.6, 0.03]], 0.3, 900); }
    }))],
  ];
  const sonidosGente47 = () => [
    ['aplauso', () => hazBuf47(5.5, 2, (ch, sr, n) => {
      for (let p = 0; p < 28; p++) {
        const fc = R47(800, 2600), ritmo = R47(3.2, 5.2), ini = R47(0, 0.6), fin = R47(3.4, 5), pan = R47(0, 1), a = R47(0.4, 1);
        for (let t = ini; t < fin; t += (1 / ritmo) * R47(0.85, 1.15)) { const env = Math.min(1, (t - ini) / 0.4) * Math.min(1, (fin - t) / 1.2); rafaga47(ch[0], sr, t, R47(0.005, 0.01), fc, 1.4, a * env * (1 - pan)); rafaga47(ch[1], sr, t, R47(0.005, 0.01), fc, 1.4, a * env * pan); }
      }
    })],
    ['pasos', () => hazBuf47(4.5, 2, (ch, sr) => { const dir = Math.random() < 0.5; for (let t = 0.1, k = 0; t < 4.3; t += R47(0.5, 0.58), k++) { const x = t / 4.3, env = Math.sin(Math.PI * x), p = dir ? x : 1 - x; for (const [c, w] of [[0, Math.cos(p * Math.PI / 2)], [1, Math.sin(p * Math.PI / 2)]]) { rafaga47(ch[c], sr, t, 0.012, 1300, 1, env * w); modos47(ch[c], sr, t, [[100, 0.4 * env * w, 0.02]]); rafaga47(ch[c], sr, t + 0.06, 0.007, 2600, 1, 0.5 * env * w); } } })],
    ['palomas', () => hazBuf47(1.4, 1, ([d], sr) => { let t = 0, gap = 0.1; for (let k = 0; k < 11; k++) { rafaga47(d, sr, t, 0.035, 700, 0.8, 1 - k * 0.06, 'lp', 0.01); t += gap; gap *= 0.95; } })],
    ['arrullo', () => hazBuf47(1.6, 1, ([d], sr, n) => { for (const [t0, f0, f1, L] of [[0, 300, 330, 0.25], [0.3, 330, 260, 0.6]]) { const k0 = Math.floor(t0 * sr), Ln = Math.floor(L * sr); let ph = 0; for (let i = 0; i < Ln && k0 + i < n; i++) { const x = i / Ln; ph += 2 * Math.PI * (f0 + (f1 - f0) * x) / sr; d[k0 + i] += (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.sin(Math.PI * x) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 24 * i / sr)); } } })],
    ['campana', () => hazBuf47(5, 1, ([d], sr) => { const f = R47(250, 300); modos47(d, sr, 0, [[f * 0.5, 0.5, 2.4], [f, 1, 1.8], [f * 1.19, 0.55, 1.4], [f * 1.5, 0.4, 1.1], [f * 2, 0.5, 0.9], [f * 2.52, 0.25, 0.6], [f * 3.01, 0.2, 0.4]], 0.3, 1500); const lp = bq47('lp', 2500, 0.7, sr); for (let i = 0; i < d.length; i++) d[i] = lp(d[i]); })],
  ];
  const sonidosJarras47 = () => [
    ['jarras', () => [0, 1, 2].map(() => hazBuf47(0.8, 1, ([d], sr) => { const n = Math.floor(R47(2, 5)), f = R47(800, 1300); for (let k = 0; k < n; k++) { const t = R47(0, 0.07); modos47(d, sr, t, jarra47(f * R47(0.88, 1.15), R47(0.6, 1)), 1, 2200); modos47(d, sr, t, [[R47(160, 220), 0.5, 0.03]]); } }))],
    ['jarraMesa', () => [0, 1].map(() => hazBuf47(0.6, 1, ([d], sr) => { modos47(d, sr, 0, [[R47(85, 110), 1, 0.06], [R47(200, 240), 0.5, 0.03]], 0.8, 900); modos47(d, sr, 0.004, jarra47(R47(900, 1200), 0.25)); }))],
    ['mesa', () => hazBuf47(0.4, 1, ([d], sr) => { modos47(d, sr, 0, [[R47(80, 100), 1, 0.07], [180, 0.4, 0.04]], 0.6, 700); for (let k = 0; k < 3; k++) modos47(d, sr, R47(0.005, 0.02), jarra47(R47(900, 1300), 0.12)); })],
  ];

  // ── un chasquido de leña y un grillo, en directo ──
  function chispa47(at, nivel = 1) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = filt47('bandpass', R47(1500, 6000), R47(1, 3)), g = gan47(0); s.connect(f); f.connect(g); g.connect(pan47(R47(-0.3, 0.3), ESCN.gAmb));
    const v = 0.06 * nivel * R47(0.2, 1), d = R47(0.003, 0.03);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    s.start(at, R47(0, 1.8)); s.stop(at + d + 0.02);
  }
  function grillo47(at, f, pan, nivel = 1) {
    const o = osc47('sine', f * R47(0.99, 1.01)), g = gan47(0); o.connect(g); g.connect(pan47(pan, ESCN.gAmb));
    const pulsos = 3 + (Math.random() < 0.4 ? 1 : 0), amp = 0.022 * nivel * R47(0.6, 1);
    for (let i = 0; i < pulsos; i++) { const p = at + i * 0.045; g.gain.setValueAtTime(0, p); g.gain.linearRampToValueAtTime(amp, p + 0.004); g.gain.linearRampToValueAtTime(0, p + 0.026); }
    o.start(at); o.stop(at + pulsos * 0.045 + 0.05);
  }
  // una ola: sube, rompe y se retira, con la espuma
  function ola47(at) {
    const pan = R47(-0.5, 0.5), sube = R47(2, 3.2), baja = R47(3.5, 5.5), fuerza = R47(0.6, 1);
    const s = ctx.createBufferSource(); s.buffer = rosaBuf; s.loop = true;
    const lp = filt47('lowpass', 300, 0.5), g = gan47(0); s.connect(lp); lp.connect(g); g.connect(pan47(pan, ESCN.gAmb));
    lp.frequency.setValueAtTime(250, at); lp.frequency.linearRampToValueAtTime(900, at + sube); lp.frequency.linearRampToValueAtTime(2800 * fuerza, at + sube + 0.5); lp.frequency.setTargetAtTime(500, at + sube + 0.7, baja / 3);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.26 * fuerza, at + sube); g.gain.linearRampToValueAtTime(0.5 * fuerza, at + sube + 0.5); g.gain.setTargetAtTime(0, at + sube + 0.7, baja / 3.2);
    const fin = at + sube + baja + 1.5; s.start(at, R47(0, 3)); s.stop(fin);
    const e = ctx.createBufferSource(); e.buffer = noiseBuf; e.loop = true; const hp = filt47('highpass', 2200, 0.7), bp = filt47('bandpass', 6500, 0.5), eg = gan47(0);
    e.connect(hp); hp.connect(bp); bp.connect(eg); eg.connect(pan47(pan * 1.3, ESCN.gAmb));
    const curva = new Float32Array(48); for (let i = 0; i < 48; i++) curva[i] = 0.09 * fuerza * Math.min(1, i / 4) * Math.exp(-i / 14) * (0.55 + 0.45 * Math.random());   // la espuma entra suave
    eg.gain.setValueAtTime(0, at); eg.gain.setValueAtTime(0, at + sube + 0.1); eg.gain.setValueCurveAtTime(curva, at + sube + 0.15, baja); eg.gain.setValueAtTime(0, at + sube + 0.2 + baja);
    e.start(at, R47(0, 1.5)); e.stop(fin);
  }

  // ══ los escenarios ══
  const ESC47 = {};
  // la charla de fondo, común a los sitios con gente
  const charla47 = (cada, lej = [0.4, 0.75], niv = [0.03, 0.055]) => ({ cada, fn: at => frase47(at, { lejos: R47(lej[0], lej[1]), nivel: R47(niv[0], niv[1]) }) });

  // ── DENTRO DEL BAR ──
  const BOSSA47 = [
    { b: 48, q: 43, n: [55, 59, 64], t: [64, 67, 71, 74] }, { b: 45, q: 40, n: [55, 60, 64], t: [64, 67, 72, 76] },
    { b: 50, q: 45, n: [60, 65, 69], t: [65, 69, 72, 76] }, { b: 43, q: 50, n: [53, 59, 62], t: [65, 67, 71, 74] },
    { b: 40, q: 47, n: [50, 55, 59], t: [67, 71, 74, 76] }, { b: 45, q: 40, n: [55, 61, 64], t: [64, 67, 69, 73] },
    [{ b: 50, q: 45, n: [60, 65, 69], t: [65, 69, 72] }, { b: 43, q: 50, n: [53, 59, 62], t: [67, 71, 74] }], { b: 48, q: 43, n: [55, 59, 64], t: [72, 76, 79] },
  ];
  ESC47.bar = {
    nivel: { mus: -8, amb: 7 },
    sala: { seg: 1.2, decay: 3.5, brillo: 0.35, nivel: 0.35, ecos: [[0.011, 0.4], [0.019, 0.3], [0.027, 0.25]] },
    capas() {
      prepara47(percusion47, sonidosBar47); buffersRuido47();
      capa47(marronBuf, [['lowpass', 220, 0.5]], 0.035);
      const m = capa47(rosaBuf, [['lowpass', 650, 0.4], ['peaking', 350, 0.9, 4]], 0.05, { rev: 0.4 });
      ESCN.deriva.push({ cada: [2, 5], fn: at => m.g.gain.setTargetAtTime(R47(0.03, 0.07), at, 1.5) });
    },
    eventos: [
      charla47([0.5, 1.4]), { cada: [12, 28], fn: at => risa47(at, { lejos: R47(0.3, 0.6) }) },
      { cada: [9, 20], fn: at => suena47(ELIGE(BUF47.brindis), at, { g: R47(0.05, 0.1), pan: R47(-0.7, 0.7), rev: 0.5 }) },
      { cada: [5, 12], fn: at => suena47(ELIGE(BUF47.vasoBarra), at, { g: R47(0.06, 0.12), pan: R47(-0.6, 0.6), rev: 0.4 }) },
      { cada: [7, 16], fn: at => suena47(ELIGE(BUF47.taza), at, { g: R47(0.04, 0.08), pan: R47(-0.6, 0.6), rev: 0.4 }) },
      { cada: [15, 32], fn: at => suena47(BUF47.cucharilla, at, { g: 0.04, pan: R47(-0.5, 0.5), rev: 0.3 }) },
      { cada: [35, 70], ini: [8, 20], fn: at => suena47(BUF47.cafetera, at, { g: 0.06, pan: R47(-0.4, 0.4), rev: 0.5 }) },
      { cada: [45, 90], ini: [20, 40], fn: at => suena47(BUF47.registradora, at, { g: 0.05, pan: R47(-0.5, 0.5), rev: 0.5 }) },
      { cada: [30, 60], ini: [12, 30], fn: at => suena47(BUF47.grifo, at, { g: 0.05, pan: R47(-0.4, 0.4), rev: 0.4 }) },
    ],
    // bossa por los altavoces del bar: guitarra con el pulgar en 1 y 3 y acordes a contratiempo, shaker y escobilla, y
    // una melodía sencilla de piano eléctrico (cada tres vueltas descansa)
    musica: {
      cadena(dest) { const hp = nodo47(filt47('highpass', 130, 0.7)), pk = nodo47(filt47('peaking', 1800, 0.8)); pk.gain.value = 2; const lp = nodo47(filt47('lowpass', 6500, 0.6)); hp.connect(pk); pk.connect(lp); const g = nodo47(gan47(0.85, dest)); lp.connect(g); if (ESCN.rev) lp.connect(nodo47(gan47(0.3, ESCN.rev))); return hp; },
      toca(M, n, t0, suena) {
        const b = 60 / 96, c8 = b / 2, i = n % 8, vuelta = Math.floor(n / 8);
        if (i === 0 || !M.frase) M.frase = fraseBossa47(vuelta);
        if (!suena) return b * 4;
        const ch = BOSSA47[i], d = M.dest, ac = (x, k) => Array.isArray(x) ? x[k] : x;
        cuerda47(ac(ch, 0).b, t0 + hum47(), 0.7, 'nylon', d, { g: 0.3 }); cuerda47(ac(ch, 1).q, t0 + 4 * c8 + hum47(), 0.6, 'nylon', d, { g: 0.28 });
        for (const h of (n % 2 === 0 ? [0, 3, 6] : [2, 5])) { const c = ac(ch, h >= 4 ? 1 : 0); c.n.forEach((m, k) => cuerda47(m, t0 + h * c8 + k * 0.009 + hum47(), 0.45 - k * 0.03, 'nylon', d, { g: 0.24, dur: c8 * (h % 2 ? 1.6 : 2.4), rel: 0.07 })); }
        for (let k = 0; k < 8; k++) suena47(BUF47.shaker, t0 + k * c8 + hum47(), { g: k % 2 ? 0.045 : 0.025, dest: d, pan: 0.25 });
        for (const k of [2, 6]) suena47(BUF47.escobilla, t0 + k * c8, { g: 0.05, dest: d, pan: -0.15 });
        if (vuelta % 3 !== 2) for (const [pos, m, du] of M.frase[i]) suena47(epBuf47(m), t0 + pos * b + hum47(), { g: 0.11, dest: d, pan: -0.1, fin: du * b, rel: 0.15 });
        return b * 4;
      },
    },
  };
  function fraseBossa47(semilla) {
    const R = _semilla(semilla * 977 + 31), out = []; let m = 72;
    const RIT = [[[0, 2], [2, 2]], [[0, 1.5], [1.5, 1.5], [3, 1]], [[1, 1.5], [2.5, 1.5]], [[0, 4]], [[0, 1], [1, 1], [2, 2]]];
    for (let i = 0; i < 8; i++) {
      const ch = Array.isArray(BOSSA47[i]) ? BOSSA47[i][0] : BOSSA47[i], rit = i === 7 ? [[0, 4]] : RIT[Math.floor(R() * RIT.length)], notas = [];
      for (const [pos, du] of rit) { const cand = ch.t.concat(ch.t.map(x => x - 12)).filter(x => x >= 64 && x <= 81); cand.sort((a, c) => Math.abs(a - m) - Math.abs(c - m)); m = cand[Math.min(cand.length - 1, Math.floor(R() * 2.2))]; notas.push([pos, m, du * 0.95]); }
      out.push(notas);
    }
    return out;
  }

  // ── EN LA MONTAÑA ──
  function viento47(nivel, o = {}) {
    const a = capa47(rosaBuf, [['bandpass', 380, 0.8]], 0.06 * nivel), b = capa47(rosaBuf, [['bandpass', 950, 1.4]], 0.025 * nivel, { pan: 0.3 });
    const h = o.hojas ? capa47(noiseBuf, [['highpass', 2600, 0.7], ['bandpass', 6000, 0.45]], 0.0, { pan: -0.25 }) : null;
    ESCN.deriva.push({ cada: [1.2, 3.5], fn: at => {
      const r = Math.pow(Math.random(), 0.7); ESCN.racha = r; const tau = R47(0.6, 1.8);
      a.g.gain.setTargetAtTime(0.06 * nivel * (0.35 + 1.1 * r), at, tau); a.fs[0].frequency.setTargetAtTime(280 + 420 * r, at, tau);
      b.g.gain.setTargetAtTime(0.025 * nivel * (0.2 + 1.4 * r * r), at, tau); b.fs[0].frequency.setTargetAtTime(800 + 600 * r, at, tau);
      if (h) h.g.gain.setTargetAtTime(o.hojas * (0.004 + 0.03 * r), at, tau * 0.7);
    } });
    return { a, b, h };
  }
  ESC47.montana = {
    nivel: { mus: 0, amb: 2 },
    sala: { seg: 2.2, decay: 4, brillo: 0.5, nivel: 0.1, ecos: [[0.34, 0.12], [0.61, 0.06]] },
    capas() {
      prepara47(sonidosCampo47); buffersRuido47();
      viento47(1.8, { hojas: 1.6 });
      const f = capa47(marronBuf, [['lowpass', 160, 0.6]], 0.05, { pan: 0.2 });
      ESCN.deriva.push({ cada: [0.15, 0.5], fn: at => f.g.gain.setTargetAtTime(R47(0.02, 0.07), at, 0.12) });
    },
    eventos: [
      { cada: [1.5, 5], fn: at => suena47(ELIGE(BUF47.pajaros), at, { g: R47(0.04, 0.11), pan: R47(-0.9, 0.9), rate: R47(0.92, 1.08), f: R47(4500, 9000), rev: 0.6 }) },
      { cada: [25, 60], ini: [10, 25], fn: at => suena47(BUF47.cuco, at, { g: 0.06, pan: R47(-0.8, 0.8), f: 2500, rev: 1 }) },
      ...[[4400, -0.6], [4950, 0.55], [4700, 0.1]].map(([f, p]) => ({ cada: [0.6, 2], fn: at => grillo47(at, f, p, 1.6) })),
      { cada: [0.15, 0.9], fn: at => chispa47(at, 0.5) },
      { cada: [3, 9], fn: at => suena47(ELIGE(BUF47.pop), at, { g: 0.04, pan: R47(-0.2, 0.4) }) },
    ],
  };

  // ── CASA RURAL ──
  const FOLK47 = [
    { b: 43, a: 50, n: [55, 59, 62] }, { b: 40, a: 47, n: [55, 59, 64] }, { b: 48, a: 43, n: [55, 60, 64] }, { b: 50, a: 45, n: [57, 62, 66] },
    { b: 43, a: 50, n: [55, 59, 62] }, { b: 48, a: 43, n: [55, 60, 64] }, { b: 50, a: 45, n: [57, 62, 66] }, { b: 43, a: 50, n: [55, 59, 62] },
  ];
  const FOLK_T47 = [[67, 71, 74], [67, 71, 76], [67, 72, 76], [69, 74, 78], [67, 71, 74], [67, 72, 76], [69, 74, 78], [67, 71, 74]];
  ESC47.rural = {
    nivel: { mus: -2.5, amb: 6 },
    sala: { seg: 1.0, decay: 3, brillo: 0.3, nivel: 0.3, ecos: [[0.013, 0.3], [0.022, 0.2]] },
    capas() {
      prepara47(sonidosCampo47, sonidosJuegos47); buffersRuido47();
      capa47(marronBuf, [['lowpass', 200, 0.5]], 0.02);
      const f = capa47(marronBuf, [['lowpass', 170, 0.6]], 0.1, { pan: -0.3 }), s = capa47(noiseBuf, [['bandpass', 3200, 0.6]], 0.01, { pan: -0.3 });
      ESCN.deriva.push({ cada: [0.15, 0.45], fn: at => { const r = Math.random(); f.g.gain.setTargetAtTime(0.03 + 0.06 * r, at, 0.1); s.g.gain.setTargetAtTime(0.004 + 0.012 * r, at, 0.12); } });
    },
    eventos: [
      { cada: [0.05, 0.35], fn: at => chispa47(at, 1) },
      { cada: [2, 6], fn: at => suena47(ELIGE(BUF47.pop), at, { g: R47(0.05, 0.1), pan: R47(-0.5, -0.1), rev: 0.3 }) },
      { cada: [25, 50], ini: [15, 30], fn: at => suena47(BUF47.tronco, at, { g: 0.09, pan: -0.3, rev: 0.4 }) },
      charla47([1.2, 3.2], [0.15, 0.4], [0.04, 0.06]), { cada: [14, 30], fn: at => risa47(at, { lejos: R47(0.15, 0.4), nivel: 0.05 }) },
      { cada: [20, 45], ini: [6, 15], fn: at => suena47(ELIGE(BUF47.futbolin), at, { g: R47(0.08, 0.13), pan: R47(0.3, 0.8), rev: 0.5 }) },
      { cada: [30, 60], ini: [15, 35], fn: at => suena47(BUF47.dados, at, { g: 0.09, pan: R47(-0.3, 0.3), rev: 0.3 }) },
      { cada: [40, 80], ini: [25, 50], fn: at => suena47(BUF47.barajar, at, { g: 0.08, pan: R47(-0.3, 0.3), rev: 0.3 }) },
    ],
    // guitarra folk punteada en 6/8 (Sol mayor) y, una vuelta sí y otra no, una flauta por encima
    musica: {
      cadena(dest) { const lp = nodo47(filt47('lowpass', 8000, 0.6)), g = nodo47(gan47(0.9, dest)); lp.connect(g); if (ESCN.rev) lp.connect(nodo47(gan47(0.35, ESCN.rev))); return lp; },
      toca(M, n, t0, suena) {
        const c8 = 60 / 64 / 3, i = n % 8, vuelta = Math.floor(n / 8);
        if (i === 0 || !M.frase) M.frase = fraseFolk47(vuelta);
        if (!suena) return c8 * 6;
        const ch = FOLK47[i], d = M.dest;
        // bajo, tres cuerdas que suben y bajan, y el bajo alterno con la de arriba en la mitad del compás
        [ch.b, ch.n[0], ch.n[1], ch.a, ch.n[1], ch.n[0]].forEach((m, k) => cuerda47(m, t0 + k * c8 + hum47(), k === 0 ? 0.65 : k === 3 ? 0.5 : 0.38 + R47(-0.04, 0.04), 'acero', d, { g: 0.26 }));
        cuerda47(ch.n[2], t0 + 3 * c8 + 0.012 + hum47(), 0.34, 'acero', d, { g: 0.22 });
        if (vuelta % 2 === 1) for (const [pos, m, du] of M.frase[i]) flauta47(m, t0 + pos * c8 + hum47(), du * c8 * 0.95, 0.8, d);
        return c8 * 6;
      },
    },
  };
  function fraseFolk47(semilla) {
    const R = _semilla(semilla * 613 + 7), out = []; let m = 79;
    const RIT = [[[0, 3], [3, 3]], [[0, 2], [2, 1], [3, 3]], [[0, 3], [3, 1], [4, 1], [5, 1]], [[0, 6]], [[0, 1], [1, 1], [2, 1], [3, 3]]];
    for (let i = 0; i < 8; i++) {
      const rit = (i === 3 || i === 7) ? [[0, 6]] : RIT[Math.floor(R() * RIT.length)], tonos = FOLK_T47[i].map(x => x + 12), notas = [];
      for (const [pos, du] of rit) {
        const esc = [74, 76, 78, 79, 81, 83, 84, 86], cand = (pos === 0 || du >= 3) ? tonos.concat(tonos.map(x => x - 12)) : esc;
        const ok = cand.filter(x => x >= 74 && x <= 88).sort((a, c) => Math.abs(a - m) - Math.abs(c - m)); m = i === 7 ? 79 : ok[Math.min(ok.length - 1, Math.floor(R() * 2.4))]; notas.push([pos, m, du]);
      }
      out.push(notas);
    }
    return out;
  }

  // ── CERVECERÍA ALEMANA ──
  const POLKA47 = { F: { b: 41, q: 36, ac: [65, 69, 72], t: [65, 69, 72, 77, 81] }, C7: { b: 36, q: 43, ac: [64, 67, 70], t: [64, 67, 70, 72, 76, 79] }, Bb: { b: 46, q: 41, ac: [65, 70, 74], t: [65, 70, 74, 77, 82] } };
  const POLKA_A47 = ['F', 'F', 'C7', 'C7', 'C7', 'C7', 'F', 'F'], POLKA_B47 = ['Bb', 'Bb', 'F', 'F', 'C7', 'C7', 'F', 'F'];
  ESC47.cerveceria = {
    nivel: { mus: -11.5, amb: 3.5 },
    sala: { seg: 2.0, decay: 2.6, brillo: 0.35, nivel: 0.4, ecos: [[0.02, 0.35], [0.033, 0.3], [0.047, 0.2]] },
    capas() {
      prepara47(percusion47, sonidosJarras47, sonidosGente47); buffersRuido47();
      capa47(marronBuf, [['lowpass', 240, 0.5]], 0.03);
      const m = capa47(rosaBuf, [['lowpass', 900, 0.4], ['peaking', 420, 0.9, 5]], 0.085, { rev: 0.5 });
      ESCN.deriva.push({ cada: [2, 5], fn: at => m.g.gain.setTargetAtTime(R47(0.06, 0.12), at, 1.2) });
    },
    eventos: [
      charla47([0.18, 0.45], [0.4, 0.75], [0.03, 0.045]), charla47([2, 5], [0.2, 0.4], [0.045, 0.055]),
      { cada: [5, 12], fn: at => risa47(at, { lejos: R47(0.3, 0.7) }) },
      { cada: [8, 20], fn: at => frase47(at, { grito: true, silabas: Math.random() < 0.5 ? 2 : 1, nivel: 0.045, lejos: R47(0.3, 0.7) }) },
      { cada: [4, 9], fn: at => suena47(ELIGE(BUF47.jarras), at, { g: R47(0.07, 0.13), pan: R47(-0.8, 0.8), rev: 0.6 }) },
      { cada: [3, 7], fn: at => suena47(ELIGE(BUF47.jarraMesa), at, { g: R47(0.06, 0.12), pan: R47(-0.8, 0.8), rev: 0.5 }) },
      { cada: [50, 90], ini: [30, 50], fn: at => { ovacion47(at, 7); for (let k = 0; k < 3; k++) suena47(ELIGE(BUF47.jarras), at + 0.6 + k * R47(0.1, 0.3), { g: 0.12, pan: R47(-0.8, 0.8), rev: 0.6 }); } },
    ],
    // polka a 2/4: tuba en las partes, acordeón a contratiempo, caja y bombo, y la melodía en la trompeta (la
    // segunda parte en el acordeón). En la segunda vuelta de la segunda parte la gente da palmas y golpes en la mesa,
    // y al acabar, ovación con jarras.
    musica: {
      cadena(dest) { const hp = nodo47(filt47('highpass', 70, 0.7)), lp = nodo47(filt47('lowpass', 7500, 0.6)), g = nodo47(gan47(0.9, dest)); hp.connect(lp); lp.connect(g); if (ESCN.rev) lp.connect(nodo47(gan47(0.3, ESCN.rev))); return hp; },
      toca(M, n, t0, suena) {
        const b = 0.5, s = n % 32, vuelta = Math.floor(n / 32);
        if (s === 0 || !M.frases) M.frases = { A: frasePolka47(vuelta * 2, POLKA_A47), B: frasePolka47(vuelta * 2 + 1, POLKA_B47) };
        if (!suena) return b * 2;
        const parte = s < 16 ? 'A' : 'B', i = s % 8, ch = POLKA47[(parte === 'A' ? POLKA_A47 : POLKA_B47)[i]], d = M.dest;
        tuba47(ch.b, t0 + hum47(), 0.42, 0.9, d); tuba47(ch.q, t0 + b + hum47(), 0.42, 0.75, d);
        for (const k of [0.5, 1.5]) acordeon47(ch.ac, t0 + k * b + hum47(), 0.16, 0.9, d);
        for (const k of [0, 1]) suena47(BUF47.bomboPolka, t0 + k * b, { g: 0.055, dest: d });
        for (const k of [0.5, 1.5]) suena47(BUF47.cajaPolka, t0 + k * b + hum47(), { g: 0.1, dest: d, pan: 0.2 });
        if (i === 0 && (s === 0 || s === 16)) suena47(BUF47.plato, t0, { g: 0.12, dest: d, pan: -0.3 });
        for (const [pos, m, du] of M.frases[parte][i]) (parte === 'A' ? trompeta47 : (mm, at, dd, v, de) => acordeon47([mm], at, dd, v * 1.6, de))(m, t0 + pos * b + hum47(), du * b * 0.92, 0.85, d);
        if (s >= 24) { for (const k of [0.5, 1.5]) suena47(BUF47.palmas, t0 + k * b + R47(-0.01, 0.01), { g: 0.07, pan: R47(-0.6, 0.6), rev: 0.6 }); if (i % 2 === 1) suena47(BUF47.mesa, t0 + b, { g: 0.08, pan: R47(-0.5, 0.5), rev: 0.5 }); }
        if (s === 31) { ovacion47(t0 + 2 * b, 8); for (let k = 0; k < 4; k++) suena47(ELIGE(BUF47.jarras), t0 + 2 * b + 0.4 + k * R47(0.1, 0.25), { g: 0.12, pan: R47(-0.8, 0.8), rev: 0.6 }); }
        return b * 2;
      },
    },
  };
  function frasePolka47(semilla, acordes) {
    const R = _semilla(semilla * 389 + 11), out = []; let m = 72;
    const RIT = [[[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5]], [[0, 1], [1, 1]], [[0, 0.5], [0.5, 0.5], [1, 1]], [[0, 1], [1, 0.5], [1.5, 0.5]], [[0, 0.75], [0.75, 0.25], [1, 1]]];
    for (let i = 0; i < 8; i++) {
      const ch = POLKA47[acordes[i]], rit = i === 7 ? [[0, 1]] : i === 3 ? [[0, 1], [1, 1]] : RIT[Math.floor(R() * RIT.length)], notas = [];
      for (const [pos, du] of rit) {
        const esc = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81], fuerte = pos === 0 || pos === 1, cand = (fuerte ? ch.t : esc).filter(x => x >= 65 && x <= 82).sort((a, c) => Math.abs(a - m) - Math.abs(c - m));
        m = i === 7 ? 77 : cand[Math.min(cand.length - 1, Math.floor(R() * 2.3))]; notas.push([pos, m, du]);
      }
      out.push(notas);
    }
    return out;
  }

  // ── EN LA PLAYA ──
  ESC47.playa = {
    nivel: { mus: 0, amb: 2 },
    capas() {
      prepara47(sonidosCampo47); buffersRuido47();
      const r = capa47(rosaBuf, [['lowpass', 420, 0.5]], 0.09), lej = capa47(rosaBuf, [['bandpass', 1100, 0.35]], 0.018);
      ESCN.deriva.push({ cada: [3, 7], fn: at => { r.g.gain.setTargetAtTime(R47(0.06, 0.12), at, 2); lej.g.gain.setTargetAtTime(R47(0.012, 0.025), at, 2); } });
      viento47(0.8);
      const a = capa47(ya47('arena', sonidosCampo47), [['highpass', 4000, 0.7]], 0.01);
      ESCN.deriva.push({ cada: [0.8, 2], fn: at => a.g.gain.setTargetAtTime(0.004 + 0.05 * ESCN.racha * ESCN.racha, at, 0.5) });
    },
    eventos: [
      { cada: [6.5, 11], ini: [0.5, 2], fn: at => ola47(at) },
      { cada: [20, 45], ini: [8, 20], p: 0.75, fn: at => suena47(BUF47.gaviota, at, { g: R47(0.03, 0.06), pan: R47(-0.9, 0.9), rate: R47(0.92, 1.1) }) },
    ],
  };

  // ── PLAZA MAYOR DE SALAMANCA ──
  const TUNA47 = {
    D: { b: 38, n: [50, 54, 57, 62, 66], t: [74, 78, 81, 86] }, A7: { b: 45, n: [49, 55, 57, 61, 64], t: [73, 76, 79, 81, 85] }, G: { b: 43, n: [47, 50, 55, 59, 62], t: [71, 74, 79, 83] }, E7: { b: 40, n: [52, 56, 59, 62, 64], t: [74, 76, 80, 83] },
    Am: { b: 45, n: [52, 57, 60, 64], t: [72, 76, 81, 84] }, Dm: { b: 50, n: [53, 57, 62, 65], t: [74, 77, 81, 86] }, F: { b: 41, n: [53, 57, 60, 65], t: [72, 77, 81, 84] },
  };
  const PIEZAS47 = [
    { metro: 3, bpm: 144, A: ['D', 'D', 'A7', 'A7', 'A7', 'A7', 'D', 'D'], B: ['G', 'G', 'D', 'D', 'A7', 'A7', 'D', 'D'], esc: [74, 76, 78, 79, 81, 83, 85, 86, 88] },
    { metro: 2, bpm: 112, A: ['Am', 'Am', 'E7', 'E7', 'E7', 'E7', 'Am', 'Am'], B: ['Dm', 'Dm', 'Am', 'Am', 'E7', 'E7', 'Am', 'Am'], esc: [72, 74, 76, 77, 80, 81, 83, 84, 86] },
  ];
  ESC47.plaza = {
    nivel: { mus: -8, amb: 10 },
    sala: { seg: 1.6, decay: 2.2, brillo: 0.45, nivel: 0.16, ecos: [[0.085, 0.5], [0.12, 0.35], [0.17, 0.28], [0.23, 0.2]] },
    capas() {
      prepara47(percusion47, sonidosGente47); buffersRuido47();
      const m = capa47(rosaBuf, [['bandpass', 700, 0.5]], 0.05, { rev: 0.5 }); viento47(0.35);
      ESCN.deriva.push({ cada: [2, 5], fn: at => m.g.gain.setTargetAtTime(R47(0.035, 0.065), at, 1.5) });
    },
    eventos: [
      charla47([0.35, 0.9], [0.5, 0.8]), charla47([3, 7], [0.2, 0.4], [0.045, 0.055]),
      { cada: [18, 40], fn: at => risa47(at, { f0: R47(300, 400), nino: true, lejos: R47(0.4, 0.7), nivel: 0.035 }) },
      { cada: [5, 12], fn: at => suena47(BUF47.pasos, at, { g: R47(0.05, 0.09), rev: 0.4 }) },
      { cada: [25, 55], ini: [10, 25], fn: at => { suena47(BUF47.palomas, at, { g: 0.06, pan: R47(-0.8, 0.8), rev: 0.5 }); if (Math.random() < 0.5) suena47(BUF47.arrullo, at + R47(1, 3), { g: 0.04, pan: R47(-0.8, 0.8), f: 1200 }); } },
      { cada: [90, 160], ini: [40, 80], p: 0.8, fn: at => { for (let k = 0; k < Math.floor(R47(3, 7)); k++) suena47(BUF47.campana, at + k * 1.3, { g: 0.045, pan: -0.6, rev: 0.8 }); } },
    ],
    // una tuna tocando en la plaza: piezas de 32 compases (vals en Re mayor o pasacalle en La menor), con bandurrias
    // en trémolo a dos voces, guitarras (bajo y rasgueo) y pandereta; al acabar, aplausos y «¡bravo!», y una pausa
    musica: {
      entra: 3,
      cadena(dest) { const lp = nodo47(filt47('lowpass', 6000, 0.6)), g = nodo47(gan47(0.85, dest)); lp.connect(g); if (ESCN.rev) lp.connect(nodo47(gan47(0.55, ESCN.rev))); return lp; },
      toca(M, n, t0, suena) {
        if (!M.pieza) { M.pieza = PIEZAS47[M.np % PIEZAS47.length]; M.np = (M.np || 0) + 1; M.c = 0; const P = M.pieza; M.frases = { A: fraseTuna47(M.np * 2, P.A, P), B: fraseTuna47(M.np * 2 + 1, P.B, P) }; }
        const P = M.pieza, b = 60 / P.bpm, d = M.dest;
        if (M.c >= 32) {   // aplausos y pausa entre piezas
          if (suena) { suena47(BUF47.aplauso, t0, { g: 0.16, rev: 0.4 }); ovacion47(t0 + 0.3, 4, { vocal: 'a', nivel: 0.035 }); }
          M.pieza = null; return R47(9, 15);
        }
        const s = M.c++; if (!suena) return b * P.metro;
        const parte = s < 16 ? 'A' : 'B', i = s % 8, ch = TUNA47[P[parte][i]];
        cuerda47(ch.b, t0 + hum47(), 0.75, 'nylon', d, { g: 0.32 });
        for (let k = 1; k < P.metro; k++) for (const det of [-6, 5]) ch.n.forEach((m, j) => cuerda47(m, t0 + k * b + j * 0.011 + (det > 0 ? 0.008 : 0) + hum47(), 0.42 - j * 0.03, 'nylon', d, { g: 0.2, det, dur: b * 0.9, rel: 0.05 }));
        if (P.metro === 2) for (const det of [-6, 5]) ch.n.forEach((m, j) => cuerda47(m, t0 + 1.5 * b + j * 0.01 + hum47(), 0.3, 'nylon', d, { g: 0.16, det, dur: b * 0.45, rel: 0.04 }));
        suena47(BUF47.pandereta, t0 + hum47(), { g: 0.11, dest: d, pan: 0.35 });
        for (let k = 1; k < P.metro; k++) suena47(BUF47.panderetaS, t0 + k * b + hum47(), { g: 0.07, dest: d, pan: 0.35 });
        const lite = lite47();
        for (const [pos, m, du] of M.frases[parte][i]) {
          const T = du * b * 0.94, paso = lite ? 0.08 : 0.064, a0 = t0 + pos * b;
          for (let tt = 0; tt < T; tt += paso) {
            cuerda47(m, a0 + tt + hum47() * 0.4, 0.55 + R47(-0.08, 0.08), 'band', d, { g: 0.2, lp: false });
            if (!lite) { const m2 = terceraAbajo47(m, P.esc); cuerda47(m2, a0 + tt + 0.012 + hum47() * 0.4, 0.4 + R47(-0.06, 0.06), 'band', d, { g: 0.17, lp: false }); }
          }
        }
        return b * P.metro;
      },
    },
  };
  function terceraAbajo47(m, esc) { const i = esc.indexOf(m); if (i >= 2) return esc[i - 2]; const r = esc.filter(x => x <= m - 3); return r.length ? r[r.length - 1] : m - 4; }
  function fraseTuna47(semilla, acordes, P) {
    const R = _semilla(semilla * 733 + 5), out = []; let m = P.esc[3];
    const RIT = P.metro === 3 ? [[[0, 1], [1, 1], [2, 1]], [[0, 2], [2, 1]], [[0, 3]], [[0, 1], [1, 2]], [[0, 1.5], [1.5, 0.5], [2, 1]]] : [[[0, 0.5], [0.5, 0.5], [1, 1]], [[0, 1], [1, 1]], [[0, 2]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5]]];
    for (let i = 0; i < 8; i++) {
      const ch = TUNA47[acordes[i]], rit = i === 7 ? [[0, P.metro]] : RIT[Math.floor(R() * RIT.length)], notas = [];
      for (const [pos, du] of rit) { const cand = (pos === 0 ? ch.t : P.esc).filter(x => x >= 72 && x <= 88).sort((a, c) => Math.abs(a - m) - Math.abs(c - m)); m = i === 7 ? ch.t[0] : cand[Math.min(cand.length - 1, Math.floor(R() * 2.3))]; notas.push([pos, m, du]); }
      out.push(notas);
    }
    return out;
  }
  const lite47 = () => lite() || ESCN.lite;

  // ── BAR LUCKY: rock desde dentro del bar ──
  const QUINTAS47 = { E: 40, G: 43, A: 45, B: 47, C: 48, D: 50 };
  ESC47.lucky = {
    nivel: { mus: -8.5, amb: 10 },
    sala: { seg: 1.0, decay: 3, brillo: 0.4, nivel: 0.22, ecos: [[0.04, 0.3], [0.07, 0.2]] },
    capas() {
      prepara47(percusion47, sonidosBar47, sonidosJarras47, sonidosGente47); buffersRuido47();
      const m = capa47(rosaBuf, [['bandpass', 650, 0.5]], 0.045, { rev: 0.4 });
      ESCN.deriva.push({ cada: [2, 5], fn: at => m.g.gain.setTargetAtTime(R47(0.03, 0.06), at, 1.5) });
    },
    eventos: [
      charla47([0.6, 1.4], [0.3, 0.6]), { cada: [10, 24], fn: at => risa47(at, { lejos: R47(0.25, 0.55) }) },
      { cada: [10, 22], fn: at => suena47(ELIGE(BUF47.brindis), at, { g: R47(0.05, 0.1), pan: R47(-0.7, 0.7), rev: 0.4 }) },
      { cada: [12, 25], fn: at => suena47(ELIGE(BUF47.jarras), at, { g: R47(0.06, 0.1), pan: R47(-0.7, 0.7), rev: 0.4 }) },
      { cada: [6, 14], fn: at => suena47(BUF47.pasos, at, { g: R47(0.04, 0.08), rev: 0.3 }) },
    ],
    // rock a 126 ppm en Mi menor: riff con la mano apagada, estrofa, estribillo con acordes abiertos y punteo (una
    // vuelta sí y otra no) y redoble para volver al riff. Dos guitarras abiertas a izquierda y derecha.
    musica: {
      cadena(dest) {
        const mezcla = nodo47(filt47('lowpass', 7000, 0.6)), pk = nodo47(filt47('peaking', 3000, 1, mezcla)); pk.gain.value = -2;
        mezcla.connect(nodo47(gan47(0.9, dest))); if (ESCN.rev) mezcla.connect(nodo47(gan47(0.22, ESCN.rev)));
        const amp = (p, drive, salida) => {
          const ent = nodo47(gan47(drive)), hp = nodo47(filt47('highpass', 120, 0.7)), ws = nodo47(ctx.createWaveShaper());
          const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(4 * x) / Math.tanh(4); } ws.curve = c; ws.oversample = '4x';
          const m1 = nodo47(filt47('peaking', 650, 1)), m2 = nodo47(filt47('peaking', 2500, 1)), cab = nodo47(filt47('lowpass', 4800, 0.7)), hp2 = nodo47(filt47('highpass', 80, 0.7)); m1.gain.value = -3; m2.gain.value = 3;
          ent.connect(hp); hp.connect(ws); ws.connect(m1); m1.connect(m2); m2.connect(cab); cab.connect(hp2);
          const g = nodo47(gan47(salida)); hp2.connect(g); g.connect(p ? nodo47(pan47(p, pk)) : pk); return ent;
        };
        const M = this._M;
        M.gI = amp(lite47() ? 0 : -0.6, 2.2, 0.16); M.gD = lite47() ? null : amp(0.6, 2.2, 0.16);
        const solo = amp(0, 1.4, 0.12), dl = nodo47(ctx.createDelay(1)), fb = nodo47(gan47(0.28)); dl.delayTime.value = 60 / 126 * 0.75;
        M.solo = nodo47(gan47(1)); M.solo.connect(solo); M.solo.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(nodo47(gan47(0.5, solo)));
        return pk;
      },
      toca(M, n, t0, suena) {
        const b = 60 / 126, c8 = b / 2; if (!suena) return b * 4;
        const s = n % 32, vuelta = Math.floor(n / 32), d = M.dest;
        const sec = s < 8 ? 'riff' : s < 16 ? 'estrofa' : s < 24 ? 'coro' : s < 30 ? 'riff' : 'redoble';
        const pc = (r, at, du, pm, v = 0.6) => {   // acorde de quinta, en las dos guitarras
          for (const [dest, dt] of [[M.gI, 0], [M.gD, 0.012]]) { if (!dest) continue; for (const m of [r, r + 7, r + 12]) cuerda47(m, at + dt + hum47() * 0.4, v, 'elec', dest, { g: 0.5, lp: pm ? 900 : 5000, dur: du, rel: pm ? 0.02 : 0.06 }); }
        };
        const bajo = (r, at, du) => cuerda47(r - 12, at, 0.8, 'bajo', d, { g: 0.15, lp: 1400, dur: du, rel: 0.04 });
        // batería
        const hats = sec === 'coro' ? BUF47.charlesAb : BUF47.charles;
        for (let k = 0; k < 8; k++) suena47(hats, t0 + k * c8 + hum47() * 0.3, { g: (k % 2 ? 0.06 : 0.09) * (sec === 'coro' ? 0.8 : 1), dest: d, pan: 0.3, fin: sec === 'coro' ? c8 * 0.9 : 0 });
        const kicks = sec === 'coro' ? [0, 3, 4] : [0, 4, 5];
        if (sec !== 'redoble') { for (const k of kicks) suena47(BUF47.bombo, t0 + k * c8, { g: 0.16, dest: d }); for (const k of [2, 6]) suena47(BUF47.caja, t0 + k * c8 + hum47() * 0.3, { g: 0.32, dest: d, pan: -0.05 }); }
        else { suena47(BUF47.bombo, t0, { g: 0.22, dest: d }); const n16 = s === 31 ? 16 : 8; for (let k = 0; k < n16; k++) suena47(BUF47.caja, t0 + (s === 31 ? k * c8 / 2 : k * c8) , { g: 0.12 + 0.2 * k / n16, dest: d }); }
        if ((s === 0 || s === 16 || s === 8) || (sec === 'coro' && s % 2 === 0)) suena47(BUF47.plato, t0, { g: 0.2, dest: d, pan: -0.35 });
        // guitarras y bajo
        if (sec === 'riff') {
          const par = s % 2 === 0;
          if (par) { for (let k = 0; k < 6; k++) { pc(QUINTAS47.E, t0 + k * c8, c8 * 0.8, true); bajo(QUINTAS47.E, t0 + k * c8, c8 * 0.8); } pc(QUINTAS47.G, t0 + 6 * c8, c8 * 0.95, false, 0.7); bajo(QUINTAS47.G, t0 + 6 * c8, c8); pc(QUINTAS47.A, t0 + 7 * c8, c8 * 1.1, false, 0.7); bajo(QUINTAS47.A, t0 + 7 * c8, c8); }
          else { for (let k = 0; k < 4; k++) { pc(QUINTAS47.E, t0 + k * c8, c8 * 0.8, true); bajo(QUINTAS47.E, t0 + k * c8, c8 * 0.8); } pc(QUINTAS47.D, t0 + 4 * c8, 2 * c8 * 0.95, false, 0.7); bajo(QUINTAS47.D, t0 + 4 * c8, 2 * c8); pc(QUINTAS47.C, t0 + 6 * c8, 2 * c8 * 0.95, false, 0.7); bajo(QUINTAS47.C, t0 + 6 * c8, 2 * c8); }
        } else if (sec === 'estrofa') {
          const r = QUINTAS47[['E', 'E', 'C', 'D', 'E', 'E', 'C', 'B'][s - 8]];
          pc(r, t0, 2 * c8 * 0.95, false, 0.65); for (let k = 2; k < 8; k++) pc(r, t0 + k * c8, c8 * 0.8, true, 0.5);
          for (let k = 0; k < 8; k++) bajo(r, t0 + k * c8, c8 * 0.85);
        } else if (sec === 'coro') {
          const r = QUINTAS47[['C', 'G', 'D', 'E', 'C', 'G', 'D', 'B'][s - 16]];
          pc(r, t0, 5 * c8, false, 0.75); pc(r, t0 + 5 * c8, 3 * c8, false, 0.6);
          for (let k = 0; k < 8; k++) bajo(r, t0 + k * c8, c8 * 0.85);
          if (vuelta % 2 === 1) { if (s === 16 || !M.lick) M.lick = lickRock47(vuelta); for (const [pos, m, du] of M.lick[(s - 16) % 4] || []) cuerda47(m, t0 + pos * c8 + hum47() * 0.4, 0.75, 'elec', M.solo, { g: 0.5, lp: 4000, dur: du * c8, rel: 0.08 }); }
        } else {
          pc(QUINTAS47.E, t0, c8 * 0.9, false, 0.7); bajo(QUINTAS47.E, t0, c8);
          if (s === 31) { pc(QUINTAS47.D, t0 + 6 * c8, c8 * 0.9, false, 0.7); pc(QUINTAS47.D, t0 + 7 * c8, c8 * 0.9, false, 0.7); }
        }
        return b * 4;
      },
    },
  };
  function lickRock47(semilla) {
    const R = _semilla(semilla * 271 + 3), PENT = [64, 67, 69, 71, 74, 76, 79, 81], out = []; let i = 4;
    for (let c = 0; c < 4; c++) {
      const notas = []; let pos = c === 0 ? 0 : 0;
      while (pos < 8) { const du = c === 3 && pos >= 4 ? 8 - pos : ELIGE([1, 1, 2, 1, 3]); i = Math.max(0, Math.min(PENT.length - 1, i + Math.floor(R() * 5) - 2)); if (R() < 0.15 && pos) { pos += 1; continue; } notas.push([pos, PENT[i], Math.min(du, 8 - pos)]); pos += du; }
      out.push(notas);
    }
    return out;
  }

  // ══ el cambio entre menús y partida ══
  function ambiente47(cfg) { ESCN.son = Object.assign({}, ESCN.son || {}, cfg || {}); if (!ESCN.id) ponerAmbiente(cfg || {}); }
  function escena47(id) { ESCN.quiere = ESC47[id] ? id : null; if (ctx) aplicaEscena47(); }
  function aplicaEscena47() {
    if (!ctx) return;
    const id = (typeof RT23 !== 'undefined' && RT23.auto && RT23.auto()) ? null : ESCN.quiere;
    if (id === ESCN.id) return;
    const t = ctx.currentTime;
    if (ESCN.id) cierraEscena47(t);
    ESCN.id = id;
    if (id) {
      MUS.on = false; if (guitG) { guitG.gain.cancelScheduledValues(t); guitG.gain.setValueAtTime(guitG.gain.value, t); guitG.gain.setTargetAtTime(0, t, 0.5); }
      ponerAmbiente({ grillos: 0, murmullo: 0, olas: 0, viento: 0, fuego: 0 });
      abreEscena47(id, t);
    } else {
      if (guitG) { guitG.gain.cancelScheduledValues(t); guitG.gain.setValueAtTime(0, t); guitG.gain.linearRampToValueAtTime(1, t + 4); }
      if (!MUS.on) { MUS.on = true; MUS.next = t + 0.8; }
      ponerAmbiente(Object.assign({ grillos: 1, murmullo: 1, olas: 0, viento: 0, fuego: 0 }, ESCN.son || {}));
    }
  }
  function abreEscena47(id, t) {
    const D = ESC47[id]; buffersRuido47();
    ESCN.lite = lite();
    const tr = D.nivel || {}, km = Math.pow(10, (tr.mus || 0) / 20), ka = Math.pow(10, (tr.amb || 0) / 20);
    ESCN.gMus = nodo47(gan47(0)); ESCN.gMus.connect(nodo47(filt47('highpass', 45, 0.7, duckMus)));
    ESCN.gAmb = nodo47(gan47(0)); ESCN.gAmb.connect(nodo47(filt47('highpass', 55, 0.7, duckAmb)));
    ESCN.gMus.gain.setTargetAtTime(km, t + 0.4, 1.2); ESCN.gAmb.gain.setTargetAtTime(ka, t + 0.1, 0.9);
    ESCN.rev = null;
    if (!ESCN.lite && D.sala) { ESCN.rev = nodo47(ctx.createConvolver()); ESCN.rev.buffer = irSala47(D.sala); ESCN.rev.connect(ESCN.gAmb); }
    ESCN.deriva = []; ESCN.racha = 0.5;
    try { D.capas && D.capas(); } catch (e) { console.warn('escena47', id, e); }
    ESCN.deriva.forEach(x => { x.sig = t + R47(0, 0.5); });
    ESCN.ev = (D.eventos || []).map(e => Object.assign({}, e, { sig: t + (e.ini ? R47(e.ini[0], e.ini[1]) : R47(0.3, e.cada[1])) }));
    ESCN.mus = null;
    if (D.musica) {
      const M = { def: D.musica, n: 0, np: 0, next: t + (D.musica.entra || 1.5) };
      D.musica._M = M;
      try { M.dest = D.musica.cadena(ESCN.gMus); } catch (e) { console.warn('escena47 música', e); M.dest = ESCN.gMus; }
      ESCN.mus = M;
    }
    clearInterval(ESCN.timer); ESCN.timer = setInterval(tick47, 150);
  }
  function cierraEscena47(t) {
    const viejos = ESCN.nodos, gs = [ESCN.gMus, ESCN.gAmb];
    clearInterval(ESCN.timer); ESCN.timer = 0;
    gs.forEach(g => { if (!g) return; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.5); });
    setTimeout(() => viejos.forEach(x => { try { x.stop && x.stop(); } catch (e) { } try { x.disconnect(); } catch (e) { } }), 2000);
    ESCN.nodos = []; ESCN.gMus = ESCN.gAmb = ESCN.rev = null; ESCN.mus = null; ESCN.ev = []; ESCN.deriva = [];
    COLA47.length = 0; for (const k in BUF47) delete BUF47[k]; KS47.clear();   // se suelta la memoria; si se vuelve, se rehacen
  }
  function tick47() {
    if (!ctx || ctx.state !== 'running' || !ESCN.id || !ESCN.gAmb) return;
    const now = ctx.currentTime, ahead = now + 0.6;
    const amb = SETTINGS.vol.ambiente > 0.001 && !SETTINGS.muted, mus = SETTINGS.vol.musica > 0.001 && !SETTINGS.muted;
    for (const x of ESCN.deriva) { if (x.sig < now - 1) x.sig = now; while (x.sig < ahead) { try { x.fn(Math.max(x.sig, now)); } catch (e) { } x.sig += R47(x.cada[0], x.cada[1]); } }
    for (const e of ESCN.ev) {
      if (e.sig < now - 1) e.sig = now + R47(0.2, 1.5);   // vuelta de segundo plano: no se recupera el atraso de golpe
      while (e.sig < ahead) { if (amb && (!e.p || Math.random() < e.p)) { try { e.fn(Math.max(e.sig, now + 0.02)); } catch (x) { console.warn('escena47', x); } } e.sig += R47(e.cada[0], e.cada[1]) * (ESCN.lite ? 1.5 : 1); }
    }
    const M = ESCN.mus;
    if (M) {
      if (M.next < now - 0.3) M.next = now + 0.1;
      while (M.next < ahead) { let du = 1; try { du = M.def.toca(M, M.n, Math.max(M.next, now + 0.02), mus); } catch (x) { console.warn('escena47 música', x); } M.next += Math.max(0.2, du || 1); M.n++; }
    }
  }
  // solo para las pruebas: graba lo que sale por los altavoces
  function grabar47(seg) {
    if (!ctx || !ctx.createMediaStreamDestination || typeof MediaRecorder === 'undefined') return Promise.resolve(null);
    const dst = ctx.createMediaStreamDestination(); limiter.connect(dst);
    const rec = new MediaRecorder(dst.stream), trozos = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
    return new Promise(res => {
      rec.onstop = () => { try { limiter.disconnect(dst); } catch (e) { } const bl = new Blob(trozos, { type: rec.mimeType || 'audio/webm' }); const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); };
      rec.start(); setTimeout(() => rec.stop(), seg * 1000);
    });
  }
