'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Innenräume. Anleitung: docs/innenraeume.md
//
// Jeder Raum ist ein ganzes Bild (grafik/land/innen/<karte>.webp): Boden, Wände, Möbel und gemalter Rand. Laden, Blende und Rückfall auf die alte Zeichnung macht js/08t_land.js.
//
// WAS AUS DEM ALTEN RAUM KOMMT
//   Umrisse     Was vor der Figur stehen kann, wird mit den Umrissen der alten Möbel aus dem neuen Bild geschnitten
//   Leben       Uhrzeiger, Flammen, Mühlrad und alles andere, was sich bewegt, malt der Raum wie bisher selbst (die alte Kette läuft davor)
//   Zustände    Das Bild zeigt den Anfang. Hat sich ein Feld geändert, kommt dort ein anderes Feld des neuen Bilds hin (STATT). Ist ein Merker aus WANDEL gesetzt oder ein Feld ohne
//               STATT anders, wird der alte Raum einmal wie am Anfang und einmal wie jetzt zusammengesetzt. Nur was sich dabei unterscheidet, kommt aus der alten Zeichnung
//   Wasser      Räume mit drei alten Bodenbildern: Wo sich dort etwas bewegt, schwankt das neue Bild ein wenig hin und her
//   Fundsachen  Beutel stehen nie im Bild
//
// Geladen wird ein Raum erst, wenn man in die Nähe seiner Tür kommt. Die letzten BEHALTEN Räume bleiben im Speicher
// ===================================================================
const RAUMBILD = { laender: {}, bereit: (ids) => Promise.all((ids || Object.keys(RAUMBILD.laender)).map(id => LANDBILD.lade(RAUMBILD.laender[id]))) };      // bereit: für Prüfungen und Bilder
{
// BILDER ANFANG
const BILDER = {
  atem: 0xbfdd8984, dd_haus_a: 0xaa85544e, dd_haus_b: 0xb1543f5c, dd_haus_c: 0x3ebfc023, dd_haus_d: 0xba8e1882, dd_haus_e: 0x358294f6, dd_haus_f: 0xbbaafbfa,
  fundbuero: 0x2526ced6, geroell: 0x8c071231, gf_farbe1: 0x755d1ea9, gf_farbe2: 0x996bcd6d, gf_farbe3: 0x3c4ab0da, gf_licht1: 0x2767e746, gf_licht2: 0x77dcbff4,
  gf_licht3: 0xb6cee46c, gf_licht4: 0xc6184757, gf_wurzel1: 0xb30abffb, gf_wurzel2: 0x0b95f372, gf_wurzel3: 0x0f18540e, gf_wurzel4: 0x21ef9725, grotte: 0xf7f64cfb,
  gw_haus_a: 0x16037112, gw_haus_b: 0x80cb4072, gw_haus_c: 0x6478fca3, gw_haus_d: 0x2fef6794, gw_haus_e: 0x020da492, gw_haus_f: 0xe6e063bc, gw_haus_f_oben: 0xb2dfda9d,
  gw_haus_g: 0xb1e712ec, gw_haus_h: 0xc7079872, gw_haus_j: 0x27e2271d, gw_haus_k: 0x0262e456, gw_haus_l: 0x2c4f13d3, gw_haus_m: 0x8d74e0f7, gw_muehle: 0x222b9dd7,
  gw_muehle_oben: 0x613be671, halle1: 0x55d72233, halle2: 0xda053a88, halle3: 0x8eab42cd, halle_asche: 0x7287ee71, halle_flut: 0xe9dd4cb4, halle_frost: 0x3cd9d731,
  halle_fund: 0x426321bf, halle_glocken: 0xe917a9d5, halle_heide: 0x9eda1a66, halle_heide2: 0x28fd0d14, halle_kerze: 0x2750718c, halle_kraft: 0x717a1caf,
  halle_kueste: 0x2d92bc3f, halle_sand: 0x57ebd93b, haus_archiv: 0x5b9fa24e, haus_b: 0xfc1748e6, haus_b2: 0x048417ec, haus_bo: 0x3b3e9e60, haus_f1: 0x76c26c52,
  haus_f2: 0x5d961d39, haus_g1: 0xdbf04209, haus_g2: 0x9c001ef5, haus_ilva: 0x9bf149b1, haus_l: 0x06eaffbd, haus_p: 0x74f8d043, haus_spieler: 0x6bbda6cb,
  haus_stelz: 0x8f35d7aa, haus_t1: 0xfae86a78, haus_t2: 0x2d592e34, hg_esse: 0x4ae5b802, hg_esse_unten: 0xa9771458, hg_glutmesser: 0xb29d332e, hg_haus_a: 0xd96bf45a,
  hg_haus_b: 0xa2032340, hg_haus_c: 0xd7eb20dc, hg_haus_d: 0x03c5f6d4, hg_haus_e: 0x7e3ad20e, hg_haus_f: 0xe9e63b77, hg_haus_g: 0x516c456f, hg_haus_h: 0x11e46d1a,
  hg_haus_i: 0xa373daf9, hg_haus_j: 0x575fe523, hg_haus_j_oben: 0xc4fb9d6e, hg_haus_k: 0x40312103, hg_haus_l: 0x07e72071, hh_bad: 0x9d6983ff, hh_haus_a: 0xbe7dbedc,
  hh_haus_a_oben: 0x1bf0d6aa, hh_haus_b: 0xcad3b50b, hh_haus_c: 0x0b620130, hh_haus_d: 0x4a1d58b1, hh_haus_e: 0x871b1242, hh_haus_f: 0x15ebc0c0, hh_haus_g: 0x90349898,
  hh_haus_h: 0xf0c24779, hh_haus_i: 0x35d25cda, hh_haus_j: 0xc1fd4d46, hh_markthalle: 0x142306c8, kartenhaus: 0x536d60a4, kaufhaus1: 0xc72b0b6f, kaufhaus2: 0x1d082aba,
  kaufhaus3: 0x117bc27c, kaufhaus4: 0x6115dc0f, kraemer_dd: 0x1eaf660d, kraemer_f: 0x1a03fcda, kraemer_gw: 0xbbb1d1f3, kraemer_hg: 0x8f8d10e8, kraemer_hh: 0xc2a765a5,
  kraemer_l: 0x1bf5276c, kraemer_p: 0x9e8988ef, kraemer_rh: 0xd7070e16, kraemer_sb: 0x0a8bfbd0, kraemer_sw: 0x7b7f973e, kraemer_t: 0x608b96d0, kraemer_tt: 0xc250c5c6,
  leuchtfeuer: 0x5b17512c, muehle1: 0x1af03c3e, muehle2: 0xb788ce75, muehle3: 0xc16ca1d9, muehle4: 0x4fdf16bd, nesthof_stube: 0x91fd94a2, rasthaus_b: 0x7c1fb3a3,
  rasthaus_dd: 0x8433f8b0, rasthaus_f: 0x3957d83c, rasthaus_g: 0x141a8a3a, rasthaus_gw: 0x75f3bacd, rasthaus_hg: 0x6a24915f, rasthaus_hh: 0xa3fc25fb,
  rasthaus_l: 0xead1aeb6, rasthaus_p: 0xff0ddf1e, rasthaus_rh: 0x59fb8dfc, rasthaus_s: 0xbfe4ae26, rasthaus_sb: 0x5d1ac995, rasthaus_sw: 0xd80ccd29,
  rasthaus_t: 0xfb7d39a6, rasthaus_tt: 0xe9e18f20, rasthaus_ub: 0x689b83af, rathaus: 0x6c7f88eb, rh_haus_a: 0x0e3adc48, rh_haus_b: 0x575b1bf6, rh_haus_c: 0x7ad37d18,
  rh_haus_d: 0xfee00a83, rh_haus_e: 0x3d8f976d, rueckgrat1: 0xc67d824c, rueckgrat2: 0x15f709d2, rueckgrat3: 0x956d1800, sb_haus_a: 0x394edbe4, sb_haus_b: 0x7e69197b,
  sb_haus_c: 0xad7cea7a, sb_haus_d: 0xe3968f66, sb_haus_e: 0x5955b262, schlaf1: 0xa3cefdc2, schlaf2: 0xa1395551, schlaf3: 0x8144f727, schule_a: 0x55e277f8,
  sg_rast: 0x88250b99, sg_tor: 0xc5db4632, stollen: 0xd648d37a, sw_haus_a: 0x5485f54b, sw_haus_b: 0x5becd420, sw_haus_c: 0x2cfbbb3f, sw_haus_d: 0xd15c524a,
  sw_haus_e: 0x5e52e740, sw_haus_f: 0x5250ab12, tempel1: 0x772bc684, tempel2: 0xb3fbc43a, tempel3: 0x9cdee7e2, tt_bad: 0x3cf7f31e, tt_basar: 0x4d911341,
  tt_haus_a: 0x1363782f, tt_haus_b: 0xd6ff2762, tt_haus_c: 0xbbc4c5a2, tt_haus_d: 0x0144c7d6, tt_haus_e: 0x9f0ec80e, tt_haus_f: 0x428954bb, tt_haus_g: 0x9d466d20,
  tt_haus_h: 0x502af614, tt_haus_i: 0x7696fe2e, tt_haus_j: 0x3f2ee480, tt_haus_k: 0x7eae6eb8, tt_haus_l: 0x470a9265, tt_haus_m: 0xdbf577e3, tt_haus_m_oben: 0x2e630156,
  tt_haus_n: 0x457d6a01, tt_haus_o: 0xb7f6baa2, turm1: 0x10e33501, turm2: 0x782dc4b1, turm3: 0x78f7940c, turmtreppe: 0x504c314f, ub_deck1: 0xfb9b7702,
  ub_deck2: 0x235eb884, ub_deck3: 0x55e7327c, ub_glocke: 0xf7c09035, ub_haus_a: 0xb790e5b1, ub_haus_b: 0x2bf2b2f6, ub_haus_c: 0xff762d95, ub_kram: 0x70657e65,
  ub_lausch: 0x834bcae5, versunken: 0x85299b92, wrack1: 0xbe4192e0, wrack2: 0xab82020c, wrack3: 0x82123a37, zelt: 0xd53f11d8,
};
// BILDER ENDE
// Wo ein Möbel im neuen Bild neben seinem alten Platz steht: 'x,y:dx,dy' in Punkten. Gemessen von tools/innenversatz.py
// VERSATZ ANFANG
const VERSATZ = {
  dd_haus_a: '157,204:0,2',
  grotte: '348,16:1,-2',
  gw_haus_a: '288,37:2,-1 414,129:-2,0',
  gw_haus_b: '91,115:2,0 251,39:0,-2',
  gw_haus_d: '95,253:0,-2 255,253:0,-2',
  gw_haus_e: '136,-49:0,-3 24,71:2,0 410,179:0,2',
  gw_haus_g: '218,217:2,-1',
  gw_haus_h: '124,35:1,-2 378,273:0,2',
  gw_haus_j: '440,113:-2,0',
  gw_haus_k: '141,-1:-2,-1',
  gw_haus_l: '90,-3:-1,-2 335,25:-2,-1',
  halle3: '413,161:2,2 631,214:2,0',
  halle_asche: '223,610:2,0 255,610:2,0 863,420:2,0 826,612:2,-2',
  halle_fund: '31,-10:-1,-2 415,-10:1,-2',
  halle_glocken: '260,35:2,0 81,163:2,2 196,195:2,0 606,163:2,0 68,355:2,0 561,483:2,-1 235,515:3,0 290,610:-2,2 222,32:2,0 332,126:2,0',
  halle_heide: '20,336:-4,0',
  halle_kueste: '890,136:-2,1 537,252:-2,1 417,457:2,-4 897,439:0,-4',
  halle_sand: '58,484:-3,0 856,34:-3,0 694,73:2,1 509,480:-2,-1 893,256:-1,-2 253,480:0,-2 381,256:0,-2 252,104:2,2',
  haus_archiv: '217,540:0,-2',
  haus_b: '152,196:1,2',
  haus_b2: '319,50:-4,0 69,124:-6,6 376,70:0,-2',
  haus_bo: '435,212:-3,-1',
  haus_f1: '40,212:-2,-1',
  haus_g1: '156,112:-3,0 28,146:-2,2 181,152:1,2 350,6:-1,-4 471,6:1,-4 473,46:0,-2 443,82:0,-2',
  haus_ilva: '153,22:0,-2 343,40:0,-2 33,130:-2,0 117,126:0,2',
  haus_p: '33,62:-2,0 87,6:0,-3 22,206:-2,0',
  haus_t1: '158,280:1,2',
  haus_t2: '243,1:2,-1',
  hg_esse: '670,241:-2,2',
  hg_esse_unten: '322,145:2,14',
  hg_haus_b: '30,199:-3,-1',
  hg_haus_d: '26,297:0,3',
  hg_haus_g: '414,87:-2,-4',
  hg_haus_h: '161,243:0,-4 384,211:0,-2',
  hg_haus_i: '191,269:1,-2',
  hg_haus_j: '58,197:-2,2',
  hg_haus_j_oben: '32,125:1,3 61,211:-2,3',
  hg_haus_k: '28,83:-2,2 159,37:-1,-2 544,115:2,0 126,279:2,1 447,277:2,0',
  hg_haus_l: '233,122:-2,-1 105,154:0,2 108,162:0,2 105,186:0,2 108,194:0,2 105,218:-3,0 108,226:0,2 105,250:0,2 111,258:1,4 108,258:0,2 105,282:0,2 364,162:14,-15 361,186:-2,4 169,314:0,2 175,322:1,2 201,314:0,2 207,322:1,2 233,314:0,2 239,322:-1,2 265,314:0,2 271,322:1,2 297,314:1,2 303,322:1,2 329,314:1,2 137,250:0,2 143,258:1,4 169,250:0,2 175,258:1,4 201,250:0,2 207,258:1,4 233,250:0,2 239,258:0,2 265,250:0,2 271,258:0,2 158,169:0,2 257,357:1,2 191,364:1,2 415,215:1,-2 33,165:-2,1',
  hh_haus_a: '179,-8:1,-2 157,135:2,-1 64,234:-2,-1',
  hh_haus_d: '73,154:-2,-1',
  hh_haus_f: '474,184:-2,-2',
  hh_haus_i: '410,170:-2,0 281,296:2,0',
  kartenhaus: '25,343:1,-2',
  kraemer_dd: '29,-10:-1,-2 217,-10:-2,-1',
  kraemer_hg: '255,37:0,-2 319,67:0,-2',
  kraemer_sb: '254,173:0,2',
  kraemer_sw: '58,-3:0,-2',
  kraemer_tt: '89,23:2,-1',
  muehle1: '194,64:-1,2 642,320:-2,-2',
  rasthaus_dd: '30,-10:-1,-2',
  rasthaus_hh: '30,-2:0,-2 217,-12:0,-2',
  rasthaus_rh: '63,133:2,-1 191,69:-2,0',
  rasthaus_sb: '120,213:-2,2',
  rasthaus_tt: '92,33:0,-3',
  rasthaus_ub: '124,-12:1,-2 280,-20:-1,-2 25,178:-1,2',
  rathaus: '543,99:-1,2 158,215:-1,-2',
  rh_haus_a: '188,65:2,0 541,147:1,2',
  rh_haus_c: '190,185:0,-4',
  rh_haus_d: '58,229:0,2',
  rh_haus_e: '188,115:-2,0',
  rueckgrat2: '525,250:2,-2',
  sb_haus_a: '60,215:-2,-3 79,285:-1,-2',
  sb_haus_b: '534,193:0,2 154,269:0,2 409,275:0,4',
  sb_haus_c: '249,31:1,-2',
  sb_haus_e: '376,43:-3,-1 120,99:-1,-2 311,179:0,-2',
  schlaf1: '125,134:-2,-3 541,198:1,-3 49,-22:-2,-1 412,242:2,1',
  schlaf2: '172,92:-2,1 620,92:2,0 607,204:2,4 126,296:2,-3 158,296:0,-5 94,328:0,-2',
  schule_a: '49,106:-5,0 276,78:2,-2 276,142:2,0 52,174:-2,0 476,24:-1,-2 28,282:-2,0',
  stollen: '31,-10:-2,-1 543,374:-2,0',
  sw_haus_c: '28,3:-3,-1 336,-1:1,-3 730,169:2,2',
  sw_haus_d: '410,121:-1,-2 120,207:2,1 185,279:1,2',
  sw_haus_e: '252,75:-2,0',
  tempel1: '31,-10:-2,-2 543,-10:-1,-2',
  tempel2: '31,-10:0,-3',
  tempel3: '543,-10:-3,-1',
  tt_bad: '89,263:1,-2 409,271:0,-2 185,353:1,-4',
  tt_basar: '149,399:-2,-1',
  tt_haus_b: '153,157:2,0 154,193:2,1',
  tt_haus_c: '26,163:-5,0',
  tt_haus_d: '273,9:1,-2 32,113:1,2',
  tt_haus_e: '222,195:2,-1 59,51:-3,0 479,241:-3,-1',
  tt_haus_f: '247,161:-1,3',
  tt_haus_g: '58,33:-2,2 147,259:1,2',
  tt_haus_m: '28,485:-1,-2 188,463:2,-1 217,323:2,3 380,297:2,-2 314,225:0,-2',
  tt_haus_n: '345,385:-2,0',
  turm1: '157,166:-4,-4 477,262:1,-4 477,294:-4,-4 477,326:4,-4',
  turm2: '382,130:-2,-6 286,354:-2,-3 286,418:-2,-4 382,482:-5,-5',
  turm3: '98,130:3,2 89,167:-2,-7',
  turmtreppe: '351,-10:-1,-2',
  ub_deck1: '588,284:1,-2',
  ub_deck3: '50,234:-2,0 159,286:2,-1',
  ub_haus_b: '0,108:0,2 0,236:0,-2 160,132:0,2',
  ub_haus_c: '158,12:1,-2',
  ub_lausch: '277,158:-2,1',
  wrack1: '248,246:2,2 282,250:1,2 248,32:2,-1',
  wrack2: '214,244:2,0 632,212:1,-2',
  wrack3: '143,6:-2,0',
};
// VERSATZ ENDE
// Merker, die einen Raum sichtbar verändern. @name steht für W.name (gilt nur, solange man im Raum ist). name+ heißt: Auch der Boden sieht dann anders aus. name=2 heißt: erst bei diesem Wert
const WANDEL = {
  geroell: ['glanz_geroell'], halle_flut: ['tor_halle_flut'], tempel1: ['krypta', '@reim'],
  stollen: ['glanz_stollen'], turm2: ['turm_chor+'], halle2: ['zeichen2'],
  halle_kueste: ['moewe_pegel+', 'moewe_floss'], versunken: ['glanz_versunken'], wrack1: ['schlagseite'], wrack3: ['seite5+'], leuchtfeuer: ['ende+'],
  kartenhaus: ['heide', 'frost', 'sand', 'asche'].flatMap(l => ['odila_' + l + '+', 'gw_fetzen_' + l + '+', 'fetzen_' + l + '+']),
  gw_haus_j: ['gw_schild'], rathaus: ['gw_gast'], muehle2: ['gm_klappe+'], muehle3: ['gm_keil1', 'gm_keil2'], muehle4: ['gm_segel+'],
  halle_frost: ['hf_ofen1', 'hf_ofen2', 'hf_ofen3', 'hf_ofen4', 'zeichen_frost'], hh_haus_c: ['hh_block', 'q_hh_streit=2'], hh_haus_e: ['fi_ofen'], hh_haus_f: ['fi_socken'], dd_haus_a: ['fi_fach'], dd_haus_c: ['fi_schal'], dd_haus_e: ['fi_faden'],
  halle_sand: ['sand_t1', 'sand_t2', 'sand_t3', 'sand_t4', 'sand_t5', 'sandProbe', 'zeichen_sand'], tt_haus_h: ['si_mittwoch'], tt_haus_l: ['fs_fertig'], sb_haus_c: ['fs_fertig'], sb_haus_d: ['fs_fertig'],
  hg_esse: ['asche_fertig+', 'q_hg_mahlzeit=2'], hg_glutmesser: ['asche_fertig+'], hg_haus_b: ['hg_topf'], hg_haus_i: ['hg_regen+'], hg_haus_j: ['q_hg_buch=2'], hg_haus_l: ['hg_drei=2+'], rh_haus_b: ['rh_ort+'], rh_haus_c: ['rh_licht+'],
};
// Ein Feld, das sich im Lauf der Geschichte ändert, und das Feld, dessen Bild dann dort liegt: 'x,y' -> [x, y] oder [x, y, Punkte, die es ringsum weiter reicht]
const STATT = {
  halle1: { '1,3': [2, 7, 6], '2,3': [3, 7, 6], '3,3': [3, 7, 6], '4,3': [4, 7, 6], '5,3': [4, 7, 6], '6,3': [6, 7, 6], '7,3': [7, 7, 6], '8,3': [7, 7, 6], '9,3': [8, 7, 6] },
  halle_kraft: { '7,3': [7, 4] }, halle_flut: { '7,3': [7, 2], '8,3': [8, 2], '9,3': [9, 2] },
  tempel1: { '8,3': [8, 4], '9,3': [9, 4], '10,3': [10, 4] },
  halle_kerze: { '5,3': [5, 2, 3], '6,3': [6, 2, 3], '7,3': [7, 2, 3] },
};
// Was an zwei Plätzen liegen kann, je nachdem, wie der Schalter der Karte steht. hier und dort: Nummern seiner Feldgruppen, am Anfang liegt es hier. holz: Ausschnitt im Bild [x, y, Breite, Höhe], um: Weg nach dort, leer: Ecke eines gleich großen Stücks, das den alten Platz füllt
const FLOSS = {
  muehle1: [
    { hier: 0, dort: 1, holz: [426, 388, 124, 37], um: [-160, 0], leer: [424, 420] }, { hier: 2, dort: 3, holz: [63, 263, 33, 60], um: [-32, -96], leer: [98, 261] },
    { hier: 4, dort: 5, holz: [196, 229, 66, 34], um: [-96, 0], leer: [200, 272] }, { hier: 7, dort: 6, holz: [230, 130, 32, 61], um: [-64, 0], leer: [98, 130] },
  ],
};
// Kreise [x, y, r] oder Rechtecke [x, y, Breite, Höhe] in Punkten, in denen der Raum selbst etwas Bewegtes malt, das im Bild schon steht. loch: Das Bild ist dort so offen wie der alte Boden. alt: Dort liegt der alte Boden. stege: Rechtecke im Loch, in denen auch der Rand der alte ist
const FREI = {
  halle_heide: { loch: [[400, 464, 246]], stege: [[325, 200, 150, 130], [325, 598, 150, 130], [136, 389, 130, 150], [534, 389, 130, 150]] }, halle_heide2: { loch: [[304, 82, 60]], alt: [[304, 246, 68]] },
  kaufhaus4: { alt: [[832, 262, 154], [832, 288, 154]] }, gw_haus_h: { alt: [[390, 138, 64]] },
  muehle3: { alt: [[240, 360, 21], [406, 415, 21], [235, 0, 11, 345], [400, 0, 12, 400]] },      // die pendelnden Mehlsäcke
  sb_haus_d: { alt: [[193, 256, 43], [450, 256, 43]] }, ub_deck2: { alt: [[190, 510, 118, 27], [606, 510, 118, 27]] },
};
// Möbel, die im Bild falsch gemalt sind (ein Kamel mit zwei Köpfen, Leuchter ohne ihre Farben). Was über diesem Punkt steht, behält seine alte Zeichnung, wie mit o.genau. FREI nimmt das Gemalte weg
const ECHT = { ub_deck2: [[208, 330], [688, 330], [448, 426], [240, 554], [656, 554]], sb_haus_d: [[193, 250], [450, 250]] };
// Räume, die ab einem Merker heller sind: [Merker, Farbe zum Aufhellen]. Die Glockenhalle steht am Anfang unter Wasser (unterWasser in js/08q_halle_glocken.js), die Farbe nimmt genau dieses Blau zurück
const HELL = { halle_glocken: ['tor_halle_glocken', 'rgb(75,39,5)'] };
function erhellen(boden, farbe) { const [c, X] = abschrift(boden); X.globalCompositeOperation = 'color-dodge'; X.fillStyle = farbe; X.fillRect(0, 0, c.width, c.height); return c; }
const istEcht = (k, o) => o.genau || (ECHT[k.id] || []).some(([x, y]) => x > o.x && x < o.x + o.b.width && y > o.t && y < o.t + o.b.height);
// Räume der Mühle, die ihre Säcke erst beim Zeichnen dazustellen, und das Kennzeichen, dass sie schon stehen (HEIDE_REGT, js/08i_heide.js). k.schonImBild: Möbel, die der alte Raum außerhalb von kartenTeile malt und die im Bild schon stehen
const SPAETER = { muehle2: 'saecke', muehle4: 'ballen' };
for (const id in SPAETER) KARTEN[id].schonImBild = () => { const t = { dinge: [] }; HEIDE_REGT[id](KARTEN[id], t, 0); return t.dinge; };
const NAH = 7, BEHALTEN = 8;                          // Felder bis zur Tür, Räume im Speicher
const { neu, lesen } = LANDBILD, LEER = neu(1, 1)[0];

// ---------- Laden und wieder freigeben ----------
const lade = (L) => new Promise((gut, schlecht) => {
  const i = new Image(), da = () => { const [c, X] = neu(i.width, i.height); X.drawImage(i, 0, 0); L.grund = c; L.saum = false; gut(); };
  i.onload = () => (i.decode ? i.decode().then(da, da) : da()); i.onerror = () => schlecht(new Error('fehlt: ' + L.raum)); i.src = 'grafik/land/innen/' + L.raum + '.webp?' + L.stand.toString(16);
});
const FRISCH = [];                                    // zuletzt betreten oder vor der Tür geladen steht hinten
function freigeben(id) {
  const n = FRISCH.indexOf(id); if (n >= 0) FRISCH.splice(n, 1); FRISCH.push(id);
  while (FRISCH.length > BEHALTEN) { const alt = FRISCH.shift(), L = RAUMBILD.laender[alt]; if (L.zustand !== 'da') continue; L.grund.width = L.grund.height = 0; L.grund = L.alt = L.anfang = L.halmBild = null; L.zustand = 'fern'; KARTEN[alt].teile = null; }
}
{ const alt = ladeKarte; ladeKarte = function (id, ...rest) { if (RAUMBILD.laender[id]) freigeben(id); return alt(id, ...rest); }; }
{ const alt = weltSchritt; weltSchritt = function () {      // wer auf eine Tür zugeht, soll dahinter nicht warten müssen
  if (W && bildNr % 15 === 0) for (const t of W.karte.tore || []) { const L = RAUMBILD.laender[t[2]]; if (L && (L.zustand === 'fern' || L.zustand === 'fehlt') && Math.abs(t[0] - W.s.x) + Math.abs(t[1] - W.s.y) <= NAH) { freigeben(t[2]); if (RAUMBILD.laender[W.karte.id]) freigeben(W.karte.id); LANDBILD.lade(L); } }
  return alt();
}; }

// ---------- Einen Raum zusammensetzen ----------
// Die ersten Felder eines Raums. Hat er einen Schalter, steht der auf seiner ersten Stellung
const anfang = (k) => { const z = kopie(k.z), s = k.schalter; if (s) s.felder.forEach((g, n) => g.forEach(([x, y]) => { z[y][x] = s.zustand[0].includes(n) ? s.auf : s.zu; })); return z; };
const kopie = (z) => z.map(r => Array.from(r)), merker = (n) => n.replace(/[@+]|=.*/g, ''), gesetzt = (n) => n[0] === '@' ? !!(W[merker(n)] || []).length : n.includes('=') ? SP.flags[merker(n)] === parseInt(n.split('=')[1]) : !!SP.flags[merker(n)];
// Felder, die anders sind als am Anfang. Fundsachen zählen nicht, sie stehen nie im Bild
const andereFelder = (k, L) => { const fund = new Set((k.items || []).map(i => i.x + ',' + i.y)), F = []; L.ur.forEach((r, y) => r.forEach((c, x) => { if (k.z[y][x] !== c && !fund.has(x + ',' + y)) F.push([x, y]); })); return F; };
// Der alte Raum, wie er jetzt oder (anfang) mit den ersten Feldern und ohne die Merker aus WANDEL aussieht
function alterRaum(k, L, bauen, anfang) {
  if (!anfang) { k.teile = L.alt && L.alt.z === JSON.stringify(k.z) ? L.alt.t : null; k.neu = !!k.teile; const t = bauen(); L.alt = { t, z: JSON.stringify(k.z) }; return t; }
  if (L.anfang) return L.anfang; const flags = SP.flags, z = k.z, vorher = {}; SP.flags = Object.assign({}, flags); k.z = kopie(L.ur); for (const i of k.items || []) k.z[i.y][i.x] = z[i.y][i.x];
  for (const n of WANDEL[k.id] || []) if (n[0] === '@') { vorher[merker(n)] = W[merker(n)]; W[merker(n)] = []; } else delete SP.flags[merker(n)];
  k.teile = null; k.neu = false; try { return L.anfang = bauen(); } finally { SP.flags = flags; k.z = z; Object.assign(W, vorher); }
}
// Nur was ganz deckt: Der weiche Schatten eines Möbels gehört auf den Boden und nicht über die Figur
function schablone(b) { const im = lesen(b), d = im.data, [c, X] = neu(b.width, b.height); for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 150 ? 255 : 0; X.putImageData(im, 0, 0); return c; }
// Um wie viel ein Möbel im neuen Bild neben seinem alten Platz steht. Ein neues Ding richtet sich nach dem nächsten bekannten
const verrueckt = (L, o) => { const v = L.versatz[Math.round(o.x) + ',' + Math.round(o.t)]; if (v) return v; let nah = 70, um = [0, 0]; for (const s in L.versatz) { const [x, t] = s.split(',').map(Number), d = Math.hypot(x - o.x, t - o.t); if (d < nah) { nah = d; um = L.versatz[s]; } } return um; };
const ausschnitt = (L, o, grund) => { const [dx, dy] = L.versatz[Math.round(o.x) + ',' + Math.round(o.t)] || [0, 0], x = o.x + dx, t = o.t + dy, c = o.b.schablone || (o.b.schablone = schablone(o.b)), [b, X] = neu(c.width, c.height); X.drawImage(c, 0, 0); X.globalCompositeOperation = 'source-in'; X.drawImage(grund, -x, -t); return Object.assign({}, o, { x, t, b, extra: true, imBild: true }); };
const gleich = (a, b) => { if (a === b) return true; if (a.width !== b.width || a.height !== b.height) return false; const p = new Uint32Array(lesen(a).data.buffer), q = new Uint32Array(lesen(b).data.buffer); return p.every((v, i) => v === q[i]); };
const istFund = (k, o) => o.b.width < 48 && (k.items || []).some(i => (k.z[i.y] || [])[i.x] === 'T' && Math.abs(o.x + o.b.width / 2 - i.x * 32 - 16) < 12 && Math.abs(o.t + o.b.height - i.y * 32 - 28) < 14);
// Die Fläche von s ringsum r Punkte weiter, gefüllt mit dem alten Boden: Was gemalt ist, liegt nie auf den Punkt genau auf dem Alten
function breiter(s, r, alt) { const [f, F] = neu(s.width, s.height); for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) F.drawImage(s, x, y); F.globalCompositeOperation = 'source-in'; F.drawImage(alt, 0, 0); return f; }
// Der alte Boden kommt ins neue Bild, wo ein Möbel verschwunden ist, rund um geänderte Felder und, wenn ein Merker mit + gesetzt ist, überall dort, wo er jetzt anders aussieht
function geaendert(k, L, erst, jetzt, weg, felder) {
  const [c, X] = neu(L.grund.width, L.grund.height), alt = jetzt.boden[0], ganz = (WANDEL[k.id] || []).some(n => n.endsWith('+') && gesetzt(n)); X.drawImage(L.grund, 0, 0);
  if (ganz || felder.length) {
    const [m, M] = neu(c.width, c.height), a = lesen(erst.boden[0]), b = lesen(alt), p = new Uint32Array(a.data.buffer), q = new Uint32Array(b.data.buffer); for (let i = 0; i < p.length; i++) if (p[i] === q[i]) q[i] = 0; M.putImageData(b, 0, 0);
    if (!ganz) { X.save(); X.beginPath(); for (const [x, y] of felder) X.rect(x * 32 - 32, y * 32 - 32, 96, 96); X.clip(); X.drawImage(m, 0, 0); X.restore(); } else X.drawImage(breiter(m, 5, alt), 0, 0);
  }
  zudecken(X, L, weg, alt); return c;
}
// Wo im neuen Bild ein Möbel steht, das es dort nicht mehr geben soll, kommt der alte Boden hin
function zudecken(X, L, weg, alt) {
  for (const o of weg) { const s = schablone(o.b), r = 4, [f, F] = neu(s.width + r * 2, s.height + r * 2); for (let y = 0; y <= r * 2; y += 2) for (let x = 0; x <= r * 2; x += 2) F.drawImage(s, x, y); F.globalCompositeOperation = 'source-in'; F.drawImage(alt, r - o.x, r - o.t); const [dx, dy] = verrueckt(L, o); X.drawImage(f, o.x - r + dx, o.t - r + dy); }
}
// Bewegtes Wasser: Die alten Bodenbilder sagen, wo es sich bewegt, das neue Bild wird genau dort um einen oder zwei Punkte verschoben
function wellen(k, alte, boden) {
  const p = new Uint32Array(lesen(alte[0]).data.buffer); return alte.map((c, i) => {
    if (!i) return boden; const im = lesen(c), q = new Uint32Array(im.data.buffer), [m, M] = neu(c.width, c.height), [b, B] = neu(c.width, c.height); for (let j = 0; j < q.length; j++) q[j] = p[j] === q[j] ? 0 : 0xffffffff;
    M.putImageData(im, 0, 0); k.z.forEach((r, y) => r.forEach((f, x) => { if (f !== '~') M.clearRect(x * 32, y * 32, 32, 32); })); M.globalCompositeOperation = 'source-in'; M.drawImage(boden, i === 1 ? 2 : -2, i === 1 ? 0 : 1); B.drawImage(boden, 0, 0); B.drawImage(m, 0, 0); return b;
  });
}
// Außen geht das Bild auf SAUM Punkten weich in das über, was der alte Raum dort zeigt: seinen Boden oder, wo er offen ist, die Umgebung (js/08j_umgebung.js). Sonst sähe man um kleine Räume eine Kante
const SAUM = 12;
function saeumen(L, alt) {
  const w = alt.width, h = alt.height, [m, M] = neu(w, h), [c, X] = neu(w, h); L.saum = true;
  for (const [x, y, u, v] of [[0, 0, SAUM, 0], [0, 0, 0, SAUM], [w, 0, w - SAUM, 0], [0, h, 0, h - SAUM]]) { const g = M.createLinearGradient(x, y, u, v); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); M.fillStyle = g; M.fillRect(0, 0, w, h); }
  X.drawImage(alt, 0, 0); X.globalCompositeOperation = 'destination-in'; X.drawImage(m, 0, 0); const G = L.grund.getContext('2d'); G.globalCompositeOperation = 'destination-out'; G.drawImage(m, 0, 0); G.globalCompositeOperation = 'lighter'; G.drawImage(c, 0, 0); G.globalCompositeOperation = 'source-over';
}
const abschrift = (b) => { const [c, X] = neu(b.width, b.height); X.drawImage(b, 0, 0); return [c, X]; };
function freiraum(frei, boden, alt) {
  const [c, X] = abschrift(boden);
  for (const art of ['loch', 'alt']) for (const [x, y, r, h] of frei[art] || []) { X.save(); X.beginPath(); if (h) X.rect(x, y, r, h); else X.arc(x, y, r, 0, 7); X.clip(); if (art === 'loch') X.globalCompositeOperation = 'destination-in'; X.drawImage(alt, 0, 0); X.restore(); }
  for (const r of frei.stege || []) { const [x, y, l] = frei.loch[0]; X.save(); X.beginPath(); X.arc(x, y, l, 0, 7); X.clip(); X.beginPath(); X.rect(...r); X.clip(); X.clearRect(...r); X.drawImage(alt, 0, 0); X.restore(); }
  return c;
}
function floesse(L, k, boden) {
  const [c, X] = abschrift(boden), z = k.schalter, da = z.zustand[SP.flags[z.flag] || 0];
  for (const { hier, dort, holz: [x, y, w, h], um, leer } of FLOSS[k.id]) if (!da.includes(hier)) { X.drawImage(L.grund, leer[0], leer[1], w, h, x, y, w, h); if (da.includes(dort)) X.drawImage(L.grund, x, y, w, h, x + um[0], y + um[1], w, h); }
  return c;
}
function teile(k, L, bauen) {
  if (k.alles) bauen = () => k.alles();                // eine Halle, die ihre Kammern sonst erst nach und nach zeigt
  const floss = new Set((FLOSS[k.id] || []).flatMap(o => k.schalter.felder[o.hier].concat(k.schalter.felder[o.dort])).map(String)), F = andereFelder(k, L).filter(f => !floss.has(String(f))), S = STATT[k.id] || {}, statt = F.filter(f => S[f]), anders = F.length > statt.length || (WANDEL[k.id] || []).some(gesetzt), erst = anders ? alterRaum(k, L, bauen, true) : null, jetzt = alterRaum(k, L, bauen), dinge = [], rest = erst ? erst.dinge.slice() : null; let boden = L.grund;
  if (!L.saum) saeumen(L, jetzt.boden[0]);
  const altes = [], neues = [], genau = []; for (const o of jetzt.dinge) {
    if (istFund(k, o)) { altes.push(o); continue; } const echt = istEcht(k, o); if (echt) genau.push(o);
    const n = rest ? rest.findIndex(q => q.x === o.x && q.t === o.t && gleich(q.b, o.b)) : 0; if (n < 0 || echt) { if (n >= 0 && rest) rest.splice(n, 1); const [dx, dy] = verrueckt(L, o); altes.push(Object.assign({}, o, { x: o.x + dx, t: o.t + dy })); } else { if (rest) rest.splice(n, 1); neues.push(o); }
  }
  if (erst) boden = geaendert(k, L, erst, jetzt, rest.filter(o => !istFund(k, o)), F.filter(f => !S[f])); else if (statt.length) boden = abschrift(boden)[0];
  for (const f of statt) { const [x, y, r = 0] = S[f], w = 32 + r * 2; boden.getContext('2d').drawImage(L.grund, x * 32 - r, y * 32 - r, w, w, f[0] * 32 - r, f[1] * 32 - r, w, w); }
  if (genau.length) { if (boden === L.grund) boden = abschrift(boden)[0]; zudecken(boden.getContext('2d'), L, genau, jetzt.boden[0]); }      // genau: Hier kommt es auf jede Einzelheit an, das Möbel behält seine alte Zeichnung
  if (FLOSS[k.id]) boden = floesse(L, k, boden); if (FREI[k.id]) boden = freiraum(FREI[k.id], boden, jetzt.boden[0]); if (HELL[k.id] && gesetzt(HELL[k.id][0])) boden = erhellen(boden, HELL[k.id][1]);
  for (const o of neues.concat(k.schonImBild ? k.schonImBild() : [])) dinge.push(ausschnitt(L, o, L.grund)); dinge.push(...altes);
  if (!k.fundSelbst) for (const i of k.items || []) if (k.z[i.y][i.x] === 'T' && !altes.some(o => Math.abs(o.x + o.b.width / 2 - i.x * 32 - 16) < 12)) { const b = zubehoer('beutel'); dinge.push({ extra: true, x: i.x * 32 + 16 - (b.width >> 1), t: i.y * 32 + 27 - b.height, y: i.y * 32 + 31, b }); }
  k.neu = false; return Object.assign({}, jetzt, SPAETER[k.id] ? { [SPAETER[k.id]]: 1 } : {}, { umriss: jetzt, boden: jetzt.boden.length > 1 ? wellen(k, jetzt.boden, boden) : [boden], dinge });
}

// Hohes Gras vor der Figur: die alten Halme in den Farben des neuen Grases. Genommen wird ein Grasfeld des Raums, um das herum auch Gras ist
function halm(L, b) {
  const M = L.halmBild = L.halmBild || new Map(); if (M.has(b)) return M.get(b); const um = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => (L.ur[y + j] || [])[x + i] === ',').length; let ort = null, best = 0;
  L.ur.forEach((r, y) => r.forEach((f, x) => { if (f === ',' && um(x, y) > best) { best = um(x, y); ort = [x, y]; } })); if (!ort) return b;
  const [c, X] = neu(b.width, b.height); X.drawImage(b, 0, 0); X.globalCompositeOperation = 'source-in'; X.drawImage(L.grund, 3 - ort[0] * 32, 3 - ort[1] * 32); M.set(b, c); return c;
}

// ---------- Zeichnen ----------
// Was außerhalb des Raums liegt, hat die alte Kette schon gemalt (js/08j_umgebung.js)
function male(X, k, L, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  const t = kartenTeile(k), sicht = bew.concat(t.dinge.filter(o => o.x < kx + vw && o.x + o.b.width > kx && o.t < ky + vh && o.t + o.b.height > ky)).sort((a, b) => a.y - b.y);
  X.drawImage(t.boden[t.boden.length > 1 ? (nr >> 4) % t.boden.length : 0], -kx, -ky); for (const o of sicht) if (o.b) X.drawImage(o.b, o.x - kx, o.t - ky); else o.z(X); if (danach) danach(X);
}

Object.assign(RAUMBILD, { wandel: WANDEL, statt: STATT, floss: FLOSS, frei: FREI, probe: { reim: ['L'], sandProbe: -1 } });      // für die Prüfung LI
for (const id in BILDER) { LANDBILD.melde('raum_' + id, { karten: [id], baum: [], raum: id, stand: BILDER[id], ur: anfang(KARTEN[id]), versatz: Object.fromEntries((VERSATZ[id] || '').split(' ').filter(Boolean).map(s => { const [ort, um] = s.split(':'); return [ort, um.split(',').map(Number)]; })), eigen: { lade, teile, male, umgebung: true }, kette: true, erstNah: true, halm }); RAUMBILD.laender[id] = LANDBILD.laender['raum_' + id]; }
}
