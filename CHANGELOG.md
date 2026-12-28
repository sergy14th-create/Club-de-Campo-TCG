# Club de Campo · v70 · Nacho, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (dieciséis GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v70.html` al construirlo
**Base:** v69

Cuando juegas contra Nacho, en su sitio está el modelo `Nacho_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **En el modo historia:** nivel 6, uno contra uno.
- **En cualquier partida de dos** en la que Nacho sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza la entrada de Nacho que ya existía, con su identificador y sus reglas. No tenía modelo antes: este es el primero.

## El mismo sistema que los otros quince
- **Archivo:** `modelos/nacho.glb` (3,6 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel. La caché pasa a `club-de-campo-v70`.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s, 43 pistas), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1, desde un grupo exterior. Se encuadra por el asiento y la cabeza en reposo; ni el abanico ni la pala entran en el cálculo.
- **Sentado arrimado, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete.
- **Nada añadido por fuera:** la pala, la pelota y la pancarta los mueve el clip, botes incluidos. No hay físicas ni texto HTML por encima: «Soy buenísimo», con su tilde, es la textura del modelo (2048 × 576).
- **Sin clics:** la figura, la pala, la pelota y la pancarta no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## La pala y la pancarta
- **Pádel:** la pala y la pelota salen juntas del 19,5 al 35,5 y del 134,5 al 147,5. La pala va en la mano; la pelota la toca y bota: contacto a los 23,5 s (a 0,007 de la pala) y arriba a los 24 s (0,34 más alta). Nueve toques la primera vez y seis la segunda, con otro ritmo. El abanico queda a la derecha de la pantalla.
- **La pelota no se sale:** se queda en el centro de la pantalla y su punto más alto queda 55 píxeles por debajo de los avisos.
- **Pancarta:** del 73,5 al 91,5, con las dos manos, de cara al jugador y sin espejar. A los 78,5 s se lee y Nacho sonríe con los ojos; del 80 al 88 la mueve. El abanico queda a la izquierda.

## Archivos
- **Nuevos:** `modelos/nacho.glb`, `codigo/src/v70_nacho.js`, `codigo/build_v70.py`, `codigo/t70_nacho70.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v70`, con `modelos/nacho.glb`), `index.html`.
- **Pruebas:** las `t69_*` pasan a `t70_*`; `t70_web70.py` comprueba también el GLB de Nacho, entrando por el nivel 6.

## Comprobado
- **`t70_nacho70.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos, las 43 pistas y los pesos de las manos; la piel por vértice y la textura de la pancarta, sin rótulos HTML; el pádel (contacto, bote, toques, límites de pantalla); la pancarta (dos manos, de cara, sin espejar, movimiento); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los dieciséis rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t70_web70.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Nacho (`nacho.glb`, 3.628.944 bytes) no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros quince rivales, el modo historia, el piano de Beto, el silbido de Elvira y todas las de red. Tres fallaron en la tanda por tiempo y pasaron a la primera al repetirlas solas: el punto «animación» de `t70_v55guille55.py` y `t70_v68naiara68.py` (el reloj del clip iba un 8 % por detrás del real, con la máquina cargada) y el punto de sonido de `t70_v69mario69.py`. Este último tenía una flaqueza de la propia prueba (miraba las ondas con un temporizador que el navegador frena): ahora las mira fotograma a fotograma. `t70r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC a los 10, 23,5, 24, 78,4 y 140 s, y un vídeo de muestra a velocidad normal (20–32 y 73–87 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.
- Los ajustes de `KHR_materials_specular` (brillo de piel, cejas, pelo, sudadera y pancarta) no se aplican: la versión de Three.js del juego no entiende esa extensión.

---

# Club de Campo · v69 · Mario, con su modelo GLB y su claxon

**Juego:** `index.html` + `cartas.js` + `modelos/` (quince GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v69.html` al construirlo
**Base:** v68

Cuando juegas contra Mario, en su sitio está el modelo `Mario_Club_de_Campo_180s.glb`, tal cual viene. Y el claxon del camión suena.

## Cuándo sale
- **En el modo historia:** nivel 12, uno contra uno.
- **En cualquier partida de dos** en la que Mario sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza la ficha de Mario que ya existía, con sus reglas de desbloqueo.

## El mismo sistema que los otros catorce
- **Archivo:** `modelos/mario.glb` (4,8 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel. La caché pasa a `club-de-campo-v69`.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s, 46 pistas), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. Se centra por el asiento; ni las cartas ni los accesorios entran en el cálculo del tamaño.
- **Sentado arrimado, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete.
- **Aspecto:** la piel va pintada por vértice y los dos tatuajes llevan sus texturas del modelo (512 × 512). No se añade nada por código.
- **Sin clics:** la figura, el volante, el pulsador, las ondas, la cajetilla, la tapa y los filtros no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego. El abanico flota a la izquierda mientras tiene las manos ocupadas.

## El volante y la cajetilla
- **Volante:** del 19,5 al 35,5 y del 134,5 al 147,5, con las dos manos; gira (21 y 18 posturas distintas) y la segunda vez lleva otro ritmo.
- **Claxon:** el pulsador se hunde y las ondas ámbar salen justo a los 26, 33 y 141 s, y solo entonces. Mario cierra los ojos al pitar.
- **Cajetilla:** del 70,5 al 99,5, en la mano. La tapa se abre del 77 al 91,5 y los filtros asoman y se mueven; a los 83 s se ven. Después la cierra y la guarda.

## El sonido del claxon
- **De dónde sale:** del propio GLB (`userData.claxon` de la raíz: el MP3 en base64, `inicios` 26, 33 y 141, y `segundos` 1,52). Es la única fuente; `Mario_claxon.mp3`, que es idéntico, no se ha añadido al juego.
- **Cómo suena:** se decodifica una sola vez y va por el bus de efectos: obedece al volumen de «Efectos», al general y al botón de silencio, y no suena hasta el primer toque.
- **Sincronía:** manda el reloj del clip. En cada rato (de `inicio` a `inicio + 1,52`) suena una sola pulsación, con una fuente nueva que empieza en el desfase que toque (`start(0, tiempo − inicio)`). Si ya ha sonado entera no se repite aunque el clip vaya lento.
- **Se corta** al acabar el rato, en pausa, al cambiar de rival y al dejar la pantalla; al seguir dentro del rato se vuelve a enganchar. Las marcas se reinician solas con el bucle.
- **Si no se puede oír** (silencio, audio dormido, fallo al decodificar), las ondas salen igual.

## Archivos
- **Nuevos:** `modelos/mario.glb`, `codigo/src/v69_mario.js`, `codigo/build_v69.py`, `codigo/t69_mario69.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v69`, con `modelos/mario.glb`), `index.html`.
- **Pruebas:** las `t68_*` pasan a `t69_*`; `t69_web69.py` comprueba también el GLB de Mario, entrando por el nivel 12.

## Comprobado
- **`t69_mario69.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos y los pesos de las manos; piel y tatuajes; el volante, el pulsador y las ondas; la cajetilla, la tapa y los filtros; el sonido (una decodificación; una sola pulsación a los 26 s y se libera; la de los 33 s se corta al pausar y se engancha al seguir, con su desfase; a los 141 s en silencio salen las ondas y no suena; tras el reinicio del bucle vuelve a pitar; se limpia al cambiar de rival a mitad de un pitido); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los quince rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t69_web69.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Mario (`mario.glb`, 4.831.768 bytes) no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros catorce rivales, el modo historia y el piano de Beto. Dos fallaron en la tanda y pasaron a la primera al repetirlas solas: `t69_red.py` (red, sensible al tiempo) y el punto «sonido» de `t69_v67elvira67.py` (el silbido de Elvira: la prueba no llegó a mirar a tiempo tras un salto del clip). `t69r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (21–35 y 74–88 s) con el claxon montado en sus dos segundos.

## Sin comprobar
- **Cómo suena de verdad:** las pruebas comprueban cuándo arranca la fuente, con qué desfase y cuándo se corta, pero la máquina no tiene altavoz. El volumen (0,8 sobre el de efectos) está puesto a ojo.
- **En la máquina de pruebas el pitido arranca hasta 0,4 s tarde** porque dibuja dos fotogramas por segundo y el sonido se dispara al dibujar; a 60 fotogramas por segundo el retraso es de centésimas.
- En un móvil Android real y en la propia página de GitHub Pages.
- Los ajustes de `KHR_materials_specular` (brillo de piel, cejas, pelo y camiseta) no se aplican: la versión de Three.js del juego no entiende esa extensión.

---

# Club de Campo · v68 · Naiara, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (catorce GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v68.html` al construirlo
**Base:** v67

Cuando juegas contra Naiara (Nai), en su sitio está el modelo `Nai_Club_de_Campo_180s_v3.glb`, con un único cambio: el dibujo de la insignia.

## Cuándo sale
- **En el modo historia:** nivel 13, uno contra uno.
- **En cualquier partida de dos** en la que Naiara sea la rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** «Nai» se asigna al personaje **Naiara** que ya existía, con su identificador y sus reglas. No había un modelo anterior de Nai en el juego: la v3 es el primero, así que no hay v2 que sustituir ni restos de «Circonita» que quitar.

## La insignia: una propia del juego
- **Qué se ha cambiado:** la insignia venía con el emblema scout mundial (la flor de lis con la cuerda y el nudo), que es el distintivo de una organización real. El juego y su repositorio son públicos, así que no se publica: `tools/insignia68.py` cambia esa imagen por una insignia de campamento dibujada para el juego (tienda, hoguera, dos abetos y estrellas, en violeta sobre blanco, con doble aro).
- **Qué no se ha tocado:** el tamaño de la imagen, su sitio en la pieza, la pieza, su borde, los destellos, el pañuelo, el saludo y las 55 pistas del clip. La insignia sale, brilla y se guarda igual.
- **El GLB original no está en el repositorio;** solo el convertido, `modelos/naiara.glb`.

## El mismo sistema que los otros trece
- **Archivo:** `modelos/naiara.glb` (6,1 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel. La caché pasa a `club-de-campo-v68`.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s, 55 pistas), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentada arrimada, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete.
- **Nada añadido por fuera:** ni joyas, ni texturas, ni insignias por código. La diadema lleva su textura de leopardo (640 × 640, repetida, a doble cara) con sus UV; los aros son dorados y los anillos, bandas lisas de plata.
- **Manos:** cada mano son dos piezas (la mano y sus anillos) y las dos se deforman juntas con las tres poses (Cuna, Saludo, Pecho); las cuatro pistas de pesos quedan enlazadas.
- **Sin clics:** la figura, el patito, la insignia y los destellos no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El patito y el saludo
- **Patito:** del 20 al 35 y del 135 al 147, entre las dos manos (pose Cuna). Mueve la cabecita, las alas y la colita. A los 24,5 s y a los 139,5 s lo mima con los ojos alegres. La segunda vez lleva otro ritmo. El abanico queda a la izquierda.
- **Saludo:** del 76 al 94 levanta tres dedos con la mano izquierda (a la derecha del jugador) y del 73 al 97 apoya la derecha en el pecho.
- **Insignia:** del 77 al 93, a la izquierda, sobre las cartas, con sus tres destellos alternándose. Queda 39 píxeles por debajo de los avisos.
- **En cada mano,** dos anillos de plata; en las orejas, los aros.

## Archivos
- **Nuevos:** `modelos/naiara.glb`, `codigo/src/v68_naiara.js`, `codigo/build_v68.py`, `codigo/tools/insignia68.py`, `codigo/t68_naiara68.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v68`, con `modelos/naiara.glb`), `index.html`.
- **Pruebas:** las `t67_*` pasan a `t68_*`; `t68_web68.py` comprueba también el GLB de Naiara, entrando por el nivel 13.

## Comprobado
- **`t68_naiara68.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, avisos despejados); los nodos pedidos, los 19 huesos, las pistas y las poses de las manos con sus anillos; la diadema, los aros, la revisión 3 y que no hay nada de la v2 ni nombres de marca; el patito; el saludo, la mano en el pecho y la insignia; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los catorce rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t68_web68.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Naiara (`naiara.glb`, 6.102.028 bytes) no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros trece rivales, el modo historia, el piano de Beto y el silbido de Elvira. `t68_red.py` y `t68_v46sonrisa_red.py` (pruebas de red, sensibles al tiempo) fallaron en la tanda y pasaron a la primera al repetirlas solas. `t68r_bot.py` vuelve a dar hash distinto, como desde la v51 (en la v67 coincidió).
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC a los 1,8, 22,4, 24,68, 84,62 y 139,5 s, y un vídeo de muestra a velocidad normal (0–4, 20–30 y 75–91 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.
- Los ajustes de `KHR_materials_specular` (brillo de piel, cejas, pelo y camiseta) no se aplican: la versión de Three.js del juego no entiende esa extensión.

---

# Club de Campo · v67 · Elvira, con su modelo GLB y su silbido

**Juego:** `index.html` + `cartas.js` + `modelos/` (trece GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v67.html` al construirlo
**Base:** v66

Cuando juegas contra Elvira, en su sitio está el modelo `Elvira_Club_de_Campo_180s_v4.glb`, tal cual viene. Y silba con sonido.

## Cuándo sale
- **En el modo historia:** nivel 7, uno contra uno.
- **En cualquier partida de dos** en la que Elvira sea la rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza el que ya existía, con su identificador y sus reglas de desbloqueo. No había un modelo anterior de Elvira en el juego: la v4 es el primero, no hay nada que sustituir.

## El mismo sistema que los otros doce
- **Archivo:** `modelos/elvira.glb` (6,5 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel. La caché del juego pasa a `club-de-campo-v67`, así que el móvil lo baja de nuevo.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentada arrimada, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete. No se toca ningún hueso ni ningún accesorio por separado.
- **Nada añadido por fuera:** respiración, miradas, dedos, águila, manguera, agua, llama y notas los mueve el clip. No hay partículas ni físicas de más.
- **Sin clics:** la figura, el águila, la manguera, el agua, el fuego y las notas no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El aspecto
- **Colores por vértice:** la malla se pinta con su `COLOR_0` (la sombra de barba y el rapado van ahí). El material «Miel» no se cambia por un color plano ni se le añade nada.
- **El aro:** uno solo, el del modelo, en su oreja izquierda (a la derecha del jugador), con su material metálico. No se añade otro por código.
- **Una cosa que no se puede respetar del todo:** los ajustes de `KHR_materials_specular` (el brillo de la piel, el vello y las plumas). La versión de Three.js del juego (r128) no entiende esa extensión y la pasa por alto; el resto del material (color, rugosidad, metal) sí se aplica.

## El águila, la manguera y el silbido
- **Águila:** del 21 al 34,5 y del 135,5 al 146,5. Entra por la derecha de la pantalla, se posa en el antebrazo (11 s), mueve las alas y se va. El abanico queda a la izquierda.
- **Manguera:** del 69,5 al 100,5. Abre la válvula en dos tandas (chorro del 76,5 al 83,5 y del 86 al 91), con gotas y salpicaduras. La llama está del 70,5 al 79: el agua la apaga. A los 77 s se ven el chorro y las cinco llamas. El fuego y las salpicaduras caen en (−0,68, 0,225, 0,428) y (−0,67, 0,228, 0,428), sobre el tapete y sin pisar cartas. El abanico queda a la derecha.
- **Los dos a la vez:** del 134,5 al 147,5 lleva la manguera cerrada en una mano (la válvula no se mueve y no sale agua) y el águila en la otra.
- **Silbido:** las doce notas salen en orden, solo entre el 50,5 y el 57, hasta tres a la vez. A los 51 s tiene los ojos cerrados y la cabeza levantada.

## El sonido del silbido
- **De dónde sale:** del propio GLB (`userData.silbido` de la raíz: el MP3 en base64, `inicio` 50 y `segundos` 7). Es la única fuente; `Elvira_silbido.mp3`, que es idéntico, no se ha añadido al juego.
- **Cómo suena:** se decodifica una sola vez y va por el bus de efectos del juego: obedece al volumen de «Efectos», al general y al botón de silencio, y no suena hasta el primer toque.
- **Sincronía:** manda el reloj del clip, no un temporizador. Mientras el clip está entre el 50 y el 57 hay una fuente nueva sonando desde el desfase que toque (`start(0, tiempo − 50)`); fuera de ese rato, ninguna. Si el clip se para o salta, o si el sonido se separa más de 0,35 s, se corta y se vuelve a enganchar.
- **Se limpia** al cambiar de rival, al salir de la partida y al dejar la pantalla.
- **Si no se puede oír** (silencio, audio dormido, fallo al decodificar), las notas salen igual.

## Archivos
- **Nuevos:** `modelos/elvira.glb`, `codigo/src/v67_elvira.js`, `codigo/src/v67_sonidos.inc.js`, `codigo/build_v67.py`, `codigo/t67_elvira67.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v67`, con `modelos/elvira.glb`), `index.html`.
- **Pruebas:** las `t66_*` pasan a `t67_*`; `t67_web67.py` comprueba también el GLB de Elvira, entrando por el nivel 7.

## Comprobado
- **`t67_elvira67.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos y las pistas de pesos; colores por vértice y un solo aro; el águila; la manguera, el chorro, la llama y su sitio en la mesa; las doce notas; el sonido (una decodificación; arranca solo al entrar en el rato; se corta en pausa y sigue donde va el clip; se reengancha tras un salto; callado en silencio, con las notas a la vista; se libera al acabar; vuelve a sonar en la vuelta siguiente; se limpia al cambiar de rival); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los trece rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t67_web67.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Elvira (`elvira.glb`, 6.459.128 bytes) no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros doce rivales, el modo historia, el piano de Beto y la del bot (mismo hash, por primera vez desde la v51). **Las cinco que quedaron pendientes en la v66 pasan hoy,** con la máquina a su velocidad normal. Solo `t67_red2.py` (tres páginas en línea a la vez) falló en la tanda y pasó al quinto intento sola; comparada con la v66, las dos fallan y pasan en el mismo punto según el intento, así que es cosa del tiempo y no de esta versión.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC (también la pose de los 141,5 s) y un vídeo de muestra a velocidad normal (21–31, 48,5–58,5 y 74–84 s) con el silbido montado en su segundo.

## Sin comprobar
- **Cómo suena de verdad:** las pruebas comprueban que la fuente arranca, con qué desfase y cuándo se corta, pero la máquina no tiene altavoz. El volumen (0,9 sobre el de efectos) está puesto a ojo.
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v66 · Kike, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (doce GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v66.html` al construirlo
**Base:** v65

Cuando juegas contra Kike, en su sitio está el modelo `Kike_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **En el modo historia:** nivel 5, uno contra uno.
- **En cualquier partida de dos** en la que Kike sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza el que ya existía, con sus reglas de desbloqueo.

## El mismo sistema que los otros once
- **Archivo:** `modelos/kike.glb` (3,8 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentado arrimado, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete. No se toca ningún hueso ni ningún accesorio por separado.
- **Nada añadido por fuera:** respiración, miradas, dedos, bandera y avión los mueve el clip. Quedan enlazadas las pistas de pesos de las dos manos y de las tres franjas de la tela; el esqueleto conserva sus 19 huesos. Ni la bandera ni el avión se emparentan a las manos: las siguen con sus propias pistas.
- **Tela:** la bandera conserva sus materiales a doble cara y sus cuatro deformaciones; de arriba abajo, negro, rojo y dorado.
- **Sin clics:** la figura, el asta, la bandera, el avión y sus luces no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## La bandera y el avión
- **Bandera de Alemania:** del 19,5 al 35,5, en su mano izquierda, a la derecha de la pantalla. La tela ondea (23 formas distintas). El abanico queda a la izquierda.
- **Avión turquesa:** del 70 al 100, en su mano derecha. Despega, sube y baja, se inclina y gira (51 posturas distintas); las dos luces de las alas van con él. El agarre se mantiene a los 75, 82 y 94 s. El abanico queda a la derecha.
- **Los dos a la vez:** del 135 al 147. A los 142 s tiene la bandera en una mano y el avión en la otra, cada uno a su lado; la bandera lleva otra cadencia. Después vuelve a las cartas.
- **En móvil vertical:** el avión y la bandera llegan de −0,21 a 0,85 del ancho de la pantalla (midiendo sus vértices) y quedan muy por debajo de los avisos. El flequillo queda justo al borde de los avisos.

## Archivos
- **Nuevos:** `modelos/kike.glb`, `codigo/src/v66_kike.js`, `codigo/build_v66.py`, `codigo/t66_kike66.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v66`, con `modelos/kike.glb`), `index.html`.
- **Pruebas:** las `t65_*` pasan a `t66_*`; `t66_web66.py` comprueba también el GLB de Kike, entrando por el nivel 5.

## Comprobado
- **`t66_kike66.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos y las pistas de pesos; la bandera (en la mano, a la derecha, tela, franjas, doble cara, abanico a la izquierda); el avión (en la mano derecha, despegue, giros, luces, abanico a la derecha); los dos a la vez a los 142 s y la vuelta a las cartas; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los doce rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t66_web66.py`:** el GLB de Kike se pide una sola vez, carga y no va dentro de la página; lo mismo los otros once. Falla un punto ajeno a Kike: el piano de Beto se desfasa 1,15 s del clip (el margen es 1 s), por la lentitud de la máquina hoy.
- **Resto de la batería:** 46 de 53 bien, incluidas las de los otros once rivales (menos la música de Beto), el modo historia y todas las de reglas. Las que no pasan, abajo.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (20–30, 71–84 y 137–146 s).

## Pruebas que hoy no pasan (y por qué)
La máquina de pruebas ha ido hoy unas tres veces más lenta que ayer (abrir la segunda página de una prueba de red tardó 120 s). No son fallos de Kike: su código no toca la red ni el sonido, y la **v65, que ayer las pasaba, hoy falla igual** en la misma comprobación.
- **`t66_version.py`, `t66_mirar_trueque.py` y `t66_v39cambios.py`** (dos o tres páginas en línea a la vez): se quedan sin tiempo en esperas de 20–30 s, también solas y con esperas más largas. Mirando el estado a mano, los dos jugadores sí llegan a verse en línea, pero a los 45 s.
- **`t66_v59beto59.py`, punto «música»,** y el piano en `t66_web66.py`: el audio va 1,2–1,5 s por delante del clip (margen: 1 s). En esta máquina el reloj de la animación se queda atrás cuando va lenta.
- **`t66r_bot.py`:** hash distinto, como desde la v51.
- **Queda pendiente** repetir esas cinco con la máquina a su velocidad normal.

## Cambios en las pruebas
- **Copia ligera para las pruebas:** `build_v66.py` escribe también `club_de_campo_v66_ligero.html` (32 MB en vez de 96), sin los GLB ni el piano dentro. La usan las 36 pruebas que no miran a los rivales; las de rivales siguen con la completa. El juego publicado no cambia.
- **Más margen de tiempo** en las pruebas de red (recarga de la página y esperas).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.
- Las luces de las alas no brillan con luz propia: en el GLB son dos materiales de color (rojo y verde) sin emisión, y se han dejado como vienen.

---

# Club de Campo · v65 · Sergy, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (once GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v65.html` al construirlo
**Base:** v64

Cuando juegas contra Sergy, en su sitio está el modelo `Sergi_Club_de_Campo_180s_v3.glb`, tal cual viene.

## Cuándo sale
- **En el modo historia:** nivel 20, el último, uno contra uno. Como el rival es Sergy, tú juegas con otro de tus personajes desbloqueados (el juego ya lo elegía así).
- **En cualquier partida de dos** en la que Sergy sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** el archivo dice «Sergi», pero se asigna al personaje **Sergy** que ya existía, con su nombre y sus reglas. No se ha creado un personaje «Sergi» aparte.

## El mismo sistema que los otros diez
- **Archivo:** `modelos/sergy.glb` (5,2 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentado arrimado, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete. No se toca ningún hueso ni ningún accesorio por separado, así que las manos siguen en contacto con la guitarra, el pincel y la paleta.
- **Nada añadido por fuera:** respiración, miradas, dedos, guitarra, caballete, pincel y paleta los mueve el clip. Quedan enlazadas las pistas de pesos de las dos manos y del lienzo; el esqueleto conserva sus 19 huesos y el clip sus 48 pistas.
- **Lienzo:** sigue siendo hijo del caballete, con su textura de la bahía, su material y sus siete pinceladas con relieve.
- **Sin clics:** la guitarra, el caballete, el lienzo, el pincel y la paleta no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## La guitarra y el cuadro
- **Guitarra:** del 19,5 al 35,5 y del 134,5 al 147,5, con las dos manos. Del 22 al 30 hay 17 posturas de rasgueo y 5 formas de acorde distintas. La segunda vez lleva otro ritmo. El abanico se queda a la izquierda de la pantalla.
- **Pintura:** el caballete, la paleta y el pincel aparecen a la vez, del 69,5 al 100,5. El caballete se apoya en el tapete (a 0,006: ni flota ni se hunde), no pisa cartas y queda dentro de la pantalla.
- **El cuadro:** en blanco hasta el 72; se pinta pincelada a pincelada, en orden y sin retroceder, hasta quedar completo en el 94. En el 96 está terminado y Sergy sonríe. El abanico se queda a la derecha.
- **En móvil vertical:** la guitarra, las cartas y el cuadro llegan de −0,68 a 0,63 del ancho de la pantalla. El tupé queda al ras del borde de los avisos (un píxel y medio por detrás).

## Archivos
- **Nuevos:** `modelos/sergy.glb`, `codigo/src/v65_sergy.js`, `codigo/build_v65.py`, `codigo/t65_sergy65.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v65`, con `modelos/sergy.glb`), `index.html`.
- **Pruebas:** las `t64_*` pasan a `t65_*`; `t65_web65.py` comprueba también el GLB de Sergy, entrando por el nivel 20 con otro personaje.

## Comprobado
- **`t65_sergy65.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos, las 48 pistas y los pesos; la guitarra (dos veces, dos manos, rasgueo, acordes, otro ritmo, abanico a la izquierda); la pintura (los tres accesorios a la vez, caballete sobre el tapete y sin pisar cartas, pinceladas en orden, cuadro terminado, textura y relieve, pincel y paleta en las manos, abanico a la derecha); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los once rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t65_web65.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Sergy no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros diez rivales, el modo historia y el piano de Beto, con dos salvedades. `t65_v39cambios.py` y `t65_v48mazos_red.py` (pruebas de red, sensibles al tiempo) fallaron en la tanda y pasaron al repetirlas solas; la primera necesitó dos intentos. `t65r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (20–32, 70–78 y 86–98 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v64 · Celes, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (diez GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v64.html` al construirlo
**Base:** v63

Cuando juegas contra Celes, en su sitio está el modelo `Celes_Club_de_Campo_180s.glb`, con un único cambio: la esfera.

## Cuándo sale
- **En el modo historia:** nivel 8, uno contra uno.
- **En cualquier partida de dos** en la que Celes sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza el que ya existía, con sus reglas de desbloqueo.

## La esfera: una cápsula propia
- **Qué se ha cambiado:** la esfera de la que sale el mono venía como una Poké Ball. El juego y su repositorio son públicos y ese diseño es de Pokémon, así que no se publica: `tools/esfera64.py` la convierte en una cápsula del juego (tapa verde azulado, base azul noche, aro dorado, sin el botón central) y el nodo pasa a llamarse «Esfera».
- **Qué no se ha tocado:** la geometría, el esqueleto, el mono y las 100 pistas del clip. La cápsula se abre, destella y se mueve igual.
- **El GLB original no está en el repositorio;** solo el convertido, `modelos/celes.glb`.

## El mismo sistema que los otros nueve
- **Archivo:** `modelos/celes.glb` (4,6 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentado arrimado, como Vir, Beto, Román, Eli, Laura y Jose Angel:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete. No se toca ningún hueso ni ningún accesorio por separado.
- **Nada añadido por fuera:** respiración, miradas, dedos, móvil, esfera, mono, destello, anillo y chispas los mueve el clip. Las dos pistas de pesos de las manos quedan enlazadas; el esqueleto conserva sus 19 huesos.
- **Sin clics:** la figura, el móvil, la esfera, el mono y los efectos no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El móvil, la esfera y el mono
- **Móvil:** del 19 al 36 y del 134 al 148. Lo coge en horizontal con las dos manos y lo inclina (22 inclinaciones distintas); la pelota y las palas del minijuego se mueven. La segunda partida lleva otro ritmo.
- **Esfera:** del 69 al 101, en su mano derecha, a la izquierda de la pantalla. La tapa se abre del 73,5 al 76 y del 94 al 96,5.
- **Mono:** del 74,5 al 95,5. Sale y vuelve con destello, anillo y las ocho chispas. Posado, sus patas quedan a 0,004 del tapete (ni flota ni se hunde), no pisa cartas ni el mazo y cabe a la izquierda de la pantalla. Cabeza, brazos y cola se mueven; del 78 al 81 se saludan.
- **Las cartas, mientras tanto:** el abanico se aparta y flota a la derecha de la pantalla.
- **En móvil vertical:** el mono y las cartas llegan a ±0,74 del ancho de la pantalla y el pelo queda justo bajo los avisos.

## Archivos
- **Nuevos:** `modelos/celes.glb`, `codigo/src/v64_celes.js`, `codigo/build_v64.py`, `codigo/tools/esfera64.py`, `codigo/t64_celes64.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v64`, con `modelos/celes.glb`), `index.html`.
- **Pruebas:** las `t63_*` pasan a `t64_*`; `t64_web64.py` comprueba también el GLB de Celes, entrando por el nivel 8.

## Comprobado
- **`t64_celes64.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos, las 100 pistas y los pesos de las manos; el móvil (dos partidas, a dos manos, inclinaciones, pelota y palas, otro ritmo); la esfera (mano derecha, lado izquierdo, las dos aperturas, sin nombres de marca); el mono (efectos al salir y al volver, patas sobre el tapete, sin pisar cartas, saludo); el abanico a la derecha; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los diez rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t64_web64.py`:** todo bien. En la web cada GLB se pide una sola vez y el de Celes no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros nueve rivales, el modo historia y el piano de Beto, con dos salvedades. `t64_v39cambios.py`, `t64_mirar_trueque.py` y `t64_red2.py` (pruebas de red, sensibles al tiempo) fallaron en la tanda y pasaron al repetirlas solas; la primera necesitó dos intentos. `t64r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (19–33, 70–86 y 93–98 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v63 · Jose Angel, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (nueve GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v63.html` al construirlo
**Base:** v62

Cuando juegas contra Jose Angel, en su sitio está el modelo `Jose_Angel_Club_de_Campo_180s_v2.glb`, tal cual viene.

## Cuándo sale
- **En el modo historia:** nivel 11, uno contra uno.
- **En cualquier partida de dos** en la que Jose Angel sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza el que ya existía, con su nombre en el juego («Jose Angel») y sus reglas de desbloqueo. No se ha creado un personaje nuevo.

## El mismo sistema que los otros ocho
- **Archivo:** `modelos/jose_angel.glb` (4,9 MB), en minúsculas y en la misma carpeta que el de Laura. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentado arrimado, como Vir, Beto, Román, Eli y Laura:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete. No se toca ningún hueso ni ningún accesorio por separado.
- **Nada añadido por fuera:** respiración, miradas, dedos, plátano, antifaz y bandera los mueve el clip. Quedan enlazadas las pistas de pesos de las dos manos, las tres cáscaras y la tela; el esqueleto conserva sus 19 huesos. El antifaz no se emparenta a la cabeza: la sigue con su propia pista.
- **Tela:** la bandera conserva sus materiales a doble cara y sus cuatro deformaciones; desde el asta, blanco, azul y amarillo.
- **Sin clics:** el plátano, el antifaz, el asta y la bandera no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El plátano, el antifaz y la bandera
- **Plátano:** del 19,5 al 35,5. Lo pela (seis formas de cáscara) y le da tres bocados, a los 26, 29,5 y 33 s: la fruta queda en 0,69, 0,33 y nada. El abanico se queda en el aire a la derecha de la pantalla.
- **Antifaz:** del 69 al 101. El mango se recoge mientras lo lleva puesto (del 74 al 96). Se mueve con la cabeza sin separarse y los ojos se ven por los huecos.
- **Bandera de Canarias:** del 75 al 95 con el antifaz y del 134,5 al 147,5 sin él y con otra cadencia. La tela ondea (25 formas distintas entre el 79 y el 92). El abanico queda a la izquierda.
- **No se recortan:** en móvil vertical la bandera llega a ±0,68 del ancho de la pantalla y queda 38 píxeles por debajo de los avisos.
- **El pelo:** queda al ras del borde de los avisos (un píxel y medio por detrás), como se acordó con el Zurdo.

## Archivos
- **Nuevos:** `modelos/jose_angel.glb`, `codigo/src/v63_jose_angel.js`, `codigo/build_v63.py`, `codigo/t63_jose_angel63.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v63`, con `modelos/jose_angel.glb`), `index.html`.
- **Pruebas:** las `t62_*` pasan a `t63_*`; `t63_web63.py` comprueba también el GLB de Jose Angel, entrando por el nivel 11.

## Comprobado
- **`t63_jose_angel63.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos y las pistas de pesos; el plátano (tres bocados con la fruta junto a la boca, la cáscara, el abanico a la derecha); el antifaz (sigue a la cabeza, el mango se recoge, rayos de la cámara a los dos ojos sin tocar el antifaz a los 79, 82, 85, 88 y 92 s); la bandera (dos veces, la tela ondea, otra cadencia, la segunda sin antifaz, orden de las franjas, doble cara, el abanico a la izquierda); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los nueve rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t63_web63.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Jose Angel no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros ocho rivales, el modo historia y el piano de Beto, con tres salvedades conocidas. `t63_mirar_trueque.py` y `t63_red2.py` fallaron en la tanda por tiempo y pasaron al repetirlas solas. `t63_v52zurdo52.py` falló en «móvil» (el tamaño del Zurdo de respaldo, que baila desde la v56). `t63r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (19–35 y 76–94 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v62 · Laura, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (ocho GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v62.html` al construirlo
**Base:** v61

Cuando juegas contra Laura, en su sitio está el modelo `Aura_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **En el modo historia:** nivel 18, «El gato siamés», uno contra uno.
- **En cualquier partida de dos** en la que Laura sea la rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** el modelo se llama «Aura», pero en el juego sigue siendo Laura (mismo nombre, mismas cartas, mismo nivel). No se ha creado un personaje nuevo.

## El mismo sistema que los otros siete
- **Archivo:** `modelos/laura.glb` (4,8 MB), en minúsculas y en la misma carpeta que el de Eli. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentada arrimada, como Vir, Beto, Román y Eli:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete, con la base del portátil a la misma distancia del centro que el teclado de Beto. No se toca ningún hueso ni ningún accesorio por separado.
- **Nada añadido por fuera:** respiración, miradas, dedos, gato, portátil, corazón y destellos los mueve el clip. Las dos pistas de pesos (`Pose_R` y `Pose_L`) quedan enlazadas; el esqueleto conserva sus 19 huesos.
- **Pantalla:** conserva su material a doble cara, su ilustración y su luz propia; el corazón y los destellos, su luz.
- **Sin clics:** el gato, el portátil, las teclas, el corazón y los destellos no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El gato y el portátil
- **Gato siamés:** del 19 al 36 y del 134 al 148. Sube desde su regazo y se queda sobre el tapete, a la derecha del jugador. Hacia el 25 lo acaricia con la mano izquierda y hacia el 29 el gato apoya la mejilla en su palma; la cola y la cabeza se mueven. La segunda vez lleva otro ritmo.
- **Portátil:** del 69,5 al 100,5. La tapa está abierta del 73,5 al 96; teclea del 75 al 87,5 (siete teclas distintas); del 90 al 93,5 salen el corazón y hasta cuatro destellos a la vez, con los ojos alegres. Luego lo cierra y lo guarda.
- **Las cartas, mientras tanto:** el abanico se queda en el aire a la izquierda de la pantalla y no se mueve con el gato.
- **Sobre la mesa:** a los 25 y 140 s el gato y a los 81 s el portátil quedan a 0,006 del tapete (ni flotan ni se hunden) y no pisan ninguna carta ni el mazo.

## Archivos
- **Nuevos:** `modelos/laura.glb`, `codigo/src/v62_laura.js`, `codigo/build_v62.py`, `codigo/t62_laura62.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v62`, con `modelos/laura.glb`), `index.html`.
- **Pruebas:** las `t61_*` pasan a `t62_*`; `t62_web62.py` comprueba también el GLB de Laura, entrando por el nivel 18.

## Comprobado
- **`t62_laura62.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, cabeza bajo los avisos); los nodos pedidos, los 19 huesos y las dos pistas de pesos; el gato (dos visitas, a la derecha, caricia, mejilla, cola, otro ritmo); el portátil (tapa, teclas, corazón, destellos, cara alegre); el apoyo sobre el tapete a los 25, 81 y 140 s; el abanico en el aire; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los ocho rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t62_web62.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Laura no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros siete rivales, el modo historia y el piano de Beto. `t62_v46sonrisa_red.py` falló en la tanda por tiempo y pasó al repetirla sola. `t62r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (18–34 y 72–94,7 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v61 · Eli, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (siete GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v61.html` al construirlo
**Base:** v60

Cuando juegas contra Eli, en su sitio está su modelo `Eli_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **En su evento:** el combate contra Eli de la 2.ª temporada (el «Evento de diciembre»), que es uno contra uno. No está en el modo historia.
- **Después de ganarle:** al desbloquearla puede tocarte de rival en las partidas contra la máquina; si sois dos en la mesa, también sale ella.
- **Con tres o más jugadores no sale,** como los demás.
- **No cambian** las reglas del evento ni cómo se desbloquea.

## El mismo sistema que los otros seis
- **Archivo:** `modelos/eli.glb` (4,1 MB), en minúsculas y en la misma carpeta que los de Román y Beto. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir la página del evento.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Sentada arrimada, como Vir, Beto y Román:** su modelo tiene la mesa a la misma altura que ellos (Y = 0,224), así que se coloca el contenedor entero con ese plano sobre el tapete. Con el encuadre del Zurdo y Guille la cabeza quedaba 19 píxeles por detrás de los avisos; así queda justo debajo, y las rodillas, bajo la mesa.
- **Nada añadido por fuera:** respiración, miradas, dedos, pulgar, plato y banderas los mueve el clip. Las cuatro pistas de pesos (las dos manos y las dos telas) quedan enlazadas.
- **Telas:** las dos banderas conservan su material a doble cara y su textura.
- **Sin clics:** el plato, las astas y las banderas no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El plato y las banderas
- **Plato de pasta:** del 19,5 al 33. Lo presenta en la palma, en el aire (no se fija al tablero). Hacia el 26 lo sostiene con la izquierda, levanta el pulgar derecho y sonríe con los ojos; el abanico queda a la izquierda de la pantalla.
- **Banderas:** del 70,5 al 86,5 y del 130,5 al 143,5. España se ve a la izquierda del jugador e Italia a la derecha. La tela ondea (doce formas distintas entre el 72 y el 78) y la segunda vez lleva otra cadencia. El abanico queda centrado.
- **No se recortan:** en móvil vertical llegan a ±0,65 del ancho de la pantalla y quedan por debajo de los avisos.

## Archivos
- **Nuevos:** `modelos/eli.glb`, `codigo/src/v61_eli.js`, `codigo/build_v61.py`, `codigo/t61_eli61.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v61`, con `modelos/eli.glb`), `index.html`.
- **Pruebas:** las `t60_*` pasan a `t61_*`; `t61_web61.py` comprueba también el GLB de Eli.

## Comprobado
- **`t61_eli61.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, cabeza bajo los avisos); manos y telas con sus cuatro pistas de pesos; el plato de pasta (en el aire, 0,15 por encima del tapete; a los 26 s en la mano izquierda, pulgar derecho arriba, ojos sonriendo y el abanico a la izquierda); las banderas (España a la izquierda e Italia a la derecha, la tela ondea, no se recortan, otra cadencia la segunda vez, el abanico centrado); telas a doble cara con su textura; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los siete rivales sin duplicados; el evento (uno contra uno, sale ella, se desbloquea al ganar); fallo del GLB.
- **`t61_web61.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Eli no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros seis rivales, el modo historia y el piano de Beto. `t61_red.py` y `t61_v46sonrisa_red.py` fallaron en la tanda por tiempo; la segunda pasó al repetirla sola y la primera, a la segunda repetición. `t61r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (18–34 y 69–88 s).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v60 · Román, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (seis GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v60.html` al construirlo
**Base:** v59

Cuando Román es tu rival y sois dos en la mesa, en su sitio está su modelo `Roman_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **Nivel 17 del modo historia** («Cumbre en Camelot», en la montaña).
- **Cualquier partida de dos** en la que Román sea el rival. Con tres o más jugadores no sale, como los demás.

## El mismo sistema que los otros cinco
- **Archivo:** `modelos/roman.glb` (4,0 MB), en minúsculas como los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel de su nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el de los demás, con el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja. Como el tupé es un poco más alto que una gorra, se le ha dado su altura (1,232) para que quede bajo los mensajes.
- **Nada añadido por fuera:** respiración, miradas, cejas, agarres y herramientas los mueve el clip. Las pistas de pesos de `Pose_R` y `Pose_L` (Abrir, Asa, Herramienta) quedan enlazadas. Las escalas diminutas de las herramientas guardadas no se tocan.
- **Vapor y luces:** el vapor sigue transparente (23 %), sin escribir fondo y sin sombra; los materiales con luz propia (piloto, punto de soldadura) se conservan.
- **Sin clics:** la placa, el soldador, la bobina, la caja y las herramientas no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego. Al soltar las manos, el abanico se aparta a la derecha y se queda en el aire.

## El taller
- **Soldaduras:** dos por vuelta. La placa está sobre la mesa del 19,5 al 33 y del 130,5 al 144. Las puntas se juntan, con brillo y vapor, hacia el 24 y el 27,5, y hacia el 135 y el 138,5. Al acabar se enciende el piloto (del 28,5 al 33 y del 139,5 al 144).
- **Caja de herramientas:** del 70 al 99. Suelta los cierres (73), abre la tapa (75), saca la llave inglesa (del 79,5 al 83,5) y el destornillador (del 87 al 91), los devuelve, cierra y guarda la caja.

## Sobre la mesa
- **Comprobado en los segundos 24, 81 y 135:** la base de la placa (0, 0,224, 0,416) y la de la caja (0, 0,224, 0,404) se pasan al mundo y se comparan con el tapete. Los nodos están exactamente en esos puntos.
- **Corrección:** con el encuadre de los demás quedaban 0,41 por encima y fuera de la mesa. Se arrima y se baja el contenedor entero de Román (como con Vir y Beto) hasta que caen sobre el tapete, a 4,18 del centro, 0,006 por encima para que no parpadeen.
- **La zona reservada** (0,45 × 0,21 alrededor de la caja) está libre: no pisa cartas ni fichas.

## Archivos
- **Nuevos:** `modelos/roman.glb`, `codigo/src/v60_roman.js`, `codigo/build_v60.py`, `codigo/t60_roman60.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (el material «Vapor» se trata como el humo de Alex), `codigo/web.py`, `sw.js` (caché `club-de-campo-v60`, con `modelos/roman.glb`), `index.html`.
- **Pruebas:** las `t59_*` pasan a `t60_*`; `t60_web60.py` comprueba también el GLB de Román.

## Comprobado
- **`t60_roman60.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, tupé bajo los mensajes); manos y pesos de `Pose_L` y `Pose_R`; las dos soldaduras con sus cuatro contactos, brillo, vapor y piloto; la caja de herramientas con sus cierres, la tapa, la llave inglesa y el destornillador, y todo guardado al final; la placa y la caja sobre el tapete a los 24, 81 y 135 s, sin pisar cartas; el vapor transparente y las luces; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los seis rivales sin duplicados; el piano de Beto no suena con Román; fallo del GLB.
- **`t60_web60.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Román no va dentro de la página.
- **Una cosa que se ve:** en PC, con el abanico apartado, el canto de la mesa tapa un poco por abajo las dos cartas de los extremos (igual que con Beto).
- **Resto de la batería:** todo bien. `t60_red2.py` y `t60_v48mazos_red.py` fallaron en la tanda por tiempo; la primera pasó al repetirla sola y la segunda, a la segunda repetición. `t60r_bot.py` sigue dando hash distinto, como desde la v51.
- **La de siempre:** `t60_v52zurdo52.py` falla en su parte de móvil (la figura de respaldo del Zurdo, que solo sale si su GLB no carga). Ya pasaba en la v56.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra (19–34 y 69–100 s, a velocidad 1,5).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v59 · Beto, con su modelo GLB y su piano

**Juego:** `index.html` + `cartas.js` + `modelos/` (cinco GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v59.html` al construirlo
**Base:** v58

Cuando Beto es tu rival y sois dos en la mesa, en su sitio está su modelo `Beto_Club_de_Campo_180s.glb`, tal cual viene, y suena su piano.

## Cuándo sale
- **Nivel 10 del modo historia** («Sesión en directo», en la cervecería).
- **Cualquier partida de dos** en la que Beto sea el rival. Con tres o más jugadores no sale, como los demás.

## El mismo sistema que los otros cuatro
- **Archivo:** `modelos/beto.glb` (3,7 MB), en minúsculas como los demás. Se carga con `GLTFLoader` una sola vez; empieza a descargarse al abrir el cartel de su nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el de los demás, con el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja.
- **Nada añadido por fuera:** gestos, expresiones, dedos, teclas, luces y móvil los mueve el clip. Las pistas de pesos de `Pose_R` y `Pose_L` quedan enlazadas.
- **Sin clics:** el teclado, las teclas, las luces y el móvil no reciben toques.
- **Cartas:** como con Guille. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

## El teclado, sobre la mesa
- **Sale tres veces por vuelta:** del 19 al 30, del 119 al 130 y del 153 al 164 (a tamaño completo). La primera luz se enciende hacia el 20,2, el 120,2 y el 154,2. Las tres frases son distintas.
- **Altura comprobada:** el punto (0, 0,224, 0,452) del modelo, que es la mesa bajo el piano, se pasa al mundo en los segundos 21 y 122 y se compara con el tapete. Con el encuadre de los demás quedaba 0,41 por encima y fuera de la mesa.
- **Corrección:** se arrima y se baja el contenedor entero de Beto (como con Vir) hasta que ese punto cae sobre el tapete, a 4,18 del centro. Queda 0,006 por encima, para que no parpadee con el tapete.
- **No pisa cartas:** la zona del teclado está libre; la carta de Personaje del rival queda justo delante.
- **El abanico** se aparta a la derecha y se queda en el aire mientras toca.

## El móvil
- **Del 80,5 al 86** (a tamaño completo). Lo levanta, lee, sonríe (hacia el 84) y lo guarda; con la otra mano sujeta las cartas.

## El piano suena
- **Archivo:** `modelos/beto_piano.mp3` (0,9 MB, 180 s, con sus silencios).
- **Al compás del clip:** el segundo 0 del sonido es el segundo 0 de la animación, en bucle. Se comprueba una vez por segundo y solo se recoloca si se desvía más de 0,3 s.
- **Obedece al juego:** al silencio y a los volúmenes general y de música. Empieza discreto (55 % de lo que marque la música).
- **Se para** al salir de la partida, al cambiar de rival y al dejar la pantalla; al volver, se vuelve a colocar en su segundo.
- **Si el navegador no deja sonar todavía,** se intenta de nuevo al primer toque.
- **Si falta el MP3,** Beto toca igual, sin sonido; no bloquea nada.
- **No se dispara con el teclado** ni hay sintetizador aparte: es la pista, tal cual.

## Archivos
- **Nuevos:** `modelos/beto.glb`, `modelos/beto_piano.mp3`, `codigo/src/v59_beto.js`, `codigo/build_v59.py`, `codigo/t59_beto59.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (el punto de apoyo puede darse sin nodo; cada rival dice si tiene música), `codigo/web.py`, `sw.js` (caché `club-de-campo-v58`, con los dos archivos de Beto), `index.html`.
- **Pruebas:** las `t58_*` pasan a `t59_*`; `t59_web59.py` comprueba también el GLB y el MP3 de Beto.

## Comprobado
- **`t59_beto59.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, gorra bajo los avisos); manos y pesos de `Pose_L` y `Pose_R`; expresión alegre a los 4,4 s; el teclado en sus tres ratos, con 13 teclas y 13 luces distintas y frases distintas; el teclado sobre el tapete a los 21 y a los 122 s, sin pisar cartas; el móvil (lo coge a los 82, sonríe a los 84, la otra mano en las cartas); sin accesorios a la vista a los 0, 50 y 179,5 s; empalme 179–180 → 0; cambio entre los cinco rivales sin duplicados; la música (suena, va al compás, baja con el volumen, calla con el silencio, se recoloca tras un salto, se para con otro rival y en el menú); fallo del GLB.
- **`t59_web59.py`: todo bien.** En la web cada GLB se pide una sola vez; el MP3 va aparte, se pide y suena; si falta, Beto sale igual.
- **Una cosa que se ve:** en PC, mientras toca el piano, el canto de la mesa tapa un poco por abajo las dos cartas de los extremos del abanico. Fuera de esos ratos no se tapa ninguna.
- **Resto de la batería:** todo bien. `t59_v46sonrisa_red.py` falló en la tanda por tiempo y pasó al repetirla sola. `t59_beto59.py` falló en la tanda por un margen de la propia prueba (el móvil se guarda en el 86, no en el 86,5); corregido, pasa. `t59r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra con sonido (3–6, 17–32 y 79–89 s).

## Arreglo · Beto: cuerpo un poco más ancho y visera más larga
- **Cuerpo:** un 16 % más ancho (y un 8 % más de fondo). Se abre cada vértice según cuánto dependa del hueso del torso (y, la mitad, de la cadera), así que brazos, manos y cabeza se quedan donde estaban y la animación no cambia.
- **Visera:** más larga y más ancha. Antes sobresalía 0,10 de la copa; ahora, 0,30. La punta va un poco levantada para que desde la cámara del juego no le tape los ojos.
- **Cómo:** se retoca la malla al cargarla; el archivo `modelos/beto.glb` es el mismo. Solo afecta a Beto.
- **Prueba:** `t59_beto59.py` comprueba que los dos retoques se aplican y que los otros cuatro rivales no cambian. Pasan `t59_beto59.py` y `t59_web59.py`.
- **Caché:** `club-de-campo-v59`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages. En especial, que el sonido arranque bien al primer toque en el móvil.
- A oído: aquí se comprueba que la pista suena y va al compás, no cómo suena con la música del juego de fondo.

---

# Club de Campo · v58 · Modo historia nuevo: veinte niveles, uno contra cada personaje

**Juego:** `index.html` + `cartas.js` + `modelos/*.glb` (en la web) · `codigo/club_de_campo_v58.html` al construirlo
**Base:** v57

## El modo historia, de diez capítulos a veinte niveles
- **Antes:** diez capítulos, casi todos contra dos o tres rivales a la vez.
- **Ahora:** veinte niveles, cada uno contra un solo personaje, sentado enfrente.
- **Orden:** Zurdo, Alex, Guille, Virginia, Kike, Nacho, Elvira, Celes, Fer, Beto, Jose Angel, Mario, Naiara, More, Lele, Lidia, Román, Laura, Plaza y, el último, Sergy.
- **Empiezas con Sergy** y nada más. Cada nivel que ganas desbloquea a ese personaje (con su Lugar y su Elemento).
- **Eliges con quién juegas** entre los que tengas desbloqueados, en la página del modo historia («Juegas con»).
- **Nivel 20, contra Sergy:** si juegas con Sergy, ese nivel lo juegas con el último personaje que hayas desbloqueado; el cartel del nivel lo avisa.
- **Premios por nivel:** de 150 a 500 ClubCamperas, y 800 y una carta legendaria en el último. Repetir un nivel ya superado da 50.

## Escenarios
Cada escenario es de un personaje y se desbloquea al ganarle (o comprándolo, como antes, los que tienen precio):

| Escenario | Se gana venciendo a | Nivel |
|---|---|---|
| Dentro del bar | Alex | 2 |
| Estudio de Nair Leblanc | Virginia | 4 |
| En la montaña | Kike | 5 |
| Casa rural | Elvira | 7 |
| Cervecería alemana | Fer | 9 |
| En la playa | Mario | 12 |
| Bar Lucky | More | 14 |
| Plaza Mayor de Salamanca | Lidia | 16 |

- **El estudio** ya no pide «ganar una partida en la que esté Vir»: pide ganarle en su nivel. Quien lo tuviera por la regla anterior lo conserva.
- **Los demás premios** que pedían «el capítulo N» piden ahora el nivel equivalente, y lo dicen con el nombre del rival («Gana a Nacho en el modo historia (nivel 6)»).

## Si ya habías avanzado
- **No se pierde nada.** Un nivel cuenta como superado si ya habías ganado el capítulo antiguo en el que salía ese rival. Los personajes que tenías, los sigues teniendo (también Laura y Plaza, que antes venían de serie).
- **Lo nuevo te queda pendiente:** por ejemplo el nivel de Vir, que antes salía más tarde, y los de Laura, Plaza y Sergy.
- **Una partida guardada de un capítulo antiguo** se puede seguir, pero ya no cuenta como capítulo.

## Los rivales en 3D, solo cuando sois dos
- **Con dos jugadores** se ve el Funko de quien tienes enfrente: en el modo historia, contra la máquina con un solo rival, en línea uno contra uno y en el mismo dispositivo uno contra uno.
- **En el mismo dispositivo**, cada jugador ve enfrente al otro: al cambiar el turno, cambia el Funko.
- **Con tres o más jugadores** las sillas se quedan vacías, se elija el personaje que se elija. Las cartas de los rivales se ven como siempre.
- **Antes** salían también con varios rivales (dos a la vez en el capítulo 2), que es donde no cuadraban en la cámara.

## Archivos
- **Cambiados:** `codigo/src/v8_historia.js` (los veinte niveles), `v9_premios.js`, `v18_premios.js`, `v19_escenarios.js` y `v56_estudio.js` (qué pide cada premio), `v8_ia.js`, `v8_menu.js`, `v49_menu.js`, `v18_partida.js`, `v9_menu.js` y `v36_mesa.js` (textos: «nivel»), `v52_zurdo.js`, `v53_zurdo_glb.js`, `v54_alex.js`, `v55_guille.js` y `v57_vir.js` (cuándo sale cada Funko), `codigo/web.py`, `sw.js` (caché `club-de-campo-v56`), `index.html`.
- **Nuevos:** `codigo/build_v58.py`, `codigo/t58_historia58.py`.
- **Pruebas:** las `t57_*` pasan a `t58_*`; las de los rivales en 3D y la del menú se han adaptado a las reglas nuevas.

## Comprobado
- **`t58_historia58.py`: todo bien.** Los veinte niveles y su orden; se empieza solo con Sergy y con un nivel abierto; ganar el nivel 1 desbloquea al Zurdo y abre el 2; elegir personaje (no deja elegir uno sin desbloquear); nivel 2 con el Zurdo contra Alex y el bar desbloqueado; nivel 4 contra Vir en su estudio, que se desbloquea al ganar; nivel 20 contra Sergy jugando con otro; lo ganado con los capítulos antiguos se conserva; el menú con los veinte niveles; Funkos contra la máquina (uno contra uno sí; con tres y con seis jugadores, ninguno) y en el mismo dispositivo (cada jugador ve enfrente al otro; con tres, ninguno).
- **Rivales en 3D** (`t58_v57vir57.py`, `t58_v55guille55.py`, `t58_v54alex54.py`, `t58_v53zurdo53.py`, `t58_tamano.py`): todo bien, adaptadas a que con tres jugadores no sale nadie.
- **Menú, estudio y web** (`t58_v49menu49.py`, `t58_v56estudio56.py`, `t58_web58.py`): todo bien.
- **Resto de la batería:** todo bien. `t58_v46sonrisa_red.py` y `t58_v48mazos_red.py` fallaron en la tanda por tiempo y pasaron al repetirlas solas. `t58r_bot.py` sigue dando hash distinto, como desde la v51.
- **Una prueba que falla a ratos:** `t58_v52zurdo52.py`, en su parte de móvil. Es la figura de respaldo del Zurdo (la de antes del GLB, que solo sale si su GLB no carga): su tamaño depende del alto de un panel y unas veces pasa y otras no. Ya pasaba en la v56; no es de este cambio.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.

## Arreglo · el modelo del rival se descarga antes de sentarse
- **Qué podía pasar:** el modelo del rival se empezaba a descargar al empezar la partida. Con la conexión lenta (o justo después de actualizarse el juego, que es cuando se descarga todo de nuevo), la silla se quedaba vacía un rato.
- **Ahora:** se empieza a descargar al abrir el cartel del nivel, o al empezar cualquier partida de dos, para que ya esté cuando te sientas.
- **Modelos que hay:** el Zurdo, Alex, Guille y Vir. En los otros dieciséis niveles la silla del rival está vacía hasta que tengan su modelo.
- **Caché:** `club-de-campo-v57`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- En línea uno contra uno con dos dispositivos de verdad: usa el mismo camino que contra la máquina, pero no lo he jugado.

---

# Club de Campo · v57 · Vir, con su modelo GLB, y el Zurdo más rubio

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb`, `alex.glb`, `guille.glb` y `vir.glb` (en la web) · `codigo/club_de_campo_v57.html` al construirlo
**Base:** v56

## Vir
Cuando Vir (Virginia) es tu rival contra la máquina, en su sitio está su modelo `Vir_Club_de_Campo_180s_v2.glb`, tal cual viene. No estaba en el juego en 3D: es su primera versión, hecha directamente con el archivo v2.

- **Cuándo sale:** capítulos 7 y 8 del modo historia y partidas sueltas en las que te toque de rival.
- **Archivo:** `modelos/vir.glb` (4,4 MB). Se carga con `GLTFLoader` una sola vez, la primera vez que hace falta.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Nada añadido por fuera:** ni caricia, ni boca, ni parpadeos, ni controles de mirada. Todo lo mueve el clip.
- **Cartas:** como con Guille. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

### La firma
- **Dos veces por vuelta** (del 18,5 al 34 y del 118,5 al 134): coge la máquina con la derecha, el abanico se queda en el aire y la firma se dibuja poco a poco sobre el tapete. Hacia el 32,5 y el 132,5 está entera; luego se retira y no deja restos.
- **Es la malla del GLB** (`Firma_Vir`, con su esqueleto de 118 trazos): no hay fuente de texto, ni dibujo aparte, ni pegatina.
- **Se lee desde tu sitio** cuando Vir está enfrente.

### Sentada a la mesa
- **Vir va más arrimada que los demás.** Su modelo trae la firma a la altura de la mesa, así que el contenedor entero se arrima y se baja lo justo para que el centro de la firma caiga sobre el tapete, por dentro del canto de cuero. Con el encuadre de los otros rivales la firma quedaba en el aire, fuera de la mesa.
- **El 35 % se aplica una sola vez** y el GLB va a escala 1; no se centra ni se normaliza por su caja.
- **La zona de la firma está libre:** no pisa cartas ni fichas.

### El perrito
- **Del 75,5 al 91,5.** Hacia el 81,5 se miran con los ojos abiertos y hacia el 84 sonríen los dos. Vir no suelta el abanico.
- **Sin clics:** la máquina, la firma y el perrito no reciben toques.

## El Zurdo, más rubio
- El pelo del Zurdo pasa de castaño oscuro a rubio oscuro. Solo cambia el color de ese material al cargarlo; el GLB no se toca. Cejas y barba, como estaban.

## Archivos
- **Nuevos:** `modelos/vir.glb`, `codigo/src/v57_vir.js`, `codigo/build_v57.py`, `codigo/t57_vir57.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (apoyo sobre la mesa y colores por material), `codigo/web.py`, `sw.js` (caché `club-de-campo-v55`, con `modelos/vir.glb`), `index.html`.
- **Pruebas:** las `t56_*` pasan a `t57_*`; `t57_web57.py` comprueba también el GLB de Vir.

## Comprobado
- **`t57_vir57.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, sin taparse, pies ocultos, cabeza bajo los avisos); manos y pesos de `Pose_R`; sonrisa a los 4,4 s; las dos firmas (máquina en la mano, trazos 22 → 60 → 99 → 118, sin restos a los 0, 40, 80, 140 y 179,5 s, la segunda igual que la primera, la punta a ras del tapete); el perrito (ojos abiertos al 81,5, sonrisa al 84, manos en el abanico); la firma sobre el tapete, dentro del canto y sin pisar cartas; empalme 179–180 → 0; cambio entre Vir, Alex, el Zurdo y Guille sin duplicados; capítulo 8 en PC y en móvil; fallo del GLB.
- **`t57_web57.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Vir no va dentro de la página.
- **Guille, Alex, el Zurdo, el tamaño fijo y el estudio:** sus pruebas siguen pasando.
- **Resto de la batería:** todo bien. `t57_red2.py` falló en la tanda y pasó al repetirla sola; `t57_web57.py` falló por una errata de la propia prueba, corregida, y pasa. `t57r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra (3–6, 18–35,5 y 79–88 s).

**Una diferencia con lo pedido:** el GLB solo trae pista de pesos para `Pose_R` (la mano de la máquina); `Pose_L` conserva sus morph targets pero el clip no los anima, y no se ha añadido nada.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.

---

# Club de Campo · v56 · Escenario nuevo: el estudio de Nair Leblanc

**Juego:** `index.html` + `cartas.js` + `modelos/*.glb` (en la web) · `codigo/club_de_campo_v56.html` al construirlo
**Base:** v55

Un escenario más para jugar: el estudio de tatuajes, hecho en 3D con la foto de 360° que mandó Ser.

## Cómo se desbloquea
- **Ganando contra la máquina una partida en la que esté Vir**, sea de rival o llevándola tú de Personaje. Vale el modo historia (capítulos 7 y 8) y las partidas sueltas.
- **No se puede comprar:** no tiene precio. Aparece en Premios, con los demás escenarios, y en «¿Dónde jugáis?».
- **Se guarda** en la colección (`stats.ganadasVir`), como las demás estadísticas.

## El escenario
- **Mismo sistema que el Bar Lucky y la Plaza Mayor:** la foto se pinta en las paredes, cada una a su distancia, con el suelo y el techo planos.
- **Lo que se ve detrás de la mesa:** el altillo, el espejo y el suelo de cristal. A los lados, la pared de ladrillo con las firmas y la pared de los dibujos con el mostrador.
- **Bajo la mesa:** tarima rojiza y una alfombra redonda, dibujadas, del estilo de las del estudio. Tapan la zona de la foto que queda a los pies de la cámara.
- **De la foto se ha quitado** lo que estaba pegado a la cámara (el tablero donde se apoyaba, los cojines y la silla de mimbre), porque saldría tumbado en el suelo.
- **Foto ampliada** a 4096×2048 con superresolución (`tools/pano56.py`); en el móvil se usa a la mitad, como en los otros escenarios.
- **Es un sitio cerrado:** «De aquí no nos mueven» no vale aquí.
- **Sonido:** no tiene ambiente propio todavía; suena la guitarra de siempre.

## Archivos
- **Nuevos:** `codigo/src/v56_estudio.js`, `codigo/build_v56.py`, `codigo/tools/pano56.py`, `codigo/assets56/` (la foto, la foto ampliada y la miniatura), `codigo/t56_estudio56.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v53`), `index.html` (7,4 MB; lleva la foto dentro, como las de los otros escenarios).
- **Pruebas:** las `t55_*` pasan a `t56_*`.

## Comprobado
- **`t56_estudio56.py`: todo bien.** El escenario está en Premios, bloqueado y sin precio; no se desbloquea al ganar sin Vir ni al perder con ella; sí al ganar con Vir de rival y al ganar llevándola tú; se monta en 3D con su foto (4096×2048 en PC, 2048×1024 en móvil), con la tarima, la alfombra y las sombras; se puede cambiar a otro escenario y volver; sin errores, en PC y en móvil (con Guille en 3D delante).
- **Batería completa:** todo bien. `t56_red2.py` y `t56_v52zurdo52.py` fallaron en la tanda (la máquina iba cargada) y pasaron al repetirlas solas. `t56r_bot.py` sigue dando hash distinto, como desde la v51 (cosa del entorno de pruebas).
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en PC (partida y plano general) y en móvil.

## Arreglo · el estudio, como una sala de verdad
- **Qué pasaba:** al girar la vista previa, las paredes se cortaban y se abombaban y el techo salía deformado. La foto se pintaba sobre una especie de cúpula con una distancia distinta en cada dirección, y la cámara, al girar, llegaba a salirse por el lado del escaparate.
- **Ahora:** la sala está medida en la foto y es una sala recta: cuatro paredes verticales, suelo plano y techo plano a su altura (la misma en las dos paredes largas). La foto se pinta en ellas, sin cortes ni saltos al girar.
- **La mesa va en el centro del local** y no donde estaba la cámara de la foto, que quedaba pegada al escaparate.
- **El local va a 1,4 veces su tamaño** para que la cámara, que gira alrededor de la mesa, quede siempre dentro (le sobran casi 7 unidades hasta la pared más cercana, en móvil).
- **El columpio se ha quitado de la foto:** cuelga justo donde va la mesa y salía pintado en el suelo.
- **Prueba:** `t56_estudio56.py` comprueba además que hay cuatro paredes y techo y que la cámara de la vista previa no se sale de la sala.
- **Caché:** `club-de-campo-v54`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.

---

# Club de Campo · v55 · Guille, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb` + `modelos/alex.glb` + `modelos/guille.glb` (en la web) · `codigo/club_de_campo_v55.html` al construirlo
**Base:** v54

Cuando Guille es tu rival contra la máquina, en su sitio está su modelo `Guille_Club_de_Campo_180s_v2.glb`, tal cual viene. Guille no estaba en el juego en 3D: esta es su primera versión, hecha directamente con el archivo v2.

## Cuándo sale
- **Capítulo 2 del modo historia** («Cañas en el Barvel», contra Alex y Guille).
- **Partidas sueltas contra la máquina** en las que te toque Guille de rival (los rivales salen al azar).
- **Su carta de Personaje** no cambia.

## El mismo sistema que el Zurdo y Alex
- **Archivo:** `modelos/guille.glb` (2,9 MB), en minúsculas como los otros dos. Se carga con `GLTFLoader` una sola vez, la primera vez que hace falta.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos ni al cambiar de partida.
- **Encuadre:** el mismo que el Zurdo, con el 35 % aplicado una sola vez. El GLB va a escala 1 dentro de su contenedor.
- **Sin correcciones por fuera:** no se toca el brazo, la mano, los dedos, el perrito ni la locomotora. Todo lo mueve el clip.

## Manos, locomotora y perrito
- **Manos con morph targets:** `Pose_R` (Abrir, Cabina) y `Pose_L` (Abrir, Acariciar) se conservan, y las dos pistas de pesos del clip quedan enlazadas al mezclador.
- **Locomotora:** sale tres veces (hacia los segundos 19, 119 y 153), con las ruedas girando y la mano en la cabina.
- **Perrito:** del 75,5 al 91,5. La caricia va del 81,5 al 86, con la mano abierta; hacia el 83,4 Guille y el perrito entornan los ojos.
- **Ojos alegres** hacia el 4,4 y cara de concentración hacia el 8,5.
- **Decorado sin clics:** ninguna malla del modelo recibe toques; solo las cartas del juego.

## Cartas
- **Igual que con el Zurdo:** las seis cartas del GLB no se dibujan. En sus sitios van las cartas reales de la mano de Guille, con el dorso del juego y tantas como tenga.
- **Se quedan en el aire** cuando retira una mano para la locomotora o para acariciar al perrito.

## Alex y Guille a la vez (capítulo 2)
- **Antes** solo podía verse un rival en 3D a la vez. **Ahora** se ven los dos, cada uno en su lado, con su mezclador y sus cartas.
- **En PC** cada uno está en su silla. **En móvil en vertical** las sillas caen fuera de la pantalla y se les corre por el borde de la mesa hacia el fondo (unos 26 grados).
- **Una sola luz** para los rivales, como antes: ahora acompaña al que tiene el turno y pasa de uno a otro con un fundido.
- **Guille ocupa más a los lados** (locomotora a un lado, perrito al otro), y eso se tiene en cuenta para que no se salgan de la pantalla.

## Si el GLB de Guille no carga
- La partida sigue igual: sus cartas se ven como las de cualquier rival sin modelo. Se reintenta en la siguiente partida.

## Archivos
- **Nuevos:** `modelos/guille.glb`, `codigo/src/v55_guille.js`, `codigo/build_v55.py`, `codigo/t55_guille55.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (varios rivales a la vez, luz por turno, anchura por rival), `codigo/web.py`, `sw.js` (caché `club-de-campo-v51`, con `modelos/guille.glb`), `index.html`.
- **Pruebas:** las `t54_*` pasan a `t55_*`; `t55_v54alex54.py` y `t55_web55.py` se han ajustado a que Guille ya sale en 3D.

## Comprobado
- **`t55_guille55.py`: todo bien (15 de 15).** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, sin taparse con la mesa, pies ocultos, pelo bajo los paneles); manos y pesos de `Pose_L`/`Pose_R`; expresiones a los 4,4 y 8,5 s; locomotora en sus tres ratos; perrito y caricia; cartas en el aire; empalme 179–180 → 0 (salto de 0,0009); cambio Guille → Alex → Zurdo → Guille sin duplicados; capítulo 2 en PC y en móvil con los dos a la vez; fallo del GLB.
- **`t55_v54alex54.py`, `t55_v53zurdo53.py`, `t55_v52zurdo52.py`: todo bien.** Alex y el Zurdo siguen igual.
- **`t55_web55.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Guille no va dentro de la página.
- **Resto de la batería:** todo bien. `t55_v35cambios.py` y `t55_v48mazos_red.py` fallaron en la tanda por tiempo y pasaron al repetirlas solas. `t55r_bot.py` sigue dando hash distinto, como desde la v51 (cosa del entorno de pruebas).
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC, y un vídeo de muestra de los tramos 3–9, 17–27 y 76–90 s.

## Arreglo · el rival ya no cambia de tamaño durante la partida
- **Qué pasaba:** el Zurdo, Alex y Guille encogían y crecían al robar, jugar o activar cartas. Su tamaño se medía contra los paneles de arriba, y el panel de lo que va pasando (y la ficha del rival) cambian de alto con cada jugada.
- **Ahora:** el tamaño se fija con la medida del principio, la grande, y no vuelve a cambiar durante la partida. Solo se recalcula si cambia la pantalla (girar el móvil, cambiar el tamaño de la ventana).
- **Enfrente (uno contra uno):** el panel de lo que va pasando ya no cuenta. Cuando se despliega, tapa un poco el pelo.
- **A los lados (capítulo 2):** ese panel cuenta siempre igual (su cabecera más dos renglones), tenga los que tenga.
- **Prueba nueva:** `t55_tamano.py` juega un rato en móvil, uno contra uno y en el capítulo 2, y comprueba que el panel cambia y el tamaño no. Pasan también las pruebas de Guille, Alex y el Zurdo.
- **Caché:** `club-de-campo-v52`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages (desde aquí no se puede abrir).
- El rendimiento con dos modelos a la vez: la máquina de pruebas no tiene tarjeta gráfica y no sirve para medirlo.

---

# Club de Campo · v54 · Alex, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb` + `modelos/alex.glb` (en la web) · `codigo/club_de_campo_v54.html` al construirlo
**Base:** v53

Cuando Alex es tu rival contra la máquina, en su sitio está su modelo `Alex_Club_de_Campo_180s.glb`, tal cual viene. El Zurdo sigue como estaba.

## Cuándo sale
- **Capítulo 2 del modo historia** («Cañas en el Barvel», contra Alex y Guille).
- **Partidas sueltas contra la máquina** en las que te toque Alex de rival. Ahí los rivales salen al azar: no hay selector de rivales en el juego.
- **Nunca a la vez que el Zurdo:** el Zurdo solo sale en el capítulo 1, donde Alex no juega.
- **Su carta de Personaje** no cambia: sigue en la baraja y funciona igual.

## El mismo sistema que el Zurdo
- **Un rival por GLB:** lo que hacía el Zurdo es ahora `rival53()`. Cada rival tiene su archivo, su carga, su `AnimationMixer` y su condición para salir.
- **Carga:** con `GLTFLoader`, una sola vez, la primera vez que hace falta. Está en `modelos/alex.glb` (2,5 MB), en minúsculas, igual que `modelos/zurdo.glb`.
- **Animación:** el clip «Partida» se busca por nombre y va en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos ni al cambiar de partida.
- **Sin añadidos:** nada de los cascos ni del canguro del Zurdo, ni labios, ni otra jarra, ni partículas. El cigarro, la brasa, el humo y la jarra vienen animados en el GLB.
- **No hace falta `SkeletonUtils.clone`:** hay una sola instancia de cada rival y se reutiliza.

## Encuadre
- **Enfrente (uno contra uno):** el mismo que el Zurdo, con la misma regla y el 35 % aplicado una sola vez. El GLB va a escala 1 dentro de su contenedor.
- **Con varios rivales (capítulo 2):** no hay silla enfrente; Alex está a un lado.
  - Se sienta en su silla, mirando al jugador, con el mismo criterio de tamaño y altura.
  - En PC queda bajo el panel del registro, así que sale pequeño.
  - En móvil en vertical su silla cae fuera de la pantalla. Se le corre por el borde de la mesa hacia el fondo lo justo para verlo entero (unos 24–31 grados).
- **No se mide con el volumen de la escena:** el tamaño sale de la cabeza y de la pantalla, así que el humo y la jarra no lo encogen.

## Humo, cigarro y jarra
- **Humo:** las siete volutas conservan su textura con transparencia: `transparent`, sin escribir profundidad y con prueba de profundidad. No proyectan sombra ni reciben clics.
- **Ningún material se cambia** en el resto del modelo.
- **Caladas** hacia los segundos 16–24, 64–72 y 142–150. **Jarra** del 93 al 101, con el beso (Alex cierra los ojos) hacia el 97,5.

## Cartas
- **Igual que con el Zurdo:** las seis cartas del GLB no se dibujan. En sus sitios van las cartas reales de la mano de Alex, con el dorso del juego y tantas como tenga.
- **Se quedan en el aire** cuando retira una mano para fumar o coger la jarra.
- **Robar, jugar y descartar** se siguen viendo. Nunca se ve la cara de sus cartas.
- **Las de Guille** y las de los demás rivales siguen como siempre.

## Si el GLB de Alex no carga
- La partida va como antes, con su abanico de cartas flotando. Alex no tiene muñeco de respaldo.

## Archivos
- **`modelos/alex.glb`:** el modelo.
- **`codigo/src/v54_alex.js`:** el alta de Alex.
- **`codigo/src/v53_zurdo_glb.js`:** ahora es el sistema común (`rival53`), con la colocación para sillas que no están enfrente.
- **`codigo/build_v54.py` y `codigo/web.py`:** meten o sacan el GLB igual que el del Zurdo. `sw.js` lo guarda para jugar sin conexión.

## Pruebas
- **`t54_alex54.py`** (copia de trabajo):
  - **Carga:** una vez, con su propio mezclador (distinto del del Zurdo); el del Zurdo ni se carga si no hace falta.
  - **Animación:** un solo clip, «Partida», en bucle infinito, velocidad 1; avanza con el tiempo real.
  - **Encuadre enfrente:** aumento de 1,35 una sola vez, el GLB a escala 1 dentro de su contenedor, sin correrse de su silla.
  - **Cartas,** con 0, 1, 3, 6 y 9: las de verdad, en los sitios del GLB, de espaldas, sin las seis del GLB.
  - **Los 180 segundos:**
    - ninguna carta de frente ni fuera de la pantalla;
    - ni cartas ni manos tapadas por la mesa, y los pies sin verse;
    - el gorro, por debajo de la barra de arriba (2 px de margen en la ventana de 960×540).
  - **Humo:**
    - las siete volutas, transparentes, sin escribir profundidad y sin sombra;
    - aparecen en las tres caladas y no fuera de ellas;
    - los otros 28 materiales siguen opacos.
  - **Jarra:** sale del 93,5 al 100,5 y Alex cierra los ojos en el beso (97–98).
  - **Cartas en el aire:** con la mano en la jarra, las cartas no se mueven de su sitio.
  - **Empalme:** el salto entre el final y el principio es menor de una milésima.
  - **Cambio Zurdo ↔ Alex** (cuatro partidas seguidas):
    - solo se ve uno cada vez;
    - una carga y un mezclador de cada uno;
    - el mismo número de objetos en la escena;
    - ninguna animación se reinicia.
  - **Capítulo 2 en PC:** Alex en su silla y a la vista; las cartas de Guille, como siempre.
  - **Si su GLB falla:** la partida va normal.
  - **Móvil en vertical:** uno contra uno como el Zurdo; en el capítulo 2 se le corre 24 grados y se ve entero.
- **`t54_web54.py`** (la web servida por HTTP): cada GLB se pide una sola vez (`zurdo.glb` y `alex.glb`), aunque se juegue dos veces contra cada uno.
- **`t54_v53zurdo53.py`:** la prueba del Zurdo de la v53, que pasa igual. Su comprobación de «otros capítulos» usa ahora el capítulo 3, porque en el 2 ya sale Alex.
- **El resto:** la batería de la v53, repetida sobre la v54. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - `t54_red2.py` y `t54_v35cambios.py` se quedaron esperando en la batería (el ritmo de la máquina) y salieron bien al repetirlas solas.
- **Excepción conocida:** `t54r_bot.py` sigue sin dar el mismo resultado en sus dos vueltas en esta máquina, como desde la v51.
- **Sin probar:** un móvil Android de verdad y GitHub Pages en sí; las pruebas son con Chromium en modo móvil y con un servidor local. Tampoco el rendimiento real: la máquina de pruebas dibuja sin tarjeta gráfica.

---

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

---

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

---

# Club de Campo · v51 · Dos celebraciones más: «Tu Personaje» y «Ferlaner loco»

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v51.html` al construirlo
**Base:** v50

Las dos celebraciones que faltaban, en 3D como las de la v50. Están en Premios › Celebraciones, cada una con su botón «Ver».

## Tu Personaje
- **Qué carta sale:**
  - en partida, la del Personaje con el que juegas;
  - en la vista previa de Premios, tu Personaje del modo historia.
- **Llega:** sale de abajo dando vueltas (se ve el dorso rojo), se coloca en grande en el centro y se balancea un poco. Detrás tiene rayos de luz dorados y el resto de la escena se oscurece.
- **El destello:**
  - un brillo cruza la carta en diagonal;
  - alrededor salen un halo, un pequeño temblor y chispas doradas;
  - suena un arpegio de campanitas.
- **El guiño:**
  - el ojo de la foto se cierra de verdad (a medias, del todo, a medias y se abre);
  - la carta ladea un poco la cabeza hacia ese lado;
  - en el rabillo del ojo sale una estrellita con un «ting».
- **Con gafas de sol** (Alex, Eli y Lele): la estrellita brilla en los dos cristales.
- **Con los ojos casi cerrados o muy pequeños en la foto:** solo sale la estrellita.
- **Se va:** al final da media vuelta y se va hacia arriba dejando chispas.
- **Cómo se hace el guiño:**
  - `tools/guino51.py` busca la cara y los párpados de cada carta con MediaPipe;
  - rellena el ojo con la piel de alrededor y dibuja la línea del párpado cerrado, como un arco limpio de rabillo a rabillo;
  - guarda dos parches pequeños por carta (medio cerrado y cerrado) en `codigo/assets51/guino51.json`;
  - el juego los pinta encima de la foto en el momento del guiño;
  - hay guiño de párpado para 9 Personajes, destello en las gafas para 3 y estrellita sola para el resto.

## Ferlaner loco
- **El escudo:** el de Ferlaner (FERLANER MÜNCHEN), como una moneda gorda de canto dorado.
- **Aparece** en el centro con un «pop», girando.
- **Se vuelve loco:**
  - va de un lado a otro de la pantalla y cruza también de arriba abajo;
  - da medias vueltas, rueda sobre sí misma y se acerca y se aleja;
  - rebota en los bordes, aplastándose como un muelle, con un «boing» en cada rebote;
  - deja una estela de copias transparentes y chispas doradas.
- **A mitad, tirita:** se para, vibra, gira sobre sí misma hacia un lado y hacia el otro y da medias vueltas muy seguidas, con un traqueteo de moneda. Luego sale disparada otra vez.
- **Al final:**
  - vuelve al centro con un muelle y se queda de cara;
  - brilla con una estrellita en el canto, chispas y campanitas;
  - se va de un salto hacia arriba, girando.
- **Nunca se sale de la pantalla** mientras rebota, ni en el móvil en vertical.

## En Premios
- **Tu Personaje 😉:** 400 ClubCamperas o ganar 5 partidas contra la IA.
- **Ferlaner loco 🌀:** 400 ClubCamperas o cerrar 20 tratos.

## Detalles
- **Pantalla:** la carta y la moneda van pegadas a la cámara, así que siempre salen centradas y al tamaño de la pantalla. En el móvil en vertical la carta cabe entera.
- **Reducir movimiento:** con «reducir movimiento» sale el confeti plano de siempre.
- **Sonidos nuevos,** dentro del motor de sonido: muelle, destello, «ting» y traqueteo.

## Archivos
- **`codigo/src/v51_fiesta.js`:** las dos celebraciones.
- **`codigo/src/v51_sonidos.inc.js`:** sus sonidos.
- **`codigo/tools/guino51.py` y `codigo/assets51/guino51.json`:** los guiños.
- **`codigo/build_v51.py`:** junta todo.

## Pruebas
- **`t51_fiesta51.py`:** para el bucle de dibujo y avanza el reloj de la fiesta a mano.
  - **Premios:** las dos nuevas en Celebraciones (ya son 10), con dibujo, precio, requisito y «Ver».
  - **Guiños:** hay uno preparado para cada Personaje y los párpados se cargan con su tamaño.
  - **Vista previa:** sin partida sale tu Personaje del modo historia, y el menú vuelve al acabar.
  - **Tu Personaje en partida (con Celes):**
    - la carta llega, con rayos detrás;
    - el destello cruza la carta;
    - el ojo de la foto se cierra de verdad (cambian los píxeles del ojo), con su estrellita;
    - el ojo vuelve a quedar como estaba y la carta se va.
  - **Con gafas (Lele):** salen dos estrellitas, una en cada cristal.
  - **Ferlaner loco:**
    - va de un lado a otro sin salirse nunca de la pantalla;
    - rebota, da medias vueltas y deja estela;
    - acaba de cara en el centro con su brillo y se va hacia arriba.
  - **Cambiar de celebración a mitad** no deja restos, tampoco al pasar a una de la v50.
  - **«Reducir movimiento»:** sale el confeti plano.
  - **El móvil en vertical:** la carta (de Laura, que guiña) cabe entera y la moneda no se sale.
  - **Sonidos:** el muelle, el destello, el «ting» y el traqueteo, con sus niveles y su banda.
- **El resto:** la batería de la v50, repetida sobre la v51 (`t50_fiesta50.py` pasa a llamarse `t51_v50fiesta50.py` y ahora espera 10 celebraciones).
  - Todo salió bien a la primera.
  - Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - El bot da el mismo resultado en sus dos vueltas.

---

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

---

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

---

# Club de Campo · v48 · Elegir mazo antes de empezar: el general o cada uno el suyo

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v48.html` al construirlo
**Base:** v47

## Antes de empezar, ¿con qué mazo jugáis?
- **Mazo general:** todos roban del mismo mazo, como hasta ahora.
- **Tu mazo:** cada jugador roba del suyo. Tú juegas con tu mazo de 40 cartas (uno completo de Colección → Mazos).
- **Dónde se elige:**
  - **Partida rápida y evento contra Eli:** al darle a Jugar o a Combatir sale la ventana «¿Con qué mazo jugáis?».
    - Si tienes varios mazos completos, se elige cuál.
    - Si no tienes ninguno completo, «Tu mazo» no se puede elegir: te dice qué le falta y te lleva a prepararlo.
    - Recuerda lo último que elegiste.
  - **«Otra vez» y «Reintentar» (al perder contra Eli):** repiten con el mismo mazo, sin volver a preguntar.
  - **Salas en línea:** el anfitrión elige entre mazo general corto (70 cartas), mazo general completo o «Cada uno con su mazo».
    - Con «Cada uno con su mazo», cada persona elige el suyo en la sala; sale el de siempre si está completo.
    - Quien no tenga uno completo juega con uno al azar.
    - En la sala se ve con qué mazo juega cada uno.
  - **Modo prueba (un solo móvil):** «¿Con qué mazo?» Mazo general o «Cada uno el suyo». Con lo segundo, cada asiento elige uno de los mazos de ese móvil o uno al azar.
  - **Modo historia:** siempre con el mazo general, sin preguntar.

## Cómo se juega con mazos individuales
- **Las IA** juegan con un mazo de 40 hecho al azar con las mismas reglas que el tuyo: 23 criaturas (2 legendarias), 7 hechizos, 4 instantáneas y 6 objetos, y como mucho 2 copias de cada carta.
- **Eli, en su evento,** lleva siempre las 5 cartas de la 2.ª temporada en el suyo.
- **Cartas rojas:** cada mazo lleva el Elemento y el Lugar de su Personaje. El Personaje empieza en la banca, como siempre.
- **Cartas especiales:** las 2 de Cambio de fase, la Carta Corrupta y, si se juega con ella, «Directed by Robert B. Weide» se meten en mazos de jugadores al azar, a la misma altura que en el mazo general.
- **Robar:** se empieza con 6 cartas del mazo de cada uno, y cada uno roba del suyo, también cuando un efecto le hace robar.
- **Efectos:** los que miran o sacan cartas del mazo usan el de quien juega la carta.
- **Fin de la partida:** acaba cuando a alguien le toca robar y su mazo está vacío, igual que cuando se acababa el mazo general.
- **En línea:** los mazos de los demás no se ven en tu móvil.
- **Partidas guardadas:** se guardan con los mazos de cada uno y siguen igual al continuar.

## Pruebas
- **`t48_mazos.py`:**
  - la ventana en la partida rápida;
  - el reparto con tu mazo: tus 40 cartas, reglas de los mazos de la IA, rojas, especiales, sin cartas repetidas;
  - robar y pasar turno, y un efecto que saca cartas del mazo de quien la juega;
  - el fin de la partida al vaciarse un mazo;
  - «otra vez», guardar y continuar;
  - el mazo general como siempre;
  - sin mazo completo;
  - el evento con las cartas de Eli;
  - el modo historia sin preguntar;
  - el modo prueba con un mazo por asiento.
- **`t48_mazos_red.py`:** la sala en línea con «Cada uno con su mazo»:
  - los mazos de cada uno, y el de la IA al azar;
  - nada visible en el móvil del invitado;
  - el invitado roba del suyo.
- **El resto:** la batería de la v47, repetida sobre la v48. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41) y el bot da la misma partida. El bot y `t48_v43evento.py` se repitieron solos: el bot depende del ritmo de la máquina, y la del evento se probó otra vez con «Reintentar» ya cambiado.
- **Pruebas antiguas adaptadas:** `t48_v43evento.py` y `t48_v45arreglos.py`. Empezaban el evento directamente y ahora contestan «Mazo general» en la ventana nueva.
- **`t48_mazos.py`, además:** «Reintentar» tras perder contra Eli empieza con el mismo mazo, sin la ventana.

---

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

---

# Club de Campo · v46 · Cartas en grande al tocarlas, Super Eli y Jose malo nuevos, y el minijuego de las pizzas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v46.html` al construirlo
**Base:** v45

## Ver las cartas en grande en Colección y mazos
- **Un toque:** en Cartas (las dos temporadas, Personajes y ★ Especiales) y en la página del evento, tocar una carta tuya la abre en grande, con su foto a toda resolución.
  - Se desliza para pasar a la de al lado; un toque la cierra.
  - Debajo sale «🤝 Intercambiar», que antes estaba en la ficha.
  - Las que aún no tienes siguen abriendo su ficha con «¿?».
- **Mantener pulsado:** ahora también funciona en los Personajes y en las cartas del evento. Ya no sale el menú del navegador («Copiar imagen, Descargar imagen…»).
- **Al editar un mazo y al elegir cartas para un intercambio:** un toque sigue metiendo o eligiendo la carta. Se ven en grande manteniéndolas pulsadas, como antes.
- **Arreglo de paso:**
  - Desde la v45, en Personajes los que tienes salían con el marco vacío, sin su carta. Vuelven a salir.
  - En la página del evento, el botón de atrás del móvil pedía salir del juego en vez de volver al inicio.
  - En Personajes, el «Tienes X de Y» contaba los de las dos temporadas (salía «Tienes 4 de 1» en la 2.ª). Ahora cuenta los de la temporada que estás viendo.

## Las cartas nuevas de Super Eli y Jose malo, nunca muere
- **Las fotos:** las que mandó Ser sustituyen a las anteriores (nº 250 y 247), en el juego, la colección, el sobre morado y el evento.
- **Los textos:**
  - **Super Eli:** «Hay que sonreír. Si sonríes más que tu rival, cuando decidas atacarle, esta criatura suma +2 puntos a su poder de ataque».
  - **Jose malo, nunca muere:** «Si alguna Criatura Particular - Jose va al cementerio, usa esta carta para recuperarla y llevártela a tu mano».

## Jose malo, nunca muere: sin buscar a ciegas
- **Antes:** había que acertar a coger el Jose entre varias cartas del cementerio boca abajo.
- **Ahora:** si hay una Criatura Particular - Jose en el cementerio, va directa a tu mano. Si hay varias, la última que cayó.
- **Si no hay ninguna:** la carta vuelve a tu mano, como cualquier hechizo que no hace nada.

## Super Eli: «Hay que sonreír», el minijuego de las pizzas
- **Cuándo:** al atacar con Super Eli, con el botón «😄 Hay que sonreír» de su habilidad (la IA también la usa).
- **Cómo:**
  - Salen dos caras sonrientes frente a frente, una por cada jugador del combate.
  - Durante 10 segundos (tras una cuenta atrás de 3), cada uno le da pizzas a la suya deslizando el dedo de abajo arriba.
  - Cuanto más rápido es el deslizamiento, más pizzas: de 1 a 4 («+3 ¡Rápido!», «+4 ¡Volando!»).
  - Cada pizza que llega a la boca hace sonreír un poco más a su cara: de seria a una sonrisa con dientes, luego a carcajada con los ojos cerrados y brillos.
- **El resultado:**
  - Si la cara de quien ataca con Super Eli sonríe más (más pizzas), suma +2 al ataque.
  - Si empata o sonríe menos, no suma nada.
  - Al final salen las dos caras como han quedado, con sus pizzas.
- **Quién juega:**
  - **Contra la IA:** juegas tu cara y la de la IA se mueve sola. Hace más o menos pizzas según la dificultad: fácil 40–65, normal 60–90, difícil 80–115.
  - **Dos personas en el mismo móvil:** la pantalla se parte en dos y cada una desliza en su mitad.
  - **En línea:** cada persona juega en su móvil a la vez. La cara del otro sale con «?» hasta el final, y los dos ven el resultado. Si alguien se desconecta a mitad, contesta la IA por él.
  - **IA contra IA:** se ve deprisa (unos 3 segundos) y el resultado se cierra solo.
- **El botón de atrás:** durante el minijuego, el botón de atrás no te saca de la prueba. Pasa en todos los minijuegos.

## Pruebas
- **`t46_sonrisas.py`:**
  - las fotos y los textos nuevos;
  - Jose malo directo, el último en caer, sin ventana;
  - Super Eli: gana, pierde y empata;
  - quién juega en cada caso (contra la IA, te atacan, IA contra IA, mismo móvil, en línea);
  - el minijuego de verdad con deslizamientos rápidos y lentos, atacando y defendiendo;
  - dos personas en un móvil;
  - el botón de atrás;
  - el zoom en Personajes (toque, pulsación larga, sin menú del navegador), Cartas, Especiales, evento y editor de mazos;
  - el botón de intercambiar;
  - atrás en el evento.
- **`t46_sonrisa_red.py`:** el minijuego en línea con dos móviles:
  - la mesa contra el invitado, cada uno en su móvil a la vez;
  - la IA contra el invitado, con la mesa mirando;
  - el invitado que se va a mitad.
- **El resto:** la batería de la v45, repetida sobre la v46. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41) y el bot da la misma partida que en la v45. `t46_red2.py` y el bot fallan a veces dentro de la batería por el ritmo de la máquina; solos pasan (las de la v45 hacen lo mismo en esta máquina).
- **Pruebas antiguas adaptadas:**
  - `t46_v43evento.py`: Super Eli ya no pregunta «¿Ha sonreído?», así que se fuerza el resultado del minijuego. Jose malo ya no se busca a ciegas: va directo.
  - `t46_zoom.py`: en la colección, un toque ya no abre la ficha, abre la carta en grande con «Intercambiar». El aviso de la primera vez dice «Toca una carta para verla en grande».

---

# Club de Campo · v45 · Atrás del móvil, colección por temporadas, hechizos del rival a la vista y personajes únicos

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v45.html` al construirlo
**Base:** v44

## El botón de atrás del móvil
- **Qué hace:** el botón o el gesto de atrás del móvil (Android, o el navegador del iPhone) ya no cierra el juego. Hace lo mismo que el «‹» del juego, y va cerrando lo que haya encima en este orden:
  1. el zoom de una carta;
  2. el hechizo del rival en grande;
  3. el tutorial;
  4. el sobre que estás abriendo (primero salta al resumen y luego se cierra);
  5. el chat;
  6. la ficha de una carta o un aviso.
- **Con una decisión pendiente** (elegir carta, sí o no…): no se cierra y te recuerda «Elige una opción para seguir».
- **En los menús:** vuelve al menú anterior.
- **En partida:** si no hay nada abierto, abre el menú de la partida (la casita); otra vez, lo cierra.
- **En el inicio:** «Pulsa atrás otra vez para salir». Si vuelves a darle enseguida, sales; si no, sigues en el juego.

## Colección y mazos
- **Arriba, solo tres pestañas, siempre a la vista:** Cartas, Mazos e 🤝 Intercambios.
- **En Cartas:**
  - un interruptor «1.ª temporada / 2.ª temporada» (la segunda, en morado);
  - dentro, los filtros: Todas, Criaturas, Legendarias, Hechizos, Instantáneas y Objetos, más **Personajes** y **★ Especiales**, que antes eran pestañas;
  - en la 2.ª temporada solo salen los tipos que hay, y en Personajes, Eli.
- **En Mazos:** al editar un mazo, el mismo interruptor de temporada y los filtros por tipo, para meter cartas de una temporada u otra.
- **En Intercambios:** al elegir qué das y qué quieres, también la temporada y los filtros por tipo (además de los de rareza). Las cartas de la 2.ª temporada ya se pueden intercambiar.
- **Enlaces de antes:** los que llevaban a las pestañas «2.ª temporada», «Personajes» o «Especiales» siguen funcionando y abren su sitio nuevo.

## Los hechizos del rival, siempre a la vista
- **Antes:** la carta de un rival salía en grande solo si su hechizo o su instantánea iba contra ti o contra todos. «Premios Club de Campo», que coge 2 fichas Ferlaner del banco, no salía.
- **Ahora:** cualquier hechizo o instantánea que use un rival sale en grande («✨ Lele ha usado un hechizo»), con la carta, su nombre y lo que hace.
  - Se quita con «Entendido» o sola a los 9 segundos.
  - Los que van contra ti o contra todos salen como antes, una sola vez.
  - Los tuyos y los que no llegan a hacer nada no salen.

## Personajes, Elementos y Lugares únicos
- **El fallo:** al empezar, el Personaje de cada jugador se pone en juego por turnos mientras se reparten las manos. Si a un jugador le salía en la mano el Personaje de otro que aún no lo tenía en juego, al otro se le hacía uno nuevo, y había dos iguales. Pasó con Eli, pero podía pasar con cualquiera.
- **Ahora:** al empezar se comprueba que solo haya uno de cada Personaje, Elemento y Lugar. La copia que sobra sale de la mano y se repone con otra carta. También se arreglan así las partidas guardadas que ya lo tuvieran.
- **Un arreglo de paso:** el reparto al azar del modo prueba y de la partida local no daba la vuelta por donde se excluía a Eli, y ahora sí. Eli no sale sola si nadie la ha elegido.

## Pruebas
- **`t45_arreglos.py`:**
  - Personajes únicos: con la semilla en la que salían dos Eli, en 40 partidas más y con una copia metida a mano;
  - el hechizo del rival en grande, y los que no deben salir;
  - las tres pestañas, que caben;
  - las temporadas y los filtros en Cartas, Personajes y Especiales;
  - el editor de mazos y los intercambios;
  - el botón de atrás: menús, ficha, inicio, menú de la partida, decisión pendiente y sobre.
- **El resto:** la batería de la v44, repetida sobre la v45. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
- **Pruebas antiguas adaptadas:**
  - `t45_v43evento.py`: la «2.ª temporada» ya no es una pestaña, es el interruptor de temporada en Cartas y en el editor de mazos.
  - `t45_v39cambios.py`: al pasar el turno a mano a la persona (sin `nextTurn`), también se quita `discardMode`. Con el reparto nuevo, la IA acababa descartando y se quedaba puesto, así que la patata esperaba.

---

# Club de Campo · v44 · En el evento, las cartas que aún no tienes salen ocultas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v44.html` al construirlo
**Base:** v43

## Cartas ocultas en el evento de diciembre
- **Las que no tienes:** en «Qué puede salir en el sobre morado», las cartas de la 2.ª temporada que aún no tienes salen a oscuras, como cartas ocultas.
  - Se ve solo la forma de la carta: el marco, la barra del título, el hueco de la ilustración con una «?», el cuadro de texto y el valor, apenas insinuados.
  - Tienen un brillo suave que pasa de vez en cuando (no si el móvil tiene pedido reducir el movimiento).
  - En vez del nombre pone «Carta oculta».
  - Se siguen viendo la rareza, el tipo y la probabilidad.
  - La foto ni siquiera llega a la página: no se puede ver mirando el código.
- **Las que consigues:** en cuanto tienes una, sale tal cual es, con su foto, su nombre y «✔ La tienes».
- **La ficha de una oculta:** al tocarla sale «¿?», sin la carta, y dice dónde se consigue.

## Pruebas
- **`t44_ocultas.py`:**
  - las 5 ocultas sin foto ni nombre, y la página no tiene ni sus nombres ni sus imágenes;
  - la ficha de una oculta;
  - al tener dos, salen esas dos y las demás siguen ocultas;
  - al abrir un sobre morado se descubre la que sale;
  - con todas, ninguna oculta.
- **El resto:** la batería de la v43, repetida sobre la v44.
- **`t44_red.py`:** si falla, enseña el estado de la partida en el anfitrión y en el invitado y sus últimos mensajes de consola. En la batería falla a veces al esperar la criatura del invitado; suelto pasa siempre.

---

# Club de Campo · v43 · Evento de diciembre: Eli y las primeras cartas de la 2.ª temporada

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v43.html` al construirlo
**Base:** v42

## La casilla del evento
- **Dónde está:** es la primera del inicio, morada (las demás son de pergamino), a lo ancho de las dos columnas y fina.
- **Qué pone:** «Evento de diciembre». Si tienes sobres morados por abrir, lo dice y lleva un globo con cuántos.

## El combate contra Eli
- **Quién es:** Eli es la nueva personaje de la 2.ª temporada: Personaje Eli, Elemento Pizza y Lugar Posada de San Boal, con sus fotos y su cara para el avatar.
- **La partida:** en la página del evento, «Combatir contra Eli» abre una partida 1 contra 1, tú contra Eli, en el bar.
  - Eli empieza con su Personaje en juego.
  - La Pizza, la Posada de San Boal y las 5 cartas de la 2.ª temporada están siempre en el mazo de esa partida.
- **Si ganas:**
  - te llevas un sobre morado y los puntos de siempre;
  - la primera vez, además, Eli se une a tus personajes (con su Pizza y su Posada de San Boal) y puedes jugar con ella.
- **Si pierdes:** «Reintentar».
- **Cada victoria, un sobre.**
- **Eli no sale al azar:** no sale como rival en la partida rápida hasta que la desbloqueas, ni se reparte sola en el modo prueba o en las salas en línea.
  - El reto «Desbloquea a los 20 personajes» sigue contando los 20 de la 1.ª temporada.

## El sobre morado de la 2.ª temporada
- **Cómo es:**
  - de aluminio morado, con «★ 2.ª TEMPORADA ★»;
  - se abre igual que el azul;
  - el resumen dice cuántas cartas de la 2.ª temporada tienes y cuántos sobres te quedan.
- **Qué trae:** 1 carta de estas 5:
  - Carlos Klaroh (246);
  - Jose malo, nunca muere (247, hechizo);
  - El «Cho» (248);
  - La joven del aro (249, legendaria);
  - Super Eli (250).
- **Probabilidades:**
  - las tres criaturas, 26,1 % cada una;
  - el hechizo, 13,0 % (la mitad que una criatura);
  - la legendaria, 8,7 % (un tercio).
- **El sobre azul no cambia:** sigue teniendo las 245 cartas de la 1.ª temporada.

## La 2.ª temporada en la colección
- **Colección y mazos:** una pestaña nueva, «2.ª temporada», con las 5 cartas, cuántas tienes y el enlace al evento.
- **El editor de mazos:** un filtro «2.ª temporada» para meterlas en tus mazos.
- **Las que aún no tienes:** su ficha dice dónde se consiguen.

## Las cartas en partida
- **Dónde salen:** las 5 entran en el mazo de las partidas, como las de la 1.ª temporada.
- **Super Eli (Luz, 4):** al atacar, «¿Ha sonreído?». Si el rival ha sonreído cuando decides atacarle, suma +2 al ataque.
- **La joven del aro (legendaria, 5):**
  - tira el dado especial;
  - con +, ningún rival con un Personaje femenino activo puede atacarte; con −, lo mismo con los masculinos;
  - dura hasta tu próximo turno, y el estado lo dice en el panel.
- **Jose malo, nunca muere (hechizo):**
  - si hay un Jose en el cementerio, salen hasta 6 cartas del cementerio boca abajo, con los Jose entre ellas;
  - eliges una: si es un Jose, vuelve a tu mano; si no, el hechizo se gasta;
  - sin ningún Jose en el cementerio no se puede lanzar y vuelve a tu mano;
  - la IA elige al azar.
- **El «Cho» (Fuego, 2) y Carlos Klaroh (Agua, 2):** no tienen habilidad.

## Pruebas
- **`t43_evento.py`:**
  - los datos y las fotos;
  - la casilla morada (la primera, a lo ancho y fina);
  - la página del evento;
  - las probabilidades del sobre (60.000 tiradas);
  - el combate contra Eli, perdiendo (reintentar) y ganando (sobre y desbloqueo), y otra victoria (otro sobre);
  - abrir el sobre morado y el resumen, y que sin sobres no se abre;
  - la pestaña de la colección y el filtro del editor de mazos;
  - Eli jugable y que no sale al azar;
  - Super Eli, La joven del aro y Jose malo (al azar y eligiendo boca abajo).
- **El resto:** la batería de la v42, repetida sobre la v43.
- **Las referencias de habilidades y cartas** (`pruebas_ref/`) se actualizan a la v43:
  - las 5 cartas nuevas entran en el mazo y cambian la secuencia de azar con la que se baraja, así que 7 de 44 habilidades y 7 de 41 cartas sacan otros dados u otros personajes;
  - con `?sint2=1` en la dirección esas 5 cartas se quedan fuera del mazo, y entonces las pruebas dan exactamente lo de antes (44/44 y 41/41);
  - la lógica no ha cambiado.

---

# Club de Campo · v42 · Balón de fútbol realista en las fundas de fútbol, y tu imagen también en la de princesa

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v42.html` al construirlo
**Base:** v41

## Fundas azulgrana y merengue: un balón de verdad
- **Fuera los escudos:** en el centro hay ahora un balón de fútbol realista, el clásico de 12 pentágonos negros y 20 hexágonos blancos, dibujado en 3D:
  - luz arriba a la izquierda y sombra abajo a la derecha;
  - costuras hundidas y un granulado fino de cuero;
  - un reflejo suave y su sombra en el suelo.
- **Fuera también los brillos:** se quitan los rayos de luz blanca, el halo y los destellos.
- **Azulgrana:** la normal sigue a rayas azulgrana y la de Personaje, toda roja.
- **Merengue:** la normal sigue blanca con oro y la de Personaje, morada; las dos con el laurel y las tres estrellas.

## Tu imagen en el centro: también en la de princesa
- **La de princesa también:** como en la azulgrana y la merengue, en Premios → Fundas, si es tuya, aparece «🖼 Tu imagen en el centro».
- **Dónde va:**
  - la imagen va dentro del espejo y lo llena entero;
  - el marco de perlas, las volutas y el corazón se quedan;
  - debajo lleva un fondo rosa suave, por si la imagen tiene transparencias.
- **Solo en tu dispositivo:** como antes, no va a la cuenta, ni a la nube, ni a la partida en línea.
- **Sin resplandor:** en la azulgrana y la merengue, tu imagen ya no lleva el resplandor blanco, solo una sombra suave.

## Pruebas
- **`t42_balon.py`:**
  - en el centro hay un balón (blanco y negro, sin color de escudo);
  - no se pintan rayos ni destellos;
  - los fondos de las cuatro variantes son los que tocan;
  - las descripciones están en la funda y en el premio;
  - en la de princesa, la imagen va dentro del espejo y el marco se queda;
  - en la azulgrana, tu imagen sustituye al balón;
  - nada entra en la colección;
  - se ve en la mesa;
  - al quitarla, vuelven el espejo de cuento y el balón.
- **El resto:** la batería de la v41, repetida sobre la v42. En las pruebas antiguas que miraban el escudo o los rayos, esa comprobación pasa a mirar el balón o que ya no hay rayos.

---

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

---

# Club de Campo · v40 · Fundas de princesa y de fútbol con diseño propio

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v40.html` al construirlo
**Base:** v39

## Funda de princesa rosa: un espejo de cuento
- **En el centro**, un espejo ovalado con marco de perlas, volutas y un corazón con gema.
- **Dentro, una escena de cuento:**
  - cielo de atardecer con estrellas y luna creciente;
  - un castillo de piedra con almenas en la colina, como los de Castilla, con las ventanas encendidas y el estandarte del Club;
  - luciérnagas y flores en la hierba.
- **Tres princesas del Club, inventadas**, de espaldas, mirando el castillo:
  - **Olivia:** coleta alta con lazo y tiara;
  - **Candela:** rizos con corona de flores y falda de volantes;
  - **Valeria:** trenza larga y capa de tul con estrellitas.
- **Cada variante lleva sus vestidos de gala:**
  - en la normal, lavanda con estrellas, coral con volantes y champán;
  - en la de Personaje, vino con oro, zafiro y marfil, con el marco del espejo en oro.
- **Se mantienen** el encaje festoneado, los corazones, la purpurina y el letrero «Club de Campo».
- **Diseño propio:** no copia a ninguna princesa de película. Peinados, vestidos y castillo están hechos para el Club.

## Fundas merengue y azulgrana: escudos propios del Club
- **Cambio:** el balón suelto del centro deja paso a un escudo heráldico propio, en oro con brillo de esmalte.
- **Azulgrana:**
  - escudo francés partido en azul y grana;
  - un cabrío de oro, tres estrellas en lo alto y el balón abajo;
  - un halo dorado detrás y la corona de cinco estrellas.
- **Merengue:**
  - escudo español con el jefe blanco y un lucero de oro de ocho puntas;
  - una faja de oro;
  - la punta azul marino (morada en la de Personaje) con el balón y dos estrellas;
  - rodeado del laurel de oro y con las tres estrellas encima.
- **Diseño propio:** los escudos no se parecen a los de ningún club. Llevan solo los colores de la camiseta.
- **El resto de la funda no cambia:** las rayas, el cuello y el marco.

## Tienda y premios
- **Descripciones nuevas** de las tres fundas en Premios → Fundas.
- **Sin cambios:** el precio y el requisito (250 y abrir 5 sobres; 350 y ganar 4 partidas contra la IA).

## Pruebas
- **`t40_fundas_nuevas.py`:**
  - las seis caras se pintan;
  - la normal y la de Personaje son distintas;
  - el cielo, la luna y los escudos están donde tocan;
  - las descripciones están en la funda, en el premio y en la tienda;
  - el precio y el requisito son los de siempre;
  - la funda se ve en la mesa y en el abanico de «robar a ciegas».
- **El resto:** la batería de la v39, repetida sobre la v40.

---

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

---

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

---

# Club de Campo · v37 · El tutorial explica las excepciones y aclaraciones, y los tratos «dos rondas seguidas»

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v37.html` al construirlo
**Base:** v36

## Tema nuevo del tutorial: «📌 Excepciones y aclaraciones»
Va al final del tutorial, como apéndice. Tiene 9 pasos y su pregunta de repaso.

- **Contra la IA:**
  - los retos en persona se juegan como minijuegos y la IA simula su parte;
  - lo que no se puede comprobar con el móvil es una «🔁 Jugada análoga» (moneda, dado o votación);
  - los tratos se deciden con el dado: con 4 o más coincidís;
  - solo te sale una ventana cuando la decisión es tuya.
- **Uno contra uno:**
  - siempre atacas al otro, pero las fases siguen dando fichas Ferlaner y en la Fase 3 hay dos hechizos;
  - «tu derecha» o «tu izquierda» es tu rival;
  - hay trato una ronda sí y otra no;
  - ojo con «Inspección sorpresa» desde la Fase 2.
- **Habilidades y hechizos:**
  - una criatura común usa su habilidad una vez en toda la partida (aunque vuelva a la mano);
  - una legendaria, como mucho una vez por turno;
  - lo que es propio de la carta siempre está activo;
  - los hechizos van después de robar y nunca en un combate;
  - si una carta no puede hacer nada, vuelve a tu mano.
- **Cartas que se quedan encima:**
  - Charry Blinders: se paga con 2 fichas Ferlaner, y mientras tanto estás indefenso;
  - Recaída: te libras sacrificando una carta roja;
  - Patata caliente: explota a los 9 minutos.
- **Lo que el juego ya sabe:**
  - edades, idiomas, vida laboral, tatuajes, chicas y mascotas;
  - De aquí no nos mueven, solo en sitios abiertos;
  - el chat también cuenta.
- **Descartes y mano llena:**
  - tres del mismo tipo por una;
  - se roba siempre;
  - si te pasas, eliges en el momento cuáles van al cementerio (la Corrupta no).
- **Tu baraja:**
  - las reglas de los 40: 20 criaturas o más, como mucho 3 legendarias, 10 hechizos, 6 instantáneas, 8 objetos y 2 copias;
  - de momento se juega con el mazo común de la mesa.
- **En línea y en local:**
  - en línea, el anfitrión hace de mesa, los duelos en directo se simulan y aún no hay tratos;
  - si alguien se va, juega la IA por él;
  - en local, desde la 🏠 se puede añadir a alguien que llega tarde.
- **Trucos de la mesa:**
  - mantener pulsada una carta;
  - solo mirar fuera de tu turno;
  - el hechizo del rival se ve en grande;
  - el panel del turno;
  - la 🏠 como menú de la partida.

## Retoques en otros temas
- **«Tratos › Las normas»:** ahora dice «no con el mismo jugador **dos rondas seguidas**» (antes, «dos veces seguidas»).
- **«Tu turno › 1 · Robar»:** decía que las cartas que sobran se pueden dar a otros. En la app se descartan en cuanto robas, y eso es lo que dice ahora.

## Tratos: «no con el mismo jugador dos rondas seguidas»
- **Antes:** el juego te bloqueaba los tratos con tu último socio **hasta que hicieras uno con otro**. En 1 contra 1 eso dejaba un solo trato en toda la partida.
- **Ahora:** se apunta la ronda del trato.
  - El bloqueo dura solo la ronda siguiente, como dice el manual.
  - Vale para los dos del trato.
  - En 1 contra 1, trato una ronda sí y otra no.
- **Vale para todos los tratos:** los de siempre (en local) y los que se hacen con la IA.

## Si ya tenías el tutorial terminado
- **El premio no se pierde:** si ya tenías las 300 🏅 del tutorial para recoger, siguen ahí aunque haya un tema más.
- **Aviso del tema nuevo:** en la portada, el botón del tutorial dice «📌 Tema nuevo: Excepciones y aclaraciones» hasta que lo veas.

## Pruebas
- **`t37_tutorial.py`:**
  - el tema nuevo: al final, sus 9 pasos con dibujo, sin desbordarse en el móvil, y la pregunta;
  - los textos corregidos;
  - el premio y el aviso de la portada;
  - los tratos en 1 contra 1: sí, la ronda siguiente no, y a la otra sí.
- **El resto:** la batería de la v36, repetida sobre la v37.

---

# Club de Campo · v36 · Tratos con la IA, «Robar» pasa a ser «Trato», la casita como menú y las superlegendarias en los sobres

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v36.html` al construirlo
**Base:** v35

## «Robar» pasa a ser «Trato»
- **Después de robar**, el botón deja de quedarse apagado como «Robada» y pasa a ser **«Trato»**, el siguiente paso del turno.
- **Si ya no puedes hacer trato** (ya hiciste uno, la prueba salió mal o no te queda con quién), el botón desaparece.
- **En multijugador local**, el trato de siempre (la prueba de confianza con palabras) ocupa ese mismo sitio.
- **En línea**, los tratos siguen sin estar, así que el botón simplemente desaparece al robar.

## Tratos contra la IA
- **Con quién:** cualquier rival, salvo con el que cerraste tu último trato.
- **Qué le ofreces:** una carta de tu mano, o una al azar de tu mano.
- **Qué le pides:**
  - una al azar de su mano, o una de un tipo (criatura, objeto, hechizo, instantánea o roja);
  - si pides un tipo, la IA te da la que menos le duele de ese tipo;
  - si no tiene ninguna de ese tipo, te lo dice.
- **La IA acepta si le compensa.** Cuenta lo que recibe más la ficha de trato que se lleva, contra lo que da.
  - Si no acepta, puedes ofrecerle otra cosa o probar con otro rival.
  - La Carta Corrupta, a la vista, no te la coge nadie; con «una al azar» sí te la puede colar.
- **La prueba de confianza la decide el dado:** con la IA no se puede buscar la palabra «a medio camino».
  - Con **4 o más** coincidís.
  - Tienes **un intento más por cada ficha de trato**, como siempre.
  - Si sale mal, ese turno ya no hay más tratos.
- **Si sale bien:**
  - se cambian las cartas;
  - cada uno se lleva su ficha de trato (cuenta para los premios de tratos);
  - un aviso te dice qué das y qué te llevas.
- **Ataque a traición:** también funciona. Si la IA la tiene, decide ella si la usa (antes la pregunta te salía a ti).
- **El tutorial** lo cuenta en «Tratos y prueba de confianza», en el nuevo paso «Contra la IA».

## La casita es el menú de la partida
- **Lo que tiene ahora:**
  - **Contra la IA:** «Empezar de nuevo el capítulo» (o la partida) y «Ver el cementerio».
  - **En local:** además, «Añadir un jugador» y «Reiniciar la partida».
  - **En línea:** «Ver el cementerio».
  - **Siempre:** «Guardar y salir al menú» y «Abandonar la partida», como antes.
- **Fuera el botón ⋯** de abajo a la derecha. Todo lo que tenía está ya en la casita.
- **En su sitio**, un botón con el **símbolo de descarte**: descartar 3 cartas del mismo tipo y robar 1.
  - Brilla cuando tienes 3 del mismo tipo.
  - Está apagado hasta que robas.

## Sobres: las superlegendarias en «Qué puede salir»
- **Fila nueva, «♛♛ Superlegendaria»:** las 5 cartas de los Jose.
  - 0 % en las cartas 1 a 3, **0,5 %** en la carta 4 y **1,5 %** en la carta 5.
  - Es menos que las legendarias, que tienen 3 % y 8 %.
- **La nota de debajo** dice cada cuánto sale cada una:
  - una legendaria, más o menos en 1 de cada 9 sobres;
  - una superlegendaria, en 1 de cada 50.
- **La leyenda** ya no mete a los Jose entre las raras.

## Pruebas
- **`t36_cambios.py`:**
  - la tabla de los sobres;
  - la barra antes y después de robar, y en el turno de la IA;
  - tratos con la IA:
    - aceptado;
    - rechazado;
    - la Corrupta a la vista;
    - pedir un tipo que no tiene;
    - prueba fallida con 2 intentos;
    - Ataque a traición de la IA;
  - la casita;
  - el tutorial;
  - la partida en local;
  - en línea: el invitado roba, el botón desaparece y su casita.
- **`t36_v35cambios.py`:** las pruebas de la v35, repetidas sobre la v36.

---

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

---

# Club de Campo · v34 · Mantén pulsada una carta para verla en grande

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v34.html` al construirlo
**Base:** v33

## Ver las cartas en grande
- **Dónde:** en la **colección**, al **editar un mazo** y en las listas de **intercambio**.
- **Cómo:** **mantén pulsada una carta** y se abre a toda pantalla con su foto completa, para leer bien el texto. Debajo salen el nombre, la rareza, el tipo, el número y cuántas tienes. En el ordenador, con el botón derecho.
- **En el resumen del sobre** (las 5 cartas que te han tocado) basta con **tocar** una. Debajo lo dice: «Toca una carta para verla en grande».
- **Dentro de la vista grande:**
  - se **desliza** a los lados (o se usan las flechas ‹ ›) para pasar a la carta de al lado;
  - **un toque la cierra** (en el ordenador, también Escape).
- **Sin efectos de más:** mantener pulsada una carta **no la mete en el mazo** ni abre su ficha. Un toque normal sigue haciendo lo de siempre.
- **Al desplazar la lista:** si el dedo se mueve, no se abre.
- **En móviles lentos:** se tiene en cuenta lo que dura de verdad la pulsación, aunque el móvil vaya cargado.
- **Sin el menú del navegador:** ya no sale el menú de «guardar imagen» al mantener pulsada una carta.
- **La primera vez** que entras en la colección o en un mazo, un aviso lo explica.

## Pruebas
- `t34_zoom.py` comprueba:
  - **Colección:** la pulsación larga abre la foto de la carta y no su ficha; deslizar pasa a la siguiente y un toque cierra.
  - **Botón derecho:** también abre la carta en grande.
  - **Editar un mazo:** la pulsación larga no mete la carta y el toque sí; tampoco con el dedo.
  - **Desplazar:** si el dedo se mueve, no se abre.
  - **Sobre:** en el resumen, tocar abre la carta y se puede pasar a la siguiente.
- Todo lo anterior y las regresiones de un jugador: iguales.

---

# Club de Campo · v33 · Librarse de la Carta Corrupta y el tutorial que lo cuenta

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v33.html` al construirlo
**Base:** v32

## 1. Regla nueva: librarse de la Carta Corrupta
- Quien tiene la Carta Corrupta puede librarse de ella, si quiere, **descartándose de 3 fichas Ferlaner**.
- La Corrupta **no va al cementerio**: **vuelve barajada al mazo**, así que sigue en juego y le puede tocar a cualquiera (también a quien la soltó).
- Se hace **en tu turno**, con el botón **«☠️ Librarse de la Corrupta (3 Ferlaner)»** de la barra de acciones. Antes de pagar pregunta: «¿Pagas 3 fichas Ferlaner para librarte?» («Pagar 3» / «Me la quedo»). Sin 3 fichas, el botón sale apagado.
- **Las fichas:** las 3 se pierden; no se las lleva nadie.
- **Con 10 o más fichas:** si después de pagar sigues teniendo 10 fichas Ferlaner o más, ganas en el acto.
- **Si intentas descartarla** como una carta más, el registro explica cómo librarte.
- **La IA:** también lo hace cuando le compensa (si tiene 6 fichas o más, o si quedan 12 cartas o menos en el mazo).
- **En línea:** el invitado lo hace desde su móvil y la pregunta le sale a él. Fuera de su turno no puede.
- **El texto de la carta:** ahora dice «No puedes ganar mientras la tengas. Pásasela a alguien o paga 3 fichas Ferlaner: vuelve barajada al mazo.»

> **Cambio de regla respecto al manual:** el manual decía que la Corrupta no se puede descartar directamente. Ahora sí se puede, pagando 3 fichas Ferlaner, como pidió Ser.
> **SUPOSICIONES:** solo en tu turno (como las demás acciones de la barra) y las 3 fichas se pierden.

## 2. El tutorial
- **«Fin de la partida» → «Cuándo termina»:** la partida acaba también en cuanto alguien llega a **10 fichas Ferlaner**, que **gana en el acto**, salvo que tenga la Carta Corrupta en la mano. Con la Corrupta no gana y la partida sigue hasta que se libre de ella. Ya no se repite en «El recuento».
- **Tema nuevo: «☠️ La Carta Corrupta»**, justo antes de «Fin de la partida». Ahora el tutorial tiene 14 temas. Tiene tres pasos:
  - «Qué es»;
  - «Cómo librarte»: pasársela a otro o pagar 3 fichas Ferlaner;
  - «Vuelve al juego»: se mezcla otra vez con el mazo.
  Al final tiene su pregunta: «¿Qué pasa con la Corrupta si pagas 3 fichas?».
- **«Cartas especiales»:** el paso de la Corrupta ahora remite a su tema.
- **El premio del tutorial:** quien ya había recogido las ClubCamperas del tutorial no las vuelve a cobrar.

## Pruebas
- `t33_corrupta.py` comprueba:
  - **Tutorial:** los 14 temas, «Cuándo termina» con las 10 fichas y el tema nuevo con su pregunta.
  - **El botón:** apagado sin fichas; «Me la quedo» no cambia nada; «Pagar 3» deja 2 fichas y la Corrupta en el mazo, no en el cementerio.
  - **Reglas de la partida:** descartarla sin más no vale, y con 13 fichas, al pagar, se gana con 10.
  - **La IA:** con 7 fichas se libra; con 4 y mucho mazo, no.
  - **En línea:** el invitado se libra desde su móvil y fuera de su turno no puede.
- Todo lo anterior y las regresiones de un jugador: iguales.

---

# Club de Campo · v32 · Intercambio en directo con cualquier carta

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v32.html` al construirlo
**Base:** v31

## Se puede cambiar cualquier carta
- **Qué cambia:** en el intercambio en directo (lista «en línea» → 🔁 Intercambio) ya no solo salen las criaturas. Se puede ofrecer cualquier carta de la colección: criaturas (también legendarias y los Jose), hechizos, instantáneas y objetos.
- **Filtros:** encima de la lista hay filtros para encontrarlas rápido: **Todas · Criaturas · Hechizos · Instantáneas · Objetos**, con cuántas tienes de cada tipo. El buscador por nombre o número sigue igual.
- **Lo que cuesta recibirla:** la tarifa de siempre, según la rareza de la carta.
- **Textos:** los del aviso, la mesa de intercambio y la nota de la lista «en línea» hablan de «carta» en vez de «criatura».
- **Arreglo:** el precio que sale debajo de cada carta de la lista ya no se monta encima del texto de abajo.
- El intercambio con código (desde «Intercambiar» en la ficha de una carta) ya aceptaba cualquier carta.

## Pruebas
- `t32_mirar_trueque.py` comprueba:
  - que la lista muestra todas las cartas y que los filtros cuentan bien;
  - el aviso cuando un tipo no tiene cartas;
  - un intercambio completo de un **hechizo** por un **objeto**, con sus tarifas.
- Todo lo anterior (en línea, partidas enteras, fundas, fotos, mono, tutorial) y las regresiones de un jugador: iguales.

---

# Club de Campo · v31 · Funda del mono de Celes y el tutorial como logro

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v31.html` al construirlo
**Base:** v30

## 1. Funda del mono de Celes
- **Diseño:** la foto del mono que mandaste, recortada sin el fondo, sobre **fondo azul** en las cartas normales y **fondo rojo** en las de Personaje (con «★ PERSONAJE ★»).
- **Cómo se consigue:** gana una partida jugando con **Celes**. Vale contra la IA, en el modo historia o en línea, como anfitrión o como invitado.
  - Contra la IA, Celes se desbloquea en el capítulo 4 del modo historia.
  - En línea se puede elegir desde el principio.
- **Dónde se ve el objetivo:** hasta entonces sale en gris en **Premios → Fundas**, con «Gana una partida jugando con Celes (0/1)».
- **Al desbloquearla:** la pantalla final lo dice: «🐒 ¡Funda del mono de Celes desbloqueada! Póntela en Premios → Fundas».

## 2. El tutorial ya no da el dinero de golpe
- Al completar el tutorial «Cómo se juega» ya no se suman solas las 300 ClubCamperas.
- **El reto:** en **Retos y recompensas** aparece, el primero, el reto **«Completa el tutorial «Cómo se juega»»** con la barra de temas vistos. Cuando lo completas se pone listo, con el botón **Recoger 300**, como los demás logros.
- **El aviso:** al terminarlo te avisa: «🎓 ¡Tutorial completado! En «Retos y recompensas» tienes 300 🏅 para recoger».
- **El botón del menú:** el del tutorial dice «🎁 300 🏅 al completarlo» y, cuando ya está hecho, «para recoger en Retos».
- **Si ya lo habías cobrado:** quien ya se llevó las 300 con la versión anterior lo tiene como recogido y no las cobra dos veces.

## Pruebas
- `t31_mono.py` comprueba:
  - las dos caras de la funda y que al principio está bloqueada con su objetivo;
  - que ganar con otro personaje o perder con Celes no la desbloquea, y que ganar con Celes sí, con el aviso en la pantalla final (una vez);
  - que en línea también cuenta y que la funda se ve en la mesa;
  - que el tutorial no suma solo, que el reto se pone listo y se recoge una sola vez, y que quien ya lo cobró no lo cobra otra vez.
- `t31_detalles.py`: la prueba del tutorial, ahora con el reto.
- Todo lo anterior (en línea, partidas enteras, intercambios, fundas, fotos) y las regresiones de un jugador: iguales.

---

# Club de Campo · v30 · Las 13 fotos que faltaban

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v30.html` al construirlo
**Base:** v29

## Todas las cartas con su foto
- Las 13 cartas que en la v29 se dibujaban sin foto ya llevan la suya (las que mandó Ser):
  - La búsqueda del Doble (nº 24)
  - Mañueclín (nº 39)
  - La Penúltima (nº 64)
  - Motumbo (nº 96)
  - Las llamas del pecado (nº 109)
  - Sir Agustiner Von Hofbräuhaus (nº 127)
  - Vir (Funko) (nº 141)
  - De aquí no nos mueven (nº 216)
  - Caseteo rural (nº 219)
  - La Catapulta Infernal (nº 227)
  - Fiestas de pueblo (nº 229)
  - Fiestas de Salamanca (nº 238)
  - Irresponsabilidad responsable (nº 245)
- Se ven en la colección, en los sobres, en las miniaturas y en la mesa.
- Ahora las 246 cartas tienen su propia foto y ninguna repite la de otra.

## Pruebas
- `t30_fotos.py`: las 13 fotos nuevas están puestas y cada una en su carta, ninguna carta de la colección se queda sin foto y ninguna comparte foto con otra distinta.
- Todo lo anterior (en línea, partidas enteras, intercambios, fundas, versiones) y las regresiones de un jugador: iguales.

---

# Club de Campo · v29 · Cada carta con su foto

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v29.html` al construirlo
**Base:** v28

## 1. Fotos revisadas una por una
- Se han revisado las 246 cartas: se ha leído el título impreso en cada foto y se ha comparado con el nombre, el tipo y el texto de la carta (los del Excel). También las 60 cartas rojas (Personajes, Lugares y Elementos), que estaban bien.
- **Corregidas con su foto de verdad** (estaba guardada con otro nombre):
  - **Viryeñía nabad** (nº 84): tenía el Funko de Jose Angel; ahora tiene la suya.
  - **¡A sus órdenes!** (nº 134): tenía «Humor negro»; ahora tiene la suya (la que tenía «De aquí no nos mueven»).
  - **La Tuna** (nº 225): tenía «Obra de arte»; ahora tiene la suya.
- **Sin foto todavía** (tenían la foto de otra carta y la suya no estaba entre las del juego): se dibujan con el mismo diseño que las cartas impresas (marco de su color, título, tipo, texto, valor y número) hasta tener su foto:
  - La búsqueda del Doble (nº 24), que tenía «El prestidigitador».
  - Mañueclín (nº 39), que tenía «El Mesuten».
  - La Penúltima (nº 64), que tenía «Recaída».
  - Motumbo (nº 96), que tenía «Maní Chustïïx».
  - Las llamas del pecado (nº 109), que tenía «Día del juicio final».
  - Sir Agustiner Von Hofbräuhaus (nº 127), que tenía «Valle van Gogh».
  - Vir (Funko) (nº 141), que tenía el Funko de Jose Angel.
  - De aquí no nos mueven (nº 216), que tenía «¡A sus órdenes!».
  - Caseteo rural (nº 219), que tenía «Cambio de Aires».
  - La Catapulta Infernal (nº 227), que tenía «Bomba de Humo».
  - Fiestas de pueblo (nº 229) y Fiestas de Salamanca (nº 238), que tenían «Lunes de Aguas».
  - Irresponsabilidad responsable (nº 245), que tenía «Malas influencias».

## 2. Recurso de últimas
- Ya no pone «(McAuto)». Las coletillas de los tres tampoco cuadraban con las fotos («Pizza» estaba en la de la hamburguesa y «Nachos» en la de la pizza), así que los tres se llaman **Recurso de últimas**, como en la carta impresa. Cada uno conserva su foto, su texto y su valor: +2, +3 y +1.

## Pruebas
- `t29_fotos.py`: las tres corregidas usan su foto, ninguna carta comparte foto con otra distinta, solo esas 13 se dibujan sin foto y se ven bien en la colección y en las miniaturas, y los tres «Recurso de últimas».
- Todo lo anterior (en línea, partidas enteras, intercambios, fundas, versiones) y las regresiones de un jugador: iguales.

---

# Club de Campo · v28 · Premios por intercambiar: ClubCamperas y tres fundas nuevas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v28.html` al construirlo
**Base:** v27

## 1. Intercambiar tiene premio
- El juego cuenta tus intercambios, tanto los en directo como los de código (los que ya tenías hechos también cuentan).
- En **Retos y recompensas** hay tres retos nuevos:
  - **Haz tu primer intercambio** → **100 🏅** y la **funda de Lucky Luke**.
  - **Haz 5 intercambios** → **300 🏅** y la **funda de San Mikel Oyarzabal**.
  - **Haz 20 intercambios** → **1.000 🏅** y la **funda de España**.
- Cuando desbloqueas una funda te sale un aviso. Si es en un intercambio en directo, aparece dentro de la animación: «🎁 ¡Funda … desbloqueada! · … 🏅 para recoger en Retos».
- Estas tres fundas no se compran: solo se consiguen intercambiando. Hasta entonces salen en gris en **Premios → Fundas**, con lo que llevas (por ejemplo, «Haz 20 intercambios (5/20)»).

## 2. Las tres fundas (con su versión para las cartas de Personaje)
- **Lucky Luke**: el dibujo que mandaste, recortado sin el fondo, sobre el amarillo de sus tebeos, con rayos y su sombra en el suelo. La de Personaje, en blanco con el rojo del pañuelo.
- **San Mikel Oyarzabal**: el cuadro entero («Yo tengo un ángel que protege de los envidiosos»). La de Personaje, en blanco con el cuadro en un marco dorado.
- **España**: granate con el escudo dorado y sus dos estrellas, como la imagen que mandaste. La de Personaje, en blanco con el escudo granate.

## Otros
- El reto **«Gana tu primera partida en línea»** (+300 🏅) ya no pone «Próximamente»: cuenta en el móvil de cada uno.

## Pruebas
- `t28_fundas.py`: las seis caras, bloqueadas al principio, desbloqueo con 1, 5 y 20 intercambios, ClubCamperas de los retos, aviso dentro de la animación, intercambios que ya estaban apuntados, funda puesta en la mesa y victoria en línea contada una vez.
- Todo lo anterior (en línea, partidas enteras, mirar en el turno de otro, intercambio, versiones) y las regresiones de un jugador: iguales.

---

# Club de Campo · v27 · Todos con la misma versión

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v27.html` al construirlo
**Base:** v26

## Qué pasaba
Si un móvil tenía el juego abierto en segundo plano desde antes de una actualización, seguía con la versión vieja. Al pedirle un intercambio, su versión (v25) no sabía qué era y lo tomaba por una invitación a una sala sin código («Escribe el código de la sala»).

## 1. El juego se actualiza solo
- Al volver al juego (y cada 15 minutos) mira si hay versión nueva. Si la hay y estás en el menú, **se recarga solo**.
- Si estás en mitad de una partida, un intercambio o una sala, no te corta: sale **«🆕 Hay una versión nueva del juego · Actualizar»** para que actualices cuando quieras (guarda la partida antes).
- Además, el juego siempre pide la última versión al servidor (ya no se queda con la que el navegador tenía guardada de hace un rato).

## 2. En «en línea» se ve quién tiene una versión antigua
- Cada móvil dice qué versión tiene. Si alguien tiene una antigua, en la lista sale **«⚠️ Tiene una versión antigua: que cierre el juego del todo y lo vuelva a abrir»**.
- Si le pides un intercambio o una partida, en vez de mandarle algo que su móvil no entiende, te sale un aviso para que se lo digas.
- Si en la mesa del intercambio la otra persona tarda en aceptar, sale la pista de que cierre y vuelva a abrir el juego.
- Una solicitud de un tipo que una versión no conoce ya no se confunde con una invitación a una sala.

## Pruebas
- `t27_version.py`: versión en «en línea», aviso y bloqueo con versión antigua, intercambio con la misma versión y solicitud desconocida.
- `t27_sw.py`: con la web servida en localhost, la primera instalación no recarga, una versión nueva recarga sola en el menú y en mitad de una partida sale el aviso.
- Todo lo de v25 y v26 (en línea, partidas enteras, mirar en el turno de otro, intercambio) y las regresiones de un jugador: iguales.

---

# Club de Campo · v26 · Mirar las cartas en el turno de otro e intercambio en directo

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v26.html` al construirlo
**Base:** v25

## 1. Mirar las cartas aunque no sea tu turno
- En línea y contra la IA, mientras juega otro ya no se bloquea la mesa: puedes tocar las cartas de **tu mano**, las de la **mesa** (criaturas, objetos, Personajes, Lugares y Elementos) y las fichas para ver su ficha y la carta en grande.
- Es **solo mirar**: fuera de tu turno, tocar una carta nunca ataca ni descarta (en la barra sale «👀 Solo mirar»).
- Lo que estás mirando no se te cierra cada vez que la IA, o el de otro móvil, hace una jugada.
- El cuadro del turno ya no dice «🤖 Pensando la jugada…» cuando juega una persona desde su móvil: sale «📱 Juega desde su móvil…».

## 2. Intercambio en directo con quien esté en línea
- En la lista «en línea» → **🔁 Intercambio**: a la otra persona le llega la propuesta («¡Vamos!» o «Ahora no»).
- Los dos veis la misma mesa de intercambio: **«Tú das»** y **«Recibes»**. Cada uno elige una **criatura** de su colección (con buscador) y ve la que le ofrece el otro, con su rareza y **lo que le cuesta recibirla** (la tarifa de siempre: 20 🏅 común, 50 poco común, 120 rara, 300 legendaria).
- Cuando **los dos pulsáis «Aceptar»**, se hace el cambio en la colección de cada uno. Si alguien cambia su carta, las aceptaciones se borran: nadie acepta algo que no ha visto.
- **Animación** como la de los intercambios de Pokémon: tu carta se convierte en una bola de luz y sale volando, baja la del otro, destello, y aparece tu carta nueva con su nombre y rareza.
- Si no tienes ClubCamperas suficientes, o es tu única copia y la usas en un mazo, te avisa antes de aceptar. Se guarda en el historial de intercambios.

## Reglas de Firebase (hay que actualizarlas otra vez)
Se añade `intercambios` a las reglas: están en `codigo/firebase_reglas.json` y en el README. Sin ellas, al pedir un intercambio sale «Faltan las reglas nuevas de los intercambios».

## Pruebas
- `t26_mirar_trueque.py`: mirar la mano y la mesa en el turno de la IA (sin atacar aunque esté en modo ataque, y sin que una jugada de la IA te cierre la carta), intercambio completo entre dos móviles (aceptaciones que se borran al cambiar de carta, ClubCamperas de cada uno, limpieza) y «Ahora no».
- Todo lo de v25 (en línea, partidas enteras) y las regresiones de un jugador: iguales.

---

# Club de Campo · v25 · Multijugador en línea: salas con código, cada uno desde su móvil

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v25.html` al construirlo
**Base:** v24.2

## 1. Crear una sala y jugar con los amigos
- **Multijugador → Crear sala privada**: sale un código de 5 letras (por ejemplo `K4V5P`) para pasárselo a los demás. También se puede invitar directamente a quien esté en línea (botón **⚔️ Partida** de la lista «en línea», o **📨 Invitar** en la sala): le llega un aviso para unirse.
- **Multijugador → Unirse con código**: se escribe el código y se entra en la sala.
- En la sala cada uno elige su **Personaje** (o al azar; no se pueden repetir). El anfitrión puede **añadir IAs** (hasta 6 en total), elegir el **escenario** y el **mazo** (corto de 70 cartas o completo), y pulsa **Empezar la partida**.

## 2. Cómo se juega en línea
- Quien crea la sala es el **anfitrión**: su móvil hace de mesa (lleva el mazo, las reglas y las IAs). A cada invitado le manda lo que ve desde su sitio: **nadie ve las cartas de los demás ni el mazo**.
- Cada uno juega su turno en su móvil (poner cartas, robar, hechizos, instantáneas, atacar, pasar) y contesta en su móvil lo que le toca: responder a un ataque, elegir carta o jugador, los retos…
- **Combate:** «¡Al combate!» espera a que **las dos personas** del combate lo hayan pulsado, para que a las dos les dé tiempo a usar su habilidad o una instantánea. Cada uno solo ve sus propios botones. El choque de cartas se ve en todos los móviles.
- Los avisos y tiradas de los demás salen en un cartel pequeño arriba, y el chat llega a todos.
- **Minijuegos:** los de una sola persona (el número del Vidente, los insultos, el dibujo, la alcoholemia, escribir los nombres de las mascotas…) se juegan en el móvil de esa persona. Los duelos en directo entre dos (miradas, pulsos, adivinar la canción) se simulan si hay alguien en otro móvil.
- En el panel de rivales, 📱 = juega desde su móvil, 🤖 = juega la IA, 🏠 = el anfitrión.
- Al acabar, cada uno ve la pantalla final y se lleva sus ClubCamperas (+100 si gana, +20 por jugar).

## 3. Si alguien se va
- **Si sale el anfitrión**, la partida queda en pausa para todos («⏸️ la mesa ha salido») y la sigue desde **Multijugador → Continuar la partida en línea** (también en la portada). También puede **terminarla para todos**.
- **Si un invitado sale o pierde la conexión**, el anfitrión ve «📴 se ha desconectado» y puede pulsar **🤖 Que juegue la IA**. Cuando el invitado vuelve (con el mismo código, o desde «Volver a la sala» en la portada), recupera su sitio.

## 4. Lo que falta para más adelante
- **Tratos** entre personas en línea (de momento no hay tratos en línea, como contra la IA).
- Duelos en directo entre dos móviles, **partida rápida** con desconocidos e **intercambio** de cartas.

## Reglas de Firebase (hay que actualizarlas)
Las reglas de la base de datos cambian: están en `codigo/firebase_reglas.json` y en el README. Hay que pegarlas en **Realtime Database → Reglas** y pulsar **Publicar**. Sin ellas, al crear una sala sale «Faltan las reglas nuevas de las salas en Firebase».

## Pruebas
- `t25_red.py`: sala, vistas sin cartas ajenas, ventana y minijuego en el móvil del invitado, cartel, chat, turno del invitado, jugada fuera de turno rechazada y aviso si faltan las reglas.
- `t25_red2.py`: invitación desde «en línea», tres móviles, combate entre dos invitados, irse y volver, pausa del anfitrión y desconexión.
- `t25_partida.py`: partidas enteras con piloto automático (anfitrión + invitado + IA): 18-20 rondas sin atascos ni cartas ajenas a la vista.
- Todo con un Firebase de mentira compartido entre páginas (`fbfalso.py`). Partidas de un jugador, habilidades, cartas y bot: iguales que en v24.

---

# Club de Campo · v24.2 · Las mascotas de la pandilla

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v24.1

## La loca de los gatos ya se sabe las mascotas
- Laura: Plutón, Cookie, Wilson y Daryl · Mario: Toby y Jack · José Ángel: Bibi · Virginia: Rulo · Lidia: Niké y Tuno · Naiara: Maya, Toby y Peligro.
- Elvira sigue sin nombres: cuando sale, decide la mesa (como antes).
- Quien escribe los nombres tiene que decirlos **todos**. Da igual el orden, las tildes, las mayúsculas o las comas, y se perdona una letra mal («Dary» vale por Daryl, «nike» por Niké).
- La respuesta enseña los nombres bien escritos: «Se llaman Plutón, Cookie, Wilson y Daryl» o «Se llama Bibi».
- La IA a veces se los sabe; si no, se deja uno («Plutón, Cookie y Wilson… y no me acuerdo de más») o se inventa uno que no es de nadie.

## Otros
- Si el juego se abre como archivo (no desde la web), el contador «en línea» ya no se queda en «Conectando…»: no aparece.
- `sw.js` → `club-de-campo-v14`.
- Pruebas: `t24_cartas.py` con dos casos nuevos (`gatos_nombres`, `gatos_laura`); habilidades, cartas y bot iguales que en v24.

---

# Club de Campo · v24.1 · El contador «en línea» ya está conectado

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v24

- El juego ya lleva la configuración del proyecto de Firebase **club-de-campo-1e175** (`codigo/firebase_config.json`), así que en el menú aparece **«🟢 N en línea»** para todo el mundo, sin tocar nada.
- Si falta algún paso en la consola de Firebase, el panel lo dice claro en vez de un código raro:
  - «falta activar el inicio de sesión «Anónimo» en Firebase → Authentication»
  - «faltan las reglas de «presencia» en Firebase → Realtime Database → Reglas»
  - «la clave de Firebase no es válida» / «no hay conexión a internet o no carga Firebase»
- Sin conexión, el punto del panel se pone gris y no se ofrecen solicitudes.
- Se renueva la copia sin conexión (`sw.js` → `club-de-campo-v13`) para que los móviles cojan esta versión.
- Pruebas: `python3 t24_enlinea_err.py` (configuración real metida + los dos avisos), `t24_detalles.py` (todo OK) y el bot con el mismo resultado que v24 (`5e8b2e4a:33395`).

---

# Club de Campo · v24 · Gana quien llegue a 10 Ferlaner, premio por el tutorial, la carta se ve entera y quién está en línea

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v23

## 1. Gana quien llegue a 10 fichas Ferlaner
- En cuanto un jugador tiene **10 fichas Ferlaner**, gana la partida, sin esperar al recuento. Así las partidas son más cortas.
- **Con la Carta Corrupta en la mano no gana.** Sale un aviso («tiene 10 fichas, pero lleva la Carta Corrupta») y gana en cuanto se libre de ella, si sigue teniendo 10 o más.
- Cuando alguien llega a **9**, sale un aviso grande en pantalla («¡A Zurdo le falta 1 ficha Ferlaner para ganar!»), para que los rivales vayan a por él. También aparece ⚠️ en su recuadro.
- Si dos llegan a la vez (por ejemplo, con la ficha que se reparte al cambiar de fase), gana quien tenga más fichas y, si empatan, quien tenga más puntos.
- La pantalla final dice «¡X llega a 10 fichas Ferlaner y gana la partida!». El tutorial ya lo explica en «Cómo se gana» y «El recuento».

## 2. Premio por ver el tutorial entero
- Quien vea todos los temas de «Cómo se juega» se lleva **300 ClubCamperas** 🏅, una sola vez por cuenta.
- Mientras no se haya llevado el premio, el botón del tutorial lo recuerda.
- Si ya habías acertado todas las preguntas del tutorial, te lo da al entrar en el menú.

## 3. La ficha de una carta ya no tapa la carta
- En el móvil en vertical, la ficha de texto es más compacta y la carta ampliada se coloca justo encima, entera, con su número de poder a la vista.
- Mientras miras la carta, los recuadros de los rivales y el registro de jugadas se esconden para no taparla.
- El poder ya no sale como «F:2»: va dentro de un **círculo del color del tipo**, como en la propia carta. Los objetos, que suman o restan, lo llevan en un rectángulo.

## 4. El registro de jugadas, arriba a la derecha y más grande
- En vertical, los rivales van en columna a la izquierda y el registro a su derecha, con varias jugadas a la vista. Tocándolo se abre entero, como antes.
- En apaisado, el registro sigue arriba a la derecha, pero ahora con varias líneas en vez de una.

## 5. Quién está en línea
- En el menú principal aparece **«🟢 N en línea»**: cuántas personas tienen el juego abierto en ese momento.
- Tocándolo se ve la lista: nombre, título y si están en el menú o jugando. Cada uno tiene botones de **🔁 Intercambio** y **⚔️ Partida**, preparados para cuando llegue el multijugador en línea; de momento avisan de que llegará pronto.
- Funciona con Firebase (Realtime Database e inicio de sesión anónimo). La configuración va en `codigo/firebase_config.json`; mientras no exista ese archivo, el contador no aparece.

## 6. Premios
- Paquete de frases nuevo en la tienda: **«El refranero español»** (250 🏅). Trae «Leña al mono, Perico al torno», «En casa ajena, mea sentado», «El que no corre, vuela», «Te están haciendo la cama», «Aquí te pillo, aquí te mato», «El que avisa no es traidor», «Qué es otra raya pa' un tigre», «No está el horno para bollos», «¡Olé, olé, caracolé!» y «Tienes una flor en el culo».
- Lo que aún no tienes (frases, avatares, títulos, fichas, fundas…) se ve **mucho más oscuro y en blanco y negro**, para distinguirlo de un vistazo de lo que ya has conseguido.

## Pruebas hechas
- **`t24_detalles.py`, todo bien:**
  - Aviso a las 9 fichas.
  - Victoria a las 10, también aunque otro tenga más puntos.
  - Con la Corrupta no gana, y gana al librarse de ella.
  - Orden del recuento final.
  - Premio del tutorial: 300 la primera vez, nada la segunda.
  - Paquete del refranero.
  - Contador y lista de usuarios en línea con un Firebase de prueba.
- **Capturas** en móvil vertical (con uno y con tres rivales) y en apaisado: ficha de carta, registro, aviso de las 9 fichas, pantalla final, menú en línea y premios.
- **Regresiones:**
  - Habilidades y cartas: iguales que la referencia.
  - Las 50 pruebas de cartas de la v23: todas bien.
  - Bot: da lo mismo en las dos pasadas. La referencia cambia a 5e8b2e4a:33395, porque ahora algunas partidas acaban al llegar a 10 Ferlaner.
  - Partida contra la IA y modo historia: sin errores.
