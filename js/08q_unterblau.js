'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Aussehen. Der Baukasten UBMAL, damit alle Orte unter Wasser denselben Ton treffen, und die Ankunftslichtung im Buntriff als Muster
//
// JEDE KARTE IM FREIEN sieht von selbst gut aus: # wird rundes, bewachsenes Riff, : Sand, = getretener Sand, , Seegras, das sich wiegt, ^ T S wie gewohnt.
// Was eine Karte eigen macht, steht in UBMAL.karte[id] = { wahl: { ... }, dinge(k, stell, L), boden(m, k), leben(k, X, kx, ky, nr) }, alles freiwillig:
//   wahl    Farben und Wuchs: sand, fels (Leitern dunkel nach hell), dunst [r, g, b] (wohin das Riff in der Ferne verblasst), wand (Höhe der Felskante, 26), rasen, halm (Leitern des Seegrases),
//           wuchs: [Namen aus UBMAL.KORALLE], arten: [Namen aus UBMAL.ARTEN], dicht 0 bis 1 (wie voll das Riff steht), polster 0 bis 1 (Korallenpolster auf dem Fels), tang 0 bis 1 (Anteil Tang im Riff)
//           frei: [[x, y, w, h], ...] Felder, auf denen nichts von selbst wächst
//   dinge   stell(bild, x, y, { dx, dy, tief, licht, s }) stellt ein Bild auf ein Feld, Mitte auf Mitte, Unterkante auf Unterkante. s: [Breite] Schatten. Für Bewegtes ist bild eine Funktion, die je Bild eines liefert
//   boden   malt einmal in den fertigen Boden, m ist ein Malstift wie aus mal()
//   wiege   (x, y) Stellung des Seegrases, 0 bis 3 wiegt sich, 4 und 5 drückt eine Welle um. riff(k, x, y, G) malt selbst, was auf # wächst, siehe Tangwald
//   leben   Dinge in Bewegung: Liste von { y, z(X) }, wie bew in zeichneWelt. Fische macht UBMAL.fische(kx, ky, [x, y, Farbe, Zahl, Umkreis])
//
// BILDER (alle merken sich selbst, man darf sie in jedem Bild neu abrufen)
//   UBMAL.koralle(art, farbe, nr)     art aus ARTEN: geweih faecher hirn orgel tisch kissen becher anemone finger. nr 0 bis 3 sind andere Wüchse, ab 4 dieselben in groß
//   UBMAL.streifen(nr, m, stellung)   ein Streifen Seegras, legt teile() von selbst
//   UBMAL.tang(nr, hoch, stellung)    Tangwedel, stellung 0 bis 3 kommt aus UBMAL.wiege(x, y). UBMAL.halme(nr, stellung, art) ein Feld Seegras, UBMAL.weich(fn, x) macht daraus ein bewegtes Bild
//   UBMAL.muschel(nr) 0 bis 7 kleine Muscheln, Schnecken, Seesterne. UBMAL.riesenmuschel(offen 0 bis 2). UBMAL.fels(nr). UBMAL.kopie(bild), UBMAL.dunst(bild, stark) blasser und blauer, für die Ferne
//   UBMAL.summ(nr, wach)              eine der zwölf Summmuscheln. Sie liegen von selbst da (SUMMORT in js/05m_unterblau.js). UBMAL.summ.zahl() wie viele man schon gehört hat, UBMAL.summ.war(nr) diese hier
//   UBMAL.brocken(x, y, g, s)         rundes Felsmuster für eigene Flächen: Helligkeit -0.5 bis 0.5, danach steht in UBMAL.fuge der Abstand zur Fuge
//   UBMAL.leiter(P)(v, x, y, stark)   Farbe aus einer Leiter mit feinem Raster. UBMAL.ganz(w, h, fn) malt ein Bild Punkt für Punkt
// FLÄCHEN   UBMAL.boden(k, wahl) der Boden allein, UBMAL.teile(k) Boden und Dinge einer Karte. UBMAL.umgebung(art) für Räume, siehe unten. UBMAL.kampf[art]() die Kampfplätze hell, gruen, tief. Welcher gilt, sagt k.kampfplatz oder k.blau
// ===================================================================
const UBMAL = {};
{
const { Blatt, P3 } = window.AR_PRUEFUNG.MALZEUG, FEIN = 4, ZELLE = K2 / FEIN;
const klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = (t) => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); }, leinen = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const RASTER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const leiter = (P) => { const n = P.length; return (v, x, y, stark) => { const t = Math.floor(v * n + RASTER[(y & 3) << 2 | x & 3] * (stark === undefined ? 0.8 : stark)); return P[t < 0 ? 0 : t >= n ? n - 1 : t]; }; };
const korn = (g, s) => stoff('ub_korn' + g + '_' + s, () => { const N = 256 / g, K = new Float32Array(65536), Q = (a, b) => hashI(((a % N) + N) % N, ((b % N) + N) % N, s); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / g, v = y / g, i = u | 0, j = v | 0, f = u - i, e = v - j, a = f * f * (3 - 2 * f), b = e * e * (3 - 2 * e); K[y << 8 | x] = (Q(i, j) * (1 - a) + Q(i + 1, j) * a) * (1 - b) + (Q(i, j + 1) * (1 - a) + Q(i + 1, j + 1) * a) * b - 0.5; } return K; });
const ganz = (w, h, fn) => { const c = leinen(w, h), X = c.getContext('2d'), im = X.createImageData(c.width, c.height), d = new Uint32Array(im.data.buffer); for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i++) { const f = fn(x, y); if (f) d[i] = (f.length > 3 ? f[3] * 255 | 0 : 255) << 24 | f[2] << 16 | f[1] << 8 | f[0]; } X.putImageData(im, 0, 0); return c; };
// abstand(k, ist): Punkte bis zum weich gerundeten Rand der Felder, für die ist(Zeichen, x, y) gilt, innen größer null
function abstand(k, ist, rund) {
  const w = k.w * FEIN, h = k.h * FEIN, n = w * h; let v = new Float32Array(n), u = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v[y * w + x] = ist(k.z[y >> 2][x >> 2], x >> 2, y >> 2) ? 1 : 0;
  const glatt = (r) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += v[klemm(y + dy * i, 0, h - 1) * w + klemm(x + dx * i, 0, w - 1)]; u[y * w + x] = s / (2 * r + 1); } [v, u] = [u, v]; } }; for (let i = 0; i < (rund || 2); i++) glatt(2);
  const fern = (innen) => { const m = Math.max(w, h), D = new Float32Array(n), f = new Float32Array(m), q = new Int32Array(m), z = new Float32Array(m + 1); for (let i = 0; i < n; i++) D[i] = (v[i] > 0.5) === innen ? 1e9 : 0;
    const zug = (von, st, l) => { let j = 0; for (let i = 0; i < l; i++) f[i] = D[von + i * st]; q[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let i = 1; i < l; i++) { let s; do { const r = q[j]; s = (f[i] + i * i - f[r] - r * r) / (2 * i - 2 * r); } while (s <= z[j] && --j >= 0); j++; q[j] = i; z[j] = s; z[j + 1] = 1e9; } j = 0; for (let i = 0; i < l; i++) { while (z[j + 1] < i) j++; D[von + i * st] = (i - q[j]) * (i - q[j]) + f[q[j]]; } }; for (let x = 0; x < w; x++) zug(x, w, h); for (let y = 0; y < h; y++) zug(y * w, 1, w); return D; };
  const I = fern(true), A = fern(false); for (let i = 0; i < n; i++) v[i] = klemm((v[i] > 0.5 ? Math.sqrt(I[i]) - 0.5 : 0.5 - Math.sqrt(A[i])) * ZELLE, -900, 900); glatt(1); return { v, w, h };
}
const lies = (F, x, y) => { const a = klemm((x - 3.5) / ZELLE, 0, F.w - 1.001), b = klemm((y - 3.5) / ZELLE, 0, F.h - 1.001), i = a | 0, j = b | 0, p = a - i, q = b - j, o = j * F.w + i, V = F.v; return (V[o] * (1 - p) + V[o + 1] * p) * (1 - q) + (V[o + F.w] * (1 - p) + V[o + F.w + 1] * p) * q; };
// Runde Brocken: jede Zelle eine Kuppel, Licht von links oben. ZELL sagt danach, welche Zelle es war
let ZELL = 0; const FUGEN = {}, streu = (s) => FUGEN[s] || (FUGEN[s] = (() => { const T = new Float32Array(64 * 64 * 3); for (let i = 0; i < 4096; i++) { T[i * 3] = hashI(i & 63, i >> 6, s) * 0.8 + 0.1; T[i * 3 + 1] = hashI(i & 63, i >> 6, s + 1) * 0.8 + 0.1; T[i * 3 + 2] = hashI(i & 63, i >> 6, s + 2); } return T; })());
function brocken(x, y, g, s) {
  const T = streu(s || 3), u = x / g, v = y / (g * 0.8), i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, dx = 0, dy = 0, z = 0;
  for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const n = ((j + q) & 63) * 64 + ((i + p) & 63), e = u - i - p - T[n * 3], f = v - j - q - T[n * 3 + 1], d = e * e + f * f; if (d < a) { b = a; a = d; dx = e; dy = f; z = T[n * 3 + 2]; } else if (d < b) b = d; }
  a = Math.sqrt(a); b = Math.sqrt(b); UBMAL.fuge = b - a; ZELL = z; return klemm(0.16 - dx * 0.34 - dy * 0.5 - a * a * 0.42, -0.5, 0.5) - Math.max(0, 0.13 - (b - a)) * 2.2;
}

// ===================================================================
// FARBEN
// ===================================================================
const SAND = P3('#4c78a0', '#6c98ac', '#92b6b4', '#b8ccb4', '#d8dcb4', '#ebe6c0', '#f8f2d6', '#fffdec'), FELS = P3('#1a2450', '#263668', '#384e80', '#506c96', '#7090ac', '#98b6c0', '#c4dcd4'), DUNST = [30, 104, 160], RASEN = P3('#124048', '#1a5654', '#26705c', '#3a8c64', '#5caa6e'), HALM = P3('#0e3c44', '#1a5c54', '#2c8260', '#52aa68', '#8ccc78', '#ccec9c');
const KORALLE = {
  rosa: P3('#6c1c4c', '#a43468', '#dc5a88', '#f88cac', '#ffc0cc', '#fff0ee'), orange: P3('#7c2c1c', '#b84c24', '#e87834', '#fca854', '#ffd488', '#fff4c8'), lila: P3('#382466', '#5a3c98', '#8460c8', '#ae8ce8', '#d4bcfa', '#f6ecff'), gelb: P3('#7a4e14', '#b07c1c', '#dcac30', '#f6d254', '#fff094', '#fffddc'),
  tuerkis: P3('#0c4c5c', '#14707c', '#2c9c9c', '#5cc8bc', '#a0ecd8', '#e8fff4'), rot: P3('#5c1424', '#942430', '#cc4440', '#f07460', '#ffb09c', '#ffe8dc'), creme: P3('#7c6470', '#a88c8c', '#d0b8a8', '#ecdcc4', '#faf2dc', '#fffdf4'), blau: P3('#182c70', '#2848a4', '#446cd4', '#749cf0', '#b0ccfc', '#ecf6ff'),
};
const NAMEN = Object.keys(KORALLE), ARTEN = ['geweih', 'faecher', 'hirn', 'orgel', 'tisch', 'kissen', 'becher', 'anemone', 'finger'], RAND = (P) => P[0].map((q, i) => Math.round(q * 0.45 + [14, 16, 52][i] * 0.55));
const kopie = (b) => { const c = leinen(b.width, b.height); c.getContext('2d').drawImage(b, 0, 0); return c; };
let NR = 0; const nrVon = new WeakMap(), kenn = (b) => { let n = nrVon.get(b); if (!n) nrVon.set(b, n = ++NR); return n; };
const dunst = (b, st, F) => { const s = Math.round(st * 10); if (!s) return b; const D = F || DUNST; return stoff('ub_dunst' + kenn(b) + '_' + s + D, () => { const c = kopie(b), X = c.getContext('2d'); X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(' + D + ',' + s / 10 + ')'; X.fillRect(0, 0, c.width, c.height); return c; }); };

// ===================================================================
// KORALLEN, je Art eine eigene Gestalt. In groß ist alles anderthalb mal so groß gebaut, nicht vergrößert
// ===================================================================
const GEMALT = {
  geweih(b, P, r, g) { const w = b.w / 2, u = b.h - 5, ast = (x, y, a, l, d) => { const p = x + Math.cos(a) * l, q = y + Math.sin(a) * l * 0.92; b.schlauch([[x, y], [(x + p) / 2 + (r() - 0.5) * 3, (y + q) / 2], [p, q]], [d, Math.max(1.5, d * 0.72)], P, { v: 0.04 + (u - q) / b.h * 0.2 }); if (l > 6 * g && d > 1.5) for (const s of r() < 0.3 ? [-0.62, 0, 0.6] : [-0.46 - r() * 0.2, 0.42 + r() * 0.24]) ast(p, q, a + s, l * (0.7 + r() * 0.1), d * 0.76); else { b.kugel(p, q, 2.1 * g, 2.1 * g, P, { v: 0.34, rausch: 0 }); b.px(p - 1, q - 1, P[5]); } }; for (const a of [-2.45, -1.95, -1.5, -1.1, -0.66]) ast(w + (a + 1.57) * 7 * g, u, a, (10 + r() * 3) * g, 3.4 * g); },
  faecher(b, P, r, g) { const w = b.w / 2, u = b.h - 4, R = b.h - 10, f = r() * 6; b.schlauch([[w - 1, u], [w, u - 8 * g]], [3.4 * g, 2.6 * g], P, { v: -0.1 }); b.form(0, 0, b.w, u - 3 * g, (x, y) => { const a = Math.atan2(x + 0.5 - w, u - y), q = Math.hypot(x + 0.5 - w, u - y), rand = R * (0.94 + 0.05 * Math.sin(a * 8 + f) + 0.03 * Math.sin(a * 19)) * (1 - Math.max(0, Math.abs(a) - 0.7) * 0.5); if (Math.abs(a) > 1.12 || q > rand || q < 5) return null; const rippe = Math.abs(Math.sin(a * 9 + Math.sin(q / 14 + f) * 0.7)), quer = Math.sin(q * 0.62 / g + a * 6), l = rippe > 0.3 && quer > 0.42 && q > 9 * g && q < rand - 3; if (l) return null; return tonVon(P, 0.36 + q / rand * 0.34 - a * 0.13 + (rippe < 0.24 ? 0.14 : 0) + (q > rand - 2.4 ? 0.22 : 0), x, y, 0.6); }); },
  hirn(b, P, r, g) { const w = b.w / 2, h = b.h, s = r() * 50, rx = w - 4, ry = h * 0.46, cy = h - 5 - ry * 0.82; b.form(0, 0, b.w, h - 3, (x, y) => { const a = (x + 0.5 - w) / rx, q = (y + 0.5 - cy) / ry, d = a * a + q * q; if (d >= 1) return null; const z = Math.sqrt(1 - d), wo = Math.sin(x * 0.5 / g + Math.sin(y * 0.44 / g + s) * 2) + Math.sin(y * 0.66 / g + Math.sin(x * 0.3 / g + s) * 2.2); return tonVon(P, 0.32 + z * 0.3 - a * 0.16 - q * 0.26 + (wo > 0.5 ? -0.17 : wo < -0.3 ? 0.08 : 0), x, y, 0.6); }); },
  orgel(b, P, r, g) { const L = [], w = b.w / 2, n = 7; for (let i = 0; i < n; i++) L.push([w + (i - (n - 1) / 2) * 6.4 * g + (r() - 0.5) * 3, (0.42 + 0.5 * Math.sin((i + 0.6) / n * 3.1) + (r() - 0.5) * 0.16) * (b.h - 14), i % 2]); L.sort((a, c) => a[2] - c[2]); for (const [x, l, v] of L) { const u = b.h - 5 - (v ? 0 : 3), o = u - l + 6, d = 3.9 * g; b.form(x - d - 1, o, x + d + 1, u, (px, py) => { const a = (px + 0.5 - x) / d; if (Math.abs(a) > 1) return null; return tonVon(P, 0.5 - a * 0.24 + (1 - (py - o) / l) * 0.18 + ((py - o) % (7 * g) < 1 ? -0.14 : 0) - (v ? 0 : 0.1), px, py, 0.5); }); b.scheibe(x, o, d + 0.8, 2.7 * g, P, 0.94); b.scheibe(x, o + 0.3, d - 1.3, 1.6 * g, P, 0.02); } },
  tisch(b, P, r, g) { const w = b.w / 2, u = b.h - 5, E = [[0, 0.04, 0.5], [-0.12, 0.3, 0.8], [0.14, 0.54, 0.92], [-0.02, 0.82, 0.74]]; b.schlauch([[w, u], [w - 2, u - b.h * 0.4], [w + 3, 12 * g]], [5.4 * g, 3 * g], P, { v: -0.14 }); for (const [dx, h, q] of E) { const x = w + dx * w, y = u - h * (b.h - 16 * g) - 2, rx = q * (w - 5) * (1 - Math.abs(dx) * 0.6), ry = Math.max(3, rx * 0.3); b.form(x - rx, y - ry, x + rx, y + ry + 5 * g, (px, py) => { const a = (px + 0.5 - x) / rx, z = 1 + 0.04 * Math.sin(px * 0.8), oben = a * a + ((py + 0.5 - y) / ry) ** 2 < z; if (oben) { const e = Math.sqrt(a * a + ((py + 0.5 - y) / ry) ** 2); return tonVon(P, 0.66 - a * 0.12 - (py - y) / ry * 0.06 + (e > 0.84 ? 0.2 : 0) + (rausch2(px, py * 2, 4, 6) - 0.5) * 0.3, px, py, 0.6); } const k = 4.4 * g * (1 - a * a); return a * a < 1 && py + 0.5 > y && ((py + 0.5 - y - k) / ry) ** 2 + a * a < z ? tonVon(P, 0.2 - a * 0.1, px, py, 0.5) : null; }); } },
  kissen(b, P, r, g) { const L = []; for (let i = 0; i < 8; i++) L.push([b.w / 2 + (r() - 0.5) * (b.w - 26 * g), b.h - 6 - r() * (b.h - 24 * g), (7 + r() * 5) * g]); L.sort((a, c) => a[1] - c[1]); for (const [x, y, a] of L) { b.kugel(x, y - a * 0.5, a, a * 0.86, P, { v: 0.02, rausch: 0.12 }); for (let i = 0; i < 9; i++) { const w = r() * 6.3, d = Math.sqrt(r()) * 0.8, p = x + Math.cos(w) * a * d, q = y - a * 0.5 + Math.sin(w) * a * 0.8 * d; b.px(p, q, P[5]); b.px(p, q + 1, P[1], 0.6); } } },
  becher(b, P, r, g) { const L = [[-0.5, 0.52, 0.8], [0.46, 0.44, 0.72], [0.02, 0.96, 1]]; for (const [dx, h, q] of L) { const x = b.w / 2 + dx * (b.w / 2 - 12 * g), u = b.h - 4 - (q === 1 ? 5 : 0), l = h * (b.h - 16 * g), o = u - l, R = 10.5 * g * q; b.form(x - R - 2, o, x + R + 2, u, (px, py) => { const t = (py - o) / l, d = R * (1 - t * 0.62) * (0.92 + 0.08 * Math.sin(t * 9)), a = (px + 0.5 - x) / d; if (Math.abs(a) > 1) return null; return tonVon(P, 0.52 - a * 0.26 - t * 0.2 + Math.sin(a * 11) * 0.07 + (rausch2(px, py, 4, 8) - 0.5) * 0.18, px, py, 0.6); }); b.scheibe(x, o, R + 0.6, R * 0.4, P, 0.92); b.scheibe(x, o + 0.6, R - 2.4 * g, R * 0.27, P, 0.03); } },
  anemone(b, P, r, g, st) { const w = b.w / 2, u = b.h - 5; b.kugel(w, u - 4 * g, 12 * g, 7 * g, P, { v: -0.14 }); for (const reihe of [0, 1]) for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15, a = Math.PI * (1.04 + t * 0.92), l = (15 + hashI(i, reihe, 4) * 8) * g * (reihe ? 0.78 : 1), wg = Math.sin(st / 4 * 6.283 + i * 0.7) * 2.6 * g, x = w + Math.cos(a) * 9 * g, y = u - 6 * g + Math.sin(a) * 4 * g + reihe * 4 * g, p = x + Math.cos(a) * l * 0.62 + wg, q = y + Math.sin(a) * l; b.schlauch([[x, y], [x + Math.cos(a) * l * 0.42, y + Math.sin(a) * l * 0.55], [p, q]], [2 * g, 1.6 * g], P, { v: reihe ? 0.12 : -0.02 }); b.kugel(p, q, 2.4 * g, 2.4 * g, P, { v: 0.4, rausch: 0 }); } },
  finger(b, P, r, g) { const n = 6; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / n, x = b.w / 2 + t * (b.w - 22 * g), l = (0.5 + 0.44 * Math.cos(t * 2.6) + (r() - 0.5) * 0.12) * (b.h - 12 * g), u = b.h - 5 - (i % 2) * 2; b.schlauch([[x * 0.7 + b.w * 0.15, u], [x, u - l * 0.55], [x + t * 12 * g + (r() - 0.5) * 4, u - l]], (q) => (4.6 - 1.3 * Math.abs(q - 0.6)) * g, P, { v: i % 2 ? 0.06 : -0.04 }); } },
};
const MASS = { geweih: [62, 50], faecher: [62, 52], hirn: [46, 36], orgel: [54, 52], tisch: [66, 46], kissen: [54, 42], becher: [52, 50], anemone: [54, 36], finger: [50, 44] };
const koralle = (art, f, n, st) => stoff('ub_kor' + art + f + n + '_' + (st || 0), () => { const g = n > 3 ? 1.6 : 1, [w, h] = MASS[art], b = new Blatt(Math.round(w * g), Math.round(h * g)), P = Array.isArray(f) ? f : KORALLE[f], r = mulberry(n * 71 + ARTEN.indexOf(art) * 13 + 5); GEMALT[art](b, P, r, g, st || 0); b.rand(RAND(P)); return b.bild(); });

// ---------- Weiches: wiegt sich im Atem des Meeres, versetzt nach x, damit eine Welle hindurchläuft ----------
const wiege = (x, y) => { const s = Math.sin(bildNr / 240 * 6.283 - (x || 0) * 0.42 - (y || 0) * 0.15); return s < -0.5 ? 0 : s < 0 ? 1 : s < 0.5 ? 2 : 3; };
const tang = (n, hoch, st) => { hoch = Math.round((hoch || 90) / 6) * 6; return stoff('ub_tang' + n + '_' + hoch + '_' + st, () => {
  const b = new Blatt(46, hoch + 6), P = [P3('#1c3820', '#2c5a2c', '#4c8034', '#80a83c', '#bccc50', '#f0ec88'), P3('#0e3c3c', '#185a4c', '#2c825c', '#54ac6c', '#94d080', '#d8f4a8')][n & 1], q = (st - 1.5) * 3.4, u = hoch + 2, weg = (t) => 23 + Math.sin(t * 3.4 + n) * 4 * t + q * t * t * 1.7 + Math.sin(t * 5 - st * 0.8) * 1.4 * t;
  for (let y = 0; y < hoch - 6; y += 9) { const t = y / hoch, x = weg(t), s = (y / 9 + n) & 1 ? 1 : -1, l = (13 + hashI(n, y, 3) * 5) * (1 - t * 0.45); b.schlauch([[x, u - y], [x + s * l * 0.6, u - y - 7], [x + s * l, u - y - 4 - q * s * 0.4]], (e) => 0.8 + Math.sin(Math.min(1, e * 1.1) * 3.1) * 2.6, P, { v: s < 0 ? 0.1 : -0.06 }); if (y % 18 === 0) b.kugel(x + s * 2, u - y - 3, 2.2, 2.4, P, { v: 0.26, rausch: 0 }); }
  const L = []; for (let i = 0; i <= 8; i++) L.push([weg(i / 8), u - i / 8 * (hoch - 4)]); b.schlauch(L, [2.2, 1.1], P, { v: 0 }); b.rand([10, 34, 50]); return b.bild(); }); };
const halme = (n, st, P) => stoff('ub_halme' + (n & 7) + '_' + st + (P ? hashStr(String(P)) : ''), () => { const m = mal(44, 46, (n & 7) * 9 + 3), H = P || HALM, L = []; for (let i = 0; i < 15; i++) L.push([4 + i * 2.5 + m.r() * 2, 26 + (i * 7 % 10), 12 + m.r() * 12]); L.sort((a, b) => a[1] - b[1]); for (const [x, y, l] of L) { const q = (st - 1.5) * 2.6 + (m.r() - 0.5) * 2, v = m.r() * 0.9; for (let j = 0; j < l; j++) { const t = j / l, f = H[klemm(Math.floor(t * 4.4 + v), 0, 5)]; m.re(x + q * t * t * 1.6 + Math.sin(t * 4 + x) * 0.8, y - j, t < 0.7 ? 2 : 1, 1, 'rgb(' + f + ')'); if (t < 0.7) m.re(x + q * t * t * 1.6 + Math.sin(t * 4 + x) * 0.8 + 1, y - j, 1, 1, 'rgb(' + H[klemm(Math.floor(t * 4.4 + v) - 1, 0, 5)] + ')'); } } return m.c; });

// Ein Streifen Seegras, 32 Punkte breit in vier Büscheln, m sagt welche davon wachsen (1 2 4 8). So folgt das Gras dem gemalten Rand und hört nie an einer geraden Kante auf. st 0 bis 3 wiegt sich, 4 und 5 drückt eine Welle um
const NEIG = [-3.4, -1.2, 1.2, 3.4, 8, 12.5];
const streifen = (n, m, st, P) => stoff('ub_streif' + (n & 7) + '_' + m + '_' + st + (P ? hashStr(String(P)) : ''), () => { const b = mal(64, 40, 1), H = P || HALM, q0 = NEIG[st], hell = st > 3 ? 0.9 : 0; for (let i = 0; i < 4; i++) if (m >> i & 1) { const rand = !(m >> (i - 1) & 1 || i === 0) || !(m >> (i + 1) & 1 || i === 3); for (let j = 0; j < 4; j++) { const s = i * 4 + j + (n & 7) * 20, x = 12 + i * 8 + j * 2 + hashI(s, 1, 9) * 2.4, u = 38 - (j * 5 + n) % 6 - hashI(s, 2, 9) * 3, l = (rand ? 8 : 13) + hashI(s, 3, 9) * (rand ? 7 : 12), q = q0 + (hashI(s, 4, 9) - 0.5) * 3, v = hashI(s, 5, 9) * 0.9 + hell, flach = 1 - Math.abs(q) / 40;
    for (let k = 0; k < l; k++) { const t = k / l, X = x + q * t * t + Math.sin(t * 4 + x) * 0.7, y = u - k * flach, c = klemm(Math.floor(t * 4.4 + v), 0, H.length - 1); b.re(X, y, t < 0.7 ? 2 : 1, 1, 'rgb(' + H[c] + ')'); if (t < 0.7) b.re(X + 1, y, 1, 1, 'rgb(' + H[Math.max(0, c - 1)] + ')'); } } } return b.c; });

// ---------- Kleines am Boden ----------
const muschel = (n) => stoff('ub_muschel' + n, () => {
  const b = new Blatt(20, 16), P = KORALLE[['creme', 'rosa', 'orange', 'creme', 'lila', 'orange', 'rot', 'creme'][n & 7]];
  if (n < 3) b.form(1, 2, 19, 15, (x, y) => { const a = Math.atan2(x + 0.5 - 10, 14 - y), q = Math.hypot(x + 0.5 - 10, 14 - y); return Math.abs(a) > 1.1 || q > 9 + Math.abs(Math.sin(a * 4)) * 1.2 ? null : tonVon(P, 0.8 - a * 0.14 - (Math.cos(a * 8) < -0.3 ? 0.3 : 0) - (q < 3 ? 0.2 : 0), x, y, 0.3); });
  else if (n < 5) { b.kugel(11.5, 10, 4.8, 4.2, P, { v: 0.08 }); b.kugel(7, 10.6, 3.4, 3.2, P, { v: 0.16 }); b.kugel(4.4, 11.2, 1.9, 1.8, P, { v: 0.24 }); b.scheibe(13.6, 10.6, 2.2, 2.8, P, 0.12); }
  else if (n < 7) b.form(0, 0, 20, 16, (x, y) => { const a = Math.atan2(y - 8, x - 10) + n, q = Math.hypot(x - 10, (y - 8) * 1.15), r = 3.4 + 4 * Math.max(0, Math.cos(a * 5)) ** 0.8; return q > r ? null : tonVon(P, 0.62 - q / 18 + (((x + y) % 3 === 0 && q > 2) ? 0.2 : 0) - (y - 8) * 0.03, x, y, 0.4); });
  else { b.kugel(7, 10, 3.6, 2.6, FELS, { v: 0.2 }); b.kugel(13, 11, 2.8, 2.1, FELS, { v: 0.3 }); }
  b.rand([72, 84, 116]); return b.bild();
});
const riesenmuschel = (auf) => stoff('ub_riesenmuschel' + auf, () => {
  const b = new Blatt(92, 76), S = P3('#3a3a64', '#5c6088', '#8c90a8', '#bcbcc0', '#e4dcd0', '#fdf6e6'), I = P3('#5a2470', '#8c3c94', '#c464b0', '#ec98c4', '#ffd0dc'), h = [8, 20, 30][auf], welle = (a) => Math.sin(a * 15) * 3; b.schatten(46, 66, 44, 9, 0.4);
  b.form(2, 4, 90, 60, (x, y) => { const a = (x + 0.5 - 46) / 41; if (Math.abs(a) >= 1) return null; const o = 46 - h * Math.sqrt(1 - a * a) - 10 - welle(a) * 0.7; return y < o || y > 52 ? null : y < o + 13 ? tonVon(S, 0.8 - (y - o) / 30 + Math.cos(a * 15) * 0.12 - a * 0.1, x, y, 0.5) : tonVon(I, 0.2 + (y - o) / 60, x, y, 0.6); });
  if (auf) { b.form(8, 36, 84, 60, (x, y) => { const a = (x + 0.5 - 46) / 36, q = (y + 0.5 - 49) / 9; return a * a + q * q > 1 ? null : tonVon(I, 0.66 - q * 0.3 + Math.sin(a * 13) * 0.12, x, y, 0.6); }); b.kugel(46, 44, 7, 7, P3('#8c84b8', '#b8b4dc', '#dcdcf0', '#f6f4ff', '#ffffff'), { v: 0.18, rausch: 0 }); b.glanz(43, 41, 2); }
  b.form(2, 36, 90, 72, (x, y) => { const a = (x + 0.5 - 46) / 43; if (Math.abs(a) >= 1) return null; const o = 52 + welle(a) - Math.abs(a) * 4, u = 54 + 16 * Math.sqrt(1 - a * a); return y < o || y > u ? null : tonVon(S, 0.78 - (y - o) / 34 + Math.cos(a * 15) * 0.14 - a * 0.12 + (y < o + 1.6 ? 0.2 : 0), x, y, 0.5); }); b.rand([36, 32, 72]); return b.bild();
});
const fels = (n) => stoff('ub_fels' + n, () => { const b = new Blatt(46, 44), P = P3('#28345c', '#3c4e78', '#5a7094', '#8098b0', '#acc2c8', '#dcebe2'); b.schatten(23, 38, 20, 5, 0.34); b.form(2, 4, 44, 41, (x, y) => { const a = (x + 0.5 - 23) / 20, q = (y + 0.5 - 23) / 17.5, d = a * a + q * q; if (d > 1 + (rausch2(x, y, 9, n + 4) - 0.5) * 0.2) return null; return tonVon(P, 0.52 + brocken(x + n * 80, y, 13, 7) * 0.32 - a * 0.16 - q * 0.26, x, y, 0.6); }); for (const [x, y, f] of [[12 + n * 3, 13, 'rosa'], [31, 19 + n * 2, 'tuerkis'], [21, 30, 'gelb']]) for (let i = 0; i < 5; i++) b.kugel(x + hashI(i, n, 1) * 7 - 3, y + hashI(i, n, 2) * 5 - 2, 2.2, 1.9, KORALLE[f], { v: 0.1, rausch: 0 }); b.rand([18, 24, 58]); return b.bild(); });
// Fische: klein, bunt, drei Schläge
const FISCH = { gold: ['#c85a14', '#fca03c', '#ffe08c', '#ffffff'], blau: ['#183c98', '#3c7cec', '#a4d8ff', '#ffe45c'], rosa: ['#a42c68', '#f470a0', '#ffd0dc', '#ffffff'], silber: ['#50789c', '#a4cce0', '#f0fcff', '#d8f0f8'], gelb: ['#a87810', '#f8d03c', '#fff6b4', '#283878'] };
const fischBild = (f, n, links) => stoff('ub_fisch' + f + n + links, () => { const m = mal(18, 12, 1), F = FISCH[f] || FISCH.silber, x = (a) => links ? 17 - a : a, p = (a, y, c) => m.px(x(a), y, c); for (let a = 5; a < 16; a++) { const h = Math.round(3.6 * Math.sin((a - 3.4) / 13.4 * Math.PI) ** 0.8); for (let y = -h; y <= h; y++) p(a, 6 + y, F[y < -h + 1 ? 0 : y > h * 0.4 ? 2 : 1]); if (a === 11 || a === 12) for (let y = -h + 1; y < h; y++) p(a, 6 + y, F[3]); } const s = [0, 1, 0, -1][n]; for (let a = 0; a < 5; a++) for (let y = -Math.ceil((5 - a) * 0.75); y <= Math.ceil((5 - a) * 0.75); y++) p(a, 6 + y + (a < 3 ? s : 0), F[(a + y) & 1 ? 0 : 1]); p(14, 5, '#101838'); p(13, 5, '#ffffff'); p(9, 2, F[0]); p(8, 2, F[0]); p(9, 9, F[0]); return m.c; });
// Ein kleiner Schwarm um das Feld x, y. Kommt man näher, weicht er aus und zieht danach weiter seine Runde
const SCHWARM = new Map();
function fische(kx, ky, [x, y, f, n, um]) {
  const key = x + ',' + y + f, s = W.s, u = bildNr / 60, R = (um || 3) * 32, S = SCHWARM.get(key) || SCHWARM.set(key, { dx: 0, dy: 0 }).get(key), mx = x * 32 + 16 + Math.cos(u * 0.34 + x) * R, my = y * 32 + Math.sin(u * 0.51 + y) * R * 0.42, ax = mx - s.px * 2 - 16, ay = my - s.py * 2, d = Math.hypot(ax, ay) || 1, z = d < 92 ? (92 - d) * 1.1 : 0; S.dx += (ax / d * z - S.dx) * 0.06; S.dy += (ay / d * z - S.dy) * 0.06; const nachLinks = -Math.sin(u * 0.34 + x) < 0, L = [];
  for (let i = 0; i < n; i++) { const a = hashI(i, x, 5) * 6.3, q = 10 + hashI(i, y, 6) * 26, px = mx + S.dx + Math.cos(a + u * 0.5) * q, py = my + S.dy + Math.sin(a + u * 0.7) * q * 0.6, h = 34 + hashI(i, 3, 7) * 16; L.push({ y: py + 26, z(X) { const b = fischBild(f, (Math.floor(bildNr / 5) + i) & 3, nachLinks ? 1 : 0); X.fillStyle = 'rgba(16,40,84,0.16)'; X.fillRect(Math.round(px - kx - 4), Math.round(py - ky + 26), 9, 2); X.drawImage(b, Math.round(px - kx - 9), Math.round(py - ky + 26 - h)); } }); }
  return L;
}

// ===================================================================
// DER BODEN: Sand, Riff mit Kante, Weg und Seegras in einem Guss, gerechnet aus dem Raster
// ===================================================================
const VOR = { sand: SAND, fels: FELS, dunst: DUNST, wand: 26, rasen: RASEN, halm: null, wuchs: ['rosa', 'orange', 'lila', 'gelb', 'tuerkis', 'rot'], arten: ARTEN, dicht: 0.62, polster: 0.5, tang: 0.12, frei: [], saat: 0 };
const wahlVon = (k) => Object.assign({}, VOR, (UBMAL.karte[k.id] || {}).wahl);
function boden(k, wahl) {
  const w = k.w * 32, h = k.h * 32, V = Object.assign({}, VOR, wahl), H = V.wand, istFels = (c) => c === '#', F = abstand(k, istFels, 2), hat = (c) => k.z.some(r => r.includes(c)), P = hat('=') ? abstand(k, c => c === '=' || c === 'D', 2) : null, G = hat(',') ? abstand(k, c => c === ',', 3) : null, sa = V.saat * 37;
  const K70 = korn(64, 1), K30 = korn(32, 2), K9 = korn(8, 3), K4 = korn(4, 4), sandF = leiter(V.sand), felsF = leiter(V.fels), rasenF = leiter(V.rasen), POL = V.wuchs.map(n => leiter(Array.isArray(n) ? n : KORALLE[n])), D = V.dunst; k.ubF = F;
  const wob = (x, y) => K30[(y & 255) << 8 | x & 255] * 13 + K9[(y & 255) << 8 | x & 255] * 4, misch = (c, t) => [c[0] + (D[0] - c[0]) * t | 0, c[1] + (D[1] - c[1]) * t | 0, c[2] + (D[2] - c[2]) * t | 0];
  const grasAn = (x, y) => { const o = (y & 255) << 8 | x & 255; return lies(G, x, y) + 3 + wob(x, y) * 1.2 + K9[o] * 9 + K70[((y + 50) & 255) << 8 | (x + 200) & 255] * 26; }; k.ubGras = G ? grasAn : null;      // wo Seegras wächst: weicher Rand, der in Buchten läuft
  const polster = (x, y, v, st) => { const g = K70[((y + 90 + sa) & 255) << 8 | (x + 40) & 255] + K30[((y + 9) & 255) << 8 | (x + sa) & 255] * 0.6, b = brocken(x, y, 13, 21), z = ZELL, f = UBMAL.fuge; if (g + z * 0.34 < 0.28 - V.polster * 0.44) return null; if (f < 0.09) return null; const n = Math.floor((K70[((y >> 1) + sa & 255) << 8 | (x >> 1) + 90 & 255] + 0.5) * 2.4 * POL.length + z * 1.4) % POL.length; return POL[n](v + b * 0.62 + (((x * 3 + y * 5) % 11) === 0 ? 0.18 : 0), x, y, 0.5); };
  return ganz(w, h, (x, y) => {
    const o = (y & 255) << 8 | x & 255, d = lies(F, x, y) + wob(x, y);
    if (d > 0) {
      const e = lies(F, x, y + H) + wob(x, y + H);
      if (e <= 0) {                                  // die Felskante, von vorn gesehen. s = Höhe über dem Sand
        const s = H * d / (d - e), t = s / H, c = s > 5 + K9[o] * 6 ? polster(x, y * 1.3 + 300, 0.36 + t * 0.2, 1) : null; return c && K30[o] > -0.12 ? c : felsF(0.16 + t * 0.3 + brocken(x, y * 1.1, 19, 11) * 0.5 + (t > 0.9 ? 0.12 : 0), x, y);
      }
      const c = polster(x, y, 0.56, 0) || felsF(0.5 + brocken(x, y, 23, 5) * 0.44 + K70[o] * 0.16 + (e < 3 ? 0.2 : 0), x, y), t = weich((Math.min(d, e) - 34) / 150) * 0.78; return t > 0.02 ? misch(c, t) : c;      // oben: Polster, und nach hinten verblasst das Riff ins Blaue
    }
    // Sand: große sanfte Flecken, feine Rippeln, Schatten unter der Kante
    let v = 0.68 + K70[o] * 0.2 + K30[o] * 0.08 + K4[o] * 0.05; const r = Math.sin((y + K30[o] * 26 + Math.sin(x / 37 + sa) * 5) / 3.4), wo = K70[((y + 130) & 255) << 8 | (x + 70) & 255]; let g = P ? lies(P, x, y) + wob(x, y) * 0.7 : -99;
    if (wo > -0.06) v += (r > 0.55 ? 0.09 : r < -0.45 ? -0.07 : 0) * Math.min(1, (wo + 0.06) * 6) * (g > 0 ? 0.35 : 1);
    if (g > -3) { v += g > 0 ? 0.1 * Math.min(1, g / 7) : 0; if (g < 2 && hashI(x >> 1, y >> 1, 8) > 0.86) v += hashI(x >> 1, y >> 1, 9) > 0.5 ? 0.2 : -0.26; }
    if (d > -7) v -= 0.2 * (1 + d / 7); const sch = lies(F, x - 5, y - 13) + wob(x - 5, y - 13); if (sch > 0) v -= 0.18 * Math.min(1, sch / 5);
    if (G) { const q = grasAn(x, y); if (q > -3) return rasenF(0.42 + K9[o] * 0.5 + K30[o] * 0.3 + (sch > 0 ? -0.16 : 0) + ((x + ((y * 3) & 7)) % 5 === 0 ? 0.14 : 0), x, y, 1); if (q > -8) v -= 0.12; }
    const kr = hashI(x, y, 14); if (kr > 0.992) v += 0.26; else if (kr < 0.006) v -= 0.3; return sandF(v, x, y, 0.75);
  });
}

// ---------- Boden und Dinge zusammen ----------
const teile = (k) => {
  const E = UBMAL.karte[k.id] || {}, V = wahlVon(k), alt = k.teile, L = [], w = k.w, at = (x, y) => (k.z[y] || [])[x] || '#', fertig = alt ? alt.boden[0] : boden(k, V), F = k.ubF, m = malAuf(fertig.getContext('2d'), hashStr(k.id), fertig); k.neu = false;
  const stell = (b, x, y, o) => { o = o || {}; const f = typeof b === 'function', e = f ? b() : b, d = { x: Math.round(x * 32 + 16 - e.width / 2 + (o.dx || 0)), t: Math.round(y * 32 + 32 - e.height + (o.dy || 0)), y: Math.round(y * 32 + 31 + (o.tief || 0)), extra: true, b: e }; if (f) regt(d, b); if (o.licht) d.licht = [].concat(o.licht).length ? [[x * 32 + 16 + (o.dx || 0), y * 32 + (o.dy || 0), 1]] : undefined; if (o.s) d.s = [x * 32 + 16 + (o.dx || 0), y * 32 + 28 + (o.dy || 0), o.s]; L.push(d); return d; };
  const freiVon = (x, y) => V.frei.some(([a, b, c, d]) => x >= a && y >= b && x < a + c && y < b + d), tor = (x, y) => (k.tore || []).some(t => Math.abs(t[0] - x) < 2 && Math.abs(t[1] - y) < 2), GRAS = k.ubGras, WG = E.wiege || wiege, nahGras = (x, y) => at(x, y) === ',' || (at(x, y) !== '#' && (at(x - 1, y) === ',' || at(x + 1, y) === ',' || at(x, y - 1) === ',' || at(x, y + 1) === ','));
  for (let y = 0; y < k.h; y++) for (let x = 0; x < w; x++) {
    const c = k.z[y][x], z = hashI(x, y, 31 + V.saat);
    if (GRAS && nahGras(x, y)) for (let r = 0; r < 2; r++) { let q = 0; for (let i = 0; i < 4; i++) { const px = x * 32 + 5 + i * 8, py = y * 32 + 13 + r * 16; if (GRAS(px, py) > 1 && lies(F, px, py) < 3) q |= 1 << i; } if (q) { const n = (x * 5 + y * 3 + r * 7) & 7, A = []; L.push(regt({ x: x * 32 - 10, t: y * 32 - 22 + r * 16, y: y * 32 + (r ? 30 : -2), extra: true, gras: 1 }, () => { const st = WG(x, y); return A[st] || (A[st] = streifen(n, q, st, V.halm)); })); } }
    if (c === ',') continue;
    if (c === '^') stell(fels((x + y) & 3), x, y, { dy: 3 }); else if (c === 'T') stell(zubehoer('beutel'), x, y, { dy: -4, s: 9 }); else if (c === 'S') stell(zubehoer('schild'), x, y, { dy: -1, s: 7 });
    else if (c === '#' && !freiVon(x, y) && !tor(x, y)) {      // Riffwuchs. Er ragt nach oben nie weit auf begehbare Felder hinaus, sonst verdeckt er die Leute dahinter
      for (let i = 0; i < 2; i++) { const px = x * 32 + 4 + hashI(x, y, 40 + i) * 24, py = y * 32 + 6 + i * 14 + hashI(x, y, 44 + i) * 11, d = lies(F, px, py); if (d < 7 || lies(F, px, py + V.wand) < -2 || hashI(x, y, 48 + i) > V.dicht * (d < 80 ? 1 : 0.6)) continue;
        let raum = 0; while (raum < 160 && lies(F, px, py - raum) > 0) raum += 8; raum += 7; const q = hashI(x, y, 52 + i), ferne = Math.min(0.7, Math.max(0, (d - 40) / 190)), f = V.wuchs[Math.floor(hashI(x >> 1, y >> 1, 56) * 1.7 * V.wuchs.length + q * 2.4) % V.wuchs.length];
        if (hashI(x, y, 60 + i) < V.tang && raum > 60) { const h = Math.min(120, raum - 4), n = (x + y) & 1; L.push(regt({ x: Math.round(px - 23), t: Math.round(py - h - 4), y: Math.round(py), extra: true }, () => dunst(tang(n, h, wiege(x, y)), ferne, V.dunst))); continue; }
        const A = V.arten.filter(a => MASS[a][1] < raum); if (!A.length) continue; const a = A[Math.floor(q * A.length)], n = Math.floor(z * 4) + (MASS[a][1] * 1.6 < raum && hashI(x, y, 64 + i) > 0.62 ? 4 : 0), b = koralle(a, f, n), bb = ferne > 0.04 ? dunst(b, ferne, V.dunst) : b, D = { x: Math.round(px - b.width / 2), t: Math.round(py + 4 - b.height), y: Math.round(py), extra: true };
        if (a === 'anemone') regt(D, () => dunst(koralle(a, f, n, wiege(x, y)), ferne, V.dunst)); else D.b = bb; L.push(D); }
    } else if (!alt && ':='.includes(c) && z > (c === '=' ? 0.985 : 0.94) && !(k.taten || {})[x + ',' + y]) { const b = muschel(Math.floor(hashI(x, y, 35) * 8)); m.x.globalAlpha = 0.24; m.el(x * 32 + 13 + z * 6, y * 32 + 21, 7, 2, '#24407c'); m.x.globalAlpha = 1; m.x.drawImage(b, Math.round(x * 32 + hashI(x, y, 36) * 8), Math.round(y * 32 + 3 + hashI(x, y, 37) * 8)); }
  }
  // Häuser: bis die Stadt ihre eigenen hat, stehen hier Taucherglocken
  for (let y = 0; y < k.h; y++) for (let x = 0; x < w; x++) if ('RWD'.includes(k.z[y][x]) && !'RWD'.includes(at(x - 1, y)) && !'RWD'.includes(at(x, y - 1)) && !(E.haus === false)) { let x1 = x, y1 = y, t = x; while ('RWD'.includes(at(x1 + 1, y))) x1++; while ('RWD'.includes(at(x, y1 + 1)) || 'RWD'.includes(at(x1, y1 + 1))) y1++; for (let i = x; i <= x1; i++) if (at(i, y1) === 'D') t = i; const b = (E.haus || haus)(x1 - x + 1, y1 - y + 1, t - x, x * 7 + y, k, x, y); if (b) L.push({ x: x * 32 + ((x1 - x + 1) * 32 - b.width) / 2, t: (y1 + 1) * 32 - b.height, y: y1 * 32 + 30, b, extra: true, licht: [[t * 32 + 16, y1 * 32 + 6, 1]], s: [(x + x1 + 1) * 16, (y1 + 1) * 32 + 2, (x1 - x + 1) * 16, 9] }); }
  if (E.dinge) E.dinge(k, stell, L);
  if (!alt) { for (const o of L) if (o.s) { const rx = Array.isArray(o.s) ? o.s[2] : o.s, X = m.x; if (!rx || !Array.isArray(o.s)) continue; X.fillStyle = 'rgba(20,48,104,0.26)'; X.beginPath(); X.ellipse(o.s[0] + 4, o.s[1] + 3, rx, o.s[3] || Math.max(3, rx * 0.36), 0, 0, 7); X.fill(); } if (E.boden) E.boden(m, k); }
  return k.teile = { boden: [fertig], dinge: L, kaesten: [], ub: 1 };
};
const haus = (w, h, t, n) => stoff('ub_glockenhaus' + [w, h, t, n % 4], () => { const B = w * 32, H = h * 32 + 6, b = new Blatt(B, H), P = [KORALLE.orange, KORALLE.tuerkis, KORALLE.creme, KORALLE.rosa][n % 4], T = t * 32 + 16; b.form(2, 2, B - 2, H - 2, (x, y) => { const a = (x + 0.5 - B / 2) / (B / 2 - 4), r = Math.min(H * 0.62, B * 0.6), q = y < r ? 1 - y / r : 0, d = a * a + q * q; if (d > 1 || (y > H - 12 && Math.abs(a) < 0.98 && false)) return null; const niet = y > H - 14 || Math.abs(y - r) < 5; return tonVon(P, 0.6 - a * 0.26 - (niet ? 0.2 : 0) + q * 0.1 + ((x % 34) < 1 ? -0.12 : 0) + (niet && x % 12 < 3 ? 0.3 : 0), x, y, 0.6); }); const auge = (x, y, r) => { b.scheibe(x, y, r + 3, r + 3, KORALLE.creme, 0.5); b.scheibe(x, y, r, r, P3('#8c5418', '#d89030', '#f8c458', '#fff0ac'), 0.8); }; for (let x = 26; x < B - 20; x += 38) if (Math.abs(x - T) > 28) auge(x, H - 40, 9); if (h > 3) auge(B / 2, H * 0.3, 12); b.form(T - 14, H - 44, T + 14, H - 2, (x, y) => { const a = (x + 0.5 - T) / 14, q = y < H - 30 ? (H - 30 - y) / 14 : 0; return a * a + q * q > 1 ? null : a * a + q * q > 0.68 ? KORALLE.creme[2] : tonVon(P3('#1c1c44', '#2c3468', '#48588c'), 0.6 - q * 0.3, x, y, 0.4); }); b.rand([22, 22, 58]); return b.bild(); });
UBMAL.landBaeume = () => [koralle('faecher', 'rosa', 5), koralle('geweih', 'orange', 5), tang(0, 96, 1), koralle('orgel', 'lila', 4), koralle('hirn', 'gelb', 4), koralle('tisch', 'tuerkis', 4), tang(1, 84, 2)];      // stehen auf der Karte des Landes, tools/kartenbilder.py
// Ein Ding, dessen Bild sich bewegt: b liefert jedes Mal das passende. Wer b setzt (tools/sichttest.py), bekommt ein festes
const regt = (D, fn) => Object.defineProperty(D, 'b', { enumerable: true, configurable: true, get: fn, set(v) { Object.defineProperty(this, 'b', { value: v, writable: true, configurable: true, enumerable: true }); } });
const imFreien = (k) => k && k.region === 'unterblau' && !k.innen && KARTEN[k.id] === k;
{ const alt = kartenTeile; kartenTeile = function (k) { return !imFreien(k) ? alt(k) : k.teile && !k.neu ? k.teile : teile(k); }; }
{ const alt = amAusgang; amAusgang = function (k, x, y) { return imFreien(k) || alt(k, x, y); }; }      // hier wächst am Rand kein Wald
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) { if (imFreien(k) && W && W.karte === k) { const E = UBMAL.karte[k.id] || {}; for (const f of k.fische || []) bew.push(...fische(kx, ky, f)); if (E.leben) bew.push(...E.leben(k, X, kx, ky, nr)); } return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); }; }

// ===================================================================
// UM DIE RÄUME HERUM ist kein Schwarz, sondern Meer: UMGEBUNG[id] = UBMAL.umgebung(art), art hell, gruen, tief
// ===================================================================
const WASSER = { hell: P3('#8ce0e0', '#58c0d4', '#349cc4', '#2078b0', '#165894', '#103e74'), gruen: P3('#a4e0b0', '#64bca0', '#3c9490', '#246c7c', '#184c68', '#103450'), tief: P3('#2c6cb0', '#205094', '#183a78', '#122a5e', '#0c1c46', '#081230') };
const blick = (w, h, art, o) => { const f = leiter(WASSER[art]), g = (o || {}).boden || 0.8, s = (o || {}).saat || 0; return ganz(w, h, (x, y) => { const t = y / h; let v = t * 0.82 + 0.04 + (rausch2(x, y * 2, 70, s + 9) - 0.5) * 0.08 - Math.max(0, Math.sin((x + y * 0.42) / 43 + s) - 0.45) * 0.24 * Math.max(0, 1 - t * 1.2); for (const [q, z, m] of [[0.12, 90, 0.05], [0.05, 60, 0.12], [0, 38, 0.2]]) { const k = h * (g - q) - rausch2(x + q * 9000, 3, z, s + 4) * h * 0.24 - rausch2(x, 5, z / 4, s + 5) * 9; if (y > k) v = Math.max(v, 0.5 + m * 1.4 + (y < k + 2 ? -0.06 : 0.04)); } return f(v, x, y, 1); }); };
const umgebung = (art) => ({ rand: [48, 64], malen(k, b, h, ox, oy) { const c = blick(b, h, art, { boden: 0.86, saat: k.w }), X = c.getContext('2d'), n = Math.round(b / 46); for (let i = 0; i < n; i++) { const x = (i + 0.2 + hashI(i, k.w, 1) * 0.6) * b / n, u = h - hashI(i, k.h, 2) * 18, q = hashI(i, 3, 3), B = art === 'gruen' || q < 0.35 ? tang(i & 1, 60 + hashI(i, 4, 4) * 60, 1) : koralle(ARTEN[Math.floor(q * 9)], NAMEN[(i * 3) % 6], (i & 3) + (i % 3 ? 0 : 4)), D = dunst(B, art === 'tief' ? 0.6 : 0.3, art === 'tief' ? [14, 34, 84] : DUNST); X.drawImage(D, Math.round(x - B.width / 2), Math.round(u - B.height)); } for (let i = 0; i < 26; i++) { const r = 1 + Math.floor(hashI(i, 1, 9) * 4); X.globalAlpha = 0.6; X.drawImage(TAUCHEN.blaeschen(r), Math.round(hashI(i, 2, 9) * b), Math.round(hashI(i, 3, 9) * h)); } X.globalAlpha = 1; return c; } });
for (const id in KARTEN) if (KARTEN[id].region === 'unterblau' && KARTEN[id].innen) UMGEBUNG[id] = umgebung(['ub_lausch'].includes(id) ? 'gruen' : /deck|halle/.test(id) ? 'tief' : 'hell');

// ===================================================================
// KAMPF: drei Plätze, und eine Blase, die groß genug für alle ist
// ===================================================================
const kampfplatz = (art) => stoff('ub_kampf' + art, () => {
  const c = blick(480, 232, art, { boden: 0.6, saat: art.length }), X = c.getContext('2d'), S = art === 'tief' ? P3('#101c48', '#1a2c60', '#28407a', '#3c5c94', '#5a80b0', '#8cb0cc') : art === 'gruen' ? P3('#2c5a64', '#44786e', '#6c9a7c', '#9cba90', '#c8d6ac', '#ecf0cc') : SAND.slice(1), f = leiter(S), D = art === 'tief' ? [14, 34, 84] : art === 'gruen' ? [36, 108, 124] : DUNST;
  const wuchs = (L) => { for (const [a, farbe, n, x, y, t] of L) { const b = a === 'tang' ? tang(n, farbe, 1) : koralle(a, farbe, n); X.drawImage(t ? dunst(b, t, D) : b, Math.round(x - b.width / 2), Math.round(y - b.height)); } }, oben = (x) => { const t = weich((x - 196) / 120); return 160 - t * 52 + Math.sin(x / 23) * 1.8 + Math.max(0, x - 420) * 0.1; };
  const T = art === 'gruen'; wuchs(T ? [[...['tang', 120, 0], 30, 160, 0.5], ['tang', 114, 1, 82, 158, 0.6], ['tang', 96, 0, 150, 156, 0.6], ['tang', 90, 1, 214, 150, 0.7], ['tang', 90, 0, 452, 118, 0.6], ['tang', 78, 1, 402, 112, 0.7]] : [['faecher', 'rosa', 5, 40, 166, 0.5], ['orgel', 'lila', 4, 112, 160, 0.6], ['geweih', 'orange', 6, 176, 158, 0.6], ['tisch', 'tuerkis', 4, 452, 118, 0.5], ['becher', 'gelb', 1, 262, 134, 0.6]].map(q => art === 'tief' ? q.slice(0, 5).concat(0.8) : q));
  const b = ganz(480, 232, (x, y) => { const o = x < 196 ? 160 : oben(x), u = y - o; if (u < 0 && y < 158) return null; const q = u < 2 ? 0.92 : 0.72 - (y - 158) / 74 * 0.14, r = Math.sin((y * 1.2 + rausch2(x, y, 30, 5) * 30) / (3 + (y - 110) / 40)); return f(q + (r > 0.6 ? 0.08 : r < -0.5 ? -0.07 : 0) + (rausch2(x, y * 2, 46, 6) - 0.5) * 0.24 - (y > 158 && u < 6 + (x > 196 ? 40 : 0) && x > 240 && y < 172 ? 0.12 : 0), x, y); }); X.drawImage(b, 0, 0);
  const pod = (cx, cy, rx, ry) => { const p = ganz(rx * 2 + 4, ry * 2 + 10, (x, y) => { const a = (x + 0.5 - rx - 2) / rx, q = (y + 0.5 - ry - 1) / ry, d = a * a + q * q; if (d < 1) return f(d > 0.9 ? 0.97 : 0.84 + (rausch2(x, y * 2, 16, 3) - 0.5) * 0.2, x, y, 0.6); const e = a * a + ((y + 0.5 - ry - 7) / ry) ** 2; return e < 1 ? f(0.36, x, y, 0.6) : null; }); X.drawImage(p, cx - rx - 2, cy - ry - 1); }; pod(356, 124, 92, 17); pod(120, 224, 116, 20);
  wuchs(T ? [['tang', 108, 1, 14, 214], ['tang', 72, 0, 40, 206], ['tang', 66, 1, 466, 178], ['kissen', 'gelb', 1, 246, 206]] : art === 'tief' ? [['geweih', 'blau', 1, 20, 204, 0.2], ['anemone', 'tuerkis', 2, 462, 176], ['kissen', 'lila', 1, 250, 208, 0.2]] : [['geweih', 'orange', 2, 22, 204], ['anemone', 'rosa', 1, 462, 180], ['hirn', 'gelb', 2, 252, 206], ['finger', 'lila', 1, 420, 206]]);
  // die große Blase: zwei Bögen oben, ein feiner Rand rundum
  X.lineWidth = 2; const bogen = (rx, ry, a, e, s, w) => { X.strokeStyle = s; X.lineWidth = w; X.beginPath(); X.ellipse(240, 128, rx, ry, 0, a, e); X.stroke(); }; X.save(); X.beginPath(); X.rect(0, 0, 480, 232); X.ellipse(240, 128, 236, 122, 0, 0, 7); X.clip('evenodd'); X.fillStyle = art === 'tief' ? 'rgba(4,10,34,0.42)' : 'rgba(10,50,120,0.3)'; X.fillRect(0, 0, 480, 232); X.restore();
  bogen(236, 122, 0, 7, 'rgba(214,248,255,0.62)', 2); bogen(233, 119, 3.3, 6.1, 'rgba(176,220,255,0.3)', 3); bogen(222, 109, 3.62, 4.18, 'rgba(255,255,255,0.78)', 4); bogen(222, 109, 4.28, 4.34, 'rgba(255,255,255,0.7)', 4); bogen(226, 113, 0.5, 0.9, 'rgba(255,214,238,0.3)', 3); return c;
});
const kampf = { hell: () => kampfplatz('hell'), gruen: () => kampfplatz('gruen'), tief: () => kampfplatz('tief') };
{ const alt = kampfHintergrund; kampfHintergrund = function (n) { const k = modus !== 'titel' && W ? W.karte : null; if (!TAUCHEN.nass(k)) return alt(n); const a = k.kampfplatz || (k.innen || k.blau >= 0.2 ? 'tief' : k.bio === 'ub_tang' ? 'gruen' : 'hell'); return (kampf[a] || kampf.hell)(); }; }


// ===================================================================
// DIE ZWÖLF SUMMMUSCHELN: Was oben keiner mehr summt, ist hinuntergesunken und summt hier weiter
// ===================================================================
const TONFARBE = ['#ff8aa8', '#ffa88a', '#ffc46c', '#ffe46c', '#d8f078', '#94e88c', '#74e4bc', '#74d8ec', '#8cb8ff', '#a89cff', '#cc94f8', '#f494dc'], tonFarbe = (m) => TONFARBE[((m % 12) + 12) % 12];
const SUMM = [null,
  { l: [67, 64, 62, 60], w: 0.7, t: 'Ein Wiegenlied. Die zweite Strophe fehlt. Da ist wohl schon jemand eingeschlafen.', f: 'lila' },
  { l: [79, 76, 79, 76], w: 0.25, t: 'Die Klingel von einem Laden, der längst zu ist. Kundschaft!', f: 'gelb' },
  { l: [74, 81, 74, 81], w: 0.3, t: 'Jemand pfeift nach einem Hund. Man hört ihn schon kommen.', f: 'orange' },
  { l: [65, 69, 72, 70], w: 0.4, t: 'Zwei üben ein Lied. Sie hören beim selben falschen Ton auf und lachen.', f: 'rosa' },
  { l: [84, 83, 86, 83], w: 0.12, t: 'Regen auf einem Blechdach. Hier unten klingt das fast frech.', f: 'blau' },
  { l: [72, 72, 74, 79], w: 0.22, t: 'Ein Abzählreim. Beim letzten Wort rennen alle weg.', f: 'tuerkis' },
  { l: [76, 74, 41, 74], w: 0.35, t: 'Jemand hustet. Genau in die leiseste Stelle.', f: 'creme' },
  { l: [77, 76, 78, 76], w: 0.1, t: 'Beifall. Er wird nicht leiser. Er wartet auf etwas.', f: 'rot' },
  { l: [70, 58, 70, 63], w: 0.2, t: 'Ein Topfdeckel klappert. Gleich gibt es Essen.', f: 'orange' },
  { l: [62, 60, 62, 65], w: 0.6, t: 'Jemand übt, Entschuldigung zu sagen. Beim siebten Mal ist es gut.', f: 'blau' },
  { l: [48, 60, 67, 72], w: 0.8, t: 'Lange nichts. Dann sagt einer: Ach, DU bist es.', f: 'lila' },
  { l: [45, 52, 57, 52], w: 1.2, t: 'Ein Atemzug. Acht Sekunden. Noch einer.', f: 'tuerkis' } ];
const summ = (nr, wach) => stoff('ub_summ' + nr + (wach ? 'w' : ''), () => {      // ein Horn mit Windungen, die Öffnung schaut nach vorn. Wer sie gehört hat, sieht sie von innen leuchten
  const b = new Blatt(48, 44), P = KORALLE[SUMM[nr].f], I = wach ? P3('#a4583c', '#e08c44', '#ffc468', '#ffe8a4', '#fffbe0') : P3('#2c1c4c', '#4c2c6c', '#8c4c8c', '#d48cac', '#ffd4d0'); b.schatten(24, 39, 20, 4, 0.4);
  const ax = -0.68, ay = 0.733, G = [0, 0.1, 0.22, 0.38, 0.6, 1.02];      // Achse von der Spitze (39, 4) nach unten links, G sind die Nähte der Windungen
  b.form(0, 0, 48, 42, (x, y) => { const u = x + 0.5 - 39, v = y + 0.5 - 3, t = (u * ax + v * ay) / 37, q = u * ay - v * ax; let i = 0; const tt = t + (q > 0 ? -1 : 1) * 0.02 + q * 0.0045; while (i < 5 && tt >= G[i]) i++; if (!i || t < 0) return null; const e = (tt - G[i - 1]) / (G[i] - G[i - 1]), w = (1.6 + 15.4 * t ** 0.92) * (0.8 + 0.24 * Math.sin(Math.min(1, e * 1.15) * 3.14)) * (t > 0.9 ? Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.15) ** 2)) : 1), a = q / w; if (Math.abs(a) > 1) return null;
    return tonVon(P, 0.6 - a * 0.3 + (e < 0.16 ? -0.24 : e < 0.4 ? 0.14 : 0) - Math.max(0, e - 0.7) * 0.4 + (Math.sin(a * 9 + i) > 0.62 && e > 0.3 && e < 0.8 ? 0.13 : 0), x, y, 0.5); });
  for (const [x, y, r] of [[36, 13, 1.2], [33, 20.5, 1.6], [27.5, 28.5, 2], [19.5, 11.5, 2.2]]) b.kugel(x, y, r, r, P, { v: 0.3, rausch: 0 });
  b.form(2, 16, 34, 43, (x, y) => { const a = (x + 0.5 - 16.5) / 11.5, q = (y + 0.5 - 30) / 10.5, e = a * 0.8 + q * 0.6, f = -a * 0.6 + q * 0.8, d = Math.hypot(e, f * 1.4); if (d > 1) return null; return d > 0.76 ? P[d > 0.9 ? 3 : 5] : tonVon(I, wach ? 0.95 - d * 0.7 : 0.1 + d * 0.9 - q * 0.1, x, y, 0.5); });
  b.rand(RAND(P)); return b.bild();
});
summ.zahl = () => { let n = 0; for (let i = 1; i < 13; i++) if (fl('ub_m' + i)) n++; return n; }; summ.war = (nr) => fl('ub_m' + nr); summ.farbe = tonFarbe; summ.liste = SUMM;
// Noten, die aufsteigen. note(x, y, Ton, dx): Feld, dann schwebt eine bunte Blase mit einer Note darin nach oben. Für alle, die etwas klingen lassen
const noteBild = (f) => stoff('ub_note' + f, () => { const m = mal(20, 20, 1); m.x.globalAlpha = 0.34; m.el(10, 10, 9, 9, f); m.x.globalAlpha = 1; m.el(8, 13, 2.8, 2.2, '#fffdf4'); m.re(10, 5, 1.6, 8, '#fffdf4'); m.re(11, 5, 4, 2, '#fffdf4'); m.re(13, 7, 2, 2, '#fffdf4'); m.x.strokeStyle = f; m.x.lineWidth = 1.4; m.x.beginPath(); m.x.arc(10, 10, 8.6, 0, 7); m.x.stroke(); m.re(5, 4, 3, 1, '#ffffff'); return m.c; });
const note = (x, y, t, dx) => { if (!W) return; const L = W.dinge = (W.dinge || []).filter(d => !d.ubNote || bildNr - d.ubNote < 96), t0 = bildNr, b = noteBild(tonFarbe(t)), leer = leinen(1, 1), s = hashI(x + t, y, 3) * 6; L.push({ ubNote: t0, x: -1, y: -1, tief: 40, get px() { const q = bildNr - t0; return x * TS + (dx || 0) / 2 + Math.sin(q / 13 + s) * 2; }, py: y * TS, get hoch() { return 26 + (bildNr - t0) * 0.7; }, male: () => bildNr - t0 < 92 && (bildNr - t0 < 74 || bildNr & 2) ? b : leer }); };
const summLicht = () => stoff('ub_summlicht', () => { const c = leinen(96, 80), X = c.getContext('2d'); X.setTransform(1, 0, 0, 0.8, 0, 0); const g = X.createRadialGradient(48, 50, 4, 48, 50, 46); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(0.5, 'rgba(255,214,170,0.2)'); g.addColorStop(1, 'rgba(255,200,170,0)'); X.fillStyle = g; X.fillRect(0, 0, 96, 100); return c; });
function summSetzen(k) { const L = W.dinge = W.dinge || []; for (const [nr, x, y] of k.summ || []) { const D = { x: -1, y: -1, px: x * TS, py: y * TS }, leer = leinen(1, 1);
  L.push(Object.assign({}, D, { tief: -3, hoch: -20, male: () => summ.war(nr) || TAUCHEN.atem() > 0.2 ? summLicht() : leer }));
  L.push(Object.assign({}, D, { ubSumm: nr, tief: -1, get hoch() { return -3 + (summ.war(nr) ? 0 : Math.round(TAUCHEN.atem() * 3)); }, male: () => summ(nr, summ.war(nr)) }));
  if (!summ.war(nr)) L.push(Object.assign({}, D, { tief: 3, get hoch() { return 30 + TAUCHEN.takt() * 90; }, get px() { return x * TS + Math.sin(TAUCHEN.takt() * 14) * 3; }, male: () => summ.war(nr) || TAUCHEN.takt() > 0.24 ? leer : noteBild(tonFarbe(SUMM[nr].l[0])) })); } }
{ const alt = betreten; betreten = function (id, k) { alt(id, k); if (k.summ && k.summ.length) summSetzen(k); if (id === 'ub_stadt') { k.musikTag = k.musikTag || k.musik; k.musik = fl('ub_m_alle') && nacht() ? 'titel' : k.musikTag; } }; }      // wer alle zwölf kennt, hört nachts in Mittendrin sein eigenes Lied
Object.assign(EREIGNIS, {
  async ubSumm(x, y) {
    const e = (W.karte.summ || []).find(q => q[1] === x && q[2] === y); if (!e) return; const nr = e[0], S = SUMM[nr], neu = !summ.war(nr); if (neu && !summ.zahl()) await sag('Eine Muschel. Du hältst das Ohr hin. Sie räuspert sich.');
    for (const [i, t] of S.l.entries()) { ton(t, Math.max(0.2, S.w), 'sine', 0.12); note(x, y, t, (i - 1.5) * 16); await pause(Math.round(10 + S.w * 22)); } await pause(14); await sag(S.t); if (!neu) return;
    SP.flags['ub_m' + nr] = 1; const n = summ.zahl(); if (n === 3) await sag('Drei Muscheln, drei fremde Lieder. Irgendwer muss wissen, wer die alle vergessen hat.');
    if (n === 4) { gib('heiltee', 3); gib('goldsiegel', 1); await klaenge([67, 72, 76], 0.3, 'triangle', 8); await sag('Vier Muscheln. Aus der letzten kullern 3 Heiltee und ein Goldsiegel. Wer lange summt, sammelt an.'); }
    if (n === 8) { gib('flutperle', 1); await klaenge([67, 72, 76, 79], 0.3, 'triangle', 8); await sag('Acht Muscheln. Diese hier hat beim Summen eine Flutperle gemacht. Aus Versehen, sagt sie.'); }
    if (n === 12) { SP.flags.ub_m_alle = 1; gib('ub_kamm', 1); await klaenge([60, 64, 67, 72, 76, 79], 0.4, 'triangle', 9); await sag('Alle zwölf. Sie summen jetzt gleichzeitig, und es passt. Das hat sicher keiner geplant.'); await sag('Im Sand liegt ein Muschelkamm. Er ist noch warm vom Summen.'); await sag('Muschelkamm eingesteckt. Nachts soll man in Mittendrin jetzt etwas Neues hören.'); }
  },
});
ITEMS.ub_kamm = { name: 'Muschelkamm', fach: 'besonderes', preis: 0, text: 'Zwölf Zinken, zwölf Töne. Kämmen kann man sich damit auch.' };
DING_MALER.ub_kamm = (m) => { const P = ['#8c4a6c', '#c8789c', '#f4b0c0', '#ffe0dc']; for (let i = 0; i < 12; i++) m.re(4 + i * 2, 15, 1, 9 + Math.round(Math.sin(i / 11 * 3.14) * 5), i % 2 ? P[1] : P[2]); m.el(16, 12, 14, 8, P[0]); m.el(16, 11.4, 12.8, 7, P[1]); m.el(15, 10, 11, 5, P[2]); for (let i = -4; i < 5; i++) m.li(16, 17, 16 + i * 3, 6 + Math.abs(i), i % 2 ? P[3] : P[1]); m.re(2, 14, 28, 3, P[0]); m.re(3, 14, 26, 1, P[2]); m.el(16, 14.5, 2, 2, '#ffffff'); };

STREU.unterblau = [0, 1, 2, 3, 4, 5, 6, 7].map(n => () => muschel(n));      // Kleines fürs Lagerbild
Object.assign(UBMAL, { KORALLE, ARTEN, SAND, FELS, HALM, RASEN, DUNST, WASSER, koralle, tang, halme, streifen, wiege, muschel, riesenmuschel, summ, note, fels, fischBild, fische, kopie, dunst, brocken, leiter, ganz, korn, abstand, lies, boden, teile, haus, umgebung, blick, kampf, karte: {}, fuge: 0, weich: (fn, x, y) => () => fn(wiege(x, y)) });

// ===================================================================
// FARBEN FÜR DAS ÜBRIGE SPIEL: Rascheln im Gras, Karte, Zubehör
// ===================================================================
const MEER = { gras: ['#124048', '#1a5654', '#26705c', '#3a8c64', '#5caa6e'], hoch: ['#0e3c44', '#1a5c54', '#2c8260', '#52aa68', '#8ccc78'], wasser: ['#103c78', '#1c5c9c', '#2c84bc', '#54b4d4', '#a4e4e8'], erde: ['#8c98a4', '#aab0ac', '#c6c4b0', '#dcd4b4', '#ebe2c2'], holz: ['#3c3038', '#5c4844', '#806858', '#ac9074', '#d8c09c'], stein: ['#263668', '#384e80', '#506c96', '#7090ac', '#98b6c0'], platz: ['#8c98a4', '#aab0ac', '#c6c4b0', '#dcd4b4', '#ebe2c2'], aussen: '#1e68a0', weg: '#dcd4b4', weg2: '#c6c4b0' };
const HALME = { ub_wiese: P3('#1c4c5c', '#2c7478', '#4c9c88', '#84c494', '#c4e4a8', '#f6fad4', '#ffffff'), ub_tang: P3('#26380e', '#465812', '#707c1c', '#a4a430', '#d8cc58', '#fff2a4') };      // eigene Halme je Karte, sonst HALM
for (const id of ['unterblau', 'ub_wiese', 'ub_tang', 'ub_schiff', 'ub_stadt', 'ub_tief']) landBild(id, { bio: JSON.parse(JSON.stringify(MEER)), laub: HALM, hoch: (s, v) => stoff('ub_hoch' + id + (s & 7) + (v ? 'v' : ''), () => { const c = leinen(38, 44); if (!v) c.getContext('2d').drawImage(streifen(s, 15, 3, HALME[id]), -7, 3); return c; }), stimmung: (...a) => TAUCHEN.stimmung(...a) });      // v: das Gras vor den Füßen steht hier schon als eigener Streifen vorn

// ===================================================================
// BUNTRIFF. Muster ist die Ankunftslichtung (5..11, 6..12): ein heller Sandplatz, das Riff steht rundum dicht, was groß ist, steht hinten
// ===================================================================
Object.assign(EREIGNIS, {
  async ubRiesenmuschel() { const n = W.ubTipp = (W.ubTipp || 0) + 1; ton(50 - n * 3, 0.25, 'triangle', 0.08); if (n < 3) return sag(['Eine Muschel, so groß wie ein Lehnstuhl. In der Mitte liegt eine Perle.', 'Du stupst sie an. Sie zieht eine Augenbraue hoch. Muscheln haben gar keine Augenbrauen.'][n - 1]); await pause(20); return sag(n === 3 ? 'Klapp. „Sprechstunde beendet.“' : 'Sie ist zu. Von drinnen hört man, wie jemand sehr laut nicht da ist.'); },
});
UBMAL.karte.ub_riff = {
  wahl: { dicht: 0.72, polster: 0.62, tang: 0.1, frei: [[1, 7, 3, 2], [13, 7, 3, 2], [10, 13, 3, 2]] },
  dinge(k, stell) {
    const K = koralle; stell(K('faecher', 'rosa', 5), 2.2, 8.2, { dy: -8 }); stell(K('orgel', 'lila', 4), 13.6, 8.1, { dy: -6 }); stell(K('tisch', 'tuerkis', 5), 11.4, 14.1, { dy: 2 }); stell(K('kissen', 'orange', 1), 1.6, 8.9, { dy: 6 }); stell(() => koralle('anemone', 'gelb', 1, wiege(14, 8)), 14.9, 8.8, { dy: 4 });
    stell(() => riesenmuschel((W.ubTipp || 0) > 2 ? 0 : wiege(1, 1) > 1 ? 2 : 1), 11, 12, { dy: 6 });
  },
};
}
