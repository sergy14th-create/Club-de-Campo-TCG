# Club de Campo · v19 · Escenarios con foto de 360°, guiño político y el tapete de España

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v19.html` al construirlo
**Base:** v18

## 1. Escenarios con foto de 360°
Con las fotos de cuatro lados (frente, derecha, detrás e izquierda) se monta una vista de 360° alrededor de la mesa.

| Escenario | Qué se ve | Bajo la mesa | Cómo se consigue |
|---|---|---|---|
| 🍻 **Bar Lucky** (nuevo) | La puerta de la cervecería Lucky Luke, en la calle Varillas | Una tarima de terraza de madera | Capítulo 7 o 700 🏅 |
| 🏛️ **Plaza Mayor de Salamanca** (nuevo) | El Ayuntamiento y los cuatro lados de la plaza | Losas de granito | Capítulo 8 o 800 🏅 |
| 🏡 **Casa rural** (cambia) | El salón con bóvedas de ladrillo, vigas, chimenea, sofás y futbolín | Baldosas de barro y una alfombra | Como antes: capítulo 4 o 400 🏅 |

- **Lo que la foto tiene de suelo se ve como suelo de verdad**, plano bajo la mesa. Las fachadas y paredes quedan alrededor, cada una a su distancia: en la calle Varillas, las fachadas cerca y la calle larga a lo lejos.
- **La foto principal queda detrás de la mesa**, mirando desde tu sitio: la fachada del Lucky, el Ayuntamiento y la chimenea.
- **Luz de cada sitio:** de día en la calle y en la plaza, cálida en la casa rural. La mesa y las sillas hacen sombra sobre el suelo de la foto.
- **Sonido:** gente en la calle y en la plaza; en la casa rural, la chimenea más bajita.
- **Al empezar la partida**, el plano general enseña el escenario entero.
- **Menús:** aparecen en Premios (con su foto y «Ver en 3D»), en la partida rápida y en Multijugador.
- **En el móvil** la foto se carga a la mitad de tamaño para no gastar memoria.

## 2. Guiño político: tapetes y fundas del PP, el PSOE y Vox
Los tres van igual: mismo tamaño de logo, mismo precio y mismo requisito.

| | Tapete | Funda |
|---|---|---|
| **PP** | Paño azul con la gaviota en azul claro | Azul con el logo; la de Personaje, blanca con el logo azul |
| **PSOE** | Paño rojo con el logo en blanco | Roja con el logo; la de Personaje, blanca con el logo rojo |
| **Vox** | Paño verde con el logo en blanco | Verde con el logo; la de Personaje, blanca con el logo verde |

- **Tapetes:** juega 12 partidas o 400 🏅 cada uno. El logo va impreso en el centro, un poco hacia ti, y se lee al derecho desde tu sitio.
- **Fundas:** abre 15 sobres o 300 🏅 cada una.

## 3. Tapete de España
La rojigualda como paño de mesa:
- Franjas roja, amarilla y roja, con la trama del tejido, doble pespunte en las costuras y pliegues suaves.
- El escudo bordado hacia el asta: columnas con PLVS VLTRA, corona, Castilla, León, Aragón, Navarra, Granada y el escusón de Borbón.
- Las franjas se ven horizontales desde tu sitio.
- Se consigue ganando 15 partidas contra la IA o por 600 🏅.

## Para rehacer los escenarios
- Las fotos originales están en `codigo/assets19/fuentes`.
- `codigo/tools/pano19.py` las une en la franja de 360° (`assets19/*_pano.webp`).
- Las cuatro fotos no casan del todo en las esquinas, porque no se hicieron desde el mismo punto exacto. En esas uniones se funden unos grados y algo puede salir dos veces (por ejemplo, la chimenea de la casa rural en el borde de la vista).

## Pruebas hechas
- **Los tres escenarios:** en partida y en el plano general, en ordenador y móvil, sin errores. También en la vitrina «Ver en 3D» y en los menús. Comprar el Bar Lucky lo desbloquea.
- **Tapetes y fundas:** texturas, vistas previas, en la mesa (logo y bandera al derecho desde tu sitio) y en la vitrina.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: mismo resultado que la v18.
  - Partida contra la IA y modo historia: sin errores.
