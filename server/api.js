/* API del panel /admin y de la solicitud pública del formulario «Arma tu viaje». */
const fs = require('fs');
const path = require('path');
const store = require('./store');
const auth = require('./auth');
const storage = require('./storage');

const ROOT = path.join(__dirname, '..');
const MAX_PHOTO = 4.4e6;   // Vercel no recibe cuerpos de más de 4,5 MB: el panel reduce la foto en el navegador antes de enviarla
const CONTENT_KEYS = store.content.KEYS;
const ARRAY_KEYS = new Set(['EN_PROPS']);
const DOC_TYPES = Object.keys(store.PREFIX);

const COMPANY_DEFAULT = {
  name: 'Entre Nieblas S.A.S.', slogan: 'Aventura y tradición', nit: '', regime: '', rnt: '', legalRep: '', legalRepId: '',
  address: 'La Merced, Caldas, Colombia', phone: '', email: 'gerenciaentrenieblas@gmail.com', web: '',
  banks: [], signature: '', signer: '', signerRole: '',
  defaults: { ivaPct: 0, validityDays: 15, currency: 'COP' },
  terms: {
    cotizacion: 'Los valores corresponden al servicio descrito y pueden variar según el número de personas, la fecha y las condiciones climáticas. La reserva se confirma con el pago del anticipo acordado.',
    cobro: 'Agradecemos realizar el pago por transferencia a la cuenta indicada y enviar el soporte al correo de contacto.',
    pago: 'Pago por los servicios prestados en el marco de la operación turística de Entre Nieblas S.A.S.',
    itinerario: 'La programación está sujeta a las condiciones meteorológicas, la disponibilidad de los aliados y la logística de los desplazamientos.'
  }
};

const send = (res, code, obj, headers) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers)); res.end(JSON.stringify(obj)); };
const fail = (res, code, msg) => send(res, code, { error: msg });
function body(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    let over = false;
    req.on('data', (c) => { n += c.length; if (over) return; if (n > max) { over = true; chunks.length = 0; reject(Object.assign(new Error('too big'), { code: 413 })); } else chunks.push(c); });   // se sigue leyendo (y descartando) para poder contestar el error
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
async function jsonBody(req, max) {
  const b = await body(req, max || 1e6);
  try { const o = JSON.parse(b.toString() || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { throw Object.assign(new Error('bad json'), { code: 400 }); }
}
const str = (v, n) => String(v == null ? '' : v).slice(0, n || 500);

/* ---- contenido del sitio ---- */
/* Fotos y videos del recorrido: todo lo que llega termina en el HTML del sitio, así que se valida cada campo */
const RE = { key: /^[a-z0-9-]{1,60}$/, up: /^uploads\/[\w.-]+\.(webp|jpg|png)$/, c: /^#[0-9a-f]{6}$/i, pos: /^\d{1,3}% \d{1,3}%$/, lq: /^data:image\/webp;base64,[A-Za-z0-9+/=]{1,6000}$/, dur: /^\d{1,3}:\d{2}$/,
  vsrc: /^assets\/(video|uploads)\/[\w.-]+\.mp4$/, vposter: /^assets\/(video|uploads)\/[\w.-]+\.(webp|jpg|png)$/, sizes: [480, 640, 800, 1024, 1200, 1600] };
const PLACES = ['nosotros', 'propuestas', 'comunidad', 'franja'];
const txt = (o) => !o || (typeof o.es === 'string' && typeof o.en === 'string' && o.es.length < 400 && o.en.length < 400);
function validStory(v) {
  if (!v || typeof v !== 'object') return 'EN_STORY: formato inválido';
  for (const [k, p] of Object.entries(v.photos || {})) {
    if (!RE.key.test(k) || !p || typeof p !== 'object') return 'Foto «' + k + '»: nombre inválido';
    if (p.up !== undefined && !RE.up.test(p.up)) return 'Foto «' + k + '»: ruta inválida';
    if (!RE.c.test(p.c || '') || !RE.pos.test(p.pos || '') || (p.lq && !RE.lq.test(p.lq))) return 'Foto «' + k + '»: color, posición o miniatura inválidos';
    if (!(+p.w > 0 && +p.h > 0 && +p.zoom >= 1 && +p.zoom <= 3) || !/^\d{1,2} ?\/ ?\d{1,2}$/.test(String(p.ar))) return 'Foto «' + k + '»: medidas inválidas';
    if (!p.up && !(Array.isArray(p.s) && p.s.every((x) => RE.sizes.includes(x)))) return 'Foto «' + k + '»: tamaños inválidos';
    if (p.origin !== undefined && !RE.pos.test(p.origin)) return 'Foto «' + k + '»: origen inválido';
    if (![p.alt, p.cap, p.tag].every(txt)) return 'Foto «' + k + '»: textos inválidos';
  }
  for (const [k, n] of Object.entries(v.slots || {})) if (!/^[A-Za-z0-9]{1,30}$/.test(k) || typeof n !== 'string' || (n && !RE.key.test(n))) return 'Lugar «' + k + '» inválido';
  if (v.strip !== undefined && !(Array.isArray(v.strip) && v.strip.length <= 30 && v.strip.every((k) => typeof k === 'string' && RE.key.test(k)))) return 'Franja: máximo 30 fotos válidas';
  if (v.videos !== undefined) {
    if (!Array.isArray(v.videos) || v.videos.length > 12) return 'Videos: máximo 12';
    for (const d of v.videos) {
      if (!d || !RE.key.test(d.id || '') || !RE.vsrc.test(d.src || '') || !RE.vposter.test(d.poster || '') || !RE.dur.test(d.dur || '') || !RE.c.test(d.c || '') || !(+d.w > 0 && +d.h > 0)) return 'Video inválido: revisa el archivo, el póster y la duración';
      if (!txt(d.title) || !txt(d.tag)) return 'Video: textos inválidos';
      if (d.place !== undefined && !PLACES.includes(d.place)) return 'Video: lugar inválido';
    }
  }
  return '';
}
function validContent(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'Formato inválido';
  for (const k of Object.keys(o)) {
    if (!CONTENT_KEYS.includes(k)) return 'Clave no permitida: ' + k;
    if (k === 'EN_STORY') { const e = validStory(o[k]); if (e) return e; }
    if (ARRAY_KEYS.has(k) && !Array.isArray(o[k])) return k + ' debe ser una lista';
    if (ARRAY_KEYS.has(k) && o[k].some((x) => !x || typeof x.id !== 'string' || !x.id)) return k + ': cada elemento necesita un id';
  }
  return '';
}
const js = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
/* Contenido original (site_content.base): reemplaza a js/i18n.js. Devuelve null si la base aún no está sembrada. */
/* Textos nuevos del repositorio que la base aún no tiene (por ejemplo, tras un despliegue sin `npm run db:seed`): se completan aquí, sin pisar lo ya guardado */
let repoBase = null;
function repo() {
  if (!repoBase) { const ctx = { window: {} }; require('vm').createContext(ctx); require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8'), ctx); repoBase = JSON.parse(JSON.stringify(ctx.window)); }
  return repoBase;
}
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function fill(db, src) {
  if (!isObj(db) || !isObj(src)) return db;
  const out = Object.assign({}, db);
  for (const k of Object.keys(src)) out[k] = k in out ? fill(out[k], src[k]) : src[k];
  return out;
}
async function baseJs() {
  const c = await store.content.cached(); if (!c.complete) return null;
  let r = {}; try { r = repo(); } catch (e) { console.error('[Contenido] No se pudo leer js/i18n.js:', e.message); }
  return '/* Contenido servido desde Supabase (site_content) */\n' + CONTENT_KEYS.map((k) => 'window.' + k + ' = ' + js(k === 'EN_T' ? fill(c.base[k], r[k]) : c.base[k]) + ';\n').join('');
}
/* Cambios hechos desde /admin (site_content.override): reemplaza a js/content.js */
async function contentJs() {
  const apply = require('../js/content-apply.js'); const c = (await store.content.cached()).over;
  if (!Object.keys(c).length) return '/* Sin cambios del panel */\n';
  return '(' + apply.toString() + ')(window,' + js(c) + ');\n';
}
/* ¿El sitio está usando este archivo subido? */
async function inUse(name) {
  const c = await store.content.fresh(); const w = {}; CONTENT_KEYS.forEach((k) => { w[k] = c.base[k] || {}; }); require('../js/content-apply.js')(w, c.over);
  const text = JSON.stringify(w); return text.includes('uploads/' + name + '"');
}

/* ---- imágenes ---- */
async function imageList() {
  const out = []; const seen = new Set();
  try {
    for (const f of fs.readdirSync(path.join(ROOT, 'assets', 'img'))) {
      const m = /^(c\d+|wide-[a-z]+)-(\d+)\.webp$/.exec(f); if (!m || seen.has(m[1])) continue; seen.add(m[1]);
      out.push({ path: m[1] + '.jpg', thumb: 'assets/img/' + m[1] + '-' + (m[1].startsWith('wide') ? 640 : 160) + '.webp', base: true });
    }
  } catch (e) { /* sin imágenes base */ }
  for (const f of await storage.images()) out.push({ path: 'uploads/' + f, thumb: 'assets/uploads/' + f });
  return out;
}
function kind(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.slice(0, 4).toString('hex') === '89504e47') return 'png';
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
  return '';
}
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const slugOf = (v, fallback) => str(v || fallback, 60).replace(/\.\w+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;
/* Video: el navegador lo sube directo a Supabase Storage con una dirección firmada (no pasa por el servidor); luego se verifica */
async function videoTicket(res, q) {
  const name = slugOf(q.get('name'), 'video') + '-' + store.uid() + '.mp4';
  const t = await storage.signedUpload(name); send(res, 200, { name, url: t.url, token: t.token, path: 'assets/uploads/' + name });
}
async function videoDone(res, q) {
  const name = str(q.get('name'), 120); if (!/^[a-z0-9-]+\.mp4$/.test(name)) return fail(res, 400, 'Nombre inválido');
  const bad = await storage.verifyVideo(name);
  if (bad) { if (bad.code !== 404) await storage.remove(name).catch(() => {}); return fail(res, bad.code, bad.error); }
  send(res, 200, { path: 'assets/uploads/' + name });
}
async function upload(req, res, q) {
  const b = await body(req, MAX_PHOTO); const k = kind(b); if (!k) return fail(res, 415, 'Solo se admiten fotos JPG, PNG o WebP.');
  const name = slugOf(q.get('name'), 'foto') + '-' + store.uid() + '.' + k;
  await storage.put(name, b, MIME[k]);
  send(res, 200, { path: 'uploads/' + name, thumb: 'assets/uploads/' + name });
}

/* ---- registros ---- */
const DOC_STATUS = { cotizacion: ['borrador', 'enviada', 'aceptada', 'rechazada'], cobro: ['borrador', 'enviada', 'pagada', 'anulada'], pago: ['borrador', 'programado', 'pagado', 'anulado'], itinerario: ['borrador', 'confirmado', 'realizado', 'cancelado'] };
function cleanDoc(d, old) {
  if (old) d.type = old.type;   // el tipo y el número no cambian: el número lo asigna y lo protege la base de datos
  if (!DOC_TYPES.includes(d.type)) return 'Tipo de documento inválido';
  if (JSON.stringify(d).length > 3e5) return 'Documento demasiado grande';
  if (!DOC_STATUS[d.type].includes(d.status)) d.status = 'borrador';
  return '';
}
/* Una fecha mal escrita no debe hacer perder la solicitud: se guarda sin fecha */
const isoDate = (v) => { const t = str(v, 10); const d = new Date(t + 'T00:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(d) && d.toISOString().slice(0, 10) === t ? t : ''; };
function cleanRequest(o) {
  return { name: str(o.name, 120), contact: str(o.contact, 120), date: isoDate(o.date), people: Math.max(0, Math.min(500, Math.round(+o.people) || 0)), who: str(o.who, 30), days: str(o.days, 10),
    mood: Array.isArray(o.mood) ? o.mood.slice(0, 8).map((x) => str(x, 20)) : [], notes: str(o.notes, 1000), text: str(o.text, 2000), trip: Array.isArray(o.trip) ? o.trip.slice(0, 20).map((x) => str(x, 30)).filter(Boolean) : [], lang: o.lang === 'en' ? 'en' : 'es', status: 'nueva' };
}

async function handle(req, res, url) {
  const p = url.pathname; const m = req.method; const seg = p.split('/').filter(Boolean).slice(1);   // ['content'] …
  try {
    /* --- públicas --- */
    if (m === 'POST' && seg[0] === 'requests' && !seg[1]) {
      if (!auth.limit('req:' + auth.ip(req), 10, 36e5)) return fail(res, 429, 'Demasiadas solicitudes');
      const o = await jsonBody(req, 2e4); if (o.website) return send(res, 200, { ok: true });   // trampa para bots
      const r = cleanRequest(o); if (!r.name.trim() || !r.contact.trim()) return fail(res, 400, 'Faltan datos');
      await store.col.add('requests', r); return send(res, 200, { ok: true });
    }
    if (m === 'GET' && seg[0] === 'session') return send(res, 200, { authed: !!(await auth.readToken(req)), setup: !(await auth.hasAdmin()), canSetup: auth.isLocal(req) });
    if (m !== 'GET' && req.headers['x-requested-with'] !== 'admin') return fail(res, 403, 'Solicitud no permitida');
    if (m === 'POST' && seg[0] === 'setup') {
      if (await auth.hasAdmin()) return fail(res, 409, 'Ya existe una cuenta');
      if (!auth.isLocal(req)) return fail(res, 403, 'La cuenta inicial solo se crea desde el computador donde corre el servidor (o con: node tools/admin-user.js)');
      const o = await jsonBody(req, 1e4); const u = str(o.user, 60).trim(); const pw = String(o.password || '');
      if (u.length < 3) return fail(res, 400, 'El usuario necesita al menos 3 caracteres'); if (pw.length < 8) return fail(res, 400, 'La contraseña necesita al menos 8 caracteres');
      await auth.setCredentials(u, pw); return send(res, 200, { ok: true }, { 'Set-Cookie': auth.cookie(await auth.makeToken(), req) });
    }
    if (m === 'POST' && seg[0] === 'login') {
      const key = 'login:' + auth.ip(req);
      if (auth.blocked(key, 8, 9e5)) return fail(res, 429, 'Demasiados intentos. Espera unos minutos.');
      const o = await jsonBody(req, 1e4);
      if (!(await auth.check(str(o.user, 60), str(o.password, 200)))) { auth.fail(key); return fail(res, 401, 'Usuario o contraseña incorrectos'); }
      auth.clear(key);
      return send(res, 200, { ok: true }, { 'Set-Cookie': auth.cookie(await auth.makeToken(), req) });
    }
    if (m === 'POST' && seg[0] === 'logout') return send(res, 200, { ok: true }, { 'Set-Cookie': auth.cookie('', req, true) });

    /* --- todo lo demás exige sesión --- */
    if (!(await auth.readToken(req))) return fail(res, 401, 'Sesión no iniciada');

    if (m === 'POST' && seg[0] === 'password') {
      const o = await jsonBody(req, 1e4); const a = await auth.load();
      if (!(await auth.check(a.user, str(o.current, 200)))) return fail(res, 400, 'La contraseña actual no coincide');
      if (String(o.next || '').length < 8) return fail(res, 400, 'La nueva contraseña necesita al menos 8 caracteres');
      await auth.setCredentials(a.user, String(o.next)); return send(res, 200, { ok: true }, { 'Set-Cookie': auth.cookie(await auth.makeToken(), req) });
    }
    if (seg[0] === 'content' && !seg[1]) {
      if (m === 'GET') return send(res, 200, (await store.content.fresh()).over);
      if (m === 'PUT') { const o = await jsonBody(req, 3e6); const e = validContent(o); if (e) return fail(res, 400, e); await store.content.save(o); return send(res, 200, { ok: true }); }
    }
    if (seg[0] === 'company' && !seg[1]) {
      if (m === 'GET') return send(res, 200, Object.assign({}, COMPANY_DEFAULT, await store.company.get()));
      if (m === 'PUT') { const o = await jsonBody(req, 2e6); if (Array.isArray(o)) return fail(res, 400, 'Formato inválido'); return send(res, 200, await store.company.save(o)); }
    }
    if (seg[0] === 'images' && m === 'GET') return send(res, 200, await imageList());
    if (seg[0] === 'video-ticket' && m === 'POST') return await videoTicket(res, url.searchParams);
    if (seg[0] === 'video-done' && m === 'POST') return await videoDone(res, url.searchParams);
    if (seg[0] === 'upload') {
      if (m === 'POST') return await upload(req, res, url.searchParams);
      if (m === 'DELETE') { const f = path.basename(str(url.searchParams.get('path'), 200)); if (await inUse(f)) return fail(res, 409, 'La foto se está usando en el sitio: cámbiala antes en la sección donde aparece.'); await storage.remove(f); return send(res, 200, { ok: true }); }
    }
    if (seg[0] === 'backup' && m === 'GET') {
      const all = { exported: new Date().toISOString(), content: (await store.content.fresh()).over, company: await store.company.get(), counters: await store.counters() };
      for (const c of store.COLS) all[c] = await store.col.all(c);
      return send(res, 200, all, { 'Content-Disposition': 'attachment; filename="entre-nieblas-respaldo-' + new Date().toISOString().slice(0, 10) + '.json"' });
    }
    if (store.COLS.has(seg[0])) {
      const c = seg[0]; const id = seg[1];
      if (!id && m === 'GET') return send(res, 200, await store.col.all(c));
      if (id && m === 'GET') { const r = await store.col.get(c, id); return r ? send(res, 200, r) : fail(res, 404, 'No existe'); }
      if (!id && m === 'POST') {
        const o = await jsonBody(req, 4e5);
        if (c === 'docs') { const e = cleanDoc(o, null); if (e) return fail(res, 400, e); }
        return send(res, 200, await store.col.add(c, o));
      }
      if (id && m === 'PUT') {
        const old = await store.col.get(c, id); if (!old) return fail(res, 404, 'No existe');
        const o = await jsonBody(req, 4e5);
        if (c === 'docs') { const e = cleanDoc(o, old); if (e) return fail(res, 400, e); }
        const r = await store.col.put(c, id, o); return r ? send(res, 200, r) : fail(res, 404, 'No existe');
      }
      if (id && m === 'DELETE') {
        if (await store.col.del(c, id, c === 'docs' ? { status: 'borrador' } : null)) return send(res, 200, { ok: true });
        return c === 'docs' && (await store.col.get(c, id)) ? fail(res, 409, 'Solo se eliminan borradores; los demás documentos se anulan para conservar el consecutivo.') : fail(res, 404, 'No existe');
      }
    }
    return fail(res, 404, 'No encontrado');
  } catch (e) {
    if (e.code === 413) return fail(res, 413, 'La foto es demasiado grande para enviarla (máximo 4 MB).');
    if (e.code === 400) return fail(res, 400, 'Formato inválido');
    if (/^2[23]/.test(e.pg || '')) { console.error('[Supabase]', m, p, e.pg, e.message); return fail(res, 400, 'Hay un dato que no es válido: revisa las fechas, los estados y los campos obligatorios.'); }   // reglas de la base
    console.error('[API]', m, p, e.pg || e.code || '', e.message);
    if (e.code === 'NO_DB') return fail(res, 503, 'La base de datos no está configurada en el servidor (archivo .env).');
    return e.pg !== undefined ? fail(res, 503, 'No se pudo conectar con la base de datos. Intenta de nuevo en un momento.') : fail(res, 500, 'Error del servidor');
  }
}

module.exports = { handle, baseJs, contentJs };
