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
  if (c.name === 'Matsch') { h = 30; s = 0.36; l = 0.46; }              // Schlamm ist braun
  if (c.name === 'Bleicholm') { h = 345; s = 0.34; l = 0.86; }          // der Name verpflichtet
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
    ramp(X[0], X[1], X[2]), ramp(350, 0.75, 0.68), ramp(ih, 0.85, 0.52), ramp(28, 0.42, 0.36), ramp(112, 0.45, 0.42), ramp(42, 0.9, 0.55), ramp(200, 0.62, 0.62), ramp(40, 0.48, 0.66)];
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
  langhals: [{ neig: 0.08 }, { neig: 0.1 }, { neig: 0.14 }],
  kugel: [{ dreh: 10, hoch: 5 }, { dreh: 8 }, { dreh: 8 }], tropfen: [{ welle: 3 }, { welle: 4 }, { welle: 4 }],
  vogelseite: [{ dreh: -9 }, { dreh: 10 }, { dreh: 12 }],
 
  pilz: [{ neig: 0.1 }, { neig: -0.1 }, { welle: 3 }], robbe: [{ dreh: -9 }, { dreh: -7 }, {}],
  frosch: [{ dreh: -8, hoch: 5 }, { duck: 0.92 }, { duck: 0.93, neig: 0.08 }], blume: [{ welle: 3 }, { welle: 5 }, { welle: 5 }],
  echse: [{ lauer: 0.16 }, { lauer: 0.14 }, { lauer: 0.14 }], trex: [{ dreh: 7 }, { dreh: 10 }, { dreh: 12 }],
  qualle: [{ welle: 4 }, { welle: 5 }, { welle: 5 }], stelz: [{ neig: 0.1 }, { neig: 0.12 }, { neig: 0.12 }], eule: [{ dreh: -9 }, { dreh: 6 }, { dreh: 6 }], flamme: [{ welle: 4 }, { welle: 5 }, { welle: 6 }],
  wolke: [{ hoch: 5 }, { hoch: 5 }, { hoch: 4 }], maske: [{ dreh: -10 }, { dreh: 8 }, { dreh: 6 }], glocke: [{ dreh: 12 }, { dreh: -8 }, { dreh: 6 }], stern: [{ dreh: 12 }, { dreh: -9, hoch: 4 }, { dreh: 8, hoch: 5 }], wirbel: [{ welle: 4 }, { welle: 6 }, { welle: 6 }],
  orb: [{ hoch: 5 }, { hoch: 5 }, { hoch: 5 }], pinguin: [{ dreh: 9 }, { neig: -0.1 }, { neig: -0.08 }], krake: [{ welle: 3 }, { welle: 5 }, { welle: 5 }], rochen: [{ dreh: 12, hoch: 5 }, { dreh: 16, hoch: 5 }, { dreh: 16, hoch: 5 }], wal: [{ dreh: -10 }, { dreh: -10 }, { dreh: -10 }],
  pflanze: [{ neig: -0.1 }, { neig: 0.1 }, {}], kristall: [{ dreh: 8 }, { neig: 0.08 }, { neig: 0.06 }], gabel: [{ dreh: 9 }, { dreh: 9 }, { dreh: 9 }], schnecke: [{ neig: 0.08 }, { neig: 0.1 }, {}], kaktus: [{ dreh: 7 }, { neig: 0.06 }, {}],
};
// von Hand: wer haengt, wer besonders stolz oder besonders geduckt ist
const HALTUNG_EIGEN = {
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
  'Zündel': ['wolf', 'sitz'], Lohfang: ['wolf', 'trab'], 'Brandmähne': ['wolf', 'stolz'], 'Kläff': ['hund', 'spiel'], 'Spürtreu': ['hund', 'sitz'], Schnurr: ['katze', 'sitz'], Samtpfot: ['katze', 'sitz'], Fauch: ['tiger', 'spiel'], Streifpelz: ['tiger', 'schleich'], 'Fangfürst': ['tiger', 'lieg'],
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
// ---------- Zweibeiner: R Kopf, hr Huefte, cr Brust, t Rumpf, b Beine, a Arme, aw und bw Dicke ----------
const ZWEI_ART = {
  affe: { R: 9.4, hr: 6.6, cr: 6.6, t: 8.5, b: 7, a: 13.5, aw: 1.9, bw: 2.1 }, gorilla: { R: 8.6, hr: 7.4, cr: 10.4, t: 10.5, b: 5, a: 15, aw: 3.6, bw: 3 }, baer: { R: 10.6, hr: 9.6, cr: 8.6, t: 9.5, b: 4.5, a: 10, aw: 2.9, bw: 3.4 },
  hase: { R: 8.8, hr: 7.2, cr: 5.6, t: 8.5, b: 7, a: 8.5, aw: 1.6, bw: 2.4 }, kaenguru: { R: 8.4, hr: 8.6, cr: 6.8, t: 11, b: 6, a: 9.5, aw: 2.1, bw: 2.9 }, biber: { R: 9.8, hr: 9.6, cr: 7.6, t: 8, b: 3.2, a: 8.5, aw: 2.1, bw: 2.6 },
  otter: { R: 8.8, hr: 7, cr: 6.4, t: 13, b: 4, a: 9, aw: 2, bw: 2.4 }, maulwurf: { R: 9.2, hr: 10, cr: 9, t: 6.5, b: 2.8, a: 8.5, aw: 2.8, bw: 2.8 }, eichhorn: { R: 9.2, hr: 7.6, cr: 6, t: 7.5, b: 4.5, a: 8, aw: 1.6, bw: 2.3 },
  echse: { R: 9.8, hr: 8.2, cr: 6.6, t: 8.5, b: 4.5, a: 8, aw: 2, bw: 2.7 }, stier: { R: 9.6, hr: 7.6, cr: 9.6, t: 9, b: 5.5, a: 11.5, aw: 3.1, bw: 2.9 }, zwerg: { R: 10, hr: 7.4, cr: 7, t: 6, b: 3.4, a: 9, aw: 2.3, bw: 2.6 },
  nilpferd: { R: 11, hr: 11, cr: 9.4, t: 7.5, b: 3.6, a: 9, aw: 2.9, bw: 3.6 }, tanuki: { R: 9.8, hr: 10.6, cr: 7.8, t: 8.5, b: 3.4, a: 10.5, aw: 2.2, bw: 2.7 }, maki: { R: 9.2, hr: 7.6, cr: 6, t: 7.5, b: 4.5, a: 9.5, aw: 1.7, bw: 2 },
  yeti: { R: 9, hr: 10, cr: 11.4, t: 9.5, b: 3.8, a: 14.5, aw: 4, bw: 4 }, faultier: { R: 9.6, hr: 8.6, cr: 8, t: 12, b: 9, a: 12, aw: 2.4, bw: 2.4 },
};
const ZWEI_WER = { // Name: [Art, Haltung, Gegenstand]
  Rankiro: ['echse', 'schreit'], Welluk: ['echse', 'hueft'], Nagwitz: ['eichhorn', 'halten', 'nuss'], Nagbold: ['eichhorn', 'halten', 'nuss'], 'Mümmel': ['hase', 'steh'], Sprungohr: ['hase', 'sprung'], Hangel: ['affe', 'schwing'], Schwingo: ['affe', 'jubel', 'frucht'], Astkaiser: ['gorilla', 'brust'],
  Stromotter: ['otter', 'hueft'], 'Dösel': ['faultier', 'haengt'], 'Trödelast': ['faultier', 'haengt'], Taps: ['baer', 'stolper'], Honigtatz: ['baer', 'halten', 'wabe'], Brummgrizz: ['baer', 'drohen'], Grabbax: ['maulwurf', 'graben'], Stollenherr: ['maulwurf', 'hueft'], Holzzahn: ['biber', 'halten', 'ast'], Dammwerk: ['biber', 'schulter', 'stamm'],
  Wutglut: ['stier', 'drohen'], Knuff: ['kaenguru', 'box'], Boxerik: ['kaenguru', 'deckung'], Faustram: ['kaenguru', 'box'], Klopf: ['zwerg', 'schulter', 'hammer'], Moorwatz: ['nilpferd', 'schreit'], Bumm: ['tanuki', 'brust'], Schlagfell: ['tanuki', 'trommeln'], Paukenherr: ['tanuki', 'brust'], Wumms: ['stier', 'brust'], Donnerpauk: ['stier', 'trommeln'],
  Noviz: ['maki', 'sitz'], Altmeister: ['maki', 'sitz'], Glimm: ['hase', 'steh'], Leuchtan: ['hase', 'schreit', 'laterne'], Schildbub: ['zwerg', 'halten', 'schild'], Bibber: ['baer', 'frieren'], Polartatz: ['baer', 'hueft'], Zottel: ['yeti', 'jubel'], Firnriese: ['yeti', 'schreit'],
};
// l, r: Arm links und rechts als [Ellbogen x, y, Hand x, y] in Armlaengen ab Schulter; f: Fuesse [x, gehoben] in Beinlaengen; k: Oberkoerper nach vorn; o: Kopf [x, y, Winkel]; h: ganzer Koerper hoch
const STELLUNG = {
  steh: { l: [-0.35, 0.45, -0.25, 0.95], r: [0.35, 0.45, 0.25, 0.95] }, hueft: { l: [-0.35, 0.5, -0.3, 1], r: [0.75, 0.25, 0.25, 0.62], o: [0, 1, 0.05] }, schreit: { l: [-0.5, 0.35, -0.95, 0.15], r: [0.5, 0.45, 0.55, 0.95], f: [[-0.75, 0.45], [0.55, 0]], k: -1.5 },
  jubel: { l: [-0.55, -0.15, -0.55, -0.85], r: [0.6, -0.1, 0.65, -0.8], o: [0, 0.5, 0] }, drohen: { l: [-0.65, -0.15, -0.85, -0.75], r: [0.65, -0.15, 0.85, -0.75], f: [[-0.35, 0], [0.4, 0]], o: [-0.5, -0.5, -0.08] },
  brust: { l: [-0.55, 0.42, -0.02, 0.4], r: [0.55, 0.12, 0.5, -0.4], f: [[-0.3, 0], [0.35, 0]], o: [0, 1, 0.08] }, trommeln: { l: [-0.55, -0.1, -0.45, -0.7], r: [0.6, 0.45, 0.15, 0.85], f: [[-0.3, 0], [0.35, 0]] },
  halten: { l: [-0.45, 0.5, -0.05, 0.62], r: [0.45, 0.5, -0.05, 0.75] }, schulter: { l: [-0.35, 0.45, -0.2, 0.95], r: [0.6, 0.2, 0.42, -0.25] }, box: { l: [-0.65, 0.12, -1.3, -0.12], r: [0.5, 0.45, -0.15, 0.05], f: [[-0.7, 0], [0.6, 0]], k: -2.5 }, deckung: { l: [-0.6, 0.4, -0.55, -0.2], r: [0.45, 0.5, -0.05, -0.1], f: [[-0.4, 0], [0.5, 0]], k: -1 },
  graben: { l: [-0.6, 0.15, -1.05, 0.5], r: [0.45, 0.35, -0.35, 0.65], k: -2, o: [-1, -1, -0.1] }, frieren: { l: [-0.4, 0.5, 0.25, 0.4], r: [0.5, 0.5, -0.3, 0.55], o: [0, -1, 0] }, stolper: { l: [-0.55, -0.05, -1.0, -0.3], r: [0.6, -0.05, 1.0, -0.3], f: [[-0.2, 0], [1.1, 0.8]], k: -5, o: [-1, -1, -0.12] },
  sprung: { l: [-0.5, 0.0, -1.05, -0.2], r: [-0.1, 0.3, -0.75, 0.15], f: [[0.9, 0.55], [1.5, 0.95]], k: -6, h: 9, o: [-1, 0, 0.05] }, schwing: { l: [-0.2, -0.5, -0.05, -1.1], r: [0.55, 0.25, 0.95, -0.1], f: [[-0.8, 0.9], [0.5, 0.35]], h: 5, k: -1 }, sitz: { l: [-0.5, 0.45, -0.7, 0.85], r: [0.5, 0.45, 0.7, 0.85], sitz: 1 }, haengt: {},
};
// ---------- Voegel: Art und Haltung ----------
const VOGEL_WER = {
  Federik: ['falke', 'segeln'], 'Böenfalk': ['falke', 'sturz'], Plappel: ['papagei', 'sitz'], Echovogel: ['papagei', 'auf'], Prachtara: ['papagei', 'segeln'], Bunthorn: ['tukan', 'sitz'], Liedrik: ['saenger', 'singt'], Rabenschalk: ['rabe', 'sitz'], Lodrian: ['feuer', 'segeln'], 'Phönax': ['feuer', 'auf'],
  Piep: ['floete', 'singt'], 'Flötan': ['floete', 'singt'], Orgelwind: ['floete', 'segeln'], Eitel: ['pfau', 'sitz'], Prunkrad: ['pfau', 'rad'], Lohgreif: ['adler', 'auf'], Nektaria: ['kolibri', 'segeln'], Donnerfink: ['fink', 'auf'], Messeraar: ['adler', 'sturz'], 'Sturmmöw': ['moewe', 'segeln'], Aschaar: ['feuer', 'segeln'], Sturmaar: ['adler', 'auf'],
  Husch: ['fledermaus', 'auf'], Flattrix: ['fledermaus', 'auf'], Nachtsegler: ['fledermaus', 'segeln'], Urschwing: ['flugsaurier', 'auf'], Gleitzahn: ['flugsaurier', 'segeln'],
};
const VOGEL_ART = { // k Kopf, l Rumpflaenge, d Dicke, b Beine, w Fluegellaenge
  falke: { k: 6.4, l: 9, d: 6.2, b: 4, w: 24 }, adler: { k: 7, l: 9.5, d: 7, b: 4.5, w: 25 }, papagei: { k: 7.6, l: 9, d: 6.2, b: 2.5, w: 21 }, tukan: { k: 7.6, l: 9.5, d: 7.2, b: 3, w: 18 }, saenger: { k: 7.4, l: 7.5, d: 7.4, b: 4.5, w: 16 }, rabe: { k: 7.2, l: 9.5, d: 6.8, b: 4.5, w: 20 }, feuer: { k: 6.2, l: 9, d: 5.4, b: 5, w: 24 },
  floete: { k: 7, l: 8, d: 6.6, b: 4, w: 21 }, pfau: { k: 5.6, l: 9.5, d: 6.6, b: 6, w: 15 }, kolibri: { k: 6.6, l: 7, d: 4.6, b: 1.5, w: 20 }, fink: { k: 7.4, l: 7.5, d: 6.8, b: 4, w: 19 }, moewe: { k: 6.6, l: 9.5, d: 6, b: 3.5, w: 27 }, fledermaus: { k: 7.6, l: 5.5, d: 6, b: 2.5, w: 23 }, flugsaurier: { k: 6.4, l: 8, d: 5.2, b: 4, w: 25 },
};
const GOLEM_WER = { Kullerkies: 'geroell', Brockel: 'geroell', Felsgrimm: 'geroell', Lavamol: 'vulkan', Kratergroll: 'vulkan', Hammerarm: 'schmied', Ambossar: 'schmied', Sumpfgroll: 'sumpf', Batz: 'ton', Tonkoloss: 'ton', Rufel: 'hoehle', Widerhall: 'hoehle', Grottenchor: 'hoehle', Gletschor: 'eis', Kerb: 'rune', 'Runwächter': 'rune', Altvordern: 'rune', Flechtling: 'moos', Altmoos: 'moos', Truhgrimm: 'truhe', 'Gipfelhüne': 'berg' };
// kopf: laken, kapuze, haar, wolke; saum: laken, rauch, kleid, wirbel, flosse, zacken; arm: aermel, kralle, keine, still, wind; x: Beiwerk
const GEIST_WER = {
  'Blütenfee': ['haar', 'bluete', 'aermel', 'fee'], Schwadem: ['wolke', 'rauch', 'keine', 'laub'], Laternix: ['kapuze', 'kleid', 'aermel', 'laterne'], Wabernis: ['laken', 'rauch', 'wind', ''], Nebelfrau: ['haar', 'rauch', 'aermel', 'schleier'], Buh: ['laken', 'laken', 'aermel', ''], Gruselin: ['laken', 'laken', 'kralle', 'maul'], Nachtmahr: ['mahr', 'rauch', 'kralle', ''],
  Nixengeist: ['haar', 'flosse', 'aermel', 'muschel'], Mucks: ['kapuze', 'rauch', 'still', ''], Stillmar: ['kapuze', 'kleid', 'still', 'tuch'], Wimmer: ['laken', 'rauch', 'aermel', 'maul'], Klageweib: ['haar', 'zacken', 'kralle', 'maul'], 'Lüftchen': ['wind', 'wirbel', 'wind', ''], Brisella: ['wind', 'wirbel', 'wind', 'blaetter'], Zephyra: ['haar', 'wirbel', 'wind', 'blaetter'],
  Grauschwad: ['wolke', 'rauch', 'keine', 'blitz'], 'Störgeist': ['wolke', 'zacken', 'kralle', 'blitz'], Kettgeist: ['helm', 'zacken', 'kralle', 'kette'], 'Flöckchen': ['kapuze', 'rauch', 'aermel', 'flocke'], Firnella: ['kapuze', 'kleid', 'aermel', 'flocke'], Winterra: ['haar', 'kleid', 'aermel', 'winter'], Frosthauch: ['laken', 'zacken', 'kralle', 'eis'], Eisschemen: ['kapuze', 'zacken', 'kralle', 'eis'],
  Klabaut: ['hut', 'laken', 'aermel', ''], Wrackspuk: ['hut', 'zacken', 'aermel', 'laterne'], Angedenk: ['haar', 'kleid', 'aermel', 'buch'], Animara: ['haar', 'wirbel', 'aermel', 'fee'],
};
const EIGEN_WESEN = new Set('Knospel Kerno Jungstamm Baumhüter Knollrich Tauknosp Florabell Teichkeim Lotosia Pusteblum Schirmflug Piekknirps Stachelturm Riffast Korallkron Knollhut Sporling Myzelord Dämmerpilz Glimmhut Happs Fangmaul Plitsch Glutklecks Matsch Tränchen Plopp Trotzflamm Flämmlein Irrwisch Schwel Miasmor Flausch Gewittrax Rostfleck Frostel Flimmer Merk Sinnbild Zapfenzahn Glubsch Tupfquak Pfeilgift Glucks Moorunke Schuppmaul Asching Fahl Eizahn Kiemling Tarnelo Äonechs Kriechhaus Spiralon Klappschal Perlmuta Buddel Stups Nadelrund Watschel Rutschwin Eisfrack Tiefenwal Tiefatem Tschilp Schnäbel Träller Sirrflug Gründel Krah Glimmspatz Funkspatz Scharte Krakeel Plansch Gleitpelz Heuler Walrox Kuller Gürtelpanz Paddel Tortugar Urwurz Krüglein Urnengeist Ritzstein Schriftwart Wabbel Quallux Nesselkron Tintling Krakonos Gleitwog Brandungar Schuhu Uhubert'.split(' '));      // jedes ein Einzelstueck, siehe eigenNeu()
const HANDGEBAUT = ['vier', 'zwei', 'vogel', 'vogelflug', 'golem', 'geist', 'drache', 'schlange', 'fisch', 'krebs', 'raupe', 'kokon', 'falter', 'ameise', 'kaefer', 'mantis'];
// Blick der Endformen: wer in der Chronik gutmuetig ist, schaut auch so
const BLICK = {};
'Falterra Lumiphor Fiedelbein Brummbass Bernbrumm Ambrakäf Würgatan Schuppfin Baumhüter Blütenfee Lotosia Wurzelgnom Weitsatz Brummhorn Pfeilgift Bunthorn Liedrik Nektaria Brandemse Gürtelpanz Rabenschalk Spiralon Laternix Nebelfrau Grimasso Glockenhall Prismar Glanzritt Solarion Zephyra Wirbelon Schirmflug Donnerfink Tonkoloss Glimmhut Grottenchor Eisfrack Polartatz Firnriese Wrackspuk Sturmmöw Angedenk Uraltus Schriftwart Wabenbrumm Animara Spürtreu Mammutan Jaulwolf Sphinxa Sonnenmähn Moorgeweih Samtpfot Glutrute Stollenherr Wirbelfuß Perlmuta Urnengeist Kammerton'.split(' ').forEach(n => { BLICK[n] = 'freundlich'; });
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
  const M = 1, L = 2, A = 3, E = 4, WH = 5, BK = 6, X = 7, PK = 8, AU = 9, HZ = 10, BL = 11, GO = 12, WA = 13, SA = 14;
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
  const zeich = fe.z || (HANDGEBAUT.includes(c.arche) || EIGEN_WESEN.has(c.name) ? 'none' : 0) || vp(['none', 'maske', 'blesse', 'socken', 'sattel', 'wange', 'halb', 'kehle', 'flecken', 'ohrspitz', 'streifen', 'stirn'], 7, 1);
  const zub = c.arche === 'zwei' && fe.zb === 'kappe' || ['golem', 'geist', 'drache', 'schlange', 'fisch', 'krebs', 'raupe', 'kokon', 'falter', 'ameise', 'kaefer', 'mantis'].includes(c.arche) || EIGEN_WESEN.has(c.name) ? 'none' : fe.zb || 'none';          // Zubehoer nur, wenn es zur Kreatur gehoert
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
    if (!face) return;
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
  // ---------- Kopfwerkzeug: Koordinaten in Kopfgroessen, links ist vorn ----------
  function kopfWerk(hx, hy, R, W, laune) {
    const cw = Math.cos(W), sw = Math.sin(W), fein = !opt.mini, det = fein && !B, st = (a, m, o) => P.stamp(a, m, o);
    const q = (a, b) => [hx + (a * cw - b * sw) * R, hy + (a * sw + b * cw) * R], pg = (...v) => { const o = []; for (let i = 0; i < v.length; i += 2) o.push(...q(v[i], v[i + 1])); return poly(o); };
    const e = (a, b, ra, rb) => { const v = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; v.push(a + Math.cos(t) * ra, b + Math.sin(t) * rb); } return pg(...v); };
    const bz = (a0, b0, a1, b1, a2, b2, r0, r1) => bez(...q(a0, b0), ...q(a1, b1), ...q(a2, b2), r0 * R, r1 * R), innen = { over: [M], sep: false, flat: 0 };
    const k = { q, pg, e, bz, st, det, innen, fein, hinten: [] };
    k.rund = (a, b, r, m) => { if (B && !k.zu) k.hinten.push(() => k.rund(a * 0.92, b + 0.2, r, m)); st(e(a, b, r, r), m || M); if (det) st(e(a, b + r * 0.12, r * 0.52, r * 0.52), PK, { over: [m || M], sep: false, flat: 0 }); };
    k.spitz = (a, b, len, br, neig, spitze) => { if (B && !k.zu) k.hinten.push(() => k.spitz(a * 0.9, b + 0.28, len, br, neig, spitze)); st(pg(a - br, b + 0.2, a + br, b + 0.22, a + neig, b - len), M, k.zu ? { sep: false } : undefined); if (det) st(pg(a - br * 0.5, b + 0.1, a + br * 0.5, b + 0.1, a + neig * 0.9, b - len * 0.7), PK, { over: [M], sep: false, flat: 0 }); if (spitze) st(pg(a + neig - br * 0.45, b - len * 0.55, a + neig + br * 0.45, b - len * 0.55, a + neig * 1.02, b - len * 1.04), A, { over: [M, PK], sep: false }); };
    k.nase = (a, b, ra, rb, m) => { if (B) return; st(e(a, b, ra, rb), m || BK, { sep: false, flat: m === PK ? 2 : 1 }); if (fein) P.set1(...q(a - ra * 0.3, b - rb * 0.4), WH, 2); };
    k.maul = (a, b, w) => { if (!det) return; const li = (x0, y0, x1, y1) => st(lineC(...q(x0, y0), ...q(x1, y1), 0), BK, { over: [M, L, A], sep: false, flat: 1 });
      if (laune === 'froh') { st(pg(a - w, b, a + w, b, a + w * 0.7, b + w * 0.72, a - w * 0.7, b + w * 0.72), BK, { sep: false, flat: 1 }); st(e(a, b + w * 0.5, w * 0.5, w * 0.24), PK, { over: [BK], sep: false, flat: 0 }); }
      else if (laune === 'frech') { li(a - w, b, a - w * 0.2, b + 0.1); li(a - w * 0.2, b + 0.1, a + w, b - 0.1); st(pg(a + w * 0.2, b + 0.04, a + w * 0.55, b + 0.02, a + w * 0.4, b + 0.2), WH, { sep: false, flat: 0 }); }
      else { li(a - w, b + 0.05, a, b); li(a, b, a + w, b + 0.05); if (laune === 'wild') for (const z of [-0.6, 0.6]) st(pg(a + w * z - 0.08, b + 0.03, a + w * z + 0.08, b + 0.03, a + w * z, b + 0.26), WH, { sep: false, flat: 0 }); } };
    k.zaehne = (a, b, w, h) => { if (det) { st(pg(a - w, b, a + w, b, a + w * 0.9, b + h, a - w * 0.9, b + h), WH, { flat: 0 }); st(lineC(...q(a, b), ...q(a, b + h), 0), WH, { over: [WH], sep: false, flat: 3 }); } };
    k.haare = (a, b) => { if (det) for (const v of [0, 0.14]) for (const d of [-1, 1]) st(lineC(...q(a + d * 0.45, b + v), ...q(a + d * 1.2, b + v * 2.4 - 0.08), 0), WH, { flat: 2, sep: false }); };
    k.gesicht = (a, b, ex, big) => { const p = q(a, b); face = { x: p[0], y: p[1], hr: R, ex, noMouth: true, big }; };
    k.ende = () => { if (B) { k.zu = 1; k.hinten.forEach(h => h()); } };
    return k;
  }
  // ---------- Zweibeiner ----------
  function zweibeiner() {
    const [art, platz, ding] = ZWEI_WER[c.name] || ['baer', 'steh'], a = ZWEI_ART[art], p = STELLUNG[platz], q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, u = S, gross = q3 / 2, fein = !opt.mini, blick = BLICK[c.name];
    const st = (pts, m, o) => P.stamp(pts, m, o), jung = q3 === 0, R = a.R * u * f.hw, dick = [0.9, 0.96, 1.04][q3] * (0.6 + f.bw * 0.4), hr = a.hr * u * dick, cr = a.cr * u * dick, bl = a.b * u * [0.7, 0.95, 1.08][q3], al = a.a * u * [0.82, 0.95, 1.02][q3], aw = Math.max(1, a.aw * u), bw = Math.max(1.1, a.bw * u), T0 = a.t * u * [0.78, 0.95, 1.05][q3];
    const laune = jung || blick === 'freundlich' ? 'froh' : q3 === 1 ? 'frech' : blick === 'stolz' ? 'ernst' : 'wild', faust = has('faust') && art !== 'yeti';
    if (art === 'faultier') return faultier(a, R, hr, cr, al, aw, q3);
    const hoch = (p.h || 0) * u, hx0 = cx + 1.5 * u - (p.k || 0) * 0.35 * u, hy0 = gy - hoch - (p.sitz ? hr * 0.92 : bl + hr * 0.78), bx = hx0 + (p.k || 0) * u, by = hy0 - T0 * (platz === 'sprung' ? 0.62 : 1), o = p.o || [0, 0, 0];
    // ---- Schweif
    const tx = hx0 + hr * 0.75, ty = hy0 + hr * 0.25;
    if (art === 'biber') { const x = tx + 5 * u, y = Math.min(gy - 3 * u, ty + 3 * u); st(bez(hx0 + hr * 0.4, y, tx, y, x - 1 * u, y - 1 * u, 3 * u, 2.4 * u), A); st(ell(x + 3.5 * u, y - 4 * u, 5 * u, 6.8 * u), A); if (fein) for (let i = -2; i <= 2; i++) { st(lineC(x - 0.5 * u, y - 4 * u + i * 2.4 * u, x + 7.5 * u, y - 5.5 * u + i * 2.4 * u, 0), A, { over: [A], sep: false, flat: 5 }); st(lineC(x - 0.5 * u, y - 5.5 * u + i * 2.4 * u, x + 7.5 * u, y - 4 * u + i * 2.4 * u, 0), A, { over: [A], sep: false, flat: 5 }); } }
    else if (art === 'eichhorn') { const n = [0.8, 0, 1.15][q3]; st(cat(bez(tx - 3 * u, gy - 5 * u, tx + 15 * u * n, gy - 4 * u, tx + 9 * u * n, gy - 22 * u * n, 3 * u, 6.4 * u * n), bez(tx + 9 * u * n, gy - 22 * u * n, tx + 5 * u * n, gy - 33 * u * n, tx + 13 * u * n, gy - 34 * u * n, 6 * u * n, 3.4 * u * n)), A); st(bez(tx + 1 * u, gy - 6 * u, tx + 13 * u * n, gy - 7 * u, tx + 9.5 * u * n, gy - 24 * u * n, 1 * u, 2.6 * u * n), L, { over: [A], sep: false }); }
    else if (art === 'kaenguru') { st(bez(hx0 + hr * 0.3, hy0 + hr * 0.3, tx + 6 * u, gy - 1 * u, tx + 13 * u, gy - 3 * u, 4.2 * u, 1.6 * u), M); }
    else if (art === 'otter') { st(bez(hx0 + hr * 0.4, hy0 + hr * 0.4, tx + 7 * u, gy + 0 * u, tx + 12 * u, gy - 9 * u, 3.8 * u, 1.8 * u), M); st(leaf(tx + 10 * u, gy - 6 * u, -1.2, 11 * u, 2.6 * u), X, {}); }
    else if (art === 'echse') { const fl = T('flut'); st(bez(hx0 + hr * 0.4, hy0 + hr * 0.3, tx + 8 * u, gy + 0 * u, tx + 11 * u, gy - 9 * u, 3.8 * u, 1.3 * u), M); if (fl) for (const w of [-2.1, -1.2, -0.4]) st(leaf(tx + 10.5 * u, gy - 8 * u, w, 9 * u, 2.4 * u), A); else st(leaf(tx + 10.5 * u, gy - 8 * u, -1.2, 8.5 * u, 3 * u), E); }
    else if (art === 'affe' || art === 'maki') { const n = art === 'maki' ? 1.15 : 0.95; st(cat(bez(tx - 3 * u, ty, tx + 11 * u * n, ty + 5 * u, tx + 9.5 * u * n, ty - 8 * u * n, 1.3 * u, 1.2 * u), bez(tx + 9.5 * u * n, ty - 8 * u * n, tx + 8.5 * u * n, ty - 16 * u * n, tx + 13 * u * n, ty - 14 * u * n, 1.2 * u, 1 * u)), M); if (art === 'maki' && fein) for (const [x, y] of [[7.5, 1], [10.4, -4], [9.6, -9], [10.4, -13.5]]) st(ell(tx + x * u * n, ty + y * u * n, 2 * u, 1.3 * u), A, { over: [M], keepSh: true }); }
    else if (art === 'tanuki') { st(bez(tx - 3 * u, ty + 1 * u, tx + 8 * u, ty + 5 * u, tx + 10 * u, ty - 6 * u, 2.6 * u, 4.6 * u), M); if (fein) for (const [x, y] of [[4, 2.4], [8.4, -1]]) st(ell(tx + x * u, ty + y * u, 2 * u, 5.4 * u), A, { over: [M], keepSh: true }); st(ell(tx + 10.5 * u, ty - 8 * u, 3.6 * u, 3.4 * u), A); }
    else if (art === 'stier') { st(bez(tx - 2 * u, ty, tx + 9 * u, ty + 4 * u, tx + 10 * u, ty - 5 * u, 1 * u, 0.8 * u), M); if (T('glut')) flame(tx + 10 * u, ty - 3 * u, 8 * u); else st(leaf(tx + 10 * u, ty - 4 * u, -1.1, 6 * u, 2.2 * u), X); }
    else if (art === 'hase') st(ell(tx + 0.5 * u, ty + 0.5 * u, 3.4 * u, 3.2 * u), L); else if (art === 'baer') st(ell(tx, ty, 2.4 * u, 2.2 * u), M);
    // ---- Beine
    const lang = art === 'hase' || art === 'kaenguru', huf = art === 'stier', fuesse = p.f || [[-0.22, 0], [0.25, 0]];
    const bein = (i) => { const d = i ? 1 : -1, x = hx0 + d * hr * 0.48, fx = x + fuesse[i][0] * Math.max(bl, 5 * u), fy = gy - hoch * 0.85 - fuesse[i][1] * (bl + 3 * u), fo = i ? { flat: 2 } : undefined, ox = i ? fo : undefined;
      st(bez(x, hy0 + hr * 0.2, (x + fx) / 2 - (lang ? 3 : 1) * u, (hy0 + fy) / 2 + 1 * u, fx, fy - 2 * u, bw * (lang ? 1.7 : 1.25), bw * (lang ? 0.8 : 0.95)), M, ox);
      if (huf) { st(poly([fx - bw, fy - 3.4 * u, fx + bw, fy - 3.4 * u, fx + bw * 1.2, fy, fx - bw * 1.5, fy]), BK, { flat: 1 }); return; }
      const fr = lang ? 6 * u : art === 'baer' || art === 'yeti' || art === 'nilpferd' ? 4.4 * u : 3.6 * u, fm = ['affe', 'gorilla', 'maki', 'tanuki', 'zwerg', 'biber', 'maulwurf'].includes(art) ? A : M; st(ell(fx - fr * 0.42, fy - 1.7 * u, fr, 2 * u), fm, ox);
      if (fein && ['baer', 'yeti', 'maulwurf', 'echse', 'nilpferd', 'otter', 'biber'].includes(art)) for (let z = 0; z < 3; z++) P.set(fx - fr * 1.25 + z * 2 * u, fy - 0.9 * u, WH, 0); };
    if (p.sitz) { for (const d of [1, -1]) { st(bez(hx0 + d * hr * 0.5, gy - 3.2 * u, hx0 + d * (hr + 6 * u), gy - 4 * u, hx0 - d * 1 * u, gy - 1.8 * u, 3 * u, 2 * u), M); st(ell(hx0 - d * 2 * u, gy - 1.6 * u, 3.4 * u, 1.7 * u), A); } } else { bein(1); if (platz === 'sprung') bein(0); }
    // ---- Arme
    const hand = (x, y, fern, d) => { const fo = fern ? { flat: 2 } : undefined;
      if (art === 'kaenguru') { st(ell(x, y, 4.6 * u * (0.85 + gross * 0.25), 4.2 * u * (0.85 + gross * 0.25)), X, fern ? { flat: 0 } : undefined); st(ell(x + 1.5 * u, y - 3 * u, 1.8 * u, 1.6 * u), X); return; }
      if (art === 'maulwurf') { st(ell(x, y, 3.8 * u, 3.4 * u), A, fo); for (let i = -1; i <= 1; i++) st(poly([x + i * 2.2 * u - 1 * u, y + 1 * u, x + i * 2.2 * u + 1 * u, y + 1 * u, x + i * 2.9 * u - 1 * u, y + (5.5 + gross * 2.5) * u]), WH, { flat: i ? 2 : 0 }); return; }
      const r = (art === 'gorilla' ? 4 : art === 'yeti' ? 4.4 : art === 'baer' || art === 'stier' ? 3.3 : 2.5) * u; st(ell(x, y, r, r * 0.95), ['affe', 'gorilla', 'maki', 'tanuki', 'biber', 'zwerg', 'yeti'].includes(art) || faust ? A : M, fo);
      if (fein && (art === 'baer' && q3 === 2 || art === 'yeti')) for (let i = -1; i <= 1; i++) st(poly([x + i * r * 0.55 - 0.8 * u, y - r * 0.5 * (platz === 'drohen' || platz === 'jubel' ? 1 : -1), x + i * r * 0.55 + 0.8 * u, y - r * 0.5 * (platz === 'drohen' || platz === 'jubel' ? 1 : -1), x + i * r * 0.65, y - r * 1.4 * (platz === 'drohen' || platz === 'jubel' ? 1 : -1)]), WH, { flat: 0 }); };
    const sl = [bx - cr * 0.78, by - cr * 0.12], sr = [bx + cr * 0.8, by - cr * 0.12], griff = (s0, v) => [s0[0] + v[2] * al, s0[1] + v[3] * al];
    const arm = (s0, v, fern) => { const h = griff(s0, v), ex = s0[0] + v[0] * al, ey = s0[1] + v[1] * al, fo = fern ? { flat: 2 } : undefined; st(cat(bez(s0[0], s0[1], (s0[0] + ex) / 2, (s0[1] + ey) / 2, ex, ey, aw * 1.15, aw), bez(ex, ey, (ex + h[0]) / 2, (ey + h[1]) / 2, h[0], h[1], aw, aw * (art === 'gorilla' || art === 'yeti' ? 1.15 : 0.85))), M, fo); if (art === 'yeti' && fein) for (const t of [0.25, 0.55, 0.85]) st(leaf(ex + (h[0] - ex) * t, ey + (h[1] - ey) * t, 1.2, 5 * u, 1.5 * u), M); hand(h[0], h[1], fern); return h; };
    const vorn = ['halten', 'box', 'deckung', 'graben', 'frieren'].includes(platz);      // greift der rechte Arm vor den Bauch?
    if (!vorn && !(platz === 'hueft') && platz !== 'trommeln' && platz !== 'brust' && !(platz === 'schulter')) arm(sr, p.r, true);
    if (platz === 'schwing') { const h = griff(sl, p.l); st(bez(h[0] + 3 * u, 1 * Z, h[0] - 3 * u, h[1] * 0.5, h[0], h[1], 1 * u, 1 * u), BL, { flat: 0 }); st(bez(h[0], h[1], h[0] + 2 * u, h[1] + 9 * u, h[0] - 4 * u, h[1] + 17 * u, 1 * u, 0.8 * u), BL, { flat: 0 }); for (const [y, w] of [[0.3, 0.4], [0.6, 2.6]]) st(leaf(h[0], h[1] * y + 2 * Z, w, 7 * u, 2 * u), BL); }
    if (ding === 'stamm' || ding === 'hammer') { const h = griff(sr, p.r); if (ding === 'stamm') { st(bez(h[0] - 17 * u, h[1] + 1 * u, h[0], h[1] - 1.5 * u, h[0] + 12 * u, h[1] - 4 * u, 3.4 * u, 3.4 * u), HZ); st(ell(h[0] - 17.5 * u, h[1] + 1 * u, 2.2 * u, 3.4 * u), L, { flat: 0 }); st(ell(h[0] - 17.5 * u, h[1] + 1 * u, 0.9 * u, 1.5 * u), HZ, { flat: 0 }); st(leaf(h[0] + 8 * u, h[1] - 6 * u, -1.1, 8 * u, 2.4 * u), BL); } else { st(lineC(h[0] - 6 * u, h[1] + 8 * u, h[0] + 9 * u, h[1] - 14 * u, 1.5 * u), HZ); st(poly([h[0] + 0 * u, h[1] - 19 * u, h[0] + 13 * u, h[1] - 10 * u, h[0] + 19 * u, h[1] - 18 * u, h[0] + 6 * u, h[1] - 27 * u]), WH, { flat: 2 }); } }
    // ---- Rumpf
    st(cat(bez(hx0, hy0, hx0 + 0.6 * u, (hy0 + by) / 2, bx, by, hr, cr)), M); if (art === 'gorilla' || art === 'yeti' || art === 'stier') st(ell(bx, by - cr * 0.1, cr * 1.16, cr * 0.86), M, { sep: false });
    body = { x0: Math.min(hx0 - hr, bx - cr), x1: Math.max(hx0 + hr, bx + cr), y0: by - cr, y1: gy - hoch };
    if (!B) { const bauch = art === 'tanuki' || art === 'nilpferd' ? 0.76 : art === 'gorilla' ? 0.62 : 0.64; st(bez(hx0 - hr * 0.12, hy0 + hr * 0.12, (hx0 + bx) / 2 - 0.8 * u, (hy0 + by) / 2, bx - cr * 0.15, by + cr * 0.05, hr * bauch, cr * (art === 'gorilla' ? 0.78 : 0.56)), has('trommel') && art !== 'gorilla' ? WH : L, { over: [M], sep: has('trommel') }); if (art === 'gorilla' && fein) { st(lineC(bx - cr * 0.1, by - cr * 0.3, bx - cr * 0.1, hy0, 0), L, { over: [L], sep: false, flat: 5 }); st(bez(bx - cr * 0.75, by + cr * 0.25, bx - cr * 0.4, by + cr * 0.55, bx - cr * 0.1, by + cr * 0.3, 0, 0), L, { over: [L], sep: false, flat: 5 }); st(bez(bx + cr * 0.55, by + cr * 0.25, bx + cr * 0.2, by + cr * 0.55, bx - cr * 0.1, by + cr * 0.3, 0, 0), L, { over: [L], sep: false, flat: 5 }); }
      if (art === 'echse' && fein) for (let i = 0; i < 4; i++) { const y = hy0 + hr * 0.6 - i * 3 * u; st(lineC(hx0 - hr * 0.7, y, hx0 + hr * 0.55, y, 0), L, { over: [L], sep: false, flat: 2 }); }
      if (has('trommel') && fein) { const x = hx0 - hr * 0.12, y = hy0; for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2; st(ell(x + Math.cos(w) * hr * 0.86, y + Math.sin(w) * hr * 0.84, 0.8 * u, 0.8 * u), X, { over: [M, WH], sep: false, flat: 1 }); } st(star(x, y, hr * 0.32, hr * 0.13, T('funke') ? 4 : 6, 0), X, { over: [WH], sep: false, flat: 0 }); } }
    else if (art === 'gorilla') st(ell(bx, by + cr * 0.3, cr * 0.8, cr * 0.7), WH, { over: [M], sep: false, flat: 2 });
    if (art === 'yeti' && fein) for (let i = 0; i < 9; i++) st(leaf(bx - cr + i * cr * 0.25, by + cr * (0.35 + (i % 3) * 0.3), 1.5, 5.5 * u, 1.7 * u), M);
    if (platz !== 'sprung' && !p.sitz) bein(0);
    // ---- Kopf
    const hx = bx - 1.2 * u + o[0] * u, hy = by - cr * 0.55 - R * (art === 'gorilla' || art === 'yeti' ? 0.42 : art === 'kaenguru' || art === 'otter' ? 0.9 : 0.74) - o[1] * u, k = kopfWerk(hx, hy, R, o[2], laune), { q, pg, e, bz, det, innen } = k;
    neck = { x: bx - 0.5 * u, y: by - cr * 0.5, w: cr * 0.72 }; head = { x: hx, y: hy, rx: R, ry: R * 0.9 };
    if (art === 'kaenguru' || art === 'otter') st(bez(bx, by, bx, (by + hy) / 2, hx + R * 0.15, hy + R * 0.3, cr * 0.8, R * 0.6), M);
    let ax = -0.08, ay = -0.05, exx = 0.42, big = 1;
    if (art === 'affe' || art === 'gorilla') {
      const g = art === 'gorilla'; if (!g) for (const d of [-1, 1]) k.rund(d * 0.98, 0.02, 0.3); else st(cat(e(0.05, -0.75, 0.62, 0.55), pg(-0.55, -0.7, 0.65, -0.7, 0.1, -1.55)), M);
      st(cat(e(0, -0.1, 0.96, 0.86), e(-0.06, 0.38, 0.72, 0.5)), M); if (!B) { st(cat(e(-0.38, -0.08, 0.4, 0.38), e(0.26, -0.08, 0.4, 0.38), e(-0.08, 0.42, 0.64, 0.42)), L, innen); if (g) st(cat(bz(-0.85, -0.42, -0.4, -0.62, -0.08, -0.38, 0.12, 0.13), bz(0.72, -0.42, 0.3, -0.62, -0.08, -0.38, 0.12, 0.13)), M); if (det) for (const d of [-1, 1]) st(e(-0.08 + d * 0.12, 0.22, 0.07, 0.05), BK, { sep: false, flat: 1 }); }
      if (!g) for (const t of [-0.35, 0, 0.35]) st(leaf(...q(0.02, -0.8), -Math.PI / 2 + t, R * 0.55, R * 0.13), M); if (g) st(leaf(...q(0.2, -1.3), -0.9, R * 0.9, R * 0.24), BL); k.maul(-0.08, 0.5, 0.32); ax = -0.06; ay = g ? -0.12 : -0.08; exx = 0.34; big = g ? 0.95 : 1.1;
    } else if (art === 'baer') {
      k.rund(-0.72, -0.72, 0.3); k.rund(0.74, -0.7, 0.32); st(cat(e(0, 0, 1.04, 0.92), e(0, 0.3, 1.0, 0.62)), M);
      if (!B) { st(e(-0.12, 0.42, 0.52, 0.4), L, innen); k.nase(-0.14, 0.2, 0.18, 0.12); if (q3 === 2) for (const d of [-1, 1]) st(pg(d * 1.0, 0.2, d * 1.28, 0.42, d * 0.98, 0.55, d * 1.12, 0.8, d * 0.7, 0.78), M); }
      if (platz === 'drohen' && det) { st(e(-0.12, 0.62, 0.34, 0.26), BK, { flat: 1 }); st(e(-0.12, 0.74, 0.22, 0.12), PK, { over: [BK], sep: false, flat: 0 }); for (const d of [-0.32, 0.08]) st(pg(d - 0.08, 0.42, d + 0.08, 0.42, d, 0.64), WH, { sep: false, flat: 0 }); } else k.maul(-0.12, 0.48, 0.22); ay = -0.1;
      if (T('schwarm') && fein) { const rr = mulberry(c.fseed); for (let i = 0; i < q3 * 3 + 1; i++) { const x = hx + (rr() * 3.4 - 1.7) * R, y = hy - (0.7 + rr() * 0.9) * R; st(ell(x + 1 * u, y - 1.4 * u, 1.2 * u, 0.9 * u), WH, { flat: 0, under: true }); st(ell(x, y, 1.5 * u, 1.1 * u), GO, { flat: 0, under: true }); P.set(x, y, BK, 1); } }
    } else if (art === 'hase') {
      const li = T('licht'), len = [1.5, 1.75, 2.0][q3], vom = platz === 'sprung'; const ohrh = (x0, nei, fern) => { const w = -Math.PI / 2 + nei; st(leaf(...q(x0, -0.6), w + o[2], R * len, R * 0.3), M, fern ? { flat: 2 } : undefined); if (det) st(leaf(...q(x0 + Math.cos(w) * 0.25, -0.6 + Math.sin(w) * 0.25), w + o[2], R * len * 0.72, R * 0.15), li ? X : PK, { over: [M], sep: false, flat: 0 }); if (li && fein) { const z = q(x0 + Math.cos(w) * len, -0.6 + Math.sin(w) * len); st(ell(z[0], z[1], R * 0.17, R * 0.17), X, { flat: 1 }); } };
      ohrh(-0.38, vom ? 1.0 : -0.18, true); ohrh(0.38, vom ? 1.25 : 0.24); st(cat(e(0, -0.04, 0.88, 0.86), e(-0.36, 0.34, 0.46, 0.4), e(0.32, 0.34, 0.5, 0.42)), M);
      if (!B) { st(cat(e(-0.28, 0.44, 0.26, 0.22), e(0.06, 0.44, 0.28, 0.22)), L, innen); k.nase(-0.12, 0.27, 0.11, 0.08, PK); k.haare(-0.12, 0.4); k.zaehne(-0.12, 0.54, 0.12, 0.2); } if (li && det) st(star(...q(-0.06, -0.55), R * 0.22, R * 0.09, 4, 0), X, { sep: false, flat: 1 }); ay = -0.06; big = 1.1; exx = 0.44;
    } else if (art === 'kaenguru') {
      for (const [x0, w] of [[-0.42, -1.85], [0.45, -1.2]]) { st(leaf(...q(x0, -0.55), w + o[2], R * 1.25, R * 0.34), M); if (det) st(leaf(...q(x0, -0.7), w + o[2], R * 0.95, R * 0.17), PK, { over: [M], sep: false, flat: 0 }); }
      st(cat(e(0.05, -0.08, 0.86, 0.8), pg(-0.3, -0.35, -1.05, 0.25, -1.05, 0.62, -0.2, 0.75, 0.4, 0.55), e(-0.95, 0.42, 0.24, 0.24)), M); if (!B) { st(pg(-1.15, 0.45, -0.4, 0.4, 0.3, 0.55, 0, 0.8, -0.95, 0.75), L, innen); k.nase(-1.06, 0.3, 0.17, 0.12); } k.maul(-0.68, 0.56, 0.22); if (fein) { st(pg(-0.8, -0.42, 0.95, -0.52, 0.93, -0.3, -0.84, -0.2), X, { over: [M], sep: false, flat: 0 }); if (!B) st(cat(leaf(...q(0.85, -0.4), 0.2, 6 * u, 1.5 * u), leaf(...q(0.85, -0.4), 0.7, 6 * u, 1.5 * u)), X); } ax = -0.16; ay = 0.02; exx = 0.38;
    } else if (art === 'biber') {
      k.rund(-0.76, -0.6, 0.22); k.rund(0.78, -0.58, 0.24); st(cat(e(0, -0.05, 0.98, 0.82), e(-0.42, 0.34, 0.56, 0.46), e(0.4, 0.34, 0.56, 0.46)), M); if (!B) { st(cat(e(-0.36, 0.38, 0.34, 0.28), e(0.14, 0.38, 0.36, 0.28)), L, innen); k.nase(-0.12, 0.14, 0.2, 0.14); k.haare(-0.12, 0.36); k.zaehne(-0.12, 0.56, 0.2, 0.38); } if (det) st(pg(-0.5, -0.86, 0.5, -0.86, 0.2, -0.55, -0.2, -0.55), A, { over: [M], keepSh: true }); ay = -0.12;
    } else if (art === 'otter') {
      k.rund(-0.88, -0.32, 0.18); k.rund(0.88, -0.3, 0.2); st(cat(e(0, -0.05, 0.98, 0.76), e(-0.05, 0.32, 0.82, 0.48)), M); if (!B) { st(cat(e(-0.34, 0.34, 0.34, 0.27), e(0.12, 0.34, 0.36, 0.27), e(-0.1, 0.58, 0.4, 0.22)), L, innen); k.nase(-0.12, 0.12, 0.19, 0.12); k.haare(-0.12, 0.34); } k.maul(-0.12, 0.46, 0.24); if (det) for (const w of [-0.5, 0, 0.5]) st(leaf(...q(0.1 + w * 0.4, -0.62), -1.3 + w, R * (0.75 - Math.abs(w) * 0.5), R * 0.15), X); ay = -0.16; exx = 0.46;
    } else if (art === 'maulwurf') {
      st(cat(e(0.05, 0, 0.98, 0.9), pg(-0.2, -0.15, -1.15, 0.3, -1.1, 0.55, -0.1, 0.75)), M); if (!B) { st(e(-1.18, 0.4, 0.24, 0.22), PK, { flat: 0 }); for (const w of q3 ? [2.4, 3.1, 3.8, 4.5] : []) st(leaf(...q(-1.22, 0.4), w, R * 0.34, R * 0.1), PK, { flat: 0 }); k.haare(-0.75, 0.35); } k.maul(-0.6, 0.6, 0.24);
      if (q3 === 2) { const kp = []; const z = e(0.08, -0.36, 1.06, 0.78); const y0 = q(0, -0.32)[1]; for (let i = 0; i < z.length; i += 2) if (z[i + 1] <= y0) kp.push(z[i], z[i + 1]); st(kp, A); st(pg(-1.15, -0.36, 1.2, -0.36, 1.2, -0.2, -1.2, -0.2), A, { flat: 2 }); if (!B) { st(e(-0.4, -0.72, 0.26, 0.26), BK, { flat: 1 }); st(e(-0.4, -0.72, 0.17, 0.17), X, { sep: false, flat: 1 }); } } ax = -0.22; ay = 0.02; exx = 0.34; big = 0.8;
    } else if (art === 'eichhorn') {
      k.spitz(-0.5, -0.55, 0.75, 0.26, -0.18, true); k.spitz(0.54, -0.54, 0.75, 0.28, 0.2, true); st(cat(e(0, -0.05, 0.9, 0.82), e(-0.42, 0.32, 0.52, 0.42), e(0.36, 0.32, 0.54, 0.44)), M); if (!B) { st(cat(e(-0.42, 0.42, 0.4, 0.3), e(0.2, 0.42, 0.42, 0.3)), L, innen); k.nase(-0.14, 0.2, 0.12, 0.09); k.zaehne(-0.14, 0.48, 0.13, 0.24); } ay = -0.08; big = 1.1;
    } else if (art === 'echse') {
      const fl = T('flut'); if (fl) for (const d of [-1, 1]) for (const w of [-0.55, 0, 0.55]) st(leaf(...q(d * 0.75, 0), (d > 0 ? 0 : Math.PI) + w * d - 0.25 * d, R * 0.95, R * 0.22), A); else { for (const w of [-0.9, -0.3, 0.3, 0.9]) st(leaf(...q(0.05, -0.35), -Math.PI / 2 + w, R * 1.05, R * 0.3), E); }
      st(cat(e(0, -0.08, 0.96, 0.84), e(-0.14, 0.34, 0.86, 0.46)), M); if (!B) { st(e(-0.14, 0.54, 0.66, 0.24), L, innen); if (det) for (const d of [-0.32, 0]) st(e(d, 0.2, 0.05, 0.05), BK, { sep: false, flat: 1 }); } k.maul(-0.14, 0.42, 0.36); if (fein) for (const [x, y] of [[0.55, -0.5], [0.72, -0.22], [0.38, -0.7]]) st(e(x, y, 0.1, 0.08), A, { over: [M], keepSh: true }); ay = -0.14; exx = 0.46; big = 1.05;
    } else if (art === 'stier') {
      const n = [0.6, 0, 1.15][q3]; for (const d of [-1, 1]) { st(leaf(...q(d * 0.72, -0.18), d > 0 ? 0.25 : Math.PI - 0.25, R * 0.7, R * 0.2), M); st(bz(d * 0.5, -0.62, d * (0.95 + n * 0.45), -0.75, d * (0.85 + n * 0.5), -0.75 - n * 0.75, 0.2, 0.05), WH); }
      st(cat(e(0, -0.1, 0.86, 0.8), e(-0.08, 0.44, 0.62, 0.44)), M); if (!B) { st(e(-0.08, 0.5, 0.54, 0.34), L, innen); if (det) { for (const d of [-0.28, 0.12]) st(e(d, 0.4, 0.08, 0.07), BK, { sep: false, flat: 1 }); if (q3 === 2) { st(e(-0.08, 0.62, 0.16, 0.17), X, { flat: 1 }); st(e(-0.08, 0.6, 0.08, 0.09), L, { over: [X], sep: false, flat: 2 }); } } } k.maul(-0.08, jung ? 0.58 : 0.78, 0.22); if (!T('glut')) for (const w of [-0.4, 0, 0.4]) st(leaf(...q(0, -0.75), -Math.PI / 2 + w, R * 0.6, R * 0.16), X); ay = -0.14; exx = 0.42;
    } else if (art === 'zwerg') {
      const ritter = ding === 'schild'; st(e(0, 0, 0.98, 0.92), B ? A : L); if (!B && !ritter) { st(cat(pg(-0.85, 0.2, 0.75, 0.2, 0.5, 1.15, -0.1, 1.5, -0.65, 1.1), e(-0.3, 0.3, 0.4, 0.22), e(0.12, 0.3, 0.4, 0.22)), M); } if (!B) st(e(-0.12, 0.18, 0.2, 0.17), PK, { flat: 0 });
      const kp = [], z = e(0, -0.2, 1.1, 0.95), y0 = q(0, -0.28)[1]; for (let i = 0; i < z.length; i += 2) if (B || z[i + 1] <= y0) kp.push(z[i], z[i + 1]); st(kp, ritter ? M : A); if (!B) st(pg(-1.18, -0.42, 1.16, -0.42, 1.16, -0.2, -1.2, -0.2), ritter ? A : M, { flat: 0 }); if (ritter) for (const w of [0, 0.4, 0.8]) st(leaf(...q(0.05, -1.05), -1.5 + w, R * 0.95, R * 0.2), X); else { st(e(0, -1.12, 0.2, 0.16), M); for (const d of [-0.7, 0.7]) st(e(d, -0.32, 0.08, 0.08), X, { sep: false, flat: 1 }); } if (ritter) k.maul(-0.1, 0.46, 0.24); ax = -0.1; ay = 0.02; exx = 0.42; big = 0.95;
    } else if (art === 'nilpferd') {
      k.rund(-0.6, -0.92, 0.18); k.rund(0.62, -0.9, 0.2); st(e(0.02, -0.4, 0.76, 0.66), M); if (!B) { st(e(-0.08, 0.72, 0.86, 0.42), BK, { flat: 1 }); st(e(-0.08, 0.86, 0.62, 0.22), PK, { over: [BK], sep: false, flat: 0 }); for (const d of [-0.62, 0.44]) st(pg(d - 0.11, 0.92, d + 0.11, 0.92, d + 0.08, 0.6, d - 0.08, 0.6), WH, { flat: 0 }); } st(e(-0.08, 0.26, 1.08, 0.5), M); if (!B) { st(e(-0.08, 0.36, 0.86, 0.32), L, innen); for (const d of [-0.42, 0.24]) st(e(d, 0.12, 0.13, 0.09), BK, { sep: true, flat: 1 }); } if (fein) for (const w of [-0.4, 0.2]) st(leaf(...q(0.05, -1.0), -Math.PI / 2 + w, R * 0.6, R * 0.14), BL); ay = -0.42; exx = 0.36; big = 0.9;
    } else if (art === 'tanuki') {
      k.rund(-0.68, -0.64, 0.28, A); k.rund(0.7, -0.62, 0.3, A); for (const d of [-1, 1]) st(pg(d * 0.55, -0.15, d * 1.35, 0.32, d * 1.0, 0.48, d * 1.12, 0.78, d * 0.45, 0.78), L); st(cat(e(0, -0.04, 0.98, 0.8), e(-0.05, 0.36, 0.66, 0.42)), M); if (!B) { st(cat(e(-0.5, 0.02, 0.36, 0.3), e(0.4, 0.02, 0.36, 0.3)), A, { over: [M], sep: false, flat: 0 }); st(cat(e(-0.08, 0.42, 0.46, 0.34), pg(-0.2, -0.6, 0.1, -0.6, 0.04, 0.2, -0.16, 0.2)), L, innen); k.nase(-0.1, 0.24, 0.14, 0.1); } k.maul(-0.1, 0.5, 0.22); st(leaf(...q(-0.35, -0.8), -0.35, R * 0.95, R * 0.3), T('ranke') ? E : BL); if (q3 === 2) for (const [w, l1] of [[-0.55, 0.75], [0, 1.0], [0.55, 0.75]]) st(pg(w - 0.17, -0.7, w + 0.17, -0.7, w, -0.7 - l1 * 0.6), X); ay = -0.02; big = 1.05;
    } else if (art === 'maki') {
      for (const d of [-1, 1]) { st(cat(e(d * 0.98, -0.3, 0.44, 0.42)), M); if (det) st(e(d * 1.0, -0.28, 0.26, 0.25), PK, { over: [M], sep: false, flat: 0 }); } st(cat(e(0, -0.04, 0.92, 0.84), e(-0.12, 0.42, 0.42, 0.36)), M); if (!B) { st(cat(e(-0.42, -0.04, 0.36, 0.38), e(0.32, -0.04, 0.36, 0.38)), A, { over: [M], sep: false, flat: 0 }); st(cat(e(-0.12, 0.46, 0.34, 0.28), pg(-0.16, -0.7, 0.06, -0.7, 0, 0.3, -0.2, 0.3)), L, innen); k.nase(-0.14, 0.3, 0.13, 0.1); } k.maul(-0.14, 0.54, 0.17); if (q3 === 2) { if (!B) { st(cat(bz(-0.32, 0.58, -0.75, 0.7, -0.8, 1.25, 0.1, 0.03), bz(0.06, 0.58, 0.48, 0.7, 0.52, 1.25, 0.1, 0.03), pg(-0.36, 0.72, 0.1, 0.72, -0.12, 1.45)), WH); for (const d of [-1, 1]) st(leaf(...q(d * 0.36 - 0.06, -0.34), d > 0 ? -0.2 : Math.PI + 0.2, R * 0.8, R * 0.13), WH); } } ay = -0.04; exx = 0.38; big = 1.1; if (q3 === 2 || platz === 'sitz') auge = 'sleepy';
    } else if (art === 'yeti') {
      for (let i = 0; i < 11; i++) { const w = -Math.PI * 1.25 + i * Math.PI * 1.5 / 10; st(leaf(...q(Math.cos(w) * 0.55, Math.sin(w) * 0.5), w, R * 0.75, R * 0.2), M); } st(e(0, 0, 0.98, 0.92), M); if (!B) { st(cat(e(-0.32, -0.08, 0.38, 0.36), e(0.24, -0.08, 0.38, 0.36), e(-0.06, 0.36, 0.56, 0.4)), A, { over: [M], flat: 0 }); st(e(-0.08, 0.2, 0.2, 0.12), BK, { sep: false, flat: 1 }); for (const w of [-0.5, 0, 0.5]) st(leaf(...q(0, -0.8), Math.PI / 2 + w, R * 0.5, R * 0.16), M); } k.maul(-0.08, 0.46, 0.26); if (det && q3) for (const d of [-0.3, 0.14]) st(pg(d - 0.07, 0.62, d + 0.07, 0.62, d, 0.38), WH, { sep: false, flat: 0 }); if (q3 === 2) for (const d of [-1, 1]) st(bz(d * 0.62, -0.62, d * 1.15, -0.85, d * 1.05, -1.45, 0.2, 0.05), WH); ay = -0.06; exx = 0.32;
    }
    k.ende(); if (T('glut')) { const z = q(0, -0.72); flame(z[0], z[1], R * (0.7 + gross * 0.25)); }
    k.gesicht(ax, ay, exx, big);
    if (B && face && !opt.mini) auge2 = { x: face.x - face.hr * 0.08, y: face.y, hr: face.hr };
    // ---- vordere Arme und Gegenstaende
    if (platz === 'hueft' || platz === 'trommeln' || platz === 'brust' || platz === 'schulter') arm(sr, p.r, false); if (vorn) arm(sr, p.r, true);
    const hl = griff(sl, p.l), hrh = griff(sr, p.r), mh = [(hl[0] + hrh[0]) / 2, (hl[1] + hrh[1]) / 2];
    if (!B || ding === 'laterne') {
      if (ding === 'nuss') { const n = (4 + gross * 1.6) * u; st(ell(mh[0] - 1 * u, mh[1] + 1 * u, n * 0.85, n), HZ); st(cat(ell(mh[0] - 1 * u, mh[1] - n * 0.6, n * 1.05, n * 0.5), lineC(mh[0] - 1 * u, mh[1] - n, mh[0], mh[1] - n * 1.5, 0.8 * u)), HZ, { flat: 2 }); }
      else if (ding === 'wabe') { const x = mh[0] - 1 * u, y = mh[1]; st(star(x, y, 7 * u, 6.2 * u, 6, 0), GO, { flat: 0 }); if (fein) for (const [a1, b1] of [[0, 0], [-3.4, -1.8], [3.4, -1.8], [-3.4, 1.9], [3.4, 1.9], [0, -3.8], [0, 3.8]]) st(ell(x + a1 * u, y + b1 * u, 1.2 * u, 1.2 * u), GO, { over: [GO], sep: false, flat: 5 }); st(bez(x - 3 * u, y + 5 * u, x - 3 * u, y + 8 * u, x - 3 * u, y + 9 * u, 1.3 * u, 1.6 * u), GO, { flat: 1 }); }
      else if (ding === 'ast') { st(lineC(mh[0] - 13 * u, mh[1] + 3 * u, mh[0] + 11 * u, mh[1] - 3 * u, 1.7 * u), HZ); st(leaf(mh[0] + 9 * u, mh[1] - 4 * u, -1.0, 7 * u, 2.2 * u), BL); st(leaf(mh[0] - 10 * u, mh[1] + 1 * u, -2.0, 6 * u, 2 * u), BL); }
      else if (ding === 'schild') { const x = mh[0] - 3 * u, y = mh[1] + 1 * u; st(poly([x - 9 * u, y - 9 * u, x, y - 11 * u, x + 9 * u, y - 9 * u, x + 8 * u, y + 4 * u, x, y + 11 * u, x - 8 * u, y + 4 * u]), A); st(poly([x - 6.6 * u, y - 6.8 * u, x, y - 8.4 * u, x + 6.6 * u, y - 6.8 * u, x + 5.8 * u, y + 3 * u, x, y + 8 * u, x - 5.8 * u, y + 3 * u]), M, { sep: false }); st(star(x, y - 1 * u, 5 * u, 2 * u, 4, 0), X, { sep: false, flat: 0 }); }
    }
    if (ding === 'laterne') { const x = hl[0] - 1 * u, y = hl[1]; st(lineC(x, y, x, y + 5 * u, 0.6 * u), HZ); st(ell(x, y + 9.5 * u, 4 * u, 4.6 * u), X, { flat: 0 }); st(ell(x - 0.5 * u, y + 9.5 * u, 2 * u, 2.6 * u), X, { over: [X], sep: false, flat: 4 }); st(rect(x - 3 * u, y + 4.5 * u, 6 * u, 1.6 * u), HZ); st(rect(x - 3 * u, y + 13.5 * u, 6 * u, 1.6 * u), HZ); }
    if (ding === 'frucht') { const x = hrh[0], y = hrh[1] - 4 * u; st(ell(x, y, 3.6 * u, 3.6 * u), PK); st(leaf(x, y - 3 * u, -0.8, 5 * u, 1.5 * u), BL); }
    if (platz === 'schulter' && ding) hand(hrh[0], hrh[1], false);
    arm(sl, p.l, false); if (ding === 'nuss' || ding === 'wabe' || ding === 'ast') hand(hrh[0] + 1.5 * u, hrh[1], true);
    if (platz === 'frieren' && det) for (const d of [-1, 1]) for (const v of [0, 1]) st(bez(cx + d * (17 + v * 2.5) * u, hy, cx + d * (19 + v * 2.5) * u, hy + 3 * u, cx + d * (17 + v * 2.5) * u, hy + 6 * u, 0, 0), X, { under: true, flat: 0 });
  }
  // Faultier: haengt am Ast, Bauch nach oben, der Kopf schaut richtig herum
  function faultier(a, R, hr, cr, al, aw, q3) {
    const u = S, st = (p, m, o) => P.stamp(p, m, o), ya = Math.max(9 * Z, gy - (q3 ? 43 : 36) * u), y = ya + (q3 ? 19 : 15) * u, x0 = cx - 7 * u, x1 = cx + 11 * u, det = !opt.mini && !B;
    st(bez(cx - 29 * Z, ya + 1.5 * Z, cx, ya - 1.5 * Z, cx + 29 * Z, ya + 1 * Z, 2.6 * Z, 1.8 * Z), HZ);
    const glied = (x, y0, xa, fern) => { const o = fern ? { flat: 2 } : undefined; st(bez(x, y0, (x + xa) / 2 + (xa - x) * 0.6, (y0 + ya) / 2 + 2 * u, xa, ya + 1 * u, aw * 1.35, aw), M, o); st(ell(xa, ya, aw * 1.15, aw), A, o); for (let i = -1; i <= 1; i++) st(bez(xa + i * 1.7 * u, ya, xa + i * 1.7 * u - 0.6 * u, ya - 3.5 * Z, xa + i * 1.7 * u - 2.4 * u, ya - 1.5 * Z, 0.7 * u, 0.5 * u), WH, { flat: 0 }); };
    glied(x0 + 2 * u, y, x0 + 5 * u, true); glied(x1 - 2 * u, y, x1 - 4 * u, true);
    st(bez(x1, y - 1 * u, (x0 + x1) / 2, y + 7 * u, x0, y, hr, cr), M); if (!opt.mini) st(bez(x1 - 2 * u, y - hr * 0.55, (x0 + x1) / 2, y - 1 * u, x0 + 2 * u, y - cr * 0.55, hr * 0.42, cr * 0.42), L, { over: [M], sep: false });
    if (q3) for (let i = 0; i < 5; i++) st(leaf(x0 + i * 4.4 * u, y + (6 + Math.sin(i / 4 * Math.PI) * 4) * u, 1.6 + (i - 2) * 0.2, 8 * u, 2 * u), BL, { flat: i % 2 ? 0 : 2 });
    glied(x1 + 1 * u, y, x1 + 3 * u); body = { x0: x0 - cr, x1: x1 + hr, y0: y - hr, y1: y + hr };
    const hx = x0 - cr * 0.75, hy = y + 1 * u, k = kopfWerk(hx, hy, R, 0.12, 'froh'), { e, pg, st: z } = k; z(cat(e(0, 0, 1.0, 0.9), e(0.05, -0.3, 0.86, 0.72)), M);
    if (!B) { z(cat(e(-0.05, 0.12, 0.8, 0.62)), L, k.innen); for (const d of [-1, 1]) z(k.bz(-0.05 + d * 0.3, 0.02, -0.05 + d * 0.6, 0.0, -0.05 + d * 0.78, 0.38, 0.19, 0.09), A, { over: [L, M], sep: false, flat: 0 }); k.nase(-0.08, 0.26, 0.2, 0.13); if (det) z(k.bz(-0.38, 0.46, -0.08, 0.66, 0.24, 0.46, 0, 0), BK, { sep: false, flat: 1 }); }
    for (const w of [-0.5, 0, 0.5]) z(leaf(...k.q(0.05, -0.75), -Math.PI / 2 + w, R * 0.5, R * 0.14), M); if (q3) z(leaf(...k.q(0.3, -0.8), -0.6, R * 0.8, R * 0.22), BL);
    glied(x0 - 1 * u, y - 1 * u, x0 - 3 * u); head = { x: hx, y: hy, rx: R, ry: R * 0.9 }; neck = { x: x0, y, w: 4 * u }; k.gesicht(-0.05, 0.02, 0.4, 1);
  }
  // ---------- Voegel, Fledermaeuse und Flugsaurier ----------
  function vogelNeu() {
    const [art, wie] = VOGEL_WER[c.name] || ['fink', 'auf'], a = VOGEL_ART[art], q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, u = S, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, blick = BLICK[c.name], haut = art === 'fledermaus' || art === 'flugsaurier';
    const kr = a.k * u * [1.2, 1.05, 1][q3], l = a.l * u * [0.8, 0.95, 1.05][q3], d = a.d * u * [0.92, 0.98, 1.02][q3], w = a.w * u * [0.72, 0.92, 1.1][q3], flug = wie === 'segeln' || wie === 'sturz', sturz = wie === 'sturz', bl = a.b * u;
    const by = flug ? gy - (sturz ? 23 : 21) * u : gy - bl - d * 1.25, bx = cx + 2 * u, brust = flug ? [bx - l * 0.6, by + (sturz ? 5 : 0.5) * u] : [bx - l * 0.28, by - l * 0.42], heck = flug ? [bx + l * 0.7, by - (sturz ? 5 : 0) * u] : [bx + l * 0.5, by + l * 0.28];
    const ta = Math.atan2(heck[1] - brust[1], heck[0] - brust[0]), F1 = art === 'feuer' ? E : A, F2 = art === 'feuer' ? X : M;
    // Schwanzfedern
    const sx = heck[0] + Math.cos(ta) * d * 0.5, sy = heck[1] + Math.sin(ta) * d * 0.5, feder = (w0, len, br, m, o) => st(leaf(sx, sy, w0, len, br), m, o);
    if (art === 'pfau' && wie === 'rad') { for (const [n, len, m] of [[13, 27, A], [11, 20, E]]) for (let i = 0; i < n; i++) { const x = -Math.PI / 2 + (i / (n - 1) - 0.5) * 3.0, L1 = len * u; st(leaf(bx + 2 * u, by, x, L1, 2.9 * u), m, { flat: i % 2 ? 0 : 1 }); if (m === A) { const px = bx + 2 * u + Math.cos(x) * L1 * 0.86, py = by + Math.sin(x) * L1 * 0.86; st(ell(px, py, 2.9 * u, 2.9 * u), X, { flat: 0 }); st(ell(px, py, 1.4 * u, 1.4 * u), M, { sep: false, flat: 2 }); } } }
    else if (art === 'pfau') { for (let i = 0; i < 3; i++) { feder(ta + 0.25 - i * 0.22, (12 + q3 * 3) * u, 2 * u, i % 2 ? M : A); } st(ell(sx + 11 * u, sy + 4 * u, 1.8 * u, 1.8 * u), X, { flat: 0 }); }
    else if (art === 'papagei') for (let i = 0; i < 3; i++) feder(ta + (i - 1) * 0.16 + (flug ? 0 : 0.35), [11, 15, 25][q3] * (1 - Math.abs(i - 1) * 0.2) * u, 1.8 * u, [A, X, M][i]);
    else if (art === 'feuer') { for (let i = 0; i < 5; i++) { const x = ta + (i - 2) * 0.24 + (flug ? 0 : 0.2), len = [0, 17, 25][q3] * (1 - Math.abs(i - 2) * 0.12) * u; st(bez(sx, sy, sx + Math.cos(x) * len * 0.6, sy + Math.sin(x) * len * 0.6 - 2 * u, sx + Math.cos(x + 0.25) * len, sy + Math.sin(x + 0.25) * len, 1.9 * u, 0.7 * u), i % 2 ? X : E); if (q3 === 2) flame(sx + Math.cos(x + 0.25) * len, sy + Math.sin(x + 0.25) * len + 2 * u, 5 * u); } }
    else if (art === 'floete' && q3) { const n = q3 === 2 ? 7 : 4; for (let i = 0; i < n; i++) { const x = ta - 0.75 + i * (1.25 / (n - 1)), len = (q3 === 2 ? 19 : 14) * (0.62 + 0.38 * Math.sin(i / (n - 1) * Math.PI)) * u, px = sx + Math.cos(x) * len, py = sy + Math.sin(x) * len; st(lineC(sx, sy, px, py, 1.4 * u), i % 2 ? X : WH); st(ell(px, py, 1.7 * u, 1.7 * u), BK, { flat: 1 }); } }   // Orgelpfeifen
    else if (art === 'flugsaurier') { st(bez(sx - 2 * u, sy, sx + 6 * u, sy + 2 * u, sx + 12 * u, sy - 3 * u, 1.6 * u, 0.8 * u), M); st(poly([sx + 11 * u, sy - 3 * u, sx + 16 * u, sy - 7 * u, sx + 17.5 * u, sy - 2 * u, sx + 14 * u, sy]), A); }
    else if (art === 'fledermaus') { /* keiner */ }
    else if (art === 'saenger') for (let i = 0; i < 3; i++) feder(ta - 1.15 + i * 0.25, 13 * u, 2.1 * u, i % 2 ? M : A);
    else { const n = art === 'kolibri' ? 3 : 5, len = (art === 'adler' || art === 'falke' ? 12 : 10) * u; for (let i = 0; i < n; i++) feder(ta + (i / (n - 1) - 0.5) * (sturz ? 0.45 : fe.st === 'gabel' ? 1.0 : 0.85), len * (fe.st === 'gabel' ? 0.75 + Math.abs(i / (n - 1) - 0.5) * 1.1 : 1), 2 * u, i % 2 ? M : A); }
    // Schwingen: Knochen, lange Schwungfedern, Deckfedern
    const schwinge = (x, y, w0, w1, len, fern) => { const o = (fl) => fern ? { flat: 2 } : fl === undefined ? undefined : { flat: fl }, ex = x + Math.cos(w0) * len * 0.42, ey = y + Math.sin(w0) * len * 0.42;
      if (haut) { const pt = [x, y, ex, ey], sp = []; for (let i = 0; i < 4; i++) { const z = w0 + (w1 - w0) * i / 3, r = len * (0.72 - i * 0.07); sp.push([ex + Math.cos(z) * r, ey + Math.sin(z) * r]); } for (let i = 0; i < 4; i++) { pt.push(...sp[i]); const nx = i < 3 ? sp[i + 1] : [x + Math.cos(w1) * d * 0.7, y + d * 0.9]; pt.push(sp[i][0] * 0.38 + nx[0] * 0.38 + ex * 0.24, sp[i][1] * 0.38 + nx[1] * 0.38 + ey * 0.24); } pt.push(x + Math.cos(w1) * d * 0.4, y + d * 0.9); st(poly(pt), A, o()); for (const p of sp) st(lineC(ex, ey, p[0], p[1], 0.35 * u), M, { over: [A], sep: false, flat: fern ? 5 : 2 }); st(bez(x, y, (x + ex) / 2, (y + ey) / 2 - 1 * u, ex, ey, 1.8 * u, 1.2 * u), M, o()); st(poly([ex - 1 * u, ey, ex + 1.2 * u, ey, ex - 1 * u, ey - 3.5 * u]), WH, { flat: 0 }); return; }
      const n = art === 'kolibri' ? 6 : 8; for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1), z = w0 + (w1 - w0) * t, bx0 = ex + (x - ex) * t * 0.9, by0 = ey + (y - ey) * t * 0.9, r = len * (0.74 - t * 0.3) * (fe.fw === 'sichel' && i < 2 ? 1.12 : 1); if (art === 'feuer' && q3 === 2) { st(leaf(bx0, by0, z, r, 2.8 * u), i % 2 ? X : E, o()); flame(bx0 + Math.cos(z) * r * 0.92, by0 + Math.sin(z) * r * 0.92 + 1.5 * u, 4.5 * u); } else st(leaf(bx0, by0, z, r, (art === 'moewe' ? 2 : 2.5) * u), i < 2 && ['moewe', 'adler', 'papagei', 'falke'].includes(art) && !fern ? (art === 'papagei' ? X : A) : F1, fern ? { flat: 2 } : { flat: i % 2 ? 0 : undefined }); }
      for (let i = 4; i >= 0; i--) { const t = i / 4, z = w0 + (w1 - w0) * (t * 0.85 + 0.1); st(leaf(ex + (x - ex) * t, ey + (y - ey) * t, z, len * 0.34, 2 * u), fern ? F1 : art === 'moewe' ? L : F2, fern ? { flat: 5 } : undefined); }
      st(bez(x, y, (x + ex) / 2, (y + ey) / 2, ex, ey, 2.3 * u, 1.6 * u), F2 === X ? E : M, o()); };
    const sch = [brust[0] + l * 0.25, brust[1] - d * 0.25];
    if (wie === 'segeln') schwinge(sch[0] - 3 * u, sch[1] - 1 * u, -2.35, -2.9 + (haut ? -0.6 : -0.5), w * 0.86, true); else if (sturz) schwinge(sch[0] + 1 * u, sch[1] - 2 * u, -1.35, -0.45, w * 0.8, true); else if (wie === 'auf') schwinge(sch[0] - 2 * u, sch[1], -2.45, -3.5, w * 0.8, true);
    // Beine
    const BM = haut ? M : X; if (flug) { for (const o of [0, 3]) { const x = heck[0] - 4 * u - o * u, y = heck[1] + d * 0.75; if (art === 'adler' || art === 'falke') { st(ell(x, y, 1.9 * u, 2.3 * u), M); for (const z of [-1.6, 0, 1.6]) st(bez(x, y + 1.5 * u, x + z * u, y + 4 * u, x + (z - 1) * u, y + 4.5 * u, 0.7 * u, 0.4 * u), X, { flat: 0 }); } else st(lineC(x, y, x + 4 * u, y + 1.8 * u, 0.6 * u), BM, { flat: 2 }); } }
    else for (const [o, fern] of [[4.5, 1], [0, 0]]) { const x = bx - 1 * u + o * u; st(lineC(x, by + d * 0.6, x - 1 * u, gy - 1 * u, 0.7 * u), BM, { flat: fern ? 2 : 0 }); for (const z of [-3.6, -1.2, 1.8]) st(lineC(x - 1 * u, gy - 1.6 * u, x - 1 * u + z * u, gy - 0.6 * u, 0.6 * u), BM, { flat: fern ? 2 : 0 }); }
    // Rumpf
    st(bez(heck[0], heck[1], (heck[0] + brust[0]) / 2, (heck[1] + brust[1]) / 2 + 1.2 * u, brust[0], brust[1], d * 0.62, d), M); body = { x0: brust[0] - d, x1: heck[0] + d, y0: Math.min(brust[1], heck[1]) - d, y1: Math.max(brust[1], heck[1]) + d };
    if (!B) st(bez(heck[0] - 2 * u, heck[1] + d * 0.4, (heck[0] + brust[0]) / 2 - 1 * u, (heck[1] + brust[1]) / 2 + d * 0.62, brust[0] - d * 0.4, brust[1] + d * 0.15, d * 0.3, d * 0.62), L, { over: [M], sep: false });
    // Kopf im Profil
    const hx = brust[0] - (flug ? d * 0.85 + (sturz ? 0 : 1 * u) : d * 0.28 + (art === 'pfau' ? 2.5 * u : 0)), hy = brust[1] - (flug ? (sturz ? -2.5 * u : d * 0.35) : d * 0.75 + kr * (art === 'pfau' ? 1.35 : 0.5)), singt = wie === 'singt', k = kopfWerk(hx, hy, kr, singt ? 0.42 : sturz ? -0.35 : 0, blick === 'freundlich' || !q3 ? 'froh' : 'ernst'), { q, pg, e, bz } = k;
    st(bez(brust[0], brust[1], (brust[0] + hx) / 2, (brust[1] + hy) / 2, hx, hy, d * 0.72, kr * 0.72), M);
    const kamm = (n, w0, w1, len, br, m) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); st(leaf(...q(0.15 + t * 0.35, -0.55 + t * 0.35), w0 + (w1 - w0) * t + (singt ? 0.42 : 0), kr * len * (1 - Math.abs(t - 0.35) * 0.4), kr * br), m || X); } };
    let ax = -0.22, ay = -0.12, big = 1.25, zwei = false;
    if (art === 'fledermaus') { k.spitz(-0.5, -0.45, 1.05, 0.36, -0.3); k.spitz(0.5, -0.45, 1.05, 0.4, 0.34); st(cat(e(0, 0, 0.96, 0.88)), M); if (!B) { st(e(-0.1, 0.32, 0.5, 0.4), L, k.innen); st(pg(-0.24, 0.12, 0.04, 0.12, -0.1, 0.32), PK, { flat: 0 }); if (k.det) { st(pg(-0.42, 0.46, 0.22, 0.46, 0.1, 0.72, -0.3, 0.72), BK, { sep: false, flat: 1 }); for (const z of [-0.3, 0.1]) st(pg(z - 0.08, 0.46, z + 0.08, 0.46, z, 0.74), WH, { sep: false, flat: 0 }); } } k.ende(); zwei = true; ax = -0.08; ay = -0.08; big = 1.05; if (q3) for (let i = 0; i < 7; i++) { const z = Math.PI * (0.1 + i * 0.13); st(leaf(hx + Math.cos(z) * kr * 0.5, hy + kr * 0.55 + Math.sin(z) * 1 * u, z, 5.5 * u, 1.6 * u), L, { flat: i % 2 ? 0 : 2 }); } }
    else if (art === 'flugsaurier') { st(pg(0.1, -0.6, 1.9 + q3 * 0.25, -1.35 - q3 * 0.15, 0.85, 0.1), A); st(cat(e(0, 0, 0.92, 0.8), pg(-0.2, -0.5, -2.35, 0.25, -0.2, 0.45)), M); if (!B || 1) st(pg(-0.15, 0.4, -2.1, 0.55, -0.2, 0.75), M, { flat: 2 }); if (k.det) for (const z of [-0.7, -1.1, -1.5]) st(pg(z - 0.09, 0.32, z + 0.09, 0.32, z, 0.52), WH, { sep: false, flat: 0 }); }
    else {
      if (art === 'papagei') kamm(3 + q3, -1.75, -0.35, 1.25, 0.2); else if (art === 'feuer') { kamm(4, -1.7, -0.3, 1.4, 0.2, E); } else if (art === 'saenger') kamm(3, -1.6, -0.6, 1.0, 0.22); else if (art === 'fink') kamm(3, -1.3, -0.3, 1.15, 0.2); else if (art === 'falke') kamm(q3 + 1, -1.0, -0.15, 1.3, 0.22, A); else if (art === 'adler') kamm(4, -0.9, 0.3, 1.15, 0.24, c.name === 'Sturmaar' ? X : M);
      st(cat(e(0, 0, 0.98, 0.92)), M);
      if (art === 'pfau') for (const z of [-2.0, -1.55, -1.1]) { const p0 = q(0.05, -0.75); st(lineC(p0[0], p0[1], p0[0] + Math.cos(z) * kr * 1.1, p0[1] + Math.sin(z) * kr * 1.1, 0.4 * u), M, { flat: 2 }); st(ell(p0[0] + Math.cos(z) * kr * 1.2, p0[1] + Math.sin(z) * kr * 1.2, 1.6 * u, 1.6 * u), X, { flat: 0 }); }
      if (!B && ['papagei', 'tukan', 'moewe', 'pfau', 'saenger'].includes(art)) st(e(-0.32, 0.02, 0.56, 0.58), L, k.innen); if (!B && (art === 'falke' || art === 'fink')) st(pg(-0.35, 0, 0.0, 0.05, 0.05, 0.75, -0.3, 0.6), A, { over: [M], sep: false, flat: 0 }); if (!B && art === 'adler') st(e(0, 0.05, 0.9, 0.86), c.name === 'Messeraar' ? L : M, k.innen);
      // Schnabel
      const offen = singt || (blick === 'freundlich' && q3 === 2); const ss = (o, m) => st(o, m || X, { flat: 0 }), un = (o) => st(o, X, { flat: 2 });
      if (art === 'tukan') { un(pg(-0.7, 0.3, -2.3, 0.75, -0.6, 0.62)); ss(cat(bz(-0.7, 0.02, -1.7, -0.45, -2.45, 0.42, 0.34, 0.1), pg(-0.65, -0.32, -1.6, -0.45, -2.4, 0.4, -0.65, 0.36))); if (fein) { st(pg(-1.95, -0.4, -2.7, -0.4, -2.7, 0.9, -2.1, 0.9), A, { over: [X], keepSh: true }); if (k.det) { const b0 = q(-1.5, -0.95); st(ell(b0[0], b0[1], 2.1 * u, 2.1 * u), PK, { flat: 0 }); } } }
      else if (art === 'papagei') { un(pg(-0.72, 0.34, -1.05, 0.62, -0.62, 0.68)); ss(cat(bz(-0.7, 0.0, -1.35, -0.05, -1.22, 0.68, 0.32, 0.07))); }
      else if (art === 'falke' || art === 'adler') { if (offen) un(pg(-0.7, 0.32, -1.25, 0.62, -0.65, 0.58)); ss(cat(pg(-0.72, -0.28, -1.2, -0.2, -1.5, 0.15, -1.42, 0.55, -1.22, 0.28, -0.72, 0.34))); if (k.det) st(pg(-0.78, -0.3, -1.02, -0.26, -1.0, 0.3, -0.78, 0.32), WH, { over: [X], sep: false, flat: 2 }); }
      else if (art === 'floete') { ss(bz(-0.75, 0.12, -1.5, 0.05, -2.3, offen ? 0.1 : 0.2, 0.16, 0.17)); if (k.det) for (const z of [-1.3, -1.65, -2.0]) st(e(z, 0.08, 0.06, 0.06), BK, { sep: false, flat: 1 }); st(e(-2.36, 0.12, 0.1, 0.2), BK, { flat: 1 }); }
      else if (art === 'kolibri') ss(bz(-0.75, 0.1, -1.8, 0.0, -2.9, 0.35, 0.09, 0.04)); else if (art === 'rabe') { if (offen) un(pg(-0.7, 0.3, -1.55, 0.55, -0.6, 0.55)); ss(pg(-0.7, -0.3, -1.35, -0.15, -1.75, 0.3, -0.7, 0.32)); }
      else if (art === 'moewe') { un(pg(-0.7, 0.28, -1.5, 0.62, -0.62, 0.55)); ss(pg(-0.72, -0.16, -1.65, 0.0, -1.78, 0.38, -1.5, 0.22, -0.72, 0.26)); if (k.det) st(e(-1.35, 0.45, 0.1, 0.08), PK, { sep: false, flat: 2 }); }
      else { if (offen) { un(pg(-0.7, 0.25, -1.2, 0.62, -0.62, 0.55)); ss(pg(-0.72, -0.25, -1.4, -0.05, -0.72, 0.18)); } else ss(pg(-0.72, -0.2, -1.4, 0.16, -0.72, 0.42)); }
      if (singt && k.det) for (const [x, y] of [[-2.3, -1.5], [-1.2, -2.1]]) { const p0 = q(x, y); st(ell(p0[0], p0[1], 1.6 * u, 1.3 * u), BK, { flat: 1 }); st(lineC(p0[0] + 1.4 * u, p0[1], p0[0] + 1.4 * u, p0[1] - 5 * u, 0.4 * u), BK, { flat: 1 }); st(lineC(p0[0] + 1.4 * u, p0[1] - 5 * u, p0[0] + 3.4 * u, p0[1] - 3.6 * u, 0.4 * u), BK, { flat: 1 }); }
    }
    // nahe Schwinge
    if (wie === 'segeln') schwinge(sch[0] + 2 * u, sch[1] - 1 * u, -0.95, 0.25, w, false); else if (sturz) schwinge(sch[0] + 2 * u, sch[1] + 1 * u, -0.7, 0.35, w * 1.05, false); else if (wie === 'auf') schwinge(sch[0] + 2.5 * u, sch[1], -0.95, 0.35, w * 0.95, false);
    else { const x = brust[0] + d * 0.35, y = brust[1] - d * 0.05, n = 4; for (let i = n - 1; i >= 0; i--) st(leaf(x, y + i * 0.5 * u, ta + 0.32 - i * 0.2, l * (1.75 - i * 0.12), 2.5 * u), i % 2 ? A : F1, { flat: i % 2 ? 2 : 0 }); st(ell(x + 1.5 * u, y + 1 * u, d * 0.62, d * 0.55), M); }
    if (c.name === 'Sturmaar') schwinge(sch[0] + 3 * u, sch[1] + 3 * u, -0.3, 0.6, w * 0.62, false);
    if (has('halo')) { const p0 = [hx, hy - kr * 1.7]; st(ell(p0[0], p0[1], kr * 0.8, 1.9 * u), X, { flat: 1 }); const inn = ell(p0[0], p0[1], kr * 0.8 - 1.8, Math.max(0.3, 1.9 * u - 1.6)); for (let i = 0; i < inn.length; i += 2) if (P.get(inn[i], inn[i + 1]) === X) P.set1(inn[i], inn[i + 1], 0, 0); }
    head = { x: hx, y: hy, rx: kr, ry: kr }; neck = { x: (hx + brust[0]) / 2, y: (hy + brust[1]) / 2, w: kr * 0.7 };
    if (zwei) k.gesicht(ax, ay, 0.42, big); else { const p0 = q(ax, ay); face = { x: p0[0], y: p0[1], hr: kr * 1.15, single: true }; if (B) auge2 = { x: p0[0], y: p0[1], hr: kr * 1.15 }; }
  }
  // ---------- Steinwesen ----------
  function golemNeu() {
    const w = GOLEM_WER[c.name] || 'geroell', u = S, q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, rr = mulberry(c.fseed ^ 0x77), K1 = [0.86, 0.95, 1.02][q3];
    const stein = (x, y, rx, ry, m, o, n) => { const v = [], k = n || 8, z0 = rr() * 6; for (let i = 0; i < k; i++) { const t = z0 + i / k * Math.PI * 2, r = 0.88 + rr() * 0.2; v.push(x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r); } st(poly(v), m || M, o); };
    const riss = (x, y, len, m, f) => { if (!fein) return; let a = x, b = y, d = rr() < 0.5 ? 1 : -1; for (let i = 0; i < 4; i++) { const a1 = a + d * (1 + rr() * 2) * u, b1 = b + len / 4; st(lineC(a, b, a1, b1, m === M ? 0 : 0.5 * u), m, { over: [M, A, L], sep: false, flat: f }); a = a1; b = b1; d = -d; } };
    const kopf = (x, y, r, ex, big, single) => { face = { x, y, hr: r, ex: ex || 0.42, noMouth: true, big, single }; };
    const laune = BLICK[c.name] === 'freundlich' || q3 === 0 ? 'froh' : q3 === 1 ? 'frech' : BLICK[c.name] === 'stolz' ? 'ernst' : 'wild';
    let bx = cx + 1 * u, bw = 13 * u * K1, bh = 12 * u * K1, by = gy - 7 * u - bh, hx = bx - 2 * u, hy = by - bh - 3 * u, hr = 8 * u;
    const beine = (m, br) => { for (const d of [1, -1]) { stein(bx + d * bw * 0.5 + (d < 0 ? -1 * u : 0), gy - 4 * u, (br || 5.4) * u, 4.6 * u, m, d > 0 ? { flat: 2 } : undefined); } };
    const arme = (m, faust, wie) => { for (const d of [1, -1]) { const o = d > 0 ? { flat: 2 } : undefined, sx = bx + d * (bw + 1 * u), sy = by - bh * 0.45, hoch = wie === 'hoch' && d < 0 || wie === 'beide'; const ex = sx + d * 3.5 * u, ey = hoch ? sy - 3 * u : sy + 6 * u, fx = hoch ? sx + d * 4 * u : sx + d * 1.5 * u - (d > 0 ? 0 : 1 * u), fy = hoch ? sy - 12 * u : sy + 15 * u; stein(sx, sy, 5.2 * u, 5 * u, m, o); stein((ex + fx) / 2, (ey + fy) / 2, 4 * u, 5.2 * u, m, o); faust(fx, fy, d, o); } };
    const faust = (x, y, d, o) => { stein(x, y, 5.8 * u, 5.2 * u, A, o); if (det) for (let i = -1; i <= 1; i++) st(lineC(x + i * 2.4 * u, y + 1 * u, x + i * 2.4 * u, y + 4 * u, 0), A, { over: [A], sep: false, flat: 3 }); };
    const maul = (x, y, w1) => { const k = kopfWerk(x, y, w1, 0, laune); k.maul(0, 0, 0.9); };
    if (w === 'geroell') {
      beine(A); arme(M, faust, q3 === 1 ? 'hoch' : ''); stein(bx, by + bh * 0.42, bw * 1.02, bh * 0.72); stein(bx - 1 * u, by - bh * 0.4, bw * 1.1, bh * 0.72); stein(hx, hy + 1 * u, hr * 1.1, hr * 0.92); riss(bx + 5 * u, by - bh * 0.7, 9 * u, M, 3); riss(bx - 6 * u, by + 2 * u, 7 * u, M, 3);
      if (q3) { for (const [x, y, r] of [[-9, -0.95, 5], [8, -1.0, 6], [2, -1.05, 4]]) st(ell(bx + x * u, by + bh * y, r * u, 2.6 * u), BL, { over: [M, 0], sep: true }); }
      if (q3 === 2 && fein) { const x = bx + 9 * u, y = by - bh * 1.12; st(ell(x, y, 5 * u, 2.2 * u), HZ); st(ell(x - 0.5 * u, y - 3 * u, 2.6 * u, 2.3 * u), GO); st(poly([x - 2.8 * u, y - 3.4 * u, x - 5 * u, y - 2.6 * u, x - 2.8 * u, y - 2 * u]), X); P.set(x - 1.8 * u, y - 3.8 * u, BK, 1); st(leaf(hx + 1 * u, hy - 5 * u, -1.2, 8 * u, 2.2 * u), BL); }
      maul(hx - 1 * u, hy + 4.4 * u, 3 * u); kopf(hx - 1 * u, hy + 0.2 * u, hr, 0.4);
    } else if (w === 'vulkan') {
      beine(A); arme(M, (x, y, d, o) => { stein(x, y, 6 * u, 5.4 * u, A, o); if (fein) for (let i = 0; i < 2; i++) st(lineC(x - 3 * u + i * 4 * u, y - 2 * u, x - 1 * u + i * 3 * u, y + 2.5 * u, 0.6 * u), E, { over: [A], sep: false, flat: 1 }); }, q3 === 2 ? 'beide' : 'hoch');
      const top = by - bh * 1.55; st(poly([bx - bw * 1.18, by + bh * 0.9, bx - bw * 0.95, by - bh * 0.3, bx - bw * 0.5, top, bx + bw * 0.5, top, bx + bw * 0.95, by - bh * 0.3, bx + bw * 1.18, by + bh * 0.9, bx, by + bh * 1.1]), M);
      st(ell(bx, top, bw * 0.52, 2.8 * u), E, { flat: 1 }); for (const [x, l1, r] of [[-0.34, 11, 1.7], [0.12, 16, 2.1], [0.42, 8, 1.5]]) st(bez(bx + x * bw, top + 0.5 * u, bx + x * bw * 1.3, top + l1 * 0.5 * u, bx + x * bw * 1.5, top + l1 * u, r * u, r * 0.8 * u), E, { over: [M, E], sep: true, flat: 0 });
      flame(bx - 2 * u, top + 1 * u, (q3 === 2 ? 11 : 7) * u); if (q3 === 2) { flame(bx + 4 * u, top + 1 * u, 7 * u); for (const [x, y] of [[-8, -9], [9, -11], [1, -17]]) st(ell(bx + x * u, top + y * u, 1.6 * u, 1.6 * u), E, { flat: 1 }); }
      if (fein) for (const [x, y, l1] of [[-0.7, 0.1, 8], [0.75, 0.0, 9], [0.1, 0.5, 6]]) riss(bx + x * bw, by + y * bh, l1 * u, E, 1); if (det) { st(poly([bx - 6 * u, by - 0.5 * u, bx + 4 * u, by - 0.5 * u, bx + 2.5 * u, by + 4 * u, bx - 4.5 * u, by + 4 * u]), BK, { flat: 1 }); st(ell(bx - 1 * u, by + 3 * u, 3 * u, 1.2 * u), E, { over: [BK], sep: false, flat: 0 }); for (const d of [-4, 2]) st(poly([bx + d * u - 1 * u, by - 0.5 * u, bx + d * u + 1 * u, by - 0.5 * u, bx + d * u, by + 2 * u]), WH, { flat: 0, sep: false }); } kopf(bx - 1 * u, by - bh * 0.42, bw * 0.78, 0.42); hy = by - bh * 0.4;
    } else if (w === 'schmied') {
      beine(A); const am = q3 === 2; for (const d of [1, -1]) { const o = d > 0 ? { flat: 2 } : undefined, sx = bx + d * (bw + 1 * u), sy = by - bh * 0.5, hoch = d < 0; st(ell(sx, sy, 5.6 * u, 5.2 * u), A, o); const fx = sx + d * 3 * u, fy = hoch ? sy - 11 * u : sy + 13 * u; st(lineC(sx, sy, fx, fy, 2.6 * u), M, o); if (hoch || !am) { st(rect(fx - 8 * u, fy - 5 * u, 16 * u, 10 * u), WH, { flat: d > 0 ? 2 : undefined }); st(rect(fx - 8.6 * u, fy - 5.6 * u, 3.4 * u, 11.2 * u), WH, { flat: 2 }); st(rect(fx + 5.2 * u, fy - 5.6 * u, 3.4 * u, 11.2 * u), WH, { flat: 2 }); } else st(poly([fx - 9 * u, fy - 4 * u, fx + 6 * u, fy - 4 * u, fx + 12 * u, fy - 2.5 * u, fx + 5 * u, fy + 0.5 * u, fx + 3 * u, fy + 3 * u, fx + 6 * u, fy + 6 * u, fx - 7 * u, fy + 6 * u, fx - 4 * u, fy + 3 * u, fx - 5 * u, fy + 0.5 * u]), WH, { flat: 2 }); }
      st(poly([bx - bw * 1.12, by - bh * 0.9, bx + bw * 1.12, by - bh * 0.9, bx + bw * 0.78, by + bh * 0.95, bx - bw * 0.78, by + bh * 0.95]), M); if (!B) { st(poly([bx - bw * 0.62, by - bh * 0.35, bx + bw * 0.55, by - bh * 0.35, bx + bw * 0.62, by + bh * 1.05, bx - bw * 0.68, by + bh * 1.05]), HZ); if (det) { st(rect(bx - 6 * u, by + 1 * u, 11 * u, 6 * u), BK, { flat: 1 }); flame(bx - 0.5 * u, by + 7 * u, 5 * u, { over: [BK], sep: false }); for (let i = -1; i <= 1; i++) st(lineC(bx - 0.5 * u + i * 3 * u, by + 1 * u, bx - 0.5 * u + i * 3 * u, by + 7 * u, 0), WH, { over: [BK, E, X], sep: false, flat: 3 }); } }
      st(poly([hx - hr, hy + hr * 0.8, hx - hr, hy - hr * 0.5, hx - hr * 0.6, hy - hr, hx + hr * 0.7, hy - hr, hx + hr * 1.05, hy - hr * 0.5, hx + hr * 1.05, hy + hr * 0.8]), M); st(poly([hx - hr * 1.15, hy - hr * 0.2, hx + hr * 1.2, hy - hr * 0.2, hx + hr * 0.9, hy - hr * 0.75, hx + hr * 0.45, hy - hr * 1.25, hx - hr * 0.45, hy - hr * 1.25, hx - hr * 0.9, hy - hr * 0.75]), A); if (!B) { st(poly([hx - hr * 0.9, hy + hr * 0.42, hx + hr * 0.9, hy + hr * 0.42, hx + hr * 0.62, hy + hr * (1.5 + q3 * 0.25), hx, hy + hr * (1.15 + q3 * 0.2), hx - hr * 0.62, hy + hr * (1.5 + q3 * 0.25)]), WH, { flat: 2 }); if (det) for (const d of [-3, 0, 3]) st(lineC(hx + d * u, hy + hr * 0.6, hx + d * 0.8 * u, hy + hr * 1.3, 0), WH, { over: [WH], sep: false, flat: 5 }); } kopf(hx - 0.5 * u, hy + hr * 0.12, hr, 0.42);
    } else if (w === 'sumpf') {
      beine(M, 6); for (const [x, l1, n] of [[-6, 24, 1], [8, 27, 0], [13, 20, 1]]) { st(bez(bx + x * u, by - bh * 0.4, bx + x * 1.15 * u, by - bh - l1 * 0.4 * u, bx + x * 1.3 * u, by - bh * 0.4 - l1 * u, 0.7 * u, 0.6 * u), BL, { flat: 2 }); if (n) st(ell(bx + x * 1.3 * u, by - bh * 0.4 - l1 * u + 1 * u, 1.7 * u, 4 * u), HZ); else st(leaf(bx + x * 1.2 * u, by - bh * 0.4 - l1 * 0.6 * u, -0.7, 9 * u, 1.8 * u), BL); }
      arme(M, (x, y, d, o) => { st(ell(x, y, 6 * u, 5.6 * u), M, o); for (const i of [-3, 0, 3]) st(bez(x + i * u, y + 3 * u, x + i * u, y + 6 * u, x + i * u, y + (7 + Math.abs(i)) * u, 1.3 * u, 0.7 * u), M, o); }, ''); st(cat(ell(bx, by + bh * 0.25, bw * 1.2, bh * 0.95), ell(bx - 1 * u, by - bh * 0.55, bw * 1.0, bh * 0.75)), M); st(ell(bx - 1 * u, by + bh * 0.45, bw * 0.75, bh * 0.6), L, { over: [M], sep: false }); for (const [x, y, r] of [[-0.8, -0.9, 6], [0.75, -0.85, 7], [0.1, -1.2, 7]]) { st(ell(bx + x * bw, by + y * bh, r * u, 3.4 * u), BL); st(bez(bx + x * bw, by + y * bh, bx + x * bw + 1 * u, by + y * bh + 5 * u, bx + x * bw - 1 * u, by + y * bh + 8 * u, 1.6 * u, 0.6 * u), BL); }
      hy = by - bh * 0.55; if (!B) { st(ell(bx - 2 * u, hy + 3 * u, 3.4 * u, 2.4 * u), M); if (det) { for (const d of [-1, 1]) P.set(bx - 2 * u + d * 1.4 * u, hy + 3.4 * u, BK, 1); st(bez(bx - 8 * u, hy + 9 * u, bx - 2 * u, hy + 6.5 * u, bx + 4 * u, hy + 9 * u, 0.6 * u, 0.6 * u), BK, { sep: false, flat: 1 }); for (const d of [-6, 2]) st(poly([bx + d * u - 1.2 * u, hy + 9 * u, bx + d * u + 1.2 * u, hy + 9 * u, bx + d * u, hy + 5 * u]), WH, { flat: 0 }); } } kopf(bx - 2 * u, hy - 0.5 * u, hr * 1.2, 0.42);
    } else if (w === 'ton') {
      beine(M, 5.8); arme(M, (x, y, d, o) => st(ell(x, y, 6 * u, 5.6 * u), M, o), q3 ? '' : 'beide'); st(cat(ell(bx, by, bw * 1.12, bh * 1.05)), M); st(poly([bx - 6 * u, by - bh * 0.9, bx + 6 * u, by - bh * 0.9, bx + 8 * u, by - bh * 1.35, bx - 8 * u, by - bh * 1.35]), M); hy = by - bh * 1.35 - 5 * u; hx = bx - 1 * u; st(ell(hx, hy, 9.5 * u, 7.5 * u), M); st(rect(hx - 6 * u, hy - 10 * u, 12 * u, 4 * u), M); st(ell(hx, hy - 10 * u, 7.5 * u, 1.9 * u), A); st(ell(hx, hy - 10 * u, 5.4 * u, 1 * u), BK, { sep: false, flat: 1 });
      if (fein) { for (const y of [-0.45, 0.62]) { const yy = by + bh * y; for (let i = -6; i <= 6; i++) st(lineC(bx + i * 2.2 * u, yy + (i % 2 ? 1 : -1) * 1 * u, bx + (i + 1) * 2.2 * u, yy + (i % 2 ? -1 : 1) * 1 * u, 0.6 * u), A, { over: [M], sep: false, flat: 0 }); } if (!B) for (let i = 0; i < 40; i++) { const t = i / 40 * 13, r = (0.5 + t * 0.36) * u; P.set(bx - 1 * u + Math.cos(t) * r, by + 1 * u + Math.sin(t) * r, A, 0); } } for (const d of [-1, 1]) st(bez(bx + d * bw * 0.9, by - bh * 0.55, bx + d * bw * 1.3, by - bh * 1.05, bx + d * 7 * u, by - bh * 1.1, 1.5 * u, 1.3 * u), A, { flat: 0 }); maul(hx - 1 * u, hy + 3 * u, 3 * u); kopf(hx - 1 * u, hy - 0.8 * u, hr * 1.05, 0.42);
    } else if (w === 'hoehle') {
      beine(A); arme(M, faust, q3 === 2 ? 'beide' : ''); st(poly([bx - bw * 1.05, by + bh, bx - bw * 1.15, by - bh * 0.3, bx - bw * 0.8, by - bh * 1.0, bx + bw * 0.1, by - bh * 1.12, bx + bw * 0.9, by - bh * 0.95, bx + bw * 1.15, by - bh * 0.2, bx + bw * 1.05, by + bh]), M);
      if (!B) { st(cat(ell(bx - 1 * u, by + 1 * u, bw * 0.66, bh * 0.62), rect(bx - 1 * u - bw * 0.66, by + 1 * u, bw * 1.32, bh * 0.6)), BK, { flat: 1 }); if (fein) { for (const [x, l1] of [[-0.45, 5], [-0.12, 7.5], [0.25, 4.5]]) st(poly([bx + x * bw - 1.6 * u, by - bh * 0.62, bx + x * bw + 1.6 * u, by - bh * 0.62, bx + x * bw, by - bh * 0.5 + l1 * u]), M, { flat: 2 }); for (const [x, l1] of [[-0.3, 4], [0.18, 6]]) st(poly([bx + x * bw - 1.6 * u, by + bh * 0.72, bx + x * bw + 1.6 * u, by + bh * 0.72, bx + x * bw, by + bh * 0.72 - l1 * u]), M, { flat: 2 }); for (let i = 1; i <= 1 + q3; i++) st(bez(bx - (2 + i * 2.4) * u, by - (1 + i) * u, bx - (4 + i * 2.6) * u, by + 2 * u, bx - (2 + i * 2.4) * u, by + (5 + i) * u, 0.4 * u, 0.4 * u), X, { over: [BK], sep: false, flat: 1 }); } }
      hy = by - bh * 1.0 - 5 * u; stein(hx, hy, hr * 1.12, hr * 0.98); for (const d of [-1, 1]) { st(poly([hx + d * hr * 0.7, hy - 2 * u, hx + d * hr * 0.7, hy + 2.5 * u, hx + d * (hr + (5 + q3 * 2) * u), hy + (4 + q3) * u, hx + d * (hr + (5 + q3 * 2) * u), hy - (4 + q3) * u]), A); st(ell(hx + d * (hr + (5 + q3 * 2) * u), hy, 1.6 * u, (4.4 + q3) * u), BK, { flat: 1 }); } if (det) { st(ell(hx - 1 * u, hy + 4.6 * u, 2.6 * u, 2.4 * u), BK, { flat: 1 }); st(ell(hx - 1 * u, hy + 5.4 * u, 1.6 * u, 1 * u), PK, { over: [BK], sep: false, flat: 0 }); } kopf(hx - 1 * u, hy - 0.8 * u, hr, 0.42);
    } else if (w === 'eis') {
      const block = (x, y, a, b, o) => { st(poly([x - a, y - b * 0.7, x - a * 0.7, y - b, x + a * 0.8, y - b * 0.9, x + a, y - b * 0.5, x + a * 0.9, y + b, x - a * 0.95, y + b * 0.95]), M, o); if (fein) st(poly([x - a * 0.8, y - b * 0.6, x - a * 0.2, y - b * 0.82, x - a * 0.55, y + b * 0.3]), WH, { over: [M], sep: false, flat: 0 }); };
      for (const d of [1, -1]) block(bx + d * bw * 0.55, gy - 5 * u, 6 * u, 5 * u, d > 0 ? { flat: 2 } : undefined); for (const d of [1, -1]) { const o = d > 0 ? { flat: 2 } : undefined; block(bx + d * (bw + 5 * u), by - 2 * u, 5 * u, 7 * u, o); block(bx + d * (bw + 5.5 * u), by + 10 * u, 6.5 * u, 6 * u, o); for (const i of [-3.5, 0, 3.5]) st(poly([bx + d * (bw + 5.5 * u) + i * u - 1.4 * u, by + 15 * u, bx + d * (bw + 5.5 * u) + i * u + 1.4 * u, by + 15 * u, bx + d * (bw + 5.5 * u) + i * u, by + 20 * u]), X); }
      block(bx, by, bw * 1.1, bh * 1.1); for (let i = 0; i < 7; i++) { const x = bx - bw * 0.95 + i * bw * 0.32; st(poly([x - 1.8 * u, by + bh * 0.95, x + 1.8 * u, by + bh * 0.95, x, by + bh * 0.95 + (3 + (i % 3) * 2) * u]), X, { under: false }); } for (const [x, a, l1] of [[-0.95, -2.1, 14], [-0.6, -1.8, 19], [0.6, -1.35, 21], [0.95, -1.0, 15]]) st(leaf(bx + x * bw, by - bh * 0.75, a, l1 * u, 3 * u), X); hy = by - bh * 1.05 - 3 * u; block(hx, hy, hr * 1.15, hr * 0.95); for (const x of [-0.6, 0, 0.6]) st(poly([hx + x * hr - 2 * u, hy - hr * 0.75, hx + x * hr + 2 * u, hy - hr * 0.75, hx + x * hr, hy - hr * (1.7 - Math.abs(x) * 0.6)]), X); if (!B) st(poly([hx - hr * 0.8, hy + hr * 0.5, hx + hr * 0.7, hy + hr * 0.5, hx + hr * 0.3, hy + hr * 1.5, hx, hy + hr * 1.1, hx - hr * 0.3, hy + hr * 1.7]), WH, { flat: 0 }); kopf(hx - 1 * u, hy + 0.5 * u, hr * 1.05, 0.42);
    } else if (w === 'rune') {
      const h1 = [22, 26, 31][q3] * u * K1, b1 = [11, 12.5, 14][q3] * u * K1, y0 = gy - 3 * u - h1; bx = cx; st(ell(bx, gy - 1 * u, b1 * 1.15, 2.2 * u), BL, { flat: 0 }); st(poly([bx - b1, gy - 1 * u, bx - b1 * 1.04, y0 + 6 * u, bx - b1 * 0.6, y0 - 1 * u, bx + b1 * 0.25, y0 - 4 * u, bx + b1 * 0.9, y0 + 3 * u, bx + b1 * 1.02, gy - 1 * u]), M);
      const zeichen = (x, y, r, i) => { if (!fein) return; const l0 = (...v) => st(lineC(x + v[0] * r, y + v[1] * r, x + v[2] * r, y + v[3] * r, 0.55 * u), X, { over: [M, A, L], sep: false, flat: 1 }); if (i % 4 === 0) { l0(0, -1, 0, 1); l0(0, -0.8, 0.8, 0); l0(0.8, 0, 0, 0.4); } else if (i % 4 === 1) { l0(-0.6, -1, -0.6, 1); l0(0.6, -1, 0.6, 1); l0(-0.6, -0.4, 0.6, 0.3); } else if (i % 4 === 2) { l0(0, -1, 0.8, 0); l0(0.8, 0, 0, 1); l0(0, 1, -0.8, 0); l0(-0.8, 0, 0, -1); } else { l0(0, -1, 0, 1); l0(-0.7, -1, 0, -0.2); l0(0.7, -1, 0, -0.2); } };
      hy = y0 + (q3 ? 8 : 7) * u; for (let i = 0; i < 2 + q3 * 2; i++) zeichen(bx + (i % 2 ? 0.45 : -0.45) * b1, hy + (9 + Math.floor(i / 2) * 7) * u, 2.4 * u, i + vi); if (det) st(poly([bx - b1 * 0.86, hy - 4.5 * u, bx + b1 * 0.8, hy - 4.5 * u, bx + b1 * 0.7, hy - 2.6 * u, bx - b1 * 0.8, hy - 2.6 * u]), M, { sep: true, flat: 1 });
      for (const d of [1, -1]) { const x = bx + d * (b1 + 7 * u), y = gy - (d < 0 ? 17 + q3 * 4 : 10 + q3 * 2) * u; stein(x, y, (4 + q3) * u, (4 + q3 * 0.8) * u, A, d > 0 ? { flat: 2 } : undefined); zeichen(x, y, 1.9 * u, d < 0 ? 2 : 3); } if (q3 === 2) for (const [x, y, r] of [[-1.05, 0.12, 3], [1.0, 0.06, 3.4], [0.35, -0.16, 2.6]]) { st(ell(bx + x * b1, y0 + y * h1 + 4 * u, r * 1.5 * u, r * 0.8 * u), BL); } if (q3) for (let i = 0; i < 3 + q3; i++) { const a = -2.6 + i * 2.1 / (2 + q3); st(ell(bx + Math.cos(a) * (b1 + 6 * u), y0 + 5 * u + Math.sin(a) * 13 * u, 1 * u, 1 * u), X, { under: true, flat: 1 }); } maul(bx - 1 * u, hy + 4.5 * u, 2.6 * u); kopf(bx - 1 * u, hy, b1 * 0.85, 0.44); bw = b1; by = (y0 + gy) / 2; bh = h1 / 2;
    } else if (w === 'moos') {
      beine(A, 5.4); arme(A, (x, y, d, o) => { stein(x, y, 5.4 * u, 5 * u, A, o); st(ell(x, y - 3 * u, 5 * u, 2.4 * u), M, d > 0 ? { flat: 2 } : undefined); }, ''); stein(bx, by + bh * 0.3, bw * 1.05, bh * 0.85, A); st(cat(ell(bx, by - bh * 0.35, bw * 1.18, bh * 0.85), ell(bx - bw * 0.7, by + bh * 0.3, 4.4 * u, 5 * u), ell(bx + bw * 0.1, by + bh * 0.45, 4 * u, 5.4 * u), ell(bx + bw * 0.8, by + bh * 0.25, 4.6 * u, 4.6 * u)), M);
      if (q3 === 2) for (const [x, h1, r] of [[-0.8, 15, 5.4], [0.75, 20, 6.4], [0.25, 13, 4.6]]) { const x0 = bx + x * bw, y0 = by - bh * 0.95; st(lineC(x0, y0 + 2 * u, x0 + 1 * u, y0 - h1 * u, 1.1 * u), WH); if (fein) for (let i = 1; i < 5; i++) st(lineC(x0 - 0.4 * u, y0 - h1 * i * 0.19 * u, x0 + 1 * u, y0 - h1 * i * 0.19 * u, 0), BK, { over: [WH], sep: false, flat: 1 }); st(cat(ell(x0 + 1 * u, y0 - h1 * u, r * u, r * 0.8 * u), ell(x0 - 2 * u, y0 - (h1 - 3) * u, r * 0.7 * u, r * 0.55 * u), ell(x0 + 4 * u, y0 - (h1 - 3.5) * u, r * 0.7 * u, r * 0.55 * u)), BL); } else for (const a of [-0.5, 0.5]) st(leaf(bx, by - bh * 1.1, -1.57 + a, 9 * u, 2.6 * u), BL);
      if (fein) for (const [x, y] of [[-8, -8], [7, -5], [-3, 5]]) { st(ell(bx + x * u, by + y * u, 1.5 * u, 1.2 * u), X, { over: [M, A], sep: true, flat: 0 }); } hy = by - bh * 0.35; maul(bx - 2 * u, hy + 5.5 * u, 3 * u); kopf(bx - 2 * u, hy, hr * 1.15, 0.42);
    } else if (w === 'truhe') {
      const y0 = gy - 17 * u; for (const d of [1, -1]) st(ell(bx + d * 9 * u, gy - 1.6 * u, 4 * u, 2.2 * u), WH, { flat: 2 }); st(poly([bx - 17 * u, y0 - 1 * u, bx - 18 * u, y0 - 12 * u, bx - 13 * u, y0 - 19 * u, bx + 14 * u, y0 - 22 * u, bx + 19 * u, y0 - 15 * u, bx + 18 * u, y0 - 4 * u]), HZ); st(poly([bx - 16 * u, y0 - 2.5 * u, bx + 17 * u, y0 - 5.5 * u, bx + 16 * u, y0 + 2 * u, bx - 15 * u, y0 + 2 * u]), BK, { flat: 1 }); st(rect(bx - 16 * u, y0 + 1 * u, 32 * u, 15 * u), HZ);
      for (const x of [-15, -1.6, 12]) { st(rect(bx + x * u, y0 + 1 * u, 3.4 * u, 15 * u), M, { over: [HZ], flat: 0 }); st(poly([bx + x * u, y0 - 2.8 * u - (x + 15) * 0.09 * u, bx + x * u + 3.4 * u, y0 - 3 * u - (x + 15) * 0.09 * u, bx + x * u + 3.8 * u, y0 - 24 * u, bx + x * u + 0.4 * u, y0 - 24 * u]), M, { over: [HZ], flat: 0 }); } for (let i = 0; i < 7; i++) { const x = bx - 13 * u + i * 4.3 * u; st(poly([x - 1.8 * u, y0 - 3 * u - i * 0.35 * u, x + 1.8 * u, y0 - 3.2 * u - i * 0.35 * u, x, y0 + 1.5 * u]), WH, { flat: 0 }); if (i < 6) st(poly([x + 0.6 * u, y0 + 1.6 * u, x + 3.8 * u, y0 + 1.6 * u, x + 2.1 * u, y0 - 2.4 * u]), WH, { flat: 0 }); }
      if (!B) { st(bez(bx - 2 * u, y0, bx - 7 * u, y0 + 6 * u, bx - 5 * u, y0 + 14 * u, 3.6 * u, 3 * u), PK); st(lineC(bx - 3 * u, y0 + 2 * u, bx - 5.5 * u, y0 + 13 * u, 0), PK, { over: [PK], sep: false, flat: 2 }); st(ell(bx + 5 * u, y0 + 6 * u, 3 * u, 3.4 * u), GO); st(rect(bx + 4.4 * u, y0 + 5.4 * u, 1.4 * u, 3 * u), BK, { flat: 1 }); } for (const [x, y] of [[13, -24], [9, -23.4], [-14, 17]]) st(ell(bx + x * u, y0 + y * u, 2 * u, 1.6 * u), GO, { flat: 0 }); hy = y0 - 11 * u; kopf(bx - 1 * u, hy, 12 * u, 0.5, 0.95); bw = 17 * u; by = y0 - 3 * u; bh = 18 * u;
    } else {                                                      // Berg
      beine(M, 6.5); arme(M, faust, 'hoch'); const top = by - bh * 2.1; st(poly([bx - bw * 1.35, by + bh, bx - bw * 1.1, by - bh * 0.4, bx - bw * 0.62, by - bh * 0.9, bx - bw * 0.2, top, bx + bw * 0.22, by - bh * 1.35, bx + bw * 0.62, by - bh * 1.6, bx + bw * 1.15, by - bh * 0.35, bx + bw * 1.35, by + bh]), M); st(poly([bx - bw * 0.56, by - bh * 1.1, bx - bw * 0.2, top - 1, bx + bw * 0.22, by - bh * 1.35, bx + bw * 0.62, by - bh * 1.62, bx + bw * 0.86, by - bh * 1.05, bx + bw * 0.6, by - bh * 1.2, bx + bw * 0.4, by - bh * 0.95, bx + bw * 0.1, by - bh * 1.15, bx - bw * 0.15, by - bh * 0.95, bx - bw * 0.35, by - bh * 1.2]), WH, { over: [M], flat: 0 });
      for (const [x, y] of [[-1.1, 0.72], [-0.7, 0.86], [0.85, 0.78], [1.15, 0.9]]) st(cat(poly([bx + x * bw - 2.6 * u, by + y * bh, bx + x * bw + 2.6 * u, by + y * bh, bx + x * bw, by + y * bh - 8 * u])), BL); for (const [x, y, r] of [[-1.35, -0.95, 1], [1.3, -1.15, 0.9]]) st(cat(ell(bx + x * bw, by + y * bh, 6 * r * u, 2.4 * r * u), ell(bx + x * bw - 2 * u, by + y * bh - 1.8 * u, 3 * r * u, 2.4 * r * u), ell(bx + x * bw + 2.5 * u, by + y * bh - 1.4 * u, 2.8 * r * u, 2.2 * r * u)), WH, { flat: 0 }); hy = by - bh * 0.42; riss(bx + 8 * u, by, 9 * u, M, 3); if (det) { st(cat(bez(bx - 10 * u, hy - 4.5 * u, bx - 6 * u, hy - 7 * u, bx - 2 * u, hy - 4.5 * u, 1.3 * u, 1.3 * u), bez(bx - 2 * u, hy - 4.5 * u, bx + 3 * u, hy - 7 * u, bx + 7 * u, hy - 4.5 * u, 1.3 * u, 1.3 * u)), M); st(ell(bx - 2 * u, hy + 3 * u, 3 * u, 3.4 * u), M); } maul(bx - 2 * u, hy + 8.5 * u, 4 * u); kopf(bx - 2 * u, hy - 0.5 * u, hr * 1.25, 0.42);
    }
    body = { x0: bx - bw, x1: bx + bw, y0: by - bh, y1: gy }; head = { x: face.x, y: face.y, rx: hr, ry: hr }; neck = null; if (!fe.a) auge = 'glow'; if (w === 'sumpf' || w === 'berg' || w === 'ton' || w === 'moos' || (w === 'schmied')) auge = fe.a || 'round'; if (B && face && !opt.mini) auge2 = { x: face.x, y: face.y, hr: face.hr };
  }
  // ---------- Geister ----------
  function geistNeu() {
    const [kopfT, saum, armT, extra] = GEIST_WER[c.name] || ['laken', 'laken', 'aermel', ''], u = S, q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, gz = q3 / 2, blick = BLICK[c.name];
    const R = [9.6, 9.4, 9][q3] * u * f.hw, len = [15, 21, 28][q3] * u, br = [8, 9.5, 11.5][q3] * u, hx = cx - 1 * u, hy = gy - 6 * u - len - R * 0.5, by = hy + R * 0.75, wild = q3 === 2 && !blick, froh = !q3 || blick === 'freundlich';
    const k = kopfWerk(hx, hy, R, 0, froh ? 'froh' : wild ? 'wild' : 'ernst'), { q, pg, e, bz } = k, ende = [cx + (saum === 'rauch' || saum === 'wirbel' ? 9 : 0) * u, hy + R * 0.6 + len];
    const puder = T('frost') ? X : T('traum') ? X : L;
    // Fluegel und Haar hinter dem Koerper
    if (extra === 'fee') for (const d of [-1, 1]) { st(leaf(cx + d * 2 * u, by + 2 * u, d > 0 ? -0.55 : Math.PI + 0.55, 24 * u, 6.5 * u), c.t1 === 'licht' ? X : A); st(leaf(cx + d * 2 * u, by + 4 * u, d > 0 ? 0.35 : Math.PI - 0.35, 17 * u, 5 * u), c.t1 === 'licht' ? A : X); if (fein) { st(ell(cx + d * 16 * u, by - 6 * u, 2 * u, 1.8 * u), WH, { over: [A, X], sep: false, flat: 0 }); } }
    if (armT === 'wind') for (const d of [-1, 1]) for (let i = 0; i < 2 + q3; i++) { const a = -0.5 + i * 0.42; st(leaf(cx + d * 3 * u, by + 1 * u, d > 0 ? a : Math.PI - a, (13 + q3 * 4 - i * 2) * u, 2.8 * u), i % 2 ? L : c.t2 === 'licht' ? WH : A); }
    const haarM = T('ranke') ? E : T('frost') && c.t1 === 'frost' ? WH : A;
    if (kopfT === 'haar') { const weht = saum === 'wirbel' || extra === 'schleier'; st(cat(e(0.05, -0.12, 1.12, 1.0)), haarM); for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.36, l1 = (1.5 + gz * 1.1) * (i === 0 || i === 5 ? 0.85 : 1); st(bz(x, 0, x * 1.25 + (weht ? 0.9 : 0), l1 * 0.6, x * 1.35 + (weht ? 1.9 : 0.1), l1 * (weht ? 0.8 : 1.1), 0.3, 0.08), haarM); } }
    if (kopfT === 'mahr') { for (let i = 0; i < 8; i++) { const a = -2.0 + i * 0.36; st(bez(...q(0.35, -0.3), hx + Math.cos(a) * 14 * u + 6 * u, hy + Math.sin(a) * 13 * u, hx + Math.cos(a) * 19 * u + 11 * u, hy + Math.sin(a) * 15 * u + 4 * u, 3 * u, 0.8 * u), i % 2 ? A : M); } }
    // Koerper und Saum
    const farbe = M; if (saum === 'laken') { const pts = [hx - R, hy, hx + R, hy, cx + br * 1.15, ende[1] - 3 * u]; for (let i = 0; i < 5; i++) { const x = cx + br * 1.15 - (i + 0.5) * br * 0.46; pts.push(x + br * 0.12, ende[1] + (i % 2 ? 1 : 3) * u, x - br * 0.12, ende[1] - 3 * u); } pts.push(cx - br * 1.15, ende[1] - 2 * u); st(poly(pts), farbe); }
    else if (saum === 'kleid') { st(poly([hx - R * 0.6, by - 2 * u, hx + R * 0.7, by - 2 * u, cx + br * 0.7, by + len * 0.4, cx + br * 1.6, gy - 2 * u, cx - br * 1.6, gy - 2 * u, cx - br * 0.7, by + len * 0.4]), farbe); st(cat(ell(cx, gy - 2.5 * u, br * 1.58, 2.8 * u)), farbe, { sep: false }); if (fein) { for (const x of [-0.8, -0.25, 0.35, 0.9]) st(lineC(cx + x * br * 0.5, by + len * 0.45, cx + x * br * 1.3, gy - 3 * u, 0), M, { over: [M], sep: false, flat: 2 }); st(poly([cx - br * 1.6, gy - 5 * u, cx + br * 1.6, gy - 5 * u, cx + br * 1.6, gy - 3 * u, cx - br * 1.6, gy - 3 * u]), puder, { over: [M], sep: false, flat: 0 }); } }
    else if (saum === 'bluete') { for (const m of [0, 1]) for (let i = 0; i < 6 - m; i++) { const a = 0.35 + (i + m * 0.5) * (Math.PI - 0.7) / 5; st(leaf(cx, by + 3 * u, a, (21 - m * 5) * u, 5.4 * u), m ? A : PK); } st(ell(cx, by + 4 * u, 5 * u, 5.6 * u), M); for (const d of [-1, 1]) st(lineC(cx + d * 2 * u, by + 18 * u, cx + d * 2.5 * u, gy - 2 * u, 1.1 * u), L, { under: true }); }
    else if (saum === 'flosse') { st(cat(bez(hx, by, cx + 2 * u, by + len * 0.35, cx + 5 * u, by + len * 0.55, br * 0.7, br * 0.66), bez(cx + 5 * u, by + len * 0.55, cx + 8 * u, by + len * 0.95, cx - 4 * u, gy - 7 * u, br * 0.66, br * 0.26)), M); if (fein) for (let i = 0; i < 16; i++) { const t = i / 16; st(bez(cx + (1 + t * 4) * u - 3 * u + (i % 3) * 3 * u, by + len * (0.35 + t * 0.4), cx + (2 + t * 4) * u - 3 * u + (i % 3) * 3 * u, by + len * (0.35 + t * 0.4) + 2 * u, cx + (4 + t * 4) * u - 3 * u + (i % 3) * 3 * u, by + len * (0.35 + t * 0.4), 0, 0), X, { over: [M], sep: false, flat: 0 }); } for (const a of [2.5, 3.2, 1.7]) st(leaf(cx - 3 * u, gy - 7 * u, a, 13 * u, 3.6 * u), A); if (!B) st(bez(hx - 1 * u, by + 1 * u, cx, by + 5 * u, cx + 1 * u, by + 8 * u, br * 0.4, br * 0.34), L, { over: [M], sep: false }); }
    else if (saum === 'zacken') { const pts = [hx - R * 0.85, by - 3 * u, hx + R * 0.95, by - 3 * u, cx + br * 1.2, by + len * 0.5]; for (let i = 0; i < 5; i++) { const x = cx + br * 1.1 - i * br * 0.5; pts.push(x, ende[1] - 6 * u, x - br * 0.22, ende[1] + (i % 2 ? -2 : 5) * u); } pts.push(cx - br * 1.2, by + len * 0.45); st(poly(pts), farbe); }
    else { const w1 = saum === 'wirbel'; st(cat(bez(hx, hy + R * 0.2, cx - br * 0.2, by + len * 0.4, cx + 2 * u, by + len * 0.7, R * 0.86, br * 0.55), bez(cx + 2 * u, by + len * 0.7, cx + 6 * u, by + len * 1.05, ende[0] + 3 * u, ende[1] - 4 * u, br * 0.55, 1.2 * u)), farbe); if (w1 && fein) for (const [a, b, r] of [[-4, 0.25, 9], [-2, 0.5, 7.5], [2, 0.75, 5]]) st(bez(cx + (a - r * 0.6) * u, by + len * b, cx + a * u, by + len * b + 4 * u, cx + (a + r) * u, by + len * b - 1 * u, 0.8 * u, 0.5 * u), L, { over: [M], sep: false, flat: 0 }); if (extra === 'schleier' || kopfT === 'mahr' || c.name === 'Wabernis') for (const [x, y, r] of [[-9, 0.55, 4], [10, 0.5, 4.5], [-6, 0.85, 3.4], [15, 0.8, 3]]) st(ell(cx + x * u, by + len * y, r * u, r * 0.7 * u), kopfT === 'mahr' ? A : L, { under: true }); }
    body = { x0: cx - br, x1: cx + br, y0: hy, y1: ende[1] };
    // Kopf
    let ay = 0, ex = 0.4, big = 1.05; const haelt = armT === 'still';
    if (kopfT === 'laken') { st(cat(e(0, 0, 1.0, 0.98)), M, { sep: false }); if (c.name === 'Wabernis' || c.t1 === 'schall') st(bz(0.1, -0.8, 0.3, -1.4, 0.9, -1.35, 0.26, 0.07), M); }
    else if (kopfT === 'kapuze') { st(cat(e(0.02, 0, 1.12, 1.05), pg(-0.7, -0.7, 0.75, -0.75, 0.75, -1.5 - gz * 0.35)), M); if (!B) { st(e(-0.1, 0.12, 0.82, 0.76), BK, { flat: 1 }); if (T('frost') || c.name === 'Mucks') st(e(-0.1, 0.16, 0.7, 0.64), L, { over: [BK], sep: false }); } if (T('frost') && !wild) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; st(ell(...q(0.0 + Math.cos(a) * 0.92, 0.1 + Math.sin(a) * 0.86), 1.9 * u, 1.9 * u), WH, { flat: 0 }); } }
    else if (kopfT === 'haar') { st(e(0, 0.06, 0.88, 0.84), T('schall') ? M : c.name === 'Angedenk' ? WH : L); st(cat(pg(-0.95, 0.05, -0.8, -0.7, 0, -1.02, 0.85, -0.65, 0.95, 0.15, 0.45, -0.32, 0.05, -0.55, -0.35, -0.3)), haarM); }
    else if (kopfT === 'wolke') { for (const [x, y, r] of [[-0.8, 0.1, 0.55], [0.85, 0.05, 0.6], [-0.45, -0.55, 0.6], [0.4, -0.65, 0.68], [0, 0.1, 0.95], [1.3, 0.5, 0.4], [-1.25, 0.5, 0.36]]) st(e(x, y, r, r * 0.88), M); }
    else if (kopfT === 'mahr') { st(cat(e(0.15, -0.1, 0.88, 0.8), pg(-0.1, -0.5, -1.35, 0.35, -1.4, 0.85, -0.9, 1.0, 0.4, 0.6)), M); for (const x of [-0.1, 0.55]) st(pg(x - 0.2, -0.65, x + 0.22, -0.65, x + 0.1, -1.45), M); if (!B) { st(e(-1.2, 0.62, 0.1, 0.13), E, { sep: false, flat: 1 }); if (det) { st(lineC(...q(-1.35, 0.82), ...q(-0.5, 0.72), 0.3 * u), BK, { sep: false, flat: 1 }); } } ay = -0.05; ex = 0.34; }
    else if (kopfT === 'helm') { st(e(0, 0, 0.98, 0.98), A); if (!B) { st(e(-0.1, 0.12, 0.74, 0.5), BK, { flat: 1 }); for (const x of [-0.5, -0.1, 0.3]) st(pg(x - 0.05, 0.55, x + 0.05, 0.55, x + 0.05, 0.95, x - 0.05, 0.95), BK, { sep: false, flat: 1 }); } st(pg(-0.12, -1.15, 0.12, -1.15, 0.12, -0.1, -0.12, -0.1), X, { over: [A, 0], flat: 2 }); ay = 0.1; }
    else if (kopfT === 'hut') { st(e(0, 0.1, 0.94, 0.88), M); if (!B) { st(pg(-0.75, 0.42, 0.7, 0.42, 0.45, 1.3, -0.1, 1.05, -0.5, 1.35), A); } st(pg(-1.55, -0.3, -0.9, -0.75, -0.8, -1.35, 0.1, -1.0, 0.95, -1.4, 0.95, -0.72, 1.6, -0.35, 0, -0.55), BK, { flat: 0 }); st(e(0.02, -0.92, 0.22, 0.2), X, { flat: 1 }); ay = 0.08; }
    else { st(cat(e(0, 0, 1.0, 0.92)), M); for (const [x0, a] of [[-0.3, -2.3], [0.1, -1.5], [0.5, -0.7]]) { const p0 = q(x0, -0.7); st(bez(p0[0], p0[1], p0[0] + Math.cos(a) * 6 * u + 3 * u, p0[1] + Math.sin(a) * 7 * u, p0[0] + 9 * u, p0[1] + Math.sin(a) * 6 * u, 1.8 * u, 0.6 * u), a === -1.5 ? A : M); } }
    // Arme
    const hand = (d) => armT === 'kralle' ? [cx + d * (br + 7 * u), by + 1 * u - (d < 0 ? 5 : 2) * u] : haelt ? [hx - 0.5 * u, hy + R * 0.72] : [cx + d * (br + 4 * u), by + (extra === 'laterne' || extra === 'buch' ? 7 : d < 0 ? 3 : 9) * u];
    if (armT !== 'keine' && armT !== 'wind') for (const d of haelt ? [-1] : [1, -1]) { const [x, y] = hand(d), o = d > 0 ? { flat: 2 } : undefined; st(bez(cx + d * br * 0.55, by + 3 * u, cx + d * (br + 1 * u), by + 5 * u, x, y, 2 * u, (armT === 'aermel' || haelt ? 3 : 2.2) * u), kopfT === 'haar' && saum !== 'zacken' && !T('frost') ? L : M, o); if (armT === 'kralle') for (const a of [-0.7, 0, 0.7]) st(leaf(x, y, (d > 0 ? -0.5 : Math.PI + 0.5) + a, 6.5 * u, 1.3 * u), T('frost') ? X : A, o); else st(ell(x + d * 1.2 * u, y - 1 * u, 1.8 * u, 1.7 * u), kopfT === 'haar' ? L : T('schatten') && !froh ? BK : L, o); }
    // Gesicht
    if (haelt && !B) { if (extra === 'tuch') st(cat(e(-0.1, 0.62, 0.9, 0.3), pg(0.5, 0.5, 1.5, 1.2, 1.0, 1.5)), X, { flat: 0 }); st(lineC(hx - 1 * u, hy + R * 0.75, hx - 1 * u, hy + R * 0.3, 0.9 * u), L, { flat: 0 }); auge = 'sleepy'; }
    else if (extra === 'maul' && det) { const o1 = c.t1 === 'schall' ? 0.42 : 0.3; st(e(-0.08, 0.62, o1 * 0.75, o1), BK, { flat: 1 }); st(e(-0.08, 0.62 + o1 * 0.5, o1 * 0.42, o1 * 0.3), PK, { over: [BK], sep: false, flat: 0 }); if (c.t1 === 'schall') for (const d of [-1, 1]) for (let i = 1; i <= 1 + q3; i++) st(bez(hx + d * (R + i * 3.4 * u), hy - 3 * u, hx + d * (R + (i * 3.4 + 2) * u), hy + 1 * u, hx + d * (R + i * 3.4 * u), hy + 5 * u, 0.5 * u, 0.5 * u), X, { under: true, flat: 0 }); }
    else if (kopfT !== 'mahr' && kopfT !== 'helm') { if (kopfT === 'kapuze' && !T('frost')) { /* nur Augen im Dunkeln */ } else k.maul(-0.08, kopfT === 'hut' ? 0.42 : 0.42, 0.22); }
    if (kopfT === 'kapuze' && (!T('frost') || c.name === 'Eisschemen') && !haelt || kopfT === 'helm') auge = 'glow'; { const p0 = q(-0.08, ay + (kopfT === 'haar' ? 0.08 : 0)); face = { x: p0[0], y: p0[1], hr: R, ex, noMouth: true, big }; if (B && !opt.mini) auge2 = { x: p0[0], y: p0[1], hr: R }; }
    // Beiwerk
    if (extra === 'laterne') { const [x, y0] = hand(-1), y = y0; st(lineC(x - 1 * u, y - 14 * u, x + 1 * u, gy - 4 * u, 0.9 * u), HZ); st(bez(x - 1 * u, y - 14 * u, x - 5 * u, y - 16 * u, x - 6 * u, y - 11 * u, 0.7 * u, 0.6 * u), HZ); st(ell(x - 6 * u, y - 6 * u, 4 * u, 4.4 * u), T('glut') ? E : X, { flat: 0 }); st(ell(x - 6 * u, y - 5.6 * u, 2 * u, 2.4 * u), T('glut') ? X : WH, { over: [E, X], sep: false, flat: 1 }); st(rect(x - 9 * u, y - 11.5 * u, 6 * u, 1.6 * u), HZ); st(rect(x - 9 * u, y - 2 * u, 6 * u, 1.6 * u), HZ); }
    if (extra === 'laub' && fein) for (const [x, y, a] of [[-15, 0.1, 0.4], [14, -0.3, 2.2], [-12, 0.7, 1.4], [16, 0.5, 0.2]]) st(leaf(cx + x * u, by + len * y, a, 6 * u, 1.8 * u), BL, { under: true });
    if (extra === 'blaetter' && fein) for (const [x, y, a] of [[-19, -0.35, 0.4], [18, -0.5, 2.2], [-13, 0.65, 1.4], [17, 0.6, 0.2], [2, -1.05, 0.9]]) st(leaf(cx + x * u, by + len * y, a, 5.4 * u, 1.7 * u), i2(x), { under: true });
    if (extra === 'blitz') for (const [x, y, d] of [[-0.9, 0.75, -1], [0.9, 0.7, 1]].concat(q3 === 2 ? [[-1.2, -0.7, -1], [1.2, -0.8, 1]] : [])) { const [a, b] = q(x, y); st(poly([a, b, a + d * 4 * u, b + 4.5 * u, a + d * 2 * u, b + 4.8 * u, a + d * 6 * u, b + 11 * u, a + d * 0.6 * u, b + 6 * u, a + d * 2 * u, b + 5.4 * u, a - d * 1.6 * u, b + 1 * u]), T('funke') ? (c.t1 === 'funke' ? X : X) : X, { flat: 1 }); }
    if (extra === 'kette') for (const d of [-1, 1]) { const [x, y] = hand(d); for (let i = 0; i < 5; i++) st(ell(x + d * 1 * u, y + (4 + i * 3.6) * u, i % 2 ? 1 * u : 2 * u, 2.2 * u), WH, { flat: i % 2 ? 2 : 0 }); st(ell(x + d * 1 * u, y + 22 * u, 3 * u, 3 * u), A); }
    if (extra === 'flocke' || extra === 'winter') { const fl = (x, y, r) => { if (!fein) return; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.52; st(lineC(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, 0.5 * u), WH, { flat: 0, under: false }); } st(ell(x, y, r * 0.3, r * 0.3), X, { sep: false, flat: 1 }); }; for (const [x, y, r] of [[-17, -4, 3.4], [17, -9, 4], [18, 11, 2.8]].slice(0, 1 + q3)) fl(cx + x * u, by + y * u, r * u); if (extra === 'winter') { for (const [x, l1] of [[-0.6, 0.6], [-0.3, 0.95], [0, 1.25], [0.3, 0.95], [0.6, 0.6]]) st(pg(x - 0.13, -0.8, x + 0.13, -0.8, x * 1.25, -0.8 - l1), X); st(ell(...q(0, -0.88), 1.6 * u, 1.6 * u), WH, { flat: 0 }); for (let i = 0; i < 9; i++) st(ell(cx + (i - 4) * br * 0.3, by - 1 * u + Math.abs(i - 4) * 0.5 * u, 2.3 * u, 2.2 * u), WH, { flat: i % 2 ? 0 : 2, over: [M, A, L, WH] }); } }
    if (extra === 'eis') for (let i = 0; i < 4 + q3; i++) { const a = -2.5 + i * 1.9 / (3 + q3), p0 = q(Math.cos(a) * 0.8, Math.sin(a) * 0.75); st(leaf(p0[0], p0[1], a, (7 + gz * 6) * u, 1.9 * u), X, { under: true }); }
    if (extra === 'muschel') { for (const a of [-2.0, -1.57, -1.14]) st(leaf(...q(0.55, -0.55), a + 0.3, 6 * u, 1.9 * u), PK); st(ell(...q(0.55, -0.55), 1.5 * u, 1.4 * u), X, { flat: 1 }); }
    if (extra === 'buch' && !B) { const x = cx, y = by + 9 * u; st(poly([x - 10 * u, y - 3 * u, x, y, x + 10 * u, y - 3 * u, x + 10 * u, y + 6 * u, x, y + 9 * u, x - 10 * u, y + 6 * u]), HZ); st(poly([x - 9 * u, y - 4.5 * u, x, y - 1 * u, x, y + 7 * u, x - 9 * u, y + 4 * u]), WH, { flat: 0 }); st(poly([x + 9 * u, y - 4.5 * u, x, y - 1 * u, x, y + 7 * u, x + 9 * u, y + 4 * u]), WH, { flat: 2 }); for (const [a, b] of [[-15, -9], [14, -12], [17, 1]]) st(star(x + a * u, y + b * u + 2 * u, 2.2 * u, 0.9 * u, 4, 0), X, { flat: 1 }); }
    if (extra === 'fee' && !B) { for (const d of [-1, 1]) st(ell(...q(d * 0.62, -0.72), 2.2 * u, 2.1 * u), c.t1 === 'licht' ? X : PK, { flat: 0 }); st(star(...q(0, -0.95), 3 * u, 1.3 * u, 5, 0.3), X, { flat: 1 }); }
    if (has('halo')) { const y = hy - R * 1.6; st(ell(hx, y, R * 0.75, 1.9 * u), X, { flat: 1 }); const inn = ell(hx, y, R * 0.75 - 1.8, Math.max(0.3, 1.9 * u - 1.6)); for (let i = 0; i < inn.length; i += 2) if (P.get(inn[i], inn[i + 1]) === X) P.set1(inn[i], inn[i + 1], 0, 0); }
    head = { x: hx, y: hy, rx: R, ry: R };
    function i2(x) { return x % 2 ? BL : PK; }
  }
  // ---------- Drachen ----------
  function drachenNeu() {
    const u = S, q3 = reif < 0 ? 2 : reif < 0.99 ? 1 : 2, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, n = c.name, meer = T('flut'), haube = n === 'Haubenzahn', glut = T('glut'), erz = T('erz');
    const g = q3 === 2 ? 1 : 0.84, hipx = cx + 5 * u, hipy = gy - 13 * u * g, cx0 = cx - 1 * u, cy0 = gy - 26 * u * g, hr = 9.4 * u * g, cr = 8.4 * u * g, hx = cx0 - 6 * u * g, hy = cy0 - 19 * u * g, R = 7.4 * u * g * (q3 === 2 ? 1.1 : 1.15), k = kopfWerk(hx, hy, R, 0.04, BLICK[n] === 'stolz' ? 'ernst' : q3 === 1 ? 'frech' : 'wild'), { q, pg, e, bz } = k;
    // Fluegel oder Flossen
    const fluegel = (x, y, a0, a1, len, fern) => { const o = fern ? { flat: 2 } : undefined, ex = x + Math.cos(a0) * len * 0.5, ey = y + Math.sin(a0) * len * 0.5, sp = []; for (let i = 0; i < 4; i++) { const a = a0 + (a1 - a0) * i / 3, r = len * (0.68 - i * 0.05); sp.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r]); } const pt = [x, y, ex, ey]; for (let i = 0; i < 4; i++) { pt.push(...sp[i]); const nx = i < 3 ? sp[i + 1] : [x + 1 * u, y + 8 * u]; pt.push((sp[i][0] + nx[0]) * 0.36 + ex * 0.28, (sp[i][1] + nx[1]) * 0.36 + ey * 0.28); } pt.push(x + 1 * u, y + 8 * u); st(poly(pt), A, o); for (const p of sp) st(lineC(ex, ey, p[0], p[1], 0.6 * u), meer ? X : M, { over: [A], sep: false, flat: fern ? 2 : 0 }); st(bez(x, y, (x + ex) / 2, (y + ey) / 2 - 1 * u, ex, ey, 2 * u, 1.3 * u), M, o); st(leaf(ex, ey + 1 * u, a0 - 0.5, 5 * u, 1.2 * u), WH, { flat: 0 }); };
    const wl = (q3 === 2 ? 34 : 24) * u; if (!haube) { fluegel(cx0 + 3 * u, cy0 - 5 * u, -1.42, -0.45, wl * 0.9, true); fluegel(cx0 + 5 * u, cy0 - 3 * u, -0.98, 0.15, wl, false); }
    // Schweif
    st(cat(bez(hipx + 2 * u, hipy + 3 * u, hipx + 15 * u, gy + 1 * u, hipx + 20 * u * g, gy - 8 * u, 5 * u * g, 2.2 * u), bez(hipx + 20 * u * g, gy - 8 * u, hipx + 23 * u * g, gy - 14 * u, hipx + 18 * u * g, gy - 17 * u, 2.2 * u, 1.2 * u)), M); const ex = hipx + 18 * u * g, ey = gy - 17 * u; if (glut) flame(ex, ey + 2 * u, 9 * u); else if (meer) for (const a of [-2.6, -1.8, -1.0]) st(leaf(ex, ey + 1 * u, a, 11 * u, 2.8 * u), A); else if (erz) st(star(ex, ey, 5 * u, 2.4 * u, 6, 0.2), WH, { flat: 2 }); else st(leaf(ex, ey + 2 * u, -1.8, 9 * u, 3 * u), X);
    // fernes Bein und ferner Arm
    const bein = (x, fern) => { const o = fern ? { flat: 2 } : undefined; st(bez(x, hipy + 1 * u, x + 1 * u, hipy + 7 * u, x - 1 * u, gy - 3 * u, 5.6 * u * g, 3 * u * g), M, o); st(ell(x - 3 * u, gy - 1.9 * u, 5.4 * u * g, 2.2 * u), M, o); for (let i = 0; i < 3; i++) st(poly([x + (-8 + i * 3) * u * g, gy - 2.4 * u, x + (-5.8 + i * 3) * u * g, gy - 2.4 * u, x + (-8 + i * 3) * u * g, gy]), WH, { flat: 0 }); };
    const arm = (d, fern) => { const o = fern ? { flat: 2 } : undefined, x = cx0 + d * cr * 0.6, y = cy0 + 1 * u, fx = x - (d < 0 ? 8 : 5) * u * g, fy = y + (d < 0 ? 5 : 8) * u * g; st(cat(bez(x, y, x + 1 * u, y + 6 * u, x - 2 * u, y + 7 * u, 2.6 * u * g, 2 * u * g), bez(x - 2 * u, y + 7 * u, (x + fx) / 2, y + 7 * u, fx, fy, 2 * u * g, 1.9 * u * g)), M, o); for (let i = -1; i <= 1; i++) st(poly([fx + 1 * u, fy + (i * 1.7 - 0.9) * u, fx + 1 * u, fy + (i * 1.7 + 0.9) * u, fx - 4.4 * u, fy + i * 2.4 * u]), WH, { flat: 0 }); };
    bein(hipx - 6 * u * g, true); arm(-0.6, true);
    // Rueckenstacheln, Rumpf, Hals
    const zack = (x, y, a, l1) => { if (glut) flame(x + 1 * u, y + 2 * u, l1 * 0.9 * u); else st(meer ? leaf(x, y, a, l1 * u, l1 * 0.26 * u) : poly([x - 2 * u, y + 1 * u, x + 2.4 * u, y + 2 * u, x + Math.cos(a) * l1 * u, y + Math.sin(a) * l1 * u]), meer ? A : erz ? WH : X, erz ? { flat: 2 } : undefined); };
    for (const [x, y, a, l1] of [[hx + R * 0.9, hy + 1 * u, -0.5, 7], [hx + R * 1.0, hy + 8 * u * g, -0.3, 8], [cx0 + 6 * u * g, cy0 - 7 * u * g, -0.6, 8], [hipx + hr * 0.75, hipy - 5 * u * g, -0.5, 7]]) zack(x, y, a, l1);
    if (haube) { st(poly([hx + 1 * u, hy - 7 * u, hx - 13 * u, hy + 2 * u, hx - 14 * u, hy + 12 * u, hx - 2 * u, hy + 23 * u, hx + 14 * u, hy + 22 * u, hx + 20 * u, hy + 10 * u, hx + 17 * u, hy - 1 * u]), M); st(poly([hx + 1 * u, hy - 4 * u, hx - 10 * u, hy + 3 * u, hx - 11 * u, hy + 11 * u, hx - 1 * u, hy + 20 * u, hx + 12 * u, hy + 19 * u, hx + 17 * u, hy + 10 * u, hx + 14 * u, hy + 1 * u]), A, { over: [M], sep: false }); if (fein) for (const d of [-1, 1]) { st(ell(hx + 3 * u + d * 10.5 * u, hy + 8 * u, 3 * u, 3.4 * u), X, { flat: 0 }); st(ell(hx + 3 * u + d * 10.5 * u, hy + 8 * u, 1.3 * u, 1.6 * u), BK, { sep: false, flat: 1 }); } }
    st(bez(hipx, hipy, (hipx + cx0) / 2 + 1 * u, (hipy + cy0) / 2, cx0, cy0, hr, cr), M); st(bez(cx0, cy0 - 2 * u, cx0 + 5 * u * g, hy + 9 * u * g, hx + R * 0.3, hy + 1 * u, cr * 0.74, R * 0.6), M);
    if (!B) { st(cat(bez(hipx - hr * 0.45, hipy + 3 * u, hipx - hr * 0.7, (hipy + cy0) / 2, cx0 - cr * 0.4, cy0, hr * 0.62, cr * 0.6), bez(cx0 - cr * 0.4, cy0 - 1 * u, cx0 + 0.5 * u, hy + 11 * u * g, hx + R * 0.05, hy + R * 0.8, cr * 0.46, R * 0.32)), L, { over: [M], sep: false }); if (fein) for (let i = 0; i < 11; i++) { const t = i / 10, x = hipx - hr * 0.5 + (hx - hipx + hr * 0.5) * t, y = hipy + 7 * u + (hy + R - hipy - 5 * u) * t; st(lineC(x - 9 * u, y - 0.6 * u, x + 8 * u, y + 0.8 * u, 0), L, { over: [L], sep: false, flat: 2 }); } }
    body = { x0: cx0 - cr, x1: hipx + hr, y0: cy0 - cr, y1: gy }; bein(hipx + 1 * u, false); arm(0.15, false);
    // Kopf mit Schnauze, Hoernern und Maul
    const krone = n === 'Tiefenkron'; for (const [x0, fern] of [[-0.15, 1], [0.45, 0]]) st(bz(x0, -0.55, x0 + 0.75, -1.05, x0 + (q3 === 2 ? 1.35 : 0.95), -1.5 - (q3 === 2 ? 0.45 : 0), 0.24, 0.05), glut ? E : WH, fern ? { flat: 2 } : undefined); if (meer) for (const a of [-0.35, 0.05, 0.45]) st(leaf(...q(0.6, 0.05), a, R * 1.3, R * 0.3), A);
    st(pg(-0.2, 0.35, -1.55, 0.72, -1.5, 0.95, -0.1, 0.98, 0.5, 0.6), M, { flat: 2 }); if (!B) st(pg(-0.3, 0.45, -1.5, 0.62, -1.4, 0.8, -0.2, 0.72), PK, { sep: false, flat: 0 }); st(cat(e(0.08, -0.05, 0.92, 0.78), pg(-0.2, -0.55, -1.35, 0.0, -1.62, 0.22, -1.55, 0.58, -0.2, 0.55)), M); if (!B) for (const x of [-1.35, -1.0, -0.65]) st(pg(x - 0.1, 0.5, x + 0.1, 0.5, x, 0.76), WH, { flat: 0 }); if (det) P.set(...q(-1.42, 0.2), BK, 1);
    st(cat(bz(-0.75, -0.42, -0.35, -0.62, 0.35, -0.5, 0.1, 0.16)), M); if (n === 'Drakonos' || n === 'Tiefenahn') st(pg(0.0, 0.75, 0.6, 0.75, 0.1, 1.35), WH, { flat: 0 }); if (krone) { for (const [x, l1] of [[-0.42, 0.7], [-0.05, 1.0], [0.32, 0.75]]) st(pg(x - 0.17, -0.6, x + 0.17, -0.6, x, -0.6 - l1), GO); st(pg(-0.6, -0.72, 0.55, -0.72, 0.55, -0.48, -0.6, -0.48), GO, { flat: 0 }); st(e(-0.05, -0.62, 0.1, 0.1), PK, { sep: false, flat: 1 }); }
    if (glut) flame(...q(0.15, -0.5), 6 * u);
    head = { x: hx, y: hy, rx: R, ry: R }; const p0 = q(-0.3, -0.14); face = { x: p0[0], y: p0[1], hr: R * 1.15, single: true }; if (B) auge2 = { x: p0[0], y: p0[1], hr: R * 1.15 };
  }
  // ---------- Haifuerst ----------
  function haiNeu() {
    const u = S * 1.06, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, y = gy - 24 * u, x = cx, kn = (t) => [x - 22 * u + t * 42 * u, y + Math.sin(t * 2.6 + 0.4) * -5 * u + 3 * u];
    st(poly([...kn(0.97), x + 31 * u, y - 19 * u, x + 26 * u, y - 5 * u, x + 30 * u, y + 7 * u]), A); st(poly([x - 1 * u, y - 7 * u, x + 8 * u, y - 24 * u, x + 13 * u, y - 23 * u, x + 13 * u, y - 5 * u]), A); if (fein) for (let i = 0; i < 3; i++) st(lineC(x + (4 + i * 3) * u, y - 8 * u, x + (8 + i * 1.4) * u, y - 20 * u, 0.4 * u), X, { over: [A], sep: false, flat: 0 }); st(poly([x + 2 * u, y + 5 * u, x + 13 * u, y + 17 * u, x + 10 * u, y + 4 * u]), A, { flat: 2 });
    const o = [], n = [9, 11, 10.4, 7.6, 4.6, 2.4]; for (let i = 0; i <= 40; i++) { const t = i / 40, [a, b] = kn(t), f0 = t * 5, i0 = Math.min(4, Math.floor(f0)), r = n[i0] + (n[i0 + 1] - n[i0]) * (f0 - i0); o.push(...ell(a, b, r * u, r * u)); } st(cat(o, poly([x - 22 * u, y - 5 * u, x - 34 * u, y + 0 * u, x - 32 * u, y + 5 * u, x - 20 * u, y + 9 * u])), M);
    if (!B) st(poly([x - 32 * u, y + 5 * u, x - 20 * u, y + 5 * u, x - 6 * u, y + 5 * u, x + 10 * u, y + 0 * u, x + 16 * u, y + 2 * u, x, y + 13 * u, x - 18 * u, y + 16 * u]), L, { over: [M], sep: false }); st(poly([x - 25 * u, y + 4 * u, x - 9 * u, y + 5 * u, x - 13 * u, y + 11 * u, x - 21 * u, y + 11 * u]), BK, { flat: 1 }); st(ell(x - 16 * u, y + 9.5 * u, 4 * u, 1.6 * u), PK, { over: [BK], sep: false, flat: 0 }); for (let i = 0; i < 5; i++) st(poly([x + (-24 + i * 3) * u, y + 4.2 * u, x + (-21.4 + i * 3) * u, y + 4.4 * u, x + (-22.7 + i * 3) * u, y + 7.4 * u]), WH, { flat: 0 }); for (let i = 0; i < 3; i++) st(poly([x + (-19.6 + i * 2.8) * u, y + 11 * u, x + (-17.2 + i * 2.8) * u, y + 11 * u, x + (-18.4 + i * 2.8) * u, y + 8.4 * u]), WH, { flat: 0 });
    if (fein) for (let i = 0; i < 3; i++) st(bez(x + (-5 + i * 2.6) * u, y - 4 * u, x + (-7 + i * 2.6) * u, y, x + (-5 + i * 2.6) * u, y + 4 * u, 0.4 * u, 0.4 * u), M, { over: [M, L], sep: false, flat: 3 }); st(poly([x - 4 * u, y + 7 * u, x + 6 * u, y + 7 * u, x + 3 * u, y + 22 * u, x - 2 * u, y + 19 * u]), A); if (fein && !B) st(bez(x - 21 * u, y - 7 * u, x - 18 * u, y - 4 * u, x - 21 * u, y + 0 * u, 0.4 * u, 0.3 * u), L, { sep: false, flat: 1 });
    for (const [a, b, r] of [[-30, -13, 2], [-26, -19, 1.4], [-34, -20, 1.6]]) st(ell(x + a * u * 0.95, y + b * u, r * u, r * u), WH, { flat: 0 }); body = { x0: x - 26 * u, x1: x + 20 * u, y0: y - 11 * u, y1: y + 13 * u }; head = { x: x - 20 * u, y, rx: 9 * u, ry: 9 * u }; face = { x: x - 19.5 * u, y: y - 2.5 * u, hr: 9.5 * u, single: true }; if (B) auge2 = { x: face.x, y: face.y, hr: face.hr };
  }
  // ---------- Schlauch: weiche Bahn durch Punkte [x, y, r], liefert Proben ----------
  function bahn(pt, dichte) {
    const o = [], n = pt.length; for (let i = 0; i < n - 1; i++) { const a = pt[Math.max(0, i - 1)], b = pt[i], d = pt[i + 1], g = pt[Math.min(n - 1, i + 2)], m = Math.max(3, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / (dichte || 1.5)));
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, f1 = (q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - g[q]) * t2 + (3 * b[q] - a[q] - 3 * d[q] + g[q]) * t3); o.push([f1(0), f1(1), Math.max(0.5, b[2] + (d[2] - b[2]) * t)]); } }
    o.push(pt[n - 1].slice()); return o;
  }
  const rohr = (b, mul, dx, dy) => { const o = []; for (const [x, y, r] of b) o.push(...ell(x + (dx || 0) * r, y + (dy || 0) * r, r * (mul || 1), r * (mul || 1))); return o; };
  // Muster entlang der Bahn: alle s Proben ein Zeichen, quer zur Richtung
  function rohrMuster(b, art, m, ueber, schritt) {
    if (opt.mini) return; let weg = 0, k = 0; for (let i = 1; i < b.length; i++) { const [x, y, r] = b[i], dx = x - b[i - 1][0], dy = y - b[i - 1][1], l = Math.hypot(dx, dy) || 1; weg += l; if (weg < (schritt || 1.5) * r) continue; weg = 0; k++; const w = Math.atan2(dy, dx), nx = -dy / l, ny = dx / l;
      if (art === 'raute') { const p = (a, q) => [x + Math.cos(w) * a * r + nx * q * r, y + Math.sin(w) * a * r + ny * q * r]; P.stamp(poly([...p(-0.6, 0), ...p(0, 0.5), ...p(0.6, 0), ...p(0, -0.5)]), m, { over: ueber, sep: false, flat: 0 }); if (r > 4 * S) P.stamp(poly([...p(-0.25, 0), ...p(0, 0.2), ...p(0.25, 0), ...p(0, -0.2)]), M, { over: [m], sep: false, flat: 1 }); }
      else if (art === 'ring') P.stamp(bez(x + nx * r, y + ny * r, x + Math.cos(w) * r * 0.35, y + Math.sin(w) * r * 0.35, x - nx * r, y - ny * r, r * 0.16, r * 0.16), m, { over: ueber, sep: false, keepSh: true });
      else if (art === 'fleck') P.stamp(ell(x + nx * r * (k % 2 ? 0.35 : -0.35), y + ny * r * (k % 2 ? 0.35 : -0.35), r * 0.34, r * 0.28), m, { over: ueber, sep: false, flat: 0 });
      else if (art === 'punkt') P.stamp(ell(x + nx * r * 0.45, y + ny * r * 0.45, Math.max(0.9 * S, r * 0.17), Math.max(0.9 * S, r * 0.17)), m, { over: ueber, sep: false, flat: 1 });
      else if (art === 'riss') P.stamp(lineC(x + nx * r * 0.7, y + ny * r * 0.7, x + Math.cos(w) * r * 0.4 - nx * r * 0.3, y + Math.sin(w) * r * 0.4 - ny * r * 0.3, 0.55 * S), m, { over: ueber, sep: false, flat: 1 }); }
  }
  // Schlangenkopf nach links; art: natter, viper, python, aal, wurm, drache, stein
  function schlangenKopf(x, y, R, W, art, zunge, offen) {
    const froh = !(c.k > 0) && c.n > 1; if (froh) R *= 1.22; const k = kopfWerk(x, y, R, W || 0, froh ? 'froh' : 'ernst'), { q, pg, e, bz, st, det } = k, br = art === 'viper' ? 1.12 : art === 'python' ? 1.0 : 0.9;
    if (zunge && !B) { const a = q(-1.25, 0.42), b = q(-2.1, 0.62), d1 = q(-2.5, 0.38), d2 = q(-2.5, 0.88); st(cat(lineC(...a, ...b, 0.5 * S), lineC(...b, ...d1, 0.4 * S), lineC(...b, ...d2, 0.4 * S)), PK, { flat: 2 }); }
    if (offen) { st(pg(0.2, 0.3, -1.15, 1.25, -1.35, 1.0, -0.3, 0.2), M, { flat: 2 }); if (!B) { st(pg(0.05, 0.25, -1.2, 0.98, -1.25, 0.3, -0.3, 0.1), PK, { flat: 2 }); for (const z of [-1.12, -0.88]) st(pg(z - 0.09, 0.28, z + 0.09, 0.28, z - 0.02, 0.82), WH, { flat: 0 }); } }
    st(cat(e(0.12, -0.02, 0.88 * br, 0.72 * (art === 'python' ? 1.05 : 1)), pg(-0.2, -0.58, -1.05, -0.3, -1.42, 0.02, -1.38, 0.36, -1.0, 0.5, 0.0, 0.62), art === 'viper' ? pg(0.1, -0.7, 1.05, -0.35, 1.0, 0.5, 0.1, 0.72) : []), M);
    if (!B && !offen) { st(pg(-1.45, 0.24, -0.6, 0.3, 0.35, 0.22, 0.6, 0.75, -0.4, 0.75, -1.4, 0.5), L, k.innen); if (det) { st(bz(-1.38, 0.24, -0.5, 0.42, 0.42, 0.12, 0.02, 0.02), BK, { sep: false, flat: 1 }); } } if (det) P.set(...q(-1.2, 0.02), BK, 1);
    const p0 = q(-0.32, -0.16); face = { x: p0[0], y: p0[1], hr: R * (froh ? 1.35 : art === 'aal' ? 1.1 : 1.3), single: true, noMouth: true }; if (B) auge2 = { x: p0[0], y: p0[1], hr: R * 1.2 }; head = { x, y, rx: R, ry: R * 0.8 }; return k;
  }
  // ---------- Schlangen, Aale, Olme und Wuermer ----------
  function schlangenNeu() {
    const u = S, n = c.name, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, X0 = cx, Y0 = gy, pu = (v) => v.map(([x, y, r]) => [X0 + x * u, Y0 - y * u, r * u]), seg = (v, bauch) => { const b = bahn(pu(v)); st(rohr(b), M); if (bauch && !B) { st(rohr(b, 0.55, bauch[0], bauch[1]), L, { over: [M], sep: false }); } return b; };
    const schuppen = (b, bx, by) => { if (!fein || B) return; let w = 0; for (let i = 1; i < b.length; i++) { w += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]); if (w < 3 * u) continue; w = 0; const [x, y, r] = b[i], dx = b[i][0] - b[i - 1][0], dy = b[i][1] - b[i - 1][1], l = Math.hypot(dx, dy) || 1; st(lineC(x + bx * r - dy / l * r * 0.6, y + by * r + dx / l * r * 0.6, x + bx * r + dy / l * r * 0.6, y + by * r - dx / l * r * 0.6, 0), L, { over: [L], sep: false, flat: 2 }); } };
    body = { x0: cx - 16 * u, x1: cx + 16 * u, y0: gy - 26 * u, y1: gy };
    const ringe = (rb, h1, m, sch, art) => { const a = seg([[14 * rb, 3, 2], [19 * rb, 4.5, 3.4], [6 * rb, 9.5, 4.4], [-13 * rb, 8, 4.8], [-15 * rb, 5, 4.8]]); rohrMuster(a, art, m, [M], sch); const b = seg([[15 * rb, 8, 4], [18 * rb, 5.6, 4.8], [4 * rb, 3.6, 5], [-14 * rb, 4.4, 5], [-16 * rb, 9, 4.8], [-4 * rb, 13, 4.6], [7 * rb, 13, 4.6]]); rohrMuster(b, art, m, [M], sch); };
    if (n === 'Zissel') {
      ringe(0.82, 0, A, 1.6, 'fleck'); const b = seg([[7, 12, 4.2], [10, 18, 4], [4, 23, 3.8], [1, 24.5, 3.8]], [-0.35, 0.3]); schuppen(b, -0.35, 0.3); schlangenKopf(X0 - 2 * u, Y0 - 25.5 * u, 6.4 * u, -0.05, 'natter', true); if (fein) for (const [x, y] of [[-12, 34], [-5, 37], [2, 36]]) st(lineC(X0 + x * u, Y0 - y * u, X0 + x * 1.15 * u, Y0 - (y + 3.4) * u, 0.5 * u), X, { flat: 1 });
    } else if (n === 'Windung') {
      st(bez(X0 - 28 * u, Y0 - 25 * u, X0, Y0 - 30 * u, X0 + 28 * u, Y0 - 33 * u, 4 * u, 3 * u), HZ); for (const [x, y, a] of [[-24, 29, -2.2], [22, 36, -0.9], [27, 31, 0.4]]) st(leaf(X0 + x * u, Y0 - y * u, a, 10 * u, 3 * u), BL);
      const t = seg([[20, 14, 1.2], [23, 19, 2.2], [18, 25, 3.2]]); rohrMuster(t, 'fleck', A, [M], 1.5); for (const x of [15, 6.5, -2]) { const b = seg([[x + 3, 24.5, 4], [x + 2.5, 31, 4.6], [x - 1.5, 36.5, 4.6], [x - 4.5, 31, 4.6], [x - 5, 24.5, 4]]); rohrMuster(b, 'fleck', A, [M], 1.4); } const b = seg([[-6, 26, 4], [-10, 20, 4.3], [-6, 13, 4.2], [-11, 10, 4]], [-0.25, 0.35]); rohrMuster(b, 'fleck', A, [M], 1.4); schuppen(b, -0.25, 0.35); schlangenKopf(X0 - 15 * u, Y0 - 11 * u, 7 * u, -0.18, 'natter', true);
    } else if (n === 'Würgatan') {
      st(poly([X0 - 6 * u, Y0, X0 - 5 * u, Y0 - 58 * u, X0 + 8 * u, Y0 - 58 * u, X0 + 10 * u, Y0]), HZ); for (const d of [-1, 1]) st(poly([X0 + 2 * u + d * 5 * u, Y0 - 9 * u, X0 + 2 * u + d * 15 * u, Y0, X0 + 2 * u, Y0]), HZ); if (fein) for (const x of [-2, 3, 6]) st(lineC(X0 + x * u, Y0 - 56 * u, X0 + (x + 0.5) * u, Y0 - 4 * u, 0), HZ, { over: [HZ], sep: false, flat: 2 }); st(bez(X0 + 7 * u, Y0 - 50 * u, X0 + 16 * u, Y0 - 52 * u, X0 + 22 * u, Y0 - 58 * u, 2.4 * u, 1.4 * u), HZ); for (const [x, y, a] of [[20, 57, -0.4], [17, 55, -1.8], [-4, 56, -2.4]]) st(leaf(X0 + x * u, Y0 - y * u, a, 9 * u, 3 * u), BL);
      const t = seg([[24, 6, 1.4], [20, 3, 3], [10, 4, 4.4], [-2, 6, 5.4]]); rohrMuster(t, 'raute', A, [M], 2.1); for (const y of [12, 23.5, 35]) { const b = seg([[13.5, y - 5, 5.4], [16, y, 6], [7, y + 1.5, 6.4], [-6, y + 3, 6.4], [-11, y + 6, 5.8]]); rohrMuster(b, 'raute', A, [M], 2.1); } const b = seg([[13.5, 41, 5.4], [14, 46, 5.8], [4, 49.5, 5.8], [-6, 48, 5.6], [-10, 44, 5.4]], [-0.1, 0.45]); schuppen(b, -0.1, 0.45); rohrMuster(b.slice(0, Math.floor(b.length * 0.6)), 'raute', A, [M], 2.1); schlangenKopf(X0 - 14 * u, Y0 - 42 * u, 8.6 * u, -0.1, 'python', true);
    } else if (n === 'Rassel' || n === 'Klapperzahn') {
      const g = n === 'Klapperzahn', s1 = g ? 1.12 : 0.8; ringe(s1, 0, A, 1.9, 'raute'); const rx = g ? 21 : 15, ry = g ? 24 : 16; const t = seg([[g ? 18 : 13, 8, 3.2], [rx + 3, ry * 0.6, 2.4], [rx, ry, 1.8]]); rohrMuster(t, 'ring', A, [M], 1.6); for (let i = 0; i < (g ? 6 : 3); i++) st(ell(X0 + (rx - i * 0.5) * u, Y0 - (ry + 2 + i * 2.8) * u, (2.9 - i * 0.28) * u, 1.7 * u), GO, { flat: i % 2 ? 2 : 0 }); if (fein) for (const d of [-1, 1]) for (let i = 1; i <= (g ? 2 : 1); i++) st(bez(X0 + (rx + d * (3 + i * 3)) * u, Y0 - (ry + 14) * u, X0 + (rx + d * (5 + i * 3)) * u, Y0 - (ry + 9) * u, X0 + (rx + d * (3 + i * 3)) * u, Y0 - (ry + 4) * u, 0.5 * u, 0.5 * u), X, { under: true, flat: 1 });
      const b = g ? seg([[8, 14, 5.2], [14, 22, 5], [8, 31, 4.8], [-1, 32, 4.6]], [-0.3, 0.35]) : seg([[6, 12, 4], [9, 18, 3.8], [4, 23, 3.7], [1, 24, 3.6]], [-0.3, 0.35]); schuppen(b, -0.3, 0.35); if (g) schlangenKopf(X0 - 6 * u, Y0 - 33 * u, 8.4 * u, 0.08, 'viper', true, true); else schlangenKopf(X0 - 2 * u, Y0 - 24.5 * u, 6.4 * u, 0, 'viper', true); if (g) for (const [a1, b1] of [[-0.1, -0.7], [0.3, -0.65]]) { const h = [head.x + a1 * head.rx, head.y + b1 * head.rx]; st(poly([h[0] - 1.5 * u, h[1] + 1 * u, h[0] + 1.6 * u, h[1] + 1 * u, h[0] + 2 * u, h[1] - 4 * u]), A); }
    } else if (n === 'Züngel') {
      ringe(0.74, 0, A, 1.7, 'fleck'); const hx = X0 - 3 * u, hy = Y0 - 27 * u; st(cat(bez(X0 + 5 * u, Y0 - 12 * u, X0 + 3 * u, Y0 - 17 * u, X0 + 1 * u, Y0 - 21 * u, 4 * u, 4 * u), poly([X0 + 2 * u, Y0 - 13 * u, X0 - 7 * u, Y0 - 20 * u, X0 - 7.5 * u, Y0 - 26 * u, X0 - 2 * u, Y0 - 31 * u, X0 + 6 * u, Y0 - 31 * u, X0 + 10 * u, Y0 - 25 * u, X0 + 8 * u, Y0 - 18 * u])), M); if (!B) { st(bez(X0 + 3 * u, Y0 - 12 * u, X0 + 0 * u, Y0 - 18 * u, X0 + 0 * u, Y0 - 25 * u, 2.6 * u, 3 * u), L, { over: [M], sep: false }); if (fein) for (let i = 0; i < 5; i++) st(lineC(X0 - 3 * u, Y0 - (13 + i * 2.6) * u, X0 + 5 * u, Y0 - (13 + i * 2.6) * u, 0), L, { over: [L], sep: false, flat: 2 }); } for (const x of [-4.6, 6.6]) st(ell(X0 + x * u, Y0 - 24.5 * u, 1.4 * u, 1.9 * u), X, { over: [M, L], sep: false, flat: 0 }); schlangenKopf(hx, hy - 3 * u, 6.2 * u, 0.12, 'natter', true);
    } else if (n === 'Bleicholm') {
      const b = seg([[27, 15, 0.8], [22, 21, 2.4], [15, 16, 4], [6, 14, 5], [-3, 20, 5], [-10, 24, 4.8]]); st(poly([X0 + 14 * u, Y0 - 20 * u, X0 + 22 * u, Y0 - 30 * u, X0 + 31 * u, Y0 - 22 * u, X0 + 28 * u, Y0 - 10 * u, X0 + 20 * u, Y0 - 12 * u]), L, { under: true, flat: 0 }); if (!B) st(rohr(b, 0.5, -0.1, 0.4), L, { over: [M], sep: false }); if (fein) rohrMuster(b, 'ring', M, [], 9); const bein = (x, y, d) => { st(bez(X0 + x * u, Y0 - y * u, X0 + (x + d * 2) * u, Y0 - (y - 5) * u, X0 + (x + d * 4 - 2) * u, Y0 - (y - 7.5) * u, 1.5 * u, 1.1 * u), M); for (const z of [-1.6, 0, 1.6]) st(lineC(X0 + (x + d * 4 - 2) * u, Y0 - (y - 7.5) * u, X0 + (x + d * 4 - 3 + z) * u, Y0 - (y - 10.5) * u, 0.5 * u), M); }; bein(10, 12, 1); bein(-5, 18, -1);
      for (const [a, l1] of [[-0.95, 11], [-0.45, 13], [0.1, 11]]) { const p0 = [X0 - 10 * u, Y0 - 26 * u], ex = p0[0] + Math.cos(a) * l1 * u, ey = p0[1] + Math.sin(a) * l1 * u; st(lineC(...p0, ex, ey, 1 * u), PK, { flat: 2 }); if (fein) for (let i = 2; i < 6; i++) for (const d of [-1, 1]) { const x = p0[0] + (ex - p0[0]) * i / 5, y = p0[1] + (ey - p0[1]) * i / 5; st(lineC(x, y, x + Math.cos(a + d * 1.1) * 3 * u, y + Math.sin(a + d * 1.1) * 3 * u, 0.5 * u), PK, { flat: 0 }); } } auge = 'sleepy'; const k = kopfWerk(X0 - 16 * u, Y0 - 25 * u, 7 * u, 0.05, 'ernst'); k.st(cat(k.e(0.1, 0, 0.95, 0.72), k.pg(-0.2, -0.6, -1.35, -0.1, -1.4, 0.4, -0.1, 0.65)), M); if (k.det) k.st(k.bz(-1.3, 0.3, -0.7, 0.55, -0.1, 0.3, 0.02, 0.02), BK, { sep: false, flat: 1 }); k.gesicht(-0.45, -0.12, 0.4, 0.9); face.single = true; if (B) auge2 = { x: face.x, y: face.y, hr: face.hr * 0.9 }; if (fein) for (const [x, y, r] of [[-25, 38, 1.6], [-20, 43, 2.2], [6, 32, 1.4]]) st(star(X0 + x * u, Y0 - y * u, r * 1.5 * u, r * 0.6 * u, 4, 0), X, { flat: 1 });
    } else if (n === 'Magmawurm') {
      st(ell(X0 + 7 * u, Y0 - 3 * u, 19 * u, 5.4 * u), BK, { flat: 0 }); const b = bahn(pu([[14, 9.5, 9], [14, 15, 9], [9, 25, 8.8], [-1, 33, 8.6], [-9, 33, 8.4]]), 2); st(rohr(b), M); if (fein) { let w = 0; for (let i = 1; i < b.length; i++) { w += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]); if (w < 6 * u) continue; w = 0; const [x, y, r] = b[i], dx = x - b[i - 1][0], dy = y - b[i - 1][1], l = Math.hypot(dx, dy) || 1; st(bez(x - dy / l * r, y + dx / l * r, x + dx / l * r * 0.4, y + dy / l * r * 0.4, x + dy / l * r, y - dx / l * r, 1 * u, 1 * u), E, { over: [M], sep: false, flat: 1 }); st(bez(x - dy / l * r - dx / l * 1.8 * u, y + dx / l * r - dy / l * 1.8 * u, x + dx / l * (r * 0.4 - 1.8 * u), y + dy / l * (r * 0.4 - 1.8 * u), x + dy / l * r - dx / l * 1.8 * u, y - dx / l * r - dy / l * 1.8 * u, 0.4 * u, 0.4 * u), M, { over: [M], sep: false, flat: 3 }); } }
      for (const [x, r] of [[-10, 5], [-1, 4], [9, 5.5], [18, 4.6], [25, 3.6]]) st(poly([X0 + (x - r) * u, Y0, X0 + (x - r * 0.6) * u, Y0 - r * 1.1 * u, X0 + (x + r * 0.4) * u, Y0 - r * 1.35 * u, X0 + (x + r) * u, Y0]), A); if (fein) for (const x of [-6, 4, 14, 22]) st(lineC(X0 + x * u, Y0 - 1 * u, X0 + (x + 2) * u, Y0 - 4 * u, 0.6 * u), E, { flat: 1 });
      const mx = X0 - 15 * u, my = Y0 - 33 * u; st(ell(mx, my, 6 * u, 8.2 * u), A); st(ell(mx - 0.6 * u, my, 4.8 * u, 7 * u), BK, { flat: 1 }); st(ell(mx + 0.4 * u, my + 0.5 * u, 2.6 * u, 4.2 * u), E, { over: [BK], sep: false, flat: 0 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; st(poly([mx - 0.6 * u + Math.cos(a - 0.22) * 4.9 * u, my + Math.sin(a - 0.22) * 7.1 * u, mx - 0.6 * u + Math.cos(a + 0.22) * 4.9 * u, my + Math.sin(a + 0.22) * 7.1 * u, mx + Math.cos(a) * 2.4 * u, my + Math.sin(a) * 3.8 * u]), WH, { flat: 0 }); } face = { x: X0 - 6 * u, y: my - 3 * u, hr: 8 * u, single: true }; if (B) auge2 = { x: face.x, y: face.y, hr: face.hr }; head = { x: mx, y: my, rx: 8 * u, ry: 8 * u }; flame(X0 + 1 * u, Y0 - 40 * u, 8 * u); flame(X0 + 9 * u, Y0 - 33 * u, 7 * u);
    } else if (n === 'Schlüpf' || n === 'Zuckaal') {
      const g = n === 'Zuckaal', v = g ? [[27, 24, 0.8], [24, 14, 2.8], [14, 8, 4.4], [3, 13, 5.2], [2, 24, 5.4], [-8, 31, 5.4], [-14, 29, 5.2]] : [[20, 17, 0.7], [18, 9, 2.2], [9, 6, 3.4], [2, 12, 3.9], [-4, 19, 4]], b0 = bahn(pu(v));
      for (let i = 2; i < b0.length - 6; i += 3) { const [x, y, r] = b0[i], dx = b0[i + 1][0] - x, dy = b0[i + 1][1] - y, l = Math.hypot(dx, dy) || 1, h = (g ? 5 : 3) * u; st(leaf(x + dy / l * r * 0.7, y - dx / l * r * 0.7, Math.atan2(-dx, dy) + 0.5, r + h, 2.2 * u), A, { flat: i % 2 ? 0 : 2 }); } const b = seg(v, [-0.15, 0.45]); rohrMuster(b, 'punkt', X, [M], 1.5);
      if (!g) { st(cat(ell(X0 + 6 * u, Y0 - 1.6 * u, 20 * u, 3.2 * u), ell(X0 + 14 * u, Y0 - 3.4 * u, 8 * u, 3 * u)), HZ); if (fein) for (const [x, y] of [[-9, 7], [22, 9]]) st(ell(X0 + x * u, Y0 - y * u, 1.5 * u, 1.5 * u), HZ); }
      const hx = X0 + (g ? -18 : -7) * u, hy = Y0 - (g ? 29 : 22) * u, R = (g ? 7.8 : 6) * u, k = schlangenKopf(hx, hy, R, g ? -0.05 : 0.05, 'aal', false, g); for (const a of [-0.5, 0.0, 0.5]) st(leaf(...k.q(0.75, 0.1), a, R * (g ? 1.15 : 0.8), R * 0.24), A);
      const blitz = (x, y, d, q) => st(poly([X0 + x * u, Y0 - y * u, X0 + (x + d * 4 * q) * u, Y0 - (y - 5 * q) * u, X0 + (x + d * 1.6 * q) * u, Y0 - (y - 5.4 * q) * u, X0 + (x + d * 5 * q) * u, Y0 - (y - 12 * q) * u, X0 + (x - d * 1 * q) * u, Y0 - (y - 6.6 * q) * u, X0 + (x + d * 1 * q) * u, Y0 - (y - 6 * q) * u, X0 + (x - d * 2 * q) * u, Y0 - (y - 1 * q) * u]), X, { flat: 1 }); if (g) { blitz(13, 34, 1, 1); blitz(-10, 17, -1, 0.9); blitz(-3, 47, -1, 0.8); } else if (fein) blitz(10, 25, 1, 0.55);
    } else if (n === 'Lagunix') {
      const wy = Y0 - 7 * u; const h1 = seg([[25, 8, 3], [22, 17, 4], [16, 8, 4.4]]), h2 = seg([[14, 6, 4.6], [8, 19, 5.4], [0, 6, 5.4]]); for (const h of [h1, h2]) { rohrMuster(h, 'ring', A, [M], 1.7); const [x, y, r] = h[Math.floor(h.length * 0.48)]; for (const d of [-3.4, 0, 3.4]) st(leaf(x + d * u, y - r * 0.6, -1.35 + d * 0.06, 6 * u, 1.9 * u), A, { under: true }); } st(leaf(X0 + 25 * u, Y0 - 9 * u, -0.7, 9 * u, 3 * u), A, { under: true });
      const b = seg([[-5, 4, 5.4], [-4, 16, 5.2], [-10, 26, 4.8], [-9, 33, 4.6], [-13, 37, 4.6]], [-0.4, 0.2]); schuppen(b, -0.4, 0.2); st(cat(ell(X0 + 5 * u, wy + 3.5 * u, 26 * u, 4 * u)), WA, { flat: 0 }); if (fein) for (const [x, y, l1] of [[-16, 2.5, 6], [-2, 4.6, 8], [12, 2.6, 7], [22, 4.4, 4], [2, 1.6, 5]]) st(lineC(X0 + (x - l1 / 2) * u, wy + y * u, X0 + (x + l1 / 2) * u, wy + y * u, 0.5 * u), WH, { over: [WA], sep: false, flat: 0 }); for (const x of [-5, 8, 19]) st(ell(X0 + x * u, wy + 1.2 * u, 7 * u, 1.5 * u), WH, { over: [WA, M], sep: false, flat: 0 });
      const k = schlangenKopf(X0 - 17 * u, Y0 - 38 * u, 7.4 * u, -0.05, 'natter', false); for (const a of [-0.7, -0.25, 0.2]) st(leaf(...k.q(0.6, -0.2), a, 10 * u, 2.3 * u), A);
    } else if (n === 'Mondwyrm') {
      const mond = ell(X0 + 12 * u, Y0 - 47 * u, 11 * u, 11 * u), weg = ell(X0 + 16.5 * u, Y0 - 50 * u, 9.4 * u, 9.4 * u), w0 = new Set(); for (let i = 0; i < weg.length; i += 2) w0.add(weg[i] + ',' + weg[i + 1]); const sichel = []; for (let i = 0; i < mond.length; i += 2) if (!w0.has(mond[i] + ',' + mond[i + 1])) sichel.push(mond[i], mond[i + 1]); st(sichel, GO, { flat: 0 });
      const v = [[29, 36, 0.8], [27, 26, 2.4], [16, 22, 3.8], [18, 11, 4.8], [4, 7, 5.4], [-9, 11, 5.6], [-7, 22, 5.6], [4, 30, 5.4], [0, 40, 5], [-9, 43, 4.8]], b0 = bahn(pu(v)); for (let i = 4; i < b0.length - 4; i += 5) { const [x, y, r] = b0[i], dx = b0[i + 1][0] - x, dy = b0[i + 1][1] - y, l = Math.hypot(dx, dy) || 1; st(leaf(x + dy / l * r * 0.6, y - dx / l * r * 0.6, Math.atan2(-dx, dy) + 0.6, r + 4.5 * u, 2 * u), X, { flat: i % 2 ? 0 : 1 }); } st(leaf(X0 + 29 * u, Y0 - 36 * u, -1.9, 10 * u, 3 * u), X); st(leaf(X0 + 29 * u, Y0 - 36 * u, -1.1, 9 * u, 2.6 * u), X);
      const t = seg(v.slice(0, 6), [-0.1, 0.45]); schuppen(t, -0.1, 0.45); const b = seg(v.slice(5), [-0.3, 0.35]); schuppen(b, -0.3, 0.35); const kralle = (x, y) => { st(bez(X0 + x * u, Y0 - y * u, X0 + (x - 4) * u, Y0 - (y - 2) * u, X0 + (x - 7) * u, Y0 - (y - 5) * u, 2 * u, 1.6 * u), M); for (const a of [2.3, 2.9, 3.5]) st(leaf(X0 + (x - 7) * u, Y0 - (y - 5) * u, a, 4.5 * u, 0.9 * u), WH, { flat: 0 }); }; kralle(-11, 18); kralle(1, 8);
      const hx = X0 - 14 * u, hy = Y0 - 44 * u, R = 8 * u; for (const a of [-1.0, -0.55, -0.1, 0.35, 0.8]) st(leaf(hx + 3 * u, hy, a, 13 * u, 2.8 * u), X, { flat: a === -0.55 || a === 0.35 ? 1 : 0 }); const k = schlangenKopf(hx, hy, R, 0.02, 'natter', false); for (const [x0, o] of [[-0.05, { flat: 2 }], [0.35, undefined]]) { st(k.bz(x0, -0.5, x0 + 0.5, -1.1, x0 + 0.95, -1.75, 0.14, 0.06), WH, o); st(k.bz(x0 + 0.35, -0.95, x0 + 0.3, -1.4, x0 + 0.15, -1.6, 0.09, 0.04), WH, o); } for (const d of [0, 1]) st(bez(...k.q(-1.25, 0.2), hx - (17 - d * 3) * u, hy + (3 + d * 5) * u, hx - (14 - d * 7) * u, hy + (10 + d * 3) * u, 0.7 * u, 0.4 * u), X, { flat: 1 }); if (fein) for (const [x, y] of [[-24, 28], [22, 6], [-20, 5], [25, 52]]) st(star(X0 + x * u, Y0 - y * u, 2.4 * u, 0.9 * u, 6, 0), WH, { under: true, flat: 0 });
    } else {                                              // Gebirgon: aus Steinbloecken, auf dem Ruecken Terrassen
      const block = (x, y, a, b, w, o) => { const v = []; for (const [p, q] of [[-1, -0.7], [-0.75, -1], [0.75, -1], [1, -0.65], [1, 0.7], [0.7, 1], [-0.75, 1], [-1, 0.65]]) v.push(X0 + x * u + (p * a * Math.cos(w) - q * b * Math.sin(w)) * u, Y0 - y * u + (p * a * Math.sin(w) + q * b * Math.cos(w)) * u); st(poly(v), M, o); if (!opt.mini && b > 4) { const z = (p, q) => [X0 + x * u + (p * a * Math.cos(w) - q * b * Math.sin(w)) * u, Y0 - y * u + (p * a * Math.sin(w) + q * b * Math.cos(w)) * u]; st(poly([...z(-0.8, -0.95), ...z(0.8, -0.95), ...z(0.7, -0.6), ...z(-0.7, -0.6)]), BL, { over: [M], sep: false, flat: 0 }); } }; const reihe = (v) => { const b = bahn(pu(v), 1); let w = 1e9; for (let i = 1; i < b.length; i++) { w += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]); const [x, y, r] = b[i]; if (w < r * 1.35) continue; w = 0; block((x - X0) / u, (Y0 - y) / u, r / u * 0.82, r / u, Math.atan2(b[i][1] - b[i - 1][1], b[i][0] - b[i - 1][0]) + ((b[i][0] - b[i - 1][0]) < 0 ? Math.PI : 0)); } };
      reihe([[31, 17, 1.8], [29, 8, 3.4], [21, 12, 5], [6, 14, 6.6], [-12, 12, 7]]); reihe([[24, 6, 6], [10, 6, 7.4], [-6, 6.5, 7.8], [-18, 9, 7.4], [-17, 20, 7], [-6, 26, 6.8], [5, 31, 6.6], [6, 41, 6.4], [-3, 45, 6.2]]); for (const [x, y, h] of [[12, 13.5, 9], [3, 14, 12], [17, 12, 7]]) st(poly([X0 + (x - 3) * u, Y0 - y * u, X0 + (x + 3) * u, Y0 - y * u, X0 + x * u, Y0 - (y + h) * u]), BL); const wf = !B && fein; if (wf) st(bez(X0 - 9 * u, Y0 - 24 * u, X0 - 11 * u, Y0 - 14 * u, X0 - 10 * u, Y0 - 1 * u, 1.3 * u, 2 * u), WA, { sep: false, flat: 0 });
      const k = kopfWerk(X0 - 11 * u, Y0 - 46 * u, 9 * u, 0, 'ernst'); k.st(k.pg(0.3, 0.2, -1.4, 0.55, -1.35, 0.9, 0.2, 0.95), M, { flat: 2 }); k.st(k.pg(-0.95, -0.75, 0.9, -0.85, 1.05, 0.4, 0.4, 0.62, -1.45, 0.5, -1.55, -0.1), M); for (const [x, h] of [[-0.45, 0.6], [0.05, 0.95], [0.55, 0.7]]) k.st(k.pg(x - 0.2, -0.75, x + 0.22, -0.78, x + 0.12, -0.8 - h), X); if (k.det) { k.st(lineC(...k.q(-1.45, 0.52), ...k.q(0.5, 0.6), 0), BK, { sep: false, flat: 1 }); k.st(k.pg(-0.95, -0.42, 0.3, -0.5, 0.25, -0.3, -0.85, -0.26), M, { sep: true, flat: 1 }); P.set(...k.q(-1.3, 0.12), BK, 1); } const p0 = k.q(-0.32, -0.1); face = { x: p0[0], y: p0[1], hr: 9 * u, single: true, noMouth: true }; if (B) auge2 = { x: p0[0], y: p0[1], hr: 9 * u }; auge = 'glow'; head = { x: p0[0], y: p0[1], rx: 9 * u, ry: 8 * u };
    }
  }
  // ---------- Fische ----------
  function fischNeu() {
    if (c.name === 'Haifürst') return haiNeu(); const u = S, n = c.name, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, X0 = cx, Y0 = gy;
    const leib = (pt, prof) => { const b = bahn(pt, 1.2), m = prof.length - 1; b.forEach((q, i) => { const t = i / (b.length - 1) * m, k = Math.min(m - 1, Math.floor(t)); q[2] = (prof[k] + (prof[k + 1] - prof[k]) * (t - k)) * u; }); return b; }, p = (x, y) => [X0 + x * u, Y0 - y * u, 1], auge1 = (x, y, h) => { face = { x: X0 + x * u, y: Y0 - y * u, hr: h * u, single: true, noMouth: true }; if (B) auge2 = { x: face.x, y: face.y, hr: h * u }; };
    const flosse = (x, y, a0, a1, len, k, m, o) => { for (let i = 0; i < k; i++) { const a = a0 + (a1 - a0) * i / Math.max(1, k - 1); st(leaf(X0 + x * u, Y0 - y * u, a, len * (1 - Math.abs(i / Math.max(1, k - 1) - 0.4) * 0.35) * u, 2.1 * u), m || A, o || { flat: i % 2 ? 0 : undefined }); } }, blasen = (v) => { if (fein) for (const [x, y, r] of v) { st(ell(X0 + x * u, Y0 - y * u, r * u, r * u), WA, { flat: 0, under: true }); P.set1(X0 + (x - r * 0.3) * u, Y0 - (y + r * 0.4) * u, WH, 0); } };
    body = { x0: cx - 16 * u, x1: cx + 16 * u, y0: gy - 26 * u, y1: gy - 6 * u }; const L0 = { over: [M], sep: false };
    const schuppen = (b, von, bis) => { if (!fein) return; for (let i = Math.floor(b.length * von); i < b.length * bis; i += 5) { const [x, y, r] = b[i]; for (let j = -1; j <= 1; j++) st(bez(x, y + j * r * 0.5 - 1.6 * u, x + 1.8 * u, y + j * r * 0.5, x, y + j * r * 0.5 + 1.6 * u, 0, 0), M, { over: [M], sep: false, flat: j < 0 ? 1 : 2 }); } };
    if (n === 'Glitsch') {
      const b = leib([p(-12, 15), p(-4, 17), p(6, 15), p(14, 17)], [3, 5.6, 6, 4.4, 1.6]); flosse(14, 17, -0.75, 0.75, 9, 4); flosse(-1, 21, -1.9, -0.9, 7, 3); st(rohr(b), M); st(rohr(b, 0.62, 0, 0.42), L, L0); st(poly([X0 - 9 * u, Y0 - 18 * u, X0 + 9 * u, Y0 - 17.5 * u, X0 + 13 * u, Y0 - 17 * u, X0 + 9 * u, Y0 - 16 * u, X0 - 9 * u, Y0 - 16.4 * u]), X, { over: [M, L], sep: false, flat: 1 }); schuppen(b, 0.4, 0.75); flosse(-3, 13, 1.0, 1.7, 5.5, 2); auge1(-9, 16.5, 7); if (det) st(bez(X0 - 15 * u, Y0 - 13.6 * u, X0 - 13.4 * u, Y0 - 12.4 * u, X0 - 11.6 * u, Y0 - 13 * u, 0.3 * u, 0.3 * u), BK, { sep: false, flat: 1 }); if (fein) for (const [x, y] of [[-3, 27], [9, 25], [2, 31]]) st(star(X0 + x * u, Y0 - y * u, 2.2 * u, 0.8 * u, 4, 0), WH, { flat: 0 }); blasen([[-19, 20, 1.3], [-18, 25, 1.8]]);
    } else if (n === 'Schuppfin') {
      st(ell(X0 + 4 * u, Y0 - 2.6 * u, 24 * u, 3.6 * u), WA, { flat: 0 }); for (const [x, y, a, l1] of [[13, 4, -2.0, 11], [16, 4, -1.5, 13], [20, 4, -1.0, 11], [9, 4, -2.4, 8], [24, 4, -0.6, 8]]) st(leaf(X0 + x * u, Y0 - y * u, a, l1 * u, 2.3 * u), WA, { flat: 0 });
      const b = leib([p(-17, 26), p(-9, 33), p(2, 32), p(11, 23), p(16, 13)], [3.4, 6.6, 7.8, 6.4, 3, 2]); flosse(17, 13, 0.6, 2.3, 11, 5); flosse(4, 36, -1.5, -0.2, 11, 5); st(rohr(b), M); st(rohr(b, 0.6, -0.25, 0.42), L, L0); schuppen(b, 0.3, 0.85); if (fein) rohrMuster(b.slice(Math.floor(b.length * 0.3)), 'punkt', X, [M], 1.0); flosse(-3, 26, 1.3, 2.2, 9, 3); flosse(7, 20, 1.4, 2.3, 7, 3); st(poly([X0 - 23 * u, Y0 - 24 * u, X0 - 14 * u, Y0 - 26 * u, X0 - 17 * u, Y0 - 20.5 * u]), BK, { flat: 1 }); st(poly([X0 - 24.5 * u, Y0 - 26.5 * u, X0 - 14 * u, Y0 - 32 * u, X0 - 12 * u, Y0 - 25 * u, X0 - 23.5 * u, Y0 - 24 * u]), M, { sep: false }); st(poly([X0 - 20 * u, Y0 - 20 * u, X0 - 12 * u, Y0 - 24.5 * u, X0 - 9 * u, Y0 - 21 * u, X0 - 16 * u, Y0 - 18.5 * u]), L); if (fein) st(bez(X0 - 10 * u, Y0 - 34 * u, X0 - 6.5 * u, Y0 - 29 * u, X0 - 9 * u, Y0 - 24 * u, 0.5 * u, 0.5 * u), M, { over: [M, L], sep: false, flat: 3 }); auge1(-14.5, 29, 9); for (const [x, y] of [[-6, 14], [3, 12], [27, 17], [8, 9]]) st(ell(X0 + x * u, Y0 - y * u, 1.2 * u, 1.7 * u), WA, { flat: 0 }); st(ell(X0 + 17 * u, Y0 - 3.6 * u, 8 * u, 1.6 * u), WH, { over: [WA], sep: false, flat: 0 });
    } else if (n === 'Tastfisch' || n === 'Tiefglimm') {
      const g = n === 'Tiefglimm', b = g ? leib([p(-17, 25), p(-7, 29), p(6, 23), p(17, 25), p(25, 32)], [5, 7.4, 6, 4.4, 2.6, 1]) : leib([p(-13, 13), p(-4, 14), p(7, 12), p(17, 15)], [4.4, 6.4, 5.4, 3.4, 1.2]);
      if (g) { flosse(25, 32, -1.6, 0.4, 10, 5); for (let i = 0; i < 7; i++) st(leaf(X0 + (-8 + i * 4.6) * u, Y0 - (33 - Math.sin(i / 6 * 3.14) * -1 - i * 0.7) * u, -1.25 + i * 0.05, (10 - Math.abs(i - 2) * 1.1) * u, 1.8 * u), A, { flat: i % 2 ? 0 : 2 }); } else { flosse(17, 15, -0.8, 0.8, 7, 4); flosse(-2, 19, -1.7, -0.7, 7, 3); }
      st(rohr(b), M); st(rohr(b, 0.55, 0, 0.45), L, L0); if (g) { let w = 0; if (fein) for (let i = 4; i < b.length - 3; i++) { w += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]); if (w < 4.2 * u) continue; w = 0; const [x, y, r] = b[i]; st(ell(x, y + r * 0.2, 1.4 * u, 1.4 * u), X, { over: [M, L], sep: true, flat: 1 }); } } flosse(g ? -4 : -2, g ? 21 : 9, 0.9, 1.9, g ? 9 : 6, 3);
      const hx = g ? -20 : -14, hy = g ? 24 : 13; if (g) { st(poly([X0 - 27 * u, Y0 - 22 * u, X0 - 12 * u, Y0 - 21 * u, X0 - 10 * u, Y0 - 16 * u, X0 - 22 * u, Y0 - 13.5 * u]), M, { flat: 2 }); st(poly([X0 - 26 * u, Y0 - 23.5 * u, X0 - 12 * u, Y0 - 22 * u, X0 - 13 * u, Y0 - 17.5 * u, X0 - 22 * u, Y0 - 16 * u]), BK, { flat: 1 }); for (let i = 0; i < 5; i++) st(poly([X0 + (-25 + i * 2.7) * u, Y0 - 23.6 * u, X0 + (-23 + i * 2.7) * u, Y0 - 23.4 * u, X0 + (-24.2 + i * 2.7) * u, Y0 - (18.8 + (i % 2)) * u]), WH, { flat: 0 }); for (let i = 0; i < 3; i++) st(poly([X0 + (-21 + i * 2.8) * u, Y0 - 16.2 * u, X0 + (-19.2 + i * 2.8) * u, Y0 - 16.6 * u, X0 + (-20.4 + i * 2.8) * u, Y0 - 20.4 * u]), WH, { flat: 0 }); st(bez(X0 - 15 * u, Y0 - 31 * u, X0 - 20 * u, Y0 - 42 * u, X0 - 27 * u, Y0 - 37 * u, 0.8 * u, 0.6 * u), M); st(star(X0 - 27 * u, Y0 - 35.5 * u, 5 * u, 2.4 * u, 8, 0), X, { flat: 0 }); st(ell(X0 - 27 * u, Y0 - 35.5 * u, 2 * u, 2 * u), WH, { sep: false, flat: 0 }); auge1(-15, 27, 9); }
      else { auge = 'sleepy'; auge1(-11.5, 14.5, 7.5); if (det) st(bez(X0 - 17 * u, Y0 - 10.6 * u, X0 - 14.5 * u, Y0 - 9 * u, X0 - 12 * u, Y0 - 10 * u, 0.3 * u, 0.3 * u), BK, { sep: false, flat: 1 }); for (const [x1, y1, x2, y2] of [[-24, 15, -25, 9], [-22, 8, -19, 3], [-23, 20, -28, 18], [-14, 4, -9, 3]]) st(bez(X0 + (hx - 2) * u, Y0 - (hy - 2) * u, X0 + x1 * u, Y0 - y1 * u, X0 + x2 * u, Y0 - y2 * u, 0.7 * u, 0.4 * u), X, { flat: 2 }); if (fein) for (const i of [1, 2]) st(bez(X0 - (24 + i * 3) * u, Y0 - 19 * u, X0 - (26 + i * 3) * u, Y0 - 13 * u, X0 - (24 + i * 3) * u, Y0 - 7 * u, 0.4 * u, 0.4 * u), WA, { under: true, flat: 0 }); } blasen(g ? [[-6, 43, 1.6], [0, 47, 2.2]] : [[-8, 26, 1.4]]);
    } else {
      const g = n === 'Tiefenlock', z = g ? 1.12 : 0.72, q = (x, y) => [X0 + x * z * u, Y0 - (4 + y * z) * u]; for (const a of [-0.6, -0.2, 0.2, 0.6]) st(leaf(...q(17, 18), a, 13 * z * u, 3 * z * u), A); for (let i = 0; i < 4; i++) st(leaf(...q(2 + i * 4, 32 - i * 2), -1.1 + i * 0.12, (9 - i) * z * u, 2.2 * z * u), A);
      st(cat(ell(...q(1, 19), 17 * z * u, 15 * z * u), poly([...q(10, 27), ...q(22, 20), ...q(22, 15), ...q(10, 9)])), M); st(ell(...q(1, 11), 13 * z * u, 7 * z * u), L, L0); if (fein) { const rr = mulberry(5); for (let i = 0; i < (g ? 9 : 4); i++) st(ell(...q(-2 + rr() * 17, 14 + rr() * 16), (0.8 + rr()) * z * u, (0.7 + rr() * 0.8) * z * u), M, { over: [M], sep: false, flat: 2 }); }
      st(poly([...q(-19, 19), ...q(-14, 9), ...q(-4, 5), ...q(5, 9), ...q(7, 15), ...q(-3, 19.5)]), M, { flat: 2 }); st(poly([...q(-17, 20), ...q(-13, 11.5), ...q(-4, 8), ...q(3, 11), ...q(5, 16.5), ...q(-4, 21)]), BK, { flat: 1 }); st(ell(...q(-3, 11.4), 5.4 * z * u, 2 * z * u), PK, { over: [BK], sep: false, flat: 2 }); for (let i = 0; i < 6; i++) { const x = -15 + i * 3.6; st(poly([...q(x - 1.1, 20.6 - Math.abs(i - 3) * 0.2), ...q(x + 1.1, 20.8 - Math.abs(i - 3) * 0.2), ...q(x + 0.2, 14.6 + (i % 2) * 2)]), WH, { flat: 0 }); } for (let i = 0; i < 5; i++) { const x = -13 + i * 3.7, y = 11 - Math.sin(i / 4 * 3.14) * 3; st(poly([...q(x - 1.1, y), ...q(x + 1.1, y), ...q(x, y + 5.6 - (i % 2) * 1.6)]), WH, { flat: 0 }); }
      st(bez(...q(-3, 32), ...q(-10, 47), ...q(-22, 38), 1.2 * z * u, 0.8 * z * u), M); st(star(...q(-22, 35), 6 * z * u, 3 * z * u, 8, 0.2), GO, { flat: 0 }); st(ell(...q(-22, 35), 2.6 * z * u, 2.6 * z * u), WH, { sep: false, flat: 0 }); if (!g) for (const a of [0.9, 1.4]) st(leaf(...q(7, 10), a, 7 * z * u, 2 * z * u), A); else for (const a of [0.5, 0.9, 1.3]) st(leaf(...q(8, 13), a, 11 * z * u, 2.6 * z * u), A); const e0 = q(-7, 25); face = { x: e0[0], y: e0[1], hr: 11 * z * u, single: true, noMouth: true }; if (B) auge2 = { x: e0[0], y: e0[1], hr: 11 * z * u }; blasen([[14, 42, 1.6], [19, 47, 1.2]]);
    }
    head = { x: face.x, y: face.y, rx: 8 * u, ry: 8 * u };
  }
  // ---------- Krebse und Skorpione ----------
  function krebsNeu() {
    const u = S, n = c.name, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, X0 = cx, Y0 = gy, q3 = reif === 0 ? 0 : reif < 0.99 ? 1 : 2, pu = (x, y) => [X0 + x * u, Y0 - y * u];
    // Schere mit zwei Backen; a: Richtung, k: Groesse, auf: Oeffnung
    const schere = (x, y, a, k, auf, m, o) => { const t = (p, q) => [X0 + x * u + (Math.cos(a) * p - Math.sin(a) * q) * k * u, Y0 - y * u + (Math.sin(a) * p + Math.cos(a) * q) * k * u], pg = (...v) => { const w = []; for (let i = 0; i < v.length; i += 2) w.push(...t(v[i], v[i + 1])); return poly(w); }; st(cat(ell(...t(0, 0), 4.4 * k * u, 3.8 * k * u)), m, o); st(pg(1.5, -3.6, 6, -4.6 - auf, 11, -2.4 - auf, 12.6, 1 - auf * 0.6, 8.6, -0.8 - auf * 0.6, 3, 0.6), m, o); st(pg(1.5, 3.6, 5.6, 4.4 + auf * 0.7, 9.6, 2.8 + auf * 0.6, 10.6, 0.6 + auf * 0.4, 7.4, 1.2 + auf * 0.3, 3, 0), m, o); if (fein) for (const p of [5.2, 7.6]) st(ell(...t(p, -0.9 - auf * 0.7), 0.8 * k * u, 0.8 * k * u), WH, { sep: false, flat: 0 }); };
    const glied = (v, r0, r1, m, o) => { for (let i = 0; i < v.length - 1; i++) st(lineC(...pu(...v[i]), ...pu(...v[i + 1]), (r0 + (r1 - r0) * i / (v.length - 1)) * u), m, o); };
    const stiele = (x, y, ab, h, r) => { for (const d of [-1, 1]) { st(lineC(...pu(x + d * ab * 0.7, y - h), ...pu(x + d * ab, y), 1.1 * u), M); st(ell(...pu(x + d * ab, y), r * u, r * u), M); } face = { x: X0 + x * u, y: Y0 - y * u, hr: r * 3.7 * u, ex: ab / (r * 3.7), noMouth: true, big: 1 }; head = { x: face.x, y: face.y, rx: r * 2 * u, ry: r * 2 * u }; };
    const mund = (x, y, w) => kopfWerk(X0 + x * u, Y0 - y * u, w * u, 0, q3 === 0 ? 'froh' : BLICK[n] === 'freundlich' ? 'froh' : q3 === 1 ? 'frech' : 'wild').maul(0, 0, 0.9);
    body = { x0: cx - 14 * u, x1: cx + 14 * u, y0: gy - 20 * u, y1: gy - 4 * u };
    if (n === 'Zwack' || n === 'Kneifzang') {
      const g = n === 'Kneifzang', by = g ? 21 : 10, z = g ? 1.1 : 0.86; if (g) { st(poly([X0 - 20 * u, Y0, X0 - 18 * u, Y0 - 8 * u, X0 - 9 * u, Y0 - 12 * u, X0 + 8 * u, Y0 - 13 * u, X0 + 18 * u, Y0 - 8 * u, X0 + 21 * u, Y0]), WH); if (fein) for (const v of [[-12, 9, -14, 2], [3, 8, 6, 1], [14, 7, 12, 3]]) st(lineC(...pu(v[0], v[1]), ...pu(v[2], v[3]), 0.4 * u), WH, { over: [WH], sep: false, flat: 3 }); st(cat(ell(...pu(-7, 11), 9 * u, 3 * u), ell(...pu(9, 10.5), 8 * u, 3 * u), ell(...pu(-15, 7), 4 * u, 2.6 * u)), BL); }
      const fu = g ? 9 : 0; for (const [d, o] of [[1, { flat: 2 }], [-1, undefined]]) for (let i = 0; i < 3; i++) glied([[d * 8 * z, by - 1], [d * (14 + i * 2.4) * z, by + 4 - i * 2.5], [d * (17 + i * 3) * z, fu + i * 0.6]], 1.5 * z, 0.8, A, o);
      glied([[9 * z, by + 2], [16 * z, by + 8], [15 * z, by + (g ? 13 : 12)]], 1.8 * z, 1.7 * z, M, { flat: 2 }); schere(15 * z, by + (g ? 15 : 13), -1.3, g ? 0.85 : 0.62, 1.4, A, { flat: 2 }); st(cat(ell(...pu(0, by), 13 * z * u, 8 * z * u), poly([...pu(-13 * z, by + 2), ...pu(-15 * z, by + 6 * z), ...pu(-8 * z, by + 6.4 * z), ...pu(8 * z, by + 6.4 * z), ...pu(15 * z, by + 6 * z), ...pu(13 * z, by + 2)])), M); if (!B) st(ell(...pu(0, by - 4.6 * z), 10 * z * u, 3.4 * z * u), L, { over: [M], sep: false }); if (fein) for (const [x, y] of [[-6, 4], [0, 5.4], [6, 4]]) st(ell(...pu(x * z, by + y * z), 1.2 * u, 0.9 * u), A, { over: [M], sep: false, flat: 0 });
      mund(-1, by - 0.6, 3); stiele(-1, by + 10 * z, 4.6 * z, 5 * z, 2.9 * z); glied([[-9 * z, by + 1], [-17 * z, by + 5], [-17 * z, by + 10]], 2 * z, 2 * z, M); schere(-17 * z, by + (g ? 14 : 12), -1.85, g ? 1.35 : 0.8, g ? 2.2 : 1.6, A);
    } else if (n === 'Riffknack') {
      // Einsiedler: das Haus ist ein ganzes Riff
      for (const [x, y, r] of [[10, 17, 15], [17, 27, 10.5], [20, 36, 7], [21, 43, 4.2]]) st(ell(...pu(x, y), r * u, r * 0.86 * u), SA); if (fein) { for (const [x, y, r] of [[10, 17, 11], [17, 27, 7.4], [20, 36, 4.6]]) st(bez(X0 + (x - r) * u, Y0 - (y - 2) * u, X0 + x * u, Y0 - (y - r * 0.9) * u, X0 + (x + r) * u, Y0 - (y - 1) * u, 0.6 * u, 0.5 * u), SA, { over: [SA], sep: false, flat: 5 }); } const koralle = (x, y, h, m, a0) => { st(bez(...pu(x, y), ...pu(x + a0 * 2, y + h * 0.5), ...pu(x + a0 * 3, y + h), 1.7 * u, 1.1 * u), m); st(bez(...pu(x + a0 * 1.4, y + h * 0.4), ...pu(x + a0 * 5, y + h * 0.5), ...pu(x + a0 * 6, y + h * 0.85), 1.3 * u, 0.9 * u), m); st(bez(...pu(x + a0 * 1.8, y + h * 0.55), ...pu(x - a0 * 2.5, y + h * 0.65), ...pu(x - a0 * 3, y + h * 0.95), 1.2 * u, 0.9 * u), m); }; koralle(3, 28, 12, PK, -0.8); koralle(27, 30, 11, PK, 0.9); for (const [x, y, a] of [[22, 12, -0.6], [24, 10, -0.1], [-1, 26, -2.2]]) st(leaf(...pu(x, y), a, 9 * u, 1.9 * u), BL); for (const [x, y] of [[14, 9], [9, 24]]) st(star(...pu(x, y), 3 * u, 1.3 * u, 5, 0.3), GO, { over: [SA], flat: 0 });
      for (let i = 0; i < 3; i++) glied([[-4 + i * 4, 8], [-1 + i * 7, 11 - i], [2 + i * 8.5, 0.8]], 2.1, 1.1, M, i ? { flat: 2 } : undefined); for (let i = 0; i < 2; i++) glied([[-9, 8], [-17 - i * 3, 9], [-19 - i * 4, 0.8]], 2, 1.1, A); glied([[-10, 14], [-19, 21], [-24, 21]], 2.2, 2.1, M, { flat: 2 }); schere(-25, 21, 3.0, 0.95, 1.4, M, { flat: 2 }); st(cat(ell(...pu(-8, 13), 10.5 * u, 9 * u)), M); if (!B) st(ell(...pu(-9.5, 9.5), 7.6 * u, 4.6 * u), L, { over: [M], sep: false }); mund(-11, 11.5, 3.4); for (const a of [2.5, 3.3]) st(bez(...pu(-12, 19), ...pu(-20, 27 + (a > 3 ? 5 : 0)), ...pu(-24, 33 + (a > 3 ? 7 : 0)), 0.5 * u, 0.3 * u), X, { flat: 1 }); stiele(-10, 23.5, 4.4, 5, 3); glied([[-15, 11], [-22, 13], [-23, 9]], 2.7, 2.6, M); schere(-24, 9, 2.75, 1.6, 1.8, M);
    } else if (n === 'Dunkelkrab') {
      for (const d of [1, -1]) for (let i = 0; i < 3; i++) glied([[d * 6, 7], [d * (12 + i * 2.6), 11 - i * 2], [d * (13.5 + i * 3.4), 0.6]], 1.2, 0.7, A, d > 0 ? { flat: 2 } : undefined); glied([[8, 6], [12, 5]], 1.6, 1.5, M, { flat: 2 }); schere(14, 5, 0.2, 0.55, 1, A, { flat: 2 }); st(ell(...pu(0, 7.5), 10.5 * u, 6 * u), M); stiele(-1, 11.5, 4, 3, 2.9); mund(-1, 5.6, 2.6); st(poly([...pu(-14, 14), ...pu(-11, 20), ...pu(-3, 24), ...pu(8, 22.5), ...pu(14, 16.5), ...pu(12, 13.6), ...pu(-3, 15.4)]), WH, { flat: 2 }); if (fein) { st(ell(...pu(-4, 21), 5 * u, 1.8 * u), BL); st(lineC(...pu(5, 21), ...pu(3, 16), 0), WH, { over: [WH], sep: false, flat: 3 }); } glied([[-8, 6], [-13, 5]], 1.7, 1.6, M); schere(-15, 5, 2.95, 0.66, 1.5, A);
    } else if (n === 'Grottzang') {
      for (const d of [1, -1]) for (let i = 0; i < 3; i++) glied([[d * 10, 14], [d * (19 + i * 3.4), 24 - i * 5.5], [d * (22 + i * 4), 0.8]], 2.4, 1.2, A, d > 0 ? { flat: 2 } : undefined); glied([[11, 14], [20, 15], [21, 10]], 3, 2.8, M, { flat: 2 }); schere(21, 8, 1.2, 1.2, 1.4, A, { flat: 2 }); st(cat(ell(...pu(0, 14), 16 * u, 10 * u)), M); st(poly([...pu(-18, 17), ...pu(-13, 27), ...pu(-3, 31), ...pu(9, 29.5), ...pu(17, 22), ...pu(18, 16), ...pu(0, 18.5)]), WH, { flat: 2 }); if (fein) for (const v of [[-10, 26, -7, 18.6], [1, 30, 1, 19], [11, 27, 9, 18.6]]) st(lineC(...pu(v[0], v[1]), ...pu(v[2], v[3]), 0.4 * u), WH, { over: [WH], sep: false, flat: 3 }); for (const [x, y, h] of [[-9, 27, 8], [-3, 30, 11], [5, 30, 9], [12, 26, 7]]) st(poly([...pu(x - 2.2, y), ...pu(x + 2.4, y), ...pu(x + 0.8, y + h)]), X); if (!B) st(ell(...pu(-1, 8.6), 11 * u, 4 * u), L, { over: [M], sep: false }); mund(-1, 9.6, 3.6); stiele(-1, 17, 5.4, 3, 3.3); glied([[-12, 13], [-21, 12], [-22, 7]], 3.2, 3, M); schere(-23, 6, 2.7, 1.7, 2, A);
    } else {
      const g = n === 'Dünenstich'; if (!g) {
        for (const [x, y, r] of [[13, 7, 3.2], [16, 12, 2.9], [16, 17.5, 2.6], [12.5, 21.5, 2.3]]) st(ell(...pu(x, y), r * u, r * 0.95 * u), M); st(poly([...pu(13, 24), ...pu(10, 20.6), ...pu(5.5, 21.6)]), X, { flat: 0 }); st(ell(...pu(1, 7), 11 * u, 6.4 * u), M); stiele(-3, 14.4, 3.8, 3.4, 2.9); mund(-3, 8, 2.6); st(cat(ell(...pu(1, 1.6), 20 * u, 3.4 * u), ell(...pu(8, 4), 8 * u, 2.6 * u)), SA); if (fein) for (const [x, y] of [[-14, 2], [-4, 1.4], [6, 3], [14, 1.8]]) st(lineC(...pu(x - 2, y), ...pu(x + 2, y + 0.4), 0), SA, { over: [SA], sep: false, flat: 2 }); schere(-14, 7, 2.6, 0.66, 1.5, A); schere(-7, 5.4, 2.0, 0.5, 1.2, A, { flat: 2 });
      } else {
        const v = [[14, 12, 5.2], [21, 17, 4.8], [24, 25, 4.4], [22, 33, 4], [15, 39, 3.7], [7, 40, 3.4]]; for (const [x, y, r] of v) st(ell(...pu(x, y), r * u, r * 0.94 * u), M); if (fein) for (const [x, y, r] of v) st(ell(...pu(x - r * 0.2, y - r * 0.4), r * 0.5 * u, r * 0.3 * u), L, { over: [M], sep: false, flat: 0 }); st(ell(...pu(1, 38), 4 * u, 3.6 * u), A); st(bez(...pu(-1, 38), ...pu(-7, 38), ...pu(-9, 31), 1.9 * u, 0.4 * u), X); st(ell(...pu(-9, 28), 1 * u, 1.4 * u), X, { flat: 1 });
        for (const [i, o] of [[0, 1], [1, 1], [2, 1], [3, 1]]) glied([[4 + i * 3, 10], [6 + i * 6, 15 - i * 2], [9 + i * 7, 0.8]], 1.9, 0.9, A, { flat: 2 }); for (let i = 0; i < 4; i++) glied([[-6 + i * 4, 8], [-7 + i * 6, 12.5 - i], [-8 + i * 7, 0.8]], 2, 0.9, A); glied([[-7, 12], [-13, 19], [-19, 21]], 2.4, 2.3, M, { flat: 2 }); schere(-21, 22, 3.3, 1.15, 1.6, A, { flat: 2 });
        for (const [x, y, r] of [[11, 11, 6.4], [5, 11, 7.4], [-1.5, 11, 8]]) st(ell(...pu(x, y), r * u, r * 0.86 * u), M); st(ell(...pu(-9, 11), 8.6 * u, 7.4 * u), M); if (!B) st(ell(...pu(-10, 7), 6 * u, 3 * u), L, { over: [M], sep: false }); if (fein) for (const x of [-9, -1, 6, 12]) st(ell(...pu(x, 16.4), 2 * u, 1 * u), A, { over: [M], sep: false, flat: 0 }); for (const x of [-15, -12.4]) st(poly([...pu(x - 1.2, 7), ...pu(x + 1.2, 7), ...pu(x - 0.3, 3)]), WH, { flat: 0 }); glied([[-13, 9], [-21, 9], [-24, 5]], 2.7, 2.6, M); schere(-25, 6, 3.0, 1.55, 2, A); face = { x: X0 - 11 * u, y: Y0 - 13 * u, hr: 9 * u, ex: 0.36, noMouth: true, big: 0.9 }; head = { x: face.x, y: face.y, rx: 8 * u, ry: 7 * u }; st(ell(...pu(3, 0.6), 27 * u, 1.6 * u), SA, { under: true });
      }
    }
    if (B) face = null;
  }
  // ---------- Insekten und Spinnen ----------
  // ---------- Einzelstuecke: jedes Wesen nach seinem Text in der Chronik ----------
  function eigenNeu() {
    const u = S, n = c.name, st = (p, m, o) => { if (B && m === L && o && o.over && !o.keepSh) return; P.stamp(p, m, o); }, fein = !opt.mini, det = fein && !B, pu = (x, y) => [cx + x * u, gy - y * u], q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, el = (x, y, a, b, m, o) => st(ell(...pu(x, y), a * u, (b === undefined ? a : b) * u), m || M, o), li = (x0, y0, x1, y1, r, m, o) => st(lineC(...pu(x0, y0), ...pu(x1, y1), r * u), m || M, o), bo = (x0, y0, x1, y1, x2, y2, r0, r1, m, o) => st(bez(...pu(x0, y0), ...pu(x1, y1), ...pu(x2, y2), r0 * u, r1 * u), m || M, o), blatt = (x, y, a, l, w, m, o) => st(leaf(...pu(x, y), a, l * u, w * u), m || BL, o), vi = (v, m, o) => { const w = []; for (let i = 0; i < v.length; i += 2) w.push(...pu(v[i], v[i + 1])); st(poly(w), m || M, o); };
    body = { x0: cx - 12 * u, x1: cx + 12 * u, y0: gy - 24 * u, y1: gy - 4 * u };
    const FERN = { flat: 2 }, auf = (...m) => ({ over: m, sep: false }), hell = (...m) => ({ over: m, sep: false, flat: 0 }), laune = q3 === 0 || BLICK[n] === 'freundlich' ? 'froh' : q3 === 1 ? 'frech' : BLICK[n] === 'stolz' ? 'ernst' : 'wild', UP = -Math.PI / 2;
    const ges = (x, y, r, o) => { o = o || {}; if (!B && !o.stumm) kopfWerk(...pu(x, y), r * u, 0, o.laune || laune).maul(0, o.my === undefined ? 0.42 : o.my, o.mw || 0.24); const p = pu(x, y + r * 0.08); face = { x: p[0], y: p[1], hr: r * 1.05 * u, ex: o.ex || 0.44, noMouth: true, big: o.big || 1.1, zu: o.zu }; if (det && q3 === 0 && !o.blass) for (const d of [-1, 1]) st(ell(...pu(x + d * r * 0.78, y - r * 0.28), r * 0.17 * u, r * 0.1 * u), PK, { over: [M, L, A, WH, HZ, BL, SA, WA], sep: false, flat: 0 }); };
    const adern = (x, y, a, l, m) => { if (fein) st(lineC(...pu(x, y), pu(x, y)[0] + Math.cos(a) * l * 0.85 * u, pu(x, y)[1] + Math.sin(a) * l * 0.85 * u, 0), m || BL, { over: [m || BL], sep: false, flat: 2 }); }, bla = (x, y, a, l, w, m, o) => { blatt(x, y, a, l, w, m, o); if (!o || o.flat === undefined) adern(x, y, a, l, m); };
    const bluete = (x, y, r, z, m, mi, dreh, o) => { for (let i = 0; i < z; i++) { const a = i * Math.PI * 2 / z + (dreh || 0); st(leaf(...pu(x, y), a, r * u, r * 0.34 * u), m || A, o); } el(x, y, r * 0.3, r * 0.3, mi || GO, { flat: 0 }); };
    const fuesse = (x, w, m, y) => { for (const d of [-1, 1]) el(x + d * w, y || 1.7, w * 0.62, 1.8, m || A); }, punkte = (v, m, ...ueber) => { if (fein) for (const [x, y, r] of v) el(x, y, r, r * 0.85, m, hell(...(ueber.length ? ueber : [M]))); }, bogen = (x, y, r, a0, a1, m, z, o) => { if (fein) for (let i = 0; i <= (z || 14); i++) { const a = a0 + (a1 - a0) * i / (z || 14); st(ell(pu(x, y)[0] + Math.cos(a) * r * u, pu(x, y)[1] + Math.sin(a) * r * u, 0.6 * u, 0.6 * u), m, Object.assign({ sep: false, flat: 2 }, o)); } };
    const glanz = (x, y, a, b) => { if (fein) el(x, y, a, b, WH, { over: [M, X, A, WA], sep: false, flat: 0 }); }, funke = (x, y, r, m) => { if (fein) vi([x, y + r, x + r * 0.25, y + r * 0.25, x + r, y, x + r * 0.25, y - r * 0.25, x, y - r, x - r * 0.25, y - r * 0.25, x - r, y, x - r * 0.25, y + r * 0.25], m || X, { flat: 0 }); }, hutPilz = (x, y, rx, ry, m, spitz) => { const e = [], p = pu(x, y); for (let j = 0; j <= ry * u; j++) { const t = j / (ry * u), w = rx * u * Math.pow(Math.max(0, 1 - Math.pow(t, spitz || 2.2)), 0.5); for (let i = -Math.round(w); i <= w; i++) e.push(p[0] + i, p[1] - j); } st(e, m || M); st(ell(p[0], p[1], rx * u, ry * 0.2 * u), m || M, { cx: p[0], cy: p[1] - ry * 0.5 * u, rx: rx * u, ry: ry * u, sep: false }); };
    const tropf = (x, y, r, h, neig, m, o) => { const p = pu(x, y), v = []; for (let j = -r; j <= h; j += 0.5 / u) { const t = j / h, w = j < r * 0.45 ? Math.sqrt(Math.max(0, r * r - j * j)) : Math.max(0.5, r * 0.893 * Math.pow(Math.max(0, 1 - (j - r * 0.45) / (h - r * 0.45)), 1.15)), dx = j > 0 ? neig * t * t : 0; for (let i = Math.ceil((dx - w) * u); i <= (dx + w) * u; i++) v.push(p[0] + i, p[1] - j * u); } st(v, m || M, Object.assign({ cx: p[0], cy: p[1] - r * 0.2 * u, rx: r * u, ry: r * 1.3 * u }, o)); };
    const flameForm = (x, y, w, h) => { const p = pu(x, y), v = []; for (let j = -w * 0.8; j <= h - w * 0.5; j += 0.5 / u) { const t = Math.max(0, j) / (h - w * 0.5), b = j < 0 ? Math.sqrt(Math.max(0, w * w - j * j * 1.5)) : w * Math.pow(1 - t, 0.72), dx = Math.sin(t * 3.4) * w * 0.34 * (1 - t * 0.2); for (let i = Math.ceil((dx - b) * u); i <= (dx + b) * u; i++) v.push(p[0] + i, p[1] - j * u); } return v; };
    const flammeF = (x, y, w, h, m) => st(flameForm(x, y, w, h), m || M, { cx: pu(x, y)[0], cy: pu(x, y)[1] - w * 0.2 * u, rx: w * 1.05 * u, ry: w * 1.6 * u });
    const augen = (x, y, d, r, zu) => { const p = pu(x, y); face = { x: p[0], y: p[1], hr: r * 1.75 * u, ex: d / (r * 1.75), noMouth: true, big: 1.15, zu }; };
    const funkeAuf = (x, y, r) => { vi([x, y + r, x + r * 0.3, y + r * 0.3, x + r, y, x + r * 0.3, y - r * 0.3, x, y - r, x - r * 0.3, y - r * 0.3, x - r, y, x - r * 0.3, y + r * 0.3], X, hell(M)); };
    const beinV = (x, h, m) => { li(x, h, x, 1.6, 0.8, m || GO); if (fein) for (const z of [-2.6, -1, 1.2]) li(x, 1.6, x + z * 1.1 - 0.8, 0.6, 0.6, m || GO); }, schnabel = (x, y, l, h, m, auf0) => { vi([x, y + h, x - l, y, x, y - h * 0.4], m); if (auf0) vi([x, y - h * 0.3, x - l * 0.75, y - h * 0.9, x, y - h * 1.3], m, FERN); };
    const auge1 = (x, y, r, big, zu) => { const p = pu(x, y); face = { x: p[0], y: p[1], hr: r * u, single: true, noMouth: true, big, zu }; head = { x: p[0], y: p[1], rx: r * u, ry: r * u }; };
    const noten = (v) => { if (fein) for (const [x, y] of v) { el(x, y, 1.7, 1.4, BK, { flat: 1 }); li(x + 1.5, y, x + 1.5, y + 5.4, 0.4, BK, { flat: 1 }); li(x + 1.5, y + 5.4, x + 3.6, y + 4, 0.4, BK, { flat: 1 }); } };
    const W = {
      // ----- Pflanzen -----
      Knospel() { bla(9, 7, -0.35, 15, 4.6, BL, FERN); bla(-8, 5, Math.PI + 0.3, 11, 4, BL, FERN); fuesse(0, 5.4, A); el(0, 12.5, 12.4, 11.4); el(-1, 8, 8.6, 6.6, L, auf(M)); bla(-9.5, 13, 2.35, 8.5, 3); bla(10, 13, 0.7, 8.5, 3); for (const [a, l] of [[UP - 0.95, 11], [UP + 0.95, 11]]) bla(0, 21.5, a, l, 4.2); el(0, 26, 5.2, 6.2, PK); st(leaf(...pu(-1.6, 21), UP - 0.12, 13 * u, 3.4 * u), PK, { flat: 0 }); st(leaf(...pu(2.2, 21), UP + 0.22, 11.5 * u, 2.8 * u), PK, { flat: 2 }); if (det) el(-1, 9.2, 1.7, 1.4, PK, { flat: 0, sep: false }); ges(-1, 13.6, 10.4, { big: 1.2, my: 0.55 }); },
      Kerno() { fuesse(0, 5, HZ); el(0, 13, 11.6, 12.4, M); if (fein) for (const x of [-7.5, -3.4, 3.4, 7.5]) bo(x * 0.55, 24, x * 1.55, 13, x * 0.5, 2.5, 0.3, 0.3, M, { over: [M], sep: false, flat: 2 }); st(ell(...pu(0, 21.5), 12.6 * u, 6.2 * u), HZ); el(0, 26.5, 5.4, 3.2, HZ, { flat: 0 }); if (fein) for (let i = 0; i < 9; i++) el(-9 + i * 2.3, 20 + (i % 2) * 2.6, 1, 0.8, HZ, { over: [HZ], sep: false, flat: 2 }); li(0, 28, 1.6, 34, 0.9, BL); bla(1.6, 33, -0.5, 9, 3.2); bla(1.4, 33.6, UP - 1.1, 7.5, 2.8); ges(-0.8, 11.4, 9.6, { big: 1.15 }); },
      Jungstamm() { for (const [x, x1] of [[-6, -12], [6, 12], [0, 1.5]]) bo(x, 8, x * 1.2, 2, x1, 1, 3.2, 1.2, HZ); bo(9, 19, 16, 17, 19, 25, 2.2, 1.4, HZ); bo(-9, 18, -17, 18, -18, 27, 2.2, 1.4, HZ, FERN); bla(19, 25, -0.9, 9, 3.4); bla(-18, 27, UP - 0.7, 9, 3.4); bla(-18, 26, Math.PI + 0.1, 7, 2.6); vi([-10, 5, 10, 5, 9, 30, -9, 30], HZ); st(ell(...pu(0, 30), 9.2 * u, 3.4 * u), SA); if (fein) { bogen(0, 30, 5, 0, 6.28, SA, 24, { over: [SA], flat: 2 }); for (const [x, y, l] of [[-7, 9, 8], [7, 14, 10], [4, 5, 5], [-3, 6, 4]]) li(x, y, x + 0.6, y + l, 0.35, HZ, { over: [HZ], sep: false, flat: 2 }); } li(2, 30, 4, 40, 1.1, BL); for (const [a, l] of [[UP - 1.1, 12], [UP + 1, 12], [UP - 0.1, 11]]) bla(4, 39, a, l, 4.6); el(8, 32, 2, 2, PK); ges(-0.8, 18, 9.6, { my: 0.4 }); },
      'Baumhüter'() { for (const [x, x1] of [[-9, -20], [9, 20], [-3, -8], [4, 9]]) bo(x, 9, x * 1.3, 2, x1, 1, 4.2, 1.2, HZ); bo(11, 26, 25, 24, 28, 38, 3.4, 1.8, HZ); bo(-11, 26, -25, 23, -28, 36, 3.4, 1.8, HZ, FERN); for (const [x, y, r] of [[28, 40, 6.6], [-28, 38, 6.6]]) el(x, y, r, r * 0.8, BL); vi([-13, 6, 13, 6, 10.5, 40, -10.5, 40], HZ); if (fein) for (const [x, y, l] of [[-9, 10, 12], [9, 13, 14], [5, 7, 7], [-4, 7, 5], [8.6, 30, 7]]) li(x, y, x + 0.8, y + l, 0.4, HZ, { over: [HZ], sep: false, flat: 2 }); for (const [x, y, a, b, f] of [[15, 45, 11, 9, 2], [-15, 45, 11, 9, 2], [0, 55, 14, 10], [-9, 47, 12, 9], [10, 48, 11, 9]]) el(x, y, a, b, BL, f ? { flat: f } : undefined); if (fein) { for (const [x, y] of [[-14, 50], [-4, 60], [6, 53], [15, 50], [-6, 46], [20, 43], [28, 42], [-27, 40]]) { el(x, y, 2, 1.8, PK); el(x, y, 0.7, 0.7, GO, { flat: 0, sep: false }); } bo(9, 41, 13, 38, 18, 41, 1.8, 1.8, SA); el(12, 43.4, 1.8, 1.6, WA); el(15, 43.8, 1.8, 1.6, GO); } if (det) { bo(-5, 17, 0, 11, 5, 17, 3.2, 3.2, BL); el(0, 13, 3.4, 4, BL); } ges(0, 27, 10, { my: 0.38 }); },
      Knollrich() { el(0, 2.6, 19, 3.2, HZ, { flat: 2 }); el(0, 13, 12, 11.6, M); vi([-6, 5, 6, 5, 0, -1], M, { sep: false, flat: 2 }); punkte([[-7, 19, 1.5], [7, 9, 1.8], [8, 17, 1.1], [-8.5, 9, 1.2]], A); for (const [x, y, x1, y1] of [[-9, 6, -15, 5], [9, 6, 15, 7]]) bo(x, y, x * 1.3, y - 1, x1, y1, 0.8, 0.4, M); for (const [a, l] of [[UP - 0.9, 14], [UP + 0.9, 14], [UP - 0.4, 17], [UP + 0.38, 17], [UP, 18]]) bla(0, 23, a, l, 3.4); for (const [x, y, r] of [[-15, 3.4, 3.2], [-9, 2.4, 3], [13, 3.6, 3.6], [6, 2.2, 2.6]]) el(x, y, r, r * 0.7, HZ); el(18.5, 3, 2.6, 2, A); ges(-0.8, 13, 10, { zu: q3 === 0 && c.k === 0, laune: 'ernst', mw: 0.18 }); },
      Tauknosp() { bo(1, 1, 4, 8, 1, 14, 1.8, 1.6, BL); bla(1.5, 4, -0.5, 13, 4); bla(1, 5, Math.PI + 0.45, 12, 4); for (const [a, l] of [[2.5, 9], [0.64, 9], [1.57, 7]]) bla(0, 17, a, l, 3.6, BL); el(0, 22, 10.5, 10, L); for (const [x, a, f] of [[-7.5, UP - 0.52, 0], [7.5, UP + 0.52, 1]]) st(leaf(...pu(x, 16), a + (x < 0 ? 0.55 : -0.55), 20 * u, 5.4 * u), M, f ? FERN : undefined); st(leaf(...pu(0, 25), UP, 13 * u, 5 * u), M); el(2.5, 38, 2.9, 3.3, WA); if (fein) el(1.6, 39, 0.9, 1, WH, { flat: 0, sep: false }); ges(-0.4, 20.6, 8.6, { big: 1.2 }); },
      Florabell() { for (const d of [-1, 1]) { li(d * 3.4, 8, d * 4, 2, 1.3, BL, d > 0 ? FERN : undefined); el(d * 4.8, 1.5, 2.6, 1.6, BL); } vi([-5, 27, 5, 27, 13, 9, 9, 6, 5.5, 9, 0, 5.5, -5.5, 9, -9, 6, -13, 9], M); if (fein) for (const x of [-7, 0, 7]) bo(x * 0.3, 26, x * 0.7, 17, x, 9, 0.35, 0.35, M, { over: [M], sep: false, flat: 2 }); bo(4, 24, 13, 25, 18, 32, 1.4, 1, BL); bo(-4, 24, -13, 24, -18, 17, 1.4, 1, BL); bla(18, 32, -0.9, 7, 2.6); bla(-18, 17, 2.3, 7, 2.6); el(0, 35, 9.6, 9, L); for (const [a, l] of [[UP - 1.25, 13], [UP + 1.25, 13], [UP - 0.65, 14], [UP + 0.65, 14], [UP, 13]]) st(leaf(...pu(0, 39), a, l * u, 4.6 * u), M, Math.abs(a - UP) > 1 ? FERN : undefined); el(0, 41, 7.5, 3, M, { sep: false }); li(0, 52, 3, 56, 0.6, GO); el(3.4, 57, 1.8, 1.8, GO, { flat: 0 }); ges(-0.4, 33.6, 8.6, { my: 0.4 }); },
      Teichkeim() { el(1, 2.2, 21, 2.6, WA, { flat: 0 }); st(cat(ell(...pu(0, 4), 18 * u, 4 * u)), BL); vi([4, 4, 20, 8, 20, 1], WA, { over: [BL], sep: false, flat: 0 }); for (const [a, f] of [[UP - 1.35, 1], [UP + 1.35, 1]]) st(leaf(...pu(0, 6), a, 15 * u, 4.4 * u), A, FERN); el(0, 14, 10, 9.6, M); for (const a of [UP - 0.92, UP + 0.92]) st(leaf(...pu(0, 5), a, 17 * u, 4.6 * u), A); st(leaf(...pu(0, 21), UP - 0.5, 9 * u, 3 * u), A); st(leaf(...pu(0, 21), UP + 0.5, 9 * u, 3 * u), A, FERN); st(leaf(...pu(0, 20.5), UP, 11 * u, 3.4 * u), A); if (det) { el(-14, 1.6, 2, 0.6, WH, { flat: 0, sep: false }); el(14, 2.2, 3, 0.6, WH, { flat: 0, sep: false }); } ges(-0.4, 14.6, 9, { big: 1.2 }); },
      Lotosia() { el(0, 2.4, 30, 3, WA, { flat: 0 }); el(0, 4.4, 25, 5, BL); if (fein) for (let i = 0; i < 9; i++) li(0, 4.4, Math.cos(i * 0.7) * 24, 4.4 + Math.sin(i * 0.7) * 4.6, 0.3, BL, { over: [BL], sep: false, flat: 2 }); for (const a of [UP - 1.3, UP + 1.3, UP - 0.9, UP + 0.9, UP - 0.5, UP + 0.5]) st(leaf(...pu(0, 7), a, 30 * u, 7 * u), A, FERN); el(0, 23, 8.4, 11, M); el(0, 20, 5, 8, L, auf(M)); el(0, 37, 9.4, 9, M); for (const [a, l] of [[UP - 1.15, 13], [UP + 1.15, 13], [UP - 0.6, 14], [UP + 0.6, 14], [UP, 15]]) st(leaf(...pu(0, 42), a, l * u, 4 * u), A, Math.abs(a - UP) > 1 ? FERN : undefined); for (const d of [-1, 1]) bo(d * 7, 28, d * 15, 22, d * 5, 15, 2, 1.6, M); el(0, 15, 3.4, 2.4, M); el(0, 19, 2, 2.4, X, { flat: 0 }); for (const a of [UP - 1.45, UP + 1.45, UP - 1, UP + 1, UP - 0.45, UP + 0.45]) st(leaf(...pu(0, 4), a, 23 * u - Math.abs(a - UP) * -3 * u - 8 * u, 6 * u), A); if (fein) for (const [x, y] of [[-19, 34], [20, 40], [15, 52]]) el(x, y, 1, 1, GO, { flat: 0 }); ges(-0.3, 36, 8.8, { zu: true, my: 0.44, laune: 'ernst', mw: 0.18 }); },
      Pusteblum() { bo(2, 0, 5, 8, 1, 15, 1.4, 1.2, BL); bla(2, 2, -0.35, 13, 3.6); bla(2, 2, Math.PI + 0.35, 11, 3.4); const X1 = 0, Y1 = 25; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 13 + (i % 2) * 2.4; li(X1 + Math.cos(a) * 8, Y1 + Math.sin(a) * 8, X1 + Math.cos(a) * r, Y1 + Math.sin(a) * r, 0.35, WH, { flat: 2 }); el(X1 + Math.cos(a) * r, Y1 + Math.sin(a) * r, 1.9, 1.7, WH, { flat: i % 3 === 0 ? 2 : 0 }); } el(X1, Y1, 11.2, 10.6, WH); el(X1, Y1 - 0.5, 8.6, 8, L, { sep: false }); for (const [x, y] of [[17, 36], [22, 29], [19, 43]]) { li(x, y, x + 1, y - 4, 0.3, HZ, { flat: 1 }); for (const d of [-1.6, 0, 1.6]) li(x, y, x + d, y + 2.4, 0.4, WH, { flat: 0 }); } ges(X1 - 0.3, Y1 - 0.5, 8.4, { big: 1.2 }); },
      Schirmflug() { const Y1 = 47; for (const x of [-20, -12, -4, 5, 13, 21]) li(x, Y1 + 1, x * 0.12, 31, 0.35, WH, { flat: 2 }); hutPilz(0, Y1, 26, 14, WH, 2); if (fein) for (const x of [-17, -8.6, 0, 8.6, 17]) bo(0, Y1 + 13.5, x * 0.9, Y1 + 11, x, Y1, 0.4, 0.4, WH, { over: [WH], sep: false, flat: 2 }); for (let i = 0; i < 13; i++) el(-25 + i * 4.2, Y1 - 0.6 - (i % 2) * 1.2, 2.6, 2, WH, { flat: i % 2 ? 2 : 0 }); el(0, 61.4, 1.8, 1.8, GO, { flat: 0 }); bo(2, 13, 3, 4, 8, 2, 2.4, 0.8, BL); bo(-2, 13, -3, 5, -7, 4, 2.4, 0.8, BL, FERN); el(0, 17, 7, 7.6, M); el(-0.4, 15, 4.6, 5, L, auf(M)); for (const d of [-1, 1]) bo(d * 5, 20, d * 11, 27, d * 1.5, 33, 1.6, 1.2, M, d > 0 ? FERN : undefined); el(0, 27, 8.4, 7.8, M); for (const a of [UP - 1, UP + 1, UP - 0.4, UP + 0.4]) bla(0, 32.5, a, 8, 2.4); for (const [x, y] of [[-24, 20], [24, 28], [19, 14]]) { li(x, y, x + 1, y - 4, 0.3, HZ, { flat: 1 }); for (const d of [-1.6, 0, 1.6]) li(x, y, x + d, y + 2.4, 0.4, WH, { flat: 0 }); } ges(-0.3, 26, 7.8, { my: 0.4 }); },
      Piekknirps() { fuesse(0, 5, A); el(0, 12.5, 11.8, 11.6, M); if (fein) for (const x of [-7.6, 0, 7.6]) bo(x * 0.4, 23.5, x * 1.4, 12, x * 0.5, 2, 0.35, 0.35, M, { over: [M], sep: false, flat: 2 }); for (let i = 0; i < 13; i++) { const a = -0.45 - i / 12 * 2.3; const x = Math.cos(a) * 11.6, y = 12.5 - Math.sin(a) * 11.4; li(x, y, x * 1.26, 12.5 + (y - 12.5) * 1.26, 0.45, WH, { flat: 0 }); } for (const d of [-1, 1]) { bo(d * 10, 11, d * 15, 10, d * 16, 15, 2.2, 2, M, d > 0 ? FERN : undefined); li(d * 17.5, 16, d * 20, 17.5, 0.4, WH, { flat: 0 }); } bluete(3, 25, 5.4, 5, PK, GO, 0.3); ges(-0.6, 12.8, 10, { big: 1.15 }); },
      Stachelturm() { for (const d of [-1, 1]) { el(d * 6, 2.4, 5.4, 2.6, M); bo(d * 11, 20, d * 25, 17, d * 23, 33, 5, 4.6, M, d > 0 ? FERN : undefined); el(d * 23, 35.5, 4.8, 5, M, d > 0 ? FERN : undefined); } st(cat(ell(...pu(0, 40), 12.6 * u, 13 * u), rect(...pu(-12.6, 40), 25.2 * u, 36 * u), ell(...pu(0, 6), 12.6 * u, 4 * u)), M, { cx: cx, cy: gy - 27 * u, rx: 13 * u, ry: 28 * u }); if (fein) for (const x of [-8.4, -3, 3, 8.4]) li(x, 5, x, 47, 0.35, M, { over: [M], sep: false, flat: 2 }); if (fein) for (const [x, y, d] of [[-13, 12, -1], [-13, 26, -1], [-12.6, 40, -1], [13, 12, 1], [13, 26, 1], [12.6, 40, 1], [-28, 28, -1], [28, 28, 1], [-27, 38, -1], [27, 38, 1], [-18, 38, 1], [18, 38, -1]]) for (const e of [-1.2, 1.2]) li(x, y, x + d * 3.6, y + e * 1.4, 0.5, WH, { flat: 0 }); if (fein) for (const [x, y] of [[-5.6, 12], [0, 18], [6, 10], [5.6, 21], [-6, 23]]) { li(x - 1.5, y, x + 1.5, y, 0.35, WH, hell(M)); li(x, y - 1.4, x, y + 1.4, 0.35, WH, hell(M)); } bluete(0, 54, 9.6, 8, PK, GO, 0.2); ges(-0.4, 37, 11, { my: 0.4 }); },
      Riffast() { el(0, 2.4, 11, 2.8, SA); for (const [x1, y1, x2, y2, r, f] of [[8, 12, 14, 26, 2.8, 2], [-8, 12, -13, 24, 2.8, 0], [13, 19, 19, 20, 1.8, 0], [-12, 17, -18, 18, 1.8, 0]]) { bo(x1 * 0.4, 6, x1, y1, x2, y2, r, r * 0.86, M, f ? FERN : undefined); el(x2, y2, r * 1.1, r * 1.1, L, { flat: 0 }); } st(cat(ell(...pu(0, 16), 8.8 * u, 9.6 * u), rect(...pu(-7.4, 14), 14.8 * u, 11 * u)), M, { cx, cy: gy - 12 * u, rx: 9 * u, ry: 13 * u }); for (const [x, y] of [[-4, 27], [4, 29], [0.4, 25]]) { li(x * 0.8, 21, x, y, 2, M); el(x, y + 0.6, 2.3, 2.2, L, { flat: 0 }); } punkte([[-5, 7, 1], [5, 8, 1.2], [0, 5.6, 0.9]], L); el(17, 9, 3, 1.9, GO); vi([19.4, 9, 22, 11, 22, 7], GO); if (det) st(ell(...pu(15.6, 9.4), 0.7 * u, 0.7 * u), BK, { flat: 1, sep: false }); ges(-0.3, 15, 8.2, { big: 1.15 }); },
      Korallkron() { el(0, 3, 26, 3.6, SA); for (const d of [-1, 1]) { bo(d * 8, 14, d * 26, 16, d * 27, 36, 5, 3.4, M, d > 0 ? FERN : undefined); bo(d * 22, 22, d * 30, 24, d * 34, 28, 3, 2.2, M); el(d * 27, 38, 4, 4, L, { flat: 0 }); el(d * 34.4, 28.6, 2.7, 2.7, L, { flat: 0 }); } st(cat(ell(...pu(0, 25), 15 * u, 14 * u), poly([...pu(-15, 25), ...pu(15, 25), ...pu(18, 3), ...pu(-18, 3)])), M, { cx, cy: gy - 20 * u, rx: 17 * u, ry: 20 * u }); for (const [x, y, x0] of [[-13, 47, -9], [13, 47, 9], [-6.4, 54, -5], [6.4, 54, 5], [0, 58, 0]]) { li(x0, 34, x, y, 3, A); el(x, y + 1, 3.3, 3.3, X, { flat: 0 }); } if (fein) { for (const [x, y] of [[-10, 9], [9, 11], [2, 7], [13, 20], [-13, 21]]) { el(x, y, 2, 1.7, A, hell(M)); el(x, y, 0.8, 0.7, BK, { over: [A], sep: false, flat: 1 }); } for (const [x, y, d, m] of [[24, 9, 1, GO], [-23, 13, -1, PK], [30, 46, 1, GO]]) { el(x, y, 3.2, 2, m); vi([x + d * 2.6, y, x + d * 5.4, y + 2.2, x + d * 5.4, y - 2.2], m); el(x - d * 1.4, y + 0.4, 0.7, 0.7, BK, { flat: 1, sep: false }); } } ges(-0.4, 25, 12.6, { my: 0.4 }); },
      Knollhut() { fuesse(0, 4.4, SA); el(0, 9.4, 8.6, 8.4, SA); hutPilz(0, 13.6, 15, 13, M); if (fein) { for (const x of [-9, -4.6, 0, 4.6, 9]) li(x, 11.4, x * 0.8, 13.6, 0.35, L, { over: [M], sep: false, flat: 2 }); for (const [x, y, r] of [[-7, 19, 2.6], [3, 22, 3], [10, 16.6, 1.8], [-1, 16.6, 1.4]]) el(x, y, r, r * 0.8, L, hell(M)); } ges(-0.4, 8.6, 7.4, { big: 1.25, my: 0.44 }); },
      Sporling() { for (const d of [-1, 1]) { li(d * 3.4, 8, d * 4, 2, 1.8, SA, d > 0 ? FERN : undefined); el(d * 4.6, 1.6, 3, 1.8, SA); } vi([-6, 27, 6, 27, 9, 8, -9, 8], SA); vi([-7, 20, 7, 20, 11, 13, 6, 15, 0, 12.4, -6, 15, -11, 13], L); bo(6, 19, 14, 17, 15, 24, 1.5, 1.3, SA); bo(-6, 19, -13, 18, -15, 12, 1.5, 1.3, SA); el(0, 28, 8.4, 7, SA); hutPilz(0, 32, 17.6, 14, M, 1.5); if (fein) { for (const [x, y, r] of [[-8, 37, 2.6], [4, 41, 2.8], [11, 34.6, 2], [-2, 34.8, 1.6]]) el(x, y, r, r * 0.8, L, hell(M)); for (const [x, y, r] of [[19, 41, 1.3], [22, 36, 1], [16, 48, 1.1], [-19, 42, 1.2], [-15, 49, 0.9], [24, 44, 0.8]]) el(x, y, r, r, X, { flat: 0 }); } ges(-0.4, 27, 7.6, { my: 0.42 }); },
      Myzelord() { vi([-11, 38, 11, 38, 24, 4, 17, 1, 11, 5, 5, 1, -1, 5, -7, 1, -13, 5, -19, 1, -24, 4], A); if (fein) for (const x of [-15, -7, 1, 9, 16]) bo(x * 0.4, 36, x * 0.8, 20, x, 5, 0.4, 0.4, A, { over: [A], sep: false, flat: 2 }); vi([-7, 34, 7, 34, 10, 8, -10, 8], SA); if (fein) for (const [x, y] of [[-3, 24], [3, 18], [-2, 13]]) el(x, y, 1.4, 1.2, L, { over: [SA], sep: false, flat: 2 }); bo(-9, 32, -21, 28, -24, 20, 2.6, 1.8, SA); li(-25, 2, -25, 46, 1.3, HZ); hutPilz(-25, 45, 7, 6, M); el(-25, 40, 2, 2, X, { flat: 0 }); bo(9, 32, 19, 30, 20, 18, 2.6, 1.8, SA); el(20, 16.6, 2.6, 2.4, SA); el(0, 39, 10.4, 8.6, SA); if (det) vi([-6, 34, 6, 34, 2, 24, 0, 28, -2, 23], L); hutPilz(0, 43.6, 25, 15, M, 1.8); el(0, 43.4, 23, 2, L, { flat: 2, sep: false }); if (fein) for (const [x, y, r] of [[-14, 49, 3.2], [-3, 54, 3.6], [10, 50, 3], [19, 46.6, 2], [3, 47.6, 2]]) el(x, y, r, r * 0.78, L, hell(M)); for (const [x, y, r] of [[-8, 58, 3.4], [7, 59, 4]]) { li(x, y - 4, x, y, 1, SA); hutPilz(x, y, r, r, M); } for (const [x, y, r] of [[15, 14, 3], [-15, 12, 2.6]]) { li(x, y - 3, x, y, 0.9, SA); hutPilz(x, y, r, r * 0.9, X); } ges(-0.4, 38.4, 9.2, { my: 0.36 }); },
      'Dämmerpilz'() { el(0, 2, 9, 2, HZ, { flat: 2 }); bo(3, 1, 7, 9, 0, 13, 3.4, 3.4, WH); el(0, 11, 7.6, 7.4, WH); hutPilz(0, 14.6, 12.6, 15, M, 1.25); el(0, 14.2, 11.6, 1.6, X, { flat: 0, sep: false }); if (fein) { for (const [x, y, r] of [[-5, 20, 1.8], [2, 24, 1.7], [6, 18, 1.5]]) el(x, y, r, r, X, hell(M)); for (const [x, y] of [[-15, 12], [15, 15], [-13, 25], [13, 27]]) funke(x, y, 2); } bla(6, 2, -0.4, 9, 2.6); ges(-0.4, 9.4, 7, { zu: true, my: 0.5, big: 1.1 }); },
      Glimmhut() { for (const d of [-1, 1]) el(d * 4.6, 2, 4, 2.2, WH); vi([-6, 28, 6, 28, 9, 4, -9, 4], WH); bo(6, 22, 15, 22, 17, 14, 1.8, 1.4, WH); bo(-6, 22, -15, 24, -18, 30, 1.8, 1.4, WH); li(-18, 30, -18, 26, 0.4, BK, { flat: 1 }); el(-18, 22.6, 3.6, 4, X, { flat: 0 }); el(-18, 27, 2.4, 1, HZ); el(-18, 18.6, 2.4, 1, HZ); el(0, 30, 9.4, 8.4, WH); hutPilz(0, 35, 27, 16, M, 1.7); el(0, 34.6, 25, 2.6, X, { flat: 0, sep: false }); if (fein) { for (let i = 0; i < 11; i++) li(-22 + i * 4.4, 34.4, -20 + i * 4, 36.6, 0.4, X, { over: [X], sep: false, flat: 2 }); for (const [x, y, r] of [[-14, 41, 2.8], [-2, 46, 3.2], [11, 42.4, 2.8], [19, 38.4, 1.8], [3, 39.6, 1.8]]) el(x, y, r, r * 0.8, X, hell(M)); for (const x of [-20, -10, 11, 21]) { li(x, 33, x, 28 - Math.abs(x) * 0.1, 0.35, M, { flat: 1 }); el(x, 27 - Math.abs(x) * 0.1, 1.3, 1.5, X, { flat: 0 }); } for (const [x, y] of [[-25, 48], [26, 46], [14, 55]]) funke(x, y, 2.6); } ges(-0.4, 28.4, 8.6, { my: 0.4 }); },
      Happs() { for (const [a, l] of [[-0.25, 15], [Math.PI + 0.25, 15], [-0.75, 12], [Math.PI + 0.75, 12]]) bla(0, 3, a, l, 3.6); li(0, 2, 0, 9, 2.2, BL); el(0, 15.4, 12.4, 6.6, M, FERN); el(0, 13.4, 11.4, 4.8, PK, { flat: 2 }); st(cat(ell(...pu(0, 20), 13 * u, 9 * u)), M); if (fein) for (let i = 0; i < 7; i++) { const x = -10.4 + i * 3.4; vi([x - 1.3, 14.4 - Math.sin(i / 6 * 3.14) * 2.2, x + 1.3, 14.4 - Math.sin(i / 6 * 3.14) * 2.2, x, 10.4 - Math.sin(i / 6 * 3.14) * 2.2], WH, { flat: 0 }); } punkte([[-7, 25, 1.4], [6, 26, 1.6], [9.6, 21, 1.2]], A); if (fein) for (const x of [-9, 0, 9]) li(x, 27 + (x ? -2 : 1), x * 1.25, 32 + (x ? -2 : 1), 0.45, A, { flat: 0 }); ges(-0.4, 20.6, 9.6, { stumm: true, big: 1.15 }); },
      Fangmaul() { for (const [a, l] of [[-0.12, 25], [Math.PI + 0.12, 25], [-0.55, 20], [Math.PI + 0.55, 20]]) bla(0, 3, a, l, 5); bo(0, 2, 13, 14, 2, 25, 3, 2.8, BL); bla(6.6, 14, -0.7, 14, 3.6); for (const d of [-1, 1]) { bo(3, 20, d * 20, 14, d * 25, 28, 1.3, 1, BL); st(cat(ell(...pu(d * 25, 31), 5 * u, 3.6 * u)), M); if (fein) for (let i = 0; i < 4; i++) li(d * 25 - 4 + i * 2.6, 33, d * 25 - 4.6 + i * 3, 37, 0.45, WH, { flat: 0 }); } vi([-19, 36, 19, 36, 14, 26, 0, 22, -14, 26], M, FERN); vi([-17, 38, 17, 38, 12, 28, 0, 25, -12, 28], PK, { flat: 2 }); if (fein) bo(0, 32, -3, 24, -8, 21, 2.6, 1.6, PK, { flat: 0 }); st(cat(ell(...pu(0, 45), 20 * u, 11 * u)), M); vi([-19, 41, 19, 41, 15, 36, -15, 36], PK, { over: [M], sep: false, flat: 2 }); if (fein) { for (let i = 0; i < 8; i++) { const x = -15.4 + i * 4.4; vi([x - 1.6, 38, x + 1.6, 38, x, 31.6], WH, { flat: 0 }); } for (let i = 0; i < 6; i++) { const x = -11.4 + i * 4.6; vi([x - 1.4, 27 - Math.sin(i / 5 * 3.14) * 3, x + 1.4, 27 - Math.sin(i / 5 * 3.14) * 3, x, 32 - Math.sin(i / 5 * 3.14) * 2], WH, { flat: 0 }); } for (let i = 0; i < 9; i++) { const a = 0.35 + i / 8 * 2.44; li(Math.cos(a) * 19, 45 + Math.sin(a) * 10.4, Math.cos(a) * 24, 45 + Math.sin(a) * 14.6, 0.5, A, { flat: 0 }); } } punkte([[-10, 50, 2], [9, 51, 2.2], [0, 53, 1.6], [15, 46, 1.5]], A); ges(-0.4, 45.6, 11, { stumm: true }); },
      // ----- Tropfen, Flammen, Wolken -----
      Plitsch() { el(0, 1.6, 15, 1.8, WA, { flat: 0 }); fuesse(0, 5.6, A, 2.2); for (const d of [-1, 1]) { vi([d * 8, 19, d * 19, 24, d * 16, 18.6, d * 18.4, 15, d * 9, 13], A, d > 0 ? FERN : undefined); } tropf(0, 13.6, 11.4, 20, 4); bo(1, 30, 3.4, 37, 9, 34, 2.4, 1.2, M); el(-0.6, 9, 8, 6, L, auf(M)); glanz(-6.6, 20.6, 1.6, 2.4); if (fein) for (const [x, y, r] of [[-16, 27, 1.5], [17, 31, 1.2], [-12, 33, 1]]) el(x, y, r, r * 1.2, WA, { flat: 0 }); ges(-0.6, 13.6, 9.8, { big: 1.25 }); },
      Glutklecks() { el(1, 2, 19, 2.6, E, { flat: 0 }); for (const [x, r] of [[-15, 3], [15, 3.6], [9, 3]]) el(x, 3, r, r * 0.8, M); st(cat(ell(...pu(0, 10), 13 * u, 9.6 * u), poly([...pu(-13, 10), ...pu(13, 10), ...pu(17, 1.6), ...pu(-17, 1.6)])), M, { cx, cy: gy - 11 * u, rx: 15 * u, ry: 11 * u }); for (const [x, y, a, b, w] of [[-7, 18, 6, 3.6, 0], [4, 20, 7, 4], [11.4, 14.6, 4, 3.4], [-12.4, 12, 3, 3]]) st(ell(...pu(x, y), a * u, b * u), SA); vi([-4, 21, 0, 28, 5, 21], SA); if (fein) { for (const v of [[-8, 18, -5, 15.6], [2, 21, 4, 17.6], [11, 15, 12.6, 11]]) li(...v, 0.5, E, { flat: 0, sep: false }); for (const [x, y] of [[-14, 21], [15, 24], [-9, 27]]) funke(x, y, 1.8, E); } ges(-1, 9.4, 9.4, { big: 1.15, my: 0.4 }); },
      Matsch() { el(0, 2.4, 22, 3.2, M, FERN); st(cat(ell(...pu(0, 11), 14 * u, 10.6 * u), poly([...pu(-14, 11), ...pu(14, 11), ...pu(20, 2), ...pu(-20, 2)])), M, { cx, cy: gy - 11 * u, rx: 17 * u, ry: 12 * u }); if (fein) for (const [x, y, l] of [[-10, 5, 4], [7, 4, 3.4], [12, 6, 3]]) bo(x - 2, y, x, y - l * 0.5, x + 3, y, 0.4, 0.4, M, { over: [M], sep: false, flat: 2 }); for (const [x, y, r] of [[13, 14, 3.6], [-15, 7, 2.6], [17, 8, 2]]) { el(x, y, r, r, L, { flat: 0 }); if (fein) el(x - r * 0.3, y + r * 0.3, r * 0.3, r * 0.3, WH, { flat: 0, sep: false }); } li(5, 19, 10, 29, 0.8, HZ); li(8, 25, 13, 27, 0.6, HZ); bla(-4, 20, UP - 0.7, 11, 3.8); el(-12, 3, 4, 2, M); el(9, 2.6, 4, 2, M); ges(-1.4, 11, 10, { big: 1.2, my: 0.4 }); },
      'Tränchen'() { bo(17, 0, 21, 26, 1, 40, 1.1, 0.7, BL); bla(17.6, 6, -0.7, 11, 2.4, BL, FERN); bla(17, 2, Math.PI + 0.7, 11, 2.4); tropf(0, 17, 10.8, 21, 1); el(-0.6, 12.6, 7.4, 5.6, L, auf(M)); glanz(-6, 24, 1.5, 2.2); if (det) { bogen(0, 17, 3, 0, 0, M, 0); st(ell(...pu(6.6, 25), 2.4 * u, 2.4 * u), GO, { over: [M], sep: false, flat: 0 }); st(ell(...pu(7.8, 25.8), 2 * u, 2 * u), M, { over: [GO], sep: false, flat: 0 }); } if (fein) for (const [x, y] of [[-14, 30], [-16, 12], [10, 7]]) funke(x, y, 1.9); el(0, 3, 1.4, 1.9, WA, { flat: 0 }); ges(-0.4, 16.4, 9.4, { zu: true, laune: 'ernst', mw: 0.16, my: 0.5 }); },
      Plopp() { el(0, 1.6, 12, 1.7, WA, { flat: 0 }); el(0, 12, 10, 10, WA); el(-0.6, 8, 6.6, 5, WH, { over: [WA], sep: false, flat: 0 }); for (const [y, w, h] of [[16, 12.4, 6], [21, 9.6, 6], [26, 6.6, 6], [31, 3.8, 8]]) vi([-w, y, w, y, w * 0.72, y + h, -w * 0.72, y + h], M); if (fein) for (const [x, y] of [[-10, 14.6], [-4, 13.6], [4, 13.6], [10, 14.6]]) vi([x - 1.7, 17, x + 1.7, 17, x, y - 1.6], M, { flat: 2 }); for (const d of [-1, 1]) el(d * 9.6, 8, 2.4, 3, WA, d > 0 ? FERN : undefined); if (fein) for (const [x, y, r] of [[13, 13, 1.3], [-14, 21, 1.1], [15, 5, 1]]) el(x, y, r, r * 1.3, WA, { flat: 0 }); ges(-0.4, 10, 8.6, { big: 1.25, my: 0.46 }); },
      Trotzflamm() { for (const d of [-1, 1]) { el(d * 5.4, 2, 4.2, 2.2, A); } flammeF(0, 13, 12, 34, M); for (const [d, h, a] of [[-1, 20, -0.4], [1, 22, 0.4]]) st(flameForm(d * 9.6, 13, 6, h), M, d > 0 ? FERN : undefined); st(cat(ell(...pu(0, 12.6), 12.2 * u, 11 * u)), M, { sep: false }); st(flameForm(0, 9, 8, 21), L, auf(M)); st(flameForm(0.4, 8, 5, 13), GO, { over: [L], sep: false, flat: 0 }); bo(-11, 13, -7, 6, 4, 7.4, 2.4, 2.4, M); bo(11, 13, 8, 5, -3, 8.6, 2.4, 2.4, M); el(5.6, 8, 2.8, 2.6, M); if (fein) for (const [x, y] of [[-15, 27], [16, 30], [12, 37]]) el(x, y, 1, 1.3, E, { flat: 0 }); ges(-0.6, 16.4, 9.4, { laune: 'ernst', big: 1.15, my: 0.34, mw: 0.2 }); },
      'Flämmlein'() { el(0, 2, 11, 2.2, HZ); vi([-7, 2, 7, 2, 6.4, 12, -6.4, 12], WH); el(0, 12, 6.6, 2, WH, { flat: 0 }); if (fein) for (const [x, l] of [[-6, 6], [5.6, 4.6], [2, 3]]) { li(x, 12, x, 12 - l, 1.2, WH, { flat: 0 }); } bo(8, 3, 13, 4, 11, 8, 1.1, 1.1, HZ); li(0, 12, 0.4, 16, 0.6, BK, { flat: 1 }); flammeF(0, 22, 9.6, 24, M); st(flameForm(0, 17, 6.6, 14), L, auf(M)); el(0, 21, 9.4, 7.6, M, { sep: false }); el(-0.4, 19, 6, 4.6, X, { over: [M], sep: false, flat: 0 }); if (fein) for (const [x, y] of [[-12, 29], [12, 33], [14, 22]]) el(x, y, 0.9, 1.2, E, { flat: 0 }); ges(-0.5, 21.6, 8.4, { big: 1.2, my: 0.36 }); },
      Irrwisch() { bo(6, 20, 24, 14, 15, 3, 7, 1.4, M); bo(15, 3, 8, -1, 3, 5, 1.4, 0.6, M); flammeF(-1, 25, 12, 31, M); st(flameForm(8, 26, 5.4, 20), M, FERN); st(flameForm(-9.6, 26, 5, 18), M); el(-1, 25, 11.6, 10, M, { sep: false }); el(-1.4, 21.6, 7.6, 6, X, { over: [M], sep: false, flat: 0 }); bo(-10, 22, -18, 20, -20, 27, 2, 1.6, M); if (fein) for (const [a, b] of [[-23, 29], [-20.4, 31], [-17.6, 29.6]]) li(-20, 27, a, b, 0.7, M); for (const [x, y, r] of [[-24, 40, 3.2], [21, 40, 3.8], [24, 22, 2.6]]) { st(flameForm(x, y, r, r * 3), E); st(flameForm(x, y - 0.4, r * 0.55, r * 1.6), GO, { over: [E], sep: false, flat: 0 }); } ges(-1.6, 25.4, 10.4, { big: 1.1, my: 0.38, mw: 0.32 }); },
      Schwel() { const R = 12, Y = 19; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.4, x = Math.cos(a) * R, y = Y + Math.sin(a) * R * 0.92, r = 5 + (i % 3) * 0.7; el(x, y, r, r * 0.92, M, y > Y + 5 ? FERN : undefined); } el(-6, 10.6, 9.4, 8.6, M); el(-7, 8, 6, 4.4, L, auf(M)); if (fein) { bogen(0, Y, R, 3.6, 5.6, L, 20, { over: [M], flat: 0 }); for (const [x, y, r] of [[17, 34, 2], [21, 39, 1.3], [-16, 34, 1.5]]) el(x, y, r, r * 0.9, M, { flat: 0 }); } bo(9, 9, 18, 8, 21, 13, 3, 1, M); ges(-6.6, 11, 8.4, { big: 1.2, my: 0.4 }); },
      Miasmor() { for (const [x, y, x1, y1, x2, y2] of [[-8, 44, -18, 52, -12, 60], [2, 48, -2, 58, 5, 63], [11, 44, 20, 50, 17, 60]]) { bo(x, y, x1, y1, x2, y2, 4, 2, A); el(x2, y2, 2.8, 2.6, X, { flat: 0 }); } for (const [x, y, a, b, f] of [[0, 6, 9, 5], [-6, 12, 10, 7], [7, 14, 10, 7], [17, 34, 11, 10, 2], [-17, 34, 11, 10, 2], [0, 40, 15, 12], [0, 24, 19, 14]]) el(x, y, a, b, M, f ? { flat: 2 } : { sep: false }); st(ell(...pu(0, 30), 19 * u, 17 * u), M, { sep: false }); for (const d of [-1, 1]) { bo(d * 17, 28, d * 30, 26, d * 27, 12, 5, 2.6, M, d > 0 ? FERN : undefined); if (fein) for (const z of [-2.6, 0, 2.6]) li(d * 27, 12, d * 27 + z, 6, 0.9, M); } if (det) { st(ell(...pu(-1, 20), 8 * u, 4.4 * u), BK, { flat: 1 }); for (const x of [-6, -2, 2, 5]) vi([x - 1.2, 23.6, x + 1.2, 23.6, x, 20], L, { over: [BK], sep: false, flat: 0 }); } if (fein) for (const [x, y, r] of [[-12, 40, 2.4], [11, 41, 2.8], [14, 22, 2], [-15, 19, 1.8]]) { el(x, y, r, r * 0.9, X, hell(M)); } if (fein) for (const [x, y, r] of [[-27, 46, 2], [27, 48, 2.6], [30, 38, 1.4]]) { el(x, y, r, r, X, { flat: 0 }); el(x - r * 0.3, y + r * 0.3, r * 0.3, r * 0.3, WH, { flat: 0, sep: false }); } ges(-1, 32, 12, { stumm: true }); },
      Flausch() { for (const [x, f] of [[8, 2], [-4, 2], [11, 0], [-1, 0]]) { li(x, 9, x, 2.6, 1.3, BK, f ? { flat: 1 } : { flat: 0 }); el(x, 1.6, 1.7, 1.3, X, { flat: 0 }); } for (const [x, y, a, b] of [[14, 20, 6, 5.4], [11, 13, 7, 6], [-1, 12, 8, 6], [10, 24, 7, 6], [0, 24, 8, 7], [4, 18, 12, 9]]) el(x, y, a, b, WH, { sep: false }); if (fein) for (const [x, y] of [[9, 20], [13, 14], [3, 13], [8, 26]]) bogen(x, y, 3, -2.6, 0.4, WH, 10, { over: [WH] }); el(19, 19, 3, 2.8, WH); el(-9, 17.6, 7.6, 7.8, M); for (const d of [-1, 1]) blatt(-9 + d * 6, 18, d < 0 ? Math.PI - 0.35 : 0.35, 6, 2.2, M, d > 0 ? FERN : undefined); for (const [x, y, a, b] of [[-14, 24, 4, 3.4], [-9, 26, 5, 4], [-4, 24, 4, 3.4]]) el(x, y, a, b, WH, { sep: false }); if (fein) for (const [x, y] of [[20, 30], [-18, 31]]) vi([x, y + 5, x - 2.4, y, x, y, x - 1.4, y - 5, x + 2.6, y + 1.4, x + 0.4, y + 1.4], X, { flat: 0 }); ges(-9.4, 16.8, 7, { big: 1.2, my: 0.42 }); },
      Gewittrax() { for (const [x, y, a, b, f] of [[-15, 9, 11, 8], [15, 9, 11, 8], [0, 7, 14, 7], [-17, 33, 11, 9, 2], [17, 33, 11, 9, 2]]) el(x, y, a, b, M, f ? FERN : { sep: false }); el(0, 22, 19, 17, M, { sep: false }); el(0, 14, 13, 8, L, auf(M)); for (const d of [-1, 1]) { bo(d * 18, 30, d * 33, 28, d * 29, 43, 5.4, 4.4, M, d > 0 ? FERN : undefined); el(d * 29, 45, 5.4, 5, M, d > 0 ? FERN : undefined); } vi([-29, 62, -35, 47, -30.4, 48, -35, 34, -23, 51, -28, 50, -24, 62], X, { flat: 0 }); vi([33, 62, 25, 48, 30, 48.4, 26, 36, 37, 52, 32, 51.6, 38, 62], X, { flat: 0 }); for (const [x, y, a, b] of [[-9, 47, 8, 6.6], [9, 47, 8, 6.6], [0, 51, 10, 8]]) el(x, y, a, b, WH, { sep: false }); el(0, 40, 13, 11, M); for (const [x, y, r] of [[-9, 32, 5], [9, 32, 5], [-4, 28, 6], [4.6, 28, 6], [0, 23, 5]]) el(x, y, r, r * 0.9, WH, { sep: false }); for (const d of [-1, 1]) vi([d * 8, 52, d * 15, 63, d * 13, 54], X, { flat: 0 }); if (fein) for (const [x, y] of [[-6, 6], [8, 5]]) vi([x, y + 2, x - 2, y - 2.6, x, y - 2.6, x - 1.4, y - 7, x + 3, y - 1, x + 1, y - 1, x + 3, y + 2], X, { flat: 0 }); ges(-0.4, 40.4, 11, { my: 0.36 }); },
      Rostfleck() { for (let i = 0; i < 5; i++) { const x = 11 + i * 4.6, y = 6 + Math.sin(i * 1.1) * 3; st(ell(...pu(x, y), 3 * u, 2.3 * u), A, i % 2 ? FERN : undefined); if (fein) el(x, y, 1.4, 0.9, BK, { flat: 1, sep: false }); } el(0, 13.4, 13, 13, M); if (fein) { bogen(0, 13.4, 9, 0.3, 2.8, M, 26, { over: [M] }); for (const [x, y, a, b] of [[6, 21, 4, 2.6], [-9, 18, 2.6, 2], [8.6, 8, 2.8, 3], [-6, 4, 3, 1.8]]) el(x, y, a, b, HZ, hell(M)); } el(0, 26.4, 4.4, 2.4, A); el(0, 29, 2.8, 2.6, A); if (fein) el(0, 29, 1.2, 1.1, BK, { flat: 1, sep: false }); glanz(-6.4, 20.4, 2, 1.6); for (const d of [-1, 1]) el(d * 5, 1.6, 3.2, 1.7, A); ges(-1, 13.4, 10.4, { big: 1.15 }); },
      Frostel() { for (const d of [-1, 1]) { el(d * 4.6, 2, 3.4, 2, A); bo(d * 6, 23, d * 11, 28, d * 9, 36, 1, 0.7, X); if (fein) for (const [t, l] of [[0.35, 4], [0.65, 3.4]]) { const x = d * (6 + t * 4.4), y = 24 + t * 11; li(x, y, x + d * l, y + 2, 0.6, X); li(x, y, x - d * l * 0.7, y + 3, 0.6, X); } } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; el(Math.cos(a) * 9.6, 14 + Math.sin(a) * 9.6, 4, 3.6, WH, { sep: false }); } el(0, 14, 11, 10.6, WH, { sep: false }); el(-0.6, 14.6, 8.4, 7.6, M); for (const d of [-1, 1]) { el(d * 13.6, 12, 3.2, 3, A, d > 0 ? FERN : undefined); } if (fein) { for (const [x, y] of [[-17, 24], [17, 27], [15, 5]]) for (let i = 0; i < 3; i++) { const a = i * 1.047; li(x - Math.cos(a) * 2.2, y - Math.sin(a) * 2.2, x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 0.3, WH, { flat: 0 }); } } ges(-0.8, 14.4, 8.8, { big: 1.25 }); },
      Flimmer() { for (let i = 0; i < 9; i++) { const y = 5 + i * 2.8, w = Math.sqrt(Math.max(0, 1 - Math.pow((y - 16) / 13, 2))) * 12.6, dx = [0, 2.6, -1.4, 0.6, 0, -2.8, 1.8, -1, 2][i]; vi([-w + dx, y - 1.4, w + dx, y - 1.4, w + dx, y + 1.5, -w + dx, y + 1.5], i % 4 === 1 ? A : M, i ? { sep: false, cx, cy: gy - 16 * u, rx: 13 * u, ry: 13 * u } : { cx, cy: gy - 16 * u, rx: 13 * u, ry: 13 * u }); } if (fein) { for (const [x, y, w] of [[16, 24, 5], [-19, 9, 5], [17, 8, 4], [-17, 26, 4], [13, 31, 3]]) vi([x - w / 2, y, x + w / 2, y, x + w / 2, y + 1.2, x - w / 2, y + 1.2], X, { flat: 0 }); for (const [x, y] of [[8, 21], [-8, 8], [9, 9.6]]) vi([x - 2, y, x + 2, y, x + 2, y + 1, x - 2, y + 1], L, hell(M, A)); } li(-3, 28, -8, 38, 0.6, BK, { flat: 0 }); li(3, 28, 8, 37, 0.6, BK, { flat: 0 }); el(-8, 38.6, 1.8, 1.8, X, { flat: 0 }); el(8, 37.6, 1.8, 1.8, X, { flat: 0 }); ges(-0.6, 16.4, 10, { big: 1.15 }); },
      Merk() { for (const [a, l, f] of [[UP - 1.05, 15, 1], [UP + 1.05, 15, 0], [UP - 0.4, 14, 0], [UP + 0.5, 13, 1]]) st(leaf(...pu(0, 23), a, l * u, 4.4 * u), M, f ? FERN : undefined); vi([-12, 16, -15, 3, -9, 5.6, -5, 1, 0, 4.6, 5, 1, 9, 5.6, 15, 3, 12, 16, 7, 23, -7, 23], M); el(0, 15, 11, 9.4, M, { sep: false }); el(0, 24, 4.6, 3, A); if (fein) { for (const [x, y] of [[-10, 7], [10, 8], [0, 6.4], [-9, 20], [9, 20.6]]) el(x, y, 1.1, 1, X, hell(M)); for (const [x, y] of [[-17, 27], [18, 25], [15, 37]]) funke(x, y, 2, GO); li(-13.6, 5.4, -4, 5.4, 0.3, A, { over: [M], sep: false, flat: 0 }); li(4, 5.4, 13.6, 5.4, 0.3, A, { over: [M], sep: false, flat: 0 }); } ges(-0.4, 14.4, 9.6, { big: 1.2 }); },
      Sinnbild() { for (const d of [-1, 1]) { li(d * 8, 8, d * 9, 2, 1.7, GO, d > 0 ? FERN : undefined); el(d * 10, 1.6, 3.4, 1.7, GO); bo(d * 16, 24, d * 22, 20, d * 21, 13, 1.7, 1.4, GO, d > 0 ? FERN : undefined); } vi([-17, 6, 17, 6, 17, 42, -17, 42], GO); vi([-13.4, 9.6, 13.4, 9.6, 13.4, 38.4, -13.4, 38.4], M); if (fein) { el(6, 33, 4, 3.8, X, hell(M)); vi([-13.4, 9.6, 13.4, 9.6, 13.4, 14, 6, 18, 0, 14.6, -6, 17, -13.4, 13], BL, { over: [M], sep: false }); for (const [x, y] of [[-17, 6], [17, 6], [-17, 42], [17, 42]]) { el(x, y, 3.2, 3, GO); el(x, y, 1.2, 1.1, X, { flat: 0, sep: false }); } for (const [x, y] of [[-23, 38], [24, 34], [20, 50]]) funke(x, y, 2.2); } bo(-6, 42, 0, 52, 6, 42, 0.8, 0.8, HZ); el(0, 48, 1.6, 1.6, A); ges(-0.8, 25, 11, { my: 0.36 }); },
      Zapfenzahn() { el(0, 2, 26, 2.4, WA, { flat: 0 }); for (const [x, h, w] of [[18, 26, 5], [11, 38, 6], [2, 46, 6.6], [-7, 40, 6]]) { vi([x - w, 14, x + w, 14, x + 1.6, h, x - 0.6, h + 3], A, FERN); } for (const [x, y] of [[-14, 5], [14, 5]]) el(x, y - 1, 7, 4, M); el(1, 19, 21, 16, M); if (fein) for (const [x, y, x1, y1] of [[10, 28, 15, 20], [15, 14, 12, 8], [-14, 27, -17, 21]]) li(x, y, x1, y1, 0.4, M, { over: [M], sep: false, flat: 2 }); vi([-17, 15, 13, 15, 10, 7, -14, 7], BK, { flat: 1 }); if (fein) { for (let i = 0; i < 6; i++) { const x = -15 + i * 5; vi([x - 1.8, 15.6, x + 1.8, 15.6, x, 9], WH, { flat: 0 }); } for (const x of [-12, 9]) vi([x - 2, 6.4, x + 2, 6.4, x, 17], WH, { flat: 0 }); } for (const [x, y] of [[-23, 22], [24, 17], [-6, 50]]) el(x, y, 1.3, 1.9, WA, { flat: 0 }); for (const d of [-1, 1]) { bo(d * 19, 20, d * 27, 16, d * 24, 6, 4.4, 3.6, M, d > 0 ? FERN : undefined); if (fein) for (const z of [-2.4, 0, 2.4]) li(d * 24 + z, 5, d * 24 + z * 1.4, 1.6, 0.8, A); } ges(-2, 25, 11, { stumm: true }); },
      // ----- Froesche -----
      Glubsch() { el(0, 2.4, 20, 2.8, BL); vi([5, 2.4, 20, 5.6, 20, 0.6], WA, { over: [BL], sep: false, flat: 0 }); bo(9, 7, 20, 6, 21, 14, 3, 0.8, M, FERN); for (const d of [-1, 1]) { el(d * 9.6, 6.4, 4.8, 3.6, M, d > 0 ? FERN : undefined); el(d * 11, 3, 4, 1.6, A); } el(0, 11, 11, 8.8, M); el(-0.4, 8, 8, 5, L, auf(M)); for (const d of [-1, 1]) el(d * 6.4, 20, 5.8, 5.8, M); if (det) { st(bez(...pu(-6, 11.4), ...pu(-0.4, 8.4), ...pu(5.4, 11.4), 0.3, 0.3), BK, { flat: 1, sep: false }); } punkte([[8, 13, 1.2], [-9, 13, 1], [5, 16, 1]], A); augen(-0.2, 20.4, 6.4, 6.6); },
      Tupfquak() { for (const d of [-1, 1]) { el(d * 13.4, 10, 6.6, 7.6, M, d > 0 ? FERN : undefined); if (fein) for (const z of [-3, 0, 3]) li(d * 15, 3, d * 17 + z, 1.4, 1, A); el(d * 15, 2.6, 4, 1.8, A); } el(0, 15, 13, 12, M); el(0, 25, 12.6, 8, M, { sep: false }); punkte([[9, 27, 2.6], [-10, 26, 2], [12, 13, 2.4], [-14, 11, 2.2], [14, 7, 1.6], [2, 31, 2.2]], X); el(-1, 12.4, 10.6, 9.6, L); glanz(-5, 17, 1.8, 2.6); if (fein) bogen(-1, 12.4, 8, 0.5, 2.6, L, 22, { over: [L] }); for (const d of [-1, 1]) { li(d * 9, 9, d * 8, 2.6, 1.8, M, d > 0 ? FERN : undefined); el(d * 8, 1.8, 3.4, 1.6, A); el(d * 7.4, 33, 5.4, 5.2, M); } if (det) st(bez(...pu(-10, 24), ...pu(-1, 20.6), ...pu(8.6, 24), 0.3, 0.3), BK, { flat: 1, sep: false }); if (fein) for (const [x, y] of [[21, 26], [25, 31]]) bogen(12, 26, x === 21 ? 9 : 14, -0.6, 0.6, X, 14, { flat: 0 }); augen(-0.2, 33.4, 7.4, 6); },
      Pfeilgift() { st(cat(ell(...pu(0, 7), 22 * u, 8 * u)), SA); if (fein) for (const v of [[-12, 9, -8, 3], [9, 10, 13, 4]]) li(...v, 0.4, SA, { over: [SA], sep: false, flat: 2 }); bla(-19, 3, UP - 0.5, 9, 2.4, BL); bla(-18, 3, UP + 0.1, 11, 2.4, BL); for (const d of [-1, 1]) { bo(d * 7, 18, d * 21, 26, d * 17, 13, 5, 3, M, d > 0 ? FERN : undefined); if (fein) for (const z of [-3.4, 0, 3.4]) { li(d * 17, 13, d * 18 + z, 10.6, 0.9, M); el(d * 18 + z, 10.4, 1.4, 1, X, { flat: 0 }); } } el(0, 25, 10.4, 12, M); el(0, 23, 6.4, 9, L, auf(M)); for (const d of [-1, 1]) bo(d * 8.6, 31, d * 14, 22, d * -3, 23, 2.5, 2.2, M); st(cat(ell(...pu(0, 41), 14 * u, 8.4 * u)), M); for (const d of [-1, 1]) el(d * 8, 47, 5.4, 5.2, M); if (fein) { for (const d of [-1, 1]) { bo(d * 2, 49.4, d * 4, 40, d * 9, 32, 1.1, 1.1, X, hell(M)); bo(d * 14, 40, d * 11, 36, d * 6, 34, 0.9, 0.9, X, hell(M)); bo(d * 9, 23, d * 14, 23, d * 17, 17, 1, 1, X, hell(M)); } vi([0, 33, -4, 28, -1.6, 28, -1.6, 20, 1.6, 20, 1.6, 28, 4, 28], X, hell(L)); } if (det) st(bez(...pu(-9, 38), ...pu(-1, 34.6), ...pu(8, 38), 0.35, 0.35), BK, { flat: 1, sep: false }); augen(-0.2, 47, 8, 6); },
      Glucks() { for (const d of [-1, 1]) { el(d * 11, 5, 6, 4.6, M, d > 0 ? FERN : undefined); el(d * 13, 2, 4.6, 1.7, A); } el(0, 13, 14.6, 12.4, M); el(-0.4, 9.6, 11, 8, L, auf(M)); if (fein) for (const y of [6, 9.4]) bogen(-0.4, y + 9, 10, 1.1, 2.05, L, 16, { over: [L] }); punkte([[-11, 18, 1.5], [10, 20, 1.8], [12.6, 14, 1.2], [3, 24, 1.4]], A); for (const d of [-1, 1]) el(d * 6.4, 23.6, 5, 4.4, M); if (det) st(bez(...pu(-8, 14.4), ...pu(-0.6, 17.6), ...pu(7, 14.4), 0.35, 0.35), BK, { flat: 1, sep: false }); for (const d of [-1, 1]) el(d * 8, 3, 2.4, 3, M); if (fein) for (const [x, y] of [[17, 27], [-17, 25]]) { el(x, y, 1.5, 1.2, BK, { flat: 1 }); li(x + 1.3, y, x + 1.3, y + 5, 0.35, BK, { flat: 1 }); } augen(-0.2, 23.4, 6.4, 5, true); },
      Moorunke() { for (const d of [-1, 1]) { el(d * 21, 9, 10, 9, M, d > 0 ? FERN : undefined); el(d * 24, 2.4, 8, 2.2, A); if (fein) for (const z of [-5, 0, 5]) el(d * 25 + z, 2, 2.4, 1.6, A); } el(0, 22, 24, 19, M); for (const [x, y, a, b] of [[14, 38, 8, 4], [-15, 37, 7, 3.6], [22, 28, 5, 4]]) el(x, y, a, b, BL); if (fein) for (const [x, h] of [[13, 56], [17, 52], [-16, 53]]) { li(x, 38, x * 1.06, h, 0.5, BL); vi([x * 1.06 - 1.4, h, x * 1.06 + 1.4, h, x * 1.06 + 1.2, h + 6, x * 1.06 - 1.2, h + 6], HZ); } el(0, 13, 17.6, 12.6, X); el(0, 14, 14, 10, L, { sep: false }); glanz(-7, 19, 2.4, 2.8); if (fein) { bogen(0, 13, 11, 0.4, 2.7, L, 30, { over: [L] }); for (const [x, y, r] of [[-20, 27, 2.4], [20, 22, 2], [-9, 38, 2.2], [6, 39, 2.6], [-24, 12, 1.8], [24, 12, 2]]) el(x, y, r, r * 0.8, A, hell(M)); } for (const d of [-1, 1]) { el(d * 11, 38, 7, 6.4, M); li(d * 15, 8, d * 13, 2.6, 3, M); el(d * 13, 2, 5, 2, A); } if (det) st(bez(...pu(-17, 28), ...pu(-1, 23.6), ...pu(15, 28), 0.5, 0.5), BK, { flat: 1, sep: false }); augen(-0.2, 38.4, 11, 7.4, true); },
      // ----- Echsen -----
      Schuppmaul() { el(2, 2, 25, 2.6, HZ, { flat: 2 }); bo(12, 9, 26, 6, 27, 18, 4.4, 1, M); if (fein) for (const [x, y] of [[17, 11], [22, 12], [26, 15]]) vi([x - 1.6, y, x + 1.6, y, x + 0.6, y + 3.4], A); for (const [x, f] of [[10, 2], [-3, 0]]) { li(x, 8, x - 2, 2.6, 2.6, M, f ? FERN : undefined); el(x - 3.4, 1.8, 3.4, 1.6, M, f ? FERN : undefined); } el(5, 10, 12.4, 7, M); el(4, 7, 9.4, 4.4, L, auf(M)); if (fein) for (let i = 0; i < 5; i++) vi([-2 + i * 3.6, 16, 1.6 + i * 3.6, 16, 0.4 + i * 3.6, 19.6], A); el(-7, 17, 9.4, 8.4, M); vi([-10, 18, -10, 10, -26, 10, -27.4, 14, -24, 17], M); vi([-9, 11.4, -25, 11.4, -23.4, 8, -10, 7.4], L); if (fein) { for (let i = 0; i < 5; i++) vi([-24.6 + i * 3.2, 12.4, -22 + i * 3.2, 12.4, -23.3 + i * 3.2, 9.4], WH, { flat: 0 }); st(ell(...pu(-24.6, 16.2), 0.9 * u, 0.7 * u), BK, { flat: 1, sep: false }); } for (const d of [-1, 1]) el(-7 + d * 4.6, 24.4, 4.4, 4.2, M); augen(-7.2, 24.6, 4.6, 4.8); },
      Asching() { st(ell(...pu(2, 5), 25 * u, 5.6 * u), SA); if (fein) for (const x of [-15, 4, 17]) bo(x, 24, x + 3, 29, x - 1, 34, 0.6, 0.4, WH, { flat: 2 }); bo(13, 13, 27, 12, 23, 22, 4.6, 1.2, M); for (const [x, f] of [[13, 2], [-2, 0]]) { li(x, 12, x - 3, 8.6, 2, M, f ? FERN : undefined); if (fein) for (const z of [-1.6, 0, 1.6]) li(x - 3, 8.4, x - 5.4 + z, 6.8, 0.6, M); } st(cat(ell(...pu(6, 14), 13 * u, 6.8 * u)), M); el(-10, 16.6, 10.4, 8.6, M); punkte([[4, 18, 2.4], [11, 15, 2.6], [17.6, 13.4, 1.7], [-1, 13, 1.7], [-14, 22, 1.8], [-6, 23.4, 1.6], [23, 17, 1.4]], GO); el(-11, 13, 7, 4, L, auf(M)); ges(-10.8, 16.6, 9, { zu: true, my: 0.36, mw: 0.3, laune: 'froh' }); },
      Fahl() { bo(6, 9, 22, 4, 27, 15, 6, 1.6, M); vi([8, 14, 17, 17, 28, 25, 30, 13, 22, 9], L, FERN); for (const [x, f] of [[11, 2], [-1, 0]]) { bo(x, 8, x - 1, 3, x - 5, 2, 1.7, 1.1, M, f ? FERN : undefined); } el(4, 10, 11, 7, M); for (const d of [-1, 1]) for (const [a, l] of [[0.62, 11], [0.14, 12], [-0.34, 11]]) { const w = d < 0 ? Math.PI + a : -a; bo(-8 + d * 8, 16 + a * 6, -8 + d * (8 + l * 0.7), 18 + a * 9, -8 + d * (8 + l), 21 + a * 14, 1.3, 0.8, PK, d > 0 ? FERN : undefined); if (fein) for (let i = 1; i < 4; i++) el(-8 + d * (8 + l * i / 3), 17 + a * (7 + i * 2.6) + i * 0.8, 1.5, 1.3, PK, { flat: i % 2 ? 0 : 2, sep: false }); } st(cat(ell(...pu(-8, 15.4), 11.6 * u, 8.8 * u)), M); el(-8.6, 12, 8.6, 4.4, L, auf(M)); glanz(-13.4, 20.4, 1.7, 1.3); ges(-8.6, 15.6, 9.4, { big: 0.72, ex: 0.62, my: 0.3, mw: 0.42 }); },
      Eizahn() { bo(9, 7, 23, 3, 22, 15, 4, 1.6, A); for (const d of [-1, 1]) { el(d * 6, 3.4, 5, 3.4, M, d > 0 ? FERN : undefined); if (fein) for (const z of [-2, 0, 2]) li(d * 7 + z, 1.8, d * 7.6 + z, 0.8, 0.7, WH, { flat: 0 }); } el(2, 12, 10.4, 10, A); if (fein) for (const [x, y] of [[7, 17], [10, 12], [8, 7], [4, 20]]) bogen(x, y, 3.2, 0.2, 2.9, A, 10, { over: [A] }); el(-1.6, 11, 7.4, 8.2, M); el(-2, 9.4, 5, 6, L, auf(M)); el(-2, 22, 10, 9, M); el(-6, 19, 5.4, 4, M, { sep: false }); vi([-12.4, 25, -11, 34, -6, 38, 1, 38.6, 7, 35, 8.6, 25.4, 5.4, 28, 2.6, 24.6, -0.6, 28.4, -4, 24.8, -7.4, 28.2, -10, 25], WH); if (fein) { for (const [x, y] of [[-5, 34], [3, 32.4], [-1, 36]]) el(x, y, 1.3, 1.1, A, hell(WH)); vi([-7.4, 16, -4.8, 16, -6.2, 12], WH, { flat: 0 }); } for (const d of [-1, 1]) bo(-1.6 + d * 6, 14, -1.6 + d * 9.4, 10, -1.6 + d * 5, 7.4, 1.8, 1.4, M); ges(-2.6, 20.4, 8.8, { big: 1.2, my: 0.4, mw: 0.2 }); },
      Kiemling() { el(0, 2, 23, 2.4, HZ, { flat: 2 }); if (fein) for (const x of [-20, 18, 21]) li(x, 2, x + 1.4, 10 + (x & 3), 0.5, BL); vi([5, 14, 19, 12, 28, 19, 26, 9, 28, 2, 18, 6], A); st(cat(ell(...pu(3, 11), 14 * u, 7.4 * u)), M); vi([-3, 17, 2, 31, 7, 24, 10, 29, 13, 21, 17, 23, 15, 14], A); if (fein) for (const v of [[0, 18, 3, 28], [6, 17, 10, 27], [11, 16, 16, 21]]) li(...v, 0.35, A, { over: [A], sep: false, flat: 2 }); bo(1, 9, 4, 3, -6, 2, 3, 2, A); if (fein) for (const z of [-2, 0, 2]) li(-6, 2.4, -9.4, 1.6 + z * 0.4, 0.8, A); el(-9, 12.4, 10, 8, M); el(-9.6, 9, 7.4, 4, L, auf(M)); if (fein) bogen(-1, 12, 4.6, 2, 4.2, M, 12, { over: [M] }); for (const d of [-1, 1]) el(-9 + d * 4.6, 20, 4.4, 4.2, M); if (det) st(bez(...pu(-15, 10.6), ...pu(-9.6, 7.6), ...pu(-4.4, 10.6), 0.3, 0.3), BK, { flat: 1, sep: false }); augen(-9.2, 20.4, 4.6, 5); },
      Tarnelo() { bo(-28, 9, 0, 14, 29, 7, 2.8, 2.2, HZ); bo(14, 9, 20, 17, 27, 17, 1.5, 0.9, HZ); bla(27, 17, -0.4, 11, 3.6); bla(-24, 11, UP - 0.5, 9, 3); bla(22, 6.6, 0.8, 9, 3); for (const [x, f] of [[13, 2], [5, 2], [-7, 0], [10, 0]]) { li(x, 20, x - 1.4, 13, 2, M, f ? FERN : undefined); el(x - 2, 12.6, 2.8, 1.9, M, f ? FERN : undefined); } const sp = []; for (let i = 0; i < 46; i++) { const a = -1.9 + i * 0.235, r = 9.6 * (1 - i / 52); sp.push(...ell(...pu(23 + Math.cos(a) * r, 26 + Math.sin(a) * r), (2.6 - i * 0.038) * u, (2.6 - i * 0.038) * u)); } st(sp, M); st(cat(ell(...pu(4, 25), 16 * u, 10.6 * u)), M); el(2, 20, 12, 5.4, L, auf(M)); if (fein) { for (let i = 0; i < 8; i++) vi([-9 + i * 3.4, 33.4 - Math.abs(i - 3) * 0.9, -5.6 + i * 3.4, 33.4 - Math.abs(i - 3) * 0.9, -7 + i * 3.4, 38 - Math.abs(i - 3) * 0.9], A); for (const [x, y, a] of [[8, 28, -0.4], [14, 24, 0.5], [2, 30, -0.9]]) { blatt(x, y, a, 7, 2.4, BL, { over: [M], sep: false, flat: 0 }); li(x, y, x + Math.cos(a) * 6, y - Math.sin(a) * 6, 0.3, BL, { over: [BL], sep: false, flat: 2 }); } } st(cat(ell(...pu(-13, 29), 11 * u, 8.6 * u), poly([...pu(-12, 35), ...pu(-1, 45), ...pu(-3, 27)])), M); if (fein) { bo(-23, 26, -27, 20, -23, 16, 0.9, 0.9, PK, { flat: 0 }); el(-22.6, 15.6, 2, 1.7, PK, { flat: 0 }); } if (det) st(bez(...pu(-23.4, 26.4), ...pu(-15, 23.4), ...pu(-6, 27), 0.35, 0.35), BK, { flat: 1, sep: false }); el(-13, 32, 6, 6, A); if (fein) bogen(-13, 32, 4.4, 0, 6.28, A, 26, { over: [A] }); const p = pu(-13.4, 32.2); face = { x: p[0], y: p[1], hr: 9 * u, single: true, noMouth: true }; },
      'Äonechs'() { bo(16, 14, 34, 10, 31, 26, 7, 1.6, M); for (const [x, f] of [[20, 2], [-3, 2], [15, 0], [-8, 0]]) { bo(x, 14, x + 2, 7, x - 1, 3.6, 4.2, 3.4, M, f ? FERN : undefined); el(x - 2, 2.2, 5, 2.4, M, f ? FERN : undefined); if (fein) for (const z of [-2.6, 0, 2.6]) li(x - 4 + z, 2, x - 5 + z, 0.8, 0.8, WH, { flat: 0 }); } for (const [x, y, w, h] of [[-4, 28, 5, 14], [4, 31, 6, 20], [13, 30, 5.6, 16], [21, 25, 4.6, 12], [28, 20, 3.4, 8]]) { vi([x - w, y - 5, x + w, y - 5, x + w * 0.7, y + h * 0.6, x + 1, y + h, x - w * 0.6, y + h * 0.5], X); if (fein) li(x - w * 0.3, y - 3, x, y + h * 0.7, 0.5, X, { over: [X], sep: false, flat: 0 }); } st(cat(ell(...pu(7, 19), 20 * u, 11.6 * u)), M); el(5, 13, 15, 5.6, L, auf(M)); if (fein) for (const v of [[-3, 25, 1, 19], [1, 19, -2, 15], [12, 26, 9, 20], [9, 20, 13, 16], [21, 22, 18, 17]]) li(...v, 0.5, X, hell(M)); bo(-8, 24, -14, 30, -18, 32, 8, 7, M); st(cat(ell(...pu(-19, 33), 11.6 * u, 8.6 * u), ell(...pu(-28, 30), 7 * u, 5.4 * u)), M); for (const [x, y, x1, y1, f] of [[-12, 38, 0, 50, 2], [-17, 40, -8, 53, 0]]) bo(x, y, x + 5, y + 2, x1, y1, 2.4, 0.7, SA, f ? FERN : undefined); if (fein) for (const [x, l] of [[-29, 9], [-25, 12], [-21, 10], [-17, 7]]) bo(x, 27, x - 0.6, 24, x + 1.4, 27 - l, 1.2, 0.4, WH, { flat: 2 }); if (det) st(bez(...pu(-34, 28.6), ...pu(-26, 26.4), ...pu(-14, 29.6), 0.4, 0.4), BK, { flat: 1, sep: false }); el(-20.4, 35, 5, 4.4, L, { over: [M], sep: false }); const p = pu(-20.6, 35); face = { x: p[0], y: p[1], hr: 9.6 * u, single: true, noMouth: true }; },
      // ----- Schnecken und Muscheln -----
      Kriechhaus() { st(cat(ell(...pu(1, 3.4), 21 * u, 3.6 * u)), L); bo(-10, 5, -17, 8, -15, 15, 4.4, 4, L); for (const [d, y] of [[2.6, 27], [-3, 26]]) { li(-15 + d * 0.5, 17, -15 + d * 1.6, y, 0.9, L, d > 0 ? FERN : undefined); } el(-15, 14, 7.2, 6.6, L); el(5, 16, 12.6, 12.4, M); if (fein) bogen(5, 16, 9, -0.7, 2.3, M, 24, { over: [M] }); vi([1, 5.4, 9, 5.4, 9, 12.6, 1, 12.6], HZ); el(5, 12.6, 4, 3.4, HZ, { sep: false }); if (fein) { el(7.6, 9, 0.7, 0.7, GO, { flat: 0, sep: false }); for (const [x, y] of [[-2, 19.4], [11.4, 19]]) { el(x, y, 2.6, 2.6, GO, { flat: 0 }); li(x - 2.6, y, x + 2.6, y, 0.3, HZ, { over: [GO], sep: false, flat: 0 }); li(x, y - 2.6, x, y + 2.6, 0.3, HZ, { over: [GO], sep: false, flat: 0 }); } } vi([-3, 25.4, 5, 34, 13, 25.4], A); vi([9.6, 29, 12.6, 29, 12.6, 35, 9.6, 35], SA); if (fein) for (const [x, y, r] of [[12, 38, 1.4], [14.4, 41.6, 1.8]]) el(x, y, r, r * 0.9, WH, { flat: 2 }); for (const [x, y] of [[-10.6, 28], [-19.6, 27]]) el(x, y, 2.6, 2.6, WH, { flat: 0 }); if (!B) for (const [x, y] of [[-10.9, 28], [-19.9, 27]]) { st(ell(...pu(x, y), 1.5 * u, 1.7 * u), BK, { flat: 1, sep: false }); if (fein) P.set1(...pu(x - 0.6, y + 0.7), WH, 0); } if (det) { kopfWerk(...pu(-15.6, 14), 7 * u, 0, 'froh').maul(0, 0.2, 0.32); for (const d of [-1, 1]) st(ell(...pu(-15.6 + d * 4.6, 12.6), 1.3 * u, 0.8 * u), PK, { over: [L], sep: false, flat: 0 }); } face = null; head = { x: pu(-15, 14)[0], y: pu(-15, 14)[1], rx: 7 * u, ry: 7 * u }; },
      Spiralon() { st(cat(ell(...pu(1, 4), 31 * u, 4.4 * u)), L); if (fein) for (let i = 0; i < 9; i++) el(-24 + i * 6.4, 1.6, 3, 1.4, L, { flat: 2 }); bo(-13, 6, -24, 14, -21, 26, 6, 5, L); const ring = [[8, 24, 20], [6, 27, 15], [4.4, 29.4, 10.6], [3.4, 31, 7], [2.8, 32, 4]]; ring.forEach(([x, y, r], i) => el(x, y, r, r * 0.95, i % 2 ? A : M)); if (fein) { for (let i = 0; i < 10; i++) { const a = -0.9 + i * 0.32; vi([8 + Math.cos(a) * 19, 24 + Math.sin(a) * 18, 8 + Math.cos(a + 0.12) * 19, 24 + Math.sin(a + 0.12) * 18, 8 + Math.cos(a + 0.06) * 24.6, 24 + Math.sin(a + 0.06) * 23.6], i % 2 ? WH : A); } for (const [x, y] of [[20, 12], [24, 20], [22, 32], [-6, 12]]) el(x, y, 1.6, 1.5, WH, { flat: 0 }); bo(-20, 1, -28, 1, -33, 3, 0.6, 0.4, WA, { flat: 0 }); } for (const [x, y, f] of [[-13, 47, 2], [-27, 46, 0]]) { bo(-20 + (f ? 2 : -2), 30, (x - 20) / 2 - (f ? 0 : 1), 38, x, y, 1.4, 1.1, L, f ? FERN : undefined); el(x, y + 1, 3, 3, X, { flat: 0 }); glanz(x - 0.8, y + 2, 0.8, 0.8); } el(-21, 27, 9.4, 8.4, L); for (const d of [-1, 1]) bo(-21 + d * 5, 21, -21 + d * 9, 17, -21 + d * 8, 13, 1.1, 0.7, L); ges(-21.4, 27, 9, { my: 0.4 }); },
      Klappschal() { el(0, 2, 17, 2.2, SA); st(cat(ell(...pu(0, 8), 14 * u, 6.8 * u)), A); el(0, 12, 12, 5.4, BK, { flat: 1 }); hutPilz(0, 14, 15.4, 16, M, 2); if (fein) { for (const x of [-10, -5, 0, 5, 10]) bo(0, 29, x * 0.9, 25, x * 1.24, 14.6, 0.4, 0.4, M, { over: [M], sep: false, flat: 2 }); for (let i = 0; i < 8; i++) el(-13.4 + i * 3.8, 13.6, 2.2, 1.6, M, { flat: i % 2 ? 0 : 2 }); for (const [x, y, r] of [[17, 14, 1.4], [19, 19, 1], [-17, 22, 1.2]]) el(x, y, r, r, WA, { flat: 0 }); bla(-13, 3, UP - 0.4, 9, 1.8, BL); } if (det) { for (const d of [-1, 1]) { el(d * 5, 9.4, 3.3, 3.4, GO, { flat: 0, sep: false }); st(ell(...pu(d * 5 - 0.4, 9.4), 1.7 * u, 2.3 * u), BK, { flat: 1, sep: false }); P.set1(...pu(d * 5 - 1.3, 10.6), WH, 0); P.set1(...pu(d * 5 - 0.9, 10.6), WH, 0); } } face = null; head = { x: cx, y: gy - 14 * u, rx: 13 * u, ry: 10 * u }; },
      Perlmuta() { el(0, 3, 28, 3.6, SA); hutPilz(0, 12, 27, 42, A, 2.2); if (fein) for (const x of [-22, -15, -8, 0, 8, 15, 22]) bo(x * 0.25, 13, x * 0.8, 34, x * 0.86, 52 - Math.abs(x) * 0.62, 0.5, 0.5, A, { over: [A], sep: false, flat: 2 }); for (let i = 0; i < 9; i++) { const a = 0.24 + i / 8 * 2.66; el(Math.cos(a) * 25, 15 + Math.sin(a) * 37, 4.6, 4, A, { flat: i % 2 ? 0 : 2, sep: false }); } st(ell(...pu(0, 17), 23 * u, 9 * u), PK, { flat: 0 }); st(ell(...pu(0, 18), 19 * u, 6.4 * u), PK, { over: [PK], sep: false, flat: 2 }); el(0, 28, 12.6, 12.4, WH); el(2.4, 25.4, 9, 8, L, { over: [WH], sep: false }); glanz(-5, 34.6, 2.8, 2.2); if (fein) el(-5, 34.6, 2.8, 2.2, WH, { over: [WH], sep: false, flat: 0 }); st(cat(ell(...pu(0, 9), 27 * u, 8 * u)), M); if (fein) { for (const x of [-20, -13, -6.6, 0, 6.6, 13, 20]) bo(x * 0.3, 2, x * 0.8, 8, x, 13.6 - Math.abs(x) * 0.12, 0.4, 0.4, M, { over: [M], sep: false, flat: 2 }); for (let i = 0; i < 10; i++) el(-23 + i * 5.1, 14 - Math.abs(i - 4.5) * 0.5, 3, 2, M, { flat: i % 2 ? 0 : 2 }); for (const [x, y, r] of [[-20, 32, 2.4], [21, 36, 3], [16, 52, 2]]) funke(x, y, r); bla(-24, 4, UP - 0.3, 13, 2.2, BL); bla(24, 4, UP + 0.4, 11, 2, BL); } ges(-0.6, 28, 10.4, { my: 0.38 }); },
      // ----- Igel und Graeber -----
      Buddel() { el(2, 2.6, 22, 3.4, HZ, { flat: 2 }); if (fein) for (const [x, y, r] of [[-20, 4, 2.6], [20, 5, 3.2], [15, 3, 2.6], [24, 3, 2]]) el(x, y, r, r * 0.8, HZ); el(1, 14, 13, 12.4, M); el(-1, 10, 8.6, 7.6, L, auf(M)); for (const d of [-1, 1]) { el(d * 6.4 + 1, 3, 4.6, 2.4, PK); bo(1 + d * 10, 15, 1 + d * 17, 15, 1 + d * 16, 20, 3.2, 3, M, d > 0 ? FERN : undefined); el(1 + d * 16.4, 21.4, 4.6, 3.6, PK, d > 0 ? { flat: 2 } : undefined); if (fein) for (const z of [-3, 0, 3]) vi([1 + d * 16.4 + z - 1.1, 23, 1 + d * 16.4 + z + 1.1, 23, 1 + d * 18 + z * 1.4, 29], WH, { flat: 0 }); } el(17.6, 32, 3.4, 3.4, GO); if (fein) el(17.6, 32, 1.8, 1.8, GO, { over: [GO], sep: false, flat: 2 }); el(-3, 17, 7.6, 4.6, L, auf(M)); el(-3.6, 17, 3.6, 2.8, PK); if (fein) for (let i = 0; i < 6; i++) li(-3.6, 17, -3.6 + Math.cos(i * 1.047) * 5.2, 17 + Math.sin(i * 1.047) * 4.2, 0.6, PK, { flat: 0 }); ges(-2.4, 20.4, 8.4, { big: 0.7, ex: 0.7, my: 0.86, mw: 0.2 }); },
      Stups() { for (const [x, f] of [[9, 2], [-4, 0], [5, 0]]) el(x, 1.8, 3, 1.8, A, f ? FERN : undefined); st(cat(ell(...pu(4, 11), 13 * u, 10 * u)), M); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const a = -0.25 + i * 0.42 + r * 0.14, R = 13 - r * 3.4; li(4 + Math.cos(a) * (R - 4), 11 + Math.sin(a) * (R - 5), 4 + Math.cos(a - 0.1) * (R + 3), 11 + Math.sin(a - 0.1) * (R + 1), 0.7, WH, { flat: r % 2 ? 2 : 0 }); if (fein) el(4 + Math.cos(a - 0.1) * (R + 3.4), 11 + Math.sin(a - 0.1) * (R + 1.4), 1.2, 1.2, [X, PK, GO][(i + r) % 3], { flat: 0 }); } st(cat(ell(...pu(-7, 9), 8.4 * u, 7.4 * u), poly([...pu(-9, 12), ...pu(-20, 7), ...pu(-9, 4)])), L); el(-19.4, 7.4, 2.2, 2, BK, { flat: 1 }); if (fein) P.set1(...pu(-20, 8.2), WH, 0); for (const [x, f] of [[-2, 2], [-9, 0]]) el(x, 16, 2.8, 2.8, L, f ? FERN : undefined); if (det) { st(ell(...pu(-4, 6), 1.6 * u, 0.9 * u), PK, { over: [L], sep: false, flat: 0 }); li(-15, 4.8, -11, 4.4, 0.3, BK, { flat: 1, sep: false }); } const p = pu(-9, 10.6); face = { x: p[0], y: p[1], hr: 8 * u, single: true, noMouth: true, big: 1.2 }; },
      Nadelrund() { for (const [x, f] of [[17, 2], [-6, 2], [11, 0], [-11, 0]]) { li(x, 9, x - 1, 3, 3, A, f ? FERN : undefined); el(x - 2, 2, 4.4, 2, A, f ? FERN : undefined); } for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const a = -0.3 + i * 0.3 + r * 0.13, R = 27 - r * 5.6; const x0 = 5 + Math.cos(a) * (R - 11), y0 = 21 + Math.sin(a) * (R - 12), x1 = 5 + Math.cos(a - 0.06) * (R + 3), y1 = 21 + Math.sin(a - 0.06) * (R + 1), nx = -Math.sin(a) * 2, ny = Math.cos(a) * 2; vi([x0 - nx, y0 - ny, x0 + nx, y0 + ny, x1, y1], r % 2 ? M : WH, r === 0 && i % 2 ? FERN : undefined); } st(cat(ell(...pu(4, 17), 19 * u, 13 * u)), M, { over: [M, WH], sep: false }); st(cat(ell(...pu(5, 14), 17 * u, 9.4 * u)), M); for (let i = 0; i < 6; i++) { const x = -6 + i * 5, y = 27 - Math.abs(i - 2) * 1.4; vi([x - 2, y - 9, x + 2, y - 9, x + 3, y + 3], i % 2 ? M : WH); } st(cat(ell(...pu(-15, 18), 11 * u, 10 * u), poly([...pu(-17, 22), ...pu(-32, 14), ...pu(-17, 9)])), L); el(-31, 14.6, 3, 2.7, BK, { flat: 1 }); if (fein) P.set1(...pu(-31.8, 15.6), WH, 0); for (const [x, f] of [[-7, 2], [-17, 0]]) { el(x, 28, 4, 4, A, f ? FERN : undefined); if (fein && !f) el(x, 28, 2, 2, PK, { flat: 0, sep: false }); } vi([-14, 26, -3, 27, -4, 34, -11, 38, -16, 32], M); if (det) { st(bez(...pu(-27, 10.6), ...pu(-21, 8.6), ...pu(-15, 11.6), 0.4, 0.4), BK, { flat: 1, sep: false }); } const p = pu(-18.6, 19); face = { x: p[0], y: p[1], hr: 10.4 * u, single: true, noMouth: true }; },
      // ----- Pinguine -----
      Watschel() { el(6, 1.8, 4.4, 1.8, GO); bo(-4, 5, -9, 3, -12, 6, 1.8, 1.8, GO); el(0, 14, 11, 12.6, M); el(-1, 11.6, 8, 9.6, WH, auf(M)); for (const [d, y] of [[-1, 24], [1, 21]]) bo(d * 8, 16, d * 15, 17, d * 18, y, 2.6, 1.6, M, d > 0 ? FERN : undefined); if (fein) for (const [x, a] of [[-2, -0.5], [0.6, 0], [3, 0.5]]) li(x, 26, x + a * 6, 32, 0.8, M); st(ell(...pu(-1, 18), 8.6 * u, 6.4 * u), WH, { over: [M], sep: false }); if (fein) for (const [x, y, x1, y1] of [[-17, 4, -21, 7], [-18, 1.6, -23, 2.4], [14, 3, 19, 5]]) li(x, y, x1, y1, 0.6, WA, { flat: 0 }); vi([-4, 17.4, 2.4, 17.4, -1, 13.4], GO); ges(-0.8, 18.6, 9, { stumm: true, big: 1.25 }); },
      Rutschwin() { for (const [x, y, r] of [[22, 5, 4], [28, 8, 3], [26, 3, 3.4], [31, 4, 2]]) el(x, y, r, r * 0.8, WH, { flat: r > 3 ? 0 : 2 }); el(0, 1.6, 27, 1.7, WA, { flat: 0 }); for (const y of [9, 14]) { bo(18, y, 25, y + 1, 26, y + 4, 1.8, 1.8, GO, y > 10 ? FERN : undefined); } st(cat(ell(...pu(3, 10.6), 19 * u, 9 * u)), M); el(0, 6, 16, 4.4, WH, auf(M)); bo(5, 14, 14, 24, 20, 25, 3.4, 1.8, M); bo(-3, 8, 2, 1, 9, 3, 2.6, 1.6, M); el(-13, 17, 10.4, 9.8, M); st(ell(...pu(-14, 14.6), 8.4 * u, 6.8 * u), WH, { over: [M], sep: false }); bo(-6, 10, -10, 7, -17, 8.4, 2, 2, PK); bo(-5, 11, 6, 16, 14, 13, 2, 1.4, PK); if (fein) bo(-5, 11, 6, 20, 13, 20, 1.8, 1.2, PK, FERN); vi([-17.4, 14, -11, 14, -14.6, 10], GO); st(cat(rect(...pu(-23, 23.6), 20 * u, 3 * u)), A); for (const d of [-1, 1]) { el(-13.6 + d * 4.4, 22.4, 4.2, 3.8, A); el(-13.6 + d * 4.4, 22.4, 2.8, 2.5, X, { flat: 0, sep: false }); } if (fein) for (const v of [[24, 16, 31, 17], [22, 21, 29, 23]]) li(...v, 0.5, WA, { flat: 0 }); ges(-13.6, 16.6, 8.8, { stumm: true, big: 1, laune: 'froh' }); },
      Eisfrack() { for (const d of [-1, 1]) { el(d * 7, 2, 6, 2.2, GO); } vi([-12, 14, 12, 14, 19, 1, 6, 9, 0, 6, -6, 9, -19, 1], BK, { flat: 0 }); st(cat(ell(...pu(0, 21), 15.6 * u, 18.6 * u)), M); st(cat(ell(...pu(0, 18), 10.4 * u, 16 * u)), WH); vi([-11, 35, -15.4, 22, -11.6, 8, -4.6, 20], BK, { flat: 0 }); vi([11, 35, 15.4, 22, 11.6, 8, 4.6, 20], BK, { flat: 1 }); if (fein) for (const y of [21, 16, 11]) el(0, y, 1, 1, GO, { flat: 0, sep: false }); bo(-13, 30, -22, 24, -6, 20, 3.2, 2.4, M); bo(13, 30, 24, 28, 25, 20, 3.2, 2.2, M, FERN); li(26, 2, 25, 27, 0.9, X); if (fein) el(25, 28.6, 2.4, 2.4, X, { flat: 0 }); el(0, 41, 11, 10, M); st(cat(ell(...pu(-4, 40), 6 * u, 6.6 * u), ell(...pu(4, 40), 6 * u, 6.6 * u)), WH, { over: [M], sep: false }); vi([0, 31.6, -7, 35, -7, 28], PK); vi([0, 31.6, 7, 35, 7, 28], PK); el(0, 31.6, 1.8, 1.8, PK, { flat: 2 }); vi([-3.6, 39, 3.6, 39, 0, 33.6], GO); vi([-7.6, 49, 7.6, 49, 8.4, 61, -8.4, 61], X); el(0, 49, 12.4, 2.2, X); if (fein) { vi([-7.8, 50.6, 7.8, 50.6, 7.9, 53, -7.9, 53], PK, { sep: false }); li(-5, 54, -5.4, 60, 0.6, X, { over: [X], sep: false, flat: 0 }); } if (det) { bogen(4.6, 41.6, 4.4, 0, 6.28, GO, 26, { flat: 0 }); bo(8.6, 39.6, 11, 35, 8, 30, 0.35, 0.35, GO, { flat: 0 }); } ges(-0.2, 41, 9.6, { stumm: true, big: 0.92 }); },
      // ----- Die Grossen -----
      Tiefenwal() { bo(18, 24, 33, 22, 31, 41, 7, 2.6, M); vi([30, 40, 20, 50, 27, 48.4, 31, 44, 37, 47, 40, 41], M); st(cat(ell(...pu(-3, 24), 29 * u, 18.6 * u)), M); st(ell(...pu(-8, 13), 25 * u, 10 * u), L, { over: [M], sep: false }); if (fein) for (let i = 0; i < 7; i++) bo(-31 + i * 5, 17 - i * 0.6, -28 + i * 5, 10, -20 + i * 5.4, 7 - Math.abs(i - 3) * 0.3, 0.35, 0.35, L, { over: [L], sep: false, flat: 2 }); bo(-4, 12, 4, 3, 16, 5, 5, 2, A); bo(-12, 9, -8, 3, -2, 3, 3.4, 1.6, A, FERN); punkte([[-14, 38, 1.7], [-2, 40, 2.1], [11, 36, 1.8], [18, 28, 1.6], [4, 33, 1.3], [-20, 34, 1.2], [23, 24, 1.1], [12, 29, 1]], X); vi([-9, 41, 9, 41, 6, 46, -7, 46], HZ); li(0, 45, 0, 59, 0.8, HZ); vi([0.6, 58, 9.4, 53, 0.6, 48], WH); vi([-0.6, 56, -6, 50, -0.6, 49], WH, { flat: 2 }); if (fein) { vi([0, 60, 5, 61.4, 0, 63], PK, { flat: 0 }); el(-4, 43.4, 0.9, 0.9, GO, { flat: 0, sep: false }); el(3, 43.4, 0.9, 0.9, GO, { flat: 0, sep: false }); for (const [x, y] of [[-25, 31], [-22, 28], [-27, 26]]) el(x, y, 1.6, 1.4, SA); } if (det) st(bez(...pu(-31, 21), ...pu(-22, 17), ...pu(-8, 21), 0.5, 0.5), BK, { flat: 1, sep: false }); const p = pu(-15.6, 26); face = { x: p[0], y: p[1], hr: 10 * u, single: true, noMouth: true, big: 0.9 }; },
      Tiefatem() { const st1 = [[-27, 6, 10], [-14, 4.6, 11], [0, 4, 12], [14, 4.6, 11], [27, 6, 10]]; for (const [x, y, r] of st1) el(x, y, r, r * 0.55, WH, { flat: 2, sep: false }); bo(20, 17, 37, 14, 33, 31, 7, 2.6, M); vi([32, 30, 23, 40, 29, 38, 33, 34, 38, 39, 41, 32], M); st(cat(ell(...pu(-1, 25), 31 * u, 21 * u)), M); st(ell(...pu(-6, 14), 26 * u, 11 * u), L, { over: [M], sep: false }); if (fein) for (let i = 0; i < 7; i++) bo(-30 + i * 5.6, 18 - i * 0.6, -27 + i * 5.6, 11, -18 + i * 5.6, 7, 0.4, 0.4, L, { over: [L], sep: false, flat: 2 }); if (fein) { el(12, 34, 7, 7, X, hell(M)); el(15, 36, 6, 6, M, { over: [X], sep: false }); for (const [x, y, r] of [[-8, 42, 1.8], [2, 40, 1.4], [22, 27, 1.7], [-20, 38, 1.4], [6, 25, 1.2], [18, 20, 1.2]]) funkeAuf(x, y, r); } bo(-2, 13, 8, 5, 19, 9, 5.4, 2.2, A); vi([-20, 42, 6, 47, 2, 55, -6, 60, -14, 55], A); bo(-6, 58, 8, 60, 12, 48, 3, 1.4, A); el(12.4, 46, 3.4, 3.2, WH, { flat: 0 }); for (let i = 0; i < 7; i++) el(-20 + i * 4.4, 42 + i * 0.86, 3.2, 2.6, WH, { flat: i % 2 ? 0 : 2 }); for (const [x, y, r] of st1) el(x - 5, y - 1.6, r * 0.8, r * 0.42, WH, { sep: false, flat: 0 }); if (det) st(bez(...pu(-31, 22), ...pu(-21, 17), ...pu(-6, 22), 0.5, 0.5), BK, { flat: 1, sep: false }); if (fein) for (const [x, y, r] of [[-36, 31, 1.8], [-39, 38, 2.6], [-35, 46, 3.4]]) bogen(x, y, r, 0, 6.28, X, 18, { flat: 0 }); const p = pu(-15, 28); face = { x: p[0], y: p[1], hr: 11 * u, single: true, noMouth: true, big: 1 }; },
      // ----- Kleine Voegel -----
      Tschilp() { beinV(3, 6); beinV(-3, 6); for (const a of [-0.5, -0.15]) st(leaf(...pu(9, 14), a, 9 * u, 2.2 * u), A); el(0, 14.6, 11.6, 11, M); el(-2.4, 11, 8, 6.8, L, auf(M)); for (const [x, a, l] of [[-1, UP - 0.7, 8], [1.4, UP - 0.1, 10], [3.6, UP + 0.6, 7]]) st(leaf(...pu(x, 24), a, l * u, 1.9 * u), M); for (const [x, y, a] of [[9, 17, -0.75], [10, 14, -0.2], [9, 11, 0.4]]) st(leaf(...pu(x - 5, y), a, 13 * u, 3 * u), A, { cx: pu(x, y)[0], cy: pu(x, y)[1] }); if (fein) for (const [x, y, a] of [[-15, 27, 0.6], [17, 29, -0.5], [-18, 9, 1.2]]) st(leaf(...pu(x, y), a, 6 * u, 1.5 * u), M, { flat: 0 }); schnabel(-10, 16.6, 5, 2.2, GO, 1); auge1(-5.2, 18, 9.6, 1.25); },
      'Schnäbel'() { beinV(4, 7); beinV(-1, 7); bla(9, 14, 0.15, 11, 2.4, A); st(cat(ell(...pu(3, 14), 9.6 * u, 8.6 * u)), M); el(1, 11.4, 6, 5.4, L, auf(M)); bla(5, 16, 0.5, 11, 3.4, A); el(-3, 23, 8, 7.6, M); el(-4.4, 21.6, 5, 4.8, L, auf(M)); vi([-8, 28, -15, 30, -23, 26, -25.6, 19, -21, 20.6, -8, 19], GO); vi([-8, 21.6, -20, 21.4, -17, 18.4, -8, 18], PK); if (fein) { vi([-19.6, 28.4, -23, 26, -25.6, 19, -21.4, 20.8], BK, { flat: 0, sep: false }); bo(-12, 29, -13.4, 25, -12, 21, 0.5, 0.5, GO, { over: [GO], sep: false, flat: 2 }); } for (const a of [UP + 0.3, UP + 0.9]) bla(0, 29, a, 7, 1.8, A); el(-19, 5, 4.6, 4.4, PK); bla(-18, 9, -0.7, 6, 1.8); if (fein) for (const [x, y] of [[-26, 13], [-13, 12]]) funke(x, y, 1.7, WH); auge1(-4.6, 24, 8.6, 1.15); },
      'Träller'() { beinV(4, 7); beinV(-1, 7); for (const a of [0.75, 0.45, 0.15]) st(leaf(...pu(9, 13), a, 13 * u, 2.4 * u), A, a > 0.6 ? FERN : undefined); st(cat(ell(...pu(2, 15), 10 * u, 9.6 * u)), M); el(-3, 14.6, 7.6, 8, L, auf(M)); st(leaf(...pu(3, 18), 0.4, 13 * u, 4 * u), A); bo(-1, 20, -4, 27, -6, 28, 6.4, 7, M); vi([-10, 32, -19, 39, -13, 28.6], GO); vi([-12, 28.6, -20.4, 29, -12, 24.4], GO, FERN); if (fein) { el(-13.4, 30, 1.8, 1.4, PK, { flat: 0, sep: false }); noten([[-24, 36], [-28, 25], [-21, 45]]); } for (const [x, a] of [[-4, UP - 0.1], [-1, UP + 0.4], [1, UP + 0.9]]) st(leaf(...pu(x, 33.4), a, 7 * u, 2 * u), PK); auge1(-5.6, 30, 8, 1.1, true); },
      Sirrflug() { for (const [a, l, f] of [[UP + 0.2, 20, 2], [UP + 0.62, 20, 2], [UP - 0.2, 18, 0], [UP + 0.42, 21, 0]]) { st(leaf(...pu(3, 21), a, l * u, 4 * u), WH, { flat: f }); } if (fein) for (const [r, a0, a1] of [[23, -2.1, -1.3], [26, -1.9, -1.2]]) bogen(3, 21, r, a0, a1, X, 22, { flat: 0 }); for (const a of [1.05, 0.7]) st(leaf(...pu(6, 13), a, 12 * u, 1.9 * u), A); st(cat(ell(...pu(2, 18), 7.4 * u, 8 * u)), M); el(-0.6, 16.6, 5, 6, L, auf(M)); el(-3, 27, 7.4, 7, M); vi([-9, 23.4, 3, 23.4, 0, 19.6, -7, 20], X); li(-9.6, 27, -23, 25, 0.8, BK, { flat: 0 }); bo(-25, 0, -29, 9, -27, 17, 0.9, 0.8, BL); bla(-27, 6, 0.1, 8, 2, BL); bluete(-27, 22, 6.4, 5, PK, GO, 0.3); auge1(-4.6, 28, 8, 1.15); },
      'Gründel'() { el(2, 2.4, 22, 3, WA, { flat: 0 }); bla(12, 10, -0.8, 9, 2.6, M); st(cat(ell(...pu(4, 9), 13 * u, 8 * u)), M); el(1, 6, 9, 4, L, auf(M)); st(leaf(...pu(3, 11), -0.12, 13 * u, 4.4 * u), A); el(-5, 20.6, 9.4, 9, M); el(-9.4, 17.6, 4, 3, L, auf(M)); vi([-12, 23, -22, 24.4, -23, 21.6, -12, 19.4], GO); vi([-12, 18.6, -20.6, 17, -20, 14.6, -11, 16], GO, FERN); for (const a of [UP + 0.1, UP + 0.6, UP + 1.1]) st(leaf(...pu(-3, 28), a, 7 * u, 1.7 * u), A); if (fein) { for (const v of [[-26, 25, -30, 28], [-26.4, 20.6, -31, 20.6], [-25, 16, -29, 13]]) li(...v, 0.5, BK, { flat: 0 }); el(-16, 2, 4, 0.8, WH, { flat: 0, sep: false }); el(16, 2.4, 3.4, 0.7, WH, { flat: 0, sep: false }); } auge1(-7, 22, 9, 1.2); },
      Krah() { beinV(5, 7, BK); beinV(0, 7, BK); for (const a of [0.5, 0.2]) st(leaf(...pu(9, 13), a, 14 * u, 3 * u), M, a > 0.4 ? FERN : undefined); st(cat(ell(...pu(3, 15), 10.6 * u, 9 * u)), M); el(0, 12.4, 7, 6, L, auf(M)); for (const a of [0.75, 0.5, 0.25]) st(leaf(...pu(2, 19), a, 14 * u, 3 * u), A); el(-4, 25, 8.8, 8.4, M); for (const [x, a, l] of [[-7, UP - 0.5, 6], [-4, UP - 0.1, 9], [-1, UP + 0.4, 8], [2, UP + 0.9, 7]]) st(leaf(...pu(x, 31), a, l * u, 1.8 * u), M); vi([-11, 28, -24, 24.6, -11, 21], BK, { flat: 0 }); el(-23, 20, 4, 4, GO); if (fein) { el(-23, 20, 2.7, 2.7, GO, { flat: 2, sep: false }); for (const [a, b] of [[-1, 0.8], [1, 0.8], [-1, -0.8], [1, -0.8]]) el(-23 + a, 20 + b, 0.5, 0.5, BK, { flat: 1, sep: false }); funke(-27, 26, 2.2, WH); } auge1(-6, 26.4, 9, 1.2); },
      Glimmspatz() { st(flameForm(16, 14, 5.4, 19), E); st(flameForm(16, 13.4, 3, 11), GO, { over: [E], sep: false, flat: 0 }); beinV(2, 8, HZ); beinV(-2, 8, HZ); st(leaf(...pu(5, 19), -0.95, 20 * u, 5 * u), A, FERN); st(cat(ell(...pu(2, 15), 10.4 * u, 8.8 * u)), M); el(-1, 12.4, 7, 6, L, auf(M)); st(leaf(...pu(-1, 18), UP + 0.32, 19 * u, 5 * u), A); if (fein) for (const t of [0.4, 0.7]) li(-1 + t * 5, 18 + t * 15, 2.4 + t * 5, 17 + t * 14, 0.5, E, { over: [A], sep: false, flat: 0 }); el(-7, 21.6, 8.2, 7.6, M); el(-9, 19.4, 5, 4, L, auf(M)); schnabel(-14.6, 21, 5, 2, HZ, 1); if (fein) for (const [x, y, r] of [[25, 32, 1.4], [10, 40, 1.1], [23, 9, 1.2], [-18, 32, 1.1]]) el(x, y, r, r * 1.2, E, { flat: 0 }); auge1(-8.6, 22.6, 8.8, 1.2); },
      Funkspatz() { li(-23, 6, 24, 6, 0.7, BK, { flat: 0 }); vi([15, 9, 19, 9, 18.4, 0, 15.6, 0], HZ); for (const x of [-3, 3]) { li(x, 6, x, 10, 0.8, GO); el(x, 6.6, 2, 1.1, GO); } vi([10, 15, 18, 19, 16, 14.6, 25, 15, 14, 9, 16, 12.4, 8, 10], X, { flat: 0 }); st(cat(ell(...pu(1, 17), 10.4 * u, 9.6 * u)), M); el(-1.6, 14.4, 7, 6.4, L, auf(M)); vi([2, 22, 13, 27, 10, 22.4, 17, 22, 5, 13], A); el(-4, 26, 8.8, 8, M); vi([-6, 32, -10, 41, -4.6, 36.6, -3, 44, 0, 36, 5, 40, 1.6, 31], X, { flat: 0 }); schnabel(-12, 25, 5, 2, GO, 1); if (fein) for (const v of [[-20, 8, -17, 11, -19, 12, -16, 15], [9, 8, 12, 11, 10, 12, 13, 15]]) { li(v[0], v[1], v[2], v[3], 0.4, X, { flat: 0 }); li(v[2], v[3], v[4], v[5], 0.4, X, { flat: 0 }); li(v[4], v[5], v[6], v[7], 0.4, X, { flat: 0 }); } auge1(-6, 27, 8.8, 1.2); },
      Scharte() { beinV(4, 7, GO); beinV(-1, 7, GO); for (const [a, l] of [[0.55, 15], [0.3, 17], [0.05, 15]]) { const p = pu(8, 14); st(poly([p[0], p[1] - 2 * u, p[0] + Math.cos(a) * l * u, p[1] + Math.sin(a) * l * u, p[0], p[1] + 2 * u]), WH, { flat: a > 0.5 ? 2 : 0 }); } st(cat(ell(...pu(2, 16), 10 * u, 9.6 * u)), M); el(-1.6, 13.6, 6.6, 7, L, auf(M)); for (const [y, l, f] of [[21, 19, 0], [18, 17, 2], [15, 14, 0]]) vi([0, y + 2, 2, y - 2.4, l, y - 9], A, { flat: f }); el(-3.6, 27, 8.6, 8, M); vi([-9, 31, 3, 35, 8, 32, 2, 28, -7, 28.4], WH, { flat: 0 }); vi([-10.4, 28.4, -17, 27, -17.4, 21.4, -13.6, 23.6, -10, 22.6], GO); el(14, 3, 3.2, 2.2, GO); if (fein) { st(leaf(...pu(-19, 6), 0.3, 11 * u, 2 * u), WH, { flat: 0 }); funke(-22, 12, 2, WH); } auge1(-5.6, 25.6, 8.8, 1.1); },
      Krakeel() { vi([-7, 0, 9, 0, 8, 13, -6, 13], HZ); st(ell(...pu(1, 13), 7.2 * u, 2.4 * u), HZ, { flat: 0 }); if (fein) for (const x of [-3, 3]) li(x, 1, x, 10, 0.4, HZ, { over: [HZ], sep: false, flat: 2 }); el(1, 1, 13, 1.4, WA, { flat: 0 }); for (const x of [-1, 4]) { li(x, 13.4, x, 18, 0.9, GO); el(x - 1, 14, 2.4, 1.1, GO); } st(leaf(...pu(9, 22), -0.05, 14 * u, 2.6 * u), BK, { flat: 0 }); st(cat(ell(...pu(3, 24), 11 * u, 8.6 * u)), WH); st(leaf(...pu(-1, 27), 0.12, 21 * u, 5.4 * u), M); bo(-3, 28, -6, 34, -5, 37, 5.4, 6, WH); el(-6, 38, 7.6, 7, WH); vi([-11, 42, -21, 45, -22, 42.6, -11, 37.6], GO); vi([-10, 36, -19, 31, -19.6, 33.4, -10, 38], GO, FERN); el(-22, 28, 4.6, 3, SA); if (fein) { el(-22.6, 29, 2.6, 1.2, HZ, { over: [SA], sep: false, flat: 0 }); for (const v of [[-26, 46, -30, 49], [-26, 41, -31, 41], [-25, 36, -29, 34]]) li(...v, 0.5, BK, { flat: 0 }); el(-18.4, 44.2, 1, 0.8, PK, { flat: 1, sep: false }); } auge1(-6.6, 40, 8.2, 1.1); },
      // ----- Robben und Otter -----
      Plansch() { el(0, 4, 25, 3.6, WA, { flat: 0 }); bo(14, 8, 24, 10, 27, 15, 3, 1.4, M); st(cat(ell(...pu(3, 9), 16 * u, 6.8 * u)), M); el(3, 11.4, 12.4, 4.4, L, auf(M)); for (const x of [15, 19]) el(x, 13.4, 3, 2, A); el(-13, 14, 9.4, 8.6, M); for (const d of [-1, 1]) el(-13 + d * 7, 21, 2.6, 2.4, M, d > 0 ? FERN : undefined); el(-14, 11.6, 6, 4.4, L, auf(M)); el(4, 17.4, 4.6, 3.4, SA); if (fein) el(3, 18.6, 1.4, 0.7, WH, { flat: 0, sep: false }); for (const [x0, x1] of [[-4, 0], [10, 8]]) bo(x0, 12, x0 + 1, 18, x1, 18.4, 2.2, 1.9, M); if (fein) { for (const [x, y, w] of [[-20, 3, 5], [18, 3.4, 5], [0, 2, 6]]) el(x, y, w, 0.7, WH, { flat: 0, sep: false }); el(-14.4, 14.4, 1.7, 1.2, BK, { flat: 1, sep: false }); for (const y of [12.6, 11]) li(-21, y + 1, -26, y + 2, 0.3, WH, { flat: 0 }); } ges(-13.4, 14.4, 8.6, { big: 1.15, my: 0.3, mw: 0.2 }); },
      Gleitpelz() { bo(6, 8, 22, 1, 28, 10, 4.4, 1.4, M); for (const d of [-1, 1]) { el(d * 6, 2.6, 5, 2.4, A); } bo(0, 8, 5, 18, 0, 28, 9, 7.4, M); bo(-2, 8, 2, 17, -2.4, 25, 5.4, 4.6, L, auf(M)); bo(6, 25, 15, 25, 16, 35, 2.4, 2, M); st(ell(...pu(16.4, 45), 3 * u, 4.2 * u), WH); li(16.2, 41, 15.6, 30, 0.9, WH); bo(-6, 25, -14, 21, -7, 16, 2.4, 2, M); el(-7, 15, 3.4, 3.4, GO); if (fein) el(-7, 15, 1.7, 1.7, GO, { flat: 2, sep: false }); st(cat(ell(...pu(-0.6, 36), 9.6 * u, 8.2 * u)), M); for (const d of [-1, 1]) el(-0.6 + d * 7.6, 42, 2.7, 2.5, M, d > 0 ? FERN : undefined); el(-1.4, 33, 6.4, 4.4, L, auf(M)); el(-1.6, 35.6, 2, 1.5, BK, { flat: 1, sep: false }); if (fein) { for (const d of [-1, 1]) for (const y of [33.4, 31.8]) li(-1.4 + d * 6, y, -1.4 + d * 13, y + 1, 0.3, WH, { flat: 0 }); for (const [x, y] of [[-15, 38], [22, 24], [-18, 27]]) el(x, y, 1.1, 1.6, WA, { flat: 0 }); } ges(-0.8, 36.4, 8.8, { my: 0.62 }); },
      Heuler() { el(0, 3, 26, 3.4, WH); vi([-24, 3, -20, -1, 20, -1, 25, 3], WA, { flat: 0 }); bo(10, 10, 21, 5, 25, 15, 5, 2, M); for (const [a] of [[UP - 0.1], [UP + 0.7]]) st(leaf(...pu(24.4, 14), a, 8 * u, 2.4 * u), A); st(cat(ell(...pu(2, 12), 13 * u, 8.6 * u)), M); bo(-3, 14, -7, 20, -7, 24, 8.6, 8, M); el(-6, 11.6, 6.4, 7, L, auf(M)); el(-7, 27, 10, 9, M); for (const d of [-1, 1]) bo(-6 + d * 7, 16, -7 + d * 15, 18, -7 + d * 10, 24, 2.4, 2.8, A, d > 0 ? FERN : undefined); el(-7.6, 23.6, 5.6, 3.8, L, auf(M)); el(-7.6, 25.6, 1.9, 1.4, BK, { flat: 1, sep: false }); if (fein) { for (const v of [[-24, 27, -28, 30], [-24, 23, -29, 23], [9, 29, 13, 32]]) li(...v, 0.5, X, { flat: 0 }); for (const d of [-1, 1]) li(-7.6 + d * 5, 23, -7.6 + d * 11, 24, 0.3, BK, { flat: 0 }); } ges(-7.2, 28, 9, { big: 1.25, my: 0.62 }); },
      Walrox() { el(0, 3.4, 36, 4, WH); vi([-34, 3, -28, -1.4, 28, -1.4, 35, 3], WA, { flat: 0 }); bo(18, 13, 33, 6, 36, 14, 7, 3, M); for (const a of [UP + 0.3, UP + 1.1]) st(leaf(...pu(35, 13), a, 11 * u, 3.4 * u), A); st(cat(ell(...pu(6, 19), 24 * u, 16 * u)), M); el(-6, 20, 17, 16, M, { sep: false }); el(-6, 13, 13, 10, L, auf(M)); for (const [x, f] of [[-24, 0], [8, 2]]) { st(leaf(...pu(x + 8, 13), f ? 0.7 : 2.6, 17 * u, 5 * u), A, f ? FERN : undefined); } el(-7, 35, 14.6, 12.4, M); if (fein) for (const v of [[-16, 21, -12, 24], [6, 26, 12, 24], [14, 30, 19, 25]]) li(...v, 0.4, M, { over: [M], sep: false, flat: 2 }); for (const d of [-1, 1]) vi([-7.6 + d * 4, 30, -7.6 + d * 9, 30, -7.6 + d * 5.6, 12], WH, { flat: d > 0 ? 2 : 0 }); for (const d of [-1, 1]) el(-7.6 + d * 5.4, 30, 7.4, 5.4, L); if (fein) for (const d of [-1, 1]) for (const [a, b] of [[4, 31], [7, 30], [5, 28], [9, 28]]) { el(-7.6 + d * a, b, 0.6, 0.6, BK, { flat: 1, sep: false }); li(-7.6 + d * a, b, -7.6 + d * (a + 5), b - 3, 0.3, BK, { flat: 0, sep: false }); } el(-7.6, 34.4, 3.4, 2.4, BK, { flat: 1 }); ges(-7.4, 39, 12, { stumm: true, big: 0.9 }); },
      // ----- Panzertiere -----
      Kuller() { el(2, 2, 18, 2, HZ, { flat: 2 }); el(3, 14, 14, 13, A); if (fein) for (let i = 0; i < 5; i++) bo(-3 + i * 5, 26 - Math.abs(i - 2) * 1.6, 1 + i * 5.4, 14, -3 + i * 5, 2 + Math.abs(i - 2) * 1.4, 0.6, 0.6, A, { over: [A], sep: false, flat: 2 }); el(-7, 12, 9, 9, M); for (const d of [-1, 1]) blatt(-7 + d * 5, 19, UP + d * 0.4, 9, 2.4, M, d > 0 ? FERN : undefined); vi([-12, 13, -21, 9.6, -12, 6], M, { sep: false }); el(-20.4, 9.6, 1.7, 1.5, BK, { flat: 1 }); for (const x of [-9, 2]) el(x, 2.6, 3.4, 2.2, M); bo(14, 5, 20, 3, 22, 8, 2, 0.8, A); glanz(6, 23, 3, 1.5); if (fein) funke(17, 26, 2.4, WH); if (det) { li(-16, 7.4, -11.4, 7, 0.3, BK, { flat: 1, sep: false }); } auge1(-9, 13.6, 9.4, 1.2); },
      'Gürtelpanz'() { for (const [x, y, r] of [[25, 6, 3.4], [30, 13, 2.4], [22, 14, 2]]) el(x, y, r, r * 0.8, SA); for (const [x, f] of [[13, 2], [-7, 2], [8, 0], [-12, 0]]) { li(x, 11, x - 1, 3, 2.8, M, f ? FERN : undefined); if (fein) for (const z of [-2.4, 0, 2.4]) li(x - 1 + z, 2.4, x - 2.4 + z, 0.8, 0.8, WH, { flat: 0 }); } bo(19, 14, 31, 14, 35, 24, 4.4, 1.2, A); st(cat(ell(...pu(3, 19), 20 * u, 14 * u)), A); for (let i = 0; i < 5; i++) { const x = -9 + i * 6, h = Math.sqrt(1 - Math.pow((x + 3 - 3) / 20, 2)) * 14; bo(x, 19 + h, x + 6, 20, x + 1, 9, 2.4, 2, i % 2 ? WH : A, i % 2 ? { flat: 2 } : undefined); if (fein) vi([x - 2, 18 + h, x + 2.4, 18 + h, x + 1, 24 + h], WH, { flat: 0 }); } st(cat(ell(...pu(-17, 19), 10.6 * u, 9 * u), poly([...pu(-18, 23), ...pu(-33, 15), ...pu(-18, 10)])), M); vi([-24, 25, -9, 27, -10, 33, -20, 31], A); for (const [x, f] of [[-8, 2], [-14, 0]]) blatt(x, 28, UP + (f ? 0.4 : -0.1), 11, 2.7, M, f ? FERN : undefined); el(-32, 15.4, 2.4, 2, BK, { flat: 1 }); if (det) st(bez(...pu(-29, 12.6), ...pu(-23, 9.8), ...pu(-17, 13), 0.4, 0.4), BK, { flat: 1, sep: false }); auge1(-20, 20, 10, 1.05); },
      Paddel() { el(0, 2, 25, 2.2, WA, { flat: 0 }); for (const [x, a, f] of [[11, 0.5, 2], [-3, 2.5, 2], [-4, 2.2, 0], [12, 0.9, 0]]) st(leaf(...pu(x, 9), a, 13 * u, 3.6 * u), M, f ? FERN : undefined); hutPilz(4, 8, 14, 13, A, 2.2); if (fein) { for (const [x, y] of [[4, 17], [-3, 12.6], [11, 12.6]]) { vi([x - 3, y + 2.6, x + 3, y + 2.6, x + 4.2, y - 0.4, x + 2.4, y - 3, x - 2.4, y - 3, x - 4.2, y - 0.4], A, { over: [A], flat: 0 }); } } el(4, 7.6, 14.4, 2.4, L); el(-12, 17, 8.6, 8.2, M); bo(-6, 11, -8, 12, -10, 14, 4.6, 5, M, { sep: false }); el(-13, 14.6, 5, 4, L, auf(M)); vi([-18.6, 23.6, -5.6, 23.6, -6.8, 29.4, -17.4, 29.4], WH); el(-12, 23.6, 8, 1.7, PK); if (fein) { el(-12, 30, 2, 1.7, PK); for (const v of [[-24, 5, -29, 9], [20, 5, 25, 8]]) li(...v, 0.6, WA, { flat: 0 }); } ges(-12.6, 17, 8, { big: 1.15, my: 0.36 }); },
      Tortugar() { el(0, 2.4, 38, 2.8, WA, { flat: 0 }); for (const [x, a, l, f] of [[18, 0.45, 20, 2], [-9, 2.45, 22, 2], [17, 0.85, 15, 0], [-10, 2.1, 20, 0]]) st(leaf(...pu(x, 12), a, l * u, 5.4 * u), M, f ? FERN : undefined); hutPilz(5, 11, 26, 24, A, 2.1); if (fein) for (const [x, y, w] of [[5, 27, 7], [-7, 20, 5.6], [17, 20, 5.6], [5, 16, 5.4], [-15, 14, 3.6], [25, 14, 3.6]]) vi([x - w * 0.7, y + w * 0.7, x + w * 0.7, y + w * 0.7, x + w, y, x + w * 0.6, y - w * 0.6, x - w * 0.6, y - w * 0.6, x - w, y], A, { over: [A], flat: undefined }); el(5, 10.6, 26.4, 3.4, L); for (const [x, y, r] of [[-6, 32, 3], [-1, 35, 2.4], [22, 24, 2.8], [26, 20, 2]]) { vi([x - r, y - r, x + r, y - r, x + r * 0.5, y + r, x - r * 0.5, y + r], WH); if (fein) el(x, y + r * 0.8, r * 0.4, r * 0.3, BK, { flat: 1, sep: false }); } vi([8, 34, 16, 32, 15, 48, 9, 48], WH); if (fein) { vi([8.4, 38, 15.6, 37.4, 15.4, 41, 8.7, 41], PK, { sep: false }); } vi([8, 48, 16, 48, 16, 53, 8, 53], GO, { flat: 0 }); vi([7, 53, 17, 53, 12, 59], PK); bo(-15, 15, -24, 19, -24, 25, 7, 6.4, M); st(cat(ell(...pu(-25, 27), 11 * u, 9.6 * u)), M); vi([-33, 25, -38, 21, -30, 19], L); if (fein) for (const v of [[-20, 17, -17, 21], [-16, 14, -13, 18]]) li(...v, 0.4, M, { over: [M], sep: false, flat: 2 }); if (det) st(bez(...pu(-36, 21), ...pu(-29, 19), ...pu(-21, 23), 0.4, 0.4), BK, { flat: 1, sep: false }); auge1(-28, 28.6, 10, 1); },
      Urwurz() { for (const [x, x1] of [[-20, -34], [20, 33], [-10, -20], [12, 22], [2, 5]]) bo(x, 9, x * 1.2, 3, x1, 1.4, 5, 1.6, HZ); for (const [x, f] of [[18, 2], [-10, 2], [12, 0], [-17, 0]]) { bo(x, 13, x, 7, x - 1, 4, 5.4, 5, M, f ? FERN : undefined); if (fein && !f) for (const z of [-3, 0, 3]) el(x - 1 + z, 1.8, 1.8, 1.6, WH, { flat: 0 }); } hutPilz(4, 13, 28, 20, SA, 2); if (fein) for (const v of [[-12, 20, -6, 28], [4, 14, 6, 31], [20, 18, 14, 28], [-6, 14, -3, 20], [14, 14, 17, 20]]) li(...v, 0.5, SA, { over: [SA], sep: false, flat: 2 }); st(cat(ell(...pu(4, 31), 19 * u, 4.6 * u)), BL); const baum = (x, y, h, r, f) => { li(x, y, x, y + h, 1.5, HZ, f ? FERN : undefined); el(x, y + h + r * 0.6, r, r * 0.9, BL, f ? FERN : undefined); if (fein && !f) el(x - r * 0.3, y + h + r, 1, 0.9, PK, { flat: 0, sep: false }); }; baum(-8, 31, 6, 6, 1); baum(16, 31, 6, 6.4, 1); baum(4, 33, 9, 8.6); baum(-3, 31, 4, 5.4); baum(12, 31, 5, 5.8); if (fein) { vi([18, 33, 24, 33, 24, 37, 18, 37], L); vi([17, 37, 25, 37, 21, 41], PK); } el(4, 12.6, 28.6, 3.6, HZ); bo(-20, 15, -28, 16, -29, 18, 8, 7.6, M); st(cat(ell(...pu(-30, 20), 11.6 * u, 10 * u)), M); for (const [x, l] of [[-34, 6], [-30, 8], [-26, 6]]) bo(x, 13, x - 1, 10, x + 1, 13 - l, 1.2, 0.5, BL); bla(-27, 29, UP + 0.3, 9, 3, BL); bla(-29, 29, UP - 0.6, 8, 2.6, BL); if (det) st(bez(...pu(-39, 17), ...pu(-32, 13.6), ...pu(-23, 17.4), 0.4, 0.4), BK, { flat: 1, sep: false }); const p = pu(-31, 21); face = { x: p[0], y: p[1], hr: 10 * u, single: true, noMouth: true, big: 1 }; },
      // ----- Kruege und Tafeln -----
      'Krüglein'() { fuesse(0, 5.4, A); st(cat(ell(...pu(0, 13), 11.6 * u, 10.8 * u)), M); vi([-6.4, 20, 6.4, 20, 5.6, 27, -5.6, 27], M, { sep: false }); st(ell(...pu(0, 27.4), 8 * u, 2.4 * u), A); st(ell(...pu(2, 31), 7 * u, 2.4 * u), A); el(2.6, 34, 2.2, 1.9, A); for (const d of [-1, 1]) bo(d * 7, 24, d * 17, 24, d * 11, 14, 1.4, 1.4, A, d > 0 ? FERN : undefined); if (fein) { for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; vi([x - 1.8, 5.4, x, 7.8, x + 1.8, 5.4], X, hell(M)); } li(5, 21, 8, 17, 0.4, BK, { flat: 1, sep: false }); li(8, 17, 6, 14, 0.4, BK, { flat: 1, sep: false }); for (const v of [[-15, 32, -19, 35], [-11, 35, -13, 40], [15, 32, 19, 34]]) li(...v, 0.4, X, { flat: 0 }); } ges(-0.6, 14.6, 9.4, { big: 1.2 }); },
      Urnengeist() { vi([-10, 0, 10, 0, 8, 5, -8, 5], A); st(cat(ell(...pu(0, 17), 17 * u, 14 * u)), M); vi([-9, 26, 9, 26, 7.6, 34, -7.6, 34], M, { sep: false }); st(ell(...pu(0, 34.6), 11.6 * u, 3 * u), A); st(ell(...pu(0, 35), 8.6 * u, 1.6 * u), BK, { flat: 1, sep: false }); for (const d of [-1, 1]) { bo(d * 9, 31, d * 27, 33, d * 16, 17, 2.2, 2.2, A, d > 0 ? FERN : undefined); el(d * 20, 31, 2.7, 2.7, X, { flat: 0 }); } if (fein) { for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; vi([x - 1.75, 9, x, 12.4, x + 1.75, 9], X, hell(M)); } vi([-15.6, 23.6, 15.6, 23.6, 15, 25, -15, 25], X, hell(M)); for (const [x, y] of [[-8, 18], [0, 17], [8, 18]]) { el(x, y, 2.8, 3, X, hell(M)); el(x, y, 1.5, 1.7, M, { over: [X], sep: false }); } } bo(3, 34, 15, 42, 4, 48, 5.4, 9, WH); for (const d of [-1, 1]) bo(1 + d * 8, 46, 1 + d * 18, 44, 1 + d * 19, 52, 2.4, 1.6, WH, d > 0 ? FERN : undefined); el(1, 50, 11.4, 10.4, WH); bo(3, 59, 9, 65, 13, 60, 3, 1, WH); if (fein) for (const [x, y] of [[-20, 58], [24, 60], [-25, 45]]) { el(x, y, 1.5, 1.5, X, { flat: 0 }); li(x, y - 2, x + 1, y - 6, 0.35, X, { flat: 2 }); } if (det) for (const d of [-1, 1]) st(ell(...pu(0.6 + d * 7, 47), 1.7 * u, 1 * u), PK, { over: [WH], sep: false, flat: 0 }); ges(0.6, 50, 10, { my: 0.4 }); },
      Ritzstein() { el(0, 2, 15, 2.4, BL); fuesse(0, 4.6, M, 2); st(cat(rect(...pu(-9.6, 22), 19.2 * u, 19 * u), ell(...pu(0, 22), 9.8 * u, 8 * u)), M, { cx, cy: gy - 16 * u, rx: 11 * u, ry: 16 * u }); if (fein) { vi([9.8, 27, 5, 29, 6, 24, 9.8, 22], M, { flat: 2 }); for (const v of [[-5, 26, -5, 22.4], [-5, 26, -2, 24.4], [0, 26, 2, 23], [2, 23, 0, 22], [4, 25, 4, 21]]) li(...v, 0.6, X, { flat: 0, sep: false }); for (const v of [[-6, 6, -1, 6], [1, 6, 5, 6], [-4, 4, 3, 4]]) li(...v, 0.4, M, { over: [M], sep: false, flat: 2 }); bla(9, 2, UP + 0.3, 11, 2.2, BL); bla(-9, 28, 2.6, 6, 2, BL); } for (const d of [-1, 1]) bo(d * 9, 14, d * 14, 13, d * 14, 9, 1.9, 1.7, M, d > 0 ? FERN : undefined); ges(-0.4, 14, 8.6, { big: 1.15 }); },
      Schriftwart() { for (const d of [-1, 1]) el(d * 8, 3, 7, 3.4, M); st(cat(rect(...pu(-16, 44), 32 * u, 40 * u), ell(...pu(0, 44), 16.4 * u, 13 * u)), M, { cx, cy: gy - 30 * u, rx: 18 * u, ry: 30 * u }); st(cat(rect(...pu(-12.6, 28), 25.2 * u, 21 * u)), L, { over: [M], cx, cy: gy - 18 * u, rx: 14 * u, ry: 13 * u }); if (fein) { for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = -9.4 + i * 4.7, y = 25 - r * 4.8, q = (r * 3 + i * 5) % 4; if (q === 0) { li(x, y + 1.4, x, y - 1.4, 0.55, X, { flat: 0, sep: false }); li(x, y, x + 1.8, y, 0.55, X, { flat: 0, sep: false }); } else if (q === 1) el(x + 0.6, y, 1.4, 1.4, X, { flat: 0, sep: false }); else if (q === 2) { li(x, y - 1.4, x + 1, y + 1.4, 0.55, X, { flat: 0, sep: false }); li(x + 1, y + 1.4, x + 2, y - 1.4, 0.55, X, { flat: 0, sep: false }); } else { li(x, y + 1.2, x + 2, y + 1.2, 0.55, X, { flat: 0, sep: false }); li(x, y - 1, x + 2, y - 1, 0.55, X, { flat: 0, sep: false }); } } bogen(0, 44, 12.6, -2.8, -0.34, X, 40, { flat: 0, over: [M] }); for (const v of [[-16, 38, -11, 34], [16, 14, 12, 18]]) li(...v, 0.5, M, { over: [M], sep: false, flat: 2 }); } for (const d of [-1, 1]) { bo(d * 16, 32, d * 28, 30, d * 24, 16 + (d > 0 ? 12 : 0), 4, 3.6, M, d > 0 ? FERN : undefined); } li(24, 27, 28, 50, 0.7, HZ); st(leaf(...pu(28, 46), UP + 0.25, 18 * u, 4 * u), WH); bo(-25, 11, -26, 14, -25, 16, 2.6, 3, SA); for (const y of [9, 18]) el(-25, y, 5.4, 2.2, SA); if (fein) for (const [x, y] of [[-23, 50], [22, 56], [-27, 36]]) funke(x, y, 2.2); ges(-0.4, 41, 12, { my: 0.36, big: 0.95 }); },
      // ----- Quallen, Kraken, Rochen -----
      Wabbel() { for (const [x, x1, m] of [[-6, -9, A], [6, 8, A], [-2, -1, M], [2.6, 4, M]]) bo(x, 14, x1 + 4, 8, x1, 2, 1.9, 1, m); hutPilz(0, 14, 13.4, 17, M, 2.1); for (let i = 0; i < 6; i++) el(-10.6 + i * 4.2, 13.6, 2.6, 2.4, A, { flat: i % 2 ? 0 : 2 }); if (fein) { el(0, 26, 6.6, 3.4, L, hell(M)); for (const x of [-3, 1, 5]) el(x, 26.4, 1.2, 1, X, hell(L, M)); for (const [x, y, r] of [[17, 28, 1.6], [-16, 32, 1.2], [15, 10, 1.1]]) el(x, y, r, r, WA, { flat: 0 }); } glanz(-8.4, 24, 1.8, 2.6); ges(-0.4, 19, 9.6, { big: 1.2 }); },
      Quallux() { for (const [x, a, b, c1, r, m, f] of [[-9, -22, -8, -18, 1.7, A, 2], [9, 20, 6, 20, 1.7, A, 2], [-4, 6, -12, -2, 2.4, M, 0], [4, -8, 12, 5, 2.4, M, 0], [0, 6, -4, 10, 1.6, X, 0]]) bo(x, 29, a, 18, b, 8, r, r * 0.7, m, f ? FERN : undefined), bo(b, 8, b * 0.4, 3, c1, 2, r * 0.7, 0.6, m, f ? FERN : undefined); hutPilz(0, 28, 18, 21, M, 2.1); for (let i = 0; i < 9; i++) vi([-18 + i * 4, 29, -14 + i * 4, 29, -16 + i * 4, 23.6], A, { flat: i % 2 ? 0 : 2 }); if (fein) { for (const x of [-10, -3.6, 3.6, 10]) bo(0, 48, x * 1.1, 42, x * 1.5, 31, 0.4, 0.4, M, { over: [M], sep: false, flat: 2 }); for (const [x, y] of [[-12, 40], [0, 44], [11, 41]]) el(x, y, 1.8, 1.5, X, hell(M)); for (const [x, y, r] of [[24, 42, 1.6], [-25, 36, 1.4], [21, 52, 1.1]]) el(x, y, r, r, WA, { flat: 0 }); } glanz(-11.6, 42, 2, 3); ges(-0.4, 34.6, 11, { my: 0.36 }); },
      Nesselkron() { for (const [x, a, b, r, m, f] of [[-15, -32, -24, 2, A, 2], [15, 32, 24, 2, A, 2], [-8, -4, -15, 3, M, 0], [8, 4, 15, 3, M, 0], [-3, -10, -3, 2, X, 0], [3, 10, 4, 2, X, 0]]) bo(x, 31, a, 17, b, 3, r, r * 0.45, m, f ? FERN : undefined); if (fein) for (const [x, y] of [[-24, 3], [24, 3], [-15, 3], [15, 3]]) el(x, y, 2, 2, X, { flat: 0 }); for (const [x, h] of [[-13, 12], [-6.6, 16], [0, 19], [6.6, 16], [13, 12]]) { vi([x - 3, 45, x + 3, 45, x * 1.2, 45 + h], GO); el(x * 1.2, 46 + h, 2.2, 2.2, X, { flat: 0 }); } hutPilz(0, 30, 27, 21, M, 2.2); for (let i = 0; i < 11; i++) vi([-27 + i * 4.9, 31.6, -22 + i * 4.9, 31.6, -24.6 + i * 4.9, 24], A, { flat: i % 2 ? 0 : 2 }); el(0, 47, 15, 2.6, GO); if (fein) { for (const [x, y, r] of [[-17, 38, 2.4], [17, 38, 2.4], [-22, 34, 1.5], [22, 34, 1.5]]) el(x, y, r, r, X, hell(M)); for (const [x, y, r] of [[-31, 50, 2], [31, 47, 1.6], [28, 56, 1.2]]) el(x, y, r, r, WA, { flat: 0 }); } glanz(-15, 45, 2, 1.4); ges(-0.4, 37, 12.4, { my: 0.38 }); },
      Tintling() { vi([-22, 3, 23, 0, 23, 6, -22, 9], HZ); if (fein) for (const v of [[-20, 6.4, -4, 5.4], [6, 3.6, 21, 2.6]]) li(...v, 0.4, HZ, { over: [HZ], sep: false, flat: 2 }); for (const [x, a, b, y, f] of [[8, 18, 19, 9, 2], [-8, -18, -17, 10, 2], [6, 13, 10, 3, 0], [-6, -13, -10, 4, 0], [0, 2, -1, 3, 0]]) { bo(x, 13, a, 14, b, y, 3, 1.7, M, f ? FERN : undefined); if (fein) el(b, y, 1, 0.8, A, { flat: 0, sep: false }); } st(cat(ell(...pu(0, 21), 12.4 * u, 12 * u), ell(...pu(3, 27), 11 * u, 9.6 * u)), M); punkte([[8, 30, 2], [10, 24, 1.4], [2, 33, 1.5]], A); glanz(-5, 29, 2.2, 1.7); el(-3, 14.4, 2.4, 2, A); if (fein) { el(-3, 14.4, 1.1, 0.9, BK, { flat: 1, sep: false }); for (const [x, y, r] of [[-11, 13, 2.2], [-15, 17, 1.5]]) el(x, y, r, r * 0.9, BK, { flat: 0 }); } ges(-0.8, 20.6, 10, { stumm: true, big: 1.25 }); },
      Krakonos() { vi([6, 2, 32, 2, 32, 14, 6, 14], HZ); vi([6, 14, 32, 14, 30, 22, 10, 25], HZ, FERN); if (fein) { for (const x of [12, 26]) vi([x - 1, 2, x + 1, 2, x + 1, 14, x - 1, 14], GO, { sep: false }); for (const [x, y] of [[13, 15], [18, 16], [23, 15.4], [28, 15]]) el(x, y, 2, 1.7, GO, { flat: 0 }); el(19, 9, 1.8, 2, GO); } for (const [x, a, ay, b, y, r, f] of [[10, 34, 34, 30, 48, 4, 2], [-10, -34, 32, -29, 46, 4, 2], [12, 27, 26, 22, 14, 4, 0], [-12, -28, 20, -31, 5, 4.4, 0], [-6, -14, 10, -17, 2.6, 4.4, 0], [2, 4, 9, -3, 2.6, 4.4, 0]]) { bo(x, 24, a, ay, b, y, r, 1.6, M, f ? FERN : undefined); if (fein && !f) for (const t of [0.5, 0.72, 0.9]) { const q = 1 - t; el(q * q * x + 2 * q * t * a + t * t * b, q * q * 24 + 2 * q * t * ay + t * t * y - 1, 1.2, 0.9, L, hell(M)); } } st(cat(ell(...pu(0, 32), 17 * u, 15 * u), ell(...pu(5, 44), 16 * u, 15 * u)), M); if (fein) { for (const [x, y, r] of [[14, 48, 3], [6, 55, 2.4], [17, 39, 2.4], [-4, 52, 1.8]]) { el(x, y, r, r * 0.86, A, hell(M)); el(x, y, r * 0.45, r * 0.4, M, { over: [A], sep: false }); } bo(-12, 40, -5, 43.6, 0, 40, 0.6, 0.6, M, { over: [M], sep: false, flat: 2 }); } ges(-2, 31, 12.4, { my: 0.42 }); },
      Gleitwog() { el(4, 2, 18, 2, SA, { flat: 0 }); if (fein) for (const [x, y, r] of [[-18, 4, 2.2], [21, 5, 2.6], [15, 3, 2]]) el(x, y, r, r * 0.7, SA, { flat: 2 }); bo(6, 14, 18, 14, 25, 24, 1.8, 0.5, M); vi([-4, 27, 11, 31, 24, 24, 13, 15, 3, 10, -5, 8, -15, 11, -25, 21, -13, 24], M); if (fein) for (const v of [[-4, 24, 11, 27], [-4, 24, -15, 21]]) bo(v[0], v[1], (v[0] + v[2]) / 2, v[1] + 1, v[2], v[3], 0.4, 0.4, M, { over: [M], sep: false, flat: 2 }); el(-5, 13, 8, 4.4, L, auf(M)); for (const d of [-1, 1]) bo(-5 + d * 4, 10, -5 + d * 7, 7, -5 + d * 4.4, 5.6, 1.7, 1.2, A); punkte([[11, 23, 1.8], [16, 24, 1.2], [-17, 19, 1.4], [6, 25, 1.2]], X); ges(-5, 17, 8.6, { big: 1.2, my: 0.36 }); },
      Brandungar() { bo(-38, 3, 0, 14, 38, 4, 4, 3, WA, { flat: 0 }); if (fein) for (let i = 0; i < 9; i++) el(-34 + i * 8.6, 6 + Math.sin(i / 8 * 3.14) * 4.4, 3.4, 1.9, WH, { flat: i % 2 ? 2 : 0 }); bo(12, 26, 30, 22, 38, 44, 3.4, 0.8, M); vi([31, 34, 40, 42, 36, 32], A); vi([-3, 48, 13, 53, 38, 46, 24, 32, 9, 19, -4, 15, -18, 20, -38, 40, -22, 42], M); vi([38, 46, 24, 42, 22, 36, 26, 34], A, { over: [M], sep: false }); vi([-38, 40, -24, 37, -20, 31, -25, 28], A, { over: [M], sep: false }); el(-4, 24, 12, 8, L, auf(M)); for (const d of [-1, 1]) bo(-4 + d * 7, 19, -4 + d * 13, 13, -4 + d * 8, 9, 3, 1.8, A); if (fein) { bo(3, 45, 12, 42, 18, 46, 0.7, 0.7, X, hell(M)); bo(-13, 40, -20, 37, -26, 40, 0.7, 0.7, X, hell(M)); for (const [x, y, r] of [[13, 37, 2], [20, 41, 1.6], [-19, 34, 1.7], [8, 31, 1.4]]) el(x, y, r, r * 0.8, X, hell(M)); for (const y of [20, 17.6]) for (const d of [-1, 1]) li(-4 + d * 2, y, -4 + d * 5, y + 0.6, 0.35, L, { over: [L], sep: false, flat: 2 }); } ges(-4, 32, 11.4, { my: 0.4 }); },
      // ----- Eulen -----
      Schuhu() { li(-20, 3, 21, 5, 2, HZ); bla(20, 6, -0.4, 9, 2.8); for (const d of [-1, 1]) if (fein) for (const z of [-1.6, 0, 1.6]) li(d * 4 + z, 6, d * 4 + z, 3, 0.8, GO); el(0, 14, 11, 10.6, M); el(-0.6, 12, 7.4, 8, L, auf(M)); if (fein) for (const [x, y] of [[-3, 12], [2, 13], [-1, 8.6], [3.6, 9], [-5, 8.6]]) bogen(x, y, 1.5, 0.3, 2.8, L, 6, { over: [L] }); for (const d of [-1, 1]) st(leaf(...pu(d * 9, 18), UP + Math.PI + d * -0.28, 15 * u, 4 * u), A, d > 0 ? FERN : undefined); const W0 = 0.42, p = pu(0, 28), dr = (x, y) => [x * Math.cos(W0) - y * Math.sin(W0), 28 + x * Math.sin(W0) + y * Math.cos(W0)]; for (const d of [-1, 1]) { const q = dr(d * 8, 6); st(leaf(...pu(...q), UP - W0 + d * 0.5, 9 * u, 2.6 * u), M, d > 0 ? FERN : undefined); } el(0, 28, 12.6, 10.4, M); for (const d of [-1, 1]) { const q = dr(d * 5, 0.6); el(q[0], q[1], 5.8, 5.8, L); if (!B) { el(q[0], q[1], 3.9, 3.9, GO, { flat: 0, sep: false }); el(q[0], q[1], 2.4, 2.4, BK, { flat: 1, sep: false }); if (fein) { P.set1(...pu(q[0] - 1.1, q[1] + 1.1), WH, 0); P.set1(...pu(q[0] - 0.6, q[1] + 1.1), WH, 0); P.set1(...pu(q[0] - 1.1, q[1] + 0.6), WH, 0); } } } const s = dr(0, -4); vi([s[0] - 1.8, s[1] + 2, s[0] + 1.8, s[1] + 2, s[0] + 1, s[1] - 2.6], GO); if (fein) { bogen(0, 28, 17, -2.4, -1.7, BK, 12, { flat: 0 }); bogen(0, 28, 17, 0.7, 1.4, BK, 12, { flat: 0 }); } face = null; head = { x: p[0], y: p[1], rx: 12 * u, ry: 10 * u }; },
      Uhubert() { vi([-24, 0, 24, 0, 22, 6, -22, 6], HZ); vi([-21, 6, 21, 6, 20, 10.4, -20, 10.4], PK); if (fein) for (const [x0, x1, y] of [[-23, 23, 3], [-20, 20, 8]]) li(x0, y, x1, y, 0.7, WH, { over: [HZ, PK], sep: false, flat: 0 }); for (const d of [-1, 1]) if (fein) for (const z of [-2.6, 0, 2.6]) li(d * 7 + z, 13, d * 7 + z * 1.2, 10, 1.3, GO); st(cat(ell(...pu(0, 28), 18.6 * u, 18.4 * u)), M); el(0, 25, 12.6, 15, L, auf(M)); if (fein) for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) bogen(-6.6 + i * 4.4 + (r % 2) * 2.2, 33 - r * 5, 2, 0.3, 2.8, L, 8, { over: [L] }); bo(-15, 36, -31, 34, -26, 18, 5, 3, A); bo(15, 36, 30, 40, 31, 53, 5, 3, A, FERN); for (const [a, l] of [[1.9, 13], [2.3, 12]]) st(leaf(...pu(-25, 22), a, l * u, 3 * u), A); bo(-27, 14, -23, 18, -10, 17, 0, 0, HZ); vi([-31, 11, -17, 7, -11, 15, -25, 20], WH); vi([-31, 11, -17, 7, -16, 8.6, -30, 13], HZ); if (fein) for (const [x, y] of [[33, 60], [27, 63], [37, 54]]) funke(x, y, 2.6, GO); if (fein) for (const v of [[-26, 14, -19, 11.6], [-24, 16, -16, 13]]) li(...v, 0.35, BK, { flat: 0, sep: false }); el(0, 48, 16.4, 13, M); for (const d of [-1, 1]) st(leaf(...pu(d * 10, 56), UP + d * 0.55, 15 * u, 4 * u), M, d > 0 ? FERN : undefined); for (const d of [-1, 1]) el(d * 6.8, 48, 7.6, 7.6, L); if (!B) for (const d of [-1, 1]) { el(d * 6.8, 48, 6, 6, HZ, { sep: false }); el(d * 6.8, 48, 5, 5, WH, { flat: 0, sep: false }); el(d * 6.8, 48, 3.7, 3.7, GO, { flat: 0, sep: false }); el(d * 6.8, 48, 2, 2.3, BK, { flat: 1, sep: false }); vi([d * 1.6, 54, d * 12.6, 55.4, d * 12.6, 51.6, d * 1.6, 50.4], M); if (fein) { P.set1(...pu(d * 6.8 - 1, 49), WH, 0); P.set1(...pu(d * 6.8 - 1, 49.6), WH, 0); } } vi([-2.6, 45, 2.6, 45, 0, 39.6], GO); if (fein) el(0, 57, 2, 2, X, hell(M)); face = null; head = { x: cx, y: gy - 48 * u, rx: 16 * u, ry: 12 * u }; },
    };
    W[n](); neck = null;
    // Von hinten: Gesicht, Bauch und Schnabel verschwinden unter Fell, Federn oder Frack
    if (B) { const R = { Eisfrack() { vi([-15, 34, -8, 38, 8, 38, 15, 34, 16, 20, 19, 1, 7, 10, 0, 6, -7, 10, -19, 1, -16, 20], BK, { flat: 0 }); li(0, 34, 0, 9, 0.5, BK, { flat: 1, sep: false }); for (const x of [-2.6, 2.6]) el(x, 19, 1, 1, GO, { flat: 0, sep: false }); el(0, 40, 10.8, 8, M); }, Watschel() { el(0, 14.6, 10.8, 12, M); }, Rutschwin() { el(-13, 15.6, 10, 8, M); bo(-5, 11, 6, 16, 14, 13, 2, 1.4, PK); }, Walrox() { el(-7, 33, 14.8, 11.6, M); }, Uhubert() { el(0, 47.6, 16, 11.6, M); el(0, 26, 15, 17, M); }, Schuhu() { el(0, 27.6, 12.4, 10, M); el(0, 13, 9, 9, M); }, Miasmor() { el(0, 26, 18, 14, M, { sep: false }); }, Zapfenzahn() { el(1, 17, 20, 14, M); vi([-6, 30, 0, 44, 5, 30], A); vi([6, 28, 13, 38, 16, 25], A); }, Frostel() { el(-0.4, 14, 10, 9.4, WH, { sep: false }); }, Perlmuta() { hutPilz(0, 12, 25, 38, A, 2.2); for (const x of [-20, -13, -6.6, 0, 6.6, 13, 20]) if (fein) bo(x * 0.25, 13, x * 0.7, 32, x * 0.8, 46 - Math.abs(x) * 0.5, 0.5, 0.5, A, { over: [A], sep: false, flat: 2 }); st(cat(ell(...pu(0, 9), 27 * u, 8 * u)), M); }, Klappschal() { el(0, 10, 13, 7, A); hutPilz(0, 13, 15.2, 16.6, M, 2); }, Schriftwart() { st(cat(rect(...pu(-13, 30), 26 * u, 24 * u)), M, { sep: false }); if (fein) for (const v of [[-10, 26, -4, 18], [6, 22, 11, 12]]) li(...v, 0.5, M, { over: [M], sep: false, flat: 2 }); }, Sinnbild() { vi([-13.4, 9.6, 13.4, 9.6, 13.4, 38.4, -13.4, 38.4], HZ); if (fein) { li(-13, 10, 13, 38, 0.8, HZ, { flat: 2, sep: false }); li(13, 10, -13, 38, 0.8, HZ, { flat: 2, sep: false }); } }, Happs() { el(0, 17, 12.6, 9, M); }, Fangmaul() { el(0, 41, 19.4, 13, M); punkte([[-8, 44, 2.2], [7, 47, 2.4], [2, 36, 2]], A); }, Glimmhut() { el(0, 29, 9, 7, WH, { sep: false }); }, Schnuppe() {} }[n]; if (R) R(); }
  }
  function insektNeu() {
    const u = S, n = c.name, st = (p, m, o) => P.stamp(p, m, o), fein = !opt.mini, det = fein && !B, X0 = cx, Y0 = gy, pu = (x, y) => [X0 + x * u, Y0 - y * u], q3 = reif < 0 ? 2 : reif === 0 ? 0 : reif < 0.99 ? 1 : 2, el = (x, y, a, b, m, o) => st(ell(...pu(x, y), a * u, (b === undefined ? a : b) * u), m || M, o), li = (x0, y0, x1, y1, r, m, o) => st(lineC(...pu(x0, y0), ...pu(x1, y1), r * u), m, o), bo = (x0, y0, x1, y1, x2, y2, r0, r1, m, o) => st(bez(...pu(x0, y0), ...pu(x1, y1), ...pu(x2, y2), r0 * u, r1 * u), m, o), blatt = (x, y, a, l, w, m, o) => st(leaf(...pu(x, y), a, l * u, w * u), m, o), vi1 = (v, m, o) => { const w = []; for (let i = 0; i < v.length; i += 2) w.push(...pu(v[i], v[i + 1])); st(poly(w), m, o); };
    body = { x0: cx - 12 * u, x1: cx + 12 * u, y0: gy - 24 * u, y1: gy - 4 * u };
    const FERN = { flat: 2 }, jung = q3 === 0, laune = jung || BLICK[n] === 'freundlich' ? 'froh' : q3 === 1 ? 'frech' : 'wild';
    // Bein mit Knie, das ueber dem Koerper steht
    const bein = (x, y, kx, ky, fx, fy, r, m, fern) => { const o = fern ? FERN : undefined; li(x, y, kx, ky, r, m || BK, o || (m ? undefined : { flat: 0 })); li(kx, ky, fx, fy, r * 0.7, m || BK, o || (m ? undefined : { flat: 0 })); if (fein) li(fx, fy, fx - 1.6, fy - 0.2, r * 0.55, m || BK, o); };
    const beine = (x, y, w, h, m, r, weit) => { for (const [f, o] of [[2.2, true], [0, false]]) for (let i = -1; i <= 1; i++) bein(x + i * w * 0.4 + f, y, x + i * w * (weit || 0.95) + f + (i || -0.4) * 1.5, y + h * 0.35, x + i * w * (weit ? weit + 0.3 : 1.25) + f, 0.8, r, m, o); };
    // Fuehler: gerade, keule, feder, kamm
    const fuehler = (x, y, r, art, l) => { for (const [d, a, fern] of [[0.35, -1.25, true], [-0.15, -1.95, false]]) { const x1 = x + d * r, y1 = y + r * 0.75, ex = x1 + Math.cos(a) * l, ey = y1 - Math.sin(a) * l; bo(x1, y1, x1 + Math.cos(a) * l * 0.3, y1 + l * 0.8, ex - (art === 'lang' ? l * 0.35 : 0), ey + (art === 'lang' ? l * 0.1 : 0), 0.55, 0.35, BK, { flat: fern ? 1 : 0 }); if (art === 'keule') el(ex, ey, 1.6, 1.4, X); if (art === 'feder' && fein) for (let i = 2; i < 7; i++) { const t = i / 7, px = x1 + (ex - x1) * t, py = y1 + (ey - y1) * t + Math.sin(t * 3.14) * l * 0.2; for (const z of [-1, 1]) li(px, py, px + Math.cos(a + z * 0.9) * 3.4, py - Math.sin(a + z * 0.9) * 3.4, 0.4, A, { flat: 0 }); } } };
    // Kopf: rund mit grossen Augen; zange: Kiefer, ruessel: Stechruessel
    const kopf = (x, y, r, o) => { o = o || {}; if (o.zange && !B) for (const [f, fern] of [[-0.12, 1], [0.24, 0]]) bo(x - r * 0.62, y - r * (0.38 + f), x - r * (1.05 + o.zange * 0.18), y - r * (0.18 + f), x - r * (1.12 + o.zange * 0.2), y - r * (0.62 + f * 0.8), 0.15 * r, 0.05 * r, o.zm || WH, fern ? FERN : undefined); st(cat(ell(...pu(x, y), r * u, r * 0.92 * u)), o.m || M); if (o.platte) st(ell(...pu(x + r * 0.1, y + r * 0.45), r * 0.9 * u, r * 0.55 * u), A, { over: [M], sep: false }); if (!B) { if (o.wange !== false) st(ell(...pu(x - r * 0.2, y - r * 0.5), r * 0.62 * u, r * 0.4 * u), L, { over: [o.m || M], sep: false, flat: 0 }); kopfWerk(...pu(x - r * 0.2, y - r * 0.48), r * u, 0, o.zange ? 'ernst' : laune).maul(0, 0, 0.24); } const p = pu(x - r * 0.16, y + r * 0.08); face = { x: p[0], y: p[1], hr: r * 1.05 * u, ex: 0.42, noMouth: true, big: o.big || 1.15 }; if (B && fein && !['Falterra', 'Lumiphor'].includes(n)) auge2 = { x: pu(x - r * 0.42, 0)[0], y: pu(0, y + r * 0.02)[1], hr: r * 1.05 * u }; head = { x: p[0], y: p[1], rx: r * u, ry: r * u }; };
    // Fluegelpaar: zarte Haut mit Adern
    const haut = (x, y, a, l, w, m, o) => { blatt(x, y, a, l, w, m || WH, Object.assign({ flat: 0 }, o)); if (fein) { const e = pu(x, y); st(lineC(e[0], e[1], e[0] + Math.cos(a) * l * 0.85 * u, e[1] + Math.sin(a) * l * 0.85 * u, 0), m || WH, { over: [m || WH], sep: false, flat: 5 }); for (const z of [-0.22, 0.22]) st(lineC(e[0] + Math.cos(a) * l * 0.25 * u, e[1] + Math.sin(a) * l * 0.25 * u, e[0] + Math.cos(a + z) * l * 0.7 * u, e[1] + Math.sin(a + z) * l * 0.7 * u, 0), m || WH, { over: [m || WH], sep: false, flat: 2 }); } };
    const ringe = (x0, y0, x1, y1, r, k, m) => { if (!fein) return; for (let i = 1; i < k; i++) { const t = i / k, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, a = Math.atan2(y1 - y0, x1 - x0); st(bez(...pu(x - Math.sin(a) * r, y + Math.cos(a) * r), ...pu(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5), ...pu(x + Math.sin(a) * r, y - Math.cos(a) * r), 0.9 * u, 0.9 * u), m || A, { over: [M], keepSh: true, sep: false }); } };
    const noten = (v) => { if (fein) for (const [x, y] of v) { el(x, y, 1.6, 1.3, BK, { flat: 1 }); li(x + 1.4, y, x + 1.4, y + 5, 0.4, BK, { flat: 1 }); li(x + 1.4, y + 5, x + 3.4, y + 3.6, 0.4, BK, { flat: 1 }); } }, licht = (x, y, r, m) => { el(x, y, r, r, m || X, { flat: 0 }); el(x - r * 0.15, y + r * 0.1, r * 0.55, r * 0.55, WH, { sep: false, flat: 0 }); if (fein) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; li(x + Math.cos(a) * (r + 1.8), y + Math.sin(a) * (r + 1.8), x + Math.cos(a) * (r + 3.6), y + Math.sin(a) * (r + 3.6), 0.5, m || X, { under: true, flat: 1 }); } };
    // Raupenkoerper aus Kugeln
    const wurm = (v, fuss) => { for (let i = v.length - 1; i >= 0; i--) { const [x, y, r] = v[i]; if (fuss) for (const d of [0.4, -0.3]) el(x + d * r, y - r * 0.95, r * 0.24, r * 0.32, A, { flat: d > 0 ? 2 : 0 }); el(x, y, r, r * 0.96); if (!B) st(ell(...pu(x, y - r * 0.45), r * 0.7 * u, r * 0.4 * u), L, { over: [M], sep: false, flat: 0 }); if (fein) el(x + r * 0.1, y + r * 0.35, r * 0.24, r * 0.2, A, { over: [M], sep: false, flat: 0 }); } };
    // Sprungbein der Heuschrecken
    const sprung = (x, y, l, m, fern, hoch) => { const o = fern ? FERN : undefined, kx = x + l * 0.62, ky = y + l * (hoch || 0.85); bo(x, y, x + l * 0.2, y + l * 0.62, kx, ky, l * 0.15, l * 0.07, m, o); li(kx, ky, x + l * 1.02, 1, l * 0.05, m, o); if (fein) for (let i = 1; i < 5; i++) { const t = i / 5; const px = kx + (x + l * 1.02 - kx) * t, py = ky + (1 - ky) * t; li(px, py, px + 1.5, py + 0.8, 0.3, m, o); } li(x + l * 1.02, 1, x + l * 0.8, 0.7, l * 0.045, m, o); };
    if (n === 'Raupert') {
      vi1([-24, 4, -10, 1, 12, 1, 25, 6, 14, 9, -8, 9], BL); if (fein) { li(-22, 4, 23, 6, 0.4, BL, { over: [BL], sep: false, flat: 0 }); for (const [x, y, r] of [[-14, 7.4, 2], [16, 3.2, 2.2], [20, 7.4, 1.4]]) for (const f of ell(...pu(x, y), r * u, r * 0.8 * u).reduce((a, v, i, z) => (i % 2 ? a : a.concat([[v, z[i + 1]]])), [])) P.set1(f[0], f[1], 0, 0); } wurm([[-9, 15, 6.4], [-1.5, 12, 5.2], [5.5, 13.5, 5], [12, 12, 4.6], [18, 10.6, 3.8]], true); fuehler(-9, 16, 6, 'keule', 5); kopf(-10, 16, 7.4, { big: 1.25 }); if (det) { vi1([-19, 9, -14, 12, -13, 8], BL); }
    } else if (n === 'Funzel') {
      wurm([[-8, 8, 6], [-1, 7, 5.2], [5.5, 8, 5], [12, 9, 4.6]], true); bo(14, 9, 20, 12, 18, 18, 3.4, 2.8, M); licht(17.5, 20.5, 4.8); fuehler(-9, 11, 6, 'keule', 5); kopf(-9, 11.5, 7.2, { big: 1.25 });
    } else if (n === 'Wühlmade') {
      el(2, 2.4, 21, 3.4, HZ); if (fein) for (const [x, y, r] of [[-15, 5, 2], [19, 5, 2.4], [14, 3.4, 1.6]]) el(x, y, r, r * 0.8, HZ); for (const [x, y, r] of [[4, 20, 4.4], [10, 17, 5.4], [12, 10.6, 6], [6, 6, 6.2], [-2, 7, 6]]) { el(x, y, r, r); st(ell(...pu(x - 0.6, y + 0.6), r * 0.6 * u, r * 0.6 * u), L, { over: [M], sep: false, flat: 0 }); if (fein) st(bez(...pu(x - r * 0.5, y - r * 0.8), ...pu(x + r * 0.9, y), ...pu(x - r * 0.4, y + r * 0.85), 0.4 * u, 0.4 * u), M, { over: [M, L], sep: false, flat: 2 }); } for (const d of [-7, -3.6]) li(d, 4, d - 1.6, 1.4, 1, A); kopf(-8, 11, 6.8, { m: A, wange: false, zange: 0, zm: BK });
    } else if (n === 'Zunder') {
      for (const [x, r] of [[-16, 5], [-5, 6], [7, 6.4], [18, 5]]) vi1([x - r, 0, x - r * 0.7, r * 0.9, x + r * 0.3, r * 1.1, x + r, 0], WH, { flat: 2 }); const v = [[-10, 12, 6.2], [-3, 10, 5.4], [3.6, 11, 5.2], [10, 10, 4.8], [16, 8.6, 4]]; wurm(v, false); if (fein) for (const [x, y, r] of v) st(bez(...pu(x + r * 0.6, y + r * 0.8), ...pu(x + r * 1.1, y), ...pu(x + r * 0.5, y - r * 0.8), 0.9 * u, 0.9 * u), E, { over: [M, L], sep: false, flat: 1 }); for (const [x, y] of [[-1, 15], [6, 16], [13, 14]]) flame(...pu(x, y), 5.4 * u); kopf(-11, 12.5, 7.2, { big: 1.25 }); flame(...pu(-9, 19), 6 * u);
    } else if (n === 'Wickelruh') {
      bo(-26, 46, 0, 51, 26, 47, 2.4, 1.6, HZ); blatt(-20, 47, 0.6, 9, 3, BL); blatt(19, 49, -0.7, 9, 3, BL); blatt(8, 49, 0.9, 8, 2.6, BL); li(0, 49, 0, 40, 0.8, WH, { flat: 2 }); st(cat(ell(...pu(0, 26), 11 * u, 13.5 * u), poly([...pu(-5, 37), ...pu(5, 37), ...pu(2, 43), ...pu(-2, 43)]), poly([...pu(-7, 15), ...pu(7, 15), ...pu(0, 7)])), M); if (fein) for (const [y, d] of [[37, 2], [31, -2.5], [17, 2.5], [12, -1.5]]) st(bez(...pu(-11, y + d), ...pu(0, y - 3.4), ...pu(11, y - d), 1.1 * u, 1.1 * u), WH, { over: [M], sep: true, flat: 2 }); if (!B) { st(ell(...pu(-0.5, 24.5), 8 * u, 4.4 * u), BK, { over: [M], flat: 0 }); st(ell(...pu(-0.5, 24.2), 7 * u, 3.6 * u), A, { over: [BK], sep: false }); } auge = 'sleepy'; const p = pu(-0.5, 24.4); face = { x: p[0], y: p[1], hr: 8 * u, ex: 0.42, noMouth: true }; head = face;
    } else if (n === 'Falterra' || n === 'Lumiphor') {
      const m = n === 'Lumiphor', y = 24, FM = m ? A : A; const auge1 = (x, y1, r) => { if (!fein) return; el(x, y1, r, r, X, { over: [A, L, E], sep: true, flat: 0 }); el(x, y1, r * 0.62, r * 0.62, m ? BK : M, { sep: false, flat: 1 }); el(x - r * 0.2, y1 + r * 0.25, r * 0.2, r * 0.2, WH, { sep: false, flat: 0 }); };
      for (const [d, o] of [[1, undefined], [-1, FERN]]) { const f = d > 0 ? 1 : 0.82; if (m) { vi1([d * 1, y + 6, d * 26 * f, y + 21, d * 30 * f, y + 8, d * 20 * f, y - 2, d * 2, y - 2], FM, o); vi1([d * 2, y - 1, d * 20 * f, y - 1, d * 21 * f, y - 14, d * 13 * f, y - 22, d * 9 * f, y - 15, d * 2, y - 9], L, o); } else { st(cat(leaf(...pu(d, y + 3), d > 0 ? -0.75 : Math.PI + 0.75, 32 * f * u, 9.4 * u), leaf(...pu(d, y + 2), d > 0 ? -0.28 : Math.PI + 0.28, 27 * f * u, 8 * u)), FM, o); st(cat(leaf(...pu(d, y - 1), d > 0 ? 0.55 : Math.PI - 0.55, 23 * f * u, 7.6 * u), leaf(...pu(d, y - 2), d > 0 ? 1.05 : Math.PI - 1.05, 20 * f * u, 5 * u)), E, o); } if (fein) { const w = d > 0 ? 0 : Math.PI; for (const a of m ? [-0.6, -0.35, -0.12] : [-0.9, -0.62, -0.32]) st(lineC(...pu(d * 2, y + 2), ...pu(d * 2 + Math.cos(a) * 25 * f * d, y + 2 - Math.sin(a) * 25 * f), 0.3 * u), BK, { over: [A], sep: false, flat: 1 }); if (m) { auge1(d * 18 * f, y + 9, 4.4); auge1(d * 13 * f, y - 9, 3.2); } else { auge1(d * 19 * f, y + 15, 3.4); auge1(d * 13 * f, y - 9, 3); for (const [x, y1] of [[25, 11], [23, 4.4], [17, -14], [21, -7]]) el(d * x * f, y + y1, 1.3, 1.3, WH, { over: [A, E], sep: false, flat: 0 }); } } }
      st(cat(bez(...pu(0, y + 3), ...pu(1, y - 6), ...pu(4, y - 17), 4.4 * u, 1.8 * u)), M); ringe(0, y - 1, 3.6, y - 16, 4, 5); el(0, y + 4, 5, 4.6); if (m) for (let i = 0; i < 6; i++) blatt(-4 + i * 1.6, y + 6, 1.2 + (i - 3) * 0.25, 5, 1.6, L); for (const [d, o] of [[1, FERN], [-1, undefined]]) li(d * 2, y, d * 5 - 2, y - 7, 0.7, BK, o); fuehler(-2, y + 11, 6, m ? 'feder' : 'keule', m ? 11 : 10); kopf(-2, y + 11, 6.4, { big: 1.3 }); if (fein) { if (m) licht(-17, y + 23, 3); else for (const [x, y1] of [[-22, 8], [-15, 3], [22, 5], [9, 2]]) st(star(...pu(x, y1), 1.7 * u, 0.7 * u, 4, 0), X, { under: true, flat: 1 }); }
    } else if (n === 'Piekel' || n === 'Emsig' || n === 'Brandemse') {
      const g = n === 'Brandemse', z = g ? 1.3 : 0.92, h = g ? 9 : 0; if (g) { vi1([-28, 0, -14, 9, -4, 12, 10, 11, 20, 6, 28, 0], HZ); for (const [x, y] of [[-12, 4], [10, 5], [18, 2]]) { el(x, y, 2.6, 2, BK, { flat: 1 }); if (fein) el(x, y - 0.6, 1.4, 0.9, E, { sep: false, flat: 1 }); } if (fein) for (const [x, y] of [[21, 14], [24, 20], [22, 27]]) el(x, y, 2.4, 2, WH, { under: true, flat: 2 }); }
      const f = (x) => x * z, y = h + 9 * z; for (const o of [true, false]) for (let i = -1; i <= 1; i++) bein(f(1 + i * 2.4) + (o ? 1.6 : 0), y, f(i * 9 + 1) + (o ? 2 : 0), y + f(4), f(i * 12.5 + 1) + (o ? 2.4 : 0), h * (Math.abs(i) ? 0.55 : 0.95) + 0.8, 0.95 * z, A, o); st(ell(...pu(f(13), y + f(3)), 8 * z * u, 6.4 * z * u), M); ringe(f(6), y + f(2), f(20), y + f(4), f(6), 4); if (n === 'Piekel') vi1([f(20), y + f(5), f(20), y + f(1), f(26), y + f(2)], X); el(f(5), y + f(0.6), f(2.2)); el(f(0), y + f(1), f(4.6), f(4)); if (g) for (const x of [9, 15]) flame(...pu(f(x), y + f(8)), 8 * u); fuehler(f(-7), y + f(7), f(5), '', f(9)); kopf(f(-8), y + f(6), f(jung ? 7.6 : 7), { zange: g ? 1.2 : jung && n === 'Piekel' ? 0.9 : 0.5, zm: g ? BK : WH, big: 1.2 }); if (n === 'Emsig') { el(-16, 21, 3.4, 3, WH, { flat: 2 }); flame(...pu(-16, 21), 7 * u); bein(-6, 11, -13, 12, -15, 17.6, 0.9, A); } if (g) flame(...pu(f(-6), y + f(12)), 6 * u);
    } else if (n === 'Dornwacht' || n === 'Hornissa' || n === 'Summ' || n === 'Brummbass' || n === 'Wabenbrumm') {
      const wache = n === 'Dornwacht', biene = !wache && n !== 'Hornissa', z = { Dornwacht: 1.1, Hornissa: 1.12, Summ: 0.82, Brummbass: 1.16, 'Wabenbrumm': 1.1 }[n], f = (v) => v * z, y = wache ? 20 : 26, dick = biene ? 1.35 : 1, pelz = biene && n !== 'Wabenbrumm';
      if (n === 'Wabenbrumm') { for (const [x, y1] of [[16, 9], [23, 13], [16, 17], [23, 5], [9, 5]]) { st(star(...pu(x, y1), 5 * u, 4.4 * u, 6, 0.52), GO, { flat: 0 }); st(star(...pu(x, y1), 2.8 * u, 2.4 * u, 6, 0.52), GO, { sep: false, flat: x === 16 ? 1 : 5 }); } for (const [x, y1] of [[26, 19], [8, 0.5]]) for (let i = 0; i < 5; i++) el(x + Math.cos(i * 1.257) * 2, y1 + 2 + Math.sin(i * 1.257) * 2, 1.6, 1.6, PK); }
      const fl = wache ? [[-0.5, 21, 4], [0.05, 17, 3.4]] : [[-1.15, biene ? 19 : 25, biene ? 6.4 : 5.2], [-0.55, biene ? 16 : 21, biene ? 5.4 : 4.4]]; for (const [a, l, w1] of fl) haut(f(4), y + f(5), a - 0.35, f(l) * 0.9, f(w1), WH, FERN);
      if (wache) { for (const [x, kx, ky, fx] of [[-1, -6, 10, -8], [2, 6, 10, 5], [3, 12, 12, 14]]) bein(x, 15, kx, ky, fx, 0.8, 1.2, A, x === 3); st(bez(...pu(4, 17), ...pu(11, 12), ...pu(13, 4), 6 * u, 3 * u), M); ringe(5, 17, 13, 5, 6, 5); vi1([10.6, 4, 15.6, 5, 14.6, -0.5], X); el(1, 21, 6.4, 5.6, A); li(-15, 0.5, -10, 42, 1, HZ); vi1([-12.4, 40, -7.6, 41, -9, 50], X); bein(-2, 21, -8, 17, -12.4, 22, 1.3, A); bein(2, 22, -4, 14, -13.4, 14, 1.2, A, false); fuehler(-2, 32, 6, 'lang', 9); kopf(-2, 30.5, 7.2, { zange: 0.8, platte: true, big: 1.05 }); }
      else { const ex = biene ? 15 : 20, ey = biene ? 8 : 4; st(bez(...pu(f(4), y), ...pu(f(biene ? 11 : 13), y - f(2)), ...pu(f(ex), y - f(ey + 5)), 6.6 * dick * z * u, 3 * z * u), M); ringe(f(3), y, f(ex), y - f(ey + 5), f(7 * dick), biene ? 5 : 6, n === 'Hornissa' ? X : BK); vi1([f(ex - 1), y - f(ey + 7), f(ex + 2.4), y - f(ey + 5), f(ex + (biene ? 3 : 6)), y - f(ey + (biene ? 11 : 15))], n === 'Hornissa' ? X : BK, { flat: 0 }); el(f(-1), y + f(2), f(6.6), f(6), pelz ? L : A); if (pelz && fein) for (let i = 0; i < 9; i++) st(leaf(...pu(f(-1) + Math.cos(i * 0.7) * f(4.4), y + f(2) + Math.sin(i * 0.7) * f(4)), -i * 0.7, f(4) * u, 1.2 * u), L, { flat: i % 2 ? 0 : undefined }); for (const [x, o] of [[4, true], [0, false], [-4, false]]) bein(f(x), y - f(2), f(x - 2), y - f(8), f(x - 5), y - f(12), 0.95 * z, n === 'Hornissa' ? A : BK, o); for (const [a, l, w1] of fl) haut(f(2), y + f(6), a, f(l), f(w1)); fuehler(f(-7), y + f(5), f(5.4), biene ? 'keule' : 'lang', f(8)); kopf(f(-8), y + f(4.6), f(biene ? 7 : 6.8), { zange: n === 'Hornissa' ? 1.1 : 0, big: biene ? 1.25 : 1.05 }); if (n === 'Summ') noten([[-20, 38], [-13, 44]]); if (n === 'Brummbass') noten([[-24, 40], [-16, 47], [22, 44]]); if (n === 'Wabenbrumm') vi1([-14, 36, -13, 41, -10.6, 38, -8.6, 42.5, -6.6, 38, -4, 41, -3.6, 36], GO); }
    } else if (['Grashupf', 'Zirp', 'Fiedelbein', 'Weitsatz', 'Knister', 'Voltgrille', 'Konzertan'].includes(n)) {
      if (n === 'Konzertan') {
        for (const [x, kx, fx, o] of [[1, 8, 9, true], [-1, -5, -5, false]]) bein(x, 15, kx, 9, fx, 0.8, 1.7, A, o); st(bez(...pu(2, 18), ...pu(8, 12), ...pu(12, 5), 5.6 * u, 2.4 * u), M); blatt(4, 30, 1.15, 29, 5, BK, { flat: 0 }); blatt(1, 30, 1.4, 26, 4.4, BK, { flat: 0 }); st(bez(...pu(1, 17), ...pu(0, 24), ...pu(-1, 31), 5 * u, 5.4 * u), M); if (!B) { vi1([-5, 33, 3, 33, -1, 20], WH, { over: [M], flat: 0 }); vi1([-4, 32.4, -4, 29.4, 2, 32.4, 2, 29.4], X, { flat: 0 }); } bein(4, 30, 12, 34, 15, 42, 1.5, A, true); bein(-4, 30, -13, 28, -17, 36, 1.5, A); li(-15, 33, -23, 47, 0.7, WH, { flat: 0 }); el(-15, 33, 1.7, 1.6, HZ); fuehler(-1, 42, 6, 'lang', 13); kopf(-1, 41, 7.2, { big: 1.1 }); noten([[-27, 36], [21, 47], [24, 36]]); if (fein) for (let i = -1; i <= 1; i++) blatt(-1 + i * 2, 47, -1.57 + i * 0.5, 6, 1.6, X);
      } else {
        const z = { Grashupf: 0.86, Zirp: 0.86, Knister: 0.88, Fiedelbein: 1.06, Weitsatz: 1.16, Voltgrille: 1.18 }[n], f = (v) => v * z, sp = n === 'Weitsatz', y0 = sp ? 24 : 9 * z, k = sp ? 0.34 : 0.12, L1 = (x, y) => [f(x), y0 + f(y) - f(x) * (sp ? 0.42 : 0.1)], gr = c.t1 === 'schall' || c.t1 === 'funke';
        if (sp) { for (const [o, d] of [[true, 3], [false, 0]]) { const [x, y] = L1(8 + d, -1); li(x, y, x + 13, y + 1, 2, A, o ? FERN : undefined); li(x + 13, y + 1, x + 25, y - 10, 0.9, A, o ? FERN : undefined); li(x + 25, y - 10, x + 28, y - 9, 0.8, A, o ? FERN : undefined); } } else sprung(f(7), y0 - f(1), f(16), A, true);
        for (const [x, o] of [[1, true], [-5, true], [-1, false], [-7, false]]) { const [a, b] = L1(x, -2); sp ? bein(a, b, a - 5, b - 3, a - 9, b + 1, 0.9 * z, A, o) : bein(a, b, a - f(2.4), b - f(1), a - f(4), 0.8, 0.9 * z, A, o); }
        st(bez(...pu(...L1(-4, 1)), ...pu(...L1(6, 0)), ...pu(...L1(19, 1.6)), 5 * z * u, 1.8 * z * u), M); ringe(...L1(3, 0), ...L1(18, 1), f(4.6), 6); if (gr) { blatt(...L1(-3, 5), 0.1 + k * 0.4, f(22), f(3.6), n === 'Voltgrille' ? X : A); if (fein) { const a = pu(...L1(0, 5)), b = pu(...L1(16, 4.4)); st(lineC(...a, ...b, 0), n === 'Voltgrille' ? X : A, { over: [A, X], sep: false, flat: 2 }); } } else { blatt(...L1(-2, 5), sp ? 0.1 : 0.02, f(23), f(3), A); if (sp) for (const a of [-0.75, -0.35]) haut(...L1(0, 5), a, 23, 4.6); }
        st(ell(...pu(...L1(-5, 2.4)), 5.6 * z * u, 5.6 * z * u), M); if (!sp) sprung(f(4), y0 - f(1), f(n === 'Fiedelbein' ? 17 : 18), A, false);
        const h = L1(-12, 6); fuehler(h[0], h[1], f(5.4), 'lang', f(12)); kopf(h[0], h[1], f(jung ? 7.4 : 6.8), { big: 1.25 });
        if (n === 'Zirp') noten([[-22, 27], [-14, 33]]); if (n === 'Fiedelbein') { const vx = h[0] - 6, vy = h[1] - 9; st(cat(ell(...pu(vx, vy), 4.6 * u, 5.2 * u), ell(...pu(vx - 5.4, vy - 4.4), 5.4 * u, 5.8 * u)), HZ); li(vx + 2, vy + 2, vx + 10, vy + 9, 1.1, HZ, { flat: 2 }); if (fein) { li(vx - 7, vy - 6, vx + 9, vy + 8, 0.3, WH, { sep: false, flat: 0 }); el(vx - 2.6, vy - 2.2, 1.2, 1.2, BK, { sep: false, flat: 1 }); } li(vx - 13, vy + 6, vx + 7, vy - 7, 0.6, WH, { flat: 0 }); bein(-6, y0 - 1, vx + 3, vy - 8, vx + 6, vy - 6, 1.1, A); noten([[-28, 34], [-20, 40]]); }
        if (gr && c.t1 === 'funke') { const bl = (x, y, q) => vi1([x, y, x + 3 * q, y - 4 * q, x + 1 * q, y - 4.4 * q, x + 4 * q, y - 10 * q, x - 1.4 * q, y - 5.6 * q, x + 0.6 * q, y - 5 * q, x - 1.6 * q, y - 1 * q], X, { flat: 1 }); bl(f(16), f(27), z * 0.8); bl(f(23), f(20), z * 0.6); if (n === 'Voltgrille') { bl(-24, 36, 0.9); bl(8, 45, 0.9); } }
        if (n === 'Grashupf') { blatt(-20, 2, -1.7, 15, 2, BL, { under: true }); blatt(-17, 2, -1.3, 19, 2.2, BL, { under: true }); blatt(21, 2, -1.8, 16, 2, BL, { under: true }); } if (sp && fein) for (const [x0, y1] of [[16, 5], [22, 8], [10, 3]]) li(x0, y1, x0 + 6, y1 + 1, 0.5, WH, { under: true, flat: 2 });
      }
    } else if (n === 'Lampyr') {
      const y = 24; for (const [a, l] of [[-1.0, 20], [-0.45, 18]]) haut(3, y + 5, a - 0.2, l * 0.9, 4.6, WH, FERN); st(bez(...pu(2, y), ...pu(9, y - 2), ...pu(16, y - 7), 6 * u, 5 * u), M); ringe(2, y, 13, y - 5, 6, 4); licht(18, y - 9, 6.4); vi1([-3, y + 4, 4, y + 9, 15, y + 14, 12, y + 7, 3, y + 2], A); el(-1, y + 2, 6, 5.4, A); for (const [x, o] of [[4, true], [0, false], [-3, false]]) bein(x, y - 3, x - 3, y - 9, x - 1, y - 13, 0.9, BK, o); for (const [a, l] of [[-1.1, 21], [-0.6, 18]]) haut(1, y + 6, a, l, 4.8); fuehler(-8, y + 6, 5, 'lang', 8); kopf(-8, y + 5, 6.8, { big: 1.3 });
    } else if (n === 'Piesack' || n === 'Stechsumm') {
      const z = n === 'Piesack' ? 0.86 : 1.16, f = (v) => v * z, y = 27; for (const a of [-1.3, -0.85]) haut(f(2), y + f(4), a - 0.3, f(19), f(3.6), WH, FERN); for (const [kx, ky, fx, fy, o] of [[8, 6, 15, -14, true], [2, 7, 4, -17, true], [-6, 5, -10, -16, false], [4, 5, 10, -18, false], [-2, 6, -4, -19, false]]) bein(f(0), y, f(kx), y + f(ky), f(fx), y + f(fy), 0.6 * z, BK, o); st(bez(...pu(f(2), y), ...pu(f(9), y - f(2)), ...pu(f(17), y - f(9)), 3.8 * z * u, 2 * z * u), M); ringe(f(3), y, f(17), y - f(8), f(3.8), 6, X); el(f(0), y + f(2.4), f(5), f(4.8), A); for (const a of [-1.35, -0.85]) haut(f(1), y + f(6), a, f(21), f(3.8)); fuehler(f(-6), y + f(4), f(4.6), 'feder', f(7)); li(f(-9), y - f(0), f(-22), y - f(8), 0.8 * z, BK, { flat: 0 }); kopf(f(-7), y + f(3), f(6), { big: 1.35, wange: false }); if (n === 'Stechsumm' && !B) { el(f(-22), y - f(10.6), 1, 1.5, PK, { flat: 0 }); }
    } else if (n === 'Teichnadel' || n === 'Glasflügel') {
      const g = n === 'Glasflügel', z = g ? 1.12 : 0.84, f = (v) => v * z, y = g ? 28 : 24; haut(f(0), y + f(4), -2.5, f(24), f(3.8), g ? X : WH, FERN); haut(f(2), y + f(3), -2.85, f(21), f(3.6), g ? X : WH, FERN); st(bez(...pu(f(2), y), ...pu(f(14), y + f(1)), ...pu(f(29), y - f(7)), 2.8 * z * u, 1.5 * z * u), M); ringe(f(5), y + f(0.4), f(28), y - f(6), f(2.6), 8); el(f(-1), y + f(1.4), f(5.6), f(5)); for (const [x, o] of [[1, true], [-3, false]]) bein(f(x), y - f(2), f(x - 4), y - f(6), f(x - 3), y - f(10), 0.8 * z, BK, o); haut(f(0), y + f(4.6), -0.95, f(29), f(4.2)); haut(f(1), y + f(3.6), -0.5, f(27), f(4.4)); if (fein) for (const [a, l] of [[-0.95, 25], [-0.5, 23]]) { const e = pu(f(0.5), y + f(4)); st(ell(e[0] + Math.cos(a) * f(l) * u, e[1] + Math.sin(a) * f(l) * u, 1.6 * z * u, 1.2 * z * u), X, { over: [WH], sep: false, flat: 0 }); } kopf(f(-9), y + f(3.4), f(6.4), { big: 1.45, wange: false }); if (g && fein) for (const [x, y1] of [[22, 47], [-20, 44], [12, 50]]) st(star(...pu(x, y1), 2.8 * u, 1 * u, 4, 0), X, { flat: 1 }); if (!g) { el(3, 2, 20, 2.6, WA, { flat: 0 }); if (fein) li(-6, 2, 8, 2, 0.5, WH, { over: [WA], sep: false, flat: 0 }); }
    } else if (n === 'Lauerblatt' || n === 'Sensenblum') {
      const g = n === 'Sensenblum', z = g ? 1.14 : 0.86, f = (v) => v * z; if (!g) { blatt(16, 1, -1.9, 17, 3, BL); blatt(-14, 1, -1.2, 13, 2.6, BL); } for (const [x, kx, ky, fx, o] of [[8, 14, 15, 20, true], [4, 0, 14, -4, true], [9, 17, 13, 24, false], [4, 6, 13, 3, false]]) { bein(f(x), f(11), f(kx), f(ky), f(fx), 0.8, 1.1 * z, A, o); if (g && fein) blatt(f((x + kx) / 2), f((11 + ky) / 2), 1.5, 6, 2.6, o ? A : PK); }
      if (g) { for (const [a, l] of [[0.0, 20], [-0.35, 21], [0.35, 18]]) blatt(f(4), f(13), a, f(l), f(4.4), PK, a ? undefined : { flat: 0 }); } else { blatt(f(2), f(12), -0.05, f(23), f(5), BL); blatt(f(2), f(11), 0.22, f(20), f(4), BL); } st(bez(...pu(f(7), f(12)), ...pu(f(-1), f(15)), ...pu(f(-4), f(28)), 4.4 * z * u, 2.8 * z * u), M); if (g) for (const a of [-0.2, 0.5, 2.6, 3.3]) blatt(f(-4), f(25), a, f(7), f(2.6), PK);
      const sense = (x, y, fern) => { const o = fern ? FERN : undefined; bo(x, y, x - f(6), y - f(6), x - f(11), y + f(1), 1.7 * z, 1.6 * z, A, o); st(bez(...pu(x - f(11), y + f(1)), ...pu(x - f(17), y - f(1)), ...pu(x - f(15), y - f(12)), 2.2 * z * u, 0.5 * z * u), g ? X : A, o); if (fein) for (let i = 1; i < 4; i++) { const t = i / 4; vi1([x - f(12.4 + t * 2.6) + 1.4, y - f(t * 6) - 0.2, x - f(12.4 + t * 2.6) + 1.4, y - f(t * 6) - 1.8, x - f(12.4 + t * 2.6) + 4, y - f(t * 6) - 1.6], WH, { flat: 0 }); } }; sense(f(-1), f(27), true); const hy = f(34); fuehler(f(-7), hy, f(4.6), 'lang', f(9)); const p = [f(-7), hy]; vi1([p[0] - f(8), p[1] + f(3.4), p[0] - f(5), p[1] + f(5.6), p[0] + f(6), p[1] + f(5.4), p[0] + f(8), p[1] + f(2.6), p[0] + f(1), p[1] - f(6), p[0] - f(3), p[1] - f(6.4)], M); if (g) { for (const a of [-0.45, 0, 0.45]) blatt(p[0] + 1, p[1] + f(5), -1.57 + a, f(7), f(2.2), PK); } else blatt(p[0] + 1, p[1] + f(4), -1.3, f(8), f(2.6), PK); const pp = pu(p[0] - f(0.6), p[1] + f(1.6)); face = { x: pp[0], y: pp[1], hr: f(7.6) * u, ex: 0.5, noMouth: true, big: 1.1 }; head = { x: pp[0], y: pp[1], rx: f(7) * u, ry: f(6) * u }; kopfWerk(...pu(p[0] - f(1), p[1] - f(3)), f(6) * u, 0, laune).maul(0, 0, 0.26); sense(f(-4), f(25), false);
    } else if (n === 'Fädel' || n === 'Spinnax' || n === 'Netzwitwe') {
      const z = { 'Fädel': 0.8, Spinnax: 1.02, Netzwitwe: 1.1 }[n], f = (v) => v * z, y = n === 'Netzwitwe' ? 24 : n === 'Spinnax' ? 26 : 9; if (n === 'Netzwitwe') { const O = [0, 27], ra = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283 + 0.2; ra.push(a); li(O[0], O[1], O[0] + Math.cos(a) * 31, O[1] + Math.sin(a) * 26, 0.4, WH, { flat: 2 }); } if (fein) for (const r of [10, 17, 24, 30]) for (let i = 0; i < 10; i++) { const a = ra[i], b = ra[(i + 1) % 10] + (i === 9 ? 6.283 : 0), m1 = (a + b) / 2, k = r * 0.84; bo(O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r * 0.84, O[0] + Math.cos(m1) * r * 0.8, O[1] + Math.sin(m1) * k * 0.8, O[0] + Math.cos(b) * r, O[1] + Math.sin(b) * r * 0.84, 0.35, 0.35, WH, { flat: 2 }); if ((i * 7 + r) % 4 === 0) el(O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r * 0.84 - 1, 1.3, 1.5, WA, { flat: 0 }); } } if (n === 'Spinnax') li(0, y, 0, 60, 0.5, WH, { flat: 2 });
      for (const d of [1, -1]) for (let i = 0; i < 4; i++) { const a = [0.95, 0.42, -0.2, -0.75][i], l = f(15), kx = d * (f(5) + Math.cos(a) * l * 0.8), ky = y + f(1) + Math.sin(a) * l * 0.8 + f(5), fx = kx + d * f(n === 'Netzwitwe' ? 6 : 4.4), fy = n === 'Fädel' ? 0.8 : ky - f(9 - i); li(d * f(4), y + f(1), kx, ky, 1.5 * z, A, d > 0 ? FERN : undefined); li(kx, ky, fx, fy, 1 * z, A, d > 0 ? FERN : undefined); if (fein) el((d * f(4) + kx) / 2, (y + f(1) + ky) / 2, 1.5 * z, 1.3 * z, X, { over: [A], sep: false, flat: 0 }); }
      const hb = n === 'Fädel' ? 5 : 8; el(f(2), y + f(hb), f(9.4), f(9)); if (fein) { if (n === 'Netzwitwe') { vi1([f(-2.5), y + f(14), f(6.5), y + f(14), f(2), y + f(9)], X, { over: [M], sep: false, flat: 0 }); vi1([f(-2), y + f(4.4), f(6), y + f(4.4), f(2), y + f(9)], X, { over: [M], sep: false, flat: 0 }); } else for (const [x, y1] of [[-2, 4], [3, 6], [6, 1], [0, -1]]) el(f(2 + x), y + f(hb + y1), 1.5 * z, 1.3 * z, X, { over: [M], sep: false, flat: 0 }); } const kx = f(-2), ky = y - f(n === 'Fädel' ? 0 : 1); for (const d of [-0.45, 0.3]) if (!B) vi1([kx + f(d * 7 - 1.3), ky - f(4), kx + f(d * 7 + 1.3), ky - f(4), kx + f(d * 7), ky - f(9)], WH, { flat: 0 }); st(ell(...pu(kx, ky), 7.2 * z * u, 6 * z * u), M); if (det) for (const [x, y1] of [[-3.4, 4.2], [-0.6, 5], [2.4, 4.4]]) el(kx + f(x), ky + f(y1), 1 * z, 0.9 * z, X, { sep: false, flat: 1 }); const p = pu(kx - f(0.8), ky - f(0.2)); face = { x: p[0], y: p[1], hr: f(7.6) * u, ex: 0.4, noMouth: true, big: 1.1 }; head = face;
    } else {
      // Kaefer: Panzwurm, Brummhorn, Russkaefer, Schmelzpanz, Harzperl, Bernbrumm, Ambrakaef
      const z = { Panzwurm: 1.0, Brummhorn: 1.22, 'Rußkäfer': 0.84, Schmelzpanz: 1.2, Harzperl: 0.8, Bernbrumm: 1.0, 'Ambrakäf': 1.2 }[n], f = (v) => v * z, bern = ['Harzperl', 'Bernbrumm', 'Ambrakäf'].includes(n), glut = c.t1 === 'glut', SM = bern ? GO : glut ? BK : M, y = f(9);
      if (n === 'Panzwurm') { vi1([-27, 0, -26, 10, -18, 15, -11, 11, -10, 0], WH, { flat: 2 }); el(-19, 13.4, 5, 1.8, BL); } if (n === 'Rußkäfer') { el(3, 1.6, 20, 2.6, WH, { flat: 2 }); if (fein) for (const [x, y1] of [[-14, 3], [18, 3], [12, 1]]) el(x, y1, 1, 0.8, E, { flat: 1 }); }
      beine(f(4), y, f(9), f(8), A, 1.4 * z); st(cat(ell(...pu(f(6), y + f(5)), 14 * z * u, 10.4 * z * u)), SM, bern || !glut ? undefined : { flat: undefined }); if (fein) { st(bez(...pu(f(-6), y + f(10)), ...pu(f(6), y + f(14.6)), ...pu(f(19), y + f(6)), 0.6 * u, 0.6 * u), SM, { over: [SM], sep: false, flat: 3 }); if (bern) { for (const [x, y1, r] of [[1, 5, 1.6], [11, 8, 1.3], [8, 1, 1]]) el(f(x), y + f(y1), r, r, GO, { over: [GO], sep: false, flat: 1 }); if (n === 'Ambrakäf') { blatt(f(4), y + f(1), -1.2, f(11), f(2), BL, { over: [GO], sep: false, flat: 2 }); for (const a of [-2.2, -0.4]) blatt(f(6), y + f(5), a, f(6), f(1.5), BL, { over: [GO], sep: false, flat: 2 }); el(f(13), y + f(4), 1.6, 1.1, BK, { over: [GO], sep: false, flat: 0 }); } vi1([f(-3), y + f(9), f(3), y + f(12.4), f(1), y + f(8.4)], WH, { over: [GO], sep: false, flat: 0 }); } else if (glut) { for (const [x, y1, l1] of [[-1, 11, 8], [5, 13, 12], [11, 12, 7], [16, 9, 6]]) { bo(f(x), y + f(y1), f(x - 1), y + f(y1 - l1 * 0.5), f(x + 0.4), y + f(y1 - l1), 0.7 * z, 1.1 * z, E, { over: [BK], sep: false, flat: 1 }); } for (const [x, y1] of [[1.6, 1], [9, 2], [13.6, 1.4]]) el(f(x), y + f(y1), 1 * z, 1 * z, E, { over: [BK], sep: false, flat: 0 }); } else for (const [x, y1] of [[2, 7], [10, 8], [15, 3], [6, 2]]) el(f(x), y + f(y1), 1.8 * z, 1.4 * z, A, { over: [M], sep: false, flat: 0 }); }
      st(ell(...pu(f(-8), y + f(4.4)), 7.4 * z * u, 7.8 * z * u), n === 'Panzwurm' || n === 'Brummhorn' ? A : M); if (n === 'Schmelzpanz') for (const [x, q] of [[2, 9], [10, 11], [17, 8]]) flame(...pu(f(x), y + f(14 - Math.abs(x - 7) * 0.25)), q * u); if (n === 'Ambrakäf') for (const x of [-11, -8, -5]) vi1([f(x - 1.2), y + f(11), f(x + 1.4), y + f(11.4), f(x + 1), y + f(16)], GO);
      const h = [f(-15), y + f(2.6)]; if (n === 'Brummhorn') { bo(h[0] - f(1), h[1] + f(3), h[0] - f(9), h[1] + f(12), h[0] - f(5), h[1] + f(24), 2.8 * z, 1 * z, A); bo(h[0] - f(5.4), h[1] + f(20), h[0] - f(9), h[1] + f(23), h[0] - f(10), h[1] + f(27), 1.2 * z, 0.5 * z, A); bo(f(-9), y + f(11), f(-17), y + f(21), f(-24), y + f(18), 2.2 * z, 0.8 * z, A); } else if (n === 'Panzwurm') bo(h[0], h[1] + f(3), h[0] - f(3), h[1] + f(9), h[0] - f(1), h[1] + f(13), 2 * z, 0.8 * z, A); else fuehler(h[0] + f(1), h[1] + f(1), f(5), 'keule', f(8)); kopf(h[0], h[1], f(jung ? 7.4 : 6.8), { zange: jung || BLICK[n] ? 0 : 0.9, zm: BK, big: 1.2 }); if (n === 'Bernbrumm') for (const x of [-8, 3, 14]) { bo(f(x), 3, f(x), 1, f(x) - 0.6, -0.4, 2, 1.6, GO, { flat: 0 }); }
    }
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
      ex = 0.38; fxA = -0.16; fyA = wi && q3 ? 0.04 : -0.06; gAuge = wi && q3 ? 1.25 : 1.05;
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
      ex = 0.42; fxA = -0.1; fyA = -0.3; gAuge = q3 === 1 ? 1.25 : 1.1;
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
      if (fein) { const p0 = q(-0.42, -0.1); auge2 = { x: p0[0], y: p0[1], hr: R }; }           // im Profil sieht man ein Auge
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
    if (head && !B) {
      const hx = head.x, hy = head.y;
      if (zeich === 'maske' && face) P.stamp(ell(face.x, face.y, face.hr * (face.single ? 0.5 : 0.95), face.hr * 0.32), A, { over: [M], keepSh: true });
      if (zeich === 'blesse') P.stamp(ell(hx, hy - head.ry * 0.45, head.rx * 0.2, head.ry * 0.55), L, { over: [M], keepSh: true });
      if (zeich === 'stirn') P.stamp(star(hx, hy - head.ry * 0.5, Math.max(2, head.rx * 0.3), Math.max(1, head.rx * 0.12), 4, 0), X, { over: [M], keepSh: true });
      if (zeich === 'kehle') P.stamp(ell(hx, hy + head.ry * 0.95, head.rx * 0.6, head.ry * 0.4), L, { over: [M], keepSh: true });
      if (zeich === 'wange' && face && !face.single) for (const d of [-1, 1]) P.stamp(ell(face.x + d * face.hr * 0.8, face.y + face.hr * 0.4, Math.max(1, face.hr * 0.17), Math.max(1, face.hr * 0.13)), X, { over: [M], keepSh: true });
    }
    if (zeich === 'sattel' && body) P.stamp(ell((body.x0 + body.x1) / 2, body.y0 + (body.y1 - body.y0) * 0.22, (body.x1 - body.x0) * 0.32, (body.y1 - body.y0) * 0.3), A, { over: [M], keepSh: true });
    if (HANDGEBAUT.includes(c.arche)) { /* eigene Zeichnung */ } else if (!has('glatt') && (has('streifen') || zeich === 'streifen' || (T('funke') && vi % 3 === 2))) { const b = body || P.bounds(); streifen(b.x0, b.x1, b.y0 + (b.y1 - b.y0) * 0.15, b.y1 - (b.y1 - b.y0) * 0.2, 3, A); }
    else if (!has('glatt') && (has('flecken') || zeich === 'flecken' || (T('moder') && vi % 2 === 0))) flecken([M, T('moder') ? X : A], 5 + Math.round(ev * 3), 1.6 * S + 0.6);
    if (T('frost') && ev >= 0.4 && body && !HANDGEBAUT.includes(c.arche)) { for (const d of [-1, 1]) P.stamp(poly([cx + d * (body.x1 - body.x0) * 0.32, body.y0 + 2, cx + d * (body.x1 - body.x0) * 0.5 + d * 3 * S, body.y0 - 4 * S, cx + d * (body.x1 - body.x0) * 0.48, body.y0 + 5 * S]), X, { under: true }); }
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
    if (c.arche === 'zwei' && !['Rankiro', 'Welluk'].includes(c.name)) return;
    if (['vogel', 'vogelflug', 'golem', 'geist', 'drache', 'schlange', 'fisch', 'krebs', 'raupe', 'kokon', 'falter', 'ameise', 'kaefer', 'mantis'].includes(c.arche) || EIGEN_WESEN.has(c.name)) return;
    if (['Zündel', 'Lohfang', 'Kläff', 'Spürtreu', 'Tröt', 'Rüsselhorn', 'Mammutan', 'Wuschel', 'Wollwidder', 'Tupfkitz', 'Zwölfender', 'Pirsch', 'Mondluchs', 'Müffel', 'Stinkfell', 'Meck', 'Bockhorn', 'Gipfelram', 'Stößel', 'Rammhorn', 'Munkel', 'Zwielicht', 'Finsterfell', 'Wachkatz', 'Sphinxa', 'Sonnenmähn', 'Winsel', 'Jaulwolf', 'Schnurr', 'Samtpfot', 'Fauch', 'Schneenas'].includes(c.name)) return;   // hier waechst das Tier selbst: Hoerner, Ruessel, Schweif, Maehne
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
  // ---------- Rueckansicht: 3/4 von hinten, Kopf zur Gegnerseite gedreht (vor dem Spiegeln nach links) ----------
  function rueckBlick(hx, hy, hr, schnauze) {
    const gx = hx - hr * 0.38, gy2 = hy + hr * 0.06;
    if (!opt.mini) {
      P.stamp(ell(hx - hr * 0.62, hy + hr * 0.22, hr * 0.34, hr * 0.26), L, { over: [M, L], sep: false, flat: 0 });
      if (schnauze) P.stamp(ell(hx - hr * 0.78, hy + hr * 0.28, hr * 0.28, hr * 0.2), L, { over: [M, L], sep: false, flat: 0 });
      if (schnauze && hr > 6 * Z) P.stamp(ell(hx - hr * 0.92, hy + hr * 0.22, Math.max(0.8, hr * 0.1), Math.max(0.6, hr * 0.08)), BK, { sep: false, flat: 1 });
    }
    face = { x: gx, y: gy2, hr: hr * 1.05, single: true, noMouth: true };
    auge2 = { x: gx, y: gy2, hr: hr * 1.05 };
  }
  function rueckNacken(hx, hy, hrx, hry) {
    if (opt.mini) return;
    P.stamp(ell(hx + hrx * 0.08, hy + hry * 0.55, hrx * 0.42, hry * 0.28), M, { over: [M], sep: false, cy: hy, ry: hry, cx: hx, rx: hrx });
    for (let y = Math.round(hy - hry * 0.15); y < hy + hry * 0.7; y += Math.max(2, Math.round(2.2 * Z))) {
      const x = Math.round(hx + hrx * 0.06); if (P.get(x, y) === M) P.sh[y * G + x] = 2;
    }
  }
  function rueckWirbel(bx, y0, y1) {
    if (opt.mini) return;
    const x = Math.round(bx);
    for (let y = Math.round(y0); y <= Math.round(y1); y += Math.max(2, Math.round(2.4 * Z))) if (P.get(x, y) === M || P.get(x, y) === A) P.sh[y * G + x] = 2;
  }
  function rueckOhren(hx, hy, hrx, hry) {
    ears(ohr, hx, hy, hrx, hry, Math.max(3 * Z, hrx * (0.68 + ev * 0.28)));
    if (T('ranke') && ohr !== 'blatt' && !has('keinSpross') && !['pflanze', 'baum', 'pilz'].includes(c.arche)) {
      P.stamp(leaf(hx, hy - hry * 0.9, -Math.PI / 2 - 0.55, hrx * 0.82, hrx * 0.24), E);
      P.stamp(leaf(hx, hy - hry * 0.9, -Math.PI / 2 + 0.55, hrx * 0.82, hrx * 0.24), E);
    }
    if (has('kamm') || (T('flut') && ev >= 0.5 && ohr !== 'flosse')) P.stamp(poly([hx - hrx * 0.28, hy - hry * 0.78, hx + hrx * 0.08, hy - hry * 1.62, hx + hrx * 0.42, hy - hry * 0.78]), A);
    if (T('glut') && ohr !== 'flamme' && schweif !== 'flamme' && !has('keinFeuer')) flame(hx + hrx * 0.05, hy - hry * 0.78, hrx * 0.78);
    if (has('maehne')) { for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.2 + i * Math.PI * 1.4 / 10; P.stamp(ell(hx + Math.cos(a) * hrx * 1.05, hy + Math.sin(a) * hry * 0.95, hrx * 0.34, hry * 0.34), A); } }
  }
  function rueckSchweifHoch(kind, x, y, s) {
    if (!kind || kind === 'none') return;
    const d = f.tailDir, tx = x + d * s * 0.55, ty = y - s * 1.15;
    if (kind === 'busch' || kind === 'puschel') {
      P.stamp(bez(x, y, x + d * s * 0.35, y - s * 0.35, tx, ty, s * 0.22, s * 0.38), M);
      P.stamp(ell(tx, ty - s * 0.08, s * 0.32, s * 0.34), L, { sep: false });
    } else if (kind === 'flamme') {
      P.stamp(bez(x, y, x + d * s * 0.4, y - s * 0.2, tx, ty + s * 0.2, s * 0.16, s * 0.1), M); flame(tx, ty + s * 0.25, s * 0.85);
    } else if (kind === 'blatt') {
      P.stamp(bez(x, y, x + d * s * 0.3, y - s * 0.2, tx, ty, s * 0.14, s * 0.1), M); P.stamp(leaf(tx, ty, -Math.PI / 2 + d * 0.25, s * 0.9, s * 0.32), E);
    } else if (kind === 'flosse') {
      P.stamp(bez(x, y, x + d * s * 0.4, y - s * 0.15, tx, ty + s * 0.15, s * 0.2, s * 0.12), M);
      P.stamp(poly([tx - d * s * 0.15, ty + s * 0.2, tx + d * s * 0.55, ty - s * 0.55, tx + d * s * 0.2, ty + s * 0.15, tx + d * s * 0.6, ty + s * 0.55]), A);
    } else tail(kind, x, y, s * 1.05, d);
  }
  function rueckenPlan() {
    const fein = !opt.mini, d0 = f.tailDir;
    if (c.name === 'Haifürst' || arche === 'fisch' || arche === 'wal' || arche === 'rochen') {
      const brx = (arche === 'wal' ? 18 : arche === 'rochen' ? 20 : 15) * S * f.bw, bry = (arche === 'rochen' ? 9 : 10) * S * f.bh, byc = gy - bry - 6 * S, hx = cx - brx * 0.42, hy = byc - bry * 0.15;
      P.stamp(poly([cx + brx * 0.55, byc, cx + brx + 10 * S, byc - (8 + ev * 3) * S, cx + brx + 5 * S, byc, cx + brx + 10 * S, byc + (8 + ev * 3) * S]), A);
      if (arche === 'rochen') { for (const d of [-1, 1]) P.stamp(poly([cx + d * 4 * S, byc - bry * 0.4, cx + d * brx, byc + bry * 0.1, cx + d * brx * 0.4, byc + bry * 0.7]), M); }
      else P.stamp(poly([cx - brx * 0.1, byc - bry * 0.7, cx + brx * 0.15, byc - bry - (6 + ev * 4) * S, cx + brx * 0.45, byc - bry * 0.45]), A);
      P.stamp(ell(cx + brx * 0.08, byc, brx, bry), M, { cx: cx, cy: byc, rx: brx, ry: bry });
      body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
      rueckWirbel(cx + brx * 0.05, byc - bry * 0.5, byc + bry * 0.35);
      P.stamp(ell(hx, hy, 8.2 * S * f.hw, 7.2 * S * f.hh), M);
      if (c.name === 'Haifürst' || has('hai')) P.stamp(poly([hx - 2 * S, hy - 7 * S, hx + 3 * S, hy - 14 * S, hx + 6 * S, hy - 6 * S]), M);
      head = { x: hx, y: hy, rx: 8 * S, ry: 7 * S }; rueckBlick(hx, hy, 8 * S, true);
      return;
    }
    if (arche === 'kugel') {
      const Rr = 15.4 * S * vp([1, 0.92, 1.06], 1, 0), ft = Math.max(1.3, 2.3 * S), rx = Rr * f.bw, ry = Rr * f.bh, by = gy - ft - ry * 0.92;
      const hx = cx - rx * 0.12, hy = by - ry * 0.18, hrx = rx * 0.92, hry = ry * 0.88;
      rueckSchweifHoch(schweif, cx + rx * 0.35, by + ry * 0.42, Rr * 1.05);
      const fl = xs.find(v => v.startsWith('fl:')); if (fl) wings(fl.slice(3), cx, by - ry * 0.15, Rr * 1.35);
      for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.48, gy - ft * 0.55, rx * 0.32, ft), A);
      P.stamp(ell(cx + rx * 0.06, by + ry * 0.08, rx * 1.02, ry * 0.98), M, { cx: cx, cy: by, rx: rx, ry: ry });
      body = { x0: cx - rx, x1: cx + rx, y0: by - ry, y1: by + ry };
      rueckWirbel(cx + rx * 0.08, by - ry * 0.35, by + ry * 0.45);
      for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.95, by + ry * 0.22, rx * 0.2, ry * 0.24), M);
      rueckOhren(hx, hy, hrx, hry);
      P.stamp(kopfForm(hx, hy, hrx, hry, kopf), M, { cx: hx, cy: hy, rx: hrx, ry: hry });
      rueckNacken(hx, hy, hrx, hry);
      postHead(hx, hy, hrx, hry);
      head = { x: hx, y: hy, rx: hrx, ry: hry }; neck = { x: cx, y: by + ry * 0.35, w: rx * 0.7 };
      rueckBlick(hx, hy, hrx, true);
      return;
    }
    if (arche === 'tropfen') {
      const r0 = 12.4 * S * f.bw, by = gy - r0 - 2.2 * S, tip = (f.v1 - 0.5) * 5 * S, hx = cx - r0 * 0.1, hy = by - r0 * 0.15;
      rueckSchweifHoch(schweif === 'none' ? 'flosse' : schweif, cx + r0 * 0.35, by + r0 * 0.45, r0 * 0.95);
      for (const d of [-1, 1]) { P.stamp(ell(cx + d * r0 * 0.48, gy - 1.3 * Z, r0 * 0.3, 1.6 * Z), A); P.stamp(ell(cx + d * r0 * 1.05, by + r0 * 0.18, r0 * 0.22, r0 * 0.28), M); }
      if (ev >= 0.5) for (const d of [-1, 1]) P.stamp(cat(ell(cx + d * r0 * 1.32, by - r0 * 0.95, 2.2 * S, 2.4 * S), poly([cx + d * r0 * 1.32 - 2 * S, by - r0 * 0.95, cx + d * r0 * 1.32 + 2 * S, by - r0 * 0.95, cx + d * r0 * 1.32, by - r0 * 0.95 - 5 * S])), E);
      P.stamp(cat(ell(cx + r0 * 0.04, by, r0, r0 * 0.95), poly([cx - r0 * 0.7, by - r0 * 0.48, cx + r0 * 0.78, by - r0 * 0.48, cx + tip, by - r0 * 1.95])), M, { cy: by, ry: r0 });
      if (fein) P.stamp(ell(cx - r0 * 0.15, by - r0 * 0.55, r0 * 0.18, r0 * 0.26), WH, { over: [M], sep: false, flat: 0 });
      body = { x0: cx - r0, x1: cx + r0, y0: by - r0 * 1.6, y1: by + r0 }; head = { x: hx, y: hy, rx: r0 * 0.7, ry: r0 * 0.75 };
      rueckWirbel(cx + r0 * 0.08, by - r0 * 0.4, by + r0 * 0.4);
      if (!fe.o) ohr = 'flosse'; rueckOhren(hx, hy - r0 * 0.15, r0 * 0.7, r0 * 0.7);
      rueckBlick(hx, hy, r0 * 0.85, false);
      return;
    }
    if (arche === 'pflanze') {
      const brx = 12.4 * S * f.bw, bry = 10.8 * S * f.bh, byc = gy - bry - 1.5 * S, top = byc - bry * 0.7, hx = cx - brx * 0.1, hy = byc - bry * 0.08;
      const nL = 3 + Math.round(ev * 3) + (c.n === 1 ? 1 : 0);
      for (let i = 0; i < nL; i++) { const a = -Math.PI * 0.92 + (nL === 1 ? 0.5 : i / (nL - 1)) * Math.PI * 0.84; P.stamp(leaf(cx + brx * 0.04, top, a, (12 + ev * 6.5) * S, (3.4 + ev * 1.3) * S), i % 2 ? E : (T('ranke') ? PK : E)); if (fein && i % 2 === 0) P.stamp(leaf(cx + brx * 0.04, top, a, (7 + ev * 4) * S, (1.4 + ev * 0.6) * S), M, { over: [E, PK], sep: false, flat: 2 }); }
      for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.48, gy - 1.2 * Z, brx * 0.3, 1.6 * Z), A);
      const bodyMat = T('glut') || has('rumpfhell') ? L : M;
      P.stamp(ell(cx + brx * 0.04, byc, brx, bry), bodyMat === M ? M : L, { cx: cx, cy: byc, rx: brx, ry: bry });
      if (fein) P.stamp(ell(cx - brx * 0.18, byc - bry * 0.15, brx * 0.42, bry * 0.38), L, { over: [M, L], sep: false, flat: 0 });
      body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
      rueckWirbel(cx + brx * 0.06, byc - bry * 0.2, byc + bry * 0.45);
      if (has('stachelkleid') && fein) { const rr = mulberry(c.fseed ^ 9); for (let i = 0; i < 12; i++) { const a = rr() * 6.28, q = 0.4 + rr() * 0.5; P.set(cx + Math.cos(a) * brx * q, byc + Math.sin(a) * bry * q, WH, 0); } }
      if (ev >= 0.5 || has('bluete')) { const fy = top - (5 + ev * 5) * S; P.stamp(lineC(cx, top, cx, fy, 0.6 * S), E, { flat: 2 }); if (ev >= 0.99 || has('bluete')) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.stamp(ell(cx + Math.cos(a) * 5.2 * S, fy + Math.sin(a) * 5.2 * S, 3.5 * S, 3.5 * S), X); } P.stamp(ell(cx, fy, 3 * S, 3 * S), A, { flat: 1 }); } else P.stamp(ell(cx, fy, 3.6 * S, 4.2 * S), X); }
      head = { x: hx, y: hy, rx: brx, ry: bry }; rueckBlick(hx, hy, brx * 0.92, false);
      return;
    }
    if (arche === 'zwei' || arche === 'gnom' || arche === 'ritter') {
      const hr = (arche === 'gnom' ? 9.2 : arche === 'ritter' ? 8.4 : 11.2) * S * f.hw, brx = (arche === 'zwei' ? 10.5 : 8.5) * S * f.bw, bry = (arche === 'zwei' ? 11 : 8.5) * S * f.bh;
      const byc = gy - 3.2 * S - bry, hyc = byc - bry - hr * 0.42, hx = cx - brx * 0.18;
      rueckSchweifHoch(arche === 'zwei' ? schweif : 'none', cx + brx * 0.55, byc + bry * 0.35, 11 * S);
      for (const d of [-1, 1]) { P.stamp(rect(cx + d * brx * 0.42 - 2.1 * S, byc + bry * 0.55, 4.2 * S + 1, gy - byc - bry * 0.55 - 1), M); P.stamp(ell(cx + d * brx * 0.42, gy - 1.4 * Z, 3.2 * S, 1.6 * Z), A); }
      P.stamp(ell(cx + brx * 0.06, byc, brx, bry), M, { cx: cx, cy: byc, rx: brx, ry: bry });
      body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
      rueckWirbel(cx + brx * 0.08, byc - bry * 0.55, byc + bry * 0.4);
      for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 1.02, byc - bry * 0.05, brx * 0.28, bry * 0.42), M);
      if (arche === 'ritter') { P.stamp(poly([cx - brx, byc - bry * 0.7, cx + brx, byc - bry * 0.7, cx + brx * 0.85, byc + bry, cx - brx * 0.85, byc + bry]), M); P.stamp(rect(cx - brx, byc + bry * 0.25, brx * 2 + 1, Math.max(1, 2 * S)), A, { over: [M], sep: false }); P.stamp(leaf(hx, hyc - hr * 0.7, -Math.PI / 2 - 0.4, hr * 1.15, hr * 0.26), X); }
      if (arche === 'gnom') { P.stamp(poly([hx - hr * 1.15, hyc - hr * 0.15, hx + hr * 1.15, hyc - hr * 0.15, hx + hr * 0.25, hyc - hr * 1.95]), A); P.stamp(rect(hx - hr * 1.15, hyc - hr * 0.28, hr * 2.3 + 1, Math.max(1, 2 * S)), X, { sep: false }); }
      rueckOhren(hx, hyc, hr, hr * 0.95);
      P.stamp(kopfForm(hx, hyc, hr, hr * 0.95, kopf), arche === 'gnom' ? L : M, { cx: hx, cy: hyc, rx: hr, ry: hr });
      rueckNacken(hx, hyc, hr, hr);
      postHead(hx, hyc, hr, hr);
      head = { x: hx, y: hyc, rx: hr, ry: hr }; neck = { x: cx, y: byc - bry * 0.75, w: brx * 0.7 };
      rueckBlick(hx, hyc, hr, arche !== 'ritter');
      return;
    }
    if (arche === 'vier' || arche === 'langhals' || arche === 'igel' || arche === 'trex') {
      const lang = arche === 'langhals', ig = arche === 'igel', txr = arche === 'trex';
      const brx = (ig ? 13.5 : txr ? 11 : lang ? 13 : 14.5) * S * f.bw, bry = (ig ? 10 : txr ? 10 : lang ? 8.5 : 9.2) * S * f.bh;
      const lh = (lang ? 9 : txr ? 9 : ig ? 2.2 : 8) * S, bx = cx + (ig ? 2 : 4) * S, byc = gy - lh - bry + 1.5 * S;
      const hrx = (lang ? 6.6 : ig ? 6.4 : txr ? 9.5 : 10.2) * S * f.hw, hry = (lang ? 5.4 : ig ? 5.6 : txr ? 7.2 : 9.2) * S * f.hh;
      const hx = bx - brx * (lang ? 1.05 : ig ? 0.7 : 0.82), hy = ig ? byc + bry * 0.25 : byc - bry * (lang ? 0.2 : 0.55) - hry * (lang ? 0.2 : 0.35) - (lang ? (12 + ev * 4) * S : 0);
      rueckSchweifHoch(ig ? 'none' : (txr ? 'keule' : schweif), bx + brx * 0.85, byc - bry * 0.05, 12.5 * S);
      if (ig) { const rr = mulberry(c.fseed ^ 13); for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.05 + i * Math.PI * 1.15 / 10, x = bx + Math.cos(a) * brx * 0.92, y = byc + Math.sin(a) * bry * 0.88; P.stamp(poly([x - Math.sin(a) * 2.6 * S, y + Math.cos(a) * 2.6 * S, x + Math.sin(a) * 2.6 * S, y - Math.cos(a) * 2.6 * S, x + Math.cos(a) * (5.2 + ev * 3) * S, y + Math.sin(a) * (5.2 + ev * 3) * S]), A); } }
      const bein = (x, far) => { P.stamp(cat(rect(x - 2.3 * S, byc + bry * 0.35, 4.6 * S, gy - byc - bry * 0.35 - 1), ell(x, gy - 1.4 * Z, 3.2 * S, 1.6 * Z)), ig ? M : M, far ? { flat: 2 } : undefined); };
      if (!ig) { bein(bx - brx * 0.15, true); bein(bx + brx * 0.7, true); }
      P.stamp(ell(bx, byc, brx, bry), ig ? A : M, { cx: bx, cy: byc, rx: brx, ry: bry });
      body = { x0: bx - brx, x1: bx + brx, y0: byc - bry, y1: gy };
      rueckWirbel(bx + brx * 0.05, byc - bry * 0.55, byc + bry * 0.2);
      if (has('panzer')) { P.stamp(ell(bx, byc - bry * 0.25, brx * 0.98, bry * 0.95), A); if (fein) { P.stamp(ell(bx, byc - bry * 0.4, brx * 0.42, bry * 0.48), A); P.stamp(ell(bx - brx * 0.5, byc - bry * 0.15, brx * 0.24, bry * 0.38), A); P.stamp(ell(bx + brx * 0.5, byc - bry * 0.15, brx * 0.24, bry * 0.38), A); } }
      if (has('wolle')) { const rr = mulberry(c.fseed ^ 5); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 9; P.stamp(ell(bx + Math.cos(a) * brx * 0.88, byc + Math.sin(a) * bry * 0.78, 4.2 * S + rr() * S, 3.8 * S), L); } }
      if (has('stacheln') || (txr && ev >= 0.5) || lang && has('stacheln')) for (let i = 0; i < 5; i++) { const x = bx - brx * 0.45 + i * brx * 0.28; P.stamp(poly([x - 2.3 * S, byc - bry * 0.72, x + 2.3 * S, byc - bry * 0.72, x + S, byc - bry - 6.2 * S]), A); }
      if (!ig) { bein(bx - brx * 0.55, false); bein(bx + brx * 0.38, false); }
      if (lang) P.stamp(bez(bx - brx * 0.45, byc - bry * 0.15, hx + hrx * 0.4, (byc + hy) / 2, hx + hrx * 0.2, hy + hry * 0.4, 4.2 * S, 3.1 * S), M);
      else P.stamp(ell((bx + hx) / 2, (byc + hy) / 2 + 1 * S, brx * 0.42, bry * 0.55), M, { sep: false });
      rueckOhren(hx, hy, hrx, hry);
      P.stamp(kopfForm(hx, hy, hrx, hry, kopf), M, { cx: hx, cy: hy, rx: hrx, ry: hry });
      rueckNacken(hx, hy, hrx, hry);
      postHead(hx, hy, hrx, hry);
      if (T('glut') && !has('keinFeuer')) flame(hx, hy - hry * 0.85, hrx * 0.7);
      head = { x: hx, y: hy, rx: hrx, ry: hry }; neck = { x: (hx + bx) / 2, y: (hy + byc) / 2, w: hrx * 0.55 };
      rueckBlick(hx, hy, hrx, true);
      return;
    }
    if (arche === 'vogel' || arche === 'vogelflug' || arche === 'vogelseite' || arche === 'eule' || arche === 'pinguin' || arche === 'stelz') {
      const flug = arche === 'vogelflug', seite = arche === 'vogelseite' || arche === 'stelz', eule = arche === 'eule', ping = arche === 'pinguin';
      const brx = (eule ? 12 : ping ? 10 : seite ? 12 : 10.5) * S * f.bw, bry = (eule ? 14 : ping ? 14.5 : seite ? 8.8 : flug ? 10 : 12) * S * f.bh;
      const lh = ping || eule ? 2.4 * S : seite ? 5 * S : flug ? 0 : 4.2 * S;
      const bx = cx + (seite ? 2.5 : 0) * S, byc = flug ? gy - 22 * S : gy - lh - bry, hr = (seite || arche === 'stelz' ? 6.8 : eule ? 9 : 8.4) * S * f.hw;
      const hx = seite ? bx - brx * 0.82 : cx - brx * 0.08, hy = seite ? byc - bry * 0.7 - hr * 0.25 : byc - bry - hr * 0.28;
      if (flug) {
        const span = (20 + ev * 6) * S;
        for (const d of [-1, 1]) P.stamp(poly([cx + d * brx * 0.5, byc - bry * 0.4, cx + d * span * 0.72, byc - bry * 1.05, cx + d * span, byc - bry * 0.15, cx + d * span * 0.55, byc + bry * 0.15, cx + d * brx * 0.5, byc + bry * 0.25]), A);
      } else if (eule && ev >= 0.5) wings('vogel', cx, byc - bry * 0.1, (12 + ev * 8) * S);
      else if (!ping) { for (const d of [-1, 1]) P.stamp(ell(bx + d * brx * 0.95, byc + bry * 0.05, 3.6 * S, 8.2 * S), A); if (ev >= 0.45) wings('vogel', bx, byc - bry * 0.3, (12 + ev * 8) * S); }
      const schwanzT = fe.st || 'faecher';
      if (seite) { const tx = bx + brx * 0.85, ty = byc; for (let i = -2; i <= 2; i++) P.stamp(leaf(tx, ty, 0.15 + i * 0.22, 12 * S, 2.2 * S), i % 2 ? A : M); }
      else for (let i = -1; i <= 1; i++) P.stamp(leaf(cx + i * 2 * S, byc + bry * 0.55, Math.PI / 2 + i * 0.38, 11 * S, 2.3 * S), i ? A : M);
      if (!flug) for (const d of [-1, 1]) { const x = bx + d * brx * 0.38; P.stamp(lineC(x, byc + bry * 0.65, x - 0.6 * S, gy - 1, Math.max(0, 0.55 * S)), X, { flat: 2 }); P.stamp(rect(x - 2.4 * S, gy - 1, 4.2 * S, 1), X, { flat: 2 }); }
      P.stamp(ell(bx, byc, brx, bry), M, { cx: bx, cy: byc, rx: brx, ry: bry });
      body = { x0: bx - brx, x1: bx + brx, y0: byc - bry, y1: byc + bry };
      rueckWirbel(bx + brx * 0.04, byc - bry * 0.45, byc + bry * 0.25);
      if (eule) for (const d of [-1, 1]) P.stamp(poly([cx + d * brx * 0.32, byc - bry * 0.75, cx + d * brx * 0.92, byc - bry * 0.55, cx + d * brx * 0.82, byc - bry * 1.28]), M);
      if (has('kamm') || fe.st === 'hoch') for (let i = -1; i <= 1; i++) P.stamp(leaf(hx + i * hr * 0.18, hy - hr * 0.7, -Math.PI / 2 + i * 0.42, hr * 0.95, hr * 0.2), X);
      if (!fe.o) ohr = 'none';
      rueckOhren(hx, hy, hr, hr * 0.95);
      P.stamp(ell(hx, hy, hr, hr * 0.95), M);
      rueckNacken(hx, hy, hr, hr);
      postHead(hx, hy, hr, hr);
      if (fein) P.stamp(poly([hx - hr * 0.85, hy + hr * 0.05, hx - hr * 0.55, hy + hr * 0.22, hx - hr * 1.15, hy + hr * 0.18]), X, { flat: 0 });
      head = { x: hx, y: hy, rx: hr, ry: hr }; neck = { x: (hx + bx) / 2, y: (hy + byc) / 2, w: brx * 0.65 };
      rueckBlick(hx, hy, hr, false);
      return;
    }
    if (arche === 'drache') {
      const brx = 11.5 * S * f.bw, bry = 12.2 * S * f.bh, byc = gy - 3 * S - bry, hrx = 11 * S * f.hw, hry = 9.6 * S * f.hh, hx = cx - brx * 0.2, hyc = byc - bry - hry * 0.35;
      P.stamp(bez(cx + brx * 0.4, byc + bry * 0.45, cx + brx + 11 * S, byc + bry * 0.7, cx + brx + 10 * S, byc - bry * 0.15, 4.2 * S, 1.6 * S), M);
      P.stamp(poly([cx + brx + 8 * S, byc - bry * 0.1, cx + brx + 14 * S, byc - bry * 0.85, cx + brx + 11 * S, byc - bry * 0.05]), A);
      wings(has('fl:fleder') || ev >= 0.5 ? 'fleder' : 'vogel', cx, byc - bry * 0.4, (16 + ev * 8) * S);
      for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.5, gy - 1.5 * Z, brx * 0.4, 2.2 * S), M);
      P.stamp(ell(cx, byc, brx, bry), M, { cx: cx, cy: byc, rx: brx, ry: bry });
      body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry }; rueckWirbel(cx, byc - bry * 0.5, byc + bry * 0.4);
      for (let i = 0; i < 4; i++) { const x = cx - brx * 0.2 + i * brx * 0.22; P.stamp(poly([x - 2 * S, byc - bry * 0.7, x + 2 * S, byc - bry * 0.7, x, byc - bry - 5.5 * S]), A); }
      if (!fe.o) ohr = 'horn'; rueckOhren(hx, hyc, hrx, hry);
      P.stamp(ell(hx, hyc, hrx, hry), M); rueckNacken(hx, hyc, hrx, hry); postHead(hx, hyc, hrx, hry);
      head = { x: hx, y: hyc, rx: hrx, ry: hry }; rueckBlick(hx, hyc, hrx, true);
      return;
    }
    if (arche === 'schlange') {
      const s = S, hx = cx - 3 * s, hy = gy - 38 * s;
      P.stamp(bez(cx + d0 * 14 * s, gy - 6 * s, cx + d0 * 22 * s, gy - 5 * s, cx + d0 * 20 * s, gy - 16 * s, 2.6 * s, 1.1 * s), M);
      P.stamp(ell(cx + 1 * s, gy - 7 * s, 16 * s * f.bw, 6.4 * s), M);
      P.stamp(ell(cx - 1 * s, gy - 14 * s, 12 * s * f.bw, 5.6 * s), M);
      P.stamp(bez(cx + 2 * s, gy - 16 * s, cx + 10 * s, gy - 26 * s, hx + 2 * s, hy + 6 * s, 5.2 * s, 4.4 * s), M);
      body = { x0: cx - 15 * s, x1: cx + 16 * s, y0: gy - 22 * s, y1: gy };
      if (!fe.o) ohr = T('erz') ? 'horn' : T('flut') ? 'flosse' : ohr;
      rueckOhren(hx, hy, 8.4 * s * f.hw, 6.8 * s * f.hh);
      P.stamp(kopfForm(hx, hy, 8.4 * s * f.hw, 6.8 * s * f.hh, 'breit'), M);
      head = { x: hx, y: hy, rx: 8.4 * s, ry: 6.8 * s }; rueckBlick(hx, hy, 8.2 * s, true);
      return;
    }
    if (arche === 'raupe' || arche === 'ameise' || arche === 'echse' || arche === 'robbe') {
      const hr = 7.6 * S * f.hw, hx = cx - 11 * S, hy = gy - hr - 3 * S;
      if (arche === 'raupe') { for (let i = 4; i >= 1; i--) { const rr = (7.0 - i * 0.7) * S, x = hx + i * 7.1 * S, y = gy - rr - 1 * Z; P.stamp(ell(x, y, rr, rr), i % 2 ? M : (T('moder') || has('wespe') ? A : M)); } }
      else if (arche === 'ameise') { P.stamp(ell(cx + 10 * S, gy - 10 * S, 8.4 * S * f.bw, 6.6 * S), M); P.stamp(ell(cx + 1 * S, gy - 10 * S, 5 * S, 4.2 * S), A); for (let i = -1; i <= 1; i++) P.stamp(bez(cx + i * 3 * S, gy - 8 * S, cx + i * 6 * S, gy - 4 * S, cx + i * 7 * S, gy, 0.8 * S, 0.5), A, { flat: 2 }); }
      else if (arche === 'robbe') { P.stamp(ell(cx + 3 * S, gy - 10 * S, 16 * S * f.bw, 9 * S), M); P.stamp(poly([cx + 14 * S, gy - 12 * S, cx + 22 * S, gy - 18 * S, cx + 18 * S, gy - 8 * S, cx + 22 * S, gy - 4 * S]), A); }
      else { P.stamp(ell(cx + 2 * S, gy - 9 * S, 16 * S * f.bw, 6.4 * S), M); P.stamp(bez(cx + 12 * S, gy - 9 * S, cx + 20 * S, gy - 7 * S, cx + 24 * S, gy - 13 * S, 4 * S, 1 * S), M); for (const x of [cx - 6 * S, cx + 8 * S]) P.stamp(ell(x, gy - 1.5 * Z, 3.4 * S, 1.6 * Z), M); if (has('stacheln') || ev >= 0.5) for (let i = 0; i < 5; i++) P.stamp(poly([cx - 6 * S + i * 5 * S, gy - 14 * S, cx - 3 * S + i * 5 * S, gy - 14 * S, cx - 4.5 * S + i * 5 * S, gy - 19 * S]), A); }
      body = { x0: hx, x1: cx + 20 * S, y0: gy - 16 * S, y1: gy };
      if (!fe.o) ohr = arche === 'raupe' || arche === 'ameise' ? 'fuehler' : ohr;
      rueckOhren(hx, hy, hr, hr); P.stamp(ell(hx, hy, hr, hr * 0.95), M); postHead(hx, hy, hr, hr);
      head = { x: hx, y: hy, rx: hr, ry: hr }; rueckBlick(hx, hy, hr, true);
      return;
    }
    if (arche === 'kokon') {
      const rx = 10 * S * f.bw, yc = gy - 17 * S;
      P.stamp(cat(ell(cx, yc, rx, 13 * S), poly([cx - rx * 0.6, yc - 10 * S, cx + rx * 0.6, yc - 10 * S, cx, yc - 18 * S]), poly([cx - rx * 0.7, yc + 9 * S, cx + rx * 0.7, yc + 9 * S, cx, yc + 16 * S])), M);
      P.stamp(ell(cx, yc + 8 * S, rx * 0.85, 5.5 * S), M); P.stamp(ell(cx, yc + 1 * S, rx * 0.98, 5.5 * S), has('wespe') ? A : M);
      rueckWirbel(cx, yc - 10 * S, yc + 10 * S);
      body = { x0: cx - rx, x1: cx + rx, y0: yc - 13 * S, y1: yc + 13 * S }; head = { x: cx - rx * 0.15, y: yc - 6 * S, rx: rx, ry: 6 * S };
      rueckBlick(cx - rx * 0.2, yc - 5 * S, rx * 0.8, false);
      return;
    }
    if (arche === 'falter') {
      const yb = gy - 5 * Z, hy = yb - 32 * S, hr = 6.6 * S;
      for (const d of [-1, 1]) { P.stamp(ell(cx + d * 13 * S, yb - 30 * S, 11.5 * S, 10.2 * S), A); P.stamp(ell(cx + d * 10 * S, yb - 14 * S, 8.4 * S, 7.8 * S), E); if (fein) { P.stamp(ell(cx + d * 15 * S, yb - 31 * S, 4 * S, 4 * S), X, { over: [A], sep: false, flat: 1 }); } }
      P.stamp(ell(cx, yb - 12 * S, 5.2 * S, 10 * S), M); P.stamp(ell(cx, yb - 24 * S, 5 * S, 5 * S), M);
      if (!fe.o) ohr = 'fuehler'; rueckOhren(cx, hy, hr, hr); P.stamp(ell(cx - hr * 0.08, hy, hr, hr * 0.92), M);
      body = { x0: cx - 5 * S, x1: cx + 5 * S, y0: yb - 22 * S, y1: yb }; head = { x: cx, y: hy, rx: hr, ry: hr };
      rueckBlick(cx - hr * 0.2, hy, hr, false);
      return;
    }
    if (arche === 'kaefer' || arche === 'mantis' || arche === 'krebs') {
      const brx = 13 * S * f.bw, bry = 11.5 * S * f.bh, byc = gy - bry - 2.5 * S, hy = byc - bry * 0.72;
      const nl = has('spinne') ? 4 : 3;
      for (const d of [-1, 1]) for (let i = 0; i < nl; i++) { const y0 = byc - bry * 0.25 + i * bry * 0.36; P.stamp(bez(cx + d * brx * 0.55, y0, cx + d * (brx + 6 * S), y0 - 3 * S, cx + d * (brx + 6.5 * S), Math.min(gy, y0 + 6 * S), 0.9 * S, 0.5), A, { flat: 2 }); }
      if (arche === 'krebs') for (const d of [-1, 1]) { P.stamp(bez(cx + d * brx * 0.7, byc, cx + d * (brx + 8 * S), byc, cx + d * (brx + 6 * S), byc - 9 * S, 2 * S, 2 * S), M); P.stamp(ell(cx + d * (brx + 6 * S), byc - 11 * S, 5 * S, 4.4 * S), A); }
      if (arche === 'mantis') { P.stamp(ell(cx, gy - 24 * S, 4 * S, 9 * S), M); for (const d of [-1, 1]) { P.stamp(lineC(cx + d * 3 * S, gy - 28 * S, cx + d * 11 * S, gy - 33 * S, 1.3 * S), M); P.stamp(bez(cx + d * 11 * S, gy - 33 * S, cx + d * 16 * S, gy - 30 * S, cx + d * 12 * S, gy - 20 * S, 2.2 * S, 0.5), has('sense') ? E : X); } }
      P.stamp(ell(cx, byc, brx, bry), M, { cx: cx, cy: byc, rx: brx, ry: bry });
      if (arche === 'kaefer' && fein) for (let y = Math.round(byc - bry * 0.3); y <= byc + bry; y++) if (P.get(cx, y) === M) P.sh[y * G + Math.round(cx)] = 3;
      body = { x0: cx - brx, x1: cx + brx, y0: byc - bry, y1: byc + bry };
      if (!fe.o) ohr = arche === 'krebs' ? ohr : 'fuehler';
      rueckOhren(cx - brx * 0.08, hy, brx * 0.58, bry * 0.48);
      P.stamp(ell(cx - brx * 0.08, hy, brx * 0.58, bry * 0.48), arche === 'kaefer' && !has('spinne') ? A : M);
      head = { x: cx, y: hy, rx: brx * 0.58, ry: bry * 0.48 }; rueckBlick(cx - brx * 0.18, hy, brx * 0.62, false);
      return;
    }
    if (arche === 'baum') {
      const tw = 6.5 * S * f.bw;
      for (const d of [-1, 1]) { P.stamp(bez(cx + d * tw * 0.8, gy - 16 * S, cx + d * 14 * S, gy - 17 * S, cx + d * 17 * S, gy - 26 * S, 2 * S, 1.3 * S), A); P.stamp(ell(cx + d * 17 * S, gy - 27 * S, 4.5 * S, 4 * S), E); }
      P.stamp(cat(rect(cx - tw, gy - 27 * S, tw * 2 + 1, 26 * S), ell(cx - tw - 1 * S, gy - 1.5 * Z, 4 * S, 2 * Z), ell(cx + tw + 1 * S, gy - 1.5 * Z, 4 * S, 2 * Z)), A);
      P.stamp(ell(cx - 9.5 * S, gy - 34 * S, 9.5 * S, 8 * S), E); P.stamp(ell(cx + 9.5 * S, gy - 34 * S, 9.5 * S, 8 * S), E); P.stamp(ell(cx, gy - 40 * S, 12 * S, 9.5 * S), M);
      rueckWirbel(cx, gy - 26 * S, gy - 6 * S);
      head = { x: cx - 2 * S, y: gy - 18 * S, rx: tw * 1.3, ry: 8 * S }; body = { x0: cx - tw, x1: cx + tw, y0: gy - 27 * S, y1: gy };
      rueckBlick(cx - 3 * S, gy - 17 * S, tw * 1.4, false);
      return;
    }
    if (arche === 'geist' || arche === 'glocke' || arche === 'wolke' || arche === 'flamme' || arche === 'wirbel') {
      const rx = 13 * S * f.bw, ry = 13 * S * f.bh, cyG = arche === 'wolke' ? gy - 22 * S : arche === 'flamme' ? gy - 18 * S : gy - 8 * Z - ry * 1.1;
      if (arche === 'wolke') P.stamp(cat(ell(cx - 10 * S, cyG + 2 * S, 8 * S, 7.5 * S), ell(cx + 10 * S, cyG + 2 * S, 8 * S, 7.5 * S), ell(cx, cyG - 4 * S, 10 * S, 8.5 * S), ell(cx, cyG + 4 * S, 11 * S, 7.5 * S)), M);
      else if (arche === 'flamme') { const h = 30 * S * f.bh, w = 11.5 * S * f.bw; for (const d of [-1, 1]) flame(cx + d * w * 1.2, gy - 4 * Z - h * 0.22, 6 * S); P.stamp(poly([cx - w, gy - 4 * Z - h * 0.25, cx - w * 0.9, gy - 4 * Z - h * 0.7, cx, gy - 4 * Z - h, cx + w, gy - 4 * Z - h * 0.55, cx + w * 0.6, gy - 4 * Z, cx - w * 0.6, gy - 4 * Z]), M); }
      else if (arche === 'wirbel') { for (let i = 0; i < 5; i++) { const y = gy - 3 * S - i * 6.2 * S, r = (4.5 + i * 2.8) * S * f.bw; P.stamp(ell(cx + (i % 2 ? 1.6 : -1.6) * S, y, r, 3.9 * S), i % 2 ? L : M); } }
      else { P.stamp(ell(cx, cyG, rx, ry), M); P.stamp(poly([cx - rx, cyG, cx + rx, cyG, cx + rx * 0.9, cyG + ry * 1.15, cx - rx * 0.9, cyG + ry * 1.15]), M); if (arche === 'glocke') { P.stamp(ell(cx, cyG + ry * 1.2, 3 * S, 3 * S), X); P.stamp(rect(cx - rx * 1.2, cyG + ry * 0.75, rx * 2.4, Math.max(1, 2 * S)), A, { over: [M], sep: false }); } }
      body = { x0: cx - rx, x1: cx + rx, y0: cyG - ry, y1: cyG + ry }; head = { x: cx - rx * 0.1, y: cyG - ry * 0.15, rx: rx * 0.8, ry: ry * 0.7 };
      rueckWirbel(cx, cyG - ry * 0.4, cyG + ry * 0.5); rueckBlick(cx - rx * 0.18, cyG - ry * 0.05, rx * 0.85, false);
      return;
    }
    if (arche === 'golem' || arche === 'totem' || arche === 'tafel' || arche === 'kristall' || arche === 'gong' || arche === 'gabel' || arche === 'urne' || arche === 'maske' || arche === 'orb') {
      const rx = 12.5 * S * f.bw, ry = 12 * S * f.bh, byc = gy - 8 * S - ry * 0.4, hx = cx - rx * 0.12, hy = byc - ry * 0.85;
      if (arche === 'gong') { for (const d of [-1, 1]) P.stamp(rect(cx + d * (rx + 4 * S) - 1.2 * S, byc - rx - 2 * S, 2.4 * S, rx * 2 + 10 * S), A); P.stamp(ell(cx, byc, rx, rx), M); }
      else if (arche === 'kristall') { P.stamp(ell(cx, gy - 4 * S, 13 * S, 4 * S), A); P.stamp(poly([cx - 7 * S, gy - 6 * S, cx - 6 * S, gy - 28 * S, cx, gy - 36 * S, cx + 6 * S, gy - 28 * S, cx + 7 * S, gy - 6 * S]), M); }
      else if (arche === 'totem') { P.stamp(rect(cx - 10 * S, gy - 28 * S, 20 * S, 26 * S), M); P.stamp(rect(cx - 9 * S, gy - 40 * S, 18 * S, 13 * S), A); }
      else if (arche === 'gabel') { for (const d of [-1, 1]) P.stamp(rect(cx + d * 7 * S - 1.8 * S, gy - 40 * S, 3.6 * S, 20 * S), M); P.stamp(ell(cx, gy - 10 * S, 7.5 * S, 8.5 * S), M); }
      else if (arche === 'urne') { P.stamp(ell(cx, gy - 14 * S, 11 * S, 11 * S), M); P.stamp(rect(cx - 5 * S, gy - 28 * S, 10 * S, 6 * S), M); }
      else if (arche === 'orb') { P.stamp(ell(cx, gy - 22 * S, 12 * S, 12 * S), M); P.stamp(ell(cx, gy - 21 * S, 18 * S, 4.5 * S), A); }
      else if (arche === 'maske') { for (let i = -2; i <= 2; i++) P.stamp(leaf(cx + i * 3.4 * S, gy - 28 * S, -Math.PI / 2 + i * 0.28, 12 * S, 2.2 * S), i % 2 ? A : E); P.stamp(ell(cx, gy - 20 * S, 12 * S, 14 * S), M); }
      else { for (const d of [-1, 1]) P.stamp(rect(cx + d * rx * 0.5 - 3 * S, gy - 7 * S, 6 * S, 7 * S), A); for (const d of [-1, 1]) P.stamp(ell(cx + d * (rx + 4 * S), byc + 2 * S, 5 * S, 9 * S), M); P.stamp(ell(cx, byc, rx, ry), M, { cx: cx, cy: byc, rx: rx, ry: ry }); if (arche === 'golem') P.stamp(ell(hx, hy, 7.4 * S, 6.2 * S), M); }
      body = { x0: cx - rx, x1: cx + rx, y0: byc - ry, y1: gy }; head = { x: hx, y: hy, rx: 8 * S, ry: 7 * S };
      rueckWirbel(cx, byc - ry * 0.4, byc + ry * 0.3); rueckBlick(hx, hy, 8 * S, false);
      return;
    }
    if (arche === 'pilz' || arche === 'qualle' || arche === 'kaktus' || arche === 'blume' || arche === 'fangmaul') {
      if (arche === 'pilz' || arche === 'qualle') {
        const q = arche === 'qualle', crx = 15 * S * f.bw, cry = (q ? 13 : 11) * S, syc = gy - 10 * S, cyc = q ? gy - 24 * S : syc - 5 * S;
        if (q) { for (let i = 0; i < 5; i++) { const x = cx - crx * 0.7 + i * crx * 0.35; P.stamp(bez(x, cyc, x + (i % 2 ? 3 : -3) * S, cyc + 10 * S, x, cyc + 18 * S, 1.6 * S, 0.8 * S), i % 2 ? L : A); } }
        else { P.stamp(ell(cx, syc, 8 * S, 8.5 * S), L); for (const d of [-1, 1]) P.stamp(ell(cx + d * 4.4 * S, gy - 1.2 * Z, 3 * S, 1.6 * Z), A); }
        const e = ell(cx, cyc, crx, cry), o = []; for (let i = 0; i < e.length; i += 2) if (e[i + 1] <= cyc + 1.5) o.push(e[i], e[i + 1]); P.stamp(o, M);
        if (!q && fein) { const rr = mulberry(c.fseed ^ 21); for (let i = 0; i < 6; i++) P.stamp(ell(cx + (rr() - 0.5) * crx * 1.5, cyc - cry * (0.3 + rr() * 0.5), 2.2 * S, 1.8 * S), WH, { over: [M], sep: false, flat: 0 }); }
        body = { x0: cx - crx, x1: cx + crx, y0: cyc - cry, y1: gy }; head = { x: cx - 2 * S, y: q ? cyc : syc, rx: 8 * S, ry: 7 * S };
        rueckBlick(cx - 3 * S, q ? cyc - cry * 0.2 : syc, 8 * S, false);
      } else if (arche === 'kaktus') {
        const w = 6.5 * S * f.bw, h = (22 + ev * 6) * S, y0 = gy - 2 * S - h;
        P.stamp(ell(cx, gy - 2.5 * S, 9 * S, 3 * S), A);
        for (const d of [-1, 1]) { const ay = gy - (10 + (d > 0 ? 4 : 0)) * S; P.stamp(cat(lineC(cx + d * w, ay, cx + d * (w + 6 * S), ay, 2.6 * S), lineC(cx + d * (w + 6 * S), ay, cx + d * (w + 6 * S), ay - (7 + ev * 3) * S, 2.6 * S)), M); }
        P.stamp(cat(rect(cx - w, y0 + w, w * 2 + 1, h - w), ell(cx, y0 + w, w, w)), M);
        body = { x0: cx - w, x1: cx + w, y0: y0, y1: gy }; head = { x: cx - 1 * S, y: y0 + h * 0.4, rx: w * 1.3, ry: w };
        rueckBlick(cx - 2 * S, y0 + h * 0.42, w * 1.3, false);
      } else if (arche === 'blume') {
        const hr = 7.5 * S * f.hw, hy = gy - (22 + ev * 5) * S, np = 6 + Math.round(f.v1 * 3);
        P.stamp(ell(cx, gy - 2.5 * S, 7 * S, 2.8 * S), A); P.stamp(lineC(cx, gy - 3 * S, cx, hy, 1.1 * S), E, { flat: 2 });
        for (const d of [-1, 1]) P.stamp(leaf(cx, gy - (8 + ev * 3) * S, d > 0 ? -0.5 : Math.PI + 0.5, (9 + ev * 3) * S, 2.8 * S), E);
        for (let i = 0; i < np; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / np; P.stamp(ell(cx + Math.cos(a) * hr * 1.15, hy + Math.sin(a) * hr * 1.15, hr * 0.55, hr * 0.55), i % 2 ? X : A); }
        P.stamp(ell(cx, hy, hr, hr), M); head = { x: cx - 1 * S, y: hy, rx: hr, ry: hr }; body = { x0: cx - hr, x1: cx + hr, y0: hy - hr, y1: hy + hr };
        rueckBlick(cx - hr * 0.25, hy, hr, false);
      } else {
        const jr = 12.5 * S, hy = gy - (20 + ev * 4) * S;
        P.stamp(ell(cx, gy - 2.5 * S, 8 * S, 2.8 * S), A);
        for (const d of [-1, 1]) P.stamp(leaf(cx, gy - 4 * S, d > 0 ? -0.35 : Math.PI + 0.35, (11 + ev * 4) * S, 3.2 * S), E);
        P.stamp(bez(cx, gy - 3 * S, cx + 5 * S, gy - 10 * S, cx, hy + jr * 0.5, 1.6 * S, 1.6 * S), E);
        P.stamp(ell(cx, hy, jr, jr * 0.85), M); head = { x: cx - 2 * S, y: hy, rx: jr, ry: jr }; body = { x0: cx - jr, x1: cx + jr, y0: hy - jr, y1: hy };
        rueckBlick(cx - jr * 0.25, hy - jr * 0.2, jr * 0.85, false);
      }
      return;
    }
    if (arche === 'frosch' || arche === 'krake' || arche === 'schnecke' || arche === 'panzer') {
      if (arche === 'frosch') {
        const brx = 13.5 * S * f.bw, bry = 10 * S * f.bh, by = gy - bry - 1.5 * S;
        for (const d of [-1, 1]) { P.stamp(ell(cx + d * brx * 0.95, by + bry * 0.35, brx * 0.36, bry * 0.55), M); P.stamp(ell(cx + d * brx * 1.05, gy - 1.3 * Z, brx * 0.42, 1.6 * Z), A); }
        for (const d of [-1, 1]) P.stamp(ell(cx + d * brx * 0.48, by - bry * 0.82, brx * 0.32, brx * 0.32), M);
        P.stamp(ell(cx, by, brx, bry), M); rueckWirbel(cx, by - bry * 0.4, by + bry * 0.3);
        body = { x0: cx - brx, x1: cx + brx, y0: by - bry, y1: gy }; head = { x: cx - brx * 0.15, y: by - bry * 0.35, rx: brx, ry: bry };
        rueckBlick(cx - brx * 0.28, by - bry * 0.55, brx * 0.7, false);
      } else if (arche === 'krake') {
        const hy = gy - 24 * S;
        for (let i = 2; i >= 0; i--) for (const d of [-1, 1]) { const x0 = cx + d * (2 + i * 3.5) * S; P.stamp(bez(x0, hy + 8 * S, x0 + d * (4 + i * 5) * S, gy + 1 * S, x0 + d * (9 + i * 5.5) * S, gy - (4 + i * 4) * S, 2.5 * S, 1 * S), i % 2 ? A : M); }
        P.stamp(ell(cx, hy, 12 * S, 12.5 * S), M); body = { x0: cx - 12 * S, x1: cx + 12 * S, y0: hy - 12 * S, y1: hy + 12 * S }; head = { x: cx - 2 * S, y: hy, rx: 12 * S, ry: 12 * S };
        rueckBlick(cx - 4 * S, hy, 11 * S, false);
      } else if (arche === 'schnecke') {
        P.stamp(ell(cx + 5 * S, gy - 15 * S, 12.5 * S * f.bw, 12 * S), A); if (fein) { P.stamp(ell(cx + 6 * S, gy - 14 * S, 7.5 * S, 7 * S), A); P.stamp(ell(cx + 6.5 * S, gy - 13.5 * S, 3.2 * S, 3 * S), A); }
        P.stamp(ell(cx - 2 * S, gy - 4.5 * S, 16 * S, 4.5 * S), M);
        const hx = cx - 11 * S, hy = gy - 12 * S; P.stamp(ell(hx, hy, 6.3 * S, 7.2 * S), M);
        for (const dd of [-1, 1]) P.stamp(lineC(hx + dd * 2.5 * S, hy - 4 * S, hx + dd * 3.5 * S, hy - 10 * S, 0.5 * S), M);
        body = { x0: cx - 8 * S, x1: cx + 18 * S, y0: gy - 27 * S, y1: gy }; head = { x: hx, y: hy, rx: 6 * S, ry: 7 * S };
        rueckBlick(hx, hy, 6.5 * S, false);
      } else {
        const sw = 15 * S * f.bw, sh = 12.5 * S * f.bh, bx = cx + 3 * S, g0 = gy - 4.5 * S, hx = bx - sw - 3 * S, hy = g0 - 5 * S;
        for (const x of [bx - sw * 0.55, bx + sw * 0.5]) P.stamp(ell(x, gy - 2.4 * S, 3.4 * S, 3 * S), M);
        P.stamp(bez(bx - sw * 0.7, g0 - 1 * S, hx + 4 * S, g0 - 1 * S, hx, hy, 3 * S, 3 * S), M);
        P.stamp(ell(hx, hy, 5.6 * S, 4.8 * S), M);
        const dome = ell(bx, g0, sw, sh), o = []; for (let i = 0; i < dome.length; i += 2) if (dome[i + 1] <= g0 + 0.5) o.push(dome[i], dome[i + 1]);
        P.stamp(o, A); P.stamp(rect(bx - sw - 1, g0, sw * 2 + 3, Math.max(1, 2.2 * S)), L);
        if (fein) { P.stamp(ell(bx, g0 - sh * 0.35, sw * 0.42, sh * 0.42), A); }
        body = { x0: bx - sw, x1: bx + sw, y0: g0 - sh, y1: gy }; head = { x: hx, y: hy, rx: 5.6 * S, ry: 4.8 * S };
        rueckBlick(hx, hy, 5.8 * S, true);
      }
      return;
    }
    // Fallback: runder Ruecken mit Ohren, Schweif und Blick
    const rx = 13 * S * f.bw, ry = 12 * S * f.bh, by = gy - ry - 3 * S, hx = cx - rx * 0.12, hy = by - ry * 0.15;
    rueckSchweifHoch(schweif, cx + rx * 0.4, by + ry * 0.4, 11 * S);
    for (const d of [-1, 1]) P.stamp(ell(cx + d * rx * 0.45, gy - 1.5 * Z, rx * 0.3, 1.6 * Z), A);
    P.stamp(ell(cx, by, rx, ry), M, { cx: cx, cy: by, rx: rx, ry: ry });
    body = { x0: cx - rx, x1: cx + rx, y0: by - ry, y1: by + ry }; rueckWirbel(cx, by - ry * 0.4, by + ry * 0.4);
    rueckOhren(hx, hy, rx * 0.85, ry * 0.85); P.stamp(ell(hx, hy, rx * 0.9, ry * 0.88), M); postHead(hx, hy, rx * 0.85, ry * 0.85);
    head = { x: hx, y: hy, rx: rx * 0.9, ry: ry * 0.88 }; rueckBlick(hx, hy, rx * 0.9, true);
  }

  // ---------- Bauplaene ----------
  const arche = c.arche;
  if (EIGEN_WESEN.has(c.name)) {
    eigenNeu();
  } else if (['raupe', 'kokon', 'falter', 'ameise', 'kaefer', 'mantis'].includes(arche)) {
    insektNeu();
  } else if (B && !HANDGEBAUT.includes(arche) && c.name !== 'Haifürst') {
    rueckenPlan();
  } else if (c.name === 'Haifürst') {
    haiNeu();
  } else if (arche === 'kugel') {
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
  } else if (arche === 'zwei') {
    zweibeiner();
  } else if (arche === 'drache') {
    drachenNeu();
  } else if (arche === 'vier') {
    vierbeiner();
  } else if (arche === 'vogel' || arche === 'vogelflug') {
    vogelNeu();
  } else if (arche === 'schlange') {
    schlangenNeu();
  } else if (arche === 'fisch') {
    fischNeu();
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
  } else if (arche === 'geist') {
    geistNeu();
  } else if (arche === 'glocke') {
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
    golemNeu();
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
    krebsNeu();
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
  if ((opt._k || 1) > 0.7) { const b = P.bounds(); if (b.y0 <= 0 || b.x0 <= 0 || b.x1 >= G - 1) return zeichneWesen(c, Object.assign({}, opt, { _k: (opt._k || 1) * 0.92 })); }
  haltung();
  drawFace();
  // schwebende Notenzeichen fuer Schall, Runen fuer Traum (nur gross)
  if (!opt.mini && T('erz') && body && !B && !HANDGEBAUT.includes(c.arche) && !EIGEN_WESEN.has(c.name)) { const y = Math.round(body.y0 + (body.y1 - body.y0) * 0.62); for (let i = -1; i <= 1; i += 2) { const x = Math.round((body.x0 + body.x1) / 2 + i * (body.x1 - body.x0) * 0.28); if (P.get(x, y) === M && P.get(x, y + 2) === M) { P.set(x, y, X, 1); P.set(x, y + 1, X, 1); P.set(x + i, y + 2, X, 1); } } }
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
