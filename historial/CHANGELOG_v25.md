# Club de Campo · v25 · Multijugador en línea: salas con código, cada uno desde su móvil

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v25.html` al construirlo
**Base:** v24.2

## 1. Crear una sala y jugar con los amigos
- **Multijugador → Crear sala privada**: sale un código de 5 letras (por ejemplo `K4V5P`) para pasárselo a los demás. También se puede invitar directamente a quien esté en línea (botón **⚔️ Partida** de la lista «en línea», o **📨 Invitar** en la sala): le llega un aviso para unirse.
- **Multijugador → Unirse con código**: se escribe el código y se entra en la sala.
- En la sala cada uno elige su **Personaje** (o al azar; no se pueden repetir). El anfitrión puede **añadir IAs** (hasta 6 en total), elegir el **escenario** y el **mazo** (corto de 70 cartas o completo), y pulsa **Empezar la partida**.

## 2. Cómo se juega en línea
- Quien crea la sala es el **anfitrión**: su móvil hace de mesa (lleva el mazo, las reglas y las IAs). A cada invitado le manda lo que ve desde su sitio: **nadie ve las cartas de los demás ni el mazo**.
- Cada uno juega su turno en su móvil (poner cartas, robar, hechizos, instantáneas, atacar, pasar) y contesta en su móvil lo que le toca: responder a un ataque, elegir carta o jugador, los retos…
- **Combate:** «¡Al combate!» espera a que **las dos personas** del combate lo hayan pulsado, para que a las dos les dé tiempo a usar su habilidad o una instantánea. Cada uno solo ve sus propios botones. El choque de cartas se ve en todos los móviles.
- Los avisos y tiradas de los demás salen en un cartel pequeño arriba, y el chat llega a todos.
- **Minijuegos:** los de una sola persona (el número del Vidente, los insultos, el dibujo, la alcoholemia, escribir los nombres de las mascotas…) se juegan en el móvil de esa persona. Los duelos en directo entre dos (miradas, pulsos, adivinar la canción) se simulan si hay alguien en otro móvil.
- En el panel de rivales, 📱 = juega desde su móvil, 🤖 = juega la IA, 🏠 = el anfitrión.
- Al acabar, cada uno ve la pantalla final y se lleva sus ClubCamperas (+100 si gana, +20 por jugar).

## 3. Si alguien se va
- **Si sale el anfitrión**, la partida queda en pausa para todos («⏸️ la mesa ha salido») y la sigue desde **Multijugador → Continuar la partida en línea** (también en la portada). También puede **terminarla para todos**.
- **Si un invitado sale o pierde la conexión**, el anfitrión ve «📴 se ha desconectado» y puede pulsar **🤖 Que juegue la IA**. Cuando el invitado vuelve (con el mismo código, o desde «Volver a la sala» en la portada), recupera su sitio.

## 4. Lo que falta para más adelante
- **Tratos** entre personas en línea (de momento no hay tratos en línea, como contra la IA).
- Duelos en directo entre dos móviles, **partida rápida** con desconocidos e **intercambio** de cartas.

## Reglas de Firebase (hay que actualizarlas)
Las reglas de la base de datos cambian: están en `codigo/firebase_reglas.json` y en el README. Hay que pegarlas en **Realtime Database → Reglas** y pulsar **Publicar**. Sin ellas, al crear una sala sale «Faltan las reglas nuevas de las salas en Firebase».

## Pruebas
- `t25_red.py`: sala, vistas sin cartas ajenas, ventana y minijuego en el móvil del invitado, cartel, chat, turno del invitado, jugada fuera de turno rechazada y aviso si faltan las reglas.
- `t25_red2.py`: invitación desde «en línea», tres móviles, combate entre dos invitados, irse y volver, pausa del anfitrión y desconexión.
- `t25_partida.py`: partidas enteras con piloto automático (anfitrión + invitado + IA): 18-20 rondas sin atascos ni cartas ajenas a la vista.
- Todo con un Firebase de mentira compartido entre páginas (`fbfalso.py`). Partidas de un jugador, habilidades, cartas y bot: iguales que en v24.
