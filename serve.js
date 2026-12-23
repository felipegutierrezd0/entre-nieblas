// Servidor estático mínimo para previsualizar el sitio: node serve.js [puerto]
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const api = require('./server/api');
const store = require('./server/store');
const { configured, url: dbUrl } = require('./server/db');

const root = process.env.ROOT ? path.resolve(process.env.ROOT) : __dirname;
const port = Number(process.env.PORT) || Number(process.argv[2]) || 4173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.webp': 'image/webp', '.avif': 'image/avif', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
const zippable = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt']);

/* Contenido del sitio desde Supabase. Si la base falla o no está configurada, el sitio público sigue con el archivo del repositorio. */
async function siteJs(res, make, file) {
  let body = null;
  if (configured) { try { body = await make(); } catch (e) { console.error('[Supabase] No se pudo leer el contenido:', e.message); } }
  if (body == null) body = fs.readFileSync(path.join(root, file), 'utf8');
  res.writeHead(200, { 'Content-Type': types['.js'], 'Cache-Control': 'no-cache' }); res.end(body);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'); let p;
  try { p = decodeURIComponent(url.pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.startsWith('/api/')) return api.handle(req, res, url);
  if (p === '/js/i18n.js') return siteJs(res, api.baseJs, 'js/i18n.js');   // contenido original
  if (p === '/js/content.js') return siteJs(res, api.contentJs, 'js/content.js');   // cambios hechos desde /admin
  if (p === '/admin') { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
  let base = root; const extra = {};
  if (p.startsWith('/admin/')) { base = __dirname; extra['X-Robots-Tag'] = 'noindex, nofollow'; }   // el panel vive junto al código, aunque se sirva dist/
  else if (p.startsWith('/assets/uploads/')) { base = path.join(store.DATA, 'uploads'); p = p.slice('/assets/uploads'.length); extra['Cache-Control'] = 'public, max-age=31536000, immutable'; }
  if (!path.extname(p) && !p.endsWith('/') && fs.existsSync(path.join(base, p, 'index.html'))) { res.writeHead(301, { Location: p + '/' }); return res.end(); }   // /experiencias -> /experiencias/
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(base, path.normalize(p));
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const type = types[path.extname(file)] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const [s, e] = range.replace('bytes=', '').split('-');
      const start = Number(s); const end = e ? Number(e) : st.size - 1;
      res.writeHead(206, { ...extra, 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    if (zippable.has(path.extname(file)) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {   // como un hosting real: texto comprimido
      res.writeHead(200, { 'Cache-Control': 'no-cache', ...extra, 'Content-Type': type, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding' });
      return fs.createReadStream(file).pipe(zlib.createGzip({ level: 6 })).pipe(res);
    }
    res.writeHead(200, { 'Cache-Control': 'no-cache', ...extra, 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(file).pipe(res);
  });
}).listen(port, '127.0.0.1', () => {
  console.log('Entre Nieblas en http://127.0.0.1:' + port);
  console.log(configured ? 'Base de datos: ' + dbUrl : 'AVISO: falta SUPABASE_URL o SUPABASE_SECRET_KEY en .env. El sitio se ve con el contenido del repositorio, pero /admin y las solicitudes no funcionan.');
});
