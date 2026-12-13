# Club de Campo · v29 · Cada carta con su foto

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v29.html` al construirlo
**Base:** v28

## 1. Fotos revisadas una por una
- Se han revisado las 246 cartas: se ha leído el título impreso en cada foto y se ha comparado con el nombre, el tipo y el texto de la carta (los del Excel). También las 60 cartas rojas (Personajes, Lugares y Elementos), que estaban bien.
- **Corregidas con su foto de verdad** (estaba guardada con otro nombre):
  - **Viryeñía nabad** (nº 84): tenía el Funko de Jose Angel; ahora tiene la suya.
  - **¡A sus órdenes!** (nº 134): tenía «Humor negro»; ahora tiene la suya (la que tenía «De aquí no nos mueven»).
  - **La Tuna** (nº 225): tenía «Obra de arte»; ahora tiene la suya.
- **Sin foto todavía** (tenían la foto de otra carta y la suya no estaba entre las del juego): se dibujan con el mismo diseño que las cartas impresas (marco de su color, título, tipo, texto, valor y número) hasta tener su foto:
  - La búsqueda del Doble (nº 24), que tenía «El prestidigitador».
  - Mañueclín (nº 39), que tenía «El Mesuten».
  - La Penúltima (nº 64), que tenía «Recaída».
  - Motumbo (nº 96), que tenía «Maní Chustïïx».
  - Las llamas del pecado (nº 109), que tenía «Día del juicio final».
  - Sir Agustiner Von Hofbräuhaus (nº 127), que tenía «Valle van Gogh».
  - Vir (Funko) (nº 141), que tenía el Funko de Jose Angel.
  - De aquí no nos mueven (nº 216), que tenía «¡A sus órdenes!».
  - Caseteo rural (nº 219), que tenía «Cambio de Aires».
  - La Catapulta Infernal (nº 227), que tenía «Bomba de Humo».
  - Fiestas de pueblo (nº 229) y Fiestas de Salamanca (nº 238), que tenían «Lunes de Aguas».
  - Irresponsabilidad responsable (nº 245), que tenía «Malas influencias».

## 2. Recurso de últimas
- Ya no pone «(McAuto)». Las coletillas de los tres tampoco cuadraban con las fotos («Pizza» estaba en la de la hamburguesa y «Nachos» en la de la pizza), así que los tres se llaman **Recurso de últimas**, como en la carta impresa. Cada uno conserva su foto, su texto y su valor: +2, +3 y +1.

## Pruebas
- `t29_fotos.py`: las tres corregidas usan su foto, ninguna carta comparte foto con otra distinta, solo esas 13 se dibujan sin foto y se ven bien en la colección y en las miniaturas, y los tres «Recurso de últimas».
- Todo lo anterior (en línea, partidas enteras, intercambios, fundas, versiones) y las regresiones de un jugador: iguales.
