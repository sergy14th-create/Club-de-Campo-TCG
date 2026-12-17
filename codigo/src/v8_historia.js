// ══════════════ v8 · MODO HISTORIA: «La gran noche del Club de Campo» ══════════════
// Eres nuevo en la pandilla y quieres ser socio de honor del Club. Para eso hay que ganarse a los veinte, uno a uno.
// (v58) Veinte niveles, cada uno contra un solo rival, sentado enfrente: el Zurdo, Alex, Guille, Vir… y al final, Sergy.
// Cada nivel que ganas desbloquea a ese personaje (su Personaje, su Lugar y su Elemento) y, si tiene escenario, su
// escenario. Empiezas con Sergy y puedes jugar con cualquiera de los que hayas desbloqueado.

const HISTORIA = {
  INICIALES: ['Sergy'],
  // (v58) Hasta la v57 eran 10 capítulos, casi todos contra dos o tres rivales a la vez. Quien ya los hubiera superado
  // conserva lo ganado: un nivel cuenta como hecho si ya se ganó el capítulo antiguo en el que salía ese rival.
  ANTES: { c1: ['Zurdo'], c2: ['Alex', 'Guille'], c3: ['Kike', 'Nacho'], c4: ['Elvira', 'Celes'], c5: ['Fer', 'Beto', 'Jose Angel'], c6: ['Mario', 'Naiara'], c7: ['More', 'Lele'], c8: ['Virginia', 'Lidia'], c9: ['Román'], c10: ['Sergy'] },
  // a qué nivel de ahora equivale un capítulo de antes (para los premios que pedían «el capítulo N»)
  AHORA: { c1: 'n1', c2: 'n3', c3: 'n6', c4: 'n8', c5: 'n11', c6: 'n13', c7: 'n15', c8: 'n16', c9: 'n17', c10: 'n20' },
  caps: [
    { id: 'n1', titulo: 'Esta noche, en la terraza', escenario: 'terraza', rivales: ['Zurdo'], puntos: 150, personajes: ['Zurdo'], mazo: 56,
      texto: 'El Zurdo pincha en la terraza del Club y no deja sentarse a nadie sin echar antes una partida. Gánale y te guarda sitio para toda la noche.' },
    { id: 'n2', titulo: 'Cañas en el Barvel', escenario: 'bar', rivales: ['Alex'], puntos: 150, personajes: ['Alex'], mazo: 56,
      texto: 'Alex invita a la primera ronda en el Barvel… si le ganas. Lleva la gorra más chula del bar y no se la quita ni para barajar.' },
    { id: 'n3', titulo: 'Perritos del Kindin Kandan', escenario: 'bar', rivales: ['Guille'], puntos: 200, personajes: ['Guille'], mazo: 56,
      texto: 'Guille ya está pidiendo perritos para la mesa y no piensa compartirlos. Si le ganas, a lo mejor te deja probar uno.' },
    { id: 'n4', titulo: 'Tinta y naipes', escenario: 'estudio', rivales: ['Virginia'], puntos: 200, personajes: ['Virginia'], mazo: 56,
      texto: 'Vir cierra el estudio, baja la persiana a medias y saca la baraja. Entre firma y firma, no perdona una. Si le ganas, el estudio es tuyo para jugar.' },
    { id: 'n5', titulo: 'Ruta por la sierra', escenario: 'montana', rivales: ['Kike'], puntos: 250, personajes: ['Kike'], mazo: 56,
      texto: 'Kike prometió subir en avioneta y al final se sube andando. Arriba, junto a la hoguera, se juega a las cartas.' },
    { id: 'n6', titulo: 'Partido de vuelta', escenario: 'montana', rivales: ['Nacho'], puntos: 250, personajes: ['Nacho'], mazo: 56,
      texto: 'Nacho se ha traído la pala de pádel a la sierra, por si acaso. Dice que a las cartas también saca fuerte.' },
    { id: 'n7', titulo: 'Fin de semana rural', escenario: 'rural', rivales: ['Elvira'], puntos: 250, personajes: ['Elvira'], mazo: 56,
      texto: 'Una casa rural y la chimenea encendida. Elvira no ha traído la tabla de surf: ha traído ganas de ganar.' },
    { id: 'n8', titulo: 'El mono de Peters', escenario: 'rural', rivales: ['Celes'], puntos: 300, personajes: ['Celes'], mazo: 56,
      texto: 'El mono de Celes revuelve la baraja cuando nadie mira. Vigila tus cartas y, sobre todo, vigila al mono.' },
    { id: 'n9', titulo: 'Oktoberfest charro', escenario: 'cerveceria', rivales: ['Fer'], puntos: 300, personajes: ['Fer'], mazo: 56,
      texto: 'Jarras de litro y banderines azules y blancos. Fer ha aparcado el tractor en la puerta. ¡Prost!' },
    { id: 'n10', titulo: 'Sesión en directo', escenario: 'cerveceria', rivales: ['Beto'], puntos: 300, personajes: ['Beto'], mazo: 56,
      texto: 'Beto lo graba todo con su set mientras juega. Si pierdes, sales en el vídeo.' },
    { id: 'n11', titulo: 'Plátano de Canarias', escenario: 'cerveceria', rivales: ['Jose Angel'], puntos: 350, personajes: ['Jose Angel'], mazo: 56,
      texto: 'Jose Angel reparte plátanos para coger fuerzas antes de repartir cartas. Con denominación de origen, eso sí.' },
    { id: 'n12', titulo: 'Chiringuito al atardecer', escenario: 'playa', rivales: ['Mario'], puntos: 350, personajes: ['Mario'], mazo: 56,
      texto: 'Mario ha llegado con el carro hasta la arena. El sol se pone y la partida empieza.' },
    { id: 'n13', titulo: 'La última en la playa', escenario: 'playa', rivales: ['Naiara'], puntos: 350, personajes: ['Naiara'], mazo: 56,
      texto: 'Naiara quiere la última antes de que cierre el chiringuito. La última partida, se entiende.' },
    { id: 'n14', titulo: 'El atril de More', escenario: 'lucky', rivales: ['More'], puntos: 400, personajes: ['More'], mazo: 56,
      texto: 'More dirige la mesa desde su atril como si fuera una orquesta. Aquí no se roba carta sin que ella dé la entrada.' },
    { id: 'n15', titulo: 'Gafas de xulo', escenario: 'lucky', rivales: ['Lele'], puntos: 400, personajes: ['Lele'], mazo: 56,
      texto: 'Lele no se quita las gafas de xulo ni dentro del bar. A ver quién le aguanta la mirada.' },
    { id: 'n16', titulo: 'Noche de lectura', escenario: 'plaza', rivales: ['Lidia'], puntos: 400, personajes: ['Lidia'], mazo: 56,
      texto: 'Lidia cierra el libro en medio de la Plaza Mayor y propone una partida. Lleva la cuenta de todo: es de las que se leen hasta las reglas.' },
    { id: 'n17', titulo: 'Cumbre en Camelot', escenario: 'montana', rivales: ['Román'], puntos: 450, personajes: ['Román'], mazo: 56,
      texto: 'Román ha montado su Camelot en lo alto de la sierra y no baja sin pelea.' },
    { id: 'n18', titulo: 'El gato siamés', escenario: 'rural', rivales: ['Laura'], puntos: 450, personajes: ['Laura'], mazo: 56,
      texto: 'Laura juega con el gato en el regazo. No sabrás cuál de los dos te está mirando las cartas.' },
    { id: 'n19', titulo: 'El crack del futbolín', escenario: 'plaza', rivales: ['Plaza'], puntos: 500, personajes: ['Plaza'], mazo: 56,
      texto: 'Plaza deja el futbolín un rato para jugar contigo en la plaza que lleva su nombre. Un rato solo.' },
    { id: 'n20', titulo: 'Socio de honor', escenario: 'terraza', rivales: ['Sergy'], puntos: 800, personajes: ['Sergy'], mazo: 56, legendaria: true,
      texto: 'La última mesa de la noche, en la terraza y con las farolas encendidas. Queda Sergy, el de la guitarra. Si ganas, eres socio de honor y te llevas una carta legendaria.' },
  ],
  porId(id) { return this.caps.find(c => c.id === id) || null; },
  desbloqueados() { const d = COL.historia.personajes; return Array.isArray(d) && d.length ? d : this.INICIALES.slice(); },
  desbloquear(nombres) { const ya = this.desbloqueados(), nuevos = (nombres || []).filter(n => !ya.includes(n)); COL.historia.personajes = ya.concat(nuevos); colGuardar(); return nuevos; },
  hecho(id) {
    id = this.AHORA[id] || id; const h = COL.historia.hechos || {}; if (h[id]) return true;
    const c = this.porId(id); return !!c && Object.keys(this.ANTES).some(v => h[v] && this.ANTES[v].includes(c.rivales[0]));
  },
  disponible(i) { return i === 0 || this.hecho(this.caps[i - 1].id); },
  capituloDe(nombre) { const i = this.caps.findIndex(c => c.personajes.includes(nombre)); return i < 0 ? null : i + 1; },
  yo() { const d = this.desbloqueados(); return d.includes(COL.historia.yo) ? COL.historia.yo : d[0]; },
  elegirYo(n) { if (this.desbloqueados().includes(n)) { COL.historia.yo = n; colGuardar(); } },
  // con quién juegas ese nivel: con el personaje que tengas elegido; si es justo el rival, con otro de los tuyos
  yoPara(id) { const cap = this.porId(id), yo = this.yo(); if (!cap || cap.rivales[0] !== yo) return yo; const d = this.desbloqueados().filter(n => n !== yo); return d[d.length - 1] || PERSONAJES_CARTAS.map(p => p.name).find(n => n !== yo); },
  jugar(id) {
    const cap = this.porId(id); if (!cap) return;
    partidaIA({ rivales: cap.rivales.slice(), escenario: cap.escenario, yo: this.yoPara(id), capitulo: id, mazo: cap.mazo });
  },
};
window.HISTORIA = HISTORIA;

// los retos de la IA y del modo historia ya se pueden cumplir
(function () {
  const r1 = RETOS.find(r => r.id === 'ia1'); if (r1) { delete r1.prox; r1.prog = () => [COL.stats.iaGanadas || 0, 1]; }
  const r2 = RETOS.find(r => r.id === 'hist1'); if (r2) { delete r2.prox; r2.prog = () => [HISTORIA.hecho('n1') ? 1 : 0, 1]; }
  RETOS.splice(RETOS.findIndex(r => r.id === 'online1'), 0,
    { id: 'hist5', t: 'Supera 5 niveles del modo historia', p: 600, prog: () => [HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length, 5] },
    { id: 'hist10', t: 'Hazte socio de honor (todo el modo historia)', p: 1500, prog: () => [HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length, HISTORIA.caps.length] },
    { id: 'pers20', t: 'Desbloquea a los 20 personajes', p: 800, prog: () => [HISTORIA.desbloqueados().length, PERSONAJES_CARTAS.length] });
})();
