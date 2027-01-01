/* PANTALLA: lo que se proyecta. Es la que manda: guarda votos, puntos y el paso actual. */
'use strict';
function iniciarPantalla() {
  /* Con ?ver la gala se repasa sola: sin móviles ni votación, con los nominados y los ganadores que salieron (js/resultados.js). */
  const VER = QS.has('ver'), RES = VER ? (window.RESULTADOS || {}) : {};
  document.documentElement.className = 'pantalla' + (VER ? ' ver' : '');
  const G = VER ? Gala.deRepo() : Gala.cargar();
  const KS = 'ferlaner.sesion.v2';
  const PTS_CARRERA = [300, 200, 100], PRE_QUIZ = 3500;

  /* ---------- Guion: la gala convertida en una lista de pasos ---------- */
  const tramos = [];            // un tramo por bloque, para la barra de progreso
  const pasos = (() => {
    const P = VER ? [{ k: 'intro' }] : [{ k: 'lobby' }, { k: 'intro' }];
    if (G.ajustes.videoIntro) P.push({ k: 'video' });
    let juegos = false;
    const tramo = b => tramos.push({ b, desde: P.length });
    for (const b of Gala.activos(G)) {
      const key = b.id;
      if (VER) {                     // repaso: categoría, nominados y, si hay resultado, sobre y ganador
        if (b.tipo !== 'premio') continue;
        const hay = !!((RES.res || {})[key] && (RES.res[key].gan || []).length);
        if (b.modo === 'directo') { tramo(b); P.push({ k: 'cat', b }, { k: 'ganador', b, key }); continue; }
        if (b.modo === 'nominados' ? !b.nominados.length : !hay) continue;
        tramo(b); P.push({ k: 'cat', b });
        if (b.modo === 'nominados') b.nominados.forEach((n, ni) => P.push({ k: 'nom', b, ni }));
        if (hay) P.push({ k: 'suspense', b, key }, { k: 'ganador', b, key });
        continue;
      }
      if (b.tipo === 'premio') {
        if (b.modo === 'directo') { tramo(b); P.push({ k: 'cat', b }, { k: 'ganador', b, key }); continue; }
        if (b.modo === 'nominados' && !b.nominados.length) continue;
        if (b.modo === 'personas' && !G.personas.length) continue;
        tramo(b); P.push({ k: 'cat', b });
        if (b.modo === 'nominados') b.nominados.forEach((n, ni) => P.push({ k: 'nom', b, ni }));
        P.push({ k: 'voto', b, key }, { k: 'suspense', b, key }, { k: 'ganador', b, key });
      } else if (b.tipo === 'quiz' && b.preguntas.length) {
        juegos = true; tramo(b); P.push({ k: 'gintro', b });
        b.preguntas.forEach((q, qi) => P.push({ k: 'quiz', b, qi, key: key + '.' + qi }));
        P.push({ k: 'rank', b });
      } else if (b.tipo === 'probable' && b.frases.length && G.personas.length) {
        tramo(b); P.push({ k: 'gintro', b });
        b.frases.forEach((f, fi) => P.push({ k: 'poll', b, fi, key: key + '.' + fi }));
      } else if (b.tipo === 'encuesta' && b.opciones.length > 1) { tramo(b); P.push({ k: 'poll', b, key }); }
      else if (b.tipo === 'nube') { tramo(b); P.push({ k: 'nube', b, key }); }
      else if (b.tipo === 'carrera') { juegos = true; tramo(b); P.push({ k: 'gintro', b }, { k: 'carrera', b, key }); }
      else if (b.tipo === 'ruleta') { tramo(b); P.push({ k: 'ruleta', b, key }); }
    }
    if (juegos) P.push({ k: 'mvp' });
    if (VER) { if ((RES.numeros || []).length) P.push({ k: 'numeros' }); if (Object.keys(RES.res || {}).length) P.push({ k: 'medallero' }); P.push({ k: 'fin' }); return P; }
    P.push({ k: 'numeros' }, { k: 'medallero' }, { k: 'fin' });
    return P;
  })();
  const firma = pasos.map(p => p.k + (p.key || '')).join('|');
  const NFASES = { quiz: 2, poll: 2, carrera: 3, ruleta: 2 };
  const premios = Gala.activos(G).filter(b => b.tipo === 'premio' && tramos.some(t => t.b === b));

  function etiqueta(p) {
    if (!p) return 'Fin';
    const t = p.b ? (p.b.titulo || p.b.pregunta || '') : '';
    return ({
      lobby: 'Sala de espera', intro: 'Cabecera', video: 'Vídeo introductorio', cat: 'Premio: ' + t, nom: t + ' · nominado ' + ((p.ni ?? 0) + 1),
      voto: t + ' · votación', suspense: t + ' · el sobre', ganador: t + ' · ganador', gintro: 'Juego: ' + t,
      quiz: t + ' · pregunta ' + ((p.qi ?? 0) + 1), poll: p.b && p.b.tipo === 'probable' ? 'Más probable · ' + p.b.frases[p.fi] : 'Encuesta: ' + t,
      nube: 'Nube: ' + t, carrera: t + ' · carrera', ruleta: 'Ruleta: ' + t, rank: t + ' · podio', mvp: 'Jugador de la gala',
      numeros: 'La gala en números', medallero: 'Medallero', fin: 'Despedida',
    })[p.k];
  }

  /* ---------- Sesión (se guarda sola: si recargas, la gala sigue donde estaba) ---------- */
  const nueva = () => ({ firma, sala: uid(4, 'ABCDEFGHJKLMNPQRSTUVWXYZ'), indice: null, clave: uid(12), i: 0, f: 0, sonido: true, ini: 0, jug: {}, fotos: {}, votos: {}, resp: {}, taps: {}, lleg: {}, pal: {}, t0: {}, cerr: {}, res: {}, ptsK: {}, rachas: {}, des: {}, claps: {}, reac: {} });
  let S = VER ? null : leer(KS);
  const previa = S && S.firma === firma && (S.i > 0 || Object.keys(S.jug).length > 0);
  if (!S || S.firma !== firma) S = nueva();
  if (VER) { S.res = JSON.parse(JSON.stringify(RES.res || {})); S.des = JSON.parse(JSON.stringify(RES.des || {})); }
  let gT = 0;
  const guardarS = () => { if (VER) return; clearTimeout(gT); gT = setTimeout(() => guardar(KS, S), 150); };

  document.body.insertAdjacentHTML('beforeend', `
    <div id="escena"><div id="lienzo"><div id="marco"></div><div id="reacciones"></div><div id="cortina"></div>
      <div id="sello" hidden></div><div id="sinred" hidden>Sin conexión: reconectando…</div><div id="qrflot" hidden></div><div id="negro" hidden></div></div></div>
    <canvas id="confeti"></canvas>
    <div id="barra" class="oculta"><button data-c="ant" aria-label="Paso anterior">◀</button><button class="pr" data-c="sig">Siguiente ▶</button><span id="donde"></span>
      <button data-c="qr">QR</button><button data-c="panel">Panel</button><button data-c="pc" aria-label="Pantalla completa">⛶</button></div>
    <div id="panel" hidden></div><div id="inicio" hidden></div>`);
  ponerBokeh();
  const marco = $('#marco');
  let red = null, limp = [], energia = 0, girando = false;

  /* ---------- Direcciones ---------- */
  const esLocal = QS.has('local'), brokerPropio = QS.get('broker');
  const codigo = () => S.sala + (red && red.indice != null ? red.indice : '');
  const urlBase = () => (G.ajustes.urlPublica || location.href).replace(/[?#].*$/, '');
  const urlUnirse = () => urlBase() + '?s=' + codigo() + (brokerPropio ? '&broker=' + encodeURIComponent(brokerPropio) : '');
  const urlMando = () => urlUnirse() + '&mando=' + S.clave;
  const sinWeb = () => !G.ajustes.urlPublica && /^(file:|https?:\/\/(localhost|127\.|192\.168\.|10\.))/.test(location.href) && !esLocal;

  /* ---------- Datos derivados ---------- */
  const segVoto = p => Number(p.b.segundos ?? G.ajustes.segundosVoto) || 0;
  const segQuiz = p => Number(p.b.preguntas[p.qi].segundos || p.b.segundos) || 20;
  const metaCarrera = p => Math.max(10, Number(p.b.meta) || 60);
  const perFoto = id => { const x = id && G.personas.find(p => p.id === id); return x ? Medios.url(x.foto) : ''; };
  const cara = pid => S.fotos[pid] || (S.jug[pid] ? perFoto(S.jug[pid].per) : '');      // su selfi o, si no se lo hizo, la foto del editor
  const av = pid => cara(pid) ? `<img class="av" src="${esc(cara(pid))}" alt="">` : `<span class="av">${S.jug[pid] ? S.jug[pid].e : ''}</span>`;
  const jugN = pid => S.jug[pid] ? av(pid) + ' ' + esc(S.jug[pid].n) : '';
  const fotoDe = per => { const pid = Object.keys(S.jug).find(x => S.jug[x].per === per); return (pid && S.fotos[pid]) || perFoto(per); };
  function opcionesBase(p) {
    const b = p.b;
    if (b.tipo === 'premio' && b.modo === 'nominados')
      return b.nominados.map((n, i) => ({ id: 'n' + i, label: Gala.nomNombre(G, n), sub: limpiaPor(n.por), img: soloImagen(n.media), media: n.media || '', per: n.personas || [] }));
    if (b.tipo === 'encuesta') return b.opciones.map((o, i) => ({ id: 'o' + i, label: o, sub: '', img: '', media: '', per: [] }));
    let ps = G.personas;
    if (b.tipo === 'premio' && b.candidatos.length) ps = ps.filter(x => b.candidatos.includes(x.id));
    return ps.map(x => ({ id: x.id, label: x.nombre, sub: '', img: soloImagen(x.foto), media: x.foto, per: [x.id] }));
  }
  const opciones = p => { const o = opcionesBase(p), d = S.des[p.key]; return d ? o.filter(x => d.includes(x.id)) : o; };
  function contar(p) {
    const os = opciones(p), c = {}; os.forEach(o => c[o.id] = 0);
    Object.values(S.votos[p.key] || {}).forEach(o => { if (o in c) c[o]++; });
    const orden = os.map(o => ({ id: o.id, n: c[o.id] })).sort((a, b) => b.n - a.n);
    const max = orden.length ? orden[0].n : 0;
    return { orden, total: orden.reduce((s, x) => s + x.n, 0), gan: max > 0 ? orden.filter(x => x.n === max).map(x => x.id) : [] };
  }
  function ganadores(b) {
    if (b.modo === 'directo') { const g = b.ganador || {}; return [{ label: Gala.nomNombre(G, g), sub: limpiaPor(g.por), media: g.media || '', per: g.personas || [] }]; }
    const r = S.res[b.id]; if (!r) return null;
    const os = opcionesBase({ b });
    return r.gan.map(id => os.find(o => o.id === id)).filter(Boolean);
  }
  function totales() {
    const t = {};
    for (const k in S.ptsK) for (const pid in S.ptsK[k]) if (S.jug[pid]) t[pid] = (t[pid] || 0) + S.ptsK[k][pid];
    return t;
  }
  const clasif = () => Object.entries(totales()).sort((a, b) => b[1] - a[1]);
  const medallas = () => premios.map(b => ({ b, gs: ganadores(b) || [] }));
  function candidatosRuleta() {
    const j = Object.keys(S.jug).map(pid => ({ pid, nombre: S.jug[pid].n, per: S.jug[pid].per }));
    return j.length >= 2 ? j : G.personas.map(x => ({ pid: null, nombre: x.nombre, per: x.id }));
  }
  /* Datos curiosos para «La gala en números» */
  function numeros() {
    if (VER) return (RES.numeros || []).map(([n, t]) => [esc(n), esc(t)]);
    const N = [], suma = o => Object.values(o).reduce((s, x) => s + x, 0);
    const votos = Object.values(S.votos).reduce((s, v) => s + Object.keys(v).length, 0) + Object.values(S.resp).reduce((s, v) => s + Object.keys(v).length, 0);
    if (votos) N.push([votos, 'votos y respuestas han salido de vuestros móviles']);
    const reac = suma(S.reac), topR = Object.entries(S.reac).filter(([pid]) => S.jug[pid] && !S.jug[pid].bot).sort((a, b) => b[1] - a[1])[0];
    if (reac) N.push([reac, 'reacciones a la pantalla' + (topR ? `. Quien más: ${esc(S.jug[topR[0]].n)}, con ${topR[1]}` : '')]);
    let ren = null, pal = null;
    for (const b of premios) {
      const r = S.res[b.id]; if (!r || !r.orden || r.orden.length < 2 || !r.total) continue;
      const dif = r.orden[0].n - r.orden[1].n, pct = r.orden[0].n / r.total, g = (ganadores(b) || []).map(x => x.label).join(' / ');
      if (!ren || dif < ren.dif) ren = { dif, b };
      if (r.total >= 3 && (!pal || pct > pal.pct)) pal = { pct, b, g };
    }
    if (ren) N.push([ren.dif === 0 ? 'Empate' : ren.dif === 1 ? '1 voto' : ren.dif + ' votos', `${ren.dif === 0 ? 'hubo en' : 'decidió'} «${esc(ren.b.titulo)}», el premio más reñido`]);
    if (pal && (!ren || pal.b !== ren.b)) N.push([Math.round(pal.pct * 100) + ' %', `de los votos para ${esc(pal.g)} en «${esc(pal.b.titulo)}»: la paliza de la noche`]);
    const cl = Object.entries(S.claps).sort((a, b) => b[1] - a[1])[0], bc = cl && premios.find(b => b.id === cl[0]);
    if (bc && cl[1]) N.push([cl[1], `aplausos para «${esc(bc.titulo)}», el premio más aplaudido`]);
    let rap = null;
    for (const p of pasos) if (p.k === 'quiz') for (const [pid, r] of Object.entries(S.resp[p.key] || {}))
      if (S.jug[pid] && !S.jug[pid].bot && r.o === Number(p.b.preguntas[p.qi].correcta) && (!rap || r.ms < rap.ms)) rap = { ms: r.ms, pid };
    if (rap) N.push([(rap.ms / 1000).toFixed(1).replace('.', ',') + ' s', `tardó ${esc(S.jug[rap.pid].n)} en acertar una pregunta: el gatillo más rápido`]);
    const min = S.ini ? Math.round((Date.now() - S.ini) / 60000) : 0;      // si la sesión viene de un ensayo de otro día, el dato no vale
    if (min >= 1 && min <= 240) N.push([min + ' min', 'de gala, y nadie se ha ido al baño']);
    return N.slice(0, 6);
  }

  /* ---------- Imagen de cada nominado para los móviles ----------
     La foto (o un fotograma, si es vídeo) viaja reducida para que quien esté lejos la vea en su móvil a la vez que en la pantalla. */
  const fotoMovil = {};
  let fotoPend = 2;      // envíos que aún deben llevar la imagen (pesa unos 15 KB; el resto de avisos van sin ella)
  async function prepararFotoMovil(ref) {
    if (!ref || ref in fotoMovil) return;
    fotoMovil[ref] = '';
    const t = tipoMedia(ref), u = Medios.url(ref);
    if (!u || (t !== 'img' && t !== 'video')) return;
    if (t === 'img' && !Medios.es(ref)) { fotoMovil[ref] = ref; return; }        // archivo de la web: el móvil lo carga solo
    try {
      let el, W, H, r = { x: 0, y: 0, w: 1, h: 1 };
      if (t === 'img') { el = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); W = el.naturalWidth; H = el.naturalHeight; }
      else {
        await escanearVideo(u);
        el = await new Promise((ok, no) => {
          const v = document.createElement('video'), tm = setTimeout(no, 6000); v.muted = true; v.preload = 'auto'; v.playsInline = true;
          v.addEventListener('loadedmetadata', () => { v.currentTime = Math.min(1.2, (v.duration || 1) * .25); });
          v.addEventListener('seeked', () => { clearTimeout(tm); ok(v); }); v.addEventListener('error', () => { clearTimeout(tm); no(); }); v.src = u;
        });
        W = el.videoWidth; H = el.videoHeight; r = bandas[u] || r;
      }
      const cw = W * r.w, ch = H * r.h; if (!cw || !ch) return;
      for (const [lado, q] of [[420, .62], [340, .55], [260, .5]]) {             // se achica hasta que pese poco: es un mensaje, no una descarga
        const k = Math.min(1, lado / Math.max(cw, ch)), c = document.createElement('canvas'); c.width = Math.round(cw * k); c.height = Math.round(ch * k);
        c.getContext('2d').drawImage(el, r.x * W, r.y * H, cw, ch, 0, 0, c.width, c.height);
        const d = c.toDataURL('image/jpeg', q);
        if (d.length < 42000) { fotoMovil[ref] = d; break; }
      }
      const p = pasos[S.i]; if (fotoMovil[ref] && p.k === 'nom' && p.b.nominados[p.ni].media === ref) { fotoPend = 2; pub(); }
    } catch (e) { }
  }

  /* ---------- Piezas ---------- */
  const barrasHtml = (filas, n = 5) => {
    const max = Math.max(1, ...filas.map(x => x.n));
    return `<div class="barras">${filas.slice(0, n).map(x => `<div class="bar ${x.n === max ? 'top' : ''}"><span>${esc(x.label)}</span><i style="--w:${x.n / max * 100}%"></i><u>${x.n}</u></div>`).join('')}</div>`;
  };
  const rankHtml = (filas, unidad = '') => {
    const max = Math.max(1, ...filas.map(x => x.n));
    return `<div class="rank">${filas.map((x, i) => `<div class="rk"><span>${i + 1}º</span><span>${x.html}</span><i style="--w:${x.n / max * 100}%;--d:${i * .12}s"></i><u>${x.n}${unidad}</u></div>`).join('')}</div>`;
  };
  const podioHtml = (pids, sub) => `<div class="podio">${[1, 0, 2].filter(i => pids[i]).map(i =>
    `<div class="pod p${i + 1}" style="--d:${[1.7, .9, .2][i]}s;--h:${[19, 13, 8][i]}rem"><div class="emo">${av(pids[i])}</div>${S.jug[pids[i]] ? esc(S.jug[pids[i]].n) : ''}<small>${sub(i)}</small><div class="base">${i + 1}º</div></div>`).join('')}</div>`;
  const sobreHtml = (emoji, carta = '') => `<div class="sobre-fondo"></div><div class="sobre-carta">${carta}</div><div class="sobre-frente"></div><div class="sobre-solapa"></div><div class="sobre-lacre">${esc(emoji || '🏅')}</div>`;
  function progresoHtml(b) {
    const i = tramos.findIndex(t => t.b === b);
    return `<div class="progreso" aria-hidden="true">${tramos.map((t, j) => `<i class="${j < i ? 'hecho' : j === i ? 'ahora' : ''} ${t.b.tipo === 'premio' ? '' : 'juego'}"></i>`).join('')}</div>`;
  }

  /* ---------- Vistas de cada paso ---------- */
  const V = {
    lobby() {
      return `<div class="lob-izq"><p class="presenta">${esc(G.presenta)}</p><h1 class="titular rotulo">${esc(G.titulo)}</h1>
        <p class="lob-txt">Escanea el código, di quién eres y hazte una foto: tu cara sale aquí.</p><div class="muro" id="jug"></div><p class="faltan" id="faltan"></p>
        <p class="lob-pres">Presentador: pulsa <b>F</b> para pantalla completa (así se activa también el sonido) y <b>M</b> para el panel y el mando.</p></div>
        <div class="lob-der">${red && red.indice != null ? `<div class="qr">${qrSvg(urlUnirse())}</div><p class="url">${esc(urlBase().replace(/^https?:\/\//, ''))}</p>
        <p class="cod">Código <b>${codigo()}</b></p>` : `<p class="cod">Conectando…${red && red.intento > 1 ? `<br><small style="font-size:1.3rem">Probando otro servidor (intento ${red.intento})</small>` : ''}</p>`}
        ${sinWeb() ? '<p class="aviso">Estás abriendo la pantalla desde tu ordenador: los móviles no pueden entrar a esta dirección. Súbela a GitHub Pages, o escribe su dirección en el editor (General → Dirección pública).</p>' : ''}</div>`;
    },
    intro() {
      return `${focosHtml()}<div class="sello-gr">${emblema(G)}</div><div><p class="presenta entra" style="--d:.7s">${esc(G.presenta)}</p>
        <h1 class="titular rotulo">${esc(G.titulo)}</h1><p class="subt entra" style="--d:1.7s">${esc(G.subtitulo)}</p></div>`;
    },
    video() {
      const u = G.ajustes.videoIntro, src = esc(Medios.url(u));
      if (tipoMedia(u) !== 'video') return htmlMedia(u);
      return `<video class="vid-fondo" src="${src}" muted playsinline aria-hidden="true"></video><video class="vid-intro media" id="vidintro" src="${src}" playsinline></video>
        <p class="vid-pista" id="vidpista" hidden>El navegador lo ha puesto sin sonido: pulsa P (o haz clic en el vídeo) para activarlo</p>`;
    },
    cat(p) {
      const n = premios.indexOf(p.b) + 1;
      return `<span class="etq">${p.b.modo === 'directo' ? 'Premio especial:' : 'El premio a:'}</span><span class="cat-n">Premio ${n} de ${premios.length}</span><div class="cat-fila"><div class="cat-med">${medalla(p.b.emoji || '🏅')}</div>
        <div><h1 class="titular entra" style="--d:.7s">${esc(p.b.titulo)}</h1>${p.b.descripcion ? `<p class="desc entra" style="--d:1.1s">${esc(p.b.descripcion)}</p>` : ''}</div></div>${progresoHtml(p.b)}`;
    },
    nom(p) {
      const n = p.b.nominados[p.ni], por = limpiaPor(n.por), larga = Math.max(0, ...por.split(/\s+/).map(w => w.length));
      return `${n.media ? `<div class="nom-media">${htmlMedia(n.media)}</div>` : ''}
        <div class="nom-txt"><p class="nom-quien entra">${esc(Gala.nomNombre(G, n))}${por ? ' por:' : ''}</p>
        ${por ? `<h1 class="titular nom-por entra ${larga > 13 ? 'pal3' : larga > 10 ? 'pal2' : ''}" style="--d:.35s">“${esc(por)}”</h1>` : ''}</div>
        <span class="nom-n">${esc(p.b.titulo)}, nominado ${p.ni + 1} de ${p.b.nominados.length}</span>`;
    },
    voto(p) {
      const os = opciones(p), n = os.length, img = os.some(o => o.img);
      const caras = img && p.b.modo === 'personas';      // premios entre la gente: cada uno con su cara en un círculo
      const [c, mh, fs] = n <= 4 ? [n, 17, 3] : n <= 6 ? [3, 11, 2.6] : n <= 8 ? [4, 11, 2.4] : n <= 10 ? [5, 11, 2.2] : n <= 18 ? [6, 7, 2] : n <= 24 ? [8, 5.2, 1.6] : [10, 4.6, 1.4];
      return `<div class="vot-cab"><h1 class="titular">${esc(p.b.titulo)}</h1><span class="vivo" id="pill"></span></div>
        <p class="vot-preg">${S.des[p.key] ? 'Desempate: se vota solo entre los empatados.' : 'Elige a tu favorito. Puedes cambiar el voto hasta que se cierre.'}</p>
        <div class="ops ${n > 10 ? 'muchas' : ''} ${img ? 'conimg' : ''} ${caras ? 'caras' : ''}" style="--c:${c};--mh:${img ? 6 : mh}rem;--fs:${img ? Math.min(fs, 2.2) : fs}rem;--cara:${n <= 4 ? 12 : n <= 6 ? 8 : n <= 10 ? 6.5 : n <= 18 ? 3.8 : n <= 24 ? 3.4 : 2.6}rem">${os.map(o => `<div class="op">${o.img ? `<img src="${esc(Medios.url(o.img))}" alt="">` : img ? `<div class="op-ph">${caras ? esc(o.label.slice(0, 1)) : tipoMedia(o.media) ? '🎬' : esc(p.b.emoji || '🏅')}</div>` : ''}<div class="op-t"><b>${esc(o.label)}</b>${o.sub ? `<em>“${esc(o.sub)}”</em>` : ''}</div></div>`).join('')}</div>
        <div class="vot-pie"><div class="fichas" id="jug"></div><div class="cuenta" id="cuenta"></div>${segVoto(p) ? '<div class="reloj" id="reloj"></div>' : ''}</div>`;
    },
    suspense(p) {
      return `<span class="etq">Y el premio a</span><p class="cual">${esc(p.b.titulo)}</p><span class="etq">es para…</span>
        <div class="sobre cerrado">${sobreHtml(p.b.emoji)}</div><p class="sus-noms">${opciones(p).map(o => esc(o.label)).join(', ')}</p>`;
    },
    ganador(p) {
      const b = p.b, gs = ganadores(b) || [];
      if (!gs.length) return `<div class="gan-der"><h1 class="titular gan-nombre largo">Nadie ha votado 😅</h1><p class="gan-por">Vuelve atrás para repetir la votación.</p></div>`;
      const nombre = gs.map(g => esc(g.label)).join('<br>'), por = gs.map(g => g.sub).filter(Boolean).join(' / ');
      const r = b.modo !== 'directo' && S.res[p.key], os = opcionesBase(p);
      const filas = r ? r.orden.map(x => ({ label: (os.find(o => o.id === x.id) || {}).label || '', n: x.n })) : [];
      const media = gs.length === 1 && b.modo !== 'personas' ? gs[0].media : '';     // en los premios entre la gente la cara ya va en la medalla
      const foto = gs.length === 1 && gs[0].per.length === 1 ? fotoDe(gs[0].per[0]) : '';
      const largo = gs.length > 1 || gs[0].label.length > 13;
      return `<div class="gan-izq">${medalla(b.emoji || '🏅', foto)}</div><div class="gan-der">
        ${gs.length > 1 ? '<span class="empate">¡Empate! Medalla para todos</span><br>' : ''}
        <span class="etq">${b.modo === 'directo' ? `<b>${esc(b.titulo)}</b>` : `El premio a <b>${esc(b.titulo)}</b> es para`}</span>
        <h1 class="titular gan-nombre ${largo ? 'largo' : ''}">${nombre}</h1>
        ${por ? `<p class="gan-por">“${esc(por)}”</p>` : ''}${filas.length > 1 ? barrasHtml(filas, 4) : ''}
        <div class="aplauso" ${VER ? 'hidden' : ''}><span>Aplausómetro: dale al 👏 en el móvil</span><div class="tira"><i id="apl"></i></div><b id="apln">0</b></div></div>
        ${media ? `<div class="gan-media">${htmlMedia(media, { mudo: true, bucle: true })}</div>` : ''}
        <div class="sobre-capa"><div class="sobre abre">${sobreHtml(b.emoji, `<span style="font-size:${largo ? 2.8 : 4.8}rem">${nombre}</span>`)}</div></div>`;
    },
    gintro(p) {
      const b = p.b, d = {
        quiz: ['🧠', 'Responde en el móvil. Acertar da puntos, acertar rápido da más y las rachas tienen premio.'],
        probable: ['🫵', 'Sale una frase y cada uno vota a quién le pega más. Sin piedad.'],
        carrera: ['🍺', 'Cuando salga el ¡YA!, machaca el botón del móvil. Gana quien llegue antes a la meta.'],
      }[b.tipo];
      return `<div class="gi-emo">${esc(b.emoji || d[0])}</div><h1 class="titular">${esc(b.titulo)}</h1><p class="regla">${esc(b.descripcion || d[1])}</p>${progresoHtml(b)}`;
    },
    quiz(p) {
      const q = p.b.preguntas[p.qi], r = S.resp[p.key] || {}, rev = S.f === 1;
      const cont = q.opciones.map((_, i) => Object.values(r).filter(x => x.o === i).length);
      const top = Object.entries(S.ptsK[p.key] || {}).sort((a, b) => b[1] - a[1]).slice(0, 3);
      return `<div class="vot-cab"><span class="etq">${esc(p.b.titulo)}, pregunta ${p.qi + 1} de ${p.b.preguntas.length}</span>${rev ? '' : '<span class="vivo" id="qpill"></span>'}</div>
        <div class="tira" style="margin-top:1rem"><i id="tira"></i></div><h1 class="q-preg">${esc(q.p)}</h1>
        <div class="q-ops" id="qops">${q.opciones.map((o, i) => `<div class="q-op ${rev && i === Number(q.correcta) ? 'ok' : ''}"><s>${'ABCD'[i]}</s>${esc(o)}${rev ? `<u>${cont[i]}</u>` : ''}</div>`).join('')}</div>
        <div class="q-pie"><span id="cuenta"></span><span class="rapidos">${rev ? (top.length ? 'Los más rápidos: ' + top.map(([pid, n]) => `${jugN(pid)} <b>+${n}</b>`).join(' ') : 'Nadie ha acertado 😅') : ''}</span></div>`;
    },
    rank(p) {
      const c = clasif();
      if (!c.length) return `<h1 class="titular" style="font-size:4.4rem">${esc(p.b.titulo)}</h1><p class="q-preg">Todavía no hay puntos.</p>`;
      const resto = c.slice(3, 7);
      return `<h1 class="titular" style="font-size:4.4rem">${esc(p.b.titulo)}: así va el podio</h1>${podioHtml(c.map(x => x[0]), i => c[i][1] + ' puntos')}
        ${resto.length ? `<p class="resto">${resto.map(([pid, n], i) => `<span>${i + 4}º ${jugN(pid)} <b>${n}</b></span>`).join('')}</p>` : ''}`;
    },
    mvp() {
      const c = clasif(), f = c.slice(0, 5).map(([pid, n]) => ({ html: jugN(pid), n }));
      if (!c.length) return `<h1 class="titular" style="font-size:5rem">Jugador de la gala</h1><p class="q-preg">Nadie ha puntuado en los juegos.</p>`;
      return `<div class="mvp-fila"><div class="cat-med">${medalla('🎮', cara(c[0][0]))}</div>
        <div class="mvp-txt"><span class="etq">La medalla al mejor jugador de la gala es para</span><h1 class="titular">${esc(S.jug[c[0][0]].n)}</h1>${rankHtml(f, ' pts')}</div></div>`;
    },
    poll(p) {
      const b = p.b, prob = b.tipo === 'probable', preg = prob ? b.frases[p.fi] : b.pregunta, os = opciones(p);
      const cab = `<span class="etq">${esc(prob ? b.titulo || '¿Quién es más probable que…?' : 'Encuesta')}${prob ? `, ${p.fi + 1} de ${b.frases.length}` : ''}</span>`;
      if (S.f === 0) return `<div class="vot-cab">${cab}<span class="vivo">Vota en tu móvil</span></div>
        <h1 class="q-preg ${prob ? 'titular' : ''}" style="${prob ? 'flex:1;display:grid;place-items:center;text-align:center;font-size:6.2rem' : ''}">${esc(preg)}</h1>
        ${prob ? '' : `<div class="q-ops">${os.map((o, i) => `<div class="q-op"><s>${i + 1}</s>${esc(o.label)}</div>`).join('')}</div>`}
        <div class="vot-pie"><div class="fichas" id="jug"></div><div class="cuenta" id="cuenta"></div></div>`;
      const r = S.res[p.key] || contar(p);
      const f = r.orden.filter(x => x.n > 0).slice(0, 6).map(x => { const o = os.find(y => y.id === x.id) || {}; const ft = prob ? fotoDe(o.id) : ''; return { html: (ft ? `<img class="av" src="${ft}" alt=""> ` : '') + esc(o.label), n: x.n }; });
      return `${cab}<h1 class="q-preg">${esc(preg)}</h1>${f.length ? rankHtml(f) : '<p class="q-preg" style="color:var(--lavanda)">Nadie ha votado 😅</p>'}`;
    },
    nube(p) {
      return `<div class="vot-cab"><span class="etq">Nube de palabras</span><span class="vivo">Escribe en tu móvil</span></div>
        <h1 class="q-preg">${esc(p.b.pregunta || p.b.titulo)}</h1><div class="nube" id="nube"></div><div class="q-pie"><span id="cuenta"></span></div>`;
    },
    carrera(p) {
      const b = p.b, ids = Object.keys(S.jug);
      if (S.f === 2) {
        const pod = (S.res[p.key] || {}).podio || [];
        if (!pod.length) return `<h1 class="titular" style="font-size:5rem;margin:auto">Nadie ha pulsado 😴</h1>`;
        return `<h1 class="titular" style="font-size:4.4rem">${esc(b.titulo)}: podio</h1>${podioHtml(pod, i => '+' + PTS_CARRERA[i] + ' puntos')}`;
      }
      return `<div class="vot-cab"><h1 class="titular">${esc(b.titulo)}</h1><span class="vivo">${S.f ? '¡Machaca el botón!' : 'Preparad los pulgares'}</span></div>
        <div class="carriles" style="--c:${ids.length <= 10 ? 1 : ids.length <= 20 ? 2 : 3};--fs:${ids.length <= 8 ? 2.1 : ids.length <= 20 ? 1.6 : ids.length <= 30 ? 1.4 : 1.1}rem">${ids.map(pid => `<div class="carril" data-pid="${esc(pid)}"><span>${jugN(pid)}</span><div class="pista"><b style="--p:0">${esc(b.emoji || '🍺')}</b></div></div>`).join('')}</div>
        <div class="semaforo" id="sem"></div>`;
    },
    ruleta(p) {
      const b = p.b, n = candidatosRuleta().length, g = (S.res[p.key] || {}).gan;
      if (S.f === 0 || !g) return `<div class="gi-emo">${esc(b.emoji || '🎰')}</div><h1 class="titular">${esc(b.titulo)}</h1><p class="regla">La suerte elige entre ${n} personas. Que nadie se esconda.</p>${progresoHtml(b)}`;
      return `<span class="etq">${esc(b.titulo)}</span><div class="bombo ${girando ? '' : 'ya'}" id="bombo"><div class="bombo-av" id="bomboav">${g.pid ? av(g.pid) : ''}</div><h1 class="titular" id="bombon">${esc(g.nombre)}</h1></div>`;
    },
    numeros() {
      const N = numeros();
      return `<h1 class="titular">La gala en números</h1><div class="nums" style="--c:${N.length > 4 ? 3 : 2}">${N.map(([n, t], i) => `<div class="num entra" style="--d:${.3 + i * .45}s"><b>${n}</b><span>${t}</span></div>`).join('') || '<p class="q-preg">Todavía no hay datos.</p>'}</div>`;
    },
    medallero() {
      const ms = medallas(), cuenta = {};
      ms.forEach(m => m.gs.forEach(g => g.per.forEach(id => cuenta[id] = (cuenta[id] || 0) + 1)));
      const rk = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 7);
      return `<h1 class="titular">Medallero ${esc(G.titulo.match(/\d{4}/)?.[0] || '')}</h1><div class="med-cuerpo">
        <div class="med-lista ${ms.length > 12 ? 'muchos' : ''}" style="--c:${ms.length > 12 ? 4 : ms.length > 8 ? 3 : 2}">${ms.map((m, i) => `<div class="med" style="--d:${i * .12}s"><span class="emo">${esc(m.b.emoji || '🏅')}</span><div style="min-width:0"><small>${esc(m.b.titulo)}</small><b>${esc(m.gs.map(g => g.label).join(' / ') || '—')}</b></div></div>`).join('')}</div>
        ${rk.length ? `<div class="med-rank"><h2>Quién se lleva más</h2><ol>${rk.map(([id, n]) => { const ft = fotoDe(id); return `<li><span>${ft ? `<img class="av" src="${ft}" alt=""> ` : ''}${esc(Gala.nombres(G, [id]))}</span><span>${'🥇'.repeat(Math.min(n, 5))}</span></li>`; }).join('')}</ol></div>` : ''}</div>`;
    },
    fin() {
      return `${focosHtml(16)}<div class="sello-gr">${emblema(G)}</div><h1 class="titular rotulo">${esc(G.despedida)}</h1><p class="feliz">${esc(G.felicitacion)}</p>`;
    },
  };

  function render() {
    limp.forEach(f => f()); limp = [];
    const p = pasos[S.i];
    const html = V[p.k](p);
    marco.innerHTML = `<div class="paso p-${p.k} f${S.f} ${p.k === 'nom' && !p.b.nominados[p.ni].media ? 'sin' : ''}">${html}</div>`;
    if (p.k === 'nom') {         // las fotos y vídeos apaisados piden más ancho
      const m = $('.nom-media img.media, .nom-media iframe.media'), mira = () => { const w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight; if (w && h && m.isConnected) m.closest('.paso').classList.toggle('apais', w / h > 1.15); };
      if (m && m.tagName !== 'IFRAME') { m.addEventListener('load', mira); m.addEventListener('loadedmetadata', mira); mira(); }
      if (m && m.tagName === 'IFRAME') m.closest('.paso').classList.add('apais');
    }
    if (p.k === 'medallero') {   // con muchos premios o nombres largos, la lista se encoge hasta caber entera
      const l = $('.med-lista'), c = $('.med-cuerpo');
      for (let k = 1; l && k > .45 && l.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1; k -= .05) l.style.zoom = k;
    }
    if (p.k === 'video') {       // el vídeo arranca solo y, al acabar, la gala sigue
      const v = $('#vidintro'), f = $('.vid-fondo'), pista = $('#vidpista');
      if (v) {
        v.addEventListener('play', () => { if (f) { f.currentTime = v.currentTime; f.play().catch(() => { }); } });
        v.addEventListener('pause', () => f && f.pause());
        v.addEventListener('ended', () => { if (pasos[S.i].k === 'video') sig(); });
        v.addEventListener('click', () => { v.muted = false; pista.hidden = true; v.paused ? v.play() : v.pause(); });
        v.play().catch(() => { v.muted = true; pista.hidden = false; v.play().catch(() => { }); });
      }
    }
    if (VER && p.k === 'nom') { const v = $('.nom-media video.media'); if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => { }); }); }   // si el móvil no deja arrancar con sonido, arranca en silencio y se activa tocando
    $('#sello').hidden = VER || p.k === 'lobby' || p.k === 'video';
    $('#donde').textContent = `${S.i + 1}/${pasos.length} · ${etiqueta(p)}`;
    vivo(); reloj();
  }

  /* Lo que cambia en directo sin volver a pintar el paso */
  function vivo() {
    const p = pasos[S.i], ids = Object.keys(S.jug), n = ids.length;
    $('#sello').innerHTML = `Entra con el código <b>${codigo()}</b>, ${n} conectado${n === 1 ? '' : 's'}`;
    $('#sinred').hidden = !red || red.conectado;
    const fl = $('#faltan');
    if (fl) { const dentro = new Set(Object.values(S.jug).map(j => j.per)), f = G.personas.filter(x => !dentro.has(x.id)).map(x => x.nombre); fl.textContent = !n || !G.personas.length ? '' : f.length ? 'Faltan por entrar: ' + f.join(', ') : 'Ya estáis todos. Cuando quieras, empezamos.'; }
    const cj = $('#jug');
    if (cj) {
      const vot = p.key ? (S.votos[p.key] || {}) : {}, muro = p.k === 'lobby';
      if (muro) cj.style.setProperty('--b', (n <= 12 ? 6.4 : n <= 24 ? 4.6 : n <= 40 ? 3.6 : 2.9) + 'rem');
      for (const pid of ids) {
        let el = cj.querySelector(`[data-pid="${CSS.escape(pid)}"]`);
        if (!el) { el = document.createElement(muro ? 'div' : 'span'); el.className = muro ? 'burbuja nueva' : 'ficha nueva'; el.dataset.pid = pid; if (muro) el.style.setProperty('--r', (Math.random() * 4).toFixed(1) + 's'); cj.append(el); }
        const h = S.jug[pid].e + S.jug[pid].n + cara(pid).length;
        if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = muro ? `${av(pid)}<span>${esc(S.jug[pid].n)}</span>` : jugN(pid); }
        el.classList.toggle('si', !muro && pid in vot);
      }
      $$('[data-pid]', cj).forEach(el => { if (!S.jug[el.dataset.pid]) el.remove(); });
    }
    const cu = $('#cuenta');
    if (cu) {
      if (p.k === 'voto' || p.k === 'poll') { const v = Object.keys(S.votos[p.key] || {}).length; cu.innerHTML = `<b>${v}</b> de ${n} votos`; }
      if (p.k === 'quiz') { const v = Object.keys(S.resp[p.key] || {}).length; cu.textContent = `${v} de ${n} han respondido`; }
      if (p.k === 'nube') { const v = (S.pal[p.key] || []).length; cu.textContent = `${v} palabra${v === 1 ? '' : 's'}`; }
    }
    if (p.k === 'voto') { const c = S.cerr[p.key], pill = $('#pill'); pill.textContent = c ? 'Votación cerrada' : 'Vota en tu móvil'; pill.classList.toggle('cerr', !!c); }
    if (p.k === 'nube') {
      const cn = $('#nube'), c = {};
      (S.pal[p.key] || []).forEach(w => { const k = w.t.toLowerCase(); c[k] = c[k] || { t: w.t, n: 0 }; c[k].n++; });
      for (const k in c) {
        let el = cn.querySelector(`[data-w="${CSS.escape(k)}"]`);
        if (!el) { el = document.createElement('span'); el.dataset.w = k; el.textContent = c[k].t; cn.append(el); }
        el.style.setProperty('--n', Math.min(c[k].n - 1, 4));
      }
      $$('span', cn).forEach(el => { if (!c[el.dataset.w]) el.remove(); });
    }
    if (p.k === 'carrera' && S.f < 2) {
      const t = S.taps[p.key] || {}, meta = metaCarrera(p);
      $$('.carril').forEach(el => $('b', el).style.setProperty('--p', Math.min(100, (t[el.dataset.pid] || 0) / meta * 100)));
    }
  }

  /* Relojes y cuentas atrás */
  let ultSeg = null;
  function reloj() {
    const p = pasos[S.i], now = Date.now();
    if (p.k === 'voto' && segVoto(p)) {
      const r = $('#reloj'); if (!r) return;
      const q = S.cerr[p.key] ? 0 : Math.max(0, Math.ceil((S.t0[p.key] + segVoto(p) * 1000 - now) / 1000));
      r.textContent = q; r.classList.toggle('poco', q <= 5);
      if (q !== ultSeg && q > 0 && q <= 5) Son.tic();
      ultSeg = q;
    }
    if (p.k === 'quiz') {
      const t = $('#tira'), pre = S.f === 0 && now < S.t0[p.key], pill = $('#qpill');
      if (t) t.style.transform = `scaleX(${S.f ? 0 : pre ? 1 : Math.max(0, 1 - (now - S.t0[p.key]) / (segQuiz(p) * 1000))})`;
      $('#qops').classList.toggle('espera', pre);
      if (pill) { const txt = pre ? 'Lee la pregunta…' : 'Responde en tu móvil'; if (pill.textContent !== txt) { pill.textContent = txt; pill.classList.toggle('cerr', pre); if (!pre) Son.pito(true); } }
    }
    if (p.k === 'carrera' && S.f === 1) {
      const sem = $('#sem'), d = S.t0[p.key] - now;
      const txt = d > 3000 ? '' : d > 2000 ? '3' : d > 1000 ? '2' : d > 0 ? '1' : d > -900 ? '¡YA!' : '';
      if (sem && sem.textContent !== txt) { sem.textContent = txt; if (txt) Son.pito(txt === '¡YA!'); }
    }
    if (p.k === 'ganador') {
      energia *= .84; const a = $('#apl');
      if (a) { a.style.width = Math.min(100, energia / (Math.max(3, Object.keys(S.jug).length) * 4) * 100) + '%'; $('#apln').textContent = S.claps[p.key] || 0; }
    }
  }

  /* ---------- Música y efectos del paso ---------- */
  function musica() {
    const mu = G.ajustes.musica || {}, p = pasos[S.i];
    if (!S.sonido) return Musica.para();
    if (p.k === 'lobby') Musica.pon(mu.lobby);
    else if (p.k === 'voto' || p.k === 'nube' || ((p.k === 'poll' || p.k === 'quiz') && S.f === 0)) Musica.pon(mu.votacion);
    else if (p.k === 'ganador' && mu.ganador) { /* la sintonía la lanza ir() cuando se abre el sobre */ }
    else Musica.para();
  }
  function cortina() { const c = $('#cortina'); c.classList.remove('va'); void c.offsetWidth; c.classList.add('va'); }
  let tGan = [];
  function girar(p) {          // la ruleta frena poco a poco hasta el elegido
    const cs = candidatosRuleta(), g = S.res[p.key].gan; let t = 0, paso = 70;
    girando = true; render();
    const tick = () => {
      const bn = $('#bombon'); if (!bn || pasos[S.i] !== p) { girando = false; return; }
      if (paso > 520) { girando = false; S.res[p.key].listo = true; render(); Son.platillo(); Son.fanfarria(); Confeti.lanzar(200); pub(); guardarS(); return; }
      const c = azar(cs); bn.textContent = c.nombre; $('#bomboav').innerHTML = c.pid ? av(c.pid) : ''; Son.tic();
      t += paso; paso *= t > 1600 ? 1.22 : 1.02; setTimeout(tick, paso);
    };
    tick();
  }

  /* ---------- Moverse por la gala ---------- */
  function ir(i, f = 0) {
    Son.parar(); tGan.forEach(clearTimeout); tGan = []; girando = false;
    S.i = Math.max(0, Math.min(pasos.length - 1, i)); S.f = f; fotoPend = 2;
    const p = pasos[S.i], now = Date.now();
    if (p.k === 'lobby') S.ini = 0; else if (!S.ini) S.ini = now;          // el cronómetro de la gala empieza al salir de la sala de espera
    if (p.k === 'voto') { S.t0[p.key] = now; S.cerr[p.key] = false; }
    if (p.k === 'suspense') { S.cerr[p.key] = true; if (!VER) S.res[p.key] = contar(p); Son.redoble(); }
    if (p.k === 'ganador') {
      if (p.b.modo !== 'directo' && !S.res[p.key]) S.res[p.key] = contar(p);
      energia = 0;
      if ((ganadores(p.b) || []).length) {
        const mg = S.sonido && (G.ajustes.musica || {}).ganador;
        Son.redoble();
        tGan = [setTimeout(() => { Son.parar(); Son.platillo(); }, 650), setTimeout(() => { if (mg) Musica.pon(mg, false); else Son.fanfarria(); Confeti.lanzar(240); }, 1750)];
      }
    }
    /* Al entrar en un juego siempre se puede jugar. Solo se enseña directamente el resultado si de verdad se jugó
       (hay respuestas o podio); así, haber pasado antes por el paso sin que nadie participara no lo deja «gastado». */
    if (p.k === 'quiz') {
      if (S.ptsK[p.key] && Object.keys(S.resp[p.key] || {}).length) S.f = 1;
      else { delete S.ptsK[p.key]; delete S.rachas[p.key]; S.resp[p.key] = {}; S.t0[p.key] = now + PRE_QUIZ; }
    }
    if (p.k === 'poll') delete S.res[p.key];          // la votación se abre siempre; los votos ya emitidos se conservan
    if (p.k === 'carrera') {
      if (S.ptsK[p.key] && ((S.res[p.key] || {}).podio || []).length) S.f = 2;
      else { delete S.ptsK[p.key]; delete S.res[p.key]; }
    }
    if (p.k === 'ruleta') { if (S.res[p.key] && S.res[p.key].listo) S.f = 1; else delete S.res[p.key]; }
    if (p.k === 'intro' || p.k === 'gintro') Son.fanfarria();
    if (p.k === 'cat' || p.k === 'gintro') { cortina(); Son.pop(); }
    if (p.k === 'numeros') Son.pop();
    if (p.k === 'mvp' && clasif().length) { Son.fanfarria(); setTimeout(() => Confeti.lanzar(200), 400); }
    if (p.k === 'fin') { Son.fanfarria(); Confeti.lanzar(220); Confeti.serpentinas(22); const id = setInterval(() => { if (pasos[S.i].k !== 'fin') return clearInterval(id); Confeti.serpentinas(10); Confeti.lanzar(70); }, 2400); setTimeout(() => clearInterval(id), 60000); }
    render(); musica(); pub(); guardarS();
  }
  function fase(f) {
    const p = pasos[S.i], now = Date.now(); S.f = f;
    if (p.k === 'quiz' && f === 1) {
      const q = p.b.preguntas[p.qi], ms = segQuiz(p) * 1000, r = S.resp[p.key] || {}, pts = {}, rac = {};
      for (const pid in r) if (r[pid].o === Number(q.correcta)) {
        let racha = 1; for (let k = p.qi - 1; k >= 0 && (S.ptsK[p.b.id + '.' + k] || {})[pid]; k--) racha++;
        rac[pid] = racha; pts[pid] = 500 + Math.round(500 * Math.max(0, 1 - r[pid].ms / ms)) + Math.min(racha - 1, 3) * 100;
      }
      S.ptsK[p.key] = pts; S.rachas[p.key] = rac; Son.acierto();
    }
    if (p.k === 'poll' && f === 1) { S.res[p.key] = contar(p); Son.platillo(); }
    if (p.k === 'carrera' && f === 1) { S.taps[p.key] = {}; S.lleg[p.key] = {}; S.t0[p.key] = now + 4000; }
    if (p.k === 'carrera' && f === 2) {
      const t = S.taps[p.key] || {}, l = S.lleg[p.key] || {};
      const orden = Object.keys(t).filter(pid => t[pid] > 0 && S.jug[pid]).sort((a, b) => (l[a] || Infinity) - (l[b] || Infinity) || t[b] - t[a]);
      S.res[p.key] = { podio: orden.slice(0, 3) }; S.ptsK[p.key] = {};
      orden.slice(0, 3).forEach((pid, i) => S.ptsK[p.key][pid] = PTS_CARRERA[i]);
      if (orden.length) { Son.fanfarria(); setTimeout(() => Confeti.lanzar(200), 1700); }
    }
    if (p.k === 'ruleta' && f === 1) {
      const cs = candidatosRuleta(); if (!cs.length) { S.f = 0; return; }
      S.res[p.key] = { gan: azar(cs), listo: false }; musica(); pub(); guardarS(); return girar(p);
    }
    render(); musica(); pub(); guardarS();
  }
  function sig() {
    const p = pasos[S.i];
    if (girando) return;
    if (S.f < (NFASES[p.k] || 1) - 1) fase(S.f + 1); else if (S.i < pasos.length - 1) ir(S.i + 1);
  }
  function repetir() {
    const p = pasos[S.i], k = p.key;
    if (!k || p.k === 'suspense' || p.k === 'ganador') return;
    if (p.k === 'voto') { S.votos[k] = {}; delete S.des[k]; delete S.res[k]; }
    if (p.k === 'quiz') { S.resp[k] = {}; delete S.ptsK[k]; delete S.rachas[k]; }
    if (p.k === 'poll') { S.votos[k] = {}; delete S.res[k]; }
    if (p.k === 'nube') S.pal[k] = [];
    if (p.k === 'carrera') { S.taps[k] = {}; S.lleg[k] = {}; delete S.ptsK[k]; delete S.res[k]; }
    if (p.k === 'ruleta') delete S.res[k];
    ir(S.i);
  }
  const hayEmpate = () => { const p = pasos[S.i]; return p.k === 'ganador' && p.b.modo !== 'directo' && S.res[p.key] && S.res[p.key].gan.length > 1; };
  function desempate() {
    if (!hayEmpate()) return;
    const p = pasos[S.i];
    S.des[p.key] = S.res[p.key].gan.slice(); S.votos[p.key] = {}; delete S.res[p.key];
    ir(pasos.findIndex(x => x.k === 'voto' && x.key === p.key));
  }
  function comando(c, a) {
    if (c === 'sig') sig();
    else if (c === 'ant') { if (S.i > 0) ir(S.i - 1); }
    else if (c === 'ir') ir(Number(a) || 0);
    else if (c === 'rep') repetir();
    else if (c === 'des') desempate();
    else if (c === 'qr') { const q = $('#qrflot'); q.hidden = !q.hidden; if (!q.hidden) q.innerHTML = `<div class="qr">${qrSvg(urlUnirse())}</div><p>Código ${codigo()}</p>`; }
    else if (c === 'son') { S.sonido = !S.sonido; Son.activar(S.sonido); musica(); guardarS(); pub(); }
    else if (c === 'vid') { const v = $('video.media'), pi = $('#vidpista'); if (v) { if (v.muted && v.id === 'vidintro') { v.muted = false; if (pi) pi.hidden = true; } else v.paused ? v.play() : v.pause(); } }
    else if (c === 'negro') { $('#negro').hidden = !$('#negro').hidden; pub(); }
    else if (c === 'fx') { if (['aplausos', 'bocina', 'badum', 'trombon', 'redoble'].includes(a)) { if (a === 'redoble') { Son.redoble(); setTimeout(() => { Son.parar(); Son.platillo(); }, 2200); } else Son[a](); } }
    else if (c === 'pc') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }
    else if (c === 'panel') abrirPanel();
  }

  /* ---------- Lo que se envía a los móviles ---------- */
  function pasoPublico(p) {
    const b = p.b || {}, o4 = o => ({ id: o.id, l: o.label, s: o.sub, img: Medios.paraMovil(o.img), per: o.per });
    switch (p.k) {
      case 'lobby': return { k: 'lobby' };
      case 'voto': return { k: 'vote', key: p.key, t: b.titulo, q: S.des[p.key] ? 'Desempate: vota entre los empatados' : 'Vota a tu favorito', opts: opciones(p).map(o4), open: !S.cerr[p.key], noSelf: !G.ajustes.autovoto };
      case 'poll':
        if (S.f === 0) return { k: 'vote', key: p.key, t: b.tipo === 'probable' ? b.titulo || '¿Quién es más probable que…?' : 'Encuesta', q: b.tipo === 'probable' ? b.frases[p.fi] : b.pregunta, opts: opciones(p).map(o4), open: true, dos: b.tipo === 'probable' };
        return { k: 'show', t: 'Resultado en pantalla', e: '📊' };
      case 'quiz': {
        const q = b.preguntas[p.qi];
        return { k: 'quiz', key: p.key, q: q.p, opts: q.opciones, open: S.f === 0, t0: S.t0[p.key] || 0, ok: S.f ? Number(q.correcta) : null, gan: S.f ? S.ptsK[p.key] || {} : null, racha: S.f ? S.rachas[p.key] || {} : null };
      }
      case 'nube': return { k: 'cloud', key: p.key, q: b.pregunta || b.titulo };
      case 'carrera': return { k: 'race', key: p.key, f: S.f, t: b.titulo, e: b.emoji || '🍺', meta: metaCarrera(p), t0: S.t0[p.key] || 0, dur: (Number(b.segundos) || 20) * 1000, podio: S.f === 2 ? (S.res[p.key] || {}).podio || [] : null };
      case 'ruleta': { const r = S.res[p.key]; return r && r.listo ? { k: 'pick', t: b.titulo, e: b.emoji || '🎰', nom: r.gan.nombre, pid: r.gan.pid, per: r.gan.per } : { k: 'show', t: b.titulo, s: S.f ? 'Girando…' : 'La suerte decide. Mira la pantalla.', e: b.emoji || '🎰' }; }
      case 'ganador': { const gs = ganadores(b) || []; return { k: 'winner', key: p.key, t: b.titulo, e: b.emoji || '🏅', nom: gs.map(g => g.label).join(' / '), por: gs.map(g => g.sub).filter(Boolean).join(' / '), per: gs.flatMap(g => g.per) }; }
      case 'rank': return { k: 'rank', t: 'Clasificación' };
      case 'mvp': { const c = clasif(); return { k: 'rank', t: 'Jugador de la gala', mvp: c.length ? c[0][0] : null }; }
      case 'fin': return { k: 'end', t: G.despedida, s: G.felicitacion };
      case 'video': return { k: 'show', t: 'Vídeo de presentación', s: 'Mira la pantalla, que empieza la gala.', e: '🎬' };
      case 'suspense': return { k: 'show', t: b.titulo, s: 'Se abre el sobre…', e: '✉️' };
      case 'nom': {
        const n = b.nominados[p.ni], por = limpiaPor(n.por); prepararFotoMovil(n.media);
        const ft = fotoMovil[n.media] || '', manda = ft && fotoPend > 0; if (manda) fotoPend--;
        return { k: 'show', t: Gala.nomNombre(G, n), s: (por ? '“' + por + '”. ' : '') + `${b.titulo}, nominado ${p.ni + 1} de ${b.nominados.length}`, e: b.emoji || '👀', fk: ft ? 'n' + S.i + '.' + ft.length : '', foto: manda ? ft : '', vid: tipoMedia(n.media) === 'video' || tipoMedia(n.media) === 'yt' };
      }
      case 'cat': case 'gintro': return { k: 'show', t: b.titulo, s: b.descripcion || '', e: b.emoji || '👀' };
      case 'numeros': return { k: 'show', t: 'La gala en números', e: '📈' };
      case 'medallero': return { k: 'show', t: 'Medallero', e: '🥇' };
      default: return { k: 'show', t: G.titulo, s: G.subtitulo, e: '🍻' };
    }
  }
  function estado() {
    const p = pasos[S.i], jug = {};
    for (const pid in S.jug) jug[pid] = { n: S.jug[pid].n, e: S.jug[pid].e, per: S.jug[pid].per, f: S.fotos[pid] ? 1 : 0 };
    const nv = p.key ? Object.keys(S.votos[p.key] || S.resp[p.key] || {}).length : 0;
    return {
      v: 1, ts: Date.now(), i: S.i, gala: G.titulo, pres: G.presenta, inv: G.ajustes.invitados !== false, per: G.personas.map(x => ({ id: x.id, n: x.nombre })), jug, pts: totales(), paso: pasoPublico(p),
      m: { t: etiqueta(p), nx: S.f < (NFASES[p.k] || 1) - 1 ? 'Siguiente fase' : etiqueta(pasos[S.i + 1]), lista: pasos.slice(S.i + 2, S.i + 5).map(etiqueta), i: S.i + 1, n: pasos.length, nv, emp: !!hayEmpate(), son: S.sonido, negro: !$('#negro').hidden, ini: S.ini, notas: (p.b && p.b.notas) || '' },
    };
  }
  let pubT = 0;
  function pub() { if (!pubT) pubT = setTimeout(() => { pubT = 0; if (red) red.enviar(estado()); }, 60); }

  /* ---------- Mensajes que llegan de los móviles ---------- */
  const ultReac = {};
  function recibe(m) {
    if (!m || typeof m !== 'object') return;
    const p = pasos[S.i], now = Date.now(), pid = typeof m.pid === 'string' ? m.pid.slice(0, 24) : '';
    const j = S.jug[pid];
    if (m.t === 'hola') { fotoPend = Math.max(fotoPend, 1); return pub(); }
    if (m.t === 'ctl') { if (m.k === S.clave) comando(String(m.c), m.a); return; }
    if (m.t === 'join') {
      if (!pid || (!j && Object.keys(S.jug).length >= 80)) return;
      const per = G.personas.find(x => x.id === m.per);
      if (!per && G.ajustes.invitados === false && !m.bot) return;
      const n = String(per ? per.nombre : m.n || '').trim().slice(0, 18) || 'Invitado';
      if (per) for (const o in S.jug) if (o !== pid && S.jug[o].per === per.id) { delete S.jug[o]; delete S.fotos[o]; }
      S.jug[pid] = { n, e: FICHAS.includes(m.e) ? m.e : '🙂', per: per ? per.id : null, bot: !!m.bot };
      if (typeof m.f === 'string') { if (m.f.length < 30000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.f)) S.fotos[pid] = m.f; else if (m.f === '') delete S.fotos[pid]; }
      if (!j) { Son.pop(); if (p.k === 'carrera' && S.f < 2) render(); }
    } else if (!j) return;
    else if (m.t === 'vote') {
      if (m.key !== p.key || !((p.k === 'voto' && !S.cerr[p.key]) || (p.k === 'poll' && S.f === 0))) return;
      const o = opciones(p).find(x => x.id === m.o); if (!o) return;
      if (p.k === 'voto' && !G.ajustes.autovoto && j.per && o.per.includes(j.per)) return;
      (S.votos[p.key] ||= {})[pid] = o.id;
    } else if (m.t === 'ans') {
      if (p.k !== 'quiz' || S.f !== 0 || m.key !== p.key || now < S.t0[p.key]) return;
      const r = (S.resp[p.key] ||= {}), o = Number(m.o);
      if (pid in r || !(o >= 0 && o < p.b.preguntas[p.qi].opciones.length)) return;
      r[pid] = { o, ms: now - S.t0[p.key] };
    } else if (m.t === 'tap') {
      if (p.k !== 'carrera' || S.f !== 1 || m.key !== p.key || now < S.t0[p.key] - 300) return;
      const t = (S.taps[p.key] ||= {}), meta = metaCarrera(p);
      const n = Math.min(meta, Math.max(t[pid] || 0, Number(m.n) | 0), Math.ceil((now - S.t0[p.key]) / 1000 * 25) + 12);
      t[pid] = n;
      if (n >= meta && !(S.lleg[p.key] ||= {})[pid]) S.lleg[p.key][pid] = now;
      vivo(); guardarS(); return;
    } else if (m.t === 'word') {
      if (p.k !== 'nube' || m.key !== p.key) return;
      const w = String(m.w || '').replace(/\s+/g, ' ').trim().slice(0, 22), l = (S.pal[p.key] ||= []);
      if (!w || l.filter(x => x.pid === pid).length >= 3) return;
      l.push({ pid, t: w });
    } else if (m.t === 'clap') {
      if (p.k !== 'ganador' || m.key !== p.key) return;
      const n = Math.max(0, Math.min(15, Number(m.n) | 0));
      S.claps[p.key] = (S.claps[p.key] || 0) + n; energia += n; guardarS(); return;
    } else if (m.t === 'react') {
      if (!REACCIONES.includes(m.e) || now - (ultReac[pid] || 0) < 180) return;
      ultReac[pid] = now; S.reac[pid] = (S.reac[pid] || 0) + 1; reaccion(m.e, j.n); guardarS(); return;
    } else return;
    vivo(); pub(); guardarS();
  }
  function reaccion(e, nombre) {
    const c = $('#reacciones'); if (c.childElementCount > 45) return;
    const s = document.createElement('span');
    s.style.left = (4 + Math.random() * 88) + '%'; s.style.setProperty('--r', (Math.random() * 50 - 25) + 'deg');
    s.innerHTML = `${e}<small>${esc(nombre)}</small>`;
    c.append(s); setTimeout(() => s.remove(), 3100);
  }

  /* ---------- Latido: cierres automáticos, relojes y público de prueba ---------- */
  setInterval(() => {
    const p = pasos[S.i], now = Date.now(), n = Object.keys(S.jug).length;
    if (p.k === 'voto' && segVoto(p) && !S.cerr[p.key] && now > S.t0[p.key] + segVoto(p) * 1000) { S.cerr[p.key] = true; vivo(); pub(); guardarS(); }
    if (p.k === 'quiz' && S.f === 0 && (now > S.t0[p.key] + segQuiz(p) * 1000 || (n > 0 && Object.keys(S.resp[p.key] || {}).length >= n))) fase(1);
    if (p.k === 'carrera' && S.f === 1) {
      const l = Object.values(S.lleg[p.key] || {}).sort((a, b) => a - b);
      if (now > S.t0[p.key] + (Number(p.b.segundos) || 20) * 1000 || (n > 0 && l.length >= n) || (l.length >= 3 && now > l[2] + 2500)) fase(2);
    }
    reloj();
  }, 200);
  setInterval(pub, 4000);
  setInterval(() => {            // bots: público falso para ensayar
    const p = pasos[S.i], bots = Object.keys(S.jug).filter(pid => S.jug[pid].bot);
    for (const pid of bots) {
      const r = Math.random();
      if ((p.k === 'voto' && !S.cerr[p.key]) || (p.k === 'poll' && S.f === 0)) { if (!(S.votos[p.key] || {})[pid] && r < .2) recibe({ t: 'vote', pid, key: p.key, o: azar(opciones(p)).id }); }
      else if (p.k === 'quiz' && S.f === 0) { if (!(S.resp[p.key] || {})[pid] && r < .15) recibe({ t: 'ans', pid, key: p.key, o: r < .09 ? Number(p.b.preguntas[p.qi].correcta) : Math.floor(Math.random() * 4) }); }
      else if (p.k === 'carrera' && S.f === 1) { if (Date.now() > S.t0[p.key]) recibe({ t: 'tap', pid, key: p.key, n: ((S.taps[p.key] || {})[pid] || 0) + 1 + Math.floor(Math.random() * 4) }); }
      else if (p.k === 'nube') { if (r < .06) recibe({ t: 'word', pid, key: p.key, w: azar(['locura', 'cañas', 'épico', 'resaca', 'risas', 'caos', 'familia']) }); }
      else if (p.k === 'ganador') { if (r < .5) recibe({ t: 'clap', pid, key: p.key, n: 1 + Math.floor(Math.random() * 3) }); }
      else if (r < .04) recibe({ t: 'react', pid, e: azar(REACCIONES) });
    }
  }, 500);
  function bots(n) {
    const libres = G.personas.filter(x => !Object.values(S.jug).some(j => j.per === x.id));
    for (let i = 0; i < n; i++) { const per = libres.shift(); recibe({ t: 'join', pid: 'bot' + uid(6), n: 'Bot ' + (i + 1), per: per && per.id, e: azar(FICHAS), bot: true }); }
  }

  /* ---------- Panel del presentador ---------- */
  function abrirPanel() {
    const el = $('#panel');
    el.innerHTML = `<div class="caja"><h2>Panel del presentador</h2>
      <p>Contenido: ${Gala.origen === 'navegador' ? 'la versión editada en este navegador' : 'el archivo js/gala.js del repositorio'}. ${pasos.length} pasos, unos ${Gala.duracion(G)} min.</p>
      <div class="cols"><div><div class="qr">${red && red.indice != null ? qrSvg(urlMando()) : ''}</div></div>
      <div><h3 style="margin-top:0">Mando a distancia</h3><p>Escanea este QR con <b>tu</b> móvil (no lo proyectes): pasas los pasos, ves la escaleta y el tiempo, y tienes la mesa de efectos.</p>
      <h3>Teclas</h3><p><kbd>→</kbd> <kbd>Espacio</kbd> siguiente, <kbd>←</kbd> atrás, <kbd>F</kbd> pantalla completa, <kbd>Q</kbd> QR, <kbd>R</kbd> repetir paso, <kbd>D</kbd> desempate, <kbd>B</kbd> pantalla en negro, <kbd>S</kbd> sonido, <kbd>P</kbd> vídeo, <kbd>M</kbd> este panel. Efectos: <kbd>1</kbd> aplausos, <kbd>2</kbd> redoble, <kbd>3</kbd> ba dum tss, <kbd>4</kbd> bocina, <kbd>5</kbd> trombón triste.</p>
      <h3>Ensayo</h3><div class="bts"><button class="bt" data-p="bots">Añadir 6 personas de prueba</button><button class="bt" data-p="quitabots">Quitar las de prueba</button><button class="bt" data-p="son">Sonido: ${S.sonido ? 'sí' : 'no'}</button></div></div></div>
      <h3>Ir a un paso</h3><div class="indice">${pasos.map((p, i) => `<button data-ir="${i}" class="${i === S.i ? 'aqui' : ''}">${i + 1}. ${esc(etiqueta(p))}</button>`).join('')}</div>
      <h3>Gala</h3><div class="bts"><button class="bt pr" data-p="cerrar">Volver a la gala</button><a class="bt" href="?editor">Editar premios</a><button class="bt" data-p="dip">Descargar diplomas</button><button class="bt" data-p="res">Descargar resultados</button><button class="bt pe" data-p="limpiar">Borrar votos y puntos (sin echar a nadie)</button><button class="bt pe" data-p="reset">Empezar la gala de cero</button></div></div>`;
    el.hidden = false;
  }
  const bajar = (blob, nombre) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $('#panel').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ir) { ir(Number(b.dataset.ir)); $('#panel').hidden = true; return; }
    const a = b.dataset.p;
    if (a === 'cerrar') $('#panel').hidden = true;
    if (a === 'bots') { bots(6); abrirPanel(); }
    if (a === 'quitabots') { for (const pid in S.jug) if (S.jug[pid].bot) delete S.jug[pid]; vivo(); pub(); guardarS(); }
    if (a === 'son') { comando('son'); abrirPanel(); }
    if (a === 'limpiar' && confirm('¿Borrar todos los votos, respuestas y puntos, y volver a la sala de espera? Los que ya han entrado siguen dentro.')) {
      for (const k of ['votos', 'resp', 'taps', 'lleg', 'pal', 't0', 'cerr', 'res', 'ptsK', 'rachas', 'des', 'claps', 'reac']) S[k] = {};
      S.ini = 0; $('#panel').hidden = true; ir(0);
    }
    if (a === 'reset' && confirm('¿Borrar votos, puntos y conectados y empezar de cero?')) { localStorage.removeItem(KS); clearTimeout(gT); location.reload(); }
    if (a === 'dip') {
      const ms = medallas().filter(m => m.gs.length); if (!ms.length) return alert('Todavía no hay ganadores.');
      for (const m of ms) for (const g of m.gs) {
        bajar(await diploma({ gala: G.titulo, presenta: G.presenta, premio: m.b.titulo, emoji: m.b.emoji, nombre: g.label, por: g.sub, foto: g.per.length === 1 ? fotoDe(g.per[0]) : '' }), `diploma-${m.b.id}-${g.label.replace(/[^\p{L}\d]+/gu, '-')}.jpg`);
        await new Promise(r => setTimeout(r, 350));
      }
    }
    if (a === 'res') {
      let t = G.titulo + '\n\n';
      for (const m of medallas()) {
        t += `${m.b.titulo}: ${m.gs.map(g => g.label).join(' / ') || '—'}\n`;
        const r = S.res[m.b.id], os = opcionesBase({ b: m.b });
        if (r && r.orden) r.orden.forEach(x => t += `    ${(os.find(o => o.id === x.id) || {}).label}: ${x.n}\n`);
      }
      t += '\nPuntos de los juegos\n' + clasif().map(([pid, n]) => `    ${S.jug[pid].n}: ${n}`).join('\n') + '\n';
      bajar(new Blob([t], { type: 'text/plain' }), 'resultados-gala.txt');
    }
  });

  /* ---------- Controles ---------- */
  $('#barra').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { comando(b.dataset.c); b.blur(); } });
  let bT = 0;
  if (VER) { $('#barra').classList.remove('oculta'); $$('#barra [data-c="qr"], #barra [data-c="panel"]').forEach(b => b.remove()); }
  else addEventListener('mousemove', () => { $('#barra').classList.remove('oculta'); clearTimeout(bT); bT = setTimeout(() => $('#barra').classList.add('oculta'), 2500); });
  addEventListener('keydown', e => {
    if (!$('#inicio').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (VER && !['arrowright', ' ', 'enter', 'pagedown', 'arrowleft', 'pageup', 'f', 'p', 's'].includes(e.key.toLowerCase())) return;
    if (!$('#panel').hidden) { if (e.key === 'Escape' || e.key.toLowerCase() === 'm') $('#panel').hidden = true; return; }
    const k = e.key.toLowerCase();
    const fx = { 1: 'aplausos', 2: 'redoble', 3: 'badum', 4: 'bocina', 5: 'trombon' }[k];
    if (fx) { e.preventDefault(); return comando('fx', fx); }
    const c = { arrowright: 'sig', ' ': 'sig', enter: 'sig', pagedown: 'sig', arrowleft: 'ant', pageup: 'ant', f: 'pc', q: 'qr', r: 'rep', d: 'des', s: 'son', m: 'panel', p: 'vid', b: 'negro' }[k];
    if (c) { e.preventDefault(); comando(c); }
  });

  /* ---------- Arranque ---------- */
  function arrancar() {
    Son.activar(S.sonido);
    if (VER) { ir(0); return; }
    render(); musica();
    red = Red.conectar({
      sala: S.sala, anfitrion: true, indice: esLocal ? 'L' : brokerPropio ? 'X' : (typeof S.indice === 'number' ? S.indice : null),
      alMensaje: recibe,
      alCambio(ok) { if (ok && typeof red.indice === 'number' && S.indice !== red.indice) { S.indice = red.indice; guardarS(); } if (pasos[S.i].k === 'lobby' && (ok || red.indice == null)) render(); vivo(); if (ok) pub(); },
    });
    if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => { });
    (async () => {             // se miden por adelantado las bandas negras de todos los vídeos de la gala
      const vs = new Set();
      for (const b of Gala.activos(G)) if (b.tipo === 'premio') for (const n of [...(b.nominados || []), b.ganador || {}]) if (tipoMedia(n.media) === 'video') vs.add(Medios.url(n.media));
      for (const u of vs) await escanearVideo(u);
      for (const b of Gala.activos(G)) if (b.tipo === 'premio') for (const n of b.nominados || []) await prepararFotoMovil(n.media);
    })();
    addEventListener('pointerdown', musica, { once: true }); addEventListener('keydown', () => setTimeout(musica, 50), { once: true });
  }
  if (VER) {                    // el toque en «Empezar» es lo que deja al navegador poner sonido
    const el = $('#inicio'), hay = pasos.some(p => p.k === 'cat');
    el.innerHTML = `<div class="caja ver-caja"><div class="sello-gr">${emblema(G)}</div><p>${esc(G.presenta)}</p><h2 class="titular rotulo">${esc(G.titulo)}</h2>
      ${hay ? `<p>Repaso de la gala: los nominados, sus vídeos y quién se llevó cada medalla. Avanza con «Siguiente» o con las flechas del teclado.</p><p class="gira">En el móvil, gíralo en horizontal para verlo grande.</p>
      <div class="bts"><button class="bt pr" id="seguir">Empezar</button></div>` : '<p>Esta gala todavía no está publicada para verla desde aquí.</p>'}</div>`;
    el.hidden = false;
    if (hay) $('#seguir').onclick = () => { el.hidden = true; arrancar(); };
  } else if (previa) {
    const el = $('#inicio');
    el.innerHTML = `<div class="caja" style="width:min(520px,100%)"><h2>Hay una gala a medias</h2><p>Paso ${S.i + 1} de ${pasos.length} (${esc(etiqueta(pasos[S.i]))}), con ${Object.keys(S.jug).length} personas conectadas.</p>
      <div class="bts"><button class="bt pr" id="seguir">Continuar donde estaba (conserva votos y puntos)</button><button class="bt pe" id="cero">Empezar de cero (borra todo)</button></div></div>`;
    el.hidden = false;
    $('#seguir').onclick = () => { el.hidden = true; arrancar(); };
    $('#cero').onclick = () => { S = nueva(); guardar(KS, S); el.hidden = true; arrancar(); };
  } else arrancar();

  window.__gala = { S: () => S, pasos, comando, bots, numeros };   // para pruebas desde la consola
}
