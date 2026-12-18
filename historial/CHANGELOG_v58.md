# Club de Campo · v58 · Modo historia nuevo: veinte niveles, uno contra cada personaje

**Juego:** `index.html` + `cartas.js` + `modelos/*.glb` (en la web) · `codigo/club_de_campo_v58.html` al construirlo
**Base:** v57

## El modo historia, de diez capítulos a veinte niveles
- **Antes:** diez capítulos, casi todos contra dos o tres rivales a la vez.
- **Ahora:** veinte niveles, cada uno contra un solo personaje, sentado enfrente.
- **Orden:** Zurdo, Alex, Guille, Virginia, Kike, Nacho, Elvira, Celes, Fer, Beto, Jose Angel, Mario, Naiara, More, Lele, Lidia, Román, Laura, Plaza y, el último, Sergy.
- **Empiezas con Sergy** y nada más. Cada nivel que ganas desbloquea a ese personaje (con su Lugar y su Elemento).
- **Eliges con quién juegas** entre los que tengas desbloqueados, en la página del modo historia («Juegas con»).
- **Nivel 20, contra Sergy:** si juegas con Sergy, ese nivel lo juegas con el último personaje que hayas desbloqueado; el cartel del nivel lo avisa.
- **Premios por nivel:** de 150 a 500 ClubCamperas, y 800 y una carta legendaria en el último. Repetir un nivel ya superado da 50.

## Escenarios
Cada escenario es de un personaje y se desbloquea al ganarle (o comprándolo, como antes, los que tienen precio):

| Escenario | Se gana venciendo a | Nivel |
|---|---|---|
| Dentro del bar | Alex | 2 |
| Estudio de Nair Leblanc | Virginia | 4 |
| En la montaña | Kike | 5 |
| Casa rural | Elvira | 7 |
| Cervecería alemana | Fer | 9 |
| En la playa | Mario | 12 |
| Bar Lucky | More | 14 |
| Plaza Mayor de Salamanca | Lidia | 16 |

- **El estudio** ya no pide «ganar una partida en la que esté Vir»: pide ganarle en su nivel. Quien lo tuviera por la regla anterior lo conserva.
- **Los demás premios** que pedían «el capítulo N» piden ahora el nivel equivalente, y lo dicen con el nombre del rival («Gana a Nacho en el modo historia (nivel 6)»).

## Si ya habías avanzado
- **No se pierde nada.** Un nivel cuenta como superado si ya habías ganado el capítulo antiguo en el que salía ese rival. Los personajes que tenías, los sigues teniendo (también Laura y Plaza, que antes venían de serie).
- **Lo nuevo te queda pendiente:** por ejemplo el nivel de Vir, que antes salía más tarde, y los de Laura, Plaza y Sergy.
- **Una partida guardada de un capítulo antiguo** se puede seguir, pero ya no cuenta como capítulo.

## Los rivales en 3D, solo cuando sois dos
- **Con dos jugadores** se ve el Funko de quien tienes enfrente: en el modo historia, contra la máquina con un solo rival, en línea uno contra uno y en el mismo dispositivo uno contra uno.
- **En el mismo dispositivo**, cada jugador ve enfrente al otro: al cambiar el turno, cambia el Funko.
- **Con tres o más jugadores** las sillas se quedan vacías, se elija el personaje que se elija. Las cartas de los rivales se ven como siempre.
- **Antes** salían también con varios rivales (dos a la vez en el capítulo 2), que es donde no cuadraban en la cámara.

## Archivos
- **Cambiados:** `codigo/src/v8_historia.js` (los veinte niveles), `v9_premios.js`, `v18_premios.js`, `v19_escenarios.js` y `v56_estudio.js` (qué pide cada premio), `v8_ia.js`, `v8_menu.js`, `v49_menu.js`, `v18_partida.js`, `v9_menu.js` y `v36_mesa.js` (textos: «nivel»), `v52_zurdo.js`, `v53_zurdo_glb.js`, `v54_alex.js`, `v55_guille.js` y `v57_vir.js` (cuándo sale cada Funko), `codigo/web.py`, `sw.js` (caché `club-de-campo-v56`), `index.html`.
- **Nuevos:** `codigo/build_v58.py`, `codigo/t58_historia58.py`.
- **Pruebas:** las `t57_*` pasan a `t58_*`; las de los rivales en 3D y la del menú se han adaptado a las reglas nuevas.

## Comprobado
- **`t58_historia58.py`: todo bien.** Los veinte niveles y su orden; se empieza solo con Sergy y con un nivel abierto; ganar el nivel 1 desbloquea al Zurdo y abre el 2; elegir personaje (no deja elegir uno sin desbloquear); nivel 2 con el Zurdo contra Alex y el bar desbloqueado; nivel 4 contra Vir en su estudio, que se desbloquea al ganar; nivel 20 contra Sergy jugando con otro; lo ganado con los capítulos antiguos se conserva; el menú con los veinte niveles; Funkos contra la máquina (uno contra uno sí; con tres y con seis jugadores, ninguno) y en el mismo dispositivo (cada jugador ve enfrente al otro; con tres, ninguno).
- **Rivales en 3D** (`t58_v57vir57.py`, `t58_v55guille55.py`, `t58_v54alex54.py`, `t58_v53zurdo53.py`, `t58_tamano.py`): todo bien, adaptadas a que con tres jugadores no sale nadie.
- **Menú, estudio y web** (`t58_v49menu49.py`, `t58_v56estudio56.py`, `t58_web58.py`): todo bien.
- **Resto de la batería:** todo bien. `t58_v46sonrisa_red.py` y `t58_v48mazos_red.py` fallaron en la tanda por tiempo y pasaron al repetirlas solas. `t58r_bot.py` sigue dando hash distinto, como desde la v51.
- **Una prueba que falla a ratos:** `t58_v52zurdo52.py`, en su parte de móvil. Es la figura de respaldo del Zurdo (la de antes del GLB, que solo sale si su GLB no carga): su tamaño depende del alto de un panel y unas veces pasa y otras no. Ya pasaba en la v56; no es de este cambio.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.

## Arreglo · el modelo del rival se descarga antes de sentarse
- **Qué podía pasar:** el modelo del rival se empezaba a descargar al empezar la partida. Con la conexión lenta (o justo después de actualizarse el juego, que es cuando se descarga todo de nuevo), la silla se quedaba vacía un rato.
- **Ahora:** se empieza a descargar al abrir el cartel del nivel, o al empezar cualquier partida de dos, para que ya esté cuando te sientas.
- **Modelos que hay:** el Zurdo, Alex, Guille y Vir. En los otros dieciséis niveles la silla del rival está vacía hasta que tengan su modelo.
- **Caché:** `club-de-campo-v57`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- En línea uno contra uno con dos dispositivos de verdad: usa el mismo camino que contra la máquina, pero no lo he jugado.
