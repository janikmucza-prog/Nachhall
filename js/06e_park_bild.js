'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Bilder der neun Arten aus js/04c_parkarten.js, von Hand gezeichnet
// Gleicher Zeichenstift wie die Starter (02b_formen.js) und die Vorstufen (06e_kueken_bild.js). Je Wesen v (von vorn, Blick nach links) und r (von hinten, Blick nach rechts).
// p: { zu Augen geschlossen, m kleines Bild, geh unterwegs, L Schritt: 0 steht, 1 linker Fuß, 2 rechter Fuß, 3 in der Luft, tut: seine Eigenart (im Stehen, alle paar Sekunden) }
// Blatt 128 mal 128, Boden bei 118. g ist die Größe im großen Bild, klein die im kleinen (48 Punkte), gr die im Kampf von hinten, falls Z.g * 1.12 zu hoch wird.
// ===================================================================
{
  // ---------- Hilfen ----------
  const T2 = Math.PI * 2, C = Math.cos, S = Math.sin, NACHT = '#221e30', ROSA = ['#e8748a', '#f2b4b4'];
  const schieb = (P, dx, dy) => P.map(q => [q[0] + dx, q[1] + dy]), mal = (P, f, h, cx, cy) => P.map(q => [cx + (q[0] - cx) * f, cy + (q[1] - cy) * h]);
  const ei = (cx, cy, a, b, w) => { const P = []; for (let i = 0; i < 40; i++) { const q = i / 40 * T2, x = C(q) * a, y = S(q) * b; P.push([cx + x * C(w || 0) - y * S(w || 0), cy + x * S(w || 0) + y * C(w || 0)]); } return P; };
  // Schlauch mit wechselnder Dicke entlang einer Kurve, an beiden Enden rund. von, bis: nur ein Stück davon, dann gerade abgeschnitten
  const schlauch = (t, dick, von, bis) => {
    const K = kurve(t, false), n = K.length, A = Math.round((von || 0) * (n - 1)), E = Math.round((bis === undefined ? 1 : bis) * (n - 1)), L = [], R = [], d = (q) => { const i = q * (dick.length - 1), a = Math.floor(i), b = Math.min(dick.length - 1, a + 1); return dick[a] + (dick[b] - dick[a]) * (i - a); };
    for (let i = A; i <= E; i++) { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = d(i / (n - 1)), u = -(b[1] - a[1]) / l, v = (b[0] - a[0]) / l; L.push([K[i][0] + u * r, K[i][1] + v * r]); R.push([K[i][0] - u * r, K[i][1] - v * r]); }
    const kappe = (c, p, r) => { const w = Math.atan2(p[1] - c[1], p[0] - c[0]), o = []; for (let i = 1; i < 9; i++) o.push([c[0] + C(w - i / 9 * Math.PI) * r, c[1] + S(w - i / 9 * Math.PI) * r]); return o; };
    return L.concat(E === n - 1 ? kappe(K[E], L[L.length - 1], d(1)) : [], R.reverse(), A === 0 ? kappe(K[0], R[R.length - 1], d(0)) : []);
  };
  // Oval mit weichen Buckeln: Moos, Fell, Schnee, Rauch
  const wolke = (cx, cy, rx, ry, n, tief, dreh) => { const P = []; for (let i = 0; i < 180; i++) { const a = i / 180 * T2, r = 1 - tief + tief * Math.pow(Math.abs(S(a * n / 2 + (dreh || 0))), 0.7); P.push([cx + C(a) * rx * r, cy + S(a) * ry * r]); } return P; };
  // Der Rand einer Form auf der Schattenseite: die Form ohne ihr verschobenes Abbild
  const rand = (P, dx, dy) => { const Q = schieb(P, dx, dy); return [...P, P[0], Q[0], ...Q.slice().reverse(), P[0]]; };
  // Eine Form mit Licht von links oben: Grundton F[1], heller Fleck F[2], Schatten unten rechts. fl: Zeichnung dazwischen. o: { d: Breite des Schattens, h: Größe des Lichts, ohne: kein Umriss, tinte: Farbe des Umrisses }
  const koerper = (s) => (f, F, fl, o) => {
    o = o || {}; const P = kurve(f, true); if (typeof F === 'string') return s.gestalt([P], F, { schatten: 0, flecken: fl || [], ohne: o.ohne, tinte: o.tinte });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const b = Math.min(x1 - x0, y1 - y0), d = o.d === undefined ? Math.min(6, b * 0.16) : o.d, h = o.h === undefined ? 0.6 : o.h;
    s.gestalt([P], F[1], { schatten: 0, ohne: o.ohne, tinte: o.tinte, flecken: [...(h ? [[mal(P, h, h, x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.24), F[2]]] : []), ...(fl || []), ...(d ? [[rand(P, -d * 0.72, -d), 'rgba(48,18,78,0.30)']] : [])] });
  };
  // Im kleinen Bild ist ein Bildpunkt so breit wie ein halbes Auge. Darum werden Augen und Nase dort erst am Ende gesetzt, genau auf die Punkte
  const punkt = (s, x, y, b, h, farbe) => { const m = s.x.getTransform(), q = s.c.width / 48, X = (m.a * x + m.c * y + m.e) / q, Y = (m.b * x + m.d * y + m.f) / q; s.nach.push([Math.round(X - b / 2), Math.round(Y - h / 2), b, h, farbe]); };
  const blick = (s, p, x, y, b, h, dunkel) => { if (p.zu) return punkt(s, x, y + 3, b, 1, dunkel); punkt(s, x, y, b, h, dunkel); const n = s.nach[s.nach.length - 1]; s.nach.push([n[0], n[1], 1, 1, '#ffffff']); };
  // Rundes Auge mit farbigem Bogen unten und Glanzlicht. o: { lid 0 bis 1 von oben zu, bx, by Blickrichtung, weiss Augapfel, kb, kh Größe im kleinen Bild }
  const auge = (s, p, x, y, a, b, iris, o) => {
    o = o || {}; if (p.m) return blick(s, p, x, y, o.kb || 2, o.kh || 3, NACHT);
    if (p.zu) return void s.strich([[x - a, y + b * 0.1], [x - a * 0.5, y + b * 0.45], [x, y + b * 0.55], [x + a * 0.5, y + b * 0.45], [x + a, y + b * 0.1]], 2.2, NACHT);
    const bx = o.bx || 0, by = o.by || 0; if (o.weiss) s.gestalt([ei(x, y, a, b)], '#fffdf4', { schatten: 0 }); else s.oval(x, y, a, b, 0, NACHT);
    if (o.weiss) { s.oval(x + bx, y + by, a * 0.62, b * 0.62, 0, iris); s.oval(x + bx, y + by, a * 0.38, b * 0.4, 0, NACHT); s.oval(x + bx - a * 0.24, y + by - b * 0.28, a * 0.24, b * 0.22, 0, '#ffffff'); }
    else { s.oval(x + bx, y + by + b * 0.42, a * 0.72, b * 0.42, 0, iris); s.oval(x + bx, y + by - b * 0.05, a * 0.8, b * 0.5, 0, NACHT); s.oval(x + bx - a * 0.28, y + by - b * 0.4, a * 0.36, b * 0.3, 0, '#ffffff'); s.oval(x + bx + a * 0.36, y + by + b * 0.3, a * 0.16, b * 0.14, 0, '#ffffff'); }
    if (o.lid) { const l = b * 2 * o.lid; s.x.save(); s.x.beginPath(); s.x.rect(x - a - 2, y - b - 2, a * 2 + 4, l + 2); s.x.clip(); s.oval(x, y, a + 0.6, b + 0.6, 0, o.haut); s.x.restore(); const w = a * Math.sqrt(Math.max(0, 1 - Math.pow(1 - 2 * o.lid, 2))); s.strich([[x - w - 1.4, y - b + l + 0.6], [x, y - b + l - 0.4], [x + w + 1.4, y - b + l + 0.6]], 2.2, NACHT); }
  };

  // ---------- Farben: [Schatten, Grund, Licht, Glanzlicht], dahinter die für das glänzende Wesen ----------
  const GLANZ = [], ton = (a, b) => { GLANZ.push([a, b]); return a; };

  // ===================================================================
  // PFIFFEL: ein schlanker Marder, dessen Schwanz ein Bambusrohr ist. Hinten pfeift es, vorn erschrickt er
  // ===================================================================
  const PF = ton(['#8a3f28', '#c56a3a', '#e6945a', '#f8c48c'], ['#3a4260', '#66718e', '#98a6b8', '#d2dce2']), PB = ton(['#e0bd92', '#f6e2be', '#fff6e2'], ['#b8b4cc', '#e2e0ee', '#ffffff']), PS = ton(['#43262c', '#6a3d3a', '#8c5a4a'], ['#1c2036', '#30385a', '#4c5880']), BA = ton(['#4f7f34', '#86b448', '#bcd872', '#ecf6b0'], ['#9a6420', '#d29a34', '#f0ca66', '#fff0b4']), BL = ton(['#2f7a4a', '#58ab5c'], ['#a84a24', '#dc7a38']);
  const bambus = (s, G, p, x, y, w, len, loch) => {   // das Rohr: Fuß bei x, y, w Neigung, drei Glieder, drei Löcher, oben offen
    const K = s.x; K.save(); K.translate(x, y); K.rotate(w); const g = len / 3;
    for (let i = 0; i < 3; i++) { const o = -i * g, d = 8.4 - i * 0.5; G([[-d, o], [-d + 1, o - g * 0.25], [-d + 1.3, o - g * 0.7], [-d, o - g], [d, o - g], [d - 1.3, o - g * 0.7], [d - 1, o - g * 0.25], [d, o]], BA, [[[[-d + 2, o], [-d + 2.6, o - g], [-d + 6, o - g], [-d + 5.6, o]], BA[2]], [[[-9, o - g], [9, o - g], [9, o - g + 3], [-9, o - g + 3]], BA[3]]], { d: 3.4, h: 0 }); }
    s.gestalt([ei(0, -len, 7.6, 3.6)], BA[2], { schatten: 0 }); s.oval(0, -len - 0.2, 5.2, 2.1, 0, '#2c3a20');
    for (let i = 0; i < 3; i++) { s.oval((loch || 0) + 0.6, -g * (0.5 + i * 0.94) - 1, 2.9, 3.5, 0, '#2c3a20'); s.oval((loch || 0) + 1.4, -g * (0.5 + i * 0.94) + 0.8, 1.5, 1.2, 0, BA[0]); }
    G('7,-22 14,-31 25,-33! 21,-23 11,-18', BL[1], [['8,-20 16,-25 25,-33 22,-20 10,-16', BL[0]]]); K.restore();
  };
  const pfote = (G, x, y, hoch, d, F, W, o) => { const P = `${x - W - 1},${y} ${x + W + 1},${y} ${x + W + d * 0.7},${106 - hoch} ${x + W + 1 + d},${118 - hoch} ${x - W - 3 + d},${118.4 - hoch} ${x - W - 2.4 + d},${113 - hoch} ${x - W + d * 0.7},${104 - hoch}`; G(P, F, [[`${x - 20 + d},${105 - hoch} ${x + 20 + d},${104 - hoch} ${x + 20 + d},124 ${x - 20 + d},124`, o ? PS[0] : PS[1]]], { d: 3, h: 0 }); };
  const PFIFFEL = { g: 0.74, klein: 0.73,
    v(s, p, G) {
      const a = p.L === 1 ? 6 : 0, b = p.L === 2 ? 6 : 0, w = p.tut ? 0.34 : p.L ? 0.36 : 0.26, buckel = p.L === 1 ? -5 : p.L === 2 ? 4 : 0;
      bambus(s, G, p, 108, 90, w, 62, -1.4);
      pfote(G, 47, 92, b, p.L ? -b : 0, PF[0], 3.6, 1); pfote(G, 106, 92, a, p.L ? 5 - a : 0, PF[0], 4.2, 1);
      // der lange Leib, ein einziger Bogen
      G(`21,62 35,60 43,69 50,78 61,${80 + buckel} 74,${70 + buckel} 90,${67 + buckel} 106,74 115,88 113,101 103,107 88,${104 + buckel * 0.4} 72,${101 + buckel} 56,104 40,104 29,95 23,78`, PF, [['20,58 33,64 38,80 42,94 40,108 24,104 16,76', PB[1]], [`38,104 56,99 72,${95 + buckel} 90,${99 + buckel * 0.4} 104,104 60,114`, PB[0]], [`52,82 68,${77 + buckel} 84,${72 + buckel} 98,74 84,${78 + buckel} 66,${84 + buckel}`, PF[2]]], { h: 0, d: 5 });
      pfote(G, 33, 94, a, -a, PF, 4); pfote(G, 97, 92, b, p.L ? 4 - b : 0, PF, 5.4);
      // Kopf: schmal, spitze Schnauze, runde Ohren, die nach hinten horchen
      const k = p.tut ? 3 : 0; s.x.save(); s.x.translate(k - 4, p.tut ? 9 : 12);
      G(ei(24, 22, 7, 8.4, -0.45), PF, [[ei(24.6, 23.6, 4, 5, -0.45), ROSA[1]]], { d: 2 }); G(ei(54, 21, 7.6, 9, 0.6), PF, [[ei(54, 22.8, 4.6, 5.6, 0.6), ROSA[1]]], { d: 2 });
      G('39,20 51,23 60,33 60,43 54,51 45,58 35,63 27,60 20,52 15,43 17,31 25,23', PF, [['14,42 24,43 30,49 38,49 46,44 62,42 58,56 42,68 26,68 16,56', PB[1]], ['34,20 44,20 42,29 38.6,36! 35,29', PF[0]], ['36,60 52,52 62,44 58,62 40,70', PB[0]]]);
      auge(s, p, 27.4, 40, 5.4, 7.4, '#5a8a3c', { bx: p.tut ? 1.4 : 0.6 }); auge(s, p, 47.6, 39.4, 6, 7.8, '#5a8a3c', { bx: p.tut ? 1.4 : 0.6 });
      if (p.m) { punkt(s, 34, 53, 2, 1, PS[0]); } else { s.gestalt('29.6,50 37,49.8 33.4,54.4!', PS[0], { schatten: 0 }); if (p.tut || !p.zu) s.gestalt([ei(33.6, 58, 2.1, p.tut ? 2.8 : 1.8)], '#a8404e', { schatten: 0 }); s.strich('22,29.6 26,27.8 30,29', 1.7, PF[0]); s.strich('44.6,27.6 49,26.4 53,28.4', 1.7, PF[0]); }
      s.x.restore();
      if (p.tut) { s.strich('117,22 122,14 119,5', 2, '#f6fbe4'); s.strich('124,30 127,26', 2, '#f6fbe4'); }
    },
    r(s, p, G) {
      const a = p.L === 1 ? 6 : 0, b = p.L === 2 ? 6 : 0, w = p.L ? -0.33 : -0.2, buckel = p.L === 1 ? -5 : p.L === 2 ? 4 : 0;
      pfote(G, 98, 92, a, a, PF[0], 3.6, 1); pfote(G, 46, 92, b, b, PF[0], 4.2, 1);
      s.x.save(); s.x.translate(-2, 9);
      // Kopf, dreht sich nach dem Rohr um
      G(ei(84, 25, 7.6, 9, -0.6), PF, [[ei(85, 26.8, 4.4, 5.4, -0.6), ROSA[1]]], { d: 2 }); G(ei(113, 28, 7, 8.4, 0.45), PF, [], { d: 2 });
      G('98,23 110,28 118,39 118,50 110,58 98,61 86,62 77,65 70,60 72,53 78,46 78,34 86,26', PF, [['64,54 80,46 88,51 97,56 99,63 90,70 66,72', PB[1]], ['94,22 106,25 104,34 100,43! 96,34', PF[0]]]);
      auge(s, p, 86.6, 43.6, 5.2, 7.4, '#5a8a3c', { bx: -1 }); if (p.m) punkt(s, 73, 57, 2, 1, PS[0]); else { s.gestalt('69.6,55.4 76,55 73,60!', PS[0], { schatten: 0 }); s.strich('81,31.4 85.6,30 90,31.6', 1.7, PF[0]); }
      s.x.restore();
      G(`107,64 94,62 86,71 79,79 68,${81 + buckel} 54,${72 + buckel} 38,${69 + buckel} 22,76 13,90 15,102 26,108 42,${105 + buckel * 0.4} 58,${102 + buckel} 74,105 90,104 101,94 107,78`, PF, [['106,64 98,82 90,104 108,102 114,70', PB[0]], [`26,78 40,74 54,${77 + buckel} 68,${87 + buckel} 80,85 92,68 88,84 74,94 56,${88 + buckel} 38,84`, PF[2]]], { h: 0, d: 5 });
      pfote(G, 90, 94, b, b, PF, 4); pfote(G, 30, 92, a, a, PF, 5.6);
      bambus(s, G, p, 20, 92, w, 66, 1.2);
    },
  };

  // ===================================================================
  // RÄKEL: treibt auf dem Rücken, zugedeckt mit einem Seerosenblatt
  // ===================================================================
  const DK = ton(['#64506e', '#947a98', '#bca6ba', '#e6d6de'], ['#8c6230', '#c4984e', '#e8c884', '#fcf0ca']), DB = ton(['#cdb9b6', '#efe2d8', '#fffaf2'], ['#d8c49a', '#f8ecd0', '#fffdf2']), DL = ton(['#2c6b48', '#4a9c58', '#7ec468', '#bce490'], ['#6c2858', '#a24478', '#d0789e', '#f2b4c8']), DW = ton(['#2d7f9c', '#56b2c6', '#a2dfe2', '#effcfa'], ['#3a5fa8', '#6a94d2', '#aecbee', '#f4faff']), DR = ton(['#d4688e', '#f4a4b8', '#fde4e4', '#f6c94e'], ['#d8a43c', '#f8dc80', '#fffbe0', '#e8703c']);
  const wasser = (s, G, p, x, y, a, b) => { G(wolke(x, y, a, b, 9, 0.06, p.L), DW, [[ei(x - 4, y - 1, a * 0.86, b * 0.62), DW[2]], [ei(x, y + 1, a * 0.7, b * 0.42), DW[1]]], { d: 0, h: 0 }); };
  // das Blatt als Decke: flach, runder Rand, eine Kerbe, die Adern laufen zur Kerbe hin zusammen
  const decke = (s, G, cx, cy, m, w) => {
    const R = (q, f) => [cx + C(q) * 38 * m * f, cy + S(q) * 21.5 * f + Math.abs(C(q)) * 3.4 * f - 2], L = [], k = 0.17; for (let i = 0; i <= 60; i++) { const q = w + k + i / 60 * (T2 - 2 * k); L.push(R(q, 1 + 0.018 * S(q * 9))); } const mitte = [cx + C(w) * 7 * m, cy + S(w) * 4 - 3];
    G([...L, mitte], DL, [...[0.75, 1.5, 2.25, 3.14, 4, 4.8, 5.5].map(q => [schlauch([mitte, R(w + q, 0.5), R(w + q, 0.94)], [1.3, 1, 0.6]), DL[0]]), [rand(L, 1.6, 2.6), DL[3]]], { d: 3.6, h: 0.56 });
  };
  const seerose = (s, G, x, y, m) => { for (const [a, b, w] of [[-9, 4, -1.1], [9, 4, 1.1], [-5.4, -1, -0.5], [5.4, -1, 0.5], [0, 0.6, 0]]) G(ei(x + a * m, y + b * m, 4.2 * m, 8.6 * m, w), w ? DR[1] : DR[2], [], { d: 1.8, h: 0 }); s.oval(x, y + 7 * m, 3.8 * m, 2.8 * m, 0, DR[3]); };
  const RAEKEL = { g: 0.76, klein: 0.8,
    v(s, p, G) {
      const q = p.L === 1 ? -4 : p.L === 2 ? 4 : 0, x = p.tut ? 13 : 0, hub = p.L === 3 ? -2 : 0;
      wasser(s, G, p, 65, 103, 60, 15); s.x.save(); s.x.translate(0, hub);
      // die breite Schwanzflosse schaut unten aus der Decke
      G(`94,90 106,${84 - q} 112,${70 - q} 118,${61 - q} 126,${66 - q} 126,${80 - q} 121,${95 - q} 108,104 96,103`, DK, [[`119,${64 - q} 121,${78 - q} 112,94 127,${90 - q} 129,${62 - q}`, DK[0]]]);
      // Leib mit hellem Bauch
      G('20,82 36,72 58,69 82,71 100,80 107,94 98,106 68,110 36,108 22,99', DK, [['30,82 50,73 84,75 100,86 94,98 60,101 36,98', DB[1]]]);
      decke(s, G, 75 + x, 87, 1, 1.15); seerose(s, G, 88 + x, 69, 1);
      // Kopf auf dem Wasser wie auf einem Kissen
      G('29,49 42,53 50,65 50,80 41,92 26,96 11,91 3,79 5,65 15,53', DK, [['4,75 11,67 25,66 40,70 47,81 36,97 12,95', DB[1]], ['13,57 21,52 33,52 25,57 16,64', DK[3]]]);
      if (!p.m) { for (const [a, b] of [[17, 71.6], [27, 71.8]]) s.oval(a, b, 1.8, 1.2, -0.2, DK[0]); s.strich('14,82 21,86 30,84.6 35,79.6', 1.9, DK[0]); for (const [a, b] of [[9.6, 77], [11.8, 81.4], [36.6, 76.6], [38.6, 81]]) s.oval(a, b, 0.9, 0.9, 0, DK[1]); }
      s.oval(8.4, 73, 3, 2.2, 0, ROSA[1]); s.oval(41, 73.4, 4, 2.7, 0, ROSA[1]);
      if (p.m) { punkt(s, 14, 63, 3, 1, NACHT); punkt(s, 35, 63, 3, 1, NACHT); if (!p.zu) { punkt(s, 14, 66.4, 2, 1, NACHT); punkt(s, 35, 66.4, 2, 1, NACHT); } }
      else if (p.zu) { s.strich('8,63 13,66.4 19,63.6', 2.2, NACHT); s.strich('29,63.4 35,67 41,63.4', 2.2, NACHT); } else for (const [a, b, r] of [[13.6, 62.4, 4.6], [35, 62.6, 5.2]]) { s.x.save(); s.x.beginPath(); s.x.rect(a - 8, b, 16, 9); s.x.clip(); s.oval(a, b - 0.4, r, 5.4, 0, NACHT); s.oval(a, b + 3, r * 0.7, 1.9, 0, '#4c86a8'); s.oval(a - 1.4, b + 1.3, 1.4, 1.2, 0, '#ffffff'); s.x.restore(); s.strich([[a - r - 1.6, b + 0.6], [a, b - 0.9], [a + r + 1.6, b + 0.6]], 2.3, NACHT); }
      // zwei Flossen halten die Decke oben fest, sie rutscht ja immer
      G(schlauch(`45,91 ${50 + x * 0.6},93 ${55 + x},88`, [4.6, 5.6, 5]), DK, [], { d: 2.4 }); G(schlauch(`50,74 ${55 + x * 0.6},73 ${60 + x},75`, [4, 5, 4.6]), DK, [], { d: 2 });
      // ein Traum an der Nase
      if (p.zu || p.tut) { s.oval(20, 40, 8, 8, 0, '#d8f2f6'); s.oval(20, 40, 8, 8, 0, null, 0.9); s.oval(17, 36.6, 2.4, 2.9, 0.5, '#ffffff'); if (!p.m) s.oval(9, 49, 2.2, 2.2, 0, '#d8f2f6'); }
      s.x.restore();
      // Wellen davor
      G('4,102 16,98.6 28,104 42,101 56,106 70,103 86,106.6 100,102 114,104 125,100 122,110 104,116.4 66,118.4 28,116.6 9,111', DW, [['8,109 30,107 50,112 72,109 98,112 122,106 110,117 66,121 20,117', DW[0]]], { h: 0, d: 0 }); for (const l of ['12,105.6 20,103.4 30,107', '46,106 56,109.4 66,107', '90,109 102,105.6 112,108']) s.strich(l, 2, DW[3]);
    },
    r(s, p, G) {
      const q = p.L === 1 ? -4 : p.L === 2 ? 4 : 0, hub = p.L === 3 ? -2 : 0; wasser(s, G, p, 63, 103, 60, 15); s.x.save(); s.x.translate(0, hub);
      // Kopf von hinten, eine Backe schaut hervor
      G('99,47 112,51 122,63 123,77 116,90 102,95 88,92 79,82 77,68 85,54', DK, [['116,66 126,64 126,88 112,94 107,82', DB[1]], ['86,56 96,49 107,51 97,57 89,66', DK[3]]]); s.oval(114, 75, 3.8, 2.8, 0, ROSA[1]);
      if (p.m) punkt(s, 114, 65, 1, 1, NACHT); else { s.strich(p.zu ? '109,65 114,68 119,65.6' : '108,65.6 113.6,64 119,65.6', 2.4, NACHT); if (!p.zu) s.oval(114, 67.4, 2.8, 2.6, 0, NACHT); }
      G('106,84 92,74 70,70 46,71 27,80 20,94 30,106 60,110 92,108 106,98', DK, [['30,82 50,74 84,75 98,86 92,98 60,101 36,98', DB[1]]]);
      decke(s, G, 54, 86, 1, 2); seerose(s, G, 40, 68, 1); G(schlauch('80,74 75,73 70,75', [4, 5, 4.6]), DK, [], { d: 2 });
      // die Schwanzflosse, uns am nächsten
      G(`36,96 26,${90 - q} 14,${78 - q} 4,${77 - q} 1,${88 - q} 6,${100 - q} 18,108 34,106`, DK, [[`6,${100 - q} 18,${101 - q} 34,99 32,110 10,110`, DK[0]], [`5,${82 - q} 13,${85 - q} 24,95`, DK[2]]]);
      s.x.restore(); G('3,101 16,104 30,101 44,106 60,103 76,106 92,102 106,104 118,99 124,103 119,111 100,116.6 62,118.4 24,116.4 7,110', DW, [['6,108 30,106 54,112 78,109 100,112 122,106 110,117 62,121 20,117', DW[0]]], { h: 0, d: 0 }); for (const l of ['14,107 24,104.4 34,107', '58,106.6 70,110 80,107', '96,107 106,108 114,105']) s.strich(l, 2, DW[3]);
    },
  };

  // ===================================================================
  // HÜGLING: ein dickes Murmeltier unter einer Moosdecke. Macht es sich flach, ist es ein Hügel
  // ===================================================================
  const HF = ton(['#5e564e', '#8f8272', '#b9ab94', '#e2d6bc'], ['#4e3a5c', '#7c6488', '#ab94b0', '#dccbd8']), HB = ton(['#c4b296', '#eadcc0', '#fff8e6'], ['#c4aec4', '#ecdff0', '#ffffff']), HM = ton(['#3b6128', '#628f34', '#93ba48', '#c9de74'], ['#8a3420', '#c05e2c', '#e6963e', '#fbcb74']), HA = ton(['#2e7046', '#54a058', '#98d078'], ['#7a2440', '#b04458', '#e07a78']), HS = ton(['#6e737e', '#a0a6ae', '#d2d6d8'], ['#4a5a70', '#7c92a4', '#c0d0d6']);
  const farn = (s, G, x, y, w, m) => {               // ein Farn, der sich oben einrollt: dünner Stiel, Fiedern nach beiden Seiten
    const K = s.x; K.save(); K.translate(x, y); K.scale(m, 1); K.rotate(w); const P = [[0, 2], [-2, -13], [0, -27], [7, -38], [18, -41], [24, -34], [19, -27.6], [13.4, -31]], stiel = kurve(P.map(q => q.join()).join(' '), false);
    for (let i = 5; i >= 0; i--) { const a = stiel[Math.round((0.05 + i * 0.105) * (stiel.length - 1))], l = 19 - i * 2.2, n = -0.12 - i * 0.1; for (const d of [-1, 1]) { const u = n + (d > 0 ? i * 0.17 : 0); G([a, [a[0] + d * l * 0.45, a[1] + (u - 0.32) * l * 0.5 - 2.6], [a[0] + d * l, a[1] + u * l], [a[0] + d * l * 0.5, a[1] + u * l * 0.4 + 3]], d > 0 ? HA[1] : HA[2], [], { d: 1.2, h: 0 }); } }
    G(schlauch(P.map(q => q.join()).join(' '), [2.2, 2, 2, 2, 2, 2, 1.8, 2.4]), HA[2], [], { d: 1.2, h: 0 }); K.restore();
  };
  // Eine Kontur aus Moospolstern: der Rand bekommt kleine Buckel
  const moosrand = (t, n, h) => { const P = kurve(t, true), M = P.length; return P.map((q, i) => { const a = P[(i + M - 3) % M], b = P[(i + 3) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.abs(S(i / M * Math.PI * n)) * h; return [q[0] + (b[1] - a[1]) / l * k, q[1] - (b[0] - a[0]) / l * k]; }); };
  const polster = (x, y, r) => [[wolke(x + 1, y + 2.4, r * 1.7, r, 6, 0.2), HM[0]], [wolke(x, y, r * 1.6, r, 6, 0.2), HM[2]], [wolke(x - r * 0.5, y - r * 0.3, r * 0.6, r * 0.36, 4, 0.2), HM[3]]];
  const bluemchen = (s, x, y, r) => { for (let i = 0; i < 5; i++) s.oval(x + C(i * 1.257 - 1.57) * r, y + S(i * 1.257 - 1.57) * r, r * 0.72, r * 0.72, 0, '#fffbe8'); s.oval(x, y, r * 0.6, r * 0.6, 0, '#f2c03c'); };
  const HUEGLING = { g: 0.76, klein: 0.8,
    v(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, wipp = p.L ? (p.L === 1 ? -0.1 : 0.1) : 0;
      if (p.tut) {                                    // ein Hügel. Nur ein Hügel
        farn(s, G, 78, 78, 0.1, 1); G(moosrand('4,118.4! 8,104 20,91 40,80 64,75 88,79 108,92 120,106 124,118.4!', 26, 3), HM, [['10,116 24,96 46,82 72,78 50,92 34,110', HM[2]], ['60,112 80,104 104,108 122,118 60,122', HM[0]], ...[[36, 98, 6], [66, 90, 7], [94, 100, 6], [70, 109, 5]].flatMap(q => polster(...q))]);
        G('20,118.4 22,110 32,106 44,108 48,118.4', HF, [], { d: 2 }); if (!p.m) { s.strich('28,112 32,114 36,112', 2, NACHT); } bluemchen(s, 60, 84, 3.4); bluemchen(s, 98, 94, 3); return;
      }
      farn(s, G, 82, 46, 0.12 + wipp, 1);
      // Bauch und Pfoten
      G(`78,104 104,103 112,${112 - b} 108,${118.4 - b} 82,${118.4 - b}`, HF[0], [], { d: 2, h: 0 });
      G('12,92 20,72 44,60 82,58 108,74 116,96 110,112 92,117 34,117 16,110', HF, [['20,92 44,86 66,96 66,120 24,120', HB[1]], ['70,100 118,92 116,122 66,122', HF[0]]]);
      // Moosdecke, tropft vorn über den Rand
      G(moosrand('14,82 18,64 31,50 50,43 74,43 97,52 112,69 119,90 117,103 110,107 105,99 99,108 91,109 87,101 80,107 72,104 70,94 62,97 55,90 52,79 44,75 34,74 25,79 20,87', 34, 3.6), HM, [
        ['24,62 38,50 58,45 78,48 60,56 42,62 30,72', HM[2]], ['96,62 112,74 122,94 118,112 98,112 102,94 100,78', HM[0]], ...[[46, 54, 5.4], [70, 66, 6], [89, 80, 6.4], [84, 58, 5], [70, 85, 4.6], [105, 92, 4.6]].flatMap(q => polster(...q))], { h: 0 });
      bluemchen(s, 66, 51, 3.8); bluemchen(s, 102, 72, 3.4); bluemchen(s, 78, 97, 3);
      // Gesicht: breite Backen, zwei Zähne, sehr viel Ruhe
      G(ei(21, 66, 6, 5.6), HF, [[ei(21, 67, 3.4, 3), ROSA[1]]], { d: 1.6 });
      G('34,66 48,69 59,80 61,92 53,102 38,106 22,103 12,94 13,80 22,69', HF, [['14,92 22,86 30,90 38,88 47,91 58,88 60,100 38,110 14,104', HB[1]], ['30,68 40,68 38,78 35,84! 32,78', HF[3]]]);
      s.oval(17.6, 91, 4, 2.8, 0, ROSA[1]); s.oval(54, 91, 4.6, 3, 0, ROSA[1]);
      if (p.m) { punkt(s, 34, 91, 2, 1, NACHT); if (p.zu) { punkt(s, 23, 84, 2, 1, NACHT); punkt(s, 46, 84, 2, 1, NACHT); } else { blick(s, p, 23, 82, 2, 2, NACHT); blick(s, p, 46, 82, 2, 2, NACHT); } punkt(s, 34, 97, 2, 1, '#fffdf2'); }
      else { auge(s, p, 24, 83, 5, 6.4, '#8a5a34', { lid: 0.42, haut: HF[1] }); auge(s, p, 46.4, 83, 5.4, 6.6, '#8a5a34', { lid: 0.42, haut: HF[1] }); s.gestalt('30,87.6 40,87.6 38,92 35,93.6 32,92', NACHT, { schatten: 0 }); s.oval(33, 89, 1.5, 1, 0, '#8a86a0'); s.gestalt('31.6,96 38.6,96 38.4,102.4! 31.8,102.4!', '#fffdf2', { schatten: 0 }); s.strich('35.1,96 35.1,102', 1.2, HB[0]); s.strich('27,95 31,97 35,95 39,97 44,95', 1.8, HF[0]); }
      // Vorderpfoten mit Steinkrallen
      for (const [x, h] of [[26, a], [56, b]]) { G(`${x - 9},${107 - h} ${x},${103 - h} ${x + 10},${107 - h} ${x + 11},${118.2 - h} ${x - 11},${118.2 - h}`, HF, [], { d: 2.4 }); if (!p.m) for (const d of [-6, 0, 6]) G(`${x + d - 2.4},${114 - h} ${x + d + 2.4},${114 - h} ${x + d},${120 - h}!`, HS[2], [], { d: 0, h: 0 }); }
    },
    r(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, wipp = p.L ? (p.L === 1 ? 0.1 : -0.1) : 0;
      farn(s, G, 48, 42, 0.12 + wipp, -1);
      // Kopf schaut rechts vor
      G(ei(104, 62, 6, 5.6), HF, [], { d: 1.6 }); G('98,62 112,66 122,78 124,90 116,100 100,103 86,98 82,82 88,68', HF, [['112,88 126,82 126,100 106,106 104,96', HB[1]]]); s.oval(113, 89, 4, 2.8, 0, ROSA[1]);
      if (p.m) { if (p.zu) punkt(s, 114, 82, 2, 1, NACHT); else blick(s, p, 114, 80, 2, 2, NACHT); punkt(s, 122, 87, 1, 1, NACHT); } else { auge(s, p, 112, 80, 4.4, 6.2, '#8a5a34', { lid: 0.42, haut: HF[1] }); s.gestalt('119,84 124.6,84.6 123,89.6 119.6,88.6', NACHT, { schatten: 0 }); }
      for (const [x, h] of [[96, b], [28, a], [70, b]]) G(`${x - 10},${104 - h} ${x + 10},${104 - h} ${x + 12},${118.2 - h} ${x - 11},${118.2 - h}`, HF, [], { d: 2.4 });
      G(ei(16, 106, 9, 6.6, 0.3), HF, [], { d: 2.4 });
      G(moosrand('62,40 85,45 100,57 108,74 109,93 104,105 97,99 90,109 82,110 78,101 70,111 58,111 53,102 46,110 34,110 29,100 21,105 13,101 11,88 15,69 26,53 43,43', 34, 3.6), HM, [
        ['18,72 28,54 46,45 66,43 48,56 34,70 24,88', HM[2]], ['94,58 108,76 112,108 78,116 92,98 96,78', HM[0]], ...[[56, 62, 6.4], [34, 80, 6], [78, 76, 6.4], [58, 90, 5.6], [88, 94, 4.6], [76, 54, 4.6], [40, 60, 4.4], [28, 97, 4]].flatMap(q => polster(...q))], { h: 0 });
      bluemchen(s, 74, 62, 3.8); bluemchen(s, 28, 70, 3.4); bluemchen(s, 47, 98, 3.4);
    },
  };

  // ===================================================================
  // ÄHRWIN: eine winzige Maus auf Wache, Schwanz und Backenbart aus Ähre
  // ===================================================================
  const WF = ton(['#74402e', '#ab6c46', '#d2996a', '#f2cba0'], ['#56668a', '#8698ba', '#b6c6da', '#e4ecf6']), WC = ton(['#d8bc98', '#f8e8cc', '#fffaf0'], ['#c0c6dc', '#eef0fa', '#ffffff']), WG = ton(['#a06c18', '#dca934', '#f4d264', '#fdf2ac'], ['#84263c', '#c8465c', '#ee8482', '#fccab8']), WH = ton(['#3c7a34', '#6cae44', '#a8d468'], ['#2c6a72', '#4ca4a4', '#98d8cc']);
  const aehre = (s, G, x, y, w, m) => {              // eine reife Ähre: Körner in zwei Reihen, Grannen darüber
    const K = s.x; K.save(); K.translate(x, y); K.rotate(w); K.scale(m, m); for (const [a, b, l] of [[-7, -20, -0.5], [7, -20, 0.5], [-6, -30, -0.34], [6, -30, 0.34], [-2.4, -40, -0.12], [3, -40, 0.14], [0, -34, 0]]) s.strich([[a, b], [a + S(l) * 12, b - 12], [a + S(l) * 20 + l * 4, b - 23]], 1.7, WG[1]);
    for (let i = 0; i < 5; i++) for (const d of [-1, 1]) G(ei(d * (5.2 - i * 0.45), -4 - i * 8, 4.6 - i * 0.2, 6.6 - i * 0.3, d * 0.5), WG, [], { d: 2, h: 0.5 }); G(ei(0, -43, 4, 6.4), WG, [], { d: 1.8, h: 0.5 }); K.restore();
  };
  const bart = (s, G, x, y, d, m) => { for (const [w, l] of [[-0.42, 17], [-0.06, 21], [0.32, 17]]) { const a = d < 0 ? Math.PI - w : w, X = x + C(a) * l, Y = y + S(a) * l; if (!m) s.strich([[X, Y], [X + C(a) * 6, Y + S(a) * 6 - 1], [X + C(a) * 12, Y + S(a) * 12 - 1.6]], 1.6, WG[1]); G(ei(x + C(a) * l * 0.62, y + S(a) * l * 0.62, l * 0.42, 3.7, a), WG, [], { d: 1.6, h: 0.5 }); } };
  const AEHRWIN = { g: 0.52, klein: 0.6,
    v(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, luft = p.L === 3 ? 4 : 0, w = p.tut ? -0.16 : p.L ? 0.12 : 0;
      // Schwanz: ein Halm, oben schwer
      s.x.save(); s.x.translate(0, 0); G(schlauch(`74,108 92,110 104,98 ${106 + w * 20},76`, [3.4, 3, 2.8, 2.6]), WH, [], { d: 1.4, h: 0 }); G(`98,103 112,98 122,102! 113,108 101,109`, WH[1], [], { d: 1.6, h: 0 }); aehre(s, G, 106 + w * 20, 76, 0.16 + w, 1.12); s.x.restore();
      s.x.save(); if (p.tut) { s.x.translate(60, 118); s.x.rotate(-0.07); s.x.translate(-60, -118); }
      // Füße, Bauch
      for (const [x, h] of [[46, a], [70, b]]) G(`${x - 9},${113 - h - luft * 0} ${x + 1},${109 - h} ${x + 9},${112 - h} ${x + 9},${118.4 - h} ${x - 11},${118.4 - h}`, ROSA[1], [], { d: 1.6, h: 0 });
      G('58,70 72,74 82,88 83,102 74,113 58,115 42,113 34,102 35,88 45,74', WF, [['56,78 68,82 74,96 68,110 56,113 44,110 40,96 46,82', WC[1]]]);
      // ein Grasblatt als Schärpe
      G('38,78 58,86 80,78 82,85 60,94.4 37,86', WH, [], { d: 1.8, h: 0 }); G('46,88 41,99 33,106! 48,103 53,91', WH[1], [], { d: 1.8, h: 0 });
      // Ohren und Kopf
      G(ei(30, 28, 15, 16.6, -0.4), WF, [[ei(31, 30, 10, 11.6, -0.4), ROSA[1]], [ei(33, 34, 7, 8.6, -0.4), '#d88c90']], { d: 3 }); G(ei(86, 27, 15.6, 17, 0.4), WF, [[ei(86, 30, 10.4, 12, 0.4), ROSA[1]], [ei(84, 34, 7, 8.6, 0.4), '#d88c90']], { d: 3 });
      bart(s, G, 84, 62, 1, p.m); bart(s, G, 30, 62, -1, p.m);
      G('58,28 74,32 86,45 89,60 80,72 66,78 52,79 38,75 28,65 26,52 33,38 45,30', WF, [['28,62 38,58 48,63 57,58 68,63 80,58 90,60 82,78 58,84 34,78', WC[1]], ['50,28 62,28 60,40 56,48! 52,40', WF[3]]]);
      auge(s, p, 42, 52, 6.4, 8.4, '#7a4a2a'); auge(s, p, 70, 52, 6.8, 8.6, '#7a4a2a'); s.oval(34, 64, 4.4, 3, 0, ROSA[1]); s.oval(78, 64, 4.8, 3.2, 0, ROSA[1]);
      if (p.m) punkt(s, 55, 63, 1, 1, ROSA[0]); else { s.gestalt('51,60 59,60 55,64.6!', ROSA[0], { schatten: 0 }); s.strich('49,68 52.4,70 55,67.4 58,70 62,68', 1.8, WF[0]); if (!p.zu) { s.strich('35,40 40,38 46,40', 2, WF[0]); s.strich('65,39.6 71,37.4 77,40', 2, WF[0]); } }
      // eine Pfote an der Stirn: Ausschau, die andere hält die Schärpe
      if (p.L) { G(schlauch('40,88 33,93 32,99', [4, 4.2, 4.4]), WF, [], { d: 1.6 }); G(schlauch('76,88 82,94 82,100', [4, 4.2, 4.4]), WF, [], { d: 1.6 }); } else { G(schlauch('76,87 70,93 63,93', [4, 4.2, 4.6]), WF, [], { d: 1.6 }); G(schlauch('40,86 26,80 22,64 27,47', [4.4, 4.4, 4.2, 4.6]), WF, [], { d: 1.8 }); G('22,43 30,38 40,39 41,43 32,47 24,49', ROSA[1], [], { d: 1.6, h: 0 }); }
      s.x.restore();
    },
    r(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, w = p.L ? -0.12 : 0;
      for (const [x, h] of [[54, a], [80, b]]) G(`${x - 9},${112 - h} ${x + 9},${112 - h} ${x + 10},${118.4 - h} ${x - 10},${118.4 - h}`, ROSA[1], [], { d: 1.6, h: 0 });
      G(ei(42, 27, 15.6, 17, -0.4), WF, [], { d: 3 }); G(ei(97, 29, 14.6, 16.4, 0.4), WF, [[ei(99, 32, 8, 11, 0.4), ROSA[1]]], { d: 3 });
      G('68,70 83,74 93,88 94,102 84,113 68,115 52,113 43,102 44,88 54,74', WF, []);
      G('46,80 68,88 91,79 93,86 70,96 45,88', WH, [], { d: 1.8, h: 0 }); G('66,92 60,104 51,110! 67,107 73,95', WH[1], [], { d: 1.8, h: 0 });
      bart(s, G, 98, 60, 1, p.m); bart(s, G, 40, 62, -1, p.m);
      G('70,28 84,31 97,43 103,56 100,67 90,75 76,79 62,79 48,75 39,65 37,52 43,38 55,30', WF, [['104,54 96,58 92,66 94,78 108,66', WC[1]]]);
      if (p.m) { blick(s, p, 97, 53, 1, 3, NACHT); punkt(s, 104, 60, 1, 1, ROSA[0]); } else { if (p.zu) s.strich('92,53 96,55.6 100,53', 2.2, NACHT); else { s.oval(96.4, 51, 4, 7.6, -0.15, NACHT); s.oval(97, 55, 2.4, 2.6, 0, '#7a4a2a'); s.oval(95.6, 47.8, 1.6, 2.2, 0, '#ffffff'); } s.gestalt('101,57.6 106,58 103.6,62!', ROSA[0], { schatten: 0 }); }
      G(schlauch('88,88 96,94 97,101', [4, 4.2, 4.4]), WF, [], { d: 1.6 }); G(schlauch('50,88 42,93 40,100', [4, 4.2, 4.4]), WF, [], { d: 1.6 });
      G(schlauch(`66,110 46,114 28,104 ${23 + w * 20},80`, [3.8, 3.2, 3, 2.8]), WH, [], { d: 1.4, h: 0 }); G('30,109 18,103 7,106! 15,113 28,114', WH[1], [], { d: 1.6, h: 0 }); aehre(s, G, 23 + w * 20, 80, -0.14 + w, 1.2);
    },
  };

  // ===================================================================
  // STAPFEL: geht rückwärts. Von vorn sieht man darum seinen Rücken, von hinten seinen Bauch
  // ===================================================================
  const TF = ton(['#5e2a4a', '#93486c', '#bf7896', '#e8b4c4'], ['#235854', '#3e8a80', '#78bcaa', '#c0e8d6']), TB = ton(['#cfc6de', '#f2eef8', '#ffffff'], ['#d8cfa8', '#f8f2da', '#ffffff']), TS = ton(['#9fb6dc', '#dcebfa', '#ffffff'], ['#c4a4cc', '#f2dff4', '#ffffff']), TP = ton(['#3f74a8', '#7ab2da', '#b8dff2', '#eefaff'], ['#a85c24', '#de9a44', '#f8cc82', '#fff0c8']);
  // Ein Fuß wie ein Schneeschuh: heller Rahmen, dunkles Netz, vorn drei Zehen. d: nach links oder rechts, w: wie weit er ausgestellt ist
  const schuh = (s, G, x, y, d, hoch, w) => {
    const K = s.x; K.save(); K.translate(x, y - hoch); K.scale(d, 1); K.rotate(w - (hoch ? 0.12 : 0)); const F = '-16,-4 -10,-12 6,-16 22,-16 34,-12 43,-12 47,-6 45,-1 50,2 48,8 42,9 41,14 34,16 16,14.6 0,13 -12,8';
    G(F, TP, [], { d: 3, h: 0.5 }); s.gestalt('-10,-3 -4,-9 8,-11.6 22,-11.4 33,-6 35,3 29,9.6 14,9.6 0,8 -8,3', TP[0], { schatten: 0, ohne: 1, flecken: ['-14,-1 38,-3', '-14,6 38,5', '-2,-14 -2,14', '8,-14 9,14', '18,-14 20,14', '28,-14 30,14'].map(t => [schlauch(t, [1.5, 1.5]), TP[2]]) }); K.restore();
  };
  const haube = (s, G, x, y, m) => { G(wolke(x, y, 21 * m, 8.6 * m, 6, 0.2, 0.4), TS, [[ei(x - 5, y - 2, 12 * m, 3.4 * m), TS[2]]], { d: 3, h: 0 }); G([[x - 13 * m, y - 3], [x - 7 * m, y - 11 * m], [x + 3 * m, y - 13 * m], [x + 10 * m, y - 7 * m], [x + 15 * m, y - 2], [x, y + 2]], TS, [], { d: 2, h: 0.5 }); };
  const backen = (G, x, y, d, F) => G([[x, y - 11], [x + d * 11, y - 13], [x + d * 9, y - 6], [x + d * 17, y - 4], [x + d * 11, y + 1], [x + d * 15, y + 7], [x + d * 5, y + 7], [x - d * 4, y + 6]], F, [], { d: 2, h: 0.5 });
  const STAPFEL = { g: 0.74, klein: 0.78,
    v(s, p, G) {
      const a = p.L === 1 ? 9 : p.L === 3 ? 3 : 0, b = p.L === 2 || p.tut ? 9 : p.L === 3 ? 3 : 0, n = p.L === 1 ? -0.07 : p.L === 2 || p.tut ? 0.07 : 0;
      schuh(s, G, 50, 101, -1, a, 0.06); schuh(s, G, 78, 101, 1, b, 0.06);
      s.x.save(); s.x.translate(64, 104); s.x.rotate(n); s.x.translate(-64, -96);
      // Rücken mit Puschel
      G('64,56 80,59 89,71 91,86 85,97 74,102 54,102 43,97 37,86 39,71 49,59', TF, [[wolke(65, 78, 13, 17, 7, 0.12), TF[2]], ['84,66 98,86 88,106 70,106 82,94 86,82', TF[0]]]);
      G(wolke(64, 93, 10, 9, 7, 0.14), TB, [], { d: 2.6 });
      G(schlauch('41,72 32,75 25,82', [5, 5.2, 5.6]), TF, [], { d: 2 }); G(schlauch('87,72 96,75 104,82', [5, 5.2, 5.6]), TF, [], { d: 2 });
      s.x.save(); s.x.translate(-5, 0);
      // Kopf über die Schulter gedreht: breit, lange Backenbüschel, kaum Ohren
      backen(G, 26, 47, -1, TB); backen(G, 84, 47, 1, TB);
      G(ei(32, 26, 6, 6, -0.4), TF, [[ei(32.4, 27.6, 3.2, 3.4, -0.4), ROSA[1]]], { d: 1.6 }); G(ei(78, 25, 6.4, 6.4, 0.4), TF, [[ei(78, 26.6, 3.4, 3.6, 0.4), ROSA[1]]], { d: 1.6 });
      G('55,20 73,23 86,33 90,46 83,57 67,63 44,63 28,58 20,47 24,34 36,24', TF, [['20,48 28,39 40,38 50,45 60,38 74,39 86,48 82,60 56,68 26,62', TB[1]], ['50,20 60,20 58,32 54.6,40! 51,32', TF[2]]]);
      haube(s, G, 55, 21, 1.02);
      const u = p.tut ? 1.4 : -0.6; auge(s, p, 37, 46, 5.4, 7, '#4a7ab0', { bx: u }); auge(s, p, 65, 46, 6, 7.4, '#4a7ab0', { bx: u }); s.oval(28.6, 54, 4, 2.6, 0, ROSA[1]); s.oval(75, 54, 4.8, 2.8, 0, ROSA[1]);
      if (p.m) punkt(s, 50, 52, 1, 1, ROSA[0]); else { s.gestalt('46,50 54,50 50.4,54!', ROSA[0], { schatten: 0 }); if (p.tut) s.gestalt([ei(50, 58, 2.4, 2.6)], '#a8404e', { schatten: 0 }); else s.strich('44,56 47,58.6 50,56.4 53,58.6 56,56', 1.8, TF[0]); }
      s.x.restore(); s.x.restore();
    },
    r(s, p, G) {
      const a = p.L === 1 ? 9 : p.L === 3 ? 3 : 0, b = p.L === 2 ? 9 : p.L === 3 ? 3 : 0, n = p.L === 1 ? -0.07 : p.L === 2 ? 0.07 : 0;
      s.x.save(); s.x.translate(64, 104); s.x.rotate(n); s.x.translate(-64, -98);
      G('64,56 80,59 90,71 92,86 86,97 74,102 54,102 42,97 36,86 38,71 48,59', TF, [['60,62 74,66 80,80 77,94 64,100 50,98 43,88 43,74 50,65', TB[1]], ['50,68 58,66 53,77 48,86 45,79', TB[2]]]);
      G(schlauch('41,72 32,77 28,86', [5, 5.2, 5.6]), TF, [], { d: 2 }); G(schlauch('88,72 97,77 101,86', [5, 5.2, 5.6]), TF, [], { d: 2 });
      // Kopf im Profil: er schaut, wohin er nicht geht
      G(ei(48, 26, 6.4, 6.4, -0.4), TF, [], { d: 1.6 });
      G('70,20 86,23 98,33 104,43 109,49 106,57 94,62 72,64 52,61 40,51 40,38 52,25', TF, [['112,46 100,40 88,42 80,50 82,60 96,68 112,60', TB[1]], ['42,54 58,60 80,62 66,72 44,66', TF[0]]]);
      G(ei(80, 26, 6, 7, 0.2), TF, [[ei(81, 27.6, 3.2, 4, 0.2), ROSA[1]]], { d: 1.6 }); backen(G, 78, 49, -1, TB);
      haube(s, G, 68, 21, 1.02);
      if (p.m) { blick(s, p, 95, 44, 2, 3, NACHT); punkt(s, 108, 50, 1, 1, ROSA[0]); } else { auge(s, p, 94, 44.6, 4.8, 7, '#4a7ab0', { bx: 1 }); s.gestalt('104.6,47 109.6,48.6 106.6,52!', ROSA[0], { schatten: 0 }); s.strich('99,55.6 103,57.6 106,55.6', 1.8, TF[0]); } s.oval(91, 53.6, 4, 2.6, 0, ROSA[1]);
      s.x.restore();
      schuh(s, G, 49, 102, -1, a, 0.02); schuh(s, G, 79, 102, 1, b, 0.02);
    },
  };

  // ===================================================================
  // DIMMEL: ein Licht im Bauch, das es mit beiden Händen zuhält. Es scheint durch die Finger
  // ===================================================================
  const NK = ton(['#17303e', '#2c5463', '#4a8290', '#86bcbc'], ['#44183e', '#743064', '#a8588c', '#dc9cc0']), NG = ton(['#544a62', '#84748c', '#b4a2b0', '#e0ccca'], ['#7a5a34', '#b4905a', '#dcc088', '#fae8c0']), NL = ton(['#f0913c', '#fbc850', '#fff0a4', '#fffde6'], ['#2ca49c', '#66dcc4', '#c6fae4', '#f6fffa']), NI = ton(['#0f1c2c'], ['#260c26']), NF = ton(['#8c4a46', '#c0785c', '#eeb07c'], ['#5c6a3c', '#8ea45e', '#cfe09a']);   // NF: Finger, durch die es scheint
  const DIMMEL = { g: 0.66, klein: 0.72,
    v(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, w = p.L === 1 ? 4 : p.L === 2 ? -4 : 0, auf = p.tut ? 1 : 0;
      for (const [x, h] of [[48, a], [78, b]]) G(`${x - 10},${108 - h} ${x + 10},${108 - h} ${x + 11},${118.4 - h} ${x - 13},${118.4 - h}`, NG, [], { d: 2, h: 0 });
      // Umhang und Kapuze sind eins
      G(`${60},16 76,15 92,20 ${106 + w},33 ${110 + w},46! ${98 + w * 0.4},41 95,46 98,62 105,84 106,104 94,113 64,115 33,113 22,104 24,84 31,62 32,42 42,24`, NK, [
        ['40,30 54,19 72,19 56,28 46,42 40,60', NK[2]], ['94,48 110,90 100,118 70,118 88,104 92,78 88,60', NK[0]], ['26,106 40,110 64,111 90,110 104,103 100,120 28,120', NK[0]],
        ...(auf ? [[ei(63, 90, 33, 27), NK[2]]] : [])]);
      s.strich(`88,22 ${98 + w * 0.6},32 ${105 + w},42`, 2.2, NK[3]);
      // Gesicht tief in der Kapuze: ein Maulwurf vielleicht. Gefragt hat noch niemand
      s.gestalt('58,33 75,36 86,48 86,63 76,73 58,76 41,73 32,62 33,47 43,36', NI[0], { schatten: 0 });
      G('58,42 70,43 79,51 80,62 72,71 58,74 45,71 38,62 39,51 47,43', NG, [[ei(58, 60, 19, 13), NG[2]], ['36,40 80,40 82,50 70,46.6 58,46.6 46,47.6 36,53', NG[0]], ['46,70 58,67 71,70 68,78 48,78', auf ? NL[2] : NL[1]]], { d: 0, h: 0 });
      const u = auf ? 0.4 : -1.4; auge(s, p, 47, 56, 5.4, 7.2, '#f0a83c', { bx: u, by: 0.8 }); auge(s, p, 69, 56, 5.8, 7.6, '#f0a83c', { bx: u, by: 0.8 });
      if (p.m) punkt(s, 57.4, 63, 2, 1, ROSA[0]); else { s.gestalt('52,60.6 57.4,58.6 63,60.6 61,64.6 57.4,66 54,64.6', ROSA[0], { schatten: 0 }); s.oval(55.6, 61, 1.6, 1, 0, '#fbd8d4'); s.strich(auf ? '53,69 57.4,71 62,69' : '54,70 57.4,68.8 61,70', 1.8, NG[0]); }
      // der Bauch leuchtet
      if (!p.m) for (let i = 0; i < 9; i++) { const w = Math.PI * (1.08 + i * 0.105); s.strich([[63 + C(w) * 25, 93 + S(w) * 22], [63 + C(w) * (auf ? 36 : 30), 93 + S(w) * (auf ? 32 : 26.6)]], 1.7, NL[1]); }
      s.gestalt([ei(63, 93.6, auf ? 24 : 23, auf ? 21 : 20)], NL[1], { tinte: '#8a4426', schatten: 0, flecken: [[ei(63, 92.6, 19, 16), NL[2]], [ei(63, 90.6, 10, 8), NL[3]]] });
      // Hände davor: je drei Finger schräg darüber, dazwischen bleibt es hell
      for (const d of [-1, 1]) { const x = (q) => 63 + d * (q + (auf ? 12 : 0)), y = auf ? 4 : 0; G(schlauch([[x(39), 75], [x(38), 90 + y], [x(29), 100 + y]], [7, 7.6, 7]), NK, [], { d: 2.4 });
        for (const [i, [fx, fy]] of [[9.6, 80.6], [4, 89], [4.6, 100]].entries()) { const F = [[x(25), 95 + i * 5 + y], [x(17), fy + 7 - i * 1.4 + y], [x(fx), fy + y]]; G(schlauch(F, [5, 3.9, 3.4]), NF[1], [[schlauch(schieb(F, d * 0.6, 2.6), [3, 2.2, 2]), NF[0]], [schlauch(schieb(F, 0, -2), [1.6, 1, 0.9]), NF[2]]], { d: 0, h: 0, ohne: 1 }); } G(ei(x(27), 101 + y, 7, 8.6), NG, [], { d: 1.8, h: 0.5 }); }
    },
    r(s, p, G) {
      const a = p.L === 1 ? 5 : 0, b = p.L === 2 ? 5 : 0, w = p.L === 1 ? -4 : p.L === 2 ? 4 : 0;
      // ein Schimmer, der vorn herausfällt
      s.gestalt([ei(92, 95, 22, 14)], NL[0], { tinte: '#7a3a20', schatten: 0, flecken: [[ei(93, 95, 17, 10), NL[1]], [ei(94, 95, 12, 6.6), NL[2]]] });
      for (const [x, h] of [[52, a], [82, b]]) G(`${x - 10},${107 - h} ${x + 10},${107 - h} ${x + 12},${118.4 - h} ${x - 11},${118.4 - h}`, NG, [], { d: 2, h: 0 });
      G('88,44 98,48 101,60 97,70 86,74', NG, [['84,40 94,42 93,76 84,78', NI[0]]], { d: 0, h: 0 }); if (!p.m) s.gestalt('100,60 105,60.6 103,65 100,64', ROSA[0], { schatten: 0 }); if (p.m) punkt(s, 98, 58, 1, 2, NACHT); else if (p.zu) s.strich('94,59 97,61 100,59', 2, NACHT); else { s.oval(97, 57.4, 2.6, 5.6, 0, NACHT); s.oval(96.6, 55, 1.1, 1.6, 0, '#ffffff'); }
      G(`68,16 52,15 36,20 ${22 + w},33 ${17 + w},47! ${30 + w * 0.4},42 33,47 30,62 23,84 22,104 34,113 64,115 95,113 104,104 101,86 96,72 97,56 95,42 86,24`, NK, [
        ['54,19 70,19 84,28 70,26 52,32 42,46 40,62 34,48 38,30', NK[2]], ['90,40 100,58 96,74 104,104 86,118 60,118 84,98 90,76', NK[0]], ['24,104 40,110 64,111 90,110 104,101 100,120 28,120', NK[0]], [rand(kurve('86,40 94,56 94,72 100,92 98,108', false), 3, 0), NL[1]]]);
      s.strich(`40,22 ${30 + w * 0.6},32 ${22 + w},43`, 2.2, NK[3]); for (const l of ['50,66 46,84 45,100', '66,62 66,82 68,102']) s.strich(l, 2.4, NK[0]);
      G(schlauch('88,78 98,86 104,92', [7, 7.4, 6.4]), NK, [], { d: 2.4 });
    },
  };

  // ===================================================================
  // RÜSCHEL: eine Meeresschnecke ohne Haus, dafür in fünf Lagen Rüschen
  // ===================================================================
  const RL = [ton(['#5a2060', '#8a3480', '#b05a9e'], ['#173a6c', '#28609c', '#4a8cc0']), ton(['#8a2c6e', '#c04c8c', '#dc7aac'], ['#1f5a86', '#3a8cb4', '#68b6d0']), ton(['#b8406e', '#e8708c', '#f69eac'], ['#2a7c90', '#4eb4b8', '#88d6d0']), ton(['#cc5f60', '#f89a86', '#fcc0a8'], ['#3c9a8c', '#74d0b0', '#a8ecca']), ton(['#d88a5a', '#fcc890', '#fee4bc'], ['#7cb478', '#c2e8a0', '#e4f8c8'])], RR = ton(['#fff0dc'], ['#fdf6c4']), RK = ton(['#d08a78', '#f8c6ac', '#fee6d4', '#fff8f0'], ['#6a9cb4', '#aed8e2', '#dcf2f4', '#ffffff']), RT = ton(['#2c9c94', '#74e4cc', '#e0fff2'], ['#d8703c', '#fcb45c', '#fff0c0']);
  // Eine Lage: oben glatt, unten gewellt, mit hellem Saum. x0 bis x1, y oben, h Höhe, n Wellen, ph Lauf der Welle
  const ruesche = (s, G, F, x0, x1, y, h, n, ph, bogen) => {
    const U = [], b = x1 - x0; for (let i = 0; i <= 90; i++) { const q = i / 90, w = S(q * n * T2 + ph); U.push([x0 + b * q + C(q * n * T2 + ph) * 2.2, y + h * (0.72 + 0.28 * S(q * Math.PI)) + w * 3.2]); }
    const O = []; for (let i = 0; i <= 20; i++) { const q = i / 20; O.push([x1 - 6 - (b - 12) * q, y + (bogen || 0) * (1 - Math.pow(2 * q - 1, 2)) * -1]); } const f = [[x0 + 1, y + h * 0.45], ...U, [x1 - 1, y + h * 0.45], ...O], falten = []; for (let i = 0; i < n * 2; i++) { const q = (i + 0.75 - ph / Math.PI % 1) / (n * 2); if (q > 0.03 && q < 0.97) falten.push([schlauch([[x0 + b * (0.5 + (q - 0.5) * 0.82), y + h * 0.18], [x0 + b * q, y + h * (0.72 + 0.28 * S(q * Math.PI)) - 1]], [0.5, i % 2 ? 1.5 : 2.6]), i % 2 ? F[0] : F[2]]); }
    s.gestalt([f], F[1], { schatten: 0, flecken: [...falten, [rand(U.concat(schieb(U, 0, -3.4).reverse()), 0, 0), RR[0]], [U.concat(schieb(U, 0, -3.2).reverse()), RR[0]]] });
  };
  const fuehler = (s, G, t, x, y, w) => { G(schlauch(t, [3.4, 3, 2.6]), RK, [], { d: 1.4, h: 0 }); G(ei(x, y, 5.4, 7.4, w), RT, [[ei(x - 1.6, y - 2.4, 2, 2.8, w), RT[2]]], { d: 2, h: 0 }); };
  const RUESCHEL = { g: 0.72, klein: 0.78,
    v(s, p, G) {
      const ph = p.L * 1.6 + (p.tut ? 2.6 : 0), k = p.L === 1 ? -2 : p.L === 2 ? 2 : 0;
      // die Sohle schaut vorn heraus
      G('8,112 16,105 40,102 100,104 122,110 126,116 118,118.6 14,118.6', RK, [], { d: 2.4, h: 0 });
      ruesche(s, G, RL[0], 22, 125, 88, 26, 7, ph, 4); ruesche(s, G, RL[1], 28, 118, 74, 25, 6, ph + 1.1, 5); ruesche(s, G, RL[2], 32, 108, 61, 24, 5, ph + 2.2, 6); ruesche(s, G, RL[3], 34, 95, 50, 21, 4, ph + 3.3, 6);
      // Hals und Kopf
      G(`26,${44} 46,46 58,58 52,70 34,70 24,60`, RK, [], { d: 2, h: 0 });
      ruesche(s, G, RL[4], 22, 74, 48, 17, 4, ph + 4.4, 5);
      fuehler(s, G, `24,30 ${19 + k},20 ${15 + k},12`, 13 + k, 9, -0.35); fuehler(s, G, `44,28 ${48 + k},17 ${54 + k},10`, 56 + k, 7, 0.45);
      G('34,22 47,26 54,37 52,49 43,56 31,57 19,52 13,43 16,31 24,24', RK, [['18,48 30,53 44,52 54,44 50,58 28,60', RK[0]]], { d: 0 });
      auge(s, p, 24, 38, 4.6, 6.2, '#b8407e', { lid: 0.18, haut: RK[1] }); auge(s, p, 42.4, 38, 5, 6.6, '#b8407e', { lid: 0.18, haut: RK[1] }); s.oval(18.4, 46, 3.2, 2.2, 0, ROSA[0]); s.oval(47.6, 46, 3.6, 2.4, 0, ROSA[0]);
      if (!p.m) { s.strich('29,47 32,49 36,47', 2, '#8a3a4c'); }
      for (const [x, y] of [[84, 66], [98, 80], [110, 96], [62, 60], [70, 82]]) s.oval(x, y, 1.7, 1.7, 0, RT[1]);
    },
    r(s, p, G) {
      const ph = p.L * 1.6, k = p.L === 1 ? 2 : p.L === 2 ? -2 : 0;
      fuehler(s, G, `84,30 ${79 + k},18 ${73 + k},11`, 71 + k, 8, -0.45); fuehler(s, G, `103,30 ${108 + k},20 ${113 + k},13`, 115 + k, 10, 0.35);
      G('94,22 106,25 114,34 115,45 107,54 95,58 82,55 74,46 75,34 83,25', RK, [['78,48 92,54 106,52 114,44 108,60 82,60', RK[0]]], { d: 0 });
      if (p.m) blick(s, p, 109, 39, 1, 3, NACHT); else if (p.zu) s.strich('104,39.6 108,42 112,39', 2.2, NACHT); else { s.oval(109, 38, 3.4, 6, 0, NACHT); s.oval(109.4, 41.4, 2, 2, 0, '#b8407e'); s.oval(108.2, 35.6, 1.4, 1.9, 0, '#ffffff'); } s.oval(109, 47, 3, 2.2, 0, ROSA[0]);
      G('4,116 12,109 60,106 108,108 120,113 118,118.4 10,118.4', RK, [], { d: 2, h: 0 });
      ruesche(s, G, RL[0], 4, 106, 88, 26, 7, ph, 4); ruesche(s, G, RL[1], 11, 104, 74, 25, 6, ph + 1.1, 5); ruesche(s, G, RL[2], 20, 104, 61, 24, 5, ph + 2.2, 6); ruesche(s, G, RL[3], 33, 107, 50, 21, 4, ph + 3.3, 6); ruesche(s, G, RL[4], 60, 114, 46, 17, 4, ph + 4.4, 5);
      for (const [x, y] of [[44, 66], [30, 80], [18, 95], [70, 61], [56, 82], [82, 78]]) s.oval(x, y, 1.7, 1.7, 0, RT[1]);
    },
  };

  // ===================================================================
  // LUGAUS: eine lange Eidechse, deren Hals sich wie ein Fernrohr ausfahren lässt
  // ===================================================================
  const LF = ton(['#a0603a', '#d89a5a', '#f0c888', '#fdeabc'], ['#2e6468', '#54989a', '#90ccc0', '#d2f0de']), LB = ton(['#dcc08e', '#fcf0cc', '#ffffff'], ['#c8ccb4', '#f2f4e2', '#ffffff']), LM = ton(['#7a3e36', '#a85c48'], ['#26385c', '#40608c']), LR = ton(['#8a6420', '#c89a3a', '#f0d078'], ['#844a5c', '#c4809a', '#f0bcc8']), LP = ton(['#30222c', '#564048'], ['#1c1c34', '#38385c']);
  const hals = (s, G, x, y, w, lang) => {            // drei Rohre, eins im anderen, jedes mit einem Ring. Den Kopf setzt der Aufrufer darauf
    const K = s.x; K.save(); K.translate(x, y); K.rotate(w); let o = 0; const ringe = []; for (const [d, l] of [[13.4, 21 * lang], [9.8, 20 * lang], [6.6, 19 * lang]]) { G([[-d, o + 3], [-d + 0.6, o - l], [d - 0.6, o - l], [d, o + 3]], LF, [[[[-d, o + 3], [-d, o - l], [-d + d * 0.8, o - l], [-d + d * 0.8, o + 3]], LB[1]], ...(l > 10 ? [[[[d * 0.1, o - l * 0.4], [d + 2, o - l * 0.56], [d + 2, o - l * 0.22]], LM[1]]] : [])], { d: 3, h: 0 }); o -= l; ringe.push([d, o]); } for (const [d, o] of ringe) { G([[-d - 2.6, o + 3], [-d - 2.6, o - 3], [d + 2.6, o - 3], [d + 2.6, o + 3]], LR, [[[[-d, o - 2.4], [-d * 0.1, o - 2.4], [-d * 0.1, o + 2.4], [-d, o + 2.4]], LR[2]]], { d: 1.6, h: 0 }); } K.restore();
  };
  const tatze = (G, t, F, x, y, d) => { G(schlauch(t, [6, 5.6, 4.6]), F, [], { d: 2, h: 0 }); G(`${x - 7},${y - 3} ${x + 5},${y - 5} ${x + 8},${y} ${x - 10},${y + 0.4}`, F, [], { d: 1.4, h: 0 }); };
  const LUGAUS = { g: 0.74, gr: 0.76, klein: 0.78,
    v(s, p, G) {
      const a = p.L === 1 ? 6 : p.L === 2 ? -6 : 0, lang = p.tut ? 1.16 : p.geh ? 0.62 : 1, w = p.tut ? -0.02 : p.geh ? -0.2 : -0.1;
      // Schwanz, geringelt wie ein Fragezeichen
      { const t = '88,98 108,104 121,94 120,78 108,73 102,82 108,87', d = [10, 7.6, 6, 5, 4, 3.4, 3]; G(schlauch(t, d), LF, [[schlauch(t, d.map(q => q + 1), 0.24, 0.33), LM[1]], [schlauch(t, d.map(q => q + 1), 0.46, 0.55), LM[1]], [schlauch(t, d.map(q => q + 1), 0.68, 0.77), LM[1]]], { d: 3, h: 0 }); }
      tatze(G, `48,98 ${50 - a},106 ${46 - a},115`, LF[0], 44 - a, 118); tatze(G, `88,98 ${98 + a},106 ${98 + a},114`, LF[0], 97 + a, 118);
      // Leib
      G('28,84 44,76 66,74 86,79 98,90 96,102 80,109 54,110 34,106 24,96', LF, [['22,96 40,100 70,103 98,98 90,114 34,114', LB[1]], ...[[54, 74, 7], [70, 74, 7.6], [85, 80, 6.6]].map(([x, y, r]) => [ei(x, y, r * 0.62, r * 1.7, 0.2), LM[1]])]);
      hals(s, G, 38, 84, w, lang); const L = 60 * lang, kx = 38 + S(w) * L, ky = 84 - C(w) * L - 6;
      tatze(G, `36,98 ${28 + a},106 ${25 + a},115`, LF, 22 + a, 118.4); tatze(G, `76,100 ${84 - a},107 ${80 - a},115`, LF, 78 - a, 118.4);
      // Kopf mit Pinselohren
      s.x.save(); s.x.translate(kx - 32, ky - 22); if (p.tut) s.x.scale(1, 1);
      G('43,16 46,8 52,3 60,-9! 60,3 57,12 52,19', LF, [['52,4 62,-12 60,4 56,8', LP[0]]], { d: 1.6, h: 0 }); G('24,13 23,6 26,1 29,-11! 33,0 34,7 32,14', LF, [['24,1 29,-14 35,2 30,5', LP[0]]], { d: 1.6, h: 0 });
      G('32,8 46,9 56,15 60,24 56,32 45,36 28,37.4 11,36 1,31 0,25 7,21 16,17 22,11', LF, [['-2,29.6 14,31 32,32 58,28 50,41 6,41', LB[1]], ['42,8 54,12 62,24 52,24 46,17', LM[1]]]);
      // ein Auge wie ein Objektiv
      if (p.m) { if (p.zu) { punkt(s, 32, 22, 3, 1, NACHT); } else { const h = s.nach.length; punkt(s, 32, 20, 4, 4, '#fffdf4'); punkt(s, 31, 20, 2, 2, NACHT); } punkt(s, 4, 26, 1, 1, NACHT); }
      else { G(ei(32, 20, 11, 11), LR, [], { d: 2.4 }); if (p.zu) { s.oval(32, 20, 8, 8, 0, LF[1]); s.strich('24.6,21 32,24.4 39.4,21', 2.2, NACHT); } else auge(s, p, 32, 20, 8, 8, '#2f9a90', { weiss: 1, bx: -1.6, by: 0 }); G(ei(13, 18.6, 5.6, 6.4), LF, [], { d: 0, h: 0 }); s.oval(12.4, 19, 3.8, 4.8, -0.2, NACHT); s.oval(11.4, 17.4, 1.3, 1.6, 0, '#ffffff'); s.oval(4, 26, 1.1, 0.9, 0, NACHT); s.strich('2,31.4 14,32.8 28,32 40,28', 2, LF[0]); }
      s.oval(43, 32, 3.4, 2, 0, ROSA[1]); s.x.restore();
    },
    r(s, p, G) {
      const a = p.L === 1 ? 6 : p.L === 2 ? -6 : 0, lang = p.geh ? 0.62 : 1, w = p.geh ? 0.2 : 0.1;
      tatze(G, `80,98 ${88 + a},106 ${92 + a},115`, LF[0], 94 + a, 118); tatze(G, `44,100 ${50 - a},107 ${52 - a},115`, LF[0], 54 - a, 118);
      hals(s, G, 86, 82, w, lang); const L = 60 * lang, kx = 86 + S(w) * L, ky = 82 - C(w) * L - 6;
      s.x.save(); s.x.translate(kx - 92, ky - 22);
      G('81,16 78,8 72,3 64,-9! 64,3 67,12 72,19', LF, [['72,4 62,-12 64,4 68,8', LP[0]]], { d: 1.6, h: 0 }); G('96,14 97,6 94,1 91,-11! 87,0 86,7 88,14', LF, [['96,1 91,-14 85,2 90,5', LP[0]]], { d: 1.6, h: 0 });
      G('88,8 102,10 110,17 119,21 126,25 125,31 114,36 96,37.4 80,36 69,31 66,23 71,14', LF, [['128,29.6 112,31 96,33 100,42 124,40', LB[1]], ['70,14 86,8 92,20 86,34 70,32', LM[1]]]);
      if (p.m) { if (p.zu) punkt(s, 105, 21, 2, 1, NACHT); else { punkt(s, 105, 19, 3, 3, '#fffdf4'); punkt(s, 106, 19, 1, 2, NACHT); } } else { G(ei(103, 19, 8, 10), LR, [], { d: 2 }); if (p.zu) { s.oval(103.6, 19, 5.4, 7.4, 0, LF[1]); s.strich('99,20 104,23 108.6,20', 2.2, NACHT); } else auge(s, p, 104, 19, 5.4, 7.4, '#2f9a90', { weiss: 1, bx: 1.4 }); s.oval(121, 26, 1.1, 0.9, 0, NACHT); s.strich('124,31.4 112,32.8 100,31', 2, LF[0]); }
      s.x.restore();
      G('100,84 86,75 62,73 40,79 26,91 28,103 46,110 72,110 94,105 104,94', LF, [...[[78, 78, 7], [62, 77, 8], [45, 82, 7]].map(([x, y, r]) => [ei(x, y, r * 0.66, r * 1.8, -0.2), LM[1]]), ['30,102 60,108 96,102 90,114 34,114', LF[0]]]);
      { const t = '40,98 20,106 6,95 7,78 20,72 28,80 22,87', d = [11, 8.4, 6.6, 5.4, 4.4, 3.6, 3]; G(schlauch(t, d), LF, [[schlauch(t, d.map(q => q + 1), 0.24, 0.33), LM[1]], [schlauch(t, d.map(q => q + 1), 0.46, 0.55), LM[1]], [schlauch(t, d.map(q => q + 1), 0.68, 0.77), LM[1]]], { d: 3, h: 0 }); }
      tatze(G, `92,96 ${102 - a},105 ${106 - a},115`, LF, 108 - a, 118.4); tatze(G, `38,98 ${32 + a},107 ${30 + a},115`, LF, 30 + a, 118.4);
    },
  };

  // ===================================================================
  // ÖFCHEN: ein Kachelofen auf kurzen Beinen, der sich an sich selbst die Hände wärmt
  // ===================================================================
  const OK = ton(['#a88670', '#e0c9a8', '#f6e9cc', '#fffbec'], ['#1c5646', '#2f8a68', '#60ba8c', '#b0e8c0']), OF = ton(['#b89a80'], ['#1f6a54']), OB = ton(['#28508c', '#4a80bc'], ['#c08a24', '#f0c452']), OE = ton(['#25222e', '#454050', '#6e687a', '#a49cac'], ['#3a2030', '#643a4c', '#925c6c', '#c89ca4']), OM = ton(['#8a5a1c', '#cc9434', '#f2cc6c'], ['#6c7484', '#a4acb8', '#e2e8ee']), OG = ton(['#a82c1c', '#ee6a24', '#fcb03c', '#fff0a0'], ['#3a2c98', '#5a6ce4', '#82c4fa', '#ecfcff']);
  const kachelblume = (s, x, y, r) => { for (let i = 0; i < 4; i++) s.oval(x + C(i * 1.571) * r, y + S(i * 1.571) * r, r * 0.66, r * 0.66, 0, OB[1]); s.oval(x, y, r * 0.5, r * 0.5, 0, OB[0]); };
  const schornstein = (s, G, x, y, d, p) => {        // schief, seit immer
    G([[x - 7, y + 6], [x - 6 + d * 1, y - 10], [x + 6 + d * 1, y - 11], [x + 7, y + 4]], OE, [], { d: 2.6, h: 0.5 }); G([[x - 6 + d * 2, y - 10], [x - 5 + d * 9, y - 24], [x + 7 + d * 9, y - 22], [x + 6 + d * 2, y - 8]], OE, [], { d: 2.6, h: 0.5 }); G([[x - 7.4 + d, y - 8], [x - 7 + d * 1.4, y - 13], [x + 7.6 + d * 1.4, y - 13], [x + 7.6 + d, y - 8]], OM[1], [], { d: 1.4, h: 0 });
    G([[x - 11 + d * 10, y - 24], [x + d * 10.6, y - 31], [x + 12 + d * 10, y - 23], [x + 10 + d * 10, y - 20], [x - 10 + d * 10, y - 20.6]], OE, [], { d: 1.8, h: 0.5 });
    if (!p.m || p.tut || p.geh) for (const [a, b, r] of [[14, -33, 5], [19, -41, 3.6]]) { const P = wolke(x + d * a, y + b + (p.L ? 1 : 0), r * 1.3, r, 5, 0.16); s.gestalt([P], '#f2ece6', { schatten: 0, tinte: '#9a8c90', flecken: [[rand(P, -1.6, -2), '#cfc4c8']] }); }
  };
  const faust = (G, x, y) => G(wolke(x, y, 9.4, 8.6, 3, 0.04, 1), OE, [], { d: 2.4, h: 0.5 });
  const OEFCHEN = { g: 0.74, klein: 0.78,
    v(s, p, G) {
      const a = p.L === 1 ? 6 : 0, b = p.L === 2 ? 6 : 0, n = p.L === 1 ? 0.05 : p.L === 2 ? -0.05 : 0, gross = p.tut ? 1 : 0;
      for (const [x, h] of [[46, a], [84, b]]) G(`${x - 9},${104 - h} ${x + 9},${104 - h} ${x + 11},${113 - h} ${x + 12},${118.4 - h} ${x - 14},${118.4 - h} ${x - 11},${112 - h}`, OE, [], { d: 2.6, h: 0.5 });
      s.x.save(); s.x.translate(64, 112); s.x.rotate(n); s.x.translate(-64, -112);
      schornstein(s, G, 84, 34, 1, p);
      // Kachelbauch
      const B = '64,40 84,42 98,54 105,74 103,94 92,107 64,110 36,107 25,94 23,74 30,54 44,42';
      G(B, OK, [...['20,62 44,66 64,67 86,66 108,61', '18,82 42,86 64,87 88,86 110,81'].map(t => [schlauch(t, [1.1, 1.1, 1.1]), OF[0]]), ...['45,40 38,64 37,86 42,110', '66,38 65,64 65,88 65,112', '86,40 92,64 93,86 88,110'].map(t => [schlauch(t, [1.1, 1.1, 1.1]), OF[0]]), ['100,52 112,80 98,112 64,114 88,102 97,84 97,66', 'rgba(110,60,60,0.22)'], ['32,62 38,51 48,46 42,56 37,66', OK[3]]]);
      if (!p.m) { kachelblume(s, 60, 57, 2.6); kachelblume(s, 60, 104.4, 2.6); kachelblume(s, 95, 84, 2.6); kachelblume(s, 90, 55, 2.2); }
      // Sims
      G('34,37 48,33 82,33 95,37 97,45 86,49 64,50.6 42,49 32,45', OK, [['40,37 60,35.4 80,36 60,39 42,41', OK[3]]], { d: 3 }); G('42,32 56,27 76,27 87,32 84,37 64,38.6 45,37', OK, [], { d: 2.4, h: 0.5 });
      // Augen über der Klappe
      auge(s, p, 45, 63, 5.6, 7.4, '#c8602c', { lid: p.tut ? 0.4 : 0, haut: OK[1] }); auge(s, p, 73, 63, 6, 7.8, '#c8602c', { lid: p.tut ? 0.4 : 0, haut: OK[1] }); s.oval(35, 72, 5, 3.2, 0, '#f0987a'); s.oval(84, 72, 5.6, 3.4, 0, '#f0987a');
      // die Klappe ist sein Mund, dahinter glüht es
      const y = gross ? 90 : 87, h = gross ? 15 : 10.6, M = `59,${y - h} 75,${y - h + 1.4} 82,${y - h * 0.3} 79,${y + h * 0.7} 68,${y + h} 50,${y + h} 39,${y + h * 0.7} 36,${y - h * 0.3} 43,${y - h + 1.4}`;
      G(M, OM, [], { d: 1.6, h: 0 }); s.gestalt([mal(kurve(M, true), 0.82, 0.76, 59, y)], OG[0], { schatten: 0, flecken: [[ei(59, y + h * 0.3, 16, h * 0.62), OG[1]], [ei(58, y + h * 0.46, 11, h * 0.42), OG[2]], [ei(57, y + h * 0.6, 6, h * 0.24), OG[3]]] });
      if (!p.m && !gross) for (const x of [50, 59, 68]) G([[x - 1.6, y - h * 0.78], [x + 1.6, y - h * 0.78], [x + 1.4, y + h * 0.78], [x - 1.4, y + h * 0.78]], OE[1], [], { d: 0, h: 0 }); if (gross) { G('70,78 88,70 94,84 90,98 74,100', OM, [['76,80 87,75 90,84 87,93 77,95', OE[1]]], { d: 2, h: 0 }); }
      // Arme aus Eisen, die Hände an der Wärme
      if (p.L) { G(schlauch('27,74 17,84 18,94', [6, 6, 6]), OE, [], { d: 2 }); faust(G, 19, 97); G(schlauch('101,74 111,84 110,94', [6, 6, 6]), OE, [], { d: 2 }); faust(G, 109, 97); }
      else { G(schlauch('27,72 15,84 22,97', [6, 6.4, 6]), OE, [], { d: 2 }); faust(G, 30, 98); G(schlauch('101,72 113,84 104,97', [6, 6.4, 6]), OE, [], { d: 2 }); faust(G, 92, 99); }
      s.x.restore();
    },
    r(s, p, G) {
      const a = p.L === 1 ? 6 : 0, b = p.L === 2 ? 6 : 0, n = p.L === 1 ? 0.05 : p.L === 2 ? -0.05 : 0;
      for (const [x, h] of [[44, a], [82, b]]) G(`${x - 9},${104 - h} ${x + 9},${104 - h} ${x + 11},${112 - h} ${x + 14},${118.4 - h} ${x - 12},${118.4 - h} ${x - 11},${113 - h}`, OE, [], { d: 2.6, h: 0.5 });
      s.x.save(); s.x.translate(64, 112); s.x.rotate(n); s.x.translate(-64, -112);
      G(schlauch('100,72 113,82 108,95', [6, 6.4, 6]), OE, [], { d: 2 });
      s.gestalt('100,80 110,82 112,90 104,96', OG[1], { schatten: 0, flecken: [[ei(105, 88, 4, 5), OG[2]]] });
      const B = '64,40 84,42 98,54 105,74 103,94 92,107 64,110 36,107 25,94 23,74 30,54 44,42';
      G(B, OK, [...['20,61 44,66 64,67 86,66 108,62', '18,81 42,86 64,87 88,86 110,82'].map(t => [schlauch(t, [1.1, 1.1, 1.1]), OF[0]]), ...['42,40 36,64 35,86 40,110', '62,38 62,64 62,88 63,112', '84,40 90,64 91,86 87,110'].map(t => [schlauch(t, [1.1, 1.1, 1.1]), OF[0]]), ['100,52 112,80 98,112 64,114 88,102 97,84 97,66', 'rgba(110,60,60,0.22)'], ['32,62 38,51 48,46 42,56 37,66', OK[3]]]);
      for (const [x, y] of [[49, 76], [76, 76], [49, 98], [76, 98], [49, 57], [75, 57]]) kachelblume(s, x, y, p.m ? 3.4 : 3.4); 
      G('34,37 48,33 82,33 95,37 97,45 86,49 64,50.6 42,49 32,45', OK, [['40,37 60,35.4 80,36 60,39 42,41', OK[3]]], { d: 3 }); G('42,32 56,27 76,27 87,32 84,37 64,38.6 45,37', OK, [], { d: 2.4, h: 0.5 });
      if (p.m) blick(s, p, 97, 62, 1, 3, NACHT); else if (p.zu) s.strich('93,62 97,64.6 100.6,62', 2.2, NACHT); else { s.oval(97, 61, 3.2, 6.6, -0.2, NACHT); s.oval(97.6, 64.6, 2, 2.2, 0, '#c8602c'); s.oval(96, 58, 1.3, 1.9, 0, '#ffffff'); }
      schornstein(s, G, 46, 36, -1, p);
      if (p.L) { G(schlauch('27,72 15,82 18,94', [6, 6.4, 6]), OE, [], { d: 2 }); faust(G, 19, 97); } else { G(schlauch('27,72 14,82 22,95', [6, 6.4, 6]), OE, [], { d: 2 }); }
      s.x.restore();
    },
  };

  // ---------- Malen ----------
  // Wer in js/02e_gemalt.js ein gemaltes Bild hat, bekommt es. Diese Zeichnungen gelten nur noch, wo eines fehlt
  const NEU = { Pfiffel: PFIFFEL, Räkel: RAEKEL, Hügling: HUEGLING, Ährwin: AEHRWIN, Stapfel: STAPFEL, Dimmel: DIMMEL, Rüschel: RUESCHEL, Lugaus: LUGAUS, Öfchen: OEFCHEN }; for (const n in window.GEMALTE_BILDER) delete NEU[n];
  // L: 0 steht, 1 bis 3 wie oben, 4 der Zwischenschritt, 5 seine Eigenart
  const malPark = (c, o, L) => {
    const Z = NEU[c.name]; if (!Z) return null; const n = o.mini ? 48 : o.gross ? 192 : 128, hinten = o.view === 'back', g = o.mini ? Z.klein : hinten && o.gross ? Z.gr || Math.min(1, Z.g * 1.12) : Z.g, s = new Stift(n * 6, g); s.nach = [];
    s.lw = 128 / n * (o.mini ? 0.72 : 0.95) / s.g; const alt = o.shiny ? GLANZ.map(([f, neu]) => { const a = f.slice(); neu.forEach((t, i) => { f[i] = t; }); return a; }) : null;
    try { (hinten ? Z.r : Z.v)(s, { zu: !!o.zu, m: !!o.mini, geh: L > 0 && L < 5, L: L > 3 ? 0 : L || 0, tut: L === 5, z: L || 0 }, koerper(s)); } finally { if (alt) GLANZ.forEach(([f], k) => alt[k].forEach((t, i) => { f[i] = t; })); }
    const b = s.pixeln(6), x = b.getContext('2d'); for (const q of s.nach) { x.fillStyle = q[4]; x.fillRect(q[0], q[1], q[2], q[3]); } return b;
  };
  { const alt = wesenCanvas; wesenCanvas = function (c, o) { return malPark(c, o || {}) || alt(c, o); }; }

  // ---------- Gang ----------
  if (typeof fundorte !== 'undefined') {               // die Vorschau in tools/ lädt nur die Bilder
  // Sechs Bilder nebeneinander: steht, linker Fuß, rechter Fuß, in der Luft, Zwischenschritt, seine Eigenart. gangBild und maleGang kommen aus 06d_begleiter.js
  const GANG_P = {}, IST = (nr) => !!NEU[WESEN[nr].name];
  { const alt = gangBild; gangBild = function (nr, sicht, glanz, zu) {
    if (!IST(nr)) return alt(nr, sicht, glanz, zu); const key = nr + sicht + (glanz ? 'g' : '') + (zu ? 'z' : ''); if (GANG_P[key]) return GANG_P[key];
    const c = leinwand(48 * 6, 48), g = c.getContext('2d'); let r = null; for (let n = 0; n < 6; n++) { const b = n ? malPark(WESEN[nr], { view: sicht === 'r' ? 'back' : 'front', shiny: glanz, mini: true, zu }, n) : wesenBild(nr, sicht, glanz, true, zu); if (!n) r = bildRand(b); g.drawImage(b, n * 48, 0); }
    return GANG_P[key] = { b: c, w: 48, h: 48, r: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } };
  }; }
  // o wie in 06d_begleiter.js, dazu o.tut: true zeigt die Eigenart sofort, false nie. Ohne Angabe kommt sie im Stehen alle paar Sekunden von selbst
  { const alt = maleGang; maleGang = function (X, mx, fy, o) {
    if (!IST(o.nr)) return alt(X, mx, fy, o); const wer = WESEN[o.nr].name, u = bildNr + o.nr * 97, tut = !o.geht && !o.froh && o.dir !== 1 && !(o.ruhe > 1500) && (o.tut || (o.tut !== false && u % 460 > 384)), welle = wer === 'Rüschel' && !(o.ruhe > 1500), weht = wer === 'Ährwin' || wer === 'Räkel';
    if (!o.geht && !tut && !welle && !weht) return alt(X, mx, fy, o); if (o.ruhe > 1500 && !o.geht) return alt(X, mx, fy, o);
    const G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, u % 210 < 7), P = o.weg || 0, schritt = (l) => [1, 4, 2, 4][Math.floor(P / l) & 3]; let hoch = o.froh ? Math.abs(S(bildNr / 6)) * 6 : 0, sx = 1, sy = 1, n = tut ? 5 : 0, dreh = 0, spiegel = o.dir === 3;
    if (o.geht) {
      if (wer === 'Ährwin') { const q = Math.abs(S(P / 16 * Math.PI)); hoch += q * 7; n = q > 0.45 ? 3 : 0; sy = 0.9 + q * 0.16; sx = 1.1 - q * 0.14; dreh = o.dir === 3 ? 0.06 : -0.06; }                 // hüpft mit der Schulter gegen den Wind
      else if (wer === 'Räkel') { n = [1, 0, 2, 0][Math.floor(P / 7) & 3]; dreh = S(P / 14) * 0.05; hoch += 0.6 + S(P / 7) * 0.6; }                                                                                 // treibt, das Wasser kommt mit
      else if (wer === 'Rüschel') { n = Math.floor(P / 6) % 4; sx = 1 + S(P / 12) * 0.03; }                                                                                                                      // die Rüschen laufen als Welle
      else { n = schritt(wer === 'Pfiffel' ? 4 : wer === 'Hügling' || wer === 'Öfchen' ? 6 : 5); if (n === 4) { n = wer === 'Pfiffel' || wer === 'Lugaus' ? 4 : 0; hoch += wer === 'Öfchen' || wer === 'Hügling' ? 0 : 1.4; } if (wer === 'Hügling') dreh = n === 1 ? -0.05 : n === 2 ? 0.05 : 0; }
      if (wer === 'Stapfel' && o.dir > 1) spiegel = !spiegel;                                                                                                                                                 // er schaut dorthin, wo er herkommt
    } else if (!tut) { if (welle) n = [0, 1, 2, 3][Math.floor(u / 18) & 3]; else if (wer === 'Räkel') { dreh = S(u / 38) * 0.035; hoch += 0.6 + S(u / 26) * 0.6; } else dreh = (S(u / 31) + S(u / 12) * 0.35) * 0.05; }      // der eine wiegt sich, die andere rauscht
    X.save(); X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); const k = 1 - Math.min(0.45, hoch / 22); X.ellipse(mx, fy, Math.min(17, (G.r.x1 - G.r.x0) * 0.42) * k, 4.4 * k, 0, 0, 7); X.fill();
    X.translate(mx, fy - Math.round(hoch)); if (dreh) X.rotate(dreh); X.scale(spiegel ? -sx : sx, sy); X.drawImage(G.b, n * G.w, 0, G.w, G.h, -(G.r.x0 + G.r.x1 + 1) / 2, -(G.r.y1 + 1), G.w, G.h); X.restore();
  }; }
  // Gemalt laufen die neun wie alle anderen (06d_begleiter.js). Zwei behalten ihren Gang, weil die Chronik ihn beschreibt
  const GEMALTER_GANG = {
    Räkel(X, mx, fy, o, alt) {                       // treibt: Die Pfütze ist im Bild, sie bleibt unten liegen und wiegt sich
      if (o.ruhe > 1500 && !o.geht) return alt(X, mx, fy, o);
      const u = bildNr + o.nr * 97, G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, u % 210 < 7), w = o.geht ? (o.weg || 0) / 14 : u / (o.froh ? 10 : 38), q = S(w);
      X.save(); X.translate(mx + (o.geht ? q * 1.5 : 0), fy); X.transform(1, 0, q * (o.geht || o.froh ? 0.07 : 0.035), 1, 0, 0); X.scale((o.dir === 3 ? -1 : 1) * (1 + S(w * 2) * 0.02), 1 - S(w * 2) * 0.02);
      X.drawImage(G.b, 0, 0, G.w, G.h, -(G.r.x0 + G.r.x1 + 1) / 2, -(G.r.y1 + 1), G.w, G.h); X.restore();
    },
    Stapfel(X, mx, fy, o, alt) { alt(X, mx, fy, o.geht && o.dir > 1 ? Object.assign({}, o, { dir: 5 - o.dir }) : o); },      // geht rückwärts, damit es sieht, wo es herkommt
  };
  { const alt = maleGang; maleGang = function (X, mx, fy, o) { const g = !IST(o.nr) && GEMALTER_GANG[WESEN[o.nr].name]; return g ? g(X, mx, fy, o, alt) : alt(X, mx, fy, o); }; }
  // Chronik: Diese neun gibt es nur im Park
  { const alt = fundorte; fundorte = function (name) { const nr = WESEN_NAME[name]; if (!nr || !WESEN[nr].park) return alt(name); const L = []; for (const id in KARTEN) if (KARTEN[id].wesen && KARTEN[id].wesen.arten.some(a => a[0] === name)) L.push('Park, ' + KARTEN[id].titel); return L.length ? L : ['Park']; }; }
  }
}
