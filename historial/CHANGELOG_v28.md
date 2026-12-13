# Club de Campo · v28 · Premios por intercambiar: ClubCamperas y tres fundas nuevas

**Juego:** `index.html` + `cartas.js` (en la web) · `codigo/club_de_campo_v28.html` al construirlo
**Base:** v27

## 1. Intercambiar tiene premio
- El juego cuenta tus intercambios, tanto los en directo como los de código (los que ya tenías hechos también cuentan).
- En **Retos y recompensas** hay tres retos nuevos:
  - **Haz tu primer intercambio** → **100 🏅** y la **funda de Lucky Luke**.
  - **Haz 5 intercambios** → **300 🏅** y la **funda de San Mikel Oyarzabal**.
  - **Haz 20 intercambios** → **1.000 🏅** y la **funda de España**.
- Cuando desbloqueas una funda te sale un aviso. Si es en un intercambio en directo, aparece dentro de la animación: «🎁 ¡Funda … desbloqueada! · … 🏅 para recoger en Retos».
- Estas tres fundas no se compran: solo se consiguen intercambiando. Hasta entonces salen en gris en **Premios → Fundas**, con lo que llevas (por ejemplo, «Haz 20 intercambios (5/20)»).

## 2. Las tres fundas (con su versión para las cartas de Personaje)
- **Lucky Luke**: el dibujo que mandaste, recortado sin el fondo, sobre el amarillo de sus tebeos, con rayos y su sombra en el suelo. La de Personaje, en blanco con el rojo del pañuelo.
- **San Mikel Oyarzabal**: el cuadro entero («Yo tengo un ángel que protege de los envidiosos»). La de Personaje, en blanco con el cuadro en un marco dorado.
- **España**: granate con el escudo dorado y sus dos estrellas, como la imagen que mandaste. La de Personaje, en blanco con el escudo granate.

## Otros
- El reto **«Gana tu primera partida en línea»** (+300 🏅) ya no pone «Próximamente»: cuenta en el móvil de cada uno.

## Pruebas
- `t28_fundas.py`: las seis caras, bloqueadas al principio, desbloqueo con 1, 5 y 20 intercambios, ClubCamperas de los retos, aviso dentro de la animación, intercambios que ya estaban apuntados, funda puesta en la mesa y victoria en línea contada una vez.
- Todo lo anterior (en línea, partidas enteras, mirar en el turno de otro, intercambio, versiones) y las regresiones de un jugador: iguales.
