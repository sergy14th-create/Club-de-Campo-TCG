# Club de Campo · Gran partida de naipes

Juego de cartas coleccionables en 3D de la pandilla: tratos, hechizos, combates, sobres, modo historia contra la IA y premios para desbloquear (escenarios, tapetes, fundas, jarras, fichas…).

**Versión actual:** v70 · ver [CHANGELOG.md](CHANGELOG.md) y el [historial](historial/).

## Jugar
Abre en el navegador del móvil o del ordenador:

**https://sergy14th-create.github.io/Club-de-Campo-TCG/**

La primera vez tarda un poco: el juego entero son unos 27 MB. Después se guarda y abre rápido, incluso sin conexión.

### Ponerlo como una app
- **iPhone (Safari):** botón Compartir → «Añadir a pantalla de inicio».
- **Android (Chrome):** menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».

Se abre a pantalla completa, con el icono de Ferlaner München.

### Entrar con Google
El botón «Continuar con Google» funciona para todos sin configurar nada: el ID de cliente OAuth del juego (tipo «Aplicación web», con `https://sergy14th-create.github.io` como origen autorizado) está en `codigo/google_client_id.txt` y la construcción lo deja de serie. Para cambiarlo, edita ese archivo y vuelve a construir.

### En línea: quién está conectado y partidas con amigos (Firebase)
El contador «🟢 N en línea» y las salas del multijugador usan Firebase (Realtime Database e inicio de sesión anónimo) del proyecto **club-de-campo-1e175**. Su configuración web está en `codigo/firebase_config.json` (es pública por diseño: la seguridad está en las reglas) y la construcción la mete en el juego.

En la consola de Firebase hace falta:
1. **Authentication → Método de inicio de sesión → Anónimo**: habilitado.
2. **Realtime Database → Reglas**: las de `codigo/firebase_reglas.json` (copiar, pegar y **Publicar**):

```json
{
  "rules": {
    "presencia": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "newData.hasChildren(['n','t']) && newData.child('n').isString() && newData.child('n').val().length <= 40"
      }
    },
    "solicitudes": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        "$de": {
          ".write": "auth != null && (auth.uid === $de || auth.uid === $uid)"
        }
      }
    },
    "salas": {
      "$sala": {
        ".write": "auth != null && data.child('info/anf').val() === auth.uid && !newData.exists()",
        "info": {
          ".read": "auth != null",
          ".write": "auth != null && (!data.exists() || data.child('anf').val() === auth.uid)"
        },
        "jug": {
          ".read": "auth != null",
          "$uid": {
            ".write": "auth != null && auth.uid === $uid"
          }
        },
        "con": {
          ".read": "auth != null",
          "$uid": {
            ".write": "auth != null && auth.uid === $uid"
          }
        },
        "feed": {
          ".read": "auth != null",
          ".write": "auth != null && root.child('salas/' + $sala + '/info/anf').val() === auth.uid"
        },
        "vista": {
          "$uid": {
            ".read": "auth != null && auth.uid === $uid",
            ".write": "auth != null && root.child('salas/' + $sala + '/info/anf').val() === auth.uid"
          }
        },
        "pide": {
          "$uid": {
            ".read": "auth != null && auth.uid === $uid",
            ".write": "auth != null && root.child('salas/' + $sala + '/info/anf').val() === auth.uid"
          }
        },
        "resp": {
          "$uid": {
            ".read": "auth != null && root.child('salas/' + $sala + '/info/anf').val() === auth.uid",
            ".write": "auth != null && (auth.uid === $uid || root.child('salas/' + $sala + '/info/anf').val() === auth.uid)"
          }
        },
        "acc": {
          "$uid": {
            ".read": "auth != null && root.child('salas/' + $sala + '/info/anf').val() === auth.uid",
            ".write": "auth != null && (auth.uid === $uid || root.child('salas/' + $sala + '/info/anf').val() === auth.uid)"
          }
        }
      }
    },
    "intercambios": {
      "$id": {
        ".read": "auth != null && (data.child('a').val() === auth.uid || data.child('b').val() === auth.uid)",
        ".write": "auth != null && ((!data.exists() && newData.child('a').val() === auth.uid) || data.child('a').val() === auth.uid || data.child('b').val() === auth.uid)"
      }
    }
  }
}
```

Cada jugador solo escribe lo suyo; el anfitrión de una sala es el único que escribe lo que ve cada invitado, y cada invitado solo puede leer su propia vista (así nadie ve las cartas de los demás).

#### Cómo funciona una partida en línea
- Quien crea la sala es el **anfitrión**: su móvil hace de mesa (mazo, reglas e IA). A cada invitado le manda lo que ve desde su sitio, sin las manos de los demás ni el mazo.
- Las jugadas de los invitados (robar, poner cartas, hechizos, instantáneas, atacar, pasar) y lo que se les pregunta (responder a un ataque, elegir carta o jugador, minijuegos de una persona) van y vienen por Firebase.
- Si el anfitrión sale, la partida queda en pausa y la sigue desde **Multijugador → Continuar la partida en línea**. Si un invitado se va o se desconecta, juega la IA por él hasta que vuelva.
- Pruebas (sin internet, con un Firebase de mentira en `codigo/fbfalso.py`): `t27_red.py`, `t27_red2.py`, `t27_partida.py`, `t27_mirar_trueque.py` y `t27_version.py`. La actualización automática se prueba de verdad con `t27_sw.py <carpeta de la web>` (la sirve en localhost).

#### Intercambio en directo
Desde la lista «en línea» → **🔁 Intercambio**: cada uno elige una carta de su colección (criatura, hechizo, instantánea u objeto, con filtros por tipo; hasta la v31 solo criaturas), ve la del otro y lo que le cuesta recibirla (la tarifa de siempre según la rareza) y, cuando los dos aceptan, se cambian con una animación. Va por `intercambios/<id>` en Firebase; cada móvil cambia su propia colección.

Intercambiar tiene premio (v28): con 1, 5 y 20 intercambios (en directo o con código) se desbloquean las fundas de Lucky Luke, San Mikel Oyarzabal y España, y en «Retos y recompensas» se recogen 100, 300 y 1.000 🏅. Las imágenes de esas fundas están en `codigo/assets28/` (preparadas con `assets28/prepara.py` a partir de las que mandó Ser).

Cada carta lleva la foto de su carta impresa (v29). Se revisaron las 246 leyendo el título impreso en cada foto y comparándolo con el Excel; 13 cartas tenían la foto de otra y la suya no estaba; en v30 llevan las fotos que mandó Ser, que están en `codigo/assets30/cartas/` (una por carta, con el nombre de su clave; `assets30/prepara.py` las pasa al formato del juego) y `build_v30.py` las mete en las fotos de las cartas. Si alguna carta se queda sin foto, se dibuja con el mismo diseño que las impresas (`src/v29_cartas.js`). `t30_fotos.py` comprueba que todas tienen la suya.

Funda del mono de Celes (v31): fondo azul en las cartas normales y rojo en las de Personaje; se desbloquea al ganar una partida jugando con Celes (contra la IA, en el modo historia o en línea). La foto está en `codigo/assets31/mono.webp`, recortada sin el fondo con `assets31/prepara.py` (usa `rembg`). El tutorial ya no da las ClubCamperas solo: al completarlo aparece listo el reto «Completa el tutorial» en «Retos y recompensas» y se recogen ahí; quien ya las cobró antes lo tiene como recogido. Lo prueba `t31_mono.py`.

Carta Corrupta (v33): quien la tiene puede librarse de ella en su turno pagando 3 fichas Ferlaner (botón «☠️ Librarse de la Corrupta»); no va al cementerio, vuelve barajada al mazo. La IA lo hace cuando le sobran fichas o se acaba el mazo, y en línea el invitado lo pide desde su móvil. El tutorial lo cuenta en el tema «La Carta Corrupta» y en «Fin de la partida» (con 10 fichas Ferlaner se gana, salvo con la Corrupta). Está en `src/v33_corrupta.js` y lo prueba `t33_corrupta.py`.

Ver una carta en grande (v34): en la colección, al editar un mazo, en las listas de intercambio y en el resumen del sobre, manteniendo pulsada una carta (o con el botón derecho) se abre a toda pantalla con su foto completa; en el resumen del sobre basta con tocarla. Dentro se desliza para pasar a la de al lado. La pulsación larga no mete la carta en el mazo ni abre su ficha. Está en `src/v34_zoom.js` y lo prueba `t34_zoom.py`.

Cambios de mesa y mazos (v35):
- **Los Charry Blinders:** cada turno se pregunta a quien tiene la criatura hechizada si quiere librarse dando 2 fichas Ferlaner a quien lanzó el hechizo. Funciona contra la IA y en línea.
- **De aquí no nos mueven:** solo vale en sitios abiertos (terraza, plaza, playa, montaña, Lucky). Roba 2 cartas rojas y avisa si solo queda una o ninguna.
- **El hechizo del rival:** cuando un rival usa un hechizo o una instantánea contra ti, la carta sale en grande.
- **El panel del turno:** está arriba a la derecha, en lugar del recuadro del registro, y se abre al tocarlo.
- **Mazos:** al editar un mazo, tocar una carta la mete y volver a tocarla la quita. Se aplican las reglas: 40 cartas; mínimo 20 criaturas; máximo 3 legendarias, 10 hechizos, 6 instantáneas y 8 objetos; como mucho 2 copias de cada carta.
- **Código y pruebas:** `src/v35_mesa.js` y `src/v35_mazos.js`, probados por `t35_cambios.py`.

Tratos con la IA, barra y menú de la partida (v36):
- **Tratos contra la IA:** después de robar, el botón «Robar» pasa a ser «Trato».
  - Ofreces una carta de tu mano (o una al azar) y pides una al azar o de un tipo; la IA acepta si le compensa.
  - La prueba de confianza la decide el dado: con 4 o más coincidís, y tienes un intento más por cada ficha de trato.
  - En multijugador local, el trato de siempre ocupa ese mismo sitio. En línea los tratos aún no están.
- **La casita** (arriba a la derecha) es el menú de la partida: empezar de nuevo, ver el cementerio, añadir un jugador o reiniciar (en local), y guardar y salir o abandonar.
- **El botón ⋯** desaparece. En su sitio va el botón de descarte (3 cartas del mismo tipo por 1), que brilla cuando se puede usar.
- **Sobres:** «Qué puede salir» enseña también las superlegendarias, los 5 Jose (0,5 % en la carta 4 y 1,5 % en la 5).
- **Código y pruebas:** `src/v36_trato.js` y `src/v36_mesa.js`, probados por `t36_cambios.py`.

Tutorial con excepciones y aclaraciones (v37):
- **Tema nuevo, «📌 Excepciones y aclaraciones»**, al final del tutorial, con nueve pasos:
  - contra la IA;
  - uno contra uno;
  - habilidades y hechizos;
  - cartas que se quedan encima;
  - lo que el juego ya sabe;
  - descartes y mano llena;
  - tu baraja;
  - en línea y en local;
  - trucos de la mesa.
- **Tratos:** la regla «no con el mismo jugador dos rondas seguidas» ya funciona así. Antes te bloqueaba con ese jugador hasta que hicieras trato con otro, y en 1 contra 1 eso quería decir para toda la partida.
- **Código y pruebas:** `src/v37_tutorial.js` y `src/v37_tratos.js`, probados por `t37_tutorial.py`.

El inicio nuevo (v38):
- **Escudo:** más realista.
  - Oro con relieve y sombra; campo azul con el rayado heráldico.
  - Laurel verde y tupido, con bayas; estrella tallada.
  - Un pergamino con «CLVB DE CAMPO» en lugar de «MMXXVI».
  - Lo genera `tools/emblema38.py` y queda en `assets38/emblema.svg`.
- **Título:** «CLVB DE CAMPO · EL JUEGO» en letra romana (Cinzel, licencia OFL, en `assets38`), en la pantalla de carga y en la cabecera del menú.
- **Fondo de la catedral al atardecer:** vertical en el móvil y panorámico en horizontal.
  - Va en la pantalla de carga, la portada y la de entrar o crear cuenta.
  - En horizontal, el escudo va al lado del título para no tapar el sol.
- **Código y pruebas:** `src/v38_inicio.js` y `src/v38.css`, probados por `t38_inicio.py`.

Patata, robar a ciegas y Neo (v39):
- **Patata caliente:** se equipa a la criatura de un rival y se queda pegada, como un objeto.
  - Quien la lleva puede pasarla a otra criatura en su Preparación. Gasta su objeto del turno y no puede devolverla a quien se la pasó.
  - Explota con la criatura que la lleve. Si esa criatura muere antes, la patata se va con ella al cementerio.
- **Robar a ciegas:** cuando una persona roba al azar de la mano de un rival (cartas, habilidades o un trato con la IA), elige boca abajo y la carta se da la vuelta antes de ir a su mano. La IA sigue robando al azar.
- **Neo Nàjerayx:** cada carta que descartes de tu mano le suma +1 para siempre, mientras siga en juego.
- **Código y pruebas:** `src/v39_mano.js` y `src/v39.css`, más cambios en `v6_cartas`, `v6_turnos`, `v6_base`, `v23_mesa`, `v8_ia` y `v36_trato`. Lo prueba `t39_cambios.py`.

Fundas con diseño propio (v40):
- **Princesa rosa:** un espejo de cuento con un castillo de piedra con almenas, la luna y tres princesas inventadas del Club (Olivia, Candela y Valeria), de espaldas, mirando el castillo. Cada variante lleva sus vestidos.
- **Merengue y azulgrana:** un escudo heráldico propio en oro, con los colores de la camiseta y el balón. No copian el de ningún club.
- **Código y pruebas:** `src/v40_fundas.js`, probado por `t40_fundas_nuevas.py`.

Funda azulgrana con luz y tu imagen en el centro (v41):
- **Azulgrana:** el escudo propio del Club entre rayos de luz blanca. La de Personaje es toda roja; la normal sigue a rayas.
- **Tu imagen en el centro:** en la azulgrana y en la merengue, en Premios → Fundas, puedes poner una imagen tuya en lugar del escudo del Club. Se guarda solo en el navegador de ese dispositivo (no va a la cuenta, a la nube ni a la partida en línea), y se cambia o se quita desde el mismo sitio.
- **Código y pruebas:** `src/v41_fundas.js` y `src/v41.css`, probado por `t41_fundas_luz.py`.

Balón realista en las fundas de fútbol (v42):
- **Azulgrana y merengue:** un balón de fútbol realista en 3D (12 pentágonos y 20 hexágonos, con sombreado, costuras y sombra) en lugar del escudo, sin rayos ni destellos. Los fondos no cambian.
- **Tu imagen en el centro, también en la de princesa:** la imagen va dentro del espejo y sigue guardándose solo en el dispositivo.
- **Código y pruebas:** `src/v42_fundas.js`, probado por `t42_balon.py`.

Evento de diciembre y 2.ª temporada (v43):
- **La casilla:** la primera del inicio, morada, abre el evento.
- **El combate:** 1 contra 1 contra Eli, la nueva personaje (Pizza y Posada de San Boal). Cada victoria da un sobre morado y la primera la desbloquea.
- **El sobre morado:** trae 1 carta de las 5 primeras de la 2.ª temporada. Las tres criaturas salen igual; el hechizo, la mitad de veces, y la legendaria, un tercio.
- **En la colección:** las cartas tienen su pestaña «2.ª temporada» y un filtro en el editor de mazos.
- **En partida:** entran en el mazo de las partidas, con las habilidades de Super Eli, La joven del aro y Jose malo nunca muere.
- **Código, imágenes y pruebas:** `src/v43_temporada2.js` y `src/v43.css`; las imágenes, en `codigo/assets43/`; probado por `t43_evento.py`.

Cartas ocultas en el evento (v44):
- **Las que aún no tienes:** en la página del evento, las cartas de la 2.ª temporada salen a oscuras, solo con la forma de la carta, sin foto ni nombre.
- **Las que consigues:** salen tal cual son.
- **Código y pruebas:** `src/v44_ocultas.js` y `src/v44.css`, probado por `t44_ocultas.py`.

Atrás, colección por temporadas, hechizos del rival y personajes únicos (v45):
- **El botón de atrás del móvil:** no cierra el juego. Cierra lo que haya abierto, vuelve al menú anterior o abre el menú de la partida, y en el inicio pide pulsar otra vez para salir.
- **Colección:** arriba, solo Cartas, Mazos e Intercambios. Dentro (en Cartas, al editar un mazo y al elegir cartas para un intercambio), la 1.ª o la 2.ª temporada y los filtros por tipo, con Personajes y Especiales en Cartas.
- **Hechizos del rival:** cualquier hechizo o instantánea de un rival sale en grande con lo que hace.
- **Personajes únicos:** solo hay un Personaje, un Elemento y un Lugar de cada en la partida.
- **Código y pruebas:** `src/v45_arreglos.js` y `src/v45.css`, probado por `t45_arreglos.py`.

Cartas en grande, Super Eli y Jose malo nuevos y el minijuego de las pizzas (v46):
- **Ver las cartas en grande:** en Colección y en el evento, tocar una carta tuya (o mantenerla pulsada) la abre en grande, también los Personajes.
- **Cartas nuevas:** las fotos y los textos nuevos de Super Eli (250) y Jose malo, nunca muere (247), en `codigo/assets46/`.
- **Jose malo, nunca muere:** el Jose del cementerio va directo a tu mano, sin buscarlo a ciegas.
- **Super Eli, «Hay que sonreír»:** al atacar con ella, 10 segundos para darle pizzas a tu cara deslizando el dedo hacia arriba. Si sonríe más que la del rival, +2 al ataque. Se juega contra la IA, entre dos en el mismo móvil y en línea, cada uno en su móvil.
- **Código y pruebas:** `src/v46_sonrisas.js` y `src/v46.css`, probados por `t46_sonrisas.py` y `t46_sonrisa_red.py`.

Cada escenario suena a su sitio (v47):
- **Menús:** la guitarra de siempre, también en la terraza del Club.
- **En partida, el sonido de cada sitio, sintetizado en el juego (sin archivos de audio):**
  - **Bar:** bossa de fondo, charla, vasos, cafetera y caja.
  - **Montaña:** viento, árboles, pájaros, cuco y grillos.
  - **Casa rural:** guitarra folk, chimenea, charla, futbolín, dados y cartas.
  - **Cervecería alemana:** polka, jaleo, jarras, palmas y ovaciones.
  - **Playa:** olas, viento, arena y gaviotas.
  - **Plaza Mayor:** una tuna con aplausos, gente, palomas y campanas.
  - **Bar Lucky:** rock y el ambiente de la calle.
- **Vista previa:** en «Ver en 3D» de Premios se oye el escenario.
- **Código y pruebas:** `src/v47_escenas.inc.js` (el motor, dentro de `sfx`) y `src/v47_sonidos.js` (qué suena en cada momento), probados por `t47_sonidos.py`, que graba lo que sale por los altavoces.

El mazo general o cada uno el suyo (v48):
- **Antes de empezar** (partida rápida, evento contra Eli, sala en línea y modo prueba) se elige entre el mazo general, del que roban todos, y el mazo de cada uno: tú, con tu mazo de 40 cartas; las IA, con uno de 40 al azar con las mismas reglas.
- **Modo historia:** siempre con el mazo general.
- **Cómo funciona:** cada mazo lleva el Elemento y el Lugar de su Personaje, las cartas especiales van a mazos al azar y la partida acaba cuando a alguien se le acaba el suyo.
- **Código y pruebas:** `src/v48_mazos.js` y `src/v48.css`, probados por `t48_mazos.py` y `t48_mazos_red.py`.

Los menús, con más personalidad (v49):
- **Estilo:**
  - pergamino con marco de oro y adornos pequeños en las esquinas;
  - cintas rojas para los títulos;
  - letra Crimson Pro con la romana Cinzel;
  - iconos dibujados en vez de emojis;
  - todo centrado y simétrico.
- **Portada:**
  - el escudo al lado del título;
  - el evento y «Cómo se juega» con su barra;
  - JUGAR, con Un jugador y Multijugador sobre su mesa de fieltro;
  - TU CLUB, con Sobres, Colección, Retos y Premios.
  - En el PC, todo en una pantalla.
- **Modo historia:**
  - tiene su propia página, con una fila por capítulo con la foto de su sitio;
  - el cartel de cada capítulo lleva los rivales en medallones con laurel.
- **Pantallas rediseñadas:** Multijugador (escenarios en foto), Sobres, Mi perfil, el tutorial y Retos.
  - El resto del menú hereda la letra, el marco y los botones.
  - La partida no cambia.
- **Código y pruebas:**
  - `src/v49_menu.js` y `src/v49.css`;
  - en `codigo/assets49/`: la letra, el marco, la cinta, los iconos y el fondo desenfocado, generados por `tools/iconos49.py` y `tools/fondo49.py`;
  - probado por `t49_menu49.py`.

Tres celebraciones nuevas en 3D (v50):
- **Explosión:** un núcleo que late y estalla en una bola de fuego con hongo, humo negro, polvo, chispas y cascotes que rebotan. Dos explosiones más pequeñas a los lados y la mesa chamuscada.
- **Mesa en llamas:** brasas que prenden en llamas por todo el tablero, cada vez más, hasta una gran llama en el centro. Luego se apaga y quedan brasas.
- **Cuervos:** una bandada de cuervos 3D da vueltas sobre la mesa y dos pasan rozando la cámara. Uno se posa delante de ti, grazna, salta y se va.
- **Cómo están hechas:**
  - fuego y humo con ruido animado en el shader;
  - llamas con turbulencia;
  - resplandor y chamuscado sobre la mesa;
  - un velo que oscurece el resto;
  - sonidos propios: explosión, fuego, aleteo y graznidos.
- **Premios:** en Celebraciones, con su botón «Ver».
- **Código y pruebas:** `src/v50_fiesta.js` y `src/v50_sonidos.inc.js`, probados por `t50_fiesta50.py`. La prueba para el dibujo, avanza el reloj a mano, saca fotos y graba los sonidos.

Dos celebraciones más (v51):
- **Tu Personaje:** la carta del Personaje con el que juegas sale en grande en el centro, con rayos de luz detrás y un destello que la cruza. Luego te guiña un ojo (el ojo de la foto se cierra de verdad, con una estrellita) y se va. Si lleva gafas de sol, el destello sale en los cristales.
- **Ferlaner loco:** el escudo de Ferlaner, como una moneda gorda, va de un lado a otro de la pantalla, da medias vueltas, rebota con un «boing», tirita y al final se planta de cara en el centro, brilla y se va de un salto.
- **Los guiños:** los prepara `tools/guino51.py` (MediaPipe, con Python 3.12) a partir de las cartas, en `assets51/guino51.json`.
- **Código y pruebas:** `src/v51_fiesta.js` y `src/v51_sonidos.inc.js`, probados por `t51_fiesta51.py`.

El Zurdo, sentado enfrente (v52):
- **Dónde:** solo en el capítulo 1 del modo historia.
- **Qué es:** un muñeco cabezón en 3D del Zurdo, hecho dentro del juego, que sujeta su mano de cartas de verdad. Las manos van a las esquinas del abanico según cuántas cartas tenga.
- **Movimiento:** respira, parpadea y encadena 22 gestos. La primera vuelta dura algo más de cuatro minutos y después se barajan.
- **El canguro:** asoma por detrás de la mesa en cuatro escenas distintas.
- **Código y pruebas:** `src/v52_zurdo.js`, probado por `t52_zurdo52.py`.

El Zurdo de verdad, con su modelo GLB (v53):
- **Qué cambia:** en el capítulo 1 el rival es el modelo `modelos/zurdo.glb`, tal cual viene, con su animación «Partida» de 180 segundos (cascos y canguro incluidos). El muñeco de la v52 queda solo de respaldo por si el GLB no carga.
- **Carga y animación:** `GLTFLoader` de three.js r128, una sola vez; `AnimationMixer` en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Cartas:** las seis del GLB no se dibujan. En sus sitios van las cartas reales de la mano del rival, tantas como tenga.
- **Tamaño:** lo que cabe bajo los paneles de arriba, sin cambiar con el balanceo de la cámara.
- **En la web:** la página pide el GLB aparte (`web.py` lo saca de la copia de trabajo) y `sw.js` lo guarda para jugar sin conexión.
- **Código y pruebas:** `src/v53_zurdo_glb.js` y `src/v53_gltfloader.js`, probados por `t53_zurdo53.py` y `t53_web53.py` (este sirve la web por HTTP).

Alex, con su modelo GLB (v54):
- **Qué cambia:** cuando Alex es tu rival contra la máquina (capítulo 2 y partidas sueltas), en su sitio está el modelo `modelos/alex.glb`, con su clip «Partida» de 180 segundos: cigarro, humo, jarra y beso incluidos.
- **Mismo sistema que el Zurdo:** `rival53()` (en `src/v53_zurdo_glb.js`) crea un rival por GLB, cada uno con su carga, su mezclador y su condición para salir. Solo sale uno a la vez.
- **Con varios rivales:** se sienta en su silla mirando al jugador. Si la silla cae fuera de la pantalla (móvil en vertical), se le corre por el borde de la mesa lo justo para verlo entero.
- **Código y pruebas:** `src/v54_alex.js`, probado por `t70_v54alex54.py` y `t70_web70.py`.

Guille, con su modelo GLB (v55):
- **Qué cambia:** cuando Guille es tu rival contra la máquina (capítulo 2 y partidas sueltas), en su sitio está el modelo `modelos/guille.glb`, con su clip «Partida» de 180 segundos: locomotora, perrito y caricia incluidos.
- **Alex y Guille a la vez:** en el capítulo 2 se ven los dos; la luz de los rivales acompaña al que tiene el turno.
- **Código y pruebas:** `src/v55_guille.js`, probado por `t70_v55guille55.py` y `t70_web70.py`.

El estudio de Nair Leblanc (v56):
- **Qué cambia:** un escenario nuevo, hecho con una foto de 360° del estudio (mismo sistema que el Bar Lucky y la Plaza Mayor).
- **Cómo se consigue:** ganando contra la máquina una partida en la que esté Vir. No se puede comprar.
- **Código y pruebas:** `src/v56_estudio.js` y `tools/pano56.py`, probado por `t70_v56estudio56.py`.

Vir, con su modelo GLB (v57):
- **Qué cambia:** cuando Vir es tu rival contra la máquina, en su sitio está el modelo `modelos/vir.glb`, con su clip de 180 segundos: la firma que se dibuja sobre el tapete y el perrito.
- **Va más arrimada a la mesa** que los otros rivales, para que la firma caiga sobre el tapete.
- **El Zurdo:** el pelo, más rubio.
- **Código y pruebas:** `src/v57_vir.js`, probado por `t70_v57vir57.py` y `t70_web70.py`.

Modo historia de veinte niveles (v58):
- **Qué cambia:** el modo historia son veinte niveles, cada uno contra un solo personaje (Zurdo, Alex, Guille, Virginia… y Sergy el último). Ganar desbloquea al personaje y, si lo tiene, su escenario. Se empieza con Sergy y se elige con quién jugar entre los desbloqueados.
- **Rivales en 3D:** solo con dos jugadores en la mesa (el de enfrente); con tres o más, sillas vacías.
- **Código y pruebas:** `src/v8_historia.js` y `src/v53_zurdo_glb.js`, probado por `t70_v58historia58.py`.

Beto, con su modelo GLB y su piano (v59):
- **Qué cambia:** cuando Beto es tu rival (nivel 10 y partidas de dos), en su sitio está el modelo `modelos/beto.glb`, con su clip de 180 segundos: el teclado sobre la mesa y el móvil.
- **Sonido:** `modelos/beto_piano.mp3` suena al compás del clip y obedece al silencio y a los volúmenes del juego.
- **Código y pruebas:** `src/v59_beto.js`, probado por `t70_v59beto59.py` y `t70_web70.py`.

Román, con su modelo GLB (v60):
- **Qué cambia:** cuando Román es tu rival (nivel 17 y partidas de dos), en su sitio está el modelo `modelos/roman.glb`, con su clip de 180 segundos: las dos soldaduras y la caja de herramientas, sobre la mesa.
- **Código y pruebas:** `src/v60_roman.js`, probado por `t70_v60roman60.py` y `t70_web70.py`.

Eli, con su modelo GLB (v61):
- **Qué cambia:** en el combate contra Eli del evento de la 2.ª temporada (y en partidas de dos en las que sea la rival), en su sitio está el modelo `modelos/eli.glb`, con su clip de 180 segundos: el plato de pasta y las dos banderas.
- **Código y pruebas:** `src/v61_eli.js`, probado por `t70_v61eli61.py` y `t70_web70.py`.

Laura, con su modelo GLB (v62):
- **Qué cambia:** en el nivel 18 del modo historia (y en partidas de dos en las que Laura sea la rival), en su sitio está el modelo `modelos/laura.glb`, con su clip de 180 segundos: el gato siamés y el portátil.
- **Código y pruebas:** `src/v62_laura.js`, probado por `t70_v62laura62.py` y `t70_web70.py`.

Jose Angel, con su modelo GLB (v63):
- **Qué cambia:** en el nivel 11 del modo historia (y en partidas de dos en las que Jose Angel sea el rival), en su sitio está el modelo `modelos/jose_angel.glb`, con su clip de 180 segundos: el plátano, el antifaz y la bandera de Canarias.
- **Código y pruebas:** `src/v63_jose_angel.js`, probado por `t70_v63jose_angel63.py` y `t70_web70.py`.

Celes, con su modelo GLB (v64):
- **Qué cambia:** en el nivel 8 del modo historia (y en partidas de dos en las que Celes sea el rival), en su sitio está el modelo `modelos/celes.glb`, con su clip de 180 segundos: el móvil y la esfera de la que sale el mono.
- **La esfera:** el GLB publicado sale de `tools/esfera64.py`, que la convierte en una cápsula propia del juego (otros colores, sin botón, nodo «Esfera»).
- **Código y pruebas:** `src/v64_celes.js`, probado por `t70_v64celes64.py` y `t70_web70.py`.

Sergy, con su modelo GLB (v65):
- **Qué cambia:** en el nivel 20 del modo historia (y en partidas de dos en las que Sergy sea el rival), en su sitio está el modelo `modelos/sergy.glb`, con su clip de 180 segundos: la guitarra y el cuadro de la bahía, que se va pintando.
- **Código y pruebas:** `src/v65_sergy.js`, probado por `t70_v65sergy65.py` y `t70_web70.py`.

Kike, con su modelo GLB (v66):
- **Qué cambia:** en el nivel 5 del modo historia (y en partidas de dos en las que Kike sea el rival), en su sitio está el modelo `modelos/kike.glb`, con su clip de 180 segundos: la bandera de Alemania y el avión turquesa.
- **Código y pruebas:** `src/v66_kike.js`, probado por `t70_v66kike66.py` y `t70_web70.py`.

Elvira, con su modelo GLB y su silbido (v67):
- **Qué cambia:** en el nivel 7 del modo historia (y en partidas de dos en las que Elvira sea la rival), en su sitio está el modelo `modelos/elvira.glb`, con su clip de 180 segundos: el águila, la manguera y el silbido.
- **El silbido suena:** el MP3 viene dentro del GLB; se decodifica una vez y suena por el bus de efectos, enganchado al segundo del clip (`src/v67_sonidos.inc.js`).
- **Código y pruebas:** `src/v67_elvira.js`, probado por `t70_v67elvira67.py` y `t70_web70.py`.

Naiara, con su modelo GLB (v68):
- **Qué cambia:** en el nivel 13 del modo historia (y en partidas de dos en las que Naiara sea la rival), en su sitio está el modelo `modelos/naiara.glb`, con su clip de 180 segundos: el patito y el saludo con la insignia.
- **La insignia:** el GLB publicado sale de `tools/insignia68.py`, que la cambia por una de campamento propia del juego.
- **Código y pruebas:** `src/v68_naiara.js`, probado por `t70_v68naiara68.py` y `t70_web70.py`.

Mario, con su modelo GLB y su claxon (v69):
- **Qué cambia:** en el nivel 12 del modo historia (y en partidas de dos en las que Mario sea el rival), en su sitio está el modelo `modelos/mario.glb`, con su clip de 180 segundos: el volante de camión y la cajetilla.
- **El claxon suena:** el MP3 viene dentro del GLB y suena a los 26, 33 y 141 s del clip por el bus de efectos, como el silbido de Elvira.
- **Código y pruebas:** `src/v69_mario.js`, probado por `t70_v69mario69.py` y `t70_web70.py`.

Nacho, con su modelo GLB (v70):
- **Qué cambia:** en el nivel 6 del modo historia (y en partidas de dos en las que Nacho sea el rival), en su sitio está el modelo `modelos/nacho.glb`, con su clip de 180 segundos: la pala de pádel con la pelota y la pancarta de «Soy buenísimo».
- **Código y pruebas:** `src/v70_nacho.js`, probado por `t70_nacho70.py` y `t70_web70.py`.
- **Copia ligera:** desde la v66, `build_vNN.py` escribe además `club_de_campo_vNN_ligero.html`, sin los GLB dentro, para las pruebas que no miran a los rivales.

### Tu partida y tu colección
Se guardan en el navegador de cada dispositivo. El móvil y el ordenador llevan cada uno su propia colección.

## Qué hay en el repositorio
| Ruta | Qué es |
|---|---|
| `index.html` | El juego (es lo que se abre en la web) |
| `cartas.js` | Las imágenes de las cartas, aparte para que ningún archivo pase de 25 MB |
| `manifest.webmanifest`, `sw.js`, `iconos/` | Para instalarlo en el móvil y jugar sin conexión |
| `robots.txt` | Para que no aparezca en los buscadores |
| `CHANGELOG.md`, `historial/` | Qué trae cada versión |
| `codigo/` | Todo lo necesario para volver a construir el juego |

## Construir una versión nueva
Desde `codigo/` (hace falta Python 3; para las pruebas, Node y Playwright):

```bash
python3 build_v70.py                      # crea codigo/club_de_campo_v70.html
node tools/syn.js club_de_campo_v70.html   # comprueba que no hay errores de sintaxis
python3 web.py club_de_campo_v70.html      # crea ../index.html y ../cartas.js, listos para la web
```

Después, sube `index.html` y `cartas.js` con un commit: la web se actualiza sola en uno o dos minutos. Si cambias `sw.js`, sube el número de `CACHE` para que los móviles cojan la versión nueva.

### Estructura de `codigo/`
- **`v5.html`**: la base, con las cartas y sus imágenes.
- **`imagenes_v29.json`**: correcciones de las fotos de las cartas (qué carta usa la foto guardada con otra clave y qué fotos se quitan porque eran de otra carta). `build_v29.py` y `build_v30.py` las aplican al construir; `t30_fotos.py` lo comprueba.
- **`src/`**: un módulo por cada mejora (v6 a v70), con su CSS.
- **`assets9/`, `assets13/`, `assets15/`, `assets19/`, `assets20/`, `assets21/`**: caras, escenarios, botellas, logo, logos de los tapetes y fundas, y las fotos de 360° de los escenarios con sus originales (`assets21/fuentes`).
- **`build_v70.py`**: junta la base y los módulos en un único HTML (los `build_vN.py` anteriores construyen cada versión).
- **`tools/`**: scripts auxiliares (recortes de botellas, logo, iconos, comprobador de sintaxis y `pano21.py`, que prepara las fotos de 360° de los escenarios).
- **`t21_*.py` y `t21r_*.py`**: pruebas visuales y de regresión (las `t15_*` a `t20_*` son las de versiones anteriores). Las referencias de habilidades y cartas están en `pruebas_ref/`.
