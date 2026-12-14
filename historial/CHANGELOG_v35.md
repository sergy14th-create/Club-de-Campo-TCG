# Club de Campo · v35 · Charry Blinders de pago, De aquí no nos mueven, hechizos del rival en grande y reglas de mazo

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v35.html` al construirlo
**Base:** v34

## Los Charry Blinders: librarse pagando 2 fichas Ferlaner
- **Cada turno** se pregunta a quien tiene la criatura hechizada: «¿le das 2 fichas Ferlaner a X para librarte?».
  - Si dice **Sí**, paga 2 fichas a quien lanzó el hechizo y su criatura vuelve a funcionar.
  - Si dice **No**, sigue igual que hasta ahora: con la carta y la criatura inutilizada.
- **Sin 2 fichas** no se pregunta, y el registro lo dice.
- **El botón** de la barra pone «🎩 Librarse (2 Ferlaner)» y sale apagado si no te llega.
- **En línea** también se le pregunta al jugador desde su móvil.
- **La IA** paga si tiene 2 fichas.

## De aquí no nos mueven: solo en sitios abiertos
- **Dónde vale:** solo si la partida es en un **sitio abierto**: la terraza, la plaza, la playa, la montaña o el Lucky.
- **En un sitio cerrado** (la casa rural, el bar o la cervecería) avisa de que no vale y la carta **vuelve a la mano**.
- **En un sitio abierto** robas **2 cartas rojas** del mazo (personaje, lugar o elemento), y un aviso te dice cuáles.
  - **Si solo queda 1**, robas esa y se avisa: «⚠️ Era la última: ya no quedan más cartas rojas».
  - **Si no queda ninguna**, se avisa y la carta vuelve a la mano.

## El hechizo del rival, delante de la pantalla
- Cuando un rival usa un **hechizo o una instantánea contra ti**, la carta aparece **en grande** con su foto antes de aplicarse. Pone «⚠️ Lele usa un hechizo contra ti».
- Si es un hechizo **para todos**, pone «… que os afecta a todos».
- **Se cierra** con «Entendido», o sola a los 12 segundos.
- **En línea** le sale en su móvil a quien recibe el hechizo.

## El panel del turno, arriba a la derecha
- **Se quita** el recuadro pequeño del registro que había arriba a la derecha.
- **En su sitio** va el panel del turno, que antes tapaba la mano. Ahora:
  - **mide lo mismo** que el recuadro de antes y muestra las 3 últimas jugadas, una línea cada una;
  - sale **en todos los turnos**, también en el tuyo («🎮 Tu turno»), en los de la IA («🤖») y en los de otros jugadores en línea («📱»);
  - **al tocarlo** se abre el historial completo de la partida, y al volver a tocarlo se cierra.

## Mazos: quitar una carta y las reglas para crear la baraja
- **Quitar una carta:** al editar un mazo, tocar una carta la mete y volver a tocarla la quita.
  - Con una carta que admite 2 copias: el primer toque mete 1, el segundo mete otra y el tercero las quita.
- **Reglas** (se ven con el botón «Reglas» y en una barra con los contadores):
  - **40 cartas exactas**;
  - **mínimo 20 criaturas**, contando las legendarias;
  - **máximo 3 legendarias**;
  - **máximo 10 hechizos, 6 instantáneas y 8 objetos**, y se puede llevar 0 de cada uno;
  - **como mucho 2 copias** de la misma carta.
- **Si una carta no cabe**, se dice por qué (por ejemplo «Como mucho 10 hechizos»).
- **En la lista de mazos** se ve qué le falta o le sobra a cada uno.

## Pruebas
- `t35_cambios.py` comprueba:
  - **El panel:** arriba a la derecha, sin el registro, también en tu turno, y se abre al tocarlo.
  - **Charry:**
    - «No» lo mantiene;
    - «Sí» paga 2 a quien lo lanzó;
    - sin 2 fichas no se pregunta;
    - la IA paga.
  - **De aquí no nos mueven:** en un sitio cerrado, con 2, con 1 y sin cartas rojas.
  - **El hechizo del rival:** sale en grande antes de aplicarse.
  - **Los mazos:** meter y quitar, los límites y la validación.
  - **En línea:** el invitado ve el hechizo del rival y paga para librarse de Charry desde su móvil.
- `t35r_cartas.py`: Charry ahora comprueba el pago (`pagado` 2, `cobrado` 2). Todo lo demás, igual que antes.

