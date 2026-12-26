'use strict';
// ===================================================================
// NACHHALL  -  Bilder, Stimmung und Ereignisse der weiteren Gebiete, dazu die Karte im Menue
// Haengt sich in die Malroutinen aus 05b ein, statt sie zu aendern.
// ===================================================================
LIEDER.moor = { t: 270, n: [57, 0, 0, 60, 0, 0, 64, 0, 63, 0, 0, 60, 0, 0, 56, 0, 57, 0, 0, 62, 0, 0, 65, 0, 64, 0, 0, 0, 0, 0, 0, 0], b: [45, 44, 41, 40] };
let MOOR = false;                                   // wird gerade ein Bild fuer das Moor gemalt?
const MOOR_TON = {
  gras: ['#24322c', '#33443a', '#465a48', '#5f7458', '#86966c'], wasser: ['#16262c', '#21383e', '#2e4e50', '#486c68', '#86aca0'],
  schilf: ['#33351f', '#54552c', '#7a7a3c', '#a49c54', '#d0c584'], erde: ['#3a3028', '#594a3a', '#786650', '#94826a', '#b4a48a'], holz: ['#241c1a', '#40322c', '#5e4a3e', '#7c6654', '#a08a72'],
};
for (const n in MOOR_TON) MOOR_TON[n] = MOOR_TON[n].map(farbe3);
function umfaerben(c, wahlTon) {                    // Bildpunkte nach Helligkeit auf eine andere Farbreihe legen
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.drawImage(c, 0, 0); const im = x.getImageData(0, 0, n.width, n.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 10) continue; const r = d[i], g = d[i + 1], b = d[i + 2], q = i >> 2, P = wahlTon(r, g, b, q % n.width, (q / n.width) | 0); if (!P) continue;
    const l = Math.min(3.999, Math.max(0, ((r * 0.3 + g * 0.55 + b * 0.15) / 255 - 0.1) * 5.4)), t = l | 0, f = l - t; d[i] = P[t][0] + (P[t + 1][0] - P[t][0]) * f; d[i + 1] = P[t][1] + (P[t + 1][1] - P[t][1]) * f; d[i + 2] = P[t][2] + (P[t + 1][2] - P[t][2]) * f;
  }
  x.putImageData(im, 0, 0); return n;
}
const MOOR_BILD = new WeakMap();
function moorBild(c, ton) { let m = MOOR_BILD.get(c); if (!m) { m = umfaerben(c, (r, g, b) => (g >= r && g >= b ? MOOR_TON[ton] : null)); MOOR_BILD.set(c, m); } return m; }
function toterBaum(nr) {
  return stoff('toterbaum' + nr, () => {
    const r = mulberry(nr * 91 + 7), m = mal(76, 104, nr), H = ['#241c1c', '#3c302c', '#584840', '#786658'], ast = (x, y, w, l, d, t) => {
      for (let i = 0; i < l; i++) { const b = Math.max(1, d * (1 - i / l * 0.6)); m.re(x - b / 2, y, b, 2, H[1]); m.re(x - b / 2, y, Math.max(1, b * 0.35), 2, H[3]); m.re(x + b / 2 - Math.max(1, b * 0.25), y, Math.max(1, b * 0.25), 2, H[0]); x += Math.cos(w); y += Math.sin(w); w += (r() - 0.5) * 0.22; if (t && i > l * 0.35 && r() < 0.13) ast(x, y, w + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), l * 0.5, b * 0.7, t - 1); }
      if (t < 2) for (let k = 0; k < 3; k++) { const mx = x + (r() - 0.5) * 8, hl = 5 + r() * 15; for (let j = 0; j < hl; j++) m.re(mx + Math.sin(j * 0.5) * 1.1, y + j, j < hl * 0.6 ? 2 : 1, 1, j % 3 ? '#5c6e4c' : '#8a9a64'); }
    };
    ast(38, 98, -Math.PI / 2 + (r() - 0.5) * 0.2, 46, 11, 2); ast(38, 62, -2.3 - r() * 0.3, 30, 6, 1); ast(38, 56, -0.8 + r() * 0.3, 30, 6, 1); m.re(28, 96, 20, 4, H[1]); m.re(25, 99, 26, 3, H[0]); return umriss(m.c, '#181414');
  });
}
// ---------- Einhaengen in die Kartenmaler ----------
{
  const altBaum = baumDing; baumDing = function (x, y, tiefe) {
    if (!MOOR) return altBaum(x, y, tiefe); const o = altBaum(x, y, tiefe), h = hashI(x, y, 77);
    if (h < 0.4) { const b = toterBaum(Math.floor(h * 12.5)); return Object.assign(o, { b, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + 31 - b.height }); }
    const b = moorBild(BAUM[Math.min(2, tiefe)][Math.floor(h * 40) % 4], 'gras'); return Object.assign(o, { b, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + 31 - b.height });
  };
  const altHoch = hochBild; hochBild = function (saat, vorn) { const c = altHoch(saat, vorn); return W && W.karte.region === 'moor' ? moorBild(c, 'schilf') : c; };
  const altInnen = innenBild; innenBild = function (k) { return k.tempel ? tempelBoden(k) : altInnen(k); };
  const altTeile = kartenTeile; kartenTeile = function (k) {
    if (k.teile && !k.neu) return k.teile; const vor = MOOR; MOOR = k.region === 'moor'; const erst = !k.teile, t = altTeile(k); MOOR = vor;
    if (k.region === 'moor') {
      if (erst) t.boden = t.boden.map(c => umfaerben(c, (r, g, b, x, y) => { const f = k.z[(y / K2) | 0][(x / K2) | 0]; const steg = f === 'B' || (k.titel === 'Stelzenried' && (f === 'l' || f === 'M')); return steg ? MOOR_TON.holz : g >= r && g >= b ? (f === ',' ? MOOR_TON.schilf : MOOR_TON.gras) : b > r ? MOOR_TON.wasser : MOOR_TON.erde; }));
      for (const o of t.dinge) if (o.b && !o.baum && !o.fenster && o.b.width < 60) { let gruen = 0; o.b = moorBild(o.b, 'gras'); }
    }
    for (const e of k.extras || []) { const b = EXTRA_BILD[e.bild](), g = e.bild === 'tempel' ? [e.x * K2 + 112, 24] : e.bild === 'tafel' ? [e.x * K2 + 144, 0] : [e.x * K2 + 16, 0]; t.dinge.push({ x: g[0] - (b.width >> 1), y: e.y * K2 + (e.bild === 'tempel' ? 2 : 30), t: (e.y + 1) * K2 - b.height, b }); }
    if (k.tempel) saeulen(k, t.dinge);
    return t;
  };
  const altZeichne = zeichneKarte; zeichneKarte = function (X, k, ...r) { const vor = MOOR; MOOR = k.region === 'moor'; try { altZeichne(X, k, ...r); } finally { MOOR = vor; } };
  const altAtmo = zeichneAtmo; zeichneAtmo = function (d) { if (W.karte.region !== 'moor') altAtmo(d); };
  const altHinter = kampfHintergrund; kampfHintergrund = function (n) {
    const c = altHinter(n), art = modus !== 'titel' && W ? (W.karte.region === 'moor' ? 'moor' : W.karte.tempel ? 'tempel' : '') : ''; if (!art) return c;
    return stoff('kampf' + art + (n ? 'n' : ''), () => {
      if (art === 'moor') { const m = umfaerben(c, (r, g, b, x, y) => y < 60 ? MOOR_TON.wasser.map(q => misch(q, n ? [60, 70, 110] : [196, 206, 196], 0.6)) : MOOR_TON.gras), x = m.getContext('2d'); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(200,214,204,' + (n ? 0.05 : 0.1) + ')'; const y = 90 + i * 9; x.fillRect(0, y + Math.round(Math.sin(i * 2) * 4), 480, 14); } x.drawImage(toterBaum(1), 20, 48); x.drawImage(toterBaum(3), 240, 40); return m; }
      const m = mal(480, 232, 8); m.x.drawImage(formBild(480, 232, (x, y) => y < 150 ? mauer(x, y, 5, 0) : platte(x, Math.round((y - 150) * 1.9), 3)), 0, 0); for (const x of [40, 200, 420]) m.x.drawImage(saeule(1), x, 40, 44, 118); kampfPodest(m.x, 356, 124, 92, 18, true); kampfPodest(m.x, 120, 228, 116, 24, true); return m.c;
    });
  };
}
// ---------- Tempel ----------
const STEIN = ['#23262c', '#3a4044', '#565c58', '#747a6e', '#969a86', '#bcbca2'].map(farbe3), MOOS = ['#1f3c2c', '#2e5a38', '#437a44', '#6a9c52'].map(farbe3);
function mauer(x, y, s, moos) {
  const r = Math.floor(y / 16), vx = x + (r & 1) * 14, q = Math.floor(vx / 28), lx = vx - q * 28, ly = y - r * 16, h = hashI(q, r, s); if (lx < 1 || ly < 1) return STEIN[0];
  const m = rausch2(x, y, 14, s + 2) + (ly < 5 ? 0.12 : 0); if (m > 0.68 - (moos || 0)) return MOOS[Math.min(3, Math.floor(rausch2(x, y, 3, s) * 4))];
  let v = 0.34 + h * 0.22 + (rausch2(x, y, 4, s) - 0.5) * 0.3; if (lx === 1 || ly === 1) v += 0.22; if (lx > 25 || ly > 13) v -= 0.18; return tonVon(STEIN, v, x, y, 0.5);
}
function platte(x, y, s) {
  const q = Math.floor(x / 32), r = Math.floor(y / 32), lx = x - q * 32, ly = y - r * 32, h = hashI(q, r, s); if (lx === 0 || ly === 0) return STEIN[1];
  if (h > 0.72 && Math.abs(lx - 16 + (rausch2(ly, r, 5, q) - 0.5) * 18) < 1 && ly > 4) return STEIN[1]; const m = rausch2(x, y, 22, s + 4), k = Math.min(lx, ly, 32 - lx, 32 - ly); if (m > 0.66 || (k < 4 && m > 0.55)) return MOOS[1 + Math.floor(rausch2(x, y, 3, s) * 2.6)];
  let v = 0.44 + (h - 0.5) * 0.16 + (rausch2(x, y, 6, s) - 0.5) * 0.24; if (lx === 1 || ly === 1) v += 0.16; if (lx > 29 || ly > 29) v -= 0.12; return tonVon(STEIN, v, x, y, 0.5);
}
function glyphe(m, x, y, n, f) { const r = mulberry(n * 53 + 11); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (r() < 0.55) { m.re(x + i * 2, y + j * 2, 2, 2, f); m.re(x + 8 - i * 2, y + j * 2, 2, 2, f); } }
function saeule(v) {
  return stoff('saeule' + v, () => { const m = mal(34, 74, 6 + v), s = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i / w, t = d < 0.12 ? 3 : d < 0.4 ? 4 : d < 0.7 ? 3 : d < 0.88 ? 2 : 1; m.px(x + i, y + j, hexVon(STEIN[Math.max(0, t - (hashI(i, j, v) > 0.86 ? 1 : 0))])); } };
    const oben = v === 2 ? 34 : 8; s(6, oben, 22, 62 - oben); if (v !== 2) { s(2, 2, 30, 8); m.re(2, 9, 30, 1, '#23262c'); } else for (let i = 0; i < 22; i++) m.re(6 + i, oben - Math.round(hashI(i >> 2, 1, 4) * 9), 1, 9, '#747a6e'); s(2, 62, 30, 10); m.re(2, 62, 30, 1, '#bcbca2'); if (v !== 2) { glyphe(m, 12, 22, 3 + v, '#3a4044'); glyphe(m, 12, 40, 8 + v, '#3a4044'); }
    for (let i = 0; i < 5; i++) { const x = 5 + hashI(i, v, 2) * 24, l = 8 + hashI(i, v, 3) * 24; for (let j = 0; j < l; j++) m.re(x + Math.sin(j * 0.5) * 1.3, oben + j, 2, 1, j % 4 ? '#2e5a38' : '#6a9c52'); } return umriss(m.c, '#16181c'); });
}
function gesichtBild(art, wach) {
  return stoff('gesicht' + art + (wach ? 1 : 0), () => { const m = mal(40, 48, 3), P = STEIN.map(hexVon), auge = wach ? '#ffd86a' : P[1]; m.re(4, 6, 32, 38, P[2]); m.re(4, 6, 32, 3, P[4]); m.re(4, 6, 4, 38, P[4]); m.re(32, 6, 4, 38, P[1]); m.re(2, 40, 36, 7, P[3]); m.re(2, 40, 36, 1, P[5]); m.re(12, 1, 16, 6, P[3]); m.re(12, 1, 16, 1, P[5]);
    m.re(17, 18, 6, 10, P[3]); m.re(17, 18, 2, 10, P[5]); if (art === 'L') { m.re(9, 17, 7, 2, auge); m.re(24, 17, 7, 2, auge); m.el(20, 34, 6, 5, wach ? '#c87a2a' : P[0]); } else if (art === 'R') { m.re(9, 15, 7, 2, auge); m.re(8, 17, 2, 2, auge); m.re(15, 17, 2, 2, auge); m.re(24, 15, 7, 2, auge); m.re(23, 17, 2, 2, auge); m.re(30, 17, 2, 2, auge); m.re(11, 31, 18, 3, wach ? '#c87a2a' : P[0]); m.re(13, 34, 14, 2, P[0]); m.re(9, 29, 3, 3, P[0]); m.re(28, 29, 3, 3, P[0]); } else { m.el(12, 17, 4, 4, wach ? '#fff0a8' : P[4]); m.el(28, 17, 4, 4, wach ? '#fff0a8' : P[4]); m.el(12, 17, 2, 2.6, P[0]); m.el(28, 17, 2, 2.6, P[0]); m.re(14, 33, 12, 2, P[0]); }
    for (let i = 0; i < 14; i++) m.re(4 + m.r() * 30, 7 + m.r() * 6, 3, 2, i % 2 ? '#2e5a38' : '#437a44'); return umriss(m.c, '#16181c'); });
}
function tempelBoden(k) {
  const at = (x, y) => (y < 0 || x < 0 || y >= k.h || x >= k.w) ? '|' : k.z[y][x], bilder = [];
  for (let ph = 0; ph < (k.z.some(r => r.includes('~')) ? 3 : 1); ph++) {
    const c = formBild(k.w * K2, k.h * K2, (x, y) => {
      const tx = x >> 5, ty = y >> 5, f = at(tx, ty);
      if (f === '|') { if (at(tx, ty + 1) !== '|') return mauer(x, y, k.tempel, 0.02); const n = rausch2(x, y, 12, 9); return n > 0.7 ? MOOS[0] : n > 0.4 ? [24, 27, 31] : [18, 20, 24]; }
      if (f === '~') { const ob = at(tx, ty - 1) !== '~' && (y & 31) < 8; if (ob) return STEIN[(y & 31) < 5 ? 1 : 0]; const w = Math.sin(x / 9 + Math.sin(y / 7) * 2 + ph * 2.1) + Math.sin(y / 5 + ph); return w > 1.45 ? [150, 220, 200] : w > 0.7 ? [58, 132, 128] : [38, 98, 104]; }
      let p = platte(x, y, k.tempel + 20); if (f === ':') p = misch(p, [214, 176, 96], 0.22); if (at(tx, ty - 1) === '|' && (y & 31) < 9) p = misch(p, [10, 12, 18], 0.4 - (y & 31) * 0.035); return p;
    }), m = malAuf(c.getContext('2d'), k.tempel + ph * 0, c);
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      const f = k.z[y][x], a = x * K2, b = y * K2; if (f === '|' && at(x, y + 1) !== '|' && hashI(x, y, 6) < 0.45) glyphe(m, a + 11, b + 12, x * 7 + y, '#23262c');
      if (f === ',') { for (let i = 0; i < 14; i++) m.el(a + m.r() * 32, b + m.r() * 32, 5, 4, hexVon(MOOS[1 + (i % 2)])); hochFeld(m, a, b, hochSaat(x, y), false); }
      if (f === '=') { const tief = (k.tore.find(t => t[0] === x && t[1] === y) || [])[2] === 'tempel3' || k.tempel === 2; for (let i = 0; i < 6; i++) { const e = tief ? i * 2 : 0, h = tief ? 5 - i : i; m.re(a + 2 + e / 2, b + 2 + i * 5, 28 - e, 5, hexVon(STEIN[Math.max(0, Math.min(5, h))])); m.re(a + 2 + e / 2, b + 2 + i * 5, 28 - e, 1, hexVon(STEIN[Math.min(5, h + 1)])); } }
      if (f === 'm') { m.re(a, b, 32, 32, '#e8e4b8'); m.re(a, b + 10, 32, 22, '#c8dc94'); m.re(a, b, 32, 2, '#fffbe0'); }
      if (f === 'K') { c.getContext('2d').save(); c.getContext('2d').translate(a, b); MAL.ranken(malAuf(c.getContext('2d'), 4)); c.getContext('2d').restore(); }
      if (f === 'T') c.getContext('2d').drawImage(zubehoer('beutel'), a + 16 - (zubehoer('beutel').width >> 1), b + 28 - zubehoer('beutel').height);
    }
    if (k.tempel === 2) { const X = c.getContext('2d'); for (const [a, w] of [[90, 60], [250, 80], [390, 50]]) { X.fillStyle = 'rgba(255,240,180,0.13)'; X.beginPath(); X.moveTo(a, 0); X.lineTo(a + w, 0); X.lineTo(a + w - 90, c.height); X.lineTo(a - 90, c.height); X.fill(); } }
    bilder.push(c);
  }
  return bilder;
}
function saeulen(k, d) {
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    const f = k.z[y][x], stell = (b, dy) => d.push({ x: x * K2 + 16 - (b.width >> 1), y: y * K2 + 31, t: (y + 1) * K2 - b.height + (dy || 0), b });
    if (f === 'c') stell(saeule(hashI(x, y, 3) < 0.3 ? 2 : hashI(x, y, 4) < 0.5 ? 0 : 1)); else if (f === 'P') { const g = k.gesichter.find(q => q[0] === x && q[1] === y); stell(gesichtBild(g[2], SP.flags.krypta || (W && W.reim || []).includes(g[2]))); } else if (f === 'o') stell(EXTRA_BILD[k.tempel === 2 ? 'fernrohr' : 'totem']());
  }
}
const EXTRA_BILD = {
  tempel: () => stoff('x_tempel', () => {
    const w = 248, h = 250, S = [[0, 200, 250], [18, 150, 200], [38, 104, 150], [58, 60, 104], [84, 14, 60]];
    const c = formBild(w, h, (x, y) => {
      const mx = x - 124; if (Math.abs(mx) < 20 && y > 58 && y < 212) { const l = (y - 58) % 6; if (Math.abs(mx) > 16) return STEIN[mx < 0 ? 5 : 2]; return l === 0 ? STEIN[5] : l < 3 ? STEIN[4] : l === 5 ? STEIN[1] : STEIN[3]; }
      if (Math.abs(mx) < 24 && y >= 206) { const b = Math.abs(mx) < 15 && y > 214 - (Math.abs(mx) < 10 ? 3 : 0); return b ? (y > 244 ? STEIN[1] : [12, 14, 18]) : Math.abs(mx) > 20 ? STEIN[1] : STEIN[y < 210 ? 5 : 4]; }
      if (y >= 14 && y < 60 && Math.abs(mx) < 12 && y > 28) return y < 32 ? STEIN[5] : [14, 16, 20];
      for (const [e, a, b] of S) if (y >= a && y < b && x >= e && x < w - e) { if (y - a < 7) return y - a < 2 ? STEIN[5] : (hashI(x >> 3, a, 2) > 0.5 ? MOOS[2] : STEIN[4]); if (y - a < 9) return STEIN[0]; if (x - e < 2) return STEIN[4]; if (w - e - x < 6) return STEIN[1]; return mauer(x, y, 12, 0.1); }
      if (y >= 4 && y < 14 && x >= 96 && x < 152) return y < 6 ? STEIN[5] : hashI(x >> 2, 3, 1) > 0.4 ? STEIN[3] : MOOS[2]; return null;
    }), m = malAuf(c.getContext('2d'), 31, c);
    for (let i = 0; i < 34; i++) { const s = S[i % 5], x = s[0] + 6 + m.r() * (w - 2 * s[0] - 12), l = 10 + m.r() * 34; if (Math.abs(x - 124) < 26) continue; for (let j = 0; j < l; j++) { const y = s[1] + 4 + j, a = x + Math.sin(j * 0.35 + i) * 2; m.re(a, y, 2, 1, '#1f3c2c'); if (j % 5 === 0) { m.re(a - 2, y, 6, 2, '#437a44'); m.re(a - 1, y, 2, 1, '#8ac068'); } } }
    for (const [x, y] of [[48, 172], [186, 172], [66, 124], [168, 124]]) glyphe(m, x, y, x, '#e0b45a'); for (const x of [34, 74, 164, 204]) { m.re(x, 214, 14, 24, '#23262c'); glyphe(m, x + 2, 220, x + 5, '#969a86'); }
    return umriss(c, '#14181a');
  }),
  tafel: () => stoff('x_tafel', () => { const c = formBild(290, 92, (x, y) => { const e = Math.min(x, 289 - x, y, 91 - y); if (e < 1 || (x < 8 && y < 8 - x) || (x > 281 && y < x - 281)) return e < 0 ? null : STEIN[0]; if (e < 6) return e < 3 ? STEIN[5] : STEIN[3]; if (e < 8) return STEIN[0]; let v = 0.5 + (rausch2(x, y, 20, 4) - 0.5) * 0.3 + (rausch2(x, y, 4, 5) - 0.5) * 0.2; return misch(tonVon(STEIN, v, x, y, 0.5), [170, 130, 70], 0.18); }), m = malAuf(c.getContext('2d'), 4, c), X = c.getContext('2d');
    ['Urwurz', 'Tiefatem', 'Gebirgon'].forEach((n, i) => { const b = wesenBild(wesenNr(n), 'f', false, true), r = schattenriss(b, 'tafel' + n, '#2c2a26'), h = schattenriss(b, 'tafelh' + n, '#d8b878'); X.drawImage(h, 41 + i * 80, 17, 48, 48); X.drawImage(r, 40 + i * 80, 16, 48, 48); }); for (let i = 0; i < 17; i++) glyphe(m, 18 + i * 15, 70, i + 3, '#3a3630'); return umriss(c, '#14181a'); }),
  fernrohr: () => stoff('x_fern', () => { const m = mal(36, 44, 3); m.re(16, 22, 4, 20, '#7a5a3a'); m.li(17, 24, 8, 42, '#5a3f28'); m.li(19, 24, 28, 42, '#5a3f28'); m.li(18, 24, 9, 42, '#9a744c'); vieleck(m, [[4, 6], [10, 3], [32, 18], [28, 24]], '#b8862e'); vieleck(m, [[4, 6], [10, 3], [32, 18], [30, 19]], '#ffe49a'); m.el(6, 6, 4, 4, '#7ab4d8'); return umriss(m.c, '#241810'); }),
  totem: () => stoff('x_totem', () => { const m = mal(40, 70, 5), P = STEIN.map(hexVon); for (let i = 0; i < 3; i++) { const y = 6 + i * 20; m.re(6, y, 28, 19, P[3 - (i & 1)]); m.re(6, y, 28, 2, P[5]); m.re(6, y, 3, 19, P[4]); m.re(31, y, 3, 19, P[1]); m.re(12, y + 6, 5, 3, i ? P[0] : '#e0b45a'); m.re(23, y + 6, 5, 3, i ? P[0] : '#e0b45a'); m.re(13, y + 13, 14, 2, P[0]); } m.re(0, 10, 6, 8, P[3]); m.re(34, 10, 6, 8, P[2]); m.re(3, 64, 34, 6, P[2]); for (let i = 0; i < 12; i++) m.re(6 + m.r() * 26, 5 + m.r() * 50, 4, 2, '#437a44'); return umriss(m.c, '#16181c'); }),
  insel: () => stoff('x_insel', () => { const m = mal(56, 52, 5); m.el(28, 42, 26, 8, '#24322c'); m.el(28, 40, 24, 7, '#465a48'); m.el(24, 38, 16, 4, '#5f7458'); const P = STEIN.map(hexVon); m.re(20, 14, 16, 24, P[3]); m.re(20, 14, 4, 24, P[4]); m.re(32, 14, 4, 24, P[1]); m.re(16, 8, 24, 7, P[4]); m.re(16, 8, 24, 2, P[5]); m.re(24, 20, 8, 9, '#16262c'); m.re(26, 22, 4, 5, '#9af0dc'); for (let i = 0; i < 8; i++) m.re(18 + m.r() * 18, 8 + m.r() * 8, 4, 2, '#5f7458'); return umriss(m.c, '#141a1c'); }),
};
// ---------- Stimmung ueber dem Bild: Nebel im Moor, Dunkel im Tempel ----------
const NEBEL = document.createElement('canvas'); NEBEL.width = 240; NEBEL.height = 160;
function nebelTuch() { return stoff('nebeltuch', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'), im = x.createImageData(256, 160), rund = (a, b, g, s) => { const t = a / 256, p = rausch2(a, b, g, s), q = rausch2(a - 256, b, g, s); return p * (1 - t) + q * t; }; for (let y = 0; y < 160; y++) for (let a = 0; a < 256; a++) { const v = rund(a, y * 1.6, 46, 3) * 0.65 + rund(a, y * 2, 17, 5) * 0.35, p = (y * 256 + a) * 4, s = Math.max(0, Math.min(5, Math.floor((v - 0.28) * 11 + (RASTER4[(y & 3) * 4 + (a & 3)] / 16 - 0.5) * 0.8))); im.data[p] = 198; im.data[p + 1] = 212; im.data[p + 2] = 204; im.data[p + 3] = 26 + s * 27; } x.putImageData(im, 0, 0); return c; }); }
function lichtLoch(x, cx, cy, r) { const g = x.createRadialGradient(cx, cy, r * 0.25, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
function zeichneStimmung(k, kx, ky, dunkel) {
  if (k.region !== 'moor' && !k.tempel) return; const s = W.s, x = NEBEL.getContext('2d'), px = s.px + 8 - kx / 2, py = s.py + 4 - ky / 2; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 240, 160);
  if (k.region === 'moor') {
    const frei = !k.nebel || SP.flags[k.nebel.flag], T = nebelTuch(); x.globalAlpha = frei ? 0.55 : 0.95;
    for (const [v, dy, f] of [[0.13, 0, 1], [-0.08, 60, 0.6]]) { const o = (((bildNr * v + kx / 2 * f) % 256) + 256) % 256; x.globalAlpha *= f; for (let i = -1; i < 2; i++) x.drawImage(T, Math.round(i * 256 - o), dy ? -20 : 0, 256, dy ? 200 : 160); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; lichtLoch(x, px, py, frei ? 78 : 58);
    const an = k.nebel ? (frei ? k.nebel.laternen : W.lat || []) : []; for (const l of an) { const [a, b] = l.split(',').map(Number); lichtLoch(x, a * 16 + 8 - kx / 2, b * 16 - kx * 0 - ky / 2, 46); }
    x.globalCompositeOperation = 'source-over'; ctx.drawImage(NEBEL, 0, 0, 240, 160);
    for (const l of an) { const [a, b] = l.split(',').map(Number), cx = a * 16 + 8 - kx / 2, cy = b * 16 - 3 - ky / 2; for (const [r, al] of [[20, 0.1], [12, 0.16], [6, 0.35]]) { ctx.fillStyle = 'rgba(255,206,110,' + al + ')'; for (let j = -r; j < r; j++) { const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((j + 0.5) / r) ** 2)) * r * 2) / 2; ctx.fillRect(cx - hw, cy + j, hw * 2, 1); } } }
    for (let i = 0; i < 9; i++) { const a = ((hashI(i, 1, 3) * 300 + Math.sin(bildNr / 60 + i * 2) * 22 + bildNr * 0.05 * (i % 2 ? 1 : -1)) % 300 + 300) % 300 - 30, b = hashI(i, 2, 3) * 150 + Math.sin(bildNr / 43 + i) * 9, p = 0.5 + 0.5 * Math.sin(bildNr / 24 + i * 1.9); ctx.fillStyle = 'rgba(130,240,214,' + (0.1 + p * 0.2 + dunkel * 0.1).toFixed(3) + ')'; ctx.fillRect(a - 1.5, b - 1, 4, 3); ctx.fillStyle = 'rgba(232,255,244,' + (0.25 + p * 0.65).toFixed(3) + ')'; ctx.fillRect(a, b, 1, 1); }
    if (W.geweih > 0) { W.geweih--; const c = schattenriss(wesenBild(wesenNr('Moorgeweih')), 'geweih', '#c8ece0'); ctx.globalAlpha = Math.min(0.75, Math.sin(W.geweih / 150 * Math.PI) * 0.9); ctx.drawImage(c, 150 - W.geweih * 0.35, 22, 64, 64); ctx.globalAlpha = 1; }
  } else {
    x.fillStyle = k.tempel === 2 ? 'rgba(20,30,40,0.22)' : k.tempel === 3 ? 'rgba(6,8,20,0.8)' : 'rgba(8,12,18,0.6)'; x.fillRect(0, 0, 240, 160); x.globalCompositeOperation = 'destination-out'; lichtLoch(x, px, py, k.tempel === 3 ? 84 : 100); if (k.tempel === 3) lichtLoch(x, 9.5 * 16 - kx / 2, 36 - ky / 2, 92);
    ctx.drawImage(NEBEL, 0, 0, 240, 160);
    for (let i = 0; i < 12; i++) { const a = hashI(i, 4, 1) * 240, b = (hashI(i, 5, 1) * 160 - bildNr * 0.05 * (1 + i % 3) + 1600) % 160; ctx.fillStyle = 'rgba(240,214,140,' + (0.15 + 0.2 * Math.sin(bildNr / 30 + i)).toFixed(3) + ')'; ctx.fillRect(a, b, 1, 1); }
  }
}
function betreten(id, k) {
  SP.besucht = SP.besucht || {}; SP.besucht[id] = 1; W.lat = []; W.reim = [];
  if (k.schneise) { const soll = SP.flags['schnitt_' + id] ? '.' : 'K'; for (const [x, y] of k.schneise) if (k.z[y][x] !== soll) { k.z[y][x] = soll; k.neu = true; } }
  if (id === 'tempel1') { for (let x = 0; x < k.w; x++) if (k.z[3][x] === 'K' || (k.krypta && k.krypta.includes(x))) { k.krypta = k.krypta || []; if (!k.krypta.includes(x)) k.krypta.push(x); k.z[3][x] = SP.flags.krypta ? '_' : 'K'; } k.neu = true; }
}

// ---------- Ereignisse ----------
function maleTafel(stufe) {
  mb(stoff('grossetafel', () => formBild(480, 320, (x, y) => { const e = Math.min(x, y, 479 - x, 319 - y); if (e < 10) return mauer(x, y, 4, 0.06); if (e < 13) return STEIN[0]; if (e < 18) return STEIN[x + y < 400 ? 5 : 2]; const v = 0.44 + (rausch2(x, y, 40, 4) - 0.5) * 0.34 + (rausch2(x, y, 5, 5) - 0.5) * 0.18; return misch(tonVon(STEIN, v, x, y, 0.5), [176, 130, 66], 0.24); })), 0, 0);
  const relief = (n, cx, u, g) => { const b = wesenBild(wesenNr(n)), a = ausschnitt(b); for (const [f, d] of [['#efd9a0', 0.75], ['#2a2620', 0]]) ctx.drawImage(schattenriss(b, 'rel' + n, f), a.x, a.y, a.w, a.h, cx - a.w * g / 4 + d, u - a.h * g / 2 + d, a.w * g / 2, a.h * g / 2); };
  const G = (n, x, y, s) => { ctx.globalAlpha = stufe >= s ? 1 : 0.22; relief(...n, x, y); };
  const drei = [['Urwurz', 48], ['Tiefatem', 120], ['Gebirgon', 192]]; drei.forEach(([n, x], i) => { const an = stufe === 0 || (stufe === 1 && i === 0) || (stufe === 2 && i === 2) || (stufe === 3 && i === 1); ctx.globalAlpha = an ? 1 : 0.35; relief(n, x, 66, 0.92); if (an && stufe) { ctx.fillStyle = 'rgba(255,216,110,' + (0.35 + 0.25 * Math.sin(bildNr / 16)).toFixed(2) + ')'; ctx.fillRect(x - 26, 70, 52, 1.5); } }); ctx.globalAlpha = 1;
  if (stufe === 3) { const p = 0.6 + 0.4 * Math.sin(bildNr / 12); ctx.fillStyle = 'rgba(255,224,120,' + p.toFixed(2) + ')'; ctx.fillRect(100, 48, 3, 2); }
  ctx.fillStyle = 'rgba(42,38,32,0.7)'; ctx.fillRect(16, 76, 208, 0.75);
  ['Totemur', 'Wabenbrumm', 'Tarnelo'].forEach((n, i) => { ctx.globalAlpha = stufe === 0 || stufe === 4 ? 1 : 0.35; relief(n, 40 + i * 48, 111, 0.55); }); ctx.globalAlpha = stufe === 0 || stufe >= 5 ? 1 : 0.4;
  ctx.fillStyle = '#1c1a18'; for (let j = 0; j < 30; j++) { const hw = Math.sqrt(Math.max(0, 1 - ((j - 15) / 15) ** 2)) * 13 + (hashI(j, 1, 8) - 0.5) * 3; ctx.fillRect(196 - hw, 80 + j, hw * 2, 1); } ctx.globalAlpha = 1;
}
Object.assign(EREIGNIS, {
  async waldhueter() { await rede(['Hinter mir beginnt das Nebelmoor. Ohne Zeichen lasse ich da niemanden hinein.', 'Hol dir erst das Wimmelzeichen bei Imme. Dann reden wir noch mal.', 'Wenn du vorher Auslauf brauchst: Am Moosgarten, an der Flussaue und im Tempelhain ist genug los.'], 'Waldhüter'); },
  async nebelKreis() { ton(46, 0.5, 'triangle', 0.08); await sag('Du gehst geradeaus. Ganz sicher geradeaus. Und stehst wieder am Anfang.'); if (!SP.flags.irr_tipp) { SP.flags.irr_tipp = 1; await sag('Irgendwo im Nebel kichert etwas. Vielleicht weisen die drei Laternen den Weg. Auf dem Schild stand etwas dazu.'); } const n = W.karte.nebel; ladeKarte('irrweg', n.start[0], n.start[1], 0); },
  async moorlaterne(x, y) {
    const n = W.karte.nebel, key = x + ',' + y; if (SP.flags[n.flag]) return sag('Die Laterne brennt ruhig. Der Nebel hält Abstand.'); if (W.lat.includes(key)) return sag('Diese Laterne brennt schon.');
    if (!(await frage('Die Laterne ist kalt. Anzünden?'))) return;
    if (n.laternen[W.lat.length] !== key) { W.lat = []; ton(45, 0.4, 'sawtooth', 0.05); return sag('Pffft. Der Nebel pustet sie aus, und die anderen gleich mit. Die Reihenfolge stimmt nicht.'); }
    W.lat.push(key); ton(64 + W.lat.length * 4, 0.35, 'triangle', 0.09); if (W.lat.length < 3) return sag(W.lat.length === 1 ? 'Die Flamme spiegelt sich im Wasser. Als würde sie trinken.' : 'Die Laterne an der Bank flackert, dann wird sie ganz still. Eine fehlt noch.');
    SP.flags[n.flag] = 1; for (const t of [60, 64, 67, 72]) { ton(t, 0.3, 'triangle', 0.08); await pause(8); } await sag('Drei Lichter. Der Nebel atmet aus und legt sich hin. Der Weg nach Süden ist frei.');
  },
  async haendlerPim() { await rede('Pim mein Name, fahrender Händler! Das mit dem Fahren klappt hier nicht so. Stelzen.', 'Händler Pim'); return EREIGNIS.kraemer(); },
  async boMoor() {
    await rede(['Da bist du ja! Ich war zuerst hier. Zweimal sogar, wegen der Laternen.', 'Weißt du, ich hab mit einem von diesen Leisen geredet. Der war gar nicht so doof.', 'Er hat gefragt, warum ich sammle. Mir ist nichts eingefallen. Egal! Kampf!'], 'Bo');
    const gegen = { Knospel: 'Lohfang', Zündel: 'Welluk', Plitsch: 'Rankiro' }[SP.flags.starter] || 'Lohfang';
    const sieg = await kampf([neueKreatur(wesenNr('Federik'), 14), neueKreatur(wesenNr('Hangel'), 14), neueKreatur(wesenNr(gegen), 16)], { name: 'Bo', geld: 800, ohneStrafe: true }); heileTeam();
    await rede(sieg ? ['Hm. Schon wieder. Du denkst nach, bevor du etwas machst. Muss ich auch mal probieren.', 'Schau dir das Haus im Südwesten an. Da wohnt keiner. Aber da WAR jemand.'] : ['Ha! Siehst du! Ich bin eben doch schneller.', 'Schau dir das Haus im Südwesten an. Da wohnt keiner. Aber da WAR jemand.'], 'Bo');
    SP.flags.bo_moor = 1; W.fig = W.fig.filter(f => f.id !== 'bo_moor'); await sag('Bo rennt los. Nach drei Schritten bleibt er stehen, sieht aufs Wasser und geht langsamer weiter.');
  },
  async archivRegal() { await sag('Lauter Bücher mit leeren Rücken. Jemand hat jeden Titel sauber ausradiert.'); if (!SP.flags.archiv1) { SP.flags.archiv1 = 1; await sag('Nur einer ist noch schwach zu lesen: „Das Versprechen, Band 1 von 3“. Die Seiten darin sind weiß.'); } },
  async archivKorb() { if (SP.flags.archiv2) return sag('Radiergummikrümel. Eine erstaunliche Menge.'); SP.flags.archiv2 = 1; gib('goldsiegel', 1); await sag('Ein Korb voller Radiergummikrümel. Ganz unten klebt ein Zettel:'); await rede(['„Moorlager wird aufgelöst. Alles ins Archiv, Stufenland, hinter das dritte lachende Gesicht.“', '„Bitte leise umziehen. Danke. Die Leisen.“'], 'Zettel'); await sag('Darunter liegt ein vergessenes Goldsiegel.'); },
  async treppenWaechter() { await rede(['Die Treppe ins Stufenland wird gerade gezählt. Niemand darf drauf, sonst fangen sie von vorn an.', 'Komm später wieder. Bis dahin ist hier Schluss.'], 'Treppenwächter'); },
  async insel() { if (SP.flags.insel) return sag('In der Nische glimmt ein kleines Licht. Der Stein ist warm.'); await sag('Ein alter Schrein mitten im See. In der Nische glimmt ein Licht. Du beugst dich vor.'); W.geweih = 150; for (const t of [57, 64, 69]) { ton(t, 0.7, 'triangle', 0.06); await pause(26); } await pause(80); SP.flags.insel = 1; const nr = wesenNr('Moorgeweih'); SP.gesehen[nr] = 1; await sag('Etwas Großes geht durch den Nebel. In seinem Geweih hängen Lichter wie Träume. Es sieht dich an. Dann ist da nur noch Nebel.'); await sag('Die Chronik erhält eine Skizze: Moorgeweih.'); },
  async schneise() {
    const g = WEGKUENSTE[0], k = W.karte; if (SP.zeichen.length < g.ab) return rede(['Dichte Ranken versperren den Weg. Dahinter raschelt etwas.', 'Dafür brauchst du die Wegkunst Schneise. Die bekommst du mit dem ersten Hallenzeichen.'], '');
    const wer = SP.team.find(q => q.kp > 0 && g.kann(WESEN[q.nr])); if (!wer) return sag('Dichte Ranken. Für die Schneise brauchst du eine Kreatur mit Klauen oder Klingen im Team. In der Statusseite steht, wer das kann.');
    if (!(await frage('Dichte Ranken. Soll ' + wesenName(wer) + ' sie mit Schneise durchtrennen?'))) return;
    for (let i = 0; i < 4; i++) { ton(80 - i * 4, 0.09, 'sawtooth', 0.05); await pause(9); } SP.flags['schnitt_' + k.id] = 1; for (const [x, y] of k.schneise) k.z[y][x] = '.'; k.neu = true; await sag('Ratsch! ' + wesenName(wer) + ' schüttelt sich die Blätter aus dem Gesicht. Der Weg ist frei.');
  },
  async farnwedel() {
    const nr = wesenNr('Farnwedel'); if (SP.gebunden[nr] || SP.flags.farnwedel) return sag('Ein Busch. Diesmal wirklich nur ein Busch.'); if (!(await frage('Ein auffällig großer Busch. Er atmet. Anstupsen?'))) return;
    ton(45, 0.5, 'sawtooth', 0.06); await sag('Der Busch hebt den Kopf. Weit oben. Sehr weit oben.'); const sieg = await kampf([neueKreatur(nr, 13)], { wild: true }); if (SP.gebunden[nr]) await sag('Ilva hatte recht: ein Farnwedel. Sie wird begeistert sein.'); else if (sieg) { SP.flags.farnwedel = 1; await sag('Farnwedel stapft beleidigt davon.'); }
  },
  // Tempel
  async tempelwurzeln() {
    if (SP.flags.krypta) return sag('Die Wurzeln haben sich zurückgezogen.');
    const wer = SP.zeichen.length ? SP.team.find(q => q.kp > 0 && WEGKUENSTE[0].kann(WESEN[q.nr])) : null;
    if (wer && (await frage('Dicke Wurzeln versperren den Durchgang. Soll ' + wesenName(wer) + ' Schneise versuchen?'))) { for (let i = 0; i < 3; i++) { ton(76 - i * 5, 0.09, 'sawtooth', 0.05); await pause(9); } await sag('Ratsch! Aber die Wurzeln wachsen sofort wieder zusammen. Das sind keine gewöhnlichen Ranken. Hier hilft keine Klinge.'); }
    else await sag('Wurzeln, dick wie Arme, halten den Durchgang geschlossen. Sie bewegen sich ganz leicht, als würden sie atmen.');
    await sag('In den Stein daneben ist etwas geritzt: „Links gähnt, rechts lacht, die Mitte wacht.“'); await sag('In der Halle stehen drei steinerne Gesichter. Vielleicht wollen sie in dieser Reihenfolge berührt werden.');
  },
  async gesicht(x, y) {
    const k = W.karte, g = k.gesichter.find(q => q[0] === x && q[1] === y)[2], text = { L: 'Ein steinernes Gesicht. Sein Mund steht weit offen, es gähnt.', R: 'Ein steinernes Gesicht. Es lacht über etwas, das sehr lange her ist.', M: 'Ein steinernes Gesicht. Es tut nichts. Es schaut dich an.' }[g];
    if (SP.flags.krypta) return sag(text + ' Seine Augen glühen.'); if (W.reim.includes(g)) return sag('Die Augen dieses Gesichts glühen schon.'); if (!(await frage(text + ' Berühren?'))) return;
    if ('LRM'[W.reim.length] !== g) { W.reim = []; k.neu = true; ton(42, 0.4, 'square', 0.06); return sag('Es knirscht. Alle Augen erlöschen. Links, rechts, Mitte. Wie war das noch mit dem Kinderreim?'); }
    W.reim.push(g); k.neu = true; ton({ L: 57, R: 64, M: 69 }[g], 0.5, 'triangle', 0.09); if (W.reim.length < 3) return sag(g === 'L' ? 'Links gähnt. Die Augen des Gesichts beginnen zu glühen.' : 'Rechts lacht. Irgendwo tief unten antwortet ein Ton.');
    SP.flags.krypta = 1; for (let i = 0; i < 6; i++) { ton(36 + i, 0.25, 'sawtooth', 0.05); await pause(10); } k.z[3] = k.z[3].map(c => c === 'K' ? '_' : c); k.neu = true; await sag('Die Mitte wacht. Der Boden zittert, und die Wurzeln ziehen sich zurück wie jemand, der höflich Platz macht. Dahinter führt eine Treppe nach unten.');
  },
  async fernrohr() {
    await sag('Ein altes Fernrohr. Es zeigt nach Osten, auf den Hügel mit dem kleinen Dorf.');
    let t = 0; await fenster({ merk: 'text:fernrohr', zeichne() {
      t++; ctx.fillStyle = '#0a0a0e'; ctx.fillRect(0, 0, 240, 160); ctx.save(); ctx.beginPath(); ctx.arc(120, 72, 66, 0, 7); ctx.clip(); ctx.fillStyle = '#a6dcf4'; ctx.fillRect(40, 0, 160, 80); ctx.fillStyle = '#e8f6e4'; ctx.fillRect(40, 50, 160, 40); const heb = Math.round(Math.sin(t / 70) * 6) / 2;
      ctx.fillStyle = '#5a8a64'; for (let i = 0; i < 80; i++) { const h = Math.sqrt(1 - ((i - 40) / 40) ** 2) * 34; ctx.fillRect(80 + i, 92 - h - heb, 1, h + 20); } ctx.fillStyle = '#7ab070'; for (let i = 6; i < 60; i++) { const h = Math.sqrt(1 - ((i - 40) / 40) ** 2) * 34; ctx.fillRect(80 + i, 92 - h - heb, 1, 3); }
      baueBaeume(); for (const [x, y] of [[84, 82], [96, 70], [138, 67], [150, 78]]) ctx.drawImage(BAUM[0][x % 4], x, y - 28 - heb, 14, 20); for (const [x, y, f] of [[108, 60, '#c85040'], [118, 57, '#3a7ac0'], [128, 60, '#e0b040']]) { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x, y - heb, 7, 5); ctx.fillStyle = f; ctx.fillRect(x - 1, y - 3 - heb, 9, 3); }
      for (let i = 0; i < 9; i++) ctx.drawImage(BAUM[1][(i * 3) % 8], 44 + i * 16, 84 + (i % 2) * 5, 34, 46); ctx.restore(); ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(120, 72, 67, 0, 7); ctx.stroke(); if (t > 60) tx('A', 228, 148, { g: 7, c: '#d8bc94' });
    }, taste(k) { if (t > 40 && (k === 'a' || k === 'b')) this.fertig(); } });
    await sag('Ein friedliches Dorf auf einem Hügel. Rauch steigt aus den Schornsteinen.'); await sag('Dann hebt sich der Hügel. Ganz langsam. Und senkt sich wieder. Wie beim Atmen.'); if (!SP.flags.fernrohr) { SP.flags.fernrohr = 1; gib('silbersiegel', 2); await sag('Am Fernrohr hängt ein Beutel mit 2 Silbersiegeln. „Fürs Hinsehen“, steht darauf.'); }
  },
  async tafel() {
    let s = 0; await mitKulisse(() => maleTafel(s), async () => {
      const z = async (n, t) => { s = n; ton(48 + n * 3, 0.6, 'triangle', 0.06); await rede(t, 'Die große Tafel'); };
      await z(0, ['Die Wand ist größer als ein Haus. Drei riesige Gestalten sind darin eingehauen, darunter drei kleinere.', 'Die Schrift ist uralt. Trotzdem verstehst du sie. Als hättest du sie nur vergessen.']);
      await z(1, '„Links gähnt der Erste. URWURZ liegt unter dem Wald, und der Wald hält ihn für Erde. Baut leise auf ihm.“'); await z(2, '„Rechts lacht der Zweite. GEBIRGON liegt um den Berg, und alle steigen über ihn hinweg. Das findet er lustig.“');
      await z(3, ['„Die Mitte wacht.“', 'Mehr steht da nicht. Zwei der drei Gestalten haben geschlossene Augen. Die mittlere nicht.']);
      await z(4, ['„Drei hüten den Schlaf des Ersten: TOTEMUR, der schweigt. WABENBRUMM, die summt. TARNELO, den keiner sieht.“', '„Wer ihnen begegnet, soll sich setzen und zuhören.“']);
      await z(5, ['Unten rechts fehlt eine Gestalt. Jemand hat sie nicht zerschlagen, sondern ganz vorsichtig herausgelöst.', 'Am Rand steht noch der Anfang eines Satzes: „Und wir haben versprochen, dass wir“', 'Der Rest ist ausradiert.']);
    });
    if (!SP.flags.tafel) { SP.flags.tafel = 1; for (const n of ['Urwurz', 'Gebirgon', 'Tiefatem', 'Totemur', 'Wabenbrumm', 'Tarnelo']) SP.gesehen[wesenNr(n)] = 1; await sag('Die Chronik blättert von allein um. Sechs neue Skizzen sind darin.'); await sag('Aus einer Fuge rutscht ein Zettel. Du kennst die Handschrift.'); await rede(['„Nur EINMAL angestupst. Ganz leicht! Zählt das? Das zählt nicht.“', 'Die Kritzelei daneben zeigt ein riesiges Auge. Und einen grünen Hut, der sehr schnell wegrennt.'], 'Zettel von Ilva?'); await sag('Hinter dir knirscht Stein. Das Totem unten rechts hat die Augen geöffnet.'); }
  },
  async totem() {
    const nr = wesenNr('Totemur'); if (SP.gebunden[nr]) return sag('Nur noch ein leerer Sockel, warm wie ein Stuhl, von dem gerade jemand aufgestanden ist.'); if (!SP.flags.tafel) return sag('Ein Totem aus drei Gesichtern. Alle drei tun so, als würden sie schlafen.');
    if (!(await frage('Totemur sieht dich an. Er wirkt sehr stark. Näher treten?'))) return sag('Er wartet. Darin ist er gut.');
    ton(38, 0.8, 'sawtooth', 0.07); await sag('Totemur erhebt sich!'); await kampf([neueKreatur(nr, 16)], { wild: true, lied: 'halle' }); if (SP.gebunden[nr]) await sag('Totemur schweigt. Aber er schweigt jetzt auf deiner Seite.');
  },
});

// ---------- Die Karte ----------
const KARTEN_ORTE = {      // Stelle auf dem Blatt, Art, Name
  moosgarten: [96, 24, 'wild'], wurzelheim: [56, 34, 'dorf'], farnpfad: [58, 56, 'wild'], flussaue: [112, 60, 'fluss'], lianenfurt: [70, 78, 'dorf'], dickichtweg: [58, 99, 'wild'], tempelhain: [22, 90, 'tempel'], blaetterdach: [76, 118, 'dorf'],
  verwachsen: [27, 116, 'wild'], irrweg: [112, 117, 'moor'], stelzenried: [136, 98, 'dorf'], schilfsee: [138, 124, 'moor'],
};
const KARTEN_WEGE = [['moosgarten', 'wurzelheim'], ['wurzelheim', 'farnpfad'], ['farnpfad', 'lianenfurt'], ['flussaue', 'lianenfurt'], ['lianenfurt', 'dickichtweg'], ['dickichtweg', 'tempelhain'], ['dickichtweg', 'blaetterdach'], ['dickichtweg', 'verwachsen'], ['blaetterdach', 'irrweg'], ['irrweg', 'stelzenried'], ['stelzenried', 'schilfsee']];
function ortAussen(id) { const gesehen = new Set(); while (id && !KARTEN_ORTE[id] && !gesehen.has(id)) { gesehen.add(id); const t = KARTEN[id].tore || []; id = (t.find(q => KARTEN_ORTE[q[2]]) || t.find(q => !gesehen.has(q[2])) || [])[2]; } return id; }
function kartenZeichen(art) {
  return stoff('kz' + art, () => { const m = mal(28, 28, 2); if (art === 'dorf') { vieleck(m, [[2, 14], [10, 5], [18, 14]], '#c85040'); vieleck(m, [[2, 14], [10, 5], [11, 6], [6, 14]], '#e87a5a'); m.re(4, 14, 12, 9, '#f4e6c4'); m.re(8, 17, 4, 6, '#6a4426'); vieleck(m, [[13, 17], [19, 10], [26, 17]], '#4a8ac0'); m.re(15, 17, 9, 7, '#e8d4a8'); m.re(18, 19, 3, 5, '#6a4426'); }
    else if (art === 'tempel') { for (let i = 0; i < 4; i++) { m.re(2 + i * 3, 20 - i * 5, 24 - i * 6, 5, '#969a86'); m.re(2 + i * 3, 20 - i * 5, 24 - i * 6, 1, '#d8d8bc'); } m.re(12, 6, 4, 19, '#565c58'); m.re(3, 21, 5, 2, '#437a44'); m.re(18, 11, 4, 2, '#437a44'); }
    else if (art === 'moor') { m.el(14, 20, 12, 5, '#486c68'); m.el(12, 19, 6, 2, '#86aca0'); for (const x of [6, 10, 18, 21]) { m.re(x, 7 + x % 4, 1, 12, '#7a7a3c'); m.re(x - 1, 5 + x % 4, 3, 5, '#6a4426'); } }
    else { if (art === 'fluss') { m.el(14, 21, 12, 4, '#3a8eb8'); m.re(6, 20, 8, 1, '#a8e0f0'); } for (const [x, y] of [[8, 13], [19, 12], [14, 17]]) { m.re(x - 1, y + 4, 3, 5, '#6a4426'); m.el(x, y, 6, 6, '#2f7a48'); m.el(x - 1, y - 2, 4, 3, '#68b45c'); } } return umriss(m.c, '#3a2618'); });
}
function kartenMenue() {
  const B = SP.besucht = SP.besucht || {}; if (SP.flags.starter) B.wurzelheim = 1; if (SP.flags.zeichen1) for (const n of ['farnpfad', 'lianenfurt', 'dickichtweg', 'blaetterdach']) B[n] = 1;
  const ids = Object.keys(KARTEN_ORTE), hier = ortAussen(W.karte.id); let i = Math.max(0, ids.indexOf(hier)); const nahe = (id) => B[id] || KARTEN_WEGE.some(w => (w[0] === id && B[w[1]]) || (w[1] === id && B[w[0]])), da = ids.filter(nahe); i = Math.max(0, da.indexOf(hier));
  return fenster({
    merk: 'karte', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(3), 0, 0); mb(pergament(310, 288, 61), 4, 12); mt('Karte', 8, 1, { fett: true }); mb(pergament(158, 288, 62), 160, 12);
      const wolke = (cx, cy, rx, ry, f) => { ctx.fillStyle = f; for (let j = -ry; j < ry; j++) { const hw = Math.sqrt(1 - ((j + 0.5) / ry) ** 2) * rx + Math.sin(j * 0.9) * 2; ctx.fillRect(cx - hw, cy + j, hw * 2, 1); } };
      wolke(66, 74, 54, 56, 'rgba(90,150,80,0.2)'); if (da.includes('irrweg')) wolke(130, 116, 22, 30, 'rgba(70,110,110,0.22)'); tx('Grünwirr', 13, 16, { g: 7, c: '#4a7a4a' }); if (da.includes('irrweg')) tx('Nebelmoor', 104, 84, { g: 6, c: '#4a7072' });
      for (const [a, b] of KARTEN_WEGE) if (da.includes(a) && da.includes(b)) { const p = KARTEN_ORTE[a], q = KARTEN_ORTE[b], n = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 4); ctx.fillStyle = B[a] && B[b] ? '#8a4a2a' : 'rgba(138,74,42,0.35)'; for (let k = 1; k < n; k++) ctx.fillRect(Math.round((p[0] + (q[0] - p[0]) * k / n) * 2) / 2, Math.round((p[1] + (q[1] - p[1]) * k / n) * 2) / 2, 1.5, 1.5); }
      da.forEach((id, n) => { const o = KARTEN_ORTE[id], z = kartenZeichen(o[2]); ctx.drawImage(B[id] ? z : schattenriss(z, 'kz' + o[2], '#b89468'), o[0] - 7, o[1] - 8, 14, 14); if (!B[id]) tx('?', o[0], o[1] - 5, { a: 'center', g: 8, fett: true, c: '#fff4d8' }); if (n === i) goldRahmen(o[0] - 9, o[1] - 10, 18, 18); if (id === hier && (bildNr >> 4) % 2) { ctx.fillStyle = '#2a1a16'; ctx.fillRect(o[0] - 2.5, o[1] - 16, 5, 5); ctx.fillStyle = '#e8483a'; ctx.fillRect(o[0] - 2, o[1] - 15.5, 4, 4); ctx.fillRect(o[0] - 1, o[1] - 11.5, 2, 2); } });
      const id = da[i], k = KARTEN[id], X = 166; if (!B[id]) { tx('Unbekannt', X, 18, { fett: true, c: TINTE }); umbruch('Hier warst du noch nicht. Ein Weg führt hin.', 66, 7).forEach((t, q) => tx(t, X, 32 + q * 10, { g: 7, c: TINTE2 })); return; }
      umbruch(k.titel, 66, 8).forEach((t, q) => tx(t, X, 17 + q * 10, { fett: true, c: TINTE })); if (id === hier) tx('Du bist hier', X, 29, { g: 6, c: '#b83a2c' }); strich(X, 39, 66);
      if (k.wesen) { const A = [...new Set(k.wesen.arten.map(a => a[0]))]; tx('Wesen hier', X, 41, { g: 6, c: TINTE2 }); A.slice(0, 12).forEach((n, q) => { const nr = wesenNr(n), x = X + 8 + (q % 3) * 22, y = 72 + Math.floor(q / 3) * 23; miniMitte(nr, x + 3, y, false, SP.gebunden[nr] ? '' : SP.gesehen[nr] ? 'skizze' : 'riss'); }); tx(A.filter(n => SP.gebunden[wesenNr(n)]).length + ' von ' + A.length + ' gebunden', X, 144, { g: 6, c: TINTE }); }
      else { const h = (k.tore || []).map(t => KARTEN[t[2]].titel).filter((t, q, l) => !KARTEN_ORTE[k.tore[q][2]] && l.indexOf(t) === q); tx('Hier gibt es', X, 41, { g: 6, c: TINTE2 }); h.slice(0, 7).forEach((t, q) => tx(passend(t, 66, 7), X, 51 + q * 11, { g: 7, c: TINTE })); }
    },
    tipp(px, py) { let b = null; da.forEach((id, n) => { const o = KARTEN_ORTE[id], d = Math.hypot(px - o[0], py - o[1]); if (d < 13 && (!b || d < b[0])) b = [d, n]; }); if (b) { i = b[1]; klick(); } },
    taste(k) { if (k === 'b' || k === 'm') return this.fertig(); const R = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]; if (!R) return; const p = KARTEN_ORTE[da[i]]; let b = null; da.forEach((id, n) => { const o = KARTEN_ORTE[id], a = (o[0] - p[0]) * R[0] + (o[1] - p[1]) * R[1], q = Math.abs((o[0] - p[0]) * R[1]) + Math.abs((o[1] - p[1]) * R[0]); if (n !== i && a > 2 && a + 0.1 > q * 0.45) { const w = a + q * 1.6; if (!b || w < b[0]) b = [w, n]; } }); if (b) { i = b[1]; ton(76, 0.03, 'square', 0.03); } },
  });
}
SYMBOL_MALER.karte = (m) => { vieleck(m, [[4, 10], [16, 5], [30, 10], [44, 5], [44, 37], [30, 42], [16, 37], [4, 42]], '#f0dca8'); vieleck(m, [[16, 5], [30, 10], [30, 42], [16, 37]], '#d8bc80'); m.li(16, 5, 16, 37, '#a8844c'); m.li(30, 10, 30, 42, '#a8844c'); m.el(11, 18, 5, 5, '#5aa050'); m.el(36, 30, 6, 5, '#5a9ab0'); for (const [x, y] of [[12, 28], [16, 30], [20, 28], [24, 25], [28, 22], [32, 19]]) m.re(x, y, 2, 2, '#b83a2c'); m.li(34, 11, 40, 17, '#b83a2c'); m.li(40, 11, 34, 17, '#b83a2c'); m.li(35, 11, 41, 17, '#b83a2c'); m.li(41, 11, 35, 17, '#b83a2c'); };
