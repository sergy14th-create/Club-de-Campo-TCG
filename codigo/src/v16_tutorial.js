// ══════════════ v16 · TUTORIAL: CÓMO SE JUEGA, PASO A PASO ══════════════
// Sale del manual «Club de Campo · El juego» (S & L, 2023, v1.1), contado como se juega en la app.
// 13 temas con sus pasos, dibujos con las cartas de verdad y una pregunta al final de cada tema.

const T16_KEY = 'cdc_tutorial16';
const T16 = { c: 0, p: 0, estado: null, quiz: null };
function _t16Estado() { if (!T16.estado) { try { T16.estado = JSON.parse(localStorage.getItem(T16_KEY) || 'null'); } catch (e) { } T16.estado = T16.estado || { hecho: {}, ultimo: [0, 0] }; } return T16.estado; }
function _t16Guarda() { try { localStorage.setItem(T16_KEY, JSON.stringify(T16.estado)); } catch (e) { } }

// ── Cartas de verdad para los dibujos ──
const _T16IMG = {};
function _t16Carta(k) {
  const pool = id => { const t = (typeof POOL !== 'undefined' ? POOL : []).find(x => x.id === id); return t ? cartaDeTpl(t) : null; };
  const per = PERSONAJES_CARTAS[0];
  const M = {
    criatura: () => pool('valle_gogh'), criatura2: () => pool('augusto'), legendaria: () => pool('leg_padre'),
    instantanea: () => pool('i_vasqno'), hechizo: () => pool('h_pacto'), objeto: () => pool('obj_estos'),
    personaje: () => ({ ...per, tipo_carta: 'personaje', personaje: per.name, red: true, uid: 't16per' }),
    elemento: () => ({ id: 'el_' + per.id, name: per.elemento, emoji: per.elEmoji, tipo_carta: 'elemento', personaje: per.name, red: true, uid: 't16el' }),
    lugar: () => ({ id: 'lu_' + per.id, name: per.lugar, emoji: per.luEmoji, tipo_carta: 'lugar', personaje: per.name, red: true, uid: 't16lu' }),
    fase: () => ({ id: 'fase', name: 'Cambio de fase', tipo_carta: 'fase', uid: 't16fa' }),
    fin: () => ({ id: 'fin_partida', name: 'Directed by Robert B. Weide', emoji: '🎬', tipo_carta: 'fin_partida', uid: 't16fin' }),
    corrupta: () => ({ ...CORRUPTA_TPL, uid: 't16co' }),
    escalera: () => ({ ...ESCALERA14 }),
  };
  ['jose_nostalgico', 'jose_reflexivo', 'jose_irascible', 'jose_chistoso', 'jose_romantico'].forEach((id, i) => M['jose' + i] = () => pool(id));
  if (_T16IMG[k] === undefined) { let u = null; try { const c = M[k] && M[k](); const cv = c && _makeFaceRaw(c); u = cv ? cv.toDataURL('image/jpeg', 0.86) : null; } catch (e) { } _T16IMG[k] = u; }
  return _T16IMG[k];
}
const _c16 = (k, pie = '', cls = '') => `<figure class="t16-c ${cls}" data-c="${k}"><span></span>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const _fer16 = () => typeof FER15 !== 'undefined' ? `<img class="t16-fer" src="${FER15}" alt="Ficha Ferlaner">` : '🪙';

// ── Dibujos ──
const F16 = {
  puntos: () => `<div class="t16-pts">
      <div>${_fer16()}<b>3 puntos</b><small>cada Ficha Ferlaner</small></div>
      <div><span class="t16-big">🍺</span><b>1 punto</b><small>cada Ficha de Trato</small></div>
      <div><span class="t16-big">👤🏠✨</span><b>5 puntos</b><small>Afinidad: Personaje, Lugar y Elemento a la vez</small></div></div>`,
  mesa: fase => {   // la mesa vista desde arriba: tú abajo; «derecha» es el siguiente en jugar
    const P = [[0, 'Tú'], [1, 'Derecha'], [2, ''], [3, ''], [4, 'Izquierda']], R = 92, cx = 130, cy = 118;
    const pos = i => { const a = Math.PI / 2 - i * 2 * Math.PI / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
    const obj = fase === 1 ? [1] : fase === 2 ? [1, 4] : [1, 2, 3, 4];
    const fl = obj.map(i => { const [x0, y0] = pos(0), [x1, y1] = pos(i), k = 0.78; return `<line x1="${x0}" y1="${y0}" x2="${x0 + (x1 - x0) * k}" y2="${y0 + (y1 - y0) * k}" class="t16-fl" marker-end="url(#t16f)"/>`; }).join('');
    return `<div class="t16-mesa"><svg viewBox="0 0 260 236"><defs><marker id="t16f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#b0302a"/></marker></defs>
      <circle cx="${cx}" cy="${cy}" r="70" fill="#23558a" stroke="#6e4a16" stroke-width="9"/><circle cx="${cx}" cy="${cy}" r="60" fill="none" stroke="#f0d48a" stroke-opacity=".5" stroke-dasharray="3 4"/>
      ${fl}${P.map(([i, t]) => { const [x, y] = pos(i), on = obj.includes(i); return `<g class="t16-sit${i === 0 ? ' yo' : on ? ' on' : ''}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}">${i === 0 ? '🙂' : on ? '🎯' : '🙂'}</text>${t ? `<text class="lb" x="${x}" y="${y + (i === 0 ? 33 : -23)}">${t}</text>` : ''}</g>`; }).join('')}
      </svg><div class="t16-fases">${[1, 2, 3].map(f => `<button class="${f === fase ? 'on' : ''}" onclick="T16.mesa(${f})">Fase ${f}</button>`).join('')}</div></div>`;
  },
  cartas: ks => `<div class="t16-fila">${ks.map(([k, pie]) => _c16(k, pie)).join('')}</div>`,
  zona: () => `<div class="t16-zona">
      <div class="t16-centro"><div>${_c16('criatura2', 'Cementerio', 'mini boca')}</div><div><img class="t16-dorso" src="${CB_BLUE}" alt=""><small>Mazo</small></div></div>
      <div class="t16-tuyo">
        <div class="z puesto">${_c16('criatura', 'Puesto activo')}</div>
        <div class="z banca"><div class="t16-tres">${_c16('personaje', '', 'mini')}${_c16('lugar', '', 'mini')}${_c16('elemento', '', 'mini')}</div><small>Banca: Personaje, Lugar y Elemento</small></div>
        <div class="z fichas"><div>${_fer16()}${_fer16()}${_fer16()}</div><small>3 Fichas Ferlaner para empezar</small></div>
      </div>
      <div class="t16-mano">${Array.from({ length: 6 }, (_, i) => `<img src="${CB_BLUE}" style="--i:${i - 2.5}" alt="">`).join('')}<small>Tu mano: hasta 6 cartas, que solo ves tú</small></div></div>`,
  turno: k => `<div class="t16-pasos">${['Preparar', 'Robar', 'Trato', 'Hechizo', 'Atacar'].map((t, i) => `<div class="${i === k ? 'on' : i < k ? 'ya' : ''}"><b>${i}</b><span>${t}</span></div>`).join('<i></i>')}</div>`,
  trato: () => `<div class="t16-meld">
      <div class="fila"><span class="bo a">¡Limón!</span><span class="bo b">¡Pelota!</span></div><div class="t16-x">❌ No coinciden: otra vez</div>
      <div class="fila"><span class="bo a">¡Esfera!</span><span class="bo b">¡Esfera!</span></div><div class="t16-x ok">✅ ¡Trato cerrado! Una Ficha de Trato 🍺 para cada uno</div></div>`,
  respuesta: () => `<div class="t16-mock"><small>Turno de respuesta</small><b>Zurdo te lanza un hechizo</b>${_c16('hechizo', '', 'mini')}<p>«Pacto de Intereses». ¿Respondes?</p><div><span>😎 Va a ser que no: anularlo</span><span>No responder</span></div></div>`,
  objeto: () => `<div class="t16-fila eq">${_c16('objeto', 'Objeto +2')}<b class="t16-op">+</b>${_c16('criatura', 'Criatura, fuerza 2')}<b class="t16-op">=</b><div class="t16-res">Fuerza<br><b>4</b></div></div>`,
  combate: () => `<div class="t16-fila eq">${_c16('criatura', 'Fuerza 2 🔥')}<b class="t16-op">&gt;</b>${_c16('criatura2', 'Fuerza 1 💧')}</div><p class="t16-pie">Gana la de más fuerza; la otra se va al cementerio.</p>`,
  rueda: sel => {
    const T = ['Luz', 'Planta', 'Oscuridad', 'Agua', 'Fuego'], E = { Luz: '☀️', Planta: '🌿', Oscuridad: '💀', Agua: '💧', Fuego: '🔥' }, R = 82, cx = 120, cy = 108;
    const pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
    let fl = '';
    T.forEach((t, i) => [1, 2].forEach(d => { const j = (i + d) % 5, [x0, y0] = pos(i), [x1, y1] = pos(j), k0 = 0.22, k1 = 0.78, cls = !sel ? '' : t === sel ? ' gana' : T[j] === sel ? ' pierde' : ' off';
      fl += `<line class="t16-fl${cls}" x1="${x0 + (x1 - x0) * k0}" y1="${y0 + (y1 - y0) * k0}" x2="${x0 + (x1 - x0) * k1}" y2="${y0 + (y1 - y0) * k1}" marker-end="url(#t16r${cls.trim() || 'n'})"/>`; }));
    const mk = (id, c) => `<marker id="t16r${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
    const i = T.indexOf(sel), txt = sel ? `<b>${E[sel]} ${sel}</b> gana a ${T[(i + 1) % 5]} y ${T[(i + 2) % 5]}, y pierde contra ${T[(i + 4) % 5]} y ${T[(i + 3) % 5]}.` : 'Toca un tipo para ver a quién gana y contra quién pierde.';
    return `<div class="t16-rueda"><svg viewBox="0 0 240 216"><defs>${mk('n', '#6e4a16')}${mk('gana', '#2f7d3a')}${mk('pierde', '#b0302a')}${mk('off', 'rgba(110,74,22,.25)')}</defs>${fl}
      ${T.map((t, i) => { const [x, y] = pos(i); return `<g class="t16-tipo${t === sel ? ' sel' : ''}" onclick="T16.rueda('${t}')"><circle cx="${x}" cy="${y}" r="22"/><text x="${x}" y="${y + 7}">${E[t]}</text><text class="lb" x="${x}" y="${y + (y > cy ? 36 : -27)}">${t}</text></g>`; }).join('')}</svg><p class="t16-pie">${txt}</p></div>`;
  },
  habs: () => `<div class="t16-habs"><div><span>🛡️</span><b>Defensiva</b><small>Para aguantar mejor un combate</small></div><div><span>🗡️</span><b>Ofensiva</b><small>Para pegar más fuerte</small></div><div><span>⚒️</span><b>Bonus</b><small>Para mejorar sus números</small></div></div>`,
  indefenso: () => `<div class="t16-indef"><div class="hueco">Sin criatura</div><span class="t16-flecha">➜</span><div>${_fer16()}<small>Le quitas 1 Ficha Ferlaner</small></div></div>`,
  afinidad: () => `<div class="t16-fila eq">${_c16('personaje', 'Naiara')}<b class="t16-op">+</b>${_c16('elemento', '+1 carta al robar')}<b class="t16-op">+</b>${_c16('lugar', 'Mano de 7')}</div><p class="t16-pie">Los tres activos a la vez: <b>Afinidad, +5 puntos</b> al final.</p>`,
  jose: () => `<div class="t16-fila eq"><div class="t16-abanico">${[0, 1, 2, 3, 4].map(i => _c16('jose' + i, '', 'mini')).join('')}</div><b class="t16-op">=</b>${_c16('escalera', 'Fuerza 20')}</div>`,
  final: () => `<table class="t16-tabla"><tr><th>Jugador</th><th>Ferlaner</th><th>Tratos</th><th>Afinidad</th><th>Total</th></tr>
      <tr class="gana"><td>Tú</td><td>4 × 3 = 12</td><td>3</td><td>5</td><td><b>20</b></td></tr><tr><td>Zurdo</td><td>5 × 3 = 15</td><td>2</td><td>—</td><td><b>17</b></td></tr>
      <tr class="muerto"><td>More ☠️</td><td>7 × 3 = 21</td><td>1</td><td>—</td><td>No puede ganar</td></tr></table>`,
};

// ── Los temas ──
const TUTO16 = [
  { id: 'objetivo', ico: '🎯', t: 'De qué va', pasos: [
    { t: 'Una noche cualquiera en el Club', h: `<p>Es viernes y la pandilla ha quedado en la terraza. En el juego <b>cada uno es uno de vosotros</b>: al empezar te toca un <b>Personaje</b> al azar.</p><p>Durante la noche intentarás hacerte con el <b>Lugar</b> y el <b>Elemento</b> de tu Personaje, cerrar tratos y atacar a las criaturas de los demás.</p>`, f: () => F16.cartas([['personaje', 'Tu Personaje'], ['lugar', 'Su Lugar'], ['elemento', 'Su Elemento']]) },
    { t: 'Cómo se gana', h: `<p>Al final de la noche gana quien tenga <b>más puntos</b>.</p><p>Las <b>Fichas Ferlaner</b> se consiguen atacando: si dejas a un rival sin criaturas, queda <b>indefenso</b> y le puedes quitar una.</p>`, f: () => F16.puntos() },
  ], q: { p: '¿Cuántos puntos vale cada Ficha Ferlaner al final?', o: ['1 punto', '3 puntos', '5 puntos'], ok: 1, e: 'Cada Ficha Ferlaner son 3 puntos; las de Trato, 1; y la Afinidad completa, 5.' } },

  { id: 'cartas', ico: '🃏', t: 'Las cartas', pasos: [
    { t: 'Criaturas', h: `<p>Son tus luchadoras. Cada una tiene su <b>fuerza</b> (el número de abajo) y un <b>tipo</b>: Planta 🌿, Fuego 🔥, Agua 💧, Luz ☀️ u Oscuridad 💀.</p><p>Las <b>Legendarias</b> son más fuertes y pueden usar su habilidad en todos los combates.</p>`, f: () => F16.cartas([['criatura', 'Criatura'], ['legendaria', 'Legendaria']]) },
    { t: 'Hechizos, instantáneas y objetos', h: `<ul><li><b>Hechizo</b>: en tu turno, antes de atacar.</li><li><b>Instantánea</b>: en cualquier momento, también en el turno de otro.</li><li><b>Objeto</b>: se le pone a una criatura y le sube o le baja la fuerza.</li></ul>`, f: () => F16.cartas([['hechizo', 'Hechizo'], ['instantanea', 'Instantánea'], ['objeto', 'Objeto']]) },
    { t: 'Personaje, Lugar y Elemento', h: `<p>Son las cartas de <b>dorso rojo</b>. Van mezcladas con las demás en el mazo y se ponen en juego en tu <b>Banca</b>.</p><p>Cada Personaje tiene su Lugar y su Elemento: juntarlos da premios (lo verás en su tema).</p>`, f: () => F16.cartas([['personaje', 'Personaje'], ['lugar', 'Lugar'], ['elemento', 'Elemento']]) },
    { t: 'Las especiales', h: `<ul><li><b>Cambio de fase</b>: hace avanzar la noche.</li><li><b>Fin de partida</b>: quien la roba, acaba la partida.</li><li><b>Carta Corrupta</b>: mientras la tengas, no puedes ganar.</li><li><b>Jose Escalera Real</b>: el comodín más poderoso, se invoca con los 5 Joses.</li></ul>`, f: () => F16.cartas([['fase', 'Cambio de fase'], ['fin', 'Fin de partida'], ['corrupta', 'Corrupta'], ['escalera', 'Escalera Real']]) },
  ], q: { p: '¿Qué carta puedes usar durante el turno de un rival?', o: ['Un hechizo', 'Una instantánea', 'Un objeto'], ok: 1, e: 'Las instantáneas se usan en cualquier momento. Los hechizos y los objetos, solo en tu turno.' } },

  { id: 'mesa', ico: '🪑', t: 'Tu sitio en la mesa', pasos: [
    { t: 'Lo que tienes delante', h: `<ul><li><b>Puesto activo</b>: la criatura que lucha por ti. Una vez puesta, no vuelve a la mano.</li><li><b>Banca</b>: como mucho 1 Personaje, 1 Lugar y 1 Elemento.</li><li><b>Fichas</b>: empiezas con 3 Ferlaner. Las de Trato llegan con los tratos. Todas a la vista.</li><li><b>Mano</b>: hasta 6 cartas. Los demás no las ven.</li></ul>`, f: () => F16.zona() },
    { t: 'El centro de la mesa', h: `<p>El <b>mazo</b> está boca abajo: nadie lo mira ni le cambia el orden, salvo que una carta lo diga.</p><p>El <b>cementerio</b>, al lado, boca arriba: ahí va todo lo que se elimina o se gasta.</p>`, f: () => F16.zona() },
  ], q: { p: 'Normalmente, ¿cuántas cartas puedes tener en la mano?', o: ['5', '6', '8'], ok: 1, e: 'Seis. Con tu Lugar activo, siete.' } },

  { id: 'fases', ico: '🌙', t: 'Las tres fases de la noche', pasos: [
    { t: 'Fase 1 · Todo tranquilo', h: `<p>Empieza la noche y las conversaciones son ordenadas: <b>solo puedes atacar al jugador de tu derecha</b>, el siguiente en jugar.</p><p>Toca las fases de debajo del dibujo para compararlas.</p>`, f: () => F16.mesa(T16.fase || 1), fase: 1 },
    { t: 'Fase 2 · Se anima la cosa', h: `<p>El alcohol va subiendo: puedes atacar <b>a tu izquierda o a tu derecha</b>.</p>`, f: () => F16.mesa(T16.fase || 2), fase: 2 },
    { t: 'Fase 3 · Reina la locura', h: `<p>Caos total: <b>atacas a quien quieras</b>. Además, puedes usar <b>dos hechizos por turno</b>.</p>`, f: () => F16.mesa(T16.fase || 3), fase: 3 },
    { t: '¿Cuándo cambia la fase?', h: `<p>En el mazo hay escondidas dos cartas de <b>Cambio de fase</b>. Cuando alguien roba una, la noche avanza y <b>todos reciben 1 Ficha Ferlaner</b>.</p><p>En la <b>primera ronda hay tregua</b>: nadie puede atacar.</p>`, f: () => F16.cartas([['fase', 'Cambio de fase']]) },
  ], q: { p: 'En la Fase 2, ¿a quién puedes atacar?', o: ['Solo al de tu derecha', 'Al de tu izquierda o al de tu derecha', 'A cualquiera'], ok: 1, e: 'Fase 1: derecha. Fase 2: izquierda o derecha. Fase 3: a quien quieras.' } },

  { id: 'turno', ico: '🔁', t: 'Tu turno, paso a paso', pasos: [
    { t: '0 · Preparar', h: `<p>Pon en juego lo que tengas en la mano:</p><ul><li>una criatura en tu puesto, si no tienes;</li><li>Personaje, Lugar o Elemento en la Banca (si cambias uno, el viejo vuelve a tu mano);</li><li>un objeto (solo uno por turno).</li></ul>`, f: () => F16.turno(0) },
    { t: '1 · Robar', h: `<p>Roba una carta del mazo con el botón <b>Robar</b>. Es obligatorio.</p><p>Si te pasas de 6 cartas, tendrás que quitarte las que sobren antes de acabar el turno: dárselas a otros o descartarlas.</p>`, f: () => F16.turno(1) },
    { t: '2 · Trato', h: `<p>Si quieres, propón un trato a otro jugador: cambiar cartas, aliaros… Para cerrarlo hay que pasar la <b>prueba de confianza</b>. Tiene su propio tema.</p>`, f: () => F16.turno(2) },
    { t: '3 · Hechizo', h: `<p>Antes de atacar es el momento de usar tus hechizos, para prepararte o para protegerte.</p>`, f: () => F16.turno(3) },
    { t: '4 · Atacar', h: `<p>Ataca con tu criatura a un rival que te deje la fase, o <b>pasa</b> sin atacar. Después le toca al siguiente.</p>`, f: () => F16.turno(4) },
  ], q: { p: '¿Qué va antes en tu turno?', o: ['Atacar, y luego los hechizos', 'Los hechizos, y luego atacar', 'Da igual el orden'], ok: 1, e: 'Los hechizos van siempre antes del combate. Una vez empezado, nadie puede lanzar hechizos.' } },

  { id: 'tratos', ico: '🤝', t: 'Tratos y prueba de confianza', pasos: [
    { t: 'Negociar', h: `<p>Después de robar puedes pactar con otro jugador: cambiar cartas, regalarlas o aliaros. Por ejemplo: «te doy mi Personaje si me ayudas contra Paco».</p><p>Solo se negocia con cartas de la mano, nunca con las que están en juego. <b>Las fichas no se negocian.</b></p>`, f: () => F16.cartas([['personaje', 'Te doy mi Personaje…'], ['criatura', '…si me ayudas contra Paco']]) },
    { t: 'La prueba de confianza', h: `<p>Para sellar el trato tenéis que coincidir en una palabra. Cada uno escribe la suya <b>en secreto</b>; si no coincidís, buscáis una palabra «a medio camino» entre las dos. Si acertáis, trato cerrado y <b>una Ficha de Trato para cada uno</b>.</p>`, f: () => F16.trato() },
    { t: 'Las normas', h: `<ul><li><b>Un trato por ronda</b>, y no con el mismo jugador dos veces seguidas.</li><li>Cada Ficha de Trato que tienes te da <b>un intento más</b> en la prueba (sin repetir palabras, listillos).</li><li>Cada 3 Fichas de Trato se juntan en una SuperFicha, la jarra grande.</li></ul>`, f: () => F16.trato() },
  ], q: { p: '¿Cómo se cierra un trato?', o: ['Tirando el dado', 'Coincidiendo en la misma palabra', 'Pagando una Ficha Ferlaner'], ok: 1, e: 'Con la prueba de confianza: los dos tenéis que decir la misma palabra.' } },

  { id: 'hechizos', ico: '✨', t: 'Hechizos', pasos: [
    { t: 'Cuándo se usan', h: `<p>En tu turno y <b>antes de combatir</b>: uno por turno, dos en la Fase 3.</p><p>Una vez que empieza un combate, ninguno de los dos puede sacar un hechizo.</p>`, f: () => F16.cartas([['hechizo', 'Pacto de Intereses']]) },
    { t: 'Los que se quedan en la mesa', h: `<p>Algunos no hacen efecto en el acto: se quedan boca arriba junto a tu criatura hasta que pasa lo que dicen. Con el <b>Pacto de Intereses</b>, por ejemplo, el rival que elijas no puede atacarte durante dos turnos.</p><p>Cuando ya han hecho su efecto, van al cementerio.</p>`, f: () => F16.cartas([['hechizo', 'Se queda a la vista']]) },
  ], q: { p: 'En la Fase 3, ¿cuántos hechizos puedes usar en tu turno?', o: ['Uno', 'Dos', 'Los que quieras'], ok: 1, e: 'Uno por turno, y dos en la Fase 3.' } },

  { id: 'instantaneas', ico: '⚡', t: 'Instantáneas y respuestas', pasos: [
    { t: 'En cualquier momento', h: `<p>Sirven para darle la vuelta a la partida en un abrir y cerrar de ojos: se usan cuando quieras, <b>también en el turno de otro</b>, y puedes encadenar varias.</p><p>Son de un solo uso: después, al cementerio.</p>`, f: () => F16.cartas([['instantanea', 'Va a ser que no']]) },
    { t: 'Cuando van a por ti', h: `<p>Si alguien te ataca o te lanza algo y tienes una instantánea que sirva (<b>Va a ser que no</b>, <b>Toreando</b>, <b>Escudo para siempre</b>…), sale la ventana de respuesta.</p><p>En ella ves <b>la carta que te han lanzado</b>: tócala para leerla en grande antes de decidir.</p>`, f: () => F16.respuesta() },
  ], q: { p: 'Te lanzan un hechizo y tienes «Va a ser que no». ¿Qué pasa?', o: ['Nada: es su turno y no puedes hacer nada', 'Te sale la ventana de respuesta y puedes anularlo', 'Lo anulas, pero pierdes una Ficha Ferlaner'], ok: 1, e: 'Las instantáneas valen también en el turno de otro: te sale la ventana con su carta y decides.' } },

  { id: 'objetos', ico: '🧰', t: 'Objetos', pasos: [
    { t: 'Equipar', h: `<p>Los objetos se ponen en la fase de <b>Preparación</b>, uno por turno. Puedes equipárselos a tu criatura o a la de un rival, para ayudarla o para fastidiarla.</p><p>El número de abajo es lo que suman o restan a la fuerza.</p>`, f: () => F16.objeto() },
    { t: 'Cuánto duran', h: `<p>No se gastan: se quedan con la criatura que los lleva. Puedes ponerle a una criatura todos los objetos que quieras (eso sí, de uno en uno, turno a turno).</p><p>Cuando esa criatura cae, sus objetos van con ella al cementerio.</p>`, f: () => F16.objeto() },
  ], q: { p: '¿Cuándo van al cementerio los objetos?', o: ['Al final de cada turno', 'Cuando cae la criatura que los lleva', 'Después de un combate'], ok: 1, e: 'Se quedan puestos hasta que eliminan a la criatura que los lleva.' } },

  { id: 'combate', ico: '⚔️', t: 'El combate', pasos: [
    { t: 'Quién gana', h: `<p>La fuerza en combate es la de la criatura <b>más todo lo que la sube o la baja</b>: objetos, hechizos, habilidades…</p><p>Gana la más fuerte, y la que pierde se va al cementerio. Durante el combate se pueden usar instantáneas.</p>`, f: () => F16.combate() },
    { t: 'Empate: la Rueda de los 5 tipos', h: `<p>Si empatan a fuerza, gana el <b>tipo más fuerte</b>. Cada tipo gana a dos y pierde contra otros dos.</p><p>Si también empatan en el tipo, no pasa nada: <b>empate</b> y el turno pasa al siguiente.</p>`, f: () => F16.rueda(T16.tipo) },
    { t: 'Habilidades', h: `<p>Muchas criaturas tienen una habilidad para el combate.</p><ul><li>Las <b>comunes</b> la usan una sola vez: elige bien el momento.</li><li>Las <b>legendarias</b>, en todos los combates.</li><li>Si dos habilidades chocan, manda la de la criatura que ataca.</li><li>Las de comunes que te hacen ganar «de otra forma» (una guerra de miradas, por ejemplo) no valen contra legendarias.</li></ul>`, f: () => F16.habs() },
    { t: 'Rivales indefensos', h: `<p>Si atacas a un rival que no tiene ninguna criatura en juego, está <b>indefenso</b>: le quitas una Ficha Ferlaner.</p><p>Si no le quedan fichas, no ganas nada.</p>`, f: () => F16.indefenso() },
  ], q: { p: 'Fuego (fuerza 2) contra Planta (fuerza 2). ¿Quién gana?', o: ['Fuego', 'Planta', 'Nadie: es empate'], ok: 0, e: 'Empatan a fuerza, así que manda la rueda: Fuego gana a Planta y a Luz.' } },

  { id: 'afinidad', ico: '🏠', t: 'Personaje, Lugar y Elemento', pasos: [
    { t: 'Cada uno con lo suyo', h: `<p>Cada Personaje tiene un Elemento y un Lugar, que aparecen en su carta.</p><p>Ejemplo: <b>Naiara</b> va con el Elemento <b>«Patito Soviético»</b> y el Lugar <b>«Bender»</b>.</p>`, f: () => F16.cartas([['personaje', 'Naiara'], ['elemento', 'Su Elemento'], ['lugar', 'Su Lugar']]) },
    { t: 'Los premios', h: `<ul><li><b>Su Elemento</b> en la Banca: robas una carta más en tu turno (puedes elegir robar una o dos).</li><li><b>Su Lugar</b> en la Banca: puedes tener hasta 7 cartas en la mano.</li><li><b>Los tres a la vez</b>: Afinidad, 5 puntos más al final.</li></ul>`, f: () => F16.afinidad() },
    { t: 'Trucos', h: `<p>En la Preparación puedes cambiar tu Personaje activo, y si tienes en la mano 3 cartas de dorso rojo sin activar, puedes deshacerte de una. Es un buen momento para un trato.</p>`, f: () => F16.afinidad() },
  ], q: { p: '¿Qué te da tener activo el Lugar de tu Personaje?', o: ['Robar una carta más', 'Tener hasta 7 cartas en la mano', '5 puntos al final'], ok: 1, e: 'El Lugar te deja 7 cartas en la mano; el Elemento, robar una más; y los tres juntos, 5 puntos.' } },

  { id: 'especiales', ico: '👑', t: 'Cartas especiales', pasos: [
    { t: 'Jose Escalera Real', h: `<p>El comodín. Empieza <b>fuera del mazo</b>: para invocarlo tienes que reunir en tu mano las <b>5 criaturas Jose</b>. Entonces pasa a tu mano, con fuerza 20.</p>`, f: () => F16.jose() },
    { t: 'La Carta Corrupta', h: `<p>Está escondida en el mazo. <b>Mientras la tengas en la mano, no puedes ganar.</b></p><p>No vale descartarla sin más: lo mejor es conseguir que se la lleve otro, con un trato o con una carta.</p>`, f: () => F16.cartas([['corrupta', 'Carta Corrupta']]) },
    { t: 'Fin de partida', h: `<p>Si jugáis con ella (se elige al preparar la partida), va escondida en algún punto del mazo. <b>Quien la roba termina la partida en el acto</b>: nadie sabe cuándo va a acabar.</p>`, f: () => F16.cartas([['fin', 'Directed by Robert B. Weide']]) },
  ], q: { p: '¿Cómo se consigue a Jose Escalera Real?', o: ['Robándolo del mazo', 'Reuniendo los 5 Joses en tu mano', 'Comprándolo en Sobres'], ok: 1, e: 'Empieza fuera del mazo: solo aparece si juntas a los 5 Joses.' } },

  { id: 'final', ico: '🏁', t: 'Fin de la partida', pasos: [
    { t: 'Cuándo termina', h: `<p>La noche acaba cuando <b>se termina el mazo</b>, o cuando alguien <b>roba la carta de Fin de partida</b> si jugáis con ella.</p>`, f: () => F16.cartas([['fin', 'Fin de partida']]) },
    { t: 'El recuento', h: `<p>Se suman los puntos: Ferlaner ×3, Trato ×1 y Afinidad +5. Gana el que más tenga, <b>salvo si tiene la Carta Corrupta</b>.</p><p>Si hay un empate final, se resuelve con un Hidalgo, una lucha de pulgares y liando un cigarro, al mejor de tres. En realidad, da lo mismo.</p>`, f: () => F16.final() },
    { t: 'Para que no se te olvide', h: `<ul><li>Nadie queda eliminado, aunque se quede sin fichas: se juega hasta el final.</li><li>Puedes pasar sin atacar si te conviene.</li><li>Un combate empezado se resuelve entero. Los demás solo pueden meterse con instantáneas.</li><li>Las cartas mandan: si una carta dice otra cosa, se hace lo que diga la carta.</li></ul>`, f: () => F16.puntos() },
  ], q: { p: 'More tiene más puntos que nadie, pero tiene la Carta Corrupta en la mano. ¿Quién gana?', o: ['More', 'El siguiente con más puntos', 'Nadie: se repite la partida'], ok: 1, e: 'Con la Corrupta no se puede ganar: gana el siguiente en puntos.' } },
];

// ── Ventana ──
T16.abrir = function (c) {
  const E = _t16Estado(); if (c === undefined) [T16.c, T16.p] = E.ultimo || [0, 0]; else { T16.c = c; T16.p = 0; }
  if (T16.c >= TUTO16.length) { T16.c = 0; T16.p = 0; }
  T16.quiz = null; T16.fase = null; T16.tipo = null;
  let el = document.getElementById('tuto16'); if (!el) { el = document.createElement('div'); el.id = 'tuto16'; document.body.appendChild(el); }
  el.className = 'show'; T16.pinta();
  if (!T16._teclas) { T16._teclas = true; document.addEventListener('keydown', e => { const x = document.getElementById('tuto16'); if (!x || x.className !== 'show') return; if (e.key === 'ArrowRight') T16.sig(); else if (e.key === 'ArrowLeft') T16.ant(); else if (e.key === 'Escape') T16.cerrar(); }); }
  try { sfx.click && sfx.click(); } catch (e) { }
};
T16.cerrar = function () { const el = document.getElementById('tuto16'); if (el) { el.className = ''; el.innerHTML = ''; } try { M7.refrescar(); } catch (e) { } };
T16.pinta = function () {
  const el = document.getElementById('tuto16'); if (!el) return;
  const E = _t16Estado(), C = TUTO16[T16.c], enQuiz = T16.p >= C.pasos.length, P = C.pasos[Math.min(T16.p, C.pasos.length - 1)];
  const total = TUTO16.reduce((a, x) => a + x.pasos.length + 1, 0), hechos = TUTO16.slice(0, T16.c).reduce((a, x) => a + x.pasos.length + 1, 0) + T16.p + 1;
  let cuerpo;
  if (T16.indice) {
    cuerpo = `<div class="t16-ind"><h3>Temas</h3>${TUTO16.map((x, i) => `<button class="${i === T16.c ? 'cur' : ''}" onclick="T16.ir(${i})"><span class="ico">${x.ico}</span><b>${i + 1}. ${esc(x.t)}</b><small>${x.pasos.length} pasos</small>${E.hecho[x.id] ? '<i>✓</i>' : ''}</button>`).join('')}</div>`;
  } else if (enQuiz) {
    const Q = C.q, r = T16.quiz;
    cuerpo = `<div class="t16-paso quiz"><div class="t16-kick">${C.ico} ${esc(C.t)} · Comprueba</div><h2>${esc(Q.p)}</h2>
      <div class="t16-ops">${Q.o.map((o, i) => `<button class="${r === null ? '' : i === Q.ok ? 'ok' : i === r ? 'mal' : 'off'}" ${r !== null ? 'disabled' : ''} onclick="T16.responde(${i})">${esc(o)}</button>`).join('')}</div>
      ${r !== null ? `<p class="t16-exp ${r === Q.ok ? 'ok' : 'mal'}"><b>${r === Q.ok ? '¡Eso es!' : 'Casi.'}</b> ${esc(Q.e)}</p>` : ''}</div>`;
  } else {
    cuerpo = `<div class="t16-paso"><div class="t16-kick">${C.ico} Tema ${T16.c + 1} de ${TUTO16.length} · ${esc(C.t)}</div><h2>${esc(P.t)}</h2>
      <div class="t16-fig">${P.f ? P.f() : ''}</div><div class="t16-txt">${P.h}</div></div>`;
  }
  const ultimo = T16.c === TUTO16.length - 1 && enQuiz && T16.quiz !== null;
  el.innerHTML = `<div class="t16-caja">
    <div class="t16-top"><button class="t16-x" onclick="T16.cerrar()" aria-label="Cerrar">✕</button><b>📖 Cómo se juega</b>
      <button class="t16-ib${T16.indice ? ' on' : ''}" onclick="T16.indice=!T16.indice;T16.pinta()">☰ Temas</button></div>
    <div class="t16-barra"><i style="width:${(hechos / total * 100).toFixed(1)}%"></i></div>
    <div class="t16-cuerpo">${cuerpo}</div>
    ${T16.indice ? '' : `<div class="t16-pie2"><button class="btn" onclick="T16.ant()" ${T16.c === 0 && T16.p === 0 ? 'disabled' : ''}>‹ Anterior</button>
      <span class="t16-dots">${C.pasos.map((_, i) => `<i class="${i === T16.p ? 'on' : i < T16.p ? 'ya' : ''}"></i>`).join('')}<i class="q ${enQuiz ? 'on' : ''}">?</i></span>
      ${ultimo ? `<button class="btn g" onclick="T16.fin()">¡A jugar!</button>` : `<button class="btn primary" onclick="T16.sig()" ${enQuiz && T16.quiz === null ? 'disabled' : ''}>${enQuiz ? 'Siguiente tema ›' : 'Siguiente ›'}</button>`}</div>`}
  </div>`;
  el.querySelectorAll('.t16-c[data-c]').forEach(f => { const u = _t16Carta(f.dataset.c), s = f.querySelector('span'); if (u && s && !s.firstChild) { const i = new Image(); i.src = u; i.alt = ''; i.onclick = () => _t16Zoom(u); s.appendChild(i); } });
  const cu = el.querySelector('.t16-cuerpo'); if (cu) cu.scrollTop = 0;
  // deslizar con el dedo
  if (!el._swipe) { el._swipe = true; let x0 = null, y0 = 0; el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); el.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !T16.indice) { if (dx < 0 && !(T16.p >= TUTO16[T16.c].pasos.length && T16.quiz === null)) T16.sig(); else if (dx > 0) T16.ant(); } }, { passive: true }); }
  E.ultimo = [T16.c, Math.min(T16.p, C.pasos.length)]; _t16Guarda();
};
function _t16Zoom(u) { const z = document.createElement('div'); z.id = 'r16-zoom'; z.innerHTML = `<img src="${u}" alt=""><div class="r16-z"><small>Toca para cerrar</small></div>`; z.onclick = () => z.remove(); document.body.appendChild(z); }
T16.ir = function (c) { T16.c = c; T16.p = 0; T16.quiz = null; T16.indice = false; T16.fase = null; T16.tipo = null; T16.pinta(); };
T16.sig = function () {
  const C = TUTO16[T16.c];
  if (T16.p < C.pasos.length) { T16.p++; T16.fase = null; T16.quiz = null; }
  else if (T16.quiz !== null) { if (T16.c < TUTO16.length - 1) { T16.c++; T16.p = 0; T16.quiz = null; T16.tipo = null; T16.fase = null; } else return T16.fin(); }
  else return;
  try { sfx.card && sfx.card(0.4); } catch (e) { }
  T16.pinta();
};
T16.ant = function () {
  if (T16.p > 0) T16.p--; else if (T16.c > 0) { T16.c--; T16.p = TUTO16[T16.c].pasos.length - 1; } else return;
  T16.quiz = null; T16.fase = null; T16.pinta();
};
T16.responde = function (i) {
  const C = TUTO16[T16.c]; T16.quiz = i;
  if (i === C.q.ok) { _t16Estado().hecho[C.id] = true; _t16Guarda(); try { sfx.coin && sfx.coin(); } catch (e) { } }
  T16.pinta();
};
T16.mesa = function (f) { T16.fase = f; T16.pinta(); };
T16.rueda = function (t) { T16.tipo = T16.tipo === t ? null : t; T16.pinta(); };
T16.fin = function () { const E = _t16Estado(); E.ultimo = [0, 0]; E.completo = true; _t16Guarda(); T16.cerrar(); try { M7.aviso && M7.aviso('¡Ya sabes jugar! Prueba una partida contra la IA.'); } catch (e) { } };
window.T16 = T16;

// ── Dónde se abre: en el menú principal (arriba del todo) y en Ajustes, también en mitad de una partida ──
M7.p_inicio = (o => function () {
  const E = _t16Estado(), n = TUTO16.filter(x => E.hecho[x.id]).length;
  const sub = E.completo || n === TUTO16.length ? 'Repasa las reglas cuando quieras' : n ? `Llevas ${n} de ${TUTO16.length} temas` : 'Aprende a jugar paso a paso: turnos, tratos, combates y puntos';
  return o.call(this).replace('<div class="m7-tiles">', `<div class="m7-tiles"><button class="m7-tile t16-tile" onclick="T16.abrir()"><span class="ico">📖</span><b>Cómo se juega</b><small>${sub}</small>${n && n < TUTO16.length ? `<i class="t16-prog"><i style="width:${(n / TUTO16.length * 100).toFixed(0)}%"></i></i>` : ''}</button>`);
})(M7.p_inicio);
showSettings = (o => function () {
  const r = o.apply(this, arguments);
  try { const cfg = document.querySelector('#overlay .cfg'); if (cfg && !cfg.querySelector('.t16-aj')) cfg.insertAdjacentHTML('afterbegin', `<button class="btn t16-aj" onclick="T16.abrir()">📖 Cómo se juega · tutorial paso a paso</button>`); } catch (e) { }
  return r;
})(showSettings);
window.showSettings = showSettings;
