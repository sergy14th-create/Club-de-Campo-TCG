# Club de Campo · v33 · Librarse de la Carta Corrupta y el tutorial que lo cuenta

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v33.html` al construirlo
**Base:** v32

## 1. Regla nueva: librarse de la Carta Corrupta
- Quien tiene la Carta Corrupta puede librarse de ella, si quiere, **descartándose de 3 fichas Ferlaner**.
- La Corrupta **no va al cementerio**: **vuelve barajada al mazo**, así que sigue en juego y le puede tocar a cualquiera (también a quien la soltó).
- Se hace **en tu turno**, con el botón **«☠️ Librarse de la Corrupta (3 Ferlaner)»** de la barra de acciones. Antes de pagar pregunta: «¿Pagas 3 fichas Ferlaner para librarte?» («Pagar 3» / «Me la quedo»). Sin 3 fichas, el botón sale apagado.
- **Las fichas:** las 3 se pierden; no se las lleva nadie.
- **Con 10 o más fichas:** si después de pagar sigues teniendo 10 fichas Ferlaner o más, ganas en el acto.
- **Si intentas descartarla** como una carta más, el registro explica cómo librarte.
- **La IA:** también lo hace cuando le compensa (si tiene 6 fichas o más, o si quedan 12 cartas o menos en el mazo).
- **En línea:** el invitado lo hace desde su móvil y la pregunta le sale a él. Fuera de su turno no puede.
- **El texto de la carta:** ahora dice «No puedes ganar mientras la tengas. Pásasela a alguien o paga 3 fichas Ferlaner: vuelve barajada al mazo.»

> **Cambio de regla respecto al manual:** el manual decía que la Corrupta no se puede descartar directamente. Ahora sí se puede, pagando 3 fichas Ferlaner, como pidió Ser.
> **SUPOSICIONES:** solo en tu turno (como las demás acciones de la barra) y las 3 fichas se pierden.

## 2. El tutorial
- **«Fin de la partida» → «Cuándo termina»:** la partida acaba también en cuanto alguien llega a **10 fichas Ferlaner**, que **gana en el acto**, salvo que tenga la Carta Corrupta en la mano. Con la Corrupta no gana y la partida sigue hasta que se libre de ella. Ya no se repite en «El recuento».
- **Tema nuevo: «☠️ La Carta Corrupta»**, justo antes de «Fin de la partida». Ahora el tutorial tiene 14 temas. Tiene tres pasos:
  - «Qué es»;
  - «Cómo librarte»: pasársela a otro o pagar 3 fichas Ferlaner;
  - «Vuelve al juego»: se mezcla otra vez con el mazo.
  Al final tiene su pregunta: «¿Qué pasa con la Corrupta si pagas 3 fichas?».
- **«Cartas especiales»:** el paso de la Corrupta ahora remite a su tema.
- **El premio del tutorial:** quien ya había recogido las ClubCamperas del tutorial no las vuelve a cobrar.

## Pruebas
- `t33_corrupta.py` comprueba:
  - **Tutorial:** los 14 temas, «Cuándo termina» con las 10 fichas y el tema nuevo con su pregunta.
  - **El botón:** apagado sin fichas; «Me la quedo» no cambia nada; «Pagar 3» deja 2 fichas y la Corrupta en el mazo, no en el cementerio.
  - **Reglas de la partida:** descartarla sin más no vale, y con 13 fichas, al pagar, se gana con 10.
  - **La IA:** con 7 fichas se libra; con 4 y mucho mazo, no.
  - **En línea:** el invitado se libra desde su móvil y fuera de su turno no puede.
- Todo lo anterior y las regresiones de un jugador: iguales.
