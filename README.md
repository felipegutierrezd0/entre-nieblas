# Entre Nieblas — sitio web

Sitio estático (HTML + CSS + JS, sin framework ni dependencias), en español e inglés.

## Ver el sitio

```bash
node serve.js 4173      # abrir http://127.0.0.1:4173
```

`?intro=0` salta la entrada (la ventana que se abre); sin ese parámetro se muestra en cada carga y se puede saltar.
`serve.js` comprime el texto (gzip) para parecerse a un hosting real.

## Panel de administración (`/admin`)

`node serve.js` también sirve el panel y su API: **http://127.0.0.1:4173/admin/**. Es la parte con servidor del proyecto
(Node, sin dependencias), así que necesita un hosting que ejecute Node (VPS, Render, Railway…); en un hosting solo estático
el sitio público funciona igual, pero el panel no.

- **Primer ingreso:** abre `/admin/` desde el mismo computador donde corre el servidor y crea el usuario y la contraseña
  (o, en cualquier servidor: `node tools/admin-user.js tu-usuario`). Contraseña con scrypt, sesión de 7 días en cookie firmada,
  máximo 8 intentos fallidos por IP cada 15 min. Detrás de un proxy HTTPS define `TRUST_PROXY=1`.
- **Contenido del sitio:** portada y fotos, experiencias, inmersiones, propuestas, Ruta del Casao, comunidad y valores,
  contacto y redes, preguntas frecuentes y «Todos los textos» (ES/EN). Al guardar, el cambio se ve de inmediato en el sitio;
  «Restaurar original» vuelve a lo de `js/i18n.js`. Las fotos subidas se reducen a WebP (usa `python3` + Pillow).
- **Gestión:** resumen, solicitudes (llegan desde «Arma tu viaje»), clientes y los cuatro documentos —cotización (COT),
  cuenta de cobro (CC), cuenta de pago (CP) e itinerario (IT)— con consecutivo automático, estados, valor en letras,
  idioma ES/EN, conversión (cotización → cuenta de cobro / itinerario) y **PDF** con «PDF / Imprimir» (en el diálogo de
  impresión elige «Guardar como PDF», tamaño A4 y desactiva «Encabezados y pies de página»).
- **Datos de la empresa** (NIT, RNT, régimen, cuentas bancarias, firma, condiciones): se llenan una sola vez en
  *Configuración → Datos de la empresa*; no hay datos legales inventados.
- **Dónde se guarda todo:** carpeta `data/` (JSON + `data/uploads/`), fuera de git. Haz copia de esa carpeta o usa
  *Cuenta y respaldo → Descargar respaldo*. `DATA_DIR=/ruta` la cambia.
- `tools/prerender.mjs` incluye los cambios del panel (`data/content.json`) al generar `dist/`; vuelve a correrlo si necesitas
  refrescar el HTML para buscadores. `/admin/` y `/api/` quedan fuera de `robots.txt`.

## Fotos y videos reales («Claros»)

Las fotos y los videos van repartidos por las vistas (no hay galería): franja «Así se vive La Merced» y manifiesto en el inicio,
carril y video de un recorrido en Experiencias, paradas de la Ruta del Casao, Inmersiones, «Fiestas y tradiciones» en Comunidad,
Nosotros y el cierre. Cada foto es una ventana con marco y dos postigos de niebla que se abren al llegar a ella (`js/story.js`,
bloque «Claros» al final de `css/styles.css`). La franja avanza con la página hasta que el visitante la toma, y su video corre en
bucle y sin sonido, con botón de pausa; con «reducir movimiento» o ahorro de datos no arranca solo.

- **Desde el panel:** `/admin` → *Fotos y videos del recorrido*: cambiar la foto de cada lugar, armar y ordenar la franja del inicio, elegir en qué sección se ve cada video, subir nuevas (se reducen a WebP), ajustar encuadre, acercamiento, marco en arco y textos ES/EN, y añadir, reordenar o quitar videos MP4 (hasta 80 MB; el póster se toma del video).
- **Datos** (tamaños, recorte, tono, pies y alt ES/EN): `window.EN_STORY` en `js/i18n.js`.
- **Nuevas fotos:** `python3 tools/optimize-story.py <carpeta>` genera `assets/img/story/<nombre>-<ancho>.webp` e imprime el JSON
  (ancho, alto, color) para `EN_STORY`. Los originales están en `../web-originals/story/` y los tomados de Instagram (@entrenieblas_sas) en `../web-originals/instagram/`.
- **Videos:** `assets/video/*.mp4` (H.264 + AAC, faststart) con su póster `.webp`; no se descargan hasta pulsar «Ver y escuchar».
  Traen los subtítulos en español dentro de la imagen: para un público en inglés se muestra el aviso «Spanish audio and captions».
  Ideal a futuro: reexportarlos sin subtítulos y agregar pistas `.vtt` ES/EN.
- Con `prefers-reduced-motion` no hay postigos ni movimiento; las fotos aparecen con un fundido corto.

## Publicar (con páginas reales para buscadores)

El sitio es una SPA por "vistas" (`#experiencias`, `#casao` …). Para que Google y las redes vean una página por vista
y por experiencia, con título, descripción, canonical, Open Graph y JSON-LD propios:

```bash
SITE_URL=https://www.tudominio.com node tools/prerender.mjs
```

Genera `dist/` (17 páginas + `sitemap.xml` + `robots.txt`). Se sube tal cual a cualquier hosting estático.
Vista previa: `PORT=4181 ROOT=dist node serve.js`. Repite el comando cada vez que cambies contenido en `js/i18n.js`.

## Pendientes antes de publicar (dependen del cliente)

1. **Dominio** — necesario para `SITE_URL` (og:image, canonical, sitemap, JSON-LD).
2. **WhatsApp** — configurado: 323 231 8334 (`EN_CONFIG.whatsapp` en `js/i18n.js`; también se cambia desde `/admin` → Contacto). Los botones del sitio abren WhatsApp con un mensaje prellenado.
3. **Fotos propias en buena resolución** — las imágenes de muestra hechas con IA ya se cambiaron por fotos de la operadora;
   varias salen de fotogramas de sus videos (720 px de ancho) y se ven algo suaves en grande. No hay foto de la cabalgata
   (se usa un camino de montaña). Con fotos mejores (nombres `c1..c9`, `wide-a/b/c`, `wide-c1..c9`, `forest`, `hero-m`,
   `intro-poster`): `python3 tools/optimize-images.py <carpeta>` regenera `assets/img/*` y luego actualiza `EN_ALT` en
   `js/i18n.js`. Los originales están en `../web-originals/` (las de muestra, en `muestra-ia/`).
4. **Precios** — agrega `price` (COP por persona) a cada experiencia en `js/i18n.js` para mostrar «Desde $…» (ya está programado)
   y `offers` en el JSON-LD (`tools/prerender.mjs`).
5. **Cifras de impacto** — `EN_CONFIG.impact` (ej. `{ n: 120, es: 'familias beneficiadas', en: 'families benefited' }`); aparecen
   en Comunidad junto a las cifras reales (experiencias, inmersiones, aliados).
6. **Redes sociales** — `EN_CONFIG.social` (`instagram`, `facebook`, `tiktok`, `youtube`). Solo se muestran las que tengan URL.
7. **Permisos de imagen** — varias fotos salen del Instagram y los videos de la operadora y muestran personas
   identificables, entre ellas menores: confirmar autoría y autorización antes de publicar.
8. **Contenido** — experiencias, inmersiones, propuestas, duraciones, "incluye" y preguntas frecuentes están en `js/i18n.js`
   (borrador a partir del manual corporativo; validar con el equipo). La Ruta del Casao sale de `LA RUTA DEL CASAO.docx`
   (falta el apartado 5 del documento) y muestra teléfonos de terceros: confirmar que pueden ser públicos.
9. **Tipografía** — Sneaky Times (manual de marca, incluida en `assets/fonts/`), Fraunces, Figtree y Caveat (Google Fonts).

## Estructura

```
index.html            estructura (plantilla de todas las páginas)
css/styles.css        paleta del manual y estilos
js/i18n.js            textos ES/EN y contenido (experiencias, inmersiones, propuestas, alt de imágenes, EN_CONFIG)
js/story.js           fotos y videos «Claros» (postigos de niebla, mirilla del manifiesto, reproductor)
js/main.js            entrada, niebla, paralaje, vistas, catálogo, "Mi viaje", asistente, detalle, menú
assets/img/           imágenes optimizadas (WebP/AVIF)    assets/fonts/  tipografías    assets/*.mp4  video de entrada
tools/prerender.mjs   genera dist/ con páginas por vista, sitemap y robots
tools/optimize-images.py   genera assets/img a partir de las fotos originales
serve.js              servidor local (estáticos + API del panel)
server/               API, autenticación y almacenamiento JSON del panel
admin/                panel /admin (HTML, CSS y JS sin dependencias)
```
