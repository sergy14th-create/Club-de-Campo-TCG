// ══════════════ v44 · EN EL EVENTO, LAS CARTAS QUE AÚN NO TIENES SALEN OCULTAS ══════════════
// Pidió Ser: para que haya sorpresa, las cartas de la 2.ª temporada que todavía no tienes se ven a oscuras, solo la forma
// de la carta (marco, título, ilustración, texto y valor apenas insinuados), sin foto ni nombre. En cuanto la consigues,
// aparece tal cual es. (La foto ni siquiera llega a la página: no se puede ver mirando el código.)
const OCULTA44 = '<div class="e44-oculta" aria-label="Carta oculta"><span class="e44-tit"></span><span class="e44-arte"><i>?</i></span><span class="e44-tipo"></span><span class="e44-txt"></span><span class="e44-val"></span></div>';
M7.p_evento = (o => function () {
  return o.apply(this, arguments).replace(/<button class="e43-c" onclick="M7\.carta\('([^']+)'\)"><img [^>]*>\s*<b>[^<]*<\/b>/g,
    (m, id) => `<button class="e43-c oculta" onclick="M7.carta('${id}')">${OCULTA44}<b>Carta oculta</b>`);
})(M7.p_evento);
