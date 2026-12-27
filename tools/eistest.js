// Prueft das Eis (Feld %): Von jedem Feld, auf dem man stehen bleiben kann, muss es wieder zu einem Tor gehen, und jedes Tor muss erreichbar sein.
// Aufruf: node tools/eistest.js [karte ...]   Mit Kartennamen zeichnet es auch, wo man zum Stehen kommt (o). tools/kartentest.js ruft die Pruefung mit auf.
const N4 = [[0, 1], [0, -1], [-1, 0], [1, 0]];
function eisStand(k, FEST, wie) {                    // wie: { leute, funde, wege } - was gerade im Weg steht
  const zu = new Set(), tor = new Set((k.tore || []).map(t => t[0] + ',' + t[1])); if (wie.leute) for (const f of k.figuren || []) zu.add(f.x + ',' + f.y); if (wie.wege) for (const w of k.wege || []) zu.add(w.x + ',' + w.y);
  const weich = new Set(wie.funde ? [] : (k.items || []).map(i => i.x + ',' + i.y)), c = (x, y) => weich.has(x + ',' + y) ? '.' : (k.z[y] || [])[x];
  const frei = (x, y) => { const f = c(x, y); return tor.has(x + ',' + y) || f !== undefined && !FEST.includes(f) && f !== 'L' && !zu.has(x + ',' + y); };
  const schritt = (x, y, [dx, dy]) => {
    let a = x + dx, b = y + dy; if (c(a, b) === 'L' && dy === 1 && frei(a, b + 1)) b++; else if (!frei(a, b)) return null;
    while (c(a, b) === '%' && !tor.has(a + ',' + b) && frei(a + dx, b + dy)) { a += dx; b += dy; } return [a, b];
  };
  const start = (k.tore || []).map(t => N4.map(([p, q]) => [t[0] + p, t[1] + q]).find(([x, y]) => frei(x, y) && !tor.has(x + ',' + y))).filter(Boolean);
  const kanten = {}, offen = start.slice(0, 1).concat((k.geheim || k.einweg) ? start.slice(1) : []); const ab = (L) => { const seen = new Set(), o = L.map(p => p.join()); while (o.length) { const key = o.pop(); if (seen.has(key)) continue; seen.add(key); if (tor.has(key)) continue; const [x, y] = key.split(',').map(Number); if (!kanten[key]) { kanten[key] = N4.map(d => schritt(x, y, d)).filter(Boolean).map(p => p.join()); for (const [v, n] of k.portale || []) for (const [p, q] of [[v, n], [n, v]]) if (p.join() === key) kanten[key].push(q.join()); } o.push(...kanten[key]); } return seen; };
  const vonAllen = ab(start), vomErsten = ab(offen), zurueck = {}; for (const a in kanten) for (const b of kanten[a]) (zurueck[b] = zurueck[b] || []).push(a);
  const gut = new Set(), o = [...tor]; while (o.length) { const p = o.pop(); if (gut.has(p)) continue; gut.add(p); o.push(...(zurueck[p] || [])); }
  return { falle: [...vonAllen].filter(p => !gut.has(p)), zuTor: (k.tore || []).filter(t => !vomErsten.has(t[0] + ',' + t[1])), steht: vonAllen };
}
function mitMatte(k) {                                // Innenraum, an den noch keine Tuer fuehrt: die Fussmatten der untersten Mattenzeile gelten als Tor
  if ((k.tore || []).length) return k; for (let y = k.z.length - 1; y >= 0; y--) { const m = [...k.z[y]].map((c, x) => c === 'm' ? [x, y, 'draußen', 0, 0] : null).filter(Boolean); if (m.length) return Object.assign({}, k, { tore: m }); } return k;
}
function pruefeEis(KARTEN, FEST, nur) {
  const f = []; for (const id in KARTEN) {
    const k = mitMatte(KARTEN[id]); if (nur && !nur.includes(id)) continue; if (!k.z.some(r => r.includes('%'))) continue;
    if (!(k.tore || []).length) { f.push(id + ': Karte mit Eis, aber ohne Tor und ohne Fußmatte'); continue; }
    for (const g of k.figuren || []) if (k.z[g.y][g.x] === '%') f.push(id + ': Figur ' + g.id + ' steht auf Eis');
    for (const t of k.tore || []) if (k.z[t[1]][t[0]] === '%') f.push(id + ': Tor bei ' + t[0] + ',' + t[1] + ' liegt auf Eis');
    const schon = new Set(); for (let n = 0; n < 8; n++) {
      const wie = { leute: !(n & 1), funde: !(n & 2), wege: !(n & 4) }, e = eisStand(k, FEST, wie), lage = [wie.leute ? 'mit Leuten' : 'ohne Leute', wie.funde ? 'Funde liegen' : 'Funde weg', wie.wege ? 'Felsen fest' : 'Felsen weg'].join(', ');
      if (e.falle.length && !schon.has('f')) { schon.add('f'); f.push(id + ': vom Eis kommt man nicht mehr weg bei ' + e.falle.slice(0, 5).join(' ') + ' (' + lage + ')'); }
      for (const t of e.zuTor) if (!schon.has(t[2])) { schon.add(t[2]); f.push(id + ': Tor nach ' + t[2] + ' bei ' + t[0] + ',' + t[1] + ' ist über das Eis nicht erreichbar (' + lage + ')'); }
      for (const [wasL, was] of [[wie.funde ? k.items || [] : [], 'Fund'], [wie.leute ? k.figuren || [] : [], 'Figur']]) for (const i of wasL) if (!(k.schwimm && was === 'Fund') && !N4.some(([p, q]) => e.steht.has((i.x + p) + ',' + (i.y + q))) && !(wie.wege && (k.wege || []).length) && !schon.has(was + i.x + ',' + i.y)) { schon.add(was + i.x + ',' + i.y); f.push(id + ': ' + was + ' bei ' + i.x + ',' + i.y + ' ist über das Eis nicht erreichbar (' + lage + ')'); }
    }
  } return f;
}
module.exports = { pruefeEis, eisStand };
if (require.main === module) {
  const fs = require('fs'), path = require('path'), src = ['00_inhalte', '01_gfx', '05_welt', '05a_biotope', '05e_heide', '05e_frost', '05e_sand', '05e_asche', '05e_hallen', '05f_halle_heide', '05f_halle_frost', '05f_halle_kueste', '05f_halle_sand', '05f_halle_asche', '05f_kaufhaus', '05g_heide', '05g_heide_innen', '05g_frost', '05g_frost_innen', '05g_sand', '05g_sand_innen', '05g_asche', '05g_asche_innen', '05d_gebiete'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n');
  const { KARTEN, FEST } = new Function(src + ';return {KARTEN,FEST};')(), nur = process.argv.slice(2), f = pruefeEis(KARTEN, FEST, nur.length ? nur : null);
  for (const id of nur) { const k = KARTEN[id]; if (!k) { console.log(id + ' gibt es nicht'); continue; } const e = eisStand(mitMatte(k), FEST, { leute: true, funde: true, wege: true }); console.log(id); k.z.forEach((r, y) => console.log(r.map((c, x) => c === '%' && e.steht.has(x + ',' + y) ? 'o' : c).join(''))); }
  f.forEach(t => console.log('FEHLER ' + t)); console.log(f.length ? f.length + ' Fehler' : 'Eis in Ordnung: ' + Object.values(KARTEN).filter(k => k.z.some(r => r.includes('%'))).length + ' Karten mit Eis'); process.exit(f.length ? 1 : 0);
}
