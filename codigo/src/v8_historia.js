// ══════════════ v8 · MODO HISTORIA: «La gran noche del Club de Campo» ══════════════
// Eres nuevo en la pandilla y quieres ser socio de honor del Club. Para eso hay que ganarse a cada grupo en su sitio:
// la terraza, el bar, la sierra, la casa rural, la cervecería y la playa. Cada capítulo que ganas desbloquea a los
// personajes principales a los que has vencido (su Personaje, su Lugar y su Elemento), y puedes jugar con ellos.

const HISTORIA = {
  INICIALES: ['Sergy', 'Laura', 'Plaza'],
  caps: [
    { id: 'c1', titulo: 'Esta noche, en la terraza', escenario: 'terraza', rivales: ['Zurdo'], puntos: 150, personajes: ['Zurdo'], mazo: 56,
      texto: 'El Zurdo pincha en la terraza del Club y no deja sentarse a nadie sin echar antes una partida. Gánale y te guarda sitio para toda la noche.' },
    { id: 'c2', titulo: 'Cañas en el Barvel', escenario: 'bar', rivales: ['Alex', 'Guille'], puntos: 200, personajes: ['Alex', 'Guille'], mazo: 64,
      texto: 'Alex invita a la primera ronda en el Barvel… si le ganas. Guille ya está pidiendo perritos para la mesa y no piensa compartirlos.' },
    { id: 'c3', titulo: 'Ruta por la sierra', escenario: 'montana', rivales: ['Kike', 'Nacho'], puntos: 250, personajes: ['Kike', 'Nacho'], mazo: 64,
      texto: 'Kike prometió subir en avioneta y al final se sube andando. Nacho trae la pala de pádel por si acaso. Arriba, junto a la hoguera, se juega a las cartas.' },
    { id: 'c4', titulo: 'Fin de semana rural', escenario: 'rural', rivales: ['Elvira', 'Celes'], puntos: 250, personajes: ['Elvira', 'Celes'], mazo: 64,
      texto: 'Una casa rural, la chimenea encendida y el mono de Celes revolviendo la baraja. Elvira no ha traído la tabla de surf: ha traído ganas de ganar.' },
    { id: 'c5', titulo: 'Oktoberfest charro', escenario: 'cerveceria', rivales: ['Fer', 'Beto', 'Jose Angel'], puntos: 300, personajes: ['Fer', 'Beto'], mazo: 72,
      texto: 'Jarras de litro, banderines azules y blancos y Beto grabándolo todo con su set. Fer ha aparcado el tractor en la puerta. ¡Prost!' },
    { id: 'c6', titulo: 'Chiringuito al atardecer', escenario: 'playa', rivales: ['Mario', 'Naiara'], puntos: 300, personajes: ['Mario', 'Naiara'], mazo: 64,
      texto: 'Mario ha llegado con el carro hasta la arena y Naiara quiere la última antes de que cierre el chiringuito. El sol se pone y la partida empieza.' },
    { id: 'c7', titulo: 'La última en el Cotton Club', escenario: 'bar', rivales: ['More', 'Lele', 'Virginia'], puntos: 350, personajes: ['More', 'Lele'], mazo: 72,
      texto: 'Suena jazz. More dirige la mesa desde su atril como si fuera una orquesta y Lele no se quita las gafas de xulo ni dentro del bar.' },
    { id: 'c8', titulo: 'Noche de tormenta', escenario: 'rural', rivales: ['Virginia', 'Lidia'], puntos: 350, personajes: ['Virginia', 'Lidia'], mazo: 64,
      texto: 'Se va la luz en la casa rural. Lidia lee a la luz de la chimenea y Virginia propone una partida para no pasar miedo. Nadie se va a dormir.' },
    { id: 'c9', titulo: 'Cumbre en Camelot', escenario: 'montana', rivales: ['Román', 'Jose Angel', 'Lidia'], puntos: 400, personajes: ['Román', 'Jose Angel'], mazo: 72,
      texto: 'Román ha montado su Camelot en lo alto de la sierra y no baja sin pelea. Jose Angel reparte plátanos de Canarias para coger fuerzas.' },
    { id: 'c10', titulo: 'Socio de honor', escenario: 'terraza', rivales: ['Román', 'Beto', 'Mario'], puntos: 800, personajes: [], mazo: 80, legendaria: true,
      texto: 'La junta directiva del Club te espera en la terraza, con las farolas encendidas. Si ganas, eres socio de honor y te llevas una carta legendaria.' },
  ],
  porId(id) { return this.caps.find(c => c.id === id) || null; },
  desbloqueados() { const d = COL.historia.personajes; return Array.isArray(d) && d.length ? d : this.INICIALES.slice(); },
  desbloquear(nombres) { const ya = this.desbloqueados(), nuevos = (nombres || []).filter(n => !ya.includes(n)); COL.historia.personajes = ya.concat(nuevos); colGuardar(); return nuevos; },
  hecho(id) { return !!(COL.historia.hechos || {})[id]; },
  disponible(i) { return i === 0 || this.hecho(this.caps[i - 1].id); },
  capituloDe(nombre) { const i = this.caps.findIndex(c => c.personajes.includes(nombre)); return i < 0 ? null : i + 1; },
  yo() { const d = this.desbloqueados(); return d.includes(COL.historia.yo) ? COL.historia.yo : d[0]; },
  elegirYo(n) { if (this.desbloqueados().includes(n)) { COL.historia.yo = n; colGuardar(); } },
  jugar(id) {
    const cap = this.porId(id); if (!cap) return;
    const yo = this.yo(), usados = new Set([yo].concat(cap.rivales));
    const rivales = cap.rivales.map(r => r !== yo ? r : PERSONAJES_CARTAS.map(p => p.name).find(n => !usados.has(n) && usados.add(n)));
    partidaIA({ rivales, escenario: cap.escenario, yo, capitulo: id, mazo: cap.mazo });
  },
};
window.HISTORIA = HISTORIA;

// los retos de la IA y del modo historia ya se pueden cumplir
(function () {
  const r1 = RETOS.find(r => r.id === 'ia1'); if (r1) { delete r1.prox; r1.prog = () => [COL.stats.iaGanadas || 0, 1]; }
  const r2 = RETOS.find(r => r.id === 'hist1'); if (r2) { delete r2.prox; r2.prog = () => [HISTORIA.hecho('c1') ? 1 : 0, 1]; }
  RETOS.splice(RETOS.findIndex(r => r.id === 'online1'), 0,
    { id: 'hist5', t: 'Supera 5 capítulos del modo historia', p: 600, prog: () => [HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length, 5] },
    { id: 'hist10', t: 'Hazte socio de honor (todo el modo historia)', p: 1500, prog: () => [HISTORIA.caps.filter(c => HISTORIA.hecho(c.id)).length, HISTORIA.caps.length] },
    { id: 'pers20', t: 'Desbloquea a los 20 personajes', p: 800, prog: () => [HISTORIA.desbloqueados().length, PERSONAJES_CARTAS.length] });
})();
