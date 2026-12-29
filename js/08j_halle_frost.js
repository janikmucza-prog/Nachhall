'use strict';
// ===================================================================
// NACHHALL  -  Bild, Raetsel und Hueter: Halle von Hohenfrost: Eisorgel
// Der ganze Raum ist EIN Bild: Kuppel, Orgelpfeifen aus Eiszapfen, drei Terrassen, ein gefrorener Wasserfall. Beim Heizen wechseln nur die Dinge darauf.
// ===================================================================
{
  const ID = 'halle_frost', B = 544, H = 1216, KA = KARTEN[ID], PL = KA.ofenplan, Q = (...L) => L.map(farbe3), css = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
  const EIS = Q('#1f5c94', '#2c78b0', '#3f94c8', '#5cb0da', '#82cae8', '#acdff3', '#d8f3fb'), TRITT = Q('#a69cc0', '#bdb2ce', '#d2c8da', '#e4dce4', '#f2ecec', '#fcf8f4'), WAND = Q('#101d4a', '#18306a', '#234c8e', '#3672b0', '#589ccc', '#8cc6e4', '#c6e8f6');
  const WEISS = Q('#7f97cc', '#a2b7e0', '#c4d4f0', '#dfeafa', '#f4f9ff', '#ffffff'), HOLZ = Q('#3c2430', '#5a3638', '#7c4c42', '#9e6a50', '#c08c64', '#dcb082', '#f0d0a0'), PFEIF = Q('#142a62', '#1f4688', '#2f6cae', '#4c98ce', '#7cc2e6', '#b4e4f6', '#e8fafe'), NACHT = [11, 14, 40];
  const an = (n) => !!(SP && SP.flags['hf_ofen' + (n + 1)]);

  // ---------- Rauschen, Abstandsfelder ----------
  const netz = (g, s) => stoff('hf_netz' + g + '_' + s, () => { const n = 256 / g, A = new Float32Array(65536), h = (i, j) => hashI(i % n, j % n, s); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = Math.floor(x / g), j = Math.floor(y / g), f = x / g - i, q = y / g - j, a = f * f * (3 - 2 * f), b = q * q * (3 - 2 * q), o = h(i, j) + (h(i + 1, j) - h(i, j)) * a, u = h(i, j + 1) + (h(i + 1, j + 1) - h(i, j + 1)) * a; A[y * 256 + x] = o + (u - o) * b; } return A; });
  const kern = (P, v, x, y, st) => { const t = Math.floor(v * P.length + ((RASTER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * (st === undefined ? 0.8 : st)); return P[t < 0 ? 0 : t >= P.length ? P.length - 1 : t]; };
  const FW = B / 4, FH = H / 4;
  function feld(drin, weich) {                       // Abstand zum Rand in Punkten, innen positiv, Ecken rund gewaschen
    const n = FW * FH, I = new Float32Array(n), A = new Float32Array(n); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const d = drin(x * 4 + 2, y * 4 + 2); I[y * FW + x] = d ? 999 : 0; A[y * FW + x] = d ? 0 : 999; }
    for (const F of [I, A]) { const m = (i, x, y, d) => { if (x >= 0 && y >= 0 && x < FW && y < FH) { const v = F[y * FW + x] + d; if (v < F[i]) F[i] = v; } }; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; m(i, x - 1, y, 4); m(i, x, y - 1, 4); m(i, x - 1, y - 1, 5.6); m(i, x + 1, y - 1, 5.6); } for (let y = FH - 1; y >= 0; y--) for (let x = FW - 1; x >= 0; x--) { const i = y * FW + x; m(i, x + 1, y, 4); m(i, x, y + 1, 4); m(i, x + 1, y + 1, 5.6); m(i, x - 1, y + 1, 5.6); } }
    let F = new Float32Array(n); for (let i = 0; i < n; i++) F[i] = I[i] ? Math.min(60, I[i] - 2) : -Math.min(90, A[i] - 2);
    for (let r = 0; r < 2; r++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const G = new Float32Array(n); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { let s = 0; for (let q = -weich; q <= weich; q++) { const a = Math.max(0, Math.min(FW - 1, x + dx * q)), b = Math.max(0, Math.min(FH - 1, y + dy * q)); s += F[b * FW + a]; } G[y * FW + x] = s / (weich * 2 + 1); } F = G; }
    return F;
  }
  function wert(F, x, y) { const u = x / 4 - 0.375, v = y / 4 - 0.375; let i = u | 0, j = v | 0; if (i > FW - 2) i = FW - 2; if (j > FH - 2) j = FH - 2; const f = u - i, g = v - j, p = j * FW + i, a = F[p], b = F[p + 1], c = F[p + FW], d = F[p + FW + 1]; return a + (b - a) * f + (c - a + (a - b - c + d) * f) * g; }
  const zeichen = (x, y) => (KA.z[y] || [])[x], wo = (x, y) => zeichen(x >> 5, y >> 5);
  const RUND = [[272, 150, 250, 190], [272, 306, 246, 130], [268, 580, 244, 156], [270, 916, 262, 226]];       // Kuppel und die drei Bäuche
  const drinnen = (x, y) => { const c = wo(x, y); return c !== '|' && c !== 'O'; };
  const KANTE = [[11, 11, 11, 12, 12, 13, 13, 13, 13, 13, 13, 13, 12, 12, 11, 11, 11], [21, 21, 21, 21, 22, 22, 22, 23, 23, 23, 24, 24, 24, 23, 23, 23, 23]].map(L => { let F = new Float32Array(B); for (let x = 0; x < B; x++) F[x] = L[x >> 5] * 32; for (let r = 0; r < 3; r++) { const G = new Float32Array(B); for (let x = 0; x < B; x++) { let s = 0; for (let q = -10; q <= 10; q++) s += F[Math.max(0, Math.min(B - 1, x + q))]; G[x] = s / 21; } F = G; } return F; });
  const FALL = [[288, 352, 0], [128, 192, 1]], TREPPE = [[112, 12, 0], [432, 23, 1]];
  const LAUF = [[272, 250], [262, 310], [230, 350], [262, 385], [320, 400], [320, 470], [318, 500], [360, 540], [380, 590], [300, 620], [210, 640], [165, 680], [160, 740], [158, 800], [190, 860], [270, 900], [330, 950], [270, 1010], [250, 1050]];     // der Weg des Wassers
  const DECKS = [[272, 1222, 164, 1], [440, 800, 76, 0], [440, 740, 80, 1], [112, 442, 82, 0], [112, 384, 50, 1], [272, 246, 72, 0]];                     // Bohlen in Halbkreisen, um die Treppen und die Tuer herum

  const LATERNEN = [[122, 1112], [420, 1112], [478, 716], [70, 434], [488, 344]];

  // ---------- Grosses Bild ----------
  // Farben als fertige 32-Bit-Zahlen, eine Zeile Abstaende nach der anderen: so bleibt der Aufbau kurz
  const zahl = (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0, Z32 = (P) => Uint32Array.from(P.map(zahl)), BAY = Float32Array.from(RASTER4.map(v => (v + 0.5) / 16 - 0.5));
  const k32 = (P, v, x, y, st) => { const t = Math.floor(v * P.length + BAY[(y & 3) * 4 + (x & 3)] * st); return P[t < 0 ? 0 : t >= P.length ? P.length - 1 : t]; };
  function tuch(w, h) { const im = new ImageData(w, h), D = new Uint32Array(im.data.buffer); return { D, w, h, set(x, y, c) { if (x >= 0 && y >= 0 && x < w && y < h) D[y * w + x] = c; }, bild() { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); return c; } }; }
  function* grund() {
    const T = tuch(B, H), D = T.D, n1 = netz(32, 5), n2 = netz(8, 9), n3 = netz(4, 21), WA = Z32(WAND), WE = Z32(WEISS), TR = Z32(TRITT), HO = Z32(HOLZ);
    const EI3 = [[[128, 110, 226], 0.17], [[60, 130, 214], 0.05], [[40, 170, 170], 0.16]].map(([t, st]) => Z32(EIS.map(c => misch(c, t, st))));
    const eisig = (x, y) => { const c = wo(x, y); return c === '%' || c === ':' || c === 'i' || c === 'A'; };
    const RA = feld((x, y) => drinnen(x, y) || RUND.some(r => ((x - r[0]) / r[2]) ** 2 + ((y - r[1]) / r[3]) ** 2 < 1), 3), leer0 = yield, GE = feld(drinnen, 2), leer1 = yield, EI = feld(eisig, 2), leer2 = yield;
    const unten = new Int16Array(B).fill(H + 200), zeile = (F, y, A) => { let v = y / 4 - 0.375, j = v | 0; if (v < 0) v = 0; if (j > FH - 2) j = FH - 2; const g = v - j, p = j * FW; for (let x = 0; x < B; x++) { let u = x / 4 - 0.375; if (u < 0) u = 0; let i = u | 0; if (i > FW - 2) i = FW - 2; const f = u - i, a = F[p + i] + (F[p + i + FW] - F[p + i]) * g, b = F[p + i + 1] + (F[p + i + 1 + FW] - F[p + i + 1]) * g; A[x] = a + (b - a) * f; } };
    const lr = new Float32Array(B), lg = new Float32Array(B), le = new Float32Array(B), nacht = new Uint32Array(100 * 32); for (let d = 0; d < 100; d++) for (let a = 0; a < 32; a++) { const f = Math.exp(-(d - 13) / 26), q = a * 0.75; nacht[d * 32 + a] = zahl([NACHT[0] + 24 * f + q * 0.5, NACHT[1] + 44 * f + q * 0.8, NACHT[2] + 78 * f + q * 1.4]); }
    for (let y = H - 1; y >= 0; y--) {
      if (y % 24 === 0) yield; zeile(RA, y, lr); zeile(GE, y, lg); zeile(EI, y, le); const yy = (y & 255) << 8;
      for (let x = 0; x < B; x++) {
        const i = y * B + x, N2 = n2[yy | (x & 255)], N1 = n1[yy | (x & 255)], r = lr[x] + (N2 - 0.5) * 7;
        if (r <= 0) {
          const t = unten[x] - y; if (t > 0 && t < 74 && y > 330) {   // Wand unter Schneehaube, nur wo der Raum darunter liegt
            const p = ((x + (n1[7 << 8 | (x & 255)] - 0.5) * 30) / 19 % 1 + 1) % 1; D[i] = t > 62 ? k32(WE, 0.5 + (t - 62) / 24, x, y, 0.8) : k32(WA, 0.12 + Math.sin(p * Math.PI) * 0.3 + (p < 0.4 ? 0.1 : 0) + t / 74 * 0.2 + (n3[yy | (x & 255)] - 0.5) * 0.12, x, y, 0.8); continue;
          }
          const d = -r; if (d < 13) { D[i] = d < 3 ? k32(WA, 0.36 + (N2 - 0.5) * 0.3, x, y, 0.8) : k32(WE, 0.92 - d * 0.06 + (N2 - 0.5) * 0.3, x, y, 0.8); continue; }     // Schneerand rundherum
          const ad = N1 * 0.5 + n1[((y * 2) & 255) << 8 | (y >> 1 & 255) ^ (x & 255)] * 0; D[i] = nacht[Math.min(99, d | 0) * 32 + (ad > 0.3 ? Math.min(31, (ad - 0.3) * 150 | 0) : 0)]; continue;
        }
        unten[x] = y; const N3 = n3[yy | (x & 255)], fl = N1 * 0.6 + N2 * 0.4; let nk = -1; if (y - KANTE[0][x] >= 0 && y - KANTE[0][x] < 66) nk = 0; else if (y - KANTE[1][x] >= 0 && y - KANTE[1][x] < 66) nk = 1;
        if (nk >= 0) {                                // Steilkante: Rippen wie Vorhangfalten aus Eis
          const t = (y - KANTE[nk][x]) / 66, w = x + (n1[(nk * 60) << 8 | (x & 255)] - 0.5) * 26 + Math.sin(y / 17 + x / 40) * 2, p = ((w / 15) % 1 + 1) % 1; D[i] = k32(WA, 0.16 + Math.sin(p * Math.PI) * 0.3 + (p < 0.4 ? 0.12 : 0) + (1 - t) * 0.16 + (t > 0.86 ? (t - 0.86) * 2 : 0) + (N3 - 0.5) * 0.14, x, y, 0.8); continue;
        }
        const g = lg[x] + (N2 - 0.5) * 7;
        if (y < 300 && g <= 0) {                      // hinter der Orgel: die Kuppel, durch die es hell scheint
          const d = Math.hypot((x - 272) / 236, (y - 118) / 172), s = Math.atan2(y - 118, x - 272), rippe = Math.abs(((s / Math.PI * 8) % 1 + 1) % 1 - 0.5) < 0.05 || Math.abs(d * 5 % 1 - 0.5) < 0.05 ? 0.13 : 0; D[i] = k32(WA, 0.98 - d * 0.86 + (fl - 0.5) * 0.26 + rippe * (1 - d), x, y, 0.8); continue;
        }
        const e = le[x] + (N2 - 0.5) * 7;
        if (e > 0) {                                  // Eis: tief in der Mitte, hell am Ufer, darin Schlieren
          const zug = Math.sin((x * 0.8 + y * 0.55 + N1 * 60) / 23); D[i] = k32(EI3[y < KANTE[0][x] ? 0 : y < KANTE[1][x] ? 1 : 2], 0.78 - Math.min(e, 34) / 34 * 0.42 + (fl - 0.5) * 0.5 + (zug > 0.8 ? (zug - 0.8) * 0.8 : 0) - (e < 4 ? 0.34 : 0), x, y, 0.8); continue;
        }
        if (g <= 1) { D[i] = k32(WE, 0.66 + (N2 - 0.5) * 0.4 + Math.max(-0.4, g * 0.03), x, y, 0.8); continue; }       // Schneehang, zu steil zum Gehen
        if (e < -3) { let holz = -1, cx = 0, cy = 0; for (const [a, b, rr, d] of DECKS) if (Math.abs(y - b) < rr && Math.abs(x - a) < rr && (b > y) === !!d) { const q = Math.hypot(x - a, (y - b) * 1.12); if (q < rr) { holz = q; cx = a; cy = b; } }
          if (holz >= 0) {                            // Bohlen: Ringe um die Mitte, Fugen Ton in Ton
            if (fl + N3 * 0.14 > 0.76) { D[i] = k32(WE, 0.7, x, y, 0.8); continue; }
            const ring = Math.floor(holz / 15), l = holz - ring * 15, len = 56 + ring * 5, m = holz * Math.atan2(y - cy, x - cx) + ring * 37, br = Math.floor(m / len); D[i] = k32(HO, 0.6 + (hashI(ring, br, 3) - 0.5) * 0.24 + (n3[((holz * 3) & 255) << 8 | ((m / 5) & 255)] - 0.5) * 0.3 - (l < 1.6 ? 0.3 : l > 13 ? 0.12 : 0) + (l > 2 && l < 4.6 ? 0.12 : 0) - (m - br * len < 1.6 ? 0.22 : 0), x, y, 0.7); continue;
          } }
        D[i] = k32(TR, 0.7 + (fl - 0.5) * 0.6 + (N3 - 0.5) * 0.14 + (e > -5 ? 0.3 : 0) - (g < 9 ? (9 - g) * 0.03 : 0), x, y, 0.8);
      }
    }
    const c = T.bild(), X = c.getContext('2d'); X.imageSmoothingEnabled = false; return { c, X, GE, EI, RA };
  }
  // ---------- Kleine Formen ----------
  const polster = (n) => stoff('hf_polster' + n, () => { const w = [54, 40, 30, 64, 24, 46][n % 6], h = [38, 30, 24, 40, 20, 26][n % 6], m = mal(w + 6, h + 6, n + 3); knolle(m, w / 2 + 3, h / 2 + 3, w / 2, h / 2, WEISS, n * 7 + 1, { rau: 0.16, rausch: 0.16, korn: 9 }); return umriss(m.c, '#94a8d8'); });
  const zapfen = (m, x, y, w, l) => { for (let j = 0; j < l; j++) { const b = Math.max(1, w * (1 - j / l)); m.re(x - b / 2, y + j, b, 1, j < 3 ? '#e8f8fe' : '#8ccbe8'); if (b > 2) { m.re(x - b / 2, y + j, 1, 1, '#f6fdff'); m.re(x + b / 2 - 1, y + j, 1, 1, '#4c90c4'); } } };
  function pfeife(X, cx, oben, spitze, w, P, s) {    // Eiszapfen als Orgelpfeife: oben im Schnee, unten die Spitze, darueber der Mund
    const bauch = spitze - w * 2.1, mund = spitze - w * 2.5; P = P || PFEIF; s = s || 1; const U = Z32(P), ow = Math.ceil(w / 2) + 3, X0 = Math.round(cx) - ow, Y0 = Math.floor(oben), T = tuch(ow * 2, Math.max(1, Math.ceil(spitze - Y0))), quer = new Float32Array(41); for (let i = 0; i < 41; i++) { const u = i / 20 - 1; quer[i] = 0.3 + 0.5 * Math.exp(-((u + 0.42) ** 2) / 0.05) + 0.18 * Math.exp(-((u - 0.7) ** 2) / 0.02) - (u > 0.86 || u < -0.9 ? 0.24 : 0); }
    for (let y = Y0; y < spitze; y++) { const t = Math.max(0, (y - bauch) / (spitze - bauch)), h = (w / 2) * (1 - Math.pow(t, 1.5)) * (1 + Math.sin(y / 8 + s) * 0.035 + Math.sin(y / 21 + s * 2) * 0.03); if (h < 0.6) continue; const x0 = Math.round(cx - h), x1 = Math.round(cx + h), z = Math.sin(y / 8 + s) * 0.05 + (y - oben < 26 ? (26 - y + oben) * 0.012 : 0);
      for (let x = x0; x < x1; x++) { const q = ((x + 0.5 - cx) / h + 1) * 20; T.set(x - X0, y - Y0, k32(U, quer[q < 0 ? 0 : q > 40 ? 40 : q | 0] + z, x, y, 0.7)); } }
    X.drawImage(T.bild(), X0, Y0);
    const m = malAuf(X, 3), b = w * 0.34; for (let j = 0; j < w * 0.62; j++) { const q = b * Math.sqrt(Math.max(0, 1 - (1 - j / (w * 0.62)) ** 2)); m.re(cx - q, mund - w * 0.62 + j, q * 2, 1, css(P[P.length - 2])); } m.re(cx - b, mund, b * 2, Math.max(2, w * 0.17), css(P[0])); m.re(cx - b, mund + Math.max(2, w * 0.17), b * 2, 1, css(P[P.length - 1])); m.px(cx - b - 1, mund, css(P[1])); m.px(cx + b, mund, css(P[1]));
  }
  // Pfeifen: Mitte, Unterkante, Breite, Gruppe (welcher Ofen sie weckt)
  const PFEIFEN = [[76, 126, 16, 1], [94, 158, 18, 1], [112, 188, 20, 1], [142, 222, 24, 0], [176, 232, 34, 0], [210, 222, 24, 0], [234, 176, 16, 2], [251, 160, 14, 2], [267, 150, 14, 2], [283, 150, 14, 3], [299, 160, 14, 3], [315, 176, 16, 3], [340, 222, 24, 1], [374, 232, 34, 1], [408, 222, 24, 1], [436, 188, 20, 2], [454, 158, 18, 2], [472, 126, 16, 2]];
  const oben = (x) => 10 + ((x - 274) / 210) ** 2 * 58;
  function orgelPfeifen(X, nur, P) { PFEIFEN.map((p, i) => [p, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([p, i]) => { if (nur === undefined || p[3] === nur) pfeife(X, p[0], oben(p[0]), p[1], p[2], P, i + 1); }); }
  function gehaeuse(X) {                             // Windlade aus dunklem Holz: zwei runde Tuerme, dazwischen der Spieltisch
    const m = malAuf(X, 5);
    const T = tuch(B, 300), U = Z32(HOLZ), nh = netz(16, 4); const turm = (cx, rx, y0, y1, bauch) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), h = rx * (1 + Math.sin(t * Math.PI) * 0.06); for (let x = Math.round(cx - h); x < cx + h; x++) { const u = (x + 0.5 - cx) / h, zy = Math.round(y + Math.sqrt(Math.max(0, 1 - u * u)) * bauch - bauch), r = ((y % 26) + 26) % 26; T.set(x, zy, k32(U, 0.5 - u * 0.3 - Math.abs(u) * 0.12 + (nh[(y * 2 & 255) << 8 | (x >> 1 & 255)] - 0.5) * 0.4 + (Math.floor(y / 9) % 2 ? 0.03 : 0) - (r < 2 ? 0.22 : 0) + (r > 2 && r < 5 ? 0.14 : 0), x, y, 0.6)); } } };
    turm(272, 208, 216, 252, 6); turm(176, 50, 214, 288, 11); turm(374, 50, 214, 288, 11); X.drawImage(T.bild(), 0, 0);
    for (const cx of [176, 374]) { for (const [dx, r] of [[-28, 7], [0, 11], [28, 7]]) { const y = 254 + (dx ? -5 : 0); m.el(cx + dx, y + 1, r + 2, r + 2, css(HOLZ[5])); m.el(cx + dx, y, r + 1, r + 1, css(HOLZ[1])); m.el(cx + dx, y, r, r, '#1a2c66'); m.el(cx + dx, y + 1, r - 3, r - 3, '#3a78b8'); m.el(cx + dx - 1, y, r * 0.3, r * 0.3, '#a8e2f6'); } }
    for (let i = 0; i < 34; i++) { const x = 72 + i * 12, y = 214 - (Math.abs(x - 176) < 50 || Math.abs(x - 374) < 50 ? 6 : 0) + hashI(i, 3, 8) * 5; const b = polster(4); X.drawImage(b, x - 13, y - 6, 26, 14); }
    // Spieltisch
    m.re(228, 222, 90, 36, css(HOLZ[1])); m.re(230, 220, 86, 34, css(HOLZ[3])); m.re(230, 220, 86, 2, css(HOLZ[5])); for (const [y, w] of [[232, 74], [241, 80]]) { m.re(273 - w / 2, y, w, 8, '#26406e'); for (let i = 0; i < w / 4; i++) { m.re(273 - w / 2 + i * 4, y, 3, 7, i % 5 === 2 || i % 5 === 4 ? '#c4e8f6' : '#f4fbff'); m.re(273 - w / 2 + i * 4, y + 6, 3, 1, '#86b8dc'); if ([0, 1, 3].includes(i % 5)) m.re(273 - w / 2 + i * 4 + 2, y, 2, 4, '#2c5a94'); } }
    vieleck(m, [[250, 204], [296, 204], [300, 224], [246, 224]], css(HOLZ[2])); vieleck(m, [[254, 202], [272, 205], [272, 221], [251, 219]], '#fdf6e4'); vieleck(m, [[274, 205], [292, 202], [295, 219], [274, 221]], '#f3e8cc'); for (let i = 0; i < 3; i++) for (const x of [255, 277]) { m.re(x, 208 + i * 4, 14, 1, '#b9a98c'); m.re(x + 3 + i * 3, 206 + i * 4, 2, 2, '#4a3c50'); }
    for (const x of [236, 308]) { m.re(x - 1, 208, 5, 13, '#fff4dc'); m.re(x + 2, 208, 2, 13, '#e4cfa8'); m.el(x + 1.5, 203, 2.4, 5, '#ffb648'); m.el(x + 1.5, 204, 1.2, 3, '#fff6c4'); }
  }
  function fuelle(t) {                               // alles, was fest auf dem grossen Bild liegt
    const { c, X, GE, EI } = t, m = malAuf(X, 77), innenAb = (x, y) => wert(GE, x, y), n = (a, s) => hashI(a, s, 402);
    // Wasserlinien im Eis, von der Orgel bis ganz nach unten
    const bahn = []; for (let i = 0; i < LAUF.length - 1; i++) { const p = LAUF[Math.max(0, i - 1)], a = LAUF[i], b = LAUF[i + 1], q = LAUF[Math.min(LAUF.length - 1, i + 2)]; for (let k = 0; k < 24; k++) { const s = k / 24, f = (u) => 0.5 * (2 * a[u] + (b[u] - p[u]) * s + (2 * p[u] - 5 * a[u] + 4 * b[u] - q[u]) * s * s + (3 * a[u] - p[u] - 3 * b[u] + q[u]) * s * s * s); bahn.push([f(0), f(1)]); } }
    for (let l = 0; l < 11; l++) { const v = (l - 5) * 7.5, st = Math.floor(n(l, 1) * 40); for (let i = st; i < bahn.length - 1; i++) { if (Math.sin(i / 19 + l * 2.3) < -0.35) continue; const [x, y] = bahn[i], [a, b] = bahn[i + 1], d = Math.hypot(a - x, b - y) || 1, w = v + Math.sin(i / 13 + l) * 3; for (let s = 0; s < 1; s += 0.25) { const p = x + (a - x) * s - (b - y) / d * w, q = y + (b - y) * s + (a - x) / d * w; if (wert(EI, p, q) > 5) m.re(p, q, l % 3 ? 1 : 2, l % 3 ? 1 : 2, l % 2 ? 'rgba(240,252,255,0.5)' : 'rgba(20,70,130,0.26)'); } } }
    // was im Eis steckt: Noten, ein Fisch, ein Handschuh, ein Hut
    const note = (x, y, g) => { const f = 'rgba(18,48,104,0.55)'; m.el(x, y, 5 * g, 3.8 * g, f); m.re(x + 3 * g, y - 17 * g, 2, 17 * g, f); m.re(x + 3 * g, y - 17 * g, 8 * g, 3 * g, f); if (g > 1) { m.el(x + 13, y - 1, 5, 4, f); m.re(x + 17, y - 21, 2, 20, f); m.re(x + 4, y - 21, 15, 4, f); } };
    for (const [x, y, g] of [[250, 372, 1], [330, 340, 0.9], [220, 560, 1.1], [330, 660, 1], [410, 560, 0.9], [120, 610, 0.9], [170, 900, 1.2], [300, 870, 1], [210, 1010, 1], [360, 1040, 0.9], [100, 940, 1], [420, 960, 0.9]]) note(x, y, g);
    { const f = 'rgba(18,48,104,0.5)'; m.el(270, 700, 13, 6, f); vieleck(m, [[258, 700], [246, 692], [248, 708]], f); m.px(277, 698, '#d8f3fb'); m.el(120, 1000, 6, 8, f); m.re(114, 1006, 12, 8, f); m.el(127, 1000, 3, 4, f); m.el(372, 900, 13, 4, f); m.re(364, 884, 16, 16, f); }
    // Risse
    const riss = (x, y, w, l, tief) => { for (let i = 0; i < l; i++) { if (wert(EI, x, y) < 6) return; m.re(x, y, 1, 1, '#f2fbff'); m.re(x, y + 1, 1, 1, 'rgba(20,80,140,0.5)'); if (tief > 1 && i < l * 0.6) m.re(x + 1, y, 1, 1, '#ffffff'); x += Math.cos(w); y += Math.sin(w); w += (hashI(x | 0, y | 0, 5) - 0.5) * 0.36; if (tief && hashI(i, l, x | 0) > 0.94) riss(x, y, w + (i % 2 ? 0.8 : -0.8), l * 0.45, tief - 1); } };
    for (const [x, y, w] of [[190, 330, 0.6], [370, 372, 2.4], [130, 570, 0.3], [400, 640, 3.6], [300, 530, 1.2], [120, 870, 0.7], [380, 1000, 3.9], [230, 940, 5.6], [440, 900, 2.2], [160, 1030, 5.2]]) { riss(x, y, w, 46, 2); riss(x, y, w + 2.2, 26, 1); riss(x, y, w + 4, 32, 1); }
    // Fussspuren im Tritt, damit man sieht, wo Leute gehen
    for (let i = 0; i < 190; i++) { const x = 60 + n(i, 11) * 424, y = 256 + n(i, 12) * 930; if (wert(EI, x, y) > -8 || innenAb(x, y) < 8) continue; const k = [0, 1].some(q => y > KANTE[q][x | 0] - 8 && y < KANTE[q][x | 0] + 72); if (k) continue; m.el(x, y, 2.4, 3.4, 'rgba(120,108,160,0.34)'); m.el(x + 6, y - 5, 2.4, 3.4, 'rgba(120,108,160,0.34)'); }
    // Kanten der Terrassen: Schneelippe mit Zapfen
    KANTE.forEach((K, k) => {
      for (let x = 40; x < 506; x++) { if (wert(t.RA, x, K[x] + 20) < 2) continue; const fall = x >= FALL[k][0] - 4 && x < FALL[k][1] + 4; if (fall) continue; const h = Math.min(9, wert(t.RA, x, K[x] + 4) * 0.5) + Math.sin(x / 11 + k) * 2.4 + n(x >> 3, 20 + k) * 2; if (h < 3) continue; m.re(x, K[x] - 5, 1, 5, '#ffffff'); m.re(x, K[x], 1, h - 3, '#e6f0fc'); m.re(x, K[x] + h - 3, 1, 2, '#a2b7e0'); m.re(x, K[x] + h - 1, 1, 3, 'rgba(12,26,72,0.5)'); }
      for (let i = 0; i < 46; i++) { const x = Math.round(48 + i * 10 + n(i, 30 + k) * 8); if (x > 500 || wert(t.RA, x, K[x] + 20) < 4 || (x > FALL[k][0] - 8 && x < FALL[k][1] + 8) || Math.abs(x - TREPPE[k][0]) < 24) continue; zapfen(m, x, K[x] + 7, 3 + n(i, 32) * 5, 9 + n(i, 33) * 26); }
      for (let x = 40; x < 506; x += 9) { const y = K[x] + 64 + n(x, 40) * 5; if (wert(t.RA, x, y) < 6 || (x > FALL[k][0] - 6 && x < FALL[k][1] + 6) || Math.abs(x - TREPPE[k][0]) < 22) continue; m.el(x, y, 9, 4.4, '#a2b7e0'); m.el(x, y - 1, 8, 3.8, '#dfeafa'); m.el(x - 1, y - 2, 6, 2.4, '#ffffff'); }
    });
    // der gefrorene Wasserfall: Straenge, die sich ueber die Kante legen
    FALL.forEach(([a, b, k]) => {
      const T = tuch(b - a + 48, 140), U = Z32(EIS), nx = netz(16, 4), Y0 = Math.round(KANTE[k][a]) - 40, ma = (a + b) / 2; for (let y = 0; y < 140; y++) for (let x = 0; x < b - a + 48; x++) {
        const gx = x + a - 24, gy = y + Y0, K = KANTE[k][gx], t = (gy - K + 16) / 92; if (t < 0 || t > 1) continue; const half = (b - a) / 2 - 3 + Math.sin(t * Math.PI * 0.9) * 5 + t * 7 + (nx[(gy & 255) << 8 | (gx > ma ? 40 : 90)] - 0.5) * 8, q = (gx - ma) / half; if (Math.abs(q) > 1 || (t < 0.2 && nx[(x * 5 & 255) << 8 | 7] * 0.2 > t + 0.02)) continue;
        const w = (gx - ma) / (1 + t * 0.14) + Math.sin(gy / 19 + gx / 30) * 3, rand = Math.abs(q) > 0.78, p = (w / (rand ? 8 : 13) % 1 + 1) % 1; T.set(x, y, k32(U, (rand ? 0.56 : 0.3) + Math.sin(p * Math.PI) * 0.26 + (p < 0.4 ? 0.14 : 0) + t * 0.16 + (Math.abs(q) > 0.95 ? -0.4 : 0) + (nx[((gy >> 1) & 255) << 8 | (gx * 3 & 255)] - 0.5) * 0.2, gx, gy, 0.7)); } X.drawImage(T.bild(), a - 24, Y0);
      const K = KANTE[k][(a + b) >> 1]; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) for (let q = 0; q < 10; q++) { const x = (a + b) / 2 + s * q, y = K + 14 + i * 17 - q * 0.6; m.re(x, y, 1, 2, 'rgba(236,250,255,0.55)'); }
      for (const [x, q] of [[a - 7, 2], [a - 1, 4], [b + 7, 2], [b + 2, 4]]) { const o = polster(q), h = KANTE[k][Math.round(x)]; X.drawImage(o, Math.round(x - 14), Math.round(h - 10 + (q === 4 ? 6 : 0)), 28, 18); }
      for (let i = 0; i < 9; i++) { const x = a - 6 + i * (b - a + 12) / 8; if (i > 2 && i < 6) { m.el(x, K + 76, 7, 3, 'rgba(255,255,255,0.5)'); continue; } X.drawImage(polster(i % 2 ? 4 : 2), x - 13, K + 62, 28, 20); }
    });
    // Treppen: breite Bohlen mit Schnee an den Seiten
    for (const [cx, ty] of TREPPE) { const y0 = ty * 32 - 3; m.re(cx - 19, y0, 38, 66, css(HOLZ[0])); for (let i = 0; i < 8; i++) { const y = y0 + i * 8.2, w = 17 + i * 0.5; m.re(cx - w, y, w * 2, 6, css(HOLZ[4])); m.re(cx - w, y, w * 2, 2, css(HOLZ[6])); m.re(cx - w, y + 6, w * 2, 2, css(HOLZ[1])); m.re(cx - w + 4 + hashI(i, ty, 4) * 20, y + 3, 7, 1, css(HOLZ[3])); m.re(cx - w, y, 3 + hashI(i, ty, 5) * 4, 4, '#f4f9ff'); m.re(cx + w - 4, y, 4, 4, '#dfeafa'); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) X.drawImage(polster(i % 2 ? 4 : 2), cx + s * 25 - 13, y0 - 2 + i * 17, 26, 22); }
    // Schneepolster, wo man nicht hinkommt: die Terrassen enden in weichen Waechten
    const Lp = []; for (let y = 300; y < 1200; y += 13) for (let x = 14; x < 532; x += 15) { const p = x + (n(x + y * 3, 51) - 0.5) * 14, q = y + (n(x * 3 + y, 52) - 0.5) * 10, d = innenAb(p, q); if (d > -9 || d < -200 || wert(t.RA, p, q) < 7) continue; Lp.push([p, q, Math.floor(n(x * 7 + y, 53) * 6), d]); }
    Lp.sort((a, b) => a[1] - b[1]); for (const [x, y, s, d] of Lp) { const b = polster(s), g = d > -19 ? 0.62 : 1; X.drawImage(b, Math.round(x - b.width * g / 2), Math.round(y - b.height * g / 2 - 4), Math.round(b.width * g), Math.round(b.height * g)); }
    // Zuhoerer: eingeschneit, aber nicht gegangen. Dazu Laternen in Eiskugeln
    const wer = (x, y, a) => { if (a === 0) { m.re(x - 7, y - 13, 14, 12, '#2a2438'); m.re(x - 11, y - 3, 22, 3, '#2a2438'); m.re(x - 7, y - 6, 14, 2, '#c85040'); m.re(x - 5, y - 13, 2, 7, '#544c70'); } else if (a === 1) { m.el(x, y - 5, 9, 7, '#c04858'); m.re(x - 9, y - 4, 18, 4, '#f4ecec'); m.el(x, y - 13, 3.6, 3.4, '#f4ecec'); m.el(x - 3, y - 8, 3, 2, '#dc7484'); } else if (a === 2) { m.li(x, y, x + 6, y - 24, '#5a3a2c'); vieleck(m, [[x - 8, y - 20], [x + 6, y - 30], [x + 20, y - 15]], '#e0a838'); vieleck(m, [[x + 2, y - 18], [x + 6, y - 30], [x + 10, y - 17]], '#f8d878'); } else if (a === 3) { m.el(x, y - 6, 8, 7, '#48947a'); m.re(x - 9, y - 4, 18, 3, '#2c6a58'); m.el(x + 5, y - 12, 3, 5, '#e07c58'); } else { m.re(x - 13, y - 9, 26, 5, css(HOLZ[3])); m.re(x - 13, y - 9, 26, 1, css(HOLZ[5])); m.re(x - 11, y - 4, 3, 6, css(HOLZ[1])); m.re(x + 8, y - 4, 3, 6, css(HOLZ[1])); } X.drawImage(polster(4), x - 15, y - 5, 30, 14); };
    for (const [x, y, a] of [[34, 872, 0], [40, 936, 1], [30, 1000, 4], [66, 1062, 3], [508, 890, 2], [516, 960, 4], [500, 1012, 0], [36, 592, 3], [490, 566, 1], [44, 326, 1], [478, 1064, 3]]) wer(x, y, a);
    for (const [x, y] of LATERNEN) { m.re(x - 2, y - 4, 4, 12, css(HOLZ[1])); m.el(x, y - 12, 11, 11, 'rgba(255,196,110,0.35)'); m.el(x, y - 12, 9.4, 9.4, '#8cc6e4'); m.el(x, y - 12, 8, 8, '#ffd890'); m.el(x, y - 11, 4.5, 5, '#fff6c8'); m.el(x, y - 9, 2, 3.4, '#ff9a34'); m.el(x - 4, y - 16, 2.4, 2, '#ffffff'); m.el(x, y - 21, 6, 2.6, '#ffffff'); X.drawImage(polster(4), x - 13, y + 1, 26, 12); }
    // Orgel
    for (let i = 0; i < 26; i++) { const x = 40 + i * 19, b = polster(i % 4); X.drawImage(b, x - b.width / 2, oben(x) - b.height / 2 - 8); } orgelPfeifen(X); for (let i = 0; i < 30; i++) { const x = 44 + i * 16, b = polster([2, 4, 1][i % 3]); X.drawImage(b, Math.round(x - b.width / 2), Math.round(oben(x) - b.height / 2 - 2 + (i % 2) * 5)); }
    for (let y = 1172; y < H; y++) { const t = (y - 1172) / 44; m.re(240, y, 64, 1, 'rgba(255,240,206,' + (t * t * 0.62).toFixed(3) + ')'); }
    gehaeuse(X); return c;
  }

  // ---------- Dinge ----------
  const OFENART = [['#2c6a58', '#48947a', '#78bc9c', '#b8e4c4'], ['#4a5a9c', '#7c90cc', '#b8c8ec', '#f0f4ff'], ['#8c3438', '#bc5244', '#e07c58', '#f8b488'], ['#8a5a20', '#bc8630', '#e4b650', '#fce69c']].map(L => Q(...L));
  const ofenBild = (n, heiss) => stoff('hf_ofen' + n + heiss, () => {
    const m = mal(60, 86, n * 5 + 2), P = OFENART[n], cx = 30, X = m.x, u = 80; const F = [[16, 40, 0.5], [13, 52, 0.15], [18, 32, 0.9], [15, 46, 0.35]][n], [R, h, bauch] = F;
    m.el(cx, u - 1, R + 7, 6, heiss ? 'rgba(90,50,60,0.35)' : 'rgba(30,60,120,0.3)');
    for (let y = u - h; y < u; y++) { const t = (y - u + h) / h, w = R * (0.8 + Math.sin(Math.min(1, t * 1.06) * Math.PI) * 0.2 * (1 + bauch) + (t > 0.9 ? 0.14 : 0)); for (let x = Math.round(cx - w); x < cx + w; x++) { const q = (x + 0.5 - cx) / w, reihe = Math.floor((y - u + h) / 9), sp = Math.floor((Math.asin(Math.max(-1, Math.min(1, q))) / Math.PI + 0.5) * 6 + reihe * 0.5), fuge = ((y - u + h) % 9) < 1, v = 0.52 - q * 0.42 + (fuge ? -0.22 : ((y - u + h) % 9) < 3 ? 0.14 : 0) + (hashI(sp, reihe, n) - 0.5) * 0.2; X.fillStyle = css(kern(P, v, x, y, 0.5)); X.fillRect(x, y, 1, 1); } }
    m.el(cx, u - h, R * 0.92, 5, css(P[3])); m.el(cx, u - h + 1, R * 0.9, 4, css(P[2])); 
    // Rauchrohre: je Ofen anders, wie kleine Pfeifen
    const rohr = (x, y0, y1, w) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { X.fillStyle = css(kern(P, 0.85 - i / w * 0.7, x + i, y, 0.4)); X.fillRect(Math.round(x + i), y, 1, 1); } m.re(x - 1, y0, w + 2, 2, css(P[3])); m.re(x - 1, y0 + 2, w + 2, 1, css(P[0])); };
    if (n === 0) rohr(cx - 4, 18, u - h + 1, 9); else if (n === 1) { rohr(cx - 9, 14, u - h + 1, 6); rohr(cx + 3, 8, u - h + 1, 6); } else if (n === 2) { rohr(cx - 5, 26, u - h + 1, 11); m.re(cx - 9, 22, 19, 5, css(P[1])); m.re(cx - 9, 22, 19, 2, css(P[3])); } else for (const [x, y] of [[-13, 24], [-6, 14], [1, 8], [8, 18]]) rohr(cx + x, y, u - h + 1, 5);
    // Tuer
    const ty = u - 15; m.el(cx, ty, 9.5, 9.5, css(P[0])); m.el(cx, ty, 8, 8, '#2a2030'); if (heiss) { m.el(cx, ty + 1, 7, 6.5, '#d8481c'); m.el(cx, ty + 2, 5.6, 5, '#ff9430'); m.el(cx - 1, ty + 3, 3.6, 3.4, '#ffe27a'); m.el(cx - 1, ty + 4, 1.8, 2, '#fffbe0'); } else { m.el(cx, ty + 3, 5, 3, '#463c50'); } for (const d of [-4, 0, 4]) m.re(cx + d, ty - 7, 1, 14, heiss ? '#7a2a20' : '#5c566c'); m.re(cx - 8, ty, 17, 1, heiss ? '#7a2a20' : '#5c566c');
    if (!heiss) { for (let i = 0; i < 7; i++) m.el(cx - R + 3 + i * R / 3.2, u - h - 1 + Math.abs(i - 3) * 0.8, 5, 4, i % 2 ? '#ffffff' : '#e6f0fc'); for (let i = 0; i < 6; i++) zapfen(m, cx - R + 4 + i * R / 2.8, u - h + 3, 3, 5 + hashI(i, n, 6) * 9); } else { for (const [x, y] of [[-R + 2, 8], [R - 4, 14]]) m.re(cx + x, u - h + y, 2, 5, css(P[3])); }
    return umriss(m.c, heiss ? '#4a1c20' : '#22305c');
  });
  const blockBild = (n) => stoff('hf_block' + n, () => {        // rund geschliffener Klotz, darin ist etwas eingefroren
    const m = mal(40, 48, n + 9), X = m.x; for (let y = 4; y < 44; y++) for (let x = 2; x < 38; x++) { const a = Math.max(0, Math.abs(x - 19.5) - 9), b = Math.max(0, Math.abs(y - 24) - 11); if (a * a + b * b > 72) continue; const top = y < 15, v = (top ? 0.86 : 0.5) - (x - 4) / 34 * 0.3 + (rausch2(x, y, 9, n) - 0.5) * 0.24 + (x + y * 0.6 > 22 && x + y * 0.6 < 27 && !top ? 0.26 : 0); X.fillStyle = css(kern(EIS, v, x, y)); X.fillRect(x, y, 1, 1); }
    const f = 'rgba(22,48,104,0.62)'; if (n === 0) { m.re(14, 24, 12, 4, '#c8923c'); vieleck(m, [[24, 20], [32, 17], [32, 35], [24, 31]], '#e0b050'); m.re(11, 23, 3, 6, '#8a5a20'); m.el(18, 31, 5, 3, f); } else if (n === 1) { m.el(19, 27, 7, 8, '#c04858'); m.re(13, 31, 13, 6, '#a83848'); m.el(27, 27, 3, 5, '#c04858'); m.re(13, 34, 13, 3, '#f4ecec'); } else { m.el(19, 28, 9, 5, '#e08a48'); vieleck(m, [[27, 28], [34, 22], [34, 34]], '#e08a48'); m.px(13, 27, '#2a2030'); }
    X.fillStyle = 'rgba(150,216,240,0.42)'; X.fillRect(6, 16, 28, 22); m.li(9, 18, 9, 34, '#e8fafe'); m.li(11, 18, 11, 25, '#e8fafe'); for (let i = 0; i < 4; i++) m.el(8 + i * 8, 7 + (i % 2), 6, 3.6, '#ffffff'); return umriss(m.c, '#2c5a94');
  });
  const vorhangBild = () => stoff('hf_vorhang', () => {        // Eiszapfen vor der Orgelbank, drei Felder breit
    const m = mal(112, 50, 4); for (let i = 0; i < 17; i++) { const x = 6 + i * 6.25, h = 26 + Math.abs(Math.sin(i * 1.35 + 0.4)) * 17, w = 7.6 - (i % 3); for (let y = 46 - h; y < 47; y++) { const t = (y - 46 + h) / h, q = w / 2 * Math.pow(t, 0.55) + 0.6; for (let a = -q; a < q; a++) m.px(x + a, y, css(kern(PFEIF, 0.5 + (a < 0 ? 0.26 : -0.12) + Math.sin(y / 4 + i) * 0.08, x + a | 0, y | 0, 0.6))); } } for (const [x, y, a, b] of [[8, 45, 10, 4], [27, 46, 12, 4], [48, 45, 11, 4.4], [70, 46, 13, 4], [90, 45, 10, 4.4], [104, 46, 8, 3.6]]) knolle(m, x, y - 1, a, b, WEISS, x, { rausch: 0.15, rau: 0.2 }); return umriss(m.c, '#24508c');
  });
  const DINGART = [3, 5, 0, 1, 2, 0, 4, 1, 5, 2, 0, 6, 3, 1, 5];       // Zapfen, Pfeifenstumpf, Pauke, Schneemann, Notenpult, Kristalle, Kontrabass
  const dingBild = (a, s) => stoff('hf_ding' + a + '_' + s, () => {
    const m = mal(48, 76, s * 3 + a), u = 71, cx = 24; m.el(cx, u - 1, 16, 5, 'rgba(20,60,120,0.3)');
    const schnee = (w, y) => { const L = y > 60 ? [[-0.46, -1, 0.26, 4], [0.5, 0, 0.24, 3.4], [-0.12, 1, 0.4, 5], [0.26, 2, 0.24, 3.6]] : [[-0.34, 0, 0.3, 4], [0.32, 0, 0.3, 4], [0, -1, 0.34, 4.6]]; for (const [a, b, c, d] of L) knolle(m, cx + a * w, y + b - 1, c * w, d, WEISS, s + (a * 9 | 0) + 5, { rausch: 0.15, rau: 0.2 }); };
    if (a === 0) { for (const [x, h, w] of [[-9, 24, 12], [9, 30, 13], [0, 46, 17]]) for (let y = 0; y < h; y++) { const q = w / 2 * Math.pow(y / h, 0.62) + 1; for (let i = -q; i < q; i++) { const v = 0.55 - i / q * 0.36 + Math.sin(y / 5 + s) * 0.07; m.px(cx + x + i, u - h + y, css(kern(EIS, v, cx + x + i | 0, y, 0.6))); } } schnee(30, u - 3); }
    else if (a === 1) { for (let y = u - 44; y < u; y++) for (let i = -9; i < 9; i++) { if (y < u - 38 + Math.abs(i + 2) * 0.7) continue; m.px(cx + i, y, css(kern(PFEIF, 0.42 + 0.46 * Math.exp(-((i / 9 + 0.4) ** 2) / 0.06) - (i > 7 ? 0.2 : 0), cx + i, y, 0.6))); } m.el(cx, u - 38, 9.4, 4, css(PFEIF[5])); m.el(cx, u - 38, 7, 2.6, css(PFEIF[0])); m.re(cx - 5, u - 18, 10, 4, css(PFEIF[0])); vieleck(m, [[cx - 5, u - 18], [cx, u - 28], [cx + 5, u - 18]], css(PFEIF[5])); schnee(26, u - 3); }
    else if (a === 2) { for (let y = u - 28; y < u - 2; y++) { const t = (y - u + 28) / 26, w = 17 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t - 0.2) / 0.85, 2.4))); for (let i = -w; i < w; i++) m.px(cx + i, y, css(kern(Q('#6a3420', '#a85c2c', '#d88c44', '#f4c070', '#ffe8ac'), 0.55 - i / w * 0.4, cx + i | 0, y, 0.6))); } m.el(cx, u - 28, 18, 6, '#8a4a28'); m.el(cx, u - 29, 17, 5.4, '#fdf4e0'); m.el(cx - 3, u - 30, 9, 3, '#ffffff'); for (const x of [-15, 0, 15]) m.re(cx + x - 1, u - 26 + (x ? 0 : 4), 2, 7, '#ffe8ac'); m.el(cx + 5, u - 32, 9, 4, '#ffffff'); schnee(28, u - 2); }
    else if (a === 3) { knolle(m, cx, u - 12, 15, 13, WEISS, s, { rausch: 0.12 }); knolle(m, cx, u - 31, 11, 10, WEISS, s + 1, { rausch: 0.12 }); knolle(m, cx, u - 46, 8, 8, WEISS, s + 2, { rausch: 0.12 }); m.re(cx - 7, u - 58, 14, 6, '#2a2438'); m.re(cx - 10, u - 53, 20, 2, '#2a2438'); m.re(cx - 7, u - 55, 14, 1, '#c85040'); m.re(cx - 4, u - 48, 2, 2, '#2a2438'); m.re(cx + 2, u - 48, 2, 2, '#2a2438'); m.re(cx - 1, u - 45, 6, 2, '#f08a38'); m.re(cx - 9, u - 39, 18, 3, '#c04858'); m.re(cx + 4, u - 38, 4, 9, '#a83848'); m.li(cx + 9, u - 33, cx + 20, u - 47, '#5a3a2c'); m.li(cx + 18, u - 45, cx + 22, u - 56, '#fff4dc'); m.li(cx - 9, u - 33, cx - 19, u - 40, '#5a3a2c'); }
    else if (a === 4) { m.re(cx - 1, u - 32, 3, 30, css(HOLZ[2])); m.li(cx, u - 5, cx - 9, u - 1, css(HOLZ[1])); m.li(cx, u - 5, cx + 9, u - 1, css(HOLZ[1])); vieleck(m, [[cx - 15, u - 50], [cx + 15, u - 50], [cx + 18, u - 28], [cx - 18, u - 28]], css(HOLZ[3])); vieleck(m, [[cx - 12, u - 48], [cx + 12, u - 48], [cx + 14, u - 31], [cx - 14, u - 31]], '#e8f4fc'); for (let i = 0; i < 4; i++) { m.re(cx - 11, u - 45 + i * 4, 22, 1, '#8cb0d4'); m.el(cx - 8 + i * 5, u - 45 + i * 3, 1.6, 1.4, '#2c4a7c'); } schnee(32, u - 50); for (let i = 0; i < 4; i++) zapfen(m, cx - 13 + i * 8, u - 28, 3, 6 + i % 2 * 5); schnee(18, u - 2); }
    else if (a === 5) { for (const [x, h, w, k] of [[-12, 22, 9, -5], [11, 26, 10, 5], [-3, 42, 12, -2], [5, 33, 9, 3]]) { const P = PFEIF; vieleck(m, [[cx + x - w / 2, u - 2], [cx + x - w / 2 + k, u - h + 5], [cx + x + k, u - h], [cx + x + k, u - 2]], css(P[5])); vieleck(m, [[cx + x + k, u - 2], [cx + x + k, u - h], [cx + x + w / 2 + k, u - h + 6], [cx + x + w / 2, u - 2]], css(P[3])); m.li(cx + x + k, u - h, cx + x, u - 3, css(P[6])); } schnee(30, u - 3); }
    else { m.el(cx, u - 14, 14, 13, '#7c4c2c'); m.el(cx, u - 32, 10, 10, '#7c4c2c'); m.el(cx - 2, u - 15, 11, 11, '#a86c3c'); m.el(cx - 2, u - 33, 7, 8, '#a86c3c'); m.el(cx - 5, u - 18, 4, 5, '#d8a060'); m.re(cx - 2, u - 62, 5, 34, '#4a2a20'); m.re(cx - 1, u - 60, 1, 48, '#f4e8c8'); m.re(cx + 1, u - 60, 1, 48, '#f4e8c8'); m.el(cx, u - 63, 4, 4, '#6a3c28'); m.re(cx - 6, u - 24, 2, 7, '#2c1814'); m.re(cx + 5, u - 24, 2, 7, '#2c1814'); m.re(cx - 4, u - 12, 9, 2, '#e8d0a0'); schnee(26, u - 2); m.el(cx - 4, u - 41, 7, 3, '#ffffff'); }
    return umriss(m.c, a === 2 || a === 6 ? '#3a2030' : '#27508c');
  });
  const tafelBild = () => stoff('hf_tafel', () => { const m = mal(44, 52, 3); m.re(20, 28, 5, 20, css(HOLZ[1])); m.re(20, 28, 2, 20, css(HOLZ[4])); for (let y = 6; y < 30; y++) for (let x = 3; x < 41; x++) { const a = Math.max(0, Math.abs(x - 22) - 13), b = Math.max(0, Math.abs(y - 18) - 6); if (a * a + b * b > 30) continue; m.px(x, y, css(kern(HOLZ, 0.72 - (y - 6) * 0.012 + (rausch2(x, y * 4, 9, 2) - 0.5) * 0.3, x, y, 0.5))); } for (const [y, w] of [[13, 24], [17, 20], [21, 22]]) m.re(10, y, w, 1, css(HOLZ[0])); m.el(31, 24, 2, 1.6, css(HOLZ[0])); m.re(32, 17, 1, 7, css(HOLZ[0])); for (let i = 0; i < 6; i++) knolle(m, 7 + i * 6, 6 + Math.abs(i - 2.5) * 0.7, 5, 3.6, WEISS, i, { rausch: 0.1 }); knolle(m, 22, 47, 12, 4, WEISS, 9, { rausch: 0.1 }); return umriss(m.c, '#3a2030'); });
  // Pfuetze je Ofen: der ganze warme Kreis als ein Bild
  const pfuetze = (n) => stoff('hf_pfuetze' + n, () => {
    const [ox, oy] = PL.oefen[n], R = 88, x0 = ox * 32 + 16 - R, y0 = oy * 32 + 16 - R, n2 = netz(8, 9), n1 = netz(32, 5), W1 = Q('#2f7f9c', '#48a0b4', '#6cbcc6', '#9ad6d6', '#c8eee8'), E = wf().EI;
    return formBild(R * 2, R * 2, (a, b) => { const x = a + x0, y = b + y0; if (x < 0 || y < 0 || x >= B || y >= H) return null; const w0 = n2[((y & 255) << 8) | (x & 255)], e = wert(E, x, y) + (w0 - 0.5) * 7; for (const K of KANTE) if (y > K[x] - 6 && y < K[x] + 66) return null; const w = n2[((y & 255) << 8) | (x & 255)], d = Math.hypot(a - R, b - R) + (w - 0.5) * 16; if (d > 84 || e < 2) return null; if (d > 80 || (e < 5 && d < 82)) return [244, 252, 255]; const ring = Math.sin(d / 5.5 + n1[((y & 255) << 8) | (x & 255)] * 8), v = 0.5 + ring * 0.13 + (w - 0.5) * 0.5 + (d > 70 ? 0.16 : 0); if (hashI(x >> 1, y >> 1, 71) > 0.965) return [232, 248, 252]; return kern(W1, v, x, y); });
  });
  const schein = (r, f, a) => stoff('hf_schein' + [r, f, a].join(), () => { const c = document.createElement('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d'), g = x.createRadialGradient(r, r, 2, r, r, r); g.addColorStop(0, 'rgba(' + f + ',' + a + ')'); g.addColorStop(0.45, 'rgba(' + f + ',' + a * 0.45 + ')'); g.addColorStop(1, 'rgba(' + f + ',0)'); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; });
  const wach = (n) => stoff('hf_wach' + n, () => { const c = document.createElement('canvas'); c.width = B; c.height = 260; orgelPfeifen(c.getContext('2d'), n, Q('#5a3a4c', '#a8684c', '#d89a58', '#f4c878', '#ffe6a4', '#fff6d4', '#ffffff')); return c; });
  // Der Aufbau laesst sich in Haeppchen teilen: Wer draussen in der Stadt steht, bei dem malt sich die Halle schon nebenbei. Wer schneller ist, bekommt den Rest auf einmal.
  let WF = null, werk = null; const ruck = () => { werk = werk || grund(); const q = werk.next(); if (q.done) { WF = { EI: q.value.EI, t: q.value }; werk = null; } }, wf = () => { while (!WF) ruck(); return WF; };
  const VORAB = [() => wf(), ...[0, 1, 2, 3, 4, 5].map(n => () => polster(n)), ...[0, 1, 2, 3].map(n => () => { ofenBild(n, 0); }), ...DINGART.map((a, n) => () => dingBild(a, n)), () => { blockBild(0); blockBild(1); vorhangBild(); tafelBild(); }, () => FERTIG || boden()];
  let FERTIG = null; function boden() { const w = wf(); FERTIG = fuelle(w.t); w.t = null; return FERTIG; }
  function nebenbei(i) { setTimeout(() => { if (FERTIG && i < 1) return; if (!WF) { ruck(); nebenbei(0); return; } if (i < VORAB.length) { VORAB[i](); nebenbei(i + 1); } }, 40); }
  function teile(k) {
    if (!k.teile || !k.teile.hf) k.teile = { hf: 1, boden: [FERTIG || boden()], dinge: [] };
    const d = [], fuss = (b, x, y, dx, dy) => d.push({ y: y * 32 + 30, x: x * 32 + 16 - (b.width >> 1) + (dx || 0), t: y * 32 + 32 - b.height + (dy || 0), b });
    PL.oefen.forEach(([x, y], n) => { const h = an(n); if (h) { d.push({ y: -9, x: x * 32 + 16 - 88, t: y * 32 + 16 - 88, b: pfuetze(n) }, { y: -8, x: 0, t: 0, b: wach(n) }, { y: 1e6, x: x * 32 + 16 - 110, t: y * 32 - 104, b: schein(110, '255,150,60', 0.42) }); } fuss(ofenBild(n, h ? 1 : 0), x, y, 0, 6); });
    PL.bloecke.forEach(([x, y, w], n) => { if (w.some(an) || y === 9) return; fuss(blockBild(n % 3), x, y); }); if (!an(3)) d.push({ y: 9 * 32 + 30, x: 272 - 56, t: 10 * 32 - 48, b: vorhangBild() });
    PL.dinge.forEach(([x, y], n) => fuss(dingBild(DINGART[n], n), x, y, 0, 4));
    for (const s in k.schilder) { const [x, y] = s.split(',').map(Number); fuss(tafelBild(), x, y, 0, 2); } for (const i of k.items) if (k.z[i.y][i.x] === 'T') fuss(zubehoer('beutel'), i.x, i.y, 0, -4);
    LATERNEN.forEach(([x, y]) => d.push({ y: 1e6, x: x - 60, t: y - 72, b: schein(60, '255,180,90', 0.3) }));
    if (SP && SP.flags.zeichen_frost) for (let n = 0; n < 4; n++) if (!an(n)) d.push({ y: -8, x: 0, t: 0, b: wach(n) });
    k.teile.dinge = d; k.neu = false; return k.teile;
  }
  { const alt = kartenTeile; kartenTeile = function (k) { return k.id !== ID ? alt(k) : k.teile && k.teile.hf && !k.neu ? k.teile : teile(k); }; }

  // ---------- Stand der Oefen auf die Karte legen ----------
  function stelle(k) { for (const [x, y, w] of PL.eis) k.z[y][x] = w.some(an) ? ':' : '%'; for (const [x, y, w] of PL.bloecke) k.z[y][x] = w.some(an) ? '_' : 'K'; k.neu = true; }
  { const alt = betreten; betreten = function (id, k) { if (!FERTIG && k.tueren && k.tueren.includes(ID)) nebenbei(0); if (id === ID) { stelle(k); k.musik = SP.flags.zeichen_frost ? 'frostorgel2' : 'frostorgel'; } alt(id, k); }; }

  // ---------- Kampf: vor den Pfeifen, auf dem Eis ----------
  function kampfplatz() {
    const T = tuch(480, 232), n1 = netz(32, 5), n2 = netz(8, 9), WA = Z32(WAND), EI = Z32(EIS), N = (A, x, y) => A[(y & 255) << 8 | (x & 255)]; for (let y = 0; y < 232; y++) for (let x = 0; x < 480; x++) { if (y < 100) { const d = Math.hypot((x - 240) / 250, (y - 74) / 110); T.set(x, y, k32(WA, 0.92 - d * 0.8 + (N(n1, x, y) - 0.5) * 0.3, x, y, 0.8)); } else { const z = 1 / (0.12 + (y - 100) / 132), u = (x - 240) * z, v = z * 60, a = N(n1, u + 900 | 0, v * 2 | 0) * 0.6 + N(n2, u + 900 | 0, v * 3 | 0) * 0.4, zug = Math.sin((u + v * 3) / 26); T.set(x, y, k32(EI, 0.42 + (a - 0.5) * 0.6 + (zug > 0.8 ? (zug - 0.8) : 0) + (y < 112 ? 0.2 : 0), x, y, 0.8)); } }
    const c = T.bild(), X = c.getContext('2d'), m = malAuf(X, 9); for (const q of [0, 1]) for (let i = 0; i < 23; i++) { if (i % 2 !== q) continue; const x = 10 + i * 21, l = 62 + Math.cos((i - 11) / 3.2) * 20 + (i % 3) * 5; pfeife(X, x, -8, l, 15 + (i % 4) * 4, an(i % 4) ? Q('#5a3a4c', '#a8684c', '#d89a58', '#f4c878', '#ffe6a4', '#fff6d4', '#ffffff') : PFEIF, i + 1); }
    for (let i = 0; i < 34; i++) { const b = polster(i % 6), y = 98 + (i % 3) * 3; X.drawImage(b, i * 15 - 18, y - b.height / 2, b.width * 0.8, b.height * 0.7); }
    const scholle = (cx, cy, rx, ry) => { m.el(cx + 3, cy + 8, rx + 4, ry, 'rgba(16,50,110,0.4)'); m.el(cx, cy + 6, rx, ry, '#5c8cc4'); m.el(cx, cy + 3, rx, ry, '#8cb4dc'); const U = Z32(TRITT), S = tuch(rx * 2, ry * 2); for (let y = 0; y < ry * 2; y++) for (let x = 0; x < rx * 2; x++) { const a = (x - rx) / rx, b = (y - ry) / ry, d = a * a + b * b; if (d > 1) continue; S.set(x, y, k32(U, 0.92 - d * 0.28 + (N(n2, x, y * 2) - 0.5) * 0.4 - b * 0.08, x, y, 0.8)); } X.drawImage(S.bild(), cx - rx, cy - ry); }; scholle(356, 124, 92, 17); scholle(120, 228, 116, 23);
    return c;
  }
  { const alt = kampfHintergrund; kampfHintergrund = function (n) { return modus !== 'titel' && W && W.karte.id === ID ? stoff('hf_kampf' + [0, 1, 2, 3].map(q => an(q) ? 1 : 0).join(''), kampfplatz) : alt(n); }; }

  // ---------- Bewegung: Flocken, Funkeln, Dampf, Noten ----------
  const teilchen = (x, y, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); };
  function luft(k, kx, ky) {
    const X0 = kx / 2, Y0 = ky / 2, w = (v, n) => ((v % n) + n) % n, frei = SP.flags.zeichen_frost;
    if (ky < 330) { const p = 0.05 + 0.02 * Math.sin(bildNr / 70); for (let i = 0; i < 5; i++) { const a = (i - 2) * 26 + Math.sin(bildNr / 190 + i) * 5; ctx.fillStyle = frei ? 'rgba(255,226,150,' + (p * 1.5).toFixed(3) + ')' : 'rgba(190,236,255,' + p.toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(136 - X0 + a * 0.2 - 3, 50 - Y0); ctx.lineTo(136 - X0 + a * 0.2 + 3, 50 - Y0); ctx.lineTo(136 - X0 + a * 1.7 + 15, 205 - Y0); ctx.lineTo(136 - X0 + a * 1.7 - 15, 205 - Y0); ctx.fill(); } }
    for (let i = 0, N = BILD.n(20); i < N; i++) { const a = hashI(i, 1, 91), b = hashI(i, 2, 91), x = w(a * BILD.x(250) + Math.sin(bildNr / 50 + i) * 9 - X0, BILD.x(250)) - 5, y = w(b * BILD.y(170) + bildNr * (0.1 + a * 0.14) - Y0, BILD.y(170)) - 5; teilchen(x, y, i % 4 ? 1 : 1.5, i % 4 ? 1 : 1.5, 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(bildNr / 30 + i * 2)).toFixed(2) + ')'); }
    for (let y = Math.max(0, ky >> 5); y < k.h && y * 32 < ky + BILD.h; y++) for (let x = Math.max(0, kx >> 5); x < k.w && x * 32 < kx + BILD.b; x++) {
      const c = k.z[y][x], h = hashI(x, y, 311); if (c === '%' && h > 0.7) { const p = Math.sin(bildNr / 26 + h * 90); if (p > 0.75) { const a = x * 16 + 3 + hashI(x, y, 313) * 10 - X0, b = y * 16 + 3 + hashI(x, y, 314) * 10 - Y0, l = (p - 0.72) * 9; teilchen(a - l / 2, b, l + 0.5, 0.5, '#fff'); teilchen(a, b - l / 2, 0.5, l + 0.5, '#fff'); } }
      else if (c === ':' && h > 0.45) { const t = (bildNr / 130 + h * 7) % 1, a = x * 16 + 8 - X0 + Math.sin(t * 5 + h * 9) * 2, b = y * 16 + 8 - Y0 - t * 14; ctx.fillStyle = 'rgba(244,252,255,' + (0.26 * Math.sin(t * Math.PI)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(a, b, 2 + t * 4, 1.4 + t * 2.6, 0, 0, 7); ctx.fill(); }
    }
    PL.oefen.forEach(([x, y], n) => { if (!an(n)) return; const a = x * 16 + 8 - X0, b = y * 16 + 6 - Y0, f = 0.06 + 0.035 * Math.sin(bildNr / 7 + n * 2) + 0.02 * Math.sin(bildNr / 3.3); if (a < -60 || a > BILD.x(300) || b < -70 || b > BILD.y(230)) return; ctx.globalAlpha = Math.max(0, f * 4); ctx.drawImage(schein(64, '255,170,70', 0.5), a - 24, b - 20, 48, 48); ctx.globalAlpha = 1; for (let i = 0; i < 4; i++) { const t = (bildNr / 110 + i / 4) % 1, r = 1.4 + t * 3.4; ctx.fillStyle = 'rgba(240,242,250,' + (0.24 * (1 - t) * Math.min(1, t * 5)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(a + Math.sin(t * 6 + i + n) * 2 + t * 5, b - 32 - t * 18, r, r * 0.8, 0, 0, 7); ctx.fill(); } });
    for (let n = 0; n < 4; n++) if (an(n) || frei) for (let i = 0; i < (frei ? 3 : 2); i++) { const L = PFEIFEN.filter(p => p[3] === n), p = L[(i * 2 + n + Math.floor((bildNr / 220 + i * 0.37 + n * 0.21))) % L.length], t = (bildNr / 220 + i * 0.37 + n * 0.21) % 1, a = p[0] / 2 - X0 + Math.sin(t * 7 + i) * 4, b = p[1] / 2 - 18 - Y0 - t * 34; if (b < -10 || b > BILD.y(170)) continue; const f = 'rgba(255,238,170,' + (0.9 * Math.sin(t * Math.PI)).toFixed(2) + ')'; teilchen(a, b, 2.5, 2, f); teilchen(a + 2, b - 5, 0.5, 6, f); teilchen(a + 2, b - 5, 2, 1, f); }
    const T = W.hfTau; if (T) { T.t++; const [x, y] = PL.oefen[T.n], a = x * 16 + 8 - X0, b = y * 16 + 8 - Y0, q = T.t / 34; if (q >= 1) W.hfTau = null; else { ctx.strokeStyle = (T.an ? 'rgba(255,210,130,' : 'rgba(226,248,255,') + (0.9 * (1 - q)).toFixed(2) + ')'; ctx.lineWidth = 2.5 * (1 - q) + 0.5; ctx.beginPath(); ctx.ellipse(a, b, (T.an ? q : 1 - q) * 44, (T.an ? q : 1 - q) * 42, 0, 0, 7); ctx.stroke(); } }
    if (W.hfGlanz > 0) { W.hfGlanz--; ctx.fillStyle = 'rgba(255,240,190,' + (Math.sin(Math.min(1, W.hfGlanz / 90) * Math.PI) * 0.4).toFixed(3) + ')'; BILD.decke(); }
    ctx.drawImage(stoff('hf_rahmen', () => { const c = document.createElement('canvas'); c.width = 240; c.height = 160; const x = c.getContext('2d'), g = x.createRadialGradient(120, 80, 70, 120, 80, 150); g.addColorStop(0, 'rgba(10,14,48,0)'); g.addColorStop(1, 'rgba(10,14,48,0.42)'); x.fillStyle = g; x.fillRect(0, 0, 240, 160); return c; }), 0, 0, BILD.gb, BILD.gh);
  }
  { const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) { if (k.id === ID) luft(k, kx, ky); alt(k, kx, ky, dunkel); }; }

  // ---------- Lied: hoert kurz vor dem Schlusston auf. Erst wenn die Orgel aufgetaut ist, kommt er ----------
  Object.assign(LIEDER, {
    frostorgel: { t: 250, n: [62, 0, 69, 0, 65, 0, 62, 0, 61, 0, 62, 64, 65, 0, 0, 0, 67, 0, 65, 64, 62, 0, 65, 0, 64, 0, 62, 0, 61, 0, 0, 0], b: [50, 46, 43, 45] },
    frostorgel2: { t: 230, n: [62, 0, 69, 0, 65, 0, 62, 0, 61, 0, 62, 64, 65, 0, 69, 0, 70, 0, 69, 67, 65, 0, 64, 0, 62, 0, 61, 0, 62, 0, 66, 0], b: [50, 46, 43, 38] },
  });

  // ---------- Ereignisse ----------
  const TON = [50, 57, 62, 65], AN = ['Fump! Der grüne Ofen brennt. Rundherum gluckst es.', 'Fump! Der weiße Ofen brennt. Das Eis zieht sich beleidigt zurück.', 'Fump! Der rote Ofen brennt. Es riecht nach heißem Handschuh.', 'Fump! Der goldene Ofen brennt.'], AUS = ['Zisch. Ofen aus. Es friert sofort wieder zu.', 'Zisch. Ofen aus. Das Eis kommt zurück und grinst.', 'Zisch. Ofen aus. Alles wieder glatt.', 'Zisch. Ofen aus.'];
  const DINGTEXT = [['Ein Eiszapfen, der von unten wächst. Er hat das Konzept nicht verstanden und ist trotzdem etwas geworden.'], ['Eine abgebrochene Orgelpfeife. Du klopfst. Sie sagt: „Fis.“ Mehr hat sie nie gesagt.'], ['Eine Pauke, randvoll mit Schnee. Beim Draufhauen macht sie „pff“.'], ['Ein Schneemann mit Taktstock. Er dirigiert seit Jahren, und niemand spielt. Er hält es für eine sehr lange Pause.'], ['Ein Notenpult, gefroren mitten im Umblättern. Auf dem Blatt steht: „Hier bitte warten.“'], ['Eiskristalle. Wenn man dagegen haucht, klingen sie wie ein Glas, das sich entschuldigt.'], ['Ein Kontrabass steckt bis zum Bauch im Eis. Daran hängt ein Zettel: „Bitte nicht nachstimmen. Er meint das so.“']];
  Object.assign(EREIGNIS, {
    async hfOfen(x, y) {
      const n = PL.oefen.findIndex(o => o[0] === x && o[1] === y), k = W.karte, flag = 'hf_ofen' + (n + 1); if (n < 0) return;
      if (!SP.flags.hf_gelernt) { SP.flags.hf_gelernt = 1; await sag('Ein runder Kachelofen, eiskalt. Daneben liegt Holz. Du legst zwei Scheite nach, und der Ofen räuspert sich.'); }
      const heiss = !an(n); if (heiss) SP.flags[flag] = 1; else delete SP.flags[flag]; stelle(k); W.hfTau = { n, t: 0, an: heiss };
      if (heiss) { ton(33, 0.3, 'triangle', 0.1); staub(x, y, 10, ['#ffd27a', '#ff9430', '#fff2c0'], 1.2); await pause(10); ton(TON[n], 1.6, 'square', 0.045); ton(TON[n] + 12, 1.6, 'triangle', 0.06); } else { ton(84, 0.5, 'sawtooth', 0.02); staub(x, y, 10, ['#ffffff', '#c8ecfa'], 0.8); await pause(10); ton(TON[n] - 1, 0.7, 'triangle', 0.05); }
      await pause(14); if (heiss && n === 3 && !SP.flags.hf_vorhang) { SP.flags.hf_vorhang = 1; await klaenge([62, 65, 69], 0.7, 'square', 8); await sag('Der Vorhang aus Eiszapfen vor der Orgel tropft, knackt und verbeugt sich. Dann ist er eine Pfütze.'); return; }
      if (heiss && !SP.flags.hf_ton) { SP.flags.hf_ton = 1; await sag('Fump! Der Ofen brennt. Rundherum taut es, zwei Schritte weit. Ganz oben brummt eine Pfeife, als hätte sie jemand geweckt.'); return; }
      kurzmeldung((heiss ? AN : AUS)[n]);
    },
    async hfDing(x, y) { const i = PL.dinge.findIndex(d => d[0] === x && d[1] === y), a = DINGART[i]; if (a === undefined) return; ton([72, 66, 38, 60, 64, 84, 31][a], 0.5, a === 2 ? 'sine' : 'triangle', 0.07); await sag(DINGTEXT[a][0]); },
    async hfPfeife(x) { const wach = an(x < 6 ? 0 : 1) || SP.flags.zeichen_frost; ton(wach ? 45 + (x % 5) * 3 : 80, wach ? 1.2 : 0.1, 'square', wach ? 0.05 : 0.02); await sag(wach ? 'Die Pfeife ist lauwarm und summt vor sich hin. Sie probt.' : 'Pfeifen aus Eiszapfen, so dick wie Regentonnen. In jeder steckt noch ein halber Ton.'); },
    async hfTasten() { await sag('Tasten aus Eis. Auf einem Schild steht: „Nur mit Handschuhen üben. Nach dem Üben Finger zählen.“'); },
    async hfZapf() {
      const Z = 'Kantor Zapf'; if (fl('zeichen_frost')) return rede(['Die Leute sind nach Hause gegangen. Ein wenig steif. Einer hat gefragt, ob es eine Zugabe gibt.', 'Die Öfen lasse ich an. Oder aus. Ich höre dir einfach gern beim Rutschen zu.'], Z);
      await rede(['Psst! Hörst du das? Genau. Nichts. Vor elf Jahren ist die Orgel eingefroren. Mitten im Lied, einen Ton vor dem Schluss.', 'Die halbe Stadt hielt den Atem an. Ein paar sitzen noch da, unter dem Schnee. Sehr höfliches Publikum.', 'Ich bin Zapf, Kantor und Hüter von Hohenfrost. Mir fehlt genau ein Ton. Vielleicht steckt er in dir. Lass hören!'], Z);
      const sieg = await kampf(hallenTeam(30, [['Walrox', -2], ['Frostkern', -1], ['Eisfrack', 0], ['Orgelwind', 1]]), { name: 'Hüter Zapf', geld: 2700, lied: 'halle' }); if (!sieg) return;
      await rede('Warte. Nicht bewegen. Da. DA ist er!', Z); W.hfGlanz = 150; ruettle(60, 0.03); for (const t of [38, 50, 57, 62, 66, 69, 74]) { ton(t, 3.2, 'square', 0.04); ton(t, 3.2, 'triangle', 0.05); await pause(7); } await pause(90);
      await verleiheZeichen('zeichen_frost', 'Reifzeichen'); W.karte.musik = 'frostorgel2'; W.karte.neu = true; lied('frostorgel2');
      await rede(['Das war er. Der Schlusston. So lange habe ich darauf gewartet, und er war ein bisschen zu tief.', 'Weißt du, was auf dem Notenblatt steht? Kein Name. Nur: „Für drei, die schlafen. Bitte nicht zu laut.“', 'Ich dachte immer, damit sind die Leute in der letzten Reihe gemeint.'], Z);
    },
  });
}
// Anmeldung der Halle: Menü, Tagebuch, Karte und Rat der Hüter zählen sie damit von allein mit
ZEICHEN.push({ name: 'Reifzeichen', biotop: 'Frostkamm', bild: 'frost', wer: 'Kantor Zapf', look: 'hf_zapf', ort: 'Hohenfrost', karte: 'hohenfrost', wo: 'In Hohenfrost steht eine Orgel aus Eis. Kantor Zapf fehlt noch genau ein Ton.', ratText: 'Das Feuer brummt ein tiefes D. Ich setze mich lieber nicht zu nah heran. Meine Orgel mag das nicht.' });
