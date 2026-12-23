#!/usr/bin/env node
/* Crea o cambia la cuenta de administración desde la terminal:  node tools/admin-user.js <usuario>
 * (también puedes crearla desde http://127.0.0.1:PUERTO/admin/ la primera vez, estando en el mismo computador). */
const readline = require('readline');
const auth = require('../server/auth');
const user = process.argv[2];
if (!user) { console.error('Uso: node tools/admin-user.js <usuario>'); process.exit(1); }
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl._writeToOutput = function (s) { if (!this._muted) process.stdout.write(s); };   // no muestra lo que escribes
rl.question('Contraseña (mínimo 8 caracteres): ', (pw) => {
  rl.close(); process.stdout.write('\n');
  if (pw.length < 8) { console.error('La contraseña necesita al menos 8 caracteres.'); process.exit(1); }
  auth.setCredentials(user, pw).then(() => console.log('Listo: cuenta «' + user + '» guardada en Supabase'), (e) => { console.error('No se pudo guardar la cuenta: ' + e.message); process.exit(1); });
});
rl._muted = true;
