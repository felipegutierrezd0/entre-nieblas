/* Panel Entre Nieblas — arranque: sesión, menú y rutas */
(function () {
  'use strict';
  const A = window.A; const E = A.esc; const app = A.$('#app');

  const NAV = [
    ['', [['#/', 'Resumen', 'home']]],
    ['Gestión', [['#/solicitudes', 'Solicitudes', 'inbox'], ['#/clientes', 'Clientes', 'users'], ['#/cotizaciones', 'Cotizaciones', 'doc'], ['#/cobros', 'Cuentas de cobro', 'doc'], ['#/pagos', 'Cuentas de pago', 'doc'], ['#/itinerarios', 'Itinerarios', 'map']]],
    ['Contenido del sitio', [['#/contenido/portada', 'Portada e inicio'], ['#/contenido/casao', 'Ruta del Casao'], ['#/contenido/propuestas', 'Propuestas'], ['#/contenido/comunidad', 'Comunidad y nosotros'], ['#/contenido/contacto', 'Contacto y preguntas'], ['#/contenido/medios', 'Fotos y videos del recorrido'], ['#/contenido/fotos', 'Biblioteca de fotos'], ['#/contenido/textos', 'Todos los textos']]],
    ['Configuración', [['#/empresa', 'Datos de la empresa'], ['#/cuenta', 'Cuenta y respaldo']]]
  ];

  /* ---------- acceso ---------- */
  function loginScreen(session, msg) {
    A.dirty = false;
    const setup = session.setup;
    app.innerHTML = `<main class="login"><form class="login__card" id="lf" novalidate><img src="/assets/logo-mark.png" alt="" width="56"><h1>Entre Nieblas</h1><p class="login__s">${setup ? 'Crea la cuenta de administración' : 'Panel de administración'}</p>
      ${setup && !session.canSetup ? `<p class="msg">Para crear la cuenta, abre esta página desde el computador donde corre el servidor, o ejecuta en su terminal:<br><code>node tools/admin-user.js tu-usuario</code></p>` : `<div class="f"><label for="lu">Correo o usuario</label><input id="lu" autocomplete="username" required autofocus></div><div class="f"><label for="lp">Contraseña${setup ? ' (mínimo 8 caracteres)' : ''}</label><input id="lp" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" required></div>${setup ? '<div class="f"><label for="lp2">Repite la contraseña</label><input id="lp2" type="password" autocomplete="new-password" required></div>' : ''}<p class="msg msg--err" id="lm" role="alert" ${msg ? '' : 'hidden'}>${E(msg || '')}</p><button class="btn btn--primary btn--block">${setup ? 'Crear cuenta y entrar' : 'Entrar'}</button>`}
      <a class="login__back" href="/">← Volver al sitio</a></form></main>`;
    const f = A.$('#lf'); if (!A.$('#lu')) return;
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const m = A.$('#lm'); const u = A.$('#lu').value.trim(); const p = A.$('#lp').value;
      const err = (t) => { m.textContent = t; m.hidden = false; };
      if (setup && p !== A.$('#lp2').value) return err('Las contraseñas no coinciden.');
      try { await A.api('POST', setup ? 'setup' : 'login', { user: u, password: p }); boot(); } catch (er) { err(er.message); }
    });
  }
  A.onLoggedOut = () => { if (!A.$('#lf')) loginScreen({ setup: false }, 'Tu sesión terminó. Entra de nuevo.'); };

  /* ---------- estructura ---------- */
  const ICON = { home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', inbox: 'M4 4h16l2 9v7H2v-7zm0 9h5l1 3h4l1-3h5', users: 'M16 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M18 14a6 6 0 014 7', doc: 'M6 2h9l5 5v15H6zm8 0v6h6M9 13h8M9 17h8', map: 'M9 3l6 2 6-2v16l-6 2-6-2-6 2V5zM9 3v16M15 5v16' };
  const icon = (n) => (n ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>` : '<span class="dot"></span>');
  function shell() {
    app.innerHTML = `<div class="shell"><aside class="side" id="side"><a class="side__brand" href="#/"><img src="/assets/logo-mark-light.png" alt="" width="34"><span><b>Entre Nieblas</b><small>Panel de administración</small></span></a>
      <nav aria-label="Panel">${NAV.map(([g, items]) => `${g ? `<h2>${E(g)}</h2>` : ''}<ul>${items.map(([h, l, i]) => `<li><a href="${h}" data-nav="${h}">${icon(i)}<span>${E(l)}</span><em class="cnt" data-cnt="${h}" hidden></em></a></li>`).join('')}</ul>`).join('')}</nav>
      <div class="side__f"><a href="/" target="_blank" rel="noopener">Ver el sitio ↗</a><button type="button" id="logout">Cerrar sesión</button></div></aside>
      <div class="main"><div class="topbar"><button type="button" class="burger" id="burger" aria-label="Menú" aria-expanded="false"><span></span><span></span><span></span></button><b>Panel Entre Nieblas</b></div><main id="main" tabindex="-1"></main></div><div class="scrim" id="scrim"></div></div>`;
    const side = A.$('#side'); const open = (v) => { side.classList.toggle('is-open', v); A.$('#scrim').classList.toggle('is-on', v); A.$('#burger').setAttribute('aria-expanded', String(v)); };
    A.$('#burger').addEventListener('click', () => open(!side.classList.contains('is-open'))); A.$('#scrim').addEventListener('click', () => open(false)); side.addEventListener('click', (e) => { if (e.target.closest('a[data-nav]')) open(false); });
    A.$('#logout').addEventListener('click', async () => { try { await A.api('POST', 'logout'); } catch (e) { /* igual se sale */ } A.dirty = false; location.hash = ''; boot(); });
  }
  async function counters() {
    try { const r = await A.api('GET', 'requests'); const n = r.filter((x) => x.status === 'nueva').length; const c = A.$('[data-cnt="#/solicitudes"]'); if (c) { c.hidden = !n; c.textContent = n; } } catch (e) { /* sin contador */ }
  }

  /* ---------- rutas ---------- */
  A.render = async function () {
    const main = A.$('#main'); if (!main) return;
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); const key = parts.join('/');
    let page = A.pages[key], args = [];
    if (!page && parts[0] && A.pages[parts[0]]) { page = A.pages[parts[0]]; args = parts.slice(1); }
    const href = '#/' + (parts[0] === 'doc' ? '' : key);   // un documento abierto no resalta ningún ítem del menú
    A.$$('[data-nav]').forEach((a) => a.classList.toggle('is-on', a.dataset.nav === href || (a.dataset.nav === '#/' && !key)));
    main.innerHTML = '<p class="loading">Cargando…</p>';
    if (!page) { main.innerHTML = '<p class="empty">Esta sección no existe. <a href="#/">Volver al resumen</a></p>'; return; }
    try { await page(main, args); } catch (e) { console.error(e); if (e.status !== 401) main.innerHTML = `<p class="empty">No se pudo cargar: ${E(e.message)}</p>`; }
    document.title = (A.$('h1', main) ? A.$('h1', main).textContent + ' · ' : '') + 'Panel Entre Nieblas';
    window.scrollTo(0, 0); main.focus({ preventScroll: true }); counters();
  };
  window.addEventListener('hashchange', async () => {
    if (A.suppress) { A.suppress = false; return; }
    if (A.dirty && !(await A.confirm('Si sales ahora se pierden los cambios que no has guardado.', { title: '¿Salir sin guardar?', yes: 'Salir sin guardar', no: 'Quedarme', danger: true }))) { A.suppress = true; location.hash = A.lastHash || '#/'; return; }
    A.dirty = false; A.lastHash = location.hash; A.render();
  });
  window.addEventListener('beforeunload', (e) => { if (A.dirty) { e.preventDefault(); e.returnValue = ''; } });

  async function boot() {
    let s; try { s = await A.api('GET', 'session'); } catch (e) { if (e.status) { app.innerHTML = `<main class="login"><div class="login__card"><h1>El panel no está disponible</h1><p class="msg">${E(e.message)}</p></div></main>`; return; } app.innerHTML = '<main class="login"><div class="login__card"><h1>Sin conexión con el servidor</h1><p class="msg">El panel necesita el servidor de Entre Nieblas (<code>node serve.js</code>). No funciona desde un hosting estático.</p></div></main>'; return; }
    if (!s.authed) return loginScreen(s);
    A.snapshotBase(); A.co = null; try { await Promise.all([A.loadContent(), A.getCompany()]); } catch (e) { if (e.status !== 401) app.innerHTML = `<main class="login"><div class="login__card"><h1>No se pudo cargar el panel</h1><p class="msg">${E(e.message)}</p></div></main>`; return; }
    shell(); A.lastHash = location.hash; A.render();
  }
  boot();
})();
