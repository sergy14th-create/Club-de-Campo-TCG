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
