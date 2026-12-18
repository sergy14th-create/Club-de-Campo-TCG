# Club de Campo · v60 · Román, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/` (seis GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v60.html` al construirlo
**Base:** v59

Cuando Román es tu rival y sois dos en la mesa, en su sitio está su modelo `Roman_Club_de_Campo_180s.glb`, tal cual viene.

## Cuándo sale
- **Nivel 17 del modo historia** («Cumbre en Camelot», en la montaña).
- **Cualquier partida de dos** en la que Román sea el rival. Con tres o más jugadores no sale, como los demás.

## El mismo sistema que los otros cinco
- **Archivo:** `modelos/roman.glb` (4,0 MB), en minúsculas como los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel de su nivel.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el de los demás, con el 35 % aplicado una sola vez y el GLB a escala 1. No se centra ni se normaliza por su caja. Como el tupé es un poco más alto que una gorra, se le ha dado su altura (1,232) para que quede bajo los mensajes.
- **Nada añadido por fuera:** respiración, miradas, cejas, agarres y herramientas los mueve el clip. Las pistas de pesos de `Pose_R` y `Pose_L` (Abrir, Asa, Herramienta) quedan enlazadas. Las escalas diminutas de las herramientas guardadas no se tocan.
- **Vapor y luces:** el vapor sigue transparente (23 %), sin escribir fondo y sin sombra; los materiales con luz propia (piloto, punto de soldadura) se conservan.
- **Sin clics:** la placa, el soldador, la bobina, la caja y las herramientas no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego. Al soltar las manos, el abanico se aparta a la derecha y se queda en el aire.

## El taller
- **Soldaduras:** dos por vuelta. La placa está sobre la mesa del 19,5 al 33 y del 130,5 al 144. Las puntas se juntan, con brillo y vapor, hacia el 24 y el 27,5, y hacia el 135 y el 138,5. Al acabar se enciende el piloto (del 28,5 al 33 y del 139,5 al 144).
- **Caja de herramientas:** del 70 al 99. Suelta los cierres (73), abre la tapa (75), saca la llave inglesa (del 79,5 al 83,5) y el destornillador (del 87 al 91), los devuelve, cierra y guarda la caja.

## Sobre la mesa
- **Comprobado en los segundos 24, 81 y 135:** la base de la placa (0, 0,224, 0,416) y la de la caja (0, 0,224, 0,404) se pasan al mundo y se comparan con el tapete. Los nodos están exactamente en esos puntos.
- **Corrección:** con el encuadre de los demás quedaban 0,41 por encima y fuera de la mesa. Se arrima y se baja el contenedor entero de Román (como con Vir y Beto) hasta que caen sobre el tapete, a 4,18 del centro, 0,006 por encima para que no parpadeen.
- **La zona reservada** (0,45 × 0,21 alrededor de la caja) está libre: no pisa cartas ni fichas.

## Archivos
- **Nuevos:** `modelos/roman.glb`, `codigo/src/v60_roman.js`, `codigo/build_v60.py`, `codigo/t60_roman60.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (el material «Vapor» se trata como el humo de Alex), `codigo/web.py`, `sw.js` (caché `club-de-campo-v60`, con `modelos/roman.glb`), `index.html`.
- **Pruebas:** las `t59_*` pasan a `t60_*`; `t60_web60.py` comprueba también el GLB de Román.

## Comprobado
- **`t60_roman60.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos, tupé bajo los mensajes); manos y pesos de `Pose_L` y `Pose_R`; las dos soldaduras con sus cuatro contactos, brillo, vapor y piloto; la caja de herramientas con sus cierres, la tapa, la llave inglesa y el destornillador, y todo guardado al final; la placa y la caja sobre el tapete a los 24, 81 y 135 s, sin pisar cartas; el vapor transparente y las luces; sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los seis rivales sin duplicados; el piano de Beto no suena con Román; fallo del GLB.
- **`t60_web60.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Román no va dentro de la página.
- **Una cosa que se ve:** en PC, con el abanico apartado, el canto de la mesa tapa un poco por abajo las dos cartas de los extremos (igual que con Beto).
- **Resto de la batería:** todo bien. `t60_red2.py` y `t60_v48mazos_red.py` fallaron en la tanda por tiempo; la primera pasó al repetirla sola y la segunda, a la segunda repetición. `t60r_bot.py` sigue dando hash distinto, como desde la v51.
- **La de siempre:** `t60_v52zurdo52.py` falla en su parte de móvil (la figura de respaldo del Zurdo, que solo sale si su GLB no carga). Ya pasaba en la v56.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra (19–34 y 69–100 s, a velocidad 1,5).

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.
