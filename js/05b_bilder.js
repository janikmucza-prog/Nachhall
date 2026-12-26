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
function mal(w, h, seed) { const c = document.createElement('canvas'); c.width = w; c.height = h; return malAuf(c.getContext('2d'), seed, c); }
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

// ---------- Baeume: Laubkugeln mit warmem Licht und kuehlem Schatten ----------
const LAUB = [
  ['#14382c', '#1f5c3a', '#2f7a46', '#4ea056', '#86cc6c'].map(farbe3),
  ['#123430', '#1a5240', '#2a7048', '#449456', '#74c46a'].map(farbe3),
  ['#2a3e22', '#3e642c', '#5a8636', '#82aa44', '#b6d05c'].map(farbe3),
  ['#5a2440', '#843456', '#b45474', '#dc84a0', '#f6c0cc'].map(farbe3),
  ['#6a3018', '#9a4a22', '#c86a2c', '#e49448', '#f4c878'].map(farbe3),
];
const RINDE = ['#24160f', '#4a2e1c', '#6a4428', '#8c6238', '#b08652'].map(farbe3);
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
  const r = mulberry(seed), s = gr || 1, w = Math.round(72 * s), h = Math.round(100 * s), mx = w / 2, P = LAUB[ton];
  const haufen = [[mx - 18 * s, 54 * s, 14 * s], [mx + 18 * s, 54 * s, 14 * s], [mx, 58 * s, 16 * s], [mx - 22 * s, 40 * s, 13 * s], [mx + 22 * s, 40 * s, 13 * s], [mx - 10 * s, 34 * s, 17 * s], [mx + 11 * s, 33 * s, 17 * s], [mx, 18 * s, 16 * s], [mx - 14 * s, 22 * s, 12 * s], [mx + 14 * s, 21 * s, 12 * s]];
  for (const q of haufen) { q[0] += (r() - 0.5) * 4 * s; q[1] += (r() - 0.5) * 3 * s; q[2] *= 0.92 + r() * 0.16; }
  const fr = []; if (r() < 0.5) for (let i = 0; i < 6; i++) fr.push([mx + (r() - 0.5) * 42 * s, (20 + r() * 36) * s]);
  const c = formBild(w, h, (x, y) => {
    const t = kronenTon(haufen, x, y);
    if (t >= 0) { for (const f of fr) { const dx = x - f[0], dy = y - f[1]; if (dx * dx + dy * dy < 4.4) return dx + dy < 0 ? (ton === 3 ? [255, 244, 200] : ton === 4 ? [255, 214, 120] : [248, 150, 84]) : (ton === 3 ? [240, 200, 120] : ton === 4 ? [232, 140, 56] : [214, 96, 52]); } return P[t]; }
    const hb = (y > h - 8 ? 6 + (y - h + 8) * 0.6 : 6) * Math.max(0.8, s); if (y > 56 * s && y < h - 2 && Math.abs(x - mx) < hb) return y < 66 * s ? RINDE[0] : stammFarbe(x, y, mx, hb);
    return null;
  });
  return umriss(c, '#0c2822');
}
function baumEtage(seed, ton, gr) {
  const r = mulberry(seed), s = gr || 1, w = Math.round(66 * s), h = Math.round(108 * s), mx = w / 2, P = LAUB[ton];
  const st = [[42 * s, 86 * s, 30 * s], [22 * s, 64 * s, 24 * s], [4 * s, 44 * s, 18 * s]];
  for (const q of st) q[2] *= 0.94 + r() * 0.12;
  const c = formBild(w, h, (x, y) => {
    for (let i = 2; i >= 0; i--) {
      const q = st[i], saum = q[1] + Math.sin(x * 0.9 + i * 2) * 2 * s + (Math.abs((x + i * 3) % 8 - 4) < 2 ? 2 : 0); if (y < q[0] || y > saum) continue;
      const f = Math.pow((y - q[0]) / (q[1] - q[0]), 0.72), hw = q[2] * (0.16 + 0.84 * f); if (Math.abs(x - mx) > hw) continue;
      const nx = (x - mx) / hw, licht = -nx * 0.7 + (0.5 - f) * 0.5; let t = licht < -0.4 ? 0 : licht < 0 ? 1 : licht < 0.42 ? 2 : 3;
      if (i < 2 && y < st[i + 1][1] + 5 * s && Math.abs(x - mx) < st[i + 1][2]) t = Math.max(0, t - 1);
      const b = blattTon(x, y + i * 3); if (b < 0) t = Math.max(0, t - 1); else if (b > 0) t = Math.min(4, t + 1);
      return P[t];
    }
    const hb = (y > h - 7 ? 5 + (y - h + 7) * 0.55 : 5) * Math.max(0.8, s); if (y > 80 * s && y < h - 2 && Math.abs(x - mx) < hb) return y < 90 * s ? RINDE[0] : stammFarbe(x, y, mx, hb);
    return null;
  });
  return umriss(c, '#0c2822');
}
function buschBild(seed, ton, beeren) {
  const r = mulberry(seed), P = LAUB[ton], haufen = [[10, 15, 8], [22, 15, 8], [16, 11, 9], [16, 17, 9]]; const fr = []; if (beeren) for (let i = 0; i < 4; i++) fr.push([6 + r() * 20, 8 + r() * 10]);
  return umriss(formBild(32, 26, (x, y) => { const t = kronenTon(haufen, x, y); if (t < 0) return null; for (const f of fr) { const dx = x - f[0], dy = y - f[1]; if (dx * dx + dy * dy < 2.4) return beeren === 2 ? [250, 240, 250] : [226, 74, 70]; } return P[t]; }), '#0c2822');
}
const BAUM = [];
function baueBaeume() {
  if (BAUM.length) return;
  for (const g of [0.68, 0.96, 1.12]) {
    const reihe = [];
    for (let v = 0; v < 4; v++) reihe.push(baumLaub(11 + v * 7, v % 2, g * (1 + (v % 3) * 0.04)));
    for (let v = 0; v < 4; v++) reihe.push(baumEtage(51 + v * 5, v % 2, g * (0.96 + (v % 3) * 0.04)));
    reihe.push(baumLaub(91, 2, g)); reihe.push(baumEtage(93, 2, g * 0.98)); reihe.push(baumLaub(97, 3, g * 0.92)); reihe.push(baumLaub(101, 4, g * 0.9));
    BAUM.push(reihe);
  }
}
function baumNr(x, y) { const g = rausch2(x, y, 5, 21), z = hashI(x, y, 5); if (z < 0.02) return 11; if (z < 0.05) return 10; if (z < 0.12) return 8 + (z < 0.08 ? 1 : 0); return (g < 0.5 ? 0 : 4) + Math.floor(hashI(x, y, 9) * 4); }
function baumDing(x, y, tiefe) {
  const b = BAUM[Math.min(2, tiefe)][baumNr(x, y)], bx = x * K2 + 16 - (b.width >> 1) + Math.round((hashI(x, y, 3) - 0.5) * 6), by = y * K2 + 31 + Math.round((hashI(x, y, 4) - 0.5) * 3);
  return { y: y * K2 + 31, x: bx, t: by - b.height, b, s: [x * K2 + 16, by - 2, 14 + Math.min(2, tiefe) * 3] };
}

// ---------- Boden: weiche Auto-Kanten, runde Pflastersteine, Ufer mit Schaum ----------
const AUSSEN_WEG = '=D', AUSSEN_BAU = 'RWZH';
const TON = {
  gras: ['#2f7a3e', '#3d8c48', '#4ea056', '#68b860', '#86cc6c'].map(farbe3),
  grasKante: farbe3('#246834'), grasLicht: farbe3('#8ad46e'), grasDunkel: farbe3('#1f5c34'),
  wald: ['#1c4e2c', '#245c34', '#2e6c3a', '#3a7c44'].map(farbe3),
  hoch: ['#246838', '#2e7a40', '#3a8c48'].map(farbe3),
  sand: ['#d8b878', '#c8a468', '#e6cc94', '#b89058'].map(farbe3),
  sandRand: farbe3('#9a7444'), sandInnen: farbe3('#c4a060'), sandKorn: farbe3('#f0dcb0'),
  stein: ['#d2c8b4', '#c4baa6', '#b6ac98', '#e0d6c4', '#cfc4ae'].map(farbe3),
  steinH: farbe3('#f2ead8'), steinD: farbe3('#8a8070'), fuge: farbe3('#6a6254'), fugeD: farbe3('#524c42'),
  wasser: ['#3e86c8', '#3274b4', '#28649e', '#4e96d4', '#1e548c'].map(farbe3),
  welle: farbe3('#9ad4f4'), schaum: farbe3('#f2faff'), wasserTief: farbe3('#245890'),
  ufer: ['#7a623c', '#9a7c4c', '#c4a46a', '#6a8a48'].map(farbe3),
};
function grasFarbe(x, y, art) {
  const n = rausch2(x, y, art === 1 ? 14 : 20, art === 1 ? 17 : 4);
  const n2 = rausch2(x + 28, y - 12, 9, 8);
  const fleck = hashI(x >> 3, y >> 3, 41);
  if (art === 1) {
    if (n < 0.32) return TON.wald[0];
    if (n > 0.74) return TON.wald[3];
    return n2 > 0.55 ? TON.wald[2] : TON.wald[1];
  }
  if (art === 2) return n < 0.4 ? TON.hoch[0] : n > 0.72 ? TON.hoch[2] : TON.hoch[1];
  if (n < 0.26) return TON.gras[0];
  if (n > 0.8 && n2 > 0.5) return TON.gras[4];
  if (n > 0.62) return TON.gras[3];
  if (fleck < 0.18) return TON.gras[1];
  return TON.gras[2];
}
function wegFarbe(x, y) {
  const n = rausch2(x, y, 16, 5), n2 = rausch2(x, y, 7, 15);
  const spur = Math.abs(((x * 0.11 + y * 0.19) % 9) - 4.5);
  if (spur < 0.7 && n2 > 0.42) return TON.sand[3];
  if (n < 0.28) return TON.sand[1];
  if (n > 0.78) return TON.sand[2];
  if (n2 < 0.16) return TON.sandInnen;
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
  if (art === 1) {
    const f = (x + ph * 3 + ((y * 3) >> 2)) % 9;
    if (f < 3) return TON.schaum;
    if (f < 5) return TON.welle;
    return TON.wasser[0];
  }
  const tief = art === 2;
  let c = tief ? TON.wasser[2] : TON.wasser[1];
  const w1 = Math.sin(x * 0.16 + y * 0.05 + ph * 0.85);
  const w2 = Math.sin(x * 0.06 - y * 0.14 + ph * 0.55);
  const w3 = rausch2(x + ph * 6, y, 11, 23);
  if (w3 < 0.28) c = tief ? TON.wasserTief : TON.wasser[2];
  else if (w3 > 0.74) c = tief ? TON.wasser[1] : TON.wasser[0];
  if (w1 > 0.78) c = tief ? TON.wasser[3] : TON.welle;
  else if (w1 < -0.82) c = tief ? TON.wasser[4] : TON.wasser[2];
  if (w2 > 0.88 && w1 > 0.15) c = TON.welle;
  if (!tief && w1 > 0.93 && ((x + y * 2 + ph) & 7) === 0) c = TON.schaum;
  return c;
}
function bodenBild(k) {
  const W = k.w * K2, H = k.h * K2, w2 = k.w + 2, at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? '#' : k.z[y][x];
  const klasse = (set) => { const f = new Float32Array(w2 * (k.h + 2)); for (let j = -1; j <= k.h; j++) for (let i = -1; i <= k.w; i++) f[(j + 1) * w2 + i + 1] = set.includes(at(i, j)) ? 1 : 0; return f; };
  const F = [klasse(AUSSEN_WEG), klasse(':w'), klasse('~B'), klasse(','), klasse('#'), klasse(AUSSEN_BAU)];
  const basis = new Uint8ClampedArray(W * H * 4), nass = [], v = new Float32Array(6);
  for (let y = 0; y < H; y++) {
    const vv = (y - 15.5) / 32, j = Math.floor(vv), b = vv - j;
    for (let x = 0; x < W; x++) {
      const u = (x - 15.5) / 32, i = Math.floor(u), a = u - i, o = (j + 1) * w2 + i + 1;
      for (let q = 0; q < 6; q++) { const f = F[q]; v[q] = (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + w2] * (1 - a) + f[o + w2 + 1] * a) * b; }
      const wob = (rausch2(x, y, 11, 3) - 0.5) * 0.12;
      let c = grasFarbe(x, y, 0);
      if (v[4] + wob > 0.5) c = grasFarbe(x, y, 1); else if (v[4] + wob > 0.4) c = TON.gras[0];
      if (v[3] + wob > 0.5) c = grasFarbe(x, y, 2); else if (v[3] + wob > 0.42) c = TON.grasKante;
      const fp = v[0] + wob * 0.75;
      if (fp > 0.5) c = fp < 0.56 ? TON.sandRand : fp < 0.62 ? TON.sandInnen : wegFarbe(x, y);
      else if (fp > 0.44) c = TON.grasKante;
      const fc = v[1] + wob * 0.28;
      if (fc > 0.5) c = fc < 0.545 ? TON.fuge : pflasterFarbe(x, y);
      else if (fc > 0.45 && fp <= 0.5) c = TON.grasKante;
      const fa = v[2] + wob * 0.9;
      if (fa > 0.48) { c = null; nass.push(y * W + x, fa < 0.58 ? 1 : fa > 0.88 ? 2 : 0); }
      else if (fa > 0.22) c = fa > 0.4 ? TON.ufer[0] : fa > 0.32 ? TON.ufer[1] : fa > 0.26 ? TON.ufer[2] : TON.ufer[3];
      if (c) { const p = (y * W + x) * 4; basis[p] = c[0]; basis[p + 1] = c[1]; basis[p + 2] = c[2]; basis[p + 3] = 255; }
    }
  }
  const bilder = [];
  for (let ph = 0; ph < (nass.length ? 3 : 1); ph++) {
    const d = new Uint8ClampedArray(basis);
    for (let q = 0; q < nass.length; q += 2) {
      const idx = nass[q], art = nass[q + 1], x = idx % W, y = (idx - x) / W, c = wasserFarbe(x, y, ph, art);
      const p = idx * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
    }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const X = cv.getContext('2d'); X.putImageData(new ImageData(d, W, H), 0, 0);
    bodenSchmuck(k, X, at); bilder.push(cv);
  }
  return bilder;
}
function halmBueschel(m, x, y, gross) {
  m.px(x, y + 1, '#7ed070'); m.px(x, y + 2, '#5aaa52'); m.px(x + 2, y, '#8adc78'); m.px(x + 2, y + 1, '#6cbc62'); m.px(x + 2, y + 2, '#4a9a50'); m.px(x + 4, y + 1, '#7ed070'); m.px(x + 4, y + 2, '#5aaa52'); m.px(x + 1, y + 3, '#2f743c'); m.px(x + 3, y + 3, '#2f743c');
  if (gross) { m.px(x + 2, y - 1, '#a4e888'); m.px(x - 1, y + 3, '#2f743c'); m.px(x + 5, y + 3, '#2f743c'); m.px(x + 1, y, '#9ae07c'); m.px(x + 3, y - 1, '#b4ec90'); }
}
function klee(m, x, y) {
  m.el(x, y, 2.4, 1.6, '#2f7a3c'); m.el(x + 3, y + 1, 2.1, 1.4, '#3d8c46'); m.el(x - 2, y + 1, 1.8, 1.2, '#348444');
  m.px(x, y - 1, '#7ccc6c'); m.px(x + 3, y, '#86d474'); m.px(x - 2, y, '#6cbc62'); m.px(x + 1, y + 2, '#1f5c34');
}
function kiesel(m, x, y) {
  m.el(x, y + 1, 2.4, 1.5, '#6a6248'); m.el(x, y, 2.1, 1.3, '#c8c0ae'); m.px(x - 1, y - 1, '#ece6d6'); m.px(x + 1, y + 1, '#8a8274');
}
function blume(m, x, y, art) { const f = [['#f27aa2', '#fbc0d2'], ['#f8d64e', '#fff4a8'], ['#ffffff', '#dfe8ff'], ['#7aa8f2', '#bcd2fa'], ['#f29a4e', '#fbd0a0']][art % 5]; m.re(x, y + 2, 1, 3, '#2a7f3c'); m.px(x + 1, y + 3, '#58b45c'); m.px(x - 1, y, f[0]); m.px(x + 1, y, f[0]); m.px(x, y - 1, f[1]); m.px(x, y + 1, f[0]); m.px(x, y, '#f0a030'); }
const HOCH_T = ['#164e2c', '#24743a', '#369448', '#62bc5c', '#a0e484'];
function hochHalm(m, x, y, v) {
  const hohe = [10, 13, 11, 14, 10][v % 5];
  for (let b = -3; b <= 3; b++) { const hh = hohe - Math.abs(b) * 2 + ((b + v) & 1), neig = b * 0.38; for (let t = 0; t < hh; t++) { const xx = x + b * 1.6 + neig * t * 0.5, yy = y - t; m.px(xx, yy, t < 2 ? HOCH_T[0] : t < hh * 0.45 ? HOCH_T[1] : t < hh - 2 ? HOCH_T[2] : t < hh - 1 ? HOCH_T[3] : HOCH_T[4]); } }
  m.px(x - 1, y - hohe * 0.5, HOCH_T[3]); m.px(x + 2, y - hohe * 0.6, HOCH_T[3]);
}
function hochFeld(m, ox, oy, seed, nurVorn) {
  const start = nurVorn ? 2 : 0;
  for (let reihe = start; reihe < 4; reihe++) for (let s = 0; s < 4; s++) {
    const z = hashI(seed + s * 5, reihe, 31), zx = hashI(seed + reihe, s, 37);
    hochHalm(m, ox + 1 + s * 8 + z * 4, oy + 7 + reihe * 7 + Math.round(zx * 3), Math.floor(z * 5 + s + reihe));
  }
}
function bodenSchmuck(k, X, at) {
  const m = malAuf(X, 5);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], ox = x * K2, oy = y * K2, hz = (s) => hashI(x, y, s);
    if ('.*SlnuqxjFTE^YMA'.includes(ch) || ch === '.') {
      const n = ch === '.' ? 11 : 6;
      for (let i = 0; i < n; i++) { const a = hz(40 + i), b = hz(50 + i); if (a < 0.92) halmBueschel(m, ox + 1 + Math.floor(a * 29), oy + 1 + Math.floor(b * 28), b > 0.62); }
      if (ch === '.' && hz(88) < 0.55) klee(m, ox + 6 + hz(89) * 18, oy + 8 + hz(87) * 16);
      if (ch === '.' && hz(86) < 0.34) klee(m, ox + 4 + hz(85) * 22, oy + 5 + hz(84) * 20);
      if (ch === '*') for (let i = 0; i < 14; i++) blume(m, ox + 2 + Math.floor(hz(60 + i) * 28), oy + 2 + Math.floor(hz(70 + i) * 26), Math.floor(hz(80) * 3) + i);
      else if (ch === '.' && hz(90) < 0.34) blume(m, ox + 6 + Math.floor(hz(91) * 20), oy + 6 + Math.floor(hz(92) * 18), Math.floor(hz(93) * 5));
      else if (hz(90) < 0.28) kiesel(m, ox + 8 + hz(94) * 14, oy + 10 + hz(95) * 12);
      else if (ch === '.' && hz(90) < 0.42) { const a = ox + 8 + hz(96) * 12, b = oy + 12 + hz(97) * 10; for (const [dx, dy, g] of [[0, 0, 3], [6, 2, 2]]) { m.re(a + dx - 1, b + dy, 2, 2 + g, '#f2e6cc'); m.px(a + dx, b + dy + 1, '#c8b890'); m.el(a + dx, b + dy, g + 1, g * 0.7 + 0.6, '#cc523e'); m.px(a + dx - 1, b + dy - 1, '#fff0e0'); m.px(a + dx + 1, b + dy, '#fff0e0'); } }
    } else if (ch === '=') {
      for (let i = 0; i < 4; i++) if (hz(20 + i) < 0.62) kiesel(m, ox + 5 + hz(22 + i) * 22, oy + 5 + hz(24 + i) * 22);
      if (hz(26) < 0.55) m.re(ox + 4 + hz(27) * 18, oy + 4 + hz(28) * 24, 4, 1, '#ead4a4');
      if (hz(29) < 0.4) m.re(ox + 6 + hz(30) * 16, oy + 8 + hz(31) * 16, 5, 1, '#b89058');
      const nach = (dx, dy) => { const c = at(x + dx, y + dy); return c === '.' || c === '*' || c === ',' || c === 'u'; };
      if (nach(0, -1)) for (let i = 0; i < 3; i++) halmBueschel(m, ox + 3 + i * 9, oy + 1, i === 1);
      if (nach(0, 1)) for (let i = 0; i < 3; i++) halmBueschel(m, ox + 2 + i * 9, oy + 26, false);
      if (nach(-1, 0)) halmBueschel(m, ox + 1, oy + 12, true);
      if (nach(1, 0)) halmBueschel(m, ox + 26, oy + 14, false);
    } else if (ch === ':') {
      if (hz(33) < 0.22) kiesel(m, ox + 10 + hz(34) * 12, oy + 12 + hz(35) * 10);
    } else if (ch === '~') {
      if (at(x, y - 1) !== '~' && at(x, y - 1) !== 'B') for (let i = 0; i < 4; i++) m.px(ox + 4 + i * 7, oy + 2 + (i & 1), '#e8f6ff');
    }
  }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], ox = x * K2, oy = y * K2;
    if (ch === ',') { m.x.fillStyle = 'rgba(16,62,32,0.12)'; m.x.fillRect(ox + 1, oy + 2, 30, 28); hochFeld(m, ox, oy, (x * 131 + y * 17) % 16, false); }
    else if (ch === 'B') {
      m.re(ox + 1, oy, 30, 32, '#6a4424');
      for (let q = 0; q < 32; q += 7) { m.re(ox + 3, oy + q, 26, 6, (q / 7) % 2 ? '#c09058' : '#b08250'); m.re(ox + 3, oy + q, 26, 1, '#e0b878'); m.re(ox + 3, oy + q + 6, 26, 1, '#5a3a1e'); m.px(ox + 6, oy + q + 3, '#5a3a1e'); m.px(ox + 25, oy + q + 3, '#5a3a1e'); }
      for (const a of [0, 28]) { m.re(ox + a, oy, 4, 32, '#5a3a1e'); m.re(ox + a + 1, oy, 1, 32, '#b08652'); for (let q = 1; q < 32; q += 9) { m.re(ox + a - 1, oy + q, 6, 6, '#3e2814'); m.re(ox + a, oy + q, 4, 2, '#d0a060'); m.re(ox + a, oy + q + 4, 4, 1, '#8a6238'); } }
    } else if (ch === 'L') {
      m.re(ox, oy + 8, 32, 18, '#6e5234'); for (let q = 11; q < 26; q += 4) { m.re(ox, oy + q, 32, 1, '#4e3a22'); m.re(ox, oy + q + 1, 32, 1, '#8e6c42'); m.px(ox + ((q * 3) % 28), oy + q + 2, '#a88858'); }
      for (let i = 0; i < 32; i++) m.re(ox + i, oy + 6 + ((i * 5 + x) % 3), 1, 4, i % 4 ? '#4ea056' : '#86cc6c');
      m.re(ox, oy + 26, 32, 4, '#245c34'); for (let i = 3; i < 32; i += 8) { m.el(ox + i, oy + 18, 2.6, 1.8, '#9a988e'); m.px(ox + i - 1, oy + 17, '#d4d0c4'); }
    }
  }
}

// ---------- Haeuser ----------
const DACH = {
  stroh: ['#6e501c', '#9a7430', '#c49a46', '#e8c878'], blatt: ['#1e5434', '#327844', '#4e9a50', '#7cc468'],
  rot: ['#74281c', '#a43c2a', '#c85a3c', '#e8906c'], blau: ['#243868', '#3a568e', '#5478b0', '#8aa8d4'], moos: ['#244838', '#36664a', '#4e845c', '#78b07c'],
};
const HOLZ = ['#3e2616', '#6e4a2a', '#9a6c40', '#c4925c'];
function dachMalen(m, x0, x1, yF, yT, ein, P, art) {
  const reihen = Math.ceil((yT - yF) / 6), w = x1 - x0, br = art === 'blatt' ? 11 : 9;
  for (let r = reihen - 1; r >= 0; r--) {
    const y = yF + r * 6, f = Math.min(1, (y + 7 - yF) / (yT - yF)), xa = x0 + Math.round(ein * (1 - f)), xb = x1 - Math.round(ein * (1 - f));
    for (let x = xa - ((r & 1) ? br / 2 : 0); x < xb; x += br) {
      const l = Math.max(xa, x), rr = Math.min(xb, x + br); if (rr - l < 2) continue;
      const hz = hashI(x, r, 77), rel = ((l + rr) / 2 - x0) / w, ton = rel < 0.26 ? 2 : rel > 0.76 ? 0 : 1, t2 = Math.min(3, ton + (hz > 0.72 ? 1 : 0));
      m.re(l, y, rr - l, 8, P[t2]); m.re(l, y + 1, rr - l, 1, P[Math.min(3, t2 + 1)]); m.re(l, y + 7, rr - l, 1, P[0]); m.re(rr - 1, y + 2, 1, 5, P[Math.max(0, t2 - 1)]);
      if (art === 'stroh') for (let i = l + 1; i < rr - 1; i += 2) if (hashI(i, r, 5) < 0.5) m.re(i, y + 2, 1, 4, P[Math.max(0, t2 - 1)]);
      if (art === 'blatt' && rr - l > 8) m.re((l + rr) >> 1, y + 2, 1, 5, P[Math.max(0, t2 - 1)]);
    }
  }
}
function fensterMalen(m, fx, fy, art, liste) {
  m.re(fx, fy, 18, 17, HOLZ[0]); m.re(fx + 2, fy + 2, 14, 13, '#6ab4dc'); m.re(fx + 2, fy + 2, 14, 4, '#a4d8f0');
  for (let i = 0; i < 5; i++) m.px(fx + 3 + i, fy + 9 - i, '#e8f8ff'); for (let i = 0; i < 3; i++) m.px(fx + 10 + i, fy + 12 - i, '#c4ecfa');
  m.re(fx + 8, fy + 2, 2, 13, HOLZ[0]); m.re(fx + 2, fy + 8, 14, 1, HOLZ[0]);
  m.re(fx - 2, fy + 17, 22, 3, HOLZ[2]); m.re(fx - 2, fy + 17, 22, 1, HOLZ[3]); m.re(fx - 2, fy + 19, 22, 1, HOLZ[0]);
  if (art === 'heim') { m.re(fx - 1, fy + 14, 20, 3, '#2a7f3c'); for (let i = 0; i < 6; i++) { m.px(fx + i * 3 + (i & 1), fy + 13, ['#f27aa2', '#f8d64e', '#ffffff'][i % 3]); m.px(fx + 1 + i * 3, fy + 14, '#58b45c'); } }
  if (art === 'rast') { for (const a of [fx - 5, fx + 18]) { m.re(a, fy, 5, 17, '#36664a'); m.re(a, fy, 5, 1, '#78b07c'); for (let q = 3; q < 16; q += 3) m.re(a + 1, fy + q, 3, 1, '#244838'); } }
  if (art === 'kram') { for (let i = -4; i < 22; i++) { const rot = Math.floor((i + 4) / 4) % 2 === 0; m.re(fx + i, fy - 7, 1, 6 + ((i + 4) % 4 === 1 || (i + 4) % 4 === 2 ? 1 : 0), rot ? '#cc523e' : '#f6eede'); } m.re(fx - 4, fy - 8, 26, 1, '#8a3428'); }
  liste.push([fx + 2, fy + 2, 14, 13]);
}
const HAUS_CACHE = {};
function hausBild(art, bw, bh, tuer, seed) {
  const key = [art, bw, bh, tuer, seed].join(); if (HAUS_CACHE[key]) return HAUS_CACHE[key];
  const w = bw * 32 + 24, wh = bh >= 3 ? 52 : 40, h = bh * 32 + (bh >= 3 ? 44 : 38), m = mal(w, h, seed + 3), wu = h - 3, wo = wu - wh, fenster = [], licht = [], tx0 = 12 + tuer * 32 + 5;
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
    const P = DACH.moos; m.re(12, wo - 10, w - 24, wh + 10, '#8a9682');
    for (let y = wo - 10; y < wu; y += 10) for (let x = 12 - (((y - wo) / 10) & 1) * 9; x < w - 12; x += 18) { const l = Math.max(12, x), rr = Math.min(w - 12, x + 17), hz = hashI(x, y, seed); m.re(l, y, rr - l, 9, hz < 0.3 ? '#96a28e' : hz < 0.7 ? '#a6b29c' : '#b4c0aa'); m.re(l, y, rr - l, 1, '#c8d4be'); m.re(l, y + 9, rr - l + 1, 1, '#5e6a58'); m.re(rr, y, 1, 9, '#5e6a58'); if (hz > 0.8) { m.re(l + 2, y + 5, 5, 3, '#4e9a50'); m.px(l + 3, y + 4, '#7cc468'); } }
    m.re(12, wo - 10, w - 24, 8, '#5e6a58');
    for (const a of [tx0 - 16, tx0 + 28]) { m.re(a, wo - 4, 10, wh + 4, '#c8d4be'); m.re(a, wo - 4, 3, wh + 4, '#e4eedc'); m.re(a + 8, wo - 4, 2, wh + 4, '#8a9682'); m.re(a - 2, wo - 6, 14, 4, '#e4eedc'); m.re(a - 2, wu - 4, 14, 4, '#a6b29c'); for (let q = wo + 4; q < wu - 6; q += 9) m.re(a + 3, q, 5, 1, '#a6b29c'); }
    m.re(tx0 - 3, wu - 42, 28, 42, '#3a2a1c'); m.el(tx0 + 11, wu - 42, 14, 9, '#3a2a1c'); m.re(tx0, wu - 40, 22, 40, '#6e4a2a'); m.el(tx0 + 11, wu - 40, 11, 7, '#6e4a2a');
    for (let x = tx0; x < tx0 + 22; x += 4) m.re(x, wu - 44, 1, 44, '#4e3220'); m.re(tx0 + 10, wu - 47, 2, 47, '#2a1c14'); m.re(tx0, wu - 26, 22, 2, '#c8a040'); m.re(tx0, wu - 10, 22, 2, '#c8a040'); m.re(tx0 + 7, wu - 20, 2, 4, '#f0d060'); m.re(tx0 + 13, wu - 20, 2, 4, '#f0d060');
    m.el(tx0 + 11, wo - 2, 7, 6, '#c8a040'); m.el(tx0 + 11, wo - 2, 5, 4, '#f0d880'); m.el(tx0 + 9, wo - 3, 2, 3, '#4e9a50'); m.el(tx0 + 13, wo - 3, 2, 3, '#327844'); m.px(tx0 + 11, wo - 5, '#fff6c8');
    for (let i = 0; i < bw; i++) { if (Math.abs(i - tuer) < 2) continue; const fx = 12 + i * 32 + 10, fy = wo + 6; m.re(fx, fy + 4, 12, 26, '#3a2a1c'); m.el(fx + 6, fy + 5, 6, 5, '#3a2a1c'); m.re(fx + 2, fy + 5, 8, 23, '#e8b84a'); m.el(fx + 6, fy + 6, 4, 4, '#f8dc80'); m.re(fx + 5, fy + 2, 2, 27, '#3a2a1c'); m.re(fx + 2, fy + 16, 8, 1, '#3a2a1c'); m.re(fx - 2, fy + 30, 16, 3, '#c8d4be'); fenster.push([fx + 2, fy + 5, 8, 23]); }
    for (const a of [tx0 - 34, tx0 + 46]) if (a > 12 && a < w - 24) { m.re(a, wo - 6, 12, 2, HOLZ[1]); m.re(a + 1, wo - 4, 10, 30, '#e0a030'); m.re(a + 1, wo - 4, 3, 30, '#f0c050'); m.re(a + 9, wo - 4, 2, 30, '#b87c20'); m.re(a + 1, wo + 26, 5, 4, '#e0a030'); m.re(a + 6, wo + 24, 5, 3, '#b87c20'); m.el(a + 6, wo + 10, 3, 4, '#30281c'); m.px(a + 6, wo + 8, '#f0c050'); }
    dachMalen(m, 1, w - 1, 8, wo - 4, 24, P, 'blatt');
    m.re(22, 3, w - 44, 7, '#c8a040'); m.re(22, 3, w - 44, 2, '#f0d880'); m.re(22, 9, w - 44, 1, '#8a6820'); for (let x = 26; x < w - 26; x += 12) m.re(x, 0, 4, 3, '#f0d880');
    m.re(1, wo - 3, w - 2, 4, P[0]); m.re(1, wo + 1, w - 2, 2, '#1a3a28');
    for (let x = 6; x < w - 6; x += 7) { const l = 3 + Math.floor(hashI(x, 9, seed) * 8); m.re(x, wo, 1, l, '#327844'); m.px(x + 1, wo + l - 2, '#7cc468'); m.px(x - 1, wo + (l >> 1), '#4e9a50'); }
    m.re(tx0 - 6, wu, 34, 3, '#c8d4be'); m.re(tx0 - 6, wu, 34, 1, '#e4eedc');
  } else {
    const stil = art === 'rast' ? ['rot', ['#f0e8d6', '#d2c6ae', '#fffaf0', '#b0a488']] : art === 'kram' ? ['blau', ['#e8dcc0', '#c8ba9a', '#f6eed8', '#a69876']] : [['stroh', 'blatt', 'rot'][seed % 3], ['#e0c694', '#c4a674', '#eedaae', '#a48454']];
    const P = DACH[stil[0]], Wd = stil[1];
    m.re(14, wo, w - 28, wh, Wd[0]);
    for (let x = 14; x < w - 14; x += 6) { m.re(x, wo, 1, wh - 5, Wd[1]); if (hashI(x, 1, seed) < 0.3) m.re(x + 2, wo + 12 + hashI(x, 2, seed) * (wh - 22), 2, 1, Wd[1]); if (hashI(x, 4, seed) < 0.25) m.re(x + 3, wo + 9, 1, wh - 16, Wd[2]); }
    m.re(14, wo, w - 28, 8, Wd[3]); m.re(14, wo + 8, w - 28, 1, Wd[1]);
    if (bh >= 3) { m.re(14, wo + 9, w - 28, 3, HOLZ[1]); m.re(14, wo + 9, w - 28, 1, HOLZ[2]); }
    for (const x of [14, w - 18]) { m.re(x, wo, 4, wh, HOLZ[1]); m.re(x, wo, 1, wh, HOLZ[2]); m.re(x + 3, wo, 1, wh, HOLZ[0]); }
    m.re(13, wu - 5, w - 26, 5, '#868278'); for (let x = 13; x < w - 13; x += 9) { m.re(x, wu - 5, 8, 4, hashI(x, 3, seed) < 0.5 ? '#a4a094' : '#b6b2a6'); m.re(x, wu - 5, 8, 1, '#d4d0c4'); } m.re(13, wu - 1, w - 26, 1, '#666258');
    m.re(tx0, wu - 30, 22, 30, HOLZ[0]); m.re(tx0 + 2, wu - 28, 18, 28, '#865632'); for (let x = tx0 + 2; x < tx0 + 20; x += 5) { m.re(x, wu - 28, 1, 28, '#6a4024'); m.re(x + 1, wu - 28, 1, 28, '#a87044'); }
    m.re(tx0 + 2, wu - 28, 18, 2, '#a87044'); m.re(tx0 + 2, wu - 13, 18, 2, '#5a361c'); m.re(tx0 + 16, wu - 11, 2, 3, '#f0d060'); m.px(tx0 + 16, wu - 11, '#fff4b0');
    m.re(tx0 + 5, wu - 25, 12, 8, '#3e2a1a'); m.re(tx0 + 6, wu - 24, 10, 6, '#6ab4dc'); m.re(tx0 + 6, wu - 24, 4, 1, '#e8f8ff'); m.re(tx0 + 10, wu - 24, 2, 6, '#3e2a1a'); fenster.push([tx0 + 6, wu - 24, 10, 6]);
    m.re(tx0 - 3, wu, 28, 3, '#b6b2a6'); m.re(tx0 - 3, wu, 28, 1, '#dcd8cc');
    const fy = wo + (bh >= 3 ? 19 : 12);
    for (let i = 0; i < bw; i++) {
      if (i === tuer) continue; const nah = Math.abs(i - tuer) === 1, fx = 12 + i * 32 + 7;
      if (nah && bw >= 5 && art === 'heim') { if (i < tuer) { m.el(fx + 9, wu - 4, 6, 4, '#a85038'); m.re(fx + 3, wu - 9, 12, 5, '#c8684a'); m.re(fx + 3, wu - 9, 12, 1, '#e08a6a'); m.el(fx + 9, wu - 14, 7, 6, '#2a7f3c'); m.el(fx + 7, wu - 16, 4, 4, '#4e9a50'); m.px(fx + 5, wu - 18, '#7cc468'); m.px(fx + 12, wu - 17, '#f27aa2'); m.px(fx + 8, wu - 20, '#f8d64e'); } else { m.re(fx + 4, wu - 17, 12, 15, HOLZ[1]); m.re(fx + 4, wu - 17, 3, 15, HOLZ[2]); m.re(fx + 14, wu - 17, 2, 15, HOLZ[0]); m.re(fx + 3, wu - 14, 14, 2, '#5a5a62'); m.re(fx + 3, wu - 6, 14, 2, '#5a5a62'); m.el(fx + 10, wu - 17, 6, 2, HOLZ[3]); } continue; }
      if (nah && art !== 'heim' && i > tuer) {
        const sx = fx + 1, sy = wo + 10; m.re(sx + 2, sy - 2, 14, 2, HOLZ[0]); m.re(sx + 4, sy, 1, 4, '#5a5a62'); m.re(sx + 13, sy, 1, 4, '#5a5a62'); m.re(sx, sy + 4, 18, 15, HOLZ[0]); m.re(sx + 1, sy + 5, 16, 13, '#f0dcb0'); m.re(sx + 1, sy + 5, 16, 1, '#fff4d8');
        if (art === 'rast') { m.re(sx + 3, sy + 12, 12, 4, '#5478b0'); m.re(sx + 3, sy + 10, 5, 3, '#ffffff'); m.re(sx + 3, sy + 15, 12, 1, '#243868'); m.px(sx + 12, sy + 8, '#cc523e'); m.px(sx + 13, sy + 7, '#cc523e'); m.px(sx + 14, sy + 8, '#cc523e'); m.px(sx + 13, sy + 9, '#cc523e'); }
        else { m.el(sx + 9, sy + 13, 5, 4, '#9a6c40'); m.re(sx + 7, sy + 8, 4, 2, '#6e4a2a'); m.el(sx + 9, sy + 13, 2, 2, '#f0d060'); m.px(sx + 8, sy + 12, '#fff4b0'); }
        continue;
      }
      fensterMalen(m, fx, fy, art, fenster);
    }
    dachMalen(m, 0, w, 7, wo + 5, 18, P, stil[0]);
    m.re(16, 2, w - 32, 7, HOLZ[1]); m.re(16, 2, w - 32, 2, HOLZ[3]); m.re(16, 8, w - 32, 1, HOLZ[0]); for (let x = 20; x < w - 20; x += 14) m.re(x, 4, 2, 4, HOLZ[0]);
    m.re(0, wo + 5, w, 3, P[0]); m.re(2, wo + 8, w - 4, 2, '#2a1c14');
    if (art !== 'kram') { const cx = w - 48; m.re(cx, 0, 13, 20, '#744838'); for (let y = 3; y < 20; y += 4) { m.re(cx, y, 13, 3, '#9a624c'); m.re(cx + (y % 8 ? 4 : 8), y, 1, 3, '#744838'); m.re(cx, y, 13, 1, '#b47860'); } m.re(cx + 10, 3, 3, 17, '#744838'); m.re(cx - 2, 0, 17, 3, '#b8aca0'); m.re(cx - 2, 0, 17, 1, '#d8d0c4'); }
    if (seed % 3 === 0) for (let x = 8; x < w - 8; x += 9) if (hashI(x, 8, seed) < 0.55) { const l = 4 + Math.floor(hashI(x, 9, seed) * 9); m.re(x, wo + 7, 1, l, '#327844'); m.px(x + 1, wo + 7 + l - 2, '#7cc468'); m.px(x - 1, wo + 7 + (l >> 1), '#4e9a50'); }
    if (stil[0] === 'stroh' || seed % 2) for (let i = 0; i < 4; i++) { const a = 14 + hashI(i, 3, seed) * (w - 30), b = 16 + hashI(i, 4, seed) * (wo - 26); m.el(a, b, 4, 2, '#4e9a50'); m.px(a - 1, b - 1, '#7cc468'); }
    licht.push([tx0 + 11, wu - 20]);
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
const BUSCH = []; function busch(x, y) { if (!BUSCH.length) for (let i = 0; i < 4; i++) BUSCH.push(buschBild(21 + i * 3, i % 2, i === 1 ? 1 : i === 3 ? 2 : 0)); return BUSCH[Math.floor(hashI(x, y, 6) * 4)]; }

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
    if (ch === '#') { let tiefe = 0; while (tiefe < 2 && at(x, y - 1 - tiefe) === '#') tiefe++; d.push(baumDing(x, y, tiefe)); }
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
  const gesehen = new Set();
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (!'RWDZH'.includes(k.z[y][x]) || gesehen.has(y * k.w + x)) continue;
    let x0 = x, x1 = x, y0 = y, y1 = y, tx = -1, ty = -1; const offen = [[x, y]]; gesehen.add(y * k.w + x);
    while (offen.length) { const [a, b] = offen.pop(); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); if (k.z[b][a] === 'D') { tx = a; ty = b; } for (const [da, db] of N4) { const c = a + da, e = b + db; if (c >= 0 && e >= 0 && c < k.w && e < k.h && 'RWDZH'.includes(k.z[e][c]) && !gesehen.has(e * k.w + c)) { gesehen.add(e * k.w + c); offen.push([c, e]); } } }
    const tor = (k.tore || []).find(t => t[0] === tx && t[1] === ty), ziel = tor ? tor[2] : '', art = ziel.startsWith('rasthaus') ? 'rast' : ziel.startsWith('kraemer') ? 'kram' : ziel.startsWith('zelt') ? 'zelt' : ziel.startsWith('halle') ? 'halle' : 'heim';
    const hb = hausBild(art, x1 - x0 + 1, y1 - y0 + 1, tx < 0 ? (x1 - x0) >> 1 : tx - x0, (x0 * 7 + y0 * 13) % 12);
    d.push({ y: y1 * K2 - 1, x: x0 * K2 - 12, t: (y1 + 1) * K2 - hb.c.height, b: hb.c, fenster: hb.fenster, licht: hb.licht.map(l => [x0 * K2 - 12 + l[0], (y1 + 1) * K2 - hb.c.height + l[1], 0]), s: [(x0 + x1 + 1) * 16, (y1 + 1) * K2 + 2, (x1 - x0 + 1) * 16 + 10, 9] });
  }
  if (alt) { k.teile = { boden: alt.boden, dinge: d }; return k.teile; }
  const boden = bodenBild(k);
  for (const c of boden) { const X = c.getContext('2d'); X.fillStyle = 'rgba(10,36,28,0.34)'; for (const o of d) if (o.s) { const rx = o.s[2], ry = o.s[3] || Math.max(3, Math.round(rx * 0.36)); for (let j = -ry; j < ry; j++) { const q = (j + 0.5) / ry, hw = Math.round(Math.sqrt(1 - q * q) * rx); X.fillRect(o.s[0] - hw, o.s[1] + j, hw * 2, 1); } } }
  k.teile = { boden, dinge: d }; return k.teile;
}
function zeichneKarte(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  baueBaeume(); const kt = kartenTeile(k), sicht = [];
  if (!k.innen) { X.fillStyle = '#245c34'; X.fillRect(0, 0, vw, vh); }
  X.drawImage(kt.boden[kt.boden.length > 1 ? (nr >> 4) % kt.boden.length : 0], -kx, -ky);
  if (!k.innen) for (let y = Math.floor(ky / K2) - 1; y <= Math.floor((ky + vh) / K2) + 3; y++) for (let x = Math.floor(kx / K2) - 1; x <= Math.floor((kx + vw) / K2) + 1; x++) if (y < 0 || x < 0 || y >= k.h || x >= k.w) { const at = (a, b) => (b < 0 || a < 0 || b >= k.h || a >= k.w) ? '#' : k.z[b][a]; let tiefe = 0; while (tiefe < 2 && at(x, y - 1 - tiefe) === '#') tiefe++; sicht.push(baumDing(x, y, tiefe)); }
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
function innenBild(k) {
  const c = document.createElement('canvas'); c.width = k.w * K2; c.height = k.h * K2; const X = c.getContext('2d'), at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? '|' : k.z[y][x];
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const ch = k.z[y][x], hash = (x * 73856093 ^ y * 19349663 ^ k.w * 83492791) >>> 0, m = malAuf(X, hash + 1);
    X.save(); X.translate(x * K2, y * K2); X.beginPath(); X.rect(0, 0, K2, K2); X.clip();
    if (ch === '|') MAL.wandInnen(m, at(x, y + 1) !== '|'); else MAL.boden(m);
    switch (ch) { case 'K': MAL.ranken(m); break; case 'T': MAL.beutel(m); break; case 'E': X.drawImage(zubehoer('brief'), 4, 6); break; case 'P': MAL.pflanze(m, false); break; case 'Q': MAL.pflanze(m, true); break; case 'c': MAL.tresen(m); break; case 'k': MAL.regal(m); break; case 'b': MAL.bett(m); break; case 'm': MAL.matte(m); break; case 'o': MAL.korb(m); break; }
    X.restore();
  }
  for (let y = 1; y < k.h; y++) for (let x = 0; x < k.w; x++) { const o = k.z[y - 1][x], ch = k.z[y][x]; if ((o === '|' && ch !== '|') || (o === 'c' && ch === '_')) { X.fillStyle = 'rgba(20,24,40,0.22)'; X.fillRect(x * K2, y * K2, K2, 5); X.fillStyle = 'rgba(20,24,40,0.12)'; X.fillRect(x * K2, y * K2 + 5, K2, 4); } }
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
  boden(m) {
    m.re(0, 0, 32, 32, '#c8a070');
    for (let y = 0; y < 32; y += 8) { m.re(0, y + 7, 32, 1, '#8e7048'); m.re(0, y, 32, 1, '#e0c494'); const v = ((y / 8) % 2) * 16 + 6; m.re(v, y, 1, 7, '#8e7048'); m.re((v + 16) % 32, y, 1, 7, '#8e7048'); for (let i = 0; i < 3; i++) m.re(m.r() * 26, y + 2 + m.r() * 4, 4 + m.r() * 5, 1, '#b89060'); if (m.r() < 0.4) m.el(4 + m.r() * 24, y + 4, 1.6, 1, '#a07c50'); m.px(v + 2, y + 3, '#745838'); }
  },
  wandInnen(m, front) {
    if (!front) { m.re(0, 0, 32, 32, '#241c16'); m.re(0, 30, 32, 2, '#463628'); for (let xx = 4; xx < 32; xx += 12) m.re(xx, 0, 2, 30, '#30241c'); return; }
    m.re(0, 0, 32, 32, '#9a7852'); for (let xx = 0; xx < 32; xx += 6) { m.re(xx, 4, 1, 22, '#7a5c3e'); m.re(xx + 1, 4, 1, 22, '#b89064'); } for (let y = 8; y < 26; y += 6) m.re(0, y, 32, 1, '#846444');
    m.re(0, 0, 32, 4, '#5a422c'); m.re(0, 3, 32, 1, '#c8a474'); m.re(0, 26, 32, 6, '#563e26'); m.re(0, 26, 32, 1, '#7a5c3e'); m.re(0, 31, 32, 1, '#2c2018');
  },
  tresen(m) { m.re(0, 4, 32, 10, '#dcb480'); m.re(0, 4, 32, 2, '#f0d0a0'); m.re(0, 13, 32, 1, '#a07848'); m.re(0, 14, 32, 14, '#9a6c40'); for (let xx = 2; xx < 32; xx += 10) { m.re(xx, 16, 8, 10, '#b08050'); m.re(xx, 16, 8, 1, '#c89868'); m.re(xx, 25, 8, 1, '#6e4a2a'); } m.re(0, 28, 32, 2, '#5e4024'); m.rausch(8, ['#caa070', '#e8c898'], 0, 6, 32, 6); },
  regal(m) {
    m.re(1, 0, 30, 30, '#6e4a2a'); m.re(2, 1, 28, 28, '#3a2616'); const farb = ['#e86a8a', '#6db4e8', '#f0d048', '#6cc45f', '#e8dcc0', '#c86a4a', '#9a7ad0'];
    for (let reihe = 0; reihe < 3; reihe++) { const y = 2 + reihe * 9; m.re(2, y + 8, 28, 1, '#8e6444'); let xx = 3; while (xx < 28) { const w = 2 + Math.floor(m.r() * 2), h = 5 + Math.floor(m.r() * 3), f = farb[Math.floor(m.r() * 7)]; if (m.r() < 0.15) { m.el(xx + 2, y + 5, 2.5, 3, '#b8e0f0'); m.re(xx + 1, y + 1, 3, 1, '#8a6a48'); xx += 6; continue; } m.re(xx, y + 8 - h, w, h, f); m.re(xx, y + 8 - h, 1, h, 'rgba(255,255,255,0.3)'); m.px(xx + w - 1, y + 9 - h, 'rgba(0,0,0,0.25)'); xx += w + 1; } }
    m.re(1, 0, 30, 1, '#9a744c'); m.re(1, 29, 30, 2, '#4a3220');
  },
  bett(m) { m.re(2, 2, 28, 28, '#6e4a2a'); m.re(3, 3, 26, 26, '#5a8ac8'); for (let y = 12; y < 28; y += 5) { m.re(3, y, 26, 2, '#7aa6dc'); m.re(3, y + 2, 26, 1, '#4470aa'); } m.re(5, 4, 22, 7, '#f6f0e0'); m.re(5, 4, 22, 1, '#ffffff'); m.re(5, 10, 22, 1, '#c8c0a8'); m.re(3, 27, 26, 2, '#3a5e94'); m.re(2, 2, 28, 1, '#9a744c'); },
  matte(m) { m.re(3, 6, 26, 22, '#b04a34'); m.re(5, 8, 22, 18, '#d06a4c'); m.re(8, 11, 16, 12, '#e89070'); for (let i = 0; i < 4; i++) { m.re(10 + i * 4, 14, 2, 2, '#b04a34'); m.re(10 + i * 4, 18, 2, 2, '#f8d850'); } for (let xx = 4; xx < 29; xx += 3) { m.re(xx, 4, 1, 2, '#f0d8a0'); m.re(xx, 28, 1, 2, '#f0d8a0'); } },
  korb(m) { m.el(16, 22, 13, 8, '#6e4a2a'); m.el(16, 21, 12, 7, '#a8784a'); for (let y = 16; y < 28; y += 2) for (let xx = 5 + (y % 4 ? 0 : 2); xx < 28; xx += 4) m.re(xx, y, 2, 1, '#cfa070'); m.el(16, 15, 12, 5, '#c89868'); m.el(16, 15, 10, 3.5, '#3a2616'); m.el(14, 14, 5, 1.5, '#5a3e26'); m.re(4, 14, 24, 1, '#e0b888'); },
};

const FIGUR_CACHE = {};
const FIG_W = 32, FIG_H = 48, FIG_FRAMES = 3;
function figurBild(look) {
  const key = JSON.stringify(look); if (FIGUR_CACHE[key]) return FIGUR_CACHE[key];
  const L = Object.assign({ haut: '#f0c49a', haar: '#5a3c22', hemd: '#c85040', hose: '#3a4a78', hut: null, lang: false }, look);
  const ton = (hex, f) => { const n = parseInt(hex.slice(1), 16), q = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return '#' + [q(n >> 16), q((n >> 8) & 255), q(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const blatt = document.createElement('canvas'); blatt.width = FIG_W * 12; blatt.height = FIG_H;
  const BX = blatt.getContext('2d'); BX.imageSmoothingEnabled = false;
  for (let d = 0; d < 4; d++) for (let fr = 0; fr < FIG_FRAMES; fr++) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 24; const x = c.getContext('2d');
    const px = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 1, 1); };
    const re = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const haut = L.haut, haut2 = ton(haut, 0.86), haar = L.haar, haar2 = ton(haar, 1.28), haar3 = ton(haar, 0.72);
    const hemd = L.hemd, hemd2 = ton(hemd, 1.18), hemd3 = ton(hemd, 0.74), hose = L.hose, hose2 = ton(hose, 0.78);
    const schuh = '#3a2a22', schuh2 = '#5a4030', auge = '#2a2438';
    const seit = d > 1, li = d === 2, vorn = d === 0, schritt = fr === 0 ? 0 : fr === 1 ? -1 : 1;
    // legs and shoes, 4px tall
    if (!seit) {
      const ly = 18 + (schritt < 0 ? 1 : 0), ry = 18 + (schritt > 0 ? 1 : 0);
      re(5, ly, 2, 3, hose); re(9, ry, 2, 3, hose); px(5, ly, ton(hose, 1.15)); px(10, ry, hose2);
      re(5, ly + 3, 2, 2, schuh); re(9, ry + 3, 2, 2, schuh2); px(5, ly + 3, '#c8b090');
    } else {
      const hx = li ? -1 : 1, vor = 7 + schritt * hx, zur = 7 - schritt * hx;
      re(vor, 18, 2, 3, hose); re(zur, 18, 2, 3, hose2);
      re(vor + (li ? -1 : 1), 21, 3, 2, schuh); re(zur, 21, 2, 2, schuh2);
    }
    // torso, collar, arms, hands
    re(4, 12, 8, 6, hemd); re(4, 12, 1, 6, hemd2); re(11, 12, 1, 6, hemd3); re(5, 17, 6, 1, hemd3);
    re(6, 11, 4, 1, haut2); re(6, 12, 4, 1, hemd2);
    if (vorn) { re(7, 13, 2, 4, hemd3); px(8, 14, '#f0d060'); }
    if (L.lang) { re(4, 16, 8, 2, ton(hemd, 0.88)); re(5, 18, 6, 1, ton(hemd, 0.8)); }
    if (!seit) {
      const la = 12 + (schritt > 0 ? -1 : 0), ra = 12 + (schritt < 0 ? -1 : 0);
      re(2, la, 2, 3, hemd2); re(12, ra, 2, 3, hemd3);
      re(2, la + 3, 2, 2, haut); re(12, ra + 3, 2, 2, haut);
    } else {
      const ax = 6 + schritt * (li ? -1 : 1);
      re(ax, 13, 2, 3, hemd3); re(ax, 16, 2, 2, haut);
    }
    // head: stepped pixel silhouette, eyes low on the face
    re(4, 3, 8, 8, haut); re(3, 4, 10, 6, haut); re(5, 10, 6, 1, haut2); px(4, 9, haut2); px(11, 9, haut2);
    if (vorn) {
      re(4, 2, 8, 3, haar); re(3, 3, 10, 2, haar); re(5, 1, 6, 1, haar2); re(4, 2, 6, 1, haar2);
      re(3, 5, 2, 3, haar); re(11, 5, 2, 3, haar3); re(5, 4, 2, 1, haar); re(9, 4, 2, 1, haar);
      if (L.lang) { re(2, 5, 2, 7, haar); re(12, 5, 2, 7, haar3); re(6, 1, 4, 1, haar2); }
      re(5, 7, 1, 2, auge); re(10, 7, 1, 2, auge); px(5, 7, '#ffffff'); px(10, 7, '#ffffff');
      px(4, 9, '#e8a090'); px(11, 9, '#e8a090');
    } else if (d === 1) {
      re(4, 2, 8, 8, haar); re(3, 3, 10, 6, haar); re(5, 1, 6, 1, haar2); re(11, 4, 2, 5, haar3);
      if (L.lang) { re(3, 8, 10, 4, haar); re(12, 8, 2, 5, haar3); }
    } else {
      re(4, 2, 8, 3, haar); re(3, 3, 10, 2, haar); re(li ? 5 : 4, 1, 6, 1, haar2);
      re(li ? 9 : 3, 4, 4, 5, haar); re(li ? 3 : 11, 5, 2, 3, haar3);
      if (L.lang) re(li ? 10 : 3, 7, 3, 6, haar);
      const ex = li ? 5 : 10; re(ex, 7, 1, 2, auge); px(ex, 7, '#ffffff');
    }
    if (L.hut) {
      const U = L.hut, U2 = ton(U, 1.22), U3 = ton(U, 0.7);
      re(2, 4, 12, 2, U); re(3, 5, 10, 1, U3); re(4, 1, 8, 3, U); re(5, 1, 5, 1, U2); re(4, 3, 8, 1, U3);
    }
    BX.drawImage(umriss(c, '#2c2430'), (d * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H);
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
  m.x.globalAlpha = 1; m.re(0, 140, 480, 20, n ? '#1e4438' : '#3d8c48');
  for (let i = 0; i < 13; i++) m.x.drawImage(BAUM[2][(i * 5 + 2) % 8], Math.round(i * 40 - 30 + m.r() * 12), Math.round(62 + m.r() * 10));
  if (n) { m.x.fillStyle = 'rgba(20,26,90,0.5)'; m.x.fillRect(0, 56, 480, 110); }
  const boden = n ? ['#2a5a4a', '#245044', '#30665a', '#3a7868'] : ['#4a9a50', '#3d8c46', '#5cb45a', '#86cc6c'];
  m.re(0, 158, 480, 74, boden[0]);
  for (let i = 0; i < 80; i++) m.el(m.r() * 480, 162 + m.r() * 68, 6 + m.r() * 12, 2 + m.r() * 3, boden[i % 2 ? 1 : 2]);
  for (let i = 0; i < 260; i++) { const x = m.r() * 478, y = 160 + m.r() * 70; m.re(x, y, 1, 2 + (i % 3), i % 3 ? boden[1] : boden[3]); }
  for (let i = 0; i < 14; i++) { const x = m.r() * 470, y = 166 + m.r() * 60, f = ['#ffffff', '#f8e070', '#f8a8c0'][i % 3]; m.px(x - 1, y, f); m.px(x + 1, y, f); m.px(x, y - 1, f); m.px(x, y + 1, f); m.px(x, y, '#f0a030'); }
  m.re(0, 157, 480, 1, boden[3]);
  kampfPodest(m.x, 356, 124, 92, 18, n); kampfPodest(m.x, 120, 228, 116, 24, n);
  KAMPF_BG[key] = m.c; return m.c;
}
function kampfPodest(X, cx, cy, rx, ry, n) {
  const m = malAuf(X, 9), f = n ? ['#1e4438', '#2c6050', '#3a7868', '#4a8c78'] : ['#3d8c46', '#4a9a50', '#6cbc62', '#a4e08c'];
  m.el(cx, cy + 3, rx, ry, f[0]); m.el(cx, cy, rx, ry, f[1]); m.el(cx - rx * 0.1, cy - 1, rx * 0.8, ry * 0.7, f[2]); m.el(cx - rx * 0.25, cy - 2, rx * 0.4, ry * 0.35, f[3]);
  for (let i = 0; i < rx * 0.7; i++) { const a = m.r() * 6.28, q = Math.sqrt(m.r()), x = cx + Math.cos(a) * rx * q * 0.92, y = cy + Math.sin(a) * ry * q * 0.85; m.re(x, y - 2, 1, 3, i % 2 ? f[0] : f[3]); }
}
