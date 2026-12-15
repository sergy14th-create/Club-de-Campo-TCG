# Club de Campo · v48 · Elegir mazo antes de empezar: el general o cada uno el suyo

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v48.html` al construirlo
**Base:** v47

## Antes de empezar, ¿con qué mazo jugáis?
- **Mazo general:** todos roban del mismo mazo, como hasta ahora.
- **Tu mazo:** cada jugador roba del suyo. Tú juegas con tu mazo de 40 cartas (uno completo de Colección → Mazos).
- **Dónde se elige:**
  - **Partida rápida y evento contra Eli:** al darle a Jugar o a Combatir sale la ventana «¿Con qué mazo jugáis?».
    - Si tienes varios mazos completos, se elige cuál.
    - Si no tienes ninguno completo, «Tu mazo» no se puede elegir: te dice qué le falta y te lleva a prepararlo.
    - Recuerda lo último que elegiste.
  - **«Otra vez» y «Reintentar» (al perder contra Eli):** repiten con el mismo mazo, sin volver a preguntar.
  - **Salas en línea:** el anfitrión elige entre mazo general corto (70 cartas), mazo general completo o «Cada uno con su mazo».
    - Con «Cada uno con su mazo», cada persona elige el suyo en la sala; sale el de siempre si está completo.
    - Quien no tenga uno completo juega con uno al azar.
    - En la sala se ve con qué mazo juega cada uno.
  - **Modo prueba (un solo móvil):** «¿Con qué mazo?» Mazo general o «Cada uno el suyo». Con lo segundo, cada asiento elige uno de los mazos de ese móvil o uno al azar.
  - **Modo historia:** siempre con el mazo general, sin preguntar.

## Cómo se juega con mazos individuales
- **Las IA** juegan con un mazo de 40 hecho al azar con las mismas reglas que el tuyo: 23 criaturas (2 legendarias), 7 hechizos, 4 instantáneas y 6 objetos, y como mucho 2 copias de cada carta.
- **Eli, en su evento,** lleva siempre las 5 cartas de la 2.ª temporada en el suyo.
- **Cartas rojas:** cada mazo lleva el Elemento y el Lugar de su Personaje. El Personaje empieza en la banca, como siempre.
- **Cartas especiales:** las 2 de Cambio de fase, la Carta Corrupta y, si se juega con ella, «Directed by Robert B. Weide» se meten en mazos de jugadores al azar, a la misma altura que en el mazo general.
- **Robar:** se empieza con 6 cartas del mazo de cada uno, y cada uno roba del suyo, también cuando un efecto le hace robar.
- **Efectos:** los que miran o sacan cartas del mazo usan el de quien juega la carta.
- **Fin de la partida:** acaba cuando a alguien le toca robar y su mazo está vacío, igual que cuando se acababa el mazo general.
- **En línea:** los mazos de los demás no se ven en tu móvil.
- **Partidas guardadas:** se guardan con los mazos de cada uno y siguen igual al continuar.

## Pruebas
- **`t48_mazos.py`:**
  - la ventana en la partida rápida;
  - el reparto con tu mazo: tus 40 cartas, reglas de los mazos de la IA, rojas, especiales, sin cartas repetidas;
  - robar y pasar turno, y un efecto que saca cartas del mazo de quien la juega;
  - el fin de la partida al vaciarse un mazo;
  - «otra vez», guardar y continuar;
  - el mazo general como siempre;
  - sin mazo completo;
  - el evento con las cartas de Eli;
  - el modo historia sin preguntar;
  - el modo prueba con un mazo por asiento.
- **`t48_mazos_red.py`:** la sala en línea con «Cada uno con su mazo»:
  - los mazos de cada uno, y el de la IA al azar;
  - nada visible en el móvil del invitado;
  - el invitado roba del suyo.
- **El resto:** la batería de la v47, repetida sobre la v48. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41) y el bot da la misma partida. El bot y `t48_v43evento.py` se repitieron solos: el bot depende del ritmo de la máquina, y la del evento se probó otra vez con «Reintentar» ya cambiado.
- **Pruebas antiguas adaptadas:** `t48_v43evento.py` y `t48_v45arreglos.py`. Empezaban el evento directamente y ahora contestan «Mazo general» en la ventana nueva.
- **`t48_mazos.py`, además:** «Reintentar» tras perder contra Eli empieza con el mismo mazo, sin la ventana.
