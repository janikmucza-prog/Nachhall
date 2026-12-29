// Probe: setzt gemalte Teile an den zentralen Stellen des Spiels ein (Baeume, Busch, Kleinteile, Boden, hohes Gras). B = Bilder als Canvas, L = Landschaft, P = Plan
function baukasten(L, B, P) {
  const da = () => window.__land === L, wahl = (l, x, y, n) => B[l[Math.floor(hashI(x, y, n) * l.length)]];
  const aB = baumDing; baumDing = function (x, y, t) { const o = aB(x, y, t); if (!da()) return o; const b = B[P.baum[Math.floor(hashI(x, y, 77) * P.baum.length)] + '_' + 'kmg'[Math.min(2, t)]]; return Object.assign(o, { b, x: x * K2 + 16 - (b.width >> 1) + Math.round((hashI(x, y, 5) - 0.5) * 10), t: y * K2 + 31 - b.height }); };
  const aU = busch; busch = function (x, y) { return da() ? wahl(P.busch, x, y, 9) : aU(x, y); };
  const aZ = zubehoer; zubehoer = function (n, v) { if (!da() || !P.ding[n]) return aZ(n, v); const l = P.ding[n]; return B[l[(v || 0) % l.length]]; };
  const aH = hochBild; hochBild = function (s, vorn) { if (!da()) return aH(s, vorn); const q = B[P.hoch], c = document.createElement('canvas'); c.width = 38; c.height = 38; const h = vorn ? Math.round(q.height * 0.55) : q.height; c.getContext('2d').drawImage(q, 0, q.height - h, q.width, h, (38 - q.width) >> 1, 38 - h, q.width, h); return c; };
  const px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height), G = px(B.gras), E = px(B.weg), H = B.planken && px(B.planken);
  const aT = kartenTeile; kartenTeile = function (k) {
    if (k.teile && !k.neu) return k.teile; const vor = window.__land; window.__land = k.region; let t; try { t = aT(k); } finally { window.__land = vor; } if (k.region !== L || t.gemalt) return t; t.gemalt = true;
    let oy = 0; t.boden = (Array.isArray(t.boden) ? t.boden : [t.boden]).map(c0 => {
      const c = document.createElement('canvas'); c.width = c0.width; c.height = c0.height; const X = c.getContext('2d'); X.drawImage(c0, 0, 0); const im = X.getImageData(0, 0, c.width, c.height), d = im.data;
      const mitte = [0, 0, 0, 0], n = [0, 0, 0, 0], art = new Uint8Array(c.width * c.height);
      for (let i = 0, p = 0; i < d.length; i += 4, p++) { const r = d[i], g = d[i + 1], b = d[i + 2], x = p % c.width, y = (p / c.width) | 0, f = (k.z[(y + oy) >> 5] || [])[x >> 5], a = f === 'B' ? (H && !(b > r) ? 3 : 0) : g >= r && g >= b ? 1 : r > b + 14 && r >= g ? (f === ',' ? 1 : 2) : 0; art[p] = a; if (a) { mitte[a] += r + g + b; n[a]++; } }
      for (let i = 0, p = 0; i < d.length; i += 4, p++) { const a = art[p]; if (!a) continue; const x = p % c.width, y = ((p / c.width) | 0) + oy, K = a === 1 ? G : a === 2 ? E : H, o = ((y % K.height) * K.width + x % K.width) * 4, l = (d[i] + d[i + 1] + d[i + 2]) / (mitte[a] / n[a]), v = l < 0.82 ? 0.25 + l * 0.75 : l > 1.25 ? 1.08 : 1; const w = a === 3 ? (((k.z[y >> 5] || [])[(x + (x & 31 ? 0 : -1)) >> 5] !== 'B') ? 0.4 : 1) : v; for (let q = 0; q < 3; q++) d[i + q] = K.data[o + q] * w; }
      X.putImageData(im, 0, 0);
      if (H) for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'B') {          // Randbretter, Stirnseite und Pfosten
        const s = (a, b) => (k.z[y + b] || [])[x + a], zu = (c) => c === 'B' || c === 'D', q = x * 32, w = y * 32 - oy, R = (a, b, g, h, f) => { X.fillStyle = f; X.fillRect(q + a, w + b, g, h); };
        for (const [n, a, b, g, h] of [[s(-1, 0), 0, 0, 1, 32], [s(1, 0), 31, 0, 1, 32], [s(0, -1), 0, 0, 32, 1], [s(0, 1), 0, 31, 32, 1]]) if (n === '~' || n === '#') { const l = g > h; R(a + (l ? 0 : a ? -3 : 1), b + (l ? (b ? -3 : 1) : 0), l ? 32 : 3, l ? 3 : 32, '#7c5e44'); R(a, b, g, h, '#1e1418'); }
        if (s(0, 1) === '~') { ['#70523c', '#5c4232', '#50392d', '#4a342a', '#402d26', '#32231f', '#1a1218'].forEach((f, i) => R(0, 32 + i, 32, 1, f)); R(12, 39, 8, 8, '#1a1218'); R(13, 39, 6, 7, '#684c38'); R(13, 39, 2, 7, '#785a40'); R(10, 47, 12, 1, '#6e8c8c'); }
      }
      for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === ',') for (const [a, b, z] of [[0, 14, 1], [15, 22, 2], [3, 33, 3]]) { const q = B[P.hoch], h = hashI(x, y, z); if (h > 0.9) continue; X.save(); X.translate(x * 32 + a + 9 + h * 8, y * 32 + b - oy); if (h > 0.45) X.scale(-1, 1); X.drawImage(q, -q.width / 2 | 0, -q.height + 4); X.restore(); }
      oy += c.height; return c;
    });
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x < k.w - 1; x++) if (k.z[y][x] === '.' && hashI(x, y, 41) < (P.streu || 0)) { const b = wahl(P.streuen, x, y, 43); t.dinge.push({ y: y * K2 + 24, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + 28 - b.height, b }); }
    return t;
  };
  const aM = zeichneKarte; zeichneKarte = function (X, k, ...r) { const vor = window.__land; window.__land = k.region; try { aM(X, k, ...r); } finally { window.__land = vor; } };
}
