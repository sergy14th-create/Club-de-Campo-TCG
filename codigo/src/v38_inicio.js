// ══════════════ v38 · EL INICIO: «CLVB DE CAMPO · EL JUEGO» Y EL FONDO DE LA CATEDRAL ══════════════
// La pantalla de carga ya la monta la construcción (escudo nuevo, título y fondo). Aquí, la cabecera del menú (portada y
// entrar o crear cuenta) cambia «Club de Campo / Gran partida de naipes» por «CLVB DE CAMPO / EL JUEGO» en letra
// romana, y esas dos páginas llevan de fondo la catedral al atardecer (vertical en el móvil, panorámica en horizontal).
// El resto de páginas del menú siguen con su fondo oscuro, para que se lean bien. En horizontal, el escudo va al lado
// del título (como en la pantalla de carga) para que el título no caiga encima del sol.

const TITULO38 = '<b class="t38-titulo" aria-label="Club de Campo: el juego">CLVB DE CAMPO</b><span class="t38-juego" aria-hidden="true">EL JUEGO</span>';
const FONDO38 = '<div class="m38-fondo" aria-hidden="true"></div>';
const _titulo38 = h => h.replace(/<div class="m7-logo"><small>Esta noche, en la terraza<\/small><b>Club de<br>Campo<\/b><span>Gran partida de naipes<\/span>/g, '<div class="m7-logo m38-logo">' + TITULO38);
// la portada y la de entrar o crear cuenta: título nuevo y, detrás, el fondo de la catedral
const _inicio38 = h => { h = _titulo38(h); return h.includes('m38-fondo') ? h : FONDO38 + h; };
M7.p_inicio = (o => function () { return _inicio38(o.apply(this, arguments)); })(M7.p_inicio);
if (typeof M7.p_acceso === 'function') M7.p_acceso = (o => function () { return _inicio38(o.apply(this, arguments)); })(M7.p_acceso);
