# Club de Campo · v69 · Mario, con su modelo GLB y su claxon

**Juego:** `index.html` + `cartas.js` + `modelos/` (quince GLB y el MP3 del piano, en la web) · `codigo/club_de_campo_v69.html` al construirlo
**Base:** v68

Cuando juegas contra Mario, en su sitio está el modelo `Mario_Club_de_Campo_180s.glb`, tal cual viene. Y el claxon del camión suena.

## Cuándo sale
- **En el modo historia:** nivel 12, uno contra uno.
- **En cualquier partida de dos** en la que Mario sea el rival (contra la máquina, local o en línea).
- **Con tres o más jugadores no sale,** como los demás.
- **El personaje es el de siempre:** se reutiliza la ficha de Mario que ya existía, con sus reglas de desbloqueo.

## El mismo sistema que los otros catorce
- **Archivo:** `modelos/mario.glb` (4,8 MB), en minúsculas y en la misma carpeta que los demás. Se carga la escena entera con `GLTFLoader`, una sola vez; empieza a descargarse al abrir el cartel del nivel. La caché pasa a `club-de-campo-v69`.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s, 46 pistas), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Encuadre:** el 35 % aplicado una sola vez y el GLB a escala 1. Se centra por el asiento; ni las cartas ni los accesorios entran en el cálculo del tamaño.
- **Sentado arrimado, como los demás:** se mueve el contenedor entero para que el plano de la mesa del modelo (Y = 0,224) caiga sobre el tapete.
- **Aspecto:** la piel va pintada por vértice y los dos tatuajes llevan sus texturas del modelo (512 × 512). No se añade nada por código.
- **Sin clics:** la figura, el volante, el pulsador, las ondas, la cajetilla, la tapa y los filtros no reciben toques.
- **Cartas:** como con los demás. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego. El abanico flota a la izquierda mientras tiene las manos ocupadas.

## El volante y la cajetilla
- **Volante:** del 19,5 al 35,5 y del 134,5 al 147,5, con las dos manos; gira (21 y 18 posturas distintas) y la segunda vez lleva otro ritmo.
- **Claxon:** el pulsador se hunde y las ondas ámbar salen justo a los 26, 33 y 141 s, y solo entonces. Mario cierra los ojos al pitar.
- **Cajetilla:** del 70,5 al 99,5, en la mano. La tapa se abre del 77 al 91,5 y los filtros asoman y se mueven; a los 83 s se ven. Después la cierra y la guarda.

## El sonido del claxon
- **De dónde sale:** del propio GLB (`userData.claxon` de la raíz: el MP3 en base64, `inicios` 26, 33 y 141, y `segundos` 1,52). Es la única fuente; `Mario_claxon.mp3`, que es idéntico, no se ha añadido al juego.
- **Cómo suena:** se decodifica una sola vez y va por el bus de efectos: obedece al volumen de «Efectos», al general y al botón de silencio, y no suena hasta el primer toque.
- **Sincronía:** manda el reloj del clip. En cada rato (de `inicio` a `inicio + 1,52`) suena una sola pulsación, con una fuente nueva que empieza en el desfase que toque (`start(0, tiempo − inicio)`). Si ya ha sonado entera no se repite aunque el clip vaya lento.
- **Se corta** al acabar el rato, en pausa, al cambiar de rival y al dejar la pantalla; al seguir dentro del rato se vuelve a enganchar. Las marcas se reinician solas con el bucle.
- **Si no se puede oír** (silencio, audio dormido, fallo al decodificar), las ondas salen igual.

## Archivos
- **Nuevos:** `modelos/mario.glb`, `codigo/src/v69_mario.js`, `codigo/build_v69.py`, `codigo/t69_mario69.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v69`, con `modelos/mario.glb`), `index.html`.
- **Pruebas:** las `t68_*` pasan a `t69_*`; `t69_web69.py` comprueba también el GLB de Mario, entrando por el nivel 12.

## Comprobado
- **`t69_mario69.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, pies ocultos); los nodos pedidos, los 19 huesos y los pesos de las manos; piel y tatuajes; el volante, el pulsador y las ondas; la cajetilla, la tapa y los filtros; el sonido (una decodificación; una sola pulsación a los 26 s y se libera; la de los 33 s se corta al pausar y se engancha al seguir, con su desfase; a los 141 s en silencio salen las ondas y no suena; tras el reinicio del bucle vuelve a pitar; se limpia al cambiar de rival a mitad de un pitido); sin accesorios a la vista fuera de sus ratos; empalme 179–180 → 0; cambio entre los quince rivales sin duplicados; tres jugadores sin figuras; fallo del GLB sin bloquear la partida; móvil vertical y PC.
- **`t69_web69.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Mario (`mario.glb`, 4.831.768 bytes) no va dentro de la página.
- **Resto de la batería:** todo bien, incluidas las de los otros catorce rivales, el modo historia y el piano de Beto. Dos fallaron en la tanda y pasaron a la primera al repetirlas solas: `t69_red.py` (red, sensible al tiempo) y el punto «sonido» de `t69_v67elvira67.py` (el silbido de Elvira: la prueba no llegó a mirar a tiempo tras un salto del clip). `t69r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra a velocidad normal (21–35 y 74–88 s) con el claxon montado en sus dos segundos.

## Sin comprobar
- **Cómo suena de verdad:** las pruebas comprueban cuándo arranca la fuente, con qué desfase y cuándo se corta, pero la máquina no tiene altavoz. El volumen (0,8 sobre el de efectos) está puesto a ojo.
- **En la máquina de pruebas el pitido arranca hasta 0,4 s tarde** porque dibuja dos fotogramas por segundo y el sonido se dispara al dibujar; a 60 fotogramas por segundo el retraso es de centésimas.
- En un móvil Android real y en la propia página de GitHub Pages.
- Los ajustes de `KHR_materials_specular` (brillo de piel, cejas, pelo y camiseta) no se aplican: la versión de Three.js del juego no entiende esa extensión.
