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
