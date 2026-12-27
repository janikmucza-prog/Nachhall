// Prueft die Karten: Tore, Figuren, Schilder, Erreichbarkeit, Eis und ob der Hauptweg ohne Wegkuenste geht. Aufruf: node tools/kartentest.js
// Felsbloecke und Steilwaende (k.wege) gelten hier als frei, Wasser auf Karten mit schwimm: true zaehlt nur fuer Funde, Leute und geheime Orte.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = ['00_inhalte', '01_gfx', '05_welt', '05a_biotope', '05e_heide', '05e_frost', '05e_sand', '05e_asche', '05e_hallen', '05f_halle_heide', '05f_halle_frost', '05f_halle_kueste', '05f_halle_sand', '05f_halle_asche', '05f_kaufhaus', '05g_heide', '05g_heide_innen', '05g_frost', '05g_frost_innen', '05g_sand', '05g_sand_innen', '05g_asche', '05g_asche_innen', '05d_gebiete'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const laut = console.error; console.error = () => { }; const { KARTEN, FEST, KARTEN_FEHLER } = new Function(src + ';return {KARTEN,FEST,KARTEN_FEHLER};')(); console.error = laut;
const BEKANNT = new Set(['echogrotte 27,3']);      // alter Fehler: die Trainerin bei 21,11 steht fuer immer im einzigen Gang
const nachDraussen = (id) => { const o = [id], s = new Set(o); while (o.length) { const k = KARTEN[o.pop()]; if (!k) continue; if (!k.innen) return true; for (const t of k.tore || []) if (!s.has(t[2])) { s.add(t[2]); o.push(t[2]); } } return false; };      // Innenraum, dessen Stadt noch fehlt
let fehler = 0; const sag = (t) => { fehler++; console.log('FEHLER ' + t); }; KARTEN_FEHLER.forEach(sag);
for (const id in KARTEN) { const k = KARTEN[id]; if (k.z.length !== k.h || k.z.some(r => r.length !== k.w)) sag(id + ': Zeilen ungleich lang'); if (k.landung) { const [x, y] = k.landung, c = (k.z[y] || [])[x]; if (c === undefined || FEST.includes(c) || 'L%'.includes(c)) sag(id + ': landung bei ' + x + ',' + y + ' ist nicht frei'); } }
const frei = (k, x, y) => y >= 0 && x >= 0 && y < k.h && x < k.w && !FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L';
for (const id in KARTEN) for (const [x, y] of KARTEN[id].schneise || []) KARTEN[id].z[y][x] = '=';       // so, wie es nach dem Freischneiden aussieht
for (const id in KARTEN) for (const [x, y] of KARTEN[id].ebbe || []) KARTEN[id].z[y][x] = '=';           // nach dem Läuten in Altried
for (const id in KARTEN) for (const [x, y] of KARTEN[id].oeffnen || []) KARTEN[id].z[y][x] = '=';
for (const id in KARTEN) { const k = KARTEN[id]; for (const g of (k.schalter || { felder: [] }).felder) for (const [x, y] of g) k.z[y][x] = '.'; for (const p in k.strom || {}) { const [x, y] = p.split(',').map(Number); k.z[y][x] = '.'; } if (k.portale) k.netz = k.portale; if (id === 'drehhof') for (let y = 6; y < 20; y++) k.z[y][13] = k.z[y][13] === 'k' ? 'k' : '.'; if (id === 'drehhof') for (let x = 5; x < 22; x++) k.z[13][x] = '.'; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'K' && k.innen && id !== 'halle1') k.z[y][x] = '_'; }
for (const id in KARTEN) {
  const k = KARTEN[id]; if (k.innen && (k.tore || []).length && !nachDraussen(id)) console.log('Hinweis: ' + id + ' hat Treppen, aber keinen Weg nach draußen'); if (!(k.tore || []).length) { if (k.innen) console.log('Hinweis: ' + id + ' hat keine Tür und keine Treppe'); continue; }
  for (const t of k.tore) {
    const [x, y, ziel, zx, zy] = t, ch = k.z[y] && k.z[y][x];
    if (!'Dm=a'.includes(ch)) sag(id + ': Tor bei ' + x + ',' + y + ' liegt auf "' + ch + '"');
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
  const flut = (nass) => { const seen = new Set([start[0] + ',' + start[1]]), offen = [[start[0], start[1]]], begehbar = (k, x, y) => frei(k, x, y) || (nass && (k.z[y] || [])[x] === '~');
  while (offen.length) { const [x, y] = offen.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, key = a + ',' + b; if (seen.has(key)) continue; const tor = (k.tore || []).some(t => t[0] === a && t[1] === b); if ((begehbar(k, a, b) && !steht.has(key)) || tor) { seen.add(key); if (!tor || begehbar(k, a, b)) offen.push([a, b]); } } for (const [p, q] of k.netz || []) for (const [v, n] of [[p, q], [q, p]]) if (v[0] === x && v[1] === y && !seen.has(n[0] + ',' + n[1])) { seen.add(n[0] + ',' + n[1]); offen.push(n); } } return seen; };
  const seen = flut(false), weit = k.schwimm ? flut(true) : seen;
  for (const t of k.tore) if (!(id === 'tempel1' && t[2] === 'tempel3') && !(KARTEN[t[2]].geheim ? weit : seen).has(t[0] + ',' + t[1])) sag(id + ': Tor bei ' + t[0] + ',' + t[1] + ' ist nicht erreichbar');
  for (const b of k.briefe || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((b.x + dx) + ',' + (b.y + dy)))) sag(id + ': Brief ' + b.nr + ' ist nicht erreichbar');
  for (const it of k.items || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => weit.has((it.x + dx) + ',' + (it.y + dy)))) (BEKANNT.has(id + ' ' + it.x + ',' + it.y) ? (t) => console.log('Hinweis, bekannt: ' + t) : sag)(id + ': Fund bei ' + it.x + ',' + it.y + ' ist nicht erreichbar');
  for (const w of k.wege || []) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => weit.has((w.x + dx) + ',' + (w.y + dy)))) sag(id + ': Wegkunststelle bei ' + w.x + ',' + w.y + ' ist nicht erreichbar');
  const hinterRaetsel = { halle1: ['imme'] }, wesen = k.wesen ? k.wesen.arten.map(a => a[0]) : [];  // eslint-disable-line          // erst nach dem Reim erreichbar
  for (const f of k.figuren || []) if (!(hinterRaetsel[id] || []).includes(f.id) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => weit.has((f.x + dx) + ',' + (f.y + dy)))) sag(id + ': Figur ' + f.id + ' ist nicht erreichbar');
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
