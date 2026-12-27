// Prueft die Karten: Tore, Figuren, Schilder, Erreichbarkeit. Aufruf: node tools/kartentest.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = ['00_inhalte', '01_gfx', '05_welt', '05a_biotope', '05e_wege_wald_stufen', '05e_wege_tief_kueste', '05d_gebiete', '05e_hallen'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { KARTEN, FEST } = new Function(src + ';return {KARTEN,FEST};')();
let fehler = 0; const sag = (t) => { fehler++; console.log('FEHLER ' + t); };
const frei = (k, x, y) => y >= 0 && x >= 0 && y < k.h && x < k.w && !FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L';
for (const id in KARTEN) for (const [x, y] of KARTEN[id].schneise || []) KARTEN[id].z[y][x] = '=';       // so, wie es nach dem Freischneiden aussieht
for (const id in KARTEN) for (const [x, y] of KARTEN[id].ebbe || []) KARTEN[id].z[y][x] = '=';           // nach dem Läuten in Altried
for (const id in KARTEN) for (const [x, y] of KARTEN[id].oeffnen || []) KARTEN[id].z[y][x] = '=';
for (const id in KARTEN) { const k = KARTEN[id]; for (const g of (k.schalter || { felder: [] }).felder) for (const [x, y] of g) k.z[y][x] = '.'; for (const p in k.strom || {}) { const [x, y] = p.split(',').map(Number); k.z[y][x] = '.'; } if (k.portale) k.netz = k.portale; if (id === 'drehhof') for (let y = 6; y < 20; y++) k.z[y][13] = k.z[y][13] === 'k' ? 'k' : '.'; if (id === 'drehhof') for (let x = 5; x < 22; x++) k.z[13][x] = '.'; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'K' && k.innen && id !== 'halle1') k.z[y][x] = '_'; }
for (const id in KARTEN) for (const e of KARTEN[id].engen || []) { const [x, y] = e.split(',').map(Number); if (frei(KARTEN[id], x, y)) sag(id + ': Enge bei ' + e + ' ist ohnehin frei'); KARTEN[id].z[y][x] = '.'; }      // Felder, an deren Ding man sich vorbeizwaengt
for (const id in KARTEN) for (const [x, y] of KARTEN[id].tuer || []) KARTEN[id].z[y][x] = '_';                 // die Tore in den Hallen, nach dem Raetsel
for (const id in KARTEN) {
  const k = KARTEN[id];
  for (const t of k.tore || []) {
    const [x, y, ziel, zx, zy] = t, ch = k.z[y] && k.z[y][x];
    if (!'Dm='.includes(ch)) sag(id + ': Tor bei ' + x + ',' + y + ' liegt auf "' + ch + '"');
    const z = KARTEN[ziel]; if (!z) { sag(id + ': Ziel ' + ziel + ' fehlt'); continue; }
    if (!frei(z, zx, zy)) sag(id + ': Ankunft in ' + ziel + ' bei ' + zx + ',' + zy + ' ist nicht begehbar ("' + (z.z[zy] && z.z[zy][zx]) + '")');
    if (!k.geheim && !k.einweg && !(z.tore || []).some(r => r[2] === id && Math.abs(r[0] - zx) + Math.abs(r[1] - zy) === 1)) sag(id + ': neben der Ankunft in ' + ziel + ' (' + zx + ',' + zy + ') liegt kein Tor zurück');
  }
  for (const f of k.figuren || []) { if (!frei(k, f.x, f.y)) sag(id + ': Figur ' + f.id + ' steht auf "' + k.z[f.y][f.x] + '"'); if ((k.tore || []).some(t => t[0] === f.x && t[1] === f.y)) sag(id + ': Figur ' + f.id + ' steht im Tor'); }
  for (const s in k.schilder || {}) { const [x, y] = s.split(',').map(Number); if (k.z[y][x] !== 'S') sag(id + ': Schildtext bei ' + s + ' ohne Schild'); }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'S' && !(k.schilder || {})[x + ',' + y]) sag(id + ': Schild bei ' + x + ',' + y + ' ohne Text');
  for (const it of k.items || []) if (k.z[it.y][it.x] !== 'T') sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ohne Zeichen T');
  for (const b of k.briefe || []) { if (!frei(k, b.x, b.y)) sag(id + ': Brief ' + b.nr + ' liegt auf "' + k.z[b.y][b.x] + '"'); if ((k.figuren || []).some(f => f.x === b.x && f.y === b.y)) sag(id + ': Brief ' + b.nr + ' liegt unter einer Figur'); if ((k.tore || []).some(t => Math.abs(t[0] - b.x) + Math.abs(t[1] - b.y) <= 1 && !(t[0] === b.x && t[1] === b.y) && false)) sag(id + ': Brief vor einem Tor'); }
  const belegt = {}; for (const f of k.figuren || []) { const key = f.x + ',' + f.y; if (belegt[key]) sag(id + ': zwei Figuren auf ' + key + ' (' + belegt[key] + ', ' + f.id + ')'); belegt[key] = f.id; }
  // alle Tore von einem Tor aus erreichbar (Ankunftsfelder der Gegenseite)
  const start = (k.tore || [])[0]; if (!start) continue;
  const steht = new Set((k.figuren || []).filter(f => f.id !== 'wache' && !f.nurBis).map(f => f.x + ',' + f.y));      // Figuren versperren ihr Feld, der Torwächter geht später weg
  const seen = new Set([start[0] + ',' + start[1]]), offen = [[start[0], start[1]]];
  while (offen.length) { const [x, y] = offen.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, key = a + ',' + b; if (seen.has(key)) continue; const tor = (k.tore || []).some(t => t[0] === a && t[1] === b); if ((frei(k, a, b) && !steht.has(key)) || tor) { seen.add(key); if (!tor || frei(k, a, b)) offen.push([a, b]); } } for (const [p, q] of k.netz || []) for (const [v, n] of [[p, q], [q, p]]) if (v[0] === x && v[1] === y && !seen.has(n[0] + ',' + n[1])) { seen.add(n[0] + ',' + n[1]); offen.push(n); } }
  for (const t of k.tore) if (!(id === 'tempel1' && t[2] === 'tempel3') && !seen.has(t[0] + ',' + t[1])) sag(id + ': Tor bei ' + t[0] + ',' + t[1] + ' ist nicht erreichbar');
  for (const it of k.items || []) if (!/W$/.test(it.flag) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((it.x + dx) + ',' + (it.y + dy)))) sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ist nicht erreichbar');      // W am Ende: liegt im Wasser, nur schwimmend (js/05e_hallen.js)
  for (const b of k.briefe || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((b.x + dx) + ',' + (b.y + dy)))) sag(id + ': Brief ' + b.nr + ' ist nicht erreichbar');
  const hinterRaetsel = { halle1: ['imme'] }, wesen = k.wesen ? k.wesen.arten.map(a => a[0]) : [];  // eslint-disable-line          // erst nach dem Reim erreichbar
  for (const f of k.figuren || []) if (!(hinterRaetsel[id] || []).includes(f.id) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((f.x + dx) + ',' + (f.y + dy)))) sag(id + ': Figur ' + f.id + ' ist nicht erreichbar');
}
// Stroemung: von jedem Feld, auf dem sie einen absetzt, muss man wieder zu einem Ausgang kommen, notfalls mit einer anderen Stroemung
for (const id in KARTEN) {
  const k = KARTEN[id]; if (!k.strom) continue; const steht = new Set((k.figuren || []).filter(f => !f.nurBis).map(f => f.x + ',' + f.y)), enge = new Set(k.engen || []), geht = (x, y) => !steht.has(x + ',' + y) && (!!k.strom[x + ',' + y] || frei(k, x, y));
  const treibt = (x, y) => { for (let n = 0, d; n < 70 && (d = k.strom[x + ',' + y]) && geht(x + d[0], y + d[1]); n++) { x += d[0]; y += d[1]; } return [x, y]; };
  for (const e of new Set(Object.keys(k.strom).map(p => treibt(...p.split(',').map(Number)).join()))) {
    const da = new Set([e]), offen = [e]; let raus = false; while (offen.length && !raus) { const [x, y] = offen.pop().split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let a = x + dx, b = y + dy; if (k.tore.some(t => t[0] === a && t[1] === b)) { raus = true; break; } if (!geht(a, b)) continue; if (enge.has(a + ',' + b)) { if (dy || !geht(a + dx, b)) continue; a += dx; } [a, b] = treibt(a, b); const q = a + ',' + b; if (!da.has(q)) { da.add(q); offen.push(q); } } }
    if (!raus) sag(id + ': die Strömung endet bei ' + e + ', von dort führt kein Weg hinaus');
  }
}
// Anlauf: vor jeder Kante im netz muss der Anlauf in beide Richtungen wirklich Platz haben. Gras, Dinge und Figuren zaehlen als Hindernis. Und von jedem Feld kommt man wieder zum Tor
for (const id in KARTEN) {
  const k = KARTEN[id]; if (!k.anlauf) continue; const steht = new Set((k.figuren || []).filter(f => !f.nurBis).map(f => f.x + ',' + f.y)), geht = (x, y) => frei(k, x, y) && !steht.has(x + ',' + y), at = (x, y) => (k.z[y] || [])[x], platz = (x, y, dx, dy) => { let n = 0; while (n < k.anlauf && at(x, y) !== ',' && geht(x - dx, y - dy)) { n++; x -= dx; y -= dy; } return n; };
  const sprung = (x, y, dx, dy) => { let n = 1; while (at(x + dx * n, y + dy * n) === '~') n++; return n > 1 && geht(x + dx * n, y + dy * n) && platz(x, y, dx, dy) >= n - 1 ? n : 0; };
  for (const [p, q] of k.netz) for (const [a, b] of [[p, q], [q, p]]) { const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), s = sprung(a[0], a[1], dx, dy); if (s !== n) sag(id + ': Sprung ' + a + ' nach ' + b + ' braucht ' + (n - 1) + ' Schritte Anlauf, Platz ist für ' + platz(a[0], a[1], dx, dy)); }
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], weiter = (x, y) => D.map(([dx, dy]) => geht(x + dx, y + dy) ? [x + dx, y + dy] : ((n) => n ? [x + dx * n, y + dy * n] : null)(sprung(x, y, dx, dy))).filter(Boolean), alle = (v) => { const da = new Map([[v.join(), v]]); for (const [, [x, y]] of da) for (const n of weiter(x, y)) if (!da.has(n.join())) da.set(n.join(), n); return da; };
  const [tx, ty] = k.tore[0], start = [tx, ty === 0 ? 1 : ty - 1], da = alle(start); for (const [e, v] of da) if (!alle(v).has(start.join())) sag(id + ': von ' + e + ' führt kein Weg zurück zum Tor');
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (geht(x, y) && !da.has(x + ',' + y) && at(x, y) !== '=') sag(id + ': Feld ' + x + ',' + y + ' ist auch mit Anlauf nicht zu erreichen');
}
// Ausgaenge am Rand: jedes Wegfeld fuehrt hinaus, und zwei verschiedene Ausgaenge haben Wald zwischen sich
for (const id in KARTEN) { const k = KARTEN[id]; if (k.innen) continue; for (const y of [0, k.h - 1]) { let vor = null; for (let x = 0; x < k.w; x++) { if (FEST.includes(k.z[y][x])) continue; const t = k.tore.find(t => t[0] === x && t[1] === y); if (!t) { sag(id + ': Wegfeld am Rand ohne Ausgang bei ' + x + ',' + y); continue; } if (vor && vor[1] !== t[2] && x - vor[0] < 3) sag(id + ': Ausgaenge nach ' + vor[1] + ' und ' + t[2] + ' liegen aneinander'); vor = [x, t[2]]; } } }
console.log(fehler ? fehler + ' Fehler' : 'Karten in Ordnung: ' + Object.keys(KARTEN).length);
process.exit(fehler ? 1 : 0);
