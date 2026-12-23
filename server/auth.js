/* Una cuenta de administración: contraseña con scrypt, sesión en cookie firmada (HMAC), límite de intentos. */
const crypto = require('crypto');
const store = require('./store');

const DAYS = 7;
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const eq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const load = () => store.admin.get();
const hasAdmin = async () => !!(await load());

async function setCredentials(user, password) {
  const salt = crypto.randomBytes(16).toString('hex');
  // El secreto de las sesiones se renueva al cambiar la contraseña: cierra las sesiones abiertas.
  await store.admin.save({ user, salt, hash: hash(password, salt), secret: crypto.randomBytes(32).toString('hex') });
}
async function check(user, password) {
  const a = await load(); if (!a) return false;
  const ok = eq(hash(String(password), a.salt), a.hash);
  return eq(String(user).toLowerCase(), a.user.toLowerCase()) && ok;
}
const sign = (payload, secret) => crypto.createHmac('sha256', secret).update(payload).digest('base64url');
async function makeToken() {
  const a = await load(); const payload = Buffer.from(JSON.stringify({ u: a.user, exp: Date.now() + DAYS * 864e5 })).toString('base64url');
  return payload + '.' + sign(payload, a.secret);
}
async function readToken(req) {
  const m = /(?:^|;\s*)en_admin=([^;]+)/.exec(req.headers.cookie || ''); if (!m) return null;
  const a = await load(); if (!a) return null;
  const [payload, sig] = m[1].split('.'); if (!payload || !sig || !eq(sig, sign(payload, a.secret))) return null;
  try { const d = JSON.parse(Buffer.from(payload, 'base64url').toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; }
}
const cookie = (token, req, clear) => `en_admin=${clear ? '' : token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${clear ? 0 : DAYS * 86400}${req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;

/* Límite de intentos por IP en memoria */
const hits = new Map();
function limit(key, max, windowMs) {
  const now = Date.now(); const a = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (a.length >= max) { hits.set(key, a); return false; }
  a.push(now); hits.set(key, a); return true;
}
/* Intentos fallidos de ingreso: solo cuentan los errores, un ingreso correcto reinicia el contador */
const blocked = (key, max, windowMs) => (hits.get(key) || []).filter((t) => Date.now() - t < windowMs).length >= max;
const fail = (key) => { const a = hits.get(key) || []; a.push(Date.now()); hits.set(key, a); };
const clear = (key) => hits.delete(key);
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 36e5)) hits.delete(k); }, 6e5).unref();
const ip = (req) => (process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress || '';
const isLocal = (req) => /^(::1|127\.0\.0\.1|::ffff:127\.0\.0\.1)$/.test(req.socket.remoteAddress || '') && !req.headers['x-forwarded-for'];

module.exports = { blocked, fail, clear, hasAdmin, setCredentials, check, makeToken, readToken, cookie, limit, ip, isLocal, load };
