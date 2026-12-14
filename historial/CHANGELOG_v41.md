# Club de Campo · v41 · Funda azulgrana con luz, la de Personaje toda roja y «tu imagen en el centro»

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v41.html` al construirlo
**Base:** v40

## Funda azulgrana
- **Rayos de luz blanca:** detrás del escudo sale un estallido de rayos con un halo y destellos, para que el escudo tenga más presencia.
- **La de Personaje, toda roja:**
  - antes era a rayas, como la normal;
  - ahora es roja, más clara en el centro y con un rayado suave, para distinguirla de un vistazo;
  - la normal sigue a rayas azulgrana.
- **El escudo propio del Club** sigue en el centro, con las cinco estrellas de oro encima.

## Tu imagen en el centro (azulgrana y merengue)
- **Dónde:** en Premios → Fundas, si la funda es tuya, aparece «🖼 Tu imagen en el centro».
- **Cómo funciona:**
  - eliges una imagen de tu dispositivo y sustituye al escudo del Club en las dos variantes de esa funda;
  - va con resplandor blanco y una sombra suave, y en la azulgrana, también con los rayos de luz;
  - se ve en la mesa, en tu mano, en el abanico de «robar a ciegas», en «Ver en 3D» y en la tienda;
  - las PNG con fondo transparente quedan mejor.
- **Solo en tu dispositivo:**
  - la imagen se guarda en el navegador, reducida a 480 px como mucho;
  - no va a la cuenta, ni a la nube, ni a la partida en línea;
  - los demás jugadores siguen viendo el escudo del Club.
- **Cambiarla o quitarla:** «🖼 Cambiar imagen» y «✕ Quitar» (al quitarla vuelve el escudo del Club).

## Pruebas
- **`t41_fundas_luz.py`:**
  - la de Personaje es roja y la normal, a rayas;
  - con los rayos, el anillo alrededor del escudo sale más claro;
  - sin imagen propia, sale el escudo del Club;
  - el botón sale en Premios solo si la funda es tuya;
  - la imagen se elige con el selector de archivos y sale en las dos variantes;
  - no entra en la colección ni en la partida en línea;
  - la merengue va aparte;
  - se ve en la mesa y en el abanico;
  - al quitarla, vuelve el escudo.
- **El resto:** la batería de la v40, repetida sobre la v41.
