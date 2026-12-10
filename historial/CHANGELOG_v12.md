# Club de Campo · v12 · Brindis épico, jarra bávara a escala, caras claras en las monedas, fichas concéntricas y títulos de la pandilla

**Archivo:** `club_de_campo_v12.html` (un único HTML, unos 26 MB)
**Base:** v11

## 1. Brindis: las jarras ya no se atraviesan
El choque se calcula con la forma real de cada jarra. El juego toma sus vértices y mide cuánto sobresale hacia el centro con la inclinación de ese instante. Cada jarra se coloca justo a esa distancia del plano del choque, así que se tocan por el borde y nunca se meten una en la otra. Vale para todas las jarras: caña, barro, copa de tinto, bávara y dorada.

La prueba mide, fotograma a fotograma, el hueco entre las dos jarras con su forma real:
- en el choque es de 8 mm;
- en ningún momento es negativo (nunca se solapan).

Ahora el brindis es más épico:

| Momento | Qué pasa |
|---|---|
| 0 – 0,55 s | Las dos jarras suben desde abajo, de frente a la cámara, con el asa hacia fuera y algo giradas |
| 0,55 – 0,8 s | Cogen impulso, se inclinan la una hacia la otra y aceleran |
| Choque | Chocan por el borde y hay medio segundo de cámara lenta: «chin-chin», destello dorado, onda de luz, chispas, temblor de cámara y luz cálida sobre la mesa |
| Salpicadura | Sale espuma y cerveza de todo el borde que choca, en abanico hacia arriba y hacia los lados. Con la copa de tinto, sale vino |
| Después | Las jarras rebotan y se quedan oscilando sin tocarse, la espuma rebosa por el borde y sale «¡SALUD!» en oro |
| Final | Las jarras se alzan hacia la cámara, como al beber, y se van |

- Mientras dura el brindis, los bordes de la pantalla se oscurecen (viñeta de cine) para centrar la mirada.
- La espuma ya no tiene brillo propio: la colorea la luz de la escena, y por eso el vino sale rojo y no rosado.

## 2. Jarra bávara a escala

| Ficha | Antes | Ahora |
|---|---|---|
| Jarra de gres (Trato) | Del mismo tamaño que el barril | Un 30 % más alta y algo más ancha |
| Barril (Supertrato, cada tres tratos) | Del mismo tamaño que la jarra | Un tercio más pequeño |

- Las jarras siguen sin tocarse entre ellas en la mesa.
- Las animaciones de ganar un trato y de convertir tres en barril respetan las nuevas proporciones.
- La vista previa de Premios ya sale con los nuevos tamaños.

## 3. Monedas de cara o cruz: caras que se reconocen
- **El retrato ya no es un relieve oscuro.** Es la foto pintada: un 60 % la foto real y un 40 % su luz en tono oro, con los niveles ajustados.
- **El relieve es muy suave.** Da volumen sin tapar los rasgos. El medallón sobresale como una cúpula, con la luz arriba a la izquierda.
- **El retrato ocupa más moneda.** El anillo azul es más fino y la cara pasa del 68 % al 75 % del radio.
- **El medallón tiene bisel de oro.** Proyecta sombra sobre el anillo, así que se ve por encima.
- La cruz y la moneda Ferlaner llevan el mismo diseño.

## 4. Fichas concéntricas
El círculo del logo no estaba en el centro de la imagen original:
- Su anillo dorado está centrado unos 3,5 px a la izquierda y 7 px más abajo del centro de la imagen de 512 px.
- Lo he medido ajustando un círculo a 720 puntos del borde dorado (error medio de 0,3 px).
- Ahora se recorta por ese centro real.

Resultado:
- El aro del logo y el canto de la moneda son concéntricos en todas las fichas, la Plata de ley incluida.
- En las acuñaciones antiguas el logo ya no va descentrado. Siguen teniendo el borde irregular de moneda sellada.
- En las vistas previas de Premios, el canto se dibuja alrededor de la moneda por igual. Antes estaba bajado unos píxeles para simular el grosor y parecía descentrado.

## 5. Títulos de los personajes
Ahora hay tres por personaje, como los escribisteis:
- **El primero** se gana al desbloquear al personaje. Es el de antes: quien ya lo tenía lo conserva.
- **El segundo** se gana con 1 victoria contra la IA jugando con ese personaje.
- **El tercero** se gana con 3 victorias contra la IA jugando con ese personaje.
- También se pueden comprar: 300, 450 y 600 🏅.
- Ese recuento se guarda con tu cuenta.

**Masculino o femenino.** En la pestaña Títulos de Premios hay un selector con tres opciones:
- **Como los escribió la pandilla:** cada título en su forma original.
- **Masculino:** «El…».
- **Femenino:** «La…».

La forma elegida se usa en todas partes: en tu perfil, bajo tu nombre en la partida y en los avisos de premio.

| Personaje | Título 1 (su sitio) | Título 2 | Título 3 |
|---|---|---|---|
| Naiara | La borracha del Bender | La Mamá pato | La Jefa |
| Guille | El monstruo del Kindin | Lokineh | El Potix |
| Román | El púgil del Camelot | El Ayudante | Manny manitas |
| Plaza | El adepto del Paki | Patriota | El Crack del futbolín |
| Alex | El niñito del Barvel | El Ebrio | El Perlita |
| Vir | La exclusiva del The Doctor | La del Desparpajo | La VIP |
| Zurdo | El que pincha en Berlín | El Polinizador | El viajero |
| Celes | El camarero del Peters | El del TDAH | El Coleccionista de monos |
| Sergy | El guitarrista de la imprenta | El del País Vasco | El Creativo |
| Lau | La habitual del Lucky | La Risueña | La Loca de los gatos |
| Beto | El productor del Cocoon Club | El de las ocurrencias | Don Beethoven |
| Jose | El pesado del Pippers | El gracioso | El Pescador Canario |
| Kike | El ingeniero Paniagua | El que las mata callando | El del Manolo 72 |
| Elvira | El surfero de La Latina | El Naturalista | El Garrapatero |
| Mario | El del Bar Caribe | El de los Gstar | Fucking Panza |
| Nacho | El famoso del Kandhavia | El Pacense | El Humilde |
| Lele | El que cierra Ambigú | El de las liadas | El Xulo |
| Fer | El partidazo de la Perla | El mozo rural | El del vozarrón |
| More | El de los bailoteos del Cotton | El desaparecido | El Alcalde |
| Lidia | La Historiadora del Centenera | La Amable | La Ávida Lectora |

**Criterios que he seguido:**
- Los títulos que empezaban por «del…», «de las…» o «de los…» llevan delante «El» o «La», según la forma elegida: «El del TDAH», «La del Desparpajo», «El de los Gstar».
- La primera letra va siempre en mayúscula. Lo demás está tal como lo escribiste, salvo:
  - «surfero» (escribiste «sufero»),
  - «País Vasco»,
  - «Lucky».
- Lidia: «el Amable» aparece como «La Amable», para que vaya con sus otros dos títulos. Con «Masculino» sale «El Amable».
- Las formas femeninas y masculinas que no venían en tu lista las he escrito yo:
  - la mayoría con el cambio normal (camarero / camarera, Alcalde / Alcaldesa, Mamá pato / Papá pato, Don / Doña Beethoven…);
  - los nombres propios no cambian (Lokineh, Patriota, Manny manitas, Fucking Panza);
  - las dos más dudosas: **«La monstrua del Kindin»** y **«La partidaza de la Perla»**. Si preferís otra forma, se cambia en una línea.

## 6. Otros arreglos
- Si sales de la partida mientras la IA está a mitad de su turno, la jugada que se queda a medias ya no deja un error en la consola.
- Las animaciones de las celebraciones que fallaban por dentro se cortaban sin decir nada. Ahora el error queda anotado en la consola.

## Pruebas hechas
- **Sintaxis:** sin errores.
- **Brindis** con caña, jarra bávara y copa de tinto:
  - el reloj de la animación se movió a mano en pasos de 1/30 s, para capturar instantes exactos;
  - el hueco entre las jarras se midió con su geometría real en 12 momentos, desde la subida hasta la salida.
- **Jarra bávara en la mesa:** 1 barril y 2 jarras de cerca, sin tocarse.
- **Monedas:** hoja con las 22 monedas y la tirada con la moneda de Laura.
- **Fichas:** hoja con las 6 vistas previas y las 6 acuñaciones en pilas 3D sobre la mesa.
- **Títulos:**
  - 60 títulos, de tres en tres por personaje;
  - las tres formas probadas;
  - 3 victorias con Sergy desbloquean su 2.º título (en la primera) y su 3.º (en la tercera), con su aviso de premio;
  - una derrota no suma;
  - el recuento queda guardado.
- **Regresiones:**
  - Habilidades y cartas: idénticas a la referencia.
  - Bot: el mismo resultado en dos partidas seguidas.
  - Partida contra la IA: sin errores.
  - Modo historia: sin errores.
