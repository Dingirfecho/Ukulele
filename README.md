# Uke Path

App y plataforma online para aprender ukelele tocando. En seis idiomas: inglés, español, portugués, francés, griego e hindi.

- **Camino**: 16 lecciones, del primer sonido al rasguido de isla.
- **Tabs**: tablaturas en 7 géneros, 4 niveles cada uno.
- **Canciones**: 7, todas de dominio público, con melodía, letra y rasguido.
- **Acordes**: 23, con diagrama, sonido y un oído que dice si lo tocaste bien.
- **Afinador** por micrófono, con Sol agudo o grave.
- **Cuentas** opcionales para llevar el avance a cualquier aparato.

Online: https://dingirfecho.github.io/Ukulele/ · Tiendas: `PUBLICAR.md` y `store/`

## Desarrollo

No hay paso de compilación. `npm run web` sirve la app en http://localhost:8080 y `npm test` corre las pruebas.

| Dónde | Qué |
|---|---|
| `apps/web/js/musica.js` | acordes, canciones, afinador y reconocimiento de acordes |
| `apps/web/js/tabs.js` | tablaturas (el formato está explicado arriba del archivo) |
| `apps/web/js/sonido.js` | cuerdas sintetizadas, metrónomo, reproductor, micrófono |
| `apps/web/js/cuenta.js` | avance local y cuentas |
| `apps/web/textos/` | un archivo por idioma, todos con las mismas claves |
| `supabase/uku.sql` | tablas y permisos |

Para salir a la luz: quitar `noindex` de `apps/web/index.html`.
