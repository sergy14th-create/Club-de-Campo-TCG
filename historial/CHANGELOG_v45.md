# Club de Campo · v45 · Atrás del móvil, colección por temporadas, hechizos del rival a la vista y personajes únicos

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v45.html` al construirlo
**Base:** v44

## El botón de atrás del móvil
- **Qué hace:** el botón o el gesto de atrás del móvil (Android, o el navegador del iPhone) ya no cierra el juego. Hace lo mismo que el «‹» del juego, y va cerrando lo que haya encima en este orden:
  1. el zoom de una carta;
  2. el hechizo del rival en grande;
  3. el tutorial;
  4. el sobre que estás abriendo (primero salta al resumen y luego se cierra);
  5. el chat;
  6. la ficha de una carta o un aviso.
- **Con una decisión pendiente** (elegir carta, sí o no…): no se cierra y te recuerda «Elige una opción para seguir».
- **En los menús:** vuelve al menú anterior.
- **En partida:** si no hay nada abierto, abre el menú de la partida (la casita); otra vez, lo cierra.
- **En el inicio:** «Pulsa atrás otra vez para salir». Si vuelves a darle enseguida, sales; si no, sigues en el juego.

## Colección y mazos
- **Arriba, solo tres pestañas, siempre a la vista:** Cartas, Mazos e 🤝 Intercambios.
- **En Cartas:**
  - un interruptor «1.ª temporada / 2.ª temporada» (la segunda, en morado);
  - dentro, los filtros: Todas, Criaturas, Legendarias, Hechizos, Instantáneas y Objetos, más **Personajes** y **★ Especiales**, que antes eran pestañas;
  - en la 2.ª temporada solo salen los tipos que hay, y en Personajes, Eli.
- **En Mazos:** al editar un mazo, el mismo interruptor de temporada y los filtros por tipo, para meter cartas de una temporada u otra.
- **En Intercambios:** al elegir qué das y qué quieres, también la temporada y los filtros por tipo (además de los de rareza). Las cartas de la 2.ª temporada ya se pueden intercambiar.
- **Enlaces de antes:** los que llevaban a las pestañas «2.ª temporada», «Personajes» o «Especiales» siguen funcionando y abren su sitio nuevo.

## Los hechizos del rival, siempre a la vista
- **Antes:** la carta de un rival salía en grande solo si su hechizo o su instantánea iba contra ti o contra todos. «Premios Club de Campo», que coge 2 fichas Ferlaner del banco, no salía.
- **Ahora:** cualquier hechizo o instantánea que use un rival sale en grande («✨ Lele ha usado un hechizo»), con la carta, su nombre y lo que hace.
  - Se quita con «Entendido» o sola a los 9 segundos.
  - Los que van contra ti o contra todos salen como antes, una sola vez.
  - Los tuyos y los que no llegan a hacer nada no salen.

## Personajes, Elementos y Lugares únicos
- **El fallo:** al empezar, el Personaje de cada jugador se pone en juego por turnos mientras se reparten las manos. Si a un jugador le salía en la mano el Personaje de otro que aún no lo tenía en juego, al otro se le hacía uno nuevo, y había dos iguales. Pasó con Eli, pero podía pasar con cualquiera.
- **Ahora:** al empezar se comprueba que solo haya uno de cada Personaje, Elemento y Lugar. La copia que sobra sale de la mano y se repone con otra carta. También se arreglan así las partidas guardadas que ya lo tuvieran.
- **Un arreglo de paso:** el reparto al azar del modo prueba y de la partida local no daba la vuelta por donde se excluía a Eli, y ahora sí. Eli no sale sola si nadie la ha elegido.

## Pruebas
- **`t45_arreglos.py`:**
  - Personajes únicos: con la semilla en la que salían dos Eli, en 40 partidas más y con una copia metida a mano;
  - el hechizo del rival en grande, y los que no deben salir;
  - las tres pestañas, que caben;
  - las temporadas y los filtros en Cartas, Personajes y Especiales;
  - el editor de mazos y los intercambios;
  - el botón de atrás: menús, ficha, inicio, menú de la partida, decisión pendiente y sobre.
- **El resto:** la batería de la v44, repetida sobre la v45. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
- **Pruebas antiguas adaptadas:**
  - `t45_v43evento.py`: la «2.ª temporada» ya no es una pestaña, es el interruptor de temporada en Cartas y en el editor de mazos.
  - `t45_v39cambios.py`: al pasar el turno a mano a la persona (sin `nextTurn`), también se quita `discardMode`. Con el reparto nuevo, la IA acababa descartando y se quedaba puesto, así que la patata esperaba.
