// ══════════════ v6 · VENTANAS DE JUEGO (elegir, retos, tiradas) ══════════════
// Todas devuelven una promesa: las habilidades y cartas se escriben como pasos encadenados (await).
// Solo hay una ventana a la vez; mientras hay una abierta no se guarda la partida (canSaveNow ve el cartel).
let _uiResolve = null;
function _uiOpen(html, resolve) { _uiResolve = resolve; openPoster(html); }
function _uiPick(v) { const r = _uiResolve; _uiResolve = null; closePoster(); if (r) r(v); }
window._uiPick = _uiPick;
const _uiVals = [];                      // valores de los botones (evita meter objetos en el HTML)
function _uiBtn(label, v, cls = '', extra = '') { _uiVals.push(v); return `<button class="btn ${cls}" ${extra} onclick="_uiPick(_uiVals[${_uiVals.length - 1}])">${label}</button>`; }
function _uiHead(kick, title, emoji) { _uiVals.length = 0; return `${kick ? `<div class="pk">${esc(kick)}</div>` : ''}${emoji ? `<div class="ui-emoji">${emoji}</div>` : ''}<h2>${esc(title)}</h2>`; }
const _who = pid => `<span class="ui-who" style="--pc:${PC[pid % 8]}">${esc(shortName(pid))}</span>`;

const ui = {
  // Aviso con un solo botón
  aviso({ kick = '', titulo, emoji = '', texto = '', boton = 'Seguir' }) {
    return new Promise(res => _uiOpen(_uiHead(kick, titulo, emoji) + `<p class="ui-txt">${texto}</p>` + _uiBtn(boton, true, 'primary'), res));
  },
  // Elegir jugador entre una lista
  jugador({ kick = '', titulo, emoji = '', texto = '', opciones, cancelar = false }) {
    if (!opciones || !opciones.length) return Promise.resolve(null);
    return new Promise(res => {
      let h = _uiHead(kick, titulo, emoji) + (texto ? `<p class="ui-txt">${texto}</p>` : '') + '<div class="ui-grid">';
      opciones.forEach(pid => { const per = G.personajesAsign[pid]; h += _uiBtn(`${per ? per.emoji + ' ' : ''}${esc(shortName(pid))}<small>${per ? esc(per.name) : ''}</small>`, pid, 'ui-pl', `style="--pc:${PC[pid % 8]}"`); });
      h += '</div>' + (cancelar ? _uiBtn('Cancelar', null) : '');
      _uiOpen(h, res);
    });
  },
  // Elegir entre opciones de texto
  opcion({ kick = '', titulo, emoji = '', texto = '', opciones, cancelar = false, cols = false }) {
    return new Promise(res => {
      let h = _uiHead(kick, titulo, emoji) + (texto ? `<p class="ui-txt">${texto}</p>` : '') + `<div class="ui-grid${cols ? ' cols' : ''}">`;
      opciones.forEach(o => h += _uiBtn(o.label, o.value, o.cls || 'primary'));
      h += '</div>' + (cancelar ? _uiBtn('Cancelar', null) : '');
      _uiOpen(h, res);
    });
  },
  // Elegir n cartas de una lista (con su cara)
  cartas({ kick = '', titulo, emoji = '', texto = '', cartas, n = 1, cancelar = false, oculto = false }) {
    if (!cartas || !cartas.length) return Promise.resolve([]);
    n = Math.min(n, cartas.length);
    return new Promise(res => {
      const elegidas = [];
      const pinta = () => {
        let h = _uiHead(kick, titulo, emoji) + (texto ? `<p class="ui-txt">${texto}</p>` : '') + (n > 1 ? `<p class="ui-sub">Elegidas: ${elegidas.length} de ${n}</p>` : '') + '<div class="ui-cards">';
        cartas.forEach((c, i) => {
          if (elegidas.includes(c.uid)) return;
          _uiVals.push({ __carta: c.uid });
          h += `<button class="ui-card pick" data-i="${i}" onclick="_uiPick(_uiVals[${_uiVals.length - 1}])" title="${esc(c.name)}">${oculto ? '<span class="ui-back"></span>' : `<span class="ui-face" data-uid="${c.uid}"></span>`}<small>${oculto ? 'Carta ' + (i + 1) : esc(c.name)}</small></button>`;
        });
        h += '</div>' + (cancelar ? _uiBtn('Cancelar', null) : '');
        _uiOpen(h, v => {
          if (v === null) return res(null);
          elegidas.push(v.__carta);
          if (elegidas.length >= n) return res(elegidas);
          pinta();
        });
        if (!oculto) document.querySelectorAll('#modal .ui-face').forEach(el => { const c = cartas.find(x => x.uid === el.dataset.uid), cv = c && faceCanvas(c); if (cv) el.appendChild(cv); });
      };
      pinta();
    });
  },
  // Número entre min y max
  numero({ kick = '', titulo, emoji = '', texto = '', min = 0, max = 10 }) {
    const ops = []; for (let i = min; i <= max; i++) ops.push({ label: String(i), value: i, cls: 'ui-num' });
    return ui.opcion({ kick, titulo, emoji, texto, opciones: ops, cols: true });
  },
  // Reto social: se cumple en la mesa y el juego pregunta el resultado. segundos: cuenta atrás opcional.
  reto({ titulo, emoji = '🎲', texto, opciones, segundos = 0 }) {
    return new Promise(res => {
      let h = _uiHead('Reto en la mesa', titulo, emoji) + `<p class="ui-txt">${texto}</p>`;
      if (segundos > 0) h += `<div class="ui-timer" style="--s:${Math.max(1, segundos / Math.max(1, TWEEN_SPEED))}s"><span>${segundos}</span></div>`;
      h += '<div class="ui-grid">' + opciones.map(o => _uiBtn(o.label, o.value, o.cls || 'primary')).join('') + '</div>';
      _uiOpen(h, res);
      if (segundos > 0) { const sp = document.querySelector('#modal .ui-timer span'); let k = segundos; const iv = setInterval(() => { k--; if (!sp || !sp.isConnected || k < 0) return clearInterval(iv); sp.textContent = k; }, 1000 / Math.max(1, TWEEN_SPEED)); }
    });
  },
  // Pregunta de sí o no
  siNo({ kick = '', titulo, emoji = '❓', texto = '', si = 'Sí', no = 'No' }) {
    return ui.opcion({ kick, titulo, emoji, texto, opciones: [{ label: si, value: true }, { label: no, value: false, cls: '' }] });
  },
  // Tirada animada. Los resultados ya vienen calculados con gRnd (partida repetible); esto solo los enseña.
  tirada({ titulo, emoji = '', texto = '', tipo = 'moneda', resultados, nota = '' }) {
    return new Promise(res => {
      const pieza = (r, i) => tipo === 'moneda'
        ? `<div class="tir-coin" style="--d:${i * 0.18}s"><div class="tc-in ${r ? 'cara' : 'cruz'}"><b class="f">CARA</b><b class="b">CRUZ</b></div></div>`
        : tipo === 'especial'
          ? `<div class="tir-die esp" style="--d:${i * 0.18}s"><span>${r ? '+' : '−'}</span></div>`
          : `<div class="tir-die" style="--d:${i * 0.18}s"><span>${DADO[r - 1]}</span><em>${r}</em></div>`;
      let h = _uiHead('Tirada', titulo, emoji) + (texto ? `<p class="ui-txt">${texto}</p>` : '') +
        `<div class="tir-row">${resultados.map(pieza).join('')}</div>` + (nota ? `<p class="tir-nota">${nota}</p>` : '<p class="tir-nota"></p>') + _uiBtn('Seguir', true, 'primary tir-ok');
      _uiOpen(h, res);
      sfx.whoosh();
      const T = Math.max(250, 1500 / Math.max(1, TWEEN_SPEED));
      setTimeout(() => { if (_uiResolve === res) { tipo === 'moneda' ? sfx.coin() : sfx.land(); } }, T * 0.7);
    });
  },
};
// v25: copia de las ventanas tal cual, antes de que otros módulos decidan quién contesta (el móvil de un invitado las abre con esto)
const UI_BASE = Object.assign({}, ui); window.UI_BASE = UI_BASE;
// tiradas deterministas (gRnd) + animación
async function tirarMonedas(n, titulo, emoji, nota) { const r = []; for (let i = 0; i < n; i++) r.push(gRnd() < 0.5); await ui.tirada({ titulo, emoji, tipo: 'moneda', resultados: r, nota: nota ? nota(r) : '' }); return r; }
async function tirarDados(n, titulo, emoji, nota) { const r = []; for (let i = 0; i < n; i++) r.push(1 + Math.floor(gRnd() * 6)); await ui.tirada({ titulo, emoji, tipo: 'dado', resultados: r, nota: nota ? nota(r) : '' }); return r; }
async function tirarEspecial(titulo, emoji, nota) { const r = gRnd() < 0.5; await ui.tirada({ titulo, emoji, tipo: 'especial', resultados: [r], nota: nota ? nota(r) : '' }); return r; }
