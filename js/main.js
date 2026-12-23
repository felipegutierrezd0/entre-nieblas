/* Entre Nieblas — interacción del sitio (vanilla JS, sin dependencias) */
(function () {
  'use strict';

  const CFG = window.EN_CONFIG, T = window.EN_T, PROPS = window.EN_PROPS, CASAO = window.EN_CASAO;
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
  const BASE = root.dataset.base || '';   // las páginas prerenderizadas en subcarpetas lo fijan (p. ej. '../')

  /* ---------------- Estado ---------------- */
  let lang = 'es';
  let view = 'home';
  const VIEWS = ['casao', 'propuestas', 'comunidad', 'nosotros', 'reservar'];
  const OLD_VIEWS = { experiencias: 'casao', inmersiones: 'casao' };   // enlaces guardados de las secciones que ya no existen
  const wiz = { step: 1, max: 1, who: null, plan: null };

  const t = (k) => (T[lang] && T[lang][k]) || T.es[k] || k;
  // «Algo a la medida» no es una propuesta: es la opción libre del asistente
  const PLAN_IDS = () => PROPS.map((p) => p.id).concat('custom');
  const planName = (id) => { const p = PROPS.find((x) => x.id === id); return p ? p[lang].t : t('wiz.custom'); };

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
  // Título de la pestaña según la vista; igual al que prerenderiza tools/prerender.mjs
  const VIEW_TITLE = { propuestas: 'nav.prop', comunidad: 'nav.com', nosotros: 'nav.about', reservar: 'nav.book' };
  function syncTitle() {
    document.title = view === 'home' ? t('meta.title') : `${view === 'casao' ? CASAO[lang].title : t(VIEW_TITLE[view])} | Entre Nieblas`;
  }
  function setLang(l) { lang = l; store.set('en-lang', l); applyStatic(); renderAll(); }

  /* ---------------- La Ruta del Casao ---------------- */
  const fmtMin = (m) => { const h = Math.floor(m / 60), r = m % 60; return ((h ? h + ' h ' : '') + (r ? r + ' min' : (h ? '' : '0 min'))).trim(); };
  function renderCasao() {
    const c = CASAO[lang];
    if (CASAO.img && CASAO.img !== 'wide-b.jpg') $('.casao__bg').style.backgroundImage = `url("${BASE}assets/${CASAO.img.startsWith('uploads/') ? CASAO.img : 'img/' + CASAO.img.replace(/\.\w+$/, '') + '-1600.webp'}")`;
    $('#casaoTitle').textContent = c.title; $('#casaoSub').textContent = c.sub;
    $('#casaoTypes').innerHTML = c.types.map((x) => `<li>${x}</li>`).join('');
    $('#casaoIntro').innerHTML = `<p class="casao__lead">${c.desc[0]}</p><div class="casao__cols">${c.desc.slice(1).map((x) => `<p>${x}</p>`).join('')}</div>`;
    $('#casaoSide').innerHTML = `<dl class="facts">
        <dt>${t('casao.facts.mod')}</dt><dd>${c.mod}</dd>
        <dt>${t('casao.facts.dur')}</dt><dd>${c.dur}</dd>
        <dt>${t('casao.facts.loc')}</dt><dd>${c.loc}</dd></dl>
      <div class="clock" aria-live="off"><p class="clock__t" id="casaoClock"></p><div class="clock__bar"><i id="casaoClockBar"></i></div><small>${t('casao.clock.of')}</small></div>
      <div class="casao__actions"><button class="btn btn--light" type="button" data-casao-book>${t('casao.book')}</button></div>`;
    $('#casaoStops').innerHTML = `<i class="stops__fill" aria-hidden="true"></i><i class="stops__marker" aria-hidden="true"></i>` + c.stops.map((st, i) => { const before = c.stops.slice(0, i).reduce((a, x) => a + x.mid, 0); return `<li class="stop" data-mid="${st.mid}">
        <span class="stop__dot" aria-hidden="true">${i + 1}</span>
        <div class="stop__card">${S ? S.stopMedia(st.t) : ''}<span class="stop__dur">${st.dur}</span><span class="stop__at">${i ? t('casao.at').replace('{t}', fmtMin(before)) : t('casao.start')}</span><h4>${st.t}</h4><p class="stop__who">${st.who}</p><p>${st.d}</p></div></li>`; }).join('') +
      `<li class="stop stop--end"><span class="stop__dot" aria-hidden="true">✓</span><div class="stop__card stop__card--end"><p>${c.transit}</p><h4>${c.total}</h4></div></li>`;
    $('#casaoProviders').innerHTML = c.providers.map((p) => `<li><b>${p.n}</b><span>${p.s}</span>${p.c ? `<a href="tel:+57${p.c.replace(/\s/g, '')}">${t('casao.tel')} ${p.c}</a>` : ''}</li>`).join('');
    $('#casaoOperator').textContent = c.operator; $('#casaoNote').textContent = c.note;
    if (S) S.mount($('#casaoStops'));
    updateJourney();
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

  /* ---------------- Inicio: las paradas de la ruta ---------------- */
  function renderRouteLine() {
    $('#routeLine').innerHTML = CASAO[lang].stops.map((s, i) => `<li><span aria-hidden="true">${i + 1}</span><b>${s.t}</b><small>${s.who}</small></li>`).join('');
  }

  /* ---------------- Propuestas ---------------- */
  const WHO = ['solo', 'pareja', 'familia', 'amigos', 'empresa', 'educativo'];
  function renderProps() {
    $('#plans').innerHTML = PROPS.map((p) => {
      const c = p[lang];
      return `<article class="plan">${S && p.foto ? S.html(p.foto, { cls: 'claro--io claro--dark claro--plan', sizes: '(max-width: 900px) 90vw, 360px' }) : ''}
        <p class="plan__tag">${c.tag}</p><h3>${c.t}</h3><p>${c.d}</p><ul class="bul">${c.li.map((x) => `<li>${x}</li>`).join('')}</ul>
        <div class="plan__actions"><button class="btn btn--light" type="button" data-prop-book="${p.id}">${t('prop.cta')}</button>${p.id === 'casao' ? `<a class="btn btn--text" href="#casao">${t('prop.route')}</a>` : ''}</div></article>`;
    }).join('');
    if (S) S.mount($('#plans'));
    $('#whoRow').innerHTML = WHO.map((w) => `<button type="button" data-who="${w}">${t('who.' + w)}</button>`).join('');
  }

  /* ---------------- Comunidad, FAQ ---------------- */
  function renderStatic() {
    $('#commitList').innerHTML = window.EN_COMMIT[lang].map((x) => `<li>${x}</li>`).join('');
    $('#valuesGrid').innerHTML = window.EN_VALUES[lang].map((v, i) => `<div class="value"><small>${String(i + 1).padStart(2, '0')}</small><h4>${v[0]}</h4><p>${v[1]}</p></div>`).join('');
    $('#faq').innerHTML = `<h3>${t('faq.title')}</h3><div class="acc">` + window.EN_FAQ[lang].map((f, i) => `<div class="acc__item"><h4 class="acc__h"><button type="button" class="acc__btn" id="faq-b${i}" aria-expanded="false" aria-controls="faq-p${i}"><span>${f[0]}</span><i aria-hidden="true"></i></button></h4><div class="acc__panel" id="faq-p${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${f[1]}</p></div></div></div>`).join('') + '</div>';
  }

  function parseHash() {
    const v = location.hash.slice(1).split('/')[0];
    if (!v && root.dataset.staticView) return root.dataset.staticView;   // página prerenderizada sin #hash
    return VIEWS.includes(v) ? v : OLD_VIEWS[v] || 'home';
  }

  /* ---------------- Asistente "Arma tu viaje" (4 preguntas + resumen) ---------------- */
  const STEPS = 4, WKEY = 'en-wiz';
  const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const validContact = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^\d{7,15}$/.test(v.replace(/[\s\-()+.]/g, ''));
  const FIELD_OK = { name: (v) => !!v.trim(), contact: (v) => validContact(v.trim()), date: (v) => !v || v >= todayStr(), people: (v) => +v >= 1 && +v <= 200 };
  // Se guarda lo que no es personal (respuestas, personas, fecha); nunca nombre, contacto ni mensaje
  function saveWiz() {
    const f = $('#wizForm').elements;
    store.set(WKEY, JSON.stringify({ who: wiz.who, plan: wiz.plan, max: Math.min(wiz.max, 3), step: Math.min(wiz.step, 3), people: f.people.value, date: f.date.value }));
  }
  function loadWiz() {
    try {
      const d = JSON.parse(store.get(WKEY) || 'null'); if (!d) return; const f = $('#wizForm').elements;
      wiz.who = WHO.includes(d.who) ? d.who : null; wiz.plan = PLAN_IDS().includes(d.plan) ? d.plan : null;
      wiz.max = Math.min(3, Math.max(1, d.max | 0)); wiz.step = Math.min(wiz.max, Math.max(1, d.step | 0));
      if (+d.people >= 1 && +d.people <= 200) f.people.value = d.people;
      if (d.date && d.date >= todayStr()) f.date.value = d.date;
    } catch (e) { /* datos guardados inválidos: se ignoran */ }
  }
  function renderWizOptions() {
    $('#optsWho').innerHTML = WHO.map((w) => `<label class="opt"><input type="radio" name="who" value="${w}" ${wiz.who === w ? 'checked' : ''}><span>${t('who.' + w)}</span></label>`).join('');
    $('#optsPlan').innerHTML = PLAN_IDS().map((id) => { const p = PROPS.find((x) => x.id === id); return `<label class="opt"><input type="radio" name="plan" value="${id}" ${wiz.plan === id ? 'checked' : ''}><span>${planName(id)}<small>${p ? p[lang].tag : t('wiz.custom.d')}</small></span></label>`; }).join('');
  }
  function collect() {
    const f = $('#wizForm'); if (!f.elements.who) return;
    wiz.who = f.elements.who.value || null; wiz.plan = f.elements.plan.value || null;
  }
  const stepBad = (n) => (n === 1 ? !wiz.who : n === 2 ? !wiz.plan : n === 3 ? Object.keys(FIELD_OK).some((k) => !FIELD_OK[k]($('#wizForm').elements[k].value)) : false);
  const firstBad = () => { for (let i = 1; i <= 3; i++) if (stepBad(i)) return i; return 0; };
  function renderWizProgress() {
    const n = wiz.step;
    $('#wizProgress').innerHTML = [1, 2, 3, 4].map((i) => `<li><button type="button" data-wstep="${i}" class="${i < n ? 'is-done' : ''}${i === n ? ' is-current' : ''}" ${i > wiz.max ? 'disabled' : ''} ${i === n ? 'aria-current="step"' : ''} aria-label="${t('wiz.step').replace('{n}', i).replace('{t}', STEPS)}: ${t('wiz.s' + i)}"><span>${t('wiz.s' + i)}</span></button></li>`).join('');
    $('#wizStep').textContent = t('wiz.step').replace('{n}', n).replace('{t}', STEPS) + ' · ' + t('wiz.s' + n);
    $('#wizReset').hidden = !(wiz.who || wiz.plan || wiz.max > 1);
  }
  function showStep(n, focus) {
    if (n === 4) { collect(); const bad = firstBad(); if (bad) n = bad; }
    wiz.step = n; wiz.max = Math.max(wiz.max, n);
    const res = n === 4; $('#result').hidden = !res; $('#wizForm').hidden = res;
    $$('.step').forEach((st) => { st.hidden = +st.dataset.step !== n; st.classList.remove('is-invalid'); });
    $('#wizBack').hidden = n === 1; $('#wizNext').textContent = t(n === 3 ? 'wiz.finish' : 'wiz.next');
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
    if (n < 3) { collect(); const ok = !stepBad(n); step.classList.toggle('is-invalid', !ok); return ok; }
    let first = null; Object.keys(FIELD_OK).forEach((k) => { if (!validateField(k, true) && !first) first = f.elements[k]; });
    if (first) { first.focus(); return false; } return true;
  }
  const dateText = (f) => (f.date.value ? new Date(f.date.value + 'T12:00').toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { dateStyle: 'long' }) : t('msg.nodate'));
  function buildMessage() {
    const f = $('#wizForm').elements; const notes = f.msg.value.trim() ? t('msg.notes').replace('{msg}', f.msg.value.trim()) : '';
    return t('msg.body').replace('{name}', f.name.value.trim()).replace('{who}', t('who.' + wiz.who)).replace('{people}', f.people.value)
      .replace('{date}', dateText(f))
      .replace('{plan}', planName(wiz.plan)).replace('{notes}', notes).replace('{contact}', f.contact.value.trim());
  }
  // Paso 5: resumen tipo tarjeta con el mensaje ya armado (editable) para revisar antes de enviar
  function renderResult() {
    const f = $('#wizForm').elements; const r = $('#result');
    const edit = (n) => `<button type="button" class="linkbtn" data-wstep="${n}">${t('res.change')}</button>`;
    r.innerHTML = `<h3>${t('res.review')}</h3>
      <dl class="summary"><dt>${t('res.who')}</dt><dd>${t('who.' + wiz.who)} · ${f.people.value} ${t('people')}${edit(1)}</dd>
        <dt>${t('res.plan')}</dt><dd>${planName(wiz.plan)}${edit(2)}</dd>
        <dt>${t('res.when')}</dt><dd>${dateText(f)}${edit(3)}</dd>
        <dt>${t('res.contact')}</dt><dd></dd></dl>
      <label class="msg__l" for="resMsg">${t('res.msg')}</label><textarea id="resMsg" rows="6"></textarea>
      <div class="result__actions"><button type="button" class="btn btn--accent" id="resSend">${t('res.send')}</button><button type="button" class="btn" id="resPay">${t('res.pay')}</button><button type="button" class="btn" id="resCopy">${t('res.copy')}</button><button type="button" class="btn btn--text" id="resBack">${t('wiz.back')}</button></div>
      <div class="result__demo" id="resDemo" hidden></div>`;
    const dd = $$('.summary dd', r)[3]; dd.textContent = `${f.name.value.trim()} · ${f.contact.value.trim()}`; dd.insertAdjacentHTML('beforeend', edit(3));
    const box = $('#resMsg'); box.value = buildMessage();
    const copy = (txt) => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject());
    $('#resPay').addEventListener('click', () => $('#pay').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }));
    $('#resSend').addEventListener('click', () => {
      const txt = box.value.trim();
      sendRequest(f, txt);
      if (CFG.whatsapp) { window.open(waUrl(txt), '_blank', 'noopener'); return; }
      const d = $('#resDemo'); d.hidden = false; d.textContent = t('res.demo2'); copy(txt).catch(() => {});
      console.info('[Entre Nieblas] Configura EN_CONFIG.whatsapp en js/i18n.js');
    });
    $('#resCopy').addEventListener('click', (e) => { copy(box.value).then(() => { e.target.textContent = t('res.copied'); }).catch(() => {}); });
    $('#resBack').addEventListener('click', () => showStep(3, true));
  }
  // Avisa al panel /admin (si el servidor lo tiene); en un hosting estático falla en silencio y el envío por WhatsApp sigue igual.
  function sendRequest(f, text) {
    try {
      fetch(BASE + 'api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ name: f.name.value.trim(), contact: f.contact.value.trim(), date: f.date.value, people: +f.people.value || 0, who: wiz.who, days: '', mood: [], notes: f.msg.value.trim(), text, trip: [wiz.plan], lang, website: '' }) }).catch(() => {});
    } catch (e) { /* ignorar */ }
  }
  function resetWiz() {
    const f = $('#wizForm'); wiz.who = null; wiz.plan = null; wiz.max = 1; wiz.step = 1;
    ['name', 'contact', 'msg', 'date'].forEach((k) => { f.elements[k].value = ''; }); f.elements.people.value = 2;
    $$('.field', f).forEach((fl) => fl.classList.remove('is-invalid', 'is-valid'));
    store.set(WKEY, ''); renderWizOptions(); showStep(1, true);
  }
  function setupWizard() {
    const form = $('#wizForm'); const d = $('#f-date'); d.min = todayStr();
    form.addEventListener('submit', (e) => { e.preventDefault(); if (!validateStep(wiz.step)) return; collect(); if (wiz.step < 3) showStep(wiz.step + 1, true); else showStep(4, true); });
    form.addEventListener('change', (e) => { if (['who', 'plan'].includes(e.target.name)) { const s = e.target.closest('.step'); if (s) s.classList.remove('is-invalid'); collect(); saveWiz(); } });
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
    if (opts.plan) wiz.plan = opts.plan;
    renderWizOptions();
    const step = !wiz.who ? 1 : !wiz.plan ? 2 : 3;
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
    const pw = $('#payWa'); if (pw) { if (CFG.whatsapp) { pw.href = waUrl(t('pay.msg')); pw.target = '_blank'; pw.rel = 'noopener'; } else { pw.hidden = true; } }
    const pc = $('#payCopy'); if (pc && !pc.dataset.on) { pc.dataset.on = '1'; pc.addEventListener('click', () => { const k = $('#payKey').textContent.trim(); (navigator.clipboard ? navigator.clipboard.writeText(k) : Promise.reject()).catch(() => {}); pc.textContent = t('pay.copied'); setTimeout(() => { pc.textContent = t('pay.copy'); }, 1800); }); }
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
    const rows = [{ n: CASAO[lang].stops.length, l: t('stat.stops') }, { n: CASAO[lang].providers.length - 1, l: t('stat.prov') }, { n: PROPS.length, l: t('stat.plans') }]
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
    renderGreeting(); renderStats(); renderRouteLine(); renderCasao(); renderProps(); renderStatic(); renderWizOptions();
    showStep(wiz.step); setupLinks(); splitManifest();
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
      layers = [makeLayer(97, 22, .30, .56, 2.2, .70, .010), makeLayer(311, 34, .10, .26, 3.4, .52, -.017), makeLayer(523, 18, .38, .64, 2.8, .52, .006), makeLayer(719, 26, .08, .18, 4.2, .42, .022)];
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
  const intro = $('#intro');
  let introDone = !root.classList.contains('has-intro'), leaving = false, introRaf = 0, fogStarted = false;
  const pageEls = () => $$('.site-header, main, .footer');
  const readyQ = []; function whenReady(cb) { if (introDone) cb(); else readyQ.push(cb); }
  function startFog() { if (fogStarted) return; fogStarted = true; (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(() => setupFog()); }
  function leaveIntro() {
    if (leaving || introDone) return; leaving = true; cancelAnimationFrame(introRaf);
    intro.classList.add('is-leaving'); root.classList.add('intro-over', 'hero-in');
    pageEls().forEach((n) => n.removeAttribute('inert'));
    setTimeout(() => { intro.classList.add('is-done'); introDone = true; leaving = false; readyQ.splice(0).forEach((f) => f()); }, 420);
    setTimeout(startFog, 300);
  }
  /* La ventana: las hojas se abren, la cámara se acerca y la atraviesa; detrás ya está la portada de verdad. */
  function startIntro() {
    introDone = false; leaving = false; intro.classList.remove('is-leaving', 'is-done');
    root.classList.remove('intro-over', 'hero-in'); root.classList.add('has-intro');
    pageEls().forEach((n) => n.setAttribute('inert', '')); window.scrollTo(0, 0);
    const set = (o, z) => { intro.style.setProperty('--o', o.toFixed(4)); intro.style.setProperty('--z', z.toFixed(4)); };
    set(0, 1);
    $$('.intro__mist i', intro).forEach((i) => { i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; });
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const inOut = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const T = 2300; let t0 = 0, heroed = false;
    const step = (now) => {
      if (!t0) t0 = now; const t = clamp((now - t0) / T);
      set(inOut(clamp((t - .12) / .42)), 1 + 3.8 * Math.pow(clamp((t - .56) / .44), 2.4));
      if (!heroed && t > .7) { heroed = true; root.classList.add('hero-in'); }
      if (t < 1) introRaf = requestAnimationFrame(step); else leaveIntro();
    };
    // se espera un instante a que la foto de portada esté lista, para que la animación no se entrecorte
    const img = $('.hero__bg img'); const ready = img && img.decode ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
    ready.then(() => { if (!leaving && !introDone) introRaf = requestAnimationFrame(step); });
    $('#introSkip').focus({ preventScroll: true });
  }
  function setupIntro() {
    const portrait = () => window.matchMedia && matchMedia('(orientation: portrait)').matches;
    intro.addEventListener('click', leaveIntro); $('#introSkip').addEventListener('click', leaveIntro);
    document.addEventListener('keydown', (e) => { if (!introDone && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); leaveIntro(); } });
    $('#replayIntro').addEventListener('click', startIntro);
    if (introDone) { root.classList.add('hero-in'); setTimeout(startFog, 400); } else if (reduced) { root.classList.add('hero-in'); leaveIntro(); } else startIntro();
  }

  /* ---------------- Menú, cabecera ---------------- */
  function setActive(key) {
    const href = key ? '#' + (key === 'home' ? 'inicio' : key) : null;
    $$('.nav > a, .nav__dropdown a, .menu__nav a').forEach((a) => { const on = a.getAttribute('href') === href; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function syncActive() { setActive(view === 'home' ? (window.scrollY < $('#inicio').offsetHeight * 0.85 ? 'home' : null) : view); }
  function syncFab() {
    const fab = $('#waFab'); if (!fab) return; const y = window.scrollY;
    const show = view === 'reservar' ? false : view === 'home' ? y > $('#inicio').offsetHeight * 0.7 : y > 280;
    fab.classList.toggle('is-hidden', !show || root.classList.contains('menu-open'));
  }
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
        if (VIEWS.includes(id) || id === 'inicio') { e.preventDefault(); if (root.classList.contains('menu-open')) { root.classList.remove('menu-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); $$('main, .footer').forEach((x) => x.removeAttribute('inert')); } go(id === 'inicio' ? 'home' : id); return; }
      }
      if (g('[data-casao-book]')) { prefill({ plan: 'casao' }); return; }
      if ((n = g('[data-prop-book]'))) { prefill({ plan: n.dataset.propBook }); return; }
      if ((n = g('[data-who]'))) { prefill({ who: n.dataset.who }); return; }
    });
    // revelado
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }), { threshold: .02, rootMargin: '0px 0px 14% 0px' });
    $$('.reveal').forEach((n) => io.observe(n));
    $('#year').textContent = new Date().getFullYear();
  }

  /* ---------------- Vistas (cada opción de la barra es su propia sección) ---------------- */
  const hashOf = (v) => (v === 'home' ? '#inicio' : '#' + v);
  const hasVT = typeof document.startViewTransition === 'function';
  if (hasVT) root.classList.add('has-vt');
  function showView(v, opts) {
    view = v; root.dataset.view = v; syncTitle(); if (S) S.pauseAll();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('.site-header').classList.toggle('is-solid', v !== 'home' || window.scrollY > 60);
    syncActive(); syncFab();
    requestAnimationFrame(() => { updateJourney(); lightManifest(); });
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
  loadWiz(); applyStatic(); renderAll(); setupWizard(); setupFaq(); setupEvents(); setupChrome(); setupParallax(); setupStats(); setupIntro();
  window.addEventListener('popstate', () => { const v = parseHash(); if (v !== view) changeView(v, false); });
  showView(parseHash());
})();
