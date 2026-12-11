// ══════════════ v23 · EL CHAT CUENTA: HALAGOS, RISAS, TACOS Y RESPUESTAS ══════════════
// Las frases rápidas (💬) se apuntan en la partida (G._chat) y algunas cartas las miran:
// · Ignacio VI de Extremadura: doble daño si alguien le ha HALAGADO por el chat (los halagos se dirigen a alguien).
// · El Ahijado: cada vez que su dueño suelta unas RISAS, un emoji gracioso o un CHISTE, pierde un punto (mínimo 1).
// · Humor negro: se usa contra quien haya CONTESTADO a algo tuyo en el chat (poco después).
// · Malhablado/a: se usa contra quien haya soltado un TACO por el chat. Hay un paquete nuevo de tacos para desbloquear.
// En el modo de un solo dispositivo, en el chat se elige quién habla. Contra la IA, el ordenador también halaga,
// se ríe y suelta algún taco, para que estas cartas se puedan usar.

FRASES.halagos = { nombre: 'Halagos', gratis: true, halagos: true, frases: ['¡Qué crack eres!', 'Juegas de lujo', 'Qué arte tienes', 'Me encanta cómo juegas', 'Eres lo más', 'Hoy estás guapísim@', 'Qué estilazo', '😍', '👑'] };
FRASES.risas = { nombre: 'Risas y chistes', gratis: true, frases: ['Jajajaja', 'Me meo 😂', 'Qué risa', 'Eres un payaso 🤡', '¿Qué le dice un pez a otro? Nada', '¿Cuál es el café más peligroso? El ex-preso', '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!', '¿Por qué el libro de mates está triste? Tiene muchos problemas'] };
FRASES.tacos = { nombre: 'Tacos', precio: 250, cond: [C9.ia(3)], frases: ['¡Joder!', '¡Mierda!', 'Gilipollas', 'Cabrón', 'Estúpido', '¡Hostia!', '¡Coño ya!', 'Capullo', 'Imbécil', '¡Me cago en todo!', '¡Qué puta suerte!', 'Tontopollas'] };
['halagos', 'risas', 'tacos'].forEach(k => {
  const f = FRASES[k], x = { id: 'fr_' + k, tipo: 'frases', ref: k, nombre: f.nombre, desc: f.frases.slice(0, 4).join(' · ').replace(/@/g, 'o/a') + '…', gratis: !!f.gratis, precio: f.precio, cond: f.cond };
  if (!PREMIO[x.id]) { PREMIOS.push(x); PREMIO[x.id] = x; }
});

// ── Qué es cada mensaje ──
const _TACO_RE23 = /(joder|mierda|gilipoll|cabr[oó]n|est[uú]pid|hostia|co[nñ]o|capull|imb[eé]cil|puta|me cago|tontopoll)/i;
const _RISA_RE23 = /((ja){2,}|j[ae]j[ae]j|😂|🤣|😆|😹|😜|🤪|🤡|😝|me meo|qu[eé] risa)/i;
function tipoFrase23(txt) {
  const t = String(txt || '');
  if (FRASES.tacos.frases.includes(t) || _TACO_RE23.test(t)) return 'taco';
  if (FRASES.risas.frases.includes(t) && /\?/.test(t)) return 'chiste';
  if (_RISA_RE23.test(t) || FRASES.risas.frases.includes(t)) return 'risa';
  return '';
}
const _conGenero23 = (txt, para) => String(txt).replace(/@/g, para !== undefined && para !== null && esChica23(para) ? 'a' : 'o');
window.tipoFrase23 = tipoFrase23;

// ── Apuntar cada mensaje y aplicar lo que toque ──
function registrarChat23(pid, txt, para) {
  if (!_hayPartida()) return;
  const k = para !== undefined && para !== null ? 'halago' : tipoFrase23(txt);
  G._chat = (G._chat || []).slice(-59); G._chat.push({ p: pid, x: String(txt).slice(0, 80), a: para === undefined ? null : para, t: Date.now(), k });
  if (k === 'halago' && G.players[para]) { G.players[para]._halagos = (G.players[para]._halagos || 0) + 1; addLog(`💐 ${pName(pid)} le dice a ${pName(para)}: «${txt}»`, 'hab'); }
  if (k === 'taco') addLog(`🤬 ${pName(pid)} suelta un taco por el chat: «${txt}»`);
  if (k === 'risa' || k === 'chiste') ahijadoSeRie23(pid, txt);
}
function ahijadoSeRie23(pid, txt) {
  const c = G.players[pid] && G.players[pid].puesto; if (!c || habId(c) !== 'ahijado') return;
  if ((c.fuerza || 0) + (c.mod || 0) <= 1) { addLog('🍾 El Ahijado ya no puede bajar más: se queda en 1', 'hab'); return; }
  sumarMod(c, -1, 'El Ahijado', 'se ha reído por el chat'); try { FX6.fiesta(FX6.puesto(pid)); } catch (e) { }
  addLog(`🍾 El Ahijado: ${pName(pid)} se ríe por el chat («${txt}») y su carta pierde un punto → ${fzEf(pid)}`, 'hab'); try { render(); } catch (e) { }
}
M10.decir = (o => function (pid, txt, extra) {
  if (!_hayPartida() || pid === undefined || pid === null || !G.players[pid]) return;
  const para = extra && extra.para !== undefined ? extra.para : null;
  const t = _conGenero23(txt, para);
  o.call(this, pid, para !== null ? `@${shortName(para)} ${t}` : t);
  registrarChat23(pid, t, para);
})(M10.decir);
window.registrarChat23 = registrarChat23;

// Quién contestó a algo tuyo (un mensaje de otro poco después del tuyo) en los últimos minutos
function contestaronA23(pid, { ventana = 5 * 60000, tras = 45000 } = {}) {
  const L = G._chat || [], ahora = Date.now(), s = new Set();
  L.forEach((m, i) => { if (m.p !== pid || ahora - m.t > ventana) return; for (let j = i + 1; j < L.length; j++) { const r = L[j]; if (r.t - m.t > tras) break; if (r.p !== pid) s.add(r.p); } });
  return [...s];
}
// Quién ha soltado un taco por el chat en los últimos minutos
function tacosRecientes23(excl, ventana = 3 * 60000) { const ahora = Date.now(); return [...new Set((G._chat || []).filter(m => m.k === 'taco' && m.p !== excl && ahora - m.t <= ventana).map(m => m.p))]; }
Object.assign(window, { contestaronA23, tacosRecientes23 });

// ── El panel del chat: quién habla (un solo dispositivo) y a quién va el halago ──
M10.yo = () => (G && G.modo === 'ia' && G.humano >= 0) ? G.humano : (G && G.players && M10._habla !== undefined && M10._habla !== null && G.players[M10._habla] ? M10._habla : (G ? G.turn : 0));
M10.chat = (o => function () {
  const abierto = this.abierto; o.apply(this, arguments); if (abierto || !this.abierto) return;
  const p = document.getElementById('m10chatp'); if (!p) return;
  if (!(G && G.modo === 'ia')) {
    const yo = M10.yo();
    p.querySelector('.m10-chead').insertAdjacentHTML('afterend', `<div class="m23-habla"><small>Habla:</small>${G.players.map((_, i) => `<button data-h="${i}" class="${i === yo ? 'on' : ''}" style="--pc:${PC[i % 8]}">${esc(shortName(i))}</button>`).join('')}</div>`);
    p.querySelectorAll('.m23-habla button').forEach(b => b.onclick = ev => { ev.stopPropagation(); M10._habla = +b.dataset.h; p.querySelectorAll('.m23-habla button').forEach(x => x.classList.toggle('on', x === b)); });
  }
  p.querySelectorAll('button[data-t]').forEach(b => {
    const t = b.dataset.t;
    if (t.includes('@')) b.textContent = t.replace(/@/g, 'o/a');
    if (!FRASES.halagos.frases.includes(t)) return;
    b.classList.add('m23-halago');
    b.onclick = ev => {
      ev.stopPropagation(); const yo = M10.yo();
      const caja = document.createElement('div'); caja.className = 'm23-para';
      caja.innerHTML = `<p>¿A quién le dices «${esc(t.replace(/@/g, 'o/a'))}»?</p><div>${rivalesDe(yo).map(i => `<button data-p="${i}" style="--pc:${PC[i % 8]}">${esc(shortName(i))}</button>`).join('')}</div><button class="m23-volver">Volver</button>`;
      p.appendChild(caja);
      caja.querySelectorAll('button[data-p]').forEach(x => x.onclick = e2 => { e2.stopPropagation(); const para = +x.dataset.p; M10.decir(yo, t, { para }); M10.cerrarChat(); M10.respondeIA(t, { para }); });
      caja.querySelector('.m23-volver').onclick = e2 => { e2.stopPropagation(); caja.remove(); };
    };
  });
})(M10.chat);

// ── La IA también halaga, se ríe y suelta tacos ──
const _al23 = a => a[Math.floor(Math.random() * a.length)];
const _iaRivales23 = () => G.players.map((_, i) => i).filter(i => i !== G.humano);
M10.respondeIA = (o => function (txt, extra) {
  if (!(G && G.modo === 'ia')) return;
  const para = extra && extra.para !== undefined ? extra.para : null, k = para !== null ? 'halago' : tipoFrase23(txt);
  if (k === 'halago' && para !== G.humano) {   // te devuelven el halago (o no)
    if (Math.random() < 0.55) setTimeout(() => M10.decir(para, _al23(FRASES.halagos.frases), { para: G.humano }), 1100 + Math.random() * 800);
    else setTimeout(() => M10.decir(para, _al23(['😏', 'Ya, ya…', 'Gracias, gracias', '😎'])), 1000);
    return;
  }
  if (k === 'risa' || k === 'chiste') {   // contagia la risa (y al del Ahijado le cuesta un punto)
    const ahi = _iaRivales23().filter(i => G.players[i].puesto && habId(G.players[i].puesto) === 'ahijado');
    const quien = ahi.length && Math.random() < 0.65 ? _al23(ahi) : (Math.random() < 0.5 ? _al23(_iaRivales23()) : null);
    if (quien !== null) { setTimeout(() => M10.decir(quien, _al23(['😂', '🤣', 'Jajajaja', 'Me meo 😂'])), 900 + Math.random() * 900); return; }
  }
  if (k === 'taco' && Math.random() < 0.35) { setTimeout(() => M10.decir(_al23(_iaRivales23()), _al23(['Esa boca…', '🙄', '¡Hostia!', 'Relájate'])), 1000); return; }
  return o.call(this, txt);
})(M10.respondeIA);
M10.charlaCombate = (o => function (res, atk, def) {
  o.apply(this, arguments);
  if (!(G && G.modo === 'ia') || res === 'empate' || atk === undefined || res === 'nada') return;
  const gana = res === 'a' ? atk : def, pierde = res === 'a' ? def : atk;
  if (gana === G.humano && Math.random() < 0.2) setTimeout(() => M10.decir(pierde !== G.humano ? pierde : _al23(_iaRivales23()), _al23(FRASES.halagos.frases), { para: G.humano }), 1800);
  else if (pierde !== G.humano && Math.random() < 0.22) setTimeout(() => M10.decir(pierde, _al23(FRASES.tacos.frases)), 1600);
})(M10.charlaCombate);
// al empezar el turno de la IA, a veces dice algo
nextTurn = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (G && G.modo === 'ia' && G.players && G.turn !== G.humano && !G.finished && !RT23.auto()) {
      const yo = G.turn, x = Math.random();
      if (x < 0.07) setTimeout(() => M10.decir(yo, _al23(FRASES.halagos.frases), { para: _al23(rivalesDe(yo)) }), 900);
      else if (x < 0.11) setTimeout(() => M10.decir(yo, _al23(FRASES.risas.frases.filter(f => /\?/.test(f)))), 900);
    }
  } catch (e) { }
  return r;
})(nextTurn);
window.nextTurn = nextTurn;
