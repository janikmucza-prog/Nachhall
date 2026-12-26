// Vergleicht alle Kreaturen paarweise nach Umriss und Farbe und nennt die aehnlichsten Paare.
// Aufruf: node tools/aehnlich.js [anzahl]
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = ['01_gfx', '02_wesen_gfx', '03_daten_wesen'].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8')).join('\n');
const { WESEN, WESEN_ANZAHL, zeichneWesen, wesenPalette } = new Function(src + ';return {WESEN,WESEN_ANZAHL,zeichneWesen,wesenPalette};')();
const D = [];
for (let i = 1; i <= WESEN_ANZAHL; i++) {
  const w = WESEN[i], P = zeichneWesen(w), pal = wesenPalette(w);
  let n = 0; const cnt = {};
  for (let k = 0; k < P.mat.length; k++) if (P.mat[k]) { n++; cnt[P.mat[k]] = (cnt[P.mat[k]] || 0) + 1; }
  // mittlere Farbe ueber alle Pixel
  let r = 0, g = 0, b = 0; for (const m in cnt) { const c = pal[m][1]; r += c[0] * cnt[m]; g += c[1] * cnt[m]; b += c[2] * cnt[m]; }
  D.push({ w, mat: P.mat, n, col: [r / n, g / n, b / n], main: pal[1][1] });
}
const out = [];
for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
  const a = D[i], b = D[j];
  let inter = 0, same = 0;
  for (let k = 0; k < a.mat.length; k++) if (a.mat[k] && b.mat[k]) { inter++; if (a.mat[k] === b.mat[k]) same++; }
  const iou = inter / (a.n + b.n - inter), struct = same / Math.max(1, inter);
  const cd = Math.hypot(a.col[0] - b.col[0], a.col[1] - b.col[1], a.col[2] - b.col[2]);
  const score = iou * (0.6 + 0.4 * struct) * Math.max(0, 1 - cd / 140);
  out.push({ a: a.w, b: b.w, iou, struct, cd, score, fam: a.w.fam === b.w.fam });
}
out.sort((x, y) => y.score - x.score);
const N = +(process.argv[2] || 30);
const fremd = out.filter(o => !o.fam);
console.log('Aehnlichste Paare aus verschiedenen Familien (Wert 1 = gleich):');
for (const o of fremd.slice(0, N)) console.log(o.score.toFixed(2), ('Umriss ' + o.iou.toFixed(2)).padEnd(12), ('Farbabstand ' + o.cd.toFixed(0)).padEnd(16), o.a.nr + ' ' + o.a.name + ' (' + o.a.arche + ')', ' / ', o.b.nr + ' ' + o.b.name + ' (' + o.b.arche + ')');
console.log('\nPaare ueber 0.60:', fremd.filter(o => o.score > 0.6).length, ' ueber 0.50:', fremd.filter(o => o.score > 0.5).length, ' ueber 0.45:', fremd.filter(o => o.score > 0.45).length);
const fam = out.filter(o => o.fam);
console.log('Innerhalb einer Familie ueber 0.60:', fam.filter(o => o.score > 0.6).length);
for (const o of fam.slice(0, 6)) console.log(o.score.toFixed(2), o.a.name, '/', o.b.name);
