// Servidor estático mínimo para previsualizar el sitio: node serve.js [puerto]
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const api = require('./server/api');
const site = require('./server/site');
const { configured, url: dbUrl } = require('./server/db');

const root = process.env.ROOT ? path.resolve(process.env.ROOT) : __dirname;
const port = Number(process.env.PORT) || Number(process.argv[2]) || 4173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.webp': 'image/webp', '.avif': 'image/avif', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
const zippable = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt']);

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'); let p;
  try { p = decodeURIComponent(url.pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.startsWith('/api/')) return api.handle(req, res, url);
  if (site.JS[p]) return site.siteJs(res, p, root);   // contenido original y cambios hechos desde /admin
  if (p === '/admin') { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
  let base = root; const extra = {};
  if (p.startsWith('/admin/')) { base = __dirname; extra['X-Robots-Tag'] = 'noindex, nofollow'; }   // el panel vive junto al código, aunque se sirva dist/
  else if (p.startsWith('/assets/uploads/')) {   // fotos y videos subidos: viven en Supabase Storage
    if (!configured) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(302, { Location: site.uploadUrl(p.slice('/assets/uploads/'.length)), 'Cache-Control': 'public, max-age=3600' }); return res.end();
  }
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
