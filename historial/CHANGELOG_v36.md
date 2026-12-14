# Club de Campo · v36 · Tratos con la IA, «Robar» pasa a ser «Trato», la casita como menú y las superlegendarias en los sobres

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v36.html` al construirlo
**Base:** v35

## «Robar» pasa a ser «Trato»
- **Después de robar**, el botón deja de quedarse apagado como «Robada» y pasa a ser **«Trato»**, el siguiente paso del turno.
- **Si ya no puedes hacer trato** (ya hiciste uno, la prueba salió mal o no te queda con quién), el botón desaparece.
- **En multijugador local**, el trato de siempre (la prueba de confianza con palabras) ocupa ese mismo sitio.
- **En línea**, los tratos siguen sin estar, así que el botón simplemente desaparece al robar.

## Tratos contra la IA
- **Con quién:** cualquier rival, salvo con el que cerraste tu último trato.
- **Qué le ofreces:** una carta de tu mano, o una al azar de tu mano.
- **Qué le pides:**
  - una al azar de su mano, o una de un tipo (criatura, objeto, hechizo, instantánea o roja);
  - si pides un tipo, la IA te da la que menos le duele de ese tipo;
  - si no tiene ninguna de ese tipo, te lo dice.
- **La IA acepta si le compensa.** Cuenta lo que recibe más la ficha de trato que se lleva, contra lo que da.
  - Si no acepta, puedes ofrecerle otra cosa o probar con otro rival.
  - La Carta Corrupta, a la vista, no te la coge nadie; con «una al azar» sí te la puede colar.
- **La prueba de confianza la decide el dado:** con la IA no se puede buscar la palabra «a medio camino».
  - Con **4 o más** coincidís.
  - Tienes **un intento más por cada ficha de trato**, como siempre.
  - Si sale mal, ese turno ya no hay más tratos.
- **Si sale bien:**
  - se cambian las cartas;
  - cada uno se lleva su ficha de trato (cuenta para los premios de tratos);
  - un aviso te dice qué das y qué te llevas.
- **Ataque a traición:** también funciona. Si la IA la tiene, decide ella si la usa (antes la pregunta te salía a ti).
- **El tutorial** lo cuenta en «Tratos y prueba de confianza», en el nuevo paso «Contra la IA».

## La casita es el menú de la partida
- **Lo que tiene ahora:**
  - **Contra la IA:** «Empezar de nuevo el capítulo» (o la partida) y «Ver el cementerio».
  - **En local:** además, «Añadir un jugador» y «Reiniciar la partida».
  - **En línea:** «Ver el cementerio».
  - **Siempre:** «Guardar y salir al menú» y «Abandonar la partida», como antes.
- **Fuera el botón ⋯** de abajo a la derecha. Todo lo que tenía está ya en la casita.
- **En su sitio**, un botón con el **símbolo de descarte**: descartar 3 cartas del mismo tipo y robar 1.
  - Brilla cuando tienes 3 del mismo tipo.
  - Está apagado hasta que robas.

## Sobres: las superlegendarias en «Qué puede salir»
- **Fila nueva, «♛♛ Superlegendaria»:** las 5 cartas de los Jose.
  - 0 % en las cartas 1 a 3, **0,5 %** en la carta 4 y **1,5 %** en la carta 5.
  - Es menos que las legendarias, que tienen 3 % y 8 %.
- **La nota de debajo** dice cada cuánto sale cada una:
  - una legendaria, más o menos en 1 de cada 9 sobres;
  - una superlegendaria, en 1 de cada 50.
- **La leyenda** ya no mete a los Jose entre las raras.

## Pruebas
- **`t36_cambios.py`:**
  - la tabla de los sobres;
  - la barra antes y después de robar, y en el turno de la IA;
  - tratos con la IA:
    - aceptado;
    - rechazado;
    - la Corrupta a la vista;
    - pedir un tipo que no tiene;
    - prueba fallida con 2 intentos;
    - Ataque a traición de la IA;
  - la casita;
  - el tutorial;
  - la partida en local;
  - en línea: el invitado roba, el botón desaparece y su casita.
- **`t36_v35cambios.py`:** las pruebas de la v35, repetidas sobre la v36.

