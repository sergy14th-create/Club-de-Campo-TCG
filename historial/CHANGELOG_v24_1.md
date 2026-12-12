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
