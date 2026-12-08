/* Almacenamiento en archivos JSON (data/). Todo es síncrono: con un solo proceso Node no hay carreras. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
fs.mkdirSync(path.join(DATA, 'uploads'), { recursive: true });

const file = (name) => path.join(DATA, name + '.json');
function read(name, fallback) {
  try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch (e) { return fallback; }
}
function write(name, value) {
  const tmp = file(name) + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file(name));   // escritura atómica: nunca queda un JSON a medias
  return value;
}
const uid = () => crypto.randomBytes(6).toString('hex');

/* Colecciones de registros: clients, docs, requests */
const COLS = new Set(['clients', 'docs', 'requests']);
const col = {
  all: (c) => read(c, []),
  get: (c, id) => read(c, []).find((r) => r.id === id) || null,
  add(c, rec) { const all = read(c, []); rec.id = uid(); rec.created = rec.updated = new Date().toISOString(); all.push(rec); write(c, all); return rec; },
  put(c, id, patch) {
    const all = read(c, []); const i = all.findIndex((r) => r.id === id); if (i < 0) return null;
    all[i] = Object.assign({}, patch, { id, created: all[i].created, updated: new Date().toISOString() }); write(c, all); return all[i];
  },
  del(c, id) { const all = read(c, []); const n = all.filter((r) => r.id !== id); if (n.length === all.length) return false; write(c, n); return true; }
};

/* Consecutivos por tipo de documento (COT-0001, CC-0001 …) */
const PREFIX = { cotizacion: 'COT', cobro: 'CC', pago: 'CP', itinerario: 'IT' };
function nextNumber(type) {
  const c = read('counters', {}); c[type] = (c[type] || 0) + 1; write('counters', c);
  return PREFIX[type] + '-' + String(c[type]).padStart(4, '0');
}

module.exports = { DATA, read, write, uid, COLS, col, PREFIX, nextNumber };
