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
