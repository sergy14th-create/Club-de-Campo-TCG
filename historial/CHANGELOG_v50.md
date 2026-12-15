# Club de Campo · v50 · Tres celebraciones nuevas en 3D: Explosión, Mesa en llamas y Cuervos

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v50.html` al construirlo
**Base:** v49

Tres celebraciones de victoria nuevas, hechas en 3D sobre la mesa y pensadas para parecer de verdad. Se eligen en Premios › Celebraciones, como las demás, y tienen su botón «Ver» para probarlas.

## Cómo se hacen
- **Fuego y humo:**
  - cada bocanada es una imagen que mira siempre a la cámara, con ruido animado dentro;
  - por eso se deshilacha y hierve, y se enfría de blanco a amarillo, naranja y rojo oscuro;
  - el humo se ve más claro por arriba y tapa lo que tiene detrás;
  - no se corta en seco contra la mesa.
- **Llamas:** lenguas verticales con turbulencia que sube y puntas que se sueltan. Cada foco lleva dos o tres lenguas distintas para que no parezcan conos.
- **La mesa:**
  - se tiñe con el resplandor del fuego;
  - queda chamuscada un rato;
  - la luz del fogonazo la ilumina en los equipos que llevan luces extra.
- **Velo:** el resto de la escena se oscurece un poco mientras dura, para que el fuego o los cuervos destaquen.
- **Cuervos:** modelos 3D hechos aquí, con cuerpo, pico, cola en abanico y alas de dos tramos con las plumas de la punta abiertas en dedos.
  - Aletean, planean, se ladean al girar y proyectan sombra sobre la mesa.
- **En el móvil en vertical:** la cámara está más lejos, así que la explosión, las llamas y los cuervos salen un poco más grandes. En equipos modestos se usan menos partículas.
- **Con «reducir movimiento»:** sale el confeti plano de siempre.

## Explosión
- **La carga:**
  - un núcleo que brilla y late en mitad de la mesa;
  - chispas que se meten hacia dentro;
  - todo se oscurece un poco.
- **El estallido:**
  - destello, onda en la mesa y temblor de cámara;
  - una bola de fuego grande que sube como un hongo, con su columna;
  - humo negro y polvo que corre por el tapete;
  - cientos de chispas y ascuas;
  - cascotes que salen volando, algunos ardiendo, rebotan y se quedan en la mesa.
- **Dos explosiones más pequeñas** a los lados, justo después.
- **Al final:** la mesa queda chamuscada y el humo se disipa.
- **Sonido:** chasquido, golpe grave que cae, estruendo largo y cascotes.

## Mesa en llamas
- **Primero, ascuas:** brasas rojas que laten en varios puntos de la mesa y saltan chispas.
- **El fuego se extiende:** de esas brasas prenden llamas por todo el tablero, cada vez más.
- **A los tres segundos, la gran llama:**
  - las llamas del centro se juntan en un fuego alto;
  - las demás crecen;
  - suben muchas ascuas y humo.
- **Se apaga:** las llamas bajan y quedan brasas y la mesa chamuscada.
- **Sonido:** chisporroteo que crece hasta un rugido con un zumbido al prender del todo, y se apaga.

## Cuervos
- **La bandada:** unos veinticinco cuervos negros entran por los lados, dan vueltas sobre el tablero (unos aleteando, otros planeando) y se van por el fondo.
- **Dos te pasan rozando** la cámara, uno por cada lado.
- **Uno se posa delante de ti:**
  - frena con las alas abiertas, saca las patas y pliega las alas;
  - grazna dos veces abriendo el pico;
  - da un saltito girándose y sale volando.
- **Plumas:** caen algunas negras que se quedan en la mesa.
- **Sonido:** aleteo de la bandada que cruza de izquierda a derecha, y graznidos ásperos con tres voces distintas.

## En Premios
- **Explosión:** 500 ClubCamperas o ganar 10 partidas contra la IA.
- **Mesa en llamas:** 600 ClubCamperas o superar el capítulo 10 del modo historia.
- **Cuervos:** 500 ClubCamperas o reunir 10 legendarias.
- Cada una lleva su dibujo (💥, 🔥, 🐦‍⬛) y su botón «Ver».

## Archivos
- **`codigo/src/v50_fiesta.js`:** las tres celebraciones, los premios y el lanzador.
- **`codigo/src/v50_sonidos.inc.js`:** los cuatro sonidos nuevos, dentro del motor de sonido.
- **`codigo/build_v50.py`:** junta todo.

## Pruebas
- **`t50_fiesta50.py`:** para el bucle de dibujo y avanza el reloj de la fiesta a mano.
  - **Premios:** las tres nuevas en Celebraciones, con dibujo, precio, requisito y «Ver».
  - **Vista previa:** «Ver» aparta el menú y el menú vuelve al acabar.
  - **Explosión:** la carga, el estallido (bocanadas de fuego y humo, cascotes, resplandor, chamuscado y píxeles de fuego en la foto), el humo después y todo limpio al final.
  - **Mesa en llamas:** cada vez más llamas (de las ascuas a la gran llama), velo y humo; al final quedan brasas y chamuscado, y se limpia.
  - **Cuervos:** la bandada, el que se posa delante (dentro de la pantalla y con patas), el que se va y las plumas.
  - **Cambiar de celebración a mitad** no deja restos.
  - **«Reducir movimiento»:** sale el confeti plano.
  - **El móvil en vertical:** sale todo un poco más grande.
  - **Sonidos:** los graba y los mide.
    - La explosión, sobre todo graves.
    - El graznido, en la banda de la voz.
    - El fuego, que crece hacia los tres segundos y se apaga.
    - Ninguno satura, y no fallan si el audio aún no está activado.
- **El resto:** la batería de la v49, repetida sobre la v50 (`t49_menu49.py` pasa a llamarse `t50_v49menu49.py`).
  - Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41), y el bot da el mismo resultado en sus dos vueltas.
  - `t50_red.py`, `t50_v46sonrisa_red.py` y `t50_mirar_trueque.py` fallaron en la batería por el ritmo de la máquina (la conexión de mentira y los turnos de la IA). Salieron bien al repetirlas solas.
