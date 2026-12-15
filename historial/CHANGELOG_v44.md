# Club de Campo · v44 · En el evento, las cartas que aún no tienes salen ocultas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v44.html` al construirlo
**Base:** v43

## Cartas ocultas en el evento de diciembre
- **Las que no tienes:** en «Qué puede salir en el sobre morado», las cartas de la 2.ª temporada que aún no tienes salen a oscuras, como cartas ocultas.
  - Se ve solo la forma de la carta: el marco, la barra del título, el hueco de la ilustración con una «?», el cuadro de texto y el valor, apenas insinuados.
  - Tienen un brillo suave que pasa de vez en cuando (no si el móvil tiene pedido reducir el movimiento).
  - En vez del nombre pone «Carta oculta».
  - Se siguen viendo la rareza, el tipo y la probabilidad.
  - La foto ni siquiera llega a la página: no se puede ver mirando el código.
- **Las que consigues:** en cuanto tienes una, sale tal cual es, con su foto, su nombre y «✔ La tienes».
- **La ficha de una oculta:** al tocarla sale «¿?», sin la carta, y dice dónde se consigue.

## Pruebas
- **`t44_ocultas.py`:**
  - las 5 ocultas sin foto ni nombre, y la página no tiene ni sus nombres ni sus imágenes;
  - la ficha de una oculta;
  - al tener dos, salen esas dos y las demás siguen ocultas;
  - al abrir un sobre morado se descubre la que sale;
  - con todas, ninguna oculta.
- **El resto:** la batería de la v43, repetida sobre la v44.
- **`t44_red.py`:** si falla, enseña el estado de la partida en el anfitrión y en el invitado y sus últimos mensajes de consola. En la batería falla a veces al esperar la criatura del invitado; suelto pasa siempre.
