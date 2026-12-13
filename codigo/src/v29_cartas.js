// ══════════════ v29 · CARTAS SIN FOTO: se dibujan como las impresas ══════════════
// Estas cartas tenían la foto de otra carta (ver imagenes_v29.json). Hasta tener su foto de verdad,
// se pintan con el mismo diseño que las impresas: marco del color de su tipo, título, línea de tipo,
// texto del Excel, valor y número. Datos del Excel «club_de_campo_246_cartas» (subtipo, familia y frase).
const SIN_FOTO29 = {
  manueclin: { sub: 'Payaso Malvado', fam: 'Oscuridad' },
  motumbo: { sub: 'Galán', fam: 'Naturaleza' },
  von_hof: { sub: 'Káiser', fam: 'Híbrida' },
  funko_vir: { sub: 'Funko', fam: 'Fuego', nombre: 'Vir' },
  h_busqueda: { frase: '“LOS DOPPELGÄNGERS”.' },
  h_penultima: { frase: '“Venga, la penúltima y nos vamos”.' },
  h_llamas: { frase: '“Pu, Pu, Puuu”.' },
  h_aqui: { frase: '“Aunque llueva, aunque moje, la terraza no se encoge.”' },
  h_caseteo: { frase: '“A ver cuando repetimos.”' },
  h_catapulta: { frase: '“www.youtube.com/watch?v=38hYYIFEoqM”' },
  h_fiesta_pueblo: { frase: '“Nananana, alcohol pa Rollán.”' },
  h_fiestas_sala: { frase: '“Pincho de Feria + Caña: 8 euros.”' },
  h_irrespons: { frase: '“¡Marramen!”.' },
};
const caraImpresa29 = (function () {
  const W = 512, H = 716, SERIF = "Georgia, 'Noto Serif', 'Times New Roman', serif";
  const FAM = {   // marco, marco claro, caja de texto, insignia del valor, símbolo
    Fuego: ['#d9480f', '#ffa94d', '#f8f9fa', '#c2255c', '🔥'],
    Agua: ['#1864ab', '#74c0fc', '#f1f7fd', '#1c7ed6', '💧'],
    Naturaleza: ['#2b8a3e', '#8ce99a', '#f3faf4', '#2f9e44', '☘'],
    Oscuridad: ['#1a1b1e', '#5c5f66', '#f1f3f5', '#495057', '☠'],
    Luz: ['#adb5bd', '#f8f9fa', '#ffffff', '#868e96', '☼'],
    Híbrida: ['#1864ab', '#ff922b', '#f8f9fa', '#c2255c', '✦'],
    Hechizo: ['#a61e4d', '#f783ac', '#fde7ef', '', '📖'],
    Instantánea: ['#5f3dc4', '#b197fc', '#f3efff', '', '⌛'],
    Objeto: ['#8d6e3f', '#e9d3a6', '#f6ead0', '#8d6e3f', '⚗'],
  };
  const famDe = (c, d) => d.fam || ({ hechizo: 'Hechizo', instantanea: 'Instantánea', objeto: 'Objeto' })[c.tipo_carta] || ({ Planta: 'Naturaleza', Fuego: 'Fuego', Agua: 'Agua', Oscuridad: 'Oscuridad', Luz: 'Luz' })[c.tipo] || 'Luz';
  const tipoDe = (c, d) => c.tipo_carta === 'hechizo' ? 'Hechizo' : c.tipo_carta === 'instantanea' ? 'Instantánea' : c.tipo_carta === 'objeto' ? 'Objeto' : (c.legendaria ? 'Criatura Legendaria' : 'Criatura') + (d.sub ? ' – ' + d.sub : '');
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function lineas(x, trozos, ancho) {   // trozos: [{t, f}] → líneas de [{t, f}]
    const out = []; let cur = [], w = 0;
    for (const tr of trozos) {
      if (tr.salto) { out.push(cur); cur = []; w = 0; continue; }
      x.font = tr.f;
      for (const pal of tr.t.split(/\s+/).filter(Boolean)) {
        const pw = x.measureText(pal + ' ').width;
        if (w + pw > ancho && cur.length) { out.push(cur); cur = []; w = 0; }
        cur.push({ t: pal + ' ', f: tr.f }); w += pw;
      }
    }
    if (cur.length) out.push(cur);
    return out;
  }
  function pill(x, X, Y, w, h, borde) {
    rr(x, X, Y, w, h, h / 2); x.fillStyle = '#f4f1ea'; x.fill();
    x.lineWidth = 4; x.strokeStyle = borde; x.stroke();
    rr(x, X + 4, Y + 4, w - 8, h - 8, (h - 8) / 2); x.lineWidth = 1.5; x.strokeStyle = 'rgba(0,0,0,.25)'; x.stroke();
  }
  return function (card) {
    const d = SIN_FOTO29[card.id] || {}, fam = famDe(card, d), P = FAM[fam] || FAM.Luz;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#0b0b0b'; x.fillRect(0, 0, W, H);
    // marco
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, P[0]); g.addColorStop(0.5, P[1]); g.addColorStop(1, P[0]);
    rr(x, 16, 16, W - 32, H - 32, 26); x.fillStyle = g; x.fill();
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + 0.05 * ((i * 37) % 7) / 7})`; x.beginPath(); x.arc((i * 97) % W, (i * 151) % H, 6 + (i * 13) % 26, 0, Math.PI * 2); x.fill(); }
    // título
    pill(x, 30, 30, W - 60, 48, P[0]);
    const nombre = d.nombre || card.name;
    x.fillStyle = '#1b1b1b'; let fs = 27; x.font = `bold ${fs}px ${SERIF}`;
    while (x.measureText(nombre).width > W - 150 && fs > 16) { fs--; x.font = `bold ${fs}px ${SERIF}`; }
    x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(nombre, 48, 55);
    x.font = `22px ${SERIF}`; x.textAlign = 'center'; x.fillText(P[4], W - 58, 55);
    // ilustración (sin foto todavía): degradado y el emoji de la carta
    const ax = 42, ay = 84, aw = W - 84, ah = 360;
    x.save(); x.beginPath(); x.rect(ax, ay, aw, ah); x.clip();
    const ga = x.createRadialGradient(W / 2, ay + ah * 0.45, 20, W / 2, ay + ah / 2, ah * 0.75); ga.addColorStop(0, P[1]); ga.addColorStop(1, P[0]);
    x.fillStyle = ga; x.fillRect(ax, ay, aw, ah);
    x.globalAlpha = 0.12; x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(W / 2, ay + ah / 2); x.arc(W / 2, ay + ah / 2, ah, i * 0.7, i * 0.7 + 0.25); x.fill(); } x.globalAlpha = 1;
    x.font = `150px ${SERIF}`; x.textAlign = 'center'; x.fillStyle = '#000'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 18; x.fillText(card.emoji || P[4], W / 2, ay + ah / 2 + 6); x.shadowBlur = 0;
    x.restore();
    x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeRect(ax, ay, aw, ah);
    // línea de tipo
    pill(x, 30, 450, W - 60, 44, P[0]);
    x.fillStyle = '#1b1b1b'; x.font = `bold 23px ${SERIF}`; x.textAlign = 'left'; x.fillText(tipoDe(card, d), 48, 473);
    x.beginPath(); x.arc(W - 56, 472, 10, 0, Math.PI * 2); x.fillStyle = '#6c6c6c'; x.fill();
    // caja de texto
    const tx = 46, ty = 500, tw = W - 92, th = 140;
    rr(x, tx, ty, tw, th, 6); x.fillStyle = P[2]; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke();
    const hab = card.hab && card.hab.desc, efecto = card.desc, frase = card.frase || d.frase || '';
    let size = 19, L, lh;
    for (; size >= 12; size--) {
      const n = `${size}px ${SERIF}`, b = `bold ${size}px ${SERIF}`, it = `italic ${size}px ${SERIF}`, tr = [];
      if (hab) tr.push({ t: 'HAB:', f: b }, { t: hab, f: n });
      else if (efecto) tr.push({ t: (card.tipo_carta === 'objeto' ? 'EFECTO: ' : '') + efecto, f: n });
      if (frase) { if (tr.length) tr.push({ salto: true }); tr.push({ t: frase, f: it }); }
      L = lineas(x, tr, tw - 28); lh = size * 1.22;
      if (L.length * lh <= th - 20) break;
    }
    x.fillStyle = '#1b1b1b'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    const y0 = ty + 12 + size + ((hab || efecto) ? 0 : (th - 24 - L.length * lh) / 2);
    L.forEach((ln, i) => { let px = tx + 14; ln.forEach(p => { x.font = p.f; x.fillText(p.t, px, y0 + i * lh); px += x.measureText(p.t).width; }); });
    // valor
    const val = card.tipo_carta === 'objeto' ? ((card.mod > 0 ? '+' : '') + (card.mod || 0)) : (card.tipo_carta === 'hechizo' || card.tipo_carta === 'instantanea') ? null : String(card.fuerza ?? 0);
    if (val !== null && P[3]) {
      const bx = W / 2 - 40, by = 624;
      x.beginPath(); x.moveTo(bx + 12, by); x.lineTo(bx + 68, by); x.lineTo(bx + 80, by + 14); x.lineTo(bx + 80, by + 54); x.lineTo(bx + 68, by + 68); x.lineTo(bx + 12, by + 68); x.lineTo(bx, by + 54); x.lineTo(bx, by + 14); x.closePath();
      const gb = x.createLinearGradient(0, by, 0, by + 68); gb.addColorStop(0, '#fff'); gb.addColorStop(0.18, P[3]); gb.addColorStop(1, P[3]);
      x.fillStyle = gb; x.fill(); x.lineWidth = 4; x.strokeStyle = '#2b2b2b'; x.stroke();
      x.fillStyle = fam === 'Oscuridad' ? '#f1f3f5' : card.tipo_carta === 'objeto' ? '#2b2118' : '#111'; x.font = `bold 50px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(val, W / 2, by + 37);
    }
    // pie
    x.fillStyle = 'rgba(255,255,255,.92)'; x.font = `13px ${SERIF}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('✎ S & L', 40, 676); x.fillText('2023 Club de Campo ™', 40, 692);
    if (card.n !== undefined && card.n !== null) { x.textAlign = 'right'; x.fillText(String(card.n), W - 40, 692); }
    return cv;
  };
})();
_makeFaceRaw = (o => function (card) {
  try {
    if (card && SIN_FOTO29[card.id] && !(CARD_IMG_CACHE[card.id] && CARD_IMG_CACHE[card.id].naturalWidth > 0)) return caraImpresa29(card);
  } catch (e) { }
  return o.apply(this, arguments);
})(_makeFaceRaw);
window._makeFaceRaw = _makeFaceRaw;
