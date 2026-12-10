# Club de Campo · v16 · La carta del rival a la vista, sobres sin mancha y tutorial

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v16.html` al construirlo
**Base:** v15

## 1. Ves la carta que te lanzan
La ventana «Turno de respuesta» («Zurdo te lanza un hechizo… ¿Respondes?») ya no enseña solo el nombre. Ahora muestra **la carta del rival**, y si la tocas la ves en grande para leer su efecto antes de decidir si la anulas, la esquivas o la devuelves.
- **Si te atacan:** sale la criatura que te ataca.
- **Si te lanzan un hechizo o una instantánea, o usan una habilidad contra ti:** sale esa carta.
- **Si no tienes nada con qué responder:** no sale ninguna ventana, igual que antes.

## 2. Sobres que se abren sin mancha negra
Al rasgar el sobre aparecía una «boca» negra difuminada justo en el corte, que tapaba el dorso de las cartas al salir. Ahora:
- El sobre se corta por una **línea dentada**, como los de verdad, y el trozo que sale volando encaja con ese corte.
- En el borde se ve el **labio plateado** del envoltorio (dorado en los sobres dorados).
- Debajo queda una **sombra muy suave**, no una mancha, y las cartas asoman limpias.

## 3. Tutorial: cómo se juega, paso a paso
Sale del manual «Club de Campo · El juego» y está contado como se juega en la app. Son **13 temas y 39 pasos**, cada uno con dibujos hechos con las cartas de verdad:
1. De qué va y cómo se gana
2. Las cartas
3. Tu sitio en la mesa
4. Las tres fases de la noche: una mesa en la que tocas Fase 1, 2 o 3 y ves a quién puedes atacar
5. Tu turno, paso a paso (Preparar, Robar, Trato, Hechizo, Atacar)
6. Tratos y prueba de confianza
7. Hechizos
8. Instantáneas y respuestas
9. Objetos
10. El combate: con la **Rueda de los 5 tipos**; tocas un tipo y ves a quién gana y contra quién pierde
11. Personaje, Lugar y Elemento
12. Cartas especiales (Jose Escalera Real, Carta Corrupta, Fin de partida)
13. Fin de la partida y recuento

Cómo funciona:
- **Una pregunta al final de cada tema** para comprobar que lo has pillado. Si aciertas, el tema queda marcado ✓.
- **Para moverte:** botones Anterior/Siguiente, deslizar el dedo en el móvil, flechas del teclado o el índice «☰ Temas». Toca cualquier carta para verla en grande.
- **Te recuerda por dónde ibas.**
- **Dónde está:**
  - en el menú principal, arriba del todo («📖 Cómo se juega», con tu progreso);
  - en Ajustes, para abrirlo también en mitad de una partida.

## Pruebas hechas
- **Ventana de respuesta**
  - Con un hechizo y con un ataque: aparece la carta y se amplía al tocarla.
  - «No responder» sigue funcionando igual.
  - Sin cartas de respuesta, no sale ventana.
- **Sobres:** normal y dorado, antes y después, en el momento en que asoman las cartas.
- **Tutorial**
  - Recorrido completo de los 13 temas contestando todas las preguntas, sin errores.
  - Capturas en ordenador y en móvil.
  - Botón en el menú y en Ajustes.
- **Regresiones**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: el mismo resultado que en la v15.
  - Partida contra la IA y modo historia: sin errores.
