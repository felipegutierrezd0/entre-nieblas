/* Entre Nieblas — interacción del sitio (vanilla JS, sin dependencias) */
(function () {
  'use strict';

  const CFG = window.EN_CONFIG, T = window.EN_T, EXPS = window.EN_EXPERIENCES, IMMS = window.EN_IMMERSIONS, PROPS = window.EN_PROPS;
  const S = window.ENStory;   // fotos y videos «Claros» (js/story.js)
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignorar */ } }
  };
  // Imágenes optimizadas (assets/img/<nombre>-<ancho>.webp): retratos c1..c9 y panorámicas wide-*.
  const IMG_W = { c: [160, 400, 756], w: [640, 1024, 1600] };
  const imgBase = (f) => f.replace(/\.\w+$/, '');
  const imgWide = (f) => imgBase(f).startsWith('wide');
  const BASE = root.dataset.base || '';   // las páginas prerenderizadas en subcarpetas lo fijan (p. ej. '../')
  const isUp = (f) => f.startsWith('uploads/');   // fotos subidas desde el panel /admin (una sola medida)
  const imgSrcset = (f) => isUp(f) ? '' : IMG_W[imgWide(f) ? 'w' : 'c'].map((w) => `${BASE}assets/img/${imgBase(f)}-${w}.webp ${w}w`).join(', ');
  const imgSrc = (f) => isUp(f) ? `${BASE}assets/${f}` : `${BASE}assets/img/${imgBase(f)}-${IMG_W[imgWide(f) ? 'w' : 'c'][1]}.webp`;
  const altOf = (f) => { const a = (window.EN_ALT || {})[imgBase(f)]; return a ? (a[lang] || a.es) : ''; };
  const pic = (f, sizes, o) => { o = o || {}; const wd = imgWide(f); return `<img src="${imgSrc(f)}"${isUp(f) ? '' : ` srcset="${imgSrcset(f)}" sizes="${sizes}"`} alt="${o.alt || ''}" width="${o.w || (wd ? 1600 : 756)}" height="${o.h || (wd ? 840 : 1009)}"${o.eager ? '' : ' loading="lazy"'} decoding="async">`; };
  const goTo = (el, block) => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: block || 'start' });
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------------- Estado ---------------- */
  let lang = 'es';
  let cat = 'all';
  let query = '';
  let immId = IMMS[0].id;
  let propId = PROPS[0].id;
  let view = 'home';
  const VIEWS = ['experiencias', 'casao', 'inmersiones', 'propuestas', 'comunidad', 'nosotros', 'reservar'];
  const trip = new Set((store.get('en-trip') || '').split(',').filter((id) => EXPS.some((e) => e.id === id)));
  const wiz = { step: 1, max: 1, who: null, days: null, mood: new Set() };

  const t = (k) => (T[lang] && T[lang][k]) || T.es[k] || k;
  const expById = (id) => EXPS.find((e) => e.id === id);
  const immById = (id) => IMMS.find((m) => m.id === id);
  const durLabel = (d) => (lang === 'es' ? d.replace('.', ',') : d);
  const lvlLabel = (l) => t('lvl.' + l);
  const lvlDots = (l) => (l === 'mid' ? 2 : 1);
  const grpLabel = (g) => g[0] + '–' + g[1] + ' ' + t('people');
  const metaHtml = (e) => `<li>${durLabel(e.dur)}</li>${e.lvl ? `<li>${lvlLabel(e.lvl)}</li>` : ''}${e.grp ? `<li>${grpLabel(e.grp)}</li>` : ''}`;
  const catsFull = (e) => e.cats.map((k) => t('cat.' + k + '.full'));

  /* ---------------- i18n ---------------- */
  function applyStatic() {
    $$('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-html]').forEach((n) => { n.innerHTML = t(n.dataset.i18nHtml); });
    $$('[data-i18n-attr]').forEach((n) => {
      n.dataset.i18nAttr.split(';').forEach((pair) => { const [a, k] = pair.split(':'); n.setAttribute(a, t(k)); });
    });
    root.lang = lang;
    syncTitle();
    const md = $('meta[name="description"]'); if (md && !(root.dataset.staticView && lang === 'es')) md.content = t('meta.desc');   // las páginas prerenderizadas traen la suya
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  // Título de la pestaña según la vista (o la experiencia abierta); igual al que prerenderiza tools/prerender.mjs
  const VIEW_TITLE = { experiencias: 'nav.exp', inmersiones: 'nav.imm', propuestas: 'nav.prop', comunidad: 'nav.com', nosotros: 'nav.about', reservar: 'nav.book' };
  function syncTitle() {
    const dlg = $('#detail'); const id = dlg && dlg.open ? $('#detailShare').dataset.id : null; const e = id && expById(id);
    document.title = e ? `${e[lang].t} | Entre Nieblas` : view === 'home' ? t('meta.title') : `${view === 'casao' ? window.EN_CASAO[lang].title : t(VIEW_TITLE[view])} | Entre Nieblas`;
  }
  function setLang(l) { lang = l; store.set('en-lang', l); applyStatic(); renderAll(); }

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const n = $('#toast'); n.textContent = msg; n.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => n.classList.remove('is-on'), 2000);
  }

  /* ---------------- Mi viaje (bandeja, botón flotante y formulario) ---------------- */
  const tripItems = () => Array.from(trip).map(expById).filter(Boolean);
  function renderTrip() {
    const items = tripItems(); const n = items.length;
    const fab = $('#tripFab'); fab.hidden = n === 0 || view === 'reservar'; $('#tripFabCount').textContent = n;
    $('#tripSub').textContent = n === 1 ? t('trip.count.one') : t('trip.count.many').replace('{n}', n);
    $('#tripEmpty').hidden = n > 0; $('#tripList').hidden = n === 0; $('#tripBook').hidden = n === 0; $('#tripClear').hidden = n === 0;
    $('#tripList').innerHTML = items.map((e) => `<li class="drawer__item">${pic(e.img, '64px', { w: 64, h: 64 })}<div><button class="drawer__title" type="button" data-detail="${e.id}">${e[lang].t}</button><span>${durLabel(e.dur)}</span></div><button class="drawer__rm" type="button" data-trip-remove="${e.id}" aria-label="${t('trip.remove')}: ${e[lang].t}">×</button></li>`).join('');
    const wt = $('#wizTrip');
    if (wt) { wt.hidden = n === 0; wt.innerHTML = n ? `<b>${t('wiz.selected')}</b>` + items.map((e) => `<span class="chip">${e[lang].t}<button type="button" data-trip-remove="${e.id}" aria-label="${t('trip.remove')}: ${e[lang].t}">×</button></span>`).join('') : ''; }
  }
  function syncTrip() {
    store.set('en-trip', Array.from(trip).join(','));
    const n = trip.size; const b = $('#tripCount'); b.hidden = n === 0; b.textContent = n;
    $$('[data-trip]').forEach((btn) => btn.setAttribute('aria-pressed', String(trip.has(btn.dataset.trip))));
    syncTripLabels(); renderTrip();
  }
  function popTrip(id) {
    $$('[data-trip="' + id + '"]').forEach((b) => { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); });
    const f = $('#tripFab'); f.classList.remove('bump'); void f.offsetWidth; f.classList.add('bump');
  }
  function toggleTrip(id) {
    const adding = !trip.has(id);
    if (adding) { trip.add(id); toast(t('toast.added')); } else { trip.delete(id); toast(t('toast.removed')); }
    syncTrip(); if (adding) popTrip(id);
  }
  function syncTripLabels() {
    $$('[data-trip-label]').forEach((n) => { n.textContent = trip.has(n.dataset.tripLabel) ? t('btn.added') : t('btn.add'); });
  }
  function moodFromTrip() {
    const count = {}; tripItems().forEach((e) => e.cats.forEach((c) => { count[c] = (count[c] || 0) + 1; }));
    return Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 3);
  }
  function syncWizFromTrip() {
    if (wiz.mood.size === 0 && trip.size) { moodFromTrip().forEach((m) => wiz.mood.add(m)); renderWizOptions(); }
  }
  function setupTrip() {
    const dlg = $('#tripDlg');
    $('#tripFab').addEventListener('click', () => { renderTrip(); dlg.showModal(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    $('#tripBook').addEventListener('click', () => { dlg.close(); prefill({ mood: moodFromTrip() }); });
    $('#tripClear').addEventListener('click', () => { trip.clear(); syncTrip(); toast(t('toast.removed')); dlg.close(); });
  }

  /* ---------------- Búsqueda instantánea y filtros ---------------- */
  const hay = (e) => norm([e.es.t, e.es.d, e.en.t, e.en.d, e.short.es, e.short.en, ...e.es.inc, ...e.en.inc, ...e.cats.map((c) => T.es['cat.' + c + '.full'] + ' ' + T.en['cat.' + c + '.full'] + ' ' + T.es['cat.' + c])].join(' '));
  const hayCache = new Map(EXPS.map((e) => [e.id, hay(e)]));
  function visibleExps() {
    const q = norm(query).trim();
    return EXPS.filter((e) => (cat === 'all' || e.cats.includes(cat)) && (!q || q.split(/\s+/).every((w) => hayCache.get(e.id).includes(w))));
  }
  function renderFilters() {
    const cats = ['all', 'nature', 'adventure', 'culture', 'food', 'community'];
    $('#filters').innerHTML = cats.map((c) => {
      const n = c === 'all' ? EXPS.length : EXPS.filter((e) => e.cats.includes(c)).length;
      return `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${t('cat.' + c)}<small>${n}</small></button>`;
    }).join('');
  }

  /* ---------------- Tarjetas (estilo catálogo) ---------------- */
  const priceLabel = (e) => (e.price ? `${t('ecard.from')} $${new Intl.NumberFormat(lang === 'es' ? 'es-CO' : 'en-US').format(e.price)}` : '');
  function cardHtml(e) {
    const c = e[lang]; const on = trip.has(e.id); const k = e.cats.includes(cat) ? cat : e.cats[0];
    const dots = e.lvl ? `<span class="xcard__lvl"><span class="dots" aria-hidden="true"><i class="on"></i><i class="${lvlDots(e.lvl) > 1 ? 'on' : ''}"></i><i></i></span>${lvlLabel(e.lvl)}</span>` : '';
    const price = priceLabel(e);
    return `<article class="xcard" data-open="${e.id}">
      <div class="xcard__img">${pic(e.img, '(max-width: 640px) 82vw, 340px')}</div>
      <span class="xcard__num">${String(EXPS.indexOf(e) + 1).padStart(2, '0')}</span>
      <button class="xcard__add" type="button" data-trip="${e.id}" aria-pressed="${on}" aria-label="${t('btn.add')}: ${c.t}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg></button>
      <div class="xcard__body">
        <span class="xcard__cat">${t('cat.' + k + '.full')}</span>
        <h3>${c.t}</h3>
        <p class="xcard__facts"><span>${durLabel(e.dur)}</span>${dots}${price ? `<span class="xcard__price">${price}</span>` : ''}</p>
        <div class="xcard__more"><p>${c.d}</p>
          <button class="xcard__link" type="button" data-detail="${e.id}">${t('ecard.link')}</button></div>
      </div></article>`;
  }
  function makeCard(e, i) {
    const tpl = document.createElement('template'); tpl.innerHTML = cardHtml(e).trim(); const el = tpl.content.firstElementChild;
    if (!reduced) { el.style.animationDelay = (i * 60) + 'ms'; el.classList.add('is-enter'); el.addEventListener('animationend', () => { el.classList.remove('is-enter'); el.style.animationDelay = ''; }, { once: true }); }
    return el;
  }
  function renderEmpty() {
    const sug = lang === 'es' ? ['café', 'aves', 'fogón', 'parapente'] : ['coffee', 'birds', 'hearth', 'paragliding'];
    $('#expEmpty').innerHTML = `<h3>${t('exp.empty.t')}</h3><p>${t('exp.empty.d')}</p><div class="sugg">${sug.map((w) => `<button type="button" data-suggest="${w}">${w}</button>`).join('')}</div><button class="btn btn--small" type="button" data-clear-all>${t('exp.empty.all')}</button>`;
  }
  // Se filtra al instante; con animate se reordena con transición (FLIP) y solo entran las tarjetas nuevas
  function renderRail(opts) {
    opts = opts || {}; const rail = $('#rail'); const list = visibleExps();
    $('#expCount').textContent = t('exp.count').replace('{n}', list.length);
    $('#searchClear').hidden = !query;
    $('#expEmpty').hidden = list.length > 0; if (!list.length) renderEmpty();
    const flip = opts.animate && !reduced; const first = {};
    if (flip) $$('.xcard', rail).forEach((c) => { first[c.dataset.open] = c.getBoundingClientRect().left; });
    const have = opts.animate ? new Map($$('.xcard', rail).map((c) => [c.dataset.open, c])) : new Map();
    const els = list.map((e, i) => have.get(e.id) || makeCard(e, i));
    if (S && !query && cat === 'all') { const fg = S.railFigs(); const o = els.slice(); if (o.length > 7) o.splice(7, 0, fg[1]); if (o.length > 3) o.splice(3, 0, fg[0]); rail.replaceChildren(...o); S.mount(rail); } else rail.replaceChildren(...els);   // dos fotos entre las tarjetas, solo sin filtros
    if (flip) els.forEach((c) => {
      const f = first[c.dataset.open]; if (f === undefined) return;
      const dx = f - c.getBoundingClientRect().left;
      if (Math.abs(dx) > 1) { c.style.transition = 'none'; c.style.transform = `translateX(${dx}px)`; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'transform .45s var(--ease-out)'; c.style.transform = ''; })); }
    });
    rail.scrollLeft = 0; updateRail();
  }
  function updateRail() {
    const r = $('#rail'); const max = r.scrollWidth - r.clientWidth;
    $('#railBar').style.width = Math.min(100, ((r.scrollLeft + r.clientWidth) / Math.max(1, r.scrollWidth)) * 100) + '%';
    if (S) S.railParallax(r);
    $('#railPrev').disabled = r.scrollLeft < 8; $('#railNext').disabled = max - r.scrollLeft < 8;
  }
  function setupRail() {
    const r = $('#rail'); let down = false, sx = 0, sl = 0, dragged = false;
    r.addEventListener('scroll', () => requestAnimationFrame(updateRail), { passive: true });
    const step = () => { const c = $('.xcard', r); return c ? c.getBoundingClientRect().width + 24 : 340; };
    const by = (dir) => r.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
    $('#railPrev').addEventListener('click', () => by(-1));
    $('#railNext').addEventListener('click', () => by(1));
    // teclado: con el carrusel enfocado, flechas, Inicio y Fin
    r.addEventListener('keydown', (e) => {
      if (e.target !== r) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); by(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); }
      else if (e.key === 'Home') { e.preventDefault(); r.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' }); }
      else if (e.key === 'End') { e.preventDefault(); r.scrollTo({ left: r.scrollWidth, behavior: reduced ? 'auto' : 'smooth' }); }
    });
    // arrastre con mouse; la rueda horizontal y el deslizamiento táctil usan el scroll nativo con scroll-snap
    r.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; dragged = false; sx = e.clientX; sl = r.scrollLeft; });
    window.addEventListener('pointermove', (e) => {
      if (!down) return; const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { dragged = true; r.classList.add('is-drag'); }
      if (dragged) r.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; r.classList.remove('is-drag'); });
    r.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
    window.addEventListener('resize', updateRail);
  }

  /* ---------------- Buscador de experiencias (instantáneo) ---------------- */
  function setQuery(v) { query = v; const i = $('#searchQ'); if (i.value !== v) i.value = v; renderRail({ animate: true }); }
  function setupSearch() {
    const input = $('#searchQ'); let timer;
    $('#searchForm').addEventListener('submit', (e) => e.preventDefault());
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => setQuery(input.value), 80); $('#searchClear').hidden = !input.value; });
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { e.preventDefault(); setQuery(''); } });
    $('#searchClear').addEventListener('click', () => { setQuery(''); input.focus(); });
  }

  /* ---------------- La Ruta del Casao ---------------- */
  const CASAO = window.EN_CASAO;
  const fmtMin = (m) => { const h = Math.floor(m / 60), r = m % 60; return ((h ? h + ' h ' : '') + (r ? r + ' min' : (h ? '' : '0 min'))).trim(); };
  function renderCasao() {
    const c = CASAO[lang];
    $('#casaoTitle').textContent = c.title; $('#casaoSub').textContent = c.sub;
    $('#casaoTypes').innerHTML = c.types.map((x) => `<li>${x}</li>`).join('');
    $('#casaoIntro').innerHTML = `<p class="casao__lead">${c.desc[0]}</p><div class="casao__cols">${c.desc.slice(1).map((x) => `<p>${x}</p>`).join('')}</div>`;
    $('#casaoSide').innerHTML = `<dl class="facts">
        <dt>${t('casao.facts.mod')}</dt><dd>${c.mod}</dd>
        <dt>${t('casao.facts.dur')}</dt><dd>${c.dur}</dd>
        <dt>${t('casao.facts.loc')}</dt><dd>${c.loc}</dd></dl>
      <div class="clock" aria-live="off"><p class="clock__t" id="casaoClock"></p><div class="clock__bar"><i id="casaoClockBar"></i></div><small>${t('casao.clock.of')}</small></div>
      <div class="casao__actions"><button class="btn btn--light" type="button" data-casao-book>${t('casao.book')}</button>
        <button class="btn btn--ghost" type="button" data-trip="casao" aria-pressed="${trip.has('casao')}"><span data-trip-label="casao"></span></button></div>`;
    $('#casaoStops').innerHTML = `<i class="stops__fill" aria-hidden="true"></i><i class="stops__marker" aria-hidden="true"></i>` + c.stops.map((st, i) => { const before = c.stops.slice(0, i).reduce((a, x) => a + x.mid, 0); return `<li class="stop" data-mid="${st.mid}">
        <span class="stop__dot" aria-hidden="true">${i + 1}</span>
        <div class="stop__card">${S ? S.stopMedia(st.t) : ''}<span class="stop__dur">${st.dur}</span><span class="stop__at">${i ? t('casao.at').replace('{t}', fmtMin(before)) : t('casao.start')}</span><h4>${st.t}</h4><p class="stop__who">${st.who}</p><p>${st.d}</p></div></li>`; }).join('') +
      `<li class="stop stop--end"><span class="stop__dot" aria-hidden="true">✓</span><div class="stop__card stop__card--end"><p>${c.transit}</p><h4>${c.total}</h4></div></li>`;
    $('#casaoProviders').innerHTML = c.providers.map((p) => `<li><b>${p.n}</b><span>${p.s}</span>${p.c ? `<a href="tel:+57${p.c.replace(/\s/g, '')}">${t('casao.tel')} ${p.c}</a>` : ''}</li>`).join('');
    $('#casaoOperator').textContent = c.operator; $('#casaoNote').textContent = c.note;
    if (S) S.mount($('#casaoStops'));
    syncTripLabels(); updateJourney();
  }
  function updateJourney() {
    const j = $('#casaoStops'); if (!j || !j.offsetParent) return;
    const r = j.getBoundingClientRect(); const vh = window.innerHeight; const line = vh * 0.55;
    const p = Math.max(0, Math.min(1, (line - r.top) / Math.max(1, r.height)));
    j.style.setProperty('--p', p.toFixed(4));
    let mins = 0, total = 0;
    let cur = null;
    $$('.stop[data-mid]', j).forEach((st) => { const m = +st.dataset.mid; total += m; const reached = st.getBoundingClientRect().top < line; st.classList.toggle('is-reached', reached); if (reached) { mins += m; cur = st; } });
    $$('.stop', j).forEach((st) => st.classList.toggle('is-current', st === cur));
    const end = $('.stop--end', j); if (end) end.classList.toggle('is-reached', p > 0.985);
    const ck = $('#casaoClock'); if (ck) { ck.textContent = mins ? t('casao.clock').replace('{t}', '≈ ' + fmtMin(mins)) : t('casao.start'); $('#casaoClockBar').style.width = (total ? mins / total * 100 : 0) + '%'; }
  }

  /* ---------------- Inmersiones ---------------- */
  function renderImmersions(animate) {
    $('#immTabs').innerHTML = IMMS.map((m, i) => `<button class="imm__tab" role="tab" id="imm-tab-${m.id}" aria-selected="${m.id === immId}" aria-controls="immPanel" tabindex="${m.id === immId ? 0 : -1}" data-imm-tab="${m.id}">
      <small>${String(i + 1).padStart(2, '0')}</small><b>${m[lang].t}</b><em>${m[lang].pill}</em></button>`).join('');
    const m = immById(immId); const c = m[lang];
    $('#immPanel').setAttribute('aria-labelledby', 'imm-tab-' + m.id);
    $('#immPanel').innerHTML = `<div class="imm__media${animate ? ' is-new' : ''}">${pic(m.img, '(max-width: 900px) 100vw, 560px', { alt: altOf(m.img), eager: true })}<span class="imm__pill">${c.pill}</span></div>
      <div><h3>${c.t}</h3><p>${c.d}</p>
      <ul class="timeline">${c.itin.map((d) => `<li><b>${d[0]}</b><span>${d[1]}</span></li>`).join('')}</ul></div>
      <div><button class="btn btn--accent" type="button" data-imm-book="${m.id}">${t('btn.imm')}</button></div>`;
  }

  /* ---------------- Propuestas ---------------- */
  function renderProps() {
    $('#propTabs').innerHTML = PROPS.map((p) => `<button role="tab" id="prop-tab-${p.id}" aria-selected="${p.id === propId}" aria-controls="propPanel" tabindex="${p.id === propId ? 0 : -1}" data-prop-tab="${p.id}">${p[lang].t}</button>`).join('');
    const p = PROPS.find((x) => x.id === propId); const c = p[lang];
    $('#propPanel').setAttribute('aria-labelledby', 'prop-tab-' + p.id);
    $('#propPanel').innerHTML = `<div><h3>${c.t}</h3><p>${c.d}</p><ul class="bul">${c.li.map((x) => `<li>${x}</li>`).join('')}</ul>
      <button class="btn btn--light" type="button" data-prop-book="${p.id}">${t('prop.cta')}</button></div>
      <div><h4>${t('prop.ideal')}</h4><div class="ideal">${p.exps.map((id) => { const e = expById(id); return `<button type="button" data-detail="${id}">${pic(e.img, '72px', { w: 72, h: 72 })}<span>${e[lang].t}</span></button>`; }).join('')}</div></div>`;
  }
  function animatePanel(sel) { const p = $(sel); p.classList.remove('is-new'); void p.offsetWidth; p.classList.add('is-new'); }

  /* ---------------- Comunidad, FAQ ---------------- */
  function renderStatic() {
    $('#commitList').innerHTML = window.EN_COMMIT[lang].map((x) => `<li>${x}</li>`).join('');
    $('#valuesGrid').innerHTML = window.EN_VALUES[lang].map((v, i) => `<div class="value"><small>${String(i + 1).padStart(2, '0')}</small><h4>${v[0]}</h4><p>${v[1]}</p></div>`).join('');
    $('#faq').innerHTML = `<h3>${t('faq.title')}</h3><div class="acc">` + window.EN_FAQ[lang].map((f, i) => `<div class="acc__item"><h4 class="acc__h"><button type="button" class="acc__btn" id="faq-b${i}" aria-expanded="false" aria-controls="faq-p${i}"><span>${f[0]}</span><i aria-hidden="true"></i></button></h4><div class="acc__panel" id="faq-p${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${f[1]}</p></div></div></div>`).join('') + '</div>';
  }

  /* ---------------- Ficha de experiencia (URL propia, foco, historial y hoja en móvil) ---------------- */
  const detailHash = (id) => '#experiencias/' + expById(id).slug;
  function parseHash() {
    const h = location.hash.slice(1); const [v, rest] = h.split('/');
    if (!h && root.dataset.staticView) { const sd = EXPS.find((x) => x.slug === root.dataset.staticDetail); return { v: root.dataset.staticView, d: sd ? sd.id : null }; }   // página prerenderizada sin #hash
    const e = v === 'experiencias' && rest ? EXPS.find((x) => x.slug === rest) : null;
    return { v: VIEWS.includes(v) ? v : 'home', d: e ? e.id : null };
  }
  const WIDE_POS = [15, 85, 50, 30, 80, 10, 25, 55, 90];
  function wideFor(e) { if (isUp(e.img)) return { f: e.img, x: 50 }; if (e.route || imgWide(e.img)) return { f: imgWide(e.img) ? e.img : 'wide-b.jpg', x: 50 }; const n = +(e.img.match(/c(\d)/) || [0, 1])[1]; return { f: n <= 3 ? 'wide-c.jpg' : n <= 6 ? 'wide-a.jpg' : 'wide-b.jpg', x: WIDE_POS[n - 1] || 50 }; }
  // El foco se queda dentro de la ventana modal: Tab/Shift+Tab dan la vuelta entre su primer y último elemento
  function trapFocus(dlg) {
    dlg.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', dlg).filter((x) => !x.hidden && x.offsetParent !== null);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  let detailTrigger = null;
  function openDetail(id, o) {
    o = o || {}; const e = expById(id); const c = e[lang]; const d = $('#detail');
    const w = wideFor(e); const dp = $('#detailPic'); dp.srcset = imgSrcset(w.f); dp.sizes = '(max-width: 900px) 100vw, 900px'; dp.src = imgSrc(w.f); dp.style.objectPosition = w.x + '% 50%'; dp.alt = altOf(w.f);
    $('#detailTag').textContent = catsFull(e).join(' · ');
    $('#detailTitle').textContent = c.t; $('#detailDesc').textContent = c.d;
    $('#detailMeta').innerHTML = metaHtml(e);
    $('#detailInc').innerHTML = c.inc.map((x) => `<li>${x}</li>`).join('');
    const add = $('#detailAdd'); add.dataset.trip = id; add.innerHTML = `<span data-trip-label="${id}"></span>`; add.setAttribute('aria-pressed', String(trip.has(id)));
    $('#detailShare').dataset.id = id; syncTripLabels();
    $('#detailMore').hidden = !e.route;
    if (o.push !== false && location.hash !== detailHash(id)) history.pushState({ detail: id }, '', detailHash(id));
    detailTrigger = o.trigger || document.activeElement;
    if (!d.open) d.showModal();
    syncTitle();
  }
  function setupDetail() {
    const d = $('#detail'); trapFocus(d); trapFocus($('#tripDlg'));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      d.style.transform = ''; syncTitle();
      if (parseHash().d) { if (history.state && history.state.detail) history.back(); else history.replaceState(null, '', hashOf(view)); }
      const tr = detailTrigger; detailTrigger = null;
      if (tr && document.contains(tr) && tr.offsetParent !== null) tr.focus({ preventScroll: true });
    });
    $('#detailShare').addEventListener('click', (e) => {
      const url = location.origin + location.pathname + detailHash(e.currentTarget.dataset.id);
      const done = () => { e.currentTarget.textContent = t('detail.copied'); setTimeout(() => { e.currentTarget.textContent = t('detail.share'); }, 1800); };
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(done).catch(() => { prompt(url); });
    });
    // hoja inferior en móvil: se cierra deslizando hacia abajo desde el asa o la imagen
    const sheet = () => window.matchMedia('(max-width: 700px)').matches; let y0 = null, dy = 0;
    [$('.detail__grab'), $('#detailImg')].forEach((z) => {
      z.addEventListener('touchstart', (e) => { if (!sheet()) return; y0 = e.touches[0].clientY; dy = 0; d.style.transition = 'none'; }, { passive: true });
      z.addEventListener('touchmove', (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); d.style.transform = `translateY(${dy}px)`; }, { passive: true });
      z.addEventListener('touchend', () => { if (y0 === null) return; d.style.transition = ''; y0 = null; if (dy > 110) d.close(); else d.style.transform = ''; });
    });
  }

  /* ---------------- Asistente "Arma tu viaje" (4 preguntas + resumen) ---------------- */
  const WHO = ['solo', 'pareja', 'familia', 'amigos', 'empresa', 'educativo'];
  const DAYS = ['1', '2', '3', '0'];
  const MOODS = ['nature', 'adventure', 'culture', 'food', 'community'];
  const STEPS = 5, WKEY = 'en-wiz';
  const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const validContact = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\d{7,15}$/.test(v.replace(/[\s\-()+.]/g, ''));
  const FIELD_OK = { name: (v) => !!v.trim(), contact: (v) => validContact(v.trim()), date: (v) => !v || v >= todayStr(), people: (v) => +v >= 1 && +v <= 200 };
  // Se guarda lo que no es personal (respuestas, personas, fecha); nunca nombre, contacto ni mensaje
  function saveWiz() {
    const f = $('#wizForm').elements;
    store.set(WKEY, JSON.stringify({ who: wiz.who, days: wiz.days, mood: Array.from(wiz.mood), max: Math.min(wiz.max, 4), step: Math.min(wiz.step, 4), people: f.people.value, date: f.date.value }));
  }
  function loadWiz() {
    try {
      const d = JSON.parse(store.get(WKEY) || 'null'); if (!d) return; const f = $('#wizForm').elements;
      wiz.who = WHO.includes(d.who) ? d.who : null; wiz.days = DAYS.includes(d.days) ? d.days : null;
      wiz.mood = new Set((d.mood || []).filter((m) => MOODS.includes(m)));
      wiz.max = Math.min(4, Math.max(1, d.max | 0)); wiz.step = Math.min(wiz.max, Math.max(1, d.step | 0));
      if (+d.people >= 1 && +d.people <= 200) f.people.value = d.people;
      if (d.date && d.date >= todayStr()) f.date.value = d.date;
    } catch (e) { /* datos guardados inválidos: se ignoran */ }
  }
  function renderWizOptions() {
    $('#optsWho').innerHTML = WHO.map((w) => `<label class="opt"><input type="radio" name="who" value="${w}" ${wiz.who === w ? 'checked' : ''}><span>${t('who.' + w)}</span></label>`).join('');
    $('#optsDays').innerHTML = DAYS.map((d) => `<label class="opt"><input type="radio" name="days" value="${d}" ${wiz.days === d ? 'checked' : ''}><span>${t('days.' + d)}<small>${t('days.' + d + 'd')}</small></span></label>`).join('');
    $('#optsMood').innerHTML = MOODS.map((m) => `<label class="opt"><input type="checkbox" name="mood" value="${m}" ${wiz.mood.has(m) ? 'checked' : ''}><span>${t('cat.' + m)}<small>${t('cat.' + m + '.full')}</small></span></label>`).join('');
  }
  function collect() {
    const f = $('#wizForm'); if (!f.elements.who) return;
    wiz.who = f.elements.who.value || null; wiz.days = f.elements.days.value || null;
    wiz.mood = new Set($$('input[name="mood"]:checked', f).map((i) => i.value));
  }
  const stepBad = (n) => (n === 1 ? !wiz.who : n === 2 ? !wiz.days : n === 3 ? wiz.mood.size === 0 : n === 4 ? Object.keys(FIELD_OK).some((k) => !FIELD_OK[k]($('#wizForm').elements[k].value)) : false);
  const firstBad = () => { for (let i = 1; i <= 4; i++) if (stepBad(i)) return i; return 0; };
  function renderWizProgress() {
    const n = wiz.step;
    $('#wizProgress').innerHTML = [1, 2, 3, 4, 5].map((i) => `<li><button type="button" data-wstep="${i}" class="${i < n ? 'is-done' : ''}${i === n ? ' is-current' : ''}" ${i > wiz.max ? 'disabled' : ''} ${i === n ? 'aria-current="step"' : ''} aria-label="${t('wiz.step').replace('{n}', i).replace('{t}', STEPS)}: ${t('wiz.s' + i)}"><span>${t('wiz.s' + i)}</span></button></li>`).join('');
    $('#wizStep').textContent = t('wiz.step').replace('{n}', n).replace('{t}', STEPS) + ' · ' + t('wiz.s' + n);
    $('#wizReset').hidden = !(wiz.who || wiz.days || wiz.mood.size || wiz.max > 1);
  }
  function showStep(n, focus) {
    if (n === 5) { collect(); const bad = firstBad(); if (bad) n = bad; }
    wiz.step = n; wiz.max = Math.max(wiz.max, n);
    const res = n === 5; $('#result').hidden = !res; $('#wizForm').hidden = res;
    $$('.step').forEach((st) => { st.hidden = +st.dataset.step !== n; st.classList.remove('is-invalid'); });
    $('#wizBack').hidden = n === 1; $('#wizNext').textContent = t(n === 4 ? 'wiz.finish' : 'wiz.next');
    if (res) renderResult();
    renderWizProgress(); saveWiz();
    if (focus) { const tg = res ? $('#result h3') : $('.step:not([hidden]) legend'); if (tg) { tg.tabIndex = -1; tg.focus({ preventScroll: true }); } if (res) $('#wizard').scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); }
  }
  function validateField(name, show) {
    const inp = $('#wizForm').elements[name]; const ok = FIELD_OK[name](inp.value);
    if (show) { const fl = inp.closest('.field'); fl.classList.toggle('is-invalid', !ok); fl.classList.toggle('is-valid', ok && !!inp.value.trim()); inp.setAttribute('aria-invalid', String(!ok)); }
    return ok;
  }
  function validateStep(n) {
    const f = $('#wizForm'); const step = $(`.step[data-step="${n}"]`);
    if (n < 4) { collect(); const ok = !stepBad(n); step.classList.toggle('is-invalid', !ok); return ok; }
    let first = null; Object.keys(FIELD_OK).forEach((k) => { if (!validateField(k, true) && !first) first = f.elements[k]; });
    if (first) { first.focus(); return false; } return true;
  }
  function planFor() {
    const days = wiz.days; let imm = null;
    if (days === '2') imm = 'casa';
    else if (days === '3') imm = IMMS.map((m) => ({ id: m.id, s: m.suggest.filter((c) => wiz.mood.has(c)).length })).filter((m) => m.id !== 'casa').sort((a, b) => b.s - a.s)[0].id;
    const prop = PROPS.find((p) => p.who === wiz.who);
    const scored = EXPS.map((e) => ({ id: e.id, s: (trip.has(e.id) ? 10 : 0) + e.cats.filter((c) => wiz.mood.has(c)).length * 2 + (prop && prop.exps.includes(e.id) ? 2 : 0) })).sort((a, b) => b.s - a.s);
    const n = days === '1' || days === '0' ? 3 : 2;
    return { imm, ids: scored.slice(0, Math.max(n, trip.size)).map((x) => x.id) };
  }
  function planText(plan) {
    const parts = []; if (plan.imm) parts.push(immById(plan.imm)[lang].t);
    plan.ids.forEach((id) => parts.push(expById(id)[lang].t)); return parts.join(', ');
  }
  const dateText = (f) => (f.date.value ? new Date(f.date.value + 'T12:00').toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { dateStyle: 'long' }) : t('msg.nodate'));
  function buildMessage(plan) {
    const f = $('#wizForm').elements; const notes = f.msg.value.trim() ? t('msg.notes').replace('{msg}', f.msg.value.trim()) : '';
    return t('msg.body').replace('{name}', f.name.value.trim()).replace('{who}', t('who.' + wiz.who)).replace('{people}', f.people.value)
      .replace('{date}', dateText(f)).replace('{days}', t('days.' + wiz.days)).replace('{mood}', Array.from(wiz.mood).map((m) => t('cat.' + m + '.full')).join(', '))
      .replace('{plan}', planText(plan)).replace('{notes}', notes).replace('{contact}', f.contact.value.trim());
  }
  // Paso 5: resumen tipo tarjeta con el mensaje ya armado (editable) para revisar antes de enviar
  function renderResult() {
    const plan = planFor(); const f = $('#wizForm').elements; const r = $('#result');
    const item = (id) => { const e = expById(id); return `<button type="button" data-detail="${id}">${pic(e.img, '72px', { w: 72, h: 72 })}<span>${e[lang].t}</span></button>`; };
    const imm = plan.imm ? immById(plan.imm) : null; const edit = (n) => `<button type="button" class="linkbtn" data-wstep="${n}">${t('res.change')}</button>`;
    r.innerHTML = `<h3>${t('res.review')}</h3>
      <dl class="summary"><dt>${t('res.who')}</dt><dd>${t('who.' + wiz.who)} · ${f.people.value} ${t('people')}${edit(1)}</dd>
        <dt>${t('res.days')}</dt><dd>${t('days.' + wiz.days)}${edit(2)}</dd>
        <dt>${t('res.mood')}</dt><dd>${Array.from(wiz.mood).map((m) => t('cat.' + m + '.full')).join(', ')}${edit(3)}</dd>
        <dt>${t('res.when')}</dt><dd>${dateText(f)}${edit(4)}</dd>
        <dt>${t('res.contact')}</dt><dd></dd></dl>
      ${imm ? `<h4>${t('res.immersion')}</h4><div class="ideal"><button type="button" data-imm-go="${imm.id}">${pic(imm.img, '72px', { w: 72, h: 72 })}<span>${imm[lang].t} · ${imm[lang].pill}</span></button></div>` : ''}
      <h4>${t('res.exps')}</h4><div class="ideal">${plan.ids.map(item).join('')}</div>
      <label class="msg__l" for="resMsg">${t('res.msg')}</label><textarea id="resMsg" rows="6"></textarea>
      <div class="result__actions"><button type="button" class="btn btn--accent" id="resSend">${t('res.send')}</button><button type="button" class="btn" id="resCopy">${t('res.copy')}</button><button type="button" class="btn btn--text" id="resBack">${t('wiz.back')}</button></div>
      <div class="result__demo" id="resDemo" hidden></div>`;
    const dd = $$('.summary dd', r)[4]; dd.textContent = `${f.name.value.trim()} · ${f.contact.value.trim()}`; dd.insertAdjacentHTML('beforeend', edit(4));
    const box = $('#resMsg'); box.value = buildMessage(plan);
    const copy = (txt) => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject());
    $('#resSend').addEventListener('click', () => {
      const txt = box.value.trim();
      sendRequest(f, txt);
      if (CFG.whatsapp) { window.open(waUrl(txt), '_blank', 'noopener'); return; }
      const d = $('#resDemo'); d.hidden = false; d.textContent = t('res.demo2'); copy(txt).catch(() => {});
      console.info('[Entre Nieblas] Configura EN_CONFIG.whatsapp en js/i18n.js');
    });
    $('#resCopy').addEventListener('click', (e) => { copy(box.value).then(() => { e.target.textContent = t('res.copied'); }).catch(() => {}); });
    $('#resBack').addEventListener('click', () => showStep(4, true));
  }
  // Avisa al panel /admin (si el servidor lo tiene); en un hosting estático falla en silencio y el envío por WhatsApp sigue igual.
  function sendRequest(f, text) {
    try {
      fetch(BASE + 'api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ name: f.name.value.trim(), contact: f.contact.value.trim(), date: f.date.value, people: +f.people.value || 0, who: wiz.who, days: wiz.days, mood: Array.from(wiz.mood), notes: f.msg.value.trim(), text, trip: Array.from(trip), lang, website: '' }) }).catch(() => {});
    } catch (e) { /* ignorar */ }
  }
  function resetWiz() {
    const f = $('#wizForm'); wiz.who = null; wiz.days = null; wiz.mood = new Set(); wiz.max = 1; wiz.step = 1;
    ['name', 'contact', 'msg', 'date'].forEach((k) => { f.elements[k].value = ''; }); f.elements.people.value = 2;
    $$('.field', f).forEach((fl) => fl.classList.remove('is-invalid', 'is-valid'));
    store.set(WKEY, ''); renderWizOptions(); showStep(1, true);
  }
  function setupWizard() {
    const form = $('#wizForm'); const d = $('#f-date'); d.min = todayStr();
    form.addEventListener('submit', (e) => { e.preventDefault(); if (!validateStep(wiz.step)) return; collect(); if (wiz.step < 4) showStep(wiz.step + 1, true); else showStep(5, true); });
    form.addEventListener('change', (e) => { if (['who', 'days', 'mood'].includes(e.target.name)) { const s = e.target.closest('.step'); if (s) s.classList.remove('is-invalid'); collect(); saveWiz(); } });
    // validación amable en línea: al salir de cada campo y, una vez tocado, mientras se escribe
    Object.keys(FIELD_OK).forEach((k) => {
      const inp = form.elements[k]; const fl = inp.closest('.field');
      inp.addEventListener('blur', () => { if (inp.value || fl.classList.contains('is-invalid') || k === 'name' || k === 'contact') { if (inp.value || fl.dataset.touched) validateField(k, true); } fl.dataset.touched = inp.value ? '1' : fl.dataset.touched || ''; });
      inp.addEventListener('input', () => { if (fl.dataset.touched || fl.classList.contains('is-invalid')) validateField(k, true); if (k === 'people' || k === 'date') saveWiz(); });
    });
    $('#wizBack').addEventListener('click', () => { collect(); showStep(Math.max(1, wiz.step - 1), true); });
    $('#wizReset').addEventListener('click', resetWiz);
    $('#wizProgress').addEventListener('click', (e) => {
      const b = e.target.closest('[data-wstep]'); if (!b || b.disabled) return; const n = +b.dataset.wstep;
      if (n === wiz.step) return; if (n > wiz.step && !validateStep(wiz.step)) return; collect(); showStep(n, true);
    });
    $('#result').addEventListener('click', (e) => { const b = e.target.closest('[data-wstep]'); if (b) showStep(+b.dataset.wstep, true); });
    showStep(wiz.step);
  }
  function prefill(opts) {
    if (opts.who) wiz.who = opts.who;
    if (opts.days) wiz.days = opts.days;
    if (opts.mood) opts.mood.forEach((m) => wiz.mood.add(m));
    renderWizOptions();
    const step = !wiz.who ? 1 : !wiz.days ? 2 : wiz.mood.size === 0 ? 3 : 4;
    wiz.max = Math.max(wiz.max, step); showStep(step);
    go('reservar');
  }

  /* ---------------- Acordeón de preguntas frecuentes (accesible) ---------------- */
  function setupFaq() {
    const root_ = $('#faq');
    root_.addEventListener('click', (e) => {
      const b = e.target.closest('.acc__btn'); if (!b) return;
      const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open)); b.closest('.acc__item').classList.toggle('is-open', open);
    });
    root_.addEventListener('keydown', (e) => {
      const btns = $$('.acc__btn', root_); const i = btns.indexOf(document.activeElement); if (i < 0) return;
      let j = null; if (e.key === 'ArrowDown') j = (i + 1) % btns.length; else if (e.key === 'ArrowUp') j = (i + btns.length - 1) % btns.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = btns.length - 1;
      if (j !== null) { e.preventDefault(); btns[j].focus(); }
    });
  }

  /* ---------------- WhatsApp ---------------- */
  const waUrl = (text) => 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(text);
  function setupLinks() {
    ['#menuWa', '#footWa', '#ctaWa', '#waFabBtn'].forEach((s) => {
      const a = $(s); if (!a) return;
      if (CFG.whatsapp) { a.href = waUrl(t('msg.hi')); a.target = '_blank'; a.rel = 'noopener'; } else { a.href = '#reservar'; a.removeAttribute('target'); }
    });
    const m = $('#footMail'); if (m && CFG.email) { m.hidden = false; m.href = 'mailto:' + CFG.email; m.textContent = CFG.email; }
    const NAMES = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube' };
    const soc = Object.keys(NAMES).filter((k) => CFG.social && CFG.social[k]);
    const sl = $('#social'); sl.hidden = !soc.length;
    sl.innerHTML = soc.map((k) => `<li><a href="${CFG.social[k]}" target="_blank" rel="noopener">${NAMES[k]}<i aria-hidden="true"> ↗</i></a></li>`).join('');
    const num = $('#ctaNum'); if (num && CFG.whatsapp) { num.hidden = false; num.textContent = 'WhatsApp +' + CFG.whatsapp; }
  }

  /* ---------------- Render general ---------------- */
  function splitManifest() {
    // tres tercios: en escritorio la mirilla cambia de foto con cada uno; en móvil cada tercio lleva su foto
    const ws = t('manifest.text').split(' '); const a = Math.round(ws.length / 3), b = Math.round(ws.length * 2 / 3);
    $('#manifestText').innerHTML = [ws.slice(0, a), ws.slice(a, b), ws.slice(b)].map((g, i) => `<span class="m3">${g.map((w) => `<span class="w">${w}</span>`).join(' ')}</span>${S ? S.manifestFig(i) : ''}`).join(' ');
    if (S) S.mount($('#manifestText'));
    lightManifest();
  }
  function renderGreeting() {
    const h = new Date().getHours(); $('#heroGreet').textContent = t(h < 5 ? 'hero.greet.nt' : h < 12 ? 'hero.greet.am' : h < 19 ? 'hero.greet.pm' : 'hero.greet.nt');
    const hint = $('#fogHint'); hint.textContent = t(finePointer ? 'hero.fog' : 'hero.fog.touch'); hint.hidden = reduced;
  }
  /* Cifras reales: salen de los datos del sitio. Las de impacto se agregan en EN_CONFIG.impact. */
  function renderStats() {
    const rows = [{ n: EXPS.length, l: t('stat.exp') }, { n: IMMS.length, l: t('stat.imm') }, { n: CASAO[lang].providers.length - 1, l: t('stat.prov') }]
      .concat((CFG.impact || []).map((x) => ({ n: x.n, l: x[lang] || x.es })));
    $('#stats').innerHTML = rows.map((r) => `<li><b data-n="${r.n}">${r.n}</b><span>${r.l}</span></li>`).join('');
  }
  let counted = false;
  function countUp() {
    if (counted) return; counted = true; if (reduced) return;
    $$('#stats b').forEach((b) => {
      const n = +b.dataset.n, t0 = performance.now(); b.textContent = '0';
      (function f(now) { const k = Math.min(1, (now - t0) / 1200); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }
  function renderAll() {
    renderGreeting(); renderStats(); renderFilters(); renderRail(); renderCasao(); renderImmersions(false); renderProps(); renderStatic(); renderWizOptions();
    showStep(wiz.step); setupLinks(); splitManifest(); syncTrip();
  }

  /* ---------------- Manifiesto: palabras que se encienden ---------------- */
  let manifestEl;
  function lightManifest() {
    manifestEl = manifestEl || $('#manifiesto'); const ws = $$('.w', manifestEl); if (!ws.length || !manifestEl.offsetParent) return;
    const r = manifestEl.getBoundingClientRect(); const vh = window.innerHeight;
    const p = Math.max(0, Math.min(1, (vh * 0.98 - r.top - 40) / (r.height * 0.7)));
    const n = Math.round(p * ws.length); if (S) S.manifestProgress(p);
    ws.forEach((w, i) => w.classList.toggle('is-lit', i < n || reduced));
  }

  /* ---------------- Niebla del hero (canvas) ---------------- */
  function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function setupFog() {
    const c = $('#fog'); if (!c || reduced) return;
    const ctx = c.getContext('2d'); const hero = $('#inicio');
    let w = 0, h = 0, layers = [], mask, mctx, running = false, last = 0, px = -1, py = -1, active = false;
    // capa de niebla: manchas suaves y alargadas, con deriva propia
    function makeLayer(seed, count, rMin, rMax, stretch, alpha, speed) {
      const tw = w * 2; const cv = document.createElement('canvas'); cv.width = tw; cv.height = h; const g = cv.getContext('2d'); const rand = rng(seed);
      for (let i = 0; i < count; i++) {
        const x = rand() * tw, y = h * (0.2 + rand() * 0.8), r = h * (rMin + rand() * (rMax - rMin)), a = alpha * (0.45 + rand() * 0.55);
        [0, -tw, tw].forEach((dx) => {
          g.save(); g.translate(x + dx, y); g.scale(stretch, 1);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
          gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.55, `rgba(255,255,255,${a * 0.45})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
        });
      }
      return { cv, off: rand() * tw, speed, tw };
    }
    function size() {
      const s = 0.6; w = c.width = Math.max(2, Math.ceil(c.clientWidth * s)); h = c.height = Math.max(2, Math.ceil(c.clientHeight * s));
      layers = [makeLayer(97, 14, .30, .52, 2.2, .50, .010), makeLayer(311, 22, .10, .22, 3.4, .34, -.017)];
      mask = document.createElement('canvas'); mask.width = w; mask.height = h; mctx = mask.getContext('2d');
    }
    function erase(x, y, k) {
      const r = Math.max(w, h) * 0.10; const gr = mctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(0,0,0,${0.9 * k})`); gr.addColorStop(.6, `rgba(0,0,0,${0.35 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.globalCompositeOperation = 'destination-out'; mctx.fillStyle = gr; mctx.beginPath(); mctx.arc(x, y, r, 0, 7); mctx.fill();
    }
    function frame(ts) {
      if (!running) return; const dt = Math.min(48, ts - last || 16); last = ts;
      mctx.globalCompositeOperation = 'source-over'; mctx.fillStyle = `rgba(0,0,0,${0.0045 * dt / 16})`; mctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
      layers.forEach((l) => { l.off = ((l.off + dt * l.speed * (w / 640)) % l.tw + l.tw) % l.tw; ctx.drawImage(l.cv, -l.off, 0); ctx.drawImage(l.cv, l.tw - l.off, 0); });
      ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0);
      requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    size(); let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 250); });
    hero.addEventListener('pointermove', (e) => {
      const rect = c.getBoundingClientRect(); const x = (e.clientX - rect.left) / rect.width * w, y = (e.clientY - rect.top) / rect.height * h;
      if (px >= 0) { const dx = x - px, dy = y - py, n = Math.ceil(Math.hypot(dx, dy) / 8); for (let i = 1; i <= n; i++) erase(px + dx * i / n, py + dy * i / n, 0.55); } else erase(x, y, 0.8);
      px = x; py = y; if (!active) { active = true; $('#fogHint').classList.add('is-gone'); }
    }, { passive: true });
    hero.addEventListener('pointerdown', (e) => {   // un toque abre un claro
      const rect = c.getBoundingClientRect(); erase((e.clientX - rect.left) / rect.width * w, (e.clientY - rect.top) / rect.height * h, 1);
      px = -1; if (!active) { active = true; $('#fogHint').classList.add('is-gone'); }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { px = -1; }); hero.addEventListener('pointercancel', () => { px = -1; });
    new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting && !document.hidden ? start() : stop()))).observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (hero.offsetParent && hero.getBoundingClientRect().bottom > 0) start(); });
  }

  /* ---------------- Paralaje del puntero (capas: fondo, niebla, texto) ---------------- */
  function setupParallax() {
    const hero = $('#inicio'); if (reduced || !finePointer) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      hero.style.setProperty('--mx', cx.toFixed(3)); hero.style.setProperty('--my', cy.toFixed(3));
      raf = Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }

  /* ---------------- Entrada (ventana): corta, con poster y saltable ---------------- */
  const intro = $('#intro'), vid = $('#introVideo');
  let introDone = !root.classList.contains('has-intro'), leaving = false, safety, readyTimer, fogStarted = false;
  const pageEls = () => $$('.site-header, main, .footer');
  const readyQ = []; function whenReady(cb) { if (introDone) cb(); else readyQ.push(cb); }
  function startFog() { if (fogStarted) return; fogStarted = true; (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(() => setupFog()); }
  function leaveIntro() {
    if (leaving || introDone) return; leaving = true; clearTimeout(safety); clearTimeout(readyTimer);
    intro.classList.add('is-leaving'); root.classList.add('intro-over', 'hero-in');
    pageEls().forEach((n) => n.removeAttribute('inert'));
    setTimeout(() => { intro.classList.add('is-done'); introDone = true; leaving = false; vid.pause(); readyQ.splice(0).forEach((f) => f()); }, 520);
    setTimeout(startFog, 300);
  }
  function startIntro() {
    introDone = false; leaving = false; intro.classList.remove('is-leaving', 'is-done'); vid.classList.remove('is-ready');
    root.classList.remove('intro-over', 'hero-in'); root.classList.add('has-intro');
    pageEls().forEach((n) => n.setAttribute('inert', '')); window.scrollTo(0, 0);
    vid.currentTime = 0;
    const go = () => { vid.classList.add('is-ready'); const p = vid.play(); if (p && p.catch) p.catch(() => setTimeout(leaveIntro, 300)); };
    if (vid.readyState >= 3) go(); else vid.addEventListener('canplay', go, { once: true });
    clearTimeout(readyTimer); readyTimer = setTimeout(() => { if (!vid.classList.contains('is-ready')) leaveIntro(); }, 800);   // si el video no está listo, no se espera
    clearTimeout(safety); safety = setTimeout(leaveIntro, 3500);
    $('#introSkip').focus({ preventScroll: true });
  }
  function setupIntro() {
    const portrait = () => window.matchMedia && matchMedia('(orientation: portrait)').matches;
    vid.addEventListener('timeupdate', () => { if (vid.duration && vid.currentTime >= vid.duration * (portrait() ? 0.65 : 0.82)) leaveIntro(); });
    vid.addEventListener('ended', leaveIntro); vid.addEventListener('error', leaveIntro);
    intro.addEventListener('click', leaveIntro); $('#introSkip').addEventListener('click', leaveIntro);
    document.addEventListener('keydown', (e) => { if (!introDone && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); leaveIntro(); } });
    $('#replayIntro').addEventListener('click', startIntro);
    if (introDone) { root.classList.add('hero-in'); setTimeout(startFog, 400); } else startIntro();
  }

  /* ---------------- Menú, cabecera ---------------- */
  const NAV_MORE = ['comunidad', 'nosotros'];
  function setActive(key) {
    const href = key ? '#' + (key === 'home' ? 'inicio' : key) : null;
    $$('.nav > a, .nav__dropdown a, .menu__nav a').forEach((a) => { const on = a.getAttribute('href') === href; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const mb = $('#moreBtn'); if (mb) mb.classList.toggle('is-active', NAV_MORE.includes(key));
  }
  function syncActive() { setActive(view === 'home' ? (window.scrollY < $('#inicio').offsetHeight * 0.85 ? 'home' : null) : view); }
  function syncFab() {
    const fab = $('#waFab'); if (!fab) return; const y = window.scrollY;
    const show = view === 'reservar' ? false : view === 'home' ? y > $('#inicio').offsetHeight * 0.7 : y > 280;
    fab.classList.toggle('is-hidden', !show || root.classList.contains('menu-open'));
  }
  let closeMore = () => {};
  function setupChrome() {
    const header = $('.site-header'); const bar = $('#scrollbar'); const bg = $('.hero__bg'); const hero = $('#inicio');
    let ticking = false;
    function onScroll() {
      const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      header.classList.toggle('is-solid', y > 60 || view !== 'home');
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      root.style.setProperty('--sy', y);
      if (!reduced && view === 'home' && y < hero.offsetHeight) hero.style.setProperty('--hy', Math.min(y, 240));
      lightManifest(); updateJourney(); syncActive(); syncFab(); ticking = false;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // menú móvil (hoja inferior)
    const btn = $('#menuBtn'), menu = $('#menu');
    function setMenu(open) {
      root.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', String(open));
      $$('main, .footer').forEach((n) => (open ? n.setAttribute('inert', '') : n.removeAttribute('inert')));
      syncFab();
      if (open) setTimeout(() => $('a', menu).focus(), 350); else btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $('#menuClose').addEventListener('click', () => setMenu(false));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => { root.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); $$('main, .footer').forEach((n) => n.removeAttribute('inert')); }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });
    let ty = null;
    menu.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
    menu.addEventListener('touchend', (e) => { if (ty !== null && e.changedTouches[0].clientY - ty > 90) setMenu(false); ty = null; });

    // desplegable "Más" (escritorio)
    const more = $('#moreBtn'), mm = $('#moreMenu');
    const setMore = (open) => { more.setAttribute('aria-expanded', String(open)); mm.hidden = !open; };
    closeMore = () => setMore(false);
    more.addEventListener('click', () => setMore(mm.hidden));
    more.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setMore(true); $('a', mm).focus(); } });
    mm.addEventListener('keydown', (e) => {
      const links = $$('a', mm); const i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); links[(i + links.length - 1) % links.length].focus(); }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav__more')) setMore(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mm.hidden) { setMore(false); more.focus(); } });
    $('.nav__more').addEventListener('focusout', (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMore(false); });
  }

  function setupStats() { new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) countUp(); }), { threshold: .5 }).observe($('#stats')); }

  /* ---------------- Eventos delegados ---------------- */
  function setupEvents() {
    $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
    $$('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
    document.addEventListener('click', (e) => {
      const g = (s) => e.target.closest(s); let n;
      const link = g('a[href^="#"]');
      if (link) {
        const id = link.getAttribute('href').slice(1);
        if (VIEWS.includes(id) || id === 'inicio') { e.preventDefault(); if (link.id === 'detailMore') $('#detail').close(); const m = $('#menu'); if (root.classList.contains('menu-open')) { root.classList.remove('menu-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); $$('main, .footer').forEach((x) => x.removeAttribute('inert')); } go(id === 'inicio' ? 'home' : id); return; }
      }
      if (g('[data-clear-all]')) { cat = 'all'; renderFilters(); setQuery(''); return; }
      if ((n = g('[data-suggest]'))) { setQuery(n.dataset.suggest); return; }
      if ((n = g('[data-cat]'))) { cat = n.dataset.cat; $$('#filters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat))); renderRail({ animate: true }); return; }
      if ((n = g('[data-trip-remove]'))) { toggleTrip(n.dataset.tripRemove); return; }
      if ((n = g('[data-trip]'))) { e.stopPropagation(); toggleTrip(n.dataset.trip); return; }
      if ((n = g('[data-detail]'))) { const td = $('#tripDlg'); const fromTray = td.open; if (fromTray) td.close(); openDetail(n.dataset.detail, { trigger: fromTray ? $('#tripFab') : n }); return; }
      if ((n = g('.xcard[data-open]'))) { openDetail(n.dataset.open, { trigger: $('.xcard__link', n) || n }); return; }
      if (g('[data-casao-book]')) { prefill({ days: '1', mood: ['adventure', 'culture', 'food'] }); return; }
      if ((n = g('[data-imm-tab]'))) { immId = n.dataset.immTab; renderImmersions(true); $('#imm-tab-' + immId).focus(); return; }
      if ((n = g('[data-imm-book]'))) { const id = n.dataset.immBook; prefill({ days: id === 'casa' ? '2' : '3', mood: immById(id).suggest }); return; }
      if ((n = g('[data-imm-go]'))) { immId = n.dataset.immGo; renderImmersions(true); go('inmersiones'); return; }
      if ((n = g('[data-prop-tab]'))) { propId = n.dataset.propTab; renderProps(); animatePanel('#propPanel'); $('#prop-tab-' + propId).focus(); return; }
      if ((n = g('[data-prop-book]'))) { prefill({ who: PROPS.find((x) => x.id === n.dataset.propBook).who }); return; }
    });
    [['#immTabs', '.imm__tab'], ['#propTabs', '[role=tab]']].forEach(([wrap, sel]) => {
      $(wrap).addEventListener('keydown', (e) => {
        const tabs = $$(sel, $(wrap)); const i = tabs.indexOf(document.activeElement); if (i < 0) return;
        let j = null; if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length; if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i + tabs.length - 1) % tabs.length;
        if (j !== null) { e.preventDefault(); tabs[j].click(); }
      });
    });
    // revelado
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }), { threshold: .02, rootMargin: '0px 0px 14% 0px' });
    $$('.reveal').forEach((n) => io.observe(n));
    $('#year').textContent = new Date().getFullYear();
  }

  /* ---------------- Vistas (cada opción de la barra es su propia sección) ---------------- */
  const viewFromHash = () => parseHash().v;
  const hashOf = (v) => (v === 'home' ? '#inicio' : '#' + v);
  const hasVT = typeof document.startViewTransition === 'function';
  if (hasVT) root.classList.add('has-vt');
  function showView(v, opts) {
    view = v; root.dataset.view = v; syncTitle(); if (S) S.pauseAll();
    const dlg = $('#detail'); if (dlg && dlg.open) dlg.close();
    closeMore();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('.site-header').classList.toggle('is-solid', v !== 'home' || window.scrollY > 60);
    syncActive(); syncFab(); renderTrip(); if (v === 'reservar') syncWizFromTrip();
    requestAnimationFrame(() => { updateJourney(); lightManifest(); updateRail(); });
    if (opts && opts.focus) {
      const h = v === 'home' ? $('#heroTitle') : $('main > section[data-view="' + v + '"] h2');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
  }
  function changeView(v, push) {
    if (v === view && !push) return;
    const run = () => { if (push && location.hash !== hashOf(v)) history.pushState(null, '', hashOf(v)); showView(v, { focus: true }); };
    if (hasVT && !reduced && !document.hidden && v !== view) { try { document.startViewTransition(run); return; } catch (e) { /* sigue sin transición */ } }
    run();
  }
  const go = (v) => changeView(v, true);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------------- Inicio ---------------- */
  const saved = store.get('en-lang');
  lang = saved || ((navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es');
  $$('[data-prerender]').forEach((n) => n.remove());   // contenido para buscadores: el JS dibuja el real
  if (CFG.hero) { const im = $('.hero__bg img'); if (im) { $$('.hero__bg source').forEach((x) => x.remove()); im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = BASE + 'assets/' + CFG.hero; } }   // portada cambiada desde /admin
  loadWiz(); applyStatic(); renderAll(); setupRail(); setupSearch(); setupWizard(); setupFaq(); setupDetail(); setupTrip(); setupEvents(); setupChrome(); setupParallax(); setupStats(); setupIntro();
  window.addEventListener('popstate', () => {
    const { v, d } = parseHash(); const dlg = $('#detail');
    if (!d && dlg.open) dlg.close();
    if (d) { if (v !== view) showView(v); whenReady(() => openDetail(d, { push: false })); } else if (v !== view) changeView(v, false);
  });
  showView(viewFromHash());
  { const { d } = parseHash(); if (d) whenReady(() => openDetail(d, { push: false })); }
})();
