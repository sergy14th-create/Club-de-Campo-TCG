# Club de Campo · v55 · Guille, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb` + `modelos/alex.glb` + `modelos/guille.glb` (en la web) · `codigo/club_de_campo_v55.html` al construirlo
**Base:** v54

Cuando Guille es tu rival contra la máquina, en su sitio está su modelo `Guille_Club_de_Campo_180s_v2.glb`, tal cual viene. Guille no estaba en el juego en 3D: esta es su primera versión, hecha directamente con el archivo v2.

## Cuándo sale
- **Capítulo 2 del modo historia** («Cañas en el Barvel», contra Alex y Guille).
- **Partidas sueltas contra la máquina** en las que te toque Guille de rival (los rivales salen al azar).
- **Su carta de Personaje** no cambia.

## El mismo sistema que el Zurdo y Alex
- **Archivo:** `modelos/guille.glb` (2,9 MB), en minúsculas como los otros dos. Se carga con `GLTFLoader` una sola vez, la primera vez que hace falta.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos ni al cambiar de partida.
- **Encuadre:** el mismo que el Zurdo, con el 35 % aplicado una sola vez. El GLB va a escala 1 dentro de su contenedor.
- **Sin correcciones por fuera:** no se toca el brazo, la mano, los dedos, el perrito ni la locomotora. Todo lo mueve el clip.

## Manos, locomotora y perrito
- **Manos con morph targets:** `Pose_R` (Abrir, Cabina) y `Pose_L` (Abrir, Acariciar) se conservan, y las dos pistas de pesos del clip quedan enlazadas al mezclador.
- **Locomotora:** sale tres veces (hacia los segundos 19, 119 y 153), con las ruedas girando y la mano en la cabina.
- **Perrito:** del 75,5 al 91,5. La caricia va del 81,5 al 86, con la mano abierta; hacia el 83,4 Guille y el perrito entornan los ojos.
- **Ojos alegres** hacia el 4,4 y cara de concentración hacia el 8,5.
- **Decorado sin clics:** ninguna malla del modelo recibe toques; solo las cartas del juego.

## Cartas
- **Igual que con el Zurdo:** las seis cartas del GLB no se dibujan. En sus sitios van las cartas reales de la mano de Guille, con el dorso del juego y tantas como tenga.
- **Se quedan en el aire** cuando retira una mano para la locomotora o para acariciar al perrito.

## Alex y Guille a la vez (capítulo 2)
- **Antes** solo podía verse un rival en 3D a la vez. **Ahora** se ven los dos, cada uno en su lado, con su mezclador y sus cartas.
- **En PC** cada uno está en su silla. **En móvil en vertical** las sillas caen fuera de la pantalla y se les corre por el borde de la mesa hacia el fondo (unos 26 grados).
- **Una sola luz** para los rivales, como antes: ahora acompaña al que tiene el turno y pasa de uno a otro con un fundido.
- **Guille ocupa más a los lados** (locomotora a un lado, perrito al otro), y eso se tiene en cuenta para que no se salgan de la pantalla.

## Si el GLB de Guille no carga
- La partida sigue igual: sus cartas se ven como las de cualquier rival sin modelo. Se reintenta en la siguiente partida.

## Archivos
- **Nuevos:** `modelos/guille.glb`, `codigo/src/v55_guille.js`, `codigo/build_v55.py`, `codigo/t55_guille55.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (varios rivales a la vez, luz por turno, anchura por rival), `codigo/web.py`, `sw.js` (caché `club-de-campo-v51`, con `modelos/guille.glb`), `index.html`.
- **Pruebas:** las `t54_*` pasan a `t55_*`; `t55_v54alex54.py` y `t55_web55.py` se han ajustado a que Guille ya sale en 3D.

## Comprobado
- **`t55_guille55.py`: todo bien (15 de 15).** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, sin taparse con la mesa, pies ocultos, pelo bajo los paneles); manos y pesos de `Pose_L`/`Pose_R`; expresiones a los 4,4 y 8,5 s; locomotora en sus tres ratos; perrito y caricia; cartas en el aire; empalme 179–180 → 0 (salto de 0,0009); cambio Guille → Alex → Zurdo → Guille sin duplicados; capítulo 2 en PC y en móvil con los dos a la vez; fallo del GLB.
- **`t55_v54alex54.py`, `t55_v53zurdo53.py`, `t55_v52zurdo52.py`: todo bien.** Alex y el Zurdo siguen igual.
- **`t55_web55.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Guille no va dentro de la página.
- **Resto de la batería:** todo bien. `t55_v35cambios.py` y `t55_v48mazos_red.py` fallaron en la tanda por tiempo y pasaron al repetirlas solas. `t55r_bot.py` sigue dando hash distinto, como desde la v51 (cosa del entorno de pruebas).
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC, y un vídeo de muestra de los tramos 3–9, 17–27 y 76–90 s.

## Arreglo · el rival ya no cambia de tamaño durante la partida
- **Qué pasaba:** el Zurdo, Alex y Guille encogían y crecían al robar, jugar o activar cartas. Su tamaño se medía contra los paneles de arriba, y el panel de lo que va pasando (y la ficha del rival) cambian de alto con cada jugada.
- **Ahora:** el tamaño se fija con la medida del principio, la grande, y no vuelve a cambiar durante la partida. Solo se recalcula si cambia la pantalla (girar el móvil, cambiar el tamaño de la ventana).
- **Enfrente (uno contra uno):** el panel de lo que va pasando ya no cuenta. Cuando se despliega, tapa un poco el pelo.
- **A los lados (capítulo 2):** ese panel cuenta siempre igual (su cabecera más dos renglones), tenga los que tenga.
- **Prueba nueva:** `t55_tamano.py` juega un rato en móvil, uno contra uno y en el capítulo 2, y comprueba que el panel cambia y el tamaño no. Pasan también las pruebas de Guille, Alex y el Zurdo.
- **Caché:** `club-de-campo-v52`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages (desde aquí no se puede abrir).
- El rendimiento con dos modelos a la vez: la máquina de pruebas no tiene tarjeta gráfica y no sirve para medirlo.
