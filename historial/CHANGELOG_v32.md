# Club de Campo · v32 · Intercambio en directo con cualquier carta

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v32.html` al construirlo
**Base:** v31

## Se puede cambiar cualquier carta
- **Qué cambia:** en el intercambio en directo (lista «en línea» → 🔁 Intercambio) ya no solo salen las criaturas. Se puede ofrecer cualquier carta de la colección: criaturas (también legendarias y los Jose), hechizos, instantáneas y objetos.
- **Filtros:** encima de la lista hay filtros para encontrarlas rápido: **Todas · Criaturas · Hechizos · Instantáneas · Objetos**, con cuántas tienes de cada tipo. El buscador por nombre o número sigue igual.
- **Lo que cuesta recibirla:** la tarifa de siempre, según la rareza de la carta.
- **Textos:** los del aviso, la mesa de intercambio y la nota de la lista «en línea» hablan de «carta» en vez de «criatura».
- **Arreglo:** el precio que sale debajo de cada carta de la lista ya no se monta encima del texto de abajo.
- El intercambio con código (desde «Intercambiar» en la ficha de una carta) ya aceptaba cualquier carta.

## Pruebas
- `t32_mirar_trueque.py` comprueba:
  - que la lista muestra todas las cartas y que los filtros cuentan bien;
  - el aviso cuando un tipo no tiene cartas;
  - un intercambio completo de un **hechizo** por un **objeto**, con sus tarifas.
- Todo lo anterior (en línea, partidas enteras, fundas, fotos, mono, tutorial) y las regresiones de un jugador: iguales.
