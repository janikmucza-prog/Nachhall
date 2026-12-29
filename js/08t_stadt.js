'use strict';
// ===================================================================
// NACHHALL  -  Mittendrin, gemalt: Häuser, Marktstände, Laternen, Korallenrand, Kette, Fischschwarm und die Spuren der Bewohner sind Bilder, Boden, Wegweiser, Leinen und Stege zeichnet das Spiel
//
// Raster, Türen, Leute, Funde, Schilder und Aufgaben stehen unverändert in js/05m_stadt.js und js/08q_stadt.js. Fehlt der Bogen, gilt die gezeichnete Stadt aus js/08q_stadt.js.
//
// STADTLAND hat dieselbe Form wie eine Landschaft in LANDBILD (js/08t_land.js) und wie UBLAND (js/08t_unterblau.js): name, stand, teile, zustand (fern, laedt, da, fehlt), lade, vorab, bereit, wartet.
//   Bogen und Verzeichnis schreibt tools/stadtbogen.py, auch licht: [x, y, Radius] der Fenster und Lampen je Bild, am gemalten Bild gemessen.
//   Geladen wird, sobald man in Unterblau oder an einem Abstieg ist, der in die Stadt führt (nah). Die Tauchszene ist die Reserve: Der Wechsel wartet hinter der Abblende höchstens warten Millisekunden.
//   k.stadtGemalt wird beim Betreten festgelegt und gilt, bis man die Karte verlässt. So springt nie etwas um, während man hinsieht.
//
// WO WAS STEHT: HAUS (Reihenfolge wie k.haeuser), SPUREN (Kleinteile), WUCHSORT (was auf den besetzten Feldern wächst). Maße in Feldern: x Mitte, y Unterkante.
//   Eine Spur steht nur auf Feldern, die im Raster schon zu sind, oder höchstens zehn Punkte vor einer Hauswand. STADTLAND.pruefe() meldet jede, die einen Weg, eine Tür, ein Schild oder einen Fund verdeckt (tools/schnelltest.py, Abschnitt UM).
// ===================================================================
const STADTLAND = {
  name: 'mittendrin', zustand: 'fern', warten: 2500, karten: ['ub_stadt'], nah: ['klippenweg', 'versunken'],
  // BOGEN ANFANG (schreibt tools/stadtbogen.py)
  stand: '38755c9d',
  teile: {'grosse_glocke':[0,0,288,363],'glockenhalle':[290,0,256,232],'glocke':[548,0,148,204],'kramladen':[698,0,180,200],'truhe':[0,365,212,200],'helm_patina':[214,365,180,195],'boje':[396,365,116,190],'tang1_g':[514,365,54,190],'schnecke_gross':[570,365,212,185],'helm_kupfer':[784,365,148,184],'boot':[0,567,212,180],'rasthaus':[214,567,212,178],'amphore_tuerkis':[428,567,177,168],'kajuete_rot':[607,567,174,168],'kajuete_tuerkis':[783,567,175,168],'muschel_rosa':[0,749,148,167],'seeigel':[150,749,148,162],'amphore_ton':[300,749,148,159],'muschel_senf':[450,749,180,159],'buddel_gruen':[632,749,148,153],'kette':[782,749,21,150],'buddel_blau':[805,749,148,149],'tang2_g':[955,749,51,140],'schnecke_blau':[0,918,148,136],'schnecke_tuerkis':[150,918,148,130],'tang1_m':[300,918,35,120],'brunnen':[337,918,62,92],'kor_becher_blau_g':[401,918,94,92],'kor_becher_tuerkis_g':[497,918,94,92],'kor_finger_blau_g':[593,918,80,92],'kor_geweih_lila_g':[675,918,89,92],'kor_geweih_orange_g':[766,918,89,92],'kor_geweih_rosa_g':[857,918,89,92],'kor_kissen_lila_g':[0,1056,96,92],'tang2_m':[98,1056,34,90],'kor_orgel_lila_g':[134,1056,96,88],'stand_a':[232,1056,84,88],'stand_b':[318,1056,77,88],'kor_faecher_lila_g':[397,1056,96,86],'kor_faecher_rosa_g':[495,1056,96,86],'tang3_g':[593,1056,68,84],'stand_c':[663,1056,84,82],'kor_hirn_rosa_g':[749,1056,96,78],'kor_hirn_tuerkis_g':[847,1056,96,78],'s_leiter':[945,1056,22,75],'kor_tisch_rosa_g':[0,1150,96,66],'kor_tisch_tuerkis_g':[98,1150,96,66],'s_denkmal':[196,1150,38,65],'laterne':[236,1150,27,64],'s_waesche':[265,1150,125,64],'s_muetzen':[392,1150,31,62],'kor_anemone_orange_m':[425,1150,62,60],'kor_anemone_rosa_m':[489,1150,62,60],'kor_anemone_tuerkis_m':[553,1150,62,60],'kor_becher_blau_m':[617,1150,61,60],'kor_becher_tuerkis_m':[680,1150,61,60],'kor_finger_blau_m':[743,1150,52,60],'kor_geweih_lila_m':[797,1150,58,60],'kor_geweih_orange_m':[857,1150,58,60],'kor_geweih_rosa_m':[917,1150,58,60],'kor_kissen_gelb_m':[0,1218,63,60],'kor_kissen_lila_m':[65,1218,63,60],'tang3_m':[130,1218,49,60],'kor_orgel_lila_m':[181,1218,64,59],'s_fernrohr':[247,1218,37,59],'kor_faecher_lila_m':[286,1218,64,58],'kor_faecher_rosa_m':[352,1218,64,58],'s_briefkasten':[418,1218,36,56],'s_haken':[456,1218,25,56],'s_topf':[483,1218,49,56],'s_netz':[534,1218,64,55],'s_beet2':[600,1218,64,54],'s_faesser':[666,1218,78,53],'kor_hirn_rosa_m':[746,1218,64,52],'kor_hirn_tuerkis_m':[812,1218,64,52],'s_beet':[878,1218,101,51],'s_kuebel':[981,1218,34,50],'s_post':[0,1280,64,48],'s_stuhl':[66,1280,29,48],'s_tafel':[97,1280,37,48],'s_wecker':[136,1280,33,48],'s_boot':[171,1280,84,46],'s_tisch':[257,1280,64,45],'s_ware':[323,1280,48,45],'kor_tisch_rosa_m':[373,1280,64,44],'kor_tisch_tuerkis_m':[439,1280,64,44],'bank':[505,1280,64,42],'s_fahrrad':[571,1280,76,42],'s_noten':[649,1280,36,42],'s_putzzeug':[687,1280,36,42],'s_stuehle':[725,1280,70,42],'s_kuchen':[797,1280,37,39],'s_seife':[836,1280,42,39],'s_seil':[880,1280,73,39],'s_kisten':[955,1280,59,38],'s_spielzeug':[0,1330,59,34],'seegras_blau':[61,1330,38,34],'seegras_gruen':[101,1330,38,34],'s_oel':[141,1330,34,33],'kor_anemone_orange_k':[177,1330,33,32],'kor_anemone_rosa_k':[212,1330,33,32],'kor_becher_blau_k':[247,1330,33,32],'kor_becher_tuerkis_k':[282,1330,33,32],'kor_finger_blau_k':[317,1330,28,32],'kor_geweih_lila_k':[347,1330,31,32],'kor_geweih_orange_k':[380,1330,31,32],'kor_geweih_rosa_k':[413,1330,31,32],'kor_kissen_gelb_k':[446,1330,33,32],'kor_kissen_lila_k':[481,1330,33,32],'kor_faecher_lila_k':[516,1330,34,31],'kor_faecher_rosa_k':[552,1330,34,31],'kor_orgel_lila_k':[588,1330,34,31],'kor_hirn_gruen_k':[624,1330,34,28],'kor_hirn_rosa_k':[660,1330,34,28],'kor_hirn_tuerkis_k':[696,1330,34,28],'fische':[732,1330,72,26],'s_giesskanne':[806,1330,39,25],'s_glocken':[847,1330,59,25],'kor_tisch_rosa_k':[908,1330,34,24],'kor_tisch_tuerkis_k':[944,1330,34,24],'s_schuhe':[0,1366,64,17],'s_stiefel':[66,1366,90,17]},
  licht: {'muschel_rosa':[[75,72,10],[30,136,8],[95,131,5],[66,130,4]],'glocke':[[69,102,8],[87,170,5],[112,166,4]],'amphore_ton':[[67,63,8],[108,124,7],[23,124,6],[53,125,6]],'helm_kupfer':[[72,79,18],[29,150,4]],'boje':[[57,25,10],[56,102,7],[23,158,7],[91,159,7],[57,156,6]],'buddel_gruen':[[52,41,16],[51,119,6],[116,124,6],[22,118,3]],'seeigel':[[26,123,10],[87,127,6]],'schnecke_blau':[[111,40,7],[110,92,10],[49,100,6]],'schnecke_tuerkis':[[36,37,7],[37,87,9],[93,93,5]],'kajuete_tuerkis':[[30,66,5],[57,66,5],[80,62,5],[21,127,5],[48,126,5],[137,127,7],[82,134,4]],'rasthaus':[[42,68,8],[107,56,7],[107,108,9],[139,113,8],[90,146,6],[62,145,5]],'helm_patina':[[76,84,15],[27,168,4],[144,167,4],[117,159,4],[86,159,3]],'glockenhalle':[[31,179,10],[221,180,10],[113,196,6],[77,178,6]],'grosse_glocke':[[137,154,15],[68,165,10],[209,164,9],[48,249,8],[229,249,8],[140,318,5],[182,311,3]],'boot':[[77,62,10],[128,63,9],[35,149,9],[153,150,7],[91,145,5],[117,144,3]],'muschel_senf':[[86,68,10],[23,132,9],[153,132,8],[88,126,5],[58,124,3]],'schnecke_gross':[[77,28,7],[164,53,6],[164,129,11],[84,152,5]],'buddel_blau':[[50,43,11],[24,115,9],[121,122,10],[54,116,6]],'amphore_tuerkis':[[88,66,8],[33,132,9],[60,132,7],[89,132,6],[142,132,9]],'kajuete_rot':[[31,62,8],[60,64,8],[79,65,8],[20,129,8],[49,129,9],[134,128,9],[86,135,5]],'kramladen':[[90,60,8],[82,100,10],[87,167,6],[43,168,10],[132,168,11]],'truhe':[[63,64,8],[146,65,8],[156,168,7],[89,165,5],[115,164,4]],'s_oel':[[27,16,3]],'laterne':[[13,34,4]]},
  // BOGEN ENDE
};
{
const { rausch2, klemm } = window.AR_PRUEFUNG.MALZEUG, { lies, abstand, korn } = UBMAL, WERK = MITTEN.werk, TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const neu = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const X = c.getContext('2d'); X.imageSmoothingEnabled = false; return [c, X]; };
const FERTIG = new Map(), gemerkt = (key, fn) => { let c = FERTIG.get(key); if (!c) FERTIG.set(key, c = fn()); return c; };

// ===================================================================
// LADEN UND ENTSCHEIDEN
// ===================================================================
const T = {}, da = () => STADTLAND.zustand === 'da';
STADTLAND.lade = () => {
  if (STADTLAND.zustand === 'da' || STADTLAND.zustand === 'laedt') return STADTLAND.fertig; STADTLAND.zustand = 'laedt';
  return STADTLAND.fertig = new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt')); i.src = 'grafik/land/mittendrin/teile.webp?' + STADTLAND.stand; })
    .then(i => { for (const n in STADTLAND.teile) { const [x, y, w, h] = STADTLAND.teile[n], [c, X] = neu(w, h); X.drawImage(i, x, y, w, h, 0, 0, w, h); T[n] = c; } STADTLAND.zustand = 'da'; return true; })
    .catch(() => { STADTLAND.zustand = 'fehlt'; return false; });
};
STADTLAND.bereit = () => STADTLAND.lade();           // für Prüfungen und Bilder
for (const L of [typeof LANDBILD !== 'undefined' && LANDBILD, typeof UBLAND !== 'undefined' && UBLAND]) if (L && L.bereit) { const alt = L.bereit; L.bereit = () => Promise.all([alt(), STADTLAND.lade()]); }
const dabei = (k) => !!k && KARTEN[k.id] === k && STADTLAND.karten.includes(k.id);
STADTLAND.vorab = (id) => { const k = KARTEN[id]; if (k && (k.region === 'unterblau' || STADTLAND.nah.includes(id)) && !da()) STADTLAND.lade(); };
function entscheide(k) { if (!dabei(k)) return; const soll = da(); if (k.stadtGemalt !== soll) { if (k.teile) bodenFrei(k); k.leuchten = null; k.stadtGemalt = soll; } }
let WARTET = null;
{ const alt = ladeKarte; ladeKarte = function (id, ...r) { STADTLAND.vorab(id); const k = KARTEN[id], wechsel = W && W.wechsel; WARTET = null; entscheide(k); const e = alt(id, ...r); if (dabei(k) && STADTLAND.zustand === 'laedt' && !(wechsel && wechsel.stadtGewartet)) WARTET = { k, bis: performance.now() + STADTLAND.warten }; return e; }; }
{ const alt = wechselSchritt; wechselSchritt = function () { const w = W.wechsel; if (w && w.phase === 'aus' && w.t <= 1 && !w.stadtGewartet && dabei(KARTEN[w.ziel])) { if (STADTLAND.zustand === 'fern') STADTLAND.lade(); if (STADTLAND.zustand === 'laedt') { w.stadtBis = w.stadtBis || performance.now() + STADTLAND.warten; if (performance.now() < w.stadtBis) { W.fade = 12; return; } w.stadtGewartet = true; } } return alt(); }; }
{ const alt = weltSchritt; weltSchritt = function () { if (WARTET) { if (W.karte === WARTET.k && STADTLAND.zustand === 'laedt' && performance.now() < WARTET.bis) return; if (W.karte === WARTET.k) { entscheide(WARTET.k); W.fade = 12; } WARTET = null; } return alt(); }; }
{ const alt = zeichneWelt; zeichneWelt = function () { if (!WARTET) return alt(); ctx.fillStyle = '#0a2440'; ctx.fillRect(0, 0, LW, LH); }; }
STADTLAND.wartet = () => !!WARTET;
document.addEventListener('DOMContentLoaded', () => { try { const s = laden(); if (s && s.karte) STADTLAND.vorab(s.karte); } catch (e) { } });

// ===================================================================
// WO WAS STEHT
// ===================================================================
const HAUS = ['muschel_rosa', 'glocke', 'amphore_ton', 'helm_kupfer', 'boje', 'buddel_gruen', 'seeigel', 'schnecke_blau', 'schnecke_tuerkis', 'kajuete_tuerkis', 'rasthaus', 'helm_patina', 'glockenhalle', 'grosse_glocke', 'boot', 'muschel_senf', 'schnecke_gross', 'buddel_blau', 'amphore_tuerkis', 'kajuete_rot', 'kramladen', 'truhe'];
const RUECK = { muschel_rosa: -4, buddel_gruen: 4, schnecke_blau: 5, schnecke_gross: 3, grosse_glocke: 3 };      // so viele Punkte neben der Mitte, damit die gemalte Tür auf ihrem Feld sitzt
const ROHR = [['kajuete_tuerkis', 122, 4, 2], ['kajuete_rot', 120, 4, 2], ['truhe', 169, 2, 1], ['helm_kupfer', 120, 4, 1], ['helm_patina', 149, 4, 1]];                    // hier kommt Luft heraus: Punkt im Bild und wie viel
// [Bild, x, y]. Erst die an den Häusern, dann die Gärten, Netze und Boote auf den Nischen im Riff
const SPUREN = [
  ['s_kisten', 6.95, 8.2], ['s_haken', 10.75, 8.2], ['s_stuehle', 17.1, 8.2], ['s_putzzeug', 21.5, 8.2], ['s_briefkasten', 27.35, 8.2], ['s_giesskanne', 30.4, 8.2], ['s_kuchen', 34.8, 8.2], ['s_schuhe', 38, 8.2], ['s_kuebel', 41.5, 8.2],
  ['s_fernrohr', 2.75, 15.2], ['s_muetzen', 12.6, 16.2], ['s_topf', 17.8, 16.2], ['s_tafel', 14.9, 16.2], ['s_tisch', 19.3, 16.2], ['s_glocken', 23.9, 20.2], ['s_stiefel', 37.45, 17.2], ['s_spielzeug', 33.95, 17.2], ['s_kuebel', 39.6, 17.2], ['s_kuebel', 43.4, 17.2],
  ['s_seife', 9.8, 26.2], ['s_leiter', 11.6, 26.1], ['s_oel', 6.6, 26.2], ['s_ware', 18.1, 25.2], ['s_faesser', 33.75, 26.2], ['s_ware', 37.1, 26.2], ['s_stuhl', 18.9, 31.2], ['s_post', 24, 31.2], ['s_noten', 28.7, 32.2], ['s_topf', 31.9, 32.2], ['s_seil', 37.2, 32.2],
  ['s_fahrrad', 42.65, 29.2], ['s_wecker', 46.1, 29.2], ['s_denkmal', 45.5, 21.95], ['s_kisten', 16, 10.9], ['s_ware', 35.5, 10.9], ['s_beet2', 48, 21.05], ['s_beet2', 31, 35],
  ['s_waesche', 20.9, 2.1], ['s_waesche', 35.5, 2.8], ['s_netz', 1.1, 22], ['s_beet', 1.9, 31.1], ['s_boot', 2.9, 32.8], ['s_beet', 6.2, 34.3], ['s_beet2', 9, 35.4], ['s_giesskanne', 10.3, 35.6], ['s_faesser', 17.7, 36.2], ['s_kisten', 13.2, 36.95], ['s_beet', 21.5, 37.1], ['s_netz', 33.9, 36.1], ['s_beet', 47.3, 33.6], ['s_boot', 46.2, 35],
];
// Was auf den besetzten Feldern wächst: die Pflanzenliste der Karte in gemalt. [Bilder klein, groß], ausgesucht nach Art und Farbe
const ALS = { faecher: ['faecher_rosa', 'faecher_lila'], orgel: ['orgel_lila', 'orgel_lila'], tisch: ['tisch_rosa', 'tisch_tuerkis'], geweih: ['geweih_rosa', 'geweih_orange'], hirn: ['hirn_rosa', 'hirn_tuerkis'], kissen: ['kissen_gelb', 'kissen_lila'], becher: ['becher_tuerkis', 'becher_blau'], anemone: ['anemone_rosa', 'anemone_orange'] }, KUEHL = ['lila', 'tuerkis', 'blau', 'orange'];

// ===================================================================
// FARBE UND TIEFE: um die Glocke warm, nach außen kühler und dunstiger
// ===================================================================
const MX = 26.5 * 32, MY = 18.4 * 32, weit = (x, y) => Math.hypot((x - MX) / 1.18, y - MY), fern = (r) => Math.pow(klemm((r - 300) / 620, 0, 1), 1.1) * 0.5;
const tauche = (n, a, F) => { const s = Math.round(a * 12); return !s ? T[n] : gemerkt('t' + n + s + F, () => { const c = T[n], [k, X] = neu(c.width, c.height); X.drawImage(c, 0, 0); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(' + F + ',' + s / 12 + ')'; X.fillRect(0, 0, c.width, c.height); return k; }); };
const DUNST = '40,66,150', RIFFDUNST = '48,80,176', hier = (n, x, y, mehr) => tauche(n, fern(weit(x, y)) + (mehr || 0), DUNST);
// Zeile für Zeile zur Seite: unten steht es fest, oben weht es. q in Punkten an der Spitze, breit ist der Platz daneben
const geneigt = (c, q, breit) => { const [n, X] = neu(c.width + breit * 2, c.height), h = c.height; for (let y = 0; y < h; y += 2) { const t = 1 - y / h; X.drawImage(c, 0, y, c.width, 2, breit + Math.round(q * t * t), y, c.width, 2); } return n; };
const weht = (key, c, q) => [0, 1, 2, 3].map(s => gemerkt('w' + key + s, () => geneigt(c, (s - 1.5) * q, 6)));
const regt = (D, fn) => Object.defineProperty(D, 'b', { enumerable: true, configurable: true, get: fn, set(v) { Object.defineProperty(this, 'b', { value: v, writable: true, configurable: true, enumerable: true }); } });

// ===================================================================
// BODEN: Sand, Pflaster und Riff in einem Durchgang. Verlauf des Pflasters wie in der gezeichneten Stadt, Farben wie im Entwurf
// ===================================================================
function boden(k) {
  const w = k.w * 32, h = k.h * 32, F = abstand(k, c => c === '#', 2), [c, X] = neu(w, h), im = X.createImageData(w, h), D = new Uint32Array(im.data.buffer), K70 = korn(64, 1), K30 = korn(32, 2), K9 = korn(8, 3), K4 = korn(4, 4), GX = 26.5 * 32, GY = 19.4 * 32, A = [0, 0, 0], st = WERK.stein; k.ubF = F; k.ubGras = null;
  // Pflasterfeld: grob gerechnet, dazwischen gemittelt
  const P = { w: k.w * 4, h: k.h * 4 }; P.v = new Float32Array(P.w * P.h); for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) { const x = (i + 0.5) / 4, y = (j + 0.5) / 4; let v = -99; for (const f of WERK.PFLASTER) v = Math.max(v, f(x, y)); v += (rausch2(i * 8, j * 8, 90, 4) - 0.5) * 40; for (const f of WERK.BEETE) v = Math.min(v, -f(x, y)); P.v[j * P.w + i] = klemm(v, -99, 999); }
  const IN = new Float32Array(1200), FE = new Float32Array(1200); for (let i = 0; i < 1200; i++) { IN[i] = klemm(1 - (i - 250) / 330, 0, 1); FE[i] = fern(i); }
  const NI = RECHTECK.filter(r => (k.z[Math.min(k.h - 1, Math.floor((r[3] - 3) / 32))] || [])[Math.floor((r[0] + r[2]) / 64)] === '#').map(r => [(r[0] + r[2]) / 2, r[3] - 15, (r[2] - r[0]) / 2 + 13, 27, r[0] - 26, r[2] + 26, r[3] - 58, r[3] + 26]);      // Gärten und Boote im Riff stehen auf einer kleinen Sandbucht
  for (let y = 0, i = 0; y < h; y++) { const NZ = NI.filter(q => y > q[6] && y < q[7]); for (let x = 0; x < w; x++, i++) {
    const o = (y & 255) << 8 | x & 255, a = K30[o], b = K9[o], wo = a * 13 + b * 4; let d = lies(F, x, y) + wo; if (d > 0) for (const q of NZ) if (x > q[4] && x < q[5]) { const s = (1 - Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3])) * 26 + wo; if (s > -3) d = Math.min(d, -s); } const ab = Math.sqrt(((x - MX) / 1.18) ** 2 + (y - MY) ** 2) | 0, n = IN[ab]; let r, g, bl, fe = FE[ab];
    if (d > 0) {                                     // Riff: tiefes Violettblau, das meiste davon überwachsen
      const e = lies(F, x, y + 24) + wo; let v = 0.92 + K70[o] * 0.5 + a * 0.4 + b * 0.24; if (e <= 0) v = 0.72 + d / (d - e) * 0.22 + b * 0.2; else if (e < 4) v += 0.24; r = 66 * v; g = 80 * v; bl = 156 * v;
    } else {
      const p = lies(P, x, y), sch = lies(F, x - 5, y - 13) + wo; let v = 1 + K70[o] * 0.12 + a * 0.05 + K4[o] * 0.035; const welle = Math.sin((y + a * 30 + Math.sin(x / 37) * 5) / 3.6); if (K70[((y + 130) & 255) << 8 | (x + 70) & 255] > 0) v += welle > 0.6 ? 0.03 : welle < -0.55 ? -0.028 : 0;
      r = 120 + 80 * n; g = 148 + 34 * n; bl = 210 - 56 * n; const kr = hashI(x >> 1, y >> 1, 14); if (kr > 0.996) v += 0.14; else if (kr < 0.003) v -= 0.14;
      const gg = p + a * 10 + b * 4; if (gg > -7 && gg < 0) v -= 0.1 * (1 + gg / 7);                                                     // der Rand des Pflasters liegt eine Spur tiefer
      if (gg >= 0) {
        const dx = x - GX, dy = (y - GY) * 1.32, q = Math.sqrt(dx * dx + dy * dy); let f, z, R = 114 + 90 * n, G = 138 + 32 * n, B = 198 - 74 * n, w2;
        if (q < 330) { const ring = q / 15, u = ring | 0, m = Math.max(8, Math.round(u * 4.5)), t = Math.atan2(dy, dx) / TAU * m + (u & 1) * 0.5, j = Math.floor(t), e = Math.abs(t - j - 0.5) * 2, s = Math.abs(ring - u - 0.5) * 2; f = Math.max(e, s); z = hashI(u, mod(j, m), 7); w2 = 0.87 + z * 0.22 + (s > 0.5 ? ((ring - u - 0.5) * dy < 0 ? 0.08 : -0.09) : 0); if (u === 21) { R = 200; G = 210; B = 228; w2 = 0.98 + z * 0.06; } else { const t = hashI(u, mod(j, m), 9); R = 206 + t * 18; G = 167 + t * 9; B = 116 - t * 8; } f = e > 0.88 || s > 0.8 ? 1 : 0; if (f) { R = u === 21 ? 152 : 158; G = u === 21 ? 154 : 119; B = u === 21 ? 178 : 88; w2 = 1; } }
        else if (x > 1130 && y > 1036) { const s = (y - 1036 + Math.sin(x / 40) * 4) / 17, u = Math.floor(s), e = s - u; f = 0; z = hashI(u, 2, 3); w2 = 1.08 - e * 0.22 - (e > 0.9 ? 0.26 : 0) + (e < 0.12 ? 0.14 : 0) + (mod(x + u * 23, 46) < 1.4 ? -0.16 : 0) - u * 0.02; }      // Treppe hinunter zum Graben
        else { st(x, y, 29, A); z = A[1]; f = A[2] < 0.07 ? 1 : 0; w2 = f ? 0.8 : 0.97 + (z - 0.5) * 0.14 + b * 0.06 + (A[2] < 0.2 ? A[0] * 0.42 + 0.03 : A[0] * 0.1); if (z > 0.6) { R += 7; B -= 9; } else if (z < 0.3) { R -= 6; B += 7; } }      // große Platten, die Kanten vom Licht angeschliffen
        if (!(gg < 10 && (f || (z * 7.3) % 1 > gg / 12))) { r = R; g = G; bl = B; v = w2 + K70[o] * 0.07 + K4[o] * 0.03; }
      }
      if (sch > -4) v -= 0.15 * Math.min(1, (sch + 4) / 11); if (d > -9) v -= 0.1 * (1 + d / 9); r *= v; g *= v; bl *= v;
    }
    fe *= 0.82; r += (36 - r) * fe; g += (74 - g) * fe; bl += (172 - bl) * fe; D[i] = 0xff000000 | (bl > 255 ? 255 : bl) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r);
  } }
  X.putImageData(im, 0, 0); return c;
}
// Weiches Licht und weiche Schatten auf den fertigen Boden. L: { schatten: [Bild, x, y] der Häuser, fuss: [x, y, rx, ry], licht: [x, y, r] }
function bodenLicht(c, L) {
  const X = c.getContext('2d'), f = gemerkt('fleck', () => { const [q, Y] = neu(64, 32), g = Y.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(26,30,88,0.58)'); g.addColorStop(0.55, 'rgba(26,30,88,0.34)'); g.addColorStop(1, 'rgba(26,30,88,0)'); Y.setTransform(1, 0, 0, 0.5, 0, 0); Y.fillStyle = g; Y.fillRect(0, 0, 64, 64); return q; });
  for (const [b, x, y] of L.schatten) { const [q, Y] = neu(b.width, b.height); Y.drawImage(b, 0, 0); Y.globalCompositeOperation = 'source-in'; Y.fillStyle = '#1e225c'; Y.fillRect(0, 0, q.width, q.height); const h = b.height * 0.3; X.save(); X.imageSmoothingEnabled = true; X.globalAlpha = 0.34; X.transform(1, 0, -0.8, 1, x, y); X.translate(h * 0.8 * 1, 0); X.drawImage(q, 0, -h + 4, b.width, h); X.restore(); }      // der Schatten des Hauses fällt nach rechts auf die Straße
  X.imageSmoothingEnabled = true; for (const [x, y, rx, ry] of L.fuss) X.drawImage(f, x - rx, y - ry, rx * 2, ry * 2);
  X.globalCompositeOperation = 'lighter'; const s = gemerkt('warm', () => { const [q, Y] = neu(128, 128), g = Y.createRadialGradient(64, 64, 1, 64, 64, 64); for (let i = 0; i <= 8; i++) { const t = i / 8, v = Math.exp(-((t * 2) ** 2)) - Math.exp(-4) * t; g.addColorStop(t, 'rgba(66,42,10,' + Math.max(0, v).toFixed(3) + ')'); } Y.fillStyle = g; Y.fillRect(0, 0, 128, 128); return q; }); for (const [x, y, r] of L.licht) X.drawImage(s, x - r * 1.24, y - r, r * 2.48, r * 2);
  const g = X.createRadialGradient(MX, 638, 30, MX, 638, 190); g.addColorStop(0, 'rgba(255,206,110,0.2)'); g.addColorStop(1, 'rgba(255,190,90,0)'); X.save(); X.translate(0, 638 * 0.62); X.scale(1, 0.38); X.fillStyle = g; X.fillRect(MX - 200, 440, 400, 400); X.restore(); X.globalCompositeOperation = 'source-over'; X.imageSmoothingEnabled = false;
}

// ===================================================================
// RIFF AM RAND: drei ruhige Farbfamilien in großen Flecken, nach außen blauer. Davor Tang, der nur Riff verdeckt
// ===================================================================
const FAMILIE = [['faecher_lila', 'orgel_lila', 'kissen_lila', 'geweih_lila'], ['becher_tuerkis', 'hirn_tuerkis', 'tisch_tuerkis', 'becher_blau', 'finger_blau'], ['tisch_rosa', 'hirn_rosa', 'geweih_rosa', 'faecher_rosa']], WEICH = /faecher|finger|geweih|becher/;
const RECHTECK = SPUREN.map(([n, x, y]) => { const [, , w, h] = STADTLAND.teile[n]; return [x * 32 - w / 2, y * 32 - h, x * 32 + w / 2, y * 32]; });
function riff(k, x, y, L) {
  const F = k.ubF;
  for (let i = 0; i < (y === k.h - 1 ? 6 : 4); i++) {      // in der letzten Reihe zwei mehr, deren Fuß schon unter dem Bildrand steht
    const px = x * 32 - 4 + (i & 1) * 16 + hashI(x, y, 40 + i) * 24, py = y * 32 + 8 + (i >> 1) * 14 + hashI(x, y, 44 + i) * 11, d = lies(F, px, Math.min(py - 4, k.h * 32 - 8)), tief = d / 32 + 0.6; if (d < 3 || (i > 1 && i < 4 && tief >= 3) || (i && i < 4 && tief >= 5)) continue;
    let raum = 0; while (raum < 130 && lies(F, px, py - raum) > 0) raum += 8; raum += 14 + hashI(x, y, 64 + i) * 14;
    const v = rausch2(px, py, 230, 21) * 0.86 + rausch2(px, py, 60, 22) * 0.14, fam = FAMILIE[((v < 0.5 ? 0 : v < 0.6 ? 1 : 2) + (hashI(x, y, 68 + i) < 0.13 ? 1 : 0)) % 3], q = hashI(x, y, 52 + i); let n = 'kor_' + (hashI(x, y, 56 + i) < 0.06 ? 'geweih_orange' : fam[q * fam.length | 0]) + '_', g = tief < 1.5 && hashI(x, y, 60 + i) < 0.5 ? 'k' : tief < 2.6 ? 'm' : 'g';
    // Zu hoch, oder ein Garten steht im Weg: dann eine Nummer kleiner, und wenn auch das nicht passt, gar nicht
    const w0 = (q) => T[n + q].width, h0 = (q) => T[n + q].height, passt = (q) => { const w = w0(q), a = px - w / 2; return h0(q) <= raum + (q === 'k' ? 6 : 0) && !RECHTECK.some(r => py > r[3] - 12 ? a < r[2] - 5 && a + w > r[0] + 5 && py - h0(q) < r[3] - 7 : a + w * 0.3 < r[2] && a + w * 0.7 > r[0] && py > r[1] + 14); };
    while (!passt(g) && g !== 'k') g = g === 'g' ? 'm' : 'k'; if (!passt(g)) continue; n += g; const w = T[n].width, h = T[n].height, X0 = Math.round(px - w / 2), Y0 = Math.round(py - h);
    const s = 1 - (1 - Math.min(0.62, 0.1 + 0.12 * tief)) * (1 - fern(weit(px, py)) * 0.8), b = tauche(n, s, RIFFDUNST), D = { x: X0, t: Y0, y: Math.round(py), extra: true };
    if (tief < 2.4 && WEICH.test(n)) { const B = weht(n + Math.round(s * 12), b, h > 50 ? 3 : 2); D.x -= 6; regt(D, () => B[UBMAL.wiege(x, y)]); } else D.b = b; L.push(D);
  }
  return true;
}
// Tang ganz vorn. Es wird der größte genommen, der keinem begehbaren Feld in die Quere kommt (samt dem Kopf, der dort hineinragt)
const VORN = ['tang1_g', 'tang2_g', 'tang1_m', 'tang2_m', 'tang3_g', 'tang3_m'];
function vordertang(k, L) {
  const offen = (x, y) => { const z = (k.z[y] || [])[x]; return z !== undefined && z !== '#'; }, ruhig = (x0, y0, x1, y1) => { for (let y = Math.floor(y0 / 32); y <= Math.floor((y1 + 26) / 32); y++) for (let x = Math.floor(x0 / 32); x <= Math.floor(x1 / 32); x++) if (offen(x, y) && y1 > y * 32 - 24 && y0 < y * 32 + 34) return false; return !RECHTECK.some(r => x0 < r[2] - 6 && x1 > r[0] + 6 && y0 < r[3] - 6 && y1 > r[1] + 6); };
  const setz = (x, y, i) => { for (let j = 0; j < VORN.length; j++) { const n = VORN[(j + (hashI(i, 4, 9) * 5 | 0)) % 6], w = T[n].width, h = T[n].height; if (!ruhig(x - w * 0.42, y - h + 4, x + w * 0.42, Math.min(y, k.h * 32))) continue; const s = 0.42 + hashI(i, 3, 9) * 0.2, B = weht(n + 'v' + Math.round(s * 12), tauche(n, s, '34,64,138'), 5), D = { x: Math.round(x - w / 2 - 6), t: Math.round(y - h), y: Math.round(y) + 500, extra: true }; regt(D, () => B[UBMAL.wiege(x / 32, y / 32)]); L.push(D); return; } };
  for (let i = 0; i < 24; i++) setz(20 + i * 71 + hashI(i, 1, 9) * 34, k.h * 32 + 6 + hashI(i, 2, 9) * 10, i); for (let i = 0; i < 9; i++) { setz(16 + hashI(i, 5, 9) * 26, 190 + i * 118 + hashI(i, 6, 9) * 40, i + 30); setz(k.w * 32 - 14 - hashI(i, 7, 9) * 30, 170 + i * 122 + hashI(i, 8, 9) * 40, i + 50); }
}

// ===================================================================
// DINGE
// ===================================================================
const hub = () => WERK.hub();
function dinge(k, stell, L) {
  const G = { schatten: [], fuss: [], licht: [] }, at = (x, y) => (k.z[y] || [])[x] || '#', KL = STADTLAND.licht; k.leuchten = null;
  const setz = (n, x, y, o) => { o = o || {}; const q = T[n], X0 = Math.round(x * 32 - q.width / 2), Y0 = Math.round(y * 32 - q.height), D = { x: X0, t: Y0, y: o.y === undefined ? Math.round(y * 32) : o.y, b: hier(n, x * 32, y * 32), extra: true }; if (KL[n] && KL[n].length) D.glut = KL[n].map(l => [X0 + l[0], Y0 + l[1], l[2]]); L.push(D); return D; };
  // Häuser: mittig auf ihren Feldern, Unterkante an der Türreihe
  k.haeuser.forEach(([x0, , x1, y1, t], i) => {
    const n = HAUS[i], x = (x0 + x1 + 1) / 2 + (RUECK[n] || 0) / 32, y = y1 + 1 + 3 / 32, D = setz(n, x, y, { y: y1 * 32 + 30 }), w = T[n].width, mitte = x * 32, unten = y * 32;
    if (n === 'grosse_glocke') { const t0 = D.t, G0 = D.glut; Object.defineProperty(D, 't', { enumerable: true, configurable: true, get: () => t0 - hub(), set() { } }); Object.defineProperty(D, 'glut', { enumerable: true, configurable: true, get: () => { const a = hub(); return a ? G0.map(q => [q[0], q[1] - a, q[2]]) : G0; } }); kette(D, t0, L); }
    G.schatten.push([T[n], D.x, unten]); G.fuss.push([mitte + 6, unten - 2, w * 0.56, 13]); G.licht.push([mitte, unten - 22, w * 0.72]); if (n === 'boje') G.licht.push([mitte, unten - 160, 70]);
    // Bewuchs an den Ecken: das Haus steht im Riff, nicht auf einer Platte
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const px = mitte + s * (w / 2 - 2 + j * 13), fx = Math.floor(px / 32), z = hashI(x0 * 3 + s, y1 * 2 + j, 12); if ('=S'.includes(at(fx, y1)) || k.tore.some(q => q[1] === y1 && Math.abs(q[0] - fx) < 1) || Math.abs(px - t * 32 - 16) < 30 || SPUREN.some(q => Math.abs(q[2] - y) < 0.5 && Math.abs(q[1] * 32 - px) < T[q[0]].width / 2 + 6)) continue; const q = ['kor_kissen_lila_k', 'kor_finger_blau_k', 'kor_becher_tuerkis_k', 'kor_anemone_rosa_k', 'kor_hirn_tuerkis_k', 'kor_orgel_lila_k', 'seegras_gruen', 'kor_geweih_rosa_k'][z * 8 | 0]; setz(q, px / 32, y + (2 - j * 6) / 32, { y: y1 * 32 + 31 }); }
  });
  for (const [n, x, y] of SPUREN) { const D = setz(n, x, y, { y: Math.min(Math.round(y * 32), Math.floor(y - 0.02) * 32 + ((y - 0.02) % 1 < 0.35 ? -1 : 31)) }); if (n === 's_waesche') { const B = waesche(D.b); regt(D, () => B[(bildNr / 9 + x | 0) % B.length]); } if (!/schuhe|stiefel|glocken/.test(n)) G.fuss.push([x * 32 + 3, y * 32 - 3, T[n].width * 0.52, 7]); if (n === 's_topf') G.licht.push([x * 32, y * 32 - 6, 34]); }
  for (const [x, y] of WERK.LATERNEN) { setz('laterne', x + 0.5, y + 0.9); G.fuss.push([x * 32 + 18, y * 32 + 27, 15, 6]); G.licht.push([x * 32 + 16, y * 32 + 12, 58]); }
  for (const [n, x, y] of [['stand_a', 19.5, 22], ['stand_b', 30.5, 21], ['stand_c', 29.5, 24]]) { const D = setz(n, x + 0.5, y + 0.95); D.glut = [[D.x + { stand_a: 73, stand_b: 62, stand_c: 65 }[n], D.t + { stand_a: 40, stand_b: 36, stand_c: 32 }[n], 5]]; G.fuss.push([x * 32 + 20, y * 32 + 28, 46, 9]); G.licht.push([x * 32 + 16, y * 32 + 16, 60]); }
  setz('brunnen', 23, 22.95); G.fuss.push([738, 730, 34, 10]); setz('bank', 46, 10.85, { y: 10 * 32 - 13 }); G.fuss.push([1474, 344, 38, 8]);
  // aus der gezeichneten Fassung: Wegweiser, Blasenpost, Glasglocken über den Beeten, Lichterleinen und Stege
  const st = (b, x, y, o) => { const D = stell(UBMAL.dunst(b, fern(weit(x * 32, y * 32)), [40, 66, 150]), x, y, o); if (b.L) D.glut = b.L.map(q => [D.x + q[0], D.t + q[1], q[2]]); return D; };
  st(WERK.pfosten(), 12, 20, { dy: 0 }); for (const [x, y] of [[4, 28], [43, 7]]) { st(WERK.post(), x, y, { dy: 4 }); G.fuss.push([x * 32 + 18, y * 32 + 30, 36, 9]); } G.fuss.push([12 * 32 + 18, 20 * 32 + 29, 18, 6]);
  for (let i = 0; i < 3; i++) stell(beetglocke(), 9 + i, 31, { dy: -4, tief: 2 });
  for (const [w, n, x, y] of [[176, 0, 21.5, 5], [176, 1, 21.5, 6.9], [124, 0, 18.5, 17.1], [124, 1, 10.5, 24.4], [124, 0, 24.5, 29.4], [150, 3, 24.5, 31.2], [166, 0, 37.3, 21.4], [166, 2, 37, 24.6], [140, 0, 29.2, 14.6]]) st(WERK.leine(w, n), x + w / 64 - 0.5, y, { dy: -76, tief: 60 });
  stell(WERK.bruecke(110), 12.16, 22, { dy: -22, tief: 70 }); stell(WERK.bruecke(120), 21.1, 14, { dy: -24, tief: 80 });
  // was auf den besetzten Feldern wächst. Steht dort schon eine Spur, bleibt das Feld ihr
  for (const [a, f, n, x, y] of k.gewaechs) {
    if (RECHTECK.some(r => x * 32 + 16 > r[0] && x * 32 + 16 < r[2] && y * 32 + 30 > r[1] && y * 32 + 18 < r[3])) continue; const amRand = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, q]) => at(x + p, y + q) === '#');
    if (a === 'tang') { const t = 'tang' + (hashI(x, y, 3) < 0.6 ? '2_m' : '3_g'), B = weht(t + 'k' + Math.round(fern(weit(x * 32, y * 32)) * 12), hier(t, x * 32, y * 32), 4), D = { x: Math.round(x * 32 + 16 - T[t].width / 2 - 6), t: y * 32 + 30 - T[t].height, y: y * 32 + 31, extra: true }; regt(D, () => B[UBMAL.wiege(x, y)]); L.push(D); }
    else setz('kor_' + ALS[a][KUEHL.includes(f) ? 1 : 0] + (amRand && n > 3 ? '_m' : '_k'), x + 0.5, y + 0.92); G.fuss.push([x * 32 + 18, y * 32 + 28, 20, 6]);
  }
  // hinter der Großen Glocke drängt sich, was Wärme mag
  for (const [n, x, y] of [['orgel_lila_m', 24.3, 11.6], ['kissen_lila_g', 23.9, 12.3], ['finger_blau_m', 25.2, 11.4], ['becher_tuerkis_g', 23.1, 13.1], ['geweih_orange_m', 24.6, 12.9], ['geweih_rosa_m', 28.2, 11.4], ['faecher_rosa_g', 29.3, 12.2], ['hirn_tuerkis_m', 28.6, 12.7], ['geweih_lila_g', 30.1, 13.2]]) setz('kor_' + n, x, y);
  // Seegras: drei Büschel je Feld, sie wiegen sich
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ',') { let blau = false; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (at(x + a, y + b) === '#') blau = true; for (const [a, b] of [[8, 14], [24, 20], [14, 30]]) { const n = 'seegras_' + (blau ? 'blau' : 'gruen'), px = x * 32 + a + (hashI(x, y, b) - 0.5) * 8, py = y * 32 + b, B = weht(n + Math.round(fern(weit(px, py)) * 12), hier(n, px, py), 4), D = { x: Math.round(px - T[n].width / 2 - 6), t: py - T[n].height, y: py, extra: true }; regt(D, () => B[UBMAL.wiege(x, y)]); L.push(D); } }
  // und ein paar kleine Büsche am Fuß des Riffs
  for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) if (at(x, y) === '#' && at(x, y + 1) !== '#' && hashI(x, y, 71) < 0.5 && !k.tore.some(q => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2)) { const n = 'kor_' + ['kissen_gelb', 'hirn_gruen', 'tisch_rosa', 'becher_blau', 'finger_blau', 'orgel_lila', 'anemone_orange', 'hirn_tuerkis'][hashI(x, y, 72) * 8 | 0] + '_k', r = [x * 32, y * 32]; if (!RECHTECK.some(q => r[0] + 30 > q[0] && r[0] < q[2] && r[1] + 34 > q[1] && r[1] < q[3])) setz(n, x + 0.2 + hashI(x, y, 73) * 0.6, y + 1.02); }
  vordertang(k, L); k.stadtLicht = G; return L;
}
// Glasglocke über einem Beet: dünnes, klares Glas mit Messingknauf und Holzring. Was darunter wächst, bleibt gut zu sehen
const beetglocke = () => gemerkt('beetglocke', () => { const [c, X] = neu(40, 44), im = X.createImageData(40, 44), D = im.data, p = (x, y, r, g, b, a) => { const i = (y * 40 + x) * 4; D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a; };
  for (let y = 5; y < 43; y++) for (let x = 2; x < 38; x++) { const a = (x + 0.5 - 20) / 17, c = y > 22 ? 0 : (y + 0.5 - 22) / 17, d = Math.sqrt(a * a + c * c); if (d > 1.03) continue; if (y > 38) { const h = y === 39 ? 1.18 : y === 42 ? 0.6 : 0.95 - Math.max(0, a) * 0.2 + (hashI(x >> 2, y, 6) - 0.5) * 0.12; p(x, y, 132 * h, 104 * h, 104 * h, 255); continue; } if (d > 0.96) p(x, y, 38, 56, 112, 235); else if (d > 0.88) p(x, y, 168, 214, 240, 200 - Math.max(0, a) * 70); else if (a < -0.38 && a > -0.62 && y > 14 && y < 31) p(x, y, 244, 252, 255, 190 - (y - 14) * 7); else if (a > 0.6 && y > 22 && y < 35) p(x, y, 214, 238, 255, 90); else p(x, y, 176, 214, 250, 26 + Math.round(30 * d * d)); }
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const d = Math.hypot(x, y); if (d > 3.4) continue; const l = d > 2.6 ? 0.42 : 1.05 - (x + y) * 0.09; p(20 + x, 4 + y, klemm(226 * l, 0, 255), klemm(178 * l, 0, 255), klemm(92 * l, 0, 255), 255); } X.putImageData(im, 0, 0); return c; });
// Die Kette der Großen Glocke bis zum oberen Bildrand. Nach oben verschwimmt sie im Blau
function kette(D, t0, L) {
  const c = gemerkt('kette', () => { const q = T.kette, h = t0 + 24, [n, X] = neu(q.width, h); for (let y = h - q.height, i = 0; y > -q.height; y -= q.height - 11, i++) X.drawImage(q, 0, y); X.globalCompositeOperation = 'source-atop'; const g = X.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(58,84,166,0.72)'); g.addColorStop(1, 'rgba(58,84,166,0.06)'); X.fillStyle = g; X.fillRect(0, 0, n.width, h); return n; }), K = { x: Math.round(D.x + 140 - c.width / 2), y: D.y + 0.1, b: c, extra: true }; Object.defineProperty(K, 't', { enumerable: true, configurable: true, get: () => -hub(), set() { } }); L.push(K);
}
// Die Wäsche weht: Zwischen den Pfosten rutscht jede Zeile unter der Leine ein wenig zur Seite
const waesche = (c) => [0, 1, 2, 3, 4, 5].map(s => { const [n, X] = neu(c.width, c.height); X.drawImage(c, 0, 0); X.clearRect(16, 14, 93, 40); for (let y = 14; y < 54; y++) for (let x = 16; x < 109; x += 31) { const t = klemm((y - 18) / 30, 0, 1); X.drawImage(c, x, y, 31, 1, x + Math.round(Math.sin(s / 6 * TAU + x / 40) * 2.4 * t), y, 31, 1); } return n; });

// ===================================================================
// BEWEGUNG: Schornsteine blubbern, Töpfe dampfen, Seifenblasen steigen, zwei gemalte Schwärme ziehen, die Glocke hebt sich im Atemtakt, ein Krebs hat es eilig
// ===================================================================
const dampf = () => gemerkt('dampf', () => { const [c, X] = neu(24, 24), g = X.createRadialGradient(12, 12, 1, 12, 12, 12); g.addColorStop(0, 'rgba(244,250,255,0.62)'); g.addColorStop(0.5, 'rgba(232,244,255,0.3)'); g.addColorStop(1, 'rgba(226,240,255,0)'); X.fillStyle = g; X.fillRect(0, 0, 24, 24); return c; });
const seifenblase = (r) => gemerkt('seife' + r, () => { const [c, X] = neu(r * 2 + 2, r * 2 + 2); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; const w = Math.atan2(y, x), rand = d > r - 1.1; X.fillStyle = rand ? ['#ffd0f0', '#d0f0ff', '#e8e0ff', '#d8ffe8'][mod(w / TAU * 4 | 0, 4)] : 'rgba(255,250,255,0.2)'; X.fillRect(x + r, y + r, 1, 1); } X.fillStyle = '#ffffff'; X.fillRect(r - (r >> 1), r - (r >> 1), 1 + (r > 3), 1); return c; });
const spiegel = (n, um) => !um ? T[n] : gemerkt('um' + n, () => { const c = T[n], [k, X] = neu(c.width, c.height); X.translate(c.width, 0); X.scale(-1, 1); X.drawImage(c, 0, 0); return k; });
const SCHWARM = [[7, 13.4, 74, 0], [40, 19.2, 86, 2.1], [26, 32.6, 96, 4], [45.5, 5, 40, 5.2]];
let ROHRE = null;
function leben(k, X, kx, ky) {
  const L = [], u = bildNr, blase = WERK.blase, drin = (x, y, r) => x > kx - r && x < kx + 480 + r && y > ky - 40 && y < ky + 320 + r;
  ROHRE = ROHRE || ROHR.map(([n, x, y, z]) => { const i = HAUS.indexOf(n), [x0, , x1, y1] = k.haeuser[i]; return [Math.round((x0 + x1 + 1) * 16 + (RUECK[n] || 0) - T[n].width / 2) + x, (y1 + 1) * 32 + 3 - T[n].height + y, z]; });
  for (const [x, y, n] of ROHRE) if (drin(x, y, 120)) L.push({ y: 5000, z(X) { for (let i = 0; i < 4 * n; i++) { const q = mod(u / 150 + i / (4 * n) + x * 0.13, 1), r = 1 + Math.floor(hashI(i, x, 4) * 3 + q * 2); blase(X, r, x - kx + Math.sin(u / 17 + i * 2) * (2 + q * 7) + (hashI(i, x, 6) - 0.5) * 8, y - ky - q * 92, Math.min(1, q * 8, (1 - q) * 3) * 0.9); } } });
  for (const [n, fx, fy] of SPUREN) {
    if (n !== 's_topf' && n !== 's_seife') continue; const x = fx * 32 - (n === 's_topf' ? 4 : 0), y = fy * 32 - T[n].height + 6; if (!drin(x, y, 70)) continue;
    L.push({ y: Math.floor(fy) * 32 + 1, z: n === 's_topf' ? (X) => { for (let i = 0; i < 5; i++) { const q = mod(u / 130 + i / 5, 1), s = 9 + q * 15; X.globalAlpha = Math.min(1, q * 5, (1 - q) * 2) * 0.8; X.drawImage(dampf(), Math.round(x - kx - s / 2 + Math.sin(u / 26 + i * 2) * (1 + q * 5)), Math.round(y - ky + 10 - q * 44 - s / 2), s, s); } X.globalAlpha = 1; } : (X) => { for (let i = 0; i < 7; i++) { const q = mod(u / 210 + i / 7, 1), r = 2 + (i * 5) % 4; X.globalAlpha = Math.min(1, q * 7, (1 - q) * 5); X.drawImage(seifenblase(r), Math.round(x - kx + (hashI(i, 4, 2) - 0.5) * 30 + Math.sin(u / 21 + i) * (2 + q * 8) - r), Math.round(y - ky + 12 - q * 74 - r)); } X.globalAlpha = 1; } });
  }
  { const x = 736, y = 664; if (drin(x, y, 80)) L.push({ y: 22 * 32 + 40, z(X) { for (let i = 0; i < 16; i++) { const q = mod(u / 90 + i / 16, 1), w = i * 2.4; blase(X, 1 + (i % 3) + (q > 0.6 ? 1 : 0), x - kx + Math.cos(w) * q * 24, y - ky - 6 - Math.sin(q * 2.2) * 22 + Math.abs(Math.sin(w)) * 6, 0.95 * Math.min(1, (1 - q) * 4)); } } }); }
  for (const [fx, fy, um, p] of SCHWARM) { const w = u / 260 + p, x = fx * 32 + Math.sin(w) * um, y = fy * 32 + Math.sin(w * 1.7) * 12, links = Math.cos(w) < 0, b = spiegel('fische', links); if (!drin(x, y, 80)) continue; L.push({ y: 5200, z(X) { X.fillStyle = 'rgba(24,34,96,0.12)'; for (let i = 0; i < 5; i++) X.fillRect(Math.round(x - kx - 28 + i * 13), Math.round(y - ky + 44 + (i * 7) % 9), 9, 2); for (let i = 0; i < 6; i++) X.drawImage(b, i * 12, 0, 12, 26, Math.round(x - kx - 36 + i * 12), Math.round(y - ky - 13 + Math.sin(u / 11 + i) * 1.3), 12, 26); } }); }
  const a = TAUCHEN.atem(); if (a > 0.04 && drin(MX, 636, 170)) L.push({ y: 20 * 32 + 1, z(X) { for (let i = 0; i < 26; i++) { const q = mod(u / 80 + hashI(i, 1, 8), 1), x = MX + (i / 25 * 2 - 1) * 136 + Math.sin(u / 11 + i) * 2; if (Math.abs(x - MX) < 26) continue; blase(X, 1 + Math.floor(hashI(i, 2, 8) * 3.4), x - kx, 640 - ky - q * 46, a * Math.min(1, (1 - q) * 3)); } } });
  if (drin(405, 660, 80)) { const t = mod(u / 520, 2), q = t < 1 ? t : 2 - t, x = 361 + q * 88, y = 22 * 32 - 52 + 23 + Math.sin((x - 350) / 110 * Math.PI) * 16; L.push({ y: 22 * 32 + 103, z(X) { X.drawImage(WERK.krebs(q > 0.02 && q < 0.98 ? (u >> 3) & 1 : 0), Math.round(x - kx - 13), Math.round(y - ky - 19)); } }); }
  if (W.ubPost && W.ubPost.x !== undefined) { const P = W.ubPost; L.push({ y: 6000, z(X) { const w = Math.sin(u / 9) * 2; X.save(); X.translate(P.x - kx, P.y - ky); X.scale(1 + w / 60, 1 - w / 60); X.drawImage(WERK.grosseBlase(), -36, -36); X.restore(); } }); }
  return L;
}

// ===================================================================
// EINHÄNGEN: Solange der Bogen da ist, bekommt UBMAL für die Stadt diese Fassung, sonst die gezeichnete
// ===================================================================
const GEZEICHNET = UBMAL.karte.ub_stadt, GEMALT = { haus: false, wahl: GEZEICHNET.wahl, dinge, riff, leben };
{ const alt = kartenTeile; kartenTeile = function (k) {
  if (!dabei(k) || (k.teile && !k.neu)) return alt(k); if (k.stadtGemalt === undefined) k.stadtGemalt = da(); UBMAL.karte.ub_stadt = k.stadtGemalt ? GEMALT : GEZEICHNET; if (!k.stadtGemalt) return alt(k);
  const frisch = !k.teile; if (frisch) { k.teile = { boden: [boden(k)], dinge: [], kaesten: [], ub: 1 }; k.neu = true; } const t = alt(k); if (frisch) bodenLicht(t.boden[0], k.stadtLicht); return t;
}; }

// ===================================================================
// DIE STADT VON WEITEM: aus den Fenstern der Räume und von der Wogenwiese aus
// ===================================================================
const NACH = { muschelrosa: 'muschel_rosa', muschelsenf: 'muschel_senf', glockepatina: 'glocke', amphoreton: 'amphore_ton', amphoretuerkis: 'amphore_tuerkis', helmkupfer: 'helm_kupfer', helmpatina: 'helm_patina', bojerot: 'boje', buddelglas: 'buddel_gruen', buddelblau: 'buddel_blau', igellila: 'seeigel', schneckecremeblau: 'schnecke_blau', schneckecremekupfer: 'schnecke_gross', schneckecremetuerkis: 'schnecke_tuerkis', kajuetetuerkis: 'kajuete_tuerkis', kajueterot: 'kajuete_rot', turmlila: 'kramladen', truherot: 'truhe', bootkupfer: 'boot' };
MITTEN.gemaltes = (art, f, f2) => da() ? T[NACH[art + f + (f2 || '')]] || null : null;
{ const alt = MITTEN.laterne; MITTEN.laterne = (n) => da() ? T.laterne : alt(n); } { const alt = MITTEN.stand; MITTEN.stand = (n) => da() ? T['stand_' + 'abc'[n]] : alt(n); }
{ const E = UBMAL.karte.ub_wiese, alt = E && E.boden; if (alt) E.boden = function (m, k) {
  if (!da()) return alt(m, k); const x0 = 18 * 32, y0 = 660, w = 26 * 32, h = k.h * 32 - y0, vor = m.x.getImageData(x0, y0, w, h).data; alt(m, k); const nach = m.x.getImageData(x0, y0, w, h), d = nach.data, tal = new Uint8Array(w * h);
  // Das Tal ist, was der alte Pinsel eben neu gemalt hat, ohne den hellen Saum der Kante
  for (let i = 0; i < w * h; i++) { const p = i * 4; if ((d[p] !== vor[p] || d[p + 1] !== vor[p + 1] || d[p + 2] !== vor[p + 2]) && d[p + 2] > 0) tal[i] = 1; } const innen = (i) => { const y = i / w | 0; for (let q = 1; q < 11; q++) if (y - q < 0 || !tal[i - q * w]) return false; return tal[i - 5] && tal[i + 5]; };
  const [c, X] = neu(w, h), oben = X.createLinearGradient(0, 34, 0, 112); for (const [t, f] of [[0, '#68b8d4'], [0.3, '#4898c6'], [0.62, '#2f74b0'], [1, '#1c5088']]) oben.addColorStop(t, f); X.fillStyle = oben; X.fillRect(0, 0, w, h); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
  const reihe = (y, f, s, n, a) => { for (let i = 0; i < n; i++) { const b = i * w / n + hashI(i, s, 5) * 22, name = HAUS.filter(q => q !== 'grosse_glocke')[hashI(i, s, 6) * 21 | 0], q = T[name], g = f * (0.86 + hashI(i, s, 7) * 0.3), W2 = q.width * g, H2 = q.height * g; X.drawImage(q, Math.round(b), Math.round(y + hashI(i, s, 8) * 9 - H2), Math.round(W2), Math.round(H2)); } X.save(); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(86,158,206,' + a + ')'; X.fillRect(0, 0, w, h); X.restore(); };
  reihe(78, 0.17, 1, 26, 0.5); reihe(94, 0.22, 2, 22, 0.32); { const g = T.grosse_glocke, f = 0.205; X.drawImage(g, 1104 - x0 - g.width * f / 2, 104 - g.height * f, g.width * f, g.height * f); } reihe(122, 0.24, 3, 20, 0.18);
  const s = X.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) if (tal[i] && innen(i)) { const p = i * 4; d[p] = s[p]; d[p + 1] = s[p + 1]; d[p + 2] = s[p + 2]; } m.x.putImageData(nach, x0, y0);
}; }

// ===================================================================
// PRÜFEN: Steht eine Spur im Weg? Liefert die Liste der Verstöße, leer heißt gut
// ===================================================================
STADTLAND.pruefe = () => {
  const k = KARTEN.ub_stadt, aus = [], zu = (x, y) => { const c = (k.z[y] || [])[x]; return c === undefined || '#kRWD'.includes(c); }, wichtig = new Map(); for (const i of k.items || []) wichtig.set(i.x + ',' + i.y, 'Fund'); for (const s in k.schilder) wichtig.set(s, 'Schild'); for (const t of k.tore) wichtig.set(t[0] + ',' + t[1], 'Tür'); for (const f of k.figuren) wichtig.set(f.x + ',' + f.y, f.id); for (const id in MITTEN.TAG) for (const p of MITTEN.TAG[id]) if (p) wichtig.set(p[0] + ',' + p[1], id); for (const p in k.taten || {}) if (!wichtig.has(p)) wichtig.set(p, 'Tat');
  for (const [n, x, y] of SPUREN) { const [, , w, h] = STADTLAND.teile[n], x0 = x * 32 - w / 2 + 3, x1 = x * 32 + w / 2 - 3, u = y * 32; for (let fy = Math.floor((u - h) / 32); fy <= Math.floor((u - 1) / 32); fy++) for (let fx = Math.floor(x0 / 32); fx <= Math.floor(x1 / 32); fx++) { const breit = Math.min(x1, fx * 32 + 32) - Math.max(x0, fx * 32), hoch = Math.min(u, fy * 32 + 32) - Math.max(u - 14, fy * 32), was = wichtig.get(fx + ',' + fy); if (!zu(fx, fy) && breit > 8 && hoch > 8) aus.push(n + ' ' + x + ',' + y + ' steht auf dem Weg ' + fx + ',' + fy); if (was && !(n === 's_denkmal' && was === 'Tat') && breit > 6 && Math.min(u, fy * 32 + 30) - Math.max(u - h, fy * 32) > 10) aus.push(n + ' ' + x + ',' + y + ' verdeckt ' + was + ' ' + fx + ',' + fy); } }
  return aus;
};
}
