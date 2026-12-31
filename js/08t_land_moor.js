'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Landschaft Nebelmoor: dunkles Moos, Weiden, tote Bäume, schwarzes Wasser und die Stelzenhäuser. Nur Daten, gemalt wird in js/08t_land.js und js/08t_land_boden.js
// Was die Felder bedeuten, steht in docs/landschaften.md
// ===================================================================
LANDBILD.melde('moor', {
  karten: ['irrweg', 'stelzenried', 'schilfsee', 'nebelinsel', 'altried', 'torfstich', 'moorlager', 'irrlichthain', 'treibwiese'],

  // Boden: Kacheln aus boden.webp
  gras: 'gras', gras2: 'gras2', weg: 'weg', planken: 'planken',
  wasser: ['#16262c', '#21383e', '#2e4e50', '#486c68', '#86aca0'],       // von tief bis Schaum
  kampf: { fern: '142,166,156', dunst: '52,82,78', schleier: '158,180,168', nah: '64,94,84', tief: '18,36,36', glanz: '196,214,176', wiese: '90,120,84', grund: '8,26,24', fuss: '10,28,26' },      // Luft und Licht auf dem Kampfplatz

  // Bewuchs. Was öfter in der Liste steht, kommt öfter vor
  baum: ['baum1', 'baum1', 'baum2', 'baum4', 'baum3', 'baum1', 'baum2'],
  busch: ['busch'],
  hoch: 'hoch',                                                   // Schilf, in dem gekämpft wird
  halme: ['halme1', 'halme1', 'halme2', 'sumpffarn'], blumen: ['wollgras', 'heide'],
  streu: 0.05, streuen: ['pilze', 'wollgras', 'wollgras', 'heide', 'sumpffarn'],
  fuss: ['halme1', 'sumpffarn'], ecke: ['wollgras', 'sumpffarn'],
  unterholz: ['sumpffarn', 'halme2', 'wollgras', 'halme1'],

  ding: { fels: ['fels1', 'fels2'], stumpf: ['stumpf'], schild: ['schild'], bank: ['bank'], steinlaterne: ['steinlaterne'], kiste: ['kiste'], laterne: ['laterne'], stand: ['marktstand'] },

  haus: {
    stelzenried: { rasthaus_s: 'stelzen_rasthaus', haus_archiv: 'stelzen_stilles_haus', haus_stelz: 'stelzen_stelzenhuette', halle_kerze: 'stelzen_halle_kerze' },
    altried: { schule_a: 'alte_schule' },
  },
  tuer: { stelzen_rasthaus: 94, stelzen_stilles_haus: 76, stelzen_stelzenhuette: 88, stelzen_halle_kerze: 69, alte_schule: 105 },
  licht: { stelzen_rasthaus: [[52, 58, 6], [138, 58, 6], [74, 61, 4], [111, 61, 4]], stelzen_stilles_haus: [[74, 70, 5]], stelzen_stelzenhuette: [[122, 112, 6], [53, 112, 4]], stelzen_halle_kerze: [[69, 27, 6, 0, 9], [69, 75, 6, 0, 10]], laterne: [[22, 40, 6]], weide: [[89, 63, 4], [25, 68, 5]] },

  steg: { stelzenried: 'lMT' },                                   // was auf den Stegen steht
  ersatz: { altried: { turm: 'glockenturm', dach: null, schornstein: null } },       // alte Dinge in neuem Bild. null: fällt weg, steht unten neu
  stellen: {                                                      // Angebundenes und Schwimmendes in den Orten
    altried: [['dach1', 80, 320], ['dach2', 560, 480], ['dach1', 240, 672], ['schornstein', 336, 192], ['schornstein', 784, 288], ['schornstein', 304, 416], ['schornstein', 688, 640]],
    stelzenried: [
      ['weide', 338, 150], ['boot', 310, 478], ['boot', 626, 292, 'g'], ['boot', 800, 566], ['reusen', 236, 410], ['reusen', 772, 444],
      ['schilf', 84, 262, 'g'], ['schilf', 262, 268, 'g'], ['schilf', 806, 296, 'g'], ['schilf', 228, 520], ['schilf', 352, 540], ['schilf', 822, 420], ['schilf', 474, 120, 'g'], ['schilf', 596, 250, 'g'], ['schilf', 72, 392, 'g'],
      ['seerosen', 130, 300, 'fg'], ['seerosen', 226, 318, 'fg'], ['seerosen', 622, 336, 'fg'], ['seerosen', 764, 336, 'f'], ['seerosen', 300, 520, 'fg'], ['seerosen', 806, 494, 'fg'], ['seerosen', 536, 106, 'f'], ['seerosen', 770, 520, 'f'],
      ['pfahl', 292, 262], ['pfahl', 572, 262], ['pfahl', 100, 418], ['pfahl', 252, 328], ['pfahl', 796, 356], ['pfahl', 796, 452], ['pfahl', 388, 612], ['pfahl', 444, 540], ['pfahl', 642, 582], ['pfahl', 732, 582],
    ],
  },

  // BOGEN ANFANG (schreibt tools/landbogen.py, nicht von Hand ändern)
  stand: '53563089',
  teile: {      // Name: x, y, Breite, Höhe, dazu die Lichter als [x, y, halbe Breite] im Bild
    busch: [395, 323, 38, 34],
    fels1: [509, 323, 31, 32],
    fels2: [683, 323, 35, 30],
    stumpf: [774, 323, 38, 30],
    schild: [316, 323, 36, 37],
    bank: [873, 323, 56, 26],
    steinlaterne: [171, 323, 33, 48],
    kiste: [814, 323, 34, 28],
    pilze: [931, 323, 27, 24],
    hoch: [354, 323, 39, 36],
    laterne: [792, 188, 37, 72],
    marktstand: [831, 188, 72, 64],
    baum1_k: [0, 323, 45, 54],
    baum1_m: [525, 188, 72, 86],
    baum1_g: [337, 188, 92, 110],
    baum2_k: [47, 323, 42, 54],
    baum2_m: [599, 188, 67, 86],
    baum2_g: [186, 188, 87, 112],
    baum3_k: [91, 323, 47, 54],
    baum3_m: [668, 188, 74, 86],
    baum3_g: [431, 188, 92, 107],
    baum4_k: [140, 323, 29, 54],
    baum4_m: [744, 188, 46, 86],
    baum4_g: [275, 188, 60, 112],
    halme1: [0, 379, 26, 15],
    halme2: [28, 379, 30, 15],
    wollgras: [850, 323, 21, 28],
    sumpffarn: [960, 323, 30, 20],
    heide: [992, 323, 28, 18],
    alte_schule: [471, 0, 211, 174, [[66, 99, 6, 0, 9], [146, 100, 6, 0, 9]]],
    stelzen_rasthaus: [0, 188, 184, 133],
    stelzen_stilles_haus: [684, 0, 150, 160],
    stelzen_stelzenhuette: [154, 0, 177, 184],
    stelzen_halle_kerze: [333, 0, 136, 178],
    boot: [435, 323, 72, 32],
    schilf: [943, 188, 46, 58],
    seerosen: [720, 323, 52, 30],
    reusen: [542, 323, 44, 32],
    weide: [836, 0, 125, 140],
    pfahl: [301, 323, 13, 40],
    glockenturm: [0, 0, 152, 186],
    dach1: [588, 323, 93, 30],
    dach2: [206, 323, 93, 45],
    schornstein: [905, 188, 36, 59],
  },
  boden: {      // Name: x, y, Breite, Höhe
    gras: [0, 0, 192, 192],
    weg: [194, 0, 192, 192],
    planken: [566, 0, 192, 128],
    gras2: [388, 0, 176, 176],
  },
  // BOGEN ENDE
});
