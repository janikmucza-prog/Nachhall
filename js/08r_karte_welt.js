'use strict';
// ===================================================================
// NACHHALL  -  Karte und Aufgaben, Teil 2 von 3: Weltbild, Länderbilder, Orte, Nadeln, Wege, Laden und Merken der Bilder
// Die Schnittstelle steht am Kopf von js/08r_karte_grund.js. Diese Datei malt das Feld „karte“ und stellt KS.LAND, KS.kenntLand, KS.ladeBilder, KS.ortsBild und KS.bildMerk.
// Orte, Wege und Länder kommen aus KARTEN_ORTE, KARTEN_WEGE und WELT, hier steht nur, wie ein Land aussieht.
// Die Bögen in grafik/karte/ und die Tabelle BOGEN macht tools/kartenbilder.py.
// ===================================================================
{
const { X, Z, S, B, re, rund, eck, leinen, tafel, pfeil, stern, zettel, haken, gesicht, band, F_TINTE } = KS;
// Ein neues Land ist ein Eintrag hier, danach tools/kartenbilder.py laufen lassen. Der Name ist der aus WELT.
//   datei  Bogen mit den Ortsbildern      g     Boden (Kennung aus BOGEN.boden)      b  Bäume und Steine, Kennungen aus BOGEN.zeug, mehrfach heißt häufiger
//   nass   Boden für Seen, dazu ein Ufer aus UFER, fehlt er, bleibt alles trocken    see  ab welchem Rauschwert es nass wird, üblich .6, kleiner ist nasser    ufer  Name aus UFER, wenn er anders heißt als nass
//   w      Wahrzeichen auf dem Weltbild: [Kennung, Höhe], höchstens zwei             weg  Rand, Fläche und Mitte der Wege, sonst heller Sand     dazu  Stimmung: nebel, glimmen, glut, stufen
//   h, q   Mitte auf dem Weltbild hochkant und quer, von 0 bis 1. Die Schilder rücken von selbst auseinander      r  Größe, .2 ist üblich      insel  true: rundum Meer
//   beete  je Ort ein eigenes Stück Boden, die weich ineinander übergehen: { Ort: { g, b, nass, see, ufer, dazu, drin } }. drin sind Pflanzen, die im Wasser stehen, dazu kennt hier glimmen und glut. Orte ohne Eintrag nehmen, was beim Land steht
const LAND = {
  'Grünwirr': { datei: 'gruenwirr', g: 'gruen', b: ['farnpfad0', 'farnpfad2', 'farnpfad4', 'farnpfad7', 'farnpfad8', 'farnpfad6'], w: [['wurzelheim29', 74], ['tempelhain33', 40]], h: [.235, .40], q: [.17, .60], r: .2, nass: 'wasser', see: .69 },
  'Nebelmoor': { datei: 'nebelmoor', g: 'moor', b: ['irrweg1', 'irrweg2', 'irrweg4', 'irrweg3', 'irrweg5', 'irrweg7'], w: [['altried16', 66], ['stelzenried17', 34]], h: [.49, .565], q: [.40, .66], r: .18, nass: 'moorwasser', see: .54, weg: ['#2c3428', '#a89c7c', '#c4b896'], dazu: 'nebel' },
  'Stufenland': { datei: 'stufenland', g: 'stufen', b: ['nebeltreppe7', 'nebeltreppe8', 'nebeltreppe0', 'nebeltreppe3', 'nebeltreppe1', 'nebeltreppe9', 'nebeltreppe2'], w: [['gipfel59', 62]], h: [.74, .39], q: [.56, .44], r: .2, nass: 'wolke', see: .53, dazu: 'stufen' },
  'Tieflicht': { datei: 'tieflicht', g: 'tief', b: ['tropfstein0', 'tropfstein1', 'tropfstein2', 'tropfstein3', 'tropfstein4', 'tropfstein3'], w: [['pilzgarten57', 48], ['pilzgarten56', 34]], h: [.80, .645], q: [.80, .45], r: .175, nass: 'tiefwasser', weg: ['#1c1838', '#a894c8', '#c0b0dc'], dazu: 'glimmen' },
  'Splitterküste': { datei: 'splitterkueste', g: 'kueste', b: ['horchbucht1', 'horchbucht5', 'horchbucht6', 'horchbucht0', 'horchbucht4', 'horchbucht7'], w: [['leuchtturm45', 66]], h: [.53, .785], q: [.67, .80], r: .155, nass: 'wasser', see: .47 },
  'Goldheide': { datei: 'goldheide', g: 'heide', b: ['strohweiler14', 'strohweiler15', 'strohweiler18', 'strohweiler0', 'strohweiler2', 'strohweiler5', 'strohweiler20', 'strohweiler4'], w: [['scheuchenfeld80', 66]], h: [.25, .165], q: [.19, .22], r: .2, nass: 'wasser', see: .66 },
  'Frostkamm': { datei: 'frostkamm', g: 'frost', b: ['tannengrund0', 'tannengrund2', 'tannengrund6', 'tannengrund10', 'tannengrund5', 'tannengrund38'], w: [['daunendorf103', 50], ['hohenfrost102', 66]], h: [.72, .145], q: [.52, .15], r: .2, nass: 'wasser', ufer: 'eis', see: .58, weg: ['#8a7a78', '#c8b8a8', '#ddd0c0'] },
  'Flimmersand': { datei: 'flimmersand', g: 'sand', b: ['treibsand9', 'treibsand11', 'treibsand0', 'treibsand5', 'treibsand19', 'treibsand16'], w: [['siebenbrunn42', 50], ['tausendtor98', 50]], h: [.205, .745], q: [.44, .85], r: .18, nass: 'oase', see: .68 },
  'Park': { datei: 'park', g: 'wiese', kopf: [3, -37], b: ['sg_platz1', 'sg_platz18', 'sg_platz2', 'sg_platz119', 'sg_platz104', 'sg_platz119', 'sg_platz105', 'sg_platz129'], w: [['sg_platz139', 38]], h: [.60, .27], q: [.70, .28], r: .12, nass: 'wasser', see: .74, beete: {
    schonung: { g: 'gruen', b: ['schonung4', 'schonung0', 'schonung10', 'schonung12', 'schonung5', 'schonung20'] },
    stillwasser: { g: 'moor', b: ['stillwasser11', 'stillwasser9', 'stillwasser4', 'stillwasser24', 'stillwasser22'], nass: 'moorwasser', see: .5, drin: ['stillwasser24', 'stillwasser22', 'stillwasser62'] },
    mooshang: { g: 'moos', b: ['mooshang3', 'mooshang2', 'mooshang30', 'mooshang48', 'mooshang31', 'mooshang0', 'mooshang35'] },
    pk_heide: { g: 'heide', b: ['strohweiler0', 'pk_heide20', 'strohweiler2', 'strohweiler5', 'pk_heide23', 'strohweiler4', 'strohweiler20', 'strohweiler0', 'pk_heide20'] },
    pk_schnee: { g: 'frost', b: ['tannengrund0', 'tannengrund2', 'tannengrund6', 'tannengrund10', 'tannengrund5', 'tannengrund38', 'pk_schnee30'], ufer: 'eis', see: .6 },
    pk_kristall: { g: 'tief', b: ['pk_kristall27', 'pk_kristall38', 'pk_kristall77', 'pk_kristall44', 'pk_kristall94', 'tropfstein3', 'tropfstein0'], nass: 'tiefwasser', see: .64, dazu: 'glimmen' },
    pk_lagune: { g: 'kueste', b: ['horchbucht1', 'pk_lagune11', 'horchbucht4', 'pk_lagune38', 'pk_lagune65'], nass: 'oase', ufer: 'wasser', see: .32, drin: ['pk_lagune38', 'pk_lagune28', 'pk_lagune65', 'pk_lagune47', 'pk_lagune43'] },
    pk_wueste: { g: 'sand', b: ['treibsand9', 'treibsand11', 'treibsand5', 'treibsand16', 'pk_wueste15', 'treibsand0'], nass: 'oase', see: .72 },
    pk_vulkan: { g: 'asche', b: ['pk_vulkan19', 'pk_vulkan18', 'pk_vulkan20', 'pk_vulkan21', 'pk_vulkan14', 'obsidianfeld4', 'krater15'], nass: 'lava', see: .63, dazu: 'glut' },
  } },
  'Aschenland': { datei: 'aschenland', g: 'asche', b: ['obsidianfeld2', 'obsidianfeld4', 'obsidianfeld6', 'krater15', 'krater13', 'obsidianfeld11'], w: [['hammerglut19', 50]], h: [.83, .885], q: [.905, .86], r: .115, insel: true, nass: 'lava', see: .63, weg: ['#241a22', '#a8968e', '#c8b6aa'], dazu: 'glut' },
  'Unterblau': { datei: 'unterblau', g: 'riff', b: ['korallen0', 'korallen1', 'korallen2', 'korallen3', 'korallen4', 'korallen5', 'korallen6', 'korallen1'], w: [], h: [.47, .92], q: [.63, .94], r: .11, insel: true, nass: 'tiefwasser', ufer: 'riff', see: .5, weg: ['#34749c', '#ece0b4', '#fbf5da'], dazu: 'blau' },
};
// Was klein ist: Höhe gegen einen Baum. Auf dem Weltbild und im Land gleich
const KLEIN = { strohweiler0: .62, strohweiler2: .62, strohweiler4: .62, strohweiler5: .62, pk_heide20: .72, pk_heide23: .44, sg_platz104: .46, sg_platz105: .46, sg_platz119: .56, sg_platz129: .46, schonung20: .4, stillwasser22: .56, stillwasser24: .56, stillwasser62: .42, mooshang30: .54, mooshang31: .54, mooshang48: .6, mooshang35: .34,
  pk_schnee30: .72, pk_kristall44: .74, pk_kristall94: .74, pk_lagune28: .52, pk_lagune38: .52, pk_lagune43: .42, pk_lagune47: .52, pk_lagune65: .52, pk_wueste15: .76 }, gross = (k) => KLEIN[k] || 1;
const EINMAL = { pk_schnee30: 1, stillwasser62: 1, pk_heide23: 2 }, einmal = (L) => { const n = {}; return L.filter(s => !EINMAL[s.k] || (n[s.k] = (n[s.k] || 0) + 1) <= EINMAL[s.k]); };      // Schneemann, Kahn und Strohballen: höchstens so oft auf einem Bild
const ERSATZ = { datei: '', g: 'gruen', b: ['farnpfad0'], w: [], h: [.5, .5], q: [.5, .5], r: .1 }, landBildDaten = (w) => LAND[w.name] || ERSATZ;      // ein Land ohne Eintrag bleibt schlicht grün, nie ein Fehler
// Wie ein Ufer aussieht: Saum am Wasser, flache Zone [Farbe, Breite], an Land [Farbe, Breite, Stärke], nach außen verlaufend, und die schmale Kante dazwischen
const UFER = {
  wasser: { saum: [238, 251, 247], flach: [126, 224, 216, 9], land: [240, 221, 168, 7, .85], kante: [150, 118, 76] },
  eis: { saum: [255, 255, 255], flach: [176, 230, 244, 13], land: [255, 255, 255, 7, .8], kante: [150, 178, 206] },
  oase: { saum: [240, 253, 240], flach: [150, 238, 214, 8], land: [124, 172, 84, 10, .9], kante: [108, 120, 62] },
  moorwasser: { saum: [120, 178, 168], flach: [62, 118, 116, 7], land: [44, 58, 46, 6, .6], kante: [34, 46, 40] },
  tiefwasser: { saum: [150, 226, 246], flach: [50, 128, 190, 9], land: [92, 76, 168, 8, .5], kante: [34, 26, 76] },
  riff: { saum: [206, 248, 244], flach: [84, 190, 206, 12], land: [150, 196, 196, 10, .7], kante: [44, 92, 140] },
  wolke: { saum: [255, 255, 255], flach: [236, 246, 255, 7], land: [86, 82, 44, 6, .55], kante: [96, 78, 48] },
  lava: { saum: [255, 240, 160], flach: [255, 196, 72, 6], land: [232, 92, 40, 15, .75], kante: [58, 26, 28] },
};
// Übergänge zwischen zwei Ländern, die nicht als Linie in KARTEN_WEGE stehen
const LANDWEGE = [['schilfsee', 'nebeltreppe'], ['gipfel', 'tropfstein'], ['schwarzersee', 'klippenweg'], ['fundhafen', 'aschenstrand'], ['inselkette', 'ub_riff']];
// BOGEN ANFANG (macht tools/kartenbilder.py, nicht von Hand ändern)
const BOGEN = {
  orte: {      // je Land ein Bogen, vier Bilder nebeneinander, jedes 240 x 180
    gruenwirr: 'moosgarten wurzelheim farnpfad flussaue lianenfurt dickichtweg tempelhain blaetterdach verwachsen lichtung grotte geroell quellsee stollen liegeriese',
    nebelmoor: 'irrweg stelzenried schilfsee altried torfstich moorlager nebelinsel irrlichthain treibwiese',
    stufenland: 'nebeltreppe terrassen spiegelhof windgrat drehhof archiv gipfel wolkenbank zwischenstufe gipfeldach zungengrat wendelstein',
    tieflicht: 'tropfstein pilzgarten kristallhalle echogrotte unterfluss schwarzersee stille tanzhoehle kristallherz wispersaal zwillingsschacht schneckenmoor',
    splitterkueste: 'klippenweg fundhafen gezeiten inselkette leuchtturm wrackbucht kritzklippe flascheninsel mondbucht versunken quallenbucht horchbucht',
    goldheide: 'lerchenweg strohweiler mohnfelder windallee grosswinden alterkanal scheuchenfeld muehle1 ernteglueck nesthof',
    frostkamm: 'schneepass daunendorf tannengrund eisspiegel hohenfrost lawinenhang gletschertor gletscher1 nordlicht',
    flimmersand: 'duenenweg siebenbrunn knochental flimmerebene tausendtor glaswueste treibsand sanduhr1 sternenoase',
    aschenland: 'aschenstrand russheim schwefelweg lavafurt obsidianfeld hammerglut glutpass krater1 krater2 krater3 krater4 phoenixnest',
    park: 'sg_platz schonung stillwasser mooshang pk_heide pk_schnee pk_kristall pk_lagune pk_wueste pk_vulkan',
    unterblau: 'ub_riff ub_wiese ub_schiff ub_tang ub_stadt ub_graben ub_grund ub_lausch',
  },
  zeug: {      // Bäume, Häuser, Schiff in zeug.webp: x, y, Breite, Höhe
    wurzelheim29: [0, 0, 172, 190], tempelhain33: [174, 0, 188, 190], gipfel59: [364, 0, 310, 190], leuchtturm45: [676, 0, 170, 190], scheuchenfeld80: [848, 0, 136, 190], hohenfrost102: [0, 192, 98, 190],
    siebenbrunn42: [100, 192, 201, 190], hammerglut19: [303, 192, 178, 190], tausendtor98: [483, 192, 112, 178], daunendorf103: [597, 192, 184, 172], sg_platz139: [783, 192, 216, 172], altried16: [0, 384, 100, 168],
    stelzenried17: [102, 384, 184, 140], pilzgarten57: [288, 384, 184, 140], pilzgarten56: [474, 384, 184, 140], sg_platz1: [660, 384, 112, 120], sg_platz18: [774, 384, 112, 120], sg_platz2: [888, 384, 112, 120],
    tannengrund0: [0, 554, 104, 120], tannengrund2: [106, 554, 104, 120], tannengrund6: [212, 554, 104, 120], tannengrund5: [318, 554, 104, 120], treibsand9: [424, 554, 100, 120], treibsand11: [526, 554, 100, 120],
    treibsand0: [628, 554, 100, 120], treibsand5: [730, 554, 100, 120], treibsand19: [832, 554, 100, 120], treibsand16: [0, 676, 100, 120], stillwasser11: [102, 676, 102, 120], stillwasser9: [206, 676, 102, 120],
    stillwasser4: [310, 676, 102, 120], pk_lagune11: [414, 676, 115, 120], pk_vulkan19: [531, 676, 114, 120], pk_vulkan18: [647, 676, 114, 120], pk_vulkan20: [763, 676, 114, 120], pk_vulkan21: [879, 676, 114, 120],
    pk_vulkan14: [0, 798, 114, 120], obsidianfeld4: [116, 798, 105, 120], obsidianfeld2: [223, 798, 105, 120], obsidianfeld6: [330, 798, 105, 120], obsidianfeld11: [437, 798, 105, 120], krater13: [544, 798, 105, 120],
    aschenstrand35: [651, 798, 120, 120], farnpfad2: [773, 798, 89, 119], irrweg2: [864, 798, 89, 119], farnpfad0: [0, 920, 87, 116], irrweg1: [89, 920, 87, 116], mooshang3: [178, 920, 100, 116], mooshang2: [280, 920, 100, 116],
    mooshang0: [382, 920, 100, 116], farnpfad4: [484, 920, 86, 115], schonung4: [572, 920, 88, 114], schonung0: [662, 920, 88, 114], schonung10: [752, 920, 88, 114], schonung12: [842, 920, 88, 114], schonung5: [932, 920, 88, 114],
    farnpfad7: [0, 1038, 84, 112], farnpfad8: [86, 1038, 84, 112], irrweg4: [172, 1038, 84, 112], nebeltreppe7: [258, 1038, 84, 112], nebeltreppe8: [344, 1038, 84, 112], nebeltreppe0: [430, 1038, 84, 112],
    nebeltreppe3: [516, 1038, 84, 112], nebeltreppe1: [602, 1038, 84, 112], nebeltreppe9: [688, 1038, 84, 112], nebeltreppe2: [774, 1038, 84, 112], tropfstein0: [860, 1038, 84, 112], tropfstein1: [0, 1152, 84, 112],
    tropfstein2: [86, 1152, 84, 112], tropfstein3: [172, 1152, 84, 112], tropfstein4: [258, 1152, 84, 112], horchbucht1: [344, 1152, 84, 112], horchbucht5: [430, 1152, 84, 112], horchbucht6: [516, 1152, 84, 112],
    horchbucht0: [602, 1152, 84, 112], horchbucht4: [688, 1152, 84, 112], horchbucht7: [774, 1152, 84, 112], strohweiler15: [860, 1152, 88, 106], strohweiler18: [0, 1266, 88, 106], irrweg3: [90, 1266, 76, 104],
    irrweg5: [168, 1266, 76, 104], irrweg7: [246, 1266, 76, 104], strohweiler14: [324, 1266, 96, 104], strohweiler20: [422, 1266, 96, 104], korallen2: [520, 1266, 46, 102], tannengrund38: [568, 1266, 116, 95],
    tannengrund10: [686, 1266, 116, 90], korallen6: [804, 1266, 46, 90], pk_kristall27: [852, 1266, 58, 88], pk_kristall38: [912, 1266, 58, 88], pk_kristall77: [0, 1374, 58, 88], pk_kristall94: [60, 1374, 58, 88],
    korallen0: [120, 1374, 141, 83], korallen3: [263, 1374, 86, 83], farnpfad6: [351, 1374, 66, 81], korallen1: [419, 1374, 154, 80], pk_wueste15: [575, 1374, 60, 78], pk_heide20: [637, 1374, 60, 74], korallen5: [699, 1374, 106, 74],
    pk_schnee30: [807, 1374, 56, 68], strohweiler2: [865, 1374, 58, 66], strohweiler5: [925, 1374, 64, 66], pk_kristall44: [0, 1464, 58, 66], mooshang30: [60, 1464, 64, 64], mooshang48: [126, 1464, 64, 64],
    mooshang31: [192, 1464, 64, 64], strohweiler0: [258, 1464, 70, 58], strohweiler4: [330, 1464, 58, 58], korallen4: [390, 1464, 74, 58], sg_platz119: [466, 1464, 60, 54], sg_platz104: [528, 1464, 60, 54],
    sg_platz105: [590, 1464, 60, 54], sg_platz129: [652, 1464, 60, 54], stillwasser24: [714, 1464, 58, 54], stillwasser22: [774, 1464, 58, 54], krater15: [834, 1464, 64, 54], mooshang35: [900, 1464, 60, 50],
    pk_lagune38: [962, 1464, 52, 50], pk_lagune65: [0, 1532, 52, 50], pk_lagune28: [54, 1532, 52, 50], pk_lagune47: [108, 1532, 52, 50], pk_lagune43: [162, 1532, 52, 50], schonung20: [216, 1532, 58, 48],
    pk_heide23: [276, 1532, 52, 44], stillwasser62: [330, 1532, 74, 40],
  },
  boden: {     // nahtlose Böden in boden.webp
    gruen: [8, 8, 192, 192], moor: [216, 8, 192, 192], stufen: [424, 8, 192, 192], tief: [632, 8, 192, 192], kueste: [8, 216, 192, 192], heide: [216, 216, 192, 192], frost: [424, 216, 192, 192], sand: [632, 216, 192, 192],
    asche: [8, 424, 192, 192], wiese: [216, 424, 192, 192], wasser: [424, 424, 192, 192], moorwasser: [632, 424, 192, 192], wolke: [8, 632, 192, 192], lava: [216, 632, 192, 192], tiefwasser: [424, 632, 192, 192],
    oase: [632, 632, 192, 192], moos: [8, 840, 192, 192], riff: [216, 840, 192, 192],
  },
};
// BOGEN ENDE

// ---------- Laden und Merken ----------
// Die Bögen werden erst beim ersten Öffnen geladen. Fehlt einer, bleiben runde Platzhalter und schlichter Boden, beim nächsten Öffnen wird es noch einmal versucht
const BLATTBILD = {}, TEIL = {}, VORRAT = {}, GROSS = new Map(), GRENZE = 9e6; let laedt = null, nochmal = false; KS.geladen = false;
const ladeBogen = (n) => new Promise(r => { const i = new Image(); i.onload = () => { const da = () => { BLATTBILD[n] = i; r(true); }; if (i.decode) i.decode().then(da, da); else da(); }; i.onerror = () => r(false); i.src = 'grafik/karte/' + n + '.webp'; });
KS.ladeBilder = () => laedt || (laedt = Promise.all(Object.keys(BOGEN.orte).concat('zeug', 'boden').filter(n => !BLATTBILD[n]).map(ladeBogen)).then(L => { KS.geladen = true; if (nochmal) { for (const T of [TEIL, VORRAT]) for (const k in T) delete T[k]; GROSS.clear(); } nochmal = L.includes(false); if (nochmal) laedt = null; }));
// Ein Bild aus zeug.webp oder boden.webp als eigene kleine Leinwand
function teil(k, art) { if (TEIL[k]) return TEIL[k]; const p = BOGEN[art][k], b = BLATTBILD[art]; if (!p || !b) return null; const c = leinen(p[2], p[3]); c.getContext('2d').drawImage(b, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); return TEIL[k] = c; }
const ORTPLATZ = {}; for (const n in BOGEN.orte) BOGEN.orte[n].split(' ').forEach((id, i) => { ORTPLATZ[id] = [n, i % 4 * 240, Math.floor(i / 4) * 180]; });
KS.hatBild = (id) => !!ORTPLATZ[id];
function ortMalen(id, sx, sy, sw, sh, x, y, w, h) { const p = ORTPLATZ[id], b = p && BLATTBILD[p[0]]; if (!b) return false; X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high'; X.drawImage(b, p[1] + sx, p[2] + sy, sw, sh, x, y, w, h); return true; }
// Große gemalte Bilder: die zuletzt gebrauchten bleiben, zusammen höchstens so viele Bildpunkte (4 Byte je Punkt, also rund 34 MB)
KS.bildMerk = (name, fn) => { let c = GROSS.get(name); if (c) GROSS.delete(name); else { c = fn(); c.zeit = 0; } GROSS.set(name, c); let n = 0; for (const b of GROSS.values()) n += b.width * b.height; for (const [k, b] of GROSS) { if (n <= GRENZE || b === c) break; n -= b.width * b.height; b.width = b.height = 1; GROSS.delete(k); } return c; };
KS.bildStand = () => ({ zahl: GROSS.size, mb: [...GROSS.values()].reduce((n, b) => n + b.width * b.height * 4, 0) / 1048576 });
Object.assign(KS, { BOGEN, teilBild: (k) => teil(k, 'zeug') || teil(k, 'boden'), bogenGroesse: () => Object.fromEntries(Object.entries(BLATTBILD).map(([n, b]) => [n, [b.width, b.height]])) });      // für tools/kartenbilder.py

// ---------- Platz finden ----------
// Schiebt Schilder auseinander, bis sich nichts mehr berührt. Jedes Stück hat Kästen T ([links, oben, rechts, unten] um x, y), ein Ziel zx, zy und vielleicht einen festen Rand (fest).
// SP sind gesperrte Rechtecke. Zurück kommt, wie viel sich am Ende noch überdeckt: 0 ist gelungen
function rueckeAuseinander(L, w, h, SPERR, saat) {
  const LUFT = 2, N = 480, n = L.length, quer = saat % 3 === 2 ? 1.6 : saat % 3 === 1 ? .8 : 1; for (const l of L) { l.R = [Math.min(...l.T.map(t => t[0])), Math.min(...l.T.map(t => t[1])), Math.max(...l.T.map(t => t[2])), Math.max(...l.T.map(t => t[3]))]; if (!l.fest) l.x = l.zx + (saat ? (hashI(saat, l.nr, 81) - .5) * 60 : 0); l.y = l.zy + (saat ? (hashI(saat, l.nr, 82) - .5) * 60 : 0); }
  const halt = (l) => { if (!l.fest) l.x = Math.max(5 - l.R[0], Math.min(w - 5 - l.R[2], l.x)); l.y = Math.max(5 - l.R[1], Math.min(h - 5 - l.R[3], l.y)); };
  // Die schlimmste Berührung zweier Stücke steht danach in ux, uy (Tiefe) und rx, ry (Richtung für das erste)
  let ux, uy, rx, ry; const stoss = (A, ax, ay, B, bx, by) => {
    let tief = 0; for (let i = 0; i < A.length; i++) { const p = A[i]; for (let j = 0; j < B.length; j++) { const q = B[j], u = Math.min(ax + p[2] - bx - q[0], bx + q[2] - ax - p[0]) + LUFT; if (u <= 0) continue; const v = Math.min(ay + p[3] - by - q[1], by + q[3] - ay - p[1]) + LUFT; if (v <= 0) continue; const m = u < v ? u : v; if (m > tief) { tief = m; ux = u; uy = v; rx = 2 * ax + p[0] + p[2] < 2 * bx + q[0] + q[2] ? -1 : 1; ry = 2 * ay + p[1] + p[3] < 2 * by + q[1] + q[3] ? -1 : 1; } } } return tief; };
  let rest = 0; for (let t = 0; t <= N; t++) {
    const k = .03 * Math.max(0, 1 - t / (N * .6)); rest = 0; if (k) for (const l of L) { if (!l.fest) l.x += (l.zx - l.x) * k; l.y += (l.zy - l.y) * k; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = L[i], b = L[j]; if (a.y + a.R[3] + LUFT < b.y + b.R[1] || b.y + b.R[3] + LUFT < a.y + a.R[1] || a.x + a.R[2] + LUFT < b.x + b.R[0] || b.x + b.R[2] + LUFT < a.x + a.R[0]) continue; const s = stoss(a.T, a.x, a.y, b.T, b.x, b.y); if (!s) continue; rest += Math.max(0, s - LUFT); if (!(a.fest && b.fest) && ux < uy * (a.fest || b.fest ? .6 : quer)) { const f = a.fest ? 0 : b.fest ? 1 : .5; a.x += rx * ux * f; b.x -= rx * ux * (1 - f); } else { a.y += ry * uy * .5; b.y -= ry * uy * .5; } }
    for (const l of L) for (const q of SPERR) { const s = stoss(l.T, l.x, l.y, [q], 0, 0); if (!s) continue; rest += Math.max(0, s - LUFT); if (!l.fest && ux < uy) l.x += rx * ux; else l.y += Math.max(0, q[3] + LUFT - l.y - l.R[1]); }
    for (const l of L) halt(l); if (t > N * .6 && (rest < .01 || rest > 12 * (2 - t / N * 1.6))) break;      // gelungen, oder es wird nichts mehr
  } return rest;
}

// ---------- Die gemalte Landschaft ----------
const BODENFARBE = { gruen: [70, 130, 70], moor: [52, 72, 64], tief: [44, 40, 92], frost: [214, 224, 240], heide: [168, 150, 70], sand: [226, 178, 112], stufen: [142, 140, 66], asche: [78, 68, 76], wiese: [156, 178, 74], moos: [52, 104, 62], kueste: [224, 200, 140], wasser: [34, 134, 168], moorwasser: [40, 66, 70], wolke: [214, 232, 248], lava: [250, 130, 30], tiefwasser: [24, 66, 106], oase: [40, 170, 184], riff: [110, 172, 196] };
// Unentdecktes ist blass wie eine alte Zeichnung: aus der Helligkeit wird ein Ton zwischen Tinte und Papier
const TINTE_A = [148, 112, 72], TINTE_P = [243, 228, 190], BLASS = [0, 1, 2].map(z => { const T = new Uint8Array(256); for (let i = 0; i < 256; i++) T[i] = TINTE_A[z] + (TINTE_P[z] - TINTE_A[z]) * Math.min(1, i / 255 * .75 + .32); return T; });
const hellVon = (r, g, b) => (r * 77 + g * 141 + b * 38) >> 8;
const blassBild = (k) => stoff('ks_blass' + k, () => { const b = teil(k, 'zeug'), c = leinen(b.width, b.height), x = c.getContext('2d'); x.drawImage(b, 0, 0); let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch (e) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(214,190,146,.8)'; x.fillRect(0, 0, c.width, c.height); return c; } const a = d.data; for (let i = 0; i < a.length; i += 4) { const l = hellVon(a[i], a[i + 1], a[i + 2]); a[i] = BLASS[0][l]; a[i + 1] = BLASS[1][l]; a[i + 2] = BLASS[2][l]; a[i + 3] *= .8; } x.putImageData(d, 0, 0); return c; });
const grund = (n) => VORRAT[n] || (VORRAT[n] = (() => { const b = teil(n, 'boden'); try { const d = b.getContext('2d').getImageData(0, 0, b.width, b.height); return { w: d.width, h: d.height, a: d.data }; } catch (e) { return { w: 1, h: 1, a: BODENFARBE[n] || [120, 140, 90] }; } })());
const kenntLand = KS.kenntLand = (w) => biotopOrte(w).some(id => SP.besucht[id]), laender = KS.laender = () => WELT.filter(w => !w.verborgen || !w.verborgen());      // ein Land mit verborgen() ist erst da, wenn man davon weiß (der Park)
// Glatte Felder werden nur alle NETZ Punkte gerechnet und dazwischen gemittelt
const NETZ = 4;
function netz(w, h, fn) { const a = Math.ceil(w / NETZ) + 2, b = Math.ceil(h / NETZ) + 2, D = new Float32Array(a * b); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) D[y * a + x] = fn(x * NETZ, y * NETZ, y * a + x); D.a = a; D.b = b; return D; }
const wert = (D, x, y) => { x = Math.max(0, x / NETZ); y = Math.max(0, y / NETZ); const i = Math.min(D.a - 2, x | 0), j = Math.min(D.b - 2, y | 0), f = x - i, g = y - j, p = j * D.a + i; return (D[p] * (1 - f) + D[p + 1] * f) * (1 - g) + (D[p + D.a] * (1 - f) + D[p + D.a + 1] * f) * g; };
// Eine Bildzeile aus einem Netz, u Bildpunkte je Punkt
function zeileAus(D, y, u, R) { const v = y / u / NETZ, j = Math.min(D.b - 2, v | 0), g = v - j, p = j * D.a, q = p + D.a, s = 1 / u / NETZ; let alt = -1, l = 0, m = 0; for (let x = 0; x < R.length; x++) { const f = x * s, i = f | 0; if (i !== alt) { alt = i; l = D[p + i] * (1 - g) + D[q + i] * g; m = D[p + i + 1] * (1 - g) + D[q + i + 1] * g - l; } R[x] = l + m * (f - i); } return R; }
// Winzige Tümpel und Inselchen verschwinden, bevor ein Ufer daraus wird
function glaette(D, klein) { const { a, b } = D, da = new Uint8Array(a * b); for (let s = 0; s < a * b; s++) { if (da[s]) continue; const nass = D[s] > 0, L = [s]; da[s] = 1; for (let i = 0; i < L.length; i++) { const p = L[i], x = p % a; for (const q of [x ? p - 1 : -1, x < a - 1 ? p + 1 : -1, p - a, p + a]) if (q >= 0 && q < a * b && !da[q] && D[q] > 0 === nass) { da[q] = 1; L.push(q); } } if (L.length < (nass ? klein : klein / 3)) for (const p of L) D[p] = nass ? -.3 : .3; } return D; }
// Aus einem Rauschfeld wird die Entfernung zum Ufer in Punkten, damit Schaum und Strand überall gleich breit sind
function uferAus(D) { const { a, b } = D, E = new Float32Array(a * b); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const p = y * a + x, l = D[y * a + Math.max(0, x - 1)], r = D[y * a + Math.min(a - 1, x + 1)], o = D[Math.max(0, y - 1) * a + x], u = D[Math.min(b - 1, y + 1) * a + x]; E[p] = Math.max(-40, Math.min(40, D[p] / Math.max(.018, Math.hypot(r - l, u - o) / (2 * NETZ)))); } E.a = a; E.b = b; return E; }
const welle2 = (x, y, s) => (rausch2(x, y, 34, s) - .5) * 26 + (rausch2(x, y, 13, s + 4) - .5) * 11;
// Beete: P sind Stücke { x, y, e }, e ein Eintrag wie in LAND. Jeder Fleck gehört dem nächsten, auf breit Punkten mischen sie sich, wild ist, wie krumm die Grenzen laufen.
// schau(x, y) füllt n (wie viele), i (welche, das nächste zuerst), g (Anteile, zusammen 1) und rand (Abstand zum Nachbarn)
function beetFeld(w, h, P, breit, wild) {
  const E = P.map(o => netz(w, h, (px, py) => Math.hypot(px + welle2(px, py, 121) * wild - o.x, py + welle2(px, py, 147) * wild - o.y))), { a, b } = E[0], WAHL = [], o = { n: 0, i: [0, 0, 0, 0], g: [0, 0, 0, 0], rand: 99 };
  for (let j = 0; j < b - 1; j++) for (let i = 0; i < a - 1; i++) { const p = j * a + i, lo = E.map(D => Math.min(D[p], D[p + 1], D[p + a], D[p + a + 1])), hi = Math.min(...E.map(D => Math.max(D[p], D[p + 1], D[p + a], D[p + a + 1]))); WAHL[p] = lo.map((v, k) => [v, k]).filter(q => q[0] <= hi + breit).sort((q, r) => q[0] - r[0]).slice(0, 4).map(q => q[1]); }
  o.schau = (px, py) => {
    const fx = Math.max(0, px / NETZ), fy = Math.max(0, py / NETZ), i = Math.min(a - 2, fx | 0), j = Math.min(b - 2, fy | 0), f = fx - i, v = fy - j, p = j * a + i, L = WAHL[p], G = o.g, I = o.i; if (L.length === 1) { o.n = 1; I[0] = L[0]; G[0] = 1; o.rand = 99; return o; }
    let m = 1e9, m2 = 1e9, e1 = 0; for (let z = 0; z < L.length; z++) { const D = E[L[z]], e = (D[p] * (1 - f) + D[p + 1] * f) * (1 - v) + (D[p + a] * (1 - f) + D[p + a + 1] * f) * v; G[z] = e; I[z] = L[z]; if (e < m) { m2 = m; m = e; e1 = z; } else if (e < m2) m2 = e; }
    let s = 0, n = 0; const k1 = I[e1]; I[e1] = I[0]; I[0] = k1; G[e1] = G[0]; G[0] = m; for (let z = 0; z < L.length; z++) { const t = 1 - (G[z] - m) / breit; if (t <= 0) continue; const q = t * t * (3 - 2 * t); G[n] = q; I[n++] = I[z]; s += q; } for (let z = 0; z < n; z++) G[z] /= s; o.n = n; o.rand = m2 - m; return o; };
  o.P = P; o.boden = P.map(q => grund(q.e.g)); return o; }
// Die gemischte Farbe des Bodens an einem Bildpunkt, nach schau()
const MISCH = [0, 0, 0]; function beetFarbe(o, x, y) { let r = 0, g = 0, b = 0; for (let z = 0; z < o.n; z++) { const Q = o.boden[o.i[z]], p = ((y % Q.h) * Q.w + x % Q.w) * 4, v = o.g[z]; r += Q.a[p] * v; g += Q.a[p + 1] * v; b += Q.a[p + 2] * v; } MISCH[0] = r; MISCH[1] = g; MISCH[2] = b; return MISCH; }
// Welche Pflanze an einer Stelle steht: am Rand eines Beetes wachsen auch die des Nachbarn
const beetArt = (o, z) => { let i = 0; while (i < o.n - 1 && z > o.g[i]) z -= o.g[i++]; return o.i[i]; };
function rahmenPapier(d, i, x, y, w, h, u) {           // die Farbe endet mit rauem Pinselrand auf dem Papier
  const e = Math.min(x, y, w - 1 - x, h - 1 - y) / u; if (e > 17.5) return 0; const z = 5 + rausch2(x / u, y / u, 7, 71) * 6 + rausch2(x / u, y / u, 40, 72) * 5; if (e > z + 1.2) return 0; const v = .5 + (rausch2(x / u, y / u, 40, 5) - .5) * .5, t = e > z ? [168, 128, 84] : tonVon(PERG_TON, v, x, y, .5); d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; d[i + 3] = 255; return 1; }
function stempel(c, L, u) { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; L.sort((a, b) => a.y - b.y); for (const s of L) { const b = teil(s.k, 'zeug') && (s.blass ? blassBild(s.k) : teil(s.k, 'zeug')); if (!b) continue; const h = s.h * u, w = h * b.width / b.height; x.fillStyle = 'rgba(20,20,30,' + (s.blass ? .08 : .22) + ')'; x.beginPath(); x.ellipse(s.x * u, s.y * u, w * .34, w * .1, 0, 0, 7); x.fill(); x.drawImage(b, s.x * u - w / 2, s.y * u - h, w, h); if (s.k === 'scheuchenfeld80' && !s.blass) { x.save(); x.translate(s.x * u, s.y * u - h * .66); x.rotate(.5); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.fillStyle = '#5a3a20'; x.fillRect(-1 * u, -h * .5, 2 * u, h * .5); x.fillStyle = '#fff2d0'; x.fillRect(0, -h * .49, h * .14, h * .36); x.fillStyle = '#d8a860'; x.fillRect(h * .06, -h * .49, 1.2 * u, h * .36); } x.restore(); } } }
const mass = () => Math.min(2, KS.PX) * KS.U;      // Gerätepunkte je Punkt der Karte, für gemalte Landschaft höchstens doppelt
const hauch = (x, a, b, r, f, breit) => { x.save(); x.translate(a, b); x.scale(1, breit || 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, f + ')'); g.addColorStop(1, f.replace(/[\d.]+$/, '0') + ')'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };      // weicher runder Schein, f ist 'rgba(r,g,b,stärke' ohne Klammer

// ---------- Das Weltbild ----------
// Wo die Länder liegen: { w, h: Größe des Inhalts, g: Maßstab der Schilder, O: Länder }. Auf sehr kleinen Flächen wird der Inhalt höher als das Feld und lässt sich schieben
const weltPlan = (w, h0) => KS.merk('welt' + Math.round(w) + 'x' + Math.round(h0), () => {
  let g = Math.max(.76, Math.min(1, Math.sqrt(w * h0 / 9 / 18000))), h = h0, O; for (let v = 0; v < 20; v++) {
    const gz = Math.max(13, Math.round((w > 480 ? 17 : 15) * g)), quer = w > h * 1.12, R = Math.sqrt(w * h) * (quer ? .185 : .19); let gut = null;
    for (let saat = 0; saat < 6 && !(gut && gut[0] < .02); saat++) { O = laender().map((q, nr) => { const l = landBildDaten(q), p = quer ? l.q : l.h, b = (B(q.name, gz) + 18) / 2; return { q, l, nr, zx: p[0] * w, zy: p[1] * h, r: R * l.r / .2, k: kenntLand(q), insel: !!l.insel, gz, T: [[-55 * g, -50 * g, 57 * g, 21 * g], [-b, 21 * g, b, 21 * g + gz + 11]] }; }); const rest = rueckeAuseinander(O, w, h, [], saat); if (!gut || rest < gut[0]) gut = [rest, O]; } O = gut[1];
    if (gut[0] < .02) break; if (g > .76) g = Math.max(.76, g - .06); else h = Math.max(h * 1.08, Math.min(200, w * .5)); } return { w, h, g, O }; });
function weltBild(P) {
  const { w, h, O, g } = P;
  return KS.bildMerk('welt' + Math.round(w) + 'x' + Math.round(h) + 'a' + mass() + O.map(o => +o.k).join(''), () => {
    const u = mass(), c = leinen(w * u, h * u), x = c.getContext('2d'), W = c.width, H = c.height, im = x.createImageData(W, H), d = im.data, n = O.length;
    // Entfernung zu jedem Land auf dem Netz. Je Netzfeld bleiben nur die Länder übrig, die dort in Frage kommen
    const E = O.map(o => netz(w, h, () => 0)), a = E[0].a, bb = E[0].b, T = netz(w, h, (px, py) => rausch2(px, py, 22, 90) * .6 + rausch2(px, py, 9, 91) * .4), WAHL = [];
    for (let j = 0; j < bb; j++) for (let i = 0; i < a; i++) { const px = i * NETZ, py = j * NETZ, p = px + welle2(px, py, 21), q = py + welle2(px, py, 47); for (let k = 0; k < n; k++) E[k][j * a + i] = Math.hypot(p - O[k].x, (q - O[k].y) * 1.12) / O[k].r; }
    for (let j = 0; j < bb - 1; j++) for (let i = 0; i < a - 1; i++) { const p = j * a + i, lo = E.map(D => Math.min(D[p], D[p + 1], D[p + a], D[p + a + 1])), hi = Math.min(...E.map(D => Math.max(D[p], D[p + 1], D[p + a], D[p + a + 1]))); WAHL[p] = lo.map((v, k) => [v, k]).filter(q => q[0] <= hi + .43).sort((q, r) => q[0] - r[0]).slice(0, 4).map(q => q[1]); }
    const nah = { m: 9, n: 0, k: 9 }, schau = (px, py) => { const fx = px / NETZ, fy = py / NETZ, i = Math.min(a - 2, fx | 0), j = Math.min(bb - 2, fy | 0), f = fx - i, v = fy - j, p = j * a + i, L = WAHL[p]; let m = 9, m2 = 9, e1 = L[0], e2 = L[0]; for (let z = 0; z < L.length; z++) { const D = E[L[z]], e = (D[p] * (1 - f) + D[p + 1] * f) * (1 - v) + (D[p + a] * (1 - f) + D[p + a + 1] * f) * v; if (e < m) { m2 = m; e2 = e1; m = e; e1 = L[z]; } else if (e < m2) { m2 = e; e2 = L[z]; } } if ((O[e1].insel || O[e2].insel) && m2 - m < .42) m = Math.max(m, 1.2 + (.42 - m2 + m) * .7); nah.m = m; nah.n = e1; nah.k = m2 - m; return nah; };
    const meer = grund('wasser'), G = O.map(o => grund(o.l.g)), N = O.map(o => o.l.nass ? grund(o.l.nass) : null), U = O.map(o => UFER[o.l.ufer || o.l.nass] || UFER.wasser), tl = O.map(o => ({ wasser: .035, oase: .05, lava: -.01 }[o.l.nass] || 0)), TZ = new Float32Array(W);
    // Ein Land mit Beeten ist auch hier bunt, seine Orte liegen darin wie auf der eigenen Karte
    const BE = O.map(o => { if (!o.l.beete) return null; const I = biotopOrte(o.q), X = I.map(id => KARTEN_ORTE[id][0]), Y = I.map(id => KARTEN_ORTE[id][1]), mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Y) + Math.max(...Y)) / 2, f = o.r * 1.9 / Math.max(1, Math.max(...X) - Math.min(...X)); return beetFeld(w, h, I.map((id, i) => ({ x: o.x + (X[i] - mx) * f, y: o.y + (Y[i] - my) * f, e: Object.assign({}, o.l, o.l.beete[id]) })), 7, .3); });
    for (let y = 0; y < H; y++) { zeileAus(T, y, u, TZ); for (let xx = 0; xx < W; xx++) {
      const i = (y * W + xx) * 4; if (rahmenPapier(d, i, xx, y, W, H, u)) continue; const { m, n: e, k } = schau(xx / u, y / u), o = O[e], t = TZ[xx]; let r, gr, b, blass = o.k ? 0 : 1;
      if (m > 1.2) {                                   // Meer: heller Saum, flach, tief
        const q = m - 1.2, p = ((y % meer.h) * meer.w + xx % meer.w) * 4; r = meer.a[p]; gr = meer.a[p + 1]; b = meer.a[p + 2]; if (q < .035) { r = 226; gr = 246; b = 240; } else if (q < .09) { r = r * .55 + 54; gr = gr * .55 + 99; b = b * .55 + 96; } else if (q < .2) { r = r * .8 + 20; gr = gr * .8 + 40; b = b * .8 + 41; } else { r = r * .93 + 1; gr = gr * .93 + 5; b = b * .93 + 8; }
        if (blass) blass = q < .3 ? .8 : q < .45 ? (.45 - q) / .15 * .8 : 0;
      } else {
        const s = t - .71 - tl[e], see = N[e] && s > 0 && m < 1.02, Q = see ? N[e] : G[e], p = ((y % Q.h) * Q.w + xx % Q.w) * 4, F = U[e]; r = Q.a[p]; gr = Q.a[p + 1]; b = Q.a[p + 2]; if (BE[e] && !see) { const M = beetFarbe(BE[e].schau(xx / u, y / u), xx, y); r = M[0]; gr = M[1]; b = M[2]; }
        if (see && s < .02) { r = r * .4 + F.saum[0] * .6; gr = gr * .4 + F.saum[1] * .6; b = b * .4 + F.saum[2] * .6; } else if (N[e] && !see && s > -.018 && m < 1.02) { r = r * .4 + F.kante[0] * .6; gr = gr * .4 + F.kante[1] * .6; b = b * .4 + F.kante[2] * .6; }
        if (m > 1.13) { r = r * .2 + 189; gr = gr * .2 + 171; b = b * .2 + 128; } if (m > 1.185) { r = 138; gr = 106; b = 70; } let v = .93 + (t - .5) * .22; if (k < .05) v *= .84; r *= v; gr *= v; b *= v; }
      if (blass) { const l = hellVon(r, gr, b); r += (BLASS[0][l] - r) * blass; gr += (BLASS[1][l] - gr) * blass; b += (BLASS[2][l] - b) * blass; if (m <= 1.2 && k < .05) { r *= .93; gr *= .93; b *= .93; } }
      d[i] = r; d[i + 1] = gr; d[i + 2] = b; d[i + 3] = 255;
    } } x.putImageData(im, 0, 0);
    // Bäume dicht an dicht, um Schild und Wahrzeichen herum frei
    const L = [], hoch = 27 * Math.max(.86, g), sx = 15.5 * Math.max(.86, g), sy = 12.5 * Math.max(.86, g), frei = O.map(o => [o.x + o.T[0][0] + 6, o.y + o.T[0][1] + 6, o.x + o.T[0][2] - 6, o.y + o.T[1][3] - 2]), drauf = (o, F, px, py) => !o.l.beete ? px > F[0] && px < F[2] && py > F[1] && py < F[3] : (Math.abs(px - o.x) < 24 * g && py > o.y - 26 * g && py < o.y + 34 * g) || (px > o.x + o.T[1][0] - 6 && px < o.x + o.T[1][2] + 6 && py > o.y + o.T[1][1] && py < o.y + o.T[1][3] + 20 * g); for (let j = 1; j * sy < h - 6; j++) for (let i = 0; i * sx < w; i++) { const px = (i + (j % 2) * .5) * sx + (hashI(i, j, 3) - .5) * 8, py = j * sy + (hashI(i, j, 4) - .5) * 6; if (px < 20 || px > w - 20 || py < 30 || py > h - 12) continue; const { m, n: e, k } = schau(px, py), o = O[e]; if (m > 1.08 || k < .06 || (wert(T, px, py) > .68 + tl[e] && o.l.nass && m < 1.05)) continue; if (drauf(o, frei[e], px, py) || hashI(i, j, 5) > .86) continue; const B = BE[e] ? BE[e].P[BE[e].schau(px, py).i[0]].e.b : o.l.b, z = B[Math.floor(hashI(i, j, 6) * B.length)]; L.push({ k: z, x: px, y: py, h: hoch * gross(z) * (BE[e] ? .8 : 1) * (.85 + hashI(i, j, 7) * .3), blass: !o.k }); }
    for (const o of O) if (o.k) { const b = o.l.w; if (b[1]) L.push({ k: b[1][0], x: o.x + 27 * g, y: o.y + 13 * g, h: b[1][1] * g }); if (b[0]) L.push({ k: b[0][0], x: o.x - (b[1] ? 13 : 0) * g, y: o.y + 18 * g, h: b[0][1] * g }); }
    // Das Schiff sucht sich das offenste Stück Meer, am liebsten unten
    let S0 = null; for (let py = 46; py < h - 14; py += 8) for (let px = 34; px < w - 34; px += 8) { if (O.some(o => o.T.some(t => px + 22 > o.x + t[0] && px - 22 < o.x + t[2] && py + 4 > o.y + t[1] && py - 38 < o.y + t[3]))) continue; const v = Math.min(schau(px, py).m, schau(px - 18, py).m, schau(px + 18, py).m, schau(px, py - 16).m) + py / h * .5; if (v > 1.42 && (!S0 || v > S0[0])) S0 = [v, px, py]; } if (S0) L.push({ k: 'aschenstrand35', x: S0[1], y: S0[2], h: 34 }); stempel(c, einmal(L), u); return c; });
}
// ---------- Ein Land groß ----------
const nachbarn = (w) => { const N = {}; for (const [a, b] of KARTEN_WEGE.concat(LANDWEGE)) for (const [p, q] of [[a, b], [b, a]]) if (biotopVon(p) === w && biotopVon(q) !== w && !kartenGeheim(p) && !kartenGeheim(q) && laender().includes(biotopVon(q))) N[biotopVon(q).name] = [p, biotopVon(q)]; return Object.values(N); };
// Seite, auf der ein Nachbarland liegt: 1 rechts, -1 links, so wie auf dem Weltbild im Hochformat
const seiteVon = (von, nach) => landBildDaten(nach).h[0] > landBildDaten(von).h[0] ? 1 : -1;
function bogenLinie(a, b, k) { const dx = b.x - a.x, dy = b.y - a.y, cx = (a.x + b.x) / 2 - dy * k, cy = (a.y + b.y) / 2 + dx * k, L = [], n = Math.max(4, Math.round(Math.hypot(dx, dy) / 5)); for (let i = 0; i <= n; i++) { const t = i / n, v = 1 - t; L.push([v * v * a.x + 2 * v * t * cx + t * t * b.x, v * v * a.y + 2 * v * t * cy + t * t * b.y]); } return L; }
// Ein Weg macht den kleinsten Bogen, der keinem anderen Ort über Bild oder Namen läuft. Zurück kommt [Punkte, wie störend er ist]
function kurve(a, b, L, w, h) {
  const A = L.filter(l => l !== a && l !== b), k0 = (hashI(Math.round(a.zx), Math.round(b.zy), 5) - .5) * .3; let best = null; for (const k of [k0, 0, .1, -.1, .2, -.2, .32, -.32, .46, -.46, .62, -.62]) {
    const P = bogenLinie(a, b, k); let n = 0; for (const [x, y] of P) { if (x < 8 || y < 8 || x > w - 8 || y > h - 8) n += 2; for (const l of A) { if (Math.abs(x - l.x) > 90 || Math.abs(y - l.y) > 70) continue; for (const t of l.T) if (x > l.x + t[0] - 5 && x < l.x + t[2] + 5 && y > l.y + t[1] - 5 && y < l.y + t[3] + 5) { n++; break; } } }
    const c = n + Math.abs(k) * 9; if (!best || c < best[1]) best = [P, c, n]; if (!n && k === k0) break; } return [best[0], best[2]]; }
// Wo alles liegt: { w, h: Größe des Inhalts, L: Orte und Schilder, R: Wege }. Passt es nicht ins Feld, wird der Inhalt höher und lässt sich schieben. Namen, Kreise und Schilder berühren sich nie
// Handy quer hat keine Kopfleiste: Der Name des Landes steht in der Karte, rechts vom Knopf „Welt“, auf schmalen Feldern kleiner oder darunter
const namenLage = (w, wl) => { let g = 19; const b = () => B(wl.name, g) + 14; while (g > 15 && 106 + b() > w - 6) g -= 1; const y = 106 + b() > w - 6 ? 50 : 10, x = y > 10 ? b() / 2 + 8 : Math.max(106 + b() / 2, w / 2 + 20); return { g, x, y, sperr: [x - b() / 2 - 4, 0, x + b() / 2 + 4, y + g + 12] }; };
const PLAN = new Map(), landPlan = (w, h0, wl, art) => KS.merk('lage' + wl.name + Math.round(w) + 'x' + Math.round(h0) + (art || ''), () => {      // bleibt auch über das Schließen gemerkt, solange Namen und Entdecktes gleich sind
  const ids = biotopOrte(wl).filter(id => SP.besucht[id] || KARTEN_ORTE[id][2] !== 'geheim'), name = [wl.name, w, h0, KS.U, art, ids.map(id => KS.name(id) + (SP.besucht[id] ? 1 : 0)), WELT.map(q => +kenntLand(q)), laender().length].join(); let P = PLAN.get(name); if (!P) { P = planen(w, h0, wl, art, ids); if (PLAN.size > 60) PLAN.clear(); PLAN.set(name, P); } return P; });
function planen(w, h0, wl, art, ids) {
  const P = ids.map(id => KARTEN_ORTE[id]), enden = (i) => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], [x0, x1] = enden(0), [y0, y1] = enden(1), N = nachbarn(wl);
  const SPERR = art === 'frei' ? [[0, 0, 104, 50], [...namenLage(w, wl).sperr]] : []; let h = h0, gut = null;      // unter dem Knopf „Welt“ und dem Namen des Landes bleibt es frei
  for (let v = 0; v < 18; v++) {
    const eng = v > 0;                                 // erst etwas kleinere Kreise und Namen, dann mehr Höhe
    for (let saat = 0; saat < (gut && gut.rest < .5 ? 4 : 9); saat++) {
      const L = ids.map((id, i) => { const n = KS.name(id), stadt = ['dorf', 'stadt'].includes(KARTEN_ORTE[id][2]), g = eng ? 13 : 14, r = eng ? stadt ? 26 : 22 : stadt ? 29 : 24, b = (B(n, g) + 19) / 2; return { id, n, stadt, r, g, zx: 50 + (P[i][0] - x0) / Math.max(1, x1 - x0) * (w - 100), zy: 44 + (P[i][1] - y0) / Math.max(1, y1 - y0) * (h - 102), T: [[-r - 8, -r - 9, r + 13, r + 4], [-b, r + 4, b, r + g + 15]] }; });
      for (const [p, q] of N) { const a = L.find(l => l.id === p); if (!a) continue; const s = seiteVon(wl, q), b = B(q.name, 14) + 34, x = s > 0 ? w - b / 2 - 4 : b / 2 + 4; L.push({ schild: q, n: q.name, s, fest: true, x, zx: x, zy: Math.max(26, Math.min(h - 30, a.zy + (landBildDaten(q).h[1] > landBildDaten(wl).h[1] ? 34 : -34))), T: [[-b / 2 - 2, -Math.max(17, 22 / KS.U), b / 2 + 2, Math.max(18, 22 / KS.U)]], b, an: p }); }
      L.forEach((l, i) => l.nr = i); const rest = rueckeAuseinander(L, w, h, SPERR, saat), da = (id) => L.find(l => l.id === id), R = []; let preis = rest > .5 ? 1000 + rest : 0;
      for (const [a, b] of KARTEN_WEGE) if (da(a) && da(b)) R.push({ a, b, von: da(a), nach: da(b), k: SP.besucht[a] && SP.besucht[b] }); for (const l of L) if (l.schild) R.push({ a: l.an, b: '', zu: l.schild, von: da(l.an), nach: l, k: kenntLand(l.schild) });
      if (gut && preis >= gut.preis) continue; for (const r of R) { const [p, n] = kurve(r.von, r.nach, L, w, h); r.p = p; preis += n * 2; } for (const l of L) preis += Math.hypot(l.x - l.zx, l.y - l.zy) * .12; if (!gut || preis < gut.preis) gut = { w, h, L, R, preis, rest }; }
    if (gut.rest < .5) break; if (!v) { gut = null; continue; } const dicht = gut.L.reduce((n, l) => n + l.T.reduce((m, t) => m + (t[2] - t[0] + 2) * (t[3] - t[1] + 2), 0), 0) / (w * h); h = Math.round(h * Math.max(1.09, dicht / .62)); gut = null;
  } return gut; }
KS.landOrte = (w, h, wl, art) => landPlan(w, h, wl, art).L;
function landBild(P, wl) {
  const { w, h, L, R } = P;
  return KS.bildMerk('land' + wl.name + Math.round(w) + 'x' + Math.round(h) + 'b' + mass() + L.map(l => Math.round(l.x) + ',' + Math.round(l.y) + (l.id ? SP.besucht[l.id] ? 'x' : '' : kenntLand(l.schild) ? 'x' : '')).join(), () => {
    const u = mass(), c = leinen(w * u, h * u), x = c.getContext('2d'), W = c.width, H = c.height, im = x.createImageData(W, H), d = im.data, E = landBildDaten(wl), G = grund(E.g), N = E.nass && grund(E.nass), F0 = UFER[E.ufer || E.nass] || UFER.wasser, OL = L.filter(l => l.id), kueste = E.g === 'kueste';
    const BP = E.beete ? OL.map(l => ({ x: l.x, y: l.y + 8, e: Object.assign({}, E, { dazu: '' }, E.beete[l.id]) })) : null, eng = Math.max(.7, Math.min(1, Math.sqrt(w * h / 3.4e5))), BE = BP && beetFeld(w, h, BP, 30 * eng, 1.1 * eng), BN = BP && BP.map(q => q.e.nass && grund(q.e.nass)), BU = BP && BP.map(q => UFER[q.e.ufer || q.e.nass] || UFER.wasser);      // Beete: Boden, Wasser und Ufer je Ort
    // Entfernung zum nächsten Weg und zum nächsten Kasten (Bild, Name, Schild): dort bleibt es trocken, und dort steht kein Baum
    const WEG = netz(w, h, () => 60), a = WEG.a, bb = WEG.b, weit = 9; for (const r of R) for (let q = 0; q < r.p.length; q++) { const [px, py] = r.p[q], i = Math.round(px / NETZ), j = Math.round(py / NETZ); for (let v = Math.max(0, j - weit); v <= Math.min(bb - 1, j + weit); v++) for (let z = Math.max(0, i - weit); z <= Math.min(a - 1, i + weit); z++) { const e = Math.hypot(z * NETZ - px, v * NETZ - py), p = v * a + z; if (e < WEG[p]) WEG[p] = e; } }
    const KASTEN = netz(w, h, (px, py) => { let m = 60; for (const l of L) for (const t of l.T) { const ex = Math.max(0, l.x + t[0] - px, px - l.x - t[2]), ey = Math.max(0, l.y + t[1] - py, py - l.y - t[3]); if (ex < m && ey < m) m = Math.min(m, Math.hypot(ex, ey)); } return m; });
    const seeAb = (px, py) => { if (!BE) return E.see || .6; BE.schau(px, py); let s = 0; for (let z = 0; z < BE.n; z++) s += (BP[BE.i[z]].e.see || .6) * BE.g[z]; return s; };      // an der Grenze zweier Beete bleibt es trocken, damit kein See die Farbe wechselt
    const see = !N ? netz(w, h, () => -40) : uferAus(glaette(netz(w, h, (px, py, p) => {
      const wo = rausch2(px, py, 27, 37) * 1.5 + .3, frei = Math.min(WEG[p] * wo / (kueste ? 20 : 26), KASTEN[p] * wo / 17), t = Math.max(0, 1 - frei) * 3.2;
      const v = rausch2(px, py, 70, 33) * .62 + rausch2(px, py, 24, 34) * .38; return (kueste ? (px / w - .5) * 2.6 + (py / h - .5) * .9 + (rausch2(px, py, 64, 9) - .5) * 3.4 + (rausch2(px, py, 24, 10) - .5) * .7 : (v - seeAb(px, py)) * 7) - t - (BE ? Math.max(0, 1 - BE.rand / 34) * 2.6 : 0); }), kueste ? 90 : 34));
    const zu = netz(w, h, (px, py) => { const p = px + welle2(px, py, 61) * 1.4, q = py + welle2(px, py, 62) * 1.4; let da = 1e4, weg = 1e4; for (const l of OL) { const e = Math.hypot(p - l.x, q - l.y); if (SP.besucht[l.id]) da = Math.min(da, e); else weg = Math.min(weg, e); } return weg - da; });
    const licht = netz(w, h, (px, py) => .9 + (rausch2(px, py, 48, 90) - .5) * .3), hang = E.dazu === 'stufen' ? netz(w, h, (px, py) => rausch2(px, py, 95, 55) * 4.6 + rausch2(px, py, 30, 56) * .5) : null;
    const SZ = new Float32Array(W), ZZ = new Float32Array(W), LZ = new Float32Array(W), HZ = new Float32Array(W), Ha = new Float32Array(W), TON = kueste ? 1.02 : 1;
    for (let y = 0; y < H; y++) {
      zeileAus(see, y, u, SZ); zeileAus(zu, y, u, ZZ); zeileAus(licht, y, u, LZ); if (hang) { zeileAus(hang, y, u, HZ); zeileAus(hang, y + 2 * u, u, Ha); }
      for (let xx = 0; xx < W; xx++) {
        const i = (y * W + xx) * 4; if (rahmenPapier(d, i, xx, y, W, H, u)) continue; const s = SZ[xx], nass = s > 0; let Q = nass ? N : G, F = F0; if (BE) { const e = BE.schau(xx / u, y / u).i[0]; F = BU[e]; if (nass) Q = BN[e]; } const p = ((y % Q.h) * Q.w + xx % Q.w) * 4, fb = F.flach[3], lb = F.land[3], ls = F.land[4]; let r = Q.a[p], g = Q.a[p + 1], b = Q.a[p + 2]; if (BE && !nass) { const M = beetFarbe(BE, xx, y); r = M[0]; g = M[1]; b = M[2]; }
        if (nass) { if (s < 1.7) { r = F.saum[0]; g = F.saum[1]; b = F.saum[2]; } else if (s < fb * 2) { const t = s < fb ? .62 : .26; r += (F.flach[0] - r) * t; g += (F.flach[1] - g) * t; b += (F.flach[2] - b) * t; } }
        else {
          const t = LZ[xx] * TON; r *= t; g *= t; b *= t; if (hang) { const o = HZ[xx], n = Math.floor(o); if (n !== Math.floor(Ha[xx]) || Math.abs(Ha[xx] - n) < 0) { const v = Ha[xx] > o ? 1.24 : .66; r *= v; g *= v; b *= v; } }      // Stufen im Hang: oben Licht, unten Schatten
          if (s > -1.3) { r = F.kante[0]; g = F.kante[1]; b = F.kante[2]; } else if (s > -lb) { const v = ls * (1 + s / lb) * (s > -lb * .55 ? 1 : .8); r += (F.land[0] - r) * v; g += (F.land[1] - g) * v; b += (F.land[2] - b) * v; } }
        const q = ZZ[xx]; if (q < 0) { const l = Math.min(255, hellVon(r, g, b)), v = Math.min(1, -q / 5); r += (BLASS[0][l] - r) * v; g += (BLASS[1][l] - g) * v; b += (BLASS[2][l] - b) * v; }
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; } } x.putImageData(im, 0, 0);
    // Wege: heller Sand mit dunklem Rand, unbekannte nur gepunktet
    x.lineCap = 'round'; x.lineJoin = 'round'; const zieh = (r, b, f) => { x.strokeStyle = f; x.lineWidth = b * u; x.beginPath(); r.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] * u, p[1] * u)); x.stroke(); }, hell = E.weg || ['#6a4a26', '#e4c890', '#f4e0b0'];
    for (const [b, f] of [[12, hell[0]], [9.5, hell[1]], [4.5, hell[2]]]) for (const r of R) if (r.k) zieh(r, b, f); for (const r of R) if (!r.k) { x.setLineDash([1, 9 * u]); zieh(r, 4.5, '#7a5230'); x.setLineDash([]); }
    // Bäume, Steine, Korn, nur auf trockenem freiem Boden
    const T = [], fein = BE ? eng : 1, sx = 21 * fein, sy = 16 * fein, streu = (n, s, fn) => { for (let i = 0; i < n; i++) { const px = 24 + hashI(i, s, 21) * (w - 48), py = 24 + hashI(i, s, 22) * (h - 48); if (wert(zu, px, py) > 10) fn(px, py, i); } };
    for (let j = 1; j * sy < h + 4; j++) for (let i = 0; i * sx < w + 10; i++) { const px = (i + (j % 2) * .5) * sx + (hashI(i, j, 13) - .5) * 10, py = j * sy + (hashI(i, j, 14) - .5) * 8; if (px < 24 || px > w - 24 || py < 46 || py > h - 14) continue; const nass = wert(see, px, py); let B = E.b; if (BE) { const q = BP[beetArt(BE.schau(px, py), hashI(i, j, 18))].e; B = nass > 5 ? BP[BE.i[0]].e.drin : q.b; if (!B || hashI(i, j, 19) > (nass > 5 ? .34 : .86)) continue; } if (nass > -2 && !(BE && nass > 5)) continue; const k = B[Math.floor(hashI(i, j, 16) * B.length)], th = 40 * fein * gross(k) * (.85 + hashI(i, j, 17) * .3); if (wert(KASTEN, px, py) < 5 || wert(KASTEN, px, py - th * .55) < 7 || wert(KASTEN, px, py - th) < 2 || wert(WEG, px, py) < 10 || wert(WEG, px, py - th * .5) < 9) continue; T.push({ k, x: px, y: py, h: th, blass: wert(zu, px, py) < 0 }); }
    const viel = w * h / 1e4, mehr = BE ? 1.6 : 1;                          // Stimmung des Landes, nur wo man schon war
    const hat = (d) => E.dazu === d || (BP && BP.some(q => q.e.dazu === d)), hier = (d, px, py) => !BE || (BE.schau(px, py).i[0] >= 0 && BP[BE.i[0]].e.dazu === d && BE.rand > 14);
    if (hat('glimmen')) { x.globalCompositeOperation = 'lighter'; streu(viel * 1.6 * mehr, 1, (px, py, i) => hier('glimmen', px, py) && hauch(x, px * u, py * u, (30 + hashI(i, 1, 23) * 34) * u, ['rgba(40,150,150,.42', 'rgba(130,60,190,.42', 'rgba(50,90,200,.42'][i % 3])); x.globalCompositeOperation = 'source-over'; }
    if (hat('blau')) { x.globalCompositeOperation = 'multiply'; streu(viel * 3, 1, (px, py, i) => hauch(x, px * u, py * u, (40 + hashI(i, 1, 23) * 50) * u, 'rgba(70,140,220,.16')); x.globalCompositeOperation = 'source-over'; streu(viel * 3, 4, (px, py, i) => { const r = (1.6 + hashI(i, 4, 23) * 3.4) * u; x.globalAlpha = .75; x.strokeStyle = '#eafcff'; x.lineWidth = u; x.beginPath(); x.arc(px * u, py * u, r, 0, 7); x.stroke(); x.globalAlpha = 1; }); }      // Unterblau: Wasser über allem, und Blasen
    if (hat('glut')) { x.globalCompositeOperation = 'lighter'; streu(viel * 2.2 * mehr, 2, (px, py, i) => { if (hier('glut', px, py) && wert(see, px, py) > -26) hauch(x, px * u, py * u, (26 + hashI(i, 2, 23) * 24) * u, 'rgba(170,56,10,.4'); }); x.globalCompositeOperation = 'source-over'; }
    stempel(c, einmal(T), u);
    if (E.dazu === 'nebel') streu(viel * 1.2, 3, (px, py, i) => hauch(x, px * u, py * u, (60 + hashI(i, 3, 23) * 60) * u, 'rgba(206,228,222,.25', .32));
    for (const d of ['glut', 'glimmen']) if (hat(d)) streu(viel * 5 * mehr, 4, (px, py, i) => { if (!hier(d, px, py)) return; const f = d === 'glut' ? ['#ffb04a', '#ff7a2c'][i % 2] : ['#b8fff0', '#e0b8ff', '#b8dcff'][i % 3], g = (1 + hashI(i, 4, 23)) * u; x.globalAlpha = .8; x.fillStyle = f; x.beginPath(); x.arc(px * u, py * u, g * .7, 0, 7); x.fill(); x.globalAlpha = 1; });
    return c; });
}

// ---------- Orte, Nadeln, Wege ----------
function medaille(id, x, y, r, stadt, an) {
  const da = SP.besucht[id], geh = KARTEN_ORTE[id][2] === 'geheim'; if (an) { rund(x, y, r + 9, 'rgba(255,240,170,.45)'); rund(x, y, r + 6, '#fff8dc'); } rund(x + 1, y + 3, r + 3.5, 'rgba(20,10,4,.4)'); rund(x, y, r + 3.5, '#3a1e10'); rund(x, y, r + 2.5, !da ? '#a88454' : geh ? '#a88ae0' : stadt ? '#f4c04a' : '#9a6a3a'); if (stadt && da) rund(x, y - .6, r + .9, '#fff0b0'); rund(x, y, r, '#3a1e10'); X.save(); X.beginPath(); X.arc(x, y, r - 1, 0, 7); X.clip();
  if (!da || !ortMalen(id, 30, 0, 180, 180, x - r, y - r, r * 2, r * 2)) { X.imageSmoothingEnabled = true; X.drawImage(pergament(80, 80, 9), 8, 8, 64, 64, x - r, y - r, r * 2, r * 2); } X.restore(); if (!da) S(x, y + 9, '?', { a: 'center', g: 26, c: '#8a5a30', fett: true }); }
// Bild eines Orts im Goldrahmen, für den Ortszettel und „Dein Ziel“. id darf fehlen
KS.ortsBild = (id, x, y, w, h) => {
  re(x, y, w, h, '#3a1e10'); re(x + 1, y + 1, w - 2, h - 2, '#ffe49a'); re(x + 2, y + 2, w - 4, h - 4, '#b07a30'); re(x + 3, y + 3, w - 6, h - 6, '#3a1e10'); const a = x + 4, c = y + 4, m = w - 8, n = h - 8, f = Math.max(m / 240, n / 180), sw = m / f, sh = n / f;
  if (id && SP.besucht[id] && ortMalen(id, (240 - sw) / 2, (180 - sh) / 2, sw, sh, a, c, m, n)) return; X.imageSmoothingEnabled = false; X.drawImage(pergament(Math.round(m), Math.round(n), 9), a, c, m, n); if (!id || !SP.besucht[id]) S(x + w / 2, y + h / 2 + 10, '?', { a: 'center', g: 32, c: '#b08a5c', fett: true });
};
// Wer die Aufgabe gegeben hat (oder sie zurückhaben will), als Aussehen aus LOOK
const auftraggeber = (e) => { const q = e.q, g = e.da && q.an ? q.an : q.geber, f = (n) => n && KARTEN[n[0]] && (KARTEN[n[0]].figuren || []).find(p => p.id === n[1]); return (f(g) || f(q.geber) || {}).look; };
// Was an einem Ort zu tun ist: ein oder zwei Gesichter, bei mehr ein Zettel mit Zahl. Fertiges trägt den grünen Haken
function aufgabenNadeln(x, y, r, T) {
  if (T.length > 2) { zettel(x + r - 1, y - r + 7, T.length, .95); if (T.some(e => e.da)) haken(x + r + 5, y - r + 21, 7); return; }
  T.map((e, i) => [e, x + (i ? r + 1 : r * .62), y + (i ? -r * .1 : -r * .88)]).reverse().forEach(([e, a, b]) => { gesicht(a, b, 10.5, auftraggeber(e), e.da ? '#58b04c' : '#f0c860'); if (e.da) haken(a + 8, b + 8, 6); });
}
const rotePunkte = (P, abstand, r) => { let s = 0; P.forEach((p, k) => { if (k) s += Math.hypot(p[0] - P[k - 1][0], p[1] - P[k - 1][1]); if (s >= abstand || !k) { s = 0; rund(p[0], p[1], r, '#fff4dc'); rund(p[0], p[1], r * .7, '#d8402e'); } }); };
const pfad = () => KS.merk('pfad', () => { const r = SP.wegziel && KARTEN_ORTE[SP.wegziel] ? wegNach(SP.wegziel) : null; return r && !r.fehlt ? r.pfad : []; });      // der gemerkte Weg, Ort für Ort
// Der Teil des Wegs, der durch dieses Land führt: Linien aus Punkten. Wo auf der Karte keine Linie ist (Boot, Abkürzung), geht es gerade zum Schild oder zum Rand
function wegHier(P, wl) {
  const W0 = pfad(), D = [], da = (id) => P.L.find(l => l.id === id); for (let i = 1; i < W0.length; i++) {
    const a = W0[i - 1], b = W0[i], von = da(a), nach = da(b); if (!von && !nach) continue; if (von && nach) { const r = P.R.find(q => (q.a === a && q.b === b) || (q.b === a && q.a === b)); D.push(r ? r.a === a ? r.p : r.p.slice().reverse() : kurve(von, nach, P.L, P.w, P.h)[0]); continue; }
    const hier = von || nach, land = biotopVon(von ? b : a), r = P.R.find(q => q.a === hier.id && q.zu === land), s = P.L.find(l => l.schild === land), x = seiteVon(wl, land) > 0 ? P.w - 12 : 12, p = r ? r.p : s ? kurve(hier, s, P.L, P.w, P.h)[0] : bogenLinie(hier, { x, y: hier.y - 20 }, 0); D.push(von ? p : p.slice().reverse()); } return D; }

// ---------- Das Feld „karte“ ----------
const landschaft = (w, h, fn) => { if (!KS.geladen) return KS.papier(0, 0, w, h, 41); const b = fn(); X.imageSmoothingEnabled = b.width !== Math.round(w * KS.PX * KS.U); X.drawImage(b, 0, 0, w, h); };
function maleWelt(P) {
  const { w, h, O, g } = P; landschaft(w, h, () => weltBild(P)); const Q = KS.offene(), zi = KS.ziel(), hier = biotopVon(ortHier()), W0 = pfad(), auf = (id) => O.find(o => o.q === biotopVon(id));
  for (const o of O) if (!o.k) S(o.x, o.y + 6 * g, '?', { a: 'center', g: 38 * g, c: '#8a5a30', rand: '#f6e8c4', fett: true });
  for (let i = 1; i < W0.length; i++) { const a = auf(W0[i - 1]), b = auf(W0[i]); if (a !== b) rotePunkte(bogenLinie({ x: a.x, y: a.y + 4 }, { x: b.x, y: b.y + 4 }, a.x < b.x ? -.1 : .1).slice(1, -1), 10, 3.4); }
  for (const o of O) { const da = zi && zi.ort && biotopVon(zi.ort) === o.q; band(o.x, o.y + 22 * g, o.q.name, { g: o.gz, fett: o.k, c: o.k ? F_TINTE : '#8a6a48', f: da ? '#ffe9a0' : o.k ? '#fbf0d0' : '#efe0bc', rand: da ? '#b0701c' : '#6a4426' }); }
  for (const o of O) {
    const wl = o.q, px = o.x, py = o.y, t = Q.filter(q => q.ort && biotopVon(q.ort) === wl), T = o.T[0], N = o.T[1]; if (zi && zi.ort && biotopVon(zi.ort) === wl) stern(px - 36 * g, py - 30 * g, 34 * g); if (t.length) { zettel(px + 42 * g, py - 32 * g, t.length, 1.1 * g); if (t.some(e => e.da)) haken(px + 48 * g, py - 16 * g, 7 * g); } if (wl === hier) { const k = o.l.kopf || [42, 6]; gesicht(px + k[0] * g, py + k[1] * g, 12.5 * g); }
    KS.tippe(px + Math.min(T[0], N[0]), py + T[1], Math.max(T[2], N[2]) - Math.min(T[0], N[0]), N[3] - T[1], () => KS.oeffneLand(wl), { id: 'land:' + wl.name, mitte: [px, py - 2] });
  }
}
function maleLand(P, wl) {
  const { w, h, L } = P; landschaft(w, h, () => landBild(P, wl)); const Q = KS.offene(), zi = KS.ziel(), hier = ortHier(), wahl = KS.wahlOrt(), O = L.filter(l => l.id); for (const p of wegHier(P, wl)) rotePunkte(p, 10, 4);
  for (const l of L) if (l.schild) { const a = l.x - l.b / 2, b = l.y - 15; tafel(a, b, l.b, 30, false, 6); pfeil(l.s > 0 ? a + l.b - 9 : a + 9, b + 15, l.s); S(l.s > 0 ? a + 9 : a + 24, b + 20, l.n, { g: 14, c: kenntLand(l.schild) ? '#fff0cc' : '#c0a078', schatten: DUNKEL }); const hoch = Math.max(32, 44 / KS.U); KS.tippe(a, l.y - hoch / 2, l.b, hoch, () => KS.oeffneLand(l.schild), { id: 'schild:' + l.n }); }
  for (const l of O) medaille(l.id, l.x, l.y, l.r, l.stadt, wahl === l.id);
  for (const l of O) { const an = wahl === l.id; band(l.x, l.y + l.r + 5, l.n, { g: l.g, fett: an || l.stadt, f: an ? '#ffe9a0' : SP.besucht[l.id] ? '#fbf0d0' : '#efe0bc', c: SP.besucht[l.id] || l.n !== '? ? ?' ? F_TINTE : '#8a6a48', rand: an ? '#b0701c' : '#6a4426' }); }
  for (const l of O) {
    const T = Q.filter(q => q.ort === l.id), tu = () => KS.waehleOrt(l.id), n = l.T[1]; if (T.length) aufgabenNadeln(l.x, l.y, l.r, T); if (zi && zi.ort === l.id) stern(l.x - l.r + 4, l.y - l.r + 5, 28); if (l.id === hier) gesicht(l.x + (T.length === 2 ? -l.r - 1 : l.r + 1), l.y + l.r - 7, 11);
    KS.tippe(l.x + n[0], l.y + n[1], n[2] - n[0], n[3] - n[1], tu, { id: 'name:' + l.id, stumm: true }); KS.tippe(l.x - l.r - 8, l.y - l.r - 9, l.r * 2 + 21, l.r * 2 + 13, tu, { id: 'ort:' + l.id, beiFokus: tu }); }
}
// Nach dem Öffnen und bei jeder Wahl wird der gewählte Ort ins Bild geholt, falls sich die Karte schieben lässt
let holen = false; for (const n of ['auf', 'land', 'ort', 'groesse']) KS.bei(n, () => { holen = true; });
const holeInsBild = (l, frei) => { holen = false; const x0 = Math.min(...l.T.map(t => t[0])), x1 = Math.max(...l.T.map(t => t[2])), y0 = l.T[0][1] - (frei ? 44 : 0), y1 = l.T[1][3]; KS.zeige('karte', l.x + x0, l.y + y0, x1 - x0, y1 - y0); };
KS.feld('karte', {
  male(w, h, art) {
    const wl = Z.land, P = wl ? landPlan(w, h, wl, art) : weltPlan(w, h); KS.inhalt(P.w, P.h); if (wl) maleLand(P, wl); else maleWelt(P);
    if (holen && P.h > h + 1) { const id = KS.wahlOrt(), l = wl ? P.L.find(q => q.id === id) : P.O.find(o => id && o.q === biotopVon(id)); if (l) holeInsBild(l, wl && art === 'frei'); } holen = false;
  },
  fest(w, h, art) { if (art !== 'frei' || !Z.land) return; KS.knopfWelt(8, 4, 44); const n = namenLage(w, Z.land); band(n.x, n.y, Z.land.name, { g: n.g, fett: true }); },
});
Object.assign(KS, { LAND, landBildDaten, landPlan, weltPlan, namenLage });
}
