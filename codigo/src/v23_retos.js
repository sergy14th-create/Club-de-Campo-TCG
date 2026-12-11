// ══════════════ v23 · MINIJUEGOS PARA LOS RETOS DE LAS CARTAS ══════════════
// Lo que en la mesa se hacía en persona (miradas, pulsos, lenguas, porros, equilibrio, dibujos, insultos,
// canciones, cantar…) ahora se juega en la pantalla.
// · Dos jugadores a la vez en el mismo móvil: la pantalla se parte en dos (izquierda / derecha).
// · Contra la IA: tú juegas tu lado y el ordenador simula el suyo (más o menos rápido según la dificultad).
// · Lo que cada uno hace por separado (dibujar, insultos, equilibrio, número secreto) se juega por turnos:
//   «Pásale el móvil a…». Contra la IA no hace falta.
// · En las pruebas automáticas (RT23.auto) todo se resuelve al momento con gRnd, para que la partida sea repetible.

const OV23 = { el: null, abierto: false };
function _ov23(cls, html = '') {
  _cerrarOv23();
  const el = document.createElement('div'); el.id = 'rt23'; el.className = 'rt23 ' + cls; el.innerHTML = html;
  document.body.appendChild(el); OV23.el = el; OV23.abierto = true;
  try { closePoster(); } catch (e) { }
  return el;
}
function _cerrarOv23() { if (OV23.el) { try { OV23.el._fin && OV23.el._fin(); } catch (e) { } OV23.el.remove(); } OV23.el = null; OV23.abierto = false; }
canSaveNow = (o => function () { return !OV23.abierto && o.apply(this, arguments); })(canSaveNow);
window.canSaveNow = canSaveNow;
const _sleep23 = ms => new Promise(r => setTimeout(r, ms));
const _col23 = pid => PC[pid % 8];
const _nom23 = pid => esc(shortName(pid));
const _who23 = pid => `<b class="rt23-who" style="--pc:${_col23(pid)}">${_nom23(pid)}</b>`;
const _sfx23 = k => { try { sfx[k] && sfx[k](); } catch (e) { } };
const _gauss23 = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// ── Pantalla de paso: en el modo de un solo dispositivo, el móvil cambia de manos ──
function pasaMovil23(pid, que = '') {
  if ((typeof modoIA === 'function' && modoIA()) || RT23.auto()) return Promise.resolve();
  return new Promise(res => {
    const el = _ov23('rt23-pasa', `<div class="rt23-caja"><div class="rt23-emo">📱</div><h3>Pásale el móvil a ${_who23(pid)}</h3>${que ? `<p>${que}</p>` : ''}<button class="rt23-btn oro">Soy ${_nom23(pid)}, ¡vamos!</button></div>`);
    el.querySelector('button').onclick = () => { _cerrarOv23(); res(); };
  });
}
window.pasaMovil23 = pasaMovil23;

// ── Cartel de resultado dentro del minijuego ──
function _resultado23(el, html, persona, res, v) {
  const r = document.createElement('div'); r.className = 'rt23-res'; r.innerHTML = `<div class="rt23-res-in">${html}${persona ? '<button class="rt23-btn oro">Seguir</button>' : ''}</div>`;
  el.appendChild(r);
  let hecho = false; const fin = () => { if (hecho) return; hecho = true; _cerrarOv23(); res(v); };
  if (persona) r.querySelector('button').onclick = fin; else setTimeout(fin, 2300);
}

// ════════════ DUELOS A TOQUES (mirada, pulso, lengua, canutos) ════════════
const DUELOS23 = {
  mirada: { titulo: 'Guerra de miradas', emoji: '👁️', k: 0.04, ayuda: 'Pulsa sin parar en tu lado para empujar la bomba hacia tu rival. Al que le llegue, parpadea y pierde.' },
  pulso: { titulo: 'Pulso', emoji: '💪', k: 0.035, ayuda: 'Pulsa sin parar en tu lado para tumbar la mano de tu rival.' },
  lengua: { titulo: 'El tamaño importa', emoji: '👅', k: 1 / 75, ayuda: 'Pulsa sin parar en tu lado para sacar la lengua todo lo que puedas.' },
  canutos: { titulo: '¿Molas tanto como yo?', emoji: '🌿', ayuda: 'Toca los canutos de tu lado para aplastarlos. Gana el que más aplaste.' },
};
const _RITMO_IA23 = [4.6, 6.0, 7.2];   // toques por segundo de la IA según la dificultad
async function duelo23(tipo, a, b, { segundos = 10 } = {}) {
  const D = DUELOS23[tipo];
  if (RT23.auto()) { const f = RT23.forzado('duelo'); const g = f === 'a' ? a : f === 'b' ? b : f === 'empate' ? null : gRnd() < 0.5 ? a : b; return { ganador: g, pa: 0, pb: 0, auto: true }; }
  return new Promise(res => {
    const lados = [a, b], persona = lados.map(RT23.persona), sim = !persona[0] && !persona[1];
    const el = _ov23('rt23-duelo rt23-' + tipo, `
      <canvas class="rt23-cv"></canvas>
      <div class="rt23-lado l0" style="--pc:${_col23(a)}"><b>${_nom23(a)}</b><small>${persona[0] ? '¡Pulsa aquí!' : '🤖 IA'}</small><em>0</em></div>
      <div class="rt23-lado l1" style="--pc:${_col23(b)}"><b>${_nom23(b)}</b><small>${persona[1] ? '¡Pulsa aquí!' : '🤖 IA'}</small><em>0</em></div>
      <div class="rt23-hud"><div class="rt23-tit">${D.emoji} ${D.titulo}</div><div class="rt23-reloj">${segundos}</div></div>
      <div class="rt23-centro"><div class="rt23-cuenta"></div><p class="rt23-ayuda">${D.ayuda}</p></div>`);
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), reloj = el.querySelector('.rt23-reloj'), cuenta = el.querySelector('.rt23-cuenta'), ayuda = el.querySelector('.rt23-ayuda');
    const marc = [el.querySelector('.l0 em'), el.querySelector('.l1 em')];
    let W = 0, H = 0;
    const medir = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    medir(); addEventListener('resize', medir);
    const S = { t: sim ? 0 : -3.2, fin: false, taps: [0, 0], p: 0, L: [0, 0], pts: [0, 0], jo: [[], []], prox: 0.3, ia: [0, 0], perd: -1, tFin: 0, chis: [] };
    const ritmo = lados.map(() => _RITMO_IA23[RT23.nivel()] * (0.9 + 0.2 * Math.random()));
    const escala = sim ? 3 : 1;
    const ladoDe = x => x < W / 2 ? 0 : 1;
    const acabar = (perdedor) => {
      if (S.fin) return; S.fin = true; S.perd = perdedor; S.tFin = S.t;
      let g = null;
      if (perdedor === 0) g = 1; else if (perdedor === 1) g = 0;
      else if (tipo === 'lengua') g = S.L[0] > S.L[1] + 1e-6 ? 0 : S.L[1] > S.L[0] + 1e-6 ? 1 : null;
      else if (tipo === 'canutos') g = S.pts[0] > S.pts[1] ? 0 : S.pts[1] > S.pts[0] ? 1 : null;
      else g = S.p > 1e-6 ? 0 : S.p < -1e-6 ? 1 : null;
      if (tipo === 'mirada' && g !== null && S.perd < 0) S.perd = 1 - g;
      _sfx23(g === null ? 'tie' : 'victory');
      const txt = g === null ? '¡Empate!' : `¡Gana ${_who23(lados[g])}!`;
      const det = tipo === 'canutos' ? `${S.pts[0]} – ${S.pts[1]} canutos` : tipo === 'lengua' ? `${Math.round(S.L[0] * 30)} cm – ${Math.round(S.L[1] * 30)} cm` : tipo === 'mirada' && g !== null ? `${_nom23(lados[1 - g])} ha parpadeado` : tipo === 'pulso' && g !== null ? `${_nom23(lados[1 - g])} tiene la mano más abajo` : '';
      setTimeout(() => _resultado23(el, `<h3>${txt}</h3>${det ? `<p>${det}</p>` : ''}`, persona[0] || persona[1], res, { ganador: g === null ? null : lados[g], pa: S.taps[0], pb: S.taps[1], pts: S.pts.slice(), L: S.L.slice() }), tipo === 'mirada' ? 700 : 350);
    };
    const toque = (i, x, y) => {
      if (S.fin || S.t < 0) return;
      S.taps[i]++;
      if (tipo === 'mirada' || tipo === 'pulso') { S.p += (i === 0 ? 1 : -1) * D.k; if (S.p >= 1) { S.p = 1; acabar(1); } else if (S.p <= -1) { S.p = -1; acabar(0); } }
      else if (tipo === 'lengua') S.L[i] = Math.min(1, S.L[i] + D.k);
      else if (tipo === 'canutos') {
        let mejor = null, dm = 1e9;
        for (const j of S.jo[i]) { if (!j.vivo) continue; const d = Math.hypot(j.x - x, j.y - y); if (d < dm) { dm = d; mejor = j; } }
        if (mejor && dm < Math.max(38, Math.min(W, H) * 0.08)) { mejor.vivo = false; mejor.aplastado = S.t; S.pts[i]++; _sfx23('impact'); }
      }
      if (tipo !== 'canutos') S.chis.push({ i, t: S.t });
      marc[i].textContent = tipo === 'canutos' ? S.pts[i] : tipo === 'lengua' ? Math.round(S.L[i] * 30) + ' cm' : S.taps[i];
    };
    el.addEventListener('pointerdown', ev => { ev.preventDefault(); const i = ladoDe(ev.clientX); if (!persona[i]) return; toque(i, ev.clientX, ev.clientY); }, { passive: false });
    // canutos: aparecen en los dos lados en el mismo sitio (cada uno en su mitad)
    const nuevoCanuto = () => {
      const rx = 0.14 + Math.random() * 0.72, ry = 0.24 + Math.random() * 0.6, ang = (Math.random() - 0.5) * 1.6;
      for (const i of [0, 1]) {
        const j = { x: (i === 0 ? 0 : W / 2) + rx * W / 2, y: ry * H, ang, t0: S.t, vida: 1.6, vivo: true, aplastado: -1 };
        if (!persona[i] && Math.random() < [0.55, 0.7, 0.82][RT23.nivel()]) j.iaEn = S.t + [0.55, 0.45, 0.35][RT23.nivel()] + Math.random() * 0.35;
        S.jo[i].push(j);
      }
    };
    let ult = performance.now(), cuentaPrev = '';
    const paso = (ahora) => {
      if (!OV23.el || OV23.el !== el) return;
      const dt = Math.min(0.05, (ahora - ult) / 1000) * escala; ult = ahora;
      if (!S.fin) S.t += dt;
      if (S.t < 0) { const c = Math.ceil(-S.t); const s = c > 3 ? '' : String(c); if (s !== cuentaPrev) { cuentaPrev = s; cuenta.textContent = s; if (s) _sfx23('tick'); } }
      else if (cuentaPrev !== '¡YA!' && S.t < 0.6) { cuentaPrev = '¡YA!'; cuenta.textContent = '¡YA!'; _sfx23('whoosh'); ayuda.style.opacity = 0; }
      else if (S.t >= 0.6 && cuenta.textContent) cuenta.textContent = '';
      if (!S.fin && S.t >= 0) {
        reloj.textContent = Math.max(0, Math.ceil(segundos - S.t));
        for (const i of [0, 1]) {
          if (persona[i]) continue;
          if (tipo === 'canutos') { for (const j of S.jo[i]) if (j.vivo && j.iaEn !== undefined && S.t >= j.iaEn) toque(i, j.x, j.y); }
          else { S.ia[i] += dt * ritmo[i] * (0.8 + 0.4 * Math.random()); while (S.ia[i] >= 1 && !S.fin) { S.ia[i] -= 1; toque(i); } }
        }
        if (tipo === 'canutos') {
          if (S.t >= S.prox) { nuevoCanuto(); S.prox = S.t + Math.max(0.28, 0.55 - 0.025 * S.t); }
          for (const L of S.jo) for (const j of L) if (j.vivo && S.t - j.t0 > j.vida) j.vivo = false;
        }
        if (S.t >= segundos) acabar(-1);
      }
      _pinta23[tipo](ctx, W, H, S, lados);
      requestAnimationFrame(paso);
    };
    el._fin = () => removeEventListener('resize', medir);
    requestAnimationFrame(paso);
  });
}
window.duelo23 = duelo23;

// ── Dibujos de los duelos (canvas 2D) ──
const _PIEL23 = ['#f1c27d', '#e0ac69', '#c68642', '#f5d0a9'];
function _fondo23(ctx, W, H, lados) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24140b'); g.addColorStop(1, '#0d0705'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  lados.forEach((pid, i) => { ctx.fillStyle = _col23(pid); ctx.globalAlpha = 0.12; ctx.fillRect(i ? W / 2 : 0, 0, W / 2, H); ctx.globalAlpha = 1; });
  ctx.strokeStyle = 'rgba(240,212,138,.25)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
}
// cara de dibujo animado: mira hacia dir (1 derecha, -1 izquierda)
function _cara23(ctx, x, y, r, pid, o = {}) {
  const dir = o.dir || 1, piel = _PIEL23[pid % _PIEL23.length], abre = o.ojos === undefined ? 1 : o.ojos, rojo = o.rojo || 0, tiembla = o.tiembla || 0;
  x += (Math.random() - 0.5) * tiembla; y += (Math.random() - 0.5) * tiembla;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, r * 1.05, r * 0.8, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = piel; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = _col23(pid); ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();   // pelo / gorro del color del jugador
  for (const s of [-1, 1]) {
    const ex = s * r * 0.36 + dir * r * 0.08, ey = -r * 0.08, er = r * 0.22;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    if (rojo > 0.05) { ctx.strokeStyle = `rgba(200,20,20,${Math.min(0.9, rojo)})`; ctx.lineWidth = 1.2; for (let k = 0; k < 5; k++) { const a0 = k * 1.3; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a0) * er, ey + Math.sin(a0) * er * 1.1); ctx.lineTo(ex + Math.cos(a0) * er * 0.55, ey + Math.sin(a0) * er * 0.6); ctx.stroke(); } }
    ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(ex + dir * er * 0.35, ey, er * 0.45, 0, Math.PI * 2); ctx.fill();
    if (abre < 1) { ctx.fillStyle = piel; ctx.beginPath(); ctx.rect(ex - er * 1.1, ey - er * 1.3, er * 2.2, er * 2.4 * (1 - abre)); ctx.fill(); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - er, ey - er * 1.3 + er * 2.4 * (1 - abre)); ctx.lineTo(ex + er, ey - er * 1.3 + er * 2.4 * (1 - abre)); ctx.stroke(); }
    ctx.strokeStyle = '#3a2416'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - er * 0.9, ey - er * 1.55 - rojo * 3); ctx.lineTo(ex + er * 0.9, ey - er * 1.35 + s * rojo * 4); ctx.stroke();
  }
  if (o.boca === 'abierta') { ctx.fillStyle = '#5a1a12'; ctx.beginPath(); ctx.ellipse(dir * r * 0.45, r * 0.42, r * 0.2, r * 0.17, 0, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.strokeStyle = '#5a2a16'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(dir * r * 0.1, r * 0.45, r * 0.22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  if (o.sudor) { ctx.fillStyle = 'rgba(140,200,255,.85)'; ctx.beginPath(); ctx.ellipse(-dir * r * 0.75, -r * 0.2 + (performance.now() / 8 % (r * 0.6)), r * 0.07, r * 0.11, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
const _pinta23 = {
  mirada(ctx, W, H, S, lados) {
    _fondo23(ctx, W, H, lados);
    const s = Math.min(W, H), r = s * 0.13, y = H * 0.52, x0 = W * 0.16, x1 = W * 0.84, ra = x0 + r * 1.05, rb = x1 - r * 1.05;
    ctx.strokeStyle = '#a9773f'; ctx.lineWidth = Math.max(3, s * 0.012); ctx.beginPath(); ctx.moveTo(ra, y); ctx.quadraticCurveTo(W / 2, y + s * 0.05, rb, y); ctx.stroke();
    const u = (S.p + 1) / 2, bx = ra + (rb - ra) * u, by = y + s * 0.05 * 4 * u * (1 - u) * 0.5 - s * 0.045, br = r * 0.42;
    const cerca = [Math.max(0, -S.p), Math.max(0, S.p)];
    lados.forEach((pid, i) => {
      let ojos = 1;
      if (S.fin && S.perd === i) ojos = 0;   // parpadea: ojos cerrados
      _cara23(ctx, i ? x1 : x0, y, r, pid, { dir: i ? -1 : 1, ojos, rojo: cerca[i] * 1.1, tiembla: cerca[i] > 0.55 ? (cerca[i] - 0.55) * 10 : 0, sudor: cerca[i] > 0.4 });
    });
    ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.35, br * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9b26a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + br * 0.4, by - br * 0.8); ctx.quadraticCurveTo(bx + br * 0.9, by - br * 1.5, bx + br * 0.4, by - br * 1.9); ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#ffd25a', '#ff8a2a', '#fff3b0'][k % 3]; ctx.beginPath(); ctx.arc(bx + br * 0.4 + (Math.random() - 0.5) * br * 0.6, by - br * 1.9 + (Math.random() - 0.5) * br * 0.6, 1.5 + Math.random() * 2.5, 0, Math.PI * 2); ctx.fill(); }
    if (S.fin && S.perd >= 0) { ctx.fillStyle = 'rgba(255,240,200,.9)'; ctx.font = `bold ${Math.round(s * 0.06)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('¡PARPADEA!', S.perd ? x1 : x0, y - r * 1.5); }
  },
  pulso(ctx, W, H, S, lados) {
    _fondo23(ctx, W, H, lados);
    const s = Math.min(W, H), yb = H * 0.74, d = s * 0.3, L = s * 0.33, cx = W / 2, ph = S.p * 1.15;
    ctx.fillStyle = '#5a3418'; ctx.fillRect(cx - d * 1.9, yb, d * 3.8, s * 0.05); ctx.fillStyle = '#3a200e'; ctx.fillRect(cx - d * 1.9, yb + s * 0.05, d * 3.8, s * 0.03);
    for (const k of [-1, 1]) { ctx.fillStyle = 'rgba(176,48,42,.7)'; ctx.beginPath(); ctx.ellipse(cx + k * d * 1.35, yb - 2, s * 0.06, s * 0.018, 0, 0, Math.PI * 2); ctx.fill(); }
    const P = { x: cx + Math.sin(ph) * L * 0.95, y: yb - Math.cos(ph) * L };
    lados.forEach((pid, i) => {
      const ex = cx + (i ? 1 : -1) * d, piel = _PIEL23[pid % _PIEL23.length];
      ctx.lineCap = 'round'; ctx.strokeStyle = _col23(pid); ctx.lineWidth = s * 0.085; ctx.beginPath(); ctx.moveTo(ex + (i ? 1 : -1) * s * 0.12, yb - s * 0.02); ctx.lineTo(ex, yb - s * 0.02); ctx.stroke();
      ctx.strokeStyle = piel; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(ex, yb - s * 0.02); ctx.lineTo(P.x, P.y); ctx.stroke();
      const cerca = i === 0 ? Math.max(0, -S.p) : Math.max(0, S.p);
      _cara23(ctx, ex + (i ? 1 : -1) * s * 0.18, yb - s * 0.36, s * 0.09, pid, { dir: i ? -1 : 1, rojo: cerca, sudor: cerca > 0.3, tiembla: cerca > 0.7 ? 3 : 0 });
    });
    ctx.fillStyle = '#e8b27a'; ctx.beginPath(); ctx.arc(P.x, P.y, s * 0.06, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, yb, L, Math.PI * 1.5 - 1.15, Math.PI * 1.5 + 1.15); ctx.stroke();
  },
  lengua(ctx, W, H, S, lados) {
    _fondo23(ctx, W, H, lados);
    const s = Math.min(W, H), r = s * 0.12, y = H * 0.5, x0 = W * 0.11, x1 = W * 0.89, max = (x1 - x0) / 2 - r * 0.9;
    lados.forEach((pid, i) => {
      const dir = i ? -1 : 1, x = i ? x1 : x0, mx = x + dir * r * 0.45, my = y + r * 0.42, len = S.L[i] * max, ond = Math.sin(performance.now() / 120 + i) * r * 0.05;
      if (len > 1) {
        ctx.fillStyle = '#e8607a'; ctx.strokeStyle = '#b8344e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(mx, my - r * 0.12); ctx.quadraticCurveTo(mx + dir * len * 0.5, my - r * 0.14 + ond, mx + dir * len, my + ond); ctx.quadraticCurveTo(mx + dir * len * 0.5, my + r * 0.16 + ond, mx, my + r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + dir * len * 0.85, my + ond * 0.8); ctx.stroke();
      }
      _cara23(ctx, x, y, r, pid, { dir, boca: 'abierta', sudor: S.L[i] > 0.6 });
      ctx.fillStyle = 'rgba(255,240,200,.8)'; ctx.font = `bold ${Math.round(s * 0.05)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`${Math.round(S.L[i] * 30)} cm`, x, y - r * 1.35);
    });
    ctx.strokeStyle = 'rgba(240,212,138,.5)'; ctx.lineWidth = 1.5; const yr = y + r * 1.5; ctx.beginPath(); ctx.moveTo(x0, yr); ctx.lineTo(x1, yr); ctx.stroke();
    for (let k = 0; k <= 20; k++) { const xx = x0 + (x1 - x0) * k / 20; ctx.beginPath(); ctx.moveTo(xx, yr); ctx.lineTo(xx, yr + (k % 5 ? 5 : 10)); ctx.stroke(); }
  },
  canutos(ctx, W, H, S, lados) {
    _fondo23(ctx, W, H, lados);
    const s = Math.min(W, H), len = Math.max(52, s * 0.14), anc = len * 0.26;
    for (const L of S.jo) for (const j of L) {
      const edad = S.t - j.t0;
      if (!j.vivo && j.aplastado < 0) continue;
      ctx.save(); ctx.translate(j.x, j.y); ctx.rotate(j.ang);
      if (!j.vivo) {   // aplastado
        const k = Math.min(1, (S.t - j.aplastado) / 0.35); if (k >= 1) { ctx.restore(); continue; }
        ctx.globalAlpha = 1 - k; ctx.fillStyle = '#e9e2d0'; ctx.fillRect(-len * 0.55, -anc * 0.15, len * 1.1, anc * 0.3);
        ctx.fillStyle = '#8fd05a'; ctx.font = `bold ${Math.round(len * 0.45)}px sans-serif`; ctx.textAlign = 'center'; ctx.rotate(-j.ang); ctx.fillText('+1', 0, -len * 0.4 - k * 20);
        ctx.restore(); continue;
      }
      const ap = Math.min(1, edad / 0.15), fade = Math.max(0, 1 - Math.max(0, edad - (j.vida - 0.3)) / 0.3); ctx.globalAlpha = fade; ctx.scale(ap, ap);
      ctx.fillStyle = '#f7f2e4'; ctx.strokeStyle = '#a89c80'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-len / 2, -anc * 0.22); ctx.quadraticCurveTo(0, -anc * 0.42, len / 2, -anc * 0.62); ctx.lineTo(len / 2, anc * 0.62); ctx.quadraticCurveTo(0, anc * 0.42, -len / 2, anc * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,110,90,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-len * 0.3, -anc * 0.1); ctx.lineTo(len * 0.4, anc * 0.25); ctx.moveTo(-len * 0.1, -anc * 0.3); ctx.lineTo(len * 0.35, -anc * 0.05); ctx.stroke();
      ctx.fillStyle = '#e2cfa2'; ctx.fillRect(-len / 2, -anc * 0.22, len * 0.2, anc * 0.44); ctx.strokeStyle = '#b39a6a'; ctx.strokeRect(-len / 2, -anc * 0.22, len * 0.2, anc * 0.44);
      ctx.fillStyle = '#f7f2e4'; ctx.beginPath(); ctx.moveTo(len / 2, -anc * 0.62); ctx.quadraticCurveTo(len / 2 + anc * 0.9, -anc * 0.2, len / 2 + anc * 0.55, anc * 0.1); ctx.quadraticCurveTo(len / 2 + anc * 0.2, anc * 0.5, len / 2, anc * 0.62); ctx.fill();
      ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(len / 2 + anc * 0.35, 0, anc * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,200,80,.6)'; ctx.beginPath(); ctx.arc(len / 2 + anc * 0.35, 0, anc * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f8a2a'; ctx.beginPath(); ctx.ellipse(-len * 0.05, -anc * 0.75, anc * 0.18, anc * 0.42, 0.5, 0, Math.PI * 2); ctx.ellipse(len * 0.05, -anc * 0.78, anc * 0.18, anc * 0.42, -0.5, 0, Math.PI * 2); ctx.ellipse(0, -anc * 0.9, anc * 0.16, anc * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,220,220,.35)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(len / 2 + anc * (0.6 + k * 0.6), -anc * (0.6 + k * 0.7) + Math.sin(S.t * 4 + k) * 3, anc * (0.35 + k * 0.15), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,240,200,.9)'; ctx.font = `bold ${Math.round(s * 0.09)}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillText(S.pts[0], W * 0.25, H * 0.18); ctx.fillText(S.pts[1], W * 0.75, H * 0.18);
  },
};

// ════════════ EQUILIBRIO (Control de alcoholemia) ════════════
// El muñeco se tambalea a la pata coja; tocando a la izquierda o a la derecha se le empuja hacia ese lado.
// El viento y la borrachera aprietan cada vez más: aguantar más de 15 segundos es muy difícil.
async function equilibrio23(pid, { max = 25 } = {}) {
  if (RT23.auto()) { const f = RT23.forzado('equilibrio'); if (f) return f.shift(); return Math.round((3 + gRnd() * 12) * 10) / 10; }
  const persona = RT23.persona(pid);
  let tIA = 0;
  if (!persona) { const m = [6, 9, 12][RT23.nivel()]; tIA = Math.max(2, Math.min(max, m + _gauss23() * 3)); tIA = Math.round(tIA * 10) / 10; }
  return new Promise(res => {
    const el = _ov23('rt23-equi', `<canvas class="rt23-cv"></canvas>
      <div class="rt23-hud"><div class="rt23-tit">🚓 Control de alcoholemia · ${_who23(pid)}</div><div class="rt23-reloj">0,0 s</div></div>
      ${persona ? '<div class="rt23-flecha iz">◀ Toca aquí</div><div class="rt23-flecha de">Toca aquí ▶</div>' : ''}
      <div class="rt23-centro"><div class="rt23-cuenta"></div><p class="rt23-ayuda">${persona ? 'Mantén al muñeco recto a la pata coja: toca a la izquierda o a la derecha para empujarlo hacia ese lado. Gana el que más aguante.' : `🤖 ${_nom23(pid)} hace la prueba…`}</p></div>`);
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), reloj = el.querySelector('.rt23-reloj'), cuenta = el.querySelector('.rt23-cuenta'), ayuda = el.querySelector('.rt23-ayuda');
    let W = 0, H = 0; const medir = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }; medir(); addEventListener('resize', medir);
    const S = { t: persona ? -3.2 : 0, th: (Math.random() < 0.5 ? -1 : 1) * 0.03, w: 0, fin: false, f1: Math.random() * 6, f2: Math.random() * 6, rw: 0, caido: 0 };
    // la IA: se simula el mismo muñeco con correcciones automáticas y se le deja caer cuando toca
    const escala = persona ? 1 : Math.max(1, tIA / 4);
    el.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!persona || S.t < 0 || S.fin) return; S.w += (ev.clientX < W / 2 ? -1 : 1) * 0.95; _sfx23('click'); }, { passive: false });
    let ult = performance.now(), cp = '';
    const paso = ahora => {
      if (!OV23.el || OV23.el !== el) return;
      const dt = Math.min(0.05, (ahora - ult) / 1000) * escala; ult = ahora;
      if (!S.fin) S.t += dt;
      if (S.t < 0) { const c = String(Math.ceil(-S.t)); if (c !== cp && +c <= 3) { cp = c; cuenta.textContent = c; _sfx23('tick'); } }
      else {
        if (cp !== 'ya') { cp = 'ya'; cuenta.textContent = persona ? '¡YA!' : ''; setTimeout(() => { cuenta.textContent = ''; ayuda.style.opacity = 0; }, 500); }
        if (!S.fin) {
          S.rw += (Math.random() - 0.5) * dt * 6; S.rw *= (1 - dt * 0.8);
          const amp = 0.55 + 0.25 * S.t, viento = amp * (Math.sin(S.t * 1.3 + S.f1) * 0.6 + Math.sin(S.t * 2.9 + S.f2) * 0.4 + S.rw);
          S.w += (3.0 * Math.sin(S.th) + viento) * dt; S.w *= (1 - 0.8 * dt);
          if (!persona) { if (S.t < tIA - 0.5) { if (Math.abs(S.th) > 0.1 && Math.random() < dt * 9) S.w += -Math.sign(S.th) * 0.95; S.th = Math.max(-0.8, Math.min(0.8, S.th)); } else S.w += Math.sign(S.th || 1) * dt * 3; }
          S.th += S.w * dt;
          reloj.textContent = S.t.toFixed(1).replace('.', ',') + ' s';
          const cae = persona ? (Math.abs(S.th) > 0.95 || S.t >= max) : S.t >= tIA;
          if (cae) {
            S.fin = true; const tt = persona ? Math.round(Math.min(max, S.t) * 10) / 10 : tIA; S.tt = tt; _sfx23(S.t >= max ? 'victory' : 'impact');
            setTimeout(() => _resultado23(el, `<h3>${S.t >= max ? '¡Aguanta hasta el final!' : '¡Se cae!'}</h3><p>${_nom23(pid)} aguanta <b>${String(tt).replace('.', ',')} s</b></p>`, true, res, tt), 450);
          }
        } else { S.caido = Math.min(1, S.caido + dt * 2.5); S.th += Math.sign(S.th || 1) * dt * 2.2 * (1 - S.caido); }
      }
      _pintaEqui23(ctx, W, H, S, pid);
      requestAnimationFrame(paso);
    };
    el._fin = () => removeEventListener('resize', medir);
    requestAnimationFrame(paso);
  });
}
window.equilibrio23 = equilibrio23;
function _pintaEqui23(ctx, W, H, S, pid) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1a2e'); g.addColorStop(1, '#05080f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const s = Math.min(W, H), base = H * 0.86, cx = W / 2;
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(0, base, W, H - base);
  ctx.fillStyle = '#e9e2c8'; for (let k = -6; k <= 6; k++) ctx.fillRect(cx + k * s * 0.16 - s * 0.05, base + 6, s * 0.1, 5);
  const luz = Math.sin(performance.now() / 160) > 0; ctx.fillStyle = luz ? 'rgba(255,40,40,.16)' : 'rgba(40,90,255,.16)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, base); ctx.rotate(S.th);
  const h = s * 0.5, col = _col23(pid), piel = _PIEL23[pid % _PIEL23.length];
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = s * 0.03;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h * 0.42); ctx.stroke();                                         // pierna de apoyo
  ctx.beginPath(); ctx.moveTo(0, -h * 0.42); ctx.lineTo(h * 0.16, -h * 0.3); ctx.lineTo(h * 0.04, -h * 0.2); ctx.stroke();   // la otra, doblada
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(0, -h * 0.42); ctx.lineTo(0, -h * 0.78); ctx.stroke();   // cuerpo
  const brazo = Math.sin(performance.now() / 200) * 0.15 - S.w * 0.08;
  ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(-h * 0.32, -h * 0.72 + brazo * h * 0.2); ctx.lineTo(0, -h * 0.74); ctx.lineTo(h * 0.32, -h * 0.72 - brazo * h * 0.2); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(h * 0.3, -h * 0.8 - brazo * h * 0.2, h * 0.07, h * 0.1); ctx.fillStyle = '#fff'; ctx.fillRect(h * 0.3, -h * 0.82 - brazo * h * 0.2, h * 0.07, h * 0.025);   // la caña en la mano
  ctx.fillStyle = piel; ctx.beginPath(); ctx.arc(0, -h * 0.9, h * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.arc(-h * 0.035, -h * 0.91, h * 0.014, 0, Math.PI * 2); ctx.arc(h * 0.035, -h * 0.91, h * 0.014, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(230,80,80,.5)'; ctx.beginPath(); ctx.arc(-h * 0.06, -h * 0.87, h * 0.02, 0, Math.PI * 2); ctx.arc(h * 0.06, -h * 0.87, h * 0.02, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ════════════ DIBUJAR (Obra de arte) ════════════
const _TINTAS23 = ['#1b1410', '#b0302a', '#23558a', '#2f7d72', '#e9a23b', '#ff8fb1', '#7a4a2a'];
async function dibujo23(pid, modelo, { segundos = 30 } = {}) {
  if (RT23.auto()) return null;
  if (!RT23.persona(pid)) return dibujoIA23(modelo);
  await pasaMovil23(pid, `Te toca dibujar a ${_who23(modelo)}. Que no mire nadie 😉`);
  return new Promise(res => {
    const el = _ov23('rt23-dibujo', `<div class="rt23-hud"><div class="rt23-tit">🎨 ${_who23(pid)} dibuja a ${_who23(modelo)}</div><div class="rt23-reloj">${segundos}</div></div>
      <div class="rt23-lienzo"><canvas></canvas></div>
      <div class="rt23-paleta">${_TINTAS23.map((c, i) => `<button class="tin${i ? '' : ' on'}" data-c="${c}" style="--c:${c}"></button>`).join('')}<button class="gro" data-g="4">✏️</button><button class="gro on" data-g="9">🖌️</button><button class="bor">🗑️</button><button class="rt23-btn oro listo">Listo</button></div>`);
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), reloj = el.querySelector('.rt23-reloj');
    const lado = Math.round(Math.min(innerWidth * 0.92, innerHeight - 150, 520)); cv.style.width = cv.style.height = lado + 'px';
    const N = 640; cv.width = cv.height = N; ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, N, N); ctx.lineCap = ctx.lineJoin = 'round';
    let color = _TINTAS23[0], grosor = 9, pinta = null, acabado = false;
    const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * N, (ev.clientY - r.top) / r.height * N]; };
    cv.addEventListener('pointerdown', ev => { ev.preventDefault(); cv.setPointerCapture(ev.pointerId); pinta = pos(ev); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(pinta[0], pinta[1], grosor / 2, 0, Math.PI * 2); ctx.fill(); });
    cv.addEventListener('pointermove', ev => { if (!pinta) return; const p = pos(ev); ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.beginPath(); ctx.moveTo(pinta[0], pinta[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); pinta = p; });
    const suelta = () => { pinta = null; }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
    el.querySelectorAll('.tin').forEach(b => b.onclick = () => { color = b.dataset.c; el.querySelectorAll('.tin').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelectorAll('.gro').forEach(b => b.onclick = () => { grosor = +b.dataset.g; el.querySelectorAll('.gro').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelector('.bor').onclick = () => { ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, N, N); };
    const t0 = performance.now();
    const acabar = () => { if (acabado) return; acabado = true; clearInterval(iv); const o = document.createElement('canvas'); o.width = o.height = 320; o.getContext('2d').drawImage(cv, 0, 0, 320, 320); const url = o.toDataURL('image/jpeg', 0.75); _sfx23('coin'); _cerrarOv23(); res(url); };
    el.querySelector('.listo').onclick = acabar;
    const iv = setInterval(() => { const q = segundos - (performance.now() - t0) / 1000; reloj.textContent = Math.max(0, Math.ceil(q)); if (q <= 5 && q > 0) reloj.classList.add('prisa'); if (q <= 0) acabar(); }, 200);
  });
}
// El dibujo de la IA: un retrato hecho a mano alzada (más o menos currado, según le dé)
function dibujoIA23(modelo) {
  const N = 320, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, N, N); c.lineCap = c.lineJoin = 'round';
  const R = Math.random, tem = 1 + R() * 3.5, tinta = _TINTAS23[Math.floor(R() * 4)];
  const trazo = (pts, w = 3, col = tinta) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => { x += (R() - 0.5) * tem; y += (R() - 0.5) * tem; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
  const elip = (cx, cy, rx, ry, w, col, n = 28) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx * (1 + (R() - 0.5) * 0.06 * tem), cy + Math.sin(a) * ry * (1 + (R() - 0.5) * 0.06 * tem)]); } trazo(p, w, col); };
  const cx = 160 + (R() - 0.5) * 20, cy = 165, rx = 70 + R() * 25, ry = 90 + R() * 20;
  if (R() < 0.7) { c.fillStyle = _PIEL23[Math.floor(R() * 4)] + '88'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  elip(cx, cy, rx, ry, 3.5);
  const pelo = _TINTAS23[Math.floor(R() * _TINTAS23.length)], estilo = Math.floor(R() * 3);
  for (let i = 0; i < 14; i++) { const a = Math.PI * (1.1 + i / 13 * 0.8), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; if (estilo === 0) trazo([[x, y], [x + (R() - 0.5) * 20, y - 25 - R() * 20]], 3, pelo); else if (estilo === 1) elip(x, y - 8, 10, 10, 3, pelo, 10); else trazo([[x, y], [x + Math.cos(a) * 20, y + 30]], 4, pelo); }
  for (const s of [-1, 1]) { elip(cx + s * rx * 0.38, cy - 15, 12 + R() * 6, 9 + R() * 5, 2.5); c.fillStyle = tinta; c.beginPath(); c.arc(cx + s * rx * 0.38 + (R() - 0.5) * 6, cy - 15, 4 + R() * 2, 0, Math.PI * 2); c.fill(); trazo([[cx + s * rx * 0.2, cy - 36 - R() * 6], [cx + s * rx * 0.55, cy - 40 + (R() - 0.5) * 10]], 3); }
  trazo([[cx, cy - 8], [cx - 8, cy + 18], [cx + 4, cy + 20]], 2.5);
  if (R() < 0.6) { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.15 + i / 12 * 0.7); p.push([cx + Math.cos(a) * 32, cy + 30 + Math.sin(a) * (12 + R() * 8)]); } trazo(p, 3, '#b0302a'); } else trazo([[cx - 25, cy + 45], [cx + 25, cy + 42 + (R() - 0.5) * 12]], 3, '#b0302a');
  if (R() < 0.35) { elip(cx - rx * 0.38, cy - 15, 22, 17, 3, '#1b1410', 16); elip(cx + rx * 0.38, cy - 15, 22, 17, 3, '#1b1410', 16); trazo([[cx - rx * 0.12, cy - 15], [cx + rx * 0.12, cy - 15]], 3, '#1b1410'); }
  try { const per = (G.players[modelo].banca.personaje || G.personajesAsign[modelo]); const emo = per && (per.elEmoji || per.emoji); if (emo) { c.font = '44px serif'; c.fillText(emo, 18 + R() * 30, N - 22); } } catch (e) { }
  return cv.toDataURL('image/jpeg', 0.8);
}
window.dibujo23 = dibujo23; window.dibujoIA23 = dibujoIA23;
// Votación de dibujos, sin los nombres de los autores. Nadie puede votarse a sí mismo.
async function votarDibujos23(dibujos, votantes) {
  const orden = dibujos.slice().sort(() => Math.random() - 0.5), votos = {}, quien = {};
  orden.forEach(d => { votos[d.autor] = 0; });
  for (const v of votantes) {
    const vale = orden.filter(d => d.autor !== v); if (!vale.length) continue;
    let elegido;
    if (!RT23.persona(v)) elegido = vale[Math.floor(Math.random() * vale.length)].autor;
    else elegido = await new Promise(res => {
      const el = _ov23('rt23-votos', `<div class="rt23-hud"><div class="rt23-tit">🖼️ Vota ${_who23(v)}: ¿cuál es el dibujo más guapo?</div></div>
        <div class="rt23-galeria">${orden.map((d, i) => `<button class="rt23-cuadro" data-a="${d.autor}" ${d.autor === v ? 'disabled' : ''}><img src="${d.url}" alt=""><span>${d.autor === v ? 'El tuyo' : 'Dibujo ' + 'ABCDEFGH'[i]}</span></button>`).join('')}</div>`);
      el.querySelectorAll('.rt23-cuadro:not([disabled])').forEach(b => b.onclick = () => { _sfx23('click'); _cerrarOv23(); res(+b.dataset.a); });
    });
    votos[elegido]++; quien[v] = elegido;
  }
  const max = Math.max(...Object.values(votos)), emp = Object.keys(votos).filter(k => votos[k] === max).map(Number);
  let ganador = emp[0], moneda = false;
  if (emp.length > 1) { ganador = emp[Math.floor(gRnd() * emp.length)]; moneda = true; }
  await new Promise(res => {
    const el = _ov23('rt23-votos', `<div class="rt23-hud"><div class="rt23-tit">🖼️ Resultado de la votación</div></div>
      <div class="rt23-galeria">${orden.map(d => `<div class="rt23-cuadro${d.autor === ganador ? ' gana' : ''}"><img src="${d.url}" alt=""><span>${_nom23(d.autor)} · ${votos[d.autor]} voto${votos[d.autor] === 1 ? '' : 's'}</span></div>`).join('')}</div>
      <p class="rt23-nota">${moneda ? '⚖️ Empate a votos: la suerte decide. ' : ''}Gana el dibujo de ${_who23(ganador)}.</p><button class="rt23-btn oro">Seguir</button>`);
    _sfx23('victory'); el.querySelector('.rt23-btn').onclick = () => { _cerrarOv23(); res(); };
  });
  return { ganador, votos, quien, moneda };
}
window.votarDibujos23 = votarDibujos23;

// ════════════ INSULTOS (El malote de tu clase) ════════════
const INSULTOS23 = ['Melón', 'Zoquete', 'Merluzo', 'Cenutrio', 'Tontolaba', 'Mamarracho', 'Botarate', 'Papanatas', 'Cabestro', 'Gañán', 'Mequetrefe', 'Tarugo',
  'Lerdo', 'Pazguato', 'Cansino', 'Pringao', 'Bocachancla', 'Cebollino', 'Abrazafarolas', 'Tolai', 'Gilipollas', 'Capullo', 'Cabezahueca', 'Mentecato',
  'Majadero', 'Soplagaitas', 'Lameculos', 'Petardo', 'Zopenco', 'Mastuerzo', 'Tontopollas', 'Atontao', 'Chupóptero', 'Cagaprisas', 'Cara-acelga'];
async function insultos23(pid, rival, { segundos = 20 } = {}) {
  if (RT23.auto()) { const f = RT23.forzado('insultos'); const n = f ? f.shift() : 2 + Math.floor(gRnd() * 7); return INSULTOS23.slice(0, n); }
  if (!RT23.persona(pid)) { const [lo, hi] = [[3, 6], [5, 9], [7, 11]][RT23.nivel()]; const n = lo + Math.floor(Math.random() * (hi - lo + 1)); return INSULTOS23.slice().sort(() => Math.random() - 0.5).slice(0, n); }
  await pasaMovil23(pid, `Tienes ${segundos} segundos para escribir todos los insultos que te sepas. Uno por uno.`);
  return new Promise(res => {
    const el = _ov23('rt23-insultos', `<div class="rt23-hud"><div class="rt23-tit">🤬 ${_who23(pid)} contra ${_who23(rival)}</div><div class="rt23-reloj">${segundos}</div></div>
      <div class="rt23-caja ancha"><p>Escribe un insulto y pulsa <b>Añadir</b> (o Intro). Cuenta cada uno por separado: gana quien más escriba.</p>
      <form class="rt23-form"><input maxlength="40" autocomplete="off" autocapitalize="sentences" placeholder="Escribe un insulto…"><button class="rt23-btn oro" type="submit">Añadir</button></form>
      <div class="rt23-chips"></div><p class="rt23-cuantos">0 insultos</p></div>`);
    const inp = el.querySelector('input'), chips = el.querySelector('.rt23-chips'), cuantos = el.querySelector('.rt23-cuantos'), reloj = el.querySelector('.rt23-reloj'), lista = [], vistos = new Set();
    setTimeout(() => inp.focus(), 60);
    el.querySelector('form').onsubmit = ev => {
      ev.preventDefault(); const t = inp.value.replace(/\s+/g, ' ').trim(), k = _nrm(t).replace(/[^a-z0-9ñ]/g, '');
      inp.value = ''; inp.focus();
      if (k.length < 3) return; if (vistos.has(k)) { inp.placeholder = 'Ese ya lo has puesto'; return; }
      vistos.add(k); lista.push(t); chips.insertAdjacentHTML('beforeend', `<span>${esc(t)}</span>`); cuantos.textContent = `${lista.length} insulto${lista.length === 1 ? '' : 's'}`; _sfx23('click');
    };
    const t0 = performance.now();
    const iv = setInterval(() => { const q = segundos - (performance.now() - t0) / 1000; reloj.textContent = Math.max(0, Math.ceil(q)); if (q <= 5) reloj.classList.add('prisa'); if (q <= 0) { clearInterval(iv); inp.blur(); _sfx23('tie'); _cerrarOv23(); res(lista); } }, 200);
  });
}
window.insultos23 = insultos23;
async function verInsultos23(a, la, b, lb) {
  if (RT23.auto()) return;
  await new Promise(res => {
    const col = (pid, L) => `<div class="rt23-col"><h4>${_who23(pid)} · ${L.length}</h4><div class="rt23-chips">${L.map(t => `<span>${esc(t)}</span>`).join('') || '<i>Ni uno…</i>'}</div></div>`;
    const el = _ov23('rt23-insultos', `<div class="rt23-hud"><div class="rt23-tit">🤬 Duelo de insultos</div></div><div class="rt23-caja ancha"><div class="rt23-dos">${col(a, la)}${col(b, lb)}</div><button class="rt23-btn oro">Seguir</button></div>`);
    el.querySelector('.rt23-btn').onclick = () => { _cerrarOv23(); res(); };
  });
}
window.verInsultos23 = verInsultos23;

// ════════════ NÚMERO SECRETO (Vidente de confianza) ════════════
function _numero23(pid, titulo, texto) {
  return new Promise(res => {
    const el = _ov23('rt23-numero', `<div class="rt23-caja"><div class="rt23-emo">🔮</div><h3>${titulo}</h3><p>${texto}</p><div class="rt23-nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class="rt23-btn">${n}</button>`).join('')}</div></div>`);
    el.querySelectorAll('.rt23-nums button').forEach(b => b.onclick = () => { _sfx23('click'); _cerrarOv23(); res(+b.textContent); });
  });
}
async function vidente23(vidente, rival) {
  if (RT23.auto()) { const f = RT23.forzado('vidente'); const s = 1 + Math.floor(gRnd() * 10), g = f === true ? s : f === false ? (s % 10) + 1 : 1 + Math.floor(gRnd() * 10); return { secreto: s, intento: g, acierta: s === g }; }
  let secreto, intento;
  if (RT23.persona(rival)) { await pasaMovil23(rival, `Elige un número del 1 al 10 sin que lo vea ${_who23(vidente)}.`); secreto = await _numero23(rival, `${_who23(rival)}, apunta un número`, `Del 1 al 10. ${_who23(vidente)} intentará adivinarlo.`); }
  else secreto = 1 + Math.floor(Math.random() * 10);
  if (RT23.persona(vidente)) { await pasaMovil23(vidente, `${_who23(rival)} ya ha apuntado su número. ¡A adivinar!`); intento = await _numero23(vidente, `${_who23(vidente)}, ¿qué número ha apuntado ${_who23(rival)}?`, 'Si lo adivinas, tu criatura hace 5 puntos de daño.'); }
  else { await _sleep23(600); intento = 1 + Math.floor(Math.random() * 10); }
  const acierta = secreto === intento;
  await new Promise(res => {
    const el = _ov23('rt23-numero', `<div class="rt23-caja"><div class="rt23-emo">${acierta ? '✨' : '🌫️'}</div><h3>${acierta ? '¡Lo adivina!' : 'No lo adivina'}</h3><p>${_who23(rival)} había apuntado el <b class="rt23-gordo">${secreto}</b> y ${_who23(vidente)} ha dicho el <b class="rt23-gordo">${intento}</b>.</p><button class="rt23-btn oro">Seguir</button></div>`);
    _sfx23(acierta ? 'victory' : 'tie'); el.querySelector('button').onclick = () => { _cerrarOv23(); res(); };
  });
  return { secreto, intento, acierta };
}
window.vidente23 = vidente23;

// ════════════ VOTACIONES ════════════
// Sí/No uno por uno (contra la IA, el ordenador vota por los suyos). Devuelve { si: unánime, votos }.
async function votoSiNo23({ kick, titulo, texto = '', emoji = '🗳️', votantes, unanime = true }) {
  const votos = {};
  for (const v of votantes) {
    const r = await conDueno(v, () => ui.siNo({ kick: `${kick} · vota ${shortName(v)}`, titulo: `${shortName(v)}: ${titulo}`, emoji, texto }));
    votos[v] = !!r;
  }
  const sis = votantes.filter(v => votos[v]).length, si = unanime ? sis === votantes.length && votantes.length > 0 : sis * 2 > votantes.length;
  const lista = votantes.map(v => `${votos[v] ? '✅' : '❌'} ${esc(shortName(v))}`).join(' · ');
  addLog(`🗳️ ${kick}: ${votantes.map(v => `${shortName(v)} ${votos[v] ? 'sí' : 'no'}`).join(', ')}`, 'hab');
  if (!RT23.auto()) await ui.aviso({ kick, titulo: si ? (unanime ? '¡Todos dicen que sí!' : 'Gana el sí') : (unanime ? 'No es unánime' : 'Gana el no'), emoji: si ? '✅' : '❌', texto: lista });
  return { si, votos };
}
window.votoSiNo23 = votoSiNo23;
// Cada votante elige a uno de los candidatos (nunca a sí mismo). Si hay empate se repite; a la tercera, decide la suerte.
async function votoNombre23({ kick, titulo, texto = '', emoji = '🗳️', votantes, candidatos }) {
  let cands = candidatos.slice();
  for (let vuelta = 1; vuelta <= 3; vuelta++) {
    const cuenta = Object.fromEntries(cands.map(c => [c, 0]));
    for (const v of votantes) {
      const ops = cands.filter(c => c !== v); if (!ops.length) continue;
      const r = await conDueno(v, () => ui.jugador({ kick: `${kick} · vota ${shortName(v)}${vuelta > 1 ? ` (vuelta ${vuelta})` : ''}`, titulo: `${shortName(v)}: ${titulo}`, emoji, texto, opciones: ops }));
      if (r !== null && r !== undefined && r in cuenta) cuenta[r]++;
    }
    const max = Math.max(...Object.values(cuenta)), emp = cands.filter(c => cuenta[c] === max);
    addLog(`🗳️ ${kick} (vuelta ${vuelta}): ${cands.map(c => `${shortName(c)} ${cuenta[c]}`).join(', ')}`, 'hab');
    if (emp.length === 1 && max > 0) return { elegido: emp[0], cuenta, vuelta, suerte: false };
    if (max > 0) cands = emp;
    if (vuelta < 3 && !RT23.auto()) await ui.aviso({ kick, titulo: 'Empate: otra votación', emoji: '⚖️', texto: `Empatados: ${cands.map(c => esc(shortName(c))).join(', ')}. Volved a votar entre ellos.` });
  }
  const elegido = cands[Math.floor(gRnd() * cands.length)];
  if (!RT23.auto()) await ui.aviso({ kick, titulo: 'Tercer empate: decide la suerte', emoji: '🎲', texto: `Sale ${esc(shortName(elegido))}.` });
  return { elegido, cuenta: null, vuelta: 3, suerte: true };
}
window.votoNombre23 = votoNombre23;

// ════════════ CANTAR CON EL MICRO (La locomotora de España) ════════════
async function grabar23(pid, { segundos = 12, titulo = 'Canta', texto = '' } = {}) {
  if (RT23.auto() || !RT23.persona(pid)) return null;
  await pasaMovil23(pid, 'Se va a abrir el micrófono para grabarte.');
  return new Promise(res => {
    const el = _ov23('rt23-micro', `<div class="rt23-caja"><div class="rt23-emo">🎙️</div><h3>${titulo}</h3><p>${texto}</p>
      <div class="rt23-nivel"><i></i></div><p class="rt23-estado">Se grabarán como mucho ${segundos} segundos.</p>
      <button class="rt23-btn rojo grabar">🎙️ Empezar a grabar</button><button class="rt23-btn parar" hidden>⏹ Ya está</button>
      <button class="rt23-link sin">No puedo grabar: lo canto en alto</button></div>`);
    const est = el.querySelector('.rt23-estado'), nivel = el.querySelector('.rt23-nivel i'), bG = el.querySelector('.grabar'), bP = el.querySelector('.parar');
    let stream = null, rec = null, trozos = [], iv = 0, raf = 0, actx = null, acabado = false;
    const limpia = () => { clearInterval(iv); cancelAnimationFrame(raf); try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { actx && actx.close(); } catch (e) { } };
    const termina = v => { if (acabado) return; acabado = true; limpia(); _cerrarOv23(); res(v); };
    el._fin = limpia;
    el.querySelector('.sin').onclick = () => termina(null);
    bG.onclick = async () => {
      bG.disabled = true; est.textContent = 'Abriendo el micrófono…';
      try {
        if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('Este navegador no deja grabar');
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
        const tipo = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
        rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined); trozos = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
        rec.onstop = () => { const blob = new Blob(trozos, { type: rec.mimeType || 'audio/webm' }); termina(blob.size ? { url: URL.createObjectURL(blob), blob } : null); };
        rec.start(250); bG.hidden = true; bP.hidden = false; _sfx23('click');
        try { actx = new (window.AudioContext || window.webkitAudioContext)(); const an = actx.createAnalyser(); an.fftSize = 512; actx.createMediaStreamSource(stream).connect(an); const d = new Uint8Array(an.fftSize); const mide = () => { an.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); nivel.style.width = Math.min(100, m / 1.1) + '%'; raf = requestAnimationFrame(mide); }; mide(); } catch (e) { }
        const t0 = performance.now();
        iv = setInterval(() => { const q = segundos - (performance.now() - t0) / 1000; est.textContent = `🔴 Grabando… ${Math.max(0, Math.ceil(q))} s`; if (q <= 0) { clearInterval(iv); try { rec.state !== 'inactive' && rec.stop(); } catch (e) { termina(null); } } }, 200);
        bP.onclick = () => { clearInterval(iv); try { rec.state !== 'inactive' && rec.stop(); } catch (e) { termina(null); } };
      } catch (err) {
        est.innerHTML = `No se ha podido abrir el micrófono (${esc(err && err.message || 'sin permiso')}). Cántalo en alto para que lo oigan todos.`;
        bG.hidden = true; el.querySelector('.sin').textContent = 'Seguir';
      }
    };
  });
}
async function escuchar23(url, titulo) {
  if (!url || RT23.auto()) return;
  await new Promise(res => {
    const el = _ov23('rt23-micro', `<div class="rt23-caja"><div class="rt23-emo">🔊</div><h3>${titulo}</h3><p>Escuchadlo todos y después votad.</p>
      <audio src="${url}" preload="auto"></audio><button class="rt23-btn otra">▶ Escuchar otra vez</button><button class="rt23-btn oro listo">Ya lo hemos oído</button></div>`);
    const au = el.querySelector('audio'); au.volume = 1;
    const play = () => { try { au.currentTime = 0; const p = au.play(); p && p.catch(() => { }); } catch (e) { } };
    el.querySelector('.otra').onclick = play; el.querySelector('.listo').onclick = () => { try { au.pause(); } catch (e) { } _cerrarOv23(); res(); };
    play();
  });
}
// La IA no puede cantar: suelta un verso de trenes con la voz del navegador
const VERSOS_TREN23 = ['Chucu-chucu, chucu-chucu, ya llega el tren, súbete conmigo que nos vamos a Jerez',
  'Pi-pííí, el tren de las ocho se marcha sin mí, me quedo en el andén pensando en ti',
  'Por la vía va el tren, traqueteando va muy bien, chucu-chu, chucu-chu, que se escapa el tren',
  'Maquinista, maquinista, échale carbón, que esta noche el tren nos lleva a la estación'];
async function cantaIA23(pid) {
  const v = VERSOS_TREN23[Math.floor(Math.random() * VERSOS_TREN23.length)];
  if (RT23.auto()) return v;
  await new Promise(res => {
    const el = _ov23('rt23-micro', `<div class="rt23-caja"><div class="rt23-emo">🤖🎶</div><h3>${_who23(pid)} canta</h3><p class="rt23-verso">«${esc(v)}»</p><button class="rt23-btn oro">Seguir</button></div>`);
    let hablo = false;
    try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(v); u.lang = 'es-ES'; u.pitch = 1.35; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); hablo = true; } } catch (e) { }
    el.querySelector('button').onclick = () => { try { hablo && speechSynthesis.cancel(); } catch (e) { } _cerrarOv23(); res(); };
  });
  return v;
}
Object.assign(window, { grabar23, escuchar23, cantaIA23 });

// ════════════ ADIVINA LA CANCIÓN (El Quebrantatímpanos) ════════════
// Canciones muy conocidas en España, con más de 50 millones de reproducciones en YouTube. Al cargar cada vídeo se
// comprueba que su título es el esperado (k); si no lo es, no se puede ver aquí o falla, se pasa a la siguiente.
const CANCIONES23 = [
  { id: 'kJQP7kiw5Fk', t: 'Despacito', a: 'Luis Fonsi ft. Daddy Yankee', k: ['despacito'], s: 75 },
  { id: 'NUsoVlDFqZg', t: 'Bailando', a: 'Enrique Iglesias ft. Descemer Bueno y Gente de Zona', k: ['bailando'], s: 60 },
  { id: 'pRpeEdMmmQ0', t: 'Waka Waka', a: 'Shakira', k: ['waka'], s: 55, alias: ['Esto es Africa', 'This time for Africa'] },
  { id: 'CocEMWdc7Ck', t: 'Music Sessions #53', a: 'Bizarrap y Shakira', k: ['53'], s: 35, alias: ['Bzrp 53', 'Session 53', 'Music Session 53', 'Bzrp Music Sessions 53', 'Shakira Bzrp', 'Shakira Bizarrap', 'Pa tipos como tu'] },
  { id: 'A_g3lMcWVy0', t: 'Quédate', a: 'Bizarrap y Quevedo', k: ['quevedo', '52'], s: 55, alias: ['Music Sessions 52', 'Bzrp 52', 'Session 52', 'Quevedo Bzrp', 'Quevedo Bizarrap'] },
  { id: '7zp1TbLFPp8', t: 'Danza Kuduro', a: 'Don Omar ft. Lucenzo', k: ['kuduro'], s: 45 },
  { id: '-UV0QGLmYys', t: 'La Bicicleta', a: 'Carlos Vives y Shakira', k: ['bicicleta'], s: 55 },
  { id: '6Mgqbai3fKo', t: 'Chantaje', a: 'Shakira ft. Maluma', k: ['chantaje'], s: 50 },
  { id: 'wnJ6LuUFpMo', t: 'Mi Gente', a: 'J Balvin y Willy William', k: ['mi gente'], s: 40 },
  { id: 'VMp55KH_3wo', t: 'La Gozadera', a: 'Gente de Zona ft. Marc Anthony', k: ['gozadera'], s: 50 },
  { id: 'hXI8RQYC36Q', t: 'El Perdón', a: 'Nicky Jam y Enrique Iglesias', k: ['perdon'], s: 45 },
  { id: 'YXnjy5YlDwk', t: 'Vivir Mi Vida', a: 'Marc Anthony', k: ['vivir mi vida'], s: 50 },
  { id: 'QFs3PIZb3js', t: 'Propuesta Indecente', a: 'Romeo Santos', k: ['propuesta indecente'], s: 45 },
  { id: 'DUT5rEU6pqM', t: "Hips Don't Lie", a: 'Shakira ft. Wyclef Jean', k: ['hips'], s: 45 },
  { id: 'Rht7rBHuXW8', t: 'Malamente', a: 'Rosalía', k: ['malamente'], s: 35 },
  { id: 'qaZ0oAh4evU', t: 'Sofia', a: 'Álvaro Soler', k: ['sofia'], s: 45 },
  { id: 'ixkoVwKQaJg', t: 'Taki Taki', a: 'DJ Snake, Selena Gomez, Ozuna y Cardi B', k: ['taki'], s: 45 },
  { id: 'DiItGE3eAyQ', t: 'Con Calma', a: 'Daddy Yankee y Snow', k: ['con calma'], s: 40 },
  { id: '9sg-A-eS6Ig', t: 'Súbeme la Radio', a: 'Enrique Iglesias', k: ['radio'], s: 50 },
  { id: 'Dsp_8Lm1eSk', t: 'La Tortura', a: 'Shakira ft. Alejandro Sanz', k: ['tortura'], s: 50 },
  { id: 't_jHrUE5IOk', t: 'Felices los 4', a: 'Maluma', k: ['felices'], s: 45 },
  { id: 'TmKh7lAwnBI', t: 'Dákiti', a: 'Bad Bunny y Jhay Cortez', k: ['dakiti'], s: 45 },
  { id: '9bZkp7q19f0', t: 'Gangnam Style', a: 'PSY', k: ['gangnam'], s: 60 },
  { id: 'JGwWNGJdvx8', t: 'Shape of You', a: 'Ed Sheeran', k: ['shape of you'], s: 50 },
  { id: 'OPf0YbXqDm0', t: 'Uptown Funk', a: 'Mark Ronson ft. Bruno Mars', k: ['uptown'], s: 60 },
  { id: 'RgKAFK5djSk', t: 'See You Again', a: 'Wiz Khalifa ft. Charlie Puth', k: ['see you again'], s: 45 },
];
const _usadas23 = new Set();
const _canon23 = s => _nrm(s).replace(/[^a-z0-9]/g, '');
function _lev23(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let prev = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
// Vale si se parece bastante: se perdona una letra (o dos/tres en títulos largos) y escribirlo junto o separado
function aciertaCancion23(resp, song) {
  const r = _canon23(resp); if (r.length < 2) return false;
  return [song.t, ...(song.alias || [])].some(x => { const n = _canon23(x); if (!n) return false; if (n.length >= 4 && r.includes(n)) return true; const tol = n.length <= 5 ? 1 : n.length <= 12 ? 2 : 3; return _lev23(r, n) <= tol; });
}
window.aciertaCancion23 = aciertaCancion23;
let _ytApi23 = null;
function cargarYT23() {
  if (window.YT && YT.Player) return Promise.resolve(true);
  if (_ytApi23) return _ytApi23;
  _ytApi23 = new Promise(res => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { prev && prev(); } catch (e) { } res(true); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
    s.onerror = () => { _ytApi23 = null; res(false); }; document.head.appendChild(s);
    setTimeout(() => res(!!(window.YT && YT.Player)), 10000);
  }).then(ok => { if (!ok) _ytApi23 = null; return ok; });
  return _ytApi23;
}
async function cancion23(a, b, { segundos = 40 } = {}) {
  if (RT23.auto()) { const f = RT23.forzado('cancion'); if (f) return f === 'a' ? a : f === 'b' ? b : null; const r = gRnd(); return r < 0.4 ? a : r < 0.8 ? b : null; }
  const lados = [a, b], persona = lados.map(RT23.persona);
  return new Promise(resolver => {
    const el = _ov23('rt23-cancion', `<div class="rt23-hud"><div class="rt23-tit">🎧 Adivina la canción</div><div class="rt23-reloj">${segundos}</div></div>
      <div class="rt23-disco"><div class="rt23-yt"><div id="rt23yt"></div></div><div class="rt23-vinilo"><i></i></div><p class="rt23-estado">Cargando YouTube…</p><button class="rt23-btn oro suena" hidden>▶ ¡Que suene!</button></div>
      ${lados.map((pid, i) => `<div class="rt23-panel p${i}" style="--pc:${_col23(pid)}"><b>${_nom23(pid)}</b><button class="rt23-btn zumba" disabled>${persona[i] ? '🙋 ¡La sé!' : '🤖 IA'}</button><form class="rt23-form" hidden><input maxlength="60" autocomplete="off" placeholder="Nombre de la canción"><button class="rt23-btn oro" type="submit">OK</button></form><small class="rt23-msg"></small></div>`).join('')}`);
    const est = el.querySelector('.rt23-estado'), bSuena = el.querySelector('.suena'), reloj = el.querySelector('.rt23-reloj');
    const pan = [0, 1].map(i => el.querySelector('.p' + i)), zumb = pan.map(p => p.querySelector('.zumba')), forms = pan.map(p => p.querySelector('form')), msgs = pan.map(p => p.querySelector('.rt23-msg'));
    let player = null, cola = CANCIONES23.filter(s => !_usadas23.has(s.id)).sort(() => Math.random() - 0.5), song = null, empezo = false, t0 = 0, iv = 0, turno = -1, fuera = [false, false], acabado = false, iaT = [];
    if (cola.length < 4) { _usadas23.clear(); cola = CANCIONES23.slice().sort(() => Math.random() - 0.5); }
    const limpia = () => { clearInterval(iv); iaT.forEach(clearTimeout); try { player && player.destroy && player.destroy(); } catch (e) { } };
    el._fin = limpia;
    const fin = (g, txt) => {
      if (acabado) return; acabado = true; clearInterval(iv); iaT.forEach(clearTimeout);
      el.querySelector('.rt23-vinilo').classList.add('fuera');
      _sfx23(g === null ? 'tie' : 'victory');
      _resultado23(el, `<h3>${g === null ? 'Nadie la acierta' : `¡La acierta ${_who23(lados[g])}!`}</h3><p>Era <b>«${esc(song ? song.t : '')}»</b>${song ? ` · ${esc(song.a)}` : ''}</p>${txt ? `<p>${txt}</p>` : ''}`, true, v => { limpia(); resolver(v); }, g === null ? null : lados[g]);
    };
    const plan = async () => {   // sin YouTube: lo decide la mesa
      limpia(); _cerrarOv23();
      const v = await ui.reto({ titulo: 'Adivina la canción', emoji: '🎧', texto: `No se ha podido cargar YouTube (¿hay conexión?). Poned vosotros una canción muy conocida: ¿quién dice antes su nombre, ${_who(a)} o ${_who(b)}?`, opciones: [{ label: `${esc(shortName(a))}`, value: a }, { label: `${esc(shortName(b))}`, value: b }, { label: 'Ninguno', value: -1, cls: '' }] });
      resolver(v === -1 ? null : v);
    };
    const sigue = () => {
      song = cola.shift(); if (!song) { plan(); return; }
      if (player && player.loadVideoById) { try { player.loadVideoById({ videoId: song.id, startSeconds: song.s }); } catch (e) { sigue(); } }
    };
    const empieza = () => {
      if (empezo) return; empezo = true; _usadas23.add(song.id); t0 = performance.now(); est.textContent = '🎶 ¿Qué canción es?';
      zumb.forEach((z, i) => { z.disabled = !persona[i]; });
      // la IA: a veces la sabe (antes o después), a veces se lanza y falla
      lados.forEach((pid, i) => {
        if (persona[i]) return; const sabe = Math.random() < [0.35, 0.5, 0.65][RT23.nivel()];
        const cuando = sabe ? 5 + Math.random() * (segundos - 15) : 10 + Math.random() * (segundos - 14);
        if (sabe || Math.random() < 0.45) iaT.push(setTimeout(() => zumba(i, sabe ? song.t : (CANCIONES23[Math.floor(Math.random() * CANCIONES23.length)].t)), cuando * 1000));
      });
      iv = setInterval(() => { const q = segundos - (performance.now() - t0) / 1000; reloj.textContent = Math.max(0, Math.ceil(q)); if (q <= 0 && turno < 0) fin(null); }, 250);
    };
    const responde = (i, txt) => {
      forms[i].hidden = true; const ok = song && aciertaCancion23(txt, song);
      msgs[i].textContent = `«${txt}»: ${ok ? '¡correcto!' : 'no es esa'}`;
      if (ok) { fin(i); return; }
      _sfx23('tie'); fuera[i] = true; zumb[i].disabled = true; turno = -1;
      zumb.forEach((z, j) => { if (!fuera[j] && persona[j]) z.disabled = false; });
      if (fuera[0] && fuera[1]) fin(null, 'Los dos han fallado.');
    };
    const zumba = (i, iaTxt) => {
      if (acabado || turno >= 0 || fuera[i] || !empezo) return;
      turno = i; _sfx23('coin'); zumb.forEach(z => { z.disabled = true; }); msgs[i].textContent = '';
      if (iaTxt !== undefined) { msgs[i].textContent = '🤖 Pensando…'; iaT.push(setTimeout(() => responde(i, iaTxt), 1400)); return; }
      forms[i].hidden = false; const inp = forms[i].querySelector('input'); inp.value = ''; setTimeout(() => inp.focus(), 50);
      let q = 15; msgs[i].textContent = `Tienes ${q} s`;
      const ivr = setInterval(() => { if (turno !== i || acabado) { clearInterval(ivr); return; } q--; msgs[i].textContent = `Tienes ${q} s`; if (q <= 0) { clearInterval(ivr); responde(i, inp.value || '…'); } }, 1000);
      forms[i].onsubmit = ev => { ev.preventDefault(); clearInterval(ivr); responde(i, inp.value); };
    };
    zumb.forEach((z, i) => { if (persona[i]) z.onclick = () => zumba(i); });
    cargarYT23().then(ok => {
      if (!ok || !OV23.el || OV23.el !== el) { if (OV23.el === el) plan(); return; }
      song = cola.shift();
      try {
        player = new YT.Player('rt23yt', { width: 256, height: 200, videoId: song.id, playerVars: { start: song.s, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0 },
          events: {
            onReady: () => { est.textContent = 'Preparados…'; bSuena.hidden = false; },
            onError: () => { if (!empezo) sigue(); else fin(null, 'El vídeo ha dejado de sonar.'); },
            onStateChange: e => {
              if (e.data !== 1 || empezo) return;
              let tit = ''; try { tit = _nrm((player.getVideoData() || {}).title || ''); } catch (er) { }
              if (tit && !song.k.some(k => tit.includes(_nrm(k)))) { sigue(); return; }   // no es la canción que toca
              empieza();
            },
          } });
      } catch (e) { plan(); }
    });
    bSuena.onclick = () => { bSuena.hidden = true; est.textContent = 'Sonando…'; try { player.playVideo(); } catch (e) { plan(); } };
  });
}
window.cancion23 = cancion23;
