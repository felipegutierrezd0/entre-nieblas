/* Panel Entre Nieblas — documentos (cotización, cuenta de cobro, cuenta de pago, itinerario): modelo, totales y diseño del papel */
(function () {
  'use strict';
  const A = window.A; const E = A.esc;

  /* ---------- tipos y estados ---------- */
  A.DOC = {
    cotizacion: { name: 'Cotización', plural: 'Cotizaciones', prefix: 'COT', route: 'cotizaciones', money: true, states: [['borrador', 'Borrador'], ['enviada', 'Enviada'], ['aceptada', 'Aceptada'], ['rechazada', 'Rechazada']] },
    cobro: { name: 'Cuenta de cobro', plural: 'Cuentas de cobro', prefix: 'CC', route: 'cobros', money: true, states: [['borrador', 'Borrador'], ['enviada', 'Enviada'], ['pagada', 'Pagada'], ['anulada', 'Anulada']] },
    pago: { name: 'Cuenta de pago', plural: 'Cuentas de pago', prefix: 'CP', route: 'pagos', money: true, states: [['borrador', 'Borrador'], ['programado', 'Programado'], ['pagado', 'Pagado'], ['anulado', 'Anulado']] },
    itinerario: { name: 'Itinerario', plural: 'Itinerarios', prefix: 'IT', route: 'itinerarios', money: false, states: [['borrador', 'Borrador'], ['confirmado', 'Confirmado'], ['realizado', 'Realizado'], ['cancelado', 'Cancelado']] }
  };
  A.DOC_ROUTE = Object.keys(A.DOC).reduce((o, k) => { o[A.DOC[k].route] = k; return o; }, {});
  A.stateLabel = (type, s) => { const f = A.DOC[type].states.find((x) => x[0] === s); return f ? f[1] : s; };
  A.stateTone = (s) => ({ aceptada: 'ok', pagada: 'ok', pagado: 'ok', confirmado: 'ok', realizado: 'ok', enviada: 'info', programado: 'info', rechazada: 'bad', anulada: 'bad', anulado: 'bad', cancelado: 'bad' }[s] || 'muted');

  /* ---------- valor en letras (pesos colombianos) ---------- */
  const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  function w999(n, ap) {   // 1..999; ap = apócope (un / veintiún) cuando va antes de un sustantivo
    if (n === 100) return 'cien';
    const c = Math.floor(n / 100); const r = n % 100; let s = c ? C[c] + (r ? ' ' : '') : '';
    if (r < 30) { if (r) s += ap && r === 1 ? 'un' : ap && r === 21 ? 'veintiún' : U[r]; }
    else { const u = r % 10; s += D[Math.floor(r / 10)] + (u ? ' y ' + (ap && u === 1 ? 'un' : U[u]) : ''); }
    return s;
  }
  function w999999(x, ap) {   // 1..999 999
    const th = Math.floor(x / 1000); const r = x % 1000;
    return [th ? (th === 1 ? 'mil' : w999(th, true) + ' mil') : '', r ? w999(r, ap) : ''].filter(Boolean).join(' ');
  }
  A.pesosEnLetras = function (n) {
    n = Math.round(+n || 0); if (n === 0) return 'CERO PESOS M/CTE'; if (n < 0) return 'MENOS ' + A.pesosEnLetras(-n);
    if (n >= 1e12) return '';
    const mill = Math.floor(n / 1e6); const rest = n % 1e6; const parts = [];
    if (mill) parts.push(mill === 1 ? 'un millón' : w999999(mill, true) + ' millones');
    if (rest) parts.push(w999999(rest, true));
    const noun = n === 1 ? 'peso' : (rest === 0 ? 'de pesos' : 'pesos');
    return (parts.join(' ') + ' ' + noun + ' M/CTE').toUpperCase();
  };

  /* ---------- totales ---------- */
  A.totals = function (d) {
    const items = d.items || []; const sub = items.reduce((a, i) => a + (+i.qty || 0) * (+i.price || 0), 0);
    const disc = Math.round(sub * (+d.discountPct || 0) / 100); const base = sub - disc;
    const iva = Math.round(base * (+d.ivaPct || 0) / 100); const rete = Math.round(base * (+d.retePct || 0) / 100);
    const total = base + iva - rete; const adv = +d.advance || 0;
    return { sub, disc, base, iva, rete, total, adv, due: total - adv };
  };

  /* ---------- etiquetas ES / EN ---------- */
  const L = {
    es: { cotizacion: 'COTIZACIÓN', cobro: 'CUENTA DE COBRO', pago: 'CUENTA DE PAGO', itinerario: 'ITINERARIO', no: 'No.', date: 'Fecha', client: 'Cliente', billTo: 'Cobrar a', payTo: 'Pagado a', payer: 'Pagador', id: 'Identificación', email: 'Correo', phone: 'Teléfono', address: 'Dirección', trip: 'Fecha del viaje', people: 'Personas', valid: 'Válida hasta', concept: 'Por concepto de', desc: 'Descripción', qty: 'Cant.', unit: 'Valor unitario', amount: 'Valor', sub: 'Subtotal', disc: 'Descuento', iva: 'IVA', rete: 'Retención', adv: 'Anticipo / abonos', total: 'Total', due: 'Saldo a pagar', net: 'Valor neto a pagar', words: 'Son', payInfo: 'Datos para el pago', bank: 'Banco', acctType: 'Tipo de cuenta', acctNo: 'Número', holder: 'Titular', dueDate: 'Fecha límite de pago', terms: 'Condiciones', notes: 'Observaciones', method: 'Medio de pago', payDate: 'Fecha de pago', ref: 'Referencia', cat: 'Tipo de servicio', made: 'Elaboró', approved: 'Aprobó', received: 'Recibí a satisfacción', sign: 'Firma', day: 'Día', inc: 'Incluye', exc: 'No incluye', recs: 'Recomendaciones', emerg: 'Contacto durante el viaje', dates: 'Fechas', group: 'Grupo', rnt: 'RNT', nit: 'NIT', page: 'Página' },
    en: { cotizacion: 'QUOTATION', cobro: 'PAYMENT REQUEST', pago: 'PAYMENT VOUCHER', itinerario: 'ITINERARY', no: 'No.', date: 'Date', client: 'Client', billTo: 'Bill to', payTo: 'Paid to', payer: 'Payer', id: 'ID', email: 'Email', phone: 'Phone', address: 'Address', trip: 'Trip date', people: 'Guests', valid: 'Valid until', concept: 'For', desc: 'Description', qty: 'Qty', unit: 'Unit price', amount: 'Amount', sub: 'Subtotal', disc: 'Discount', iva: 'VAT', rete: 'Withholding', adv: 'Advance / payments', total: 'Total', due: 'Balance due', net: 'Net amount paid', words: 'In words', payInfo: 'Payment details', bank: 'Bank', acctType: 'Account type', acctNo: 'Number', holder: 'Account holder', dueDate: 'Payment due date', terms: 'Terms', notes: 'Notes', method: 'Payment method', payDate: 'Payment date', ref: 'Reference', cat: 'Type of service', made: 'Prepared by', approved: 'Approved by', received: 'Received by', sign: 'Signature', day: 'Day', inc: 'Included', exc: 'Not included', recs: 'Recommendations', emerg: 'Contact during the trip', dates: 'Dates', group: 'Group', rnt: 'Tourism registry (RNT)', nit: 'Tax ID (NIT)', page: 'Page' }
  };
  A.labels = (lang) => L[lang === 'en' ? 'en' : 'es'];

  /* ---------- documentos nuevos ---------- */
  const emptyClient = () => ({ name: '', idType: 'CC', idNumber: '', email: '', phone: '', address: '' });
  A.newDoc = function (type, co) {
    co = co || {}; const df = co.defaults || {}; const terms = (co.terms || {})[type] || '';
    const d = { type, status: 'borrador', date: A.today(), lang: 'es', clientId: '', client: emptyClient(), title: '', notes: '', terms };
    if (type === 'cotizacion') Object.assign(d, { items: [{ desc: '', detail: '', qty: 1, price: 0 }], discountPct: 0, ivaPct: +df.ivaPct || 0, validUntil: A.addDays(A.today(), +df.validityDays || 15), tripDate: '', people: '' });
    if (type === 'cobro') Object.assign(d, { items: [{ desc: '', detail: '', qty: 1, price: 0 }], discountPct: 0, ivaPct: +df.ivaPct || 0, retePct: 0, advance: 0, dueDate: A.addDays(A.today(), 15), bankIdx: 0, from: '' });
    if (type === 'pago') Object.assign(d, { payee: { name: '', idType: 'CC', idNumber: '', email: '', phone: '', bank: '', acctType: 'Ahorros', acctNo: '' }, items: [{ desc: '', detail: '', qty: 1, price: 0 }], ivaPct: 0, retePct: 0, method: 'Transferencia', payDate: A.today(), reference: '', category: '' });
    if (type === 'itinerario') Object.assign(d, { subtitle: '', startDate: '', endDate: '', people: '', contactName: '', contactPhone: '', days: [{ title: '', date: '', items: [{ time: '', text: '' }] }], includes: [], excludes: [], recs: [], from: '' });
    return d;
  };

  /* ---------- papel (vista previa e impresión) ---------- */
  const pc = (n, lang) => String(+n || 0).replace('.', lang === 'en' ? '.' : ',');   // 3.5 -> 3,5
const nl = (s) => E(s).replace(/\n/g, '<br>');
  const row = (k, v) => (v ? `<div class="kv"><span>${E(k)}</span><b>${nl(v)}</b></div>` : '');
  function clientBlock(l, d, title) {
    const c = d.client || {};
    return `<div class="blk"><h3>${E(title || l.client)}</h3><p class="blk__n">${E(c.name) || '—'}</p>${row(l.id, [c.idType, c.idNumber].filter(Boolean).join(' '))}${row(l.email, c.email)}${row(l.phone, c.phone)}${row(l.address, c.address)}</div>`;
  }
  function itemsTable(l, d) {
    const rows = (d.items || []).filter((i) => i.desc || +i.price).map((i) => `<tr><td><b>${E(i.desc)}</b>${i.detail ? `<small>${nl(i.detail)}</small>` : ''}</td><td class="r">${E(+i.qty || 0)}</td><td class="r">${A.cop(i.price)}</td><td class="r">${A.cop((+i.qty || 0) * (+i.price || 0))}</td></tr>`).join('');
    return `<table class="tbl"><thead><tr><th>${l.desc}</th><th class="r">${l.qty}</th><th class="r">${l.unit}</th><th class="r">${l.amount}</th></tr></thead><tbody>${rows || `<tr><td colspan="4" class="empty">—</td></tr>`}</tbody></table>`;
  }
  function totalsBlock(l, d, o) {
    const t = A.totals(d); o = o || {};
    const r = (k, v, cls) => `<tr class="${cls || ''}"><th>${k}</th><td>${v}</td></tr>`;
    return `<table class="tot">${(t.disc || t.iva || t.rete || t.adv) ? r(l.sub, A.cop(t.sub)) : ''}${t.disc ? r(`${l.disc} (${pc(d.discountPct, d.lang)}%)`, '− ' + A.cop(t.disc)) : ''}${t.iva ? r(`${l.iva} (${pc(d.ivaPct, d.lang)}%)`, A.cop(t.iva)) : ''}${t.rete ? r(`${l.rete} (${pc(d.retePct, d.lang)}%)`, '− ' + A.cop(t.rete)) : ''}${r(o.totalLabel || l.total, A.cop(t.total), 'tot__main')}${t.adv ? r(l.adv, '− ' + A.cop(t.adv)) + r(l.due, A.cop(t.due), 'tot__main') : ''}</table>`;
  }
  const signBlock = (co, l, role) => `<div class="signs signs--1"><div class="sign">${co.signature ? `<img src="${E(co.signature)}" alt="">` : '<span class="sign__sp"></span>'}<hr><b>${E(co.signer || co.legalRep || co.name)}</b><small>${E(role || co.signerRole || '')}${co.legalRepId && !co.signerRole ? ' · ' + E(co.legalRepId) : ''}</small></div></div>`;
  const termsBlock = (l, d) => (d.terms ? `<div class="note"><h3>${l.terms}</h3><p>${nl(d.terms)}</p></div>` : '');
  const notesBlock = (l, d) => (d.notes ? `<div class="note"><h3>${l.notes}</h3><p>${nl(d.notes)}</p></div>` : '');

  const bodies = {
    cotizacion(co, l, d) {
      return `<div class="cols">${clientBlock(l, d)}<div class="blk"><h3>${l.trip}</h3>${row(l.trip, d.tripDate ? A.date(d.tripDate, d.lang) : '')}${row(l.people, d.people)}${row(l.valid, d.validUntil ? A.date(d.validUntil, d.lang) : '')}</div></div>
        ${d.title ? `<h2 class="ttl">${E(d.title)}</h2>` : ''}${itemsTable(l, d)}${totalsBlock(l, d)}${notesBlock(l, d)}${termsBlock(l, d)}${signBlock(co, l)}`;
    },
    cobro(co, l, d) {
      const t = A.totals(d); const bank = (co.banks || [])[+d.bankIdx || 0];
      return `<div class="cols">${clientBlock(l, d, l.billTo)}<div class="blk"><h3>${l.dueDate}</h3><p class="blk__n">${d.dueDate ? A.date(d.dueDate, d.lang) : '—'}</p></div></div>
        <h2 class="ttl">${d.title ? E(d.title) : l.concept}</h2>${itemsTable(l, d)}${totalsBlock(l, d, { totalLabel: l.total })}
        ${d.lang === 'es' ? `<p class="words"><b>${l.words}:</b> ${E(A.pesosEnLetras(t.adv ? t.due : t.total))}</p>` : ''}
        ${bank ? `<div class="bank"><h3>${l.payInfo}</h3><div class="bank__g">${row(l.bank, bank.bank)}${row(l.acctType, bank.type)}${row(l.acctNo, bank.number)}${row(l.holder, [bank.holder, bank.holderId].filter(Boolean).join(' · '))}</div></div>` : ''}
        ${notesBlock(l, d)}${termsBlock(l, d)}${co.regime ? `<p class="small">${E(co.regime)}</p>` : ''}${signBlock(co, l)}`;
    },
    pago(co, l, d) {
      const p = d.payee || {}; const t = A.totals(d);
      return `<div class="cols"><div class="blk"><h3>${l.payTo}</h3><p class="blk__n">${E(p.name) || '—'}</p>${row(l.id, [p.idType, p.idNumber].filter(Boolean).join(' '))}${row(l.email, p.email)}${row(l.phone, p.phone)}${row(l.bank, [p.bank, p.acctType, p.acctNo].filter(Boolean).join(' · '))}</div>
        <div class="blk"><h3>${l.payInfo}</h3>${row(l.method, d.method)}${row(l.payDate, d.payDate ? A.date(d.payDate, d.lang) : '')}${row(l.ref, d.reference)}${row(l.cat, d.category)}</div></div>
        <h2 class="ttl">${d.title ? E(d.title) : l.concept}</h2>${itemsTable(l, d)}${totalsBlock(l, d, { totalLabel: l.net })}
        ${d.lang === 'es' ? `<p class="words"><b>${l.words}:</b> ${E(A.pesosEnLetras(t.total))}</p>` : ''}${notesBlock(l, d)}${termsBlock(l, d)}
        <div class="signs"><div class="sign"><span class="sign__sp"></span><hr><b>${l.made}</b></div><div class="sign"><span class="sign__sp"></span><hr><b>${l.approved}</b></div><div class="sign"><span class="sign__sp"></span><hr><b>${l.received}</b><small>${E(p.name)}${p.idNumber ? ' · ' + E(p.idNumber) : ''}</small></div></div>`;
    },
    itinerario(co, l, d) {
      const range = d.startDate ? (d.endDate && d.endDate !== d.startDate ? A.date(d.startDate, d.lang) + ' – ' + A.date(d.endDate, d.lang) : A.date(d.startDate, d.lang)) : '';
      const list = (h, a) => (a && a.filter(Boolean).length ? `<div class="blk"><h3>${h}</h3><ul class="ul">${a.filter(Boolean).map((x) => `<li>${E(x)}</li>`).join('')}</ul></div>` : '');
      return `<h2 class="ttl ttl--big">${E(d.title) || '—'}</h2>${d.subtitle ? `<p class="sub">${E(d.subtitle)}</p>` : ''}
        <div class="cols cols--3"><div class="blk"><h3>${l.group}</h3><p class="blk__n">${E((d.client || {}).name) || '—'}</p>${row(l.people, d.people)}</div><div class="blk"><h3>${l.dates}</h3><p class="blk__n">${E(range) || '—'}</p></div><div class="blk"><h3>${l.emerg}</h3><p class="blk__n">${E(d.contactName) || '—'}</p>${row(l.phone, d.contactPhone)}</div></div>
        ${(d.days || []).map((day, i) => `<section class="day"><h3><span>${l.day} ${i + 1}</span>${/^(d[ií]a|day)\s*\d+$/i.test((day.title || '').trim()) ? '' : E(day.title)}${day.date ? `<em>${A.date(day.date, d.lang)}</em>` : ''}</h3><ul class="tl">${(day.items || []).filter((x) => x.time || x.text).map((x) => `<li><time>${E(x.time)}</time><span>${nl(x.text)}</span></li>`).join('')}</ul></section>`).join('')}
        <div class="cols">${list(l.inc, d.includes)}${list(l.exc, d.excludes)}</div>${list(l.recs, d.recs)}${notesBlock(l, d)}${termsBlock(l, d)}`;
    }
  };

  A.paper = function (d, co) {
    co = co || {}; const l = A.labels(d.lang); const idLine = [co.nit ? `${l.nit} ${co.nit}` : '', co.rnt ? `${l.rnt} ${co.rnt}` : ''].filter(Boolean).join(' · ');
    const foot = [co.address, co.phone, co.email, co.web].filter(Boolean).map(E).join(' · ');
    return `<div class="paper paper--${d.type}"><table class="paper__t"><thead><tr><td><div class="paper__sp"></div></td></tr></thead><tbody><tr><td>
      <header class="ph"><div class="ph__brand"><img src="/assets/logo-mark.png" alt=""><div><b>${E(co.name || 'Entre Nieblas S.A.S.')}</b><span>${E(co.slogan || '')}</span>${idLine ? `<small>${idLine}</small>` : ''}</div></div>
        <div class="ph__doc"><h1>${l[d.type]}</h1><div class="ph__no">${l.no} ${E(d.number || '—')}</div><div>${l.date}: ${A.date(d.date, d.lang)}</div></div></header>
      <div class="rule"></div>${bodies[d.type](co, l, d)}
      </td></tr></tbody><tfoot><tr><td><footer class="pf"><span>${foot}</span><i>Aventura y tradición</i></footer></td></tr></tfoot></table></div>`;
  };

  /* Imprimir / guardar como PDF: el papel va a un contenedor propio y el CSS de impresión oculta el resto. */
  A.printDoc = function (d, co) {
    let root = A.$('#printRoot'); if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
    root.innerHTML = A.paper(d, co);
    const prev = document.title; document.title = `${d.number || A.DOC[d.type].name}${d.client && d.client.name ? ' - ' + d.client.name : ''}`.replace(/[\\/:*?"<>|]/g, '');
    const after = () => { document.title = prev; root.innerHTML = ''; window.removeEventListener('afterprint', after); };
    window.addEventListener('afterprint', after);
    const imgs = A.$$('img', root); Promise.all(imgs.map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; })))).then(() => setTimeout(() => window.print(), 50));
  };
})();
