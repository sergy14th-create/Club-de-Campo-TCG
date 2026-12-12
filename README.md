# Club de Campo · Gran partida de naipes

Juego de cartas coleccionables en 3D de la pandilla: tratos, hechizos, combates, sobres, modo historia contra la IA y premios para desbloquear (escenarios, tapetes, fundas, jarras, fichas…).

**Versión actual:** v24 · ver [CHANGELOG.md](CHANGELOG.md) y el [historial](historial/).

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

### Quién está en línea (Firebase)
El contador «🟢 N en línea» del menú usa Firebase (Realtime Database e inicio de sesión anónimo). Pon la configuración web del proyecto (el objeto `firebaseConfig`, en JSON) en `codigo/firebase_config.json` y vuelve a construir. Las reglas de la base de datos solo dejan a cada usuario escribir su propia entrada en `presencia/`. Sin ese archivo, el contador no aparece. Ya está puesta la del proyecto **club-de-campo-1e175** (región europe-west1). Reglas que deben estar publicadas en Realtime Database → Reglas:

```json
{
  "rules": {
    "presencia": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "newData.hasChildren(['n','t']) && newData.child('n').isString() && newData.child('n').val().length <= 40"
      }
    }
  }
}
```

Y en Authentication: inicio de sesión **Anónimo** habilitado.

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
python3 build_v24.py                      # crea codigo/club_de_campo_v24.html
node tools/syn.js club_de_campo_v24.html   # comprueba que no hay errores de sintaxis
python3 web.py club_de_campo_v24.html      # crea ../index.html y ../cartas.js, listos para la web
```

Después, sube `index.html` y `cartas.js` con un commit: la web se actualiza sola en uno o dos minutos. Si cambias `sw.js`, sube el número de `CACHE` para que los móviles cojan la versión nueva.

### Estructura de `codigo/`
- **`v5.html`**: la base, con las cartas y sus imágenes.
- **`src/`**: un módulo por cada mejora (v6 a v24), con su CSS.
- **`assets9/`, `assets13/`, `assets15/`, `assets19/`, `assets20/`, `assets21/`**: caras, escenarios, botellas, logo, logos de los tapetes y fundas, y las fotos de 360° de los escenarios con sus originales (`assets21/fuentes`).
- **`build_v24.py`**: junta la base y los módulos en un único HTML (los `build_vN.py` anteriores construyen cada versión).
- **`tools/`**: scripts auxiliares (recortes de botellas, logo, iconos, comprobador de sintaxis y `pano21.py`, que prepara las fotos de 360° de los escenarios).
- **`t21_*.py` y `t21r_*.py`**: pruebas visuales y de regresión (las `t15_*` a `t20_*` son las de versiones anteriores). Las referencias de habilidades y cartas están en `pruebas_ref/`.
