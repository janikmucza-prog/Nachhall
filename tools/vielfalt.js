// Sucht Karten, die sich zu aehnlich sind: gleiche Grundrisse (auch gespiegelt oder verschoben) und gleiche Ausschnitte in zwei Karten oder zweimal in einer.
// Aufruf: node tools/vielfalt.js [ordner] [--alle]   Rasthaus und Laeden duerfen sich gleichen. Karten aus ALT sind der Stand von Fassung 15 und gelten nur als Hinweis.
const fs = require('fs'), path = require('path'), arg = process.argv.slice(2), alle = arg.includes('--alle'), root = path.resolve(arg.find(a => !a.startsWith('--')) || path.join(__dirname, '..'));
const src = ['00_inhalte', '01_gfx', '05_welt', '05a_biotope', '05e_heide', '05e_frost', '05e_sand', '05e_asche', '05e_hallen', '05f_halle_heide', '05f_halle_frost', '05f_halle_kueste', '05f_halle_sand', '05f_halle_asche', '05f_kaufhaus', '05g_heide', '05g_heide_innen', '05g_frost', '05g_frost_innen', '05g_sand', '05g_sand_innen', '05g_asche', '05g_asche_innen', '05d_gebiete'].map(f => path.join(root, 'js', f + '.js')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const laut = console.error; console.error = () => { }; const { KARTEN, FEST } = new Function(src + ';return {KARTEN,FEST};')(); console.error = laut;
const NEU = new Set(['heide', 'frost', 'sand', 'asche']), ids = Object.keys(KARTEN);
const neu = (id) => NEU.has(KARTEN[id].region) || /^(halle_|rathaus|ratssaal)/.test(id);
const darfGleichen = (id) => { const k = KARTEN[id]; return /rast|laden|kram|haendler/i.test(id + ' ' + (k.titel || '')) || !!k.laden || (k.figuren || []).some(f => /laden|heil/i.test(f.event || '')); };
const spiegel = (z) => z.map(r => [...r].reverse().join(''));
const art = (c) => FEST.includes(c) || c === 'L' ? (c === '~' ? 2 : 1) : 0;
function gleich(A, B) {                       // Anteil gleicher Felder ohne den Rand, beste Lage bei bis zu zwei Feldern Versatz
  let best = 0; const h = Math.min(A.length, B.length), w = Math.min(A[0].length, B[0].length);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { let n = 0, g = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const a = (A[y] || [])[x], b = (B[y + dy] || [])[x + dx]; if (a === undefined || b === undefined) { n++; continue; } const p = art(a), q = art(b); if (!p && !q && a === b) continue; n++; if (p === q && (p ? a === b : 0.5)) g += p ? 1 : 0.5; } if (n && g / n > best) best = g / n; }
  return best;
}
const paare = [];
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
  const a = ids[i], b = ids[j], A = KARTEN[a], B = KARTEN[b]; if (!!A.innen !== !!B.innen || darfGleichen(a) && darfGleichen(b) || Math.abs(A.w - B.w) > 3 || Math.abs(A.h - B.h) > 3) continue;
  const g = Math.max(gleich(A.z, B.z), gleich(A.z, spiegel(B.z))); if (g >= 0.6) paare.push([g, a, b]);
}
const BX = 9, BY = 6, orte = new Map();       // Ausschnitte mit genug Eigenart: mindestens fuenf Zeichen, nicht fast alles gleich
for (const id of ids) { if (darfGleichen(id)) continue; const k = KARTEN[id]; for (let y = 0; y + BY <= k.h; y++) for (let x = 0; x + BX <= k.w; x++) { let s = ''; for (let q = 0; q < BY; q++) s += k.z[y + q].slice(x, x + BX); const n = {}; for (const c of s) n[c] = (n[c] || 0) + 1; if (Object.keys(n).length < 5 || Math.max(...Object.values(n)) > 30) continue; if (!orte.has(s)) orte.set(s, []); orte.get(s).push([id, x, y]); } }
const flecken = new Map(); for (const l of orte.values()) if (l.length > 1) for (let i = 1; i < l.length; i++) { const key = l[0][0] + ' | ' + l[i][0]; if (!flecken.has(key)) flecken.set(key, { n: 0, bei: l[0].slice(1) + ' und ' + l[i].slice(1) }); flecken.get(key).n++; }
let fehler = 0; const melde = (a, b, t) => { const f = neu(a) || neu(b); if (f) fehler++; if (f || alle) console.log((f ? 'DOPPELT ' : 'alt     ') + t); };
paare.sort((a, b) => b[0] - a[0]).forEach(([g, a, b]) => melde(a, b, a + ' und ' + b + ': Grundriss zu ' + Math.round(g * 100) + ' % gleich'));
[...flecken].sort((a, b) => b[1].n - a[1].n).forEach(([p, f]) => { const [a, b] = p.split(' | '); melde(a, b, (a === b ? a + ': gleicher Ausschnitt zweimal' : a + ' und ' + b + ': gleicher Ausschnitt') + ' (' + f.n + ' Stellen, z. B. ' + f.bei + ')'); });
console.log(fehler ? fehler + ' Doppelungen in neuen Karten' : 'Keine Doppelungen in neuen Karten' + (alle ? '' : ' (alte Karten: --alle)')); process.exit(fehler ? 1 : 0);
