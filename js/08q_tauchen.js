'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Tauchen. Abstieg und Aufstieg, die Blase, Licht und Klang unter Wasser, und was jedes Alte dort unten tut
// Nach außen geht nur TAUCHEN. Karten: js/05m_*.js, Aussehen: js/08q_unterblau.js (UBMAL)
//
// TAUCHEN.unten(k), nass(k), blase(k)      in Unterblau überhaupt / von Wasser umgeben / mit Blase um die Leute
// TAUCHEN.takt()                           der Atem des Meeres, 0 bis 1 in acht Sekunden. Von 0 bis 0.25 steigen überall Blasen, was leuchtet, leuchtet dann heller
// TAUCHEN.atem()                           dasselbe als weiche Welle, 1 mitten im Ausatmen, sonst 0
// TAUCHEN.wer()                            die Kreatur, die unten neben einem schwimmt, oder null
// TAUCHEN.stellen                          die dunklen Stellen oben und die Steigblasen unten. Eine neue Verbindung ist eine neue Zeile hier und eine in WEG_STEGE (js/08m_karte.js)
// TAUCHEN.runter(ziel, x, y, o), rauf(...) die beiden Tauchbilder samt Kartenwechsel. o: { w: Kreatur, lang: true }
// TAUCHEN.stimmung(k, kx, ky, dunkel)      Blauton, Lichtbahnen, Lichtnetz, Staub und Blasen. Stellt man an der Karte ein:
//   blau 0 bis 0.4      Stärke des Blautons       glueh [[x, y, Punkte]]  warme Löcher darin       bahnen Zahl der Lichtbahnen (0 bis 5)       netz 0 bis 0.2 Stärke des Lichtnetzes
//   blubb [[x, y], ...] Felder, aus denen es im Atemtakt blubbert, sonst sucht sich das Meer selbst welche. eigenlicht: true  der Raum macht alles selbst
// ===================================================================
const TAUCHEN = {};
{
const nass = (k) => unten(k) && !(typeof k.trocken === 'function' ? k.trocken() : k.trocken), unten = (k) => !!k && k.region === 'unterblau', TAKT = 480;
const klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = (t) => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); }, leinen = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const leiter = (L, n) => { const P = []; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < n; j++) P.push(L[i].map((q, e) => Math.round(q + (L[i + 1][e] - q) * j / n))); P.push(L[L.length - 1]); return P; };
const istFlut = (w) => typIst(WESEN[w.nr], 'flut'), kannTauchen = (w) => WEGKUENSTE.find(g => g.name === 'Tauchgang').kann(WESEN[w.nr]);
let TIER = null;                                     // wer zuletzt mit hinuntergetaucht ist

Object.assign(TAUCHEN, {
  unten, nass, blase: (k) => nass(k) && !k.ohneBlase, takt: () => (bildNr % TAKT) / TAKT, atem: () => { const t = TAUCHEN.takt(); return t < 0.32 ? Math.sin(t / 0.32 * Math.PI) ** 2 : 0; },
  wer() { const T = SP.team; if (!T.length) return null; return istFlut(T[0]) ? T[0] : T.includes(TIER) ? TIER : T.find(w => istFlut(w) && kannTauchen(w)) || T.find(istFlut) || null; },
  // oben: Karte und Mitte der dunklen Stelle. auf: dort taucht man wieder auf. unten: dort kommt man an. steig: die Steigblasen. da: ab wann es die Stelle oben gibt. flag: wird gesetzt, wenn man hier zum ersten Mal aufsteigt
  stellen: [
    { oben: ['inselkette', 12, 18], auf: [12, 19], unten: ['ub_riff', 8, 10], steig: [8, 9], da: () => true },
    { oben: ['wrackbucht', 28, 14], auf: [28, 15], unten: ['ub_schiff', 30, 7], steig: [30, 6], da: () => fl('ub_auf_schiff'), flag: 'ub_auf_schiff' },
    { oben: ['klippenweg', 27, 12], auf: [27, 13], unten: ['ub_stadt', 46, 9], steig: [46, 8], da: () => fl('ub_auf_stadt'), flag: 'ub_auf_stadt' },
  ],
  steg: ['fundhafen', 27, 19],                       // hierhin trägt die Blase, wenn niemand mehr schwimmen kann
});
const stelleOben = (id) => TAUCHEN.stellen.find(s => s.oben[0] === id && s.da()), stelleUnten = (id) => TAUCHEN.stellen.find(s => s.unten[0] === id);

// ===================================================================
// KLEINE BILDER: Blasen, der dunkle Fleck, die Steigblasen
// ===================================================================
// eine Blase von r Punkten Halbmesser, für Schwärme
const blaeschen = (r) => stoff('ub_blaeschen' + r, () => formBild(r * 2 + 2, r * 2 + 2, (x, y) => {
  const a = x - r - 0.5, b = y - r - 0.5, d = Math.hypot(a, b); if (d > r + (r < 4 ? 0.12 : 0.4)) return null; if (r < 2) return [226, 250, 255];
  if (d > r - 0.7) return b < 0 || a < -r * 0.4 ? [234, 252, 255] : [150, 214, 238]; if (r > 2 && a < -r * 0.2 && b < -r * 0.2 && Math.hypot(a + r * 0.42, b + r * 0.42) < r * 0.28) return [255, 255, 255]; return (x + y) & 1 && b > r * 0.3 ? [170, 226, 244] : null;
}));
// die große Blase um eine Figur: b Punkte breit, vier Stellungen, n = 0 bis 3. hinten: der Schimmer hinter der Figur, vorn: Rand und Lichtbögen
const blase = (b, n, vorn) => stoff('ub_blase' + b + n + (vorn ? 'v' : 'h'), () => {
  const s = b + 8, m = s / 2, rx = b / 2 + [0, 0.9, 0, -0.9][n], ry = b / 2 - [0, 0.9, 0, -0.9][n], c = leinen(s, s), X = c.getContext('2d'), im = X.createImageData(s, s), D = im.data;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const a = (x + 0.5 - m) / rx, q = (y + 0.5 - m) / ry, d = Math.hypot(a, q), w = Math.atan2(q, a), p = (y * s + x) * 4, fein = rx * (1 - d); if (fein < -0.6) continue; let f = null, al = 0;
    if (vorn) {
      if (fein < 0.9) { f = w > -2.9 && w < -0.5 ? [246, 254, 255] : w > 0.4 && w < 2.2 ? [176, 236, 250] : [206, 244, 253]; al = 0.9; if (fein < 0) { f = [44, 116, 168]; al = 0.3; } }      // dünner heller Rand
      else if (fein < 2.6) { f = w < 0 ? [178, 226, 255] : [255, 206, 236]; al = 0.2 + 0.12 * Math.sin(w * 3 + n); }                                             // darunter schillert es wie Seife
      else if (d > 0.74 && d < 0.86 && w > -2.62 && w < -1.86) { f = [255, 255, 255]; al = 0.72 * Math.min(1, (w + 2.62) * 6, (-1.86 - w) * 6); }              // der große Lichtbogen links oben
      else if (d > 0.77 && d < 0.84 && w > -1.76 && w < -1.62) { f = [255, 255, 255]; al = 0.66; }                                                              // und sein Punkt
      else if (d > 0.82 && d < 0.89 && w > 0.5 && w < 1.2) { f = [214, 250, 255]; al = 0.42 * Math.min(1, (w - 0.5) * 6, (1.2 - w) * 6); }
    } else { f = [206, 244, 255]; al = 0.05 + 0.17 * Math.max(0, d - 0.35) ** 1.6 * 2.2; if (q < -0.2) al += 0.03; if (fein < 1) al = 0.3; }
    if (f && al > 0) { D[p] = f[0]; D[p + 1] = f[1]; D[p + 2] = f[2]; D[p + 3] = al * 255; }
  } X.putImageData(im, 0, 0); return c;
});
const BREIT = 84, KLEIN = 64;
// Schwarm: n Blasen steigen in einem Feld von b x h Punkten auf. t zählt Bilder, stark 0 bis 1 wie viele zu sehen sind
function schwarm(X, x, y, b, h, n, t, stark, seed) {
  for (let i = 0; i < n; i++) { if (hashI(i, 3, seed) > stark) continue; const v = 0.6 + hashI(i, 1, seed) * 0.9, q = ((t * v + hashI(i, 2, seed) * h) % h) / h, r = 1 + Math.floor(hashI(i, 4, seed) ** 2 * 5 * (0.55 + q * 0.6)), bx = x + (hashI(i, 5, seed) - 0.5) * b * (0.55 + q * 0.5) + Math.sin(t / 13 + i * 1.7) * (1 + q * 3); X.globalAlpha = Math.min(1, q * 8, (1 - q) * 4) * 0.92; X.drawImage(blaeschen(r), Math.round(bx - r - 1), Math.round(y - q * h - r - 1)); }
  X.globalAlpha = 1;
}
// Der dunkle Fleck auf dem Meer: tief unten sieht man es bunt schimmern
const fleckGrund = () => stoff('ub_fleck', () => {
  const w = 136, h = 92, c = leinen(w, h), X = c.getContext('2d'), im = X.createImageData(w, h), D = im.data, P = leiter([[34, 128, 184], [22, 92, 158], [16, 62, 126], [11, 40, 94], [8, 24, 66]], 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (x + 0.5 - w / 2) / 60, b = (y + 0.5 - h / 2) / 38, z = Math.atan2(b, a), d = Math.hypot(a, b) * (1 + 0.05 * Math.sin(z * 5 + 1) + 0.04 * Math.sin(z * 3)) + (rausch2(x, y, 7, 4) - 0.5) * 0.1; if (d > 1.06) continue; const f = tonVon(P, 0.98 - d * 0.92, x, y, 1.2), p = (y * w + x) * 4; D[p] = f[0]; D[p + 1] = f[1]; D[p + 2] = f[2]; D[p + 3] = 255 * klemm((1.06 - d) * 3.4, 0, 1); }
  X.putImageData(im, 0, 0); return c;
});
let FLECK = null;
function fleckBild() {
  const c = FLECK || (FLECK = leinen(136, 92)), X = c.getContext('2d'), u = bildNr, t = TAUCHEN.takt() * TAKT; X.globalAlpha = 1; X.clearRect(0, 0, 136, 92); X.drawImage(fleckGrund(), 0, 0);
  for (let i = 0; i < 13; i++) { const a = hashI(i, 1, 61) * 6.3, d = Math.sqrt(hashI(i, 2, 61)) * 0.58, p = 0.35 + 0.35 * Math.sin(u / 34 + i * 2.1); X.globalAlpha = p; X.fillStyle = ['#ff8ab0', '#ffb45c', '#7cf0d0', '#c49cff', '#ffe88a'][i % 5]; X.fillRect(Math.round(68 + Math.cos(a) * d * 58 + Math.sin(u / 50 + i)), Math.round(48 + Math.sin(a) * d * 36), i % 3 ? 1 : 2, 1); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + u / 210, w = Math.sin(a * 3 - u / 60), hell = Math.max(0, Math.sin(a * 2.5 + u / 75)) ** 2; if (hell < 0.12) continue; const r = 0.93 + w * 0.045; X.globalAlpha = hell * 0.85; X.fillStyle = hell > 0.6 ? '#eafcff' : '#8fdcea'; X.fillRect(Math.round(68 + Math.cos(a) * 60 * r - 2), Math.round(46 + Math.sin(a) * 38 * r), Math.abs(Math.sin(a)) > 0.5 ? 5 : 3, 1); }
  if (t < 150) for (let i = 0; i < 12; i++) { const q = (t - i * 9) / 44; if (q <= 0 || q >= 1) continue; const x = 68 + (hashI(i, 7, 5) - 0.5) * 66, y = 48 + (hashI(i, 8, 5) - 0.5) * 34, r = 1 + Math.round(hashI(i, 9, 5) * 3); X.globalAlpha = 1; if (q < 0.55) X.drawImage(blaeschen(Math.max(1, Math.round(r * (0.4 + q)))), Math.round(x - r - 1), Math.round(y - r - 1 + (1 - q) * 5)); else { X.globalAlpha = (1 - q) * 1.8; X.strokeStyle = '#e8fbff'; X.lineWidth = 1; X.beginPath(); X.ellipse(x, y, (q - 0.4) * 16, (q - 0.4) * 8, 0, 0, 7); X.stroke(); } }
  X.globalAlpha = 1; return c;
}
// Steigblasen: eine Säule, die nie aufhört, aus einer runden Muschel am Boden
const steigMuschel = () => stoff('ub_steigmuschel', () => {
  const { Blatt, P3 } = window.AR_PRUEFUNG.MALZEUG, b = new Blatt(84, 48), M = P3('#5c3a64', '#8c5a8c', '#c088ac', '#e8b8c4', '#fae0d8', '#fffaf0'), I = P3('#1c5c88', '#2c8cb4', '#5cc4d8', '#a8ecec', '#f0ffff');
  b.schatten(43, 38, 40, 9, 0.4);
  b.form(4, 6, 80, 44, (x, y) => { const a = (x + 0.5 - 42) / 37, q = (y + 0.5 - 27) / 15, d = Math.hypot(a, q), w = Math.atan2(q, a), r = 1 + 0.05 * Math.cos(w * 14); if (d > r) return null; return tonVon(M, 0.62 - q * 0.2 - a * 0.1 + Math.cos(w * 14) * 0.13 * Math.min(1, d * 1.4) - (d > r - 0.07 ? 0.22 : 0), x, y, 0.5); });
  b.form(16, 14, 68, 36, (x, y) => { const a = (x + 0.5 - 42) / 25, q = (y + 0.5 - 24) / 9, d = Math.hypot(a, q); return d > 1 ? null : d > 0.86 ? [255, 250, 240] : tonVon(I, 0.95 - d * 0.7 + q * 0.1, x, y, 0.6); });
  b.rand([52, 34, 72]); return b.bild();
});
let SAEULE = null;
function steigBild() {
  const c = SAEULE || (SAEULE = leinen(112, 220)), X = c.getContext('2d'); X.globalAlpha = 1; X.clearRect(0, 0, 112, 220); X.drawImage(stoff('ub_steiglicht', () => { const l = leinen(112, 200), L = l.getContext('2d'); for (let y = 0; y < 200; y++) for (let x = 14; x < 98; x += 2) { const q = Math.abs(x - 55) / 40, a = 0.3 * (1 - q * q) * Math.min(1, y / 120) * weich((196 - y) / 40); if (a > 0) { L.fillStyle = 'rgba(206,248,255,' + a.toFixed(3) + ')'; L.fillRect(x, y, 2, 1); } } return l; }), 0, 0);
  X.drawImage(steigMuschel(), 14, 172); schwarm(X, 56, 200, 52, 196, 46, bildNr * 1.5, 1, 31); return c;
}

// ===================================================================
// DAS TAUCHBILD: Eine Wassersäule von der Seite. Der dunkle Fleck wächst über das Bild, man sinkt, unten öffnet es sich wieder
// ===================================================================
let SZ = null;                                       // { runter, f: 0 bis 1, n, w, ziel, t, von: [x, y], zu: Bilder seit der Ankunft }
const TIEF = 720, WASSER = leiter([[150, 238, 232], [98, 214, 218], [56, 176, 206], [34, 132, 186], [24, 92, 158], [17, 60, 124], [12, 38, 92], [8, 24, 66]], 5);
const licht = (x, y) => { const s = x + y * 0.42; return Math.max(0, Math.sin(s / 41 + Math.sin(s / 97) * 1.6) - 0.35) * Math.exp(-y / 420) * 0.17; };
// Was man unten schon von weitem sieht. Jede Ankunft hat ihr eigenes Bild
function ferne(ziel, x, y) {                         // y von oben des letzten Bildschirms, null = Wasser. Gibt [Schicht 0 bis 2, Licht]
  const berg = (s, g, h, o) => o - rausch2(x + s * 311, 7, g, s) * h - rausch2(x + s * 97, 3, g / 3, s + 4) * h * 0.3;
  if (ziel === 'ub_schiff') { const a = (x - 262) / 176; if (Math.abs(a) < 1) { const k = 168 + a * 20, b = 92 * Math.pow(1 - Math.abs(a) ** 3.2, 0.7); if (y > k - b * 0.62 && y < k + b * 0.5) return [1, (Math.abs(((y - k) % 15 + 15) % 15 - 7) < 1 ? -0.1 : 0) + (y < k - b * 0.62 + 4 ? 0.22 : 0) + (Math.hypot(((x - 100) % 44 + 44) % 44 - 22, y - k - 14) < 5 ? 0.5 : 0)]; } for (const [u, h] of [[196, 66], [252, 74], [306, 60]]) if (Math.abs(x - u - (y - 200) * 0.12) < 11 && y > 190 && y < 190 + h) return [1, -0.06]; }
  if (ziel === 'ub_stadt') for (const [u, v, r, g] of [[238, 226, 54, 0], [150, 240, 34, 1], [104, 250, 26, 2], [326, 238, 38, 1], [386, 250, 28, 2], [196, 246, 22, 2], [288, 250, 20, 1]]) { const a = (x - u) / r, b = (y - v) / (r * 1.25); if (Math.abs(a) < 1 && y < v + 30 && (b > 0 || a * a + b * b < 1)) { const fx = ((x - u) % 15 + 15) % 15, fy = ((y - v) % 17 + 17) % 17; return [1, y > v - r * 0.8 && Math.abs(a) < 0.72 && fx > 5 && fx < 10 && fy > 4 && fy < 11 ? 2 : a < -0.6 ? 0.1 : 0]; } if (g === 0 && Math.abs(x - u) < 1.6 && y < v - r && (y >> 2) % 2) return [1, 0.1]; }
  // vorn heller Sand mit Korallenhügeln, dahinter zwei blasse Bergrücken
  const sand = 268 + Math.sin(x / 70) * 9 + Math.sin(x / 23) * 3; if (y > sand) { const f = (y - sand) / 60 + (((x * 5 + y * 3) % 8) / 8 - 0.5) * 0.4 + (Math.sin((y + Math.sin(x / 19) * 4) / 2.6) > 0.5 ? -0.16 : 0), L = ziel === 'ub_riff' ? [[214, 232, 204], [184, 216, 200], [142, 194, 194], [104, 166, 186]] : [[132, 164, 190], [104, 138, 176], [76, 110, 158], [54, 84, 138]]; return [2, 0, L[klemm(Math.floor(f * 4), 0, 3)]]; }
  // Korallenkuppen auf dem vorderen Rücken, dicht an dicht, jede eine runde Farbe
  for (let i = -1, u = Math.floor(x / 17), b = null, n = 9; i <= 2; i++) { if (i === 2) { if (b) return b; break; } const c = u + i, q = hashI(c, 4, 3), r = 9 + q * 13, mx = (c + 0.3 + hashI(c, 6, 3) * 0.4) * 17, my = 268 + Math.sin(mx / 70) * 9 - hashI(c, 5, 3) * 15 + 4, d = Math.hypot(x - mx, (y - my) * 1.15) / r; if (d < 1 && my < n + 400) { const K = [[232, 112, 156], [244, 156, 92], [164, 126, 226], [236, 208, 104], [84, 200, 190]][Math.floor(hashI(c, 7, 3) * 5)], m = ziel === 'ub_riff' ? 0.72 : 0.3, h = 1.08 - (x - mx) / r * 0.2 + (my - y) / r * 0.28 + (rausch2(x, y, 3, 6) - 0.5) * 0.24, D = [28, 92, 152]; b = [2, 0, K.map((v, k) => Math.min(255, Math.round((D[k] + (v - D[k]) * m) * h)))]; } }
  const h2 = berg(2, 58, 96, 292), h1 = berg(1, 110, 120, 246); if (y > h2) { return [1, y < h2 + 3 ? 0.12 : 0]; } if (y > h1) return [0, y < h1 + 2 ? 0.06 : 0]; return null;
}
const DUNKEL = { ub_riff: 0.56, ub_schiff: 0.72, ub_stadt: 0.78 };
const saeule = (ziel) => stoff('ub_saeule' + ziel, () => formBild(480, TIEF + 320, (x, y) => {
  let v = 0.05 + (y / (TIEF + 320)) ** 0.8 * (DUNKEL[ziel] || 0.7) - licht(x, y) * 1.6 + (rausch2(x, y * 2, 60, 9) - 0.5) * 0.05;
  if (y < 74) { const w = Math.sin(x / 17 + Math.sin(y / 5) * 1.4) + Math.sin(x / 7.3 - y / 4) * 0.6, r = 1 - y / 74; if (w * r > 0.62) return w * r > 0.95 ? [255, 255, 250] : [214, 252, 244]; v -= r * 0.09 * (1 + w); }      // die Wasserhaut von unten
  const F = y > TIEF ? ferne(ziel, x, y - TIEF) : null; if (F) { if (F[1] > 1) return (x + y) % 7 ? [255, 214, 124] : [255, 240, 190]; if (F[2]) return F[2]; v += [0.05, 0.12, 0.2][F[0]] - F[1] * 0.5; }
  return tonVon(WASSER, v, x, y, 1.1);
}));
// Felswände links und rechts, mit Korallen besetzt. Sie ziehen schneller vorbei als das Wasser dahinter
const WAND = 1180, WB = 200;
const waende = () => stoff('ub_waende', () => {
  const { Blatt, P3 } = window.AR_PRUEFUNG.MALZEUG, b = new Blatt(2 * WB, WAND), F = leiter([[14, 30, 66], [24, 52, 96], [40, 80, 124], [66, 116, 150], [104, 158, 176], [160, 206, 206]], 2);
  const rand = (y, s) => 66 + rausch2(s * 400, y, 150, 5) * 74 + rausch2(s * 400, y, 44, 6) * 30 + rausch2(s * 300, y, 15, 7) * 11 - 34 * Math.exp(-y / 130) - 70 * Math.exp(-y / 60) - 86 * weich((y - 860) / 240);
  b.form(0, 0, 2 * WB, WAND, (x, y) => { const s = x < WB ? 0 : 1, u = s ? 2 * WB - 1 - x : x, r = rand(y, s), d = r - u; if (d < 0) return null; return tonVon(F, 0.66 - Math.min(1, d / 74) * 0.36 + UBMAL.brocken(x, y * 1.15, 34, 3) * 0.42 + UBMAL.brocken(x + 60, y, 13, 9) * 0.14 + (d < 2 ? 0.12 : 0) - y / WAND * 0.2, x, y, 0.8); });
  const K = [P3('#7c2450', '#b83c6c', '#e4648c', '#f894ac', '#ffd8dc'), P3('#84341c', '#c05426', '#ec7c38', '#fca85c', '#ffe4a8'), P3('#40286c', '#64409c', '#8c60c8', '#b48ce4', '#e8d4ff'), P3('#7c5a14', '#b0861c', '#dcb430', '#f6d858', '#fff6b8'), P3('#1c5a4c', '#2c8064', '#48a87c', '#78cc98', '#d0f4c8')];
  for (let i = 0; i < 74; i++) { const s = i & 1, y = 90 + i * 13.4 + hashI(i, 1, 9) * 12, r = rand(y, s), u = r - 4 - hashI(i, 2, 9) * 26, x = s ? 2 * WB - 1 - u : u, P = K[Math.floor(hashI(i, 3, 9) * 5)], art = hashI(i, 4, 9), a = 5 + hashI(i, 5, 9) * 9; if (art < 0.45) for (const [p, q, g] of [[0, 0, 1], [-a * 0.8, 3, 0.7], [a * 0.7, 4, 0.75]]) b.kugel(x + p, y + q, a * g, a * g * 0.8, P, { s: i, rausch: 0.2 }); else if (art < 0.75) for (const w of [-0.9, -0.3, 0.3, 0.9]) b.schlauch([[x, y + 8], [x + w * a * 0.9, y - a * 0.4], [x + w * a * 1.6, y - a * (1.5 - Math.abs(w) * 0.4)]], [2.6, 1.5], P, { v: 0.12 }); else for (let j = 0; j < 4; j++) { const l = 14 + hashI(i, j, 11) * 26; b.schlauch([[x + j * 4 - 6, y], [x + j * 4 - 9 + (j & 1) * 6, y - l * 0.5], [x + j * 4 - 5, y - l]], [2.2, 0.9], K[4], { v: -0.02 }); } }
  b.rand([10, 22, 54]); for (let p = 0; p < b.d.length; p += 4) if (b.d[p + 3]) { const t = Math.floor(p / 4 / (2 * WB)) / WAND * 0.4; b.d[p] += (12 - b.d[p]) * t; b.d[p + 1] += (44 - b.d[p + 1]) * t; b.d[p + 2] += (100 - b.d[p + 2]) * t; } return b.bild();
});
// Die tauchende Kreatur, groß, in Streifen: Eine Welle läuft durch sie hindurch
const tierBild = (nr, glanz) => stoff('ub_tier' + nr + (glanz ? 'g' : ''), () => { const q = wesenBild(nr, 'f', glanz), r = bildRand(q), w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, f = Math.min(1, 92 / Math.max(w, h)), c = leinen(Math.ceil(w * f), Math.ceil(h * f)), X = c.getContext('2d'); X.imageSmoothingEnabled = f < 1; X.imageSmoothingQuality = 'high'; X.drawImage(q, r.x0, r.y0, w, h, 0, 0, c.width, c.height); return c; });
function maleTier(X, w, x, y, rechts, dreh) {
  const b = tierBild(w.nr, w.glanz), S = 3; X.save(); X.translate(Math.round(x), Math.round(y)); X.rotate(dreh); if (rechts) X.scale(-1, 1);
  for (let i = 0; i < b.width; i += S) X.drawImage(b, i, 0, S, b.height, i - b.width / 2, -b.height / 2 + Math.sin(bildNr / 7 + i * 0.07) * (1 + i / b.width * 3), S, b.height); X.restore();
}
function maleBlase(X, x, y, zu, plopp) {             // zu 0 bis 1: Sie schließt sich von unten nach oben
  const n = (bildNr >> 4) & 3, B = blase(BREIT, n, true), g = 1 + plopp * 0.14, s = B.width * g; if (zu >= 1) { X.drawImage(B, Math.round(x - s / 2), Math.round(y - s / 2), s, s); return; }
  const h = B.height * zu; X.save(); X.globalAlpha = 0.95; X.drawImage(B, 0, B.height - h, B.width, h, x - B.width / 2, y + B.height / 2 - h, B.width, h); X.restore();
  const yy = BREIT / 2 - BREIT * zu, q = Math.sqrt(Math.max(0, (BREIT / 2) ** 2 - yy * yy)); for (const l of [-1, 1]) X.drawImage(blaeschen(3), Math.round(x + l * q - 4), Math.round(y + yy - 4));
}
function maleTauchbild(kx, ky) {
  const X = ctx, z = SZ, f = z.f, t = z.t, s = W.s; X.save(); BILD.fein(X); X.imageSmoothingEnabled = false;
  const wx = s.px * 2 + 16 - kx, wy = s.py * 2 + 4 - ky, A = 0.17, E = 0.86, B = BILD.b, H = BILD.h, gross = BILD.weit / 150, auf = weich((f - E) / (1 - E)), zu = weich(f / A), r = f < A ? zu * 330 * gross + 8 : auf * 340 * gross;
  // Blende: am Anfang wächst ein Kreis aus der dunklen Stelle, am Ende geht einer über der Ankunft auf
  const mx = f < A ? z.von[0] : wx, my = f < A ? z.von[1] : wy, kreis = (g) => { for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, q = Math.max(0, r + g + Math.sin(a * 6 + t / 9) * 3 + Math.sin(a * 11 - t / 7) * 2), x = mx + Math.cos(a) * q, y = my + Math.sin(a) * q; if (i) X.lineTo(x, y); else X.moveTo(x, y); } X.closePath(); };
  X.save(); X.beginPath(); if (f < A) kreis(0); else if (f > E) { X.rect(-2, -2, B + 4, H + 4); kreis(0); } else X.rect(0, 0, B, H); X.clip('evenodd');
  const g = weich(klemm((f - 0.03) / 0.85, 0, 1)), tief = z.runter ? g : 1 - g, sy = tief * TIEF; BILD.spiegel(X, saeule(z.ziel), Math.floor((B - 480) / 2), -Math.round(tief * Math.max(0, TIEF + 320 - H)));
  // Lichtbahnen: oben breit, unten schmal
  const L = 1 - tief * 0.86; for (let i = 0, N = Math.round(4 * B / 480); i < N; i++) { const x = 70 + i * 118 + Math.sin(t / 60 + i * 2) * 16, b = (34 + i % 2 * 20) * (0.25 + L * 0.75), v = X.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(236,255,246,' + (0.3 * L * (0.7 + 0.3 * Math.sin(t / 37 + i))).toFixed(3) + ')'); v.addColorStop(1, 'rgba(180,240,250,0)'); X.fillStyle = v; X.beginPath(); X.moveTo(x, 0); X.lineTo(x + b, 0); X.lineTo(x + b * 0.55 - 110 * H / 320, H); X.lineTo(x - 118 * H / 320, H); X.closePath(); X.fill(); }
  // ein Schwarm, und beim ersten Mal weit hinten etwas Großes, das es nicht eilig hat
  if (z.lang) { const a = BILD.X(560) - f * BILD.X(640), b = BILD.Y(700) - sy + Math.sin(t / 50) * 6; X.globalAlpha = 0.55; X.drawImage(wal(), Math.round(a), Math.round(b * 0.7 + 10)); X.globalAlpha = 1; }
  for (let i = 0; i < 11; i++) { const a = -60 + ((t * 1.1 + hashI(i, 1, 77) * 90) % BILD.X(640)), b = BILD.Y(330) + hashI(i, 2, 77) * 70 - sy * 0.9 + Math.sin(t / 16 + i) * 4; if (b < -10 || b > BILD.Y(330)) continue; X.fillStyle = i % 3 ? 'rgba(196,240,240,0.75)' : 'rgba(255,226,150,0.85)'; X.beginPath(); X.ellipse(a, b, 5, 2.4, 0, 0, 7); X.fill(); X.beginPath(); X.moveTo(a - 4, b); X.lineTo(a - 9, b - 3 + Math.sin(t / 4 + i)); X.lineTo(a - 9, b + 3); X.fill(); }
  { const w = waende(), hw = Math.min(H, WAND), y = Math.round(sy / TIEF * (WAND - hw)); X.drawImage(w, 0, y, WB, hw, 0, 0, WB, hw); X.drawImage(w, WB, y, WB, hw, B - WB, 0, WB, hw); }
  for (let i = 0, N = BILD.n(26); i < N; i++) { const v = 1 + hashI(i, 2, 13), y = (((hashI(i, 3, 13) * BILD.Y(340) - sy * v * 0.8 - t * 0.12) % BILD.Y(340)) + BILD.Y(340)) % BILD.Y(340) - 10; X.globalAlpha = 0.2 + 0.3 * hashI(i, 4, 13); X.fillStyle = '#e4fbff'; X.fillRect(Math.round(hashI(i, 5, 13) * B), Math.round(y), 1 + (i % 3 === 0 ? 1 : 0), 1); } X.globalAlpha = 1;
  // die beiden: Man schwebt in der Blase, die Kreatur schwimmt einen Bogen darum
  const p = f < A ? zu : 1 - auf, cx = f < 0.5 ? z.von[0] + (B / 2 - z.von[0]) * p : wx + (B / 2 - wx) * p, cy = (f < 0.5 ? z.von[1] + (H / 2 - 14 - z.von[1]) * p : wy + (H / 2 - 14 - wy) * p) + Math.sin(t / 19) * 3 * p, a = (z.runter ? 0.6 : 3.6) + f * (z.lang ? 11 : 6.4), R = 104 * weich(p), tx = cx + Math.cos(a) * R, ty = cy + 14 + Math.sin(a) * 30 * p, vorn = Math.sin(a) > 0, tier = () => { if (z.w && p > 0.05) { X.globalAlpha = f > E ? Math.max(0, 1 - auf * 5) : Math.min(1, p * 2); maleTier(X, z.w, tx, ty, Math.sin(a) < 0, (z.runter ? -0.2 : 0.2) * (Math.sin(a) < 0 ? -1 : 1)); X.globalAlpha = 1; } };
  const blubb = f < 0.32 ? 1 : f > 0.8 ? 0.7 : 0.4; schwarm(X, cx, z.runter ? cy - 20 : cy + 60, 120, 220, 34, t * 2.2 + sy * 0.8, blubb, 5); if (!vorn) tier();
  const S = z.runter ? weich((f - 0.05) / 0.2) : 1, plopp = z.runter ? Math.max(0, 1 - Math.abs(f - 0.27) * 26) : 0; X.drawImage(blase(BREIT, 0, false), Math.round(cx - 46), Math.round(cy - 46)); { const fr = [1, 0, 2, 0][Math.floor(t / 11) & 3]; X.drawImage(figurBild(LOOK.spieler), (p > 0.6 ? fr : 0) * FIG_W, 0, FIG_W, FIG_H, Math.round(cx - 24), Math.round(cy - 28), FIG_W, FIG_H); } maleBlase(X, cx, cy, S, plopp); if (vorn) tier();
  if (z.lang && f > 0.3 && f < 0.36) { X.globalAlpha = 1 - (f - 0.3) / 0.06; for (let i = 0; i < 10; i++) { const w = i / 10 * 6.28, q = 46 + (f - 0.3) * 260; X.fillStyle = '#fff'; X.fillRect(cx + Math.cos(w) * q, cy + Math.sin(w) * q, 2, 2); } X.globalAlpha = 1; }
  X.restore();
  // Schaumrand der Blende
  if ((f < A && r < 420 * gross) || (f > E && r > 1)) { X.lineWidth = 3; X.strokeStyle = 'rgba(232,252,255,' + (f < A ? 0.9 - zu * 0.5 : 0.9 * (1 - auf)).toFixed(2) + ')'; X.beginPath(); kreis(0); X.stroke(); for (let i = 0; i < 36; i++) { const w = i / 36 * 6.283 + t / 90, q = r + Math.sin(i * 5.3 + t / 6) * 6, e = 1 + (i * 7) % 4; X.globalAlpha = f < A ? 1 - zu * 0.6 : 1 - auf; X.drawImage(blaeschen(e), Math.round(mx + Math.cos(w) * q - e), Math.round(my + Math.sin(w) * q - e)); } }
  if (!z.runter && f > 0.72 && f < 0.93) { const h = 1 - Math.abs(f - 0.83) / 0.1; X.globalAlpha = klemm(h, 0, 1) * 0.75; X.fillStyle = '#f4fffc'; X.fillRect(0, 0, B, H); }      // durch die Wasserhaut
  X.restore();
}
const wal = () => stoff('ub_wal', () => { const c = leinen(210, 84), X = c.getContext('2d'); X.fillStyle = '#123f78'; X.beginPath(); X.moveTo(4, 44); X.bezierCurveTo(14, 12, 78, 6, 124, 26); X.bezierCurveTo(152, 38, 170, 40, 184, 36); X.bezierCurveTo(190, 24, 200, 18, 208, 16); X.bezierCurveTo(204, 28, 202, 36, 198, 41); X.bezierCurveTo(204, 46, 208, 54, 208, 62); X.bezierCurveTo(196, 58, 188, 52, 182, 48); X.bezierCurveTo(150, 60, 120, 66, 84, 68); X.bezierCurveTo(40, 72, 8, 62, 4, 44); X.fill(); X.beginPath(); X.moveTo(70, 58); X.bezierCurveTo(74, 74, 88, 82, 102, 82); X.bezierCurveTo(98, 72, 96, 64, 94, 58); X.fill(); X.fillStyle = '#bff0f4'; X.fillRect(27, 40, 3, 2); return c; });

// Ein Tauchgang: das Bild läuft, darunter wechselt die Karte. Ab dem zweiten Mal kürzt A ihn ab
async function tauche(runter, ziel, x, y, o) {
  if (SZ || W.wechsel) return; const s = W.s, k = W.karte, [kx, ky] = BILD.kamera(k, s.px, s.py);
  const lang = !!o.lang, N = o.bilder || (runter ? (lang ? 330 : 90) : lang ? 200 : 60), wb = runter ? ziel : stelleUnten(k.id) ? k.id : 'ub_riff'; tierBild(o.w ? o.w.nr : SP.team[0].nr, o.w && o.w.glanz); saeule(wb); waende(); kartenTeile(KARTEN[ziel]);      // alles vorher malen, damit nichts ruckelt
  const z = SZ = { runter, f: 0, t: 0, w: o.w, ziel: wb, lang, von: [s.px * 2 + 16 - kx, s.py * 2 + 4 - ky] }, S = { zeichne() { }, taste(t) { if (t === 'a' || t === 'b') z.eilig = true; } }; UI.push(S);
  let schritt = 1 / N, los = false, note = 0; const dichte = runter ? 6 : 5;
  try {
    while (z.f < 1) {
      await pause(1); z.t++; W.titelT = 0; if (z.eilig && !lang) schritt = Math.max(schritt, 1 / 34);
      if (note < dichte && z.f > 0.04 + note * 0.12) { if (runter) ton(66 - note * 4, 0.3 + note * 0.12, 'sine', 0.08); else ton(46 + note * 5, 0.34, 'sine', 0.07); note++; }
      if (!los && z.f > 0.3) { los = true; o.vor && o.vor(); starteWechsel(ziel, x, y, 0); }
      const bereit = los && W.karte === KARTEN[ziel] && !W.wechsel; z.f = Math.min(z.f + schritt, bereit ? 1 : 0.84);
    }
  } finally { SZ = null; const i = UI.indexOf(S); if (i >= 0) UI.splice(i, 1); W.titelT = 170; W.titelEin = 18; }
}
const sandwirbel = () => { const s = W.s; staub(s.x, s.y, 16, ['#f6eed4', '#e4d8bc', '#ffffff', '#ccbca8'], 0.9); ton(40, 0.4, 'triangle', 0.05); };
TAUCHEN.runter = async (ziel, x, y, o) => { o = o || {}; const w = o.w || TAUCHEN.wer(); if (w) TIER = w; await tauche(true, ziel, x, y, { w, lang: o.lang, vor() { rittMit = null; } }); sandwirbel(); };
TAUCHEN.rauf = async (ziel, x, y, o) => { o = o || {}; const w = o.w || null; await tauche(false, ziel, x, y, { w, lang: o.lang, vor() { rittMit = w; } }); const s = W.s; if (W.ritt) platsch(s.px * 2 + 16, s.py * 2 + 24, 18); ton(74, 0.12, 'triangle', 0.07); ton(62, 0.3, 'sine', 0.06); };

// ---------- Hinunter, hinauf, und die Kellertreppe ----------
Object.assign(EREIGNIS, {
  async ubAbstieg() {
    const S = stelleOben(W.karte.id); if (!S) return; if (!hatKunst('Tauchgang')) return sag('Unter dir wird das Wasser dunkelblau. Dann noch dunkler. Ohne Tauchgang siehst du es dir lieber von oben an.');
    const w = W.ritt && kannTauchen(W.ritt) ? W.ritt : werKann('Tauchgang'); if (!w) { const wer = W.ritt || TAUCHEN.wer(); return sag(wer ? wesenName(wer) + ' hält den Kopf hinein und kommt mit einem Schnurrbart aus Schaum zurück. Noch zu klein für so viel Wasser.' : kunstFehlt('Tauchgang')); }
    const neu = !fl('ub_getaucht'); if (neu && !(await frage('Mit ' + wesenName(w) + ' hinuntertauchen?'))) return; SP.flags.ub_getaucht = 1;
    if (W.ritt && W.ritt !== w) { W.ritt = w; platsch(W.s.px * 2 + 16, W.s.py * 2 + 24, 16); ton(50, 0.25, 'triangle', 0.08); await pause(24); }
    await TAUCHEN.runter(...S.unten, { w, lang: neu }); if (neu) { await pause(50); await sag('Du bist unten. Um dich herum ist eine Blase. Um die Blase herum ist alles andere.'); }
  },
  async ubSteig() {
    const S = stelleUnten(W.karte.id); if (!S) return; if (!(await frage('Nach oben?'))) return; const oben = (w) => w && w.kp > 0 && WEGKUENSTE.find(g => g.name === 'Schwimmritt').kann(WESEN[w.nr]) && SP.team.includes(w), w = oben(TIER) ? TIER : hatKunst('Schwimmritt') ? werKann('Schwimmritt') : null;
    if (!w) { await TAUCHEN.rauf(...TAUCHEN.steg); return sag('Die Blase hält bis zum Steg. Dann macht sie Plopp und tut, als wäre nichts gewesen.'); }
    const neu = S.flag && !fl(S.flag); if (S.flag) SP.flags[S.flag] = 1; await TAUCHEN.rauf(S.oben[0], ...S.auf, { w }); if (neu) kurzmeldung('Diese Stelle merkst du dir. Hier geht es jetzt auch hinunter.');
  },
  // Kellertreppe in der Nassen Gasse, und unten dieselbe Treppe von der anderen Seite
  async ubGasse() {
    if (W.karte.id === 'versunken') { if (!fl('ub_gasse')) { SP.flags.ub_gasse = 1; await sag('Eine Kellertreppe. Auf der ersten Stufe steht mit Kreide: „MITTE, bitte hier entlang.“'); } return starteWechsel('ub_tang', 3, 6, 3); }
    if (!warIn('ub_stadt')) return sag('Eine Treppe nach oben. Auf der dritten Stufe sitzt jemand und schläft. Du willst nicht stören.'); return starteWechsel('versunken', 18, 8, 2);
  },
  // Zwei Nebenstellen in einfacher Fassung, ihre Trupps machen mehr daraus: das Tor zum Lauschsaal (js/08q_unterblau.js) und das Heckfenster (js/08q_kopfueber.js)
  async ubLauschTor() { if (!fl('ub_lauscht')) { SP.flags.ub_lauscht = 1; await sag('Hinter dem Tang ist eine Tür aus Stein. Du klopfst. Es klopft zurück, aber höflicher.'); } return starteWechsel('ub_lausch', 8, 11, 1); },
  async ubFenster() { if (!(await frage('Das Fenster ist offen. Dahinter steht das Meer und wartet. Hinausschwimmen?'))) return; return starteWechsel('ub_schiff', 32, 20, 0); },
});

// ===================================================================
// DIE BLASE UM DIE LEUTE, der Begleiter und die Stellen auf den Karten
// ===================================================================
const HAENGT = { x: 0, y: 0, bild: -1 };             // die Blase hängt beim Laufen einen Punkt nach
function haengen() { if (HAENGT.bild === bildNr) return; HAENGT.bild = bildNr; const s = W.s, g = s.geht > 0; HAENGT.x += ((g ? -DX[s.dir] * 1.6 : 0) - HAENGT.x) * 0.14; HAENGT.y += ((g ? -DY[s.dir] * 1.6 : 0) - HAENGT.y) * 0.14; }
const stellung = (w) => (Math.floor(bildNr / 23) + (w || 0)) & 3;
const blaseUm = (f, b, vorn) => ({ x: -1, y: -1, ubBlase: 1, get px() { if (f === W.s) { haengen(); return f.px + HAENGT.x / 2; } return f.px; }, get py() { return f === W.s ? f.py + HAENGT.y / 2 : f.py; }, tief: vorn ? 2 : 0, get hoch() { return (b === BREIT ? -18 : -8) + (f === W.s && f.sprung > 0 ? 6 : 0); }, male: () => blase(b, stellung(f.x), vorn) });
function blasenSetzen() {                            // auch, wenn jemand dazukommt oder geht
  W.ubLeute = W.fig.slice(); W.dinge = (W.dinge || []).filter(d => !d.ubBlase); if (!TAUCHEN.blase(W.karte)) return;
  for (const v of [false, true]) { W.dinge.push(blaseUm(W.s, BREIT, v)); for (const f of W.fig) if (!f.wesen && !f.ohneBlase) W.dinge.push(blaseUm(f, KLEIN, v)); }
}
const stelleDing = (S) => ({ x: -1, y: -1, px: S.oben[1] * TS, py: S.oben[2] * TS, flach: true, hoch: -30, ubFleck: 1, male: fleckBild }), steigDing = (x, y) => ({ x: -1, y: -1, px: x * TS, py: y * TS, tief: -6, hoch: -14, ubSteig: 1, male: steigBild });
function richten(id, k) {                            // Übergänge, die erst später da sind: ihre Felder tun vorher gar nichts
  const T = k.taten = k.taten || {}, an = (p, t, da) => { if (da) T[p] = t; else if (T[p] === t) delete T[p]; };
  for (const S of TAUCHEN.stellen) if (S.oben[0] === id) an(S.oben[1] + ',' + S.oben[2], 'ubAbstieg', S.da()); if (id === 'versunken') an('19,8', 'ubGasse', warIn('ub_stadt'));
}
{ const alt = betreten; betreten = function (id, k) {
  richten(id, k); alt(id, k); HAENGT.x = HAENGT.y = 0; const S = stelleOben(id); if (S) (W.dinge = W.dinge || []).push(stelleDing(S)); if (id === 'versunken' && warIn('ub_stadt')) (W.dinge = W.dinge || []).push({ x: -1, y: -1, px: 19 * TS, py: 8 * TS, flach: true, male: kellertreppe });
  if (!unten(k)) return; if (k.steig) (W.dinge = W.dinge || []).push(steigDing(...k.steig)); blasenSetzen();
}; }
const kellertreppe = () => stoff('ub_kellertreppe', () => { const m = mal(34, 34, 5), P = ['#8c9ca4', '#6c7e8c', '#506474', '#3a4a5e', '#283448', '#1a2236']; m.re(1, 1, 32, 32, '#2a3444'); m.re(2, 2, 30, 30, '#a8b4b8'); m.re(4, 4, 26, 27, P[5]); P.forEach((c, i) => { m.re(4, 4 + i * 4, 26, 5, c); m.re(4, 4 + i * 4, 26, 1, i < 5 ? P[Math.max(0, i - 1)] : c); }); m.li(8, 6, 13, 6, '#ffffff'); m.li(16, 6, 23, 6, '#ffffff'); return m.c; });
{ const alt = gangart; gangart = function (nr) { return W && nass(W.karte) && typIst(WESEN[nr], 'flut') ? 'schweb' : alt(nr); }; }
{ const alt = maleBegleiter; maleBegleiter = function (X, kx, ky) { if (!nass(W.karte)) return alt(X, kx, ky); const w = TAUCHEN.wer(), T = SP.team; if (!w) return; SP.team = [w]; try { alt(X, kx, ky); } finally { SP.team = T; }
  const p = W.partner; if (bildNr % 150 < 40) { const q = (bildNr % 150) / 40; X.globalAlpha = 1 - q; X.drawImage(blaeschen(2), Math.round(p.px * 2 - kx + 13 + Math.sin(q * 6) * 2), Math.round(p.py * 2 - ky - 8 - q * 22)); X.globalAlpha = 1; } }; }
const aufFleck = () => { const S = W && W.ritt && !W.wechsel && stelleOben(W.karte.id), s = W && W.s; return S && Math.abs(s.x - S.oben[1]) <= 1 && Math.abs(s.y - S.oben[2]) <= 1 ? S : null; };
{ const alt = ansprechen; ansprechen = function () {
  const s = W.s, x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (aufFleck() && !figurBei(x, y)) return void ereignis(() => EREIGNIS.ubAbstieg());
  if (nass(W.karte) && !W.karte.innen && !figurBei(x, y) && W.partner && W.partner.x === x && W.partner.y === y) { const w = TAUCHEN.wer(); if (!w) return; if (w !== SP.team[0]) return void ereignis(() => sag(wesenName(w) + ' macht drei Blasen. Das heißt wohl Ja.')); }
  return alt();
}; }
{ const alt = angekommen; angekommen = function (...a) { if (W.karte.id === 'versunken' && W.s.x === 19 && W.s.y === 8 && (W.karte.taten || {})['19,8'] === 'ubGasse') return void ereignis(() => EREIGNIS.ubGasse());      // auf die Kellertreppe treten heißt hinuntergehen
  if (aufFleck()) { if (!W.ubGesagt) { W.ubGesagt = 1; kurzmeldung('Hier geht es tief hinunter. Drück A.'); ton(38, 1.2, 'sine', 0.07); } } else W.ubGesagt = 0; return alt(...a); }; }

// ===================================================================
// LICHT UND FARBE. Alles kommt erst auf zwei kleine Blätter und dann in zwei Zügen aufs Bild, das hält Handy und iPad ruhig
// ===================================================================
const BLATT = BILD.blatt(leinen(480, 320), 1), BLAU = BILD.blatt(leinen(240, 160));
const netzBild = () => stoff('ub_netz', () => {      // Lichtnetz, kachelt nach 256 Punkten: helle Fäden dort, wo zwei Zellen aneinanderstoßen
  const Z = 7, G = 256 / Z, P = [], c = leinen(256, 256), X = c.getContext('2d'), im = X.createImageData(256, 256), D = im.data; for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) P.push([(i + 0.15 + hashI(i, j, 41) * 0.7) * G, (j + 0.15 + hashI(i, j, 42) * 0.7) * G]);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x + Math.sin(y / 256 * 6.283 * 3) * 4, v = y + Math.sin(x / 256 * 6.283 * 2) * 5, ci = Math.floor(u / G), cj = Math.floor(v / G); let a = 1e9, b = 1e9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const e = ((ci + i) % Z + Z) % Z, f = ((cj + j) % Z + Z) % Z, q = P[f * Z + e], d = Math.hypot(q[0] + (ci + i - e) * G - u, q[1] + (cj + j - f) * G - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const h = Math.max(0, 1 - (b - a) / 7.5) ** 1.7, p = (y * 256 + x) * 4; D[p] = 240; D[p + 1] = 255; D[p + 2] = 250; D[p + 3] = h * 255; }
  X.putImageData(im, 0, 0); return c;
});
const bahnBild = (n, art) => stoff('ub_bahn' + n + art, () => { const F = { t: [236, 255, 240], a: [255, 196, 128], n: [190, 214, 255] }[art], w = 190, h = 320, c = leinen(w, h), X = c.getContext('2d'), im = X.createImageData(w, h), D = im.data, B = [30, 46, 22][n]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const m = 160 - y * 0.42, b = B * (0.72 + y / h * 0.5), d = Math.abs(x - m) / b, s = 0.8 + 0.2 * Math.sin((x - m) / 5 + n); if (d >= 1) continue; const p = (y * w + x) * 4; D[p] = F[0]; D[p + 1] = F[1]; D[p + 2] = F[2]; D[p + 3] = 255 * (1 - d * d) ** 1.5 * (1 - y / h) ** 0.8 * s; } X.putImageData(im, 0, 0); return c; });
const wo = (n, g) => ((n % g) + g) % g;
// Woher es im Atemtakt blubbert: in jedem Gebiet von sechs mal sechs Feldern höchstens eine Stelle, und nur aus Sand
function quellen(k) { if (k.blubb) return k.blubb; if (k.ubQuellen) return k.ubQuellen; const L = []; for (let j = 0; j * 6 < k.h; j++) for (let i = 0; i * 6 < k.w; i++) { const x = i * 6 + Math.floor(hashI(i, j, 21) * 6), y = j * 6 + Math.floor(hashI(i, j, 22) * 6); if (hashI(i, j, 23) < 0.8 && ':,'.includes((k.z[y] || [])[x] || '#')) L.push([x, y]); } return k.ubQuellen = L; }
TAUCHEN.stimmung = (k, kx, ky, dunkel) => {
  if (!nass(k)) return; const B = BLATT, X = B.getContext('2d'), a = k.blau === undefined ? 0.12 : k.blau, u = bildNr, tief = a >= 0.2, s = W.s, art = dunkel >= 1 ? 'n' : dunkel > 0 ? 'a' : 't', fx = s.px * 2 + 16 - kx, fy = s.py * 2 + 8 - ky;
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.clearRect(0, 0, BILD.b, BILD.h);
  // Das Blau färbt wie Glas (multiply), so bleibt darunter alles kräftig. Es liegt auf einem halb so großen Blatt. Lampen und die eigene Blase bleiben klar
  { const Y = BLAU.getContext('2d'), F = dunkel > 0 && dunkel < 1 ? [90, 128, 206] : tief ? [44, 84, 196] : [92, 164, 240], st = (v) => 'rgba(' + F + ',' + Math.min(0.94, v).toFixed(3) + ')', g = Y.createRadialGradient(BILD.gb / 2, BILD.gh / 2 - 5, 26, BILD.gb / 2, BILD.gh / 2, BILD.weit); Y.setTransform(1, 0, 0, 1, 0, 0); Y.globalCompositeOperation = 'source-over'; Y.globalAlpha = 1; Y.clearRect(0, 0, BILD.gb, BILD.gh); g.addColorStop(0, st(a * 2.6)); g.addColorStop(1, st(a * 5 + 0.1)); Y.fillStyle = g; Y.fillRect(0, 0, BILD.gb, BILD.gh); Y.setTransform(0.5, 0, 0, 0.5, 0, 0);
    Y.globalCompositeOperation = 'destination-out'; Y.globalAlpha = tief ? 0.55 : 0.25; lichtLoch(Y, fx, fy, tief ? 120 : 100); Y.globalAlpha = 0.85; for (const [x, y, r] of k.glueh || []) { const cx = x * 32 + 16 - kx, cy = y * 32 + 8 - ky, q = r * 2 + Math.sin(u / 18 + x) * 4; if (cx > -q && cy > -q && cx < BILD.b + q && cy < BILD.h + q) lichtLoch(Y, cx, cy, q); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = false; ctx.drawImage(BLAU, 0, 0, BILD.gb, BILD.gh); ctx.restore(); }
  X.globalCompositeOperation = 'source-over'; const hell = 1 - dunkel * 0.62;
  { const n = (k.netz === undefined ? (tief || k.innen ? 0 : 0.11) : k.netz) * hell; if (n > 0.01) for (const [vx, vy, st] of [[0.11, 0.05, 1], [-0.07, 0.09, 0.8]]) { X.globalAlpha = n * st; const x0 = -wo(kx - Math.sin(u / 170) * 14 + u * vx, 256), y0 = -wo(ky + u * vy, 256); for (let y = y0; y < BILD.h; y += 256) for (let x = x0; x < BILD.b; x += 256) X.drawImage(netzBild(), Math.round(x), Math.round(y)); } }
  { const n = k.bahnen === undefined ? (tief || k.innen ? 0 : 4) : Math.min(5, k.bahnen); for (let i = 0, N = Math.round(n * BILD.b / 480); i < N; i++) { const x = wo(i * 163 + 40 - kx * 0.82 + Math.sin(u / 140 + i * 2) * 14, BILD.X(690)) - 190; if (x > BILD.b) continue; X.globalAlpha = (0.15 + 0.07 * Math.sin(u / 83 + i * 1.9)) * (dunkel >= 1 ? 0.55 : 1); X.drawImage(bahnBild(i % 3, art), Math.round(x), 0); } }
  X.globalAlpha = 1; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(B, 0, 0, BILD.gb, BILD.gh); ctx.imageSmoothingEnabled = false; BILD.fein();
  // feiner heller Staub rieselt, und im Atemtakt steigen überall kleine Blasen
  ctx.fillStyle = '#e8fcff'; for (let i = 0, N = BILD.n(22); i < N; i++) { const v = 0.75 + hashI(i, 1, 51) * 0.6, x = wo(hashI(i, 2, 51) * BILD.X(520) - kx * v + Math.sin(u / 70 + i) * 9 + u * 0.05, BILD.X(520)) - 20, y = wo(hashI(i, 3, 51) * BILD.Y(350) - ky * v + u * 0.08 * v, BILD.Y(350)) - 15; ctx.globalAlpha = 0.16 + 0.24 * hashI(i, 4, 51); ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 4 === 0 ? 1 : 0), 1); }
  if (!k.innen) { const t = TAUCHEN.takt() * TAKT; if (t < 260) for (const [qx, qy] of quellen(k)) { const x = qx * 32 + 16 - kx, y = qy * 32 + 20 - ky; if (x < -20 || x > BILD.X(500) || y < -10 || y > BILD.Y(470)) continue; const spaet = hashI(qx, qy, 25) * 30; for (let i = 0; i < 7; i++) { const q = (t - spaet - i * 13) / 120; if (q <= 0 || q >= 1) continue; const r = 1 + Math.floor(hashI(qx + i, qy, 26) * 3.4 * (0.6 + q * 0.5)); ctx.globalAlpha = Math.min(1, q * 9, (1 - q) * 3) * 0.9; ctx.drawImage(blaeschen(r), Math.round(x + (hashI(i, qx, 27) - 0.5) * 12 + Math.sin(u / 10 + i) * (1 + q * 3) - r), Math.round(y - q * 118 - r)); } } }
  ctx.globalAlpha = 1; ctx.restore();
};
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  if (unten(k)) {
    for (const i of k.items || []) if (k.z[i.y][i.x] === '.') k.z[i.y][i.x] = i.unter || ':'; for (const p in k.felsWeg || {}) { const [x, y] = p.split(',').map(Number); if (k.z[y][x] === '.') k.z[y][x] = ':'; }      // aufgehobene Funde und Felsen hinterlassen hier Sand, keine Wiese
    if (W.karte === k && (!W.ubLeute || W.ubLeute.length !== W.fig.length || W.ubLeute.some((f, i) => f !== W.fig[i]))) blasenSetzen(); for (const b of W.blaetter || []) if (!b.ub) { b.ub = 1; b.c = ['#d8fbff', '#a8eaf4', '#8cdcec'][Math.floor(b.x) % 3 || 0] || '#d8fbff'; b.vy *= 0.5; }
    if (k.innen && nass(k) && !k.eigenlicht) TAUCHEN.stimmung(k, kx, ky, 0);
  } alt(k, kx, ky, dunkel);
}; }
// Das Tauchbild liegt über allem, auch über dem roten Pfeil. Darum kommt dieser Umschlag zuletzt
document.addEventListener('DOMContentLoaded', () => { const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) { if (!SZ || SZ.f < 0.17 || SZ.f > 0.84) alt(k, kx, ky, dunkel); if (SZ) maleTauchbild(kx, ky); }; });

// ===================================================================
// KLANG: gedämpft, länger, und alles kommt noch zweimal leise zurück
// ===================================================================
const NACH = new Set(), stille = () => { for (const t of NACH) clearTimeout(t); NACH.clear(); };
{ const alt = ton; ton = function (midi, dauer, art, laut) {
  if (!W || modus !== 'welt' || !nass(W.karte) || (typeof KS !== 'undefined' && KS.offen)) { if (NACH.size) stille(); return alt(midi, dauer, art, laut); } if (dauer < 0.06) return alt(midi, dauer, art, laut);
  const m = midi > 84 ? midi - 12 : midi, d = dauer * 1.7, l = (laut || 0.05) * 0.8, a = !art || art === 'square' ? 'triangle' : art === 'sawtooth' ? 'sine' : art; alt(m, d, a, l);
  for (const [ms, q] of [[380, 0.33], [760, 0.1]]) { if (NACH.size >= 12) break; const t = setTimeout(() => { NACH.delete(t); if (W && nass(W.karte)) alt(m, d, 'sine', l * q); }, ms); NACH.add(t); }
}; }
TAUCHEN.nachhall = () => NACH.size;
Object.assign(LIEDER, {
  unterblau: { t: 330, n: [69, 0, 0, 0, 72, 0, 76, 0, 0, 0, 74, 0, 0, 0, 0, 0, 67, 0, 0, 0, 71, 0, 74, 0, 0, 0, 72, 0, 0, 0, 0, 0, 65, 0, 0, 69, 0, 0, 72, 0, 0, 0, 76, 0, 74, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], b: [45, 52, 43, 50, 41, 48, 40, 47] },
  mittendrin: { t: 235, n: [72, 0, 76, 79, 0, 76, 77, 0, 74, 71, 0, 0, 72, 0, 74, 76, 0, 72, 69, 0, 0, 67, 0, 0, 65, 0, 69, 72, 0, 69, 71, 0, 74, 79, 0, 0, 77, 0, 76, 74, 0, 71, 72, 0, 0, 0, 0, 0], b: [48, 43, 45, 41, 43, 48] },
  tiefe: { t: 480, n: [0, 0, 0, 0, 0, 0, 0, 0, 57, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 56, 0, 0, 60, 0, 0, 0, 0], b: [33, 28, 36, 28] },
  zugabe: { t: 250, n: [67, 0, 0, 72, 0, 0, 76, 0, 0, 79, 0, 0, 77, 0, 76, 74, 0, 0, 71, 0, 0, 74, 0, 0, 77, 0, 0, 81, 0, 0, 79, 0, 77, 76, 0, 0, 72, 0, 0, 76, 0, 0, 79, 0, 77, 74, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0], b: [48, 43, 45, 50, 43, 47, 43] },      // der letzte Ton fehlt, mit Absicht
  glocken: { t: 290, n: [76, 0, 0, 71, 0, 0, 67, 0, 74, 0, 0, 69, 0, 0, 0, 0, 72, 0, 0, 67, 0, 0, 64, 0, 71, 0, 0, 74, 0, 0, 0, 0], b: [40, 45, 41, 43] },
});

// ===================================================================
// WAS DAS ALTE UNTER WASSER TUT
// ===================================================================
{ const alt = landeplaetze; landeplaetze = function (...a) { return alt(...a).filter(l => !KARTEN[l[1]] || KARTEN[l[1]].region !== 'unterblau'); }; }
{ const alt = windritt; windritt = async function () { const w = werKann('Windritt'); return unten(W.karte) && w ? sag(wesenName(w) + ' macht die Flügel auf und bekommt Wasser hinein. Erst auftauchen.') : alt(); }; }
{ const alt = felsStoss; felsStoss = async function (x, y) {      // unter Wasser rollt ein Fels nicht weg, er steigt
  const k = W.karte, w = hatKunst('Wuchtstoß') && werKann('Wuchtstoß'); if (!unten(k) || !w) return alt(x, y);
  ton(34, 0.4, 'sawtooth', 0.08); ruettle(12, 0.02); W.staub = { x, y, t: 26 }; await pause(12); SP.felsen = SP.felsen || {}; (SP.felsen[k.id] = SP.felsen[k.id] || []).push(x + ',' + y); (k.felsWeg = k.felsWeg || {})[x + ',' + y] = 1; k.z[y][x] = ':'; k.neu = true;
  const d = { x: -1, y: -1, px: x * TS, py: y * TS, tief: 40, hoch: 0, male: () => UBMAL.fels((x + y) & 3) }; (W.dinge = W.dinge || []).push(d); for (let i = 0; i < 46; i++) { d.hoch = i * i * 0.12; d.px = x * TS + Math.sin(i / 7) * 2; if (i % 9 === 0) ton(44 + i / 3, 0.2, 'sine', 0.05); await pause(1); } W.dinge = W.dinge.filter(q => q !== d);
  await sag('Der Fels ist oben. Hoffentlich ist oben niemand.'); const r = hashI(x * 7 + k.w, y * 13 + k.h, 77), lv = k.wesen ? Math.max(...k.wesen.arten.map(a => a[2])) : 0;
  if (r < 0.2 && lv) { await sag('Darunter hat jemand geschlafen. Jetzt nicht mehr!'); return void await kampf([neueKreatur(wesenNr(['Kneifzang', 'Klappschal', 'Sandstern'][(x + y) % 3]), lv)], { wild: true }); }
  if (r < 0.7) { const g = 240 + Math.round(r * 400); SP.geld += g; ton(84, 0.2, 'square', 0.05); return sag('Darunter liegen ' + g + ' Marken. Ganz ohne Kraken.'); }
  const it = ['starksud', 'silbersiegel', 'klartee'][(x * 3 + y) % 3]; gib(it, 1); ton(79, 0.2, 'square', 0.05); return sag('Darunter liegt: ' + ITEMS[it].name + '. Trocken geblieben. Frag nicht.');
}; }
// Vor dem allerersten Kampf unter Wasser ein Satz, danach nie wieder
{ const alt = wildKampf; wildKampf = function (e) { if (!nass(W.karte) || fl('ub_blasekampf')) return alt(e); SP.flags.ub_blasekampf = 1; ereignis(async () => { ton(62, 0.4, 'sine', 0.06); await sag('Die Blase wird groß genug für alle. Sogar für die Glut. Sie schaut trotzdem misstrauisch.'); }).then(() => alt(e)); }; }
{ const alt = vergrabenOrt; vergrabenOrt = function (k) {      // der eine Fund je Karte, den nur der Ruf zeigt: hier liegt er im Sand
  if (!unten(k)) return alt(k); if (k.innen || k.geheim || fl('verg_' + k.id) || !(k.tore || []).length) return null; const [vx, vy] = k.tore[0], da = new Set([vx + ',' + vy]), o = [[vx, vy]], L = [];
  while (o.length) { const [x, y] = o.pop(); if (k.z[y][x] === ':' && !(k.taten || {})[x + ',' + y] && N4.every(([a, b]) => ':,'.includes(kachel(x + a, y + b))) && !k.tore.some(t => Math.abs(t[0] - x) + Math.abs(t[1] - y) < 4)) L.push([hashI(x, y, k.w * 31 + k.h), x, y]); for (const [a, b] of N4) { const n = (x + a) + ',' + (y + b); if (!da.has(n) && (k.z[y + b] || [])[x + a] && frei(x + a, y + b)) { da.add(n); o.push([x + a, y + b]); } } }
  L.sort((a, b) => a[0] - b[0]); return L.length ? [L[0][1], L[0][2]] : null;
}; }
Object.assign(TAUCHEN, { blaeschen, blase_bild: blase, schwarm, netz: netzBild, bahn: bahnBild, WASSER, wal });      // Malhelfer für Kampf, Lager und die Trupps
}
