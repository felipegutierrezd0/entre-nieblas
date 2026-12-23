/* Partes dinámicas del sitio público, compartidas por serve.js (local) y api/handler.js (Vercel):
 * el contenido viene de Supabase y, si la base no responde, el sitio sigue con los archivos del repositorio. */
const fs = require('fs');
const path = require('path');
const api = require('./api');
const { configured } = require('./db');

const ROOT = path.join(__dirname, '..');
const JS = { '/js/i18n.js': [api.baseJs, 'js/i18n.js'], '/js/content.js': [api.contentJs, 'js/content.js'] };   // contenido original / cambios hechos desde /admin

async function siteJs(res, p, root) {
  const [make, file] = JS[p]; let body = null;
  if (configured) { try { body = await make(); } catch (e) { console.error('[Supabase] No se pudo leer el contenido:', e.message); } }
  if (body == null) body = fs.readFileSync(path.join(root || ROOT, file), 'utf8');
  // En Vercel la red de entrega guarda la respuesta unos segundos: menos consultas a la base, y un cambio del panel se ve en menos de ~10 s
  res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': process.env.VERCEL ? 'public, max-age=0, s-maxage=10, stale-while-revalidate=60' : 'no-cache' }); res.end(body);
}

module.exports = { JS, siteJs, uploadUrl: (name) => require('./storage').publicUrl(name) };
