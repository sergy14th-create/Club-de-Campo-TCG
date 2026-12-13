# Club de Campo · v31 · Funda del mono de Celes y el tutorial como logro

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v31.html` al construirlo
**Base:** v30

## 1. Funda del mono de Celes
- **Diseño:** la foto del mono que mandaste, recortada sin el fondo, sobre **fondo azul** en las cartas normales y **fondo rojo** en las de Personaje (con «★ PERSONAJE ★»).
- **Cómo se consigue:** gana una partida jugando con **Celes**. Vale contra la IA, en el modo historia o en línea, como anfitrión o como invitado.
  - Contra la IA, Celes se desbloquea en el capítulo 4 del modo historia.
  - En línea se puede elegir desde el principio.
- **Dónde se ve el objetivo:** hasta entonces sale en gris en **Premios → Fundas**, con «Gana una partida jugando con Celes (0/1)».
- **Al desbloquearla:** la pantalla final lo dice: «🐒 ¡Funda del mono de Celes desbloqueada! Póntela en Premios → Fundas».

## 2. El tutorial ya no da el dinero de golpe
- Al completar el tutorial «Cómo se juega» ya no se suman solas las 300 ClubCamperas.
- **El reto:** en **Retos y recompensas** aparece, el primero, el reto **«Completa el tutorial «Cómo se juega»»** con la barra de temas vistos. Cuando lo completas se pone listo, con el botón **Recoger 300**, como los demás logros.
- **El aviso:** al terminarlo te avisa: «🎓 ¡Tutorial completado! En «Retos y recompensas» tienes 300 🏅 para recoger».
- **El botón del menú:** el del tutorial dice «🎁 300 🏅 al completarlo» y, cuando ya está hecho, «para recoger en Retos».
- **Si ya lo habías cobrado:** quien ya se llevó las 300 con la versión anterior lo tiene como recogido y no las cobra dos veces.

## Pruebas
- `t31_mono.py` comprueba:
  - las dos caras de la funda y que al principio está bloqueada con su objetivo;
  - que ganar con otro personaje o perder con Celes no la desbloquea, y que ganar con Celes sí, con el aviso en la pantalla final (una vez);
  - que en línea también cuenta y que la funda se ve en la mesa;
  - que el tutorial no suma solo, que el reto se pone listo y se recoge una sola vez, y que quien ya lo cobró no lo cobra otra vez.
- `t31_detalles.py`: la prueba del tutorial, ahora con el reto.
- Todo lo anterior (en línea, partidas enteras, intercambios, fundas, fotos) y las regresiones de un jugador: iguales.
