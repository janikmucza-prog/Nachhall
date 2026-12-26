// Neue Fassung: erhoeht die Nummer in js/09_update.js und version.json. Aufruf: node tools/version.js [--pruefe]
const fs = require('fs'), path = require('path'), r = path.join(__dirname, '..'), j = r + '/js/09_update.js', v = r + '/version.json';
let s = fs.readFileSync(j, 'utf8'); const n = +s.match(/const SPIEL_V = (\d+);/)[1];
if (process.argv.includes('--pruefe')) { const ok = JSON.parse(fs.readFileSync(v, 'utf8')).v === n; console.log(ok ? 'Fassung ' + n : 'FEHLER: Nummern verschieden'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(j, s.replace(/const SPIEL_V = \d+;/, 'const SPIEL_V = ' + (n + 1) + ';')); fs.writeFileSync(v, JSON.stringify({ v: n + 1 }) + '\n'); console.log('Fassung ' + (n + 1));
