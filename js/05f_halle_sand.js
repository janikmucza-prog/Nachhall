'use strict';
// ===================================================================
// NACHHALL  -  Karte: Halle von Tausendtor: Haus der falschen Türen
// Dreizehn achteckige Kuppelkammern als Wabe. Fuenf Paare: eine Kammer in Gold (das Vorbild) und ihr Spiegelbild in Silber.
// Im Spiegelbild stimmt genau ein Ding nicht. Die Tuer, die zu diesem Ding gehoert, fuehrt weiter. Alle anderen fuehren freundlich zurueck.
// Der Plan steht einmal da (linke Kammer), die rechte entsteht durch Umdrehen. Bild, Ablauf und Texte: js/08j_halle_sand.js
// ===================================================================
const HALLE_SAND = (() => {
  const B = 33, H = 31, z = Array.from({ length: H }, () => Array(B).fill('|'));
  // Plan einer Kammer, sieben mal fuenf Felder. a bis d: die Dinge. Zahl: Tuer im Raum, die zum so vielten Ding gehoert. + ist fester Zierrat, ~ Wasser
  const PLAN = {
    foyer: { boden: '_', z: ['#...S.#', '.......', '.......', '+.....+', '#.....#'] },
    kruege: { boden: ':', wand: { 1: 0, 3: 1, 5: 2 }, z: ['#.....#', 'a......', '...b...', '.....c.', '#+....#'] },
    garten: { boden: 'h', wand: { 1: 0, 5: 1 }, z: ['#.....#', 'a..~~.b', '...~~..', 'c.3....', '#.....#'] },
    lampen: { boden: 'v', wand: { 3: 1 }, z: ['#.....#', '.1...3.', '...b...', 'a.....c', '#....+#'] },
    tiere: { boden: 'r', z: ['#a..b.#', '.1..2..', '.......', '..c..d.', '#.3..4#'] },
    kerzen: { boden: '=', wand: { 1: 0, 4: 1 }, z: ['#.....#', '......b', 'a......', '..3.c..', '#.....#'] },
    tee: { boden: '.', z: ['#+...+#', '.......', '..+++..', 'φ+...+.', '#.....#'] },
  };
  // Kammern: Mitte, Wabenreihe (oben 0), Plan, gedreht, Paar, silbern
  const K = [
    { c: 24, r: 3, plan: 'foyer' }, { c: 16, r: 3, plan: 'kruege', dreh: 1, paar: 1 }, { c: 8, r: 3, plan: 'kruege', paar: 1, silber: 1 },
    { c: 4, r: 2, plan: 'garten', paar: 2 }, { c: 12, r: 2, plan: 'garten', dreh: 1, paar: 2, silber: 1 },
    { c: 28, r: 2, plan: 'lampen', dreh: 1, paar: 3 }, { c: 20, r: 2, plan: 'lampen', paar: 3, silber: 1 },
    { c: 16, r: 1, plan: 'tiere', paar: 4 }, { c: 24, r: 1, plan: 'tiere', dreh: 1, paar: 4, silber: 1 },
    { c: 4, r: 0, plan: 'kerzen', paar: 5 }, { c: 28, r: 0, plan: 'kerzen', dreh: 1, paar: 5, silber: 1 },
    { c: 8, r: 1, plan: 'tee' }, { c: 16, r: 0, plan: 'saal', breit: 13 },
  ];
  const FEHLER = { 1: 2, 2: 2, 3: 1, 4: 0, 5: 1 }, TEE = { 1: 1, 2: 0, 3: 2, 4: 2, 5: 0 };        // welches Ding im Spiegelbild luegt, welche Tuer in die Teestube fuehrt
  const tueren = [], dinge = [], taten = {}, netz = [], raus = [];
  K.forEach((k, nr) => {
    k.nr = nr; k.y = 3 + k.r * 7; k.b = k.breit || 7; k.x = k.c - (k.b - 1) / 2;
    if (k.plan === 'saal') { for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { const eck = (y === 0 || y === 4) && (x === 0 || x === 12), nass = (y === 2 || y === 3) && x > 1 && x < 11; z[k.y + y][k.x + x] = eck ? '|' : nass ? '~' : '_'; } for (const [x, n] of [[k.x, 0], [k.x + 12, 1]]) { z[k.y + 1][x] = 'u'; dinge.push({ k: nr, x, y: k.y + 1, plan: 'saal', zier: 1, n }); taten[x + ',' + (k.y + 1)] = 'sandZier'; } return; }
    const P = PLAN[k.plan], ort = (x) => k.x + (k.dreh ? 6 - x : x);
    const tuer = (x, y, zu, wand) => { const t = { nr: tueren.length, k: nr, paar: k.paar, x, y, zu, wand, silber: !!k.silber, recht: !!k.silber && FEHLER[k.paar] === zu, tee: !!k.silber && TEE[k.paar] === zu }; tueren.push(t); z[y][x] = P.boden; };
    P.z.forEach((s, y) => [...s].forEach((c, x) => {
      const a = ort(x), b = k.y + y, n = 'abcd'.indexOf(c); if (c === '#') return; z[b][a] = P.boden;
      if (n >= 0) { z[b][a] = 'k'; dinge.push({ k: nr, x: a, y: b, plan: k.plan, n, falsch: !!k.silber && FEHLER[k.paar] === n }); taten[a + ',' + b] = 'sandDing'; }
      else if (c === '+') { z[b][a] = 'u'; dinge.push({ k: nr, x: a, y: b, plan: k.plan, zier: 1, n: dinge.filter(d => d.k === nr && d.zier).length }); taten[a + ',' + b] = 'sandZier'; }
      else if (c === '~' || c === 'S' || c === 'φ') z[b][a] = c; else if ('1234'.includes(c)) tuer(a, b, +c - 1, false);
    }));
    for (const x in P.wand || {}) tuer(ort(+x), k.y - 1, P.wand[x], true);
    if (nr) { const m = [k.c, k.y + 5]; if (k.plan !== 'kruege') { z[m[1]][m[0]] = P.boden; raus.push({ x: m[0], y: m[1], k: nr, paar: k.paar || 0 }); } }
  });
  // Wohin man kommt: vor der Matte der goldenen Kammer. In die erste Kammer geht man einfach zu Fuss hinein
  const an = { 1: [19, 26], 2: [4, 21], 3: [28, 21], 4: [16, 14], 5: [4, 7], 6: [12, 7], tee: [8, 14] };
  z[26][20] = '_'; z[26][12] = ':'; z[19][8] = 'h'; z[19][24] = 'v'; z[12][20] = 'r'; z[5][8] = z[5][24] = '='; z[29][24] = 'm';
  z[8][12] = '_'; raus.push({ x: 12, y: 8, k: 12, paar: 6 });
  const recht = (p) => tueren.find(t => t.paar === p && t.recht), vor = (t) => [t.x, t.y + 1];        // das Feld vor einer Tuer
  const zurueck = (r) => r.paar ? vor(recht(r.paar - 1)) : an[1];
  for (const t of tueren) if (t.recht) netz.push([[t.x, t.y], an[t.paar + 1]]); else if (t.tee) netz.push([[t.x, t.y], an.tee]);
  for (const r of raus) netz.push([[r.x, r.y], zurueck(r)]);
  const spiegel = [[8, 5, 25, 5], [24, 5, 7, 5]]; for (const s of spiegel) netz.push([[s[0], s[1]], [s[2], s[3]]]);
  taten['24,23'] = 'sandHinten'; taten['16,2'] = 'sandHinten'; for (let x = 12; x <= 20; x++) for (const y of [5, 6]) taten[x + ',' + y] = 'sandWasser';
  return { K, PLAN, tueren, dinge, taten, netz, raus, an, spiegel, hinten: [[24, 23, 16, 3], [16, 2, 24, 24]], recht, vor, zurueck, z: z.map(r => r.join('')) };
})();
Object.assign(LOOK, {
  spieglinde: { haar: '#e8e4f0', hemd: '#4a9aa8', hose: '#2c4a7a', lang: true, hut: '#e8c050' }, klinke: { haar: '#2c2018', hemd: '#8a3a4a', hose: '#3a2a3a', hut: '#e0b040' },
  zimt: { haar: '#f0ead8', hemd: '#c86a2c', hose: '#6a3a2a', hut: '#8a2f3a', haut: '#c88a5c' }, spiegelkind: { haar: '#2a2a3a', hemd: '#a8b8d0', hose: '#5a6a94', haut: '#d8a070' }, sandfrau: { haar: '#3a2418', hemd: '#d8a040', hose: '#8a5a3a', lang: true, haut: '#d8a070' }, sandmann: { haar: '#3a2418', hemd: '#4a8a7a', hose: '#5a4a3a', hut: '#f0e0b8', haut: '#c88a5c' },
});
Object.assign(INNEN_MEHR, {
  halle_sand: {
    titel: 'Haus der falschen Türen', innen: true, musik: 'halle', z: HALLE_SAND.z, taten: HALLE_SAND.taten, netz: HALLE_SAND.netz,
    schildtext: ['HAUS DER FALSCHEN TÜREN. Jede Kammer gibt es zweimal: einmal in Gold, einmal als Spiegelbild in Silber. Im Silber lügt genau ein Ding. Zu jedem Ding gehört eine Tür. Nimm die vom Lügner. Falsche Türen beißen nicht.'],
    marken: { φ: { item: 'starksud', n: 2, text: 'Unter einem Kissen: zwei Flaschen Starker Sud. Hier hat jemand für schlechte Zeiten gespart.' } },
    figuren: [
      { id: 'sand_klinke', x: 22, y: 25, look: 'klinke', dir: 0, fn: 'sandKlinke', name: 'Türsteher Klinke' },
      { id: 'sand_s1', x: 6, y: 21, look: 'spiegelkind', dir: 2, sicht: 3, name: 'Schüler Lug', kampf: { name: 'Schüler Lug', team: [['Tonkoloss', 37], ['Krüglein', 37]], geld: 1500, vor: 'Ich habe nie gelogen. Das hier ist meine zweite Lüge heute. Rechne nach!', nach: 'Na gut. Eins stimmt: Der Kaktus drüben war früher schlichter angezogen.' } },
      { id: 'sand_s2', x: 21, y: 21, look: 'sandfrau', dir: 2, sicht: 3, name: 'Schülerin Schimmer', kampf: { name: 'Schülerin Schimmer', team: [['Leuchtan', 38], ['Laternix', 38]], geld: 1560, vor: 'Pst. Ich zähle Lampen. Eine, zwei, und du stehst mir im Licht!', nach: 'Ich komme immer nur auf zwei. Drüben waren es doch drei. Oder?' } },
      { id: 'sand_s3', x: 13, y: 12, look: 'sandmann', dir: 3, sicht: 4, name: 'Schüler Dreher', kampf: { name: 'Schüler Dreher', team: [['Schattwolf', 38], ['Klapperzahn', 38], ['Störgeist', 39]], geld: 1620, vor: 'Hebst du die rechte Hand, hebt dein Spiegelbild die linke. Wer von euch kämpft jetzt gegen mich?', nach: 'Ihr wart beide gut. Im Spiegel dreht sich alles um. Fast alles.' } },
      { id: 'sand_s4', x: 30, y: 7, look: 'dame', dir: 2, sicht: 3, name: 'Schülerin Docht', kampf: { name: 'Schülerin Docht', team: [['Aurelia', 39], ['Schriftwart', 39]], geld: 1680, vor: 'Hast du drüben mitgezählt? Nein? Dann zähle ich dich jetzt aus!', nach: 'Kerzen lügen nicht. Sie werden nur manchmal weniger.' } },
      { id: 'sand_zimt', x: 9, y: 10, look: 'zimt', dir: 0, fn: 'sandZimt', name: 'Teemeister Zimt' },
      { id: 'sand_gast', x: 5, y: 11, look: 'haendlerin', dir: 3, name: 'Verirrte Kundin', text: ['Ich wollte nur kurz Datteln kaufen und habe die falsche Tür genommen.', 'Das war vorletzten Winter. Der Tee ist sehr gut.'] },
      { id: 'spieglinde', x: 19, y: 4, look: 'spieglinde', dir: 0, fn: 'spieglinde', name: 'Spieglinde' },
      { id: 'trugspieglinde', x: 13, y: 4, look: 'spieglinde', dir: 0, fn: 'trugspieglinde', name: 'Spieglinde', nurBis: 'sandTrug' },
    ],
  },
});
