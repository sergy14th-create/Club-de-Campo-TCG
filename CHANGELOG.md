# Club de Campo · v18 · Rivales que se dejan ver, abandonar partida, ClubCamperas y fichas nuevas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v18.html` al construirlo
**Base:** v17

## 1. El turno de los rivales, a un ritmo que se puede seguir
Antes la IA hacía cada jugada en cuanto acababa la anterior (unas dos o tres por segundo) y no daba tiempo a ver nada.
- **Pausa entre jugada y jugada:** algo más de un segundo. Al empezar el turno de cada rival hay una pausa un poco más larga para ver de quién es.
- **Un letrero cuenta lo que hace**, paso a paso: «🤖 Turno de Alex» y debajo sus últimas jugadas (baja una carta, roba, lanza un hechizo, ataca, a quién elige…). En el ordenador sale arriba a la derecha; en el móvil, abajo, encima de la barra de acciones.
- **Se puede ajustar** en Ajustes → Partida → **Turno de los rivales**:

| Pausado | Normal | Rápido |
|---|---|---|
| ~1,9 s entre jugadas | ~1,15 s (de serie) | ~0,5 s |

## 2. Abandonar la partida
El botón de salir (🏠, y «Salir de la partida» en el menú ⋯) ahora ofrece tres cosas, en todos los modos: historia, contra la IA y modo prueba.
- **Seguir jugando.**
- **Guardar y salir al menú:** como hasta ahora, la sigues luego con «Continuar».
- **🏳️ Abandonar la partida:** pide confirmación y la borra. No cuenta para nada: ni victoria, ni derrota, ni ClubCamperas. En el modo historia el capítulo queda sin superar y se puede volver a jugar.

Si en ese momento la IA está a mitad de jugada o hay un combate, espera a que acabe (como mucho unos segundos) para no dejar nada a medias.

## 3. Santo Ramón del Vaticano y las fechas de nacimiento
La carta pregunta si el Personaje del rival tiene más edad que el tuyo. El juego ya está preparado para decidirlo solo con la fecha de nacimiento de cada Personaje: pone en el registro «🎂 Zurdo (09/01/1988) tiene más edad que Román (03/05/1990)» y sigue.
- **Las fechas aún no están puestas** (no llegaron en el mensaje). Mientras falte la de alguno de los dos, se sigue preguntando a la mesa como antes.
- Se rellenan en `codigo/src/v18_partida.js`, en la tabla `NACIMIENTOS18` (formato `'Román': 'AAAA-MM-DD'`).

## 4. La moneda se llama ClubCamperas
Lo que se gasta en sobres, premios e intercambios ya no son «puntos»: son **ClubCamperas** 🏅.
- Lo pone junto a tu saldo (en pantallas anchas), en el regalo de bienvenida, en los retos, en los requisitos («Gana 1500 ClubCamperas en total»), en los intercambios, en Google y en Ajustes.
- Los **puntos de la partida** (Ferlaner ×3, Trato ×1, Afinidad +5) siguen siendo puntos.

## 5. El doblón de oro brilla mucho más
- Oro más vivo, con reflejos y destellos pintados en la cara.
- En 3D: más reflejo, luz propia que late despacio y el canto con brillo dorado.
- **Destellos** que saltan sobre tus montones de fichas en la mesa (en calidad «Ahorro» no salen).

## 6. Tres fichas Ferlaner nuevas
| Ficha | Cómo es | Cómo se consigue | Precio |
|---|---|---|---|
| 💎 **Diamante** | Talla brillante de doce caras, casi blanca, con destellos azulados | Consigue 150 cartas distintas | 1500 🏅 |
| 🍬 **Chicle** | Chicle de fresa, blandito y con brillo de goma, con su pompa | Haz 3 intercambios de cartas | 350 🏅 |
| ⚫ **Carbón** | Carbón de Reyes, negro y basto, con brasas que laten en las grietas | Pierde 5 partidas contra la IA | 250 🏅 |

Cada una tiene su forma en 3D (el diamante facetado, el chicle abombado, el carbón irregular) y se ven en la vitrina de Premios.

## 7. Premios: un solo requisito, y más variados
- **Cada premio se consigue de una sola forma** (o comprándolo). Los escenarios ya solo piden su capítulo: «En la playa», el capítulo 6; «Dentro del bar», el 2; y así.
- **Requisitos nuevos**, además de capítulos, cartas, victorias, tratos, combates y sobres:

| Premio | Antes | Ahora |
|---|---|---|
| Jarra Estrella Galicia | Capítulo 3 | Juega 3 partidas multijugador en un solo dispositivo |
| Tapete Mantel de picnic | Juega 5 partidas | Juega 5 partidas multijugador en un solo dispositivo |
| Funda scout | Capítulo 3 | Completa el tutorial «Cómo se juega» (los 13 temas) |
| Frases Emojis del Club | Capítulo 3 | Completa 3 temas del tutorial |
| Funda pop de los 80 | Cierra 15 tratos | Haz 5 intercambios de cartas |
| Ficha de chicle (nueva) | — | Haz 3 intercambios de cartas |
| Ficha de carbón (nueva) | — | Pierde 5 partidas contra la IA |
| Ficha de diamante (nueva) | — | Consigue 150 cartas distintas |

- **Lo que ya tenías se queda.** Si conseguiste algo con el requisito de antes (por ejemplo, la playa con 120 cartas), lo sigues teniendo y en Premios sale tachado ese requisito.
- Al aprobar un tema del tutorial, si con eso cae algún premio, te avisa ahí mismo.

## Pruebas hechas
- **Ritmo de la IA:** partida entera con la IA en los tres asientos. Entre jugadas pasan ~1,15 s (antes ~0,4 s). El letrero sale con los pasos, en ordenador y en móvil. Los tres ajustes se guardan.
- **Abandonar:** contra la IA y en modo prueba. Vuelve al menú, sin partida guardada, sin sumar partidas ni ClubCamperas.
- **Edades:** con dos fechas puestas decide solo y lo apunta; sin fechas pregunta como antes.
- **Premios:** todos con un solo requisito. Una cuenta antigua (125 cartas, capítulos 1 a 3, 16 tratos) conserva la playa, la Estrella Galicia, la funda scout y la pop de los 80 y enseña por qué. Una cuenta nueva no hereda nada. Cada requisito nuevo (multijugador, tutorial, intercambios, derrotas) desbloquea su premio.
- **Fichas:** las cuatro en vista previa, en la vitrina 3D y sobre la mesa; al volver a la clásica, todo queda como antes.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: mismo resultado que la v17.
  - Partida contra la IA y modo historia: sin errores.
