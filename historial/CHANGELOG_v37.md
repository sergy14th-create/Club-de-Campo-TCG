# Club de Campo · v37 · El tutorial explica las excepciones y aclaraciones, y los tratos «dos rondas seguidas»

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v37.html` al construirlo
**Base:** v36

## Tema nuevo del tutorial: «📌 Excepciones y aclaraciones»
Va al final del tutorial, como apéndice. Tiene 9 pasos y su pregunta de repaso.

- **Contra la IA:**
  - los retos en persona se juegan como minijuegos y la IA simula su parte;
  - lo que no se puede comprobar con el móvil es una «🔁 Jugada análoga» (moneda, dado o votación);
  - los tratos se deciden con el dado: con 4 o más coincidís;
  - solo te sale una ventana cuando la decisión es tuya.
- **Uno contra uno:**
  - siempre atacas al otro, pero las fases siguen dando fichas Ferlaner y en la Fase 3 hay dos hechizos;
  - «tu derecha» o «tu izquierda» es tu rival;
  - hay trato una ronda sí y otra no;
  - ojo con «Inspección sorpresa» desde la Fase 2.
- **Habilidades y hechizos:**
  - una criatura común usa su habilidad una vez en toda la partida (aunque vuelva a la mano);
  - una legendaria, como mucho una vez por turno;
  - lo que es propio de la carta siempre está activo;
  - los hechizos van después de robar y nunca en un combate;
  - si una carta no puede hacer nada, vuelve a tu mano.
- **Cartas que se quedan encima:**
  - Charry Blinders: se paga con 2 fichas Ferlaner, y mientras tanto estás indefenso;
  - Recaída: te libras sacrificando una carta roja;
  - Patata caliente: explota a los 9 minutos.
- **Lo que el juego ya sabe:**
  - edades, idiomas, vida laboral, tatuajes, chicas y mascotas;
  - De aquí no nos mueven, solo en sitios abiertos;
  - el chat también cuenta.
- **Descartes y mano llena:**
  - tres del mismo tipo por una;
  - se roba siempre;
  - si te pasas, eliges en el momento cuáles van al cementerio (la Corrupta no).
- **Tu baraja:**
  - las reglas de los 40: 20 criaturas o más, como mucho 3 legendarias, 10 hechizos, 6 instantáneas, 8 objetos y 2 copias;
  - de momento se juega con el mazo común de la mesa.
- **En línea y en local:**
  - en línea, el anfitrión hace de mesa, los duelos en directo se simulan y aún no hay tratos;
  - si alguien se va, juega la IA por él;
  - en local, desde la 🏠 se puede añadir a alguien que llega tarde.
- **Trucos de la mesa:**
  - mantener pulsada una carta;
  - solo mirar fuera de tu turno;
  - el hechizo del rival se ve en grande;
  - el panel del turno;
  - la 🏠 como menú de la partida.

## Retoques en otros temas
- **«Tratos › Las normas»:** ahora dice «no con el mismo jugador **dos rondas seguidas**» (antes, «dos veces seguidas»).
- **«Tu turno › 1 · Robar»:** decía que las cartas que sobran se pueden dar a otros. En la app se descartan en cuanto robas, y eso es lo que dice ahora.

## Tratos: «no con el mismo jugador dos rondas seguidas»
- **Antes:** el juego te bloqueaba los tratos con tu último socio **hasta que hicieras uno con otro**. En 1 contra 1 eso dejaba un solo trato en toda la partida.
- **Ahora:** se apunta la ronda del trato.
  - El bloqueo dura solo la ronda siguiente, como dice el manual.
  - Vale para los dos del trato.
  - En 1 contra 1, trato una ronda sí y otra no.
- **Vale para todos los tratos:** los de siempre (en local) y los que se hacen con la IA.

## Si ya tenías el tutorial terminado
- **El premio no se pierde:** si ya tenías las 300 🏅 del tutorial para recoger, siguen ahí aunque haya un tema más.
- **Aviso del tema nuevo:** en la portada, el botón del tutorial dice «📌 Tema nuevo: Excepciones y aclaraciones» hasta que lo veas.

## Pruebas
- **`t37_tutorial.py`:**
  - el tema nuevo: al final, sus 9 pasos con dibujo, sin desbordarse en el móvil, y la pregunta;
  - los textos corregidos;
  - el premio y el aviso de la portada;
  - los tratos en 1 contra 1: sí, la ronda siguiente no, y a la otra sí.
- **El resto:** la batería de la v36, repetida sobre la v37.

