'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, Schiff Kopfüber, Decks, Schummergraben und Atemgrund: Aussehen, Leute und Ereignisse. Karten: js/05m_kopfueber.js
//   1  Werkzeug, Leute      2  Schummergraben      3  Atemgrund      4  Kopfüber von außen      5  Die drei Decks      6  Ereignisse
// Graben und Atemgrund malen ihren Boden selbst (EIGEN), alles andere dort kommt aus UBMAL. Was leuchtet, steht in LICHTER[id] und wird erst nach dem Dunkel gemalt, darum bleibt es bunt
// ===================================================================
{
// ===================================================================
// 1  WERKZEUG UND LEUTE
// ===================================================================
const { RAUM, MALZEUG } = window.AR_PRUEFUNG, { Blatt, P3, rausch2, klemm, weich, raumMalen, licht } = MALZEUG, { leiter, korn, brocken, ganz, KORALLE } = UBMAL, PI = Math.PI;
const leinen = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }, rgb = (c) => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
const ding = (key, w, h, fn, rand) => stoff('ko_' + key, () => { const b = new Blatt(w, h); fn(b); if (rand !== null) b.rand(rand || [22, 18, 46]); return b.bild(); });
Object.assign(LOOK, {
  ub_theobald: { haar: '#ece8f0', hemd: '#2a2440', hose: '#d8c088', hut: '#2a2440' }, ub_sprotte: { haar: '#e07838', hemd: '#f0c840', hose: '#2e6a9a', hut: '#f0c840' },
  ub_ragnar: { haar: '#c8703c', hemd: '#4a5a78', hose: '#5c4038', hut: '#b8bcc8' }, ub_merle: { haar: '#2c2c48', hemd: '#5c3c84', hose: '#2c4c64', lang: true },
});
// Der Atem kommt aus der Tiefe: Was weiter unten liegt, leuchtet zuerst. y in Feldern, h Höhe der Karte
const welle = (y, h) => { let t = TAUCHEN.takt() - (h - y) / h * 0.24; if (t < 0) t += 1; return t < 0.34 ? Math.sin(t / 0.34 * PI) ** 2 : 0; };
// Lichtscheiben für das Leuchten nach dem Dunkel
const FARBE = { blau: [70, 170, 255], tuerkis: [60, 255, 214], gruen: [140, 255, 120], gold: [255, 206, 96], rosa: [255, 110, 200], lila: [170, 110, 255], weiss: [214, 244, 255] };
const scheibe = (f) => stoff('ko_scheibe' + f, () => { const c = leinen(128, 128), X = c.getContext('2d'), F = FARBE[f], g = X.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [s, a] of [[0, 0.62], [0.16, 0.36], [0.42, 0.13], [0.72, 0.035], [1, 0]]) g.addColorStop(s, 'rgba(' + F + ',' + a + ')'); X.fillStyle = g; X.fillRect(0, 0, 128, 128); return c; });
const LICHTER = {};                                  // id: [{ x, y in Bildpunkten, r, f, st }], entsteht mit den Teilen der Karte
const EIGEN = {};                                    // id: Boden(k) -> Bild
{ const alt = kartenTeile; kartenTeile = function (k) { if (EIGEN[k.id] && KARTEN[k.id] === k && !k.teile) { k.ubF = UBMAL.abstand(k, c => c === '#', 2); k.teile = { boden: [EIGEN[k.id](k)], dinge: [] }; k.neu = true; } return alt(k); }; }
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, ...r) { return alt(X, k, kx, ky, vw, vh, nr, bew, EIGEN[k.id] ? 0 : dunkel, ...r); }; }      // so weit unten gibt es keinen Tag und keine Nacht

// ===================================================================
// 2  SCHUMMERGRABEN: Simse an einer Wand, die nicht aufhört. Alles, was leuchtet, leuchtet im Atem, und die Welle läuft von unten nach oben
// ===================================================================
const FENSTER = [628, 640, 112, 60];                 // Mitte und Halbmesser des Lochs in der Wand
EIGEN.ub_graben = (k) => {
  const w = k.w * 32, h = k.h * 32, F = UBMAL.abstand(k, c => c !== '#', 2), PW = UBMAL.abstand(k, c => c === '=', 2), K64 = korn(64, 1), K32 = korn(32, 2), K8 = korn(8, 3), K4 = korn(4, 4), M = new Uint8Array(w * h), D = new Float32Array(w * h), ob = new Uint16Array(w * h), un = new Uint16Array(w * h), hu = new Float32Array(w * h), hu2 = new Float32Array(w * h), G = UBMAL.abstand(k, c => c === ',', 2);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const o = (y & 255) << 8 | x & 255, d = UBMAL.lies(F, x, y) + K32[o] * 15 + K8[o] * 5; D[i] = d; M[i] = d > 0 ? 1 : 0; ob[i] = M[i] ? 0 : y ? Math.min(999, ob[i - w] + (M[i - w] || ob[i - w] ? 1 : 0)) || 999 : 999; hu[i] = M[i] ? Math.max(d, y ? hu[i - w] - 0.4 : 0) : y ? hu[i - w] : 0; }      // hu: wie breit der Sims darüber ist. Am Rand läuft die Wand rund aus
  for (let i = w * h - 1; i >= 0; i--) { un[i] = M[i] ? 0 : i + w < w * h ? Math.min(999, un[i + w] + 1) : 999; hu2[i] = M[i] ? Math.max(D[i], i + w < w * h ? hu2[i + w] - 0.4 : 0) : i + w < w * h ? hu2[i + w] : 0; }
  const RA = leiter(P3('#081c4c', '#0c2c6c', '#124490', '#1c64b0', '#349ad8')), O = leiter(P3('#16324e', '#21486a', '#2f6484', '#46869c', '#6cacb4', '#a4d4cc')), U = leiter(P3('#221846', '#33265e', '#483a7c', '#64549a', '#8a7cb8', '#bcb0dc')), FO = leiter(P3('#0a1834', '#10244a', '#183660', '#244c78', '#386a90', '#5a92a8')), FU = leiter(P3('#0c0a26', '#16123a', '#221c50', '#322a68', '#483e84', '#6c60a4')), TI = leiter(P3('#03050f', '#050918', '#070e24', '#0a1532', '#0e1f44', '#143056'));
  const [fx, fy, fa, fb] = FENSTER;
  return ganz(w, h, (x, y) => {
    const i = y * w + x, o = (y & 255) << 8 | x & 255, t = y / h + K64[o] * 0.16 + K4[o] * 0.05, q = (((x * 7 + y * 13) & 15) / 15 - 0.5) * 0.2, tiefer = t + q > 0.52;
    if (M[i]) {                                      // auf dem Sims
      const d = D[i], g = UBMAL.lies(PW, x, y) + K8[o] * 6, s = brocken(x, y, 26, 5); let v = 0.4 + s * 0.2 + K32[o] * 0.16 + K4[o] * 0.08; if (g > -4) v += 0.17 * Math.min(1, (g + 4) / 8) - s * 0.1; if (d < 5) v += 0.2; else if (d < 9) v -= 0.04;
      let sch = 0; for (let j = 1; j < 15; j += 2) if (i - j * w >= 0 && !M[i - j * w]) { sch = 1 - j / 15; break; } v -= sch * 0.24; const gr = UBMAL.lies(G, x, y) + K32[o] * 26 + K8[o] * 18 + K4[o] * 7; if (gr > -2) return RA(0.2 + K8[o] * 0.5 + K4[o] * 0.3 + Math.min(0.12, gr / 90) - sch * 0.2, x, y, 1); if (gr > -7) v -= 0.1; const kr = hashI(x, y, 14); if (kr > 0.994) v += 0.3; return (tiefer ? U : O)(v, x, y, 0.8);
    }
    const n = K32[o] * 0.6 + K8[o] * 0.4, a = (x - fx) / fa, b = (y - fy) / fb, r = Math.sqrt(a * a + b * b) + K32[o] * 0.12 + K8[o] * 0.05;      // das Fenster
    if (r < 1) return r > 0.9 ? [3, 5, 16, (r - 0.9) * 7] : null;
    const rand = r < 1.34 ? (1.34 - r) / 0.34 : 0, wand = Math.max(0, 1 - Math.hypot((x - fx) / 236, (y - fy + 20) / 168)), H = 74 + K64[((y >> 3) * 5 & 255) << 8 | x & 255] * 70 + K8[(7 << 8) | x & 255] * 26 + wand * 460, u = ob[i], e = un[i], seite = -D[i], q1 = weich(hu[i] / 30), q2 = weich(hu2[i] / 26);
    let f = 0; if (u < H * q1) f = Math.max(f, (1 - u / (H * q1 + 1)) * (0.4 + q1 * 0.6)); if (e < 74 * q2) f = Math.max(f, (0.62 - e / (118 * q2 + 1)) * q2 + n * 0.1 * q2); if (seite < 16 + n * 14) f = Math.max(f, 0.6 - seite / 40); f = Math.max(f, Math.min(0.7, wand * 1.7));
    if (f > 0.02 || rand) { const s = brocken(x, y * 0.86, 30, 11), s2 = brocken(x + 90, y, 13, 9); let v = 0.08 + f * 0.5 + s * 0.42 * (0.35 + f) + s2 * 0.12 + (u < 3 ? 0.24 : 0) + (rand && b < 0.1 ? rand * 0.1 : 0); if (rand) v += r < 1.08 ? 0.34 - b * 0.14 : rand * 0.16; const c = (tiefer ? FU : FO)(v, x, y, 0.8), al = Math.min(1, Math.max(f * 3.4 - 0.05, rand * 3) + q); return al > 0.98 ? c : al < 0.04 ? null : [c[0], c[1], c[2], al]; }
    return null;                                     // darunter liegt die Tiefe, sie bewegt sich langsamer als die Simse
  });
};
// ---------- Die Tiefe hinter den Simsen ----------
const ZUG = 0.42, tiefeBild = (k) => stoff('ko_tiefe', () => {
  const w = Math.ceil(480 + (k.w * 32 - 480) * ZUG), h = Math.ceil(320 + (k.h * 32 - 320) * ZUG), T = leiter(P3('#03040e', '#060a1e', '#0a1232', '#0e1c48', '#142a60', '#1c3c78', '#28548e')), A = korn(64, 21), B = korn(32, 22), c = ganz(w, h, (x, y) => {
    const o = (y & 255) << 8 | x & 255, t = y / h; let v = 0.5 - t * 0.34 + A[o] * 0.14; for (const [z, g, m] of [[0, 120, 0.13], [70, 90, 0.07], [150, 70, 0]]) { const q = ((y + z + rausch2(x + z * 9, z, g, 31) * 170 + rausch2(x, z, g / 5, 32) * 22) % 230) / 230; if (q > 0.62) v = v * 0.6 + (0.02 + m + (1 - q) * 0.24) * (1 - t * 0.5); }
    return T(v + B[o] * 0.05, x, y, 1); }), X = c.getContext('2d');
  for (let i = 0; i < 90; i++) { const f = ['#4cc8f0', '#8c7cf4', '#5cecc8', '#f08cd0', '#f4d88c'][i % 5]; X.globalAlpha = 0.25 + hashI(i, 1, 61) * 0.5; X.fillStyle = f; X.fillRect(Math.floor(hashI(i, 2, 61) * w), Math.floor(hashI(i, 3, 61) * h), 1 + (i % 7 === 0 ? 1 : 0), 1); } X.globalAlpha = 1; return c; });
// Quallen: Schirm mit Licht darin, vier Schläge
const QUALLE = { blau: ['#0c2c6c', '#1c5cb4', '#48a8f0', '#a8e8ff', '#f4ffff'], rosa: ['#481458', '#90308c', '#e060b4', '#ffb0dc', '#fff4fc'], gruen: ['#0c4848', '#188478', '#44ccA0', '#b4ffd4', '#f8fff4'], lila: ['#241858', '#5038a4', '#8c74ec', '#ccc0ff', '#fcf8ff'] };
const qualle = (f, n) => stoff('ko_qualle' + f + n, () => { const c = leinen(64, 116), X = c.getContext('2d'), P = P3(...QUALLE[f]), auf = [0, 0.5, 1, 0.5][n], rx = 23 - auf * 5, ry = 19 + auf * 5, F = leiter(P);
  for (let i = 0; i < 9; i++) { const x0 = 32 + (i - 4) * rx * 0.2; X.strokeStyle = rgb(P[i % 3 ? 2 : 3]); X.globalAlpha = 0.75; X.lineWidth = i % 3 ? 1 : 3; X.beginPath(); for (let y = 0; y < 82 - Math.abs(i - 4) * 7; y += 3) { const q = x0 + Math.sin(y / 11 + i * 1.3 + n * 0.8) * (1 + y / 16) + (i - 4) * y * 0.02; y ? X.lineTo(q, 28 + y) : X.moveTo(q, 28); } X.stroke(); }
  X.globalAlpha = 1; X.drawImage(ganz(64, 40, (x, y) => { const a = (x + 0.5 - 32) / rx, b = (y - 5 - ry) / ry, s = 5 + ry + 3 + Math.sin(a * 13) * 2.4; if (y > s || a * a + Math.min(0, b) ** 2 > 1) return null; const d = a * a + b * b, v = 0.24 + Math.max(0, 1 - Math.abs(d - 0.92) * 5) * 0.4 + Math.max(0, 1 - Math.hypot(a, (y - 16) / 9) * 1.1) * 0.6 + (y > s - 3 ? 0.4 : 0) + (Math.abs(Math.sin(a * 9)) > 0.93 ? 0.12 : 0); const e = F(v, x, y, 0.7); return [e[0], e[1], e[2], 0.9]; }), 0, 0); return c; });
// Laternenfisch: hinten fast nichts, vorne ein Licht
const laterne = (n, links) => stoff('ko_laterne' + n + links, () => { const c = leinen(56, 40), X = c.getContext('2d'); if (links) { X.translate(56, 0); X.scale(-1, 1); } const b = ganz(44, 30, (x, y) => { const a = (x - 20) / 16, q = (y - 17) / (10 * (1 - Math.max(0, -a) * 0.35)), F = leiter(P3('#14204c', '#243c74', '#3c60a0', '#6490cc')); if (a * a + q * q < 1) { if (x > 23 && Math.abs(y - 21 - (x - 23) * 0.06) < 1.6) return (x & 2) ? [214, 240, 255] : [8, 10, 30]; if (Math.hypot(x - 27, y - 13) < 3) return Math.hypot(x - 28, y - 13) < 1.4 ? [10, 12, 34] : [200, 255, 220]; return F(0.4 - q * 0.35 + ((x % 5 === 0 && y === 19) ? 0.6 : 0), x, y); } const s = [0, 2, 0, -2][n]; if (x < 8 && x > 0 && Math.abs(y - 17 - s * (7 - x) / 7) < 2 + (8 - x) * 0.9 - (x < 3 ? (3 - x) * 1.6 : 0)) return F(0.42, x, y); return null; }); X.drawImage(b, 5, 6); X.strokeStyle = '#4c70a8'; X.lineWidth = 1.5; X.beginPath(); X.moveTo(28, 14); X.quadraticCurveTo(36, -2, 49, 10); X.stroke(); X.fillStyle = '#fffbd8'; X.beginPath(); X.arc(50, 12, 3, 0, 7); X.fill(); return c; });
const SCHWEB = [['blau', 1, 150, 330, 0.5], ['rosa', 1.25, 480, 250, 0.52], ['lila', 0.8, 300, 520, 0.46], ['gruen', 1, 560, 640, 0.5], ['rosa', 0.7, 130, 720, 0.45], ['blau', 1.5, 420, 860, 0.56], ['lila', 1.1, 90, 1010, 0.5], ['gruen', 0.75, 620, 980, 0.46], ['rosa', 1.1, 330, 1180, 0.52], ['blau', 0.7, 600, 90, 0.45], ['lila', 1.3, 60, 130, 0.54]];
// Eine Lichterkette, länger als man glaubt
function kette(X, x, y, u, n, f) { for (let i = 0; i < n; i++) { const q = i / n, a = x + i * 9 + Math.sin(u / 60 + i * 0.16) * 6, b = y + Math.sin(u / 80 + i * 0.22) * 26, p = 0.5 + 0.5 * Math.sin(u / 14 - i * 0.5); X.fillStyle = 'rgba(' + FARBE[f] + ',' + (0.25 + p * 0.7).toFixed(2) + ')'; const r = 1 + (i % 4 === 0 ? 1.6 : 0.4) + p * 0.6; X.beginPath(); X.arc(a, b, r, 0, 7); X.fill(); } }
function maleTiefe(X, k, kx, ky) {
  const u = bildNr, w = welle((ky + 160) / 32, k.h), glatt = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(tiefeBild(k), Math.round(kx * ZUG), Math.round(ky * ZUG), 480, 320, 0, 0, 480, 320); X.imageSmoothingEnabled = glatt;
  kette(X, 520 - ((u * 0.24 + kx * 0.5) % 1500), 250 - ((ky * 0.5) % 420), u, 90, 'tuerkis'); if (ky > 500) kette(X, -300 + ((u * 0.17) % 1400), 640 - (ky - 500) * 0.5, u, 60, 'rosa');
  for (const [i, [f, g, x, y, z]] of SCHWEB.entries()) { const h = Math.sin(u / 96 + i * 1.7), px = x * 1.1 - kx * z + Math.sin(u / 260 + i) * 46, py = y + 160 * (1 - z) - ky * z + h * 26, b = qualle(f, (Math.floor(u / 26) + i) & 3); if (px < -90 || px > 520 || py < -140 || py > 360) continue; const L = scheibe(f), r = 74 * g * (0.8 + w * 0.6); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.5 + w * 0.5; X.drawImage(L, px - r, py - r + 20, r * 2, r * 2); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 0.86; X.drawImage(b, Math.round(px - 32 * g), Math.round(py), Math.round(64 * g), Math.round(116 * g)); X.globalAlpha = 1; }
  for (let i = 0; i < 6; i++) { const li = i & 1, v = 0.24 + hashI(i, 1, 71) * 0.2, x = ((hashI(i, 2, 71) * 900 + (li ? -1 : 1) * u * v - kx * 0.6) % 700 + 700) % 700 - 100, y = 120 + i * 210 - ky * 0.6 + Math.sin(u / 50 + i) * 9 + 60; if (y < -40 || y > 340) continue; const lx = x + (li ? 8 : 48), r = 46; X.drawImage(laterne((Math.floor(u / 9) + i) & 3, li), Math.round(x), Math.round(y)); X.globalCompositeOperation = 'lighter'; X.drawImage(scheibe('gold'), lx - r, y + 12 - r, r * 2, r * 2); X.globalCompositeOperation = 'source-over'; }
  riese(X, k, kx, ky);
}

// ---------- Hinter dem Fenster: erst ein Auge, dann sehr lange nichts ----------
const HAUT = P3('#040a20', '#081434', '#0e2050', '#16306c', '#224484', '#365f9c', '#5684b4');
const flanke = () => stoff('ko_flanke', () => { const F = leiter(HAUT); return ganz(256, 190, (x, y) => { const s = Math.sin(x / 256 * 2 * PI) * 5, f = Math.sin((y + s + Math.sin(x / 128 * 2 * PI) * 2) / 4.6); let v = 0.42 - y / 190 * 0.3 + (y > 92 ? (f > 0.4 ? 0.14 : f < -0.6 ? -0.2 : 0) : (rausch2(x % 256, y, 13, 6) - 0.5) * 0.12); for (const [a, b, r] of [[40, 40, 12], [150, 24, 8], [210, 62, 15], [96, 70, 6]]) { const d = Math.hypot(x - a, y - b); if (d < r) v += d > r - 3 ? 0.2 : -0.08; } return F(v, x, y, 0.8); }); });
const kopfBild = () => stoff('ko_kopf', () => { const F = leiter(HAUT); return ganz(330, 190, (x, y) => { const oben = 8 + Math.max(0, 1 - x / 240) ** 2 * 128, unten = 188 - Math.max(0, 1 - x / 130) ** 2 * 40; if (y < oben || y > unten) return null; const maul = 136 + Math.sin(x / 50) * 6 - x * 0.09; let v = 0.46 - y / 190 * 0.3 + (y < oben + 5 ? 0.22 : 0) + (rausch2(x, y, 14, 6) - 0.5) * 0.12; if (y > maul) v += Math.sin((y + x * 0.1) / 4.6) > 0.4 ? 0.13 : -0.05; if (Math.abs(y - maul) < 2.4 && x < 230) v = 0.02; const d = Math.hypot(x - 216, (y - 84) * 1.12); if (d < 62) v += d > 47 ? -0.12 : 0.06; return F(v, x, y, 0.8); }); });
const auge = (z) => stoff('ko_auge' + z, () => { const G = leiter(P3('#5c2c10', '#a45c18', '#e09c2c', '#fcd45c', '#fff4a8')), F = leiter(HAUT), auf = [1, 0.55, 0.06][z]; return ganz(96, 84, (x, y) => { const a = (x + 0.5 - 48) / 44, b = (y + 0.5 - 42) / 37, d = Math.hypot(a, b); if (d > 1) return null; const lid = -1 + (1 - auf) * 1.12, ul = 1 - (1 - auf) * 0.86, g = Math.sqrt(Math.max(0, 1 - a * a)); if (b < lid * g || b > ul * g) return F(0.5 + (Math.abs(b - lid * g) < 0.09 ? 0.26 : 0) + Math.sin(b * 22) * 0.06, x, y); if (d > 0.93) return [6, 8, 24]; const w = Math.atan2(b, a); return G(0.94 - d * 0.78 + Math.sin(w * 26) * 0.07 + Math.sin(w * 11 + 1) * 0.06, x, y, 0.8); }); });
const RIESE = { t: 0, war: 0 };
function riese(X, k, kx, ky) {
  const s = W.s, da = s.y >= 23 && s.y <= 27 && s.x >= 14 && s.x <= 26; if (RIESE.karte !== k || (!da && RIESE.t > 2600)) { RIESE.karte = k; RIESE.t = 0; } if ((da || RIESE.t) && RIESE.bild !== bildNr) { RIESE.t++; RIESE.bild = bildNr; }
  const [fx, fy, fa, fb] = FENSTER, x0 = fx - fa - kx, y0 = fy - fb - ky; if (x0 > 480 || x0 + fa * 2 < 0 || y0 > 320 || y0 + fb * 2 < 0) return;
  X.save(); X.beginPath(); X.rect(x0 - 6, y0 - 6, fa * 2 + 12, fb * 2 + 12); X.clip(); X.globalCompositeOperation = 'source-over'; X.fillStyle = '#04081c'; X.fillRect(x0 - 6, y0 - 6, fa * 2 + 12, fb * 2 + 12);
  const t = RIESE.t; if (t > 40 && t < 2560) {
    // der Weg des Kopfes: langsam herein, stehen bleiben, schauen, weiterziehen
    const weg = t < 230 ? 300 * (1 - weich((t - 40) / 190)) : t < 560 ? 0 : -((t - 560) ** 1.25) * 0.29, hx = fx - 216 + weg - kx, hy = fy - 84 - ky + Math.sin(t / 70) * 5, F = flanke(), K = kopfBild(), ende = 1900;
    for (let x = 0; x < ende; x += 256) { const a = hx + 322 + x; if (a > x0 + fa * 2 + 8 || a + 256 < x0) continue; X.drawImage(F, Math.round(a), Math.round(hy)); }
    X.drawImage(K, Math.round(hx), Math.round(hy)); const z = (t > 250 && t < 262) || (t > 400 && t < 410) ? 2 : t < 170 ? 2 : t < 200 || (t > 246 && t < 268) || (t > 396 && t < 414) || t > 545 && t < 600 ? 1 : 0, ax = hx + 168, ay = hy + 43; X.drawImage(auge(z), Math.round(ax), Math.round(ay));
    if (z < 2) { const dx = klemm((s.px * 2 + 16 - kx - ax - 48) * 0.07, -9, 9), h = z ? 13 : 25; X.fillStyle = '#05060f'; X.beginPath(); X.ellipse(ax + 48 + dx, ay + 47, 8, h, 0, 0, 7); X.fill(); X.fillStyle = '#fffef0'; X.beginPath(); X.ellipse(ax + 34, ay + 30, 7, 5, -0.4, 0, 7); X.fill(); X.fillRect(Math.round(ax + 62), Math.round(ay + 56), 4, 4); }
    X.globalCompositeOperation = 'lighter'; const n0 = Math.floor((x0 - hx) / 46) - 1; for (let i = n0; i < n0 + 8; i++) { if (i < 6 || i * 46 > 322 + ende) continue; const p = 0.45 + 0.55 * Math.sin(t / 26 + i * 0.8) ** 2; for (const [q, r, f] of [[78, 20, 'tuerkis'], [26, 10, 'blau']]) { X.globalAlpha = p; X.drawImage(scheibe(f), hx + i * 46 - r, hy + q + Math.sin(i * 1.9) * 7 - r, r * 2, r * 2); X.fillStyle = '#dcfffa'; X.fillRect(Math.round(hx + i * 46 - 1), Math.round(hy + q + Math.sin(i * 1.9) * 7 - 1), 3, 3); } }
    if (z < 2) { X.globalAlpha = 0.5; X.drawImage(scheibe('gold'), ax - 30, ay - 30, 156, 144); } X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  }
  X.restore();
}
RIESE.steht = () => RIESE.t > 200 && RIESE.t < 560; window.KO_RIESE = RIESE;
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, ...r) { if (k.id === 'ub_graben' && KARTEN[k.id] === k && W && W.karte === k) maleTiefe(X, k, kx, ky); return alt(X, k, kx, ky, ...r); }; }

// ---------- Was auf den Simsen wächst ----------
Object.assign(KORALLE, { glutblau: P3('#0c1848', '#16387c', '#2070b8', '#3cb8e8', '#94f0fc', '#f4ffff'), glutrosa: P3('#34104c', '#681c70', '#ac3498', '#ec64bc', '#ffb0dc', '#fff4fa'), glutgruen: P3('#083440', '#0c5c5c', '#189078', '#40d08c', '#a8f8b0', '#f8ffe8'), glutgold: P3('#40203c', '#74384c', '#b86848', '#f0a848', '#ffe08c', '#fffce0') });
const GLUT = ['glutblau', 'glutrosa', 'glutgruen', 'glutgold'], GLUTLICHT = { glutblau: 'blau', glutrosa: 'rosa', glutgruen: 'gruen', glutgold: 'gold' };
// Leuchtfäden, die vom Rand eines Simses ins Nichts hängen
const faeden = (n, st) => stoff('ko_faeden' + n + '_' + st, () => { const c = leinen(48, 96), X = c.getContext('2d'), P = KORALLE[GLUT[n & 3]]; for (let i = 0; i < 6; i++) { const x = 6 + i * 7 + hashI(i, n, 1) * 4, l = 34 + hashI(i, n, 2) * 52; for (let y = 0; y < l; y++) { const q = y / l; X.fillStyle = rgb(P[Math.min(5, Math.floor(q * q * 4.6) + (y % 9 === 0 ? 1 : 0))]); X.fillRect(Math.round(x + Math.sin(y / 15 + i + st * 0.7) * (1 + q * 3)), y, q > 0.75 ? 2 : 2 - (y & 1), 1); } const e = x + Math.sin(l / 15 + i + st * 0.7) * 4; X.fillStyle = rgb(P[5]); X.beginPath(); X.arc(e + 1, l, 2.6, 0, 7); X.fill(); } return c; });
// Röhrenwürmer: helle Rohre, oben ein Federbusch, der im Takt herauskommt
const wuermer = (n, auf) => stoff('ko_wurm' + n + auf, () => { const b = new Blatt(54, 72), R = P3('#4c4470', '#7c74a0', '#aca8c8', '#d8d8e8', '#f8f8ff'), P = KORALLE[['glutrosa', 'glutgold', 'glutgruen'][n % 3]]; b.schatten(27, 66, 20, 4, 0.4); for (const [x, h, d] of [[14, 26, 3.4], [40, 22, 3.2], [22, 40, 4], [33, 34, 3.8], [27, 18, 3.4]]) { b.schlauch([[x + (n & 1 ? 3 : -2), 66], [x, 66 - h * 0.5], [x + (x < 27 ? -3 : 3), 66 - h]], [d, d * 0.9], R, { v: 0 }); const tx = x + (x < 27 ? -3 : 3), ty = 66 - h; for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.36 * (0.4 + auf * 0.3), l = 5 + auf * 5; b.schlauch([[tx, ty], [tx + Math.cos(a) * l, ty + Math.sin(a) * l]], [1.6, 1.2], P, { v: 0.2 }); b.px(Math.round(tx + Math.cos(a) * l), Math.round(ty + Math.sin(a) * l), P[5]); } } b.rand([16, 14, 44]); return b.bild(); });
const spalt = (f) => stoff('ko_spalt' + f, () => { const H = leiter(P3('#fcfffa', '#c0fff0', '#5ce4dc', '#2494b4', '#18508c')), S = leiter(P3('#2c3868', '#4c5c90', '#7c90b8', '#b4c8dc', '#e8f4f4')); return ganz(68, 48, (x, y) => { const a = (x + 0.5 - 34) / 30, b = (y + 0.5 - 25 + Math.sin(x / 9 + f) * 3) / 17, n = (rausch2(x, y, 8, f + 3) - 0.5) * 0.24, d = Math.hypot(a, b) + n; if (d > 1.02) return null; const m = Math.abs(b) * 2.6 + a * a * 1.1 + n; return m < 1 ? H(m * 0.95, x, y, 0.6) : S(0.42 - b * 0.4 + brocken(x, y, 12, 8) * 0.5 + (m < 1.16 ? 0.3 : 0) - (d > 0.9 ? 0.25 : 0), x, y, 0.6); }); });
// Blasen aus einem Spalt. stark 0 bis 1
function saeulchen(X, x, y, u, stark, h) { for (let i = 0; i < 14; i++) { const q = ((u + i * 13) % 180) / 180; if (hashI(i, Math.floor((u + i * 13) / 180), 5) > 0.35 + stark) continue; const r = 1 + Math.floor(hashI(i, 2, 6) * 4 * (0.5 + q)); X.globalAlpha = Math.min(1, q * 8, (1 - q) * 3) * 0.95; X.drawImage(TAUCHEN.blaeschen(r), Math.round(x + (hashI(i, 3, 6) - 0.5) * 22 + Math.sin(u / 11 + i) * (2 + q * 5) - r), Math.round(y - q * h - r)); } X.globalAlpha = 1; }
const spaltLeben = (punkte, art) => (k, X, kx, ky) => punkte(k).map(([x, y, st]) => ({ y: y * 32 + 30, z(X) { const px = x * 32 + 16 - kx, py = y * 32 + 16 - ky; if (px > -40 && px < 520 && py > -20 && py < 480) saeulchen(X, px, py, bildNr, st !== undefined ? st : 0.15 + welle(y, k.h) * 0.6, art); } }));
const lichtAn = (k, x, y, r, f, st) => (LICHTER[k.id] = LICHTER[k.id] || []).push({ x, y, r, f, st: st || 1 });
UBMAL.karte.ub_graben = {
  wahl: { dicht: 0, tang: 0, halm: P3('#0a1840', '#10306c', '#1858a0', '#2494d0', '#64dcf4', '#e8ffff') },
  dinge(k, stell, L) {
    LICHTER[k.id] = []; const at = (x, y) => (k.z[y] || [])[x] || '#', geh = (x, y) => at(x, y) !== '#', F = k.ubF;
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) { const c = at(x, y), z = hashI(x, y, 81), n = Math.floor(hashI(x, y, 82) * 4);
      if (c === ',') { const nr = (x * 3 + y * 5) & 7; L.push(regt({ x: x * 32 + 4 - (z * 22 | 0), t: y * 32 - 29, y: y * 32 + 13, extra: true }, () => UBMAL.halme(nr, UBMAL.wiege(x, y), UBMAL.karte.ub_graben.wahl.halm))); }
      if (c === ',' && (x + y) % 2 === 0) lichtAn(k, x * 32 + 16, y * 32 + 2, 34, 'blau', 0.7);
      if (c === '=' && (x * 2 + y) % 3 === 0) lichtAn(k, x * 32 + 8 + z * 16, y * 32 + 20, 17, 'weiss', 0.75);
      if (c !== '#') continue; const inFenster = Math.abs(x - 19.1) < 4.6 && y > 16 && y < 24;
      if (!inFenster && geh(x, y + 1) && !geh(x, y - 1) && z < 0.62) { const f = GLUT[(n + (y > 22 ? 1 : 0)) & 3]; if (z < 0.2) { const nr = n; stell(() => wuermer(nr, TAUCHEN.atem() > 0.25 ? 2 : TAUCHEN.takt() < 0.36 ? 1 : 0), x, y, { dy: 5 }); lichtAn(k, x * 32 + 16, y * 32 - 8, 60, ['rosa', 'gold', 'gruen'][n % 3]); } else { const a = ['finger', 'becher', 'faecher', 'kissen', 'tisch', 'orgel', 'hirn'][Math.floor(hashI(x, y, 83) * 7)], b = UBMAL.koralle(a, f, n + (at(x, y - 2) === '#' && z > 0.45 ? 4 : 0)); stell(b, x, y, { dx: hashI(x, y, 84) * 14 - 7, dy: 4 }); lichtAn(k, x * 32 + 16, y * 32 + 30 - b.height * 0.6, 40 + b.height * 0.5, GLUTLICHT[f]); } }
      else if (geh(x, y - 1) && !geh(x, y + 1) && z < 0.5) { const nr = n; let hoch = 1; while (hoch < 4 && !geh(x, y + hoch)) hoch++; if (hoch < 3) continue; const t = Math.round(lang(F, x, y)); L.push(regt({ x: x * 32 - 8, t: t - 4, y: y * 32 + 2, extra: true }, () => faeden(nr, UBMAL.wiege(x, y)))); lichtAn(k, x * 32 + 14, t + 52, 58, GLUTLICHT[GLUT[nr & 3]], 0.8); } }
    for (const p in k.sog) { const [x, y] = p.split(',').map(Number); stell(spalt(x & 3), x, y, { dy: 6, tief: -26 }); lichtAn(k, x * 32 + 16, y * 32 + 16, 84, 'tuerkis', 1.1); }
    for (const [x, y] of [[26, 38], [3, 28], [5, 9]]) lichtAn(k, x * 32 + 16, y * 32 + 16, 40, 'gold', 0.8);
  },
  leben: spaltLeben(k => Object.keys(k.sog).map(p => p.split(',').map(Number)), 150),
};
const lang = (F, x, y) => { let t = y * 32 - 20; while (t < y * 32 + 40 && UBMAL.lies(F, x * 32 + 16, t) < 0) t++; return t; };      // hier beginnt der Abgrund
const regt = (D, fn) => Object.defineProperty(D, 'b', { enumerable: true, configurable: true, get: fn, set(v) { Object.defineProperty(this, 'b', { value: v, writable: true, configurable: true, enumerable: true }); } });

// ---------- Dunkel und Leuchten ----------
const DUNKEL = leinen(240, 160);                    // Dunkel und Leuchten liegen auf einem einzigen kleinen Blatt: Ein Licht nimmt erst Dunkel weg und legt dann einen Hauch Farbe darüber
function leuchten(k, kx, ky, dunkelheit) {
  const s = W.s, X = DUNKEL.getContext('2d'), da = []; X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.clearRect(0, 0, 240, 160);
  for (const l of LICHTER[k.id] || []) { const x = (l.x - kx) / 2, y = (l.y - ky) / 2, r = l.r / 2; if (x < -r || y < -r || x > 240 + r || y > 160 + r) continue; const p = Math.min(1, (0.42 + 0.72 * welle(l.y / 32, k.h)) * l.st); da.push([l, x, y, r * (0.9 + p * 0.16), p]); }
  if (dunkelheit) { X.fillStyle = 'rgba(3,5,26,' + (W.leuchtet ? dunkelheit * 0.62 : dunkelheit) + ')'; X.fillRect(0, 0, 240, 160); X.globalCompositeOperation = 'destination-out'; const px = s.px + 8 - kx / 2, py = s.py + 4 - ky / 2; lichtLoch(X, px, py, 88); X.globalAlpha = 0.5; lichtLoch(X, px, py, 150); X.globalAlpha = 1; for (const f of W.fig) if (Math.abs(f.px - s.px) < 140 && Math.abs(f.py - s.py) < 100) lichtLoch(X, f.px + 8 - kx / 2, f.py + 4 - ky / 2, 30);
    for (const [l, x, y, r, p] of da) { X.globalAlpha = p; X.drawImage(scheibe(l.f), x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); } }
  X.globalCompositeOperation = 'lighter'; for (const [l, x, y, r, p] of da) { X.globalAlpha = p * 0.62; X.drawImage(scheibe(l.f), x - r, y - r, r * 2, r * 2); if (l.f === 'weiss') { X.globalAlpha = p; X.fillStyle = '#cfeaff'; X.fillRect(Math.round(x) - 1, Math.round(y), 2, 1); } }
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.drawImage(DUNKEL, 0, 0, 240, 160); ctx.restore();
}
BIO.ub_tief.aussen = 'rgba(0,0,0,0)';                // dahinter ist schon gemalt
{ const alt = TAUCHEN.stimmung; TAUCHEN.stimmung = function (k, kx, ky, dunkel) {      // im Graben bleibt vom Meerlicht nur der rieselnde Staub, alles andere macht leuchten()
  if (k.id !== 'ub_graben') return alt(k, kx, ky, dunkel); const wo = (n, g) => ((n % g) + g) % g, u = bildNr; ctx.save(); ctx.fillStyle = '#c4e4ff'; for (let i = 0; i < 26; i++) { const v = 0.7 + hashI(i, 1, 51) * 0.8; ctx.globalAlpha = 0.2 + 0.4 * hashI(i, 4, 51); ctx.fillRect(Math.round(wo(hashI(i, 2, 51) * 520 - kx * v + Math.sin(u / 70 + i) * 9, 520) - 20) / 2, Math.round(wo(hashI(i, 3, 51) * 350 - ky * v + u * 0.1 * v, 350) - 15) / 2, i % 5 ? 0.5 : 1, i % 5 ? 0.5 : 1); } ctx.restore();
}; }
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  if (!EIGEN[k.id] || KARTEN[k.id] !== k) return alt(k, kx, ky, dunkel); const d = k.dunkelheit, b = k.blau; k.dunkelheit = 0; try { alt(k, kx, ky, 0); } finally { k.dunkelheit = d; k.blau = b; }
  if (d) { const s = W.s, soll = s.y >= 23 && s.y <= 26 && s.x >= 15 && s.x <= 23 ? 92 : 0; if (soll || k.kamera) { const v = RIESE.blick || 0; RIESE.blick = Math.abs(soll - v) < 1 ? soll : v + (soll - v) * 0.05; k.kamera = Math.round(RIESE.blick); } }      // vor dem Fenster schaut man nach oben
  if (d) leuchten(k, kx, ky, 0.7); else if (LICHTER[k.id]) leuchten(k, kx, ky, 0);
}; }

// ===================================================================
// 3  ATEMGRUND: Hier ist es hell, und das Licht kommt von unten. Der Sand liegt in Ringen, als hätte jemand geharkt. Es war der Atem
// ===================================================================
const MITTE = [17 * 32 + 16, 12.9 * 32], HAAR = P3('#5c5c98', '#8080bc', '#a8a4dc', '#d0c8f4', '#f0ecff', '#ffffff');
const ringweite = (x, y) => Math.hypot((x - MITTE[0]) / 1.24, y - MITTE[1]);
Object.assign(KORALLE, { feder: P3('#6470a4', '#8c9ccc', '#b8c8e8', '#dce8f8', '#f6fbff', '#ffffff'), perlrosa: P3('#7c5c94', '#a880b4', '#d4a8cc', '#f0cce0', '#ffe8f0', '#ffffff'), eistuerkis: P3('#2c6c94', '#4494b0', '#74bccc', '#acdfe4', '#dcf8f4', '#ffffff') });
EIGEN.ub_grund = (k) => {
  const w = k.w * 32, h = k.h * 32, F = k.ubF, G = UBMAL.abstand(k, c => c === ',', 2), PW = UBMAL.abstand(k, c => c === '=', 2), K64 = korn(64, 1), K32 = korn(32, 2), K8 = korn(8, 3), K4 = korn(4, 4);
  const S = leiter(P3('#6c78b8', '#8494cc', '#9cb0dc', '#b8cce8', '#d2e2f0', '#e8f2f4', '#f8fcf6', '#ffffff')), H = leiter(P3('#bce8ec', '#d4f4f0', '#eafcf4', '#ffffff')), R = leiter(P3('#7470b4', '#8c88c8', '#a8a4dc', '#c4c0ec')), B = leiter(P3('#3c4c90', '#5064a8', '#6c84c0', '#90a8d4', '#b8cce6', '#dceaf4', '#f8fdff')), SP8 = k.spalten.concat([[4, 22]]).map(([x, y]) => [x * 32 + 16, y * 32 + 20]);
  return ganz(w, h, (x, y) => {
    const o = (y & 255) << 8 | x & 255, wob = K64[o] * 34 + K32[o] * 13 + K8[o] * 4, d = UBMAL.lies(F, x, y) + wob; let nah = 1e9; for (const [a, b] of SP8) nah = Math.min(nah, Math.hypot((x - a) / 1.3, y - b));
    if (d > 0) {                                     // der Rand: runde blasse Steine, dahinter milchiges Licht
      const e = UBMAL.lies(F, x, y + 30) + K64[((y + 30) & 255) << 8 | x & 255] * 34 + K32[((y + 30) & 255) << 8 | x & 255] * 13; let v; if (e <= 0) v = 0.2 + (d / Math.max(1, d - e)) * 0.28 + brocken(x, y * 1.1, 24, 11) * 0.5; else v = 0.58 + brocken(x, y, 30, 5) * 0.5 + K64[o] * 0.14 + (e < 4 ? 0.2 : 0);
      const c = B(v, x, y, 0.7), t = weich((Math.min(d, e < 0 ? 0 : e) - 14) / 120) * 0.92; if (t < 0.02) return c; const M = [150 - y / h * 34, 190 - y / h * 34, 232 - y / h * 14]; return [c[0] + (M[0] - c[0]) * t | 0, c[1] + (M[1] - c[1]) * t | 0, c[2] + (M[2] - c[2]) * t | 0];
    }
    const rr = ringweite(x, y) + K64[o] * 9, eigen = nah < 62, q = eigen ? nah : rr, ab = eigen ? 9 : 13, a = ((q % ab) + ab) % ab / ab, st = eigen ? 1 : Math.min(1, Math.max(0, (rr - 84) / 20)); let v = 0.62 + K64[o] * 0.14 + K32[o] * 0.06 + K4[o] * 0.05, ein = UBMAL.lies(PW, x, y) + K32[o] * 8, g = Math.max(16 - Math.abs(rr - 148) + K8[o] * 8, y < 290 && x > 560 ? ein + 2 : -99);
    v += (a < 0.3 ? 0.13 : a < 0.44 ? -0.02 : a > 0.8 ? -0.17 : 0) * st; if (nah < 90) v += (1 - nah / 90) * 0.16; if (eigen && nah > 58) v -= 0.1; if (rr < 110) v += (1 - rr / 110) * 0.12;
    const gr = UBMAL.lies(G, x, y) + K32[o] * 24 + K8[o] * 14; if (gr > -2 && nah > 30) return R(0.36 + K8[o] * 0.6 + K4[o] * 0.4, x, y, 1); if (gr > -7) v -= 0.1;
    if (d > -8) v -= 0.18 * (1 + d / 8); const sch = UBMAL.lies(F, x - 5, y - 13) + K64[((y - 13) & 255) << 8 | (x - 5) & 255] * 34 + K32[((y - 13) & 255) << 8 | (x - 5) & 255] * 13; if (sch > 0) v -= 0.14 * Math.min(1, sch / 5);
    if (g > 0 && !eigen) return H(0.42 + (v - 0.6) * 0.7 + Math.min(0.3, g / 20) + (g < 2 ? -0.5 : 0), x, y, 0.8); if (g > -3 && !eigen) v -= 0.12; const kr = hashI(x, y, 14); if (kr > 0.993) v += 0.26; return S(v, x, y, 0.8);
  });
};
// Die Altmuschel. auf 0 zu, 1 einen Spalt, 2 offen
const altmuschel = (auf) => stoff('ko_altmuschel' + auf, () => {
  const W0 = 232, H0 = 196, b = new Blatt(W0, H0), cx = W0 / 2, A = P3('#34386c', '#50588c', '#7480ac', '#a0a8c8', '#ccd0dc', '#f0eee4', '#fffef2'), I = P3('#743c8c', '#a85cb0', '#dc8ccc', '#f8bcdc', '#ffe4ec', '#ffffff'), hoch = [5, 20, 72][auf], M = leiter(P3('#1c4c5c', '#2c7470', '#4ca080', '#8ccc90', '#ccf0a8')); b.schatten(cx, H0 - 22, 104, 19, 0.36);
  const falte = (a) => Math.sin(a * 17 + 0.6), saum = (a) => falte(a) * 6.5 * (1 - Math.abs(a) * 0.3), fuge = 124;
  // oben: die Schale mit ihren Rippen
  b.form(4, 0, W0 - 4, 170, (x, y) => { const a = (x + 0.5 - cx) / 104; if (Math.abs(a) >= 1) return null; const r = Math.sqrt(1 - a * a), u = fuge - hoch * Math.min(1, r * 1.25) + saum(a) * 0.9 + 12, o = u - 62 * r ** 0.8 - 10 * r - falte(a * 0.98) * 3 * r; if (y < o || y > u) return null; const t = (y - o) / Math.max(1, u - o), f = falte(a * (0.62 + t * 0.38) / (1)), wachs = Math.sin(t * 26 + f * 1.4), alt = rausch2(x, y, 15, 7) + rausch2(x, y, 5, 8) * 0.4; if (alt > 0.86 && t < 0.72 && auf < 3) return M(0.2 + (alt - 0.8) * 1.8 + f * 0.2, x, y); return tonVon(A, 0.5 + f * 0.22 - a * 0.14 - t * 0.12 + (t < 0.1 ? 0.18 : 0) + (wachs > 0.8 ? -0.14 : 0) + (t > 0.93 ? 0.22 : 0), x, y, 0.6); });
  if (auf) { b.form(8, 40, W0 - 8, 176, (x, y) => { const a = (x + 0.5 - cx) / 103; if (Math.abs(a) >= 1) return null; const r = Math.sqrt(1 - a * a), o = fuge - hoch * Math.min(1, r * 1.25) + saum(a) * 0.9 + 12, u = fuge + saum(a) + 9; if (y <= o || y > u) return null; const t = (y - o) / Math.max(1, u - o); return tonVon(I, 0.1 + t * 0.7 + r * 0.16 + (Math.sin(a * 17) * 0.06), x, y, 0.7); });
    if (auf === 2) { b.form(cx - 78, fuge - 30, cx + 78, fuge + 16, (x, y) => { const a = (x + 0.5 - cx) / 76, q = (y + 0.5 - fuge + 6) / 19; return a * a + q * q > 1 ? null : tonVon(I, 0.72 - q * 0.26 + Math.sin(a * 21) * 0.1, x, y, 0.6); }); b.kugel(cx, fuge - 24, 21, 21, P3('#c8783c', '#eca84c', '#fcd47c', '#fff0b8', '#fffdec'), { v: 0.2, rausch: 0 }); b.glanz(cx - 8, fuge - 33, 5); b.glanz(cx + 9, fuge - 14, 2); } }
  b.form(2, 100, W0 - 2, H0 - 10, (x, y) => { const a = (x + 0.5 - cx) / 108; if (Math.abs(a) >= 1) return null; const r = Math.sqrt(1 - a * a), o = fuge + saum(a) + 6 - Math.abs(a) * 4, u = fuge + 14 + 42 * r + falte(a) * 2; if (y < o || y > u) return null; const t = (y - o) / Math.max(1, u - o), f = falte(a * (1 - t * 0.24)), alt = rausch2(x, y, 13, 17) + rausch2(x, y, 5, 8) * 0.4; if (alt > 0.92 && t > 0.3) return M(0.1 + (alt - 0.8) * 1.6 + f * 0.2 - t * 0.2, x, y); return tonVon(A, 0.62 + f * 0.2 - t * 0.4 - a * 0.12 + (y < o + 3 ? 0.26 : 0) + (Math.sin(t * 15 + f) > 0.84 ? -0.14 : 0), x, y, 0.6); });
  for (const [x, y, n, f] of [[34, 104, 0, 'perlrosa'], [196, 96, 1, 'eistuerkis'], [180, 158, 2, 'perlrosa'], [52, 158, 1, 'feder']]) for (let i = 0; i < 6; i++) b.kugel(x + hashI(i, n, 3) * 16 - 8, y + (auf === 2 && y < 110 ? -26 : 0) + hashI(i, n, 4) * 9 - 4, 3.4 - i * 0.2, 3, KORALLE[f], { v: 0.12, rausch: 0 }); b.rand([42, 40, 92]); return b.bild(); });
const muschelAuf = () => !fl('ub_zugabe') || !fl('zeichen_blau') ? 0 : fl('ub_fertig') || W.altOffen ? 2 : 1;
const lichtring = () => stoff('ko_lichtring', () => { const c = leinen(256, 206), X = c.getContext('2d'); X.setTransform(1, 0, 0, 0.8, 0, 0); const g = X.createRadialGradient(128, 128, 60, 128, 128, 127); for (const [q, a] of [[0, 0], [0.5, 0.1], [0.8, 0.44], [0.92, 0.6], [1, 0]]) g.addColorStop(q, 'rgba(226,255,250,' + a + ')'); X.fillStyle = g; X.fillRect(0, 0, 256, 258); return c; });
UBMAL.karte.ub_grund = {
  wahl: { dicht: 0, tang: 0, halm: HAAR },
  dinge(k, stell, L) {
    LICHTER[k.id] = []; const at = (x, y) => (k.z[y] || [])[x] || '#', geh = (x, y) => at(x, y) !== '#', H = UBMAL.karte.ub_grund.wahl.halm;
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) { const c = at(x, y), z = hashI(x, y, 91), n = Math.floor(hashI(x, y, 92) * 4);
      if (c === ',') { const nr = (x * 3 + y * 5) & 7; L.push(regt({ x: x * 32 + 4 - (z * 22 | 0), t: y * 32 - 29, y: y * 32 + 13, extra: true }, () => UBMAL.halme(nr, UBMAL.wiege(x, y), H))); }
      if (c === ':' && z > 0.95 && !(k.taten || {})[x + ',' + y]) stell(UBMAL.muschel(n + (z > 0.975 ? 4 : 0)), x, y, { dy: -6, dx: z * 90 % 14 - 7, tief: -60 });
      if (c !== '#') continue; const hinten = geh(x, y + 1), vorn = geh(x, y - 1), tief = !hinten && !vorn && !geh(x - 1, y) && !geh(x + 1, y); if (Math.abs(x - 20) < 3 && y < 4 && !tief) continue;
      if ((hinten && z < 0.72) || (tief && z < 0.5)) { const f = ['feder', 'perlrosa', 'feder', 'eistuerkis'][n], a = ['faecher', 'becher', 'faecher', 'orgel', 'finger'][Math.floor(hashI(x, y, 93) * 5)], frei = !geh(x, y - 1) && !geh(x, y - 2) && !geh(x, y - 3), b = UBMAL.koralle(a, f, n + (frei && z < 0.4 ? 4 : 0)); if (!frei && b.height > 60) continue; stell(tief ? UBMAL.dunst(b, 0.5, [156, 194, 232]) : b, x, y, { dx: hashI(x, y, 94) * 16 - 8, dy: 4 }); }
      else if (vorn && z < 0.4) stell(UBMAL.koralle(z < 0.2 ? 'kissen' : 'hirn', ['perlrosa', 'feder', 'eistuerkis'][n % 3], n), x, y, { dx: hashI(x, y, 94) * 12 - 6, dy: 6 }); }
    for (const [x, y] of k.spalten) { stell(spalt(x & 3), x, y, { dy: 6, tief: -26 }); lichtAn(k, x * 32 + 16, y * 32 + 18, 70, 'tuerkis', 0.8); } stell(spaltKlein(), 4, 22, { dy: 2, tief: -26 }); lichtAn(k, 4 * 32 + 16, 22 * 32 + 14, 34, 'rosa', 0.8);
    stell(() => altmuschel(muschelAuf()), 17, 14, { dy: 26, tief: -6 }); lichtAn(k, MITTE[0], MITTE[1] + 10, 150, 'gold', 0.01);
  },
  leben(k, X, kx, ky) {
    const t = TAUCHEN.takt(), L = spaltLeben(q => q.spalten.map(([x, y]) => [x, y, t < 0.42 ? Math.sin(t / 0.42 * PI) * 0.8 : 0.02]), 210)(k, X, kx, ky); L.push(...spaltLeben(() => [[4, 22, 0.04 + (hashI(Math.floor(bildNr / 90), 3, 3) > 0.7 ? 0.5 : 0)]], 80)(k, X, kx, ky));
    // Der Atem läuft als Lichtring über den Sand, erst hinaus, dann bleibt es still
    if (t < 0.5) L.push({ y: -9998, z(X) { const q = t / 0.5, r = 90 + q * 470, c = lichtring(); X.save(); X.globalAlpha = Math.sin(q * PI) * 0.55; X.beginPath(); X.rect(0, 0, 480, 320); X.clip(); X.drawImage(c, MITTE[0] - kx - r * 1.24, MITTE[1] - ky - r * 1.0, r * 2.48, r * 2.0); X.restore(); } });
    if (muschelAuf() === 2) L.push({ y: 15 * 32 + 30, z(X) { X.save(); X.globalCompositeOperation = 'lighter'; const r = 120 + Math.sin(bildNr / 40) * 10; X.globalAlpha = 0.8; X.drawImage(scheibe('gold'), MITTE[0] - kx - r, MITTE[1] - ky - r, r * 2, r * 2); X.restore(); } });
    return L; },
};
const spaltKlein = () => stoff('ko_spaltklein', () => { const c = leinen(36, 26), X = c.getContext('2d'); X.imageSmoothingEnabled = false; const b = spalt(2); X.drawImage(b, 0, 0, b.width, b.height, 0, 0, 36, 26); return c; });
}
