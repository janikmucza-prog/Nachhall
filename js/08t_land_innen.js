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
  atem: 0xa3b9e58d, dd_haus_a: 0x84a87b20, dd_haus_b: 0x4e3c6dec, dd_haus_c: 0x0edb4d79, dd_haus_d: 0xbe491110, dd_haus_e: 0x0c99a1d8, dd_haus_f: 0xb132aabb,
  fundbuero: 0xc4c02cbd, geroell: 0xef678b98, grotte: 0xb60e950b, gw_haus_a: 0x25be492e, gw_haus_b: 0x90623405, gw_haus_c: 0x8c459002, gw_haus_d: 0x8472c40b,
  gw_haus_e: 0x0e7585ff, gw_haus_f: 0x1ceca43a, gw_haus_f_oben: 0x7bb76cdf, gw_haus_g: 0x9c0a4e59, gw_haus_h: 0x55ed9cd8, gw_haus_j: 0x8a4add15, gw_haus_k: 0x5252ce3f,
  gw_haus_l: 0x3ac91f1a, gw_haus_m: 0x40ca2327, gw_muehle: 0xbee0e569, gw_muehle_oben: 0x54bf23a4, halle1: 0xabd55fca, halle2: 0x452150ee, halle3: 0xf4759a5c,
  halle_asche: 0x018066f2, halle_flut: 0xc3489807, halle_frost: 0xf7f0dc56, halle_fund: 0xe9ff0d3a, halle_glocken: 0x4b488fe6, halle_heide: 0xc608c090,
  halle_heide2: 0x74ace6a3, halle_kerze: 0x7e2514f3, halle_kraft: 0x293e9991, halle_kueste: 0x7aad5fb6, halle_sand: 0xd68d4251, haus_archiv: 0xf821ddee,
  haus_b: 0x734a2489, haus_b2: 0x46c5461d, haus_bo: 0xcc9825c5, haus_f1: 0x68fc88e9, haus_f2: 0xb65da1ca, haus_g1: 0xf1404e37, haus_g2: 0xc4c7d68a, haus_ilva: 0x9cbfb583,
  haus_l: 0x86a967ed, haus_p: 0xffe46876, haus_spieler: 0xfa979a59, haus_stelz: 0x04fed37f, haus_t1: 0x87e6349f, haus_t2: 0x6e4cdd2b, hg_esse: 0x018dd5d9,
  hg_esse_unten: 0x31f808d1, hg_glutmesser: 0x5b0b53d0, hg_haus_a: 0xa54e8705, hg_haus_b: 0x4ac0e249, hg_haus_c: 0xf0636f1b, hg_haus_d: 0x334d8a8c, hg_haus_e: 0x5c9ecd66,
  hg_haus_f: 0x314018f6, hg_haus_g: 0xb64130b1, hg_haus_h: 0xae9ecb05, hg_haus_i: 0x8f136ed6, hg_haus_j: 0x78c555fa, hg_haus_j_oben: 0xc81742e5, hg_haus_k: 0xaceb3bfa,
  hg_haus_l: 0x696d8e9a, hh_bad: 0xcb95c214, hh_haus_a: 0xcb910a75, hh_haus_a_oben: 0x867c9cc5, hh_haus_b: 0x68577758, hh_haus_c: 0xe92f78c7, hh_haus_d: 0x2ce7f377,
  hh_haus_e: 0xa882f9e7, hh_haus_f: 0x96ecce19, hh_haus_g: 0x13712089, hh_haus_h: 0xff100edd, hh_haus_i: 0x19e68b5a, hh_haus_j: 0xc34ec573, hh_markthalle: 0x07f940a2,
  kartenhaus: 0x7ae9b521, kaufhaus1: 0x8389e749, kaufhaus2: 0x00c27dd5, kaufhaus3: 0x3e4db0c7, kaufhaus4: 0x034f81ae, kraemer_dd: 0x429d37e6, kraemer_f: 0xa9c476e6,
  kraemer_gw: 0xa29a0978, kraemer_hg: 0x9d4154f2, kraemer_hh: 0x83363c29, kraemer_l: 0xa0401653, kraemer_p: 0xef79169a, kraemer_rh: 0x9607102e, kraemer_sb: 0xd4bd72e4,
  kraemer_sw: 0x9b3f20c0, kraemer_t: 0x7a372e0e, kraemer_tt: 0x1646ef3c, leuchtfeuer: 0x11648c33, muehle1: 0x6000d780, muehle2: 0x90c152ff, muehle3: 0x8c02b41d,
  muehle4: 0x58ed8d53, nesthof_stube: 0xfc89505a, rasthaus_b: 0x22644b5c, rasthaus_dd: 0x581e9808, rasthaus_f: 0x43e389f0, rasthaus_g: 0x057a272d,
  rasthaus_gw: 0x2054dd0f, rasthaus_hg: 0x91a5e8ce, rasthaus_hh: 0x260257c6, rasthaus_l: 0x9bbe6e38, rasthaus_p: 0x22ab14a6, rasthaus_rh: 0x565890db,
  rasthaus_s: 0x79f7e872, rasthaus_sb: 0xa48c83ef, rasthaus_sw: 0x17dc9adb, rasthaus_t: 0x7a6f8908, rasthaus_tt: 0xb3f9a976, rasthaus_ub: 0xbfada792, rathaus: 0x97c0047c,
  rh_haus_a: 0x6fc49fe8, rh_haus_b: 0x45adc19a, rh_haus_c: 0xc5a885f0, rh_haus_d: 0xecd87b84, rh_haus_e: 0x27d4466a, rueckgrat1: 0xf0459c8e, rueckgrat2: 0xbf544ddb,
  rueckgrat3: 0x45fec8c6, sb_haus_a: 0xbefeddfe, sb_haus_b: 0x36f227cd, sb_haus_c: 0xea574107, sb_haus_d: 0x227341b3, sb_haus_e: 0xfedb8666, schlaf1: 0x1edcb4bd,
  schlaf2: 0xf054e2f6, schlaf3: 0x26f4e10a, schule_a: 0x15187bb7, sg_rast: 0x8870f406, sg_tor: 0x99ff5ee2, stollen: 0xa8dfafa6, sw_haus_a: 0x69888401,
  sw_haus_b: 0x6f44fd92, sw_haus_c: 0xdf48f323, sw_haus_d: 0x40b682a4, sw_haus_e: 0xbe68aaaf, sw_haus_f: 0xe39697fc, tempel1: 0x31278543, tempel2: 0x2793f528,
  tempel3: 0x822ee2ea, tt_bad: 0x18f9583a, tt_basar: 0x01a9a656, tt_haus_a: 0x7984222d, tt_haus_b: 0xc04a1acd, tt_haus_c: 0x010c2bf6, tt_haus_d: 0x53ae4849,
  tt_haus_e: 0xb7771f1e, tt_haus_f: 0x7d7c4f24, tt_haus_g: 0xc8953e83, tt_haus_h: 0xe5e74efe, tt_haus_i: 0x4dc04602, tt_haus_j: 0x1ad8f4bb, tt_haus_k: 0x62dcbb42,
  tt_haus_l: 0xa9686493, tt_haus_m: 0x61888421, tt_haus_m_oben: 0x498d9c32, tt_haus_n: 0x269c1dc9, tt_haus_o: 0x9524a649, turm1: 0x7697cfe7, turm2: 0xb98653aa,
  turm3: 0xcc1705db, turmtreppe: 0xf80cfc82, ub_deck1: 0x5fa3df21, ub_deck2: 0xec780d4a, ub_deck3: 0x8ab53490, ub_glocke: 0x820b5030, ub_haus_a: 0x846392fe,
  ub_haus_b: 0x56ec1cac, ub_haus_c: 0x61a81105, ub_kram: 0x42a62579, ub_lausch: 0xde05266e, versunken: 0x143fea6c, wrack1: 0x1d39fc40, wrack2: 0x0314fd5e,
  wrack3: 0x62ca8a0c, zelt: 0x42036524,
};
// BILDER ENDE
// Wo ein Möbel im neuen Bild neben seinem alten Platz steht: 'x,y:dx,dy' in Punkten. Gemessen von tools/innenversatz.py
// VERSATZ ANFANG
const VERSATZ = {
  atem: '572,306:2,0',
  dd_haus_a: '223,60:3,0 128,142:3,2 315,140:2,3 157,204:3,5 435,122:2,2 33,252:0,3 411,316:1,3 437,310:3,3',
  dd_haus_b: '31,26:-2,0 125,36:1,2 186,204:4,6 32,242:-2,4 319,282:8,4 407,274:7,5',
  dd_haus_c: '221,138:0,2 94,250:0,2 377,232:-1,2 280,306:-1,3',
  dd_haus_d: '144,114:4,-1 313,42:3,-4 32,280:0,2 346,274:1,2',
  dd_haus_e: '460,280:5,4 249,178:2,0 284,54:2,-1 120,254:-1,5 432,152:5,0 63,190:-2,1 328,292:4,4',
  dd_haus_f: '56,66:2,2 350,30:3,0 188,152:2,4 317,136:3,4 349,214:3,3 471,214:3,4',
  geroell: '442,24:6,-2 234,306:-2,7 31,-10:-3,-3 479,-10:5,-3 159,150:-1,3 351,150:1,2 31,214:-2,4 479,214:5,4 31,310:-2,7 479,310:5,8',
  grotte: '348,16:5,-1 447,-10:3,0 447,86:3,1 447,182:3,2',
  gw_haus_a: '95,51:3,0 157,61:2,0 288,37:6,-1 349,29:4,-2 27,135:2,0 414,129:3,0 313,209:4,1 371,227:3,1',
  gw_haus_b: '91,115:5,1 126,29:4,-3 251,39:2,-3 31,149:4,3 350,155:0,3',
  gw_haus_c: '154,1:3,1 119,107:3,2 127,181:2,0 409,193:2,0',
  gw_haus_d: '59,149:1,-4 282,153:1,-3 181,195:2,-4 95,253:0,-6 255,253:1,-7 95,323:1,-6 255,323:0,-6 31,325:0,-4 352,349:-1,-6',
  gw_haus_e: '136,-49:1,3 346,-13:2,4 124,113:1,5 284,109:2,5 24,71:1,3 444,77:2,5 60,141:0,5 410,179:2,6',
  gw_haus_f: '218,137:0,4 255,41:1,2 351,41:3,2 91,87:-1,4 121,209:0,4 377,209:4,4 87,267:-1,3 410,285:5,3',
  gw_haus_f_oben: '122,35:1,-2 186,35:3,-2 250,35:6,-2 62,149:-2,4 315,155:7,4',
  gw_haus_g: '87,45:2,2 279,45:3,3 535,45:0,3 471,173:3,2 122,189:2,2 218,217:4,2',
  gw_haus_h: '60,25:2,6 124,35:3,6 284,157:5,4 342,149:6,7 216,237:6,6 61,233:-1,7 378,273:6,7',
  gw_haus_j: '156,157:2,0 440,113:-5,0 533,173:-4,0 26,249:2,0',
  gw_haus_k: '141,-1:-2,-2 285,133:2,0 91,279:-1,2',
  gw_haus_l: '90,-3:2,0 245,39:3,1 472,33:2,1 56,149:2,0 218,143:2,0',
  gw_haus_m: '120,7:1,2 184,7:1,2 248,7:2,2 312,7:2,2 26,59:0,2 380,65:1,2 217,105:1,2',
  gw_muehle: '211,289:6,7 210,433:4,12 347,445:6,11 150,519:4,13 408,557:7,13 59,597:0,14 447,621:6,13',
  gw_muehle_oben: '124,-15:3,3 122,137:2,3 312,163:3,3 21,107:0,3 412,151:1,3 20,201:2,2',
  halle2: '220,159:3,8 248,162:6,7 189,196:5,7 215,196:5,8 249,195:5,8 278,196:6,7 188,224:4,8 284,221:7,8 218,316:5,8 343,321:8,8 408,324:6,7 155,350:3,9 187,351:5,9 220,355:4,8 251,355:6,8 280,356:6,8 315,348:7,9 346,351:7,8 373,356:6,8 411,356:7,9 151,384:3,8 278,385:6,9 406,381:7,8 247,508:4,10 347,511:5,10 156,544:3,11 187,545:4,12 220,548:4,12 252,544:6,12 283,544:6,12 311,548:5,12 341,541:7,12 375,546:6,12 412,543:6,10 158,572:3,12 408,573:6,10 93,656:2,12 475,464:7,9 428,260:6,8 507,630:4,11 60,622:-1,11 410,648:6,10 474,604:4,10 126,412:2,8 346,252:8,8',
  halle3: '413,161:6,-5 381,225:4,-5 477,289:5,-7 573,289:6,-7 349,353:2,-5 381,513:3,-1 189,577:1,2 285,577:1,3 477,577:7,3 573,577:6,2 87,502:2,3 631,214:5,-7 639,514:4,-4 304,38:4,-8',
  halle_asche: '60,606:3,1 223,610:8,0 255,610:8,1 287,610:7,1 56,694:5,1 127,772:5,1 286,738:7,1 216,272:5,-1 58,300:4,-1 216,370:6,0 444,50:6,-2 415,132:7,-1 607,132:8,-1 1018,310:12,0 987,398:13,0 863,420:11,0 826,612:12,-1 985,642:11,2 792,742:12,2 990,746:13,1 91,614:5,1',
  halle_flut: '124,144:0,2 409,250:7,5 31,-10:-5,-3 479,-10:6,-3 31,278:-5,6 479,278:6,7',
  halle_frost: '370,784:3,12 50,464:-5,11 402,624:6,10 242,304:1,16 92,432:-3,15 412,784:6,12 216,272:0,14 88,280:4,12 184,312:-1,14 344,312:2,15 184,440:0,13 88,504:-3,11 152,504:-1,11 312,536:2,12 344,568:1,11 280,632:1,12 344,824:3,12 184,920:0,10 344,920:2,11 376,952:3,11 120,984:-3,9 344,1016:2,9 442,654:7,10 314,1070:3,9',
  halle_fund: '31,-10:-5,-3 415,-10:6,-3',
  halle_glocken: '260,35:7,1 446,35:6,0 81,163:8,3 196,195:7,0 606,163:5,2 452,195:5,-1 68,355:7,1 449,355:7,0 625,355:3,0 164,483:7,1 561,483:5,0 75,483:7,2 235,515:6,1 407,515:6,1 290,610:5,0 414,560:5,0 222,32:7,0 464,42:6,1 332,126:6,1',
  halle_heide: '246,74:6,1 482,104:8,2 474,84:6,1 284,70:4,0 118,72:3,0 92,204:3,-1 58,290:0,-4 20,336:-2,-4 24,498:3,-2 58,538:2,-5 54,584:1,-6 150,672:5,-3 312,706:7,-3 278,738:6,-5 476,722:8,-5 474,782:8,-5 474,660:9,-4 540,674:9,-3 632,524:9,-4 692,544:8,-5 634,286:9,-3 732,330:8,-5 690,488:10,-5 734,506:9,-5',
  halle_heide2: '212,196:2,8 82,92:2,3 56,172:2,6 440,176:4,6 486,178:3,6',
  halle_kerze: '351,-10:1,2',
  halle_kraft: '387,188:2,7',
  halle_kueste: '418,48:-4,1 138,176:-1,4 810,336:-9,5 123,80:-2,2 569,68:-8,3 730,74:-6,1 890,136:-10,5 1050,66:-7,2 1076,196:-7,5 562,388:-9,2 182,394:-5,4 254,434:-6,4 380,438:-4,3 444,446:-7,5 606,438:-8,5 608,370:-8,4 911,248:-8,5 733,438:-9,5 924,402:-10,5 537,252:-9,5 412,278:-5,4 401,173:-6,5 859,173:-8,6 618,38:-5,3 129,452:-5,4 225,454:-6,4 321,455:-6,4 417,457:-3,1 705,456:-9,5 801,455:-9,5 897,439:-10,5',
  halle_sand: '570,708:4,-2 506,708:4,-2 442,708:5,-2 186,708:7,-2 250,708:7,-2 314,708:6,-2 84,600:8,-1 58,484:5,-2 186,484:7,-1 404,600:5,-1 442,484:5,-2 314,484:7,-2 952,536:-1,-3 824,536:1,-2 568,536:4,-2 696,536:3,-2 632,474:5,-3 440,344:5,-1 536,344:4,-1 472,440:5,-1 568,440:4,-1 824,344:2,0 728,344:3,-1 792,440:2,-1 696,440:3,-1 88,150:7,3 56,34:6,4 152,34:8,7 952,34:-1,5 856,34:-2,4 659,837:3,-3 857,825:1,-3 601,764:4,-3 502,807:6,0 438,831:5,-1 566,887:4,-3 153,764:8,-2 246,807:6,0 310,831:4,0 182,887:7,-3 12,525:9,0 210,553:7,-1 20,595:9,-1 460,525:5,-1 274,553:6,-1 468,595:5,-2 882,557:1,-2 984,599:0,-2 793,601:1,-3 824,651:1,-2 626,557:4,-3 536,599:4,-2 729,601:5,-3 696,651:3,-2 431,286:5,0 531,286:4,0 468,381:5,0 562,391:4,-1 723,286:2,0 788,381:2,-1 690,391:3,-1 200,80:7,2 17,111:8,2 145,143:7,1 191,287:8,-1 312,283:6,0 218,359:7,0 187,415:7,0 347,415:6,0 298,81:6,5 694,73:3,4 125,704:10,-3 381,704:6,-2 893,704:0,-3 637,704:3,-2 509,480:3,-3 765,480:2,-3 125,256:8,-1 893,256:0,-2 253,480:7,-3 381,256:6,-1 638,830:3,-3 636,776:3,-3 636,844:3,-3 382,830:5,-3 380,776:5,-2 380,844:6,-3 254,606:7,-1 252,552:7,-1 252,620:7,-1 766,606:2,-2 764,552:2,-2 764,620:2,-2 638,382:3,-1 636,328:3,0 636,396:3,-1 254,158:6,1 252,104:9,5 252,172:6,1 766,158:2,0 764,104:2,1 764,172:2,0 852,742:0,-2 764,710:2,-4',
  haus_archiv: '213,224:3,4 56,372:0,9 217,540:3,7',
  haus_b: '177,258:8,-2 152,196:4,0 211,302:7,-3 283,236:7,-1 162,348:6,0 223,136:8,-2 474,330:7,-1',
  haus_b2: '124,42:-2,-1 319,50:-6,-1 69,124:-3,-1 63,136:-3,-1 376,70:-2,-2 376,122:-3,-1',
  haus_bo: '31,30:6,-3 119,34:5,-3 249,34:6,-4 287,36:6,-4 413,48:4,-2 422,52:3,-3 58,146:6,-2 439,142:4,-1 159,134:5,-2 320,238:5,3 435,212:4,0 416,302:3,5 309,338:6,5 26,286:6,0',
  haus_f1: '156,10:4,1 129,66:3,1 191,62:3,1 146,64:3,1 56,124:2,0 241,126:2,0 137,94:5,1 40,212:2,1 275,182:3,1 282,254:3,2 26,258:2,1 274,286:2,2',
  haus_f2: '250,2:4,-3 303,40:4,-2 218,70:4,-2',
  haus_g1: '63,2:2,-1 127,2:2,0 191,2:2,0 59,68:2,1 156,112:1,2 28,146:0,3 181,152:3,4 471,6:2,-1 473,46:2,1 443,82:1,2 410,98:1,2 348,142:1,4 448,158:1,4',
  haus_g2: '218,62:1,6 88,138:0,7 343,118:0,6 60,170:0,7 37,228:0,6 373,174:2,6 370,220:2,5',
  haus_ilva: '153,22:8,3 343,40:12,2 33,130:1,8 117,126:7,9 244,174:9,8',
  haus_l: '81,98:-2,2 150,146:1,4 118,248:0,6 273,100:5,2 321,222:4,2',
  haus_p: '117,30:4,4 33,62:2,3 255,220:1,3 87,6:4,0 206,0:2,2 159,6:4,0 260,34:1,3 283,96:1,4 65,256:4,2 22,206:3,3',
  haus_stelz: '52,22:0,2 91,38:0,2 155,42:0,2 89,110:-1,2 93,162:0,3 342,116:2,2 323,194:4,3 282,212:0,3',
  haus_t1: '280,34:3,1 86,140:5,0 128,180:5,1 158,280:5,2 336,296:2,1 156,358:7,1 255,372:4,0',
  haus_t2: '160,1:2,0 199,10:2,1 243,1:3,1 238,68:2,2 123,112:2,0 150,130:2,0 281,184:2,0 244,198:2,0',
  hg_esse: '293,99:8,6 461,147:11,4 314,35:6,-1 378,35:7,-1 59,183:1,4 670,241:8,9 186,303:-2,12 287,355:5,12 415,355:9,12',
  hg_esse_unten: '224,73:0,3 574,247:-1,-12 575,283:3,3 322,145:0,5 479,301:3,3 28,75:-1,10',
  hg_glutmesser: '156,361:-1,-2 32,301:1,-2',
  hg_haus_a: '32,193:1,2 192,193:2,2 170,165:5,1 63,151:0,-2 33,245:-2,3 60,301:0,6 287,265:5,5 411,51:3,-3',
  hg_haus_b: '132,3:3,-4 193,69:3,-1 152,235:2,0 286,199:4,0 255,367:4,3 257,347:4,2',
  hg_haus_c: '184,11:3,1 211,217:2,2 192,3:3,1 256,19:6,2 96,51:2,1 352,51:5,0 416,211:2,2 64,307:1,5 384,307:3,4',
  hg_haus_d: '261,47:4,7 188,75:2,2 382,99:2,5 26,297:-1,9 542,291:2,7 353,43:3,2',
  hg_haus_e: '97,51:2,0',
  hg_haus_f: '57,81:-3,1 508,67:5,1 385,67:4,1 94,167:-2,1 470,177:4,1',
  hg_haus_g: '213,157:3,0 95,71:-4,-1 414,87:4,0 32,145:-3,0 478,153:7,2 122,301:-3,4 378,301:5,4',
  hg_haus_h: '191,289:1,5 190,367:1,7 316,349:1,7 161,243:2,0',
  hg_haus_i: '162,45:4,-4 468,285:1,3 543,263:0,2',
  hg_haus_j: '92,81:5,1 220,81:4,1 380,81:1,2 156,145:5,2 444,145:1,2 284,171:2,3 563,73:-1,3 58,197:3,5 542,1:0,2',
  hg_haus_j_oben: '154,33:2,-2 32,125:1,5 289,165:2,2 61,211:-2,5',
  hg_haus_k: '28,83:-1,6 444,21:1,2 304,113:1,3 544,115:1,3 126,279:3,4 447,277:2,3',
  hg_haus_l: '137,122:6,4 233,122:4,4 329,122:4,3 105,154:10,6 108,162:7,6 105,186:1,9 108,194:7,3 105,218:6,3 108,226:-12,8 105,250:6,3 111,258:6,3 108,258:6,3 105,282:6,2 361,154:4,5 364,162:1,4 361,186:-1,6 364,194:1,7 361,218:-7,0 364,226:-10,-12 361,250:4,3 364,258:-8,-14 361,282:3,1 169,314:6,-1 175,322:6,2 201,314:5,2 207,322:6,2 233,314:5,1 239,322:4,2 265,314:4,-1 271,322:3,1 297,314:4,1 303,322:2,2 329,314:4,1 137,250:6,3 143,258:6,3 169,250:6,1 175,258:5,2 201,250:5,2 207,258:5,2 233,250:5,2 239,258:5,2 265,250:4,2 271,258:4,2 297,250:4,2 158,169:4,3 161,107:5,4 257,107:2,3 257,147:4,3 321,141:4,3 257,357:4,0 191,364:6,0 33,165:5,4',
  hh_bad: '299,14:4,0 31,180:-2,1 456,112:8,0 477,176:9,1 120,312:1,4 187,330:6,4',
  hh_haus_a: '179,-8:3,2 157,135:3,3 61,140:-4,3 64,234:-4,3 313,226:4,3 99,392:-1,4',
  hh_haus_a_oben: '275,88:3,1 187,158:4,2 126,180:4,3',
  hh_haus_b: '153,120:4,5 95,28:5,4 250,36:7,1 69,126:-1,4 89,234:0,5 305,202:10,5 221,270:6,4 440,64:10,3 348,54:10,3',
  hh_haus_c: '188,179:4,-2 188,115:4,-1 188,83:4,-2 220,51:5,-2 252,51:6,-2 284,19:6,-2 316,19:6,-3 348,19:4,-3 380,51:4,-2 412,51:3,-1 444,83:3,-2 444,179:3,-1 307,100:6,0 281,206:6,-1 406,216:3,0 120,280:3,0 222,280:5,1 69,338:-1,3',
  hh_haus_d: '114,156:1,-5 128,42:2,-2 73,154:-1,-4 182,156:2,-4 69,212:-1,-3 185,212:2,-3',
  hh_haus_e: '86,120:-2,2 150,120:-3,3 342,120:3,2 318,34:2,-1 376,178:4,3 31,244:-3,5 450,306:3,7 477,276:3,5 35,308:-3,6 95,314:-2,6',
  hh_haus_f: '243,26:8,-4 33,164:0,-2 474,184:5,-3 313,292:9,0 351,316:10,1',
  hh_haus_g: '92,28:-3,-1 320,36:2,-1 379,48:2,-1 59,146:-3,0 123,146:-3,0 187,146:-2,0 91,210:-3,1 155,210:-2,1',
  hh_haus_h: '34,52:3,3 287,60:5,2 381,78:5,2 479,62:3,2 598,106:-2,4 187,166:6,4 508,172:2,4',
  hh_haus_i: '225,120:8,-2 217,50:7,-4 33,164:3,-2 273,158:9,-2 410,170:6,-1 35,306:5,2 281,296:9,3 378,296:8,2',
  hh_haus_j: '95,4:-1,2 28,72:-1,2 502,250:3,2 32,168:-1,2 221,174:3,2 346,178:4,1 346,84:4,3 438,82:5,2 317,276:5,2',
  hh_markthalle: '477,16:9,-2 253,176:7,2 601,194:10,3 570,306:10,5 123,422:-7,7 406,388:5,6 353,300:3,6 545,350:9,5 221,186:7,3 187,302:7,4 445,34:9,0 638,56:11,-1 664,146:8,0',
  kartenhaus: '240,-1:3,-3 188,21:-3,-2 380,21:7,10 151,217:-4,8 60,237:-7,7 507,247:7,7 25,343:-7,7 540,321:5,6',
  kraemer_dd: '29,-10:0,2 217,-10:-2,1 94,42:0,2 31,80:0,2 30,104:0,2 242,110:1,2',
  kraemer_gw: '285,-3:4,1 123,45:1,2 312,33:4,2 25,115:-2,1 154,113:1,2 348,99:3,3',
  kraemer_hg: '255,37:2,-1 156,109:2,-1 319,67:4,-2 351,147:3,0',
  kraemer_hh: '217,-8:2,1 94,42:2,0 217,106:2,0',
  kraemer_rh: '287,33:2,0 156,111:2,3 350,85:2,2 287,183:2,4',
  kraemer_sb: '154,79:3,-1 314,35:5,-1 279,115:5,1',
  kraemer_sw: '219,37:2,2 25,113:0,3 218,109:2,2',
  kraemer_tt: '155,79:2,4 89,23:2,-1 278,25:5,0 345,99:4,0 284,167:4,2',
  leuchtfeuer: '31,-10:0,5 351,-10:2,5 351,182:2,7',
  muehle1: '642,320:8,6',
  muehle2: '92,236:1,7 150,380:3,9 66,64:-2,6 66,448:1,8 608,260:1,7 51,343:2,7 595,369:2,7',
  muehle3: '56,338:-3,4 504,338:9,5',
  rasthaus_dd: '30,-10:0,-2 212,76:2,1 92,118:2,2 35,138:0,2 219,138:2,2',
  rasthaus_gw: '58,17:-1,2 316,15:2,1 32,78:-2,2 342,78:2,2 124,77:2,2 59,147:-3,3 283,147:3,4 153,143:1,3 54,193:-2,4 313,209:2,4',
  rasthaus_hg: '95,37:0,2 287,37:3,2 156,111:3,1 444,93:3,2 351,133:3,0 284,211:4,0',
  rasthaus_hh: '30,-2:2,0 94,42:2,1 29,76:2,2 213,76:1,2 92,116:3,3 158,114:1,3 36,134:1,4 220,134:1,4',
  rasthaus_rh: '62,199:1,2 382,199:3,1 219,141:2,0 63,133:2,0 447,133:2,-1 319,65:4,-2 221,247:3,3',
  rasthaus_sb: '268,125:5,1 332,189:6,4 120,213:0,4 415,97:2,0',
  rasthaus_sw: '25,-15:0,2 281,5:1,2 92,49:0,2 249,46:1,2 28,109:-1,2 121,113:1,2 282,115:2,1',
  rasthaus_tt: '154,81:4,1 319,21:6,0 55,129:-2,2 311,129:6,3 188,189:4,2 95,213:0,4',
  rasthaus_ub: '124,-12:3,-2 280,-20:5,-2 156,38:4,0 25,82:-2,0 25,178:0,3 153,160:4,0 128,164:4,0 128,196:4,1 224,164:5,0 222,184:4,2 312,62:5,0 312,46:5,0 61,264:-1,5 367,140:4,2 383,84:6,0 343,226:6,3',
  rathaus: '348,11:3,-1 279,3:3,-1 217,103:3,1 28,115:-3,1 92,115:-4,1 28,243:-3,1 476,243:4,2 30,211:-3,1 89,257:-2,2 473,121:4,1 543,99:2,2 382,215:3,0 318,279:3,1 540,203:3,0 541,261:2,2 377,299:2,1',
  rh_haus_a: '188,65:5,3 416,57:5,4 284,145:4,5 541,147:6,6 63,133:3,4 124,217:1,4 509,209:5,4',
  rh_haus_b: '174,11:5,1 129,135:3,1 94,207:5,2 282,209:1,2 26,297:2,4 347,297:0,6',
  rh_haus_c: '190,185:3,-4 191,395:3,-1',
  rh_haus_d: '218,123:2,-1 314,181:4,1 153,285:2,3 380,243:5,3 58,229:-1,3',
  rh_haus_e: '188,115:8,1 284,115:7,1 62,199:8,1 282,239:7,1 380,81:11,1 418,59:11,1 509,185:6,1',
  rueckgrat1: '410,28:8,-6 90,592:-1,8 476,532:10,7 220,94:3,-4',
  rueckgrat2: '508,130:2,0 540,130:2,0 348,162:-3,-4 476,162:2,0 508,162:2,0 540,162:2,0 604,322:2,0 636,322:2,0 668,322:2,0 700,322:2,0 732,322:3,0 604,354:2,0 636,354:2,0 668,354:2,0 700,354:2,0 205,58:2,-1 621,58:7,0 525,250:6,-2 749,90:4,1 845,250:3,0 435,246:6,-1 824,84:3,-2 29,164:-3,-1',
  sb_haus_a: '203,161:3,1 124,85:2,-1 308,101:3,-2 198,25:2,-4 60,215:2,0 379,191:1,2 79,285:1,2 335,285:2,1',
  sb_haus_b: '22,193:-4,4 86,97:-1,2 182,33:2,0 278,1:3,-2 374,33:5,0 470,97:6,2 534,193:5,4 274,157:3,4 154,269:0,10 409,275:4,3',
  sb_haus_c: '150,87:10,6 87,29:6,4 249,31:10,4 30,103:8,5 372,211:9,4 55,237:7,6 257,221:10,6 127,339:8,2 316,371:8,2',
  sb_haus_d: '116,17:0,3 404,17:4,3 277,17:1,4 538,71:4,4 58,77:-3,5 240,103:0,5 146,209:-1,5 402,209:2,5 23,249:-3,5 569,221:4,5',
  sb_haus_e: '54,207:4,-2 376,43:1,-6 120,99:3,-5 311,179:3,-5',
  schlaf1: '125,134:2,1 157,134:2,1 605,134:8,1 125,166:2,1 157,166:2,1 189,166:3,1 477,166:6,2 509,166:7,2 541,166:5,1 93,198:1,2 125,198:2,2 157,198:2,2 477,198:7,2 509,198:7,2 541,198:7,2 573,198:8,2 253,326:4,4 285,326:5,4 349,358:10,-1 381,358:7,6 49,-22:-3,-2 579,-22:7,-2 113,138:0,3 497,138:6,3 529,52:6,-1 219,82:3,-1 283,88:6,-1 251,216:4,3 231,358:4,6 412,242:7,4',
  schlaf2: '172,92:-5,3 396,0:-3,1 620,92:3,3 607,204:2,2 639,204:2,2 671,204:2,1 703,204:2,1 735,204:3,1 767,204:3,1 126,296:0,-3 158,296:-2,-1 94,328:-3,-3 126,328:-5,-6 158,328:-2,-1 94,360:-1,-2 126,360:-2,-2 594,264:2,-1 754,296:4,-2 90,410:-2,0 730,410:3,-1',
  schlaf3: '82,22:4,3 92,54:4,3 124,26:3,3 281,212:4,3 473,182:4,3 568,214:3,3 43,64:4,3 124,216:5,2',
  schule_a: '53,18:4,5 49,106:0,7 180,78:6,6 276,78:10,3 308,78:9,4 404,78:6,3 180,110:6,6 276,110:9,5 372,110:8,6 404,110:7,5 276,142:10,7 372,142:7,7 52,174:1,7 84,174:4,7 340,174:8,7 372,174:8,7 180,206:6,7 340,206:9,8 84,238:4,8 116,238:5,7 148,238:6,7 244,270:9,8 180,302:7,8 212,302:8,8 116,334:5,8 148,334:6,9 476,24:10,4 28,282:1,8',
  sg_rast: '282,97:2,0 284,193:3,3 110,28:2,0 216,28:3,0',
  sg_tor: '58,103:0,4 378,107:2,4 28,225:-2,-8 412,225:4,-6 172,0:3,2 278,0:6,2',
  stollen: '298,402:5,9 31,-10:-4,-3 31,374:-3,10 543,374:4,10',
  sw_haus_a: '119,-3:2,1 187,5:2,0 253,71:3,1 150,111:3,3 28,159:0,3 285,133:2,3',
  sw_haus_b: '25,1:-2,2 159,-9:2,2 216,81:2,2',
  sw_haus_c: '28,3:3,3 145,11:3,3 529,11:5,1 336,-1:8,0 663,15:2,3 92,97:5,5 28,185:4,4 730,169:3,7',
  sw_haus_d: '90,29:2,-2 368,75:4,-1 86,145:4,3 410,121:3,-1 120,207:4,5 411,201:4,5 185,279:5,8 316,261:4,4',
  sw_haus_e: '22,-61:3,0 411,-47:2,0 55,115:3,2 410,77:2,2',
  sw_haus_f: '253,141:1,2 381,141:3,0',
  tempel1: '31,-10:-4,-3 159,-10:2,-3 415,-10:6,-1 543,-10:7,-3 159,86:3,1 415,86:8,1 543,86:7,1 444,176:9,0 63,182:-2,0 511,182:8,0 284,272:5,2 63,278:-2,3 255,278:3,2 319,278:6,2 511,278:7,3',
  tempel2: '31,-10:2,-3 223,-10:7,-1 415,-10:6,-1 31,86:2,-1 415,86:6,-1 222,148:5,1 255,182:6,3 383,182:6,3 31,214:2,3 31,278:2,5 223,278:6,4 415,278:6,4',
  tempel3: '159,4:10,-2 31,-10:10,-2 543,-10:11,-1 63,86:10,0 191,86:11,0 383,86:11,1 511,86:12,2 508,250:12,6 31,342:10,3 543,342:11,7',
  tt_bad: '313,35:-3,-2 179,37:-1,-2 84,139:-3,1',
  tt_basar: '282,37:1,2 90,69:-5,7 474,69:8,6 223,143:-1,5 415,143:6,7 54,289:-6,11 569,279:9,9 150,243:-4,10 470,243:8,9 297,289:1,10 149,399:-3,12 468,387:6,11 540,375:9,12 90,377:-6,12',
  tt_haus_a: '331,21:2,-5 476,583:4,9',
  tt_haus_b: '403,111:2,0 346,61:1,-2 498,21:3,-2 571,53:3,-1 568,195:3,2 344,243:2,1 154,193:2,2',
  tt_haus_c: '26,163:3,3 188,235:2,4 125,329:-1,8',
  tt_haus_d: '273,9:4,-3 180,269:4,4 406,259:3,0 88,321:4,4 473,327:2,2 340,367:3,4 188,413:3,6 378,449:5,6 32,113:4,3 544,177:3,1',
  tt_haus_e: '222,195:6,0 284,97:3,0 408,87:7,-2 478,33:6,-1 59,51:-2,-2 152,213:2,1 479,241:4,2 120,317:-1,5 570,307:7,3',
  tt_haus_f: '156,81:2,6 49,83:2,7 433,83:2,2 113,179:2,8 369,179:3,8 177,275:2,10 319,67:2,2 247,161:2,7 284,307:3,11',
  tt_haus_g: '216,27:7,-4 505,25:5,-3 56,321:2,7 403,131:6,0 147,259:6,7 403,259:5,7',
  tt_haus_h: '178,137:5,5 274,137:7,5 370,137:7,5 146,233:2,5 242,233:7,5 338,233:8,5 222,21:6,5 440,227:7,2 474,171:7,4 25,33:3,2 156,321:2,3',
  tt_haus_i: '90,93:3,-2 375,225:0,2 312,315:1,3',
  tt_haus_j: '534,25:6,3 57,183:0,4 440,183:6,4 607,189:4,5',
  tt_haus_k: '229,241:2,4 119,275:2,5 439,37:4,0',
  tt_haus_l: '434,199:5,3 122,189:4,2 84,23:4,5 468,23:4,2 153,5:5,2 409,5:2,2 506,157:4,2 58,157:0,2 274,65:4,2',
  tt_haus_m: '28,485:-3,-2 188,463:7,-1 217,323:9,3 380,297:13,-2 314,225:10,-2 479,175:11,0 444,39:14,0',
  tt_haus_n: '310,339:1,5 345,385:-1,6 538,145:3,2 159,69:1,4 277,53:2,0 411,45:1,4 59,273:0,6 477,317:-3,7',
  tt_haus_o: '117,213:2,-3 27,169:-2,-3 252,65:4,-1 220,11:5,-1',
  turm1: '477,262:-10,-6 445,294:2,0 477,294:-2,-5 477,326:-12,-3 275,38:4,4 49,526:2,0',
  turm2: '190,130:1,-10 382,130:0,-7 190,290:0,-4 382,290:1,-2 254,354:0,-2 286,354:0,-2 190,482:-5,-5 79,180:0,-8 463,180:2,-3 79,308:0,-3 463,308:3,1 283,266:2,-4 281,26:3,-7 281,480:2,7',
  turm3: '98,130:4,2 89,167:-2,-7 130,319:7,-14 248,160:2,-1',
  turmtreppe: '351,-10:2,-3 95,150:1,3 287,150:4,3 351,214:2,4',
  ub_deck1: '119,51:-1,6 128,36:-1,6 151,51:-1,6 160,36:-1,6 87,83:-2,6 96,68:-2,6 119,83:-1,6 128,68:-1,6 407,83:1,6 416,68:1,6 247,115:-1,6 256,100:0,6 407,115:1,6 416,100:1,6 55,147:-2,6 64,132:-2,6 279,147:0,6 288,132:0,6 279,179:0,6 288,164:0,6 887,243:4,6 896,228:4,6 855,275:4,6 864,260:4,6 887,275:4,6 896,260:4,6 55,307:-2,5 64,292:-2,5 55,339:-2,5 64,324:-2,5 279,339:0,5 288,324:0,5 87,371:-2,5 96,356:-2,5 247,371:-1,5 256,356:-1,5 567,371:2,5 576,356:2,5 599,371:2,5 608,356:2,6 535,403:1,5 544,388:2,5 567,403:2,5 576,388:2,5 50,118:-2,6 300,114:0,6 88,83:-6,7 261,83:0,6 124,254:-4,5 537,164:2,8 601,164:2,7 665,164:1,7 825,164:3,7 432,22:2,5 755,54:3,6 518,290:3,4 633,284:3,6 588,284:4,5 685,72:3,6 415,254:0,6 767,254:2,4 575,286:2,6 875,94:4,6 589,414:2,5 756,186:3,6 417,188:1,7',
  ub_deck2: '152,226:8,-2 632,226:12,-2 392,322:10,-2 184,450:9,-2 600,450:12,-2 271,112:9,-2 559,112:12,-1 303,144:10,-2 527,144:13,-1 172,128:8,-2 651,128:11,-2 748,179:13,-2 253,98:9,-1 602,98:11,-2 203,126:6,-3',
  ub_deck3: '246,14:4,4 405,88:6,3 372,64:4,4 95,60:2,3 50,234:1,6 159,286:7,4 383,286:4,4 499,154:5,5',
  ub_glocke: '59,52:4,-3 247,48:0,-3 32,94:2,-2 280,100:0,-2 27,200:2,0',
  ub_haus_a: '62,210:1,2',
  ub_haus_b: '0,76:4,3 0,108:4,4 0,140:5,3 0,172:5,2 0,204:4,1 0,236:4,0 126,152:4,2 160,132:4,4 272,164:4,1',
  ub_haus_c: '282,23:3,-1 346,23:2,-1 122,87:2,2 250,87:3,2 346,87:2,2 26,151:-1,4 346,151:2,4 158,12:3,-2 184,82:3,1 184,164:3,4 120,164:2,4 249,174:3,4 60,196:1,4 282,216:3,4 318,152:3,4',
  ub_kram: '53,76:2,-2 53,108:3,-2 53,140:3,-3 197,76:1,-2 197,108:1,-2 197,140:1,-3 53,196:3,-1 197,196:2,-1 227,220:2,-2 23,262:2,-1 227,262:2,-1 22,336:2,0 222,328:1,2 92,264:2,-1 121,154:2,-3 113,26:2,-2',
  ub_lausch: '277,158:-1,6',
  versunken: '458,338:5,6 31,-10:-5,-1 607,-10:5,-1 31,278:-5,7 607,278:6,7',
  wrack1: '122,78:4,4 346,122:5,2 280,174:5,3 217,238:4,6 248,246:6,7 282,250:5,7 472,270:6,3 506,270:7,3 346,310:5,5 442,302:7,5 378,334:5,5 409,342:6,5 376,378:6,5 306,110:5,2 434,398:6,5 248,32:5,0 120,96:4,4 408,416:6,5 156,34:4,3',
  wrack2: '214,244:4,1 374,276:1,2 534,244:3,1 694,180:2,2 123,220:2,0 475,284:1,2 319,254:2,1 632,212:3,1 796,40:3,2 28,40:-3,2',
  wrack3: '60,16:-1,-3 188,16:5,-3 143,6:0,-4 246,156:6,1 402,162:6,1 55,274:2,1 314,294:6,5 27,294:0,5',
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
