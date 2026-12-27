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
