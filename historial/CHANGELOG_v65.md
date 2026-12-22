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
