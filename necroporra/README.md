# La Necroporra 2027

Registro de la Necroporra de la pandilla: cada jugador elige a tres famosos (difícil, 5 puntos; medio, 3; fácil, 1). Cualquiera con el enlace ve las papeletas, la clasificación y el registro de aciertos. El administrador edita desde la propia web y los cambios se guardan en esta carpeta (`data.json` y `fotos/`).

## Enlace

https://sergy14th-create.github.io/Club-de-Campo-TCG/necroporra/

## Token (una sola vez)

Es lo que permite a la web guardar en el repositorio. Solo lo tienes tú.

1. GitHub: foto de perfil > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. *Repository access*: **Only select repositories** > `Club-de-Campo-TCG`.
3. *Permissions > Repository permissions > Contents*: **Read and write**.
4. *Expiration*: la más larga que te deje. Si caduca, creas otro y lo pegas.
5. **Generate token** y copia el texto que empieza por `github_pat_`.

## Modo administrador

1. Abre el enlace y pulsa **Entrar como administrador**. Contraseña: `4321`.
2. **Ajustes de GitHub**: el usuario, el repositorio y la carpeta ya salen rellenos; pega el token y **Guardar ajustes**. Se guarda solo en ese dispositivo (repítelo en cada móvil u ordenador desde el que administres).
3. **Añadir jugador**: nombre, sus tres famosos y **Poner foto** en cada uno (en el móvil abre la galería).
4. **Publicar cambios**. El enlace público se actualiza en un minuto aproximadamente.
5. Durante el año: marca **Acertado** en la elección que toque, ajusta la fecha y **Publicar cambios**. Aparece el tic verde, se suman los puntos y queda anotado en el registro. Si varios jugadores eligieron a la misma persona, se marcan todos a la vez.

6. **Acertantes de 2026**: al final de la página, pulsa **Añadir acertante de 2026**, escribe su nombre y los personajes que acertó (con foto si quieres; **Añadir otro personaje** si acertó más de uno) y **Publicar cambios**. El apartado solo se muestra al público cuando hay alguien apuntado.

Mientras no pulses **Publicar cambios**, lo que edites se guarda solo en tu dispositivo.

## Sin token

**Descargar copia** baja un `data.json` con todo (fotos incluidas). Súbelo a mano a esta carpeta sustituyendo al anterior. **Cargar copia** hace lo contrario.

## Sobre la contraseña

`4321` solo abre los controles de edición y está escrita en `index.html` (constante `CLAVE_ADMIN`). Lo que de verdad impide que otro modifique el registro es el token: sin él nadie puede publicar aunque sepa la contraseña.
