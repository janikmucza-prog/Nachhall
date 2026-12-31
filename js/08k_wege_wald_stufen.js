'use strict';
// ===================================================================
// NACHHALL  -  Vier Seitenwege: Regeln, Bilder, Ereignisse und Aufgaben. Die Karten stehen in js/05e_wege_wald_stufen.js
// Alles haengt sich in vorhandene Funktionen ein. Keine Regel gilt ausserhalb der eigenen Karte.
// ===================================================================
const SEITENWEG = {};                                // je Karte: boden(Bilder, k) malt einmal in den fertigen Boden, dinge(Liste, k) stellt Bilder dazu
{                                                    // eigener Namensraum fuer alles Folgende
{ const alt = kartenTeile; kartenTeile = function (k) {
  const S = SEITENWEG[k.id]; if (!S || (k.teile && !k.neu)) return alt(k); if (S.vorher) S.vorher(k); EINBILD = S.still || 0;
  const erst = !k.teile && !(k.bodenJe && k.bodenJe[k.bodenStand]), t = S.ganz ? S.ganz(k, alt) : alt(k); EINBILD = 0; if (S.nachher) S.nachher(k);
  if (erst && S.boden) S.boden(t.boden, k); if (S.dinge) S.dinge(t.dinge, k); return t;
}; }
// Bei Wasser malt bodenBild drei Bilder fuer die Wellen. Wolken bewegen sich unter der gemalten Decke ohnehin nicht, und im Moor genuegen zwei.
// Karten mit still: n hoeren deshalb nach n Bildern auf: nach dem letzten Pinselstrich des n-ten Bildes wird die Schleife verlassen. Das spart bis zur Haelfte der Ladezeit
let EINBILD = 0, GEMALT = []; const GENUG = { genug: true };
{ const alt = bodenBild; bodenBild = function (k) { if (!EINBILD) return alt(k); GEMALT = []; try { return alt(k); } catch (e) { if (e !== GENUG) throw e; return GEMALT; } }; }
{ const alt = dschungelLicht; dschungelLicht = function (k, X) { alt(k, X); if (EINBILD && X.canvas) { GEMALT.push(X.canvas); if (GEMALT.length >= EINBILD) throw GENUG; } }; }
// Wo das Randfeld Wolke ist, waechst ausserhalb der Karte kein Wald. Sonst ragen seine Spitzen unten ins Bild, und man ist nicht mehr weit oben
{ const alt = amAusgang; amAusgang = function (k, x, y) { return alt(k, x, y) || ((x < 0 || y < 0 || x >= k.w || y >= k.h) && !!(SEITENWEG[k.id] || {}).wolkenrand && kachelAussen(k, x, y) === '~'); }; }
Object.assign(LOOK, { anselm: { haar: '#a8703a', hemd: '#f0ead8', hose: '#3e4a6a', hut: '#5e3a62' }, swantje: { haar: '#9a3c2c', hemd: '#2e6e8a', hose: '#4a4a5a', lang: true }, jette: { haar: '#a86a34', hemd: '#c8483a', hose: '#2e3a5a', lang: true } });      // Dichter, Kartenzeichnerin, Treppenläuferin
// Laubhaufen: dieselbe Rechnung wie bei den Kronen der Baeume, nur frei geformt. H = [[x, y, rx, ry], ...]
function laubHaufen(w, h, H, P, saat, bluete) {
  const c = formBild(w, h, (x, y) => { const t = kronenTon(H, x, y); return t < 0 ? null : P[t]; }), m = malAuf(c.getContext('2d'), saat, c);
  for (let i = 0; i < bluete; i++) { const q = H[Math.floor(m.r() * H.length)], x = q[0] + (m.r() - 0.5) * q[2] * 1.5, y = q[1] + (m.r() - 0.6) * (q[3] || q[2]) * 1.3; if (kronenTon(H, Math.round(x), Math.round(y)) < 1) continue; const f = [['#fbd0e0', '#f090b4'], ['#ffffff', '#f4c8d8'], ['#ffe9a0', '#f0a860']][i % 5 ? i % 2 : 2]; m.re(x - 2, y - 1, 5, 3, f[1]); m.re(x - 1, y - 2, 3, 5, f[1]); m.re(x - 1, y - 1, 3, 2, f[0]); m.px(x, y, '#fff2a8'); }
  return umriss(c, '#0c2a20');
}
function staub(x, y, n, farben, hub) { if (!W.blaetter) W.blaetter = []; for (let i = 0; i < n; i++) W.blaetter.push({ x: x * K2 + 4 + Math.random() * 24, y: y * K2 + 20 + Math.random() * 10, vx: (Math.random() - 0.5) * 1.8, vy: -hub * (0.4 + Math.random()), t: 18 + Math.random() * 16, f: farben[i % farben.length], c: farben[i % farben.length] }); }

// ===================================================================
// LIEGENDER RIESE (Wald): ein Feld, zwei Ebenen. W.oben: 0 unten, 1 auf dem Stamm, 2 auf der Rampe dazwischen
// ===================================================================
const STAMM_ART = {};                                // 'x,y' -> o nur oben, b unten durch und oben drueber, r Rampe
{ const S = KARTEN.liegeriese.stamm, setz = (L, a) => { for (const [x, y, w, h] of L) for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) STAMM_ART[(x + i) + ',' + (y + j)] = a; }; setz(S.oben, 'o'); setz(S.bogen, 'b'); setz(S.rampe, 'r'); }
const aufStamm = () => !!(W && W.karte.id === 'liegeriese');
{ const alt = frei; frei = function (x, y) {
  if (!alt(x, y) || !aufStamm()) return alt(x, y); const a = STAMM_ART[x + ',' + y]; if (W.oben === 2) return a !== 'b';
  return W.oben ? !!a || kachel(x, y - 1) === 'L' : a !== 'o';
}; }
function stammEbene() { const a = STAMM_ART[W.s.x + ',' + W.s.y]; W.oben = a === 'o' ? 1 : a === 'r' ? 2 : a === 'b' ? (W.oben === undefined ? SP.flags.riese_oben || 0 : W.oben ? 1 : 0) : 0; SP.flags.riese_oben = W.oben ? 1 : 0; }
{ const alt = betreten; betreten = function (id, k) { alt(id, k); W.oben = undefined; if (id !== 'liegeriese') return; stammEbene(); W.dinge = STAMM_BOGEN.map(([x, y, w, h, t]) => ({ x, y, px: x * TS + (w - 1) * TS / 2, py: y * TS, tief: t || 20, male: () => W.oben ? null : stammStueck(x, y - h + 1, w, h) })); }; }
{ const alt = angekommen; angekommen = function () { if (aufStamm()) { const vor = W.oben; stammEbene(); if (vor === 1 && !W.oben) ton(43, 0.2, 'triangle', 0.08); } alt(); if (!aufStamm() || sperre || K || W.wechsel) return; const s = W.s;
  if (W.oben && !fl('riese_drauf')) return void ereignis(async () => { SP.flags.riese_drauf = 1; await sag('Du stehst auf dem Baum. Unter dir geht der Weg einfach weiter, als wärst du nicht da.'); });
  if (!W.oben && s.y === 13 && s.x > 15 && s.x < 19 && !fl('riese_hohl')) return void ereignis(async () => { SP.flags.riese_hohl = 1; await sag('Der Stamm ist innen hohl. Es riecht nach Harz und sehr altem Regen. Weiter hinten ist es noch dunkler.'); }); }; }
const STAMM_BOGEN = [[13, 13, 7, 2, 40], [24, 13, 2, 2, 40], [21, 8, 2, 2]];      // was verdeckt, wer unten durchgeht: x, unterste Zeile, Breite, Hoehe

// ---------- Bilder ----------
const HOLZ_TON = ['#24170f', '#3c2818', '#573b24', '#76532f', '#96703f', '#ba9458', '#d6b67a'].map(farbe3), STAMM_MOOS = ['#1c4a30', '#2a6a3a', '#3f8a42', '#62ac50', '#92d06c'].map(farbe3);
function stammTon(l, q, d, hell, moos) {             // l laengs, q quer (0 bis 1), d Breite in Punkten
  const y = q * d, f = rausch2(l, y * 5, 34, 5) * 0.6 + rausch2(l, y * 3, 11, 6) * 0.4, riss = Math.abs(rausch2(l * 0.45, y * 2.6, 13, 9) - 0.5), mo = rausch2(l, y * 1.4, 34, 7) * 0.7 + rausch2(l, y, 9, 8) * 0.3 + moos;
  if (mo > 0.66) return tonVon(STAMM_MOOS, hell * 0.72 + (rausch2(l, y, 4, 3) - 0.5) * 0.5 + (mo - 0.66), Math.round(l), Math.round(y), 0.6);
  return tonVon(HOLZ_TON, hell + (f - 0.5) * 0.42 - (riss < 0.035 ? 0.26 : riss < 0.07 ? -0.05 : 0), Math.round(l), Math.round(y), 0.45);
}
let STAMM_CV = null;
function stammBild() {                               // der ganze Riese ohne Wurzelteller und Krone, so gross wie die Karte
  if (STAMM_CV) return STAMM_CV; const k = KARTEN.liegeriese, mo = (x, y) => (k.z[y >> 5] || [])[x >> 5] === ',' ? 0.34 : 0;
  const weichMoos = (x, y) => (mo(x - 9, y) + mo(x + 9, y) + mo(x, y - 9) + mo(x, y + 9)) / 4, bogen = [[13, 2], [24, 2]];
  const c = formBild(36 * K2, 16 * K2, (x, y) => {
    const o = 12 * K2 - 7 + rausch2(x, 0, 21, 2) * 6, u = 15 * K2 - 5 + rausch2(x, 9, 17, 3) * 5;
    if (x > 5.4 * K2 && x < 34 * K2 && y >= o && y < u) {
      const ende = Math.max(0, (x - 30 * K2) / (4 * K2)), oo = o + ende * 10, uu = u - ende * 26; if (y < oo || y > uu) return null; const q = (y - oo) / (uu - oo);
      if (y > 14 * K2 - 3) for (const [a, w] of bogen) { const m = (a + w / 2) * K2, dx = (x - m) / (w * K2 / 2 - 1), dy = (15 * K2 - y) / 31; if (dx * dx * dx * dx + dy * dy < 0.86) return null; if (dx * dx * dx * dx + dy * dy < 1.12) return HOLZ_TON[dx < 0 ? 1 : 4]; }
      const hell = q < 0.05 ? 0.5 : q < 0.6 ? 0.76 - Math.abs(q - 0.3) * 0.34 : q < 0.65 ? 0.9 : 0.5 - (q - 0.65) * 1.05; return stammTon(x, q, 96, hell, weichMoos(x, y) + (q < 0.6 ? 0 : -0.06) + (y >= 14 * K2 ? 0.03 : 0));
    }
    const l = 21 * K2 - 4 + rausch2(y, 3, 15, 4) * 5, r = 23 * K2 + 3 - rausch2(y, 8, 17, 4) * 5; if (y > 4 * K2 && y < o + 1 && x >= l && x < r) { const q = (x - l) / (r - l); return stammTon(y + 900, q, 64, q < 0.06 ? 0.95 : q < 0.72 ? 0.8 - q * 0.22 : 0.52 - (q - 0.72) * 1.1, -0.04); }
    return null;
  }), m = malAuf(c.getContext('2d'), 77, c);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ',' && STAMM_ART[x + ',' + y]) hochFeld(m, x * K2, y * K2, hochSaat(x, y), false);
  // Astloecher, Baumpilze, abgebrochene Aeste
  const loch2 = (x, y, a, b) => { m.el(x, y, a + 4, b + 3, '#3c2818'); m.el(x - 1, y - 1, a + 3, b + 2, '#ba9458'); m.el(x, y, a + 1, b + 1, '#573b24'); m.el(x, y, a, b, '#1a100a'); m.el(x + 1, y + 1, a - 2, b - 2, '#0a0604'); };
  loch2(8.5 * K2, 12.55 * K2, 11, 8); loch2(18.5 * K2, 14.4 * K2, 6, 5); loch2(28.3 * K2, 14.3 * K2, 5, 4);
  for (const [x, y, n] of [[10.6, 14.55, 3], [16.4, 14.5, 4], [22.4, 14.5, 3], [27.2, 14.62, 2]]) for (let i = 0; i < n; i++) { const a = x * K2 + i * 9, b = y * K2 - (i % 2) * 7, w = 8 - i; m.el(a, b, w, 4, '#6a3a20'); m.el(a, b - 1, w, 3.4, '#d08a4a'); m.el(a - 1, b - 2, w - 2, 1.8, '#f4c88c'); m.re(a - w + 1, b + 2, w * 2 - 2, 1, '#fff0d0'); }
  // Nest am Ende des Astes: Zweige und linke Socken
  const nx = 22 * K2, ny = 4.1 * K2; m.el(nx, ny + 7, 70, 38, '#20140c'); m.el(nx, ny, 70, 38, '#4a3420'); for (let i = 0; i < 260; i++) { const w = m.r() * 6.283, r = 0.66 + m.r() * 0.34, x = nx + Math.cos(w) * 66 * r, y = ny + Math.sin(w) * 35 * r, l = 7 + m.r() * 9, d = w + 1.57 + (m.r() - 0.5) * 0.9; m.li(x - Math.cos(d) * l, y - Math.sin(d) * l * 0.55, x + Math.cos(d) * l, y + Math.sin(d) * l * 0.55, ['#6a4a2c', '#8a6840', '#b08a58', '#3c2818', '#caa46a'][i % 5]); } m.el(nx, ny + 1, 47, 22, '#3c2818'); m.el(nx, ny + 3, 45, 20, '#76532f'); for (let i = 0; i < 90; i++) { const w = m.r() * 6.283, r = Math.sqrt(m.r()), x = nx + Math.cos(w) * 40 * r, y = ny + 3 + Math.sin(w) * 17 * r; m.li(x - 5, y, x + 5, y + (i % 3) - 1, ['#96703f', '#ba9458', '#573b24'][i % 3]); }
  for (const [x, y, f, g] of [[-48, -14, '#c8443c', '#f4ecd8'], [44, 14, '#3e7ac8', '#c8dcf4'], [-30, 22, '#e0a030', '#fff0c0'], [34, -22, '#6a9c52', '#d8ecc0'], [2, 28, '#a86ac0', '#ecd8f4'], [58, -2, '#d86a8a', '#fbdce4'], [-60, 4, '#4a8a86', '#d0ecea']]) { const a = nx + x, b = ny + y; m.re(a - 1, b - 7, 7, 9, '#241810'); m.re(a - 1, b + 1, 12, 6, '#241810'); m.re(a, b - 6, 5, 8, f); m.re(a, b + 1, 10, 4, f); m.re(a, b - 6, 5, 2, g); m.re(a, b - 2, 5, 1, g); m.re(a + 7, b + 1, 3, 4, g); }
  // das duenne Ende: zwei Aeste stuetzen sich auf den Boden, dort steigt man auf
  const ast = (P, w0, w1) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [p, q] = P[i + 1], n = Math.hypot(p - a, q - b); for (let t = 0; t < n; t++) { const g = (i + t / n) / (P.length - 1), w = w0 + (w1 - w0) * g, x = a + (p - a) * t / n, y = b + (q - b) * t / n; for (let j = -w; j < w; j++) { const f = stammTon(x * 1.3 + i * 40, (j + w) / (2 * w), w * 2, 0.82 - (j + w) / (2 * w) * 0.5, -0.1); m.px(x, y + j, 'rgb(' + f.join() + ')'); } } } };
  ast([[33.4 * K2, 13.35 * K2], [34.4 * K2, 13.5 * K2], [35.2 * K2, 13.95 * K2]], 19, 13); for (let i = 0; i < 4; i++) { const x = (34.05 + i * 0.27) * K2, y = (13.28 + i * 0.1) * K2; m.re(x, y - 9, 2, 22 - i * 2, '#3c2818'); m.re(x + 2, y - 9, 1, 22 - i * 2, '#d6b67a'); }
  // die abgerutschte Rinde: hier kommt man hinunter, aber nicht wieder hinauf
  for (let y = 0; y < 40; y++) { const w = 27 - y * 0.12 + Math.sin(y / 5) * 1.5, x = 9 * K2 + Math.sin(y / 9) * 2, b = 14 * K2 - 9 + y; for (let i = -w; i < w; i++) { const q = (i + w) / (2 * w), f = rausch2(i * 6, y * 0.7, 9, 14), v = 0.86 - q * 0.22 - y * 0.007 + (f - 0.5) * 0.4 - (q < 0.06 || q > 0.94 ? 0.4 : 0); m.px(x + i, b, 'rgb(' + tonVon(HOLZ_TON, v, Math.round(i), y, 0.4).join() + ')'); } } for (let i = 0; i < 9; i++) { const x = 9 * K2 - 26 + i * 6; m.re(x, 15 * K2 - 1, 4, 3 + (i * 7) % 5, i % 2 ? '#ba9458' : '#76532f'); }
  return STAMM_CV = c;
}
function stammStueck(x, y, w, h) { return stoff('stamm' + [x, y, w, h], () => { const r = y < 9 ? 14 : 0, c = document.createElement('canvas'); c.width = w * K2 + r * 2; c.height = h * K2 + (r ? 6 : 13); c.getContext('2d').drawImage(stammBild(), x * K2 - r, y * K2 - (r ? 6 : 13), c.width, c.height, 0, 0, c.width, c.height); return c; }); }
function wurzelTeller() { return stoff('riesenteller', () => {
  const w = 190, h = 292, cx = 112, cy = 142, c = formBild(w, h, (x, y) => { const dx = (x - cx) / 56, dy = (y - cy) / 126, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx); if (r > 0.94 + rausch2(a * 22 + 80, 3, 5, 4) * 0.14) return null; const strahl = rausch2(a * 30 + 100, r * 9, 3, 6), erd = rausch2(x, y, 9, 2), l = 0.62 - dx * 0.24 - dy * 0.12 - r * 0.12; if (strahl > 0.58 && r > 0.2) return tonVon(HOLZ_TON, l + (strahl - 0.58) * 1.1, x, y, 0.4); return tonVon(['#22160f', '#3a271a', '#523925', '#6c4e33', '#866643', '#a58459'].map(farbe3), l - 0.12 + (erd - 0.5) * 0.5, x, y, 0.5); }), m = malAuf(c.getContext('2d'), 12, c);
  const wurzel = (x, y, a, l, d, b) => { for (let i = 0; i < l; i++) { const g = 1 - i / l, q = Math.max(1, d * g); m.el(x, y, q, q, '#24170f'); m.el(x - 0.6, y - 0.8, Math.max(0.8, q - 1), Math.max(0.8, q - 1), i % 5 ? '#76532f' : '#573b24'); m.re(x - q * 0.6, y - q * 0.7, Math.max(1, q * 0.6), 1, '#ba9458'); x += Math.cos(a); y += Math.sin(a); a += b * 0.03 + (m.r() - 0.5) * 0.16; } };
  for (const [x, y, a, l, d, b] of [[84, 52, -2.5, 62, 7, -0.5], [72, 96, -3.0, 58, 8, 0.4], [66, 146, 3.1, 60, 9, -0.5], [72, 196, 2.75, 60, 8, 0.5], [86, 236, 2.2, 52, 8, 0.6], [104, 22, -1.9, 30, 6, 0.8], [130, 26, -1.2, 28, 5, 0.8], [124, 258, 1.4, 34, 7, 0.7], [150, 240, 0.9, 30, 6, 0.8]]) { wurzel(x, y, a, l, d, b); wurzel(x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l * 0.4, a + 0.7, l * 0.42, d * 0.5, b); }
  m.el(cx + 6, cy + 4, 24, 46, '#24170f'); m.el(cx + 5, cy + 2, 22, 44, '#573b24'); for (let r = 40; r > 4; r -= 8) { m.el(cx + 5, cy + 2, r * 0.5, r, r % 16 ? '#96703f' : '#ba9458'); m.el(cx + 5, cy + 2, r * 0.5 - 1.5, r - 2.5, '#76532f'); }
  for (let i = 0; i < 46; i++) { const a = m.r() * 6.283, r = 0.4 + m.r() * 0.52, x = cx + Math.cos(a) * 54 * r, y = cy + Math.sin(a) * 122 * r; if (y < cy + 20 && i % 3) { m.el(x, y, 5, 3, '#2a6a3a'); m.re(x - 3, y - 2, 5, 1, '#62ac50'); } else { m.el(x, y, 3, 2.4, '#8c8578'); m.re(x - 2, y - 2, 3, 1, '#c4beb0'); } }
  for (let i = 0; i < 12; i++) { const x = 66 + m.r() * 86, y = 60 + m.r() * 170, l = 10 + m.r() * 22; for (let j = 0; j < l; j++) m.re(x + Math.sin(j * 0.4 + i) * 1.6, y + j, 1, 1, j % 4 ? '#8a6840' : '#d6b67a'); }
  return umriss(c, '#1a100a');
}); }
const riesenKrone = (n) => stoff('riesenkrone' + n, () => {      // dicht an dicht gesetzte Laubhaufen in einem Oval
  const r = mulberry(40 + n), [w, h, g] = [[344, 250, 27], [128, 190, 25], [156, 72, 19], [96, 76, 15]][n], H = [], a = w / 2 - g * 0.9, b = h / 2 - g * 0.8;
  for (let y = g, z = 0; y < h - g * 0.6; y += g * 0.95, z++) for (let x = g + (z % 2) * g * 0.6; x < w - g * 0.7; x += g * 1.2) { const p = x + (r() - 0.5) * g * 0.6, q = y + (r() - 0.5) * g * 0.5, d = ((p - w / 2) / a) ** 2 + ((q - h / 2) / b) ** 2; if (d < 1.05 + r() * 0.2) H.push([Math.max(g + 2, Math.min(w - g - 2, p)), Math.max(g, Math.min(h - g, q)), g * (0.86 + r() * 0.3), g * (0.72 + r() * 0.2)]); }
  H.sort((p, q) => p[1] - q[1]); return laubHaufen(w, h, H, [LAUB[2], LAUB[2], ['#1f5228', '#3a7c3a', '#5e9e4a', '#8cc05c', '#c2e088'].map(farbe3), ['#1f5228', '#3a7c3a', '#5e9e4a', '#8cc05c', '#c2e088'].map(farbe3)][n], 9 + n, [120, 34, 20, 9][n]);
});
SEITENWEG.liegeriese = {
  boden(L) {
    for (const c of L) { const X = c.getContext('2d'), m = malAuf(X, 5, c); X.imageSmoothingEnabled = false;
      // Schatten unter dem Stamm, die Durchgaenge selbst sind dunkel
      for (let i = 0; i < 16; i++) { X.fillStyle = 'rgba(10,20,16,' + (0.36 - i * 0.022).toFixed(3) + ')'; X.fillRect(5 * K2, 15 * K2 - 6 + i, 28.6 * K2, 1); } for (let i = 0; i < 12; i++) { X.fillStyle = 'rgba(10,20,16,' + (0.3 - i * 0.025).toFixed(3) + ')'; X.fillRect(23 * K2 + i, 5 * K2, 1, 7 * K2); }
      for (const a of [13, 24]) { m.re(a * K2, 14 * K2 - 8, 2 * K2, 40, '#1a120c'); for (let i = 0; i < 26; i++) { X.fillStyle = 'rgba(26,18,12,' + (0.8 - i * 0.03).toFixed(2) + ')'; X.fillRect(a * K2 + 2, 15 * K2 - 8 + i, 2 * K2 - 4, 1); } for (let i = 0; i < 20; i++) { X.fillStyle = 'rgba(14,20,14,' + (i * 0.03).toFixed(2) + ')'; X.fillRect(a * K2 + 3, 12 * K2 - 22 + i, 2 * K2 - 6, 1); } }
      for (const [x, s] of [[21 * K2 - 3, -1], [23 * K2 + 2, 1]]) for (let i = 0; i < 15; i++) { const q = Math.round(12 * Math.sqrt(1 - (i / 15) ** 2)); X.fillStyle = 'rgba(20,14,10,' + (0.85 - i * 0.045).toFixed(2) + ')'; X.fillRect(x + s * i - (s < 0 ? 1 : 0), 8 * K2 + 17 - q, 1, q * 2 + 2); }
      X.drawImage(stammBild(), 0, 0);
      for (let i = 0; i < 70; i++) { const x = 24 * K2 + m.r() * 14 * K2, y = 6 * K2 + m.r() * 13 * K2; if ('.,='.includes((KARTEN.liegeriese.z[y >> 5] || [])[x >> 5] || '#')) { m.re(x, y, 3, 2, i % 3 ? '#f8c4d8' : '#ffffff'); m.px(x + 1, y + 1, '#f090b4'); } }
    }
  },
  dinge(D) {
    const stell = (b, x, y, u) => D.push({ extra: true, b, x: Math.round(x), t: Math.round(u - b.height), y });
    stell(wurzelTeller(), 30, 16 * K2 + 20, 17 * K2 + 6); stell(riesenKrone(0), 28.2 * K2, 11 * K2 + 31, 12 * K2 + 12); stell(riesenKrone(1), 35.3 * K2, 13 * K2 + 31, 14.6 * K2); stell(riesenKrone(2), 28.7 * K2, 15 * K2 + 31, 16.1 * K2); stell(riesenKrone(3), 31.1 * K2, 14 * K2 + 10, 13.1 * K2);
  },
};

// ---------- Aufgabe: ein Klang, den keiner gehoert hat, geht nicht weg ----------
const RIESEN_KLANG = { '8,12': ['knack', 'Ein Riss, so breit wie dein Arm. Ganz hinten steckt etwas Spitzes, Kurzes, das seit sieben Jahren hinauswill.', 'KNACK. Jetzt hast du es. Es sticht ein bisschen.', 'Ein Riss im Holz. Du legst das Ohr daran. Das Holz hält die Luft an.'], '33,12': ['rausch', 'In der Krone hängt noch das ganze Rauschen vom Sturz. Es hat sich in den Blättern verheddert.', 'Du wickelst es auf wie Wolle. Es kitzelt.', 'Die Blätter hier zittern. Es geht aber gar kein Wind.'], '20,13': ['rums', 'Unter dem dicksten Stück ist der Boden platt wie ein Teller. Und auf dem Teller liegt der RUMS.', 'Du nimmst ihn mit beiden Händen. Bitte jetzt nicht hüpfen.', 'Hier hinten ist der Boden platt wie ein Teller. Etwas Großes liegt darauf. Man sieht es nicht. Man weiß es nur.'] };
const riesenZahl = () => ['knack', 'rausch', 'rums'].filter(n => fl('riese_' + n)).length;
Object.assign(EREIGNIS, {
  async riesenloch(x, y) {
    const [n, da, hab, vor] = RIESEN_KLANG[x + ',' + y], q = AUFGABEN.find(a => a.id === 'riese'); if (n === 'rums' && W.oben) return sag('Hier klingt der Stamm hohl. Als würde unter dir jemand die Luft anhalten.');
    if (qStand(q) !== 1 || fl('riese_' + n)) return sag(qStand(q) > 0 ? 'Leer. Nur noch ganz normale Stille.' : vor);
    await sag(da); if (n === 'knack') { ton(84, 0.05, 'square', 0.12); await pause(5); ton(60, 0.08, 'square', 0.1); } else if (n === 'rausch') for (let i = 0; i < 9; i++) { ton(90 - i * 3, 0.16, 'triangle', 0.03); await pause(4); } else { ton(26, 0.9, 'sawtooth', 0.12); ruettle(24, 0.08); }
    SP.flags['riese_' + n] = 1; await sag(hab); await sag('„' + q.name + '“: ' + riesenZahl() + ' von 3.' + (riesenZahl() === 3 ? ' Zusammen ergibt das einen Baum. Förster Korbinian wartet.' : ''));
  },
});
AUFGABEN.push({ id: 'riese', name: '7 Jahre zu spät', geber: ['liegeriese', 'g:liegeriese2'], ab: () => true, ort: () => 'liegeriese',
  start: ['Dreißig Jahre habe ich diesen Baum beobachtet. Jeden Tag. Ich wusste, irgendwann fällt er um, und dann bin ICH dabei.', 'Und dann war ich EINMAL Brötchen holen.', 'Keiner hat gehört, wie es klang. Aber ein Klang, den keiner hört, geht nicht weg. Er steckt noch drin. Schaust du mal in die Löcher?'],
  text: () => 'Finde die drei Klänge im Liegenden Riesen. ' + (fl('riese_knack') ? '' : 'Das Knacken: oben, bei der Wurzel. ') + (fl('riese_rausch') ? '' : 'Das Rauschen: in der Krone. ') + (fl('riese_rums') ? '' : 'Der Rums: tief unter dem Stamm. ') + 'Bisher ' + riesenZahl() + ' von 3.',
  fertig: () => riesenZahl() === 3, ende: ['Also DOCH ein Geräusch! Ich schreibe es ins Forstbuch. „Dienstag. Rums. Sieben Jahre zu spät.“', 'Hier, das hast du dir verdient. Und ein Brötchen. Es ist allerdings von damals.'], geld: 450, lohn: [['silbersiegel', 2], ['heiltee', 2]],
  danach: ['Ich bleibe noch. Der da hinten wackelt auch schon.', 'Diesmal habe ich die Brötchen dabei.'] });
{ const alt = EREIGNIS.aufgabe; EREIGNIS.aufgabe = async function (f) {      // bevor er sich bedankt, hoert man ihn endlich fallen
  if (f.id === 'g:liegeriese2' && qStand(AUFGABEN.find(q => q.id === 'riese')) === 1 && riesenZahl() === 3) { await rede('Alle drei? Warte. Erst die Brötchen weglegen. So. Jetzt.', f.name); await pause(30); ton(86, 0.05, 'square', 0.12); await pause(4); ton(62, 0.1, 'square', 0.12); await sag('KNACK.'); for (let i = 0; i < 16; i++) { ton(92 - i * 3, 0.2, 'triangle', 0.035); await pause(4); } await sag('Dann ein Rauschen, so lang wie ein Nachmittag.'); ton(24, 1.4, 'sawtooth', 0.14); ruettle(70, 0.2); await pause(40); await sag('RUMS.'); await pause(40); await sag('Ganz hinten, von der Flussaue, ruft jemand: „RUHE! HIER WIRD GEANGELT!“'); }
  return alt(f);
}; }
Object.assign(KARTEN_ORTE, { liegeriese: [131, 62, 'wild'] }); KARTEN_WEGE.push(['flussaue', 'liegeriese']); KARTEN_HINWEIS.liegeriese = 'Von der Flussaue nach Süden, rechts vom Fluss. Der Weg am Ufer geht dort weiter.';

// ===================================================================
// TREIBWIESE (Moor): ein Stueck Land, das losfaehrt, wenn man sich gegen den Rand stemmt. Wo es liegt, steht in SP.flags.wiese_x und wiese_y
// ===================================================================
const WIESE = (() => { const k = KARTEN.treibwiese, [X, Y, B, H] = k.insel, form = []; for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) if (k.z[Y + j][X + i] !== '~') form.push([i, j, k.z[Y + j][X + i]]); return { k, B, H, form, heim: [X, Y], x: X, y: Y }; })();
const wieseDa = () => !!(W && W.karte === WIESE.k), aufWiese = (x, y) => WIESE.form.some(([i, j]) => WIESE.x + i === x && WIESE.y + j === y);
function wieseWeg() { for (const [i, j] of WIESE.form) WIESE.k.z[WIESE.y + j][WIESE.x + i] = '~'; }
function wieseHin(x, y) { WIESE.x = x; WIESE.y = y; for (const [i, j, c] of WIESE.form) WIESE.k.z[y + j][x + i] = c; }
function wieseFrei(d) { const a = DX[d], b = DY[d]; return WIESE.form.every(([i, j]) => { const x = WIESE.x + i + a, y = WIESE.y + j + b; return kachel(x, y) === '~' || aufWiese(x, y); }); }
async function treibe(d) {                           // ein Feld weit, und noch eins, solange man drueckt
  const s = W.s, taste = ['down', 'up', 'left', 'right'][d], mit = [s, ...W.fig.filter(f => aufWiese(f.x, f.y)), ...W.wesen.filter(e => aufWiese(e.x, e.y))]; W.wesen = W.wesen.filter(e => !aufWiese(e.x, e.y) || mit.includes(e));
  const p = W.partner; if (p && !aufWiese(p.x, p.y)) Object.assign(p, { x: s.x, y: s.y, px: s.px, py: s.py }); if (p) mit.push(p); let n = 0;
  do {
    wieseWeg(); const x = WIESE.x, y = WIESE.y, alt = mit.map(m => [m.x, m.y]); ton(41 + n % 3, 0.5, 'sine', 0.05); W.treibt = d + 1;
    for (let i = 1; i <= 18; i++) { const t = i / 18 * TS; W.wiese.px = x * TS + DX[d] * t; W.wiese.py = y * TS + DY[d] * t; mit.forEach((m, q) => { m.px = alt[q][0] * TS + DX[d] * t; m.py = alt[q][1] * TS + DY[d] * t; }); await pause(1); if (!wieseDa()) return; }
    wieseHin(x + DX[d], y + DY[d]); mit.forEach((m, q) => { m.x = alt[q][0] + DX[d]; m.y = alt[q][1] + DY[d]; if (m.hx !== undefined) { m.hx = m.x; m.hy = m.y; } }); s.vx = s.x; s.vy = s.y; SP.flags.wiese_x = WIESE.x; SP.flags.wiese_y = WIESE.y; n++;
  } while (gehalten[taste] && wieseFrei(d) && n < 40);
  W.treibt = 0; if (!wieseFrei(d)) { ton(36, 0.25, 'triangle', 0.09); ruettle(5, 0.04); }
  if (!fl('wiese_los')) { SP.flags.wiese_los = 1; await sag('Das Ufer bewegt sich. Nein, Moment. Das Ufer bewegt sich nicht.'); }
}
{ const alt = schiebeDing; schiebeDing = function (x, y, d) {
  if (!wieseDa() || kachel(x, y) !== '~' || !aufWiese(W.s.x, W.s.y)) return alt(x, y, d); if (++W.s.schub < 7) return true; W.s.schub = 0;
  if (wieseFrei(d)) ereignis(() => treibe(d)); else ton(40, 0.1, 'triangle', 0.04); return true;
}; }
{ const alt = betreten; betreten = function (id, k) {
  alt(id, k); if (k !== WIESE.k) return; const s = W.s, [hx, hy] = WIESE.heim, [tx, ty] = k.tore[0]; wieseWeg();
  let x = SP.flags.wiese_x, y = SP.flags.wiese_y; if (x === undefined || y === undefined || (Math.abs(s.x - tx) < 2 && Math.abs(s.y - ty) < 3)) { x = hx; y = hy; } if (!WIESE.form.every(([i, j]) => (k.z[y + j] || [])[x + i] === '~')) { x = hx; y = hy; } wieseHin(x, y); SP.flags.wiese_x = x; SP.flags.wiese_y = y;
  for (const f of W.fig) if (WIESE.form.some(([i, j]) => hx + i === f.hx && hy + j === f.hy)) { f.x = f.hx = f.hx + x - hx; f.y = f.hy = f.hy + y - hy; f.px = f.x * TS; f.py = f.y * TS; }
  W.wiese = { px: x * TS, py: y * TS }; const mx = (WIESE.B - 1) / 2 * TS, my = (WIESE.H - 1) * TS, lage = (o) => ({ get px() { return W.wiese.px + mx + (o.dx || 0); }, get py() { return W.wiese.py + my + (o.dy || 0); } });
  const bei = (o) => Object.defineProperties({ ...o }, Object.getOwnPropertyDescriptors(lage(o)));
  W.dinge = [bei({ flach: 1, hoch: -40, male: () => wiesenWelle(W.treibt ? (bildNr >> 3) % 4 : (bildNr >> 5) % 4, W.treibt) }), bei({ flach: 1, hoch: -48, male: wiesenBild })];
  const [i, j] = WIESE.form.find(q => q[2] === 'k'); W.dinge.push(bei({ dx: i * TS - mx, dy: j * TS - my, male: heuBild, tief: 2 }));
}; }
{ const alt = ansprechen; ansprechen = function () { if (wieseDa()) { const x = W.s.x + DX[W.s.dir], y = W.s.y + DY[W.s.dir]; if (kachel(x, y) === 'k' && aufWiese(x, y)) return void ereignis(() => EREIGNIS.heuhaufen()); } return alt(); }; }

// ---------- Bilder ----------
function wiesenBild() { return stoff('mw_wiese' + (W && W.karte.region === 'moor' ? '' : 'x') + (W && W.karte.gemalt ? 'g' : ''), () => {      // die Wiese aus dem Bodenmaler: Karte mit Wiese minus Karte ohne Wiese
  const w = WIESE.B + 4, h = WIESE.H + 4, karte = (mit) => { const z = [...Array(h)].map(() => Array(w).fill('~')); if (mit) for (const [i, j, c] of WIESE.form) z[2 + j][2 + i] = c === 'k' ? '.' : c; return { id: 'mw_probe', wieKarte: W && W.karte.gemalt ? W.karte.id : '', gemalt: !!(W && W.karte.gemalt), titel: 'Probe', region: 'moor', w, h, z, tore: [], figuren: [{ x: 2, y: 4 }], extras: [], items: [] }; };
  const eins = (mit) => { EINBILD = 1; const c = kartenTeile(karte(mit)).boden[0]; EINBILD = 0; return c; }, A = eins(true), O = eins(false), X = A.getContext('2d'), a = X.getImageData(0, 0, A.width, A.height), o = O.getContext('2d').getImageData(0, 0, A.width, A.height), d = a.data, e = o.data, W1 = A.width, H1 = A.height;
  for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - e[i]) + Math.abs(d[i + 1] - e[i + 1]) + Math.abs(d[i + 2] - e[i + 2]) < 14) d[i + 3] = 0;
  const fest = (x, y) => { const p = (y * W1 + x) * 4; return x >= 0 && y >= 0 && x < W1 && y < H1 && d[p + 3] > 0 && d[p + 1] >= d[p + 2] + 4; }, erde = ['#17110e', '#2a1f18', '#42322a', '#5e4a3a'].map(farbe3);
  // unten schaut der Torf heraus, mit Wurzeln, die ins Wasser haengen
  for (let x = 0; x < W1; x++) { let u = -1; for (let y = H1 - 1; y > 0; y--) if (fest(x, y) && fest(x, y - 3)) { u = y; break; } if (u < 0) continue; const tief = 9 + Math.round(rausch2(x, 1, 9, 4) * 6) + (hashI(x, 3, 5) > 0.88 ? 8 : 0); for (let y = u - 2; y < u + tief && y < H1; y++) { const c = erde[Math.max(0, Math.min(3, Math.floor(3.4 - (y - u) / tief * 3.4 + (hashI(x, y, 7) - 0.5))))], p = (y * W1 + x) * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = y > u + tief - 4 ? 170 : 255; } }
  X.putImageData(a, 0, 0); const n = document.createElement('canvas'), r = 48; n.width = WIESE.B * K2 + r * 2; n.height = WIESE.H * K2 + r * 2; n.getContext('2d').drawImage(A, 64 - r, 64 - r, n.width, n.height, 0, 0, n.width, n.height); return n;
}); }
const wiesenWelle = (ph, faehrt) => stoff('mw_welle' + ph + (faehrt ? 'f' : ''), () => { const w = WIESE.B * K2 + 80, h = WIESE.H * K2 + 80, m = mal(w, h, 3), z = faehrt ? 3 : 2; for (let q = 0; q < z; q++) { const r = 4 + q * 9 + ph * 2.2, al = (faehrt ? 0.5 : 0.28) - q * 0.12 - ph * 0.03; m.x.strokeStyle = 'rgba(150,196,188,' + Math.max(0.04, al).toFixed(2) + ')'; m.x.lineWidth = 1.4; m.x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, e = 0.55, c = Math.cos(a), s = Math.sin(a), x = w / 2 + Math.sign(c) * Math.abs(c) ** e * (WIESE.B * 16 + r) + Math.sin(i * 1.7) * 1.5, y = h / 2 + 5 + Math.sign(s) * Math.abs(s) ** e * (WIESE.H * 16 + r * 0.8); if (i) m.x.lineTo(x, y); else m.x.moveTo(x, y); } m.x.stroke(); } return m.c; });
const heuBild = () => stoff('mw_heu', () => { const m = mal(60, 70, 8), G = ['#4a4020', '#7a6a30', '#a8944a', '#d0bc68', '#ece09a']; m.el(30, 62, 26, 7, 'rgba(12,18,16,0.4)'); for (let j = 0; j < 44; j++) { const b = 7 + Math.sin(Math.min(1, j / 34) * 1.57) * 18 + (j > 38 ? (j - 38) * 0.6 : 0); for (let i = -b; i < b; i++) { const v = 0.82 - (i + b) / (2 * b) * 0.5 - j / 44 * 0.16 + (rausch2(i * 1.2 + j * 0.3, j * 3, 5, 6) - 0.5) * 0.5; m.px(30 + i, 18 + j, 'rgb(' + tonVon(G.map(farbe3), v, Math.round(i) + 40, j, 0.4).join() + ')'); } } for (let i = 0; i < 46; i++) { const x = 8 + m.r() * 44, y = 24 + m.r() * 38; m.li(x, y, x + (m.r() - 0.5) * 9, y + 3 + m.r() * 5, G[1 + Math.floor(m.r() * 4)]); } m.re(44, 6, 2, 42, '#8a6840'); m.re(44, 6, 1, 42, '#c4a06a'); for (const x of [39, 44, 49]) m.re(x, 0, 2, 9, '#a4a8ac'); m.re(39, 8, 12, 2, '#7c8084'); m.el(20, 50, 9, 4, '#7a6a30'); m.el(20, 49, 7, 3, '#4a4020'); return umriss(m.c, '#1c1a10'); });
Object.assign(EXTRA_BILD, {
  mw_wegweiser: () => stoff('x_mwweg', () => {
    const m = mal(132, 176, 21), H = ['#2a201a', '#4c3a2e', '#6e5644', '#937659', '#b89a74']; m.el(66, 158, 40, 12, '#1c2e30'); m.el(66, 155, 36, 10, '#33443a'); m.el(62, 152, 28, 7, '#5f7458'); for (let i = 0; i < 26; i++) m.re(36 + m.r() * 56, 146 + m.r() * 12, 2, 4, ['#7a7a3c', '#a49c54', '#465a48'][i % 3]);
    for (let y = 14; y < 154; y++) { const x = 66 + (y - 154) * 0.06; m.re(x - 5, y, 11, 1, H[2]); m.re(x - 5, y, 3, 1, H[4]); m.re(x + 3, y, 3, 1, H[1]); if (hashI(y, 1, 3) > 0.82) m.re(x - 3, y, 5, 1, H[1]); }
    const brett = (y, l, s, g, f) => { const x0 = 61 + (y - 154) * 0.06 + (s < 0 ? 12 : -2); for (let i = 0; i < l; i++) { const sp = i > l - 9 ? (i - l + 9) * 0.8 : 0, x = x0 + s * i, yy = y + i * g * s; m.re(x, yy + sp, 1, 14 - sp * 2, H[f]); m.re(x, yy + sp, 1, 2, H[4]); m.re(x, yy + 12 - sp, 1, 2, H[1]); if (i > 8 && i < l - 12 && (i % 6) < 4) { m.re(x, yy + 5, 1, 1, '#241a14'); if (i % 6 < 3) m.re(x, yy + 8, 1, 1, '#241a14'); } } };
    brett(24, 56, 1, -0.12, 3); brett(38, 52, -1, -0.1, 2); brett(53, 44, 1, 0.16, 2); brett(66, 58, -1, 0.12, 3); brett(82, 50, 1, -0.05, 3); brett(97, 40, -1, -0.2, 2); brett(110, 46, 1, 0.22, 2);
    m.re(61, 104, 22, 2, '#a83a2c'); m.re(56, 7, 12, 8, '#3a3028'); m.el(58, 6, 7, 5, '#3c3c44'); m.el(56, 3, 4, 3, '#3c3c44'); m.re(51, 3, 3, 1, '#e0a030'); m.px(55, 2, '#ffffff'); m.re(63, 5, 6, 2, '#24242c');
    for (let i = 0; i < 9; i++) { const x = 34 + m.r() * 62, y = 34 + m.r() * 80, l = 6 + m.r() * 12; if (m.x.getImageData(x, y, 1, 1).data[3]) for (let j = 0; j < l; j++) m.re(x + Math.sin(j * 0.5), y + j, 1, 1, j % 3 ? '#5c6e4c' : '#8a9a64'); } return umriss(m.c, '#14181a');
  }),
  mw_tisch: () => stoff('x_mwtisch', () => { const m = mal(84, 64, 4); m.el(42, 56, 36, 7, 'rgba(12,18,16,0.35)'); for (const [x, s] of [[4, 1], [66, -1]]) { m.re(x, 26, 14, 4, '#7c6654'); m.re(x + (s > 0 ? 0 : 11), 8, 3, 30, '#94826a'); m.re(x + 1, 30, 3, 24, '#5e4a3e'); m.re(x + 10, 30, 3, 24, '#5e4a3e'); m.re(x + (s > 0 ? 0 : 11), 12, 3, 2, '#5e4a3e'); } m.re(20, 34, 4, 22, '#5e4a3e'); m.re(60, 34, 4, 22, '#5e4a3e'); m.re(16, 24, 52, 11, '#e4e0d0'); m.re(16, 24, 52, 2, '#ffffff'); for (let x = 18; x < 68; x += 8) { m.re(x, 26, 4, 9, '#b8584c'); } m.re(16, 35, 52, 5, '#c8c0ac'); for (let x = 18; x < 68; x += 8) m.re(x, 35, 4, 5, '#8c3e38'); for (let x = 16; x < 68; x += 4) m.re(x, 40, 2, 1, '#e4e0d0'); for (const x of [27, 57]) { m.el(x, 28, 6, 3, '#f8f4e8'); m.el(x, 28, 4, 1.8, '#c8d0cc'); } m.re(36, 13, 13, 14, '#4a5a62'); m.re(36, 13, 4, 14, '#7c9098'); m.el(42, 13, 7, 2.6, '#2c383e'); m.re(33, 16, 3, 3, '#4a5a62'); m.re(49, 16, 3, 3, '#4a5a62'); m.re(41, 8, 3, 3, '#2c383e'); m.el(42, 12, 6, 2, '#5a6c74'); m.re(60, 26, 7, 1, '#d0d4d8'); return umriss(m.c, '#171412'); }),
});
SEITENWEG.treibwiese = { still: 2, vorher() { wieseWeg(); }, nachher() { wieseHin(WIESE.x, WIESE.y); } };      // der Boden wird ohne die Wiese gemalt, sie kommt als eigenes Bild darueber

// ---------- Leute und Aufgabe ----------
Object.assign(EREIGNIS, {
  async heuhaufen() { return sag(['Heu von mindestens drei Dienstagen. Jemand hat ein Bett hineingedrückt.', 'Die Heugabel steckt genau in der Mitte. Vielleicht ist sie der Mast.'][zufall(2)]); },
  async mooswegweiser() { await sag('Sieben Schilder an einem Pfahl, mitten im Wasser. „Stelzenried, 2 Stunden.“ „Stelzenried, 3 Stunden.“ „Stelzenried, gestern noch hier.“'); await sag('Das unterste ist durchgestrichen. Oben sitzt ein Vogel und schaut in eine achte Richtung.'); },
  async mittagstisch() { return sag(SP.flags.q_mittag === 2 ? 'Zwei Teller. Neben dem einen liegt ein Löffel. Neben dem anderen auch. Sie hofft noch.' : 'Gedeckt für zwei. Auf dem einen Teller sitzt ein Frosch. Er wartet schon länger.'); },
});
AUFGABEN.push({ id: 'mittag', name: 'Nur kurz mähen', geber: ['treibwiese', 'g:treibwiese6'], an: ['treibwiese', 'g:treibwiese3'], ab: () => true, ort: () => 'treibwiese',
  start: ['Mein Mann ist nur kurz die Wiese mähen gegangen. Am Dienstag.', 'Als ich ihn zum Essen rufen wollte, war die Wiese weg. Und er drauf. Er mäht ja noch.', 'Bringst du ihm seine Suppe? Und halt den Topf gerade. Er merkt so was.'],
  text: 'Bring Wendelin seine Suppe. Er mäht die Treibwiese. Sie liegt da, wo du zuletzt ausgestiegen bist.', bote: 1, fertig: () => true,
  ende: ['Suppe! Dann ist es ja erst Mittag. Ich dachte schon, es wäre spät geworden.', 'Sag ihr, ich komme, sobald ich fertig bin. Es wächst nur hinter mir immer gleich nach.'], geld: 900, lohn: [['starksud', 1], ['silbersiegel', 2]],
  danach: ['„Sobald ich fertig bin“, sagt er. Das hat er vor der Hochzeit auch gesagt.', 'Solange er mäht, weiß ich wenigstens, dass er nicht im Wasser liegt.'], danachAn: ['Von hier hat man die beste Aussicht auf unser Haus. Mal von links, mal von rechts.', 'Und nicht gegen den Rand stemmen! Außer du willst wohin.'] });
{ const alt = zielHier; zielHier = function () { if (ortAussen(W.karte.id) !== 'treibwiese') return alt(); const s = schrittVon(ZIELE[1]); return s ? satzVon(s) : ''; }; }
Object.assign(KARTEN_ORTE, { treibwiese: [96, 132, 'moor'] }); KARTEN_WEGE.push(['torfstich', 'treibwiese']); KARTEN_HINWEIS.treibwiese = 'Vom Torfstich nach Süden, rechts unten. Dort, wo angeblich nichts ist.';

// ===================================================================
// ZUNGENGRAT (Stufen): wer n gerade Schritte Anlauf hat, fliegt n Wolkenfelder weit, hoechstens fuenf
// ===================================================================
const ANLAUF = { n: 0, d: -1, ruhe: 0 }, aufGrat = () => !!(W && W.karte.id === 'zungengrat'), GRAT_KREIDE = [];
for (const [a, b] of KARTEN.zungengrat.netz) { const n = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) - 1, dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); GRAT_KREIDE.push([a[0], a[1], dx, dy, n], [b[0], b[1], -dx, -dy, n]); }
{ const alt = betreten; betreten = function (id, k) { alt(id, k); ANLAUF.n = 0; ANLAUF.ruhe = 0; W.dunst = []; if (id === 'zungengrat') W.dinge = [{ get px() { return W.s.px; }, get py() { return W.s.py; }, flach: 1, hoch: -32, male: anlaufStaub }]; }; }
{ const alt = angekommen; angekommen = function () { if (aufGrat()) { const s = W.s, c = kachel(s.x, s.y); ANLAUF.n = c === ',' ? 0 : ANLAUF.d === s.dir ? Math.min(5, ANLAUF.n + 1) : 1; ANLAUF.d = s.dir; ANLAUF.ruhe = 0; if (ANLAUF.n > 1) ton(52 + ANLAUF.n * 3, 0.05, 'triangle', 0.025); if (c === '_' && !fl('grat_zunge')) { SP.flags.grat_zunge = 1; alt(); if (!sperre) ereignis(async () => { ton(31, 0.5, 'sawtooth', 0.05); ruettle(16, 0.05); await sag('Unter deinen Füßen gluckst es. Der Berg ist kitzlig.'); }); return; } } alt(); }; }
{ const alt = weltSchritt; weltSchritt = function () { if (aufGrat() && !sperre) { if (W.s.geht > 0) ANLAUF.ruhe = 0; else if (++ANLAUF.ruhe > 24) ANLAUF.n = 0; } alt(); }; }
function gratZiel(x, y, d) { for (let i = 1; i <= 6; i++) if (kachel(x + DX[d] * i, y + DY[d] * i) !== '~') return i > 1 && frei(x + DX[d] * i, y + DY[d] * i) ? i : 0; return 0; }
async function gratSprung(d, weit) {                 // weit = Felder bis zum Land. Reicht der Anlauf nicht, spuckt die Wolke einen zurueck
  const s = W.s, k = W.karte, x = s.x, y = s.y, n = ANLAUF.n, da = n >= weit - 1, L = da ? weit : n; ANLAUF.n = 0; s.dir = d;
  const flug = async (a, b, hoehe, T) => { for (let i = 1; i <= T; i++) { const t = i / T, w = a + (b - a) * t; s.px = (x + DX[d] * w) * TS; s.py = (y + DY[d] * w) * TS; s.sprung = Math.max(1, Math.round(32 * (1 - t))); await pause(1); if (W.karte !== k) return false; } s.sprung = 0; return true; };
  if (kachel(x, y) === '_') { ton(34, 0.6, 'sawtooth', 0.05); ton(41, 0.4, 'triangle', 0.05); } for (let i = 0; i < 3; i++) ton(60 + i * 5 + n * 2, 0.16, 'triangle', 0.05);
  if (!await flug(0, L, 1, 10 + L * 7)) return;
  if (da) { s.vx = x; s.vy = y; s.x = x + DX[d] * L; s.y = y + DY[d] * L; s.px = s.x * TS; s.py = s.y * TS; const p = W.partner; if (p) Object.assign(p, { x: s.x, y: s.y, px: s.px, py: s.py }); staub(s.x, s.y, 10, ['#f4ecd8', '#d4b896', '#ffffff'], 0.7); ton(45, 0.12, 'triangle', 0.08); SP.flags.grat_weit = Math.max(SP.flags.grat_weit || 0, L - 1); }
  else { staub(x + DX[d] * L, y + DY[d] * L, 16, ['#ffffff', '#d8ebf9', '#b7d3ec'], 0.9); ton(38, 0.3, 'sine', 0.1); await pause(12); ton(70, 0.2, 'triangle', 0.06); if (!await flug(L, 0, 1, 14 + L * 3)) return; s.px = x * TS; s.py = y * TS; if (!fl('grat_kurz')) { SP.flags.grat_kurz = 1; await sag('Pff. Die Wolke hat dich zurückgespuckt. ' + n + ' Schritte Anlauf, ' + n + ' Wolken weit. Da fehlt noch was.'); } }
}
{ const alt = schiebeDing; schiebeDing = function (x, y, d) {
  if (!aufGrat() || kachel(x, y) !== '~') return alt(x, y, d); if (ANLAUF.d !== d) ANLAUF.n = 0; const s = W.s, weit = gratZiel(s.x, s.y, d), n = ANLAUF.n; if (!weit || !n || (n < 2 && weit > 2)) return alt(x, y, d);
  ZIEH.rest = 0; ereignis(() => gratSprung(d, weit)).then(() => { if (aufGrat() && !sperre && !W.wechsel && W.s.geht <= 0 && !UI.length) { angekommen(); ANLAUF.n = 0; } }); return true;
}; }
{ const alt = ansprechen; ansprechen = function () { if (aufGrat()) { const x = W.s.x + DX[W.s.dir], y = W.s.y + DY[W.s.dir]; if (kachel(x, y) === 'k') return void ereignis(() => EREIGNIS.zungengesicht()); } return alt(); }; }

// ---------- Bilder ----------
function anlaufStaub() { const n = ANLAUF.n, d = ANLAUF.d; if (n < 2 || sperre || !W.s.geht) return null; const ph = (bildNr >> 2) % 4; return stoff('zg_staub' + n + d + ph, () => { const m = mal(144, 144, n * 7 + ph); for (let i = 0; i < n * 3; i++) { const w = 6 + ((i * 7 + ph * 5) % (n * 9)), q = (m.r() - 0.5) * 14, x = 72 - DX[d] * w + (DX[d] ? 0 : q), y = 78 - DY[d] * w + (DY[d] ? 0 : q * 0.5) - w * 0.12, r = 2 + (w / 9) * 0.8; m.el(x, y, r + 1, r * 0.7 + 1, 'rgba(190,160,122,' + (0.75 - w / 80).toFixed(2) + ')'); m.el(x - 0.5, y - 1, r, r * 0.6, 'rgba(250,240,218,' + (0.9 - w / 70).toFixed(2) + ')'); } return m.c; }); }
function zungenKopf() { return stoff('zg_kopf', () => {      // ein Berg mit Gesicht: Stirn mit Moos und Baeumchen, Schlafaugen, Knollennase, offener Mund ueber der Zunge
  const w = 380, h = 262, P = BIO.stufen.stein3.map(c => typeof c === 'string' ? farbe3(c) : c), mx = w / 2, m0 = 246;
  const halb = (y) => { const t = y / h; return 118 + 52 * Math.sin(Math.min(1, t * 1.25) * 1.57) + (t > 0.8 ? (t - 0.8) * 60 : 0) + (rausch2(1, y, 15, 4) - 0.5) * 12; }, oben = (x) => 30 + ((x - mx) / 150) ** 4 * 26 + (rausch2(x, 1, 23, 5) - 0.5) * 12;
  const kugel = (x, y, cx, cy, rx, ry) => { const a = (x - cx) / rx, b = (y - cy) / ry, r = a * a + b * b; return r > 1 ? -1 : 0.62 - a * 0.26 - b * 0.34 + Math.sqrt(1 - r) * 0.16; };
  const mund = (x, y) => { const a = (x - mx) / 92, b = (y - 204) / (y < 204 ? 20 : 62); return y > 188 + Math.abs(a) * -10 && a * a + b * b < 1 && y > 194 - a * a * 14; };
  const c = formBild(w, h, (x, y) => {
    const b = halb(y), u = (x - mx) / b; if (Math.abs(u) > 1 || y < oben(x)) return null; const S = (v) => tonVon(P, v, x, y, 0.5);
    if (mund(x, y)) return y < 206 ? [48, 30, 26] : [74 - Math.min(20, (y - 206) * 0.5), 40, 38];
    let v = 0.66 - u * 0.2 - Math.abs(u) ** 5 * 0.24 - (y / h) * 0.1 + (rausch2(x, y * 2.2, 26, 7) - 0.5) * 0.3 + (rausch2(x, y, 6, 8) - 0.5) * 0.12;
    const lage = (y + rausch2(x, 3, 40, 9) * 26) % 41; if (lage < 1.6 && rausch2(x, y, 30, 12) > 0.36) v -= 0.3; else if (lage < 3.4) v += 0.1;
    const n = kugel(x, y, mx, 150, 31, 34), n2 = kugel(x, y, mx - 26, 164, 18, 15), n3 = kugel(x, y, mx + 26, 164, 18, 15); if (n > 0) v = n + (rausch2(x, y, 9, 2) - 0.5) * 0.12; else if (n2 > 0) v = n2; else if (n3 > 0) v = n3 - 0.1; else if (Math.abs(x - mx) < 20 && y > 84 && y < 150) v += x < mx ? 0.12 : -0.12; else if (y > 150 && y < 190 && Math.abs(x - mx) < 50 - Math.abs(y - 170) * 0.5) v -= 0.14;
    for (const s of [-1, 1]) { const ex = mx + s * 72, a = (x - ex) / 40, q = (y - 112) / 27; if (a * a + q * q < 1) v = q > 0.08 + a * a * 0.16 ? (q < 0.22 + a * a * 0.16 ? 0.02 : 0.42 - q * 0.2) : 0.84 - a * s * 0.06 - (q + 1) * 0.1 - ((y % 11) < 1 ? 0.14 : 0); else if (a * a + q * q < 1.24) v -= 0.18; const g = kugel(x, y, ex - s * 4, 78 - s * (x - ex) * 0.16, 50, 13); if (g > 0) v = g + 0.08 + (rausch2(x, y, 5, 4) - 0.5) * 0.2; const k = kugel(x, y, mx + s * 116, 172, 34, 30); if (k > 0) v = Math.max(v, k * 0.98); }
    for (const [r, t] of [[1.02, 0.2], [1.16, 0.12]]) { const a = (x - mx) / (92 * r + 10), b2 = (y - 204) / (y < 204 ? 30 * r : 72 * r); if (y > 184 && a * a + b2 * b2 < 1) { v += y < 204 ? t : -t * 0.6; break; } }
    return S(Math.max(0.02, Math.min(0.98, v)));
  }), m = malAuf(c.getContext('2d'), 31, c);
  for (let i = 0; i < 9; i++) { const x = mx - 66 + i * 15.6, y = 192 - Math.abs(i - 4) * 1.2; if (i === 6) continue; m.re(x, y, 12, 13 + (i % 3) * 2, '#8a6e54'); m.re(x, y, 11, 12 + (i % 3) * 2, '#f0dcbc'); m.re(x, y, 3, 11 + (i % 3) * 2, '#fff6de'); m.re(x + 9, y, 2, 12, '#c8a684'); }
  // Moos auf der Stirn, auf den Brauen und auf der Nase
  for (let x = 40; x < w - 40; x++) { const o = Math.round(oben(x)), l = 8 + rausch2(x, 2, 13, 3) * 22; for (let y = 0; y < l; y++) { const v = 0.95 - y / l * 0.7 + (hashI(x, y, 4) - 0.5) * 0.3; m.re(x, o + y - 3, 1, 1, v > 0.8 ? '#c4bc68' : v > 0.55 ? '#a8a44e' : v > 0.3 ? '#8a8a3e' : '#646a30'); } }
  for (let i = 0; i < 90; i++) { const [cx, cy, a, b] = [[mx - 68, 72, 40, 6], [mx + 68, 72, 40, 6], [mx - 4, 122, 14, 6]][i % 3], x = cx + (m.r() - 0.5) * 2 * a, y = cy + (m.r() - 0.5) * 2 * b; m.re(x, y, 5, 2, ['#98944a', '#bcb464', '#77763a'][i % 3]); m.re(x + 1, y + 2, 1, 3 + m.r() * 4, '#77763a'); }
  for (const [x, y, l] of [[78, 60, 30], [300, 58, 36], [318, 96, 24], [56, 120, 26]]) for (let i = 0; i < 4; i++) for (let j = 0; j < l - i * 5; j++) m.re(x + i * 5 + Math.sin(j * 0.3 + i) * 1.5, y + j, 1, 1, j % 5 < 2 ? '#bcb464' : '#77763a');
  return umriss(c, '#2c201a');
}); }
const zungeBild = () => stoff('zg_zunge', () => { const w = 132, h = 262, P = ['#6e2c34', '#94404a', '#b85a62', '#d47c80', '#e8a09c', '#f8c8bc'].map(farbe3), c = formBild(w, h, (x, y) => {
  const b = 55 + Math.min(1, y / 60) * 5 + Math.sin(y / 29) * 2, r = h - 14; let u = (x - w / 2) / b; const e = y > r - 62 ? (y - r + 62) / 62 : 0; if (e > 1.2) return null; const br = e > 0 ? Math.sqrt(Math.max(0, 1 - Math.min(1, e / 1.0) ** 2.6)) : 1; if (e > 1 || Math.abs(u) > br) { const o = y - 12, e2 = o > r - 62 ? (o - r + 62) / 62 : 0, b2 = e2 > 0 ? Math.sqrt(Math.max(0, 1 - Math.min(1, e2) ** 2.6)) : 1; if (e > 0.3 && e2 <= 1 && Math.abs(u) <= b2) return tonVon(P, 0.16 - u * 0.1, x, y, 0.5); return null; }
  const rand = (br - Math.abs(u)) * b, rille = Math.abs(x - w / 2 + Math.sin(y / 34) * 2.5); let v = 0.62 - u * 0.12 + (rausch2(x, y, 17, 3) - 0.5) * 0.18 - (y < 34 ? (34 - y) / 34 * 0.55 : 0); if (rand < 3) v += u < 0 ? 0.2 : -0.26; else if (rand < 8) v += u < 0 ? 0.08 : -0.12; if (rille < 1.6 && y < r - 34) v -= 0.3; else if (rille < 5 && y < r - 28) v += x < w / 2 ? -0.08 : 0.1; if (hashI(x >> 1, y >> 1, 6) > 0.93) v += 0.16; return tonVon(P, v, x, y, 0.45);
}); return umriss(c, '#4a1e26'); });
SEITENWEG.zungengrat = { still: 1, wolkenrand: 1,
  boden(L) { for (const c of L) { const X = c.getContext('2d'), m = malAuf(X, 8, c); X.imageSmoothingEnabled = false; const zx = 19.5 * K2 - 66, zy = 8 * K2 + 4;
    X.globalAlpha = 0.3; X.fillStyle = '#5a86b4'; X.beginPath(); X.ellipse(19.5 * K2 + 10, 15.4 * K2 + 22, 62, 22, 0, 0, 7); X.fill(); X.globalAlpha = 1; X.drawImage(zungeBild(), zx, zy);
    const F = ['#fff8e4', '#ffffff']; for (const [x, y, dx, dy, n] of GRAT_KREIDE) { const a = x * K2 + 16 - dx * 3, b = y * K2 + 16 - dy * 2; for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 5, u = i === 4 ? 0 : 1; if (dx) { if (u) m.re(a - 5, b + (i - (Math.min(n, 4) - 1) / 2) * 5, 11, 2, F[i % 2]); else m.li(a - 5, b + 9, a + 6, b - 9, F[0]); } else if (u) m.re(a + (i - (Math.min(n, 4) - 1) / 2) * 5, b - 5, 2, 11, F[i % 2]); else m.li(a - 9, b + 5, a + 10, b - 5, F[0]); } }
    // vor jedem Absprung ist das Gras plattgetreten
    for (const [x, y, dx, dy, n] of GRAT_KREIDE) if (KARTEN.zungengrat.z[y][x] !== '_') for (let i = 1; i <= n; i++) { const p = (KARTEN.zungengrat.z[y - dy * i] || [])[x - dx * i]; if (p !== '.' && p !== '*') continue; const a = (x - dx * i) * K2 + 16, b = (y - dy * i) * K2 + 16; for (const s of [-1, 1]) { const t = s * 5; m.el(a + (dx ? s * 7 : t), b + (dy ? s * 7 : t * 0.7), dx ? 4 : 3, dy ? 4 : 2.4, 'rgba(74,66,30,0.38)'); } } } },
  dinge(D) { const b = zungenKopf(); D.push({ extra: true, b, x: Math.round(19.5 * K2 - b.width / 2), t: 9 * K2 - 6 - b.height, y: 8 * K2 + 20 }); },
};

// ---------- Aufgabe ----------
Object.assign(EREIGNIS, { async zungengesicht() { ton(33, 0.5, 'sawtooth', 0.05); return sag(['Der Berg streckt allen die Zunge heraus. Er meint es nicht persönlich.', 'Du klopfst an die Lippe. Von ganz tief drinnen kommt ein „Aaah“.', 'Zwischen zwei Zähnen steckt ein Wanderstock. Vermutlich von jemandem, der „nur mal gucken“ wollte.'][zufall(3)]); } });
AUFGABEN.push({ id: 'anlauf', name: 'Gedicht mit Anlauf', geber: ['zungengrat', 'g:zungengrat5'], an: ['windgrat', 'g:windgratζ'], ab: () => true, ort: () => 'windgrat',
  start: ['Ich bin vor acht Tagen hier gelandet. Zurück braucht man zwei Schritte Anlauf. ZWEI!', 'Aber nach dem ersten fällt mir jedes Mal eine Zeile ein. Und dann muss ich stehen bleiben.', 'Bring dieses Gedicht zu Wetterfrau Isobel am Windgrat. Es ist acht Tage lang und hat noch keinen Schluss.'],
  text: 'Bring Anselms Gedicht zu Wetterfrau Isobel. Sie steht oben am Windgrat.', bote: 1, fertig: () => true,
  ende: ['„Du kommst in Schüben. Und wenn du gehst, geht mir der Hut.“ Schön. Das ist über den Wind, oder?', '...', 'Es ist nicht über den Wind. Ach du liebes bisschen. Hier, nimm das. Ich muss mich unter einen Felsen setzen.'], geld: 1100, lohn: [['starksud', 2], ['silbersiegel', 2]],
  danach: ['Sie hat es gelesen? GANZ? Auch die Stelle mit dem Hut?', 'Ich nehme sofort Anlauf. Ich ... warte. Da ist wieder eine Zeile.'], danachAn: ['Vorhersage für morgen: heiter. Frag nicht, warum.', 'Wenn er es bis hierher schafft, darf er mit unter meinen Felsen. Da geht der Wind über einen hinweg.'] });
Object.assign(KARTEN_ORTE, { zungengrat: [112, 108, 'stufe', 1] }); KARTEN_WEGE.push(['windgrat', 'zungengrat']); KARTEN_HINWEIS.zungengrat = 'Vom Windgrat nach Süden, hinter der Wiese. Man sieht die Zunge schon von oben.';

// ===================================================================
// WENDELSTEIN (Stufen): einmal um den Turm ist ein Stockwerk hoeher. Die Stockwerke liegen in der Karte nebeneinander,
// im Norden sehen sie Punkt fuer Punkt gleich aus, und dort wechselt man unbemerkt von einem ins andere
// ===================================================================
const WENDEL = KARTEN.wendelstein.wendel, aufWendel = () => !!(W && W.karte.id === 'wendelstein'), wendelStock = (x) => Math.max(0, Math.min(WENDEL.stock - 1, Math.floor(x / WENDEL.breit)));
{ const alt = angekommen; angekommen = function () {
  if (aufWendel()) { const s = W.s, V = WENDEL, n = wendelStock(s.x), a = s.x - n * V.breit;
    if (s.y < V.grenze) { const hoch = a === V.mitte - 1 && s.dir === 2 && n < V.stock - 1, runter = a === V.mitte && s.dir === 3 && n > 0; if (hoch || runter) wendelWechsel(hoch ? 1 : -1, n); } }
  alt();
}; }
function wendelWechsel(r, n) {                       // Spieler, Begleiter und alles, was gerade fliegt, ruecken um ein Stockwerk, die Kamera also auch
  const s = W.s, d = r * WENDEL.breit, p = W.partner; s.x += d; s.vx = (s.vx || s.x) + d; s.px = s.x * TS; if (p) { p.x += d; p.px += d * TS; if (p.vx !== undefined) p.vx += d; if (p.zx !== undefined) p.zx += d; }
  for (const b of W.blaetter || []) b.x += d * K2; for (let i = 0; i < 3; i++) ton(r > 0 ? 62 + i * 4 + n * 2 : 70 - i * 4 + n * 2, 0.22, 'triangle', 0.035);
}
// Dunst und Bluemchen haengen sonst an der Spalte der Karte und wuerden beim Wechsel springen. Hier zaehlt nur die Spalte im Stockwerk
{ const H = hashI, atmo = zeichneAtmo, stimmung = zeichneStimmung;
  zeichneAtmo = function (d) { atmo(d); if (aufWendel()) hashI = (x, y, s) => H(s === 90 || s === 19 ? x % WENDEL.breit : x, y, s); };      // gilt nur bis zeichneStimmung, also fuer die Bluemchen
  zeichneStimmung = function (k, kx, ky, dunkel) { hashI = H; if (k.id !== 'wendelstein') return stimmung(k, kx, ky, dunkel); const q = kx - wendelStock(W.s.x) * WENDEL.breit * K2;
    for (let i = 0; i < 5; i++) { const x = ((H(i, 1, 8) * 420 + bildNr * (0.12 + i * 0.05) - q * 0.6) % 420 + 420) % 420 - 90, y = H(i, 2, 8) * 150 + Math.sin(bildNr / 90 + i) * 4; ctx.fillStyle = 'rgba(255,255,255,0.1)'; for (const [a, b, w, h] of [[0, 4, 70, 9], [12, 0, 44, 8], [26, 7, 60, 7]]) { ctx.beginPath(); ctx.ellipse(x + a + w / 2, y + b + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill(); } }
    for (let i = 0; i < 10; i++) { const x = (H(i, 3, 8) * 260 + bildNr * 0.35) % 260 - 10, y = (H(i, 4, 8) * 170 + bildNr * 0.12 + Math.sin(bildNr / 20 + i) * 3) % 170; ctx.fillStyle = i % 2 ? '#ecac4c' : '#fce090'; ctx.fillRect(x, y, 2, 1); }
    stimmung(Object.create(k, { bio: { value: 'stufen' } }), kx, ky, dunkel); };
}
{ const alt = ansprechen; ansprechen = function () { if (aufWendel()) { const x = W.s.x + DX[W.s.dir], y = W.s.y + DY[W.s.dir]; if (kachel(x, y) === 'k' && !(W.karte.taten || {})[x + ',' + y]) return void ereignis(() => EREIGNIS.wendelturm()); } return alt(); }; }
Object.assign(EREIGNIS, {
  async wendelturm() { const n = wendelStock(W.s.x); if (W.s.y < 8) return sag('Von hinten ist es einfach ein Turm. Er tut jedenfalls so.'); await sag([['Ein Schuh aus Stein. Größe: ungefähr drei Häuser.', 'Im Schnürsenkel wohnt eine Familie Klopf. Bitte nicht aufbinden.'], ['Ein Bauch mit fünf Knöpfen. Einer fehlt. Wenn man das Ohr anlegt, hört man Mittagessen.', 'Der Bauch geht ganz langsam auf und ab. Alle hundert Jahre einmal.'], ['Er hat die Augen zu. Dafür sind die Augenbrauen sehr wach.', 'Auf der Nase steht mit Kreide „HIER“ und ein Pfeil. Der Pfeil ist auch schief.']][n][zufall(2)]); },
  async wendelrutsche() {
    if (!await frage('Eine Rutsche, einmal um den ganzen Turm. Rutschen?')) return; const s = W.s, k = W.karte, p = W.partner; for (let i = 0; i < 26; i++) { if (i % 3 === 0) ton(80 - i, 0.12, 'triangle', 0.05); s.dir = [0, 2, 1, 3][(i >> 1) % 4]; if (i === 13) { W.blitz = 14; s.x = 14; s.y = 18; s.px = s.x * TS; s.py = s.y * TS; s.vx = s.x; s.vy = s.y; if (p) Object.assign(p, { x: s.x, y: s.y, px: s.px, py: s.py }); } await pause(3); if (W.karte !== k) return; }
    s.dir = 0; ton(38, 0.2, 'triangle', 0.1); ruettle(8, 0.05); if (!fl('wd_rutsch')) { SP.flags.wd_rutsch = 1; await sag('Unten. Für den ganzen Weg nach oben hast du deutlich länger gebraucht.'); }
  },
});

// ---------- Bilder ----------
const WD_FARBE = { stein: null, schuh: ['#2e2620', '#4a3c30', '#6a5644', '#8c745a', '#b09674', '#d2bc98'], hose: ['#2c3440', '#424e5c', '#5e6c78', '#808e94', '#a8b2b0', '#d0d4ca'], rock: ['#4a2820', '#6e3e30', '#935844', '#b4785a', '#d09c78', '#e8c4a0'], haut: ['#5a4638', '#7c6450', '#a0846a', '#c0a486', '#dcc4a4', '#f2e0c4'], bart: ['#6a6458', '#8c8676', '#aca694', '#cac4b0', '#e2decc', '#f8f6ea'] };
for (const n in WD_FARBE) if (WD_FARBE[n]) WD_FARBE[n] = WD_FARBE[n].map(farbe3);
function turmBild(n) { return stoff('wd_turm' + n, () => {
  const w = 264, h = 330, mx = 132, F = WD_FARBE, ku = (x, y, cx, cy, rx, ry) => { const a = (x - cx) / rx, b = (y - cy) / ry, r = a * a + b * b; return r > 1 ? -1 : 0.6 - a * 0.26 - b * 0.34 + Math.sqrt(1 - r) * 0.18; };
  const c = formBild(w, h, (x, y) => {
    if (y < 84) return null; const u = (x - mx) / (112 + (rausch2(1, y, 19, 3) - 0.5) * 6), stein = (rausch2(x, y * 2, 24, 7) - 0.5) * 0.22 + (rausch2(x, y, 6, 8) - 0.5) * 0.1, fuge = (y + (rausch2(x, 3, 50, 9)) * 12) % 34 < 1.4 && rausch2(x, y, 26, 12) > 0.3 ? -0.2 : 0, T = (P, v, hart) => tonVon(P, Math.max(0.02, Math.min(0.98, v + (hart ? stein * 0.5 : stein + fuge))), x, y, 0.5), rund = 0.62 - u * 0.24 - Math.abs(u) ** 4 * 0.24;
    if (n === 0) {
      for (const s of [1, -1]) { const cx = mx + s * 54, k = ku(x, y, cx + s * 2, 284, 54, 42), so = y > 306 && y < 324 && Math.abs(x - cx - s * 2) < 55 - (y > 318 ? y - 318 : 0); if (so) return T(F.schuh, 0.16 + (y < 310 ? 0.2 : 0) - (x - cx) / 400, 1); if (k > 0 && y <= 307) { const lasche = Math.abs(x - cx) < 17 && y < 276; if (lasche && (y % 9) < 3) return T(F.bart, 0.74 - (y % 9) * 0.12 - Math.abs(x - cx) * 0.01, 1); return T(F.schuh, k + (y > 296 ? -0.12 : 0) + (lasche ? 0.08 : 0)); } }
      if (y < 262) for (const s of [1, -1]) { const cx = mx + s * 55, a = (x - cx) / 57; if (Math.abs(a) < 1) { const sau = y > 240, f = Math.sin(y / 11 + a * 2.6 + s) * 0.07 * (y / 240); return T(F.hose, 0.64 - a * 0.26 - a * a * a * a * 0.2 + f + (sau ? (y < 244 ? -0.24 : 0.12) : 0)); } }
      return null;
    }
    const unten = 312 - (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 40; if (Math.abs(u) > 1 || y > unten) return null;
    if (n === 1) {
      const b = ku(x, y, mx, 214, 110, 104); for (const s of [1, -1]) { for (let f = 0; f < 4; f++) { const q = ku(x, y, mx + s * (38 - (f > 2 ? 3 : 0)), 204 + f * 13, 24, 8); if (q > 0) return T(F.haut, q + 0.06, 1); } const d = ku(x, y, mx + s * 53, 196, 14, 9), q = ku(x, y, mx + s * 62, 222, 26, 30); if (d > 0) return T(F.haut, d + 0.08, 1); if (q > 0) return T(F.haut, q, 1); const e = (x - mx) * s, arm = 118 + (y - 120) * -0.05; if (e > 76 && y > 206 && y < 246) { const k = Math.abs(e - 80) < 6; return T(F.rock, (k ? 0.8 : 0.52) - (y - 206) / 40 * 0.3 - (s > 0 ? 0.08 : 0)); } if (e > 86 && y < 206) return T(F.rock, 0.62 - (e - 86) / 26 * 0.3 * s - 0.05 + Math.sin(y / 9) * 0.04); void arm; }
      if (y > 288) return T(F.schuh, rund - (y < 292 ? 0.24 : 0.04) + (Math.abs(x - mx) < 18 && y > 290 && y < 308 ? (Math.abs(x - mx) < 12 && y > 294 && y < 304 ? -0.1 : 0.36) : 0));
      const spalt = Math.abs(x - mx) < 1.6 ? -0.34 : x > mx && x < mx + 6 ? 0.08 : 0; return T(F.rock, (b > 0 ? b * 0.92 + 0.04 : rund - 0.12) + spalt);
    }
    // Gesicht: geschlossene Augen, schiefe Nase, Schnurrbart, Bart bis unten
    const nx = mx + 4 + (y > 196 ? (y - 196) * 0.34 : 0), n1 = ku(x, y, mx + 22, 222, 26, 23), nr = y > 160 && y < 214 && Math.abs(x - nx + 6) < 9 + (y - 160) * 0.14;
    if (n1 > 0) return T(F.haut, n1 + 0.05, 1); for (const s of [1, -1]) { const q = ku(x - (y - 228) * 0, y - Math.abs(x - mx - 6) * 0.16, mx + 6 + s * 34, 240, 40, 14); if (q > 0) return T(F.bart, q + 0.1 + Math.sin(x * 0.5 + y * 0.3 * s) * 0.07, 1); }
    const mu = ((x - mx - 4) / 17) ** 2 + ((y - 262) / 7) ** 2; if (mu < 1) return [58, 34, 32]; const bo = 226 + 22 * Math.cos(u * 2.4) - (Math.abs(u) > 0.72 ? (Math.abs(u) - 0.72) * 190 : 0); if (y > bo) return T(F.bart, rund + 0.1 + Math.sin(x * 0.34 + Math.sin(y / 19) * 2.4) * 0.12 - (y > unten - 7 ? 0.24 : 0), 1);
    for (const s of [1, -1]) { const ex = mx + s * 52, a = (x - ex) / 28, q = (y - 188) / 17; if (a * a + q * q < 1) return T(F.haut, q > 0.12 + a * a * 0.2 ? (q < 0.3 + a * a * 0.2 ? 0.03 : 0.5) : 0.82 - (q + 1) * 0.12, 1); const g = ku(x, y + (x - ex) * s * 0.18, ex, 162, 36, 9); if (g > 0) return T(F.bart, g + 0.12 + Math.sin(x * 0.7) * 0.06, 1); const k = ku(x, y, mx + s * 72, 218, 22, 19); if (k > 0) return T(F.rock, k + 0.22, 1); }
    if (y < 148) return T(F.hose, rund - 0.1 - (y > 138 ? 0.2 : 0)); return T(F.haut, rund + (nr ? (x < nx - 5 ? 0.14 : -0.16) : 0) - (y < 158 ? 0.26 : 0));
  }), m = malAuf(c.getContext('2d'), 60 + n, c);
  if (n === 1) for (let i = 0; i < 5; i++) { const y = 188 + i * 19, x = mx + 1;                            // fuenf Knopfplaetze, am vierten haengt nur noch der Faden
    if (i !== 3) { m.el(x + 1, y + 1, 8, 8, '#4a2820'); m.el(x, y, 7, 7, '#d8b060'); m.el(x - 1, y - 1, 5, 5, '#f4dc98'); for (const [p, q] of [[-3, -3], [1, -3], [-3, 1], [1, 1]]) m.re(x + p, y + q, 2, 2, '#6e3e30'); continue; }
    m.el(x, y, 8, 7, '#6e3e30'); m.el(x, y, 6, 5, '#c88c68'); for (const [p, q] of [[-3, -2], [2, -2], [-3, 2], [2, 2]]) m.re(x + p, y + q, 1, 1, '#4a2820'); m.li(x - 3, y - 2, x + 2, y + 2, '#fff6de');
    for (let j = 0; j < 24; j++) { const u = x + 2 + j * 0.62 + Math.sin(j * 0.5) * 3, v = y + 1 + j * 0.6; m.re(u + 1, v + 1, 2, 1, '#4a2820'); m.re(u, v, 2, 1, '#fff6de'); } }
  if (n === 2) { m.el(mx + 34, 199, 8, 6, '#3a4a5a'); m.el(mx + 33, 197, 8, 6, '#6a9ac0'); m.el(mx + 27, 192, 5, 5, '#6a9ac0'); m.el(mx + 33, 200, 5, 3, '#f4e0a0'); m.re(mx + 20, 192, 3, 2, '#e0a030'); m.re(mx + 25, 190, 2, 2, '#1c1a20'); m.li(mx + 40, 197, mx + 50, 192, '#3a4a5a'); m.re(mx + 31, 205, 1, 4, '#6a4a3a'); m.re(mx + 35, 205, 1, 4, '#6a4a3a'); }
  // Moos und Ranken, wo sich das Wasser sammelt
  for (let i = 0; i < 70; i++) { const x = 24 + m.r() * 216, y = 146 + m.r() * 164; if (rausch2(x, y, 40, n + 3) < 0.6 || (n === 2 && Math.abs(x - mx) < 70 && y > 150 && y < 270) || !m.x.getImageData(x, y, 1, 1).data[3]) continue; m.re(x, y, 6, 2, ['#98944a', '#bcb464', '#77763a'][i % 3]); m.re(x + 1, y + 2, 1, 3 + m.r() * 6, '#77763a'); m.re(x + 4, y + 2, 1, 2 + m.r() * 4, '#98944a'); }
  return umriss(c, '#2c201a');
}); }
const wolkenKranz = () => stoff('wd_kranz', () => { const w = 330, h = 196, m = mal(w, h, 9), K = []; for (let i = 0; i < 64; i++) { const a = m.r() * 6.283, q = Math.sqrt(m.r()); K.push([w / 2 + Math.cos(a) * 128 * q, 92 + Math.sin(a) * 56 * q, 16 + m.r() * 22]); } for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + m.r() * 0.2; K.push([w / 2 + Math.cos(a) * (124 + m.r() * 14), 94 + Math.sin(a) * (54 + m.r() * 8), 15 + m.r() * 13]); } for (const [x, y, r] of [[56, 146, 19], [274, 146, 19], [76, 156, 18], [254, 156, 18], [62, 128, 24], [92, 148, 24], [128, 156, 22], [166, 158, 24], [204, 156, 22], [240, 148, 24], [270, 128, 24]]) K.push([x, y, r]); K.sort((p, q) => p[1] - q[1]);
  for (const [x, y, r] of K) { const b = r * 1.25; m.el(x + 3, y + 7, b, r * 0.5, '#b4cfe8'); m.el(x + 2, y + 3, b, r * 0.56, '#d3e4f3'); m.el(x, y, b * 0.94, r * 0.52, '#eaf3fa'); m.el(x - 3, y - 3, b * 0.68, r * 0.34, '#ffffff'); } for (let i = 0; i < 11; i++) { const x = 40 + i * 25, y = 158 + Math.sin(i * 1.9) * 9; m.el(x, y, 9 + m.r() * 9, 4, 'rgba(232,242,250,0.85)'); } return m.c; });
// Boden in zwei Stuecken: der Norden nur einmal (er ist ueberall gleich), der Sueden fuer alle drei. Das spart ein Viertel der Zeit
function wendelTeile(k, malen) {
  const B = WENDEL.breit, G = WENDEL.gleich, teil = (n, x0, y0, w, h) => { const q = k['teil' + n] || (k['teil' + n] = { id: 'wendelstein_' + n, titel: k.titel, region: k.region, w, h, tore: k.tore.map(t => [t[0] - x0, t[1] - y0, ...t.slice(2)]), figuren: k.figuren.map(f => ({ ...f, x: f.x - x0, y: f.y - y0 })), extras: k.extras.map(e => ({ ...e, x: e.x - x0, y: e.y - y0 })), items: [], schilder: {}, marken: {}, taten: {} }); q.z = k.z.slice(y0, y0 + h).map(r => r.slice(x0, x0 + w)); if (k.teile) q.neu = true; else q.teile = null; return q; };
  const N = teil('nord', B - 2, 0, B + 4, G + 2), S = teil('sued', 0, G - 1, k.w, k.h - G + 1), n = malen(N), s = malen(S), alt = k.teile; let c = alt && alt.boden[0];
  if (!c) { c = document.createElement('canvas'); c.width = k.w * K2; c.height = k.h * K2; const X = c.getContext('2d'); X.drawImage(s.boden[0], 0, (G - 1) * K2); for (let i = 0; i < WENDEL.stock; i++) for (let x = 0; x < B * K2; x += 4) { const t = Math.round(G * K2 + rausch2(x, 5, 18, 3) * 20); X.drawImage(n.boden[0], x + 2 * K2, 0, 4, t, i * B * K2 + x, 0, 4, t); } for (const t of [n, s]) t.boden[0].width = t.boden[0].height = 0; }
  const D = [], rueck = (d, x, y) => ({ ...d, x: d.x + x, t: d.t + y, y: d.y + y, s: d.s && [d.s[0] + x, d.s[1] + y, ...d.s.slice(2)], licht: d.licht && d.licht.map(l => [l[0] + x, l[1] + y, ...l.slice(2)]) }), gl = (G + 0.6) * K2;
  for (const d of s.dinge) if (d.y + (G - 1) * K2 >= gl) D.push(rueck(d, 0, (G - 1) * K2)); for (const d of n.dinge) if (d.y < gl && d.x > 60 - 32 && d.x < (B + 2) * K2) for (let i = 0; i < WENDEL.stock; i++) D.push(rueck(d, (i * B - 2) * K2, 0));
  k.neu = false; return k.teile = { boden: [c], dinge: D };
}
SEITENWEG.wendelstein = { still: 1, wolkenrand: 1, ganz: wendelTeile,
  boden(L, k) { const X = L[0].getContext('2d'), P = WENDEL.breit * K2, H = WENDEL.gleich * K2, m = malAuf(X, 14, L[0]); X.imageSmoothingEnabled = false;
    for (const n of [0, 2]) for (let x = 0; x < WENDEL.breit; x++) if (k.z[11][n * WENDEL.breit + x] === '~') for (let i = 0; i < 4; i++) { const a = n * P + x * K2 + m.r() * 28, b = H + 2 + m.r() * 18, w = 8 + m.r() * 12; m.el(a + 4, b + 6, w, 5, '#b4cfe8'); m.el(a + 4, b + 3, w, 5, '#e4eff8'); m.el(a, b, w * 0.6, 4, '#ffffff'); }
    // Stockwerkszahl als Stufenkerben am Suedweg, dazu Schatten am Turmfuss
    for (let n = 0; n < 3; n++) { const cx = (n * WENDEL.breit + WENDEL.mitte) * K2 + 16; X.fillStyle = 'rgba(40,34,20,0.3)'; X.beginPath(); X.ellipse(cx + 6, 16 * K2 + 2, 122, 17, 0, 0, 7); X.fill(); if (n) { const y = 17 * K2 + 16; for (let i = 0; i <= n; i++) { m.re(cx - n * 5 + i * 10 - 2, y - 7, 4, 14, '#8a6a4a'); m.re(cx - n * 5 + i * 10 - 2, y - 7, 1, 14, '#5a4030'); } } }
  },
  dinge(D) {
    for (let n = 0; n < 3; n++) { const cx = (n * WENDEL.breit + WENDEL.mitte) * K2 + 16, b = turmBild(n), w = wolkenKranz(); D.push({ extra: true, b, x: cx - b.width / 2, t: 16 * K2 + 8 - b.height, y: 15 * K2 + 24 }); D.push({ extra: true, b: w, x: cx - w.width / 2, t: 5 * K2 + 22, y: 15 * K2 + 25 }); }
  },
};
EXTRA_BILD.wd_rutsche = () => stoff('x_wdrutsche', () => { const m = mal(74, 86, 6), P = BIO.stufen.stein3.map(c => typeof c === 'string' ? farbe3(c) : c); m.el(38, 78, 30, 7, 'rgba(40,34,20,0.35)'); for (let y = 0; y < 60; y++) { const x = 22 + Math.sin(y / 60 * 1.57) * 26, b = 13 + y * 0.09; for (let i = -b; i < b; i++) { const u = i / b, v = Math.abs(u) > 0.74 ? 0.86 - (u > 0 ? 0.24 : 0) : 0.4 + u * 0.16 + (y % 15 < 1 ? -0.12 : 0) + (rausch2(i * 2, y, 6, 4) - 0.5) * 0.12; const f = tonVon(P, v, Math.round(x + i), y, 0.5); m.px(x + i, 14 + y, 'rgb(' + f.join() + ')'); } } for (const x of [9, 33]) { m.re(x, 2, 5, 26, '#8a6e54'); m.re(x, 2, 2, 26, '#d4b896'); m.el(x + 2, 2, 4, 3, '#d8b060'); } m.re(7, 8, 33, 5, '#a8402c'); m.re(7, 8, 33, 1, '#e08060'); for (let i = 0; i < 5; i++) m.re(12 + i * 5, 10, 3, 1, '#ffe8c8'); return umriss(m.c, '#2c201a'); });

// ---------- Aufgabe ----------
EREIGNIS.poldi = async function (f) {
  if (SP.flags.q_loeffel === 2) return rede(['Sie sagt, ich bin oben. Von mir aus. Dann hat man von unten aber eine sehr gute Aussicht.', 'Ich sehe Resi. Und den Kartoffelsalat. Und wie er weniger wird.'], f.name);
  if (!SP.flags.q_loeffel) return rede(['Ich bin einmal herumgegangen und wieder da, wo ich war. Unten. Nur Resi fehlt.', 'Und der Schuh. Den hat auch jemand mitgenommen.'], f.name);
  if (fl('wd_unten')) return rede(['Sag Resi, ich warte hier unten auf sie.', 'Und auf den Löffel. Der müsste gleich wieder vorbeikommen.'], f.name);
  await rede(['Oben? Ich? Ich bin die ganze Zeit geradeaus gegangen. Wer geradeaus geht, bleibt unten.', 'Ich beweise es dir. Ich werfe einen Löffel über den Rand. Wenn es gleich klappert, ist hier der Boden.'], f.name);
  ton(76, 0.08, 'triangle', 0.07); await pause(10); await sag('Es klappert nicht.'); for (let i = 0; i < 12; i++) { ton(88 - i * 3, 0.12, 'sine', 0.03); await pause(5); } await pause(30); ton(40, 0.16, 'sine', 0.12); await pause(4); ton(52, 0.1, 'sine', 0.08); await pause(20); await sag('Es klappert immer noch nicht. Dann macht es, sehr weit weg: Plopp.');
  SP.flags.wd_unten = 1; await rede('Na bitte. Ein weicher Boden, aber ein Boden.', f.name); await sag('„Wo unten ist“: Es kam aus der Richtung von Resis Korb.');
};
AUFGABEN.push({ id: 'loeffel', name: 'Wo unten ist', geber: ['wendelstein', 'g:wendelstein2'], ab: () => true, ort: () => 'wendelstein',
  start: ['Ausgemacht war: Picknick, unten am Turm. Ich bin unten. Ich habe den Kartoffelsalat.', 'Poldi hat die Löffel. Er ruft seit Mittag, er wäre auch unten. Und das ruft er von OBEN.', 'Sagst du ihm, wo unten ist? Ich rufe nicht mehr zurück. Ich bin hungrig und im Recht.'],
  text: () => fl('wd_unten') ? 'Poldis Löffel ist unterwegs nach unten. Schau bei Resi nach, ob er angekommen ist.' : 'Sag Poldi, wo unten ist. Er steht ganz oben am Wendelstein und bestreitet es. Einmal um den Turm ist einmal hoch.', fertig: () => !!fl('wd_unten'),
  ende: ['Ein Löffel! Aus der Luft! Mitten in den Salat! Dann ist er OBEN. Ich wusste es!', '...', 'Moment. Jetzt habe ich den Salat UND einen Löffel. Weißt du was? Er soll sich ruhig Zeit lassen.'], geld: 1000, lohn: [['starksud', 1], ['goldsiegel', 1]],
  danach: ['Er könnte ja rutschen. Das ist unter seiner Würde, sagt er.', 'Von da oben ist ALLES unter seiner Würde.'] });
Object.assign(KARTEN_ORTE, { wendelstein: [18, 112, 'stufe', 1] }); KARTEN_WEGE.push(['nebeltreppe', 'wendelstein']); KARTEN_HINWEIS.wendelstein = 'Oben an der Nebeltreppe nach Norden, neben dem Weg zu den Terrassen.';
}
