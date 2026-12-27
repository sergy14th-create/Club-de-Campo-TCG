# Premios Club de Campo 2026

Gala de premios interactiva: se proyecta en una pantalla y cada invitado vota y juega desde su móvil entrando por un QR.

## Enlaces

| Para qué | Dirección |
|---|---|
| Preparar la gala (editor) | https://sergy14th-create.github.io/Club-de-Campo-TCG/premios/?editor |
| Proyectar la gala (pantalla grande) | https://sergy14th-create.github.io/Club-de-Campo-TCG/premios/?pantalla |
| Invitados | Escanean el QR de la pantalla (o entran en https://sergy14th-create.github.io/Club-de-Campo-TCG/premios/ y escriben el código) |

## Cómo se usa

1. **Prepara la gala** en el ordenador con el que vas a proyectar, con Chrome o Edge, en el enlace del editor: personas, premios, nominados, juegos, logo y música. Las fotos y los vídeos se eligen con «Elegir archivo…»; para vídeos largos, pega un enlace de YouTube.
2. Todo se guarda solo **en ese navegador de ese ordenador**. No hay que subir nada a ningún sitio. Si vas a proyectar con otro ordenador, pulsa «Guardar copia» y en el otro «Cargar copia».
3. **El día de la gala**, abre el enlace de la pantalla en ese mismo ordenador y navegador, y pulsa `F` (pantalla completa y sonido).
4. Pulsa `M` y escanea con tu móvil el QR del mando. Cierra el panel.
5. Los invitados escanean el QR de la pantalla, eligen su nombre y se hacen un selfi.
6. Avanza con `→` o con el mando.

## Teclas de la pantalla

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
| `S` | Sonido sí o no |
| `1` a `5` | Efectos: aplausos, redoble, ba dum tss, bocina, trombón triste |
| `M` | Panel: mando, ir a cualquier paso, personas de prueba, diplomas, resultados |

Si recargas la pantalla sin querer, te ofrece continuar donde estaba.

## Qué hay en la gala

- **Premios** con nominados (foto o vídeo y votación), entre toda la gente, o de entrega directa. Cada uno se anuncia abriendo un sobre, y el ganador recibe su medalla, sus aplausos (aplausómetro) y un diploma que puede guardar desde el móvil.
- **Juegos**: quiz con puntos y rachas, «¿quién es más probable que…?», carrera de toques, ruleta de la suerte, encuesta y nube de palabras.
- **Cierre**: mejor jugador, la gala en números y medallero.
- **Mando** del presentador: escaleta, cronómetro, chuleta, pantalla en negro y mesa de efectos.

En el editor verás la duración aproximada; para acortar, desmarca «Incluir en la gala» en los bloques que sobren.

## Ensayar

En el panel (`M`) hay un botón que añade personas de prueba que votan y juegan solas. Haz también un ensayo con un par de móviles de verdad.

## Si algo falla

- **«Sin conexión»**: la pantalla y los móviles se comunican por un servidor público de mensajes (MQTT). La pantalla prueba tres y se queda con el primero que responde; si se cae, reconecta sola.
- **No suena**: el navegador necesita una pulsación en el ordenador de la pantalla. Pulsa `F`.
- **Una foto o un vídeo no aparece**: se eligió en otro navegador u ordenador. Vuelve a elegirlo en el editor, o trae la copia.
- **Un vídeo no se reproduce**: usa `.mp4` (H.264) o un enlace de YouTube.

## Privacidad

Las fotos, los vídeos y el logo se quedan en el ordenador que proyecta; a los móviles solo viaja una miniatura para votar. Los mensajes (y los selfis, en miniatura) pasan por servidores públicos, separados de otras salas solo por el código: vale para una fiesta, no para nada serio.

## Archivos

- `js/gala.js`: la gala de ejemplo con la que se empieza.
- `js/pantalla.js`, `js/movil.js`, `js/editor.js`, `js/comun.js`: el programa.
- `css/gala.css`: el aspecto. Los colores están arriba, en `:root`.
- `lib/` y `fuentes/`: librerías (MQTT y QR) y tipografía.
