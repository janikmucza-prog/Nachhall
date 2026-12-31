'use strict';
// ===================================================================
// NACHHALL  -  Aschenland gemalt: zwölf Bildkarten (docs/bildkarten.md). Bilder und Maße kommen aus tools/aschebogen.py, das Verzeichnis steht in js/08t_land_asche_bogen.js
// Säulen, Trittsteine, Dampf, Strahlen, Flammen und Kokel malt weiter js/08i_asche.js (kette: true)
// ===================================================================
let ASCHEBOGEN;
{
const ESSE = { takt: 300, fall: 7, schlag: 60, oben: 236, hub: 46 };      // Hammer der Großen Esse: fällt, liegt, steigt langsam, wartet oben. hub in Bildpunkten, der Rest in Bildern
const hammerHub = (nr) => { const t = nr % ESSE.takt; return t < ESSE.fall ? (t / ESSE.fall) ** 2 * ESSE.hub : t < ESSE.schlag ? ESSE.hub : t < ESSE.oben ? ESSE.hub * (1 - (t - ESSE.schlag) / (ESSE.oben - ESSE.schlag)) : 0; };
const KALT = new Set(['krater1', 'krater2', 'krater4']);

Object.assign(BILDKARTE.frage, {
  aschesonne: (o, k) => asche.sonnig() || asche.sonne.an[k.spiegel.findIndex(([x, y]) => x === o.fx && y === o.fy)] > 0,
  ...Object.fromEntries([0, 1, 2, 3].map(n => ['schale' + n, (o, k) => k.schalen.findIndex(([x, y]) => x === o.fx && y === o.fy) === n])),
});
// Der Hammerkopf fährt in seinem Tor auf und ab. Beim Aufschlag fliegen Funken
BILDKARTE.regt.eschhammer = (X, b, x, y, nr) => {
  X.drawImage(b, x, y + Math.round(hammerHub(nr))); const p = (nr % ESSE.takt - ESSE.fall) / 26; if (p < 0 || p > 1) return; const mx = x + b.width / 2, my = y + b.height + ESSE.hub;
  for (let i = 0; i < 18; i++) { const w = -Math.PI * (0.08 + hashI(i, 1, 51) * 0.84), v = 30 + hashI(i, 2, 51) * 38, g = p < 0.5 && i % 3 ? 2 : 1; X.fillStyle = p < 0.35 ? '#fff0a8' : p < 0.7 ? '#ffc048' : '#f07020'; X.fillRect(Math.round(mx + Math.cos(w) * v * p), Math.round(my + Math.sin(w) * v * p + 40 * p * p), g, g); }
};

// Zwei Aufgabendinge brauchen mehr als ein Bild: Phönax sitzt auf seinem Nest, bis er mitkommt. Am Windspiel hängen später die Glastropfen
const gemalt = (n, vorrat, mal) => { const alt = EXTRA_BILD[n]; EXTRA_BILD[n] = (e, karte) => { const b = BILDKARTE.vorrat(karte || W.karte, vorrat); return b ? mal(b, () => alt(e, karte)) : alt(e, karte); }; };
gemalt('aschephoenax', 'glutnest', (nest, alt) => SP.gebunden[wesenNr('Phönax')] ? nest : alt());
gemalt('aschewindspiel', 'windspiel', (tor, alt) => SP.flags.q_aschetraene !== 2 ? tor : stoff('aschewindspielgemalt', () => { const [c, X] = LANDBILD.neu(tor.width, tor.height); X.drawImage(tor, 0, 0); X.drawImage(alt(), 10, 12, 40, 34, 10, 12, 40, 34); return c; }));

// Was zum Bild dazukommt: Die Tiefe liegt schon darin, und das Meer braucht seine Wellenlinien
function dazu(k) {
  k.aschTief = null;
  if (k.id === 'aschenstrand' && !k.aschWellen) asche.meer(k, LANDBILD.neu(k.w * K2, k.h * K2)[0]);
}
ASCHEBOGEN = (id, daten) => {
  BILDKARTE.karte(id, {}, { ordner: 'asche', kette: true, dazu, ...(KALT.has(id) ? { kalt: () => !fl('asche_fertig') && !W.aschHeiss, kaltStrom: id !== 'krater4' } : {}) }); BILDKARTE.bogen(id, daten);
};
}
