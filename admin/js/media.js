/* Panel Entre Nieblas — fotos y videos del recorrido (los «Claros» del sitio) */
(function () {
  'use strict';
  const A = window.A; const E = A.esc;

  // Lugares del sitio donde va una foto (las claves las usa js/story.js)
  const SLOTS = [
    ['manifest0', 'Inicio · propósito, primer tercio', 'Vertical'], ['manifest1', 'Inicio · propósito, segundo tercio', 'Vertical'], ['manifest2', 'Inicio · propósito, tercer tercio', 'Vertical'],
    ['cta', 'Cierre de página · fondo de «¿Abrimos la ventana?»', 'Horizontal'],
    ['stopRecepcion', 'Ruta del Casao · parada de la recepción', 'Vertical u horizontal'], ['stopAlmuerzo', 'Ruta del Casao · parada del almuerzo', 'Vertical u horizontal'], ['stopCafe', 'Ruta del Casao · parada del café', 'Vertical u horizontal'],
    ['stopParapente', 'Ruta del Casao · parada del parapente', 'Vertical u horizontal'], ['stopMiradores', 'Ruta del Casao · parada de los miradores', 'Vertical u horizontal'], ['stopTemplo', 'Ruta del Casao · parada del templo', 'Vertical u horizontal'],
    ['comunidad', 'Comunidad · bajo el texto', 'Vertical'], ['fiesta0', 'Comunidad · fiestas y tradiciones (primera)', 'Vertical'], ['fiesta1', 'Comunidad · fiestas y tradiciones (segunda)', 'Vertical'],
    ['nosotros', 'Nosotros · banda bajo los videos', 'Horizontal'], ['nosotros2', 'Nosotros · al lado de la banda', 'Vertical']
  ];
  const PLACES = [['nosotros', 'Nosotros'], ['propuestas', 'Propuestas («Así es un recorrido»)'], ['comunidad', 'Comunidad («Fiestas y tradiciones»)'], ['franja', 'Inicio · franja, en bucle y sin sonido']];
  const placeName = (p) => (PLACES.find((x) => x[0] === (p || 'nosotros')) || PLACES[0])[1];
  const thumb = (n, p) => (p.up ? '/assets/' + p.up : '/assets/img/story/' + n + '-' + p.s[0] + '.webp');
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const rid = () => Math.random().toString(36).slice(2, 5);

  /* ---- una foto subida: medidas, color medio y miniatura de 24 px, calculados en el navegador ---- */
  async function registerUpload(path) {
    const img = new Image(); img.src = '/assets/' + path; await img.decode();
    const c = document.createElement('canvas'); c.width = 24; c.height = Math.max(1, Math.round(24 * img.naturalHeight / img.naturalWidth)); const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
    const d = document.createElement('canvas'); d.width = d.height = 1; const y = d.getContext('2d'); y.drawImage(img, 0, 0, 1, 1); const [r, g, b] = y.getImageData(0, 0, 1, 1).data;
    let lq = ''; try { lq = c.toDataURL('image/webp', 0.4); } catch (e) { /* sin miniatura */ } if (!/^data:image\/webp;base64,/.test(lq)) lq = '';
    return { w: img.naturalWidth, h: img.naturalHeight, up: path, c: '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''), lq, ar: img.naturalWidth >= img.naturalHeight ? '3 / 2' : '4 / 5', pos: '50% 50%', zoom: 1, arch: false, alt: { es: '', en: '' } };
  }

  /* ---- un video: duración, medidas, color y un fotograma de póster, leídos en el navegador ---- */
  function probeVideo(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.src = url;
      v.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo leer el video. Usa un MP4 (H.264).')); };
      v.onloadedmetadata = () => { v.currentTime = Math.min(0.2, (v.duration || 1) / 2); };
      v.onseeked = () => {
        const k = Math.min(1, 720 / v.videoWidth); const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        const d = document.createElement('canvas'); d.width = d.height = 1; d.getContext('2d').drawImage(v, 0, 0, 1, 1); const px = d.getContext('2d').getImageData(0, 0, 1, 1).data;
        c.toBlob((blob) => { URL.revokeObjectURL(url); res({ dur: mmss(v.duration), w: v.videoWidth, h: v.videoHeight, c: '#' + Array.from(px.slice(0, 3)).map((n) => n.toString(16).padStart(2, '0')).join(''), poster: blob, posterUrl: c.toDataURL('image/jpeg', 0.7) }); }, 'image/webp', 0.82);
      };
    });
  }
  /* El video va directo del navegador a Supabase Storage con una dirección firmada (el hosting no deja pasar archivos grandes) */
  async function call(path) {
    const r = await fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'admin' } });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'No se pudo subir el video'); return d;
  }
  async function uploadVideo(file, onProgress) {
    const t = await call('/api/video-ticket?name=' + encodeURIComponent(file.name));
    await new Promise((res, rej) => {
      const fd = new FormData(); fd.append('cacheControl', '31536000'); fd.append('', file);
      const x = new XMLHttpRequest(); x.open('PUT', t.url); x.setRequestHeader('x-upsert', 'false');
      x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      x.onload = () => { if (x.status >= 200 && x.status < 300) return res(); let m = ''; try { m = JSON.parse(x.responseText).message || ''; } catch (e) { /* sin cuerpo */ } rej(new Error(x.status === 413 || /exceed|size/i.test(m) ? 'El video es más pesado de lo que permite el almacenamiento: comprímelo antes de subirlo.' : (m || 'No se pudo subir el video'))); };
      x.onerror = () => rej(new Error('Se cortó la conexión al subir el video')); x.send(fd);
    });
    return call('/api/video-done?name=' + encodeURIComponent(t.name));
  }

  A.pages['contenido/medios'] = (main) => {
    const work = A.effective('EN_STORY'); const base = A.base.EN_STORY;
    const body = A.frame(main, {
      title: 'Fotos y videos del recorrido', desc: 'Las fotos repartidas por el sitio, la franja «Así se vive La Merced» y los videos. Cambia la foto de un lugar, ajusta su encuadre y su descripción, o sube nuevas.',
      view: '/#nosotros', keys: ['EN_STORY'],
      save() {
        for (const [k, label] of SLOTS) { const n = work.slots[k]; if (!n) continue; const p = work.photos[n]; if (!p) { work.slots[k] = ''; continue; } if (!p.alt.es.trim() || !p.alt.en.trim()) return `Falta la descripción (ES y EN) de la foto de «${label}». Entra a «Descripción y encuadre».`; }
        for (const n of work.strip) { const a = work.photos[n].alt; if (!a.es.trim() || !a.en.trim()) return 'Falta la descripción (ES y EN) de una foto de la franja. Entra a «Descripción y encuadre».'; }
        for (const d of work.videos) if (!d.title.es.trim() || !d.title.en.trim()) return 'Cada video necesita título en español y en inglés.';
        const photos = {}; for (const [n, p] of Object.entries(work.photos)) if (JSON.stringify(p) !== JSON.stringify(base.photos[n])) photos[n] = p;
        A.content.EN_STORY = { photos, slots: A.clone(work.slots), videos: A.clone(work.videos), strip: work.strip.slice() }; return '';
      }
    });
    body.innerHTML = `<section class="mm"><div class="mm__h"><h2>Inicio · franja «Así se vive La Merced»</h2><button type="button" class="btn btn--small btn--primary" data-sadd>+ Añadir foto</button></div><p class="mm__s">Fotos en el orden en que aparecen. Los videos marcados para la franja se intercalan solos.</p><div class="slots" id="strip"></div></section>
      <section class="mm"><h2>Fotos en cada lugar</h2><div class="slots" id="slots"></div></section>
      <section class="mm"><div class="mm__h"><h2>Videos</h2><button type="button" class="btn btn--small btn--primary" data-vadd>+ Añadir video</button></div><p class="mm__s">Se ven en ventanas verticales y se descargan solo cuando alguien los pulsa; los de la franja del inicio corren solos, sin sonido (mejor cortos, de 10 a 15 segundos). MP4 vertical de menos de 80 MB.</p><div class="vlist" id="vlist"></div></section>`;
    const dirty = () => A.setDirty(true);

    /* ---------- fotos ---------- */
    const drawSlots = () => {
      A.$('#slots', body).innerHTML = SLOTS.map(([k, label, hint]) => { const n = work.slots[k]; const p = n && work.photos[n];
        return `<article class="slot"><div class="slot__img">${p ? `<img src="${E(thumb(n, p))}" alt="">` : '<span>Sin foto</span>'}</div><div class="slot__b"><b>${E(label)}</b><small>Formato recomendado: ${E(hint)}</small>${p ? `<p class="slot__cap">${E(p.alt.es || 'Sin descripción')}</p>` : ''}
          <div class="slot__a"><button type="button" class="btn btn--small" data-pick="${k}">${p ? 'Cambiar foto' : 'Elegir foto'}</button>${p ? `<button type="button" class="btn btn--small btn--ghost" data-text="${k}">Descripción y encuadre</button><button type="button" class="btn btn--small btn--ghost" data-clear="${k}">Quitar</button>` : ''}</div></div></article>`; }).join('');
    };
    const drawStrip = () => {
      work.strip = (work.strip || []).filter((n) => work.photos[n]);
      A.$('#strip', body).innerHTML = work.strip.map((n, i) => { const p = work.photos[n];
        return `<article class="slot"><div class="slot__img"><img src="${E(thumb(n, p))}" alt=""></div><div class="slot__b"><p class="slot__cap">${E(p.alt.es || 'Sin descripción')}</p>
          <div class="slot__a"><button type="button" class="ib" data-sleft="${i}" ${i === 0 ? 'disabled' : ''} title="Mover antes">←</button><button type="button" class="ib" data-sright="${i}" ${i === work.strip.length - 1 ? 'disabled' : ''} title="Mover después">→</button><button type="button" class="btn btn--small btn--ghost" data-stext="${i}">Descripción y encuadre</button><button type="button" class="btn btn--small btn--ghost" data-sdel="${i}">Quitar</button></div></div></article>`; }).join('') || '<p class="empty">Sin fotos en la franja.</p>';
    };
    const drawPhotos = () => { drawSlots(); drawStrip(); };
    function pickPhoto(cur, done) {
      A.modal('<h3 class="modal__h">Elegir foto</h3><div class="lib" id="mlib">Cargando…</div><label class="btn btn--primary lib__up">Subir una foto nueva<input type="file" accept="image/jpeg,image/png,image/webp" hidden></label><p class="modal__p modal__p--s">Las fotos nuevas se reducen y se convierten a WebP; después escribe su descripción en «Descripción y encuadre».</p>', { wide: true, onMount: async (w, close) => {
        const grid = A.$('#mlib', w);
        const items = Object.entries(work.photos).map(([n, p]) => ({ n, t: thumb(n, p), l: p.alt.es || n }));
        let ups = []; try { ups = (await A.api('GET', 'images')).filter((i) => !i.base && !Object.values(work.photos).some((p) => p.up === i.path)); } catch (e) { /* sin lista */ }
        grid.innerHTML = items.map((i) => `<button type="button" class="lib__i${i.n === cur ? ' is-on' : ''}" data-n="${E(i.n)}"><img src="${E(i.t)}" alt="" loading="lazy"><span>${E(i.l.slice(0, 28))}</span></button>`).join('')
          + ups.map((i) => `<button type="button" class="lib__i" data-up="${E(i.path)}"><img src="/${E(i.thumb)}" alt="" loading="lazy"><span>Subida</span></button>`).join('');
        const choose = (n) => { done(n); dirty(); close(); drawPhotos(); };
        const reg = async (path) => { const n = 'u-' + A.slug(path.replace(/^uploads\//, '').replace(/\.\w+$/, '')).slice(0, 40); if (!work.photos[n]) work.photos[n] = await registerUpload(path); choose(n); if (!work.photos[n].alt.es) A.toast('Escribe la descripción de la foto en «Descripción y encuadre»'); };
        grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) choose(b.dataset.n); else if (b.dataset.up) reg(b.dataset.up).catch((er) => A.toast(er.message, 'error')); });
        A.$('input[type=file]', w).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; grid.textContent = 'Subiendo…'; try { const d = await A.uploadFile(f); await reg(d.path); } catch (er) { A.toast(er.message, 'error'); } });
      } });
    }
    function editPhoto(n) {
      const p = work.photos[n]; const [px, py] = p.pos.split(' ').map((v) => parseInt(v, 10));
      A.modal(`<h3 class="modal__h">Descripción y encuadre</h3>
        <div class="pe"><div class="pe__prev"><div class="pe__pane"><img src="${E(thumb(n, p))}" alt=""></div><small>Vista del encuadre (4:5)</small></div>
        <div class="pe__f"><label>Descripción de la foto (ES) <i>*</i><textarea rows="2" data-k="alt.es">${E(p.alt.es)}</textarea></label><label>Description (EN) <i>*</i><textarea rows="2" data-k="alt.en">${E(p.alt.en)}</textarea></label>
          <small class="mm__s">Esta descripción no se ve en la página: la leen los lectores de pantalla y los buscadores.</small>
          <label>Encuadre horizontal <output id="ox">${px}%</output><input type="range" min="0" max="100" value="${px}" id="px"></label><label>Encuadre vertical <output id="oy">${py}%</output><input type="range" min="0" max="100" value="${py}" id="py"></label>
          <label>Acercamiento <output id="oz">${(+p.zoom).toFixed(2)}×</output><input type="range" min="1" max="2" step="0.05" value="${p.zoom}" id="pz"></label>
          <label class="check"><input type="checkbox" id="parch"${p.arch ? ' checked' : ''}><span>Marco en arco</span></label></div></div>
        <div class="modal__actions"><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Aplicar</button></div>`, { wide: true, onMount: (w, close) => {
        const img = A.$('.pe__pane img', w); const upd = () => { const x = A.$('#px', w).value, y = A.$('#py', w).value, z = A.$('#pz', w).value; img.style.objectPosition = `${x}% ${y}%`; img.style.transform = `scale(${z})`; A.$('#ox', w).textContent = x + '%'; A.$('#oy', w).textContent = y + '%'; A.$('#oz', w).textContent = (+z).toFixed(2) + '×'; };
        ['px', 'py', 'pz'].forEach((id) => A.$('#' + id, w).addEventListener('input', upd)); upd();
        A.$('[data-ok]', w).addEventListener('click', () => {
          A.$$('[data-k]', w).forEach((el) => { const [a, b] = el.dataset.k.split('.'); p[a][b] = el.value.trim(); });
          p.pos = `${A.$('#px', w).value}% ${A.$('#py', w).value}%`; p.zoom = +A.$('#pz', w).value; p.arch = A.$('#parch', w).checked; dirty(); close(); drawPhotos();
        });
      } });
    }
    body.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.pick) pickPhoto(work.slots[d.pick], (n) => { work.slots[d.pick] = n; }); else if (d.text) editPhoto(work.slots[d.text]); else if (d.clear) { work.slots[d.clear] = ''; dirty(); drawSlots(); }
      else if (d.sadd != null) { if (work.strip.length >= 30) return A.toast('Máximo 30 fotos en la franja', 'error'); pickPhoto('', (n) => { if (!work.strip.includes(n)) work.strip.push(n); }); }
      else if (d.stext != null) editPhoto(work.strip[+d.stext]);
      else if (d.sdel != null) { work.strip.splice(+d.sdel, 1); dirty(); drawStrip(); }
      else if (d.sleft != null || d.sright != null) { const i = +(d.sleft != null ? d.sleft : d.sright); const j = d.sleft != null ? i - 1 : i + 1; [work.strip[i], work.strip[j]] = [work.strip[j], work.strip[i]]; dirty(); drawStrip(); }
    });

    /* ---------- videos ---------- */
    const drawVideos = () => {
      A.$('#vlist', body).innerHTML = work.videos.map((d, i) => `<article class="vitem"><img src="/${E(d.poster)}" alt=""><div class="vitem__b"><b>${E(d.title.es || '(sin título)')}</b><small>${E(placeName(d.place))}</small><small>${E(d.title.en)} · ${E(d.dur)} · ${d.w}×${d.h}${d.w > d.h ? ' · horizontal' : ''}</small><span class="vitem__a"><button type="button" class="ib" data-vup="${i}" ${i === 0 ? 'disabled' : ''} title="Subir">↑</button><button type="button" class="ib" data-vdown="${i}" ${i === work.videos.length - 1 ? 'disabled' : ''} title="Bajar">↓</button><button type="button" class="btn btn--small" data-vedit="${i}">Editar</button><button type="button" class="btn btn--small btn--danger" data-vdel="${i}">Quitar</button></span></div></article>`).join('') || '<p class="empty">Sin videos.</p>';
    };
    function editVideo(i) {
      const isNew = i == null; const d = isNew ? { title: { es: '', en: '' } } : A.clone(work.videos[i]); let probe = null; let file = null;
      A.modal(`<h3 class="modal__h">${isNew ? 'Añadir video' : 'Editar video'}</h3><div class="pe"><div class="pe__prev"><div class="pe__pane pe__pane--v"><img id="vposter" ${isNew ? 'hidden' : `src="/${E(d.poster)}"`} alt=""></div><small id="vmeta">${isNew ? 'Elige un archivo MP4' : `${E(d.dur)} · ${d.w}×${d.h}`}</small></div>
        <div class="pe__f"><label class="btn btn--small vfile">${isNew ? 'Elegir video (MP4)' : 'Reemplazar el video'}<input type="file" accept="video/mp4" hidden></label>
          <label>Título (ES) <i>*</i><input data-k="title.es" value="${E(d.title.es)}"></label><label>Title (EN) <i>*</i><input data-k="title.en" value="${E(d.title.en)}"></label>
          <small class="mm__s">El título no se ve en la página: lo leen los lectores de pantalla.</small>
          <label>Dónde se muestra<select id="vplace">${PLACES.map(([v, l]) => `<option value="${v}"${v === (d.place || 'nosotros') ? ' selected' : ''}>${E(l)}</option>`).join('')}</select></label>
          <p class="mm__s" id="vwarn"></p><div class="vprog" id="vprog" hidden><i></i></div></div></div>
        <div class="modal__actions"><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Guardar</button></div>`, { wide: true, onMount: (w, close) => {
        const ok = A.$('[data-ok]', w); const warn = A.$('#vwarn', w);
        A.$('input[type=file]', w).addEventListener('change', async (e) => {
          file = e.target.files[0]; if (!file) return; warn.textContent = 'Leyendo el video…';
          try { probe = await probeVideo(file); A.$('#vposter', w).hidden = false; A.$('#vposter', w).src = probe.posterUrl; A.$('#vmeta', w).textContent = `${probe.dur} · ${probe.w}×${probe.h} · ${(file.size / 1e6).toFixed(1)} MB`; warn.textContent = probe.w > probe.h ? 'Es un video horizontal: se verá en una ventana más ancha. Los verticales se ven mejor.' : (file.size > 80e6 ? 'Pesa más de 80 MB: comprímelo antes de subirlo.' : ''); }
          catch (er) { probe = null; file = null; warn.textContent = er.message; }
        });
        ok.addEventListener('click', async () => {
          A.$$('[data-k]', w).forEach((el) => { const [a, b] = el.dataset.k.split('.'); d[a][b] = el.value.trim(); });
          if (!d.title.es || !d.title.en) { warn.textContent = 'Escribe el título en español y en inglés.'; return; }
          if (isNew && !probe) { warn.textContent = 'Elige primero el archivo de video.'; return; }
          if (file && file.size > 80e6) return;
          d.place = A.$('#vplace', w).value;
          ok.disabled = true;
          try {
            if (probe) {
              const bar = A.$('#vprog', w); bar.hidden = false; warn.textContent = 'Subiendo el video…';
              const v = await uploadVideo(file, (f) => { A.$('i', bar).style.width = Math.round(f * 100) + '%'; });
              const pf = await A.uploadFile(new File([probe.poster], 'poster.webp', { type: probe.poster.type || 'image/webp' }));
              Object.assign(d, { src: v.path, poster: 'assets/' + pf.path, w: probe.w, h: probe.h, dur: probe.dur, c: probe.c }); if (isNew) d.id = (A.slug(d.title.es) || 'video').slice(0, 40) + '-' + rid();
            }
            if (isNew) work.videos.push(d); else work.videos[i] = d; dirty(); close(); drawVideos(); A.toast('Video listo; guarda los cambios para publicarlo');
          } catch (er) { warn.textContent = er.message; ok.disabled = false; }
        });
      } });
    }
    A.$('[data-vadd]', body).addEventListener('click', () => { if (work.videos.length >= 12) return A.toast('Máximo 12 videos', 'error'); editVideo(null); });
    A.$('#vlist', body).addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vedit != null) editVideo(+b.dataset.vedit);
      else if (b.dataset.vup != null || b.dataset.vdown != null) { const i = +(b.dataset.vup != null ? b.dataset.vup : b.dataset.vdown); const j = b.dataset.vup != null ? i - 1 : i + 1; [work.videos[i], work.videos[j]] = [work.videos[j], work.videos[i]]; dirty(); drawVideos(); }
      else if (b.dataset.vdel != null) { if (!(await A.confirm('El video deja de verse en el sitio al guardar. El archivo queda guardado en el servidor.', { title: '¿Quitar el video?', yes: 'Quitar', danger: true }))) return; work.videos.splice(+b.dataset.vdel, 1); dirty(); drawVideos(); }
    });
    drawPhotos(); drawVideos();
  };
})();
