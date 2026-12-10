// ══════════════ v14 · PANTALLA DE INICIO con el emblema del Club ══════════════
// Se ve al menos 2,6 s desde que se abre la app; al terminar, el emblema brilla, crece y se desvanece.
function splash14(ld, sigue) {
  const falta = Math.max(0, 2600 - performance.now());
  setTimeout(() => {
    if (ld) { ld.classList.add('fin'); setTimeout(() => { ld.classList.add('hide'); setTimeout(() => ld.remove(), 700); }, 600); }
    setTimeout(sigue, 720);
  }, falta);
}
window.splash14 = splash14;
