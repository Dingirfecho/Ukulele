# Apps de iPhone y Android

Envuelven la web (`apps/web`) con [Capacitor](https://capacitorjs.com). Todo va dentro de la app y funciona sin conexión, salvo las cuentas. Hace falta Node.js 24.

- `npm ci && npm run sync` copia `apps/web` a las dos apps.
- **Compilar apps** (Actions) compila las dos sin firmar en cada cambio y deja un `.apk` para probar en un Android.
- **Publicar apps** (Actions, a mano) firma y sube a TestFlight y a Google Play. Necesita los secrets que lista el archivo del workflow, los mismos de las otras apps salvo la clave de Android.
- Identificador: `fit.aiq.ukepath`. Nombre: `Uke Path`, elegido por Federico el 26 de diciembre de 2026. Pasos para las tiendas: `PUBLICAR.md`.
