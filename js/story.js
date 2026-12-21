/* Entre Nieblas — fotos y videos reales: «Claros» (vanilla JS, sin dependencias)
 *
 * Un claro es el hueco que se abre en la niebla: cada foto es una ventana con marco y alféizar, velada por dos postigos
 * de niebla que se abren al llegar a ella (con el scroll, o por IntersectionObserver si el navegador no soporta
 * animation-timeline). Los datos (tamaños, recortes, pies y alt ES/EN) están en window.EN_STORY (js/i18n.js).
 * js/main.js usa window.ENStory en los puntos donde van las fotos; este archivo también arma los videos de «Nosotros». */
(function () {
  'use strict';
  const D = window.EN_STORY; if (!D) { window.ENStory = null; return; }
  const root = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SD = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) && !reduced;
  const BASE = root.dataset.base || '';
  const L = () => (root.lang === 'en' ? 'en' : 'es');
  const t = (k) => { const T = window.EN_T; return (T[L()] && T[L()][k]) || T.es[k] || ''; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const slot = (k) => (D.slots || {})[k] || '';   // qué foto va en cada lugar (se cambia desde /admin)
  root.classList.add('js-claros');

  /* ---------- foto en su ventana ---------- */
  function html(name, o) {
    const p = D.photos[name]; if (!p) return ''; o = o || {}; const l = L();
    const base = `${BASE}assets/img/story/${name}-`;   // las fotos subidas desde el panel (p.up) tienen una sola medida
    const set = p.up ? '' : p.s.map((w) => `${base}${w}.webp ${w}w`).join(', '); const src = p.up ? `${BASE}assets/${p.up}` : `${base}${p.s[Math.min(1, p.s.length - 1)]}.webp`;
    const style = `--ar:${p.ar};--pos:${p.pos};--zoom:${p.zoom};${p.origin ? `--origin:${p.origin};` : ''}--tone:${p.c};${p.lq ? `--lq:url(${p.lq})` : ''}`;
    return `<figure class="claro${p.arch ? ' claro--arch' : ''}${o.cls ? ' ' + o.cls : ''}" data-m="${name}" style="${style}"><div class="claro__frame"><div class="claro__pane">`
      + `<img src="${src}"${set ? ` srcset="${set}" sizes="${o.sizes || '(max-width: 700px) 70vw, 340px'}"` : ''} alt="${esc(p.alt[l])}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async">`
      + `<i class="claro__fog claro__fog--l" aria-hidden="true"></i><i class="claro__fog claro__fog--r" aria-hidden="true"></i></div></div></figure>`;
  }
  const node = (name, o) => { const tp = document.createElement('template'); tp.innerHTML = html(name, o); return tp.content.firstElementChild || document.createComment(''); };

  // Abre por IntersectionObserver los claros que no usan el scroll del navegador (o si este no lo soporta)
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-open'); io.unobserve(x.target); } }), { threshold: 0.3 });
  function mount(scope) {
    $$('.claro:not([data-b])', scope).forEach((f) => {
      f.dataset.b = '1'; const img = $('img', f);
      const ok = () => f.classList.add('is-loaded');
      if (img.complete && img.naturalWidth) ok(); else { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true }); }
      if (reduced) { f.classList.add('is-open'); return; }
      if (f.classList.contains('claro--tie')) return;                 // lo abre quien la contiene (parada del Casao, mirilla…)
      if (SD && !f.classList.contains('claro--io')) f.classList.add('claro--sd');   // la niebla sigue al scroll; el observer solo aporta .is-open (pie)
      io.observe(f);
    });
  }
  function hydrate() {
    $$('[data-slot]').forEach((el) => { const tp = document.createElement('template'); tp.innerHTML = html(slot(el.dataset.slot), { cls: el.dataset.cls, sizes: el.dataset.sizes }); if (tp.content.firstElementChild) el.replaceWith(tp.content.firstElementChild); else el.remove(); });
    mount(document);
  }
  function refresh() {   // al cambiar de idioma: alt y pies
    const l = L();
    $$('.claro[data-m]').forEach((f) => {
      const p = D.photos[f.dataset.m]; if (!p) return; $('img', f).alt = p.alt[l];
    });
    players.forEach((p) => p.lang()); loops.forEach((l) => l.lang());
  }

  /* ---------- Home: mirilla del manifiesto (escritorio) y claros intercalados (móvil) ---------- */
  const MANI = [0, 1, 2].map((i) => 'manifest' + i);
  const manifestFig = (i) => html(slot(MANI[i]), { cls: `claro--inline claro--io ${i === 1 ? 'claro--l' : 'claro--r'}`, sizes: '(max-width: 700px) 66vw, 320px' });
  function buildMirilla() {
    const m = $('#mirilla'); if (!m) return;
    const figs = MANI.map((k) => html(slot(k), { cls: 'claro--m claro--tie', sizes: '320px' }));
    if (!figs.some(Boolean)) { m.remove(); return; }
    m.innerHTML = `<div class="mirilla__stack">${figs.join('')}</div>`; mount(m);
  }
  let cur = -1;
  function manifestProgress(p) {
    const m = $('#mirilla'); if (!m || !m.offsetParent) return;
    const i = Math.min(2, Math.max(0, Math.floor(p * 3))); if (i === cur) return; const prev = cur; cur = i;
    const figs = $$('.claro--m', m); const swap = () => figs.forEach((f, k) => f.toggleAttribute('data-on', k === i));
    if (prev < 0 || reduced) { swap(); return; }
    m.classList.add('is-closing'); setTimeout(() => { swap(); m.classList.remove('is-closing'); }, 330);
  }

  /* ---------- Ruta del Casao: una foto por parada (según lo que dice la parada) ---------- */
  const STOP = [[/parapente|paragl/i, 'stopParapente'], [/mirador|viewpoint/i, 'stopMiradores'], [/templo|church/i, 'stopTemplo']];
  const stopMedia = (title) => { const m = STOP.find((x) => x[0].test(title)); return m ? html(slot(m[1]), { cls: 'claro--tie claro--stop', sizes: '(max-width: 1020px) 90vw, 260px' }) : ''; };

  /* ---------- Experiencias: dos claros dentro del carril, con un poco de profundidad al deslizar ---------- */
  function railFigs() { return ['rail0', 'rail1', 'rail2'].map((k) => node(slot(k), { cls: 'claro--rail claro--io', sizes: '320px' })); }
  function railParallax(rail) {
    if (reduced) return; const rr = rail.getBoundingClientRect(); const mid = rr.left + rr.width / 2;
    $$('.claro--rail', rail).forEach((f) => { const r = f.getBoundingClientRect(); const x = Math.max(-1, Math.min(1, (r.left + r.width / 2 - mid) / (rr.width / 2 + r.width / 2))); f.style.setProperty('--dx', (-x * 26).toFixed(1) + 'px'); });
  }

  /* ---------- Videos: ventanas verticales con los controles en el alféizar ---------- */
  const players = []; let active = null;
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function player(d, row, list) {
    const i = list.indexOf(d);
    const fig = document.createElement('figure'); fig.className = 'vwin' + (d.w > d.h ? ' vwin--land' : ''); fig.dataset.id = d.id; fig.style.cssText = `--ar:${d.w}/${d.h};--tone:${d.c}`;
    fig.innerHTML = `<div class="claro__frame"><div class="claro__pane vwin__pane">
        <video preload="none" playsinline controls poster="${BASE}${d.poster}" width="${d.w}" height="${d.h}"><source src="${BASE}${d.src}" type="video/mp4"></video>
        <i class="claro__fog claro__fog--l" aria-hidden="true"></i><i class="claro__fog claro__fog--r" aria-hidden="true"></i>
        <button class="vwin__big" type="button" data-a="big"><span class="vwin__ring" aria-hidden="true"></span>${ICON.play}</button><span class="vwin__lbl hand" aria-hidden="true"></span>
        <div class="vwin__end" hidden><button type="button" class="vwin__pill" data-a="again"></button><button type="button" class="vwin__pill" data-a="next"></button></div>
        <p class="vwin__err" hidden></p>
      </div></div>
      <div class="vwin__sill" role="group"><button class="vwin__btn" type="button" data-a="play">${ICON.play}</button><input class="vwin__seek" type="range" min="0" max="1000" value="0" step="1"><span class="vwin__time">0:00 / ${d.dur}</span><button class="vwin__btn" type="button" data-a="mute">${ICON.vol}</button><button class="vwin__btn" type="button" data-a="full">${ICON.full}</button></div>
      <p class="vwin__lang"></p><span class="sr-only" role="status" aria-live="polite"></span>`;
    row.appendChild(fig);
    const v = $('video', fig); const big = $('.vwin__big', fig); const seek = $('.vwin__seek', fig); const live = $('[role=status]', fig); const end = $('.vwin__end', fig); const err = $('.vwin__err', fig);
    v.removeAttribute('controls'); fig.classList.add('is-ready');
    const say = (k) => { live.textContent = t(k); };
    const title = () => d.title[L()];
    const p = {
      el: fig, v, pause() { if (!v.paused) v.pause(); },
      lang() {
        $('.vwin__lbl', fig).textContent = `${t('story.watch')} · ${d.dur}`; fig.setAttribute('aria-label', title());
        big.setAttribute('aria-label', `${t('story.play')}: ${title()}, ${d.dur}`); $('[data-a=play]', fig).setAttribute('aria-label', v.paused ? t('story.play') : t('story.pause'));
        $('[data-a=mute]', fig).setAttribute('aria-label', v.muted ? t('story.unmute') : t('story.mute')); $('[data-a=full]', fig).setAttribute('aria-label', t('story.full'));
        seek.setAttribute('aria-label', t('story.seek')); $('[data-a=again]', fig).textContent = t('story.again'); $('[data-a=next]', fig).textContent = t('story.next');
        const lg = $('.vwin__lang', fig); lg.textContent = t('story.lang'); lg.hidden = !t('story.lang'); err.innerHTML = `${esc(t('story.err'))} <a href="${BASE}${d.src}">${esc(t('story.open'))}</a>`;
      }
    };
    players.push(p);
    const toggle = () => { if (v.paused) start(); else v.pause(); };
    function start() { players.forEach((o) => { if (o !== p) o.pause(); }); active = p; const r = fig.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 20) fig.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); fig.dataset.auto = ''; v.preload = 'auto'; err.hidden = true; const pr = v.play(); if (pr && pr.catch) pr.catch(() => { err.hidden = false; }); }
    const sync = () => { fig.classList.toggle('is-playing', !v.paused && !v.ended); $('[data-a=play]', fig).innerHTML = v.paused ? ICON.play : ICON.pause; $('[data-a=play]', fig).setAttribute('aria-label', v.paused ? t('story.play') : t('story.pause')); };
    v.addEventListener('play', () => { fig.classList.add('is-started'); fig.classList.remove('is-ended'); end.hidden = true; sync(); say('story.state.play'); });
    v.addEventListener('playing', () => fig.classList.remove('is-loading'));
    v.addEventListener('waiting', () => fig.classList.add('is-loading'));
    v.addEventListener('pause', () => { if (!v.ended) { sync(); say('story.state.pause'); } });
    v.addEventListener('ended', () => { fig.classList.add('is-ended'); fig.classList.remove('is-playing'); end.hidden = false; $('[data-a=next]', fig).hidden = i >= list.length - 1; sync(); say('story.state.end'); });
    v.addEventListener('error', () => { err.hidden = false; fig.classList.remove('is-loading'); });
    v.addEventListener('timeupdate', () => { const dur = v.duration || 0; seek.value = dur ? Math.round(v.currentTime / dur * 1000) : 0; seek.setAttribute('aria-valuetext', `${mmss(v.currentTime)} / ${mmss(dur)}`); $('.vwin__time', fig).textContent = `${mmss(v.currentTime)} / ${mmss(dur || 0)}`; });
    seek.addEventListener('input', () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
    big.addEventListener('click', () => { v.muted = false; fig.classList.add('is-loading'); start(); });
    $('.vwin__pane', fig).addEventListener('click', (e) => { if (e.target.closest('button, a, .vwin__end') || !fig.classList.contains('is-started')) return; toggle(); });
    fig.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'play') { v.muted = false; toggle(); }
      else if (a === 'mute') { v.muted = !v.muted; b.innerHTML = v.muted ? ICON.mute : ICON.vol; b.setAttribute('aria-label', v.muted ? t('story.unmute') : t('story.mute')); }
      else if (a === 'full') { if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
      else if (a === 'again') { v.currentTime = 0; start(); }
      else if (a === 'next') { const o = players.find((q) => q.el === fig.nextElementSibling); if (o) { o.el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center', inline: 'center' }); $('.vwin__big', o.el).focus({ preventScroll: true }); } }
    });
    fig.addEventListener('keydown', (e) => {   // Espacio y Enter ya los resuelven los botones; aquí k, m, f y las flechas
      if (e.target.matches('input')) return; const k = e.key.toLowerCase();
      if (k === 'k') { e.preventDefault(); toggle(); } else if (k === 'm') { e.preventDefault(); $('[data-a=mute]', fig).click(); } else if (k === 'f') { e.preventDefault(); $('[data-a=full]', fig).click(); }
      else if (k === 'arrowright' && fig.classList.contains('is-started')) { e.preventDefault(); v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); } else if (k === 'arrowleft' && fig.classList.contains('is-started')) { e.preventDefault(); v.currentTime = Math.max(0, v.currentTime - 5); }
    });
    ['pointerenter', 'focusin'].forEach((ev) => fig.addEventListener(ev, () => { if (v.preload === 'none') v.preload = 'metadata'; }, { once: true }));
    new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting && !v.paused && !document.fullscreenElement) v.pause(); }), { threshold: 0.35 }).observe(fig);
    p.lang(); sync();
  }
  const videosIn = (place) => (D.videos || []).filter((d) => (d.place || 'nosotros') === place);   // dónde se muestra cada video (se elige en /admin)
  function buildVideos() {
    [['nosotros', $('#vidRow')], ['experiencias', $('[data-vids=experiencias]')], ['comunidad', $('[data-vids=comunidad]')]].forEach(([place, row]) => {
      if (!row) return; const list = videosIn(place); list.forEach((d) => player(d, row, list));
    });
    if (!videosIn('nosotros').length) { const g = $('#aboutVids'); if (g) { g.closest('.about__grid').classList.add('about__grid--solo'); g.remove(); } }
    $$('[data-vids]').forEach((r) => { if (!r.children.length) r.remove(); });
    const tour = $('[data-band=experiencias]'); if (tour && !videosIn('experiencias').length) tour.remove();
    const fest = $('[data-band=comunidad]'); if (fest && !$('.vwin, .claro', fest)) fest.remove();
  }

  /* ---------- Inicio: «Así se vive La Merced» ---------- */
  const loops = [];   // videos cortos, en bucle y sin sonido; solo corren mientras se ven
  function loop(d) {
    const fig = document.createElement('figure'); fig.className = 'claro claro--loop claro--io is-loaded'; fig.dataset.b = '1'; fig.style.cssText = `--ar:${d.w}/${d.h};--tone:${d.c}`;
    fig.innerHTML = `<div class="claro__frame"><div class="claro__pane"><video muted loop playsinline preload="none" poster="${BASE}${d.poster}" width="${d.w}" height="${d.h}"><source src="${BASE}${d.src}" type="video/mp4"></video>
      <i class="claro__fog claro__fog--l" aria-hidden="true"></i><i class="claro__fog claro__fog--r" aria-hidden="true"></i><button type="button" class="loop__btn"></button></div></div>`;
    const v = $('video', fig); const b = $('button', fig); v.muted = true;
    const saver = !!(navigator.connection && navigator.connection.saveData);
    const l = { el: fig, v, seen: false, off: reduced || saver,   // off: en pausa por decisión del visitante (o por «reducir movimiento» y ahorro de datos)
      sync() { if (this.seen && !this.off && !document.hidden) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause(); },
      lang() { v.setAttribute('aria-label', d.title[L()]); b.setAttribute('aria-label', v.paused ? t('vive.play') : t('vive.pause')); },
      icon() { b.innerHTML = v.paused ? ICON.play : ICON.pause; this.lang(); } };
    v.addEventListener('play', () => l.icon()); v.addEventListener('pause', () => l.icon());
    b.addEventListener('click', () => { l.off = !v.paused; l.seen = true; l.sync(); });
    new IntersectionObserver((es) => es.forEach((x) => { l.seen = x.intersectionRatio >= 0.5; l.sync(); }), { threshold: [0, 0.5] }).observe(fig);
    if (reduced) fig.classList.add('is-open'); else io.observe(fig);
    l.icon(); loops.push(l); return fig;
  }
  function buildDesfile() {
    const box = $('#desfile'); if (!box) return;
    const items = (D.strip || []).filter((k) => D.photos[k]).map((k) => node(k, { cls: 'claro--io', sizes: '(max-width: 700px) 70vw, 320px' }));
    videosIn('franja').forEach((d, i) => items.splice(Math.min(items.length, 1 + i * 3), 0, loop(d)));
    if (!items.length) { box.closest('section').remove(); return; }
    items.forEach((el) => box.appendChild(el)); mount(box);

    // La franja avanza con la página hasta que el visitante la toma (arrastra, desliza, usa flechas o teclado)
    let manual = reduced;
    const take = () => { manual = true; box.classList.remove('is-auto'); };
    if (!manual) box.classList.add('is-auto');
    let tick = false;
    const follow = () => { tick = false; if (manual || !box.offsetParent) return; const r = box.getBoundingClientRect(); const p = (innerHeight - r.top) / (innerHeight + r.height); box.scrollLeft = Math.max(0, Math.min(1, (p - 0.15) / 0.7)) * (box.scrollWidth - box.clientWidth) * 0.7; };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(follow); } }, { passive: true });
    box.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) take(); }, { passive: true });
    box.addEventListener('touchstart', take, { passive: true }); box.addEventListener('keydown', take);
    let drag = null;   // arrastrar con el ratón
    box.addEventListener('pointerdown', (e) => { take(); if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return; drag = { x: e.clientX, l: box.scrollLeft }; box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); });
    box.addEventListener('pointermove', (e) => { if (drag) box.scrollLeft = drag.l - (e.clientX - drag.x); });
    ['pointerup', 'pointercancel'].forEach((ev) => box.addEventListener(ev, () => { drag = null; box.classList.remove('is-drag'); }));
    box.addEventListener('dragstart', (e) => e.preventDefault());
    const step = (dir) => { take(); box.scrollBy({ left: dir * Math.max(260, box.clientWidth * 0.6), behavior: reduced ? 'auto' : 'smooth' }); };
    $('#vivePrev').addEventListener('click', () => step(-1)); $('#viveNext').addEventListener('click', () => step(1));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) players.forEach((p) => p.pause()); loops.forEach((l) => l.sync()); });

  /* ---------- Cierre de la página: la ventana se abre sobre el pueblo ---------- */
  function setupCta() {
    const c = $('.cta'); if (!c) return;
    const img = $('#ctaImg'); const p = D.photos[slot('cta')];
    if (img && !p) { img.remove(); $$('.cta__bg .claro__fog').forEach((f) => f.remove()); }
    else if (img && slot('cta') !== 'pueblo-loma') {   // otra foto elegida en el panel
      const b = `${BASE}assets/img/story/${slot('cta')}-`; img.removeAttribute('srcset');
      if (p.up) img.src = `${BASE}assets/${p.up}`; else { img.srcset = p.s.map((w) => `${b}${w}.webp ${w}w`).join(', '); img.src = `${b}${p.s[Math.min(1, p.s.length - 1)]}.webp`; }
      img.style.objectPosition = p.pos;
    } if (reduced) { c.classList.add('is-open'); return; }
    new IntersectionObserver((es, o) => es.forEach((x) => { if (x.isIntersecting) { c.classList.add('is-open'); o.disconnect(); } }), { threshold: 0.25 }).observe(c);
  }

  buildMirilla(); hydrate(); buildVideos(); buildDesfile(); setupCta();
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['lang'] });
  window.ENStory = { html, node, mount, manifestFig, manifestProgress, stopMedia, railFigs, railParallax, pauseAll: () => players.forEach((p) => p.pause()), refresh };
})();
