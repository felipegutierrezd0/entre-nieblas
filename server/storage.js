/* Fotos y videos subidos desde el panel: Supabase Storage (bucket público «uploads»).
 * Así funciona igual en el computador y en Vercel, donde no hay disco donde guardar archivos. */
const { db, url: dbUrl } = require('./db');

const BUCKET = 'uploads';
const VIDEO_MAX = 80e6;
const CACHE = '31536000';   // el nombre de cada archivo es único, así que se puede guardar un año
let ready = null;

/* Crea el bucket la primera vez (público: el sitio muestra las fotos directo desde Supabase) */
function ensure() {
  return ready || (ready = (async () => {
    const st = db().storage;
    const got = await st.getBucket(BUCKET);
    if (got.data) return;
    let r = await st.createBucket(BUCKET, { public: true, fileSizeLimit: VIDEO_MAX });
    if (r.error && /size|limit|exceed/i.test(r.error.message)) r = await st.createBucket(BUCKET, { public: true });   // el plan gratis acepta menos de 80 MB por archivo
    if (r.error && !/exist/i.test(r.error.message)) throw r.error;
  })().catch((e) => { ready = null; throw Object.assign(new Error(e.message || 'Storage'), { pg: e.code || e.statusCode || 'STORAGE' }); }));
}
const check = (r) => { if (r.error) throw Object.assign(new Error(r.error.message || 'Storage'), { pg: r.error.statusCode || r.error.code || 'STORAGE' }); return r.data; };

const publicUrl = (name) => dbUrl.replace(/\/$/, '') + '/storage/v1/object/public/' + BUCKET + '/' + encodeURIComponent(name);

module.exports = {
  VIDEO_MAX, publicUrl,
  async put(name, buf, type) { await ensure(); check(await db().storage.from(BUCKET).upload(name, buf, { contentType: type, cacheControl: CACHE, upsert: false })); },
  async remove(name) { await ensure(); check(await db().storage.from(BUCKET).remove([name])); },
  /* Fotos subidas, las más nuevas primero (los videos se listan aparte, en el contenido del sitio) */
  async images() {
    await ensure(); const out = [];
    for (let offset = 0; ; offset += 1000) {
      const part = check(await db().storage.from(BUCKET).list('', { limit: 1000, offset, sortBy: { column: 'created_at', order: 'desc' } }));
      out.push(...part.filter((f) => /\.(webp|jpg|png)$/.test(f.name)).map((f) => f.name)); if (part.length < 1000) return out;
    }
  },
  /* Subida directa del navegador a Storage: Vercel no deja pasar archivos de más de 4,5 MB por una función */
  async signedUpload(name) { await ensure(); const d = check(await db().storage.from(BUCKET).createSignedUploadUrl(name)); return { url: d.signedUrl, token: d.token }; },
  /* Después de subir: el archivo existe, pesa lo permitido y es un MP4 de verdad */
  async verifyVideo(name) {
    const r = await fetch(publicUrl(name), { headers: { Range: 'bytes=0-11' } });
    if (!r.ok) return { code: 404, error: 'No se encontró el video subido. Intenta de nuevo.' };
    const total = +((/\/(\d+)$/.exec(r.headers.get('content-range') || '') || [])[1] || r.headers.get('content-length') || 0);
    const head = Buffer.from(await r.arrayBuffer());
    if (total > VIDEO_MAX) return { code: 413, error: 'El video pesa más de 80 MB: comprímelo antes de subirlo.' };
    if (head.length < 12 || head.slice(4, 8).toString() !== 'ftyp') return { code: 415, error: 'Solo se admiten videos MP4 (H.264).' };
    return null;
  }
};
