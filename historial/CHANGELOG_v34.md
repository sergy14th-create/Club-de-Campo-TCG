# Club de Campo · v34 · Mantén pulsada una carta para verla en grande

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v34.html` al construirlo
**Base:** v33

## Ver las cartas en grande
- **Dónde:** en la **colección**, al **editar un mazo** y en las listas de **intercambio**.
- **Cómo:** **mantén pulsada una carta** y se abre a toda pantalla con su foto completa, para leer bien el texto. Debajo salen el nombre, la rareza, el tipo, el número y cuántas tienes. En el ordenador, con el botón derecho.
- **En el resumen del sobre** (las 5 cartas que te han tocado) basta con **tocar** una. Debajo lo dice: «Toca una carta para verla en grande».
- **Dentro de la vista grande:**
  - se **desliza** a los lados (o se usan las flechas ‹ ›) para pasar a la carta de al lado;
  - **un toque la cierra** (en el ordenador, también Escape).
- **Sin efectos de más:** mantener pulsada una carta **no la mete en el mazo** ni abre su ficha. Un toque normal sigue haciendo lo de siempre.
- **Al desplazar la lista:** si el dedo se mueve, no se abre.
- **En móviles lentos:** se tiene en cuenta lo que dura de verdad la pulsación, aunque el móvil vaya cargado.
- **Sin el menú del navegador:** ya no sale el menú de «guardar imagen» al mantener pulsada una carta.
- **La primera vez** que entras en la colección o en un mazo, un aviso lo explica.

## Pruebas
- `t34_zoom.py` comprueba:
  - **Colección:** la pulsación larga abre la foto de la carta y no su ficha; deslizar pasa a la siguiente y un toque cierra.
  - **Botón derecho:** también abre la carta en grande.
  - **Editar un mazo:** la pulsación larga no mete la carta y el toque sí; tampoco con el dedo.
  - **Desplazar:** si el dedo se mueve, no se abre.
  - **Sobre:** en el resumen, tocar abre la carta y se puede pasar a la siguiente.
- Todo lo anterior y las regresiones de un jugador: iguales.
