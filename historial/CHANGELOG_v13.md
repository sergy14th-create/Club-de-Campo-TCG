# Club de Campo · v13 · Vitrina 3D de premios, cervezas de marca, Don Simón y jarra bávara en su orden

**Archivo:** `club_de_campo_v13.html` (un único HTML, unos 26,5 MB)
**Base:** v12

## 1. Jarra bávara en su orden
Ahora va como el resto de jarras: a la izquierda lo pequeño (el Trato) y a la derecha lo grande (el Supertrato, cada tres tratos).
- **Trato:** el barril de madera, pequeño.
- **Supertrato:** la jarra de gres con tapa, grande.
- **En la mesa:** las jarras de gres se ponen con el asa hacia fuera de la mesa, para que no se claven en la de al lado. Son un poco más estrechas y algo más altas, así que las tapas ya no se tocan.
- **En el brindis** chocan las jarras de gres, no los barriles.
- La descripción ahora dice «Barril · jarra de gres con tapa».

## 2. Vitrina 3D: ver los premios antes de comprarlos
Cada jarra, ficha, moneda, funda, tapete y escenario tiene en Premios el botón **«👁 Ver en 3D»**. Si un premio de estos tipos está bloqueado, al tocarlo se abre directamente la vitrina, en lugar del aviso de antes.

**Jarras, fichas, monedas y fundas** se ven en una vitrina:

| Tipo | Qué se ve |
|---|---|
| Jarras | Lo del Trato y lo del Supertrato, uno al lado del otro |
| Fichas | Una pila de cinco fichas con la acuñación elegida y otra de pie enseñando la cara |
| Monedas | La moneda de pie girando: cara, canto y cruz |
| Fundas | Las dos cartas, la azul (normal) y la roja (Personaje) |

- Todo va sobre una peana de madera con aro de latón, con luz de escaparate.
- Gira solo, y con el dedo o el ratón se gira a mano.
- La vitrina se dibuja aparte del juego y solo mientras está abierta.

**Tapetes y escenarios** se ven en la mesa de verdad:
- se aplican un momento, el menú se aparta y la cámara da la vuelta;
- al cerrar vuelve lo que tenías, salvo que le des a «Usar».

**Premios bloqueados: candado delante.** Cuelga un candado de latón con su etiqueta, que pone el precio o, si no se puede comprar, cómo se gana. Detrás van dos cadenas cruzadas: el premio se ve, pero no del todo.

**Comprar desde la vitrina.** El botón «Comprar · precio 🏅» sale si tienes medallas suficientes; si no, dice cuántas te faltan.
- Al comprar, el arco del candado salta, el candado cae girando y las cadenas se sueltan.
- Después aparece «Usar».

Abajo hay un panel con el tipo, el nombre, la descripción y el estado: bloqueado y cómo se gana, o «Es tuyo». Se cierra con «Volver», con la flecha o con Esc.

## 3. Cervezas de marca
Cinco jarras nuevas. Cada una trae una caña con la etiqueta de la marca (Trato) y su botellín (Supertrato):

| Jarra | Trato | Supertrato | Se gana | Precio |
|---|---|---|---|---|
| Mahou Clásica | Caña de Mahou | Botellín de Mahou Clásica | Juega 3 partidas | 250 🏅 |
| San Miguel | Caña de San Miguel | Botellín de San Miguel Especial | Cierra 12 tratos | 300 🏅 |
| Victoria | Caña de Victoria | Botellín de Victoria Málaga | Gana 3 partidas a la IA | 350 🏅 |
| Estrella Galicia | Caña de Estrella | Botellín de Estrella Galicia | Supera el capítulo 3 | 450 🏅 |
| Keler | Caña de Keler | Botellín de Keler 18 | Supera el capítulo 6 | 500 🏅 |

**Cómo están hechos los botellines:**
- De cada foto que mandaste saqué la silueta de la botella: su radio a cada altura.
- Con esa silueta se tornea la botella en 3D, así que cada una tiene su forma real: cuello, hombros y base.
- La foto se proyecta de frente sobre esa misma forma, y la etiqueta, las gotas y los reflejos encajan en la botella.
- Por detrás va la misma foto desenfocada y más oscura, para que no se lea la etiqueta al revés.

**Las cañas:**
- Son un vaso de caña con su cerveza, del tono de cada marca, y su espuma.
- La etiqueta de la marca va impresa en el cristal. Está recortada de la misma foto.

## 4. Don Simón
Jarra nueva de vino: **vasito de plástico de tinto** (Trato) y **cartón de Don Simón** (Supertrato).
- El cartón es un tetrabrik con la foto en la cara delantera y en la trasera, el lateral en los costados y el tapón rojo.
- Se gana cerrando 5 tratos, o se compra por 200 🏅.
- En el brindis chocan los vasitos y salta vino, igual que con la copa de tinto.

Las jarras salen en Premios por precio: Caña del Club, Don Simón, Mahou, San Miguel, barro, tinto, Victoria, bávara, Estrella, Keler y la de oro.

**Para añadir más marcas:** la foto de la botella, mejor con fondo blanco o transparente, se procesa con `tools/botellas13.py`, que saca la silueta y las texturas. La etiqueta de la caña se recorta con `tools/decals13.py`. Después se añade una línea en `CERVEZAS13` y otra en la lista de premios.

## Pruebas hechas
- **Sintaxis:** sin errores.
- **Vitrina en PC y móvil:**
  - bloqueados: Estrella, Don Simón, doblón, rombos bávaros, jarra bávara, Keler, oro precolombino;
  - ya tuyos: moneda de Sergy, moneda del Club, Ferlaner clásica;
  - compra de Estrella desde la vitrina: se restan 450 🏅, el candado se abre y «Usar» la pone;
  - tocar un premio bloqueado abre la vitrina.
- **Tapete granate y playa en la mesa:** al cerrar vuelven el tapete y el escenario de antes, la mano y el menú.
- **En la mesa:** las seis jarras nuevas con 5 tratos (dos tratos y un supertrato) y la bávara con 7 tratos (un barril y dos jarras de gres, sin tocarse).
- **Brindis** con las cañas de Estrella y con los vasitos de Don Simón.
- **Pestaña Jarras:** las vistas previas de las nuevas salen con sus fotos.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: el mismo resultado en dos partidas seguidas. Ejecutado solo; con el ordenador cargado ya fallaba antes de esta versión.
  - Partida contra la IA: sin errores.
  - Modo historia: sin errores.
