# Club de Campo · v21 · Bar Lucky y Plaza Mayor sin dobleces, más nítidos, y código para el modo prueba

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v21.html` al construirlo
**Base:** v20

## 1. Las paredes ya no se doblan sobre el suelo
Antes las paredes iban todas a la misma distancia (o con una fórmula aproximada para la calle). Donde la pared de verdad estaba más cerca, su parte de abajo se tumbaba sobre el suelo: las esquinas, los portales y los soportales se veían doblados.
- **Bar Lucky:** para cada dirección se ha medido en la foto dónde toca el suelo con la pared. Cada fachada va justo a esa distancia: la del Lucky Luke, la del portal de la izquierda, las de enfrente y la calle larga a lo lejos.
- **Plaza Mayor:** es un cuadrado de verdad. Los cuatro lados son planos y los soportales quedan rectos, con las columnas de pie.
- **Casa rural:** igual que en la v20, que estaba bien.

## 2. Mucha más nitidez
- Las fotos nuevas que mandaste (la casa rural ahora con la chimenea encendida) pasan de 1408×704 a **4096×2048** con superresolución EDSR ×4. Antes se agrandaban solo al doble.
- Filtrado anisótropo más alto: el suelo de lejos se ve más definido.
- Miniaturas nuevas en Premios.

## 3. Código para entrar en el modo prueba
- Para entrar en el **modo prueba** hay que poner el código, tanto desde el botón 🧪 del inicio como desde Multijugador → Un solo dispositivo.
- Con el modo prueba quedan protegidas sus herramientas, como «+1.000 🏅».
- Seguir una partida de prueba guardada también lo pide. Las partidas contra la IA y el modo historia no.
- Si te equivocas, avisa y no entra. Puesto bien, vale mientras la app siga abierta.
- **El código no está escrito en el juego:** solo se guarda su huella (SHA-256 encadenado 30.000 veces). Mirando el código fuente no se puede leer, y probar códigos a lo bruto sale carísimo. La prueba automática lo recibe en la variable `CDC_CODIGO_PRUEBA`, así que tampoco está en el repositorio.

## Para rehacer los escenarios
- Las fotos originales están en `codigo/assets21/fuentes`.
- `python3 tools/pano21.py lucky` (o `plaza`, `rural`) borra el primer plano, aplica la superresolución y la guarda en `assets21`.
- La superresolución necesita el modelo `EDSR_x4.pb` (github.com/Saafke/EDSR_Tensorflow) en `tools/modelos/`. Tarda unos 8 minutos por foto.
- Las líneas del suelo de cada escenario están en `src/v21_escenarios.js` (`PANO21`).

## Pruebas hechas
- **Escenarios:** los tres en la vitrina «Ver en 3D», en partida y en el plano general, sin errores. Fachadas y soportales de pie, sin dobleces.
- **Código:** con uno malo no entra; con el bueno, sí, también con espacios. La segunda vez en la misma sesión entra directo. Desde Multijugador también lo pide.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: mismo resultado que la v20.
  - Partida contra la IA y modo historia: sin errores.
