/* EDITOR: para dejar preparados los premios, los nominados y los juegos sin tocar código. */
'use strict';
function iniciarEditor() {
  document.documentElement.className = 'editor';
  ponerBokeh(8);
  let G = Gala.cargar();
  let sel = 'general';          // 'general' | 'personas' | id de bloque
  const TIPOS = {
    premio: ['🏅', 'Premio'], quiz: ['🧠', 'Juego: quiz'], probable: ['🫵', 'Juego: ¿quién es más probable que…?'],
    carrera: ['🍺', 'Juego: carrera de toques'], ruleta: ['🎰', 'Ruleta de la suerte'], encuesta: ['📊', 'Encuesta'], nube: ['☁️', 'Nube de palabras'],
  };
  const NUEVO = {
    premio: () => ({ tipo: 'premio', titulo: 'Nuevo premio', emoji: '🏅', descripcion: '', modo: 'nominados', notas: '', nominados: [{ personas: [], nombre: '', por: '', media: '' }], candidatos: [], ganador: {} }),
    quiz: () => ({ tipo: 'quiz', titulo: '¿Cuánto sabes del Club?', emoji: '🧠', segundos: 20, preguntas: [{ p: '', opciones: ['', '', '', ''], correcta: 0 }] }),
    probable: () => ({ tipo: 'probable', titulo: '¿Quién es más probable que…?', emoji: '🫵', frases: ['…se duerma en la cena de Nochevieja?'] }),
    carrera: () => ({ tipo: 'carrera', titulo: 'Carrera de cañas', emoji: '🍺', meta: 60, segundos: 20 }),
    ruleta: () => ({ tipo: 'ruleta', titulo: '¿Quién entrega la siguiente medalla?', emoji: '🎰' }),
    encuesta: () => ({ tipo: 'encuesta', pregunta: '¿…?', opciones: ['Opción 1', 'Opción 2'] }),
    nube: () => ({ tipo: 'nube', pregunta: 'Define este año en una palabra' }),
  };

  document.body.insertAdjacentHTML('beforeend', `<div id="ed"><div id="ed-top"><h1>Editor de la gala</h1><span class="ok" id="ed-ok"></span><span class="dur" id="ed-dur"></span>
    <button class="bt" id="ed-desc">Guardar copia</button><label class="bt">Cargar copia<input type="file" id="ed-imp" accept=".js,.json,.txt" hidden></label>
    <button class="bt" id="ed-rest">Volver al ejemplo</button><a class="bt pr" href="?pantalla" target="_blank">Abrir la pantalla</a></div>
    <div id="ed-cuerpo"><nav id="ed-lista"></nav><section id="ed-form"></section></div></div><input type="file" id="ed-file" accept="image/*,video/*,audio/*" hidden>`);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

  /* ---------- Guardado ---------- */
  let gT = 0;
  function guardarG() {
    $('#ed-ok').textContent = '';
    clearTimeout(gT); gT = setTimeout(() => {
      G.actualizado = new Date().toISOString(); guardar(Gala.CLAVE, G);
      $('#ed-ok').textContent = 'Guardado ✓'; $('#ed-dur').textContent = '≈ ' + Gala.duracion(G) + ' min';
    }, 250);
  }
  const en = ruta => ruta.split('.').reduce((o, k) => o[k], G);
  function pon(ruta, v) { const ks = ruta.split('.'), u = ks.pop(); ks.reduce((o, k) => o[k], G)[u] = v; guardarG(); }

  /* ---------- Piezas de formulario ---------- */
  const F = {
    txt: (et, ruta, ph = '') => `<label class="f"><span>${et}</span><input type="text" data-r="${ruta}" value="${esc(en(ruta) ?? '')}" placeholder="${esc(ph)}"></label>`,
    num: (et, ruta, ph = '') => `<label class="f"><span>${et}</span><input type="number" min="0" data-r="${ruta}" data-n="1" value="${esc(en(ruta) ?? '')}" placeholder="${esc(ph)}"></label>`,
    area: (et, ruta, ph = '') => `<label class="f"><span>${et}</span><textarea data-r="${ruta}" placeholder="${esc(ph)}">${esc(en(ruta) ?? '')}</textarea></label>`,
    lineas: (et, ruta, ph = '') => `<label class="f"><span>${et}</span><textarea data-r="${ruta}" data-l="1" placeholder="${esc(ph)}">${esc((en(ruta) || []).join('\n'))}</textarea></label>`,
    rango: (et, ruta, min, max) => `<label class="f rg"><span>${et}</span><input type="range" min="${min}" max="${max}" data-r="${ruta}" data-n="1" value="${Number(en(ruta)) || 0}"></label>`,
    chk: (et, ruta, inv) => `<label class="f chk"><input type="checkbox" data-r="${ruta}" ${inv ? 'data-inv="1"' : ''} ${(inv ? en(ruta) !== false : en(ruta)) ? 'checked' : ''}><span>${et}</span></label>`,
    media: (et, ruta, ph = 'o pega aquí un enlace de YouTube') => {
      const v = en(ruta) ?? '', loc = Medios.es(v);
      return `<div class="f"><span>${et}</span><div class="mediaf">${loc ? `<span class="adj">📎 Archivo guardado en este ordenador</span><button type="button" class="bt" data-quitam="${ruta}">Quitar</button>`
        : `<input type="text" data-r="${ruta}" data-m="1" value="${esc(v)}" placeholder="${ph}">`}
        <button type="button" class="bt ${loc ? '' : 'pr'}" data-elige="${ruta}">${loc ? 'Cambiar…' : 'Elegir archivo…'}</button>${miniatura(v)}</div></div>`;
    },
    chips: (et, ruta) => `<div class="f"><span>${et}</span><div class="chips" data-chips="${ruta}">${G.personas.map(p => `<button type="button" data-id="${esc(p.id)}" class="${(en(ruta) || []).includes(p.id) ? 'sel' : ''}">${esc(p.nombre)}</button>`).join('') || '<em>Añade primero a la gente en «Personas».</em>'}</div></div>`,
  };
  const tr = aj => `transform:translate(${Number(aj.x) || 0}%,${Number(aj.y) || 0}%) scale(${(Number(aj.z) || 100) / 100})`;
  const miniatura = s => (tipoMedia(s) === 'img' && Medios.url(s) ? `<img class="mini" src="${esc(Medios.url(s))}" alt="">` : `<span class="mini">${{ video: '🎬', audio: '🎵', yt: '▶️' }[tipoMedia(s)] || ''}</span>`);

  /* ---------- Lista lateral ---------- */
  function lista() {
    $('#ed-lista').innerHTML = `
      <div class="it ${sel === 'general' ? 'sel' : ''}"><button data-sel="general">⚙️ General</button></div>
      <div class="it ${sel === 'personas' ? 'sel' : ''}"><button data-sel="personas">👥 Personas (${G.personas.length})</button></div><hr>
      ${G.bloques.map((b, i) => `<div class="it ${sel === b.id ? 'sel' : ''} ${b.activo === false ? 'off' : ''}"><button data-sel="${b.id}">${esc(b.emoji || TIPOS[b.tipo][0])} ${esc(b.titulo || b.pregunta || TIPOS[b.tipo][1])}</button>
        <button class="mv" data-mv="-1" data-i="${i}" aria-label="Subir">↑</button><button class="mv" data-mv="1" data-i="${i}" aria-label="Bajar">↓</button></div>`).join('')}
      <hr><select id="ed-add" aria-label="Añadir bloque"><option value="">＋ Añadir a la gala…</option>${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select>`;
    $('#ed-dur').textContent = '≈ ' + Gala.duracion(G) + ' min';
  }

  /* ---------- Formularios ---------- */
  function form() {
    const el = $('#ed-form');
    if (sel === 'general') {
      el.innerHTML = `<h2>General</h2><p class="ay">Textos de la cabecera y la despedida, y ajustes de la votación. <b>Todo se guarda solo, en este navegador de este ordenador</b>, fotos y vídeos incluidos: prepara la gala en el mismo ordenador y navegador con el que vas a proyectar. Si cambias de ordenador, llévatela con «Guardar copia» y «Cargar copia».</p>
        <div class="fila">${F.txt('Quién presenta', 'presenta')}${F.txt('Título de la gala', 'titulo')}</div>${F.txt('Subtítulo', 'subtitulo')}
        <div class="fila">${F.txt('Despedida', 'despedida')}${F.txt('Felicitación final', 'felicitacion')}</div>
        ${F.media('Logo redondo de la cabecera (si lo dejas vacío sale el emblema dibujado)', 'ajustes.logo', '')}
        ${G.ajustes.logo ? `<div class="logo-aj"><div class="logo-prev" id="logoprev">${emblema(G)}</div><div style="flex:1">
          <p class="ay" style="margin-bottom:8px">Cuadra el logo en el círculo: acércalo o muévelo hasta que encaje.</p>
          ${F.rango('Zoom', 'ajustes.logoAjuste.z', 60, 180)}${F.rango('Izquierda / derecha', 'ajustes.logoAjuste.x', -30, 30)}${F.rango('Arriba / abajo', 'ajustes.logoAjuste.y', -30, 30)}
          ${F.chk('Aro claro alrededor', 'ajustes.logoAro')}</div></div>` : ''}
        ${F.media('Vídeo introductorio (se pone después de la cabecera y, al acabar, empiezan los premios)', 'ajustes.videoIntro')}
        <div class="fila">${F.num('Segundos para votar cada premio (0 = sin límite)', 'ajustes.segundosVoto')}${F.txt('Dirección pública de la web (solo si proyectas desde un archivo local)', 'ajustes.urlPublica', 'https://usuario.github.io/premios/')}</div>
        ${F.chk('Dejar que cada uno se vote a sí mismo', 'ajustes.autovoto')}
        ${F.chk('Dejar entrar a invitados que no están en la lista de personas', 'ajustes.invitados')}
        <h2 style="margin-top:18px">Música</h2><p class="ay">Opcional. Elige archivos de audio (mp3, m4a). Sin ellos, la gala usa sus propios efectos.</p>
        ${F.media('Sala de espera (en bucle mientras entra la gente)', 'ajustes.musica.lobby', '')}
        ${F.media('Votaciones y juegos (en bucle mientras se vota)', 'ajustes.musica.votacion', '')}
        ${F.media('Sintonía del ganador (suena al abrirse el sobre)', 'ajustes.musica.ganador', '')}`;
    } else if (sel === 'personas') {
      el.innerHTML = `<h2>Personas</h2><p class="ay">La gente del grupo. Al entrar con el QR, cada uno toca su nombre de esta lista: así se sabe quién vota y a quién va cada medalla. La foto es opcional; encuádrala con los controles y la verás en el círculo tal como saldrá.</p>
        ${G.personas.map((p, i) => {
        const aj = Object.assign({ z: 100, x: 0, y: 0 }, p.fotoAj || {}), u = Medios.url(p.fotoOrig || p.foto);
        return `<div class="subf"><button class="quita" data-quita="personas.${i}">Quitar</button><div class="per-fila">${F.txt('Nombre', `personas.${i}.nombre`)}
          <div class="f"><span>Foto (así se verá en la gala)</span><div class="per-foto">
            <div class="cara-prev" data-prev="${i}">${p.foto && u ? `<img src="${esc(u)}" style="${tr(aj)}" alt="">` : esc((p.nombre || '?').slice(0, 1))}</div>
            <div class="per-ctl"><div class="bts"><button type="button" class="bt ${p.foto ? '' : 'pr'}" data-elige="personas.${i}.foto">${p.foto ? 'Cambiar foto…' : 'Elegir foto…'}</button>${p.foto ? `<button type="button" class="bt" data-quitam="personas.${i}.foto">Quitar foto</button>` : ''}</div>
            ${p.foto && u ? `<label class="f rg"><span>Zoom</span><input type="range" min="60" max="300" data-pa="${i}" data-k="z" value="${aj.z}"></label>
              <label class="f rg"><span>Izquierda / derecha</span><input type="range" min="-60" max="60" data-pa="${i}" data-k="x" value="${aj.x}"></label>
              <label class="f rg"><span>Arriba / abajo</span><input type="range" min="-60" max="60" data-pa="${i}" data-k="y" value="${aj.y}"></label>` : p.foto ? '<p class="ay">Esta foto se eligió en otro navegador: vuelve a elegirla.</p>' : ''}</div></div></div></div></div>`;
      }).join('')}
        <button class="bt" data-mas="persona">＋ Añadir persona</button>`;
    } else {
      const i = G.bloques.findIndex(b => b.id === sel), b = G.bloques[i], r = 'bloques.' + i;
      if (!b) { sel = 'general'; return form(); }
      let h = `<h2>${TIPOS[b.tipo][1]}</h2>${F.chk('Incluir en la gala (desmárcalo para saltarlo sin borrarlo)', r + '.activo', true)}`;
      if (b.tipo === 'premio') {
        h += `<div class="fila">${F.txt('Nombre del premio', r + '.titulo')}${F.txt('Emoji de la medalla', r + '.emoji')}</div>${F.txt('Descripción (opcional)', r + '.descripcion')}
          <div class="fila"><label class="f"><span>Cómo se decide</span><select data-r="${r}.modo" data-re="1">
            <option value="nominados" ${b.modo === 'nominados' ? 'selected' : ''}>Nominados con foto o vídeo, y se vota</option>
            <option value="personas" ${b.modo === 'personas' ? 'selected' : ''}>Se vota entre toda la gente</option>
            <option value="directo" ${b.modo === 'directo' ? 'selected' : ''}>Sin votación: se entrega directamente</option></select></label>
          ${b.modo !== 'directo' ? F.num('Segundos para votar (vacío = el general)', r + '.segundos') : ''}</div>
          ${F.txt('Chuleta para el presentador (solo se ve en el mando)', r + '.notas')}`;
        if (b.modo === 'nominados') h += `<h4 style="margin:6px 0 10px">Nominados</h4>${b.nominados.map((n, j) => `<div class="subf"><h4>Nominado ${j + 1}</h4><button class="quita" data-quita="${r}.nominados.${j}">Quitar</button>
            ${F.chips('Quién (para saber a quién va la medalla)', `${r}.nominados.${j}.personas`)}
            <div class="fila">${F.txt('Nombre en pantalla (opcional)', `${r}.nominados.${j}.nombre`, 'Fer y las pibardas')}${F.txt('Por… (título del momento)', `${r}.nominados.${j}.por`, 'El baile del friki')}</div>
            ${F.media('Foto o vídeo', `${r}.nominados.${j}.media`)}</div>`).join('')}<button class="bt" data-mas="nominado">＋ Añadir nominado</button>`;
        if (b.modo === 'personas') h += F.chips('Candidatos (si no marcas a nadie, compiten todos)', r + '.candidatos');
        if (b.modo === 'directo') h += `<div class="subf"><h4>Ganador</h4>${F.chips('Quién (si es del grupo)', r + '.ganador.personas')}
            <div class="fila">${F.txt('Nombre en pantalla', r + '.ganador.nombre', 'Lucky')}${F.txt('Por… (opcional)', r + '.ganador.por')}</div>${F.media('Foto o vídeo', r + '.ganador.media')}</div>`;
      }
      if (b.tipo === 'quiz') h += `<div class="fila">${F.txt('Título', r + '.titulo')}${F.num('Segundos por pregunta', r + '.segundos')}</div>
        ${b.preguntas.map((q, j) => `<div class="subf"><h4>Pregunta ${j + 1}</h4><button class="quita" data-quita="${r}.preguntas.${j}">Quitar</button>${F.txt('Pregunta', `${r}.preguntas.${j}.p`)}
          <div class="f"><span>Respuestas (marca la correcta)</span><div class="q4">${[0, 1, 2, 3].map(k => `<input type="radio" name="c${j}" data-r="${r}.preguntas.${j}.correcta" data-radio="${k}" ${Number(q.correcta) === k ? 'checked' : ''} aria-label="Correcta"><input type="text" data-r="${r}.preguntas.${j}.opciones.${k}" value="${esc(q.opciones[k] ?? '')}" placeholder="Respuesta ${'ABCD'[k]}">`).join('')}</div></div></div>`).join('')}
        <button class="bt" data-mas="pregunta">＋ Añadir pregunta</button>`;
      if (b.tipo === 'probable') h += `${F.txt('Título', r + '.titulo')}${F.lineas('Frases, una por línea. En el móvil cada uno vota a una persona.', r + '.frases', '…acabe el último en la pista?')}`;
      if (b.tipo === 'carrera') h += `<div class="fila">${F.txt('Título', r + '.titulo')}${F.txt('Emoji que corre', r + '.emoji')}</div><div class="fila">${F.num('Toques para llegar a la meta', r + '.meta')}${F.num('Segundos máximos', r + '.segundos')}</div>`;
      if (b.tipo === 'ruleta') h += `<div class="fila">${F.txt('Qué se sortea', r + '.titulo')}${F.txt('Emoji', r + '.emoji')}</div><p class="ay">Elige al azar entre los que estén conectados con el móvil.</p>`;
      if (b.tipo === 'encuesta') h += `${F.txt('Pregunta', r + '.pregunta')}${F.lineas('Opciones, una por línea', r + '.opciones')}`;
      if (b.tipo === 'nube') h += F.txt('Pregunta', r + '.pregunta');
      h += `<hr style="border:0;border-top:1px solid rgba(207,198,255,.25);margin:18px 0"><div class="bts" style="display:flex;gap:8px"><button class="bt" data-dup="1">Duplicar</button><button class="bt pe" data-borra="1">Borrar este bloque</button></div>`;
      el.innerHTML = h;
    }
  }
  const pinta = () => { lista(); form(); };

  /* ---------- Eventos ---------- */
  const personaDe = el => G.personas[Number(el.dataset.pa)];
  async function fijarFoto(p) {        // guarda el recorte definitivo a partir de la foto original
    const orig = p.fotoOrig || p.foto, viejo = p.fotoOrig && p.foto !== p.fotoOrig ? p.foto : '';
    $('#ed-ok').textContent = 'Guardando foto…';
    p.fotoOrig = orig; p.foto = await Medios.recortar(orig, p.fotoAj || {});
    if (viejo) Medios.borrar(viejo);
    guardarG();
  }
  $('#ed-form').addEventListener('change', e => { if (e.target.dataset.pa != null) fijarFoto(personaDe(e.target)); });
  $('#ed-form').addEventListener('input', e => {
    const t = e.target, r = t.dataset.r;
    if (t.dataset.pa != null) {        // encuadre en vivo de la foto de una persona
      const p = personaDe(t); p.fotoAj = Object.assign({ z: 100, x: 0, y: 0 }, p.fotoAj || {}); p.fotoAj[t.dataset.k] = Number(t.value);
      const im = $(`[data-prev="${t.dataset.pa}"] img`); if (im) im.style.cssText = tr(p.fotoAj);
      return;
    }
    if (!r) return;
    if (t.type === 'checkbox') pon(r, t.dataset.inv ? (t.checked ? true : false) : t.checked);
    else if (t.dataset.radio != null) pon(r, Number(t.dataset.radio));
    else if (t.dataset.l) pon(r, t.value.split('\n').map(s => s.trim()).filter(Boolean));
    else if (t.dataset.n) { if (t.value === '') { const ks = r.split('.'), u = ks.pop(); delete ks.reduce((o, k) => o[k], G)[u]; guardarG(); } else pon(r, Number(t.value)); }
    else pon(r, t.value);
    if (t.dataset.m) t.parentNode.querySelector('.mini').outerHTML = miniatura(t.value);
    if (r.startsWith('ajustes.logo') && $('#logoprev')) $('#logoprev').innerHTML = emblema(G);
    if (t.dataset.re) form();
    if (/\.(titulo|pregunta|emoji|activo|nombre)$/.test(r)) lista();
  });
  let eligeRuta = '';
  $('#ed-form').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const bl = G.bloques.find(x => x.id === sel);
    if (b.parentNode.dataset.chips) {
      const r = b.parentNode.dataset.chips, ks = r.split('.'), u = ks.pop(), o = ks.reduce((a, k) => a[k], G);
      const l = (o[u] ||= []), i = l.indexOf(b.dataset.id);
      i < 0 ? l.push(b.dataset.id) : l.splice(i, 1); b.classList.toggle('sel'); guardarG();
    } else if (b.dataset.elige) { eligeRuta = b.dataset.elige; $('#ed-file').click(); }
    else if (b.dataset.quitam) { const mp = b.dataset.quitam.match(/^personas\.(\d+)\.foto$/); if (mp) { const p = G.personas[mp[1]]; p.fotoOrig = ''; p.fotoAj = null; } pon(b.dataset.quitam, ''); form(); }
    else if (b.dataset.quita) { const ks = b.dataset.quita.split('.'), i = Number(ks.pop()); en(ks.join('.')).splice(i, 1); guardarG(); pinta(); }
    else if (b.dataset.mas === 'persona') { G.personas.push({ id: 'p' + uid(5), nombre: '', foto: '' }); guardarG(); pinta(); $$('#ed-form input[type=text]').at(-2)?.focus(); }
    else if (b.dataset.mas === 'nominado') { bl.nominados.push({ personas: [], nombre: '', por: '', media: '' }); guardarG(); form(); }
    else if (b.dataset.mas === 'pregunta') { bl.preguntas.push({ p: '', opciones: ['', '', '', ''], correcta: 0 }); guardarG(); form(); }
    else if (b.dataset.dup) { const c = JSON.parse(JSON.stringify(bl)); c.id = 'b' + uid(6); c.titulo = (c.titulo || '') + ' (copia)'; G.bloques.splice(G.bloques.indexOf(bl) + 1, 0, c); sel = c.id; guardarG(); pinta(); }
    else if (b.dataset.borra && confirm('¿Borrar este bloque?')) { G.bloques.splice(G.bloques.indexOf(bl), 1); sel = 'general'; guardarG(); pinta(); }
  });
  $('#ed-file').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    $('#ed-ok').textContent = 'Guardando archivo…';
    try {
      const mp = eligeRuta.match(/^personas\.(\d+)\.foto$/);
      if (mp) { const p = G.personas[mp[1]]; p.fotoOrig = await Medios.guardar(f); p.fotoAj = { z: 100, x: 0, y: 0 }; p.foto = p.fotoOrig; await fijarFoto(p); }
      else pon(eligeRuta, await Medios.guardar(f));
    } catch (err) { alert('No he podido guardar ese archivo. Si es un vídeo muy grande, súbelo a YouTube y pega el enlace.'); }
    e.target.value = ''; form();
  });
  $('#ed-lista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sel) { sel = b.dataset.sel; pinta(); scrollTo(0, 0); }
    if (b.dataset.mv) { const i = Number(b.dataset.i), j = i + Number(b.dataset.mv); if (j < 0 || j >= G.bloques.length) return; [G.bloques[i], G.bloques[j]] = [G.bloques[j], G.bloques[i]]; guardarG(); lista(); }
  });
  $('#ed-lista').addEventListener('change', e => {
    if (e.target.id !== 'ed-add' || !e.target.value) return;
    const b = NUEVO[e.target.value](); b.id = 'b' + uid(6); G.bloques.push(b); sel = b.id; guardarG(); pinta();
  });
  $('#ed-desc').onclick = async () => {
    G.actualizado = new Date().toISOString(); guardar(Gala.CLAVE, G);
    /* La copia lleva la gala, sus fotos y vídeos y, si ya se celebró en este navegador, sus resultados (sin los selfis).
       Se escribe por trozos para que quepan muchos vídeos; si pesa mucho, sale repartida en varios archivos. */
    const ok = $('#ed-ok'), LIM = window.__limCopia || 240e6;
    try {
      ok.textContent = 'Preparando copia…';
      const ses = leer('ferlaner.sesion.v2'); if (ses) { delete ses.fotos; delete ses.clave; }
      const archivos = []; let trozos = [], tam = 0, n = 0, total = 0;
      const abre = () => { trozos = [archivos.length ? `{"ferlanerCopia":1,"parte":${archivos.length + 1},"medios":{` : `{"ferlanerCopia":1,"gala":${JSON.stringify(G)},"sesion":${JSON.stringify(ses || null)},"medios":{`]; tam = 0; n = 0; };
      const cierra = () => { trozos.push('}}'); archivos.push(new Blob(trozos, { type: 'application/json' })); };
      abre();
      await Medios.cadaUno(async (k, v, i, de) => {
        const s = JSON.stringify(k) + ':' + JSON.stringify(v);
        if (n && tam + s.length > LIM) { cierra(); abre(); }
        trozos.push(new Blob([(n ? ',' : '') + s])); tam += s.length; total += s.length; n++;
        ok.textContent = `Preparando copia… ${i + 1} de ${de}`;
      });
      cierra();
      for (let i = 0; i < archivos.length; i++) {
        const a = document.createElement('a'); a.href = URL.createObjectURL(archivos[i]);
        a.download = archivos.length > 1 ? `copia-gala-${i + 1}de${archivos.length}.json` : 'copia-gala.json'; a.click();
        await new Promise(r => setTimeout(r, 900));
      }
      ok.textContent = `Copia descargada ✓ (${archivos.length > 1 ? archivos.length + ' archivos, ' : ''}${Math.max(1, Math.round(total * .75 / 1e6))} MB)`;
    } catch (err) { ok.textContent = ''; alert('No he podido preparar la copia: ' + (err && err.message || err)); }
  };
  $('#ed-imp').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const t = await f.text(), a = t.indexOf('{', Math.max(0, t.indexOf('window.GALA'))), z = t.lastIndexOf('}');
      const o = JSON.parse(t.slice(a, z + 1));
      if (o.ferlanerCopia) await Medios.importar(o.medios || {});
      if (o.ferlanerCopia && !o.gala) { pinta(); $('#ed-ok').textContent = 'Archivos de esa parte cargados ✓'; }      // parte 2, 3… de una copia grande: solo trae fotos y vídeos
      else { G = Gala.normalizar(o.ferlanerCopia ? o.gala : o); sel = 'general'; guardarG(); pinta(); }
    } catch (err) { alert('No he podido leer ese archivo. Tiene que ser una copia guardada desde este editor.'); }
    e.target.value = '';
  });
  $('#ed-rest').onclick = () => { if (confirm('¿Borrar lo que has preparado en este navegador y volver a la gala de ejemplo?')) { localStorage.removeItem(Gala.CLAVE); location.reload(); } };
  pinta();
}
