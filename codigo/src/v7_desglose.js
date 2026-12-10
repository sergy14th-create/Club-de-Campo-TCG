// ══════════════ v7 · LAS HABILIDADES SE VEN EN EL COMBATE ══════════════
// La fuerza de cada criatura se calcula paso a paso y cada paso dice de dónde sale: base impresa, habilidad
// (con su detalle: «3 fichas Ferlaner»), objeto, hechizo o instantánea. La ventana «Mano a mano» y el duelo
// en 3D cuentan desde la base y van sumando cada paso con su etiqueta.

const _fmtN = v => { const r = Math.round(v * 100) / 100; return r > 0 ? '+' + r : r < 0 ? '−' + Math.abs(r) : '±0'; };
const _CLASE_EF = { hab: 'hab', inst: 'inst', hech: 'hech' };

function desglose(pid, rival = null, ctx = null, side = null) {
  const p = G.players[pid], c = p && p.puesto;
  const out = { base: 0, pasos: [], final: 0 };
  if (!c) return out;
  let f = c.fuerza || 0; out.base = f;
  const paso = (txt, det, op, clase, fn) => { const antes = f; f = fn(f); out.pasos.push({ txt, det: det || '', op, clase, antes, despues: f }); };
  // La Ferfección: todas las criaturas valen 1 mientras no ataque
  if (G.ferfeccion && G.players[G.ferfeccion.pid] && G.players[G.ferfeccion.pid].puesto && G.players[G.ferfeccion.pid].puesto.uid === G.ferfeccion.uid) {
    if (f !== 1) paso('La Ferfección', 'todas las criaturas valen 1', '= 1', 'hab', () => 1);
    out.final = 1; return out;
  }
  const habOn = !c._charry && !(ctx && side && ctx._noHab && ctx._noHab[side]);
  const H = habOn && HABS[habId(c)];
  if (c._fijo !== undefined && c._fijo !== null && c._fijo !== f) paso(c._fijoDe || 'Nuevo valor', '', '= ' + c._fijo, 'hab', () => c._fijo);
  if (H && H.mulBase) { const m = H.mulBase(c, pid, rival); if (m !== 1) paso(c.name, H.mulTxt ? H.mulTxt(c, pid, m) : '', '×' + m, 'hab', x => x * m); }
  // sumas y restas que se quedan en la criatura (Vendemotos, Juglandrews, Barvel, El Zurdo, Fusión…)
  let resto = c.mod || 0;
  for (const m of (c._mods || [])) { if (!m.v) continue; resto -= m.v; paso(m.n, m.d, _fmtN(m.v), 'hech', x => x + m.v); }
  if (Math.abs(resto) > 1e-9) { const r = resto; paso('Otros efectos', '', _fmtN(r), 'otro', x => x + r); }
  for (const o of objetosVivos(pid)) {
    const v = o._valor !== undefined ? o._valor : (o.mod || 0);
    if (v) paso(o.name, o._valor !== undefined ? 'según los tatuajes' : 'objeto', _fmtN(v), 'obj', x => x + v);
  }
  if (c.combateMod) { const v = c.combateMod; paso('Combate', '', _fmtN(v), 'otro', x => x + v); }
  if (H && H.pasiva) { const v = H.pasiva(c, pid, rival, ctx) || 0; if (v) paso(c.name, H.pasivaTxt ? H.pasivaTxt(c, pid, rival, v) : 'habilidad', _fmtN(v), 'hab', x => x + v); }
  for (const o of objetosVivos(pid)) {
    const k = o.especial === 'div2' ? 0.5 : o.especial === 'mult_div2' ? (o._factor || 1) : 1;
    if (k !== 1) paso(o.name, 'objeto', k < 1 ? '÷' + Math.round(1 / k) : '×' + k, 'obj', x => x * k);
  }
  // efectos del combate en el mismo orden en que se aplican: primero los «=», luego los «×» y al final los «+»
  if (ctx && side && ctx._eval) {
    const ef = (ctx.efectos || []).filter(e => e.side === side && !(e.fuente === 'hab' && ctx._noHab && ctx._noHab[e.origen || e.side]));
    const sets = ef.filter(e => e.kind === 'set');
    if (sets.length) { const e = sets[sets.length - 1]; paso(e.nombre, e.det, '= ' + e.v, _CLASE_EF[e.fuente] || 'otro', () => e.v); }
    ef.filter(e => e.kind === 'mult').forEach(e => paso(e.nombre, e.det, '×' + e.v, _CLASE_EF[e.fuente] || 'otro', x => x * e.v));
    ef.filter(e => e.kind === 'add').forEach(e => paso(e.nombre, e.det, _fmtN(e.v), _CLASE_EF[e.fuente] || 'otro', x => x + e.v));
  }
  out.final = Math.max(0, Math.floor(f));
  return out;
}
window.desglose = desglose;
// la fuerza de siempre sale ahora del desglose: así lo que se enseña y lo que cuenta son siempre lo mismo
fzEf = function (pid, rival = null, ctx = null, side = null) { return desglose(pid, rival, ctx, side).final; };
window.fzEf = fzEf;

// ── Textos de detalle de las habilidades siempre activas ──
(function () {
  const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const T = {
    padre: (c, pid, r, v) => pl(v, 'ficha Ferlaner', 'fichas Ferlaner'),
    columbus: (c, pid, r, v) => pl(v, 'ficha de trato', 'fichas de trato'),
    viryenia: (c, pid, r, v) => pl(v, 'trato cerrado', 'tratos cerrados'),
    pacense: (c, pid, r, v) => pl(v, 'criatura 💧 en juego', 'criaturas 💧 en juego'),
    lidionton: (c, pid, r, v) => pl(v, 'criatura 💧 o ☠ en juego', 'criaturas 💧 o ☠ en juego'),
    lela: () => 'Lele de Personaje', badpowell: () => 'Naiara o Laura de Personaje', elvira_leg: () => 'Elvira de Personaje',
    sddt: () => 'Álex o Sergy de Personaje', espa_baja: () => 'Lele de Personaje', imperio: () => 'Beto de Personaje',
    javihg: () => `Fase ${ROMAN[G.phase] || G.phase}`, betinho: () => 'objetos de la criatura rival',
    perlita_l: (c, pid, r) => [r && esDe(r, 'Legendaria') ? 'contra una legendaria' : '', tienePersonaje(pid, 'Alex') ? 'Álex de Personaje' : ''].filter(Boolean).join(' y '),
    incomb: () => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][new Date().getMonth()],
  };
  for (const k in T) if (HABS[k]) HABS[k].pasivaTxt = T[k];
  ['ghost_driver', 'femme_fatale', 'von_hof', 'marine', 'batanas', 'elias', 'alba_caves', 'pinto_loco', 'aristoclaudio', 'oleada'].forEach(k => {
    if (HABS[k]) HABS[k].pasivaTxt = (c, pid, r, v) => `${v > 0 ? 'ventaja' : 'desventaja'} contra ${r ? (SIMBOLO[tiposDe(r)[0]] || '') + ' ' + tiposDe(r)[0] : 'el rival'}`;
  });
  ['plaza_mayor', 'plaza_menor'].forEach(k => { if (HABS[k]) HABS[k].mulTxt = (c, pid, m) => m >= 3 ? 'la otra Plaza está en juego o en tu mano' : 'un Plaza de Personaje'; });

  // Neo Nàjerayx: al combatir decides cuántas cartas descartas; cada una suma +1 en ese combate
  HABS.neo = {
    modo: 'combate', roles: ['a', 'b'], etiqueta: 'Descartar para sumar', alCombatir: true,
    disponible: (c, pid) => G.players[pid].hand.some(x => x.tipo_carta !== 'corrupta'),
    async usar(c, pid, ctx, side) {
      const mano = G.players[pid].hand.filter(x => x.tipo_carta !== 'corrupta');
      const n = await ui.numero({ kick: 'Neo Nàjerayx', titulo: `${shortName(pid)}, ¿cuántas cartas descartas?`, emoji: '🕶️', texto: `Neo (${fzEf(pid)}) se enfrenta a ${esc(((G.players[side === 'a' ? ctx.def : ctx.atk] || {}).puesto || {}).name || 'su rival')}. Cada carta que descartes de tu mano le suma +1 en este combate. Con 0 no descartas ninguna.`, min: 0, max: mano.length });
      if (!n) return false;
      const ids = n >= mano.length ? mano.map(x => x.uid) : await ui.cartas({ kick: 'Neo Nàjerayx', titulo: `Elige ${n === 1 ? 'la carta' : `las ${n} cartas`} que descartas`, emoji: '🕶️', cartas: mano, n });
      if (!ids || !ids.length) return false;
      ids.forEach(u => { const x = sacarDeMano(pid, u); if (x) aCementerio(x); });
      _ef(ctx, side, 'add', ids.length, 'Neo Nàjerayx', `${ids.length} carta${ids.length > 1 ? 's' : ''} descartada${ids.length > 1 ? 's' : ''}`);
      FX6.magia(FX6.puesto(pid), 0x7fffd0); addLog(`🕶️ Neo Nàjerayx: ${pName(pid)} descarta ${ids.length} y suma +${ids.length}`, 'hab'); return true;
    }
  };
  // las que cambian la fuerza con una tirada también se pueden usar en mitad del combate (además de en tu turno)
  ['zurdo_leg', 'supernenas', 'osmane'].forEach(k => { if (HABS[k]) { HABS[k].modo = 'ambos'; HABS[k].roles = ['a', 'b']; } });
  // habilidades que son solo una decisión del dueño: la app se la pregunta al abrir el combate
  ['chica_fuego', 'barvel', 'florentino'].forEach(k => { if (HABS[k]) HABS[k].alCombatir = true; });
})();

// ── Ventana «Mano a mano» con el desglose animado ──
const _CLS_PASO = { hab: 'Habilidad', obj: 'Objeto', hech: 'Hechizo', inst: 'Instantánea', otro: '' };
function _pasoHTML(s, i) {
  const neg = /^[−÷]/.test(s.op) || (s.op.startsWith('=') && s.despues < s.antes);
  return `<li class="ps ${s.clase}${neg ? ' neg' : ''}" data-i="${i}"><b>${esc(s.op)}</b><span>${esc(s.txt)}${s.det ? `<small>${esc(s.det)}</small>` : ''}</span></li>`;
}
function _claveDesglose(D) { return D.pasos.map(s => s.txt + '|' + s.op); }
showCombateModal = function () {
  const ctx = G.combate;
  if (!ctx || !G.players[ctx.atk].puesto || !G.players[ctx.def].puesto) { closePoster(); if (ctx) finCombate('nada'); return; }
  // primero, las habilidades que solo dependen de una decisión del dueño (Neo, Barvel…): así el desglose ya las incluye
  if (!ctx._preguntado) {
    ctx._preguntado = true;
    if (_hayPreguntas(ctx)) { ctx._enPreguntas = true; closePoster(); _preguntasAlCombatir(ctx).finally(() => { ctx._enPreguntas = false; if (G.combate === ctx) showCombateModal(); }); return; }
  }
  if (ctx._enPreguntas) return;
  const A = G.players[ctx.atk].puesto, B = G.players[ctx.def].puesto, ev = evaluarCombate(ctx);
  const D = { a: desglose(ctx.atk, B, ctx, 'a'), b: desglose(ctx.def, A, ctx, 'b') };
  const pre = resultadoBase(ctx, ev);
  const verdict = ev.anula ? 'El ataque queda anulado' : ev.directo ? 'La criatura del defensor vuelve a su mano: ataque directo' : pre === 'a' ? `Gana ${esc(A.name)}` : pre === 'b' ? `${esc(B.name)} resiste` : 'Empate: nadie cae';
  const otras = s => ev.lineas.filter(l => l.s === s && !['add', 'mult', 'set'].includes(l.k)).map(l => `<div class="cb-mod">${esc(l.txt)}</div>`).join('');
  const visto = ctx._visto || (ctx._visto = { a: [], b: [] });
  const fighter = (c, pid, side) => {
    const d = D[side], vistos = visto[side], claves = _claveDesglose(d);
    let k = 0; while (k < claves.length && k < vistos.length && claves[k] === vistos[k]) k++;   // pasos ya enseñados
    const ini = k ? d.pasos[k - 1].despues : d.base;
    return `<div class="f"><div class="face" data-face="${side}"><div class="pops"></div></div>
      <div class="nm">${esc(c.name)}</div><div class="who">${esc(shortName(pid))}, con ${G.personajesAsign[pid].emoji} ${esc(G.personajesAsign[pid].name)}</div>
      <div class="fzbox"><span class="fz" data-fz="${side}" data-desde="${k}" style="color:${PC[pid % 8]}">${Math.max(0, Math.floor(ini))}</span>
        ${d.pasos.length ? `<span class="fzb">base ${d.base}</span>` : ''}</div>
      <div class="ty" style="--tc:${TYPE_INK[tiposDe(c)[0]] || '#555'}">${tiposDe(c).map(t => (SIMBOLO[t] || '') + ' ' + t).join(' / ')}</div>
      ${d.pasos.length ? `<ol class="pasos">${d.pasos.map((s, i) => _pasoHTML(s, i).replace('class="ps ', `class="ps ${i < k ? 'on ' : ''}`)).join('')}</ol>` : ''}
      ${c.hab ? `<div class="hab${habUsable(c) && !ev.noHab[side] ? '' : ' off'}"><b>${esc(habModoTxt(c))}</b> · ${esc(c.hab.desc || '')}</div>` : ''}
      ${otras(side)}<div class="cb-btns">${_botonesHab(ctx, side)}</div></div>`;
  };
  openPoster(`<div class="pk">Ronda ${G.round}, fase ${ROMAN[G.phase]}</div><h2 style="font-size:40px;color:var(--almagre)">Mano a mano</h2>
    ${ev.fa === ev.fb && !ev.anula && !ev.ganador ? `<p class="pnote" style="margin-top:-6px">Misma fuerza: decide la Rueda de los 5 tipos</p>` : ''}
    <div class="duel">${fighter(A, ctx.atk, 'a')}<div class="vs">vs</div>${fighter(B, ctx.def, 'b')}</div>
    <div class="verdict">${verdict}</div>
    ${_botonesInst(ctx)}
    <button class="btn danger big" onclick="confirmarCombate()">${ic('swords')}¡Al combate!</button>
    <p class="pnote" style="margin:10px 0 0">Al terminar el combate pasa el turno.</p>`);
  [['a', A], ['b', B]].forEach(([k, c]) => { const el = document.querySelector(`#modal [data-face="${k}"]`), cv = faceCanvas(c); if (el && cv) el.insertBefore(cv, el.firstChild); });
  ['a', 'b'].forEach(s => { _animarDesglose(s, D[s]); visto[s] = _claveDesglose(D[s]); });
};
window.showCombateModal = showCombateModal;

// cuenta desde el último valor enseñado y enciende cada paso con su globo sobre la carta
function _animarDesglose(side, d) {
  const num = document.querySelector(`#modal [data-fz="${side}"]`); if (!num) return;
  const caja = document.querySelectorAll('#modal .duel > .f')[side === 'a' ? 0 : 1];
  const desde = +num.dataset.desde || 0, lis = caja ? caja.querySelectorAll('.ps') : [];
  const pops = document.querySelector(`#modal [data-face="${side}"] .pops`);
  if (desde >= d.pasos.length) { num.textContent = d.final; return; }
  const rapido = typeof REDUCED_MOTION !== 'undefined' && REDUCED_MOTION;
  const PAUSA = rapido ? 160 : 520, DUR = rapido ? 120 : 380;
  let i = desde;
  const sig = () => {
    if (!document.body.contains(num)) return;
    if (i >= d.pasos.length) { num.textContent = d.final; num.classList.add('fin'); return; }
    const s = d.pasos[i], li = lis[i];
    if (li) li.classList.add('on');
    if (pops) { pops.querySelectorAll('.pop').forEach(o => o.classList.add('viejo')); const g = document.createElement('div'); g.className = 'pop ' + s.clase + (/^[−÷]/.test(s.op) ? ' neg' : ''); g.innerHTML = `<b>${esc(s.op)}</b><span>${esc(s.txt)}</span>`; pops.appendChild(g); setTimeout(() => g.remove(), 1600); }
    num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick');
    try { const so = s.clase === 'obj' ? sfx.clink : s.clase === 'hab' ? sfx.coin : (sfx.tick || sfx.clink); if (so) so.call(sfx); } catch (e) { }
    const a = Math.max(0, Math.floor(s.antes)), b = Math.max(0, Math.floor(s.despues)), t0 = performance.now();
    const paso = now => { const k = Math.min(1, (now - t0) / DUR); num.textContent = Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
    i++; setTimeout(sig, PAUSA);
  };
  num.textContent = Math.max(0, Math.floor(desde ? d.pasos[desde - 1].despues : d.base));
  setTimeout(sig, rapido ? 60 : 420);
}

function _preguntaLado(ctx, side) {
  const pid = side === 'a' ? ctx.atk : ctx.def, c = G.players[pid] && G.players[pid].puesto, H = c && HABS[habId(c)];
  if (!H || !H.alCombatir || !(H.roles || ['a', 'b']).includes(side) || typeof H.usar !== 'function') return false;
  const ev = evaluarCombate(ctx);
  return habUsable(c) && !ev.noHab[side] && (!H.disponible || H.disponible(c, pid, ctx));
}
function _hayPreguntas(ctx) { return _preguntaLado(ctx, 'a') || _preguntaLado(ctx, 'b'); }
async function _preguntasAlCombatir(ctx) {
  for (const side of ['a', 'b']) {
    if (G.combate !== ctx) return;
    if (_preguntaLado(ctx, side)) await usarHabCombate(side);
  }
}

// ── El duelo en 3D: cuenta hasta la base y va sumando las habilidades antes del choque ──
showVSCombate = (function (orig) {
  return function (atk, def, fa, fd, res, onDone) {
    orig.apply(this, arguments);
    BATTLE.pz = null;
    try {
      if (!BATTLE.on) return;
      const ctx = G.combate, aPid = _ownerOf(atk), dPid = def ? _ownerOf(def) : -1;
      const da = aPid >= 0 ? desglose(aPid, def || null, ctx && ctx.atk === aPid ? ctx : null, ctx && ctx.atk === aPid ? 'a' : null) : null;
      const db = def && dPid >= 0 ? desglose(dPid, atk, ctx && ctx.def === dPid ? ctx : null, ctx && ctx.def === dPid ? 'b' : null) : null;
      // solo si cuadra con lo que se va a resolver
      const ok = da && da.final === fa && (!def || (db && db.final === fd));
      const n = Math.max(da ? da.pasos.length : 0, db ? db.pasos.length : 0);
      const el = document.getElementById('battle');
      el.querySelectorAll('.bt-pasos').forEach(x => x.remove());
      if (!ok || !n) return;
      [['a', da], ['b', db]].forEach(([s, d]) => { const lab = el.querySelector(`[data-s="${s}"]`); if (lab && d) { const box = document.createElement('div'); box.className = 'bt-pasos'; lab.appendChild(box); } });
      BATTLE.pz = { d: { a: da, b: db }, n, k: -1, t: 0, fin: false };
    } catch (e) { console.error(e); BATTLE.pz = null; }
  };
})(showVSCombate);
window.showVSCombate = showVSCombate;

_battleUpdate = (function (orig) {
  const PASO = 0.8;
  return function (dt) {
    const B0 = BATTLE, P = B0.pz;
    if (!B0.on || !P) return orig(dt);
    const el = document.getElementById('battle');
    if (!P.fin && B0.t >= 1.5) {
      orig(0);   // escena quieta mientras se suman
      P.t += dt * FX_SPEED * (REDUCED_MOTION ? 2.2 : 1);
      const k = Math.floor(P.t / PASO);
      if (k !== P.k && k < P.n) { P.k = k; _btPaso(el, k); }
      for (const s of ['a', 'b']) {
        const d = P.d[s], st = d && d.pasos[Math.min(P.k, d.pasos.length - 1)]; if (!st || P.k < 0) continue;
        const loc = Math.min(1, (P.t - Math.min(P.k, d.pasos.length - 1) * PASO) / 0.45), a = Math.max(0, Math.floor(st.antes)), b = Math.max(0, Math.floor(st.despues));
        const lab = el.querySelector(`[data-s="${s}"] .n`); if (lab) lab.textContent = P.k < d.pasos.length ? Math.round(a + (b - a) * loc) : d.final;
      }
      if (P.t >= P.n * PASO + 0.35) P.fin = true;
      return;
    }
    orig(dt);
    if (!P.fin) {   // durante la entrada la cuenta llega solo hasta la base
      const cnt = Math.max(0, Math.min(1, (B0.t - 0.9) / 0.6));
      for (const s of ['a', 'b']) { const d = P.d[s], lab = d && el.querySelector(`[data-s="${s}"] .n`); if (lab) lab.textContent = Math.round(d.base * cnt); }
    }
  };
})(_battleUpdate);

function _btPaso(el, k) {
  for (const s of ['a', 'b']) {
    const d = BATTLE.pz.d[s], st = d && d.pasos[k]; if (!st) continue;
    const box = el.querySelector(`[data-s="${s}"] .bt-pasos`);
    if (box) { const x = document.createElement('div'); x.className = 'bt-paso ' + st.clase + (/^[−÷]/.test(st.op) ? ' neg' : ''); x.innerHTML = `<b>${esc(st.op)}</b> ${esc(st.txt)}${st.det ? ` <small>${esc(st.det)}</small>` : ''}`; box.appendChild(x); }
    const F = s === 'a' ? BATTLE.A : BATTLE.B;
    if (F && F.m) {
      const col = { hab: [0xffd25a, 0xfff1c0], obj: [0x8fd06a, 0xe8ffd0], hech: [0xff7ac8, 0xffd0ee], inst: [0xb08aff, 0xe8dcff] }[st.clase] || [0xffffff];
      const neg = /^[−÷]/.test(st.op);
      fxBurst(F.m.position.clone(), { n: 46, colors: neg ? [0xff5a4a, 0x8a1a12] : col, speed: 1.4, up: neg ? -0.4 : 1.6, gravity: neg ? -2 : -0.6, drag: 1.2, life: 0.9, size: 0.07 });
      fxRing(F.m.position.clone(), neg ? 0xff5a4a : col[0], 0.9, 0.5, 0.05, true);
    }
    const lab = el.querySelector(`[data-s="${s}"] .n`); if (lab) { lab.classList.remove('tick'); void lab.offsetWidth; lab.classList.add('tick'); }
  }
  try { sfx.coin(); } catch (e) { }
}

// mientras se pregunta a los dueños (Neo, Barvel…) no se puede lanzar el combate
confirmarCombate = (function (orig) { return function () { if (G.combate && G.combate._enPreguntas) return Promise.resolve(); return orig.apply(this, arguments); }; })(confirmarCombate);
window.confirmarCombate = confirmarCombate;
