// Prueft die Karten: Tore, Figuren, Schilder, Erreichbarkeit. Aufruf: node tools/kartentest.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = ['01_gfx', '05_welt'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { KARTEN, FEST } = new Function(src + ';return {KARTEN,FEST};')();
let fehler = 0; const sag = (t) => { fehler++; console.log('FEHLER ' + t); };
const frei = (k, x, y) => y >= 0 && x >= 0 && y < k.h && x < k.w && !FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L';
for (const id in KARTEN) {
  const k = KARTEN[id];
  for (const t of k.tore || []) {
    const [x, y, ziel, zx, zy] = t, ch = k.z[y] && k.z[y][x];
    if (!'Dm='.includes(ch)) sag(id + ': Tor bei ' + x + ',' + y + ' liegt auf "' + ch + '"');
    const z = KARTEN[ziel]; if (!z) { sag(id + ': Ziel ' + ziel + ' fehlt'); continue; }
    if (!frei(z, zx, zy)) sag(id + ': Ankunft in ' + ziel + ' bei ' + zx + ',' + zy + ' ist nicht begehbar ("' + (z.z[zy] && z.z[zy][zx]) + '")');
    if (!(z.tore || []).some(r => r[2] === id && Math.abs(r[0] - zx) + Math.abs(r[1] - zy) === 1)) sag(id + ': neben der Ankunft in ' + ziel + ' (' + zx + ',' + zy + ') liegt kein Tor zurück');
  }
  for (const f of k.figuren || []) { if (!frei(k, f.x, f.y)) sag(id + ': Figur ' + f.id + ' steht auf "' + k.z[f.y][f.x] + '"'); if ((k.tore || []).some(t => t[0] === f.x && t[1] === f.y)) sag(id + ': Figur ' + f.id + ' steht im Tor'); }
  for (const s in k.schilder || {}) { const [x, y] = s.split(',').map(Number); if (k.z[y][x] !== 'S') sag(id + ': Schildtext bei ' + s + ' ohne Schild'); }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'S' && !(k.schilder || {})[x + ',' + y]) sag(id + ': Schild bei ' + x + ',' + y + ' ohne Text');
  for (const it of k.items || []) if (k.z[it.y][it.x] !== 'T') sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ohne Zeichen T');
  // alle Tore von einem Tor aus erreichbar (Ankunftsfelder der Gegenseite)
  const start = (k.tore || [])[0]; if (!start) continue;
  const seen = new Set([start[0] + ',' + start[1]]), offen = [[start[0], start[1]]];
  while (offen.length) { const [x, y] = offen.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, key = a + ',' + b; if (seen.has(key)) continue; const tor = (k.tore || []).some(t => t[0] === a && t[1] === b); if (frei(k, a, b) || tor) { seen.add(key); if (!tor || frei(k, a, b)) offen.push([a, b]); } } }
  for (const t of k.tore) if (!seen.has(t[0] + ',' + t[1])) sag(id + ': Tor bei ' + t[0] + ',' + t[1] + ' ist nicht erreichbar');
  const hinterRaetsel = { halle1: ['imme'] };          // erst nach dem Reim erreichbar
  for (const f of k.figuren || []) if (!(hinterRaetsel[id] || []).includes(f.id) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((f.x + dx) + ',' + (f.y + dy)))) sag(id + ': Figur ' + f.id + ' ist nicht erreichbar');
}
console.log(fehler ? fehler + ' Fehler' : 'Karten in Ordnung: ' + Object.keys(KARTEN).length);
process.exit(fehler ? 1 : 0);
