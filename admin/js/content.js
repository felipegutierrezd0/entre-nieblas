/* Panel Entre Nieblas — editores del contenido de la página pública */
(function () {
  'use strict';
  const A = window.A; const E = A.esc;

  const ES = { es: 'Español', en: 'English' };
  const ttl = (it) => (it.es && it.es.t) || it.id || 'Sin título';

  A.pageHead = (title, sub, actions) => `<header class="ph2"><div><h1>${E(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="ph2__a">${actions || ''}</div></header>`;
  A.setDirty = (v) => { A.dirty = v; const b = A.$('[data-save]'); if (b) { b.disabled = !v; b.textContent = v ? 'Guardar cambios' : 'Guardado ✓'; } const f = A.$('.dirtyflag'); if (f) f.hidden = !v; };
  const saveBar = (extra) => `<span class="dirtyflag" hidden>● Cambios sin guardar</span>${extra || ''}<button type="button" class="btn btn--primary" data-save disabled>Guardado ✓</button>`;

  /* ---- textos del sitio (EN_T): se guardan solo los que difieren del original ---- */
  const enc = (k) => k.replace(/\./g, '~'); const dec = (k) => k.replace(/~/g, '.');
  function tWork(keys) { const T = A.effective('EN_T'); const w = { es: {}, en: {} }; keys.forEach((k) => { w.es[enc(k)] = T.es[k] || ''; w.en[enc(k)] = T.en[k] || ''; }); return w; }
  function putTexts(w) {
    const cur = A.content.EN_T || { es: {}, en: {} };
    ['es', 'en'].forEach((l) => { cur[l] = cur[l] || {}; Object.keys(w[l]).forEach((k) => { const key = dec(k); if (w[l][k] === (A.base.EN_T[l][key] || '')) delete cur[l][key]; else cur[l][key] = w[l][k]; }); });
    if (!Object.keys(cur.es).length && !Object.keys(cur.en).length) delete A.content.EN_T; else A.content.EN_T = cur;
  }
  const biFields = (rows) => rows.map(([k, label, rowsN, hint]) => ({ type: 'bi', k: enc(k), label, rows: rowsN, hint }));

  /* ---- marco común de página: guarda, restaura y avisa de cambios sin guardar ---- */
  function frame(main, o) {
    main.innerHTML = A.pageHead(o.title, o.desc, saveBar(`<a class="btn btn--ghost" href="${o.view || '/'}" target="_blank" rel="noopener">Ver en el sitio ↗</a>${o.keys ? '<button type="button" class="btn btn--ghost" data-reset>Restaurar original</button>' : ''}`)) + `<div class="page__body" id="pbody"></div>`;
    const body = A.$('#pbody', main); A.dirty = false;
    A.$('[data-save]', main).addEventListener('click', async () => {
      const err = o.save(); if (err) return A.toast(err, 'error');
      try { await A.saveContent(); A.setDirty(false); A.toast('Guardado: ya se ve en el sitio'); if (o.after) o.after(); } catch (e) { A.toast(e.message, 'error'); }
    });
    const rs = A.$('[data-reset]', main);
    if (rs) rs.addEventListener('click', async () => {
      if (!(await A.confirm('Se descartan todos los cambios de esta sección y vuelve el contenido original del sitio.', { title: '¿Restaurar el contenido original?', yes: 'Restaurar', danger: true }))) return;
      o.keys.forEach((k) => { delete A.content[k]; }); if (o.resetT) { o.resetT(); }
      try { await A.saveContent(); A.toast('Contenido original restaurado'); A.render(); } catch (e) { A.toast(e.message, 'error'); }
    });
    return body;
  }

  A.frame = frame;

  /* ---- páginas de objeto único (formulario completo) ---- */
  function objectPage(main, o) {
    const body = frame(main, o); const work = o.load();
    A.editor(body, o.schema, work, { onChange: () => A.setDirty(true), onDraw: o.onDraw });
    o.save = (() => { const f = o.save; return () => f(work); })();
    return work;
  }

  /* ---- páginas de colección: lista a la izquierda, formulario a la derecha ---- */
  function collectionPage(main, o) {
    const work = A.effective(o.key); work.forEach((it) => { if (o.prep) o.prep(it); }); let sel = work.length ? 0 : -1; let ed = null;
    const body = frame(main, Object.assign({}, o, { keys: [o.key], save: () => {
      for (const it of work) { const e = o.validate(it, work); if (e) { sel = work.indexOf(it); drawList(); drawEdit(); return e; } }
      if (!work.length) return 'Debe quedar al menos un elemento.';
      work.forEach((it) => o.clean && o.clean(it)); A.content[o.key] = A.clone(work); if (o.sync) o.sync(work); return '';
    } }));
    body.innerHTML = `<div class="split"><aside class="split__list"><div class="split__bar"><button type="button" class="btn btn--small btn--primary" data-new>+ ${E(o.add)}</button></div><ul id="clist"></ul></aside><section class="split__edit" id="cedit"></section></div>`;
    const list = A.$('#clist', body); const box = A.$('#cedit', body);
    function drawList() {
      list.innerHTML = work.map((it, i) => `<li class="${i === sel ? 'is-on' : ''}"><button type="button" class="citem" data-sel="${i}">${it.img ? `<img src="${A.imgUrl(it.img)}" alt="">` : '<span class="citem__ph"></span>'}<span><b>${E(ttl(it))}</b><small>${E(o.sub(it))}</small></span></button><span class="citem__ctl"><button type="button" class="ib" data-up="${i}" ${i === 0 ? 'disabled' : ''} title="Subir">↑</button><button type="button" class="ib" data-down="${i}" ${i === work.length - 1 ? 'disabled' : ''} title="Bajar">↓</button></span></li>`).join('') || '<li class="empty">Aún no hay elementos.</li>';
    }
    function drawEdit() {
      if (sel < 0 || !work[sel]) { box.innerHTML = '<p class="empty">Elige un elemento de la lista o crea uno nuevo.</p>'; return; }
      const it = work[sel]; const fresh = !!it.__new;
      box.innerHTML = `<div class="edithead"><h2>${E(ttl(it))}</h2><span><button type="button" class="btn btn--small btn--ghost" data-dup>Duplicar</button> <button type="button" class="btn btn--small btn--danger" data-del ${it.id === 'casao' || work.length < 2 ? 'disabled title="No se puede eliminar"' : ''}>Eliminar</button></span></div><div class="grid" id="cform"></div>`;
      ed = A.editor(A.$('#cform', box), o.schema(work, fresh), it, { onChange: (obj, path) => { A.setDirty(true); if (/(^|\.)t$|^short|^id$/.test(path)) { const h = A.$('.edithead h2', box); if (h) h.textContent = ttl(it); drawList(); } } });
    }
    body.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sel != null) { sel = +b.dataset.sel; drawList(); drawEdit(); A.$('#cedit', body).scrollIntoView({ block: 'nearest' }); }
      else if (b.dataset.up != null || b.dataset.down != null) { const i = +(b.dataset.up != null ? b.dataset.up : b.dataset.down); const j = b.dataset.up != null ? i - 1 : i + 1; [work[i], work[j]] = [work[j], work[i]]; if (sel === i) sel = j; else if (sel === j) sel = i; A.setDirty(true); drawList(); }
      else if (b.dataset.new != null) { work.push(Object.assign(A.clone(o.blank()), { __new: true })); sel = work.length - 1; A.setDirty(true); drawList(); drawEdit(); }
      else if (b.dataset.dup != null) { const c = A.clone(work[sel]); delete c.route; c.id = ''; c.slug = c.slug ? '' : c.slug; c.__new = true; if (c.es) c.es.t += ' (copia)'; if (c.en) c.en.t += ' (copy)'; work.splice(sel + 1, 0, c); sel++; A.setDirty(true); drawList(); drawEdit(); }
      else if (b.dataset.del != null) {
        if (!(await A.confirm(`Se elimina «${ttl(work[sel])}» del sitio al guardar.`, { title: '¿Eliminar?', yes: 'Eliminar', danger: true }))) return;
        work.splice(sel, 1); sel = Math.min(sel, work.length - 1); A.setDirty(true); drawList(); drawEdit();
      }
    });
    drawList(); drawEdit();
  }

  /* validaciones compartidas */
  function checkIds(it, all, what) {
    if (!it.es.t.trim() || !it.en.t.trim()) return `${what}: falta el título en español o en inglés.`;
    if (!it.id) it.id = A.slug(it.es.t).slice(0, 30) || 'item';
    if (!/^[a-z0-9_-]+$/i.test(it.id)) return `${what} «${it.es.t}»: el identificador solo admite letras, números y guiones.`;
    if (all.filter((x) => x.id === it.id).length > 1) it.id = it.id + '-' + Math.random().toString(36).slice(2, 5);
    return '';
  }

  /* ================= Propuestas ================= */
  const fotos = () => Object.entries(A.effective('EN_STORY').photos).map(([k, p]) => [k, (p.alt && p.alt.es ? p.alt.es.slice(0, 70) : k)]);
  A.pages['contenido/propuestas'] = (main) => collectionPage(main, {
    key: 'EN_PROPS', title: 'Propuestas', desc: 'Las formas de vivir La Merced que se muestran en el sitio y en «Arma tu viaje».', view: '/#propuestas', add: 'Nueva propuesta',
    sub: (it) => (it.es && it.es.tag) || '',
    blank: () => ({ id: '', foto: '', es: { t: '', tag: '', d: '', li: [] }, en: { t: '', tag: '', d: '', li: [] } }),
    validate(it, all) { const e = checkIds(it, all, 'Propuesta'); if (e) return e; return it.id === 'custom' ? 'El identificador «custom» está reservado.' : ''; },
    clean(it) { delete it.__new; },
    schema: (work, fresh) => [
      { k: 'id', label: 'Identificador interno', hint: 'Solo letras, números y guiones. No se puede cambiar después.', w: 'half', ro: (o) => !fresh && !!o.id },
      { k: 'foto', type: 'select', label: 'Foto (las de «Fotos y videos del recorrido»)', options: [['', 'Sin foto'], ...fotos()], w: 'half' },
      ...['es', 'en'].map((l) => ({ k: l, type: 'group', label: ES[l], fields: [{ k: 't', label: 'Título', req: true }, { k: 'tag', label: 'Cuándo o cuánto dura', ph: '1 día', w: 'half' }, { k: 'd', type: 'textarea', label: 'Descripción', rows: 3 }, { k: 'li', type: 'strings', label: 'Qué incluye', add: 'Añadir punto' }] }))
    ]
  });

  /* ================= Ruta del Casao ================= */
  const casaoLang = (l) => ({ k: l, type: 'group', label: ES[l], fields: [
    { k: 'title', label: 'Título', w: 'half' }, { k: 'sub', label: 'Subtítulo', w: 'half' },
    { k: 'types', type: 'strings', label: 'Tipo de turismo', add: 'Añadir tipo' },
    { k: 'mod', type: 'textarea', label: 'Modalidad', rows: 3 }, { k: 'dur', label: 'Duración', w: 'half' }, { k: 'loc', label: 'Ubicación', w: 'half' },
    { k: 'desc', type: 'strings', label: 'Descripción (un párrafo por línea)', add: 'Añadir párrafo' },
    { k: 'stops', type: 'list', label: 'Tu día, paso a paso', item: 'Parada', add: 'Añadir parada', title: (s) => s.t, blank: { t: '', dur: '', mid: 30, who: '', d: '' }, fields: [
      { k: 't', label: 'Parada', w: 'half' }, { k: 'who', label: 'Quién la atiende', w: 'half' }, { k: 'dur', label: 'Duración (texto)', ph: '30 min', w: 'half' }, { k: 'mid', type: 'number', label: 'Minutos (para el reloj del recorrido)', w: 'half', min: 0 }, { k: 'd', type: 'textarea', label: 'Descripción', rows: 3 }] },
    { k: 'transit', label: 'Desplazamientos', w: 'half' }, { k: 'total', label: 'Total estimado', w: 'half' },
    { k: 'providers', type: 'list', label: 'Quiénes hacen posible la ruta', item: 'Aliado', add: 'Añadir aliado', title: (s) => s.n, blank: { n: '', s: '', c: '' }, fields: [{ k: 'n', label: 'Nombre', w: 'half' }, { k: 'c', label: 'Teléfono (solo si pueden ser públicos)', w: 'half' }, { k: 's', label: 'Qué hace', w: 'full' }] },
    { k: 'operator', type: 'textarea', label: 'Operador responsable', rows: 2 }, { k: 'note', type: 'textarea', label: 'Nota', rows: 2 }] });
  A.pages['contenido/casao'] = (main) => objectPage(main, {
    title: 'Ruta del Casao', desc: 'La página completa de la ruta, en español e inglés.', view: '/#casao', keys: ['EN_CASAO'],
    load: () => A.effective('EN_CASAO'), schema: [{ k: 'img', type: 'image', label: 'Foto de la ruta' }, casaoLang('es'), casaoLang('en')],
    save: (w) => { A.content.EN_CASAO = A.clone(w); return ''; }
  });

  /* ================= Portada e inicio ================= */
  const HOME_KEYS = [['hero.eyebrow', 'Lugar sobre el titular', 1], ['hero.title', 'Titular', 2, 'Admite <br> y <em>…</em>'], ['hero.lead', 'Texto de apoyo', 3], ['hero.cta1', 'Botón 1', 1], ['hero.cta1.s', 'Texto bajo botón 1', 1], ['hero.cta2', 'Botón 2', 1], ['hero.cta2.s', 'Texto bajo botón 2', 1], ['hero.alt', 'Descripción de la foto (accesibilidad)', 1],
    ['manifest.tag', 'Propósito: etiqueta', 1], ['manifest.text', 'Propósito: frase', 3], ['home.title', 'Título «Explora»', 1], ['home.sub', 'Subtítulo «Explora»', 1], ['quote.text', 'Frase destacada', 2], ['cta.eyebrow', 'Cierre: etiqueta', 1], ['cta.title', 'Cierre: título', 1], ['cta.text', 'Cierre: texto', 2], ['cta.btn', 'Cierre: botón', 1]];
  A.pages['contenido/portada'] = (main) => objectPage(main, {
    title: 'Portada e inicio', desc: 'La foto grande, los titulares y los textos de la página de inicio.', view: '/', keys: ['EN_CONFIG_HERO'],
    resetT: () => { const T = A.content.EN_T; if (T) { HOME_KEYS.forEach(([k]) => { delete T.es[k]; delete T.en[k]; }); if (!Object.keys(T.es).length && !Object.keys(T.en).length) delete A.content.EN_T; } if (A.content.EN_CONFIG) { delete A.content.EN_CONFIG.hero; } },
    load: () => ({ hero: A.effective('EN_CONFIG').hero || '', t: tWork(HOME_KEYS.map((k) => k[0])) }),
    schema: [{ k: 'hero', type: 'image', label: 'Foto de portada', hint: 'Vacío = la foto original del sitio. Funciona mejor una foto horizontal de al menos 1600 px.' }, { k: 't', type: 'group', label: 'Textos (español e inglés)', fields: biFields(HOME_KEYS) }],
    save: (w) => { putTexts(w.t); const c = A.content.EN_CONFIG || {}; if (w.hero) c.hero = w.hero; else delete c.hero; if (Object.keys(c).length) A.content.EN_CONFIG = c; else delete A.content.EN_CONFIG; return ''; }
  });

  /* ================= Comunidad y nosotros ================= */
  const COM_KEYS = [['com.title', 'Comunidad: título', 1], ['com.lead', 'Comunidad: texto', 2], ['about.title', 'Nosotros: título', 1], ['about.sub', 'Nosotros: subtítulo', 2], ['about.mission.txt', 'Misión', 4], ['about.vision.txt', 'Visión', 4], ['about.purpose.txt', 'Propósito', 4]];
  A.pages['contenido/comunidad'] = (main) => objectPage(main, {
    title: 'Comunidad y nosotros', desc: 'Compromisos, cifras de impacto, valores, misión, visión y propósito.', view: '/#comunidad', keys: ['EN_COMMIT', 'EN_VALUES'],
    resetT: () => { const T = A.content.EN_T; if (T) { COM_KEYS.forEach(([k]) => { delete T.es[k]; delete T.en[k]; }); if (!Object.keys(T.es).length && !Object.keys(T.en).length) delete A.content.EN_T; } if (A.content.EN_CONFIG) delete A.content.EN_CONFIG.impact; },
    load: () => ({ t: tWork(COM_KEYS.map((k) => k[0])), impact: A.effective('EN_CONFIG').impact || [], commit: A.effective('EN_COMMIT'), values: A.effective('EN_VALUES') }),
    schema: [
      { k: 't', type: 'group', label: 'Textos (español e inglés)', fields: biFields(COM_KEYS) },
      { k: 'impact', type: 'list', label: 'Cifras de impacto (aparecen en Comunidad junto a las cifras automáticas)', item: 'Cifra', add: 'Añadir cifra', title: (x) => (x.n ? x.n + ' ' : '') + (x.es || ''), blank: { n: 0, es: '', en: '' }, fields: [{ k: 'n', type: 'number', label: 'Número', w: 'third', min: 0 }, { k: 'es', label: 'Texto (ES)', w: 'third', ph: 'familias beneficiadas' }, { k: 'en', label: 'Text (EN)', w: 'third', ph: 'families benefited' }] },
      { k: 'commit', type: 'group', label: 'Compromisos', fields: [{ k: 'es', type: 'strings', label: 'Español', add: 'Añadir compromiso' }, { k: 'en', type: 'strings', label: 'English', add: 'Add commitment' }] },
      { k: 'values', type: 'group', label: 'Valores institucionales', fields: [{ k: 'es', type: 'pairs', label: 'Español', labels: ['Valor', 'Descripción'], add: 'Añadir valor' }, { k: 'en', type: 'pairs', label: 'English', labels: ['Value', 'Description'], add: 'Add value' }] }],
    save: (w) => {
      putTexts(w.t); const c = A.content.EN_CONFIG || {}; if (w.impact.length) c.impact = w.impact.map((x) => ({ n: +x.n || 0, es: x.es, en: x.en })); else delete c.impact; if (Object.keys(c).length) A.content.EN_CONFIG = c; else delete A.content.EN_CONFIG;
      A.content.EN_COMMIT = A.clone(w.commit); A.content.EN_VALUES = A.clone(w.values); return '';
    }
  });

  /* ================= Contacto, redes y preguntas ================= */
  A.pages['contenido/contacto'] = (main) => objectPage(main, {
    title: 'Contacto, redes y preguntas', desc: 'WhatsApp, correo, redes sociales y preguntas frecuentes.', view: '/#reservar', keys: ['EN_FAQ'],
    resetT: () => { if (A.content.EN_CONFIG) { delete A.content.EN_CONFIG.whatsapp; delete A.content.EN_CONFIG.email; delete A.content.EN_CONFIG.social; } },
    load: () => { const c = A.effective('EN_CONFIG'); return { whatsapp: c.whatsapp || '', email: c.email || '', social: Object.assign({ instagram: '', facebook: '', tiktok: '', youtube: '' }, c.social), faq: A.effective('EN_FAQ') }; },
    schema: [
      { k: 'whatsapp', label: 'WhatsApp', w: 'half', hint: 'Solo dígitos con indicativo del país, p. ej. 573001234567. Vacío = el botón lleva al asistente «Arma tu viaje».', ph: '573001234567' },
      { k: 'email', label: 'Correo de contacto', w: 'half' },
      { k: 'social', type: 'group', label: 'Redes sociales (URL completa; las vacías no se muestran)', fields: [{ k: 'instagram', label: 'Instagram', w: 'half', ph: 'https://instagram.com/…' }, { k: 'facebook', label: 'Facebook', w: 'half' }, { k: 'tiktok', label: 'TikTok', w: 'half' }, { k: 'youtube', label: 'YouTube', w: 'half' }] },
      { k: 'faq', type: 'group', label: 'Preguntas frecuentes', fields: [{ k: 'es', type: 'pairs', label: 'Español', labels: ['Pregunta', 'Respuesta'], add: 'Añadir pregunta' }, { k: 'en', type: 'pairs', label: 'English', labels: ['Question', 'Answer'], add: 'Add question' }] }],
    save: (w) => {
      const wa = String(w.whatsapp).replace(/\D/g, ''); if (w.whatsapp && wa.length < 10) return 'El WhatsApp necesita el indicativo del país y el número (mínimo 10 dígitos).';
      for (const k of Object.keys(w.social)) if (w.social[k] && !/^https?:\/\//i.test(w.social[k])) return 'Los enlaces de redes deben empezar por https://';
      const c = A.content.EN_CONFIG || {}; c.whatsapp = wa; c.email = w.email.trim(); c.social = w.social; A.content.EN_CONFIG = c; A.content.EN_FAQ = A.clone(w.faq); return '';
    }
  });

  /* ================= Todos los textos ================= */
  const GROUPS = { hero: 'Portada', manifest: 'Portada', quote: 'Portada', cta: 'Cierre y contacto', home: 'Inicio', tile: 'Inicio', nav: 'Navegación y menú', menu: 'Navegación y menú', a11y: 'Navegación y menú', intro: 'Navegación y menú', exp: 'Experiencias', cat: 'Experiencias', ecard: 'Experiencias', search: 'Experiencias', rail: 'Experiencias', btn: 'Experiencias', route: 'Experiencias', imm: 'Inmersiones', prop: 'Propuestas', custom: 'Propuestas', com: 'Comunidad y nosotros', about: 'Comunidad y nosotros', stats: 'Comunidad y nosotros', stat: 'Comunidad y nosotros', casao: 'Ruta del Casao', wiz: 'Arma tu viaje', form: 'Arma tu viaje', res: 'Arma tu viaje', msg: 'Arma tu viaje', who: 'Arma tu viaje', days: 'Arma tu viaje', lvl: 'Arma tu viaje', foot: 'Pie de página', detail: 'Detalle', trip: 'Mi viaje', toast: 'Mi viaje', faq: 'Contacto', meta: 'Buscadores (título y descripción)' };
  A.pages['contenido/textos'] = (main) => {
    const keys = Object.keys(A.base.EN_T.es); const w = tWork(keys); let q = ''; let g = ''; let ed;
    const groups = Array.from(new Set(keys.map((k) => GROUPS[k.split('.')[0]] || 'Otros'))).sort();
    main.innerHTML = A.pageHead('Todos los textos', 'Cada texto del sitio en español e inglés. Lo que no cambies queda como estaba. Admite <code>&lt;br&gt;</code> y <code>&lt;em&gt;</code> donde ya aparecen.', saveBar('<a class="btn btn--ghost" href="/" target="_blank" rel="noopener">Ver en el sitio ↗</a>'))
      + `<div class="filters"><input type="search" id="tq" placeholder="Buscar texto o clave…" aria-label="Buscar texto"><select id="tg" aria-label="Sección"><option value="">Todas las secciones</option>${groups.map((x) => `<option>${E(x)}</option>`).join('')}</select><span id="tn" class="muted"></span></div><div class="page__body" id="tbody"></div>`;
    A.dirty = false;
    const body = A.$('#tbody', main);
    function draw() {
      const n = A.base.EN_T; const ql = q.toLowerCase();
      const rows = keys.filter((k) => (!g || (GROUPS[k.split('.')[0]] || 'Otros') === g) && (!ql || k.toLowerCase().includes(ql) || (w.es[enc(k)] || '').toLowerCase().includes(ql) || (w.en[enc(k)] || '').toLowerCase().includes(ql))).slice(0, 80);
      A.$('#tn', main).textContent = rows.length === 80 ? 'Mostrando los primeros 80; afina la búsqueda' : rows.length + ' textos';
      ed = A.editor(body, rows.map((k) => ({ type: 'bi', k: enc(k), label: k, rows: (n.es[k] || '').length > 70 ? 3 : 1 })), w, { onChange: () => A.setDirty(true) });
    }
    A.$('#tq', main).addEventListener('input', (e) => { q = e.target.value; draw(); }); A.$('#tg', main).addEventListener('change', (e) => { g = e.target.value; draw(); });
    A.$('[data-save]', main).addEventListener('click', async () => { putTexts(w); try { await A.saveContent(); A.setDirty(false); A.toast('Guardado: ya se ve en el sitio'); } catch (e) { A.toast(e.message, 'error'); } });
    draw();
  };

  /* ================= Fotos ================= */
  A.pages['contenido/fotos'] = async (main) => {
    main.innerHTML = A.pageHead('Fotos', 'Las fotos del sitio y su descripción (la usan los lectores de pantalla y los buscadores). Las fotos subidas se reducen y se convierten a WebP.', `<label class="btn btn--primary">Subir foto<input type="file" accept="image/jpeg,image/png,image/webp" hidden id="upl"></label>`) + '<div class="gallery" id="gal">Cargando…</div>';
    const used = () => { const s = JSON.stringify([A.effective('EN_CASAO'), A.effective('EN_CONFIG').hero || '', A.effective('EN_STORY')]); return (p) => s.includes('"' + p + '"') || s.includes('"assets/' + p + '"'); };   // también las del recorrido y los pósteres de video
    async function draw() {
      const list = await A.api('GET', 'images'); const isUsed = used(); const alts = A.effective('EN_ALT');
      A.$('#gal', main).innerHTML = list.map((im) => { const key = im.path.replace(/\.\w+$/, ''); const a = alts[key] || {};
        return `<figure class="gal__i"><img src="/${E(im.thumb)}" alt="" loading="lazy"><figcaption><b>${E(key)}</b><small>${a.es ? E(a.es) : '<i>Sin descripción</i>'}</small><span class="gal__a"><button type="button" class="btn btn--small btn--ghost" data-alt="${E(key)}">Descripción</button>${im.base ? '' : `<button type="button" class="btn btn--small btn--danger" data-rm="${E(im.path)}" ${isUsed(im.path) ? 'disabled title="En uso: cámbiala antes en la sección donde aparece"' : ''}>Eliminar</button>`}</span></figcaption></figure>`; }).join('');
    }
    await draw();
    A.$('#upl', main).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { await A.uploadFile(f); A.toast('Foto subida'); draw(); } catch (er) { A.toast(er.message, 'error'); } e.target.value = ''; });
    main.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.alt) {
        const key = b.dataset.alt; const cur = A.effective('EN_ALT')[key] || { es: '', en: '' };
        A.modal(`<h3 class="modal__h">Descripción de la foto</h3><div class="f"><label>Español<textarea rows="2" id="alt_es">${E(cur.es)}</textarea></label></div><div class="f"><label>English<textarea rows="2" id="alt_en">${E(cur.en)}</textarea></label></div><div class="modal__actions"><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Guardar</button></div>`, { onMount: (w, close) => A.$('[data-ok]', w).addEventListener('click', async () => {
          const c = A.content.EN_ALT || {}; c[key] = { es: A.$('#alt_es', w).value.trim(), en: A.$('#alt_en', w).value.trim() }; A.content.EN_ALT = c;
          try { await A.saveContent(); close(); A.toast('Guardado'); draw(); } catch (er) { A.toast(er.message, 'error'); } }) });
      } else if (b.dataset.rm) {
        if (!(await A.confirm('La foto se elimina del servidor y no se puede recuperar.', { title: '¿Eliminar la foto?', yes: 'Eliminar', danger: true }))) return;
        try { await A.api('DELETE', 'upload?path=' + encodeURIComponent(b.dataset.rm)); A.toast('Foto eliminada'); draw(); } catch (er) { A.toast(er.message, 'error'); }
      }
    });
  };
})();
