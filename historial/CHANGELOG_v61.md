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
