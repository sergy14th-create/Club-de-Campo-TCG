# Club de Campo · v51 · Dos celebraciones más: «Tu Personaje» y «Ferlaner loco»

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v51.html` al construirlo
**Base:** v50

Las dos celebraciones que faltaban, en 3D como las de la v50. Están en Premios › Celebraciones, cada una con su botón «Ver».

## Tu Personaje
- **Qué carta sale:**
  - en partida, la del Personaje con el que juegas;
  - en la vista previa de Premios, tu Personaje del modo historia.
- **Llega:** sale de abajo dando vueltas (se ve el dorso rojo), se coloca en grande en el centro y se balancea un poco. Detrás tiene rayos de luz dorados y el resto de la escena se oscurece.
- **El destello:**
  - un brillo cruza la carta en diagonal;
  - alrededor salen un halo, un pequeño temblor y chispas doradas;
  - suena un arpegio de campanitas.
- **El guiño:**
  - el ojo de la foto se cierra de verdad (a medias, del todo, a medias y se abre);
  - la carta ladea un poco la cabeza hacia ese lado;
  - en el rabillo del ojo sale una estrellita con un «ting».
- **Con gafas de sol** (Alex, Eli y Lele): la estrellita brilla en los dos cristales.
- **Con los ojos casi cerrados o muy pequeños en la foto:** solo sale la estrellita.
- **Se va:** al final da media vuelta y se va hacia arriba dejando chispas.
- **Cómo se hace el guiño:**
  - `tools/guino51.py` busca la cara y los párpados de cada carta con MediaPipe;
  - rellena el ojo con la piel de alrededor y dibuja la línea del párpado cerrado, como un arco limpio de rabillo a rabillo;
  - guarda dos parches pequeños por carta (medio cerrado y cerrado) en `codigo/assets51/guino51.json`;
  - el juego los pinta encima de la foto en el momento del guiño;
  - hay guiño de párpado para 9 Personajes, destello en las gafas para 3 y estrellita sola para el resto.

## Ferlaner loco
- **El escudo:** el de Ferlaner (FERLANER MÜNCHEN), como una moneda gorda de canto dorado.
- **Aparece** en el centro con un «pop», girando.
- **Se vuelve loco:**
  - va de un lado a otro de la pantalla y cruza también de arriba abajo;
  - da medias vueltas, rueda sobre sí misma y se acerca y se aleja;
  - rebota en los bordes, aplastándose como un muelle, con un «boing» en cada rebote;
  - deja una estela de copias transparentes y chispas doradas.
- **A mitad, tirita:** se para, vibra, gira sobre sí misma hacia un lado y hacia el otro y da medias vueltas muy seguidas, con un traqueteo de moneda. Luego sale disparada otra vez.
- **Al final:**
  - vuelve al centro con un muelle y se queda de cara;
  - brilla con una estrellita en el canto, chispas y campanitas;
  - se va de un salto hacia arriba, girando.
- **Nunca se sale de la pantalla** mientras rebota, ni en el móvil en vertical.

## En Premios
- **Tu Personaje 😉:** 400 ClubCamperas o ganar 5 partidas contra la IA.
- **Ferlaner loco 🌀:** 400 ClubCamperas o cerrar 20 tratos.

## Detalles
- **Pantalla:** la carta y la moneda van pegadas a la cámara, así que siempre salen centradas y al tamaño de la pantalla. En el móvil en vertical la carta cabe entera.
- **Reducir movimiento:** con «reducir movimiento» sale el confeti plano de siempre.
- **Sonidos nuevos,** dentro del motor de sonido: muelle, destello, «ting» y traqueteo.

## Archivos
- **`codigo/src/v51_fiesta.js`:** las dos celebraciones.
- **`codigo/src/v51_sonidos.inc.js`:** sus sonidos.
- **`codigo/tools/guino51.py` y `codigo/assets51/guino51.json`:** los guiños.
- **`codigo/build_v51.py`:** junta todo.

## Pruebas
- **`t51_fiesta51.py`:** para el bucle de dibujo y avanza el reloj de la fiesta a mano.
  - **Premios:** las dos nuevas en Celebraciones (ya son 10), con dibujo, precio, requisito y «Ver».
  - **Guiños:** hay uno preparado para cada Personaje y los párpados se cargan con su tamaño.
  - **Vista previa:** sin partida sale tu Personaje del modo historia, y el menú vuelve al acabar.
  - **Tu Personaje en partida (con Celes):**
    - la carta llega, con rayos detrás;
    - el destello cruza la carta;
    - el ojo de la foto se cierra de verdad (cambian los píxeles del ojo), con su estrellita;
    - el ojo vuelve a quedar como estaba y la carta se va.
  - **Con gafas (Lele):** salen dos estrellitas, una en cada cristal.
  - **Ferlaner loco:**
    - va de un lado a otro sin salirse nunca de la pantalla;
    - rebota, da medias vueltas y deja estela;
    - acaba de cara en el centro con su brillo y se va hacia arriba.
  - **Cambiar de celebración a mitad** no deja restos, tampoco al pasar a una de la v50.
  - **«Reducir movimiento»:** sale el confeti plano.
  - **El móvil en vertical:** la carta (de Laura, que guiña) cabe entera y la moneda no se sale.
  - **Sonidos:** el muelle, el destello, el «ting» y el traqueteo, con sus niveles y su banda.
- **El resto:** la batería de la v50, repetida sobre la v51 (`t50_fiesta50.py` pasa a llamarse `t51_v50fiesta50.py` y ahora espera 10 celebraciones).
  - Todo salió bien a la primera.
  - Las referencias de habilidades y cartas siguen idénticas (44/44 y 41/41).
  - El bot da el mismo resultado en sus dos vueltas.
