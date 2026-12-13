# Página de cumpleaños ❤️

Una carta animada para alguien especial. HTML + CSS + Bootstrap 5 + JavaScript, sin instalaciones ni internet.

## Cómo verla

Abre `index.html` con doble clic. Listo.

## Qué trae

- **Sobre sellado** que se abre al tocar el sello.
- **Título animado** con tus palabras, estrellas titilantes y corazones flotando de fondo.
- **La carta completa**, que va apareciendo párrafo a párrafo mientras se hace scroll, con una línea de luz que guía la lectura.
- **Frases clave resaltadas** con un subrayado que se dibuja solo.
- **Mensaje final** con confeti automático.
- **Pastel interactivo**: se pide un deseo y se soplan las velas (con el botón o tocando cada vela).
- Toca cualquier parte de la página y salen corazones.
- Se adapta a celular, tablet y computador.
- Respeta la opción "reducir movimiento" del sistema (accesibilidad).

## Personalizar (todo en `js/config.js`)

| Opción   | Qué hace                                                                 |
|----------|--------------------------------------------------------------------------|
| `NOMBRE` | Su nombre: "Para Ana" en el sobre y "Feliz cumpleaños, Ana" en el saludo |
| `FIRMA`  | Tu firma al final de la página                                           |
| `MUSICA` | Ruta de un MP3 de fondo, por ejemplo `assets/musica.mp3`                 |

**Música:** guarda tu canción dentro de la carpeta `assets/` y escribe su ruta en `MUSICA`.
Aparecerá un botón de sonido arriba a la derecha. La música empieza cuando ella abre el sobre.

**Truco del nombre:** sin editar nada, puedes mandar el enlace así: `https://tu-pagina.com/?para=Ana`

## Cambiar el texto

Está en `index.html`, dentro de `<article class="linea-tiempo">`. Cada párrafo es un `<p class="parrafo reveal">`.
Para resaltar una frase, envuélvela así: `<span class="resalta">tu frase</span>`.

## Cambiar los colores

Al inicio de `css/styles.css` están las variables (`--rosa`, `--oro`, `--noche`...). Cámbialas y toda la página sigue el nuevo color.

## Publicarla para mandarle el enlace

Opciones gratuitas, sin tarjeta:

1. **Netlify Drop** (la más fácil): entra a `app.netlify.com/drop` y arrastra esta carpeta completa.
2. **GitHub Pages**: sube la carpeta a un repositorio y activa Pages en *Settings → Pages*.
3. **Vercel**: importa la carpeta y despliega.

La página incluye `noindex`, así que no aparece en Google: solo la ve quien tenga el enlace.

## Estructura

```
index.html          → contenido y texto de la carta
css/styles.css      → todos los estilos y animaciones
css/fonts.css       → tipografías locales
js/config.js        → nombre, firma y música
js/main.js          → sobre, partículas, confeti, scroll, pastel
vendor/             → Bootstrap 5 y Bootstrap Icons (copia local)
fonts/              → Great Vibes, Cormorant Garamond y Quicksand
assets/             → aquí va tu música (opcional)
```
