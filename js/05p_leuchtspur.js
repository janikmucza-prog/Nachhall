'use strict';
// ===================================================================
// NACHHALL  -  Leuchtspur-Duell: die Regeln, ohne Bild und ohne Netz
// Zwei Figuren ziehen Spuren über ein Feld. Wer in eine Spur, einen Stein oder den Rand läuft, verliert die Runde.
// Dieselben Eingaben ergeben auf beiden Geräten dasselbe Feld. Figur 0 ist der Gastgeber, Figur 1 der Gast.
//
//   LEUCHTSPUR.neu(saat, runde)   ein frisches Feld: { feld: je Feld 0 frei, 1 und 2 Spur, 3 Stein   figuren: [{ x, y, d, tot }, ...]   n: Schritte bisher }
//   LEUCHTSPUR.schritt(z, d0, d1) beide gehen ein Feld weiter. d: 0 unten, 1 oben, 2 links, 3 rechts. Kehrtwenden zählen nicht
//   LEUCHTSPUR.vorbei(z)          null, solange es läuft, sonst 0 oder 1 (Sieger) oder -1 (beide zugleich)
//   LEUCHTSPUR.takt(z)            Bilder je Schritt, es wird langsam schneller
// ===================================================================
const LEUCHTSPUR = { B: 29, H: 17, SIEGE: 3 };
{
  const { B, H } = LEUCHTSPUR, VX = [0, 0, -1, 1], VY = [1, -1, 0, 0], gegen = (d) => d ^ 1;
  // Steine je Feld, nur die eine Hälfte. Die andere ist dieselbe, um die Mitte gedreht
  const viereck = (x0, y0, x1, y1) => { const L = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.push([x, y]); return L; };
  const FELDER = [[], viereck(9, 4, 10, 5).concat(viereck(9, 11, 10, 12)), viereck(14, 0, 14, 4), viereck(10, 8, 14, 8), viereck(8, 2, 8, 6).concat(viereck(14, 7, 14, 8)), [[3, 3], [11, 3], [7, 8], [11, 13], [3, 13], [14, 6]]];

  LEUCHTSPUR.neu = (saat, runde) => {
    const feld = new Uint8Array(B * H), steine = FELDER[runde ? (saat + runde) % FELDER.length : 0]; for (const [x, y] of steine) feld[y * B + x] = feld[(H - 1 - y) * B + B - 1 - x] = 3;
    const figuren = [{ x: 5, y: H - 4, d: 1, tot: false }, { x: B - 6, y: 3, d: 0, tot: false }]; figuren.forEach((f, i) => { feld[f.y * B + f.x] = i + 1; }); return { feld, figuren, n: 0 };
  };
  LEUCHTSPUR.schritt = (z, ...d) => {
    const neu = z.figuren.map((f, i) => { if (d[i] !== gegen(f.d)) f.d = d[i]; return [f.x + VX[f.d], f.y + VY[f.d]]; }), frei = ([x, y]) => x >= 0 && y >= 0 && x < B && y < H && !z.feld[y * B + x], gleich = neu[0].join() === neu[1].join();
    z.figuren.forEach((f, i) => { f.tot = gleich || !frei(neu[i]); }); z.figuren.forEach((f, i) => { if (f.tot) return; [f.x, f.y] = neu[i]; z.feld[f.y * B + f.x] = i + 1; }); z.n++;
  };
  LEUCHTSPUR.vorbei = ({ figuren: [a, b] }) => a.tot && b.tot ? -1 : a.tot ? 1 : b.tot ? 0 : null;
  LEUCHTSPUR.takt = (z) => Math.max(5, 9 - Math.floor(z.n / 45));
}
if (typeof module !== 'undefined') module.exports = LEUCHTSPUR;
