# Club de Campo · v56 · Escenario nuevo: el estudio de Nair Leblanc

**Juego:** `index.html` + `cartas.js` + `modelos/*.glb` (en la web) · `codigo/club_de_campo_v56.html` al construirlo
**Base:** v55

Un escenario más para jugar: el estudio de tatuajes, hecho en 3D con la foto de 360° que mandó Ser.

## Cómo se desbloquea
- **Ganando contra la máquina una partida en la que esté Vir**, sea de rival o llevándola tú de Personaje. Vale el modo historia (capítulos 7 y 8) y las partidas sueltas.
- **No se puede comprar:** no tiene precio. Aparece en Premios, con los demás escenarios, y en «¿Dónde jugáis?».
- **Se guarda** en la colección (`stats.ganadasVir`), como las demás estadísticas.

## El escenario
- **Mismo sistema que el Bar Lucky y la Plaza Mayor:** la foto se pinta en las paredes, cada una a su distancia, con el suelo y el techo planos.
- **Lo que se ve detrás de la mesa:** el altillo, el espejo y el suelo de cristal. A los lados, la pared de ladrillo con las firmas y la pared de los dibujos con el mostrador.
- **Bajo la mesa:** tarima rojiza y una alfombra redonda, dibujadas, del estilo de las del estudio. Tapan la zona de la foto que queda a los pies de la cámara.
- **De la foto se ha quitado** lo que estaba pegado a la cámara (el tablero donde se apoyaba, los cojines y la silla de mimbre), porque saldría tumbado en el suelo.
- **Foto ampliada** a 4096×2048 con superresolución (`tools/pano56.py`); en el móvil se usa a la mitad, como en los otros escenarios.
- **Es un sitio cerrado:** «De aquí no nos mueven» no vale aquí.
- **Sonido:** no tiene ambiente propio todavía; suena la guitarra de siempre.

## Archivos
- **Nuevos:** `codigo/src/v56_estudio.js`, `codigo/build_v56.py`, `codigo/tools/pano56.py`, `codigo/assets56/` (la foto, la foto ampliada y la miniatura), `codigo/t56_estudio56.py`.
- **Cambiados:** `codigo/web.py`, `sw.js` (caché `club-de-campo-v53`), `index.html` (7,4 MB; lleva la foto dentro, como las de los otros escenarios).
- **Pruebas:** las `t55_*` pasan a `t56_*`.

## Comprobado
- **`t56_estudio56.py`: todo bien.** El escenario está en Premios, bloqueado y sin precio; no se desbloquea al ganar sin Vir ni al perder con ella; sí al ganar con Vir de rival y al ganar llevándola tú; se monta en 3D con su foto (4096×2048 en PC, 2048×1024 en móvil), con la tarima, la alfombra y las sombras; se puede cambiar a otro escenario y volver; sin errores, en PC y en móvil (con Guille en 3D delante).
- **Batería completa:** todo bien. `t56_red2.py` y `t56_v52zurdo52.py` fallaron en la tanda (la máquina iba cargada) y pasaron al repetirlas solas. `t56r_bot.py` sigue dando hash distinto, como desde la v51 (cosa del entorno de pruebas).
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en PC (partida y plano general) y en móvil.

## Arreglo · el estudio, como una sala de verdad
- **Qué pasaba:** al girar la vista previa, las paredes se cortaban y se abombaban y el techo salía deformado. La foto se pintaba sobre una especie de cúpula con una distancia distinta en cada dirección, y la cámara, al girar, llegaba a salirse por el lado del escaparate.
- **Ahora:** la sala está medida en la foto y es una sala recta: cuatro paredes verticales, suelo plano y techo plano a su altura (la misma en las dos paredes largas). La foto se pinta en ellas, sin cortes ni saltos al girar.
- **La mesa va en el centro del local** y no donde estaba la cámara de la foto, que quedaba pegada al escaparate.
- **El local va a 1,4 veces su tamaño** para que la cámara, que gira alrededor de la mesa, quede siempre dentro (le sobran casi 7 unidades hasta la pared más cercana, en móvil).
- **El columpio se ha quitado de la foto:** cuelga justo donde va la mesa y salía pintado en el suelo.
- **Prueba:** `t56_estudio56.py` comprueba además que hay cuatro paredes y techo y que la cámara de la vista previa no se sale de la sala.
- **Caché:** `club-de-campo-v54`.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
