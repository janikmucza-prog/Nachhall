'use strict';
// ===================================================================
// NACHHALL  -  Kleinkram am Boden und besondere Dinge: macht aus leeren Flaechen Orte
// Alles hier ist nur Bild. Begehbar bleibt, was in der Karte begehbar ist.
// ===================================================================
const S_BILD = {};
function sBild(name, w, h, fn, rand) { return S_BILD[name] || (S_BILD[name] = (() => { const m = mal(w, h, name.length * 7 + name.charCodeAt(0)); fn(m); return rand ? umriss(m.c, rand) : m.c; })()); }
const farnBild = (n, P) => sBild('farn' + n + P[1], 30, 24, (m) => { for (let q = 0; q < 7; q++) { const a = -2.75 + q * 0.38 + n * 0.05, l = 12 + (q % 3) * 2; for (let i = 0; i < l; i++) { const t = i / l, x = 15 + Math.cos(a) * i, y = 20 + Math.sin(a) * i * 0.95 + t * t * 7, b = Math.max(1, (1 - t) * 4 | 0); m.re(x - b / 2, y, b, 1, P[q % 2 ? 1 : 2]); if (i % 2) m.px(x, y, P[3]); } } m.el(15, 20, 3, 2, P[0]); });
const pilzBild = (n, K, L, st) => sBild('pilze' + n + K, 24, 20, (m) => { for (const [x, y, g] of [[8, 14, 4], [15, 11, 5.4], [19, 16, 3]].slice(0, 2 + n % 2)) { m.re(x - 1, y, 3, 6, st || '#d8d0c0'); m.re(x - 1, y, 1, 6, '#ffffff'); m.el(x, y, g, g * 0.72, K); m.el(x - 1, y - 1, g * 0.6, g * 0.35, L); m.px(x + 1, y - 1, '#ffffff'); m.re(x - g + 1, y + g * 0.6 - 1, g * 2 - 2, 1, 'rgba(0,0,0,0.3)'); } }, '#241c28');
const G_FARN = [['#1c5634', '#2f7a3c', '#4a9a48', '#86cc6c'], ['#22402e', '#36583c', '#4f7650', '#84a06c'], ['#4e4a20', '#77763a', '#98944a', '#d0cc80']];
const STREU = {
  gruen: [
    () => farnBild(0, G_FARN[0]), () => farnBild(1, G_FARN[0]), () => pilzBild(0, '#c8443c', '#f08a70'), () => pilzBild(1, '#a87848', '#dcb480'),
    () => sBild('blatt', 26, 16, (m) => { for (let i = 0; i < 22; i++) { const b = Math.sin(i / 22 * Math.PI) * 6; m.re(2 + i, 9 - b, 1, b * 2, i % 5 < 1 ? '#2f7a3c' : '#4a9a48'); m.re(2 + i, 9 - b, 1, b, '#64b45a'); } m.re(2, 9, 23, 1, '#a8dc88'); }, '#1c4a30'),
    () => sBild('moosstein', 24, 18, (m) => { knolle(m, 12, 10, 10, 7, ['#4a4c50', '#6e7074', '#94969a', '#bcbec0', '#e0e2e2'].map(farbe3), 3); for (let i = 0; i < 26; i++) m.re(3 + m.r() * 16, 3 + m.r() * 6, 2, 2, i % 3 ? '#4a9a48' : '#86cc6c'); }, '#26302c'),
    () => sBild('wurzel', 32, 14, (m) => { for (let i = 0; i < 28; i++) { const y = 10 - Math.sin(i / 28 * Math.PI) * 6; m.re(2 + i, y, 1, 4, '#5a3e24'); m.re(2 + i, y, 1, 1, '#a87c4c'); m.re(2 + i, y + 1, 1, 1, '#7e5a36'); } }, '#2c1c10'),
    () => sBild('gloeckchen', 20, 22, (m) => { for (const [x, h] of [[6, 13], [11, 17], [15, 11]]) { m.re(x, 21 - h, 1, h, '#2f7a3c'); for (let i = 0; i < 3; i++) { m.re(x - 2 + (i % 2) * 3, 21 - h + i * 3, 3, 3, i ? '#8a78e0' : '#b4a8f8'); m.px(x - 2 + (i % 2) * 3, 21 - h + i * 3, '#e0dcff'); } } })],
  moor: [
    () => farnBild(0, G_FARN[1]), () => farnBild(1, G_FARN[1]), () => pilzBild(1, '#6a6a8c', '#a8a8c4'), () => pilzBild(0, '#7c9484', '#c0d4b8'),
    () => sBild('pfuetze', 30, 14, (m) => { m.el(15, 7, 13, 5.4, '#24424a'); m.el(15, 7.4, 11.6, 4.4, '#345e66'); m.re(8, 5, 7, 1, '#90b8b4'); m.re(17, 8, 5, 1, '#648e90'); }),
    () => sBild('planke', 30, 12, (m) => { m.re(2, 4, 26, 5, '#544438'); m.re(2, 4, 26, 1, '#8a745c'); m.re(2, 8, 26, 1, '#342a24'); m.re(9, 5, 1, 3, '#342a24'); m.re(20, 5, 1, 3, '#342a24'); m.re(5, 6, 1, 1, '#b4a488'); m.re(14, 3, 6, 2, '#5c7a50'); }, '#1c1816'),
    () => sBild('rohrkolben', 20, 28, (m) => { for (const [x, h] of [[5, 20], [10, 25], [15, 18]]) { m.re(x, 27 - h, 1, h, '#6a7a4c'); m.re(x - 1, 28 - h, 3, 7, '#5a3a28'); m.re(x - 1, 28 - h, 1, 7, '#8c6244'); } })],
  stufen: [
    () => farnBild(2, G_FARN[2]),
    () => sBild('steinmann', 18, 26, (m) => { const P = BIO.stufen.stein3; for (const [y, a, b] of [[22, 8, 3.6], [16, 6.4, 3], [11, 5, 2.6], [6.6, 3.4, 2.2]]) knolle(m, 9, y, a, b, P, y, { rau: 0.2 }); }, '#4a382e'),
    () => sBild('laub', 28, 14, (m) => { for (let i = 0; i < 34; i++) { const x = 3 + m.r() * 20, y = 3 + m.r() * 8; m.re(x, y, 3, 2, ['#d08030', '#ecac4c', '#a0521e', '#fce090'][i % 4]); } }),
    () => sBild('schuppen', 32, 22, (m) => { for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const x = 6 + q * 9 + (r % 2) * 4, y = 4 + r * 6; for (let a = 0; a <= 12; a++) { const w = a / 12 * Math.PI; m.px(x + Math.cos(w) * 5, y + Math.sin(w) * 4, '#5a5a2c'); m.px(x + Math.cos(w) * 5, y + Math.sin(w) * 4 - 1, '#bcb464'); } } }),
    () => sBild('edelweiss', 22, 16, (m) => { for (const [x, y] of [[6, 8], [14, 5], [17, 11]]) { for (let q = 0; q < 6; q++) m.re(x + Math.cos(q) * 3, y + Math.sin(q) * 2.4, 2, 2, '#f8f4e4'); m.re(x, y, 2, 2, '#ecc864'); } }),
    () => sBild('stufenrest', 28, 16, (m) => { m.re(3, 5, 21, 8, '#a8845c'); m.re(3, 5, 21, 2, '#f0dcbc'); m.re(3, 11, 21, 2, '#7a5a40'); m.li(15, 5, 12, 12, '#6a4c36'); m.re(24, 9, 3, 4, '#ccaa7c'); }, '#4a382e')],
  tief: [
    () => pilzBild(0, '#1e9490', '#a8f4d0', '#b0a8c0'), () => pilzBild(1, '#8a44c4', '#ecc8ff', '#b0a8c0'), () => pilzBild(1, '#d06844', '#ffe0a0', '#b0a8c0'),
    () => sBild('splitter', 24, 22, (m) => { for (const [x, h, s, q] of [[4, 11, -2, 0], [9, 17, 0, 0], [15, 12, 2, 1]]) { const Q = BIO_KRIST[q].map(c => 'rgb(' + c.join() + ')'); vieleck(m, [[x, 20], [x + 6, 20], [x + 5 + s, 20 - h], [x + 2 + s, 17 - h]], Q[2]); m.li(x + 1, 19, x + 2 + s, 18 - h, Q[4]); m.li(x + 5, 19, x + 5 + s, 20 - h, Q[1]); } }, '#120e24'),
    () => sBild('leuchtmoos', 30, 16, (m) => { m.el(15, 8, 13, 6, '#1c5a64'); for (let i = 0; i < 46; i++) m.re(4 + m.r() * 21, 3 + m.r() * 10, 2, 1, ['#2c8a88', '#54c0a8', '#a8f4d0'][i % 3]); }),
    () => sBild('schnecke', 24, 22, (m) => { knolle(m, 12, 12, 10, 8.6, BIO.tief.stein3, 5); let w = 0, r = 8; for (let i = 0; i < 90; i++) { m.px(12 + Math.cos(w) * r, 12 + Math.sin(w) * r * 0.86, i % 9 ? '#1e1c34' : '#a0a4cc'); w += 0.2; r *= 0.976; } }, '#120e24'),
    () => sBild('leuchtpfuetze', 30, 14, (m) => { m.el(15, 7, 13, 5.4, '#0e2a4c'); m.el(15, 7.4, 11.4, 4.2, '#1a5a80'); m.re(8, 5, 6, 1, '#a0f4f0'); m.re(17, 8, 6, 1, '#38a0b8'); }),
    () => sBild('stummel', 18, 24, (m) => { for (let j = 0; j < 20; j++) { const b = 1 + j * 0.34; for (let i = -b; i < b; i++) { const c = tonVon(BIO.tief.stein3, 0.8 - (i / b) * 0.4, i + 20, j, 0.5); m.px(9 + i, 3 + j, 'rgb(' + c.join() + ')'); } } m.re(8, 3, 2, 1, '#a0f4f0'); }, '#120e24')],
  kueste: [
    () => sBild('muschel', 20, 16, (m) => { for (let q = 0; q < 9; q++) { const a = Math.PI + q / 8 * Math.PI; for (let i = 0; i < 9; i++) m.re(10 + Math.cos(a) * i, 13 + Math.sin(a) * i, 2, 2, q % 2 ? '#f0a898' : '#fbd8c8'); } m.re(7, 12, 6, 3, '#d88878'); }, '#6a4238'),
    () => sBild('seestern', 22, 20, (m) => { for (let q = 0; q < 5; q++) { const a = -1.57 + q * 1.2566; for (let i = 0; i < 9; i++) { const b = 5 - i * 0.5; m.el(11 + Math.cos(a) * i, 11 + Math.sin(a) * i, b / 1.6, b / 1.6, i < 3 ? '#f0905c' : '#e07444'); } for (let i = 1; i < 8; i += 2) m.px(11 + Math.cos(a) * i, 11 + Math.sin(a) * i, '#ffd8a8'); } }, '#7a3420'),
    () => sBild('treibholz', 32, 14, (m) => { for (let i = 0; i < 27; i++) { const y = 7 + Math.sin(i / 6) * 1.6; m.re(3 + i, y, 1, 4, '#a0907e'); m.re(3 + i, y, 1, 1, '#e8dcc4'); m.re(3 + i, y + 3, 1, 1, '#6a5a4c'); } m.li(19, 7, 24, 2, '#a0907e'); m.li(20, 7, 25, 2, '#c4b69e'); }, '#4a3c34'),
    () => sBild('tang', 28, 14, (m) => { for (let q = 0; q < 6; q++) for (let i = 0; i < 17; i++) m.re(3 + i * 1.2 + q, 4 + q * 1.2 + Math.sin(i / 2 + q) * 2, 2, 1, ['#3a5a3c', '#5a7a4a', '#7a9a5a'][(q + i) % 3]); }),
    () => sBild('schirm', 32, 24, (m) => { vieleck(m, [[3, 13], [8, 5], [16, 2], [24, 5], [29, 13]], '#c84454'); vieleck(m, [[11, 13], [16, 2], [21, 13]], '#f4ecd8'); m.re(16, 12, 1, 9, '#5a4a44'); m.re(16, 21, 4, 1, '#5a4a44'); }, '#3a2428'),
    () => sBild('handschuh', 18, 18, (m) => { m.re(5, 6, 8, 9, '#4a86b8'); for (let i = 0; i < 4; i++) m.re(5 + i * 2, 2 + (i % 2), 1.4, 6, '#6aa8d8'); m.re(12, 8, 4, 3, '#6aa8d8'); m.re(5, 13, 8, 2, '#f4ecd8'); }, '#223a50'),
    () => sBild('schluessel', 22, 12, (m) => { m.el(6, 6, 4, 4, '#d8a840'); m.el(6, 6, 2, 2, '#eedcac'); m.re(9, 5, 10, 2, '#d8a840'); m.re(9, 5, 10, 1, '#ffe49a'); m.re(15, 7, 2, 3, '#d8a840'); m.re(18, 7, 1, 2, '#d8a840'); }, '#6a4c18'),
    () => sBild('uhr', 20, 20, (m) => { m.el(10, 10, 8, 8, '#8a6a34'); m.el(10, 10, 6.6, 6.6, '#fbf6e4'); m.re(10, 5, 1, 5, '#2c2a34'); m.re(10, 10, 4, 1, '#c84454'); for (const [x, y] of [[10, 4], [15, 10], [10, 15], [4, 10]]) m.px(x, y, '#2c2a34'); }, '#4a3818'),
    () => sBild('boje', 22, 22, (m) => { m.el(11, 14, 8, 6, '#d85a3c'); m.el(9, 12, 4, 2, '#f8a07c'); m.re(4, 13, 15, 3, '#f4ecd8'); m.re(10, 3, 2, 7, '#5a4a44'); m.re(8, 2, 6, 2, '#ffd86a'); }, '#4a2418'),
    () => sBild('ente', 22, 18, (m) => { m.el(10, 11, 8, 5, '#f8cc3c'); m.el(15, 6, 4, 4, '#f8cc3c'); m.el(9, 9, 5, 2, '#ffec94'); m.re(18, 6, 4, 2, '#f08030'); m.px(16, 5, '#241c18'); m.el(7, 10, 3, 2, '#e0a820'); }, '#7a5410')],
  archiv: [
    () => sBild('buecher', 26, 20, (m) => { for (const [x, y, w, c] of [[3, 13, 19, '#7e404c'], [5, 9, 16, '#4a5e70'], [4, 5, 15, '#8c7450']]) { m.re(x, y, w, 4, c); m.re(x, y, w, 1, 'rgba(255,255,255,0.3)'); m.re(x + w - 3, y + 1, 3, 2, '#e8e0cc'); } }, '#120c12'),
    () => sBild('zettel', 30, 20, (m) => { for (let i = 0; i < 6; i++) { const x = 2 + m.r() * 18, y = 2 + m.r() * 11; m.re(x + 1, y + 1, 8, 6, '#1c1620'); m.re(x, y, 8, 6, i % 2 ? '#e8e0cc' : '#cfc4a8'); m.re(x + 1, y + 2, 5, 1, '#8a7e6c'); m.re(x + 1, y + 4, 4, 1, '#8a7e6c'); } }),
    () => sBild('buchauf', 24, 16, (m) => { m.re(2, 4, 20, 10, '#7e404c'); m.re(3, 3, 9, 9, '#f4ecd8'); m.re(12, 3, 9, 9, '#e0d6bc'); m.re(11, 3, 1, 10, '#a89a80'); for (let i = 0; i < 3; i++) { m.re(4, 5 + i * 2, 6, 1, '#a89a80'); m.re(14, 5 + i * 2, 5, 1, '#a89a80'); } }, '#120c12')],
};
const AUFWASSER = {
  gruen: [() => sBild('seerose', 30, 18, (m) => { for (const [x, y, a] of [[9, 8, 8], [21, 11, 7]]) { m.el(x, y + 1, a, a * 0.55, '#1c5a4c'); m.el(x, y, a, a * 0.55, '#3f8a42'); m.el(x - 1, y - 1, a * 0.6, a * 0.25, '#78c468'); vieleck(m, [[x, y], [x + a, y - 3], [x + a, y + 2]], '#2a7a92'); } m.el(10, 6, 3.4, 2.4, '#f8a8c4'); m.el(10, 5, 2, 1.6, '#fff0f4'); })],
  moor: [() => sBild('seerosem', 30, 18, (m) => { for (const [x, y, a] of [[9, 9, 8], [21, 10, 6]]) { m.el(x, y + 1, a, a * 0.55, '#1c3a40'); m.el(x, y, a, a * 0.55, '#3f5e46'); m.el(x - 1, y - 1, a * 0.6, a * 0.25, '#6a8a62'); } m.el(20, 8, 2.4, 1.8, '#e8e4d0'); })],
  stufen: [() => sBild('schwebestein', 34, 26, (m) => { felsen(m, 5, 8, 24, 13, BIO.stufen.stein3.slice().reverse().reverse(), 4); m.re(5, 7, 25, 3, '#98944a'); m.re(5, 7, 25, 1, '#dcd48c'); m.el(17, 24, 11, 2, 'rgba(120,150,190,0.45)'); })],
  tief: [() => sBild('algen', 28, 16, (m) => { for (let i = 0; i < 26; i++) m.re(3 + m.r() * 21, 3 + m.r() * 10, 2 + m.r() * 3, 1, ['#38a0b8', '#54ccb0', '#a0f4f0'][i % 3]); })],
  kueste: [() => sBild('riff', 32, 24, (m) => { m.el(16, 17, 14, 5, '#78d4d8'); m.el(16, 17, 12, 4, '#e0fbf4'); felsen(m, 7, 4, 18, 14, BIO.kueste.stein3, 6); }, null), () => sBild('welle', 30, 10, (m) => { for (let i = 0; i < 26; i++) m.re(2 + i, 5 - Math.sin(i / 26 * Math.PI) * 3, 1, 2, '#e0fbf4'); for (let i = 0; i < 18; i++) m.re(7 + i, 8 - Math.sin(i / 18 * Math.PI) * 2, 1, 1, '#78d4d8'); }), () => STREU.kueste[8]()],
};
function schmuecke(c, k) {                            // kleine Dinge fest in den Boden malen
  const r = STREU[bioVon(k)] ? bioVon(k) : 'gruen', L = STREU[r], N = AUFWASSER[r] || [], X = c.getContext('2d'), at = (x, y) => (k.z[y] || [])[x], belegt = new Set(); X.imageSmoothingEnabled = false; if (k.titel === 'Blätterdach' || k.innen) return;
  for (const e of (k.extras || []).concat((k.figuren || []).filter(f => !f.raeumtNicht))) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) belegt.add((e.x + a) + ',' + (e.y + b)); for (const t of k.tore || []) belegt.add(t[0] + ',' + t[1]); if (k.strom) for (const q in k.strom) belegt.add(q); if (k.schalter) for (const g of k.schalter.felder) for (const [x, y] of g) belegt.add(x + ',' + y);
  const dicht = k.schmuckdicht || (r === 'gruen' || r === 'moor' ? 0.1 : 0.15); const letzte = [];
  for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) {
    const f = at(x, y), h = hashI(x, y, 201); if (belegt.has(x + ',' + y)) continue;
    if (f === '.' && h < dicht) { let n = Math.floor(hashI(x, y, 202) * L.length); while (letzte.includes(n)) n = (n + 1) % L.length; letzte.push(n); if (letzte.length > Math.min(4, L.length - 2)) letzte.shift(); const b = L[n](), spiegeln = hashI(x, y, 205) > 0.5, px = Math.round(x * K2 + 16 - b.width / 2 + (hashI(x, y, 203) - 0.5) * 8), py = Math.round(y * K2 + 17 - b.height / 2 + (hashI(x, y, 204) - 0.5) * 8); X.fillStyle = 'rgba(16,20,30,0.2)'; X.beginPath(); X.ellipse(px + b.width / 2, py + b.height - 2, b.width * 0.42, 2.6, 0, 0, 7); X.fill(); if (spiegeln) { X.save(); X.translate(px + b.width, py); X.scale(-1, 1); X.drawImage(b, 0, 0); X.restore(); } else X.drawImage(b, px, py); }
    else if (f === '~' && N.length && h < (r === 'kueste' ? 0.035 : 0.045) && [-1, 0, 1].every(a => [-1, 0, 1].every(b => at(x + a, y + b) === '~'))) { const b = N[Math.floor(hashI(x, y, 202) * N.length)](); X.drawImage(b, x * K2 + 16 - (b.width >> 1), y * K2 + 16 - (b.height >> 1)); }
  }
}

// ---------- Groessere Dinge ----------
const teeReihe = (n) => sBild('teereihe' + n, 36, 34, (m) => { for (let q = 0; q < 3; q++) knolle(m, 7 + q * 11, 20 + (q % 2), 9, 10, ['#1c4a34', '#2c6a40', '#4a9050', '#7ebc64', '#c4e890'].map(farbe3), n * 3 + q, { rau: 0.3, rausch: 0.5 }); for (let i = 0; i < 9; i++) m.re(3 + m.r() * 29, 11 + m.r() * 9, 2, 1, '#d8f0a0'); for (let i = 0; i < 2; i++) { const x = 6 + ((n * 11 + i * 17) % 24); m.re(x, 14 + i * 4, 2, 2, '#ffffff'); m.px(x, 14 + i * 4, '#ffe49a'); } m.re(1, 29, 34, 3, '#6a4c36'); m.re(1, 29, 34, 1, '#a8845c'); }, '#20301c');
const kissen = (n) => sBild('kissen' + n, 38, 30, (m) => { const F = [['#8a4a6c', '#c47a9c', '#f0b4cc'], ['#3c4c90', '#6a80cc', '#b0c0f4'], ['#8a6a34', '#c8a050', '#f4dc98']]; const k = (x, y, w, h, P) => { m.el(x, y + 1, w, h, P[0]); m.el(x, y, w, h, P[1]); m.el(x - w * 0.25, y - h * 0.35, w * 0.55, h * 0.35, P[2]); for (const [a, b] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) m.re(x + a * w * 0.84 - 1, y + b * h - 1, 3, 3, P[2]); m.px(x, y, P[0]); }; k(12, 21, 10, 7, F[n % 3]); k(26, 22, 10, 6, F[(n + 1) % 3]); if (n % 2) k(19, 11, 10, 7, F[(n + 2) % 3]); }, '#1c1430');
const kristallGruppe = (n) => sBild('kristallgr' + n, 40, 46, (m) => { const Q = BIO_KRIST[n % 2].map(c => 'rgb(' + c.join() + ')'); for (const [x, w, h, s] of [[4, 9, 18, -4], [26, 9, 22, 5], [14, 12, 36, 0], [9, 8, 25, -3], [22, 7, 14, 2]]) { const a = x + s; vieleck(m, [[x, 43], [x + w, 43], [a + w, 43 - h], [a + w / 2, 38 - h], [a, 43 - h]], Q[2]); vieleck(m, [[x, 43], [x + w * 0.36, 43], [a + w * 0.4, 41 - h], [a, 43 - h]], Q[3]); vieleck(m, [[x + w * 0.72, 43], [x + w, 43], [a + w, 43 - h], [a + w * 0.65, 40 - h]], Q[1]); m.li(x + 1, 42, a + 1, 44 - h, Q[4]); } }, '#120e24');
const fahnen = (L) => sBild('fahnen' + L, L + 14, 96, (m) => { for (const x of [4, L + 4]) { m.re(x, 8, 3, 86, '#6a5244'); m.re(x, 8, 1, 86, '#b49474'); m.el(x + 1, 7, 3, 3, '#ecc864'); } const F = ['#d85a4c', '#f4c84c', '#f8f4e4', '#5aa86c', '#4a86c8'], y = (x) => 10 + Math.sin(x / L * Math.PI) * 17; for (let x = 0; x < L; x++) m.px(7 + x, y(x), '#5a4438'); for (let q = 0; q < (L - 12) / 18 - 0.5; q++) { const x = 8 + q * 18, h = y(x + 5), c = F[q % 5]; for (let i = 0; i < 12; i++) { m.re(7 + x + i, h + 1 + Math.sin(i / 3 + q) * 1, 1, 12 - (i % 2), c); } m.re(8 + x, h + 3, 9, 1, 'rgba(255,255,255,0.45)'); m.re(9 + x, h + 6, 6, 1, 'rgba(60,40,40,0.35)'); m.re(9 + x, h + 8, 5, 1, 'rgba(60,40,40,0.35)'); } });
const SCHMUCK = {                                      // [Karte]: [Bild, x, y] in Kacheln, Fuss unten auf dieser Kachel
  gipfel: [[() => fahnen(256), 11.34, 14], [() => fahnen(352), 10.34, 7]],
};
{
  const alt = kartenTeile; kartenTeile = function (k) {
    if (k.teile && !k.neu) return k.teile; if (!k.teile && k.bodenJe && k.bodenJe[k.bodenStand]) { k.teile = { boden: k.bodenJe[k.bodenStand], dinge: [], kaesten: hausKaesten(k) }; k.neu = true; } const erst = !k.teile, t = alt(k); if (k.innen) return t; if (erst) for (const c of t.boden) schmuecke(c, k);
    const at = (x, y) => (k.z[y] || [])[x], reg = bioVon(k), stelle = (b, x, y, vor) => t.dinge.push({ extra: true, x: Math.round(x * K2), y: y * K2 + (vor === undefined ? 30 : vor), t: Math.round((y + 1) * K2 - b.height), b });
    for (const o of t.dinge) if (o.b && !o.extra && !o.baum && !o.fenster && !o.fertigb2) { const x = Math.floor((o.x + o.b.width / 2) / K2), y = Math.round((o.t + o.b.height) / K2) - 1, f = at(x, y) === '^' ? '^' : at(x, y + 1) === '^' && o.b.height < 40 ? '^' : ''; if (f !== '^' || reg !== 'tief' || k.echo) continue; const b = k.id === 'stille' ? kissen((x * 3 + y) % 6) : hashI(x, y, 6) > 0.45 || k.id === 'kristallhalle' ? kristallGruppe((x + y) % 2) : null; if (!b) continue; const mx = o.x + o.b.width / 2, u = o.t + o.b.height; o.b = b; o.x = Math.round(mx - b.width / 2); o.t = u - b.height + 2; }
    if (k.id === 'terrassen') { for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (at(x, y) === 'k' && !(k.extras || []).some(e => e.x === x && e.y === y)) stelle(teeReihe((x * 3 + y) % 5), x - 0.06, y); }
    else for (const [b, x, y] of SCHMUCK[k.id] || []) stelle(b(), x, y);
    return t;
  };
}
