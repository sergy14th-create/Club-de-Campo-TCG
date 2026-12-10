# Club de Campo · v8 · Música larga, sobres de verdad, cuentas, modo historia y escenarios

**Archivo:** `club_de_campo_v8.html` (un único HTML, unos 25 MB; funciona sin conexión salvo el acceso con Google)
**Base:** v7

## Resumen

- **Música de unos 3 minutos en vez de una vuelta de 13 segundos.** Es la misma guitarra y el mismo aire, pero ahora tiene 8 partes: intro, arpegio, melodía, rumba con palmas, trémolo, picado, vuelta al tema y final. Además, cada vuelta cambia las melodías. Puedes escucharla fuera del juego en `club_de_campo_musica_v8.mp3`.
- **Sobres que parecen sobres.**
  - Lámina metalizada con los sellos dentados, arrugas y un brillo que se mueve al inclinarlo.
  - El corte sigue a tu dedo por la línea de puntos.
  - La tira sale volando y deja un filo recto y limpio. Las cartas asoman por la boca del sobre antes de salir.
- **Cuentas de jugador.**
  - Entras con usuario y contraseña, con Google o como invitado.
  - Cada cuenta tiene su colección, sus puntos, sus mazos, sus retos y su progreso.
  - Puedes cerrar sesión y entrar con otra.
- **Modo historia, «La gran noche del Club».** Son 10 capítulos. Empiezas con Sergy, Laura y Plaza, y al ganar cada capítulo desbloqueas a los rivales que has vencido, hasta tener los 20 personajes.
- **Ya se juega contra la IA:** en el modo historia y en la partida rápida, con 1 a 5 rivales.
- **6 escenarios:** la terraza, dentro de un bar, la montaña, una casa rural, una cervecería alemana y la playa. Cada uno tiene su luz y su sonido ambiente, y la partida empieza con un plano general del sitio.

## 1. Música

| Parte | Compases | Empieza en | Qué suena |
|---|---|---|---|
| Intro | 4 | 0:00 | Bajo y armónicos, casi a solas (La m – Fa – Mi) |
| Arpegio | 8 | 0:13 | El arpegio de la v7 sobre la cadencia andaluza (La m – Sol – Fa – Mi) |
| Melodía | 8 | 0:40 | Acompañamiento ligero con una melodía aguda por frases de 4 compases |
| Rumba | 8 | 1:07 | Rasgueos con acentos, bajo alterno y palmas suaves (Re m – La m – Mi, con un Si♭) |
| Trémolo | 8 | 1:33 | Trémolo en el relativo mayor (Do – Sol – La m – Mi m – Fa – Do – Re m – Mi) |
| Picado | 8 | 2:00 | Falseta de escalas rápidas que suben y bajan (La menor armónica sobre el Mi) |
| Vuelta | 8 | 2:27 | Vuelve el tema, con un arpegio de notas añadidas y un rasgueo para cerrar |
| Final | 4 | 2:53 | Fa – Mi – La m – **La mayor** (picardía), y vuelta a empezar |

- **Tempo y duración:** 72 ppm. La pieza dura unos 3:07 antes de repetirse; antes la vuelta duraba unos 13 segundos.
- **Cada vuelta suena distinta:**
  - Las melodías, el trémolo y el picado se generan con una semilla propia de cada vuelta. Los tiempos fuertes caen siempre en notas del acorde.
  - En las vueltas pares el arpegio lleva notas añadidas, y una de cada tres cambia el trémolo por una melodía.
- **El sonido es el mismo:** la misma cuerda de nailon sintetizada, la misma reverb y el mismo volumen de «Música» en Ajustes.
- **Dinámica medida en la muestra:** la intro y el final van unos 5 dB por debajo, y la rumba es la parte más fuerte.
- **Muestra:** `club_de_campo_musica_v8.mp3` sale de la misma partitura y la misma síntesis de cuerda que el juego. La reverb de la muestra es una aproximación.

## 2. Sobres realistas

**El envoltorio** está dibujado al abrir el juego, a 440 × 660 px:
- Lámina metalizada azul (o dorada en el sobre dorado), abombada en el centro.
- Sellos de arriba y abajo con dientes de sierra y estrías de termosellado, y arrugas sueltas.
- Línea de corte de puntos con «✂ ABRIR POR AQUÍ».
- Abanico de tres dorsos, «Club de Campo», la banda «SOBRE DE 5 CARTAS», letra pequeña y código de barras.

**Cómo se abre**
1. El sobre cae y queda flotando. Con el ratón o el dedo encima se inclina en perspectiva, y el brillo recorre la lámina.
2. Para cortarlo, empiezas cerca de la línea de puntos y deslizas. Un filo brillante con una chispa sigue a tu dedo, la tira se va despegando y suena el rasgado del papel metalizado.
   - Si solo lo tocas, se corta solo de izquierda a derecha.
3. Al terminar el corte, la tira sale volando. El borde queda recto porque la tira y el cuerpo son la misma imagen partida justo por la línea.
4. Queda la boca oscura del sobre abierto y las 5 cartas asoman por ella.
5. El sobre cae y las cartas suben para destaparlas como en la v7, con las mismas rarezas, probabilidades y resumen.

## 3. Cuentas

**Pantalla de acceso.** Sale al abrir el juego si no hay sesión:

| Opción | Qué pide |
|---|---|
| Entrar | Usuario y contraseña |
| Crear cuenta | Usuario (3 a 20 letras, números, puntos o guiones), nombre en la mesa y contraseña (mínimo 6) dos veces. Opción «Pasar a esta cuenta lo que llevo como invitado» |
| Continuar con Google | Ver abajo |
| Jugar sin cuenta (invitado) | Nada: usa la colección sin nombre de siempre |

**Mi cuenta.** Se abre con el botón con tu inicial y tu nombre, arriba a la izquierda del menú. Desde ahí puedes:
- cambiar tu nombre en la mesa;
- vincular o desvincular Google;
- cambiar la contraseña, o ponerle una si entraste con Google;
- cerrar sesión;
- borrar la cuenta.

**Qué va con cada cuenta:**
- Colección, puntos, mazos, retos, recompensa diaria y racha.
- Progreso del modo historia, personajes desbloqueados y último escenario elegido.
- Cada cuenta nueva recibe su regalo de bienvenida.
- La sesión se recuerda al recargar.

**Seguridad:**
- La contraseña no se guarda. Se guarda su huella PBKDF2-SHA-256, con sal aleatoria de 16 bytes y 150.000 iteraciones.
- La comparación tarda siempre lo mismo.
- El mensaje de error es igual si el usuario no existe o si la contraseña es incorrecta.
- No se puede desvincular Google de una cuenta sin contraseña, porque te quedarías sin forma de entrar.
- Una misma cuenta de Google no se puede vincular a dos usuarios.

**Google: lo que tienes que hacer tú** (desde aquí no se puede):
1. **Publicar el juego en una web con https.** Google no deja entrar si el juego se abre como archivo en el ordenador.
2. **Crear el ID de cliente.** En Google Cloud Console, crea un «ID de cliente de OAuth» de tipo «Aplicación web». Pon la dirección de tu web en «Orígenes de JavaScript autorizados».
3. **Pegar el ID** en `GOOGLE_CLIENT_ID` (en `src/v8_cuentas.js`) o en la pantalla de acceso › «Configurar el acceso con Google».

Mientras falte algo, el botón de Google sale apagado y explica qué falta.

**Límite importante:** las cuentas viven en el dispositivo (en el almacenamiento del navegador). Para usar la misma cuenta en el móvil y en el PC hace falta un servidor, el mismo que pide el modo en línea. Ese servidor también tendrá que comprobar la firma de la credencial de Google. Ahora el juego solo lee su contenido y comprueba que es para este juego.

## 4. Modo historia · La gran noche del Club

Eres nuevo en la pandilla y quieres ser socio de honor del Club. Cada capítulo es una partida contra la IA en un escenario, con su texto de presentación.

| # | Capítulo | Escenario | Rivales | Premio la 1.ª vez | Desbloquea |
|---|---|---|---|---|---|
| 1 | Esta noche, en la terraza | 🌙 Terraza | Zurdo | 150 🏅 | Zurdo |
| 2 | Cañas en el Barvel | 🍺 Bar | Alex, Guille | 200 🏅 | Alex, Guille |
| 3 | Ruta por la sierra | ⛰️ Montaña | Kike, Nacho | 250 🏅 | Kike, Nacho |
| 4 | Fin de semana rural | 🏡 Casa rural | Elvira, Celes | 250 🏅 | Elvira, Celes |
| 5 | Oktoberfest charro | 🥨 Cervecería | Fer, Beto, Jose Angel | 300 🏅 | Fer, Beto |
| 6 | Chiringuito al atardecer | 🏖️ Playa | Mario, Naiara | 300 🏅 | Mario, Naiara |
| 7 | La última en el Cotton Club | 🍺 Bar | More, Lele, Virginia | 350 🏅 | More, Lele |
| 8 | Noche de tormenta | 🏡 Casa rural | Virginia, Lidia | 350 🏅 | Virginia, Lidia |
| 9 | Cumbre en Camelot | ⛰️ Montaña | Román, Jose Angel, Lidia | 400 🏅 | Román, Jose Angel |
| 10 | Socio de honor | 🌙 Terraza | Román, Beto, Mario | 800 🏅 | Una carta legendaria al azar |

- **Personajes:** empiezas con Sergy, Laura y Plaza. Entre los 10 capítulos se desbloquean los otros 17.
- **Orden:** cada capítulo se abre al ganar el anterior.
- **Repetir y perder:** repetir un capítulo ya ganado da 50 🏅. Perder da 20 🏅 y aparece el botón «Reintentar».
- **Con quién juegas:** eliges cualquiera de tus personajes desbloqueados. Si coincide con un rival del capítulo, ese rival lo cambia otro al azar.
- **Colección › pestaña «Personajes»:**
  - Salen los 20 con su carta de Personaje, su Lugar y su Elemento.
  - Los que no tienes aparecen en silueta, con el capítulo que los desbloquea.
- **Retos:**
  - Ya se pueden cumplir «Gana tu primera partida contra la IA» (150) y «Completa el capítulo 1» (300).
  - Hay tres nuevos: «Supera 5 capítulos» (600), «Hazte socio de honor» (1.500) y «Desbloquea a los 20 personajes» (800).

## 5. Partidas contra la IA

**Partida rápida** (Un jugador):
- Eliges de 1 a 5 rivales, la dificultad (fácil o normal), tu personaje y el escenario.
- Victoria: +100 🏅. Derrota: +20 🏅.

**Cómo se juega**
- **Tu sitio:** juegas en el asiento 1. La cámara y tu mano se quedan siempre en tu sitio.
- **Paneles:** a la izquierda están los rivales, con «JUEGA» en el que tiene el turno. Abajo siempre ves tus datos.
- **Instantáneas fuera de turno:** mientras juega la IA, sale un botón ⚡ en tu panel de abajo.
- **Qué hace la IA, paso a paso:**
  - Baja criatura y cartas de Banca.
  - Equipa objetos: los que restan se los pone a un rival.
  - Roba y lanza hechizos.
  - Usa habilidades de turno y de combate, y juega instantáneas.
  - Se libra de los Charry Blinders y pasa la patata caliente.
  - Elige a quién atacar comparando fuerzas, contigo un poco más a menudo.
  - Descarta lo que menos vale.
- **Dificultad «fácil»:** lanza menos hechizos y ataca con menos cabeza.
- **Quién decide:**
  - Te sale una ventana solo cuando la decisión es tuya: te atacan, te lanzan algo o tu habilidad pregunta.
  - En un combate en el que estás tú, lo lanzas con «¡Al combate!».
  - Lo que decide la IA sale en un aviso, por ejemplo «🤖 Alex elige a Sergy».
- **Guardado:** la partida se guarda como la de prueba («Volver al menú principal» y luego «Continuar»), con su escenario.

## 6. Escenarios

| Escenario | Qué hay | Sonido ambiente |
|---|---|---|
| 🌙 La terraza del Club | La de siempre: farolas, guirnaldas, balaustrada | Grillos y murmullo |
| 🍺 Dentro del bar | Barra con grifos y cañas, estantería de botellas, taburetes, lámparas colgantes, carteles («Cervezas La Charra», «Vermú Doña Valeria»), suelo de damero, neón | Murmullo de bar, sin grillos |
| ⛰️ En la montaña | Atardecer, cumbres nevadas, ladera con pinos, rocas, hoguera, tienda de campaña | Viento, grillos y leña crujiendo |
| 🏡 Casa rural | Paredes de piedra, vigas, ventana, alfombra, chimenea encendida | Fuego crepitando y algo de viento |
| 🥨 Cervecería alemana | Banderines bávaros, mesas largas con jarras, barriles, vigas, lámparas de rueda de carro, «¡Prost!» | Mucho murmullo |
| 🏖️ En la playa | Puesta de sol sobre el mar con oleaje y espuma, barca, boyas, palmeras, chiringuito con bombillas, sombrillas | Olas y brisa |

**Dónde se eligen:**
- En el modo historia, cada capítulo tiene el suyo.
- En la partida rápida lo eliges tú.
- En el modo prueba hay una fila nueva, «¿Dónde jugáis?», en la pantalla de la partida. El escenario se ve al momento detrás.

**Cámara:**
- Al empezar la partida, la cámara abre con un plano general del sitio y baja hasta tu asiento.
- Contra la IA, el escenario se gira para que lo más vistoso (el mar, la ladera, la barra o la chimenea) quede enfrente de ti.

**Rendimiento:** cada escenario se construye la primera vez que se usa, en 0,3 a 0,8 s, y suma unos 70 draw calls.

## 7. Otros cambios

- **Pasar con demasiadas cartas en la mano** (por ejemplo, después de rescatar cartas del cementerio) ahora abre el descarte. Antes solo avisaba. Vale para todos los modos.
- **Efectos de animación retrasados:** si salías de una partida justo cuando se iba a animar una criatura, saltaba un error en consola. Ya no pasa.
- **El regalo de bienvenida** ya no puede salir encima de la pantalla de acceso.

## 8. Suposiciones (cámbialas si no te cuadran)

1. **Historia:** el argumento, el orden de los capítulos, los rivales y los premios son invención mía. Están todos juntos en `src/v8_historia.js`.
2. **Personajes de salida:** Sergy, Laura y Plaza.
3. **Retos sociales contra la IA** (miradas, pulsos, canciones…): los decide la suerte y sale un aviso 🎲. La IA no puede mirarte a los ojos.
4. **Tratos:** contra la IA no se ofrecen.
5. **Mazo de las partidas contra la IA:**
   - Es el mazo común de la mesa, como en el juego físico, pero más corto: de 56 a 80 cartas, para partidas de unos 10 a 15 minutos.
   - Tu mazo de la colección todavía no se usa. Que cada jugador robe de su propio mazo sería un cambio de reglas que tendrías que decidir.
6. **Cuentas:** viven en el dispositivo hasta que haya servidor (ver el apartado 3).

## 9. Pruebas hechas

| Prueba | Resultado |
|---|---|
| Cuentas: crear, contraseñas que no coinciden, usuario inexistente, contraseña mala, cerrar sesión, invitado, volver a entrar, recargar | Correcto. Cada cuenta conserva su colección y la contraseña no aparece en lo guardado |
| Google con credenciales simuladas: crear cuenta, volver a entrar, credencial de otra app, vincular, Google ya vinculado a otro usuario, desvincular sin contraseña | Correcto en los 6 casos |
| Partidas completas solo de IA, de 4 y 6 jugadores | Terminan solas en 13 y 15 rondas, con hasta 40 ataques, 20 combates, 15 hechizos y 13 habilidades. 0 errores |
| Partidas contra la IA con un humano simulado, de 2 y 3 jugadores | Terminan, con premios y botones de fin correctos. 0 errores, 0 bloqueos |
| Modo historia: ganar el 1, repetirlo, perder el 2 y reintentar, jugar con un personaje que es rival, guardar y continuar, completar los 10 | +150, +50 y +20 bien sumados. 20 personajes y retos al día |
| Sobres: corte deslizando, corte con un toque, azul y dorado, escritorio y móvil | Correcto. Capturas de cada fase |
| Música: la partitura entera en 3 vueltas (2.198 notas) y en el juego saltando por todas las partes | Todas las notas dentro de su compás y de registro. 0 errores |
| 6 escenarios en partida: luz, sonido, plano general y giro hacia tu asiento | Correcto. Capturas de cada uno |
| Regresiones de la v7: 44 habilidades dirigidas, 41 hechizos, instantáneas y objetos, las 142 criaturas, las 110 cartas no criatura, partidas de bots y guardado | Idénticas a la v7. 0 duplicados, 0 bloqueos, misma semilla y misma partida |
| Capturas de escritorio y móvil | Acceso, inicio, historia, capítulo, personajes, cuenta, sobres, escenarios, turno de la IA y combate contra la IA |

## 10. Siguientes pasos naturales

1. **Servidor:** cuentas en la nube (la misma cuenta en el móvil y en el PC, con Google comprobado en el servidor) y el modo en línea.
2. **IA «difícil»:** que guarde instantáneas para responder, que haga tratos y que lea mejor qué rival va ganando.
3. **Mazos propios en partida,** si decides que cada jugador robe de su mazo.
4. **Más escenarios o variantes:** la terraza de día, el bar a la hora del vermú, la playa de noche.

## Para desarrolladores

Módulos nuevos en `src/` (los construye `build_v8.py`):

| Módulo | Contenido |
|---|---|
| `v8_musica.inc.js` | Partitura (`SONG`, `ACORDES`), generador de melodías, `scheduleBar` y capas de ambiente (`ponerAmbiente`). Va dentro del cierre de `sfx` |
| `v8_sobres.js` / `v8_sobres.css` | `packURL()` dibuja el envoltorio; nuevos `sobreHTML`, `mostrarApertura`, `_s7Rasgar` y `_s7Pila` |
| `v8_cuentas.js` | `CUENTAS`, `crearCuenta`, `entrarConPass`, `cerrarSesion`, `cambiarPass`, `borrarCuenta`, Google (`pintarBotonGoogle`, `_respuestaGoogle`), `CUENTA8.arranque()` |
| `v8_escenarios.js` | `ESCENARIOS`, constructores de cada sitio, `aplicarEscenario(id)` y plano general (`introEscenario`) |
| `v8_ia.js` | `partidaIA({...})`, turno de la IA (`_iaJugar`), dueño de cada decisión (`conDueno`), ventanas interceptadas, premios de fin de partida |
| `v8_historia.js` | `HISTORIA` (capítulos, desbloqueos, `jugar(id)`) y retos nuevos |
| `v8_menu.js` / `v8.css` | Pantallas de acceso, cuenta, un jugador, personajes y escenarios en el modo prueba |

- `v7_coleccion.js` ahora carga la colección de cada cuenta (`colCargar(clave)`).
- La pieza de música se puede renderizar fuera del juego con `node render_musica.js 1 wav salida.wav`.
- Con `?debug=1`, `sfx._mus.bar = n` salta al compás `n`.
