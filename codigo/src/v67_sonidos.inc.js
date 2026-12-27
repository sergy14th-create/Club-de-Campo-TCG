  // ══════════════ v67 · Una muestra grabada por el bus de efectos (el silbido de Elvira) ══════════════
  // El sonido viene grabado (un MP3 dentro del GLB). Se decodifica una vez y cada arranque es una fuente nueva que puede
  // empezar a mitad (desde): así se engancha al segundo del clip en que esté. Va por el bus de efectos: obedece al volumen
  // de «Efectos», al general y al silencio, y no suena hasta que el primer toque despierta el audio.
  function decodifica67(ab) {
    if (!ctx) return null;
    return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); } catch (e) { rej(e); } });
  }
  function muestra67(buf, desde = 0, g = 1) {
    if (!ok() || !buf || ctx.state !== 'running') return null;
    const s = ctx.createBufferSource(), gn = ctx.createGain(); s.buffer = buf; gn.gain.value = g; s.connect(gn); gn.connect(bus.efectos);
    const o = { t0: ctx.currentTime, desde, fin: false,
      para() { if (o.fin) return; o.fin = true; try { s.stop(); } catch (e) { } try { gn.disconnect(); } catch (e) { } },
      pos() { return desde + (ctx.currentTime - o.t0); } };
    s.onended = () => { o.fin = true; try { gn.disconnect(); } catch (e) { } };
    s.start(0, Math.max(0, desde)); return o;
  }
