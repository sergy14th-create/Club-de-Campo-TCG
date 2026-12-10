// Bot de pruebas: juega turnos legales al azar (semilla propia, no toca gRnd) usando las mismas funciones que la interfaz.
window.runBot = async function (turns, botSeed, opts = {}) {
  const brnd = _mkRnd(botSeed >>> 0);
  const pick = a => a[Math.floor(brnd() * a.length)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const stats = { _fl: 0, turns: 0, steps: 0, attacks: 0, battles: 0, modals: 0, plays: 0, spells: 0, stuck: 0, modalTexts: [] };
  let lastKey = '', same = 0, atkKey = '', lastTurnKey = '';
  const visible = el => !!(el && el.offsetParent);
  for (let guard = 0; guard < turns * 60 && stats.turns < turns; guard++) {
    await sleep(opts.tick || 40);
    stats.steps++;
    if (!G || !G.players || G.finished) break;
    { const k = G.round + ':' + G.turn; if (k !== lastTurnKey) { if (lastTurnKey) stats.turns++; lastTurnKey = k; } }
    if (stats.turns >= turns) break;
    if (BATTLE.on) { _battleEnd(true); stats.battles++; continue; }
    if (window._botErr) { stats.err = window._botErr; }
    const ov = document.querySelector('#overlay.show');
    if (ov) {
      const btns = [...ov.querySelectorAll('#modal button:not([disabled]), #modal .rival-card-pick')].filter(visible);
      const inputs = [...ov.querySelectorAll('#modal input[type=text]')].filter(visible);
      inputs.forEach((x, i) => { if (!x.value) x.value = 'palabra' + Math.floor(brnd() * 5); });
      const checks = [...ov.querySelectorAll('#modal input[type=checkbox]')].filter(visible);
      if (checks.length && !checks.some(c => c.checked)) { const pool = checks.slice(); for (let q = 0; q < 2 && pool.length; q++) pool.splice(Math.floor(brnd() * pool.length), 1)[0].checked = true; }
      [...ov.querySelectorAll('#modal select')].forEach(sel => { if (sel.options.length) sel.selectedIndex = Math.floor(brnd() * sel.options.length); });
      const sig = (document.querySelector('#modal')?.innerText || '').slice(0, 200);
      if (sig === stats._sig) stats._rep = (stats._rep || 0) + 1; else { stats._sig = sig; stats._rep = 0; }
      if (stats._rep > 15) { const c = btns.find(b => /cancel|cerrar|volver/i.test(b.textContent)); stats.gaveUp = (stats.gaveUp || 0) + 1; stats._rep = 0; if (c) c.click(); else closePoster(); continue; }
      let cand = btns.filter(b => !/cancel|cerrar|volver|no,? gracias/i.test(b.textContent));
      if (!cand.length) cand = btns;
      if (!cand.length) { closePoster(); continue; }
      const b = pick(cand); stats.modals++;
      const mt = (document.querySelector('#modal h2')?.textContent || '').trim() + ' | ' + (document.querySelector('#modal')?.innerText || '').replace(/\s+/g,' ').slice(0,160) + ' → ' + b.textContent.trim().slice(0, 30);
      (stats.lastModals = stats.lastModals || []).push(mt); if (stats.lastModals.length > 6) stats.lastModals.shift();
      if (stats.modalTexts.length < 40) stats.modalTexts.push((document.querySelector('#modal h2')?.textContent || '').trim() + ' → ' + b.textContent.trim().slice(0, 30));
      b.click(); continue;
    }
    if (G._flujo) { if (++stats._fl > 200) { stats.flujoAtascado = (stats.flujoAtascado || 0) + 1; G._flujo = false; stats._fl = 0; } continue; } stats._fl = 0;
    const pid = G.turn, p = G.players[pid];
    // v6: habilidades, objetos, instantáneas y patata
    if (opts.v6) {
      const ab = document.getElementById('ab');
      const hb = ab && [...ab.querySelectorAll('button:not([disabled])')].find(b => /usarHabTurno/.test(b.getAttribute('onclick') || ''));
      if (hb && brnd() < 0.35) { stats.habs = (stats.habs || 0) + 1; hb.click(); continue; }
      if (!G.prepCerrada && canEquipObj() && brnd() < 0.3) { const o = p.hand.find(c => c.tipo_carta === 'objeto'); if (o) { selUID = o.uid; G.selected = o.uid; playCardBanca(); stats.objs = (stats.objs || 0) + 1; continue; } }
      if (brnd() < 0.12) { const i = p.hand.find(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect]); if (i) { jugarInstantanea(pid, i.uid); stats.insts = (stats.insts || 0) + 1; continue; } }
      if (brnd() < 0.05) { const r = rivalesDe(pid).find(i => G.players[i].hand.some(c => c.tipo_carta === 'instantanea' && !_SOLO_RESPUESTA[c.effect])); if (r !== undefined) { panelInstantaneas(r); stats.instsFuera = (stats.instsFuera || 0) + 1; continue; } }
      if (G.patata && brnd() < 0.08) { pasaLaPolicia(); stats.policia = (stats.policia || 0) + 1; continue; }
      if (G.patata && G.patata.pid === pid && brnd() < 0.3) { pasarPatata(); continue; }
      if (p.puesto && p.puesto._charry !== undefined && p.tratos >= 2 && brnd() < 0.5) { librarseCharry(); continue; }
      if (p.puesto && p.puesto._recaida && brnd() < 0.3) { librarseRecaida(); continue; }
    }
    const key = JSON.stringify([G.turn, G.round, G.robado, G.discardMode, G.attackMode, p.hand.length, !!p.puesto]);
    if (key === lastKey) { if (++same > 25) { stats.stuck++; same = 0; G.attackMode = false; G.discardMode = false; G.robado = true; endTurn(); } } else { same = 0; lastKey = key; }
    if (G.discardMode) { const c = pick(p.hand.filter(c => c.tipo_carta !== 'corrupta')); if (c) doDiscard(c.uid); else G.discardMode = false; continue; }
    if (G.attackMode) { const t = getTargets(pid); if (t.length) { stats.attacks++; attackTarget(pick(t)); } else cancelAttack(); continue; }
    // preparación: si no hay criatura en el puesto, intenta poner una
    if (!G.prepCerrada && !p.puesto) {
      const cr = p.hand.filter(c => ['criatura', 'legendaria', 'jose'].includes(c.tipo_carta));
      if (cr.length && brnd() < 0.85) { const c = pick(cr); selUID = c.uid; G.selected = c.uid; playCardBanca(); stats.plays++; continue; }
    }
    if (!G.robado) { doRobar(); continue; }
    if (opts.spells && G.hechizoCount < 1 && brnd() < 0.25) {
      const hs = p.hand.filter(c => c.tipo_carta === 'hechizo'); const h = hs[Math.floor(brnd() * hs.length)];
      if (h) { selUID = h.uid; G.selected = h.uid; playHechizo(); stats.spells++; (stats.hechizos = stats.hechizos || {})[h.name] = 1; continue; }
    }
    const tk = G.round + ':' + pid, canAtk = p.puesto && !isTregua() && atkKey !== tk;
    if (canAtk && brnd() < 0.7) { atkKey = tk; doAtacar(); continue; }
    atkKey = tk;
    endTurn();
  }
  return stats;
};
window.stateHash = function () {
  const s = JSON.stringify(G, (k, v) => (k === 'logs' || k.startsWith('_fx') || k === '_atkDone') ? undefined : v);
  let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16) + ':' + s.length;
};
