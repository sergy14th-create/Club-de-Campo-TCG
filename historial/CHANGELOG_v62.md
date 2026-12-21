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
