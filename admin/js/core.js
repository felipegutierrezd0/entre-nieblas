/* Panel Entre Nieblas — núcleo: API, utilidades, ventanas y motor de formularios (vanilla JS) */
(function () {
  'use strict';
  const A = window.A = { pages: {}, content: {}, base: {} };

  /* ---------- utilidades ---------- */
  A.$ = (s, r) => (r || document).querySelector(s);
  A.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  A.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.clone = (o) => JSON.parse(JSON.stringify(o));
  A.slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
  A.num = (n) => nf.format(Math.round(+n || 0));
  A.cop = (n) => '$' + A.num(n);
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  A.date = (iso, lang) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); if (!m) return ''; return lang === 'en' ? `${MONTH_EN[+m[2] - 1]} ${+m[3]}, ${m[1]}` : `${+m[3]} ${MES[+m[2] - 1]} ${m[1]}`; };
  A.localDay = (ts) => { const d = new Date(ts); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };   // momento guardado en UTC -> día local
  A.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  A.addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  A.get = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  A.set = (o, path, v) => { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };

  /* ---------- API ---------- */
  A.api = async function (method, url, body) {
    const r = await fetch('/api/' + url, { method, credentials: 'same-origin', headers: Object.assign({ 'X-Requested-With': 'admin' }, body !== undefined ? { 'Content-Type': 'application/json' } : {}), body: body !== undefined ? JSON.stringify(body) : undefined });
    let d = null; try { d = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (r.status === 401 && url !== 'login' && A.onLoggedOut) A.onLoggedOut();
    if (!r.ok) throw Object.assign(new Error((d && d.error) || 'Algo salió mal'), { status: r.status });
    return d;
  };

  /* ---------- avisos y ventanas ---------- */
  A.toast = function (msg, kind) {
    let box = A.$('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast' + (kind ? ' toast--' + kind : ''); t.textContent = msg; box.appendChild(t);
    setTimeout(() => { t.classList.add('is-out'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? 5200 : 2600);
  };
  A.modal = function (html, o) {
    o = o || {}; const prev = document.activeElement;
    const wrap = document.createElement('div'); wrap.className = 'modal';
    wrap.innerHTML = `<div class="modal__box${o.wide ? ' modal__box--wide' : ''}" role="dialog" aria-modal="true" aria-label="${A.esc(o.title || '')}"><button type="button" class="modal__x" aria-label="Cerrar" data-close>×</button>${html}</div>`;
    document.body.appendChild(wrap); document.body.classList.add('is-modal');
    const close = (v) => { wrap.remove(); if (!A.$('.modal')) document.body.classList.remove('is-modal'); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); if (o.onClose) o.onClose(v); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    const first = A.$('input,select,textarea,button:not(.modal__x)', wrap); if (first) first.focus();
    if (o.onMount) o.onMount(wrap, close);
    return close;
  };
  A.confirm = (msg, o) => new Promise((res) => {
    o = o || {}; let done = false;
    A.modal(`<h3 class="modal__h">${A.esc(o.title || '¿Seguro?')}</h3><p class="modal__p">${A.esc(msg)}</p><div class="modal__actions"><button type="button" class="btn" data-close>${A.esc(o.no || 'Cancelar')}</button><button type="button" class="btn ${o.danger ? 'btn--danger' : 'btn--primary'}" data-ok>${A.esc(o.yes || 'Aceptar')}</button></div>`,
      { onMount: (w, close) => { A.$('[data-ok]', w).addEventListener('click', () => { done = true; res(true); close(); }); }, onClose: () => { if (!done) res(false); } });
  });

  /* ---------- formularios por esquema ----------
   * Un esquema es una lista de campos {k, label, type, …}. render() devuelve el HTML con name="ruta.al.dato" y
   * editor() enlaza los eventos: los datos se escriben en el objeto al teclear (sin re-dibujar) y las acciones
   * de lista (añadir, quitar, mover) re-dibujan.  Tipos: text, textarea, number, money, date, select, checks,
   * image, strings, pairs, list, group, tuple, toggle. */
  const norm = (p) => p.replace(/\.\d+(?=\.|$)/g, '.*');
  function Editor(root, schema, obj, o) {
    this.root = root; this.schema = schema; this.obj = obj; this.o = o || {}; this.reg = {};
    this.bind(); this.draw();
  }
  Editor.prototype.draw = function () {
    const st = this.root.scrollTop; const top = window.scrollY; this.reg = {};
    this.root.innerHTML = this.fields(this.schema, this.obj, '');
    this.root.scrollTop = st; if (top && window.scrollY !== top) window.scrollTo(0, top);
    if (this.o.onDraw) this.o.onDraw(this.root);
  };
  Editor.prototype.changed = function (path) { if (this.o.onChange) this.o.onChange(this.obj, path); };
  Editor.prototype.fields = function (schema, obj, base) { return schema.map((f) => this.field(f, obj, base)).join(''); };
  Editor.prototype.field = function (f, obj, base) {
    const path = base + f.k; const v = obj ? obj[f.k] : undefined; const id = 'f_' + path.replace(/\./g, '_');
    this.reg[norm(path)] = f;
    const hint = f.hint ? `<small class="f__hint">${A.esc(f.hint)}</small>` : '';
    const wrap = (inner, cls) => `<div class="f${f.w ? ' f--' + f.w : ''}${cls ? ' ' + cls : ''}">${inner}</div>`;
    const lab = (txt) => `<label for="${id}">${A.esc(txt)}${f.req ? ' <i title="Obligatorio">*</i>' : ''}</label>`;
    const val = (x) => A.esc(x == null ? '' : x);
    switch (f.type) {
      case 'textarea': return wrap(`${lab(f.label)}<textarea id="${id}" name="${path}" rows="${f.rows || 3}" ${f.ph ? `placeholder="${A.esc(f.ph)}"` : ''}>${val(v)}</textarea>${hint}`);
      case 'number': case 'money': return wrap(`${lab(f.label)}<input id="${id}" name="${path}" type="number" inputmode="decimal" step="${f.step || 'any'}" ${f.min != null ? `min="${f.min}"` : ''} value="${val(v)}" ${f.ph ? `placeholder="${A.esc(f.ph)}"` : ''}>${hint}`);
      case 'date': return wrap(`${lab(f.label)}<input id="${id}" name="${path}" type="date" value="${val(v)}">${hint}`);
      case 'select': { const opts = typeof f.options === 'function' ? f.options(obj) : f.options; return wrap(`${lab(f.label)}<select id="${id}" name="${path}">${opts.map((p) => `<option value="${A.esc(p[0])}"${String(p[0]) === String(v == null ? '' : v) ? ' selected' : ''}>${A.esc(p[1])}</option>`).join('')}</select>${hint}`); }
      case 'toggle': return wrap(`<label class="check"><input type="checkbox" name="${path}"${v ? ' checked' : ''}><span>${A.esc(f.label)}</span></label>${hint}`);
      case 'checks': { const opts = typeof f.options === 'function' ? f.options(obj) : f.options; const cur = Array.isArray(v) ? v : []; return wrap(`<span class="f__l">${A.esc(f.label)}</span><div class="checks">${opts.map((p) => `<label class="check"><input type="checkbox" data-check="${path}" value="${A.esc(p[0])}"${cur.includes(p[0]) ? ' checked' : ''}><span>${A.esc(p[1])}</span></label>`).join('')}</div>${hint}`); }
      case 'image': return wrap(`<span class="f__l">${A.esc(f.label)}</span><div class="imgpick"><img class="imgpick__img" alt="" ${v ? `src="${A.imgUrl(v)}"` : 'hidden'}><div><button type="button" class="btn btn--small" data-pick="${path}">${v ? 'Cambiar foto' : 'Elegir foto'}</button> <span class="imgpick__n">${val(v)}</span></div></div>${hint}`);
      case 'tuple': return wrap(`<span class="f__l">${A.esc(f.label)}</span><div class="tuple">${(f.labels || ['', '']).map((l, i) => `<label>${A.esc(l)}<input name="${path}.${i}" type="number" step="any" value="${v && v[i] ? v[i] : ''}"></label>`).join('')}</div>${hint}`);
      case 'strings': { const a = Array.isArray(v) ? v : [];
        return wrap(`<span class="f__l">${A.esc(f.label)}</span><div class="strs">${a.map((s, i) => `<div class="strs__row"><input name="${path}.${i}" value="${val(s)}" aria-label="${A.esc(f.label)} ${i + 1}"><button type="button" class="ib" data-move="${path}:${i}:-1" title="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="ib" data-move="${path}:${i}:1" title="Bajar" ${i === a.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="ib ib--x" data-del="${path}:${i}" title="Quitar">×</button></div>`).join('')}</div><button type="button" class="btn btn--small btn--ghost" data-add="${path}">+ ${A.esc(f.add || 'Añadir')}</button>${hint}`, 'f--full'); }
      case 'pairs': { const a = Array.isArray(v) ? v : []; const L = f.labels || ['Título', 'Texto'];
        return wrap(`<span class="f__l">${A.esc(f.label)}</span><div class="pairs">${a.map((p, i) => `<div class="pairs__row"><input name="${path}.${i}.0" value="${val(p[0])}" placeholder="${A.esc(L[0])}" aria-label="${A.esc(L[0])} ${i + 1}"><textarea name="${path}.${i}.1" rows="2" placeholder="${A.esc(L[1])}" aria-label="${A.esc(L[1])} ${i + 1}">${val(p[1])}</textarea><span class="pairs__ctl"><button type="button" class="ib" data-move="${path}:${i}:-1" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="ib" data-move="${path}:${i}:1" ${i === a.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="ib ib--x" data-del="${path}:${i}">×</button></span></div>`).join('')}</div><button type="button" class="btn btn--small btn--ghost" data-add="${path}">+ ${A.esc(f.add || 'Añadir')}</button>${hint}`, 'f--full'); }
      case 'bi': { const n = (l) => `${base}${l}.${f.k}`; const g = (l) => val(obj && obj[l] && obj[l][f.k]);
        const one = (l, nm) => (f.rows ? `<textarea id="${id}_${l}" name="${n(l)}" rows="${f.rows}" lang="${l}">${g(l)}</textarea>` : `<input id="${id}_${l}" name="${n(l)}" value="${g(l)}" lang="${l}">`);
        return `<div class="f f--full bi"><span class="f__l">${A.esc(f.label)}${f.hint ? ` <small>${A.esc(f.hint)}</small>` : ''}</span><div class="bi__g"><label><em>ES</em>${one('es')}</label><label><em>EN</em>${one('en')}</label></div></div>`; }
      case 'group': return `<fieldset class="grp${f.w ? ' f--' + f.w : ''}"><legend>${A.esc(f.label)}</legend><div class="grid">${this.fields(f.fields, v || {}, path + '.')}</div></fieldset>`;
      case 'list': { const a = Array.isArray(v) ? v : [];
        return `<fieldset class="lst f--full"><legend>${A.esc(f.label)}</legend>${a.map((it, i) => `<div class="lst__item"><header><b>${A.esc((f.title ? f.title(it, i) : '') || (f.item || 'Elemento') + ' ' + (i + 1))}</b><span><button type="button" class="ib" data-move="${path}:${i}:-1" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="ib" data-move="${path}:${i}:1" ${i === a.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="ib ib--x" data-del="${path}:${i}">×</button></span></header><div class="grid">${this.fields(f.fields, it, path + '.' + i + '.')}</div></div>`).join('')}<button type="button" class="btn btn--small btn--ghost" data-add="${path}">+ ${A.esc(f.add || 'Añadir')}</button></fieldset>`; }
      default: return wrap(`${lab(f.label)}<input id="${id}" name="${path}" value="${val(v)}" ${f.ph ? `placeholder="${A.esc(f.ph)}"` : ''} ${f.req ? 'required' : ''} ${f.ro && f.ro(obj) ? 'readonly' : ''} autocomplete="off">${hint}`);
    }
  };
  Editor.prototype.bind = function () {
    const r = this.root; const self = this;
    const parent = (path) => { const ks = path.split('.'); const last = ks.pop(); return [ks.length ? A.get(self.obj, ks.join('.')) : self.obj, last]; };
    r.addEventListener('input', (e) => {
      const el = e.target; if (el.dataset.check || el.type === 'checkbox' || !el.name) return;
      const [p, k] = parent(el.name); if (!p) return;
      const f = self.reg[norm(el.name)]; const num = el.type === 'number' || (f && (f.type === 'number' || f.type === 'money'));
      if (el.name.match(/\.\d+$/) && el.closest('.tuple')) { p[k] = el.value === '' ? 0 : +el.value; } else p[k] = num ? (el.value === '' ? '' : +el.value) : el.value;
      self.changed(el.name);
    });
    r.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.check) { const [p, k] = parent(el.dataset.check); const cur = Array.isArray(p[k]) ? p[k] : []; p[k] = el.checked ? cur.concat([el.value]) : cur.filter((x) => x !== el.value); self.changed(el.dataset.check); }
      else if (el.type === 'checkbox' && el.name) { const [p, k] = parent(el.name); p[k] = el.checked; self.changed(el.name); }
      else if (el.tagName === 'SELECT' && el.name) { const [p, k] = parent(el.name); p[k] = el.value; self.changed(el.name); if (self.reg[norm(el.name)] && self.reg[norm(el.name)].redraw) self.draw(); }
    });
    r.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !r.contains(b)) return;
      if (b.dataset.add) {
        const f = self.reg[norm(b.dataset.add)]; const [p, k] = parent(b.dataset.add); if (!Array.isArray(p[k])) p[k] = [];
        p[k].push(f.type === 'strings' ? '' : f.type === 'pairs' ? ['', ''] : A.clone(typeof f.blank === 'function' ? f.blank() : f.blank || {}));
        self.changed(b.dataset.add); self.draw();
        const rows = A.$$('[name^="' + b.dataset.add + '."]', r); const last = rows[rows.length - (f.type === 'pairs' ? 2 : 1)]; if (f.type !== 'list' && last) last.focus();
      } else if (b.dataset.del) {
        const [path, i] = b.dataset.del.split(':'); const [p, k] = parent(path); p[k].splice(+i, 1); self.changed(path); self.draw();
      } else if (b.dataset.move) {
        const [path, i, d] = b.dataset.move.split(':'); const [p, k] = parent(path); const a = p[k]; const j = +i + +d; if (j < 0 || j >= a.length) return;
        [a[+i], a[j]] = [a[j], a[+i]]; self.changed(path); self.draw();
      } else if (b.dataset.pick) {
        const path = b.dataset.pick; const [p, k] = parent(path);
        A.pickImage(p[k], (img) => { p[k] = img; self.changed(path); self.draw(); });
      }
    });
  };
  A.editor = (root, schema, obj, o) => new Editor(root, schema, obj, o);

  /* ---------- fotos ---------- */
  A.imgUrl = (f) => (f.startsWith('uploads/') ? '/assets/' + f : '/assets/img/' + f.replace(/\.\w+$/, '') + '-' + (f.startsWith('wide') ? 640 : 160) + '.webp');
  /* La foto se reduce aquí (máx. 1600 px, WebP) antes de enviarla: el hosting no recibe cuerpos de más de 4,5 MB */
  function shrink(file) {
    return new Promise((ok) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url); const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => ok(b && b.size < file.size || (b && file.size > 4e6) ? b : file), 'image/webp', 0.8);
      };
      img.onerror = () => { URL.revokeObjectURL(url); ok(file); };
      img.src = url;
    });
  }
  A.uploadFile = async function (file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Solo fotos JPG, PNG o WebP');
    const body = await shrink(file); if (body.size > 4.2e6) throw new Error('La foto es demasiado pesada: prueba con una más pequeña.');
    const r = await fetch('/api/upload?name=' + encodeURIComponent(file.name), { method: 'POST', credentials: 'same-origin', headers: { 'X-Requested-With': 'admin' }, body });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'No se pudo subir la foto'); return d;
  };
  A.pickImage = function (current, done) {
    A.modal('<h3 class="modal__h">Elegir foto</h3><div class="lib" aria-live="polite">Cargando…</div><label class="btn btn--primary lib__up">Subir una foto<input type="file" accept="image/jpeg,image/png,image/webp" hidden></label><p class="modal__p modal__p--s">Las fotos subidas se reducen y se convierten a WebP automáticamente.</p>',
      { wide: true, onMount(w, close) {
        const grid = A.$('.lib', w);
        const load = () => A.api('GET', 'images').then((list) => {
          grid.innerHTML = list.map((im) => `<button type="button" class="lib__i${im.path === current ? ' is-on' : ''}" data-p="${A.esc(im.path)}"><img src="/${A.esc(im.thumb)}" alt="" loading="lazy"><span>${im.base ? A.esc(im.path.replace(/\.\w+$/, '')) : 'Subida'}</span></button>`).join('');
        }).catch((e) => { grid.textContent = e.message; });
        load();
        grid.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) { close(); done(b.dataset.p); } });
        A.$('input[type=file]', w).addEventListener('change', async (e) => {
          const f = e.target.files[0]; if (!f) return; grid.textContent = 'Subiendo…';
          try { const d = await A.uploadFile(f); close(); done(d.path); A.toast('Foto subida'); } catch (er) { A.toast(er.message, 'error'); load(); }
        });
      } });
  };

  /* ---------- contenido del sitio: base (js/i18n.js) + cambios guardados ---------- */
  A.CONTENT_KEYS = ['EN_T', 'EN_CONFIG', 'EN_ALT', 'EN_CASAO', 'EN_PROPS', 'EN_COMMIT', 'EN_VALUES', 'EN_FAQ', 'EN_STORY'];
  A.snapshotBase = () => { A.CONTENT_KEYS.forEach((k) => { A.base[k] = A.clone(window[k]); }); };
  A.effective = function (key) {
    const b = A.base[key]; const o = A.content[key];
    if (o === undefined) return A.clone(b);
    if (key === 'EN_T') return { es: Object.assign({}, b.es, o.es), en: Object.assign({}, b.en, o.en) };
    if (key === 'EN_STORY') return { photos: Object.assign({}, A.clone(b.photos), A.clone(o.photos || {})), slots: Object.assign({}, b.slots, o.slots), videos: A.clone(o.videos || b.videos), strip: A.clone(o.strip || b.strip || []) };
    if (key === 'EN_CONFIG' || key === 'EN_ALT') return Object.assign({}, A.clone(b), A.clone(o));
    return A.clone(o);
  };
  A.loadContent = async function () { A.content = await A.api('GET', 'content'); };
  A.saveContent = async function () { await A.api('PUT', 'content', A.content); };
  A.isChanged = (key) => A.content[key] !== undefined;
})();
