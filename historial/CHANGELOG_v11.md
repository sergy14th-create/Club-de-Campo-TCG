# Club de Campo · v11 · Fichas que encajan, monedas acuñadas en 3D, monedas esmaltadas, fundas a dos colores y celebraciones 3D

**Archivo:** `club_de_campo_v11.html` (un único HTML, unos 26 MB)
**Base:** v10

## Resumen

| Qué | Antes (v10) | Ahora (v11) |
|---|---|---|
| **Fichas Ferlaner** | La imagen era cuadrada: dentro de la moneda asomaba el fondo azul por las esquinas | Solo se usa el círculo del logo y llena la cara de la moneda. Pasa en todas: clásica, plata, antigua, peseta, precolombina y doblón |
| **Forma de las fichas** | Todas iguales, la misma moneda con otro color | Cada acuñación tiene su forma en 3D: canto biselado y, las antiguas, un contorno irregular de moneda sellada a martillo |
| **Relieve de las fichas** | Plano | Relieve sacado del propio dibujo, campo hundido bajo el logo y acuñación algo descentrada en las de martillo |
| **Monedas de cara o cruz** | Relieve con brillo blanco: costaba reconocer las caras | Retrato en relieve de oro sobre esmalte rojo, anillo de esmalte azul con letras de oro, gráfila de perlas y estrella roja |
| **Fundas** | Un solo color | Dos colores por diseño: azul para las cartas normales y rojo para las de Personaje, como el dorso Ferlaner de siempre |
| **Celebraciones** | Emojis y animaciones 2D | Animaciones 3D sobre la mesa, con física, luz y humo |

## 1. Fichas Ferlaner

### El logo encaja en el círculo
La imagen del logo es cuadrada, con fondo azul fuera del anillo dorado. Ahora se recorta justo por su anillo exterior y se estira a toda la cara de la moneda, así que no queda ninguna esquina azul. Vale para:
- las fichas 3D de la mesa (las 6 acuñaciones),
- las vistas previas de Premios,
- el cartel de «fichas Ferlaner» que sale al tocar una pila,
- el medallón de las fundas que llevan la ficha (bávara, cuero, holográfica).

### Cada acuñación tiene su forma en 3D

| Ficha | Forma | Canto | Relieve |
|---|---|---|---|
| Ferlaner clásica | La de siempre, redonda | Estriado dorado | Suave |
| Plata de ley | Redonda, con bisel | Plata con estriado | Logo en plata, bisel interior |
| Moneda antigua | Irregular (6 %) | Bronce liso, gastado | Pátina verde, arañazos, acuñación descentrada |
| Peseta rubia | Casi redonda (3 %) | Bronce de aluminio | Leyenda «CLUB DE CAMPO · UNA PESETA · 1966» y gráfila de perlas |
| Oro precolombino | Irregular (7,5 %) y gruesa | Oro con bisel ancho | Grecas escalonadas en relieve, logo hundido |
| Doblón de oro | Muy irregular (11 %), tipo macuquina | Oro con bisel ancho | Leyenda «HISPANIARVM REX · VIII», acuñación descentrada |

Cómo funciona por dentro:
- Las fichas irregulares se construyen como una pieza 3D extruida con bisel. El contorno sale de una suma de ondas con semilla fija, así que cada acuñación tiene siempre la misma forma.
- El dibujo de la cara sigue el mismo contorno que la pieza 3D.
- El relieve es un mapa de alturas sacado del propio dibujo (lo más claro queda más alto).
- El canto y el bisel llevan sombreado suave, así que el metal brilla redondeado y no a facetas.
- En la mesa siguen siendo una sola malla instanciada: el rendimiento no cambia.
- Al apilarlas, cada moneda va girada a su aire. Con las irregulares, las pilas quedan como montones de monedas antiguas de verdad.

## 2. Monedas de cara o cruz

Nuevo diseño en **azul, rojo y dorado**:
- **Cara:** tu retrato en relieve de oro sobre esmalte rojo. Alrededor, un anillo de esmalte azul vidriado con letras de oro en relieve, «· CLUB DE CAMPO · NOMBRE · MMXXVI ·». Abajo una estrella de esmalte rojo y, por fuera, un canto de oro con perlas.
- **Cruz:** el mismo anillo azul y el campo en esmalte rojo, con «CRUZ» en oro, laurel y dos estrellas.
- **Moneda Ferlaner:** el logo a todo color dentro del mismo anillo esmaltado.

**Por qué ahora se reconocen las caras:**
- Se ajustan los niveles de cada foto y se refuerza el contraste local, para que ojos, cejas, nariz y boca destaquen.
- El relieve sale de una versión suavizada de la foto. Así marca los volúmenes de la cara y no el ruido de la imagen.
- El tono va del granate oscuro (las sombras) al oro claro (las luces), con un brillo muy contenido. Ya no hay brillo blanco que borre la cara.
- El retrato se funde con el esmalte rojo hacia el borde, como un medallón.

**En la tirada**, la moneda que gira tiene grosor: entre cara y cruz hay un canto de oro y, al voltear, se ve de lado como una moneda de verdad.

## 3. Fundas a dos colores

Igual que el dorso Ferlaner (azul en las normales, rojo en las de Personaje), cada funda tiene ahora sus dos versiones y el juego usa la que toca en cada carta:

| Funda | Cartas normales | Cartas de Personaje |
|---|---|---|
| Escudo del Club | Azul marino, escudo con campo azul | Granate, escudo con campo granate |
| Noche en la terraza | Azul noche con guirnaldas | Burdeos con guirnaldas |
| Rombos bávaros | Rombos azules sobre blanco | Su contraria: rombos rojos sobre blanco |
| Atardecer | Hora azul | Puesta de sol |
| Cuero y oro | Piel azul marino | Piel granate |
| Holográfica | Lámina plateada con reflejos azules | Lámina dorada con reflejos rojos |
| Vuestros logos | Azul | Rojo |

- Las de Personaje llevan además «★ PERSONAJE ★» bajo el letrero.
- En Premios, la vista previa enseña las dos fundas juntas, la azul delante y la roja detrás.
- Los logos que mandéis más adelante salen también en los dos colores sin hacer nada más.

## 4. Celebraciones en 3D

Las cinco celebraciones pasan ahora **en la mesa**, delante de la cámara, con física y luz:

| Celebración | Qué pasa |
|---|---|
| **Confeti** | Dos cañones a los lados disparan cientos de papelitos de colores. Caen revoloteando y se quedan sobre la mesa. Luego llueve más desde arriba |
| **Fuegos artificiales** | Diez cohetes con estela: palmeras, anillos, sauces dorados, dobles y un gran final. Cada explosión ilumina la mesa y suena con un pequeño retardo, como de verdad |
| **Lluvia de Ferlaner** | Caen 85 fichas con la acuñación que tengas puesta. Giran, rebotan con su sonido y se quedan en la mesa |
| **Brindis** | Llegan dos jarras 3D (la jarra que tengas elegida). Chocan, saltan espuma y gotas de cerveza con destellos, y aparece «¡SALUD!» en letras de oro con volumen |
| **Traca** | Una ristra de 30 petardos rojos con mecha recorre la mesa. La chispa va prendiendo uno a uno, cada petardo explota con chispas, papelitos y humo, y todo acaba en un tracazo con fogonazo, onda, temblor de cámara y humo |

Además:
- Mientras dura la celebración se oculta tu mano, para que no la tape.
- **Al ganar**, primero se ve la celebración sobre la mesa y después el cartel de resultados. Un toque lo adelanta.
- **«▶ Ver» en Premios** aparta el menú para que veas la celebración sobre la mesa. Vuelve solo al acabar, o al tocar la pantalla.
- Las celebraciones van con su propio reloj, para no ir a cámara lenta en equipos lentos. En gama baja se lanzan menos partículas.
- Con «Reducir movimiento» activado en Ajustes se usa la celebración 2D de la v10.

## 5. Otros arreglos
- Si sales al menú mientras la IA está jugando su turno, su anotación en el registro ya no da error.
- Textos de Premios al día: cada funda dice sus dos colores y cada ficha su acuñación.

## Pruebas hechas
- **Sintaxis:** sin errores.
- **Fichas en 3D:** las 6 acuñaciones en pilas sobre la mesa, con captura de cada una. La geometría cambia bien y vuelve a la clásica sin errores.
- **Fundas en la mesa:** bávara y holográfica, con dorsos azules y rojos en las manos de los rivales y en el mazo.
- **Cara o cruz:** la moneda con grosor gira y muestra el resultado.
- **Celebraciones:** las 5 capturadas en tres momentos de cada animación. Al acabar no queda nada en la escena y la mano vuelve. La vista previa de Premios aparta el menú y lo devuelve. Al ganar contra la IA, el cartel sale después del brindis.
- **Premios** en PC y móvil: fundas, fichas y monedas.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: el mismo resultado en dos partidas seguidas.
  - Partida contra la IA: sin errores.
  - Modo historia: aparece un error, pero solo cuando la prueba fuerza el cierre de la partida a mitad del turno de la IA, y la v10 tiene lo mismo. Lo de la v11 ya está corregido arriba.
