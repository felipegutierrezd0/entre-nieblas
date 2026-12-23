# Entre Nieblas — sitio web

Sitio en HTML + CSS + JS sin framework, en español e inglés, con un servidor Node y base de datos en Supabase.

## Ver el sitio

```bash
npm install
cp .env.example .env    # y completa SUPABASE_SECRET_KEY
node serve.js 4173      # abrir http://127.0.0.1:4173
```

## Base de datos (Supabase)

- **Conexión:** `server/db.js` usa la llave secreta de `.env`, solo en el servidor. Todas las tablas tienen RLS sin políticas: con la
  llave publicable no se lee ni se escribe nada. Sin llave, el sitio se ve con `js/i18n.js`, pero `/admin` y las solicitudes no funcionan.
- **Tablas:** `site_content` (original en `base`, cambios del panel en `override`), `requests`, `clients`, `documents`,
  `document_counters`, `company_settings` y `admin_account`.
- **Contenido original:** `js/i18n.js` es la semilla. Si lo editas, corre `npm run db:seed`; no toca los cambios del panel.
- **Traer datos anteriores:** `npm run db:import -- respaldo.json` (o la carpeta `data/`).
- **Cambiar el esquema:** edita `supabase/schemas/`, luego `npx supabase db schema declarative sync -f <nombre> --apply` (local) y
  `npx supabase db push` (proyecto real).
- **Probar en local (Docker):** `npx supabase start`, pon su URL y llave secreta en `.env.local` y usa `npm run start:local`.

`?intro=0` salta la entrada (la ventana que se abre); sin ese parámetro se muestra en cada carga y se puede saltar.
`serve.js` comprime el texto (gzip) para parecerse a un hosting real.

## Panel de administración (`/admin`)

`node serve.js` sirve el panel y su API en local: **http://127.0.0.1:4173/admin/**. En **Vercel** funciona igual: `api/handler.js` es una
función que atiende `/api/*` y el contenido dinámico (`/js/i18n.js`, `/js/content.js`); el resto es estático (ver `vercel.json`).
Variables del proyecto en Vercel (Settings → Environment Variables, Production): `SUPABASE_URL`, `SUPABASE_SECRET_KEY` y `TRUST_PROXY=1`.

- **Primer ingreso:** abre `/admin/` desde el mismo computador donde corre el servidor y crea el usuario y la contraseña
  (o, en cualquier servidor: `node tools/admin-user.js tu-correo`). Contraseña con scrypt, sesión de 7 días en cookie firmada,
  máximo 8 intentos fallidos por IP cada 15 min. Detrás de un proxy HTTPS define `TRUST_PROXY=1`.
- **Contenido del sitio:** portada y fotos, Ruta del Casao, propuestas, comunidad y valores,
  contacto y redes, preguntas frecuentes y «Todos los textos» (ES/EN). Al guardar, el cambio se ve de inmediato en el sitio;
  «Restaurar original» vuelve a lo de `js/i18n.js`. Las fotos subidas se reducen a WebP en el navegador.
- **Gestión:** resumen, solicitudes (llegan desde «Arma tu viaje»), clientes y los cuatro documentos —cotización (COT),
  cuenta de cobro (CC), cuenta de pago (CP) e itinerario (IT)— con consecutivo automático, estados, valor en letras,
  idioma ES/EN, conversión (cotización → cuenta de cobro / itinerario) y **PDF** con «PDF / Imprimir» (en el diálogo de
  impresión elige «Guardar como PDF», tamaño A4 y desactiva «Encabezados y pies de página»).
- **Datos de la empresa** (NIT, RNT, régimen, cuentas bancarias, firma, condiciones): se llenan una sola vez en
  *Configuración → Datos de la empresa*; no hay datos legales inventados.
- **Dónde se guarda todo:** los datos, en Supabase (base de datos); las fotos y videos subidos, en Supabase Storage (bucket público `uploads`,
  se crea solo). Las fotos se reducen en el navegador (máx. 1600 px, WebP) y los videos MP4 suben directo a Storage con una dirección firmada,
  porque Vercel no recibe cuerpos de más de 4,5 MB. El plan gratis de Supabase limita cada archivo a 50 MB. *Cuenta y respaldo → Descargar respaldo* baja los datos en JSON.
- `tools/prerender.mjs` incluye los cambios del panel (leídos de Supabase) al generar `dist/`; vuelve a correrlo si necesitas
  refrescar el HTML para buscadores. `/admin/` y `/api/` quedan fuera de `robots.txt`.

## Fotos y videos reales («Claros»)

Las fotos y los videos van repartidos por las vistas (no hay galería): franja «Así se vive La Merced» y manifiesto en el inicio,
una foto en cada parada de la Ruta del Casao, las tres propuestas y el video de un recorrido, «Fiestas y tradiciones» en Comunidad,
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

El sitio es una SPA por "vistas" (`#casao`, `#propuestas` …). Para que Google y las redes vean una página por vista
con título, descripción, canonical, Open Graph y JSON-LD propios:

```bash
SITE_URL=https://www.tudominio.com node tools/prerender.mjs
```

Genera `dist/` (6 páginas + `sitemap.xml` + `robots.txt`). Se sube tal cual a cualquier hosting estático.
Vista previa: `PORT=4181 ROOT=dist node serve.js`. Repite el comando cada vez que cambies contenido.

## Pendientes antes de publicar (dependen del cliente)

1. **Dominio** — necesario para `SITE_URL` (og:image, canonical, sitemap, JSON-LD).
2. **WhatsApp** — configurado: 323 231 8334 (`EN_CONFIG.whatsapp` en `js/i18n.js`; también se cambia desde `/admin` → Contacto). Los botones del sitio abren WhatsApp con un mensaje prellenado.
3. **Fotos propias en buena resolución** — las imágenes de muestra hechas con IA ya se cambiaron por fotos de la operadora;
   varias salen de fotogramas de sus videos (720 px de ancho) y se ven algo suaves en grande. Las fotos repartidas se cambian
   desde `/admin`; la portada y los fondos (nombres `forest`, `hero-m`, `wide-a`, `wide-b`) con
   `python3 tools/optimize-images.py <carpeta>`. Los originales están en `../web-originals/` (las de muestra, en `muestra-ia/`).
4. **Precios y planes** — ni la Ruta del Casao ni los otros planes publican tarifa. Confirmar además que «La Merced en
   fiestas» y «Recorrido por las veredas» se ofrecen como planes (salen de lo que la operadora publica; se editan en
   `/admin` → Propuestas).
5. **Cifras de impacto** — `EN_CONFIG.impact` (ej. `{ n: 120, es: 'familias beneficiadas', en: 'families benefited' }`); aparecen
   en Comunidad junto a las cifras reales (paradas, aliados, planes).
6. **Redes sociales** — `EN_CONFIG.social` (`instagram`, `facebook`, `tiktok`, `youtube`). Solo se muestran las que tengan URL.
7. **Permisos de imagen** — varias fotos salen del Instagram y los videos de la operadora y muestran personas
   identificables, entre ellas menores: confirmar autoría y autorización antes de publicar.
8. **Contenido** — la ruta, las propuestas y las preguntas frecuentes están en `js/i18n.js`
   (borrador a partir del manual corporativo; validar con el equipo). La Ruta del Casao sale de `LA RUTA DEL CASAO.docx`
   (falta el apartado 5 del documento) y muestra teléfonos de terceros: confirmar que pueden ser públicos.
9. **Tipografía** — Sneaky Times (manual de marca, incluida en `assets/fonts/`), Fraunces, Figtree y Caveat (Google Fonts).

## Estructura

```
index.html            estructura (plantilla de todas las páginas)
css/styles.css        paleta del manual y estilos
js/i18n.js            textos ES/EN y contenido (Ruta del Casao, propuestas, fotos y videos, EN_CONFIG)
js/story.js           fotos y videos «Claros» (postigos de niebla, mirilla del manifiesto, reproductor)
js/main.js            entrada, niebla, paralaje, vistas, catálogo, "Mi viaje", asistente, detalle, menú
assets/img/           imágenes optimizadas (WebP/AVIF)    assets/fonts/  tipografías    assets/*.mp4  video de entrada
tools/prerender.mjs   genera dist/ con páginas por vista, sitemap y robots
tools/optimize-images.py   genera assets/img a partir de las fotos originales
serve.js              servidor local (estáticos + API del panel)
server/               API, autenticación y conexión a Supabase
supabase/             esquema, migraciones y configuración de la base
admin/                panel /admin (HTML, CSS y JS sin dependencias)
```
