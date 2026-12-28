'use strict';
// ===================================================================
// NACHHALL  -  Malwerk fuer weiche, plastische Formen
// Jede Form ist eine geschlossene Kurve und wird wie ein Kissen aufgeblasen. Das Licht kommt von links oben, laeuft weich
// ueber die Woelbung, und jede Form wirft einen sanften Schatten auf das, was hinter ihr liegt.
// Alle Masse gelten fuer ein Blatt von 128 mal 128, Boden bei 118.
// ===================================================================
// Farbreihe aus einer Grundfarbe, 40 Stufen von tief bis Glanz. Grundton bei 0.64
function farbReihe(hex, o) {
  o = o || {}; const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  let h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = h * 60 + (o.dreh || 0); const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, hell = l > 0.78;
  const kalt = (a) => s < 0.04 ? 240 : (h > 20 && h < 75 ? h - a : hueToward(h, 265, a)), warm = (a) => s < 0.04 ? h : hueToward(h, 52, a), sat = hell ? s * 0.62 : s;
  const S = [[0, hsl2rgb(kalt(24), Math.max(sat * 0.62, 0.18), Math.max(0.1, l * 0.26))], [0.2, hsl2rgb(kalt(18), Math.max(sat * 0.72, 0.14), l * (hell ? 0.62 : 0.48))], [0.42, hsl2rgb(kalt(9), Math.max(sat * 0.86, 0.1), l * (hell ? 0.84 : 0.76))], [0.64, hsl2rgb(h, s, l)], [0.8, hsl2rgb(warm(6), s, Math.min(0.97, l + (1 - l) * 0.24))], [1, hsl2rgb(warm(12), s * 0.95, Math.min(0.99, l + (1 - l) * 0.62))]];
  return Array.from({ length: 40 }, (_, i) => { const v = i / 39; let k = 0; while (k < S.length - 2 && v > S[k + 1][0]) k++; const t = (v - S[k][0]) / (S[k + 1][0] - S[k][0]); return S[k][1].map((q, j) => q + (S[k + 1][1][j] - q) * t); });
}
const FEUER_REIHE = (() => { const S = [[0, [196, 62, 30]], [0.25, [236, 98, 34]], [0.5, [250, 150, 44]], [0.72, [255, 202, 74]], [0.88, [255, 236, 138]], [1, [255, 250, 214]]]; return Array.from({ length: 40 }, (_, i) => { const v = i / 39; let k = 0; while (k < 4 && v > S[k + 1][0]) k++; const t = (v - S[k][0]) / (S[k + 1][0] - S[k][0]); return S[k][1].map((q, j) => q + (S[k + 1][1][j] - q) * t); }); })();
class Malwerk {
  constructor(G, B, H) {
    this.w = B || G; this.h = H || G; this.q = G / 128; this.G = G; const n = this.w * this.h; this.licht = 1;
    this.teil = new Uint16Array(n); this.v = new Float32Array(n); this.far = new Uint8Array(n); this.far2 = new Uint8Array(n); this.mix = new Float32Array(n); this.nr = 0; this.reihen = [null];
  }
  farbe(R) { let i = this.reihen.indexOf(R); if (i < 0) { i = this.reihen.length; this.reihen.push(R); } return i; }
  // "x,y x,y! ..." als weiche Kurve, ! ist eine Spitze
  kurve(t) {
    if (typeof t !== 'string') return t;
    const P = t.trim().split(/\s+/).map(s => { const e = s.endsWith('!'), a = (e ? s.slice(0, -1) : s).split(','); return [+a[0], +a[1], e]; }), n = P.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], p = P[i], z = P[(i + 1) % n], c = P[(i + 2) % n], m1 = p[2] ? [(z[0] - p[0]) * 0.6, (z[1] - p[1]) * 0.6] : [(z[0] - a[0]) * 0.5, (z[1] - a[1]) * 0.5], m2 = z[2] ? [(z[0] - p[0]) * 0.6, (z[1] - p[1]) * 0.6] : [(c[0] - p[0]) * 0.5, (c[1] - p[1]) * 0.5];
      for (let k = 0; k < 10; k++) { const s = k / 10, s2 = s * s, s3 = s2 * s, h1 = 2 * s3 - 3 * s2 + 1, h2 = s3 - 2 * s2 + s, h3 = -2 * s3 + 3 * s2, h4 = s3 - s2; out.push([h1 * p[0] + h2 * m1[0] + h3 * z[0] + h4 * m2[0], h1 * p[1] + h2 * m1[1] + h3 * z[1] + h4 * m2[1]]); }
    }
    return out;
  }
  maske(t) {
    const L = t.maske ? [t] : Array.isArray(t) && t.length && (t[0].maske || typeof t[0] === 'string') ? t : [t], w = this.w, h = this.h, M = new Uint8Array(w * h), q = this.q;
    for (const f of L) {
      if (f.maske === 'rohr') { for (const [x, y, r] of f.K) { const X = x * q - 0.5, Y = y * q - 0.5, R = Math.max(0.55, r * q); for (let b = Math.max(0, Math.floor(Y - R)); b <= Math.min(h - 1, Y + R + 1); b++) for (let a = Math.max(0, Math.floor(X - R)); a <= Math.min(w - 1, X + R + 1); a++) if ((a - X) * (a - X) + (b - Y) * (b - Y) <= R * R) M[b * w + a] = 1; } continue; }
      const P = this.kurve(f), n = P.length;
      for (let y = 0; y < h; y++) {
        const Y = (y + 0.5) / q, S = [];
        for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if ((a[1] <= Y) !== (b[1] <= Y)) S.push([a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), a[1] < b[1] ? 1 : -1]); }
        S.sort((a, b) => a[0] - b[0]); let u = 0;
        for (let i = 0; i + 1 < S.length; i++) { u += S[i][1]; if (u) for (let x = Math.max(0, Math.ceil(S[i][0] * q - 0.5)); x < Math.min(w, S[i + 1][0] * q - 0.5); x++) M[y * w + x] = 1; }
      }
    }
    return M;
  }
  // Weichzeichner im Rechteck
  sanft(A, r, box) { const w = this.w, [x0, y0, x1, y1] = box, B = new Float32Array(A.length); r = Math.max(1, Math.round(r)); for (let y = y0; y <= y1; y++) { let s = 0; for (let x = x0 - r; x <= x1; x++) { if (x + r < w && x + r >= 0) s += A[y * w + x + r]; if (x - r - 1 >= 0) s -= A[y * w + x - r - 1]; if (x >= x0) B[y * w + x] = s / (2 * r + 1); } } const C = new Float32Array(A.length); for (let x = x0; x <= x1; x++) { let s = 0; for (let y = y0 - r; y <= y1; y++) { if (y + r < this.h && y + r >= 0) s += B[(y + r) * w + x]; if (y - r - 1 >= 0) s -= B[(y - r - 1) * w + x]; if (y >= y0) C[y * w + x] = s / (2 * r + 1); } } return C; }
  // o: hell (Licht dazu, negativ dunkler), flach (fester Ton), wolb (Woelbung, 1 Kugel), naht [[x,y,r],...] hier geht die Form weich in das Dahinter ueber, wurf (Schattenwurf 0 bis 1),
  //    drauf (nur auf Gemaltem), auf [Teile], weich (nur Farbe wechseln, Rand in Pixeln), feuer, v (Funktion x, y, Licht)
  form(t, R, o) {
    o = o || {}; const w = this.w, h = this.h, M = this.maske(t), n = w * h, c = this.farbe(R), q = this.q, E = o.auf && new Set(o.auf);
    let x0 = w, y0 = h, x1 = -1, y1 = -1; const nurDrauf = o.weich || o.drauf || E;
    for (let k = 0; k < n; k++) if (M[k]) { const x = k % w, y = (k / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return this.nr;
    const rand = Math.ceil(9 * q), box = [Math.max(0, x0 - rand), Math.max(0, y0 - rand), Math.min(w - 1, x1 + rand), Math.min(h - 1, y1 + rand)];
    if (o.weich) { const A = this.sanft(Float32Array.from(M), (o.weich === true ? 2 : o.weich) * q, box); for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) { const k = y * w + x; if (!this.teil[k] || E && !E.has(this.teil[k]) || A[k] < 0.02) continue; const a = A[k] * A[k] * (3 - 2 * A[k]) * (o.kraft || 1); if (a > 0.97) { this.far[k] = c; this.mix[k] = 0; } else { if (this.mix[k] > 0.5) this.far[k] = this.far2[k]; this.far2[k] = c; this.mix[k] = a; } } return this.nr; }
    if (nurDrauf) for (let k = 0; k < n; k++) if (M[k] && (!this.teil[k] || E && !E.has(this.teil[k]))) M[k] = 0;
    const nr = ++this.nr, bw = x1 - x0 + 3, bh = y1 - y0 + 3, U = new Float32Array(bw * bh), I = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M[y * w + x]) I.push((y - y0 + 1) * bw + x - x0 + 1);
    // aufblasen: Loesung der Seifenhautgleichung, die Wurzel daraus ist beim Kreis genau eine Kugel
    const it = Math.min(90, 24 + Math.min(bw, bh)); for (let i = 0; i < it; i++) { for (let j = 0; j < I.length; j++) { const k = I[j]; U[k] += 1.86 * ((U[k - 1] + U[k + 1] + U[k - bw] + U[k + bw] + 4) / 4 - U[k]); } for (let j = I.length - 1; j >= 0; j--) { const k = I[j]; U[k] += 1.5 * ((U[k - 1] + U[k + 1] + U[k - bw] + U[k + bw] + 4) / 4 - U[k]); } }
    let mx = 1; for (const k of I) if (U[k] > mx) mx = U[k];
    // Schattenwurf auf das, was schon da ist
    const wurf = o.wurf === undefined ? 0.24 : o.wurf, naht = o.naht || [], frei = (x, y) => { let a = 1; for (const [u, v, r] of naht) a = Math.min(a, Math.max(0, Math.hypot((x + 0.5) / q - u, (y + 0.5) / q - v) - r * 0.62) / (r * 0.38)); return Math.min(1, a); };
    if (wurf && nr > 1) { const A = this.sanft(Float32Array.from(M), 2.6 * q, box), sx = Math.round(1.6 * q * this.licht), sy = Math.round(2.4 * q); for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) { const k = y * w + x; if (M[k] || !this.teil[k]) continue; const X = x - sx, Y = y - sy; if (X < 0 || Y < 0 || X >= w) continue; this.v[k] = Math.max(0.1, this.v[k] - A[Y * w + X] * wurf * 1.5 * frei(x, y)); } }
    const wo = o.wolb || 0.86, kante = o.kante === undefined ? 0.2 : o.kante;
    for (const j of I) {
      const x = j % bw + x0 - 1, y = ((j / bw) | 0) + y0 - 1, k = y * w + x, gx = (U[j + 1] - U[j - 1]) / 2 * wo, gy = (U[j + bw] - U[j - bw]) / 2 * wo, z = 2 * Math.sqrt(U[j]) , l = Math.hypot(gx, gy, z) || 1, nx = -gx / l * this.licht, ny = -gy / l, nz = z / l;
      let v = 0.25 + 0.6 * (nx * -0.46 + ny * -0.56 + nz * 0.69); const hz = Math.max(0, nx * -0.3 + ny * -0.42 + nz * 0.86); v += Math.pow(hz, 26) * (o.glanz === undefined ? 0.07 : o.glanz); if (nx > 0 && ny > 0) v += Math.min(0.09, nx * ny * 0.34);
      if (o.feuer) v = Math.pow(U[j] / mx, 0.62) * 0.78 + (y - y0) / (y1 - y0) * 0.24 - 0.02; else if (o.flach !== undefined) v = o.flach;
      v += o.hell || 0; if (o.v) v = o.v((x + 0.5) / q, (y + 0.5) / q, v);
      if (kante && nr > 1 && !o.feuer) { let a = 0; for (const [u, e] of N4) { const X = x + u, Y = y + e; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (!M[i] && this.teil[i]) a = 1; } if (a) v -= kante * frei(x, y) * (nx + ny > 0 ? 1 : 0.55); }
      if (naht.length) { const f = frei(x, y); if (f < 1 && this.teil[k]) { v = v * f + this.v[k] * (1 - f); } }
      this.v[k] = Math.max(0.06, Math.min(1, v)); this.far[k] = c; this.mix[k] = 0; this.neu = 1; M[k] = 2;
    }
    for (const j of I) this.teil[(((j / bw) | 0) + y0 - 1) * w + j % bw + x0 - 1] = nr;
    return nr;
  }
  punkt(x, y, R, v, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const k = y * this.w + x; if (a !== undefined && a < 1) { if (!this.teil[k]) return; this.far2[k] = this.farbe(R); this.mix[k] = a; return; } if (!this.teil[k]) this.teil[k] = this.nr || 1; this.far[k] = this.farbe(R); this.mix[k] = 0; this.v[k] = v; }
  strich(t, R, v, dick) { const P = typeof t === 'string' ? t.trim().split(/\s+/).map(s => s.split(',').map(Number)) : t, q = this.q; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * q * 1.6) + 1; for (let j = 0; j <= n; j++) { const s = j / n, f = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * s + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * s * s + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * s * s * s), X = Math.floor(f(0) * q), Y = Math.floor(f(1) * q); for (let u = 0; u < (dick || 1); u++) if (X >= 0 && Y + u >= 0 && X < this.w && Y + u < this.h && this.teil[(Y + u) * this.w + X]) this.punkt(X, Y + u, R, v === undefined ? 0.14 : v); } } }
  // Auge: Mitte, halbe Breite, halbe Hoehe. iris Farbreihe, blick -1 bis 1, lid 0 bis 1 (Oberlid), zorn (Lid faellt zur Nase), nase Richtung zur Nase, zu
  auge(x, y, b, h, o) {
    o = o || {}; const q = this.q, X = x * q - 0.5, Y = y * q - 0.5, B = Math.max(1.1, b * q), H = Math.max(1.6, h * q), S = Malwerk.SCHWARZ, W = Malwerk.WEISS, nase = o.nase || 1;
    if (o.zu) { for (let i = -Math.ceil(B); i <= B; i++) { const v = Y + H * 0.35 - (i / B) * (i / B) * H * 0.35; for (let u = 0; u < Math.max(1, Math.round(q * 1.4)); u++) this.punkt(X + i + 0.5, v + u, S, 0.3); } return; }
    for (let j = -Math.ceil(H) - 1; j <= H + 1; j++) for (let i = -Math.ceil(B) - 1; i <= B + 1; i++) {
      const u = i / B, v = j / H, d = Math.pow(Math.pow(Math.abs(u), 2.2) + Math.pow(Math.abs(v), 2.2), 1 / 2.2), px = X + i + 0.5, py = Y + j + 0.5, lid = -1.1 + (o.lid || 0) + (o.zorn || 0) * u * nase; if (d > 1.02) continue; if (v < lid) continue;
      if (this.G < 90) { const gl = i <= -B * 0.1 && j <= -H * 0.3 && d < 0.9; this.punkt(px, py, gl ? W : S, gl ? 0.9 : 0.25); continue; }
      const rand = d > 1 - 1.1 / Math.min(B, H), iu = u - (o.blick || 0) * 0.2, iv = v - 0.02, di = Math.hypot(iu / 0.88, iv / 0.95), gl = Math.hypot((u + 0.22 - (o.blick || 0) * 0.1) * B, (v + 0.4) * H), gr = Math.max(1.2, B * 0.32);
      if (gl < gr) this.punkt(px, py, W, 0.9);
      else if (rand || v < lid + 1.6 / H) this.punkt(px, py, S, v < 0.3 ? 0.12 : 0.34);
      else if (Math.hypot((u - 0.3) * B, (v - 0.5) * H) < gr * 0.52) this.punkt(px, py, W, 0.8);
      else if (di < 0.9) { if (o.schlitz ? Math.abs(iu) < 0.2 && Math.abs(iv) < 0.6 : di < (o.pupille || 0.46)) this.punkt(px, py, S, 0.12); else this.punkt(px, py, o.iris || S, 0.42 + v * 0.42); }
      else this.punkt(px, py, W, 0.62 + v * 0.2);
    }
  }
  fertig() {
    const w = this.w, h = this.h, out = document.createElement('canvas'); out.width = w; out.height = h; const X = out.getContext('2d'), I = X.createImageData(w, h), a = I.data, hol = (k, x, y) => { const t = Math.max(0, Math.min(39, Math.floor(this.v[k] * 39 + (Malwerk.RASTER[(y & 3) * 4 + (x & 3)] / 16) * 1.6 - 0.3))), A = this.reihen[this.far[k]][t], m = this.mix[k]; if (!m) return A; const B = this.reihen[this.far2[k]][t]; return [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m, A[2] + (B[2] - A[2]) * m]; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x; let f = null; if (this.teil[k]) f = hol(k, x, y);
      else for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const xx = x + u, yy = y + v; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (this.teil[j]) { const R = this.reihen[this.mix[j] > 0.5 ? this.far2[j] : this.far[j]]; f = R[u + v > 0 ? 5 : 2]; break; } }
      if (f) { a[k * 4] = f[0]; a[k * 4 + 1] = f[1]; a[k * 4 + 2] = f[2]; a[k * 4 + 3] = 255; }
    }
    X.putImageData(I, 0, 0); return out;
  }
}
Malwerk.RASTER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
Malwerk.SCHWARZ = farbReihe('#4c4262'); Malwerk.WEISS = farbReihe('#f4f5fb');
// Runde Glieder: Stuetzpunkte [x, y, Radius], dazwischen weich
function rohr(...P) { const K = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j <= 24; j++) { const s = j / 24, f = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * s + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * s * s + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * s * s * s); K.push([f(0), f(1), Math.max(0.3, f(2))]); } } return { maske: 'rohr', K }; }
function oval(x, y, a, b, w) { const P = [], c = Math.cos(w || 0), s = Math.sin(w || 0); for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * (b === undefined ? a : b); P.push([x + u * c - v * s, y + u * s + v * c]); } return P; }
