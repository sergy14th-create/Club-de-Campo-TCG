// ══════════════ v23 · LAS CARTAS QUE SE JUEGAN CON MINIJUEGOS, DATOS, MONEDAS, VOTOS O EL CHAT ══════════════
// Cada habilidad o efecto que antes preguntaba a la mesa ahora se resuelve en la pantalla. Donde en persona se
// comprobaría algo que aquí no se puede, sale el recuadro «🔁 Jugada análoga» explicando cómo se sustituye.

const _lado23 = (ctx, pid) => pid === ctx.atk ? 'a' : 'b';
const _aviso23 = o => RT23.auto() ? Promise.resolve(true) : ui.aviso(o);
const _moneda23 = async (titulo, emoji, nota, texto = '') => { const r = [gRnd() < 0.5]; await ui.tirada({ titulo, emoji, tipo: 'moneda', resultados: r, texto, nota: nota ? nota(r[0]) : '' }); return r[0]; };

// ─────────── Criaturas ───────────
// La mirada letal: la bomba de las ganas de parpadear, a toques
HABS.mirada.usar = async function (c, pid, ctx, side) {
  const r = await duelo23('mirada', ctx.atk, ctx.def);
  let g = r.ganador;
  if (g === null) g = (await _moneda23('Empate de miradas', '👁️', x => x ? `Cara: aguanta ${shortName(ctx.def)}` : `Cruz: aguanta ${shortName(ctx.atk)}`)) ? ctx.def : ctx.atk;
  const pierde = g === ctx.atk ? ctx.def : ctx.atk;
  _ef(ctx, side, 'ganador', _lado23(ctx, g), 'La mirada letal', `parpadea ${shortName(pierde)}`); FX6.maldicion(FX6.puesto(pierde));
  addLog(`👁️ La mirada letal: ${pName(pierde)} parpadea y pierde el combate`, 'hab'); return true;
};
// El Mesuten: pulso a toques; si gana su dueño, desvía el ataque
HABS.mesuten.usar = async function (c, pid, ctx, side) {
  const r = await duelo23('pulso', ctx.atk, ctx.def);
  if (r.ganador === pid) { _ef(ctx, side, 'anula', true, 'El Mesuten', 'gana el pulso'); FX6.impacto(FX6.puesto(pid)); addLog(`💪 El Mesuten: ${pName(pid)} gana el pulso y desvía el ataque`, 'hab'); }
  else addLog(`💪 El Mesuten: ${pName(pid)} ${r.ganador === null ? 'empata' : 'pierde'} el pulso`, 'hab');
  return true;
};
// Motumbo: a ver quién saca más la lengua
HABS.motumbo.usar = async function (c, pid, ctx, side) {
  const r = await duelo23('lengua', ctx.atk, ctx.def);
  if (r.ganador === pid) { _ef(ctx, side, 'mult', 2, 'Motumbo', 'la lengua más larga'); FX6.corazones(FX6.puesto(pid)); addLog(`👅 Motumbo: ${pName(pid)} tiene la lengua más larga → ×2`, 'hab'); }
  else addLog(`👅 Motumbo: ${pName(pid)} no saca la lengua más larga`, 'hab');
  return true;
};
// Miguel Mola Mucho: a aplastar canutos; si el rival no le gana, hace un punto menos de daño
HABS.mig_mola.usar = async function (c, pid, ctx, side) {
  const r = await duelo23('canutos', ctx.atk, ctx.def);
  if (r.ganador !== ctx.atk) { ctx.efectos.push({ side: 'a', fuente: 'hab', origen: side, kind: 'add', v: -1, nombre: 'Miguel Mola Mucho', det: 'el rival no mola tanto' }); FX6.humo(FX6.puesto(ctx.atk)); addLog(`🌿 Miguel Mola Mucho: ${pName(ctx.atk)} no le gana aplastando canutos → −1`, 'hab'); }
  else addLog(`🌿 Miguel Mola Mucho: ${pName(ctx.atk)} aplasta más canutos`, 'hab');
  return true;
};
// La locomotora de España: el rival canta (se graba con el micro y suena en alto) y todos los demás votan
HABS.locomotora.usar = async function (c, pid, ctx, side) {
  const cantante = ctx.atk;
  if (!RT23.auto()) {
    if (RT23.persona(cantante)) {
      const g = await grabar23(cantante, { segundos: 12, titulo: `🚂 ${esc(shortName(cantante))}, ¡a cantar!`, texto: `Canta una canción que tenga la palabra «tren» o que hable de trenes.${analogo23('En la mesa se canta en persona. Aquí se graba con el micro unos segundos y suena en alto para que los demás den su veredicto.')}` });
      if (g) { await escuchar23(g.url, `🚂 Así lo ha cantado ${esc(shortName(cantante))}`); setTimeout(() => { try { URL.revokeObjectURL(g.url); } catch (e) { } }, 60000); }
    } else await cantaIA23(cantante);
  }
  const v = await votoSiNo23({ kick: 'La locomotora de España', titulo: `¿Ha cantado ${shortName(cantante)} una canción de trenes?`, emoji: '🚂', texto: 'Tenéis que decir que sí todos para que valga.', votantes: rivalesDe(cantante) });
  if (!v.si) { _ef(ctx, side, 'anula', true, 'La locomotora de España', 'no se sabe ninguna de trenes'); FX6.humo(FX6.puesto(pid)); addLog(`🚂 La locomotora de España: no vale la canción de ${pName(cantante)}, su ataque no afecta`, 'hab'); }
  else addLog(`🚂 ${pName(cantante)} se saca la licencia de maquinista`, 'hab');
  return true;
};
// Vidente de confianza: el rival apunta un número en secreto y tú lo adivinas
HABS.vidente.usar = async function (c, pid, ctx, side) {
  const r = await vidente23(ctx.atk, ctx.def);
  addLog(`🔮 Vidente de confianza: ${pName(ctx.def)} apuntó el ${r.secreto} y ${pName(ctx.atk)} dijo el ${r.intento}`, 'hab');
  if (r.acierta) { _ef(ctx, side, 'set', 5, 'Vidente de confianza', 'lo ha adivinado'); FX6.magia(FX6.puesto(pid), 0x7a5cff); }
  return true;
};
// El Quebrantatímpanos: suena una canción famosa; si la adivinas antes que tu rival, tu ataque se duplica
HABS.quebrant.usar = async function (c, pid, ctx, side) {
  const g = await cancion23(ctx.atk, ctx.def);
  if (g === ctx.atk) { _ef(ctx, side, 'mult', 2, 'El Quebrantatímpanos', 'adivina la canción'); FX6.musica(FX6.puesto(pid)); addLog(`🎧 El Quebrantatímpanos: ${pName(ctx.atk)} adivina la canción → ×2`, 'hab'); }
  else addLog(`🎧 El Quebrantatímpanos: ${g === null ? 'nadie adivina la canción' : `${pName(g)} la adivina antes`}`, 'hab');
  return true;
};
// La loca de los gatos: si tu Personaje tiene mascota, el rival tiene que saber cómo se llama
HABS.loca_gatos.usar = async function (c, pid, ctx, side) {
  const m = mascotasDe23(pid), quien = nomPer23(pid);
  if (m === null) { addLog(`🐈 La loca de los gatos: ${quien} no tiene mascota, no pasa nada`, 'hab'); await _aviso23({ kick: 'La loca de los gatos', titulo: `${quien} no tiene mascota`, emoji: '🐈', texto: 'La habilidad no hace nada.' }); return true; }
  let sabe;
  if (!m.length) {   // aún no están los nombres: lo decide la mesa
    sabe = await ui.reto({ titulo: '¿Cómo se llaman?', emoji: '🐈', texto: `${_who(ctx.atk)} tiene que decir el nombre (o los nombres) de las mascotas de ${esc(quien)}.`, opciones: [{ label: 'Los sabe', value: 1 }, { label: 'No los sabe', value: 0, cls: 'danger' }] });
  } else if (RT23.auto()) sabe = gRnd() < 0.5;
  else if (!RT23.persona(ctx.atk)) {
    // la IA a veces se los sabe; si no, se deja uno o se inventa el nombre
    sabe = Math.random() < 0.4;
    const otros = ['Luna', 'Coco', 'Simba', 'Kira', 'Lola', 'Thor', 'Nala', 'Bruno'].filter(x => !m.includes(x));
    const dice = sabe ? listaY23(m) : m.length > 1 ? listaY23(m.filter((_, i) => i !== Math.floor(Math.random() * m.length))) + '… y no me acuerdo de más' : _al23(otros);
    await _aviso23({ kick: 'La loca de los gatos', titulo: `${shortName(ctx.atk)} dice…`, emoji: '🐈', texto: `«${esc(dice)}»<br><small>${sabe ? '✅ ¡Se los sabe!' : `❌ ${m.length > 1 ? 'Se llaman' : 'Se llama'} ${esc(listaY23(m))}.`}</small>` });
  }
  else {
    const r = await conDueno(ctx.atk, () => pregunta23(ctx.atk, '¿Cómo se llaman?', `Escribe el nombre (o los nombres) de las mascotas de ${esc(quien)}.`, 'Nombres de las mascotas'));
    sabe = sabeMascotas23(r || '', m);
    await _aviso23({ kick: 'La loca de los gatos', titulo: sabe ? '¡Los sabe!' : 'No los sabe', emoji: sabe ? '✅' : '❌', texto: `${m.length > 1 ? 'Se llaman' : 'Se llama'} ${esc(listaY23(m))}.` });
  }
  if (!sabe) { _ef(ctx, side, 'noPierde', true, 'La loca de los gatos', 'no se sabe los nombres'); FX6.escudo(FX6.puesto(pid)); }
  return true;
};
// Una pregunta con respuesta escrita
function pregunta23(pid, titulo, texto, ph = '') {
  return new Promise(res => {
    const el = _ov23('rt23-numero', `<div class="rt23-caja"><h3>${_who23(pid)}: ${titulo}</h3><p>${texto}</p><form class="rt23-form"><input maxlength="80" autocomplete="off" placeholder="${esc(ph)}"><button class="rt23-btn oro" type="submit">OK</button></form></div>`);
    const f = el.querySelector('form'), i = el.querySelector('input'); setTimeout(() => i.focus(), 60);
    f.onsubmit = ev => { ev.preventDefault(); _cerrarOv23(); res(i.value); };
  });
}
window.pregunta23 = pregunta23;
// Mr. Fanso Green: si su Personaje es mayor que el del rival (el juego ya sabe las edades), no puede ser derrotado
HABS.fanso.usar = async function (c, pid, ctx, side) {
  const riv = _pidLado(ctx, _otro(side)), mayor = await preguntaMayor(pid, riv);
  if (mayor) { _ef(ctx, side, 'noPierde', true, 'Mr. Fanso Green', 'es de la vieja escuela'); FX6.escudo(FX6.puesto(pid)); addLog(`🎩 Mr. Fanso Green: ${nomPer23(pid)} es mayor que ${nomPer23(riv)} → no puede ser derrotado`, 'hab'); }
  else addLog(`🎩 Mr. Fanso Green: ${nomPer23(pid)} no es mayor que ${nomPer23(riv)}`, 'hab');
  return true;
};
// Imperio Bompiani D'Ancora: quien habla más idiomas
HABS.imperio.usar = async function (c, pid, ctx, side) {
  const a = idiomasDe23(pid), b = idiomasDe23(ctx.atk);
  if (a === null || b === null) {
    const v = await ui.reto({ titulo: 'Idiomas', emoji: '🌍', texto: `¿Habla ${_who(pid)} más idiomas que ${_who(ctx.atk)}?`, opciones: [{ label: `Sí, ${esc(shortName(pid))}`, value: 1 }, { label: 'No', value: 0, cls: '' }] });
    if (v) { _ef(ctx, side, 'anula', true, "Imperio Bompiani D'Ancora"); FX6.escudo(FX6.puesto(pid)); } return true;
  }
  const f = x => String(x).replace('.', ',');
  addLog(`🌍 Imperio Bompiani D'Ancora: ${nomPer23(pid)} habla ${f(a)} idioma(s) y ${nomPer23(ctx.atk)} ${f(b)}`, 'hab');
  await _aviso23({ kick: "Imperio Bompiani D'Ancora", titulo: a > b ? `${nomPer23(pid)} habla más idiomas` : `${nomPer23(pid)} no habla más idiomas`, emoji: '🌍', texto: `${esc(nomPer23(pid))}: ${f(a)} · ${esc(nomPer23(ctx.atk))}: ${f(b)}` });
  if (a > b) { _ef(ctx, side, 'anula', true, "Imperio Bompiani D'Ancora", `${f(a)} idiomas contra ${f(b)}`); FX6.escudo(FX6.puesto(pid)); }
  return true;
};
// Ignacio VI de Extremadura: doble daño si alguien le ha halagado por el chat en la partida
HABS.ignacio.usar = async function (c, pid, ctx, side) {
  const n = (G.players[pid]._halagos || 0);
  if (!n) { await _aviso23({ kick: 'Ignacio VI de Extremadura', titulo: 'Nadie te ha halagado todavía', emoji: '😇', texto: `Hace falta que algún jugador te halague por el chat 💬 (frases de «Halagos»). Puedes usar la habilidad más tarde.${analogo23('En persona alguien te tiraría la caña en la mesa. Aquí cuentan los halagos que te mandan por el chat durante la partida.')}` }); return false; }
  _ef(ctx, side, 'mult', 2, 'Ignacio VI de Extremadura', `${n} halago${n === 1 ? '' : 's'} por el chat`); FX6.sagrado(FX6.puesto(pid));
  addLog(`😇 Ignacio VI de Extremadura: ${pName(pid)} ha recibido ${n} halago(s) → doble daño`, 'hab'); return true;
};
// Harry Pottix: los demás dan fe de que el rival bebió ayer (todos menos él, y tienen que decir que sí todos)
HABS.harry.usar = async function (c, pid, ctx, side) {
  const v = await votoSiNo23({ kick: 'Harry Pottix', titulo: `¿${shortName(ctx.def)} bebió algo de alcohol ayer?`, emoji: '🪄', votantes: rivalesDe(ctx.def),
    texto: `Por poco que fuese.${analogo23(`Como no se puede comprobar, dais fe todos menos ${esc(shortName(ctx.def))}: tenéis que decir que sí todos para que haga efecto.`)}` });
  if (v.si) { _ef(ctx, side, 'mult', 2, 'Harry Pottix', 'todos dan fe'); FX6.magia(FX6.puesto(pid), 0xffd25a); }
  return true;
};
// El Duendecillo del Barvel: la moneda hace de copa
HABS.barvel.usar = async function (c, pid) {
  const n = await carasSeguidas23(3, 'El Duendecillo del Barvel', '🍀', k => k ? `${k} cara${k > 1 ? 's' : ''} seguida${k > 1 ? 's' : ''}: +${k}` : 'Cruz a la primera: +0',
    analogo23('Como no se puede ver qué estás bebiendo, se tira una moneda: cara, +1; otra cara, +2; y otra más, +3. A la primera cruz se acaba.'));
  if (n) { sumarMod(c, n, 'El Duendecillo del Barvel', `${n} cara${n > 1 ? 's' : ''} seguida${n > 1 ? 's' : ''}`); FX6.bebida(FX6.puesto(pid)); }
  addLog(`🍀 Duendecillo del Barvel: ${n} cara(s) seguida(s) → +${n}`, 'hab'); return true;
};
// Florentino Paniagua: en vez de bizums, fichas de trato para el rival
HABS.florentino.usar = async function (c, pid, ctx, side) {
  const riv = _pidLado(ctx, _otro(side)), tengo = G.players[pid].tratos || 0, tope = Math.max(0, fzEf(riv, c));
  const an = analogo23('En vez de bizums de 1 €, le das fichas de trato a tu rival: un punto por ficha.');
  if (!tengo) { await _aviso23({ kick: 'Florentino Paniagua', titulo: 'No tienes fichas de trato', emoji: '🤝', texto: `Hacen falta fichas de trato para pagarle a ${esc(shortName(riv))}.${an}` }); return false; }
  const n = await ui.numero({ kick: 'Florentino Paniagua', titulo: `¿Cuántas fichas de trato le das a ${esc(shortName(riv))}?`, emoji: '🤝', texto: `Te sumas un punto por ficha, hasta el poder de su criatura (${tope}). Tienes ${tengo}.${an}`, min: 0, max: Math.max(0, Math.min(10, tengo, tope)) });
  if (!n) return false;
  G.players[pid].tratos -= n; G.players[riv].tratos = (G.players[riv].tratos || 0) + n;
  _ef(ctx, side, 'add', n, 'Florentino Paniagua', `${n} ficha${n > 1 ? 's' : ''} de trato`); FX6.monedas(pid);
  addLog(`✈️ Florentino Paniagua: ${pName(pid)} le da ${n} ficha(s) de trato a ${pName(riv)} y suma +${n}`, 'hab'); return true;
};
// El malote de tu clase: duelo de insultos escritos (20 s cada uno); gana quien más escriba
HABS.malote.usar = async function (c, pid, ctx, side) {
  if (!RT23.auto()) await ui.aviso({ kick: 'El malote de tu clase', titulo: 'Duelo de insultos', emoji: '🤬', texto: `Primero ${_who(ctx.atk)} y después ${_who(ctx.def)}: 20 segundos cada uno para escribir todos los insultos que sepáis, uno por uno. Si ${_who(ctx.atk)} escribe más, la criatura de ${_who(ctx.def)} vuelve a su mano.${analogo23('En persona os los diríais por turnos. Aquí se escriben: cada insulto cuenta por separado.')}`, boton: '¡Vamos!' });
  const la = await insultos23(ctx.atk, ctx.def), lb = await insultos23(ctx.def, ctx.atk);
  await verInsultos23(ctx.atk, la, ctx.def, lb);
  addLog(`🤬 Duelo de insultos: ${pName(ctx.atk)} ${la.length} · ${pName(ctx.def)} ${lb.length}`, 'hab');
  if (la.length > lb.length) { _ef(ctx, side, 'directo', true, 'El malote de tu clase'); FX6.impacto(FX6.puesto(ctx.def)); } else addLog('🤬 El malote se queda sin insultos', 'hab');
  return true;
};
// Viryeñía nabad: suma todos los tratos que ha cerrado su dueño en la partida
HABS.viryenia.pasiva = (c, pid) => (pid !== undefined && G.players[pid] && G.players[pid]._tratosHechos) || 0;
// El Ahijado: ya no hay botón de chiste; se ríe por el chat (v23_chat)
HABS.ahijado.porChat = true;
// Incombustible señor de la noche: el mes se mira en internet (hora de Madrid)
HABS.incomb.pasiva = () => { const m = mesMadrid23(); return m === 7 || m === 8 ? 2 : m === 1 || m === 2 ? -2 : 0; };
HABS.incomb.disponible = () => { const m = mesMadrid23(); return m !== null && ![1, 2, 7, 8].includes(m); };

// ─────────── Hechizos, instantáneas y objetos ───────────
EF.malas_influencias = async (pid, card) => {
  const o = await _objetivo(pid, card, 'hechizo', { titulo: '¿Quién tiene que conseguirte un cigarro?', opciones: rivalesDe(pid) }); if (!o) return;
  const [yo, el] = o;
  const cara = await _moneda23('Malas influencias', '🚬', x => x ? `Cara: ${shortName(el)} consigue el cigarro` : `Cruz: ${shortName(el)} no lo consigue`,
    `${_who(el)} tiene que conseguir un cigarro para ${_who(yo)}.${analogo23('Como no se puede comprobar si tu amigo lo consigue, decide una moneda: cara, lo consigue y se le perdona; cruz, pierde 3 fichas de trato, que van a la banca.')}`);
  if (!cara) { const q = Math.min(3, G.players[el].tratos || 0); G.players[el].tratos -= q; FX6.humo(FX6.asiento(el)); addLog(`🚬 Malas influencias: ${pName(el)} no consigue el cigarro y pierde ${q} ficha(s) de trato`, 'hab'); }
  else addLog(`🚬 ${pName(el)} consigue el cigarro: se le perdona`, 'hab');
};
EF.chupitos_mult = async (pid) => {   // Juglandrews
  const c = G.players[pid].puesto; if (!c) { addLog('🥃 Juglandrews: necesitas una criatura en juego'); return 'sinEfecto'; }
  const n = await carasSeguidas23(3, 'Juglandrews', '🥃', k => k ? `${k} chupito${k > 1 ? 's' : ''}: ×${k}` : 'Cruz a la primera: ningún chupito',
    analogo23('Como no se puede comprobar cuántos chupitos te bebes, se tira una moneda: cada cara es un chupito (como mucho 3) y a la primera cruz se acaban.'));
  if (!n) { addLog('🥃 Juglandrews: cruz a la primera, ningún chupito', 'hab'); return; }
  const f = fzEf(pid); sumarMod(c, f * n - f, 'Juglandrews', `${n} chupito${n > 1 ? 's' : ''}: ×${n}`); FX6.bebida(FX6.puesto(pid)); addLog(`🥃 Juglandrews: ${n} chupito(s) → ${f} × ${n} = ${f * n}`, 'combate');
};
// Limosna charra: la carta que se entrega la elige el rival (decide él, no quien juega la carta)
EF.limosna = (o => async (pid, card) => {
  const n = card.n || 61; if (n === 67 || n === 68) return o(pid, card);
  const ob = await _objetivo(pid, card, 'hechizo', { titulo: '¿Quién te da limosna?', opciones: _manos(rivalesDe(pid)) }); if (!ob) return;
  const [yo, el] = ob, k = n === 63 ? 2 : 1;
  const ids = await conDueno(el, () => ui.cartas({ kick: `Limosna charra · decide ${shortName(el)}`, titulo: `${shortName(el)}: elige ${k === 2 ? 'las dos cartas' : 'la carta'} que le das a ${shortName(yo)}`, emoji: '🪙', cartas: G.players[el].hand, n: k }));
  (ids || []).forEach(u => { const c = sacarDeMano(el, u); if (c) G.players[yo].hand.push(c); });
  FX6.robo(el, yo); checkDiscard(yo); addLog(`🪙 Limosna charra: ${pName(el)} elige y le da ${ids ? ids.length : 0} carta(s) a ${pName(yo)}`, 'hab');
})(EF.limosna);
// Obra de arte: cada uno dibuja en el móvil al de su derecha (30 s) y se vota sin saber de quién es cada dibujo
EF.concurso_dibujo = async (pid) => {
  const todos = G.players.map((_, i) => i);
  let w;
  if (RT23.auto()) w = todos[Math.floor(gRnd() * todos.length)];
  else {
    await ui.aviso({ kick: 'Obra de arte', titulo: 'Todos a dibujar', emoji: '🎨', boton: '¡A dibujar!', texto: `Cada uno tiene 30 segundos para dibujar en la pantalla al jugador que tiene a su derecha. Después se ven los dibujos sin los nombres y cada uno vota el que más le guste (el suyo no vale).${analogo23('En persona se dibuja en una hoja. Aquí se dibuja con el dedo en el móvil, uno detrás de otro.')}` });
    const dib = [];
    for (const i of todos) { const url = await dibujo23(i, getObjFase1(i)); if (url) dib.push({ autor: i, url }); }
    if (dib.length < 2) w = dib.length ? dib[0].autor : pid;
    else w = (await votarDibujos23(dib, todos)).ganador;
  }
  const roja = G.deck.map((c, i) => c.red ? i : -1).filter(i => i >= 0), azul = G.deck.map((c, i) => !c.red && c.tipo_carta !== 'fase' && c.tipo_carta !== 'fin_partida' ? i : -1).filter(i => i >= 0);
  const coge = (lista, k) => { const got = []; for (let j = 0; j < k && lista.length; j++) got.push(lista.splice(Math.floor(gRnd() * lista.length), 1)[0]); return got; };
  const idx = coge(roja, 2).concat(coge(azul, 1)).sort((a, b) => b - a); idx.forEach(i => G.players[w].hand.push(G.deck.splice(i, 1)[0]));
  FX6.fiesta(FX6.asiento(w)); checkDiscard(w); addLog(`🎨 Obra de arte: gana el dibujo de ${pName(w)}, que roba ${idx.length} carta(s) (2 rojas y 1 azul)`, 'instant');
};
// Bimbas y Lolas: el juego sabe cuántas chicas juegan (por sus Personajes)
EF.bimbas = async (pid, card) => {
  const chicas = G.players.map((_, i) => i).filter(esChica23), pares = Math.floor(chicas.length / 2);
  addLog(`👯 Bimbas y Lolas: juegan ${chicas.length} chica(s)${chicas.length ? ` (${chicas.map(nomPer23).join(', ')})` : ''} → ${pares} par(es)`, 'hab');
  if (!pares) { await _aviso23({ kick: card.name, titulo: 'No hay ningún par', emoji: '👯', texto: `Juegan ${chicas.length} chica${chicas.length === 1 ? '' : 's'}: hace falta al menos un par.` }); return 'sinEfecto'; }
  const usados = new Set(); let n = 0;
  for (let k = 0; k < pares; k++) {
    const ops = _manos(rivalesDe(pid)).filter(i => !usados.has(i)); if (!ops.length) break;
    const t = await ui.jugador({ kick: `${card.name} · ${k + 1} de ${pares}`, titulo: '¿A qué rival le robas una carta al azar?', emoji: '👯', texto: `Juegan ${chicas.length} chicas: ${pares} par${pares > 1 ? 'es' : ''}. No puedes robar dos veces al mismo jugador.`, opciones: ops }); if (t === null) break;
    usados.add(t); if (await reaccion({ actor: pid, objetivo: t, tipo: 'hechizo', nombre: card.name }) === 'anulado') continue;
    await robarAlAzar(t, pid, 1); FX6.robo(t, pid); n++;
  }
  checkDiscard(pid); addLog(`👯 Bimbas y Lolas: ${pName(pid)} roba ${n} carta(s)`, 'hab');
};
// Lunes de imprenta: el mayor elige el reto (pulso, lengua o miradas) y se juega en la pantalla. ¿Doble o nada?
EF.apuesta_ferlaner = async (pid, card) => {
  const o = await _objetivo(pid, card, 'instantanea', { titulo: '¿Contra quién te juegas una ficha Ferlaner?', opciones: rivalesDe(pid) }); if (!o) return;
  const [x, y] = o, elige = (await preguntaMayor(x, y)) ? x : y;
  let apuesta = 1;
  while (true) {
    const tipo = await conDueno(elige, () => ui.opcion({ kick: `Lunes de imprenta · elige ${shortName(elige)}`, titulo: `${shortName(elige)} es el mayor: ¿qué reto?`, emoji: '🖨️', texto: `Os jugáis ${apuesta} ficha${apuesta > 1 ? 's' : ''} Ferlaner.`, opciones: [{ label: '💪 Pulso', value: 'pulso' }, { label: '👅 A ver quién saca más la lengua', value: 'lengua' }, { label: '👁️ Guerra de miradas', value: 'mirada' }] })) || 'pulso';
    const r = await duelo23(tipo, x, y);
    let v = r.ganador;
    if (v === null) v = (await _moneda23('Lunes de imprenta · empate', '🖨️', z => `Gana ${shortName(z ? x : y)}`)) ? x : y;
    const pierde = v === x ? y : x, q = Math.min(apuesta, G.players[pierde].ferlaner);
    G.players[pierde].ferlaner -= q; G.players[v].ferlaner += q; FX6.monedas(v); addLog(`🖨️ Lunes de imprenta (${DUELOS23[tipo].titulo}): ${pName(v)} gana ${q} ficha(s) Ferlaner`, 'instant');
    if (apuesta >= 4 || !G.players[pierde].ferlaner) break;
    const otra = await conDueno(pierde, () => ui.siNo({ kick: 'Lunes de imprenta', titulo: `${shortName(pierde)}: ¿doble o nada?`, emoji: '🖨️', si: 'Doble o nada', no: 'Me planto' })); if (!otra) break; apuesta *= 2;
  }
};
// Informe de vida laboral: el que más ha trabajado; si empatan, una moneda
decideInforme = async function (yo, riv) {
  const a = trabajoDe23(yo), b = trabajoDe23(riv);
  if (a === null || b === null) return ui.siNo({ kick: 'Informe de vida laboral', titulo: `¿Tiene ${shortName(yo)} más años cotizados que ${shortName(riv)}?`, emoji: '💼' });
  const nv = n => ['', 'de los que más han trabajado', 'de los segundos que más', 'de los terceros', 'de los que menos'][n];
  if (a !== b) {
    addLog(`💼 Informe de vida laboral: ${nomPer23(yo)} es ${nv(a)} y ${nomPer23(riv)} ${nv(b)}`, 'hab');
    await _aviso23({ kick: 'Informe de vida laboral', titulo: a < b ? `${nomPer23(yo)} ha cotizado más` : `${nomPer23(yo)} no ha cotizado más`, emoji: '💼', texto: `${esc(nomPer23(yo))}: ${nv(a)} · ${esc(nomPer23(riv))}: ${nv(b)}` });
    return a < b;
  }
  return _moneda23('Informe de vida laboral · empate', '💼', x => x ? `Cara: ${shortName(yo)} ha cotizado más` : `Cruz: ${shortName(yo)} no ha cotizado más`, `${esc(nomPer23(yo))} y ${esc(nomPer23(riv))} han trabajado lo mismo: decide una moneda.`);
};
window.decideInforme = decideInforme;
// Control de alcoholemia: prueba de equilibrio para los dos rivales; el que menos aguante da positivo
EF.alcoholemia = async (pid, card) => {
  const ops = _conBanca(rivalesDe(pid), 'personaje'); if (ops.length < 2) { addLog('🚓 Control de alcoholemia: hacen falta dos rivales con Personaje'); return 'sinEfecto'; }
  const a = await ui.jugador({ kick: card.name, titulo: 'Primer rival al control', emoji: '🚓', opciones: ops }); if (a === null) return 'sinEfecto';
  const b = await ui.jugador({ kick: card.name, titulo: 'Segundo rival al control', emoji: '🚓', opciones: ops.filter(i => i !== a) }); if (b === null) return 'sinEfecto';
  if (!RT23.auto()) await ui.aviso({ kick: card.name, titulo: 'Prueba de equilibrio', emoji: '🚓', boton: '¡A soplar!', texto: `${_who(a)} y ${_who(b)} hacen el test, uno detrás de otro. El que menos aguante el equilibrio da positivo y te da su Personaje activo.${analogo23('En persona se haría con un alcoholímetro. Aquí hay que mantener recto al muñeco a la pata coja tocando a un lado y a otro de la pantalla.')}` });
  await pasaMovil23(a, 'Prueba de equilibrio: mantén recto al muñeco todo lo que puedas.'); const ta = await equilibrio23(a);
  await pasaMovil23(b, 'Prueba de equilibrio: mantén recto al muñeco todo lo que puedas.'); const tb = await equilibrio23(b);
  addLog(`🚓 Control de alcoholemia: ${pName(a)} aguanta ${ta} s y ${pName(b)} ${tb} s`, 'instant');
  let v = ta < tb ? a : tb < ta ? b : null;
  if (v === null) v = (await _moneda23('Control de alcoholemia · empate', '🚓', z => `Da positivo ${shortName(z ? a : b)}`)) ? a : b;
  if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: card.name }) === 'anulado') return;
  const bb = G.players[v].banca; if (!bb.personaje) return;
  G.players[pid].hand.push(bb.personaje); addLog(`🚓 Alcoholemia: ${pName(v)} da positivo y entrega su Personaje a ${pName(pid)}`, 'instant'); bb.personaje = null; marcarDesvalijado(v, pid, 'personaje'); FX6.robo(v, pid); checkDiscard(pid);
};
// De aquí no nos mueven: «terraza» = sitio abierto (el escenario de la partida)
EF.roba_rojas_terraza = async (pid) => {
  const E = ESCENARIOS[G.escenario] || {}, nombre = E.nombre || E.name || G.escenario || 'este sitio';
  if (!escenarioAbierto23(G.escenario)) { addLog(`⛱️ De aquí no nos mueven: estáis en ${nombre}, que es un sitio cerrado`); await _aviso23({ kick: 'De aquí no nos mueven', titulo: 'No es un sitio abierto', emoji: '⛱️', texto: `Estáis jugando en ${esc(nombre)}, que es un sitio cerrado. Solo vale en sitios abiertos (terrazas, la plaza, la playa, la montaña…).` }); return 'sinEfecto'; }
  let n = 0; for (let k = 0; k < 2; k++) { const rs = G.deck.map((c, i) => c.red ? i : -1).filter(i => i >= 0); if (!rs.length) break; const c = G.deck.splice(rs[Math.floor(gRnd() * rs.length)], 1)[0]; G.players[pid].hand.push(c); n++; }
  FX6.fiesta(FX6.asiento(pid), [0xb0302a, 0xffd25a]); checkDiscard(pid); addLog(`⛱️ De aquí no nos mueven: estáis en ${nombre} (sitio abierto) y ${pName(pid)} roba ${n} carta(s) roja(s) al azar`, 'hab');
};
// Inspección sorpresa: contra quien ataque tres veces seguidas al mismo rival
EF.inspeccion = async (pid) => {
  const ops = G.players.map((_, i) => i).filter(i => i !== pid && G._racha && G._racha[i] && G._racha[i].n >= 3 && G.players[i].hand.some(c => c.tipo_carta !== 'corrupta'));
  if (!ops.length) { addLog('📋 Inspección sorpresa: nadie ha atacado tres veces seguidas al mismo rival', 'instant'); await _aviso23({ kick: 'Inspección sorpresa', titulo: 'No hay a quién sancionar', emoji: '📋', texto: `Solo se puede usar contra quien ataque tres veces seguidas al mismo rival.${analogo23('El juego ya obliga a descartar las cartas que sobran, así que la inspección pilla a quien abusa atacando siempre al mismo.')}` }); return 'sinEfecto'; }
  const t = await ui.jugador({ kick: 'Inspección sorpresa', titulo: '¿A quién sancionas?', emoji: '📋', texto: ops.map(i => `${esc(shortName(i))} lleva ${G._racha[i].n} ataques seguidos a ${esc(shortName(G._racha[i].a))}`).join('<br>'), opciones: ops }); if (t === null) return 'sinEfecto';
  if (await reaccion({ actor: pid, objetivo: t, tipo: 'instantanea', nombre: 'Inspección sorpresa' }) === 'anulado') return;
  const ids = await conDueno(t, () => ui.cartas({ kick: `Inspección · descarta ${shortName(t)}`, titulo: `${shortName(t)}: descarta una carta`, emoji: '📋', cartas: G.players[t].hand.filter(c => c.tipo_carta !== 'corrupta'), n: 1 }));
  (ids || []).forEach(u => { const c = sacarDeMano(t, u); if (c) { aCementerio(c); try { contarDescarte(t); } catch (e) { } } });
  delete G._racha[t]; FX6.maldicion(FX6.asiento(t)); addLog(`📋 Inspección sorpresa: ${pName(t)} abusaba atacando siempre al mismo y descarta ${ids ? ids.length : 0} carta`, 'instant');
};
// Caseteo rural: votan los demás (cada uno a otro, nunca a sí mismo); el más votado se queda sin objetos esta fase
EF.sancion_objetos = async (pid, card) => {
  if (!await _global(pid, card, 'hechizo')) return;
  const riv = rivalesDe(pid);
  const t = riv.length === 1 ? riv[0] : (await votoNombre23({ kick: 'Caseteo rural', titulo: '¿A quién sancionáis?', emoji: '🇺🇳', texto: 'No podrá usar objetos durante esta fase. No puedes votarte a ti.', votantes: riv, candidatos: riv })).elegido;
  G._sancion = { pid: t, fase: G.phase }; FX6.maldicion(FX6.asiento(t)); addLog(`🇺🇳 Caseteo rural: ${pName(t)} es el más votado y no puede usar objetos en esta fase`, 'hab');
};
// Humor negro: contra quien te haya contestado por el chat
EF.humor_negro = async (pid) => {
  const ops = _conBanca(contestaronA23(pid).filter(i => i !== pid), 'elemento');
  const an = analogo23('Como no se ve si alguien se ríe, vale con soltar algo por el chat 💬 (un comentario o un emoji): si un rival te contesta poco después, puedes usar la carta contra él.');
  if (!ops.length) { addLog('🖤 Humor negro: nadie con Elemento te ha contestado por el chat', 'instant'); await _aviso23({ kick: 'Humor negro', titulo: 'Nadie te ha contestado', emoji: '🖤', texto: `Suelta una sobrada por el chat y espera a que alguien con Elemento activo te conteste.${an}` }); return 'sinEfecto'; }
  const v = ops.length === 1 ? ops[0] : await ui.jugador({ kick: 'Humor negro', titulo: '¿A quién le quitas el Elemento?', emoji: '🖤', texto: `Te han contestado por el chat.${an}`, opciones: ops }); if (v === null) return 'sinEfecto';
  if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: 'Humor negro' }) === 'anulado') return;
  const b = G.players[v].banca; G.players[pid].hand.push(b.elemento); addLog(`🖤 Humor negro: ${pName(v)} le ha contestado y ${pName(pid)} se queda su Elemento ${b.elemento.name}`, 'instant'); b.elemento = null; marcarDesvalijado(v, pid, 'elemento'); FX6.robo(v, pid); checkDiscard(pid);
};
// Malhablado/a: contra quien haya soltado un taco por el chat
EF.taco_roba = async (pid) => {
  const ops = _manos(tacosRecientes23(pid));
  if (!ops.length) { await _aviso23({ kick: 'Malhablado/a', titulo: 'Nadie ha soltado un taco', emoji: '🤬', texto: 'Se usa cuando alguien suelta un taco por el chat 💬 (en los últimos minutos). Los tacos están en el paquete «Tacos» de Premios › Frases.' }); return 'sinEfecto'; }
  const v = ops.length === 1 ? ops[0] : await ui.jugador({ kick: 'Malhablado/a', titulo: '¿Quién ha soltado el taco?', emoji: '🤬', opciones: ops }); if (v === null) return 'sinEfecto';
  if (await reaccion({ actor: pid, objetivo: v, tipo: 'instantanea', nombre: 'Malhablado/a' }) === 'anulado') return;
  await robarAlAzar(v, pid, 1); FX6.robo(v, pid); checkDiscard(pid); addLog(`🤬 Malhablado/a: ${pName(pid)} le roba una carta a ${pName(v)} por soltar un taco`, 'instant');
};
window.EF = EF;
