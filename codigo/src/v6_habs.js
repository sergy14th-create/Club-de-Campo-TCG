// ══════════════ v6 · HABILIDADES DE LAS CRIATURAS (según el catálogo Excel) ══════════════
// modo: 'pasiva' (siempre activa, no gasta uso) · 'turno' (botón en tu turno) · 'combate' (botón en el combate)
//       'ambos' (turno o combate) · 'entrada' (al ponerla en juego) · 'muerte' (al morir) · 'nada' (sin efecto de juego)
// Comunes: un solo uso en toda la partida mientras viva. Legendarias: sin límite (una vez por turno, ver v6_base).
// lados del combate: 'a' = atacante, 'b' = defensor.
const _HYB = (mas, menos) => ({
  modo: 'pasiva', tipoTxt: 'Doble tipo',
  pasiva: (c, pid, rival) => rival ? (esDe(rival, ...mas) ? 1 : 0) - (esDe(rival, ...menos) ? 1 : 0) : 0,
});
const _ef = (ctx, side, kind, v, nombre, det = '') => { ctx.efectos.push({ side, fuente: 'hab', kind, v, nombre, det }); };
const _otro = s => s === 'a' ? 'b' : 'a';
const _pidLado = (ctx, s) => s === 'a' ? ctx.atk : ctx.def;

const HABS = {
  // ─────────── OSCURIDAD ───────────
  pide_piti: { modo: 'turno', etiqueta: 'Pedir un piti', fx: 'humo',
    async usar(c, pid) {
      const t = await ui.jugador({ kick: c.name, titulo: '¿A quién le pides un piti?', emoji: '🚬', opciones: rivalesDe(pid) }); if (t === null) return false;
      await ui.reto({ titulo: 'Te lo tienen que dar', emoji: '🚬', texto: `${_who(t)} le da un piti a ${_who(pid)}. Sí o sí.`, opciones: [{ label: 'Hecho', value: 1 }] });
      FX6.humo(FX6.puesto(pid)); addLog(`🚬 ${pName(t)} le pasa un piti a ${pName(pid)} (Diablo PidePitis)`, 'hab'); return true;
    } },
  nair: { modo: 'combate', roles: ['a'], etiqueta: 'Tirar 3 monedas', fx: 'monedas',
    async usar(c, pid, ctx, side) {
      const r = await tirarMonedas(3, 'Nair LeBlanc', '💎', r => `${r.filter(x => x).length} cara(s): +${r.filter(x => x).length} de daño`);
      const n = r.filter(x => x).length; _ef(ctx, side, 'add', n, 'Nair LeBlanc', `${n} cara${n !== 1 ? 's' : ''}`); FX6.monedas(pid); return true;
    } },
  mirada: { modo: 'combate', roles: ['b'], etiqueta: 'Guerra de miradas', fx: 'maldicion',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Guerra de miradas', emoji: '👁️', segundos: 10, texto: `${_who(ctx.atk)} y ${_who(ctx.def)}: miraos a los ojos. El que parpadee antes pierde el combate.`, opciones: [{ label: `Parpadeó ${esc(shortName(ctx.atk))}`, value: 'b' }, { label: `Parpadeó ${esc(shortName(ctx.def))}`, value: 'a' }] });
      _ef(ctx, side, 'ganador', v, 'La mirada letal'); FX6.maldicion(FX6.puesto(v === 'a' ? ctx.def : ctx.atk)); return true;
    } },
  futuro_suegro: { modo: 'combate', roles: ['a'], etiqueta: 'Inutilizar su habilidad', fx: 'maldicion',
    async usar(c, pid, ctx, side) {
      const si = await ui.siNo({ kick: 'El futuro suegro', titulo: `¿${esc(shortName(ctx.def))} es hombre?`, emoji: '😈' });
      if (!si) { addLog('😈 El futuro suegro: el rival no es hombre, no pasa nada', 'hab'); return true; }
      _ef(ctx, side, 'noHabRival', true, 'El futuro suegro'); FX6.maldicion(FX6.puesto(ctx.def)); return true;
    } },
  osmane: { modo: 'turno', etiqueta: 'Contar secuaces', fx: 'dados',
    async usar(c, pid) {
      const [r] = await tirarDados(1, 'Osmane y sus Secuaces', '🐀', r => r[0] >= 5 ? `${r[0]}: demasiados secuaces… ¡Osmane cae!` : `${r[0]} secuaces: nueva puntuación ${r[0]}`);
      if (r >= 5) { FX6.explosion(FX6.puesto(pid), 0.7); await matarCriatura(pid, { causa: 'habilidad' }); }
      else { c._fijo = r; c._fijoDe = `Osmane · ${r} secuaces`; FX6.fiesta(FX6.puesto(pid), [0x6a6a6a, 0xb0b0b0]); addLog(`🐀 Osmane reúne ${r} secuaces: su puntuación pasa a ${r}`, 'hab'); }
      return true;
    } },
  malote: { modo: 'combate', roles: ['a'], etiqueta: 'Duelo de insultos', fx: 'rayo',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Duelo de insultos', emoji: '🤬', texto: `Por turnos, ${_who(ctx.atk)} y ${_who(ctx.def)} se dicen insultos. Pierde quien se quede en blanco.`, opciones: [{ label: `Gana ${esc(shortName(ctx.atk))}`, value: 'a' }, { label: `Gana ${esc(shortName(ctx.def))}`, value: 'b' }] });
      if (v === 'a') { _ef(ctx, side, 'directo', true, 'El malote de tu clase'); FX6.impacto(FX6.puesto(ctx.def)); } else addLog('🤬 El malote se queda sin insultos', 'hab');
      return true;
    } },
  guti_hulk: { modo: 'turno', etiqueta: 'Aplastar valores 1', fx: 'explosion',
    async usar(c, pid) {
      FX6.impacto(FX6.puesto(pid)); let n = 0;
      for (let i = 0; i < getN(); i++) {
        const p = G.players[i];
        (p.objetos || []).filter(o => (o.mod || 0) === 1).forEach(o => { p.objetos.splice(p.objetos.indexOf(o), 1); aCementerio(o); n++; });
        if (p.puesto && p.puesto !== c && (p.puesto.fuerza || 0) === 1) { FX6.explosion(FX6.puesto(i), 0.6); if (await matarCriatura(i, { por: pid, causa: 'habilidad' })) n++; }
      }
      addLog(`💚 Guti Hulk entra en acción: ${n} carta(s) de valor 1 destruidas`, 'combate'); return true;
    } },
  quebrant: { modo: 'combate', roles: ['a'], etiqueta: 'Adivinar canción', fx: 'musica',
    async usar(c, pid, ctx, side) {
      const otros = rivalesDe(pid).filter(i => i !== ctx.def);
      const dj = otros.length ? await ui.jugador({ kick: 'El Quebrantatímpanos', titulo: '¿Quién pone su última canción de Spotify?', emoji: '🎧', opciones: otros }) : null;
      const v = await ui.reto({ titulo: 'Adivina la canción', emoji: '🎧', texto: `${dj !== null ? _who(dj) + ' pone la última canción de su Spotify. ' : ''}Si ${_who(ctx.atk)} la reconoce (nombre o grupo) antes que ${_who(ctx.def)}, el ataque se duplica.`, opciones: [{ label: `La reconoce ${esc(shortName(ctx.atk))}`, value: 1 }, { label: 'No', value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'mult', 2, 'El Quebrantatímpanos'); FX6.musica(FX6.puesto(pid)); } return true;
    } },
  maiqui: { modo: 'muerte', etiqueta: 'Aguanta una vez más', fx: 'escudo',
    async salvaMuerte(c, pid) {
      if (!habUsable(c) || !tienePersonaje(pid, 'Fer', 'Kike')) return false;
      gastarHab(c); FX6.escudo(FX6.puesto(pid)); addLog(`💊 Majquitos aguanta en juego una vez más (Personaje ${personajesDe(pid).find(n => ['fer', 'kike'].includes(n))})`, 'hab'); return true;
    } },
  // ─────────── FUEGO ───────────
  romancero: { modo: 'combate', roles: ['b'], etiqueta: 'Anular el ataque', fx: 'musica',
    async usar(c, pid, ctx, side) { _ef(ctx, side, 'anula', true, 'Romancero Gitano'); FX6.musica(FX6.puesto(pid)); FX6.escudo(FX6.puesto(pid)); return true; } },
  beto_ss3: { modo: 'pasiva', ganaEmpate: true },
  nacheta: { modo: 'nada' },
  lela: { modo: 'pasiva', pasiva: (c, pid) => tienePersonaje(pid, 'Lele') ? 4 : 0 },
  dupla: { modo: 'turno', etiqueta: 'Nadie me toca', fx: 'escudo',
    async usar(c, pid) { (G._escudos = G._escudos || []).push({ pid, motivo: 'Dupla sobre ruedas' }); FX6.escudo(FX6.puesto(pid)); addLog(`🛞 Dupla sobre ruedas: nadie puede atacar a ${pName(pid)} durante una ronda`, 'hab'); return true; } },
  plaza_mayor: { modo: 'pasiva', mulBase: (c, pid) => _plaza(pid, 'plaza_menor') },
  plaza_menor: { modo: 'pasiva', mulBase: (c, pid) => _plaza(pid, 'plaza_mayor') },
  ahijado: { modo: 'debilidad', etiquetaRival: 'Contar un chiste malo', fx: 'fiesta' },
  chica_fuego: { modo: 'combate', roles: ['a'], etiqueta: 'Descartar 2 cartas', fx: 'fuego',
    disponible: (c, pid) => G.players[pid].hand.filter(x => x.tipo_carta !== 'corrupta').length >= 2,
    async usar(c, pid, ctx, side) {
      const ids = await ui.cartas({ kick: 'La chica del fuego', titulo: 'Descarta 2 cartas y suma +2', texto: 'Si prefieres no hacerlo, pulsa Cancelar.', emoji: '🔥', cartas: G.players[pid].hand.filter(x => x.tipo_carta !== 'corrupta'), n: 2, cancelar: true });
      if (!ids) return false;
      ids.forEach(u => { const x = sacarDeMano(pid, u); if (x) { aCementerio(x); contarDescarte(pid); } });
      _ef(ctx, side, 'add', 2, 'La chica del fuego', '2 cartas descartadas'); FX6.fuego(FX6.puesto(pid)); return true;
    } },
  cazabichos: { modo: 'pasiva', reintento: true },
  ruben_pesca: { modo: 'pasiva', reintento: true },
  // ─────────── AGUA ───────────
  dona_najera: { modo: 'entrada', fx: 'sagrado',
    async alEntrar(c, pid) {
      gastarHab(c); FX6.sagrado(FX6.puesto(pid)); let n = 0;
      for (let i = 0; i < getN(); i++) { const q = G.players[i].puesto; if (q && q !== c && esDe(q, 'Oscuridad')) { FX6.agua(FX6.puesto(i)); if (await matarCriatura(i, { por: pid, causa: 'habilidad' })) n++; } }
      addLog(`💧 Doña Nájera del Tejado entra en juego: ${n} carta(s) ☠ destruidas`, 'hab');
    } },
  pacense: { modo: 'pasiva', pasiva: (c) => G.players.filter(p => p.puesto && p.puesto !== c && esDe(p.puesto, 'Agua')).length },
  columbus: { modo: 'pasiva', pasiva: (c, pid) => G.players[pid].tratos || 0 },
  locomotora: { modo: 'combate', roles: ['b'], etiqueta: 'Canción de trenes', fx: 'humo',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Licencia de maquinista', emoji: '🚂', texto: `${_who(ctx.atk)} tiene que cantar una canción relacionada con trenes.`, opciones: [{ label: 'La ha cantado', value: 1 }, { label: 'No ha podido', value: 0, cls: 'danger' }] });
      if (!v) { _ef(ctx, side, 'anula', true, 'La locomotora de España'); FX6.humo(FX6.puesto(pid)); } return true;
    } },
  vidente: { modo: 'combate', roles: ['a'], etiqueta: 'Adivinar número', fx: 'magia',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Vidente de confianza', emoji: '🔮', texto: `${_who(ctx.def)} apunta en secreto un número del 1 al 10. ${_who(ctx.atk)} intenta adivinarlo.`, opciones: [{ label: 'Lo ha adivinado', value: 1 }, { label: 'Ha fallado', value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'set', 5, 'Vidente de confianza'); FX6.magia(FX6.puesto(pid), 0x7a5cff); } return true;
    } },
  // ─────────── NATURALEZA ───────────
  sabor_vida: { modo: 'combate', roles: ['a'], etiqueta: 'Que la cambie', fx: 'humo',
    disponible: (c, pid, ctx) => !!(ctx && G.players[ctx.def].puesto && esDe(G.players[ctx.def].puesto, 'Oscuridad')),
    async usar(c, pid, ctx, side) { _ef(ctx, side, 'cambiaDefensor', true, 'El sabor de la vida'); FX6.humo(FX6.puesto(ctx.def)); return true; } },
  barvel: { modo: 'ambos', roles: ['a', 'b'], etiqueta: '¿Qué estás bebiendo?', fx: 'bebida',
    async usar(c, pid) {
      const v = await ui.opcion({ kick: 'El duendecillo del Barvel', titulo: `¿Qué tiene ${esc(shortName(pid))} en la mano?`, emoji: '🍀', opciones: [{ label: '🍷 Una señora copa · +2', value: 2 }, { label: '🍺 Una cerveza · +1', value: 1 }, { label: '🙌 Va a dos manos · +3', value: 3 }, { label: 'Nada · +0', value: 0, cls: '' }] });
      if (!v) return false; sumarMod(c, v, 'El Duendecillo del Barvel', { 2: 'una señora copa', 1: 'una cerveza', 3: 'a dos manos' }[v]); FX6.bebida(FX6.puesto(pid)); addLog(`🍀 Duendecillo del Barvel: +${v}`, 'hab'); return true;
    } },
  fanso: { modo: 'combate', roles: ['b'], etiqueta: 'La vieja escuela', fx: 'escudo',
    async usar(c, pid, ctx, side) {
      const si = await ui.siNo({ kick: 'Mr. Fanso Green', titulo: `¿${esc(shortName(pid))} es más viejo que ${esc(shortName(_pidLado(ctx, _otro(side))))}?`, emoji: '🎩' });
      if (si) { _ef(ctx, side, 'noPierde', true, 'Mr. Fanso Green'); FX6.escudo(FX6.puesto(pid)); } return true;
    } },
  betotub: { modo: 'muerte',
    async alMorir(c, pid) { robarDelMazo(pid, 2); checkDiscard(pid); FX6.fiesta(FX6.asiento(pid), [0xffd25a, 0x7fd0ff]); addLog(`🌞 Los Betottubbies: ${pName(pid)} roba dos cartas por lo bien que lo ha hecho`, 'hab'); } },
  lidionton: { modo: 'pasiva', pasiva: (c) => G.players.filter(p => p.puesto && p.puesto !== c && esDe(p.puesto, 'Agua', 'Oscuridad')).length },
  betinho: { modo: 'pasiva', pasiva: (c, pid, rival) => { if (!rival || !tienePersonaje(pid, 'Beto')) return 0; const r = duenoDe(rival); return r >= 0 ? sumaObjetos(r) : 0; } },
  motumbo: { modo: 'combate', roles: ['a', 'b'], etiqueta: 'Sacar la lengua', fx: 'corazones',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'El tamaño importa', emoji: '👅', texto: `${_who(ctx.atk)} y ${_who(ctx.def)}: sacad la lengua.`, opciones: [{ label: `La tiene más larga ${esc(shortName(pid))}`, value: 1 }, { label: 'Su rival', value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'mult', 2, 'Motumbo'); FX6.corazones(FX6.puesto(pid)); } return true;
    } },
  badpowell: { modo: 'pasiva', pasiva: (c, pid) => tienePersonaje(pid, 'Naiara', 'Laura') ? 1 : 0 },
  alvarito: { modo: 'muerte',
    async alMorir(c, pid, por) {
      if (por === null || por === undefined) return;
      await ui.reto({ titulo: 'Un leve pareado', emoji: '📜', texto: `${_who(por)} tiene que dedicarle un pareado a Alvarito, que en paz descanse.`, opciones: [{ label: 'Pareado dicho', value: 1 }] });
      FX6.musica(FX6.asiento(por)); addLog(`📜 ${pName(por)} dedica un pareado a Alvarito`, 'hab');
    } },
  guerrera: { modo: 'pasiva', inmune: (c, pid, rival) => !!rival && esDe(rival, 'Oscuridad') },
  desokup: { modo: 'pasiva', alGanar: async (c, pid, vencido) => {
    if ((c._combates || 0) !== 1) return;
    const b = G.players[vencido].banca; if (b && b.lugar) { aCementerio(b.lugar); addLog(`🔨 Desokupador: ${pName(vencido)} pierde también su Lugar (${b.lugar.name})`, 'hab'); b.lugar = null; FX6.impacto(FX6.asiento(vencido)); }
  } },
  // ─────────── LUZ ───────────
  ignacio: { modo: 'combate', roles: ['a'], etiqueta: 'Que me halaguen', fx: 'sagrado',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Tírale la caña', emoji: '😇', texto: `Alguien de la mesa tiene que halagar o tirarle la caña a ${_who(pid)}.`, opciones: [{ label: 'Lo ha conseguido', value: 1 }, { label: 'Nadie lo ha hecho', value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'mult', 2, 'Ignacio VI de Extremadura'); FX6.sagrado(FX6.puesto(pid)); } return true;
    } },
  harry: { modo: 'combate', roles: ['a'], etiqueta: '¿Bebió ayer?', fx: 'magia',
    async usar(c, pid, ctx, side) {
      const si = await ui.siNo({ kick: 'Harry Pottix', titulo: `¿${esc(shortName(ctx.def))} bebió algo de alcohol ayer?`, emoji: '🪄', texto: 'Por poco que fuese.' });
      if (si) { _ef(ctx, side, 'mult', 2, 'Harry Pottix'); FX6.magia(FX6.puesto(pid), 0xffd25a); } return true;
    } },
  ferfeccion: { modo: 'turno', etiqueta: 'Todos valen 1', fx: 'sagrado',
    async usar(c, pid) { G.ferfeccion = { pid, uid: c.uid }; FX6.sagrado(v3(0, TABLE_TOP, 0), 0xfff1c0); addLog(`✨ La Ferfección: toda criatura en juego vale 1 hasta que ${pName(pid)} ataque`, 'hab'); return true; } },
  mesuten: { modo: 'combate', roles: ['b'], etiqueta: 'Echar un pulso', fx: 'impacto',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Pulso', emoji: '💪', texto: `${_who(ctx.atk)} contra ${_who(ctx.def)}: echad un pulso.`, opciones: [{ label: `Gana ${esc(shortName(ctx.def))}`, value: 1 }, { label: `Gana ${esc(shortName(ctx.atk))}`, value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'anula', true, 'El Mesuten'); FX6.impacto(FX6.puesto(pid)); } return true;
    } },
  florentino: { modo: 'combate', roles: ['a', 'b'], etiqueta: 'Hacer bizums', fx: 'monedas',
    async usar(c, pid, ctx, side) {
      const riv = _pidLado(ctx, _otro(side)), max = fzEf(riv, c);
      const n = await ui.numero({ kick: 'Florentino Paniagua', titulo: `¿Cuántos bizums de 1 € le has hecho a ${esc(shortName(riv))}?`, emoji: '💶', texto: `Te sumas un punto por bizum, hasta el poder de su criatura (${max}).`, min: 0, max: Math.max(0, Math.min(10, max)) });
      if (!n) return false; _ef(ctx, side, 'add', n, 'Florentino Paniagua', `${n} bizum${n > 1 ? 's' : ''}`); FX6.monedas(pid); return true;
    } },
  regidor: { modo: 'combate', roles: ['a', 'b'], etiqueta: 'Votación', fx: 'magia',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Votación democrática', emoji: '🗳️', texto: 'Los demás votan a favor o en contra. El derrotado democráticamente resta 1 punto a su criatura.', opciones: [{ label: `Pierde ${esc(shortName(ctx.atk))}`, value: 'a' }, { label: `Pierde ${esc(shortName(ctx.def))}`, value: 'b' }] });
      ctx.efectos.push({ side: v, fuente: 'hab', origen: side, kind: 'add', v: -1, nombre: 'Regidor de Ledesma' }); FX6.magia(FX6.puesto(_pidLado(ctx, v)), 0xb0302a); return true;
    } },
  viryenia: { modo: 'pasiva', pasiva: (c) => c._cuentaTratos || 0 },
  loca_gatos: { modo: 'combate', roles: ['b'], etiqueta: 'Mis mascotas', fx: 'escudo',
    async usar(c, pid, ctx, side) {
      const tiene = await ui.siNo({ kick: 'La loca de los gatos', titulo: `¿${esc(shortName(pid))} tiene mascota?`, emoji: '🐈' });
      if (!tiene) return true;
      const v = await ui.reto({ titulo: '¿Cómo se llaman?', emoji: '🐈', texto: `${_who(ctx.atk)} tiene que decir el nombre (o los nombres) de las mascotas de ${_who(pid)}.`, opciones: [{ label: 'Los sabe', value: 1 }, { label: 'No los sabe', value: 0, cls: 'danger' }] });
      if (!v) { _ef(ctx, side, 'noPierde', true, 'La loca de los gatos'); FX6.escudo(FX6.puesto(pid)); } return true;
    } },
  hombre_burs: { modo: 'muerte',
    async alMorir(c, pid, por) {
      if (por === null || por === undefined) return;
      const objs = G.players[por].objetos || []; if (!objs.length) return;
      const ids = await ui.cartas({ kick: 'El hombre bursátil', titulo: `La banca se queda con todo: elige un objeto de ${shortName(por)}`, emoji: '💹', cartas: objs, n: 1 });
      const o = ids && objs.find(x => x.uid === ids[0]); if (!o) return;
      G.players[por].objetos.splice(G.players[por].objetos.indexOf(o), 1); G.players[pid].hand.push(o); checkDiscard(pid);
      FX6.robo(por, pid); addLog(`💹 El hombre bursátil: ${pName(pid)} se queda con ${o.name} de ${pName(por)}`, 'hab');
    } },
  javihg: { modo: 'pasiva', pasiva: () => G.phase >= 3 ? 2 : G.phase === 2 ? 1 : 0 },
  mig_mola: { modo: 'combate', roles: ['b'], etiqueta: 'Hazme un porro', fx: 'humo',
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: '¿Molas tanto como yo?', emoji: '🌿', texto: `${_who(ctx.atk)} tiene que «hacerle un porro» a ${_who(pid)}.`, opciones: [{ label: 'Lo ha conseguido', value: 1 }, { label: 'No ha podido', value: 0, cls: 'danger' }] });
      if (!v) { ctx.efectos.push({ side: 'a', fuente: 'hab', origen: side, kind: 'add', v: -1, nombre: 'Miguel Mola Mucho' }); FX6.humo(FX6.puesto(ctx.atk)); } return true;
    } },
  // ─────────── HÍBRIDAS (doble tipo) ───────────
  ghost_driver: _HYB(['Oscuridad', 'Fuego'], ['Luz', 'Agua']),
  femme_fatale: _HYB(['Oscuridad', 'Luz'], ['Planta', 'Agua']),
  von_hof: _HYB(['Agua', 'Fuego'], ['Planta', 'Oscuridad']),
  marine: _HYB(['Luz', 'Fuego'], ['Agua', 'Oscuridad']),
  batanas: _HYB(['Fuego', 'Planta'], ['Luz', 'Oscuridad']),
  elias: _HYB(['Planta', 'Luz'], ['Agua', 'Fuego']),
  alba_caves: _HYB(['Oscuridad', 'Agua'], ['Luz', 'Planta']),
  pinto_loco: _HYB(['Luz', 'Agua'], ['Planta', 'Fuego']),
  aristoclaudio: _HYB(['Planta', 'Oscuridad'], ['Fuego', 'Luz']),
  oleada: _HYB(['Agua', 'Planta'], ['Oscuridad', 'Fuego']),
  // ─────────── LEGENDARIAS ───────────
  sddt: { modo: 'turno', etiqueta: 'Turno extra', fx: 'tiempo',
    pasiva: (c, pid) => tienePersonaje(pid, 'Alex', 'Sergy') ? 1 : 0,
    disponible: (c, pid) => G.turn === pid && !G._esExtra && !G.players[pid].extraTurn,
    async usar(c, pid) { G.players[pid].extraTurn = true; FX6.tiempo(FX6.puesto(pid)); addLog(`⏳ Señores del Tiempo: ${pName(pid)} jugará un turno más`, 'hab'); return true; } },
  neo: { modo: 'pasiva', pasiva: (c) => c._cuentaDescartes || 0 },
  okto: { modo: 'turno', etiqueta: '¡Prost!', fx: 'fiesta',
    async usar(c, pid) {
      FX6.fiesta(v3(0, TABLE_TOP, 0), [0xffd25a, 0xffffff, 0x3f86cf]); FX6.bebida(FX6.puesto(pid));
      await ui.reto({ titulo: 'Zum Wohl!', emoji: '🍺', texto: 'Zum Ruhm aller hier Anwesenden wird der Country Club gegründet. Lasst uns bei einem guten Getränk feiern. ¡Brindad todos!', opciones: [{ label: '¡Prost!', value: 1 }] });
      addLog('🍺 OktoberFer: ¡Prost! (brindis general, sin efecto en el juego)', 'hab'); return true;
    } },
  pluton: { modo: 'turno', etiqueta: 'Recuperar del cementerio', fx: 'maldicion',
    disponible: () => G.cementerio.length > 0,
    async usar(c, pid) { const x = G.cementerio.splice(Math.floor(gRnd() * G.cementerio.length), 1)[0]; G.players[pid].hand.push(x); checkDiscard(pid); FX6.maldicion(FX6.cementerio()); addLog(`🔱 Plutón saca del cementerio ${x.emoji || ''} ${x.name}`, 'hab'); return true; } },
  cid: { modo: 'turno', etiqueta: 'Conquistar un Lugar', fx: 'impacto',
    disponible: (c, pid) => rivalesDe(pid).some(i => G.players[i].banca.lugar),
    async usar(c, pid) {
      const t = await ui.jugador({ kick: 'Alberto Díaz de Vivar', titulo: '¿De quién conquistas el Lugar?', emoji: '⚔️', opciones: rivalesDe(pid).filter(i => G.players[i].banca.lugar), cancelar: true }); if (t === null) return false;
      if (await reaccion({ actor: pid, objetivo: t, tipo: 'habilidad', nombre: 'Alberto Díaz de Vivar' }) !== 'ok') return true;
      const mine = G.players[pid].banca; if (mine.lugar) { G.players[pid].hand.push(mine.lugar); checkDiscard(pid); }
      mine.lugar = G.players[t].banca.lugar; G.players[t].banca.lugar = null; marcarDesvalijado(t, pid, 'lugar');
      FX6.robo(t, pid); addLog(`⚔️ Alberto Díaz de Vivar conquista ${mine.lugar.name} de ${pName(t)}`, 'hab'); checkAfin(pid); return true;
    } },
  nacheti: { modo: 'turno', etiqueta: 'Última del cementerio', fx: 'maldicion',
    disponible: (c) => G.cementerio.length > 0 && !c._nachUsado,
    async usar(c, pid) { const n = tienePersonaje(pid, 'Nacho') ? 2 : 1; const got = G.cementerio.splice(-n, n); got.forEach(x => G.players[pid].hand.push(x)); c._nachUsado = true; checkDiscard(pid); FX6.maldicion(FX6.cementerio()); addLog(`🌹 Nachetilla del Toboso recupera ${got.map(x => x.name).join(' y ')}`, 'hab'); return true; } },
  patron: { modo: 'pasiva', inmune: (c, pid, rival) => !!rival && !esDe(rival, 'Oscuridad', 'Legendaria') },
  zurdo_leg: { modo: 'turno', etiqueta: 'Tirar 3 monedas', fx: 'monedas',
    async usar(c, pid) {
      const r = await tirarMonedas(3, 'El Zurdo', '🪙', r => { const k = r.filter(x => !x).length; return k ? `${k} cruz(es): +${k}` : 'Ninguna cruz: nadie podrá atacarte esta ronda'; });
      const k = r.filter(x => !x).length;
      if (k) { sumarMod(c, k, 'El Zurdo', `${k} ${k > 1 ? 'cruces' : 'cruz'}`); FX6.monedas(pid); } else { (G._escudos = G._escudos || []).push({ pid, motivo: 'El Zurdo' }); FX6.escudo(FX6.puesto(pid)); }
      addLog(`🪙 El Zurdo: ${k ? '+' + k : 'nadie puede atacarle esta ronda'}`, 'hab'); return true;
    } },
  elvira_leg: { modo: 'pasiva', pasiva: (c, pid) => tienePersonaje(pid, 'Elvira') ? 2 : 0, inmune: (c, pid, rival) => !!rival && esDe(rival, 'Planta') },
  payo: { modo: 'turno', etiqueta: 'Robar a los rivales', fx: 'robo',
    disponible: (c, pid) => rivalesDe(pid).some(i => G.players[i].hand.length),
    async usar(c, pid) {
      const hechos = new Set(); let n = 0;
      while (true) {
        const ops = rivalesDe(pid).filter(i => !hechos.has(i) && G.players[i].hand.length);
        if (!ops.length || fzEf(pid) <= 0) break;
        const t = await ui.jugador({ kick: `Payo Guirí Ratero · fuerza ${fzEf(pid)}`, titulo: n ? '¿Robas a alguien más?' : '¿A quién robas?', emoji: '🧳', texto: 'Una carta al azar por rival. Cada robo resta 1 punto a esta criatura.', opciones: ops, cancelar: true });
        if (t === null) break;
        hechos.add(t);
        if (await reaccion({ actor: pid, objetivo: t, tipo: 'habilidad', nombre: 'Payo Guirí Ratero' }) !== 'ok') continue;
        await robarAlAzar(t, pid, 1); n++; sumarMod(c, -1, 'Payo Guirí Ratero', `${n} carta${n > 1 ? 's' : ''} robada${n > 1 ? 's' : ''}`); FX6.robo(t, pid);
      }
      checkDiscard(pid); addLog(`🧳 Payo Guirí Ratero roba ${n} carta(s) (−${n})`, 'hab'); return n > 0;
    } },
  supernenas: { modo: 'turno', etiqueta: 'Tirar el dado 3 veces', fx: 'dados',
    async usar(c, pid) {
      const r = await tirarDados(3, 'Las Supernenas', '💥', r => r.includes(3) ? '¡Ha salido un 3! X = 9' : 'Sin suerte: tira otra vez');
      let X = 9;
      if (!r.includes(3)) { const [r2] = await tirarDados(1, 'Las Supernenas', '💥', r => `X = ${r[0]}`); X = r2; }
      c._fijo = X; c._fijoDe = `Las Supernenas · X = ${X}`; FX6.fiesta(FX6.puesto(pid), [0xff6ec7, 0x7fd0ff, 0x8aff7a]); addLog(`💥 Las Supernenas: X = ${X}`, 'hab'); return true;
    } },
  perlita_l: { modo: 'pasiva', pasiva: (c, pid, rival) => (rival && esDe(rival, 'Legendaria') ? 1 : 0) + (tienePersonaje(pid, 'Alex') ? 1 : 0) },
  dofla: { modo: 'auto' },
  padre: { modo: 'pasiva', pasiva: (c, pid) => G.players[pid].ferlaner || 0 },
  mario_atom: { modo: 'auto' },
  espa_baja: { modo: 'combate', roles: ['a', 'b'], etiqueta: 'Saltarse el combate', fx: 'humo',
    pasiva: (c, pid) => tienePersonaje(pid, 'Lele') ? 4 : 0,
    async usar(c, pid, ctx, side) {
      const r = await tirarEspecial('Español de Baja', '🤒', r => r ? '«+»: se salta el enfrentamiento' : '«−»: toca luchar');
      if (r) { _ef(ctx, side, 'anula', true, 'Español de Baja'); FX6.humo(FX6.puesto(pid)); } return true;
    } },
  imperio: { modo: 'combate', roles: ['b'], etiqueta: '¿Cuántos idiomas?', fx: 'escudo',
    pasiva: (c, pid) => tienePersonaje(pid, 'Beto') ? 1 : 0,
    async usar(c, pid, ctx, side) {
      const v = await ui.reto({ titulo: 'Idiomas', emoji: '🌍', texto: `¿Habla ${_who(pid)} más idiomas que ${_who(ctx.atk)}? Habrá que verlo.`, opciones: [{ label: `Sí, ${esc(shortName(pid))}`, value: 1 }, { label: 'No', value: 0, cls: '' }] });
      if (v) { _ef(ctx, side, 'anula', true, "Imperio Bompiani D'Ancora"); FX6.escudo(FX6.puesto(pid)); } return true;
    } },
  incomb: { modo: 'combate', roles: ['a', 'b'], etiqueta: 'Cara o cruz', fx: 'monedas',
    pasiva: () => { const m = new Date().getMonth() + 1; return (m === 7 || m === 8) ? 2 : (m === 1 || m === 2) ? -2 : 0; },
    disponible: () => { const m = new Date().getMonth() + 1; return ![1, 2, 7, 8].includes(m); },
    async usar(c, pid, ctx, side) {
      const pide = await ui.opcion({ kick: 'Incombustible señor de la noche', titulo: '¿Cara o cruz?', emoji: '🌙', opciones: [{ label: 'Cara', value: true }, { label: 'Cruz', value: false }] });
      const [r] = await tirarMonedas(1, 'Incombustible señor de la noche', '🌙', r => r[0] === pide ? '¡Aciertas! +1' : 'Fallas: −1');
      _ef(ctx, side, 'add', r === pide ? 1 : -1, 'Incombustible señor de la noche'); if (r === pide) FX6.monedas(pid); else FX6.humo(FX6.puesto(pid), 0.6); return true;
    } },
  santos: { modo: 'pasiva', inmuneSantos: true },
  jose_invoke: { modo: 'nada' },
  jose_real: { modo: 'nada' },
};
function _plaza(pid, otra) {
  const enJuego = G.players.some(p => p.puesto && habId(p.puesto) === otra), enMano = G.players[pid].hand.some(c => c.hab && c.hab.id === otra);
  if (enJuego || enMano) return 3;
  return tienePersonaje(pid, 'Plaza') ? 2 : 1;
}
function contarDescarte(pid) { const c = G.players[pid].puesto; if (c && habId(c) === 'neo') { c._cuentaDescartes = (c._cuentaDescartes || 0) + 1; addLog(`🤖 Neo Nàjerayx +1 (descarte)`, 'hab'); } }
function marcarDesvalijado(victima, ladron, tipo) { (G._desvalijos = G._desvalijos || []).push({ victima, ladron, tipo, ronda: G.round }); }
// descripción corta del modo para la interfaz
function habModoTxt(c) {
  const H = HABS[habId(c)]; if (!H) return '';
  return { pasiva: 'Siempre activa', turno: 'Se usa en tu turno', combate: 'Se usa en combate', ambos: 'En tu turno o en combate', entrada: 'Al entrar en juego', muerte: 'Al morir', auto: 'Automática', debilidad: 'La activa el rival', nada: 'Sin efecto en el juego' }[H.modo] || '';
}
