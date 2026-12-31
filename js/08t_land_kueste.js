'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Landschaft Splitterküste: Sand, Dünen, Klippen, Palmen und lauter verlorene Sachen. Nur Daten, gemalt wird in js/08t_land.js und js/08t_land_boden.js
// Was die Felder bedeuten, steht in docs/landschaften.md
// ===================================================================
LANDBILD.melde('kueste', {
  karten: ['klippenweg', 'fundhafen', 'gezeiten', 'inselkette', 'leuchtturm', 'wrackbucht', 'kritzklippe', 'flascheninsel', 'mondbucht', 'quallenbucht', 'horchbucht'],

  // Boden: Kacheln aus boden.webp. Wiese ist hier Sand, die zweite Sorte Düne mit Halmen
  gras: 'gras', gras2: 'gras2', weg: 'weg', platz: 'platz', planken: 'planken',

  wasser: ['#14688a', '#2288a8', '#36aec4', '#78d4d8', '#e0fbf4'],       // von tief bis Schaum
  schatten: [0.5, 0.52, 0.42],                                    // auf Sand liegt weicher, warmer Schatten

  kampf: { fern: '150,214,226', dunst: '48,150,180', schleier: '196,230,232', nah: '110,186,196', tief: '20,96,124', glanz: '255,248,214', wiese: '240,216,160', grund: '110,76,40', fuss: '96,70,44' },      // Luft und Licht auf dem Kampfplatz

  // Bewuchs. Was öfter in der Liste steht, kommt öfter vor
  baum: ['palme', 'klippe', 'kiefer', 'strandbusch', 'klippe2', 'kiefer', 'palme', 'klippe'],
  busch: ['busch', 'busch2'],
  hoch: 'hoch',                                                   // Dünengras, in dem gekämpft wird
  halme: ['halme1', 'halme2', 'halme1'], blumen: ['strandflieder', 'busch'],
  streu: 0.055, streuen: ['f_stern', 'f_muschel', 'strandflieder', 'f_uhr', 'f_schluessel', 'f_ente', 'halme1', 'f_schirm', 'f_boje', 'f_flasche', 'f_stern', 'f_muschel', 'f_handschuh', 'strandflieder'],      // Angeschwemmtes
  fuss: ['halme1', 'halme2', 'strandflieder'], ecke: ['busch2', 'busch'],
  unterholz: ['halme1', 'strandflieder', 'halme1', 'busch', 'halme2'],

  ding: { fels: ['fels1', 'fels2'], stumpf: ['stumpf'], schild: ['schild'], bank: ['bank'], steinlaterne: ['steinlaterne'], kiste: ['kiste'], brunnen: ['brunnen'] },

  haus: {
    fundhafen: { haus_f1: 'bootshaus', kraemer_f: 'kraemer', rasthaus_f: 'rasthaus', haus_f2: 'knopfhaus', fundbuero: 'fundbuero', halle_fund: 'halle_fund' },
    kritzklippe: { haus_ilva: 'haus_ilva' },
  },

  sicht: { klippenweg: '17,3,40 4,20', gezeiten: '20,25' },             // hier wachsen die Bäume davor niedriger oder rücken zur Seite

  // BOGEN ANFANG (schreibt tools/landbogen.py, nicht von Hand ändern)
  stand: '2d143fbc',
  teile: {      // Name: x, y, Breite, Höhe, dazu die Lichter als [x, y, halbe Breite] im Bild
    palme_k: [185, 288, 52, 60],
    palme_m: [570, 158, 75, 88],
    palme_g: [186, 158, 94, 110],
    kiefer_k: [239, 288, 56, 57],
    kiefer_m: [821, 158, 76, 77],
    kiefer_g: [378, 158, 94, 95],
    klippe_k: [131, 288, 52, 60],
    klippe_m: [647, 158, 76, 87],
    klippe_g: [282, 158, 94, 108],
    klippe2_k: [355, 288, 56, 49],
    klippe2_m: [0, 288, 76, 67],
    klippe2_g: [725, 158, 94, 83],
    strandbusch_k: [297, 288, 56, 55],
    strandbusch_m: [899, 158, 76, 74],
    strandbusch_g: [474, 158, 94, 92],
    busch: [605, 288, 22, 30],
    busch2: [629, 288, 36, 30],
    fels1: [667, 288, 38, 26],
    fels2: [707, 288, 38, 26],
    stumpf: [947, 288, 40, 13],
    schild: [413, 288, 30, 36],
    bank: [557, 288, 46, 32],
    steinlaterne: [487, 288, 30, 35, [[15, 14, 4]]],
    kiste: [519, 288, 36, 34],
    brunnen: [78, 288, 51, 60],
    hoch: [445, 288, 40, 35],
    halme1: [925, 288, 20, 14],
    halme2: [899, 288, 24, 15],
    strandflieder: [766, 288, 11, 22],
    bootshaus: [0, 0, 131, 156, [[65, 68, 8], [95, 69, 6], [37, 69, 8], [26, 95, 4], [103, 95, 4]]],
    kraemer: [0, 158, 184, 128, [[51, 85, 8], [129, 85, 8]]],
    rasthaus: [813, 0, 184, 149, [[17, 77, 7], [165, 77, 7], [47, 105, 10], [136, 105, 10], [91, 54, 6]]],
    halle_fund: [274, 0, 166, 156, [[43, 86, 11], [122, 86, 11], [43, 120, 11], [124, 120, 11]]],
    knopfhaus: [627, 0, 184, 155, [[92, 82, 11], [48, 115, 10], [133, 115, 10]]],
    fundbuero: [133, 0, 139, 156, [[110, 99, 9]]],
    haus_ilva: [442, 0, 183, 156, [[50, 109, 10], [120, 109, 10]]],
    f_uhr: [802, 288, 15, 20],
    f_schluessel: [0, 357, 22, 9],
    f_ente: [819, 288, 19, 18],
    f_stern: [857, 288, 20, 18],
    f_muschel: [879, 288, 18, 16],
    f_schirm: [779, 288, 21, 20],
    f_boje: [747, 288, 17, 24],
    f_flasche: [989, 288, 24, 9],
    f_handschuh: [840, 288, 15, 18],
  },
  boden: {      // Name: x, y, Breite, Höhe
    gras: [0, 0, 192, 192],
    gras2: [582, 0, 176, 176],
    weg: [388, 0, 192, 192],
    platz: [194, 0, 192, 192],
    planken: [760, 0, 192, 128],
  },
  // BOGEN ENDE
});
