/* Función de Vercel: la API del panel (/api/*) y el contenido dinámico del sitio (/js/i18n.js, /js/content.js).
 * vercel.json reenvía esas rutas aquí y pasa la ruta original en ?__p= */
const api = require('../server/api');
const site = require('../server/site');

module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const p = u.searchParams.get('__p') || u.pathname; u.searchParams.delete('__p');
  req.url = p + u.search;
  if (p.startsWith('/api/')) return api.handle(req, res, new URL(req.url, 'http://localhost'));
  if (site.JS[p]) return site.siteJs(res, p);
  res.writeHead(404); res.end('Not found');
};
