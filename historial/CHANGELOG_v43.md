# Club de Campo · v43 · Evento de diciembre: Eli y las primeras cartas de la 2.ª temporada

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v43.html` al construirlo
**Base:** v42

## La casilla del evento
- **Dónde está:** es la primera del inicio, morada (las demás son de pergamino), a lo ancho de las dos columnas y fina.
- **Qué pone:** «Evento de diciembre». Si tienes sobres morados por abrir, lo dice y lleva un globo con cuántos.

## El combate contra Eli
- **Quién es:** Eli es la nueva personaje de la 2.ª temporada: Personaje Eli, Elemento Pizza y Lugar Posada de San Boal, con sus fotos y su cara para el avatar.
- **La partida:** en la página del evento, «Combatir contra Eli» abre una partida 1 contra 1, tú contra Eli, en el bar.
  - Eli empieza con su Personaje en juego.
  - La Pizza, la Posada de San Boal y las 5 cartas de la 2.ª temporada están siempre en el mazo de esa partida.
- **Si ganas:**
  - te llevas un sobre morado y los puntos de siempre;
  - la primera vez, además, Eli se une a tus personajes (con su Pizza y su Posada de San Boal) y puedes jugar con ella.
- **Si pierdes:** «Reintentar».
- **Cada victoria, un sobre.**
- **Eli no sale al azar:** no sale como rival en la partida rápida hasta que la desbloqueas, ni se reparte sola en el modo prueba o en las salas en línea.
  - El reto «Desbloquea a los 20 personajes» sigue contando los 20 de la 1.ª temporada.

## El sobre morado de la 2.ª temporada
- **Cómo es:**
  - de aluminio morado, con «★ 2.ª TEMPORADA ★»;
  - se abre igual que el azul;
  - el resumen dice cuántas cartas de la 2.ª temporada tienes y cuántos sobres te quedan.
- **Qué trae:** 1 carta de estas 5:
  - Carlos Klaroh (246);
  - Jose malo, nunca muere (247, hechizo);
  - El «Cho» (248);
  - La joven del aro (249, legendaria);
  - Super Eli (250).
- **Probabilidades:**
  - las tres criaturas, 26,1 % cada una;
  - el hechizo, 13,0 % (la mitad que una criatura);
  - la legendaria, 8,7 % (un tercio).
- **El sobre azul no cambia:** sigue teniendo las 245 cartas de la 1.ª temporada.

## La 2.ª temporada en la colección
- **Colección y mazos:** una pestaña nueva, «2.ª temporada», con las 5 cartas, cuántas tienes y el enlace al evento.
- **El editor de mazos:** un filtro «2.ª temporada» para meterlas en tus mazos.
- **Las que aún no tienes:** su ficha dice dónde se consiguen.

## Las cartas en partida
- **Dónde salen:** las 5 entran en el mazo de las partidas, como las de la 1.ª temporada.
- **Super Eli (Luz, 4):** al atacar, «¿Ha sonreído?». Si el rival ha sonreído cuando decides atacarle, suma +2 al ataque.
- **La joven del aro (legendaria, 5):**
  - tira el dado especial;
  - con +, ningún rival con un Personaje femenino activo puede atacarte; con −, lo mismo con los masculinos;
  - dura hasta tu próximo turno, y el estado lo dice en el panel.
- **Jose malo, nunca muere (hechizo):**
  - si hay un Jose en el cementerio, salen hasta 6 cartas del cementerio boca abajo, con los Jose entre ellas;
  - eliges una: si es un Jose, vuelve a tu mano; si no, el hechizo se gasta;
  - sin ningún Jose en el cementerio no se puede lanzar y vuelve a tu mano;
  - la IA elige al azar.
- **El «Cho» (Fuego, 2) y Carlos Klaroh (Agua, 2):** no tienen habilidad.

## Pruebas
- **`t43_evento.py`:**
  - los datos y las fotos;
  - la casilla morada (la primera, a lo ancho y fina);
  - la página del evento;
  - las probabilidades del sobre (60.000 tiradas);
  - el combate contra Eli, perdiendo (reintentar) y ganando (sobre y desbloqueo), y otra victoria (otro sobre);
  - abrir el sobre morado y el resumen, y que sin sobres no se abre;
  - la pestaña de la colección y el filtro del editor de mazos;
  - Eli jugable y que no sale al azar;
  - Super Eli, La joven del aro y Jose malo (al azar y eligiendo boca abajo).
- **El resto:** la batería de la v42, repetida sobre la v43.
- **Las referencias de habilidades y cartas** (`pruebas_ref/`) se actualizan a la v43:
  - las 5 cartas nuevas entran en el mazo y cambian la secuencia de azar con la que se baraja, así que 7 de 44 habilidades y 7 de 41 cartas sacan otros dados u otros personajes;
  - con `?sint2=1` en la dirección esas 5 cartas se quedan fuera del mazo, y entonces las pruebas dan exactamente lo de antes (44/44 y 41/41);
  - la lógica no ha cambiado.
