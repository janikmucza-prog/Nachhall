'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, die Glockenhalle: Bild, Regeln, Marianne und das Perlzeichen. Karte und Lageplan (GLOCKEN): js/05m_halle_glocken.js
//
// Die Halle ist wie eine Auster gewachsen: außen Perlmutt mit Jahresringen, innen ein Boden aus Schallwellen. Man hat hier keine eigene Blase.
// Luft gibt es nur am Haken und unter Glocken, in die gerade Blasen steigen. Stand des Rätsels: W.hg = { T: Stellungen, luft, halt: letzter Atemplatz }.
// Er wird nicht gespeichert, wer neu hereinkommt oder lädt, fängt am Haken an. Für immer offen ist nur das Gitter (tor_halle_glocken)
// Bauteile: bodenBild (ein Stück, einmal gemalt), Glocken hinten und vorn, Muscheln, Lichtröhren, Atemkranz. Alles Bewegte kommt je Bild dazu
// ===================================================================
{
const G = GLOCKEN, ID = G.id, MZ = window.AR_PRUEFUNG.MALZEUG, { Blatt, P3 } = MZ, U = UBMAL, hier = () => !!W && W.karte && W.karte.id === ID, offen = () => fl('tor_' + ID);
const klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = (t) => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); }, leinen = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
KARTEN[ID].eigenlicht = true;                        // Blau und Lichtnetz macht der Raum selbst: Das Blau steckt schon im Bild vom Boden, das spart jedes Mal zwei Züge über den ganzen Schirm

// ===================================================================
// FARBEN
// ===================================================================
const WELLE = P3('#0c2a4c', '#113c62', '#175278', '#216c8e', '#3288a0', '#54a8b0', '#8accc4', '#c8ece0'), MUTT = P3('#4a3c74', '#74609c', '#a486bc', '#cca8cc', '#e6c8d8', '#f6e2e4', '#fff6ee', '#ffffff'), MINZ = P3('#38507c', '#5880a0', '#84acb8', '#acd0cc', '#cce6dc', '#e4f6ec', '#f8fff8', '#ffffff'), ROSE = P3('#6c3c6c', '#a06490', '#cc8cac', '#e8b0c0', '#f8d0d0', '#ffe8e0', '#fffaf2', '#ffffff');
const GOLD = P3('#4c2c1c', '#7c4a1c', '#b4782a', '#e0a83c', '#f8d468', '#fff2b0', '#fffdec'), SEE = P3('#071232', '#0b1c48', '#10295e', '#163a78', '#1f5090', '#2f6ca8');
// Jede Glocke hat ihre eigene Farbe, und die Röhren zu ihr leuchten genauso
const FARBE = {
  B: P3('#1c3c3c', '#2c6460', '#48948a', '#78c0ac', '#b4e4cc', '#eafff0'), C: P3('#6c1c44', '#a83c64', '#dc6c8c', '#f89cac', '#ffcccc', '#fff2ea'), D: P3('#1c2060', '#303c94', '#4c64c8', '#7898ec', '#b4ccfc', '#eef6ff'), F: P3('#6c2c18', '#a84c20', '#e07c34', '#fcb058', '#ffdc90', '#fff8d4'), E: GOLD,
};
const LICHT = { B: '#9cf0d4', C: '#ff9cb8', D: '#86acff', F: '#ffb45c', E: '#ffe48c', 2: '#e8a4ff', 4: '#8cf0ec' };

// ===================================================================
// DER BODEN IN EINEM STÜCK: Perlmutt mit Jahresringen, davor geriffelte Muschelwand, unten Wellen wie Dachschuppen, draußen das tiefe Wasser
// ===================================================================
const WAND = 36, KRANZ = [['B', 46], ['C', 54], ['D', 54], ['F', 46], ['E', 58]].map(([n, r]) => ({ n, x: G.glocken[n][0] * 32 + 16, y: G.glocken[n][1] * 32 + 18, r, P: U.leiter(FARBE[n]) }));
KRANZ.push({ n: 'A', x: G.haken[0] * 32 + 16, y: G.haken[1] * 32 + 18, r: 34, P: U.leiter(MINZ) }, { n: 'M', x: 11 * 32 + 16, y: 3 * 32 + 14, r: 92, P: U.leiter(ROSE) });
const SCHIMMER = [];                                 // Wellen, über die ein Schimmer laufen darf, linke obere Ecke
function bodenBild() {
  const k = KARTEN[ID], w = k.w * 32, h = k.h * 32, F = U.abstand(k, c => c === '|', 1), K70 = U.korn(64, 1), K30 = U.korn(32, 2), K9 = U.korn(8, 3), K4 = U.korn(4, 4), wl = U.leiter(WELLE), sd = U.leiter(U.SAND), see = U.leiter(SEE), gd = U.leiter(GOLD), L = [MUTT, MINZ, ROSE].map(P => U.leiter(P)), wob = (x, y) => K30[(y & 255) << 8 | x & 255] * 6 + 4, D = new Float32Array(w * h), S = new Int16Array(w * h);
  for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) { const i = y * w + x; D[i] = U.lies(F, x, y) + wob(x, y); S[i] = D[i] <= 0 ? 0 : y + 1 < h ? S[i + w] + 1 : 999; }      // S: wie viele Punkte tiefer der Boden anfängt
  const wand = (x, y) => x < 0 || y < 0 ? 1 : D[y * w + x];
  const perlmutt = (v, q, x, y, s) => L[q < -0.3 ? 1 : q > 0.42 ? 2 : 0](v, x, y, s);
  return U.ganz(w, h, (x, y) => {
    const o = (y & 255) << 8 | x & 255, d = D[y * w + x];
    if (d > 0) {
      const s = S[y * w + x]; if (s <= WAND) {                                  // die Wand von vorn: gerippt wie eine Kammmuschel, oben ein dicker Rand, darunter eine Reihe kleiner goldener Perlen
        const t = s / WAND, r = Math.cos(x / 9 * Math.PI + K70[o] * 1.6); if (t > 0.86) return L[0](0.93 - (t < 0.9 ? 0.2 : 0), x, y, 0.4);
        if (t > 0.66 && t < 0.82) { const a = ((x % 12) + 12) % 12 - 5.5, b = (t - 0.74) * WAND, q = a * a + b * b; if (q < 9.5) return gd(0.78 - (a + b) * 0.09, x, y, 0.4); return L[0](0.2, x, y, 0.4); }
        return perlmutt(0.22 + t * 0.34 + r * 0.13 - (t < 0.12 ? 0.16 : 0) + K9[o] * 0.1, Math.sin(x / 47 + 1) * 0.6 + K70[o], x, y);
      }
      const e = y + WAND < h ? Math.max(D[(y + WAND) * w + x], 0) : 99, m = Math.min(d, e * 1.2), g = 46 + K70[o] * 16;
      if (m > g) { const q = m - g; if (q < 2.4) return SEE[0]; if (q < 6) return see(0.5 - q * 0.06, x, y); return see(0.42 + K70[o] * 0.4 + K30[o] * 0.14 - Math.min(0.3, q / 160), x, y, 1.1); }
      const z = m + K70[o] * 22 + K30[o] * 5, ring = Math.sin(z / 2.5), q = Math.sin(z / 9 + K70[((y + 80) & 255) << 8 | x] * 5);
      return perlmutt(m < 3.4 ? 0.97 : m < 6.4 ? 0.36 : 0.6 + ring * 0.09 + (m < 12 ? 0.08 : 0) - Math.max(0, m - 30) * 0.018 + K9[o] * 0.08, q, x, y, 0.8);
    }
    // ein Atemkranz im Boden, wo eine Glocke hängt
    let v = 0; for (const c of KRANZ) {
      const a = (x + 0.5 - c.x) / c.r, b = (y + 0.5 - c.y) / (c.r * 0.78), q = a * a + b * b; if (q >= 1) continue; const s = Math.sqrt(q), wi = Math.atan2(b, a), n = c.n === 'M' ? 24 : c.n === 'E' ? 16 : 12, sch = wand(x - 5, y - 13) > 0 ? -0.2 : 0;
      if (s > 0.95) return gd(0.62 - b * 0.2 + sch, x, y); if (s > 0.9) return L[0](0.24, x, y);
      if (s > 0.56) { const f = Math.abs(((wi / 6.2832 * n) % 1 + 1) % 1 - 0.5) * 2, bl = (s - 0.56) / 0.34, rand = f - Math.sqrt(Math.max(0, 1 - bl * bl)); return Math.abs(rand) < 0.1 ? L[0](0.9 + sch, x, y, 0.4) : rand < 0 ? c.P(0.72 - bl * 0.34 + sch + K9[o] * 0.12, x, y) : c.P(0.2 + sch, x, y); }
      if (s > 0.51) return gd(0.7 - b * 0.2 + sch, x, y); if (s > 0.46) return L[0](0.3, x, y); const f = Math.cos(s * c.r / 2.6); return perlmutt(0.66 + f * 0.1 - s * 0.2 + sch + K9[o] * 0.08, Math.sin(wi * 2 + s * 4), x, y);
    }
    // Wellen: Bögen in Reihen, jede Reihe liegt vor der vorigen
    const R = 13, hh = 8, y0 = Math.floor(y / hh) + 2; let j = y0, a = 0, b = 0, s = 99; for (; j > y0 - 5; j--) { const vx = (j & 1) * R; a = ((x - vx) % (2 * R) + 2 * R) % (2 * R) - R + 0.5; b = y - j * hh; s = Math.hypot(a, b); if (s < R && b <= 0) break; }
    const nr = Math.floor((x - (j & 1) * R) / (2 * R)), z = hashI(nr, j, 71); v = 0.4 + (z - 0.5) * 0.16 + K70[o] * 0.34 + (s > R - 1.6 ? -0.26 : s > R - 3.2 ? 0.2 : (s | 0) % 4 === 1 ? 0.12 : 0); let f = null; if (z > 0.965 && s < R - 1.6) f = 1;
    if (d > -11) v -= 0.24 * (1 + d / 11); const sch = wand(x - 6, y - 15); if (sch > 0) v -= 0.2 * Math.min(1, sch / 6);
    const sand = K70[((y + 40) & 255) << 8 | (x + 90) & 255] * 1.5 + K30[o] * 0.5 + (d + 22) / 40; if (sand > 0.42 && y > 190) return sd(0.42 + (sand - 0.42) * 0.24 + K4[o] * 0.12 + (Math.sin((y + K30[o] * 20) / 3) > 0.5 ? 0.07 : 0) - (sch > 0 ? 0.16 : 0) - (sand < 0.47 ? 0.12 : 0), x, y); if (sand > 0.34 && y > 190) v -= 0.1;
    if (z < 0.22 && Math.abs(a) < 0.6 && b === -9 && d < -15) SCHIMMER.push([x - 13, j * hh - 13]); if (f) return gd(v + 0.24, x, y); return wl(v, x, y);
  });
}

// ===================================================================
// GLOCKEN. Jede hat eine vordere Hälfte, die über den Köpfen hängt, und eine hintere mit dem Inneren. Voller Luft steigen sie ein wenig, leer hängen sie tief
// r(t) Umriss von der Krone (0) bis zum Rand (1), b breit, h hoch, ry Schräge der Öffnung, rand Zacken am Saum
// ===================================================================
const BAU = {
  B: { b: 58, h: 52, ry: 9, r: (t) => 0.62 + 0.38 * t ** 3 },
  C: { b: 74, h: 60, ry: 11, r: (t) => 0.86 + 0.14 * Math.sin(t * 5.2 - 0.6), rand: 7 },
  D: { b: 70, h: 78, ry: 10, r: (t) => 0.5 + 0.12 * t + 0.38 * t ** 5 },
  F: { b: 78, h: 56, ry: 11, r: (t) => 0.4 + 0.6 * t ** 1.5, rand: 9 },
  E: { b: 172, h: 150, ry: 24, r: (t) => 0.56 + 0.1 * t + 0.34 * t ** 4 },
};
const halb = (n, t) => { const q = BAU[n], k = n === 'E' ? 0.2 : 0.28; return q.b / 2 * q.r(t) * (t < k ? Math.sqrt(Math.max(0, 1 - (1 - t / k) ** 2)) : 1); };
const vorn = (n) => stoff('hg_vorn' + n, () => {
  const q = BAU[n], g = n === 'E', kr = g ? 26 : 13, W2 = q.b + 10, H2 = kr + q.h + q.ry + 8, b = new Blatt(W2, H2), m = W2 / 2, P = FARBE[n];
  // Krone: ein Ring, an dem die Kette hängt
  b.form(m - kr * 0.6, 0, m + kr * 0.6, kr + 4, (x, y) => { const a = (x + 0.5 - m) / (kr * 0.5), c = (y + 0.5 - kr * 0.55) / (kr * 0.52), d = Math.hypot(a, c); return d > 1 || d < 0.5 ? null : tonVon(GOLD, 0.78 - a * 0.2 - c * 0.24, x, y, 0.4); });
  b.form(0, kr, W2, H2, (x, y) => {
    const X = x + 0.5 - m, Y = y - kr; let t = Y / q.h; const h1 = halb(n, klemm(t, 0, 1)); let a = X / Math.max(1, t < 1 ? h1 : q.b / 2); if (Math.abs(a) > 1) return null; const bogen = Math.sqrt(1 - a * a) * q.ry, saum = q.rand ? Math.abs(Math.sin(Math.asin(a) * q.rand / 2 * 1.4)) * 4 - 3 : 0; if (Y > q.h + bogen + saum) return null;
    t = (Y - bogen * klemm(t, 0, 1)) / q.h; const licht = 0.6 - a * 0.26 - Math.max(0, Math.abs(a) - 0.8) * 0.9 - Math.max(0, 0.16 - t) * 0.4 + (Math.abs(a + 0.46) < 0.07 ? 0.24 : 0), u = Math.asin(a) / Math.PI + 0.5, gold = (v) => tonVon(GOLD, v + licht - 0.4, x, y, 0.4), haut = (v) => tonVon(P, v + licht - 0.1, x, y, 0.6);
    if (t > 1 - 5 / q.h) return g ? haut(0.34) : gold(0.62); if (t > 1 - 7 / q.h) return tonVon(P, 0.08, x, y, 0.3);
    if (n === 'B') return (t > 0.3 && t < 0.38) ? gold(0.4) : t < 0.3 && ((u * 14 | 0) & 1) ? haut(-0.12) : haut(rausch2(x, y * 2, 12, 5) > 0.62 ? 0.16 : 0);
    if (n === 'C') { const f = (u * 9) % 1 - 0.5, z = (t - 0.62) / 0.24; return Math.abs(f) < 0.05 ? haut(-0.24) : f * f * 4 + z * z < 0.3 ? tonVon(P, 0.97, x, y, 0.3) : (t > 0.24 && t < 0.31) ? gold(0.5) : haut(-f * 0.24); }
    if (n === 'D') { const i = Math.floor(u * 9), j = Math.floor(t * 8), s = hashI(i, j, 5), fx = u * 9 - i - 0.5, fy = t * 8 - j - 0.5; if (t < 0.7 && s > 0.5 && Math.abs(fx * fy) < 0.014 && Math.abs(fx) + Math.abs(fy) < 0.34) return [255, 240, 176]; return (t > 0.72 && t < 0.77) || (t > 0.82 && t < 0.85) ? gold(0.5) : haut(-0.04); }
    if (n === 'F') { const z = t * 5 + Math.sin(u * 28) * 0.28, i = Math.floor(z); return z - i < 0.14 ? tonVon(P, 0.95, x, y, 0.3) : haut(i & 1 ? 0.1 : -0.12); }
    // die Große: Perlenreihen, ein Wellenband, und zwei runde Backen, links und rechts
    if ((t > 0.2 && t < 0.235) || (t > 0.86 && t < 0.89)) return haut(-0.34); if ((t > 0.235 && t < 0.3) || (t > 0.8 && t < 0.86)) { const f = ((u * 34) % 1 - 0.5) * 2, z = t < 0.5 ? (t - 0.267) / 0.033 : (t - 0.83) / 0.03; return f * f + z * z < 0.8 ? tonVon(MUTT, 0.92 - f * 0.12 - z * 0.14, x, y, 0.3) : haut(-0.4); }
    for (const s of [0, 1]) { const z = Math.hypot((X - (s ? 34 : -34)) / 25, (Y - bogen * t - 82) / 26); if (z < 1.18) return z < 1 ? z > 0.86 ? haut(-0.44) : tonVon(SEE, 0.5 - z * 0.3 + (Math.hypot((X - (s ? 34 : -34)) + 8, Y - bogen * t - 72) < 5 ? 0.5 : 0), x, y, 0.6) : tonVon(MUTT, 0.8 - (X - (s ? 34 : -34)) * 0.006 - (Y - 90) * 0.005, x, y, 0.4); }
    if (t > 0.34 && t < 0.78) { const w = Math.sin(u * 62 + Math.sin(t * 30) * 1.2); return haut(Math.abs(Math.sin(t * 24 + Math.sin(u * 22) * 1.1)) < 0.2 ? 0.2 : w * 0.03); } return haut(0);
  });
  b.rand(P[0].map((c, i) => Math.round(c * 0.5 + [10, 10, 34][i] * 0.5))); return b.bild();
});
// Das Innere: leer dunkles Wasser, voll helle Luft mit einer Haut aus Wasser darunter
const innen = (n, auf) => stoff('hg_innen' + n + auf, () => { const q = BAU[n], rx = q.b / 2 - 1, b = new Blatt(q.b + 4, q.ry * 2 + 6), P = auf ? P3('#c89c5c', '#ecc880', '#fce8ac', '#fffbe0', '#ffffff') : SEE, X = q.b / 2 + 2, Y = q.ry + 3; b.form(0, 0, b.w, b.h, (x, y) => { const a = (x + 0.5 - X) / rx, c = (y + 0.5 - Y) / q.ry, d = a * a + c * c; return d > 1 ? null : d > 0.86 ? tonVon(FARBE[n], c < 0 ? 0.3 : 0.7, x, y, 0.4) : tonVon(P, 0.28 + (c + 1) * 0.3 + (auf ? 0.1 : -0.2), x, y); }); return b.bild(); });
const kegel = (n) => stoff('hg_kegel' + n, () => { const q = BAU[n], w = q.b + 20, h = n === 'E' ? 78 : 58, c = leinen(w, h), X = c.getContext('2d'), F = n === 'E' ? [255, 232, 160] : FARBE[n][4]; for (let y = 0; y < h; y++) { const r = q.b / 2 - 4 + y / h * 8, a = 0.4 * (1 - y / h * 0.55); for (let x = 0; x < w; x += 2) { const d = Math.abs(x + 1 - w / 2) / r; if (d < 1 && y < h - 14 + 14 * Math.sqrt(1 - d * d)) { X.fillStyle = 'rgba(' + F + ',' + (a * (1 - d * d * 0.6)).toFixed(3) + ')'; X.fillRect(x, y, 2, 1); } } } return c; });
const schein = (r, f) => stoff('hg_schein' + r + f, () => { const c = leinen(r * 2, r * 2), X = c.getContext('2d'), g = X.createRadialGradient(r, r, 1, r, r, r); g.addColorStop(0, 'rgba(' + f + ',0.6)'); g.addColorStop(0.4, 'rgba(' + f + ',0.22)'); g.addColorStop(1, 'rgba(' + f + ',0)'); X.fillStyle = g; X.fillRect(0, 0, r * 2, r * 2); return c; });
// Die vordere Hälfte mit Leuchten: links und rechts bei der Großen einzeln
const backe = (s) => stoff('hg_backe' + s, () => { const b = new Blatt(60, 64), P = P3('#e88c3c', '#fcbc58', '#ffe07c', '#fff6c0', '#ffffff'); b.form(0, 0, 60, 64, (x, y) => { const a = (x + 0.5 - 30) / 21.5, c = (y + 0.5 - 32) / 22.5, d = Math.hypot(a, c); return d > 1 ? null : tonVon(P, 1.02 - d * 0.7, x, y, 0.8); }); b.glanz(22, 22, 3); return b.bild(); });

// ===================================================================
// STRUDELMUSCHELN: ein Schneckenhaus auf einem Stein. Die Tülle zeigt, wohin es bläst, zu ist ein goldener Deckel davor
// ===================================================================
const strudel = (nr, st) => stoff('hg_strudel' + nr + st, () => {
  const b = new Blatt(70, 74), M = G.muscheln[nr], P = [P3('#4c2454', '#84447c', '#c0749c', '#ecaab4', '#ffdccc', '#fffaf0'), P3('#24406c', '#386c94', '#5ca4b8', '#98d4cc', '#d4f4dc', '#ffffff'), P3('#5c2c24', '#985034', '#d0844c', '#f4bc78', '#ffe6b0', '#fffbea'), P3('#34286c', '#5c489c', '#8c78cc', '#bcaaec', '#e4d8fc', '#ffffff')][nr], ziel = st ? M.ziel[st - 1] : '', cx = 35, cy = 40;
  b.schatten(38, 65, 28, 8, 0.4); b.kugel(35, 62, 25, 8, U.FELS, { v: -0.02, rausch: 0.3 }); b.kugel(18, 63, 9, 6, U.FELS, { v: 0.08, rausch: 0.3 }); b.kugel(53, 63, 8, 5, U.FELS, { v: 0.02, rausch: 0.3 });
  const w = [Math.PI / 2, -Math.PI * 0.8, -Math.PI * 0.2][st], tx = cx + Math.cos(w) * 22, ty = cy + Math.sin(w) * (st ? 22 : 12);
  if (st) b.schlauch([[cx + Math.cos(w) * 6, cy + Math.sin(w) * 6 + 5], [cx + Math.cos(w) * 15, cy + Math.sin(w) * 13], [tx, ty]], [9, 11.5], P, { v: 0.06 });
  b.form(8, 12, 62, 66, (x, y) => { const a = x + 0.5 - cx, c = (y + 0.5 - cy) * 1.06, r = Math.hypot(a, c); if (r > 22) return null; const p = Math.atan2(c, a) - w * 0.4, z = Math.log(Math.max(1, r)) * 2.1 - p / 6.2832, f = ((z % 1) + 1) % 1, kugel = 0.62 - a / 22 * 0.2 - c / 22 * 0.3; return tonVon(P, kugel + (r < 3.4 ? 0.24 : f < 0.15 ? -0.42 : f < 0.34 ? 0.2 : 0) + (r > 9 ? Math.cos(p * 13 + r * 0.2) * 0.08 : 0) - (r > 20 ? 0.16 : 0), x, y, 0.5); });
  if (st) { const F = ziel ? LICHT[ziel === 'l' || ziel === 'r' ? 'E' : ziel] : '#dff6ff', L = P3(F, '#ffffff'); b.scheibe(tx, ty, 11, 9.5, P, 0.95); b.scheibe(tx, ty, 8.5, 7.2, P3('#203050', F), 0.4); b.form(tx - 8, ty - 7, tx + 8, ty + 7, (x, y) => { const d = Math.hypot((x + 0.5 - tx) / 6.4, (y + 0.5 - ty) / 5.4); return d > 1 ? null : tonVon(L, 1 - d * 0.9, x, y, 0.8); }); }
  else { b.scheibe(tx, ty, 11, 9.5, P, 0.9); b.scheibe(tx, ty, 8.6, 7.4, GOLD, 0.6); b.form(tx - 9, ty - 8, tx + 9, ty + 8, (x, y) => { const d = Math.hypot((x + 0.5 - tx) / 8.6, (y + 0.5 - ty) / 7.4); return d < 0.3 || (d > 0.55 && d < 0.72) ? GOLD[1] : null; }); }
  b.rand([34, 24, 60]); return b.bild();
});

// ===================================================================
// LICHTRÖHREN: Glasschläuche in Wand und Boden, von der Muschel bis unter die Glocke. Punkte in Feldern, Feldmitte ist ,5
// ===================================================================
const ROHRE = [
  { m: 0, s: 1, f: 'C', p: [[3.3, 17.3], [3.7, 16.4], [4.5, 15.6], [4.5, 14.4]] },
  { m: 0, s: 2, f: '2', p: [[3.1, 17.4], [2.1, 17], [1.2, 15.8], [1.05, 13], [1.2, 10.5], [2.2, 9.3], [3.2, 9]] },
  { m: 1, s: 1, f: 'F', p: [[3.8, 8.9], [5, 9.4], [6.5, 10.2], [9, 10.75], [13.5, 10.7], [15.6, 10], [16.6, 9.2], [16.5, 8.2]] },
  { m: 1, s: 2, f: 'E', p: [[3.8, 8.4], [5.4, 7.7], [8.2, 7.9], [9.6, 7.6], [10.6, 7.9]] },
  { m: 2, s: 1, f: 'D', p: [[18.2, 17.3], [17.6, 16.4], [16.6, 15.7], [16.5, 14.4]] },
  { m: 2, s: 2, f: '4', p: [[18.9, 17.4], [20.4, 17.2], [21.7, 15.8], [21.95, 13], [21.8, 10.6], [20.8, 9.3], [19.9, 9]] },
  { m: 3, s: 2, f: 'E', p: [[19.2, 8.2], [18, 7.3], [16.9, 5.9], [15, 5.35], [13.7, 6.2], [13.2, 7.3], [12.4, 7.9]] },
].map(r => { const L = [], P = r.p.map(([x, y]) => [x * 32, y * 32]); for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4); for (let j = 0; j < n; j++) { const t = j / n, q = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); L.push([q(0), q(1)]); } } L.push(P[P.length - 1]); r.L = L; r.weg = new Path2D(); L.forEach(([x, y], i) => i ? r.weg.lineTo(x, y) : r.weg.moveTo(x, y)); return r; });
function rohreMalen(X) {
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round'; for (const r of ROHRE) { for (const [w, f, dy] of [[13, 'rgba(8,16,44,0.34)', 3], [11, '#16244c', 0], [9, '#5c84ac', 0], [6, '#1e3c68', 0]]) { X.save(); X.translate(0, dy); X.lineWidth = w; X.strokeStyle = f; X.stroke(r.weg); X.restore(); } X.save(); X.translate(-1, -3); X.lineWidth = 1.4; X.strokeStyle = 'rgba(214,246,255,0.8)'; X.stroke(r.weg); X.restore();
    for (let i = 9; i < r.L.length - 6; i += 15) { const [x, y] = r.L[i], [a, b] = r.L[i + 1], l = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / l * 6.4, ny = (a - x) / l * 6.4; for (const [w, f] of [[6, '#4c2c1c'], [4, '#e0a83c'], [1.4, '#fff2b0']]) { X.lineWidth = w; X.strokeStyle = f; X.beginPath(); X.moveTo(x - nx, y - ny); X.lineTo(x + nx, y + ny); X.stroke(); } } } X.restore();
}

// ===================================================================
// KLEINERES: Perllampe, Haken, Gitter, Regal, Luftsessel, Matte
// ===================================================================
const lampe = () => stoff('hg_lampe', () => { const b = new Blatt(30, 28), P = ROSE; b.form(0, 0, 30, 28, (x, y) => { const a = Math.atan2(x + 0.5 - 15, 25 - y), r = Math.hypot(x + 0.5 - 15, 25 - y), g = 21 + Math.abs(Math.cos(a * 4.5)) * 2.4; return Math.abs(a) > 1.12 || r > g ? null : tonVon(P, 0.72 - r / 60 + Math.cos(a * 9) * 0.14 - a * 0.1, x, y, 0.4); }); b.scheibe(15, 23, 12, 4, P, 0.4); b.kugel(15, 17, 6.4, 6.4, P3('#f0b868', '#ffe09c', '#fff6d4', '#ffffff'), { v: 0.3, rausch: 0 }); b.rand([64, 36, 76]); return b.bild(); });
const hakenBild = () => stoff('hg_haken', () => { const b = new Blatt(48, 80); b.schatten(24, 73, 17, 5, 0.4); b.kugel(24, 71, 15, 6, U.FELS, { v: 0.06, rausch: 0.3 }); b.schlauch([[24, 70], [25, 44], [23, 18], [15, 6], [6, 11], [8, 20], [14, 19]], [3.4, 2.2], GOLD, { v: 0.02 }); b.kugel(24, 52, 4.4, 3, GOLD, { v: 0.1 }); b.kugel(24, 30, 4, 2.6, GOLD, { v: 0.1 }); b.rand([44, 24, 40]); return b.bild(); });
const bogenBild = () => stoff('hg_bogen', () => { const b = new Blatt(72, 70); b.form(0, 0, 72, 70, (x, y) => { const a = Math.abs(x + 0.5 - 36), c = y < 34 ? Math.hypot(a, (34 - y)) : a; if (c < 20 || c > 31) return null; const w = y < 34 ? Math.atan2(34 - y, x - 36) : y / 26, f = ((w * 5) % 1 + 1) % 1; return c > 29 || c < 22 ? tonVon(GOLD, 0.7 - (y / 200), x, y, 0.4) : tonVon(MUTT, 0.74 + Math.cos(f * 6.28) * 0.16 - y / 260, x, y, 0.4); }); b.kugel(36, 6, 6, 6, P3('#a89cc8', '#dcd4ec', '#ffffff'), { v: 0.24, rausch: 0 }); b.rand([64, 36, 76]); return b.bild(); });
const gitterBild = () => stoff('hg_gitter', () => { const b = new Blatt(44, 60); for (const x of [6, 14, 22, 30, 38]) { const o = 20 - Math.sqrt(Math.max(0, 400 - (x - 22) ** 2)) + 2; b.schlauch([[x, o], [x, 56]], [2.2, 2.2], GOLD, { v: 0 }); b.kugel(x, 56, 2.6, 3.4, GOLD, { v: 0.1 }); } b.schlauch([[3, 24], [12, 30], [22, 22], [32, 30], [41, 24]], [2, 2], GOLD, { v: 0.1 }); b.schlauch([[3, 42], [12, 36], [22, 44], [32, 36], [41, 42]], [2, 2], GOLD, { v: 0.1 }); b.kugel(22, 33, 5.4, 5.4, P3('#a89cc8', '#dcd4ec', '#ffffff'), { v: 0.24, rausch: 0 }); b.rand([56, 28, 30]); return b.bild(); });
const regalBild = () => stoff('hg_regal', () => { const b = new Blatt(44, 66), H = P3('#3c2444', '#6c4468', '#a4708c', '#d8a4ac', '#f8d8cc'); b.schatten(22, 61, 20, 5, 0.4); b.kiste(3, 6, 38, 5, 50, 4, H, {}); for (const y of [30, 50]) { b.re(6, y - 16, 32, 15, [40, 24, 60]); b.re(5, y, 34, 2, H[4]); } for (let i = 0; i < 6; i++) { const x = 11 + (i % 3) * 11, y = i < 3 ? 28 : 48, P = FARBE['BCDFCB'[i]], r = 4 + (i * 7 % 3) * 0.5; b.form(x - 6, y - 12, x + 6, y + 2, (u, v) => { const t = (v - y + 9) / 10, w = t < 0 || t > 1 ? 0 : r * (0.55 + 0.45 * t * t); return Math.abs(u + 0.5 - x) > w ? null : t > 0.85 ? GOLD[4] : tonVon(P, 0.62 - (u - x) * 0.07, u, v, 0.4); }); } b.kugel(22, 5, 5, 4, FARBE.F, { v: 0.1 }); b.rand([42, 24, 52]); return b.bild(); });
const sesselBild = () => stoff('hg_sessel', () => { const b = new Blatt(56, 58), f = (cx, cy, r) => b.form(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => { const a = x + 0.5 - cx, c = y + 0.5 - cy, d = Math.hypot(a, c) / r; if (d > 1) return null; return d > 0.86 ? [236, 252, 255] : Math.hypot(a + r * 0.4, c + r * 0.4) < r * 0.24 ? [255, 255, 255] : [150 + (c / r + 1) * 26 | 0, 214, 244]; }); b.schatten(28, 51, 24, 6, 0.36); for (const [x, y, r] of [[16, 16, 10], [40, 16, 10], [28, 12, 11], [28, 26, 12], [9, 34, 8], [47, 34, 8], [20, 38, 11], [37, 38, 11], [28, 42, 11], [14, 47, 6], [43, 47, 6]]) f(x, y, r); b.rand([60, 110, 160]); return b.bild(); });
const LAMPEN = [[8.6, 2], [14.4, 2], [3, 6], [6.6, 7], [19.4, 6], [14.6, 7], [2.6, 12], [14.5, 12], [20, 12], [5.6, 16], [18, 16], [2.8, 16], [7.8, 17], [13.2, 17]];
const WUCHS = [['anemone', 'orange', 0, 7.7, 12.5], ['kissen', 'rosa', 1, 13, 12.9], ['finger', 'lila', 1, 7.6, 14.6], ['becher', 'gelb', 2, 13.1, 14.8], ['anemone', 'tuerkis', 1, 5.8, 9], ['kissen', 'gelb', 2, 17, 9.7], ['orgel', 'lila', 0, 21.6, 6.5], ['faecher', 'rot', 1, 1.1, 6.6], ['kissen', 'rosa', 2, 5.6, 5.1], ['finger', 'orange', 2, 17.4, 5], ['hirn', 'tuerkis', 0, 8, 20.6], ['kissen', 'orange', 3, 15.2, 20.4], ['tisch', 'gelb', 1, 3.4, 19.8], ['faecher', 'lila', 2, 19.6, 19.9]];
const FERN = [['faecher', 'rosa', 5, 1.2, 4], ['tang', 96, 0, 3.4, 3.4], ['orgel', 'lila', 4, 4.6, 2.8], ['finger', 'orange', 6, 21.2, 3.6], ['tang', 110, 1, 19.4, 3.3], ['tisch', 'tuerkis', 5, 18.3, 2.6], ['tang', 80, 1, 0.5, 21.8], ['hirn', 'gelb', 5, 2.6, 22.8], ['becher', 'rot', 5, 5.6, 22.6], ['anemone', 'lila', 5, 9, 22.9], ['tang', 72, 0, 14, 22.9], ['kissen', 'orange', 4, 17, 22.8], ['faecher', 'tuerkis', 6, 20.8, 22.6], ['tang', 90, 1, 22.6, 22]];
function schmuck(b) {                                // einmal in den Boden gemalt: Röhren, Korallen, ferner Garten, Türmatte
  const X = b.getContext('2d'), stell = (c, x, y) => X.drawImage(c, Math.round(x * 32 - c.width / 2), Math.round(y * 32 - c.height));
  for (const [a, f, n, x, y] of FERN) stell(U.dunst(a === 'tang' ? U.tang(n, f, 1) : U.koralle(a, f, n), 0.7, [12, 34, 86]), x, y);
  rohreMalen(X); for (const [a, f, n, x, y] of WUCHS) { X.fillStyle = 'rgba(60,30,90,0.3)'; X.beginPath(); X.ellipse(x * 32 + 4, y * 32 - 4, 20, 6, 0, 0, 7); X.fill(); stell(U.koralle(a, f, n), x, y); }
  for (const [n, x, y] of [[0, 2.7, 19], [3, 6.4, 13], [5, 12.6, 18.7], [1, 15.2, 13], [4, 20.6, 10], [2, 8.4, 9.7], [6, 18.6, 15], [0, 17.5, 18.9], [5, 14.8, 11.3]]) stell(U.muschel(n), x, y);
  const M = mal(48, 26, 4); M.el(24, 13, 22, 11, '#7c4a1c'); M.el(24, 12, 21, 10, '#e0a83c'); M.el(24, 12, 18, 8, '#205a86'); M.el(24, 12, 14, 6, '#8accc4'); M.el(24, 12, 9, 4, '#c8ece0'); X.drawImage(M.c, 11 * 32 - 8, 20 * 32 + 2); return b;
}

const trocken = () => stoff('hg_boden', () => { const c = schmuck(bodenBild()), X = c.getContext('2d'); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.22; for (const [x, y, r, f] of [[11.5, 3, 150, '255,214,140'], [11.5, 11, 170, '255,196,170'], [4.5, 13.5, 120, '255,170,190'], [17, 13.5, 120, '170,190,255']]) X.drawImage(schein(r, f), x * 32 - r, y * 32 - r); return c; }), unterWasser = () => stoff('hg_boden_nass', () => { const c = U.kopie(trocken()), X = c.getContext('2d'); X.globalCompositeOperation = 'multiply'; X.fillStyle = 'rgb(180,216,250)'; X.fillRect(0, 0, c.width, c.height); return c; });
function teile(k) {
  const boden = offen() ? trocken() : unterWasser(), d = [], fuss = (b, x, y, dx, dy, tief) => d.push({ x: x * 32 + 16 - (b.width >> 1) + (dx || 0), y: y * 32 + 30 + (tief || 0), t: y * 32 + 32 - b.height + (dy || 0), b, extra: true });
  for (const [x, y] of LAMPEN) { const b = lampe(); d.push({ x: Math.round(x * 32 - b.width / 2), y: y * 32 - 9, t: Math.round(y * 32 - b.height - 1), b, extra: true }); }
  for (const s in k.schilder) { const [x, y] = s.split(',').map(Number); fuss(zubehoer('schild'), x, y); } for (const i of k.items) if (k.z[i.y][i.x] === 'T') fuss(zubehoer('beutel'), i.x, i.y, 0, -4);
  fuss(hakenBild(), 13, 19, 6, 0); fuss(regalBild(), 7, 2, 4, 2); fuss(sesselBild(), 15, 2, -4, 4); fuss(bogenBild(), G.tor[0], G.tor[1], 0, 4, -29);
  k.neu = false; return k.teile = { boden: [boden], dinge: d, kaesten: [], hg: 1 };
}
{ const alt = kartenTeile; kartenTeile = function (k) { return k.id !== ID ? alt(k) : k.teile && k.teile.hg && !k.neu ? k.teile : teile(k); }; }

// ===================================================================
// STAND UND BEWEGTES. W.hg wird beim Betreten neu angelegt
// ===================================================================
const neu = () => ({ T: [0, 0, 0, 0], luft: G.atem, zeigt: 0, halt: { x: G.haken[0], y: G.haken[1], T: [0, 0, 0, 0] }, voll: { B: 1, C: 0, D: 0, F: 0, l: 0, r: 0 }, ring: {}, dreh: null, hub: offen() ? 1 : 0, gitter: offen() ? 1 : 0, treib: null, plopp: null, flut: 0, an: 0 });      // an: Beim Hereinkommen schwebt die eigene Blase an den Haken
const stand = () => W.hg || (W.hg = neu());
const vollJetzt = () => offen() ? new Set(['B', 'C', 'D', 'F', 'E', 'l', 'r']) : G.voll(stand().T);
// Mitte der Öffnung einer Glocke in Kartenpunkten, samt Steigen und Wiegen
function lage(n) {
  const H = stand(), [x, y] = G.glocken[n], v = n === 'E' ? (H.voll.l + H.voll.r) / 2 : H.voll[n], r = H.ring[n] || 0, s = Math.sin(bildNr / 52 + x * 2 + y);
  let my = y * 32 - 16 - v * 7 + s * (0.6 + v); if (n === 'E') my += (46 - my) * weich(H.hub); return { mx: x * 32 + 16 + (r > 0 ? Math.sin(r / 5) * r / 14 * (n === 'E' ? 1.6 : 1) : 0), my, v };
}
const glanzBogen = () => stoff('hg_bogenglanz', () => formBild(26, 14, (x, y) => { const s = Math.hypot(x - 12.5, y - 13); return s < 11.6 && s > 9.6 ? [226, 255, 250] : s < 7.6 && s > 6.6 ? [168, 236, 232] : null; }));
function bewegt(kx, ky, vw, vh) {
  const H = stand(), L = [], V = vollJetzt(), s = W.s, sx = s.px * 2 + 16, sy = s.py * 2 + 4, da = (x, y, r) => x + r > kx && x - r < kx + vw && y + r > ky && y - r < ky + vh;
  for (const n of ['B', 'C', 'D', 'F']) H.voll[n] = klemm(H.voll[n] + (V.has(n) ? 0.03 : -0.03), 0, 1); for (const n of ['l', 'r']) H.voll[n] = klemm(H.voll[n] + (V.has(n) ? 0.03 : -0.03), 0, 1); for (const n in H.ring) if (H.ring[n] > 0) H.ring[n]--;
  if (H.flut > 0 && !offen()) L.push({ y: -9995, z(X) { X.globalAlpha = H.flut; X.drawImage(trocken(), -kx, -ky); X.globalAlpha = 1; } });      // das Blau läuft hinaus
  // flach am Boden: was in den Röhren leuchtet und läuft
  L.push({ y: -9990, z(X) {
    X.save(); X.translate(-kx, -ky); X.lineCap = 'round'; X.lineJoin = 'round';
    for (const r of ROHRE) { if (!offen() && (H.T[r.m] !== r.s || (r.m & 1 && !(H.T[r.m - 1] === 2)))) continue; const f = LICHT[r.f], n = r.L.length; X.globalAlpha = 0.3 + 0.08 * Math.sin(bildNr / 14); X.lineWidth = 15; X.strokeStyle = f; X.stroke(r.weg); X.globalAlpha = 0.95; X.lineWidth = 5; X.stroke(r.weg); X.globalAlpha = 0.9; X.lineWidth = 1.6; X.strokeStyle = '#ffffff'; X.stroke(r.weg); X.globalAlpha = 1; for (let i = (bildNr * 0.55 + r.m * 7) % 11; i < n; i += 11) { const [x, y] = r.L[i | 0]; if (da(x, y, 8)) X.drawImage(TAUCHEN.blaeschen(3), Math.round(x - 4), Math.round(y - 4)); } }
    X.restore();
    for (const c of KRANZ) { if (c.n === 'M') continue; const v = c.n === 'A' ? 1 : c.n === 'E' ? (H.voll.l + H.voll.r) / 2 : H.voll[c.n]; if (v < 0.02 || !da(c.x, c.y, c.r)) continue; X.globalAlpha = v * (0.5 + 0.1 * Math.sin(bildNr / 20)); const b = schein(64, '255,246,206'); X.drawImage(b, c.x - c.r * 1.1 - kx, c.y - c.r * 0.86 - ky, c.r * 2.2, c.r * 1.72); X.globalAlpha = 1; }
    for (const n in H.ring) { const c = KRANZ.find(q => q.n === n), t = 1 - H.ring[n] / 90; if (!c || t >= 1) continue; for (const q of [0, 0.2, 0.4]) { const e = t - q; if (e <= 0) continue; X.globalAlpha = (1 - t) * 0.8; X.strokeStyle = '#fffbe0'; X.lineWidth = 2; X.beginPath(); X.ellipse(c.x - kx, c.y - ky, c.r * (0.5 + e * 1.5), c.r * (0.4 + e * 1.17), 0, 0, 7); X.stroke(); } X.globalAlpha = 1; }
    // Quallen draußen im Dunkeln
    for (const [x, y, f, g] of [[2.4, 1.6, '255,150,200', 1], [20.4, 1.4, '140,220,255', 1.2], [5.3, 1, '255,214,140', 0.7], [0.6, 20.4, '160,190,255', 0.7], [18, 21.6, '255,160,190', 0.8]]) { const a = x * 32 + Math.sin(bildNr / 160 + x) * 12, b = y * 32 + Math.sin(bildNr / 95 + x * 3) * 8; if (da(a, b, 30)) qualle(X, a - kx, b - ky, f, g, x); }
  } });
  // die Wellen im Boden: Ein Schimmer läuft hindurch, als zöge ein Ton vorbei
  L.push({ y: -9994, z(X) { const g = glanzBogen(); for (const [x, y] of SCHIMMER) { if (!da(x, y, 26)) continue; const p = Math.sin(bildNr / 38 - Math.hypot(x - 368, y - 230) / 46); if (p < 0.4) continue; X.globalAlpha = (p - 0.4) * 1.3; X.drawImage(g, x - kx, y - ky); } X.globalAlpha = 1; } });
  // die Glocken: hinten das Innere, davor der Lichtkegel, vorn die Haube. Wer dahinter steht, scheint durch
  for (const n in BAU) {
    const q = BAU[n], P = lage(n), gy = G.glocken[n][1] * 32, W2 = q.b + 10, kr = n === 'E' ? 26 : 13; if (!da(P.mx, P.my - q.h / 2, q.h)) continue; const top = Math.round(P.my - q.h - kr), x0 = Math.round(P.mx - W2 / 2), hinter = Math.abs(sx - P.mx) < q.b / 2 + 4 && sy < P.my + 8 && sy > P.my - q.h - 14 && s.py * 2 < gy - 6, z = H.sicht || (H.sicht = {}); z[n] = (z[n] === undefined ? 1 : z[n]) + ((hinter ? 0.3 : 1) - (z[n] === undefined ? 1 : z[n])) * 0.18; const hoch = n === 'E' && H.hub > 0.02;
    L.push({ y: hoch ? 90 : gy - 3, z(X) { X.globalAlpha = z[n]; X.drawImage(innen(n, 0), Math.round(P.mx - q.b / 2 - 2) - kx, Math.round(P.my - q.ry - 3) - ky); if (P.v > 0.02) { X.globalAlpha = P.v * z[n]; X.drawImage(innen(n, 1), Math.round(P.mx - q.b / 2 - 2) - kx, Math.round(P.my - q.ry - 3) - ky); X.globalAlpha = P.v * 0.85 * (0.85 + 0.15 * Math.sin(bildNr / 17)); X.globalCompositeOperation = 'lighter'; const c = kegel(n); X.drawImage(c, Math.round(P.mx - c.width / 2) - kx, Math.round(P.my) - ky); X.globalCompositeOperation = 'source-over'; } X.globalAlpha = 1; } });
    L.push({ y: hoch ? 5 * 32 : gy + 26, z(X) {
      X.globalAlpha = z[n]; { X.fillStyle = '#7c4a1c'; const c = Math.round(P.mx) - kx; for (let i = 0; i < (n === 'E' ? 9 : 5); i++) { const y = top - 6 - i * 9 - ky; X.globalAlpha = z[n] * (1 - i / (n === 'E' ? 9 : 5)); X.fillStyle = '#4c2c1c'; X.fillRect(c - 3, y, 6, 8); X.fillStyle = i & 1 ? '#f8d468' : '#e0a83c'; X.fillRect(c - 2, y + 1, 4, 6); X.fillStyle = '#4c2c1c'; if (!(i & 1)) X.fillRect(c - 1, y + 2, 2, 4); } }
      X.globalAlpha = z[n]; X.drawImage(vorn(n), x0 - kx, top - ky);
      if (n === 'E') for (const w of ['l', 'r']) if (H.voll[w] > 0.02) { const b = backe(0), a = Math.round(P.mx + (w === 'l' ? -34 : 34)) - kx, c = Math.round(top + kr + 92) - ky; X.globalAlpha = H.voll[w] * z[n]; X.drawImage(b, a - 30, c - 32); X.globalCompositeOperation = 'lighter'; X.globalAlpha = H.voll[w] * z[n] * (0.6 + 0.2 * Math.sin(bildNr / 16)); X.drawImage(schein(48, '255,200,110'), a - 48, c - 48); X.globalCompositeOperation = 'source-over'; }
      X.globalAlpha = 1; if (P.v > 0.1 && !hoch) for (const w of [-1, 1]) TAUCHEN.schwarm(X, P.mx + w * (q.b / 2 + 1) - kx, P.my + 2 - ky, 10, n === 'E' ? 130 : 70, n === 'E' ? 12 : 6, bildNr, P.v * (0.5 + 0.5 * TAUCHEN.atem()), 7 + w);
    } });
  }
  // Strudelmuscheln
  G.muscheln.forEach((m, i) => { const mx = m.x * 32 + 16, my = m.y * 32 + 32; if (!da(mx, my - 30, 60)) return; L.push({ y: m.y * 32 + 30, z(X) {
    const d = H.dreh && H.dreh.i === i ? H.dreh.t / 16 : 0, b = strudel(i, offen() ? 2 : d > 0.5 ? H.dreh.von : H.T[i]), f = d ? Math.abs(Math.cos((1 - d) * Math.PI)) : 1, w = Math.max(6, Math.round(b.width * (0.35 + 0.65 * f))); X.drawImage(b, Math.round(mx - w / 2) - kx, my - b.height + 6 - ky, w, b.height);
    if (offen() || !H.T[i] || d) return; const st = H.T[i], a = [0, -Math.PI * 0.8, -Math.PI * 0.2][st], tx = mx + Math.cos(a) * 24, ty = my - 28 + Math.sin(a) * 22, an = !(i & 1) || H.T[i - 1] === 2; if (an) TAUCHEN.schwarm(X, tx - kx, ty - ky, 16, i === 3 && st === 1 ? 150 : 46, i === 3 && st === 1 ? 26 : 9, bildNr * 1.4, 1, 11 + i);
  } }); });
  // das Gitter, das in den Bogen hinaufgeht, der Haken mit den Blasen daran, Licht der Perllampen
  if (H.gitter < 1) L.push({ y: G.tor[1] * 32 + 2, z(X) { const b = gitterBild(), h = Math.round(b.height * (1 - H.gitter)); if (h > 1) X.drawImage(b, 0, b.height - h, b.width, h, G.tor[0] * 32 + 16 - 22 - kx, G.tor[1] * 32 + 32 - b.height + 2 - ky, b.width, h); } });
  H.an = Math.min(1, H.an + 1 / 56); if (da(13.6 * 32, 19 * 32, 60)) L.push({ y: H.an < 1 ? 20 * 32 : 19 * 32 + 31, z(X) { const b = TAUCHEN.blase_bild(52, (bildNr >> 4) & 3, true), h = TAUCHEN.blase_bild(52, (bildNr >> 4) & 3, false), x = 13 * 32 + 1 + Math.sin(bildNr / 40) * 1.5, y = 19 * 32 + 6 + Math.sin(bildNr / 31) * 1.5; const t = weich(H.an), a = (sx - x) * (1 - t), e = (sy + 4 - y) * (1 - t) - Math.sin(t * Math.PI) * 22; for (const c of [h, b]) X.drawImage(c, Math.round(x - 30 + a) - kx, Math.round(y - 30 + e) - ky); if (t < 1) return; X.drawImage(TAUCHEN.blaeschen(6), 14 * 32 + 6 - kx, Math.round(18.4 * 32 + Math.sin(bildNr / 27) * 2) - ky); X.drawImage(TAUCHEN.blaeschen(4), 14 * 32 - 4 - kx, Math.round(18 * 32 + Math.sin(bildNr / 23) * 2) - ky); } });
  if (da(G.haken[0] * 32, G.haken[1] * 32, 80) && !offen()) L.push({ y: G.haken[1] * 32 - 2, z(X) { TAUCHEN.schwarm(X, G.haken[0] * 32 + 16 - kx, G.haken[1] * 32 + 26 - ky, 46, 74, 16, bildNr * 1.1, 1, 23); } });
  L.push({ y: 9e5, z(X) { X.globalCompositeOperation = 'lighter'; for (const [x, y] of LAMPEN) { if (!da(x * 32, y * 32 - 12, 60)) continue; X.globalAlpha = 0.24 + 0.05 * Math.sin(bildNr / 22 + x * 3); X.drawImage(schein(44, '255,206,130'), Math.round(x * 32 - 44) - kx, y * 32 - 56 - ky); } X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; } });
  if (!offen()) L.push(...U.fische(kx, ky, [11, 10, 'silber', 5, 2]), ...U.fische(kx, ky, [17, 12, 'gold', 4, 2]));
  return L;
}
function qualle(X, x, y, f, g, s) { const p = Math.sin(bildNr / 26 + s * 5), r = (13 - p * 2) * g, h = (11 + p * 2) * g; X.fillStyle = 'rgba(' + f + ',0.18)'; X.beginPath(); X.ellipse(x, y, r * 1.8, r * 1.6, 0, 0, 7); X.fill(); X.strokeStyle = 'rgba(' + f + ',0.6)'; X.lineWidth = 1.5; for (let i = -2; i < 3; i++) { X.beginPath(); X.moveTo(x + i * r * 0.32, y + 2); X.quadraticCurveTo(x + i * r * 0.4 + Math.sin(bildNr / 18 + i) * 4, y + 12 * g, x + i * r * 0.3 + Math.sin(bildNr / 18 + i + 1) * 5, y + 24 * g); X.stroke(); } X.fillStyle = 'rgba(' + f + ',0.72)'; X.beginPath(); X.ellipse(x, y + 2, r, h, 0, Math.PI, 0); X.quadraticCurveTo(x, y + 7, x - r, y + 2); X.fill(); X.fillStyle = 'rgba(255,255,255,0.6)'; X.fillRect(Math.round(x - r * 0.5), Math.round(y - h * 0.5), 3, 2); }
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) { if (k.id === ID && W && W.karte === k) bew.push(...bewegt(kx, ky, vw, vh)); return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); }; }
{ const alt = betreten; betreten = function (id, k) {
  alt(id, k); if (id !== ID) return; W.hg = neu(); if (offen()) return; const s = W.s; s.x = G.haken[0]; s.y = G.haken[1]; s.px = s.x * TS; s.py = s.y * TS; s.dir = 1; W.partner.x = s.x; W.partner.y = s.y; W.partner.px = s.px; W.partner.py = s.py;
}; }

// ===================================================================
// LUFT. Jeder Schritt kostet eine Blase, Stehen, Reden, Drehen und Kämpfen kosten nichts. Ist sie alle, trägt einen eine fremde Blase zur letzten Glocke zurück
// ===================================================================
const LAUT = { B: [60, 64, 67], C: [67, 71, 74], D: [55, 62, 67], F: [72, 76, 79], E: [43, 55, 62, 67], A: [76, 79] };
const klang = (n, l) => { (LAUT[n] || LAUT.B).forEach((t, i) => ton(t, n === 'E' ? 2.6 : 1.1, i ? 'sine' : 'triangle', (l || 0.07) / (1 + i * 0.4))); if (BAU[n]) stand().ring[n] = 90; };
const glockeBei = (x, y) => x === G.haken[0] && y === G.haken[1] ? 'A' : Object.keys(G.glocken).find(n => G.glocken[n][0] === x && G.glocken[n][1] === y) || '';
function atmen(n) {                                  // unter einer vollen Glocke, am Haken: wieder dreizehn, und bis hierher bleibt alles, wie es ist
  const H = stand(), s = W.s; if (H.luft < G.atem || (H.halt.x !== s.x || H.halt.y !== s.y)) klang(n, 0.05); H.luft = G.atem; H.halt = { x: s.x, y: s.y, T: H.T.slice() }; if (!SP.flags.hg_luft && n !== 'A') { SP.flags.hg_luft = 1; kurzmeldung('Luft! Unter der Glocke zählt alles wieder von vorn.'); }
}
{ const alt = angekommen; angekommen = function (...a) {
  if (!hier() || offen()) return alt(...a); const H = stand(), s = W.s; if ((W.karte.tore || []).some(t => t[0] === s.x && t[1] === s.y)) return alt(...a);
  const n = glockeBei(s.x, s.y), V = G.voll(H.T); if (n === 'E' && V.has('E')) { H.luft = G.atem; alt(...a); return void ereignis(aufgehen); }
  if (n === 'A' || (n && V.has(n))) { atmen(n); return alt(...a); }
  H.luft--; H.plopp = { i: H.luft, t: 0 }; ton(H.luft < 4 ? 80 + (4 - H.luft) * 3 : 74 + (H.luft & 1) * 2, H.luft < 4 ? 0.16 : 0.07, 'triangle', H.luft < 4 ? 0.07 : 0.03);
  if (H.luft <= 0) return void ereignis(treiben); return alt(...a);
}; }
async function treiben() {
  const H = stand(), s = W.s, a = [s.px, s.py], z = H.halt, N = Math.round(klemm(Math.hypot(a[0] / 16 - z.x, a[1] / 16 - z.y) * 6 + 34, 40, 96)); ton(52, 0.5, 'sine', 0.08); H.treib = { t: 0 }; await pause(12);
  for (let i = 1; i <= N; i++) { const t = weich(i / N); s.px = a[0] + (z.x * TS - a[0]) * t; s.py = a[1] + (z.y * TS - a[1]) * t - Math.sin(t * Math.PI) * 10 + Math.sin(i / 7) * 1.5; H.treib.t = i; if (i % 14 === 0) { ton(58 + i / 5, 0.18, 'sine', 0.05); s.dir = [0, 2, 1, 3][(i / 14 | 0) & 3]; } await pause(1); }
  s.x = s.vx = z.x; s.y = s.vy = z.y; s.px = s.x * TS; s.py = s.y * TS; s.geht = 0; s.dir = 0; H.T = z.T.slice(); H.luft = G.atem; H.treib = null; klang(glockeBei(z.x, z.y), 0.06); staub(z.x, z.y, 8, ['#ffffff', '#c8f0ff'], 0.8);
  if (!SP.flags.hg_treib) { SP.flags.hg_treib = 1; await sag('Die Luft ist alle. Eine fremde Blase sammelt dich ein, bringt dich zurück und sagt kein Wort dazu. Die Muscheln stehen wieder so wie vorhin.'); }
}
// Beide Hälften voll und man steht darunter: Die Große Glocke steigt, das Gitter geht auf, die Halle läuft voll Luft. Das bleibt so
async function aufgehen() {
  const H = stand(); klang('E', 0.1); await pause(40); ruettle(70, 0.012); for (let i = 1; i <= 110; i++) { H.hub = i / 110; H.flut = i / 110; if (i % 18 === 0) ton(43 + i / 6, 1.4, 'sine', 0.07); await pause(1); } klang('E', 0.1);
  for (let i = 1; i <= 34; i++) { H.gitter = i / 34; if (i % 8 === 1) ton(60 + i / 4, 0.1, 'square', 0.025); await pause(1); }
  await torAuf('Die Große Glocke läutet einmal und steigt bis unter das Dach. Die ganze Halle ist jetzt voll Luft. Dabei hat niemand an einem Seil gezogen. Es gibt keins.'); W.titelT = 0; for (const n in BAU) H.ring[n] = 60; lied('glocken');
}
Object.assign(EREIGNIS, {
  async hgMuschel(x, y) {
    const i = G.muscheln.findIndex(m => m.x === x && m.y === y), H = stand(); if (i < 0) return; if (offen()) return sag(['Die Muschel schnarcht. Sie hat sich das verdient.', 'Die Muschel pustet noch ein bisschen. Aus Gewohnheit.', 'Die Muschel ist fertig für heute. Seit heute.', 'Die Muschel summt. Sie kennt nur den einen Ton, aber den kann sie.'][i]);
    const vor = G.voll(H.T), von = H.T[i]; H.T[i] = (von + 1) % 3; H.dreh = { i, von, t: 16 }; ton(48 + H.T[i] * 7, 0.3, 'triangle', 0.09); while (H.dreh.t > 0) { H.dreh.t--; await pause(1); } H.dreh = null; ton([40, 64, 69][H.T[i]], 0.5, 'sine', 0.07); staub(x, y - 1, H.T[i] ? 7 : 3, ['#ffffff', '#c8f0ff'], 1);
    const V = G.voll(H.T); for (const n of ['C', 'D', 'F']) if (V.has(n) && !vor.has(n)) klang(n, 0.05); if (V.has('E')) { ruettle(24, 0.012); klang('E', 0.07); return kurzmeldung('Weit oben holt etwas sehr Großes Luft.'); } if ((V.has('l') && !vor.has('l')) || (V.has('r') && !vor.has('r'))) { ton(43, 1.4, 'sine', 0.08); return kurzmeldung('Die Große Glocke macht eine Backe voll.'); }
    if (!SP.flags.hg_muschel) { SP.flags.hg_muschel = 1; await sag('Die Strudelmuschel schaut jetzt woandershin und pustet. Im Boden leuchtet, wo es ankommt.'); }
  },
  async hgHaken() { await sag('Am Haken hängt deine Blase. Auf dem Schild steht: „Blasen bitte hier anhängen. Sie bekommen dieselbe zurück. Meistens.“'); },
  async hgRegal() { ton(84, 0.5, 'triangle', 0.05); ton(88, 0.5, 'sine', 0.04); await sag('Sechs kleine Glocken im Regal. Sie heißen wie ihre Töne. Eine heißt Gisela.'); },
  async hgSessel() { await sag('Ein Sessel aus Luft. Er quietscht nicht, er blubbert. Wer lange sitzt, sitzt am Ende auf dem Boden.'); },
  async hgGitter() { await sag('Ein Gitter mit einer Perle darin. Kein Schloss, keine Klinke. Darüber hängt die Große Glocke und bläst beide Backen auf. Also, sie würde gern.'); },
  async hgMarianne() {
    const M = 'Marianne'; if (fl('zeichen_blau')) return rede(['Setz dich. Die Luft ist frisch aufgeschüttelt.', 'Früher bin ich zum Läuten hinuntergetaucht. Heute wohne ich unten. Man spart sich den Weg.'], M);
    for (const t of ['Ach. Du atmest ja noch. Schön.', 'Setz dich ruhig auf die Luft.', 'Ich bin Marianne Graben. Ich bin sehr tief.', 'Das sagen alle.']) { await rede(t, M); ton(67, 0.8, 'sine', 0.035); await pause(26); }
    if (!(await frage('Hüterin Marianne streicht die Blumen auf ihrem Anzug glatt. Antreten?'))) return rede('Kein Gedränge. Hier unten ist immer gleich viel Uhr.', M);
    const sieg = await kampf(hallenTeam(44, MARIANNE), { name: 'Hüterin Marianne', geld: 4300, lied: 'halle' }); if (!sieg) return;
    await rede('Weißt du, warum die Glocke läutet, wenn niemand zieht?', M); await pause(50); await rede('Ich auch nicht.', M); klang('E', 0.08); await pause(70); await rede('Aber jetzt hören wir es beide.', M);
    gib('goldsiegel', 3); gib('flutperle', 1); await zeichenBekommen('Perlzeichen', 'zeichen_blau', '3 Goldsiegel und eine Flutperle', [['Die Perle hat mir eine Muschel geliehen. Vor vierzig Jahren. Wenn du sie siehst, sag ihr, ich bin gerade nicht da.', M]]);
  },
});
for (const m of G.muscheln) KARTEN[ID].taten[m.x + ',' + m.y] = 'hgMuschel';

// ===================================================================
// WER HIER KÄMPFT. Die neuen Kreaturen des Meeres kommen von selbst hinein, sobald es sie gibt. Bis dahin springt eine alte ein
// ===================================================================
const gibts = (n, e) => WESEN.some(w => w && w.name === n) ? n : e, MARIANNE = [['Plustrich', -1, 'Korallkron'], ['Fransolin', 0, 'Quallux'], ['Tiefglimm', 0], ['Nixengeist', 0], ['Nachhorn', 1, 'Tortugar']].map(([n, d, e]) => [e ? gibts(n, e) : n, d]);
for (const [id, n] of [['hg_ebba', 'Kräusel'], ['hg_hein', 'Prustel'], ['hg_antje', 'Lauschel']]) { const t = KARTEN[ID].figuren.find(f => f.id === id).kampf.team[0]; t[0] = gibts(n, t[0]); }
Object.assign(LOOK, { marianne: { haar: '#f4eee6', hemd: '#3c8c9c', hose: '#2c6478', haut: '#f0c8a4', lang: true }, hg_ebba: { haar: '#c85a3c', hemd: '#e07c8c', hose: '#3c4a78', haut: '#f4cca8', lang: true }, hg_hein: { haar: '#6a4a30', hemd: '#3c5cb0', hose: '#28344c', haut: '#e4b088', hut: '#e8b040' }, hg_antje: { haar: '#2c2438', hemd: '#e08c3c', hose: '#5c3c50', haut: '#c88c60', lang: true } });
// Mariannes Taucheranzug ist geblümt
{ const alt = figurBild; let M = null; figurBild = function (look) {
  if (look !== LOOK.marianne) return alt(look); if (M) return M; const b = alt(look), c = leinen(b.width, b.height), X = c.getContext('2d'); X.drawImage(b, 0, 0); const im = X.getImageData(0, 0, c.width, c.height), D = im.data, blau = (x, y) => { const p = (y * c.width + x) * 4; return x >= 0 && y > 24 && y < c.height && D[p + 3] > 200 && D[p + 2] > D[p] + 26 && D[p + 1] > D[p] + 14; };
  const Z = []; for (let y = 26; y < 52; y++) for (let x = 0; x < c.width; x++) { const f = x % FIG_W, i = Math.floor((y - 26) / 5); if ((y - 26) % 5 === 2 && (f + (i & 1) * 3) % 6 === 2 && blau(x, y)) Z.push([x, y, (f + i) % 3]); }
  for (const [x, y, n] of Z) { for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (blau(x + a, y + e)) { X.fillStyle = ['#ffd0dc', '#fff2b0', '#ffffff'][n]; X.fillRect(x + a, y + e, 1, 1); } X.fillStyle = ['#e85c7c', '#e08c2c', '#f0b040'][n]; X.fillRect(x, y, 1, 1); } return M = c;
}; }
ZEICHEN.push({ name: 'Perlzeichen', biotop: 'Unterblau', bild: 'perle', wer: 'Marianne', look: 'marianne', ort: 'Mittendrin', karte: 'ub_stadt', spaet: true, wo: 'In Mittendrin am Meeresgrund läutet eine Halle ohne Seil. Darin wartet Marianne.', ratText: 'So hell hier. … Und so trocken. Ich habe mir einen Eimer mitgebracht.' });
ABZEICHEN.perle = () => {
  const b = new Blatt(30, 32); for (const [o, P] of [[0, GOLD], [1, MUTT]]) b.form(1, 1, 29, 31, (x, y) => { const a = Math.atan2(x + 0.5 - 15, 25 - y), r = Math.hypot(x + 0.5 - 15, (25 - y) * 0.7), g = 13 - o * 1.8 + Math.abs(Math.cos(a * 4)) * 1.2; return Math.abs(a) > 1.35 - o * 0.06 || r > g ? null : tonVon(P, (o ? 0.86 : 0.62) - r / 60 + Math.cos(a * 9) * 0.2 - a * 0.1, x, y, 0.4); });
  b.scheibe(15, 25, 11.5, 4.6, GOLD, 0.6); b.scheibe(15, 24.4, 9, 2.8, ROSE, 0.4); b.kugel(15, 20, 5.4, 5.4, P3('#8c84b8', '#b8b4dc', '#dcdcf0', '#f6f4ff', '#ffffff'), { v: 0.16, rausch: 0 }); b.glanz(13, 18, 1); b.rand([64, 34, 50]); for (const [x, y] of [[3, 11], [27, 11], [6, 5], [24, 5], [15, 2]]) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (i * i + j * j < 7) b.px(x + i, y + j, i * i + j * j > 3 ? [60, 132, 192] : i + j < 0 ? [255, 255, 255] : [150, 216, 246]); return b.bild();
};

// ===================================================================
// ÜBER DEM BILD: der Atemkranz um den Kopf, die Flut aus Luft, später Tropfen und warmes Licht
// ===================================================================
const luftblase = (r) => stoff('hg_luft' + r, () => formBild(r * 2 + 3, r * 2 + 3, (x, y) => { const a = x - r - 1, b = y - r - 1, d = Math.hypot(a, b); return d > r + 0.9 ? null : d > r - 0.2 ? [16, 44, 96] : d > r - 1.4 ? (b < 0 ? [255, 255, 255] : [150, 226, 250]) : Math.hypot(a + r * 0.36, b + r * 0.36) < r * 0.3 ? [255, 255, 255] : b > r * 0.2 ? [72, 176, 230] : [116, 206, 244]; }));
function kranz(kx, ky) {
  const H = stand(), s = W.s, X = ctx; H.zeigt += ((H.luft < G.atem || H.treib ? 1 : 0) - H.zeigt) * 0.12; if (H.luft === G.atem && H.wachs === undefined) H.wachs = G.atem; H.wachs = Math.min(H.luft, (H.wachs === undefined ? H.luft : H.wachs) + 0.6); if (H.luft < H.wachs) H.wachs = H.luft;
  X.save(); X.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); X.imageSmoothingEnabled = false; const cx = s.px * 2 + 16 - kx, cy = s.py * 2 - 4 - ky, knapp = H.luft < 4;
  if (H.treib) { const n = (bildNr >> 4) & 3; for (const v of [false, true]) { const b = TAUCHEN.blase_bild(64, n, v); X.drawImage(b, Math.round(cx - b.width / 2), Math.round(cy + 8 - b.height / 2)); } }
  else if (H.zeigt > 0.03) for (let i = 0; i < G.atem; i++) {
    const w = -Math.PI / 2 + i / G.atem * 6.2832, r = 33 + Math.sin(bildNr / 24 + i) * 1.2, x = cx + Math.cos(w) * r + (knapp ? Math.sin(bildNr / 3 + i * 2) : 0), y = cy + Math.sin(w) * r * 0.92; if (i < Math.floor(H.wachs)) { X.globalAlpha = H.zeigt; X.drawImage(luftblase(knapp ? 5 : 4), Math.round(x - (knapp ? 6 : 5)), Math.round(y - (knapp ? 6 : 5))); }
    else if (H.plopp && H.plopp.i === i && H.plopp.t < 14) { const t = H.plopp.t++ / 14; X.globalAlpha = 1 - t; X.fillStyle = '#ffffff'; for (let j = 0; j < 6; j++) { const a = j * 1.047; X.fillRect(Math.round(x + Math.cos(a) * (3 + t * 8)), Math.round(y + Math.sin(a) * (3 + t * 8)), 2, 2); } }
    else { X.globalAlpha = 0.8 * H.zeigt; X.fillStyle = '#4c8cc8'; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
  }
  X.restore();
}
function drueber(k, kx, ky) {
  const H = stand(), X = ctx; X.save(); X.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); X.imageSmoothingEnabled = false;
  if (!offen()) {                                    // Staub im Wasser
    const wo = (n, g) => ((n % g) + g) % g;
    X.fillStyle = '#e8fcff'; for (let i = 0; i < 24; i++) { const v = 0.8 + hashI(i, 1, 51) * 0.5; X.globalAlpha = 0.3 + 0.3 * hashI(i, 4, 51); X.fillRect(Math.round(wo(hashI(i, 2, 51) * 500 - kx * v + Math.sin(bildNr / 70 + i) * 9, 500) - 10), Math.round(wo(hashI(i, 3, 51) * 340 - ky * v + bildNr * 0.08 * v, 340) - 10), i % 4 ? 1 : 2, 1); } X.globalAlpha = 1;
  }
  if (H.flut > 0 && H.flut < 1) { X.globalAlpha = 1; TAUCHEN.schwarm(X, 240, 330, 520, 360, 90, bildNr * 3, Math.min(1, H.flut * 3), 41); X.globalAlpha = Math.sin(H.flut * Math.PI) * 0.4; X.fillStyle = '#fff4d0'; X.fillRect(0, 0, 480, 320); }
  if (offen()) {                                     // alles tropft ein bisschen nach
    for (let i = 0; i < 9; i++) { const u = (bildNr + i * 37) % 190, n = Math.floor((bildNr + i * 37) / 190), x = 2 + Math.floor(hashI(i, n, 3) * 19), y = 6 + Math.floor(hashI(i, n, 4) * 13); if (k.z[y][x] !== '_') continue; const a = x * 32 + 16 - kx, b = y * 32 + 20 - ky; if (u < 26) { X.globalAlpha = 0.8; X.fillStyle = '#dff6ff'; X.fillRect(a, b - (26 - u) * 9, 2, 6); } else if (u < 60) { const t = (u - 26) / 34; X.globalAlpha = (1 - t) * 0.8; X.strokeStyle = '#dff6ff'; X.lineWidth = 1.5; X.beginPath(); X.ellipse(a, b + 4, 2 + t * 13, 1 + t * 7, 0, 0, 7); X.stroke(); } }
  }
  X.globalAlpha = 1; X.restore();
}
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) { if (k.id === ID && KARTEN[ID] === k) { alt(k, kx, ky, 0); drueber(k, kx, ky); if (!offen()) kranz(kx, ky); return; } return alt(k, kx, ky, dunkel); }; }

// ===================================================================
// KAMPF: vor der Großen Glocke, auf zwei Atemkränzen
// ===================================================================
const kampfplatz = () => stoff('hg_kampf', () => {
  const c = U.blick(480, 232, 'tief', { boden: 0.5, saat: 8 }), X = c.getContext('2d'), wl = U.leiter(WELLE), L = U.leiter(MUTT), R = U.leiter(ROSE), gd = U.leiter(GOLD), K70 = U.korn(64, 1), K = (x, y) => K70[y << 8 | x & 255] * 20;
  const b = U.ganz(480, 232, (x, y) => {
    if (y < 116) {                                    // drei Bögen aus Perlmutt, dahinter das Meer
      if (y > 104) return L(0.9 - (y - 104) / 60, x, y); let auf = -99; for (const [m, b, o] of [[58, 72, 20], [240, 98, -14], [422, 72, 20]]) { const a = Math.abs(x - m) / b; if (a < 1) auf = Math.max(auf, y - o - (1 - Math.sqrt(1 - a * a)) * 84); }
      if (auf > 0) return null; if (auf > -4) return L(0.97, x, y); if (auf > -6) return gd(0.6, x, y); const z = -auf + K(x, y), r = Math.sin(z / 2.6); return (Math.sin(z / 11 + x / 70) > 0.1 ? R : L)(0.6 + r * 0.1 - y / 700, x, y, 0.8);
    }
    for (const [mx, my, rx, ry, F] of [[356, 124, 92, 17, 'C'], [120, 218, 118, 22, 'D']]) { const a = (x + 0.5 - mx) / rx, e = (y + 0.5 - my) / ry, s = Math.hypot(a, e); if (s < 1) { if (s > 0.95) return gd(0.7 - e * 0.2, x, y); const f = Math.abs(((Math.atan2(e, a) / 6.2832 * 16) % 1 + 1) % 1 - 0.5) * 2, bl = (s - 0.62) / 0.3; if (s > 0.62 && s < 0.92) return f < Math.sqrt(Math.max(0, 1 - bl * bl)) ? tonVon(FARBE[F], 0.76 - bl * 0.3, x, y, 0.6) : tonVon(FARBE[F], 0.24, x, y, 0.6); return s > 0.92 ? L(0.3, x, y) : L(0.74 + Math.cos(s * 40) * 0.08, x, y); } const e2 = (y + 0.5 - my - 5) / ry; if (a * a + e2 * e2 < 1) return WELLE[0]; }
    const z = 0.55 + (y - 116) / 116, RR = 15, u = (x - 240) / z + 900, v = (y - 116) * 1.9 / z, hh = 9; let j = Math.floor(v / hh) + 2, s = 99; for (let i = 0; i < 5; i++, j--) { const a = ((u - (j & 1) * RR) % (2 * RR) + 2 * RR) % (2 * RR) - RR, q = v - j * hh; s = Math.hypot(a, q); if (s < RR && q <= 0) break; } return wl(0.44 + (y - 116) / 700 + (s > RR - 1.6 ? -0.2 : s > RR - 3.4 ? 0.16 : (s | 0) % 5 === 1 ? 0.08 : 0) - (y < 124 ? 0.16 : 0), x, y);
  });
  const g = vorn('E'); X.globalAlpha = 0.95; X.drawImage(g, 240 - g.width / 2, -96); for (const s of [-34, 34]) { X.drawImage(backe(0), 240 + s - 30, -96 + 26 + 92 - 32); } X.globalAlpha = 1; X.drawImage(b, 0, 0); for (const [x, y] of [[148, 74], [332, 74], [10, 78], [470, 78]]) { X.drawImage(schein(40, '255,206,130'), x - 40, y - 54); const l = lampe(); X.drawImage(l, x - 15, y - 28); } for (const [a, f, n, x, y] of [['kissen', 'rosa', 1, 18, 178], ['finger', 'orange', 1, 456, 184], ['anemone', 'tuerkis', 2, 250, 190]]) { const q = U.koralle(a, f, n); X.drawImage(q, x - q.width / 2, y - q.height); } return c;
});
{ const alt = kampfHintergrund; kampfHintergrund = function (n) { return modus !== 'titel' && hier() ? kampfplatz() : alt(n); }; }
}
