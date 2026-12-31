# Fichas de las tiendas, campo por campo

Los textos están en `store/textos.json`. Los workflows **Cargar ficha de Apple** y **Cargar ficha de Google Play** suben textos, capturas, precio y países; las declaraciones se completan a mano. Lo marcado con **(Federico)** es una declaración tuya: revisala antes de enviarla.

## Datos comunes

| Campo | Valor |
|---|---|
| Nombre | Uke Path: Learn Ukulele (traducido en cada idioma). Bajo el ícono: Uke Path |
| Identificador | fit.aiq.ukepath |
| Versión | 1.0.0 |
| Idioma principal | Inglés (en-US) |
| Categoría | App Store: Música, y Educación como segunda. Google Play: Música y audio |
| Precio | Gratis, sin compras ni publicidad |
| Sitio y soporte | https://dingirfecho.github.io/Ukulele/ |
| Privacidad | https://dingirfecho.github.io/Ukulele/apps/web/privacidad.html |
| Copyright | 2026 Federico Andino **(Federico)** |

## Datos que recoge

Sólo si la persona crea una cuenta, que es opcional. Son iguales en las dos tiendas. **(Federico)**

| Dato | Apple | Google Play |
|---|---|---|
| Correo | Contact Info, Email Address | Información personal, Dirección de correo |
| Identificador de la cuenta | Identifiers, User ID | Información personal, IDs de usuario |
| Nombre del personaje (texto libre) | Contact Info, Name | Información personal, Nombre |
| Lecciones hechas, plan, puntajes y ajustes | Usage Data, Product Interaction | Actividad en la app, Interacciones |

- Finalidad: funcionamiento de la app (App Functionality; en Google, además, gestión de la cuenta). Vinculados a la persona. **No** se usan para seguimiento ni se comparten.
- Cifrados en tránsito: sí. Se pueden borrar: sí, en Cuenta, "Borrar mi cuenta". Dirección para pedirlo desde afuera: la página de privacidad.
- El sonido del micrófono se analiza en el aparato y no se envía: no se declara como dato recogido.

## App Store

- **Capturas:** `store/screenshots/<idioma>/iphone` en 6,9" y `ipad` en 13".
- **Cifrado:** ya declarado en la app.
- **Content Rights:** sí, hay contenido de terceros y con derecho a usarlo. Las canciones con melodía o letra y las obras clásicas son de dominio público. De las canciones modernas sólo hay título, artista, acordes, ritmo y partes, casi todas de ChoCo (CC BY 4.0): nada de letra, melodía ni grabación. La tipografía tiene licencia OFL. **(Federico)**
- **Inicio de sesión para revisión:** no hace falta.
- **Edad:** todo No o None. **(Federico)**
- **Comerciante en la UE (DSA):** la misma respuesta que en tus otras apps. **(Federico)**
- **Notas:** `store/notas-apple.txt`. Explican cómo probar todo sin tener un ukelele y qué incluyen las canciones modernas.

## Google Play

- **Tipo:** App, gratis. **Capturas:** `store/screenshots/<idioma>/android`. **Ícono y banner:** `store/play-icon-512.png` y `store/play-banner-1024x500.png`.
- **Acceso a la app:** todo disponible sin cuenta. Aclarar que las canciones, acordes y tablaturas se abren libremente, y que en el camino diario la canción se aprueba con 67 puntos, tocando un ukelele frente al micrófono.
- **Anuncios:** no.
- **Clasificación (IARC):** categoría de todas las demás apps. Todo no. **(Federico)**
- **Público:** 13 años o más. No está dirigida a niños. **(Federico)**
- **Permisos:** micrófono, para el afinador, los acordes, el puntaje y grabarse; notificaciones, para el recordatorio diario que la persona activa.
- **Apps de salud, noticias, finanzas, gobierno, identificador de publicidad:** no.
- **Contenido creado con IA, si lo pregunta:** los textos, las traducciones, los ejercicios y el código se hicieron con ayuda de IA. **(Federico)**
