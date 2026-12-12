# Club de Campo · v26 · Mirar las cartas en el turno de otro e intercambio en directo

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v26.html` al construirlo
**Base:** v25

## 1. Mirar las cartas aunque no sea tu turno
- En línea y contra la IA, mientras juega otro ya no se bloquea la mesa: puedes tocar las cartas de **tu mano**, las de la **mesa** (criaturas, objetos, Personajes, Lugares y Elementos) y las fichas para ver su ficha y la carta en grande.
- Es **solo mirar**: fuera de tu turno, tocar una carta nunca ataca ni descarta (en la barra sale «👀 Solo mirar»).
- Lo que estás mirando no se te cierra cada vez que la IA, o el de otro móvil, hace una jugada.
- El cuadro del turno ya no dice «🤖 Pensando la jugada…» cuando juega una persona desde su móvil: sale «📱 Juega desde su móvil…».

## 2. Intercambio en directo con quien esté en línea
- En la lista «en línea» → **🔁 Intercambio**: a la otra persona le llega la propuesta («¡Vamos!» o «Ahora no»).
- Los dos veis la misma mesa de intercambio: **«Tú das»** y **«Recibes»**. Cada uno elige una **criatura** de su colección (con buscador) y ve la que le ofrece el otro, con su rareza y **lo que le cuesta recibirla** (la tarifa de siempre: 20 🏅 común, 50 poco común, 120 rara, 300 legendaria).
- Cuando **los dos pulsáis «Aceptar»**, se hace el cambio en la colección de cada uno. Si alguien cambia su carta, las aceptaciones se borran: nadie acepta algo que no ha visto.
- **Animación** como la de los intercambios de Pokémon: tu carta se convierte en una bola de luz y sale volando, baja la del otro, destello, y aparece tu carta nueva con su nombre y rareza.
- Si no tienes ClubCamperas suficientes, o es tu única copia y la usas en un mazo, te avisa antes de aceptar. Se guarda en el historial de intercambios.

## Reglas de Firebase (hay que actualizarlas otra vez)
Se añade `intercambios` a las reglas: están en `codigo/firebase_reglas.json` y en el README. Sin ellas, al pedir un intercambio sale «Faltan las reglas nuevas de los intercambios».

## Pruebas
- `t26_mirar_trueque.py`: mirar la mano y la mesa en el turno de la IA (sin atacar aunque esté en modo ataque, y sin que una jugada de la IA te cierre la carta), intercambio completo entre dos móviles (aceptaciones que se borran al cambiar de carta, ClubCamperas de cada uno, limpieza) y «Ahora no».
- Todo lo de v25 (en línea, partidas enteras) y las regresiones de un jugador: iguales.
