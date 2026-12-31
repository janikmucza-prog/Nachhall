'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Landschaften: der Boden und der Kampfplatz. Übersicht in js/08t_land.js, Anleitung in docs/landschaften.md
//
// SO ENTSTEHT EIN BODEN (LANDBILD.boden)
//   1. grundriss   sagt je Bildpunkt: Wiese, Weg, Wasser oder Platz. Die Ränder schwingen genau wie in der alten Zeichnung (bodenBild in js/05b_bilder.js),
//                  darum liegen Boote, Stege und Ufer am selben Fleck. Dazu, wie nah der Punkt an Wald und hohem Gras liegt (dunkler)
//   2. abstand     wie weit ist es bis zur nächsten Kante: für ausgefranste Ränder, feuchte Ufer und Schaum
//   3. bodenFarben nimmt je Punkt die Farbe aus der passenden Kachel und hellt sie auf oder dunkelt sie ab. Bei Wasser entstehen drei Bilder für die Wellen
//   4. auflage     alles, was darauf liegt: Schatten der Häuser, Halme, Steine, Blumen, Absätze, Stege, hohes Gras
//   Karten in den Kronen (kronen) haben keinen Grund, dort malt kronenBoden ein Blättermeer mit Stegen darüber.
// ===================================================================
{
const { neu, lesen, zahl } = LANDBILD, WIESE = 1, WEG = 2, WASSER = 3, PLATZ = 4;
const imFeld = (k, x, y) => (k.z[y] || [])[x];
const glatt = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// Unter einem Brief geht der Weg weiter
// Dasselbe gilt für alles, was auf einem Steg steht (L.steg): Darunter laufen die Bretter weiter, und die Häuser dort stehen auf Pfählen im Wasser
const feldLeser = (k, L) => { const unter = {}, darauf = L && (L.steg || {})[k.id]; if (darauf) k.z.forEach((r, y) => { for (let x = 0; x < k.w; x++) if (darauf.includes(r[x])) unter[x + ',' + y] = 'B'; else if ('RWZHD'.includes(r[x])) unter[x + ',' + y] = '~'; }); for (const b of k.briefe || []) if (imFeld(k, b.x, b.y) === 'E' && '=:B'.includes(b.unter)) unter[b.x + ',' + b.y] = b.unter; return (x, y) => unter[x + ',' + y] || kachelAussen(k, x, y); };

// ---------- 1. Grundriss ----------
function grundriss(k, at) {
  const B = k.w * K2, H = k.h * K2, art = new Uint8Array(B * H).fill(WIESE), dunkel = new Uint8Array(B * H), w2 = k.w + 4;      // dunkel: 0 hell, 255 ganz im Schatten
  const SORTEN = ['=D', ':w', '~B', '#', ','], feld = SORTEN.map(s => { const f = new Float32Array(w2 * (k.h + 4)); for (let y = -2; y < k.h + 2; y++) for (let x = -2; x < k.w + 2; x++) f[(y + 2) * w2 + x + 2] = s.includes(at(x, y)) ? 1 : 0; return f; });
  const [fWeg, fPlatz, fNass, fWald, fHoch] = feld, klar = (x, y) => 'BD:RWZHw'.includes(at(x, y));
  for (let ty = 0; ty < k.h; ty++) for (let tx = 0; tx < k.w; tx++) {
    const o = (ty + 2) * w2 + tx + 2; let gleich = true; for (const f of feld) { const v = f[o]; for (let j = -1; j < 2 && gleich; j++) for (let i = -1; i < 2; i++) if (f[o + j * w2 + i] !== v) { gleich = false; break; } }
    if (gleich) {                                     // mitten in einer Fläche ist jeder Punkt gleich
      const a = fNass[o] ? WASSER : fPlatz[o] ? PLATZ : fWeg[o] ? WEG : WIESE, d = fWald[o] ? 130 : fHoch[o] ? 70 : 0; for (let y = 0; y < K2; y++) { const p = (ty * K2 + y) * B + tx * K2; art.fill(a, p, p + K2); if (d) dunkel.fill(d, p, p + K2); } continue;
    }
    const fest = klar(tx, ty), kl = klar(tx - 1, ty), kr = klar(tx + 1, ty), ko = klar(tx, ty - 1), ku = klar(tx, ty + 1);
    for (let y = ty * K2; y < ty * K2 + K2; y++) for (let x = tx * K2; x < tx * K2 + K2; x++) {
      const lx = x & 31, ly = y & 31; let wx = 0, wy = 0;
      if (!fest) { const r = Math.min(1, Math.min(x, y, B - 1 - x, H - 1 - y) / 20, kl ? (lx + 1) / 32 : 1, kr ? (32 - lx) / 32 : 1, ko ? (ly + 1) / 32 : 1, ku ? (32 - ly) / 32 : 1); wx = welle(x + 200, y) * 34 * r; wy = welle(x, y + 260) * 34 * r; }
      const u = (x + wx - 15.5) / 32, v = (y + wy - 15.5) / 32, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = (j + 2) * w2 + i + 2, g00 = (1 - a) * (1 - b), g10 = a * (1 - b), g01 = (1 - a) * b, g11 = a * b;
      const wert = (f) => f[q] * g00 + f[q + 1] * g10 + f[q + w2] * g01 + f[q + w2 + 1] * g11, p = y * B + x, franse = (zahl(x >> 1, y >> 2, 3) + zahl(x >> 2, y >> 1, 4) - 1) * 0.07;
      art[p] = wert(fNass) > 0.48 + franse * 0.3 ? WASSER : wert(fPlatz) > 0.5 + franse * 0.4 ? PLATZ : wert(fWeg) + franse > 0.5 ? WEG : WIESE;
      dunkel[p] = Math.max(130 * glatt((wert(fWald) - 0.12) / 0.7), 70 * glatt((wert(fHoch) - 0.25) / 0.5));
    }
  }
  return { B, H, art, dunkel };
}
// Vor jeder Tür ist die Wiese zertreten, bis der Fleck auf den Weg trifft
function trampeln(G, haeuser) {
  const { B, H, art } = G; for (const h of haeuser) for (let j = -4; j < 36; j++) {
    const y = h.unten + j; if (y < 0 || y >= H) continue; if (j > 14 && art[y * B + h.tuer] !== WIESE) break; const b = 25 + (fleck(h.tuer * 3, y * 5) - 0.5) * 14 - Math.max(0, j - 14) * 1.1;
    for (let i = Math.ceil(-b); i < b; i++) { const p = y * B + h.tuer + i; if (h.tuer + i > 0 && h.tuer + i < B && art[p] === WIESE) art[p] = WEG; } }
}
// ---------- 2. Abstand zur nächsten Kante, höchstens 30 Punkte ----------
// gruppe(art): 0 zählt nicht mit. Gezählt wird bis zum nächsten Punkt der anderen Gruppe
function abstand(G, gruppe) {
  const { B, H, art } = G, N = B * H, d = new Uint8Array(N).fill(30), g = new Uint8Array(5).map((_, i) => gruppe[i]);
  const eins = (p, q) => { const a = g[art[p]], b = g[art[q]]; if (!a || !b) return; const v = a === b ? d[q] + 1 : 1; if (v < d[p]) d[p] = v; };
  for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < B; x++, p++) { if (x) eins(p, p - 1); if (y) eins(p, p - B); }
  for (let y = H - 1, p = N - 1; y >= 0; y--) for (let x = B - 1; x >= 0; x--, p--) { if (x < B - 1) eins(p, p + 1); if (y < H - 1) eins(p, p + B); }
  return d;
}
// ---------- 3. Farben ----------
// Rand des Wegs von außen nach innen, und der Schatten, den das Gras daneben wirft. Weich, ohne schwarze Kante
const WEGRAND = [1, 0.6, 0.7, 0.78, 0.86, 0.91, 0.95], GRASRAND = [1, 0.8, 0.86, 1.05, 1.08, 1.05];
function bodenFarben(G, L) {
  const { B, H, art, dunkel } = G, N = B * H, zW = G.zW = abstand(G, [0, 1, 2, 0, 2]), nass = art.includes(WASSER), zN = G.zN = nass ? abstand(G, [0, 1, 1, 2, 1]) : null;
  const [SR, SG, SB] = L.schatten || [0.95, 0.72, 0.62];      // was der Schatten unter Bäumen von Rot, Grün und Blau wegnimmt
  const s1 = LANDBILD.saat() % 192, s2 = (LANDBILD.saat() >> 8) % 192, K = L.kachel, A = K[L.gras], A2 = K[L.gras2], E = K[L.weg], S = K[L.platz], [c, X] = neu(B, H), im = X.createImageData(B, H), d = im.data;
  for (let y = 0, p = 0, i = 0; y < H; y++) {
    const zA = ((y + s2) % A.h) * A.w, zA2 = ((y + s2) % A2.h) * A2.w, zE = ((y + s2) % E.h) * E.w, zS = ((y + s2) % S.h) * S.w;
    for (let x = 0; x < B; x++, p++, i += 4) {
      const a = art[p]; if (a === WASSER) continue; let D, o, v;
      if (a === WIESE) {
        D = A.d; o = (zA + (x + s1) % A.w) * 4; const wx = welle(x + 60, y + s2) * 26, wy = welle(x + s1, y + 90) * 26, m = fleck(x + s1 + wx | 0, y + s2 + wy | 0) * 0.8 + fleck(x * 3 + 9, y * 3) * 0.2; if (m > 0.5 && m + fleck(x * 7 + 3, y * 7) * 0.14 > 0.65) { D = A2.d; o = (zA2 + (x + s1) % A2.w) * 4; }      // zwei Sorten Wiese, die ineinander wachsen
        v = 0.86 + fleck((x >> 1) + 300, (y >> 1) + 90) * 0.28; const e = zW[p]; if (e < 6) v *= GRASRAND[e];
      } else { D = a === WEG ? E.d : S.d; o = (a === WEG ? zE + (x + s1) % E.w : zS + (x + s1) % S.w) * 4; v = 0.92 + fleck((x >> 1) + 90, (y >> 1) + 40) * 0.16; const e = zW[p]; if (e < 7) v *= WEGRAND[e]; if (e > 1 && y > 7 && art[p - 7 * B] === WIESE) v *= 0.88; }
      let r = D[o], g = D[o + 1], b = D[o + 2];
      if (zN && zN[p] < 18 && a !== PLATZ) {          // Ufer: dunkler feuchter Saum, dann ein Streifen Erde, dann saftiges Gras
        const z = zN[p], breit = 4 + fleck(x * 2, y * 2 + 60) * 7; if (z < breit) { const q = (zE + (x + s1) % E.w) * 4, n = z < 3 ? 0.62 : 0.94; r = E.d[q] * 0.92; g = E.d[q + 1] * 1.02; b = E.d[q + 2] * 0.98; v = n; } else v *= 0.8 + 0.2 * Math.min(1, (z - breit) / 9);
      }
      if (dunkel[p]) { const s = dunkel[p] / 255; r *= 1 - s * SR; g *= 1 - s * SG; b *= 1 - s * SB; }
      d[i] = r * v; d[i + 1] = g * v; d[i + 2] = b * v; d[i + 3] = 255;
    }
  }
  if (!nass) { X.putImageData(im, 0, 0); return [c]; }
  const bilder = []; for (let ph = 0; ph < 3; ph++) { wasser(G, d, ph, L.wasser && wasserTon(L)); const [n, Y] = ph ? neu(B, H) : [c, X]; Y.putImageData(im, 0, 0); bilder.push(n); } return bilder;
}
// Wasser wie bisher: Schaum oben am Ufer, Schatten unten, wandernde Lichter. Dazu wird es zur Mitte hin weich tiefer
// Landschaften mit eigenem Wasser nennen fünf Farben von tief bis Schaum. Sie treten an die Stelle der alten Töne
function wasserTon(L) {
  if (L.wasserTon) return L.wasserTon; const [tief, dunkel, mitte, hell, schaum] = L.wasser.map(farbe3), zwischen = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  return L.wasserTon = new Map([[TON.wasserTief, tief], [TON.wasser[2], zwischen(tief, dunkel, 0.7)], [TON.wasser[1], dunkel], [TON.wasser[0], mitte], [TON.wasser[3], hell], [TON.welle, zwischen(hell, schaum, 0.5)], [TON.schaum, schaum]]);
}
function wasser(G, d, ph, eigen) {
  const { B, H, art, zN } = G, weit = (p, s, n, grenze) => { for (let i = 1; i <= n; i++) { p += s; if (i > grenze) return 99; if (art[p] !== WASSER) return i - 1; } return 99; };
  for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < B; x++, p++) {
    if (art[p] !== WASSER) continue; const z = zN[p]; let c = wasserFarbe(x, y, ph, z < 4 ? 1 : z > 14 ? 2 : 0), v = 1.14 - 0.2 * glatt((z - 6 + fleck(x, y) * 12) / 24) + (fleck(x * 2 + ph * 5, y * 4) - 0.5) * 0.2;
    if (z < 11) {
      const o = weit(p, -B, 10, y), u = weit(p, B, 8, H - 1 - y), l = weit(p, -1, 6, x), r = weit(p, 1, 6, B - 1 - x), w = ((x * 7 + ph * 11) >> 4) & 1;
      if (o < 10) c = o < 2 + w ? TON.schaum : o < 6 ? TON.wasser[3] : z < 4 ? c : TON.wasser[0];
      if (l < 6 && o > 1) c = l < 2 ? TON.schaum : TON.wasser[3]; if (r < 6) c = r < 2 ? TON.wasserTief : TON.wasser[0]; if (u < 8) c = u < 2 ? TON.wasserTief : u < 5 ? TON.wasser[2] : TON.wasser[0];
    }
    if (eigen) c = eigen.get(c) || c;
    const i = p * 4; d[i] = c[0] * v; d[i + 1] = c[1] * v; d[i + 2] = c[2] * v; d[i + 3] = 255;
  }
}
// ---------- 4. Was auf dem Boden liegt ----------
function stempel(X, b, x, unten, spiegeln) { if (!b) return; x = Math.round(x); if (!spiegeln) X.drawImage(b, x - (b.width >> 1), unten - b.height); else { X.save(); X.translate(x, 0); X.scale(-1, 1); X.drawImage(b, -(b.width >> 1), unten - b.height); X.restore(); } }
// Der Umriss des Hauses fällt schräg nach rechts hinten auf den Boden, direkt am Fuß liegt noch einmal ein dunkler Saum
function hausSchatten(X, haeuser, B, H) {
  const [m, M] = neu(Math.ceil(B / 4), Math.ceil(H / 4)), [n, N] = neu(B, H); M.imageSmoothingEnabled = true; M.scale(0.25, 0.25);      // der lange Schatten wird klein gemalt und groß aufgelegt, das macht ihn weich
  for (const h of haeuser) {
    const f = Math.min(0.44, 74 / h.b.height); M.save(); M.transform(1, 0, -0.42, f, h.x + 4 + 0.42 * h.unten, h.unten - f * h.unten + 3); M.drawImage(h.b, 0, h.unten - h.b.height); M.restore();
    N.save(); N.beginPath(); N.rect(0, h.unten - 10, B, 30); N.clip(); for (const [dx, dy] of [[-3, 2], [2, 4], [6, 3]]) N.drawImage(h.b, h.x + dx, h.t + dy); N.restore();
  }
  for (const [c, C, a] of [[m, M, 0.24], [n, N, 0.26]]) { C.globalCompositeOperation = 'source-in'; C.fillStyle = '#0e2416'; C.fillRect(0, 0, B, H); X.globalAlpha = a; X.imageSmoothingEnabled = c === m; X.drawImage(c, 0, 0, c.width * (c === m ? 4 : 1), c.height * (c === m ? 4 : 1)); } X.globalAlpha = 1; X.imageSmoothingEnabled = false;
}
function bewachsen(X, k, L, G) {                      // Halme und Steine an den Wegrändern
  const { B, H, art, zW, zN } = G, frei = (p) => !zN || zN[p] > 12;
  for (let y = 14; y < H - 14; y += 7) for (let x = 14; x < B - 14; x += 9) {
    const z = zahl(x, y, 71), p = y * B + x, e = zW[p], spiegel = zahl(x, y, 72) < 0.5;
    if (art[p] === WIESE && e > 1 && e < 7 && z < 0.15 && frei(p)) stempel(X, L.bild[L.halme[Math.floor(z * 6000) % L.halme.length]], x, y + 5, spiegel);
    else if (art[p] === WEG && e > 4 && e < 10 && z < 0.022 && L.steine) stempel(X, L.bild[L.steine], x, y + 5, spiegel);
  }
}
function blumen(X, k, L) { for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '*') { const q = L.blumen, n = Math.floor(zahl(x, y, 61) * q.length); stempel(X, L.bild[q[(n + 1) % q.length]], x * K2 + 8 + zahl(x, y, 62) * 5, y * K2 + 17, zahl(x, y, 63) < 0.5); stempel(X, L.bild[q[n]], x * K2 + 19 + zahl(x, y, 64) * 5, y * K2 + 30, zahl(x, y, 65) < 0.5); } }
// Absatz: eine Erdkante mit überhängendem Gras. Man springt nur nach unten, darum liegt der Schatten unten
function absaetze(X, k, L) {
  const E = L.kachel[L.weg].c, A = L.kachel[L.gras].c;
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
    if (k.z[y][x] !== 'L') continue; const ox = x * K2, oy = y * K2, links = imFeld(k, x - 1, y) === 'L', rechts = imFeld(k, x + 1, y) === 'L';
    for (let i = 0; i < K2; i++) {
      const rand = Math.min(links ? 9 : i, rechts ? 9 : 31 - i), rund = rand < 8 ? Math.round(8 - Math.sqrt(64 - (8 - rand) * (8 - rand))) : 0, oben = 7 + rund + Math.round(fleck((ox + i) * 3, oy) * 5), unten = 27 - rund - Math.round(fleck((ox + i) * 4, oy + 50) * 3); if (unten - oben < 3) continue;
      X.drawImage(E, (ox + i) % E.width, (oy + oben) % (E.height - 24), 1, unten - oben, ox + i, oy + oben, 1, unten - oben);
      for (const [a, b, f] of [[oben, unten, 0.18], [oben + 4, oben + 7, 0.3], [unten - 7, unten, 0.22], [unten - 3, unten, 0.3]]) { X.fillStyle = 'rgba(36,18,10,' + f + ')'; X.fillRect(ox + i, oy + a, 1, b - a); }
      X.fillStyle = 'rgba(14,36,22,0.3)'; X.fillRect(ox + i, oy + unten, 1, 5); X.drawImage(A, (ox + i) % A.width, (oy + oben) % (A.height - 6), 1, 6, ox + i, oy + oben - 3, 1, 5 + ((zahl(ox + i >> 1, y, 5) * 4) | 0)); X.fillStyle = 'rgba(190,240,120,0.35)'; X.fillRect(ox + i, oy + oben - 3, 1, 1);
    }
    for (let i = 0; i < 3; i++) stempel(X, L.bild[L.halme[(x + i) % L.halme.length]], ox + 4 + i * 11, oy + 14, i % 2);
  }
}
// Hohes Gras: drei Reihen dichter dunkler Halme je Feld, von hinten nach vorn
function hohesGras(X, k, L) {
  const b = L.bild[L.hoch]; for (let y = 0; y < k.h; y++) for (const [a, unten, s] of [[0, 14, 1], [15, 23, 2], [3, 33, 3]]) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ',') { const z = zahl(x, y, s + 80); if (z < 0.93) stempel(X, b, x * K2 + a + 9 + Math.floor(z * 9), y * K2 + unten + 4, z > 0.46); }
}
// Stege: Die Bretter liegen quer zur Laufrichtung, auf breiten Plätzen (ab drei mal drei Feldern) alle gleich. Rand, Stirnseite und Pfosten, wo es darunter hinabgeht
const quer = (L) => { const K = L.kachel[L.planken]; if (!K.quer) { const [c, X] = neu(K.h, K.w); X.translate(K.h, 0); X.rotate(Math.PI / 2); X.drawImage(K.c, 0, 0); K.quer = c; } return K.quer; };
function stege(X, k, L, istSteg, tief) {
  const K = L.kachel[L.planken], an = (x, y) => x >= 0 && y >= 0 && x < k.w && y < k.h && istSteg(k.z[y][x], x, y), lauf = (x, y, a, b) => { let n = 1; for (const s of [1, -1]) for (let i = 1; an(x + a * i * s, y + b * i * s); i++) n++; return n; }, platz = (x, y) => { for (let j = -2; j < 1; j++) for (let i = -2; i < 1; i++) { let voll = true; for (let b = 0; b < 3 && voll; b++) for (let a = 0; a < 3 && voll; a++) voll = an(x + i + a, y + j + b); if (voll) return true; } return false; }, R = (x, y, w, h, f) => { X.fillStyle = f; X.fillRect(x, y, w, h); };
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (an(x, y)) { const ox = x * K2, oy = y * K2; if (!tief && !platz(x, y) && lauf(x, y, 1, 0) > lauf(x, y, 0, 1)) X.drawImage(quer(L), ox % K.h, oy % K.w, K2, K2, ox, oy, K2, K2); else X.drawImage(K.c, ox % K.w, oy % K.h, K2, K2, ox, oy, K2, K2); }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (an(x, y)) {
    const ox = x * K2, oy = y * K2, leer = (a, b) => !an(a, b) && '~#C'.includes(imFeld(k, a, b) || '#');
    if (leer(x, y - 1)) { R(ox, oy, K2, 1, '#3a241a'); R(ox, oy + 1, K2, 3, '#96704c'); R(ox, oy + 4, K2, 2, 'rgba(40,20,10,0.35)'); } if (leer(x - 1, y)) { R(ox, oy, 1, K2, '#3a241a'); R(ox + 1, oy, 3, K2, '#96704c'); R(ox + 4, oy, 1, K2, 'rgba(40,20,10,0.35)'); } if (leer(x + 1, y)) { R(ox + 31, oy, 1, K2, '#2a1810'); R(ox + 28, oy, 3, K2, '#7c5a3c'); }
    if (leer(x, y + 1)) { R(ox, oy + 28, K2, 3, '#86623f'); ['#70523c', '#5c4232', '#50392d', '#4a342a', '#402d26', '#35241f', '#241712'].forEach((f, i) => R(ox, oy + K2 - 1 + i, K2, 1, f)); if (tief) continue; R(ox + 11, oy + 37, 10, 10, '#241712'); R(ox + 12, oy + 37, 8, 9, '#5c4232'); R(ox + 12, oy + 37, 3, 9, '#7c5e44'); R(ox + 8, oy + 46, 16, 1, 'rgba(200,236,236,0.5)'); }
  }
}
// ---------- Karten oben in den Kronen ----------
function kronenBoden(k, L, haeuser) {
  const B = k.w * K2, H = k.h * K2, [c, X] = neu(B, H), arten = L.baum.filter((b, i) => L.baum.indexOf(b) === i), at = feldLeser(k), istSteg = (f, x, y) => !'#C'.includes(at(x, y));
  X.fillStyle = '#0c2a26'; X.fillRect(0, 0, B, H);
  for (const [dy, dx, ton, z] of [[26, 46, 'rgba(8,40,48,0.62)', 1], [34, 58, 'rgba(8,44,46,0.44)', 2]]) {      // zwei Schichten Wipfel, die untere liegt tiefer im Dunst
    for (let y = -10, r = 0; y < H + 60; y += dy, r++) for (let x = -20 + (r % 2) * dx / 2; x < B + 30; x += dx) { const n = zahl(x, y, z), b = L.bild[arten[Math.floor(n * arten.length)] + (n * 97 % 1 < 0.5 ? '_g' : '_m')], h = Math.round(b.height * 0.52); X.save(); X.translate(Math.round(x + zahl(x, y, z + 4) * 16), Math.round(y - h + zahl(x, y, z + 8) * 12)); if (n * 31 % 1 < 0.5) X.scale(-1, 1); X.drawImage(b, 0, 0, b.width, h, -(b.width >> 1), 0, b.width, h); X.restore(); }
    X.fillStyle = ton; X.fillRect(0, 0, B, H);
  }
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (istSteg('', x, y)) { X.fillStyle = 'rgba(4,20,22,0.42)'; X.fillRect(x * K2 + 7, y * K2 + 20, K2, K2); }      // Schatten der Stege auf den Wipfeln
  stege(X, k, L, istSteg, true); hausSchatten(X, haeuser, B, H); return [c];
}
// ---------- Alles zusammen ----------
LANDBILD.boden = (k, L, haeuser) => {
  if (L.kronen.includes(k.id)) return kronenBoden(k, L, haeuser);
  const kaesten = hausKaesten(k); k.ohneBaum = new Set();      // wie in bodenBild: Wo ein Baum einem Haus weicht, wächst Wiese
  if (kaesten.length) for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '#') { let t = 0; while (t < 2 && (y - 1 - t < 0 || k.z[y - 1 - t][x] === '#')) t++; if (baumTrifftHaus(x, y, t, kaesten)) k.ohneBaum.add(y * k.w + x); }
  const at = feldLeser(k, L), G = grundriss(k, at); trampeln(G, haeuser); const bilder = bodenFarben(G, L), [auf, X] = neu(G.B, G.H);
  hausSchatten(X, haeuser, G.B, G.H); bewachsen(X, k, L, G); blumen(X, k, L); absaetze(X, k, L); stege(X, k, L, (f, x, y) => at(x, y) === 'B', false); hohesGras(X, k, L);
  for (const c of bilder) c.getContext('2d').drawImage(auf, 0, 0); return bilder;
};

// ---------- Kampfplatz: dichter Dschungel statt der hellen Wiese, Podeste und Anhöhe stehen, wo sie immer standen ----------
LANDBILD.kampf = (L, nacht, alt) => {
  const B = 480, H = 232, [c, X] = neu(B, H), arten = L.baum, wiese = X.createPattern(L.kachel[L.gras].c, 'repeat'), erde = X.createPattern(L.kachel[L.gras2].c, 'repeat'), z = (i, s) => zahl(i, 7, s), F = Object.assign({ fern: '120,190,150', dunst: '60,140,96', schleier: '150,214,180', nah: '70,150,104', tief: '16,48,30', glanz: '216,255,150', wiese: '120,200,90', grund: '10,50,30', fuss: '12,44,26' }, L.kampf), rgba = (n, a) => 'rgba(' + F[n] + ',' + a + ')';
  X.drawImage(alt, 0, 0, B, 92, 0, 0, B, 92); const dunst = X.createLinearGradient(0, 30, 0, 160); dunst.addColorStop(0, rgba('fern', 0)); dunst.addColorStop(1, rgba('dunst', 0.95)); X.fillStyle = dunst; X.fillRect(0, 0, B, 160);
  const reihe = (n, schritt, unten, g, s) => { for (let i = 0; i < n; i++) { const b = L.bild[arten[Math.floor(z(i, s) * arten.length)] + g]; stempel(X, b, i * schritt - 10 + z(i, s + 1) * 14, unten + Math.round(z(i, s + 2) * 8), z(i, s + 3) < 0.5); } };
  reihe(14, 38, 128, '_g', 11); X.fillStyle = rgba('schleier', 0.42); X.fillRect(0, 30, B, 110); reihe(15, 35, 152, '_g', 21); X.fillStyle = rgba('nah', 0.2); X.fillRect(0, 40, B, 122); X.fillStyle = rgba('tief', 0.5); X.fillRect(0, 138, B, 24);
  const flaeche = (pfad, muster, y0, y1) => { X.save(); X.beginPath(); pfad(); X.clip(); X.fillStyle = muster; X.fillRect(0, 0, B, H); const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba('glanz', 0.26)); g.addColorStop(0.35, rgba('wiese', 0)); g.addColorStop(1, rgba('grund', 0.34)); X.fillStyle = g; X.fillRect(0, 0, B, H); X.restore(); };
  const huegel = (x) => { const w = glatt((x - 196) / 120); return Math.round(160 - w * 54 + Math.sin(x / 23) * 1.8 + Math.sin(x / 9) * 0.8 + Math.max(0, x - 420) * 0.12); };
  flaeche(() => X.rect(0, 156, B, H - 156), wiese, 156, 232); flaeche(() => { X.moveTo(196, 176); for (let x = 196; x <= B; x += 2) X.lineTo(x, huegel(x)); X.lineTo(B, 176); X.quadraticCurveTo(330, 188, 196, 176); }, wiese, 104, 186);
  const halm = (x, y, i) => stempel(X, L.bild[L.halme[i % L.halme.length]], x, Math.round(y), i % 2);
  for (let i = 0; i < 26; i++) { const x = i * 19 + z(i, 31) * 8; halm(x, (x < 196 ? 160 : huegel(x) + 3) + z(i, 32) * 3, i); }
  for (const [x, y, rx, ry] of [[356, 126, 92, 18], [120, 230, 116, 24]]) {      // die beiden Podeste: ein Fleck Klee, unten im Schatten, ringsum Halme
    const oval = (dy, f) => () => { for (let i = 0; i <= 60; i++) { const w = i / 60 * 6.2832, r = f * (1 + Math.sin(w * 7 + x) * 0.03); X[i ? 'lineTo' : 'moveTo'](x + Math.cos(w) * rx * r, y + dy + Math.sin(w) * ry * r); } };
    X.fillStyle = rgba('fuss', 0.45); X.beginPath(); oval(5, 0.98)(); X.fill(); flaeche(oval(0, 0.95), erde, y - ry, y + ry * 1.6);
    for (let i = 0; i < 18; i++) { const w = i / 18 * 6.2832; if (Math.sin(w) < 0.2) halm(x + Math.cos(w) * rx * 0.96, y + Math.sin(w) * ry * 0.95 + 5, i); }
  }
  if (nacht) { X.fillStyle = 'rgba(18,22,78,0.5)'; X.fillRect(0, 0, B, H); }
  return c;
};
}
