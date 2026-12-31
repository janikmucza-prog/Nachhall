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
  atem: 0xa3b9e58d, fundbuero: 0xc4c02cbd, geroell: 0xef678b98, grotte: 0xb60e950b, halle1: 0xabd55fca, halle2: 0x452150ee, halle3: 0xf4759a5c, halle_flut: 0xc3489807,
  halle_fund: 0xe9ff0d3a, halle_kerze: 0x7e2514f3, halle_kraft: 0x293e9991, halle_kueste: 0x7aad5fb6, haus_archiv: 0xf821ddee, haus_b: 0x734a2489, haus_b2: 0x46c5461d,
  haus_bo: 0xcc9825c5, haus_f1: 0x68fc88e9, haus_f2: 0xb65da1ca, haus_g1: 0xf1404e37, haus_g2: 0xc4c7d68a, haus_ilva: 0x9cbfb583, haus_l: 0x86a967ed, haus_p: 0xffe46876,
  haus_spieler: 0xfa979a59, haus_stelz: 0x04fed37f, haus_t1: 0x87e6349f, haus_t2: 0x6e4cdd2b, kraemer_f: 0xa9c476e6, kraemer_l: 0xa0401653, kraemer_p: 0xef79169a,
  kraemer_t: 0x7a372e0e, leuchtfeuer: 0x11648c33, rasthaus_b: 0x22644b5c, rasthaus_f: 0x43e389f0, rasthaus_g: 0x057a272d, rasthaus_l: 0x9bbe6e38, rasthaus_p: 0x22ab14a6,
  rasthaus_s: 0x79f7e872, rasthaus_t: 0x7a6f8908, rueckgrat1: 0xf0459c8e, rueckgrat2: 0xbf544ddb, rueckgrat3: 0x45fec8c6, schlaf1: 0x1edcb4bd, schlaf2: 0xf054e2f6,
  schlaf3: 0x26f4e10a, schule_a: 0x15187bb7, sg_tor: 0x99ff5ee2, stollen: 0xa8dfafa6, tempel1: 0x31278543, tempel2: 0x2793f528, tempel3: 0x822ee2ea, turm1: 0x7697cfe7,
  turm2: 0xb98653aa, turm3: 0xcc1705db, turmtreppe: 0xf80cfc82, versunken: 0x143fea6c, wrack1: 0x1d39fc40, wrack2: 0x0314fd5e, wrack3: 0x62ca8a0c, zelt: 0x42036524,
};
// BILDER ENDE
// Wo ein Möbel im neuen Bild neben seinem alten Platz steht: 'x,y:dx,dy' in Punkten. Gemessen von tools/innenversatz.py
// VERSATZ ANFANG
const VERSATZ = {
  atem: '572,306:2,0',
  geroell: '442,24:6,-2 234,306:-2,7 31,-10:-3,-3 479,-10:5,-3 159,150:-1,3 351,150:1,2 31,214:-2,4 479,214:5,4 31,310:-2,7 479,310:5,8',
  grotte: '348,16:5,-1 447,-10:3,0 447,86:3,1 447,182:3,2',
  halle2: '220,159:3,8 248,162:6,7 189,196:5,7 215,196:5,8 249,195:5,8 278,196:6,7 188,224:4,8 284,221:7,8 218,316:5,8 343,321:8,8 408,324:6,7 155,350:3,9 187,351:5,9 220,355:4,8 251,355:6,8 280,356:6,8 315,348:7,9 346,351:7,8 373,356:6,8 411,356:7,9 151,384:3,8 278,385:6,9 406,381:7,8 247,508:4,10 347,511:5,10 156,544:3,11 187,545:4,12 220,548:4,12 252,544:6,12 283,544:6,12 311,548:5,12 341,541:7,12 375,546:6,12 412,543:6,10 158,572:3,12 408,573:6,10 93,656:2,12 475,464:7,9 428,260:6,8 507,630:4,11 60,622:-1,11 410,648:6,10 474,604:4,10 126,412:2,8 346,252:8,8',
  halle3: '413,161:6,-5 381,225:4,-5 477,289:5,-7 573,289:6,-7 349,353:2,-5 381,513:3,-1 189,577:1,2 285,577:1,3 477,577:7,3 573,577:6,2 87,502:2,3 631,214:5,-7 639,514:4,-4 304,38:4,-8',
  halle_flut: '124,144:0,2 409,250:7,5 31,-10:-5,-3 479,-10:6,-3 31,278:-5,6 479,278:6,7',
  halle_fund: '31,-10:-5,-3 415,-10:6,-3',
  halle_kerze: '351,-10:1,2',
  halle_kraft: '387,188:2,7',
  halle_kueste: '418,48:-4,1 138,176:-1,4 810,336:-9,5 123,80:-2,2 569,68:-8,3 730,74:-6,1 890,136:-10,5 1050,66:-7,2 1076,196:-7,5 562,388:-9,2 182,394:-5,4 254,434:-6,4 380,438:-4,3 444,446:-7,5 606,438:-8,5 608,370:-8,4 911,248:-8,5 733,438:-9,5 924,402:-10,5 537,252:-9,5 412,278:-5,4 401,173:-6,5 859,173:-8,6 618,38:-5,3 129,452:-5,4 225,454:-6,4 321,455:-6,4 417,457:-3,1 705,456:-9,5 801,455:-9,5 897,439:-10,5',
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
  leuchtfeuer: '31,-10:0,5 351,-10:2,5 351,182:2,7',
  rueckgrat1: '410,28:8,-6 90,592:-1,8 476,532:10,7 220,94:3,-4',
  rueckgrat2: '508,130:2,0 540,130:2,0 348,162:-3,-4 476,162:2,0 508,162:2,0 540,162:2,0 604,322:2,0 636,322:2,0 668,322:2,0 700,322:2,0 732,322:3,0 604,354:2,0 636,354:2,0 668,354:2,0 700,354:2,0 205,58:2,-1 621,58:7,0 525,250:6,-2 749,90:4,1 845,250:3,0 435,246:6,-1 824,84:3,-2 29,164:-3,-1',
  schlaf1: '125,134:2,1 157,134:2,1 605,134:8,1 125,166:2,1 157,166:2,1 189,166:3,1 477,166:6,2 509,166:7,2 541,166:5,1 93,198:1,2 125,198:2,2 157,198:2,2 477,198:7,2 509,198:7,2 541,198:7,2 573,198:8,2 253,326:4,4 285,326:5,4 349,358:10,-1 381,358:7,6 49,-22:-3,-2 579,-22:7,-2 113,138:0,3 497,138:6,3 529,52:6,-1 219,82:3,-1 283,88:6,-1 251,216:4,3 231,358:4,6 412,242:7,4',
  schlaf2: '172,92:-5,3 396,0:-3,1 620,92:3,3 607,204:2,2 639,204:2,2 671,204:2,1 703,204:2,1 735,204:3,1 767,204:3,1 126,296:0,-3 158,296:-2,-1 94,328:-3,-3 126,328:-5,-6 158,328:-2,-1 94,360:-1,-2 126,360:-2,-2 594,264:2,-1 754,296:4,-2 90,410:-2,0 730,410:3,-1',
  schlaf3: '82,22:4,3 92,54:4,3 124,26:3,3 281,212:4,3 473,182:4,3 568,214:3,3 43,64:4,3 124,216:5,2',
  schule_a: '53,18:4,5 49,106:0,7 180,78:6,6 276,78:10,3 308,78:9,4 404,78:6,3 180,110:6,6 276,110:9,5 372,110:8,6 404,110:7,5 276,142:10,7 372,142:7,7 52,174:1,7 84,174:4,7 340,174:8,7 372,174:8,7 180,206:6,7 340,206:9,8 84,238:4,8 116,238:5,7 148,238:6,7 244,270:9,8 180,302:7,8 212,302:8,8 116,334:5,8 148,334:6,9 476,24:10,4 28,282:1,8',
  sg_tor: '58,103:0,4 378,107:2,4 28,225:-2,-8 412,225:4,-6 172,0:3,2 278,0:6,2',
  stollen: '298,402:5,9 31,-10:-4,-3 31,374:-3,10 543,374:4,10',
  tempel1: '31,-10:-4,-3 159,-10:2,-3 415,-10:6,-1 543,-10:7,-3 159,86:3,1 415,86:8,1 543,86:7,1 444,176:9,0 63,182:-2,0 511,182:8,0 284,272:5,2 63,278:-2,3 255,278:3,2 319,278:6,2 511,278:7,3',
  tempel2: '31,-10:2,-3 223,-10:7,-1 415,-10:6,-1 31,86:2,-1 415,86:6,-1 222,148:5,1 255,182:6,3 383,182:6,3 31,214:2,3 31,278:2,5 223,278:6,4 415,278:6,4',
  tempel3: '159,4:10,-2 31,-10:10,-2 543,-10:11,-1 63,86:10,0 191,86:11,0 383,86:11,1 511,86:12,2 508,250:12,6 31,342:10,3 543,342:11,7',
  turm1: '477,262:2,-13 445,294:2,0 477,294:-11,-6 477,326:-12,-3 275,38:4,4 49,526:2,0',
  turm2: '190,130:1,-10 382,130:0,-7 190,290:0,-4 382,290:1,-2 254,354:0,-2 286,354:0,-2 190,482:-5,-5 79,180:0,-8 463,180:2,-3 79,308:0,-3 463,308:3,1 283,266:2,-4 281,26:3,-7 281,480:2,7',
  turm3: '98,130:4,2 89,167:-2,-7 130,319:7,-14 248,160:2,-1',
  turmtreppe: '351,-10:2,-3 95,150:1,3 287,150:4,3 351,214:2,4',
  versunken: '458,338:5,6 31,-10:-5,-1 607,-10:5,-1 31,278:-5,7 607,278:6,7',
  wrack1: '122,78:4,4 346,122:5,2 280,174:5,3 217,238:4,6 248,246:6,7 282,250:5,7 472,270:6,3 506,270:7,3 346,310:5,5 442,302:7,5 378,334:5,5 409,342:6,5 376,378:6,5 306,110:5,2 434,398:6,5 248,32:5,0 120,96:4,4 408,416:6,5 156,34:4,3',
  wrack2: '214,244:4,1 374,276:1,2 534,244:3,1 694,180:2,2 123,220:2,0 475,284:1,2 319,254:2,1 632,212:3,1 796,40:3,2 28,40:-3,2',
  wrack3: '60,16:-1,-3 188,16:5,-3 143,6:0,-4 246,156:6,1 402,162:6,1 55,274:2,1 314,294:6,5 27,294:0,5',
};
// VERSATZ ENDE
// Merker, die einen Raum sichtbar verändern. @name steht für W.name (gilt nur, solange man im Raum ist). name+ heißt: Auch der Boden sieht dann anders aus
const WANDEL = {
  geroell: ['glanz_geroell'], halle_flut: ['tor_halle_flut'], tempel1: ['krypta', '@reim'],
  stollen: ['glanz_stollen'], turm2: ['turm_chor+'], halle2: ['zeichen2'],
  halle_kueste: ['moewe_pegel+', 'moewe_floss'], versunken: ['glanz_versunken'], wrack1: ['schlagseite'], wrack3: ['seite5+'], leuchtfeuer: ['ende+'],
};
// Ein Feld, das sich im Lauf der Geschichte ändert, und das Feld, dessen Bild dann dort liegt: 'x,y' -> [x, y] oder [x, y, Punkte, die es ringsum weiter reicht]
const STATT = {
  halle1: { '1,3': [2, 7, 6], '2,3': [3, 7, 6], '3,3': [3, 7, 6], '4,3': [4, 7, 6], '5,3': [4, 7, 6], '6,3': [6, 7, 6], '7,3': [7, 7, 6], '8,3': [7, 7, 6], '9,3': [8, 7, 6] },
  halle_kraft: { '7,3': [7, 4] }, halle_flut: { '7,3': [7, 2], '8,3': [8, 2], '9,3': [9, 2] },
  tempel1: { '8,3': [8, 4], '9,3': [9, 4], '10,3': [10, 4] },
  halle_kerze: { '5,3': [5, 2, 3], '6,3': [6, 2, 3], '7,3': [7, 2, 3] },
};
const NAH = 7, BEHALTEN = 8;                          // Felder bis zur Tür, Räume im Speicher
const { neu, lesen } = LANDBILD, LEER = neu(1, 1)[0];

// ---------- Laden und wieder freigeben ----------
const lade = (L) => new Promise((gut, schlecht) => {
  const i = new Image(), da = () => { const [c, X] = neu(i.width, i.height); X.drawImage(i, 0, 0); L.grund = c; gut(); };
  i.onload = () => (i.decode ? i.decode().then(da, da) : da()); i.onerror = () => schlecht(new Error('fehlt: ' + L.raum)); i.src = 'grafik/land/innen/' + L.raum + '.webp?' + L.stand.toString(16);
});
const FRISCH = [];                                    // zuletzt betreten steht hinten
function freigeben(id) {
  const n = FRISCH.indexOf(id); if (n >= 0) FRISCH.splice(n, 1); FRISCH.push(id);
  while (FRISCH.length > BEHALTEN) { const alt = FRISCH.shift(), L = RAUMBILD.laender[alt]; if (L.zustand !== 'da') continue; L.grund.width = L.grund.height = 0; L.grund = L.alt = L.anfang = L.halmBild = null; L.zustand = 'fern'; KARTEN[alt].teile = null; }
}
{ const alt = ladeKarte; ladeKarte = function (id, ...rest) { if (RAUMBILD.laender[id]) freigeben(id); return alt(id, ...rest); }; }
{ const alt = weltSchritt; weltSchritt = function () {      // wer auf eine Tür zugeht, soll dahinter nicht warten müssen
  if (W && bildNr % 15 === 0) for (const t of W.karte.tore || []) { const L = RAUMBILD.laender[t[2]]; if (L && (L.zustand === 'fern' || L.zustand === 'fehlt') && Math.abs(t[0] - W.s.x) + Math.abs(t[1] - W.s.y) <= NAH) LANDBILD.lade(L); }
  return alt();
}; }

// ---------- Einen Raum zusammensetzen ----------
const kopie = (z) => z.map(r => Array.from(r)), merker = (n) => n.replace(/[@+]/g, ''), gesetzt = (n) => n[0] === '@' ? !!(W[merker(n)] || []).length : !!SP.flags[merker(n)];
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
  for (const o of weg) { const s = schablone(o.b), r = 4, [f, F] = neu(s.width + r * 2, s.height + r * 2); for (let y = 0; y <= r * 2; y += 2) for (let x = 0; x <= r * 2; x += 2) F.drawImage(s, x, y); F.globalCompositeOperation = 'source-in'; F.drawImage(alt, r - o.x, r - o.t); const [dx, dy] = verrueckt(L, o); X.drawImage(f, o.x - r + dx, o.t - r + dy); }
  return c;
}
// Bewegtes Wasser: Die alten Bodenbilder sagen, wo es sich bewegt, das neue Bild wird genau dort um einen oder zwei Punkte verschoben
function wellen(k, alte, boden) {
  const p = new Uint32Array(lesen(alte[0]).data.buffer); return alte.map((c, i) => {
    if (!i) return boden; const im = lesen(c), q = new Uint32Array(im.data.buffer), [m, M] = neu(c.width, c.height), [b, B] = neu(c.width, c.height); for (let j = 0; j < q.length; j++) q[j] = p[j] === q[j] ? 0 : 0xffffffff;
    M.putImageData(im, 0, 0); k.z.forEach((r, y) => r.forEach((f, x) => { if (f !== '~') M.clearRect(x * 32, y * 32, 32, 32); })); M.globalCompositeOperation = 'source-in'; M.drawImage(boden, i === 1 ? 2 : -2, i === 1 ? 0 : 1); B.drawImage(boden, 0, 0); B.drawImage(m, 0, 0); return b;
  });
}
function teile(k, L, bauen) {
  const F = andereFelder(k, L), S = STATT[k.id] || {}, statt = F.filter(f => S[f]), anders = F.length > statt.length || (WANDEL[k.id] || []).some(gesetzt), erst = anders ? alterRaum(k, L, bauen, true) : null, jetzt = alterRaum(k, L, bauen), dinge = [], rest = erst ? erst.dinge.slice() : null; let boden = L.grund;
  const altes = [], neues = []; for (const o of jetzt.dinge) {
    if (istFund(k, o)) { altes.push(o); continue; }
    const n = rest ? rest.findIndex(q => q.x === o.x && q.t === o.t && gleich(q.b, o.b)) : 0; if (n < 0) { const [dx, dy] = verrueckt(L, o); altes.push(Object.assign({}, o, { x: o.x + dx, t: o.t + dy })); } else { if (rest) rest.splice(n, 1); neues.push(o); }
  }
  if (erst) boden = geaendert(k, L, erst, jetzt, rest.filter(o => !istFund(k, o)), F.filter(f => !S[f])); else if (statt.length) { const [c, X] = neu(boden.width, boden.height); X.drawImage(boden, 0, 0); boden = c; }
  for (const f of statt) { const [x, y, r = 0] = S[f], w = 32 + r * 2; boden.getContext('2d').drawImage(L.grund, x * 32 - r, y * 32 - r, w, w, f[0] * 32 - r, f[1] * 32 - r, w, w); }
  for (const o of neues) dinge.push(ausschnitt(L, o, L.grund)); dinge.push(...altes);
  for (const i of k.items || []) if (k.z[i.y][i.x] === 'T' && !altes.some(o => Math.abs(o.x + o.b.width / 2 - i.x * 32 - 16) < 12)) { const b = zubehoer('beutel'); dinge.push({ extra: true, x: i.x * 32 + 16 - (b.width >> 1), t: i.y * 32 + 27 - b.height, y: i.y * 32 + 31, b }); }
  k.neu = false; return Object.assign({}, jetzt, { boden: jetzt.boden.length > 1 ? wellen(k, jetzt.boden, boden) : [boden], dinge });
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

Object.assign(RAUMBILD, { wandel: WANDEL, statt: STATT, probe: { reim: ['L'] } });      // für die Prüfung LI
for (const id in BILDER) { LANDBILD.melde('raum_' + id, { karten: [id], baum: [], raum: id, stand: BILDER[id], ur: kopie(KARTEN[id].z), versatz: Object.fromEntries((VERSATZ[id] || '').split(' ').filter(Boolean).map(s => { const [ort, um] = s.split(':'); return [ort, um.split(',').map(Number)]; })), eigen: { lade, teile, male, umgebung: true }, kette: true, erstNah: true, halm }); RAUMBILD.laender[id] = LANDBILD.laender['raum_' + id]; }
}
