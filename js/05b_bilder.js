'use strict';
// ===================================================================
// NACHHALL  -  Bilder der Welt in doppelter Aufloesung: Kacheln 32 x 32, Baeume, Figuren, Kampfhintergrund
// Alles eigene Malroutinen, nichts geladen.
// ===================================================================
const K2 = 32;
function mal(w, h, seed) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  return malAuf(x, seed, c);
}
function malAuf(x, seed, c) {
  const r = mulberry(seed || 1);
  return {
    c, x, r,
    re(a, b, w, h, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); },
    px(a, b, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), 1, 1); },
    el(cx, cy, rx, ry, col) { x.fillStyle = col; for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { const d = (j + 0.5 - cy) / ry; if (d * d >= 1) continue; const hw = Math.sqrt(1 - d * d) * rx; x.fillRect(Math.round(cx - hw), j, Math.max(1, Math.round(hw * 2)), 1); } },
    rausch(n, cols, x0, y0, w, h) { for (let i = 0; i < n; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), 1, 1); } },
  };
}
// dunkle Kontur um alles Deckende
function umriss(c, col) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width, h = c.height, voll = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) voll[i] = a[i * 4 + 3] > 0 ? 1 : 0;
  const n = parseInt(col.slice(1), 16);
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const i = y * w + xx; if (voll[i]) continue; if ((xx > 0 && voll[i - 1]) || (xx < w - 1 && voll[i + 1]) || (y > 0 && voll[i - w]) || (y < h - 1 && voll[i + w])) { a[i * 4] = n >> 16; a[i * 4 + 1] = (n >> 8) & 255; a[i * 4 + 2] = n & 255; a[i * 4 + 3] = 255; } }
  x.putImageData(d, 0, 0); return c;
}

// ---------- Bodenkacheln (malen in ein grosses Kartenbild) ----------
const MAL = {
  gras(m) {
    m.re(0, 0, 32, 32, '#4c9a50');
    for (let i = 0; i < 5; i++) m.el(m.r() * 32, m.r() * 32, 3 + m.r() * 4, 2 + m.r() * 2.5, '#44904a');
    for (let i = 0; i < 4; i++) m.el(m.r() * 32, m.r() * 32, 2.5 + m.r() * 3.5, 1.5 + m.r() * 2, '#58a85a');
    for (let i = 0; i < 16; i++) { const a = Math.floor(m.r() * 31), b = Math.floor(m.r() * 29); m.re(a, b, 1, 2 + (i % 2), i % 3 ? '#3a8242' : '#6cbc64'); if (i % 4 === 0) m.px(a + 1, b, '#7fcc74'); }
    if (m.r() < 0.22) { const a = 4 + m.r() * 24, b = 4 + m.r() * 24, f = m.r() < 0.5 ? '#ffffff' : '#f8e070'; m.px(a - 1, b, f); m.px(a + 1, b, f); m.px(a, b - 1, f); m.px(a, b + 1, f); m.px(a, b, '#f0a030'); }
    // Kleinkram, der die Wiese lebendig macht: Buesche, Pilze, Kiesel, Klee
    const z = m.r();
    if (z < 0.07) { const a = 8 + m.r() * 16, b = 12 + m.r() * 12; m.el(a, b + 3, 7, 3, '#34783e'); m.el(a, b, 7, 5, '#1f6a34'); m.el(a - 1, b - 1, 5.5, 3.8, '#2e8a40'); m.el(a - 2, b - 2, 3, 2, '#4cae52'); m.px(a - 3, b - 3, '#86d874'); m.px(a + 3, b + 1, '#e8603a'); m.px(a - 1, b + 2, '#e8603a'); }
    else if (z < 0.1) { const a = 8 + m.r() * 16, b = 10 + m.r() * 14; for (const [dx, dy, gr] of [[0, 0, 3], [6, 3, 2]]) { m.re(a + dx - 1, b + dy, 2, 3 + gr, '#f0e4c8'); m.px(a + dx, b + dy + 1, '#c8b890'); m.el(a + dx, b + dy, gr + 1, gr * 0.7 + 0.6, '#c8503c'); m.px(a + dx - 1, b + dy - 1, '#fff0e0'); m.px(a + dx + 1, b + dy, '#fff0e0'); } }
    else if (z < 0.15) { for (let i = 0; i < 3; i++) { const a = 5 + m.r() * 22, b = 6 + m.r() * 20, g = 1.2 + m.r() * 1.4; m.el(a, b + 1, g + 0.6, g * 0.7, '#3a8242'); m.el(a, b, g, g * 0.7, '#8e8c84'); m.px(a - 1, b - 1, '#c8c6be'); m.px(a + 1, b, '#62605a'); } }
    else if (z < 0.2) { const a = 6 + m.r() * 18, b = 6 + m.r() * 18; for (const [dx, dy] of [[0, 0], [4, 1], [2, 4], [6, 5], [-1, 5]]) { m.el(a + dx, b + dy, 1.8, 1.4, '#2e8a40'); m.px(a + dx, b + dy, '#6ccc68'); } }
  },
  farn(m) {
    MAL.gras(m); m.el(16, 27, 15, 5, '#34783e');
    const gr = ['#1f6a34', '#2a7f3c', '#3a9648', '#58b45c', '#86d874', '#b0f094'];
    for (const [cx, by, len] of [[6, 30, 14], [16, 31, 17], [26, 30, 14], [11, 22, 12], [22, 23, 12]]) for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) {
      for (let t = 0; t < len; t++) { const q = t / len, xx = cx + Math.sin(a) * t * 0.85 + Math.sin(a) * q * q * 4, yy = by - Math.cos(a) * t * 0.95 + q * q * 3; m.px(xx, yy, gr[Math.min(5, 1 + Math.floor(q * 4))]); if (t > 2 && t % 2 === 0) { m.px(xx - 1, yy + 1, gr[2 + (t % 3 === 0 ? 1 : 0)]); m.px(xx + 1, yy + 1, gr[3]); } if (t === len - 1) m.px(xx, yy - 1, gr[5]); }
    }
    for (let i = 0; i < 6; i++) m.px(2 + m.r() * 28, 27 + m.r() * 4, '#173f22');
  },
  pfad(m) {
    m.re(0, 0, 32, 32, '#c49a62'); m.rausch(90, ['#b78c54', '#d0a870', '#ad8450', '#caa26a', '#bd9158'], 0, 0, 32, 32);
    for (let i = 0; i < 3; i++) { const a = 3 + m.r() * 26, b = 3 + m.r() * 26; m.el(a, b, 1.8, 1.2, '#978a7a'); m.px(a - 1, b - 1, '#d8d0c0'); m.px(a + 1, b + 1, '#6e6456'); }
    for (let i = 0; i < 4; i++) m.re(4 + m.r() * 22, 2 + m.r() * 28, 3 + m.r() * 3, 1, '#d6b078');
  },
  // Grasrand auf dem Pfad: seite 0 oben, 1 unten, 2 links, 3 rechts
  pfadRand(m, seite) {
    for (let i = 0; i < 32; i++) {
      const t = 4 + Math.round(Math.sin(i * 0.9 + seite * 2) * 1.3 + m.r() * 1.6);
      for (let q = 0; q <= t; q++) { const col = q === t ? '#8f6f40' : q === t - 1 ? '#3a8242' : (i + q) % 5 === 0 ? '#58a85a' : '#4c9a50'; if (seite === 0) m.px(i, q, col); else if (seite === 1) m.px(i, 31 - q, col); else if (seite === 2) m.px(q, i, col); else m.px(31 - q, i, col); }
      if (i % 6 === 2) { if (seite === 0) m.re(i, t - 1, 1, 3, '#6cbc64'); else if (seite === 1) m.re(i, 29 - t, 1, 3, '#6cbc64'); else if (seite === 2) m.re(t - 1, i, 3, 1, '#6cbc64'); else m.re(29 - t, i, 3, 1, '#6cbc64'); }
    }
  },
  wasser(m, ph) {
    m.re(0, 0, 32, 32, '#3a7fc2'); for (let y = 0; y < 32; y += 8) m.re(0, y + 5, 32, 3, '#346fae');
    for (let y = 2; y < 32; y += 8) for (let k = 0; k < 3; k++) { const a = (k * 11 + y * 3 + ph * 5) % 32; for (let i = 0; i < 6; i++) m.px((a + i) % 32, y + (i === 0 || i === 5 ? 1 : 0), i === 2 || i === 3 ? '#bfe4ff' : '#74b6ea'); }
    m.rausch(10, ['#2c62a0', '#4a90d2'], 0, 0, 32, 32);
    for (let k = 0; k < 2; k++) m.px((7 + k * 17 + ph * 9) % 32, (11 + k * 13 + ph * 3) % 32, '#eaf8ff');
  },
  ufer(m, seite, ph) {
    for (let i = 0; i < 32; i++) {
      const t = (seite === 0 ? 6 : 3) + Math.round(Math.sin(i * 0.7 + seite) * 1.2);
      for (let q = 0; q <= t + 1; q++) { let col = q < (seite === 0 ? 2 : 0) ? '#44904a' : q < t - 1 ? ((i + q) % 4 ? '#7a5c3a' : '#8e6e48') : q === t - 1 ? '#4a3520' : q === t ? '#2c5f9c' : ((i + ph * 3) % 5 < 3 ? '#d8f0ff' : '#74b6ea'); if (seite === 0) m.px(i, q, col); else if (seite === 1) m.px(i, 31 - q, col); else if (seite === 2) m.px(q, i, col); else m.px(31 - q, i, col); }
    }
  },
  bruecke(m) {
    m.re(3, 0, 26, 32, '#a8784a'); for (let y = 0; y < 32; y += 6) { m.re(3, y, 26, 5, (y / 6) % 2 ? '#b98a58' : '#a8784a'); m.re(3, y + 5, 26, 1, '#5e4024'); m.re(4, y, 24, 1, '#cfa070'); m.px(6, y + 2, '#5e4024'); m.px(25, y + 2, '#5e4024'); m.rausch(6, ['#94683c', '#c29464'], 4, y + 1, 24, 3); }
    for (const a of [1, 29]) { m.re(a, 0, 2, 32, '#e0c890'); for (let y = 1; y < 32; y += 4) m.px(a + (y % 8 ? 0 : 1), y, '#a88c58'); m.re(a - 1, 14, 4, 4, '#6b4a2e'); m.re(a, 14, 2, 1, '#9a744c'); }
  },
  dach(m, o, u, l, r) {
    m.re(0, 0, 32, 32, '#76883a');
    for (let y = 0; y < 32; y += 6) for (let xx = ((y / 6) % 2) * -4; xx < 32; xx += 8) { m.re(xx, y, 7, 5, '#8c9f44'); m.re(xx, y, 7, 1, '#a9bb5c'); m.re(xx, y + 5, 8, 1, '#4f6224'); m.re(xx + 7, y, 1, 5, '#62762c'); m.px(xx + 2, y + 2, '#a9bb5c'); m.px(xx + 4, y + 3, '#62762c'); m.px(xx + 3, y + 4, '#7c9040'); }
    if (o) { m.re(0, 0, 32, 4, '#bccc6c'); m.re(0, 0, 32, 1, '#e0eaa0'); m.re(0, 4, 32, 1, '#5a6e28'); for (let i = 0; i < 32; i += 3) m.px(i, 3, '#94a850'); }
    if (o && r && !l) { m.re(14, 6, 10, 14, '#7a5648'); m.re(14, 6, 3, 14, '#9a7260'); m.re(22, 6, 2, 14, '#553a30'); for (let y = 9; y < 20; y += 4) m.re(14, y, 10, 1, '#553a30'); m.re(12, 4, 14, 3, '#9a8a80'); m.re(12, 4, 14, 1, '#c4b8ae'); m.re(15, 5, 8, 1, '#2a2018'); }
    if (u) { for (let i = 0; i < 32; i++) m.re(i, 29 + ((i * 7) % 3 === 0 ? 1 : 0), 1, 3, '#3e4e1c'); m.re(0, 28, 32, 1, '#566a26'); }
    if (l) { m.re(0, 0, 2, 32, '#4f6224'); m.re(2, 0, 1, 32, '#9db04e'); } if (r) { m.re(30, 0, 2, 32, '#3e4e1c'); }
  },
  wand(m, fenster) {
    m.re(0, 0, 32, 32, '#c9a878'); for (let xx = 0; xx < 32; xx += 4) { m.re(xx, 0, 1, 32, '#a98a5c'); m.re(xx + 1, 0, 1, 32, '#dcc090'); m.px(xx + 2, (xx * 5) % 29 + 2, '#a98a5c'); m.px(xx + 3, (xx * 11) % 27 + 3, '#b89868'); }
    m.re(0, 0, 32, 3, '#5e4a30'); m.re(0, 3, 32, 2, '#8a6e48'); m.re(0, 5, 32, 1, '#a98a5c'); m.re(0, 28, 32, 4, '#7a5c3a'); m.re(0, 28, 32, 1, '#9a7a50'); m.re(0, 31, 32, 1, '#4a3520');
    if (fenster) { m.re(8, 9, 16, 14, '#4a3624'); m.re(10, 11, 12, 10, '#8fc8e8'); m.re(10, 11, 12, 3, '#b8e0f4'); for (let i = 0; i < 5; i++) m.px(11 + i, 19 - i, '#e6f6ff'); m.re(15, 11, 2, 10, '#4a3624'); m.re(10, 15, 12, 1, '#4a3624'); m.re(7, 23, 18, 3, '#8a5f38'); m.re(7, 23, 18, 1, '#b08050'); for (let i = 0; i < 5; i++) { m.px(9 + i * 3, 22, i % 2 ? '#f078a0' : '#f8d850'); m.px(9 + i * 3, 21, i % 2 ? '#f8a8c0' : '#fff0a0'); m.px(10 + i * 3, 22, '#3a9648'); } }
  },
  tuer(m) {
    MAL.wand(m, false); m.re(7, 5, 18, 27, '#3e2a1a'); m.re(9, 7, 14, 25, '#7a5234'); for (let xx = 9; xx < 23; xx += 4) { m.re(xx, 7, 1, 25, '#5e3e26'); m.re(xx + 1, 7, 1, 25, '#8e6444'); } m.re(9, 7, 14, 2, '#9a7050'); m.re(9, 17, 14, 2, '#4a3220'); m.re(19, 19, 2, 2, '#f0d060'); m.px(19, 19, '#fff4b0'); m.re(5, 30, 22, 2, '#a89a88'); m.re(5, 30, 22, 1, '#c8bcaa');
  },
  zelt(m, oben) {
    for (let xx = 0; xx < 32; xx += 8) { const rot = (xx / 8) % 2 === 0; m.re(xx, 0, 8, 32, rot ? '#c8684a' : '#eadcc0'); m.re(xx + 6, 0, 2, 32, rot ? '#a85038' : '#cfc0a0'); m.re(xx, 0, 1, 32, rot ? '#de8466' : '#f8f0dc'); }
    for (let i = 0; i < 5; i++) m.re(3 + i * 6, 6 + (i % 2) * 9, 1, 12, 'rgba(60,30,20,0.18)');
    if (oben) { m.re(0, 0, 32, 3, '#8a3c28'); for (let xx = 0; xx < 32; xx += 8) m.el(xx + 4, 3, 4, 4, '#a85038'); m.re(0, 0, 32, 1, '#e0a080'); }
    else { m.re(0, 27, 32, 5, '#b8a888'); m.re(0, 27, 32, 1, '#8a7a5c'); m.re(0, 31, 32, 1, '#4a3520'); }
  },
  halle(m, hash) {
    m.re(0, 0, 32, 32, '#5a6652');
    for (let y = 0; y < 32; y += 11) for (let xx = ((y / 11) % 2) * -8; xx < 32; xx += 16) { m.re(xx + 1, y + 1, 14, 9, '#7c8a72'); m.re(xx + 1, y + 1, 14, 1, '#9cac90'); m.re(xx + 1, y + 1, 1, 9, '#90a084'); m.re(xx + 1, y + 9, 14, 1, '#687660'); m.rausch(5, ['#6e7c66', '#8c9a80'], Math.max(0, xx + 2), y + 2, 12, 7); }
    m.rausch(10, ['#4c9a50', '#58a85a', '#3a8242'], 0, 0, 32, 32); if (hash % 3 === 0) { const sx = 16, sy = 16; for (let t = 0; t < 26; t++) { const a = t * 0.5, rr = 1 + t * 0.2; m.px(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr, '#d0e0b0'); } }
  },
  schild(m) { m.re(14, 16, 4, 14, '#6b4a2e'); m.re(15, 16, 1, 14, '#8e6a44'); m.re(4, 4, 24, 14, '#5e4024'); m.re(5, 5, 22, 12, '#b98a58'); m.re(5, 5, 22, 2, '#d4a878'); m.rausch(10, ['#a87848', '#c89868'], 6, 7, 20, 9); m.re(8, 9, 16, 1, '#4a3220'); m.re(8, 12, 12, 1, '#4a3220'); m.px(6, 6, '#f0d060'); m.px(25, 6, '#f0d060'); m.el(16, 30, 6, 2, '#3a8242'); },
  absatz(m) {
    m.re(0, 11, 32, 15, '#8a6a44'); for (let y = 13; y < 26; y += 4) { m.re(0, y, 32, 1, '#6e5234'); m.re(0, y + 1, 32, 1, '#a07e54'); } m.rausch(14, ['#7a5c3a', '#b08a5c', '#978a7a'], 0, 12, 32, 13);
    for (let i = 0; i < 32; i++) m.re(i, 9 + ((i * 5) % 3), 1, 3 + ((i * 3) % 2), i % 4 ? '#58a85a' : '#6cbc64'); m.re(0, 26, 32, 2, '#2f6a38'); m.re(0, 28, 32, 1, '#3a8242');
  },
  blumen(m) { const farb = [['#f078a0', '#f8b0c8'], ['#f8d850', '#fff4a8'], ['#ffffff', '#e0e8ff'], ['#78a8f0', '#b8d0f8']]; for (const [a, b] of [[6, 8], [20, 6], [12, 18], [26, 20], [5, 26], [19, 27]]) { const f = farb[Math.floor(m.r() * 4)]; m.re(a, b + 1, 1, 4, '#2a7f3c'); m.px(a + 1, b + 3, '#58b45c'); m.px(a - 1, b, f[0]); m.px(a + 1, b, f[0]); m.px(a, b - 1, f[0]); m.px(a, b + 1, f[0]); m.px(a - 1, b - 1, f[1]); m.px(a + 1, b - 1, f[1]); m.px(a, b, '#f0a030'); } },
  zaun(m) { for (const y of [10, 20]) { m.re(0, y, 32, 4, '#a3744a'); m.re(0, y, 32, 1, '#c89868'); m.re(0, y + 3, 32, 1, '#6e4a2a'); } for (const a of [5, 21]) { m.re(a, 4, 6, 24, '#8a5f38'); m.re(a, 4, 2, 24, '#b08050'); m.re(a + 5, 4, 1, 24, '#5e4024'); m.re(a, 3, 6, 2, '#c89868'); } },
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
    m.re(0, 0, 32, 32, '#caa878');
    for (let y = 0; y < 32; y += 8) { m.re(0, y + 7, 32, 1, '#967850'); m.re(0, y, 32, 1, '#dcc094'); const v = ((y / 8) % 2) * 16 + 6; m.re(v, y, 1, 7, '#967850'); m.re((v + 16) % 32, y, 1, 7, '#967850'); for (let i = 0; i < 3; i++) m.re(m.r() * 26, y + 2 + m.r() * 4, 4 + m.r() * 5, 1, '#b89868'); if (m.r() < 0.4) m.el(4 + m.r() * 24, y + 4, 1.6, 1, '#a48458'); m.px(v + 2, y + 3, '#7a6040'); }
  },
  wandInnen(m, front) {
    if (!front) { m.re(0, 0, 32, 32, '#2a2018'); m.re(0, 30, 32, 2, '#4a3828'); for (let xx = 4; xx < 32; xx += 12) m.re(xx, 0, 2, 30, '#342820'); return; }
    m.re(0, 0, 32, 32, '#9a7a56'); for (let xx = 0; xx < 32; xx += 6) { m.re(xx, 4, 1, 22, '#7e6244'); m.re(xx + 1, 4, 1, 22, '#b29268'); } for (let y = 8; y < 26; y += 6) m.re(0, y, 32, 1, '#886a4a');
    m.re(0, 0, 32, 4, '#5e4630'); m.re(0, 3, 32, 1, '#c8a878'); m.re(0, 26, 32, 6, '#5a422a'); m.re(0, 26, 32, 1, '#7e6244'); m.re(0, 31, 32, 1, '#30241a');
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
  fels(m) { m.el(17, 26, 13, 4, '#34783e'); m.el(16, 18, 13, 10, '#5c5e58'); m.el(15, 17, 12, 9, '#84867f'); m.el(13, 14, 8, 5, '#a6a8a1'); m.el(11, 12, 3, 2, '#c4c6bf'); for (let i = 0; i < 6; i++) m.px(15 + i, 18 + (i % 2) + Math.floor(i / 3), '#4a4c46'); m.px(22, 21, '#4a4c46'); m.px(23, 22, '#4a4c46'); m.el(23, 12, 4, 2, '#4c9a50'); m.px(22, 11, '#6cbc64'); m.rausch(10, ['#74766f', '#96988f'], 6, 12, 20, 12); },
};

// ---------- Baum als hoher Gegenstand (32 x 56, Fuss unten) ----------
const BAUM = [];
function baueBaeume() {
  for (let v = 0; v < 4; v++) {
    const m = mal(36, 58, 100 + v), ox = 2;
    m.re(ox + 12, 36, 8, 18, '#6b4a2e'); m.re(ox + 13, 36, 2, 18, '#8e6a44'); m.re(ox + 18, 36, 2, 18, '#4a3220'); for (let y = 39; y < 54; y += 4) m.px(ox + 15 + (y % 3), y, '#4a3220'); m.el(ox + 16, 54, 7, 2.5, '#5a3e26'); m.px(ox + 10, 54, '#6b4a2e'); m.px(ox + 22, 54, '#6b4a2e');
    const kr = [[16, 24, 15, 13], [8, 28, 8, 8], [24, 28, 8, 8], [16, 13, 11, 9], [9, 17, 7, 6], [23, 17, 7, 6]];
    for (const [a, b, c, d] of kr) m.el(ox + a, b + 1, c, d, '#1d5229');
    for (const [a, b, c, d] of kr) m.el(ox + a - 1, b - 1, c - 1.5, d - 1.5, '#2c7438');
    for (const [a, b, c, d] of [[11, 15, 6, 5], [20, 10, 5, 4], [7, 25, 4, 4], [21, 23, 5, 4], [15, 20, 4, 3]]) m.el(ox + a, b, c, d, '#42964a');
    for (const [a, b] of [[10, 13], [19, 8], [6, 23], [20, 21], [14, 18], [24, 14]]) { m.el(ox + a, b, 2.2, 1.6, '#62b65e'); m.px(ox + a - 1, b - 1, '#8cd87c'); }
    for (let i = 0; i < 26; i++) { const a = 3 + m.r() * 26, b = 6 + m.r() * 28; m.px(ox + a, b, i % 3 ? '#1d5229' : '#54a856'); }
    if (v === 1) for (const [a, b] of [[9, 20], [22, 26], [17, 14]]) { m.re(ox + a, b, 3, 3, '#e8603a'); m.px(ox + a, b, '#ffb090'); }
    if (v === 2) for (const [a, b] of [[12, 9], [24, 20], [6, 28]]) { m.px(ox + a, b, '#fff'); m.px(ox + a - 1, b, '#f8b0c8'); m.px(ox + a + 1, b, '#f8b0c8'); m.px(ox + a, b - 1, '#f8b0c8'); m.px(ox + a, b + 1, '#f8b0c8'); }
    BAUM.push(umriss(m.c, '#123a1c'));
  }
}

// ---------- Kartenbild: fester Boden einer Karte, einmal gemalt ----------
function kartenBild(k) {
  if (k.bild && !k.neu) return k.bild;
  k.neu = false; const bilder = [], wege = '=DBm', hatWasser = k.z.some(r => r.includes('~'));
  const at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? (k.innen ? '|' : '#') : k.z[y][x];
  for (let ph = 0; ph < (hatWasser ? 2 : 1); ph++) {
    const c = document.createElement('canvas'); c.width = k.w * K2; c.height = k.h * K2; const X = c.getContext('2d');
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      const ch = k.z[y][x], hash = (x * 73856093 ^ y * 19349663 ^ k.w * 83492791) >>> 0, m = malAuf(X, hash + 1);
      X.save(); X.translate(x * K2, y * K2); X.beginPath(); X.rect(0, 0, K2, K2); X.clip();
      const innen = '_|ckbmoPQ'.includes(ch) || (k.innen && ch === 'K');
      if (innen) { if (ch === '|') MAL.wandInnen(m, at(x, y + 1) !== '|'); else MAL.boden(m); }
      else if (ch === '~' || ch === 'B') MAL.wasser(m, ph);
      else if (ch === '=') MAL.pfad(m);
      else if ('RWDZH'.includes(ch)) { /* Gebaeude malen sich selbst */ }
      else MAL.gras(m);
      switch (ch) {
        case ',': MAL.farn(malAuf(X, hash + 7)); break;
        case '=': { const n = [at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)]; for (let s = 0; s < 4; s++) if (!wege.includes(n[s]) && !'WZRH~'.includes(n[s])) MAL.pfadRand(m, s); break; }
        case '~': { const n = [at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)]; for (let s = 0; s < 4; s++) if (n[s] !== '~' && n[s] !== 'B') MAL.ufer(m, s, ph); break; }
        case 'B': MAL.bruecke(m); break;
        case '#': m.el(16, 28, 13, 4, '#34783e'); break;
        case '^': MAL.fels(m); break;
        case 'R': MAL.dach(m, at(x, y - 1) !== 'R', at(x, y + 1) !== 'R' && false, at(x - 1, y) !== 'R', at(x + 1, y) !== 'R'); break;
        case 'W': MAL.wand(m, true); if (at(x, y - 1) === 'R') { m.re(0, 0, 32, 3, '#3e4e1c'); for (let i = 0; i < 32; i += 2) m.re(i, 3, 1, 1 + ((i * 7) % 3), '#566a26'); m.re(0, 5, 32, 2, 'rgba(40,30,10,0.25)'); } break;
        case 'D': if (at(x - 1, y) === 'Z' || at(x + 1, y) === 'Z') { MAL.zelt(m, false); m.re(7, 3, 18, 29, '#5a2e20'); m.re(9, 5, 14, 27, '#2a1a14'); m.re(9, 5, 5, 27, '#c8684a'); m.re(9, 5, 2, 27, '#de8466'); } else if (at(x - 1, y) === 'H' || at(x + 1, y) === 'H') { MAL.halle(m, 1); m.re(6, 4, 20, 28, '#30382c'); m.re(8, 6, 16, 26, '#141a14'); m.el(16, 7, 8, 4, '#141a14'); m.re(8, 30, 16, 2, '#8c9a80'); m.px(11, 12, '#d0e0b0'); m.px(20, 12, '#d0e0b0'); } else { MAL.tuer(m); if (at(x, y - 1) === 'R') { m.re(0, 0, 32, 3, '#3e4e1c'); for (let i = 0; i < 32; i += 2) m.re(i, 3, 1, 1 + ((i * 7) % 3), '#566a26'); } } break;
        case 'Z': MAL.zelt(m, at(x, y - 1) !== 'Z' && at(x, y - 1) !== 'D'); break;
        case 'H': MAL.halle(m, hash); if (at(x, y - 1) !== 'H' && at(x, y - 1) !== 'D') { m.re(0, 0, 32, 4, '#a8b89a'); m.re(0, 4, 32, 1, '#4a5644'); for (let i = 2; i < 32; i += 8) m.re(i, 0, 4, 2, '#c8d8b8'); } break;
        case 'S': MAL.schild(m); break; case 'L': MAL.absatz(m); break; case '*': MAL.blumen(m); break; case 'F': MAL.zaun(m); break;
        case 'K': MAL.ranken(m); break; case 'T': MAL.beutel(m); break;
        case 'P': MAL.pflanze(m, false); break; case 'Q': MAL.pflanze(m, true); break;
        case 'c': MAL.tresen(m); break; case 'k': MAL.regal(m); break; case 'b': MAL.bett(m); break; case 'm': MAL.matte(m); break; case 'o': MAL.korb(m); break;
      }
      X.restore();
    }
    // weicher Schatten unter Dachkanten und an Innenwaenden
    for (let y = 1; y < k.h; y++) for (let x = 0; x < k.w; x++) { const o = k.z[y - 1][x], ch = k.z[y][x]; if (('WDZH'.includes(o) && !'WDZHR'.includes(ch)) || (o === '|' && ch !== '|') || (o === 'c' && ch === '_')) { X.fillStyle = 'rgba(20,24,40,0.22)'; X.fillRect(x * K2, y * K2, K2, 5); X.fillStyle = 'rgba(20,24,40,0.12)'; X.fillRect(x * K2, y * K2 + 5, K2, 4); } }
    bilder.push(c);
  }
  k.bild = bilder; return bilder;
}

// ---------- Figuren: 4 Richtungen x 2 Schritte, je 32 x 42 ----------
const FIGUR_CACHE = {};
function figurBild(look) {
  const key = JSON.stringify(look); if (FIGUR_CACHE[key]) return FIGUR_CACHE[key];
  const L = Object.assign({ haut: '#f2c8a2', haar: '#5a3c22', hemd: '#c85040', hose: '#3a4a78', hut: null, lang: false }, look);
  const ton = (hex, f) => { const n = parseInt(hex.slice(1), 16), q = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return 'rgb(' + q(n >> 16) + ',' + q((n >> 8) & 255) + ',' + q(n & 255) + ')'; };
  const m = mal(34 * 8, 44, 5), X = m.x;
  for (let d = 0; d < 4; d++) for (let fr = 0; fr < 2; fr++) {      // 0 unten, 1 oben, 2 links, 3 rechts
    X.save(); X.translate((d * 2 + fr) * 34 + 1, 2);
    const seit = d > 1, li = d === 2;
    // Beine und Schuhe
    const b1 = fr ? 7 : 9, b2 = fr ? 9 : 7;
    if (!seit) { m.re(10, 29, 5, b1, L.hose); m.re(17, 29, 5, b2, L.hose); m.re(10, 29, 2, b1, ton(L.hose, 1.25)); m.re(9, 29 + b1, 6, 3, '#3a2a20'); m.re(17, 29 + b2, 6, 3, '#3a2a20'); m.re(9, 29 + b1, 6, 1, '#5e4634'); m.re(17, 29 + b2, 6, 1, '#5e4634'); }
    else { m.re(11 + (fr ? -2 : 1), 29, 5, 8, ton(L.hose, 0.8)); m.re(14 + (fr ? 2 : -1), 29, 5, 8, L.hose); m.re(10 + (fr ? -2 : 1) + (li ? -1 : 1), 37, 6, 3, '#3a2a20'); m.re(13 + (fr ? 2 : -1) + (li ? -1 : 1), 37, 6, 3, '#3a2a20'); }
    // Rumpf
    m.re(8, 18, 16, 13, L.hemd); m.re(8, 18, 3, 13, ton(L.hemd, 1.2)); m.re(20, 18, 4, 13, ton(L.hemd, 0.78)); m.re(8, 28, 16, 2, ton(L.hemd, 0.6)); m.re(15, 28, 2, 2, '#f0d060'); m.re(13, 17, 6, 2, ton(L.haut, 0.88));
    if (!seit) { for (const [ax, hell] of [[5, 1.15], [24, 0.8]]) { m.re(ax, 19, 3, 9, ton(L.hemd, hell)); m.re(ax, 27 + (fr && ax === 5 ? -1 : 0), 3, 3, L.haut); } if (d === 0) { m.re(14, 19, 4, 1, ton(L.hemd, 0.7)); m.px(16, 22, ton(L.hemd, 0.65)); m.px(16, 25, ton(L.hemd, 0.65)); } }
    else { m.re(13 + (fr ? (li ? 2 : -2) : 0), 20, 5, 9, ton(L.hemd, 0.85)); m.re(14 + (fr ? (li ? 2 : -2) : 0), 28, 3, 3, L.haut); }
    // Kopf
    m.re(7, 3, 18, 15, L.haut); m.re(8, 2, 16, 1, L.haut); m.re(8, 18, 16, 1, ton(L.haut, 0.82)); m.px(7, 3, 'rgba(0,0,0,0)'); m.re(22, 5, 3, 12, ton(L.haut, 0.92));
    X.clearRect(7, 3, 1, 1); X.clearRect(24, 3, 1, 1); X.clearRect(7, 17, 1, 1); X.clearRect(24, 17, 1, 1);
    const H = L.haar, H2 = ton(H, 1.35), H3 = ton(H, 0.72);
    if (d === 0) { m.re(7, 1, 18, 6, H); m.re(6, 4, 3, 8, H); m.re(23, 4, 3, 8, H); m.re(9, 2, 8, 2, H2); m.re(7, 6, 4, 2, H); m.re(15, 6, 5, 1, H); m.re(22, 6, 3, 2, H3); if (L.lang) { m.re(5, 6, 3, 16, H); m.re(24, 6, 3, 16, H3); }
      for (const ex of [10, 19]) { m.re(ex, 9, 3, 5, '#ffffff'); m.re(ex + (ex < 16 ? 1 : 0), 10, 2, 4, '#2a2030'); m.px(ex + (ex < 16 ? 1 : 0), 10, '#ffffff'); m.re(ex, 8, 3, 1, H3); }
      m.re(14, 15, 4, 1, '#b86a58'); m.px(9, 14, '#f0a898'); m.px(22, 14, '#f0a898'); }
    else if (d === 1) { m.re(6, 1, 20, 16, H); m.re(8, 2, 9, 3, H2); m.re(21, 4, 5, 13, H3); m.re(8, 17, 16, 1, H3); if (L.lang) m.re(5, 6, 22, 16, H); if (L.lang) m.re(22, 8, 5, 14, H3); }
    else { m.re(7, 1, 18, 6, H); m.re(li ? 14 : 6, 4, 12, 12, H); m.re(li ? 9 : 14, 2, 8, 2, H2); m.re(li ? 22 : 6, 6, 3, 10, H3); if (L.lang) m.re(li ? 16 : 5, 6, 11, 16, H); const ex = li ? 9 : 20; m.re(ex, 9, 3, 5, '#ffffff'); m.re(li ? ex : ex + 1, 10, 2, 4, '#2a2030'); m.re(ex, 8, 3, 1, H3); m.re(li ? 8 : 21, 15, 3, 1, '#b86a58'); m.px(li ? 6 : 25, 11, ton(L.haut, 0.85)); }
    if (L.hut) { const U = L.hut; m.re(4, 3, 24, 3, U); m.re(4, 5, 24, 1, ton(U, 0.7)); m.re(8, -1, 16, 5, U); m.re(8, -1, 16, 1, ton(U, 1.3)); m.re(9, 0, 5, 2, ton(U, 1.2)); m.re(8, 2, 16, 1, ton(U, 0.6)); }
    X.restore();
  }
  FIGUR_CACHE[key] = umriss(m.c, '#2a2030'); return FIGUR_CACHE[key];
}

// ---------- Kampfhintergrund 480 x 232 ----------
const KAMPF_BG = {};
function kampfHintergrund(n) {
  const key = n ? 'n' : 't'; if (KAMPF_BG[key]) return KAMPF_BG[key];
  const m = mal(480, 232, n ? 77 : 33);
  const himmel = n ? ['#1a1f52', '#232a66', '#2e387a', '#3a4a8a', '#48609a'] : ['#8fd0f0', '#a6dcf4', '#bfe8f6', '#d6f0f0', '#e8f6e4'];
  himmel.forEach((c, i) => { m.re(0, i * 26, 480, 27, c); if (i) for (let x = 0; x < 480; x += 2) m.px(x + (i % 2), i * 26, himmel[i - 1]); });
  if (n) { for (let i = 0; i < 60; i++) m.px(m.r() * 480, m.r() * 110, i % 5 ? '#c8d0ff' : '#ffffff'); m.el(400, 34, 15, 15, '#f0f0d0'); m.el(394, 30, 12, 12, '#fffff0'); m.el(406, 38, 3, 3, '#d8d8b8'); }
  else for (const [a, b, c] of [[80, 30, 34], [300, 22, 44], [420, 52, 26], [190, 60, 22]]) { m.el(a, b + 3, c, c * 0.32, '#dcecf4'); m.el(a - c * 0.3, b, c * 0.6, c * 0.3, '#ffffff'); m.el(a + c * 0.3, b - 2, c * 0.5, c * 0.28, '#ffffff'); m.el(a, b - 4, c * 0.45, c * 0.26, '#ffffff'); }
  const fern = n ? ['#28456a', '#1f3a5a', '#2f5a52', '#274c46'] : ['#8ccaa4', '#74b890', '#5aa672', '#479460'];
  for (let i = 0; i < 16; i++) m.el(i * 34 - 10 + m.r() * 14, 126 - m.r() * 10, 26 + m.r() * 12, 24 + m.r() * 12, fern[0]);
  for (let i = 0; i < 16; i++) m.el(i * 34 + m.r() * 14, 122 - m.r() * 8, 14 + m.r() * 6, 10 + m.r() * 5, fern[1]);
  for (let i = 0; i < 14; i++) { const x = i * 38 + m.r() * 16, h = 20 + m.r() * 14; m.el(x, 148 - h * 0.5, 24 + m.r() * 10, h, fern[2]); m.el(x - 6, 144 - h * 0.7, 12, h * 0.5, fern[3] === fern[2] ? fern[2] : (n ? '#3a6a5e' : '#6cba80')); m.re(x - 2, 150, 4, 14, n ? '#2a2a3a' : '#6b4a2e'); }
  const boden = n ? ['#2a5a4a', '#245044', '#30665a', '#3a7868'] : ['#7cc66e', '#6cb862', '#8cd27a', '#a4e08c'];
  m.re(0, 158, 480, 74, boden[0]); for (let y = 158; y < 232; y += 6) for (let x = 0; x < 480; x += 2) if ((x + y) % 4 === 0) m.px(x, y, boden[1]);
  for (let i = 0; i < 80; i++) m.el(m.r() * 480, 162 + m.r() * 68, 6 + m.r() * 12, 2 + m.r() * 3, boden[i % 2 ? 1 : 2]);
  for (let i = 0; i < 260; i++) { const x = m.r() * 478, y = 160 + m.r() * 70; m.re(x, y, 1, 2 + (i % 3), i % 3 ? boden[1] : boden[3]); }
  for (let i = 0; i < 14; i++) { const x = m.r() * 470, y = 166 + m.r() * 60, f = ['#ffffff', '#f8e070', '#f8a8c0'][i % 3]; m.px(x - 1, y, f); m.px(x + 1, y, f); m.px(x, y - 1, f); m.px(x, y + 1, f); m.px(x, y, '#f0a030'); }
  m.re(0, 157, 480, 1, boden[3]);
  kampfPodest(m.x, 356, 124, 92, 18, n); kampfPodest(m.x, 120, 228, 116, 24, n);
  KAMPF_BG[key] = m.c; return m.c;
}
function kampfPodest(X, cx, cy, rx, ry, n) {
  const m = malAuf(X, 9), f = n ? ['#1e4438', '#2c6050', '#3a7868', '#4a8c78'] : ['#4e9a50', '#66b45e', '#86cc74', '#aee294'];
  m.el(cx, cy + 3, rx, ry, f[0]); m.el(cx, cy, rx, ry, f[1]); m.el(cx - rx * 0.1, cy - 1, rx * 0.8, ry * 0.7, f[2]); m.el(cx - rx * 0.25, cy - 2, rx * 0.4, ry * 0.35, f[3]);
  for (let i = 0; i < rx * 0.7; i++) { const a = m.r() * 6.28, q = Math.sqrt(m.r()), x = cx + Math.cos(a) * rx * q * 0.92, y = cy + Math.sin(a) * ry * q * 0.85; m.re(x, y - 2, 1, 3, i % 2 ? f[0] : f[3]); }
}
