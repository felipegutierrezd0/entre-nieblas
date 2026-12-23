/* Panel Entre Nieblas — gestión: resumen, solicitudes, clientes y documentos */
(function () {
  'use strict';
  const A = window.A; const E = A.esc;

  A.getCompany = async () => A.co || (A.co = await A.api('GET', 'company'));
  const badge = (type, s) => `<span class="badge badge--${A.stateTone(s)}">${E(type ? A.stateLabel(type, s) : s)}</span>`;
  const docTotal = (d) => (A.DOC[d.type].money ? A.totals(d).total : null);
  const who = (d) => (d.type === 'pago' ? (d.payee || {}).name : (d.client || {}).name) || '—';
  const go = (h) => { location.hash = h; };
  const IDT = [['CC', 'Cédula (CC)'], ['NIT', 'NIT'], ['CE', 'Cédula de extranjería'], ['TI', 'Tarjeta de identidad'], ['PA', 'Pasaporte']];

  /* ================= Resumen ================= */
  A.pages[''] = async (main) => {
    const [docs, reqs] = await Promise.all([A.api('GET', 'docs'), A.api('GET', 'requests')]);
    const sum = (a) => a.reduce((s, d) => s + A.totals(d).due, 0); const month = A.today().slice(0, 7);
    const by = (t, st) => docs.filter((d) => d.type === t && st.includes(d.status));
    const quotes = by('cotizacion', ['enviada']); const owed = by('cobro', ['enviada']); const paid = by('cobro', ['pagada']).filter((d) => (d.paidDate || A.localDay(d.updated)).slice(0, 7) === month);
    const toPay = by('pago', ['borrador', 'programado']);
    const trips = docs.filter((d) => d.type === 'itinerario' && ['borrador', 'confirmado'].includes(d.status) && d.startDate && d.startDate >= A.today()).sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 6);
    const recent = docs.slice().sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 8);
    const newReqs = reqs.filter((r) => r.status === 'nueva');
    const card = (h, label, val, sub, tone) => `<a class="stat${tone ? ' stat--' + tone : ''}" href="${h}"><span>${label}</span><b>${val}</b><small>${sub}</small></a>`;
    main.innerHTML = A.pageHead('Resumen', 'Lo que está pasando hoy en Entre Nieblas.', `<a class="btn btn--primary" href="#/doc/nuevo/cotizacion">+ Cotización</a><a class="btn" href="#/doc/nuevo/cobro">+ Cuenta de cobro</a><a class="btn" href="#/doc/nuevo/pago">+ Cuenta de pago</a><a class="btn" href="#/doc/nuevo/itinerario">+ Itinerario</a>`)
      + `<div class="stats">${card('#/solicitudes', 'Solicitudes nuevas', newReqs.length, 'desde «Arma tu viaje»', newReqs.length ? 'hot' : '')}${card('#/cotizaciones', 'Cotizaciones enviadas', quotes.length, A.cop(sum(quotes)) + ' en espera')}${card('#/cobros', 'Por cobrar', A.cop(sum(owed)), owed.length + ' cuenta(s) de cobro enviadas')}${card('#/cobros', 'Cobrado este mes', A.cop(sum(paid)), paid.length + ' cuenta(s) pagadas', 'ok')}${card('#/pagos', 'Por pagar a aliados', A.cop(sum(toPay)), toPay.length + ' cuenta(s) de pago')}${card('#/itinerarios', 'Próximos viajes', trips.length, trips[0] ? 'el primero: ' + A.date(trips[0].startDate) : 'sin viajes programados')}</div>
      <div class="two"><section class="card"><h2>Próximos viajes</h2>${trips.length ? `<ul class="rows">${trips.map((d) => `<li><a href="#/doc/${d.id}"><b>${E(d.title || d.number)}</b><small>${E(who(d))} · ${A.date(d.startDate)}${d.people ? ' · ' + E(d.people) + ' personas' : ''}</small></a>${badge('itinerario', d.status)}</li>`).join('')}</ul>` : '<p class="empty">Cuando crees itinerarios con fecha, aparecen aquí.</p>'}</section>
      <section class="card"><h2>Últimos documentos</h2>${recent.length ? `<ul class="rows">${recent.map((d) => `<li><a href="#/doc/${d.id}"><b>${E(d.number)} · ${E(A.DOC[d.type].name)}</b><small>${E(who(d))}${docTotal(d) != null ? ' · ' + A.cop(docTotal(d)) : ''}</small></a>${badge(d.type, d.status)}</li>`).join('')}</ul>` : '<p class="empty">Aún no hay documentos. Crea el primero con los botones de arriba.</p>'}</section></div>`;
  };

  /* ================= Solicitudes ================= */
  const REQ_STATES = [['nueva', 'Nueva'], ['atendida', 'Atendida'], ['archivada', 'Archivada']];
  A.pages.solicitudes = async (main) => {
    let reqs = await A.api('GET', 'requests'); let f = 'nueva';
    const draw = () => {
      const rows = reqs.filter((r) => !f || r.status === f).sort((a, b) => b.created.localeCompare(a.created));
      A.$('#rq', main).innerHTML = rows.length ? `<table class="tbl2"><thead><tr><th>Recibida</th><th>Nombre</th><th>Contacto</th><th>Personas</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>${rows.map((r) => `<tr data-id="${r.id}" tabindex="0"><td>${A.date(A.localDay(r.created))}</td><td><b>${E(r.name)}</b></td><td>${E(r.contact)}</td><td>${r.people || '—'}</td><td>${r.date ? A.date(r.date) : '—'}</td><td><span class="badge badge--${r.status === 'nueva' ? 'info' : 'muted'}">${E(REQ_STATES.find((s) => s[0] === r.status)[1])}</span></td></tr>`).join('')}</tbody></table>` : `<p class="empty">No hay solicitudes ${f ? 'con ese estado' : ''}. Llegan cuando alguien termina «Arma tu viaje» y toca «Enviar».</p>`;
    };
    main.innerHTML = A.pageHead('Solicitudes', 'Lo que envían las personas desde «Arma tu viaje» en el sitio. Conviértelas en cotización con un clic.', '') + `<div class="filters"><select id="rf" aria-label="Estado"><option value="">Todas</option>${REQ_STATES.map((s) => `<option value="${s[0]}"${s[0] === f ? ' selected' : ''}>${s[1]}</option>`).join('')}</select></div><div id="rq"></div>`;
    A.$('#rf', main).addEventListener('change', (e) => { f = e.target.value; draw(); });
    const open = (id) => {
      const r = reqs.find((x) => x.id === id); if (!r) return;
      const plans = A.effective('EN_PROPS'); const trip = (r.trip || []).map((t) => { const e = plans.find((x) => x.id === t); return e ? e.es.t : t === 'custom' ? 'Algo a la medida' : t; });
      A.modal(`<h3 class="modal__h">${E(r.name)}</h3><dl class="dl"><dt>Contacto</dt><dd>${E(r.contact)}</dd><dt>Personas</dt><dd>${r.people || '—'}</dd><dt>Fecha aproximada</dt><dd>${r.date ? A.date(r.date) : 'Por definir'}</dd><dt>Viajan</dt><dd>${E(r.who || '—')}</dd><dt>Idioma</dt><dd>${r.lang === 'en' ? 'English' : 'Español'}</dd>${trip.length ? `<dt>Eligió</dt><dd>${E(trip.join(', '))}</dd>` : ''}</dl><div class="msgbox">${E(r.text)}</div>
        <div class="modal__actions"><button class="btn btn--danger" data-del>Eliminar</button><span class="grow"></span><select data-st>${REQ_STATES.map((s) => `<option value="${s[0]}"${s[0] === r.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select><button class="btn btn--primary" data-quote>Crear cotización</button></div>`, { onMount: (w, close) => {
          A.$('[data-st]', w).addEventListener('change', async (e) => { const el = e.target; const st = el.value; try { await A.api('PUT', 'requests/' + r.id, Object.assign({}, r, { status: st })); r.status = st; draw(); A.toast('Estado actualizado'); } catch (er) { el.value = r.status; A.toast(er.message, 'error'); } });
          A.$('[data-del]', w).addEventListener('click', async () => { if (!(await A.confirm('Se elimina la solicitud de ' + r.name + '.', { danger: true, yes: 'Eliminar', title: '¿Eliminar?' }))) return; try { await A.api('DELETE', 'requests/' + r.id); } catch (er) { return A.toast(er.message, 'error'); } reqs = reqs.filter((x) => x.id !== r.id); close(); draw(); });
          A.$('[data-quote]', w).addEventListener('click', async () => {
            const co = await A.getCompany(); const d = A.newDoc('cotizacion', co); const em = /@/.test(r.contact);
            Object.assign(d.client, { name: r.name, email: em ? r.contact : '', phone: em ? '' : r.contact }); d.lang = r.lang; d.people = r.people || ''; d.tripDate = r.date || ''; d.notes = r.text ? 'Solicitud recibida por el sitio:\n' + r.text : '';
            d.items = (r.trip || []).map((t) => plans.find((x) => x.id === t)).filter(Boolean).map((e) => ({ desc: e.es.t, detail: e.es.d, qty: r.people || 1, price: 0 })); if (!d.items.length) d.items = [{ desc: '', detail: '', qty: r.people || 1, price: 0 }];
            d.fromRequest = r.id; A.prefill = d; A.prefillDirty = true; close(); go('#/doc/nuevo/cotizacion');
          });
        } });
    };
    main.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) open(tr.dataset.id); });
    main.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const tr = e.target.closest('tr[data-id]'); if (tr) open(tr.dataset.id); } });
    draw();
  };

  /* ================= Clientes ================= */
  const clientSchema = [{ k: 'name', label: 'Nombre o razón social', req: true, w: 'full' }, { k: 'idType', type: 'select', label: 'Tipo de documento', options: IDT, w: 'third' }, { k: 'idNumber', label: 'Número', w: 'third' }, { k: 'kind', type: 'select', label: 'Tipo', options: [['persona', 'Persona'], ['empresa', 'Empresa o institución']], w: 'third' }, { k: 'email', label: 'Correo', w: 'half' }, { k: 'phone', label: 'Teléfono / WhatsApp', w: 'half' }, { k: 'address', label: 'Dirección y ciudad', w: 'full' }, { k: 'notes', type: 'textarea', label: 'Notas internas', rows: 2 }];
  A.pages.clientes = async (main) => {
    let clients = await A.api('GET', 'clients'); const docs = await A.api('GET', 'docs'); let q = '';
    const draw = () => {
      const rows = clients.filter((c) => !q || [c.name, c.idNumber, c.email, c.phone].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'es'));
      A.$('#cl', main).innerHTML = rows.length ? `<table class="tbl2"><thead><tr><th>Nombre</th><th>Documento</th><th>Contacto</th><th class="r">Documentos</th></tr></thead><tbody>${rows.map((c) => `<tr data-id="${c.id}" tabindex="0"><td><b>${E(c.name)}</b>${c.kind === 'empresa' ? ' <span class="badge badge--muted">Empresa</span>' : ''}</td><td>${E([c.idType, c.idNumber].filter(Boolean).join(' ')) || '—'}</td><td>${E(c.email || c.phone) || '—'}</td><td class="r">${docs.filter((d) => d.clientId === c.id).length}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">Aún no hay clientes. Se crean aquí o desde un documento con «Guardar como cliente».</p>';
    };
    main.innerHTML = A.pageHead('Clientes', 'Directorio para llenar cotizaciones, cuentas de cobro e itinerarios sin volver a escribir los datos.', '<button class="btn btn--primary" id="newc">+ Nuevo cliente</button>') + '<div class="filters"><input type="search" id="cq" placeholder="Buscar por nombre, documento o contacto…" aria-label="Buscar cliente"></div><div id="cl"></div>';
    const edit = (c) => {
      const isNew = !c; const w = c ? A.clone(c) : { name: '', idType: 'CC', idNumber: '', kind: 'persona', email: '', phone: '', address: '', notes: '' };
      const mine = c ? docs.filter((d) => d.clientId === c.id).sort((a, b) => b.updated.localeCompare(a.updated)) : [];
      A.modal(`<h3 class="modal__h">${isNew ? 'Nuevo cliente' : 'Cliente'}</h3><div class="grid" id="cf"></div>${mine.length ? `<h4 class="modal__h2">Documentos</h4><ul class="rows rows--s">${mine.map((d) => `<li><a href="#/doc/${d.id}" data-close><b>${E(d.number)}</b><small>${E(A.DOC[d.type].name)}${docTotal(d) != null ? ' · ' + A.cop(docTotal(d)) : ''}</small></a>${badge(d.type, d.status)}</li>`).join('')}</ul>` : ''}
        <div class="modal__actions">${isNew ? '' : '<button class="btn btn--danger" data-del>Eliminar</button>'}<span class="grow"></span><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Guardar</button></div>`, { wide: true, onMount: (m, close) => {
          A.editor(A.$('#cf', m), clientSchema, w, {});
          A.$('[data-ok]', m).addEventListener('click', async (ev) => {
            const ok = ev.currentTarget; if (!w.name.trim()) return A.toast('Escribe el nombre del cliente', 'error');
            ok.disabled = true;   // un doble clic no crea dos clientes
            try { if (isNew) clients.push(await A.api('POST', 'clients', w)); else { const u = await A.api('PUT', 'clients/' + c.id, w); clients[clients.findIndex((x) => x.id === c.id)] = u; } close(); draw(); A.toast('Cliente guardado'); } catch (e) { ok.disabled = false; A.toast(e.message, 'error'); }
          });
          const del = A.$('[data-del]', m); if (del) del.addEventListener('click', async () => { if (!(await A.confirm('Los documentos ya creados conservan sus datos; solo se quita del directorio.', { title: '¿Eliminar a ' + c.name + '?', danger: true, yes: 'Eliminar' }))) return; try { await A.api('DELETE', 'clients/' + c.id); } catch (e) { return A.toast(e.message, 'error'); } clients = clients.filter((x) => x.id !== c.id); close(); draw(); });
        } });
    };
    A.$('#newc', main).addEventListener('click', () => edit(null)); A.$('#cq', main).addEventListener('input', (e) => { q = e.target.value; draw(); });
    main.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) edit(clients.find((c) => c.id === tr.dataset.id)); });
    main.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const tr = e.target.closest('tr[data-id]'); if (tr) edit(clients.find((c) => c.id === tr.dataset.id)); } });
    draw();
  };

  /* ================= Listas de documentos ================= */
  Object.keys(A.DOC).forEach((type) => {
    const T = A.DOC[type];
    A.pages[T.route] = async (main) => {
      const docs = (await A.api('GET', 'docs')).filter((d) => d.type === type); let st = ''; let q = '';
      const draw = () => {
        const rows = docs.filter((d) => (!st || d.status === st) && (!q || [d.number, who(d), d.title].join(' ').toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.number.localeCompare(a.number));
        const total = rows.reduce((s, d) => s + (docTotal(d) || 0), 0);
        A.$('#dl', main).innerHTML = rows.length ? `<table class="tbl2"><thead><tr><th>Número</th><th>Fecha</th><th>${type === 'pago' ? 'Beneficiario' : 'Cliente'}</th><th>${type === 'itinerario' ? 'Viaje' : 'Concepto'}</th>${T.money ? '<th class="r">Total</th>' : '<th>Salida</th>'}<th>Estado</th></tr></thead><tbody>${rows.map((d) => `<tr data-id="${d.id}" tabindex="0"><td><b>${E(d.number)}</b></td><td>${A.date(d.date)}</td><td>${E(who(d))}</td><td>${E(d.title) || '—'}</td>${T.money ? `<td class="r">${A.cop(docTotal(d))}</td>` : `<td>${d.startDate ? A.date(d.startDate) : '—'}</td>`}<td>${badge(type, d.status)}</td></tr>`).join('')}</tbody>${T.money ? `<tfoot><tr><th colspan="4">${rows.length} documento(s)</th><th class="r">${A.cop(total)}</th><th></th></tr></tfoot>` : ''}</table>` : `<p class="empty">${docs.length ? 'Nada coincide con el filtro.' : 'Aún no hay ' + T.plural.toLowerCase() + '.'}</p>`;
      };
      main.innerHTML = A.pageHead(T.plural, '', `<a class="btn btn--primary" href="#/doc/nuevo/${type}">+ ${T.name === 'Itinerario' ? 'Nuevo' : 'Nueva'} ${T.name.toLowerCase()}</a>`) + `<div class="filters"><input type="search" id="dq" placeholder="Buscar por número, nombre o concepto…" aria-label="Buscar"><select id="ds" aria-label="Estado"><option value="">Todos los estados</option>${T.states.map((s) => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div><div id="dl"></div>`;
      A.$('#dq', main).addEventListener('input', (e) => { q = e.target.value; draw(); }); A.$('#ds', main).addEventListener('change', (e) => { st = e.target.value; draw(); });
      main.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) go('#/doc/' + tr.dataset.id); });
      main.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const tr = e.target.closest('tr[data-id]'); if (tr) go('#/doc/' + tr.dataset.id); } });
      draw();
    };
  });

  /* ================= Editor de documento ================= */
  const METHODS = ['Transferencia', 'Efectivo', 'Cheque', 'Nequi / Daviplata', 'Otro'].map((x) => [x, x]);
  const LANG = [['es', 'Español'], ['en', 'English']];
  const itemsField = { k: 'items', type: 'list', label: 'Detalle', item: 'Ítem', add: 'Añadir ítem', title: (i) => i.desc, blank: { desc: '', detail: '', qty: 1, price: 0 }, fields: [{ k: 'desc', label: 'Descripción', w: 'full' }, { k: 'detail', type: 'textarea', label: 'Detalle (opcional)', rows: 2 }, { k: 'qty', type: 'number', label: 'Cantidad', w: 'half', min: 0 }, { k: 'price', type: 'money', label: 'Valor unitario (COP)', w: 'half', min: 0 }] };
  const common = (type) => [{ k: 'date', type: 'date', label: 'Fecha del documento', w: 'third' }, { k: 'lang', type: 'select', label: 'Idioma del documento', options: LANG, w: 'third' }];
  function schemaFor(type, co) {
    const banks = (co.banks || []).map((b, i) => [i, [b.bank, b.type, b.number].filter(Boolean).join(' · ') || 'Cuenta ' + (i + 1)]);
    const notes = [{ k: 'notes', type: 'textarea', label: 'Observaciones', rows: 2 }, { k: 'terms', type: 'textarea', label: 'Condiciones', rows: 3 }];
    if (type === 'cotizacion') return [...common(type), { k: 'validUntil', type: 'date', label: 'Válida hasta', w: 'third' }, { k: 'title', label: 'Título de la propuesta', ph: 'Ruta del Casao para 12 personas', w: 'full' }, { k: 'tripDate', type: 'date', label: 'Fecha del viaje', w: 'half' }, { k: 'people', type: 'number', label: 'Personas', w: 'half', min: 1 }, itemsField, { k: 'discountPct', type: 'number', label: 'Descuento (%)', w: 'half', min: 0 }, { k: 'ivaPct', type: 'number', label: 'IVA (%)', w: 'half', min: 0 }, ...notes];
    if (type === 'cobro') return [...common(type), { k: 'dueDate', type: 'date', label: 'Fecha límite de pago', w: 'third' }, { k: 'title', label: 'Concepto general', ph: 'Servicios de operación turística', w: 'full' }, itemsField, { k: 'discountPct', type: 'number', label: 'Descuento (%)', w: 'third', min: 0 }, { k: 'ivaPct', type: 'number', label: 'IVA (%)', w: 'third', min: 0 }, { k: 'retePct', type: 'number', label: 'Retención (%)', w: 'third', min: 0 }, { k: 'advance', type: 'money', label: 'Anticipo / abonos ya recibidos (COP)', w: 'half', min: 0 }, { k: 'bankIdx', type: 'select', label: 'Cuenta para el pago', options: banks.length ? banks : [[0, 'Sin cuentas: agrégalas en Datos de la empresa']], w: 'half' }, ...notes];
    if (type === 'pago') return [...common(type), { k: 'payDate', type: 'date', label: 'Fecha de pago', w: 'third' }, { k: 'payee', type: 'group', label: 'Beneficiario', fields: [{ k: 'name', label: 'Nombre o razón social', w: 'full', req: true }, { k: 'idType', type: 'select', label: 'Documento', options: IDT, w: 'third' }, { k: 'idNumber', label: 'Número', w: 'third' }, { k: 'phone', label: 'Teléfono', w: 'third' }, { k: 'email', label: 'Correo', w: 'full' }, { k: 'bank', label: 'Banco', w: 'third' }, { k: 'acctType', type: 'select', label: 'Tipo de cuenta', options: [['Ahorros', 'Ahorros'], ['Corriente', 'Corriente'], ['Nequi', 'Nequi'], ['Daviplata', 'Daviplata']], w: 'third' }, { k: 'acctNo', label: 'Número de cuenta', w: 'third' }] }, { k: 'category', label: 'Tipo de servicio', ph: 'Guía local, transporte, almuerzo…', w: 'half' }, { k: 'title', label: 'Concepto general', ph: 'Servicios del 12 de enero', w: 'half' }, itemsField, { k: 'ivaPct', type: 'number', label: 'IVA (%)', w: 'third', min: 0 }, { k: 'retePct', type: 'number', label: 'Retención (%)', w: 'third', min: 0 }, { k: 'method', type: 'select', label: 'Medio de pago', options: METHODS, w: 'third' }, { k: 'reference', label: 'Referencia / comprobante', w: 'full' }, ...notes];
    return [...common(type), { k: 'title', label: 'Nombre del viaje', ph: 'La Ruta del Casao', w: 'full', req: true }, { k: 'subtitle', label: 'Subtítulo (opcional)', w: 'full' }, { k: 'startDate', type: 'date', label: 'Inicio', w: 'third' }, { k: 'endDate', type: 'date', label: 'Fin', w: 'third' }, { k: 'people', type: 'number', label: 'Personas', w: 'third', min: 1 }, { k: 'contactName', label: 'Contacto durante el viaje', w: 'half' }, { k: 'contactPhone', label: 'Teléfono del contacto', w: 'half' },
      { k: 'days', type: 'list', label: 'Programación', item: 'Día', add: 'Añadir día', title: (d, i) => `Día ${i + 1}${d.title ? ' · ' + d.title : ''}`, blank: { title: '', date: '', items: [{ time: '', text: '' }] }, fields: [{ k: 'title', label: 'Título del día', w: 'half' }, { k: 'date', type: 'date', label: 'Fecha', w: 'half' }, { k: 'items', type: 'list', label: 'Actividades', item: 'Actividad', add: 'Añadir actividad', title: (x) => [x.time, x.text].filter(Boolean).join(' · ').slice(0, 60), blank: { time: '', text: '' }, fields: [{ k: 'time', label: 'Hora', w: 'third', ph: '08:00' }, { k: 'text', type: 'textarea', label: 'Qué se hace', rows: 2, w: 'full' }] }] },
      { k: 'includes', type: 'strings', label: 'Incluye', add: 'Añadir' }, { k: 'excludes', type: 'strings', label: 'No incluye', add: 'Añadir' }, { k: 'recs', type: 'strings', label: 'Recomendaciones', add: 'Añadir' }, ...notes];
  }

  A.pages.doc = async (main, parts) => {
    const co = await A.getCompany(); const clients = await A.api('GET', 'clients'); let d; let isNew = false;
    if (parts[0] === 'nuevo') { const type = parts[1]; if (!A.DOC[type]) return go('#/'); isNew = true; d = (A.prefill && A.prefill.type === type) ? A.prefill : A.newDoc(type, co); A.prefill = null; }
    else { try { d = await A.api('GET', 'docs/' + parts[0]); } catch (e) { main.innerHTML = '<p class="empty">Ese documento no existe.</p>'; return; } }
    const T = A.DOC[d.type]; const plans = A.effective('EN_PROPS');
    A.dirty = isNew && !!A.prefillDirty; A.prefillDirty = false; let ed;
    main.innerHTML = `<div class="dochead"><a class="back" href="#/${T.route}">← ${E(T.plural)}</a><h1>${isNew ? (d.type === 'itinerario' ? 'Nuevo ' : 'Nueva ') + E(T.name.toLowerCase()) : E(T.name) + ' <span class="num">' + E(d.number) + '</span>'}</h1><div class="dochead__a"><span class="dirtyflag" hidden>● Sin guardar</span>
      <select id="dstate" aria-label="Estado">${T.states.map((s) => `<option value="${s[0]}"${s[0] === d.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select>
      <button class="btn" id="dmore" aria-haspopup="true">Más ▾</button><button class="btn" id="dpdf">PDF / Imprimir</button><button class="btn btn--primary" id="dsave">Guardar</button></div></div>
      <div class="docwrap"><div class="docform"><div class="cpick" id="cpick"></div><div class="grid" id="dform"></div></div><aside class="docprev"><div class="docprev__bar"><span>Vista previa</span><b id="dtot"></b></div><div class="docprev__sheet" id="dprev"></div></aside></div>`;
    const prev = A.$('#dprev', main); const fit = () => { const p = prev.firstElementChild; if (p) p.style.zoom = Math.min(1, (prev.clientWidth - 2) / 794); };
    let raf = 0; const paint = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { prev.innerHTML = A.paper(d, co); fit(); const t = A.$('#dtot', main); if (t) t.textContent = T.money ? A.cop(A.totals(d).total) : ''; }); };
    new ResizeObserver(fit).observe(prev);
    const dirty = (v) => { A.dirty = v; const f = A.$('.dirtyflag', main); if (f) f.hidden = !v; };
    /* --- cliente / beneficiario --- */
    const cpick = A.$('#cpick', main);
    const drawPicker = () => {
      if (d.type === 'pago') {
        const prov = ((A.effective('EN_CASAO').es || {}).providers || []).map((p) => p.n).filter((n) => n && !/Entre Nieblas/.test(n));
        cpick.innerHTML = `<label>Aliado o proveedor frecuente<select id="ppick"><option value="">— Elegir (opcional) —</option>${prov.map((n) => `<option>${E(n)}</option>`).join('')}</select></label>`;
        A.$('#ppick', cpick).addEventListener('change', (e) => { if (e.target.value) { d.payee.name = e.target.value; dirty(true); ed.draw(); paint(); } });
      } else {
        cpick.innerHTML = `<label>${d.type === 'itinerario' ? 'Cliente o grupo' : 'Cliente'}<select id="cs"><option value="">— Elegir del directorio o escribir abajo —</option>${clients.sort((a, b) => a.name.localeCompare(b.name, 'es')).map((c) => `<option value="${c.id}"${c.id === d.clientId ? ' selected' : ''}>${E(c.name)}</option>`).join('')}</select></label>
          <div class="grid cgrid" id="cdata"></div><button class="btn btn--small btn--ghost" id="csave" ${d.clientId ? 'hidden' : ''}>Guardar como cliente</button>`;
        A.editor(A.$('#cdata', cpick), [{ k: 'name', label: 'Nombre o razón social', w: 'full' }, { k: 'idType', type: 'select', label: 'Documento', options: IDT, w: 'third' }, { k: 'idNumber', label: 'Número', w: 'third' }, { k: 'phone', label: 'Teléfono', w: 'third' }, { k: 'email', label: 'Correo', w: 'half' }, { k: 'address', label: 'Dirección', w: 'half' }], d.client, { onChange: () => { dirty(true); paint(); const b = A.$('#csave', cpick); if (b && d.clientId) { d.clientId = ''; b.hidden = false; A.$('#cs', cpick).value = ''; } } });
        A.$('#cs', cpick).addEventListener('change', (e) => { const c = clients.find((x) => x.id === e.target.value); if (c) { d.clientId = c.id; d.client = { name: c.name, idType: c.idType, idNumber: c.idNumber, email: c.email, phone: c.phone, address: c.address }; dirty(true); drawPicker(); paint(); } });
        A.$('#csave', cpick).addEventListener('click', async (ev) => { const b = ev.currentTarget; if (!d.client.name.trim()) return A.toast('Escribe el nombre del cliente', 'error'); b.disabled = true; try { const c = await A.api('POST', 'clients', Object.assign({ kind: 'persona', notes: '' }, d.client)); clients.push(c); d.clientId = c.id; dirty(true); drawPicker(); A.toast('Cliente guardado en el directorio'); } catch (e) { b.disabled = false; A.toast(e.message, 'error'); } });
      }
    };
    drawPicker();
    ed = A.editor(A.$('#dform', main), schemaFor(d.type, co), d, { onChange: () => { dirty(true); paint(); } });
    paint(); dirty(A.dirty);
    /* --- estado --- */
    A.$('#dstate', main).addEventListener('change', (e) => { d.status = e.target.value; if (['pagada', 'pagado'].includes(d.status) && !d.paidDate) d.paidDate = A.today(); dirty(true); paint(); });
    /* --- guardar --- */
    const validate = () => {
      if (d.type === 'pago' && !d.payee.name.trim()) return 'Falta el nombre del beneficiario.';
      if (d.type !== 'pago' && d.type !== 'itinerario' && !d.client.name.trim()) return 'Falta el nombre del cliente.';
      if (T.money && d.status !== 'borrador' && !d.items.some((i) => i.desc.trim() && +i.price > 0)) return 'Agrega al menos un ítem con descripción y valor.';
      if (d.type === 'itinerario' && !d.title.trim()) return 'Falta el nombre del viaje.';
      return '';
    };
    let saving = null;   // un doble clic no crea dos documentos ni gasta dos consecutivos
    const save = () => saving || (saving = doSave().finally(() => { saving = null; }));
    const doSave = async () => {
      const e = validate(); if (e) { A.toast(e, 'error'); return false; }
      try {
        const fr = d.fromRequest; const wasNew = !d.id;
        const saved = d.id ? await A.api('PUT', 'docs/' + d.id, d) : await A.api('POST', 'docs', d);
        delete d.fromRequest;   // solo cuando ya quedó guardado: si falla, no se pierde el vínculo con la solicitud
        if (fr) { try { const r = await A.api('GET', 'requests/' + fr); r.status = 'atendida'; await A.api('PUT', 'requests/' + r.id, r); } catch (er) { /* la solicitud ya no existe */ } }
        Object.assign(d, saved); dirty(false); A.toast(wasNew ? 'Creado ' + d.number : 'Guardado');
        if (wasNew) { history.replaceState(null, '', '#/doc/' + d.id); A.lastHash = location.hash; A.$('.dochead h1', main).innerHTML = A.esc(T.name) + ' <span class="num">' + E(d.number) + '</span>'; isNew = false; }
        paint(); return true;
      } catch (er) { A.toast(er.message, 'error'); return false; }
    };
    A.saveDoc = save;
    A.$('#dsave', main).addEventListener('click', save);
    A.$('#dpdf', main).addEventListener('click', async () => { if (A.dirty || !d.id) { if (!(await save())) return; } A.printDoc(d, co); });
    /* --- más acciones --- */
    A.$('#dmore', main).addEventListener('click', (e) => {
      const acts = [];
      if (d.type === 'cotizacion') acts.push(['Crear cuenta de cobro', 'cobro'], ['Crear itinerario', 'itinerario']);
      if (d.type === 'itinerario') acts.push(['Crear cotización para este cliente', 'cotizacion']);
      acts.push(['Duplicar', 'dup']); if (d.type === 'itinerario') acts.push(['Cargar programación desde la ruta o un plan…', 'load']); if (T.money) acts.push(['Agregar una experiencia al detalle…', 'addexp']);
      if (d.id && d.status === 'borrador') acts.push(['Eliminar borrador', 'del']);
      const m = document.createElement('div'); m.className = 'menu'; m.innerHTML = acts.map((a) => `<button type="button" data-a="${a[1]}">${E(a[0])}</button>`).join('');
      const r = e.currentTarget.getBoundingClientRect(); m.style.top = r.bottom + window.scrollY + 4 + 'px'; m.style.left = Math.max(8, r.right - 260) + 'px'; document.body.appendChild(m);
      const off = (ev) => { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off, true); } }; setTimeout(() => document.addEventListener('click', off, true));
      m.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) { m.remove(); document.removeEventListener('click', off, true); action(b.dataset.a); } });
    });
    async function action(a) {
      if (a === 'del') { if (!(await A.confirm('Se elimina el borrador ' + d.number + '. El número no se reutiliza.', { title: '¿Eliminar borrador?', danger: true, yes: 'Eliminar' }))) return; try { await A.api('DELETE', 'docs/' + d.id); } catch (er) { return A.toast(er.message, 'error'); } A.dirty = false; A.toast('Borrador eliminado'); return go('#/' + T.route); }
      if (a === 'dup') { const c = A.clone(d); ['id', 'number', 'created', 'updated', 'paidDate', 'fromRequest'].forEach((k) => delete c[k]); c.status = 'borrador'; c.date = A.today(); A.prefill = c; A.prefillDirty = true; go('#/doc/nuevo/' + d.type); return; }
      if (a === 'addexp') return pickPlan();
      if (a === 'load') return loadItinerary();
      if (a === 'cobro' || a === 'cotizacion' || a === 'itinerario') {
        if (!d.id && !(await save())) return;
        const n = A.newDoc(a, co); n.clientId = d.clientId; n.client = A.clone(d.client); n.title = d.title || ''; n.from = d.number;
        if (a === 'cobro') Object.assign(n, { items: A.clone(d.items), discountPct: d.discountPct, ivaPct: d.ivaPct, notes: '' });
        if (a === 'itinerario') { n.people = d.people || ''; n.startDate = d.tripDate || ''; n.endDate = d.tripDate || ''; n.includes = d.items.map((i) => i.desc).filter(Boolean); n.days = [{ title: d.title || '', date: d.tripDate || '', items: [{ time: '', text: '' }] }]; }
        if (a === 'cotizacion') { n.people = d.people || ''; n.tripDate = d.startDate || ''; n.title = d.title; }
        A.prefill = n; A.prefillDirty = true; go('#/doc/nuevo/' + a);
      }
    }
    function pickPlan() {
      A.modal(`<h3 class="modal__h">Agregar planes al detalle</h3><div class="checks checks--col">${plans.map((e, i) => `<label class="check"><input type="checkbox" value="${i}"><span>${E(e.es.t)}</span></label>`).join('')}</div><div class="modal__actions"><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Agregar</button></div>`, { onMount: (m, close) => A.$('[data-ok]', m).addEventListener('click', () => {
        A.$$('input:checked', m).forEach((c) => { const e = plans[+c.value]; const L = d.lang === 'en' ? 'en' : 'es'; d.items = d.items.filter((i) => i.desc || i.price); d.items.push({ desc: e[L].t, detail: e[L].d, qty: +d.people || 1, price: 0 }); });
        close(); dirty(true); ed.draw(); paint();
      }) });
    }
    function loadItinerary() {
      const casao = A.effective('EN_CASAO');
      const opts = [['casao', 'Ruta del Casao (horario del día)'], ...plans.filter((p) => p.id !== 'casao').map((p) => ['p:' + p.id, 'Plan: ' + p.es.t])];
      A.modal(`<h3 class="modal__h">Cargar programación</h3><p class="modal__p">Reemplaza el título y los días actuales con los de la opción elegida; puedes editarlos después.</p><div class="f"><select id="lsel">${opts.map((o) => `<option value="${o[0]}">${E(o[1])}</option>`).join('')}</select></div><div class="modal__actions"><button class="btn" data-close>Cancelar</button><button class="btn btn--primary" data-ok>Cargar</button></div>`, { onMount: (m, close) => A.$('[data-ok]', m).addEventListener('click', () => {
        const v = A.$('#lsel', m).value; const L = d.lang === 'en' ? 'en' : 'es';
        if (v === 'casao') { let t = 8 * 60; const c = casao[L]; d.title = c.title; d.subtitle = c.sub; d.days = [{ title: c.title, date: d.startDate || '', items: c.stops.map((s) => { const hh = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); t += (+s.mid || 30) + 8; return { time: hh, text: s.t + ' — ' + s.d }; }) }]; d.includes = ['Operación, guía y acompañamiento de Entre Nieblas', ...(casao[L].providers || []).filter((p) => !/Entre Nieblas/.test(p.n)).map((p) => p.n + ' (' + p.s + ')')]; }
        else { const p = plans.find((x) => x.id === v.slice(2)); d.title = p[L].t; d.subtitle = p[L].tag; d.days = [{ title: p[L].t, date: d.startDate || '', items: [{ time: '', text: p[L].d }] }]; d.includes = A.clone(p[L].li); }
        close(); dirty(true); ed.draw(); paint();
      }) });
    }
  };
})();
