#!/usr/bin/env node
/* Carga en Supabase el contenido original del sitio (js/i18n.js → site_content.base):  npm run db:seed
 * Se puede repetir: actualiza el original y no toca los cambios hechos desde /admin (site_content.override). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const store = require('../server/store');
const { url } = require('../server/db');

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'i18n.js'), 'utf8'), ctx);
const base = JSON.parse(JSON.stringify(ctx.window));
const missing = store.content.KEYS.filter((k) => base[k] === undefined);
if (missing.length) { console.error('Faltan bloques en js/i18n.js: ' + missing.join(', ')); process.exit(1); }
store.content.seed(base)
  .then(() => console.log('Listo: ' + store.content.KEYS.length + ' bloques de contenido en ' + url))
  .catch((e) => { console.error('No se pudo cargar el contenido: ' + e.message); process.exit(1); });
