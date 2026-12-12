# Club de Campo · v24.2 · Las mascotas de la pandilla

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v24.1

## La loca de los gatos ya se sabe las mascotas
- Laura: Plutón, Cookie, Wilson y Daryl · Mario: Toby y Jack · José Ángel: Bibi · Virginia: Rulo · Lidia: Niké y Tuno · Naiara: Maya, Toby y Peligro.
- Elvira sigue sin nombres: cuando sale, decide la mesa (como antes).
- Quien escribe los nombres tiene que decirlos **todos**. Da igual el orden, las tildes, las mayúsculas o las comas, y se perdona una letra mal («Dary» vale por Daryl, «nike» por Niké).
- La respuesta enseña los nombres bien escritos: «Se llaman Plutón, Cookie, Wilson y Daryl» o «Se llama Bibi».
- La IA a veces se los sabe; si no, se deja uno («Plutón, Cookie y Wilson… y no me acuerdo de más») o se inventa uno que no es de nadie.

## Otros
- Si el juego se abre como archivo (no desde la web), el contador «en línea» ya no se queda en «Conectando…»: no aparece.
- `sw.js` → `club-de-campo-v14`.
- Pruebas: `t24_cartas.py` con dos casos nuevos (`gatos_nombres`, `gatos_laura`); habilidades, cartas y bot iguales que en v24.

---

# Club de Campo · v24.1 · El contador «en línea» ya está conectado

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v24

- El juego ya lleva la configuración del proyecto de Firebase **club-de-campo-1e175** (`codigo/firebase_config.json`), así que en el menú aparece **«🟢 N en línea»** para todo el mundo, sin tocar nada.
- Si falta algún paso en la consola de Firebase, el panel lo dice claro en vez de un código raro:
  - «falta activar el inicio de sesión «Anónimo» en Firebase → Authentication»
  - «faltan las reglas de «presencia» en Firebase → Realtime Database → Reglas»
  - «la clave de Firebase no es válida» / «no hay conexión a internet o no carga Firebase»
- Sin conexión, el punto del panel se pone gris y no se ofrecen solicitudes.
- Se renueva la copia sin conexión (`sw.js` → `club-de-campo-v13`) para que los móviles cojan esta versión.
- Pruebas: `python3 t24_enlinea_err.py` (configuración real metida + los dos avisos), `t24_detalles.py` (todo OK) y el bot con el mismo resultado que v24 (`5e8b2e4a:33395`).

---

# Club de Campo · v24 · Gana quien llegue a 10 Ferlaner, premio por el tutorial, la carta se ve entera y quién está en línea

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v24.html` al construirlo
**Base:** v23

## 1. Gana quien llegue a 10 fichas Ferlaner
- En cuanto un jugador tiene **10 fichas Ferlaner**, gana la partida, sin esperar al recuento. Así las partidas son más cortas.
- **Con la Carta Corrupta en la mano no gana.** Sale un aviso («tiene 10 fichas, pero lleva la Carta Corrupta») y gana en cuanto se libre de ella, si sigue teniendo 10 o más.
- Cuando alguien llega a **9**, sale un aviso grande en pantalla («¡A Zurdo le falta 1 ficha Ferlaner para ganar!»), para que los rivales vayan a por él. También aparece ⚠️ en su recuadro.
- Si dos llegan a la vez (por ejemplo, con la ficha que se reparte al cambiar de fase), gana quien tenga más fichas y, si empatan, quien tenga más puntos.
- La pantalla final dice «¡X llega a 10 fichas Ferlaner y gana la partida!». El tutorial ya lo explica en «Cómo se gana» y «El recuento».

## 2. Premio por ver el tutorial entero
- Quien vea todos los temas de «Cómo se juega» se lleva **300 ClubCamperas** 🏅, una sola vez por cuenta.
- Mientras no se haya llevado el premio, el botón del tutorial lo recuerda.
- Si ya habías acertado todas las preguntas del tutorial, te lo da al entrar en el menú.

## 3. La ficha de una carta ya no tapa la carta
- En el móvil en vertical, la ficha de texto es más compacta y la carta ampliada se coloca justo encima, entera, con su número de poder a la vista.
- Mientras miras la carta, los recuadros de los rivales y el registro de jugadas se esconden para no taparla.
- El poder ya no sale como «F:2»: va dentro de un **círculo del color del tipo**, como en la propia carta. Los objetos, que suman o restan, lo llevan en un rectángulo.

## 4. El registro de jugadas, arriba a la derecha y más grande
- En vertical, los rivales van en columna a la izquierda y el registro a su derecha, con varias jugadas a la vista. Tocándolo se abre entero, como antes.
- En apaisado, el registro sigue arriba a la derecha, pero ahora con varias líneas en vez de una.

## 5. Quién está en línea
- En el menú principal aparece **«🟢 N en línea»**: cuántas personas tienen el juego abierto en ese momento.
- Tocándolo se ve la lista: nombre, título y si están en el menú o jugando. Cada uno tiene botones de **🔁 Intercambio** y **⚔️ Partida**, preparados para cuando llegue el multijugador en línea; de momento avisan de que llegará pronto.
- Funciona con Firebase (Realtime Database e inicio de sesión anónimo). La configuración va en `codigo/firebase_config.json`; mientras no exista ese archivo, el contador no aparece.

## 6. Premios
- Paquete de frases nuevo en la tienda: **«El refranero español»** (250 🏅). Trae «Leña al mono, Perico al torno», «En casa ajena, mea sentado», «El que no corre, vuela», «Te están haciendo la cama», «Aquí te pillo, aquí te mato», «El que avisa no es traidor», «Qué es otra raya pa' un tigre», «No está el horno para bollos», «¡Olé, olé, caracolé!» y «Tienes una flor en el culo».
- Lo que aún no tienes (frases, avatares, títulos, fichas, fundas…) se ve **mucho más oscuro y en blanco y negro**, para distinguirlo de un vistazo de lo que ya has conseguido.

## Pruebas hechas
- **`t24_detalles.py`, todo bien:**
  - Aviso a las 9 fichas.
  - Victoria a las 10, también aunque otro tenga más puntos.
  - Con la Corrupta no gana, y gana al librarse de ella.
  - Orden del recuento final.
  - Premio del tutorial: 300 la primera vez, nada la segunda.
  - Paquete del refranero.
  - Contador y lista de usuarios en línea con un Firebase de prueba.
- **Capturas** en móvil vertical (con uno y con tres rivales) y en apaisado: ficha de carta, registro, aviso de las 9 fichas, pantalla final, menú en línea y premios.
- **Regresiones:**
  - Habilidades y cartas: iguales que la referencia.
  - Las 50 pruebas de cartas de la v23: todas bien.
  - Bot: da lo mismo en las dos pasadas. La referencia cambia a 5e8b2e4a:33395, porque ahora algunas partidas acaban al llegar a 10 Ferlaner.
  - Partida contra la IA y modo historia: sin errores.
