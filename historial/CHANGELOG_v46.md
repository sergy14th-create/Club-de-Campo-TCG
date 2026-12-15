# Club de Campo · v46 · Cartas en grande al tocarlas, Super Eli y Jose malo nuevos, y el minijuego de las pizzas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v46.html` al construirlo
**Base:** v45

## Ver las cartas en grande en Colección y mazos
- **Un toque:** en Cartas (las dos temporadas, Personajes y ★ Especiales) y en la página del evento, tocar una carta tuya la abre en grande, con su foto a toda resolución.
  - Se desliza para pasar a la de al lado; un toque la cierra.
  - Debajo sale «🤝 Intercambiar», que antes estaba en la ficha.
  - Las que aún no tienes siguen abriendo su ficha con «¿?».
- **Mantener pulsado:** ahora también funciona en los Personajes y en las cartas del evento. Ya no sale el menú del navegador («Copiar imagen, Descargar imagen…»).
- **Al editar un mazo y al elegir cartas para un intercambio:** un toque sigue metiendo o eligiendo la carta. Se ven en grande manteniéndolas pulsadas, como antes.
- **Arreglo de paso:**
  - Desde la v45, en Personajes los que tienes salían con el marco vacío, sin su carta. Vuelven a salir.
  - En la página del evento, el botón de atrás del móvil pedía salir del juego en vez de volver al inicio.
  - En Personajes, el «Tienes X de Y» contaba los de las dos temporadas (salía «Tienes 4 de 1» en la 2.ª). Ahora cuenta los de la temporada que estás viendo.

## Las cartas nuevas de Super Eli y Jose malo, nunca muere
- **Las fotos:** las que mandó Ser sustituyen a las anteriores (nº 250 y 247), en el juego, la colección, el sobre morado y el evento.
- **Los textos:**
  - **Super Eli:** «Hay que sonreír. Si sonríes más que tu rival, cuando decidas atacarle, esta criatura suma +2 puntos a su poder de ataque».
  - **Jose malo, nunca muere:** «Si alguna Criatura Particular - Jose va al cementerio, usa esta carta para recuperarla y llevártela a tu mano».

## Jose malo, nunca muere: sin buscar a ciegas
- **Antes:** había que acertar a coger el Jose entre varias cartas del cementerio boca abajo.
- **Ahora:** si hay una Criatura Particular - Jose en el cementerio, va directa a tu mano. Si hay varias, la última que cayó.
- **Si no hay ninguna:** la carta vuelve a tu mano, como cualquier hechizo que no hace nada.

## Super Eli: «Hay que sonreír», el minijuego de las pizzas
- **Cuándo:** al atacar con Super Eli, con el botón «😄 Hay que sonreír» de su habilidad (la IA también la usa).
- **Cómo:**
  - Salen dos caras sonrientes frente a frente, una por cada jugador del combate.
  - Durante 10 segundos (tras una cuenta atrás de 3), cada uno le da pizzas a la suya deslizando el dedo de abajo arriba.
  - Cuanto más rápido es el deslizamiento, más pizzas: de 1 a 4 («+3 ¡Rápido!», «+4 ¡Volando!»).
  - Cada pizza que llega a la boca hace sonreír un poco más a su cara: de seria a una sonrisa con dientes, luego a carcajada con los ojos cerrados y brillos.
- **El resultado:**
  - Si la cara de quien ataca con Super Eli sonríe más (más pizzas), suma +2 al ataque.
  - Si empata o sonríe menos, no suma nada.
  - Al final salen las dos caras como han quedado, con sus pizzas.
- **Quién juega:**
  - **Contra la IA:** juegas tu cara y la de la IA se mueve sola. Hace más o menos pizzas según la dificultad: fácil 40–65, normal 60–90, difícil 80–115.
  - **Dos personas en el mismo móvil:** la pantalla se parte en dos y cada una desliza en su mitad.
  - **En línea:** cada persona juega en su móvil a la vez. La cara del otro sale con «?» hasta el final, y los dos ven el resultado. Si alguien se desconecta a mitad, contesta la IA por él.
  - **IA contra IA:** se ve deprisa (unos 3 segundos) y el resultado se cierra solo.
- **El botón de atrás:** durante el minijuego, el botón de atrás no te saca de la prueba. Pasa en todos los minijuegos.

## Pruebas
- **`t46_sonrisas.py`:**
  - las fotos y los textos nuevos;
  - Jose malo directo, el último en caer, sin ventana;
  - Super Eli: gana, pierde y empata;
  - quién juega en cada caso (contra la IA, te atacan, IA contra IA, mismo móvil, en línea);
  - el minijuego de verdad con deslizamientos rápidos y lentos, atacando y defendiendo;
  - dos personas en un móvil;
  - el botón de atrás;
  - el zoom en Personajes (toque, pulsación larga, sin menú del navegador), Cartas, Especiales, evento y editor de mazos;
  - el botón de intercambiar;
  - atrás en el evento.
- **`t46_sonrisa_red.py`:** el minijuego en línea con dos móviles:
  - la mesa contra el invitado, cada uno en su móvil a la vez;
  - la IA contra el invitado, con la mesa mirando;
  - el invitado que se va a mitad.
- **El resto:** la batería de la v45, repetida sobre la v46. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41) y el bot da la misma partida que en la v45. `t46_red2.py` y el bot fallan a veces dentro de la batería por el ritmo de la máquina; solos pasan (las de la v45 hacen lo mismo en esta máquina).
- **Pruebas antiguas adaptadas:**
  - `t46_v43evento.py`: Super Eli ya no pregunta «¿Ha sonreído?», así que se fuerza el resultado del minijuego. Jose malo ya no se busca a ciegas: va directo.
  - `t46_zoom.py`: en la colección, un toque ya no abre la ficha, abre la carta en grande con «Intercambiar». El aviso de la primera vez dice «Toca una carta para verla en grande».
