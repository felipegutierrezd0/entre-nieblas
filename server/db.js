/* Conexión a Supabase. Usa la llave secreta, así que solo existe en el servidor: nunca se envía al navegador.
 * Lee .env (o el archivo que diga ENV_FILE); las variables ya definidas en el entorno tienen prioridad. */
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

try { process.loadEnvFile(path.resolve(__dirname, '..', process.env.ENV_FILE || '.env')); } catch (e) { if (e.code !== 'ENOENT') throw e; }

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SECRET_KEY || '';
const configured = !!(url && key);
let client = null;

function db() {
  if (!configured) throw Object.assign(new Error('Falta SUPABASE_URL o SUPABASE_SECRET_KEY en el archivo .env'), { code: 'NO_DB' });
  return client || (client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
}
/* Espera una consulta y convierte el error de Supabase en una excepción (con su código de Postgres) */
async function q(query) {
  const { data, error } = await query;
  if (error) throw Object.assign(new Error(error.message || 'Error de base de datos'), { pg: error.code || '' });
  return data;
}

module.exports = { db, q, configured, url };
