'use strict';
// ===================================================================
// NACHHALL  -  Bilder der Welt: Pixelkunst-Boden mit weichen Auto-Kanten, dichter Wald,
// Haeuser mit Traufe, Zubehoer, Figuren, Kampfhintergrund. Alles eigene Malroutinen.
// Ein Feld misst 32 Bildpunkte. Gegenstaende ragen ueber ihr Feld hinaus und werden nach Tiefe sortiert.
// ===================================================================
const K2 = 32;
const farbe3 = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
function hashI(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function rausch2(x, y, g, s) {
  const u = x / g, v = y / g, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy);
  const p = hashI(i, j, s), q = hashI(i + 1, j, s), r = hashI(i, j + 1, s), t = hashI(i + 1, j + 1, s), o = p + (q - p) * a, u2 = r + (t - r) * a; return o + (u2 - o) * b;
}
function mal(w, h, seed) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return malAuf(x, seed, c); }
function malAuf(x, seed, c) {
  const r = mulberry(seed || 1);
  return {
    c, x, r,
    re(a, b, w, h, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); },
    px(a, b, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), 1, 1); },
    el(cx, cy, rx, ry, col) { x.fillStyle = col; for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { const d = (j + 0.5 - cy) / ry; if (d * d >= 1) continue; const hw = Math.sqrt(1 - d * d) * rx; x.fillRect(Math.round(cx - hw), j, Math.max(1, Math.round(hw * 2)), 1); } },
    li(x0, y0, x1, y1, col) { x.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); },
    rausch(n, cols, x0, y0, w, h) { for (let i = 0; i < n; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), 1, 1); } },
  };
}
function formBild(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const col = fn(i, j); if (col) { const p = (j * w + i) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; } }
  x.putImageData(im, 0, 0); return c;
}
function umriss(c, col) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width, h = c.height, voll = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) voll[i] = a[i * 4 + 3] > 200 ? 1 : 0;
  const n = parseInt(col.slice(1), 16);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const i = y * w + xx; if (voll[i]) continue; if ((xx > 0 && voll[i - 1]) || (xx < w - 1 && voll[i + 1]) || (y > 0 && voll[i - w]) || (y < h - 1 && voll[i + w])) { a[i * 4] = n >> 16; a[i * 4 + 1] = (n >> 8) & 255; a[i * 4 + 2] = n & 255; a[i * 4 + 3] = 255; } }
  x.putImageData(d, 0, 0); return c;
}

// ---------- Dschungel: breite Kronen, Palmen, Lianen, Moos ----------
const LAUB = [
  ['#0e3a28', '#1a5c38', '#2a7a44', '#3e9a52', '#6ec86a'].map(farbe3),
  ['#0c342c', '#165848', '#247858', '#389868', '#62c47a'].map(farbe3),
  ['#1a4020', '#2e6430', '#468438', '#68a848', '#96cc62'].map(farbe3),
  ['#143828', '#246044', '#348058', '#4ea068', '#7ec888'].map(farbe3),
  ['#123428', '#1e5840', '#2e7850', '#449868', '#70c880'].map(farbe3),
];
const RINDE = ['#2a1c12', '#4a3420', '#6a4a2c', '#8a6840', '#b08a58'].map(farbe3);
const BLUETE = [[232, 92, 88], [244, 196, 64], [214, 72, 140], [248, 140, 72]];
function blattTon(x, y) {
  const ry = Math.floor(y / 5), ox = (ry & 1) * 3, lx = ((x + ox) % 7 + 7) % 7, ly = y - ry * 5, dx = (lx - 3) / 3.4, dy = (ly - 2.4) / 2.6;
  if (dx * dx + dy * dy > 1) return -1; if (ly <= 1 || (lx <= 1 && ly <= 2)) return 1; return 0;
}
function kronenTon(haufen, x, y) {
  let best = -1, bi = -1; for (let i = 0; i < haufen.length; i++) { const q = haufen[i], dx = (x - q[0]) / q[2], dy = (y - q[1]) / (q[3] || q[2]), h = 1 - Math.sqrt(dx * dx + dy * dy); if (h > 0 && h + i * 0.02 > best) { best = h + i * 0.02; bi = i; } }
  if (bi < 0) return -1;
  const q = haufen[bi], nx = (x - q[0]) / q[2], ny = (y - q[1]) / (q[3] || q[2]), licht = -(nx * 0.55 + ny * 0.85) * 0.8 + (best - bi * 0.02) * 0.3;
  let t = licht < -0.38 ? 0 : licht < -0.02 ? 1 : licht < 0.36 ? 2 : 3; const b = blattTon(x, y);
  if (b < 0) t = Math.max(0, t - 1); else if (b > 0) t = Math.min(4, t + 1);
  return t;
}
function stammFarbe(x, y, mitte, halb) { const d = (x - mitte) / halb; let t = d < -0.55 ? 3 : d < 0.1 ? 2 : d < 0.6 ? 1 : 0; if ((x * 3 + y) % 7 === 0 && t > 0) t--; if ((x + y * 2) % 11 === 0 && t < 4) t++; return RINDE[t]; }
function baumLaub(seed, ton, gr) {
  const r = mulberry(seed), s = gr || 1, w = Math.round(78 * s), h = Math.round(104 * s), mx = w / 2, P = LAUB[ton % LAUB.length];
  const haufen = [[mx - 20 * s, 50 * s, 16 * s, 12 * s], [mx + 20 * s, 50 * s, 16 * s, 12 * s], [mx, 56 * s, 18 * s, 13 * s], [mx - 24 * s, 36 * s, 14 * s, 11 * s], [mx + 24 * s, 36 * s, 14 * s, 11 * s], [mx - 8 * s, 30 * s, 18 * s, 13 * s], [mx + 10 * s, 28 * s, 17 * s, 12 * s], [mx, 16 * s, 16 * s, 12 * s], [mx - 16 * s, 20 * s, 13 * s, 10 * s], [mx + 16 * s, 18 * s, 13 * s, 10 * s]];
  for (const q of haufen) { q[0] += (r() - 0.5) * 3 * s; q[1] += (r() - 0.5) * 2 * s; q[2] *= 0.94 + r() * 0.12; }
  const fr = []; for (let i = 0; i < 5; i++) fr.push([mx + (r() - 0.5) * 46 * s, (14 + r() * 34) * s, BLUETE[Math.floor(r() * BLUETE.length)]]);
  const lianen = []; for (let i = 0; i < 4; i++) lianen.push([mx - 22 * s + r() * 44 * s, 48 * s + r() * 10 * s, 16 * s + r() * 22 * s]);
  const c = formBild(w, h, (x, y) => {
    const t = kronenTon(haufen, x, y);
    if (t >= 0) {
      for (const f of fr) { const dx = x - f[0], dy = y - f[1]; if (dx * dx + dy * dy < 3.6) return dx + dy < 0 ? [Math.min(255, f[2][0] + 30), Math.min(255, f[2][1] + 30), Math.min(255, f[2][2] + 24)] : f[2]; }
      return P[t];
    }
    for (const L of lianen) { const sway = Math.sin((y - L[1]) * 0.18) * 1.6; if (y > L[1] && y < L[1] + L[2] && Math.abs(x - L[0] - sway) < 1.2) return y % 5 < 2 ? [46, 122, 62] : [28, 86, 48]; }
    const hb = (y > h - 10 ? 7 + (y - h + 10) * 0.45 : 6.2) * Math.max(0.85, s);
    if (y > 54 * s && y < h - 2 && Math.abs(x - mx) < hb) {
      if ((x + y * 2) % 9 === 0) return [58, 122, 62];
      return y < 64 * s ? RINDE[0] : stammFarbe(x, y, mx, hb);
    }
    return null;
  });
  return umriss(c, '#0c2820');
}
function baumPalme(seed, gr) {
  const r = mulberry(seed), s = gr || 1, w = Math.round(72 * s), h = Math.round(112 * s), mx = w / 2, P = LAUB[2];
  const neig = (r() - 0.5) * 8 * s, krone = 28 * s;
  const wedel = []; for (let i = 0; i < 7; i++) { const a = -2.5 + i * 0.78 + (r() - 0.5) * 0.12; wedel.push([Math.cos(a), Math.sin(a) * 0.72, 22 * s + r() * 8 * s]); }
  const c = formBild(w, h, (x, y) => {
    const kx = mx + neig, ky = krone;
    for (const f of wedel) {
      const dx = x - kx, dy = y - ky, along = dx * f[0] + dy * f[1], side = -dx * f[1] + dy * f[0];
      if (along < 0 || along > f[2]) continue;
      const breite = 5.2 * s * (1 - along / f[2]) + 0.6;
      if (Math.abs(side) < breite) {
        const licht = -f[0] * 0.4 - f[1] * 0.5;
        let t = licht > 0.25 ? 3 : licht > 0 ? 2 : 1;
        if (Math.abs(side) > breite - 1.1) t = Math.max(0, t - 1);
        if (Math.abs(side) < 0.8) t = Math.min(4, t + 1);
        return P[t];
      }
    }
    if ((x - kx) * (x - kx) + (y - ky) * (y - ky) < 16 * s) return [196, 150, 64];
    const stammX = mx + neig * (1 - y / h) * 0.35;
    const hb = 3.2 * s + (y > h - 12 ? 1.4 : 0);
    if (y > krone && y < h - 1 && Math.abs(x - stammX) < hb) {
      if ((y | 0) % 6 === 0) return RINDE[1];
      return x < stammX - 0.6 ? RINDE[3] : x > stammX + 0.8 ? RINDE[1] : RINDE[2];
    }
    return null;
  });
  return umriss(c, '#0c2820');
}
function baumBanane(seed, gr) {
  const r = mulberry(seed), s = gr || 1, w = Math.round(64 * s), h = Math.round(78 * s), mx = w / 2, P = LAUB[1];
  const blaetter = [[-1, 0.15, 26], [1, 0.1, 26], [-0.55, -0.7, 22], [0.5, -0.75, 22], [0, -1, 18], [-0.9, 0.55, 18], [0.85, 0.5, 18]];
  const c = formBild(w, h, (x, y) => {
    const kx = mx, ky = 30 * s;
    for (const f of blaetter) {
      const dx = x - kx, dy = y - ky, along = dx * f[0] + dy * f[1], side = -dx * f[1] + dy * f[0];
      if (along < -2 || along > f[2] * s) continue;
      const breite = (7.5 * s) * (0.35 + 0.65 * Math.sin(Math.min(1, along / (f[2] * s)) * Math.PI));
      if (Math.abs(side) < breite) {
        let t = side < -1 ? 3 : side > 2 ? 1 : 2;
        if (Math.abs(side) < 0.7) return P[4];
        if ((along | 0) % 5 === 0) t = Math.max(0, t - 1);
        return P[t];
      }
    }
    if (y > 28 * s && y < h - 2 && Math.abs(x - mx) < 4.2 * s) return x < mx ? [62, 120, 52] : [36, 84, 40];
    return null;
  });
  return umriss(c, '#0c2820');
}
function buschBild(seed, ton, beeren) {
  const r = mulberry(seed), P = LAUB[ton % LAUB.length];
  const c = formBild(36, 30, (x, y) => {
    let best = -1;
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.55, cx = 18 + Math.cos(a) * 8, cy = 16 + Math.sin(a) * 5;
      const dx = (x - cx) / 7, dy = (y - cy) / 9, d = dx * dx + dy * dy;
      if (d < 1 && 1 - d > best) best = 1 - d;
    }
    if (best < 0) {
      if (y > 22 && Math.abs(x - 18) < 2) return RINDE[2];
      return null;
    }
    let t = best > 0.62 ? 3 : best > 0.32 ? 2 : 1;
    if (x < 16 && y < 14) t = Math.min(4, t + 1);
    if (beeren && hashI(x, y, seed) > 0.92) return beeren === 2 ? [246, 236, 246] : [232, 92, 88];
    return P[t];
  });
  return umriss(c, '#0c2820');
}
const BAUM = [];
function baueBaeume() {
  if (BAUM.length) return;
  for (const g of [0.7, 0.94, 1.08]) {
    const reihe = [];
    for (let v = 0; v < 4; v++) reihe.push(baumLaub(11 + v * 7, v % 3, g * (1 + (v % 3) * 0.03)));
    for (let v = 0; v < 3; v++) reihe.push(baumPalme(51 + v * 5, g * (0.92 + (v % 2) * 0.04)));
    for (let v = 0; v < 2; v++) reihe.push(baumBanane(71 + v * 4, g * 0.96));
    reihe.push(baumLaub(91, 3, g * 1.02)); reihe.push(baumLaub(97, 0, g * 0.96)); reihe.push(baumPalme(101, g * 0.9));
    BAUM.push(reihe);
  }
}
function baumNr(x, y) { const z = hashI(x, y, 5); if (z < 0.16) return 4 + Math.floor(hashI(x, y, 9) * 3); if (z < 0.28) return 7 + Math.floor(hashI(x, y, 8) * 2); if (z < 0.36) return 9 + Math.floor(hashI(x, y, 4) * 3); return Math.floor(hashI(x, y, 9) * 4); }
const KRONEN = new WeakMap();
function kronenStueck(b, h) {
  let c = KRONEN.get(b); if (c) return c;
  c = document.createElement('canvas'); c.width = b.width; c.height = Math.max(h, Math.round(b.height * 0.62));
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(b, 0, 0, b.width, h, 0, 0, b.width, h);
  KRONEN.set(b, c); return c;
}
function baumDing(x, y, tiefe) {
  const b = BAUM[Math.min(2, tiefe)][baumNr(x, y)], bx = x * K2 + 16 - (b.width >> 1) + Math.round((hashI(x, y, 3) - 0.5) * 2), by = y * K2 + 31;
  return { y: y * K2 + 31, x: bx, t: by - b.height, b, s: [x * K2 + 18, by + 2, 14 + Math.min(2, tiefe) * 3] };
}
function hausKasten(x0, y0, x1, y1) {
  const bh = y1 - y0 + 1, hoehe = bh * 32 + (bh >= 3 ? 44 : 38);
  return { l: x0 * K2 - 14, r: (x1 + 1) * K2 + 14, t: (y1 + 1) * K2 - hoehe - 4, b: (y1 + 1) * K2 + 6 };
}
function baumTrifftHaus(x, y, tiefe, kaesten) {
  const o = baumDing(x, y, tiefe), l = o.x - 2, r = o.x + o.b.width + 2, t = o.t - 2, b = o.t + o.b.height + 2;
  return kaesten.some(k => l < k.r && r > k.l && t < k.b && b > k.t);
}
function wegZeichen(ch) { return ch === '=' || ch === ':' || ch === 'B' || ch === 'D'; }
function kachelAussen(k, x, y) {
  if (y >= 0 && x >= 0 && y < k.h && x < k.w) { const c = k.z[y][x]; return c === '#' && k.ohneBaum && k.ohneBaum.has(y * k.w + x) ? '.' : c; }
  const ix = x < 0 ? 0 : x >= k.w ? k.w - 1 : x, iy = y < 0 ? 0 : y >= k.h ? k.h - 1 : y;
  const innen = k.z[iy][ix];
  if (wegZeichen(innen)) return innen === ':' ? ':' : '=';
  return innen === '~' ? '~' : '#';
}
function amAusgang(k, x, y) {
  const ix = x < 0 ? 0 : x >= k.w ? k.w - 1 : x;
  if (y < 0) return wegZeichen(k.z[0][ix]);
  if (y >= k.h) return wegZeichen(k.z[k.h - 1][ix]);
  if (x < 0) return wegZeichen(k.z[Math.max(0, Math.min(k.h - 1, y))][0]);
  if (x >= k.w) return wegZeichen(k.z[Math.max(0, Math.min(k.h - 1, y))][k.w - 1]);
  return false;
}
function hausKaesten(k) {
  const out = [], gesehen = new Set();
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (!'RWDZH'.includes(k.z[y][x]) || gesehen.has(y * k.w + x)) continue;
    let x0 = x, x1 = x, y0 = y, y1 = y; const offen = [[x, y]]; gesehen.add(y * k.w + x);
    while (offen.length) { const [a, b] = offen.pop(); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + da, e = b + db; if (c >= 0 && e >= 0 && c < k.w && e < k.h && 'RWDZH'.includes(k.z[e][c]) && !gesehen.has(e * k.w + c)) { gesehen.add(e * k.w + c); offen.push([c, e]); } } }
    out.push(hausKasten(x0, y0, x1, y1));
  }
  return out;
}

// ---------- Boden: weiche Auto-Kanten, runde Pflastersteine, Ufer mit Schaum ----------
const AUSSEN_WEG = '=D', AUSSEN_BAU = 'RWZH';
const TON = {
  gras: ['#3f8a42', '#4a9a48', '#56a650', '#64b45a', '#78c468'].map(farbe3),
  grasKante: farbe3('#3d8640'), grasLicht: farbe3('#7ec86a'), grasDunkel: farbe3('#2f6e36'),
  wald: ['#2f6a38', '#3a7a40', '#468646', '#529450'].map(farbe3),
  hoch: ['#2f6e38', '#3a7e40', '#468a48'].map(farbe3),
  sand: ['#e4cc96', '#d4b882', '#eed8a8', '#c4a46e'].map(farbe3),
  sandRand: farbe3('#b08c58'), sandInnen: farbe3('#d4b882'), sandKorn: farbe3('#f0e0b4'),
  stein: ['#c9c2b2', '#c0b8a8', '#b3ab9b', '#d2cbbd', '#c4bcac'].map(farbe3),
  steinH: farbe3('#ddd6c8'), steinD: farbe3('#9a9284'), fuge: farbe3('#8e8678'), fugeD: farbe3('#7a7266'),
  wasser: ['#3a9aaa', '#247e90', '#1a6878', '#5eb8c4', '#145060'].map(farbe3),
  welle: farbe3('#9adce0'), schaum: farbe3('#e8f6f4'), wasserTief: farbe3('#124e5c'),
  ufer: ['#4e6a40', '#6a7e4c', '#8a9460', '#3e7a46'].map(farbe3),
};
// Weiches Fleckenmuster, einmal gerechnet und gekachelt: Wiese und Wege bekommen Inseln statt Quadrate
let FLECKEN = null, WELLEN = null;
function fleck(x, y) {
  if (!FLECKEN) { FLECKEN = new Float32Array(512 * 512); WELLEN = new Float32Array(512 * 512); const n = (a, b, g, s) => { const m = 512 / g, u = a / g, v = b / g, i = u | 0, j = v | 0, fx = u - i, fy = v - j, p = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy), h = (c, d) => hashI(c % m, d % m, s); return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q; }; for (let b = 0; b < 512; b++) for (let a = 0; a < 512; a++) FLECKEN[b * 512 + a] = n(a, b, 64, 3) * 0.55 + n(a, b, 16, 7) * 0.33 + n(a, b, 4, 11) * 0.12; for (let b = 0; b < 512; b++) for (let a = 0; a < 512; a++) WELLEN[b * 512 + a] = n(a, b, 64, 23) * 0.5 + n(a, b, 32, 29) * 0.38 + n(a, b, 16, 31) * 0.12 - 0.5; }
  return FLECKEN[((y & 511) << 9) | (x & 511)];
}
const welle = (x, y) => WELLEN[((y & 511) << 9) | (x & 511)];
function grasFarbe(x, y, art) {
  const tx = x >> 5, ty = y >> 5, lx = x & 31, ly = y & 31, feld = fleck(x, y);
  let c = art === 1 ? (feld < 0.46 ? TON.wald[1] : TON.wald[2]) : art === 2 ? TON.hoch[1] : (feld < 0.39 ? TON.gras[1] : feld < 0.405 && (x + y) & 1 ? TON.gras[1] : feld > 0.66 ? TON.gras[3] : TON.gras[2]);
  if (art !== 0) return c;
  const hx = 3 + Math.floor(hashI(tx, ty, 14) * 22), hy = 5 + Math.floor(hashI(tx, ty, 15) * 18);
  if (lx >= hx && lx <= hx + 1 && ly >= hy && ly <= hy + 2) return TON.grasDunkel;
  if (lx === hx + 1 && ly === hy - 1) return TON.grasLicht;
  const hx2 = 6 + Math.floor(hashI(tx, ty, 16) * 18), hy2 = 8 + Math.floor(hashI(tx, ty, 18) * 16);
  if (hashI(tx, ty, 21) > 0.45 && lx === hx2 && ly >= hy2 && ly <= hy2 + 1) return TON.gras[0];
  return c;
}
function wegFarbe(x, y) {
  const n = fleck(x * 2 + 90, y * 2 + 40);
  if (n < 0.37) return TON.sand[1];
  if (n > 0.64) return TON.sand[2];
  return TON.sand[0];
}
function pflasterFarbe(x, y) {
  const rowH = 9, colW = 12, row = Math.floor(y / rowH);
  let best = 9, hit = null;
  for (let r = row - 1; r <= row + 1; r++) {
    const shift = (r & 1) * 6, base = Math.floor((x + shift) / colW);
    for (let c = base - 1; c <= base + 1; c++) {
      const hz = hashI(c, r, 7), cx = c * colW - shift + 5.6 + (hz - 0.5) * 1.6, cy = r * rowH + 4.2 + (hashI(c, r, 9) - 0.5) * 0.9;
      const rx = 5.1 + hz * 0.9, ry = 3.5 + hashI(c, r, 11) * 0.55;
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d < best) { best = d; hit = { d, dx, dy, hz, cx, cy }; }
    }
  }
  if (!hit || hit.d > 1) return hit && hit.d < 1.22 ? TON.fugeD : TON.fuge;
  if (hit.d > 0.8) return hit.dy > 0.12 || hit.dx > 0.18 ? TON.steinD : TON.fuge;
  if (hit.dy < -0.32 && hit.dx < 0.2) return TON.steinH;
  if (hit.dy > 0.38) return TON.steinD;
  if (hit.dx < -0.45) return TON.stein[3];
  return TON.stein[hit.hz < 0.22 ? 0 : hit.hz < 0.46 ? 1 : hit.hz < 0.7 ? 2 : hit.hz < 0.88 ? 3 : 4];
}
function wasserFarbe(x, y, ph, art) {
  if (art === 1) return TON.wasser[0];
  const tx = x >> 5, ty = y >> 5, lx = x & 31, ly = y & 31;
  let c = art === 2 ? TON.wasser[2] : TON.wasser[1];
  const hz = hashI(tx, ty, 19);
  if (hz > 0.55) {
    const gx = 4 + ((ph * 5 + tx * 2 + ty * 3) % 20), gy = 8 + ((ty * 2 + ph) % 12);
    if (ly === gy && lx >= gx && lx <= gx + 2) c = TON.welle;
    else if (ly === gy && lx === gx + 3) c = TON.wasser[3];
  } else if (hz < 0.18 && ly === 18 && lx >= 10 && lx <= 13) c = TON.wasser[2];
  return c;
}
function bodenBild(k) {
  if (k.titel !== 'Blätterdach') { const kn = hausKaesten(k); k.ohneBaum = new Set(); if (kn.length) for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '#') { let t = 0; while (t < 2 && (y - 1 - t < 0 || k.z[y - 1 - t][x] === '#')) t++; if (baumTrifftHaus(x, y, t, kn)) k.ohneBaum.add(y * k.w + x); } }
  fleck(0, 0); const W = k.w * K2, H = k.h * K2, w2 = k.w + 2, at = (x, y) => kachelAussen(k, x, y);
  const klasse = (set) => { const f = new Float32Array(w2 * (k.h + 2)); for (let j = -1; j <= k.h; j++) for (let i = -1; i <= k.w; i++) f[(j + 1) * w2 + i + 1] = set.includes(at(i, j)) ? 1 : 0; return f; };
  const F = [klasse(AUSSEN_WEG), klasse(':w'), klasse('~B'), klasse(','), klasse('#'), klasse(AUSSEN_BAU)];
  const basis = new Uint8ClampedArray(W * H * 4), nass = [], v = new Float32Array(6), ist = new Uint8Array(W * H), KLAR = klasse('BD:RWZHw'), klar = (i, j) => (i < 0 || j < 0 || i >= k.w || j >= k.h) ? 0 : KLAR[(j + 1) * w2 + i + 1];
  const EINS = new Uint8Array(w2 * (k.h + 2)); for (let o = 0; o + w2 + 1 < EINS.length; o++) EINS[o] = F.every(f => f[o] === f[o + 1] && f[o] === f[o + w2] && f[o] === f[o + w2 + 1]) ? 1 : 0;      // mitten in einer Flaeche muss nichts gemischt werden
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let wx = 0, wy = 0; if (k.bio !== 'archiv' && !klar(x >> 5, y >> 5)) { wx = welle(x + 200, y) * 34; wy = welle(x, y + 260) * 34; const r = Math.min(1, Math.min(x, y, W - 1 - x, H - 1 - y) / 20, klar((x >> 5) - 1, y >> 5) ? ((x & 31) + 1) / 32 : 1, klar((x >> 5) + 1, y >> 5) ? (32 - (x & 31)) / 32 : 1, klar(x >> 5, (y >> 5) - 1) ? ((y & 31) + 1) / 32 : 1, klar(x >> 5, (y >> 5) + 1) ? (32 - (y & 31)) / 32 : 1); wx *= r; wy *= r; }
      const vv = (y + wy - 15.5) / 32, j = Math.max(-1, Math.min(k.h - 1, Math.floor(vv))), b = vv - j, u = (x + wx - 15.5) / 32, i = Math.max(-1, Math.min(k.w - 1, Math.floor(u))), a = u - i, o = (j + 1) * w2 + i + 1;
      if (EINS[o]) for (let q = 0; q < 6; q++) v[q] = F[q][o]; else for (let q = 0; q < 6; q++) { const f = F[q]; v[q] = (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + w2] * (1 - a) + f[o + w2 + 1] * a) * b; }
      const wob = (hashI(x >> 2, y >> 2, 3) - 0.5) * 0.04;
      let c = v[4] + wob > 0.5 ? grasFarbe(x, y, 1) : v[4] + wob > 0.4 ? TON.gras[0] : v[2] > 0.99 ? null : grasFarbe(x, y, 0);
      if (v[3] + wob > 0.5) c = grasFarbe(x, y, 2); else if (v[3] + wob > 0.42) c = TON.grasKante;
      const fp = v[0] + wob * 0.75;
      if (fp > 0.5) c = fp < 0.56 ? TON.sandRand : fp < 0.62 ? TON.sandInnen : wegFarbe(x, y);
      else if (fp > 0.44) c = TON.grasKante;
      const fc = v[1] + wob * 0.28;
      if (fc > 0.5) c = fc < 0.545 ? TON.fuge : pflasterFarbe(x, y);
      else if (fc > 0.45 && fp <= 0.5) c = TON.grasKante;
      const fa = v[2] + wob * 0.9;
      if (fa > 0.48) { c = null; ist[y * W + x] = 1; nass.push(y * W + x, fa < 0.58 ? 1 : fa > 0.88 ? 2 : 0); }
      else if (fa > 0.22) c = fa > 0.4 ? TON.ufer[0] : fa > 0.32 ? TON.ufer[1] : fa > 0.26 ? TON.ufer[2] : TON.ufer[3];
      if (c) { const p = (y * W + x) * 4; basis[p] = c[0]; basis[p + 1] = c[1]; basis[p + 2] = c[2]; basis[p + 3] = 255; }
    }
  }
  // Abstand jedes Wasserpunkts zum Ufer in vier Richtungen, damit Schaum und Schatten der Uferlinie folgen
  const dO = new Uint8Array(W * H), dU = new Uint8Array(W * H), dL = new Uint8Array(W * H), dR = new Uint8Array(W * H);
  if (nass.length) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (ist[p]) { dO[p] = y ? Math.min(99, dO[p - W] + 1) : 99; dL[p] = x ? Math.min(99, dL[p - 1] + 1) : 99; } const q = W * H - 1 - p; if (ist[q]) { dU[q] = y ? Math.min(99, dU[q + W] + 1) : 99; dR[q] = x ? Math.min(99, dR[q + 1] + 1) : 99; } }
  const bilder = [];
  for (let ph = 0; ph < (nass.length ? 3 : 1); ph++) {
    const d = new Uint8ClampedArray(basis);
    for (let q = 0; q < nass.length; q += 2) {
      const idx = nass[q], art = nass[q + 1], x = idx % W, y = (idx - x) / W; let c = wasserFarbe(x, y, ph, art);
      const o = dO[idx] - 1, u = dU[idx] - 1, l = dL[idx] - 1, r = dR[idx] - 1, w = ((x * 7 + ph * 11) >> 4) & 1;
      if (o < 10) c = o < 2 + w ? TON.schaum : o < 6 ? TON.wasser[3] : art === 1 ? c : TON.wasser[0];
      if (l < 6 && o > 1) c = l < 2 ? TON.schaum : TON.wasser[3];
      if (r < 6) c = r < 2 ? TON.wasserTief : TON.wasser[0];
      if (u < 8) c = u < 2 ? TON.wasserTief : u < 5 ? TON.wasser[2] : TON.wasser[0];
      const p = idx * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
    }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const X = cv.getContext('2d'); X.imageSmoothingEnabled = false; X.putImageData(new ImageData(d, W, H), 0, 0);
    bodenSchmuck(k, X, at); dschungelLicht(k, X); if (k.titel === 'Blätterdach') maleBlaetterdach(k, X, at); bilder.push(cv);
  }
  return bilder;
}
// Unter einem Brief geht der Weg weiter: gemalt wird das Feld darunter. Der Boden bleibt nach dem Aufheben stehen, sonst wäre dort ein Loch im Steg
{ const alt = bodenBild; bodenBild = function (k) { const B = (k.briefe || []).filter(b => k.z[b.y][b.x] === 'E' && '=:B'.includes(b.unter)); for (const b of B) k.z[b.y][b.x] = b.unter; try { return alt(k); } finally { for (const b of B) k.z[b.y][b.x] = 'E'; } }; }
function halmBueschel(m, x, y, gross) {
  m.px(x, y + 1, '#6db85b'); m.px(x, y + 2, '#4a9a48');
  m.px(x + 2, y, '#78c468'); m.px(x + 2, y + 1, '#56a650'); m.px(x + 2, y + 2, '#3f8a42');
  m.px(x + 1, y + 3, '#2f6e36'); m.px(x + 3, y + 3, '#2f6e36');
  if (gross) { m.px(x + 2, y - 1, '#86cc6c'); m.px(x + 1, y, '#78c468'); m.px(x + 4, y + 1, '#64b45a'); }
}
function klee(m, x, y) {
  m.px(x, y, '#3d8c46'); m.px(x + 1, y, '#4e9a50'); m.px(x - 1, y + 1, '#348444'); m.px(x + 2, y + 1, '#3d8c46');
  m.px(x, y + 1, '#2f7a3c'); m.px(x + 1, y - 1, '#6cbc62'); m.px(x, y + 2, '#1f5c34');
}
function kiesel(m, x, y) {
  m.el(x, y + 1, 2.4, 1.5, '#6a6248'); m.el(x, y, 2.1, 1.3, '#c8c0ae'); m.px(x - 1, y - 1, '#ece6d6'); m.px(x + 1, y + 1, '#8a8274');
}
function blume(m, x, y, art) { const f = [['#f27aa2', '#fbc0d2'], ['#f8d64e', '#fff4a8'], ['#ffffff', '#dfe8ff'], ['#7aa8f2', '#bcd2fa'], ['#f29a4e', '#fbd0a0']][art % 5]; m.re(x, y + 2, 1, 3, '#2a7f3c'); m.px(x + 1, y + 3, '#58b45c'); m.px(x - 1, y, f[0]); m.px(x + 1, y, f[0]); m.px(x, y - 1, f[1]); m.px(x, y + 1, f[0]); m.px(x, y, '#f0a030'); }
const HOCH_T = ['#145832', '#1e7040', '#2e8c4c', '#4eae62', '#86d078'];
function hochHalm(m, x, y, v) {
  const hohe = [11, 14, 12, 15, 10][v % 5];
  m.re(x, y - 2, 1, 3, HOCH_T[0]);
  for (let b = -3; b <= 3; b++) {
    const hh = hohe - Math.abs(b) * 2, neig = b * 0.55;
    for (let t = 0; t < hh; t++) {
      const xx = x + neig * t * 0.35, yy = y - t;
      const breit = t > 2 && t < hh - 1 ? 1 : 0;
      m.px(xx, yy, t < 2 ? HOCH_T[0] : t < hh * 0.5 ? HOCH_T[2] : HOCH_T[3]);
      if (breit) { m.px(xx - 1, yy, HOCH_T[1]); m.px(xx + 1, yy, HOCH_T[2]); }
    }
  }
  m.px(x, y - hohe, HOCH_T[4]);
}
function hochFeld(m, ox, oy, seed, nurVorn) {
  const start = nurVorn ? 2 : 0;
  for (let reihe = start; reihe < 4; reihe++) for (let s = 0; s < 4; s++) {
    const z = hashI(seed + s * 5, reihe, 31), zx = hashI(seed + reihe, s, 37);
    hochHalm(m, ox + 1 + s * 8 + z * 4, oy + 7 + reihe * 7 + Math.round(zx * 3), Math.floor(z * 5 + s + reihe));
  }
}
function stegArt(at, x, y) { return at(x, y) === 'B'; }
function stegLand(ch) { return ch === '=' || ch === ':' || ch === '.' || ch === 'D'; }
function stegSpanne(at, x, y, dx, dy) {
  let vor = 0, nach = 0;
  while (stegArt(at, x - dx * (vor + 1), y - dy * (vor + 1))) vor++;
  while (stegArt(at, x + dx * (nach + 1), y + dy * (nach + 1))) nach++;
  return [vor, vor + nach + 1];
}
function maleSteg(m, x, y, at) {
  const ox = x * K2, oy = y * K2;
  const nB = stegArt(at, x, y - 1), sB = stegArt(at, x, y + 1), wB = stegArt(at, x - 1, y), eB = stegArt(at, x + 1, y);
  const nL = stegLand(at(x, y - 1)), sL = stegLand(at(x, y + 1)), wL = stegLand(at(x - 1, y)), eL = stegLand(at(x + 1, y));
  const quer = (wB || eB || wL || eL) && !(nB || sB) && !((nL || sL) && !(wB || eB));
  const holz = '#6a4428', plankA = '#c49658', plankB = '#b48448', licht = '#e0b878', fuge = '#5a3a1e', pfahl = '#5a3a22', pfahlH = '#8a6238', seil = '#e4d2a4', seilD = '#c4b088';
  m.re(ox, oy, 32, 32, holz);
  if (!quer) {
    const links = wB ? 0 : 3, rechts = eB ? 32 : 29;
    for (let q = 0; q < 32; q += 5) {
      const ton = ((q / 5) | 0) % 2 ? plankA : plankB;
      m.re(ox + links, oy + q, rechts - links, 4, ton);
      m.re(ox + links, oy + q, rechts - links, 1, licht);
      m.re(ox + links, oy + q + 4, rechts - links, 1, fuge);
      if (!wB) m.px(ox + links + 1, oy + q + 2, '#8a5a30');
      if (!eB) m.px(ox + rechts - 2, oy + q + 2, '#8a5a30');
    }
    const [vor, lang] = stegSpanne(at, x, y, 0, 1);
    const seilY = (q) => Math.round(Math.sin(((vor * 32 + q) / Math.max(1, lang * 32 - 1)) * Math.PI) * 4);
    if (!wB) {
      m.re(ox, oy, 3, 32, pfahl); m.re(ox, oy, 1, 32, pfahlH); m.re(ox + 2, oy, 1, 32, '#3e2814');
      if (!nB) { m.re(ox - 1, oy, 5, 4, '#3e2814'); m.re(ox, oy, 3, 2, '#c4a46a'); m.px(ox + 1, oy + 1, '#2e7a44'); }
      if (!sB) { m.re(ox - 1, oy + 28, 5, 4, '#3e2814'); m.re(ox, oy + 30, 3, 2, '#c4a46a'); }
      for (let q = 0; q < 32; q++) { const sag = seilY(q); m.px(ox + 2, oy + q, seil); m.px(ox + 3, oy + Math.min(31, 5 + sag), seilD); if ((q + vor) % 7 === 0) m.px(ox + 3, oy + q, '#f0e4c4'); }
    }
    if (!eB) {
      m.re(ox + 29, oy, 3, 32, pfahl); m.re(ox + 31, oy, 1, 32, pfahlH); m.re(ox + 29, oy, 1, 32, '#3e2814');
      if (!nB) { m.re(ox + 28, oy, 5, 4, '#3e2814'); m.re(ox + 29, oy, 3, 2, '#c4a46a'); m.px(ox + 30, oy + 1, '#2e7a44'); }
      if (!sB) { m.re(ox + 28, oy + 28, 5, 4, '#3e2814'); m.re(ox + 29, oy + 30, 3, 2, '#c4a46a'); }
      for (let q = 0; q < 32; q++) { const sag = seilY(q); m.px(ox + 29, oy + q, seil); m.px(ox + 28, oy + Math.min(31, 5 + sag), seilD); if ((q + vor) % 7 === 0) m.px(ox + 28, oy + q, '#f0e4c4'); }
    }
  } else {
    const oben = nB ? 0 : 3, unten = sB ? 32 : 29;
    for (let q = 0; q < 32; q += 5) {
      const ton = ((q / 5) | 0) % 2 ? plankA : plankB;
      m.re(ox + q, oy + oben, 4, unten - oben, ton);
      m.re(ox + q, oy + oben, 1, unten - oben, licht);
      m.re(ox + q + 4, oy + oben, 1, unten - oben, fuge);
    }
    const [vor, lang] = stegSpanne(at, x, y, 1, 0);
    const seilY = (q) => Math.round(Math.sin(((vor * 32 + q) / Math.max(1, lang * 32 - 1)) * Math.PI) * 3);
    if (!nB) {
      m.re(ox, oy, 32, 3, pfahl); m.re(ox, oy, 32, 1, pfahlH);
      for (let q = 0; q < 32; q++) { const sag = seilY(q); m.px(ox + q, oy + 2, seil); m.px(ox + q, oy + Math.min(31, 4 + sag), seilD); }
      if (!wB) { m.re(ox, oy - 1, 4, 5, '#3e2814'); m.re(ox, oy, 3, 2, '#c4a46a'); }
      if (!eB) { m.re(ox + 28, oy - 1, 4, 5, '#3e2814'); m.re(ox + 29, oy, 3, 2, '#c4a46a'); }
    }
    if (!sB) {
      m.re(ox, oy + 29, 32, 3, pfahl); m.re(ox, oy + 31, 32, 1, '#3e2814');
      for (let q = 0; q < 32; q++) { const sag = seilY(q); m.px(ox + q, oy + 29, seil); m.px(ox + q, oy + Math.max(0, 27 - sag), seilD); }
      if (at(x, y + 1) === '~') {
        m.re(ox + 5, oy + 30, 3, 8, '#4a301c'); m.re(ox + 5, oy + 30, 1, 8, '#7a5430');
        m.re(ox + 24, oy + 30, 3, 8, '#3e2814'); m.re(ox + 24, oy + 30, 1, 8, '#6a4a2c');
        m.re(ox + 4, oy + 36, 5, 1, '#1a5060'); m.re(ox + 23, oy + 36, 5, 1, '#1a5060');
      }
    }
  }
  if (at(x, y + 1) === '~') { m.x.fillStyle = 'rgba(10,36,48,0.28)'; m.x.fillRect(ox + 1, oy + 32, 30, 5); }
  if (at(x - 1, y) === '~' && !wB) { m.x.fillStyle = 'rgba(10,36,48,0.22)'; m.x.fillRect(ox - 4, oy + 2, 4, 28); }
  if (at(x + 1, y) === '~' && !eB) { m.x.fillStyle = 'rgba(10,36,48,0.22)'; m.x.fillRect(ox + 32, oy + 2, 4, 28); }
}
function maleAnleger(m, ox, oy) {
  m.re(ox + 2, oy + 18, 28, 12, '#8a8474');
  m.re(ox + 2, oy + 18, 28, 2, '#c8c0ae');
  m.re(ox + 2, oy + 28, 28, 2, '#5e5a52');
  for (let i = 4; i < 28; i += 7) { m.re(ox + i, oy + 20, 6, 8, hashI(ox + i, oy, 4) < 0.5 ? '#9a9484' : '#7a7468'); m.px(ox + i + 1, oy + 21, '#d4d0c4'); }
  m.re(ox + 4, oy + 16, 24, 3, '#b48448'); m.re(ox + 4, oy + 16, 24, 1, '#e0b878');
}
function maleSchilf(m, x, y, hoch) {
  m.re(x, y - hoch, 1, hoch, '#2a6a38'); m.px(x, y - hoch, '#6cbc62');
  m.re(x + 2, y - hoch + 3, 1, hoch - 2, '#1f5c34'); m.px(x + 2, y - hoch + 3, '#4ea056');
  m.px(x + 1, y - 2, '#3e8a48'); m.re(x - 1, y - 1, 4, 2, '#245c34');
}
function maleLilie(m, x, y) {
  m.el(x, y, 5, 2.4, '#2e7a48'); m.el(x - 1, y - 1, 3.2, 1.6, '#4ea056'); m.px(x + 1, y - 1, '#8ed878');
  m.px(x + 3, y, '#1f5c34'); m.px(x - 3, y + 1, '#246040');
}
const KRONE_ABGRUND = [[13, 38, 34], [19, 52, 44], [10, 30, 28]];
const KRONE_FERN = [[18, 48, 42], [24, 62, 50], [32, 78, 58], [40, 92, 66]];
const KRONE_MITTE = [[16, 58, 46], [22, 78, 54], [30, 98, 62], [42, 118, 72]];
function kronenHaufen(x, y, gx, gy, saat, rx0, ry0) {
  const ix = Math.floor(x / gx), iy = Math.floor(y / gy);
  let deck = 0, licht = -1;
  for (let j = iy - 1; j <= iy + 1; j++) for (let i = ix - 1; i <= ix + 1; i++) {
    const cx = i * gx + 2 + hashI(i, j, saat) * (gx - 4), cy = j * gy + 2 + hashI(i, j, saat + 1) * (gy - 3);
    const rx = rx0 + hashI(i, j, saat + 2) * 4, ry = ry0 + hashI(i, j, saat + 3) * 3;
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d < 1.05) { const h = 1.05 - d; if (h > deck) { deck = h; licht = -(dx * 0.45 + dy * 0.9); } }
  }
  return [deck, licht];
}
function kronenBodenFarbe(x, y) {
  const fern = kronenHaufen(x, y, 11, 9, 51, 5, 4);
  const mitte = kronenHaufen(x + 7, y + 5, 17, 14, 61, 9, 7);
  let c;
  if (mitte[0] > 0.12) {
    let t = mitte[1] < -0.28 ? 0 : mitte[1] < 0.02 ? 1 : mitte[1] < 0.34 ? 2 : 3;
    const bl = blattTon(x, y); if (bl < 0) t = Math.max(0, t - 1); else if (bl > 0) t = Math.min(3, t + 1);
    c = KRONE_MITTE[t];
  } else if (fern[0] > 0.1) {
    let t = fern[1] < -0.2 ? 0 : fern[1] < 0.1 ? 1 : fern[1] < 0.4 ? 2 : 3;
    c = KRONE_FERN[t];
  } else {
    c = KRONE_ABGRUND[((x * 3 + y * 5) & 7) === 0 ? 1 : ((x + y) & 3) === 0 ? 2 : 0];
  }
  const nebel = y > 420 ? 0.28 : y > 280 ? 0.18 : y > 160 ? 0.1 : 0.04;
  const stufe = nebel + (((x + y) & 1) ? 0.02 : 0);
  const grau = (c[0] * 0.25 + c[1] * 0.45 + c[2] * 0.3) | 0;
  return [
    Math.max(8, Math.round(c[0] * (1 - stufe) + grau * stufe * 0.7)),
    Math.max(16, Math.round(c[1] * (1 - stufe * 0.85) + (grau + 8) * stufe * 0.55)),
    Math.max(18, Math.round(c[2] * (1 - stufe * 0.55) + (grau + 14) * stufe * 0.7))
  ];
}
function maleLaufsteg(m, x, y, at, bruecke) {
  const ox = x * K2, oy = y * K2, hz = (s) => hashI(x, y, s);
  const nC = at(x, y - 1) === 'C' || at(x, y - 1) === '#', sC = at(x, y + 1) === 'C' || at(x, y + 1) === '#';
  const wC = at(x - 1, y) === 'C' || at(x - 1, y) === '#', eC = at(x + 1, y) === 'C' || at(x + 1, y) === '#';
  const holz = '#5a381c', dunkel = '#3e2614', plankA = '#c49658', plankB = '#b48448', licht = '#e0b878', fuge = '#6a4424', nagel = '#8a5a30';
  const seil = '#e4d2a4', seilD = '#b89a68', pfahl = '#5a3a22', pfahlH = '#8a6238';
  if (bruecke) {
    const quer = (at(x - 1, y) === 'B' || at(x + 1, y) === 'B' || ((at(x - 1, y) === '=' || at(x + 1, y) === '=') && at(x, y - 1) !== 'B' && at(x, y + 1) !== 'B' && at(x, y - 1) !== '=' && at(x, y + 1) !== '='));
    if (!quer) {
      m.re(ox + 7, oy, 18, 32, holz);
      for (let q = 0; q < 32; q += 4) {
        const ton = ((q / 4 + y) | 0) % 2 ? plankA : plankB;
        m.re(ox + 8, oy + q, 16, 3, ton); m.re(ox + 8, oy + q, 16, 1, licht); m.re(ox + 8, oy + q + 3, 16, 1, fuge);
        m.px(ox + 10, oy + q + 1, nagel); m.px(ox + 21, oy + q + 1, nagel);
      }
      m.re(ox + 5, oy, 3, 32, pfahl); m.re(ox + 5, oy, 1, 32, pfahlH);
      m.re(ox + 24, oy, 3, 32, dunkel); m.re(ox + 26, oy, 1, 32, pfahl);
      for (let q = 0; q < 32; q++) {
        const sag = Math.round(Math.sin(((y * 32 + q) / 80) * Math.PI) * 4);
        m.px(ox + 6, oy + q, seil); m.px(ox + 7, oy + Math.min(31, 3 + sag), seilD); if ((q + y) % 5 === 0) m.px(ox + 7, oy + q, '#f0e4c4');
        m.px(ox + 25, oy + q, seil); m.px(ox + 24, oy + Math.min(31, 3 + sag), seilD); if ((q + y) % 5 === 0) m.px(ox + 24, oy + q, '#f0e4c4');
      }
      if (at(x, y - 1) !== 'B') { m.re(ox + 3, oy, 6, 7, pfahl); m.re(ox + 3, oy, 6, 2, pfahlH); m.re(ox + 23, oy, 6, 7, pfahl); m.re(ox + 23, oy, 6, 2, pfahlH); }
      if (at(x, y + 1) !== 'B') { m.re(ox + 3, oy + 25, 6, 7, pfahl); m.re(ox + 23, oy + 25, 6, 7, dunkel); }
      if (at(x, y + 1) === 'C' || at(x, y + 1) === '#') maleAbsturz(m, ox, oy);
    } else {
      m.re(ox, oy + 7, 32, 18, holz);
      for (let q = 0; q < 32; q += 4) {
        const ton = ((q / 4 + x) | 0) % 2 ? plankA : plankB;
        m.re(ox + q, oy + 8, 3, 16, ton); m.re(ox + q, oy + 8, 1, 16, licht); m.re(ox + q + 3, oy + 8, 1, 16, fuge);
      }
      m.re(ox, oy + 5, 32, 3, pfahl); m.re(ox, oy + 5, 32, 1, pfahlH);
      m.re(ox, oy + 24, 32, 3, dunkel);
      for (let q = 0; q < 32; q++) {
        const sag = Math.round(Math.sin(((x * 32 + q) / 80) * Math.PI) * 4);
        m.px(ox + q, oy + 6, seil); m.px(ox + q, oy + Math.min(31, 8 + sag), seilD);
        m.px(ox + q, oy + 25, seil); m.px(ox + q, oy + Math.max(0, 23 - sag), seilD);
      }
      if (at(x - 1, y) !== 'B') { m.re(ox, oy + 3, 7, 6, pfahl); m.re(ox, oy + 3, 7, 2, pfahlH); m.re(ox, oy + 23, 7, 6, pfahl); }
      if (at(x + 1, y) !== 'B') { m.re(ox + 25, oy + 3, 7, 6, pfahl); m.re(ox + 25, oy + 3, 7, 2, pfahlH); m.re(ox + 25, oy + 23, 7, 6, dunkel); }
      if (at(x, y + 1) === 'C' || at(x, y + 1) === '#') maleAbsturz(m, ox, oy);
    }
    return;
  }
  m.re(ox, oy, 32, 32, holz);
  const quer = hz(12) > 0.55;
  if (!quer) {
    for (let q = 0; q < 32; q += 6) {
      const ton = ((q / 6 + x + y) | 0) % 2 ? plankA : plankB, vers = ((q / 6 + x) & 1) * 3;
      m.re(ox, oy + q, 32, 5, ton); m.re(ox, oy + q, 32, 1, licht); m.re(ox, oy + q + 5, 32, 1, fuge);
      m.re(ox + 7 + vers, oy + q + 2, 5, 1, '#a87840'); m.px(ox + 4, oy + q + 3, nagel); m.px(ox + 27, oy + q + 2, nagel);
    }
  } else {
    for (let q = 0; q < 32; q += 6) {
      const ton = ((q / 6 + x) | 0) % 2 ? plankA : plankB;
      m.re(ox + q, oy, 5, 32, ton); m.re(ox + q, oy, 1, 32, licht); m.re(ox + q + 5, oy, 1, 32, fuge);
      m.px(ox + q + 2, oy + 6, nagel); m.px(ox + q + 3, oy + 24, nagel);
    }
  }
  if (nC && y > 0) {
    m.re(ox, oy, 32, 3, dunkel);
    for (let i = 2; i < 30; i += 8) { m.re(ox + i, oy - 7, 3, 10, pfahl); m.re(ox + i, oy - 7, 3, 2, pfahlH); m.re(ox + i + 1, oy - 8, 1, 2, '#2e7a44'); }
    for (let i = 0; i < 32; i++) { const sag = Math.round(Math.sin(i / 31 * Math.PI) * 2); m.px(ox + i, oy + 1, seil); m.px(ox + i, oy + 3 + sag, seilD); }
  }
  if (sC) {
    m.re(ox, oy + 29, 32, 3, dunkel);
    for (let i = 4; i < 30; i += 8) { m.re(ox + i, oy + 25, 3, 8, pfahl); m.re(ox + i, oy + 25, 1, 8, pfahlH); }
    for (let i = 0; i < 32; i++) { const sag = Math.round(Math.sin(i / 31 * Math.PI) * 2); m.px(ox + i, oy + 29, seil); m.px(ox + i, oy + 27 - sag, seilD); }
    maleAbsturz(m, ox, oy);
  }
  if (wC) { m.re(ox, oy, 3, 32, dunkel); for (let i = 3; i < 30; i += 8) { m.re(ox - 1, oy + i, 4, 7, pfahl); m.re(ox - 1, oy + i, 1, 7, pfahlH); } for (let i = 0; i < 32; i++) { m.px(ox + 1, oy + i, seil); m.px(ox + 3, oy + i, seilD); } }
  if (eC) { m.re(ox + 29, oy, 3, 32, dunkel); for (let i = 5; i < 30; i += 8) { m.re(ox + 29, oy + i, 4, 7, pfahl); m.re(ox + 32, oy + i, 1, 7, '#3e2814'); } for (let i = 0; i < 32; i++) { m.px(ox + 30, oy + i, seil); m.px(ox + 28, oy + i, seilD); } }
}
function maleBaumdeck(m, x, y, at, halle) {
  const ox = x * K2, oy = y * K2;
  m.re(ox, oy, 32, 32, '#6a4424');
  for (let q = 1; q < 32; q += 5) {
    m.re(ox, oy + q, 32, 4, ((q / 5 + x) | 0) % 2 ? '#c49a5c' : '#b08648');
    m.re(ox, oy + q, 32, 1, '#e0b878'); m.re(ox, oy + q + 4, 32, 1, '#5a381c');
  }
  if (halle) {
    m.re(ox, oy, 32, 3, '#c49a30'); m.re(ox, oy, 32, 1, '#f4dc88'); m.re(ox, oy + 29, 32, 3, '#8a6820');
    for (let i = 3; i < 29; i += 7) {
      m.re(ox + i, oy + 4, 5, 4, '#e0bc50'); m.px(ox + i + 1, oy + 5, '#f4dc88'); m.px(ox + i + 3, oy + 5, '#fff4c0'); m.re(ox + i, oy + 8, 5, 1, '#8a6820');
    }
  }
  if (at(x, y + 1) === 'C' || at(x, y + 1) === '=' || at(x, y + 1) === 'B') maleAbsturz(m, ox, oy);
}
function maleAbsturz(m, ox, oy) {
  m.re(ox + 1, oy + 32, 30, 5, '#0d2622'); m.re(ox + 3, oy + 37, 26, 4, '#0a1e1c'); m.re(ox + 6, oy + 41, 20, 3, '#081816');
  for (const sx of [4, 14, 24]) {
    m.re(ox + sx, oy + 30, 4, 18, '#3a2818'); m.re(ox + sx, oy + 30, 1, 18, '#6a4a2c'); m.re(ox + sx + 3, oy + 30, 1, 18, '#24180e');
    m.re(ox + sx, oy + 40, 4, 8, '#241c14'); m.re(ox + sx + 1, oy + 46, 2, 4, '#14241c');
  }
  m.re(ox + 8, oy + 34, 16, 2, '#2a1c12');
}
function maleKronenDeko(m, x, y, at) {
  const ox = x * K2, oy = y * K2, hz = hashI(x, y, 61);
  if (hz < 0.22) {
    m.re(ox + 22, oy + 18, 7, 6, '#8a5a38'); m.re(ox + 22, oy + 18, 7, 1, '#c4a46a');
    m.re(ox + 23, oy + 16, 5, 3, '#2e7a44'); m.px(ox + 24, oy + 15, '#6ec86a'); m.px(ox + 26, oy + 16, '#4ea056');
  } else if (hz < 0.38) {
    m.re(ox + 4, oy + 20, 9, 6, '#c4b088'); m.re(ox + 5, oy + 21, 7, 4, '#e4d2a4'); m.re(ox + 7, oy + 22, 3, 2, '#8a7048');
    m.re(ox + 12, oy + 23, 5, 1, '#d8c49a'); m.px(ox + 4, oy + 20, '#8a7048'); m.px(ox + 12, oy + 25, '#a89068');
  } else if (hz < 0.5) {
    m.re(ox + 6, oy + 8, 2, 14, '#5a3a22'); m.re(ox + 4, oy + 6, 6, 5, '#f0d878'); m.re(ox + 5, oy + 7, 4, 2, '#fff6c8'); m.re(ox + 4, oy + 10, 6, 1, '#c4a050');
  }
  if (at(x, y + 1) === 'C' && hz > 0.4) { m.re(ox + 12, oy + 30, 1, 8, '#2e7a44'); m.px(ox + 13, oy + 34, '#6ec86a'); m.px(ox + 11, oy + 36, '#3e8a48'); }
}
function maleBlaetterdach(k, X, at) {
  const W = k.w * K2, H = k.h * K2, im = X.getImageData(0, 0, W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = kronenBodenFarbe(x, y), p = (y * W + x) * 4;
    d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
  }
  X.putImageData(im, 0, 0);
  const m = malAuf(X, 9);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x];
    if (ch === 'C' || ch === '#') continue;
    if (ch === 'B') maleLaufsteg(m, x, y, at, true);
    else if (ch === '=' || ch === ':') {
      maleLaufsteg(m, x, y, at, false);
      if (y === 6 && x >= 16 && x <= 23) { m.re(x * K2, y * K2, 32, 2, '#c49a30'); m.re(x * K2, y * K2, 32, 1, '#f4dc88'); for (let i = 4; i < 28; i += 8) { m.px(x * K2 + i, y * K2 + 4, '#e0bc50'); m.px(x * K2 + i + 1, y * K2 + 5, '#f4dc88'); } }
      if ((x === 16 || x === 23) && y === 6) { m.re(x * K2 + 14, y * K2 - 8, 3, 14, '#5a3a22'); m.re(x * K2 + 12, y * K2 - 14, 7, 7, '#f0d878'); m.re(x * K2 + 13, y * K2 - 13, 5, 2, '#fff6c8'); }
      if (hashI(x, y, 70) < 0.28) maleKronenDeko(m, x, y, at);
    }
    else if ('RWDZH'.includes(ch) || (ch === 'D')) maleBaumdeck(m, x, y, at, ch === 'H' || (ch === 'D' && x >= 16));
    else if ('nMlSAY'.includes(ch)) maleLaufsteg(m, x, y, at, false);
  }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (k.z[y][x] !== 'C') continue;
    const ox = x * K2, oy = y * K2;
    if (at(x, y - 1) === '#') { m.x.fillStyle = 'rgba(8,24,18,0.28)'; m.x.fillRect(ox, oy, 32, 7); }
    if (at(x - 1, y) === '#') { m.x.fillStyle = 'rgba(8,24,18,0.22)'; m.x.fillRect(ox, oy, 6, 32); }
  }
}
function bodenSchmuck(k, X, at) {
  const m = malAuf(X, 5);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = at(x, y), ox = x * K2, oy = y * K2, hz = (s) => hashI(x, y, s);
    if ('.*SlnuqxjFTE^YMAO'.includes(ch) || ch === '.') {
      const n = ch === '.' || ch === 'O' ? 4 : 2;
      for (let i = 0; i < n; i++) { const a = hz(40 + i), b = hz(50 + i); if (a < 0.74) halmBueschel(m, ox + 3 + Math.floor(a * 24), oy + 4 + Math.floor(b * 22), b > 0.78); }
      if (ch === '.' && hz(88) < 0.16) klee(m, ox + 8 + Math.floor(hz(89) * 14), oy + 10 + Math.floor(hz(87) * 12));
      if (ch === '*') for (let i = 0; i < 8; i++) blume(m, ox + 3 + Math.floor(hz(60 + i) * 24), oy + 3 + Math.floor(hz(70 + i) * 22), Math.floor(hz(80) * 3) + i);
      else if (ch === '.' && hz(90) < 0.18) blume(m, ox + 8 + Math.floor(hz(91) * 16), oy + 8 + Math.floor(hz(92) * 14), Math.floor(hz(93) * 5));
      else if (ch === '.' && hz(90) < 0.28) kiesel(m, ox + 10 + hz(94) * 10, oy + 12 + hz(95) * 8);
    } else if (ch === '=') {
      if (hz(20) < 0.16) kiesel(m, ox + 10 + hz(22) * 12, oy + 12 + hz(24) * 10);
      if (hz(26) < 0.14) m.re(ox + 8 + hz(27) * 14, oy + 10 + hz(28) * 12, 2, 1, '#f0e0b4');
      const nach = (dx, dy) => { const c = at(x + dx, y + dy); return c === '.' || c === '*' || c === ',' || c === 'u' || c === 'O'; };
      if (nach(0, -1)) for (let i = 0; i < 2; i++) halmBueschel(m, ox + 6 + i * 12, oy + 1, false);
      if (nach(0, 1)) for (let i = 0; i < 2; i++) halmBueschel(m, ox + 5 + i * 12, oy + 27, false);
      if (nach(-1, 0)) halmBueschel(m, ox + 1, oy + 14, false);
      if (nach(1, 0)) halmBueschel(m, ox + 27, oy + 16, false);
    } else if (ch === ':') {
      if (hz(33) < 0.14) kiesel(m, ox + 12 + hz(34) * 8, oy + 14 + hz(35) * 6);
    } else if (ch === '~') {
    }
  }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], ox = x * K2, oy = y * K2;
    if (ch === ',') { m.x.fillStyle = 'rgba(16,62,32,0.12)'; m.x.fillRect(ox + 1, oy + 2, 30, 28); hochFeld(m, ox, oy, (x * 131 + y * 17) % 16, false); }
    else if (ch === 'B' || (k.titel === 'Stelzenried' && (ch === 'l' || ch === 'M'))) {
      const atSteg = k.titel === 'Stelzenried' ? (ax, ay) => { const c = at(ax, ay); return c === 'l' || c === 'M' ? 'B' : c; } : at;
      maleSteg(m, x, y, atSteg);
    } else if (ch === 'L') {
      m.re(ox, oy + 8, 32, 18, '#6e5234'); for (let q = 11; q < 26; q += 4) { m.re(ox, oy + q, 32, 1, '#4e3a22'); m.re(ox, oy + q + 1, 32, 1, '#8e6c42'); m.px(ox + ((q * 3) % 28), oy + q + 2, '#a88858'); }
      for (let i = 0; i < 32; i++) m.re(ox + i, oy + 6 + ((i * 5 + x) % 3), 1, 4, i % 4 ? '#4ea056' : '#86cc6c');
      m.re(ox, oy + 26, 32, 4, '#245c34'); for (let i = 3; i < 32; i += 8) { m.el(ox + i, oy + 18, 2.6, 1.8, '#9a988e'); m.px(ox + i - 1, oy + 17, '#d4d0c4'); }
    }
  }
  const ort = k.titel;
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], ox = x * K2, oy = y * K2;
    if (ort === 'Wurzelheim' && ch === 'O') {
      m.px(ox + 6, oy + 22, '#3e8a48'); m.px(ox + 18, oy + 24, '#2e7040'); m.px(ox + 12, oy + 20, '#6ec86a');
    }
    if (ort === 'Farnpfad' && ch === '=') { m.el(ox + 10, oy + 18, 4, 2.4, '#c8c0ae'); m.el(ox + 22, oy + 12, 3.4, 2, '#b8b0a0'); m.px(ox + 9, oy + 17, '#efe8dc'); }
    if (ort === 'Blätterdach' && (ch === 'H' || ch === 'D' && y >= 4 && y <= 6 && x >= 16)) {
      m.re(ox, oy, 32, 32, '#8a8474');
      for (let q = 2; q < 30; q += 8) for (let p = 2; p < 30; p += 8) { m.re(ox + p, oy + q, 7, 6, hashI(x + p, y + q, 3) < 0.5 ? '#9a9484' : '#7a7468'); m.px(ox + p + 1, oy + q + 1, '#b8b2a0'); }
      if (ch === 'D' || (ch === 'H' && at(x, y + 1) !== 'H' && at(x, y + 1) !== 'D')) {
        m.re(ox, oy + 22, 32, 4, '#c8c0ae'); m.re(ox, oy + 26, 32, 4, '#a8a090'); m.re(ox, oy + 30, 32, 2, '#6a6458');
      }
    }
    if (ort === 'Blätterdach' && ch === '=' && at(x, y - 1) === 'D' && x >= 16 && x <= 22) {
      m.re(ox + 4, oy + 2, 24, 6, '#c8c0ae'); m.re(ox + 2, oy + 10, 28, 6, '#b0a898'); m.re(ox, oy + 18, 32, 8, '#9a9484');
      m.re(ox + 4, oy + 2, 24, 1, '#e0d8c8'); m.re(ox + 2, oy + 10, 28, 1, '#d0c8b8');
    }
    if (ort === 'Blätterdach' && (ch === '=' || ch === ':')) {
      m.re(ox, oy, 32, 32, '#8a6238');
      for (let q = 1; q < 32; q += 6) { m.re(ox, oy + q, 32, 4, ((q / 6) | 0) % 2 ? '#c49658' : '#b48448'); m.re(ox, oy + q, 32, 1, '#e0b878'); }
      const rand = (dx, dy) => { const c = at(x + dx, y + dy); return c !== '=' && c !== ':'; };
      if (rand(0, -1) && y > 0) { m.re(ox, oy, 32, 2, '#6a4528'); for (let i = 2; i < 32; i += 10) { m.re(ox + i, oy - 6, 3, 8, '#8a6238'); m.re(ox + i, oy - 6, 3, 1, '#c4a46a'); } }
      if (rand(0, 1) && y < k.h - 1) { m.re(ox, oy + 30, 32, 2, '#5a3a22'); for (let i = 4; i < 32; i += 10) m.re(ox + i, oy + 26, 3, 6, '#6a4528'); }
      if (rand(-1, 0)) { m.re(ox, oy, 2, 32, '#6a4528'); m.re(ox, oy + 4, 3, 8, '#8a6238'); }
      if (rand(1, 0)) { m.re(ox + 30, oy, 2, 32, '#5a3a22'); m.re(ox + 29, oy + 6, 3, 8, '#8a6238'); }
    }
    if ((ch === '=' || ch === ':') && (at(x, y - 1) === ':' || at(x, y + 1) === ':' || at(x - 1, y) === ':' || at(x + 1, y) === ':') && ch === '=') {
      if (at(x, y - 1) === ':') m.re(ox, oy, 32, 3, '#c9c2b2');
      if (at(x, y + 1) === ':') m.re(ox, oy + 29, 32, 3, '#c9c2b2');
      if (at(x - 1, y) === ':') m.re(ox, oy, 3, 32, '#c9c2b2');
      if (at(x + 1, y) === ':') m.re(ox + 29, oy, 3, 32, '#c9c2b2');
    }
    if (ort === 'Dickichtweg' && (ch === '.' || ch === ',')) { m.px(ox + 6, oy + 8, '#1a4a30'); m.px(ox + 20, oy + 18, '#143828'); if (hashI(x, y, 12) < 0.35) { m.re(ox + 14, oy + 4, 1, 10, '#2a6a3c'); m.px(ox + 15, oy + 8, '#4e9a52'); } }
    if (ort === 'Lianenfurt' && (ch === ':' || ch === '=' || ch === '.') && (at(x, y + 1) === '~' || at(x, y + 1) === 'B' || at(x, y - 1) === '~' || at(x, y - 1) === 'B')) {
      if (at(x, y + 1) === 'B' || at(x, y - 1) === 'B') maleAnleger(m, ox, oy);
      if (at(x, y + 1) === '~' || at(x, y - 1) === '~') {
        maleSchilf(m, ox + 3, oy + (at(x, y + 1) === '~' ? 30 : 8), 11 + (hashI(x, y, 3) * 5 | 0));
        if (hashI(x, y, 8) < 0.7) maleSchilf(m, ox + 22, oy + (at(x, y + 1) === '~' ? 29 : 10), 9 + (hashI(x, y, 6) * 4 | 0));
        m.re(ox + 10, oy + 26, 7, 2, '#6a8a58'); m.px(ox + 12, oy + 25, '#8aaa68');
      }
    }
    if (ort === 'Lianenfurt' && ch === '~') {
      if (at(x, y - 1) !== '~' && at(x, y - 1) !== 'B' && hashI(x, y, 14) < 0.55) maleLilie(m, ox + 10 + (hashI(x, y, 15) * 10 | 0), oy + 8);
      if (at(x, y + 1) !== '~' && at(x, y + 1) !== 'B' && hashI(x, y, 16) < 0.5) maleLilie(m, ox + 8 + (hashI(x, y, 17) * 12 | 0), oy + 22);
      if ((at(x - 1, y) === 'B' || at(x + 1, y) === 'B') && hashI(x, y, 18) < 0.45) maleLilie(m, ox + 14, oy + 16);
    }
  }
}
function dschungelLicht(k, X) {
  const at = (x, y) => kachelAussen(k, x, y), ort = k.titel;
  const tief = ort === 'Farnpfad' || ort === 'Dickichtweg';
  const freiBoden = (ch) => ch !== '#' && ch !== '~' && ch !== 'B' && ch !== 'L';
  const schattenBand = (ox, oy, w, h, a) => { X.fillStyle = 'rgba(18,40,32,' + a + ')'; const z = (p) => Math.round((fleck(p * 5, 77) - 0.5) * 12); if (w === K2 && h < 9) for (let i = 0; i < K2; i += 2) X.fillRect(ox + i, oy + (oy & 31 ? z(ox + i) : 0), 2, oy & 31 ? h : Math.max(1, h + z(ox + i))); else if (h === K2) for (let i = 0; i < K2; i += 2) X.fillRect(ox + (ox & 31 ? z(oy + i) : 0), oy + i, ox & 31 ? w : Math.max(1, w + z(oy + i)), 2); else X.fillRect(ox, oy, w, h); };
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x]; if (!freiBoden(ch)) continue;
    const ox = x * K2, oy = y * K2;
    if (at(x, y - 1) === '#') { schattenBand(ox, oy, K2, 6, '0.28'); schattenBand(ox, oy + 6, K2, 5, '0.16'); schattenBand(ox, oy + 11, K2, 3, '0.08'); }
    else if (at(x, y - 2) === '#') { schattenBand(ox, oy, K2, 4, '0.12'); }
    if (at(x - 1, y) === '#') { schattenBand(ox, oy, 5, K2, '0.24'); schattenBand(ox + 5, oy, 4, K2, '0.12'); }
    else if (at(x - 2, y) === '#') { schattenBand(ox, oy, 3, K2, '0.10'); }
    if (at(x, y + 1) === '#') schattenBand(ox, oy + K2 - 3, K2, 3, '0.10');
    if (at(x + 1, y) === '#') schattenBand(ox + K2 - 3, oy, 3, K2, '0.10');
    if ('RWDZH'.includes(at(x, y - 1))) { schattenBand(ox, oy, K2, 5, '0.22'); schattenBand(ox, oy + 5, K2, 3, '0.10'); }
    if (ch === 'O' || at(x, y - 1) === 'O') { schattenBand(ox + 2, oy + 18, 28, 8, '0.18'); }
  }
  X.fillStyle = tief ? 'rgba(10,36,28,0.10)' : 'rgba(12,40,30,0.06)';
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] !== '~' && k.z[y][x] !== 'B') X.fillRect(x * K2, y * K2, K2, K2);
}

// ---------- Haeuser ----------
const DACH = {
  stroh: ['#8a6830', '#b89048', '#d4b060', '#ecd08a'], blatt: ['#3d6e42', '#4e8a4c', '#6aa85c', '#8ec878'],
  ton: ['#8a5840', '#b07050', '#c88868', '#e0b090'], heil: ['#8e2430', '#c43840', '#e05858', '#f09088'],
  laden: ['#1e3a78', '#2a58a8', '#3e78c8', '#78a8e0'], moos: ['#3a5c44', '#4e7454', '#6a9070', '#8eb090'],
  gold: ['#8a6820', '#c49a30', '#e0bc50', '#f4dc88'], rot: ['#8a5840', '#b07050', '#c88868', '#e0b090'],
};
const HOLZ = ['#3e2616', '#6e4a2a', '#9a6c40', '#c4925c'];
function dachMalen(m, x0, x1, yF, yT, ein, P, art) {
  const palme = art === 'palme', reihen = Math.ceil((yT - yF) / (palme ? 5 : 6)), w = x1 - x0, br = palme ? 10 : art === 'blatt' ? 11 : 9;
  for (let r = reihen - 1; r >= 0; r--) {
    const y = yF + r * (palme ? 5 : 6), f = Math.min(1, (y + 7 - yF) / (yT - yF)), xa = x0 + Math.round(ein * (1 - f)), xb = x1 - Math.round(ein * (1 - f));
    for (let x = xa - ((r & 1) ? br / 2 : 0); x < xb; x += br) {
      const l = Math.max(xa, x), rr = Math.min(xb, x + br); if (rr - l < 2) continue;
      const hz = hashI(x, r, 77), rel = ((l + rr) / 2 - x0) / w, hoch = 1 - r / Math.max(1, reihen - 1), ton = rel < 0.22 ? 3 : rel > 0.78 ? 0 : hoch > 0.55 ? 2 : 1, t2 = Math.min(3, ton + (hz > 0.78 ? 1 : 0));
      m.re(l, y, rr - l, palme ? 6 : 7, P[t2]); m.re(l, y + 1, rr - l, 1, P[Math.min(3, t2 + 1)]); m.re(l, y + (palme ? 5 : 6), rr - l, 1, P[0]); m.re(rr - 1, y + 2, 1, 4, P[Math.max(0, t2 - 1)]);
      if (art === 'stroh') for (let i = l + 1; i < rr - 1; i += 2) if (hashI(i, r, 5) < 0.5) m.re(i, y + 2, 1, 4, P[Math.max(0, t2 - 1)]);
      if ((art === 'blatt' || palme) && rr - l > 8) m.re((l + rr) >> 1, y + 2, 1, palme ? 4 : 5, P[Math.max(0, t2 - 1)]);
      if (palme) { m.px(l + 1, y + 3, P[3]); m.px(rr - 2, y + 4, P[0]); }
    }
  }
}
function bambusWand(m, x0, y0, w, h, seed, fluss) {
  const holz = fluss ? ['#c4a06a', '#a88850', '#e0c48a', '#8a6a3c'] : ['#c4925c', '#a87848', '#e0b878', '#8a6238'];
  m.re(x0, y0, w, h, holz[0]);
  m.re(x0, y0, w, 3, 'rgba(42,32,28,0.22)');
  for (let y = y0 + 4; y < y0 + h - 8; y += 5) {
    m.re(x0, y, w, 1, holz[3]);
    m.re(x0, y + 1, w, 1, holz[2]);
    for (let x = x0 + ((y / 5) & 1) * 4; x < x0 + w; x += 8) m.re(x, y - 3, 1, 4, holz[1]);
  }
  for (const x of [x0, x0 + w - 3]) { m.re(x, y0, 3, h, '#6a4528'); m.re(x, y0, 1, h, '#8a6238'); }
  if (hashI(seed, 2, 9) > 0.4) { m.re(x0 + 4, y0 + 6, 1, 8, '#2e7a44'); m.px(x0 + 5, y0 + 10, '#6ec86a'); }
}
function moosSockel(m, x0, y, w) {
  m.re(x0, y, w, 8, '#6a7460');
  for (let x = x0 + 1; x < x0 + w - 2; x += 7) {
    m.re(x, y + 1, 6, 6, hashI(x, y, 4) < 0.5 ? '#7a846c' : '#8a9478');
    m.re(x, y + 1, 6, 1, '#a8b090');
    if (hashI(x, y, 8) < 0.55) { m.px(x + 1, y + 3, '#3e8a48'); m.px(x + 3, y + 5, '#2e7040'); }
  }
}
function holzLaube(m, tx0, wu) {
  m.re(tx0 - 8, wu - 4, 38, 4, '#8a6238'); m.re(tx0 - 8, wu - 4, 38, 1, '#c4a46a');
  m.re(tx0 - 6, wu, 34, 3, '#6a4a2c');
  m.re(tx0 - 7, wu - 10, 3, 10, '#6a4528'); m.re(tx0 + 26, wu - 10, 3, 10, '#6a4528');
}
function bluetenKasten(m, x, y) {
  m.re(x, y, 14, 5, '#8a5a38'); m.re(x, y, 14, 1, '#c4a46a');
  m.re(x + 1, y + 1, 12, 3, '#3f7a3c');
  m.px(x + 2, y, '#e87898'); m.px(x + 6, y - 1, '#f0d060'); m.px(x + 10, y, '#f7f2e4');
}
function wurzelAkzent(m, x, y) {
  m.li(x, y, x + 8, y - 10, '#5a3e24'); m.li(x + 1, y, x + 9, y - 10, '#8a6840');
  m.li(x + 8, y - 10, x + 16, y - 4, '#6a4a2c'); m.px(x + 6, y - 8, '#3e8a48');
}
function fensterMalen(m, fx, fy, art, liste) {
  const laden = art === 'rast' ? '#3e6a48' : art === 'kram' ? '#3a568e' : '#6e4a2a';
  m.re(fx - 4, fy, 4, 16, laden); m.re(fx + 18, fy, 4, 16, laden);
  m.re(fx - 4, fy, 4, 1, '#c4a46a'); m.re(fx + 18, fy, 4, 1, '#c4a46a');
  m.re(fx, fy, 18, 17, '#3e2a1a'); m.re(fx + 2, fy + 2, 14, 13, '#6eb4d8'); m.re(fx + 2, fy + 2, 14, 4, '#b7e0f2');
  for (let i = 0; i < 6; i++) m.px(fx + 3 + i, fy + 10 - i, '#f4fcff');
  m.re(fx + 8, fy + 2, 2, 13, '#3e2a1a'); m.re(fx + 2, fy + 8, 14, 1, '#3e2a1a');
  m.re(fx - 2, fy + 17, 22, 3, '#8a6238'); m.re(fx - 2, fy + 17, 22, 1, '#c4a46a');
  m.re(fx - 1, fy + 15, 20, 3, '#3f7a3c');
  for (let i = 0; i < 6; i++) { m.px(fx + i * 3, fy + 14, ['#e87898', '#f0d060', '#f7f2e4'][i % 3]); m.px(fx + 1 + i * 3, fy + 15, '#5aa050'); }
  if (art === 'kram') { for (let i = -4; i < 22; i++) { const rot = Math.floor((i + 4) / 4) % 2 === 0; m.re(fx + i, fy - 7, 1, 6 + ((i + 4) % 4 === 1 || (i + 4) % 4 === 2 ? 1 : 0), rot ? '#c85a48' : '#f6eede'); } m.re(fx - 4, fy - 8, 26, 1, '#8a3428'); }
  liste.push([fx + 2, fy + 2, 14, 13]);
}
const HAUS_CACHE = {};
function hausBild(art, bw, bh, tuer, seed, ort) {
  const key = [art, bw, bh, tuer, seed, ort || ''].join(); if (HAUS_CACHE[key]) return HAUS_CACHE[key];
  const w = bw * 32 + 24, wh = bh >= 3 ? 52 : 40, h = bh * 32 + (bh >= 3 ? 44 : 38) + (ort === 'Blätterdach' ? 18 : 0), m = mal(w, h, seed + 3), wu = h - 3 - (ort === 'Blätterdach' ? 18 : 0), wo = wu - wh, fenster = [], licht = [], tx0 = 12 + tuer * 32 + 5;
  if (art === 'zelt') {
    const mx = w / 2, c = formBild(w, h, (x, y) => {
      if (y < 12 || y > wu) return null; const f = Math.pow((y - 10) / (wu - 10), 0.62), hw = (w / 2 - 3) * f; if (Math.abs(x - mx) > hw) return null;
      const n = (x - mx) / hw, st = Math.floor((n + 1) * 4.001), rot = st % 2 === 0, lage = Math.abs(((n + 1) * 4) % 1 - 0.5);
      let c0 = rot ? [196, 92, 64] : [240, 228, 200]; if (n > 0.45) c0 = rot ? [156, 68, 48] : [204, 190, 160]; else if (n < -0.5) c0 = rot ? [224, 128, 96] : [250, 242, 222];
      if (lage > 0.44) c0 = rot ? [132, 56, 40] : [180, 164, 136]; if (y > wu - 7) c0 = rot ? [132, 56, 40] : [196, 180, 148]; if (y > wu - 2) c0 = [86, 56, 36];
      if ((y - 10) % 17 === 16 && lage < 0.4) c0 = [c0[0] - 22, c0[1] - 20, c0[2] - 18]; return c0;
    });
    m.x.drawImage(c, 0, 0);
    m.re(mx - 1, 0, 2, 14, HOLZ[1]); m.re(mx + 1, 1, 9, 6, '#3e9a8a'); m.re(mx + 1, 1, 9, 1, '#7cd0c0'); m.px(mx + 9, 6, '#2a6a60'); m.el(mx, 12, 5, 3, '#8a3c28');
    m.re(tx0 - 1, wu - 32, 24, 32, '#5a2e20'); m.re(tx0 + 2, wu - 29, 18, 29, '#1e1410'); for (let i = 0; i < 29; i++) { m.re(tx0 + 2, wu - 29 + i, Math.max(0, 7 - Math.floor(i / 5)), 1, '#de8466'); m.re(tx0 + 20 - Math.max(0, 6 - Math.floor(i / 5)), wu - 29 + i, Math.max(0, 6 - Math.floor(i / 5)), 1, '#a85038'); }
    m.re(tx0 + 4, wu - 18, 4, 2, '#f8e08a'); licht.push([tx0 + 11, wu - 12]);
    for (const a of [6, w - 8]) { m.re(a, wu - 2, 2, 4, HOLZ[1]); m.li(a + 1, wu - 2, a < mx ? a + 12 : a - 12, wu - 22, '#d8ccb0'); }
    for (let i = 0; i < 9; i++) { const a = 18 + i * ((w - 36) / 8), b = wu - 40 - Math.sin(i / 8 * Math.PI) * 5; m.re(a, b, 4, 5, ['#f8d64e', '#3e9a8a', '#f27aa2'][i % 3]); m.px(a + 1, b + 5, ['#c8a030', '#2a6a60', '#b8486a'][i % 3]); }
  } else if (art === 'halle') {
    const P = DACH.moos, G = DACH.gold;
    m.re(8, wo - 14, w - 16, wh + 14, '#8a7a58');
    for (let y = wo - 14; y < wu; y += 10) for (let x = 8 - (((y - wo) / 10) & 1) * 9; x < w - 8; x += 18) { const l = Math.max(8, x), rr = Math.min(w - 8, x + 17), hz = hashI(x, y, seed); m.re(l, y, rr - l, 9, hz < 0.3 ? '#9a8a64' : hz < 0.7 ? '#a8946c' : '#b8a478'); m.re(l, y, rr - l, 1, '#d0c090'); m.re(l, y + 9, rr - l + 1, 1, '#6a5a3c'); if (hz > 0.72) { m.px(l + 2, y + 4, '#3e8a48'); m.px(l + 5, y + 6, '#2e7040'); } }
    for (const a of [tx0 - 22, tx0 + 32]) { m.re(a, wo - 8, 12, wh + 8, '#c8b888'); m.re(a, wo - 8, 3, wh + 8, '#e8d8a8'); m.re(a + 9, wo - 8, 3, wh + 8, '#8a7a58'); m.re(a - 2, wo - 12, 16, 5, '#d8c898'); m.re(a - 2, wu - 5, 16, 5, '#a8946c'); m.px(a + 2, wo + 10, '#3e8a48'); m.px(a + 8, wu - 12, '#2e7040'); }
    m.re(tx0 - 4, wu - 46, 30, 46, '#3a2a1c'); m.el(tx0 + 11, wu - 46, 15, 10, '#3a2a1c');
    m.re(tx0 - 1, wu - 42, 11, 42, '#6e4a2a'); m.re(tx0 + 12, wu - 42, 11, 42, '#6e4a2a');
    m.re(tx0 + 10, wu - 42, 2, 42, '#2a1c14'); m.re(tx0 + 4, wu - 24, 3, 5, '#f0d060'); m.re(tx0 + 16, wu - 24, 3, 5, '#f0d060');
    m.re(tx0 - 8, wo + 8, 38, 16, '#f4efe2'); m.re(tx0 - 8, wo + 8, 38, 2, '#fffaf0'); m.re(tx0 - 8, wo + 22, 38, 2, '#c8a040');
    m.el(tx0 + 11, wo + 16, 8, 6, '#e0bc50'); m.el(tx0 + 11, wo + 16, 5, 4, '#3e8a52'); m.re(tx0 + 9, wo + 13, 4, 7, '#f4dc88'); m.px(tx0 + 11, wo + 12, '#fff6c8');
    for (let i = 0; i < bw; i++) { if (Math.abs(i - tuer) < 2) continue; const fx = 12 + i * 32 + 10, fy = wo + 8; m.re(fx, fy + 4, 12, 26, '#3a2a1c'); m.el(fx + 6, fy + 5, 6, 5, '#3a2a1c'); m.re(fx + 2, fy + 5, 8, 23, '#e8b84a'); m.el(fx + 6, fy + 6, 4, 4, '#f8dc80'); fenster.push([fx + 2, fy + 5, 8, 23]); }
    for (const a of [tx0 - 40, tx0 + 48]) if (a > 10 && a < w - 22) { m.re(a, wo - 10, 14, 2, HOLZ[1]); m.re(a + 2, wo - 8, 10, 34, '#e0a030'); m.re(a + 2, wo - 8, 3, 34, '#f0c050'); m.re(a + 9, wo - 8, 3, 34, '#b87c20'); m.el(a + 7, wo + 8, 3, 4, '#3e8a52'); }
    dachMalen(m, 2, w - 2, 14, wo - 2, 18, P, 'blatt');
    dachMalen(m, 22, w - 22, 6, 16, 8, G, 'stroh');
    m.re(24, 1, w - 48, 5, G[3]); m.re(24, 1, w - 48, 2, '#fff4c0');
    m.re(0, wo - 1, w, 4, P[0]); m.re(2, wo + 3, w - 4, 3, 'rgba(36,28,24,0.28)');
    for (let i = 0; i < 7; i++) { const vx = 10 + i * ((w - 24) / 6); m.re(vx, wo - 2, 2, 10 + (i % 3) * 4, '#2e7a44'); m.px(vx + 2, wo + 4, '#6ec86a'); m.px(vx - 1, wo + 8, '#3e8a48'); }
    m.el(14, wo + 1, 12, 5, '#3e8a48'); m.el(w - 16, wo + 3, 13, 5, '#2e7040'); m.el(w / 2, 16, 18, 5, '#3a7a40');
    m.px(10, wo, '#6ec86a'); m.px(w - 12, wo + 2, '#86cc6c'); m.px(w / 2, 14, '#86cc6c');
    for (let i = 0; i < 6; i++) { const vx = 14 + i * ((w - 28) / 5); m.re(vx, wo + 2, 2, 14 + (i % 2) * 6, '#1f6a34'); m.px(vx + 2, wo + 10, '#6ec86a'); m.re(vx - 2, wo + 12, 3, 2, '#2e8a4a'); }
    m.re(tx0 - 10, wo + 6, 42, 18, '#fffaf0'); m.re(tx0 - 10, wo + 6, 42, 2, '#ffffff'); m.re(tx0 - 10, wo + 22, 42, 2, '#c8a040');
    m.el(tx0 + 11, wo + 15, 9, 7, '#e0bc50'); m.el(tx0 + 11, wo + 15, 6, 4, '#2e8a4a'); m.re(tx0 + 9, wo + 11, 4, 8, '#f4dc88'); m.px(tx0 + 11, wo + 10, '#fff6c8');
    m.re(tx0 - 8, wu, 38, 3, '#c8b888');
    licht.push([tx0 + 11, wu - 22]);
  } else if (art === 'rast' || art === 'kram') {
    const rast = art === 'rast', P = rast ? DACH.heil : DACH.laden;
    bambusWand(m, 12, wo, w - 24, wh, seed, false);
    m.re(12, wo, w - 24, wh, rast ? '#f0e0c0' : '#ead8b0');
    for (let y = wo + 5; y < wu - 8; y += 6) { m.re(12, y, w - 24, 1, rast ? '#d8c49a' : '#d0bc90'); m.re(12, y + 1, w - 24, 1, rast ? '#f6ead0' : '#f2e4c0'); }
    m.re(12, wo, w - 24, 4, 'rgba(42,32,28,0.22)');
    for (const x of [12, w - 16]) { m.re(x, wo, 4, wh, rast ? '#c8b898' : '#3a568e'); m.re(x, wo, 1, wh, rast ? '#e8dcc4' : '#6a8ab4'); }
    moosSockel(m, 10, wu - 8, w - 20);
    const fy = wo + (bh >= 3 ? 16 : 10);
    for (let i = 0; i < bw; i++) {
      if (i === tuer) continue; const fx = 12 + i * 32 + 7;
      fensterMalen(m, fx, fy, art, fenster);
      if (!rast) { m.re(fx - 1, fy + 20, 20, 9, '#6eb4d8'); m.re(fx - 1, fy + 20, 20, 2, '#d7f0fa'); m.re(fx + 2, fy + 24, 5, 4, '#e0b050'); m.re(fx + 10, fy + 23, 6, 5, '#6cbc62'); }
    }
    if (rast) {
      m.re(tx0 - 12, wu - 6, 46, 6, '#efe4d0'); m.re(tx0 - 12, wu - 6, 46, 1, '#fffaf2');
      m.re(tx0 - 2, wu - 32, 26, 32, '#3a2a1c'); m.re(tx0, wu - 30, 22, 30, '#c4a070');
      m.re(tx0 + 2, wu - 28, 18, 26, '#d8b888'); m.re(tx0 + 16, wu - 16, 2, 3, '#e0c060');
      m.re(tx0 + 4, wu - 26, 14, 8, '#7eb8d4'); m.re(tx0 + 4, wu - 26, 6, 1, '#e8f6ff'); fenster.push([tx0 + 4, wu - 26, 14, 8]);
    } else {
      m.re(tx0 - 1, wu - 32, 24, 32, '#3a2a1c'); m.re(tx0 + 1, wu - 30, 20, 30, '#6a4528'); m.re(tx0 + 16, wu - 16, 2, 3, '#e0c060');
    }
    m.re(tx0 - 4, wu, 30, 3, '#c8b888');
    dachMalen(m, 2, w - 2, 12, wo + 4, 12, P, rast ? 'blatt' : 'stroh');
    m.re(16, 8, w - 32, 5, P[0]); m.re(16, 8, w - 32, 2, P[3]);
    m.re(0, wo + 2, w, 4, P[0]); m.re(2, wo + 6, w - 4, 3, 'rgba(36,28,24,0.3)');
    for (let i = 0; i < 4; i++) { m.re(2 + i, wo + 1 - i, 2, 2, P[1]); m.re(w - 4 - i, wo + 1 - i, 2, 2, P[0]); }
    if (rast) {
      for (let i = 0; i < 5; i++) { m.el(8 + i * ((w - 16) / 4), wo + 3, 7, 3, i % 2 ? '#3e8a48' : '#2e7040'); }
      for (const lx of [tx0 - 16, tx0 + 32]) { m.re(lx, wu - 22, 4, 20, '#5a5248'); m.re(lx - 4, wu - 30, 12, 10, '#f0d878'); m.re(lx - 3, wu - 29, 10, 4, '#fff6c8'); m.re(lx - 4, wu - 20, 12, 2, '#c4a050'); m.re(lx - 2, wu - 32, 8, 2, '#6a6258'); licht.push([lx + 2, wu - 26]); }
      m.re(tx0 - 4, wo + 10, 30, 16, '#fffaf2'); m.re(tx0 - 4, wo + 10, 30, 2, '#ffffff'); m.re(tx0 - 4, wo + 24, 30, 2, '#2e8a4a');
      m.el(tx0 + 11, wo + 18, 8, 6, '#fffaf2'); m.el(tx0 + 7, wo + 17, 3.4, 3.2, '#e04850'); m.el(tx0 + 15, wo + 17, 3.4, 3.2, '#e04850'); m.re(tx0 + 9, wo + 16, 4, 8, '#2e8a4a'); m.px(tx0 + 12, wo + 14, '#6ec86a'); m.px(tx0 + 14, wo + 15, '#8ed878');
    } else {
      for (let i = -10; i < 32; i++) { const streif = Math.floor((i + 10) / 4) % 2 === 0; m.re(tx0 + i, wo + 9, 1, 10, streif ? '#2a58a8' : '#f6eede'); m.re(tx0 + i, wo + 18, 1, 2, streif ? '#1e3a78' : '#e8e0d0'); }
      m.re(tx0 - 10, wo + 8, 42, 2, '#1e3a78');
      m.re(tx0 - 1, wo + 1, 24, 12, '#fffaf2'); m.re(tx0 - 1, wo + 1, 24, 2, '#ffffff'); m.re(tx0 - 1, wo + 11, 24, 2, '#2a58a8');
      m.el(tx0 + 11, wo + 7, 6, 4, '#c4a060'); m.re(tx0 + 8, wo + 3, 6, 3, '#8a6840'); m.px(tx0 + 10, wo + 7, '#f0d060'); m.px(tx0 + 12, wo + 7, '#f0d060');
      m.re(tx0 - 16, wu - 14, 12, 12, '#8a6238'); m.re(tx0 - 16, wu - 14, 12, 2, '#c4a46a'); m.re(tx0 - 14, wu - 10, 8, 1, '#5a3a22');
      m.re(tx0 + 26, wu - 12, 11, 10, '#6e4a2a'); m.re(tx0 + 26, wu - 12, 11, 2, '#c4925c'); m.el(tx0 + 32, wu - 14, 4, 3, '#c4a060');
    }
    licht.push([tx0 + 11, wu - 18]);
  } else {
    const fluss = ort === 'Lianenfurt', krone = ort === 'Blätterdach';
    const heimDach = krone ? 'blatt' : fluss ? (seed % 2 ? 'blatt' : 'stroh') : (seed % 2 ? 'palme' : 'stroh');
    const P = heimDach === 'palme' ? DACH.stroh : DACH[heimDach === 'blatt' ? 'blatt' : 'stroh'];
    if (krone) {
      m.re(8, wu - 10, w - 16, 12, '#6a4424');
      for (let q = 0; q < 10; q += 4) { m.re(8, wu - 10 + q, w - 16, 3, q % 8 ? '#c49658' : '#b48448'); m.re(8, wu - 10 + q, w - 16, 1, '#e0b878'); }
      m.re(10, wu - 2, 7, 16, '#4a3420'); m.re(10, wu - 2, 2, 16, '#8a6840'); m.re(15, wu - 2, 2, 16, '#2a1c12');
      m.re(w - 18, wu - 2, 7, 18, '#3e2a18'); m.re(w - 18, wu - 2, 2, 18, '#6a4a2c'); m.re(w - 13, wu - 2, 2, 18, '#2a1c12');
      m.re(18, wu - 6, w - 36, 3, '#5a3a22'); m.re(18, wu - 6, w - 36, 1, '#8a6238');
      m.el(w / 2, wo + wh * 0.48, (w - 26) / 2, wh * 0.54, '#b88850');
      m.el(w / 2, wo + wh * 0.48, (w - 34) / 2, wh * 0.48, '#c4925c');
      for (let y = wo + 6; y < wu - 10; y += 5) m.re(20, y, w - 40, 1, '#8a6238');
      m.re(18, wo + 4, 3, wh - 8, '#6a4528'); m.re(w - 21, wo + 4, 3, wh - 8, '#6a4528');
    } else bambusWand(m, 16, wo, w - 32, wh, seed, fluss);
    moosSockel(m, 14, wu - 8, w - 28);
    if (fluss) {
      for (const sx of [16, Math.round(w / 2 - 2), w - 22]) {
        m.re(sx, wu - 12, 5, 12, '#5a3a22'); m.re(sx, wu - 12, 1, 12, '#8a6238'); m.re(sx + 4, wu - 12, 1, 12, '#3e2814');
        m.re(sx - 1, wu - 2, 7, 2, '#6a4a2c');
      }
    }
    holzLaube(m, tx0, wu);
    m.re(tx0 - 2, wu - 30, 26, 30, '#3a2416'); m.re(tx0, wu - 28, 22, 28, '#6a4528');
    m.re(tx0 + 16, wu - 15, 2, 3, '#e0c060');
    m.re(tx0 + 5, wu - 24, 12, 7, '#2c241c'); m.re(tx0 + 6, wu - 23, 10, 5, '#7eb8d4'); fenster.push([tx0 + 6, wu - 23, 10, 5]);
    bluetenKasten(m, tx0 - 18, wu - 10);
    wurzelAkzent(m, 12, wu - 2); wurzelAkzent(m, w - 30, wu - 2);
    const fy = wo + (bh >= 3 ? 16 : 10);
    for (let i = 0; i < bw; i++) { if (i === tuer) continue; fensterMalen(m, 12 + i * 32 + 7, fy, 'heim', fenster); bluetenKasten(m, 12 + i * 32 + 9, fy + 18); }
    dachMalen(m, 4, w - 4, 14, wo + 3, 12, P, heimDach === 'blatt' ? 'blatt' : heimDach === 'palme' ? 'palme' : 'stroh');
    m.re(18, 10, w - 36, 4, P[0]); m.re(18, 10, w - 36, 1, P[3]);
    m.re(2, wo + 1, w - 4, 4, P[0]); m.re(3, wo + 5, w - 6, 3, 'rgba(36,28,24,0.32)');
    for (let i = 0; i < 4; i++) { m.re(3 + i, wo - i, 2, 2, P[2]); m.re(w - 5 - i, wo - i, 2, 2, P[0]); }
    for (let x = 10; x < w - 10; x += 11) if (hashI(x, 4, seed) < 0.55) { m.re(x, wo + 4, 1, 7, '#2e7a44'); m.px(x + 1, wo + 8, '#6ec86a'); }
    if (krone) {
      for (const lx of [8, w - 16]) { m.re(lx + 2, wo + 6, 1, 10, '#5a3a22'); m.re(lx, wo + 16, 7, 7, '#f0d878'); m.re(lx + 1, wo + 17, 5, 2, '#fff6c8'); m.re(lx, wo + 22, 7, 1, '#c4a050'); licht.push([lx + 3, wo + 19]); }
    }
    licht.push([tx0 + 11, wu - 18]);
  }
  const b = { c: umriss(m.c, '#241810'), fenster, licht }; HAUS_CACHE[key] = b; return b;
}

// ---------- Zubehoer ----------
const ZUBEHOER = {};
function zubehoer(name, v) {
  const key = name + (v || 0); if (ZUBEHOER[key]) return ZUBEHOER[key];
  let m, kontur = '#24202c';
  if (name === 'laterne') { m = mal(22, 44, 1); m.re(6, 38, 10, 4, '#868278'); m.re(5, 40, 12, 3, '#666258'); m.re(6, 38, 10, 1, '#c8c4b6'); m.re(9, 22, 4, 16, '#969288'); m.re(9, 22, 1, 16, '#c8c4b6'); m.re(12, 22, 1, 16, '#666258'); m.re(5, 11, 12, 11, '#666258'); m.re(6, 12, 10, 9, '#f8dc7a'); m.re(6, 12, 10, 2, '#fff6c8'); m.re(10, 12, 2, 9, '#666258'); m.re(3, 8, 16, 3, '#868278'); m.re(3, 8, 16, 1, '#c8c4b6'); m.re(5, 5, 12, 3, '#969288'); m.re(8, 3, 6, 2, '#b6b2a6'); m.px(4, 8, '#4e9a50'); m.px(5, 7, '#4e9a50'); m.px(15, 5, '#327844'); }
  else if (name === 'steinlaterne') { m = mal(24, 46, 21); m.re(5, 40, 14, 5, '#7c786e'); m.re(4, 43, 16, 3, '#5e5a52'); m.re(5, 40, 14, 1, '#c8c4b6'); m.re(9, 28, 6, 12, '#969288'); m.re(9, 28, 2, 12, '#c8c4b6'); m.re(13, 28, 2, 12, '#666258'); m.re(4, 18, 16, 10, '#868278'); m.re(6, 20, 12, 6, '#f0d878'); m.re(6, 20, 12, 2, '#fff4c0'); m.re(3, 15, 18, 3, '#9a968c'); m.re(3, 15, 18, 1, '#d4d0c4'); m.re(6, 11, 12, 4, '#868278'); m.re(9, 8, 6, 3, '#b6b2a6'); m.re(11, 5, 2, 3, '#c8c4b6'); m.px(5, 41, '#4e9a50'); m.px(17, 43, '#327844'); }
  else if (name === 'brunnen') { m = mal(46, 54, 2); const P = DACH.rot; for (let y = 2; y < 12; y++) { const e = 10 - y; m.re(2 + e, y, 42 - e * 2, 1, y < 4 ? P[3] : y % 3 === 0 ? P[0] : P[1 + ((y >> 1) & 1)]); } m.re(4, 12, 38, 2, P[0]); m.re(9, 13, 3, 24, HOLZ[1]); m.re(9, 13, 1, 24, HOLZ[2]); m.re(34, 13, 3, 24, HOLZ[1]); m.re(36, 13, 1, 24, HOLZ[0]); m.re(9, 18, 28, 2, HOLZ[2]); m.re(9, 20, 28, 1, HOLZ[0]); m.re(22, 20, 1, 9, '#e0d4b8'); m.re(19, 28, 8, 6, HOLZ[1]); m.re(19, 28, 8, 1, HOLZ[3]); m.re(19, 31, 8, 1, '#5a5a62');
    m.el(23, 38, 19, 7, '#666258'); m.el(23, 37, 16, 5, '#2a5e9c'); m.el(20, 36, 7, 2, '#3c7cbc'); m.px(17, 36, '#8ec8f0'); m.px(18, 36, '#8ec8f0'); m.re(4, 38, 38, 11, '#a4a094'); m.el(23, 49, 19, 4, '#868278'); for (let y = 39; y < 50; y += 5) for (let x = 4 + ((y / 5) & 1) * 5; x < 42; x += 10) { m.re(x, y, 9, 4, hashI(x, y, 3) < 0.5 ? '#b6b2a6' : '#c8c4b6'); m.re(x, y, 9, 1, '#e0dcd0'); m.re(x + 9, y, 1, 5, '#666258'); m.re(x, y + 4, 10, 1, '#666258'); } m.re(4, 38, 2, 11, '#e0dcd0'); m.re(40, 38, 2, 11, '#666258'); m.px(8, 46, '#4e9a50'); m.px(9, 47, '#4e9a50'); m.px(30, 48, '#327844'); }
  else if (name === 'bank') { m = mal(30, 22, 3); kontur = '#241810'; m.re(1, 2, 28, 3, HOLZ[2]); m.re(1, 2, 28, 1, HOLZ[3]); m.re(1, 6, 28, 3, HOLZ[2]); m.re(1, 6, 28, 1, HOLZ[3]); m.re(0, 11, 30, 5, HOLZ[2]); m.re(0, 11, 30, 2, HOLZ[3]); m.re(0, 15, 30, 1, HOLZ[0]); for (const a of [3, 24]) { m.re(a, 2, 3, 18, HOLZ[1]); m.re(a, 2, 1, 18, HOLZ[2]); } }
  else if (name === 'stumpf') { m = mal(26, 22, 4); kontur = '#241810'; m.re(3, 8, 20, 11, '#6a4428'); m.re(3, 8, 4, 11, '#8c6238'); m.re(19, 8, 4, 11, '#4a2e1c'); m.re(1, 17, 5, 3, '#6a4428'); m.re(20, 17, 5, 3, '#4a2e1c'); m.el(13, 8, 10, 5, '#d8b888'); m.el(13, 8, 7, 3.4, '#c8a070'); m.el(13, 8, 4, 2, '#d8b888'); m.el(13, 8, 1.5, 0.8, '#9a6c40'); for (let i = 0; i < 4; i++) m.px(8 + i * 3, 14 + (i & 1) * 2, '#4a2e1c'); m.re(20, 4, 2, 4, '#f2e6cc'); m.el(21, 3, 3, 2, '#cc523e'); m.px(20, 2, '#fff0e0'); m.px(5, 18, '#4e9a50'); m.px(6, 17, '#7cc468'); }
  else if (name === 'kiste') { m = mal(32, 30, 5); kontur = '#241810'; m.re(1, 10, 17, 18, HOLZ[2]); m.re(1, 10, 17, 2, HOLZ[3]); m.re(1, 10, 2, 18, HOLZ[1]); m.re(16, 10, 2, 18, HOLZ[1]); m.re(1, 26, 17, 2, HOLZ[1]); m.li(3, 12, 15, 25, HOLZ[1]); m.li(4, 12, 16, 25, HOLZ[1]); for (let x = 5; x < 16; x += 4) m.re(x, 12, 1, 14, '#b88854');
    m.re(18, 6, 12, 22, HOLZ[1]); m.re(19, 6, 3, 22, HOLZ[2]); m.re(27, 6, 3, 22, HOLZ[0]); m.el(24, 6, 6, 2.4, HOLZ[3]); m.el(24, 6, 4, 1.4, '#6a4428'); m.re(18, 11, 12, 2, '#5a5a62'); m.re(18, 21, 12, 2, '#5a5a62'); m.re(18, 11, 3, 1, '#8a8a94'); m.re(18, 21, 3, 1, '#8a8a94'); }
  else if (name === 'post') { m = mal(16, 30, 6); m.re(7, 12, 3, 16, HOLZ[1]); m.re(7, 12, 1, 16, HOLZ[2]); m.re(2, 3, 12, 10, '#cc523e'); m.re(2, 3, 12, 3, '#e87a64'); m.re(2, 11, 12, 2, '#8a3428'); m.re(4, 7, 8, 2, '#3a1c18'); m.re(13, 4, 2, 6, '#f8d64e'); m.re(13, 4, 2, 1, '#fff4a8'); }
  else if (name === 'schild') { m = mal(28, 30, 7); kontur = '#241810'; m.re(12, 14, 4, 15, HOLZ[1]); m.re(12, 14, 1, 15, HOLZ[2]); m.re(1, 2, 26, 15, HOLZ[1]); m.re(2, 3, 24, 13, '#d8b47c'); m.re(2, 3, 24, 2, '#f0d49c'); m.re(2, 14, 24, 2, '#b08a56'); m.re(5, 7, 18, 1, '#5e4024'); m.re(5, 10, 13, 1, '#5e4024'); m.re(5, 13, 16, 1, '#7a5a34'); m.px(3, 4, '#f0d060'); m.px(24, 4, '#f0d060'); }
  else if (name === 'fels') { m = mal(34, 30, 8 + (v || 0)); m.el(17, 19, 15, 10, '#565850'); m.el(16, 17, 14, 9, '#80827a'); m.el(13, 14, 9, 6, '#a2a49c'); m.el(11, 12, 4, 2.4, '#cccec6'); m.li(15, 17, 20, 20, '#565850'); m.li(20, 20, 23, 19, '#565850'); m.li(8, 20, 11, 23, '#565850'); m.el(24, 11, 5, 3, '#327844'); m.el(23, 10, 3, 2, '#4e9a50'); m.px(22, 9, '#7cc468'); m.el(7, 24, 4, 2, '#327844'); m.px(6, 23, '#7cc468'); }
  else if (name === 'beutel') { m = mal(32, 32, 9); kontur = '#241810'; const o = malAuf(m.x, 9, m.c); MAL.beutel(o); m.x.clearRect(0, 25, 32, 7); }
  else if (name === 'brief') { m = mal(24, 22, 12); kontur = '#4a3a2a'; m.re(3, 6, 18, 13, '#f6eeda'); m.re(3, 6, 18, 2, '#fffaf0'); m.re(3, 17, 18, 2, '#d8ccb0'); m.li(3, 6, 12, 13, '#c8b890'); m.li(20, 6, 12, 13, '#c8b890'); m.el(12, 13, 2.6, 2.4, '#3e9a8a'); m.px(11, 12, '#7cd0c0'); m.px(21, 3, '#fff6c8'); m.px(22, 2, '#fff6c8'); m.px(23, 3, '#fff6c8'); m.px(22, 4, '#fff6c8'); m.px(2, 2, '#fff6c8'); }
  else if (name === 'ranken') { m = mal(36, 46, 10); kontur = '#0c2822'; for (let i = 0; i < 6; i++) { const bx = 3 + i * 6; for (let y = 0; y < 44; y++) { const xx = bx + Math.sin(y * 0.4 + i * 1.7) * 3; m.re(xx, y, 3, 1, '#1f5c3a'); m.px(xx, y, '#4ea056'); if (y % 5 === i % 5) { m.re(xx + 3, y - 1, 4, 3, '#2f7a46'); m.px(xx + 5, y - 1, '#86cc6c'); m.re(xx - 4, y + 1, 4, 3, '#2f7a46'); m.px(xx - 3, y + 1, '#4ea056'); } if (y % 11 === (i * 3) % 11) { m.px(xx + 1, y, '#f6c0cc'); m.px(xx + 2, y + 1, '#dc84a0'); } } } }
  else if (name === 'bambus') { m = mal(36, 56, 14); kontur = '#0c2822'; for (let i = 0; i < 5; i++) { const bx = 5 + i * 6 + (i & 1), hoch = 38 + (i % 3) * 4; m.re(bx, 56 - hoch, 3, hoch, '#3d8238'); m.re(bx, 56 - hoch, 1, hoch, '#78c85a'); m.re(bx + 2, 56 - hoch, 1, hoch, '#246028'); for (let y = 56 - hoch + 6; y < 52; y += 8) { m.re(bx - 1, y, 5, 2, '#d0dc80'); m.re(bx - 1, y, 5, 1, '#eef4b0'); } m.el(bx + 1, 56 - hoch, 6, 3, '#4ea056'); m.el(bx - 3, 56 - hoch + 5, 5, 2, '#3d8238'); m.el(bx + 5, 56 - hoch + 4, 5, 2, '#5aaa52'); m.px(bx + 2, 54 - hoch, '#8adc70'); m.px(bx - 4, 58 - hoch, '#86cc6c'); } }
  else if (name === 'stand') { m = mal(36, 40, 15); kontur = '#241810'; m.re(3, 16, 30, 20, HOLZ[1]); m.re(3, 16, 30, 2, HOLZ[3]); m.re(3, 34, 30, 2, HOLZ[0]); for (let x = 5; x < 31; x += 6) m.re(x, 18, 1, 16, HOLZ[0]); m.re(2, 8, 32, 9, '#c85040'); for (let x = 2; x < 34; x += 4) m.re(x, 8, 2, 9, '#f0e0c0'); m.re(2, 8, 32, 2, '#e87860'); m.re(2, 16, 32, 2, '#8a3428'); m.re(6, 20, 8, 6, '#e8c060'); m.re(16, 21, 7, 5, '#6cbc62'); m.re(25, 20, 6, 6, '#d07050'); m.re(4, 4, 2, 14, HOLZ[1]); m.re(30, 4, 2, 14, HOLZ[1]); }
  else if (name === 'zaun') {
    m = mal(32, 34, 11); kontur = '#241810'; const n = v || 0;
    if (n & 8) for (const y of [12, 21]) { m.re(0, y, 15, 4, HOLZ[2]); m.re(0, y, 15, 1, HOLZ[3]); m.re(0, y + 3, 15, 1, HOLZ[1]); }
    if (n & 2) for (const y of [12, 21]) { m.re(17, y, 15, 4, HOLZ[2]); m.re(17, y, 15, 1, HOLZ[3]); m.re(17, y + 3, 15, 1, HOLZ[1]); }
    if (n & 1) { m.re(14, 0, 4, 12, HOLZ[2]); m.re(14, 0, 1, 12, HOLZ[3]); m.re(17, 0, 1, 12, HOLZ[1]); }
    if (n & 4) { m.re(14, 26, 4, 8, HOLZ[2]); m.re(14, 26, 1, 8, HOLZ[3]); m.re(17, 26, 1, 8, HOLZ[1]); }
    m.re(12, 5, 8, 26, HOLZ[1]); m.re(12, 5, 2, 26, HOLZ[3]); m.re(18, 5, 2, 26, HOLZ[0]); m.re(11, 3, 10, 3, HOLZ[2]); m.re(11, 3, 10, 1, HOLZ[3]); m.px(14, 14, HOLZ[0]); m.px(16, 23, HOLZ[0]);
  }
  ZUBEHOER[key] = umriss(m.c, kontur); return ZUBEHOER[key];
}
function bootBild(v) {
  const key = 'boot' + (v || 0); if (ZUBEHOER[key]) return ZUBEHOER[key];
  const art = v || 0, spiegel = art & 1, mahag = art & 2;
  const W = 92, Hh = 46, m = mal(W, Hh, 41 + art);
  const H = mahag ? ['#2a140c', '#5a2a1c', '#7c3e28', '#a85638', '#d07850'] : ['#2a1a0e', '#5a3a1c', '#7e5428', '#a87438', '#d4a056'];
  const innen = mahag ? '#3e2016' : '#3e2a16', bank = mahag ? '#d09060' : '#e0b46a', bankH = mahag ? '#f0c090' : '#f6d898';
  const cx = 46;
  for (let y = 28; y <= 38; y++) {
    const t = (y - 28) / 10, hw = Math.round(34 - t * 10);
    m.re(cx - hw, y, hw * 2, 1, t < 0.4 ? '#154858' : '#113c4a');
    if ((y & 1) === 0) { m.re(cx - hw + 6, y, 9, 1, '#3a96a6'); m.re(cx + 8, y, 8, 1, '#2a7e90'); }
  }
  const halb = (y) => {
    if (y <= 0) return 2;
    if (y === 1) return 6;
    if (y === 2) return 11;
    if (y === 3) return 16;
    if (y === 4) return 21;
    if (y >= 20) return 3;
    if (y === 19) return 8;
    if (y === 18) return 13;
    if (y === 17) return 18;
    if (y === 16) return 23;
    return 28 - Math.abs(y - 10);
  };
  for (let y = 0; y <= 20; y++) {
    const hw = halb(y), yy = 7 + y, x0 = cx - hw, x1 = cx + hw;
    for (let x = x0; x <= x1; x++) {
      const kante = x <= x0 + 1 || x >= x1 - 1;
      const deck = y <= 3 || y >= 17;
      let col;
      if (kante || y === 0 || y === 20) col = H[0];
      else if (deck) col = (x + y) & 1 ? H[3] : H[2];
      else if (y === 4 || y === 16) col = H[1];
      else col = innen;
      if (!kante && !deck && ((x + 2) % 7 === 0)) col = H[1];
      m.px(spiegel ? W - 1 - x : x, yy, col);
    }
  }
  const re = (x, y, w, h, col) => { if (spiegel) m.re(W - x - w, y, w, h, col); else m.re(x, y, w, h, col); };
  const px = (x, y, col) => m.px(spiegel ? W - 1 - x : x, y, col);
  re(22, 13, 18, 3, bank); re(22, 13, 18, 1, bankH); re(23, 15, 16, 1, H[1]);
  re(52, 15, 16, 3, bank); re(52, 15, 16, 1, bankH); re(53, 17, 14, 1, H[1]);
  re(30, 12, 28, 1, H[4]); re(32, 20, 24, 1, H[2]);
  re(26, 11, 2, 16, '#6a4a28'); re(26, 11, 1, 16, '#d4b078');
  re(24, 10, 7, 2, '#8a6238'); re(24, 10, 7, 1, '#e8c888');
  re(58, 19, 20, 2, '#7a5228'); re(76, 17, 8, 4, '#b07840'); re(77, 18, 6, 2, '#e0b878'); re(82, 18, 2, 2, '#8a5a30');
  re(10, 16, 8, 1, '#e4d2a4'); re(7, 14, 4, 2, '#d0bc90'); re(5, 10, 2, 6, '#f0e4c4'); re(4, 6, 2, 5, '#e4d2a4'); re(3, 3, 3, 2, '#c4b088');
  px(cx, 7, H[4]); px(cx - 1, 8, H[3]); px(cx + 1, 8, H[3]);
  px(cx, 27, H[1]);
  ZUBEHOER[key] = umriss(m.c, '#241810'); return ZUBEHOER[key];
}
function netzBild(v) {
  const key = 'netz' + (v || 0); if (ZUBEHOER[key]) return ZUBEHOER[key];
  const m = mal(46, 58, 61 + (v || 0));
  m.re(4, 10, 4, 46, '#5a3a22'); m.re(4, 10, 1, 46, '#8a6238'); m.re(7, 10, 1, 46, '#3e2814');
  m.re(38, 10, 4, 46, '#4a2e1a'); m.re(38, 10, 1, 46, '#7a5430'); m.re(41, 10, 1, 46, '#3e2814');
  m.re(3, 6, 40, 5, '#8a6238'); m.re(3, 6, 40, 1, '#d4b078'); m.re(3, 10, 40, 1, '#5a3a1e');
  m.re(2, 5, 6, 3, '#3e2814'); m.re(38, 5, 6, 3, '#3e2814');
  m.px(6, 8, '#2e7a44'); m.px(39, 8, '#2e7a44');
  const links = 9, rechts = 36;
  const bogen = (x, tief) => Math.round(Math.sin((x - links) / (rechts - links) * Math.PI) * tief);
  for (let x = links; x <= rechts; x++) {
    const oben = 12 + Math.round(bogen(x, 2) * 0.3), unten = 30 + bogen(x, 16);
    m.px(x, oben, '#f0e4c4');
    m.px(x, unten, '#c4a46a'); m.px(x, unten + 1, '#a88858');
    if ((x - links) % 4 === 0) {
      for (let y = oben + 1; y < unten; y++) {
        const zug = Math.round(bogen(x, 3) * ((y - oben) / Math.max(1, unten - oben)));
        m.px(x, y + zug, (y + x) & 1 ? '#d8c49a' : '#c4b088');
      }
    }
  }
  for (let k = 0; k < 4; k++) {
    for (let x = links; x <= rechts; x++) {
      const y = 16 + k * 5 + bogen(x, 4 + k * 3);
      m.px(x, y, k & 1 ? '#e8d8b0' : '#d0bc90');
      if ((x + k) % 5 === 0) m.px(x, y + 1, '#b8a070');
    }
  }
  for (const x of [14, 22, 30]) { const y = 32 + bogen(x, 16); m.px(x, y + 2, '#c4b088'); m.px(x, y + 3, '#a88858'); }
  m.re(18, 36, 3, 2, '#c47838'); m.px(19, 36, '#e8b060'); m.px(27, 40, '#8aa0a8');
  ZUBEHOER[key] = umriss(m.c, '#241810'); return ZUBEHOER[key];
}
function korbBild(v) {
  const key = 'korb' + (v || 0); if (ZUBEHOER[key]) return ZUBEHOER[key];
  const m = mal(22, 20, 71 + (v || 0));
  if (v) {
    m.re(4, 6, 14, 12, '#8a6238'); m.re(4, 6, 14, 2, '#c4a46a'); m.re(4, 16, 14, 2, '#5a3a1e');
    m.re(4, 10, 14, 1, '#6a4a2c'); m.re(4, 13, 14, 1, '#6a4a2c'); m.re(3, 8, 16, 2, '#5a5a62'); m.re(3, 14, 16, 2, '#5a5a62');
    m.el(11, 6, 7, 2.2, '#c49658'); m.el(11, 6, 4, 1.2, '#6a4428');
  } else {
    m.el(11, 12, 9, 6, '#8a6238'); m.el(11, 11, 8, 5, '#c49658'); m.el(11, 10, 6, 3.4, '#6a4428');
    for (let i = 0; i < 5; i++) m.re(4, 8 + i * 2, 14, 1, i & 1 ? '#a87840' : '#8a5a30');
    m.re(6, 7, 10, 2, '#e0b878'); m.px(8, 9, '#d07050'); m.px(12, 10, '#c4a060');
  }
  ZUBEHOER[key] = umriss(m.c, '#241810'); return ZUBEHOER[key];
}
function seilrolleBild() {
  const key = 'seilrolle'; if (ZUBEHOER[key]) return ZUBEHOER[key];
  const m = mal(18, 14, 77);
  m.el(9, 8, 7, 4.4, '#c4b088'); m.el(9, 8, 5, 3, '#e4d2a4'); m.el(9, 8, 2.4, 1.5, '#8a7048');
  m.px(4, 7, '#f0e4c4'); m.px(13, 9, '#a89068'); m.re(12, 10, 5, 1, '#d8c49a');
  ZUBEHOER[key] = umriss(m.c, '#241810'); return ZUBEHOER[key];
}
const BUSCH = []; function busch(x, y) { if (!BUSCH.length) for (let i = 0; i < 4; i++) BUSCH.push(buschBild(21 + i * 3, i % 2, i === 1 ? 1 : i === 3 ? 2 : 0)); return BUSCH[Math.floor(hashI(x, y, 6) * 4)]; }

const WURZEL_BILD = { c: null };
function riesenwurzelBild() {
  if (WURZEL_BILD.c) return WURZEL_BILD.c;
  const w = 232, h = 256, cx = 116, P = LAUB[0];
  const haufen = [
    [cx, 46, 58, 30], [cx - 52, 54, 36, 22], [cx + 54, 52, 38, 22],
    [cx - 24, 28, 34, 20], [cx + 26, 26, 36, 20], [cx, 16, 32, 18],
    [cx - 78, 44, 26, 16], [cx + 80, 42, 28, 16], [cx, 68, 50, 20],
    [cx - 40, 40, 24, 15], [cx + 42, 38, 24, 15], [cx - 62, 66, 24, 15], [cx + 64, 64, 24, 15],
    [cx - 18, 86, 34, 16], [cx + 20, 84, 32, 16], [cx, 98, 40, 14],
    [cx - 48, 82, 22, 13], [cx + 50, 80, 22, 13]
  ];
  const blueten = [[cx - 40, 32, BLUETE[1]], [cx + 18, 20, BLUETE[0]], [cx + 58, 44, BLUETE[2]], [cx - 8, 52, BLUETE[1]], [cx - 70, 46, BLUETE[3]], [cx + 74, 30, BLUETE[1]], [cx + 4, 12, BLUETE[2]], [cx - 28, 70, BLUETE[0]]];
  const lianen = [[cx - 46, 78, 28], [cx - 18, 92, 22], [cx + 22, 90, 26], [cx + 50, 76, 24], [cx + 8, 100, 18]];
  const wurzeln = [
    [[cx - 16, 190, 12], [cx - 44, 194, 11], [cx - 70, 198, 9], [cx - 92, 204, 7], [14, 208, 5]],
    [[cx + 16, 190, 12], [cx + 44, 194, 11], [cx + 70, 198, 9], [cx + 92, 204, 7], [w - 14, 208, 5]],
    [[cx - 12, 196, 11], [cx - 36, 202, 10], [cx - 58, 210, 8], [cx - 78, 216, 6], [26, 220, 5]],
    [[cx + 12, 196, 11], [cx + 36, 202, 10], [cx + 58, 210, 8], [cx + 78, 216, 6], [w - 26, 220, 5]],
    [[cx - 8, 200, 10], [cx - 22, 208, 9], [cx - 36, 216, 7], [cx - 46, 222, 5]],
    [[cx + 8, 200, 10], [cx + 22, 208, 9], [cx + 36, 216, 7], [cx + 46, 222, 5]]
  ];
  const c = formBild(w, h, (x, y) => {
    const laub = kronenTon(haufen, x, y);
    if (laub >= 0) {
      for (const f of blueten) { const dx = x - f[0], dy = y - f[1]; if (dx * dx + dy * dy < 4) return dx + dy < 0 ? [Math.min(255, f[2][0] + 28), Math.min(255, f[2][1] + 28), Math.min(255, f[2][2] + 20)] : f[2]; }
      return P[laub];
    }
    for (const L of lianen) {
      const sway = Math.round(Math.sin((y - L[1]) * 0.22) * 1.4);
      if (y > L[1] && y < L[1] + L[2] && Math.abs(x - L[0] - sway) <= 1) return (y & 3) < 2 ? [58, 132, 64] : [28, 86, 48];
    }
    if (y >= 92 && y <= 200) {
      const t = (y - 92) / 116;
      let halb = Math.round(27 + t * 6 + (y > 188 ? (y - 188) * 0.25 : 0));
      halb += ((y >> 3) & 1);
      const knorr = ((y * 3) >> 4) % 3 - 1;
      const links = cx - halb + knorr, rechts = cx + halb + knorr;
      if (x >= links && x <= rechts) {
        const hx = cx - 1, hy = 184, hd = ((x - hx) * (x - hx)) / 64 + ((y - hy) * (y - hy)) / 81;
        if (hd < 1.35) {
          if (hd < 0.42) return (Math.abs(x - hx) <= 1 && Math.abs(y - hy) <= 2) ? [255, 236, 150] : [232, 168, 64];
          if (hd < 0.78) return [42, 28, 16];
          return (x + y) % 3 ? [46, 122, 62] : [28, 86, 48];
        }
        if (x < links + 7 && y > 128 && y < 176 && hashI(x, y, 4) > 0.62) return hashI(x, y, 5) > 0.5 ? [46, 122, 62] : [36, 96, 52];
        if ((x === links + 9 || x === links + 18 || x === rechts - 11) && (y % 9) < 6) return RINDE[0];
        if (x <= links + 3) return RINDE[3];
        return stammFarbe(x, y, cx, halb);
      }
    }
    let treffer = null;
    for (const linie of wurzeln) {
      for (let i = 0; i < linie.length - 1; i++) {
        const [x0, y0, r0] = linie[i], [x1, y1, r1] = linie[i + 1];
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let s = 0; s <= n; s++) {
          const t = s / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, rr = r0 + (r1 - r0) * t;
          const dx = x - px, dy = (y - py) / 0.82, d = Math.sqrt(dx * dx + dy * dy);
          if (d <= rr && (!treffer || d / rr < treffer.nah)) treffer = { nah: d / rr, dy: y - py, rr, t: (i + t) / (linie.length - 1) };
        }
      }
    }
    if (treffer) {
      if (treffer.dy < -treffer.rr * 0.25) return ((x + y) & 3) === 0 ? [92, 158, 70] : [54, 124, 60];
      if (treffer.nah > 0.78) return [42, 28, 18];
      if (treffer.dy < 0 && x < cx) return RINDE[3];
      if (x > cx + 6 || treffer.dy > treffer.rr * 0.25) return RINDE[1];
      return RINDE[2];
    }
    const pilz = (px, py, rot) => {
      if (y === py + 3 && x >= px && x <= px + 1) return [232, 220, 190];
      if (y >= py && y <= py + 2 && x >= px - 2 && x <= px + 3) return y === py ? (rot ? [232, 92, 72] : [236, 228, 210]) : (rot ? [196, 64, 52] : [210, 200, 180]);
      return null;
    };
    for (const [px, py, rot] of [[24, 220, 1], [58, 234, 0], [174, 232, 1], [204, 218, 0], [96, 240, 1], [136, 240, 0]]) { const f = pilz(px, py, rot); if (f) return f; }
    const moos = (mx, my) => {
      if (y === my && x >= mx && x <= mx + 4) return [62, 132, 64];
      if (y === my - 1 && x >= mx + 1 && x <= mx + 3) return [92, 158, 70];
      if (y === my + 1 && x >= mx + 1 && x <= mx + 3) return [36, 96, 52];
      return null;
    };
    for (const [mx, my] of [[40, 214], [68, 206], [160, 206], [188, 214], [78, 228], [150, 228], [108, 230], [124, 230], [cx - 2, 226]]) { const f = moos(mx, my); if (f) return f; }
    const buschlein = (bx, by) => {
      const dx = (x - bx) / 6, dy = (y - by) / 4, d = dx * dx + dy * dy;
      if (d > 1) return null;
      if (dy < -0.25) return [92, 168, 78];
      if (dy > 0.35) return [28, 86, 48];
      return [46, 122, 62];
    };
    for (const [bx, by] of [[48, 220], [70, 214], [162, 214], [184, 220], [86, 232], [146, 232], [cx, 234]]) { const f = buschlein(bx, by); if (f) return f; }
    const farn = (fx, fy) => {
      if (x === fx && y >= fy && y <= fy + 8) return [30, 92, 52];
      if (y >= fy + 1 && y <= fy + 2 && x >= fx - 5 && x <= fx - 1) return [42, 122, 64];
      if (y >= fy && y <= fy + 1 && x >= fx + 1 && x <= fx + 5) return [58, 154, 76];
      if (y >= fy + 4 && y <= fy + 5 && x >= fx - 6 && x <= fx - 1) return [36, 104, 56];
      if (y >= fy + 3 && y <= fy + 4 && x >= fx + 1 && x <= fx + 6) return [42, 122, 64];
      return null;
    };
    for (const [fx, fy] of [[20, 216], [54, 226], [178, 224], [210, 214], [74, 236], [156, 236], [100, 242], [132, 242]]) { const f = farn(fx, fy); if (f) return f; }
    for (const [bx, by, col] of [[34, 228, [242, 122, 162]], [64, 236, [248, 214, 78]], [168, 234, [244, 240, 232]], [192, 226, [122, 168, 242]], [104, 242, [242, 154, 78]], [128, 242, [242, 122, 162]]]) {
      if (x === bx && y >= by && y <= by + 3) return [42, 127, 60];
      if (y >= by - 1 && y <= by + 1 && x >= bx - 1 && x <= bx + 1) return x === bx && y === by ? [255, 244, 200] : col;
    }
    return null;
  });
  WURZEL_BILD.c = umriss(c, '#0c2820');
  return WURZEL_BILD.c;
}
const HOCH_BILD = {};
function hochBild(seed, vorn) { const key = (seed % 16) + (vorn ? 'v' : 'a'); if (!HOCH_BILD[key]) { const m = mal(38, 38, 1); hochFeld(m, 3, 3, seed % 16, vorn); HOCH_BILD[key] = m.c; } return HOCH_BILD[key]; }
const hochSaat = (x, y) => (x * 131 + y * 17) % 16;

function kartenTeile(k) {
  if (k.teile && !k.neu) return k.teile;
  const alt = k.teile; k.neu = false;
  if (k.innen) { k.teile = { boden: innenBild(k), dinge: [] }; return k.teile; }
  const d = [], at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? '#' : k.z[y][x], mitte = (b, x, y, dy) => ({ y: y * K2 + 31, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + 31 + (dy || 0) - b.height, b });
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x];
    if (ch === '#' && !amAusgang(k, x, y)) { let tiefe = 0; while (tiefe < 2 && at(x, y - 1 - tiefe) === '#') tiefe++; const baum = baumDing(x, y, tiefe); baum.baum = true; baum.tx = x; baum.ty = y; baum.tiefe = tiefe; d.push(baum); }
    else if (ch === 'u') { const o = mitte(busch(x, y), x, y, -2); o.s = [x * K2 + 16, y * K2 + 27, 12]; d.push(o); }
    else if (ch === 'l') { const o = mitte(zubehoer('laterne'), x, y); o.s = [x * K2 + 16, y * K2 + 29, 8]; o.licht = [[x * K2 + 16, y * K2 + 5, 1]]; d.push(o); }
    else if (ch === 'A') { const o = mitte(zubehoer('steinlaterne'), x, y); o.s = [x * K2 + 16, y * K2 + 29, 9]; o.licht = [[x * K2 + 16, y * K2 + 8, 1]]; d.push(o); }
    else if (ch === 'w') { const o = mitte(zubehoer('brunnen'), x, y, 4); o.s = [x * K2 + 16, y * K2 + 31, 19]; d.push(o); }
    else if (ch === 'n') d.push(mitte(zubehoer('bank'), x, y, -4));
    else if (ch === 'q') { const o = mitte(zubehoer('stumpf'), x, y, -3); o.s = [x * K2 + 16, y * K2 + 27, 11]; d.push(o); }
    else if (ch === 'x') { const o = mitte(zubehoer('kiste'), x, y, -1); o.s = [x * K2 + 16, y * K2 + 29, 14]; d.push(o); }
    else if (ch === 'j') d.push(mitte(zubehoer('post'), x, y, -2));
    else if (ch === 'S') { const o = mitte(zubehoer('schild'), x, y, -1); o.s = [x * K2 + 16, y * K2 + 29, 7]; d.push(o); }
    else if (ch === '^') { const o = mitte(zubehoer('fels', (x + y) % 2), x, y, -1); o.s = [x * K2 + 16, y * K2 + 28, 14]; d.push(o); }
    else if (ch === 'T') d.push(mitte(zubehoer('beutel'), x, y, -4));
    else if (ch === 'E') d.push(mitte(zubehoer('brief'), x, y, -6));
    else if (ch === 'K') d.push(mitte(zubehoer('ranken'), x, y, 2));
    else if (ch === 'Y') { const o = mitte(zubehoer('bambus'), x, y, 2); o.s = [x * K2 + 16, y * K2 + 29, 12]; d.push(o); }
    else if (ch === 'M') { const o = mitte(zubehoer('stand'), x, y, 1); o.s = [x * K2 + 16, y * K2 + 30, 16]; d.push(o); }
    else if (ch === 'F') d.push(mitte(zubehoer('zaun', (at(x, y - 1) === 'F' ? 1 : 0) | (at(x + 1, y) === 'F' ? 2 : 0) | (at(x, y + 1) === 'F' ? 4 : 0) | (at(x - 1, y) === 'F' ? 8 : 0)), x, y, 1));
  }
  if (k.titel === 'Blätterdach') {
    const stamm = (x, y, hoch) => {
      const m = mal(16, hoch, x * 9 + y);
      m.re(3, 0, 10, hoch, '#4a3420'); m.re(3, 0, 3, hoch, '#8a6840'); m.re(11, 0, 2, hoch, '#2a1c12');
      for (let i = 4; i < hoch - 2; i += 7) { m.re(5, i, 6, 1, '#3e2a18'); m.px(8, i + 2, '#6a4a2c'); }
      m.re(2, hoch - 3, 12, 3, '#1a3a28');
      d.push({ y: y * K2 + 30, x: x * K2 + 8, t: y * K2 + 32 - hoch, b: umriss(m.c, '#241810') });
    };
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if ('RWH'.includes(k.z[y][x])) {
      if (at(x - 1, y) === 'C') stamm(x - 1, y, 36);
      if (at(x + 1, y) === 'C') stamm(x + 1, y, 32);
      if (at(x, y + 1) === 'C') stamm(x, y + 1, 30);
    }
  }
  if (k.titel === 'Lianenfurt') {
    const lege = (b, x, y, dy) => { const o = mitte(b, x, y, dy); d.push(o); return o; };
    for (const [x, y, v, dx] of [[3, 10, 0, 0], [11, 10, 2, 0], [20, 10, 1, 0]]) if (at(x, y) === '~') { const o = lege(bootBild(v), x, y, 6); o.x += dx; }
    for (const [x, y, v] of [[2, 8, 0], [24, 8, 1], [9, 12, 0], [17, 12, 1], [25, 8, 0]]) if (at(x, y) !== '~' && at(x, y) !== 'B') lege(netzBild(v), x, y, -1);
    for (const [x, y, v] of [[4, 8, 0], [21, 8, 1], [8, 12, 1], [23, 12, 0]]) if ('=:.'.includes(at(x, y))) lege(korbBild(v), x, y, -2);
    for (const [x, y] of [[3, 9], [22, 11]]) if (at(x, y) === 'B') lege(seilrolleBild(), x, y, -3);
  }
  if (k.titel === 'Wurzelheim') {
    let x0 = k.w, y0 = k.h, x1 = 0, y1 = 0, hat = false;
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'O') { hat = true; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (hat) {
      const b = riesenwurzelBild(), cx = ((x0 + x1 + 1) * K2) >> 1, by = (y1 + 1) * K2 + 4;
      d.push({ y: by, x: cx - (b.width >> 1), t: by - b.height, b, s: [cx + 6, by - 6, 78, 16] });
    }
  }
  const gesehen = new Set();
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (!'RWDZH'.includes(k.z[y][x]) || gesehen.has(y * k.w + x)) continue;
    let x0 = x, x1 = x, y0 = y, y1 = y, tx = -1, ty = -1; const offen = [[x, y]]; gesehen.add(y * k.w + x);
    while (offen.length) { const [a, b] = offen.pop(); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); if (k.z[b][a] === 'D') { tx = a; ty = b; } for (const [da, db] of N4) { const c = a + da, e = b + db; if (c >= 0 && e >= 0 && c < k.w && e < k.h && 'RWDZH'.includes(k.z[e][c]) && !gesehen.has(e * k.w + c)) { gesehen.add(e * k.w + c); offen.push([c, e]); } } }
    const tor = (k.tore || []).find(t => t[0] === tx && t[1] === ty), ziel = tor ? tor[2] : '', art = ziel.startsWith('rasthaus') ? 'rast' : ziel.startsWith('kraemer') ? 'kram' : ziel.startsWith('zelt') ? 'zelt' : ziel.startsWith('halle') && !['halle_kraft', 'halle_flut'].includes(ziel) ? 'halle' : 'heim';
    const hb = hausBild(art, x1 - x0 + 1, y1 - y0 + 1, tx < 0 ? (x1 - x0) >> 1 : tx - x0, (x0 * 7 + y0 * 13) % 12, k.titel);
    d.push({ y: y1 * K2 - 1, x: x0 * K2 - 12, t: (y1 + 1) * K2 - hb.c.height, b: hb.c, fenster: hb.fenster, licht: hb.licht.map(l => [x0 * K2 - 12 + l[0], (y1 + 1) * K2 - hb.c.height + l[1], 0]), s: [(x0 + x1 + 1) * 16, (y1 + 1) * K2 + 2, (x1 - x0 + 1) * 16 + 10, 9] });
  }
  const kaesten = hausKaesten(k);                       // Bäume vor Häusern fallen auch dann weg, wenn eine schon gezeichnete Karte neu zusammengesetzt wird (Brief aufgehoben)
  for (let i = d.length - 1; i >= 0; i--) if (d[i].baum && baumTrifftHaus(d[i].tx, d[i].ty, d[i].tiefe, kaesten)) d.splice(i, 1);
  if (alt) { k.teile = { boden: alt.boden, dinge: d, kaesten }; return k.teile; }
  const boden = bodenBild(k);
  for (const c of boden) {
    const X = c.getContext('2d');
    X.fillStyle = '#5fa84f';
    if (k.titel === 'Blätterdach') for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '#' && baumTrifftHaus(x, y, 1, kaesten)) { if (k.titel === 'Blätterdach') { const c = kronenBodenFarbe(x * K2 + 16, y * K2 + 16); X.fillStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; } X.fillRect(x * K2, y * K2, K2, K2); }
    for (const o of d) if (o.s) {
      const rx = o.s[2], ry = o.s[3] || Math.max(3, Math.round(rx * 0.36));
      X.fillStyle = 'rgba(16,42,40,0.12)';
      for (let j = -ry - 1; j < ry + 2; j++) { const q = (j + 0.5) / (ry + 1), hw = Math.round(Math.sqrt(Math.max(0, 1 - q * q)) * (rx + 3)); X.fillRect(o.s[0] - hw + 6, o.s[1] + j + 5, hw * 2, 1); }
      X.fillStyle = 'rgba(16,42,40,0.22)';
      for (let j = -ry; j < ry; j++) { const q = (j + 0.5) / ry, hw = Math.round(Math.sqrt(1 - q * q) * rx); X.fillRect(o.s[0] - hw + 4, o.s[1] + j + 3, hw * 2, 1); }
    }
  }
  k.teile = { boden, dinge: d, kaesten }; return k.teile;
}
const DAZWISCHEN = [];                                // (X, k, kx, ky, nr, bew): legt etwas zwischen die Figuren der Karte, auf der man steht ({ y, z() } in bew). Gilt auf jeder Karte, alt oder gemalt (js/08t_land.js)
let FERTIGMALER = null;                                 // gesetzt von js/08t_land.js, solange eine fertig gemalte Karte gezeichnet wird: { k, male }
function zeichneKarte(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  if (FERTIGMALER && FERTIGMALER.k === k) return FERTIGMALER.male(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach);
  baueBaeume(); const kt = kartenTeile(k), sicht = [];
  if (!k.innen) { X.fillStyle = k.titel === 'Blätterdach' ? '#0a2418' : (typeof bioFarbe === 'function' && bioFarbe(k, 'aussen')) || '#1a4a32'; X.fillRect(0, 0, vw, vh); }
  X.drawImage(kt.boden[kt.boden.length > 1 ? (nr >> 4) % kt.boden.length : 0], -kx, -ky);
  if (k.innen && k.stil === 'halle') {
    for (let i = 0; i < 18; i++) {
      const px = ((i * 47 + nr * 2) % (k.w * K2 - 8)), py = 20 + ((i * 29 + nr) % (k.h * K2 - 40));
      X.fillStyle = i % 3 ? 'rgba(255,220,90,0.55)' : 'rgba(255,244,180,0.7)';
      X.fillRect(px - kx, py - ky, 2, 2);
    }
  }
  if (!k.innen) {
    const holz = k.titel === 'Blätterdach';
    for (let x = 0; x < k.w; x++) {
      for (const [yy, y0] of [[0, -K2 * 2], [k.h - 1, k.h * K2]]) {
        if (!wegZeichen(k.z[yy][x])) continue;
        X.fillStyle = holz ? '#b48448' : (typeof bioFarbe === 'function' && bioFarbe(k, 'weg')) || '#e8d4a2';
        X.fillRect(x * K2 - kx, y0 - ky, K2, K2 * 2);
        X.fillStyle = holz ? '#8a6238' : (typeof bioFarbe === 'function' && bioFarbe(k, 'weg2')) || '#d8be86';
        X.fillRect(x * K2 - kx, y0 - ky + 6, K2, 2);
      }
    }
    const tor = (x0, x1, oben) => {
      const y = oben ? 10 : k.h * K2 - 18, links = x0 * K2 - 6, rechts = (x1 + 1) * K2 + 2;
      X.fillStyle = '#5a3a22'; X.fillRect(links - kx, y - ky, 5, 22); X.fillRect(rechts - kx, y - ky, 5, 22);
      X.fillStyle = '#c4a46a'; X.fillRect(links - kx, y - ky, 2, 22); X.fillRect(rechts - kx, y - ky, 2, 22);
      X.fillStyle = '#6a4528'; X.fillRect(links - kx, y - 4 - ky, rechts - links + 5, 4);
      X.fillStyle = '#e0b878'; X.fillRect(links - kx, y - 4 - ky, rechts - links + 5, 1);
    };
    for (const oben of typeof NEULAND !== 'undefined' && NEULAND.includes(k.region) ? [] : [true, false]) {   // die vier vergessenen Länder haben eigene Tore, dort läge der Holzbalken nur quer über dem Weg
      const yy = oben ? 0 : k.h - 1; let x = 0;
      while (x < k.w) {
        if (!wegZeichen(k.z[yy][x])) { x++; continue; }
        let x1 = x; while (x1 + 1 < k.w && wegZeichen(k.z[yy][x1 + 1])) x1++;
        tor(x, x1, oben); x = x1 + 1;
      }
    }
    for (let y = Math.floor(ky / K2) - 3; y <= Math.floor((ky + vh) / K2) + 3; y++) for (let x = Math.floor(kx / K2) - 2; x <= Math.floor((kx + vw) / K2) + 2; x++) if (y < 0 || x < 0 || y >= k.h || x >= k.w) { if (amAusgang(k, x, y)) continue; const at = (a, b) => kachelAussen(k, a, b); let tiefe = 0; while (tiefe < 2 && at(x, y - 1 - tiefe) === '#') tiefe++; if (!baumTrifftHaus(x, y, tiefe, kt.kaesten || [])) sicht.push(baumDing(x, y, tiefe)); }
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      if (k.z[y][x] !== '#') continue;
      const rand = y <= 1 || x <= 1 || y >= k.h - 2 || x >= k.w - 2;
      if (!rand || amAusgang(k, x, y)) continue;
      if (y > 0 && baumTrifftHaus(x, y, 1, kt.kaesten || [])) continue;
      const kr = baumDing(x, y, 2);
      kr.t += y <= 1 ? 28 : y >= k.h - 2 ? 8 : 14;
      kr.y += 10; sicht.push(kr);
      if (y === 0) {
        const krone = (dy, dx) => { const b = baumDing(x, 0, 2).b, h = Math.round(b.height * 0.62), c = kronenStueck(b, h); sicht.push({ y: 8 + dy, x: x * K2 + 16 - (b.width >> 1) + dx, t: dy - 10, b: c }); };
        krone(0, (x & 1) ? 8 : -6); krone(12, (x & 1) ? -7 : 9); krone(22, (x & 1) ? 5 : -5);
      }
    }
  }
  for (const o of kt.dinge) if (o.x < kx + vw && o.x + o.b.width > kx && o.t < ky + vh && o.t + o.b.height > ky) sicht.push(o);
  for (const o of bew) sicht.push(o);
  sicht.sort((a, b) => a.y - b.y);
  for (const o of sicht) { if (o.b) X.drawImage(o.b, o.x - kx, o.t - ky); else o.z(X); }
  if (danach) danach(X);
  if (dunkel > 0 && !k.innen) {
    X.fillStyle = 'rgba(18,22,78,' + (0.48 * dunkel).toFixed(3) + ')'; X.fillRect(0, 0, vw, vh);
    for (const o of sicht) {
      if (o.fenster) for (const f of o.fenster) { X.fillStyle = 'rgba(255,214,110,' + (0.85 * dunkel).toFixed(3) + ')'; X.fillRect(o.x - kx + f[0], o.t - ky + f[1], f[2], f[3]); X.fillStyle = 'rgba(255,200,90,' + (0.16 * dunkel).toFixed(3) + ')'; X.fillRect(o.x - kx + f[0] - 3, o.t - ky + f[1] - 3, f[2] + 6, f[3] + 8); }
      if (o.licht) for (const l of o.licht) { const cx = l[0] - kx, cy = l[1] - ky; for (const [r, a] of l[2] ? [[30, 0.1], [20, 0.12], [11, 0.2]] : [[22, 0.08], [13, 0.1]]) { X.fillStyle = 'rgba(255,206,100,' + (a * dunkel).toFixed(3) + ')'; for (let j = -r; j < r; j += 2) { const q = (j + 1) / r, hw = Math.round(Math.sqrt(1 - q * q) * r); X.fillRect(cx - hw, cy + j, hw * 2, 2); } } }
    }
  }
}
const INNEN_STIL = {
  heim: { boden: ['#d4a86a', '#c49458', '#e8c488', '#8a6238'], wand: ['#e8d4b0', '#c4a078', '#f4e6c8', '#8a6840'], teppich: ['#c45a48', '#e07858', '#f0a070', '#8a3428'], decke: ['#e07058', '#f0c050', '#5a8ac8', '#f4efe0'] },
  bo: { boden: ['#b88850', '#a07040', '#d0a468', '#6a4428'], wand: ['#d8c090', '#b09060', '#ead8b0', '#6a5430'], teppich: ['#2e7a68', '#3e9a80', '#6cbc9a', '#1e4a40'], decke: ['#3a8a6a', '#e0a030', '#5a8ac8', '#f4efe0'] },
  zelt: { boden: ['#c4a070', '#b08a58', '#d8b888', '#7a5a38'], wand: ['#f0e0c0', '#c85a40', '#f8f0dc', '#8a3428'], teppich: ['#c4a060', '#d8b878', '#ead0a0', '#8a6840'], decke: ['#c85a40', '#f0e0c0', '#3e9a8a', '#f8f0dc'] },
  fischer: { boden: ['#b8a078', '#a08860', '#d0bc94', '#6a5840'], wand: ['#d8ccb0', '#b0a080', '#ece4d0', '#6a5a40'], teppich: ['#3e7a9a', '#5a9ab4', '#8ec4d4', '#245868'], decke: ['#3e7a9a', '#e8dcc0', '#c4a060', '#f4efe0'] },
  tee: { boden: ['#d8c090', '#c4a878', '#ead8b0', '#8a7048'], wand: ['#e8dcc4', '#c8b898', '#f6eedc', '#8a7858'], teppich: ['#6a8a58', '#88a870', '#b0c890', '#3e5a38'], decke: ['#8a6aa0', '#e8dcc0', '#c4a060', '#f4efe0'] },
  seil: { boden: ['#d0b060', '#b89448', '#e4cc80', '#7a6430'], wand: ['#e0d090', '#c4b068', '#f0e4b0', '#8a7438'], teppich: ['#c47838', '#e09850', '#f0c070', '#8a5020'], decke: ['#e0a030', '#6cbc62', '#5a8ac8', '#f4efe0'] },
  halle: { boden: ['#8a9682', '#7a8674', '#a6b29c', '#5e6a58'], wand: ['#96a28e', '#7a8674', '#c8d4be', '#5e6a58'], teppich: ['#c49a30', '#e0bc50', '#f4dc88', '#8a6820'], decke: ['#e0a030', '#3e8a52', '#f4dc88', '#fff6c8'] },
  rast: { boden: ['#d8c4a0', '#c8b090', '#ead8b8', '#8a7458'], wand: ['#f0e6d4', '#d8c8b0', '#fff8ee', '#b0a088'], teppich: ['#c86a4a', '#e08868', '#f0b090', '#8a4030'], decke: ['#f4f0e0', '#c86a4a', '#5a8ac8', '#ffffff'] },
  kram: { boden: ['#d0b888', '#c0a878', '#e4d0a4', '#8a7048'], wand: ['#efe4cc', '#d4c4a4', '#fff6e4', '#b0a080'], teppich: ['#2a58a8', '#3e78c8', '#78a8e0', '#1e3a78'], decke: ['#c8a030', '#2a58a8', '#6cbc62', '#f6eede'] },
};
function innenStil(k) { return INNEN_STIL[k.stil] || INNEN_STIL.heim; }
function innenFenster(k, x, y) {
  if (k.z[y][x] !== '|' || y + 1 >= k.h || k.z[y + 1][x] === '|') return false;
  if (k.stil === 'halle') return x === 2 || x === k.w - 3;
  if (k.stil === 'zelt') return false;
  return x === 2 || x === k.w - 3;
}
function innenBild(k) {
  const c = document.createElement('canvas'); c.width = k.w * K2; c.height = k.h * K2; const X = c.getContext('2d'), at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? '|' : k.z[y][x];
  X.imageSmoothingEnabled = false;
  const stil = k.stil || 'heim', pal = innenStil(k);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], hash = (x * 73856093 ^ y * 19349663 ^ k.w * 83492791) >>> 0, m = malAuf(X, hash + 1);
    X.save(); X.translate(x * K2, y * K2); X.beginPath(); X.rect(0, 0, K2, K2); X.clip();
    if (ch === '|') MAL.wandInnen(m, at(x, y + 1) !== '|', stil, pal, x, y, k);
    else MAL.boden(m, stil, pal, ch, x, y);
    switch (ch) {
      case 'K': MAL.ranken(m); break; case 'T': MAL.beutel(m); break; case 'E': X.drawImage(zubehoer('brief'), 4, 6); break;
      case 'P': MAL.pflanze(m, false); break; case 'Q': MAL.pflanze(m, true); break; case 'c': MAL.tresen(m, stil); break;
      case 'k': MAL.regal(m, stil); break; case 'b': MAL.bett(m, stil, pal, at(x, y + 1) === 'b'); break; case 'm': MAL.matte(m, stil); break;
      case 'o': MAL.korb(m); break; case 'd': MAL.schreibtisch(m, stil); break; case 't': MAL.tisch(m, stil); break;
      case 'f': MAL.farn(m, stil); break; case 's': MAL.trophaeen(m); break; case 'g': MAL.gepaeck(m, stil); break;
      case 'i': MAL.forschung(m); break; case 'p': MAL.saeule(m); break; case 'e': MAL.karte(m); break;
      case 'x': MAL.kisteInnen(m, stil); break; case 'r': break; case 'h': MAL.arena(m, x, y); break; case 'a': MAL.stufe(m); break;
      case 'n': stil === 'rast' ? MAL.bank(m) : MAL.herd(m); break; case 'u': MAL.bienenkorb(m); break; case 'w': MAL.honigtopf(m); break; case 'v': MAL.papier(m); break;
      case 'l': MAL.nachttisch(m, stil); break; case 'q': MAL.stuhl(m, stil); break; case 'j': stil === 'rast' ? MAL.brett(m) : MAL.spuele(m); break;
    }
    if (stil === 'zelt' && ch !== '|' && ch !== 'o' && ch !== 'i' && ch !== 'k' && ch !== 'm') MAL.papierstreu(m, x, y);
    if (innenFenster(k, x, y)) MAL.fensterInnen(m, stil);
    X.restore();
  }
  for (let y = 1; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const o = k.z[y - 1][x], ch = k.z[y][x];
    if ((o === '|' && ch !== '|') || (o === 'c' && ch === '_') || 'bktfsgipedxnuvwlqj'.includes(o) && '_rhamv'.includes(ch)) {
      X.fillStyle = 'rgba(20,24,40,0.22)'; X.fillRect(x * K2, y * K2, K2, 5); X.fillStyle = 'rgba(20,24,40,0.12)'; X.fillRect(x * K2, y * K2 + 5, K2, 4);
    }
  }
  MAL.teppiche(X, k, pal);
  if (stil === 'halle') {
    MAL.wabenFeld(X, k);
    const mE = malAuf(X, 9); X.save(); X.translate(5 * K2, 7 * K2);
    mE.el(16, 16, 11, 10, '#c4922a'); mE.el(16, 16, 8, 7, '#f4dc88'); mE.el(16, 16, 4, 3, '#3e8a52'); mE.re(14, 13, 4, 7, '#fff4c0');
    X.restore();
  }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (innenFenster(k, x, y)) {
    const ox = x * K2, oy = (y + 1) * K2;
    X.fillStyle = 'rgba(255,214,120,0.34)';
    for (let i = 0; i < 36; i++) X.fillRect(ox + 4 + Math.floor(i * 0.55), oy + i, 16, 2);
    X.fillStyle = 'rgba(255,236,180,0.18)';
    for (let i = 0; i < 28; i++) X.fillRect(ox + 8 + Math.floor(i * 0.4), oy + 8 + i, 10, 2);
  }
  if (stil === 'zelt') {
    X.fillStyle = 'rgba(255,196,80,0.38)'; X.fillRect(3 * K2, 1 * K2 + 2, 64, 52);
    X.fillStyle = 'rgba(255,220,120,0.24)'; X.fillRect(2 * K2 + 4, 2 * K2, 88, 48);
    X.fillStyle = 'rgba(255,236,170,0.16)'; X.fillRect(2 * K2, 3 * K2, 96, 32);
  }
  if (stil === 'halle') {
    X.fillStyle = 'rgba(255,176,48,0.16)'; X.fillRect(0, 0, c.width, c.height);
    for (const [hx, hy] of [[2, 2], [8, 2], [1, 4], [9, 4], [1, 8], [9, 8], [1, 9], [9, 9]]) {
      X.fillStyle = 'rgba(255,196,64,0.22)'; X.fillRect(hx * K2 + 4, hy * K2 + 4, 24, 24);
    }
    X.fillStyle = 'rgba(255,210,80,0.18)'; X.fillRect(3 * K2, 6 * K2, 5 * K2, 3 * K2);
  }
  if (stil === 'rast') {
    X.fillStyle = 'rgba(255,214,140,0.12)'; X.fillRect(2 * K2, 2 * K2, 5 * K2, 2 * K2);
  }
  if (stil === 'seil' || stil === 'tee') {
    for (const lx of stil === 'seil' ? [3, 6] : [4]) {
      X.fillStyle = 'rgba(255,206,100,0.22)'; X.fillRect(lx * K2 + 4, 2 * K2, 24, 32);
    }
  }
  return [c];
}

const MAL = {
  ranken(m) {
    for (let i = 0; i < 5; i++) { const bx = 3 + i * 6.5; for (let y = 0; y < 32; y++) { const xx = bx + Math.sin(y * 0.45 + i * 1.7) * 2.6; m.re(xx, y, 3, 1, '#1f6a34'); m.px(xx, y, '#3a9648'); if (y % 5 === i % 5) { m.re(xx + 3, y - 1, 3, 2, '#2a7f3c'); m.px(xx + 4, y - 1, '#86d874'); m.re(xx - 3, y + 1, 3, 2, '#2a7f3c'); m.px(xx - 2, y + 1, '#58b45c'); } if (y % 7 === 3) m.px(xx + 3, y + 1, '#e8e0c0'); } }
    m.re(0, 0, 32, 32, 'rgba(10,40,20,0.12)');
  },
  beutel(m) { m.el(16, 27, 9, 3, '#34783e'); m.el(16, 20, 9, 8, '#8a5f38'); m.el(15, 19, 8, 7, '#b08050'); m.re(8, 14, 16, 5, '#6b4a2e'); m.re(9, 14, 14, 1, '#9a744c'); m.re(14, 17, 4, 4, '#f0d060'); m.px(14, 17, '#fff4b0'); m.re(11, 9, 10, 6, '#f4ecd8'); m.re(12, 11, 7, 1, '#b8a888'); m.re(12, 13, 5, 1, '#b8a888'); m.px(23, 9, '#ffffff'); m.px(24, 8, '#ffffff'); m.px(25, 9, '#ffffff'); m.px(24, 10, '#ffffff'); },
  pflanze(m, wach) {
    m.el(16, 27, 11, 4, '#8a6a44'); m.el(16, 26, 10, 3, '#5a3e26'); for (const d of [-1, 1]) { m.el(16 + d * 8, 22, 6, 3, '#2a7f3c'); m.el(16 + d * 8, 21, 5, 2, '#3a9648'); }
    if (wach) { for (let i = 0; i < 7; i++) { const a = i * 0.9; m.el(16 + Math.cos(a) * 9, 12 + Math.sin(a) * 9, 4, 4, i % 2 ? '#f078a0' : '#f8a8c0'); } m.el(16, 12, 7, 7, '#f8d850'); m.el(15, 11, 5, 5, '#fff0a0'); m.re(12, 10, 2, 3, '#30281c'); m.re(18, 10, 2, 3, '#30281c'); m.px(12, 10, '#fff'); m.px(18, 10, '#fff'); m.re(13, 15, 6, 1, '#30281c'); m.px(12, 14, '#30281c'); m.px(19, 14, '#30281c'); }
    else { m.el(16, 13, 8, 9, '#2a7f3c'); m.el(15, 12, 6, 7, '#3a9648'); m.el(13, 9, 3, 3, '#58b45c'); m.re(11, 13, 4, 1, '#173f22'); m.re(17, 13, 4, 1, '#173f22'); m.px(23, 5, '#e0f0d0'); m.re(24, 3, 3, 1, '#e0f0d0'); m.px(26, 4, '#e0f0d0'); m.re(24, 6, 3, 1, '#e0f0d0'); }
  },
  boden(m, stil, pal, ch, tx, ty) {
    pal = pal || INNEN_STIL.heim; stil = stil || 'heim';
    if (stil === 'halle') { MAL.wabeKachel(m, tx, ty); return; }
    if (stil === 'zelt') {
      m.re(0, 0, 32, 32, pal.boden[0]);
      for (let i = 0; i < 18; i++) m.px(m.r() * 32, m.r() * 32, i % 2 ? pal.boden[1] : pal.boden[2]);
      if (m.r() < 0.35) m.el(8 + m.r() * 16, 10 + m.r() * 14, 2.2, 1.2, pal.boden[3]);
      return;
    }
    if (stil === 'rast') {
      m.re(0, 0, 32, 32, '#ead8b8');
      for (let y = 0; y < 32; y += 8) { m.re(0, y, 32, 7, ((y / 8) + ty) & 1 ? '#e4d0ae' : '#f0e2c4'); m.re(0, y + 7, 32, 1, '#c4b090'); }
      return;
    }
    if (stil === 'kram') {
      m.re(0, 0, 32, 32, '#d8c090');
      for (let y = 0; y < 32; y += 8) { m.re(0, y + 7, 32, 1, '#8a7048'); m.re(0, y, 32, 1, '#ead4a8'); const v = ((y / 8) % 2) * 16 + 6; m.re(v, y, 1, 7, '#8a7048'); }
      return;
    }
    if (stil === 'seil') {
      m.re(0, 0, 32, 32, pal.boden[0]);
      for (let x = 0; x < 32; x += 8) { m.re(x, 0, 7, 32, ((x / 8) + tx) & 1 ? pal.boden[1] : pal.boden[0]); m.re(x, 0, 1, 32, pal.boden[2]); m.re(x + 7, 0, 1, 32, pal.boden[3]); for (let y = 6; y < 32; y += 10) m.re(x + 1, y, 6, 1, pal.boden[3]); }
      return;
    }
    m.re(0, 0, 32, 32, pal.boden[0]);
    for (let y = 0; y < 32; y += 8) {
      m.re(0, y + 7, 32, 1, pal.boden[3]); m.re(0, y, 32, 1, pal.boden[2]);
      const v = ((y / 8) % 2) * 16 + 6; m.re(v, y, 1, 7, pal.boden[3]); m.re((v + 16) % 32, y, 1, 7, pal.boden[3]);
      for (let i = 0; i < 3; i++) m.re(m.r() * 26, y + 2 + m.r() * 4, 4 + m.r() * 5, 1, pal.boden[1]);
      if (m.r() < 0.4) m.el(4 + m.r() * 24, y + 4, 1.6, 1, pal.boden[1]); m.px(v + 2, y + 3, pal.boden[3]);
    }
  },
  wandInnen(m, front, stil, pal, tx, ty, k) {
    pal = pal || INNEN_STIL.heim; stil = stil || 'heim';
    if (stil === 'zelt') {
      if (!front) { m.re(0, 0, 32, 32, '#6a3020'); for (let x = 0; x < 32; x += 8) m.re(x, 0, 4, 32, x % 16 ? '#c85a40' : '#f0e0c0'); m.re(14, 0, 4, 32, '#6e4a2a'); return; }
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const streif = Math.floor((x + y / 3 + tx * 4) / 6) % 2 === 0; m.px(x, y, streif ? '#c85a40' : '#f0e0c0'); }
      m.re(0, 0, 32, 4, '#8a3428'); m.re(0, 27, 32, 5, '#6a3020'); m.re(0, 27, 32, 1, '#e8c8a0');
      m.re(2, 6, 8, 7, '#f6eeda'); m.re(3, 8, 6, 1, '#8a6840'); m.re(20, 10, 8, 6, '#f4efe0'); m.px(22, 12, '#c45a48');
      if (tx === 3 || tx === 5) { m.re(6, 8, 20, 14, '#f4efe0'); m.re(8, 11, 10, 1, '#3a8a6a'); m.re(8, 14, 14, 1, '#8a6840'); m.el(20, 16, 3, 2, '#6db4e8'); m.px(12, 17, '#c45a48'); m.re(7, 9, 18, 12, 'rgba(255,255,255,0.0)'); }
      if (tx === 4) { m.re(8, 7, 16, 12, '#fffaf0'); m.el(12, 12, 3, 2, '#6cbc62'); m.el(20, 13, 3, 2, '#e0a030'); m.px(16, 10, '#c45a48'); }
      if (tx === 0 || tx === 1 || (k && (tx === k.w - 1 || tx === k.w - 2))) { m.re(14, 0, 4, 32, '#6e4a2a'); m.re(14, 0, 1, 32, '#c4a46a'); m.re(13, 0, 6, 3, '#8a6238'); }
      return;
    }
    if (stil === 'halle') {
      MAL.wabeKachel(m, tx, ty);
      if (!front) { m.re(0, 28, 32, 4, '#8a6820'); return; }
      m.re(0, 0, 32, 4, '#8a6820'); m.re(0, 27, 32, 5, '#a07828');
      if (tx === 3 || tx === 7) { m.re(9, 5, 14, 20, '#e0a030'); m.re(10, 6, 12, 18, '#f0c050'); m.el(16, 14, 4, 5, '#3e8a52'); m.re(14, 11, 4, 8, '#fff4c0'); m.px(16, 24, '#f0d060'); m.px(16, 26, '#e0a030'); m.px(17, 28, '#c4922a'); }
      if (tx === 1 || tx === 9) { for (let i = 0; i < 5; i++) { m.li(4 + i * 2, 2, 8 + i, 16, '#2e7a44'); m.px(7 + i, 8, '#6ec86a'); } }
      if (tx === 5) { m.el(16, 14, 8, 7, '#e0bc50'); m.el(16, 14, 5, 4, '#3e8a52'); m.re(14, 11, 4, 7, '#fff4c0'); }
      return;
    }
    if (stil === 'rast') {
      if (!front) { m.re(0, 0, 32, 32, '#d8c8b0'); m.re(0, 30, 32, 2, '#f0e6d4'); return; }
      m.re(0, 0, 32, 32, '#f7f0e2'); m.re(0, 0, 32, 4, '#c86a4a'); m.re(0, 4, 32, 1, '#f0b090'); m.re(0, 26, 32, 6, '#e4d0ae');
      if (tx === 4) { m.re(10, 8, 12, 12, '#fffaf2'); m.el(16, 13, 4, 4, '#e04850'); m.re(14, 12, 4, 6, '#2e8a4a'); }
      return;
    }
    if (stil === 'kram') {
      if (!front) { m.re(0, 0, 32, 32, '#d4c4a4'); m.re(0, 30, 32, 2, '#efe4cc'); return; }
      m.re(0, 0, 32, 32, '#fff6e4'); m.re(0, 0, 32, 4, '#2a58a8'); m.re(0, 4, 32, 1, '#78a8e0'); m.re(0, 26, 32, 6, '#d4c4a4');
      if (tx === 4) { m.re(8, 8, 16, 12, '#fffaf2'); m.el(16, 14, 5, 4, '#c4a060'); m.re(13, 10, 6, 3, '#8a6840'); }
      return;
    }
    if (!front) { m.re(0, 0, 32, 32, pal.wand[3]); m.re(0, 30, 32, 2, pal.wand[1]); for (let xx = 4; xx < 32; xx += 12) m.re(xx, 0, 2, 30, pal.wand[0]); return; }
    m.re(0, 0, 32, 32, pal.wand[0]);
    if (stil === 'seil' || stil === 'fischer') { for (let xx = 0; xx < 32; xx += 8) { m.re(xx, 4, 7, 22, pal.wand[1]); m.re(xx, 4, 1, 22, pal.wand[2]); m.re(xx + 6, 4, 1, 22, pal.wand[3]); } }
    else { for (let xx = 0; xx < 32; xx += 6) { m.re(xx, 4, 1, 22, pal.wand[1]); m.re(xx + 1, 4, 1, 22, pal.wand[2]); } for (let y = 8; y < 26; y += 6) m.re(0, y, 32, 1, pal.wand[1]); }
    m.re(0, 0, 32, 4, pal.wand[3]); m.re(0, 3, 32, 1, pal.wand[2]);
    m.re(0, 20, 32, 12, pal.wand[1]); for (let xx = 1; xx < 32; xx += 6) { m.re(xx, 21, 4, 9, pal.wand[0]); m.re(xx, 21, 4, 1, pal.wand[2]); }
    m.re(0, 19, 32, 2, pal.wand[3]); m.re(0, 30, 32, 2, '#2c2018');
    if (stil === 'heim' && tx === 4) { m.re(6, 7, 20, 14, '#f4efe0'); m.re(7, 8, 18, 12, '#fffaf0'); m.re(9, 11, 14, 1, '#8a6840'); m.re(9, 14, 10, 1, '#8a6840'); m.el(22, 16, 3, 2, '#c45a48'); }
    if (stil === 'heim' && (tx === 1 || tx === 7)) { m.re(10, 8, 12, 10, '#f4efe0'); m.el(16, 13, 4, 3, '#6cbc62'); }
    if (stil === 'bo' && tx === 4) { m.re(6, 7, 20, 14, '#f4efe0'); m.re(7, 8, 18, 12, '#d8e8c8'); m.re(9, 11, 6, 4, '#3a8a6a'); m.re(17, 12, 5, 3, '#c45a48'); m.px(12, 10, '#e0a030'); }
    if (stil === 'tee' && (tx === 3 || tx === 5)) { m.re(12, 6, 2, 10, '#6a8a58'); m.el(13, 8, 4, 3, '#88a870'); m.el(13, 14, 3, 2, '#6a8a58'); }
    if (stil === 'seil' && (tx === 3 || tx === 6)) { m.re(15, 4, 2, 6, '#6e4a2a'); m.re(12, 10, 8, 8, '#f0d878'); m.re(13, 11, 6, 3, '#fff6c8'); m.re(12, 18, 8, 2, '#c4a050'); }
    if (stil === 'fischer' && tx === 4) { m.re(8, 10, 16, 2, '#c4b088'); for (let i = 0; i < 5; i++) m.re(10 + i * 3, 12, 1, 8, '#8a7a58'); }
  },
  fensterInnen(m, stil) {
    const rahmen = stil === 'halle' ? '#8a6820' : stil === 'rast' ? '#3e6a48' : stil === 'kram' ? '#3a568e' : '#6e4a2a';
    const vorhang = stil === 'rast' ? '#e8a090' : stil === 'kram' ? '#7aa0d8' : stil === 'heim' ? '#d07068' : '#c4a070';
    m.re(4, 5, 24, 18, rahmen); m.re(7, 8, 18, 12, '#7ec4e0'); m.re(7, 8, 18, 4, '#d8f4fc');
    m.re(15, 8, 2, 12, rahmen); m.re(7, 13, 18, 1, rahmen); m.px(9, 10, '#ffffff'); m.px(10, 11, '#f4fcff');
    m.re(3, 5, 5, 16, vorhang); m.re(24, 5, 5, 16, vorhang); m.re(3, 5, 5, 2, '#f0d0c0'); m.re(24, 5, 5, 2, '#f0d0c0');
    m.re(4, 22, 24, 3, '#c4a46a'); m.re(6, 21, 20, 2, '#3f7a3c');
    if (stil !== 'halle') for (let i = 0; i < 5; i++) m.px(8 + i * 4, 20, ['#e87898', '#f0d060', '#f7f2e4'][i % 3]);
  },
  tresen(m, stil) {
    const holz = stil === 'kram' ? ['#d4b070', '#f0d090', '#9a6c40', '#6e4a2a'] : ['#dcb480', '#f0d0a0', '#9a6c40', '#5e4024'];
    m.re(0, 4, 32, 10, holz[0]); m.re(0, 4, 32, 2, holz[1]); m.re(0, 13, 32, 1, '#a07848'); m.re(0, 14, 32, 14, holz[2]);
    for (let xx = 2; xx < 32; xx += 10) { m.re(xx, 16, 8, 10, '#b08050'); m.re(xx, 16, 8, 1, '#c89868'); m.re(xx, 25, 8, 1, holz[3]); }
    m.re(0, 28, 32, 2, holz[3]); m.rausch(8, ['#caa070', '#e8c898'], 0, 6, 32, 6);
    if (stil === 'rast') {
      m.re(0, 2, 32, 12, '#e8c898'); m.re(0, 2, 32, 3, '#f4e0b8'); m.re(0, 14, 32, 14, '#b08050');
      m.re(2, 16, 28, 10, '#c89868'); m.el(16, 8, 8, 4, '#fff6e0'); m.el(16, 8, 5, 3, '#7ed0a0'); m.re(14, 6, 4, 5, '#2e8a4a');
      m.re(4, 18, 6, 6, '#f4f0e0'); m.re(22, 18, 6, 6, '#f4f0e0'); m.px(7, 20, '#e04850'); m.px(25, 20, '#e04850');
    }
    if (stil === 'kram') {
      m.re(0, 3, 32, 11, '#e0c080'); m.re(0, 3, 32, 2, '#f4dca0'); m.re(0, 14, 32, 14, '#8a5c34');
      m.re(3, 5, 6, 6, '#e0b050'); m.re(11, 5, 5, 6, '#6cbc62'); m.re(18, 5, 5, 6, '#6db4e8');
      m.el(27, 8, 3, 3, '#c4a060'); m.re(25, 6, 4, 2, '#8a6840'); m.re(6, 18, 8, 7, '#6e4a2a'); m.re(18, 17, 10, 8, '#5a3c22'); m.re(20, 19, 6, 2, '#f0d060');
    }
    if (stil === 'heim') {
      m.re(0, 4, 32, 10, '#d8c4a0'); m.re(0, 4, 32, 2, '#f0e0c0'); m.re(0, 14, 32, 14, '#b08958');
      m.el(8, 8, 4, 2, '#f4efe0'); m.el(16, 8, 3, 2, '#c45a48'); m.re(22, 6, 6, 5, '#6cbc62');
      m.re(3, 1, 26, 3, '#8a6238'); for (let i = 0; i < 5; i++) { m.re(5 + i * 5, 0, 3, 4, ['#e8dcc0', '#c45a48', '#6cbc62', '#f0d060', '#6db4e8'][i]); }
      m.re(4, 18, 8, 8, '#c4a070'); m.re(20, 18, 8, 8, '#c4a070');
    }
  },
  regal(m, stil) {
    m.re(1, 0, 30, 30, stil === 'kram' ? '#8a5c34' : '#6e4a2a'); m.re(2, 1, 28, 28, stil === 'kram' ? '#4a3018' : '#3a2616');
    if (stil === 'kram') {
      const ware = [['#e05070', '#f0a0b0'], ['#3e8ad0', '#8ec4f0'], ['#e0b030', '#f8e080'], ['#3e9a52', '#8ed878'], ['#c86a4a', '#f0b090'], ['#8a6ad0', '#c8b0f0']];
      for (let reihe = 0; reihe < 3; reihe++) {
        const y = 2 + reihe * 9; m.re(2, y + 8, 28, 1, '#c4a46a');
        for (let i = 0; i < 4; i++) {
          const f = ware[(reihe + i) % 6], x = 3 + i * 7;
          if (reihe === 1) { m.el(x + 3, y + 5, 2.4, 3, f[0]); m.re(x + 2, y + 1, 3, 2, '#d8c090'); m.px(x + 3, y + 4, f[1]); }
          else if (reihe === 2) { m.re(x, y + 3, 5, 5, '#c4a070'); m.re(x + 1, y + 2, 3, 2, f[0]); }
          else { m.re(x, y + 2, 5, 6, f[0]); m.re(x, y + 2, 5, 1, f[1]); m.re(x + 1, y + 4, 3, 1, '#fff6d0'); }
        }
      }
      m.re(1, 0, 30, 1, '#d4b070'); m.re(1, 29, 30, 2, '#5a3c22'); return;
    }
    const farb = stil === 'rast' ? ['#f4f0e0', '#e8dcc0', '#c8e0d0', '#f0d0c0', '#d0e8f0'] : stil === 'zelt' ? ['#b8e0f0', '#e8dcc0', '#6cc45f', '#f0d048', '#c86a4a'] : ['#e86a8a', '#6db4e8', '#f0d048', '#6cc45f', '#e8dcc0', '#c86a4a', '#9a7ad0'];
    for (let reihe = 0; reihe < 3; reihe++) {
      const y = 2 + reihe * 9; m.re(2, y + 8, 28, 1, '#8e6444'); let xx = 3;
      while (xx < 28) {
        if (stil === 'zelt' || (stil === 'rast' && m.r() < 0.35) || m.r() < 0.15) { m.el(xx + 2, y + 5, 2.5, 3, '#b8e0f0'); m.re(xx + 1, y + 1, 3, 1, '#8a6a48'); m.px(xx + 2, y + 4, '#e8f8ff'); xx += 6; continue; }
        const w = 2 + Math.floor(m.r() * 2), h = 5 + Math.floor(m.r() * 3), f = farb[Math.floor(m.r() * farb.length)];
        m.re(xx, y + 8 - h, w, h, f); m.re(xx, y + 8 - h, 1, h, 'rgba(255,255,255,0.3)'); xx += w + 1;
      }
    }
    m.re(1, 0, 30, 1, '#9a744c'); m.re(1, 29, 30, 2, '#4a3220');
  },
  bett(m, stil, pal, fuss) {
    pal = pal || INNEN_STIL.heim; const d = pal.decke;
    m.re(1, 1, 30, 30, '#5a3a22'); m.re(2, 2, 28, 28, '#8a6238'); m.re(3, 3, 26, 26, d[0]);
    for (let y = 12; y < 28; y += 4) for (let x = 4; x < 28; x += 6) { m.re(x, y, 5, 3, ((x + y) / 2) & 1 ? d[1] : d[0]); m.re(x + 1, y + 1, 3, 1, d[2] || d[1]); m.px(x + 2, y + 1, '#fff6e0'); }
    if (!fuss) { m.re(4, 3, 24, 8, '#f6f0e0'); m.re(5, 4, 10, 5, '#ffffff'); m.re(17, 4, 10, 5, '#f4efe0'); m.re(5, 4, 10, 1, '#ffffff'); m.re(4, 10, 24, 1, '#c8c0a8'); }
    else { m.re(6, 8, 8, 6, d[1]); m.re(16, 10, 8, 6, d[2] || d[0]); m.re(10, 16, 12, 6, d[0]); m.re(8, 22, 16, 4, d[1]); }
    m.re(2, 28, 28, 2, d[2] || '#3a5e94'); m.re(1, 1, 30, 2, '#c4a46a'); m.re(1, 1, 2, 30, '#6e4a2a'); m.re(29, 1, 2, 30, '#6e4a2a');
  },
  matte(m, stil) {
    const f = stil === 'halle' ? ['#8a6820', '#c49a30', '#e0bc50'] : stil === 'rast' ? ['#8a4030', '#c86a4a', '#e08868'] : ['#b04a34', '#d06a4c', '#e89070'];
    m.re(3, 6, 26, 22, f[0]); m.re(5, 8, 22, 18, f[1]); m.re(8, 11, 16, 12, f[2]);
    for (let i = 0; i < 4; i++) { m.re(10 + i * 4, 14, 2, 2, f[0]); m.re(10 + i * 4, 18, 2, 2, '#f8d850'); }
    for (let xx = 4; xx < 29; xx += 3) { m.re(xx, 4, 1, 2, '#f0d8a0'); m.re(xx, 28, 1, 2, '#f0d8a0'); }
  },
  korb(m) { m.el(16, 22, 13, 8, '#6e4a2a'); m.el(16, 21, 12, 7, '#a8784a'); for (let y = 16; y < 28; y += 2) for (let xx = 5 + (y % 4 ? 0 : 2); xx < 28; xx += 4) m.re(xx, y, 2, 1, '#cfa070'); m.el(16, 15, 12, 5, '#c89868'); m.el(16, 15, 10, 3.5, '#3a2616'); m.el(14, 14, 5, 1.5, '#5a3e26'); m.re(4, 14, 24, 1, '#e0b888'); },
  teppich(m, pal) {
    pal = pal || INNEN_STIL.heim; const t = pal.teppich;
    m.re(1, 2, 30, 28, t[3]); m.re(3, 4, 26, 24, t[0]); m.re(6, 7, 20, 18, t[1]); m.re(10, 11, 12, 10, t[2]);
    for (let i = 0; i < 4; i++) { m.re(8 + i * 5, 9, 2, 2, t[3]); m.re(8 + i * 5, 21, 2, 2, t[0]); }
  },
  schreibtisch(m, stil) {
    m.re(2, 10, 28, 16, '#8a5c34'); m.re(2, 10, 28, 3, '#c4925c'); m.re(2, 24, 28, 2, '#5a3a22'); m.re(4, 26, 4, 4, '#6e4a2a'); m.re(24, 26, 4, 4, '#6e4a2a');
    m.re(6, 6, 12, 8, '#f4efe0'); m.re(7, 7, 10, 1, '#8a6840'); m.re(7, 9, 8, 1, '#8a6840'); m.re(7, 11, 9, 1, '#8a6840');
    if (stil === 'heim') { m.re(20, 7, 6, 7, '#3e6a48'); m.re(21, 8, 4, 5, '#f4efe0'); }
    else { m.el(22, 10, 3, 3, '#c4a060'); m.re(21, 6, 2, 4, '#8a6840'); }
  },
  tisch(m, stil) {
    m.re(1, 12, 30, 12, '#9a6c40'); m.re(1, 12, 30, 2, '#d4a86a'); m.re(3, 24, 4, 6, '#6e4a2a'); m.re(25, 24, 4, 6, '#6e4a2a');
    if (stil === 'tee') { m.el(12, 14, 4, 2, '#f4efe0'); m.el(20, 14, 4, 2, '#f4efe0'); m.re(15, 10, 3, 5, '#c4a060'); }
    else { m.el(8, 14, 4, 2, '#e8dcc0'); m.el(16, 14, 4, 2, '#f4efe0'); m.el(23, 15, 4, 2, '#c45a48'); m.re(12, 10, 3, 4, '#6cbc62'); m.re(19, 11, 4, 3, '#f0d878'); m.el(11, 16, 2, 1.4, '#f4efe0'); m.el(21, 16, 2, 1.4, '#f4efe0'); m.px(9, 13, '#8a6840'); }
  },
  farn(m, stil) {
    m.el(16, 26, 8, 4, '#8a5a38'); m.el(16, 25, 7, 3, '#c48450'); m.re(13, 22, 6, 4, '#6e4a2a');
    const blaetter = stil === 'tee' ? ['#3e8a52', '#6cbc62', '#2e7040'] : ['#2e7a44', '#4ea056', '#86cc6c'];
    for (const [dx, dy, rx] of [[-7, 14, 6], [7, 13, 6], [0, 10, 7], [-4, 18, 5], [5, 17, 5]]) { m.el(16 + dx, dy, rx, 4, blaetter[0]); m.el(16 + dx, dy - 1, rx - 1, 3, blaetter[1]); m.px(16 + dx, dy - 3, blaetter[2]); }
  },
  trophaeen(m) {
    m.re(1, 0, 30, 30, '#5a3c22'); m.re(2, 1, 28, 28, '#2a1c12');
    for (let reihe = 0; reihe < 3; reihe++) {
      const y = 2 + reihe * 9; m.re(2, y + 8, 28, 1, '#8e6444');
      m.el(8, y + 5, 3, 3, ['#e0a030', '#6cbc62', '#6db4e8'][reihe]); m.re(14, y + 2, 4, 6, '#c4a060'); m.el(23, y + 5, 3.2, 3.4, '#b8e0f0'); m.re(22, y + 1, 3, 1, '#8a6a48');
    }
    m.re(1, 0, 30, 1, '#9a744c'); m.re(1, 29, 30, 2, '#4a3220');
  },
  gepaeck(m, stil) {
    if (stil === 'fischer' || stil === 'seil') {
      m.el(16, 20, 11, 8, '#c4b088'); m.el(16, 19, 9, 6, '#e0d4b0'); for (let i = 0; i < 4; i++) m.el(16, 16 + i * 2, 8 - i, 2, i % 2 ? '#a09068' : '#d8ccb0');
      m.re(6, 22, 20, 2, '#8a7a58'); return;
    }
    m.re(6, 12, 20, 14, '#3a8a6a'); m.re(6, 12, 20, 3, '#5aaa82'); m.re(8, 8, 16, 6, '#2e6a52'); m.re(14, 6, 4, 4, '#c4a060');
    m.re(10, 16, 12, 2, '#e0a030'); m.re(7, 24, 18, 2, '#1e4a40');
  },
  forschung(m) {
    m.re(0, 10, 32, 18, '#8a5c34'); m.re(0, 10, 32, 3, '#d4a86a'); m.re(1, 26, 30, 3, '#5a3a22'); m.re(2, 28, 4, 3, '#6e4a2a'); m.re(26, 28, 4, 3, '#6e4a2a');
    m.re(3, 5, 12, 9, '#f4efe0'); m.re(4, 7, 10, 1, '#8a6840'); m.re(4, 9, 8, 1, '#8a6840'); m.re(4, 11, 9, 1, '#8a6840');
    m.re(16, 6, 9, 7, '#d8e8c8'); m.re(17, 8, 7, 1, '#3a8a6a'); m.el(20, 11, 2, 1.5, '#6db4e8');
    m.el(27, 12, 3.4, 5, '#b8e0f0'); m.re(25, 6, 4, 2, '#8a6a48'); m.el(27, 11, 2, 2, '#6cbc62'); m.px(28, 10, '#e8f8ff');
    m.re(12, 2, 8, 8, '#f0d878'); m.re(13, 3, 6, 3, '#fff6c8'); m.re(14, 0, 4, 2, '#6e4a2a'); m.re(13, 10, 6, 1, '#c4a050');
    m.el(8, 14, 3, 2, '#c8e0f0'); m.re(7, 12, 2, 2, '#8a8a94'); m.re(18, 13, 6, 4, '#f6eeda'); m.px(22, 14, '#c45a48');
  },
  saeule(m) {
    m.re(8, 2, 16, 28, '#8a9682'); m.re(8, 2, 4, 28, '#c8d4be'); m.re(20, 2, 4, 28, '#5e6a58');
    m.re(6, 0, 20, 4, '#a6b29c'); m.re(6, 28, 20, 4, '#7a8674'); m.px(12, 10, '#4e8a52'); m.px(18, 18, '#3e7a44'); m.li(10, 6, 14, 22, '#2e7a44');
  },
  karte(m) {
    m.re(4, 4, 24, 22, '#6e4a2a'); m.re(6, 6, 20, 18, '#f4efe0'); m.re(8, 9, 10, 1, '#3a8a6a'); m.re(8, 12, 14, 1, '#8a6840'); m.re(8, 15, 8, 1, '#c45a48');
    m.el(20, 16, 3, 2, '#6db4e8'); m.px(12, 18, '#e0a030'); m.re(14, 26, 4, 4, '#5a3c22');
  },
  kisteInnen(m, stil) {
    const holz = stil === 'fischer' ? ['#8a7a58', '#c4b088', '#5a4a30'] : ['#9a6c40', '#c4925c', '#5a3a22'];
    m.re(3, 10, 26, 18, holz[0]); m.re(3, 10, 26, 3, holz[1]); m.re(3, 26, 26, 2, holz[2]); m.re(3, 10, 2, 18, holz[2]); m.re(27, 10, 2, 18, holz[2]);
    m.re(6, 14, 20, 1, holz[2]); m.re(6, 20, 20, 1, holz[2]); m.re(14, 16, 4, 4, '#c4a060'); m.re(15, 17, 2, 2, '#f0d878');
  },
  arena(m, tx, ty) {
    MAL.wabeKachel(m, tx || 0, ty || 0);
    if (tx === 5 && ty === 7) { m.el(16, 16, 10, 9, '#e0bc50'); m.el(16, 16, 7, 6, '#f4dc88'); m.el(16, 16, 4, 3, '#3e8a52'); m.re(14, 13, 4, 7, '#fff4c0'); }
  },
  stufe(m) {
    m.re(0, 0, 32, 9, '#fff0b0'); m.re(0, 9, 32, 10, '#f0d060'); m.re(0, 19, 32, 13, '#d4a030');
    m.re(0, 8, 32, 2, '#fff8d8'); m.re(0, 18, 32, 2, '#ffe898'); m.re(0, 30, 32, 2, '#8a6820');
    m.re(0, 0, 3, 32, '#c4922a'); m.re(29, 0, 3, 32, '#a07820');
    for (let x = 6; x < 28; x += 8) { m.re(x, 3, 4, 3, '#f4dc88'); m.re(x + 1, 13, 4, 3, '#e0bc50'); m.re(x, 23, 4, 3, '#c4922a'); }
  },
  herd(m) {
    m.re(2, 8, 28, 22, '#4a4038'); m.re(2, 8, 28, 3, '#8a8278'); m.re(4, 12, 24, 14, '#2a2018');
    m.el(16, 20, 8, 6, '#e06028'); m.el(16, 18, 5, 4, '#f0b040'); m.px(16, 16, '#fff4c0'); m.px(14, 19, '#f08040');
    m.el(16, 10, 7, 3, '#8a8a94'); m.el(16, 9, 6, 2, '#d0d0d8'); m.re(14, 6, 4, 3, '#6a6a72');
    m.re(4, 4, 7, 4, '#c4a070'); m.re(22, 4, 6, 4, '#6cbc62');
  },
  bienenkorb(m) {
    m.el(16, 26, 12, 4, '#8a6820'); m.el(16, 18, 11, 10, '#c4922a'); m.el(16, 16, 9, 8, '#e0bc50'); m.el(15, 14, 6, 5, '#f4dc88');
    for (let y = 11; y < 25; y += 3) { m.re(7, y, 18, 1, '#8a6820'); m.px(10, y + 1, '#fff4c0'); }
    m.el(16, 9, 6, 3, '#f8e8a0'); m.re(13, 20, 6, 4, '#3a2a1c'); m.px(16, 22, '#f0d060');
    m.px(8, 27, '#e0a030'); m.px(9, 29, '#c4922a'); m.px(23, 26, '#f0d060'); m.px(24, 28, '#e0a030');
  },
  honigtopf(m) {
    m.el(16, 26, 10, 4, '#8a6820'); m.el(16, 18, 9, 9, '#c4922a'); m.el(16, 16, 8, 7, '#e0bc50'); m.el(15, 14, 5, 4, '#f4dc88');
    m.el(16, 11, 7, 3, '#fff0b0'); m.re(11, 9, 10, 2, '#8a6820'); m.px(16, 18, '#fff8d0');
    m.re(15, 20, 2, 8, '#e0a030'); m.px(16, 28, '#f0d060'); m.el(16, 29, 4, 2, '#c4922a');
    m.px(8, 24, '#f0d060'); m.px(24, 23, '#e0a030');
  },
  papier(m) {
    m.re(6, 10, 12, 9, '#f6eeda'); m.re(7, 11, 10, 1, '#8a6840'); m.re(7, 14, 8, 1, '#8a6840');
    m.re(16, 16, 11, 8, '#f4efe0'); m.re(17, 18, 8, 1, '#3a8a6a'); m.px(20, 12, '#c45a48');
  },
  papierstreu(m, tx, ty) {
    const n = (tx * 3 + ty * 5) % 4;
    if (n === 0) { m.re(4, 18, 9, 7, '#f6eeda'); m.re(5, 20, 7, 1, '#8a6840'); }
    if (n === 1) { m.re(18, 8, 10, 8, '#f4efe0'); m.px(22, 11, '#c45a48'); m.re(19, 13, 7, 1, '#3a8a6a'); }
    if (n === 2) { m.re(8, 6, 8, 6, '#fffaf0'); m.re(20, 20, 8, 6, '#f6eeda'); }
    if (n === 3) { m.re(12, 14, 11, 8, '#f4efe0'); m.re(13, 16, 8, 1, '#8a6840'); }
  },
  wabeKachel(m, tx, ty) {
    m.re(0, 0, 32, 32, '#b88828');
    const hex = (cx, cy) => {
      for (let y = -5; y <= 5; y++) {
        const w = Math.abs(y) > 3 ? 3 : Math.abs(y) > 1 ? 5 : 6;
        const yy = cy + y; if (yy < 0 || yy > 31) continue;
        for (let x = -w; x <= w; x++) {
          const xx = cx + x; if (xx < 0 || xx > 31) continue;
          const rand = Math.abs(x) === w || Math.abs(y) === 5;
          m.px(xx, yy, rand ? '#8a6820' : (y < -1 ? '#f4dc88' : y > 2 ? '#d4a030' : '#e0bc50'));
        }
      }
      m.px(cx, cy, '#fff4c0');
    };
    const ox = ((tx || 0) & 1) * 6, oy = ((ty || 0) & 1) * 5;
    for (let y = -6 + oy; y < 40; y += 10) for (let x = -6 + ox; x < 40; x += 12) hex(x, y);
    for (let y = -1 + oy; y < 40; y += 10) for (let x = ox; x < 40; x += 12) hex(x, y);
  },
  teppiche(X, k, pal) {
    pal = pal || INNEN_STIL.heim; const t = pal.teppich;
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      if (k.z[y][x] !== 'r') continue;
      const ox = x * K2, oy = y * K2, L = x > 0 && k.z[y][x - 1] === 'r', R = x + 1 < k.w && k.z[y][x + 1] === 'r', U = y > 0 && k.z[y - 1][x] === 'r', D = y + 1 < k.h && k.z[y + 1][x] === 'r';
      X.fillStyle = t[3]; X.fillRect(ox + (L ? 0 : 2), oy + (U ? 0 : 2), 32 - (L ? 0 : 2) - (R ? 0 : 2), 32 - (U ? 0 : 2) - (D ? 0 : 2));
      X.fillStyle = t[0]; X.fillRect(ox + (L ? 0 : 4), oy + (U ? 0 : 4), 32 - (L ? 0 : 4) - (R ? 0 : 4), 32 - (U ? 0 : 4) - (D ? 0 : 4));
      X.fillStyle = t[1]; X.fillRect(ox + 8, oy + 8, 16, 16);
      X.fillStyle = t[2]; X.fillRect(ox + 12, oy + 12, 8, 8);
      if (!L || !R || !U || !D) { X.fillStyle = t[3]; for (let i = 4; i < 28; i += 4) { if (!U) X.fillRect(ox + i, oy + 3, 2, 2); if (!D) X.fillRect(ox + i, oy + 27, 2, 2); if (!L) X.fillRect(ox + 3, oy + i, 2, 2); if (!R) X.fillRect(ox + 27, oy + i, 2, 2); } }
    }
    if (k.stil === 'rast') {
      X.fillStyle = '#c45a48'; X.fillRect(3 * K2 + 10, 3 * K2 + 8, 3 * K2 - 20, 16);
      X.fillStyle = '#2e8a4a'; X.fillRect(4 * K2 + 8, 3 * K2 + 6, 16, 20);
      X.fillStyle = '#e04850'; X.fillRect(4 * K2 + 12, 3 * K2 + 10, 8, 12);
    }
  },
  wabenFeld(X, k) {
    const m = malAuf(X, 3);
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      const ch = k.z[y][x]; if (ch !== '_' && ch !== 'h') continue;
      X.save(); X.translate(x * K2, y * K2); MAL.wabeKachel(m, x, y); X.restore();
    }
    X.fillStyle = 'rgba(255, 196, 64, 0.12)'; X.fillRect(2 * K2, 5 * K2, 7 * K2, 4 * K2);
  },
  bank(m) {
    m.re(2, 12, 28, 6, '#c4a070'); m.re(2, 12, 28, 2, '#e0c090'); m.re(2, 18, 28, 8, '#8a6238');
    m.re(4, 8, 24, 5, '#d8b888'); m.re(3, 26, 4, 4, '#6e4a2a'); m.re(25, 26, 4, 4, '#6e4a2a');
  },
  nachttisch(m, stil) {
    m.re(6, 14, 20, 14, '#8a5c34'); m.re(6, 14, 20, 3, '#c4925c'); m.re(8, 20, 16, 6, '#6e4a2a');
    m.re(13, 4, 6, 10, '#f0d878'); m.re(14, 5, 4, 4, '#fff6c8'); m.re(14, 2, 4, 2, '#6e4a2a');
    if (stil === 'heim') { m.re(9, 16, 6, 4, '#f4efe0'); }
  },
  stuhl(m, stil) {
    const holz = stil === 'fischer' ? '#8a7a58' : '#8a5c34';
    m.re(8, 10, 16, 4, holz); m.re(8, 14, 16, 10, '#c4a070'); m.re(9, 6, 14, 6, holz);
    m.re(9, 24, 3, 6, '#5a3a22'); m.re(20, 24, 3, 6, '#5a3a22'); m.re(10, 16, 12, 2, '#e0c090');
  },
  spuele(m) {
    m.re(2, 10, 28, 16, '#b0b8c0'); m.re(2, 10, 28, 3, '#d8e0e8'); m.re(6, 14, 20, 8, '#6a90a8'); m.re(8, 16, 16, 4, '#8eb4c8');
    m.re(14, 6, 4, 6, '#8a8a94'); m.re(15, 4, 6, 2, '#c0c0c8'); m.px(12, 18, '#e8f6ff');
  },
  brett(m) {
    m.re(4, 4, 24, 22, '#8a6238'); m.re(6, 6, 20, 18, '#f4efe0');
    m.re(8, 9, 16, 1, '#8a6840'); m.re(8, 13, 12, 1, '#8a6840'); m.re(8, 17, 14, 1, '#c45a48');
    m.px(7, 7, '#e04850'); m.px(24, 7, '#e04850');
  },
};

const FIGUR_CACHE = {};
const FIG_PX = 24, FIG_PY = 28, FIG_W = 48, FIG_H = 56, FIG_FRAMES = 3;
function figurBild(look) {
  const key = JSON.stringify(look); if (FIGUR_CACHE[key]) return FIGUR_CACHE[key];
  const L = Object.assign({ haut: '#f0c49a', haar: '#5a3c22', hemd: '#c85040', hose: '#3a4a78', hut: null, lang: false }, look);
  const ton = (hex, f) => { const n = parseInt(hex.slice(1), 16), q = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return '#' + [q(n >> 16), q((n >> 8) & 255), q(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const blatt = document.createElement('canvas'); blatt.width = FIG_W * 12; blatt.height = FIG_H;
  const BX = blatt.getContext('2d'); BX.imageSmoothingEnabled = false;
  for (let d = 0; d < 4; d++) for (let fr = 0; fr < FIG_FRAMES; fr++) {
    const c = document.createElement('canvas'); c.width = FIG_PX; c.height = FIG_PY; const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    const px = (a, b, col) => { if (a < 0 || b < 0 || a >= FIG_PX || b >= FIG_PY) return; x.fillStyle = col; x.fillRect(a, b, 1, 1); };
    const re = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const ell = (cx, cy, rx, ry, col) => { for (let yy = Math.floor(cy - ry); yy <= Math.ceil(cy + ry); yy++) for (let xx = Math.floor(cx - rx); xx <= Math.ceil(cx + rx); xx++) { const dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) px(xx, yy, col); } };
    const haut = L.haut, haut2 = ton(haut, 0.88), haut3 = ton(haut, 0.74), wange = '#e8a090';
    const haar = L.haar, haar2 = ton(haar, 1.32), haar3 = ton(haar, 0.7);
    const hemd = L.hemd, hemd2 = ton(hemd, 1.16), hemd3 = ton(hemd, 0.72), hose = L.hose, hose2 = ton(hose, 0.76), hose3 = ton(hose, 1.12);
    const schuh = '#3a281c', schuh2 = '#5a4030', auge = '#241c28', iris = '#6d7ea8';
    const seit = d > 1, li = d === 2, vorn = d === 0, schritt = fr === 0 ? 0 : fr === 1 ? -1 : 1;
    const cx = seit ? (li ? 11.2 : 12.8) : 12;
    if (!seit) {
      const ly = 21 + (schritt < 0 ? 2 : 0), ry = 21 + (schritt > 0 ? 2 : 0);
      re(8, ly, 3, 4, hose); re(13, ry, 3, 4, hose2); px(8, ly, hose3); px(15, ry + 1, hose2);
      re(7, ly + 4, 4, 2, schuh); re(13, ry + 4, 4, 2, schuh2); px(8, ly + 4, '#d8c4a0');
      if (schritt) { re(schritt < 0 ? 13 : 8, 25, 3, 1, hose2); }
    } else {
      const hx = li ? -1 : 1, vor = 10 + schritt * hx, zur = 11 - schritt * hx;
      re(vor, 22, 3, 3, hose); re(zur, 22, 3, 3, hose2);
      re(vor + (li ? -1 : 0), 25, 4, 2, schuh); re(zur, 25, 3, 2, schuh2);
    }
    ell(cx, 18.2, 5.2, 3.4, hemd); re(Math.round(cx) - 4, 16, 8, 5, hemd);
    re(Math.round(cx) - 4, 16, 2, 5, hemd2); re(Math.round(cx) + 2, 16, 2, 5, hemd3);
    re(Math.round(cx) - 3, 20, 6, 1, hemd3);
    px(Math.round(cx) - 1, 15, haut2); px(Math.round(cx), 15, haut);
    if (vorn) { re(11, 17, 2, 3, hemd3); px(12, 17, '#f2d56a'); }
    if (L.lang) { ell(cx, 21.4, 5.6, 2.2, ton(hemd, 0.9)); re(Math.round(cx) - 5, 20, 10, 2, ton(hemd, 0.84)); }
    if (!seit) {
      const la = 16 + (schritt > 0 ? -2 : schritt < 0 ? 1 : 0), ra = 16 + (schritt < 0 ? -2 : schritt > 0 ? 1 : 0);
      re(4, la, 2, 4, hemd2); re(18, ra, 2, 4, hemd3);
      re(4, la + 4, 2, 2, haut); re(18, ra + 4, 2, 2, haut2);
      px(4, la, hemd2); px(19, ra + 3, hemd3);
    } else {
      const ax = Math.round(cx) + (li ? -1 : 0) + schritt * (li ? -1 : 1);
      re(ax, 16, 2, 4, seit && li ? hemd2 : hemd3); re(ax, 20, 2, 2, haut);
    }
    ell(cx, 9.1, 7.1, 6.3, haut);
    ell(cx, 11.4, 5.4, 3.6, haut2);
    ell(cx, 8.6, 6.4, 5.2, haut);
    px(Math.round(cx) - 4, 12, haut2); px(Math.round(cx) + 4, 12, haut3);
    px(Math.round(cx) - 1, 13, haut2); px(Math.round(cx), 13, haut3);
    if (vorn) {
      ell(cx, 6.4, 7.3, 4.6, haar); ell(cx, 5.2, 6.4, 3.4, haar2);
      re(6, 6, 3, 3, haar); re(15, 6, 3, 3, haar3); px(8, 8, haar); px(11, 8, haar2); px(14, 8, haar); px(16, 7, haar3);
      px(5, 8, haar); px(18, 8, haar3); px(7, 7, haar2); px(12, 7, haar);
      if (L.lang) { re(4, 8, 2, 8, haar); re(18, 8, 2, 8, haar3); px(5, 15, haar); px(18, 15, haar3); re(5, 14, 2, 2, haar); re(17, 14, 2, 2, haar3); }
      re(9, 9, 2, 3, auge); re(13, 9, 2, 3, auge);
      px(9, 9, '#f7f4ee'); px(13, 9, '#f7f4ee'); px(10, 10, iris); px(14, 10, iris);
      px(8, 12, wange); px(15, 12, wange);
    } else if (d === 1) {
      ell(cx, 8.2, 7.3, 6.2, haar); ell(cx, 6.2, 6.2, 3.6, haar2);
      re(6, 10, 2, 4, haar3); re(16, 10, 2, 4, haar);
      if (L.lang) { re(6, 12, 12, 4, haar); re(16, 14, 2, 3, haar3); }
    } else {
      ell(cx, 6.6, 6.8, 4.6, haar); ell(cx + (li ? -0.6 : 0.6), 5.4, 5.6, 3.2, haar2);
      re(li ? 14 : 6, 7, 3, 5, haar); re(li ? 6 : 15, 8, 2, 4, haar3);
      if (L.lang) re(li ? 15 : 6, 9, 2, 7, haar);
      const ex = li ? 8 : 13; re(ex, 9, 2, 3, auge); px(ex, 9, '#f7f4ee'); px(ex + (li ? 0 : 1), 10, iris);
      px(li ? 7 : 16, 12, wange);
    }
    if (L.hut) {
      const U = L.hut, U2 = ton(U, 1.24), U3 = ton(U, 0.68);
      ell(cx, 4.4, 6.2, 3.3, U); ell(cx, 3.2, 4.6, 2.2, U2);
      re(Math.round(cx) - 8, 6, 16, 1, U); re(Math.round(cx) - 7, 7, 14, 1, U3);
      px(Math.round(cx) - 8, 6, U3); px(Math.round(cx) + 7, 6, U3); px(Math.round(cx) - 2, 2, U2);
      if (seit) { re(li ? 3 : 14, 6, 7, 1, U); px(li ? 3 : 20, 6, U3); }
    }
    const fertig = umriss(c, L.hut ? '#3a2418' : '#2a2434');
    BX.drawImage(fertig, 0, 0, FIG_PX, FIG_PY, (d * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H);
  }
  FIGUR_CACHE[key] = blatt; return blatt;
}

const KAMPF_BG = {};
function kampfHintergrund(n) {
  const key = n ? 'n' : 't'; if (KAMPF_BG[key]) return KAMPF_BG[key];
  const m = mal(480, 232, n ? 77 : 33);
  const himmel = n ? ['#1a1f52', '#232a66', '#2e387a', '#3a4a8a', '#48609a'] : ['#8fd0f0', '#a6dcf4', '#bfe8f6', '#d6f0f0', '#e8f6e4'];
  himmel.forEach((c, i) => { m.re(0, i * 26, 480, 27, c); if (i) for (let x = 0; x < 480; x += 2) m.px(x + (i % 2), i * 26, himmel[i - 1]); });
  if (n) { for (let i = 0; i < 60; i++) m.px(m.r() * 480, m.r() * 110, i % 5 ? '#c8d0ff' : '#ffffff'); m.el(400, 34, 15, 15, '#f0f0d0'); m.el(394, 30, 12, 12, '#fffff0'); m.el(406, 38, 3, 3, '#d8d8b8'); }
  else for (const [a, b, c] of [[80, 30, 34], [300, 22, 44], [420, 52, 26], [190, 60, 22]]) { m.el(a, b + 3, c, c * 0.32, '#dcecf4'); m.el(a - c * 0.3, b, c * 0.6, c * 0.3, '#ffffff'); m.el(a + c * 0.3, b - 2, c * 0.5, c * 0.28, '#ffffff'); m.el(a, b - 4, c * 0.45, c * 0.26, '#ffffff'); }
  baueBaeume();
  m.x.globalAlpha = n ? 0.55 : 0.6; for (let i = 0; i < 12; i++) m.x.drawImage(BAUM[1][(i * 3) % 8], Math.round(i * 44 - 20 + m.r() * 10), Math.round(66 + m.r() * 8));
  m.x.globalAlpha = 1; m.re(0, 131, 480, 29, n ? '#1e4438' : '#3d8c48');      // schließt an den Himmel an, sonst schimmert dort das vorige Bild durch
  for (let i = 0; i < 13; i++) m.x.drawImage(BAUM[2][(i * 5 + 2) % 8], Math.round(i * 40 - 30 + m.r() * 12), Math.round(62 + m.r() * 10));
  if (n) { m.x.fillStyle = 'rgba(20,26,90,0.5)'; m.x.fillRect(0, 56, 480, 110); }
  const boden = n ? ['#2a5a4a', '#245044', '#30665a', '#3a7868'] : ['#4a9a50', '#3d8c46', '#5cb45a', '#86cc6c'];
  m.re(0, 158, 480, 74, boden[0]);
  for (let i = 0; i < 80; i++) m.el(m.r() * 480, 162 + m.r() * 68, 6 + m.r() * 12, 2 + m.r() * 3, boden[i % 2 ? 1 : 2]);
  for (let i = 0; i < 260; i++) { const x = m.r() * 478, y = 160 + m.r() * 70; m.re(x, y, 1, 2 + (i % 3), i % 3 ? boden[1] : boden[3]); }
  for (let i = 0; i < 14; i++) { const x = m.r() * 470, y = 166 + m.r() * 60, f = ['#ffffff', '#f8e070', '#f8a8c0'][i % 3]; m.px(x - 1, y, f); m.px(x + 1, y, f); m.px(x, y - 1, f); m.px(x, y + 1, f); m.px(x, y, '#f0a030'); }
  m.re(0, 157, 480, 1, boden[3]);
  kampfHuegel(m, n); kampfPodest(m.x, 356, 124, 92, 18, n); kampfPodest(m.x, 120, 228, 116, 24, n);
  KAMPF_BG[key] = m.c; return m.c;
}
// Anhoehe, auf der die Gegenseite steht: waechst weich aus der Wiese, damit das Podest nicht vor den Baeumen schwebt
function kampfHuegel(m, n) {
  const f = n ? ['#1e4438', '#245044', '#2a5a4a', '#30665a', '#3a7868'] : ['#3d8c46', '#449448', '#4a9a50', '#5cb45a', '#86cc6c'];
  const oben = x => { const t = Math.max(0, Math.min(1, (x - 196) / 120)), w = t * t * (3 - 2 * t); return Math.round(160 - w * 54 + Math.sin(x / 23) * 1.8 + Math.sin(x / 9) * 0.8 + Math.max(0, x - 420) * 0.12); };
  for (let x = 196; x < 480; x++) { const y0 = oben(x); for (let y = y0; y < 170; y++) { const t = (y - y0) / 40 + (((x * 3 + y * 5) % 7) / 7 - 0.5) * 0.35; if (y > 158 && (x + y) % 2) continue; m.px(x, y, t < 0.06 ? f[4] : t < 0.3 ? f[3] : t < 0.8 ? f[2] : f[1]); } }
  for (let i = 0; i < 90; i++) { const x = 200 + m.r() * 278, y0 = oben(x); m.re(x, y0 - 2 - (i % 3), 1, 4 + (i % 3), f[i % 2 ? 3 : 4]); m.re(x + 1, y0 - 1, 1, 3, f[2]); }
  for (let i = 0; i < 90; i++) { const x = 220 + m.r() * 258, y = oben(x) + 6 + m.r() * 44; m.re(x, y, 1, 2 + (i % 3), f[i % 3 ? 1 : 4]); }
}
function kampfPodest(X, cx, cy, rx, ry, n) {
  const m = malAuf(X, 9), f = n ? ['#1e4438', '#2c6050', '#3a7868', '#4a8c78'] : ['#3d8c46', '#4fa454', '#6cbc62', '#98d880'];
  for (let y = Math.floor(cy - ry - 5); y <= cy + ry + 8; y++) for (let x = Math.floor(cx - rx - 8); x <= cx + rx + 8; x++) {
    const w = Math.atan2((y - cy) / ry, (x - cx) / rx), rand = 1 + Math.sin(w * 7 + cx) * 0.035 + Math.sin(w * 17) * 0.025, korn = ((x * 7 + y * 13) % 16) / 16;
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry) / rand, s = Math.hypot((x - cx) / rx, (y - cy - 4) / ry) / rand;
    if (d < 0.8 + korn * 0.24) { const h = Math.hypot((x - cx + rx * 0.18) / rx, (y - cy + ry * 0.2) / ry) + (korn - 0.5) * 0.22; m.px(x, y, h < 0.4 ? f[3] : h < 0.78 ? f[2] : f[1]); } else if (y > cy && s < 0.86 + korn * 0.22) m.px(x, y, f[0]);
  }
  for (let i = 0; i < rx * 0.7; i++) { const a = m.r() * 6.28, q = Math.sqrt(m.r()), x = cx + Math.cos(a) * rx * q * 0.92, y = cy + Math.sin(a) * ry * q * 0.85; m.re(x, y - 2, 1, 3, i % 2 ? f[1] : f[3]); }
  for (let i = 0; i < rx * 0.9; i++) { const a = m.r() * 6.28, x = cx + Math.cos(a) * rx * 0.98, y = cy + Math.sin(a) * ry * 0.98, h = 3 + (i % 4); m.re(x, y - h, 1, h, f[i % 2 ? 1 : 2]); m.re(x + 1, y - h + 2, 1, h - 2, f[0]); }
}
