// ══════════════ v15 · EL LOGO FERLANER, MÁS A LA VISTA (es el logo del juego) ══════════════
// FER15 (el logo recortado por su anillo dorado) y EMBLEMA15 (el escudo con el logo dentro) los pone la construcción.
// Sale en: la pantalla de inicio, la cabecera del menú principal, el final de cada partida y el icono de la pestaña.

const _emblemaMenu15 = () => EMBLEMA15.replace(/id="(l[a-z])"/g, 'id="m15$1"').replace(/url\(#(l[a-z])\)/g, 'url(#m15$1)').replace('class="ld-svg"', 'class="m15-svg"');
function _logos15() {
  document.querySelectorAll('.m7-logo:not(.m15)').forEach(el => { el.classList.add('m15'); el.insertAdjacentHTML('afterbegin', `<div class="m15-emblema" aria-hidden="true">${_emblemaMenu15()}</div>`); });
}
{ let pend = false; new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; _logos15(); }); }).observe(document.body, { childList: true, subtree: true }); }
_logos15();

// fin de la partida: la moneda Ferlaner gira encima del cartel
endGame = (o => function () {
  const r = o.apply(this, arguments);
  try {
    const pk = [...document.querySelectorAll('#overlay .pk')].find(p => /Se acabó la noche/.test(p.textContent));
    if (pk && !pk.parentNode.querySelector('.m15-sello')) pk.insertAdjacentHTML('beforebegin', `<div class="m15-sello"><img src="${FER15}" alt="Ferlaner München"></div>`);
  } catch (e) { }
  return r;
})(endGame);
window.endGame = endGame;
