# Club de Campo · v27 · Todos con la misma versión

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v27.html` al construirlo
**Base:** v26

## Qué pasaba
Si un móvil tenía el juego abierto en segundo plano desde antes de una actualización, seguía con la versión vieja. Al pedirle un intercambio, su versión (v25) no sabía qué era y lo tomaba por una invitación a una sala sin código («Escribe el código de la sala»).

## 1. El juego se actualiza solo
- Al volver al juego (y cada 15 minutos) mira si hay versión nueva. Si la hay y estás en el menú, **se recarga solo**.
- Si estás en mitad de una partida, un intercambio o una sala, no te corta: sale **«🆕 Hay una versión nueva del juego · Actualizar»** para que actualices cuando quieras (guarda la partida antes).
- Además, el juego siempre pide la última versión al servidor (ya no se queda con la que el navegador tenía guardada de hace un rato).

## 2. En «en línea» se ve quién tiene una versión antigua
- Cada móvil dice qué versión tiene. Si alguien tiene una antigua, en la lista sale **«⚠️ Tiene una versión antigua: que cierre el juego del todo y lo vuelva a abrir»**.
- Si le pides un intercambio o una partida, en vez de mandarle algo que su móvil no entiende, te sale un aviso para que se lo digas.
- Si en la mesa del intercambio la otra persona tarda en aceptar, sale la pista de que cierre y vuelva a abrir el juego.
- Una solicitud de un tipo que una versión no conoce ya no se confunde con una invitación a una sala.

## Pruebas
- `t27_version.py`: versión en «en línea», aviso y bloqueo con versión antigua, intercambio con la misma versión y solicitud desconocida.
- `t27_sw.py`: con la web servida en localhost, la primera instalación no recarga, una versión nueva recarga sola en el menú y en mitad de una partida sale el aviso.
- Todo lo de v25 y v26 (en línea, partidas enteras, mirar en el turno de otro, intercambio) y las regresiones de un jugador: iguales.
