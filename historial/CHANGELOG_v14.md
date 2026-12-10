# Club de Campo · v14 · Emblema de inicio, botellas nítidas por detrás, seis tapetes nuevos y cartas especiales en la colección

**Archivo:** `club_de_campo_v14.html` (un único HTML, unos 26,6 MB)
**Base:** v13

## 1. El emblema del Club al abrir la app
La pantalla de carga lleva ahora el emblema del Club, dibujado en vectorial, así que se ve nítido en cualquier pantalla:
- un escudo de oro con «C de C» sobre azul;
- dos cartas abiertas detrás, una de dorso azul y otra de dorso rojo;
- ramas de laurel, estrella arriba y una cinta roja con «MMXXVI».

Cómo se anima:
- Al abrir, el escudo entra con un pequeño rebote, las cartas se abren, el laurel aparece y luego el título.
- Mientras carga, un brillo recorre el escudo y la estrella late.
- Al terminar, el escudo crece con un destello dorado y se desvanece. Después sale la pantalla de entrada.

Se ve al menos 2,6 segundos desde que se abre la app. Si la carga tarda más, se queda hasta que termina.

## 2. Botellas: la etiqueta también por detrás
- Por detrás de cada botellín ya no sale la foto borrosa: sale la misma foto nítida, con la etiqueta. Al girarlo se ve igual de bien por los dos lados.
- Las normales de la superficie se calculan con la silueta de cada botella, así que el brillo del cristal es continuo y no se nota la unión entre las dos mitades.
- Las cañas de marca llevan también la etiqueta impresa por detrás.

## 3. Seis tapetes nuevos
Todos llevan las mismas marcas de la mesa (asientos de colores, zona de cada criatura, mazo, rueda y «Club de Campo»), cada uno a su estilo:

| Tapete | Cómo es | Se gana | Precio |
|---|---|---|---|
| Mantel de picnic | Cuadros rojos y blancos, trama de algodón, pliegues, migas y alguna hormiga | Juega 5 partidas | 200 🏅 |
| Dibujado en la mesa | Madera de pino con todo pintado a rotulador: trazos temblorosos, palotes, carita, tres en raya, corazón, estrellas, una jarrita y «¡Esa te la guardo!» | Cierra 20 tratos | 250 🏅 |
| El tapete del bar de siempre | Fieltro verde gastado con quemaduras de cigarro, colillas con ceniza, cercos de cañas y de café y manchas de humedad | Capítulo 2 | 300 🏅 |
| Edad Media | Terciopelo granate con celosía de flores de lis, cenefa de pergamino trenzada y escudo en el centro | Capítulo 4 | 400 🏅 |
| Neón del futuro | Rejilla hexagonal, pistas de circuito y anillos de neón cian y magenta | Gana 8 partidas a la IA | 500 🏅 |
| Tapete de fuego | Grietas de lava con núcleo incandescente, llamas en el borde y brasas | Gana 25 combates a la IA | 700 🏅 |

- El de neón y el de fuego brillan con luz propia. El de fuego, además, parpadea como una hoguera, también en el menú.
- Todos se pueden ver en la mesa con «Ver en 3D» antes de comprarlos.
- En la vista previa ya no sale «En uso» en el tapete que solo se está mirando.

## 4. Colección: superlegendarias, la supermegalegendaria y las cartas especiales

### Los 5 Jose son superlegendarios
Hasta ahora contaban como cartas raras: salían en uno de cada pocos sobres. Ahora son **Superlegendarias** (♛♛, en violeta):

| Dónde | Probabilidad |
|---|---|
| 4.ª carta del sobre | 0,5 % |
| 5.ª carta del sobre | 1,5 % |
| Cada carta de un sobre dorado | 8 % |

- Cuando sale una, el sobre la celebra como una legendaria, con el doble de chispas.
- En un mazo solo cabe una copia de cada una, como con las legendarias.
- La cabecera de la colección cuenta también las superlegendarias.

### Nueva pestaña «★ Especiales» en Colección y mazos
Lleva un contador: «Especiales 5/10». Dentro hay tres apartados:
- **Jose Escalera Real · Supermegalegendaria**, en un hueco aparte con marco de arcoíris animado. No sale en los sobres: solo aparece aquí si la invocas en una partida, después de reunir a los 5 Jose. Muestra la fecha en que la conseguiste.
- **Los 5 Jose · Superlegendarias**: los que te han salido en los sobres.
- **Cartas especiales del mazo**, que se ganan jugando:

| Carta | Cómo se gana |
|---|---|
| Cambio de Fase | Te tiene que tocar a ti en mitad de una partida |
| Directed by Robert B. Weide | Te tiene que tocar a ti (y se acaba la partida) |
| Carta Corrupta | Te tiene que llegar a la mano |
| Rueda de Elementos | Consultarla en una partida: tocarla en la mesa |

- **Cuándo cuentan.** Contra la IA solo cuentan las que te tocan a ti. En el modo de prueba, donde todos juegan en el mismo dispositivo, cuentan las de cualquier jugador.
- **El aviso.** Al conseguir una sale un aviso arriba, por ejemplo «★ Carta especial: Cambio de Fase ya está en tu colección», y queda anotado en el registro. Para Jose Escalera Real, el aviso lleva borde de arcoíris.
- **Las cartas.** Al tocar una carta conseguida se ve en grande con su fecha. Si aún no la tienes, se ve su silueta con cómo conseguirla.
- **Dónde se guarda.** Todo se guarda con tu cuenta.

## Pruebas hechas
- **Sintaxis:** sin errores.
- **Pantalla de inicio:** se ve el emblema y después el final con destello.
- **Botellas** de Estrella Galicia y Keler, de frente y por detrás (girando la vitrina).
- **Los seis tapetes** en la mesa:
  - el de neón brilla y el de fuego parpadea (su brillo cambia entre fotogramas);
  - al cerrar la vista previa vuelve el tapete que tenías.
- **Especiales:**
  - en una partida de prueba se ganan el Cambio de Fase, la Rueda de Elementos, la Carta Corrupta y Jose Escalera Real (con los 5 Jose en la mano);
  - las 4 se guardan y aparecen en la pestaña.
- **Sobre con superlegendaria forzada:** sale Jose Reflexivo como superlegendaria. En los Jose, el máximo en un mazo es 1.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: el mismo resultado en dos partidas seguidas.
  - Partida contra la IA: sin errores.
  - Modo historia: sin errores.
