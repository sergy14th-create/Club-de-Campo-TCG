# Club de Campo · v57 · Vir, con su modelo GLB, y el Zurdo más rubio

**Juego:** `index.html` + `cartas.js` + `modelos/zurdo.glb`, `alex.glb`, `guille.glb` y `vir.glb` (en la web) · `codigo/club_de_campo_v57.html` al construirlo
**Base:** v56

## Vir
Cuando Vir (Virginia) es tu rival contra la máquina, en su sitio está su modelo `Vir_Club_de_Campo_180s_v2.glb`, tal cual viene. No estaba en el juego en 3D: es su primera versión, hecha directamente con el archivo v2.

- **Cuándo sale:** capítulos 7 y 8 del modo historia y partidas sueltas en las que te toque de rival.
- **Archivo:** `modelos/vir.glb` (4,4 MB). Se carga con `GLTFLoader` una sola vez, la primera vez que hace falta.
- **Animación:** su propio `AnimationMixer` con el clip «Partida» (180 s), en bucle infinito, a velocidad 1 y con tiempo real. No se reinicia con los turnos.
- **Nada añadido por fuera:** ni caricia, ni boca, ni parpadeos, ni controles de mirada. Todo lo mueve el clip.
- **Cartas:** como con Guille. Las seis del GLB no se dibujan; en sus sitios van las cartas reales de su mano, con el dorso del juego.

### La firma
- **Dos veces por vuelta** (del 18,5 al 34 y del 118,5 al 134): coge la máquina con la derecha, el abanico se queda en el aire y la firma se dibuja poco a poco sobre el tapete. Hacia el 32,5 y el 132,5 está entera; luego se retira y no deja restos.
- **Es la malla del GLB** (`Firma_Vir`, con su esqueleto de 118 trazos): no hay fuente de texto, ni dibujo aparte, ni pegatina.
- **Se lee desde tu sitio** cuando Vir está enfrente.

### Sentada a la mesa
- **Vir va más arrimada que los demás.** Su modelo trae la firma a la altura de la mesa, así que el contenedor entero se arrima y se baja lo justo para que el centro de la firma caiga sobre el tapete, por dentro del canto de cuero. Con el encuadre de los otros rivales la firma quedaba en el aire, fuera de la mesa.
- **El 35 % se aplica una sola vez** y el GLB va a escala 1; no se centra ni se normaliza por su caja.
- **La zona de la firma está libre:** no pisa cartas ni fichas.

### El perrito
- **Del 75,5 al 91,5.** Hacia el 81,5 se miran con los ojos abiertos y hacia el 84 sonríen los dos. Vir no suelta el abanico.
- **Sin clics:** la máquina, la firma y el perrito no reciben toques.

## El Zurdo, más rubio
- El pelo del Zurdo pasa de castaño oscuro a rubio oscuro. Solo cambia el color de ese material al cargarlo; el GLB no se toca. Cejas y barba, como estaban.

## Archivos
- **Nuevos:** `modelos/vir.glb`, `codigo/src/v57_vir.js`, `codigo/build_v57.py`, `codigo/t57_vir57.py`.
- **Cambiados:** `codigo/src/v53_zurdo_glb.js` (apoyo sobre la mesa y colores por material), `codigo/web.py`, `sw.js` (caché `club-de-campo-v55`, con `modelos/vir.glb`), `index.html`.
- **Pruebas:** las `t56_*` pasan a `t57_*`; `t57_web57.py` comprueba también el GLB de Vir.

## Comprobado
- **`t57_vir57.py`: todo bien.** Carga única y mezclador propio; bucle y tiempo real; los 180 s paso a paso (cartas de espaldas, dentro de la pantalla, sin taparse, pies ocultos, cabeza bajo los avisos); manos y pesos de `Pose_R`; sonrisa a los 4,4 s; las dos firmas (máquina en la mano, trazos 22 → 60 → 99 → 118, sin restos a los 0, 40, 80, 140 y 179,5 s, la segunda igual que la primera, la punta a ras del tapete); el perrito (ojos abiertos al 81,5, sonrisa al 84, manos en el abanico); la firma sobre el tapete, dentro del canto y sin pisar cartas; empalme 179–180 → 0; cambio entre Vir, Alex, el Zurdo y Guille sin duplicados; capítulo 8 en PC y en móvil; fallo del GLB.
- **`t57_web57.py`: todo bien.** En la web cada GLB se pide una sola vez y el de Vir no va dentro de la página.
- **Guille, Alex, el Zurdo, el tamaño fijo y el estudio:** sus pruebas siguen pasando.
- **Resto de la batería:** todo bien. `t57_red2.py` falló en la tanda y pasó al repetirla sola; `t57_web57.py` falló por una errata de la propia prueba, corregida, y pasa. `t57r_bot.py` sigue dando hash distinto, como desde la v51.
- **Referencias de reglas:** habilidades 44 de 44 y cartas 41 de 41, idénticas.
- **A ojo:** capturas en móvil y PC y un vídeo de muestra (3–6, 18–35,5 y 79–88 s).

**Una diferencia con lo pedido:** el GLB solo trae pista de pesos para `Pose_R` (la mano de la máquina); `Pose_L` conserva sus morph targets pero el clip no los anima, y no se ha añadido nada.

## Sin comprobar
- En un móvil Android real y en la propia página de GitHub Pages.
- El rendimiento: la máquina de pruebas no tiene tarjeta gráfica.
