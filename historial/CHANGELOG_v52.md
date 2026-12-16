# Club de Campo · v52 · El Zurdo, sentado enfrente (capítulo 1 del modo historia)

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v52.html` al construirlo
**Base:** v51

En el capítulo 1 del modo historia («Esta noche, en la terraza») el Zurdo ya no es una mano de cartas flotando: está sentado enfrente, en 3D, sujetando sus cartas.

## El muñeco
- **Hecho en 3D dentro del juego,** a partir del vídeo de referencia: cabezón, flequillo a mechones, ojos negros brillantes, cejas, bigote y perilla, pendientes de aro y camiseta blanca.
- **No es el vídeo pegado.** Un vídeo no puede mover las manos según las cartas ni dejar de repetirse; un modelo 3D sí.
- **Tamaño:** todo lo grande que cabe sin meterse debajo de los paneles de arriba. En el móvil en vertical sale bastante más grande que en PC.

## Las manos y las cartas
- **Sujeta su mano de verdad:** las cartas son las mismas del juego, y sus manos van a las dos esquinas de abajo del abanico.
- **Se adapta al número de cartas:** con más cartas las manos se separan; con menos, se juntan. Si se queda sin cartas, las apoya en la mesa.
- **Al robar o jugar** una carta, las manos se recolocan con suavidad.
- **Los brazos** se doblan solos (hombro, codo y mano) para llegar a donde toque.

## Movimiento
- **Siempre vivo:** respira, se balancea un poco y parpadea a su aire (a veces dos veces seguidas). Ese movimiento de fondo no se repite nunca igual.
- **Gestos encadenados,** con pausas de entre 2 y 6 segundos. Hay 22 distintos:
  - mira a un lado, al otro, arriba, a sus cartas, a ti, a los montones;
  - sube las cejas, sube una sola, frunce el ceño;
  - suspira, piensa ladeando la cabeza, asiente, niega;
  - saca una carta para mirarla y la devuelve; cambia una carta de sitio;
  - se rasca la perilla, tamborilea con los dedos en la mesa;
  - se estira, se recoloca en la silla, gira el cuello, encoge los hombros;
  - se asoma a la mesa, intenta espiarte y da una cabezada.
- **La primera vuelta** dura algo más de cuatro minutos y no repite dos gestos seguidos. Después los gestos se barajan, así que cada vuelta sale en otro orden.

## El canguro
- **Asoma por detrás de la mesa** de vez en cuando, por un lado o por el otro. En la primera vuelta sale cuatro veces.
- **Cuatro escenas:**
  - saluda con la mano y da saltitos;
  - le cotillea las cartas, y el Zurdo se gira para tapárselas;
  - el Zurdo le enseña una carta y el canguro asiente y salta;
  - juega al escondite: sale por un lado cuando el Zurdo mira al otro.

## Detalles
- **Solo en el capítulo 1.** En los demás capítulos y en las partidas sueltas todo sigue como estaba.
- **Con «reducir movimiento»:** respira y parpadea, pero no hace gestos ni sale el canguro.
- **Las reglas y la IA no cambian:** es solo presentación.

## Archivos
- **`codigo/src/v52_zurdo.js`:** el muñeco, el canguro, los gestos y la colocación de las manos.
- **`codigo/build_v52.py`:** junta todo.

## Pruebas
- **`t52_zurdo52.py`:** para el reloj del muñeco y lo avanza a mano.
  - **Dónde sale:** en el capítulo 1 sí; en el capítulo 2 y en una partida suelta contra el Zurdo, no.
  - **Manos:** con 0, 1, 2, 3, 5, 7, 9 y 12 cartas.
    - Llegan a su sitio y cada una queda por fuera de la carta de su extremo.
    - Se separan más cuantas más cartas hay.
    - Sin cartas, se apoyan en la mesa.
    - Los brazos no se estiran.
  - **Secuencia** (7 minutos simulados):
    - la primera vuelta sale en su orden y dura 264 segundos;
    - no hay dos gestos iguales seguidos;
    - salen 30 gestos distintos, contando las escenas del canguro por cada lado;
    - la cabeza no se sale de la pantalla.
  - **Canguro:** asoma por los dos lados y dentro de la pantalla.
  - **Parpadeo, gestos sueltos con foto** (saca una carta, se rasca, enseña la carta al canguro) y «reducir movimiento».
  - **Móvil en vertical:** sale más grande y la cabeza queda por debajo de los paneles de arriba.
- **El resto:** la batería de la v51, repetida sobre la v52 (`t51_fiesta51.py` pasa a llamarse `t52_v51fiesta51.py`).
  - Todo bien, y las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - **Excepción:** `t52r_bot.py` no dio el mismo resultado en sus dos vueltas. Repetida sobre la v51, tampoco: es de la máquina de pruebas, no de este cambio (ya pasó con la v48 y la v49). El muñeco no toca las reglas ni el azar del juego.
