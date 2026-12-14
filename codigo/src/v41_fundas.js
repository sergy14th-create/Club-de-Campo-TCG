// ══════════════ v41 · FUNDA AZULGRANA CON LUZ, LA DE PERSONAJE TODA ROJA, Y «TU IMAGEN EN EL CENTRO» ══════════════
// - Azulgrana: detrás del escudo salen rayos de luz blanca con un halo y destellos, para darle presencia.
//   La normal sigue a rayas azulgrana; la de Personaje es toda roja, para distinguirla de un vistazo.
// - Azulgrana y merengue: puedes poner TU imagen en el centro, en lugar del escudo del Club. La imagen se queda solo en
//   este dispositivo (localStorage): no se sube a la cuenta, ni a la nube, ni a la partida en línea. Los demás jugadores
//   siguen viendo el escudo del Club. Se elige y se quita desde Premios → Fundas.

const IMG41 = {
  KEY: 'cdc41_centro_',
  fundas: ['barca', 'madrid'],
  _im: {},   // k → Image ya cargada
  url(k) { try { return localStorage.getItem(this.KEY + k) || ''; } catch (e) { return ''; } },
  tiene(k) { return !!this.url(k); },
  img(k) {   // la imagen lista para pintar, o null (si aún carga, se repinta al terminar)
    const u = this.url(k); if (!u) return null;
    const c = this._im[k];
    if (c && c._u === u) return c.complete && c.naturalWidth ? c : null;
    const im = new Image(); im._u = u; im.onload = () => this.refresca(); im.src = u; this._im[k] = im;
    return im.complete && im.naturalWidth ? im : null;
  },
  refresca() {   // se tiran las texturas y vistas previas cacheadas de estas fundas, y se repinta
    const re = /^(barca|madrid)(:|$)/;
    [typeof _FUNDA_TX !== 'undefined' && _FUNDA_TX, typeof _FUNDA_TX2 !== 'undefined' && _FUNDA_TX2, typeof _FPREV !== 'undefined' && _FPREV]
      .forEach(c => { if (c) for (const key in c) if (re.test(key)) delete c[key]; });
    try { if (typeof _dorso39 !== 'undefined') { _dorso39.k = null; _dorso39.url = ''; } } catch (e) { }
    try { needRebuild = true; } catch (e) { }
    try { if (typeof M7 !== 'undefined' && M7.pila && M7.pila.slice(-1)[0] === 'premios') M7.pinta(); } catch (e) { }
  },
  elegir(k) {
    if (!this.fundas.includes(k)) return;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {   // a 480 px como mucho por lado, en PNG para respetar la transparencia
          const s = Math.min(1, 480 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * s)), h = Math.max(1, Math.round(im.naturalHeight * s));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
          let u = cv.toDataURL('image/png'); if (u.length > 1500000) u = cv.toDataURL('image/jpeg', 0.88);
          try { localStorage.setItem(this.KEY + k, u); } catch (e) { try { M7.aviso('No cabe la imagen en este dispositivo: prueba con una más pequeña'); } catch (e2) { } return; }
          this.refresca(); try { M7.aviso('🖼 Imagen puesta en el centro de la funda. Solo la ves tú, en este dispositivo'); } catch (e) { }
        };
        im.onerror = () => { try { M7.aviso('Esa imagen no se puede abrir'); } catch (e) { } };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
    document.body.appendChild(inp); inp.click();
  },
  quitar(k) {
    try { localStorage.removeItem(this.KEY + k); } catch (e) { }
    delete this._im[k]; this.refresca(); try { M7.aviso('Vuelve el escudo del Club'); } catch (e) { }
  },
  pinta(x, im, cx, cy, maxW, maxH, e) {   // la imagen centrada, con resplandor blanco y una sombra suave
    const r = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
    x.save(); x.shadowColor = 'rgba(255,255,255,.95)'; x.shadowBlur = 26 * e; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.restore();
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 10 * e; x.shadowOffsetY = 4 * e; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.restore();
  },
};
window.IMG41 = IMG41;

function _rayos41(x, W, H, cx, cy, e) {   // estallido de luz blanca detrás del escudo
  x.save(); x.globalCompositeOperation = 'lighter';
  const n = 28;
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.2832 + 0.06, w = (k % 2 ? 0.05 : 0.085), L = H * (k % 2 ? 0.55 : 0.75);
    const g = x.createRadialGradient(cx, cy, W * 0.05, cx, cy, L); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, L, a - w, a + w); x.closePath(); x.fill();
  }
  const halo = x.createRadialGradient(cx, cy, W * 0.05, cx, cy, W * 0.48); halo.addColorStop(0, 'rgba(255,255,255,.75)'); halo.addColorStop(0.5, 'rgba(255,255,255,.25)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = halo; x.beginPath(); x.arc(cx, cy, W * 0.48, 0, 6.2832); x.fill(); x.restore();
}

(function () {
  const F = typeof FUNDAS15 !== 'undefined' ? FUNDAS15 : null; if (!F) return;
  if (F.barca) {
    F.barca.desc = 'A rayas azulgrana y, la de Personaje, toda roja; el escudo propio del Club entre rayos de luz blanca. Puedes poner tu imagen en el centro. Para los culés';
    F.barca.dibuja15 = function (x, W, H, roja, e) {
      if (!roja) {   // la normal: a rayas azulgrana
        const V = this.var.azul, uw = W / 9; let px = -uw * 0.3, i = 0;
        while (px < W) { const w = uw * (i % 2 ? V.kb : V.ka); x.fillStyle = i % 2 ? V.b : V.a; x.fillRect(px, 0, w + 1, H); px += w; i++; }
        const sg = x.createLinearGradient(0, 0, W, 0); [0, 0.25, 0.5, 0.75, 1].forEach((t, j) => sg.addColorStop(t, j % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.14)')); x.fillStyle = sg; x.fillRect(0, 0, W, H);
      } else {       // la de Personaje: toda roja, más clara en el centro y con un rayado suave
        const g = x.createRadialGradient(W / 2, H * 0.44, W * 0.05, W / 2, H / 2, H * 0.72); g.addColorStop(0, '#e8243f'); g.addColorStop(0.55, '#b3102a'); g.addColorStop(1, '#5a0412');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      }
      const vg = x.createRadialGradient(W / 2, H * 0.45, W * 0.1, W / 2, H / 2, H * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,20,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H * 0.44;
      _rayos41(x, W, H, cx, cy, e);
      _marco15(x, W, H, '#f2c94c', 'rgba(242,201,76,.5)');
      const im = IMG41.img('barca');
      if (im) IMG41.pinta(x, im, cx, cy, W * 0.5, H * 0.4, e);
      else _escudoAzulgrana40(x, cx, cy - W * 0.02, W * 0.22, e);
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * 0.42, r = W * (0.33 + (k % 3) * 0.03); _brilla15(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.1, (5 + (k % 3) * 3) * e, 'rgba(255,255,255,.95)'); }
      x.fillStyle = '#f2c94c'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.3; _estrella(x, cx + Math.cos(a) * W * 0.4, cy - W * 0.03 + Math.sin(a) * W * 0.4, W * 0.022); x.fill(); }
    };
  }
  if (F.madrid) {
    F.madrid.desc = 'Blanca impoluta con oro y el escudo propio del Club: jefe blanco con lucero, faja de oro y balón; la de Personaje, morada. Puedes poner tu imagen en el centro. Para los madridistas';
    const dib40 = F.madrid.dibuja15;
    F.madrid.dibuja15 = function (x, W, H, roja, e) {
      const im = IMG41.img('madrid'); if (!im) return dib40.call(this, x, W, H, roja, e);
      const V = this.var[roja ? 'rojo' : 'azul']; _fondoRad15(x, W, H, V.fondo[0], V.fondo[1]);
      x.strokeStyle = V.linea; x.lineWidth = 6 * e; for (let i = -H; i < W + H; i += 18 * e) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.4, H); x.stroke(); }
      x.fillStyle = V.acento; x.beginPath(); x.moveTo(W * 0.3, 0); x.quadraticCurveTo(W / 2, H * 0.12, W * 0.7, 0); x.lineTo(W * 0.64, 0); x.quadraticCurveTo(W / 2, H * 0.085, W * 0.36, 0); x.closePath(); x.fill();
      x.fillStyle = V.oro; x.fillRect(0, H * 0.9, W, 6 * e); x.fillRect(0, H * 0.915, W, 2 * e);
      _marco15(x, W, H, V.oro, V.oro + '88');
      const cx = W / 2, cy = H * 0.46;
      _laurel15(x, cx, cy + W * 0.02, W * 0.3, V.oro, roja ? '#6a4a10' : '#8a6a1a');
      IMG41.pinta(x, im, cx, cy - W * 0.01, W * 0.46, H * 0.36, e);
      x.fillStyle = V.oro; [-1, 0, 1].forEach(i => { _estrella(x, cx + i * W * 0.09, cy - W * 0.36 + Math.abs(i) * 6 * e, W * 0.03); x.fill(); });
    };
  }
  ['barca', 'madrid'].forEach(k => {   // la descripción, también en la tienda y en los premios
    if (!F[k]) return;
    if (typeof FUNDAS !== 'undefined' && FUNDAS[k]) FUNDAS[k].desc = F[k].desc;
    if (typeof PREMIO !== 'undefined' && PREMIO['fu_' + k]) PREMIO['fu_' + k].desc = F[k].desc;
    if (typeof PREMIOS !== 'undefined') PREMIOS.filter(p => p.id === 'fu_' + k).forEach(p => { p.desc = F[k].desc; });
  });
})();

// ── En Premios → Fundas: «🖼 Tu imagen» / «✕ Quitar» en la azulgrana y la merengue, si son tuyas ──
M7.itemPremio = (o => function (x) {
  const h = o.apply(this, arguments);
  if (!x || x.tipo !== 'funda' || !IMG41.fundas.includes(x.ref) || !premioTiene(x.id)) return h;
  const k = x.ref, i = h.lastIndexOf('</button>'); if (i < 0) return h;
  const bot = IMG41.tiene(k)
    ? `<span class="m41-img"><i onclick="event.stopPropagation();IMG41.elegir('${k}')">🖼 Cambiar imagen</i><i onclick="event.stopPropagation();IMG41.quitar('${k}')">✕ Quitar</i></span>`
    : `<span class="m41-img"><i onclick="event.stopPropagation();IMG41.elegir('${k}')">🖼 Tu imagen en el centro</i></span>`;
  return h.slice(0, i) + bot + '<em class="m41-nota">Solo en este dispositivo</em>' + h.slice(i);
})(M7.itemPremio);
