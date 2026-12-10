# Club de Campo · v6 · Todas las cartas con su habilidad

**Archivo:** `club_de_campo_v6.html` (sigue siendo un único HTML, unos 25 MB, sin conexión)
**Base:** v5 · **Datos:** `club_de_campo_246_cartas_ordenadas_profesional.xlsx`

## Resumen

- **Primera ronda arreglada.** Nadie puede atacar hasta su segundo turno, empiece quien empiece.
- **Las 246 cartas del Excel están en el juego, y todas las que tienen habilidad o efecto funcionan en la mesa.** Son 81 criaturas con habilidad, 49 hechizos, 26 instantáneas distintas (30 en el mazo) y 31 objetos. Cada una hace lo que dice su texto, y los textos, puntos y números de carta salen del Excel.
- **Reglas de uso:**
  - Las criaturas usan su habilidad 1 vez por partida.
  - Las legendarias la usan sin límite (una vez por turno).
  - Las instantáneas tienen un solo uso.
  - Los hechizos solo se lanzan en tu turno.
- **Animaciones para cada efecto.**
  - Hay 22 efectos nuevos: explosión con onda y humo, humo, luz sagrada, maldición, nube vírica, llamas, agua, escudo, confeti, monedas, reloj, notas musicales, captura, cartas volando, intercambio, apocalipsis y más.
  - Las tiradas de moneda, dado y dado especial son animadas.
  - Hay 4 sonidos nuevos (explosión, siseo, coro, maldición).
- **Cementerio con cartas sucias y gastadas.** Se ven así en la mesa 3D y en el nuevo visor «Ver el cementerio».

## 1. Primera ronda: nadie ataca hasta su segundo turno

El jugador que empieza sale a suertes, pero la ronda se contaba siempre desde el Jugador 1. Si empezaba, por ejemplo, el Jugador 3, la ronda pasaba a ser la 2 en cuanto le tocaba al Jugador 1. Así, los jugadores que venían detrás estaban aún en su primer turno y ya podían atacar.

Ahora la ronda cambia cuando el turno vuelve a **quien empezó**. Toda la primera vuelta es tregua para todos.

- Comprobado empezando en el Jugador 3: los turnos 3 → 4 → 1 → 2 son todos ronda 1 con tregua, y al volver al 3 empieza la ronda 2.
- También funciona con turnos extra, turnos perdidos, cambio de sentido (Catapulta) y cambio de sitio (Teletransportación, Jugar al intercambio).
- Las partidas guardadas con la v5 se abren y siguen bien.

## 2. Cómo se usan las habilidades

| Carta | Cuándo | Cuántas veces |
|---|---|---|
| **Criatura** | Según la carta: botón en tu turno, botón en el combate, automática, al entrar en juego, al morir o siempre activa | **1 vez por partida.** El uso queda marcado en la carta: si vuelve a la mano, la capturan o resucita, no se recarga |
| **Legendaria** (y los Jose) | Igual | **Sin límite**, como mucho una vez por turno |
| **Hechizo** | **Solo en tu turno**, después de robar y nunca durante un combate. Siguen los límites de la v5: 1 por turno en fases I y II y 2 en la fase III | Un uso: va al cementerio. Charry Blinders y Recaída se quedan encima de la criatura |
| **Instantánea** | En cualquier momento, también en el turno de otro (botón ⚡) y en los combates | **Un uso** |
| **Objeto** | En tu Preparación, uno por turno | Mientras siga equipado |

- Las habilidades **siempre activas** (bonus por Personaje, dobles tipos, contadores, inmunidades) no gastan nada. Se ven en el poder real de la criatura.
- Si un hechizo o una instantánea **no puede hacer nada**, no se gasta y vuelve a la mano. Pasa, por ejemplo, con Vendemotos sin criatura en juego o con una Pokéball sin criaturas que capturar.

**Dónde está cada cosa en la mesa**

- **Barra de acciones:** botón ⭐ con el nombre de la habilidad (por ejemplo «⭐ Tirar 3 monedas»). Solo aparece cuando se puede usar.
- **Botones para librarse:** «🎩 Librarse (2 tratos)», «🔥 Librarse de Recaída», «🥔 Rular la patata» y «🚓 ¡Pasa la policía!» salen cuando tocan.
- **Ventana de combate «Mano a mano»:**
  - Cada criatura muestra su poder real, su tipo, cuándo se usa su habilidad, el texto y el botón.
  - Debajo salen las instantáneas de combate de **todos** los jugadores (Policía Salmantina, Va a ser que no, Pokéball…).
  - Si el defensor es El Ahijado, aparece el botón del chiste malo.
- **Panel de cada jugador:**
  - Poder real de su criatura, con objetos y pasivas.
  - Iconos de estado: 🎩 Charry, 🔥 Recaída, 🦩 maldito, 🥔 patata, 🛡️ intocable, 🧲 de vacaciones, ♨️ llamas, ⏭️ turnos perdidos, 🇺🇳 sin objetos, ♾️ habilidad sin límites.
  - Botón **⚡** para que ese jugador lance una instantánea aunque no sea su turno.
- **Retos sociales** (miradas, pulsos, insultos, chistes, edades, idiomas, canciones…): la app los presenta en una ventana y la mesa marca el resultado con un botón.
- **Tiradas:** la moneda, el dado y el dado especial (+/−) se tiran en pantalla. El resultado sale de la semilla de la partida, así que al guardar y continuar la partida sigue igual.

## 3. Animaciones

Cada efecto tiene su animación sobre la carta o el asiento afectado. Algunos ejemplos:

| Efecto | Animación |
|---|---|
| Patata caliente, Osmane con 5–6, Guti Hulk, Día del juicio final | **Explosión:** destello, chispas, onda en el suelo, cascotes y humo que sube, con vibración y sonido de explosión |
| Bomba de Humo, Liada, Español de Baja, La locomotora | Humo gris que se expande, con siseo |
| Doflamingo, Charry Blinders, Necroporra, Plutón, La Penúltima | Maldición: círculo violeta y partículas que caen |
| Agua Charra, Domingo de Resurrección, Ignacio | Luz sagrada: haz vertical y destellos, con coro |
| ¿COVID? | Nube vírica verde |
| Las llamas del pecado, Recaída, Patata caliente al pasar | Llamas |
| Premios, Necroporra acertada, Florentino | Lluvia de monedas |
| Pokéball, Pepinoball y Ferlanerball | Dado, después captura: anillo que se cierra o se rompe |
| Robos de cartas | Cartas que vuelan de un asiento a otro |
| Intercambios (Identidad, Chaquetero, Trueque…) | Dos estelas cruzadas |
| Teletransportación, Imán, Irresponsabilidad | Círculo mágico |
| Fuera de juego, Ve al psicólogo, Catapulta, Señores del Tiempo | Reloj |
| La Tuna, Romancero | Notas musicales |
| Juglandrews, Barvel, OktoberFer | Burbujas |
| Escudos, inmunidades, Pacto, Dupla | Escudo |

Además, todo hechizo e instantánea sale volando de la mano al centro de la mesa al lanzarse. Los efectos usan el mismo sistema de partículas que la v5, con sus límites para móvil.

## 4. Cementerio: cartas sucias y gastadas

Las cartas que mueren van al cementerio **envejecidas**. Llevan color apagado y tostado, bordes sobados, grano de suciedad, mugre en el borde de abajo, manchas de café con cerco, salpicaduras de barro, arañazos, una o dos dobleces y una esquina doblada.

- La suciedad depende de cada carta: la misma carta siempre se ve igual.
- En la mesa 3D se ve así la carta de arriba del cementerio.
- **Nuevo:** en el menú «Más» está «Ver el cementerio (n)», con todas las cartas muertas, la última primero.
- Las texturas gastadas se guardan en una caché de 24 y se liberan solas, para no gastar memoria en móvil.

## 5. Otros cambios

- **Los puntos de los objetos se calculan en vivo.** Si un objeto se anula (Digineta), cambia de dueño (Trueque, Jugar al intercambio) o se pierde, el poder se actualiza solo. Las partidas guardadas con la v5 se convierten al abrirlas.
- **Nombres corregidos según el Excel:**
  - Irresponsabilidad responsable (antes «Irrespabilidad»), Majquitos, Viryeñía nabad, Los Betottubbies, Lídionatón III, Alexotíphorus Columbus y Payo Guirí Ratero.
  - Neo Nàjerayx, ¡FUUUU-SIIIIONNN!, Leche de Mípalo, Betícardias y Los niñitos de Mutxamel.
- **Cambio de Elemento:** en el Excel, los símbolos ☠, 🌪 y ☘ de las cartas 150 a 152 no casaban con el orden del juego. Se han asignado por símbolo:
  - ☠ → Oscuridad (carta 150).
  - 🌪 → Fuego (carta 151).
  - ☘ → Planta (carta 152).
- **Leche de Mípalo** ya no resta 1. El Excel no le da puntos: solo impide atacar.

## 6. Suposiciones (cámbialas si no te cuadran)

1. **Las legendarias usan la habilidad como mucho una vez por turno.** «Todas las veces que quieran» sin tope permitiría bucles como robar todo el cementerio con Plutón. Para quitar el tope: `LEG_UNA_VEZ_POR_TURNO = false` en el módulo `v6_base.js`.
2. **El uso de una criatura normal es de la carta.** Si vuelve a la mano o resucita, sigue gastado. («Una sola vez en toda la partida».)
3. **Las habilidades que son una propiedad de la carta son pasivas y no gastan uso:** dobles tipos, bonus por Personaje, contadores (Viryeñía, Neo, Columbus, Padre Fundador) e inmunidades.
4. **Guti Hulk** es un botón de tu turno, porque el texto no dice cuándo entra en acción.
5. **Vidente de confianza:** si adivina el número, su poder pasa a ser 5 en ese combate.
6. **Recaída:** si atacan a la criatura, pierde sin combatir. **Charry Blinders:** si la atacan está indefensa, y el atacante roba una ficha Ferlaner, como en un ataque directo.
7. **Neurodivergencia** se lanza en tu turno, porque los hechizos solo van en tu turno. Mira si te han quitado un Lugar, Personaje o Elemento desde tu último turno.
8. **Liada** se lanza antes y desbarata el próximo ataque del rival elegido.
9. **El Mesuten:** «desviar el ataque» se ha hecho como anularlo, sin pasarlo a otro jugador. Celestino Doflamingo sí lo pasa a otro, porque su texto lo dice.
10. **Bimbas y Lolas** pregunta cuántas chicas están jugando. **Incombustible** usa el mes del dispositivo.
11. **Los retos sociales** los resuelve la mesa: la app se fía del botón que se pulse.
12. **OktoberFer, La Nacheta, Diablo PidePitis y Alvarito** no cambian nada en las reglas, porque su texto no lo pide. Tienen su animación o su reto.
13. **¡A sus órdenes!** (carta 134) no existía en el juego. Ocupa el hueco del antiguo hechizo «Humor negro», con su ilustración, hasta que tenga la suya. La instantánea Humor Negro (165) sigue igual.
14. **Jose Escalera Real** (carta 55) no es una carta del mazo. Sale al reunir los 5 Jose, como en la v5, con fuerza 20.


## 7. Tabla carta a carta

Las cartas salen ordenadas por su número del Excel. La columna **Efecto** es el texto del Excel resumido. La columna **En la app** solo aparece rellena cuando hay algo que contar: una pregunta que hace la app, un reto social o una interpretación.


### 7.1 Criaturas con habilidad (81)

| Nº | Carta | Cuándo | Usos | Efecto (Excel) | En la app | Animación |
|---:|---|---|---|---|---|---|
| 0 | **Doña Nájera del Tejado** | Al entrar en juego | — | Cuando Doña Nájera del Tejado entra en juego, todas las cartas ☠ sobre la mesa, son inmediatamente destruidas. | Destruye las criaturas ☠ (Oscuridad) que haya en la mesa al entrar. | luz sagrada, agua |
| 1 | **Diablo PidePitis** | Botón en tu turno | 1 por partida | Cuando uses esta habilidad podrás pedir un piti a quién tú quieras y te lo tendrán que dar. Sí o sí. | Reto social: el rival elegido te da un piti. No cambia nada en la mesa. | humo |
| 2 | **Nair LeBlanc** | Botón en el combate (atacando) | 1 por partida | Tira una moneda al aire 3 veces. Por cada cara que salga, esta carta hace +1 punto de daño más. |  | monedas |
| 3 | **El Sabor de la Vida** | Botón en el combate (atacando) | 1 por partida | Si entras en un combate y la carta del rival es también del tipo ☠, ya le puedes ir comentando que la cambie por otra. Más le vale tener más. |  | humo |
| 4 | **Romancero Gitano** | Botón en el combate (defendiendo) | 1 por partida | Puedes anular el ataque recibido por cualquier rival. |  | notas musicales, escudo |
| 5 | **Super Saiyajin 3 Beto** | Siempre activa | — | En caso de empate, aunque la criatura rival tenga un elemento desfavorable contra ti, con esta habilidad, eres tú quien tiene ventaja. |  | cifra en el combate |
| 11 | **Habitante Pacense** | Siempre activa | — | Por cada carta que haya en la mesa que coincida con su tipo 💧, sus estadísticas aumentan en +1. |  | cifra en el combate |
| 12 | **Ignacio VI de Extremadura** | Botón en el combate (atacando) | 1 por partida | Si consigues que algún jugador te tire la caña o te halague, tu ataque con Ignacio IV de Extremadura podrá hacer el doble de daño. |  | luz sagrada |
| 13 | **Harry Pottix** | Botón en el combate (atacando) | 1 por partida | Si estás atacando con Harry Pottix a un rival que ayer bebió algo de alcohol, por poco que fuese, esta carta le hará el doble de daño. |  | círculo mágico |
| 15 | **Señores del Tiempo** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Usa 1 turno más mientras esta carta esté en juego. Si tu personaje principal es un Álex o un Sergy, el poder de esta criatura aumenta en +1. | Al terminar tu turno juegas uno extra (una vez por turno, no se encadenan). | reloj |
| 16 | **Neo Nàjerayx** ♛ | Siempre activa | — | Por cada una de las cartas que te descartes de tu mano, esta carta obtiene +1 punto de poder. | Suma +1 por cada carta que descartas de tu mano mientras está en juego. | cifra en el combate |
| 17 | **OktoberFer** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Zum Ruhm aller hier Anwesenden wird der Country Club gegründet. Lasst uns bei einem guten Getränk feiern. Prost! | Brindis general con su animación; sin efecto en las reglas (el texto no lo pide). | confeti, burbujas |
| 20 | **El Duendecillo del Barvel** | En tu turno o en combate | 1 por partida | Si estás jugando mientras te bebes una señora copa, suma +2 a esta criatura. Si es una cerveza, súmate +1. Si estás colgado y vas a dos manos, +3… | La app pregunta qué estás bebiendo (copa +2, cerveza +1, a dos manos +3). | burbujas |
| 22 | **La mirada letal** | Botón en el combate (defendiendo) | 1 por partida | Si te atacan, usa esta habilidad y el ganador se decidirá con una guerra de miradas. El que parpadea antes pierde. |  | maldición |
| 23 | **La Ferfección** | Botón en tu turno | 1 por partida | Eres jodidamente bello. Todos desean ser como tú. Toda criatura en juego adquiere tu poder de 1 hasta que decidas atacar. | Mientras no ataque, todas las criaturas en juego valen 1. En cuanto La Ferfección ataca, todo vuelve a su valor. | luz sagrada |
| 25 | **La Nacheta** | Sin efecto de reglas | — | Creo que no hace falta entrar mucho en detalle. | Sin efecto de reglas, tal cual dice la carta. | — |
| 26 | **La Lela** | Siempre activa | — | Si estás jugando con Lele como Personaje, La Lela entra en estado de gracia y a su puntuación se le suman +4 puntos. |  | cifra en el combate |
| 27 | **Plutón, Dios del Inframundo** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Como rey de los muertos que eres, en cada turno, podrás coger una carta aleatoria del cementerio y llevártela a tu mano. | Una carta al azar del cementerio a tu mano, una vez por turno. | maldición |
| 30 | **Alexotíphorus Columbus** | Siempre activa | — | Puedes usar fichas-trato para subir la fuerza de Alexotíphorus Columbus. Por cada ficha que tengas, esta carta adquiere +1 punto. | Cuenta las fichas de trato que tienes en cada momento. | cifra en el combate |
| 31 | **Mr. Fanso Green** | Botón en el combate (defendiendo) | 1 por partida | ¿Eres de la vieja escuela? Si eres más viejo que tu rival, Mr. Fanso no puede ser derrotado. |  | escudo |
| 33 | **Dupla sobre ruedas** | Botón en tu turno | 1 por partida | ¿Se ceban mucho contigo? Usa esta habilidad cuando estés cansado de recibir ataques rivales. Nadie podrá tocarte un pelo durante una ronda. |  | escudo |
| 40 | **El Mesuten** | Botón en el combate (defendiendo) | 1 por partida | Si te están atacando, puedes desviar el ataque del rival si le ganas en un pulso. | La mesa dice quién gana el pulso. Si gana El Mesuten, el ataque se desvía y no le hace nada (no se redirige a otro jugador). | impacto |
| 43 | **La locomotora de España** | Botón en el combate (defendiendo) | 1 por partida | Para ser tan xulo como yo, hay que sacarse la licencia de maquinista. Si tu rival no logra cantar una canción relacionada con trenes, su ataque no… |  | humo |
| 46 | **Florentino Paniagua** | Botón en el combate | 1 por partida | Por cada bizum de 1€ que hagas al rival, súmate punto por punto, el poder de la criatura que tenga en juego. | Indicas cuántos bizums; suma como mucho el poder de la criatura rival. | monedas |
| 47 | **Alberto Díaz de Vivar** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Conquista el territorio de un rival. Elige un lugar activo de un rival, quítaselo y colócalo ahora como tu lugar activo, es para ti. | Una vez por turno; necesita que algún rival tenga un Lugar activo. | cartas volando |
| 50 | **Jose Nostálgico** 🃏 | Al reunir los 5 Jose | — | Si consigues reunir las cinco Criatura Particular - Jose que hay en el juego, sacrifícalas para desatar al Jose Escalera Real y haz con él lo que te… | Con los 5 Jose, el botón «Invocar» (de la v5) los sacrifica y pone a Jose Escalera Real (fuerza 20) en tu Puesto. | invocación arcoíris (v5) |
| 51 | **Jose Reflexivo** 🃏 | Al reunir los 5 Jose | — | Si consigues reunir las cinco Criatura Particular - Jose que hay en el juego, sacrifícalas para desatar al Jose Escalera Real y haz con él lo que te… | Con los 5 Jose, el botón «Invocar» (de la v5) los sacrifica y pone a Jose Escalera Real (fuerza 20) en tu Puesto. | invocación arcoíris (v5) |
| 52 | **Jose Irascible** 🃏 | Al reunir los 5 Jose | — | Si consigues reunir las cinco Criatura Particular - Jose que hay en el juego, sacrifícalas para desatar al Jose Escalera Real y haz con él lo que te… | Con los 5 Jose, el botón «Invocar» (de la v5) los sacrifica y pone a Jose Escalera Real (fuerza 20) en tu Puesto. | invocación arcoíris (v5) |
| 53 | **Jose Chistoso** 🃏 | Al reunir los 5 Jose | — | Si consigues reunir las cinco Criatura Particular - Jose que hay en el juego, sacrifícalas para desatar al Jose Escalera Real y haz con él lo que te… | Con los 5 Jose, el botón «Invocar» (de la v5) los sacrifica y pone a Jose Escalera Real (fuerza 20) en tu Puesto. | invocación arcoíris (v5) |
| 54 | **Jose Romántico** 🃏 | Al reunir los 5 Jose | — | Si consigues reunir las cinco Criatura Particular - Jose que hay en el juego, sacrifícalas para desatar al Jose Escalera Real y haz con él lo que te… | Con los 5 Jose, el botón «Invocar» (de la v5) los sacrifica y pone a Jose Escalera Real (fuerza 20) en tu Puesto. | invocación arcoíris (v5) |
| 58 | **Nachetilla del Toboso** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Pon en tu mano la última carta en llegar al cementerio (1 uso). Si juegas con Nacho de personaje, roba las últimas dos. | Un solo uso aunque sea legendaria, como dice el texto. | maldición |
| 69 | **Los Betottubbies** | Al morir | — | Si matan esta carta, no te preocupes. Por lo bien que lo has hecho, roba dos cartas. |  | confeti |
| 75 | **Regidor de Ledesma** | Botón en el combate | 1 por partida | Durante un combate, pide a los demás que voten a favor de ti o en contra (a favor del rival). El que sea derrotado democráticamente tendrá que… |  | círculo mágico |
| 76 | **Lídionatón III** | Siempre activa | — | Por cada criatura en juego que sea del tipo 💧 o ☠, Lidionatón III, sube sus estadísticas en +1 punto. |  | cifra en el combate |
| 77 | **Patrón electo de la Noche** ♛ | Siempre activa | — | Te tienes ganado a todos... O a casi todos. Mientras estés jugando esta carta sólo podrán hacerte daño criaturas del tipo ☠ o ♛. |  | escudo |
| 84 | **Viryeñía nabad** | Siempre activa | — | Por cada trato que consigas con otro jugador, ya sea en tu turno, o en el suyo, esta carta suma +1 punto (1 trato cada vez). | Suma +1 por cada trato cerrado mientras está en juego. | cifra en el combate |
| 85 | **Plaza Menor** | Siempre activa | — | Si juegas con uno de los Plazas como Personaje, duplica el poder de esta carta. Si la criatura Plaza Mayor está en juego o en tu mano (muéstrala),… |  | cifra en el combate |
| 86 | **Plaza Mayor** | Siempre activa | — | Si juegas con uno de los Plazas como Personaje, duplica el poder de esta carta. Si la criatura Plaza Menor está en juego o en tu mano (muéstrala),… |  | cifra en el combate |
| 87 | **Betinho Redentor** | Siempre activa | — | Si tu Personaje es Beto, cuando entres en combate cualquier criatura rival, los objetos que tenga equipados también le suman o restan a tu Betinho… | Los objetos de la criatura rival cuentan también para Betinho. | cifra en el combate |
| 92 | **El Zurdo** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Tira una moneda 3 veces al aire. Esta criatura suma +1 por cada cruz que salga. Si no sale ninguna cruz, ningún rival podrá atacarte en esta ronda. | +1 por cada cruz; con 0 cruces, escudo: nadie te ataca esta ronda. | monedas, escudo |
| 93 | **La loca de los gatos** | Botón en el combate (defendiendo) | 1 por partida | Sencillo. Si tienes alguna mascota, el rival tendrá que decir su/s nombre/s. Si no se los sabe, esta carta no puede recibir daño. |  | escudo |
| 94 | **Elvira, el Gris** ♛ | Siempre activa | — | Las criaturas ☘ no hacen daño a esta carta. Además, si tu personaje activo es Elvira, suma +2 puntos a esta criatura. |  | escudo |
| 96 | **Motumbo** | Botón en el combate | 1 por partida | El tamaño importa. Saca la lengua. Si tienes la lengua más larga que tu oponente, esta carta vale el doble. |  | corazones |
| 97 | **Sir Baden Powell** | Siempre activa | — | Si juegas con un Personaje que sea Naiara o Laura, est carta suma +1 punto. |  | cifra en el combate |
| 101 | **El Ahijado** | Debilidad (la usa el rival) | — | El Ahijado es vulnerable a las tontadas. Si durante el combate te hacen reír con un chiste malo, esta carta pasa a ser un 1. | En la ventana de combate el rival tiene el botón «🤡 Contar un chiste malo»; si la mesa dice que se ha reído, El Ahijado vale 1. | confeti |
| 102 | **El futuro suegro** | Botón en el combate (atacando) | 1 por partida | Si el rival al que atacas es hombre, la habilidad que posea su criatura en juego queda completamente inutilizada. |  | maldición |
| 103 | **Osmane y sus Secuaces** | Botón en tu turno | 1 por partida | Tira el dado. El número resultante será la cantidad de secuaces que Osamane tendrá a su cargo y la nueva puntuación de esta carta. Pero cuidado, si… | Dado: el resultado es su nuevo poder; con 5 o 6 se destruye. | explosión, confeti |
| 106 | **El malote de tu clase** | Botón en el combate (atacando) | 1 por partida | Cuando te metas en una pelea, si sabes más insultos que tú rival (por turnos), su criatura regresa a su mano y quedará expuesto a tu ataque. |  | impacto |
| 110 | **Payo Guirí Ratero** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Puedes robar una carta a cada uno de tus rivales hasta quedarte seco. Por cada carta que robes, esta criatura se resta -1 punto. | Robas una carta al azar a cada rival que tenga mano; −1 por carta robada. | cartas volando |
| 111 | **Las Supernenas** ♛ | Botón en tu turno | Ilimitada · 1 por turno | Saca esta carta y tira el dado 3 veces. Si sale un 3 en alguna tirada, el valor de X será 9. Si no hay suerte, tira otra vez el dado. Ese será el… | El nuevo valor de X se queda fijo mientras siga en juego. | confeti |
| 114 | **Ghost Driver** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☠ o 🌪, y vale un punto menos frente a los tipo ☼ o 💧. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 115 | **Alvarito A.S. Latina** | Al morir | — | Si te matan, el rival tendrá que dedicarte un leve pareado. No te beneficia en absoluto, pero al menos lo molestas un poco. | Al morir, la app pide el pareado al que lo ha matado. No cambia nada en la mesa. | notas musicales |
| 116 | **Guerrera Animalista** | Siempre activa | — | Frente a criaturas de tipo ☠, esta carta no sufre ningún tipo de daño. |  | escudo |
| 118 | **Vidente de confianza** | Botón en el combate (atacando) | 1 por partida | Haz que tu rival apunte un número del 1 al 10. Si eres capaz de adivinarlo, esta criatura hace 5 puntos de daño. | Si lo adivina, su poder pasa a ser 5 en ese combate. | círculo mágico |
| 120 | **Femme Fatale** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☠ o ☼, y vale un punto menos frente a los tipo ☘ o 💧. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 124 | **La chica del fuego** | Botón en el combate (atacando) | 1 por partida | Si te descartas de 2 cartas, esta criatura hace 2 puntos más de daño. |  | llamas |
| 127 | **Sir Agustiner Von Hofbräuhaus** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas 💧 o 🌪, y vale un punto menos frente a los tipo ☘ o ☠. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 131 | **Guti Hulk** | Botón en tu turno | 1 por partida | Cuando el adorable Guti Hulk entra en acción, todas las cartas sobre la mesa que tengan un valor de 1 son destruidas. | Botón de tu turno (el texto no dice cuándo). Destruye las criaturas y los objetos de valor 1 de toda la mesa, salvo él mismo. | impacto, explosión |
| 132 | **El Quebrantatímpanos** | Botón en el combate (atacando) | 1 por partida | Elige un rival no involucrado en este combate. Tendrá que poner la última canción de su Spotify. Si la reconoces antes que tu rival (nombre o… |  | notas musicales |
| 133 | **El Perlita** ♛ | Siempre activa | — | Esta carta suma +1 si se enfrenta en combate a otra criatura legendaria. Además, si tu personaje activo es Álex, el poder aumenta en otro +1. |  | cifra en el combate |
| 146 | **Celestino Doflamingo** ♛ | Automática | — | Siempre que te ataquen, tira el dado especial. Si sacas un “+”, podrás desviar el golpe a otro adversario. El objeto Doflamingo no le afecta. | Se activa sola al recibir un ataque. Con «+» eliges a quién se desvía. Quien la tiene en juego puede lanzar hechizos aunque le hayan dado el objeto Doflamingo. | intercambio |
| 166 | **El hombre bursátil** | Al morir | — | Incluso si matan al Hombre bursátil, la banca se queda con todo. Roba del rival que te ha tacado, el objeto visible que más te guste. | Al morir eliges un objeto visible del que lo ha matado y te lo quedas. | cartas volando |
| 170 | **Padre Fundador** ♛ | Siempre activa | — | Por cada ficha Ferlaner que tengas en tu poder, el Padre Fundador se suma +1 punto de poder. |  | cifra en el combate |
| 172 | **Mario Atom** ♛ | Automática | — | Si la partida se te está haciendo un poco cuesta arriba... A Mario Atom también. Roba dos cartas cada vez que ataques con esta criatura, a ver si… | Roba 2 cartas cada vez que declara un ataque. | confeti |
| 174 | **Español de Baja** ♛ | Botón en el combate | Ilimitada · 1 por turno | Puedes saltarte un enfrentamiento si sacas un “+” en los dados especiales. Si tu personaje principal es Lele, el poder de esta carta aumenta en +4. |  | humo |
| 176 | **Marine Nacional** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☼ o 🌪, y vale un punto menos frente a los tipo 💧 o ☠. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 177 | **Batanas 300** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas 🌪 o ☘, y vale un punto menos frente a los tipo ☼ o ☠. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 183 | **Elías** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☘ o ☼, y vale un punto menos frente a los tipo 💧 o 🌪. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 184 | **Desokupador** | Siempre activa | — | Si derrotas a una criatura rival en tu primer combate, elimina también su Lugar activo. | Solo en el primer combate que gana. | impacto |
| 185 | **Imperio Bompiani D'Ancora** ♛ | Botón en el combate (defendiendo) | Ilimitada · 1 por turno | Si hablas más idiomas que tu rival, podrás evitar cualquier ataque. Pero habrá que verlo. Si tu personaje es Beto, el poder de esta carta aumenta en… |  | escudo |
| 188 | **Alba Caves** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☠ o 💧, y vale un punto menos frente a los tipo ☼ o ☘. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 190 | **Incombustible señor de la noche** ♛ | Botón en el combate | Ilimitada · 1 por turno | En Julio y Agosto esta criatura suma +2 puntos. En Enero y Febrero, -2 puntos. El resto del año, tira una moneda y obtén ±1 en función de si… | Usa el mes del dispositivo. Julio/agosto +2 y enero/febrero −2 siempre activos; el resto del año, botón de cara o cruz en el combate. | monedas, humo |
| 194 | **El Pinto y el Loco** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☼ o 💧, y vale un punto menos frente a los tipo ☘ o 🌪. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 198 | **Cazabichos R0vazzz** | Siempre activa | — | Si fallas al usar una carta de Pokéball o Pepinoball, y tu Cazabichos R0vazzz está en juego, podrás tener otro intento de captura. | Si falla la Pokéball o la Pepinoball, la app ofrece un segundo intento. | captura |
| 200 | **Javihg** | Siempre activa | — | Esta criatura suma +1 punto si el juego está en FASE 2, y +2 puntos si está en la FASE 3. |  | cifra en el combate |
| 202 | **AristoClaudio** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas ☘ o ☠, y vale un punto menos frente a los tipo 🌪 o ☼. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 203 | **Oleada de monstruos** | Siempre activa | — | Al ser de doble tipo, esta carta suma un punto al luchar frente a criaturas 💧 o ☘, y vale un punto menos frente a los tipo ☠ o 🌪. | Doble tipo: +1 o −1 automático según el tipo de la criatura rival. | cifra en el combate |
| 224 | **Majquitos** | Al morir | 1 por partida | Si te derrotan en un combate, pero tienes un Fer o un Kike como Personaje, esta criatura se mantendrá en juego una vez más, hasta volver a ser… | Con Fer o Kike de Personaje, la primera vez que lo matan se queda en juego. | escudo |
| 231 | **Santo Ramón del Vaticano** ♛ | Siempre activa | — | Teniendo en juego a Santo Ramón del Vaticano, nadie podrá hacerte daño, a no ser que el Personaje activo del rival tenga más edad que el tuyo. | La app pregunta una vez qué Personaje tiene más edad y lo recuerda toda la partida. | escudo |
| 234 | **Miguel Mola Mucho** | Botón en el combate (defendiendo) | 1 por partida | Veamos si tu tival mola tanto como tú. Si no es capaz de derrotarte “haciéndote un porro”, le hará 1 punto menos de daño a tu Miguel molón. |  | humo |
| 241 | **Ruben, the Monster Fishing** | Siempre activa | — | Si usas un Pokéball o una Pepinoball teniendo esta carta en juego, podrás tener un segundo intento de lanzamiento. | Si falla la Pokéball o la Pepinoball, la app ofrece un segundo intento. | captura |

♛ = legendaria · 🃏 = Jose


### 7.2 Hechizos (49): solo en tu turno, después de robar

| Nº | Carta | Efecto (Excel) | En la app | Animación |
|---:|---|---|---|---|
| 7 | **Pacto de Intereses** | Elige a cualquier jugador para que durante los próximos 2 turnos no pueda atacarte. | El rival elegido no puede atacarte en sus 2 próximos turnos. | escudo |
| 10 | **Bomba de Humo** | Elige una criatura que esté en juego. Esa carta regresa inmediatamente a las manos de su jugador. |  | humo |
| 14 | **Vendemotos** | Tira una moneda. Si cae cara, tu poder se duplica, si cae cruz, se reduce a la mitad. | El cambio de poder dura mientras la criatura siga en juego (la mitad redondea hacia abajo). | moneda |
| 18 | **Espero que vengáis** | Róbale dos cartas al rival que tú elijas. Sin mirarlas, al azar. |  | cartas volando |
| 19 | **Amores que matan** | Intercambia las cartas que queden en tu mano (mínimo tiene que quedar 1) con la persona que más cartas tenga en la suya. | Si hay empate en número de cartas, eliges con quién. | intercambio |
| 24 | **La búsqueda del Doble** | Con este hechizo podrás copiar los puntos o la habilidad de cualquier criatura que esté en la pila de descartes. Sois casi igualitos. | Eliges una criatura del cementerio y copias sus puntos o su habilidad. | círculo mágico |
| 28 | **Premios Club de Campo** | Como este año has triunfado en los premios más importantes del año y no quedan más medallas, tómate la licencia de llevarte un par de fichas Ferlaner. | Las 2 fichas salen de la banca. | monedas, confeti |
| 41 | **Día del juicio final** | Todas las cartas que se encuentren en juego o encima de la mesa van directas al cementerio. |  | apocalipsis, explosión |
| 44 | **Malas influencias** | Los amigos que querrías para tus hijos. Elige a un rival, oblígale a que consiga un cigarro por ti. No puede pedirlo en esta mesa. Si no lo hace, se… | Reto social; si no lo consigue pierde hasta 3 fichas de trato. | humo |
| 45 | **Juglandrews** | El número de chupitos que decidas beberte, es el número por el que multiplicas los puntos que tiene tu criatura en juego. | Dices cuántos chupitos (de 1 a 5); el multiplicador dura mientras la criatura siga en juego. | burbujas |
| 49 | **Cambio de Aires** | Mucho reggaeton por hoy. Toca buscar otro garito donde pongan música decente. Haz que todos tus rivales se deshagan de sus cartas de Lugar activas. |  | humo |
| 59 | **Día de Juego** | Juguemos. Elige un Lugar, Elemento o Personaje que tenga un rival activo e intercambialo por el de otro jugador. | Eliges el tipo (Lugar, Elemento o Personaje) y los dos jugadores. | intercambio |
| 61 | **Limosna Charra** | Elige a un rival para que te entregue una carta de su mano. La que él decida. | El rival elige qué te da. | cartas volando |
| 62 | **Limosna Charra** | Elige a un rival para que te entregue una carta de su mano. La que él decida. | El rival elige qué te da. | cartas volando |
| 63 | **Limosna Charra** | Elige a un rival para que te entregue dos cartas de su mano. Las que él decida. | El rival elige qué te da. | cartas volando |
| 64 | **La Penúltima** | Barajea la pila de bajas y coge tres cartas al azar. Quédate dos y la tercera devuélvela a la pila de bajas. | Ahora sale del cementerio, como dice el Excel (en la v5 salía de la baraja). | maldición |
| 65 | **Fuera de juego** | Tira una moneda al aire. Si cae cara, el próximo jugador pierde 1 turno, si cae cruz es que anda más jodido de lo que parece y va a necesitar 2… | Cara: el siguiente pierde 1 turno; cruz: pierde 2. | moneda, reloj |
| 66 | **Los Charry Blinders** | Coloca esta carta sobre una criatura rival. La criatura quedará inutilizable y tampoco podrá sacar otra. Para deshacer el efecto de esta carta,… | Criatura inutilizada: sin habilidad, no ataca, su dueño no puede sacar otra y, si la atacan, está indefensa. Para librarse, botón «🎩 Librarse (2 tratos)» en su turno. | maldición |
| 67 | **Limosna Charra** | Elige un rival para quitarle una carta cualquiera de su mano. Al azar. |  | cartas volando |
| 68 | **Limosna Charra** | Elige un rival para quitarle una carta cualquiera de su mano. Al azar. Él también te quitará otra después a ti, también al azar. |  | cartas volando |
| 88 | **Recaída** | Pon este hechizo sobre una criatura rival. A partir de ahora, no podrá defenderse, sólo atacar. Para librarse del hechizo, tendrá que sacrificar un… | La criatura ya no puede defenderse: si la atacan, pierde. Sí puede atacar. Para librarse, botón «🔥 Librarse de Recaída» (sacrifica Personaje, Lugar o Elemento). | llamas |
| 90 | **Teletransportación** | Cámbiate de lugar. Ponte entre dos rivales cualquiera. Seguro que hay alguien deseoso de que te sientes a su lado. | Cambia el orden de la mesa; los asientos 3D se recolocan. | círculo mágico |
| 91 | **Instinto paternal** | Elige a un rival para que a partir de este momento y durante una ronda se haga cargo de ti. Cualquier efecto o habilidad que usen contra ti, se la… | Durante una ronda, cuando te lancen algo te sale la opción de pasárselo a tu padrino. | corazones |
| 98 | **Scouts** | Secta o no secta, elige a un rival y obligale amablemente a que robe para ti un par de cartas de la mano de otro adversario. |  | cartas volando |
| 100 | **Domingo de Resurrección** | Toma las últimas 5 cartas del cementerio, elige una de ellas y llévatela a tu mano. Ha resucitado. | Eliges una de las 5 últimas del cementerio. | luz sagrada |
| 104 | **Neurodivergencia** | Usa esta carta en el momento que te quiten una carta de Lugar, Personaje o Elemento. Ya que van a desvalijarte, aprovecha y haz tu lo mismo. Llévate… | Se juega en tu turno: si desde tu último turno alguien te quitó un Lugar, Personaje o Elemento, tú le quitas uno a él. Si no, la carta vuelve a tu mano. | cartas volando |
| 108 | **El Prestidigitador** | Mira las cinco primeras cartas de la baraja. Podrás colocarlas en el orden que quieras. Después podrás barajear la baraja entera e incluso el… | Ordenas las 5 de arriba una a una; después puedes barajar la baraja y el cementerio. | círculo mágico |
| 109 | **Las llamas del pecado** | Extiende Las llamas del pecado a un rival. No podrá robar cartas, ni usar cartas de Hechizo durante el próximo turno. Estará demasiado entretenido… | En su próximo turno no roba ni puede lanzar hechizos. | llamas |
| 119 | **Ve al psicólogo** | Tu colega necesita un par de sesiones. Así que lo mejor es que se tome un respiro. El rival que decidas, pierde el próximo turno. |  | reloj |
| 125 | **¡Y no te olvides del imán!** | Manda a tu colega de vacaciones sorpresa. Lo que diga el qr. Para regresar, tendrá que decir en alto la capital del país. Si no es así, perderá el… | País al azar; al empezar su turno tiene que decir la capital. Si falla, pierde el turno. | círculo mágico |
| 128 | **El opio del pueblo** | Hasta que te vuelva el turno, ningún jugador podrá hacer uso de una habilidad. | Hasta que te vuelva el turno nadie puede usar habilidades (tampoco las automáticas). | humo |
| 134 | **¡A sus órdenes!** | Pídele una carta a uno de tus rivales. Tendrá que barajear su mano y darte una de sus cartas al azar. | Carta nueva del Excel. Ocupa el hueco y la ilustración del antiguo hechizo «Humor negro». | cartas volando |
| 153 | **Paco con las Rebajas** | Descarta cualquier objeto activo de uno de los jugadores. Déjalo en el cementerio. |  | humo |
| 164 | **Liada** | A ver qué hacemos ahora... Usa este hechizo para desbaratar cualquier ataque de uno de tus rivales. Hay que espabilar un poco. | Se prepara antes: el próximo ataque de ese rival queda desbaratado. | humo |
| 167 | **¡FUUUU-SIIIIONNN!** | Une cualquier ciratura de tu mano a la que tengas en juego, poniéndola debajo de ésta. El poder de ambas se suma. | La criatura de la mano queda debajo y suma su poder; si la de arriba muere, las dos van al cementerio. | círculo mágico, impacto |
| 175 | **La Necroporra** | Elige uno de tus rivales. Si en la presente ronda pierde una criatura en juego, buen presagio. Róbale una ficha Ferlaner. | Si ese rival pierde una criatura esta ronda, le robas una ficha Ferlaner. | maldición |
| 178 | **Bimbas y Lolas** | Por cada par de éstas que estén jugando en esta partida, roba una carta aleatoria a un rival cualquiera. No vayas a robar al mismo jugador dos… | La app pregunta cuántas chicas están jugando: un robo por cada pareja, nunca dos al mismo rival. | cartas volando |
| 182 | **Los 5 Fantasmikos** | Roba una ficha de trato a uno de tus rivales. Además, coge su carta de Personaje activa y ponla en la pila de descartes. |  | maldición |
| 197 | **Lunes de Aguas** | Orgulloso de tu tierra o no, toca celebrarlo. Con este hechizo podrás tener activos dos Personajes al mismo tiempo. | Desde ese momento puedes tener un segundo Personaje activo. | agua |
| 205 | **Siempre hay algo que celebrar** | Cualquier excusa es buena para unirse a celebrar algo. Usa este hechizo en tu turno para mantener una tregua general durante la próxima ronda. Nadie… | Tregua general la ronda siguiente. | confeti |
| 209 | **Informe de vida laboral** | Usa este hechizo antes de entrar a combatir. Si tienes más años cotizados que tu rival, independientemente de vuestros poderes, tu criatura podrá… | Se aplica a tu próximo combate: la app pregunta si tienes más años cotizados; si es que sí, ganas. | círculo mágico |
| 211 | **Porteros de Discoteca** | Con esas pintas va a estar complicado que te dejen pasar a la discoteca. Deshazte de dos cartas a ver si así cuela… |  | — |
| 214 | **Pesca Canaria** | No se te escapa ni una. Entrega una carta de Elemento que tengas al jugador que más te llame la atención. Ahora aprovecha y quítale una ficha de… | Vale un Elemento de tu mano o el activo. | agua, monedas |
| 216 | **De aquí no nos mueven** | Si se está jugando la partida en una terraza, podrás robar dos cartas “rojas” al azar de la baraja. | La app pregunta si estáis en una terraza. | confeti |
| 219 | **Caseteo rural** | ¡Reunión de la ONU! Ya sabemos como va esto. Haz que los demás jugadores elijan a uno entre ellos, para aplicar un paquete de sanciones: No poder… | Los demás eligen al sancionado (la app lo pregunta). No puede usar objetos en esta fase. | maldición |
| 227 | **La Catapulta Infernal** | Es hora de darle un impulsito a la partida. Cuando acabe tu turno, cambia el sentido de juego. | Al terminar tu turno cambia el sentido de juego. | reloj |
| 229 | **Fiestas de pueblo** | Haz que todos los jugadores, incluyéndote a ti, se deshagan de su Lugar activo y lo dejen mezclado dentro de la baraja. |  | confeti |
| 238 | **Fiestas de Salamanca** | Es un buen momento para pasárselo bien. Roba tres cartas. Durante este turno podrás tener más cartas en mano. Una vez al año no hace daño. | Robas 3 y ese turno no tienes límite de mano. | confeti |
| 245 | **Irresponsabilidad responsable** | No todo el mundo es capaz de ello. Usa este hechizo sobre una criatura en juego y así podrá usar su habilidad indefinidamente hasta ser derrotada.… | La criatura usa su habilidad sin límite (una vez por turno, como las legendarias) hasta que caiga. | círculo mágico |

### 7.3 Instantáneas (26 distintas, 30 en el mazo): un solo uso, en cualquier momento

Se juegan desde la mano propia o con el botón ⚡ del panel de cada jugador (para quien no tiene el turno). Las de respuesta no se pueden lanzar sueltas: la app las ofrece en el momento justo.

| Nº | Carta | Efecto (Excel) | En la app | Animación |
|---:|---|---|---|---|
| 6 | **Movida Australiana** | Mejor me piro. Si no quieres luchar contra el rival con el que has entrado en combate, elige otro jugador que ocupe tu lugar. | Aparece cuando te atacan: eliges quién ocupa tu lugar en el combate. | intercambio |
| 8 | **Va a Ser Que No (×5)** | Anula la jugada de un rival. Sirve para contrarrestar Ataques, Habilidades, Hechizos, Instantáneas e incluso legendarias. | Carta de respuesta: aparece cuando un rival te ataca, te lanza algo o usa una habilidad en un combate. | escudo |
| 9 | **Policía Salmantina** | Anula la habilidad de una criatura rival que se encuentre interviniendo en un combate. | Botón en la ventana de combate: anula la habilidad de la criatura rival. | escudo |
| 21 | **¿COVID?** | Elige un rival y tira el dado de símbolo. Si sale +, tendrá que descartarse de toda su mano. Sus cartas están contagiadas. Si sale -, se habrá… | Dado especial al rival y después a ti. | dado especial, nube vírica |
| 42 | **Convenio de Plutón** | Puedes mirar la mano de un rival y cambiar una de sus cartas por otra tuya. Si además tu Personaje es un Alex o Laura, hazlo dos veces. | Con Alex o Laura de Personaje, dos veces. | intercambio |
| 56 | **Better Than Yours** | Roba un Personaje activo de cualquier rival y llévatelo a tu mano. Si juegas con Fer como Personaje, puedes hacerlo hasta dos veces. | Con Fer de Personaje, dos veces. | cartas volando |
| 60 | **Identidad Múltiple** | Usa esta carta para intercambiar tu carta de Personaje activa con la del rival que desees. |  | intercambio |
| 70 | **Pásate una, ¿no?** | Roba una carta de la mano del rival que tu eligas, al azar. |  | cartas volando |
| 81 | **Pokéball** | Úsala para capturar una criatura rival. Tira un dado. Sólo si sacas un número por encima del poder de la criatura te la llevas a tu mano. (No sirve… | Dado normal: tiene que salir más que el poder de la criatura. No vale con legendarias. | dado + captura |
| 82 | **Pepinoball** | Úsala para capturar una criatura rival. Tira un dado. Si sacas un número igual o mayor que el poder de la criatura, te la llevas a tu mano. (Sí… | Dado normal: igual o más que el poder de la criatura. Vale con legendarias. | dado + captura |
| 83 | **Ferlanerball** | Úsala para capturar una criatura rival. Tira un dado. Da igual lo que saques, te la llevas a tu mano. (Por supuesto que vale con legendarias). | Siempre captura. | dado + captura |
| 89 | **Obra de Arte** | Venga, todos a dibujar. Sacad una hoja y cada uno tendrá que dibujar al que tengáis a vuestra derecha. El dibujo más guapo de todos, a votación,… | Temporizador de 60 s; la mesa vota y el ganador roba 2 rojas y 1 azul. | confeti |
| 99 | **Toreando** | Esquiva lo que sea. Un ataque, un efecto, una habilidad, una intantánea... Lo que sea. No la uses sabiamente. | Carta de respuesta: esquiva un ataque, un hechizo, una instantánea o una habilidad. | humo |
| 121 | **Chaquetero** | Intercambia tu Lugar activo por el Lugar activo de cualquier otro rival. |  | intercambio |
| 165 | **Humor Negro** | En cualquier momento de la partida suelta una de tus sobradas. Si algún rival se ríe, muestra esta carta y quédate con su Elemento activo. | La app pregunta quién se ha reído. | cartas volando |
| 180 | **Lunes de Imprenta** | Juégate una ficha de Ferlaner con un rival en un estúpido. El reto lo elegirá el jugador de mayor edad. ¿Doble o nada? | Doble o nada: se puede seguir apostando mientras gane. | monedas |
| 192 | **Tu Ex** | Cuando menos te lo esperabas, apareció de la nada en el mismo bar. Creo que va a tocar una larga conversación… por los viejos tiempos. Pierde dos… |  | corazones |
| 204 | **Clausulazo** | Quédate con cualquier carta de uno de tus rivales. La que quieras. Págale una ficha de Ferlaner a cambio. | Cualquier carta: de su mano, su criatura o su Banca. | cartas volando |
| 207 | **Malhabalado/a** | Usa esta carta en el momento que uno de los jugadores suelte un taco. Róbale una carta. | Eliges quién ha soltado el taco. | cartas volando |
| 208 | **Ataque a Traición** | Cuando hagas un trato con tu rival usa esta carta para engañarlo. Ni se llevará su parte acordada, ni tampoco una ficha de trato. | Aparece al cerrar un trato: ni recibe su parte ni la ficha de trato. | monedas |
| 213 | **Control de Alcoholemia** | Con la borrachera no parece buena idea coger el coche. Reta a 2 rivales y que se hagan el test. El que más dé, tendrá que darte su Personaje activo.… | La mesa decide quién da más (o si está claro sin soplar). | dado, cartas volando |
| 215 | **Jugar al Intercambio** | Cámbiate con un rival. Ambos mantendréis vuestra mano, pero al intercambiar el sitio, te quedarás con sus criaturas, Personaje, Lugar, Elemento… | También os cambiáis el asiento en la mesa 3D. | intercambio |
| 218 | **Inspección Sorpresa** | Si en un momento, ves a un rival superando el máximo de cartas permitidas en mano, podrás sancionarle y obligarle a descartarse de las cartas… | Solo puedes elegir rivales que superen su límite de mano. | maldición |
| 220 | **Escudo para Siempre** | Si alguien te lanza un hechizo o hace uso de una carta instantánea contra ti, usa el Escudo para siempre y devuélvele el efecto. Rebote. | Carta de respuesta: el efecto rebota al que lo lanzó. | escudo |
| 225 | **La Tuna** | Apareció la Tuna de la nada. Todos tendréis que tirar el dado especial y aquellos que saquen un “-”, tendrán que quedarse a hacerles compañía… | Dado especial para cada jugador. | dado especial, notas musicales |
| 244 | **Apareció Tinín** | Elimina cualquier carta del juego. Esta carta no va al cementerio, sino que queda fuera. La que tú quieras. | La carta queda fuera del juego (no va al cementerio). | explosión |

### 7.4 Objetos (31): uno por turno, en la Preparación

| Nº | Carta | Valor | Efecto (Excel) | En la app |
|---:|---|---|---|---|
| 32 | **GinGreen** | +1 | Al beberte este GinGreen, tu poder aumenta en un punto. |  |
| 34 | **Natasha** | +1 | Al beberte este Natahsa, tu poder aumenta en un punto. |  |
| 35 | **Thriller** | +1 | Al beberte este Thriller, tu poder aumenta en un punto. |  |
| 36 | **Agua de Valencia** | +1 | Al beberte este Agua de Valencia, tu poder aumenta en un punto. |  |
| 37 | **Vampiro** | +1 | Al beberte este Vampiro, tu poder aumenta en un punto. |  |
| 38 | **Kalimotxo** | +1 | Al beberte este Kalimotxo, tu poder aumenta en un punto. |  |
| 71 | **Paquete de Chustas** | -1 | Otorga este regalo a cualquier criatura en juego y restale -1 punto de su poder. |  |
| 72 | **Utensilios del de El Yunque** | +3 | Tienes el poder de Chuchi, el mago del bastón, el mejor repartidor, el ¡futbolín también en pan y agua! Súmate 3 puntitos. |  |
| 73 | **Doflamingo** | — | Que rule Dofffy. Entrega este objeto a quién quieras. El que lo tenga en su posesión, quedará maldito y no podrá usar cartas de Hechizo. A ver cómo… | Se entrega a un jugador, no a una criatura. Mientras lo tenga no puede lanzar hechizos (salvo con Celestino Doflamingo en juego). |
| 74 | **Agua Charra sin Filtrar** | — | Elimina cualquier maldición. Puedes usarlo sobre cualquier jugador. Si eres avispado sabrás sacarle provecho. | Quita Doflamingo, Charry Blinders, Recaída y Las llamas del pecado. |
| 78 | **Recurso de últimas (McAuto)** | +2 | Joder, qué bien entra a ciertas horas, eh. Poco me parecen 2 puntos. |  |
| 79 | **Recurso de últimas (Pizza)** | +3 | La clásica para una rápida y eficaz recuperación. Suma +3 puntos a tu criatura. |  |
| 80 | **Recurso de últimas (Nachos)** | +1 | Un poco blandos y acartonados, pero algo es algo. +1 puntito. |  |
| 95 | **La última y pa casa** | -2 | Es que ni de puta coña. Mañana con resaca y el día perdido. |  |
| 107 | **La Digineta** | — | Pon esta carta sobre cualquier otra carta de Objeto en juego. Sustituirá su efecto por el de esta carta (+0). Esta carta no hace nada si el jugador… | El objeto tapado vale +0. Si ese objeto cambia de dueño (Trueque), la Digineta va con él. Con Román de Personaje no hace nada. |
| 129 | **Prensa Local** | ÷2 | Divide entre 2 el poder de la criatura que la lleve. | ÷2 al final del cálculo. |
| 147 | **Trueque** | — | Intercambia un objeto tuyo por un objeto de tus rivales. Ambos objetos tienen que estar sobre la mesa. | Un objeto tuyo por uno de un rival, los dos sobre la mesa. |
| 148 | **Cambio de Elemento ☀️** | — | Con este objeto, tu criatura pasará a ser de elemento tipo ☼, con las ventajas y desventajas que eso supone. | La criatura pasa a ser ☼ Luz. |
| 149 | **Cambio de Elemento 💧** | — | Con este objeto, tu criatura pasará a ser de elemento tipo 💧, con las ventajas y desventajas que eso supone. | La criatura pasa a ser 💧 Agua. |
| 150 | **Cambio de Elemento 💀** | — | Con este objeto, tu criatura pasará a ser de elemento tipo ☠, con las ventajas y desventajas que eso supone. | La criatura pasa a ser ☠ Oscuridad. |
| 151 | **Cambio de Elemento 🔥** | — | Con este objeto, tu criatura pasará a ser de elemento tipo 🌪, con las ventajas y desventajas que eso supone. | La criatura pasa a ser 🌪 Fuego. |
| 152 | **Cambio de Elemento 🌿** | — | Con este objeto, tu criatura pasará a ser de elemento tipo ☘, con las ventajas y desventajas que eso supone. | La criatura pasa a ser ☘ Planta. |
| 168 | **Leche de Mípalo** | — | Equipa este objeto a cualquier criatura rival. Mientras tenga esta carta a su lado, no podrá atacar, sólo podrá defenderse. | Solo impide atacar. Ya no resta 1 (el Excel no le da puntos). |
| 196 | **Betícardias** | -3 | La resaca te está dejando seco. Será la edad, el alcohol o todo lo que te fumaste anoche. Lo que está claro es que hoy tienes el corazón jodido. -3… |  |
| 210 | **Adictos a la tinta** | −X | ¿Tatuajes? Eso significa que en cualquier momento puede caer el próximo. Esta carta resta 1 punto a una criatura, por cada 2 tatuajes que tenga su… | La app pregunta cuántos tatuajes tiene el dueño: −1 por cada 2. |
| 212 | **¿Quién puma? El fuma** | ×2 / ÷2 | Multiplica o divide entre 2 el poder de una criatura, en función de si su jugador habitua a rularse petas o no. Esto se sabe de sobra. | La app pregunta si se suele rular petas: ×2 si sí, ÷2 si no. |
| 222 | **Estos** | +2 | Hoy no puedo tío, ya he quedado con estos. + 2 puntos a tu criatura. |  |
| 226 | **Los niñitos de Mutxamel** | — | En caso de empate en un combate, siempre tienes las de ganar. Da igual el tipo o la habilidad que tenga la criatura rival. | Gana los empates, por encima del tipo y de las habilidades. |
| 228 | **Patata caliente** | — | Rula la Patata caliente al jugador que elijas. Cuando pase un coche de la policía explotará y la criatura que la tenga en ese momento morirá. No… | La tiene un jugador; en su turno puede rularla con «🥔 Rular la patata» (no al que se la pasó). Cuando pasa un coche de verdad, cualquiera pulsa «🚓 ¡Pasa la policía!»: explota y mata la criatura del que la tenga. |
| 235 | **La Mafia del Club del Sombrero** | -1 | Ten mucho cuidado con estos tipos, nunca sabemos que llevarán debajo de sus sombreros. | −1 (valor del Excel). |
| — | **GinGreen** | +1 | Al beberlo, tu poder aumenta en 1 punto. Ginebra, Sprite, BlueTropic y Lima |  |

Todos los objetos tienen animación al equiparse (destello del color del objeto sobre la criatura). Los especiales llevan la suya: Doflamingo maldición, Agua Charra luz sagrada, Trueque intercambio, Digineta humo y Patata caliente llamas y explosión.


### 7.5 Criaturas sin habilidad en el Excel (61)

No tienen texto de habilidad en el Excel, así que en la app solo cuentan sus puntos y su tipo: "Estudiante" de Erasmus, Alber to Farías, Alex (Funko), Alex Willy, Alvo el Liberador, Barras de la Suerte, Beto (Funko), Carlos D. Alba, Celes (Funko), Chinco Burbuha, Colorista Ovis, Dieguito, Dr. Arroyoide, El Cocas y el MiniCocas, El Vicen del Bosque, El retorno de Augusto, Elvira (Funko), Fer (Funko), Fiera de las Resacas, Guille (Funko), Héctor Barvel, Il Principe, Jasperin, Javi de las Tabernas, Jose Angel (Funko), Jose Patricio, Juanxa Cyberpunk, Kike (Funko), King Kasta, La Chusa, La Patada Voladora, Lau (Funko), Lele (Funko), Lidia (Funko), Luis el Genio de Varillas, Mani Chustiiix, Manolo el Policía, Mario (Funko), Markhito'h, Mañueclín, Melo's, Metal Berasategui, More (Funko), Nacho (Funko), Nai (Funko), Paula Febrero, Pedro Pablo Bellerín, Plaza (Funko), Princesa Leonor, Rey del fuera de juego, Román (Funko), Sergio "Gatillo Lento", Sergy (Funko), The Cameraman, Tropa musical, Valle van Gogh, Vir (Funko), Zurdi (Funko), Zurdo Lightyear.


## 8. Errores encontrados y corregidos en esta versión

| Error | Arreglo |
|---|---|
| En la primera ronda, los que jugaban tras dar la vuelta ya podían atacar | La ronda cuenta desde quien empezó (sección 1) |
| Los botones de habilidades pasivas fallaban al pulsarse | Solo se muestran y se ejecutan las habilidades que tienen acción |
| Charry Blinders lanzado por el Jugador 1 no se podía quitar | Se guarda quién lo lanzó de otra forma |
| Majquitos y Charry: se comprobaba el hechizo después de limpiar la criatura | Se comprueba antes |
| Partidas guardadas sin «quién empezó» | Se completa al cargar |
| Equipar un objeto no esperaba a terminar (doble toque = líos) | Ahora espera |
| La Digineta se quedaba huérfana tras un Trueque o al quitar el objeto que tapaba | Viaja con su objeto o se descarta. Las marcas de objeto se limpian al ir al cementerio, para que no vuelvan si la carta resucita |
| Con la mano por encima del límite se podía usar una habilidad de turno antes de descartar | Primero descartas. Tampoco se puede usar una habilidad ni lanzar un hechizo mientras otro efecto está en marcha |
| Un hechizo o una instantánea sin nada que hacer se gastaba igual | Vuelve a la mano y no cuenta para el límite |
| Celestino Doflamingo no era inmune al objeto Doflamingo | Con él en juego puedes lanzar hechizos |
| Cambio de Elemento ☠ / 🌪 / ☘ cruzados y Leche de Mípalo con −1 | Corregidos según el Excel |

## 9. Pruebas hechas

| Prueba | Resultado |
|---|---|
| Habilidad de **cada una de las 142 criaturas** en una mesa llena (4 jugadores, Personajes, Lugares, objetos y manos) | 0 errores, 0 bloqueos, 0 cartas duplicadas o perdidas |
| **Cada uno de los 110 hechizos, instantáneas y objetos** en la misma mesa | 0 errores, 0 bloqueos, 0 cartas duplicadas o perdidas |
| 44 pruebas dirigidas de habilidades con resultado comprobado (Nair, Mirada letal, Ghost Driver, Majquitos, Santo Ramón, Doflamingo, Mario Atom…) | Todas correctas |
| 41 pruebas dirigidas de hechizos, instantáneas y objetos (Charry y librarse, Imán y capitales, Pokéball con segundo intento, Escudo rebote, Puma → Tinta → Prensa: 7 → 14 → 8 → 4, Digineta + Trueque, Patata…) | Todas correctas |
| Partidas completas con bots: 6 partidas de 3 a 8 jugadores, de 52 a 120 turnos | 0 errores, 0 bloqueos, 0 cartas duplicadas. Misma semilla, misma partida |
| Guardar y continuar | La partida sigue idéntica al reanudar y después. Las partidas de la v5 se abren y se juegan |
| Capturas en escritorio (1280×720) y móvil (412×915) | Mesa, combate con botones, tirada de monedas, reto, cementerio y efectos |

## 10. Para desarrollar sobre esto

El HTML se genera con `build_v6.py` a partir de la v5 y de estos módulos (en `src/`):

| Módulo | Qué contiene |
|---|---|
| `v6_datos.js` | Catálogo del Excel: número, texto, puntos y nombre de cada carta |
| `v6_ui.js` | Ventanas que esperan respuesta (`ui.jugador`, `ui.cartas`, `ui.opcion`, `ui.numero`, `ui.reto`, `ui.siNo`) y tiradas animadas con semilla |
| `v6_fx.js` | Las 22 recetas de efectos (`FX6.explosion(p)`, `FX6.humo(p)`…) y el humo |
| `v6_base.js` | Zonas sin pérdida de cartas, poder real (`fzEf`), uso de habilidades, muerte de criaturas, asientos |
| `v6_habs.js` | `HABS`: una entrada por habilidad de criatura (`modo`, `usar`, `pasiva`, `inmune`, `alMorir`…) |
| `v6_combate.js` | Ataque, ventana de combate, reacciones (Toreando, Va a ser que no, Escudo, Instinto paternal) y resolución |
| `v6_cartas.js` | `EF`: un efecto por hechizo o instantánea, y los objetos especiales |
| `v6_turnos.js` | Rondas, turnos, botones de la barra y estados del panel |
| `v6_worn.js` | Cartas gastadas del cementerio y el visor |

Para añadir una habilidad nueva: una entrada en `HABS` con su `modo` y su función. Para un hechizo nuevo: una función en `EF`. Si no puede hacer nada, devuelve `'sinEfecto'` y la carta vuelve a la mano.
