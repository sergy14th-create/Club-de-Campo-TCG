# Club de Campo · v38 · Escudo nuevo, «CLVB DE CAMPO · EL JUEGO» y el fondo de la catedral

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v38.html` al construirlo
**Base:** v37

## El escudo, más realista
- **Oro con relieve:**
  - un borde biselado con brillos y sombras;
  - una sombra debajo del escudo;
  - el campo azul con el rayado heráldico del azur y sombra interior.
- **Laurel verde y mucho más tupido:**
  - tres hojas por nudo (hacia fuera, hacia dentro y de frente), 20 nudos por rama;
  - dos tonos de verde, con el nervio de cada hoja;
  - unas bayas.
- **Estrella** tallada en facetas.
- **Cartas de detrás** con trama, marco y rombo.
- **Medallón Ferlaner** con aro de oro biselado y sombra. Sigue girando.
- **El pergamino:** una cinta roja con pliegues y colas en cola de golondrina.
  - Dice **«CLVB DE CAMPO»** en lugar de «MMXXVI».
  - Las letras van una a una sobre el arco, medidas con la propia fuente para que queden centradas.
- **Dónde sale:** en la pantalla de carga y en la cabecera del menú, con las mismas animaciones de antes.
- **De dónde sale:** `tools/emblema38.py` lo genera en `assets38/emblema.svg`.

## El título: «CLVB DE CAMPO · EL JUEGO»
- **Letra romana**, como la de tu imagen: Cinzel, de licencia libre (OFL), incrustada para que funcione sin conexión.
- **Cómo es:**
  - «CLVB DE CAMPO» en azul marino con un halo claro;
  - debajo, «EL JUEGO» en blanco, más grande, pero no tanto como en la foto.
- **Dónde:** en la pantalla de carga y en la cabecera del menú (portada y entrar o crear cuenta).
- **Lo que sustituye:** «Club de Campo / Gran partida de naipes» y «Esta noche, en la terraza».

## El fondo de la catedral
- **Qué imagen:**
  - en vertical (móvil), la imagen vertical;
  - en horizontal (web), la panorámica.
- **Dónde sale:** en la pantalla de carga, la portada y la de entrar o crear cuenta. El resto del menú sigue con su fondo oscuro, para que se lea bien.
- **Pantalla de carga:**
  - el escudo y el título van arriba, en el cielo, y la barra de carga abajo, sobre el campo;
  - así se ven el sol y la catedral.
  - En horizontal, el escudo va al lado del título.
- **Portada en horizontal:** escudo y título también van uno al lado del otro, para que «EL JUEGO» no caiga encima del sol.
- **Peso:** 135 KB el vertical y 65 KB el panorámico, en webp.

## Pruebas
- **`t38_inicio.py`, la pantalla de carga** en vertical y en horizontal:
  - el escudo nuevo:
    - sin MMXXVI;
    - el pergamino dice «CLVB DE CAMPO»;
    - el laurel es verde;
    - conserva las piezas animadas;
  - el título y su fuente;
  - el fondo;
  - la colocación: arriba el escudo y el título, abajo la barra.
- **`t38_inicio.py`, el menú:**
  - la de entrar y la portada tienen el título, el fondo y una colocación que no tapa el sol;
  - el resto de páginas, sin el fondo;
  - ningún id repetido.
- **El resto:** la batería de la v37, repetida sobre la v38.

