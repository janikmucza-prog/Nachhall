'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Landschaft Grünwirr: die Startwelt als Dschungel. Nur Daten, gemalt wird in js/08t_land.js und js/08t_land_boden.js
// Was die Felder bedeuten, steht in docs/landschaften.md
// ===================================================================
LANDBILD.melde('gruenwirr', {
  // Kennungen der Außenkarten, die so aussehen. Innenräume, der Park und die Unterwasserkarten gehören nie dazu
  karten: ['wurzelheim', 'farnpfad', 'lianenfurt', 'dickichtweg', 'blaetterdach', 'moosgarten', 'flussaue', 'tempelhain', 'verwachsen', 'lichtung', 'liegeriese', 'quellsee'],
  kronen: ['blaetterdach'],      // liegt oben in den Kronen: überall Stege, darunter das Blättermeer

  // Boden: Kacheln aus boden.webp
  gras: 'gras', gras2: 'gras2', weg: 'weg', platz: 'platz', planken: 'planken',

  // Bewuchs. Was öfter in der Liste steht, kommt öfter vor
  baum: ['baum2', 'urwald', 'riesenblatt', 'banane', 'baum3', 'urwald', 'bluetenbaum', 'baum2', 'riesenblatt'],
  busch: ['monstera', 'busch2', 'paradies'],
  hoch: 'hoch',                                                   // hohes Gras, in dem gekämpft wird
  halme: ['halme2', 'farn', 'halme3', 'halme2'], steine: 'steine', // am Wegrand
  blumen: ['blume1', 'orchidee', 'blume2', 'paradies'],            // auf Blumenfeldern
  streu: 0.06, streuen: ['orchidee', 'farn', 'farn', 'kokos', 'halme3', 'blume3'],      // verstreut auf freier Wiese
  fuss: ['halme2', 'farn', 'halme3', 'farn', 'orchidee'], ecke: ['monstera', 'busch2', 'paradies'],      // wächst an der Hauswand und an den Hausecken

  unterholz: ['farn', 'busch2', 'halme2', 'monstera', 'farn', 'halme3', 'paradies'],      // vor der vordersten Baumreihe
  laub: { liegeriese: ['riesenkrone0', 'riesenkrone1', 'riesenkrone2', 'riesenkrone3'] },      // alte Laubhaufen (Name in STOFF), die gemalte Blätter bekommen

  // Kleine Dinge: Name in zubehoer() -> Bilder
  ding: { fels: ['fels1', 'fels2'], stumpf: ['stumpf'], schild: ['schild'], bank: ['bank'], steinlaterne: ['steinlaterne'], laterne: ['laterne'], kiste: ['kiste'], post: ['post'], brunnen: ['brunnen'], stand: ['stand'], bambus: ['bambus'], ranken: ['ranken'] },

  // Häuser: je Karte das Ziel der Tür, bei Häusern ohne Innenraum das Feld der Tür 'x,y'
  haus: {
    wurzelheim: { haus_spieler: 'haus_spieler', haus_bo: 'haus_bo', zelt: 'zelt', halle_kraft: 'halle_kraft', '4,16': 'huette_kokos', '20,16': 'huette_stamm' },
    lianenfurt: { rasthaus_l: 'l_rasthaus', kraemer_l: 'l_kraemer', haus_l: 'l_haus', halle_flut: 'l_halle_flut' },
    blaetterdach: { haus_b: 'b_haus_b', haus_b2: 'b_haus_b2', rasthaus_b: 'b_rasthaus_b', halle1: 'b_halle1' },
  },
  tuer: { l_kraemer: 94, b_halle1: 143, riesenbaum: 120 },                       // wo die Tür im Bild sitzt, wenn nicht in der Mitte
  licht: {                                                         // eigene Lichter, wo die Liste aus der Werkstatt fehlt oder danebenliegt. Als vierte Zahl eine 1: bunte Birne, leuchtet in jeder Farbe. Fünfte Zahl: halbe Höhe bei hohen Fenstern
    b_halle1: [[142, 94, 12, 0, 22], [112, 111, 4], [172, 111, 4], [93, 145, 13, 0, 23], [191, 144, 13, 0, 23], [69, 144, 4], [216, 144, 4]],
    riesenbaum: [[61, 126, 4], [177, 126, 4], [189, 144, 4], [49, 153, 3], [47, 137, 3], [81, 135, 3], [120, 228, 12]], halle_kraft: [[59, 99, 12], [190, 100, 12], [82, 91, 3], [154, 92, 3], [166, 91, 3], [94, 91, 3]], huette_stamm: [[55, 75, 7], [130, 75, 7], [116, 66, 4]],
    zelt: [[60, 35], [49, 45], [33, 56], [25, 61], [83, 35], [97, 45], [110, 55], [116, 61], [132, 70], [13, 77], [31, 79], [51, 80], [87, 80], [108, 80], [126, 79]].map(p => [...p, 2, 1]),
  },
  riese: 'riesenbaum', riesentuer: { wurzelheim: 11 },             // die Riesenwurzel in Wurzelheim. Das runde Türchen sitzt über Spalte 11, dort geht es später hinein
  sicht: { wurzelheim: '15,17' },                                  // hier wachsen die Bäume davor niedriger, siehe FREIE_SICHT in js/08n_sicht.js

  // BOGEN ANFANG (schreibt tools/landbogen.py, nicht von Hand ändern)
  stand: '517f2421',
  teile: {      // Name: x, y, Breite, Höhe, dazu die Lichter als [x, y, halbe Breite] im Bild
    baum2_k: [397, 678, 51, 60],
    baum2_m: [73, 678, 74, 87],
    baum2_g: [460, 564, 90, 106],
    baum3_k: [450, 678, 53, 60],
    baum3_m: [227, 678, 74, 84],
    baum3_g: [738, 564, 90, 102],
    busch2: [87, 768, 38, 29],
    fels1: [48, 768, 37, 32],
    fels2: [259, 768, 36, 21],
    stumpf: [223, 768, 34, 22],
    schild: [849, 678, 26, 36],
    bank: [0, 768, 46, 32],
    steinlaterne: [959, 678, 30, 33, [[14, 18, 4]]],
    laterne: [607, 678, 17, 60, [[8, 25, 4]]],
    kiste: [127, 768, 36, 29],
    post: [829, 678, 18, 36],
    brunnen: [556, 678, 49, 60],
    stand: [731, 678, 56, 54],
    bambus: [303, 678, 38, 60],
    ranken: [789, 678, 38, 42],
    hoch: [877, 678, 40, 35],
    blume1: [326, 768, 21, 18],
    blume2: [349, 768, 24, 18],
    blume3: [407, 768, 22, 15],
    haus_spieler: [181, 253, 173, 156, [[46, 107, 10], [127, 107, 10]]],
    haus_bo: [356, 253, 211, 154, [[64, 120, 10], [146, 120, 10]]],
    halle_kraft: [372, 413, 248, 146, [[59, 99, 12], [190, 100, 12]]],
    huette_stamm: [552, 564, 184, 106, [[55, 75, 7], [130, 75, 7]]],
    zelt: [520, 0, 145, 160],
    riesenbaum: [0, 0, 236, 251, [[100, 64, 5], [145, 77, 6], [120, 228, 12]]],
    halme2: [375, 768, 30, 16],
    halme3: [431, 768, 28, 15],
    steine: [479, 768, 24, 9],
    l_rasthaus: [186, 413, 184, 148, [[17, 77, 7], [165, 77, 7], [47, 105, 10], [136, 105, 10], [91, 54, 6]]],
    l_kraemer: [622, 413, 184, 130, [[51, 85, 8], [129, 85, 8]]],
    l_haus: [755, 253, 184, 152, [[44, 107, 9], [135, 107, 9]]],
    l_halle_flut: [0, 413, 184, 149, [[51, 79, 9], [132, 79, 9], [51, 114, 9], [134, 114, 9]]],
    b_haus_b: [667, 0, 180, 158, [[90, 78, 9], [54, 96, 6]]],
    b_haus_b2: [569, 253, 184, 153, [[93, 49, 3], [70, 75, 8], [113, 75, 8]]],
    b_rasthaus_b: [0, 253, 179, 158, [[64, 111, 4], [117, 111, 4], [42, 121, 8], [139, 121, 8]]],
    b_halle1: [238, 0, 280, 193, [[142, 94, 12], [112, 111, 4], [172, 111, 4], [93, 145, 13], [191, 144, 13]]],
    banane_k: [343, 678, 52, 60],
    banane_m: [830, 564, 76, 88],
    banane_g: [268, 564, 94, 109],
    urwald_k: [676, 678, 53, 60],
    urwald_m: [149, 678, 76, 87],
    urwald_g: [364, 564, 94, 107],
    riesenblatt_k: [626, 678, 48, 60],
    riesenblatt_m: [0, 678, 71, 88],
    riesenblatt_g: [176, 564, 90, 112],
    bluetenbaum_k: [505, 678, 49, 60],
    bluetenbaum_m: [908, 564, 72, 88],
    bluetenbaum_g: [808, 413, 91, 112],
    monstera: [919, 678, 38, 33],
    paradies: [165, 768, 28, 29],
    orchidee: [195, 768, 26, 24],
    farn: [297, 768, 27, 20],
    kokos: [461, 768, 16, 14],
    huette_kokos: [0, 564, 174, 112, [[87, 60, 10], [54, 86, 6], [119, 86, 6]]],
  },
  boden: {      // Name: x, y, Breite, Höhe
    gras: [0, 0, 192, 192],
    weg: [388, 0, 192, 192],
    platz: [194, 0, 192, 192],
    planken: [728, 0, 192, 128],
    gras2: [582, 0, 144, 144],
  },
  // BOGEN ENDE
});
