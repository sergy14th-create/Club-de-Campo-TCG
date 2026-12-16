# Club de Campo · v54 · Alex, con su modelo GLB

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb` + `modelos/alex.glb` (en la web) · `codigo/club_de_campo_v54.html` al construirlo
**Base:** v53

Cuando Alex es tu rival contra la máquina, en su sitio está su modelo `Alex_Club_de_Campo_180s.glb`, tal cual viene. El Zurdo sigue como estaba.

## Cuándo sale
- **Capítulo 2 del modo historia** («Cañas en el Barvel», contra Alex y Guille).
- **Partidas sueltas contra la máquina** en las que te toque Alex de rival. Ahí los rivales salen al azar: no hay selector de rivales en el juego.
- **Nunca a la vez que el Zurdo:** el Zurdo solo sale en el capítulo 1, donde Alex no juega.
- **Su carta de Personaje** no cambia: sigue en la baraja y funciona igual.

## El mismo sistema que el Zurdo
- **Un rival por GLB:** lo que hacía el Zurdo es ahora `rival53()`. Cada rival tiene su archivo, su carga, su `AnimationMixer` y su condición para salir.
- **Carga:** con `GLTFLoader`, una sola vez, la primera vez que hace falta. Está en `modelos/alex.glb` (2,5 MB), en minúsculas, igual que `modelos/zurdo.glb`.
- **Animación:** el clip «Partida» se busca por nombre y va en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos ni al cambiar de partida.
- **Sin añadidos:** nada de los cascos ni del canguro del Zurdo, ni labios, ni otra jarra, ni partículas. El cigarro, la brasa, el humo y la jarra vienen animados en el GLB.
- **No hace falta `SkeletonUtils.clone`:** hay una sola instancia de cada rival y se reutiliza.

## Encuadre
- **Enfrente (uno contra uno):** el mismo que el Zurdo, con la misma regla y el 35 % aplicado una sola vez. El GLB va a escala 1 dentro de su contenedor.
- **Con varios rivales (capítulo 2):** no hay silla enfrente; Alex está a un lado.
  - Se sienta en su silla, mirando al jugador, con el mismo criterio de tamaño y altura.
  - En PC queda bajo el panel del registro, así que sale pequeño.
  - En móvil en vertical su silla cae fuera de la pantalla. Se le corre por el borde de la mesa hacia el fondo lo justo para verlo entero (unos 24–31 grados).
- **No se mide con el volumen de la escena:** el tamaño sale de la cabeza y de la pantalla, así que el humo y la jarra no lo encogen.

## Humo, cigarro y jarra
- **Humo:** las siete volutas conservan su textura con transparencia: `transparent`, sin escribir profundidad y con prueba de profundidad. No proyectan sombra ni reciben clics.
- **Ningún material se cambia** en el resto del modelo.
- **Caladas** hacia los segundos 16–24, 64–72 y 142–150. **Jarra** del 93 al 101, con el beso (Alex cierra los ojos) hacia el 97,5.

## Cartas
- **Igual que con el Zurdo:** las seis cartas del GLB no se dibujan. En sus sitios van las cartas reales de la mano de Alex, con el dorso del juego y tantas como tenga.
- **Se quedan en el aire** cuando retira una mano para fumar o coger la jarra.
- **Robar, jugar y descartar** se siguen viendo. Nunca se ve la cara de sus cartas.
- **Las de Guille** y las de los demás rivales siguen como siempre.

## Si el GLB de Alex no carga
- La partida va como antes, con su abanico de cartas flotando. Alex no tiene muñeco de respaldo.

## Archivos
- **`modelos/alex.glb`:** el modelo.
- **`codigo/src/v54_alex.js`:** el alta de Alex.
- **`codigo/src/v53_zurdo_glb.js`:** ahora es el sistema común (`rival53`), con la colocación para sillas que no están enfrente.
- **`codigo/build_v54.py` y `codigo/web.py`:** meten o sacan el GLB igual que el del Zurdo. `sw.js` lo guarda para jugar sin conexión.

## Pruebas
- **`t54_alex54.py`** (copia de trabajo):
  - **Carga:** una vez, con su propio mezclador (distinto del del Zurdo); el del Zurdo ni se carga si no hace falta.
  - **Animación:** un solo clip, «Partida», en bucle infinito, velocidad 1; avanza con el tiempo real.
  - **Encuadre enfrente:** aumento de 1,35 una sola vez, el GLB a escala 1 dentro de su contenedor, sin correrse de su silla.
  - **Cartas,** con 0, 1, 3, 6 y 9: las de verdad, en los sitios del GLB, de espaldas, sin las seis del GLB.
  - **Los 180 segundos:**
    - ninguna carta de frente ni fuera de la pantalla;
    - ni cartas ni manos tapadas por la mesa, y los pies sin verse;
    - el gorro, por debajo de la barra de arriba (2 px de margen en la ventana de 960×540).
  - **Humo:**
    - las siete volutas, transparentes, sin escribir profundidad y sin sombra;
    - aparecen en las tres caladas y no fuera de ellas;
    - los otros 28 materiales siguen opacos.
  - **Jarra:** sale del 93,5 al 100,5 y Alex cierra los ojos en el beso (97–98).
  - **Cartas en el aire:** con la mano en la jarra, las cartas no se mueven de su sitio.
  - **Empalme:** el salto entre el final y el principio es menor de una milésima.
  - **Cambio Zurdo ↔ Alex** (cuatro partidas seguidas):
    - solo se ve uno cada vez;
    - una carga y un mezclador de cada uno;
    - el mismo número de objetos en la escena;
    - ninguna animación se reinicia.
  - **Capítulo 2 en PC:** Alex en su silla y a la vista; las cartas de Guille, como siempre.
  - **Si su GLB falla:** la partida va normal.
  - **Móvil en vertical:** uno contra uno como el Zurdo; en el capítulo 2 se le corre 24 grados y se ve entero.
- **`t54_web54.py`** (la web servida por HTTP): cada GLB se pide una sola vez (`zurdo.glb` y `alex.glb`), aunque se juegue dos veces contra cada uno.
- **`t54_v53zurdo53.py`:** la prueba del Zurdo de la v53, que pasa igual. Su comprobación de «otros capítulos» usa ahora el capítulo 3, porque en el 2 ya sale Alex.
- **El resto:** la batería de la v53, repetida sobre la v54. Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - `t54_red2.py` y `t54_v35cambios.py` se quedaron esperando en la batería (el ritmo de la máquina) y salieron bien al repetirlas solas.
- **Excepción conocida:** `t54r_bot.py` sigue sin dar el mismo resultado en sus dos vueltas en esta máquina, como desde la v51.
- **Sin probar:** un móvil Android de verdad y GitHub Pages en sí; las pruebas son con Chromium en modo móvil y con un servidor local. Tampoco el rendimiento real: la máquina de pruebas dibuja sin tarjeta gráfica.
