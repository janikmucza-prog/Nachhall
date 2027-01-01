// Prüft die Regeln der kleinen Spiele zu zweit ohne Browser (js/05p_*.js).   Aufruf: node tools/spieletest.js
const LS = require('../js/05p_leuchtspur.js'), DU = require('../js/05p_dunkel.js'), fehl = [], soll = (t, ok) => { if (!ok && !fehl.includes(t)) fehl.push(t); };

// ---------- Leuchtspur ----------
for (let s = 0; s < 12; s++) for (let r = 0; r < 8; r++) { const z = LS.neu(s, r), [a, b] = z.figuren, am = (x, y) => z.feld[y * LS.B + x]; soll('Feld gerecht', z.feld.every((v, i) => (v === 3) === (z.feld[z.feld.length - 1 - i] === 3))); soll('Platz am Start', a.x + b.x === LS.B - 1 && a.y + b.y === LS.H - 1 && [1, 2, 3].every(i => !am(a.x, a.y - i))); }
{ let z = LS.neu(0, 0); while (LS.vorbei(z) === null) LS.schritt(z, 1, 0); soll('Rand zugleich', LS.vorbei(z) === -1 && z.n === 14); z = LS.neu(0, 0); LS.schritt(z, 0, 0); soll('keine Kehrtwende', z.figuren[0].d === 1 && LS.vorbei(z) === null);
  for (const d of [3, 0, 2]) LS.schritt(z, d, 3); soll('eigene Spur', LS.vorbei(z) === 1); z = LS.neu(0, 0); z.figuren[0] = { x: 10, y: 5, d: 3 }; z.figuren[1] = { x: 12, y: 5, d: 2 }; LS.schritt(z, 3, 2); soll('Kopf an Kopf', LS.vorbei(z) === -1); }
for (let s = 0; s < 300; s++) { const z = LS.neu(s, s % 7); let q = s + 1; const w = () => (q = q * 48271 % 2147483647) % 4; while (LS.vorbei(z) === null && z.n < 600) LS.schritt(z, w(), w()); soll('jede Runde endet', z.n < 480); }

// ---------- Dunkles Labyrinth ----------
DU.GROESSEN.forEach((G, g) => { let lang = 0, t0 = Date.now(), lahm = 0; const N = 150, bilder = new Set(); for (let s = 1; s <= N; s++) {
  const t1 = Date.now(), L = DU.baue(s * 7777, g), n = DU.loesbar(L), weg = (p) => p.join(), dinge = [L.start, L.ziel, ...L.schluessel, ...L.gruben].map(weg); lahm = Math.max(lahm, Date.now() - t1); lang += n; bilder.add(L.wand.join(''));
  soll(G.name + ' lösbar', n > 10); soll(G.name + ' Anzahl', L.schluessel.length === G.schluessel && L.waechter.length === G.waechter && L.gruben.length === G.gruben); soll(G.name + ' nichts übereinander', new Set(dinge).size === dinge.length && [L.start, L.ziel, ...L.schluessel, ...L.gruben].every(([x, y]) => !L.wand[y * L.b + x]));
  soll(G.name + ' Wächter', L.waechter.every(w => w.every(([x, y], i) => !L.wand[y * L.b + x] && (!i || Math.abs(x - w[i - 1][0]) + Math.abs(y - w[i - 1][1]) === 1) && Math.abs(x - L.start[0]) + Math.abs(y - L.start[1]) > 1))); soll(G.name + ' Runde', L.waechter.every(w => weg(DU.wo(w, 24 * DU.SCHRITT).slice(0, 2)) === weg(w[0]) && DU.wo(w, 5)[2] >= 0));
  const M = DU.baue(s * 7777, g); soll(G.name + ' auf beiden Geräten gleich', JSON.stringify([...M.wand, M.ziel, M.waechter, M.gruben, M.schluessel]) === JSON.stringify([...L.wand, L.ziel, L.waechter, L.gruben, L.schluessel]));
} soll(G.name + ' jedes Mal anders', bilder.size === N); console.log(G.name + ': im Schnitt ' + Math.round(lang / N) + ' Schritte, Bau höchstens ' + lahm + ' ms'); });
console.log('GESAMT ' + (fehl.length ? 'FEHLER ' + fehl.join(', ') : 'OK')); process.exit(fehl.length ? 1 : 0);
