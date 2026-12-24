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
