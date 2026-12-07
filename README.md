# Entre Nieblas — sitio web

Sitio estático (HTML + CSS + JS, sin framework ni dependencias), en español e inglés.

## Ver el sitio

```bash
node serve.js 4173      # abrir http://127.0.0.1:4173
```

`?intro=0` salta la entrada (la ventana que se abre); sin ese parámetro se muestra en cada carga y se puede saltar.
`serve.js` comprime el texto (gzip) para parecerse a un hosting real.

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
2. **WhatsApp** — `EN_CONFIG.whatsapp` en `js/i18n.js` (solo dígitos con indicativo, ej. `573001234567`). El documento de la Ruta del
   Casao trae dos teléfonos distintos para Entre Nieblas (323 231 8334 y 323 231 3384): confirmar cuál es. Mientras esté vacío,
   el asistente "Arma tu viaje" muestra el mensaje y un botón para copiarlo.
3. **Fotos reales** — todas las imágenes son provisionales (recortes de fotogramas de video generado con IA; muestran montañas
   alpinas, no Caldas). Con las fotos reales (nombres `c1..c9`, `wide-a/b/c`, `forest`, `intro-poster`):
   `python3 tools/optimize-images.py <carpeta>` regenera `assets/img/*` (WebP/AVIF, varios tamaños) y luego actualiza las descripciones
   `EN_ALT` en `js/i18n.js`. Los originales actuales están en `../web-originals/`.
4. **Precios** — agrega `price` (COP por persona) a cada experiencia en `js/i18n.js` para mostrar «Desde $…» (ya está programado)
   y `offers` en el JSON-LD (`tools/prerender.mjs`).
5. **Cifras de impacto** — `EN_CONFIG.impact` (ej. `{ n: 120, es: 'familias beneficiadas', en: 'families benefited' }`); aparecen
   en Comunidad junto a las cifras reales (experiencias, inmersiones, aliados).
6. **Redes sociales** — `EN_CONFIG.social` (`instagram`, `facebook`, `tiktok`, `youtube`). Solo se muestran las que tengan URL.
7. **Contenido** — experiencias, inmersiones, propuestas, duraciones, "incluye" y preguntas frecuentes están en `js/i18n.js`
   (borrador a partir del manual corporativo; validar con el equipo). La Ruta del Casao sale de `LA RUTA DEL CASAO.docx`
   (falta el apartado 5 del documento) y muestra teléfonos de terceros: confirmar que pueden ser públicos.
8. **Tipografía** — Sneaky Times (manual de marca, incluida en `assets/fonts/`), Fraunces, Figtree y Caveat (Google Fonts).

## Estructura

```
index.html            estructura (plantilla de todas las páginas)
css/styles.css        paleta del manual y estilos
js/i18n.js            textos ES/EN y contenido (experiencias, inmersiones, propuestas, alt de imágenes, EN_CONFIG)
js/main.js            entrada, niebla, paralaje, vistas, catálogo, "Mi viaje", asistente, detalle, menú
assets/img/           imágenes optimizadas (WebP/AVIF)    assets/fonts/  tipografías    assets/*.mp4  video de entrada
tools/prerender.mjs   genera dist/ con páginas por vista, sitemap y robots
tools/optimize-images.py   genera assets/img a partir de las fotos originales
serve.js              servidor estático local
```
