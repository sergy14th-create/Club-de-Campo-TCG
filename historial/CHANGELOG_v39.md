# Club de Campo · v39 · La patata caliente equipada, robar a ciegas y Neo Nàjerayx que no olvida

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v39.html` al construirlo
**Base:** v38

## Patata caliente: un objeto equipado que se va pasando
- **Al jugarla**, se **equipa a la criatura de un rival** y se queda pegada a ella, como cualquier objeto.
- **Quien la lleve** puede, en su turno, **pasársela a otra criatura**:
  - con el botón «🥔 Pasar la patata»;
  - en la Preparación, gastando su objeto del turno;
  - nunca a la criatura de quien se la pasó.
- **No se quita** como los demás objetos: solo se pasa.
- **El reloj:**
  - a los 9 minutos pasa el coche de la policía y explota;
  - muere la criatura que la lleve en ese momento;
  - pasarla no reinicia el reloj.
- **Si su criatura muere antes** (en un combate, por ejemplo), la patata se va con ella al cementerio, como todo objeto.
- **La IA**, si su criatura la lleva, se la quita de encima en su Preparación.
- **Partidas guardadas** con la patata de antes (en manos de un jugador): se le pega a su criatura.
- **Textos:** la descripción de la carta, el aviso del reloj y el tutorial («Cartas que se quedan encima») lo cuentan así.

## Robar a ciegas de la mano de un rival
- **Cuándo:** cada vez que una persona roba una carta **al azar** de la mano de un rival. Vale para:
  - Pásate una, ¡A sus órdenes!, Espero que vengáis, Scouts, Limosna charra, Malhablado, Bimbas y Lolas, Payo Guirí Ratero…;
  - y en un trato con la IA pidiendo «una al azar».
- **Qué ves:** su mano **boca abajo, en abanico y con el dorso de tu funda**.
  - Tocas una, se da la vuelta, ves cuál era («Te llevas … de …») y se va a tu mano.
  - Si robas dos, eliges dos veces.
- **La IA** sigue robando al azar, sin ventanas.
- **En línea**, lo elige el invitado en su móvil. La ventana viaja sin los datos de las cartas boca abajo, así que nadie puede espiarlas.
- **El tutorial** lo cuenta en «Trucos de la mesa».

## Neo Nàjerayx: lo descartado se queda
- **+1 para siempre:** cada carta que descartes de tu mano le suma +1 de poder **para siempre**, mientras Neo siga en juego.
- **Con el botón** «Descartar para sumar» del combate: si descartas 3 este turno, el turno siguiente sigue con +3 y puedes seguir sumando.
- **Cualquier descarte cuenta:** el de pasarte de 6 cartas, el de tres iguales…
- **En el desglose** del combate sale como «N cartas descartadas (se quedan)».

## Pruebas
- **`t39_cambios.py`, la patata:**
  - equiparla;
  - pasarla en la Preparación, sin devolverla;
  - fuera de la Preparación no se puede;
  - no se quita;
  - la IA se la pasa;
  - explota con su criatura;
  - si su criatura muere antes, se va al cementerio.
- **`t39_cambios.py`, robar a ciegas:**
  - el abanico boca abajo con el dorso;
  - te llevas justo la que eliges;
  - la carta se da la vuelta;
  - la IA roba al azar;
  - con Pásate una y Espero que vengáis (dos veces);
  - en un trato con la IA.
- **`t39_cambios.py`, lo demás:**
  - Neo acumula y lo guarda de un turno a otro;
  - el tutorial;
  - en línea, el invitado elige en su móvil.
- **El resto:** la batería de la v38, repetida sobre la v39.

