# ALTÉRIA RESIDENCES · Showroom virtual

Sitio estático en HTML, CSS y JavaScript puro. No usa React, Vite ni ninguna librería, así que **no hay nada que instalar ni compilar**: se sube tal cual.

Recorrido: entrada → video 1 → video 2 → edificio (elegir piso, con vista frontal y laterales) → video 3 → planta con 4 tipologías → sala, kitchenette y dormitorio, de día y de noche. Incluye tabla de disponibilidad, fichas, comparación y solicitud de visita.

## Publicarlo gratis en GitHub Pages

1. Entra a [github.com/new](https://github.com/new) y crea un repositorio, por ejemplo `alteria-residences`. Elige **Public**: con el plan gratuito, GitHub Pages solo funciona en repositorios públicos.
2. En el repositorio elige **Add file → Upload files** (o el enlace *uploading an existing file* si está vacío).
3. Abre esta carpeta en tu computadora, selecciona **todo su contenido** (`index.html`, los demás archivos y la carpeta `media`) y arrástralo a la página. Sube el contenido, no la carpeta que lo envuelve: `index.html` debe quedar en la raíz del repositorio.
4. Espera a que terminen de subir todos los archivos y pulsa **Commit changes**.
5. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, en **Branch** elige `main` y `/ (root)`, y pulsa **Save**.
6. Espera unos minutos (hasta 10). La dirección será `https://TU-USUARIO.github.io/alteria-residences/`.

Con Git, desde esta carpeta:

```bash
git init -b main
git add .
git commit -m "Showroom ALTÉRIA RESIDENCES"
git remote add origin https://github.com/TU-USUARIO/alteria-residences.git
git push -u origin main
```

Para actualizarlo, sube otra vez los archivos que cambiaste. Si sigues viendo la versión anterior, recarga con Ctrl + F5.

## Verlo en tu computadora

Abre `index.html` con doble clic.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `index.html` | Estructura de la página |
| `estilo.css` | Diseño y adaptación a cada pantalla |
| `datos.js` | **Textos, fichas, precios, fotos, WhatsApp y correo** |
| `disponibilidad.js` | **Departamentos vendidos y reservados** (hoy es un ejemplo) |
| `recorrido.js` | Navegación, videos, planta e interiores |
| `sonido.js` | Sonidos de interfaz, generados por el navegador |
| `media/` | Videos, renders, música, tipografías e icono |
| `.nojekyll` | Le indica a GitHub que publique los archivos sin procesarlos. Es un archivo oculto; si no se sube, el sitio funciona igual |

## Cambios frecuentes

- **Contacto:** en `datos.js`, completa `CONTACTO`. Mientras esté vacío, la solicitud de visita solo se puede copiar. El sitio no guarda datos de nadie.
- **Precio por tipología:** el campo `precio` de cada una en `datos.js`.
- **Velocidad de los movimientos:** en `datos.js`, `velocidadVideos` (videos 1 y 2), `velocidadGiros` (vistas laterales) y `velocidadVuelo` (bajada a la planta). 1 es la original.
- **Vistas del edificio:** cada una usa dos archivos de `media/`, `giro-*.mp4` (la cámara va del frente a esa vista y regresa) y `vista-*.jpg` (la vista quieta). El sombreado de pisos está medido sobre esas imágenes; si las cambias, hay que volver a medirlo en `recorrido.js`.
- **Encuadre de cada render:** `encuadre` en `datos.js` marca la parte que siempre se ve completa. Si la pantalla tiene otra proporción, la foto se reduce lo justo y el espacio que sobra se completa con su propio reflejo desenfocado.
- **Televisor:** el sitio agranda textos y botones si reconoce el navegador de un televisor. Si conectas una computadora al televisor, agrega `?tv` al final de la dirección.

GitHub distingue mayúsculas de minúsculas: `Sala.jpg` y `sala.jpg` son archivos distintos. Escribe el nombre igual en `datos.js`.

## Límites de GitHub Pages

- Con el plan gratuito el repositorio es público: cualquiera puede ver y descargar los archivos.
- Hasta 1 GB por sitio y unos 100 GB de tráfico al mes. Este proyecto pesa cerca de 57 MB, unas 1,750 visitas completas al mes.
- Al subir desde el navegador, cada archivo puede pesar hasta 25 MB. El más grande de este proyecto pesa 14 MB.
- GitHub no permite usar Pages como alojamiento gratuito para operar un negocio en línea o una tienda. Sirve para presentar el proyecto; para la campaña de ventas conviene otro alojamiento, y esta misma carpeta funciona en cualquiera.
- No tiene servidor: el formulario no envía correos por sí solo, abre WhatsApp o el correo del visitante con el mensaje listo.

Fuentes: [límites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [crear un sitio](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [subir archivos](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).

Tipografías: Cormorant, Montserrat e Inter, de licencia abierta (SIL OFL).
