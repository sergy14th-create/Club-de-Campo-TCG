# Club de Campo · v47 · Cada escenario suena a su sitio

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v47.html` al construirlo
**Base:** v46

## En los menús, la música de siempre
- **En el inicio y en todos los menús** suena la guitarra de siempre, con su ambiente.
- **Al entrar en una partida:** la guitarra se apaga y entra el sonido del escenario.
- **Al volver al menú:** vuelve la guitarra.
- **La terraza del Club** no venía en la lista y se queda con su sonido de siempre: la guitarra, los grillos y el murmullo.

## El sonido de cada escenario en partida
Todo se sintetiza en el propio juego, como el resto de sonidos: no hay archivos de audio que descargar y no se repite igual.
- **Dentro del bar:**
  - música de bar de fondo, como si saliera de los altavoces: bossa con guitarra, piano eléctrico, shaker y escobillas;
  - charla de la gente y alguna risa;
  - vasos que brindan o se dejan en la barra, tazas y cucharillas;
  - la cafetera, la caja registradora y el grifo de cerveza.
- **En la montaña:**
  - viento a rachas y las hojas de los árboles, que se mueven con él;
  - pájaros de varios tipos y, de vez en cuando, un cuco;
  - grillos y la hoguera baja.
- **Casa rural:**
  - guitarra folk punteada y, una vuelta sí y otra no, una flauta por encima;
  - la chimenea: el fuego, los chasquidos de la leña y algún tronco que se mueve;
  - conversación y risas;
  - juegos: el futbolín (a veces con gol), los dados y el barajar de las cartas.
- **Cervecería alemana:**
  - una polka con tuba, acordeón, trompeta, caja y bombo;
  - en la segunda vuelta de cada pieza, la gente da palmas y golpes en la mesa; al acabar, ovación y brindis;
  - jaleo: mucha charla, gritos de ánimo y risas;
  - jarras que chocan y que se dejan en la mesa, y algún brindis de grupo.
- **En la playa:**
  - olas que suben, rompen y se retiran con la espuma;
  - el rumor del mar y el viento;
  - la arena que arrastra el viento en las rachas;
  - alguna gaviota a lo lejos.
- **Plaza Mayor de Salamanca:**
  - una tuna tocando en la plaza: bandurrias en trémolo a dos voces, guitarras y pandereta;
  - va alternando un vals y un pasacalle, y al acabar cada pieza, aplausos y «¡bravo!»;
  - gente animada, niños, pasos por las losas, palomas y, de vez en cuando, las campanas a lo lejos;
  - el eco de los soportales.
- **Bar Lucky:**
  - rock: batería, bajo y dos guitarras con distorsión;
  - riff, estrofa, estribillo (con punteo una vuelta sí y otra no) y redoble;
  - en la calle, a la puerta del bar: charla, risas, vasos, jarras y pasos.

## Detalles
- **Ver en 3D:** en Premios, al ver un escenario en 3D se oye su sonido mientras lo miras.
- **Volumen:** la música de cada escenario sigue el deslizador de Música y el resto el de Ambiente, en Ajustes. En combate se apartan como siempre.
- **Rendimiento:**
  - los sonidos de cada sitio se preparan poco a poco al entrar, sin tirones;
  - van a menos calidad donde no se nota, para gastar la mitad de memoria;
  - al salir se suelta la memoria que ocupaban.
- **Modo ahorro:** el escenario no lleva reverberación propia y hay menos sonidos sueltos.

## Pruebas
- **`t47_sonidos.py`:**
  - el menú con la guitarra;
  - una partida en el bar: suena el bar y la guitarra se calla; al volver al menú, vuelve;
  - la terraza con su sonido de siempre;
  - los 7 escenarios grabados, con su nivel, sin saturar y con música donde la llevan;
  - la música a cero y el combate;
  - la vista previa en 3D;
  - las pruebas automáticas y el modo ahorro;
  - cambios rápidos de escenario.
- **El resto:** la batería de la v46, repetida sobre la v47. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41) y el bot da la misma partida. `t47_v39cambios.py` falló una vez dentro de la batería por el ritmo de la máquina; sola pasa.
