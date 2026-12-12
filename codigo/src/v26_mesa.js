// ══════════════ v26 · MIRAR LAS CARTAS AUNQUE NO SEA TU TURNO ══════════════
// Contra la IA y en línea, mientras juega otro ya no se bloquea la mesa: puedes tocar las cartas de tu mano, las que
// hay sobre la mesa (criaturas, objetos, Personajes, Lugares y Elementos) y las fichas para ver su ficha. Solo se mira:
// tocar una carta fuera de tu turno nunca ataca ni descarta (eso sigue siendo solo en tu turno).

// la mesa responde a los toques siempre (antes, en el turno de otro, no se podía tocar nada)
pickAt = function (cx, cy) {
  mp.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(mp, cam);
  const all = [...handClickable.map(c => c.mesh), ...clickable.map(c => c.mesh)];
  const hits = ray.intersectObjects(all, false);
  if (!hits.length) return null;
  const top = hits.filter(x => x.object.parent === handG).sort((p, q) => q.object.renderOrder - p.object.renderOrder)[0];
  const h = top || hits[0];
  let entry = handClickable.find(c => c.mesh === h.object) || clickable.find(c => c.mesh === h.object);
  if (entry && entry.instPid) entry = Object.assign({}, entry, { pid: entry.instPid[h.instanceId] ?? -1 });
  return entry ? { entry, obj: h.object } : null;
};
window.pickAt = pickAt;
const turnoAjeno26 = () => !!(G && G.players && G.modo === 'ia' && G.humano >= 0 && G.turn !== G.humano);
window.turnoAjeno26 = turnoAjeno26;
// en el turno de otro, tocar una carta solo enseña su ficha
onClick3d = (o => function (entry) {
  if (!turnoAjeno26()) return o.apply(this, arguments);
  const { card, pid, type } = entry || {};
  if (type === 'ferlaner') { try { showFerlanerShowcase(pid); } catch (e) { } return; }
  if (!card || card.tipo_carta === 'oculta') return;
  if (selUID === card.uid) { selUID = null; G.selected = null; closeInfo(); }
  else { selUID = card.uid; G.selected = card.uid; showInfo(card); }
  needRebuild = true;
})(onClick3d);
window.onClick3d = onClick3d;
// lo que estabas mirando no se te cierra cada vez que la IA (o el de otro móvil) hace una jugada
function guardaMirada26() { return turnoAjeno26() ? selUID : null; }
function vuelveMirada26(s) {
  if (!s || !G || !G.players || selUID === s) return;
  const sigue = G.players.some(p => (p.hand || []).some(c => c.uid === s) || (p.puesto && p.puesto.uid === s) || (p.objetos || []).some(c => c.uid === s) || Object.values(p.banca || {}).some(c => c && c.uid === s));
  if (sigue && !selUID) { selUID = s; G.selected = s; needRebuild = true; }
  else if (!sigue) { const ci = document.getElementById('ci'); if (ci && ci.style.display !== 'none') closeInfo(); }
}
_iaJugar = (o => async function () {
  const s = guardaMirada26();
  try { return await o.apply(this, arguments); } finally { vuelveMirada26(s); }
})(_iaJugar);
ejecutar25 = (o => async function () {
  const s = guardaMirada26();
  try { return await o.apply(this, arguments); } finally { vuelveMirada26(s); }
})(ejecutar25);
// los botones de jugar no salen para una carta que miras fuera de tu turno (el aviso «Juega …» se queda)
renderActions = (o => function () {
  const r = o.apply(this, arguments);
  if (turnoAjeno26() && selUID) { const ab = document.getElementById('ab'); if (ab && !ab.querySelector('.m26-mira')) ab.insertAdjacentHTML('afterbegin', '<span class="m26-mira">👀 Solo mirar</span>'); }
  return r;
})(renderActions);
window.renderActions = renderActions;

// ── El narrador del turno: los de otro móvil no «piensan la jugada» como la IA ──
narrador18.pinta = (o => function () {
  const r = o.apply(this, arguments);
  try {
    if (typeof esRemoto === 'function' && esRemoto(IA18.quien)) {
      const el = this.el(), cab = el.querySelector('.ia18-cab span'), p = el.querySelector('li.piensa');
      if (cab) cab.innerHTML = cab.innerHTML.replace('🤖', '📱');
      if (p) p.textContent = 'Juega desde su móvil…';
    }
  } catch (e) { }
  return r;
})(narrador18.pinta);
