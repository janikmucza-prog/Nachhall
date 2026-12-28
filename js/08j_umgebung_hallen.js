'use strict';
// ===================================================================
// NACHHALL  -  Die gemalte Umgebung der Hallen und des Kaufhauses Allerlei, dazu vier ältere Räume. Früher lag dort nur Schwarz.
// Eingehängt wird über UMGEBUNG aus js/08j_umgebung.js, von dort kommen auch die Malhelfer (MALZEUG.UMFELD).
// Diese Räume malen ihr Dunkel selbst mit. Darum liegt das Bild darüber (darueber: true) und deckt nur, was im fertigen Raumbild Leere ist: am Raum bleibt jeder Punkt, wie er war.
// Alle Orte zählen wie im Bild, 0,0 ist links oben. Die Hallen brauchen keinen Rand außerhalb der Karte (rand: [0, 0]), die Kamera hält dort an.
// ===================================================================
{
const { MALZEUG } = window.AR_PRUEFUNG, { Blatt, rausch2, P3, klemm, weich } = MALZEUG, { misch, mod, stempel, klein, lichtpunkt } = MALZEUG.UMFELD;
const DU = [34, 30, 42];      // Umrissfarbe für kleine Dinge, nie ganz schwarz

// ---------- Wo ist Leere? ----------
// Abstand zum Raum in Drittelpunkten, wie abstand aus den Malhelfern, nur flacher gebaut: diese Räume haben eine Million Punkte
function weite(A, B, H) {
  const D = new Uint16Array(B * H), V = 30000;
  for (let y = 0, i = 0; y < H; y++) { let l = V, nw = V, n = y ? D[i - B] : V; for (let x = 0; x < B; x++, i++) { const ne = y && x < B - 1 ? D[i - B + 1] : V; if (A[i]) l = 0; else { l += 3; const a = n + 3, c = (nw < ne ? nw : ne) + 4; if (a < l) l = a; if (c < l) l = c; if (l > V) l = V; D[i] = l; } nw = n; n = ne; } }
  for (let y = H - 1, i = B * H - 1; y >= 0; y--) { const u0 = y < H - 1; let l = V, so = V, u = u0 ? D[i + B] : V; for (let x = B - 1; x >= 0; x--, i--) { const sw = u0 && x ? D[i + B - 1] : V; let d = D[i]; if (d) { l += 3; const a = u + 3, c = (so < sw ? so : sw) + 4; if (l < d) d = l; if (a < d) d = a; if (c < d) d = c; D[i] = d; } l = d; so = u; u = sw; } }
  return D;
}
// Würfeln auf Vorrat, für alles, was je Punkt gefragt wird
let WURF = null; const wurf = (i, j, s) => { if (!WURF) { WURF = new Float32Array(65536); for (let q = 0; q < 65536; q++) WURF[q] = hashI(q & 255, q >> 8, 77); } return WURF[(i + s * 53 & 255) | (j + s * 19 & 255) << 8]; };
// Das fertige Raumbild als Zahlen: ein Wert je Punkt, 0xBBGGRR. Außerhalb der Karte und wo nichts gemalt ist, steht -1
function bildpunkte(k, B, H, ox, oy) { const c = kartenTeile(k).boden[0], w = c.width, h = c.height, p = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), P = new Int32Array(B * H).fill(-1); for (let y = 0; y < h; y++) { if (y + oy >= H) break; for (let x = 0, i = (y + oy) * B + ox, q = y * w, n = Math.min(w, B - ox); x < n; x++, i++, q++) { const v = p[q]; if (v >>> 24 > 8) P[i] = v & 0xffffff; } } return P; }
// leer ist entweder eine Farbe 0xBBGGRR, die nur in der Leere vorkommt, oder leer(r, g, b) sagt, welche Farben dazugehören. Dann zählt nur, was vom Bildrand her zusammenhängt,
// von = welche Ränder. So bleibt jeder dunkle Fleck im Raum unberührt
function leere(P, B, H, leer, von) {
  const N = B * H, T = new Uint8Array(N); let v0 = -2, l0 = 1; if (typeof leer === 'number') { for (let i = 0; i < N; i++) T[i] = P[i] === leer ? 0 : 1; return { A: T, P, D: weite(T, B, H) }; }
  // 1 = Raum, 2 = könnte Leere sein, 0 = Leere
  for (let i = 0; i < N; i++) { const v = P[i]; if (v !== v0) { v0 = v; l0 = v < 0 || leer(v & 255, v >> 8 & 255, v >> 16) ? 2 : 1; } T[i] = l0; }
  const an = (i, r) => { if (T[i] === 2 && von.includes(r)) T[i] = 0; }; for (let y = 0; y < H; y++) { an(y * B, 'l'); an(y * B + B - 1, 'r'); } for (let x = 0; x < B; x++) { an(x, 'o'); an(N - B + x, 'u'); }
  for (let n = 0; n < 3; n++) { let neu = 0; for (let i = 1; i < N; i++) if (T[i] === 2 && (T[i - 1] === 0 || (i >= B && T[i - B] === 0))) { T[i] = 0; neu++; } for (let i = N - 2; i >= 0; i--) if (T[i] === 2 && (T[i + 1] === 0 || (i < N - B && T[i + B] === 0))) { T[i] = 0; neu++; } if (!neu) break; }
  return { A: T, P, D: weite(T, B, H) };
}
// Weiches Rauschen auf Vorrat: eine Kachel, einmal gerechnet, dann nur noch nachgeschlagen
const kachel = (s, n) => { const S = s < 30 ? 8 : 9, G = 1 << S, M = G - 1, p = Math.max(2, Math.round(G / s)); let T = null; const bau = () => { T = new Float32Array(G * G); const X = new Int16Array(G), F = new Float32Array(G), K = new Float32Array(p * p); for (let i = 0; i < p * p; i++) K[i] = hashI(i % p, i / p | 0, n + 300); for (let i = 0; i < G; i++) { const u = i / G * p; X[i] = u | 0; const f = u - X[i]; F[i] = f * f * (3 - 2 * f); } for (let y = 0, i = 0; y < G; y++) { const a = X[y] * p, b = (X[y] + 1) % p * p, g = F[y]; for (let x = 0; x < G; x++, i++) { const c = X[x], e = (c + 1) % p, f = F[x], o = K[a + c] + (K[a + e] - K[a + c]) * f, u = K[b + c] + (K[b + e] - K[b + c]) * f; T[i] = o + (u - o) * g; } } return T; }; return (x, y) => (T || bau())[(y & M) << S | x & M]; };
// Grund malen: fn(x, y, d) mit d = Abstand zum Raum
const grund = (b, U, fn) => { const d = new Uint32Array(b.d.buffer, b.d.byteOffset, b.w * b.h), A = U.A, D = U.D; for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) { if (A[i]) continue; const c = fn(x, y, D[i] / 3); d[i] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; } };
// Schluss: der Raum bleibt frei, an seinem Rand liegt ein weicher Schatten von n Punkten. Wo das Raumbild gar nichts hat, wird statt durchsichtig dunkler gemalt
const schluss = (b, U, n) => { const d = b.d, L = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) L[i] = weich(0.12 + i / (n * 3) * 0.88); for (let i = 0, p = 0; i < U.A.length; i++, p += 4) { if (U.A[i]) { d[p + 3] = 0; continue; } const e = U.D[i]; if (e >= n * 3) continue; const q = L[e]; if (U.P && U.P[i] < 0) { d[p] = 10 + (d[p] - 10) * q; d[p + 1] = 18 + (d[p + 1] - 18) * q; d[p + 2] = 26 + (d[p + 2] - 26) * q; } else d[p + 3] = 255 * q; } return b; };
const ab = (b, U, x, y) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : U.D[y * b.w + x] / 3; };
// lockere Reihen von Plätzen in der Leere, mindestens nah Punkte vom Raum weg
const plaetze = (b, U, gx, gy, s, nah) => { const L = []; for (let j = 0; j * gy < b.h + gy; j++) for (let i = 0; i * gx < b.w + gx; i++) { const x = i * gx + (j & 1) * gx / 2 + (hashI(i, j, s) - 0.5) * gx * 0.6, y = j * gy + (hashI(i, j, s + 1) - 0.5) * gy * 0.6; if (ab(b, U, klemm(x, 0, b.w - 1), klemm(y, 0, b.h - 1)) > nah) L.push([x, y, hashI(i, j, s + 2)]); } return L; };
const raum = (id, leer, von, saum, fn) => { UMGEBUNG[id] = { darueber: true, rand: [0, 0], malen(k, B, H, ox, oy) { const b = new Blatt(B, H), U = leere(bildpunkte(k, B, H, ox, oy), B, H, leer, von); fn(b, U, B, H, ox, oy); return schluss(b, U, saum); } }; };

// ===================================================================
// Die Drehmühle: ringsum die hölzerne Bühne der Mühle, dahinter das Kornfeld. Der Wind hat Wirbel hineingekämmt, alle mit der Uhr
// ===================================================================
{
  const KO = P3('#5a4020', '#76562a', '#927036', '#aa8844', '#c0a058', '#d4ba78'), HO = P3('#3a2820', '#543a2a', '#6e4e36', '#886446', '#a27e5a', '#bc9a74'), MO = P3('#6a2420', '#8a3228', '#a84634', '#c06048'), BL = P3('#2c3c6a', '#3c5288', '#5470a4', '#7a92bc'), ST = P3('#6e5026', '#8c6a32', '#a88442', '#c09e58', '#d6ba7a');
  const garbe = klein(30, 40, [62, 44, 26], (s) => { s.form(0, 0, 30, 40, (x, y) => { const t = y / 38, br = t < 0.55 ? 13 - t * 15 : 4.8 + (t - 0.55) * 19, a = (x - 14.5) / br; return Math.abs(a) > 1 || y > 37 || (y < 5 && hashI(x, 3, 7) > 0.2 + y * 0.18) ? null : tonVon(ST, 0.56 - a * 0.2 + (t < 0.3 ? 0.14 : 0) + (Math.abs(y - 21) < 2 ? -0.34 : 0) + (rausch2(x * 2.2 - a * 6, y / 6, 2.4, 4) - 0.5) * 0.4, x, y, 0.5); }); });
  const blume = (P) => klein(9, 13, null, (s) => { s.re(4, 6, 1, 7, KO[1]); s.kugel(4.5, 4, 3.6, 3.2, P, { v: 0.14, rausch: 0.1 }); s.re(4, 4, 1, 1, DU); });
  const r2 = kachel(2.4, 4), r70 = kachel(70, 5), r7 = kachel(7, 3), r5 = kachel(5, 8);
  // Der Umriss kommt aus dem Bauplan der Mühle: zwei Kreise um 400, 464, der obere um die Wandhöhe 60 versetzt, dazwischen gerade
  UMGEBUNG.halle_heide = { darueber: true, rand: [0, 0], malen(k, B, H) {
    const cx = 400, cy = 464, b = new Blatt(B, H), A = new Uint8Array(B * H), D = new Uint16Array(B * H), U = { A, D };
    for (let y = 0, i = 0; y < H; y++) { const dy = y + 0.5 - cy, v = dy > 0 ? dy : dy < -60 ? dy + 60 : 0; for (let x = 0; x < B; x++, i++) { const dx = x + 0.5 - cx, d = Math.sqrt(dx * dx + v * v) - 393; if (d < 0) A[i] = 1; else D[i] = d * 3; } }
    const FM = kartenTeile(k).boden[0].getContext('2d').getImageData(360, 850, 80, 14).data; for (let i = 0; i < 1120; i++) if (FM[i * 4] > 60) { A[(850 + (i / 80 | 0)) * B + 360 + i % 80] = 1; D[(850 + (i / 80 | 0)) * B + 360 + i % 80] = 0; }      // die Fußmatte ragt über die Schwelle
    grund(b, U, (x, y, d) => {
      const dx = x - cx, dy = y - 434, w = Math.atan2(dy, dx);
      if (d < 30) {      // die umlaufende Bühne: Bretter wie Strahlen, außen ein Balken
        if (d > 24) return tonVon(HO, 0.66 - (d - 24) * 0.05 - (dx + dy) / 2600, x, y, 0.4); const u = w * 47, n = Math.floor(u), q = u - n; return tonVon(HO, 0.44 + (hashI(n, 3, 5) - 0.5) * 0.18 + (q < 0.12 ? -0.24 : q < 0.24 ? 0.08 : 0) - (d < 8 ? 0.1 : 0) + (r2(q * 6 + n * 9, d / 5) - 0.5) * 0.14, x, y, 0.5);
      }
      if (d < 38) return tonVon(KO, 0.12, x, y, 0.6);      // Schatten der Bühne
      const r = Math.sqrt(dx * dx + dy * dy), sp = Math.sin(w * 5 + r / 27 + r70(x, y) * 2.4), halm = r7(r * 0.9 - w * 70 + 900, w * 260 + r * 0.5 + 900), m = r5(x, y);
      return tonVon(KO, 0.4 + sp * 0.17 + (halm - 0.5) * 0.34 + (m > 0.72 ? 0.12 : 0) - (d < 60 ? (60 - d) * 0.004 : 0), x, y, 0.6);
    });
    // Geländer aus runden Pfosten und Tau
    for (let i = 0; i < 80; i++) { const w = i / 80 * 6.2832 + 0.02, dy = Math.sin(w) < 0 ? -60 : 0, x = cx + Math.cos(w) * 420, y = cy + Math.sin(w) * 420 + dy; if (x < -8 || y < -4 || x > B + 8 || y > H + 14 || ab(b, U, klemm(x, 0, B - 1), klemm(y, 0, H - 1)) < 12) continue; const X = cx + Math.cos(w + 0.0785) * 420, Y = cy + Math.sin(w + 0.0785) * 420 + dy; b.schlauch([[x, y - 11], [(x + X) / 2, (y + Y) / 2 - 7], [X, Y - 11]], [1.2, 1.2], ST, { rausch: 0, v: 0.04 }); b.schlauch([[x, y + 2], [x, y - 13]], [3, 2.6], HO, { v: 0.14 }); }
    const F = [blume(MO), blume(BL), blume(MO)]; for (const [x, y, h] of plaetze(b, U, 13, 11, 71, 44)) if (rausch2(x, y, 46, 9) > 0.6 && h < 0.7) stempel(b, F[(h * 30 | 0) % 3], x, y + 6);
    for (const [x, y] of [[46, 66], [24, 84], [74, 82], [752, 58], [776, 78], [730, 80], [28, 812], [54, 826], [22, 836], [770, 800], [744, 822], [780, 830]]) { b.schatten(x + 5, y - 1, 16, 5, 0.34); stempel(b, garbe, x, y); }
    return schluss(b, U, 9);
  } };
}

// ===================================================================
// Der Flügelkopf: ganz oben in der Mühle. Draußen rollt sich der Abendwind zu Schnecken, Drachen stehen darin, und weit unten liegt die Heide
// ===================================================================
{
  const HI = P3('#7a4e62', '#96606a', '#b07870', '#c49078', '#d2a686', '#dcba98'), WO = P3('#a86e70', '#be8678', '#d09e86', '#deb698', '#e8caae', '#f0dcc4'), FE = P3('#5a4650', '#6e5450', '#826650', '#947a54', '#a68e62');
  const D3 = [P3('#5e2c34', '#844040', '#a85a4c', '#c27a60', '#d49c80'), P3('#2c4258', '#3e5e74', '#547c8e', '#7498a2', '#9ab4b4'), P3('#6a4a20', '#8c662c', '#ae8640', '#c8a45c', '#dabf82')];
  const drachen = (P, r, n) => klein(r * 2 + 4, Math.round(r * 2.5) + 4, misch(P[0], DU, 0.4), (s) => { const cx = r + 2, cy = r * 0.95 + 2; s.form(0, 0, s.w, s.h, (x, y) => { const a = (x + 0.5 - cx) / r, c = y + 0.5 < cy ? (cy - y - 0.5) / (r * 0.95) : (y + 0.5 - cy) / (r * 1.5); if (Math.abs(a) + c > 1) return null; if (Math.abs(a) < 0.07 || Math.abs(y - cy) < 0.8) return P[0]; return tonVon(D3[(n + ((a < 0) === (y < cy) ? 0 : 2)) % 3], 0.62 - a * 0.12 - (y - cy) / r * 0.08, x, y, 0.4); }); });
  const r9 = kachel(9, 4), r60 = kachel(60, 3);
  raum('halle_heide2', (r, g, b) => r < 32 && g < 26 && b < 36, 'lru', 11, (b, U, B, H) => {
    grund(b, U, (x, y) => {
      const t = y / H; if (t > 0.74) { const z = 1 / (0.14 + (t - 0.7) * 1.6), u = (x - 304) * z * 0.09, v = 60 * z, i = Math.floor(u + Math.sin(v) * 0.3), j = Math.floor(v * 0.36), f = 1 - weich((t - 0.74) / 0.2); return misch(tonVon(FE, 0.34 + wurf(i, j, 12) * 0.4 + ((v * 3) % 1 < 0.4 ? 0.06 : 0) + (r9(x, y) - 0.5) * 0.2, x, y, 0.6), HI[4], 0.16 + f * 0.8); }      // Felder, zum Horizont hin im Dunst
      return tonVon(HI, 0.14 + t * 0.92 + (r60(x, y * 1.7) - 0.5) * 0.3, x, y, 0.7);
    });
    // Windschnecken: jede läuft in einer Schleppe aus
    const schnecke = (cx, cy, r, s) => { for (let i = 0; i < 74; i++) { const t = i / 74, w = t * 11.5, q = r * (1 - t * 0.9), x = cx + Math.cos(w * s) * q, y = cy + Math.sin(w * s) * q * 0.82; b.kugel(x, y, 2 + (1 - t) * r * 0.1, 1.6 + (1 - t) * r * 0.075, WO, { v: 0.12 + t * 0.12, rausch: 0.1 }); } for (let i = 0; i < 26; i++) { const t = i / 26; b.kugel(cx + r + Math.sin(t * 3) * 6, cy - t * r * 1.9, 2 + (1 - t) * r * 0.1, 2 + (1 - t) * r * 0.08, WO, { v: 0.12, rausch: 0.1 }); } };
    schnecke(34, 128, 27, 1); schnecke(104, 28, 19, 1); schnecke(560, 104, 25, 1); schnecke(516, 22, 17, 1); schnecke(26, 372, 20, 1); schnecke(588, 356, 18, 1);
    const wolke = (x, y, s, n) => { for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, r = s * (0.32 + (1 - a * a) * 0.32); b.kugel(x + a * s * 1.6, y - r * 0.4 + (hashI(i, n, 5) - 0.5) * s * 0.2, r * 1.3, r * 0.8, WO, { v: 0.14, rausch: 0.12, ab: y + s * 0.2 }); } }; wolke(60, 62, 17, 1); wolke(8, 202, 15, 2); wolke(560, 176, 14, 3); wolke(600, 40, 17, 4); wolke(60, 318, 12, 5); wolke(590, 292, 13, 6);
    // zwei Drachen mit Schleifen am Schwanz, die Schnur führt zur Haube
    for (const [x, y, r, n, ex, ey, f] of [[34, 52, 15, 0, 88, 150, -1], [578, 226, 11, 1, 540, 150, 1], [572, 66, 15, 2, 500, 130, 1], [22, 262, 11, 1, 70, 210, -1]]) { b.schlauch([[x, y], [(x + ex) / 2, (y + ey) / 2 + 14], [ex, ey]], [0.7, 0.7], WO, { rausch: 0, v: 0.2 }); const S = []; for (let i = 0; i < 8; i++) S.push([x + Math.sin(i * 0.9) * 5 + f * i * 2, y + r * 1.4 + i * 8]); b.schlauch(S, [0.8, 0.8], D3[n], { rausch: 0 }); for (let i = 1; i < 7; i += 2) for (const q of [-1, 1]) b.kugel(S[i][0] + q * 3, S[i][1], 3, 2, D3[(n + i) % 3], { v: 0.12, rausch: 0 }); stempel(b, drachen(D3[n], r, n), x, y + r * 1.5); }
    for (const [x, y, s] of [[128, 88, 4], [116, 96, 3], [500, 70, 3], [70, 420, 3], [84, 414, 4], [530, 424, 4]]) for (const q of [-1, 1]) b.schlauch([[x, y], [x + q * s, y - s * 0.8], [x + q * s * 2, y - s * 0.2]], [0.9, 0.7], HI, { v: -0.3, rausch: 0 });
  });
}

// ===================================================================
// Die gefrorene Orgel: rundherum steht der Berg aus altem Eis. Darin stecken noch die Töne: Ringe, Bläschen und ein ganzes Orchester
// ===================================================================
{
  const EI = P3('#182c5e', '#1e3a72', '#264a88', '#32609e', '#4678b2', '#6494c4'), TI = P3('#142450', '#1a2e60', '#223c74', '#2c4a86');
  const SCHATTEN = { cello(s) { s.kugel(20, 62, 17, 17, TI, { rausch: 0.1 }); s.kugel(20, 40, 12, 12, TI, { rausch: 0.1 }); s.re(17, 4, 6, 40, TI[1]); s.kugel(20, 6, 5, 5, TI); s.re(19, 76, 2, 14, TI[1]); for (const q of [-6, 6]) s.re(20 + q, 52, 2, 14, EI[4]); s.re(18, 12, 1, 58, EI[4]); s.re(21, 12, 1, 58, EI[4]); }, horn(s) { for (let i = 0; i < 60; i++) { const w = i / 60 * 9, q = 14 - i * 0.03; s.kugel(20 + Math.cos(w) * q, 26 + Math.sin(w) * q, 2.6, 2.6, TI, { v: 0.12, rausch: 0 }); } s.kugel(33, 42, 10, 9, TI, { v: 0.05 }); s.scheibe(34, 43, 6.5, 5.5, EI, 0.24); }, trommel(s) { s.form(3, 12, 39, 40, (x, y) => { const a = (x - 20.5) / 17, u = y - Math.sqrt(Math.max(0, 1 - a * a)) * 6; return Math.abs(a) < 1 && u < 33 && u > 10 ? tonVon(TI, 0.62 - a * 0.3 + (Math.abs(mod(x + (y >> 1), 10) - 5) < 1 ? 0.3 : 0), x, y, 0.4) : null; }); s.scheibe(20.5, 13, 17.5, 7, EI, 0.5, { ring: 0.8 }); }, floete(s) { s.schlauch([[6, 70], [32, 8]], [4, 4], TI, { v: 0.16 }); for (let i = 0; i < 6; i++) s.kugel(12 + i * 3, 56 - i * 7.2, 1.5, 1.5, EI, { v: 0.2 }); } };
  const r40 = kachel(40, 4), r60 = kachel(60, 6), r17 = kachel(17, 7), r5 = kachel(5, 8);
  raum('halle_frost', (r, g, b) => r < 60 && g < 86 && b < 150 && b > r + 12, 'lru', 15, (b, U, B, H) => {
    grund(b, U, (x, y) => {      // Klangringe, die von der Orgel ausgehen, dazu die Jahresschichten des Gletschers
      const dx = x - 272, dy = y - 120, r = Math.sqrt(dx * dx + dy * dy * 0.8) + (r40(x, y) - 0.5) * 16, e = mod(r, 46), sch = mod(y + Math.sin(x / 40) * 9 + r60(x, y) * 34, 74);
      return tonVon(EI, 0.4 + (e < 2 ? 0.3 : e < 7 ? 0.12 : 0) + (sch < 3 ? 0.14 : sch < 26 ? 0.06 : -0.03) + (r17(x * 1.4, y / 2.2) - 0.5) * 0.3 + (r5(x, y) - 0.5) * 0.1 - (wurf(x, y, 5) > 0.996 ? -0.3 : 0), x, y, 0.7);
    });
    for (let i = 0; i < 26; i++) { const l = i & 1, x = l ? B - 4 - hashI(i, 1, 21) * 44 : 4 + hashI(i, 1, 21) * 44, y = 20 + i * 45, r = 12 + hashI(i, 2, 21) * 16; for (let q = 0; q < r; q++) { const X = x + q * (l ? -0.6 : 0.6), Y = y + q; b.re(X, Y, 1 + (q < r * 0.5 ? 1 : 0), 1, EI[5], 0.7); b.re(X - 1, Y, 1, 1, TI[1], 0.7); if (q === (r * 0.4 | 0)) for (let p = 0; p < r * 0.5; p++) b.re(X + p * (l ? 0.7 : -0.7), Y + p, 1, 1, EI[5], 0.6); } }      // Sprünge
    const bild = (n, w, h) => klein(w, h, EI[4], SCHATTEN[n]), O = [bild('cello', 40, 92), bild('horn', 46, 54), bild('trommel', 42, 44), bild('floete', 40, 78)], d = EI[2];
    for (const [x, y, n] of [[44, 1196, 0], [492, 1190, 1], [104, 1210, 2], [440, 1212, 2], [22, 700, 3], [520, 712, 1], [18, 344, 2], [526, 330, 3], [20, 470, 1], [522, 1080, 0], [16, 1070, 3], [524, 470, 2]]) stempel(b, O[n], x, y, (c) => misch(c, d, 0.24));
    for (let i = 0; i < 17; i++) { const l = i & 1, x0 = l ? B - 8 - hashI(i, 3, 22) * 36 : 8 + hashI(i, 3, 22) * 36, y0 = 60 + i * 68; for (let q = 0; q < 7; q++) { const r = 1.2 + hashI(i, q, 23) * 2.2, x = x0 + Math.sin(q * 1.3 + i) * 4, y = y0 - q * 8; b.kugel(x, y, r, r, EI, { v: 0.34, rausch: 0 }); } }      // Luft, die nie oben ankam
  });
}

// ===================================================================
// Haus der falschen Türen: draußen im Sand geht es weiter. Überall stehen Türen, und keine gehört zu einem Haus
// ===================================================================
{
  const SA = P3('#4a3450', '#5e4258', '#765460', '#906a68', '#a88272', '#be9c82'), TF = [P3('#123c46', '#1c5a60', '#2c7876', '#4c9688'), P3('#4a1c2c', '#6c2c38', '#8c4244', '#aa6054'), P3('#26285a', '#3a3e7a', '#565c98', '#7a80b2'), P3('#5a3c1a', '#7c5626', '#a07638', '#bc9654'), P3('#24402c', '#36583a', '#4e744a', '#6e9260')], LI = [255, 208, 130];
  // Tür frei im Sand: runder Bogen, Rahmen, Muster je nach n. auf = einen Spalt offen, Licht fällt heraus
  const tuer = (P, n, auf) => klein(28, 44, misch(P[0], DU, 0.4), (s) => s.form(0, 0, 28, 43, (x, y) => {
    const a = Math.abs(x - 13.5), o = y < 14 ? Math.hypot(x - 13.5, (y - 14) * (n % 2 ? 1.05 : 0.95)) : a; if (o > 12.6) return null; if (o > 9.6) return tonVon(SA, 0.74 - (x - 13) * 0.012 + (mod(y < 14 ? Math.atan2(y - 14, x - 13.5) * 5 : y / 5, 1) < 0.18 ? -0.2 : 0), x, y, 0.4); if (auf && x > 15 - (y - 20) * 0.02) return misch(LI, [255, 240, 200], 0.4 - (x - 14) * 0.04);
    if (n % 3 === 0 && Math.hypot(x - 13.5, y - 15) < 4) return P[3]; if (n % 3 === 1 && (mod(y, 11) < 1.4 || x === 13)) return P[0]; if (n % 3 === 2 && mod(x + y, 8) < 1.6 !== mod(x - y, 8) < 1.6) return P[3]; if (Math.hypot(x - 8, y - 27) < 1.6) return [214, 176, 96]; return tonVon(P, 0.56 - (x - 13) * 0.012 + (rausch2(x, y / 4, 2.4, n) - 0.5) * 0.2, x, y, 0.4);
  }));
  // Der Umriss kommt aus dem Plan der Kammern, nicht aus dem Bild: das ändert sich, wenn man eine Kammer betritt
  const S = HALLE_SAND.K.map(k => [(k.c + 0.5) * 32, (k.y - 2) * 32 + 119.5, 127.5 + ((k.breit || 7) - 7) * 16]), smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }, r90 = kachel(90, 3), r40 = kachel(40, 5), r14 = kachel(14, 6);
  UMGEBUNG.halle_sand = { darueber: true, rand: [0, 0], malen(k, B, H) {
    const b = new Blatt(B, H), A = new Uint8Array(B * H);
    for (const [cx, cy, hw] of S) for (let y = Math.max(0, cy - 122 | 0); y < Math.min(H, cy + 122); y++) for (let x = Math.max(0, cx - hw - 14 | 0), q = Math.abs(y + 0.5 - cy) - 108; x < Math.min(B, cx + hw + 14); x++) { const p = Math.abs(x + 0.5 - cx) - hw + 11.5; const c = (p + q + 31) * 0.7071, m = Math.max(p, q, c); if (m >= 12) continue; if (m > 6) { if (smax(smax(p, c, 9), smax(q, c, 9), 1) >= 12) continue; } A[y * B + x] = 1; }
    const U = { A, D: weite(A, B, H) };
    const hoehe = (x, y) => Math.sin(x / 61 + r90(x, y) * 4) * 24 + y;
    grund(b, U, (x, y) => { const h = hoehe(x, y), q = mod(h, 88) / 88, w = Math.sin((y + x * 0.22 + r40(x, y) * 46) / 2.5); return tonVon(SA, 0.72 - q * 0.44 + (q < 0.04 ? 0.12 : 0) + w * 0.045 + (r14(x, y) - 0.5) * 0.14, x, y, 0.6); });
    const L = plaetze(b, U, 58, 60, 131, 15); L.sort((p, q) => p[1] - q[1]);
    for (const [x, y, h] of L) { const n = (h * 997) | 0, auf = n % 4 === 0, X = klemm(x, 12, B - 12); if (ab(b, U, X, Math.max(0, y - 20)) < 10) continue; if (auf) lichtpunkt(b, X + 4, y + 5, 24, LI, 0.4); for (let q = 0; q < 36; q++) for (let p = -9; p < 10; p++) b.px(X + p + q * 0.8, y + q * 0.34 - 1, SA[0], 0.36 * (1 - q / 36)); stempel(b, tuer(TF[n % 5], n, auf), X, y + 2); b.form(X - 17, y - 3, X + 18, y + 6, (u, v) => { const a = (u - X) / 17, c = (v - y - 2) / 4.4; return a * a + c * c < 1 ? tonVon(SA, 0.6 - c * 0.12, u, v, 0.6) : null; }); }      // unten hat der Sand die Schwelle schon
    return schluss(b, U, 8);
  } };
}

// ===================================================================
// Der Schichtwechsel: hinter dem Fels liegt das Werk. Dicke Rohre, Zahnräder und Schlacke, die noch glimmt. Hell genug gemalt, dass unter der dunklen Stimmung der Halle etwas bleibt
// ===================================================================
{
  const FE = P3('#3a2a3c', '#4c3648', '#604654', '#765862', '#8e6e72', '#a88886'), RO = P3('#4a2e2c', '#6c4238', '#905a46', '#b07858', '#cc9a74', '#e2bc96'), EI = P3('#34384a', '#484e62', '#606880', '#7c869a', '#9ca6b4', '#c0c8d0'), GL = P3('#8a2c1c', '#c04a1e', '#ea7a26', '#ffac40', '#ffd878', '#fff2be');
  const r7 = kachel(7, 7), r90 = kachel(90, 6), KB = 304, KH = 248;
  // Schlackenwand als Kachel aus 8 mal 8 runden Klumpen: erst wie weit es zur Fuge ist, dann die Helligkeit
  let SL = null; const schlacke = () => { SL = new Float32Array(KB * KH * 2); const J = (i, j, s) => 0.2 + hashI(i & 7, j & 7, s) * 0.6, E = []; for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) E.push([i + J(i, j, 41), j + J(i, j, 42), hashI(i & 7, j & 7, 43)]); for (let y = 0, o = 0; y < KH; y++) for (let x = 0; x < KB; x++, o += 2) { const gx = x / 38, gy = y / 31, X = gx | 0, Y = gy | 0; let e = 9, f = 9, h = 0, ex = 0; for (let j = Y; j < Y + 3; j++) for (let i = X; i < X + 3; i++) { const c = E[j * 10 + i], p = c[0] - gx, q = c[1] - gy, r = p * p + q * q; if (r < e) { f = e; e = r; h = c[2]; ex = p + q; } else if (r < f) f = r; } const fu = Math.sqrt(f) - Math.sqrt(e); SL[o] = fu; SL[o + 1] = 0.42 + (h - 0.5) * 0.2 + ex * 0.24 - (fu < 0.16 ? 0.22 : 0); } return SL; };
  const rad = (b, cx, cy, r, z, P) => { b.schatten(cx + 6, cy + 9, r * 1.1, r * 1.05, 0.5); b.form(cx - r - 2, cy - r - 2, cx + r + 2, cy + r + 2, (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) / r, w = Math.atan2(dy, dx), zahn = mod(w * z / 6.2832, 1); if (d > (Math.abs(zahn - 0.5) < 0.27 ? 1 : 0.86) || d < 0.12) return null; if (d > 0.3 && d < 0.66) { const s = Math.abs(mod(w * 5 / 6.2832, 1) - 0.5) * d; if (s > 0.09) return null; } return tonVon(P, 0.52 - (dx + dy) / r * 0.16 + (d > 0.7 && d < 0.74 ? -0.2 : d > 0.66 && d < 0.7 ? 0.14 : 0) + (r7(x + z * 9, y) - 0.5) * 0.18, x, y, 0.5); }); };
  // Rohr aus geraden Stücken: Licht je nach Abstand zur Mitte, erst der Schatten, dann das Rohr, an jedem Knick eine Schelle
  const strang = (b, U, L, r, f) => { for (let n = 1; n < L.length; n++) { const [x0, y0] = L[n - 1], [x1, y1] = L[n], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); b.form(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => { if (U.A[y * b.w + x]) return null; const u = x + 0.5 - x0, v = y + 0.5 - y0, t = klemm((u * dx + v * dy) / (l * l), 0, 1), p = u - t * dx, q = v - t * dy, d = Math.sqrt(p * p + q * q) / r; return d > 1 ? null : f(x, y, (p + q * 0.5) / r, d, t * l); }); } };
  const rohr = (b, U, L, r, P) => { const s0 = [...FE[0], 0.6]; strang(b, U, L.map(([x, y]) => [x + 6, y + 9]), r, () => s0); strang(b, U, L, r, (x, y, e, d) => tonVon(P, 0.62 - e * 0.36 - d * d * 0.16 + (r7(x, y) - 0.5) * 0.14, x, y, 0.5)); for (let i = 1; i < L.length - 1; i++) { const [x, y] = L[i], q = L[i + 1], p = L[i - 1], w = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(w), s = Math.sin(w); b.form(x - r - 5, y - r - 5, x + r + 6, y + r + 6, (X, Y) => { const a = (X - x) * c + (Y - y) * s, e = (-(X - x) * s + (Y - y) * c) / (r + 2.5); return Math.abs(a) < 4 && Math.abs(e) < 1 ? tonVon(P, 0.62 - e * 0.34 * (c < 0 ? -1 : 1) + (Math.abs(a) > 3 ? -0.18 : 0), X, Y, 0.4) : null; }); } };
  UMGEBUNG.halle_asche = { darueber: true, rand: [0, 0], malen(k, B, H) {
    const b = new Blatt(B, H), U = leere(bildpunkte(k, B, H, 0, 0), B, H, (r, g, b) => r + g + b < 68, 'lrou');      // auch der Ruß rund um den Fels und unter dem Kessel zählt mit
    const K = SL || schlacke(); grund(b, U, (x, y) => { const o = (y % KH * KB + x % KB) * 2, fu = K[o], gl = r90(x, y); return fu < 0.09 && gl > 0.46 ? tonVon(GL, Math.min(0.62, 0.12 + (0.09 - fu) * 3.4 + (gl - 0.46) * 0.9), x, y, 0.6) : tonVon(FE, K[o + 1] + (r7(x, y) - 0.5) * 0.18, x, y, 0.6); });      // in den tiefsten Fugen glimmt es
    // links und rechts oben läuft das Räderwerk, zwischen den Hufen stehen die Rohre des Kessels
    rad(b, 60, 70, 56, 16, EI); rad(b, 138, 24, 34, 11, RO); rad(b, 26, 158, 32, 10, RO); rad(b, 1064, 66, 58, 17, RO); rad(b, 984, 18, 32, 10, EI); rad(b, 1098, 158, 30, 10, EI);
    rohr(b, U, [[430, 560], [430, 640], [404, 700], [404, 780], [404, 900]], 16, RO); rohr(b, U, [[694, 560], [694, 640], [716, 700], [716, 780], [716, 900]], 16, RO); rohr(b, U, [[520, 580], [520, 680], [470, 730], [470, 800], [470, 900]], 11, EI); rohr(b, U, [[606, 580], [606, 680], [654, 730], [654, 800], [654, 900]], 11, EI);
    rad(b, 562, 800, 52, 15, EI); rad(b, 508, 726, 25, 9, RO); rad(b, 617, 728, 22, 8, RO); rohr(b, U, [[-10, 240], [20, 262], [24, 330], [22, 420], [-10, 450]], 12, RO); rohr(b, U, [[1130, 250], [1102, 272], [1096, 340], [1100, 420], [1130, 450]], 12, EI); rohr(b, U, [[-10, 800], [16, 806], [24, 834], [24, 900]], 11, EI); rohr(b, U, [[1130, 796], [1106, 804], [1098, 834], [1098, 900]], 11, RO);
    for (const [x, y] of [[404, 780], [716, 780], [562, 800], [60, 70], [1064, 66], [22, 420], [1100, 420]]) { lichtpunkt(b, x, y, 46, [255, 140, 50], 0.4); b.scheibe(x, y, 9, 9, EI, 0.4, { ring: 0.6 }); b.form(x - 6, y - 6, x + 7, y + 7, (X, Y) => { const d = Math.hypot(X - x, Y - y); return d < 5.4 ? Math.abs(X - x) % 4 < 1 ? FE[0] : tonVon(GL, 0.9 - d * 0.08, X, Y, 0.4) : null; }); }      // kleine Feuerklappen
    return schluss(b, U, 16);
  } };
}

// ===================================================================
// Kaufhaus Allerlei. Mit jedem Stockwerk rückt die Stadt weiter weg: erst die Straße, dann die Dächer, dann nur noch Himmel
// ===================================================================
const ZI = [P3('#4a2428', '#66342e', '#844a38', '#a06446', '#b8805c', '#ca9c78'), P3('#5a4424', '#745a2e', '#8e723c', '#a68a4e', '#bca268', '#cfba88'), P3('#26364a', '#364a5e', '#4a6272', '#647c88', '#82989e', '#a4b4b4'), P3('#3c2a48', '#523a5a', '#6c506e', '#886a84', '#a4889a', '#beaab2')];
const LAUB = P3('#6a3a1c', '#8c5224', '#aa6e30', '#c08c46', '#d2aa68'), WAND = P3('#6e6258', '#887a6a', '#a2937e', '#baac94', '#cec2aa', '#ded6c2'), HOLZ = P3('#33231d', '#4c3427', '#6a4a34', '#886446', '#a6825c', '#c4a47c');
// Erdgeschoss: Pflaster in Bögen, gegenüber die Läden der Nachbarn, dazwischen Karren, Laternen und Tauben
{
  const PF = P3('#4e4a52', '#625c62', '#787072', '#8e8684', '#a49c96', '#bab2a8'), krone = (r, n) => klein(r * 2 + 6, r * 2 + 20, misch(LAUB[0], DU, 0.3), (s) => { const c = r + 3; s.kiste(c - 9, r * 2 + 6, 18, 5, 8, 3, HOLZ); s.schlauch([[c, r * 2 + 9], [c, r]], [3, 2.4], HOLZ, { v: 0.04 }); for (let i = 0; i < 9; i++) { const w = i * 2.4 + n, q = i < 8 ? 0.42 : 0; s.kugel(c + Math.cos(w) * r * q, r + Math.sin(w) * r * q * 0.8 - (i > 5 ? 2 : 0), r * 0.54, r * 0.5, LAUB, { v: -0.02 + (i > 5 ? 0.08 : 0), rau: 0.5, rausch: 0.4, s: i + n }); } });
  const laterne = klein(20, 58, DU, (s) => { s.re(9, 16, 3, 38, HOLZ[1]); s.kiste(5, 50, 10, 3, 4, 2, HOLZ); s.kiste(4, 2, 12, 3, 2, 2, HOLZ); s.form(5, 7, 15, 18, (x, y) => [255, 224 - (y - 7) * 4, 150]); s.re(4, 18, 12, 2, HOLZ[1]); });
  const karre = (P, Q, n) => klein(70, 62, DU, (s) => { for (const x of [16, 54]) s.scheibe(x, 53, 7, 7, HOLZ, 0.6, { ring: 0.6 }); s.kiste(4, 28, 62, 9, 14, 4, HOLZ, { maser: 1 }); for (let i = 0; i < 12; i++) s.kugel(11 + i * 4.4, 31 + (i & 1) * 3, 3.4, 3, [ZI[0], ZI[1], LAUB][(i + n) % 3], { v: 0.16, rausch: 0.05 }); for (const x of [8, 61]) s.re(x, 12, 2, 20, HOLZ[2]); s.form(1, 2, 69, 24, (x, y) => { const z = mod(x, 11.4) / 11.4 - 0.5; if (y > 17 + Math.sqrt(0.25 - z * z) * 9 || Math.abs(x - 35) > 28 + y * 0.4) return null; return tonVon(Math.floor(x / 11.4) & 1 ? P : Q, 0.76 - y * 0.018, x, y, 0.4); }); });
  const taube = (f) => klein(14, 11, DU, (s) => { s.kugel(7, 7, 4.6, 2.9, ZI[2], { v: 0.12, rausch: 0 }); s.kugel(7 + f * 4, 4, 2, 2, ZI[2], { v: 0.02, rausch: 0 }); s.re(7 + f * 5.4, 4, 1, 1, LAUB[3]); });
  const r9 = kachel(9, 3);
  // eine Ladenfront: Dachkante, Fenster, Schaufenster mit Markise, Tür
  const laden = (n, w) => { const W0 = [WAND, ZI[1], ZI[0], ZI[2], WAND][n % 5], P = ZI[(n * 3 + 1) % 4], t = n & 1 ? w - 34 : 12, f = n & 1 ? 12 : 42; return klein(w, 128, null, (s) => { s.form(0, 0, w, 126, (x, y) => tonVon(W0, 0.5 - y / 900 + (r9(x + n * 40, y) - 0.5) * 0.14 + (x < 3 || x > w - 4 ? -0.18 : 0) + (y > 119 ? -0.16 : 0), x, y, 0.5)); for (let x = 14; x < w - 24; x += 34) s.form(x - 2, 14, x + 20, 48, (X, Y) => { const a = X - x, c = Y - 16; return a < 0 || a > 17 || c < 0 || c > 28 ? (a > -3 && a < 21 ? HOLZ[2] : null) : a === 8 || c === 13 ? HOLZ[3] : hashI(x, n, 6) > 0.4 ? [236, 190 - c, 116 - c] : tonVon(ZI[2], 0.3 + (a + c) / 90, X, Y, 0.4); }); s.form(f, 74, f + w - 54, 118, (x, y) => { const a = x - f, r = w - 54; if (a < 2 || a > r - 3 || y < 76 || y > 115) return HOLZ[1]; if (y > 100) { const e = Math.hypot(mod(a, 13) - 6.5, (y - 106) * 0.9); if (e < 5) return tonVon(ZI[(a / 13 + n | 0) % 4], 0.7 - e * 0.06, x, y, 0.4); } return [232 - (y - 76), 184 - (y - 76), 112]; }); s.form(f - 5, 58, f + w - 49, 84, (x, y) => { const z = mod(x - f + 5, 12) / 12 - 0.5; return y > 76 + Math.sqrt(0.25 - z * z) * 10 ? null : tonVon(Math.floor((x - f + 5) / 12) & 1 ? WAND : P, 0.78 - (y - 58) * 0.02, x, y, 0.4); }); s.form(t, 70, t + 22, 126, (x, y) => { const a = Math.abs(x - t - 10.5), o = y < 81 ? Math.hypot(a, y - 81) : a; return o > 11 ? null : o > 9 ? HOLZ[4] : x === t + 16 && y === 100 ? [230, 190, 90] : tonVon(P, 0.4 + (mod(x, 6) < 1 ? -0.16 : 0), x, y, 0.4); }); }); };
  const r5 = kachel(5, 3), r34 = kachel(34, 6), BOG = []; for (let i = 0; i < 71; i++) { const a = i - 35; BOG.push([Math.sqrt(Math.max(0, 1764 - a * a)), (Math.asin(a / 42) * 42 + 60) / 11]); }
  raum('kaufhaus1', 0x180f15, '', 9, (b, U, B, H) => {
    grund(b, U, (x, y, d) => {
      if (d < 26) { const w = Math.atan2(y - 452, (x - 560) * 0.62), n = Math.floor(d / 13), u = w * 26 + n * 0.5, m = Math.floor(u), q = u - m, t = d - n * 13; return d > 22 ? tonVon(PF, 0.8 - (d - 22) * 0.16, x, y, 0.4) : tonVon(PF, 0.58 + (wurf(m, n, 4) - 0.5) * 0.14 + (q < 0.05 || t < 1.2 ? -0.2 : 0) + (r5(x, y) - 0.5) * 0.12, x, y, 0.5); }      // Gehweg rund ums Haus
      const s = Math.floor(x / 70), Q = BOG[x - s * 70], h = y - Q[0] + 900 + (s & 1) * 5, r = Math.floor(h / 10), t = h - r * 10, v = Q[1] + (r & 1) * 0.5, m = Math.floor(v), q = (v - m) * 11, e = Math.min(q, 11 - q, t, 10 - t);      // Pflaster in Bögen
      return tonVon(PF, 0.36 + (wurf(m + s * 13, r, 5) - 0.5) * 0.2 + (e < 1 ? -0.2 : e < 2 ? 0 : 0.05) - (d < 34 ? 0.12 : 0) + (r34(x, y) - 0.5) * 0.2, x, y, 0.5);
    });
    const ton = (c) => misch(c, [74, 64, 84], 0.26); let x = -20; for (let n = 0; x < B; n++) { const w = 100 + (n * 37) % 41; if (x < 420 || x > 660) stempel(b, laden(n, w), x + w / 2, 118 - (n % 3) * 7, ton); x += w; } b.form(0, 119, B, 130, (X, Y) => tonVon(PF, 0.72 - (Y - 119) * 0.05 + (mod(X, 31) < 1.2 ? -0.2 : 0), X, Y, 0.4)); // Bordstein gegenüber
    const T = [krone(20, 1), krone(16, 4)], K = [karre(ZI[0], WAND, 0), karre(ZI[2], WAND, 1), karre(LAUB, WAND, 2)], G = [taube(1), taube(-1)];
    const L = [[34, 196, T[0]], [118, 176, laterne], [26, 300, laterne], [1086, 196, T[0]], [1004, 176, laterne], [1096, 300, laterne], [66, 250, K[0]], [1058, 252, K[1]], [44, 656, laterne], [70, 742, K[2]], [170, 772, T[1]], [28, 786, T[0]], [262, 786, laterne], [1076, 656, laterne], [1048, 748, K[0]], [948, 776, T[1]], [1092, 788, T[0]], [858, 786, laterne], [352, 792, K[1]], [768, 794, K[2]], [440, 782, T[1]], [676, 782, T[1]]]; L.sort((p, q) => p[1] - q[1]);
    for (const [X, Y, s] of L) { b.schatten(X + 5, Y - 2, s.w * 0.5, Math.max(4, s.w * 0.14), 0.34); if (s === laterne) lichtpunkt(b, X, Y - 2, 42, [255, 190, 100], 0.3); stempel(b, s, X, Y, ton); if (s === laterne) lichtpunkt(b, X, Y - 46, 20, [255, 206, 120], 0.5); }
    for (const [X, Y, h] of plaetze(b, U, 38, 34, 151, 30)) { if (Y < 140) continue; if (h < 0.16) { stempel(b, G[(h * 90 | 0) & 1], X, Y); if (h < 0.09) stempel(b, G[1], X + 16, Y + 5); } else if (h > 0.5) for (let i = 0; i < 4; i++) b.kugel(X + hashI(i, Y | 0, 3) * 26, Y + hashI(i, X | 0, 4) * 18, 2.2, 1.5, LAUB, { v: 0.16 + (i & 1) * 0.12, rausch: 0 }); }      // Tauben und Laub
  });
}
// Erster Stock: auf Höhe der Dächer. Unten sind nur noch schmale Gassen, zwischen den Giebeln trocknet Wäsche
{
  const GA = P3('#463c4e', '#5a4c5c', '#70606a', '#86747a'), rauch = P3('#6e6878', '#847e8a', '#9c969c', '#b4aeb0');
  // Dach von oben: First quer (0) oder längs (1), Reihen aus runden Ziegeln, sonnige und schattige Seite
  const dach = (b, U, x, y, w, h, P, laengs, n) => {
    const mi = laengs ? w / 2 : h * 0.42; b.form(x + 6, y + 10, x + w + 11, y + h + 15, () => [22, 18, 34, 0.55]);
    b.form(x, y, x + w, y + h + 9, (X, Y) => { if (U.A[Y * b.w + X]) return null; const u = X - x, v = Y - y; if (v >= h) return u < 2 || u > w - 3 ? null : tonVon(W2, 0.3 - (v - h) * 0.02 + (mod(u, 24) > 9 && mod(u, 24) < 16 ? -0.2 : 0), X, Y, 0.4); const ec = Math.hypot(Math.max(0, 5 - u, u - w + 6), Math.max(0, 5 - v, v - h + 6)); if (ec > 5) return null; const a = laengs ? u : v, l = laengs ? v : u, seite = a < mi, f = Math.abs(a - mi); if (f < 2.6) return tonVon(P, 0.82 - (mod(l, 9) < 1.4 ? 0.3 : 0), X, Y, 0.4); const r = Math.floor(f / 7), t = f - r * 7, z = mod(l + (r & 1) * 5, 10) / 5 - 1; return tonVon(P, (seite ? 0.58 : 0.36) + (1 - z * z) * 0.12 - (t > 5.6 + z * z ? 0.2 : 0) + (wurf(Math.floor((l + (r & 1) * 5) / 10), r + n * 9, 5) - 0.5) * 0.16 - (r18(X + n * 37, Y) > 0.7 ? 0.08 : 0), X, Y, 0.45); });
  };
  const schlot = (b, x, y, n) => { b.kiste(x - 7, y - 16, 14, 7, 13, 3, Z2[0], { v: 0.66, front: (X, j) => mod(j, 5) < 1 ? Z2[0][0] : null }); b.re(x - 4, y - 14, 8, 3, GA2[0]); for (let i = 0; i < 6; i++) { const r = 3 + i * 1.5, X = x + Math.sin(i * 0.8 + n) * 4 + i * 3, Y = y - 20 - i * 9; b.form(X - r, Y - r, X + r, Y + r, (p, q) => { const d = ((p - X) ** 2 + (q - Y) ** 2) / (r * r); if (d >= 1) return null; const c = tonVon(rauch, 0.7 - (p - X + q - Y) / r * 0.16, p, q, 0.5); return [c[0], c[1], c[2], (0.62 - i * 0.08) * (1 - d * 0.6)]; }); } };
  const waesche = (b, x0, y0, x1, y1, n) => { const p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 3.14) * 9]; b.schlauch([p(0), p(0.25), p(0.5), p(0.75), p(1)], [0.8, 0.8], W2, { rausch: 0 }); const m = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 19)); for (let i = 0; i < m; i++) { const [x, y] = p((i + 0.5) / m), P = [Z2[0], W2, Z2[2], Z2[1], Z2[3]][(i * 2 + n) % 5], art = (i + n) % 3; b.form(x - 9, y, x + 10, y + 20, (X, Y) => { const u = Math.abs(X - x), v = Y - y; if (art === 0 ? !(u < 5.4 || (v < 6 && u < 9 - v * 0.3)) || v > 15 : art === 1 ? u > 6 || v > 17 || (v > 6 && u < 0.9) : u > 7 || v > 11 + Math.sin(X / 2) * 1.2) return null; return tonVon(P, 0.72 - v * 0.014 + (art === 2 && mod(v, 5) < 1.6 ? -0.2 : 0) - (X - x) * 0.012, X, Y, 0.4); }); } };
  const r26 = kachel(26, 4), r18 = kachel(18, 5), dunst = (P) => P.map(c => misch(c, [70, 56, 86], 0.2).map(Math.round)), Z2 = ZI.map(dunst), GA2 = dunst(GA), W2 = dunst(WAND);      // alles schon im Abenddunst gemischt
  const DAECHER = [
    [-30, -20, 130, 84, 0, 0, 1], [122, -28, 84, 108, 2, 1, 2], [228, -30, 120, 78, 1, 0, 3], [-24, 88, 88, 116, 1, 1, 4], [84, 102, 138, 80, 0, 0, 5], [244, 74, 100, 96, 3, 1, 6], [-36, 226, 124, 82, 2, 0, 7], [110, 206, 90, 112, 1, 1, 8], [220, 194, 120, 82, 0, 0, 9], [-20, 330, 92, 100, 0, 1, 10], [94, 342, 130, 80, 3, 0, 11], [246, 300, 90, 104, 2, 1, 12],
    [860, -26, 90, 104, 0, 1, 13], [972, -30, 128, 86, 2, 0, 14], [1120, -22, 94, 110, 1, 1, 15], [868, 100, 128, 80, 1, 0, 16], [1018, 80, 84, 112, 3, 1, 17], [1122, 112, 100, 80, 0, 0, 18], [856, 204, 88, 108, 2, 1, 19], [966, 214, 136, 82, 0, 0, 20], [1124, 216, 96, 112, 1, 1, 21], [870, 336, 120, 82, 3, 0, 22], [1012, 320, 88, 104, 1, 1, 23], [1122, 350, 100, 80, 2, 0, 24],
    [-24, 700, 96, 84, 2, 0, 25], [-30, 804, 124, 80, 0, 0, 26], [116, 768, 86, 110, 1, 1, 27], [224, 810, 128, 80, 3, 0, 28], [1110, 700, 100, 84, 1, 0, 29], [1092, 804, 130, 80, 2, 0, 30], [980, 768, 88, 110, 0, 1, 31], [832, 812, 126, 80, 1, 0, 32], [372, 822, 110, 70, 0, 0, 33], [700, 824, 112, 70, 2, 0, 34], [366, -34, 116, 74, 2, 0, 35], [500, -40, 90, 84, 0, 1, 36], [610, -44, 124, 76, 1, 0, 37], [752, -36, 92, 82, 3, 1, 38], [500, 836, 90, 60, 1, 1, 39], [606, 838, 84, 60, 3, 1, 40], [330, 420, 70, 60, 0, 0, 41], [-20, 446, 60, 60, 1, 0, 42], [1140, 452, 90, 60, 1, 0, 43]];
  raum('kaufhaus2', 0x160b16, '', 9, (b, U, B, H) => {
    const L = DAECHER, A = U.A.slice(); for (const [x, y, w, h] of L) for (let v = Math.max(0, y + 7); v < Math.min(H, y + h - 3); v++) A.fill(1, v * B + Math.max(0, x + 7), Math.max(v * B + Math.max(0, x + 7), v * B + Math.min(B, x + w - 7)));      // unter den Dächern braucht es kein Pflaster
    grund(b, { A, D: U.D }, (x, y) => tonVon(GA2, 0.36 + (r26(x, y) - 0.5) * 0.3 + (mod(x + (Math.floor(y / 6) & 1) * 4, 8) < 1 || mod(y, 6) < 1 ? -0.12 : 0.06), x, y, 0.5));      // Pflaster, tief unten
    for (const [x, y, w, h, p, l, n] of L) dach(b, U, x, y, w, h, Z2[p], l, n);
    [[70, 28], [292, 24], [40, 140], [176, 128], [60, 260], [260, 236], [152, 370], [300, 352], [1070, 20], [900, 132], [1160, 150], [1010, 244], [900, 366], [1160, 384], [40, 836], [270, 838], [1140, 832], [880, 840], [170, 806], [1006, 800]].forEach(([x, y], n) => schlot(b, x, y, n));
    for (const [x, y] of [[112, 94], [214, 190], [102, 320], [234, 290], [76, 212], [960, 92], [1012, 206], [952, 322], [1112, 340], [1110, 100], [106, 796], [214, 802], [1080, 794], [970, 804], [360, 818], [822, 818]]) { lichtpunkt(b, x, y, 26, [255, 180, 90], 0.56); b.re(x - 1, y - 1, 3, 3, [255, 226, 150]); }      // Laternen in den Gassen
    [[96, 60, 126, 104, 0], [62, 176, 116, 226, 1], [196, 236, 250, 200, 2], [214, 366, 252, 330, 0], [66, 380, 98, 366, 1], [944, 52, 978, 24, 2], [990, 150, 1022, 118, 0], [940, 262, 972, 236, 1], [1098, 262, 1128, 246, 2], [984, 384, 1018, 352, 0], [88, 838, 122, 812, 1], [198, 856, 230, 838, 2], [1062, 842, 1096, 826, 0], [954, 846, 986, 822, 1], [200, 60, 236, 24, 1], [1096, 52, 1126, 20, 0]].forEach((q) => waesche(b, ...q));
  });
}
// Zweiter Stock: über den Dächern. Wolken, Ballons mit Licht im Korb und Papierflieger, die jemand oben aus dem Fenster geworfen hat
{
  const HI = P3('#2a2c5e', '#363970', '#464a84', '#5a5e96', '#7274a6', '#908cb4'), WO = P3('#4e5088', '#62649a', '#7a7aac', '#9692bc', '#b2aacc', '#ccc4da'), STADT = P3('#3a3258', '#4a3e60', '#5c4c66', '#70586a');
  const ballon = (P, Q, r) => klein(r * 2 + 4, Math.round(r * 3.1) + 4, misch(P[0], DU, 0.4), (s) => { const c = r + 2; for (const q of [-1, 1]) s.schlauch([[c + q * r * 0.5, r * 1.8], [c + q * r * 0.22, r * 2.6]], [0.8, 0.8], HOLZ, { rausch: 0 }); s.form(0, 0, s.w, r * 2.3 + 2, (x, y) => { const v = (y - r - 2) / r, br = v < 0.2 ? Math.sqrt(Math.max(0, 1 - v * v)) : Math.max(0, 0.98 * (1 - (v - 0.2) / 1.25)) + 0.1, a = (x + 0.5 - c) / (r * br); if (Math.abs(a) > 1 || v < -1 || v > 1.18) return null; const n = Math.floor(Math.asin(a) / 3.1416 * 7 + 3.5); return tonVon(n & 1 ? P : Q, 0.6 - a * 0.26 - v * 0.12 + (v > 0.8 ? 0.2 : 0), x, y, 0.4); }); s.kiste(c - r * 0.3, r * 2.5, r * 0.6, 2, r * 0.36, 2, HOLZ, { v: 0.8 }); });
  const flieger = (g, f) => klein(g * 2 + 2, g + 4, null, (s) => s.form(0, 0, s.w, s.h, (x, y) => { const t = (f > 0 ? x : s.w - 1 - x) / (g * 2), o = 1 + t * g * 0.55, m = o + (1 - t) * g * 0.34, u = m + (1 - t) * g * 0.42; return y < o || y > u || t > 1 ? null : y < m ? WO[5] : WO[2]; }));
  const r80 = kachel(80, 3);
  // die Stadt von ganz oben: Giebeldächer in krummen Reihen, dazwischen Baumkronen und ein paar helle Fenster
  const stadt = (x, y) => { const Y = y + Math.sin(x / 37) * 4, j = Math.floor(Y / 15), v = Y - j * 15, X = x + (wurf(j, 1, 8) * 40 | 0), i = Math.floor(X / 23), u = X - i * 23, h = wurf(i, j, 9), br = 15 + (h * 50 | 0) % 6; if (h > 0.84) { const e = Math.hypot((u - 11) / 9, (v - 8) / 6.6); return e < 1 ? tonVon(LAUB, 0.5 - (u - 11 + v - 8) * 0.03 - e * 0.14, x, y, 0.6) : STADT[1]; } if (u > br || v > 13) return STADT[u > br + 2 ? 1 : 0]; const P = ZI[(h * 97 | 0) % 4]; if (v > 9) return (u + (h * 9 | 0)) % 6 < 2 && v < 12 && h > 0.2 ? [240, 190, 116] : tonVon(WAND, 0.26, x, y, 0.5); return v < 1 || Math.max(0, 2 - u) + Math.max(0, u - br + 2) > 2 - v * 0.4 && v < 3 ? STADT[1] : tonVon(P, (v < 4.6 ? 0.66 : 0.42) - (u % 4 < 1 ? 0.07 : 0), x, y, 0.4); };
  raum('kaufhaus3', 0x301a10, '', 11, (b, U, B, H) => {
    grund(b, U, (x, y) => {      // ganz unten liegt die Stadt, so klein wie Spielzeug
      const t = y / H, st = t > 0.8 ? weich((t - 0.8) / 0.14) : 0; let c = tonVon(HI, 0.08 + t * 0.8 + (r80(x, y * 1.8) - 0.5) * 0.24, x, y, 0.7); if (st > 0) c = misch(c, misch(stadt(x, y), HI[2], 0.34), st); return c;
    });
    for (let i = 0; i < 620; i++) b.re(hashI(i, 1, 7) * B | 0, hashI(i, 2, 7) * H * 0.62 | 0, 1, 1, WO[5]);      // Sterne
    const wolke = (x, y, s, n) => { for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, r = s * (0.3 + (1 - a * a) * 0.32 + hashI(i, n, 3) * 0.1); b.kugel(x + a * s * 1.7, y - r * 0.5 + (hashI(i, n, 5) - 0.5) * s * 0.2, r * 1.25, r * 0.82, WO, { v: -0.02, rausch: 0.12, ab: y + s * 0.22 }); } };
    [[60, 96, 34], [230, 40, 26], [300, 118, 24], [36, 300, 26], [640, 66, 34], [800, 150, 30], [980, 70, 38], [1080, 200, 28], [890, 260, 26], [1040, 320, 24], [40, 560, 26], [60, 760, 30], [900, 780, 32], [1060, 760, 26], [980, 880, 30], [860, 900, 22], [40, 900, 26], [560, 30, 22], [1100, 460, 20]].forEach(([x, y, s], n) => wolke(x, y, s, n));
    const P = [[ZI[0], WAND], [ZI[2], ZI[1]], [ZI[3], WAND], [ZI[1], ZI[0]]].map(([p, q], i) => ballon(p, q, [34, 26, 20, 15][i])), ton = (c) => misch(c, HI[3], 0.3);
    for (const [x, y, n] of [[92, 236, 1], [690, 176, 2], [1010, 214, 0], [900, 128, 3], [190, 128, 3], [1064, 900, 1], [900, 866, 3], [44, 664, 3], [780, 64, 3]]) { stempel(b, P[n], x, y, ton); lichtpunkt(b, x, y - P[n].h * 0.3, P[n].w * 0.7, [255, 190, 110], 0.46); }
    for (const [x, y, g, f] of [[250, 74, 12, 1], [660, 110, 10, -1], [840, 190, 12, 1], [1090, 120, 9, -1], [54, 430, 10, 1], [950, 330, 9, 1], [930, 700, 12, -1], [1060, 680, 9, 1], [60, 850, 9, 1], [560, 90, 9, 1]]) { for (let i = 1; i < 9; i++) b.re(x - f * (g + i * 6), y - 3 + Math.sin(i * 0.8) * 4, 3, 1, WO[4], 0.8 - i * 0.08); stempel(b, flieger(g, f), x, y); }
  });
}

// ===================================================================
// Vier ältere Räume, deren Bild am Rand fast schwarz ausfranst. Hier zählt der dunkle Saum zur Leere
// ===================================================================
const TANG = P3('#1c4a34', '#2c6640', '#48824a', '#6e9c58', '#98b46c'), BLASE = [196, 236, 230];
const blasen = (b, U, n, s) => { for (let i = 0; i < n; i++) { const x = hashI(i, 1, s) * b.w, y = hashI(i, 2, s) * b.h, r = 1 + i % 3; b.form(x - r, y - r, x + r + 1, y + r + 1, (u, v) => { const e = Math.hypot(u - x, v - y); return e < r + 0.4 && e > r - 1 ? [...BLASE, 0.6] : null; }); } };
const tang = (h, n) => klein(24, h + 4, null, (s) => { for (let i = 0; i < 4; i++) { const x = 6 + i * 4, l = h * (0.55 + hashI(i, n, 1) * 0.45); s.schlauch([[x, h + 2], [x + 4, h - l * 0.4], [x - 3, h - l * 0.7], [x + 2, h + 2 - l]], [2.2, 1], TANG, { v: 0.02 + i * 0.05, rausch: 0.1 }); } });
// Laderaum im Wrack: ringsum der helle Meeresboden. Das Schiff hat beim Sinken eine Schleppe in den Sand gezogen, und die Post liegt noch da
{
  const SA = P3('#1e5468', '#2c6a78', '#428286', '#5e9a92', '#82b2a0', '#a8c8b0'), KO = P3('#6a3048', '#94485a', '#b8686c', '#d08e84'), BR = P3('#9ca89c', '#bcc4b2', '#dcdcc8', '#f0ecd8'), r30 = kachel(30, 4), r11 = kachel(11, 5);
  const brief = (n) => klein(15, 12, null, (s) => s.form(0, 0, 15, 11, (x, y) => { const u = x - (n & 1 ? y * 0.3 : (10 - y) * 0.3); if (u < 0 || u > 11) return null; return Math.abs(Math.abs(u - 5.5) * 0.8 + y - 5) < 0.7 && y < 6 ? BR[0] : u > 4 && u < 7 && y > 4 && y < 7 ? KO[2] : tonVon(BR, 0.72 - y * 0.02, x, y, 0.4); })), flasche = klein(26, 14, [30, 66, 70], (s) => { s.kugel(9, 7, 8, 5, TANG, { v: 0.2, rausch: 0 }); s.kiste(15, 5, 7, 3, 2, 1, TANG); s.re(22, 5, 3, 4, KO[2]); s.re(5, 5, 8, 4, BR[2]); s.re(5, 4, 3, 1, BR[3]); }), schnecke = klein(26, 22, null, (s) => { for (let i = 0; i < 40; i++) { const t = i / 40, w = t * 11, q = 9 * (1 - t * 0.9); s.kugel(12 + Math.cos(w) * q, 10 + Math.sin(w) * q * 0.86, 3.2 - t * 1.6, 3 - t * 1.5, KO, { v: 0.12 + (i & 1) * 0.14, rausch: 0 }); } });
  const koralle = (n) => klein(34, 34, KO[0], (s) => { for (let i = 0; i < 6; i++) { const w = -1.57 + (i - 2.5) * 0.36, l = 15 + hashI(i, n, 2) * 12; s.schlauch([[17, 31], [17 + Math.cos(w) * l * 0.6, 31 + Math.sin(w) * l * 0.6], [17 + Math.cos(w) * l * 1.1, 31 + Math.sin(w) * l]], [3, 1.8], KO, { v: 0.04, rausch: 0.1 }); s.kugel(17 + Math.cos(w) * l * 1.1, 31 + Math.sin(w) * l, 2.6, 2.4, KO, { v: 0.26, rausch: 0 }); } });
  raum('wrack1', (r, g, b) => r < 14 && g > r + 8, 'lrou', 9, (b, U, B, H, ox, oy) => {
    grund(b, U, (x, y, d) => { const v = (y - oy) - (x - ox), u = x + y, f = weich((v - 36 + r30(x, y) * 30) / 60) * weich((250 - v) / 60), w = f > 0 ? Math.sin((v + r30(x, y) * 14) / 5) * f : 0, k = Math.sin((y + r30(x, y) * 60 + x * 0.12) / 3.4); return tonVon(SA, 0.42 + (1 - f) * k * 0.08 + w * 0.12 + (r11(x, y) - 0.5) * 0.18 + (r30(u, v) - 0.5) * 0.16 - (d < 26 ? (26 - d) * 0.007 : 0), x, y, 0.7); });
    const T = [tang(44, 1), tang(32, 2), tang(56, 3)], K = [koralle(1), koralle(2)], F = [brief(0), brief(1), flasche, schnecke];
    for (const [x, y, h] of plaetze(b, U, 50, 44, 171, 20)) { const n = h * 997 | 0, s = h < 0.42 ? T[n % 3] : h < 0.54 ? K[n & 1] : h < 0.84 ? F[n % 4] : null; if (s) { b.schatten(x + 3, y - 1, s.w * 0.4, 3, 0.26); stempel(b, s, x, y); } } blasen(b, U, 46, 172);
  });
}
// Versunkener Chor: draußen setzen sich die Klangringe im Wasser fort, ringsum steht die Orgel, die der See geschluckt hat
{
  const WA = P3('#164650', '#1e5a64', '#2a707a', '#3c8890', '#58a2a4', '#80bcb6'), PF = P3('#2c4e58', '#44707a', '#64929a', '#8cb2b2', '#b6cec6', '#dce6d8'), r22 = kachel(22, 5), r6 = kachel(6, 4);
  raum('turm2', (r, g, b) => r < 16 && g >= r * 2.9 && g < 70, 'lrou', 9, (b, U, B, H, ox, oy) => {
    grund(b, U, (x, y, d) => { const q = mod(d + (r22(x, y) - 0.5) * 9, 24); return tonVon(WA, 0.4 + (q < 2 ? 0.24 : q < 6 ? 0.08 : 0) + (r22(x + 90, y) - 0.5) * 0.3 + (r6(x * 0.5, y * 1.6) - 0.5) * 0.12 - (d < 16 ? (16 - d) * 0.008 : 0), x, y, 0.7); });
    const pfeife = (x, y0, y1, r, n) => { b.schatten(x + 5, y1 - 2, r * 1.6, 4, 0.3); b.form(x - r, y0, x + r, y1, (X, Y) => { const a = (X + 0.5 - x) / r, y = Y - y0, m = y - (y1 - y0) * 0.66; if (y < 3 && a * a + ((y - 3) / 3) ** 2 > 1) return null; if (y < 6 && a * a + ((y - 3) / 2.4) ** 2 < 0.6) return WA[0]; if (m > 0 && m < 9 && Math.abs(a) < 0.62 - m * 0.05) return m < 2 ? PF[5] : WA[0]; return misch(tonVon(PF, 0.6 - a * 0.34 + (Math.abs(a + 0.4) < 0.16 ? 0.14 : 0), X, Y, 0.5), TANG[2], r22(X + n * 40, Y) > 0.64 ? 0.4 : 0.06); }); };
    // in jeder Ecke eine Gruppe, die längste Pfeife ganz außen
    const L = []; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 7 - j; i++) { const r = 8 - i * 0.6, x = 12 + i * 17 + j * 6, y = sy ? H - 74 + j * 32 : 86 + j * 26 - i * 9, l = 92 - i * 11 - j * 8; L.push([sx ? B - x : x, y, l, r, i + j * 7]); } L.sort((p, q) => p[1] - q[1]);
    for (const [x, y, l, r, n] of L) if (ab(b, U, klemm(x, 0, B - 1), klemm(y, 0, H - 1)) > 7) pfeife(x, y - l, y, r, n);
    const T = [tang(30, 4), tang(42, 5)]; for (const [x, y, h] of plaetze(b, U, 46, 40, 176, 9)) if (h < 0.4) stempel(b, T[(h * 90 | 0) & 1], x, y); blasen(b, U, 60, 177);
  });
}
// Versunkene Schule: der Pausenhof unter Wasser. Himmel und Hölle ist noch zu lesen, die Ranzen hat niemand geholt
{
  const PL = P3('#24545a', '#326a6c', '#46827e', '#629a90', '#88b4a4', '#b0ccb8'), MO = P3('#2c5230', '#40703a', '#5e8c46', '#86a85a', '#b0c67c'), RZ = P3('#6a3428', '#8e4a34', '#b06a48', '#cc9068'), r36 = kachel(36, 5), r5 = kachel(5, 4), r12 = kachel(12, 6), KR = [214, 232, 214, 0.7];
  const ranzen = klein(24, 24, DU, (s) => { s.kiste(2, 4, 19, 6, 11, 5, RZ, { v: 0.6 }); s.re(4, 13, 3, 5, PL[4]); s.re(16, 13, 3, 5, PL[4]); s.schlauch([[7, 4], [11, 1], [16, 4]], [1.2, 1.2], RZ, { rausch: 0 }); }), ball = klein(16, 16, DU, (s) => { s.kugel(8, 8, 6.4, 6.4, RZ, { v: 0.14, rausch: 0 }); s.form(1, 6, 15, 9, (x, y) => (x - 8) ** 2 + (y - 8) ** 2 < 36 ? PL[5] : null); }), bank = klein(48, 22, DU, (s) => { s.re(6, 11, 4, 10, PL[1]); s.re(38, 11, 4, 10, PL[1]); s.kiste(1, 3, 46, 8, 3, 2, RZ, { maser: 1 }); });
  raum('schule_a', (r, g, b) => r < 60 && g > r + 5 && g > b + 4, 'lrou', 9, (b, U, B, H, ox, oy) => {
    grund(b, U, (x, y, d) => { const m = r36(x, y) + (r5(x, y) - 0.5) * 0.2; if (m > 0.68 || d < 13 + r12(x, y) * 9) return tonVon(MO, 0.42 + (r5(x + 40, y) - 0.5) * 0.44 + (m > 0.68 && m < 0.7 ? 0.14 : 0) - (d < 12 ? (12 - d) * 0.012 : 0), x, y, 0.6); const j = Math.floor(y / 17), i = Math.floor((x + (j & 1) * 14) / 28), u = mod(x + (j & 1) * 14, 28), v = mod(y, 17), e = Math.min(u, 28 - u, v, 17 - v), li = Math.abs(r12(x * 0.5, y * 0.7) - 0.5); return tonVon(PL, 0.46 + (wurf(i, j, 6) - 0.5) * 0.16 + (e < 1 ? -0.2 : e < 2 ? 0.06 : 0) + (li < 0.03 ? 0.16 : 0) + (r5(x, y) - 0.5) * 0.12, x, y, 0.5); });
    const kreide = (x, y, w, h) => { for (const [a, c, e, f] of [[x, y, w, 2], [x, y + h, w + 2, 2], [x, y, 2, h], [x + w, y, 2, h]]) b.form(a, c, a + e, c + f, (X, Y) => r5(X * 2, Y * 2) > 0.24 ? KR : null); }; const X = B - 74, Y = H - 154; kreide(X, Y + 96, 22, 22); kreide(X, Y + 74, 22, 22); kreide(X - 11, Y + 52, 22, 22); kreide(X + 11, Y + 52, 22, 22); kreide(X, Y + 30, 22, 22); b.form(X - 6, Y + 6, X + 30, Y + 31, (u, v) => { const e = Math.hypot((u - X - 11) / 16, (v - Y - 30) / 19); return e < 1 && e > 0.88 ? KR : null; });
    const T = [tang(38, 6), tang(28, 7)], L = [[B - 104, H - 34, ranzen], [B - 28, H - 150, ranzen], [B - 124, H - 72, ball], [B - 196, H - 40, bank], [B - 40, H - 196, ball], [B - 286, H - 34, ranzen], [40, H - 24, bank], [B - 250, H - 22, ball]]; for (const [x, y, h] of plaetze(b, U, 44, 40, 181, 16)) if (h < 0.36 && Math.hypot(x - X - 11, (y - Y - 60) * 0.7) > 48) L.push([x, y, T[(h * 90 | 0) & 1]]); L.sort((p, q) => p[1] - q[1]); for (const [x, y, s] of L) { b.schatten(x + 3, y - 1, s.w * 0.44, 3, 0.26); stempel(b, s, x, y); } blasen(b, U, 40, 182);
  });
}
// Kammer der Namen: hinter der Wand lehnen noch mehr Tafeln, Reihe um Reihe im Moos. Auf manchen glimmt ein Name
{
  const ST = P3('#46586e', '#586e82', '#6e8896', '#8aa4ac', '#a8c0c0', '#c8d8d2'), BO = P3('#2c4450', '#365462', '#446874', '#587e84'), r24 = kachel(24, 7), r5 = kachel(5, 5), GLIMM = [150, 232, 212];
  const tafel = (n) => { const w = 36 + n % 3 * 5, h = 21 + (n * 7) % 8, glimm = n % 4 === 1; return klein(w + 2, h + 2, misch(BO[0], DU, 0.3), (s) => s.form(1, 1, w + 1, h + 1, (x, y) => { const a = (x + 0.5 - 1 - w / 2) / (w / 2), t = y - 1 - (n & 1 ? x : w - x) * 0.07, e = Math.min(x - 1, w - x, t); if (e < 0 || (n === 3 && x + t < 15) || (n === 6 && w - x + t < 12) || Math.min(x - 1, w - x) + t < 3) return null; if (e < 2) return tonVon(ST, t < 2 ? 0.86 : 0.5, x, y, 0.4); const z = Math.floor(t - 5) % 5; if (t > 5 && t < h - 6 && z < 2 && Math.abs(a) < 0.76 && hashI(x >> 1, (t / 5 | 0) * 3 + z, n + 50) > 0.42) return glimm ? GLIMM : ST[1]; if (hashI(x >> 2, y >> 2, n) > 0.9 || t > h - 5 - hashI(x >> 1, 2, n) * 5) return tonVon(TANG, 0.4 + hashI(x, y, 4) * 0.3, x, y, 0.5); return tonVon(ST, 0.6 - a * 0.2 - t * 0.004 + (r5(x, y + n * 9) - 0.5) * 0.18, x, y, 0.5); })); };
  raum('turm3', (r, g, b) => r < 50 && b < 82, 'lrou', 9, (b, U, B, H) => {
    grund(b, U, (x, y, d) => r24(x, y) + (r5(x, y) - 0.5) * 0.3 > 0.64 ? tonVon(TANG, 0.16 + (r5(x + 40, y) - 0.5) * 0.36, x, y, 0.6) : tonVon(BO, 0.46 + (r5(x, y + 60) - 0.5) * 0.24 + (r24(x + 90, y) - 0.5) * 0.4 - (d < 14 ? (14 - d) * 0.01 : 0), x, y, 0.7));
    const T = []; for (let i = 0; i < 8; i++) T.push(tafel(i)); const L = plaetze(b, U, 46, 29, 191, 9).sort((p, q) => p[1] - q[1]);
    for (const [x, y, h] of L) { if (h > 0.86) continue; const n = h * 997 | 0; b.schatten(x + 5, y - 1, 22, 4, 0.34); if (n % 8 % 4 === 1) lichtpunkt(b, x, y - 16, 30, GLIMM, 0.3); stempel(b, T[n % 8], x, y); }
  });
}
for (const id of ['wrack1', 'turm2', 'turm3', 'schule_a']) UMGEBUNG[id].rand = undefined;      // hier darf die Kamera wie bisher ein Stück über die Karte hinaus
}
