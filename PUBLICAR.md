# Cómo publicar Uke Path

Todo se hace desde GitHub, con el navegador. No hace falta una Mac. Las dos apps llevan adentro la misma web (`apps/web`).

- Identificador: `fit.aiq.ukepath`. **No se puede cambiar después del primer envío.**
- Nombre en las tiendas: `Uke Path: Learn Ukulele`. Bajo el ícono: `Uke Path`.
- La versión está en `apps/app/package.json`; el número de build sube solo.

## Una sola vez

**1. Cargar las claves** en [Settings, Secrets and variables, Actions](https://github.com/Dingirfecho/Ukulele/settings/secrets/actions). Nunca van en un chat ni en el repo. Las de Apple y `GOOGLE_PLAY_STORE` son las mismas de Maratón de la Muzza y Oss!, pero GitHub las guarda por repositorio.

| Secret | Qué es |
|---|---|
| `APPLE_APP_STORE` | todo el texto del archivo `.p8` de la clave con rol **Admin** |
| `APPLE_KEY_ID`, `APPLE_ISSUER_ID` | App Store Connect, Users and Access, Integrations |
| `APPLE_TEAM_ID` | developer.apple.com, Membership |
| `ANDROID_KEYSTORE_PASSWORD` | una contraseña nueva de 20 caracteres o más, guardada en un gestor de contraseñas |
| `ANDROID_KEYSTORE` | sale del paso 2 |
| `GOOGLE_PLAY_STORE` | el JSON de la cuenta de servicio, que necesita permiso sobre esta app en Play Console |

**2. Crear la clave de Android.** En Actions, correr **Crear clave de Android**. Al pie de la ejecución, descargar `clave-android`, cargar todo el texto de `ANDROID_KEYSTORE.txt` como `ANDROID_KEYSTORE`, guardar el `.jks` en un lugar seguro y borrar ese archivo de la ejecución.

**3. Crear la app en las tiendas.** Correr antes **Cargar ficha de Apple**: registra el identificador y termina en error avisando que falta crear la app. Después crearla en App Store Connect (Apps, botón +) y en Play Console (Crear app). Idioma principal: inglés de Estados Unidos.

## Cada versión

1. **Publicar apps**, en Actions. El iPhone llega a TestFlight. En Android, la primera vez: desmarcar *Subir a Google Play*, descargar `android-aab` y subirlo a mano en *Prueba interna*. Desde la segunda sube solo.
2. **Cargar ficha de Apple** y **Cargar ficha de Google Play**: textos, capturas, precio, países y último build. No envían nada a revisión.
3. Grabar el video en un iPhone real, desde que se abre la app: permiso de micrófono, una canción con puntaje, crear una cuenta y borrarla. Adjuntarlo **antes** de enviar, porque después el campo se bloquea.
4. **Enviar a revisión de Apple**: sin marcar la casilla, carga las declaraciones y las notas (`store/notas-apple.txt`); con la casilla marcada, además envía. App Privacy se publica a mano en App Store Connect.
5. En Google Play, completar los formularios y los países con `store/FICHAS.md` y enviar a mano.

## Antes del lanzamiento

- Supabase, Authentication: un SMTP propio y `https://dingirfecho.github.io/Ukulele/apps/web/` en Redirect URLs. Sin eso no funciona recuperar la contraseña.
- Sacar `noindex` de `apps/web/index.html`.

## Probar sin las tiendas

**Compilar apps**, en Actions, arma las dos sin claves. Al pie de la ejecución queda `ukulele-prueba-apk`, que se instala directo en un Android. Si cambian las pantallas, `store/make-screenshots.mjs` rehace las capturas.
