#!/usr/bin/env node
/* Prerender de Entre Nieblas (sin dependencias).
 *
 * El sitio es una SPA con "vistas" (#experiencias, #casao …). Los buscadores y quienes no ejecutan JS
 * necesitan páginas reales: este script genera en dist/ una página estática por vista y por experiencia
 * (/experiencias/, /casao/, /experiencias/amanecer-entre-nieblas/ …), cada una con su título, descripción,
 * canonical, Open Graph, JSON-LD y un bloque de contenido en HTML que el JS retira al cargar.
 * También genera sitemap.xml y robots.txt.
 *
 * Uso:  SITE_URL=https://www.tudominio.com node tools/prerender.mjs     (o:  --site https://www.tudominio.com)
 * Salida: dist/   — súbelo tal cual a cualquier hosting estático.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const argSite = process.argv.includes('--site') ? process.argv[process.argv.indexOf('--site') + 1] : '';
const SITE = (argSite || process.env.SITE_URL || '').replace(/\/+$/, '');
if (!SITE) { console.error('Falta la URL del sitio. Ej.: SITE_URL=https://www.tudominio.com node tools/prerender.mjs'); process.exit(1); }

// ---- datos (js/i18n.js asigna window.EN_*)
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/i18n.js'), 'utf8'), ctx);
// ---- cambios guardados desde el panel /admin (data/content.json): el contenido publicado los incluye
const DATA = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const applyContent = createRequire(import.meta.url)(path.join(ROOT, 'js/content-apply.js'));
let overrides = null; try { overrides = JSON.parse(fs.readFileSync(path.join(DATA, 'content.json'), 'utf8')); } catch (e) { /* sin cambios del panel */ }
if (overrides) applyContent(ctx.window, overrides);
const W = ctx.window; const T = W.EN_T.es; const EXPS = W.EN_EXPERIENCES; const IMMS = W.EN_IMMERSIONS; const PROPS = W.EN_PROPS; const CASAO = W.EN_CASAO.es;
const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const OG = '/assets/og-image.jpg';

const VIEWS = {
  experiencias: { title: T['nav.exp'], desc: 'Experiencias de medio día o día completo en La Merced, Caldas: amaneceres entre nieblas, aves, cabalgata, café de finca, cocina de fogón y más, guiadas por gente del territorio.' },
  casao: { title: CASAO.title, desc: cut(strip(CASAO.desc[0]), 158) },
  inmersiones: { title: T['nav.imm'], desc: 'Inmersiones de varios días en el noroccidente de Caldas: casa de montaña, cafetera y raíces, con itinerarios día a día.' },
  propuestas: { title: T['nav.prop'], desc: 'Propuestas de viaje para familias, parejas, empresas, colegios y grupos, con ritmo flexible y comida local.' },
  comunidad: { title: T['nav.com'], desc: strip(T['com.lead']) },
  nosotros: { title: T['nav.about'], desc: cut(strip(T['about.mission.txt'] || T['about.sub']), 158) },
  reservar: { title: T['nav.book'], desc: 'Cuéntanos qué te mueve y armamos tu plan: cuatro preguntas y un mensaje listo para WhatsApp.' }
};

// ---- contenido HTML de cada vista (lo que ven buscadores y lectores sin JS)
const li = (a) => a.map((x) => `<li>${esc(strip(x))}</li>`).join('');
function expList() { return `<ul>${EXPS.map((e) => `<li><a href="${P}${e.slug === 'ruta-del-casao' ? 'casao/' : 'experiencias/' + e.slug + '/'}">${esc(e.es.t)}</a> — ${esc(e.es.d)} (${esc(e.dur.replace('.', ','))} h)</li>`).join('')}</ul>`; }
const BODY = {
  home: () => `<h1>${esc(strip(T['hero.title'].replace('<br>', ' ')))}</h1><p>${esc(T['hero.lead'])}</p><p>${esc(T['manifest.text'])}</p>
    <h2>${esc(T['home.title'])}</h2><ul>${Object.entries(VIEWS).map(([k, v]) => `<li><a href="${P}${k}/">${esc(v.title)}</a> — ${esc(v.desc)}</li>`).join('')}</ul>`,
  experiencias: () => `<h1>${esc(T['exp.title'])}</h1><p>${esc(T['exp.sub'])}</p>${expList()}`,
  casao: () => `<h1>${esc(CASAO.title)}</h1><p>${esc(CASAO.sub)}</p>${CASAO.desc.map((d) => `<p>${d}</p>`).join('')}
    <p>${esc(CASAO.dur)} · ${esc(CASAO.loc)}</p><h2>${esc(T['casao.steps'])}</h2><ol>${CASAO.stops.map((s) => `<li><strong>${esc(s.t)}</strong> (${esc(s.dur)}) — ${esc(s.who)}. ${esc(s.d)}</li>`).join('')}</ol><p>${esc(CASAO.total)}</p>`,
  inmersiones: () => `<h1>${esc(T['nav.imm'])}</h1>${IMMS.map((m) => `<h2>${esc(m.es.t)} — ${esc(m.es.pill)}</h2><p>${esc(m.es.d)}</p><ul>${m.es.itin.map((d) => `<li><strong>${esc(d[0])}:</strong> ${esc(d[1])}</li>`).join('')}</ul>`).join('')}`,
  propuestas: () => `<h1>${esc(T['nav.prop'])}</h1>${PROPS.map((p) => `<h2>${esc(p.es.t)}</h2><p>${esc(p.es.d)}</p><ul>${li(p.es.li)}</ul>`).join('')}`,
  comunidad: () => `<h1>${esc(T['com.title'])}</h1><p>${esc(T['com.lead'])}</p><ul>${li(W.EN_COMMIT.es)}</ul><h2>${esc(T['about.values'])}</h2><ul>${W.EN_VALUES.es.map((v) => `<li><strong>${esc(v[0])}:</strong> ${esc(v[1])}</li>`).join('')}</ul>`,
  nosotros: () => `<h1>${esc(T['about.title'])}</h1><h2>${esc(T['about.mission'])}</h2><p>${esc(T['about.mission.txt'])}</p><h2>${esc(T['about.vision'])}</h2><p>${esc(T['about.vision.txt'])}</p><h2>${esc(T['about.purpose'])}</h2><p>${esc(T['about.purpose.txt'])}</p>`,
  reservar: () => `<h1>${esc(T['nav.book'])}</h1><p>${esc(VIEWS.reservar.desc)}</p><h2>${esc(T['faq.title'] || 'Preguntas frecuentes')}</h2>${W.EN_FAQ.es.map((f) => `<h3>${esc(f[0])}</h3><p>${esc(f[1])}</p>`).join('')}`
};

let P = ''; // prefijo relativo hasta la raíz según la profundidad de la página

// ---- JSON-LD
const agency = () => ({ '@type': 'TravelAgency', name: 'Entre Nieblas S.A.S.', slogan: 'Aventura y tradición', url: SITE + '/', image: SITE + OG, email: W.EN_CONFIG.email,
  address: { '@type': 'PostalAddress', addressLocality: 'La Merced', addressRegion: 'Caldas', addressCountry: 'CO' }, areaServed: 'Noroccidente de Caldas, Colombia', knowsLanguage: ['es', 'en'],
  ...(Object.values(W.EN_CONFIG.social || {}).filter(Boolean).length ? { sameAs: Object.values(W.EN_CONFIG.social).filter(Boolean) } : {}) });
const trip = (name, desc, url, extra) => ({ '@type': 'TouristTrip', name, description: desc, url, image: SITE + OG, touristType: 'Turismo comunitario y de naturaleza', provider: { '@type': 'TravelAgency', name: 'Entre Nieblas S.A.S.', url: SITE + '/' }, ...extra });   // TODO(precios): agregar "offers" cuando haya tarifas
function ld(page) {
  const g = [{ '@context': 'https://schema.org', ...agency() }];
  if (page.kind === 'home') g.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Entre Nieblas', url: SITE + '/', inLanguage: 'es' });
  if (page.kind === 'casao') g.push({ '@context': 'https://schema.org', ...trip(CASAO.title, page.desc, page.url, { itinerary: { '@type': 'ItemList', itemListElement: CASAO.stops.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.t, description: strip(s.d) })) } }) });
  if (page.kind === 'exp') g.push({ '@context': 'https://schema.org', ...trip(page.exp.es.t, page.exp.es.d, page.url, { includesAmenity: page.exp.es.inc }) });
  return g.map((o) => `<script type="application/ld+json">\n${json(o)}\n</script>`).join('\n');
}

// ---- construcción de cada página
function build(page) {
  const depth = page.path.split('/').filter(Boolean).length; P = '../'.repeat(depth);
  let h = template;
  // rutas relativas a la raíz
  if (depth) h = h.replace(/(\s(?:href|src|poster|srcset|imagesrcset))="(?!https?:|#|mailto:|\/\/)([^"]*)"/g, (m, a, v) => `${a}="${v.replace(/(^|,\s*)(assets\/|css\/|js\/)/g, `$1${P}$2`)}"`)
    .replace('"assets/intro-window.mp4" : "assets/intro-window-m.mp4"', `"${P}assets/intro-window.mp4" : "${P}assets/intro-window-m.mp4"`);
  const url = SITE + '/' + page.path; const title = page.title; const desc = page.desc;
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">\n<meta property="og:url" content="${url}">\n<link rel="canonical" href="${url}">`)
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(">)/g, `$1${SITE}${OG}$2`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld(page));
  // vista inicial y detalle (el router las toma cuando la URL no trae #hash) + prefijo para imágenes creadas por JS
  h = h.replace('<html lang="es">', `<html lang="es" data-base="${P}" data-static-view="${page.view}"${page.exp ? ` data-static-detail="${page.exp.slug}"` : ''}>`);
  h = h.replace('<main id="contenido">', `<main id="contenido">\n<div class="prerender" data-prerender>${BODY[page.kind === 'exp' ? 'experiencias' : page.view]
    ? (page.kind === 'exp' ? `<h1>${esc(page.exp.es.t)}</h1><p>${esc(page.exp.es.d)}</p><p>${esc(page.exp.dur.replace('.', ','))} h</p><ul>${li(page.exp.es.inc)}</ul><p><a href="${P}experiencias/">${esc(T['nav.exp'])}</a></p>` : BODY[page.view]())
    : ''}</div>`);
  const file = path.join(DIST, page.path, 'index.html'); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, h);
}

// ---- salida
fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST, { recursive: true });
for (const d of ['assets', 'css', 'js']) fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true });
if (fs.existsSync(path.join(DATA, 'uploads'))) fs.cpSync(path.join(DATA, 'uploads'), path.join(DIST, 'assets', 'uploads'), { recursive: true });   // fotos subidas desde el panel
if (overrides) fs.writeFileSync(path.join(DIST, 'js', 'content.js'), '(' + applyContent.toString() + ')(window,' + JSON.stringify(overrides).replace(/</g, '\\u003c') + ');\n');   // el sitio estático lee los mismos cambios
const pages = [{ path: '', kind: 'home', view: 'home', title: 'Entre Nieblas — Aventura y tradición | Operadora turística en La Merced, Caldas', desc: 'Operadora turística en La Merced, Caldas. Experiencias, inmersiones y propuestas creadas desde el territorio y con su comunidad.' }];
for (const [k, v] of Object.entries(VIEWS)) pages.push({ path: k + '/', kind: k === 'casao' ? 'casao' : 'view', view: k, title: `${v.title} | Entre Nieblas`, desc: v.desc });
for (const e of EXPS) if (e.slug !== 'ruta-del-casao') pages.push({ path: `experiencias/${e.slug}/`, kind: 'exp', view: 'experiencias', exp: e, title: `${e.es.t} | Entre Nieblas`, desc: cut(e.es.d, 158) });
for (const p of pages) { p.url = SITE + '/' + p.path; build(p); }

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${p.url}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Listo: ${pages.length} páginas + sitemap.xml + robots.txt en ${DIST}\nSitio: ${SITE}`);
