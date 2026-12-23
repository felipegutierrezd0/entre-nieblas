#!/usr/bin/env node
/* Pasa a Supabase los datos que el panel guardaba en archivos:  npm run db:import -- <respaldo.json | carpeta data/>
 * Acepta el archivo de «Descargar respaldo» o la carpeta data/ (de la carpeta también toma la cuenta de administración).
 * Conserva identificadores, números y fechas. Si un registro ya existe en la base, lo deja como está. */
const fs = require('fs');
const path = require('path');
const store = require('../server/store');
const { db, q, url } = require('../server/db');

const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.error('Uso: npm run db:import -- <respaldo.json | carpeta data/>'); process.exit(1); }
const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : undefined);
const dir = fs.statSync(src).isDirectory(); const old = dir ? {} : readJson(src);
if (dir) for (const k of ['content', 'company', 'counters', 'clients', 'docs', 'requests', 'auth']) old[k] = readJson(path.join(src, k + '.json'));

async function main() {
  console.log('Importando a ' + url);
  const known = new Set((await store.col.all('clients')).concat(old.clients || []).map((c) => c.id));
  for (const c of ['clients', 'requests', 'docs']) {
    const rows = (old[c] || []).map((o) => {
      const r = Object.assign(store.MAP[c].row(o), { id: o.id, created_at: o.created, updated_at: o.updated });
      if (c === 'docs') { r.number = o.number; if (!known.has(r.client_id)) r.client_id = null; }
      return r;
    });
    const done = rows.length ? await q(db().from(store.MAP[c].table).upsert(rows, { onConflict: 'id', ignoreDuplicates: true }).select('id')) : [];
    console.log(`  ${c}: ${done.length} nuevos de ${rows.length}`);
  }
  // el consecutivo sigue después del mayor número conocido
  const cur = await store.counters(); const used = Object.assign({}, old.counters);
  for (const d of old.docs || []) used[d.type] = Math.max(used[d.type] || 0, parseInt(String(d.number).split('-')[1], 10) || 0);
  const next = Object.entries(used).map(([type, n]) => ({ type, last_number: Math.max(n, cur[type] || 0) }));
  if (next.length) await q(db().from('document_counters').upsert(next));
  if (old.company && Object.keys(old.company).length) { if (Object.keys(await store.company.get()).length) console.log('  empresa: ya hay datos, no se cambian'); else { await store.company.save(old.company); console.log('  empresa: importada'); } }
  if (old.content && Object.keys(old.content).length) { if (Object.keys((await store.content.fresh()).over).length) console.log('  contenido: ya hay cambios del panel, no se tocan'); else { await store.content.save(old.content); console.log('  contenido: importado'); } }
  if (old.auth) { if (await store.admin.get()) console.log('  cuenta: ya existe, no se cambia'); else { await store.admin.save(old.auth); console.log('  cuenta de administración: importada'); } }
  console.log('Listo. Las fotos y videos subidos van aparte: copia uploads/ dentro de data/.');
}
main().catch((e) => { console.error('Se detuvo la importación: ' + e.message); process.exit(1); });
