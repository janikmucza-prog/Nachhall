'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, das zehnte Biotop: Karten der hellen Wege (Buntriff, Wogenwiese, Tangwald, Lauschsaal) und der Bauplan für alle Unterwasserkarten
// Regeln, Blase, Licht und Klang: js/08q_tauchen.js. Aussehen: js/08q_unterblau.js (UBMAL). Übersicht: docs/biotop_bauen.md
//
// meerKarte(kennung, { titel, z: [Zeilen], tore: [[x, y, Ziel, zx, zy]], ... }) legt eine Karte an. Dazu, was es überall gibt: figuren, items, taten, extras, schilder, wesen, musik
//   innen: true         Raum. trocken: true (oder Funktion): Luft statt Wasser. ohneBlase: true: nass ohne eigene Blase, nur in der Glockenhalle
//   blau: 0 bis 0.4     wie blau das Wasser hier ist. glueh: [[x, y, Punkte]] Lampen, die ein warmes Loch in das Blau machen
//   steig: [x, y]       Steigblasen, dort geht es nach oben. Wohin, steht in TAUCHEN.stellen
//   items               { x, y, item, n, flag, text }, das Feld wird von selbst T
//   summ: [[nr, x, y]]  Summmuscheln. Ohne Angabe liegt jede dort, wo SUMMORT sagt, man muss also nichts tun. Bild, Töne, Sätze und Lohn stehen in js/08q_unterblau.js (UBMAL.summ)
// Zeichen: # Riff, Tang oder Fels, : Sand, = Weg, , Seegras, ^ Stein für den Wuchtstoß, S Schild, k fester Gegenstand, R W D Haus. Niemals ~ . oder * (Plan 2.5 und 2.6)
// ===================================================================
// Die zwölf Summmuscheln: Nummer, x, y. Das Feld wird k und bekommt die Tat ubSumm. summ: [] an der Karte lässt sie weg
const SUMMORT = { ub_riff: [[1, 12, 14], [2, 34, 25]], ub_wiese: [[3, 13, 5], [4, 41, 4]], ub_tang: [[5, 15, 14], [6, 27, 29]], ub_schiff: [[7, 34, 23]], ub_deck2: [[8, 24, 17]], ub_stadt: [[9, 11, 28]], ub_graben: [[10, 6, 19], [11, 11, 35]], ub_grund: [[12, 29, 20]] };
const meerKarte = (id, o) => {
  const z = o.z.map(r => typeof r === 'string' ? r.split('') : r), k = Object.assign({ musik: 'unterblau', figuren: [], schilder: {}, items: [], extras: [], taten: {}, marke: {}, tore: [] }, o, { id, z, h: z.length, w: z[0].length, region: 'unterblau', keinFlug: true, kahl: true, schmuckdicht: 0 });
  z.forEach((r, y) => { if (r.length !== k.w) throw new Error('Zeile ' + y + ' in ' + id + ' ist ' + r.length + ' statt ' + k.w); });
  for (const i of k.items) { z[i.y][i.x] = 'T'; if (!i.unter) i.unter = k.innen ? '_' : ':'; }
  k.summ = k.summ || SUMMORT[id] || []; for (const [, x, y] of k.summ) { z[y][x] = 'k'; k.taten = k.taten || {}; k.taten[x + ',' + y] = 'ubSumm'; }
  if (k.steig) { const [x, y] = k.steig; z[y][x] = 'k'; k.taten[x + ',' + y] = 'ubSteig'; }
  return KARTEN[id] = k;
};
// Platzhalter in der richtigen Größe: Rand aus #, innen Sand. Tore und Türen kommen von selbst an ihre Stelle. haeuser: [x0, y0, x1, y1, Tür x]
meerKarte.leer = (w, h, tore, haeuser) => {
  const z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 1 || y < 1 || x > w - 2 || y > h - 2 ? '#' : ':'));
  for (const [x0, y0, x1, y1, t] of haeuser || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) z[y][x] = y < y1 ? 'R' : x === t ? 'D' : 'W';
  for (const [x, y] of tore || []) if (z[y][x] !== 'D') z[y][x] = '='; return z;
};
// Platzhalter für einen Raum: zwei Reihen Wand oben, Matte unten, Treppen als a
meerKarte.raum = (w, h, tore) => {
  const z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 1 || y < 2 || x > w - 2 || y > h - 2 ? '|' : '_'));
  for (const [x, y] of tore || []) { z[y][x] = y === 0 ? 'a' : 'm'; if (y === 0) z[1][x] = '_'; } return z;
};
{
  // ---------- Buntriff ----------
  // Fertig ist die Ankunftslichtung links oben (js/08q_unterblau.js, UBMAL.karte.ub_riff), der Rest ist Platzhalter
  { const T = [[39, 14, 'ub_wiese', 1, 12], [18, 29, 'ub_tang', 20, 1]], z = meerKarte.leer(40, 30, T); [
      '##################',
      '##################',
      '##################',
      '##################',
      '##################',
      '#######:::########',
      '#####:::::,,######',
      '####:::::,,,:#####',
      '####::::::,::#####',
      '####::::k:S:::####',
      '####:::====:::::==',
      '####::::::=======:',
      '####,,:::::k:#####',
      '#####,,,:::#######',
      '######,,::########',
      '########::########',
      '##################',
    ].forEach((r, y) => { for (let x = 0; x < 18; x++) z[y][x] = r[x]; });
    meerKarte('ub_riff', { titel: 'Buntriff', blau: 0.08, tore: T, steig: [8, 9], z, schilder: { '10,9': 'BUNTRIFF. Bitte nichts anfassen. Es fasst sonst zurück.' }, taten: { '11,12': 'ubRiesenmuschel' }, fische: [[10, 7, 'gold', 6, 2], [6, 12, 'blau', 5, 2]] }); }
  // ---------- Wogenwiese ----------
  { const T = [[0, 12, 'ub_riff', 38, 14], [45, 10, 'ub_schiff', 1, 15], [30, 23, 'ub_stadt', 24, 1]];
    meerKarte('ub_wiese', { titel: 'Wogenwiese', blau: 0.10, tore: T, z: meerKarte.leer(46, 24, T) }); }
  // ---------- Tangwald ----------
  { const T = [[20, 0, 'ub_riff', 18, 28], [35, 20, 'ub_stadt', 1, 18]];
    meerKarte('ub_tang', { titel: 'Tangwald', bio: 'ub_tang', blau: 0.14, tore: T, z: meerKarte.leer(36, 34, T), taten: { '2,6': 'ubGasse', '5,29': 'ubLauschTor' } }); }
  // ---------- Lauschsaal ----------
  { const T = [[8, 12, 'ub_tang', 5, 30]];
    meerKarte('ub_lausch', { titel: 'Lauschsaal', innen: true, trocken: true, geheim: true, musik: 'stille', tore: T, z: meerKarte.raum(17, 13, T) }); }
}
