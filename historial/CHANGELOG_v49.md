# Club de Campo · v49 · Los menús, con más personalidad

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v49.html` al construirlo
**Base:** v48

Rediseño de las pantallas del menú a partir de las imágenes de referencia. Solo cambia cómo se ven: los botones hacen lo mismo que antes y los datos son los de siempre. La mesa y los carteles de la partida no cambian.

## El estilo
- **Pergamino con marco de oro:**
  - esquinas mordidas, doble filete y, en cada esquina, un rombo pequeño con dos volutas;
  - una sombra suave para dar profundidad.
- **Cintas rojas para los títulos:**
  - placa con las puntas en ángulo y filete de oro;
  - letra romana (Cinzel) en mayúsculas;
  - van montadas sobre el borde de cada sección, centradas.
- **Letra:**
  - Crimson Pro (licencia OFL, en `codigo/assets49/`) para títulos y texto, con cursiva en las explicaciones;
  - Cinzel en las cintas y en el título.
- **Botones:** de oro para lo principal, de cuero oscuro para lo demás y rojos para borrar.
- **Iconos dibujados en un mismo estilo en vez de emojis:**
  - libro, copo de nieve, copa, cofre, rayo, casa, llave, wifi, móviles, mapa, cartas, luna, alfiler, candado y laurel;
  - salen en la portada, en Multijugador, en el modo historia, en el perfil y en el tutorial.
- **Fondo de las páginas:** el paisaje de la catedral desenfocado y más oscuro, para que el pergamino destaque. La portada y la pantalla de entrar lo llevan nítido.
- **Barra de arriba:** volver, el título centrado y las ClubCamperas, todo simétrico.

## La portada
- **Arriba:** el escudo al lado de «CLVB DE CAMPO · EL JUEGO», también en el móvil en vertical. «CLVB DE CAMPO» va en oro.
- **Evento de diciembre:** franja morada con el copo.
- **Cómo se juega:** el libro, cuántos temas llevas y una barra de progreso.
- **JUGAR:** dos tarjetas grandes.
  - **Un jugador:** una mesa de fieltro verde con una carta.
  - **Multijugador:** una mesa azul con dos cartas.
- **TU CLUB:** Sobres, Colección y mazos, Retos y recompensas, y Premios.
  - Sobres lleva el sobre; Colección, tres cartas en abanico (las más raras que tengas); Retos, la copa; Premios, el cofre.
  - Siguen los avisos con número.
- **En el PC o la tableta en horizontal:** todo cabe en una pantalla.
  - Arriba, el evento y el tutorial.
  - A la izquierda, JUGAR con sus dos tarjetas altas.
  - A la derecha, TU CLUB en dos filas.

## Un jugador y el modo historia
- **El modo historia tiene ahora su propia página.**
- **En Un jugador queda una tarjeta** con la foto del capítulo que te toca, cuántos llevas y el botón «Empezar la historia» o «Seguir la historia». Debajo siguen la partida rápida y tus personajes.
- **La página del modo historia:**
  - el título «La gran noche del Club»;
  - capítulos y personajes, con sus iconos;
  - «Juegas con».
  - Cada capítulo va en una fila:
    - el número, o una marca verde si ya está superado;
    - la foto del sitio, en sepia si aún está cerrado;
    - el nombre;
    - el premio, o el candado.
  - El capítulo que te toca va recuadrado en rojo.
- **El cartel de cada capítulo:**
  - cinta con la luna y el sitio;
  - la foto del escenario;
  - el relato;
  - los rivales en medallones con laurel, con su lugar;
  - lo que ganas;
  - «Volver» y «¡A jugar!».

## Las demás pantallas
- **Multijugador:**
  - En línea, Local, Escenario y Tu mazo, cada una con su cinta y su icono.
  - Las opciones llevan su icono dibujado. En el PC van en columnas.
  - **Escenarios:** casillas con la foto de cada sitio, cuatro por fila. Los que no tienes salen en sepia y con candado; el elegido, con borde de oro y una marca.
- **Sobres:** el sobre a la izquierda; el precio y «Abrir un sobre» a la derecha. Debajo, «Qué puede salir» con la tabla en pergamino.
- **Mi perfil** (antes «Mi cuenta»):
  - tu avatar en un medallón con laurel;
  - Google con su logo y una marca si está vinculada;
  - cambiar la contraseña;
  - «Cerrar sesión» y «Borrar la cuenta», con su icono.
- **Cómo se juega:**
  - cabecera con cerrar, el libro y «Temas»;
  - barra de progreso roja;
  - cinta con el tema;
  - título centrado;
  - volutas a los lados de la carta, que sale más grande.
- **Retos y recompensas:** la recompensa diaria y la lista de retos, en pergamino.
- **Entrar o crear cuenta, Colección, Premios, el evento y los carteles del menú:**
  - la misma letra, el mismo marco y los mismos botones;
  - en los carteles, el antetítulo va en cinta.
- **Modo ahorro** (Ajustes → gráficos): quita las sombras del pergamino.

## Más junto en el móvil (arreglo del mismo día)
- **La portada entera se ve de un vistazo en un móvil normal (360 px de ancho)** sin bajar, salvo el modo prueba.
  - Menos espacio entre bloques y alrededor de las cintas JUGAR y TU CLUB.
  - Escudo y título algo más pequeños.
  - Las tarjetas grandes y las casillas, más bajas.
- **Evento de diciembre y Cómo se juega,** más estrechos (unos 50 px de alto cada uno).
- **Cómo se juega:** «13 de 15 temas» y su barra quedan siempre dentro del recuadro. Si el aviso de tema nuevo no cabe, se corta con puntos suspensivos.
- **La cabecera vuelve a caber en una fila:** «en línea», tu perfil, ClubCamperas y el engranaje de Ajustes. Si no hay sitio, se recorta el nombre, no los botones.
- **Mi perfil y las demás páginas, más juntas en el móvil:** medallón más pequeño, menos relleno en los recuadros y botones algo más bajos.
- **`t49_menu49.py` lo comprueba** en un móvil de 360 x 703 con «12 en línea», 1.250 ClubCamperas y el aviso de tema nuevo:
  - la cabecera en una fila y dentro de la pantalla;
  - los temas dentro de su recuadro;
  - la última casilla, Premios, dentro de la pantalla sin bajar.

## Portada que llena la pantalla y Premios más compactos (segundo arreglo del mismo día)
- **Portada en el móvil:**
  - el escudo y el título son algo más grandes;
  - el sitio que sobra en pantallas más altas se reparte por encima y por debajo del escudo y el título, así que hay aire entre el título y el evento;
  - todo baja hasta el modo prueba, sin hueco debajo.
- **Premios en el móvil:**
  - **Casillas:** tres por fila, cuatro en Avatares y dos en Escenarios y Títulos.
  - **Textos más pequeños:**
    - la descripción, como mucho dos líneas;
    - el requisito y el logro tachado en verde, en letra pequeña y también como mucho dos líneas.
  - **Pestañas** más bajas.
  - En un móvil de 360 x 703 se ven sin bajar 12 avatares, 6 fundas, 6 fichas y 5 monedas (antes, unos 4, 3, 4 y 3).
- **`t49_menu49.py` lo comprueba:**
  - la portada llena una pantalla de 360 x 780 sin hueco debajo y con aire entre el título y el evento;
  - cuántos premios se ven de un vistazo.

## Tutorial y Retos en el móvil (tercer arreglo del mismo día)
- **Tutorial «Cómo se juega»:**
  - **Los dibujos vuelven a su letra de siempre.** Están medidos para ella y con la nueva se descuadraban: «No coinciden» y «¡Trato cerrado!» en la prueba de confianza, los puntos del recuento, la mesa de las fases...
  - **Los avisos de la prueba de confianza** se estrechaban porque compartían clase con el botón de cerrar. Ya no.
  - **Las volutas** solo salen junto a una carta sola, así que ya no se montan encima de los dibujos con varias cartas.
  - **«Cómo librarte»** se salía por los dos lados en el móvil (también en la v48). Ahora «Vuelve al mazo» baja a una segunda línea.
  - **Los tres Premios de «Personaje, Lugar y Elemento»** vuelven a caber en una fila.
  - **«Tú» en la mesa de las fases** ya no queda cortado.
  - **La cabecera y la cinta del tema** caben en una línea.
  - Recorridos los 52 pasos en un móvil de 360 px: nada se sale ni se solapa.
- **Retos y recompensas:**
  - **Filas más juntas:** el título, debajo la barra y la cuenta, y el premio a la derecha. En el móvil se ven unas 9 a la vez en vez de 6.
  - **Barra de rayitas:** una por cada cosa (15 temas, 15 rayitas; 5 Jose, 5 rayitas). Si son más de 25, la barra va en 10 tramos y el que está a medias se llena en parte.
  - **Colores:**
    - lo que aún no has conseguido, en blanco;
    - lo que ya puedes recoger, en oro y arriba del todo;
    - lo recogido, en gris y al final.
  - **Recompensa diaria:** el botón va al lado del título.
- **`t49_menu49.py` lo comprueba:**
  - todos los pasos del tutorial sin salirse;
  - las volutas solo con una carta;
  - los avisos de la prueba de confianza a lo ancho;
  - en Retos: el orden, el gris, cuántas rayitas lleva cada barra y cuántas están llenas.

## Dos dibujos del tutorial, rehechos (cuarto arreglo del mismo día)
- **«Para que no se te olvide»:** la Afinidad ya no son tres emojis. Son las tres cartas de verdad de Naiara en abanico: su Personaje, su Elemento (el Patito Soviético) y su Lugar (Bender).
- **«Cómo librarte» (la Carta Corrupta):**
  - el recuadro «Vuelve al mazo» pasa a ser un mazo boca abajo con nuestros dorsos azules, con «Vuelve al mazo» debajo;
  - la flecha sale de la Corrupta, baja y gira hacia la izquierda hasta el mazo.
- **`t49_menu49.py` lo comprueba:**
  - las tres cartas del abanico, dentro de su recuadro;
  - el mazo con su dorso;
  - la flecha entre la Corrupta y el mazo.

## Pruebas
- **`t49_menu49.py`:**
  - la portada en el móvil: el orden, el escudo al lado del título, la letra cargada, el marco, los iconos, el tutorial con su barra, las mesas, los avisos y el abanico;
  - cada casilla sigue llevando a su página;
  - Un jugador con su tarjeta y la página del modo historia: 10 filas con foto, 9 candados y el primer capítulo abierto;
  - el cartel del capítulo con los rivales y su botón de jugar;
  - Multijugador con sus iconos y escenarios en foto;
  - Sobres con el precio al lado;
  - Mi perfil como invitado y con cuenta y Google;
  - el tutorial y su pregunta;
  - que nada se sale de la pantalla en un móvil de 360 px en ninguna página del menú;
  - que los carteles de la partida siguen como estaban;
  - la portada en el PC: todo en una pantalla, JUGAR a la izquierda y TU CLUB a la derecha.
- **`t49_v38inicio.py`:** ahora espera el escudo al lado del título también en vertical.
- **El resto:** la batería de la v48, repetida sobre la v49.
  - Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - `t49_v46sonrisas.py` y `t49_mirar_trueque.py` fallaron en la batería por el ritmo de la máquina (los deslizamientos y la conexión de mentira) y salieron bien al repetirlas solas.
  - El bot (`t49r_bot.py`) no dio el mismo resultado en dos vueltas, igual que el de la v48 probado ahora en esta máquina. Una de las partidas de la v49 salió idéntica a una de la v48 (mismo resumen), así que el juego no ha cambiado.
