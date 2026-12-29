// Probe: setzt gemalte Teile an den zentralen Stellen des Spiels ein (Baeume, Busch, Kleinteile, Boden, hohes Gras). B = Bilder als Canvas, L = Landschaft, P = Plan
const landVon = (k) => k.innen ? '' : k.region || (typeof parkKarten !== 'undefined' && (parkKarten.has ? parkKarten.has(k.id) : parkKarten[k.id]) ? 'park' : 'gruenwirr');
function baukasten(L, B, P) {
  const da = () => window.__land === L, wahl = (l, x, y, n) => B[l[Math.floor(hashI(x, y, n) * l.length)]];
  // Das Spiel faerbt fuer manche Landschaften Teile nachtraeglich um. Gemaltes bleibt, wie es gemalt ist
  const mein = new Set(Object.values(B)), aF = umfaerben; umfaerben = function (b, ...r) { return mein.has(b) ? b : aF(b, ...r); };
  const aB = baumDing; baumDing = function (x, y, t) { const o = aB(x, y, t); if (!da()) return o; const b = B[P.baum[(Math.imul(x * 73856093 ^ y * 19349663, 2654435761) >>> 16) % P.baum.length] + '_' + 'kmg'[Math.min(2, t)]]; return Object.assign(o, { b, x: x * K2 + 16 - (b.width >> 1) + Math.round((hashI(x, y, 5) - 0.5) * 10), t: y * K2 + 31 - b.height }); };
  const aU = busch; busch = function (x, y) { return da() ? wahl(P.busch, x, y, 9) : aU(x, y); };
  const aZ = zubehoer; zubehoer = function (n, v) { if (!da() || !P.ding[n]) return aZ(n, v); const l = P.ding[n]; return B[l[(v || 0) % l.length]]; };
  const aH = hochBild; hochBild = function (s, vorn) { if (!da()) return aH(s, vorn); const q = B[P.hoch], c = document.createElement('canvas'); c.width = 38; c.height = 38; const h = vorn ? Math.round(q.height * 0.55) : q.height; c.getContext('2d').drawImage(q, 0, q.height - h, q.width, h, (38 - q.width) >> 1, 38 - h, q.width, h); return c; };
  let gebaut = [];
  if (P.haus) { const aA = hausBild; hausBild = function (...a) { const o = aA(...a), n = da() && ((h) => h[a[0] + a[4]] || h['*'])(P.haus[a[5]] || {}); if (!n) return o; const q = B[n], w = o.c.width, h = Math.max(o.c.height, q.height), c = document.createElement('canvas'); c.width = w; c.height = h; const Y = c.getContext('2d'); Y.drawImage(q, (w - q.width) >> 1, h - q.height); Y.globalCompositeOperation = 'source-atop'; for (const [n, d] of [[16, 0.1], [9, 0.14], [4, 0.2]]) { Y.fillStyle = `rgba(18,30,14,${d})`; Y.fillRect(0, h - n, w, n); } mein.add(c); gebaut.push(c); return { c, fenster: [], licht: o.licht }; }; }
  if (P.riese) { const aR = riesenwurzelBild; riesenwurzelBild = function () { return da() ? B[P.riese] : aR(); }; }
  const px = (c) => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const X = n.getContext('2d', { willReadFrequently: true }); X.drawImage(c, 0, 0); return { width: c.width, height: c.height, data: X.getImageData(0, 0, c.width, c.height).data }; }, G = px(B.gras), E = px(B.weg), H = B.planken && px(B.planken), S = B.platz && px(B.platz);
  const G2 = B.gras2 && px(B.gras2);
  // Boden: Wiese in zwei Sorten, Weg mit Steinen, ausgefranster Rand mit Halmen, Schatten an Haus und Wald. Was nicht Gras, Weg, Platz oder Steg ist (Wasser, Eis), bleibt
  function bodenMalen(teile, k, t) {
    const w = teile[0].width, h = teile.reduce((s, c) => s + c.height, 0), c = document.createElement('canvas'); c.width = w; c.height = h; const X = c.getContext('2d', { willReadFrequently: true }); let oy = 0; for (const q of teile) { X.drawImage(q, 0, oy); oy += q.height; }
    const im = X.getImageData(0, 0, w, h), d = im.data, N = w * h, art = new Uint8Array(N), hell = new Float32Array(N), sum = [0, 0, 0, 0, 0], zahl = [0, 0, 0, 0, 0], ist = (x, y, s) => s.includes((k.z[y >> 5] || [])[x >> 5] || '#');
    // Sandland: Weg und Boden sind beide sandfarben. Die Grenze liegt in der Mitte zwischen dem Farbstich der Wegfelder und dem der freien Felder
    let grenze = 0, gruen = null; if (P.sand) { gruen = new Uint8Array(N); const q = { '=': [0, 0], '.': [0, 0] }; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) { const m = q[k.z[y][x]]; if (!m) continue; for (const [a, b] of [[12, 12], [20, 12], [16, 20]]) { const i = ((y * 32 + b) * w + x * 32 + a) * 4; m[0] += d[i] - d[i + 2]; m[1]++; } } grenze = q['='][1] ? (q['='][0] / q['='][1] + q['.'][0] / Math.max(1, q['.'][1])) / 2 : -1; }
    for (let i = 0, p = 0; p < N; i += 4, p++) { const r = d[i], g = d[i + 1], b = d[i + 2], x = p % w, y = (p / w) | 0, f = (k.z[y >> 5] || [])[x >> 5]; const krone = k.titel === 'Blätterdach' && f !== '#'; const a = krone ? (f === 'C' ? 0 : 3) : f === ':' && S && !(g > r && g > b) ? 4 : f === 'B' ? (H && !(b > r) ? 3 : 0) : g >= r && g >= b ? (gruen && (gruen[p] = 1), 1) : r > b + 14 && r >= g ? (P.sand ? (r - b < grenze && f !== ',' ? 2 : 1) : f === ',' || f === '#' ? 1 : 2) : 0; art[p] = a; hell[p] = r + g + b; sum[a] += hell[p]; zahl[a]++; }
    { const alt = art.slice(); for (let p = 0; p < N; p++) if (alt[p] === 2) { let s = 0; for (let j = -4; j < 5; j += 4) for (let i = -4; i < 5; i += 4) if (alt[p + j * w + i] === 2 || alt[p + j * w + i] === 4) s++; if (s < 5) art[p] = 1; } }
    if (P.sand) { const alt = art.slice(); for (let p = 4 * w + 4; p < N - 4 * w - 4; p++) if (alt[p] === 1 && !gruen[p]) { let s = 0; for (let j = -4; j < 5; j += 4) for (let i = -4; i < 5; i += 4) if (alt[p + j * w + i] === 2) s++; if (s > 5) art[p] = 2; } }
    { const alt = art.slice(), hz = (n, s) => (Math.imul(n * 374761393 + s, 668265263) >>> 20) % 5; for (let y = 6; y < h - 6; y++) for (let x = 6; x < w - 6; x++) { const p = y * w + x; if (alt[p] !== 2 && alt[p] !== 4) continue; const o = [0, 1, 1, 0][x & 3] * hz(x >> 2, 7), q = hz(y >> 1, 3) >> 1; if (alt[p - o * w] === 1 || alt[p - q] === 1 || alt[p + q] === 1) art[p] = 1; } }
    const rw = (w >> 2) + 1, feld = (s, n) => { const f = new Float32Array(rw * ((h >> 2) + 1)); for (let i = 0; i < f.length; i++) f[i] = rausch2((i % rw) * 4, ((i / rw) | 0) * 4, s, n); return f; }, F1 = feld(74, 3), F2 = feld(21, 5), F3 = feld(120, 9), F4 = feld(60, 13);
    // Trampelfleck vor jeder Haustuer, bis er auf den Weg trifft
    const haeuser = t.dinge.filter(o => o.b && !o.baum && o.b.width >= 100 && (!o.extra || o.b === B[P.riese])).map(o => { const u = o.t + o.b.height, r0 = Math.min(k.h - 1, (u - 2) >> 5); let tx = -1; for (let x = Math.max(0, o.x >> 5); x <= (o.x + o.b.width) >> 5; x++) if ('DO'.includes((k.z[r0] || [])[x] || '#')) tx = x * 32 + 16; return { o, u, tx: tx < 0 ? o.x + (o.b.width >> 1) : tx }; });
    for (const { u, tx } of haeuser) for (let j = -4; j < 34; j++) { const b = 25 + rausch2(j * 3, tx, 9, 2) * 8 - (j > 14 ? (j - 14) * 1.1 : 0); if (j > 14 && [2, 4].includes(art[(u + j) * w + tx])) break; for (let i = -b; i < b; i++) { const p = (u + j) * w + ((tx + i) | 0); if (art[p] === 1) art[p] = 2; } }
    // Abstand zum Rand: im Weg bis zum Gras, im Gras bis zum Weg, dazu Naehe zum Wasser
    const abst = (A, C) => { const e = new Uint8Array(N); let v = 20; for (let p = 0; p < N; p++) { const a = art[p]; if (a === A || a === C) v = 0; else { if (v < 20) v++; if (p >= w && e[p - w] < v) v = e[p - w] + 1; } e[p] = v; } v = 20; for (let p = N - 1; p >= 0; p--) { let q = e[p]; if (v + 1 < q) q = v + 1; if (p < N - w && e[p + w] + 1 < q) q = e[p + w] + 1; e[p] = v = q; } return e; }, zG = abst(1, 1), zW = abst(2, 4), zN = abst(0, 0), m1 = sum[1] / zahl[1];
    const D1 = G.data, D2 = G2 && G2.data, stufe = (F, a, b, s) => F.map(v => a + Math.round(v * s) / s * b), V1 = P.sand ? stufe(F3, 0.96, 0.07, 14) : stufe(F3, 0.9, 0.2, 5), V2 = stufe(F4, 0.95, 0.1, 4), M = F1.map((v, i) => v * 0.72 + F2[i] * 0.28), m2 = m1 * 0.86, KW = P.sand ? [1, 0.8, 0.88, 1, 1, 1] : [1.1, 0.74, 0.74, 1.1, 1.1, 1.1];
    for (let y = 0, p = 0, i = 0; y < h; y++) {
      const zeile = K => K ? (y % K.height) * K.width : 0, z1 = zeile(G), z2 = zeile(G2), z3 = zeile(E), z4 = zeile(S), z5 = zeile(H), fz = (y >> 2) * rw;
      for (let x = 0; x < w; x++, p++, i += 4) {
        const a = art[p]; if (!a) continue; const f = fz + (x >> 2); let D, o, v = 1;
        if (a === 1) {
          D = D1; o = (z1 + x % G.width) * 4; if (D2) { const m = gruen && gruen[p] ? 1 : M[f]; if (m > 0.52) { const o2 = (z2 + x % G2.width) * 4; if (m + D2[o2 + 1] * 0.000627 > 0.68) { D = D2; o = o2; } } }
          v = V1[f]; if (zN[p] < 14 && hell[p] < m2) v *= 0.4 + 0.6 * hell[p] / m1; const e = zW[p]; if (e < 6) v *= e ? KW[e] : 1;
        } else if (a === 3) { D = H.data; o = (z5 + x % H.width) * 4; }
        else { const K = a === 2 ? E : S, e = zG[p]; D = K.data; o = ((a === 2 ? z3 : z4) + x % K.width) * 4; v = e <= 1 ? 0.42 : e <= 3 ? 0.68 : e <= 6 ? 0.86 : 1; if (e > 1 && y > 9 && art[p - 7 * w] === 1) v *= 0.84; v *= V2[f]; }
        d[i] = D[o] * v; d[i + 1] = D[o + 1] * v; d[i + 2] = D[o + 2] * v;
      }
    }
    // Schatten: unter dem Waldrand und am Fuss der Haeuser
    const dunkel = (x, y, f) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const p = y * w + x; if (!art[p]) return; const i = p * 4; d[i] *= f; d[i + 1] *= f + (1 - f) * (P.sand ? 0.04 : 0.15); d[i + 2] *= f + (1 - f) * (P.sand ? 0.12 : 0.3); };
    if (!P.sand) for (let y = 0; y < k.h - 1; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === '#' && k.z[y + 1][x] !== '#') for (let i = 0; i < 32; i++) { const l = 10 + rausch2(x * 32 + i, y * 32, 9, 3) * 10; for (let j = -8; j < l; j++) dunkel(x * 32 + i, y * 32 + 32 + j, Math.min(0.97, (P.sand ? 0.8 : 0.6) + (P.sand ? 0.17 : 0.36) * Math.max(0, j + 2) / l)); }
    // Hausschatten: der Umriss faellt schraeg nach rechts auf den Boden, dicht am Fuss noch einmal dunkler
    for (const { o, u } of haeuser) { const q = px(o.b), bw = q.width, bh = q.height, M = new Uint8Array((bw + 80) * 100);
      for (let e = 0; e < Math.min(74, bh); e++) for (let x = 0; x < bw; x++) if (q.data[((bh - 1 - e) * bw + x) * 4 + 3] > 120) { const a = 10 + x + ((e * 0.36) | 0), c = 70 - ((e * 0.42) | 0); M[c * (bw + 80) + a] = M[(c + 1) * (bw + 80) + a] = M[(c + 2) * (bw + 80) + a] = 1; if (e < 9) for (let n = 0; n < 8; n++) M[(70 + n) * (bw + 80) + a - 7 + n] = n < 5 ? 2 : 1; }
      for (let c = 0; c < 100; c++) for (let a = 0; a < bw + 80; a++) if (M[c * (bw + 80) + a]) dunkel(o.x - 6 + a, u - 72 + c, M[c * (bw + 80) + a] === 2 ? 0.5 : c < 46 && (a + c) % 2 ? 0.86 : 0.7); }
    X.putImageData(im, 0, 0);
    if (P.halme) for (let y = 14; y < h - 14; y += 7) for (let x = 14; x < w - 14; x += 9) { const z = (Math.imul(x * 73856093 ^ y * 19349663, 2654435761) >>> 12) % 1000, p = y * w + x; if (art[p] === 1 && zW[p] > 1 && zW[p] < 6 && z < 150) { const q = B[P.halme[z % P.halme.length]]; X.drawImage(q, x - (q.width >> 1), y - q.height + 5); } else if (art[p] === 2 && zG[p] > 4 && zG[p] < 9 && z < 40 && P.steine) { const q = B[P.steine]; X.drawImage(q, x - (q.width >> 1), y - (q.height >> 1)); } else if (art[p] === 1 && zW[p] > 19 && zN[p] > 14 && z < 5 && ist(x, y, '.')) { const q = B[P.halme[z % P.halme.length]]; X.drawImage(q, x - (q.width >> 1), y - q.height + 5); } }
    if (H) for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'B' || (k.titel === 'Blätterdach' && !'#CRWDZH'.includes(k.z[y][x]))) {          // Randbretter, Stirnseite und Pfosten
      const s = (a, b) => (k.z[y + b] || [])[x + a], q = x * 32, r = y * 32, R = (a, b, g, z, f) => { X.fillStyle = f; X.fillRect(q + a, r + b, g, z); };
      for (const [n, a, b, g, z] of [[s(-1, 0), 0, 0, 1, 32], [s(1, 0), 31, 0, 1, 32], [s(0, -1), 0, 0, 32, 1], [s(0, 1), 0, 31, 32, 1]]) if ('~#C'.includes(n || '#')) { const l = g > z; R(a + (l ? 0 : a ? -3 : 1), b + (l ? (b ? -3 : 1) : 0), l ? 32 : 3, l ? 3 : 32, '#7c5e44'); R(a, b, g, z, '#1e1418'); }
      if ('~C'.includes(s(0, 1) || '#')) { ['#70523c', '#5c4232', '#50392d', '#4a342a', '#402d26', '#32231f', '#1a1218'].forEach((f, i) => R(0, 32 + i, 32, 1, f)); R(12, 39, 8, 8, '#1a1218'); R(13, 39, 6, 7, '#684c38'); R(13, 39, 2, 7, '#785a40'); if (s(0, 1) === '~') R(10, 47, 12, 1, '#6e8c8c'); }
    }
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ',') for (const [a, b, z] of [[0, 14, 1], [15, 22, 2], [3, 33, 3]]) { const q = B[P.hoch], e = hashI(x, y, z); if (e > 0.9) continue; X.save(); X.translate(x * 32 + a + 9 + ((e * 8) | 0), y * 32 + b); if (e > 0.45) X.scale(-1, 1); X.drawImage(q, -(q.width >> 1), -q.height + 4); X.restore(); }
    t.gemaltArt = art; t.gemaltHaus = haeuser; oy = 0; return teile.map(q => { const n = document.createElement('canvas'); n.width = q.width; n.height = q.height; n.getContext('2d').drawImage(c, 0, -oy); oy += q.height; return n; });
  }
  const aT = kartenTeile; kartenTeile = function (k) {
    if (k.teile && !k.neu) return k.teile; const vor = window.__land; window.__land = landVon(k); gebaut = []; let t; try { t = aT(k); } finally { window.__land = vor; } if (landVon(k) !== L || t.gemalt) return t; t.gemalt = true;
    // Splitterkueste und andere ersetzen Haeuser nach hausBild durch eigene: gemalte kommen in derselben Reihenfolge zurueck
    { const h = t.dinge.filter(o => o.b && !o.baum && !o.extra && o.b.width >= 100); if (h.length === gebaut.length) h.forEach((o, i) => { const g = gebaut[i]; if (o.b === g) return; o.x += (o.b.width - g.width) >> 1; o.t += o.b.height - g.height; o.b = g; o.fenster = []; }); }
    const teile = Array.isArray(t.boden) ? t.boden : [t.boden], neu = bodenMalen(teile, k, t); t.boden = Array.isArray(t.boden) ? neu : neu[0];
    // Bewuchs am Hausfuss: Halme und Farne wachsen vor die Unterkante, an den Ecken groessere Pflanzen, die Tuer bleibt frei
    if (P.fuss) for (const { o, u, tx } of t.gemaltHaus) { if (o.b === B[P.riese]) continue; const w0 = o.b.width, c = document.createElement('canvas'), W0 = teile[0].width, art = t.gemaltArt; c.width = w0 + 40; c.height = 60; const Y = c.getContext('2d'), q = px(o.b); let l = w0, r = 0; for (let x = 0; x < w0; x++) if (q.data[((q.height - 5) * w0 + x) * 4 + 3] > 120) { l = Math.min(l, x); r = Math.max(r, x); }
      const setz = (n, x, tief) => { const b = B[n], gx = o.x + x, p = (u + 3) * W0 + gx; if (Math.abs(gx - tx) < 23 + b.width / 2 || ![1, 2].includes(art[p])) return; Y.drawImage(b, Math.round(20 + x - b.width / 2), 48 + tief - b.height); };
      for (let x = l + 3, i = 0; x < r - 2; i++) { const h = hashI(o.x + x, u, 17); if (h < 0.78) setz(P.fuss[(h * 997 | 0) % P.fuss.length], x, 1 + ((h * 31 | 0) % 5)); x += 11 + (h * 13 | 0); }
      setz(P.ecke[(o.x >> 5) % P.ecke.length], l - 1, 5); setz(P.ecke[((o.x >> 5) + 1) % P.ecke.length], r + 1, 6);
      t.dinge.push({ y: o.y + 0.5, x: o.x - 20, t: u - 48, b: c }); }
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) if (k.z[y][x] === '.' && hashI(x, y, 41) < (P.streu || 0)) { const b = wahl(P.streuen, x, y, 43); t.dinge.push({ y: y * K2 + 24, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + 28 - b.height, b }); }
    return t;
  };
  const aM = zeichneKarte; zeichneKarte = function (X, k, ...r) { const vor = window.__land; window.__land = landVon(k); try { aM(X, k, ...r); } finally { window.__land = vor; } };
}
