# Club de Campo · v53 · El Zurdo de verdad: el modelo GLB con sus 180 segundos de animación

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb` (en la web) · `codigo/club_de_campo_v53.html` al construirlo
**Base:** v52

En el capítulo 1 del modo historia el rival es ahora el modelo `Zurdo_Club_de_Campo_180s.glb`, tal cual viene. El muñeco hecho con figuras de la v52 ya no se ve: queda solo de respaldo por si el GLB no carga.

## El modelo
- **Sin tocar:** geometría, proporciones, materiales, esqueleto, cascos y canguro van como vienen en el archivo. Lo único que se le pone es una escala global y el sitio.
- **Carga:** con el `GLTFLoader` de three.js r128, una sola vez, la primera vez que se entra al capítulo 1. Después se reutiliza siempre el mismo modelo y el mismo mezclador.
- **Dónde está el archivo:** `modelos/zurdo.glb` (2,4 MB). La página no lo lleva dentro, y queda guardado para jugar sin conexión.

## La animación
- **«Partida», 180 segundos,** con `THREE.AnimationMixer`, en bucle infinito (`LoopRepeat`), a velocidad 1 y con el tiempo real de cada fotograma.
- **No se reinicia** al cambiar de turno o de fase, al jugar cartas ni al empezar otra partida del capítulo.
- **Sin añadidos:** no se le suma ningún movimiento. Los gestos inventados de la v52 no se usan.
- **Lo que trae:**
  - los cascos van al cuello hasta el segundo 61;
  - se los pone (61–64), los lleva puestos y se los quita hacia el 135;
  - el canguro sale del 151 al 163.
- **El final empalma con el principio** sin salto.

## Las cartas
- **Son las de verdad.** Las seis cartas del GLB (`Carta_01`…`Carta_06`) no se dibujan. En su sitio van las cartas reales de la mano del rival, con el dorso azul del juego.
- **Siguen al GLB:** cada fotograma se colocan donde el GLB dice que van sus cartas, con su posición, giro y tamaño.
- **Tantas como tiene:**
  - con 6 o menos, cada una va en uno de los seis sitios del GLB, repartidas entre las dos manos;
  - con más de 6, se reparten por igual entre el primer sitio y el último.
- **Sin duplicados:** ya no hay un abanico flotando delante de la silla.
- **Robar, jugar y descartar** se siguen viendo: la carta vuela desde el mazo hasta su mano, o desde su mano a la mesa.
- **Nunca se ve la cara:** van siempre de espaldas al jugador, comprobado en toda la animación.
- **Se quedan en el aire** cuando las suelta para los cascos: no van pegadas a los huesos de las manos.

## Sitio y tamaño
- **Sentado en su sitio,** centrado y mirando al jugador, justo detrás del borde de la mesa. Se ven cabeza, hombros, camiseta, brazos, manos y cartas.
- **Sin cruces:** rodillas y pies quedan por fuera del tablero y tapados por él; no atraviesa mesa, silla ni cartas.
- **Tamaño:** todo lo grande que cabe sin meterse debajo de los paneles de arriba, con tope en el 60 % del ancho del respaldo.
  - En móvil en vertical la cabeza ocupa entre el 37 % y el 45 % del respaldo, según los paneles.
  - En PC apaisado ocupa del 17 % (ventana de 960×540) al 25 % (1600×900).
- **No llega al 55–65 % pedido.** El modelo es alto (la cabeza queda muy por encima de las cartas) y entre el borde de la mesa y los paneles de arriba no hay más sitio.
- **No cambia de tamaño** cuando la cámara se balancea o tiembla: se mide con la cámara en reposo.
- **El asiento:** el sillón del juego es mucho más grande que el muñeco y su asiento queda muy por debajo de la mesa. El muñeco está a la altura de la mesa y no apoyado en el cojín; desde la vista del jugador eso lo tapa la mesa.

## Luz
- **Materiales PBR originales,** con el entorno de la escena para los reflejos de ojos, pendientes y cascos.
- **Una luz frontal** suave y cálida delante de la cara, solo cuando él está. Existe siempre apagada, para no recompilar materiales al encenderla.
- **Sombras:** proyecta sombra. Se actualiza cada 2 fotogramas, o cada 6 en equipos modestos.

## Si el GLB no carga
- Sale el muñeco de la v52 y las cartas van como antes.

## Arreglo del mismo día: un 35 % más grande y más abajo
- **Tamaño:** el Zurdo es un 35 % más grande que antes (escala uniforme de 1,35 sobre el grupo que contiene el GLB). Por dentro no se toca nada: proporciones, materiales, luz, sombras y los 180 segundos siguen igual.
- **Más abajo:** el borde de la mesa le queda por la cintura. Se baja hasta que el canto, visto desde el jugador, tapa justo hasta el pie de las cartas.
- **Qué se ve:** cabeza, torso, brazos, manos y cartas. Rodillas, piernas y pies quedan detrás de la mesa.
- **Lo que cede:** con el 35 % no cabe entero bajo los paneles de arriba. Lo eligió Ser sabiéndolo.
  - Bajarlo solo liberaba sitio para un 5 % en móvil y un 11 % en PC, porque las piernas ya estaban casi tapadas.
  - En el peor momento (cascos puestos, hacia el segundo 110) la cabeza se mete bajo los paneles unos 9 px en móvil y hasta 28 px en una ventana grande de PC.
- **El pantalón** puede asomar un poco entre las cartas cuando tiene menos de cuatro.
- **Pruebas:** `t53_zurdo53.py` comprueba ahora, en los 180 segundos:
  - que el aumento es de 1,35;
  - que ni el pie de las cartas ni las manos quedan tapados por la mesa;
  - que rodillas y pies no se ven.
- **No repetido:** la batería entera. El cambio solo toca la escala y la posición del modelo; se han repetido `t53_zurdo53.py` y `t53_web53.py`.

## Arreglo del mismo día: los cascos, más arriba cuando van al cuello
- **Qué cambia:** cuando lleva los cascos al cuello quedan un poco más arriba, bajo la mandíbula y alrededor del cuello. Antes parecía que le salían de los hombros.
- **Cuánto:** 0,07 unidades del modelo (un tercio de la altura de una carta).
- **Cómo:** las tres piezas de los cascos van dentro de un grupo que sube solo mientras están al cuello. Su animación no se toca.
- **Puestos, igual que antes:** al ponérselos la subida se va quitando poco a poco, así que en la cabeza quedan exactamente donde los pone el GLB. Al quitárselos vuelve igual de suave.
- **Único retoque dentro del modelo:** lo demás sigue tal cual viene en el GLB.
- **Pruebas:** `t53_zurdo53.py` comprueba la subida al cuello (segundos 10, 40 y 170), que es cero con los cascos puestos (segundo 100) y que el paso entre una y otra no da saltos.

## Archivos
- **`modelos/zurdo.glb`:** el modelo.
- **`codigo/src/v53_gltfloader.js`:** el GLTFLoader de three.js r128 (licencia MIT).
- **`codigo/src/v53_zurdo_glb.js`:** carga, sitio, animación y cartas.
- **`codigo/build_v53.py`:** en la copia de trabajo (un solo `.html`) mete el GLB dentro; `web.py` lo saca para la web.

## Pruebas
- **`t53_zurdo53.py`** (copia de trabajo):
  - **Carga:** una sola carga y un solo mezclador, también tras empezar otra partida del capítulo.
  - **Animación:** bucle infinito, velocidad 1; en 4,5 s reales avanza 4,5 s aunque el dibujo vaya lento.
  - **No se reinicia** al rehacer las cartas, al pasar el turno ni al empezar otra partida.
  - **Cartas,** con 0, 1, 2, 3, 5, 6, 7, 9 y 12:
    - se ven tantas como tiene y ninguna de las seis del GLB;
    - están en los sitios del GLB y con su tamaño;
    - van de espaldas al jugador.
  - **Recorrido entero** (cada medio segundo de los 180):
    - ninguna carta de frente ni fuera de la pantalla;
    - la cabeza siempre por debajo de la barra de arriba.
  - **Cascos:** se los pone hacia el segundo 63 y se los quita hacia el 135.
  - **Canguro:** sale del 152 al 162, dentro de la pantalla.
  - **Cartas en el aire:** con las manos en los cascos, las cartas no se mueven de su sitio.
  - **Empalme:** entre el final y el principio el salto es menor de una milésima, y el reloj da la vuelta solo.
  - **Solo en el capítulo 1:** en el capítulo 2 no sale y las cartas del rival van como siempre.
  - **Respaldo:** si se hace fallar la carga, sale el muñeco de la v52.
  - **Móvil en vertical:** entero, por debajo de los paneles, con el canguro dentro de la pantalla.
- **`t53_web53.py`** (la web servida por HTTP, como en GitHub Pages):
  - la página no lleva el GLB dentro;
  - lo pide una sola vez a `modelos/zurdo.glb` (2 439 832 bytes), aunque se empiece el capítulo dos veces;
  - el Zurdo sale y la animación corre.
- **`t53_v52zurdo52.py`:** la prueba de la v52, ahora haciendo fallar el GLB para probar el muñeco de respaldo.
- **El resto:** la batería de la v52, repetida sobre la v53. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
- **Excepción conocida:** `t53r_bot.py` no da el mismo resultado en sus dos vueltas en esta máquina, igual que con la v51 y la v52. No viene de este cambio.
- **Sin probar:** un móvil Android de verdad y GitHub Pages en sí. Las pruebas son con Chromium en modo móvil y con un servidor local.
- **Rendimiento:** la máquina de pruebas dibuja sin tarjeta gráfica, así que no sirve para medir fotogramas por segundo. El modelo añade unas 54 llamadas de dibujo y unos 70 000 triángulos.
