'use strict';
// ===================================================================
// NACHHALL  -  Kreaturen zeichnen (prozedural, jede Art eigene Gestalt)
// Material: 1 Fell, 2 Bauch/hell, 3 Akzent, 4 Element, 5 Weiss, 6 Schwarz, 7 Leucht, 8 Rosa
// ===================================================================
// Je Typ mehrere Farbwelten [h,s,l]; Akzent a, Element e, Leucht x
const TYP_FARBE = {
  glut:     { th: [[8, .82, .55], [24, .88, .56], [355, .5, .38], [38, .85, .56], [14, .7, .46]], a: [40, .25, .26], e: [28, .95, .55], x: [50, 1, .62] },
  flut:     { th: [[214, .65, .58], [184, .6, .5], [226, .5, .42], [192, .5, .76], [202, .75, .5]], a: [215, .6, .36], e: [185, .7, .72], x: [50, .9, .65] },
  ranke:    { th: [[108, .55, .5], [140, .45, .36], [78, .6, .54], [28, .4, .42], [125, .4, .6]], a: [25, .45, .38], e: [100, .6, .42], x: [335, .8, .68] },
  fels:     { th: [[30, .22, .52], [215, .12, .5], [36, .4, .66], [250, .08, .32], [90, .14, .5], [16, .3, .44]], a: [30, .2, .3], e: [35, .25, .7], x: [170, .7, .6] },
  sturm:    { th: [[205, .3, .82], [45, .3, .88], [205, .55, .68], [220, .1, .7], [170, .3, .8], [30, .35, .62]], a: [205, .5, .56], e: [200, .3, .95], x: [45, .9, .65] },
  funke:    { th: [[236, .6, .62], [188, .7, .58], [230, .22, .36], [262, .5, .64], [205, .8, .62]], a: [50, .95, .58], e: [50, 1, .6], x: [52, 1, .64] },
  frost:    { th: [[195, .45, .8], [210, .5, .62], [200, .15, .92], [250, .3, .82], [185, .6, .7]], a: [215, .55, .48], e: [190, .5, .92], x: [195, .9, .78] },
  moder:    { th: [[76, .6, .46], [160, .4, .38], [48, .6, .48], [55, .35, .34], [95, .45, .58]], a: [285, .4, .3], e: [95, .7, .55], x: [28, .9, .58] },
  kraft:    { th: [[14, .5, .54], [30, .45, .62], [215, .35, .5], [355, .55, .42], [24, .3, .4], [36, .5, .56]], a: [215, .45, .36], e: [0, 0, .92], x: [0, .85, .55] },
  schall:   { th: [[318, .5, .64], [40, .6, .55], [18, .6, .5], [275, .4, .62], [335, .6, .52]], a: [255, .4, .38], e: [45, .8, .6], x: [45, .9, .62] },
  licht:    { th: [[50, .65, .84], [50, .2, .93], [20, .55, .8], [195, .35, .88], [44, .8, .7]], a: [36, .75, .58], e: [50, 1, .8], x: [185, .8, .7] },
  schatten: { th: [[265, .3, .32], [190, .2, .28], [230, .25, .24], [300, .2, .38], [250, .08, .5], [120, .1, .8]], a: [260, .3, .18], e: [280, .4, .62], x: [58, .9, .65] },
  traum:    { th: [[330, .5, .78], [235, .45, .42], [280, .35, .7], [200, .4, .85], [310, .35, .56], [30, .3, .7]], a: [240, .45, .3], e: [50, .8, .8], x: [50, .95, .7] },
  erz:      { th: [[210, .1, .68], [20, .55, .5], [45, .5, .55], [215, .2, .4], [170, .25, .55]], a: [20, .5, .35], e: [40, .4, .8], x: [190, .8, .7] },
  schwarm:  { th: [[30, .68, .54], [5, .7, .52], [100, .55, .5], [230, .25, .28], [50, .85, .58], [16, .5, .4]], a: [28, .5, .26], e: [50, .8, .6], x: [100, .7, .55] },
};
function lerp(a, b, t) { return a + (b - a) * t; }

function wesenPalette(c, shiny) {
  const r = mulberry(c.fseed ^ 0x51ed27);
  const A = TYP_FARBE[c.t1], Bt = TYP_FARBE[c.t2 || c.t1];
  r(); const fc = c.feats && c.feats.c !== undefined ? +c.feats.c : (c.ti || 0); const th = A.th[fc % A.th.length];
  let h = th[0] + (r() - 0.5) * 12, s = th[1] * (0.9 + r() * 0.2), l = th[2] + (r() - 0.5) * 0.06;
  // Babys blasser und heller, die letzte Stufe satt und dunkler, der Farbton wandert mit
  { const q = c.n > 1 ? c.k / (c.n - 1) : 0.6; if (c.n > 1) { l = Math.min(0.9, Math.max(0.22, l + 0.07 - q * 0.15)); s = Math.max(0, Math.min(1, s * (0.86 + q * 0.26))); h += (r2 => (r2 < 0.5 ? -1 : 1) * q * (q === 1 && (c.fseed >>> 11) % 4 === 0 ? 44 : 14))((c.fseed >>> 7) % 10 / 10); } }
  // klare Farben: nur wer blass sein soll, darf blass sein
  if (!['licht', 'frost', 'schatten', 'erz', 'fels', 'traum'].includes(c.t1)) { l = Math.min(l, 0.75); s = Math.max(s, 0.42); }
  let ah, as, al; const av = r();
  if (c.t2) { r(); const t2 = Bt.th[((c.ti || 0) * 2 + 1) % Bt.th.length]; ah = t2[0]; as = t2[1]; al = t2[2]; }
  else { r(); if (av < 0.45) { ah = A.a[0]; as = A.a[1]; al = A.a[2]; } else if (av < 0.7) { ah = h + 150 + av * 60; as = Math.max(.35, s * 0.8); al = l > 0.55 ? 0.4 : 0.66; } else { ah = h + 25; as = s; al = l > 0.5 ? l - 0.24 : l + 0.24; } }
  if (Math.abs(al - l) < 0.13 && Math.abs(((ah - h + 540) % 360) - 180) < 40) al = l > 0.55 ? al - 0.2 : al + 0.2;
  if (Math.abs(al - l) < 0.2) al = l > 0.5 ? l - 0.24 : l + 0.24;
  // ein einziger Akzent je Familie, nur Flammen behalten ihre eigene Farbe
  r(); const X = c.t2 ? Bt.x : A.x, E = c.t1 === 'glut' || c.t2 === 'glut' ? TYP_FARBE.glut.e : X;
  const bv = r();
  let bh = hueToward(h, 50, 14), bs = s * 0.45, bl = Math.min(0.93, l + 0.24);
  if (bv < 0.25) { bh = 45; bs = 0.2; bl = 0.92; } else if (bv < 0.4 && l > 0.6) { bh = h; bs = s; bl = l - 0.2; }
  // Augenfarbe der Familie, immer deutlich anders als der Koerper
  const iris = [45, 190, 340, 125, 275, 20, 212].filter(q => Math.abs(((q - h + 540) % 360) - 180) > 55), ih = iris[((c.fam || c.nr || 1) * 3) % iris.length];
  if (shiny) { h += 165; ah += 165; bh += 165; }
  return [null, ramp(h, s, l), ramp(bh, bs, bl), ramp(ah, as, al), ramp(E[0], E[1], E[2]),
    [[255, 255, 255], [250, 250, 244], [202, 208, 226], [44, 40, 60], [255, 255, 255], [168, 176, 204]],
    [[84, 80, 104], [34, 30, 48], [26, 22, 38], [18, 14, 28], [120, 116, 144], [20, 16, 30]],
    ramp(X[0], X[1], X[2]), ramp(350, 0.75, 0.68), ramp(ih, 0.85, 0.52), ramp(28, 0.42, 0.36), ramp(112, 0.45, 0.42)];
}

const OHR_STD = {
  glut: ['spitz', 'flamme'], flut: ['flosse', 'rund'], ranke: ['blatt', 'rund'], funke: ['spitz', 'lang'], frost: ['spitz', 'rund'], fels: ['none', 'horn'], sturm: ['feder', 'spitz'], moder: ['horn', 'spitz'],
  schwarm: ['fuehler'], kraft: ['rund', 'spitz'], schatten: ['none', 'horn', 'spitz'], licht: ['lang', 'feder'], schall: ['rund', 'trichter'], traum: ['lang', 'schlapp'], erz: ['horn', 'none'],
};
const SCHWEIF_STD = {
  glut: ['busch', 'duenn'], flut: ['flosse'], ranke: ['blatt'], funke: ['blitz'], frost: ['busch', 'puschel'], fels: ['keule', 'none'], sturm: ['feder', 'busch'], moder: ['stachel', 'duenn'],
  schwarm: ['none'], kraft: ['duenn', 'none'], schatten: ['duenn', 'none'], licht: ['busch', 'duenn'], schall: ['duenn', 'puschel'], traum: ['puschel', 'busch'], erz: ['keule', 'stachel'],
};

// c: {fseed,k,n,t1,t2,arche,feats:{o,s,x:[]},tier}   opt: {view:'front'|'back', shiny, mini}
const HAUT_ART = {
  fell: ['vier', 'zwei', 'igel'], feder: ['vogel', 'vogelflug', 'vogelseite', 'eule', 'pinguin', 'stelz'], schuppe: ['echse', 'schlange', 'drache', 'fisch', 'trex', 'langhals'],
  stein: ['golem', 'panzer', 'totem', 'tafel', 'kristall'], blatt: ['pflanze', 'baum', 'blume', 'kaktus', 'pilz', 'gnom', 'fangmaul'], metall: ['ritter', 'gong', 'glocke', 'gabel'],
};
function hautVon(c) {
  if (c.t1 === 'erz' && !['vier', 'zwei', 'vogel', 'vogelflug', 'vogelseite'].includes(c.arche)) return 'metall';
  if (c.t1 === 'fels' && c.arche !== 'vier' && c.arche !== 'vogelflug') return 'stein';
  for (const k in HAUT_ART) if (HAUT_ART[k].includes(c.arche)) return k;
  return 'glatt';
}
// Haltung je Bauplan und Stufe [Baby, Mitte, Endform]. neig: vorlehnen, lauer: Kopf tief und Hinterteil hoch (negativ: aufgerichtet),
// dreh: Grad nach vorn, duck: Hoehe, welle: Schwung im Koerper, hoch: ueber dem Boden, kopfueber: haengt an einem Ast
const HALTUNG = {
  zwei: [{ dreh: 8 }, { neig: -0.12 }, { neig: 0.15 }], langhals: [{ neig: 0.08 }, { neig: 0.1 }, { neig: 0.14 }],
  kugel: [{ dreh: 10, hoch: 5 }, { dreh: 8 }, { dreh: 8 }], tropfen: [{ welle: 3 }, { welle: 4 }, { welle: 4 }], drache: [{ dreh: 6 }, { neig: 0.12 }, { neig: 0.14 }],
  vogelseite: [{ dreh: -9 }, { dreh: 10 }, { dreh: 12 }], vogel: [{ dreh: 8 }, { dreh: -8, hoch: 3 }, { dreh: 6 }], vogelflug: [{ dreh: 12, hoch: 6 }, { dreh: 15, hoch: 6 }, { dreh: 19, hoch: 6 }],
  falter: [{ dreh: 10, hoch: 4 }, { dreh: -10, hoch: 5 }, { dreh: 12, hoch: 6 }], raupe: [{ welle: 3 }, {}, {}], ameise: [{ lauer: 0.16 }, { lauer: -0.16 }, { lauer: 0.12 }], kaefer: [{ dreh: 7 }, { neig: 0.08 }, { dreh: -6 }],
  mantis: [{ neig: 0.1 }, { neig: 0.16 }, { neig: 0.12 }], pilz: [{ neig: 0.1 }, { neig: -0.1 }, { welle: 3 }], robbe: [{ dreh: -9 }, { dreh: -7 }, {}], schlange: [{ welle: 4 }, { welle: 5 }, { neig: 0.16, welle: 4 }],
  frosch: [{ dreh: -8, hoch: 5 }, { duck: 0.92 }, { duck: 0.93, neig: 0.08 }], blume: [{ welle: 3 }, { welle: 5 }, { welle: 5 }], geist: [{ welle: 5, hoch: 3 }, { welle: 6, hoch: 3 }, { welle: 7, neig: 0.08, hoch: 3 }],
  echse: [{ lauer: 0.16 }, { lauer: 0.14 }, { lauer: 0.14 }], trex: [{ dreh: 7 }, { dreh: 10 }, { dreh: 12 }], golem: [{ dreh: 5 }, { neig: 0.08 }, { neig: 0.1 }], fisch: [{ dreh: -16, hoch: 5 }, { dreh: 12, hoch: 4 }, { dreh: -14, hoch: 5 }],
  krebs: [{ dreh: 8 }, { dreh: -6 }, { duck: 0.94 }], qualle: [{ welle: 4 }, { welle: 5 }, { welle: 5 }], stelz: [{ neig: 0.1 }, { neig: 0.12 }, { neig: 0.12 }], eule: [{ dreh: -9 }, { dreh: 6 }, { dreh: 6 }], flamme: [{ welle: 4 }, { welle: 5 }, { welle: 6 }],
  wolke: [{ hoch: 5 }, { hoch: 5 }, { hoch: 4 }], maske: [{ dreh: -10 }, { dreh: 8 }, { dreh: 6 }], glocke: [{ dreh: 12 }, { dreh: -8 }, { dreh: 6 }], stern: [{ dreh: 12 }, { dreh: -9, hoch: 4 }, { dreh: 8, hoch: 5 }], wirbel: [{ welle: 4 }, { welle: 6 }, { welle: 6 }],
  orb: [{ hoch: 5 }, { hoch: 5 }, { hoch: 5 }], pinguin: [{ dreh: 9 }, { neig: -0.1 }, { neig: -0.08 }], krake: [{ welle: 3 }, { welle: 5 }, { welle: 5 }], rochen: [{ dreh: 12, hoch: 5 }, { dreh: 16, hoch: 5 }, { dreh: 16, hoch: 5 }], wal: [{ dreh: -10 }, { dreh: -10 }, { dreh: -10 }],
  pflanze: [{ neig: -0.1 }, { neig: 0.1 }, {}], kristall: [{ dreh: 8 }, { neig: 0.08 }, { neig: 0.06 }], gabel: [{ dreh: 9 }, { dreh: 9 }, { dreh: 9 }], schnecke: [{ neig: 0.08 }, { neig: 0.1 }, {}], kaktus: [{ dreh: 7 }, { neig: 0.06 }, {}],
};
// von Hand: wer haengt, wer besonders stolz oder besonders geduckt ist
const HALTUNG_EIGEN = {
  Hangel: { kopfueber: 1 }, 'Dösel': { kopfueber: 1 }, 'Trödelast': { kopfueber: 1 }, 'Böenfalk': { dreh: 26, hoch: 8 }, 'Messeraar': { dreh: 26, hoch: 8 },
  Faustram: { neig: 0.24 }, Sprungohr: { dreh: -10, hoch: 6 }, Haifürst: { dreh: -20, hoch: 6 },
};
// ---------- Vierbeiner: Tierart je Familie und Haltung je Kreatur, abgeleitet aus der Chronik ----------
// R Kopf, l halbe Laenge, d Bauch, b Beine, w Beindicke, h Hals, huf
const TIERART = {
  katze: { R: 9.8, l: 10.5, d: 6.4, b: 9.5, w: 1.9, h: 2 }, luchs: { R: 10.2, l: 11, d: 7, b: 11, w: 2.5, h: 1 }, tiger: { R: 11, l: 13, d: 8.2, b: 9, w: 3, h: 1 }, loewe: { R: 10.6, l: 12.5, d: 7.6, b: 11, w: 2.7, h: 2 },
  wolf: { R: 9, l: 12, d: 7.2, b: 11.5, w: 2.1, h: 2 }, fuchs: { R: 9.4, l: 10.5, d: 6, b: 9.5, w: 1.7, h: 1 }, hund: { R: 9.8, l: 11, d: 7, b: 9.5, w: 2.4, h: 2 }, marder: { R: 8.4, l: 14, d: 5.6, b: 6, w: 1.9, h: 2 },
  stinktier: { R: 8.6, l: 10, d: 7, b: 5.5, w: 2, h: 0 }, baer: { R: 11.4, l: 12, d: 10.2, b: 7, w: 3.6, h: 0 }, widder: { R: 9.2, l: 11, d: 9.2, b: 8.5, w: 2, h: 1, huf: 1 }, ziege: { R: 8.2, l: 10, d: 7.4, b: 11, w: 1.8, h: 4, huf: 1 },
  schwein: { R: 9.8, l: 12, d: 9, b: 6, w: 2.3, h: -1, huf: 1 }, hirsch: { R: 7.6, l: 10.5, d: 6.4, b: 14, w: 1.5, h: 7, huf: 1 }, elefant: { R: 10.4, l: 11.5, d: 10.4, b: 9, w: 3.9, h: 1 }, nashorn: { R: 9.6, l: 13, d: 10, b: 7, w: 3.7, h: -1 },
};
const VIER_ART = { // Name: [Tierart, Haltung]
  Lohfang: ['wolf', 'trab'], 'Brandmähne': ['wolf', 'stolz'], 'Kläff': ['hund', 'spiel'], 'Spürtreu': ['hund', 'sitz'], Schnurr: ['katze', 'sitz'], Samtpfot: ['katze', 'sitz'], Fauch: ['tiger', 'spiel'], Streifpelz: ['tiger', 'schleich'], 'Fangfürst': ['tiger', 'lieg'],
  'Tröt': ['elefant', 'trab'], 'Rüsselhorn': ['elefant', 'steh'], Mammutan: ['elefant', 'stolz'], Flacker: ['wolf', 'spiel'], Voltaro: ['wolf', 'trab'], Donnerwolf: ['wolf', 'heulsteh'], Zappel: ['marder', 'spiel'], Wuselblitz: ['marder', 'trab'], Donnerpelz: ['marder', 'schleich'],
  Fuchsfunk: ['fuchs', 'trab'], Glutrute: ['fuchs', 'sitz'], Wuschel: ['widder', 'steh'], Wollwidder: ['widder', 'ansturm'], Grunzel: ['schwein', 'trab'], Keilrich: ['schwein', 'ansturm'], Tupfkitz: ['hirsch', 'lieg'], 'Zwölfender': ['hirsch', 'stolz'], 'Müffel': ['stinktier', 'steh'], Stinkfell: ['stinktier', 'stolz'],
  Munkel: ['katze', 'schleich'], Zwielicht: ['katze', 'sprung'], Finsterfell: ['katze', 'stolz'], Winsel: ['wolf', 'heul'], Jaulwolf: ['wolf', 'trab'], Wachkatz: ['katze', 'sitz'], Sphinxa: ['katze', 'lieg'], 'Sonnenmähn': ['loewe', 'trab'], Meck: ['ziege', 'trab'], Bockhorn: ['ziege', 'steh'], Gipfelram: ['ziege', 'stolz'],
  'Stößel': ['nashorn', 'trab'], Rammhorn: ['nashorn', 'ansturm'], Schneenas: ['fuchs', 'spiel'], Polarfux: ['fuchs', 'stolz'], Pirsch: ['luchs', 'schleich'], Mondluchs: ['luchs', 'stolz'], Grauwelp: ['wolf', 'lieg'], Schattwolf: ['wolf', 'schleich'], 'Gähnor': ['baer', 'sitz'], Moorgeweih: ['hirsch', 'stolz'],
};
// k Beinlaenge, r und c heben Hinterteil und Brust, f Fuesse [vorn nah, vorn fern, hinten nah, hinten fern] je [vor(-) oder zurueck, gehoben], o Kopf [x, y, Winkel]
const GANG = {
  steh: { k: 1, r: 0, c: 0, f: [[0, 0], [-2.5, 0], [0, 0], [3, 0]], o: [0, 0, 0] }, trab: { k: 1, r: 0, c: 0.5, f: [[-6, 3], [4.5, 0], [4.5, 0], [-5, 1.5]], o: [-1, 1, 0] }, stolz: { k: 1.05, r: -0.5, c: 2.5, f: [[-0.5, 0], [-5.5, 5], [1.5, 0], [4.5, 0]], o: [1, 3, 0.06] },
  schleich: { k: 0.7, r: 3, c: -0.5, f: [[-8, 0], [3, 0], [5, 0], [-3, 0]], o: [-3.5, -4.5, -0.1] }, spiel: { k: 1, r: 1.5, c: -5.5, f: [[-9, 0], [-6, 0], [0, 0], [3.5, 0]], o: [-1, 1, 0.08] }, ansturm: { k: 0.95, r: 1.5, c: -1.5, f: [[-2, 0], [-7.5, 4], [5, 0], [-1, 0]], o: [-2, -4.5, -0.28] },
  sprung: { k: 1.45, r: -1.5, c: 3, f: [[-10, 9], [-7, 11.5], [10, 6], [13, 8.5]], o: [-1, 1, 0.1] }, heulsteh: { k: 1, r: -0.5, c: 2, f: [[-1, 0], [-4, 0], [1.5, 0], [5, 0]], o: [3, 4, 0.75] },
};
// Blick der Endformen: wer in der Chronik gutmuetig ist, schaut auch so
const BLICK = {};
'Baumhüter Blütenfee Lotosia Wurzelgnom Weitsatz Brummhorn Pfeilgift Bunthorn Liedrik Nektaria Brandemse Gürtelpanz Rabenschalk Spiralon Laternix Nebelfrau Grimasso Glockenhall Prismar Glanzritt Solarion Zephyra Wirbelon Schirmflug Donnerfink Tonkoloss Glimmhut Grottenchor Eisfrack Polartatz Firnriese Wrackspuk Sturmmöw Angedenk Uraltus Schriftwart Wabenbrumm Animara Spürtreu Mammutan Jaulwolf Sphinxa Sonnenmähn Moorgeweih Samtpfot Glutrute Stollenherr Wirbelfuß Perlmuta Urnengeist Kammerton'.split(' ').forEach(n => { BLICK[n] = 'freundlich'; });
'Dornhaupt Flutrion Prachtara Astkaiser Konzertan Teichlord Reihkönig Phönax Uhubert Prunkrad Altmeister Aurelia Urwaldahn Altvordern Tiefenahn Zikkuron Paukenherr Orgelwind Polarhorn Lohgreif Mondwyrm Tiefenkron Totemur Fangfürst Zwölfender Gipfelram Brandmähne Polarfux Finsterfell Sternenmeer Winterra Trödelast Walrox Tortugar Haifürst Stromotter Gipfelhüne'.split(' ').forEach(n => { BLICK[n] = 'stolz'; });
function zeichneWesen(c, opt) {
  opt = opt || {};
  const B = opt.view === 'back';
  const G = opt.mini ? 48 : opt.gross ? 192 : 128; // Rastergroesse (doppelte Aufloesung, gross fuer die Rueckansicht im Kampf)
  const Z = G / 64;                             // Zoom
  const P = new Pix(G, G); P.fein = !opt.mini; P.haut = hautVon(c); P.set1 = P.set.bind(P);
  const U = Math.max(1, Math.round(G / 64));   // Blockgroesse fuer Einzelpunkte
  if (U > 1) { const s0 = P.set.bind(P); P.set = (x, y, m, sh) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < U; j++) for (let i = 0; i < U; i++) s0(x + i, y + j, m, sh); }; }
  const r = mulberry(c.fseed);
  const pk = (arr) => arr[Math.floor(r() * arr.length) % arr.length];
  const f = {
    hw: 0.9 + r() * 0.25, hh: 0.9 + r() * 0.2, bw: 0.88 + r() * 0.28, bh: 0.9 + r() * 0.2, sz: 0.95 + r() * 0.1,
    eye: pk(['dot', 'round', 'round', 'dot', 'round', 'tall']), mouth: pk(['smile', 'smile', 'w', 'line', 'open']),
    earR: r(), tailR: r(), patR: r(), tailDir: r() < 0.5 ? -1 : 1, cheek: r() < 0.3, v1: r(), v2: r(), v3: r(), v4: r(),
  };
  const ev = c.n === 1 ? 0.65 : c.k / (c.n - 1);
  const stS = c.n === 3 ? [0.6, 0.8, 1][c.k] : c.n === 2 ? [0.68, 0.97][c.k] : 0.92;
  // Reife: Babys haben einen grossen Kopf und einen kurzen Koerper, Erwachsene sind gestreckt
  const reif = c.n > 1 ? c.k / (c.n - 1) : -1, gleich = c.gleich;       // gleich: der Bauplan ist derselbe wie eine Stufe davor
  if (reif >= 0) { const q = reif === 0 ? 0 : reif < 1 ? 1 : 2; f.hw *= [1.14, 1.0, 0.86][q]; f.hh *= [1.12, 1.0, 0.88][q]; f.bw *= [0.9, 1.0, 1.06][q]; f.bh *= [0.88, 1.02, 1.1][q]; }
  let S = stS * f.sz * (c.tier === 'g' ? 1.1 : 1) * (reif >= 0.99 ? 0.88 : reif > 0 ? 0.95 : 1);
  if (opt.mini) S = lerp(S, 1, 0.6) * 0.92;
  S *= Z * (opt._k || 1);
  const cx = G / 2, gy = Math.round(59 * Z);
  const M = 1, L = 2, A = 3, E = 4, WH = 5, BK = 6, X = 7, PK = 8, AU = 9, HZ = 10, BL = 11;
  const fe = c.feats || {}, xs = fe.x || [];
  const has = (n) => xs.includes(n);
  const T = (t) => c.t1 === t || c.t2 === t;
  const vi = c.vi || 0;                                   // laufende Nummer der Familie innerhalb ihres Bauplans
  const vp = (list, mul, add) => list[(vi * mul + (add || 0)) % list.length];
  const ohrL = (OHR_STD[c.t1] || []).concat(['spitz', 'rund', 'lang', 'schlapp', 'none', 'buschel', 'gross', 'knick', 'horn', 'feder']);
  const schL = (SCHWEIF_STD[c.t1] || []).concat(['duenn', 'busch', 'puschel', 'keule', 'none', 'ringel', 'quaste', 'stummel', 'stachel']);
  let ohr = fe.o || ohrL[(vi * 3) % ohrL.length];
  let schweif = fe.s || schL[(vi * 5 + 1) % schL.length];
  let auge = vp(['dot', 'round', 'tall', 'gross', 'halb', 'round', 'knopf', 'dot', 'gross'], 4, 1);
  if (ev >= 0.99 && c.n > 1 && (vi % 3 !== 1 || T('schatten') || T('erz') || T('kraft') || T('moder'))) auge = 'fierce';
  else if (ev >= 0.5 && (auge === 'dot' || auge === 'knopf')) auge = 'round';
  if (fe.a) auge = fe.a;
  let mund = vp(['smile', 'w', 'line', 'open', 'smile', 'zahn'], 5, 2); if (ev >= 0.99 && vi % 2 === 0) mund = 'fang';
  if (reif === 0) mund = vp(['lachen', 'smile', 'lachen', 'w', 'zahn'], 2, 0); else if (reif > 0 && reif < 0.99) mund = vp(['grins', 'smile', 'zahn', 'grins'], 3, 0); else if (reif >= 0.99 && mund !== 'fang') mund = vp(['grins', 'line', 'fang'], 1, 0);
  if (ev >= 0.99 && BLICK[c.name]) mund = BLICK[c.name] === 'freundlich' ? 'lachen' : 'line';
  const kopf = fe.k || vp(['rund', 'breit', 'dreieck', 'eckig', 'birne', 'hoch', 'herz', 'spitz'], 5, 2);
  const zeich = fe.z || (c.arche === 'vier' ? 'none' : 0) || vp(['none', 'maske', 'blesse', 'socken', 'sattel', 'wange', 'halb', 'kehle', 'flecken', 'ohrspitz', 'streifen', 'stirn'], 7, 1);
  const zub = fe.zb || (c.arche === 'vier' ? 'none' : 0) || vp(['none', 'schal', 'none', 'halsband', 'schleife', 'none', 'krone', 'feder', 'umhang', 'none', 'kette', 'kappe', 'none', 'blume', 'rucksack', 'brille'], 3, 0);
  let neck = null;
  let auge2 = null;     // Auge im Profil in der Rueckansicht
  let face = null;      // {x,y,hr,kind}
  let head = null;      // {x,y,rx,ry}
  let body = null;

  // ---------- Bausteine ----------
  function kopfForm(hx, hy, rx, ry, kind) {
    switch (kind) {
      case 'breit': return ell(hx, hy, rx * 1.16, ry * 0.86);
      case 'hoch': return ell(hx, hy, rx * 0.86, ry * 1.12);
      case 'eckig': return poly([hx - rx * 0.72, hy - ry, hx + rx * 0.72, hy - ry, hx + rx, hy - ry * 0.6, hx + rx, hy + ry * 0.62, hx + rx * 0.72, hy + ry, hx - rx * 0.72, hy + ry, hx - rx, hy + ry * 0.62, hx - rx, hy - ry * 0.6]);
      case 'dreieck': return cat(ell(hx, hy - ry * 0.2, rx * 1.1, ry * 0.75), poly([hx - rx * 1.05, hy - ry * 0.1, hx + rx * 1.05, hy - ry * 0.1, hx + rx * 0.3, hy + ry, hx - rx * 0.3, hy + ry]));
      case 'birne': return cat(ell(hx, hy - ry * 0.3, rx * 0.75, ry * 0.7), ell(hx, hy + ry * 0.3, rx * 1.1, ry * 0.7));
      case 'spitz': return cat(ell(hx, hy + ry * 0.1, rx, ry * 0.9), poly([hx - rx * 0.6, hy - ry * 0.5, hx + rx * 0.6, hy - ry * 0.5, hx, hy - ry * 1.45]));
      case 'herz': return cat(ell(hx - rx * 0.45, hy - ry * 0.4, rx * 0.62, ry * 0.62), ell(hx + rx * 0.45, hy - ry * 0.4, rx * 0.62, ry * 0.62), ell(hx, hy + ry * 0.15, rx, ry * 0.85));
      default: return ell(hx, hy, rx, ry);
    }
  }
  function zubehoer() {
    if (opt.mini || !head) return;
    const hx = head.x, hy = head.y, hrx = head.rx, hry = head.ry, n = neck || { x: hx, y: hy + hry * 0.9, w: hrx * 0.8 };
    switch (zub) {
      case 'schal': P.stamp(rect(n.x - n.w, n.y - 1 * S, n.w * 2 + 1, Math.max(2, 2.6 * S)), X, { over: [M, L, A], sep: false }); P.stamp(rect(n.x + n.w * 0.4, n.y, Math.max(2, 2.4 * S), 6 * S), X); break;
      case 'halsband': P.stamp(rect(n.x - n.w, n.y, n.w * 2 + 1, Math.max(1, 1.5 * S)), BK, { over: [M, L, A], sep: false, flat: 0 }); P.stamp(ell(n.x, n.y + 2 * S, 1.6 * S, 1.6 * S), X, { flat: 1 }); break;
      case 'kette': for (let i = -2; i <= 2; i++) P.stamp(ell(n.x + i * n.w * 0.42, n.y + (2 - Math.abs(i)) * 0.9 * S, 1.2 * S, 1.2 * S), i === 0 ? X : WH, { over: [M, L, A], sep: false, flat: 0 }); break;
      case 'schleife': { const x = hx + hrx * 0.62, y = hy - hry * 0.72; P.stamp(cat(poly([x, y, x - 4.5 * S, y - 3 * S, x - 4.5 * S, y + 3 * S]), poly([x, y, x + 4.5 * S, y - 3 * S, x + 4.5 * S, y + 3 * S])), PK); P.stamp(ell(x, y, 1.3 * S, 1.3 * S), PK, { flat: 2 }); break; }
      case 'krone': { const y = hy - hry * 0.95; P.stamp(poly([hx - 4.5 * S, y, hx - 4.5 * S, y - 4.5 * S, hx - 2.2 * S, y - 2.2 * S, hx, y - 5.5 * S, hx + 2.2 * S, y - 2.2 * S, hx + 4.5 * S, y - 4.5 * S, hx + 4.5 * S, y]), X, { flat: 1 }); break; }
      case 'feder': P.stamp(leaf(hx - hrx * 0.3, hy - hry * 0.8, -Math.PI / 2 - 0.5, 9 * S, 2 * S), X); break;
      case 'kappe': { const e = ell(hx, hy - hry * 0.55, hrx * 0.85, hry * 0.6), o = []; for (let i = 0; i < e.length; i += 2) if (e[i + 1] <= hy - hry * 0.55) o.push(e[i], e[i + 1]); P.stamp(o, A); P.stamp(rect(hx - hrx * 1.0, hy - hry * 0.58, hrx * 1.3, Math.max(1, 1.6 * S)), A, { flat: 2 }); break; }
      case 'blume': { const x = hx - hrx * 0.6, y = hy - hry * 0.75; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P.stamp(ell(x + Math.cos(a) * 2.4 * S, y + Math.sin(a) * 2.4 * S, 1.7 * S, 1.7 * S), PK); } P.stamp(ell(x, y, 1.3 * S, 1.3 * S), X, { flat: 1 }); break; }
      case 'umhang': if (body) P.stamp(poly([n.x - n.w * 1.5, n.y, n.x + n.w * 1.5, n.y, body.x1 + 4 * S, body.y1 - 1 * S, body.x0 - 4 * S, body.y1 - 1 * S]), X, { under: true }); break;
      case 'rucksack': if (body) P.stamp(ell(body.x1 + 1 * S, (body.y0 + body.y1) / 2, 5 * S, 6 * S), A, { under: true }); break;
      case 'brille': if (face && !face.single && !B) { const ex = Math.max(1.6, face.hr * (face.ex || 0.44)); for (const d of [-1, 1]) { P.stamp(ell(face.x + d * ex, face.y, face.hr * 0.32, face.hr * 0.32), BK, { sep: false, flat: 1 }); P.stamp(ell(face.x + d * ex, face.y, face.hr * 0.32 - 1.1, face.hr * 0.32 - 1.1), WH, { sep: false, flat: 2 }); } } break;
    }
  }
  // Augen in feiner Aufloesung: Babys gross und glaenzend, Mitte frech mit Braue, Endform mit eigenem Blick
  function augeFein(xc, yc, side, hr, big) {
    const st = reif < 0 ? (c.tier === 's' || c.tier === undefined ? vi % 3 : 2) : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, art = (c.fam || c.nr || 1) % 4, b = big || 1, g = (rx, ry) => [Math.max(2.6 * Z / 2, hr * rx * b), Math.max(3 * Z / 2, hr * ry * b)];
    const ruhig0 = st === 2 && (T('flut') || T('traum') || T('frost') || T('licht') || T('ranke'));
    let [rw, rh] = st === 0 ? (art === 1 ? g(0.21, 0.24) : art === 2 ? g(0.22, 0.36) : g(0.27, 0.34)) : st === 1 ? g(0.22, 0.24) : ruhig0 ? g(0.24, 0.25) : g(0.26, 0.22);
    if (st === 0) { rw = Math.max(rw, 3 * Z / 2); rh = Math.max(rh, 4 * Z / 2); }
    if (!(face && face.single)) rw = Math.min(rw, Math.max(2.6, Math.abs(xc - (face ? face.x : xc)) - 0.8)); const set = P.set1, dick = Math.max(1, Math.round(Z * 0.9));
    const strich = (x0, y0, x1, y1, m, sh) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)); for (let i = 0; i <= n; i++) for (let q = 0; q < dick; q++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + q, m, sh); };
    if (opt.zu || auge === 'sleepy' || (face && face.zu)) { for (let i = -Math.round(rw); i <= Math.round(rw); i++) { const y = yc + rh * 0.35 - Math.pow(i / rw, 2) * rh * 0.45; for (let q = 0; q < dick; q++) set(xc + i, y + q, BK, 1); } return; }
    const blick = st === 2 ? BLICK[c.name] : null; if (blick === 'freundlich') { rw = Math.max(rw, hr * 0.23 * b); rh = hr * 0.29 * b; } else if (blick === 'stolz') rh = hr * 0.24 * b;
    if (!(face && face.single)) rw = Math.min(rw, Math.max(2.6, Math.abs(xc - (face ? face.x : xc)) - 0.8));
    const leucht = auge === 'glow', nase = -side;                              // nase: Richtung zur Gesichtsmitte
    const wild = st === 2 && !blick && (T('schatten') || T('glut') || T('moder') || auge === 'schlitz' || art === 3), ruhig = st === 2 && !wild && (blick || T('flut') || T('traum') || T('frost') || T('licht') || T('ranke')), dunkel = st === 2 && (T('schatten') || T('moder'));
    const lid = (dx) => st === 2 ? (blick === 'freundlich' ? -0.86 : blick === 'stolz' ? -0.3 + dx * nase * 0.16 : ruhig ? -0.6 + dx * nase * 0.12 : -0.3 + dx * nase * 0.5) : st === 1 ? (art === 2 ? -0.3 : -0.8) : -2;
    for (let j = -Math.ceil(rh) - 1; j <= Math.ceil(rh) + 1; j++) for (let i = -Math.ceil(rw) - 1; i <= Math.ceil(rw) + 1; i++) {
      const dx = i / rw, dy = j / rh, d = Math.hypot(dx, dy); if (d > 1.02 || dy < lid(dx)) continue;
      const x = xc + i, y = yc + j, nahLid = dy < lid(dx) + dick * 1.3 / rh;
      if (st === 0) {
        if (leucht) { set(x, y, X, d < 0.6 ? 1 : 0); continue; }
        if (d > 0.86 || art === 1 || dy < 0.12) set(x, y, BK, 1); else if (rw > 5 && Math.hypot(dx, dy) < 0.45) set(x, y, BK, 1); else set(x, y, AU, dy > 0.5 ? 1 : 0);
        continue;
      }
      if (nahLid) { set(x, y, BK, 1); continue; }
      if (d > 0.88) { set(x, y, M, 3); continue; }
      if (leucht) { set(x, y, X, d < 0.5 ? 4 : 1); continue; }
      const ix = (dx - nase * 0.14) * rw / Math.min(rw, rh), iy = (dy - (st === 2 ? 0.08 : 0.05)) * rh / Math.min(rw, rh), di = Math.hypot(ix, iy);
      if (di < 0.78) { if (wild ? Math.abs(ix) < 0.2 : di < 0.4) set(x, y, BK, 1); else set(x, y, AU, iy > 0.25 ? 1 : 0); }
      else if (dunkel) set(x, y, BK, 0); else set(x, y, WH, dy < lid(dx) + 0.55 ? 2 : 0);
    }
    // Glanzpunkte
    const gl = Math.max(1, Math.round(rw * (st === 0 ? 0.5 : 0.26)));
    if (!leucht) { const gx = Math.round(xc - rw * (st === 0 ? 0.5 : 0.3)), gy0 = Math.round(yc - rh * (st === 0 ? 0.6 : 0.22)); for (let q = 0; q < gl; q++) for (let i = 0; i < gl; i++) set(gx + i, gy0 + q, WH, 0); if (st === 0 && rw > 3.5) set(xc + rw * 0.4, yc + rh * 0.35, WH, 0); }
    // Brauen und Lidwinkel
    if (st === 1 && art !== 2) { const hoch = side > 0 || art === 0 ? 1 : 0, y = yc - rh * (hoch ? 1.5 : 1.2); strich(xc - side * rw * 0.8, y + (hoch ? 0 : rh * 0.25), xc + side * rw * 0.9, y - (hoch ? rh * 0.1 : rh * 0.12), M, 3); }
    if (st === 2 && blick === 'freundlich') { const y = yc - rh * 1.35; strich(xc + nase * rw * 0.7, y + rh * 0.05, xc - nase * rw * 0.6, y - rh * 0.12, M, 3); } else if (st === 2) { const y = yc + rh * lid(-nase); strich(xc - nase * rw * 0.8, y + rh * 0.1, xc - nase * rw * 1.3, y - rh * (ruhig ? -0.05 : 0.3), BK, 1); }
  }
  function eyeAt(xc, yc, side, hr, big) {
    if (P.fein) return augeFein(xc, yc, side, hr, big);
    let ew = Math.max(1, Math.round(hr * 0.25 * (big || 1))), eh = Math.max(opt.mini ? 1 : 2, Math.round(hr * 0.36 * (big || 1)));
    if (opt.mini) { ew = Math.max(1, Math.min(3, ew)); eh = Math.max(2, Math.min(4, eh)); }
    const x0 = Math.round(xc - ew / 2), y0 = Math.round(yc - eh / 2);
    let st = opt.mini ? 'dot' : auge;
    if (st === 'gross') { ew += 1; eh += 1; st = 'round'; }
    if (st === 'knopf') { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) P.set(Math.round(xc) - 1 + i, Math.round(yc) + j, BK, 1); return; }
    const halb = st === 'halb'; if (halb) st = 'round';
    if (st === 'sleepy') { for (let i = -1; i <= ew; i++) P.set(x0 + i, y0 + 1 + (i === -1 || i === ew ? -1 : 0), BK, 1); return; }
    if (st === 'glow') { for (let j = 0; j < eh; j++) for (let i = 0; i < ew + 1; i++) P.set(x0 + i, y0 + j, X, 0); P.set(x0, y0, X, 1); return; }
    if (st === 'dot') { for (let j = 0; j < eh; j++) for (let i = 0; i < ew; i++) P.set(x0 + i, y0 + j, BK, 1); if (ew >= 2 && eh >= 3) P.set(x0, y0, WH, 0); return; }
    if (st === 'schlitz') { for (let j = 0; j < eh + 1; j++) for (let i = 0; i < ew + 1; i++) P.set(x0 + i, y0 + j, X, j === 0 ? 1 : 0); for (let j = 0; j < eh + 1; j++) P.set(x0 + Math.floor((ew + 1) / 2), y0 + j, BK, 1); return; }
    const tall = st === 'tall' ? 1 : 0;
    const W = ew + 1, H = eh + 1 + tall;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) P.set(x0 + i, y0 + j - tall, WH, (j === H - 1) ? 2 : 0);
    const px = side < 0 ? x0 + 1 : x0;
    const pm = (T('schatten') || T('moder')) && ev >= 0.99 ? X : BK;
    for (let j = 1; j < H; j++) for (let i = 0; i < ew; i++) P.set(px + i, y0 + j - tall, pm, 1);
    if (ew >= 2) P.set(px, y0 + 1 - tall, WH, 0);
    if (halb) for (let i = -1; i <= W; i++) { P.set(x0 + i, y0 - tall, BK, 1); if (i >= 0 && i < W && H > 3) P.set(x0 + i, y0 - tall + 1, BK, 1); }
    if (st === 'fierce') { for (let i = -1; i <= W; i++) { const up = side < 0 ? (i < W / 2 ? 0 : 1) : (i < W / 2 ? 1 : 0); P.set(x0 + i, y0 - tall - 1 + up, BK, 1); if (up) P.set(x0 + i, y0 - tall, BK, 1); } }
  }
  function mouthAt(x, y, hr) {
    x = Math.round(x); y = Math.round(y);
    if (opt.mini) return;
    const wide = hr >= 9 * U, p = (a, b, m, sh) => P.set(x + a * U, y + b * U, m, sh);
    switch (mund) {
      case 'smile': if (wide) { p(-2, 0, BK, 1); p(-1, 1, BK, 1); p(0, 1, BK, 1); p(1, 1, BK, 1); p(2, 0, BK, 1); } else { p(-1, 0, BK, 1); p(0, 1, BK, 1); p(1, 0, BK, 1); } break;
      case 'w': p(-2, 0, BK, 1); p(-1, 1, BK, 1); p(0, 0, BK, 1); p(1, 1, BK, 1); p(2, 0, BK, 1); break;
      case 'line': for (let i = -1; i <= 1; i++) p(i, 0, BK, 1); break;
      case 'lachen': { const e = Math.max(1, Math.round(Z * 0.6)), z = ['#######', '#ooooo#', '.#ooo#.', '..###..'], q = P.set1; z.forEach((r, j) => [...r].forEach((q0, i) => { if (q0 !== '.') for (let a = 0; a < e; a++) for (let b = 0; b < e; b++) q(x + (i - 3) * e + a, y + j * e + b, q0 === '#' ? BK : PK, q0 === '#' ? 1 : 0); })); break; }
      case 'grins': p(-2, 0, BK, 1); p(-1, 1, BK, 1); p(0, 1, BK, 1); p(1, 0, BK, 1); p(2, -1, BK, 1); p(1, 1, WH, 0); break;
      case 'open': for (let i = -1; i <= 1; i++) { p(i, 0, BK, 1); p(i, 1, PK, 0); } if (wide) p(0, 2, PK, 2); break;
      case 'fang': for (let i = -2; i <= 2; i++) p(i, 0, BK, 1); p(-2, 1, WH, 0); p(2, 1, WH, 0); break;
      case 'zahn': for (let i = -1; i <= 1; i++) p(i, 0, BK, 1); p(0, 1, WH, 0); if (wide) p(1, 1, WH, 0); break;
      case 'zickzack': for (let i = -3; i <= 3; i++) p(i, Math.abs(i) % 2, BK, 1); break;
    }
  }
  function drawFace() {
    if (B && auge2) { const zu = face.zu; face.single = true; eyeAt(auge2.x, auge2.y, 1, auge2.hr, 0.95); face.zu = zu; return; }
    if (!face || B) return;
    const { x, y, hr } = face; const ex = Math.max(1.6, hr * (face.ex || 0.44));
    if (face.single) { eyeAt(x, y, P.fein ? 1 : -1, hr, P.fein ? 1.05 : 1.25); return; }
    eyeAt(x - ex, y, -1, hr, face.big); eyeAt(x + ex, y, 1, hr, face.big);
    if (!face.noMouth) mouthAt(x, y + hr * 0.42, hr);
    if ((f.cheek || reif === 0) && ev < 0.6 && hr > 7 * U && !opt.mini && !T('funke')) for (const d of [-1, 1]) P.stamp(ell(x + d * (ex + 2.5 * U), y + hr * 0.32, 1.6 * U, 1.1 * U), PK, { over: [M, L], sep: false, flat: 0 });
  }
  // Haltung: das fertige Bild wird gelehnt, gedreht, geduckt; das Gesicht wandert mit und wird erst danach gezeichnet
  function haltung() {
    if (opt.mini) return;
    const q = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2; let p = HALTUNG_EIGEN[c.name] || (HALTUNG[c.arche] || [])[q]; if (!p) return;
    const eigen = !!HALTUNG_EIGEN[c.name], st = eigen ? 1 : [1, 0.75, 1.2, 0.9][vi % 4], seit = !eigen && ['kugel', 'vogel', 'falter', 'kaefer', 'krebs', 'maske', 'glocke', 'stern', 'kristall', 'pilz', 'blume', 'golem', 'pinguin', 'zwei', 'vogelflug'].includes(c.arche) && vi % 2 ? -1 : 1;
    const b = P.bounds(); if (b.x1 < 0) return; const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, h = b.y1 - b.y0 + 1, base = b.y1;
    const w = (p.dreh || 0) * st * seit * Math.PI / 180, ca = Math.cos(w), sa = Math.sin(w), ne = (p.neig || 0) * st * seit, la = (p.lauer || 0) * st, du = p.duck || 1, we = (p.welle || 0) * Z * st * (vi % 2 ? -1 : 1);
    const inv = (x, y) => {
      if (w) { const dx = x - mx, dy = y - my; x = mx + dx * ca - dy * sa; y = my + dx * sa + dy * ca; }
      if (p.kopfueber) y = b.y0 + b.y1 - y;
      if (we) { const t = (base - y) / h; x -= we * Math.sin(t * 5.2) * Math.max(0, t); }
      if (ne) x += ne * (base - y);
      if (la) { const a = la * (mx - x) / h; y = (y - a * base) / (1 - a); }
      if (du !== 1) { y = base - (base - y) / du; x = mx + (x - mx) * Math.sqrt(du); }
      return [x, y];
    };
    const R = Math.round(G * 0.3); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const da = [];
    for (let y = -R; y < G + R; y++) for (let x = -R; x < G + R; x++) { const [a, e] = inv(x, y), xx = Math.round(a), yy = Math.round(e); if (xx < 0 || yy < 0 || xx >= G || yy >= G) continue; const k = yy * G + xx; if (!P.mat[k]) continue; da.push(x, y, k); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const platz = p.kopfueber ? 8 * Z : 1; if (!da.length || x1 - x0 > G - 3 || y1 - y0 > G - 3 - platz) return;
    let sy = Math.round((p.kopfueber ? base - 3 * Z : base - (p.hoch || 0) * Z) - y1); if (y0 + sy < platz) sy = Math.min(Math.ceil(platz - y0), G - 2 - y1);
    let sx = 0; if (x0 < 1) sx = 1 - x0; else if (x1 > G - 2) sx = G - 2 - x1;
    const mat = new Uint8Array(G * G), sh = new Uint8Array(G * G);
    for (let i = 0; i < da.length; i += 3) { const k = (da[i + 1] + sy) * G + da[i] + sx; mat[k] = P.mat[da[i + 2]]; sh[k] = P.sh[da[i + 2]]; }
    P.mat = mat; P.sh = sh;
    if (face) { let x = face.x, y = p.kopfueber ? b.y0 + b.y1 - face.y : face.y; for (let i = 0; i < 40; i++) { const [a, e] = inv(x, y); x += (face.x - a) * 0.7; y += (face.y - e) * 0.7 * (p.kopfueber ? -1 : 1); } face.x = x + sx; face.y = y + sy; if (p.kopfueber) face.noMouth = true; }
    if (p.kopfueber) { const y = y0 + sy + 2 * Z; P.stamp(bez(cx - 27 * Z, y + 1.5 * Z, cx, y - 2 * Z, cx + 27 * Z, y + 0.5 * Z, 2.3 * Z, 1.5 * Z), HZ); for (const [dx, a] of [[-22, -2.2], [-15, 0.9], [17, -0.8], [24, 0.7]]) P.stamp(leaf(cx + dx * Z, y, a, 7 * Z, 2 * Z), BL); }
  }
  // ---------- Vierbeiner ----------
  function vierbeiner() {
    const [tier, gangN] = VIER_ART[c.name] || ['wolf', 'steh'], a = TIERART[tier], q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, gross = q3 / 2, fein = !opt.mini;
    const R = a.R * S * f.hw, d = a.d * S * f.bh, l = a.l * S * f.bw * (q3 === 0 ? 0.84 : 1), lw = Math.max(1.1, a.w * S), beinK = [0.74, 0.96, 1.06][q3], blick = BLICK[c.name], freund = q3 === 0 || (q3 === 2 && blick === 'freundlich'), wild = q3 === 2 && !blick;
    const liegt = gangN === 'lieg', sitzt = gangN === 'sitz' || gangN === 'heul', g = GANG[gangN] || GANG.steh, u = S;
    const st = (pts, m, o) => P.stamp(pts, m, o), mx = cx + 5 * S;
    // Rumpfpunkte
    const bh = a.b * S * beinK * g.k; let hin = [mx + l * 0.72, gy - bh - d * 0.72 - g.r * u], bru = [mx - l * 0.68, gy - bh - d * 0.8 - g.c * u], rh = d * (tier === 'wolf' || tier === 'katze' || tier === 'loewe' ? 0.84 : 0.96), rb = d * (tier === 'wolf' || tier === 'loewe' || tier === 'widder' ? 1.08 : 1);
    if (sitzt) { hin = [mx + l * 0.42, gy - rh * 0.98]; bru = [mx - l * 0.3, gy - bh * 0.95 - d * 1.25]; }
    if (liegt) { hin = [mx + l * 0.78, gy - rh * 0.92]; bru = [mx - l * 0.55, gy - rb * 1.12]; }
    const pfote = (x, y, m, o) => { if (a.huf) { st(poly([x - lw * 0.85, y - 2.6 * Z, x + lw * 0.85, y - 2.6 * Z, x + lw * 1.05, y, x - lw * 1.45, y]), BK, { flat: 1 }); } else { st(ell(x - lw * 0.45, y - 1.5 * Z, lw * 1.35, 1.6 * Z), m, o); if (fein && !B && lw > 2.4) for (const e of [-0.95, -0.1]) P.set1(x + lw * e - lw * 0.4, y - 1 * Z, M, 3); } };
    const socke = tier === 'fuchs' ? A : tier === 'marder' ? A : M;
    // ein Bein mit Gelenk: vorn knickt es nach vorn, hinten nach hinten
    const bein = (nah, vorn, x, y, fx, hoch) => {
      const o = nah ? undefined : { flat: 2 }, fy = gy - hoch * u * (g === GANG.sprung ? 1.35 : 1), kx = vorn ? (x + fx) / 2 - (hoch ? 2.2 * u : 0.4 * u) : x + (fx - x) * 0.55 + (a.huf ? 2.2 : 2.6) * u, ky = y + (fy - y) * (vorn ? 0.5 : 0.56), r0 = lw * (vorn ? 1.25 : 1.7), r1 = lw * (a.huf ? 0.62 : 0.84);
      st(cat(bez(x, y, (x + kx) / 2 + (vorn ? 0 : -1.4 * u), (y + ky) / 2, kx, ky, r0, r1 * 1.12), lineC(kx, ky, fx, fy - 1.8 * Z, r1)), M, o);
      if (socke !== M) st(lineC(kx, ky + (fy - ky) * 0.35, fx, fy - 1.8 * Z, r1 + 0.6), socke, { over: [M], sep: false, flat: nah ? 0 : 2 });
      pfote(fx, fy, socke, o);
    };
    // ---- Schweif
    const sx = hin[0] + rh * 0.72, sy = hin[1] - rh * 0.25, sl = (tier === 'marder' ? 11 : 12) * S;
    const buschig = (len, dick, spitze, steil) => { const ex = sx + len * (steil ? 0.45 : 0.95), ey = sy - len * (steil ? 1.15 : 0.55); st(bez(sx - 2 * u, sy + 1 * u, sx + len * 0.85, sy + len * (steil ? 0.25 : 0.32), ex, ey, dick * 0.45, dick), M); st(leaf(ex - 1 * u, ey + dick * 0.6, steil ? -2.0 : -1.0, dick * 2.1, dick * 0.85), spitze, { sep: false }); return [ex, ey]; };
    if (tier === 'fuchs') { if (T('glut') && q3 === 2) { const [ex, ey] = buschig(15 * S, 5 * S, E); flame(ex + 2 * u, ey + 2 * u, 9 * S); } else buschig([11, 14, 16][q3] * S, [3.4, 4.4, 5.2][q3] * S, c.t1 === 'frost' ? X : L, gangN === 'stolz'); }
    else if (tier === 'wolf') { const e = buschig([9, 12, 14][q3] * S, [2.4, 3.4, 4][q3] * S, c.t1 === 'glut' ? E : L, freund && q3 === 2); if (c.name === 'Jaulwolf' && fein && !B) for (const k of [1, 2]) st(bez(e[0] + (4 + k * 2.5) * u, e[1] - 4 * u, e[0] + (6 + k * 2.5) * u, e[1] - 1 * u, e[0] + (4 + k * 2.5) * u, e[1] + 2 * u, 0, 0), BK, { under: true, flat: 1 }); }
    else if (tier === 'stinktier') { const n = [9, 0, 17][q3] * S; st(bez(sx - 1 * u, sy + 1 * u, sx + n * 0.75, sy - n * 0.1, sx + n * 0.25, sy - n * 1.15, 2.4 * S, [3.4, 0, 6][q3] * S), M); st(bez(sx, sy - 0.5 * u, sx + n * 0.7, sy - n * 0.15, sx + n * 0.25, sy - n * 1.2, 0.9 * S, [1.5, 0, 2.8][q3] * S), WH, { over: [M], sep: false }); if (q3 === 2) st(ell(sx - n * 0.08, sy - n * 1.3, 4 * S, 3.4 * S), M); }
    else if (tier === 'loewe') { st(bez(sx - 1 * u, sy, sx + 9 * S, sy + 6 * S, sx + 10 * S, sy - 6 * S, 1.2 * S, 0.9 * S), M); st(leaf(sx + 10 * S, sy - 4 * S, -1.4, 8 * S, 3 * S), X); }
    else if (tier === 'katze' || tier === 'tiger') { const n = sl * (tier === 'tiger' ? 0.95 : 1.1) * [0.8, 1, 1.15][q3], hoch = sitzt ? 0.2 : 1; st(cat(bez(sx - 1 * u, sy, sx + n * 0.75, sy + n * 0.45, sx + n * 0.8, sy - n * 0.35 * hoch, 1.5 * S, 1.3 * S), bez(sx + n * 0.8, sy - n * 0.35 * hoch, sx + n * 0.82, sy - n * (0.85 * hoch), sx + n * 0.45, sy - n * 0.85 * hoch, 1.3 * S, 1.1 * S)), M); st(ell(sx + n * 0.45, sy - n * 0.85 * hoch, 1.7 * S, 1.6 * S), A); if (c.name === 'Finsterfell' || c.name === 'Samtpfot') for (let i = 0; i < 3; i++) st(bez(sx + n * 0.55, sy - n * 0.7 * hoch, sx + n * (0.9 + i * 0.12), sy - n * (0.9 * hoch + i * 0.05), sx + n * (0.75 + i * 0.2), sy - n * (1.25 * hoch - i * 0.22), 1.4 * S, 0.5), A, { under: true }); }
    else if (tier === 'widder') st(ell(sx + 1 * u, sy + 2 * u, 3.2 * S, 3 * S), L);
    else if (tier === 'hirsch' || tier === 'ziege') st(leaf(sx - 2 * u, sy, gangN === 'stolz' ? -1.0 : -0.4, 6.5 * S, 2 * S), L);
    else if (tier === 'schwein') tail('ringel', sx - 1 * u, sy, 6.5 * S, 1);
    else if (tier === 'elefant' || tier === 'nashorn') { st(bez(sx - 1 * u, sy, sx + 4 * S, sy + 2 * S, sx + 3.5 * S, sy + 8 * S, 1 * S, 0.7 * S), M); st(ell(sx + 3.5 * S, sy + 8.5 * S, 1.4 * S, 2 * S), A); }
    else tail(tier === 'luchs' || tier === 'baer' ? 'stummel' : schweif, sx - 1 * u, sy, sl * 0.95, 1);
    // ---- ferne Beine, Rumpf, nahe Beine
    const vf = bru[0] - rb * 0.05, hf = hin[0] + rh * 0.05;
    if (sitzt) {
      bein(false, true, bru[0] - 3 * u, bru[1] + rb * 0.3, bru[0] - 4.5 * u, 0);
      st(bez(hin[0], hin[1], hin[0] - 1 * u, (hin[1] + bru[1]) / 2, bru[0], bru[1], rh * 1.02, rb * 0.86), M);
      if (!B) st(bez(bru[0] - rb * 0.55, bru[1] - rb * 0.1, bru[0] - rb * 0.6, bru[1] + rb * 0.8, bru[0] + 0.5 * u, gy - rh * 0.7, rb * 0.42, rb * 0.36), L, { over: [M], sep: false });
      st(ell(hin[0] + rh * 0.12, gy - rh * 0.72, rh * 0.86, rh * 0.72), M); st(ell(hin[0] - rh * 0.5, gy - 1.6 * Z, lw * 2, 1.7 * Z), socke);
      bein(true, true, bru[0] + 1.5 * u, bru[1] + rb * 0.4, bru[0] + 0.5 * u, 0);
    } else if (liegt) {
      st(ell(bru[0] - rb * 1.0, gy - 1.9 * Z, 6 * S, 1.9 * Z), M, { flat: 2 });
      st(bez(hin[0], hin[1], (hin[0] + bru[0]) / 2, hin[1] - 0.5 * u, bru[0], bru[1], rh * 0.95, rb), M);
      if (!B) st(ell((hin[0] + bru[0]) / 2, gy - 1.2 * Z, l * 0.75, 1.9 * Z), L, { over: [M], sep: false, flat: 2 });
      st(ell(hin[0] - 0.5 * u, gy - rh * 0.62, rh * 0.85, rh * 0.62), M); st(ell(hin[0] - rh * 0.9, gy - 1.6 * Z, lw * 1.9, 1.7 * Z), socke);
      st(cat(ell(bru[0] - rb * 0.1, gy - rb * 0.5, lw * 1.5, rb * 0.5), ell(bru[0] - rb * 0.85, gy - 1.9 * Z, 6.5 * S, 2 * Z)), M); if (a.huf) st(ell(bru[0] - rb * 0.85 - 5.6 * S, gy - 1.6 * Z, 1.6 * S, 1.7 * Z), BK, { flat: 1 });
    } else {
      bein(false, true, vf - 1.5 * u, bru[1] + rb * 0.35, vf - 1.5 * u + g.f[1][0] * u, g.f[1][1]); bein(false, false, hf + 1.5 * u, hin[1] + rh * 0.25, hf + 1 * u + g.f[3][0] * u, g.f[3][1]);
      st(bez(hin[0], hin[1], (hin[0] + bru[0]) / 2, (hin[1] + bru[1]) / 2 + (tier === 'wolf' || tier === 'fuchs' || tier === 'katze' ? -1.2 : 0.8) * u, bru[0], bru[1], rh, rb), M);
      if (!B) st(bez(hin[0] - rh * 0.2, hin[1] + rh * 0.86, (hin[0] + bru[0]) / 2, (hin[1] + bru[1]) / 2 + d * 0.88, bru[0] - rb * 0.3, bru[1] + rb * 0.72, d * 0.2, d * 0.42), L, { over: [M], sep: false, flat: 0 });
    }
    // ---- Fellzeichnung auf dem Rumpf
    const ruecken = (t) => [hin[0] + (bru[0] - hin[0]) * t, hin[1] + (bru[1] - hin[1]) * t, rh + (rb - rh) * t];
    if (fein) {
      if (tier === 'tiger') for (let i = 0; i < 5; i++) { const [x, y, r] = ruecken(-0.15 + i * 0.27); st(poly([x - 1.3 * u, y - r - 1, x + 1.5 * u, y - r - 1, x + 0.6 * u, y - r * 0.1 + (i % 2) * r * 0.35]), A, { over: [M], keepSh: true }); }
      if (tier === 'stinktier') st(bez(hin[0] + rh, hin[1] - rh * 0.5, (hin[0] + bru[0]) / 2, hin[1] - rh * 1.15, bru[0] - rb * 0.6, bru[1] - rb * 0.6, 2 * S, 1.6 * S), WH, { over: [M], sep: false, flat: 0 });
      if (tier === 'hirsch') { const rr = mulberry(c.fseed ^ 9), n = q3 ? 7 : 9; for (let i = 0; i < n; i++) { const [x, y, r] = ruecken(-0.1 + i / n * 0.95); st(ell(x, y - r * (0.15 + rr() * 0.5), 1.1 * S, 1.0 * S), T('traum') ? X : L, { over: [M], sep: false, flat: 1 }); } }
      if (tier === 'hund') st(ell(...ruecken(0.35).slice(0, 1), hin[1] - rh * 0.35, l * 0.42, rh * 0.6), A, { over: [M], keepSh: true });
      if (tier === 'nashorn' && !sitzt) for (const t of [0.18, 0.78]) { const [x, y, r] = ruecken(t); st(bez(x, y - r, x + 2.2 * u, y, x - 0.5 * u, y + r * 0.8, 0.4, 0.4), M, { over: [M], sep: false, flat: 5 }); }
      if (tier === 'luchs') { const rr = mulberry(c.fseed ^ 3); for (let i = 0; i < 9; i++) { const [x, y, r] = ruecken(-0.1 + i / 9); st(ell(x, y - r * (0.1 + rr() * 0.6), 1.2 * S, 0.9 * S), A, { over: [M], keepSh: true }); } }
      if (tier === 'marder') st(bez(bru[0] - rb * 0.7, bru[1], bru[0] - rb * 0.6, bru[1] + rb * 0.6, bru[0], bru[1] + rb * 0.8, 2 * S, 1.6 * S), L, { over: [M], sep: false });
    }
    if (tier === 'widder') { const rr = mulberry(c.fseed ^ 5); for (let i = 0; i < 13; i++) { const [x, y, r] = ruecken(-0.12 + (i % 7) * 0.19), v = (i < 7 ? -0.6 : 0.02) + rr() * 0.22; st(ell(x + (i < 7 ? 0 : 2 * u) + rr() * 2 * u, y + r * v, (3.4 + rr() * 2) * S, (3.1 + rr() * 1.2) * S), L); } }
    if (!sitzt && !liegt) { bein(true, false, hf - 1.5 * u, hin[1] + rh * 0.35, hf - 1.5 * u + g.f[2][0] * u, g.f[2][1]); bein(true, true, vf + 2 * u, bru[1] + rb * 0.4, vf + 2 * u + g.f[0][0] * u, g.f[0][1]); }
    body = { x0: bru[0] - rb, x1: hin[0] + rh, y0: Math.min(bru[1] - rb, hin[1] - rh), y1: gy };
    // ---- Hals und Kopf
    const ga = sitzt || liegt ? { o: gangN === 'heul' ? [3.5, 2, 0.72] : [0.5, liegt ? 2.5 : 1.5, 0] } : g, W = ga.o[2], hx = bru[0] - R * 0.62 - 1.5 * u + ga.o[0] * u, hy = bru[1] - R * 0.68 - (a.h * beinK + ga.o[1]) * u, cw = Math.cos(W), sw = Math.sin(W);
    st(bez(bru[0] - 0.5 * u, bru[1], (bru[0] + hx) / 2 + 1.5 * u, (bru[1] + hy) / 2, hx + R * 0.25, hy + R * 0.25, rb * 0.78, tier === 'hirsch' || tier === 'ziege' ? R * 0.5 : R * 0.72), M);
    if (!B && (tier === 'wolf' || tier === 'fuchs' || tier === 'hirsch')) st(bez(hx + R * 0.05, hy + R * 0.75, bru[0] - rb * 0.6, (bru[1] + hy) / 2 + 1 * u, bru[0] - rb * 0.6, bru[1] + rb * 0.4, R * 0.42, rb * 0.36), L, { over: [M], sep: false });
    neck = { x: (hx + bru[0]) / 2, y: (hy + R * 0.7 + bru[1]) / 2, w: R * 0.6 };
    const q = (a1, b1) => [hx + (a1 * cw - b1 * sw) * R, hy + (-a1 * sw * -1 + b1 * cw) * R];                  // Kopfkoordinaten: links ist vorn
    const pg = (...v) => { const o = []; for (let i = 0; i < v.length; i += 2) o.push(...q(v[i], v[i + 1])); return poly(o); };
    const e = (a1, b1, ra, rb1) => { const v = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; v.push(a1 + Math.cos(t) * ra, b1 + Math.sin(t) * rb1); } return pg(...v); };
    const bz = (a0, b0, a1, b1, a2, b2, r0, r1) => bez(...q(a0, b0), ...q(a1, b1), ...q(a2, b2), r0 * R, r1 * R);
    const innen = { over: [M], sep: false, flat: 0 }, det = fein && !B;
    const hinten = [];                                                                       // Rueckansicht: Ohren und Maehne liegen vor dem Kopf
    const ohrSpitz = (a1, b1, len, br, neig, spitze) => { if (B && !hinten.zu) hinten.push(() => ohrSpitz(a1 * 0.9, b1 + 0.3, len, br * 1.1, neig, spitze)); st(pg(a1 - br, b1 + 0.2, a1 + br, b1 + 0.22, a1 + neig, b1 - len), M, hinten.zu ? { sep: false } : undefined); if (det) st(pg(a1 - br * 0.5, b1 + 0.1, a1 + br * 0.5, b1 + 0.1, a1 + neig * 0.9, b1 - len * 0.72), PK, { over: [M], sep: false, flat: 0 }); if (spitze) st(pg(a1 + neig - br * 0.45, b1 - len * 0.55, a1 + neig + br * 0.45, b1 - len * 0.55, a1 + neig * 1.02, b1 - len * 1.04), A, { over: [M, PK], sep: false }); };
    const ohrRund = (a1, b1, r) => { if (B && !hinten.zu) hinten.push(() => ohrRund(a1 * 0.92, b1 + 0.22, r)); st(e(a1, b1, r, r), M); if (det) st(e(a1, b1 + r * 0.12, r * 0.52, r * 0.52), PK, { over: [M], sep: false, flat: 0 }); };
    const nas = (a1, b1, ra, rb1, m) => { if (B) return; st(e(a1, b1, ra, rb1), m || BK, { sep: false, flat: 1 }); if (fein) P.set1(...q(a1 - ra * 0.3, b1 - rb1 * 0.4), WH, 2); };
    // Maul unter der Nase: a1,b1 Mitte, w Breite. Freundlich lacht es, wild zeigt es Zaehne
    const maul = (a1, b1, w) => {
      if (!det) return; const li = (x0, y0, x1, y1) => st(lineC(...q(x0, y0), ...q(x1, y1), 0), BK, { over: [M, L, A], sep: false, flat: 1 });
      if (freund) { st(pg(a1 - w, b1, a1 + w * 1.1, b1 - 0.04, a1 + w * 0.7, b1 + w * 0.72, a1 - w * 0.5, b1 + w * 0.76), BK, { sep: false, flat: 1 }); st(e(a1 + w * 0.05, b1 + w * 0.5, w * 0.45, w * 0.24), PK, { over: [BK], sep: false, flat: 0 }); }
      else { li(a1 - w, b1 + 0.02, a1 - w * 0.3, b1 + 0.09); li(a1 - w * 0.3, b1 + 0.09, a1 + w, b1 - 0.05); if (wild || tier === 'tiger') for (const z of [-0.65, 0.45]) st(pg(a1 + w * z - 0.07, b1 + 0.05, a1 + w * z + 0.07, b1 + 0.05, a1 + w * z, b1 + 0.26), WH, { sep: false, flat: 0 }); }
    };
    // Maehnen hinter dem Kopf
    const maehne = (kl) => { const m1 = c.t1 === 'glut' ? E : c.t1 === 'licht' ? X : A, m2 = c.t1 === 'glut' ? X : c.t1 === 'licht' ? E : A; for (const [n, len, m, br] of [[15, 1.05, m1, 0.3], [12, 0.72, m2, 0.24]]) for (let i = 0; i < n; i++) { const t = -2.75 + i * 4.5 / (n - 1), p0 = q(0.12 + Math.cos(t) * 0.55 * kl, 0.05 + Math.sin(t) * 0.55 * kl); st(leaf(p0[0], p0[1], t + W * 0.8, R * (0.45 + len) * (i % 2 ? 1 : 0.88) * (0.5 + kl * 0.5), R * br), m, { sep: true }); } };
    if (has('maehne')) maehne(1);
    let ex = 0.4, fxA = -0.12, fyA = -0.08, gAuge = 1;
    if (tier === 'katze' || tier === 'luchs') {
      const schlank = c.name === 'Wachkatz' || c.name === 'Sphinxa', lu = tier === 'luchs' || c.name === 'Schnurr' || c.name === 'Samtpfot', len = schlank ? 1.05 : 0.78;
      ohrSpitz(-0.52, -0.6, len, 0.34, -0.22); ohrSpitz(0.55, -0.58, len, 0.38, 0.24);
      if (lu) for (const d1 of [-1, 1]) st(bz(0.02 + d1 * 0.74, -0.55 - len * 0.85, 0.02 + d1 * 0.8, -1.65, 0.02 + d1 * 0.98, -1.8, 0.09, 0.02), A);
      if (tier === 'luchs') st(pg(0.5, 0, 1.28, 0.42, 0.98, 0.62, 1.12, 0.95, 0.72, 0.9, 0.2, 0.7), L); if (tier === 'luchs') st(pg(-0.6, 0.1, -1.12, 0.55, -0.85, 0.66, -0.85, 0.98, -0.45, 0.8), L);
      st(cat(e(0, -0.08, schlank ? 0.92 : 1.02, 0.84), e(-0.42, 0.32, 0.5, 0.42), e(0.42, 0.32, schlank ? 0.4 : 0.52, 0.42)), M);
      if (!B) { st(cat(e(-0.44, 0.46, 0.28, 0.22), e(-0.06, 0.46, 0.3, 0.23), e(-0.25, 0.64, 0.2, 0.14)), L, innen); nas(-0.26, 0.28, 0.13, 0.09, det ? PK : BK); }
      if (det) { for (const v of [0.42, 0.56]) { st(lineC(...q(0.34, v), ...q(1.12, v - 0.1 + (v - 0.42) * 1.6), 0), WH, { flat: 2, sep: false }); st(lineC(...q(-0.72, v), ...q(-1.3, v - 0.06 + (v - 0.42) * 1.6), 0), WH, { flat: 2, sep: false }); } for (const z of [-0.2, 0, 0.2]) st(pg(z - 0.05, -0.9, z + 0.07, -0.9, z * 0.7, -0.5), A, { over: [M], keepSh: true }); }
      maul(-0.24, 0.52, 0.2);
      if (ohr === 'horn') { const n = [0.45, 0.95, 1.35][q3]; for (const d1 of [-1, 1]) st(bz(d1 * 0.28, -0.7, d1 * 0.55, -0.9 - n * 0.7, d1 * (0.5 + n * 0.45) + 0.1, -0.85 - n, 0.15, 0.04), WH); }
      if (schlank && q3 === 2 && det) { st(pg(-0.95, -0.55, 0.95, -0.55, 0.88, -0.72, -0.88, -0.72), X, { over: [M, A], sep: false, flat: 1 }); st(e(-0.12, -0.7, 0.16, 0.2), E, { sep: true, flat: 1 }); }
      fyA = -0.06; gAuge = 1.08;
    } else if (tier === 'tiger' || tier === 'loewe') {
      ohrRund(-0.68, -0.72, 0.3); ohrRund(0.7, -0.7, 0.32);
      if (tier === 'tiger' && q3) { st(pg(0.45, 0.05, 1.05 + gross * 0.28, 0.35, 0.95, 0.55, 1.05 + gross * 0.2, 0.92, 0.6, 1.0, 0.1, 0.8), L); st(pg(-0.6, 0.15, -1.0 - gross * 0.22, 0.5, -0.86, 0.66, -0.88 - gross * 0.15, 0.98, -0.4, 0.9), L); }
      st(cat(e(0, 0, 1.06, 0.92), e(-0.2, 0.42, 0.78, 0.5)), M);
      if (!B) { st(cat(e(-0.52, 0.5, 0.34, 0.28), e(-0.06, 0.5, 0.36, 0.29), e(-0.28, 0.76, 0.28, 0.18)), L, innen); st(pg(-0.42, -0.1, -0.14, -0.1, -0.08, 0.26, -0.48, 0.26), L, { over: [M], sep: false, flat: 2 }); nas(-0.28, 0.27, 0.2, 0.12, BK); }
      if (det && tier === 'tiger') { for (const z of [-0.34, 0, 0.34]) st(pg(z - 0.08, -1, z + 0.09, -1, z * 0.75, -0.5), A, { over: [M], keepSh: true }); for (const v of [0.02, 0.3]) { st(pg(1.12, v - 0.08, 1.12, v + 0.1, 0.62, v + 0.08), A, { over: [M], keepSh: true }); st(pg(-1.12, v - 0.08, -1.12, v + 0.1, -0.8, v + 0.08), A, { over: [M], keepSh: true }); } }
      maul(-0.28, 0.58, 0.26); ex = 0.45; fxA = -0.2; fyA = -0.14;
    } else if (tier === 'wolf' || tier === 'fuchs' || tier === 'hund') {
      const ml = [0.72, 0.92, 1.05][q3], heult = W > 0.5, fu = tier === 'fuchs', hu = tier === 'hund';
      if (hu) st(bz(-0.55, -0.62, -0.98, -0.5, -0.86, 0.1, 0.16, 0.24), A, { flat: 2 });
      else { const lo = fu ? (c.name === 'Fuchsfunk' || c.name === 'Glutrute' ? 1.25 : 0.95) : 0.82; ohrSpitz(-0.42, -0.58, lo, fu ? 0.34 : 0.28, -0.2, fu); ohrSpitz(0.52, -0.56, lo, fu ? 0.42 : 0.34, 0.28, fu); }
      // Backenfell
      if (!hu) { st(pg(0.35, -0.2, fu ? 1.35 : 1.2 + gross * 0.15, 0.4, 0.9, 0.5, fu ? 1.05 : 1.12 + gross * 0.1, 0.92, 0.45, 0.98, -0.1, 0.8), fu ? L : M); if (!fu && !B) st(pg(0.5, 0.5, 1.0, 0.56, 1.05, 0.88, 0.45, 0.94, 0, 0.8), L, { over: [M], sep: false, flat: 0 }); }
      st(e(0.02, -0.06, fu ? 0.98 : 0.94, 0.84), M);
      // Schnauze
      const vorn = -0.42 - ml, sp = fu ? 0.13 : hu ? 0.33 : 0.22, my = fu ? 0.5 : 0.36;
      st(cat(pg(-0.1, -0.12, vorn + 0.12, my - sp, vorn, my, vorn + 0.05, my + sp, -0.35, 0.78, 0.35, 0.74), e(vorn + sp * 0.9, my, sp, sp)), M, { cx: q(-0.5, 0.3)[0], cy: q(-0.5, 0.3)[1], rx: R * 0.95, ry: R * 0.62 });
      if (!B) { st(pg(vorn - 0.1, my + 0.03, -0.45, my + 0.0, 0.25, 0.45, 0.5, 0.95, -0.4, 0.95, vorn, my + sp + 0.1), L, innen); nas(vorn + 0.02, my - sp * 0.55, hu ? 0.2 : 0.15, hu ? 0.15 : 0.11); }
      if (heult) { if (!B) { st(e(vorn + 0.36, my + sp + 0.12, 0.3, 0.17), BK, { flat: 1 }); st(e(vorn + 0.4, my + sp + 0.17, 0.18, 0.08), PK, { over: [BK], sep: false, flat: 0 }); } }
      else maul(vorn + 0.42, my + sp * 0.62, hu ? 0.28 : 0.24);
      if (hu && det && freund) st(pg(vorn + 0.32, my + 0.4, vorn + 0.58, my + 0.4, vorn + 0.56, my + 0.8, vorn + 0.36, my + 0.8), PK, { flat: 0 });
      if (hu) st(bz(0.5, -0.66, 1.12, -0.55, 0.92, 0.42, 0.18, 0.28), A);
      if (det && !hu) for (const d1 of [-0.42, 0.3]) st(e(d1 - 0.02, -0.46, 0.13, 0.08), L, { over: [M], sep: false, flat: 1 });
      if (det && tier === 'wolf') st(pg(-0.18, -0.95, 0.1, -0.95, -0.2, -0.2), A, { over: [M], keepSh: true });
      ex = fu ? 0.38 : 0.36; fxA = -0.12; fyA = -0.12;
      if (c.name === 'Spürtreu' && det) { const n = neck; st(rect(n.x - n.w, n.y + 1 * u, n.w * 2.2, Math.max(2, 1.8 * S)), X, { over: [M, L, A], sep: false }); }
    } else if (tier === 'marder' || tier === 'stinktier') {
      const ml = 0.85; ohrRund(-0.55, -0.58, 0.24); ohrRund(0.62, -0.56, 0.27);
      st(e(0.02, -0.02, 1.0, 0.76), M); st(cat(pg(-0.2, -0.2, -0.45 - ml, 0.3, -0.42 - ml, 0.48, -0.2, 0.72), e(-0.38 - ml, 0.38, 0.13, 0.12)), M);
      if (!B) { if (tier === 'marder') { st(pg(-1.0, 0.3, -0.4, 0.45, 0.9, 0.35, 0.6, 0.9, -0.5, 0.8), L, innen); if (det) st(pg(-0.95, -0.02, 0.6, -0.4, 0.75, 0.05, -0.75, 0.28), A, { over: [M], keepSh: true }); } else { st(pg(-0.22, -0.95, 0.12, -0.95, -0.5, 0.2, -1.0, 0.32, -0.72, 0.08), WH, { over: [M], sep: false, flat: 0 }); st(pg(-1.1, 0.45, -0.4, 0.5, 0.2, 0.75, -0.4, 0.8), L, innen); } nas(-0.48 - ml, 0.32, 0.13, 0.11); }
      maul(-0.85, 0.5, 0.2); ex = 0.4; fyA = -0.06; gAuge = 1.05;
      if (T('funke')) for (const b1 of [0.15, 0.42]) st(pg(0.8, b1, 1.5, b1 - 0.2, 1.05, b1 + 0.2), X, { flat: 1 });
    } else if (tier === 'baer') {
      ohrRund(-0.7, -0.74, 0.3); ohrRund(0.72, -0.72, 0.32); st(cat(e(0, 0, 1.06, 0.96), e(0.1, 0.35, 0.98, 0.62)), M); st(e(-0.42, 0.36, 0.56, 0.44), M);
      if (!B) { st(e(-0.48, 0.4, 0.44, 0.36), L, innen); st(e(-0.42, 0.72, 0.36, 0.38), BK, { flat: 1 }); st(e(-0.4, 0.9, 0.24, 0.18), PK, { over: [BK], sep: false, flat: 0 }); if (det) for (const z of [-0.62, -0.24]) st(pg(z - 0.07, 0.42, z + 0.07, 0.42, z, 0.62), WH, { sep: false, flat: 0 }); nas(-0.56, 0.16, 0.2, 0.13); }
      ex = 0.42; fxA = -0.16; fyA = -0.22;
    } else if (tier === 'widder' || tier === 'ziege') {
      const wi = tier === 'widder'; st(leaf(...q(-0.5, -0.1), Math.PI + 0.15 + W, R * 0.75, R * 0.2), M, { flat: 2 });
      if (!wi) { const n = [0.5, 1.3, 2.15][q3]; for (const [x0, o] of [[-0.3, { flat: 2 }], [0.12, undefined]]) { st(bz(x0, -0.6, x0 + 0.1 + n * 0.1, -0.7 - n * 0.75, x0 + 0.25 + n * 0.62, -0.7 - n * 0.82, 0.17 + gross * 0.08, 0.05), WH, o); if (det && q3) for (let i = 1; i < 4 + q3; i++) { const t = i / (5 + q3), v = 1 - t, xx = v * v * x0 + 2 * v * t * (x0 + 0.1 + n * 0.1) + t * t * (x0 + 0.25 + n * 0.62), yy = v * v * -0.6 + 2 * v * t * (-0.7 - n * 0.75) + t * t * (-0.7 - n * 0.82); st(lineC(...q(xx - 0.14, yy - 0.02), ...q(xx + 0.12, yy + 0.08), 0), WH, { over: [WH], sep: false, flat: 5 }); } } }
      st(cat(e(0.06, -0.12, wi ? 0.86 : 0.8, 0.82), pg(-0.6, -0.3, 0.62, -0.1, 0.15, 0.9, -0.78, 0.86, -0.92, 0.5), e(-0.42, 0.6, 0.46, 0.36)), M);
      if (!B) { st(e(-0.48, 0.68, 0.38, 0.26), L, innen); if (det) { P.set(...q(-0.68, 0.56), BK, 1); P.set(...q(-0.4, 0.58), BK, 1); } }
      maul(-0.5, 0.76, 0.18);
      st(leaf(...q(0.62, -0.05), 0.35 + W, R * 0.85, R * 0.22), wi ? M : A);
      if (has('bart') && !B) st(pg(-0.62, 0.9, -0.12, 0.9, -0.3, 1.3 + gross * 0.4), L);
      if (wi) { for (const [x1, y1, r1] of [[-0.42, -0.72, 0.3], [-0.05, -0.88, 0.36], [0.36, -0.74, 0.34], [0.0, -0.6, 0.3]]) st(e(x1, y1, r1, r1), L);
        const sp = (x0, y0, r0, um, d0, o) => { const pts = []; const n = Math.ceil(um * 34); for (let i = 0; i <= n; i++) { const t = i / n, w = -2.2 + t * um * Math.PI * 2, r = r0 * (1 - t * 0.55), rr = Math.max(0.8, d0 * (1 - t * 0.7) * R); const m0 = q(x0 + Math.cos(w) * r, y0 + Math.sin(w) * r); pts.push(...ell(m0[0], m0[1], rr, rr)); } st(pts, WH, o); if (det && q3) for (let i = 0; i < 7; i++) { const t = i / 8, w = -2.2 + t * um * Math.PI * 2, r = r0 * (1 - t * 0.55), k = d0 * (1 - t * 0.7); st(lineC(...q(x0 + Math.cos(w) * (r - k), y0 + Math.sin(w) * (r - k)), ...q(x0 + Math.cos(w) * (r + k), y0 + Math.sin(w) * (r + k)), 0), WH, { over: [WH], sep: false, flat: 5 }); } };
        if (q3 === 0) for (const x1 of [-0.5, 0.55]) st(e(x1, -0.62, 0.16, 0.2), WH); else { sp(-0.82, -0.2, 0.36, 0.7, 0.2, { flat: 2, under: true }); sp(0.72, -0.12, 0.55, 1.15, 0.27); } }
      ex = 0.36; fxA = -0.14; fyA = -0.06; gAuge = 1.05;
    } else if (tier === 'schwein') {
      st(pg(-0.75, -0.55, -0.25, -0.75, -0.85, -1.2), M, { flat: 2 }); st(cat(e(0.05, 0, 0.98, 0.9), e(-0.45, 0.28, 0.72, 0.52)), M);
      if (!B) { st(e(-1.08, 0.24, 0.24, 0.36), PK, { flat: 0 }); if (fein) for (const b1 of [0.12, 0.36]) st(e(-1.12, b1, 0.06, 0.09), PK, { over: [PK], sep: false, flat: 3 }); }
      maul(-0.72, 0.6, 0.24); st(pg(0.05, -0.72, 0.72, -0.6, 0.98, -1.05, 0.55, -1.2), M); st(pg(0.55, -1.22, 1.0, -1.08, 0.98, -0.55, 0.66, -0.72), A);
      if (has('hauer')) { st(bz(-0.68, 0.62, -1.15, 0.7, -1.02, 0.12, 0.13, 0.03), WH); st(bz(-0.3, 0.68, -0.62, 0.95, -0.7, 0.35, 0.13, 0.03), WH); if (det) st(pg(-0.6, -0.95, 0.4, -1.05, 0.3, -0.68, -0.4, -0.62), A, { over: [M], sep: false }); }
      ex = 0.38; fxA = -0.22; fyA = -0.18;
    } else if (tier === 'hirsch') {
      const n = c.name === 'Moorgeweih' ? 2.6 : [0.35, 1.4, 2.2][q3], zack = (x0, dr, o) => { const p = [[x0, -0.6], [x0 + dr * n * 0.35, -0.7 - n * 0.35], [x0 + dr * n * 0.55, -0.7 - n]]; st(bz(p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1], 0.13, 0.07), WH, o); if (n > 1) { for (const [t, l1, w1] of [[0.3, 0.42, -0.9], [0.55, 0.45, 0.8], [0.72, 0.4, -0.7]]) { const v = 1 - t, xx = v * v * p[0][0] + 2 * v * t * p[1][0] + t * t * p[2][0], yy = v * v * p[0][1] + 2 * v * t * p[1][1] + t * t * p[2][1]; st(bz(xx, yy, xx + dr * w1 * -l1 * n * 0.2, yy - 0.1, xx + dr * w1 * -l1 * n * 0.45, yy - l1 * n * 0.5, 0.08, 0.04), WH, o); if (!opt.mini && T('ranke')) { const z = q(xx + dr * w1 * -l1 * n * 0.45, yy - l1 * n * 0.5); if (c.name === 'Moorgeweih') st(ell(z[0], z[1], 1.3 * S, 1.3 * S), X, { flat: 1 }); else st(leaf(z[0], z[1], -Math.PI / 2 + dr * w1 * 0.6, 4 * S, 1.3 * S), M, { under: true }); } } } };
      zack(-0.28, -1, { flat: 2 }); zack(0.26, 1);
      st(leaf(...q(-0.45, -0.42), Math.PI + 0.45 + W, R * 1.0, R * 0.27), M, { flat: 2 });
      st(cat(e(0.05, -0.12, 0.8, 0.78), pg(-0.35, -0.55, -1.32, 0.3, -1.28, 0.68, 0.1, 0.72), e(-1.16, 0.48, 0.23, 0.22)), M);
      if (!B) { st(pg(-1.4, 0.48, -0.5, 0.48, 0.2, 0.62, 0, 0.85, -1.3, 0.8), L, innen); nas(-1.3, 0.36, 0.17, 0.13); }
      maul(-0.95, 0.6, 0.18); const o0 = q(0.55, -0.42); st(leaf(o0[0], o0[1], -0.4 + W, R * 1.15, R * 0.3), M); if (det) st(leaf(o0[0] + 1.5 * u, o0[1], -0.4 + W, R * 0.8, R * 0.15), PK, { over: [M], sep: false, flat: 0 });
      if (c.name === 'Moorgeweih' && fein) for (const [a0, b0, a2, b2] of [[-0.9, -2.2, 0.6, -2.0], [0.3, -1.5, 1.4, -2.6]]) st(bz(a0, b0, (a0 + a2) / 2, b0 + 0.8, a2, b2, 0.04, 0.04), BL, { flat: 0 });
      ex = 0.42; fxA = -0.08; fyA = -0.12; gAuge = 1.15;
    } else if (tier === 'elefant') {
      const og = [0.95, 1.1, 1.25][q3], heb = q3 !== 1;
      st(pg(-0.45, -0.6, -0.7 - og * 0.62, -0.85, -0.85 - og * 0.62, 0.05, -0.62, 0.62), M, { flat: 2 });
      st(e(-0.05, -0.05, 0.94, 0.98), M); if (q3 === 2) for (const [x1, r1] of [[-0.3, 0.3], [0.02, 0.38], [0.36, 0.3]]) st(e(x1, -0.95, r1, 0.32), A);
      st(pg(0.35, -0.72, 0.6 + og * 0.75, -1.0, 0.72 + og * 0.95, -0.35, 0.62 + og * 0.72, 0.5, 0.78, 1.02, 0.38, 0.55), M); if (det) st(pg(0.55, -0.5, 0.6 + og * 0.62, -0.72, 0.66 + og * 0.72, -0.28, 0.58 + og * 0.52, 0.32, 0.74, 0.7, 0.52, 0.4), PK, { over: [M], sep: false, flat: 0 });
      if (has('hauer')) st(bz(-0.62, 0.55, -1.1, 1.25, -1.75, 0.75, 0.15, 0.04), WH, { flat: 2 });
      const r2 = heb ? [-0.42, 0.3, -1.25, 1.25, -1.72, 0.1] : [-0.42, 0.3, -0.8, 1.4, -1.35, 1.35]; st(bz(...r2, 0.36, 0.19), M); if (heb) { st(bz(-1.72, 0.12, -1.8, -0.35, -1.5, -0.52, 0.19, 0.15), M); if (det && !q3) for (const [x1, y1] of [[-1.35, -0.95], [-1.7, -1.05], [-1.02, -0.75]]) st(e(x1, y1, 0.12, 0.15), X, { flat: 1 }); }
      if (det) for (let i = 1; i < 6; i++) { const t = i / 6.5, v = 1 - t, xx = v * v * r2[0] + 2 * v * t * r2[2] + t * t * r2[4], yy = v * v * r2[1] + 2 * v * t * r2[3] + t * t * r2[5], rr = 0.36 - 0.17 * t; st(lineC(...q(xx - rr * 0.8, yy + 0.02), ...q(xx + rr * 0.5, yy + 0.16), 0), M, { over: [M], sep: false, flat: 2 }); }
      if (has('hauer')) st(bz(-0.25, 0.62, -0.7, 1.55, -1.45, 1.15, 0.17, 0.04), WH);
      ex = 0.4; fxA = -0.22; fyA = -0.16;
    } else {                                            // Nashorn
      for (const x1 of [-0.2, 0.5]) { st(e(x1, -0.82, 0.2, 0.3), M); if (det) st(e(x1, -0.84, 0.09, 0.18), PK, { over: [M], sep: false, flat: 0 }); }
      st(cat(e(0.12, 0, 0.92, 0.82), pg(-0.2, -0.62, -1.15, 0.0, -1.28, 0.62, -0.95, 0.88, 0.2, 0.82), e(-0.95, 0.5, 0.4, 0.4)), M);
      if (!B) { st(pg(-1.4, 0.55, -0.5, 0.6, 0.3, 0.7, 0, 0.98, -1.2, 0.98), L, innen); if (det) P.set(...q(-1.08, 0.38), BK, 1); }
      const n = [0.45, 0, 1.35][q3]; st(bz(-0.98, 0.18, -1.35, -0.2 - n * 0.3, -1.2 - n * 0.12, -0.2 - n, 0.28, 0.04), WH); st(bz(-0.55, -0.3, -0.72, -0.5, -0.66, -0.48 - n * 0.5, 0.18, 0.04), WH);
      maul(-0.82, 0.72, 0.24); ex = 0.36; fxA = -0.1; fyA = -0.16; gAuge = 0.92;
    }
    if (T('glut') && !has('keinFeuer')) { const p0 = q(0.05, -0.72); flame(p0[0], p0[1], R * (0.55 + gross * 0.25)); }
    if (T('licht') && det && tier !== 'fuchs') st(e(-0.1, -0.62, 0.13, 0.13), X, { sep: false, flat: 1 });
    if (B) {
      hinten.zu = 1; const rund = ['katze', 'luchs', 'tiger', 'loewe', 'baer'].includes(tier);
      if (rund) { hinten.forEach(h => h()); if (tier === 'tiger') for (const b1 of [-0.45, -0.1, 0.25]) st(cat(pg(-0.75, b1, -0.15, b1 + 0.06, -0.15, b1 + 0.2), pg(0.75, b1, 0.15, b1 + 0.06, 0.15, b1 + 0.2)), A, { over: [M], keepSh: true }); if (tier === 'katze' || tier === 'luchs') for (const z of [-0.22, 0, 0.22]) st(pg(z - 0.07, -0.7, z + 0.07, -0.7, z * 1.2, 0.25), A, { over: [M], keepSh: true }); }
      if (has('maehne') && rund) { maehne(0.45); if (tier === 'loewe') st(e(0.1, 0, 0.42, 0.4), X); hinten.forEach(h => h()); }
      if (!rund && fein) { const p0 = q(-0.42, -0.1); auge2 = { x: p0[0], y: p0[1], hr: R }; }           // im Profil sieht man ein Auge
    }
    { const p0 = q(fxA, fyA); face = { x: p0[0], y: p0[1], hr: R, ex, noMouth: true, big: gAuge }; } head = { x: hx, y: hy, rx: R, ry: R * 0.9 };
    if (gangN === 'heul' || gangN === 'heulsteh') face.zu = true;                                            // wer heult, schliesst die Augen
  }
  function flame(x, y, s, o) {
    P.stamp(poly([x - s * 0.45, y, x - s * 0.55, y - s * 0.5, x - s * 0.2, y - s * 0.7, x - s * 0.05, y - s * 1.3, x + s * 0.3, y - s * 0.85, x + s * 0.55, y - s * 0.45, x + s * 0.4, y]), E, o);
    if (s > 4) P.stamp(poly([x - s * 0.2, y, x - s * 0.22, y - s * 0.35, x, y - s * 0.75, x + s * 0.22, y - s * 0.35, x + s * 0.18, y]), X, { over: [E], sep: false, flat: 1 });
  }
  function ears(kind, hx, hy, hrx, hry, s) {
    if (kind === 'none' || !kind) return;
    for (const d of [-1, 1]) {
      const x = hx + d * hrx * 0.6, y = hy - hry * 0.7;
      switch (kind) {
        case 'spitz': P.stamp(poly([x - d * s * 0.5, y + s * 0.5, x + d * s * 0.5, y + s * 0.35, x + d * s * 0.4, y - s * 0.85]), M); if (!B && s > 4) P.stamp(poly([x - d * s * 0.1, y + s * 0.35, x + d * s * 0.3, y + s * 0.25, x + d * s * 0.3, y - s * 0.4]), L, { over: [M], sep: false, flat: 0 }); break;
        case 'buschel': P.stamp(poly([x - d * s * 0.5, y + s * 0.5, x + d * s * 0.5, y + s * 0.35, x + d * s * 0.4, y - s * 0.85]), M); P.stamp(lineC(x + d * s * 0.4, y - s * 0.8, x + d * s * 0.6, y - s * 1.4, Math.max(0, 0.5 * S)), A, { flat: 2 }); break;
        case 'gross': P.stamp(poly([hx + d * hrx * 0.55, hy - hry * 0.55, hx + d * (hrx + s * 1.0), hy - hry * 0.75, hx + d * (hrx + s * 1.15), hy + hry * 0.05, hx + d * (hrx + s * 0.5), hy + hry * 0.5, hx + d * hrx * 0.7, hy + hry * 0.2]), M); if (!B && s > 4) P.stamp(poly([hx + d * hrx * 0.85, hy - hry * 0.4, hx + d * (hrx + s * 0.8), hy - hry * 0.5, hx + d * (hrx + s * 0.85), hy, hx + d * (hrx + s * 0.4), hy + hry * 0.25]), L, { over: [M], sep: false, flat: 0 }); break;
        case 'knick': P.stamp(poly([x - d * s * 0.5, y + s * 0.5, x + d * s * 0.5, y + s * 0.35, x + d * s * 0.4, y - s * 0.7]), M); P.stamp(poly([x + d * s * 0.1, y - s * 0.45, x + d * s * 0.45, y - s * 0.75, x + d * s * 0.8, y - s * 0.2]), A); break;
        case 'rund': P.stamp(ell(x + d * s * 0.1, y - s * 0.15, s * 0.48, s * 0.48), M); if (!B && s > 4) P.stamp(ell(x + d * s * 0.1, y - s * 0.1, s * 0.24, s * 0.24), L, { over: [M], sep: false, flat: 0 }); break;
        case 'lang': P.stamp(ell(x + d * s * 0.12, y - s * 0.85, s * 0.28, s * 1.0), M); if (!B && s > 4) P.stamp(ell(x + d * s * 0.12, y - s * 0.8, s * 0.12, s * 0.7), L, { over: [M], sep: false, flat: 0 }); break;
        case 'schlapp': P.stamp(ell(hx + d * hrx * 1.0, hy + hry * 0.1, s * 0.3, s * 0.8), A); break;
        case 'feder': P.stamp(leaf(x, y + s * 0.2, -Math.PI / 2 + d * 0.5, s * 1.1, s * 0.25), A); P.stamp(leaf(x + d * s * 0.2, y + s * 0.3, -Math.PI / 2 + d * 0.95, s * 0.8, s * 0.2), A); break;
        case 'horn': P.stamp(poly([x - s * 0.25, y + s * 0.35, x + s * 0.25, y + s * 0.35, x + d * s * 0.5, y - s * 0.75]), WH); break;
        case 'geweih': P.stamp(cat(bez(x, y + s * 0.2, x + d * s * 0.3, y - s * 0.5, x + d * s * 0.8, y - s * 1.1, s * 0.12, s * 0.08), lineC(x + d * s * 0.3, y - s * 0.4, x + d * s * 0.9, y - s * 0.45, 0.5), lineC(x + d * s * 0.2, y - s * 0.2, x - d * s * 0.05, y - s * 0.9, 0.5)), WH, { flat: 2 }); break;
        case 'fuehler': P.stamp(bez(x - d * s * 0.2, y + s * 0.3, x + d * s * 0.1, y - s * 0.8, x + d * s * 0.7, y - s * 1.0, 0.5, 0.5), BK, { flat: 1 }); P.stamp(ell(x + d * s * 0.7, y - s * 1.0, Math.max(0.8, s * 0.14), Math.max(0.8, s * 0.14)), A); break;
        case 'blatt': P.stamp(leaf(x - d * s * 0.2, y + s * 0.3, -Math.PI / 2 + d * 0.65, s * 1.25, s * 0.38), E); break;
        case 'flamme': flame(x + d * s * 0.1, y + s * 0.4, s * 0.9); break;
        case 'flosse': P.stamp(poly([hx + d * hrx * 0.75, hy - hry * 0.5, hx + d * (hrx + s * 0.9), hy - hry * 0.6, hx + d * (hrx + s * 0.5), hy - hry * 0.1, hx + d * (hrx + s * 0.8), hy + hry * 0.25, hx + d * hrx * 0.8, hy + hry * 0.3]), A); break;
        case 'trichter': P.stamp(poly([x - d * s * 0.1, y + s * 0.4, x + d * s * 0.15, y + s * 0.4, x + d * s * 0.95, y - s * 0.3, x + d * s * 0.6, y - s * 1.0]), A); P.stamp(ell(x + d * s * 0.75, y - s * 0.6, s * 0.22, s * 0.3), BK, { over: [A], sep: false, flat: 1 }); break;
      }
    }
  }
  function tail(kind, x, y, s, d) {
    if (kind === 'none' || !kind) return;
    const tx = x + d * s * 0.95, ty = y - s * 0.75;
    const thin = () => P.stamp(bez(x, y, x + d * s * 0.9, y + s * 0.15, tx, ty, Math.max(0.8, s * 0.13), Math.max(0.6, s * 0.09)), M);
    switch (kind) {
      case 'duenn': thin(); P.stamp(ell(tx, ty, s * 0.15, s * 0.15), A); break;
      case 'busch': P.stamp(bez(x, y, x + d * s * 0.9, y + s * 0.2, tx, ty, s * 0.2, s * 0.36), M); P.stamp(ell(tx + d * s * 0.05, ty - s * 0.12, s * 0.26, s * 0.26), L, { sep: false }); break;
      case 'puschel': P.stamp(ell(x + d * s * 0.25, y, s * 0.3, s * 0.3), L); break;
      case 'ringel': P.stamp(cat(bez(x, y, x + d * s * 0.8, y + s * 0.2, x + d * s * 0.9, y - s * 0.5, s * 0.13, s * 0.12), bez(x + d * s * 0.9, y - s * 0.5, x + d * s * 0.95, y - s * 1.0, x + d * s * 0.5, y - s * 0.95, s * 0.12, s * 0.11), bez(x + d * s * 0.5, y - s * 0.95, x + d * s * 0.22, y - s * 0.9, x + d * s * 0.45, y - s * 0.6, s * 0.11, s * 0.09)), M); break;
      case 'quaste': thin(); P.stamp(leaf(tx, ty, -Math.PI / 2 + d * 0.4, s * 0.55, s * 0.2), A); break;
      case 'stummel': P.stamp(ell(x + d * s * 0.2, y - s * 0.05, s * 0.22, s * 0.18), M); break;
      case 'flamme': thin(); flame(tx, ty + s * 0.15, s * 0.75); break;
      case 'blatt': thin(); P.stamp(leaf(tx, ty, -Math.PI / 2 + d * 0.3, s * 0.8, s * 0.3), E); break;
      case 'flosse': P.stamp(bez(x, y, x + d * s * 0.8, y + s * 0.2, tx, ty + s * 0.2, s * 0.22, s * 0.12), M); P.stamp(poly([tx - d * s * 0.1, ty + s * 0.3, tx + d * s * 0.5, ty - s * 0.4, tx + d * s * 0.25, ty + s * 0.2, tx + d * s * 0.55, ty + s * 0.65]), A); break;
      case 'blitz': thin(); P.stamp(star(tx, ty, Math.max(2, s * 0.3), Math.max(1, s * 0.12), 4, 0), X, { flat: 1 }); break;
      case 'keule': P.stamp(bez(x, y, x + d * s * 0.9, y + s * 0.25, tx, ty + s * 0.2, s * 0.24, s * 0.16), M); P.stamp(ell(tx, ty + s * 0.1, s * 0.28, s * 0.28), A); break;
      case 'stachel': P.stamp(bez(x, y, x + d * s * 1.1, y - s * 0.1, x + d * s * 0.7, y - s * 1.1, s * 0.17, s * 0.1), M); P.stamp(poly([x + d * s * 0.85, y - s * 1.05, x + d * s * 0.55, y - s * 1.25, x + d * s * 0.25, y - s * 0.8]), X); break;
      case 'feder': for (let i = -1; i <= 1; i++) P.stamp(leaf(x, y, (d > 0 ? -0.5 : Math.PI + 0.5) + i * 0.4 * d, s * 0.95, s * 0.2), i ? A : M); break;
    }
  }
  function wings(kind, x, y, s) {
    for (const d of [-1, 1]) {
      const wx = x + d * 0;
      switch (kind) {
        case 'fleder': P.stamp(poly([wx, y, wx + d * s * 1.0, y - s * 0.95, wx + d * s * 1.2, y - s * 0.2, wx + d * s * 0.9, y + s * 0.0, wx + d * s * 0.82, y + s * 0.35, wx + d * s * 0.55, y + s * 0.15, wx + d * s * 0.4, y + s * 0.5, wx, y + s * 0.3]), A); P.stamp(lineC(wx + d * s * 0.15, y + s * 0.05, wx + d * s * 0.95, y - s * 0.85, 0.5), M, { over: [A], sep: false, flat: 2 }); break;
        case 'vogel': P.stamp(poly([wx, y - s * 0.1, wx + d * s * 0.85, y - s * 0.85, wx + d * s * 1.15, y - s * 0.4, wx + d * s * 1.0, y + s * 0.0, wx + d * s * 0.75, y + s * 0.3, wx + d * s * 0.45, y + s * 0.45, wx, y + s * 0.4]), A); P.stamp(poly([wx + d * s * 0.6, y - s * 0.1, wx + d * s * 1.12, y - s * 0.38, wx + d * s * 1.0, y + s * 0.0, wx + d * s * 0.75, y + s * 0.3, wx + d * s * 0.5, y + s * 0.42]), L, { over: [A], sep: false }); break;
        case 'insekt': P.stamp(ell(wx + d * s * 0.6, y - s * 0.4, s * 0.55, s * 0.28), WH, { flat: 2 }); P.stamp(ell(wx + d * s * 0.5, y + s * 0.1, s * 0.4, s * 0.2), WH, { flat: 0 }); break;
        case 'fee': P.stamp(ell(wx + d * s * 0.55, y - s * 0.4, s * 0.5, s * 0.42), A); P.stamp(ell(wx + d * s * 0.45, y + s * 0.25, s * 0.36, s * 0.3), A); P.stamp(ell(wx + d * s * 0.6, y - s * 0.4, s * 0.18, s * 0.16), X, { over: [A], sep: false, flat: 1 }); break;
      }
    }
  }
  function flecken(mats, n, sz) {
    const b = P.bounds(); if (b.x1 < 0) return; const rr = mulberry(c.fseed ^ 77);
    for (let i = 0; i < n; i++) { const x = lerp(b.x0, b.x1, rr()), y = lerp(b.y0, b.y1, rr()); P.stamp(ell(x, y, sz * (0.6 + rr() * 0.6), sz * (0.5 + rr() * 0.5)), mats[1], { over: [mats[0]], keepSh: true }); }
  }
  function streifen(x0, x1, y0, y1, n, mat) {
    for (let i = 0; i < n; i++) {
      const y = lerp(y0, y1, (i + 0.5) / n);
      for (const d of [-1, 1]) {
        let ex = null; for (let x = d < 0 ? Math.floor(x0) : Math.ceil(x1); d < 0 ? x <= cx : x >= cx; x -= d) { if (P.get(x, y) === M) { ex = x; break; } }
        if (ex === null) continue; const len = (x1 - x0) * 0.26;
        P.stamp(poly([ex, y - 1.3 * Z - 0.4, ex, y + 1.3 * Z + 0.4, ex - d * len, y + 0.3]), mat, { over: [M], keepSh: true });
      }
    }
  }
  function preHead(hx, hy, hrx, hry) {       // Dinge hinter dem Kopf
    if (has('maehne')) { for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.15 + i * Math.PI * 1.3 / 8; P.stamp(ell(hx + Math.cos(a) * hrx * 1.0, hy + Math.sin(a) * hry * 1.0, hrx * 0.36, hry * 0.36), A); } }
    if (has('kragen')) P.stamp(ell(hx, hy + hry * 0.85, hrx * 1.15, hry * 0.35), T('frost') ? WH : L);
    if (T('funke') && !opt.mini && ohr !== 'fuehler') for (const d of [-1, 1]) P.stamp(poly([hx + d * hrx * 0.8, hy - hry * 0.1, hx + d * (hrx + 3.5 * S), hy + hry * 0.25, hx + d * hrx * 0.8, hy + hry * 0.55]), M);
    ears(ohr, hx, hy, hrx, hry, Math.max(3 * Z, hrx * (0.62 + ev * 0.25)));
    if (T('ranke') && ohr !== 'blatt' && !has('keinSpross') && c.arche !== 'pflanze' && c.arche !== 'baum' && c.arche !== 'pilz') { P.stamp(leaf(hx, hy - hry * 0.85, -Math.PI / 2 - 0.6, hrx * 0.75, hrx * 0.22), E); P.stamp(leaf(hx, hy - hry * 0.85, -Math.PI / 2 + 0.6, hrx * 0.75, hrx * 0.22), E); }
    if (has('kamm') || (T('flut') && ev >= 0.5 && ohr !== 'flosse')) P.stamp(poly([hx - hrx * 0.3, hy - hry * 0.75, hx + hrx * 0.05, hy - hry * 1.55, hx + hrx * 0.4, hy - hry * 0.75]), A);
    if (T('glut') && ohr !== 'flamme' && schweif !== 'flamme' && !has('keinFeuer')) flame(hx, hy - hry * 0.75, hrx * 0.7);
  }
  function postHead(hx, hy, hrx, hry) {      // Dinge auf dem Kopf
    if (has('horn') || (T('moder') && ev >= 0.5 && ohr !== 'horn' && vi % 2 === 1)) P.stamp(poly([hx - hrx * 0.16, hy - hry * 0.78, hx + hrx * 0.16, hy - hry * 0.78, hx, hy - hry * 1.5]), has('horn') ? WH : X);
    if (has('band') || (c.t1 === 'kraft' && vi % 3 !== 2)) { const y = Math.round(hy - hry * 0.52); P.stamp(rect(hx - hrx - 1, y, hrx * 2 + 3, Math.max(1, Math.round(1.6 * S))), PK, { over: [M], sep: false, flat: 0 }); }
    if (!B && T('licht') && !opt.mini && !has('keinJuwel')) { P.stamp(ell(hx, hy - hry * 0.55, Math.max(1, 1.5 * S), Math.max(1, 1.5 * S)), X, { sep: false, flat: 1 }); }
    if (has('halo') || (T('licht') && ev >= 0.99 && vi % 2 === 0)) { const y = hy - hry - 3.5 * S; P.stamp(ell(hx, y, hrx * 0.6, 1.9 * S), X, { flat: 1 }); const inn = ell(hx, y, hrx * 0.6 - 1.6, Math.max(0.3, 1.9 * S - 1.5)); for (let i = 0; i < inn.length; i += 2) if (P.get(inn[i], inn[i + 1]) === X) { P.set(inn[i], inn[i + 1], 0, 0); } }
    if (has('stacheln') || (T('erz') && ev >= 0.5 && vi % 3 !== 1)) for (let i = -1; i <= 1; i++) P.stamp(poly([hx + i * hrx * 0.42 - 1.6 * S, hy - hry * 0.8 + Math.abs(i) * hry * 0.2, hx + i * hrx * 0.42 + 1.6 * S, hy - hry * 0.8 + Math.abs(i) * hry * 0.2, hx + i * hrx * 0.5, hy - hry * 1.35 + Math.abs(i) * hry * 0.25]), A);
    if (T('schall') && !opt.mini && vi % 3 === 0 && ohr !== 'trichter') { P.stamp(ell(hx + hrx * 0.9, hy - hry * 1.0, 1.6 * S, 1.3 * S), BK, { flat: 1 }); P.stamp(lineC(hx + hrx * 0.9 + 1.4 * S, hy - hry * 1.0, hx + hrx * 0.9 + 1.4 * S, hy - hry * 1.0 - 5 * S, 0), BK, { flat: 1 }); }
  }
  function muster() {
    if (zeich === 'socken') for (let y = Math.round(gy - 4.5 * S); y <= gy && y < G; y++) for (let x = 0; x < G; x++) if (P.mat[y * G + x] === M) P.mat[y * G + x] = L;
    if (zeich === 'halb' && body) { const ym = Math.round((body.y0 + body.y1) / 2 + (body.y1 - body.y0) * 0.12); for (let y = Math.max(0, ym); y < G; y++) for (let x = 0; x < G; x++) if (P.mat[y * G + x] === M) P.mat[y * G + x] = A; }
    if (zeich === 'ohrspitz' && head) { for (let y = 0; y < Math.round(head.y - head.ry * 1.08); y++) for (let x = 0; x < G; x++) if (P.mat[y * G + x] === M) P.mat[y * G + x] = A; }
    if (opt.mini) return;
    if (head) {
      const hx = head.x, hy = head.y;
      if (zeich === 'maske' && face) P.stamp(ell(face.x, face.y, face.hr * (face.single ? 0.5 : 0.95), face.hr * 0.32), A, { over: [M], keepSh: true });
      if (zeich === 'blesse') P.stamp(ell(hx, hy - head.ry * 0.45, head.rx * 0.2, head.ry * 0.55), L, { over: [M], keepSh: true });
      if (zeich === 'stirn') P.stamp(star(hx, hy - head.ry * 0.5, Math.max(2, head.rx * 0.3), Math.max(1, head.rx * 0.12), 4, 0), X, { over: [M], keepSh: true });
      if (zeich === 'kehle') P.stamp(ell(hx, hy + head.ry * 0.95, head.rx * 0.6, head.ry * 0.4), L, { over: [M], keepSh: true });
      if (zeich === 'wange' && face && !face.single) for (const d of [-1, 1]) P.stamp(ell(face.x + d * face.hr * 0.8, face.y + face.hr * 0.4, Math.max(1, face.hr * 0.17), Math.max(1, face.hr * 0.13)), X, { over: [M], keepSh: true });
    }
    if (zeich === 'sattel' && body) P.stamp(ell((body.x0 + body.x1) / 2, body.y0 + (body.y1 - body.y0) * 0.22, (body.x1 - body.x0) * 0.32, (body.y1 - body.y0) * 0.3), A, { over: [M], keepSh: true });
    if (c.arche === 'vier') { /* eigene Zeichnung */ } else if (!has('glatt') && (has('streifen') || zeich === 'streifen' || (T('funke') && vi % 3 === 2))) { const b = body || P.bounds(); streifen(b.x0, b.x1, b.y0 + (b.y1 - b.y0) * 0.15, b.y1 - (b.y1 - b.y0) * 0.2, 3, A); }
    else if (!has('glatt') && (has('flecken') || zeich === 'flecken' || (T('moder') && vi % 2 === 0))) flecken([M, T('moder') ? X : A], 5 + Math.round(ev * 3), 1.6 * S + 0.6);
    if (T('frost') && ev >= 0.4 && body) { for (const d of [-1, 1]) P.stamp(poly([cx + d * (body.x1 - body.x0) * 0.32, body.y0 + 2, cx + d * (body.x1 - body.x0) * 0.5 + d * 3 * S, body.y0 - 4 * S, cx + d * (body.x1 - body.x0) * 0.48, body.y0 + 5 * S]), X, { under: true }); }
  }

  // ---------- Reifezeichen: was eine Entwicklung sichtbar dazubringt, je Typ geformt ----------
  function zier(x, y, a, l, i) {
    const w = l * 0.24, co = Math.cos(a), si = Math.sin(a), pt = (u, v) => [x + co * u - si * v, y + si * u + co * v], p = (...q) => { const o = []; for (let k = 0; k < q.length; k += 2) o.push(...pt(q[k] * l, q[k + 1] * l)); return poly(o); }, u = { under: true };
    switch (c.t1) {
      case 'glut': P.stamp(p(0, -0.26, 0.45, -0.3, 0.62, -0.1, 1.05, -0.16, 0.8, 0.12, 0.5, 0.3, 0, 0.26), E, u); P.stamp(p(0, -0.12, 0.4, -0.12, 0.66, 0, 0.35, 0.14, 0, 0.12), X, { over: [E], sep: false, flat: 1 }); break;
      case 'flut': P.stamp(p(0, -0.3, 0.75, -0.38, 1, -0.1, 0.72, 0.02, 0.9, 0.26, 0.45, 0.3, 0, 0.3), A, u); P.stamp(lineC(...pt(l * 0.1, 0), ...pt(l * 0.85, -l * 0.12), Math.max(0, 0.4 * S)), X, { over: [A], sep: false, flat: 1 }); break;
      case 'ranke': P.stamp(leaf(x, y, a, l * 1.05, w * 1.2), E, u); if (reif >= 0.99 && vi % 3 !== 1 && i % (vi % 3 ? 2 : 3) === 1 && !opt.mini) { const q = pt(l * 0.95, 0); for (let k = 0; k < 5; k++) P.stamp(ell(q[0] + Math.cos(k * 1.257) * 2 * S, q[1] + Math.sin(k * 1.257) * 2 * S, 1.6 * S, 1.6 * S), PK, {}); P.stamp(ell(q[0], q[1], 1.2 * S, 1.2 * S), X, { flat: 1 }); } break;
      case 'fels': P.stamp(p(0, -0.34, 0.6, -0.3, 0.86, -0.08, 0.78, 0.22, 0, 0.34), A, u); break;
      case 'sturm': P.stamp(leaf(x, y, a, l * 1.15, w), i % 2 ? M : A, u); break;
      case 'funke': P.stamp(p(0, -0.2, 0.42, -0.24, 0.36, -0.02, 0.72, -0.1, 0.62, 0.1, 1.15, 0.04, 0.5, 0.3, 0.52, 0.12, 0, 0.22), X, Object.assign({ flat: 1 }, u)); break;
      case 'frost': P.stamp(p(0, -0.18, 0.7, -0.2, 1.1, 0, 0.7, 0.2, 0, 0.18), X, u); P.stamp(p(0.05, -0.02, 0.7, -0.12, 1, 0, 0.3, 0.05), WH, { over: [X], sep: false, flat: 0 }); break;
      case 'moder': P.stamp(bez(x, y, ...pt(l * 0.6, -l * 0.35), ...pt(l * 0.95, l * 0.1), w * 0.8, w * 0.25), A, u); { const q = pt(l * 0.98, l * 0.12); P.stamp(ell(q[0], q[1], w * 0.55, w * 0.55), X, u); } break;
      case 'kraft': P.stamp(p(0, -0.26, 0.5, -0.24, 1, 0.02, 0.5, 0.2, 0, 0.26), i % 2 ? A : WH, u); break;
      case 'schall': P.stamp(p(0, -0.1, 0.55, -0.16, 1, -0.42, 1, 0.42, 0.55, 0.16, 0, 0.1), A, u); { const q = pt(l, 0); P.stamp(ell(q[0], q[1], l * 0.14, l * 0.3), X, { over: [A], sep: false, flat: 2 }); } break;
      case 'licht': P.stamp(p(0, -0.13, 1.15, 0, 0, 0.13), X, Object.assign({ flat: i % 2 ? 0 : 1 }, u)); break;
      case 'schatten': P.stamp(bez(x, y, ...pt(l * 0.7, -l * 0.4), ...pt(l * 1.1, l * 0.25), w * 0.95, 0.5), i % 2 ? A : BK, u); break;
      case 'traum': P.stamp(bez(x, y, ...pt(l * 0.5, -l * 0.4), ...pt(l * 0.9, 0), w * 0.6, w * 0.3), PK, u); { const q = pt(l * 1.0, 0); P.stamp(star(q[0], q[1], w * 1.15, w * 0.45, 5, a), X, Object.assign({ flat: 1 }, u)); } break;
      case 'erz': P.stamp(p(0, -0.2, 0.8, -0.16, 1.1, 0.06, 0.7, 0.18, 0, 0.2), WH, Object.assign({ flat: 2 }, u)); break;
      case 'schwarm': { const q = pt(l * 0.58, 0), o = []; for (let v = -1; v <= 1; v += 0.06) for (let t = -1; t <= 1; t += 0.04) if (v * v + t * t <= 1) o.push(...pt(l * 0.58 + t * l * 0.56, v * l * 0.23)); P.stamp(o, WH, Object.assign({ flat: i % 2 ? 0 : 2 }, u)); P.stamp(lineC(x, y, ...pt(l, 0), 0), A, { over: [WH], sep: false, flat: 1 }); break; }
    }
  }
  // Jede Familie hat EIN Leitmerkmal an EINEM Ort. Im Baby steckt es schon klein, es waechst mit, und die letzte Stufe bringt etwas Unerwartetes dazu.
  function reifezeichen() {
    if (c.arche === 'kokon' || !(body || head)) return;
    if (['Lohfang', 'Kläff', 'Spürtreu', 'Tröt', 'Rüsselhorn', 'Mammutan', 'Wuschel', 'Wollwidder', 'Tupfkitz', 'Zwölfender', 'Pirsch', 'Mondluchs', 'Müffel', 'Stinkfell', 'Meck', 'Bockhorn', 'Gipfelram', 'Stößel', 'Rammhorn', 'Munkel', 'Zwielicht', 'Finsterfell', 'Wachkatz', 'Sphinxa', 'Sonnenmähn', 'Winsel', 'Jaulwolf', 'Schnurr', 'Samtpfot', 'Fauch', 'Schneenas'].includes(c.name)) return;   // hier waechst das Tier selbst: Hoerner, Ruessel, Schweif, Maehne
    const b = P.bounds(), h = head || { x: (b.x0 + b.x1) / 2, y: b.y0 + (b.y1 - b.y0) * 0.3, rx: (b.x1 - b.x0) * 0.25, ry: (b.y1 - b.y0) * 0.2 }, k = body || { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 }, km = (k.x0 + k.x1) / 2, kb = k.x1 - k.x0, kh = k.y1 - k.y0;
    const st = reif === 0 ? 0 : reif < 0.99 ? 1 : 2, seite = Math.abs(h.x - km) > kb * 0.22, weg = h.x < km ? 1 : -1, fliegt = ['vogelflug', 'falter', 'rochen'].includes(c.arche);
    const obenAn = (x) => { const xi = Math.max(0, Math.min(G - 1, Math.round(x))); let y = 0; while (y < G && !P.mat[y * G + xi]) y++; return Math.min(y, G - 1); };
    const O = {
      // Kamm: Reihe auf dem Ruecken
      kamm(q) { const n = [2, 4, 6][q], l = [4.5, 7.5, 10.5][q] * S, xa = seite ? h.x + weg * h.rx * 0.9 : k.x0 + kb * 0.12, xe = seite ? (weg > 0 ? k.x1 : k.x0) : k.x1 - kb * 0.12; const orte = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(xa, xe, q ? t : 0.3 + t * 0.4); orte.push([x, obenAn(x) + 3 * S, -Math.PI / 2 + (t - 0.5) * (seite ? 0.7 * weg : 1.4), l * (0.7 + 0.5 * Math.sin(t * Math.PI)), i]); } orte.forEach(o => zier(...o)); },
      // Keim: ein Gewaechs mitten auf dem Ruecken, erst Knospe, dann Krone
      keim(q) { const x = seite ? lerp(h.x, weg > 0 ? k.x1 : k.x0, 0.72) : km, y = (seite ? obenAn(x) : Math.min(k.y0, h.y - h.ry * 0.95)) + 2.5 * S, n = [1, 3, 7][q], l = [6.5, 10.5, 15.5][q] * S; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1) - 0.5; zier(x, y, -Math.PI / 2 + t * [0, 1.3, 2.5][q], l * (1.05 - Math.abs(t) * 0.5), n - 1 - i); } },
      // Horn: Stirnschmuck
      horn(q) { const n = [1, 1, 3][q], l = [4.5, 9.5, 12.5][q] * S; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i - 1; zier(h.x + t * h.rx * 0.5, h.y - h.ry * 0.55, -Math.PI / 2 + t * 0.5 - (seite ? weg * 0.35 * -1 : 0), l * (t ? 0.72 : 1.1) + h.ry * 0.3, i); } },
      // Schweif: am hinteren Ende
      schweif(q) { let x, y; if (seite) { x = weg > 0 ? b.x1 - 3 * S : b.x0 + 3 * S; const xi = Math.max(0, Math.min(G - 1, Math.round(x))); y = 0; while (y < G && !P.mat[y * G + xi]) y++; y = Math.min(y + 2 * S, k.y1); } else { x = km + kb * 0.36 * f.tailDir; y = k.y1 - kh * 0.22; } const d = seite ? weg : f.tailDir, n = [1, 3, 5][q], l = [5.5, 9.5, 14][q] * S; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1) - 0.5, a = -0.55 + t * [0, 1.2, 1.9][q]; zier(x, y, d > 0 ? a : Math.PI - a, l * (1.05 - Math.abs(t) * 0.4), i); } },
      // Schultern: wie eine Ruestung
      schultern(q) { const n = [1, 2, 3][q], l = [4, 8, 11.5][q] * S; for (const d of seite ? [weg] : [-1, 1]) for (let i = 0; i < n; i++) { const a = -0.95 + i * 0.42, x = seite ? h.x + weg * h.rx * (0.95 + i * 0.3) : km + d * kb * 0.36, y = seite ? obenAn(x) + 3 * S : k.y0 + kh * 0.2; zier(x, y, d > 0 ? a : Math.PI - a, l * (1.1 - i * 0.2) + (seite ? 0 : kb * 0.12), i); } },
      // Schwingen: Stummel, dann Fluegel
      schwingen(q) { const n = [1, 3, 5][q], l = [6, 12, 19][q] * S; for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const a = [-0.5, -0.85, -1.05][q] + i * [0, 0.42, 0.36][q]; zier(km + d * kb * 0.3, k.y0 + kh * 0.32, d > 0 ? a : Math.PI - a, l * (1.12 - i * 0.12) + kb * 0.1, i); } },
      // Kragen: Maehne um den Kopf, nur noch bei wenigen Familien
      kragen(q) { if (!q) return O.horn(0); const n = [0, 6, 10][q], l = [0, 6.5, 9.5][q] * S, von = q === 1 ? -0.9 : -1.12, breit = q === 1 ? 0.8 : 1.24; for (let i = 0; i < n; i++) { const a = Math.PI * von + i * Math.PI * breit / (n - 1); zier(h.x + Math.cos(a) * h.rx * 0.62, h.y + h.ry * 0.15 + Math.sin(a) * h.ry * 0.62, a, l + h.rx * 0.45, i); } },
    };
    const vorgabe = { maehne: 'kragen', stern: 'kragen', baum: 'keim', pilz: 'keim', blume: 'kragen', glocke: 'schwingen', totem: 'schwingen', fisch: 'kamm', schlange: ['kamm', 'horn', 'kragen'][c.fam % 3], kristall: 'keim', wolke: 'horn', maske: 'horn', kaefer: 'horn', krebs: 'keim', panzer: 'keim', schnecke: 'keim' }[c.arche];
    const wahl = seite ? ['kamm', 'keim', 'schweif', 'horn', 'schultern', 'keim', 'schweif', 'kragen'] : fliegt ? ['horn', 'keim', 'schweif', 'horn', 'kragen'] : ['schwingen', 'horn', 'schultern', 'keim', 'schweif', 'schwingen', 'kragen'];
    let ort = c.leit || vorgabe || wahl[(c.fam * 5 + 2) % wahl.length]; if (c.arche === 'falter' && ort === 'schweif') ort = 'horn';
    O[ort === 'schwingen' && fliegt ? 'horn' : ort](st);
    // die Ueberraschung der letzten Stufe: ein zweites, anderes Merkmal
    if (st === 2 && c.n > 1 && c.gleich) { const zwei = { kamm: 'horn', keim: seite ? 'schultern' : 'schwingen', horn: seite ? 'schweif' : 'schwingen', schweif: seite ? 'kamm' : 'horn', schultern: 'horn', schwingen: 'horn', kragen: seite ? 'kamm' : 'schultern' }[ort]; if (c.arche !== 'falter') O[fliegt && zwei === 'schwingen' ? 'schweif' : zwei](1); }
  }
  // ---------- Bauplaene ----------
  const arche = c.arche;
  if (arche === 'kugel') {
    const Rr = 15 * S * vp([1, 0.92, 1.06], 1, 0), ft = Math.max(1.2, 2.2 * S), rx = Rr * f.bw, ry = Rr * f.bh, by = gy - ft - ry * 0.97;
    if (!B) tail(schweif, cx + f.tailDir * rx * 0.8, by + ry * 0.5, Rr * 0.95, f.tailDir);
    const fl = xs.find(v => v.startsWith('fl:')); if (fl) wings(fl.slice(3), cx, by - ry * 0.2, Rr * 1.3);
    for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.5, gy - ft * 0.6, rx * 0.34, ft), A);
    preHead(cx, by, rx, ry);
    P.stamp(kopfForm(cx, by, rx, ry, kopf), M, { cx: cx, cy: by, rx: rx, ry: ry }); body = { x0: cx - rx, x1: cx + rx, y0: by - ry, y1: by + ry };
    if (!B) P.stamp(ell(cx, by + ry * 0.5, rx * 0.6, ry * 0.48), L, { over: [M], sep: false, cy: by, ry: ry, cx: cx, rx: rx });
    const armK = vp(['stummel', 'hoch', 'keine', 'stummel'], 3, 1);
    if (armK !== 'keine') for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.94, by + ry * (armK === 'hoch' ? -0.35 : 0.3), rx * 0.2, ry * 0.25), M);
    postHead(cx, by, rx, ry);
    face = { x: cx, y: by - ry * 0.1, hr: rx, ex: 0.4 }; head = { x: cx, y: by, rx, ry }; neck = { x: cx, y: by + ry * 0.55, w: rx * 0.7 };
    if (B) tail(schweif, cx, by + ry * 0.5, Rr * 0.8, f.tailDir);
  } else if (arche === 'zwei' || arche === 'drache') {
    const dr = arche === 'drache', kg = dr ? 1 : vp([1, 1.14, 0.88, 1.06, 0.94], 1, 0);
    const rumpf = dr ? 'rund' : vp(['rund', 'birne', 'schlank', 'tonne', 'breit'], 2, 1);
    const hrx = (dr ? 11.5 : 13) * S * f.hw * kg, hry = (dr ? 10 : 11.5) * S * f.hh * kg, brx = (dr ? 11 : 10) * S * f.bw * (rumpf === 'schlank' ? 0.8 : 1), bry = (dr ? 12.5 : 11.5) * S * f.bh, ft = Math.max(1.3, 2.4 * S);
    const beinL = dr ? 0 : vp([0, 0.4, 0, 0.7, 0.2], 3, 2) * 8 * S;
    const byc = gy - ft - bry + 1 - beinL; let hyc = byc - bry - hry * 0.42; if (dr && ev >= 0.99) hyc -= 3 * S;
    const d0 = f.tailDir;
    if (dr) { schweif = fe.s || (T('flut') ? 'flosse' : 'stachel'); if (!fe.o) ohr = 'horn'; }
    if (!B) { if (dr) { P.stamp(bez(cx + d0 * brx * 0.5, byc + bry * 0.55, cx + d0 * (brx + 12 * S), byc + bry * 1.0, cx + d0 * (brx + 12 * S), byc - bry * 0.3, 4.2 * S, 1.7 * S), M); if (schweif === 'flosse') P.stamp(poly([cx + d0 * (brx + 10 * S), byc - bry * 0.2, cx + d0 * (brx + 17 * S), byc - bry * 0.9, cx + d0 * (brx + 13 * S), byc - bry * 0.2, cx + d0 * (brx + 17 * S), byc + bry * 0.3]), A); else P.stamp(poly([cx + d0 * (brx + 10 * S), byc - bry * 0.2, cx + d0 * (brx + 12 * S), byc - bry * 0.85, cx + d0 * (brx + 14 * S), byc - bry * 0.2]), A); } else tail(schweif, cx + d0 * brx * 0.7, byc + bry * 0.55, 12 * S, d0); }
    const fl = xs.find(v => v.startsWith('fl:'));
    if (fl) wings(fl.slice(3), cx, byc - bry * 0.45, 20 * S); else if (dr && ev >= 0.5) wings('fleder', cx, byc - bry * 0.5, (14 + ev * 8) * S);
    if (beinL > 0) for (const d of [-1, 1]) P.stamp(rect(cx + d * brx * 0.5 - 2.2 * S, byc + bry * 0.6, 4.4 * S + 1, gy - byc - bry * 0.6 - 1), M);
    for (const d of [-1, 1]) { P.stamp(ell(cx + d * brx * 0.55, gy - ft * 0.55, brx * 0.42, ft), dr ? M : A); if (dr && !opt.mini) for (let i = -1; i <= 1; i++) P.set(cx + d * brx * 0.55 + i * 2 * S, gy, WH, 0); }
    let rumpfZ;
    if (rumpf === 'birne') rumpfZ = cat(ell(cx, byc - bry * 0.3, brx * 0.78, bry * 0.7), ell(cx, byc + bry * 0.3, brx * 1.12, bry * 0.7));
    else if (rumpf === 'tonne') rumpfZ = poly([cx - brx * 0.8, byc - bry, cx + brx * 0.8, byc - bry, cx + brx * 1.05, byc - bry * 0.3, cx + brx * 1.05, byc + bry * 0.5, cx + brx * 0.8, byc + bry, cx - brx * 0.8, byc + bry, cx - brx * 1.05, byc + bry * 0.5, cx - brx * 1.05, byc - bry * 0.3]);
    else if (rumpf === 'breit') rumpfZ = poly([cx - brx * 1.2, byc - bry * 0.85, cx + brx * 1.2, byc - bry * 0.85, cx + brx * 1.1, byc - bry * 0.2, cx + brx * 0.7, byc + bry, cx - brx * 0.7, byc + bry, cx - brx * 1.1, byc - bry * 0.2]);
    else rumpfZ = ell(cx, byc, brx, bry);
    P.stamp(rumpfZ, M, { cx: cx, cy: byc, rx: brx, ry: bry }); body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (!B) { P.stamp(ell(cx, byc + bry * 0.18, brx * 0.62, bry * 0.72), L, { over: [M], sep: false, cx: cx, cy: byc, rx: brx, ry: bry }); if (dr && !opt.mini) for (let y = Math.round(byc - bry * 0.3); y < byc + bry * 0.8; y += Math.max(2, Math.round(3 * S))) for (let x = Math.round(cx - brx); x <= cx + brx; x++) if (P.get(x, y) === L) P.sh[y * G + x] = 2; }
    if (has('trommel') && !B) { P.stamp(ell(cx, byc + bry * 0.15, brx * 0.7, bry * 0.6), WH, { sep: true }); }
    if (dr && hyc < byc - bry - hry * 0.5) P.stamp(ell(cx, (byc - bry + hyc) / 2 + 2 * S, brx * 0.55, 5 * S), M, { sep: false });
    const armT = has('armlang') ? 'lang' : dr ? 'kurz' : (fe.arm || vp(['kurz', 'hoch', 'kurz', 'fluegel', 'kurz', 'lang'], 5, 1));
    for (const d of [-1, 1]) {
      if (armT === 'lang') { P.stamp(bez(cx + d * brx * 0.85, byc - bry * 0.5, cx + d * (brx + 6 * S), byc, cx + d * (brx + 3.5 * S), gy - 5 * S, 2.6 * S, 2.2 * S), M); P.stamp(ell(cx + d * (brx + 3.5 * S), gy - 4 * S, 3 * S, 2.8 * S), A); }
      else if (armT === 'hoch') P.stamp(bez(cx + d * brx * 0.8, byc - bry * 0.45, cx + d * (brx + 5 * S), byc - bry * 0.6, cx + d * (brx + 4 * S), byc - bry * 1.25, 2.5 * S, 2.3 * S), M);
      else if (armT === 'fluegel') P.stamp(leaf(cx + d * brx * 0.7, byc - bry * 0.45, d > 0 ? 0.7 : Math.PI - 0.7, brx * 1.5, brx * 0.42), A);
      else P.stamp(ell(cx + d * brx * 0.98, byc - bry * 0.12, brx * 0.28, bry * 0.42), M);
      if (has('faust')) P.stamp(ell(cx + d * (brx * 1.05), byc + bry * 0.28, brx * 0.36, brx * 0.34), A);
    }
    preHead(cx, hyc, hrx, hry);
    P.stamp(dr ? ell(cx, hyc, hrx, hry) : kopfForm(cx, hyc, hrx, hry, kopf), M, { cx: cx, cy: hyc, rx: hrx, ry: hry });
    if (dr && !B) { P.stamp(ell(cx, hyc + hry * 0.48, hrx * 0.6, hry * 0.42), M); if (!opt.mini) { P.set(cx - hrx * 0.22, hyc + hry * 0.4, BK, 1); P.set(cx + hrx * 0.22, hyc + hry * 0.4, BK, 1); } }
    if (!dr && !B && (has('schnauze') || (!has('flach') && vi % 3 === 1))) { P.stamp(ell(cx, hyc + hry * 0.42, hrx * 0.5, hry * 0.38), L, { over: [M], sep: false, flat: 0 }); if (!opt.mini) P.stamp(ell(cx, hyc + hry * 0.22, Math.max(0.8, 1.4 * S), Math.max(0.6, 1 * S)), BK, { sep: false, flat: 1 }); }
    if (has('bart') && !B) P.stamp(ell(cx, hyc + hry * 0.85, hrx * 0.5, hry * 0.45), WH);
    postHead(cx, hyc, hrx, hry);
    face = { x: cx, y: hyc + (dr ? -hry * 0.12 : hry * 0.08), hr: hrx, ex: dr ? 0.5 : 0.44, noMouth: dr }; head = { x: cx, y: hyc, rx: hrx, ry: hry }; neck = { x: cx, y: byc - bry * 0.82, w: brx * 0.75 };
    if (B) tail(dr ? 'keule' : schweif, cx, byc + bry * 0.5, 10 * S, d0);
  } else if (arche === 'vier') {
    vierbeiner();
  } else if (arche === 'vogel') {
    const fled = has('fl:fleder');
    const brx = 10 * S * f.bw * vp([1, 0.85, 1.15, 0.95, 1.08], 2, 0), bry = 12 * S * f.bh * vp([1, 1.12, 0.9, 1.05], 3, 1), hr = 8.6 * S * f.hw * vp([1, 1.12, 0.9], 1, 0), lh = Math.max(2, vp([4, 3, 6.5, 4, 5], 3, 2) * S);
    const byc = gy - lh - bry, hyc = byc - bry - hr * 0.3;
    const schwanzT = fe.st || vp(['faecher', 'lang', 'kurz', 'gabel', 'hoch', 'faecher', 'lang'], 5, 1);
    const kammT = has('kamm') ? vp(['drei', 'irokese', 'krone', 'locke'], 3, 0) : vp(['none', 'drei', 'none', 'locke', 'irokese', 'none', 'none'], 3, 2);
    const schnT = has('langschnabel') ? vp(['lang', 'gross', 'nadel'], 1, 0) : vp(['kurz', 'haken', 'kurz', 'breit', 'kurz', 'haken'], 5, 0);
    const tyy = byc + bry * 0.6;
    switch (schwanzT) {
      case 'lang': for (const d of [-1, 1]) P.stamp(bez(cx + d * 2 * S, tyy, cx + d * 6 * S, tyy + 8 * S, cx + d * 11 * S, gy + 1 * S, 1.8 * S, 0.8 * S), A); break;
      case 'kurz': P.stamp(ell(cx, tyy + 3 * S, 4 * S, 3 * S), A); break;
      case 'gabel': for (const d of [-1, 1]) P.stamp(leaf(cx + d * 1 * S, tyy, Math.PI / 2 + d * 0.5, 12 * S, 2 * S), A); break;
      case 'hoch': for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + f.tailDir * brx * 0.7, byc + bry * 0.2, (f.tailDir > 0 ? -0.9 : Math.PI + 0.9) + i * 0.3 * f.tailDir, 11 * S, 2 * S), i ? A : M); break;
      case 'rad': for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36; P.stamp(leaf(cx, byc, a, (17 + ev * 5) * S, 2.6 * S), i % 2 ? A : E); if (!opt.mini) P.stamp(ell(cx + Math.cos(a) * (14.5 + ev * 5) * S, byc + Math.sin(a) * (14.5 + ev * 5) * S, 1.8 * S, 1.8 * S), X, { sep: false, flat: 1 }); } break;
      default: for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + i * 2 * S, tyy, Math.PI / 2 + i * 0.4, 10 * S, 2.3 * S), i ? A : M);
    }
    if ((ev >= 0.45 || fled) && schwanzT !== 'rad') wings(fled ? 'fleder' : 'vogel', cx, byc - bry * 0.35, (13 + ev * 9) * S);
    for (const d of [-1, 1]) { P.stamp(lineC(cx + d * brx * 0.42, byc + bry * 0.7, cx + d * brx * 0.42, gy - 1, Math.max(0, 0.6 * S)), X, { flat: 2 }); P.stamp(rect(cx + d * brx * 0.42 - 1.5 * S, gy - 1, 3 * S + 1, 1), X, { flat: 2 }); }
    P.stamp(ell(cx, byc, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (!B) P.stamp(ell(cx, byc + bry * 0.25, brx * 0.64, bry * 0.66), L, { over: [M], sep: false, cx: cx, cy: byc, rx: brx, ry: bry });
    if ((ev < 0.45 && !fled) || schwanzT === 'rad') for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.98, byc + bry * 0.05, 3.4 * S, 8 * S), A);
    if (!fe.o) ohr = fled ? vp(['spitz', 'gross', 'knick'], 1, 0) : 'none';
    preHead(cx, hyc, hr, hr * 0.95);
    if (kammT === 'drei') for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + i * hr * 0.2, hyc - hr * 0.7, -Math.PI / 2 + i * 0.45, hr * 0.9, hr * 0.2), X);
    else if (kammT === 'irokese') for (let i = -2; i <= 2; i++) P.stamp(poly([cx + i * hr * 0.24 - 1.5 * S, hyc - hr * 0.72 + Math.abs(i) * hr * 0.1, cx + i * hr * 0.24 + 1.5 * S, hyc - hr * 0.72 + Math.abs(i) * hr * 0.1, cx + i * hr * 0.24, hyc - hr * 1.5 + Math.abs(i) * hr * 0.22]), X);
    else if (kammT === 'krone') P.stamp(poly([cx - 4.5 * S, hyc - hr * 0.8, cx - 4.5 * S, hyc - hr * 0.8 - 4.5 * S, cx - 2.2 * S, hyc - hr * 0.8 - 2.2 * S, cx, hyc - hr * 0.8 - 5.5 * S, cx + 2.2 * S, hyc - hr * 0.8 - 2.2 * S, cx + 4.5 * S, hyc - hr * 0.8 - 4.5 * S, cx + 4.5 * S, hyc - hr * 0.8]), X, { flat: 1 });
    else if (kammT === 'locke') P.stamp(bez(cx, hyc - hr * 0.8, cx + 1 * S, hyc - hr * 1.9, cx + 6.5 * S, hyc - hr * 1.3, 1.4 * S, 0.8 * S), X);
    P.stamp(ell(cx, hyc, hr, hr * 0.95), M);
    if (has('schleier') && !B) P.stamp(ell(cx, hyc + hr * 0.05, hr * 0.8, hr * 0.7), L, { over: [M], sep: false });
    postHead(cx, hyc, hr, hr * 0.95);
    face = { x: cx, y: hyc - hr * 0.08, hr: hr, ex: 0.46, noMouth: true }; head = { x: cx, y: hyc, rx: hr, ry: hr }; neck = { x: cx, y: byc - bry * 0.8, w: brx * 0.7 };
    if (!B && !fled) {
      const y0 = hyc + hr * 0.18;
      if (schnT === 'lang') P.stamp(poly([cx - hr * 0.3, y0, cx + hr * 0.3, y0, cx, hyc + hr * 1.5]), X, { flat: 0 });
      else if (schnT === 'haken') P.stamp(poly([cx - hr * 0.32, y0, cx + hr * 0.32, y0, cx + hr * 0.18, hyc + hr * 0.62, cx - hr * 0.12, hyc + hr * 1.0, cx - hr * 0.05, hyc + hr * 0.6]), X, { flat: 0 });
      else if (schnT === 'breit') P.stamp(ell(cx, hyc + hr * 0.45, hr * 0.55, hr * 0.24), X, { flat: 0 });
      else if (schnT === 'gross') { P.stamp(poly([cx - hr * 0.38, y0 - hr * 0.1, cx + hr * 0.38, y0 - hr * 0.1, cx + hr * 0.5, hyc + hr * 0.9, cx, hyc + hr * 1.5, cx - hr * 0.48, hyc + hr * 0.8]), X); if (!opt.mini) P.stamp(rect(cx - hr * 0.5, hyc + hr * 0.75, hr + 1, Math.max(1, 1.5 * S)), A, { over: [X], keepSh: true }); }
      else if (schnT === 'nadel') P.stamp(lineC(cx, y0, cx, hyc + hr * 1.8, Math.max(0, 0.6 * S)), X, { flat: 2 });
      else P.stamp(poly([cx - hr * 0.3, y0, cx + hr * 0.3, y0, cx, hyc + hr * 0.8]), X, { flat: 0 });
    }
    if (!B && fled) { mund = 'fang'; face.noMouth = false; }
  } else if (arche === 'schlange') {
    const s = S, d = f.tailDir, aufr = vi % 3 === 2 && !has('haube');
    let hx, hy;
    if (aufr) {
      P.stamp(bez(cx + d * 21 * s, gy - 9 * s, cx + d * 17 * s, gy - 1 * s, cx + d * 4 * s, gy - 3.8 * s, 1.2 * s, 4 * s), M);
      if (has('rassel')) for (let i = 0; i < 3; i++) P.stamp(ell(cx + d * 21 * s, gy - 11 * s - i * 3 * s, 2.2 * s, 1.6 * s), A);
      P.stamp(bez(cx + d * 4 * s, gy - 3.8 * s, cx - d * 15 * s, gy - 4 * s, cx - d * 9 * s, gy - 17 * s, 4.2 * s, 4.9 * s), M);
      P.stamp(bez(cx - d * 9 * s, gy - 17 * s, cx - d * 3 * s, gy - 28 * s, cx + d * 2 * s, gy - 33 * s, 4.9 * s, 4.6 * s), M);
      if (!B) P.stamp(bez(cx - d * 10.5 * s, gy - 16 * s, cx - d * 5 * s, gy - 27 * s, cx + d * 0.5 * s, gy - 32 * s, 2.2 * s, 2 * s), L, { over: [M], sep: false, flat: 0 });
      body = { x0: cx - 14 * s, x1: cx + 16 * s, y0: gy - 30 * s, y1: gy }; hx = cx + d * 3 * s; hy = gy - 37 * s;
    } else {
      P.stamp(bez(cx + d * 12 * s, gy - 6 * s, cx + d * 22 * s, gy - 4 * s, cx + d * 23 * s, gy - 15 * s, 2.7 * s, 1.1 * s), M);
      if (has('rassel')) { for (let i = 0; i < 3; i++) P.stamp(ell(cx + d * 23 * s, gy - 16 * s - i * 3 * s, 2.2 * s, 1.6 * s), A); } else if (T('flut')) P.stamp(poly([cx + d * 21 * s, gy - 14 * s, cx + d * 27 * s, gy - 22 * s, cx + d * 23.5 * s, gy - 15 * s, cx + d * 28 * s, gy - 12 * s]), A);
      P.stamp(ell(cx, gy - 6.5 * s, 17 * s * f.bw, 6.3 * s), M);
      P.stamp(ell(cx - d * 1.5 * s, gy - 13.5 * s, 12.5 * s * f.bw, 5.6 * s), M);
      body = { x0: cx - 15 * s, x1: cx + 15 * s, y0: gy - 19 * s, y1: gy };
      if (has('haube') && ev >= 0.5) P.stamp(ell(cx - d * 2 * s, gy - 35 * s, 12 * s, 10 * s), A);
      P.stamp(bez(cx + d * 3 * s, gy - 16 * s, cx + d * 13 * s, gy - 27 * s, cx - d * 1 * s, gy - 36 * s, 5.5 * s, 4.7 * s), M);
      if (!B) P.stamp(bez(cx + d * 1.5 * s, gy - 17 * s, cx + d * 10.5 * s, gy - 27 * s, cx - d * 2.5 * s, gy - 35 * s, 2.3 * s, 2 * s), L, { over: [M], sep: false, flat: 0 });
      hx = cx - d * 2 * s; hy = gy - 39.5 * s;
    }
    if (!opt.mini && (vi % 2 === 1 || has('ringe'))) for (let y = Math.round(gy - 34 * s); y < gy; y += Math.max(3, Math.round(5 * s))) for (let x = 0; x < G; x++) for (let k = 0; k < Math.max(1, Math.round(1.6 * s)); k++) if (P.get(x, y + k) === M) P.mat[(y + k) * G + x] = A;
    const hrx = 8.6 * s * f.hw, hry = 6.9 * s * f.hh;
    if (!fe.o) ohr = T('erz') ? 'horn' : T('flut') ? 'flosse' : vp(['none', 'horn', 'none', 'feder', 'none'], 3, 0);
    preHead(hx, hy, hrx, hry);
    P.stamp(kopfForm(hx, hy, hrx, hry, vp(['rund', 'breit', 'dreieck', 'spitz'], 3, 1)), M, { cx: hx, cy: hy, rx: hrx, ry: hry });
    postHead(hx, hy, hrx, hry);
    if (!fe.a && auge !== 'fierce' && vi % 2 === 0) auge = 'schlitz';
    face = { x: hx, y: hy - hry * 0.1, hr: hrx, ex: 0.46, noMouth: true }; head = { x: hx, y: hy, rx: hrx, ry: hry };
    if (!B && !opt.mini) { P.set(hx, hy + hry + 1, PK, 0); P.set(hx, hy + hry + 2, PK, 0); P.set(hx - 1, hy + hry + 3, PK, 0); P.set(hx + 1, hy + hry + 3, PK, 0); }
  } else if (arche === 'fisch') {
    const ft = fe.ft || vp(['normal', 'kugel', 'hoch', 'lang', 'normal', 'hoch'], 1, 0);
    const kx = ft === 'lang' ? 1.22 : ft === 'kugel' ? 0.82 : ft === 'hoch' ? 0.8 : 1, ky = ft === 'lang' ? 0.62 : ft === 'kugel' ? 1.25 : ft === 'hoch' ? 1.38 : 1;
    const brx = 16 * S * f.bw * kx, bry = 10 * S * f.bh * ky, bxc = cx - 2.5 * S, byc = gy - 5 * Z - Math.max(bry, 9 * S) - 5 * S;
    const tailT = vp(['gabel', 'faecher', 'sichel', 'gabel', 'schleier'], 3, 1), rueck = has('hai') ? 'hai' : vp(['dreieck', 'segel', 'stachel', 'dreieck', 'none'], 2, 0);
    const tx = bxc + brx * 0.75;
    if (tailT === 'faecher') P.stamp(ell(tx + 6 * S, byc, 5.5 * S, (7 + ev * 3) * S), A);
    else if (tailT === 'sichel') P.stamp(poly([tx, byc - 1.5 * S, tx + 7 * S, byc - (10 + ev * 3) * S, tx + 9 * S, byc - (9 + ev * 3) * S, tx + 5 * S, byc, tx + 9 * S, byc + (9 + ev * 3) * S, tx + 7 * S, byc + (10 + ev * 3) * S, tx, byc + 1.5 * S]), A);
    else if (tailT === 'schleier') for (let i = -1; i <= 1; i++) P.stamp(bez(tx, byc, tx + 7 * S, byc + i * 5 * S, tx + 12 * S, byc + i * 10 * S + 2 * S, 2.6 * S, 0.8 * S), i ? A : L);
    else P.stamp(poly([tx, byc, bxc + brx + 9 * S, byc - (8 + ev * 3) * S, bxc + brx + 5 * S, byc, bxc + brx + 9 * S, byc + (8 + ev * 3) * S]), A);
    if (rueck === 'segel') P.stamp(poly([bxc - brx * 0.55, byc - bry * 0.7, bxc - brx * 0.3, byc - bry - (7 + ev * 4) * S, bxc + brx * 0.2, byc - bry - (9 + ev * 4) * S, bxc + brx * 0.6, byc - bry - (5 + ev * 3) * S, bxc + brx * 0.65, byc - bry * 0.4]), A);
    else if (rueck === 'stachel') for (let i = 0; i < 4; i++) { const x = bxc - brx * 0.5 + i * brx * 0.32; P.stamp(poly([x - 1.6 * S, byc - bry * 0.8, x + 1.6 * S, byc - bry * 0.8, x + 1 * S, byc - bry - (5 + ev * 2) * S]), A); }
    else if (rueck === 'hai') P.stamp(poly([bxc - brx * 0.3, byc - bry * 0.8, bxc + brx * 0.25, byc - bry - 11 * S, bxc + brx * 0.4, byc - bry * 0.7]), M);
    else if (rueck === 'dreieck') P.stamp(poly([bxc - brx * 0.45, byc - bry * 0.75, bxc + brx * 0.1, byc - bry - (5 + ev * 5) * S, bxc + brx * 0.5, byc - bry * 0.55]), A);
    P.stamp(poly([bxc - brx * 0.1, byc + bry * 0.75, bxc + brx * 0.25, byc + bry + 5 * S, bxc + brx * 0.45, byc + bry * 0.55]), A);
    if (ft === 'kugel' && vi % 2 === 0 && !opt.mini) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.3; if (Math.cos(a) < -0.75) continue; P.stamp(poly([bxc + Math.cos(a - 0.12) * brx * 0.95, byc + Math.sin(a - 0.12) * bry * 0.95, bxc + Math.cos(a) * (brx + 3.5 * S), byc + Math.sin(a) * (bry + 3.5 * S), bxc + Math.cos(a + 0.12) * brx * 0.95, byc + Math.sin(a + 0.12) * bry * 0.95]), A); }
    P.stamp(ell(bxc, byc, brx, bry), M); body = { x0: bxc - brx, x1: bxc + brx, y0: byc - bry, y1: byc + bry };
    P.stamp(ell(bxc - brx * 0.1, byc + bry * 0.6, brx * 0.82, bry * 0.5), L, { over: [M], sep: false, cx: bxc, cy: byc, rx: brx, ry: bry });
    P.stamp(ell(bxc + brx * 0.1, byc + bry * 0.25, 3.6 * S, 2.3 * S), A);
    if (has('maul') && !B) { P.stamp(ell(bxc - brx * 0.62, byc + bry * 0.5, brx * 0.45, bry * 0.32), M); if (!opt.mini) for (let i = 0; i < 4; i++) P.set(bxc - brx * 0.98 + i * 2.2 * S, byc + bry * 0.28, WH, 0); }
    if (has('barteln') && !B) for (let i = 0; i < 2; i++) P.stamp(bez(bxc - brx * 0.9, byc + bry * 0.3, bxc - brx - 4 * S, byc + bry * (0.5 + i * 0.5), bxc - brx - (2 + i * 3) * S, byc + bry * (1.1 + i * 0.4), 0.5, 0.5), BK, { flat: 1 });
    if (has('laterne')) { P.stamp(bez(bxc - brx * 0.5, byc - bry * 0.8, bxc - brx * 0.9, byc - bry * 1.9, bxc - brx * 1.25, byc - bry * 1.0, 0.5, 0.5), BK, { flat: 1 }); P.stamp(ell(bxc - brx * 1.25, byc - bry * 0.9, 2.4 * S, 2.4 * S), X, { flat: 1 }); }
    if ((ev >= 0.99 || has('hai')) && !opt.mini) for (let i = 0; i < 3; i++) P.set(bxc - brx + 2 + i * 2, byc + bry * 0.32, WH, 0);
    face = { x: bxc - brx * 0.52, y: byc - bry * 0.15, hr: Math.min(bry, 11 * S) * 1.05, single: true }; head = { x: bxc - brx * 0.4, y: byc, rx: bry, ry: bry };
    if (!opt.mini) { P.set(bxc - brx + 1, byc + bry * 0.25, BK, 1); P.set(bxc - brx + 2, byc + bry * 0.3, BK, 1); }
  } else if (arche === 'raupe') {
    const hr = 8.5 * S, hx = cx - 12 * S, hy = gy - hr - 1.5 * Z;
    for (let i = 4; i >= 1; i--) { const rr = (7.2 - i * 0.75) * S, x = hx + i * 7.3 * S, y = gy - rr - 1 * Z - (i % 2 ? 1.5 * S : 0); P.stamp(ell(x, gy - 1 * Z, 1.6 * S, 1.2 * Z), A); P.stamp(ell(x, y, rr, rr), i % 2 ? M : (T('moder') || has('wespe') ? A : M)); if (!opt.mini) P.stamp(ell(x, y - rr * 0.2, rr * 0.3, rr * 0.3), T('licht') ? X : L, { sep: false, flat: 0 }); }
    if (!fe.o) ohr = 'fuehler';
    preHead(hx, hy, hr, hr); P.stamp(ell(hx, hy, hr, hr), M); postHead(hx, hy, hr, hr);
    if (has('wespe') || has('horn1')) P.stamp(poly([hx - 1.3 * S, hy - hr * 0.8, hx + 1.3 * S, hy - hr * 0.8, hx, hy - hr - 5 * S]), X);
    face = { x: hx - hr * 0.1, y: hy - hr * 0.05, hr: hr, ex: 0.42 }; head = { x: hx, y: hy, rx: hr, ry: hr }; body = { x0: hx, x1: hx + 30 * S, y0: gy - 14 * S, y1: gy };
  } else if (arche === 'kokon') {
    const rx = 10 * S * f.bw, yc = gy - 17 * S;
    P.stamp(cat(ell(cx, yc, rx, 13 * S), poly([cx - rx * 0.6, yc - 10 * S, cx + rx * 0.6, yc - 10 * S, cx, yc - 18 * S]), poly([cx - rx * 0.7, yc + 9 * S, cx + rx * 0.7, yc + 9 * S, cx, yc + 16 * S])), M);
    P.stamp(ell(cx, yc + 8 * S, rx * 0.85, 5.5 * S), M); P.stamp(ell(cx, yc + 1 * S, rx * 0.98, 5.5 * S), has('wespe') ? A : M); P.stamp(ell(cx, yc - 6 * S, rx * 0.9, 5.5 * S), M);
    auge = fe.a || (f.v1 < 0.5 ? 'sleepy' : 'fierce');
    face = { x: cx, y: yc - 6 * S, hr: rx * 0.85, ex: 0.45, noMouth: true }; head = { x: cx, y: yc - 6 * S, rx: rx, ry: 6 * S }; body = { x0: cx - rx, x1: cx + rx, y0: yc - 13 * S, y1: yc + 13 * S };
    if (T('licht')) P.stamp(ell(cx, yc + 5 * S, 2.5 * S, 2.5 * S), X, { sep: false, flat: 1 });
  } else if (arche === 'falter') {
    const fa = has('wespe') ? 'wespe' : has('libelle') || has('schmal') ? 'libelle' : has('biene') ? 'biene' : has('muecke') ? 'muecke' : has('motte') ? 'motte' : 'falter';
    const yb = gy - 5 * Z; let hy = yb - 32.5 * S, hr = 6.8 * S;
    if (fa === 'wespe') { for (const d of [-1, 1]) { P.stamp(ell(cx + d * 13 * S, yb - 33 * S, 11 * S, 4.6 * S), WH, { flat: 2 }); P.stamp(ell(cx + d * 11 * S, yb - 25 * S, 8 * S, 3.6 * S), WH, { flat: 0 }); } }
    else if (fa === 'libelle') { for (const d of [-1, 1]) { P.stamp(ell(cx + d * 14.5 * S, yb - 29 * S, 13 * S, 2.6 * S), WH, { flat: 2 }); P.stamp(ell(cx + d * 12.5 * S, yb - 23.5 * S, 11 * S, 2.3 * S), WH, { flat: 0 }); } }
    else if (fa === 'biene') { for (const d of [-1, 1]) P.stamp(ell(cx + d * 9 * S, yb - 27 * S, 6 * S, 4.5 * S), WH, { flat: 2 }); }
    else if (fa === 'muecke') { for (const d of [-1, 1]) P.stamp(leaf(cx + d * 2 * S, yb - 24 * S, d > 0 ? -0.75 : Math.PI + 0.75, 15 * S, 2.4 * S), WH); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P.stamp(bez(cx + d * 2 * S, yb - 20 * S + i * 2 * S, cx + d * (11 + i * 2) * S, yb - (24 - i * 5) * S, cx + d * (13 + i * 2) * S, yb - (3 - i) * S, 0.5, 0.5), BK, { flat: 1 }); }
    else if (fa === 'motte') { for (const d of [-1, 1]) { P.stamp(poly([cx + d * 2 * S, yb - 29 * S, cx + d * 22 * S, yb - 26 * S, cx + d * 19 * S, yb - 12 * S, cx + d * 9 * S, yb - 6 * S, cx + d * 3 * S, yb - 14 * S]), A); if (!opt.mini) { P.stamp(ell(cx + d * 14 * S, yb - 19 * S, 3.6 * S, 3.6 * S), X, { over: [A], sep: false, flat: 1 }); P.stamp(ell(cx + d * 14 * S, yb - 19 * S, 1.5 * S, 1.5 * S), BK, { over: [X], sep: false, flat: 1 }); } } }
    else { for (const d of [-1, 1]) { P.stamp(ell(cx + d * 13 * S, yb - 31 * S, 11.5 * S, 10.5 * S), A); P.stamp(ell(cx + d * 10 * S, yb - 14 * S, 8.5 * S, 8 * S), E); if (!opt.mini) { P.stamp(ell(cx + d * 15 * S, yb - 32 * S, 4.2 * S, 4.2 * S), X, { over: [A], sep: false, flat: 1 }); P.stamp(ell(cx + d * 11 * S, yb - 13 * S, 2.6 * S, 2.6 * S), L, { over: [E], sep: false, flat: 0 }); } } }
    if (fa === 'libelle') { P.stamp(lineC(cx, yb - 22 * S, cx + 1.5 * S, yb + 2 * S, 1.7 * S), M); if (!opt.mini) for (let i = 0; i < 4; i++) P.stamp(rect(cx - 3 * S, yb - 17 * S + i * 5 * S, 7 * S, Math.max(1, 1.4 * S)), A, { over: [M], keepSh: true }); P.stamp(ell(cx, yb - 25 * S, 4.2 * S, 4.6 * S), M); hy = yb - 32 * S; hr = 5.8 * S; }
    else if (fa === 'muecke') { P.stamp(ell(cx, yb - 12 * S, 2.8 * S, 8.5 * S), M); P.stamp(ell(cx, yb - 22 * S, 3.8 * S, 4 * S), A); hy = yb - 29 * S; hr = 5 * S; }
    else if (fa === 'biene') { P.stamp(ell(cx, yb - 14 * S, 9.5 * S * f.bw, 10.5 * S), M); if (!opt.mini) for (let i = 0; i < 3; i++) P.stamp(rect(cx - 11 * S, yb - 18 * S + i * 5 * S, 22 * S, Math.max(1, 2.2 * S)), A, { over: [M], keepSh: true }); P.stamp(poly([cx - 1.6 * S, yb - 4 * S, cx + 1.6 * S, yb - 4 * S, cx, yb + 1 * S]), BK, { flat: 1 }); hy = yb - 27 * S; hr = 7 * S; }
    else {
      P.stamp(ell(cx, yb - 12 * S, 5.2 * S, 10 * S), M);
      if (fa === 'wespe' && !opt.mini) { for (let i = 0; i < 3; i++) P.stamp(rect(cx - 6 * S, yb - 16 * S + i * 5 * S, 12 * S + 1, Math.max(1, 2 * S)), A, { over: [M], keepSh: true }); P.stamp(poly([cx - 2 * S, yb - 3 * S, cx + 2 * S, yb - 3 * S, cx, yb + 3 * S]), X); }
      P.stamp(ell(cx, yb - 24 * S, 5 * S, 5 * S), M);
    }
    if (!fe.o) ohr = 'fuehler';
    preHead(cx, hy, hr, hr); P.stamp(ell(cx, hy, hr, hr * 0.92), M); postHead(cx, hy, hr, hr);
    if (fa === 'muecke' && !B) P.stamp(lineC(cx, hy + hr * 0.5, cx - 2 * S, hy + hr + 7 * S, Math.max(0, 0.5 * S)), BK, { flat: 1 });
    face = { x: cx, y: hy, hr: hr, ex: 0.48, noMouth: true }; head = { x: cx, y: hy, rx: hr, ry: hr }; body = { x0: cx - 5 * S, x1: cx + 5 * S, y0: yb - 22 * S, y1: yb - 2 * S };
  } else if (arche === 'kaefer') {
    const brx = 13 * S * f.bw, bry = 12 * S * f.bh, byc = gy - bry - 2.5 * S, sp = has('spinne');
    const nl = sp ? 4 : 3;
    for (const d of [-1, 1]) for (let i = 0; i < nl; i++) { const y0 = byc - bry * 0.3 + i * bry * 0.38; P.stamp(bez(cx + d * brx * 0.6, y0, cx + d * (brx + (sp ? 9 : 5.5) * S), y0 - (sp ? 7 : 3) * S, cx + d * (brx + (sp ? 9 : 6) * S), Math.min(gy, y0 + (sp ? 9 : 6) * S), Math.max(0.6, 0.9 * S), 0.5), A, { flat: 2 }); }
    const fl = xs.find(v => v.startsWith('fl:')); if (fl) wings(fl.slice(3), cx, byc - bry * 0.5, 17 * S);
    P.stamp(ell(cx, byc, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (!sp && !opt.mini) for (let y = Math.round(byc - bry * 0.2); y <= byc + bry; y++) if (P.get(cx, y) === M) P.sh[y * G + Math.round(cx)] = 3;
    const hy = byc - bry * 0.78, hrx = brx * 0.6, hry = bry * 0.5;
    if (!fe.o) ohr = 'fuehler';
    preHead(cx, hy, hrx, hry);
    P.stamp(ell(cx, hy, hrx, hry), sp ? M : A);
    if (has('geweihhorn') || (T('kraft') && ev >= 0.5)) { P.stamp(cat(lineC(cx, hy - hry * 0.6, cx, hy - hry - 7 * S, 1.2 * S), lineC(cx, hy - hry - 6 * S, cx - 4 * S, hy - hry - 10 * S, 1 * S), lineC(cx, hy - hry - 6 * S, cx + 4 * S, hy - hry - 10 * S, 1 * S)), X); }
    if (has('sense') && !B) for (const d of [-1, 1]) P.stamp(bez(cx + d * brx * 0.7, byc - bry * 0.2, cx + d * (brx + 9 * S), byc - bry * 1.3, cx + d * (brx + 2 * S), byc - bry * 1.6, 1.8 * S, 0.6), E);
    if (!B && !opt.mini) for (const d of [-1, 1]) P.stamp(poly([cx + d * hrx * 0.3, hy + hry * 0.7, cx + d * hrx * 0.75, hy + hry * 0.6, cx + d * hrx * 0.35, hy + hry * 1.35]), WH, { flat: 0 });
    postHead(cx, hy, hrx, hry);
    face = { x: cx, y: hy - hry * 0.05, hr: hrx * 1.15, ex: 0.4, noMouth: true }; head = { x: cx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'pflanze') {
    const brx = 12 * S * f.bw, bry = 10.5 * S * f.bh, byc = gy - bry - 1.5 * S, top = byc - bry * 0.75;
    const nL = 2 + Math.round(ev * 3) + (c.n === 1 ? 1 : 0);
    for (let i = 0; i < nL; i++) { const a = -Math.PI * 0.86 + (nL === 1 ? 0.5 : i / (nL - 1)) * Math.PI * 0.72; P.stamp(leaf(cx, top, a, (10 + ev * 6) * S, (3 + ev * 1.2) * S), i % 2 ? E : M === 1 ? E : E); }
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.5, gy - 1.2 * Z, brx * 0.3, 1.6 * Z), A);
    const bodyMat = T('glut') || has('rumpfhell') ? L : M;
    P.stamp(ell(cx, byc, brx, bry), bodyMat === M ? M : L); body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (has('stachelkleid') && !opt.mini) { const rr = mulberry(c.fseed ^ 9); for (let i = 0; i < 12; i++) { const a = rr() * 6.28, q = 0.4 + rr() * 0.5; P.set(cx + Math.cos(a) * brx * q, byc + Math.sin(a) * bry * q, WH, 0); } }
    if (ev >= 0.5 || has('bluete')) { const fy = top - (4 + ev * 5) * S; P.stamp(lineC(cx, top, cx, fy, 0.6 * S), E, { flat: 2 }); if (ev >= 0.99 || has('bluete')) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.stamp(ell(cx + Math.cos(a) * 5.2 * S, fy + Math.sin(a) * 5.2 * S, 3.5 * S, 3.5 * S), X); } P.stamp(ell(cx, fy, 3 * S, 3 * S), A, { flat: 1 }); } else P.stamp(ell(cx, fy, 3.6 * S, 4.2 * S), X); }
    face = { x: cx, y: byc - bry * 0.05, hr: brx, ex: 0.42 }; head = { x: cx, y: byc, rx: brx, ry: bry };
  } else if (arche === 'baum') {
    const tw = 6.5 * S * f.bw;
    for (const d of [-1, 1]) { P.stamp(bez(cx + d * tw * 0.8, gy - 16 * S, cx + d * 14 * S, gy - 17 * S, cx + d * 17 * S, gy - 26 * S, 2 * S, 1.3 * S), A); P.stamp(ell(cx + d * 17 * S, gy - 27 * S, 4.5 * S, 4 * S), E); }
    P.stamp(cat(rect(cx - tw, gy - 27 * S, tw * 2 + 1, 26 * S), ell(cx - tw - 1 * S, gy - 1.5 * Z, 4 * S, 2 * Z), ell(cx + tw + 1 * S, gy - 1.5 * Z, 4 * S, 2 * Z)), A, { cx: cx, rx: tw * 1.4 });
    P.stamp(ell(cx - 9.5 * S, gy - 34 * S, 9.5 * S, 8 * S), E); P.stamp(ell(cx + 9.5 * S, gy - 34 * S, 9.5 * S, 8 * S), E); P.stamp(ell(cx, gy - 40 * S, 12 * S, 9.5 * S), M); P.stamp(ell(cx, gy - 31 * S, 8 * S, 5 * S), M, { sep: false });
    if (!opt.mini) { const rr = mulberry(c.fseed ^ 3); for (let i = 0; i < 5; i++) P.stamp(ell(cx + (rr() - 0.5) * 30 * S, gy - 36 * S - rr() * 9 * S, 1.6 * S, 1.6 * S), X, { over: [M, E], sep: false, flat: 1 }); }
    face = { x: cx, y: gy - 17 * S, hr: tw * 1.2, ex: 0.5 }; head = { x: cx, y: gy - 40 * S, rx: 12 * S, ry: 9 * S }; body = { x0: cx - tw, x1: cx + tw, y0: gy - 27 * S, y1: gy };
  } else if (arche === 'geist' || arche === 'glocke') {
    const gl = arche === 'glocke';
    const saum = gl ? 'glocke' : (fe.sm || vp(['wellen', 'fransen', 'spitze', 'mantel', 'tropf', 'zipfel', 'wellen'], 3, 0));
    const haube = fe.hb || (has('hut') ? 'spitzhut' : vp(['rund', 'kapuze', 'zipfel2', 'rund', 'antenne', 'rund', 'rund'], 5, 2));
    const armT = gl ? 'keine' : vp(['stummel', 'aermel', 'keine', 'hoch', 'stummel'], 2, 1);
    const rx = 13 * S * f.bw * vp([1, 0.86, 1.12, 0.95], 3, 0), ry = 13 * S * f.bh * vp([1, 1.12, 0.92], 2, 1), cyG = gy - 7 * Z - ry * 1.15 + (gl ? 3 * Z : 0);
    const fl = xs.find(v => v.startsWith('fl:')); if (fl) wings(fl.slice(3), cx, cyG, 19 * S);
    for (const d of [-1, 1]) {
      if (armT === 'stummel') P.stamp(ell(cx + d * rx * 1.08, cyG + ry * 0.3, rx * 0.28, ry * 0.2), M);
      else if (armT === 'aermel') P.stamp(poly([cx + d * rx * 0.8, cyG - ry * 0.1, cx + d * (rx + 7 * S), cyG + ry * 0.5, cx + d * (rx + 4 * S), cyG + ry * 0.95, cx + d * rx * 0.7, cyG + ry * 0.5]), M);
      else if (armT === 'hoch') P.stamp(ell(cx + d * rx * 1.1, cyG - ry * 0.45, rx * 0.22, ry * 0.32), M);
    }
    if (gl) { P.stamp(lineC(cx, cyG + ry * 0.6, cx, cyG + ry * 1.35, 0.7 * S), BK, { flat: 1 }); P.stamp(ell(cx, cyG + ry * 1.4, 3 * S, 3 * S), X); P.stamp(ell(cx, cyG - ry * 1.05, 3 * S, 3 * S), A); }
    else if (haube === 'kapuze') P.stamp(bez(cx, cyG - ry * 0.8, cx + 2 * S, cyG - ry * 1.6, cx + 8 * S, cyG - ry * 1.3, 3.5 * S, 1 * S), M);
    else if (haube === 'zipfel2') for (const d of [-1, 1]) P.stamp(poly([cx + d * rx * 0.25, cyG - ry * 0.8, cx + d * rx * 0.85, cyG - ry * 0.55, cx + d * rx * 0.8, cyG - ry * 1.4]), M);
    else if (haube === 'antenne') { P.stamp(lineC(cx, cyG - ry * 0.9, cx + 2 * S, cyG - ry * 1.5, Math.max(0, 0.5 * S)), M, { flat: 2 }); P.stamp(ell(cx + 2 * S, cyG - ry * 1.6, 2.4 * S, 2.4 * S), X, { flat: 1 }); }
    if (!fe.o) ohr = gl ? 'none' : (T('schatten') && vi % 4 === 1 && haube === 'rund' ? 'horn' : 'none');
    preHead(cx, cyG, rx, ry);
    const top = ell(cx, cyG, rx, ry); let form;
    switch (saum) {
      case 'glocke': form = cat(ell(cx, cyG, rx * 0.9, ry), poly([cx - rx * 0.9, cyG, cx + rx * 0.9, cyG, cx + rx * 1.25, cyG + ry * 0.95, cx - rx * 1.25, cyG + ry * 0.95])); break;
      case 'fransen': form = cat(top, rect(cx - rx, cyG, rx * 2 + 1, ry * 0.6), bez(cx - rx * 0.6, cyG + ry * 0.5, cx - rx * 0.7, cyG + ry * 1.2, cx - rx * 0.5, cyG + ry * 1.5, rx * 0.32, 1), bez(cx, cyG + ry * 0.5, cx + 1 * S, cyG + ry * 1.0, cx, cyG + ry * 1.25, rx * 0.32, 1), bez(cx + rx * 0.6, cyG + ry * 0.5, cx + rx * 0.7, cyG + ry * 1.3, cx + rx * 0.8, cyG + ry * 1.6, rx * 0.32, 1)); break;
      case 'spitze': form = cat(top, bez(cx, cyG + ry * 0.3, cx + rx * 0.2, cyG + ry * 1.3, cx + f.tailDir * rx * 0.95, cyG + ry * 1.5, rx * 0.85, 1 * S)); break;
      case 'mantel': form = cat(top, poly([cx - rx, cyG, cx + rx, cyG, cx + rx * 1.4, cyG + ry * 1.15, cx - rx * 1.4, cyG + ry * 1.15])); break;
      case 'tropf': form = cat(top, poly([cx - rx * 0.97, cyG + ry * 0.2, cx + rx * 0.97, cyG + ry * 0.2, cx, cyG + ry * 1.7])); break;
      case 'zipfel': form = cat(top, poly([cx - rx, cyG, cx + rx, cyG, cx + rx, cyG + ry * 0.6, cx + rx * 0.5, cyG + ry * 1.35, cx, cyG + ry * 0.7, cx - rx * 0.5, cyG + ry * 1.35, cx - rx, cyG + ry * 0.6])); break;
      default: form = cat(top, poly([cx - rx, cyG, cx + rx, cyG, cx + rx, cyG + ry * 1.15, cx + rx * 0.66, cyG + ry * 0.82, cx + rx * 0.33, cyG + ry * 1.15, cx, cyG + ry * 0.82, cx - rx * 0.33, cyG + ry * 1.15, cx - rx * 0.66, cyG + ry * 0.82, cx - rx, cyG + ry * 1.15]));
    }
    P.stamp(form, M, { cy: cyG, ry: ry * 1.1 });
    if (gl) P.stamp(rect(cx - rx * 1.25, cyG + ry * 0.8, rx * 2.5 + 1, Math.max(1, 2 * S)), A, { over: [M], sep: false, flat: 2 });
    body = { x0: cx - rx, x1: cx + rx, y0: cyG - ry, y1: cyG + ry };
    if (haube === 'spitzhut') { P.stamp(ell(cx, cyG - ry * 0.8, rx * 1.1, 2.4 * S), A); P.stamp(poly([cx - rx * 0.6, cyG - ry * 0.8, cx + rx * 0.6, cyG - ry * 0.8, cx + rx * 0.2, cyG - ry * 1.9]), A); }
    if (has('laterne')) { P.stamp(ell(cx + rx * 1.3, cyG + ry * 0.6, 3.5 * S, 4.2 * S), E); P.stamp(ell(cx + rx * 1.3, cyG + ry * 0.65, 1.6 * S, 2 * S), X, { over: [E], sep: false, flat: 1 }); }
    if (T('glut') && !has('laterne')) for (const d of [-1, 1]) flame(cx + d * rx * 1.45, cyG - ry * 0.2, 5 * S);
    if (T('frost') && !opt.mini) for (const d of [-1, 1]) P.stamp(star(cx + d * rx * 1.4, cyG - ry * 0.5, 3 * S, 1 * S, 4, 0), X, { flat: 1 });
    postHead(cx, cyG, rx, ry);
    if (ev >= 0.5 && !fe.m) mund = vp(['open', 'fang', 'zickzack', 'line'], 1, 0);
    face = { x: cx, y: cyG - ry * 0.05, hr: rx, ex: 0.42, big: 1.15 }; head = { x: cx, y: cyG, rx, ry }; neck = { x: cx, y: cyG + ry * 0.55, w: rx * 0.8 };
  } else if (arche === 'wolke') {
    const cyW = gy - 20 * S - 4 * Z, k = S;
    P.stamp(cat(ell(cx - 10 * k, cyW + 2 * k, 8 * k, 7.5 * k), ell(cx + 10 * k, cyW + 2 * k, 8 * k, 7.5 * k), ell(cx - 4 * k, cyW - 5 * k, 9 * k, 8 * k), ell(cx + 5 * k, cyW - 4 * k, 8.5 * k, 7.5 * k), ell(cx, cyW + 4 * k, 11 * k, 7.5 * k)), M, { cy: cyW, ry: 13 * k });
    P.stamp(ell(cx - 12 * k, cyW + 4 * k, 4.5 * k, 3.6 * k), M); P.stamp(ell(cx + 12.5 * k, cyW + 4.5 * k, 4.2 * k, 3.4 * k), M);
    if (ev >= 0.5) for (let i = -1; i <= 1; i++) P.stamp(ell(cx + i * 7 * k, cyW + 10 * k, 5 * k, 3 * k), A, { under: true });
    if (ev >= 0.99 || T('funke')) for (const d of [-1, 1]) P.stamp(poly([cx + d * 6 * k, cyW + 11 * k, cx + d * 9 * k, cyW + 11 * k, cx + d * 6.5 * k, cyW + 15 * k, cx + d * 9 * k, cyW + 15 * k, cx + d * 4 * k, cyW + 21 * k, cx + d * 5.5 * k, cyW + 16.5 * k, cx + d * 3.5 * k, cyW + 16.5 * k]), X, { flat: 1 });
    if (T('moder') && !opt.mini) for (let i = 0; i < 4; i++) P.stamp(ell(cx - 14 * k + i * 9.5 * k, cyW + 14 * k + (i % 2) * 3 * k, 1.8 * k, 1.8 * k), X);
    body = { x0: cx - 17 * k, x1: cx + 17 * k, y0: cyW - 12 * k, y1: cyW + 11 * k };
    face = { x: cx, y: cyW + 0.5 * k, hr: 11 * k, ex: 0.4 }; head = { x: cx, y: cyW - 2 * k, rx: 12 * k, ry: 10 * k }; postHead(cx, cyW - 3 * k, 10 * k, 9 * k);
  } else if (arche === 'golem') {
    const rumpf = fe.r || (has('truhe') ? 'block' : vp(['oktagon', 'kugel', 'block', 'trapez', 'stapel', 'oktagon', 'kugel'], 5, 1));
    const armT = vp(['faust', 'saeule', 'duenn', 'schweb', 'faust'], 3, 0), schulter = vp(['zacken', 'kristall', 'none', 'moos', 'rohr'], 2, 1);
    const brx = 13 * S * f.bw * vp([1, 0.9, 1.08], 1, 0), bry = 12 * S * f.bh * vp([1, 1.1, 0.9, 1], 3, 0), lg = 6 * S, byc = gy - lg - bry + 2 * S;
    for (const d of [-1, 1]) P.stamp(rect(cx + (d < 0 ? -brx * 0.8 : brx * 0.22), gy - lg - 1, brx * 0.6, lg + 1), A);
    for (const d of [-1, 1]) {
      if (armT === 'saeule') { P.stamp(rect(cx + (d < 0 ? -(brx + 7 * S) : brx + 1 * S), byc - bry * 0.4, 6 * S + 1, bry * 1.4), M); P.stamp(rect(cx + (d < 0 ? -(brx + 7.5 * S) : brx + 0.5 * S), byc + bry * 0.8, 7 * S + 1, 3 * S), A); }
      else if (armT === 'duenn') { P.stamp(bez(cx + d * brx * 0.9, byc - bry * 0.4, cx + d * (brx + 9 * S), byc, cx + d * (brx + 6 * S), byc + bry * 0.9, 1.8 * S, 1.4 * S), M); if (!opt.mini) for (let i = -1; i <= 1; i++) P.set(cx + d * (brx + 6 * S) + i * 1.5 * S, byc + bry * 0.9 + 2 * S, WH, 0); }
      else if (armT === 'schweb') P.stamp(ell(cx + d * (brx + 6.5 * S), byc + bry * 0.25, 4.6 * S, 4.6 * S), A);
      else { P.stamp(ell(cx + d * (brx + 4 * S), byc + 1 * S, 4.8 * S, 9.5 * S), M); P.stamp(ell(cx + d * (brx + 4.6 * S), byc + 10 * S, 5.6 * S, 4.6 * S), A); }
    }
    const sepHead = vi % 5 > 1 && !has('kopflos');
    if (sepHead) { const hy = byc - bry - 3 * S, hrx = 7.5 * S * f.hw, hry = 6.2 * S; if (!fe.o) ohr = vp(['none', 'horn', 'none', 'spitz'], 1, 0); preHead(cx, hy, hrx, hry); P.stamp(vi % 2 ? ell(cx, hy, hrx, hry) : poly([cx - hrx, hy - hry * 0.5, cx - hrx * 0.6, hy - hry, cx + hrx * 0.6, hy - hry, cx + hrx, hy - hry * 0.5, cx + hrx, hy + hry, cx - hrx, hy + hry]), M); head = { x: cx, y: hy, rx: hrx, ry: hry }; face = { x: cx, y: hy + hry * 0.05, hr: hrx, ex: 0.45, noMouth: true }; }
    if (rumpf === 'kugel') P.stamp(ell(cx, byc, brx * 1.02, bry), M);
    else if (rumpf === 'block') P.stamp(rect(cx - brx * 0.92, byc - bry * 0.95, brx * 1.84 + 1, bry * 1.9), M, { cx: cx, rx: brx * 1.2 });
    else if (rumpf === 'trapez') P.stamp(poly([cx - brx * 1.1, byc - bry, cx + brx * 1.1, byc - bry, cx + brx * 0.6, byc + bry, cx - brx * 0.6, byc + bry]), M);
    else if (rumpf === 'stapel') { P.stamp(ell(cx, byc + bry * 0.45, brx, bry * 0.6), M); P.stamp(ell(cx + 1 * S, byc - bry * 0.42, brx * 0.82, bry * 0.58), M); }
    else P.stamp(poly([cx - brx * 0.62, byc - bry, cx + brx * 0.62, byc - bry, cx + brx, byc - bry * 0.42, cx + brx, byc + bry * 0.5, cx + brx * 0.62, byc + bry, cx - brx * 0.62, byc + bry, cx - brx, byc + bry * 0.5, cx - brx, byc - bry * 0.42]), M);
    body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (!sepHead) { head = { x: cx, y: byc - bry * 0.3, rx: brx, ry: bry * 0.7 }; face = { x: cx, y: byc - bry * 0.25, hr: brx * 0.9, ex: 0.42, noMouth: false }; }
    const kr = T('licht') || T('frost') || has('kristall');
    for (const d of [-1, 1]) {
      if (schulter === 'moos' && !kr) P.stamp(ell(cx + d * brx * 0.72, byc - bry * 0.92, 4.6 * S, 3 * S), E);
      else if (schulter === 'rohr' && !kr) { P.stamp(rect(cx + d * brx * 0.62 - 1.5 * S, byc - bry - 5 * S, 3 * S + 1, 6 * S), A); P.stamp(ell(cx + d * brx * 0.62, byc - bry - 5.5 * S, 1.6 * S, 1.2 * S), X, { flat: 1 }); }
      else if (schulter !== 'none' || kr) P.stamp(poly([cx + d * brx * 0.45, byc - bry * 0.9, cx + d * brx * 1.05, byc - bry * 0.45, cx + d * (brx + 2 * S), byc - bry - (3 + ev * 4) * S]), kr || schulter === 'kristall' ? X : A);
    }
    if (!opt.mini) { const y0 = Math.round(byc + bry * 0.1); for (let i = 0; i < 6 * S; i++) { const x = Math.round(cx + brx * 0.3 + (i % 2)), y = y0 + i; if (P.get(x, y) === M) P.sh[y * G + x] = 3; } }
    if ((ev >= 0.99 || has('rune')) && !B) P.stamp(star(cx, byc + bry * 0.35, 3.6 * S, 1.6 * S, 4, Math.PI / 4), X, { sep: false, flat: 1 });
    if (has('truhe') && !B) { P.stamp(rect(cx - brx, byc - 1, brx * 2 + 1, Math.max(1, 2 * S)), BK, { over: [M], sep: false, flat: 1 }); for (let i = -2; i <= 2; i++) P.stamp(poly([cx + i * brx * 0.38 - 1.5 * S, byc + 1, cx + i * brx * 0.38 + 1.5 * S, byc + 1, cx + i * brx * 0.38, byc + 4.5 * S]), WH, { flat: 0, sep: false }); }
    if (!fe.a && !has('truhe')) auge = vp(['glow', 'round', 'glow', 'zyklop', 'dot'], 2, 0) === 'zyklop' ? 'glow' : vp(['glow', 'round', 'glow', 'glow', 'dot'], 2, 0);
    if (!fe.a && !has('truhe') && vi % 5 === 3 && face) face.single = true;
    if (sepHead) postHead(cx, head.y, head.rx, head.ry);
  } else if (arche === 'pilz' || arche === 'qualle') {
    const q = arche === 'qualle';
    const crx = 15 * S * f.bw, cry = (q ? 13 : 11) * S * f.hh, srx = 8 * S, sry = 8.5 * S;
    const syc = gy - sry - 1.5 * Z, cyc = q ? gy - 24 * S - 3 * Z : syc - sry * 0.5;
    const cap = () => { const e = ell(cx, cyc, crx, cry), o = []; for (let i = 0; i < e.length; i += 2) if (e[i + 1] <= cyc + 1.5) o.push(e[i], e[i + 1]); return o; };
    if (q) { const n = 4 + Math.round(ev * 2); for (let i = 0; i < n; i++) { const x = cx - crx * 0.75 + i * crx * 1.5 / (n - 1), w = (i % 2 ? 1 : -1) * 3.5 * S; P.stamp(bez(x, cyc, x + w, cyc + 10 * S, x - w * 0.6, cyc + (17 + (i % 2) * 4) * S, 1.7 * S, 0.8 * S), i % 2 ? L : A); } P.stamp(cap(), M, { cy: cyc - cry * 0.4, ry: cry * 0.7 }); P.stamp(ell(cx, cyc + 1, crx, 2.4 * S), L, { sep: false }); face = { x: cx, y: cyc - cry * 0.32, hr: crx * 0.75, ex: 0.42 }; head = { x: cx, y: cyc - cry * 0.4, rx: crx, ry: cry * 0.6 }; body = { x0: cx - crx, x1: cx + crx, y0: cyc - cry, y1: cyc }; if (ev >= 0.99 && !fe.o) { ohr = 'none'; for (let i = -1; i <= 1; i++) P.stamp(poly([cx + i * crx * 0.45 - 2 * S, cyc - cry * 0.85 + Math.abs(i) * 3 * S, cx + i * crx * 0.45 + 2 * S, cyc - cry * 0.85 + Math.abs(i) * 3 * S, cx + i * crx * 0.55, cyc - cry * 1.4 + Math.abs(i) * 3 * S]), A, { under: true }); } }
    else {
      for (const d of [-1, 1]) P.stamp(ell(cx + d * srx * 0.55, gy - 1.2 * Z, srx * 0.36, 1.6 * Z), A);
      if (ev >= 0.5) { P.stamp(ell(cx + 13 * S, gy - 6 * S, 3 * S, 4.5 * S), L); const e2 = ell(cx + 13 * S, gy - 10 * S, 6 * S, 4.5 * S), o2 = []; for (let i = 0; i < e2.length; i += 2) if (e2[i + 1] <= gy - 9.5 * S) o2.push(e2[i], e2[i + 1]); P.stamp(o2, M); }
      P.stamp(ell(cx, syc, srx, sry), L); body = { x0: cx - crx, x1: cx + crx, y0: cyc - cry, y1: cyc };
      if (ev >= 0.99) P.stamp(ell(cx, cyc + 2.5 * S, crx * 0.75, 2.6 * S), A);
      P.stamp(cap(), M, { cy: cyc - cry * 0.4, ry: cry * 0.7 });
      if (!opt.mini) { const rr = mulberry(c.fseed ^ 21); for (let i = 0; i < 6; i++) P.stamp(ell(cx + (rr() - 0.5) * crx * 1.6, cyc - cry * (0.25 + rr() * 0.6), 2.2 * S, 1.8 * S), T('licht') ? X : WH, { over: [M], sep: false, flat: T('licht') ? 1 : 0 }); }
      face = { x: cx, y: syc + sry * 0.05, hr: srx, ex: 0.45 }; head = { x: cx, y: cyc - cry * 0.4, rx: crx, ry: cry * 0.6 };
    }
  } else if (arche === 'stern') {
    const sv = has('seestern') ? 'seestern' : has('flocke') ? 'flocke' : has('sonne') ? 'sonne' : has('mond') ? 'mond' : has('komet') ? 'komet' : 'stern';
    const cyS = gy - 18 * S - 3 * Z, ro = 16 * S, n = has('sechs') ? 6 : has('vier') ? 4 : has('acht') ? 8 : 5;
    body = { x0: cx - ro * 0.5, x1: cx + ro * 0.5, y0: cyS - ro * 0.5, y1: cyS + ro * 0.5 };
    if (sv === 'seestern') {
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.stamp(bez(cx, cyS, cx + Math.cos(a) * ro * 0.6, cyS + Math.sin(a) * ro * 0.6, cx + Math.cos(a + 0.18) * ro * (1.0 + ev * 0.12), cyS + Math.sin(a + 0.18) * ro * (1.0 + ev * 0.12), 5.4 * S, 2.3 * S), M); }
      P.stamp(ell(cx, cyS, ro * 0.42, ro * 0.42), M, { sep: false });
      if (!opt.mini) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; for (let k = 1; k <= 2; k++) P.stamp(ell(cx + Math.cos(a) * ro * 0.33 * k + Math.cos(a) * 3 * S, cyS + Math.sin(a) * ro * 0.33 * k + Math.sin(a) * 3 * S, 1.2 * S, 1.2 * S), X, { over: [M], keepSh: true }); }
    } else if (sv === 'flocke') {
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3, ex2 = cx + Math.cos(a) * ro, ey = cyS + Math.sin(a) * ro; P.stamp(lineC(cx, cyS, ex2, ey, 1.2 * S), i % 2 ? L : M); for (const q of [0.5, 0.78]) for (const d of [-1, 1]) P.stamp(lineC(cx + Math.cos(a) * ro * q, cyS + Math.sin(a) * ro * q, cx + Math.cos(a) * ro * q + Math.cos(a + d * 1.0) * ro * 0.26, cyS + Math.sin(a) * ro * q + Math.sin(a + d * 1.0) * ro * 0.26, Math.max(0, 0.6 * S)), X, { flat: 1 }); }
      P.stamp(star(cx, cyS, ro * 0.5, ro * 0.43, 6, 0), M);
    } else if (sv === 'sonne') {
      const nr = 8 + Math.round(ev * 4);
      for (let i = 0; i < nr; i++) { const a = i * Math.PI * 2 / nr, w = 0.2; P.stamp(poly([cx + Math.cos(a - w) * ro * 0.6, cyS + Math.sin(a - w) * ro * 0.6, cx + Math.cos(a) * ro * (i % 2 ? 1.05 : 0.9), cyS + Math.sin(a) * ro * (i % 2 ? 1.05 : 0.9), cx + Math.cos(a + w) * ro * 0.6, cyS + Math.sin(a + w) * ro * 0.6]), i % 2 ? X : A); }
      P.stamp(ell(cx, cyS, ro * 0.62, ro * 0.62), M);
    } else if (sv === 'mond') {
      const e = ell(cx, cyS, ro * 0.85, ro * 0.85), o = []; for (let i = 0; i < e.length; i += 2) { const dx = (e[i] - (cx - ro * 0.42)) / (ro * 0.75), dy = (e[i + 1] - (cyS - ro * 0.12)) / (ro * 0.75); if (dx * dx + dy * dy > 1) o.push(e[i], e[i + 1]); }
      P.stamp(o, M, { cx: cx, cy: cyS, rx: ro, ry: ro });
      for (let i = 0; i < 1 + Math.round(ev * 2); i++) P.stamp(star(cx - ro * 0.45 + i * 3 * S, cyS - ro * 0.2 + i * 6 * S, 3 * S, 1.2 * S, 4, 0), X, { flat: 1 });
      face = { x: cx + ro * 0.42, y: cyS + ro * 0.05, hr: ro * 0.45, single: true }; head = { x: cx + ro * 0.3, y: cyS - ro * 0.6, rx: ro * 0.3, ry: ro * 0.3 };
    } else {
      if (sv === 'komet') for (let i = -1; i <= 1; i++) P.stamp(bez(cx + ro * 0.2, cyS - ro * 0.1 + i * ro * 0.3, cx + ro * 0.9, cyS - ro * 0.5 + i * ro * 0.3, cx + ro * (1.5 - Math.abs(i) * 0.25), cyS - ro * (0.95 - Math.abs(i) * 0.1) + i * ro * 0.3, 3 * S, 0.6 * S), i ? X : L);
      const rs = sv === 'komet' ? ro * 0.72 : ro, ox = sv === 'komet' ? -ro * 0.25 : 0, oy = sv === 'komet' ? ro * 0.15 : 0;
      if (ev >= 0.5 && sv !== 'komet') P.stamp(star(cx, cyS, ro * 1.12, ro * 0.5, n, -Math.PI / 2 + Math.PI / n), A);
      P.stamp(star(cx + ox, cyS + oy, rs, rs * 0.52, n, -Math.PI / 2), M);
      P.stamp(ell(cx + ox, cyS + oy, rs * 0.5, rs * 0.5), M, { sep: false });
      if (ev >= 0.99 && !opt.mini) for (let i = 0; i < 4; i++) { const a = f.v1 * 6 + i * Math.PI / 2; P.stamp(star(cx + Math.cos(a) * ro * 1.35, cyS + Math.sin(a) * ro * 1.1, 2.6 * S, 1 * S, 4, 0), X, { flat: 1 }); }
      face = { x: cx + ox, y: cyS + oy - rs * 0.02, hr: rs * 0.55, ex: 0.45 }; head = { x: cx + ox, y: cyS + oy, rx: rs * 0.5, ry: rs * 0.5 };
    }
    if (!face) { face = { x: cx, y: cyS - ro * 0.02, hr: ro * 0.5, ex: 0.45 }; head = { x: cx, y: cyS, rx: ro * 0.5, ry: ro * 0.5 }; }
  } else if (arche === 'krebs') {
    const brx = 14 * S * f.bw, bry = 8.5 * S * f.bh, byc = gy - 5 * S - bry;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P.stamp(bez(cx + d * brx * 0.7, byc + bry * 0.3, cx + d * (brx + (3 + i * 2) * S), byc + bry * 0.2, cx + d * (brx + (2 + i * 3) * S), gy, Math.max(0.6, 1 * S), 0.5), A, { flat: 2 });
    if (has('schwanz')) { P.stamp(bez(cx, byc - bry * 0.6, cx + 17 * S, byc - bry - 15 * S, cx + 2 * S, byc - bry - 17 * S, 3.2 * S, 2.2 * S), M); P.stamp(poly([cx + 3 * S, byc - bry - 19 * S, cx - 5 * S, byc - bry - 14 * S, cx + 2 * S, byc - bry - 14.5 * S]), X); }
    for (const d of [-1, 1]) { P.stamp(bez(cx + d * brx * 0.75, byc, cx + d * (brx + 8 * S), byc + 1 * S, cx + d * (brx + 6 * S), byc - 9 * S, 2 * S, 2 * S), M); const kx = cx + d * (brx + 6 * S), ky = byc - (11 + ev * 2) * S, kr = (4.6 + ev * 1.6) * S; P.stamp(ell(kx, ky, kr, kr * 0.85), A); P.stamp(poly([kx - d * kr * 0.2, ky - kr * 0.2, kx - d * kr * 1.2, ky - kr * 1.25, kx + d * kr * 0.3, ky - kr * 0.7]), A); if (!opt.mini) P.stamp(lineC(kx - d * kr * 0.1, ky - kr * 0.1, kx - d * kr * 0.9, ky - kr * 0.8, 0), BK, { over: [A], sep: false, flat: 1 }); }
    for (const d of [-1, 1]) { P.stamp(lineC(cx + d * 4 * S, byc - bry * 0.7, cx + d * 4.5 * S, byc - bry - 4.5 * S, 0.5 * S), M); if (!B) { P.stamp(ell(cx + d * 4.5 * S, byc - bry - 5 * S, 2.3 * S, 2.3 * S), WH, { flat: 0 }); P.set(cx + d * 4.5 * S, byc - bry - 5 * S, BK, 1); if (!opt.mini) P.set(cx + d * 4.5 * S, byc - bry - 5 * S + 1, BK, 1); } else P.stamp(ell(cx + d * 4.5 * S, byc - bry - 5 * S, 2.3 * S, 2.3 * S), M); }
    P.stamp(ell(cx, byc, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
    if (!B) { P.stamp(ell(cx, byc + bry * 0.6, brx * 0.7, bry * 0.42), L, { over: [M], sep: false, cx: cx, cy: byc, rx: brx, ry: bry }); mouthAt(cx, byc + bry * 0.1, brx); }
    head = { x: cx, y: byc, rx: brx, ry: bry };
  } else if (arche === 'schnecke') {
    const s = S, mu = has('muschel');
    if (mu) { const ry = 12 * s, yc = gy - ry - 1 * Z; P.stamp(ell(cx, yc + 3 * s, 15 * s, ry * 0.75), A); P.stamp(ell(cx, yc - 1 * s, 14 * s, ry * 0.78), M); if (!opt.mini) for (let i = -2; i <= 2; i++) for (let y = Math.round(yc - ry); y < yc + 2 * s; y++) { const x = Math.round(cx + i * 4.5 * s * (0.4 + (y - (yc - ry)) / ry * 0.7)); if (P.get(x, y) === M) P.sh[y * G + x] = 2; } P.stamp(ell(cx, yc + 3.5 * s, 9 * s, 3 * s), BK, { sep: false, flat: 1 }); face = { x: cx, y: yc + 3.5 * s, hr: 8 * s, ex: 0.5, noMouth: true }; if (!fe.a) auge = 'glow'; if (ev >= 0.5) P.stamp(ell(cx, yc + 5 * s, 2.6 * s, 2.6 * s), X, { sep: false, flat: 1 }); body = { x0: cx - 14 * s, x1: cx + 14 * s, y0: yc - ry, y1: yc + ry }; head = { x: cx, y: yc, rx: 14 * s, ry: ry }; }
    else {
      const d = -1;
      P.stamp(ell(cx + 5 * s, gy - 15 * s, 12.5 * s * f.bw, 12 * s), A); if (!opt.mini) { P.stamp(ell(cx + 6 * s, gy - 14 * s, 7.5 * s, 7 * s), A); P.stamp(ell(cx + 6.5 * s, gy - 13.5 * s, 3.2 * s, 3 * s), A); }
      if (ev >= 0.5) for (let i = 0; i < 3; i++) P.stamp(poly([cx + (i * 6 - 2) * s, gy - 25 * s + Math.abs(i - 1) * 2 * s, cx + (i * 6 + 3) * s, gy - 25 * s + Math.abs(i - 1) * 2 * s, cx + (i * 6 + 1) * s, gy - 31 * s + Math.abs(i - 1) * 2 * s]), T('glut') ? E : X, { under: true });
      P.stamp(ell(cx - 2 * s, gy - 4.5 * s, 16 * s, 4.5 * s), M);
      const hx = cx - 12.5 * s, hy = gy - 12 * s;
      for (const dd of [-1, 1]) { P.stamp(lineC(hx + dd * 2.5 * s, hy - 4 * s, hx + dd * 3.5 * s, hy - 10 * s, 0.5 * s), M); if (!B) { P.stamp(ell(hx + dd * 3.5 * s, hy - 11 * s, 2.2 * s, 2.2 * s), WH, { flat: 0 }); P.set(hx + dd * 3.5 * s, hy - 11 * s, BK, 1); } }
      P.stamp(ell(hx, hy, 6.3 * s, 7.2 * s), M);
      if (!B) mouthAt(hx, hy + 1 * s, 7 * s);
      body = { x0: cx - 8 * s, x1: cx + 18 * s, y0: gy - 27 * s, y1: gy }; head = { x: hx, y: hy, rx: 6 * s, ry: 7 * s };
    }
  } else if (arche === 'echse') {
    const bl = 17 * S * f.bw, bh = 6.2 * S * f.bh, bx = cx + 1 * S, by = gy - bh - 3.5 * S, rg = has('ringel');
    if (rg) P.stamp(cat(bez(bx + bl * 0.7, by, bx + bl + 9 * S, by + 1 * S, bx + bl + 7 * S, by - 8 * S, bh * 0.8, 2 * S), bez(bx + bl + 7 * S, by - 8 * S, bx + bl + 3 * S, by - 12 * S, bx + bl + 2 * S, by - 7 * S, 2 * S, 1.2 * S)), M);
    else { P.stamp(bez(bx + bl * 0.7, by, bx + bl + 7 * S, by + 3 * S, bx + bl + 12 * S, by - 3 * S, bh * 0.85, 1 * S), M); if (schweif === 'keule') P.stamp(ell(bx + bl + 12 * S, by - 3 * S, 3 * S, 3 * S), A); }
    for (const x of [bx - bl * 0.42, bx + bl * 0.55]) P.stamp(cat(lineC(x, by + bh * 0.2, x + 2.5 * S, gy - 1, 1.5 * S), rect(x + 0.5 * S, gy - 1, 5 * S, 1)), M, { flat: 2 });
    P.stamp(ell(bx, by, bl, bh), M); body = { x0: bx - bl, x1: bx + bl, y0: by - bh, y1: by + bh };
    P.stamp(ell(bx, by + bh * 0.6, bl * 0.85, bh * 0.5), L, { over: [M], sep: false, cx: bx, cy: by, rx: bl, ry: bh });
    if (has('stacheln') || ev >= 0.5) for (let i = 0; i < 5; i++) { const x = bx - bl * 0.6 + i * bl * 0.3; P.stamp(poly([x - 2 * S, by - bh * 0.8, x + 2 * S, by - bh * 0.8, x + 0.5 * S, by - bh - (3 + ev * 3) * S]), A); }
    for (const x of [bx - bl * 0.62, bx + bl * 0.32]) P.stamp(cat(lineC(x, by + bh * 0.4, x - 2 * S, gy - 1, 1.8 * S), rect(x - 5 * S, gy - 1, 5.5 * S, 1)), M);
    const hx = bx - bl * 0.98, hy = by - bh * 0.3, hrx = 7.4 * S * f.hw, hry = 5.8 * S * f.hh;
    if (!fe.o) ohr = T('erz') ? 'horn' : T('flut') ? 'flosse' : 'none';
    preHead(hx, hy, hrx, hry);
    P.stamp(cat(ell(hx, hy, hrx, hry), ell(hx - hrx * 0.95, hy + hry * 0.3, hrx * (0.7 + ev * 0.25), hry * 0.62)), M);
    if (!opt.mini && !B) { for (let i = 0; i < hrx * 1.5; i++) P.set(hx - hrx * 1.6 + i, hy + hry * 0.5, BK, 1); if (ev >= 0.99) for (let i = 0; i < 3; i++) P.set(hx - hrx * 1.4 + i * 2.2, hy + hry * 0.5 + 1, WH, 0); }
    postHead(hx, hy, hrx, hry);
    if (!fe.a && auge !== 'fierce') auge = 'schlitz';
    face = { x: hx + hrx * 0.15, y: hy - hry * 0.3, hr: hrx * 1.1, single: true }; head = { x: hx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'frosch') {
    const brx = 13.5 * S * f.bw, bry = 10 * S * f.bh, by = gy - bry - 1.5 * S;
    body = { x0: cx - brx, x1: cx + brx, y0: by - bry, y1: by + bry };
    if (has('quappe') && ev === 0) {
      P.stamp(poly([cx + brx * 0.5, by, cx + brx + 9 * S, by - 7 * S, cx + brx + 6 * S, by, cx + brx + 9 * S, by + 7 * S]), A);
      P.stamp(ell(cx - 2 * S, by, brx * 0.85, bry * 0.9), M); if (!B) P.stamp(ell(cx - 2 * S, by + bry * 0.45, brx * 0.55, bry * 0.4), L, { over: [M], sep: false });
      face = { x: cx - 3 * S, y: by - bry * 0.1, hr: brx * 0.85 }; head = { x: cx - 2 * S, y: by, rx: brx * 0.85, ry: bry * 0.9 };
    } else {
      for (const d of [-1, 1]) { P.stamp(ell(cx + d * brx * 0.98, by + bry * 0.4, brx * 0.36, bry * 0.55), M); P.stamp(ell(cx + d * brx * 1.1, gy - 1.3 * Z, brx * 0.42, 1.6 * Z), A); }
      for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.52, by - bry * 0.78, brx * 0.34, brx * 0.34), M);
      P.stamp(ell(cx, by, brx, bry), M);
      if (!B) P.stamp(ell(cx, by + bry * 0.45, brx * 0.72, bry * 0.5), L, { over: [M], sep: false, cx: cx, cy: by, rx: brx, ry: bry });
      if (has('kehle') && !B && ev > 0) P.stamp(ell(cx, by + bry * 0.4, brx * 0.42, bry * 0.36), X, { over: [L, M], sep: false });
      for (const d of [-1, 1]) P.stamp(cat(lineC(cx + d * brx * 0.32, by + bry * 0.3, cx + d * brx * 0.38, gy - 1, 1.5 * S), rect(cx + d * brx * 0.38 - 2 * S, gy - 1, 4 * S + 1, 1)), M);
      if (!B && !opt.mini) for (let x = Math.round(cx - brx * 0.62); x <= cx + brx * 0.62; x++) { const t = (x - cx) / (brx * 0.62); P.set(x, by - bry * 0.08 + Math.round((1 - t * t) * 1.5 * S), BK, 1); }
      face = { x: cx, y: by - bry * 0.82, hr: brx * 0.62, ex: 0.84, noMouth: true }; head = { x: cx, y: by - bry * 0.3, rx: brx, ry: bry * 0.8 };
    }
  } else if (arche === 'krake') {
    const hrx = 12 * S * f.hw, hry = 12.5 * S * f.hh, hy = gy - 11 * S - hry * 0.9;
    for (let i = 2; i >= 0; i--) for (const d of [-1, 1]) { const x0 = cx + d * (2 + i * 3.5) * S, y0 = hy + hry * 0.6; P.stamp(bez(x0, y0, x0 + d * (4 + i * 5) * S, gy + 1 * S, x0 + d * (9 + i * 5.5) * S, gy - (4 + i * 4) * S, 2.5 * S, 1 * S), i % 2 ? A : M); }
    P.stamp(ell(cx, hy, hrx, hry), M); body = { x0: cx - hrx, x1: cx + hrx, y0: hy - hry, y1: hy + hry };
    if (!opt.mini && !B) P.stamp(ell(cx, hy + hry * 0.7, 2.2 * S, 1.6 * S), L, { sep: false, flat: 2 });
    face = { x: cx, y: hy + hry * 0.22, hr: hrx, ex: 0.46, noMouth: true }; head = { x: cx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'rochen') {
    const w = 23 * S * f.bw, h = 11 * S, by = gy - 15 * S - 3 * Z;
    P.stamp(bez(cx + 2 * S, by + h * 0.6, cx + 9 * S, by + h * 1.5, cx + 19 * S, by + h * 1.1, 1.4 * S, 0.5), A);
    for (const d of [-1, 1]) P.stamp(poly([cx + d * 3 * S, by - h * 0.8, cx + d * 6 * S, by - h - 5 * S, cx + d * 8.5 * S, by - h * 0.5]), M);
    P.stamp(poly([cx, by - h, cx + w * 0.45, by - h * 0.55, cx + w, by + h * 0.05, cx + w * 0.42, by + h * 0.5, cx, by + h * 0.8, cx - w * 0.42, by + h * 0.5, cx - w, by + h * 0.05, cx - w * 0.45, by - h * 0.55]), M);
    body = { x0: cx - w * 0.5, x1: cx + w * 0.5, y0: by - h, y1: by + h * 0.8 };
    if (!B) P.stamp(ell(cx, by + h * 0.15, w * 0.3, h * 0.5), L, { over: [M], sep: false });
    if (!opt.mini) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) P.stamp(ell(cx + d * (w * 0.5 + i * 4 * S), by - h * 0.05 + i * S, 1.5 * S, 1.2 * S), A, { over: [M], sep: false, flat: 0 });
    face = { x: cx, y: by - h * 0.3, hr: w * 0.42, ex: 0.42 }; head = { x: cx, y: by - h * 0.5, rx: 8 * S, ry: 6 * S };
  } else if (arche === 'langhals') {
    const brx = 13 * S * f.bw, bry = 8.5 * S * f.bh, lh = 9 * S, lw = Math.max(1.2, 2.4 * S), bx = cx + 6 * S, by = gy - lh - bry + 2 * S, nk = (13 + ev * 5) * S;
    const leg = (x, far) => P.stamp(cat(rect(x - lw, by, lw * 2, gy - by - 1), ell(x - 0.7 * S, gy - 1.5 * Z, lw + 0.9 * S, 1.5 * Z)), M, far ? { flat: 2 } : undefined);
    tail(schweif, bx + brx * 0.85, by - bry * 0.2, 10 * S, 1);
    leg(bx - brx * 0.28, true); leg(bx + brx * 0.78, true);
    P.stamp(ell(bx, by, brx, bry), M); body = { x0: bx - brx, x1: bx + brx, y0: by - bry, y1: by + bry };
    if (!B) P.stamp(ell(bx, by + bry * 0.7, brx * 0.8, bry * 0.4), L, { over: [M], sep: false, cx: bx, cy: by, rx: brx, ry: bry });
    if (has('stacheln')) for (let i = 0; i < 4; i++) { const x = bx - brx * 0.5 + i * brx * 0.36; P.stamp(poly([x - 2.6 * S, by - bry * 0.75, x + 2.6 * S, by - bry * 0.75, x, by - bry - 6 * S]), A); }
    leg(bx - brx * 0.6, false); leg(bx + brx * 0.45, false);
    P.stamp(bez(bx - brx * 0.6, by - bry * 0.1, bx - brx * 1.05, by - bry - nk * 0.55, bx - brx * 1.1, by - bry - nk, 4.3 * S, 3.2 * S), M);
    const hx = bx - brx * 1.22, hy = by - bry - nk - 1.5 * S, hrx = 6.4 * S * f.hw, hry = 5.2 * S * f.hh;
    if (!fe.o) ohr = T('erz') ? 'none' : ohr;
    preHead(hx, hy, hrx, hry);
    P.stamp(cat(ell(hx, hy, hrx, hry), ell(hx - hrx * 0.8, hy + hry * 0.25, hrx * 0.7, hry * 0.62)), M);
    if (!opt.mini && !B) P.set(hx - hrx * 1.3, hy + hry * 0.1, BK, 1);
    postHead(hx, hy, hrx, hry);
    face = { x: hx + hrx * 0.05, y: hy - hry * 0.2, hr: hrx * 1.2, single: true }; head = { x: hx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'robbe') {
    const bl = 16 * S * f.bw, bh = 9 * S * f.bh, bx = cx + 4 * S, by = gy - bh - 1 * S;
    P.stamp(poly([bx + bl * 0.75, by + bh * 0.2, bx + bl + 7 * S, by - bh * 0.7, bx + bl + 4 * S, by + bh * 0.3, bx + bl + 7 * S, by + bh * 0.95]), A);
    const hx = bx - bl * 0.78, hy = by - bh * 1.25, hr = 7.6 * S * f.hw;
    if (!fe.o) ohr = 'none';
    preHead(hx, hy, hr, hr * 0.92);
    P.stamp(cat(ell(bx, by, bl, bh), ell(bx - bl * 0.62, by - bh * 0.55, bl * 0.42, bh * 0.95), ell(hx, hy, hr, hr * 0.92)), M, { cx: bx - bl * 0.2, cy: by - bh * 0.5, rx: bl * 1.2, ry: bh * 2 });
    body = { x0: bx - bl * 0.6, x1: bx + bl, y0: by - bh, y1: by + bh };
    if (!B) P.stamp(cat(ell(bx - bl * 0.15, by + bh * 0.55, bl * 0.75, bh * 0.42), ell(bx - bl * 0.62, by - bh * 0.1, bl * 0.25, bh * 0.7)), L, { over: [M], sep: false, flat: 0 });
    P.stamp(poly([bx - bl * 0.3, by + bh * 0.25, bx + bl * 0.02, by + bh * 0.2, bx - bl * 0.05, gy, bx - bl * 0.5, gy]), A);
    if (!B) { P.stamp(ell(hx - hr * 0.2, hy + hr * 0.4, hr * 0.58, hr * 0.36), L, { over: [M, L], sep: false, flat: 0 }); if (!opt.mini) P.stamp(ell(hx - hr * 0.2, hy + hr * 0.25, Math.max(0.8, 1.3 * S), Math.max(0.6, 1 * S)), BK, { sep: false, flat: 1 }); }
    if (has('hauer') && !B) for (const d of [-1, 1]) P.stamp(lineC(hx - hr * 0.2 + d * hr * 0.3, hy + hr * 0.6, hx - hr * 0.2 + d * hr * 0.35, hy + hr * 1.5, 0.8 * S), WH, { flat: 0 });
    postHead(hx, hy, hr, hr * 0.92);
    face = { x: hx - hr * 0.1, y: hy - hr * 0.12, hr: hr, ex: 0.44, noMouth: true }; head = { x: hx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'panzer') {
    const sw = 15 * S * f.bw, sh = 12.5 * S * f.bh, bx = cx + 4 * S, g0 = gy - 4.5 * S;
    P.stamp(poly([bx + sw * 0.85, g0 - 1 * S, bx + sw + 5 * S, g0 + 1 * S, bx + sw * 0.85, g0 + 2.5 * S]), M);
    for (const x of [bx - sw * 0.6, bx + sw * 0.55]) P.stamp(ell(x, gy - 2.4 * S, 3.4 * S, 3 * S), M);
    const hx = bx - sw - 4.5 * S, hy = g0 - 5 * S, hrx = 5.8 * S * f.hw, hry = 5 * S * f.hh;
    P.stamp(bez(bx - sw * 0.75, g0 - 1 * S, bx - sw - 1 * S, g0 - 1 * S, hx, hy, 3 * S, 3 * S), M);
    if (!fe.o) ohr = 'none'; preHead(hx, hy, hrx, hry);
    P.stamp(ell(hx, hy, hrx, hry), M);
    const dome = (x, y, rx, ry) => { const e = ell(x, y, rx, ry), o = []; for (let i = 0; i < e.length; i += 2) if (e[i + 1] <= y + 0.5) o.push(e[i], e[i + 1]); return o; };
    P.stamp(dome(bx, g0, sw, sh), A, { cy: g0 - sh * 0.4, ry: sh * 0.7 });
    P.stamp(rect(bx - sw - 1, g0, sw * 2 + 3, Math.max(1, 2.2 * S)), L);
    if (!opt.mini) { if (has('baender')) for (let i = -2; i <= 2; i++) { for (let y = Math.round(g0 - sh); y < g0; y++) { const x = Math.round(bx + i * sw * 0.32); if (P.get(x, y) === A) P.sh[y * G + x] = 3; } } else { P.stamp(dome(bx, g0 - sh * 0.35, sw * 0.42, sh * 0.42), A); P.stamp(ell(bx - sw * 0.6, g0 - sh * 0.25, sw * 0.2, sh * 0.2), A); P.stamp(ell(bx + sw * 0.6, g0 - sh * 0.25, sw * 0.2, sh * 0.2), A); } }
    if (has('wald')) for (let i = -1; i <= 1; i++) { const x = bx + i * sw * 0.45, y = g0 - sh * (i ? 0.72 : 0.98); P.stamp(rect(x - 1, y - 4 * S, 2, 5 * S), M, { flat: 2 }); P.stamp(ell(x, y - 6.5 * S, 4.6 * S, 4.2 * S), E); }
    if (has('stacheln')) for (let i = -1; i <= 1; i++) { const x = bx + i * sw * 0.5, y = g0 - sh * (i ? 0.78 : 1.0); P.stamp(poly([x - 2.5 * S, y + 2 * S, x + 2.5 * S, y + 2 * S, x, y - 5 * S]), X, { under: true }); }
    body = { x0: bx - sw, x1: bx + sw, y0: g0 - sh, y1: gy };
    postHead(hx, hy, hrx, hry);
    face = { x: hx - 0.5 * S, y: hy - hry * 0.15, hr: hrx * 1.2, single: true }; head = { x: hx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'mantis') {
    P.stamp(ell(cx + 4 * S, gy - 11 * S, 6 * S * f.bw, 10.5 * S), M);
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) P.stamp(bez(cx + d * 2 * S, gy - 15 * S - i * 4 * S, cx + d * (8 + i * 3) * S, gy - 12 * S, cx + d * (9 + i * 4) * S, gy, Math.max(0.6, 0.9 * S), 0.5), A, { flat: 2 });
    const fl = xs.find(v => v.startsWith('fl:')); if (fl) wings(fl.slice(3), cx, gy - 24 * S, 16 * S);
    P.stamp(ell(cx, gy - 25 * S, 3.8 * S, 9 * S), M); body = { x0: cx - 6 * S, x1: cx + 10 * S, y0: gy - 34 * S, y1: gy };
    for (const d of [-1, 1]) { P.stamp(lineC(cx + d * 3 * S, gy - 28 * S, cx + d * 11 * S, gy - 33 * S, 1.3 * S), M); P.stamp(bez(cx + d * 11 * S, gy - 33 * S, cx + d * 16 * S, gy - 30 * S, cx + d * 12 * S, gy - 20 * S, 2.2 * S, 0.5), has('sense') ? E : X); }
    const hy = gy - 37 * S, hw = 7.5 * S * f.hw;
    if (!fe.o) ohr = 'fuehler'; preHead(cx, hy, hw, 5 * S);
    P.stamp(poly([cx - hw, hy - 3.5 * S, cx + hw, hy - 3.5 * S, cx + hw * 0.9, hy, cx, hy + 6 * S, cx - hw * 0.9, hy]), M);
    face = { x: cx, y: hy - 1 * S, hr: hw * 1.25, ex: 0.5, noMouth: true }; head = { x: cx, y: hy, rx: hw, ry: 5 * S };
  } else if (arche === 'ameise') {
    const y = gy - 9.5 * S, spr = has('sprung');
    for (let i = -1; i <= 1; i++) P.stamp(bez(cx + i * 3 * S + 2 * S, y + 1 * S, cx + i * 6 * S + 4 * S, y - 3 * S, cx + i * 7 * S + 4 * S, gy, Math.max(0.6, 0.8 * S), 0.5), A, { flat: 2 });
    if (spr) P.stamp(bez(cx + 8 * S, y, cx + 15 * S, y - 16 * S, cx + 21 * S, gy, 2 * S, 0.7 * S), M);
    const fl = xs.find(v => v.startsWith('fl:')); if (fl) { P.stamp(ell(cx + 9 * S, y - 9 * S, 11 * S, 3.6 * S), WH, { flat: 2 }); P.stamp(ell(cx + 7 * S, y - 5.5 * S, 8 * S, 2.6 * S), WH, { flat: 0 }); }
    P.stamp(ell(cx + 11 * S, y - 1 * S, 8.5 * S * f.bw, 6.8 * S * f.bh), M); body = { x0: cx + 2 * S, x1: cx + 20 * S, y0: y - 8 * S, y1: y + 6 * S };
    if (!opt.mini && (has('ringe') || T('moder') || T('funke'))) for (let i = 0; i < 3; i++) P.stamp(rect(cx + 7 * S + i * 4 * S, y - 9 * S, Math.max(1, 1.6 * S), 18 * S), A, { over: [M], keepSh: true });
    if (T('glut')) flame(cx + 19 * S, y - 3 * S, 6 * S); if (T('licht')) P.stamp(ell(cx + 17 * S, y, 3.5 * S, 3.5 * S), X, { sep: false, flat: 1 });
    P.stamp(ell(cx + 1 * S, y, 5.2 * S, 4.4 * S), A);
    for (let i = -1; i <= 1; i++) P.stamp(bez(cx + i * 3 * S, y + 2 * S, cx + i * 6 * S - 3 * S, y - 2 * S, cx + i * 7 * S - 3 * S, gy, Math.max(0.6, 0.9 * S), 0.5), BK, { flat: 1 });
    const hx = cx - 8.5 * S, hy = y - 2.5 * S, hr = 6.4 * S * f.hw;
    if (!fe.o) ohr = 'fuehler'; preHead(hx, hy, hr, hr * 0.9);
    P.stamp(ell(hx, hy, hr, hr * 0.9), M);
    if (!B && !opt.mini) P.stamp(poly([hx - hr * 0.9, hy + hr * 0.3, hx - hr * 0.3, hy + hr * 0.6, hx - hr * 1.1, hy + hr * 1.1]), WH, { flat: 0 });
    postHead(hx, hy, hr, hr * 0.9);
    face = { x: hx - hr * 0.15, y: hy - hr * 0.1, hr: hr * 1.25, single: true }; head = { x: hx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'flamme') {
    const h = 30 * S * f.bh, w = 11.5 * S * f.bw, by = gy - 4 * Z;
    for (const d of [-1, 1]) flame(cx + d * w * 1.25, by - h * 0.22, 6 * S);
    P.stamp(poly([cx - w, by - h * 0.25, cx - w * 0.95, by - h * 0.55, cx - w * 0.45, by - h * 0.7, cx - w * 0.15, by - h, cx + w * 0.35, by - h * 0.76, cx + w * 0.95, by - h * 0.5, cx + w, by - h * 0.22, cx + w * 0.6, by, cx - w * 0.6, by]), M);
    if (!B) P.stamp(poly([cx - w * 0.6, by - h * 0.15, cx - w * 0.5, by - h * 0.42, cx, by - h * 0.62, cx + w * 0.55, by - h * 0.38, cx + w * 0.6, by - h * 0.12, cx + w * 0.3, by, cx - w * 0.3, by]), L, { over: [M], sep: false });
    body = { x0: cx - w, x1: cx + w, y0: by - h, y1: by }; face = { x: cx, y: by - h * 0.26, hr: w, ex: 0.42 }; head = { x: cx, y: by - h * 0.6, rx: w * 0.6, ry: h * 0.35 };
  } else if (arche === 'tropfen') {
    const r0 = 12 * S * f.bw, by = gy - r0 - 2.2 * S, tip = (f.v1 - 0.5) * 6 * S;
    for (const d of [-1, 1]) { P.stamp(ell(cx + d * r0 * 0.5, gy - 1.3 * Z, r0 * 0.3, 1.6 * Z), A); P.stamp(ell(cx + d * r0 * 1.02, by + r0 * 0.2, r0 * 0.22, r0 * 0.28), M); }
    if (ev >= 0.5) for (const d of [-1, 1]) P.stamp(cat(ell(cx + d * r0 * 1.35, by - r0 * 1.0, 2.2 * S, 2.4 * S), poly([cx + d * r0 * 1.35 - 2 * S, by - r0 * 1.0, cx + d * r0 * 1.35 + 2 * S, by - r0 * 1.0, cx + d * r0 * 1.35, by - r0 * 1.0 - 5 * S])), E);
    P.stamp(cat(ell(cx, by, r0, r0 * 0.95), poly([cx - r0 * 0.75, by - r0 * 0.5, cx + r0 * 0.75, by - r0 * 0.5, cx + tip, by - r0 * 1.95])), M, { cy: by, ry: r0 });
    if (!opt.mini) P.stamp(ell(cx - r0 * 0.4, by - r0 * 0.45, r0 * 0.2, r0 * 0.28), WH, { over: [M], sep: false, flat: 0 });
    body = { x0: cx - r0, x1: cx + r0, y0: by - r0, y1: by + r0 }; face = { x: cx, y: by + r0 * 0.1, hr: r0, ex: 0.4 }; head = { x: cx, y: by - r0 * 0.6, rx: r0 * 0.6, ry: r0 * 0.7 };
  } else if (arche === 'kristall') {
    const kt = fe.kt || vp(['buendel', 'saeule', 'schweb', 'geode', 'wuerfel', 'buendel'], 1, 0), base = gy - 5 * S;
    const shd = (bx, len, wd, ang, mat, b0) => { const bb = b0 === undefined ? base : b0, tx = bx + Math.sin(ang) * len, ty = bb - Math.cos(ang) * len, mx = bx + Math.sin(ang) * len * 0.3, my = bb - Math.cos(ang) * len * 0.3; P.stamp(poly([bx - wd, bb, mx - wd * 1.15, my, tx, ty, mx + wd * 1.15, my, bx + wd, bb]), mat); };
    if (kt === 'saeule') {
      const w = 7 * S * f.bw, h = (26 + ev * 8) * S;
      P.stamp(ell(cx, gy - 3 * S, 12 * S, 4 * S), A); for (const d of [-1, 1]) shd(cx + d * 9 * S, 9 * S, 2.6 * S, d * 0.3, X);
      P.stamp(poly([cx - w, base, cx - w, base - h * 0.75, cx, base - h, cx + w, base - h * 0.75, cx + w, base]), M, { cx: cx, rx: w * 1.2 });
      if (!opt.mini) P.stamp(poly([cx - w * 0.2, base, cx - w * 0.2, base - h * 0.8, cx, base - h, cx + w * 0.35, base - h * 0.8, cx + w * 0.35, base]), L, { over: [M], keepSh: true });
      body = { x0: cx - w, x1: cx + w, y0: base - h, y1: gy }; face = { x: cx, y: base - h * 0.4, hr: w * 1.1, ex: 0.45, noMouth: true }; head = { x: cx, y: base - h * 0.85, rx: w, ry: h * 0.15 };
    } else if (kt === 'schweb') {
      const cy0 = gy - 20 * S - 4 * Z, w = 10 * S * f.bw, h = 15 * S * f.bh;
      P.stamp(poly([cx, cy0 - h, cx + w, cy0, cx, cy0 + h, cx - w, cy0]), M, { cy: cy0, ry: h });
      if (!opt.mini) P.stamp(poly([cx, cy0 - h, cx + w * 0.35, cy0, cx, cy0 + h, cx - w * 0.3, cy0]), L, { over: [M], keepSh: true });
      for (let i = 0; i < 2 + Math.round(ev * 2); i++) { const a = f.v1 * 6 + i * 1.6; P.stamp(poly([cx + Math.cos(a) * w * 1.7, cy0 + Math.sin(a) * h * 0.8 - 4 * S, cx + Math.cos(a) * w * 1.7 + 2.4 * S, cy0 + Math.sin(a) * h * 0.8, cx + Math.cos(a) * w * 1.7, cy0 + Math.sin(a) * h * 0.8 + 4 * S, cx + Math.cos(a) * w * 1.7 - 2.4 * S, cy0 + Math.sin(a) * h * 0.8]), X); }
      body = { x0: cx - w, x1: cx + w, y0: cy0 - h, y1: cy0 + h }; face = { x: cx, y: cy0, hr: w * 0.9, ex: 0.42, noMouth: true }; head = { x: cx, y: cy0 - h * 0.5, rx: w * 0.5, ry: h * 0.5 };
    } else if (kt === 'geode') {
      const rx = 15 * S * f.bw, ry = 10 * S;
      for (let i = -1; i <= 1; i++) shd(cx + i * 6.5 * S, (13 + (i ? 0 : 6) + ev * 5) * S, 3.4 * S, i * 0.3, i ? X : L, gy - 12 * S);
      P.stamp(ell(cx, gy - ry - 1 * S, rx, ry), A); body = { x0: cx - rx, x1: cx + rx, y0: gy - 2 * ry, y1: gy };
      if (!opt.mini) { const rr = mulberry(c.fseed ^ 41); for (let i = 0; i < 5; i++) P.stamp(ell(cx + (rr() - 0.5) * rx * 1.5, gy - ry - 1 * S + (rr() - 0.3) * ry, 1.6 * S, 1.3 * S), X, { over: [A], keepSh: true }); }
      for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.55, gy - 1.4 * Z, 3.4 * S, 1.6 * Z), M);
      face = { x: cx, y: gy - ry - 1 * S, hr: rx * 0.8, ex: 0.4 }; head = { x: cx, y: gy - ry * 1.6, rx: rx * 0.6, ry: ry * 0.5 };
    } else if (kt === 'wuerfel') {
      const n = 2 + Math.round(ev), w = 9 * S * f.bw;
      for (let i = 0; i < n; i++) { const y = gy - 3 * S - i * w * 1.25 - w * 0.9, q = w * (1 - i * 0.14), o = (i % 2 ? 2 : -2) * S; P.stamp(poly([cx + o, y - q, cx + o + q, y, cx + o, y + q, cx + o - q, y]), i % 2 ? L : M); if (!opt.mini) P.stamp(lineC(cx + o, y - q + 1, cx + o, y + q - 1, 0), A, { over: [M, L], keepSh: true }); }
      const ty = gy - 3 * S - (n - 1) * w * 1.25 - w * 0.9;
      for (const d of [-1, 1]) P.stamp(star(cx + d * w * 1.6, ty + 2 * S, 3 * S, 1.2 * S, 4, 0), X, { flat: 1 });
      body = { x0: cx - w, x1: cx + w, y0: ty - w, y1: gy }; face = { x: cx + ((n - 1) % 2 ? 2 : -2) * S, y: ty, hr: w * 0.8, ex: 0.4, noMouth: true }; head = { x: cx, y: ty - w * 0.5, rx: w * 0.5, ry: w * 0.5 };
    } else {
      const n = 2 + Math.round(ev * 3);
      P.stamp(ell(cx, gy - 3.5 * S, 14 * S * f.bw, 4.5 * S), A);
      for (let i = n - 1; i >= 0; i--) { const d = i % 2 ? 1 : -1, q = Math.ceil(i / 2 + 0.5); shd(cx + d * q * 6 * S, (20 - q * 4) * S, 3.2 * S, d * q * 0.35, i % 2 ? X : L); }
      shd(cx, (24 + ev * 8) * S, 6.5 * S * f.bw, (f.v1 - 0.5) * 0.2, M);
      body = { x0: cx - 7 * S, x1: cx + 7 * S, y0: gy - 30 * S, y1: gy };
      face = { x: cx, y: gy - 13 * S, hr: 6.5 * S * f.bw, ex: 0.45, noMouth: true }; head = { x: cx, y: gy - 26 * S, rx: 5 * S, ry: 6 * S };
    }
  } else if (arche === 'wirbel') {
    for (let i = 0; i < 5; i++) { const y = gy - 3 * S - i * 6.2 * S, rx = (4.5 + i * 2.8) * S * f.bw; P.stamp(ell(cx + (i % 2 ? 1.8 : -1.8) * S, y, rx, 3.9 * S), i % 2 ? L : M); }
    for (const d of [-1, 1]) P.stamp(bez(cx + d * 12 * S, gy - 23 * S, cx + d * 21 * S, gy - 27 * S, cx + d * 19 * S, gy - 16 * S, 2 * S, 0.8 * S), M);
    if (ev >= 0.5 && !opt.mini) for (let i = 0; i < 3; i++) P.stamp(leaf(cx + (i - 1) * 15 * S, gy - 8 * S - i * 9 * S, i * 1.3, 4.5 * S, 1.4 * S), E);
    body = { x0: cx - 14 * S, x1: cx + 14 * S, y0: gy - 32 * S, y1: gy };
    face = { x: cx, y: gy - 22 * S, hr: 10 * S, ex: 0.4, noMouth: ev < 0.5 }; head = { x: cx, y: gy - 28 * S, rx: 14 * S, ry: 4 * S };
  } else if (arche === 'totem') {
    const n = 2 + Math.round(ev * 1.6), bh = 11 * S;
    P.stamp(ell(cx, gy - 2 * S, 11 * S, 2.5 * S), A);
    const ty = gy - 2 * S - (n - 1) * bh - bh * 0.5, tw = (10.5 - (n - 1) * 1.2) * S * f.bw;
    for (const d of [-1, 1]) P.stamp(poly([cx + d * tw, ty - 2 * S, cx + d * (tw + 9 * S), ty - 6 * S, cx + d * (tw + 7 * S), ty + 1 * S, cx + d * tw, ty + 3 * S]), X);
    if (!fe.o) ohr = 'horn'; ears(ohr, cx, ty, tw, bh * 0.55, 6 * S);
    for (let i = 0; i < n; i++) {
      const w = (10.5 - i * 1.2) * S * f.bw, y1 = gy - 2 * S - i * bh, y0 = y1 - bh; P.stamp(rect(cx - w, y0, w * 2 + 1, bh), i % 2 ? A : M, { cx: cx, rx: w * 1.3 });
      if (i < n - 1 && !B && !opt.mini) { for (const d of [-1, 1]) { P.set(cx + d * w * 0.45, y0 + bh * 0.35, BK, 1); P.set(cx + d * w * 0.45, y0 + bh * 0.35 + 1, BK, 1); } for (let x = -2; x <= 2; x++) P.set(cx + x, y0 + bh * 0.72, BK, 1); }
    }
    body = { x0: cx - 11 * S, x1: cx + 11 * S, y0: gy - n * bh, y1: gy }; head = { x: cx, y: ty, rx: tw, ry: bh * 0.5 };
    face = { x: cx, y: ty - 0.5 * S, hr: tw, ex: 0.48 };
  } else if (arche === 'tafel') {
    const w = 10.5 * S * f.bw, h = 27 * S * f.bh, y0 = gy - 2.5 * S - h;
    for (const d of [-1, 1]) { P.stamp(ell(cx + d * w * 0.55, gy - 1.5 * Z, w * 0.4, 1.8 * Z), A); P.stamp(ell(cx + d * (w + 2.5 * S), y0 + h * 0.55, 3 * S, 4 * S), A); }
    P.stamp(cat(rect(cx - w, y0 + 4 * S, w * 2 + 1, h - 4 * S), ell(cx, y0 + 5 * S, w, 6 * S)), M, { cx: cx, rx: w * 1.3 });
    if (!opt.mini && !B) { const rr = mulberry(c.fseed ^ 31); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (rr() < 0.8) { const x = Math.round(cx - w * 0.65 + i * w * 0.43), y = Math.round(y0 + h * 0.55 + j * 3.6 * S); P.set(x, y, X, 1); if (rr() < 0.6) P.set(x + 1, y, X, 1); if (rr() < 0.5) P.set(x, y + 1, X, 1); } }
    if (ev >= 0.5) P.stamp(ell(cx - w * 0.7, y0 + 5 * S, 3.5 * S, 2.5 * S), E, { over: [M], sep: false });
    body = { x0: cx - w, x1: cx + w, y0: y0, y1: gy }; face = { x: cx, y: y0 + h * 0.28, hr: w, ex: 0.45 }; head = { x: cx, y: y0 + 6 * S, rx: w, ry: 6 * S };
  } else if (arche === 'maske') {
    const w = 12 * S * f.bw, h = 15 * S * f.bh, cy0 = gy - 8 * Z - h;
    for (const d of [-1, 1]) P.stamp(bez(cx + d * w * 0.9, cy0 + h * 0.2, cx + d * (w + 7 * S), cy0 + h * 0.8, cx + d * (w + 3 * S), cy0 + h * 1.5, 1.6 * S, 0.7 * S), X);
    for (let i = -2; i <= 2; i++) P.stamp(leaf(cx + i * w * 0.3, cy0 - h * 0.75, -Math.PI / 2 + i * 0.28, (9 + (2 - Math.abs(i)) * 3 + ev * 4) * S, 2.2 * S), i % 2 ? A : E);
    P.stamp(cat(ell(cx, cy0, w, h), poly([cx - w * 0.7, cy0 + h * 0.5, cx + w * 0.7, cy0 + h * 0.5, cx, cy0 + h * 1.35])), M, { cy: cy0, ry: h });
    if (!B) {
      for (const d of [-1, 1]) { P.stamp(ell(cx + d * w * 0.45, cy0 - h * 0.1, w * 0.3, h * 0.2), BK, { sep: false, flat: 1 }); P.stamp(ell(cx + d * w * 0.45, cy0 - h * 0.08, Math.max(1, w * 0.1), Math.max(1, h * 0.09)), X, { sep: false, flat: 1 }); if (!opt.mini) P.stamp(rect(cx + d * w * 0.45 - w * 0.3, cy0 + h * 0.25, w * 0.6, Math.max(1, 1.5 * S)), A, { over: [M], keepSh: true }); }
      if (!opt.mini) { P.stamp(ell(cx, cy0 + h * 0.62, w * 0.42, h * 0.16), BK, { sep: false, flat: 1 }); for (let i = -1; i <= 1; i++) P.set(cx + i * 2 * S, cy0 + h * 0.52, WH, 0); }
    }
    body = { x0: cx - w, x1: cx + w, y0: cy0 - h, y1: cy0 + h }; head = { x: cx, y: cy0, rx: w, ry: h }; face = null;
  } else if (arche === 'eule') {
    const brx = 12 * S * f.bw, bry = 14.5 * S * f.bh, by = gy - bry - 2.5 * S;
    for (const d of [-1, 1]) P.stamp(rect(cx + d * brx * 0.4 - 1.5 * S, gy - 2, 3 * S + 1, 2), X, { flat: 2 });
    if (ev >= 0.5) wings('vogel', cx, by - bry * 0.1, (12 + ev * 8) * S);
    for (const d of [-1, 1]) P.stamp(poly([cx + d * brx * 0.35, by - bry * 0.8, cx + d * brx * 0.95, by - bry * 0.6, cx + d * brx * 0.85, by - bry * 1.3]), M);
    P.stamp(ell(cx, by, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: by - bry * 0.2, y1: by + bry };
    if (!B) { P.stamp(ell(cx, by + bry * 0.35, brx * 0.65, bry * 0.55), L, { over: [M], sep: false, cx: cx, cy: by, rx: brx, ry: bry }); if (!opt.mini) for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) { const x = Math.round(cx + i * brx * 0.3 + (j % 2) * 2 * S), y = Math.round(by + bry * 0.15 + j * 3.5 * S); if (P.get(x, y) === L) { P.sh[y * G + x] = 2; if (P.get(x + 1, y + 1) === L) P.sh[(y + 1) * G + x + 1] = 2; } } }
    if (ev < 0.5) for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.98, by + bry * 0.15, 3.2 * S, 8 * S), A);
    if (!B) { for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.42, by - bry * 0.42, brx * 0.4, brx * 0.4), L, { over: [M], sep: false, flat: 0 }); P.stamp(poly([cx - 1.6 * S, by - bry * 0.3, cx + 1.6 * S, by - bry * 0.3, cx, by - bry * 0.05]), X, { flat: 0 }); }
    postHead(cx, by - bry * 0.45, brx, bry * 0.55);
    face = { x: cx, y: by - bry * 0.44, hr: brx * 0.95, ex: 0.44, noMouth: true, big: 1.25 }; head = { x: cx, y: by - bry * 0.45, rx: brx, ry: bry * 0.55 };
  } else if (arche === 'pinguin') {
    const brx = 10 * S * f.bw, bry = 15 * S * f.bh, by = gy - bry - 2 * S;
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.45, gy - 1.5 * Z, brx * 0.42, 1.8 * Z), X, { flat: 2 });
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 1.02, by + bry * 0.05, 2.7 * S, bry * 0.5), M);
    if (ev >= 0.99 || has('kamm')) for (const d of [-1, 1]) P.stamp(leaf(cx + d * brx * 0.3, by - bry * 0.85, -Math.PI / 2 + d * 0.9, 8 * S, 1.8 * S), X);
    P.stamp(ell(cx, by, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: by, y1: by + bry };
    if (!B) P.stamp(cat(ell(cx, by + bry * 0.25, brx * 0.72, bry * 0.7), ell(cx - brx * 0.32, by - bry * 0.42, brx * 0.34, bry * 0.2), ell(cx + brx * 0.32, by - bry * 0.42, brx * 0.34, bry * 0.2)), WH, { over: [M], sep: false, cx: cx, cy: by, rx: brx, ry: bry });
    if (!B) P.stamp(poly([cx - 2 * S, by - bry * 0.38, cx + 2 * S, by - bry * 0.38, cx, by - bry * 0.15]), X, { flat: 0 });
    postHead(cx, by - bry * 0.5, brx * 0.9, bry * 0.5);
    face = { x: cx, y: by - bry * 0.48, hr: brx * 0.9, ex: 0.4, noMouth: true }; head = { x: cx, y: by - bry * 0.5, rx: brx * 0.9, ry: bry * 0.5 };
  } else if (arche === 'stelz') {
    const by = gy - (19 + ev * 3) * S, brx = 10 * S * f.bw, bry = 6.8 * S * f.bh, bx = cx + 3 * S;
    for (const d of [-1, 1]) { const x = bx + d * 2.5 * S; P.stamp(lineC(x, by + bry * 0.6, x - 1 * S, gy - 1, Math.max(0, 0.5 * S)), X, { flat: 2 }); P.stamp(rect(x - 3.5 * S, gy - 1, 4 * S + 1, 1), X, { flat: 2 }); }
    for (let i = -1; i <= 1; i++) P.stamp(leaf(bx + brx * 0.7, by, 0.1 + i * 0.35, 9 * S, 2 * S), i ? A : M);
    P.stamp(ell(bx, by, brx, bry), M); body = { x0: bx - brx, x1: bx + brx, y0: by - bry, y1: by + bry };
    P.stamp(ell(bx + 1.5 * S, by - 0.5 * S, brx * 0.7, bry * 0.65), A);
    if (!B) P.stamp(ell(bx - brx * 0.3, by + bry * 0.6, brx * 0.5, bry * 0.35), L, { over: [M], sep: false });
    const hx = bx - brx * 1.05, hy = by - (17 + ev * 4) * S, hr = 4.8 * S * f.hw;
    P.stamp(bez(bx - brx * 0.7, by - bry * 0.3, bx - brx * 1.7, by - 8 * S, hx + 1 * S, hy + hr, 2.5 * S, 2 * S), M);
    if (has('kamm') || ev >= 0.99) for (let i = 0; i < 3; i++) P.stamp(leaf(hx + hr * 0.3, hy - hr * 0.6, -Math.PI / 2 + 0.3 + i * 0.4, 6 * S, 1.3 * S), X);
    P.stamp(ell(hx, hy, hr, hr * 0.92), M);
    if (!B) P.stamp(poly([hx - hr * 0.7, hy - 1 * S, hx - hr * 0.7, hy + 1.6 * S, hx - hr - (has('kurzschnabel') ? 4 : 11) * S, hy + 1 * S]), X, { flat: 0 });
    face = { x: hx + hr * 0.05, y: hy - hr * 0.15, hr: hr * 1.5, single: true }; head = { x: hx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'igel') {
    const brx = 14 * S * f.bw, bry = 10 * S * f.bh, bx = cx + 2.5 * S, by = gy - bry - 1.5 * S;
    for (const x of [bx - brx * 0.5, bx + brx * 0.5]) P.stamp(ell(x, gy - 1.3 * Z, 3 * S, 1.6 * Z), M);
    const rr = mulberry(c.fseed ^ 13);
    for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.02 + i * Math.PI * 1.1 / 8, x = bx + Math.cos(a) * brx * 0.9, y = by + Math.sin(a) * bry * 0.85; P.stamp(poly([x - Math.sin(a) * 2.6 * S, y + Math.cos(a) * 2.6 * S, x + Math.sin(a) * 2.6 * S, y - Math.cos(a) * 2.6 * S, x + Math.cos(a) * (5 + ev * 3) * S, y + Math.sin(a) * (5 + ev * 3) * S]), A); }
    P.stamp(ell(bx, by, brx, bry), A); body = { x0: bx - brx, x1: bx + brx, y0: by - bry, y1: by + bry };
    if (!opt.mini) for (let i = 0; i < 10; i++) { const x = Math.round(bx + (rr() - 0.4) * brx * 1.3), y = Math.round(by - rr() * bry * 0.7); if (P.get(x, y) === A) { P.sh[y * G + x] = 3; if (P.get(x + 1, y - 1) === A) P.sh[(y - 1) * G + x + 1] = 3; } }
    const hx = bx - brx * 0.72, hy = by + bry * 0.3, hr = 6.5 * S * f.hw;
    P.stamp(ell(hx + hr * 0.5, hy - hr * 0.8, hr * 0.35, hr * 0.35), M);
    P.stamp(cat(ell(hx, hy, hr, hr * 0.85), poly([hx - hr * 0.6, hy - hr * 0.5, hx - hr * 1.7, hy + hr * 0.2, hx - hr * 0.6, hy + hr * 0.75])), M);
    if (!B && !opt.mini) P.stamp(ell(hx - hr * 1.6, hy + hr * 0.2, 1.3 * S, 1.1 * S), BK, { sep: false, flat: 1 });
    face = { x: hx - hr * 0.3, y: hy - hr * 0.2, hr: hr * 1.2, single: true }; head = { x: hx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'kaktus') {
    const w = 6.5 * S * f.bw, h = (22 + ev * 6) * S, y0 = gy - 2 * S - h, kor = has('koralle');
    P.stamp(ell(cx, gy - 2.5 * S, 9 * S, 3 * S), A);
    for (const d of [-1, 1]) { const ay = gy - (10 + (d > 0 ? 4 : 0)) * S; P.stamp(cat(lineC(cx + d * w, ay, cx + d * (w + 6 * S), ay, 2.6 * S), lineC(cx + d * (w + 6 * S), ay, cx + d * (w + 6 * S), ay - (7 + ev * 3) * S, 2.6 * S)), M); if (kor && ev >= 0.5) P.stamp(lineC(cx + d * (w + 6 * S), ay - 4 * S, cx + d * (w + 11 * S), ay - 9 * S, 1.8 * S), M); }
    P.stamp(cat(rect(cx - w, y0 + w, w * 2 + 1, h - w), ell(cx, y0 + w, w, w)), M, { cx: cx, rx: w * 1.2 });
    if (!opt.mini) { const rr = mulberry(c.fseed ^ 17); for (let i = 0; i < 16; i++) { const x = cx + (rr() - 0.5) * (w * 2 + 14 * S), y = y0 + rr() * h; if (P.get(x, y) === M) P.set(x, y, kor ? X : WH, kor ? 1 : 0); } }
    if (!kor && (ev >= 0.5 || has('bluete'))) { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P.stamp(ell(cx + Math.cos(a) * 3.2 * S, y0 - 1 * S + Math.sin(a) * 2.6 * S, 2.3 * S, 2.3 * S), X); } P.stamp(ell(cx, y0 - 1 * S, 1.8 * S, 1.8 * S), A, { flat: 1 }); }
    body = { x0: cx - w, x1: cx + w, y0: y0, y1: gy }; face = { x: cx, y: y0 + h * 0.42, hr: w * 1.3, ex: 0.42 }; head = { x: cx, y: y0 + w, rx: w, ry: w };
  } else if (arche === 'blume') {
    const hr = 7.5 * S * f.hw, hy = gy - (22 + ev * 5) * S, pu = has('puste'), np = pu ? 12 : 6 + Math.round(f.v1 * 3);
    if (has('seerose')) P.stamp(ell(cx, gy - 3 * S, 16 * S, 4 * S), E); else P.stamp(ell(cx, gy - 2.5 * S, 7 * S, 2.8 * S), A);
    P.stamp(lineC(cx, gy - 3 * S, cx, hy, 1.1 * S), E, { flat: 2 });
    for (const d of [-1, 1]) P.stamp(leaf(cx, gy - (8 + ev * 3) * S, d > 0 ? -0.5 : Math.PI + 0.5, (9 + ev * 3) * S, 2.8 * S), E);
    for (let i = 0; i < np; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / np; if (pu) P.stamp(ell(cx + Math.cos(a) * hr * 1.35, hy + Math.sin(a) * hr * 1.35, 2.4 * S, 2.4 * S), WH); else P.stamp(ell(cx + Math.cos(a) * hr * 1.15, hy + Math.sin(a) * hr * 1.15, hr * 0.55, hr * 0.55), i % 2 ? X : (f.v2 < 0.5 ? X : A)); }
    P.stamp(ell(cx, hy, hr, hr), M);
    body = { x0: cx - hr, x1: cx + hr, y0: hy - hr, y1: hy + hr }; face = { x: cx, y: hy, hr: hr, ex: 0.42 }; head = { x: cx, y: hy, rx: hr * 1.6, ry: hr * 1.6 };
  } else if (arche === 'fangmaul') {
    const jr = 12.5 * S * f.hw, hy = gy - (20 + ev * 4) * S;
    P.stamp(ell(cx, gy - 2.5 * S, 8 * S, 2.8 * S), A);
    for (const d of [-1, 1]) P.stamp(leaf(cx, gy - 4 * S, d > 0 ? -0.35 : Math.PI + 0.35, (11 + ev * 4) * S, 3.2 * S), E);
    P.stamp(bez(cx, gy - 3 * S, cx + 5 * S, gy - 10 * S, cx, hy + jr * 0.5, 1.6 * S, 1.6 * S), E);
    const half = (up) => { const e = ell(cx, hy, jr, jr * 0.85), o = []; for (let i = 0; i < e.length; i += 2) if (up ? e[i + 1] <= hy - 1 : e[i + 1] >= hy + 1) o.push(e[i], e[i + 1]); return o; };
    P.stamp(ell(cx, hy, jr * 0.85, jr * 0.3), PK, { flat: 2 });
    P.stamp(half(true), M, { cy: hy - jr * 0.4, ry: jr * 0.6 }); P.stamp(half(false), M, { flat: 2 });
    if (!opt.mini && !B) for (let i = -3; i <= 3; i++) { P.set(cx + i * jr * 0.24, hy - 1, WH, 0); P.set(cx + i * jr * 0.24 + 1, hy + 1, WH, 0); }
    if (!fe.a) auge = 'fierce';
    body = { x0: cx - jr, x1: cx + jr, y0: hy - jr, y1: hy - 2 }; face = { x: cx, y: hy - jr * 0.48, hr: jr * 0.9, ex: 0.45, noMouth: true }; head = { x: cx, y: hy, rx: jr, ry: jr * 0.85 };
  } else if (arche === 'wal') {
    const bl = 20 * S * f.bw, bh = 13 * S * f.bh, bx = cx - 3 * S, by = gy - bh - 3 * S;
    P.stamp(cat(bez(bx + bl * 0.7, by + bh * 0.1, bx + bl + 4 * S, by, bx + bl + 6 * S, by - bh * 0.8, 4 * S, 1.6 * S), poly([bx + bl + 6 * S, by - bh * 0.7, bx + bl + 1 * S, by - bh * 1.3, bx + bl + 6 * S, by - bh * 1.05, bx + bl + 11 * S, by - bh * 1.3])), M);
    P.stamp(ell(bx, by, bl, bh), M); body = { x0: bx - bl, x1: bx + bl, y0: by - bh, y1: by };
    P.stamp(ell(bx - bl * 0.1, by + bh * 0.55, bl * 0.85, bh * 0.5), L, { over: [M], sep: false, cx: bx, cy: by, rx: bl, ry: bh });
    if (!opt.mini) for (let i = 0; i < 4; i++) for (let x = Math.round(bx - bl * 0.8); x < bx; x++) { const y = Math.round(by + bh * 0.45 + i * 2.6 * S); if (P.get(x, y) === L) P.sh[y * G + x] = 2; }
    P.stamp(poly([bx + bl * 0.05, by + bh * 0.3, bx + bl * 0.4, by + bh * 0.9, bx + bl * 0.3, by + bh * 0.25]), A);
    if (!B) { P.stamp(lineC(bx - bl * 0.3, by - bh, bx - bl * 0.3, by - bh - 4 * S, 0.5), X, { flat: 1 }); for (const d of [-1, 1]) P.stamp(bez(bx - bl * 0.3, by - bh - 4 * S, bx - bl * 0.3 + d * 3 * S, by - bh - 8 * S, bx - bl * 0.3 + d * 6 * S, by - bh - 4 * S, 0.9 * S, 0.5), X, { flat: 1 }); }
    if (!opt.mini && !B) for (let i = 0; i < bl * 0.5; i++) P.set(bx - bl * 0.95 + i, by + bh * 0.2 + Math.round(i * 0.12), BK, 1);
    face = { x: bx - bl * 0.55, y: by - bh * 0.05, hr: bh * 0.7, single: true }; head = { x: bx - bl * 0.5, y: by - bh * 0.3, rx: bh * 0.6, ry: bh * 0.6 };
  } else if (arche === 'trex') {
    const bx = cx + 3 * S, brx = 10.5 * S * f.bw, bry = 10 * S * f.bh, by = gy - 9 * S - bry;
    P.stamp(bez(bx + brx * 0.5, by + bry * 0.3, bx + brx + 11 * S, by + bry * 0.9, bx + brx + 13 * S, by - bry * 0.6, 5 * S, 1.3 * S), M);
    for (const d of [1, -1]) { const x = bx + d * 4.5 * S; P.stamp(cat(ell(x, gy - 7 * S, 4.2 * S, 7 * S), ell(x - 2 * S, gy - 1.5 * Z, 5 * S, 1.8 * Z)), M, d > 0 ? { flat: 2 } : undefined); if (!opt.mini) for (let i = 0; i < 3; i++) P.set(x - 5.5 * S + i * 2 * S, gy, WH, 0); }
    P.stamp(ell(bx, by, brx, bry), M); body = { x0: bx - brx, x1: bx + brx, y0: by - bry, y1: by + bry };
    if (!B) P.stamp(ell(bx - brx * 0.25, by + bry * 0.25, brx * 0.6, bry * 0.7), L, { over: [M], sep: false, cx: bx, cy: by, rx: brx, ry: bry });
    if (has('stacheln') || ev >= 0.5) for (let i = 0; i < 4; i++) { const x = bx - brx * 0.2 + i * brx * 0.4, y = by - bry * (0.95 - i * 0.12); P.stamp(poly([x - 2 * S, y + 1.5 * S, x + 2.5 * S, y + 2.5 * S, x + 1.5 * S, y - 4.5 * S]), A, { under: true }); }
    for (let i = 0; i < 2; i++) P.stamp(lineC(bx - brx * 0.7, by - bry * 0.1 + i * 3 * S, bx - brx * 0.7 - 4.5 * S, by + bry * 0.1 + i * 3 * S, 0.9 * S), M);
    const hx = bx - brx * 0.95, hy = by - bry - 3 * S, hrx = 10 * S * f.hw, hry = 7.5 * S * f.hh;
    if (!fe.o) ohr = (T('erz') || T('fels')) ? 'horn' : 'none'; preHead(hx, hy, hrx, hry);
    P.stamp(ell(hx, hy, hrx, hry), M);
    P.stamp(ell(hx - hrx * 0.35, hy + hry * 0.75, hrx * 0.85, hry * 0.5), M);
    if (!opt.mini && !B) { for (let i = 0; i < 5; i++) P.set(hx - hrx * 1.05 + i * hrx * 0.3, hy + hry * 0.5, WH, 0); P.set(hx - hrx * 0.95, hy + hry * 0.1, BK, 1); }
    postHead(hx, hy, hrx, hry);
    if (!fe.a) auge = ev >= 0.5 ? 'fierce' : 'schlitz';
    face = { x: hx - hrx * 0.05, y: hy - hry * 0.25, hr: hrx, single: true }; head = { x: hx, y: hy, rx: hrx, ry: hry };
  } else if (arche === 'gnom') {
    const hr = 9.5 * S * f.hw, brx = 8 * S * f.bw, bry = 8 * S * f.bh, by = gy - 2.5 * S - bry, hy = by - bry - hr * 0.45;
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.55, gy - 1.5 * Z, brx * 0.5, 2 * Z), A);
    P.stamp(ell(cx, by, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: by - bry, y1: by + bry };
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 1.0, by - bry * 0.1, brx * 0.3, bry * 0.45), M);
    P.stamp(ell(cx, hy, hr, hr * 0.9), L);
    if (!B) { P.stamp(cat(ell(cx, hy + hr * 0.75, hr * 0.85, hr * 0.6), poly([cx - hr * 0.6, hy + hr, cx + hr * 0.6, hy + hr, cx, hy + hr * (1.6 + ev * 0.8)])), WH); P.stamp(ell(cx, hy + hr * 0.3, Math.max(1, 1.8 * S), Math.max(1, 1.5 * S)), PK, { sep: false }); }
    P.stamp(poly([cx - hr * 1.15, hy - hr * 0.2, cx + hr * 1.15, hy - hr * 0.2, cx + hr * 0.3 + (f.v1 - 0.5) * 6 * S, hy - hr * (1.9 + ev * 0.5)]), A);
    P.stamp(rect(cx - hr * 1.15, hy - hr * 0.3, hr * 2.3 + 1, Math.max(1, 2 * S)), X, { sep: false });
    if (!fe.a) auge = 'dot';
    face = { x: cx, y: hy + hr * 0.05, hr: hr, ex: 0.42, noMouth: true }; head = { x: cx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'ritter') {
    const brx = 10 * S * f.bw, bry = 11 * S * f.bh, by = gy - 6 * S - bry + 2 * S, hr = 8.5 * S * f.hw, hy = by - bry - hr * 0.5;
    const gh = has('geisterhaft');
    if (gh) P.stamp(poly([cx - brx * 0.85, by + bry * 0.8, cx + brx * 0.85, by + bry * 0.8, cx + brx * 0.7, gy + 1, cx + brx * 0.3, gy - 5 * S, cx, gy + 1, cx - brx * 0.35, gy - 5 * S, cx - brx * 0.7, gy + 1]), L);
    else for (const d of [-1, 1]) P.stamp(rect(cx + (d < 0 ? -brx * 0.75 : brx * 0.2), gy - 7 * S, brx * 0.55, 7 * S), A);
    P.stamp(lineC(cx + brx + 5 * S, by + bry * 0.6, cx + brx + 5 * S, by - bry * 1.8, 0.8 * S), WH, { flat: 2 });
    P.stamp(poly([cx + brx + 3 * S, by - bry * 1.6, cx + brx + 7 * S, by - bry * 1.6, cx + brx + 5 * S, by - bry * 2.2]), WH);
    P.stamp(poly([cx - brx, by - bry * 0.8, cx + brx, by - bry * 0.8, cx + brx * 0.85, by + bry, cx - brx * 0.85, by + bry]), M); body = { x0: cx - brx, x1: cx + brx, y0: by - bry, y1: by + bry };
    P.stamp(rect(cx - brx, by + bry * 0.3, brx * 2 + 1, Math.max(1, 2 * S)), A, { over: [M], sep: false });
    for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 1.05, by - bry * 0.45, brx * 0.4, bry * 0.35), A);
    P.stamp(poly([cx - brx - 7 * S, by - bry * 0.3, cx - brx + 2 * S, by - bry * 0.3, cx - brx + 2 * S, by + bry * 0.4, cx - brx - 2.5 * S, by + bry * 0.95, cx - brx - 7 * S, by + bry * 0.4]), L);
    if (!opt.mini) P.stamp(star(cx - brx - 2.5 * S, by + bry * 0.15, 2.6 * S, 1.1 * S, 4, 0), X, { sep: false, flat: 1 });
    if (gh) { for (const d of [-1, 1]) P.stamp(poly([cx + d * hr * 0.5, hy - hr * 0.6, cx + d * hr * 1.5, hy - hr * 1.5, cx + d * hr * 0.9, hy - hr * 0.2]), M); flame(cx, hy - hr * 0.7, hr * 1.1); } else P.stamp(leaf(cx, hy - hr * 0.7, -Math.PI / 2 - 0.5, hr * (1.2 + ev * 0.5), hr * 0.28), X);
    P.stamp(ell(cx, hy, hr, hr * 0.95), M);
    if (!B) { P.stamp(rect(cx - hr * 0.7, hy - hr * 0.15, hr * 1.4 + 1, Math.max(2, hr * 0.38)), BK, { sep: false, flat: 1 }); P.stamp(rect(cx - 0.5, hy - hr * 0.15, 1, hr * 0.8), BK, { sep: false, flat: 1 }); }
    if (!fe.a) auge = 'glow';
    face = { x: cx, y: hy + hr * 0.02, hr: hr * 0.8, ex: 0.42, noMouth: true }; head = { x: cx, y: hy, rx: hr, ry: hr };
  } else if (arche === 'orb') {
    const r0 = 11 * S * f.bw, cy0 = gy - 10 * Z - r0;
    P.stamp(ell(cx, cy0 + 1 * S, r0 * 1.65, r0 * 0.42), A);
    P.stamp(ell(cx, cy0, r0, r0), M); body = { x0: cx - r0, x1: cx + r0, y0: cy0 - r0, y1: cy0 + r0 };
    if (!opt.mini) P.stamp(ell(cx - r0 * 0.35, cy0 - r0 * 0.4, r0 * 0.25, r0 * 0.2), WH, { over: [M], sep: false, flat: 0 });
    P.stamp(bez(cx - r0 * 1.6, cy0 + 1 * S, cx, cy0 + r0 * 0.75, cx + r0 * 1.6, cy0 + 1 * S, 0.9 * S, 0.9 * S), A, { sep: false });
    if (ev >= 0.5 && !opt.mini) for (let i = 0; i < 2 + Math.round(ev * 2); i++) { const a = f.v1 * 6 + i * 1.7; P.stamp(star(cx + Math.cos(a) * r0 * 1.7, cy0 - r0 * 0.9 + Math.sin(a) * r0 * 0.5, 2.6 * S, 1 * S, 4, 0), X, { flat: 1 }); }
    face = { x: cx, y: cy0 - r0 * 0.12, hr: r0, ex: 0.4 }; head = { x: cx, y: cy0, rx: r0, ry: r0 }; postHead(cx, cy0, r0, r0);
  } else if (arche === 'urne') {
    const w = 11 * S * f.bw, by = gy - 13 * S;
    P.stamp(ell(cx, gy - 2 * S, w * 0.65, 2.3 * S), A);
    if (ev >= 0.5) P.stamp(cat(ell(cx + 2 * S, by - 21 * S, 6 * S, 5.5 * S), bez(cx, by - 14 * S, cx - 4 * S, by - 17 * S, cx + 2 * S, by - 20 * S, 2.5 * S, 4 * S)), L);
    for (const d of [-1, 1]) P.stamp(ell(cx + d * (w + 1.5 * S), by - 5 * S, 3.2 * S, 4.2 * S), A);
    P.stamp(cat(ell(cx, by, w, 11 * S), rect(cx - w * 0.45, by - 15 * S, w * 0.9 + 1, 6 * S)), M, { cy: by, ry: 12 * S });
    P.stamp(ell(cx, by - 15 * S, w * 0.7, 2.4 * S), A);
    if (!opt.mini) { P.stamp(rect(cx - w, by + 3.5 * S, w * 2 + 1, Math.max(1, 2 * S)), A, { over: [M], keepSh: true }); for (let i = -2; i <= 2; i++) P.stamp(rect(cx + i * w * 0.36, by + 6.5 * S, 1, 2), X, { over: [M], keepSh: true }); const y0 = Math.round(by - 9 * S); for (let i = 0; i < 6 * S; i++) { const x = Math.round(cx + w * 0.4 + (i % 3 === 1 ? 1 : 0)), yy = y0 + i; if (P.get(x, yy) === M) P.sh[yy * G + x] = 3; } }
    body = { x0: cx - w, x1: cx + w, y0: by - 11 * S, y1: gy }; face = { x: cx, y: by - 2.5 * S, hr: w, ex: 0.42 }; head = { x: cx, y: by - 15 * S, rx: w * 0.7, ry: 3 * S };
    if (ev >= 0.5 && !B && !opt.mini) { P.set(cx, by - 21.5 * S, BK, 1); P.set(cx + 4 * S, by - 21.5 * S, BK, 1); }
  } else if (arche === 'vogelseite') {
    const brx = 12 * S * f.bw * vp([1, 0.88, 1.12], 1, 0), bry = 8.5 * S * f.bh * vp([1, 1.15, 0.9, 1.05], 3, 1), lh = Math.max(2, vp([4, 6, 3, 8, 5], 2, 1) * S);
    const bx = cx + 2 * S, by = gy - lh - bry, hr = 6.6 * S * f.hw * vp([1, 1.15, 0.9], 2, 0);
    const hx = bx - brx * 0.85, hy = by - bry * 0.75 - hr * 0.3;
    const schwanzT = fe.st || vp(['lang', 'hoch', 'faecher', 'kurz', 'gabel', 'schleppe'], 5, 2);
    const schnT = fe.sn || (has('langschnabel') ? vp(['lang', 'gross', 'nadel'], 1, 1) : vp(['kurz', 'haken', 'kegel', 'kurz', 'breit'], 3, 0));
    const kammT = has('kamm') ? vp(['locke', 'drei', 'haube'], 1, 0) : vp(['none', 'none', 'locke', 'none', 'drei', 'haube'], 5, 1);
    const tx = bx + brx * 0.8, ty = by - bry * 0.1;
    switch (schwanzT) {
      case 'lang': P.stamp(leaf(tx, ty, 0.25, 15 * S, 2.4 * S), A); P.stamp(leaf(tx, ty, 0.0, 12 * S, 2 * S), M); break;
      case 'hoch': for (let i = 0; i < 3; i++) P.stamp(leaf(tx - 1 * S, ty, -1.0 + i * 0.28, 11 * S, 2 * S), i % 2 ? M : A); break;
      case 'faecher': for (let i = -2; i <= 2; i++) P.stamp(leaf(tx - 2 * S, ty, i * 0.3, 11 * S, 2.2 * S), i % 2 ? A : M); break;
      case 'kurz': P.stamp(poly([tx - 2 * S, ty - 3 * S, tx + 6 * S, ty - 1 * S, tx - 2 * S, ty + 3 * S]), A); break;
      case 'gabel': P.stamp(leaf(tx, ty, -0.35, 13 * S, 1.8 * S), A); P.stamp(leaf(tx, ty, 0.35, 13 * S, 1.8 * S), A); break;
      default: for (let i = 0; i < 3; i++) P.stamp(bez(tx, ty, tx + 8 * S, ty + (2 + i * 3) * S, tx + (14 - i * 2) * S, gy - 1 * S - i * 1.5 * S, 1.8 * S, 0.8 * S), i % 2 ? M : A);
    }
    for (const o of [-2.5, 2]) { const x = bx + o * S; P.stamp(lineC(x, by + bry * 0.7, x - 1 * S, gy - 1, Math.max(0, 0.5 * S)), X, { flat: 2 }); P.stamp(rect(x - 3.5 * S, gy - 1, 4.5 * S + 1, 1), X, { flat: 2 }); }
    P.stamp(ell(bx, by, brx, bry), M); body = { x0: bx - brx, x1: bx + brx, y0: by - bry, y1: by + bry };
    if (!B) P.stamp(ell(bx - brx * 0.25, by + bry * 0.5, brx * 0.65, bry * 0.5), L, { over: [M], sep: false, cx: bx, cy: by, rx: brx, ry: bry });
    const fT = vp(['an', 'hoch', 'an', 'spitz'], 3, 0);
    if (ev >= 0.5 && fT === 'hoch') P.stamp(poly([bx - brx * 0.3, by - bry * 0.3, bx + brx * 0.2, by - bry - (10 + ev * 5) * S, bx + brx * 0.9, by - bry - (6 + ev * 4) * S, bx + brx * 0.6, by - bry * 0.1]), A);
    else P.stamp(poly([bx - brx * 0.45, by - bry * 0.35, bx + brx * 0.5, by - bry * 0.5, bx + brx * (fT === 'spitz' ? 1.25 : 0.9), by + bry * 0.25, bx + brx * 0.1, by + bry * 0.45]), A);
    if (kammT === 'locke') P.stamp(bez(hx, hy - hr * 0.8, hx + 1 * S, hy - hr * 1.9, hx + 6 * S, hy - hr * 1.3, 1.4 * S, 0.8 * S), X);
    else if (kammT === 'drei') for (let i = -1; i <= 1; i++) P.stamp(leaf(hx + i * hr * 0.2, hy - hr * 0.7, -Math.PI / 2 + i * 0.45, hr * 1.0, hr * 0.22), X);
    else if (kammT === 'haube') P.stamp(leaf(hx - hr * 0.2, hy - hr * 0.55, -0.55, hr * 1.9, hr * 0.42), X);
    if (!fe.o) ohr = 'none';
    preHead(hx, hy, hr, hr * 0.95);
    P.stamp(ell(hx, hy, hr, hr * 0.95), M);
    postHead(hx, hy, hr, hr * 0.95);
    if (!B) {
      const y0 = hy + hr * 0.1;
      if (schnT === 'lang') P.stamp(poly([hx - hr * 0.7, y0 - 1.2 * S, hx - hr * 0.7, y0 + 1.6 * S, hx - hr - 10 * S, y0 + 1 * S]), X, { flat: 0 });
      else if (schnT === 'gross') { P.stamp(poly([hx - hr * 0.6, y0 - 3 * S, hx - hr - 8 * S, y0 - 1 * S, hx - hr - 9 * S, y0 + 3 * S, hx - hr * 0.6, y0 + 3.2 * S]), X); if (!opt.mini) P.stamp(rect(hx - hr - 6 * S, y0 - 3 * S, Math.max(1, 1.5 * S), 7 * S), A, { over: [X], keepSh: true }); }
      else if (schnT === 'nadel') P.stamp(lineC(hx - hr * 0.8, y0, hx - hr - 12 * S, y0 + 1 * S, Math.max(0, 0.5 * S)), X, { flat: 2 });
      else if (schnT === 'haken') P.stamp(poly([hx - hr * 0.7, y0 - 1.6 * S, hx - hr - 4 * S, y0 - 0.5 * S, hx - hr - 3.5 * S, y0 + 3.5 * S, hx - hr * 0.7, y0 + 1.6 * S]), X, { flat: 0 });
      else if (schnT === 'breit') P.stamp(ell(hx - hr - 1.5 * S, y0 + 1 * S, 4 * S, 1.8 * S), X, { flat: 0 });
      else if (schnT === 'kegel') P.stamp(poly([hx - hr * 0.7, y0 - 2.4 * S, hx - hr - 4.5 * S, y0, hx - hr * 0.7, y0 + 2.4 * S]), X, { flat: 0 });
      else P.stamp(poly([hx - hr * 0.75, y0 - 1.5 * S, hx - hr - 4 * S, y0 + 0.3 * S, hx - hr * 0.75, y0 + 1.8 * S]), X, { flat: 0 });
    }
    face = { x: hx - hr * 0.1, y: hy - hr * 0.15, hr: hr * 1.4, single: true }; head = { x: hx, y: hy, rx: hr, ry: hr }; neck = { x: hx + hr * 0.6, y: hy + hr * 0.95, w: hr * 0.6 };
  } else if (arche === 'vogelflug') {
    const brx = 7.5 * S * f.bw, bry = 10 * S * f.bh, cyF = gy - 21 * S - 3 * Z, hr = 7 * S * f.hw, span = (20 + ev * 6) * S, fled = has('fl:fleder');
    const fT = fled ? 'haut' : (fe.fw || vp(['breit', 'sichel', 'gefingert', 'breit'], 1, 0));
    for (const d of [-1, 1]) {
      if (fT === 'lohe') { for (let i = 0; i < 3; i++) { const x = cx + d * (brx + (4 + i * 7) * S), y = cyF - bry * 0.1 - i * 2 * S; P.stamp(poly([x - d * 3 * S, y + 4 * S, x + d * 2 * S, y - (9 - i) * S, x + d * 6 * S, y - 2 * S, x + d * 9 * S, y - (7 - i) * S, x + d * 7 * S, y + 4 * S]), i % 2 ? X : E); } }
      else if (fT === 'doppel') { P.stamp(poly([cx + d * brx * 0.6, cyF - bry * 0.5, cx + d * span * 0.75, cyF - bry * 1.3, cx + d * span, cyF - bry * 0.6, cx + d * span * 0.55, cyF - bry * 0.1, cx + d * brx * 0.6, cyF + bry * 0.1]), A); P.stamp(poly([cx + d * brx * 0.6, cyF + bry * 0.0, cx + d * span * 0.7, cyF + bry * 0.1, cx + d * span * 0.85, cyF + bry * 0.8, cx + d * span * 0.4, cyF + bry * 0.6, cx + d * brx * 0.6, cyF + bry * 0.5]), E); }
      else if (fT === 'sichel') P.stamp(poly([cx + d * brx * 0.6, cyF - bry * 0.4, cx + d * span * 0.6, cyF - bry * 1.15, cx + d * span, cyF + bry * 0.1, cx + d * span * 0.55, cyF - bry * 0.3, cx + d * brx * 0.6, cyF + bry * 0.3]), A);
      else if (fT === 'haut') { P.stamp(poly([cx + d * brx * 0.6, cyF - bry * 0.5, cx + d * span * 0.75, cyF - bry * 1.2, cx + d * span, cyF - bry * 0.2, cx + d * span * 0.8, cyF + bry * 0.1, cx + d * span * 0.72, cyF + bry * 0.6, cx + d * span * 0.5, cyF + bry * 0.25, cx + d * span * 0.38, cyF + bry * 0.75, cx + d * brx * 0.6, cyF + bry * 0.4]), A); if (!opt.mini) P.stamp(lineC(cx + d * brx, cyF - bry * 0.3, cx + d * span * 0.74, cyF - bry * 1.1, 0), M, { over: [A], sep: false, flat: 2 }); }
      else {
        P.stamp(poly([cx + d * brx * 0.6, cyF - bry * 0.5, cx + d * span * 0.7, cyF - bry * 0.9, cx + d * span, cyF - bry * 0.3, cx + d * span * 0.9, cyF + bry * 0.35, cx + d * span * 0.5, cyF + bry * 0.5, cx + d * brx * 0.6, cyF + bry * 0.4]), A);
        if (fT === 'gefingert' && !opt.mini) for (let i = 0; i < 3; i++) P.stamp(leaf(cx + d * span * 0.9, cyF - bry * 0.1 + i * 2.4 * S, d > 0 ? 0.3 + i * 0.25 : Math.PI - 0.3 - i * 0.25, 5.5 * S, 1.3 * S), M);
        P.stamp(poly([cx + d * span * 0.45, cyF + bry * 0.1, cx + d * span * 0.95, cyF - bry * 0.1, cx + d * span * 0.9, cyF + bry * 0.35, cx + d * span * 0.5, cyF + bry * 0.5]), L, { over: [A], sep: false });
      }
    }
    const stf = fe.st || vp(['faecher', 'gabel', 'keil'], 2, 1);
    if (stf === 'schleppe') for (let i = -1; i <= 1; i++) P.stamp(bez(cx + i * 2 * S, cyF + bry * 0.6, cx + i * 6 * S, cyF + bry * 1.5, cx + i * 9 * S, gy + 2 * S, 2 * S, 0.7 * S), i ? X : E);
    else if (stf === 'gabel') for (const d of [-1, 1]) P.stamp(leaf(cx + d * 1 * S, cyF + bry * 0.6, Math.PI / 2 + d * 0.45, 11 * S, 2 * S), A);
    else if (stf === 'keil') P.stamp(poly([cx - 3 * S, cyF + bry * 0.6, cx + 3 * S, cyF + bry * 0.6, cx + 5 * S, cyF + bry * 1.6, cx - 5 * S, cyF + bry * 1.6]), A);
    else for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + i * 2 * S, cyF + bry * 0.6, Math.PI / 2 + i * 0.38, 9.5 * S, 2.2 * S), i ? A : M);
    for (const d of [-1, 1]) P.stamp(rect(cx + d * brx * 0.45 - 1 * S, cyF + bry * 0.9, 2 * S + 1, 2.5 * S), X, { flat: 2 });
    P.stamp(ell(cx, cyF, brx, bry), M); body = { x0: cx - brx, x1: cx + brx, y0: cyF - bry, y1: cyF + bry };
    if (!B) P.stamp(ell(cx, cyF + bry * 0.25, brx * 0.62, bry * 0.65), L, { over: [M], sep: false, cx: cx, cy: cyF, rx: brx, ry: bry });
    const hy = cyF - bry - hr * 0.2;
    if (!fe.o) ohr = fled ? 'horn' : 'none';
    preHead(cx, hy, hr, hr * 0.95);
    if (has('kamm')) { if (vi % 2) for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + i * hr * 0.2, hy - hr * 0.7, -Math.PI / 2 + i * 0.45, hr * 1.0, hr * 0.22), X); else P.stamp(poly([cx - hr * 0.2, hy - hr * 0.7, cx + hr * 0.5, hy - hr * 1.7, cx + hr * 0.3, hy - hr * 0.7]), X); }
    P.stamp(ell(cx, hy, hr, hr * 0.95), M);
    postHead(cx, hy, hr, hr * 0.95);
    if (!B) P.stamp(fled ? poly([cx - hr * 0.3, hy + hr * 0.2, cx + hr * 0.3, hy + hr * 0.2, cx, hy + hr * 1.3]) : poly([cx - hr * 0.32, hy + hr * 0.18, cx + hr * 0.32, hy + hr * 0.18, cx + hr * 0.18, hy + hr * 0.62, cx - hr * 0.12, hy + hr * 1.0, cx - hr * 0.05, hy + hr * 0.6]), X, { flat: 0 });
    if (!fe.a && ev >= 0.5) auge = 'fierce';
    face = { x: cx, y: hy - hr * 0.1, hr: hr, ex: 0.46, noMouth: true }; head = { x: cx, y: hy, rx: hr, ry: hr }; neck = { x: cx, y: cyF - bry * 0.8, w: brx * 0.75 };
  } else if (arche === 'gong') {
    const r0 = 12 * S * f.bw, cy0 = gy - 8 * S - r0;
    for (const d of [-1, 1]) { P.stamp(rect(cx + d * (r0 + 4 * S) - 1.2 * S, cy0 - r0 - 4 * S, 2.4 * S + 1, r0 * 2 + 12 * S), A); P.stamp(ell(cx + d * (r0 + 4 * S), gy - 1.5 * Z, 4 * S, 1.8 * Z), A); }
    P.stamp(rect(cx - r0 - 5.5 * S, cy0 - r0 - 5 * S, r0 * 2 + 11 * S + 1, Math.max(2, 2.6 * S)), A);
    for (const d of [-1, 1]) P.stamp(lineC(cx + d * r0 * 0.5, cy0 - r0 - 3 * S, cx + d * r0 * 0.5, cy0 - r0 * 0.8, 0), BK, { flat: 1 });
    P.stamp(ell(cx, cy0, r0, r0), M); body = { x0: cx - r0, x1: cx + r0, y0: cy0 - r0, y1: cy0 + r0 };
    if (!opt.mini) P.stamp(ell(cx, cy0, r0 * 0.78, r0 * 0.78), M);
    if (ev >= 0.5) { P.stamp(lineC(cx + r0 + 8 * S, cy0 + 2 * S, cx + r0 + 3 * S, cy0 + 9 * S, Math.max(0, 0.6 * S)), BK, { flat: 1 }); P.stamp(ell(cx + r0 + 8.5 * S, cy0 + 1 * S, 2.6 * S, 2.6 * S), X); }
    face = { x: cx, y: cy0 - r0 * 0.05, hr: r0 * 0.75, ex: 0.42 }; head = { x: cx, y: cy0 - r0 * 0.5, rx: r0 * 0.6, ry: r0 * 0.5 };
  } else if (arche === 'gabel') {
    const w = 7 * S * f.bw, top = gy - 40 * S, mid = gy - 20 * S;
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) P.stamp(bez(cx + d * (w + 5 + i * 3.5) * S, top + 2 * S, cx + d * (w + 7.5 + i * 3.5) * S, top + 8 * S, cx + d * (w + 5 + i * 3.5) * S, top + 14 * S, 0.5, 0.5), X, { flat: 1 });
    for (const d of [-1, 1]) P.stamp(cat(rect(cx + d * w - 1.8 * S, top, 3.6 * S + 1, mid - top), ell(cx + d * w, top, 1.8 * S, 1.8 * S)), M, { cx: cx + d * w, rx: 3 * S });
    P.stamp(rect(cx - w - 1.8 * S, mid - 2 * S, w * 2 + 3.6 * S + 1, 4 * S), M);
    for (const d of [-1, 1]) P.stamp(ell(cx + d * 4 * S, gy - 1.5 * Z, 3 * S, 1.8 * Z), A);
    P.stamp(ell(cx, gy - 10 * S, 7.5 * S, 8.5 * S), M); body = { x0: cx - 7.5 * S, x1: cx + 7.5 * S, y0: gy - 18 * S, y1: gy - 2 * S };
    face = { x: cx, y: gy - 10.5 * S, hr: 7 * S, ex: 0.42 }; head = { x: cx, y: gy - 12 * S, rx: 7 * S, ry: 6 * S };
    if (has('halo')) { const y = top - 5 * S; P.stamp(ell(cx, y, w * 1.2, 1.9 * S), X, { flat: 1 }); const inn = ell(cx, y, w * 1.2 - 1.6, Math.max(0.3, 1.9 * S - 1.5)); for (let i = 0; i < inn.length; i += 2) if (P.get(inn[i], inn[i + 1]) === X) P.set(inn[i], inn[i + 1], 0, 0); }
  }
  muster();
  zubehoer();
  if (reif >= 0 && !(reif === 0 && opt.mini)) reifezeichen();
  if (!opt.mini && (opt._k || 1) > 0.7) { const b = P.bounds(); if (b.y0 <= 0 || b.x0 <= 0 || b.x1 >= G - 1) return zeichneWesen(c, Object.assign({}, opt, { _k: (opt._k || 1) * 0.92 })); }
  haltung();
  drawFace();
  // schwebende Notenzeichen fuer Schall, Runen fuer Traum (nur gross)
  if (!opt.mini && T('erz') && body && !B && c.arche !== 'golem') { const y = Math.round(body.y0 + (body.y1 - body.y0) * 0.62); for (let i = -1; i <= 1; i += 2) { const x = Math.round((body.x0 + body.x1) / 2 + i * (body.x1 - body.x0) * 0.28); if (P.get(x, y) === M && P.get(x, y + 2) === M) { P.set(x, y, X, 1); P.set(x, y + 1, X, 1); P.set(x + i, y + 2, X, 1); } } }
  return P;
}

// Fertiges Bild als Canvas
function wesenCanvas(c, opt) {
  opt = opt || {};
  const P = zeichneWesen(c, opt), pal = wesenPalette(c, opt.shiny); if (P.fein) P.veredeln(c.fseed); const data = P.render(pal);
  const cv = document.createElement('canvas'); cv.width = P.w; cv.height = P.h;
  const ctx = cv.getContext('2d'); const id = ctx.createImageData(P.w, P.h);
  if (opt.view === 'back') { for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const a = (y * P.w + x) * 4, b = (y * P.w + (P.w - 1 - x)) * 4; id.data[a] = data[b]; id.data[a + 1] = data[b + 1]; id.data[a + 2] = data[b + 2]; id.data[a + 3] = data[b + 3]; } }
  else id.data.set(data);
  ctx.putImageData(id, 0, 0);
  return cv;
}
