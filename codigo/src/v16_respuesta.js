// ══════════════ v16 · LA CARTA DEL RIVAL EN LA VENTANA DE RESPUESTA, Y SOBRES QUE SE ABREN SIN MANCHAS ══════════════

// ── «Zurdo te lanza un hechizo»: ahora se ve la carta que te han lanzado (y se puede ampliar para leerla) ──
let _RESP16 = null;
const _norm16 = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
function _cartaResp16({ actor, tipo, nombre, carta }) {
  if (carta) return carta;
  try {
    const P = G.players || [], n = _norm16(nombre);
    if (tipo === 'ataque') return (P[actor] && P[actor].puesto) || null;
    const vivas = [], mete = v => { if (!v) return; if (Array.isArray(v)) v.forEach(mete); else if (typeof v === 'object' && v.name) vivas.push(v); };
    if (P[actor]) { mete(P[actor].puesto); mete(P[actor].hand); mete(P[actor].objetos); }   // primero, lo del que la lanza
    P.forEach(p => { mete(p.puesto); mete(p.hand); mete(p.objetos); if (p.banca) mete(Object.values(p.banca)); });
    mete((G.cementerio || []).slice().reverse());
    const c = vivas.find(x => _norm16(x.name) === n); if (c) return c;
    const t = (typeof POOL !== 'undefined' ? POOL : []).find(x => _norm16(x.name) === n); if (t) return cartaDeTpl(t);
  } catch (e) { }
  return null;
}
reaccion = (o => async function (args) {
  const prev = _RESP16; _RESP16 = args ? _cartaResp16(args) : null;
  try { return await o.apply(this, arguments); } finally { _RESP16 = prev; }
})(reaccion);
window.reaccion = reaccion;

ui.opcion = (o => function (args) {
  const carta = _RESP16 && args && /^Turno de respuesta/.test(args.kick || '') ? _RESP16 : null;
  const pr = o.apply(this, arguments);
  if (carta) try {
    const m = document.querySelector('#overlay'), cv = m && faceCanvas(carta);   // (getElementById('overlay') está redefinido en la base)
    if (cv) {
      const d = document.createElement('div'); d.className = 'r16-carta'; d.title = 'Toca para verla en grande';
      d.innerHTML = '<div class="r16-cv"></div><small>Toca la carta para leerla</small>';
      d.querySelector('.r16-cv').appendChild(cv); d.onclick = () => _zoom16(carta);
      const txt = m.querySelector('.ui-txt'), grid = m.querySelector('.ui-grid');
      (txt || grid).parentNode.insertBefore(d, txt || grid);
    }
  } catch (e) { }
  return pr;
})(ui.opcion);

function _zoom16(carta) {
  const cv = faceCanvas(carta); if (!cv) return;
  const z = document.createElement('div'); z.id = 'r16-zoom';
  z.innerHTML = `<div class="r16-z">${esc(carta.name || '')}<small>Toca para cerrar</small></div>`;
  z.insertBefore(cv, z.firstChild); z.onclick = () => z.remove();
  document.body.appendChild(z);
}

// ── Sobres: corte dentado y labio plateado en lugar de la «boca» negra que tapaba las cartas al salir ──
(function () {
  const n = 36, y0 = 16, A = 0.8, dientes = [];
  for (let i = 0; i <= n; i++) { const j = ((i * 37) % 7) / 7 - 0.5, y = y0 + (i % 2 ? A * 0.55 : -A * 0.45) + j * 0.18; dientes.push([+(i / n * 100).toFixed(2), +y.toFixed(2)]); }
  const p = a => a.map(([x, y]) => `${x}% ${y}%`).join(',');
  const abajo = dientes.map(([x, y]) => [x, +(y + 1.05).toFixed(2)]).reverse();
  const arriba = dientes.map(([x, y]) => [x, +(y - 2.6).toFixed(2)]).reverse();
  const st = document.createElement('style'); st.id = 's16-dientes';
  st.textContent = `.s7-sobre.v8 .s7-cuerpo2{clip-path:polygon(${p(dientes)},100% 100%,0 100%);}
.s7-sobre.v8 .s7-tira{clip-path:polygon(0 0,100% 0,${p(dientes.slice().reverse())});}
.s7-sobre.v8 .s16-labio{clip-path:polygon(${p(dientes)},${p(abajo)});}
.s7-sobre.v8 .s16-sombra{clip-path:polygon(${p(arriba.slice().reverse())},${p(dientes.slice().reverse())});}`;
  document.head.appendChild(st);
})();
sobreHTML = (o => function () {
  return o.apply(this, arguments).replace('<div class="s7-boca"></div>', '<div class="s16-sombra"></div><div class="s16-labio"></div>');
})(sobreHTML);
window.sobreHTML = sobreHTML;
