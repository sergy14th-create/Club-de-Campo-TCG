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
- **Lo que se ve detrás de la mesa:** el altillo, el espejo, el suelo de cristal y el columpio. A los lados, la pared de ladrillo con las firmas y la pared de los dibujos con el mostrador.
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

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
