// Gelernt wird nach der Anlage einer Art, nicht nach dem Typ im Kampf (js/04e_typen.js). Prueft die Lernlisten aller Arten gegen die Regeln aus dem Dokument Attacken und Typen. Aufruf: node tools/lerntest.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = ['00_inhalte', '01_gfx', '03_daten_wesen', '04_daten_kampf', '04b_kueken', '04c_parkarten', '04d_meerwesen', '04e_typen'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { WESEN, WESEN_ANZAHL, ATTACKEN, lernliste, nachAnlage, schwaechen, typWirkung, TYP_STARK, entwicklungsAttacke, neueKreatur } = new Function(src + ';return {WESEN,WESEN_ANZAHL,ATTACKEN,lernliste,nachAnlage,schwaechen,typWirkung,TYP_STARK,entwicklungsAttacke,neueKreatur};')();
let fehler = 0, laengen = {}, ohneAntwort = [], benutzt = new Set(), ohneEntw = 0;
for (let nr = 1; nr <= WESEN_ANZAHL; nr++) {
  const w = nachAnlage(WESEN[nr]), L = lernliste(w), schwach = schwaechen(w), ids = L.map(e => e[1]);
  laengen[L.length] = (laengen[L.length] || 0) + 1; ids.forEach(i => benutzt.add(i));
  if (L.length < 10 || L.length > 15) { fehler++; console.log('FEHLER ' + w.name + ': ' + L.length + ' Attacken'); }
  const eigen = ids.filter(i => ATTACKEN[i].typ === w.t1 || ATTACKEN[i].typ === w.t2).length; if (eigen * 2 < L.length) { fehler++; console.log('FEHLER ' + w.name + ': nur ' + eigen + ' von ' + L.length + ' aus eigenen Typen'); }
  for (const i of ids) { const t = ATTACKEN[i].typ; if (t !== 'schlicht' && t !== w.t1 && t !== w.t2 && schwach.includes(t)) { fehler++; console.log('FEHLER ' + w.name + ': lernt ' + i + ' aus einem Schwächetyp'); } }
  if (schwach.length && !ids.some(i => ATTACKEN[i].art !== 'zustand' && schwach.some(z => (TYP_STARK[ATTACKEN[i].typ] || []).includes(z)))) ohneAntwort.push(w.name);
  if (w.k > 0 && !entwicklungsAttacke(w)) ohneEntw++;
  const k = neueKreatur(nr, 30); if (!k.att.length || k.att.some(a => !ATTACKEN[a.id])) { fehler++; console.log('FEHLER ' + w.name + ': Kreatur ohne gültige Attacken'); }
}
console.log('Längen der Lernlisten:', JSON.stringify(laengen));
console.log('verschiedene Attacken in Lernlisten:', benutzt.size, 'von', Object.keys(ATTACKEN).length);
console.log('Arten ohne Antwort auf eine Schwäche:', ohneAntwort.length, ohneAntwort.slice(0, 12).join(', '));
console.log('entwickelte Arten ohne Entwicklungsattacke:', ohneEntw);
console.log('Beispiel Zündel:', lernliste(WESEN[4]).map(e => e[0] + ' ' + ATTACKEN[e[1]].name).join(' · '));
console.log('Beispiel Urwurz:', lernliste(WESEN[383]).map(e => e[0] + ' ' + ATTACKEN[e[1]].name).join(' · '));
console.log(fehler ? fehler + ' Fehler' : 'Lernlisten in Ordnung');
process.exit(fehler ? 1 : 0);
