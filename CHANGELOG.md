# Club de Campo · v20 · Escenarios de 360° sin costuras y el escudo de España oficial

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v20.html` al construirlo
**Base:** v19

## 1. Bar Lucky, Plaza Mayor y casa rural: una sola foto de 360°
Las cuatro fotos sueltas de la v19 no casaban en las esquinas. Ahora cada escenario usa una sola foto de 360°×180° (las que mandaste), sin uniones: todo encaja y parece que estás sentado allí.
- **Tu mirada, a la altura de la foto:** el horizonte de la foto va a la altura de los ojos sentado a la mesa.
- **El suelo de la foto, plano bajo la mesa.**
- **Las paredes, cada una a su distancia:**
  - en la calle Varillas, las fachadas cerca y la calle larga a lo lejos;
  - en la Plaza Mayor, los soportales al fondo;
  - en la casa rural, las paredes cerca y la bóveda del techo a su altura.
- **Lo principal, detrás de la mesa** mirando desde tu sitio: la fachada del Lucky Luke, el Ayuntamiento y la chimenea.
- **Fuera la mesa de la foto:** la mesa, los bancos y las sillas que salían en primer plano se borran, para que no aparezcan tumbados en el suelo. Bajo la mesa siguen la tarima (Lucky) y la alfombra con baldosas (casa rural). En la plaza ya llega el suelo de la foto, con la sombra de la mesa y las sillas encima.
- **Más nitidez:** las fotos se duplican de tamaño con superresolución (2816×1408).
- **Miniaturas nuevas** en Premios.

## 2. Tapete de España con el escudo oficial
El escudo del tapete es ahora el que mandaste, tal cual, bordado sobre la franja amarilla con su sombra y la trama del paño encima.

## Para rehacer los escenarios
- Las fotos de 360° originales están en `codigo/assets20/fuentes`.
- `python3 tools/pano20.py lucky` (o `plaza`, `rural`) borra el primer plano, la agranda y la guarda en `assets20`.
- La superresolución necesita el modelo `FSRCNN_x2.pb` en `tools/modelos/`. Sin él, la agranda con un escalado normal.

## Pruebas hechas
- **Los tres escenarios:** en partida, en el plano general y en «Ver en 3D», en ordenador y móvil, sin errores.
- **Tapete de España:** textura, en la mesa y en la vitrina, con el escudo nuevo.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: mismo resultado que la v19.
  - Partida contra la IA y modo historia: sin errores.
