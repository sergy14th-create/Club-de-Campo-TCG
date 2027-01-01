/* MÓVIL: lo que ve cada invitado al escanear el QR. También la portada y el mando del presentador. */
'use strict';

function iniciarPortada() {
  document.documentElement.className = 'movil';
  const G = Gala.cargar();
  ponerBokeh(14);
  document.body.insertAdjacentHTML('beforeend', `<div id="m"><main id="mv"><div class="portada">
    <div class="sello-gr">${emblema(G)}</div><p>${esc(G.presenta)}</p><h1 class="titular rotulo">${esc(G.titulo)}</h1>
    <p>¿Vienes a votar? Escribe el código que sale en la pantalla grande.</p>
    <form id="fc"><input class="campo" id="cod" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="Código" aria-label="Código de la gala" style="text-align:center;letter-spacing:.2em;text-transform:uppercase">
    <button class="gordo">Entrar a la gala</button></form>
    ${(window.RESULTADOS && Object.keys(window.RESULTADOS.res || {}).length) ? '<div class="enl" style="margin-top:26px"><a class="bt pr" href="?ver">Ver la gala: nominados, vídeos y ganadores</a></div>' : ''}
    <h2 style="margin-top:34px">¿Organizas tú?</h2><div class="enl" style="margin-top:6px"><a class="bt" href="?editor">1. Preparar la gala</a><a class="bt" href="?pantalla">2. Proyectarla</a></div></div></main></div>`);
  $('#fc').onsubmit = e => { e.preventDefault(); const c = $('#cod').value.trim().toUpperCase(); if (c.length >= 5) location.search = '?s=' + encodeURIComponent(c); };
}

/* Conexión común para invitado y mando */
function conectarSala(alEstado, alCambio) {
  const cod = (QS.get('s') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const u = cod.slice(-1), indice = u === 'L' ? 'L' : (u === 'X' || QS.get('broker')) ? 'X' : Number(u) || 0;
  const red = Red.conectar({ sala: cod.slice(0, -1), anfitrion: false, indice, alMensaje: m => { if (m && m.v === 1 && m.paso) alEstado(m); }, alCambio: ok => { if (ok) red.enviar({ t: 'hola' }); alCambio(ok); } });
  return { red, cod };
}
const fotoValida = f => typeof f === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);

function iniciarMovil() {
  document.documentElement.className = 'movil';
  ponerBokeh(12);
  const KY = 'ferlaner.yo.v1';
  let yo = leer(KY) || {}; yo.pid ||= uid(12); if (!fotoValida(yo.f)) yo.f = '';
  let E = null, off = -Infinity, ult = 0, firmaV = '', conectado = false, sel = { per: null, e: azar(FICHAS), f: yo.f || '' };
  let ultReac = 0, tapsN = 0, tapsEnv = 0, celebrado = '', palmas = 0, reenvios = 0;
  const fotosNom = {}; let pideFoto = 0;
  const { red, cod } = conectarSala(m => {
    /* La imagen del nominado llega solo de vez en cuando: se guarda por su clave y, si falta, se pide (como mucho cada 3 s). */
    const pp = m.paso;
    if (pp.k === 'show' && pp.fk) {
      if (pp.foto) fotosNom[pp.fk] = pp.foto; else if (fotosNom[pp.fk]) pp.foto = fotosNom[pp.fk];
      else if (Date.now() - pideFoto > 3000) { pideFoto = Date.now(); red.enviar({ t: 'hola' }); }
    }
    E = m; off = Math.max(off, m.ts - Date.now()); ult = Date.now();
    const j = E.jug[yo.pid];
    if (dentro() && (!j || (yo.f && !j.f && reenvios++ < 3))) unir();       // la pantalla se reinició o le falta mi foto
    pinta();
  }, ok => { conectado = ok; if (ok && dentro()) unir(); franja(); });
  const KM = 'ferlaner.mis.' + cod;
  const mis = Object.assign({ votos: {}, resp: {}, pal: {}, premios: [] }, leer(KM) || {});
  const dentro = () => !!yo.n && yo.sala === cod;
  const unir = () => red.enviar({ t: 'join', pid: yo.pid, n: yo.n, e: yo.e, per: yo.per || null, f: yo.f || '' });
  const ahoraPantalla = () => Date.now() + (isFinite(off) ? off : 0);
  const cara = () => (yo.f ? `<img class="av" src="${yo.f}" alt="">` : yo.e);

  document.body.insertAdjacentHTML('beforeend', `<div id="franja" hidden></div><canvas id="confeti"></canvas>
    <div id="m"><header><span id="mg"></span><span><span class="pts" id="mp"></span> <button id="myo" hidden></button></span></header>
    <main id="mv"><div class="mira"><div class="ojo">📡</div><p>Conectando con la pantalla…</p></div></main>
    <footer id="reac" hidden>${REACCIONES.map(e => `<button aria-label="Reacción ${e}">${e}</button>`).join('')}</footer></div>`);
  const mv = $('#mv');

  function franja() {
    const f = $('#franja');
    const txt = !conectado ? 'Sin conexión: reconectando…' : (E && Date.now() - ult > 15000) ? 'Esperando a la pantalla…' : '';
    f.hidden = !txt; f.textContent = txt;
  }
  setInterval(franja, 3000);
  function miPuesto() {
    const c = Object.entries(E.pts || {}).sort((a, b) => b[1] - a[1]), pos = c.findIndex(x => x[0] === yo.pid);
    if (pos < 0) return '';
    if (pos === 0) return 'Vas en cabeza. Que no se te suba.';
    const de = E.jug[c[pos - 1][0]];
    return `Vas ${pos + 1}º, a ${c[pos - 1][1] - c[pos][1]} puntos de ${de ? esc(de.n) : 'quien va delante'}.`;
  }

  /* ---------- Vistas ---------- */
  const VM = {
    unirse() {
      return `<h1 class="titular">¿Quién eres?</h1><p>Toca tu nombre. Con él votas, juegas y recoges tu medalla si te toca.</p>
        <div class="rej" id="quien">${E.per.map(p => `<button data-per="${esc(p.id)}">${esc(p.n)}</button>`).join('')}</div>
        ${E.inv === false ? '' : '<h2>¿No estás en la lista?</h2><input class="campo" id="inv" maxlength="18" placeholder="Escribe tu nombre" autocomplete="off">'}
        <h2>Tu cara en la pantalla</h2>
        <div class="selfi"><div class="selfi-v" id="selfv"></div><div><label class="bt">📸 Hacerme una foto<input type="file" accept="image/*" capture="user" id="foto" hidden></label>
        <button type="button" class="bt" id="sinfoto">Quitar foto</button></div></div>
        <div class="emojis" id="fichas">${FICHAS.map(e => `<button class="${e === sel.e ? 'sel' : ''}">${e}</button>`).join('')}</div>
        <button class="gordo" id="entrar" disabled>Entrar a la gala</button>`;
    },
    lobby: () => `<div class="mira"><div class="ojo">${cara()}</div><h1 class="titular">¡Ya estás dentro!</h1><p>Búscate en la pantalla. Cuando empiece la gala, aquí te saldrán las votaciones y los juegos.</p><p>Mientras tanto, manda reacciones con los botones de abajo.</p></div>`,
    show: p => `<div class="mira">${p.foto && /^(data:image\/jpeg;base64,[A-Za-z0-9+/=]+|[\w./-]+\.(jpe?g|png|gif|webp))$/i.test(p.foto) ? `<img class="nomfoto" src="${esc(p.foto)}" alt="">` : `<div class="ojo">${esc(p.e || '👀')}</div>`}
      <h1 class="titular">${esc(p.t || '')}</h1><p>${esc(p.s || 'Atento a la pantalla.')}</p>${p.vid ? '<p class="nota">▶ El vídeo se ve y se oye en la pantalla.</p>' : ''}</div>`,
    vote(p) {
      return `<p>${esc(p.t)}</p><h1 class="titular">${esc(p.q)}</h1>
        <div class="vops ${p.dos ? 'dos' : ''}">${p.opts.map(o => {
        const yoMismo = p.noSelf && yo.per && (o.per || []).includes(yo.per);
        return `<button class="vop" data-o="${esc(o.id)}" ${!p.open || yoMismo ? 'disabled' : ''}>${o.img ? `<img src="${esc(o.img)}" alt="">` : ''}<span><b>${esc(o.l)}</b>${o.s ? `<em>“${esc(o.s)}”</em>` : ''}${yoMismo ? '<em>No vale votarse</em>' : ''}</span></button>`;
      }).join('')}</div><p class="nota" id="vnota"></p>`;
    },
    quiz(p) {
      const mia = mis.resp[p.key], g = p.gan && p.gan[yo.pid], ra = p.racha && p.racha[yo.pid];
      const pie = p.open ? (mia != null ? 'Respuesta enviada. A ver si hay suerte…' : 'Cuanto antes respondas, más puntos.')
        : mia == null ? 'No has respondido a tiempo.' : mia === p.ok ? `¡Correcto! +${g || 0} puntos${ra > 1 ? `, con racha de ${ra} 🔥` : ''}` : 'Has fallado. La buena es la que queda encendida.';
      return `<h1 class="titular" style="font-size:26px">${esc(p.q)}</h1>
        <div class="qops ${!p.open || mia != null ? 'fin' : ''}">${p.opts.map((o, i) => `<button class="qop ${mia === i ? 'sel' : ''} ${p.ok === i ? 'ok' : ''}" data-o="${i}" ${!p.open || mia != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        <p class="nota" id="qnota">${pie}</p>${p.open ? '' : `<p class="nota"><b>${miPuesto()}</b></p>`}`;
    },
    cloud(p) {
      const l = mis.pal[p.key] || [];
      return `<h1 class="titular" style="font-size:30px">${esc(p.q)}</h1>
        ${l.length < 3 ? `<form id="fw"><input class="campo" id="w" maxlength="22" placeholder="Una palabra o frase corta" autocomplete="off"><button class="gordo">Enviar a la pantalla</button></form>` : '<p>Ya has enviado tus tres palabras.</p>'}
        <p class="nota">${l.length ? 'Enviado: ' + l.map(esc).join(', ') : 'Puedes enviar hasta tres.'}</p>`;
    },
    race(p) {
      if (p.f === 2) {
        const pos = (p.podio || []).indexOf(yo.pid);
        return `<div class="mira"><div class="ojo">${pos >= 0 ? ['🥇', '🥈', '🥉'][pos] : '🍺'}</div><h1 class="titular">${pos >= 0 ? `¡${pos + 1}º puesto!` : 'Fin de la carrera'}</h1><p>${pos >= 0 ? 'Subes al podio.' : `Te has quedado en ${tapsN} toques.`}</p></div>`;
      }
      return `<div class="mira"><h1 class="titular" style="font-size:30px">${esc(p.t)}</h1>
        <button class="pulsa" id="pulsa" disabled aria-label="Pulsar">${p.f ? '3' : '…'}</button>
        <div class="prog"><i id="prog"></i></div><p class="nota" id="rnota">${p.f ? '' : 'Cuando en la pantalla salga el ¡YA!, machaca el botón.'}</p></div>`;
    },
    pick(p) {
      const yoSoy = p.pid ? p.pid === yo.pid : !!(yo.per && p.per === yo.per);
      return `<div class="mira"><div class="ojo">${yoSoy ? '🫵' : esc(p.e)}</div><p>${esc(p.t)}</p><h1 class="titular">${yoSoy ? '¡Te ha tocado!' : esc(p.nom)}</h1></div>`;
    },
    winner(p) {
      const mio = yo.per && (p.per || []).includes(yo.per);
      return `<div class="mira"><div class="ojo">${mio ? '🥇' : esc(p.e)}</div>
        ${mio ? `<h1 class="titular">¡Has ganado!</h1><p>${esc(p.t)}. Sube a por tu medalla.</p>` : `<p>${esc(p.t)}</p><h1 class="titular">${esc(p.nom || 'Sin ganador')}</h1>`}
        ${p.nom ? `<button class="palmas" id="palmas" aria-label="Aplaudir">👏</button><p class="nota">Cada toque sube el aplausómetro de la pantalla.</p>` : ''}
        ${mio ? `<button class="gordo" data-dip="${mis.premios.findIndex(x => x.t === p.t)}">Guardar mi diploma</button>` : ''}</div>`;
    },
    rank(p) {
      if (p.mvp === yo.pid) return `<div class="mira"><div class="ojo">🎮</div><h1 class="titular">¡Mejor jugador de la gala!</h1><p>Sube a por tu medalla.</p><button class="gordo" data-dip="${mis.premios.findIndex(x => x.t === 'Mejor jugador de la gala')}">Guardar mi diploma</button></div>`;
      const txt = miPuesto();
      return `<div class="mira"><div class="ojo">📊</div><h1 class="titular">${esc(p.t)}</h1><p>${txt || 'Todavía no tienes puntos en los juegos.'}</p></div>`;
    },
    end: p => `<div class="mira"><div class="ojo">🧡</div><h1 class="titular">${esc(p.t)}</h1><p>${esc(p.s || '')}</p>
      ${mis.premios.map((x, i) => `<button class="gordo" data-dip="${i}">Diploma: ${esc(x.t)}</button>`).join('')}</div>`,
  };
  const firmaDe = p => p.k + '|' + ({
    vote: () => p.key + p.open + p.opts.map(o => o.id).join(), quiz: () => p.key + p.open, cloud: () => p.key + (mis.pal[p.key] || []).length,
    race: () => p.key + p.f, winner: () => p.t + p.nom, pick: () => p.t + p.nom, show: () => E.i + p.t + p.s + (p.foto ? p.foto.length : 0), rank: () => E.i, end: () => mis.premios.length,
  }[p.k] || (() => ''))();

  function pinta() {
    if (!E) return;
    $('#mg').textContent = E.gala;
    const d = dentro();
    $('#myo').hidden = !d; if (d) { const h = cara() + ' ' + esc(yo.n); if ($('#myo').innerHTML !== h) $('#myo').innerHTML = h; }
    const pts = (E.pts || {})[yo.pid]; $('#mp').textContent = pts ? '⭐ ' + pts : '';
    const p = d ? E.paso : { k: 'unirse' };
    $('#reac').hidden = !d || (p.k === 'race' && p.f < 2) || p.k === 'cloud';
    // apunto mis premios antes de pintar, para poder ofrecer el diploma
    const gano = p.k === 'winner' && yo.per && (p.per || []).includes(yo.per) && p.nom, mvp = p.k === 'rank' && p.mvp === yo.pid;
    const pr = gano ? { t: p.t, e: p.e, nom: p.nom, por: p.por, solo: (p.per || []).length === 1 } : mvp ? { t: 'Mejor jugador de la gala', e: '🎮', nom: yo.n, por: '', solo: true } : null;
    if (pr && !mis.premios.some(x => x.t === pr.t)) { mis.premios.push(pr); guardar(KM, mis); }
    const f = firmaDe(p);
    if (f !== firmaV) {
      firmaV = f; mv.innerHTML = (VM[p.k] || VM.show)(p); scrollTo(0, 0);
      if (p.k === 'race' && p.f === 0) { tapsN = 0; tapsEnv = 0; }
      const tocado = p.k === 'pick' && (p.pid ? p.pid === yo.pid : yo.per && p.per === yo.per);
      if ((pr || tocado) && celebrado !== f) { celebrado = f; Confeti.lanzar(140); if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 500]); }
    }
    vivoM(p); franja();
  }
  function vivoM(p) {
    if (p.k === 'unirse') {
      const tom = new Set(Object.values(E.jug).map(j => j.per).filter(Boolean));
      $$('#quien button').forEach(b => { b.classList.toggle('tomada', tom.has(b.dataset.per)); b.classList.toggle('sel', sel.per === b.dataset.per); });
      $('#entrar').disabled = !(sel.per || ($('#inv') && $('#inv').value.trim()));
      const h = sel.f ? `<img src="${sel.f}" alt="Tu foto">` : sel.e; if ($('#selfv').innerHTML !== h) $('#selfv').innerHTML = h;
      $('#sinfoto').hidden = !sel.f; $('#fichas').hidden = !!sel.f;
    }
    if (p.k === 'vote') {
      const v = mis.votos[p.key];
      $$('.vop').forEach(b => b.classList.toggle('sel', b.dataset.o === v));
      $('#vnota').textContent = !p.open ? 'Votación cerrada.' : v ? 'Voto enviado. Puedes cambiarlo mientras siga abierta.' : '';
    }
  }
  async function guardarDiploma(x) {
    if (!x) return;
    const blob = await diploma({ gala: E.gala, presenta: E.pres, premio: x.t, emoji: x.e, nombre: x.nom, por: x.por, foto: x.solo ? yo.f : '' });
    const file = new File([blob], 'diploma.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: x.t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'diploma.jpg'; a.click();
  }

  /* ---------- Toques ---------- */
  mv.addEventListener('click', e => {
    const p = dentro() ? E.paso : { k: 'unirse' }, b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dip != null) return guardarDiploma(mis.premios[Number(b.dataset.dip)]);
    if (p.k === 'unirse') {
      if (b.dataset.per) {
        const otro = Object.entries(E.jug).some(([pid, j]) => j.per === b.dataset.per && pid !== yo.pid);
        if (otro && !confirm(`${b.textContent.trim()} ya ha entrado desde otro móvil. Si eres tú de verdad, acepta y entras en su lugar.`)) return;
        sel.per = b.dataset.per; if ($('#inv')) $('#inv').value = '';
      }
      else if (b.parentNode.id === 'fichas') { sel.e = b.textContent; $$('#fichas button').forEach(x => x.classList.toggle('sel', x === b)); }
      else if (b.id === 'sinfoto') sel.f = '';
      else if (b.id === 'entrar') {
        const per = E.per.find(x => x.id === sel.per);
        yo = { pid: yo.pid, sala: cod, per: per ? per.id : null, n: per ? per.n : ($('#inv') ? $('#inv').value.trim().slice(0, 18) : ''), e: sel.e, f: sel.f };
        if (!yo.n) return;
        guardar(KY, yo); unir(); firmaV = ''; pinta(); return;
      }
      vivoM(p);
    } else if (p.k === 'vote' && b.dataset.o && p.open) {
      mis.votos[p.key] = b.dataset.o; guardar(KM, mis);
      red.enviar({ t: 'vote', pid: yo.pid, key: p.key, o: b.dataset.o }); vivoM(p);
      if (navigator.vibrate) navigator.vibrate(30);
    } else if (p.k === 'quiz' && b.dataset.o && p.open && mis.resp[p.key] == null && ahoraPantalla() >= p.t0) {
      mis.resp[p.key] = Number(b.dataset.o); guardar(KM, mis);
      red.enviar({ t: 'ans', pid: yo.pid, key: p.key, o: Number(b.dataset.o) }); firmaV = ''; pinta();
    }
  });
  mv.addEventListener('change', async e => {
    if (e.target.id !== 'foto' || !e.target.files[0]) return;
    try { sel.f = await reducirFoto(e.target.files[0]); } catch (err) { alert('No he podido leer esa foto. Prueba con otra o elige una ficha.'); }
    e.target.value = ''; vivoM({ k: 'unirse' });
  });
  mv.addEventListener('input', e => { if (e.target.id === 'inv') { if (e.target.value.trim()) sel.per = null; vivoM({ k: 'unirse' }); } });
  mv.addEventListener('submit', e => {
    e.preventDefault();
    const p = E.paso, w = $('#w') && $('#w').value.trim();
    if (p.k !== 'cloud' || !w) return;
    (mis.pal[p.key] ||= []).push(w); guardar(KM, mis);
    red.enviar({ t: 'word', pid: yo.pid, key: p.key, w }); pinta();
  });
  mv.addEventListener('pointerdown', e => {
    if (e.target.closest('#palmas')) { palmas++; return; }
    const b = e.target.closest('#pulsa'); if (!b || b.disabled) return;
    e.preventDefault();
    const p = E.paso; if (tapsN >= p.meta) return;
    tapsN++; $('#prog').style.width = (tapsN / p.meta * 100) + '%';
    if (tapsN >= p.meta) { b.disabled = true; b.textContent = '🏁'; $('#rnota').textContent = '¡Meta! Mira la pantalla.'; enviaTaps(); }
  });
  function enviaTaps() { const p = E && E.paso; if (p && p.k === 'race' && p.f === 1 && tapsN !== tapsEnv) { tapsEnv = tapsN; red.enviar({ t: 'tap', pid: yo.pid, key: p.key, n: tapsN }, 0); } }
  setInterval(() => {            // carrera, cuenta atrás del quiz y aplausos
    const p = E && dentro() && E.paso; if (!p) return;
    if (p.k === 'winner' && palmas) { red.enviar({ t: 'clap', pid: yo.pid, key: p.key, n: palmas }, 0); palmas = 0; }
    if (p.k === 'quiz' && p.open && mis.resp[p.key] == null) {
      const pre = ahoraPantalla() < p.t0;
      $$('.qop').forEach(b => b.disabled = pre); const n = $('#qnota'); if (n) n.textContent = pre ? 'Lee la pregunta en la pantalla…' : 'Cuanto antes respondas, más puntos.';
    }
    if (p.k !== 'race' || p.f !== 1) return;
    const b = $('#pulsa'); if (!b) return;
    const d = p.t0 - ahoraPantalla(), fin = d < -p.dur;
    if (tapsN < p.meta) {
      b.disabled = d > 0 || fin;
      b.textContent = d > 0 ? Math.min(3, Math.ceil(d / 1000)) : fin ? '⏱' : tapsN;
    }
    enviaTaps();
  }, 120);
  $('#reac').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || Date.now() - ultReac < 250) return;
    ultReac = Date.now(); red.enviar({ t: 'react', pid: yo.pid, e: b.textContent }, 0);
  });
  $('#myo').onclick = () => { if (confirm('¿Cambiar de nombre, de foto o de ficha?')) { sel = { per: yo.per, e: yo.e, f: yo.f || '' }; yo.sala = ''; firmaV = ''; pinta(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && conectado) red.enviar({ t: 'hola' }); });
}

function iniciarMando() {
  document.documentElement.className = 'movil';
  ponerBokeh(8);
  const clave = QS.get('mando');
  let E = null, off = -Infinity;
  document.body.insertAdjacentHTML('beforeend', `<div id="franja" hidden>Sin conexión: reconectando…</div><div id="m"><header><span>Mando del presentador</span><span id="mi"></span></header>
    <main id="mv" style="justify-content:flex-start"><div class="mando-est"><small>Ahora en pantalla <span class="crono" id="mcr"></span></small><b id="ma">Conectando…</b><small id="mn"></small>
    <ol class="escaleta" id="ml"></ol><div class="notas" id="mnotas"></div></div>
    <div class="mando-gr"><button data-c="ant" aria-label="Paso anterior">◀</button><button class="pr" data-c="sig">Siguiente ▶</button></div>
    <div class="mando-ch"><button data-c="qr">Mostrar u ocultar QR</button><button data-c="vid">Vídeo: play / pausa</button><button data-c="rep">Repetir este paso</button>
    <button data-c="des" id="mdes" disabled>Desempatar</button><button data-c="negro" id="mneg">Pantalla en negro</button><button data-c="son" id="mson">Sonido</button></div>
    <h2>Mesa de efectos</h2>
    <div class="mando-fx"><button data-fx="aplausos">👏<span>Aplausos</span></button><button data-fx="redoble">🥁<span>Redoble</span></button><button data-fx="badum">😏<span>Ba dum tss</span></button>
    <button data-fx="bocina">📣<span>Bocina</span></button><button data-fx="trombon">📉<span>Trombón triste</span></button></div>
    <p class="nota">«Repetir» borra los votos o respuestas del paso actual y lo abre otra vez.</p></main></div>`);
  const { red } = conectarSala(m => {
    E = m; off = Math.max(off, m.ts - Date.now()); const x = m.m || {};
    $('#ma').textContent = x.t || ''; $('#mi').textContent = `${x.i} / ${x.n}, ${Object.keys(m.jug).length} conectados`;
    $('#mn').textContent = `Después: ${x.nx || ''}` + (x.nv ? ` (${x.nv} han participado)` : '');
    $('#ml').innerHTML = (x.lista || []).map(t => `<li>${esc(t)}</li>`).join('');
    $('#mnotas').textContent = x.notas || ''; $('#mdes').disabled = !x.emp; $('#mson').textContent = 'Sonido: ' + (x.son ? 'sí' : 'no');
    $('#mneg').textContent = x.negro ? 'Quitar el negro' : 'Pantalla en negro';
  }, ok => { $('#franja').hidden = ok; });
  setInterval(() => {
    const ini = E && E.m && E.m.ini; if (!ini) return ($('#mcr').textContent = '');
    const s = Math.max(0, Math.floor((Date.now() + (isFinite(off) ? off : 0) - ini) / 1000));
    $('#mcr').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }, 1000);
  $('#mv').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fx) red.enviar({ t: 'ctl', k: clave, c: 'fx', a: b.dataset.fx });
    else if (b.dataset.c) { if (b.dataset.c === 'rep' && !confirm('¿Borrar lo de este paso y repetirlo?')) return; red.enviar({ t: 'ctl', k: clave, c: b.dataset.c }); }
    else return;
    if (navigator.vibrate) navigator.vibrate(20);
  });
}
