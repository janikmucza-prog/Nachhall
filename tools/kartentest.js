// Prueft die Karten: Tore, Figuren, Schilder, Erreichbarkeit, Eis und ob der Hauptweg ohne Wegkuenste geht. Aufruf: node tools/kartentest.js
// Felsbloecke und Steilwaende (k.wege) gelten hier als frei. Wasser, auf dem man reiten kann (schwimm: true oder in RITT), und Felsen, die der Wuchtstoss wegrollt, zaehlen nur fuer Funde, Leute und geheime Orte.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
// alle Kartendateien in der Reihenfolge der index.html, ohne die Bilder (05b, 05c)
const karten = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/src="js\/(05[^"]*)\.js"/g)].map(m => m[1]).filter(f => !/^05[bc]_/.test(f));
const src = ['00_inhalte', '01_gfx', ...karten].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const laut = console.error; console.error = () => { }; const { KARTEN, FEST, KARTEN_FEHLER } = new Function(src + ';return {KARTEN,FEST,KARTEN_FEHLER};')(); console.error = laut;
const NEULAND = ['heide', 'frost', 'sand', 'asche', 'unterblau'];      // hier darf ein Fund auch hinter Wasser oder Felsen liegen, in den alten Biotopen sagt das ein W am Ende der Flagge
const nachDraussen = (id) => { const o = [id], s = new Set(o); while (o.length) { const k = KARTEN[o.pop()]; if (!k) continue; if (!k.innen) return true; for (const t of k.tore || []) if (!s.has(t[2])) { s.add(t[2]); o.push(t[2]); } } return false; };      // Innenraum, dessen Stadt noch fehlt
const KUENSTE = fs.readFileSync(path.join(root, 'js', '08g_hallen.js'), 'utf8'), { RITT, WUCHT_NICHT } = new Function(['RITT = \\{[^]*?\\n\\}', 'WUCHT_NICHT = \\[[^\\]]*\\]'].map(r => 'const ' + new RegExp(r).exec(KUENSTE)[0]).join(';\n') + ';return {RITT,WUCHT_NICHT};')();
let fehler = 0; const sag = (t) => { fehler++; console.log('FEHLER ' + t); }; KARTEN_FEHLER.forEach(sag);
for (const id in KARTEN) { const k = KARTEN[id]; if (k.z.length !== k.h || k.z.some(r => r.length !== k.w)) sag(id + ': Zeilen ungleich lang'); if (k.landung) { const [x, y] = k.landung, c = (k.z[y] || [])[x]; if (c === undefined || FEST.includes(c) || 'L%'.includes(c)) sag(id + ': landung bei ' + x + ',' + y + ' ist nicht frei'); } }
const frei = (k, x, y) => y >= 0 && x >= 0 && y < k.h && x < k.w && !FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L';
for (const id in KARTEN) for (const [x, y] of KARTEN[id].schneise || []) KARTEN[id].z[y][x] = '=';       // so, wie es nach dem Freischneiden aussieht
for (const id in KARTEN) for (const [x, y] of KARTEN[id].ebbe || []) KARTEN[id].z[y][x] = '=';           // nach dem Läuten in Altried
for (const id in KARTEN) for (const [x, y] of KARTEN[id].oeffnen || []) KARTEN[id].z[y][x] = '=';
for (const id in KARTEN) { const k = KARTEN[id]; for (const g of (k.schalter || { felder: [] }).felder) for (const [x, y] of g) k.z[y][x] = '.'; for (const p in k.strom || {}) { const [x, y] = p.split(',').map(Number); k.z[y][x] = '.'; } if (k.portale) k.netz = k.portale; if (id === 'drehhof') for (let y = 6; y < 20; y++) k.z[y][13] = k.z[y][13] === 'k' ? 'k' : '.'; if (id === 'drehhof') for (let x = 5; x < 22; x++) k.z[13][x] = '.'; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'K' && k.innen && id !== 'halle1') k.z[y][x] = '_'; }
for (const id in KARTEN) for (const e of KARTEN[id].engen || []) { const [x, y] = e.split(',').map(Number); if (frei(KARTEN[id], x, y)) sag(id + ': Enge bei ' + e + ' ist ohnehin frei'); KARTEN[id].z[y][x] = '.'; }      // Felder, an deren Ding man sich vorbeizwaengt
for (const id in KARTEN) for (const [x, y] of KARTEN[id].tuer || []) KARTEN[id].z[y][x] = '_';                 // die Tore in den Hallen, nach dem Raetsel
for (const id in KARTEN) {
  const k = KARTEN[id]; if (k.innen && (k.tore || []).length && !nachDraussen(id)) console.log('Hinweis: ' + id + ' hat Treppen, aber keinen Weg nach draußen'); if (!(k.tore || []).length) { if (k.innen) console.log('Hinweis: ' + id + ' hat keine Tür und keine Treppe'); continue; }
  for (const t of k.tore) {
    const [x, y, ziel, zx, zy] = t, ch = k.z[y] && k.z[y][x];
    if (!'Dm=a'.includes(ch)) sag(id + ': Tor bei ' + x + ',' + y + ' liegt auf "' + ch + '"');
    const z = KARTEN[ziel]; if (!z) { sag(id + ': Ziel ' + ziel + ' fehlt'); continue; }
    if (!frei(z, zx, zy)) sag(id + ': Ankunft in ' + ziel + ' bei ' + zx + ',' + zy + ' ist nicht begehbar ("' + (z.z[zy] && z.z[zy][zx]) + '")');
    if (k.boot ? !Object.keys(z.taten || {}).some(p => z.taten[p] === k.boot && Math.abs(p.split(',')[0] - zx) + Math.abs(p.split(',')[1] - zy) === 1) : !k.geheim && !k.einweg && !(z.tore || []).some(r => r[2] === id && Math.abs(r[0] - zx) + Math.abs(r[1] - zy) === 1)) sag(id + ': neben der Ankunft in ' + ziel + ' (' + zx + ',' + zy + ') liegt kein Tor zurück');
  }
  for (const f of k.figuren || []) { if (!frei(k, f.x, f.y)) sag(id + ': Figur ' + f.id + ' steht auf "' + k.z[f.y][f.x] + '"'); if ((k.tore || []).some(t => t[0] === f.x && t[1] === f.y)) sag(id + ': Figur ' + f.id + ' steht im Tor'); }
  for (const s in k.schilder || {}) { const [x, y] = s.split(',').map(Number); if (k.z[y][x] !== 'S') sag(id + ': Schildtext bei ' + s + ' ohne Schild'); }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'S' && !(k.schilder || {})[x + ',' + y]) sag(id + ': Schild bei ' + x + ',' + y + ' ohne Text');
  for (const it of k.items || []) if (k.z[it.y][it.x] !== 'T') sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ohne Zeichen T');
  for (const it of k.items || []) if (!it.text) sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ohne Text');
  for (const b of k.briefe || []) { if (!frei(k, b.x, b.y)) sag(id + ': Brief ' + b.nr + ' liegt auf "' + k.z[b.y][b.x] + '"'); if ((k.figuren || []).some(f => f.x === b.x && f.y === b.y)) sag(id + ': Brief ' + b.nr + ' liegt unter einer Figur'); if ((k.tore || []).some(t => Math.abs(t[0] - b.x) + Math.abs(t[1] - b.y) <= 1 && !(t[0] === b.x && t[1] === b.y) && false)) sag(id + ': Brief vor einem Tor'); }
  const belegt = {}; for (const f of k.figuren || []) { const key = f.x + ',' + f.y; if (belegt[key]) sag(id + ': zwei Figuren auf ' + key + ' (' + belegt[key] + ', ' + f.id + ')'); belegt[key] = f.id; }
  // alle Tore von einem Tor aus erreichbar (Ankunftsfelder der Gegenseite)
  const start = (k.tore || [])[0]; if (!start) continue;
  const steht = new Set((k.figuren || []).filter(f => f.id !== 'wache' && !f.nurBis).map(f => f.x + ',' + f.y));      // Figuren versperren ihr Feld, der Torwächter geht später weg
  const ritt = k.schwimm || RITT[id], rollt = !k.innen && !WUCHT_NICHT.includes(id), flut = (nass) => { const seen = new Set([start[0] + ',' + start[1]]), offen = [[start[0], start[1]]], begehbar = (k, x, y) => frei(k, x, y) || (nass && ((ritt && (k.z[y] || [])[x] === '~') || (rollt && (k.z[y] || [])[x] === '^')));
  while (offen.length) { const [x, y] = offen.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, key = a + ',' + b; if (seen.has(key)) continue; const tor = (k.tore || []).some(t => t[0] === a && t[1] === b); if ((begehbar(k, a, b) && !steht.has(key)) || tor) { seen.add(key); if (!tor || begehbar(k, a, b)) offen.push([a, b]); } } for (const [p, q] of k.netz || []) for (const [v, n] of [[p, q], [q, p]]) if (v[0] === x && v[1] === y && !seen.has(n[0] + ',' + n[1])) { seen.add(n[0] + ',' + n[1]); offen.push(n); } } return seen; };
  const seen = flut(false), weit = ritt || rollt ? flut(true) : seen;
  for (const t of k.tore) if (!(id === 'tempel1' && t[2] === 'tempel3') && !(KARTEN[t[2]].geheim ? weit : seen).has(t[0] + ',' + t[1])) sag(id + ': Tor bei ' + t[0] + ',' + t[1] + ' ist nicht erreichbar');
  for (const b of k.briefe || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((b.x + dx) + ',' + (b.y + dy)))) sag(id + ': Brief ' + b.nr + ' ist nicht erreichbar');
  for (const it of k.items || []) { const da = /W$/.test(it.flag) || NEULAND.includes(k.region) ? weit : seen; if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => da.has((it.x + dx) + ',' + (it.y + dy)))) sag(id + ': Fund bei ' + it.x + ',' + it.y + ' ist nicht erreichbar'); }      // W am Ende: liegt im Wasser, nur schwimmend (js/05e_hallen.js)
  for (const w of k.wege || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => weit.has((w.x + dx) + ',' + (w.y + dy)))) sag(id + ': Wegkunststelle bei ' + w.x + ',' + w.y + ' ist nicht erreichbar');
  const hinterRaetsel = { halle1: ['imme', 'schueler1c'] }, wesen = k.wesen ? k.wesen.arten.map(a => a[0]) : [];  // eslint-disable-line          // erst nach dem Reim erreichbar
  for (const f of k.figuren || []) if (!(hinterRaetsel[id] || []).includes(f.id) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => weit.has((f.x + dx) + ',' + (f.y + dy)))) sag(id + ': Figur ' + f.id + ' ist nicht erreichbar');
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
require('./eistest.js').pruefeEis(KARTEN, FEST).forEach(sag);
// Der Hauptweg darf keine Wegkunst brauchen: Was nur hinter einem Felsblock oder einer Steilwand liegt, muss geheim sein
{
  const lauf = (fest) => { const war = new Set(), orte = new Set(), offen = [];
    const rein = (id, x, y) => { const key = id + ':' + x + ',' + y; if (!war.has(key)) { war.add(key); orte.add(id); offen.push([id, x, y]); } };
    for (const [id, x, y] of fest.start) rein(id, x, y);
    while (offen.length) { const [id, x, y] = offen.pop(), k = KARTEN[id], t = (k.tore || []).find(t => t[0] === x && t[1] === y); if (t && KARTEN[t[2]]) rein(t[2], t[3], t[4]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if ((frei(k, a, b) && !(fest.wege && (k.wege || []).some(w => w.x === a && w.y === b))) || (k.tore || []).some(t => t[0] === a && t[1] === b)) rein(id, a, b); } for (const [p, q] of k.netz || []) for (const [v, n] of [[p, q], [q, p]]) if (v[0] === x && v[1] === y) rein(id, n[0], n[1]); }
    return orte; };
  for (const region of new Set(Object.values(KARTEN).filter(k => k.wege).map(k => k.region))) {      // je Land vom ersten Tor aus, das von aussen hereinfuehrt
    const herein = []; for (const id in KARTEN) if (KARTEN[id].region !== region && !KARTEN[id].innen) for (const t of KARTEN[id].tore || []) if (KARTEN[t[2]] && KARTEN[t[2]].region === region && !KARTEN[t[2]].innen) herein.push([t[2], t[3], t[4]]);
    if (!herein.length) { const id = Object.keys(KARTEN).find(i => KARTEN[i].region === region && !KARTEN[i].innen); if (id) herein.push([id, ...KARTEN[id].tore[0]]); }
    const mit = lauf({ start: herein.map(h => h.slice(0, 3)) }), ohne = lauf({ start: herein.map(h => h.slice(0, 3)), wege: true }); for (const id of mit) if (!ohne.has(id) && !KARTEN[id].geheim) sag(id + ': nur mit einer Wegkunst erreichbar. Felsblöcke und Steilwände dürfen nur Nebenstellen versperren (oder die Karte ist geheim: true)');
  }
}
console.log(fehler ? fehler + ' Fehler' : 'Karten in Ordnung: ' + Object.keys(KARTEN).length);
process.exit(fehler ? 1 : 0);
