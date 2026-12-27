# Premios Club de Campo 2026

Gala de premios interactiva: se proyecta en una pantalla y cada invitado vota y juega desde su móvil entrando por un QR. No hay servidor propio ni cuentas: es una web estática que funciona en GitHub Pages.

## Las cuatro caras de la web

Todo es la misma página, `index.html`, con distinta dirección:

| Dirección | Para qué |
|---|---|
| `…/?pantalla` | Lo que se proyecta. Ábrela en el ordenador conectado a la tele o al proyector. |
| `…/?s=CÓDIGO` | El móvil de cada invitado. Llegan aquí con el QR de la pantalla. |
| `…/?editor` | Para dejar preparados premios, nominados, fotos, vídeos y juegos. |
| Mando | QR que sale en el panel de la pantalla (tecla `M`). Pasa los pasos desde tu móvil. |

## Subirla a GitHub Pages

1. En GitHub, crea un repositorio **público** (por ejemplo `premios`). Con la cuenta gratuita, Pages solo funciona en repositorios públicos.
2. **Add file → Upload files** y arrastra todo el contenido de esta carpeta (con sus subcarpetas `css`, `js`, `lib`, `fuentes` y `media`). **Commit changes**.
3. **Settings → Pages → Branch: `main`, carpeta `/ (root)` → Save**.
4. En un par de minutos la web está en `https://TU-USUARIO.github.io/premios/`.

Ojo: al ser un repositorio público, las fotos y vídeos que subas a `media` los puede ver cualquiera que tenga la dirección.

## Preparar la gala

1. Abre `https://TU-USUARIO.github.io/premios/?editor`.
2. **Personas**: la gente del grupo. **General**: textos y segundos de votación. En la lista de la izquierda, cada premio y cada juego; con «Añadir a la gala…» creas más y con las flechas cambias el orden.
3. En cada nominado, escribe la ruta de su foto o vídeo (`media/nombre.jpg`, `media/nombre.mp4`) o pega un enlace de YouTube.
4. Arriba verás la duración aproximada. Para acortar, desmarca «Incluir en la gala» en los juegos.
5. Pulsa **Descargar gala.js** y sube ese archivo a la carpeta `js` del repositorio (sustituye al que hay). Sube las fotos y vídeos a `media`.

El editor guarda los cambios en el navegador donde lo usas. Lo que queda para siempre, y para cualquier ordenador, es el `gala.js` que subes al repositorio.

Tipos de bloque:

- **Premio con nominados**: se presenta cada nominado con su foto o vídeo, se vota y sale el ganador con su medalla.
- **Premio entre toda la gente**: sin nominados, se vota a cualquiera del grupo (el más borracho, el más gracioso…).
- **Premio directo**: sin votación (bar del año, mención especial).
- **Quiz**: preguntas con cuatro respuestas; puntúa acertar y hacerlo rápido.
- **¿Quién es más probable que…?**: sale una frase y cada uno vota a una persona.
- **Carrera de toques**: todos machacan un botón; se ve la carrera en la pantalla.
- **Ruleta de la suerte**: elige a alguien al azar entre los conectados (quién entrega la medalla, quién paga la ronda).
- **Encuesta** y **nube de palabras**.

Los juegos dan puntos y al final hay una medalla al mejor jugador. La gala termina con «La gala en números» (datos curiosos de la noche) y el medallero.

## Lo que la hace gala

- **Caras**: al entrar, cada uno puede hacerse un selfi. Sale en la sala de espera, en las carreras, en los podios y, si gana, dentro de su medalla.
- **El sobre**: cada premio se anuncia abriendo un sobre lacrado, con redoble.
- **Aplausómetro**: al salir el ganador, los móviles tienen un botón de aplaudir que llena una barra en la pantalla.
- **Diplomas**: el ganador puede guardar o compartir su diploma desde el móvil. En el panel hay un botón que descarga todos.
- **Mando de regidor**: escaleta con los pasos siguientes, cronómetro de la gala, chuleta de cada premio, pantalla en negro y mesa de efectos (aplausos, redoble, ba dum tss, bocina, trombón triste).
- **Música propia**: en Editor → General puedes poner un audio para la sala de espera, otro para las votaciones y una sintonía de ganador (archivos mp3 en `media`). Sin ellos suenan los efectos incluidos.

## El día de la gala

1. Abre `…/?pantalla` en el ordenador del proyector y pulsa `F` (pantalla completa; ese toque también activa el sonido).
2. Pulsa `M`, escanea el QR del mando con tu móvil y cierra el panel.
3. Deja la sala de espera proyectada hasta que entre todo el mundo.
4. Avanza con `→` o con el mando.

| Tecla | Hace |
|---|---|
| `→` `Espacio` | Siguiente |
| `←` | Atrás |
| `F` | Pantalla completa |
| `Q` | Mostrar u ocultar el QR (para quien llega tarde) |
| `R` | Repetir el paso (borra sus votos o respuestas) |
| `D` | Desempate: se vuelve a votar solo entre los empatados |
| `P` | Play o pausa del vídeo |
| `B` | Pantalla en negro |
| `1` a `5` | Efectos: aplausos, redoble, ba dum tss, bocina, trombón triste |
| `S` | Sonido sí o no |
| `M` | Panel: mando, ir a cualquier paso, personas de prueba, diplomas, resultados |

Si recargas la pantalla sin querer, te ofrece continuar donde estaba: los votos y los conectados se conservan.

## Ensayar antes

- En el panel (`M`) hay un botón que añade personas de prueba que votan y juegan solas.
- Haz al menos un ensayo real con dos móviles desde la dirección de GitHub, uno con wifi y otro con datos.
- `…/?pantalla&local` funciona sin internet, con los «móviles» en otras pestañas del mismo navegador.

## Si algo falla

- **Los móviles no entran**: comprueba que el QR lleva a la dirección de GitHub. Si proyectas desde un archivo del ordenador, escribe la dirección pública en Editor → General.
- **«Sin conexión»**: la pantalla y los móviles se comunican por un servidor público de mensajes (MQTT). La pantalla prueba tres (EMQX, HiveMQ, Mosquitto) y se queda con el primero que responde. Si se cae a mitad, reconecta sola.
- **No suena**: el navegador necesita una pulsación en el ordenador de la pantalla antes de dejar sonar. Pulsa `F`.
- **Un vídeo no se ve**: usa `.mp4` (H.264). GitHub no acepta archivos de más de 100 MB; para vídeos largos, enlace de YouTube.
- **No aparece lo que cambié en GitHub**: en el editor, «Restaurar original» descarta la copia guardada en ese navegador.

## Qué hay en cada carpeta

- `js/gala.js`: el contenido (lo único que cambia cada año).
- `js/pantalla.js`, `js/movil.js`, `js/editor.js`, `js/comun.js`: el programa.
- `css/gala.css`: el aspecto. Los colores están arriba, en `:root`.
- `lib/` y `fuentes/`: librerías (MQTT y QR) y tipografía, incluidas para no depender de terceros.
- `media/`: fotos y vídeos.

Los mensajes (también los selfis, reducidos a miniatura) viajan por servidores públicos y el código de sala es lo único que los separa de otras salas: vale para una fiesta, no para nada serio. Los selfis solo se guardan en el navegador de la pantalla y se borran al empezar una gala de cero.
