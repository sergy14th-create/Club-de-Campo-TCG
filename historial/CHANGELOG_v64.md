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
