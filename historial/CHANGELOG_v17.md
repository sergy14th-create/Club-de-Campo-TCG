# Club de Campo · v17 · Intercambios, premios con su porqué, Google sin perder nada, la capital a mano y ¡VICTORIA!

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v17.html` al construirlo
**Base:** v16

## 1. Intercambio de cartas entre jugadores
Hay una pestaña nueva en Colección y mazos: **🤝 Intercambios**. También se llega desde cualquier carta tuya, con el botón «🤝 Intercambiar».

**Cuánto cuesta.** Cada uno paga según lo rara que sea la carta que **recibe**:

| Común | Poco común | Rara | Legendaria | Superlegendaria |
|---|---|---|---|---|
| 20 🏅 | 50 🏅 | 120 🏅 | 300 🏅 | 750 🏅 |

**Con un código, entre dos móviles:**
1. Eliges qué carta das (de las tuyas) y qué quieres a cambio. Puede ser cualquier carta del juego, o nada si es un regalo.
2. Te sale un código, listo para mandar por WhatsApp con el botón Compartir o Copiar. Tu carta y lo que te cuesta quedan reservados.
3. Tu colega lo pega en «📥 Tengo un código», ve las dos cartas y lo que le cuesta, y acepta. Le sale otro código de vuelta.
4. Pegas ese código de vuelta y te llega su carta.

Más cosas:
- Las propuestas pendientes salen en la pestaña. Se pueden volver a mandar o **anular**; al anular te devuelve la carta y los puntos.
- **Para que no haya trampas:**
  - un código no se puede aceptar dos veces;
  - nadie puede aceptar su propia propuesta;
  - un código mal copiado o tocado a mano se rechaza;
  - si te piden una carta que no tienes, no puedes aceptar.
- **Te avisa** si la carta que das es tu única copia o si un mazo tuyo se quedaría sin ella.

**En el mismo móvil:** con otra cuenta guardada en el mismo dispositivo, los dos delante. Se hace en el acto. Para confirmarlo, el otro pone su contraseña, o marca que está de acuerdo si su cuenta no tiene contraseña.

## 2. Premios conseguidos: el requisito, tachado
Las fundas y los demás premios que ya tienes enseñan ahora **por qué los tienes**:
- el requisito que cumpliste, tachado con un ✓ (por ejemplo, «✓ ~~Abre 5 sobres~~»);
- o «🏅 Comprado por 600 🏅» si lo compraste.

## 3. Entrar con Google sin perder lo que llevas
- **Si ibas como invitado y entras con Google por primera vez:** tus cartas, puntos, premios, mazos y progreso pasan tal cual a tu cuenta nueva.
- **Si esa cuenta de Google ya estaba en el dispositivo:** te pregunta si quieres juntar lo de invitado con tu cuenta (se suman cartas y puntos y se une todo lo conseguido) o entrar sin juntarlo.
- **La partida que tengas a medias** sigue guardada: entras y la continúas.
- **Mi cuenta (invitado)** tiene ahora su sección «Entrar con Google».
- **El ID de cliente de Google** se puede dejar puesto de serie para todos: si existe el archivo `codigo/google_client_id.txt`, la construcción lo mete en el juego.

## 4. «¡Y no te olvides del imán!»: la capital, a mano
Cuando te toca volver de vacaciones, **escribes la capital** y el juego la corrige.
- Tienes **10 segundos**, con su cuenta atrás. Si se acaba el tiempo o está mal escrita, es fallo: pierdes el turno y lo intentas en el siguiente, como siempre.
- **Qué se cuenta como bien:** da igual las mayúsculas y las tildes, y valen las otras formas de escribirlas (Reykjavík, Hanoi, Ljubljana, Abuja, Valletta, Ulaanbaatar…).
- **La IA** sigue a su suerte.

## 5. ¡VICTORIA! en grande
Cuando ganas una partida, además del confeti aparece **«¡VICTORIA!»** a toda pantalla, con letras doradas que caen una a una, y debajo cuántos puntos has hecho. El cartel final también lo lleva arriba. En partidas de varios en el mismo móvil pone quién ha ganado.

## 6. El Elemento de Naiara
Ya se llama **Patito Soviético** 🦆, como en su carta y en el manual. Antes ponía «Arma blanca».

## Pruebas hechas
- **Intercambio con código entre dos navegadores distintos** (como dos móviles):
  - se reservan la carta y los puntos, y los dos se cobran bien;
  - se cierra con el código de vuelta;
  - el mismo código no se puede aceptar dos veces, ni el tuyo propio;
  - anular devuelve la carta y los puntos.
- **Intercambio en el mismo móvil:** contraseña mala rechazada; con la buena, cartas y puntos correctos en las dos cuentas.
- **Premios:** requisito tachado y «Comprado por…».
- **Google** (con una cuenta de prueba):
  - entrar desde invitado conserva todo;
  - volver a entrar pregunta y junta bien;
  - no se queda una copia aparte de invitado.
- **La capital:** acierto, error, tiempo agotado y otras formas de escribirla.
- **¡VICTORIA!:** en pantalla y en el cartel final.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: dos partidas seguidas dan el mismo resultado. Cambia respecto a la v16 solo por el nuevo nombre del Elemento de Naiara; sin ese cambio sale idéntico.
  - Partida contra la IA y modo historia: sin errores.
