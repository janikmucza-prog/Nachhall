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
// Aus einer sonnigen Stube wird ein verlassener Raum: ausgeblichen, dazu Pfuetzen und Moos (nass) oder Loecher, Zettel und Spinnweben (staub)
function verfallen(bild, k) {
  const nass = k.verfall === 'nass', viele = Array.isArray(bild), aus = (viele ? bild : [bild]).map(c => {
    const X = c.getContext('2d'), im = X.getImageData(0, 0, c.width, c.height), d = im.data, ton = nass ? [54, 122, 128] : [104, 92, 84];
    for (let i = 0; i < d.length; i += 4) {
      const q = i >> 2, x = q % c.width, y = (q / c.width) | 0, g = d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15, boden = !'|k'.includes((k.z[y >> 5] || [])[x >> 5] || '|'), moos = nass && rausch2(x, y, 16, 5) + (boden ? 0 : 0.08) > 0.7, f = nass ? 0.62 : 0.6;
      const l = moos ? MOOS[1 + ((rausch2(x, y, 3, 6) * 2.6) | 0)] : null; for (let j = 0; j < 3; j++) { const v = d[i + j] * 0.42 + g * 0.58; d[i + j] = l ? l[j] * (0.6 + g / 400) : (v * 0.62 + ton[j] * (g / 255) * 0.62) * (f + 0.12); }
    }
    X.putImageData(im, 0, 0); const m = malAuf(X, 31), W1 = c.width, H1 = c.height;
    if (nass) for (const [x, y, a, b] of [[84, 146, 30, 9], [196, 150, 34, 10], [230, 74, 20, 6], [140, 86, 18, 5], [118, 182, 16, 4]]) { m.el(x, y, a, b, '#1f4a54'); m.el(x, y + 1, a - 2, b - 2, '#2f6a72'); m.re(x - a * 0.5, y - b * 0.3, a * 0.5, 1, '#8ed0cc'); m.re(x + a * 0.1, y + b * 0.3, a * 0.4, 1, '#5aa4a4'); }
    else {
      for (const [x, y, a] of [[70, 150, 22], [206, 118, 28], [176, 172, 18]]) { m.re(x, y, a, 7, '#120e10'); m.re(x + 4, y + 7, a - 9, 6, '#120e10'); m.re(x, y - 1, a, 1, '#6a5a50'); m.re(x + a * 0.3, y, 3, 4, '#5a4a40'); }
      for (let i = 0; i < 16; i++) { const x = 40 + m.r() * 200, y = 72 + m.r() * 108; m.re(x, y, 7, 5, i % 3 ? '#b8ae98' : '#9a9282'); m.re(x + 1, y + 1, 4, 1, '#6a6258'); m.re(x + 1, y + 3, 3, 1, '#6a6258'); }
      for (const [x0, s1] of [[33, 1], [W1 - 34, -1]]) for (let i = 0; i < 5; i++) { m.li(x0, 33, x0 + s1 * (6 + i * 7), 33 + (30 - i * 7), '#a8a49c'); if (i < 4) m.li(x0 + s1 * (4 + i * 6), 33 + (22 - i * 5), x0 + s1 * (9 + i * 6), 33 + (17 - i * 5), '#8a867e'); }
    }
    const v = X.createRadialGradient(W1 / 2, H1 / 2, 50, W1 / 2, H1 / 2, W1 * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, nass ? 'rgba(4,20,28,0.6)' : 'rgba(12,8,10,0.6)'); X.fillStyle = v; X.fillRect(0, 0, W1, H1); return c;
  });
  return viele ? aus : aus[0];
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
  const altInnen = innenBild; innenBild = function (k) { return k.tempel ? tempelBoden(k) : k.verfall ? verfallen(altInnen(k), k) : altInnen(k); };
  const altTeile = kartenTeile; kartenTeile = function (k) {
    if (k.teile && !k.neu) return k.teile; const vor = MOOR; MOOR = k.region === 'moor'; const erst = !k.teile, t = altTeile(k); MOOR = vor;
    if (k.region === 'moor') {
      if (erst) t.boden = t.boden.map(c => umfaerben(c, (r, g, b, x, y) => { const f = k.z[(y / K2) | 0][(x / K2) | 0]; const steg = f === 'B' || (k.titel === 'Stelzenried' && (f === 'l' || f === 'M')); return steg ? MOOR_TON.holz : g >= r && g >= b ? (f === ',' && !grasRand(k, x, y) ? MOOR_TON.schilf : MOOR_TON.gras) : b > r ? MOOR_TON.wasser : MOOR_TON.erde; }));
      for (const o of t.dinge) if (o.b && !o.baum && (!o.fenster || k.wasser)) { if (o.b.width < 60) o.b = moorBild(o.b, 'gras'); else if (k.wasser) { const alt = o.b; o.licht = []; delete o.fenster; o.b = stoff('altried' + alt.width + 'x' + alt.height, () => umfaerben(alt, (r, g, b, x, y) => b > r ? MOOR_TON.wasser : rausch2(x, y, 9, 4) > 0.62 ? MOOR_TON.gras : MOOR_TON.holz)); } }
    }
    for (const e of k.extras || []) { const b = EXTRA_BILD[e.bild](e, k); if (!b) continue; const g = e.mitte !== undefined ? [e.x * K2 + e.mitte, 0] : e.bild === 'tempel' ? [e.x * K2 + 112, 24] : e.bild === 'tafel' ? [e.x * K2 + 144, 0] : [e.x * K2 + 16, 0]; t.dinge.push({ extra: true, x: g[0] - (b.width >> 1), y: e.y * K2 + (e.bild === 'tempel' ? 2 : e.vor || 30), t: (e.y + 1) * K2 - b.height, b }); }
    for (const [n, x, y] of k.deko || []) { const b = EXTRA_BILD[n](); t.dinge.push({ extra: true, x: x * K2 + 16 - (b.width >> 1), y: n === 'spur' ? y * K2 - 20 : y * K2 + 30, t: (y + 1) * K2 - b.height, b }); }
    if (k.tempel) saeulen(k, t.dinge);
    return t;
  };
  const altZeichne = zeichneKarte; zeichneKarte = function (X, k, ...r) { const vor = MOOR; MOOR = k.region === 'moor'; try { altZeichne(X, k, ...r); } finally { MOOR = vor; } };
  const altAtmo = zeichneAtmo; zeichneAtmo = function (d) { if (W.karte.region !== 'moor') altAtmo(d); };
  const altHinter = kampfHintergrund; kampfHintergrund = function (n) {
    const c = altHinter(n), art = modus !== 'titel' && W ? (W.karte.region === 'moor' ? 'moor' : W.karte.tempel > 3 ? 'turm' : W.karte.tempel ? 'tempel' : '') : ''; if (!art) return c;
    return stoff('kampf' + art + (n ? 'n' : ''), () => {
      if (art === 'moor') { const m = umfaerben(c, (r, g, b, x, y) => y < 60 ? MOOR_TON.wasser.map(q => misch(q, n ? [60, 70, 110] : [196, 206, 196], 0.6)) : MOOR_TON.gras), x = m.getContext('2d'); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(200,214,204,' + (n ? 0.05 : 0.1) + ')'; const y = 90 + i * 9; x.fillRect(0, y + Math.round(Math.sin(i * 2) * 4), 480, 14); } x.drawImage(toterBaum(1), 20, 48); x.drawImage(toterBaum(3), 240, 40); return m; }
      const m = mal(480, 232, 8); m.x.drawImage(formBild(480, 232, (x, y) => y < 108 ? mauer(x, y, 5, 0) : y < 112 ? STEIN[0] : platte(x, Math.round((y - 112) * 1.7), 3)), 0, 0); for (const x of [40, 200, 424]) m.x.drawImage(saeule(1), x, 0, 44, 120); if (art === 'turm') { m.x.fillStyle = 'rgba(14,84,98,0.42)'; m.x.fillRect(0, 0, 480, 232); for (let i = 0; i < 40; i++) m.re(m.r() * 478, m.r() * 150, 1 + i % 2, 1 + i % 2, '#9ad4d4'); } kampfPodest(m.x, 356, 124, 92, 18, true); kampfPodest(m.x, 120, 228, 116, 24, true); return m.c;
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
      if (f === '=') { const tief = (k.tore.find(t => t[0] === x && t[1] === y) || [])[2] === 'tempel3' || k.tempel === 2 || (k.tempel === 4) || (k.tempel === 5 && y < 3); for (let i = 0; i < 6; i++) { const e = tief ? i * 2 : 0, h = tief ? 5 - i : i; m.re(a + 2 + e / 2, b + 2 + i * 5, 28 - e, 5, hexVon(STEIN[Math.max(0, Math.min(5, h))])); m.re(a + 2 + e / 2, b + 2 + i * 5, 28 - e, 1, hexVon(STEIN[Math.min(5, h + 1)])); } }
      if (f === 'm') { const T = k.tempel > 3 ? ['#7fb4ae', '#4f8c88', '#b8dcd4'] : ['#e8e4b8', '#c8dc94', '#fffbe0']; m.re(a, b, 32, 32, T[0]); m.re(a, b + 10, 32, 22, T[1]); m.re(a, b, 32, 2, T[2]); }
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
function glockenBild(n) {                          // 1 klein und golden, 2 dick, 3 gesprungen, 4 gruen angelaufen
  return stoff('x_glocke' + n, () => { const F = { 1: ['#8a5f20', '#d8a83a', '#ffe9a0'], 2: ['#5a4030', '#9a744c', '#d8b080'], 3: ['#3c4048', '#747a84', '#b4bac4'], 4: ['#1f5a52', '#3f9a86', '#a0e8d0'] }[n], w = { 1: 9, 2: 16, 3: 13, 4: 12 }[n], h = { 1: 15, 2: 24, 3: 21, 4: 20 }[n], m = mal(48, 60, n); m.re(4, 6, 4, 52, '#4a3428'); m.re(40, 6, 4, 52, '#4a3428'); m.re(2, 4, 44, 5, '#6a4a34'); m.re(2, 4, 44, 1, '#94704a'); m.re(23, 9, 2, 6, '#8a8a94'); const y = 14;
    vieleck(m, [[24 - w * 0.5, y], [24 + w * 0.5, y], [24 + w * 0.7, y + h * 0.6], [24 + w, y + h], [24 - w, y + h], [24 - w * 0.7, y + h * 0.6]], F[1]); vieleck(m, [[24 - w * 0.5, y], [24 - w * 0.1, y], [24 - w * 0.35, y + h], [24 - w, y + h], [24 - w * 0.7, y + h * 0.6]], F[2]); vieleck(m, [[24 + w * 0.35, y], [24 + w * 0.5, y], [24 + w * 0.7, y + h * 0.6], [24 + w, y + h], [24 + w * 0.6, y + h]], F[0]); m.re(24 - w - 1, y + h - 2, w * 2 + 2, 3, F[0]); if (n !== 3) m.el(24, y + h + 3, 2.6, 2.6, F[0]); else { m.li(28, y + 3, 25, y + 9, '#16181c'); m.li(25, y + 9, 30, y + 15, '#16181c'); m.li(30, y + 15, 27, y + h, '#16181c'); } return umriss(m.c, '#101a1e'); });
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
  glocke1: () => glockenBild(1), glocke2: () => glockenBild(2), glocke3: () => glockenBild(3), glocke4: () => glockenBild(4),
  spruch: () => stoff('x_spruch', () => { const m = mal(76, 46, 4), P = STEIN.map(hexVon); m.re(2, 2, 72, 40, P[3]); m.re(2, 2, 72, 3, P[5]); m.re(2, 2, 3, 40, P[4]); m.re(71, 2, 3, 40, P[1]); m.re(2, 39, 72, 3, P[1]); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) glyphe(m, 9 + i * 16, 8 + j * 11, i * 3 + j * 7 + 2, j === 2 ? '#e0b45a' : P[0]); for (let i = 0; i < 9; i++) m.re(4 + m.r() * 62, 3 + m.r() * 32, 5, 2, '#437a44'); return umriss(m.c, '#101a1e'); }),
  namenwand: () => stoff('x_namen', () => { const c = formBild(290, 92, (x, y) => { const e = Math.min(x, 289 - x, y, 91 - y); if (e < 1) return STEIN[0]; if (e < 6) return e < 3 ? STEIN[5] : STEIN[3]; if (e < 8) return STEIN[0]; const v = 0.4 + (rausch2(x, y, 20, 8) - 0.5) * 0.3 + (rausch2(x, y, 4, 9) - 0.5) * 0.2; return misch(tonVon(STEIN, v, x, y, 0.5), [40, 110, 130], 0.24); }), m = malAuf(c.getContext('2d'), 9, c); for (let j = 0; j < 6; j++) for (let i = 0; i < 17; i++) { const weg = hashI(i, j, 5); if (weg < 0.3) { m.re(14 + i * 15.6, 13 + j * 12, 11, 9, '#7d8a84'); m.re(14 + i * 15.6, 13 + j * 12, 11, 1, '#98a69e'); } else glyphe(m, 14 + i * 15.6, 13 + j * 12, i * 5 + j * 3, weg > 0.9 ? '#9af0dc' : '#20303a'); } return umriss(c, '#101a1e'); }),
  dach: () => stoff('x_dach', () => { const m = mal(84, 50, 9); vieleck(m, [[4, 42], [20, 10], [64, 10], [80, 42]], '#4a3a3a'); vieleck(m, [[4, 42], [20, 10], [42, 10], [42, 42]], '#5e4a46'); for (let y = 14; y < 42; y += 5) for (let x = 6; x < 78; x += 6) { const e = 4 + (42 - y) * 0.5; if (x > e && x < 84 - e && m.r() > 0.12) { m.re(x + (y % 2) * 3, y, 5, 4, ['#6e5650', '#5a4642', '#7e655c'][Math.floor(m.r() * 3)]); m.re(x + (y % 2) * 3, y, 5, 1, '#947a6c'); } } m.re(19, 8, 46, 3, '#8a7060'); for (const [x, y, a] of [[30, 24, 5], [56, 30, 4]]) { m.el(x, y, a, a * 0.7, '#16262c'); } for (let i = 0; i < 16; i++) m.re(10 + m.r() * 60, 12 + m.r() * 26, 5, 2, i % 2 ? '#465a48' : '#5f7458'); for (let i = 0; i < 7; i++) m.re(2 + i * 11, 42 + (i % 2), 10, 2, '#86aca0'); return umriss(m.c, '#141a1c'); }),
  schornstein: () => stoff('x_schorn', () => { const m = mal(30, 44, 4); m.re(8, 8, 14, 32, '#6e5650'); m.re(8, 8, 4, 32, '#8a7060'); m.re(18, 8, 4, 32, '#4a3a3a'); for (let y = 12; y < 40; y += 5) m.re(8, y, 14, 1, '#4a3a3a'); m.re(6, 5, 18, 5, '#947a6c'); m.re(6, 5, 18, 1, '#c0a890'); for (let i = 0; i < 5; i++) m.re(8 + m.r() * 11, 10 + m.r() * 26, 4, 2, '#5f7458'); m.re(2, 39, 26, 2, '#86aca0'); return umriss(m.c, '#141a1c'); }),
  turm: () => stoff('x_turm', () => { const c = formBild(100, 168, (x, y) => { const mx = Math.abs(x - 50); if (y > 66 && mx < 34) { if (mx < 11 && y > 132 - Math.sqrt(Math.max(0, 121 - mx * mx)) * 1.1) return y > 160 ? STEIN[1] : [14, 20, 24]; if (mx < 5 && y > 84 && y < 104) return [16, 38, 44]; return mauer(x, y + 200, 21, 0.1); } if (y > 34 && y <= 66 && mx < 30) { if (mx > 23 || y > 61 || y < 38) return y > 61 ? STEIN[y < 63 ? 5 : 3] : STEIN[x < 50 ? 4 : 2]; return [18, 28, 32]; } return null; }), m = malAuf(c.getContext('2d'), 8, c); vieleck(m, [[12, 36], [50, 2], [88, 36]], '#5a4642'); vieleck(m, [[12, 36], [50, 2], [50, 36]], '#7e655c'); for (let i = 0; i < 6; i++) m.li(50 - i * 6, 4 + i * 6, 50 + i * 6, 4 + i * 6, '#947a6c'); m.re(48, 0, 4, 8, '#d8a84a');
    vieleck(m, [[43, 42], [57, 42], [64, 58], [36, 58]], '#b8862e'); vieleck(m, [[43, 42], [48, 42], [44, 58], [36, 58]], '#ffe08a'); m.re(34, 57, 32, 3, '#8a5f20'); m.re(47, 38, 6, 5, '#6a4426'); for (let i = 0; i < 16; i++) { const x = 18 + m.r() * 62, l = 10 + m.r() * 30; for (let j = 0; j < l; j++) m.re(x + Math.sin(j * 0.4 + i) * 2, 68 + j, 2, 1, j % 5 ? '#33443a' : '#5f7458'); } return umriss(c, '#141a1c'); }),
  torf: () => stoff('x_torf', () => { const m = mal(44, 36, 6); for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const x = 3 + r * 4 + i * 8, y = 26 - r * 7; m.re(x, y, 8, 7, ['#3e2e26', '#4c382c', '#35271f'][(i + r) % 3]); m.re(x, y, 8, 2, '#6a5040'); m.re(x + 7, y, 1, 7, '#241a16'); } m.el(22, 34, 20, 2, '#24322c'); return umriss(m.c, '#1a1210'); }),
  leisezelt: () => stoff('x_lzelt', () => { const m = mal(104, 82, 5); vieleck(m, [[4, 76], [52, 6], [100, 76]], '#3a3a52'); vieleck(m, [[4, 76], [52, 6], [52, 76]], '#4e4e6a'); vieleck(m, [[36, 76], [52, 22], [68, 76]], '#1c1c2a'); vieleck(m, [[36, 76], [52, 22], [48, 76]], '#5e5e7c'); for (let i = 0; i < 6; i++) { m.li(52, 8, 8 + i * 6, 76, '#565674'); } m.li(52, 6, 52, 0, '#8a7a5a'); m.li(4, 76, 0, 80, '#c8b890'); m.li(100, 76, 103, 80, '#c8b890'); m.re(72, 48, 14, 11, '#ece4cc'); m.re(74, 51, 10, 1, '#5a4a4a'); m.re(74, 54, 7, 1, '#5a4a4a'); m.re(10, 74, 84, 3, '#2a2a3a'); return umriss(m.c, '#12121c'); }),
  feuer: () => stoff('x_feuer', () => { const m = mal(40, 40, 7); for (const [x, y] of [[6, 32], [13, 35], [21, 36], [29, 34], [34, 31]]) { m.el(x, y, 4, 3, '#6a6a72'); m.re(x - 2, y - 2, 4, 1, '#9a9aa4'); } m.li(10, 32, 30, 26, '#5a3f28'); m.li(30, 32, 10, 26, '#6a4a30'); vieleck(m, [[11, 30], [15, 16], [19, 20], [21, 6], [26, 18], [29, 15], [30, 30]], '#5a7ae8'); vieleck(m, [[15, 30], [18, 20], [21, 13], [25, 22], [26, 30]], '#a8c8ff'); vieleck(m, [[18, 30], [21, 21], [23, 30]], '#f4faff'); return umriss(m.c, '#14141e'); }),
  seitenkiste: () => stoff('x_skiste', () => { const m = mal(44, 38, 3); m.re(5, 16, 34, 18, '#6a4a30'); m.re(5, 16, 34, 3, '#94704a'); m.re(5, 24, 34, 1, '#4a3220'); m.re(10, 16, 3, 18, '#8a8a94'); m.re(31, 16, 3, 18, '#8a8a94'); for (const [x, y, w] of [[8, 9, 14], [18, 6, 14], [24, 11, 13], [12, 12, 16]]) { m.re(x, y, w, 6, '#f4ecd4'); m.re(x, y, w, 1, '#ffffff'); m.re(x + 2, y + 3, w - 5, 1, '#b8a888'); } return umriss(m.c, '#1a1210'); }),
  insel: () => stoff('x_insel', () => { const m = mal(56, 52, 5); m.el(28, 42, 26, 8, '#24322c'); m.el(28, 40, 24, 7, '#465a48'); m.el(24, 38, 16, 4, '#5f7458'); const P = STEIN.map(hexVon); m.re(20, 14, 16, 24, P[3]); m.re(20, 14, 4, 24, P[4]); m.re(32, 14, 4, 24, P[1]); m.re(16, 8, 24, 7, P[4]); m.re(16, 8, 24, 2, P[5]); m.re(24, 20, 8, 9, '#16262c'); m.re(26, 22, 4, 5, '#9af0dc'); for (let i = 0; i < 8; i++) m.re(18 + m.r() * 18, 8 + m.r() * 8, 4, 2, '#5f7458'); return umriss(m.c, '#141a1c'); }),
};
// ---------- Stimmung ueber dem Bild: Nebel im Moor, Dunkel im Tempel ----------
const NEBEL = document.createElement('canvas'); NEBEL.width = 240; NEBEL.height = 160;
function nebelTuch() { return stoff('nebeltuch', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'), im = x.createImageData(256, 160), rund = (a, b, g, s) => { const t = a / 256, p = rausch2(a, b, g, s), q = rausch2(a - 256, b, g, s); return p * (1 - t) + q * t; }; for (let y = 0; y < 160; y++) for (let a = 0; a < 256; a++) { const v = rund(a, y * 1.6, 46, 3) * 0.65 + rund(a, y * 2, 17, 5) * 0.35, p = (y * 256 + a) * 4, s = Math.max(0, Math.min(5, Math.floor((v - 0.28) * 11 + (RASTER4[(y & 3) * 4 + (a & 3)] / 16 - 0.5) * 0.8))); im.data[p] = 198; im.data[p + 1] = 212; im.data[p + 2] = 204; im.data[p + 3] = 26 + s * 27; } x.putImageData(im, 0, 0); return c; }); }
function lichtLoch(x, cx, cy, r) { const g = x.createRadialGradient(cx, cy, r * 0.25, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
function zeichneStimmung(k, kx, ky, dunkel) {
  if (k.region !== 'moor' && !k.tempel) return; const s = W.s, x = NEBEL.getContext('2d'), px = s.px + 8 - kx / 2, py = s.py + 4 - ky / 2; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 240, 160);
  if (k.region === 'moor') {
    const frei = !k.nebel || SP.flags[k.nebel.flag], T = nebelTuch(); x.globalAlpha = !frei ? 0.95 : SP.flags.moor_fertig ? 0.2 : 0.55;
    for (const [v, dy, f] of [[0.13, 0, 1], [-0.08, 60, 0.6]]) { const o = (((bildNr * v + kx / 2 * f) % 256) + 256) % 256; x.globalAlpha *= f; for (let i = -1; i < 2; i++) x.drawImage(T, Math.round(i * 256 - o), dy ? -20 : 0, 256, dy ? 200 : 160); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; lichtLoch(x, px, py, frei ? 78 : 58);
    const an = k.nebel ? (frei ? k.nebel.laternen : W.lat || []) : []; for (const l of an) { const [a, b] = l.split(',').map(Number); lichtLoch(x, a * 16 + 8 - kx / 2, b * 16 - kx * 0 - ky / 2, 46); }
    x.globalCompositeOperation = 'source-over'; ctx.drawImage(NEBEL, 0, 0, 240, 160);
    for (const l of an) { const [a, b] = l.split(',').map(Number), cx = a * 16 + 8 - kx / 2, cy = b * 16 - 3 - ky / 2; for (const [r, al] of [[20, 0.1], [12, 0.16], [6, 0.35]]) { ctx.fillStyle = 'rgba(255,206,110,' + al + ')'; for (let j = -r; j < r; j++) { const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((j + 0.5) / r) ** 2)) * r * 2) / 2; ctx.fillRect(cx - hw, cy + j, hw * 2, 1); } } }
    for (let i = 0; i < 9; i++) { const a = ((hashI(i, 1, 3) * 300 + Math.sin(bildNr / 60 + i * 2) * 22 + bildNr * 0.05 * (i % 2 ? 1 : -1)) % 300 + 300) % 300 - 30, b = hashI(i, 2, 3) * 150 + Math.sin(bildNr / 43 + i) * 9, p = 0.5 + 0.5 * Math.sin(bildNr / 24 + i * 1.9); ctx.fillStyle = 'rgba(130,240,214,' + (0.1 + p * 0.2 + dunkel * 0.1).toFixed(3) + ')'; ctx.fillRect(a - 1.5, b - 1, 4, 3); ctx.fillStyle = 'rgba(232,255,244,' + (0.25 + p * 0.65).toFixed(3) + ')'; ctx.fillRect(a, b, 1, 1); }
    if (W.geweih > 0) { W.geweih--; const c = schattenriss(wesenBild(wesenNr('Moorgeweih')), 'geweih', '#c8ece0'); ctx.globalAlpha = Math.min(0.75, Math.sin(W.geweih / 150 * Math.PI) * 0.9); ctx.drawImage(c, 150 - W.geweih * 0.35, 22, 64, 64); ctx.globalAlpha = 1; }
  } else {
    x.fillStyle = k.tempel > 3 ? 'rgba(6,30,40,' + [0.42, 0.52, 0.62][k.tempel - 4] + ')' : k.tempel === 2 ? 'rgba(20,30,40,0.22)' : k.tempel === 3 ? 'rgba(6,8,20,0.8)' : 'rgba(8,12,18,0.6)'; x.fillRect(0, 0, 240, 160); x.globalCompositeOperation = 'destination-out'; lichtLoch(x, px, py, k.tempel === 3 || k.tempel === 6 ? 84 : 100); if (k.tempel === 6) lichtLoch(x, 8.5 * 16 - kx / 2, 36 - ky / 2, 86); for (const l of W.lichter || []) lichtLoch(x, l[0] - kx / 2, l[1] - ky / 2, l[2] + Math.sin(bildNr / 13 + l[0]) * 1.5); if (k.tempel === 3) lichtLoch(x, 9.5 * 16 - kx / 2, 36 - ky / 2, 92);
    ctx.drawImage(NEBEL, 0, 0, 240, 160);
    if (k.tempel > 3) { ctx.fillStyle = 'rgba(40,120,140,0.1)'; ctx.fillRect(0, 0, 240, 160); for (let i = 0; i < 14; i++) { const a = hashI(i, 7, 1) * 240 + Math.sin(bildNr / 26 + i) * 4, b = 160 - ((hashI(i, 8, 1) * 160 + bildNr * 0.14 * (1 + i % 3)) % 170), r = 1 + i % 2; ctx.fillStyle = 'rgba(190,236,240,0.45)'; ctx.fillRect(a, b, r, r); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(a, b, 0.5, 0.5); } return; }
    for (let i = 0; i < 12; i++) { const a = hashI(i, 4, 1) * 240, b = (hashI(i, 5, 1) * 160 - bildNr * 0.05 * (1 + i % 3) + 1600) % 160; ctx.fillStyle = 'rgba(240,214,140,' + (0.15 + 0.2 * Math.sin(bildNr / 30 + i)).toFixed(3) + ')'; ctx.fillRect(a, b, 1, 1); }
  }
}
function betreten(id, k) {
  SP.besucht = SP.besucht || {}; SP.besucht[id] = 1; W.lat = []; W.reim = [];
  if (k.schneise) { const soll = SP.flags['schnitt_' + id] ? '.' : 'K'; for (const [x, y] of k.schneise) if (k.z[y][x] !== soll) { k.z[y][x] = soll; k.neu = true; } }
  if (k.ebbe) { const an = SP.flags[k.ebbeFlag || 'ebbe_' + id], soll = an ? (k.innen ? '_' : '=') : '~'; for (const [x, y] of k.ebbe) if (k.z[y][x] !== soll) { k.z[y][x] = soll; k.teile = null; } for (const [x, y] of k.oeffnen || []) k.z[y][x] = an ? '=' : 'k'; }
  W.chor = [];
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
  async archivRegal() { await sag('Lauter Bücher mit leeren Rücken. Jemand hat jeden Titel sauber ausradiert.'); if (!SP.flags.archiv1) { SP.flags.archiv1 = 1; await sag('Nur einer ist noch schwach zu lesen: „Das Versprechen, in fünf Seiten“. Alle fünf fehlen.'); } },
  async archivKorb() { if (SP.flags.archiv2) return sag('Radiergummikrümel. Eine erstaunliche Menge.'); SP.flags.archiv2 = 1; gib('goldsiegel', 1); await sag('Ein Korb voller Radiergummikrümel. Ganz unten klebt ein Zettel:'); await rede(['„Moorlager wird aufgelöst. Alles ins Archiv, Stufenland, hinter das dritte lachende Gesicht.“', '„Bitte leise umziehen. Danke. Die Leisen.“'], 'Zettel'); await sag('Darunter liegt ein vergessenes Goldsiegel.'); },
  // ---------- Altried, Torfstich und das Lager der Leisen ----------
  async gloeckner() {
    if (SP.flags.ebbe_altried) return rede(['Hörst du? Sie klingt noch nach. Im Wasser hält ein Ton länger.', 'Die Schule liegt jetzt trocken. Ich war da mal Klassensprecher. Von mir ist die Kritzelei im dritten Tisch.'], 'Glöckner Tamm');
    if (SP.flags.kloeppel) return rede(['Das ist er! Der Klöppel! Komm, häng ihn ein. Mein Rücken macht das nicht mehr.'], 'Glöckner Tamm');
    await rede(['Willkommen in Altried. Früher stand hier ein Dorf. Dann kam das Wasser und wollte auch dazugehören.', 'Wenn die Glocke schlägt, macht es Platz. War immer so. Frag mich nicht, warum es darauf hört.', 'Aber sie ist stumm. Ein Leiser hat den Klöppel mitgenommen. „Zu laut“, hat er geflüstert.', 'Er ist nach Westen, über den Schilfsee zum Torfstich.'], 'Glöckner Tamm'); SP.flags.glocke_tipp = 1;
  },
  async turm() {
    if (SP.flags.ebbe_altried) return sag('Das Seil schaukelt noch ein wenig. Die Tür des Turms steht offen. Dahinter führt eine Treppe nach unten.');
    if (!SP.flags.kloeppel) return sag('Du ziehst am Seil. Die Glocke schwingt, aber kein Ton. Ihr fehlt der Klöppel.');
    if (!(await frage('Den Klöppel einhängen und läuten?'))) return;
    for (let i = 0; i < 3; i++) { ton(43, 1.6, 'triangle', 0.12); ton(55, 1.2, 'sine', 0.09); ton(62, 0.9, 'sine', 0.05); await pause(48); }
    SP.flags.ebbe_altried = 1; betreten('altried', W.karte); await sag('Der Ton rollt über das Moor. Das Wasser zittert, und dann geht es. Ein alter Weg taucht auf.'); await rede(['Da! Der Schulweg! Unten am Wasser entlang, zur alten Schule!', 'Und die Turmtür ist auch wieder zu sehen. Der Turm geht viel weiter nach unten, als man denkt.', 'Als Kind habe ich mich nur bis zum Chor getraut. Dort hängen vier Glocken. Der Spruch in der Läutstube sagt, in welcher Reihenfolge.'], 'Glöckner Tamm');
  },
  async spruch() { await sag('Ein Spruch, in den Stein gehauen und zur Hälfte bewachsen:'); await rede('„Erst ruft die Kleine, dann brummt die Dicke. Die dritte schweigt. Die letzte summt und weiß den Rest.“', 'Spruch in der Läutstube'); },
  async chorglocke(x, y) {
    const nr = { '3,6': 3, '11,6': 1, '3,8': 4, '11,8': 2 }[x + ',' + y], T = { 1: ['Eine kleine goldene Glocke. Sie ruft hell und ein bisschen ungeduldig.', 79, 'triangle', 0.7], 2: ['Eine dicke, dunkle Glocke. Sie brummt so tief, dass dein Bauch mitklingt.', 38, 'triangle', 1.4], 3: ['Eine gesprungene Glocke. Du schlägst sie an. Nichts. Sie schweigt sehr gründlich.', 0], 4: ['Eine grün angelaufene Glocke. Sie summt noch weiter, als du die Hand längst weggenommen hast.', 62, 'sine', 1.6] }[nr];
    if (T[1]) ton(T[1], T[3], T[2], 0.1); await sag(T[0]); if (SP.flags.turm_chor) return; const F = W.chor || (W.chor = []); if (F[F.length - 1] === nr) return; F.push(nr);
    if (F[F.length - 1] !== F.length) { W.chor = nr === 1 ? [1] : []; if (F.length > 1) await sag('Der Klang läuft durcheinander und versickert. Noch einmal von vorn.'); return; }
    if (F.length < 4) return sag(F.length === 1 ? 'Der Ruf bleibt in der Luft stehen, als würde er auf Antwort warten.' : F.length === 2 ? 'Ruf und Brummen finden zueinander.' : 'Stille. Aber eine, die zuhört.');
    for (const t of [79, 38, 62, 67, 74]) { ton(t, 1, 'sine', 0.07); await pause(14); } SP.flags.turm_chor = 1; betreten('turm2', W.karte); await sag('Alle vier klingen zusammen, sogar die stumme. Das Wasser in der Mitte zieht sich zurück. Der Weg nach unten ist frei.');
  },
  async namenwand() {
    await sag('Eine Wand voller Namen. Tausende, dicht an dicht. Viele sind sauber wegradiert. Aber der Stein erinnert sich an die Mulden.');
    await rede(['„Hier steht jeder Name, den wir versprochen haben zu bewahren.“', '„Solange einer ihn liest, schläft der Träger ruhig. Wird er vergessen, wacht er auf und sucht.“', '„Drei Große schlafen am tiefsten. Der im Tieflicht hält den Atem an, solange noch jemand zuhört.“'], 'Kammer der Namen');
    if (!SP.flags.namenwand) { SP.flags.namenwand = 1; ton(74, 1.2, 'sine', 0.07); await sag('Ganz unten rechts, frisch gehauen, der Staub liegt noch davor: ' + SP.name + '.'); await sag('Du warst noch nie hier.'); }
    const nr = wesenNr('Merk'); if (SP.gebunden[nr] || SP.flags.merk_turm) return; if (!(await frage('Einer der leuchtenden Namen bewegt sich. Berühren?'))) return; ton(84, 0.6, 'sine', 0.08); await sag('Der Name löst sich vom Stein, rollt sich zusammen und schaut dich an.'); const sieg = await kampf([neueKreatur(nr, 18)], { wild: true }); if (SP.gebunden[nr]) await sag('Ein Merk. Es weiß jetzt schon deinen Geburtstag.'); else if (sieg) { SP.flags.merk_turm = 1; await sag('Das Lichtlein huscht zurück an seinen Platz in der Wand.'); }
  },
  async torf() { await sag('Gestochener Torf, ordentlich gestapelt. Es riecht nach Erde und ein bisschen nach Geheimnis.'); },
  async kloeppelLeiser(f) {
    await rede(['Psst. Das hier ist KEIN Glockenklöppel. Das ist ein sehr großer Löffel.', 'Weißt du, wie laut die ist? Man hört sie bis ganz unten. Und ganz unten soll keiner etwas hören.', 'Du willst ihn trotzdem? Dann kämpfen wir. Leise. Bitte.'], 'Ein Leiser');
    const sieg = await kampf([neueKreatur(wesenNr('Buh'), 16), neueKreatur(wesenNr('Dong'), 17)], { name: 'Ein Leiser', geld: 560 }); if (!sieg) return;
    SP.flags.kloeppel = 1; W.fig = W.fig.filter(g => g.id !== 'kloeppelleiser'); await rede(['Nimm ihn. Er ist sowieso schwer.', 'Aber wenn es unten wach wird, habe ich dich gewarnt. Ganz leise.'], 'Ein Leiser'); for (const t of [60, 67, 72]) { ton(t, 0.2, 'square', 0.05); await pause(6); } await sag('Du erhältst den Glockenklöppel. Er gehört nach Altried.');
  },
  async schulTafel() {
    await sag('An der Tafel steht immer derselbe Satz. Hundertmal. Jemand musste hier nachsitzen.'); await rede('„WEISST DU NOCH?“', 'Tafel'); if (!SP.flags.moorsatz) { SP.flags.moorsatz = 1; await sag('Darunter, klein und wütend: „Unser Losungswort steht jetzt an einer TAFEL. Toll gemacht, Gerold. Die Leisen.“'); }
  },
  async schulTisch(x, y) { const t = { '5,3': 'Im Holz: „Tamm war hier.“ Daneben eine Schnecke mit Hut.', '1,3': 'Ein Tintenfass voller Moorwasser. Etwas darin blinzelt.', '3,3': 'Ein Heft, ganz aufgeweicht. Nur ein Wort ist noch zu lesen: „versprochen“.' }[x + ',' + y]; await sag(t || 'Ein Schultisch. Unter der Platte klebt ein sehr alter Kaugummi.'); },
  async schulRegal() { await sag('Schulbücher. „Wesen und wir, Klasse 3“. Das Kapitel „Unser Versprechen“ fehlt. Sauber herausgetrennt.'); },
  async lagerWache(f) {
    await rede(['Halt. Hier ist nichts. Und wenn hier etwas wäre, bräuchtest du das Losungswort.'], 'Leiser am Tor'); const A = ['Bitte Ruhe', 'Weißt du noch?', 'Nachhall', 'Wieder gehen'], n = await wahl(A, {});
    if (n === undefined || n === null || n < 0 || n === 3) return rede('Eine kluge Entscheidung. Auf Zehenspitzen, bitte.', 'Leiser am Tor');
    if (n !== 1) return rede(['Falsch. Obwohl, höflich war es.', 'Das richtige Wort kennt nur, wer in Altried zur Schule ging. Und die liegt unter Wasser. Ha.'], 'Leiser am Tor');
    SP.flags.moorwort = 1; ton(72, 0.2, 'triangle', 0.07); await rede(['...Wer hat dir... Gerold. Es war Gerold, oder?', 'Na gut. Komm rein. Aber Schuhe leise.'], 'Leiser am Tor'); W.fig = W.fig.filter(g => g.id !== 'lagerwache');
  },
  async leisezelt() { await sag('Ein Zelt aus dickem Filz. Drinnen flüstert jemand im Schlaf. Selbst das Schnarchen ist geflüstert.'); },
  async feuer() { await sag('Ein blaues Feuer. Es knistert nicht. Die Leisen haben ihm wohl gut zugeredet.'); },
  async seitenkiste() { if (!SP.flags.moorlager) return sag('Eine Kiste voller herausgetrennter Seiten. Säusel sieht dich an. Vielleicht erst mit ihr reden.'); if (SP.flags.versprechen1) return sag('Die Kiste ist leer. Die Seite steckt in deiner Chronik.'); SP.flags.versprechen1 = 1; await sag('Zwischen hundert leeren Seiten liegt eine, die noch jemand lesen kann:'); await rede(SEITEN[1].text, 'Das Versprechen, Seite 2'); await sag('Das ist keine Handschrift. Das sind Krallenspuren.'); await sag('Du legst die Seite in deine Chronik. Sie ist wärmer, als Papier sein sollte.'); await pruefeMoor(); },
  async saeusel() {
    if (SP.flags.moorlager) return rede(['Du hast die Seite gelesen? Dann weißt du jetzt mehr als die meisten von uns.', 'Am Schrein im Schilfsee geht jemand um. Mit einem Geweih. Er hat dich gehört, als du die Glocke geläutet hast.'], 'Säusel');
    await rede(['Du hast die Glocke geläutet. Ich habe es bis hier gehört. Alle haben es gehört. Das ist ja das Problem.', 'Ich heiße Säusel. Ich passe auf, dass es hier ruhig bleibt.', 'Du denkst, wir sind Diebe. Dabei räumen wir nur auf. Jeder Name in deinem Buch ist wie ein Ruf in einen tiefen Brunnen.', 'Und irgendwann ruft etwas zurück. Zeig mir, ob du damit umgehen kannst!'], 'Säusel');
    const sieg = await kampf([neueKreatur(wesenNr('Wabernis'), 16), neueKreatur(wesenNr('Gruselin'), 17), neueKreatur(wesenNr('Stillmar'), 18)], { name: 'Säusel', geld: 1400, lied: 'halle' }); if (!sieg) return;
    SP.flags.moorlager = 1; gib('goldsiegel', 3); await rede(['Hm. Du bist laut. Aber du hörst auch zu. Das ist selten.', 'In der Kiste drüben liegt eine Seite, die ich nie radieren konnte. Ich habe es versucht. Dreimal.', 'Nimm sie. Und wenn du das Archiv im Stufenland findest: Klopf an. Leise.'], 'Säusel'); await sag('Säusel gibt dir 3 Goldsiegel.');
  },
  async treppenWaechter() { await rede(['Die Treppe ins Stufenland wird gerade gezählt. Niemand darf drauf, sonst fangen sie von vorn an.', 'Komm später wieder. Bis dahin ist hier Schluss.'], 'Treppenwächter'); },
  async insel() {
    const mg = wesenNr('Moorgeweih'); if (SP.flags.moorlager && !SP.gebunden[mg] && !SP.flags.moorgeweih) {
      if (!SP.flags.insel) { SP.flags.insel = 1; } await sag('Das Licht im Schrein brennt heute höher. Der Nebel hält die Luft an.'); if (!(await frage('Etwas steht hinter dir. Umdrehen?'))) return;
      W.geweih = 150; for (const t of [45, 52, 57, 64]) { ton(t, 0.8, 'triangle', 0.08); await pause(24); } await sag('Moorgeweih senkt den Kopf. In seinem Geweih glimmen Namen, die du nicht kennst.');
      const sieg = await kampf([neueKreatur(mg, 20)], { wild: true }); if (SP.gebunden[mg]) await sag('Moorgeweih geht jetzt mit dir. Der Nebel weiß nicht so recht, was er ohne ihn machen soll.'); else if (sieg) await sag('Moorgeweih löst sich in Lichter auf. Es wird wiederkommen. Es kommt immer wieder.'); return;
    }
    if (SP.flags.insel) return sag('In der Nische glimmt ein kleines Licht. Der Stein ist warm.'); await sag('Ein alter Schrein mitten im See. In der Nische glimmt ein Licht. Du beugst dich vor.'); W.geweih = 150; for (const t of [57, 64, 69]) { ton(t, 0.7, 'triangle', 0.06); await pause(26); } await pause(80); SP.flags.insel = 1; const nr = wesenNr('Moorgeweih'); SP.gesehen[nr] = 1; await sag('Etwas Großes geht durch den Nebel. In seinem Geweih hängen Lichter wie Träume. Es sieht dich an. Dann ist da nur noch Nebel.'); await sag('Die Chronik erhält eine Skizze: Moorgeweih.'); },
  async schneise() {
    const g = WEGKUENSTE[0], k = W.karte; if (!SP.zeichen.includes(g.zeichen)) return rede(['Dichte Ranken versperren den Weg. Dahinter raschelt etwas.', 'Dafür brauchst du die Wegkunst Schneise. Die bekommst du mit dem ersten Hallenzeichen.'], '');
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
  verwachsen: [27, 116, 'wild'], irrweg: [103, 116, 'moor'], stelzenried: [121, 101, 'dorf'], schilfsee: [126, 123, 'moor'], altried: [143, 95, 'tempel'], torfstich: [110, 138, 'moor'], moorlager: [135, 142, 'moor'],
  lichtung: [33, 60, 'geheim'], grotte: [98, 42, 'geheim'], nebelinsel: [148, 112, 'geheim'],      // geheime Orte: erst auf der Karte, wenn man dort war
};
const KARTEN_WEGE = [['farnpfad', 'lichtung'], ['flussaue', 'grotte'], ['altried', 'nebelinsel'], ['moosgarten', 'wurzelheim'], ['wurzelheim', 'farnpfad'], ['farnpfad', 'lianenfurt'], ['flussaue', 'lianenfurt'], ['lianenfurt', 'dickichtweg'], ['dickichtweg', 'tempelhain'], ['dickichtweg', 'blaetterdach'], ['dickichtweg', 'verwachsen'], ['blaetterdach', 'irrweg'], ['irrweg', 'stelzenried'], ['stelzenried', 'schilfsee'], ['stelzenried', 'altried'], ['schilfsee', 'torfstich'], ['torfstich', 'moorlager']];
const KARTEN_HINWEIS = { verwachsen: 'Im Dickichtweg ganz links, hinter den Ranken am Schild. Dafür brauchst du das erste Hallenzeichen.', irrweg: 'Südlich von Blätterdach. Der Waldhüter lässt dich mit dem Wimmelzeichen durch.', tempelhain: 'Vom Dickichtweg nach Norden, rechts oben.', flussaue: 'Von Lianenfurt nach Norden, am rechten Rand.', moosgarten: 'Von Wurzelheim nach Norden.', altried: 'Über den Steg im Südosten von Stelzenried.', torfstich: 'Vom Schilfsee nach Süden, links unten.', moorlager: 'Hinter dem Torfstich. Am Tor fragt jemand nach einem Losungswort.' };
function ortAussen(id) { const gesehen = new Set([id]), offen = [id]; while (offen.length) { const a = offen.shift(); if (KARTEN_ORTE[a]) return a; for (const t of KARTEN[a].tore || []) if (!gesehen.has(t[2])) { gesehen.add(t[2]); offen.push(t[2]); } } }
function kartenZeichen(art) {
  return stoff('kz' + art, () => { const m = mal(28, 28, 2); if (art === 'dorf') { vieleck(m, [[2, 14], [10, 5], [18, 14]], '#c85040'); vieleck(m, [[2, 14], [10, 5], [11, 6], [6, 14]], '#e87a5a'); m.re(4, 14, 12, 9, '#f4e6c4'); m.re(8, 17, 4, 6, '#6a4426'); vieleck(m, [[13, 17], [19, 10], [26, 17]], '#4a8ac0'); m.re(15, 17, 9, 7, '#e8d4a8'); m.re(18, 19, 3, 5, '#6a4426'); }
    else if (art === 'geheim') { for (let i = 0; i < 6; i++) m.el(14 + Math.cos(i * 1.047) * 7, 14 + Math.sin(i * 1.047) * 7, 5, 5, i % 2 ? '#8a6ac8' : '#a88ae0'); m.el(14, 14, 5, 5, '#ffe080'); m.el(13, 13, 2, 2, '#fff8d8'); }
    else if (art === 'stufe') { for (let i = 0; i < 4; i++) { m.re(3 + i * 5, 20 - i * 5, 22 - i * 5, 5, i % 2 ? '#e4cca0' : '#ccaa7c'); m.re(3 + i * 5, 20 - i * 5, 22 - i * 5, 1, '#fff0cc'); } }
    else if (art === 'hoehle') { m.el(14, 14, 12, 11, '#4c4870'); m.re(2, 14, 24, 10, '#4c4870'); m.el(14, 17, 7, 8, '#120e24'); m.re(7, 17, 14, 8, '#120e24'); m.el(21, 20, 4, 3, '#54ccb0'); m.re(20, 20, 2, 5, '#d8d2e0'); }
    else if (art === 'strand') { m.el(14, 20, 12, 5, '#30a8c0'); m.el(13, 17, 9, 4, '#eedcac'); m.re(13, 6, 2, 11, '#7e604c'); for (const [a, b] of [[8, 6], [20, 7], [10, 3], [18, 3]]) m.el(a, b, 5, 2, '#64904c'); }
    else if (art === 'tempel') { for (let i = 0; i < 4; i++) { m.re(2 + i * 3, 20 - i * 5, 24 - i * 6, 5, '#969a86'); m.re(2 + i * 3, 20 - i * 5, 24 - i * 6, 1, '#d8d8bc'); } m.re(12, 6, 4, 19, '#565c58'); m.re(3, 21, 5, 2, '#437a44'); m.re(18, 11, 4, 2, '#437a44'); }
    else if (art === 'moor') { m.el(14, 20, 12, 5, '#486c68'); m.el(12, 19, 6, 2, '#86aca0'); for (const x of [6, 10, 18, 21]) { m.re(x, 7 + x % 4, 1, 12, '#7a7a3c'); m.re(x - 1, 5 + x % 4, 3, 5, '#6a4426'); } }
    else { if (art === 'fluss') { m.el(14, 21, 12, 4, '#3a8eb8'); m.re(6, 20, 8, 1, '#a8e0f0'); } for (const [x, y] of [[8, 13], [19, 12], [14, 17]]) { m.re(x - 1, y + 4, 3, 5, '#6a4426'); m.el(x, y, 6, 6, '#2f7a48'); m.el(x - 1, y - 2, 4, 3, '#68b45c'); } } return umriss(m.c, '#3a2618'); });
}
// Blatt -1 ist die ganze Welt. Alle Biotope stehen von Anfang an darauf, unbekannte als Umriss mit Fragezeichen. Die Liste WELT steht in js/08e_biotope.js
function biotopVon(id) { const L = WELT.filter(w => w.blatt === kartenBlatt(id)); return L.find(w => w.region && w.region === KARTEN[id].region) || L.find(w => !w.region) || L[0]; }
function biotopOrte(w) { return Object.keys(KARTEN_ORTE).filter(id => biotopVon(id) === w); }
function kartenMenue() {
  const B = SP.besucht = SP.besucht || {}; if (SP.flags.starter) B.wurzelheim = 1; if (SP.flags.zeichen1) for (const n of ['farnpfad', 'lianenfurt', 'dickichtweg', 'blaetterdach']) B[n] = 1;
  const ids = Object.keys(KARTEN_ORTE), hier = ortAussen(W.karte.id) || 'wurzelheim', da = [], T = [-1].concat(BLATT.map((b, n) => n)), TB = Math.min(46, Math.floor(196 / T.length) - 2), TX = (q) => 40 + q * (TB + 2); let blatt = kartenBlatt(hier), i = 0;
  const kennt = (w) => biotopOrte(w).some(id => B[id]), VOLL = WELT.length > 7, WP = WELT.map((w, n) => { const a = -Math.PI / 2 + n * Math.PI * 2 / WELT.length; return [81 + Math.cos(a) * (VOLL ? 55 : 49), 86 + Math.sin(a) * (VOLL ? 49 : 44)]; });
  const baue = () => { da.length = 0; if (blatt < 0) { da.push(...WELT); i = Math.max(0, WELT.indexOf(biotopVon(hier))); return; } da.push(...ids.filter(q => kartenBlatt(q) === blatt && (B[q] || KARTEN_ORTE[q][2] !== 'geheim'))); i = da.indexOf(hier); if (i < 0) i = Math.max(0, da.indexOf(BLATT[blatt][1])); };
  const ort = (n) => blatt < 0 ? WP[n] : KARTEN_ORTE[da[n]], blaettern = (n) => { blatt = n; baue(); klick(); }; baue();
  const wolke = (cx, cy, rx, ry, f) => { ctx.fillStyle = f; for (let j = -ry; j < ry; j++) { const hw = Math.sqrt(1 - ((j + 0.5) / ry) ** 2) * rx + Math.sin(j * 0.9) * 2; ctx.fillRect(cx - hw, cy + j, hw * 2, 1); } };
  const punkte = (p, q, f) => { const n = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 4); ctx.fillStyle = f; for (let k = 1; k < n; k++) ctx.fillRect(Math.round((p[0] + (q[0] - p[0]) * k / n) * 2) / 2, Math.round((p[1] + (q[1] - p[1]) * k / n) * 2) / 2, 1.5, 1.5); };
  const fahne = (x, y) => { if ((bildNr >> 4) % 2) { ctx.fillStyle = '#2a1a16'; ctx.fillRect(x - 2.5, y - 16, 5, 5); ctx.fillStyle = '#e8483a'; ctx.fillRect(x - 2, y - 15.5, 4, 4); ctx.fillRect(x - 1, y - 11.5, 2, 2); } };
  const stern = (x, y) => mb(stoff('zielstern', () => { const m = mal(18, 18, 1); vieleck(m, [[9, 0], [11, 6], [18, 7], [13, 11], [14, 18], [9, 14], [4, 18], [5, 11], [0, 7], [7, 6]], '#ffd04a'); return umriss(m.c, '#5a3410'); }), x + 2, y - 14 - Math.abs(Math.sin(bildNr / 16)) * 2), ziele = () => typeof zielOrte === 'function' ? zielOrte() : [];
  return fenster({
    merk: 'karte', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(3), 0, 0); mb(pergament(310, 288, 61), 4, 12); mt('Karte', 8, 1, { fett: true }); T.forEach((n, q) => { mb(holzTafel(TB * 2, 24, n === blatt, n + 1), TX(q), 0); mt(n < 0 ? 'Welt' : BLATT[n][0], TX(q) + TB / 2, 1.5, { a: 'center', g: T.length > 6 ? 5.5 : 7, c: n === blatt ? '#fff6d8' : '#c8a880' }); }); mb(pergament(158, 288, 62), 160, 12); const X = 166;
      if (blatt < 0) {
        WELT.forEach((w, n) => wolke(WP[n][0], WP[n][1], VOLL ? 21 : 25, 21, kennt(w) ? w.farbe : 'rgba(150,110,70,0.13)')); WELT.forEach((w, n) => { const q = (n + 1) % WELT.length; punkte(WP[n], WP[q], kennt(w) && kennt(WELT[q]) ? '#8a4a2a' : 'rgba(138,74,42,0.35)'); });
        WELT.forEach((w, n) => { const [x, y] = WP[n], z = kartenZeichen(w.art), k = kennt(w); ctx.drawImage(k ? z : schattenriss(z, 'kz' + w.art, '#b89468'), x - 10, y - 13, 20, 20); if (!k) tx('?', x, y - 9, { a: 'center', g: 10, fett: true, c: '#fff4d8' }); tx(w.name, x, y + 8, { a: 'center', g: VOLL ? 5.5 : 6.5, c: k ? w.schrift : '#94785c' }); if (n === i) goldRahmen(x - 13, y - 16, 26, 25); if (w === biotopVon(hier)) fahne(x, y - 4); }); for (const w of new Set(ziele().map(biotopVon))) stern(WP[WELT.indexOf(w)][0] + 5, WP[WELT.indexOf(w)][1]);
        const w = WELT[i], O = biotopOrte(w), O2 = O.filter(id => KARTEN_ORTE[id][2] !== 'geheim'), G = O.filter(id => KARTEN_ORTE[id][2] === 'geheim' && B[id]).length; tx(w.name, X, 17, { fett: true, c: TINTE }); if (w === biotopVon(hier)) tx('Du bist hier', X, 28, { g: 6, c: '#b83a2c' }); strich(X, 38, 66);
        if (!kennt(w)) { tx('Noch nicht entdeckt', X, 41, { g: 6, c: TINTE2 }); umbruch(w.weg, 66, 7).forEach((t, q) => tx(t, X, 52 + q * 10, { g: 7, c: TINTE })); return; }
        const A = [...new Set(O.flatMap(id => KARTEN[id].wesen ? KARTEN[id].wesen.arten.map(a => a[0]) : []))]; [['Orte', O2.filter(id => B[id]).length + ' von ' + O2.length], ['Geheimes', String(G)], ['Gebunden', A.filter(n => SP.gebunden[wesenNr(n)]).length + ' von ' + A.length]].forEach((z, q) => { tx(z[0], X, 42 + q * 11, { g: 7, c: TINTE2 }); tx(z[1], X + 66, 42 + q * 11, { g: 7, a: 'right', c: TINTE }); });
        tx('Dörfer', X, 80, { g: 6, c: TINTE2 }); O2.filter(id => KARTEN_ORTE[id][2] === 'dorf').slice(0, 5).forEach((id, q) => tx(B[id] ? passend(KARTEN[id].titel, 66, 7) : '? ? ?', X, 89 + q * 10, { g: 7, c: B[id] ? TINTE : TINTE2 })); tx('A: Blatt öffnen', X, 144, { g: 6, c: TINTE2 }); return;
      }
      const R = WELT.filter(w => w.blatt === blatt); R.forEach((w, n) => { const k = kennt(w), f = k ? w.farbe : 'rgba(150,110,70,0.12)'; if (n) wolke(...w.fleck, f); else { wolke(R.length > 1 ? 66 : 76, R.length > 1 ? 74 : 82, R.length > 1 ? 54 : 66, R.length > 1 ? 56 : 60, f); } tx(w.name, n ? w.fleck[0] - 24 : 13, n ? w.fleck[1] - w.fleck[3] - 4 : 16, { g: n ? 6 : 7, c: k ? w.schrift : '#94785c' }); });
      for (const [a, b] of KARTEN_WEGE) if (da.includes(a) && da.includes(b)) punkte(KARTEN_ORTE[a], KARTEN_ORTE[b], B[a] && B[b] ? '#8a4a2a' : 'rgba(138,74,42,0.35)');
      da.forEach((id, n) => { const o = KARTEN_ORTE[id], z = kartenZeichen(o[2]); ctx.drawImage(B[id] ? z : schattenriss(z, 'kz' + o[2], '#b89468'), o[0] - 7, o[1] - 8, 14, 14); if (!B[id]) tx('?', o[0], o[1] - 5, { a: 'center', g: 8, fett: true, c: '#fff4d8' }); if (n === i) goldRahmen(o[0] - 9, o[1] - 10, 18, 18); if (id === hier) fahne(o[0], o[1]); });
      for (const z of ziele()) if (da.includes(z)) stern(KARTEN_ORTE[z][0], KARTEN_ORTE[z][1]);
      const id = da[i], k = KARTEN[id]; if (!k) return; if (!B[id]) { const w = biotopVon(id), neu = !kennt(w); tx(neu ? w.name : 'Unbekannt', X, 18, { fett: true, c: TINTE }); umbruch(neu ? w.weg : 'Hier warst du noch nicht. ' + (KARTEN_HINWEIS[id] || 'Ein Weg führt hin.'), 66, 7).forEach((t, q) => tx(t, X, 32 + q * 10, { g: 7, c: TINTE2 })); return; }
      const G = [8, 7.5, 7, 6.5].find(g => breite(k.titel, g) <= 67) || 6.5, N = umbruch(k.titel, 67, G), zwei = N.length > 1; N.forEach((t, q) => tx(t, X, (zwei ? 14.5 : 17) + q * 8.5, { g: G, fett: true, c: TINTE })); if (id === hier) tx('Du bist hier', X, zwei ? 31.5 : 29, { g: 6, c: '#b83a2c' }); strich(X, 39, 66);      // lange Namen kleiner, damit sie nicht über „Du bist hier“ liegen
      if (k.wesen) { const A = [...new Set(k.wesen.arten.map(a => a[0]))]; tx('Wesen hier', X, 41, { g: 6, c: TINTE2 }); A.slice(0, 12).forEach((n, q) => { const nr = wesenNr(n), x = X + 8 + (q % 3) * 22, y = 72 + Math.floor(q / 3) * 23; miniMitte(nr, x + 3, y, false, SP.gebunden[nr] ? '' : SP.gesehen[nr] ? 'skizze' : 'riss'); }); tx(A.filter(n => SP.gebunden[wesenNr(n)]).length + ' von ' + A.length + ' gebunden', X, 144, { g: 6, c: TINTE }); }
      else { const h = (k.tore || []).map(t => KARTEN[t[2]].titel).filter((t, q, l) => !KARTEN_ORTE[k.tore[q][2]] && l.indexOf(t) === q); tx('Hier gibt es', X, 41, { g: 6, c: TINTE2 }); h.slice(0, 7).forEach((t, q) => tx(passend(t, 66, 7), X, 51 + q * 11, { g: 7, c: TINTE })); }
    },
    tipp(px, py) { if (py < 13) { const q = Math.floor((px - 40) / (TB + 2)); if (px >= 40 && q < T.length) blaettern(T[q]); return; } let b = null; da.forEach((_, n) => { const o = ort(n), d = Math.hypot(px - o[0], py - o[1]); if (d < (blatt < 0 ? 22 : 13) && (!b || d < b[0])) b = [d, n]; }); if (b) { if (blatt < 0 && b[1] === i) return blaettern(WELT[i].blatt); i = b[1]; klick(); } },
    taste(k) { if (k === 'b' || k === 'm') return this.fertig(); if (k === 'a') { blaettern(blatt < 0 ? WELT[i].blatt : blatt === T.length - 2 ? -1 : blatt + 1); return; } const R = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]; if (!R || !da.length) return; const p = ort(i); let b = null; da.forEach((_, n) => { const o = ort(n), a = (o[0] - p[0]) * R[0] + (o[1] - p[1]) * R[1], q = Math.abs((o[0] - p[0]) * R[1]) + Math.abs((o[1] - p[1]) * R[0]); if (n !== i && a > 2 && a + 0.1 > q * 0.45) { const w = a + q * 1.6; if (!b || w < b[0]) b = [w, n]; } }); if (b) { i = b[1]; ton(76, 0.03, 'square', 0.03); } },
  });
}
SYMBOL_MALER.karte = (m) => { vieleck(m, [[4, 10], [16, 5], [30, 10], [44, 5], [44, 37], [30, 42], [16, 37], [4, 42]], '#f0dca8'); vieleck(m, [[16, 5], [30, 10], [30, 42], [16, 37]], '#d8bc80'); m.li(16, 5, 16, 37, '#a8844c'); m.li(30, 10, 30, 42, '#a8844c'); m.el(11, 18, 5, 5, '#5aa050'); m.el(36, 30, 6, 5, '#5a9ab0'); for (const [x, y] of [[12, 28], [16, 30], [20, 28], [24, 25], [28, 22], [32, 19]]) m.re(x, y, 2, 2, '#b83a2c'); m.li(34, 11, 40, 17, '#b83a2c'); m.li(40, 11, 34, 17, '#b83a2c'); m.li(35, 11, 41, 17, '#b83a2c'); m.li(41, 11, 35, 17, '#b83a2c'); };
