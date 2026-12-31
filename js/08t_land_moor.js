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
  tuer: { stelzen_rasthaus: 94, stelzen_stilles_haus: 76, stelzen_stelzenhuette: 88, stelzen_halle_kerze: 69 },
  licht: { stelzen_rasthaus: [[52, 58, 6], [138, 58, 6], [74, 61, 4], [111, 61, 4]], stelzen_stilles_haus: [[74, 70, 5]], stelzen_stelzenhuette: [[122, 112, 6], [53, 112, 4]], stelzen_halle_kerze: [[69, 27, 6, 0, 9], [69, 75, 6, 0, 10]], laterne: [[22, 40, 6]], weide: [[89, 63, 4], [25, 68, 5]] },

  steg: { stelzenried: 'lMT' },                                   // was auf den Stegen steht
  stellen: {                                                      // Angebundenes und Schwimmendes im Dorf
    stelzenried: [
      ['weide', 338, 150], ['boot', 310, 478], ['boot', 626, 292, 'g'], ['boot', 800, 566], ['reusen', 236, 410], ['reusen', 772, 444],
      ['schilf', 84, 262, 'g'], ['schilf', 262, 268, 'g'], ['schilf', 806, 296, 'g'], ['schilf', 228, 520], ['schilf', 352, 540], ['schilf', 822, 420], ['schilf', 474, 120, 'g'], ['schilf', 596, 250, 'g'], ['schilf', 72, 392, 'g'],
      ['seerosen', 130, 300, 'fg'], ['seerosen', 226, 318, 'fg'], ['seerosen', 622, 336, 'fg'], ['seerosen', 764, 336, 'f'], ['seerosen', 300, 520, 'fg'], ['seerosen', 806, 494, 'fg'], ['seerosen', 536, 106, 'f'], ['seerosen', 770, 520, 'f'],
      ['pfahl', 292, 262], ['pfahl', 572, 262], ['pfahl', 100, 418], ['pfahl', 252, 328], ['pfahl', 796, 356], ['pfahl', 796, 452], ['pfahl', 388, 612], ['pfahl', 444, 540], ['pfahl', 642, 582], ['pfahl', 732, 582],
    ],
  },

  // BOGEN ANFANG (schreibt tools/landbogen.py, nicht von Hand ändern)
  stand: '0d53ce12',
  teile: {      // Name: x, y, Breite, Höhe, dazu die Lichter als [x, y, halbe Breite] im Bild
    busch: [41, 300, 38, 34],
    fels1: [155, 300, 31, 32],
    fels2: [234, 300, 35, 30],
    stumpf: [325, 300, 38, 30],
    schild: [988, 186, 36, 37],
    bank: [424, 300, 56, 26],
    steinlaterne: [938, 186, 33, 48],
    kiste: [365, 300, 34, 28],
    pilze: [482, 300, 27, 24],
    hoch: [0, 300, 39, 36],
    laterne: [606, 186, 37, 72],
    marktstand: [645, 186, 72, 64],
    baum1_k: [767, 186, 45, 54],
    baum1_m: [339, 186, 72, 86],
    baum1_g: [151, 186, 92, 110],
    baum2_k: [814, 186, 42, 54],
    baum2_m: [413, 186, 67, 86],
    baum2_g: [0, 186, 87, 112],
    baum3_k: [858, 186, 47, 54],
    baum3_m: [482, 186, 74, 86],
    baum3_g: [245, 186, 92, 107],
    baum4_k: [907, 186, 29, 54],
    baum4_m: [558, 186, 46, 86],
    baum4_g: [89, 186, 60, 112],
    halme1: [573, 300, 26, 15],
    halme2: [601, 300, 30, 15],
    wollgras: [401, 300, 21, 28],
    sumpffarn: [511, 300, 30, 20],
    heide: [543, 300, 28, 18],
    alte_schule: [469, 0, 184, 152, [[42, 104, 9], [91, 99, 7], [134, 104, 9]]],
    stelzen_rasthaus: [782, 0, 184, 133],
    stelzen_stilles_haus: [317, 0, 150, 160],
    stelzen_stelzenhuette: [0, 0, 177, 184],
    stelzen_halle_kerze: [179, 0, 136, 178],
    boot: [81, 300, 72, 32],
    schilf: [719, 186, 46, 58],
    seerosen: [271, 300, 52, 30],
    reusen: [188, 300, 44, 32],
    weide: [655, 0, 125, 140],
    pfahl: [973, 186, 13, 40],
  },
  boden: {      // Name: x, y, Breite, Höhe
    gras: [0, 0, 192, 192],
    weg: [194, 0, 192, 192],
    planken: [566, 0, 192, 128],
    gras2: [388, 0, 176, 176],
  },
  // BOGEN ENDE
});
