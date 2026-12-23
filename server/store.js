/* Datos del panel en Supabase. Traduce entre las tablas (snake_case) y los objetos que usa /admin (camelCase).
 * Las fotos y videos subidos siguen en disco: data/uploads/. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { db, q } = require('./db');

const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
fs.mkdirSync(path.join(DATA, 'uploads'), { recursive: true });
const uid = () => crypto.randomBytes(6).toString('hex');

const s = (v) => (v == null ? '' : String(v));
const date = (v) => (v ? String(v) : null);
const list = (v) => (Array.isArray(v) ? v.map(s) : []);

/* ---- colecciones: clients, requests, docs ---- */
const DOC_FIXED = ['id', 'type', 'number', 'status', 'date', 'lang', 'clientId', 'client', 'title', 'notes', 'terms', 'created', 'updated', 'fromRequest'];
const MAP = {
  clients: {
    table: 'clients',
    row: (o) => ({ name: s(o.name), id_type: s(o.idType) || 'CC', id_number: s(o.idNumber), kind: o.kind === 'empresa' ? 'empresa' : 'persona', email: s(o.email), phone: s(o.phone), address: s(o.address), notes: s(o.notes) }),
    obj: (r) => ({ name: r.name, idType: r.id_type, idNumber: r.id_number, kind: r.kind, email: r.email, phone: r.phone, address: r.address, notes: r.notes })
  },
  requests: {
    table: 'requests',
    row: (o) => ({ name: s(o.name), contact: s(o.contact), trip_date: date(o.date), people: +o.people || 0, who: s(o.who), days: s(o.days), mood: list(o.mood), notes: s(o.notes), message: s(o.text), trip: list(o.trip), lang: o.lang === 'en' ? 'en' : 'es', status: s(o.status) || 'nueva' }),
    obj: (r) => ({ name: r.name, contact: r.contact, date: r.trip_date || '', people: r.people, who: r.who, days: r.days, mood: r.mood, notes: r.notes, text: r.message, trip: r.trip, lang: r.lang, status: r.status })
  },
  docs: {
    table: 'documents',
    row(o) {
      const data = Object.assign({}, o); DOC_FIXED.forEach((k) => delete data[k]);
      return { type: o.type, status: o.status, date: date(o.date), lang: o.lang === 'en' ? 'en' : 'es', client_id: o.clientId || null, client: o.client || {}, title: s(o.title), notes: s(o.notes), terms: s(o.terms), data };
    },
    obj: (r) => Object.assign({}, r.data, { type: r.type, number: r.number, status: r.status, date: r.date || '', lang: r.lang, clientId: r.client_id || '', client: r.client, title: r.title, notes: r.notes, terms: r.terms })
  }
};
const COLS = new Set(Object.keys(MAP));
const out = (c, r) => (r ? Object.assign(MAP[c].obj(r), { id: r.id, created: r.created_at, updated: r.updated_at }) : null);

/* Un documento puede apuntar a un cliente que alguien acaba de borrar: se guarda igual, sin el vínculo */
async function saveRow(c, row, run) {
  try { return await run(row); } catch (e) {
    if (c === 'docs' && e.pg === '23503' && row.client_id) return run(Object.assign({}, row, { client_id: null }));
    throw e;
  }
}
const PAGE = 1000;   // la API de Supabase entrega máximo 1000 filas por consulta
const col = {
  async all(c) {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const part = await q(db().from(MAP[c].table).select('*').order('created_at').order('id').range(from, from + PAGE - 1));
      rows.push(...part); if (part.length < PAGE) return rows.map((r) => out(c, r));
    }
  },
  get: async (c, id) => out(c, await q(db().from(MAP[c].table).select('*').eq('id', id).maybeSingle())),
  add: async (c, o) => out(c, await saveRow(c, MAP[c].row(o), (row) => q(db().from(MAP[c].table).insert(row).select().single()))),
  put: async (c, id, o) => out(c, await saveRow(c, MAP[c].row(o), (row) => q(db().from(MAP[c].table).update(row).eq('id', id).select().maybeSingle()))),
  /* only: condición extra que debe cumplirse al borrar, p. ej. { status: 'borrador' } */
  async del(c, id, only) { return (await q(db().from(MAP[c].table).delete().match(Object.assign({ id }, only)).select('id'))).length > 0; }
};

/* ---- contenido del sitio ---- */
const CONTENT_KEYS = ['EN_T', 'EN_CONFIG', 'EN_ALT', 'EN_CASAO', 'EN_PROPS', 'EN_COMMIT', 'EN_VALUES', 'EN_FAQ', 'EN_STORY'];
const TTL = 15000; let cache = null; let loading = null; let version = 0;
async function loadContent() {
  const v = version; const rows = await q(db().from('site_content').select('key,base,override')); const base = {}; const over = {};
  for (const k of CONTENT_KEYS) { const r = rows.find((x) => x.key === k); if (!r) continue; base[k] = r.base; if (r.override != null) over[k] = r.override; }
  const c = { base, over, complete: CONTENT_KEYS.every((k) => k in base), at: Date.now() };
  if (v === version) cache = c;   // si alguien guardó mientras tanto, esta copia ya es vieja
  return c;
}
const content = {
  KEYS: CONTENT_KEYS,
  fresh: loadContent,
  /* Para el sitio público: copia en memoria de pocos segundos; si la base no responde, sirve la última que tuvo */
  async cached() {
    if (cache && Date.now() - cache.at < TTL) return cache;
    if (!loading) loading = loadContent().finally(() => { loading = null; });
    try { return await loading; } catch (e) { if (!cache) throw e; console.error('[Supabase] Se sirve la última copia del contenido:', e.message); cache.at = Date.now(); return cache; }
  },
  async save(over) { await q(db().rpc('save_site_content', { p: over })); version++; cache = null; loading = null; },
  async seed(base) { await q(db().from('site_content').upsert(CONTENT_KEYS.map((key) => ({ key, base: base[key] })))); version++; cache = null; loading = null; }
};

/* ---- empresa, cuenta de administración y consecutivos ---- */
const company = {
  async get() { const r = await q(db().from('company_settings').select('data').maybeSingle()); return r ? r.data : {}; },
  async save(data) { return (await q(db().from('company_settings').upsert({ id: true, data }).select('data').single())).data; }
};
const admin = {
  async get() { const r = await q(db().from('admin_account').select('*').maybeSingle()); return r && { user: r.username, salt: r.salt, hash: r.password_hash, secret: r.session_secret }; },
  save: (a) => q(db().from('admin_account').upsert({ id: true, username: a.user, salt: a.salt, password_hash: a.hash, session_secret: a.secret }))
};
async function counters() { const r = await q(db().from('document_counters').select('*')); return Object.fromEntries(r.map((x) => [x.type, x.last_number])); }

const PREFIX = { cotizacion: 'COT', cobro: 'CC', pago: 'CP', itinerario: 'IT' };

module.exports = { DATA, uid, COLS, MAP, col, content, company, admin, counters, PREFIX };
