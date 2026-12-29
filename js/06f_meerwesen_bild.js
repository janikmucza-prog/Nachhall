'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Bilder und Gänge der acht Arten aus js/04d_meerwesen.js, von Hand gezeichnet
// Gleicher Zeichenstift wie die Starter (02b_formen.js) und der Park (06e_park_bild.js). Je Wesen v (von vorn, Blick nach links) und r (von hinten, Blick nach rechts).
// p: { zu Augen geschlossen, m kleines Bild, geh unterwegs, L: 0 ruht, 1 und 2 die beiden Schläge, 3 dazwischen, tut: seine Eigenart (im Stehen, alle paar Sekunden) }
// Blatt 128 mal 128, Boden bei 118. g ist die Größe im großen Bild, klein die im kleinen (48 Punkte), gr die im Kampf von hinten, falls g * 1.12 zu hoch wird.
// ===================================================================
{
  // ---------- Hilfen (wie in 06e_park_bild.js) ----------
  const T2 = Math.PI * 2, C = Math.cos, S = Math.sin, NACHT = '#221e30', ROSA = ['#ee7a8c', '#f8b8b4'];
  let seite = 1;                                      // -1, solange gespiegelt gezeichnet wird: das Licht kommt trotzdem von links
  const schieb = (P, dx, dy) => P.map(q => [q[0] + dx, q[1] + dy]), mal = (P, f, h, cx, cy) => P.map(q => [cx + (q[0] - cx) * f, cy + (q[1] - cy) * h]);
  const ei = (cx, cy, a, b, w) => { const P = []; for (let i = 0; i < 40; i++) { const q = i / 40 * T2, x = C(q) * a, y = S(q) * b; P.push([cx + x * C(w || 0) - y * S(w || 0), cy + x * S(w || 0) + y * C(w || 0)]); } return P; };
  const schlauch = (t, dick, von, bis) => {
    const K = kurve(t, false), n = K.length, A = Math.round((von || 0) * (n - 1)), E = Math.round((bis === undefined ? 1 : bis) * (n - 1)), L = [], R = [], d = (q) => { const i = q * (dick.length - 1), a = Math.floor(i), b = Math.min(dick.length - 1, a + 1); return dick[a] + (dick[b] - dick[a]) * (i - a); };
    for (let i = A; i <= E; i++) { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = d(i / (n - 1)), u = -(b[1] - a[1]) / l, v = (b[0] - a[0]) / l; L.push([K[i][0] + u * r, K[i][1] + v * r]); R.push([K[i][0] - u * r, K[i][1] - v * r]); }
    const kappe = (c, p, r) => { const w = Math.atan2(p[1] - c[1], p[0] - c[0]), o = []; for (let i = 1; i < 9; i++) o.push([c[0] + C(w - i / 9 * Math.PI) * r, c[1] + S(w - i / 9 * Math.PI) * r]); return o; };
    return L.concat(E === n - 1 ? kappe(K[E], L[L.length - 1], d(1)) : [], R.reverse(), A === 0 ? kappe(K[0], R[R.length - 1], d(0)) : []);
  };
  const wolke = (cx, cy, rx, ry, n, tief, dreh) => { const P = []; for (let i = 0; i < 180; i++) { const a = i / 180 * T2, r = 1 - tief + tief * Math.pow(Math.abs(S(a * n / 2 + (dreh || 0))), 0.7); P.push([cx + C(a) * rx * r, cy + S(a) * ry * r]); } return P; };
  const rand = (P, dx, dy) => { const Q = schieb(P, dx, dy); return [...P, P[0], Q[0], ...Q.slice().reverse(), P[0]]; };
  // Eine Form mit Licht von links oben: Grundton F[1], heller Fleck F[2], Schatten unten rechts. fl: Zeichnung dazwischen. o: { d: Breite des Schattens, h: Größe des Lichts, ohne: kein Umriss, tinte: Farbe des Umrisses }
  const koerper = (s) => (f, F, fl, o) => {
    o = o || {}; const P = kurve(f, true); if (typeof F === 'string') return s.gestalt([P], F, { schatten: 0, flecken: fl || [], ohne: o.ohne, tinte: o.tinte });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const b = Math.min(x1 - x0, y1 - y0), d = o.d === undefined ? Math.min(6, b * 0.16) : o.d, h = o.h === undefined ? 0.6 : o.h;
    s.gestalt([P], F[1], { schatten: 0, ohne: o.ohne, tinte: o.tinte, flecken: [...(h ? [[mal(P, h, h, x0 + (x1 - x0) * (0.5 - 0.2 * seite), y0 + (y1 - y0) * 0.24), F[2]]] : []), ...(fl || []), ...(d ? [[rand(P, -d * 0.72 * seite, -d), 'rgba(48,18,78,0.30)']] : [])] });
  };
  // gespiegelt an der Mitte des Blattes: aus vorn, Blick nach links, wird Blick nach rechts
  const spiegel = (s, tu) => { s.x.save(); s.x.translate(128, 0); s.x.scale(-1, 1); seite = -1; try { tu(); } finally { seite = 1; s.x.restore(); } };
  const punkt = (s, x, y, b, h, farbe) => { const m = s.x.getTransform(), q = s.c.width / 48, X = (m.a * x + m.c * y + m.e) / q, Y = (m.b * x + m.d * y + m.f) / q; s.nach.push([Math.round(X - b / 2), Math.round(Y - h / 2), b, h, farbe]); };
  const blick = (s, p, x, y, b, h, dunkel) => { if (p.zu) return punkt(s, x, y + 3, b, 1, dunkel); punkt(s, x, y, b, h, dunkel); const n = s.nach[s.nach.length - 1]; s.nach.push([n[0], n[1], 1, 1, '#ffffff']); };
  // Rundes Auge mit farbigem Bogen unten und Glanzlicht. o: { lid 0 bis 1 von oben zu, haut Farbe des Lids, bx, by Blickrichtung, kb, kh Größe im kleinen Bild }
  const auge = (s, p, x, y, a, b, iris, o) => {
    o = o || {}; if (p.m) return blick(s, p, x, y, o.kb || 2, o.kh || 3, NACHT);
    if (p.zu) return void s.strich([[x - a, y + b * 0.1], [x - a * 0.5, y + b * 0.45], [x, y + b * 0.55], [x + a * 0.5, y + b * 0.45], [x + a, y + b * 0.1]], 2.2, NACHT);
    const bx = o.bx || 0, by = o.by || 0, g = -seite; s.oval(x, y, a, b, 0, NACHT);
    s.oval(x + bx, y + by + b * 0.42, a * 0.72, b * 0.42, 0, iris); s.oval(x + bx, y + by - b * 0.05, a * 0.8, b * 0.5, 0, NACHT); s.oval(x + bx + g * a * 0.28, y + by - b * 0.4, a * 0.36, b * 0.3, 0, '#ffffff'); s.oval(x + bx - g * a * 0.36, y + by + b * 0.3, a * 0.16, b * 0.14, 0, '#ffffff');
    if (o.lid) { const l = b * 2 * o.lid; s.x.save(); s.x.beginPath(); s.x.rect(x - a - 2, y - b - 2, a * 2 + 4, l + 2); s.x.clip(); s.oval(x, y, a + 0.6, b + 0.6, 0, o.haut); s.x.restore(); const w = a * Math.sqrt(Math.max(0, 1 - Math.pow(1 - 2 * o.lid, 2))); s.strich([[x - w - 1.4, y - b + l + 0.6], [x, y - b + l - 0.4], [x + w + 1.4, y - b + l + 0.6]], 2.2, NACHT); }
  };
  // Schneckenlinie von außen nach innen: r0 außen, r1 innen, w Anfang, u Umläufe (negativ: andersherum)
  const spirale = (x, y, r0, r1, w, u, hoch) => { const P = [], n = Math.ceil(Math.abs(u) * 22); for (let i = 0; i <= n; i++) { const q = i / n, a = w + q * u * T2, r = r0 + (r1 - r0) * Math.pow(q, 0.86); P.push([x + C(a) * r, y + S(a) * r * (hoch || 1)]); } return P; };
  // Gefiederter Arm: eine Mittelrippe, links und rechts kleine Fiedern, die zur Spitze zeigen. b: Breiten, z: Fiedern je Seite
  const fieder = (t, b, z) => {
    const K = kurve(t, false), n = K.length, L = [], R = [], d = (q) => { const i = q * (b.length - 1), a = Math.floor(i), e = Math.min(b.length - 1, a + 1); return b[a] + (b[e] - b[a]) * (i - a); };
    for (let i = 0; i < n; i++) { const a = K[Math.max(0, i - 1)], e = K[Math.min(n - 1, i + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, tx = (e[0] - a[0]) / l, ty = (e[1] - a[1]) / l, q = i / (n - 1), z1 = (q * z) % 1, r = d(q) * (0.5 + 0.5 * Math.pow(z1, 0.6)), v = d(q) * 0.5 * z1; L.push([K[i][0] - ty * r + tx * v, K[i][1] + tx * r + ty * v]); R.push([K[i][0] + ty * r + tx * v, K[i][1] - tx * r + ty * v]); }
    return L.concat([K[n - 1]], R.reverse());
  };
  const pol = (x, y, w, r) => [x + C(w) * r, y + S(w) * r];

  // ---------- Farben: [Schatten, Grund, Licht, Glanzlicht], dahinter die für das glänzende Wesen ----------
  const GLANZ = [], ton = (a, b) => { GLANZ.push([a, b]); return a; };

  // ===================================================================
  // KRÄUSEL: ein junger Federstern, eingerollt wie frischer Farn
  // ===================================================================
  const KG = ton(['#2f7a56', '#5cb45e', '#a2d868', '#e2f6a2'], ['#6a3a86', '#a468b8', '#d49cd8', '#f6d8f2']), KH = ton(['#7cc062', '#d0ec94', '#f2fbc8'], ['#c08ac8', '#efc8ec', '#fdeefa']), KF = ton(['#c4506e', '#f0869a', '#fcb8b8', '#ffe2da'], ['#c88a2a', '#f2c04e', '#fde08a', '#fff4c4']);
  const rolle = (s, G, p, x, y, r, w, u) => { G(ei(x, y, r, r * 0.98), KG, [], { d: r * 0.2, h: 0.62 }); if (p.m) { if (r > 14) { s.oval(x, y, r * 0.62, r * 0.6, 0, KG[2]); s.strich(spirale(x, y, r * 0.5, r * 0.1, w, u > 0 ? 1 : -1), 1.7, KG[0]); } else s.oval(x - r * 0.2 * seite, y - r * 0.2, r * 0.4, r * 0.4, 0, KG[2]); } else s.strich(spirale(x, y, r * 0.78, r * 0.1, w, u), 2.6, KG[0]); };
  // die offene Locke: Stiel, Schnecke, außen herum kleine Fiederblättchen mit rosa Spitzen
  const farn = (s, G, p, x, y, X, Y, r, d, auf) => {
    const L = []; for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.5 + d * (-1.9 + i * 0.46), q = pol(X, Y, a, r + 2.4); L.push([q, a, 5.4 - Math.abs(i - 4) * 0.35]); }
    for (const [q, a, l] of L) { G(ei(q[0], q[1], l * auf, 2.9, a), KF, [], { d: 1.2, h: 0 }); }
    G(schlauch(`${x},${y} ${x + (X - x) * 0.2 - d * 5},${y + (Y - y) * 0.45} ${X - d * r * 0.72},${Y + r * 0.3}`, [9, 7, 6]), KG, [], { d: 2.6, h: 0 });
    rolle(s, G, p, X, Y, r, Math.PI * (d > 0 ? 0.86 : 0.14), d * 1.75);
  };
  const KRAEUSEL = { g: 0.6, klein: 0.66,
    v(s, p, G) {
      const t = p.tut ? 1 : 0, w = p.L === 1 ? -3 : p.L === 2 ? 3 : 0;
      for (const [x, h] of [[34, w], [47, -w], [61, w], [75, -w], [88, w]]) G(schlauch(`${x + (62 - x) * 0.2},104 ${x},${112 - Math.max(0, h)} ${x - 3},${114.6 - Math.max(0, h)}`, [4.6, 4.8, 4]), KF, [], { d: 1.6, h: 0.5 });
      farn(s, G, p, 66, 56, 78 - t * 5 + w * 0.6, 30 + t * 9, 16 - t * 2, 1, t ? 0.6 : 1);
      rolle(s, G, p, 97, 92, 15, 2.6, 1.6);
      G('62,48 81,51 95,63 100,80 94,97 80,107 61,110 42,107 28,97 23,80 28,63 43,51', KG, [['60,60 78,64 86,78 80,94 62,101 44,98 34,88 34,74 44,63', KH[1]], ['88,58 104,74 100,100 76,112 92,92 94,76', KG[0]]], { h: 0.5, d: 5 });
      // zwei eingerollte Arme halten es zusammen
      if (!p.m) for (const l of ['36,57 48,52.6 58,56 64,63', '70,56 80,58 88,66', '27,84 30,93 38,100 48,104', '70,106 80,102 88,95']) s.strich(l, 2, KG[0]);
      G(schlauch('88,64 78,55 64,54 54,60', [6, 6.4, 5.6, 4]), KG, [], { d: 2, h: 0 }); rolle(s, G, p, 33, 99, 12, 5.6, -1.5);
      const y = 81;
      if (t) { auge(s, p, 47, y - 5, 6.4, 7.6, '#2f8a78', { by: -1 }); auge(s, p, 71, y - 5, 6.8, 7.8, '#2f8a78', { by: -1 }); G(schlauch('98,82 103,96 92,108 76,109', [6, 7, 7, 6]), KG, [], { d: 2.4, h: 0 }); rolle(s, G, p, 43, 97, 15, 5.2, -1.7); rolle(s, G, p, 74, 97, 15.6, 4.2, 1.7); return; }     // zwei Schnecken vors Gesicht, darüber schaut es nach
      s.oval(36, 90, 4.6, 3, 0, ROSA[1]); s.oval(79, 90, 5, 3.2, 0, ROSA[1]);
      auge(s, p, 45, y, 6.8, 9, '#2f8a78'); auge(s, p, 70, y, 7.4, 9.4, '#2f8a78'); if (!p.m) { s.strich('53,92 57,94.4 61,92', 2, '#2c5a44'); }
    },
    r(s, p, G) {
      const w = p.L === 1 ? -3 : p.L === 2 ? 3 : 0;
      for (const [x, h] of [[42, w], [56, -w], [70, w], [84, -w]]) G(schlauch(`${x + (62 - x) * 0.2},104 ${x},${112 - Math.max(0, h)} ${x + 3},${114.6 - Math.max(0, h)}`, [4.6, 4.8, 4]), KF, [], { d: 1.6, h: 0.5 });
      farn(s, G, p, 60, 56, 48 + w * 0.6, 30, 16, -1, 1);
      G('66,48 85,51 99,63 104,80 99,97 85,107 66,110 47,107 33,97 28,80 33,63 47,51', KG, [['92,66 110,74 108,96 94,98 90,82', KH[1]], ['94,58 108,74 104,100 80,112 96,92 98,76', 'rgba(47,122,86,0.45)']], { h: 0.52, d: 5 });
      if (p.m) blick(s, p, 97, 79, 1, 3, NACHT); else if (p.zu) s.strich('93,80 97,82.4 101,80', 2.2, NACHT); else { s.oval(97.4, 79, 3.6, 7.6, -0.08, NACHT); s.oval(98, 83, 2.2, 2.6, 0, '#2f8a78'); s.oval(96.6, 75.8, 1.5, 2.2, 0, '#ffffff'); } s.oval(96, 90, 3.6, 2.6, 0, ROSA[1]);
      // der Rücken ist eine einzige große Schnecke
      rolle(s, G, p, 58, 82, 25, 5.4, 2.2); if (!p.m) for (let i = 0; i < 8; i++) { const q = pol(58, 82, 2.3 + i * 0.42, 21); s.strich([q, pol(58, 82, 2.4 + i * 0.42, 16.6)], 1.6, KG[0]); }
      rolle(s, G, p, 88, 101, 11, 3.6, 1.5); rolle(s, G, p, 31, 98, 11, 5.6, -1.5);
    },
  };

  // ===================================================================
  // FRANSOLIN: der Federstern, ganz aufgegangen. Zwölf Arme, zwei davon kennen die Schritte
  // ===================================================================
  const FT = ton(['#1c5a5e', '#2f8f7c', '#5fbf7e', '#b6e88a'], ['#4a2a78', '#7c4aac', '#b27ccc', '#ecc4ee']), FV = ton(['#a83a62', '#e8647e', '#fb9c96', '#ffdcc4'], ['#b07018', '#eab03a', '#fcd878', '#fff4c0']), FK = ton(['#c98a3c', '#f4cc78', '#fdeab4', '#fffbe6'], ['#7a9ac0', '#c4dcee', '#e8f6fc', '#ffffff']);
  // Arm vom Kelch aus: Winkel, Länge, Biegung (Spitze rollt sich ein), Farbe
  const arm = (s, G, p, x, y, w, l, b, F, d) => {
    const P = [[x, y], pol(x, y, w - b * 0.1, l * 0.34), pol(x, y, w + b * 0.06, l * 0.68), pol(x, y, w + b * 0.3, l * 0.93), pol(x, y, w + b * 0.56, l * 0.95), pol(x, y, w + b * 0.66, l * 0.8)].map(q => q.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
    G(fieder(P, [2.6, 5.4, 6.6, 6, 4.6, 2.4].map(v => v * d), p.m ? 7 : 13), F, [[fieder(P, [1.4, 3, 3.6, 3.2, 2.4, 1.4].map(v => v * d), p.m ? 7 : 13), F[2]]], { d: 0, h: 0 }); if (!p.m) s.strich(schlauchMitte(P), 2, F[0]);
  };
  const schlauchMitte = (P) => kurve(P, false).filter((q, i, A) => i < A.length * 0.94);
  // Greiffüßchen, auf Zehenspitzen, die Enden eingerollt
  const zehen = (G, p) => { const h = p.L === 1 ? 3 : p.L === 2 ? -3 : 0; for (const [a, b, c, d] of [[54, 42 + h, 109, -1], [75, 87 + h, 109, 1], [60, 55 - h * 0.6, 114, -1], [69, 74 - h * 0.6, 114, 1]]) G(schlauch(`${a},90 ${b},${c - 9} ${b + d},${c} ${b + d * 6},${c + 2} ${b + d * 8},${c - 3}`, [3.8, 3.4, 3, 2.6, 2]), FV, [], { d: 1.4, h: 0 }); };
  const FRANSOLIN = { g: 0.97, klein: 0.97, gr: 0.97,
    v(s, p, G) {
      const ph = (p.tut ? 1.6 : 0) + p.L * 1.5, sw = (i) => S(ph + i * 0.9) * 0.1, x = 64, y = 76;
      // hinten sechs, dunkel und lang
      for (const [i, w, l] of [[0, -2.72, 57], [2, -2.16, 60], [4, -1.62, 60], [5, -1.08, 60], [3, -0.56, 58], [1, 0.02, 55]]) arm(s, G, p, x, y, w + sw(i), l, 0.72, [FT[0], FT[0], FT[1]], 1);
      // vorn vier
      for (const [i, w, l] of [[6, 3.02, 53], [8, -2.42, 54], [9, -0.8, 54], [7, 0.3, 52]]) arm(s, G, p, x, y, w + sw(i), l, 0.76, FT, 1);
      zehen(G, p);
      // die beiden, die es können
      arm(s, G, p, x - 6, y + 6, 2.74 + sw(3) * 0.6, 52, 0.86, FV, 1.04); arm(s, G, p, x + 6, y - 2, -1.22 + sw(6) * 0.6, 67, -0.62, FV, 1.04);
      // Kelch mit Gesicht
      G('64,59 76,61 83,69 83,81 76,91 64,96 52,91 45,81 45,69 52,61', FK, [], { d: 3.6, h: 0.5 }); G(p.m ? '44,69 45,63 54,57 64,55.6 74,57 83,63 84,69 64,66' : '44,72 45,63 54,57 64,55.6 74,57 83,63 84,72 78,67.6 73,71 68.4,66.6 64,70.6 59.6,66.6 55,71 50,67.6', FT, [], { d: 0, h: 0 });
      s.oval(51, 85, 3.4, 2.3, 0, ROSA[0]); s.oval(77, 85, 3.6, 2.3, 0, ROSA[0]);
      if (p.m) { blick(s, p, 55, 79, 2, 3, NACHT); blick(s, p, 73, 79, 2, 3, NACHT); }
      else { auge(s, p, 54.6, 76.4, 4.8, 6.6, '#2a9a86', { lid: p.tut ? 0 : 0.16, haut: FK[1] }); auge(s, p, 72, 76.4, 5.2, 6.8, '#2a9a86', { lid: p.tut ? 0 : 0.16, haut: FK[1] }); s.strich('59.6,86 63,88.4 66.6,86', 1.9, '#8a3a3c'); }
    },
    r(s, p, G) {
      const ph = p.L * 1.5, sw = (i) => S(ph + i * 0.9) * 0.1, x = 64, y = 76;
      zehen(G, p);
      for (const [i, w, l] of [[0, -0.42, 57], [2, -0.98, 60], [4, -1.52, 60], [5, -2.06, 60], [3, -2.58, 58], [1, 3.12, 55]]) arm(s, G, p, x, y, w + sw(i), l, -0.72, [FT[0], FT[0], FT[1]], 1);
      arm(s, G, p, x + 6, y + 6, 0.4 + sw(3) * 0.6, 52, -0.86, FV, 1.04); arm(s, G, p, x - 6, y - 2, -1.92 + sw(6) * 0.6, 67, 0.62, FV, 1.04);
      G('64,55 78,58 86,68 86,81 78,92 64,97 50,92 42,81 42,68 50,58', FK, [['78,60 96,66 92,92 78,96 84,78', FK[2]]], { d: 4, h: 0.5 });
      if (p.m) blick(s, p, 82, 76, 1, 3, NACHT); else if (p.zu) s.strich('78,77 81.4,79.4 85,77', 2.2, NACHT); else { s.oval(82, 75.6, 2.8, 6, 0, NACHT); s.oval(82.4, 79, 1.7, 2, 0, '#2a9a86'); s.oval(81.4, 73, 1.2, 1.7, 0, '#ffffff'); } s.oval(80, 85, 3, 2.2, 0, ROSA[0]);
      for (const [i, w, l] of [[6, 0.28, 48], [8, -0.7, 50], [9, -2.3, 51], [7, 2.78, 50]]) arm(s, G, p, x - 4, y + 2, w + sw(i), l, -0.76, FT, 1);
      G(ei(59, 77, 9, 8.6), FT, [], { d: 2.4, h: 0.5 });
    },
  };

  // ===================================================================
  // PRUSTEL: Kugelfisch, Backen voll, verkneift sich das Lachen
  // ===================================================================
  const PG = ton(['#c0632a', '#f4a83e', '#fccf66', '#fff0b0'], ['#2c6a8c', '#58b4c8', '#98dcdc', '#e2faf2']), PB = ton(['#e2b990', '#fdeccc', '#fffaf0'], ['#c0bcd8', '#ece8f8', '#ffffff']), PT = ton(['#1f6f86', '#3fb0b4', '#8ce0cc', '#dcfaec'], ['#a83a5c', '#ec6c80', '#fcaca0', '#ffe4d4']), PR = ton(['#ee6a5c', '#fb9c80'], ['#f08cb0', '#fbbcd0']), PD = ton(['#9a4a1e'], ['#22587a']);
  const flosse = (G, x, y, w, l, b, F, n) => { const P = [[x, y]]; for (let i = 0; i <= n * 6; i++) { const q = i / (n * 6), a = w - b + q * 2 * b, r = l * (0.84 + 0.16 * Math.abs(S(q * n * Math.PI))) * (1 - 0.1 * Math.pow(2 * q - 1, 2)); P.push(pol(x, y, a, r)); } const fl = []; for (let i = 1; i < n; i++) { const a = w - b + i / n * 2 * b; fl.push([schlauch([pol(x, y, a, l * 0.3), pol(x, y, a, l * 0.6), pol(x, y, a, l * 0.84)], [0.7, 0.9, 0.7]), F[0]]); } G(P, F, [[mal(P, 0.6, 0.6, x, y), F[2]], ...fl], { d: 2, h: 0 }); };
  const PRUSTEL = { g: 0.58, klein: 0.64,
    v(s, p, G) {
      const t = p.tut ? 1 : 0, w = p.L === 1 ? 0.3 : p.L === 2 ? -0.3 : 0, y = 0;
      flosse(G, 99, 84, 0.1 + w, 25, 0.72, PT, 4); flosse(G, 70, 50, -1.2 + w * 0.4, 17, 0.62, PT, 3);
      // rund wie ein Ball, links und rechts beulen die Backen
      G('62,46 82,49 96,61 101,78 97,95 84,107 62,111 41,107 28,95 23,79 29,61 43,49', PG, [['20,88 40,90 62,93 84,90 104,86 100,106 62,116 26,106', PB[1]], [ei(80, 55, 5, 3.6, 0.5), PG[0]], ...(p.m ? [] : [[ei(91, 68, 3.8, 5, -0.3), PG[0]], [ei(66, 50.6, 3.4, 2.2), PG[0]]]), [ei(47, 54, 4, 2.8, -0.5), PG[0]]], { d: 5, h: 0.46 });
      // kleine Noppen, noch keine Stacheln
      if (!p.m) for (const [a, b] of [[56, 104], [70, 105], [44, 100], [82, 99]]) s.strich(`${a - 1.6},${b} ${a},${b - 2.4} ${a + 1.6},${b}`, 1.6, PB[0]);
      const k = t ? 3 : 0; for (const [a, b, r] of [[33 - k, 86, 12.6 + k], [80 + k, 86, 14 + k]]) G(ei(a, b, r, r * 0.88), PG, [[ei(a, b + 1, r * 0.62, r * 0.5), PR[0]], [ei(a - r * 0.16, b - r * 0.1, r * 0.4, r * 0.26), PR[1]]], { d: 2.6, h: 0.6 });
      // Augen zugekniffen
      if (p.m) { for (const [a, d] of [[43, 1], [69, -1]]) { if (p.zu) punkt(s, a, 72, 3, 1, NACHT); else for (const [u, v] of [[-2.1, -4.2], [2.1, 0], [-2.1, 4.2]]) punkt(s, a + d * u, 69 + v, 1, 1, NACHT); } }
      else if (p.zu) { s.strich('35,71 42,74.6 48,72', 2.4, NACHT); s.strich('63,72 70,74.6 77,71', 2.4, NACHT); }
      else { s.strich([[35, 64], [42, 67], [48.6, 70.4], [42, 73], [35.4, 76]], 3, NACHT); s.strich([[78, 63.6], [71, 67], [63.6, 70.4], [71, 73.4], [77.6, 76.6]], 3, NACHT); s.strich('35,58 41,57 46,60', 2, PG[0]); s.strich('78,57 72,56 66,59.4', 2, PG[0]); }
      // der Mund, fest zugepresst, und eine Flosse, die nachhilft
      if (t) { G(ei(56, 90, 5.4, 4.6), '#7c2a3a', [[ei(56, 93, 4, 2.4), ROSA[0]]]); if (!p.m) for (const [a, b, r] of [[44, 38, 5], [54, 30, 3.4], [36, 28, 2.6]]) blase(s, a, b, r); }
      else { if (p.m) punkt(s, 56, 87, 3, 1, '#7c2a3a'); else { s.strich('48.6,88 51.4,85.4 54.4,88.4 57.4,85.4 60.4,88.4 63.6,85.6', 2.8, '#7c2a3a'); } flosse(G, 72, 100, -2.7 - w * 0.6, 15, 0.7, PT, 3); if (!p.m) { blase(s, 21, 58, 3); blase(s, 15, 49, 2); } }
      flosse(G, 34, 101, 2.6 + w, 13, 0.7, PT, 3);
    },
    r(s, p, G) {
      const w = p.L === 1 ? 0.3 : p.L === 2 ? -0.3 : 0;
      flosse(G, 66, 48, -1.7 - w * 0.4, 17, 0.62, PT, 3); flosse(G, 98, 98, 0.4 - w, 14, 0.7, PT, 3);
      G(ei(99, 84, 11, 11), PG, [[ei(102, 85, 6, 6), PR[0]]], { d: 2, h: 0.5 });
      G('66,46 85,49 99,61 105,78 100,95 87,107 66,111 44,107 31,95 27,78 32,61 46,49', PG, [['24,92 46,97 66,98 88,95 106,88 102,108 66,116 28,106', PB[1]], [ei(48, 58, 6, 4.4, -0.5), PG[0]], [ei(68, 54, 5, 3), PG[0]], [ei(86, 60, 5, 3.8, 0.5), PG[0]], [ei(38, 74, 4, 5.4), PG[0]], [ei(80, 76, 5, 6), PG[0]]], { d: 5, h: 0.46 });
      if (p.m) { punkt(s, 97, 70, 1, 1, NACHT); punkt(s, 94, 72, 1, 1, NACHT); } else s.strich(p.zu ? '91,72 95,74.6 99,72.6' : [[99, 65], [95, 68], [91.6, 71], [96, 73.4], [101, 75.4]], 2.8, NACHT);
      flosse(G, 56, 88, 2.2 + w, 26, 0.74, PT, 4); G(ei(58, 86, 6, 6), PG, [], { d: 1.6, h: 0.5 }); if (!p.m) { blase(s, 111, 58, 3); blase(s, 116, 48, 2); }
    },
  };
  function blase(s, x, y, r) { s.oval(x, y, r, r, 0, '#d4f2f8', 1); s.oval(x - r * 0.3 * seite, y - r * 0.34, r * 0.36, r * 0.36, 0, '#ffffff'); }

  // ===================================================================
  // PLUSTRICH: groß, rund, weiche Stacheln, sehr würdevoll
  // ===================================================================
  const stacheln = (s, G, p, cx, cy, a, b, L, dreh) => { for (const [w, l] of L) { const q = [cx + C(w) * a, cy + S(w) * b], e = [cx + C(w) * (a + l), cy + S(w) * (b + l)], u = w + (dreh || 0), z = pol(e[0], e[1], u + 0.5, l * 0.26); G(schlauch([q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2], z], [5.6, 4.4, 2.2]), PG, [[ei(z[0], z[1], 4.6, 4.6), PB[1]]], { d: 1.6, h: 0 }); } };
  // ein Stachel auf uns zu: unten offen, er wächst weich aus der Haut
  const dorn = (s, x, y, d, l) => { const e = [x + d, y - l], P = [[x - 6, y + 2], [x - 3.6 + d * 0.5, y - l * 0.5], [e[0] - 1.6, e[1] + 1], e, [e[0] + 1.6, e[1] + 1], [x + 3.8 + d * 0.5, y - l * 0.5], [x + 6, y + 2]]; s.gestalt([P], PG[1], { ohne: 1, schatten: 0, flecken: [[[[x + 1, y - l], [x + 9, y - l], [x + 9, y + 4], [x + 2, y + 4]], PG[0]], [ei(e[0], e[1] + 0.6, 4, 4), PB[1]]] }); s.strich(P, 2.4, PD[0]); };
  const PLUSTRICH = { g: 0.96, klein: 0.96, gr: 1,
    v(s, p, G) {
      const t = p.tut ? 1 : 0, w = p.L === 1 ? 0.24 : p.L === 2 ? -0.24 : 0, m = t ? 5 : 0;
      flosse(G, 98, 70, 0.02 + w, 27, 0.7, PT, 5);
      const R = []; for (let i = 0; i < 19; i++) R.push([-3.5 + i * 0.35, 9 + (i % 2) * 3 + m * 0.8]); stacheln(s, G, p, 62, 72, 38, 36, R.filter(q => q[0] < 0.34 || q[0] > 2.3), 0);
      G('62,31 84,35 100,49 106,70 101,92 85,107 62,112 39,107 23,92 18,71 24,49 40,35', PG, [['14,78 30,70 44,80 62,86 82,80 96,70 110,76 106,104 62,118 20,104', PB[1]], ['34,42 48,36 60,36 50,42 38,52', PG[3]]], { d: 7, h: 0.5 });
      // weiche Stacheln auf der Stirn und Knöpfe auf der Weste
      const F = p.m ? [[62, 39], [44, 45], [82, 45]] : [[62, 38], [45, 43], [80, 43], [32, 56], [93, 56], [53, 50], [72, 50]]; for (const [x, y] of F) dorn(s, x, y, (x - 62) * 0.1 - 1, 10 + t * 2.4);
      if (!p.m) for (const [x, y] of [[46, 99], [62, 102], [79, 99], [34, 90], [91, 89]]) s.strich(`${x - 2.6},${y} ${x},${y - 3.6} ${x + 2.6},${y}`, 2, PB[0]);
      // Augen halb zu, der Blick geht über alle hinweg
      const h = PG[1]; auge(s, p, 41, 68, 7.4, 8.4, '#2a8a9a', { lid: t ? 0 : 0.42, haut: h, kb: 3 }); auge(s, p, 78, 68, 8, 8.8, '#2a8a9a', { lid: t ? 0 : 0.42, haut: h, kb: 3 });
      if (!p.m) { s.strich('31,57 38,53.6 47,56', 2.8, PG[0]); s.strich('69,56 79,53 88,57', 2.8, PG[0]); }
      s.oval(30, 79, 5.4, 3.6, 0, PR[1]); s.oval(91, 79, 6, 3.8, 0, PR[1]);
      // Mund und zwei Barteln, gepflegt nach außen gedreht
      if (t) G(ei(60, 88, 5, 4.4), '#7c2a3a', [[ei(60, 91, 4, 2.2), ROSA[0]]]); else if (p.m) punkt(s, 60, 90, 3, 1, '#7c2a3a'); else s.strich('54,90 60,87.4 66.4,90', 2.6, '#7c2a3a');
      for (const d of [-1, 1]) { const x = 60 + d * 4; G(schlauch(`${x},80 ${x + d * 9},79 ${x + d * 18},84 ${x + d * 25},82 ${x + d * 25},76 ${x + d * 21},76`, [2.4, 3.4, 3, 2.4, 2, 1.4]), PB, [], { d: 1.2, h: 0 }); }
      flosse(G, 28, 96, 2.5 + w, 21, 0.74, PT, 4); flosse(G, 90, 97, 0.7 - w, 20, 0.74, PT, 4);
    },
    r(s, p, G) {
      const w = p.L === 1 ? 0.24 : p.L === 2 ? -0.24 : 0;
      flosse(G, 100, 95, 0.6 - w, 20, 0.74, PT, 4); const R = []; for (let i = 0; i < 19; i++) R.push([-3.5 + i * 0.35, 9 + (i % 2) * 3]); stacheln(s, G, p, 66, 72, 38, 36, R.filter(q => q[0] < 0.8 || q[0] > 2.3), 0);
      G('66,31 88,35 104,49 110,71 105,92 89,107 66,112 43,107 27,92 22,70 28,49 44,35', PG, [['18,88 40,98 66,100 92,96 112,80 108,106 66,118 22,104', PB[1]], ['36,42 52,36 64,36 54,42 40,52', PG[3]]], { d: 7, h: 0.5 });
      if (p.m) blick(s, p, 103, 69, 1, 2, NACHT); else if (p.zu) s.strich('98,69 102,72 106,69.6', 2.2, NACHT); else { s.oval(102.6, 69, 3.6, 6.4, 0, NACHT); s.oval(103, 72.4, 2.2, 2.6, 0, '#2a8a9a'); s.x.save(); s.x.beginPath(); s.x.rect(96, 60, 14, 8.4); s.x.clip(); s.oval(102.6, 69, 4.2, 7, 0, PG[1]); s.x.restore(); s.strich('97,68.6 102.6,67.4 108,68.8', 2.2, NACHT); } s.oval(101, 80, 4, 3, 0, PR[1]);
      G(schlauch('108,82 116,83 121,79 119,74', [2, 2.6, 2, 1.4]), PB, [], { d: 1, h: 0 });
      for (const [x, y] of p.m ? [[60, 46], [42, 58], [80, 56], [62, 66]] : [[64, 42], [46, 48], [82, 48], [36, 63], [55, 59], [74, 59], [91, 62], [46, 76], [80, 76]]) dorn(s, x, y, (x - 62) * 0.1 + 1, 11);
      flosse(G, 58, 82, 2.1 + w, 34, 0.68, PT, 5); G(ei(60, 81, 8, 8), PG, [], { d: 2, h: 0.5 }); flosse(G, 30, 97, 2.7 + w, 18, 0.7, PT, 4);
    },
  };

  // ===================================================================
  // LAUSCHEL: Einsiedlerkrebs in viel zu großer Muschel. Auf der Muschel steht ihr Lied: fünf Linien, ein paar Punkte
  // ===================================================================
  const LS = ton(['#b98a9c', '#f3dfd2', '#fffaf0', '#ffffff'], ['#3a5a7c', '#7fb0c4', '#c4e6e6', '#f2fffa']), LL = ton(['#8a5a9a', '#b888c0'], ['#24406a', '#4a74a0']), LI = ton(['#5a2a4c', '#8c4668', '#c87a8c'], ['#1c2a4a', '#30507a', '#5c8cb0']), LK = ton(['#b8402c', '#f0764a', '#fda676', '#ffdcb4'], ['#5a3a8c', '#9468c4', '#c4a0e4', '#ecdcfa']);
  const note = (s, x, y, r, f) => { s.oval(x, y, r, r * 0.82, -0.3, f); s.strich([[x + r * 0.8, y], [x + r * 0.8, y - r * 3.4]], 1.5, f); };
  const schere = (s, G, x, y, m, w, F) => { const K = s.x; K.save(); K.translate(x, y); K.rotate(w); K.scale(m, m); G('0,4 -9,2 -15,-6 -13,-15 -5,-18! -6,-10 -2,-7 3,-10 5,-19! 12,-13 12,-3 7,3', F, [], { d: 2.4, h: 0.5 }); K.restore(); };
  const beinchen = (G, x, y, X, Y, d, F) => G(schlauch(`${x},${y} ${(x + X) / 2 + (X - x) * 0.16},${(y + Y) / 2 - 5} ${X},${Y}`, [d, d * 0.95, d * 0.5]), F, [], { d: 1.4, h: 0 });
  const LAUSCHEL = { g: 0.68, klein: 0.72,
    v(s, p, G) {
      const a = p.L === 1 ? 4 : 0, b = p.L === 2 ? 4 : 0, t = p.tut ? 1 : 0, n = p.L === 1 ? -0.04 : p.L === 2 ? 0.04 : 0;
      if (!t) for (const [x, X, h] of [[62, 66, a], [50, 50, b], [74, 82, b]]) beinchen(G, x, 104, X + (h ? -4 : 2), 117 - h, 4, LK);
      s.x.save(); s.x.translate(64, 112 + t * 5); s.x.rotate(n); s.x.translate(-64, -112);
      // das Haus: ein großer runder Bauch und zwei Windungen oben rechts
      G(ei(101, 32, 10, 10), LS, [], { d: 2.6, h: 0.5 }); G(ei(91, 45, 22, 20, 0.5), LS, [[schlauch('74,34 88,30 104,40 110,54', [1.2, 1.2, 1.2, 1.2]), LL[1]]], { d: 4, h: 0.5 });
      const B = '58,30 80,34 98,48 106,68 102,90 86,105 62,110 38,107 22,95 15,77 19,56 35,38';
      const dl = p.m ? 1.5 : 0.95, linien = (p.m ? [1, 4] : [0, 1, 2, 3, 4]).map(i => [schlauch(`${52 + i * 8.4},${24 + i * 2.6} ${68 + i * 6.4},${41 + i * 1.6} ${76 + i * 7.6},${64 + i * 1.2} ${75 + i * 8.4},${90 + i * 1} ${66 + i * 8.6},${114 - i * 1}`, [dl, dl, dl, dl]), LL[1]]);
      G(B, LS, [...linien, ['28,50 36,41 46,37 38,46 32,56', LS[2]]], { d: 6.4, h: 0.5 });
      if (!p.m) { note(s, 74, 49, 3.6, LL[0]); note(s, 90, 63, 3.6, LL[0]); note(s, 79, 78, 3.6, LL[0]); note(s, 94, 88, 3.6, LL[0]); }
      // die Öffnung, dunkel, viel zu weit
      G('40,52 56,57 66,71 66,89 56,101 40,104 24,98 15,84 16,67 26,55', LS[2], [[mal(kurve('40,52 56,57 66,71 66,89 56,101 40,104 24,98 15,84 16,67 26,55', true), 0.82, 0.82, 41, 79), LI[1]], [mal(kurve('40,52 56,57 66,71 66,89 56,101 40,104 24,98 15,84 16,67 26,55', true), 0.7, 0.7, 41, 77), LI[0]]], {});
      // darin: ein Auge, das andere hat es vergessen herauszustrecken
      if (t) { if (p.m) punkt(s, 42, 80, 2, 2, '#fff6e0'); else { s.oval(44, 82, 5, 5.4, 0, '#fff6e0'); s.oval(43, 82, 2.6, 3.4, 0, NACHT); s.oval(42.2, 80.4, 1, 1.2, 0, '#fff'); s.strich('33,84 35,84', 1.6, '#fff6e0'); } }
      else {
        G('44,82 56,86 58,96 48,103 34,102 27,95 30,86', LK, [], { d: 2.6, h: 0.5 });
        G(schlauch('46,88 45,79 42,73', [3.4, 3, 3]), LK, [], { d: 1.2, h: 0 }); if (p.m) { G(ei(40, 70, 9, 9), '#fff8ea', [], {}); if (p.zu) punkt(s, 39, 72, 3, 1, NACHT); else { punkt(s, 38, 70, 2, 3, NACHT); punkt(s, 37, 68, 1, 1, '#fff'); } }
        else { G(ei(40, 69, 9.6, 9.8), '#fff8ea', [[rand(ei(40, 69, 9.6, 9.8), -2, -2.4), 'rgba(80,40,90,0.24)']], {}); if (p.zu) s.strich('32,70 38,73.6 46,71', 2.4, NACHT); else { s.oval(37.6, 69, 5.6, 6.6, 0, NACHT); s.oval(37.6, 72, 4, 2.6, 0, '#4a8ac0'); s.oval(37.6, 68.6, 4.6, 3.6, 0, NACHT); s.oval(35.8, 66, 2, 2.2, 0, '#fff'); s.oval(40, 72, 1, 1, 0, '#fff'); } }
        s.oval(33, 95, 3, 2, 0, ROSA[0]); s.oval(50, 95.6, 3.4, 2, 0, ROSA[0]); if (!p.m) s.strich('38,95 41.4,97 45,95', 1.8, '#7c2a2a');
        schere(s, G, 62, 100 - b * 0.6, 0.72, 0.5, LK); schere(s, G, 20, 103 - a * 0.6, 0.86, -0.3, LK);
      }
      s.x.restore(); if (!p.m && t) { note(s, 18, 38, 3.6, '#fff8ea'); note(s, 30, 24, 3, '#fff8ea'); }
    },
    r(s, p, G) {
      const a = p.L === 1 ? 4 : 0, b = p.L === 2 ? 4 : 0, n = p.L === 1 ? -0.04 : p.L === 2 ? 0.04 : 0;
      for (const [x, X, h] of [[84, 90, a], [70, 70, b], [98, 106, b]]) beinchen(G, x, 104, X + (h ? 4 : -2), 117 - h, 4, LK);
      s.x.save(); s.x.translate(64, 112); s.x.rotate(n); s.x.translate(-64, -112);
      schere(s, G, 108, 101 - a * 0.6, 0.8, 0.5, LK);
      G(schlauch('98,86 104,78 108,72', [3.4, 3, 3]), LK, [], { d: 1.2, h: 0 }); G(ei(110, 68, 8.4, 9), '#fff8ea', [], {}); if (p.m) { if (p.zu) punkt(s, 112, 70, 2, 1, NACHT); else punkt(s, 113, 68, 1, 3, NACHT); } else if (p.zu) s.strich('106,69 111,72 116,70', 2.2, NACHT); else { s.oval(113.4, 68, 3.6, 6, 0, NACHT); s.oval(113.8, 71, 2.2, 2.2, 0, '#4a8ac0'); s.oval(112.6, 65.6, 1.3, 1.8, 0, '#fff'); }
      G(ei(27, 32, 10, 10), LS, [], { d: 2.6, h: 0.5 }); G(ei(37, 45, 22, 20, -0.5), LS, [[schlauch('54,34 40,30 24,40 18,54', [1.2, 1.2, 1.2, 1.2]), LL[1]]], { d: 4, h: 0.5 });
      const B = '70,30 48,34 30,48 22,68 26,90 42,105 66,110 90,107 104,95 109,77 107,56 92,38', dl = p.m ? 1.5 : 0.95, linien = (p.m ? [1, 4] : [0, 1, 2, 3, 4]).map(i => [schlauch(`${78 - i * 8.4},${24 + i * 2.6} ${64 - i * 6.4},${41 + i * 1.6} ${57 - i * 7.6},${64 + i * 1.2} ${58 - i * 8.4},${90 + i * 1} ${66 - i * 8.6},${114 - i * 1}`, [dl, dl, dl, dl]), LL[1]]);
      G(B, LS, [...linien, ['36,56 44,46 56,40 47,51 40,62', LS[2]], ['100,46 114,70 106,104 94,108 103,84', LS[2]]], { d: 6.4, h: 0.5 });
      if (!p.m) { note(s, 60, 48, 3.6, LL[0]); note(s, 42, 62, 3.6, LL[0]); note(s, 54, 78, 3.6, LL[0]); note(s, 38, 90, 3.6, LL[0]); }
      s.x.restore();
    },
  };

  // ===================================================================
  // NACHHORN: das Haus passt jetzt. Es ist ein Horn, einmal ums Herz gewunden
  // ===================================================================
  const NACHHORN = { g: 0.98, klein: 0.98, gr: 1,
    v(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, t = p.tut ? 1 : 0, n = p.L === 1 ? -0.03 : p.L === 2 ? 0.03 : 0;
      for (const [x, X, h] of [[86, 106, a], [76, 90, b], [66, 72, a]]) beinchen(G, x, 98, X + (h ? -4 : 2), 117 - h, 5, LK);
      s.x.save(); s.x.translate(64, 112); s.x.rotate(n); s.x.translate(-64, -112);
      horn(s, G, p, t);
      // Leib
      G('48,72 64,74 74,84 74,97 64,107 46,109 30,105 22,95 23,83 33,75', LK, [['26,96 46,101 72,95 70,110 46,114 24,108', LK[3]]], { d: 4.4, h: 0.5 });
      // Augen auf kurzen Stielen
      for (const [x, y, X, Y, r] of [[38, 78, 34, 66, 7], [56, 78, 57, 65, 7.6]]) { G(schlauch(`${x},${y} ${(x + X) / 2},${(y + Y) / 2} ${X},${Y}`, [3.6, 3.2, 3.2]), LK, [], { d: 1.2, h: 0 }); G(ei(X, Y, r, r * 1.06), '#fff8ea', [[rand(ei(X, Y, r, r * 1.06), -1.6, -2), 'rgba(80,40,90,0.24)']], {}); if (p.m) { if (p.zu) punkt(s, X - 1, Y + 2, 2, 1, NACHT); else punkt(s, X - 1.6, Y, 2, 2, NACHT); } else if (p.zu || t) s.strich([[X - r * 0.7, Y + 0.6], [X, Y + 3], [X + r * 0.7, Y + 0.6]], 2.2, NACHT); else { s.oval(X - 1.6, Y + 0.4, 4.2, 5.2, 0, NACHT); s.oval(X - 1.6, Y + 2.8, 3, 2, 0, '#4a8ac0'); s.oval(X - 1.6, Y, 3.4, 2.8, 0, NACHT); s.oval(X - 3, Y - 2, 1.5, 1.7, 0, '#fff'); } }
      s.oval(30, 90, 4, 2.6, 0, ROSA[0]); s.oval(65, 89, 4, 2.6, 0, ROSA[0]);
      // das Mundstück
      G(schlauch('20,108 30,102 39,95 45,91', [5, 4, 3, 3.6]), HG, [], { d: 1.4, h: 0 }); if (!p.m) s.oval(47, 90, 2.6, 3.4, 0.6, '#7c2a2a');
      schere(s, G, 24, 106 - a * 0.5, 1.02, -0.5, LK);
      // die andere Schere liegt am Ohr und wartet
      G(schlauch(t ? '72,92 84,92 92,86' : '72,90 82,84 80,72', [5, 5, 4.6]), LK, [], { d: 1.8, h: 0 }); if (t) schere(s, G, 94, 84, 1.05, 0.7, LK); else schere(s, G, 78, 74, 1.1, 0.06, LK);
      s.x.restore();
    },
    r(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, n = p.L === 1 ? -0.03 : p.L === 2 ? 0.03 : 0;
      for (const [x, X, h] of [[44, 26, a], [56, 42, b], [70, 64, a]]) beinchen(G, x, 98, X + (h ? 4 : -2), 117 - h, 5, LK);
      s.x.save(); s.x.translate(64, 112); s.x.rotate(n); s.x.translate(-64, -112);
      schere(s, G, 106, 104 - a * 0.5, 1, 0.5, LK);
      for (const [x, y, X, Y, r] of [[92, 80, 95, 66, 7]]) { G(schlauch(`${x},${y} ${(x + X) / 2},${(y + Y) / 2} ${X},${Y}`, [3.6, 3.2, 3.2]), LK, [], { d: 1.2, h: 0 }); G(ei(X, Y, r, r * 1.06), '#fff8ea', [], {}); if (p.m) { if (p.zu) punkt(s, X + 2, Y + 2, 2, 1, NACHT); else punkt(s, X + 3, Y, 1, 2, NACHT); } else if (p.zu) s.strich([[X - 3, Y + 0.6], [X + 2, Y + 3], [X + 6, Y + 0.6]], 2.2, NACHT); else { s.oval(X + 3, Y + 0.4, 3, 5, 0, NACHT); s.oval(X + 3.4, Y + 2.8, 1.9, 1.8, 0, '#4a8ac0'); s.oval(X + 2.2, Y - 2, 1.1, 1.6, 0, '#fff'); } }
      G('80,72 96,75 105,83 106,95 98,105 82,109 66,107 54,97 54,84 64,74', LK, [], { d: 4.4, h: 0.5 });
      spiegel(s, () => horn(s, G, p, 0, 1));
      s.x.restore();
    },
  };
  // Das Horn: vom Mundstück um den Rücken herum, oben öffnet sich der Trichter. Innen rosa wie jede gute Muschel
  const HG = ton(['#a8743a', '#e6bc70', '#f8e2a8', '#fffaea'], ['#8a4a6c', '#dc94ac', '#f8ccd4', '#fff4f4']);
  function horn(s, G, p, t, hinten) {
    G(ei(82, 77, 27, 26), LS, [], { d: 5, h: 0.56 }); s.strich(spirale(82, 78, 19, 2, 2.4, 1.9), p.m ? 2 : 3, LL[1]);      // innen die Schnecke
    if (hinten) G(ei(58, 23, 12, 22, -0.22), HG, [], { d: 0, h: 0 });
    // ein einziges Rohr: dünn am Mund, unter dem Leib hindurch, hinten hoch und oben auf. Fünf Ringe
    const R = '48,99 70,109 96,104 110,84 108,58 97,40 82,29 69,25', d = [6, 8.4, 11, 12.4, 13, 14, 16, hinten ? 18 : 20];
    G(schlauch(R, d), LS, [...[0.5, 0.58, 0.66, 0.74, 0.82].map(q => [schlauch(R, d.map(v => v + 3), q, q + 0.026), LL[1]]), [schlauch('40,96 70,103 94,99 103,82 102,60 92,45 80,37', [1, 2, 3, 3, 3, 3, 2]), LS[2]]].reverse(), { d: 4.4, h: 0 });
    if (!hinten) { const K = (a, b) => ei(63, 24, a, b, -0.22); G(K(14, 23.4), HG, [[K(11, 20), LS[2]], [ei(63.6, 24.4, 9.2, 17.6, -0.22), ROSA[1]], [ei(65, 25.4, 7, 14, -0.22), LI[2]], [ei(66.6, 26.4, 4.8, 10, -0.22), LI[1]]], { d: 2.2, h: 0 }); }
    if (t) for (const [x, r] of [[42, 12], [32, 18], [22, 24]]) { const P = []; for (let i = -4; i <= 4; i++) P.push([x + 6 - C(i / 4 * 0.9) * r * 0.5, 22 + S(i / 4 * 0.9) * r]); s.strich(P, 2.6, '#fff8ea'); }
  }

  // ===================================================================
  // BLUBBEL: eine Luftblase, die nicht nach oben will. Darum hält sie einen Stein fest
  // ===================================================================
  const BB = ton(['#6ab4d4', '#b4e4f0', '#def8fa', '#ffffff'], ['#c8749c', '#f6c8d8', '#fdeaee', '#ffffff']), BI = ton(['#f8c4dc', '#fdf0b4', '#b8f0d0'], ['#c8d4fc', '#c8f4ec', '#fcf4b8']), BS = ton(['#5a5668', '#8c8698', '#bcb6bc', '#e6e0da'], ['#6a4a2c', '#a87c4a', '#d8b07a', '#f6e0b4']), BA = ton(['#2f7a56', '#62b868', '#a8dc80'], ['#8c3a5c', '#d0648a', '#f09cb0']);
  const BLUBBEL = { g: 0.76, klein: 0.8,
    v(s, p, G) {
      const w = p.L === 1 ? 2.4 : p.L === 2 ? -2.4 : 0, t = p.tut ? 1 : 0, rx = 40 + w * 0.6, ry = 39 - w * 0.6, cx = 64, cy = 60;
      const B = ei(cx, cy, rx, ry), H = (x, y, a, b, w) => ei(x, y, a, b, w);
      G(B, BB, [[mal(B, 0.94, 0.94, cx, cy), BI[0]], [mal(B, 0.9, 0.9, cx - 1, cy - 1.4), BI[1]], [mal(B, 0.86, 0.86, cx - 1, cy - 1.4), BB[1]], [H(58, 52, 27, 24), BB[2]], [schlauch('31,62 32,48 41,35 53,29', [1.8, 3.4, 3.4, 1.8]), '#ffffff'], [H(31, 71, 2.4, 3), '#ffffff'], [schlauch('98,64 95,78 85,89', [1, 2, 1]), BI[2]]], { d: 0, h: 0, tinte: '#2f5a80' });
      // die kleine darin, schaut auch
      const x = t ? 74 : 81, y = t ? 36 : 41; s.gestalt([ei(x, y, 11.4, 11.2)], BB[1], { schatten: 0, tinte: '#5a9abc', flecken: [[ei(x - 1.6, y - 2, 8, 7.4), '#f2fdfd'], [rand(ei(x, y, 11.4, 11.2), -1.6, -2), BI[0]]] });
      if (p.m) { punkt(s, x - 5, y, 1, p.zu ? 1 : 2, NACHT); punkt(s, x + 3, y, 1, p.zu ? 1 : 2, NACHT); } else if (p.zu) { s.strich([[x - 6, y], [x - 3.6, y + 1.6], [x - 1.4, y]], 1.6, NACHT); s.strich([[x + 1.4, y], [x + 3.8, y + 1.6], [x + 6, y]], 1.6, NACHT); } else { for (const d of [-3.8, 3.6]) { s.oval(x + d + (t ? -0.8 : 0), y + 0.4, 2, 2.9, 0, NACHT); s.oval(x + d - 0.6 + (t ? -0.8 : 0), y - 0.8, 0.8, 0.9, 0, '#fff'); } }
      s.oval(39, 71, 4.6, 3, 0, ROSA[1]); s.oval(79, 71, 5, 3.2, 0, ROSA[1]);
      auge(s, p, 46, 62, 5.6, 8, '#3a8ac0', { bx: t ? 0.8 : 0 }); auge(s, p, 71, 62, 6, 8.4, '#3a8ac0', { bx: t ? 0.8 : 0 }); if (!p.m) { if (t) s.gestalt([ei(58, 74, 2.4, 2.8)], '#a84a6c', { schatten: 0 }); else s.strich('54,73 58,75.6 62.4,73', 2, '#3a5a80'); }
      stein(s, G, p, 62, 103, w);
      // Ärmchen aus Luft, fest um den Stein
      for (const [q, X, Y] of [['30,84 24,97 36,106', 38, 106], ['97,84 103,97 90,106', 88, 106]]) { G(schlauch(q, [6.4, 6, 6]), [BB[0], BB[1], BB[2]], [[ei(X - 2, Y - 2, 3.4, 2.4), '#ffffff']], { d: 2, h: 0, tinte: '#2f5a80' }); }
      if (!p.m) { blase(s, 16, 40 - w, 4); blase(s, 108, 24 + w, 3.4); blase(s, 115, 37 + w, 2); }
    },
    r(s, p, G) {
      const w = p.L === 1 ? 2.4 : p.L === 2 ? -2.4 : 0, rx = 40 + w * 0.6, ry = 39 - w * 0.6, cx = 64, cy = 60, B = ei(cx, cy, rx, ry); stein(s, G, p, 70, 103, w);
      G(schlauch('98,82 106,95 98,106', [6.4, 6, 6]), BB, [], { d: 2, h: 0, tinte: '#2f5a80' });
      G(B, BB, [[mal(B, 0.94, 0.94, cx, cy), BI[0]], [mal(B, 0.9, 0.9, cx - 1, cy - 1.4), BI[1]], [mal(B, 0.86, 0.86, cx - 1, cy - 1.4), BB[1]], [ei(58, 54, 27, 25), BB[2]], [schlauch('31,62 32,48 41,35 53,29', [1.8, 3.4, 3.4, 1.8]), '#ffffff'], [ei(31, 71, 2.4, 3), '#ffffff'], [schlauch('98,64 95,78 85,89', [1, 2, 1]), BI[2]]], { d: 0, h: 0, tinte: '#2f5a80' });
      const x = 50, y = 42; s.gestalt([ei(x, y, 11.4, 11.2)], BB[1], { schatten: 0, tinte: '#5a9abc', flecken: [[ei(x - 1.6, y - 2, 8, 7.4), '#f2fdfd'], [rand(ei(x, y, 11.4, 11.2), -1.6, -2), BI[0]]] });
      if (p.m) { punkt(s, x + 6, y, 1, p.zu ? 1 : 2, NACHT); blick(s, p, 97, 62, 1, 3, NACHT); } else { if (p.zu) { s.strich([[x + 3, y], [x + 5.4, y + 1.6], [x + 8, y]], 1.6, NACHT); s.strich('91,62 95,64.4 99,62', 2.2, NACHT); } else { s.oval(x + 6, y + 0.4, 1.7, 2.9, 0, NACHT); s.oval(x + 5.6, y - 0.8, 0.7, 0.9, 0, '#fff'); s.oval(95.6, 61, 3.4, 7.4, 0, NACHT); s.oval(96, 65, 2, 2.4, 0, '#3a8ac0'); s.oval(94.6, 57.8, 1.4, 2.1, 0, '#fff'); } } s.oval(93, 71, 3.4, 2.6, 0, ROSA[1]);
      G(schlauch('30,82 27,94 38,104', [6.4, 6, 6]), BB, [[ei(36, 102, 3.4, 2.4), '#ffffff']], { d: 2, h: 0, tinte: '#2f5a80' });
      if (!p.m) { blase(s, 112, 40 - w, 4); blase(s, 20, 24 + w, 3.4); }
    },
  };
  function stein(s, G, p, x, y, w) {                  // ein ordentlicher Kiesel, mit Tang verschnürt
    G(schieb(kurve('-26,2 -22,-9 -8,-14 10,-14 23,-8 27,3 22,12 4,15 -18,13', true), x, y), BS, [[ei(x - 8, y - 6, 9, 4, -0.2), BS[3]], [schieb(schlauch('-10,-16 -5,0 -8,17', [2.6, 2.6, 2.6]), x + 6, y), BA[1]], [schieb(schlauch('-10,-16 -5,0 -8,17', [0.8, 0.8, 0.8]), x + 5, y), BA[2]]], { d: 4, h: 0.5 });
    G(ei(x + 8, y - 15, 7, 3.6, -0.6 + w * 0.05), BA, [], { d: 1.4, h: 0 }); G(ei(x - 5, y - 15, 6, 3.2, 0.5 + w * 0.05), BA, [], { d: 1.4, h: 0 }); G(ei(x + 1, y - 13, 3, 3), BA, [], { d: 1, h: 0 });
  }

  // ===================================================================
  // GIRLANDRA: eine lange Staatsqualle, viele Lampen an einer Schnur, keine zwei gleich
  // ===================================================================
  const GK = ton(['#4a2f86', '#7c5cc8', '#ac94ea', '#e0d4ff'], ['#1f5a5a', '#2f9a88', '#74d0ac', '#d8fae0']), GS = ton(['#7a2a72', '#c84c9c', '#f490c0'], ['#8c4a1c', '#dc8a34', '#fcc878']);
  const LAMPEN = [['#e8803a', '#fcc45c', '#fff4c0'], ['#2a9a7c', '#6ce0a8', '#e4ffe0'], ['#d04a7c', '#fb8cac', '#ffe4ea'], ['#3a7cd0', '#7cc4fc', '#e8faff'], ['#a8a02c', '#e8e85c', '#ffffd4'], ['#c83c3c', '#fc7c64', '#ffdccc'], ['#7a4cc4', '#b88cfc', '#f0e4ff'], ['#b8b0c0', '#f4f0f0', '#ffffff'], ['#2c8ca4', '#64e0e4', '#e0ffff']];
  // zehn Formen: rund, Tropfen, Laterne, Stern, Tulpe, Zapfen, Herz, Mond, Glocke
  const lampe = (s, G, p, i, x, y, m, w) => {
    const F = LAMPEN[(i + (p.tut ? 4 : 0)) % 9], K = s.x; K.save(); K.translate(x, y); K.rotate(w || 0); K.scale(m, m); s.strich([[0, -9], [0, -4]], 2, GS[0]);
    const f = [ei(0, 3, 7.6, 7.6), '0,-6! 4,1 7,7 4,13 0,14.6 -4,13 -7,7 -4,1', '-4,-5 4,-5 8,-1 8.4,8 5,12 -5,12 -8.4,8 -8,-1', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => pol(0, 4, -1.571 + k * 0.6283, k % 2 ? 5 : 10.4)), '0,-6 6,-3 7.4,5 9,12! 4,9 0,13! -4,9 -9,12! -7.4,5 -6,-3', '0,-6 6,-2 6.4,5 3.4,12 0,16 -3.4,12 -6.4,5 -6,-2', '0,-1! 4,-6 9,-4 9,3 4,9 0,14! -4,9 -9,3 -9,-4 -4,-6', '4,-6! -4,-4 -8,3 -5,11 4,13! -1,8 -1.6,2', '0,-7 6,-3 7,6 10,11 0,13 -10,11 -7,6 -6,-3'][i % 9];
    G(f, F, [[ei(0, 5, 4.4, 4.6), F[2]]], { d: 1.6, h: 0 }); if (!p.m && i % 9 === 2) { s.strich('-7,0 0,1 7,0', 1.4, F[0]); s.strich('-7,7 0,8.4 7,7', 1.4, F[0]); } G([[-3, -7], [3, -7], [3, -4], [-3, -4]], GS[0], [], {}); K.restore();
  };
  const schnur = (s, G, t, d) => G(schlauch(t, d), GS, [[schieb(schlauch(t, d.map(q => q * 0.4)), -0.6, -1), GS[2]]], { d: 1.4, h: 0 });
  const GIRLANDRA = { g: 1, klein: 1, gr: 1,
    v(s, p, G) { girlande(s, G, p, 0); },
    r(s, p, G) { spiegel(s, () => girlande(s, G, p, 1)); },
  };
  function girlande(s, G, p, hinten) {
    const a = p.L === 1 ? 3 : p.L === 2 ? -3 : 0, b = p.L === 3 ? 2 : 0, T = `52,40 ${74},${54 + a} ${98},${46 - a} ${110},${24 + b} ${117},${42 + b} ${108},${70 + a} ${84},${88 - a} ${54},${82 + a} ${26},${92 - a} ${20},${106} ${36},${113}`, K = kurve(T, false), an = (q) => K[Math.round(q * (K.length - 1))];
    schnur(s, G, T, [5, 4, 3.6, 3.4, 3.4, 3.4, 3.2, 3, 2.8, 2.4, 1.6]);
    const L = [[0.075, 0, 1.1], [0.16, 1, 1.06], [0.225, 2, 1], [0.42, 3, 0.94], [0.505, 4, 1], [0.578, 5, 1], [0.65, 6, 0.98], [0.72, 7, 0.98], [0.79, 8, 0.92]]; for (const [q, i, m] of p.m ? L.filter((e, i) => i !== 3 && i !== 7) : L) { const [x, y] = an(q); lampe(s, G, p, i, x, y + 11 * m, m * (p.m ? 1.06 : 1), S(i * 2 + a) * 0.1); }
    // Kopf: eine Glocke mit Gesicht und Krempe
    G(schlauch(`26,54 ${22 + a},66 27,76`, [2.6, 2.4, 1.6]), GS, [], { d: 1, h: 0 }); G(schlauch(`38,56 ${38 + a},68 43,75`, [2.6, 2.4, 1.6]), GS, [], { d: 1, h: 0 });
    G('32,8 46,10 57,20 61,35 62,48 56,56 49,53 42,59 34,55 26,60 19,54 11,57 5,49 6,35 10,20 19,11', GK, [['2,46 14,51 32,53 50,50 64,43 64,62 4,62', GK[2]], ['16,20 24,13 33,12 25,18 19,27', GK[3]]], { d: 4.4, h: 0.54 });
    if (hinten) { for (const [x, y] of [[26, 28], [42, 26], [34, 40], [18, 40], [50, 40]]) s.oval(x, y, 2.6, 3.2, 0, GK[3]); if (p.m) punkt(s, 9, 40, 1, 3, NACHT); else if (p.zu) s.strich('6,41 9,43 13,41', 2.2, NACHT); else { s.oval(10, 39, 2.8, 5.4, 0, NACHT); s.oval(10.6, 36.8, 1.1, 1.6, 0, '#fff'); } }
    else { auge(s, p, 22, 36, 5, 7, '#f06cac', { lid: p.tut ? 0 : 0.14, haut: GK[1] }); auge(s, p, 43, 36, 5.4, 7.2, '#f06cac', { lid: p.tut ? 0 : 0.14, haut: GK[1] }); s.oval(14.6, 44.6, 3.4, 2.4, 0, ROSA[0]); s.oval(51.6, 44.4, 3.8, 2.4, 0, ROSA[0]); if (!p.m) { s.strich('29,44.6 32.6,47.4 36.4,44.6', 2, '#35206a'); s.strich('16,28 20,26 24,27.4', 1.8, GK[0]); s.strich('40,27.4 45,25.6 49,28', 1.8, GK[0]); } }
  }

  // ---------- Malen ----------
  const NEU = { Kräusel: KRAEUSEL, Fransolin: FRANSOLIN, Prustel: PRUSTEL, Plustrich: PLUSTRICH, Lauschel: LAUSCHEL, Nachhorn: NACHHORN, Blubbel: BLUBBEL, Girlandra: GIRLANDRA };
  // Blubbel ist durchsichtig: seine beiden Luftfarben lassen durch, was dahinter ist
  const glas = (b, x) => { const I = x.getImageData(0, 0, b.width, b.height), d = I.data, F = [BB, GLANZ.find(q => q[0] === BB)[1]].flatMap(q => [[q[1], 176], [q[2], 206]]).map(([f, a]) => [parseInt(f.slice(1), 16), a]); for (let i = 0; i < d.length; i += 4) for (const [f, a] of F) if (d[i + 3] && Math.abs(d[i] - (f >> 16)) + Math.abs(d[i + 1] - (f >> 8 & 255)) + Math.abs(d[i + 2] - (f & 255)) < 12) { d[i + 3] = a; break; } x.putImageData(I, 0, 0); };
  // L: 0 ruht, 1 bis 3 wie oben, 4 seine Eigenart
  const malMeer = (c, o, L) => {
    const Z = NEU[c.name]; if (!Z) return null; const n = o.mini ? 48 : o.gross ? 192 : 128, hinten = o.view === 'back', g = o.mini ? Z.klein : hinten && o.gross ? Z.gr || Math.min(1, Z.g * 1.12) : Z.g, s = new Stift(n * 6, g); s.nach = [];
    s.lw = 128 / n * (o.mini ? 0.72 : 0.95) / s.g; const alt = o.shiny ? GLANZ.map(([f, neu]) => { const a = f.slice(); neu.forEach((t, i) => { f[i] = t; }); return a; }) : null;
    try { (hinten ? Z.r : Z.v)(s, { zu: !!o.zu, m: !!o.mini, geh: L > 0 && L < 4, L: L > 3 ? 0 : L || 0, tut: L === 4 || !!o.tut }, koerper(s)); } finally { if (alt) GLANZ.forEach(([f], k) => alt[k].forEach((t, i) => { f[i] = t; })); }
    const b = s.pixeln(6), x = b.getContext('2d'); if (c.name === 'Blubbel') glas(b, x);
    for (const q of s.nach) { x.fillStyle = q[4]; x.fillRect(q[0], q[1], q[2], q[3]); } return b;
  };
  { const alt = wesenCanvas; wesenCanvas = function (c, o) { return malMeer(c, o || {}) || alt(c, o); }; }

  // ---------- Gang ----------
  if (typeof fundorte !== 'undefined') {              // die Vorschau in tools/ lädt nur die Bilder
  // Fünf Bilder nebeneinander: ruht, erster Schlag, zweiter Schlag, dazwischen, seine Eigenart. gangBild und maleGang kommen aus 06d_begleiter.js
  const GANG_M = {}, IST = (nr) => !!WESEN[nr].meer;
  { const alt = gangBild; gangBild = function (nr, sicht, glanz, zu) {
    if (!IST(nr)) return alt(nr, sicht, glanz, zu); const key = nr + sicht + (glanz ? 'g' : '') + (zu ? 'z' : ''); if (GANG_M[key]) return GANG_M[key];
    const c = leinwand(48 * 5, 48), g = c.getContext('2d'); let r = null; for (let n = 0; n < 5; n++) { const b = n ? malMeer(WESEN[nr], { view: sicht === 'r' ? 'back' : 'front', shiny: glanz, mini: true, zu }, n) : wesenBild(nr, sicht, glanz, true, zu); if (!n) r = bildRand(b); g.drawImage(b, n * 48, 0); }
    return GANG_M[key] = { b: c, w: 48, h: 48, r: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } };
  }; }
  // Wie jeder sich bewegt. takt: Weg je Bild. ruhe: Bilder je Schlag im Stehen, 0 hält still. schwebt: auch über Land. hoch: wie weit es über dem Grund schwimmt
  const ART = {
    Kräusel: { folge: [1, 0, 2, 0], takt: 5, ruhe: 0, hoch: 4 }, Fransolin: { folge: [0, 1, 2, 3], takt: 7, ruhe: 22, schwebt: 1, hoch: 4 }, Prustel: { folge: [1, 0, 2, 0], takt: 4, ruhe: 26, schwebt: 1, hoch: 6 }, Plustrich: { folge: [1, 0, 2, 0], takt: 7, ruhe: 40, schwebt: 1, hoch: 5 },
    Lauschel: { folge: [1, 0, 2, 0], takt: 4, ruhe: 0, hoch: 2 }, Nachhorn: { folge: [1, 0, 2, 0], takt: 5, ruhe: 0, hoch: 2 }, Blubbel: { folge: [1, 0, 2, 0], takt: 6, ruhe: 20, schwebt: 1, hoch: 5 }, Girlandra: { folge: [0, 1, 3, 2], takt: 6, ruhe: 24, schwebt: 1, hoch: 5 },
  };
  // o wie in 06d_begleiter.js, dazu o.tut: true zeigt die Eigenart sofort, false nie. Ohne Angabe kommt sie im Stehen alle paar Sekunden von selbst
  { const alt = maleGang; maleGang = function (X, mx, fy, o) {
    if (!IST(o.nr) || (o.ruhe > 1500 && !o.geht)) return alt(X, mx, fy, o);
    const wer = WESEN[o.nr].name, A = ART[wer], u = bildNr + o.nr * 97, frei = A.schwebt || gangart(o.nr) === 'schweb', P = o.weg || 0, tut = !o.geht && !o.froh && o.dir !== 1 && (o.tut || (o.tut !== false && u % 480 > 396)), G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, u % 210 < 7);
    const n = tut ? 4 : o.geht ? A.folge[Math.floor(P / A.takt) & 3] : A.ruhe ? A.folge[Math.floor(u / A.ruhe) & 3] : 0; let hoch = (o.froh ? Math.abs(S(bildNr / 6)) * 6 : 0) + (frei ? A.hoch + S(u / 17) * 1.8 : 0), sx = 1, sy = 1, dreh = 0; const vor = o.dir === 3 ? 1 : o.dir === 2 ? -1 : 0;
    if (wer === 'Kräusel') { if (tut) { sx = 1.06; sy = 0.92; } else if (o.geht) { const q = Math.abs(S(P / 16 * Math.PI)); hoch += q * (frei ? 2.5 : 6); sy = 0.92 + q * 0.13; sx = 1.09 - q * 0.12; dreh = S(P / 16 * Math.PI) * 0.07; } else sy = 1 + S(u / 22) * 0.025; }      // hüpft und kippelt
    else if (wer === 'Fransolin') { dreh = S((o.geht ? P / 14 : u / 40)) * 0.07 + vor * (o.geht ? 0.05 : 0); if (o.geht) hoch += Math.abs(S(P / 14)) * 3; }                                    // tanzt, immer
    else if (wer === 'Prustel') { if (tut) { const q = Math.abs(S(u / 3.2)); sx = 1.05 + q * 0.05; sy = 1.02 + (1 - q) * 0.05; hoch += q; } else if (o.geht) dreh = S(P / 5) * 0.08; }                // zappelt. Und dann muss es doch lachen
    else if (wer === 'Plustrich') { if (tut) sx = sy = 1.09; else if (o.geht) dreh = S(P / 13) * 0.04; }                                                                                              // schaukelt wie ein Ballon mit Rang
    else if (wer === 'Lauschel') { if (o.geht && !n) hoch += 1; dreh = o.geht ? S(P / 8) * 0.05 : 0; }
    else if (wer === 'Nachhorn') { if (o.geht && !n) hoch += 1; if (tut) sy = 1 + Math.abs(S(u / 9)) * 0.03; }
    else if (wer === 'Blubbel') { const q = S((o.geht ? P / 9 : u / 26)); sx = 1 + q * 0.04; sy = 1 - q * 0.04; if (o.geht) dreh = vor * 0.08; }                                                       // wabbelt
    else if (o.geht) dreh = vor * 0.04 + S(P / 12) * 0.03;
    X.save(); X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); const k = 1 - Math.min(0.45, hoch / 22); X.ellipse(mx, fy, Math.min(17, (G.r.x1 - G.r.x0) * 0.42) * k, 4.4 * k, 0, 0, 7); X.fill();
    X.translate(mx, fy - Math.round(hoch)); if (dreh) X.rotate(dreh); X.scale(o.dir === 3 ? -sx : sx, sy); X.drawImage(G.b, n * G.w, 0, G.w, G.h, -(G.r.x0 + G.r.x1 + 1) / 2, -(G.r.y1 + 1), G.w, G.h); X.restore();
  }; }
  // Girlandra steht in keiner Artenliste, sie wartet
  { const alt = fundorte; fundorte = function (name) { const L = alt(name); if (name === 'Girlandra' && !L.length && KARTEN.ub_grund) L.push(KARTEN.ub_grund.titel + ', wartet dort'); return L; }; }
  }
}
