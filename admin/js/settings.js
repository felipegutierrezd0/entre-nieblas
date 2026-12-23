/* Panel Entre Nieblas — configuración: datos de la empresa (para los documentos) y cuenta */
(function () {
  'use strict';
  const A = window.A; const E = A.esc;

  A.pages.empresa = async (main) => {
    const co = A.clone(await A.getCompany()); A.dirty = false;
    const demo = () => { const d = A.newDoc('cotizacion', co); d.number = 'COT-0001'; d.client = { name: 'Cliente de ejemplo', idType: 'NIT', idNumber: '900.000.000-0', email: 'cliente@correo.com', phone: '300 000 0000', address: 'Manizales, Caldas' }; d.title = 'Ruta del Casao para 12 personas'; d.people = 12; d.tripDate = A.addDays(A.today(), 30); d.items = [{ desc: 'La Ruta del Casao', detail: 'Parapente, Jeep, miradores, almuerzo y café', qty: 12, price: 185000 }]; return d; };
    main.innerHTML = A.pageHead('Datos de la empresa', 'Aparecen en el encabezado, los datos de pago y la firma de todos los documentos. Complétalos una sola vez.', '<span class="dirtyflag" hidden>● Cambios sin guardar</span><button class="btn btn--primary" data-save disabled>Guardado ✓</button>')
      + `<div class="docwrap"><div class="docform"><div class="grid" id="cof"></div><fieldset class="grp"><legend>Firma digital</legend><div class="sigpick"><div id="sigimg"></div><div><label class="btn btn--small">Subir imagen de la firma<input type="file" accept="image/png,image/jpeg" hidden id="sigf"></label> <button type="button" class="btn btn--small btn--ghost" id="sigx">Quitar</button><p class="f__hint">Mejor sobre fondo blanco. Se reduce automáticamente.</p></div></div></fieldset></div><aside class="docprev"><div class="docprev__bar"><span>Así se verá</span></div><div class="docprev__sheet" id="cprev"></div></aside></div>`;
    const prev = A.$('#cprev', main); const fit = () => { const p = prev.firstElementChild; if (p) p.style.zoom = Math.min(1, (prev.clientWidth - 2) / 794); };
    const paint = () => { prev.innerHTML = A.paper(demo(), co); fit(); A.$('#sigimg', main).innerHTML = co.signature ? `<img src="${E(co.signature)}" alt="Firma">` : '<span class="muted">Sin firma</span>'; };
    new ResizeObserver(fit).observe(prev);
    const TERMS = [['cotizacion', 'Cotización'], ['cobro', 'Cuenta de cobro'], ['pago', 'Cuenta de pago'], ['itinerario', 'Itinerario']];
    A.editor(A.$('#cof', main), [
      { k: 'name', label: 'Razón social', w: 'half', req: true }, { k: 'slogan', label: 'Lema', w: 'half' },
      { k: 'nit', label: 'NIT', w: 'third', ph: '000.000.000-0' }, { k: 'rnt', label: 'Registro Nacional de Turismo (RNT)', w: 'third' }, { k: 'regime', label: 'Régimen tributario (se muestra en la cuenta de cobro)', w: 'full', ph: 'Ej.: No responsable del impuesto sobre las ventas (IVA)' },
      { k: 'legalRep', label: 'Representante legal', w: 'half' }, { k: 'legalRepId', label: 'Documento del representante', w: 'half', ph: 'C.C. 00.000.000' },
      { k: 'address', label: 'Dirección', w: 'full' }, { k: 'phone', label: 'Teléfono / WhatsApp', w: 'third' }, { k: 'email', label: 'Correo', w: 'third' }, { k: 'web', label: 'Sitio web', w: 'third' },
      { k: 'banks', type: 'list', label: 'Cuentas bancarias para recibir pagos', item: 'Cuenta', add: 'Añadir cuenta', title: (b) => [b.bank, b.number].filter(Boolean).join(' · '), blank: { bank: '', type: 'Ahorros', number: '', holder: '', holderId: '' }, fields: [{ k: 'bank', label: 'Banco o billetera', w: 'half' }, { k: 'type', type: 'select', label: 'Tipo', options: [['Ahorros', 'Ahorros'], ['Corriente', 'Corriente'], ['Nequi', 'Nequi'], ['Daviplata', 'Daviplata']], w: 'half' }, { k: 'number', label: 'Número', w: 'half' }, { k: 'holder', label: 'Titular', w: 'half' }, { k: 'holderId', label: 'NIT o cédula del titular', w: 'half' }] },
      { k: 'signer', label: 'Nombre bajo la firma', w: 'half' }, { k: 'signerRole', label: 'Cargo', w: 'half', ph: 'Representante legal' },
      { k: 'defaults', type: 'group', label: 'Valores por defecto', fields: [{ k: 'ivaPct', type: 'number', label: 'IVA (%)', w: 'half', min: 0, hint: '0 si no cobras IVA' }, { k: 'validityDays', type: 'number', label: 'Vigencia de cotizaciones (días)', w: 'half', min: 1 }] },
      { k: 'terms', type: 'group', label: 'Condiciones por defecto de cada documento', fields: TERMS.map(([k, l]) => ({ k, type: 'textarea', label: l, rows: 3 })) }
    ], co, { onChange: () => { A.setDirty(true); paint(); } });
    paint();
    A.$('#sigf', main).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return; const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 420 / im.width); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); co.signature = c.toDataURL('image/jpeg', 0.85); A.setDirty(true); paint(); }; im.src = fr.result; };
      fr.readAsDataURL(f); e.target.value = '';
    });
    A.$('#sigx', main).addEventListener('click', () => { co.signature = ''; A.setDirty(true); paint(); });
    A.$('[data-save]', main).addEventListener('click', async () => {
      if (!co.name.trim()) return A.toast('Escribe la razón social', 'error');
      try { A.co = await A.api('PUT', 'company', co); A.setDirty(false); A.toast('Datos de la empresa guardados'); } catch (e) { A.toast(e.message, 'error'); }
    });
  };

  A.pages.cuenta = async (main) => {
    main.innerHTML = A.pageHead('Cuenta y respaldo', 'Seguridad del panel y copia de los datos.', '')
      + `<div class="two"><section class="card"><h2>Cambiar contraseña</h2><form id="pw" class="grid" autocomplete="off"><div class="f f--full"><label for="pw1">Contraseña actual</label><input id="pw1" type="password" autocomplete="current-password" required></div><div class="f f--half"><label for="pw2">Nueva contraseña</label><input id="pw2" type="password" minlength="8" autocomplete="new-password" required></div><div class="f f--half"><label for="pw3">Repite la nueva</label><input id="pw3" type="password" minlength="8" autocomplete="new-password" required></div><div class="f f--full"><button class="btn btn--primary">Cambiar contraseña</button></div></form></section>
      <section class="card"><h2>Respaldo de datos</h2><p>Descarga una copia de todo lo que guarda el panel: contenido editado, clientes, documentos, solicitudes y datos de la empresa (en un solo archivo JSON).</p><p><a class="btn" href="/api/backup" download>Descargar respaldo</a></p><p class="muted small">Los datos viven en la base de datos (Supabase); las fotos y videos subidos, en la carpeta <code>data/uploads/</code> del servidor. Copia esa carpeta si cambias de servidor.</p></section></div>`;
    A.$('#pw', main).addEventListener('submit', async (e) => {
      e.preventDefault(); if (A.$('#pw2', main).value !== A.$('#pw3', main).value) return A.toast('Las contraseñas nuevas no coinciden', 'error');
      try { await A.api('POST', 'password', { current: A.$('#pw1', main).value, next: A.$('#pw2', main).value }); A.toast('Contraseña actualizada'); e.target.reset(); } catch (er) { A.toast(er.message, 'error'); }
    });
  };
})();
