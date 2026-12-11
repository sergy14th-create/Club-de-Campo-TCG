# Club de Campo · v22 · Santo Ramón ya sabe quién es mayor, el puma depende del Personaje, la carta de Cambio de Fase sale al centro y se entra con Google sin configurar nada

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v22.html` al construirlo
**Base:** v21

## 1. Santo Ramón del Vaticano: la edad la decide el juego
- Antes, cuando Santo Ramón necesitaba saber quién era mayor, el juego preguntaba a la mesa. Ahora lo decide solo y lo deja escrito en el registro, por ejemplo: «🎂 Mario tiene más edad que Nacho». También sale un aviso en pantalla.
- **Solo se guarda el orden de edad, no las fechas de cumpleaños** (el repositorio es público). De mayor a menor: Plaza, Alex, Román, Beto, Celes, Virginia, Sergy, Elvira, Jose Angel, More, Guille y Lele, Mario, Kike, Lidia, Laura, Fer, Naiara, Zurdo, Nacho.
- **Guille y Lele** nacieron el mismo mes (08-1997) y no hay día, así que están empatados. Si se enfrentan ellos dos, o un Personaje que no está en la lista, el juego vuelve a preguntar a la mesa como antes.

## 2. «¿Quién puma? El fuma» según el Personaje
- La carta ya no pregunta nada al equiparla.
- **×2** al poder de la criatura si el Personaje de quien la lleva es **Román, Laura, Virginia, Naiara, Elvira, Jose Angel o Lele**.
- **÷2** con cualquier otro Personaje.
- Se mira el Personaje que tiene el jugador en cada momento: si lo cambia, el efecto cambia con él.
- El registro dice qué ha pasado, por ejemplo: «🚬 ¿Quién puma? El fuma: Zurdo no es de los del puma → ÷2 al poder de su criatura».
- La descripción de la carta y el desglose de poder del combate ya lo reflejan.

## 3. Al pasar a la Fase 2 o 3, la carta sale del mazo al centro
- Cuando alguien roba la carta de **Cambio de Fase**, la carta sale volando del mazo boca abajo. Se pone delante de todos en medio de la mesa y se da la vuelta: así se ve que ha salido del mazo.
- Después aparece el cartel de la fase nueva, con la imagen de la carta encima.
- Con «Reducir movimiento» activado no hay vuelo, solo el cartel con la carta.

## 4. Entrar con Google de serie
- El juego ya trae su ID de cliente de Google: el botón «Continuar con Google» funciona para todos sin pegar nada.
- Desaparece el apartado «Configurar el acceso con Google». Si alguien había pegado un ID a mano en su móvil, se ignora y se usa el del juego.
- Si alguien no puede entrar y Google le dice que la app no está verificada o que el acceso está bloqueado, se arregla en Google Cloud. En la pantalla de consentimiento hay que pasar la app a «En producción», o añadir a esa persona como usuario de prueba.

## Pruebas hechas
- **Edad:** Lele sale mayor que Zurdo, con su línea en el registro, y están todos los nombres de la lista.
  - En la prueba de Santo Ramón (Mario contra Nacho), Mario es mayor, así que Santo Ramón va al cementerio. Antes la prueba contestaba la pregunta a mano; la referencia se ha actualizado.
- **Puma:** ×2 con Lele, ÷2 con Zurdo, sin pregunta.
  - En la prueba combinada puma + tinta + prensa, el jugador lleva a Zurdo y la criatura pasa de 7 a 3 (antes 14, porque la prueba contestaba «Sí»). La referencia se ha actualizado.
- **Google:** con la web servida, el botón de Google se inicializa con el ID del juego, aunque haya un ID viejo guardado en el dispositivo, y ya no sale el apartado de configurar (`t22_google.py`).
- **Cambio de Fase:** la carta 3D sale, se ve de cara («CAMBIO DE FASE») en ordenador y móvil, el cartel lleva la carta y la partida pasa a la Fase 2.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia, salvo los dos casos de arriba.
  - Bot: mismo resultado que la v21.
  - Partida contra la IA y modo historia: sin errores.
