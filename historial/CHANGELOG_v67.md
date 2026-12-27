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
