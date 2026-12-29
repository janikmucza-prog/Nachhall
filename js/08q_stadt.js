'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, Mittendrin, die Stadt am Meeresgrund: Aussehen der Stadt, Leute mit Tageslauf und Aufgaben. Karten: js/05m_stadt.js
// Alle Häuser malt HAUS[art](Blatt, Farbe, Maße). Welches wo steht, sagt HAEUSER in js/05m_stadt.js (KARTEN.ub_stadt.haeuser). Nach außen geht nur MITTEN.
// Baukasten: UBMAL in js/08q_unterblau.js, Tauchen: TAUCHEN in js/08q_tauchen.js
// ===================================================================
const MITTEN = {};
{
const { Blatt, P3, rausch2, klemm, weich, HOLZ } = window.AR_PRUEFUNG.MALZEUG, KOR = UBMAL.KORALLE, TAU = Math.PI * 2, r2 = (x, y, g, s) => rausch2(x, y, g, s) - 0.5, mod = (a, n) => ((a % n) + n) % n;
const lauf = (...L) => { const F = P3(...L), P = []; for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < 3; j++) P.push(F[i].map((q, e) => Math.round(q + (F[i + 1][e] - q) * j / 3))); P.push(F[F.length - 1]); return P; };

// ===================================================================
// FARBEN: außen Ultramarin, innen Bernstein
// ===================================================================
const F = {
  kupfer: lauf('#4c1e34', '#7c3440', '#b0553e', '#d97f50', '#f2ac74', '#ffd8a4', '#fff4d8'), patina: lauf('#16404c', '#22666a', '#3a9088', '#66b8a2', '#a0dcc0', '#e2fae4'), gold: lauf('#6c3c18', '#a4661c', '#d89a2c', '#f6c950', '#ffe98c', '#fffbdc'), creme: lauf('#6c5874', '#9c8490', '#ccb2a4', '#ecdabc', '#fbf0d4', '#fffdf0'),
  rosa: lauf('#642048', '#a03c68', '#d8688c', '#f49cac', '#ffcfc8', '#fff2e6'), lila: lauf('#30205c', '#50388c', '#7c5cc0', '#a88ae4', '#d2bcf8', '#f6eeff'), blau: lauf('#16245c', '#26408c', '#4068bc', '#6c98e0', '#aacaf8', '#eaf6ff'), tuerkis: lauf('#0c3c50', '#146470', '#2c9298', '#58c0b8', '#9ce6d4', '#e6fff2'),
  rot: lauf('#4c1428', '#842434', '#c03e40', '#e66e58', '#fcac8c', '#ffe6d0'), ton: lauf('#4a1c28', '#803830', '#b45c3c', '#dc8850', '#f4b67c', '#ffe4b4'), gruen: lauf('#103830', '#1c5c44', '#34885c', '#64b47c', '#a4dca0', '#e8fcd4'), senf: lauf('#5c3814', '#94601c', '#cc9430', '#eec254', '#fce494', '#fffbdc'),
  holz: lauf('#3a2030', '#623a3c', '#90604a', '#bc8a60', '#deb688', '#f8e0b8'), dunkelholz: lauf('#241830', '#3e2a40', '#604650', '#886a64', '#b49684'), stein: lauf('#28305c', '#44527c', '#687a9c', '#94a8bc', '#c4d4d4', '#f0f8ec'), licht: lauf('#a04818', '#e08428', '#fcb848', '#ffe07c', '#fff6c0', '#fffff0'), glas: lauf('#0c3c34', '#1a6450', '#36946c', '#70c890', '#b8f0b8', '#f0fff0'), nacht: lauf('#12143c', '#202a5c', '#38487c', '#586c9c'),
  perle: lauf('#5c5c8c', '#8c8cb4', '#b8b4d0', '#dcd4e0', '#f6ecec', '#ffffff'), pech: lauf('#1c1830', '#302a48', '#4c4464', '#746a88'),
};
const RAND = [30, 24, 62];

// ===================================================================
// MALHELFER
// ===================================================================
const ton = tonVon;
// Gedrehter Körper: halb(t) halbe Breite, t von 0 oben bis 1 unten. o: m(x, y, q, t) Musterung (Zahl oder Farbe), flach > 1 macht ihn kastiger, wo: Zeilen auslassen
function dreh(b, cx, y0, y1, halb, P, o) {
  o = o || {}; const H = y1 - y0, fl = o.flach || 1; let mx = 0; for (let i = 0; i <= 40; i++) mx = Math.max(mx, halb(i / 40)); const e = 1.5 / H;
  return b.form(cx - mx - 1, y0, cx + mx + 1, y1, (x, y) => {
    const t = (y + 0.5 - y0) / H, w = halb(t); if (!(w > 0.3)) return null; const q = (x + 0.5 - cx) / w; if (Math.abs(q) > 1) return null; const nx = Math.pow(Math.abs(q), fl) * (q < 0 ? -1 : 1), s = klemm((halb(Math.min(1, t + e)) - halb(Math.max(0, t - e))) / ((Math.min(1, t + e) - Math.max(0, t - e)) * H), -2, 2), nz = Math.sqrt(Math.max(0, 1 - nx * nx)), k = 1 / Math.sqrt(1 + s * s);
    let v = 0.36 + (0.55 * s - 0.44 * nx + 0.5 * nz) * k * 0.52 + (o.hell || 0) + r2(x, y, 7, 5) * 0.08; if (nx > 0.84) v += (nx - 0.84) * 0.8;      // blauer Widerschein am Schattenrand
    if (o.m) { const m = o.m(x, y, q, t, v); if (m && m.length) return m; if (m === null) return null; v += m || 0; } return ton(P, v, x, y, 0.6);
  });
}
const kurve = (L) => (t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const p = L[i - 1], q = L[i], a = L[i - 2] || p, d = L[i + 1] || q, h = q[0] - p[0], u = (t - p[0]) / h, m1 = (q[1] - a[1]) / (q[0] - a[0]) * h, m2 = (d[1] - p[1]) / (d[0] - p[0]) * h; return (2 * u ** 3 - 3 * u * u + 1) * p[1] + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * q[1] + (u ** 3 - u * u) * m2; } return L[L.length - 1][1]; };
// Bullauge: Rahmen, warmes Glas, oft ein Kreuz oder ein Schatten dahinter. Merkt sich in b.L, wo Licht ist
function auge(b, cx, cy, r, P, o) {
  o = o || {}; const R = r + (o.dick || 3), n = o.nieten === undefined ? (r > 7 ? 8 : 0) : o.nieten; b.form(cx - R, cy - R, cx + R + 1, cy + R + 1, (x, y) => { const a = x + 0.5 - cx, c = y + 0.5 - cy, d = Math.hypot(a, c); if (d > R) return null; if (d > r) { const w = Math.atan2(c, a) / TAU * n; return ton(P, 0.62 - (a + c) / R * 0.2 + (n && Math.abs(w - Math.round(w)) * R * 0.5 < 0.9 && d > r + 0.8 ? 0.3 : 0) - (d < r + 1 ? 0.3 : 0), x, y, 0.4); }
    if (o.kreuz && (Math.abs(a) < 0.9 || Math.abs(c) < 0.9)) return P[4]; if (o.was) { const f = o.was(a / r, c / r); if (f) return f; } return ton(F.licht, 0.66 - (a + c) / r * 0.16 - (d > r - 1.4 ? 0.14 : 0) + (a < 0 && c < 0 && Math.abs(a - c) < 1.4 && d > r * 0.4 ? 0.3 : 0), x, y, 0.5); });
  (b.L = b.L || []).push([cx, cy, r]); return b;
}
// Runde Tür mit Rahmen, Griff, Schwelle und einer Muschel darüber
function tuer(b, cx, u, w, h, P, R, o) {
  o = o || {}; const r = w / 2, im = (x, y, g) => { const a = Math.abs(x + 0.5 - cx), c = u - h + r; return a < r + g && y < u && (y + 0.5 > c || a * a + (y + 0.5 - c) ** 2 < (r + g) ** 2); };
  b.form(cx - r - 5, u - h - 5, cx + r + 5, u, (x, y) => { if (!im(x, y, 4)) return null; const a = (x + 0.5 - cx) / r, t = (u - y) / h; if (!im(x, y, 0)) { const w2 = Math.atan2(y - u + h - r, x - cx); return ton(R, 0.66 - a * 0.14 + (y < u - h + r ? (mod(w2 * 5, 1) < 0.14 ? -0.2 : 0) : mod(y, 9) < 1 ? -0.2 : 0) - (im(x, y, 1) ? 0.3 : 0), x, y, 0.4); }
    if (o.offen) return ton(F.licht, 0.34 + t * 0.4 - Math.abs(a) * 0.2, x, y, 0.6); const f = Math.hypot(x + 0.5 - cx, (y + 0.5 - (u - h * 0.66))); if (f < w * 0.19) return ton(F.licht, 0.8 - (x - cx + y - u + h * 0.66) / w * 0.6, x, y, 0.4); if (f < w * 0.19 + 1.6) return P[3]; return ton(P, 0.5 - a * 0.12 + (mod(x - cx + 60, 6) < 1 ? -0.14 : 0) + (im(x, y, -1.4) ? 0 : -0.18) + r2(x, y / 5, 3, 7) * 0.1, x, y, 0.4); });
  if (!o.offen) b.kugel(cx + r * 0.62, u - h * 0.4, 1.8, 1.8, F.gold, { v: 0.3, rausch: 0 }); b.kiste(cx - r - 7, u - 3, w + 14, 4, 3, 3, F.stein, { v: 0.8 }); (b.L = b.L || []).push([cx, u - h * 0.66, w * 0.2]); return b;
}
// kleine Laterne aus grünem Glas an einem Arm neben der Tür
function armlampe(b, x, y, s) { b.schlauch([[x, y], [x + s * 5, y - 5], [x + s * 9, y - 1]], [1.5, 1.2], F.pech); b.kugel(x + s * 9, y + 5, 4.4, 5.4, F.glas, { v: 0.24, rausch: 0 }); b.kugel(x + s * 9, y + 5.6, 2.2, 2.8, F.licht, { v: 0.4, rausch: 0 }); b.re(x + s * 9 - 2, y - 2, 4, 2, F.gold[8]); (b.L = b.L || []).push([x + s * 9, y + 5, 4]); }
const niet = (x, y, g, h) => mod(x, g) < 2.4 && mod(y, h) < 2.4 ? (mod(x, g) < 1.3 && mod(y, h) < 1.3 ? 0.26 : -0.16) : 0;
// weicher Sandwulst am Fuß, damit nichts wie ausgeschnitten auf dem Boden steht. Kleine Korallen und Anemonen dazu
const SANDFUSS = lauf('#4c5c94', '#6c84ac', '#98b0bc', '#c8cebc', '#ece4c4');
function fuss(b, x0, x1, u, s, frei) { b.form(x0, u - 9, x1, u + 1, (x, y) => { if (frei && x > frei[0] && x < frei[1]) return null; const h = 3 + rausch2(x, s * 31, 13, 3) * 6 - Math.max(0, 5 - Math.min(x - x0, x1 - x)); return u - y < h ? ton(SANDFUSS, 0.72 + (h - u + y) / 30 - (u - y < 2 ? 0.2 : 0) + r2(x, y, 4, 6) * 0.2, x, y, 0.6) : null; }); }
function polster(b, x, y, P, s, g) { g = g || 1; for (const [p, q, r] of [[0, 0, 5], [-6, 2, 3.6], [6, 1.5, 4]]) b.kugel(x + p * g, y + q * g - r * 0.6 * g, r * g, r * 0.86 * g, P, { v: 0.06, rausch: 0.14 }); for (let i = 0; i < 6; i++) b.px(x + (hashI(i, s, 1) - 0.5) * 15 * g, y - 1 - hashI(i, s, 2) * 7 * g, P[P.length - 1]); }

// ===================================================================
// DIE HÄUSER. (b, P Farbe, w und h in Punkten, T Türmitte, seed) malt auf ein Blatt, dessen Unterkante der Boden ist. OBEN sagt, wie weit es über seine Felder ragt
// ===================================================================
const OBEN = 26, SEIT = 10, HAUS = {
  // Schneckenhaus: ein großer Kringel, die Mündung ist der Hauseingang
  schnecke(b, P, x0, w, h, T, s, o) {
    const u = b.h - 4, nach = T < x0 + w / 2 ? -1 : 1, R = Math.min(h * 0.56, w * 0.46), cx = x0 + w / 2 - nach * w * 0.03, cy = u - R * 0.98, k = 0.175, streif = o && o.streif;
    b.form(cx - R * 1.3, cy - R * 1.1, cx + R * 1.3, u, (x, y) => {
      const a = (x + 0.5 - cx) * nach, c = y + 0.5 - cy, r = Math.hypot(a, c); let w0 = Math.atan2(c, a); const RA = R * Math.exp(k * (w0 - 1.1)) * (w0 > 1.1 ? 0.86 : 1.0) ;
      const rand = R * (0.86 + 0.2 * weich((w0 + Math.PI) / (Math.PI + 1.0)) ) * (1 + Math.sin(w0 * 26) * 0.012); if (r > rand) return null; const n = Math.log(rand / Math.max(1.2, r)) / (k * TAU) ; const f = n - Math.floor(n), g = Math.floor(n); // f 0 außen, 1 innen
      let v = 0.78 - f * 0.52 - (f < 0.1 ? (0.1 - f) * 3.2 : 0); v += (-a * nach * 0.16 - c * 0.24) / R; const rip = Math.sin(w0 * 30 + f * 3.4); v += rip > 0.55 ? 0.07 : rip < -0.7 ? -0.08 : 0; if (f > 0.95) v -= 0.2; if (r < R * 0.07) v = 0.8;
      if (streif) { const q = mod(w0 * 2.4 + g * 1.3 + Math.sin(f * 5) * 0.5, 1.5); if (q < 0.62 && r > R * 0.12) return ton(streif, v - 0.06, x, y, 0.6); } return ton(P, v - r2(x, y, 9, s) * 0.1, x, y, 0.6);
    });
    // Mündung: eine helle Lippe rund um die Tür
    b.form(T - 27, u - 62, T + 27, u, (x, y) => { const a = (x + 0.5 - T) / 25, c = y + 0.5 > u - 32 ? 0 : (y + 0.5 - u + 32) / 27, d = a * a + c * c; if (d > 1) return null; return ton(F.creme, d > 0.86 ? 0.94 - a * 0.1 : 0.42 + d * 0.42 - a * 0.1 + Math.sin(Math.atan2(c, a) * 14) * 0.03, x, y, 0.5); });
    tuer(b, T, u, 24, 40, F.blau, F.gold); auge(b, cx - nach * R * 0.6, u - R * 0.52, 7, F.creme, { kreuz: 1 }); auge(b, cx - nach * R * 0.62, cy - R * 0.36, 5, F.creme); if (R > 62) auge(b, cx + nach * R * 0.3, cy - R * 0.64, 6, F.creme, { kreuz: 1 });
    fuss(b, x0 + 2, x0 + w - 2, u, s, [T - 24, T + 24]); polster(b, x0 + (nach > 0 ? 12 : w - 12), u - 2, KOR.gelb, s);
  },
  // Schiffsglocke, grün angelaufen
  glocke(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 3, o = u - h - 8, f = kurve([[0, B * 0.16], [0.06, B * 0.5], [0.16, B * 0.68], [0.45, B * 0.76], [0.74, B * 0.84], [0.9, B * 0.98], [1, B]]);
    b.schlauch([[cx - 9, o + 5], [cx - 10, o - 7], [cx, o - 14], [cx + 10, o - 7], [cx + 9, o + 5]], [3.4, 3.4], F.gold);
    dreh(b, cx, o, u, f, P, { m: (x, y, q, t) => (Math.abs(t - 0.2) < 0.012 || Math.abs(t - 0.24) < 0.01 || Math.abs(t - 0.84) < 0.014 ? 0.22 : Math.abs(t - 0.22) < 0.01 || Math.abs(t - 0.862) < 0.01 ? -0.2 : 0) + (t > 0.3 && t < 0.8 && r2(x * 3, y / 3, 9, s) > 0.24 ? 0.16 : 0) + (t > 0.93 ? niet(Math.asin(klemm(q, -1, 1)) * B, y - u, 11, 9) : 0) });
    b.form(cx - B, o + h * 0.24, cx + B, o + h * 0.36, (x, y) => { const q = (x + 0.5 - cx) / f((y - o) / (u - o)); if (Math.abs(q) > 0.97) return null; const t = (y - o - h * 0.24) / (h * 0.12), w2 = Math.sin(Math.asin(q) * 13 + s); return Math.abs(t - 0.5 - w2 * 0.28) < 0.13 ? ton(F.gold, 0.7 - q * 0.3, x, y, 0.4) : null; });
    tuer(b, T, u, 25, 42, F.rot, F.gold); for (const q of [-0.66, 0.66]) if (Math.abs(cx + q * B - T) > 27) auge(b, cx + q * B * 0.9, u - 34, 7, F.gold); auge(b, cx, u - h * 0.56, 8, F.gold, { kreuz: 1 }); fuss(b, x0 + 1, x0 + w - 1, u, s, [T - 16, T + 16]); polster(b, x0 + 10, u - 2, KOR.rosa, s); armlampe(b, T + 17, u - 34, 1);
  },
  // Kammmuschel, steht wie ein Fächer
  muschel(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, m = u - 26, R = h - 8, br = (w / 2 - 2) / (R * 0.87);
    b.form(x0, u - h - 14, x0 + w, m + 6, (x, y) => { const a = (x + 0.5 - cx) / br, c = m + 4 - y, w2 = Math.atan2(a, c), q = Math.hypot(a, c); if (Math.abs(w2) > 1.16) return null; const z = w2 * 6.4, rip = Math.cos(z * TAU / 2 * 1.0), rand = R * (0.98 + Math.abs(rip) * 0.05) * (1 - Math.max(0, Math.abs(w2) - 0.8) * 0.5); if (q > rand) return null; let v = 0.42 + Math.pow(Math.abs(rip), 0.7) * 0.28 - w2 * 0.16 + (q / R - 0.6) * 0.2; const ring = mod(q / R * 5 + 0.2, 1); if (ring < 0.1) v -= 0.14; if (q > rand - 3) v += 0.2; const S = q / R; return ton(S > 0.8 && S < 0.9 || S > 0.52 && S < 0.6 ? F.creme : P, v + r2(x, y, 6, s) * 0.08, x, y, 0.6); });
    b.form(x0 + 5, m - 8, x0 + w - 5, u, (x, y) => { const a = (x + 0.5 - cx) / (w / 2 - 5), o = m - 8 + Math.pow(Math.abs(a), 4) * 10; if (y < o) return null; const v = 0.62 - a * 0.16 - (y - m) / 90, br2 = UBMAL.brocken(x + s * 40, y, 15, 9); return y < o + 4 ? ton(F.creme, 0.86 - a * 0.1, x, y, 0.4) : ton(F.creme, v - 0.06 + br2 * 0.4, x, y, 0.6); });
    tuer(b, T, u, 25, 40, F.tuerkis, F.gold); for (const x of [x0 + 20, x0 + w - 20]) if (Math.abs(x - T) > 28) auge(b, x, u - 20, 6, F.gold); auge(b, cx - 2, m - R * 0.44, 9, F.gold, { kreuz: 1 }); fuss(b, x0 + 1, x0 + w - 1, u, s, [T - 16, T + 16]); polster(b, x0 + w - 12, u - 1, KOR.orange, s); armlampe(b, T - 17, u - 32, -1);
  },
  // Taucherhelm: vorn das große runde Fenster, unten der Kragen mit Flügelschrauben
  helm(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 2, kr = 48, R = Math.min(B * 0.86, (h - kr) * 0.62), cy = u - kr - R * 0.72;
    b.schlauch([[cx + R * 0.7, cy - R * 0.5], [cx + R * 1.05, cy - R * 0.9], [cx + R * 0.86, cy - R * 1.24]], [5, 4], F.gold); b.kugel(cx, cy - R, 6, 5, F.gold, { v: 0.1 });
    b.kugel(cx, cy, R, R, P, { v: 0.1, rausch: 0.1 }); b.form(cx - R, cy - R, cx + R, cy + R, (x, y) => { const a = (x + 0.5 - cx) / R, c = (y + 0.5 - cy) / R, d = a * a + c * c; if (d >= 1) return null; return Math.abs(c + 0.62 - a * a * 0.2) < 0.03 ? ton(P, 0.24 - a * 0.1, x, y, 0.4) : Math.abs(c + 0.69 - a * a * 0.2) < 0.03 ? ton(P, 0.86 - a * 0.2, x, y, 0.4) : null; });
    dreh(b, cx, u - kr, u, kurve([[0, R * 0.78], [0.12, R * 0.86], [0.24, B * 0.94], [0.4, B], [1, B]]), P, { hell: 0.02, m: (x, y, q, t) => Math.abs(t - 0.1) < 0.05 ? 0.16 : t > 0.27 && t < 0.4 ? niet(Math.asin(klemm(q, -1, 1)) * B + 6, y - u + 12, 14, 40) * 1.6 : t > 0.92 ? -0.2 : mod(Math.asin(klemm(q, -1, 1)) * 5 + 0.3, 1.6) < 0.05 && t > 0.4 ? -0.16 : 0 });
    auge(b, cx, cy + 3, R * 0.42, F.gold, { dick: 6, nieten: 10, was: (a, c) => Math.abs(a) < 0.07 || Math.abs(c) < 0.07 ? F.gold[5] : null }); for (const q of [-1, 1]) { b.form(cx + q * R * 0.8 - 9, cy - 10, cx + q * R * 0.8 + 9, cy + 16, (x, y) => { const a = (x + 0.5 - cx - q * R * 0.8) / 7, c = (y + 0.5 - cy - 3) / 11, d = a * a + c * c; return d > 1 ? null : d > 0.5 ? ton(F.gold, 0.6 - a * 0.2 - c * 0.2, x, y, 0.4) : ton(F.licht, 0.6, x, y, 0.4); }); b.L.push([cx + q * R * 0.8, cy + 3, 6]); }
    tuer(b, T, u, 25, 40, F.gruen, F.gold); for (const x of [cx - B * 0.72, cx + B * 0.72]) if (Math.abs(x - T) > 26) auge(b, x, u - 18, 6, F.gold); fuss(b, x0 + 1, x0 + w - 1, u, s, [T - 16, T + 16]); polster(b, x0 + 9, u - 1, KOR.lila, s); armlampe(b, T + 17, u - 32, 1);
  },
  // Boje: rot und weiß, oben brennt das Licht noch
  boje(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 4, o = u - h - 2; for (const q of [-1, 1]) b.schlauch([[cx + q * 12, o + 34], [cx + q * 10, o + 16], [cx + q * 4, o + 6]], [2.2, 1.8], F.pech); b.kugel(cx, o + 22, 8, 11, F.licht, { v: 0.3, rausch: 0 }); b.kugel(cx, o + 5, 7, 4, F.pech, { v: 0.2 }); (b.L = b.L || []).push([cx, o + 22, 14]); b.kiste(cx - 19, o + 30, 38, 8, 5, 4, F.pech, { v: 0.6 });
    dreh(b, cx, o + 38, u - 34, kurve([[0, 15], [0.5, B * 0.52], [1, B * 0.72]]), P, { m: (x, y, q, t) => mod(t * 2.5 + 0.1, 1) < 0.46 ? ton(F.creme, 0.74 - q * 0.3 + (1 - Math.abs(q)) * 0.1, x, y, 0.5) : 0 });
    dreh(b, cx, u - 50, u, kurve([[0, B * 0.6], [0.14, B * 0.92], [0.4, B], [0.8, B * 0.97], [1, B * 0.86]]), P, { m: (x, y, q, t) => t > 0.28 && t < 0.4 ? ton(F.creme, 0.8 - q * 0.3, x, y, 0.5) : t < 0.2 ? niet(Math.asin(klemm(q, -1, 1)) * B, y - u + 44, 12, 60) : 0 }); tuer(b, T, u, 24, 38, F.blau, F.creme); auge(b, cx, u - 72, 7, F.creme, { kreuz: 1 }); for (const q of [-0.7, 0.7]) if (Math.abs(cx + q * B - T) > 25) auge(b, cx + q * B, u - 22, 5, F.creme); fuss(b, x0 + 2, x0 + w - 2, u, s, [T - 16, T + 16]);
  },
  // Amphore, aufrecht und etwas schief, mit einem Fries aus Fischen
  amphore(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 6, o = u - h - 10; for (const q of [-1, 1]) b.schlauch([[cx + q * 14, o + 10], [cx + q * 38, o + 8], [cx + q * 41, o + 30], [cx + q * 35, o + 50]], [4.4, 5], P, { v: 0.02 });
    dreh(b, cx, o, u, kurve([[0, 21], [0.05, 22], [0.09, 15], [0.18, 16], [0.3, B * 0.72], [0.48, B], [0.68, B * 0.96], [1, B * 0.66]]), P, { m: (x, y, q, t) => { const a = Math.asin(klemm(q, -1, 1)); if (Math.abs(t - 0.4) < 0.008 || Math.abs(t - 0.58) < 0.008) return F.pech[2]; if (t > 0.405 && t < 0.575) { const g = mod(a * 1.9 + 0.35, 1) - 0.5, c = (t - 0.49) / 0.075; if ((g + 0.1) ** 2 * 12 + c * c * 1.8 < 0.9 || (g > 0.12 && g < 0.34 && Math.abs(c) < (g - 0.1) * 3.4)) return Math.hypot((g + 0.24) * 1.6, c * 0.32 + 0.08) < 0.05 ? P[14] : F.pech[2]; return 0.14; } if (Math.abs(t - 0.34) < 0.02) return mod(a * 5, 1) < 0.5 ? F.pech[2] : 0; if (t > 0.09 && t < 0.17) return mod(a * 6, 1) < 0.3 ? F.pech[3] : 0; return t < 0.045 ? 0.1 : 0; } });
    tuer(b, T, u, 25, 40, F.senf, F.creme); for (const q of [-0.66, 0.66]) if (Math.abs(cx + q * B - T) > 26) auge(b, cx + q * B, u - 26, 6, F.creme); auge(b, cx, u - h * 0.64, 6, F.creme); fuss(b, x0 + 6, x0 + w - 6, u, s, [T - 16, T + 16]); polster(b, x0 + w - 14, u - 1, KOR.tuerkis, s); polster(b, x0 + 13, u - 1, KOR.gelb, s + 1, 0.8); armlampe(b, T - 17, u - 32, -1);
  },
  // Seeigelschale: Reihen aus Perlen vom Scheitel bis zum Boden
  igel(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 2, H = Math.min(h - 2, w * 0.92), m = u - 8;
    b.form(x0, u - H - 6, x0 + w, u, (x, y) => { const a = (x + 0.5 - cx) / B, c = y + 0.5 > m - H * 0.3 ? (y + 0.5 - m + H * 0.3) / (H * 0.36) * 0.5 : (y + 0.5 - m + H * 0.3) / (H * 0.7), d = a * a + c * c; if (d > 1) return null; const z = Math.sqrt(1 - d), lon = Math.atan2(a, z + 0.35 * -Math.min(0, c)) / Math.PI * 10, lat = Math.asin(klemm(c, -1, 1)) * 8.4, n = Math.round(lon), e = lon - n, br = 0.5 - Math.abs(e); let v = 0.3 + z * 0.3 - a * 0.18 - c * 0.28; const gross = n & 1, g = mod(lat + (gross ? 0.5 : 0), 1) - 0.5, r = Math.hypot(e * (1.1 + 0.2 * z) * 1.6, g); if (br < 0.06) v -= 0.12; if (r < (gross ? 0.36 : 0.25)) return ton(gross ? F.creme : P, v + 0.2 - (e + g) * 0.5, x, y, 0.5); return ton(P, v + (gross ? -0.05 : 0.05), x, y, 0.5); });
    b.kugel(cx, u - H - 6, 9, 5, F.gold, { v: 0.1 }); b.kugel(cx, u - H - 12, 4, 4, F.gold, { v: 0.2, rausch: 0 }); tuer(b, T, u, 25, 40, F.lila, F.creme); for (const q of [-0.64, 0.64]) if (Math.abs(cx + q * B - T) > 26) auge(b, cx + q * B, u - 28, 7, F.creme, { kreuz: 1 }); fuss(b, x0 + 1, x0 + w - 1, u, s, [T - 16, T + 16]); armlampe(b, T + 17, u - 32, 1);
  },
  // Buddel: eine liegende Flasche auf einem Holzbock, darin ein kleines Schiff
  buddel(b, P, x0, w, h, T, s) {
    const u = b.h - 4, m = u - h * 0.62, R = h * 0.34, xl = x0 + 2, xb = x0 + w * 0.66; 
    b.form(x0, m - R - 4, x0 + w + 8, m + R + 2, (x, y) => { const t = x < xb ? 1 : x < xb + 22 ? 1 - weich((x - xb) / 22) * 0.62 : 0.38, r = R * t, c = (y + 0.5 - m) / r, l = x - xl; if (Math.abs(c) > 1 || (l < 12 && ((12 - l) / 12) ** 2 + c * c > 1) || x > x0 + w - 3) return null; if (x > x0 + w - 12) return Math.abs(c) > 0.8 ? null : ton(F.holz, 0.7 - c * 0.3 + r2(x, y, 3, 4) * 0.3, x, y, 0.4); if (x > x0 + w - 18) return ton(F.glas, 0.8 - c * 0.3, x, y, 0.4);
      const inn = x < xb - 4 && l > 8 && Math.abs(c) < 0.84; if (inn) { const sx = (x - xl - (xb - xl) * 0.47), sy = y - m; if (sy > 9 + Math.sin(x / 4) * 1.4) return ton(F.blau, 0.62 - c * 0.2 + (sy < 11.4 + Math.sin(x / 4) * 1.4 ? 0.3 : 0), x, y, 0.4); if (sy > 1 && sy < 10 && Math.abs(sx) < 21 - (sy - 1) * 0.9) return ton(F.holz, sy < 3 ? 0.86 : 0.42, x, y, 0.4); for (const [e, g] of [[-9, 17], [6, 22]]) { if (Math.abs(sx - e) < 0.9 && sy < 2 && sy > -g - 3) return F.pech[2]; const q = (sy + g) / g; if (q > 0 && q < 0.86 && sx > e + 1 && sx < e + 3 + Math.sin(q * 3) * 10 && Math.abs(q - 0.45) > 0.03) return ton(F.creme, 0.86 - (sx - e) / 30, x, y, 0.3); } }
      let v = 0.42 - c * 0.2 - Math.abs(c) * 0.12; if (c > -0.8 && c < -0.62 && x < xb) v = 0.96; else if (c > 0.5 && c < 0.56) v += 0.2; if (Math.abs(c) > 0.88) v -= 0.12; return ton(P, v + (inn ? 0.24 : 0) + r2(x / 3, y, 6, s) * 0.08, x, y, 0.6); });
    b.kiste(x0 + 4, u - 44, w - 8, 9, 35, 5, F.holz, { v: 0.72, u: 0.5, maser: 1, front: (x, j, v) => ton(F.holz, v + (mod(x + 5, 18) < 1.4 ? -0.24 : 0) + (j < 5 ? 0.12 : 0) + (mod(x + 5, 18) > 7 && mod(x + 5, 18) < 9 && Math.abs(j - 8) < 1.2 ? -0.3 : 0), x, j, 0.5) }); for (const x of [x0 + 16, x0 + w * 0.6]) b.form(x - 6, m + R * 0.4, x + 8, u - 40, (px, py) => ton(F.holz, 0.36 - (px - x) / 40, px, py, 0.4)); (b.L = b.L || []).push([x0 + w * 0.34, m, 14]);
    tuer(b, T, u, 24, 37, F.rot, F.creme); for (const x of [x0 + 22, x0 + w - 22]) if (Math.abs(x - T) > 26) auge(b, x, u - 18, 6, F.gold); fuss(b, x0 + 2, x0 + w - 2, u, s, [T - 16, T + 16]); polster(b, x0 + w - 11, u - 1, KOR.rosa, s); armlampe(b, T - 17, u - 30, -1);
  },
  // Deckshaus von einem Dampfer, mit Schornstein. Im Atemtakt blubbert er
  kajuete(b, P, x0, w, h, T, s) {
    const u = b.h - 4, xs = x0 + w * 0.7, o = u - h; dreh(b, xs, o - 16, o + 54, kurve([[0, 15], [1, 17]]), F.rot, { m: (x, y, q, t) => t < 0.16 ? ton(F.pech, 0.5 - q * 0.3, x, y, 0.4) : t > 0.3 && t < 0.52 ? ton(F.creme, 0.78 - q * 0.3, x, y, 0.4) : 0 }); b.scheibe(xs, o - 16, 15, 4, F.pech, 0.3);
    b.kiste(x0 + 12, o + 10, w * 0.44, 12, 34, 7, F.creme, { v: 0.86, u: 0.7, front: (x, j, v) => ton(F.creme, v + (j < 4 ? -0.2 : 0) + (mod(x, 10) < 1 ? -0.1 : 0), x, j, 0.4) }); for (const q of [0.12, 0.28, 0.4]) auge(b, x0 + 12 + w * q, o + 36, 6, F.gold); const bb = o + 50; b.kiste(x0 + 1, bb, w - 2, 16, u - bb - 16, 9, P, { v: 0.76, u: 0.5, vorn: F.creme, front: (x, j, v) => j < 5 ? ton(P, 0.5 - (j < 2 ? 0.2 : 0), x, j, 0.4) : j > u - bb - 28 ? ton(P, 0.52 - x / w * 0.2 + (j < u - bb - 26 ? 0.3 : 0), x, j, 0.4) : ton(F.creme, v + 0.24 + (mod(x, 9) < 1 ? -0.12 : 0), x, j, 0.4) });
    for (let x = x0 + 6; x < x0 + w - 4; x += 11) b.re(x, bb - 6, 2, 9, F.creme[10]); b.re(x0 + 4, bb - 7, w - 8, 2, F.creme[13]); tuer(b, T, u, 25, 40, F.blau, F.gold); for (let x = x0 + 20; x < x0 + w - 12; x += 27) if (Math.abs(x - T) > 28) auge(b, x, u - 32, 7, F.gold);
    { const x = x0 + w * 0.84, y = bb + 5; b.form(x - 12, y - 12, x + 12, y + 12, (px, py) => { const d = Math.hypot(px + 0.5 - x, py + 0.5 - y), a = Math.atan2(py - y, px - x); return d > 11 || d < 5.4 ? null : ton(mod(a / TAU * 8, 2) < 1 ? F.rot : F.creme, 0.7 - (px - x + py - y) / 60, px, py, 0.4); }); } fuss(b, x0 + 1, x0 + w - 1, u, s, [T - 16, T + 16]); polster(b, x0 + 11, u - 1, KOR.orange, s);
  },
  // Umgedrehtes Boot auf einer Mauer aus Riffstein
  boot(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, m = u - 42, H = h - 34; b.form(x0 + 8, m - 12, x0 + w - 8, u, (x, y) => { const v = 0.6 - (x - cx) / w * 0.3 - (y - m) / 120; return ton(F.creme, v + UBMAL.brocken(x + s * 20, y, 17, 4) * 0.5 - (y < m + 4 ? 0.26 : 0), x, y, 0.6); });
    b.form(x0 - 8, m - H, x0 + w + 8, m + 5, (x, y) => { const a = (x + 0.5 - cx) / (w / 2 + 6), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.5)), 0.55), o = m - H * 0.94 * e, un = m + 3 - Math.pow(Math.abs(a), 3) * 7; if (Math.abs(a) > 1 || y < o || y > un) return null; const t = (y - o) / Math.max(1, un - o), pl = t * 5.4, f = pl - Math.floor(pl), n = Math.floor(pl); let v = 0.78 - t * 0.38 - a * 0.16 + (f > 0.86 ? -0.22 : f < 0.14 ? 0.1 : 0) + r2(x / 8, y, 2.6, n + s) * 0.22; if (mod(x + n * 31, 74) < 1.4) v -= 0.2; if (t > 0.9) return ton(F.creme, 0.7 - a * 0.2, x, y, 0.4); return ton(n === 3 ? F.creme : P, v, x, y, 0.6); });
    const kiel = []; for (let i = -11; i <= 11; i++) { const a = i / 11.6; kiel.push([cx + a * (w / 2 + 6), m - H * 0.94 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.5)), 0.55)]); }
    b.schlauch([[cx + w * 0.26, m - H * 0.7], [cx + w * 0.265, m - H - 12]], [5, 5], F.pech, { v: 0.14 }); b.kugel(cx + w * 0.265, m - H - 13, 9, 4, F.pech, { v: 0.2 }); b.schlauch(kiel, [3.4, 3.4], F.dunkelholz, { v: 0.12 });
    auge(b, x0 + w * 0.36, m - H * 0.5, 9, F.gold, { kreuz: 1 }); auge(b, x0 + w * 0.62, m - H * 0.5, 9, F.gold, { kreuz: 1 }); tuer(b, T, u, 25, 40, F.gruen, F.gold); for (let x = x0 + 28; x < x0 + w - 18; x += 38) if (Math.abs(x - T) > 28) auge(b, x, u - 21, 7, F.gold); fuss(b, x0 + 4, x0 + w - 4, u, s, [T - 16, T + 16]); polster(b, x0 + 14, u - 1, KOR.tuerkis, s); polster(b, x0 + w - 16, u - 1, KOR.rosa, s + 3); armlampe(b, T + 17, u - 32, 1);
  },
};

// ---------- Die sechs besonderen: Rasthaus, Kramladen, Truhe und die Glockenhalle ----------
Object.assign(HAUS, {
  // Rasthaus „Zur Luft“: eine liegende Amphore, vorn der Hals, aus dem es nach Suppe riecht
  liegend(b, P, x0, w, h, T, s) {
    const u = b.h - 4, m = u - h * 0.47, R = h * 0.5, xk = x0 + w * 0.8; for (const [p, q] of [[0.76, 1], [0.9, 0.7]]) b.schlauch([[x0 + w * p - 18, m - R * 0.7 * q], [x0 + w * p - 6, m - R * 1.16 * q], [x0 + w * p + 14, m - R * 0.9 * q], [x0 + w * p + 20, m - R * 0.4]], [4.6, 5], P);
    const f = kurve([[0, 0.24], [0.05, 0.56], [0.16, 0.86], [0.36, 1], [0.58, 0.97], [0.74, 0.7], [0.82, 0.42], [0.9, 0.36], [0.94, 0.46], [1, 0.5]]);
    b.form(x0, m - R - 2, x0 + w, u, (x, y) => { const t = (x + 0.5 - x0) / w, r = R * f(t), c = (y + 0.5 - m) / r; if (Math.abs(c) > 1) return null; const sl = (f(t + 0.02) - f(t - 0.02)) / 0.04 * R / w, nz = Math.sqrt(1 - c * c); let v = 0.36 + (0.5 * sl - 0.5 * c + 0.36 * nz) * 0.52 + (Math.abs(c) > 0.9 && c > 0 ? 0.08 : 0) + r2(x, y, 8, s) * 0.09; if (t > 0.965) v += 0.12;
      if (Math.abs(t - 0.31) < 0.006 || Math.abs(t - 0.51) < 0.006) return F.pech[2]; if (t > 0.32 && t < 0.5) { const g = Math.asin(klemm(c, -1, 1)) * 2.4 + 0.5, q = mod(g, 1) - 0.5, e = (t - 0.41) / 0.09; if (Math.abs(q + Math.sin(e * 3.1) * 0.2) < 0.1 + 0.06 * Math.sin(e * 6)) return F.pech[2]; v += 0.12; } if (Math.abs(t - 0.24) < 0.018 || Math.abs(t - 0.58) < 0.018) return mod(Math.asin(klemm(c, -1, 1)) * 4, 1) < 0.5 ? F.pech[2] : ton(P, v, x, y, 0.5); return ton(P, v, x, y, 0.6); });
    b.form(x0 + w - 12, m - R * 0.5, x0 + w + 2, m + R * 0.5, (x, y) => { const a = (x + 0.5 - x0 - w + 5) / 5, c = (y + 0.5 - m) / (R * 0.44); return a * a + c * c < 1 ? ton(F.licht, 0.3 - c * 0.1 + a * 0.2, x, y, 0.5) : null; });
    // Vorbau mit Tür, darüber das Schild: eine Blase in einem Ring
    b.form(T - 30, u - 62, T + 30, u, (x, y) => { const a = (x + 0.5 - T) / 29, c = y > u - 34 ? 0 : (y + 0.5 - u + 34) / 27; return a * a + c * c > 1 ? null : ton(F.creme, 0.72 - a * 0.16 - (a * a + c * c > 0.86 ? -0.16 : 0) + UBMAL.brocken(x, y, 14, 4) * 0.22, x, y, 0.5); }); tuer(b, T, u, 28, 43, F.rot, F.gold); armlampe(b, T + 19, u - 34, 1); armlampe(b, T - 19, u - 34, -1);
    for (const [p, q, r] of [[0.52, 0.12, 9], [0.68, 0.2, 8], [0.52, -0.52, 6], [0.2, -0.36, 6]]) auge(b, x0 + w * p, m + R * q, r, F.gold, { kreuz: r > 6 }); const sx = x0 + w * 0.42, sy = u - 21; for (const x of [sx - 3, sx + 34]) if (x > T + 40) b.schlauch([[x, u - 2], [x, sy - 6]], [2, 2], F.holz);
    b.kiste(sx + 8, u - 34, 62, 5, 17, 5, F.holz, { v: 0.8, u: 0.62, front: (x, j, v) => { const q = [[12, 9, 4], [20, 6, 2.6], [25, 11, 1.8]].find(([a, c, r]) => Math.abs(Math.hypot(x - a, j - c) - r) < 0.9); return q ? F.blau[13] : x > 32 && x < 54 && (j === 6 || (j === 11 && x < 48)) ? F.dunkelholz[1] : ton(F.holz, v + 0.1, x, j, 0.4); } }); fuss(b, x0 + 14, x0 + w - 20, u, s, [T - 28, T + 28]); polster(b, x0 + w * 0.93, u - 1, KOR.rosa, s, 1.2); polster(b, x0 + 14, u - 1, KOR.gelb, s);
  },
  // Kramladen: eine Turmschnecke, hoch und schmal, unten die Markise
  turm(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, B = w / 2 - 4, o = 6, H = u - o, W2 = kurve([[0, 3], [0.2, B * 0.3], [0.5, B * 0.66], [0.78, B * 0.95], [0.9, B], [1, B * 0.9]]);
    b.form(x0, o, x0 + w, u, (x, y) => { const t = (y + 0.5 - o) / H, ph = Math.log(0.09 + t * 1.1) * 3.3, w0 = W2(t), a0 = (x + 0.5 - cx) / w0, g = ph - a0 * 0.3, f = mod(g, 1), wulst = w0 * (0.9 + 0.12 * Math.sin(f * Math.PI)), a = (x + 0.5 - cx) / wulst; if (Math.abs(a) > 1) return null; let v = 0.62 - a * 0.26 - Math.abs(a) * 0.08 + Math.cos((f - 0.3) * 4.4) * 0.17 - (f > 0.93 ? 0.24 : 0) + (a > 0.88 ? 0.08 : 0) + r2(x, y, 6, s) * 0.08; const rip = mod(Math.asin(klemm(a, -1, 1)) * 6 + Math.floor(g) * 0.4, 1); v += rip < 0.18 ? -0.08 : rip > 0.8 ? 0.06 : 0; return ton(f > 0.36 && f < 0.6 ? F.creme : P, v, x, y, 0.6); });
    auge(b, cx - 4, u - H * 0.5, 9, F.gold, { kreuz: 1 }); auge(b, cx + 5, u - H * 0.7, 6, F.gold); b.kiste(x0 + 6, u - 40, w - 12, 5, 34, 6, F.holz, { v: 0.6, u: 0.42 }); 
    for (const [a, e] of [[x0 + 12, T - 17], [T + 17, x0 + w - 12]]) if (e - a > 14) { b.form(a, u - 33, e, u - 12, (x, y) => ton(F.licht, 0.44 - (y - u + 33) / 60 + r2(x, y, 9, 3) * 0.2, x, y, 0.5)); (b.L = b.L || []).push([(a + e) / 2, u - 23, 12]); let i = s; for (let x = a + 4; x < e - 3; x += 9, i++) { const Q = [F.rot, F.blau, F.gruen, F.lila, F.gold][i % 5]; b.kugel(x + 1, u - 17, 3.8, i % 2 ? 6 : 4.4, Q, { v: 0.1, rausch: 0 }); b.re(x, u - 17 - (i % 2 ? 8 : 6), 2, 3, F.creme[8]); } b.kiste(a - 2, u - 13, e - a + 4, 4, 8, 2, F.holz, { v: 0.8, u: 0.6 }); }
    tuer(b, T, u, 25, 40, F.gruen, F.gold); b.form(x0 + 1, u - 56, x0 + w - 1, u - 34, (x, y) => { const n = Math.floor((x - x0) / 11.6), l = mod(x - x0, 11.6) - 5.8, un = u - 41 + Math.sqrt(Math.max(0, 1 - (l / 5.8) ** 2)) * 6, rand = Math.abs((x - cx) / (w / 2)) > 0.93 - (y - u + 40) / 300; if (y > un || rand && y < u - 52) return null; return ton(n & 1 ? F.creme : F.rot, 0.78 - (y - u + 56) / 60 - (x - x0) / w * 0.14 - (y > un - 1.4 ? 0.2 : 0), x, y, 0.4); }); fuss(b, x0 + 2, x0 + w - 2, u, s, [T - 16, T + 16]); polster(b, x0 + 9, u - 1, KOR.lila, s);
  },
  // Kunigundes Haus: eine Schatztruhe, das Schlüsselloch ist das Fenster
  truhe(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, m = u - h * 0.5, H = h * 0.5; b.form(x0 + 1, m - H, x0 + w - 1, m, (x, y) => { const a = (x + 0.5 - cx) / (w / 2 - 1), t = (m - y - 0.5) / H, rand = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(a) - 0.93) / 0.07, 2))); if (t > rand) return null; const n = Math.asin(klemm(t, 0, 1)) / 1.571, pl = n * 5.4, f = pl - Math.floor(pl), v = 0.4 + n * 0.4 - a * 0.12 + (f < 0.1 ? -0.2 : f > 0.86 ? 0.08 : 0) + r2(x / 9, y, 2.4, Math.floor(pl) + s) * 0.24, g = [0.12, 0.88].some(q => Math.abs((a + 1) / 2 - q) < 0.045), e = Math.abs(a) > 0.955 || t < 0.07 || t > rand - 0.04; return g || e ? ton(F.gold, v + 0.04 + (g ? niet(x, y, 999, 12) : 0), x, y, 0.5) : ton(P, v, x, y, 0.6); });
    b.form(x0 + 4, m, x0 + w - 4, u, (x, y) => { const a = (x + 0.5 - cx) / (w / 2), t = (y - m) / (u - m), f = mod(t * 4.4, 1), g = [0.12, 0.88].some(q => Math.abs((a + 1) / 2 - q) < 0.045), v = 0.6 - t * 0.22 - a * 0.14 + (f < 0.09 ? -0.2 : 0) + r2(x / 9, y, 2.4, Math.floor(t * 4.4) + 9) * 0.22; return t < 0.05 ? ton(P, 0.12, x, y, 0.3) : g || t < 0.16 || Math.abs(a) > 0.94 ? ton(F.gold, v - 0.02 + (t > 0.05 && t < 0.16 ? niet(x, 1, 13, 9) : 0), x, y, 0.5) : ton(P, v, x, y, 0.6); });
    b.kiste(cx - 17, m - 14, 34, 6, 30, 8, F.gold, { v: 0.8, u: 0.62 }); auge(b, cx, m + 2, 7, F.gold, { dick: 2, nieten: 0 }); b.form(cx - 5, m + 6, cx + 5, m + 17, (x, y) => Math.abs(x + 0.5 - cx) < 2 + (y - m - 6) * 0.26 ? ton(F.licht, 0.62, x, y, 0.4) : null); b.schlauch([[x0 + w * 0.8, m - H * 0.8], [x0 + w * 0.81, m - H - 12]], [4.6, 4.6], F.pech, { v: 0.14 }); b.kugel(x0 + w * 0.81, m - H - 13, 8, 4, F.gold, { v: 0.1 }); auge(b, x0 + w * 0.3, m - H * 0.5, 8, F.gold, { kreuz: 1 }); auge(b, x0 + w * 0.7, m - H * 0.5, 8, F.gold, { kreuz: 1 });
    tuer(b, T, u, 25, 40, F.blau, F.creme); for (const x of [x0 + w - 48]) if (Math.abs(x - T) > 28) auge(b, x, u - 24, 8, F.gold); fuss(b, x0 + 2, x0 + w - 2, u, s, [T - 16, T + 16]); for (const [x, P2] of [[x0 + 12, F.gold], [x0 + 20, F.gold], [x0 + 7, F.licht]]) b.scheibe(x, u - 3 - (x % 3), 4, 2, P2, 0.8); polster(b, x0 + w - 12, u - 1, KOR.orange, s); armlampe(b, T + 17, u - 32, 1);
  },
  // Glockenhalle: eine Perlmuttmuschel als Dach, darunter fünf Glocken zwischen weißen Säulen
  halle(b, P, x0, w, h, T, s) {
    const u = b.h - 4, cx = x0 + w / 2, m = u - 70, R = h - 40, bx = (w / 2 + 2) / R; b.form(x0 - 4, m - R - 6, x0 + w + 4, m + 8, (x, y) => { const a = (x + 0.5 - cx) / bx, c = (m + 8 - y - 0.5) * 1.0, w2 = Math.atan2(a, c), q = Math.hypot(a, c); if (Math.abs(w2) > 1.571 || c < 0) return null; const rip = Math.cos(w2 * 9), rand = R * (0.95 + Math.abs(rip) * 0.05); if (q > rand) return null; let v = 0.46 + Math.pow(Math.abs(rip), 0.6) * 0.26 - w2 * 0.14 + (q / R - 0.6) * 0.16; if (q > rand - 4) return ton(F.gold, 0.74 - w2 * 0.14, x, y, 0.4); const e = q / R; if (Math.abs(e - 0.76) < 0.014) return ton(F.gold, 0.6 - w2 * 0.1, x, y, 0.4); return ton(e > 0.77 ? F.rosa : e > 0.5 ? F.perle : F.lila, v + (e > 0.77 ? 0.06 : 0) + r2(x, y, 9, s) * 0.08, x, y, 0.6); });
    // Rückwand der Laube, warm beleuchtet
    b.form(x0 + 6, m - 2, x0 + w - 6, u, (x, y) => ton(F.nacht, 0.55 - (y - m) / 190 + 0.3 * Math.exp(-Math.abs(x - T) / 34), x, y, 0.6)); b.kiste(x0 - 1, m - 10, w + 2, 6, 10, 5, F.perle, { v: 0.94, u: 0.72, front: (x, j, v) => j > 3 && j < 7 && mod(x, 12) < 6 ? ton(F.gold, 0.7, x, j, 0.3) : null });
    for (let i = 0; i < 5; i++) { const c = x0 + 26 + i * (w - 52) / 4; if (Math.abs(c - T) < 26) continue; const g = [15, 12, 0, 12, 15][i] || 12; b.schlauch([[c, m + 2], [c, m + 10]], [1.6, 1.6], F.gold); dreh(b, c, m + 9, m + 9 + g * 1.9, kurve([[0, 3], [0.12, g * 0.5], [0.6, g * 0.62], [0.9, g * 0.9], [1, g]]), [F.gold, F.kupfer, F.gold, F.patina, F.gold][i], { m: (x, y, q, t) => Math.abs(t - 0.76) < 0.04 ? 0.18 : Math.abs(t - 0.84) < 0.04 ? -0.16 : 0 }); b.kugel(c, m + 10 + g * 1.9, 3, 3, F.gold, { v: 0.1, rausch: 0 }); (b.L = b.L || []).push([c, m + 24, 9]); }
    for (let i = 0; i < 6; i++) { const c = x0 + 7 + i * (w - 14) / 5; if (Math.abs(c - T) < 20) continue; dreh(b, c, m - 2, u, kurve([[0, 8], [0.08, 6], [0.2, 5], [0.86, 5.6], [0.94, 8], [1, 8.4]]), F.perle, { hell: 0.16, m: (x, y, q, t) => t > 0.12 && t < 0.88 ? (mod(y * 0.13 + q * 0.9, 1) < 0.16 ? -0.16 : 0) : 0 }); }
    b.form(T - 25, u - 66, T + 25, u, (x, y) => { const a = (x + 0.5 - T) / 24, c = y > u - 38 ? 0 : (y + 0.5 - u + 38) / 27; return a * a + c * c > 1 ? null : ton(F.perle, a * a + c * c > 0.8 ? 0.96 : 0.66 - a * 0.14, x, y, 0.4); }); tuer(b, T, u, 30, 48, F.lila, F.gold); b.kiste(x0 + 2, u - 7, w - 4, 4, 5, 4, F.perle, { v: 0.86, u: 0.6 });
    b.kugel(cx, m - R + 6, 12, 12, F.gold, { v: 0.12, rausch: 0.05 }); b.kugel(cx - 1, m - R + 5, 7, 7, F.licht, { v: 0.3, rausch: 0 }); (b.L = b.L || []).push([cx, m - R + 6, 16]); polster(b, x0 + 6, u - 1, KOR.rosa, s, 1.3); polster(b, x0 + w - 7, u - 1, KOR.blau, s, 1.3); b.glanz(cx - 5, m - R + 1, 3);
  },
});

// ===================================================================
// DIE GROSSE GLOCKE, elf Felder hoch. Sie hängt an einer Kette, und die Kette hängt an nichts, was man sehen kann
// ===================================================================
const GG = { b: 300, h: 372 };
const grosseGlocke = () => stoff('ub_grosseglocke', () => {
  const b = new Blatt(GG.b, GG.h), cx = GG.b / 2, u = GG.h - 3, P = F.kupfer; for (const q of [-1, 1]) b.schlauch([[cx + q * 7, 40], [cx + q * 22, 34], [cx + q * 24, 14], [cx, 4]], [6, 6], F.gold);
  const f = kurve([[0, 22], [0.05, 46], [0.12, 78], [0.24, 104], [0.4, 117], [0.62, 125], [0.82, 132], [0.9, 141], [1, 146]]), U = 128;
  dreh(b, cx, 34, u, f, P, { m(x, y, q, t, v) {
    const a = Math.asin(klemm(q, -1, 1)), X = a * U, gruen = r2(x, y / 4, 13, 7) + r2(x * 2, y, 9, 8) * 0.5; let n = 0;
    for (const [z, g] of [[0.14, 0.012], [0.41, 0.014], [0.72, 0.014]]) if (Math.abs(t - z) < g) { n = 0.1 + niet(X, y, 15, 999) * 0; const k = mod(X, 15) - 7.5, c = (t - z) * (u - 34); if (k * k + c * c < 6.4) n += k + c < 0 ? 0.3 : -0.12; } else if (t > z + g && t < z + g + 0.012) n = -0.18;
    if (Math.abs(mod(a * 3.2 + (t > 0.41 ? 0.5 : 0), 1) - 0.5) < 0.018 && t > 0.16 && t < 0.72) n -= 0.16; if (t > 0.735 && t < 0.86) { const w = Math.abs((t - 0.798) / 0.05 - Math.sin(X / 11) * 0.42); return w < 0.36 ? ton(F.gold, v + 0.1 + (w < 0.12 ? 0.2 : 0), x, y, 0.5) : ton(F.patina, v - 0.1, x, y, 0.6); } if (t > 0.93) return ton(F.pech, v + 0.02 + (mod(X, 34) < 3 ? 0.4 : 0), x, y, 0.5);
    if ((t > 0.15 && t < 0.72 && gruen > 0.34 - Math.max(0, 0.2 - Math.abs(t - 0.46)) * 0.2) || (t < 0.13 && gruen > 0.1)) return ton(F.patina, v + n + 0.02, x, y, 0.6); return n;
  } });
  for (const [q, y, r] of [[-0.68, 168, 15], [0, 158, 21], [0.68, 168, 15], [-0.86, 258, 11], [0.86, 258, 11]]) auge(b, cx + q * 116, y, r, F.gold, { dick: 6, nieten: 10, kreuz: 1 });
  // Vorbau: die Tür in die Atemstube, golden gerahmt, mit zwei Lampen
  b.form(cx - 36, u - 84, cx + 36, u, (x, y) => { const a = (x + 0.5 - cx) / 35, c = y > u - 50 ? 0 : (y + 0.5 - u + 50) / 33, d = a * a + c * c; return d > 1 ? null : ton(d > 0.82 ? F.gold : F.kupfer, 0.74 - a * 0.2 - c * 0.1 + (d > 0.82 && mod(Math.atan2(c, a) * 6 + y / 14, 1) < 0.16 ? 0.2 : 0), x, y, 0.5); }); tuer(b, cx, u, 34, 54, F.tuerkis, F.gold); armlampe(b, cx + 38, u - 48, 1); armlampe(b, cx - 38, u - 48, -1);
  for (const [x, P2, g] of [[14, KOR.rosa, 1.5], [34, KOR.gelb, 1.2], [270, KOR.tuerkis, 1.5], [248, KOR.orange, 1.1]]) polster(b, x, u - 1, P2, x, g); b.rand(RAND); const c = b.bild(); c.L = b.L; return c;
});
// Die Kette, nach oben hin immer blauer, bis man sie nicht mehr sieht
const kette = () => stoff('ub_glockenkette', () => { const b = new Blatt(40, 330); for (let i = 0; i < 13; i++) { const y = 322 - i * 25; if (i & 1) b.schlauch([[20, y - 13], [20, y + 13]], [5, 5], F.pech, { v: 0.16 }); else b.form(6, y - 18, 34, y + 18, (x, py) => { const a = (x + 0.5 - 20) / 12, c = (py + 0.5 - y) / 17, d = a * a + c * c; return d > 1 || d < 0.3 ? null : ton(F.kupfer, 0.5 - a * 0.24 - c * 0.18 + (d < 0.45 ? -0.16 : 0), x, py, 0.5); }); } b.rand(RAND); for (let p = 0; p < b.d.length; p += 4) if (b.d[p + 3]) { const t = 1 - (p / 4 / 40 | 0) / 330; b.d[p] += (40 - b.d[p]) * t; b.d[p + 1] += (104 - b.d[p + 1]) * t; b.d[p + 2] += (176 - b.d[p + 2]) * t; b.d[p + 3] = 255 * Math.min(1, (1 - t) * 1.7); } return b.bild(); });

// ===================================================================
// STRASSENMÖBEL
// ===================================================================
const blatt = (key, w, h, fn, rand) => stoff('ub_st_' + key, () => { const b = new Blatt(w, h); fn(b, w, h); b.rand(rand || RAND); const c = b.bild(); c.L = b.L; return c; });
const laterne = (n) => blatt('laterne' + n, 40, 84, (b) => { b.schlauch([[20, 80], [19, 56], [21, 36]], [3.4, 2.4], F.dunkelholz); b.kugel(20, 79, 9, 4, F.stein, { v: 0.1 }); if (n & 1) polster(b, 12, 81, KOR.rosa, n, 0.7); else polster(b, 29, 81, KOR.tuerkis, n, 0.7);
  b.kugel(20, 22, 13, 14, F.glas, { v: 0.06, rausch: 0 }); b.form(8, 10, 32, 35, (x, y) => { const d = Math.hypot(x + 0.5 - 20, (y + 0.5 - 23) * 0.95); return d < 8.4 ? ton(F.licht, 1 - d / 12, x, y, 0.5) : null; }); b.schlauch([[13, 12], [11, 19]], [1.3, 1], F.creme, { v: 0.5 }); b.kiste(13, 34, 14, 3, 4, 2, F.gold, { v: 0.8 }); b.kiste(14, 6, 12, 3, 3, 2, F.gold, { v: 0.8 }); b.kugel(20, 5, 2.4, 2.4, F.gold, { v: 0.2, rausch: 0 }); b.L = [[20, 23, 13]]; });
// Marktstände: eine Muschel als Dach, unten liegt, was es gibt
const stand = (n) => blatt('stand' + n, 78, 82, (b) => { const [P, Q] = [[F.rosa, F.creme], [F.tuerkis, F.creme], [F.senf, F.rot]][n]; for (const x of [9, 69]) b.schlauch([[x, 78], [x, 28]], [2.4, 2.4], F.holz); b.form(8, 34, 70, 62, (x, y) => ton(F.nacht, 0.5 + (y - 34) / 90, x, y, 0.5));
  b.kiste(4, 50, 70, 10, 20, 4, F.holz, { v: 0.82, u: 0.56, maser: 1, front: (x, j, v) => ton(F.holz, v + (mod(x, 12) < 1.2 ? -0.22 : 0) + 0.04, x, j, 0.5) }); b.schlauch([[22, 76], [39, 78], [56, 76]], [1.6, 1.6], F.creme);
  if (n === 0) for (let i = 0; i < 7; i++) { b.kugel(12 + i * 9, 51 + (i & 1) * 3, 4.4, 4, [F.gold, F.rot, F.lila, F.gruen][i % 4], { v: 0.12, rausch: 0 }); b.px(12 + i * 9, 47 + (i & 1) * 3, F.gruen[4]); } if (n === 1) for (let i = 0; i < 5; i++) { b.form(9 + i * 12, 40 - (i & 1) * 3, 20 + i * 12, 57, (x, y) => { const a = (x + 0.5 - 14.5 - i * 12) / 5, h = y - 40 + (i & 1) * 3; return Math.abs(a) > (h < 6 ? 0.42 : 1) || h > 15 ? null : ton([F.glas, F.blau, F.kupfer, F.glas, F.lila][i], h < 2 ? 0.95 : 0.55 - a * 0.3, x, y, 0.4); }); }
  if (n === 2) for (let i = 0; i < 4; i++) { b.scheibe(16 + i * 15, 54, 7, 3.6, F.creme, 0.8); b.kugel(16 + i * 15, 51, 5, 3.6, [F.kupfer, F.senf, F.gruen, F.rosa][i], { v: 0.1 }); }
  b.form(0, 4, 78, 40, (x, y) => { const a = (x + 0.5 - 39) / 38.5, o = 8 + a * a * 12, f = mod((x - 39) / 11 + 0.5, 1), u = 31 + a * a * 4 + Math.sqrt(Math.max(0, 1 - ((f - 0.5) * 2) ** 2)) * 5; if (Math.abs(a) > 1 || y < o || y > u) return null; const i = Math.floor((x - 39) / 11 + 0.5); return ton(i & 1 ? Q : P, 0.78 - (y - o) / 60 - a * 0.14 + (f < 0.12 ? -0.14 : 0), x, y, 0.5); }); b.kugel(39, 7, 5, 4, F.gold, { v: 0.14, rausch: 0 }); b.kugel(68, 40, 4, 5, F.licht, { v: 0.2, rausch: 0 }); b.L = [[68, 40, 5]]; });
// Blasenbrunnen: drei Schalen, aus denen Luft statt Wasser läuft
const brunnen = () => blatt('brunnen', 86, 92, (b) => { b.schatten(43, 82, 40, 8, 0.3); const schale = (y, r, P) => { b.form(43 - r, y - r * 0.3, 43 + r, y + r * 0.62, (x, py) => { const a = (x + 0.5 - 43) / r, c = (py + 0.5 - y) / (r * 0.58); if (Math.abs(a) > 1 || c > Math.sqrt(1 - a * a) * (0.94 + 0.06 * Math.cos(a * 16)) || c < -0.4 * Math.sqrt(1 - a * a)) return null; return ton(P, 0.62 - a * 0.2 - c * 0.3 + Math.cos(Math.asin(a) * 13) * 0.1, x, py, 0.5); }); b.scheibe(43, y - 1, r, r * 0.26, F.creme, 0.92); b.scheibe(43, y, r - 3, r * 0.2, F.blau, 0.86); }; b.schlauch([[43, 78], [43, 14]], [6, 3], F.perle); schale(62, 40, F.rosa); schale(38, 25, F.perle); schale(18, 13, F.gold); });
// Die Bank der Halle: drei Plätze, links Mensch, rechts Kreatur, die Mitte frei
const bank = () => blatt('bank', 104, 48, (b) => { for (const x of [12, 52, 92]) b.kiste(x - 4, 26, 8, 4, 18, 2, F.dunkelholz, { v: 0.6 }); b.form(4, 2, 100, 24, (x, y) => { const a = (x - 52) / 48, o = 4 + a * a * 5; if (y < o) return null; const f = mod(y - o, 8); return ton(F.kupfer, 0.62 - a * 0.14 + (f < 1.2 ? -0.26 : f > 6 ? 0.08 : 0) + r2(x / 7, y, 2.6, 5) * 0.2, x, y, 0.6); }); b.kiste(2, 20, 100, 11, 6, 4, F.kupfer, { v: 0.86, u: 0.56, maser: 1 }); for (const [x, P] of [[18, F.rosa], [52, F.gold], [86, F.tuerkis]]) { b.scheibe(x, 26, 13, 4.6, P, 0.7); b.scheibe(x - 1, 25, 9, 2.8, P, 0.9); } polster(b, 6, 46, KOR.gelb, 3, 0.7); });
const pfosten = () => blatt('pfosten', 86, 92, (b) => { b.schlauch([[43, 88], [42, 50], [44, 6]], [4, 3], F.holz); b.kugel(44, 6, 5, 5, F.glas, { v: 0.2 }); b.L = [[44, 6, 6]]; for (const [x, y, s, P] of [[6, 18, -1, F.rosa], [8, 42, -1, F.tuerkis]]) b.form(x, y, x + 72, y + 18, (px, py) => { const l = s < 0 ? px - x : x + 72 - px, c = Math.abs(py + 0.5 - y - 9); if (l < c * 1.1) return null; const text = py > y + 6 && py < y + 8 && l > 14 && l < 60 && mod(l, 9) < 7 || py > y + 11 && py < y + 13 && l > 14 && l < 44 && mod(l, 7) < 5; return text ? F.dunkelholz[1] : ton(P, 0.74 - (py - y) / 60 + r2(px / 6, py, 2, 4) * 0.2, px, py, 0.4); }); polster(b, 34, 89, KOR.orange, 2, 0.8); });
// Blasenpost: ein Trichter, ein Rohr und sehr viel Zuversicht
const post = () => blatt('post', 78, 100, (b) => { b.schatten(39, 92, 34, 8, 0.3); dreh(b, 39, 44, 94, kurve([[0, 15], [0.3, 13], [0.8, 20], [1, 28]]), F.kupfer, { m: (x, y, q, t) => Math.abs(t - 0.2) < 0.05 || Math.abs(t - 0.8) < 0.05 ? 0.2 : 0 }); b.schlauch([[60, 88], [70, 70], [64, 50], [50, 48]], [5, 5], F.patina); b.form(3, 14, 75, 50, (x, y) => { const t = (y - 22) / 28, r = 35 - Math.max(0, t) * 21, a = (x + 0.5 - 39) / r; return Math.abs(a) > 1 || y < 22 - Math.sqrt(1 - Math.min(1, a * a)) * 8 ? null : ton(F.kupfer, 0.64 - a * 0.3 + Math.cos(Math.asin(a) * 12) * 0.08, x, y, 0.5); }); b.scheibe(39, 22, 35, 9, F.gold, 0.8); b.scheibe(39, 22, 31, 7, F.nacht, 0.3); b.scheibe(39, 24, 22, 4, F.blau, 0.8); auge(b, 39, 68, 7, F.gold); });
const stiefel = () => blatt('stiefel', 74, 96, (b) => { b.kiste(8, 68, 58, 10, 18, 4, F.stein, { v: 0.86, u: 0.6 }); b.re(24, 82, 26, 6, F.gold[8]); b.form(18, 4, 66, 72, (x, y) => { const sch = y < 46, l = 22 + (sch ? 0 : 0), r = sch ? 44 : 46 + Math.sqrt(Math.max(0, 1 - ((y - 60) / 14) ** 2)) * 16; if (x < l || x > r) return null; const a = (x - l) / (r - l); return ton(y > 65 ? F.pech : F.senf, 0.74 - a * 0.36 + (y < 11 ? 0.12 : 0) + (Math.abs(y - 12) < 1 ? -0.3 : 0) - (y > 46 && a < 0.12 ? 0.1 : 0), x, y, 0.5); }); b.scheibe(33, 5, 11, 3, F.nacht, 0.4); polster(b, 12, 92, KOR.rosa, 1); polster(b, 62, 92, KOR.blau, 2); });
const kiste = (n) => blatt('kiste' + n, 44, 48, (b) => { b.schatten(22, 42, 19, 5, 0.3); if (n) { b.form(6, 10, 38, 44, (x, y) => { const a = (x + 0.5 - 22) / (12.5 + Math.sin((y - 10) / 34 * 3.1) * 3.4); return Math.abs(a) > 1 ? null : Math.abs(y - 18) < 1.6 || Math.abs(y - 36) < 1.6 ? ton(F.gold, 0.6 - a * 0.3, x, y, 0.4) : ton(F.holz, 0.6 - a * 0.3 + (mod(Math.asin(a) * 4, 1) < 0.12 ? -0.2 : 0), x, y, 0.5); }); b.scheibe(22, 11, 12.5, 4, F.holz, 0.3); for (const [x, y, P] of [[16, 9, F.rosa], [23, 7, F.tuerkis], [28, 10, F.senf]]) b.kugel(x, y, 4.4, 3.6, P, { v: 0.12 }); } else { b.kiste(5, 14, 34, 10, 20, 2, F.holz, { v: 0.84, u: 0.6, maser: 1, front: (x, j, v) => ton(F.holz, v + (mod(j, 7) < 1 ? -0.24 : 0) + (x < 9 || x > 34 ? 0.12 : 0), x, j, 0.5) }); b.kugel(16, 14, 6, 5, KOR.lila, { v: 0.1 }); b.kugel(28, 13, 5, 4, KOR.orange, { v: 0.1 }); } });
// Glasglocken über den Beeten
const beetglocke = () => blatt('beetglocke', 40, 44, (b) => { b.form(2, 2, 38, 42, (x, y) => { const a = (x + 0.5 - 20) / 17, c = y > 22 ? 0 : (y + 0.5 - 22) / 17, d = a * a + c * c; if (d > 1) return null; if (d > 0.84 || y > 39) return F.glas[12]; if (a < -0.3 && a > -0.62 && c < 0.2 && y < 30 && d > 0.36) return F.glas[15]; return null; }); b.kugel(20, 4, 3.4, 3.4, F.gold, { v: 0.2, rausch: 0 }); });
// Eine Leine mit Lampen quer über die Straße, dazwischen Wäsche. w Breite, n Muster
const leine = (w, n) => blatt('leine' + w + '_' + n, w, 58, (b) => { const y = (x) => 8 + Math.sin(x / w * Math.PI) * 18; for (let x = 0; x < w; x++) { b.px(x, y(x), F.dunkelholz[3]); b.px(x, y(x) + 1, F.dunkelholz[1]); } const s = 15; for (let i = 0, x = 10; x < w - 6; x += s, i++) { const o = y(x) + 2, q = (i + n) % 4; if (n > 1 && q !== 1) { const P = [F.blau, F.rot, F.creme, F.senf][(i * 3 + n) % 4], h = 13 + (q === 2 ? 5 : 0); b.form(x - 5, o, x + 6, o + h, (px, py) => q === 0 && py > o + 6 && Math.abs(px - x) < 1.2 ? null : q === 3 && py < o + 3 && Math.abs(px - x) < 2 ? null : ton(P, 0.74 - (px - x) / 26 - (py - o) / 60 + (mod(py - o, 5) < 1 && q === 2 ? -0.2 : 0), px, py, 0.4)); } else { b.kugel(x, o + 5, 4.6, 5.4, F.licht, { v: 0.12, rausch: 0 }); b.re(x - 2, o - 1, 4, 2, F.gold[8]); (b.L = b.L || []).push([x, o + 5, 5]); } } });
// Seilbrücke von Dach zu Dach
const bruecke = (w) => blatt('bruecke' + w, w, 62, (b) => { const y = (x) => 30 + Math.sin(x / w * Math.PI) * 16; for (let x = 2; x < w - 2; x += 7) b.form(x, y(x) - 2, x + 6, y(x) + 8, (px, py) => ton(F.holz, 0.8 - (py - y(x)) / 16 + r2(px, py, 3, x) * 0.2, px, py, 0.4)); for (const [d, P] of [[-22, F.senf], [-20, F.dunkelholz], [6, F.dunkelholz]]) for (let x = 0; x < w; x++) b.px(x, y(x) + d * (d < 0 ? 1 - Math.sin(x / w * Math.PI) * 0.12 : 1), P[4]); for (let x = 6; x < w; x += 14) for (let i = 0; i < 20; i++) b.px(x, y(x) - i, F.senf[5]); });

// ===================================================================
// STRASSE UND PLATZ: Kopfsteine aus Perlmutt, zur Glocke hin immer goldener, außen blau
// ===================================================================
const SANDS = P3('#3c4a90', '#5a6cac', '#8490c0', '#aeb0cc', '#d0c4d0', '#e8dad0', '#f8eed8', '#fffdf0'), GMX = 26.5 * 32, GMY = 19.4 * 32, KALT = lauf('#34407c', '#5464a0', '#7c8cc0', '#a8b0d4', '#d4d2e4', '#f4eef2'), WARM = lauf('#5c3450', '#94585c', '#c08864', '#e2b07c', '#f6d6a0', '#fff4d4');
// Wo Pflaster liegt, steht nicht im Raster, sondern hier: ein runder Stadtkern und Straßen hinaus. So bleibt jede Kante weich
const strich = (P, r) => (x, y) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], t = klemm(((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2), 0, 1); m = Math.min(m, Math.hypot(x - a - (c - a) * t, y - b - (e - b) * t)); } return (r - m) * 32; }, rund = (cx, cy, rx, ry) => (x, y) => (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * Math.min(rx, ry) * 32;
const PFLASTER = [rund(26.6, 18, 18.6, 12), strich([[24.5, -1], [24.5, 8]], 1.9), strich([[-1, 18.6], [6, 18.4], [14, 18.6]], 1.75), strich([[37, 27], [40, 29.5], [39.2, 32.4], [40.1, 34.6], [39.3, 39]], 1.9), strich([[26, 30], [27.5, 32.6], [33, 32.9], [38, 31.4]], 1.2), strich([[26, 30], [22, 32.5], [15, 32], [10.6, 30.6], [8.4, 28.6], [8.5, 25]], 1.05), strich([[38, 9], [43.4, 8.9], [47.4, 9.8], [48.4, 14], [46, 18]], 1.3), strich([[10, 9], [6.6, 11], [6.4, 17]], 1.05), strich([[40, 27], [44.5, 29.4], [47, 29.2]], 1)];
const BEETE = [rund(16.4, 10.4, 3.2, 0.8), rund(39.6, 10.3, 2.6, 0.7), rund(9, 11, 1.6, 0.9), rund(9.6, 26.6, 1.6, 1.4), rund(32.4, 26.7, 2.4, 0.6), rund(20.3, 25.4, 1.4, 0.6), rund(44.6, 21.6, 4, 2.2)];
// runde Steine: jede Zelle eine Kuppel. STEIN ist danach die Zufallszahl des Steins, FUGE sein Abstand zur Fuge
let STEIN = 0, FUGE = 0; const STREU = Array.from({ length: 4096 * 3 }, (_, i) => hashI(i % 3, i / 3 | 0, 77) * (i % 3 < 2 ? 0.8 : 1) + (i % 3 < 2 ? 0.1 : 0));
function stein(x, y, g) { const u = x / g, v = y / (g * 0.8), i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, dx = 0, dy = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const n = (((j + q) & 63) * 64 + ((i + p) & 63)) * 3, e = u - i - p - STREU[n], f = v - j - q - STREU[n + 1], d = e * e + f * f; if (d < a) { b = a; a = d; dx = e; dy = f; STEIN = STREU[n + 2]; } else if (d < b) b = d; } a = Math.sqrt(a); FUGE = Math.sqrt(b) - a; return klemm(0.16 - dx * 0.34 - dy * 0.5 - a * a * 0.42, -0.5, 0.5) - Math.max(0, 0.13 - FUGE) * 2.2; }
function pflaster(m, k) {
  const w = k.w * 32, h = k.h * 32, X = m.x, im = X.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), P = { w: k.w * 4, h: k.h * 4 }, K = UBMAL.korn(32, 2), K7 = UBMAL.korn(64, 1), K9 = UBMAL.korn(8, 3), R = UBMAL.abstand(k, c => c === '#', 2);
  P.v = new Float32Array(P.w * P.h); for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) { const x = (i + 0.5) / 4, y = (j + 0.5) / 4; let v = -99; for (const f of PFLASTER) v = Math.max(v, f(x, y)); v += r2(i * 8, j * 8, 90, 4) * 40; for (const f of BEETE) v = Math.min(v, -f(x, y)); P.v[j * P.w + i] = klemm(v, -99, 999); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y & 255) << 8 | x & 255, dx = x - GMX, dy = (y - GMY) * 1.32, r = Math.hypot(dx, dy), R0 = UBMAL.lies(R, x, y), i0 = y * w + x;
    if (r > 420 && R0 < 4) { const t = Math.min(0.5, (r - 420) / 900) + K7[o] * 0.1, c = d[i0], a = 1 - t; if (t > 0) d[i0] = 0xff000000 | ((c >> 16 & 255) * a + 196 * t) << 16 | ((c >> 8 & 255) * a + 88 * t) << 8 | ((c & 255) * a + 58 * t); }      // nach außen wird es blau
    const g0 = UBMAL.lies(P, x, y); if (g0 < -8 || R0 > 3) continue; const g = g0 + K[o] * 10 + K9[o] * 4; if (g < 0) continue; let v, z, f, W2 = null;
    const tr = x > 1130 && y > 1036;
    if (r < 330) { const ring = r / 15, i = Math.floor(ring), n = Math.max(8, Math.round(i * 5.6)), a = Math.atan2(dy, dx) / TAU * n + (i & 1) * 0.5, j = Math.floor(a), e = Math.abs(a - j - 0.5) * 2, q = Math.abs(ring - i - 0.5) * 2; f = Math.max(e, q); z = hashI(i, mod(j, n), 7); v = 0.7 + z * 0.12 - (f > 0.82 ? 0.34 : f > 0.68 ? 0.1 : 0) + (0.5 - (ring - i)) * 0.1 * (dy > 0 ? 1 : -1); if (i % 7 === 3) v += 0.12; if (i === 21) W2 = F.perle; }
    else if (tr) { const s = (y - 1036 + Math.sin(x / 40) * 4) / 17, i = Math.floor(s), e = s - i; f = 0; z = hashI(i, 2, 3); v = 0.74 - e * 0.26 - (e > 0.9 ? 0.3 : 0) + (e < 0.12 ? 0.18 : 0) + (mod(x + i * 23, 46) < 1.4 ? -0.2 : 0) - i * 0.022; }      // Treppe hinunter zum Graben
    else if (r > 540 && r < 566) { const n = 230, a = Math.atan2(dy, dx) / TAU * n, j = Math.floor(a), e = Math.max(Math.abs(a - j - 0.5) * 2, Math.abs((r - 553) / 13)); z = 0.5; f = e; v = 0.78 - (e > 0.84 ? 0.4 : 0) + (r < 553 ? 0.06 : -0.04); W2 = j % 4 ? F.perle : WARM; }
    else { v = 0.64 + stein(x, y, 16) * 0.42; f = FUGE < 0.1 ? 1 : 0; z = STEIN; }
    if (g < 9 && (f > 0.8 || (z * 7.3) % 1 > g / 11)) continue; const t = klemm((r - 250) / 420, 0, 1) + (z - 0.5) * 0.4, sch = UBMAL.lies(R, x - 5, y - 13) > 0 ? 0.16 : 0, tief = klemm((r - 480) / 900, 0, 0.2), c = ton(W2 || (t < 0.5 ? WARM : KALT), v - sch - tief - (g < 9 ? 0.08 : 0) - (W2 ? 0.1 : t < 0.5 ? 0.04 : 0), x, y, 0.5); d[i0] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0];
  }
  X.putImageData(im, 0, 0);
  // unter der Glocke ist es hell: ein goldener Hof, der nie ausgeht
  const L = X.createRadialGradient(GMX, 638, 30, GMX, 638, 190); L.addColorStop(0, 'rgba(255,206,110,0.3)'); L.addColorStop(1, 'rgba(255,190,90,0)'); X.save(); X.globalCompositeOperation = 'lighter'; X.translate(0, 638 * 0.62); X.scale(1, 0.38); X.fillStyle = L; X.fillRect(GMX - 200, 440, 400, 400); X.restore();
}

// ===================================================================
// BEWEGUNG UND LICHT: Schornsteine blubbern, die Glocke hebt sich im Atemtakt, ein Krebs hat es eilig, abends glüht alles
// ===================================================================
const ROHRE = [[409, 368, 2], [1170, 872, 2], [340, 640, 1], [1499, 754, 1], [697, 98, 1], [1200, 366, 1]];      // Bildpunkte, wo Luft herauskommt, und wie viel
const krebs = (n) => blatt('krebs' + n, 26, 20, (b) => { b.kugel(13, 11, 8, 5.4, F.rot, { v: 0.1 }); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) b.schlauch([[13 + q * 6, 12 + i], [13 + q * (9 + i), 14 + ((i + n) & 1) * 2], [13 + q * (9 + i * 1.4), 18]], [1.2, 1], F.rot); b.kugel(13 + q * 10, 6 - (n & 1 ? q : 0), 3, 3, F.rot, { v: 0.2 }); b.schlauch([[13 + q * 3, 8], [13 + q * 3, 3]], [1, 1], F.rot); b.kugel(13 + q * 3, 3, 1.8, 1.8, F.creme, { v: 0.3, rausch: 0 }); } });
const blase = (X, r, x, y, a) => { X.globalAlpha = a; X.drawImage(TAUCHEN.blaeschen(r), Math.round(x - r), Math.round(y - r)); X.globalAlpha = 1; };
function strassenLeben(k, X, kx, ky) {
  const L = [], u = bildNr, da = (x, y, r) => x > kx - r && x < kx + 480 + r && y > ky - 40 && y < ky + 320 + r;
  for (const [x, y, n] of ROHRE) if (da(x, y, 120)) L.push({ y: 5000, z(X) { for (let i = 0; i < 4 * n; i++) { const q = mod(u / 150 + i / (4 * n) + x * 0.13, 1), r = 1 + Math.floor(hashI(i, x, 4) * 3 + q * 2); blase(X, r, x - kx + Math.sin(u / 17 + i * 2) * (2 + q * 7) + (hashI(i, x, 6) - 0.5) * 8, y - ky - q * 92, Math.min(1, q * 8, (1 - q) * 3) * 0.9); } } });
  { const x = 736, y = 672; if (da(x, y, 80)) L.push({ y: 22 * 32 + 40, z(X) { for (let i = 0; i < 16; i++) { const q = mod(u / 90 + i / 16, 1), w = i * 2.4; blase(X, 1 + (i % 3) + (q > 0.6 ? 1 : 0), x - kx + Math.cos(w) * q * 24, y - ky - 6 - Math.sin(q * 2.2) * 22 + Math.abs(Math.sin(w)) * 6, 0.95 * Math.min(1, (1 - q) * 4)); } } }); }
  const a = TAUCHEN.atem(); if (a > 0.04 && da(GMX, 636, 170)) L.push({ y: 20 * 32 + 1, z(X) { for (let i = 0; i < 26; i++) { const q = mod(u / 80 + hashI(i, 1, 8), 1), x = GMX + (i / 25 * 2 - 1) * 140 + Math.sin(u / 11 + i) * 2; if (Math.abs(x - GMX) < 26) continue; blase(X, 1 + Math.floor(hashI(i, 2, 8) * 3.4), x - kx, 640 - ky - q * 46, a * Math.min(1, (1 - q) * 3)); } } });
  if (da(416, 660, 80)) { const t = mod(u / 520, 2), q = t < 1 ? t : 2 - t, x = 372 + q * 88, y = 22 * 32 - 77 + 30 + Math.sin((x - 361) / 110 * Math.PI) * 16; L.push({ y: 22 * 32 + 103, z(X) { X.drawImage(krebs(q > 0.02 && q < 0.98 ? (u >> 3) & 1 : 0), Math.round(x - kx - 13), Math.round(y - ky - 19)); } }); }
  if (W.ubPost && W.ubPost.x !== undefined) { const P = W.ubPost; L.push({ y: 6000, z(X) { const w = Math.sin(u / 9) * 2; X.save(); X.translate(P.x - kx, P.y - ky); X.scale(1 + w / 60, 1 - w / 60); X.drawImage(grosseBlase(), -36, -36); X.restore(); } }); }
  return L;
}
const grosseBlase = () => stoff('ub_st_blase', () => UBMAL.ganz(72, 72, (x, y) => { const a = (x + 0.5 - 36) / 34, c = (y + 0.5 - 36) / 34, d = Math.hypot(a, c); if (d > 1) return null; const g = Math.hypot(a + 0.42, c + 0.46); return g < 0.16 ? [255, 255, 255, 0.95] : d > 0.93 ? [236, 252, 255, 0.95] : d > 0.82 ? [150, 224, 255, 0.45] : [150, 224, 255, 0.12]; }));
const scheinBild = (r, f) => stoff('ub_st_schein' + r + f, () => { const c = document.createElement('canvas'); c.width = c.height = r * 2; const X = c.getContext('2d'), g = X.createRadialGradient(r, r, 1, r, r, r); g.addColorStop(0, 'rgba(' + f + ',0.85)'); g.addColorStop(0.35, 'rgba(' + f + ',0.32)'); g.addColorStop(1, 'rgba(' + f + ',0)'); X.fillStyle = g; X.fillRect(0, 0, r * 2, r * 2); return c; });
const GLUT = document.createElement('canvas'); GLUT.width = 240; GLUT.height = 160;                      // alle Lichter erst auf ein halb so großes Blatt, dann in einem Zug aufs Bild
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); if (k.id !== 'ub_stadt' || !k.teile) return; const st = 0.08 + dunkel * 0.56, hb = hub(), Y = GLUT.getContext('2d'); Y.setTransform(1, 0, 0, 1, 0, 0); Y.globalAlpha = 1; Y.globalCompositeOperation = 'source-over'; Y.clearRect(0, 0, 240, 160); Y.globalCompositeOperation = 'lighter';
  for (const D of k.leuchten || (k.leuchten = k.teile.dinge.filter(o => o.glut && o.glut.length))) { const g = D.b.width === GG.b ? hb : 0; if (D.x > kx + 540 || D.x + D.b.width < kx - 60 || D.t > ky + 380 || D.t + D.b.height < ky - 60) continue; for (const [x, y, r] of D.glut) { const R = Math.min(36, Math.round(r / 3) * 6 + 6), X0 = Math.round((x - kx) / 2) - R, Y0 = Math.round((y - g - ky) / 2) - R; if (X0 > 240 || Y0 > 160 || X0 < -R * 2 || Y0 < -R * 2) continue; Y.globalAlpha = st * (0.9 + 0.1 * Math.sin(bildNr / 23 + x)); Y.drawImage(scheinBild(R, '255,186,84'), X0, Y0); } }
  Y.globalAlpha = 0.04 + dunkel * 0.24 + TAUCHEN.atem() * 0.14; Y.drawImage(scheinBild(75, '255,196,96'), Math.round((GMX - kx) / 2) - 115, Math.round((648 - ky) / 2) - 40, 230, 80);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(GLUT, 0, 0, 240, 160); ctx.restore();
}; }

// ===================================================================
// DIE KARTE
// ===================================================================
const hausBild = ([x0, y0, x1, y1, t, art, f, f2]) => stoff('ub_haus_' + [art, f, f2, x0, y0], () => { const w = (x1 - x0 + 1) * 32, h = (y1 - y0 + 1) * 32, rauf = 44, b = new Blatt(w + 20, h + rauf); HAUS[art](b, F[f], 10, w, h, 10 + (t - x0) * 32 + 16, x0 * 3 + y0, f2 && { streif: F[f2] }); b.rand(RAND); const c = b.bild(); c.L = b.L; return c; });
const hub = () => Math.round(TAUCHEN.atem() * 7);
UBMAL.karte.ub_stadt = {
  haus: false,
  wahl: { sand: SANDS, fels: P3('#1c1c5c', '#2a3078', '#3c4c94', '#5068a8', '#6c88bc', '#98aed0', '#c8d6e4'), dunst: [32, 52, 136], wuchs: ['rosa', 'lila', 'orange', 'tuerkis', 'gelb'], dicht: 0.7, polster: 0.56, tang: 0.08, rasen: P3('#1c3068', '#245070', '#2c7078', '#3c9480', '#68b888'), halm: P3('#143458', '#1c5868', '#2c8078', '#50ac84', '#90d09c', '#d4f0bc'), saat: 3, frei: [[20, 9, 13, 4], [21, 0, 7, 2], [36, 34, 6, 4]] },
  dinge(k, stell, L) {
    for (const H of k.haeuser) { if (H[5] === 'gross') continue; const b = hausBild(H), x = H[0] * 32 - 10, t = (H[3] + 1) * 32 - b.height + 4; L.push({ x, t, y: H[3] * 32 + 30, b, extra: true, glut: b.L.map(q => [x + q[0], t + q[1], q[2]]), s: [(H[0] + H[2] + 1) * 16, (H[3] + 1) * 32 - 1, (H[2] - H[0] + 1) * 16 + 2, 8] }); }
    const g = grosseGlocke(), gx = GMX - g.width / 2, gt = 20 * 32 - g.height + 3; for (const [b, x, t, G] of [[kette(), GMX - 20, gt - 322, []], [g, gx, gt, g.L]]) { const D = { x: Math.round(x), y: 19 * 32 + 30 + (b === g ? 0.1 : 0), b, extra: true, glut: G.map(q => [x + q[0], t + q[1], q[2]]) }; Object.defineProperty(D, 't', { enumerable: true, configurable: true, get: () => t - hub(), set() {} }); L.push(D); } L[L.length - 1].s = [GMX, 20 * 32 - 4, 140, 16];
    const st = (b, x, y, o) => { const D = stell(b, x, y, o), B = D.b; if (B.L) D.glut = B.L.map(q => [D.x + q[0], D.t + q[1], q[2]]); return D; }, K = UBMAL.koralle;
    for (const [x, y] of LATERNEN) st(laterne((x + y) % 4), x, y, { dy: 2, s: [x * 32 + 16, y * 32 + 28, 11, 4] });
    st(stand(0), 19.5, 22, { dy: 2 }); st(stand(1), 30.5, 21, { dy: 2 }); st(stand(2), 29.5, 24, { dy: 2 }); st(brunnen(), 22.5, 22, { dy: 6 }); st(bank(), 45, 10, { dy: 6, tief: -44 }); st(pfosten(), 12, 20, { dy: 0 }); st(post(), 4, 28, { dy: 4 }); st(post(), 43, 7, { dy: 4 }); st(stiefel(), 45, 21, { dy: 2 }); st(kiste(1), 35, 10); st(kiste(0), 15, 10);
    for (let i = 0; i < 3; i++) stell(beetglocke(), 9 + i, 31, { dy: -4, tief: 2 });
    for (const [w, n, x, y] of [[176, 0, 21.5, 5], [176, 2, 21.5, 6.9], [124, 0, 18.5, 16.4], [124, 2, 10.5, 24.2], [124, 0, 24.5, 28.6], [150, 3, 24.5, 30.8], [166, 0, 37.5, 21.4], [166, 3, 37.5, 24.4], [140, 0, 30, 14.6]]) { const b = leine(w, n), D = stell(b, x + w / 64 - 0.5, y, { dy: -76, tief: 60 }); D.glut = (b.L || []).map(q => [D.x + q[0], D.t + q[1], q[2]]); }
    stell(bruecke(110), 12.5, 22, { dy: -40, tief: 70 }); stell(bruecke(120), 20.6, 14, { dy: -30, tief: 80 });
for (const [a, f, n, x, y] of k.gewaechs.concat([['faecher', 'rosa', 5, 26, 0]])) if (a === 'tang') stell(UBMAL.weich(q => UBMAL.tang(n, f, q), x, y), x, y, { s: 9 }); else if (a === 'anemone') stell(UBMAL.weich(q => K(a, f, n, q), x, y), x, y, { dy: 2, s: 16 }); else stell(K(a, f, n), x, y, { dy: 2, s: [x * 32 + 16, y * 32 + 28, n > 3 ? 32 : 20, 7] });
    for (const [a, f, n, x, y, dy] of [['becher', 'orange', 4, 23.4, 11.9, -8], ['tisch', 'rosa', 4, 29.4, 11.9, -8], ['orgel', 'tuerkis', 5, 26.4, 10.9, 0]]) stell(K(a, f, n), x, y, { dy });
  },
  boden: pflaster,
  leben: strassenLeben,
};
const LATERNEN = [[22, 3], [22, 5], [26, 7], [10, 10], [19, 10], [33, 10], [40, 10], [13, 16], [18, 16], [8, 16], [9, 20], [4, 20], [19, 20], [33, 20], [42, 20], [24, 26], [28, 27], [38, 27], [14, 30], [41, 31], [36, 34], [10, 27]];
// ===================================================================
// LEUTE: Aussehen und Tageslauf. Höchstens vier sind draußen, und niemand verschwindet vor deinen Augen
// ===================================================================
Object.assign(LOOK, {
  ub_onno: { haar: '#ece6da', hemd: '#3c5c94', hose: '#5a4a5c', hut: '#e0a83c' }, ub_bente: { haar: '#e8843c', hemd: '#58c0b8', hose: '#3c4c94', lang: true }, ub_ebbo: { haar: '#4a3444', hemd: '#f4ead4', hose: '#a03c44', hut: '#f8f2e4' }, ub_tida: { haar: '#5c3c94', hemd: '#f49cac', hose: '#e8dcc8', lang: true },
  ub_kunigunde: { haar: '#c8bcd8', hemd: '#a03c68', hose: '#50388c', lang: true, hut: '#d89a2c' }, ub_silja: { haar: '#1c2c54', hemd: '#e8a43c', hose: '#26408c', lang: true }, ub_senta: { haar: '#f0f4f8', hemd: '#2c9298', hose: '#b0553e', lang: true }, ub_loreley: { haar: '#f0d070', hemd: '#c03e40', hose: '#f0e4d0', lang: true }, ub_krabbert: { haar: '#8c3c2c', hemd: '#e66e58', hose: '#5c3440', hut: '#7c3440' },
});
const uhr = () => { const h = (7 + (SP.zeit % 2400) / 100) % 24; return nacht() ? 3 : h >= 19 ? 2 : h >= 13 ? 1 : 0; }, F1 = (id) => SP.flags[id], stand2 = (q) => SP.flags['q_' + q] || 0;
// Vormittag, Nachmittag, Abend, Nacht: [x, y, Blick], null heißt zu Hause
const TAG = {
  ub_onno: [[44, 10, 0], [44, 10, 0], [44, 10, 0], null], ub_bente: [[24, 23, 0], [21, 24, 1], null, null], ub_ebbo: [[31, 24, 2], [31, 24, 2], [31, 24, 2], null], ub_tida: [[24, 6, 0], null, null, null],
  ub_kunigunde: [null, [9, 18, 0], null, null], ub_silja: [null, null, [27, 23, 0], [32, 19, 0]],
};
const DAHEIM = { ub_haus_a: 'ub_bente', ub_haus_b: 'ub_onno', ub_haus_c: 'ub_kunigunde' };
const platz = (id) => { const p = TAG[id][uhr()]; return p || id !== 'ub_onno' || stand2('ub_bank') !== 1 ? p : TAG.ub_onno[0]; };      // wer eine Aufgabe laufen hat, bleibt auch nachts sitzen
const setz = (f, p) => W.fig.push(Object.assign({}, f, { x: p[0], y: p[1], dir: p[2], px: p[0] * TS, py: p[1] * TS, t: 50 + zufall(160), geht: 0, schritt: 0 }));
// Seit die Mitte frei gehalten hat, wer sie braucht, sitzt dort jeden Tag jemand anders
const GAST = ['Tschilp', 'Paddel', 'Heuler', 'Glitsch', 'Watschel', 'Glubsch', 'Husch', 'Sandstern', 'Mümmel', 'Zwack'], tag = () => Math.floor(SP.zeit / 2400);
function gast() { const n = stand2('ub_bank') === 2 ? GAST[tag() % GAST.length] : F1('ub_bank_wer') ? WESEN[F1('ub_bank_wer')].name : null; return n && { id: 'ub_gast', x: 45, y: 10, dir: 0, wesen: n, text: [n + ' sitzt in der Mitte und lässt die Beine baumeln. Auch wenn es keine hat.'] }; }
function leute(k, sofort) {
  if (k.id !== 'ub_stadt') { const w = DAHEIM[k.id]; if (w && platz(w)) W.fig = W.fig.filter(f => f.id !== w); return; }
  const fern = (x, y) => sofort || Math.abs(x - W.s.x) > 9 || Math.abs(y - W.s.y) > 7; let neu = false;
  for (const f of k.figuren) { if (!TAG[f.id]) continue; const p = platz(f.id), da = W.fig.find(q => q.id === f.id); if (da && p && (da.ort || da.x + ',' + da.y) === p[0] + ',' + p[1]) { da.ort = p[0] + ',' + p[1]; continue; } if (!da && !p || da && !fern(da.x, da.y) || p && !fern(p[0], p[1])) continue; if (da) W.fig = W.fig.filter(q => q !== da); if (p && !(W.s.x === p[0] && W.s.y === p[1])) { setz(f, p); W.fig[W.fig.length - 1].ort = p[0] + ',' + p[1]; neu = true; } }
  { const g = gast(), da = W.fig.find(f => f.id === 'ub_gast'); if (g && (!da || da.wesen !== g.wesen) && (sofort || !da || fern(45, 10))) { W.fig = W.fig.filter(f => f !== da); setz(g, [45, 10, 0]); } }
  if (neu && !sofort) ruesteFiguren(); worte();
}
// Was sie sagen, wenn sich etwas getan hat. Der erste passende Satz gilt
const WORT = {
  ub_bente: [[() => F1('ub_zugabe'), ['Vom Schiff kommen jetzt andere Blasen. Runde. Vorher waren die alle ein bisschen eckig.', 'Die da heißt Theobald. Weil sie so langsam geht.']], [() => W.karte.innen, ['Pscht. Ich zähle, wer heute schon da war. Neunzehn Rüdigers.', 'Mama ist mit der Leiter unterwegs. Sie macht das Dunkel gemütlich.']]],
  ub_onno: [[() => stand2('ub_bank') === 2, () => ['Heute sitzt ' + GAST[tag() % GAST.length] + ' da. Gestern war es jemand anders. Morgen ist es wieder jemand anders.', 'Rechts ist jetzt noch frei. Aber das eilt nicht.']], [() => W.karte.innen, ['Nachts trage ich die Bank nicht herein. Ich habe es probiert. Sie passt nicht durch die Windung.', 'Setz dich. Der andere Stuhl ist besetzt. Der redet nur nicht viel.']]],
  ub_kunigunde: [[() => W.karte.innen, ['Oben wohnt ihr GETRENNT? Ihr hier, die Kreaturen da? Und wer weckt euch dann?', 'Alles in diesem Haus ist von oben. Ich habe es selbst beschriftet. Einer muss ja Bescheid wissen.']]],
  ub_ebbo: [[() => uhr() === 2, ['Der Rest vom Tag! Halber Preis, doppelte Gemütlichkeit!', 'Der Boden vom Topf ist das Beste. Den gebe ich nur an Leute, die fragen. Du hast nicht gefragt.']]],
  ub_silja: [[() => fl('k_ub_silja') && uhr() === 3, ['Alle an. Jetzt gehe ich noch einmal herum und schaue, ob auch jemand hinsieht.']]],
};
const worte = () => { for (const f of W.fig) { const q = (WORT[f.id] || []).find(e => e[0]()); if (q) { const t = typeof q[1] === 'function' ? q[1]() : q[1]; if (f.kampf && !fl('k_' + f.id)) continue; f.text = t; } } };
{ const alt = betreten; betreten = function (id, k) { alt(id, k); if (KARTEN[id] !== k || !/^(ub_stadt|ub_haus_[abc]|ub_glocke|ub_kram|rasthaus_ub)$/.test(id)) return; W.ubPost = null; k.leuchten = null; leute(k, true); if (MITTEN.drinnen) MITTEN.drinnen(id, k); ruesteFiguren(); worte(); }; }
{ const alt = weltSchritt; weltSchritt = function () { alt(); if (W && W.karte && W.karte.id === 'ub_stadt' && bildNr % 90 === 0 && !W.wechsel && !sperre && !UI.length) leute(W.karte, false); }; }

// ===================================================================
// DINGE ZUM ANFASSEN
// ===================================================================
// Häuser ohne Raum: man klopft. Reihenfolge wie in HAEUSER, nur die ohne Tür
const KLOPF = {
  '8,7': ['„Moment!“ Es rumpelt. „Moment!“ Es rumpelt noch einmal. „Komm morgen wieder, ich finde die Tür nicht.“'], '12,7': ['Du klopfst. Das ganze Haus macht Gong. Drinnen sagt jemand müde: „Ja. Das ist jedes Mal so.“'], '15,7': ['„Wer ist da?“ Du sagst es. „Wer ist da?“ Ach so. Das ist nur das Echo. Amphoren sind innen sehr höflich.'], '20,7': ['Hinter dem großen Glas winkt jemand. Du winkst zurück. Es ist ein Vorhang.'],
  '28,7': ['An der Tür hängt ein Zettel: „Bin kurz schwimmen. Seit neun Jahren. Licht bitte anlassen.“'], '31,7': ['„Vorsicht mit dem Klopfen!“, ruft es von drinnen. „Sonst kentert das Schiff wieder!“'], '36,7': ['„Zieht die Schuhe aus, wenn ihr reinkommt!“ Es kommt aber niemand rein. Es riecht nach Zimt.'], '39,7': ['Schritte. Sie laufen im Kreis nach unten, dann im Kreis nach oben. Dann sagt eine Stimme: „Zu spät, jetzt bin ich wieder im Bett.“'],
  '4,14': ['Durchs Schlüsselloch schaut ein Auge. Es zwinkert. Du zwinkerst. Es gewinnt.'], '11,15': ['„Kapitän schläft!“, ruft jemand. „Der Koch auch!“, ruft dieselbe Stimme, etwas tiefer.'], '35,16': ['Im Helm wohnt eine Familie mit sieben Kindern. Alle sieben sagen: „Wir sind nicht da.“ Nacheinander.'],
  '16,24': ['„Einen Augenblick, das Haus geht gerade zu.“ Es geht aber gar nicht zu. „Einen Augenblick noch.“'], '22,30': ['Auf der Fußmatte steht: „Flaschenpost bitte hier einwerfen.“ Darunter: „Nein, nicht ihr da oben. ALLE anderen.“'], '30,31': ['Es duftet nach Eintopf. Jemand singt dazu, und zwar beide Stimmen.'], '35,31': ['Ein Rettungsring hängt am Geländer. Darauf steht: „Nur ansehen.“'],
};
const fliegen = async (x, y) => {      // die Blasenpost trägt einen über die Dächer
  const s = W.s, k = W.karte, P = W.ubPost = { x: s.px * 2 + 16, y: s.py * 2 + 8 }, x0 = P.x, y0 = P.y, x1 = x * 32 + 16, y1 = y * 32 + 8, n = 210; s.dir = 0; for (const m of [48, 55, 60, 67]) { ton(m, 0.16, 'sine', 0.1); await pause(5); }
  for (let i = 1; i <= n; i++) { const t = i / n, e = weich(t), h = Math.sin(t * Math.PI) * 90; P.x = x0 + (x1 - x0) * e; P.y = y0 + (y1 - y0) * e - h; s.px = (P.x - 16) / 2; s.py = (P.y - 8) / 2; if (i % 34 === 0) ton(72 + (i / 34 | 0) * 2, 0.2, 'sine', 0.05); await pause(1); if (W.karte !== k) return; }
  Object.assign(s, { x, y, px: x * TS, py: y * TS, vx: x, vy: y }); Object.assign(W.partner, { x, y, px: s.px, py: s.py }); W.ubPost = null; ton(84, 0.08, 'square', 0.06); staub(x, y, 10, ['#ffffff', '#c8f0ff', '#8cdcec'], 1.1);
};
Object.assign(EREIGNIS, {
  async ubKlopf(x, y) { const t = KLOPF[x + ',' + y], k = W.ubKlopf = W.ubKlopf || {}; ton(43, 0.05, 'square', 0.12); await pause(9); ton(43, 0.05, 'square', 0.12); await pause(16); if (k[x + ',' + y]) return sag('Es ist noch jemand da. Man hört, wie er leise ist.'); k[x + ',' + y] = 1; for (const s of t) await sag(s); },
  async ubPost(x) { const runter = x > 20; if (!W.ubPostWar) { W.ubPostWar = 1; await sag('BLASENPOST. Für Briefe, Päckchen und kurz Entschlossene. „Beim Fliegen bitte nicht pieksen.“'); } if (!(await frage(runter ? 'Über die Dächer in den Westgarten?' : 'Über die Dächer hinauf zu den Steigblasen?'))) return; await fliegen(runter ? 5 : 44, runter ? 28 : 8); if (!fl('ub_post')) { SP.flags.ub_post = 1; await sag('Plopp. Du bist zugestellt.'); } },
  async ubStiefel() { await sag('Das Denkmal für den ersten Stiefel. Er kam an einem Dienstag herunter, und jemand ist gleich eingezogen.'); await sag('Unten steht: „Es war eng. Aber es war ein Anfang.“'); },
  async ubBrunnen() { ton(79, 0.2, 'sine', 0.06); await sag(['Ein Brunnen, aus dem Luft läuft. Kinder halten den Kopf hinein und sprechen dann ganz hoch.', 'Du hältst den Kopf hinein. „Hallo“, sagst du. Es klingt wie eine sehr kleine Tante.', 'Auf dem Grund liegen Knöpfe. Hier wirft man Knöpfe hinein, Münzen braucht man ja noch.'][(W.ubBr = (W.ubBr || 0) + 1) % 3]); },
  async ubPfosten() { await sag('Zwei Schilder. „Straße der Menschen“ und „Straße der Kreaturen“. Beide zeigen in die Mitte.'); await sag('Darunter klein: „Gebaut haben wir nur den Anfang. Dann war es in der Mitte schon so nett.“'); },
  async ubBankRechts() { if (stand2('ub_bank') === 1 && !F1('ub_bank_wer')) return EREIGNIS.ubBank(); if (!frei(46, 10) && stand2('ub_bank') === 2) return sag('Der rechte Platz. Onno sagt, der ist für später.'); return sag('Der rechte Platz ist frei. Das Kissen ist noch ganz rund.'); },
  async ubBank() {
    if (stand2('ub_bank') === 2 || F1('ub_bank_wer')) return sag('Der mittlere Platz ist besetzt. Endlich.'); if (stand2('ub_bank') !== 1) return sag('Der mittlere Platz. Auf dem Kissen steht: „Bitte.“');
    if (!SP.team.length) return sag('Die Mitte ist frei. Aber du hast gerade niemanden dabei.'); const L = SP.team.map(k => wesenName(k)); const i = await wahl(L.concat('Noch nicht'), { x: 142, y: 20, w: 92, zh: 13, merk: 'ubbank' }); if (i < 0 || i >= L.length) return;
    SP.flags.ub_bank_wer = SP.team[i].nr; leute(W.karte, true); ton(72, 0.2, 'triangle', 0.08); await sag(L[i] + ' klettert auf das Kissen, dreht sich einmal und sitzt. Als wäre es nie anders gewesen.'); await sag('Onno schaut geradeaus. Er schaut sehr angestrengt geradeaus.');
  },
});
{ const k = KARTEN.ub_stadt; for (const H of k.haeuser) { const p = H[4] + ',' + H[3]; if (KLOPF[p]) k.taten[p] = 'ubKlopf'; } }
{ const alt = figurBei; figurBei = function (x, y) { const f = alt(x, y); return f && f.id === 'ub_gast' && stand2('ub_bank') === 1 ? null : f; }; }      // solange Onno wartet, spricht man mit ihm und nicht mit dem Gast

// ===================================================================
// AUFGABEN
// ===================================================================
// Heimklang: vier Klänge, vier Leute oben. [Muschel, Karte, Figur, was sie sagen]
const HEIM = [
  [2, 'wurzelheim', 'd:Schuster vor der Werkstatt', 'die Ladenklingel', ['Die Klingel! Das war der Laden von meinem Großvater. Drei Mal bimmeln hieß: Kundschaft. Vier Mal: Katze.', 'Ich hänge sie mir über die Tür. Falls die linken Schuhe wiederkommen, höre ich es.']],
  [5, 'stelzenried', 'g:stelzenried3', 'den Regen', ['Das ist UNSER Blechdach! Das alte, bevor das Haus umgezogen ist.', 'Dabei bin ich immer eingeschlafen. Lass es noch einmal regnen. Nur ganz kurz.']],
  [3, 'pilzgarten', 'g:pilzgartenδ', 'den Pfiff', ['So habe ich nach Funsel gepfiffen. Mein Hund. Der kam immer, bevor der Pfiff zu Ende war.', 'Hör mal. Da! Man hört ihn schon laufen.']],
  [9, 'fundhafen', 'g:fundhafenθ', 'den Topfdeckel', ['Oma! Das ist Omas Topfdeckel! So hat sie gerufen, wenn das Essen fertig war.', 'Ich gehe jetzt nach Hause. Nur falls doch.']],
];
const heimZahl = () => HEIM.filter((_, i) => F1('ub_heim' + i)).length, heimOffen = () => HEIM.filter((_, i) => !F1('ub_heim' + i));
{ const alt = istGeber; istGeber = function (ort, id) { return alt(ort, id) || stand2('ub_heim') === 1 && HEIM.some((q, i) => q[1] === ort && q[2] === id && !F1('ub_heim' + i)); }; }      // wer auf seinen Klang wartet, ist zu Hause
const HEIM_WO = { wurzelheim: 'dem Schuster in Wurzelheim', stelzenried: 'der Netzfrau in Stelzenried', pilzgarten: 'Docht im Pilzgarten', fundhafen: 'dem Netzkind in Fundhafen' }, HEIM_WAS = ['Ladenklingel', 'Regen', 'Pfiff', 'Topfdeckel'];
const LACH = [
  ['Was erzählst du ihm?', ['Es war einmal ein Ziegelstein.', 'Ein Huhn geht in einen Laden.', 'Rate, wer die Suppe war.'], 0, 'Prustel hört zu. Es gähnt. Ein Eimer sinkt zurück auf den Boden.'],
  ['Und dann?', ['Da kam eine Gurke vorbei.', 'Der Stein lag da. Lange.', 'Er rief: „Kuckuck!“'], 1, 'Prustel macht die Augen halb zu. Der Laden setzt mit einer Ecke auf.'],
  ['Und wie geht es aus?', ['Es war gar kein Stein.', 'Alle fielen in den Teich.', 'Er lag da immer noch.'], 2, 'Prustel schläft im Sitzen ein. Rums. Der Laden steht.'],
];
AUFGABEN.push(
  { id: 'ub_heim', name: 'Heimklang', geber: ['ub_glocke', 'ub_senta'], ab: () => fl('ub_senta'), ort: () => (heimOffen()[0] || [0, 'ub_glocke'])[1],
    start: ['Manche Klänge sinken nicht, weil sie jemand vergessen hat. Sie haben sich nur verlaufen.', 'Vier kenne ich. Sie zappeln jede Nacht an der Decke. Bringst du sie hinauf, zu Leuten, die sie wiedererkennen? Hier, vier kleine Schneckenhäuser. Gut zuhalten.'],
    text: () => { const L = heimOffen(); return L.length ? 'Bring die Klänge nach oben: ' + L.map(q => HEIM_WAS[HEIM.indexOf(q)] + ' zu ' + HEIM_WO[q[1]]).join(', ') + '.' : 'Alle vier Klänge sind zu Hause. Sag es Senta unter der Großen Glocke.'; }, fertig: () => heimZahl() === 4,
    ende: ['Ich habe es gehört. Oben hat jemand mitgesummt, gleich vier Mal.', 'Jetzt ist an der Decke Platz. Der wird nicht lange leer bleiben. Das ist gut so.'], geld: 3200, lohn: [['goldsiegel', 3]], danach: () => senta() },
  { id: 'ub_lach', name: 'Zu viel Luft', geber: ['ub_kram', 'ub_krabbert'], ab: () => true,
    start: ['Merkst du es? Der Boden. Er ist weg. Eine Handbreit!', 'Mein Prustel dahinten hat einen Witz gehört. Wenn es lacht, bläst es sich auf, und dann fliegt mir der ganze Laden davon. Erzähl ihm etwas Langweiliges. Etwas SEHR Langweiliges.'],
    text: () => F1('ub_lach_ok') ? 'Prustel schläft. Sag Krabbert im Kramladen Bescheid.' : 'Prustel darf nicht lachen. Erzähl ihm hinten im Kramladen die langweiligste Geschichte, die dir einfällt.', fertig: () => fl('ub_lach_ok'),
    ende: ['Rums! Das schönste Geräusch der Welt. Boden!', 'Ein Ziegelstein, sagst du? Der einfach daliegt? Das muss ich mir merken. Das ist ja fürchterlich.'], geld: 1800, lohn: [['heiltee', 3], ['weckwurz', 1]], danach: ['Alles steht wieder auf dem Boden. Ich gehe trotzdem seitwärts. Aus Gewohnheit, und weil es sonst nicht geht.', 'Greif zu. Aber langsam und ohne Pointe.'] },
  { id: 'ub_bank', name: 'Freier Platz', geber: ['ub_stadt', 'ub_onno'], ab: () => true,
    start: ['Links sitze ich. Rechts sitzt keiner. Und die Mitte halte ich frei. Seit Jahren.', 'Fragt mich nur keiner, für wen. Weißt du, ich weiß es auch nicht. Für irgendwen eben. Bringst du mir irgendwen?'],
    text: () => F1('ub_bank_wer') ? 'In der Mitte sitzt jetzt jemand. Sprich mit Onno auf der Bank in Mittendrin.' : 'Setz eine Kreatur auf den mittleren Platz der Bank in Mittendrin. Irgendeine.', fertig: () => !!F1('ub_bank_wer'),
    ende: () => ['...', 'Ja. Genau so habe ich mir das vorgestellt. Nur ohne den Ellbogen.', 'Nimm ' + (F1('ub_bank_wer') ? WESEN[F1('ub_bank_wer')].name : 'es') + ' ruhig wieder mit. Jetzt wissen die anderen ja, dass man sich hinsetzen darf.'], geld: 1500, lohn: [['klartee', 2], ['goldsiegel', 1]], danach: () => ['Heute sitzt ' + GAST[tag() % GAST.length] + ' da. Gestern war es jemand anders. Morgen ist es wieder jemand anders.', 'Rechts ist jetzt noch frei. Aber das eilt nicht.'] },
);
{ const q = AUFGABEN.find(a => a.id === 'ub_bank'), ende = q.ende; Object.defineProperty(q, 'ende', { get: ende, enumerable: true }); }
// Oben erkennt jemand seinen Klang wieder. Das kommt vor allem, was die Leute sonst zu sagen haben
{ const alt = ansprechen; ansprechen = function () {
  const k = W && W.karte; if (k && stand2('ub_heim') === 1) { const f = figurBei(W.s.x + DX[W.s.dir], W.s.y + DY[W.s.dir]), i = f ? HEIM.findIndex(q => q[1] === k.id && q[2] === f.id) : -1; if (i >= 0 && !F1('ub_heim' + i)) return void ereignis(async () => {
    const wer = (KARTEN[k.id].figuren.find(q => q.id === f.id) || f).name || f.name; await sag('Du machst das Schneckenhaus auf und lässt ' + HEIM[i][3] + ' heraus.'); for (const t of [[76, 76, 79], [84, 81, 86, 79, 84], [72, 79, 84, 79], [60, 67, 60, 67]][i]) { ton(t, 0.24, i === 1 ? 'sine' : 'triangle', 0.1); await pause(i === 1 ? 5 : 9); }
    await rede(HEIM[i][4], wer); SP.flags['ub_heim' + i] = 1; const n = heimZahl(); await sag(n < 4 ? 'Ein Klang ist zu Hause. Noch ' + ['', 'einer', 'zwei', 'drei'][4 - n] + '.' : 'Alle vier Klänge sind zu Hause. Senta wird es schon gehört haben.');
  }); } return alt();
}; }
Object.assign(EREIGNIS, {
  async ubPrustel() {
    if (stand2('ub_lach') === 2 || F1('ub_lach_ok')) return sag(F1('q_ub_lach') === 2 ? 'Prustel schläft halb. Ein Mundwinkel zuckt noch. Bloß nichts sagen.' : 'Prustel schläft. Leise zu Krabbert gehen, sehr leise.'); if (stand2('ub_lach') !== 1) return sag('Prustel hat ganz dicke Backen und sagt nichts. Es sagt sehr auffällig nichts.');
    await sag('Prustel hält sich mit beiden Flossen den Mund zu. Der Boden wackelt.');
    for (const [fr, A, gut, satz] of LACH) { await sag(fr); const i = await wahl(A, { x: 62, y: 60, w: 172, zh: 15, merk: 'ublach' }); if (i < 0) return sag('Du lässt es lieber. Prustel atmet vorsichtig aus.'); if (i !== gut) { W.ubLach = 90; for (const t of [72, 76, 79, 84, 88]) { ton(t, 0.07, 'square', 0.07); await pause(4); } await sag('PRRRUST! Prustel wird kugelrund, der Laden macht einen Satz nach oben, und drei Dosen rollen nach links.'); return sag('Das war viel zu lustig. Noch einmal von vorn, und bitte öder.'); } ton(50 - gut * 2, 0.3, 'sine', 0.1); await sag(satz); }
    SP.flags.ub_lach_ok = 1;
  },
  async ubPerle() {
    const n = tag(); if (F1('ub_perle_tag') === n + 1) return sag('Das Kissen ist leer. „Morgen wieder“, steht auf einem Schild. Darunter: „Eine am Tag. Sonst werden sie gewöhnlich.“'); await sag('Auf einem Samtkissen liegt eine Flutperle. Der Preis ist sehr klein geschrieben: 3000 Marken.');
    if (!(await frage('Die Flutperle für 3000 Marken kaufen?'))) return; if (SP.geld < 3000) return rede('Schauen kostet nichts. Kaufen kostet dreitausend.', 'Krabbert'); SP.geld -= 3000; gib('flutperle', 1); SP.flags.ub_perle_tag = n + 1; ton(84, 0.2, 'square', 0.05); await rede('Eine gute Wahl. Es war auch die einzige.', 'Krabbert');
  },
  async ubSenta() {
    const erst = !fl('ub_senta'); for (const t of senta()) await rede(t, 'Senta'); if (erst) { SP.flags.ub_senta = 1; ton(60, 0.6, 'sine', 0.1); await pause(20); ton(67, 0.8, 'sine', 0.08); await sag('Über euch hebt sich die Glocke eine Handbreit. Senta hält die Luft an, bis sie wieder steht. Dann lächelt sie.'); ruesteFiguren(); }
  },
});
function senta() {
  if (!fl('ub_senta')) return ['Komm herein, hier ist Luft. Das ist die Atemstube. Alles, was in der Stadt atmet, atmet von hier.', 'Du hast die Muscheln gehört, nicht? Alles, was einer summt und dann vergisst, wird schwer und sinkt.', 'Hier unten kommt es an. Meistens nachts. Man gewöhnt sich ans Klirren.', 'Und wir passen auf, dass es weiterklingt. Einer muss ja mitsummen.', 'Wenn du weiterwillst: Marianne in der Glockenhalle hat ein Zeichen für dich. Und auf dem Schiff Kopfüber hört seit hundert Jahren ein Lied nicht auf.'];
  if (fl('ub_fertig')) return ['Du warst ganz unten bei der Alten. Mitgenommen oder dagelassen, beides ist richtig. Ich summe es ab und zu mit.', fl('ende') ? 'Oben ist es auch wieder besser geworden, sagt das Klirren. Es klirrt weniger.' : 'Und wir passen weiter auf, dass es klingt.'];
  if (fl('ende')) return ['Oben ist es auch wieder besser geworden, sagt das Klirren. Es klirrt weniger.', 'Alles, was einer summt und dann vergisst, wird schwer und sinkt. Aber manches holt sich einer wieder ab.'];
  return ['Lange kam keine Luft mehr von unten. Da haben wir geflüstert, um zu sparen.', 'Jetzt atmet er wieder, und keiner hier kann noch leise sein.'];
}
HAUSGRUSS.rasthaus_ub = 'Willkommen Zur Luft. Betten, Suppe, Atem, alles da. Früher saß ich auf einem Felsen. Hier sind die Arbeitszeiten besser.';

// Werkstücke, die auch die gemalte Fassung der Stadt braucht (js/08t_stadt.js)
MITTEN.werk = { PFLASTER, BEETE, LATERNEN, stein(x, y, g, A) { A[0] = stein(x, y, g); A[1] = STEIN; A[2] = FUGE; }, leine, bruecke, krebs, pfosten, post, beetglocke, blase, grosseBlase, scheinBild, hub };
Object.assign(MITTEN, { HAUS, F, laterne, stand, ton, dreh, kurve, auge, armlampe, polster, blatt, lauf, RAND, stand2, F1, grosseGlocke, kette, hausBild, HEIM, KLOPF, TAG, platz, leute, uhr });
}
