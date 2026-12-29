'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, gemalt: Buntriff, Wogenwiese, Tangwald, Kopfüber (außen), Schummergraben, Atemgrund und die Kampfplätze
//
// Hier steht das Malbuch, das UBMAL.maler() für diese Karten liefert (js/08q_unterblau.js, Abschnitt AUSTAUSCHEN). Grundrisse, Wege, Figuren und Rätsel bleiben, wie sie sind.
// Mittendrin, die Decks, der Lauschsaal und die Glockenhalle stehen nicht in UBLAND.karten und behalten ihre Zeichnung. Fehlt ein Bild, gilt überall die Zeichnung.
//
// UBLAND hat dieselbe Form wie eine Landschaft in LANDBILD (js/08t_land.js): name, stand, teile, boden, zustand (fern, laedt, da, fehlt), lade, vorab, bereit, wartet.
// Es ist trotzdem kein Eintrag dort, weil das Meer keine Bäume, Häuser und Wiesen hat, sondern UBMAL. Bögen und Verzeichnis schreibt tools/unterblaubogen.py.
//   Geladen wird, sobald man auf einer Karte steht, von der aus es hinuntergeht (UBLAND.nah). Die Tauchszene ist die Reserve: Der Wechsel wartet hinter dem Tauchbild höchstens UBLAND.warten Millisekunden.
//   k.gemalt wird beim Betreten festgelegt und gilt, bis man die Karte verlässt. So springt nie etwas um, während man hinsieht.
//
// WUCHS liegt als Helligkeit im Bogen. farb(name, leiter) legt eine Farbleiter darüber (dunkel nach hell, wie KORALLE in UBMAL), WASSER mischt danach alles einen Hauch ins Blau, damit nichts herausschreit.
// ===================================================================
const UBLAND = {
  name: 'unterblau', zustand: 'fern', warten: 2500, karten: ['ub_riff', 'ub_wiese', 'ub_tang', 'ub_schiff', 'ub_graben', 'ub_grund'],
  nah: ['inselkette', 'wrackbucht', 'klippenweg', 'versunken'],      // hier geht es hinunter. Innerhalb von Unterblau lädt jede Karte
  // BOGEN ANFANG (schreibt tools/unterblaubogen.py, nicht von Hand ändern)
  stand: '66e72861',
  teile: {      // Name: x, y, Breite, Höhe
    kor_geweih0_s: [946, 1424, 33, 34], kor_geweih0_m: [609, 1358, 50, 52], kor_geweih0_g: [852, 1167, 80, 83], kor_geweih1_s: [981, 1424, 32, 34], kor_geweih1_m: [661, 1358, 49, 52], kor_geweih1_g: [934, 1167, 79, 83],
    kor_faecher0_s: [713, 1424, 40, 36], kor_faecher0_m: [381, 1358, 60, 54], kor_faecher0_g: [422, 1167, 96, 86], kor_faecher1_s: [755, 1424, 39, 36], kor_faecher1_m: [443, 1358, 58, 54], kor_faecher1_g: [520, 1167, 92, 86],
    kor_hirn0_s: [709, 1477, 31, 25], kor_hirn0_m: [619, 1424, 47, 38], kor_hirn0_g: [140, 1358, 75, 61], kor_hirn1_s: [742, 1477, 28, 25], kor_hirn1_m: [668, 1424, 43, 38], kor_hirn1_g: [217, 1358, 69, 61],
    kor_orgel0_s: [0, 1477, 37, 34], kor_orgel0_m: [712, 1358, 57, 52], kor_orgel0_g: [0, 1273, 91, 83], kor_orgel1_s: [39, 1477, 37, 34], kor_orgel1_m: [771, 1358, 57, 52], kor_orgel1_g: [93, 1273, 90, 83],
    kor_tisch0_s: [458, 1477, 43, 30], kor_tisch0_m: [298, 1424, 66, 46], kor_tisch0_g: [600, 1273, 107, 74], kor_tisch1_s: [503, 1477, 33, 30], kor_tisch1_m: [366, 1424, 51, 46], kor_tisch1_g: [709, 1273, 82, 74],
    kor_kissen0_s: [847, 1477, 42, 21], kor_kissen0_m: [196, 1477, 65, 32], kor_kissen0_g: [830, 1358, 105, 51], kor_kissen1_s: [891, 1477, 39, 21], kor_kissen1_m: [263, 1477, 60, 32], kor_kissen1_g: [0, 1424, 97, 51],
    kor_becher0_s: [875, 1424, 35, 34], kor_becher0_m: [503, 1358, 53, 52], kor_becher0_g: [684, 1167, 85, 83], kor_becher1_s: [912, 1424, 32, 34], kor_becher1_m: [558, 1358, 49, 52], kor_becher1_g: [771, 1167, 79, 83],
    kor_anemone0_s: [538, 1477, 26, 29], kor_anemone0_m: [487, 1424, 40, 44], kor_anemone0_g: [793, 1273, 63, 70], kor_anemone1_s: [566, 1477, 29, 29], kor_anemone1_m: [529, 1424, 43, 44], kor_anemone1_g: [858, 1273, 69, 70],
    kor_finger0_s: [137, 1477, 28, 32], kor_finger0_m: [99, 1424, 42, 48], kor_finger0_g: [286, 1273, 67, 77], kor_finger1_s: [167, 1477, 27, 32], kor_finger1_m: [143, 1424, 40, 48], kor_finger1_g: [355, 1273, 64, 77],
    kor_strauch0_s: [383, 1477, 35, 30], kor_strauch0_m: [185, 1424, 54, 46], kor_strauch0_g: [421, 1273, 86, 74], kor_strauch1_s: [420, 1477, 36, 30], kor_strauch1_m: [241, 1424, 55, 46], kor_strauch1_g: [509, 1273, 89, 74],
    stamm0_126: [427, 1023, 37, 126], stamm0_184: [684, 795, 53, 184], stamm0_246: [697, 455, 70, 246], stamm0_324: [408, 455, 92, 324], stamm1_126: [466, 1023, 30, 126], stamm1_184: [739, 795, 43, 184],
    stamm1_246: [769, 455, 57, 246], stamm1_324: [502, 455, 74, 324], stamm2_126: [498, 1023, 46, 126], stamm2_184: [784, 795, 67, 184], stamm2_246: [828, 455, 89, 246], stamm2_324: [578, 455, 117, 324],
    tang0_66: [929, 1273, 25, 66], tang1_66: [956, 1273, 23, 66], tang0_90: [248, 1167, 34, 90], tang1_90: [284, 1167, 31, 90], tang0_114: [782, 1023, 42, 114], tang1_114: [826, 1023, 38, 114],
    farn0: [288, 1358, 45, 56], farn1: [335, 1358, 44, 56], farn2: [574, 1424, 43, 40], halm0: [360, 1477, 21, 30], halm1: [114, 1477, 21, 32], halm2: [670, 1477, 15, 26],
    halm3: [687, 1477, 20, 26], gras0: [597, 1477, 71, 26], gras1: [772, 1477, 73, 24], bueschel0: [78, 1477, 34, 32], bueschel1: [325, 1477, 33, 30], pfeife_84: [614, 1167, 68, 84],
    pfeife_104: [934, 1023, 84, 104], pfeife_124: [546, 1023, 100, 124], muschel_zu: [185, 1273, 99, 78], summ_zu: [837, 1424, 36, 36], summ_offen: [796, 1424, 39, 36], muschel_offen: [317, 1167, 103, 88],
    tisch: [209, 1023, 216, 132], tor: [0, 795, 260, 226], abgrund: [0, 1023, 207, 142], altmuschel: [469, 795, 213, 184], glimmkoralle: [0, 1358, 60, 64], webstuhl: [262, 795, 205, 188],
    spalte: [419, 1424, 66, 46], vorhang: [133, 1167, 113, 104], schlot1: [866, 1023, 66, 112], schlot2: [0, 1167, 66, 104], schlot3: [68, 1167, 63, 104], steig: [62, 1358, 76, 64],
    alte: [0, 455, 406, 338], schraube: [648, 1023, 132, 118], schiff: [0, 0, 777, 453],
  },
  boden: {      // Name: x, y, Breite, Höhe
    sand: [388, 0, 192, 192], waldgrund: [388, 194, 192, 192], schiffssand: [582, 0, 192, 192], tiefenfels: [194, 194, 192, 192], blasssand: [0, 0, 192, 192], riffwand: [194, 0, 192, 192],
    tangwand: [0, 194, 192, 192], schwarzfels: [776, 0, 192, 192],
  },
  kampf: {      // Name: x, y, Breite, Höhe
    riff: [0, 0, 480, 232], tangwald: [0, 234, 480, 232], tiefe: [482, 234, 480, 232], schiffsbauch: [482, 0, 480, 232],
  },
  // BOGEN ENDE
};
{
const { Blatt, P3, rausch2, klemm, weich } = window.AR_PRUEFUNG.MALZEUG, { lies, abstand, korn, brocken, KORALLE } = UBMAL, S0 = window.stoff;
const neu = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const X = c.getContext('2d'); X.imageSmoothingEnabled = false; return [c, X]; };
const lesen = (c) => { const [n, X] = [document.createElement('canvas')].map(q => { q.width = c.width; q.height = c.height; return [q, q.getContext('2d', { willReadFrequently: true })]; })[0]; X.drawImage(c, 0, 0); return X.getImageData(0, 0, c.width, c.height); };
const gemerkt = (key, fn) => S0('gem_' + key, fn);

// ===================================================================
// LADEN UND ENTSCHEIDEN
// ===================================================================
const bogen = (n) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt: ' + n)); i.src = 'grafik/land/unterblau/' + n + '.webp?' + UBLAND.stand; });
const T = {}, BODEN = {}, KAMPF = {};
UBLAND.lade = () => {
  if (UBLAND.zustand === 'da' || UBLAND.zustand === 'laedt') return UBLAND.fertig; UBLAND.zustand = 'laedt';
  return UBLAND.fertig = Promise.all(['teile', 'boden', 'kampf'].map(bogen)).then(([t, b, k]) => {
    const schneide = (bild, liste, ziel) => { for (const n in liste) { const [x, y, w, h] = liste[n], [c, X] = neu(w, h); X.drawImage(bild, x, y, w, h, 0, 0, w, h); ziel[n] = c; } }; schneide(t, UBLAND.teile, T); schneide(k, UBLAND.kampf, KAMPF); const B = {}; schneide(b, UBLAND.boden, B);
    // Kacheln: Farbe und dazu, wie viel heller oder dunkler jeder Punkt als die ganze Kachel ist. Darf der Browser die Bilder nicht lesen (Datei ohne Webseite), gilt das als nicht geladen
    for (const n in B) { const d = lesen(B[n]).data, N = d.length / 4, v = new Float32Array(N); let s = 0, q = 0; for (let i = 0; i < N; i++) { v[i] = (d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15) / 255; s += v[i]; } s /= N; for (let i = 0; i < N; i++) q += (v[i] - s) ** 2; q = Math.sqrt(q / N) || 1; for (let i = 0; i < N; i++) v[i] = klemm((v[i] - s) / q, -2.6, 2.6); BODEN[n] = { d, v }; }
    UBLAND.zustand = 'da'; return true;
  }).catch(() => { UBLAND.zustand = 'fehlt'; return false; });
};
UBLAND.bereit = () => UBLAND.lade();                 // für Prüfungen und Bilder
if (typeof LANDBILD !== 'undefined') { const alt = LANDBILD.bereit; LANDBILD.bereit = () => Promise.all([alt(), UBLAND.lade()]); }
const dabei = (k) => !!k && KARTEN[k.id] === k && UBLAND.karten.includes(k.id);
UBLAND.vorab = (id) => { const k = KARTEN[id]; if (k && (k.region === 'unterblau' || UBLAND.nah.includes(id)) && UBLAND.zustand !== 'da') UBLAND.lade(); };
function entscheide(k) { if (!dabei(k)) return; const soll = UBLAND.zustand === 'da'; if (k.gemalt !== soll) { if (k.teile) bodenFrei(k); k.gemalt = soll; } }
let BAUT, WARTET = null;                             // BAUT: die Karte, die gerade zusammengesetzt oder gezeichnet wird
UBMAL.maler = () => { const k = BAUT || (W && W.karte); return k && k.gemalt && dabei(k) ? M : null; };
{ const alt = kartenTeile; kartenTeile = function (k) { if (!dabei(k) || (k.teile && !k.neu)) return alt(k); if (k.gemalt === undefined) k.gemalt = UBLAND.zustand === 'da'; const vor = BAUT; BAUT = k; try { const t = alt(k); if (k.gemalt && !t.gemalt) { t.gemalt = 1; nacharbeit(k, t); } return t; } finally { BAUT = vor; } }; }
{ const alt = zeichneKarte; zeichneKarte = function (X, k, ...r) { if (!dabei(k)) return alt(X, k, ...r); const vor = BAUT; BAUT = k; try { return alt(X, k, ...r); } finally { BAUT = vor; } }; }
{ const alt = ladeKarte; ladeKarte = function (id, ...r) { UBLAND.vorab(id); const k = KARTEN[id], wechsel = W && W.wechsel; WARTET = null; entscheide(k); const e = alt(id, ...r); if (dabei(k) && UBLAND.zustand === 'laedt' && !(wechsel && wechsel.ubGewartet)) WARTET = { k, bis: performance.now() + UBLAND.warten }; return e; }; }
{ const alt = wechselSchritt; wechselSchritt = function () { const w = W.wechsel; if (w && w.phase === 'aus' && w.t <= 1 && !w.ubGewartet && dabei(KARTEN[w.ziel])) { if (UBLAND.zustand === 'fern') UBLAND.lade(); if (UBLAND.zustand === 'laedt') { w.ubBis = w.ubBis || performance.now() + UBLAND.warten; if (performance.now() < w.ubBis) { W.fade = 12; return; } w.ubGewartet = true; } } return alt(); }; }
{ const alt = weltSchritt; weltSchritt = function () { if (WARTET) { if (W.karte === WARTET.k && UBLAND.zustand === 'laedt' && performance.now() < WARTET.bis) return; if (W.karte === WARTET.k) { entscheide(WARTET.k); W.fade = 12; } WARTET = null; } return alt(); }; }
{ const alt = zeichneWelt; zeichneWelt = function () { if (!WARTET) return alt(); ctx.fillStyle = '#0a2440'; ctx.fillRect(0, 0, LW, LH); }; }
UBLAND.wartet = () => !!WARTET;
document.addEventListener('DOMContentLoaded', () => { try { const s = laden(); if (s && s.karte) UBLAND.vorab(s.karte); } catch (e) { } });

// ===================================================================
// FARBE: Helligkeit aus dem Bogen durch eine Leiter schicken
// ===================================================================
const FARB = {
  rosa: P3('#2e2458', '#7a3c70', '#bc6488', '#de96a6', '#f2c8c4', '#fff0e4'), orange: P3('#30264c', '#84484c', '#c4745a', '#e6a478', '#f6d0a4', '#fff2d8'), gelb: P3('#2a304c', '#6e6242', '#ac9050', '#d4b870', '#eedca0', '#fffae0'), lila: P3('#22265c', '#50508e', '#8078b4', '#a8a0d0', '#d2c8e8', '#f8f2ff'),
  tuerkis: P3('#123454', '#22687c', '#409498', '#78bcb4', '#b4e0d0', '#f0fff4'), rot: P3('#322450', '#80324e', '#ba5458', '#dc8472', '#f4b8a0', '#ffead8'), creme: P3('#4a4c70', '#848494', '#b4acac', '#d8cec0', '#f0e8d6', '#fffdf2'), blau: P3('#162c5c', '#305890', '#5484b8', '#84b0d6', '#bcdaee', '#f4fcff'),
};
const leiterVon = (f) => Array.isArray(f) ? f : FARB[f] || KORALLE[f], misch = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const vonLeiter = (P, v) => { const t = klemm(v, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, t | 0), f = t - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
// um: gespiegelt. hell: Zuschlag auf die Helligkeit
const farb = (name, f, um, hell) => { const P = leiterVon(f); return gemerkt('f' + name + (Array.isArray(f) ? hashStr(String(f)) : f) + (um ? 'u' : '') + (hell || ''), () => {
  const im = lesen(T[name]), d = im.data, F = []; for (let i = 0; i < 256; i++) F.push(vonLeiter(P, i / 255 + (hell || 0))); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const q = F[d[i]]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
  const [c, X] = neu(im.width, im.height); X.putImageData(im, 0, 0); if (!um) return c; const [s, Y] = neu(im.width, im.height); Y.translate(im.width, 0); Y.scale(-1, 1); Y.drawImage(c, 0, 0); return s; }); };
// Fertig bemalte Stücke eine Spur ins Wasser tauchen: weniger Farbkraft, ein Hauch Blau, unten dunkler
const getaucht = (c, w, o) => { o = o || {}; const im = lesen(c), d = im.data, D = o.ton || [64, 116, 168], h = im.height; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const g = d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15, y = (i >> 2) / im.width / h, t = w + (o.unten || 0) * Math.max(0, y - 0.55) * 2; for (let j = 0; j < 3; j++) d[i + j] = (d[i + j] + (g - d[i + j]) * w * 1.1) * (1 - t) + D[j] * t * (0.55 + g / 255); } const [n, X] = neu(im.width, h); X.putImageData(im, 0, 0); return n; };
const kopie = (c, um) => { const [n, X] = neu(c.width, c.height); if (um) { X.translate(c.width, 0); X.scale(-1, 1); } X.drawImage(c, 0, 0); return n; };
// Zeile für Zeile zur Seite: unten steht es fest, oben weht es. q in Punkten an der Spitze
const geneigt = (c, q, breit) => { const [n, X] = neu(c.width + (breit || 0) * 2, c.height), h = c.height; for (let y = 0; y < h; y += 2) { const t = 1 - y / h; X.drawImage(c, 0, y, c.width, 2, (breit || 0) + Math.round(q * t * t), y, c.width, 2); } return n; };
// Der Fuß steckt im Boden: Unten deckt eine kleine Sandwehe die letzten Punkte zu, mal mehr, mal weniger. P ist die Farbleiter des Bodens
const SANDF = P3('#8c9ca8', '#b8b8a4', '#d8caa0', '#ead8ac', '#f4e6c0');
function verwehen(c, P, hoch, o) {
  o = o || {}; const im = lesen(c), d = im.data, w = im.width, h = im.height, s = o.saat || 1; for (let x = 0; x < w; x++) { let u = h - 1; while (u >= 0 && d[(u * w + x) * 4 + 3] < 200) u--; if (u < h * (o.ab || 0.6)) continue; const n = Math.round(hoch * (0.35 + rausch2(x, s * 40, 17, 5) * 0.9 + rausch2(x, s * 40, 5, 6) * 0.3)); for (let i = 0; i < n; i++) { const p = ((u - i) * w + x) * 4; if (u - i < 0 || !d[p + 3]) break; const q = vonLeiter(P, 0.86 - i / n * 0.1 + (hashI(x, i, 5) - 0.5) * 0.08 + (i > n - 2 ? 0.12 : 0)); d[p] = q[0]; d[p + 1] = q[1]; d[p + 2] = q[2]; } }
  const [n, X] = neu(w, h); X.putImageData(im, 0, 0); return n;
}

// ===================================================================
// FLÄCHEN: Eine Kachel gibt nur die Oberfläche (heller, dunkler), Form und Schatten rechnet das Spiel, die Farbe kommt aus der Leiter der Karte
// ===================================================================
const STUFEN = 72, tafel = (P) => { const L = []; for (let i = 0; i < STUFEN; i++) L.push(vonLeiter(P, i / (STUFEN - 1)).map(Math.round)); return L; };
// Zwei Proben derselben Kachel, die eine gespiegelt und versetzt, wechseln sich nach einem weichen Rauschen ab, und beide sind leicht verbogen. So wiederholt sich im Bild nichts sichtbar
const probe = () => { const A = korn(64, 9), W1 = korn(32, 6), W2 = korn(32, 7); return (x, y) => { const o = (y & 255) << 8 | x & 255, p = ((y + 77) & 255) << 8 | (x + 31) & 255; let a = x + W1[o] * 26 | 0, b = y + W2[o] * 26 | 0; if (A[o] + W1[p] * 0.14 + (((x * 5 + y * 3) & 7) - 3.5) * 0.007 > 0) { a = 4007 - a; b += 101; } a %= 192; b %= 192; return (b < 0 ? b + 192 : b) * 192 + (a < 0 ? a + 192 : a); }; };
const flaeche = (P, kachel, stark) => { const L = tafel(P), V = BODEN[kachel].v, p = probe(); return (v, x, y) => { const i = (v + V[p(x, y)] * stark) * STUFEN | 0; return L[i < 0 ? 0 : i >= STUFEN ? STUFEN - 1 : i]; }; };

const HB = [0, 0, 0], mischen = (c, D, t) => { HB[0] = c[0] + (D[0] - c[0]) * t; HB[1] = c[1] + (D[1] - c[1]) * t; HB[2] = c[2] + (D[2] - c[2]) * t; return HB; };
function boden(k, V) {
  const w = k.w * 32, h = k.h * 32, H = V.wand, F = abstand(k, c => c === '#', 2), hat = (c) => k.z.some(r => r.includes(c)), P = hat('=') ? abstand(k, c => c === '=' || c === 'D', 2) : null, G = hat(',') ? abstand(k, c => c === ',', 3) : null, sa = V.saat * 37;
  const K70 = korn(64, 1), K30 = korn(32, 2), K9 = korn(8, 3), K4 = korn(4, 4), D = V.dunst, SA = tafel(V.sand), FE = tafel(V.fels), RA = tafel(V.rasen), POL = V.polsterfarben.map(tafel), sandV = BODEN[V.kachel].v, wand = BODEN[V.wandkachel], pr = probe(), blume = V.wandkachel === 'riffwand', hol = (L, v) => { const i = v * STUFEN | 0; return L[i < 0 ? 0 : i >= STUFEN ? STUFEN - 1 : i]; }; k.ubF = F;
  const wob = (x, y) => { const o = (y & 255) << 8 | x & 255; return K30[o] * 13 + K9[o] * 4; }, grasAn = (x, y) => { const o = (y & 255) << 8 | x & 255; return lies(G, x, y) + 3 + wob(x, y) * 1.2 + K9[o] * 9 + K70[((y + 50) & 255) << 8 | (x + 200) & 255] * 26; }; k.ubGras = G ? grasAn : null;
  return UBMAL.ganz(w, h, (x, y) => {
    const o = (y & 255) << 8 | x & 255, gr = K70[((y + 130) & 255) << 8 | (x + 70) & 255], d = lies(F, x, y) + wob(x, y), i = pr(x, y);
    if (d > 0) {
      const e = lies(F, x, y + H) + wob(x, y + H), l = wand.v[i], q = i * 4, bunt = blume && wand.d[q] > wand.d[q + 1], zone = POL[(K70[((y >> 1) + sa & 255) << 8 | (x >> 1) + 90 & 255] + 0.5) * POL.length * 1.6 % POL.length | 0];
      if (e <= 0) {                                  // die Kante von vorn: unten im Schatten und halb im Sand, oben ein heller Saum
        const s = H * d / (d - e), t = s / H; if (s < 2.5 + K9[o] * 9 + K30[o] * 8) return hol(SA, 0.42 + s * 0.03 + sandV[i] * 0.04); return hol(bunt ? zone : FE, 0.15 + t * 0.3 + l * 0.1 + (t > 0.86 ? 0.14 : 0) + K30[o] * 0.08);
      }
      const n = Math.min(d, e), c = hol(bunt ? zone : FE, 0.45 + l * 0.13 + K70[o] * 0.2 + (e < 3 ? 0.18 : 0) - (n > 10 ? 0.06 : 0)), t = weich((n - 30) / 150) * 0.8; return t > 0.02 ? mischen(c, D, t) : c;
    }
    // Sand: Dünung aus der Kachel, große sanfte Flecken, am Fuß des Riffs dunkler und bucklig angeweht, dazu der weiche Schatten der Kante
    const gg = P ? lies(P, x, y) + wob(x, y) * 0.7 : -99; let v = 0.6 + K70[o] * 0.2 + gr * 0.12 + K4[o] * 0.03 + sandV[i] * (gg > 0 ? 0.03 : 0.052); if (gg > -8) v += 0.1 * weich((gg + 8) / 18);
    const sch = lies(F, x - 5, y - 13) + wob(x - 5, y - 13); if (sch > -4) v -= 0.17 * Math.min(1, (sch + 4) / 11); if (d > -12) v += d > -3.5 ? -0.15 : 0.05 * (1 + d / 12);
    if (G) { const q = grasAn(x, y); if (q > -2 + K4[o] * 8) return hol(RA, 0.3 + K9[o] * 0.36 + K30[o] * 0.3 + Math.min(0.12, q / 160) - (sch > 0 ? 0.12 : 0) + (q < 4 ? 0.12 : 0)); if (q > -13) v -= 0.12 * (1 + q / 13); }
    const li = Math.abs(K30[((y + (K70[o] * 40 | 0)) & 255) << 8 | (x + 90) & 255] + K30[((y + 60) & 255) << 8 | (x + (gr * 50 | 0)) & 255]); if (li < 0.05 && V.netz) v += (0.05 - li) * V.netz * (sch > 0 ? 0.3 : 1);      // das Netz aus Licht, das die Wellen auf den Grund malen
    const kr = hashI(x >> 1, y >> 1, 14); if (kr > 0.9965) v += 0.16; else if (kr < 0.0022) v -= 0.2; return hol(SA, v);
  });
}

// ===================================================================
// WUCHS
// ===================================================================
const kor = (art, f, n, st) => { const [a, g] = [T['kor_' + art + (n & 1) + '_m'] ? art : 'geweih', n > 7 ? 's' : n > 3 ? 'g' : 'm'], b = farb('kor_' + a + (n & 1) + '_' + g, f, n & 2); if (st === undefined || !['anemone', 'faecher', 'finger', 'strauch'].includes(a)) return b; return gemerkt('korst' + a + (n & 15) + f + st, () => geneigt(b, (st - 1.5) * (a === 'anemone' ? 3 : 1.6) * (g === 'g' ? 1.5 : 1), 6)); };
const HALMF = P3('#0e3440', '#1c5450', '#34765c', '#5c9a68', '#96bc7c', '#d8e4a8'), NEIG = [-3.4, -1.2, 1.2, 3.4, 8, 12.5], leiterName = (P) => P ? hashStr(String(P)) : '';
const halm = (i, P, hell) => farb('halm' + (i & 3), P || HALMF, i & 4, hell);
const M = {
  koralle: kor,
  tang: (n, hoch, st) => gemerkt('tang' + (n & 1) + '_' + hoch + '_' + st, () => { const h = [66, 90, 114].reduce((a, q) => q <= hoch + 4 ? q : a, 66), b = farb('tang' + (n & 1) + '_' + h, n & 1 ? TANG[0] : TANG[1], n & 2), [c, X] = neu(46, hoch + 6), g = geneigt(b, (st - 1.5) * 4, 0); X.drawImage(g, Math.round(23 - g.width / 2), hoch + 6 - h); return c; }),
  halme: (n, st, P) => gemerkt('halme' + (n & 7) + '_' + st + leiterName(P), () => { const [c, X] = neu(44, 46); for (let i = 0; i < 7; i++) { const b = halm(n * 3 + i * 5, P, (hashI(i, n, 3) - 0.6) * 0.16), g = geneigt(b, NEIG[st] * 1.1, 14); X.drawImage(g, Math.round(2 + (i * 3 % 7) * 5.4 + hashI(i, n, 4) * 3 - g.width / 2 + 4), 46 - g.height - 14 + i * 2 + (i > 5 ? 2 : 0)); } return c; }),
  // Vier Büschel nebeneinander, dahinter vier dunklere. Am Rand der Wiese stehen kürzere, so läuft sie aus
  streifen: (n, m, st, P) => gemerkt('streif' + (n & 7) + '_' + m + '_' + st + leiterName(P), () => { const [c, X] = neu(64, 40), hell = st > 3 ? 0.13 : 0; for (const r of [0, 1]) for (let i = 0; i < 4; i++) if (m >> i & 1) { const rand = !(m >> (i - 1) & 1 || i === 0) || !(m >> (i + 1) & 1 || i === 3), z = hashI(i + r * 5, n & 7, 21), b = halm(i * 3 + n * 5 + r * 2, P, Math.round((r ? 0 : -0.14) * 50 + (z - 0.5) * 8 + hell * 50) / 50), g = geneigt(b, NEIG[st], 14), s = rand ? 0.72 : 1, w = Math.round(g.width * s), h = Math.round(g.height * s); X.drawImage(g, Math.round(16 + i * 8 + (r ? 0 : 4) + (z - 0.5) * 5 - w / 2), Math.round(39 - (r ? 0 : 6) - hashI(i, n & 7, 22 + r) * 4 - h), w, h); } return c; }),
  boden, flaeche: (P, art) => flaeche(P, ...FLAECHE[art]), riff: {}, wahl: {}, bild(key) { for (const [r, fn] of BILD) { const t = r.exec(key); if (t) return fn(...t.slice(1)); } },
};
const TANG = [P3('#26361c', '#48582a', '#74803c', '#a4a854', '#d0cc7c', '#f4ecb4'), P3('#123a40', '#24584c', '#40785a', '#6c9c6c', '#a4c48c', '#dcecb8')];
const FLAECHE = { sims: ['tiefenfels', 0.075], tief: ['schwarzfels', 0.08], wand: ['schwarzfels', 0.085], sand: ['blasssand', 0.055], stein: ['schwarzfels', 0.09], gras: ['tangwand', 0.05], weg: ['blasssand', 0.03] };

// Farbzonen statt Konfetti: Ein Rauschen teilt die Karte in Gegenden, in jeder führt eine Farbe, die anderen mischen sich nur ein. So liest sich der Rand als Riff und nicht als bunter Rahmen
const WUCHSART = { hoch: ['faecher', 'geweih', 'orgel', 'strauch'], halb: ['becher', 'finger', 'tisch', 'anemone', 'strauch', 'geweih'], flach: ['kissen', 'hirn', 'anemone', 'kissen'] };
function riffwuchs(k, x, y, L, V) {
  const F = k.ubF, Z = V.zonen;
  for (let i = 0; i < 3; i++) {
    const px = x * 32 + 2 + hashI(x, y, 40 + i) * 28, py = y * 32 + 2 + i * 10 + hashI(x, y, 44 + i) * 9, d = lies(F, px, py); if (d < 5 || lies(F, px, py + V.wand) < -5) continue; const ferne = Math.min(0.72, Math.max(0, (d - 34) / 170)); if (hashI(x, y, 48 + i) > V.dicht * (d < 70 ? 1 : 0.72)) continue;
    let raum = 0; while (raum < 160 && lies(F, px, py - raum) > 0) raum += 8; raum += 5; const q = hashI(x, y, 52 + i), z = hashI(x, y, 31 + i), g = rausch2(x * 8 + 40, y * 8, 46, V.saat + 5) * 0.8 + rausch2(x * 8, y * 8 + 90, 20, V.saat + 6) * 0.2, zone = Z[Math.min(Z.length - 1, Math.max(0, (g - 0.22) / 0.56 * Z.length | 0))], f = zone[q < 0.62 ? 0 : q < 0.86 ? 1 : 2];
    if (hashI(x, y, 60 + i) < V.tang && raum > 76) { const h = raum > 122 ? 114 : raum > 98 ? 90 : 66, n = (x + y) & 1; L.push(regt({ x: Math.round(px - 23), t: Math.round(py - h - 4), y: Math.round(py), extra: true, fuss: 9 }, () => UBMAL.dunst(M.tang(n, h, UBMAL.wiege(x, y)), ferne, V.dunst))); continue; }
    const gross = z > 0.56 && raum > 92 && d > 18, klein = d < 11 || z < 0.2 || i === 2, A = (V.arten || WUCHSART)[raum > 60 && !klein ? 'hoch' : raum > 44 ? 'halb' : 'flach'], a = A[Math.floor(hashI(x, y, 68 + i) * A.length)], n = (Math.floor(z * 97) & 3) + (gross ? 4 : klein ? 8 : 0), wo = UBMAL.dunst(kor(a, f, n), ferne, V.dunst); if (wo.height > raum + 4) continue;
    const D = { x: Math.round(px - wo.width / 2), t: Math.round(py + 4 - wo.height), y: Math.round(py), extra: true, fuss: wo.width * 0.42 }; if (ferne < 0.4 && ['anemone', 'finger', 'faecher'].includes(a)) { D.x -= 6; regt(D, () => UBMAL.dunst(kor(a, f, n, UBMAL.wiege(x, y)), ferne, V.dunst)); } else D.b = wo; L.push(D);
  }
  return true;
}
const regt = (D, fn) => Object.defineProperty(D, 'b', { enumerable: true, configurable: true, get: fn, set(v) { Object.defineProperty(this, 'b', { value: v, writable: true, configurable: true, enumerable: true }); } });
for (const id of ['ub_riff', 'ub_wiese', 'ub_schiff']) M.riff[id] = riffwuchs;

// Nach dem Bau: Was gewachsen ist, bekommt einen weichen dunklen Fuß auf dem Boden, damit nichts wie abgestellt wirkt
const fleck = () => gemerkt('fleck', () => { const [c, X] = neu(64, 32), g = X.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(18,34,78,0.62)'); g.addColorStop(0.5, 'rgba(18,34,78,0.34)'); g.addColorStop(1, 'rgba(18,34,78,0)'); X.setTransform(1, 0, 0, 0.5, 0, 0); X.fillStyle = g; X.fillRect(0, 0, 64, 64); return c; });
function nacharbeit(k, t) { const X = t.boden[0].getContext('2d'), b = fleck(); for (const o of t.dinge) if (o.fuss) { const r = o.fuss + 5; X.drawImage(b, Math.round(o.x + o.b.width / 2 - r), Math.round(o.y - r * 0.42), Math.round(r * 2), Math.round(r * 0.95)); } }

// ===================================================================
// EINZELSTÜCKE nach ihrem Namen aus stoff()
// ===================================================================
const schattenUnter = (X, x, y, rx, ry, a) => { X.save(); X.globalAlpha = a || 1; X.drawImage(fleck(), Math.round(x - rx), Math.round(y - ry), Math.round(rx * 2), Math.round(ry * 2)); X.restore(); };
const stelleAuf = (X, b, x, y) => X.drawImage(b, Math.round(x - b.width / 2), Math.round(y - b.height));
const PFEIF = ['rosa', 'orange', 'gelb', 'tuerkis', 'lila', 'rosa', 'orange', 'gelb', 'tuerkis', 'lila', 'rosa'], PH = [70, 84, 98, 108, 118, 104, 118, 108, 98, 84, 70];
const LAMPE = P3('#26321c', '#46521f', '#74742c', '#c08a34', '#f4c45c', '#fff2b4'), FARN = [P3('#22300c', '#44521a', '#6e782c', '#a09c44', '#cec270', '#f4e8ac'), P3('#16342c', '#2c5a40', '#4c8050', '#80a862', '#bcd084', '#f0f0b8'), P3('#30280e', '#584a1c', '#86723a', '#b49c58', '#d8c484', '#f8ecbc')];
const STAMM = [FARN[0], P3('#1c3018', '#385428', '#5e7838', '#90a04c', '#c4c874', '#f0eeb0'), FARN[2]], AS = [0, 72, 116, 112];      // AS: Kopf und Hals der Alten im Bild
const panzer = () => gemerkt('alte', () => { const im = lesen(getaucht(T.alte, 0.08)), d = im.data, w = im.width; for (let y = 60; y < 184; y++) for (let x = 0; x < 115; x++) if (y > 68 + (x - 73) * 0.57 || x < 72) d[(y * w + x) * 4 + 3] = 0; const [c, X] = neu(w, im.height + 8); schattenUnter(X, 252, 206, 170, 96, 0.9); const [b, Y] = neu(w, im.height); Y.putImageData(im, 0, 0);
  const s = lesen(b), e = s.data; for (let y = 262; y < im.height; y++) for (let x = 0; x < w; x++) { const t = (y - 262) / 76 + (rausch2(x, y, 11, 5) - 0.5) * 0.7 + (rausch2(x, y, 4, 6) - 0.5) * 0.2; if (t > 0.42) e[(y * w + x) * 4 + 3] *= Math.max(0, 1 - (t - 0.42) * 4); } Y.putImageData(s, 0, 0); X.drawImage(b, 0, 0); return c; });      // die vordere Flosse steckt zur Hälfte im Sand
const kopfDerAlten = (z) => { const [c, X] = neu(116, 112), g = getaucht(T.alte, 0.08), im = lesen(g), d = im.data, w = im.width, [q, Y] = neu(116, 112); for (let y = 0; y < im.height; y++) for (let x = 0; x < w; x++) if (!(x < 115 && y < 184 && y > 60 && (y > 68 + (x - 73) * 0.57 || x < 72))) d[(y * w + x) * 4 + 3] = 0; const [a, Z] = neu(w, im.height); Z.putImageData(im, 0, 0); Y.drawImage(a, -AS[0], -AS[1]); schattenUnter(X, 48, 84, 44, 16, 0.8); X.drawImage(q, 0, 0);
  if (z) { const e = z > 1 ? 7 : 3.4; for (let y = -8; y < 9; y++) for (let x = -10; x < 11; x++) { const r = (x / 10) ** 2 + (y / e) ** 2; if (r > 1) continue; const p = Math.hypot(x / 5.4, y / 6.4); X.fillStyle = r > 0.76 ? '#26321f' : p < 0.55 ? '#141a22' : p < 1 ? (y < -2 ? '#a86c28' : '#e8b04c') : '#f4eed2'; X.fillRect(34 + x, 42 + y, 1, 1); } X.fillStyle = '#ffffff'; X.fillRect(31, 40 - (z > 1 ? 2 : 0), 2, 2); } return c; };
const BUCHST = { Z: '11111000010001000100010001000011111', U: '10001100011000110001100011000101110', G: '01110100011000010111100011000101110', A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', E: '11111100001000011110100001000011111' };
function rumpf() {
  const [c, X] = neu(872, 416), s = getaucht(T.schiff, 0.1, { unten: 0.12, ton: [72, 100, 150] }), x0 = 61, y0 = -72; schattenUnter(X, 440, 374, 400, 26, 1);
  const rohr = P3('#28243c', '#4c4a60', '#7c7c8c', '#b4b4b4', '#e4e0d0'); for (let x = 806; x < 862; x++) for (let y = -11; y < 12; y++) { const r = x < 846 ? 11 - (x > 838 ? (x - 838) * 0.4 : 0) : 7.5; if (Math.abs(y) > r) continue; const q = vonLeiter(rohr, Math.abs(y) > r - 1.4 ? 0.04 : 0.62 - y / r * 0.36 - ((x % 17) < 2 ? 0.16 : 0)); X.fillStyle = 'rgb(' + q.map(Math.round) + ')'; X.fillRect(x, 119 + y, 1, 1); }
  X.drawImage(s, x0, y0);
  // der Name, auf dem Kopf, vom Salz angefressen
  [...'ZUGABE'].forEach((z, i) => { const p = BUCHST[z], g = 6, lx = 612 - i * 46; for (const [d, hell] of [[2, 0], [0, 1]]) for (let j = 0; j < 35; j++) if (p[j] === '1') for (let u = 0; u < 36; u++) { const ax = lx - (j % 5) * g + d + u % 6, ay = 236 - Math.floor(j / 5) * g + d + (u / 6 | 0), n = rausch2(ax, ay, 5, 8) * 0.6 + rausch2(ax, ay, 17, 9) * 0.4; if (n > 0.68) continue; X.globalAlpha = hell ? 0.94 : 0.6; X.fillStyle = hell ? (n > 0.56 ? '#d8b89c' : n > 0.4 ? '#ecd8b8' : '#f8ecd0') : '#5c1c30'; X.fillRect(ax, ay, 1, 1); } }); X.globalAlpha = 1;
  return angeweht(c, 372, SCHIFFSAND, [[435, 78]]);
}
// Sand läuft in Buckeln vor dem Fuß eines großen Stücks auf. frei: [Mitte, halbe Breite], dort bleibt es offen
function angeweht(c, fuss, P, frei) { const X = c.getContext('2d'), im = X.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width; for (let x = 0; x < w; x++) { let da = false; for (let y = fuss - 30; y < fuss; y += 3) if (d[(y * w + x) * 4 + 3] > 250) da = true; if (!da) continue; let e = Math.min(1, x / 60, (w - x) / 60); for (const [m, b] of frei || []) e *= weich((Math.abs(x - m) - b) / 46); if (e < 0.03) continue; const o = fuss - (4 + rausch2(x, 3, 46, 5) * 17 + rausch2(x, 5, 13, 6) * 5) * e, u = fuss + 9 * e + rausch2(x, 9, 15, 4) * 5; for (let y = Math.round(o); y < u && y < c.height; y++) { const p = (y * w + x) * 4, q = vonLeiter(P, 0.8 - (y - o) * 0.006 + (y < o + 2 ? 0.1 : 0) + (rausch2(x, y, 14, 3) - 0.5) * 0.12), a = Math.min(1, (u - y) / 8); for (let i = 0; i < 3; i++) d[p + i] = d[p + i] * (1 - a) * (d[p + 3] / 255) + q[i] * (d[p + 3] ? a + (1 - a) * (1 - d[p + 3] / 255) : 1); d[p + 3] = Math.max(d[p + 3], a * 255); } } X.putImageData(im, 0, 0); return c; }
const SCHIFFSAND = P3('#94869c', '#b0a2a8', '#ccbaa8', '#e0ceb0', '#ecdfc0', '#f6ecd4', '#fffaea');
function altmuschel(auf) {
  const [c, X] = neu(232, 196), b = getaucht(T.altmuschel, 0.14, { ton: [110, 120, 190] }), x0 = 116 - 110, y0 = 2; schattenUnter(X, 116, 176, 112, 20, 0.9); if (auf === 1) { X.drawImage(b, x0, y0); return c; }
  if (!auf) { const im = lesen(b), d = im.data; for (let i = 0; i < d.length; i += 4) { const x = (i >> 2) % im.width; if (x > 86 && x < 136 && d[i] > 170 && d[i] > d[i + 2] * 1.18) { const l = (d[i] + d[i + 1]) / 510; d[i] = 34 + l * 40; d[i + 1] = 28 + l * 34; d[i + 2] = 66 + l * 52; } } const [q, Y] = neu(im.width, im.height); Y.putImageData(im, 0, 0); X.drawImage(q, x0, y0); return c; }
  const W2 = 27; for (let y = 24; y < 172; y++) { const t = (y - 98) / 76, r = Math.sqrt(Math.max(0, 1 - t * t)) * (W2 + 14); for (let x = -r; x < r; x++) { const q = vonLeiter(P3('#7c4a94', '#c07cb0', '#f0b8c4', '#ffe6cc', '#fffbe8'), 1 - Math.hypot(x / (r + 1), t) * 0.86); X.fillStyle = 'rgb(' + q.map(Math.round) + ')'; X.fillRect(Math.round(116 + x), y, 1, 1); } }
  X.drawImage(b, 0, 0, 110, b.height, x0 - W2 + 21, y0, 110, b.height); X.drawImage(b, 110, 0, b.width - 110, b.height, 116 + W2 - 21, y0, b.width - 110, b.height);
  for (let y = -17; y < 18; y++) for (let x = -17; x < 18; x++) { const r = Math.hypot(x, y); if (r > 17) continue; const q = vonLeiter(P3('#a8642c', '#e0a04c', '#f8d484', '#fff2c4', '#fffef0'), r > 16 ? 0.1 : 0.78 - (x + y) / 52 - r / 60); X.fillStyle = 'rgb(' + q.map(Math.round) + ')'; X.fillRect(116 + x, 112 + y, 1, 1); } X.fillStyle = '#ffffff'; X.fillRect(108, 102, 5, 4); return c;
}
const muschelZu = (f) => { const b = farb('muschel_zu', f), [c, X] = neu(108, 92); schattenUnter(X, 54, 78, 46, 13, 0.9); X.drawImage(b, Math.round(54 - b.width / 2), 6); return verwehen(c, SANDF, 8, { saat: 3, ab: 0.8 }); };
const muschelOffen = (q, f) => { let b = getaucht(T.muschel_offen, 0.12); if (f) b = getaucht(b, 0.24, { ton: f }); const [c, X] = neu(108, 92), h = Math.round(b.height * q); schattenUnter(X, 54, 80, 48, 13, 0.9); X.drawImage(b, 0, 0, b.width, b.height, Math.round(54 - b.width / 2), 89 - h, b.width, h); return verwehen(c, SANDF, 7, { saat: 4, ab: 0.8 }); };
const lochMitte = () => { const [c, X] = neu(208, 154), b = getaucht(T.abgrund, 0.2, { ton: [40, 96, 150] }); X.drawImage(b, Math.round(104 - b.width / 2), 6); return c; };
const BILD = [
  [/^ub_pfeife(\d+)(a?)$/, (i, an) => { const h = PH[i], g = h < 92 ? 84 : h < 107 ? 104 : 124, b = farb('pfeife_' + g, PFEIF[i], i & 1, an ? 0.12 : 0), [c, X] = neu(Math.max(76, b.width + 4), h + 16), W1 = c.width; schattenUnter(X, W1 / 2, h + 9, W1 * 0.48, 9, 0.9); stelleAuf(X, b, W1 / 2, h + 13); if (an) { const g2 = X.createRadialGradient(W1 / 2, h + 16 - g, 1, W1 / 2, h + 16 - g, 26); g2.addColorStop(0, 'rgba(255,246,196,0.85)'); g2.addColorStop(1, 'rgba(255,240,170,0)'); X.fillStyle = g2; X.fillRect(0, 0, W1, 60); } return verwehen(c, SANDF, 6, { saat: +i + 1, ab: 0.8 }); }],
  [/^ub_grosstisch$/, () => { const [c, X] = neu(212, 152), b = getaucht(T.tisch, 0.16); schattenUnter(X, 106, 134, 96, 18, 1); stelleAuf(X, b, 106, 146); for (const [a, f, n, x, y] of [['geweih', 'lila', 9, 44, 50], ['strauch', 'orange', 8, 74, 40], ['becher', 'gelb', 8, 126, 38], ['faecher', 'rosa', 9, 156, 44], ['kissen', 'creme', 8, 96, 56], ['finger', 'rot', 9, 176, 54], ['hirn', 'gelb', 9, 136, 58]]) { schattenUnter(X, x, y - 1, 15, 4, 0.8); stelleAuf(X, kor(a, f, n), x, y); } return verwehen(c, SANDF, 9, { saat: 7, ab: 0.85 }); }],
  [/^ub_korallentor$/, () => { const b = getaucht(T.tor, 0.14), [c, X] = neu(b.width, 230); schattenUnter(X, 44, 220, 44, 9, 0.9); schattenUnter(X, b.width - 44, 220, 44, 9, 0.9); stelleAuf(X, b, b.width / 2, 228); return verwehen(c, SANDF, 9, { saat: 9, ab: 0.9 }); }],
  [/^ub_loch$/, lochMitte], [/^ub_lochmaske$/, () => { const im = lesen(lochMitte()), d = im.data; for (let i = 0; i < d.length; i += 4) { const y = (i >> 2) / 208 | 0, tief = d[i + 3] && d[i + 2] > d[i] + 40 && d[i] < 74 && d[i + 1] < 130; void y; d[i + 3] = tief ? 255 : 0; } const [c, X] = neu(208, 154); X.putImageData(im, 0, 0); return c; }],
  [/^ub_riesenmuschel(\d)$/, (n) => +n ? muschelOffen(+n > 1 ? 1 : 0.93) : muschelZu('creme')], [/^ub_dicke(\d)$/, (n) => +n ? muschelOffen(0.9, [120, 100, 170]) : muschelZu('lila')],
  [/^ub_altpanzer$/, () => { const c = panzer(); c.versatz = [-10, -22]; return c; }], [/^ub_altkopf(\d)$/, (z) => kopfDerAlten(+z)],
  [/^ub_stamm(\d)_(\d+)$/, (n, h) => { const [c, X] = neu(124, +h + 14), b = farb('stamm' + n + '_' + h, STAMM[n]); schattenUnter(X, 62, +h + 7, 24, 7, 0.9); stelleAuf(X, b, 62, +h + 10); return c; }],
  [/^ub_farn(\d)$/, (n) => { const [c, X] = neu(78, 58); schattenUnter(X, 39, 52, 26, 6, 0.8); stelleAuf(X, farb('farn' + n, FARN[n]), 39, 57); return c; }],
  [/^ub_lampentang(\d)$/, (n) => { const [c, X] = neu(40, 70); stelleAuf(X, farb('tang' + (n & 1) + '_66', LAMPE, 0, 0.1), 20, 69); return c; }],
  [/^ub_strang(\d+)_(\d+)$/, (n, h) => { const v = T.vorhang, [c, X] = neu(18, +h + 6), x = 2 + (n * 23) % (v.width - 22); X.translate(0, +h + 6); X.scale(1, -1); X.drawImage(getaucht(v, 0.1, { ton: [90, 110, 60] }), x, 0, 14, Math.min(v.height, +h + 4), 2, 0, 14, +h + 4); const im = X.getImageData(0, 0, 18, +h + 6), d = im.data; for (let y = 0; y < im.height; y++) { const t = y / 26, e = t < 1 ? 7 * Math.sqrt(t) : 7; for (let a = 0; a < 18; a++) if (Math.abs(a - 8.5 - Math.sin(y / 17 + +n) * 1.2) > e) d[(y * 18 + a) * 4 + 3] = 0; } X.putImageData(im, 0, 0); return c; }],
  [/^ub_webstuhl$/, () => { const b = getaucht(T.webstuhl, 0.1, { ton: [96, 116, 80] }), [c, X] = neu(236, 200); schattenUnter(X, 118, 190, 104, 13, 1); stelleAuf(X, b, 118, 194); c.fisch = -36; return verwehen(c, M.wahl.ub_tang.sand, 7, { saat: 5, ab: 0.9 }); }],
  [/^ub_steigmuschel$/, () => { const b = T.steig, [c, X] = neu(b.width + 4, b.height + 6); schattenUnter(X, c.width / 2, c.height - 22, c.width / 2, 24, 0.8); X.drawImage(getaucht(b, 0.1), 2, 1); return c; }],
  [/^ko_rumpf$/, rumpf], [/^ko_leck$/, () => { const [c, X] = neu(136, 120); void X; return c; }],
  [/^ko_schraube(\d+)$/, (n) => { const [c, X] = neu(150, 150), b = getaucht(T.schraube, 0.1); X.translate(75, 75); X.rotate(n / 16 * Math.PI * 2 / 3); X.drawImage(b, -NABE[0], -NABE[1]); return c; }],
  [/^ko_schlot(\d)$/, (n) => { const [c, X] = neu(74, 122), b = getaucht(T['schlot' + [3, 2, 1][n]], 0.14, { ton: [84, 104, 150] }); schattenUnter(X, 37, 113, 34, 9, 1); stelleAuf(X, b, 37, 119); return verwehen(c, SCHIFFSAND, 8, { saat: +n + 2, ab: 0.85 }); }],
  [/^ko_spalt(\d)$/, (n) => { const [c, X] = neu(68, 48); X.drawImage(kopie(T.spalte, n & 1), Math.round(34 - T.spalte.width / 2), 1); return c; }],
  [/^ko_altmuschel(\d)$/, (n) => altmuschel(+n)],
];
const NABE = [61, 43];

// ===================================================================
// STIMMUNG je Karte: Buntriff warm und hell mit Lichtnetz, Wogenwiese kühl und weit in Blaugold, Tangwald grün und golden, das Schiff im Abendsand
// ===================================================================
const ZW = { warm: ['rosa', 'orange', 'creme'], kuehl: ['lila', 'blau', 'rosa'], gruen: ['tuerkis', 'creme', 'blau'], sonne: ['gelb', 'orange', 'tuerkis'] };
Object.assign(M.wahl, {
  ub_riff: { kachel: 'sand', wandkachel: 'riffwand', netz: 1.8, sand: P3('#7c94a4', '#a0aca4', '#c4bc9c', '#d8cca0', '#e6d8ae', '#f0e6c4', '#fbf6e0'), fels: P3('#16264c', '#24406a', '#38607e', '#548492', '#7ca8a6', '#b0ccbc', '#e0ead4'), rasen: P3('#143c48', '#1e5450', '#30705a', '#4c8c66'), dunst: [44, 108, 156], zonen: [ZW.kuehl, ZW.gruen, ZW.warm, ZW.sonne, ZW.warm], polsterfarben: [FARB.rosa, FARB.tuerkis, FARB.lila, FARB.orange], dicht: 0.86, tang: 0.08, arten: null },
  ub_wiese: { kachel: 'sand', wandkachel: 'riffwand', netz: 0.9, sand: P3('#5c88a0', '#84a8ac', '#a8c0ac', '#c4d0b0', '#d8dcb8', '#e8eacc', '#f8f8e4'), fels: P3('#1a4458', '#2a5e66', '#427c74', '#649a80', '#90b68e', '#bcd0a4', '#e4ecc8'), rasen: P3('#1c4c58', '#2a666a', '#427e74', '#649a80'), halm: P3('#1c4a5a', '#30706e', '#549080', '#8cb48c', '#c8d4a0', '#f4f0c8'), dunst: [76, 152, 186], zonen: [ZW.sonne, ZW.gruen, ZW.sonne], polsterfarben: [FARB.gelb, FARB.creme, FARB.tuerkis], dicht: 0.42, tang: 0.2, arten: null },
  ub_tang: { kachel: 'waldgrund', wandkachel: 'tangwand', netz: 0, sand: P3('#424a2c', '#5c6238', '#787a48', '#94905a', '#aea66e', '#c6bc86', '#ddd2a4', '#f0e8c4'), fels: P3('#18240f', '#2a381a', '#424f26', '#626a34', '#8a8a4a', '#b4ac68', '#dcd09a'), rasen: P3('#26380e', '#3c4c16', '#586426', '#78783a'), halm: P3('#26340e', '#465018', '#707426', '#a09a40', '#ccc068', '#f4e8a8'), dunst: [58, 104, 88], polsterfarben: [FARB.gelb, FARN[1]] },
  ub_schiff: { kachel: 'schiffssand', wandkachel: 'riffwand', netz: 1.1, sand: SCHIFFSAND, fels: P3('#2a2648', '#423c62', '#605a7c', '#847e96', '#aaa4ae', '#cec8c4', '#ece6dc'), rasen: P3('#7c5434', '#98703e', '#b48c4c', '#cca85e'), halm: P3('#7c4c2c', '#a4703a', '#c89848', '#e0bc68', '#f0d894', '#fdf4d0'), dunst: [96, 124, 172], zonen: [ZW.warm, ['creme', 'orange', 'rosa'], ['rot', 'creme', 'lila']], polsterfarben: [FARB.creme, FARB.orange, FARB.rot], dicht: 0.72, tang: 0.1, arten: null },
});
}
