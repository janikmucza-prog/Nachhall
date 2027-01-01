'use strict';
// ===================================================================
// NACHHALL  -  Die Vorstufen aus dem Ei, von Hand gezeichnet: Schmus, Fussel, Huhu, Knubbel
// Gleicher Zeichenstift wie die Starter (02b_formen.js), gleiche Farben wie ihre Familie. Je Wesen v (von vorn, Blick nach links) und r (von hinten, Blick nach rechts).
// p: { zu Augen geschlossen, m kleines Bild, geh unterwegs, L Schritt: 0 steht, 1 linker Fuß, 2 rechter Fuß, 3 in der Luft }
// ===================================================================
{
  const gerade = { schatten: 0 };
  // ---------- Hilfen ----------
  // Schlauch mit wechselnder Dicke entlang einer Kurve. von, bis: nur ein Stück davon (für Ringel)
  const schlauch = (t, dick, von, bis) => {
    const P = kurve(t, false), n = P.length, A = Math.round((von || 0) * (n - 1)), E = Math.round((bis === undefined ? 1 : bis) * (n - 1)), L = [], R = [];
    const dicke = (q) => { const i = q * (dick.length - 1), a = Math.floor(i), b = Math.min(dick.length - 1, a + 1); return dick[a] + (dick[b] - dick[a]) * (i - a); };
    for (let i = A; i <= E; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = dicke(i / (n - 1)), u = -(b[1] - a[1]) / l * d, v = (b[0] - a[0]) / l * d; L.push([P[i][0] + u, P[i][1] + v]); R.push([P[i][0] - u, P[i][1] - v]); }
    const rund = (c, u, v, d) => { const w = Math.atan2(v, u), o = []; for (let k = 1; k < 8; k++) o.push([c[0] + Math.cos(w + k / 8 * Math.PI) * d, c[1] + Math.sin(w + k / 8 * Math.PI) * d]); return o; };
    const e = P[E], a = P[A], el = L[L.length - 1], al = R[0];
    return L.concat(bis === undefined || bis === 1 ? rund(e, el[0] - e[0], el[1] - e[1], dicke(1)).map(q => q).reverse().map((q, i, M) => { const w = Math.atan2(el[1] - e[1], el[0] - e[0]) - (i + 1) / 8 * Math.PI; return [e[0] + Math.cos(w) * dicke(1), e[1] + Math.sin(w) * dicke(1)]; }) : [], R.reverse());
  };
  // Wollwolke: ein Oval aus Buckeln mit Kerben dazwischen
  const wolke = (cx, cy, rx, ry, n, tief, dreh) => { const P = []; for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2, b = Math.abs(Math.sin(a * n / 2 + (dreh || 0))), r = 1 - tief + tief * Math.pow(b, 0.7); P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } return P; };
  const locke = (s, x, y, r, w, farbe, d) => { const P = []; for (let i = 0; i <= 16; i++) { const q = i / 16, a = w + q * 4.6, k = r * (1 - q * 0.72); P.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } s.strich(P, d || 1.3, farbe); };
  // Im kleinen Bild ist ein Bildpunkt so breit wie ein halbes Auge. Darum werden Augen und Nase dort erst am Ende gesetzt, genau auf die Punkte
  const punkt = (s, x, y, b, h, farbe) => { const m = s.x.getTransform(), q = s.c.width / 48, X = (m.a * x + m.e) / q, Y = (m.d * y + m.f) / q; s.nach.push([Math.round(X - b / 2), Math.round(Y - h / 2), b, h, farbe]); };
  const blick = (s, p, x, y, b, h, dunkel) => { if (p.zu) return punkt(s, x, y + 5, b, 1, dunkel); punkt(s, x, y, b, h, dunkel); const n = s.nach[s.nach.length - 1]; s.nach.push([n[0], n[1], 1, 1, '#ffffff']); };
  // Auge der Familie: dunkel, ein heller Bogen unten, ein Glanzlicht oben
  const auge = (s, p, x, y, a, b, iris, dunkel) => {
    if (p.m) return blick(s, p, x, y, a < 8 ? 2 : 3, b > 9.6 ? 4 : 3, dunkel);
    if (p.zu) { s.strich([[x - a, y + b * 0.1], [x - a * 0.5, y + b * 0.45], [x, y + b * 0.55], [x + a * 0.5, y + b * 0.45], [x + a, y + b * 0.1]], 2.2, dunkel); return; }
    s.oval(x, y, a, b, 0, dunkel); if (iris) { s.oval(x, y + b * 0.42, a * 0.72, b * 0.42, 0, iris); s.oval(x, y - b * 0.05, a * 0.8, b * 0.5, 0, dunkel); }
    s.oval(x - a * 0.28, y - b * 0.42, a * 0.36, b * 0.3, 0, '#ffffff'); s.oval(x + a * 0.36, y + b * 0.3, a * 0.16, b * 0.13, 0, '#ffffff');
  };

  // ---------- Farben, je Familie [gewöhnlich, Glanz] ----------
  const M = ['#1b1f38', '#3a4878', '#5367a0', '#7488bd', '#9fb1d8', '#cbd7ee'], ML = ['#1c2560', '#1f55b8', '#2f80e6'], MP = ['#c98455', '#efb083', '#f8dcc2', '#fdf4ea'];
  const W = ['#5b3a8e', '#8d62c0', '#b78ce0', '#d5b4f2', '#f0e2fc'], WB = ['#4a2434', '#a8563f', '#d98862', '#f0b893', '#f9dcc6'];
  const D = ['#9f6233', '#c59c5e', '#dacfa4', '#efeede', '#fffef6'], DF = ['#1d4f8c', '#2f7cc4', '#58a8e4', '#a4d4f4'], S = ['#8a8794', '#bab7bf', '#e6e4e2', '#ffffff', '#ecc95c', '#b8923e'];      // S: die Schale, weiß mit goldenen Bändern wie das Ei, auch mit Glanz
  const N = ['#2f2b3a', '#565264', '#85818f', '#b3b0ba', '#dedce2'], NC = ['#a01450', '#cf2468', '#ee4a88', '#f9a3c0', '#fdd9e4'], NF = ['#5a0c34', '#8f1450', '#cf2468', '#f07aa4'];
  const NACHT = '#221e30', ROSA = ['#eb7085', '#f0bdbe'];
  const GLANZ = [
    [M, ['#2a1b30', '#5d3f63', '#825a80', '#a67b9c', '#c9a6bd', '#e6cedd']], [ML, ['#5a0c44', '#a0126f', '#e02a9c']], [MP, ['#c98455', '#efb083', '#f8dcc2', '#fdf4ea']],
    [W, ['#8a3a52', '#b85c74', '#dd8698', '#f2b0ba', '#fbdce0']], [WB, ['#4a2434', '#a8563f', '#d98862', '#f0b893', '#f9dcc6']],
    [D, ['#a8487a', '#d987ae', '#f2bcd4', '#fbe4ee', '#fff8fb']], [DF, ['#1d4f8c', '#2f7cc4', '#58a8e4', '#a4d4f4']],
    [N, ['#3a3020', '#6e5f42', '#a08f66', '#c9b98e', '#ece0c0']], [NC, ['#0a5a44', '#0e7f5c', '#18a878', '#7cd8b4', '#d2f2e4']], [NF, ['#063a2c', '#0a5a44', '#0e7f5c', '#4cc49a']],
  ];

  // ===================================================================
  // SCHMUS: ein Kätzchen, das seinen eigenen Ringelschwanz gefangen hat
  // ===================================================================
  const SCHMUS = { g: 0.45, klein: 0.47,
    v(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), l1 = p.L === 1 ? -5 : 0;
      // Rumpf, ein Ei mit Fell
      G('40,64 31,80 28,97 32,110 44,117 64,118 84,117 95,109 98,95 93,78 82,64 62,60', M[3], [
        ['62,60 84,64 98,80 100,100 92,118 72,120 82,106 86,88 80,72', M[2]], ['84,84 98,82 100,112 80,120 90,104', M[1]], ['36,72 31,86 31,100 36,108 40,90 48,74', M[4]],
        ['47,70 42,82 44,97 54,104 66,101 71,88 66,72', MP[3]], ['60,72 70,74 72,90 64,102 54,104 62,92', MP[2]], ['34,70 60,76 90,68 88,60 38,58', M[1]]]);
      for (const l of ['88,76 91,82', '91,86 94,92', '84,68 87,73']) s.strich(l, 1.6, ML[1]);
      // Der Schwanz: kommt rechts hervor, liegt vorn herum und steigt links hoch, die Spitze ist der Fang
      const T = `99,97 95,110 76,113 54,${113 + l1 * 0.4} 30,108 14,94 9,76 14,60`, d = [5, 6.4, 7, 7.2, 7.6, 8.2, 8.6, 6.6], R = [[0.16, 0.24], [0.34, 0.42], [0.51, 0.59], [0.67, 0.75]];
      G(schlauch(T, d), M[4], [[schlauch(T.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return (x + 1) + ',' + (y + 5.4); }).join(' '), d), M[2]], ...R.map(([a, b]) => [schlauch(T, d.map(q => q + 1), a, b), ML[1]]), [schlauch(T, d.map(q => q + 1), 0.88), ML[2]], [schlauch(T, d.map(q => q * 0.35 + 1), 0.92), ML[1]]]);
      // Kopf
      G('32,30 23,19 21,6! 36,10 47,20 44,32', M[3], [['33,27 28,18 27,11! 37,15 42,23', ROSA[1]]]);
      G('78,20 88,10 102,5! 103,19 97,33 84,32', M[2], [['86,22 92,15 99,11! 99,20 94,29', ROSA[1]]]);
      G('22,13 18,5 11,1! 21,1 27,5 31,10 26,12', ML[0]); G('95,8 101,2 111,0! 106,5 104,14 99,11', ML[0]);
      G('60,14 78,16 92,25 99,40 97,53 91,58 95,66! 84,66 76,71 61,74 45,72 37,67 27,68! 30,59 23,52 21,39 28,25 43,16', M[4], [
        ['68,12 92,22 102,42 98,68 78,76 58,76 78,68 88,54 86,34 76,20', M[3]], ['90,34 102,44 98,70 76,78 88,64 92,50', M[2]], ['30,30 40,20 54,17 44,25 34,36 29,48 25,44', M[5]]]);
      s.gestalt('52,14 56,14 56,26 54,31!', ML[2], { ohne: 1, schatten: 0 }); s.gestalt('61,14 66,14 65,28 63,36!', ML[1], { ohne: 1, schatten: 0 }); s.gestalt('72,15 77,16 74,25 71,30!', ML[2], { ohne: 1, schatten: 0 });
      s.gestalt('42,60 47,55 54,57 61,55 66,60 64,68 54,72 44,68', MP[3], { ohne: 1, schatten: 0 });
      s.oval(29, 58.6, 5.6, 4, 0, ROSA[1]); s.oval(81, 58.6, 6.4, 4.2, 0, ROSA[1]);
      auge(s, p, 39, 45, 8.4, 10.6, '#7a5aa0', NACHT); auge(s, p, 70, 45, 9, 11, '#7a5aa0', NACHT);
      if (p.m) punkt(s, 54, 58, 1, 1, ROSA[0]); else s.gestalt('49,56 59,56 54,61!', ROSA[0], gerade); if (!p.m) s.gestalt('48,62 54,63.4 60,62 58,68.6 54,70.4 50,68.6', ROSA[0], { schatten: 0, tinte: '#41192d' });
      if (!p.m) for (const l of ['26,60 16,58 10,59', '27,64 18,66 13,69', '84,62 94,62 102,65', '83,66 92,70 98,74']) s.strich(l, 1.5, '#cad0e2');
      // Vorderpfoten halten die Beute fest
      for (const [A, x, y] of [['58,80 44,82 26,85', 24, 85], ['64,92 52,97 37,99', 35, 99]]) { G(schlauch(A, [6, 6, 6.6]), M[4], [[schlauch(A.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return a + ',' + (b + 5); }).join(' '), [5.6, 5.6, 6]), M[2]], [wolke(x + 1, y, 8.6, 8.6, 1, 0), MP[3]], [wolke(x + 3, y + 5.6, 7, 4, 1, 0), MP[1]]]); if (!p.m) { s.strich(`${x - 6},${y - 1.6} ${x - 1.6},${y - 1.2}`, 1.2, MP[0]); s.strich(`${x - 5.4},${y + 2} ${x - 1.2},${y + 1.8}`, 1.2, MP[0]); } }
    },
    r(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), l1 = p.L === 1 ? -5 : 0, l2 = p.L === 2 ? -5 : 0, tief = (T, a, b) => T.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return (x + a) + ',' + (y + b); }).join(' ');
      // Der Schwanz liegt links herum und taucht rechts vor dem Bauch wieder auf
      const T2 = '84,108 104,104 116,90 113,70', d2 = [7, 8, 8.4, 6.4]; G(schlauch(T2, d2), M[3], [[schlauch(tief(T2, 1, 5), d2), M[1]], [schlauch(T2, d2.map(q => q + 1), 0.2, 0.36), ML[1]], [schlauch(T2, d2.map(q => q + 1), 0.52, 0.66), ML[1]], [schlauch(T2, d2.map(q => q + 1), 0.84), ML[2]]]);
      G(schlauch('86,84 98,86 107,88', [6, 6, 6.4]), M[3], [[wolke(109, 88, 7.6, 8, 1, 0), MP[2]]]);
      G(`${80 + 6},${103 + l2} 98,${103 + l2} 104,${111 + l2} 101,118.4 82,118.4`, MP[2], [[`92,${100 + l2} 108,${104 + l2} 106,120 90,120`, MP[1]]]);
      // Rücken
      G('62,60 82,64 93,78 99,95 96,109 84,117 64,118.4 44,117 33,110 29,97 32,80 42,64', M[3], [
        ['84,62 98,82 102,104 84,120 58,120 78,106 86,86', M[2]], ['98,86 104,108 84,122 62,120 86,112 94,98', M[1]], ['42,70 34,84 32,98 36,106 42,88 52,72', M[4]], ['32,70 62,78 92,70 92,58 34,58', M[1]]]);
      for (const l of ['60,76 61,86 60,94', '50,78 47,86 46,92', '71,78 74,86 74,93']) s.strich(l, 3.4, ML[1]);
      const T = '62,104 48,113 28,112 18,102 22,90', d = [5, 6.6, 7.4, 7.4, 6.4]; G(schlauch(tief(T, 0, l1 * 0.4), d), M[4], [[schlauch(tief(T, 0, 5 + l1 * 0.4), d), M[2]], [schlauch(T, d.map(q => q + 1), 0.22, 0.34), ML[1]], [schlauch(T, d.map(q => q + 1), 0.5, 0.62), ML[1]], [schlauch(T, d.map(q => q + 1), 0.78, 0.9), ML[1]]]);
      G('24,88 31,78 40,82 42,94 34,103 25,101', M[4], [['22,96 40,92 40,106 24,106', M[3]]]);
      // Kopf von hinten, ein Ohr nach hinten gedreht
      G('30,32 25,19 23,6! 38,10 49,20 46,34', M[3], [['40,12 50,20 46,34 38,34 42,22', M[2]]]); G('80,20 90,10 104,5! 104,19 98,33 86,32', M[3], [['94,20 100,12 102,8! 102,20 97,30', ROSA[1]]]);
      G('24,13 20,5 13,1! 23,1 29,5 33,10 28,12', ML[0]); G('97,8 103,2 113,0! 108,5 106,14 101,11', ML[0]);
      G('64,14 81,17 94,27 100,41 99,51 103,56 101,63 92,67 78,71 62,74 46,72 34,67 28,68! 29,60 24,53 23,40 30,26 46,16', M[4], [
        ['78,14 98,28 102,46 92,62 74,76 46,76 68,68 84,52 88,34', M[3]], ['24,56 44,66 70,68 94,60 100,68 78,78 40,78', M[2]], ['32,34 42,22 54,18 44,28 36,42 32,52 27,48', M[5]], ['92,54 104,53 104,64 93,68 90,60', MP[3]]]);
      for (const f of ['55,15 60,14 61,28 58,40!', '66,14 71,15 71,32 68,46!', '44,18 49,16 49,28 45,36!']) s.gestalt(f, ML[1], { ohne: 1, schatten: 0 });
      s.oval(90, 57, 4.4, 3.6, 0, ROSA[1]); if (p.m) blick(s, p, 93, 45, 2, 4, NACHT); else if (p.zu) s.strich('90,47 94,49.6 98,47', 2.2, NACHT); else { s.oval(94, 45, 4.6, 9, 0, NACHT); s.oval(94.6, 50, 2.6, 2.6, 0, '#7a5aa0'); s.oval(93, 41, 1.7, 2.6, 0, '#ffffff'); }
      s.gestalt('100,54 104.6,54 103.4,58!', ROSA[0], gerade); if (!p.m) for (const l of ['102,60 110,60 116,62', '101,63.6 108,66 113,69']) s.strich(l, 1.5, '#cad0e2');
    },
    // Unterwegs läuft es auf allen vieren und trägt den Schwanz im Maul. Losgelassen wird nicht. hinten: dieselbe Haltung, vom Betrachter weg und gespiegelt
    lauf(s, p, hinten) {
      if (hinten) { s.x.translate(128, 0); s.x.scale(-1, 1); }
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), q = p.L === 1 ? 7 : p.L === 2 ? -7 : 0, hoch = p.L ? 0 : -3;
      const bein = (x, d, farbe) => G(`${x - 6},88 ${x + 6},88 ${x + 6 + d},${111 + hoch} ${x + 4 + d},118.4 ${x - 8 + d},118.4 ${x - 7 + d},${111 + hoch}`, farbe, [[`${x - 14 + d},${108 + hoch} ${x + 12 + d},${108 + hoch} ${x + 12 + d},122 ${x - 14 + d},122`, farbe === M[2] ? MP[1] : MP[3]]]);
      bein(60, -q, M[2]); bein(104, q, M[2]);
      G('42,66 58,58 84,57 104,62 113,74 110,90 96,98 66,99 46,94 38,82', M[3], [['50,62 82,59 104,64 84,68 58,72', M[4]], ['44,88 70,92 110,78 114,92 96,102 60,102', M[2]]]); for (const l of ['76,58 77,70', '88,58 90,71', '100,61 102,72']) s.strich(l, 3, ML[1]);
      bein(50, q, M[3]); bein(94, -q, M[3]);
      G('24,30 18,16 20,5! 32,12 40,22', M[3], hinten ? [] : [['27,26 23,14 32,19', ROSA[1]]]); G('62,22 74,12 84,7! 86,22 80,34', M[2], hinten ? [] : [['68,24 80,14 78,30', ROSA[1]]]); G('18,14 13,5 7,1! 17,1 25,8', ML[0]); G('78,12 84,3 92,1! 90,10 84,18', ML[0]);
      G('48,16 66,19 80,32 83,48 76,64 58,72 36,72 20,64 13,50 15,34 27,21', M[4], [['56,14 80,28 86,50 70,74 46,74 66,58 70,36', M[3]], ['20,42 26,28 38,20 32,34 24,48', M[5]], ...(hinten ? [['10,54 24,62 22,72 8,64', MP[3]]] : [['20,56 32,52 44,58 42,72 24,70', MP[3]]])]);
      for (const f of ['42,16 46,16 46,28 44,33!', '52,16 57,17 56,30 53,38!', '62,19 67,22 65,31 62,34!']) s.gestalt(f, ML[1], { ohne: 1, schatten: 0 });
      if (hinten) { blick(s, p, 21, 46, 2, 4, NACHT); s.oval(20, 58, 4, 3.4, 0, ROSA[1]); }
      else { s.oval(16, 59, 4, 3.4, 0, ROSA[1]); s.oval(62, 60, 5.4, 3.6, 0, ROSA[1]); blick(s, p, 24, 47, 3, 4, NACHT); blick(s, p, 50, 47, 3, 4, NACHT); punkt(s, 33, 59, 1, 1, ROSA[0]); }
      const T = `106,72 122,${82 + q * 0.4} 116,96 90,98 60,${92 - q * 0.3} ${hinten ? 30 : 38},80 ${hinten ? 16 : 24},${74 + q * 0.5}`, d = [5, 6, 6.4, 6.4, 6.4, 6.6, 5]; G(schlauch(T, d), M[4], [[0.14, 0.26], [0.4, 0.5], [0.62, 0.72], [0.86, 1.01]].map(([a, b]) => [schlauch(T, d.map(z => z + 1), a, Math.min(b, 1)), ML[b > 1 ? 2 : 1]]));
    },
  };

  // ===================================================================
  // FUSSEL: mehr Wolle als Lamm
  // ===================================================================
  // Im kleinen Bild sitzt die Wolle 6 Einheiten höher und steht auf zwei klaren Beinen, sonst verschwinden die Hufe unter ihr. Im Sprung strecken sie sich
  const beinchen = (s, G, p, L) => { for (const [x, d, f] of L) { const q = x + (p.L === 3 ? d * 5 : 0), u = p.L === 3 ? 115 : p.L === (d < 0 ? 1 : 2) ? 113 : 118.4; G(`${x - 7},92 ${x + 7},92 ${q + 7},${u}! ${q - 7},${u}!`, f[1], [[`${x - 9},90 ${x + 9},90 ${(x + q) / 2 + 9},107 ${(x + q) / 2 - 9},107`, f[0]]]); } s.x.translate(0, -6); };
  const FUSSEL = { g: 0.42, klein: 0.43,
    v(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), h = (n) => p.L === 3 ? 3 : p.L === n ? -4 : 0;
      if (p.m) beinchen(s, G, p, [[42, -1, [WB[2], NACHT]], [84, 1, [WB[1], NACHT]]]); else {
      for (const [x, n, y] of [[57, 1, -2], [96, 2, -2]]) G(`${x - 5},${100} ${x + 5},100 ${x + 5.6},${112 + h(n) + y} ${x + 5},${117 + h(n) + y} ${x - 5},${117 + h(n) + y} ${x - 5.6},${112 + h(n) + y}`, NACHT, [[`${x - 8},98 ${x + 8},98 ${x + 8},${108 + h(n)} ${x - 8},${108 + h(n)}`, WB[1]]]);
      for (const [x, n] of [[38, 2], [77, 1]]) G(`${x - 5.6},${100} ${x + 5.6},100 ${x + 6.2},${113 + h(n)} ${x + 5.6},${118.4 + h(n)} ${x - 5.6},${118.4 + h(n)} ${x - 6.2},${113 + h(n)}`, '#302d3e', [[`${x - 8},98 ${x + 8},98 ${x + 8},${109 + h(n)} ${x - 8},${109 + h(n)}`, WB[2]], [`${x + 1},98 ${x + 8},98 ${x + 8},${120 + h(n)} ${x + 1},${120 + h(n)}`, 'rgba(30,20,60,0.35)']]); }
      // Stummelschwanz
      G(wolke(112, 78, 9, 8, 6, 0.24, 0.5), W[3], [[wolke(115, 82, 9, 8, 6, 0.24), W[2]]]);
      // die Wolle
      G(wolke(68, 68, 47, 42, 12, 0.15, 0.4), W[1], [[wolke(64, 63, 46, 41, 12, 0.15, 0.4), W[2]], [wolke(59, 57, 43, 37, 11, 0.16, 0.2), W[3]], [wolke(50, 44, 26, 18, 8, 0.2, 0.9), W[4]]]);
      for (const [x, y, r, w] of [[82, 46, 7.6, 2], [94, 68, 7, 1], [76, 88, 7.4, 0.2], [62, 40, 7, 0.4], [76, 68, 7.4, 3], [68, 90, 7, 2.4], [44, 34, 5.6, 1.4]].slice(0, p.m ? 3 : 7)) locke(s, x, y, r, w, x + y > 150 ? W[0] : W[1], p.m ? 1 : 1.3);
      // eine Locke, die nicht hören will
      if (p.m) G(schlauch('66,32 70,18 82,12', [7, 6.6, 6]), W[4], [['74,10 92,8 90,24 76,26', W[2]]]); else G(schlauch('66,30 70,20 78,12 88,12 90,20 83,23', [5, 4.6, 4, 3.6, 3, 2.4]), W[4], [[schlauch('69,33 74,23 81,16 90,16 93,22 86,26', [5, 4.6, 4, 3.4, 3, 2]), W[2]]]);
      // Ohren
      G('26,62 16,58 6,61 2,69 8,74 18,73 27,70', WB[1], [['22,64 14,62 7,66 10,71 20,69', ROSA[1]]]);
      // Gesicht
      G('42,52 56,55 64,66 63,80 55,92 42,97 29,93 20,82 20,68 28,56', WB[3], [['50,52 68,60 68,84 52,98 38,99 54,88 58,74', WB[2]], ['60,66 68,64 66,88 50,99 58,86', WB[1]], ['24,70 28,60 38,56 32,64 28,76', WB[4]]]);
      s.gestalt('23,83 28,78 38,79 45,84 44,92 35,97 26,93', '#fafaf4', { ohne: 1, schatten: 0 }); s.gestalt('38,79 46,84 45,93 35,98 40,90', '#d9d8e6', { ohne: 1, schatten: 0 });
      s.oval(22.6, 80, 4, 3, 0, ROSA[1]); s.oval(56, 82, 5, 3.4, 0, ROSA[1]);
      auge(s, p, 29.4, 71, 6.8, 8.6, '#ed3d6a', NACHT); auge(s, p, 50, 72, 7.6, 9.2, '#ed3d6a', NACHT);
      if (!p.zu && !p.m) { s.strich('21.6,67.4 29,62.4 37,65.4', 2, NACHT); s.strich('41.6,65.4 50,62.6 59,67.8', 2, NACHT); }
      if (p.m) punkt(s, 32, 88, 1, 1, NACHT); else { s.strich('31,85 33,86.6', 1.8, NACHT); s.strich('37.4,86.6 39.4,85', 1.8, NACHT); s.strich('32.6,91 35.4,92.4 38.4,91', 1.6, NACHT); }
      // die Wolle hängt ins Gesicht
      G(wolke(43, 55, 21, 11, 7, 0.2, 0.3), W[3], [[wolke(47, 60, 21, 11, 7, 0.2, 0.3), W[2]], [wolke(37, 51, 11, 6, 5, 0.2), W[4]]]); if (!p.m) locke(s, 44, 55, 5, 2.4, W[1], 1.2);
      // Fusseln, die nicht mitkommen
      if (!p.m) { G(wolke(114, 40, 5.4, 4.8, 5, 0.24), W[4], [[wolke(116, 42.6, 5, 4.6, 5, 0.24), W[2]]]); G(wolke(15, 36, 3.8, 3.4, 5, 0.24), W[4]); }
    },
    r(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), h = (n) => p.L === 3 ? 3 : p.L === n ? -4 : 0;
      if (p.m) beinchen(s, G, p, [[42, -1, [WB[1], NACHT]], [84, 1, [WB[2], NACHT]]]); else for (const [x, n, y, f] of [[32, 1, -2, NACHT], [72, 2, -2, NACHT], [51, 2, 0, '#302d3e'], [91, 1, 0, '#302d3e']]) G(`${x - 5.6},100 ${x + 5.6},100 ${x + 6.2},${113 + h(n) + y} ${x + 5.6},${118.4 + h(n) + y} ${x - 5.6},${118.4 + h(n) + y} ${x - 6.2},${113 + h(n) + y}`, f, [[`${x - 8},98 ${x + 8},98 ${x + 8},${109 + h(n)} ${x - 8},${109 + h(n)}`, WB[y ? 1 : 2]]]);
      s.x.save(); s.x.translate(8, 0);
      // Gesicht lugt rechts hervor
      G('84,54 98,56 108,66 114,78 113,90 104,97 90,97 80,86', WB[2], [['100,56 116,74 112,98 98,98 106,84 104,70', WB[3]]]); s.gestalt('103,82 110,79 115,84 114,92 107,96 101,92', '#fafaf4', { ohne: 1, schatten: 0 }); s.strich('111,84.4 112.4,86.4', 1.8, NACHT);
      s.oval(98, 82, 4.6, 3.2, 0, ROSA[1]); if (p.m) blick(s, p, 104, 73, 2, 3, NACHT); else if (p.zu) s.strich('100,72 104,75 108.6,73', 2.2, NACHT); else { s.oval(104, 72, 4.6, 8.4, -0.1, NACHT); s.oval(105, 76.4, 2.8, 3, 0, '#ed3d6a'); s.oval(103.4, 68.4, 1.7, 2.4, 0, '#ffffff'); }
      s.x.restore();
      // Wolle
      G(wolke(60, 68, 47, 42, 12, 0.15, 0.4), W[1], [[wolke(56, 63, 46, 41, 12, 0.15, 0.4), W[2]], [wolke(51, 57, 43, 37, 11, 0.16, 0.2), W[3]], [wolke(42, 44, 26, 18, 8, 0.2, 0.9), W[4]]]);
      for (const [x, y, r, w] of [[54, 40, 7, 0.4], [74, 48, 7.6, 2], [84, 70, 7, 1], [60, 62, 7.4, 3], [74, 92, 7.4, 0.2], [34, 50, 6.4, 1.4], [30, 96, 6, 2.6], [90, 88, 5.6, 1.8]].slice(0, p.m ? 4 : 8)) locke(s, x, y, r, w, x + y > 150 ? W[0] : W[1], p.m ? 1 : 1.3);
      if (p.m) G(schlauch('62,32 58,18 46,12', [7, 6.6, 6]), W[4], [['58,16 68,20 68,34 58,34', W[2]]]); else G(schlauch('62,30 58,20 50,12 40,12 38,20 45,23', [5, 4.6, 4, 3.6, 3, 2.4]), W[4], [[schlauch('66,32 63,23 55,16 45,16 41,24 48,26', [5, 4.6, 4, 3.4, 3, 2]), W[2]]]);
      G('86,56 96,47 107,46 114,51 111,58 101,62 90,64', WB[1], [['88,62 100,59 114,52 112,62 94,68', WB[0]]]);
      G(wolke(88, 54, 13, 10, 6, 0.22, 0.3), W[3], [[wolke(91, 58, 13, 9, 6, 0.22, 0.3), W[2]]]);
      // Stummel, uns am nächsten
      G(wolke(38, 80, 12, 11, 7, 0.22, 0.5), W[4], [[wolke(42, 85, 12, 11, 7, 0.22, 0.5), W[2]]]); locke(s, 37, 79, 5, 1, W[1], 1.3);
      if (!p.m) { G(wolke(10, 42, 5.4, 4.8, 5, 0.24), W[4], [[wolke(12, 44.6, 5, 4.6, 5, 0.24), W[2]]]); G(wolke(109, 34, 3.8, 3.4, 5, 0.24), W[4]); }
    },
  };

  // ===================================================================
  // HUHU: geschlüpft, aber nur oben
  // ===================================================================
  const BAND = [['18,95 40,90 64,82 78,74 92,74 72,91 46,100 24,107', S[4]], ['34,110 60,104 84,95 108,80 108,90 88,105 62,114 44,119', S[4]], ['88,93 108,80 108,90 88,105', S[5]]];
  const HUHU = { g: 0.45, klein: 0.46,
    v(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), luft = p.L === 3, f1 = luft ? 2 : p.L === 1 ? -4 : 0, f2 = luft ? 2 : p.L === 2 ? -4 : 0, wink = luft ? -6 : 0;
      // Füße aus zwei Löchern in der Schale
      for (const [x, f] of [[46, f1], [76, f2]]) G(`${x - 5},${106 + f} ${x + 5},${106 + f} ${x + 6},${112 + f} ${x + 11},${115 + f} ${x + 9},${118.6 + f} ${x + 3},${116.6 + f} ${x},${119.4 + f} ${x - 4},${116.6 + f} ${x - 10},${118.6 + f} ${x - 11},${115 + f} ${x - 6},${112 + f}`, '#f4a02a', [[`${x},${104 + f} ${x + 12},${108 + f} ${x + 12},${120 + f} ${x + 1},${120 + f}`, '#d36b03']]);
      if (p.m) for (const [x, f] of [[46, f1], [76, f2]]) punkt(s, x, 115 + f, 3, 1, '#f4a02a');
      // linker Flügel hält sich am Rand fest, rechter winkt
      G('30,66 18,70 11,79 9,90! 16,87 17,95! 24,89 28,95! 34,84 38,74', DF[2], [['30,68 20,72 14,80 13,85! 22,79 32,76', DF[3]], ['16,90 30,82 38,76 34,92 20,98', DF[1]]]);
      G(`92,64 104,${60 + wink} 111,${49 + wink} 113,${34 + wink}! 118,${42 + wink} 123,${35 + wink}! 123,${46 + wink} 128,${45 + wink}! 124,${60 + wink} 114,${72 + wink * 0.5} 98,78`, DF[1], [[`94,66 106,${61 + wink} 113,${50 + wink} 115,${40 + wink}! 119,${48 + wink} 112,${62 + wink} 98,72`, DF[2]], [`100,80 116,72 126,${56 + wink} 128,${50 + wink} 126,70 110,82`, DF[0]]]);
      // Daunenkugel
      G('62,14 79,17 93,27 101,42 103,58 100,72 94,84 62,92 30,84 24,72 21,58 23,42 32,26 46,17', D[3], [
        ['72,12 98,26 108,52 104,82 84,94 64,94 86,80 92,60 88,38', D[2]], ['94,38 106,48 104,80 90,92 98,72', D[1]], ['26,48 32,32 44,22 58,18 46,28 36,42 31,60', D[4]], ['26,76 62,86 98,76 98,94 26,94', D[1]]]);
      for (const l of ['26,66 30,70 34,67', '32,75 37,79 41,75', '88,74 92,78 96,73', '50,76 54,80 59,76', '70,76 75,80 79,75', '40,24 44,21 48,24', '92,32 95,37']) s.strich(l, 1.4, D[1]);
      // Büschel
      G('34,28 24,20 19,9! 31,13 40,14 45,22', D[2], [['36,26 28,19 24,13! 34,17', D[4]]]);
      // Augen
      G('43,33 54,37 58,48 54,60 43,64 32,60 27,48 32,37', '#f9f8f6', [['54,36 62,48 54,64 40,66 50,58 54,48', '#dcd6c8']]);
      G('76,31 88,35 93,47 89,60 76,65 64,60 59,47 64,35', '#f9f8f6', [['88,34 96,48 88,66 72,68 84,58 88,46', '#dcd6c8']]);
      if (p.m) { if (!p.zu) { s.oval(43, 49, 12, 12.6, 0, '#efde83'); s.oval(76, 48, 13, 13.6, 0, '#efde83'); } blick(s, p, 42, 49, 3, 3, NACHT); blick(s, p, 75, 47, 4, 4, NACHT); }
      else if (p.zu) { s.strich('33,50 38,54.6 43,56 48,54.6 53,50', 2.4, NACHT); s.strich('65,49 71,54.6 76.4,56 82,54.6 87.4,49', 2.4, NACHT); }
      else {
        s.oval(43, 49, 10.6, 11.4, 0, '#f4b625'); s.oval(43, 49.6, 9.6, 10, 0, '#efde83'); s.oval(76, 48, 11.6, 12.4, 0, '#f4b625'); s.oval(76, 48.6, 10.6, 11, 0, '#efde83');
        s.oval(41, 50, 5.6, 6.6, 0, NACHT); s.oval(75, 47, 7.4, 8.6, 0, NACHT); s.oval(39, 47, 2, 2.4, 0, '#ffffff'); s.oval(72, 43.6, 2.8, 3.2, 0, '#ffffff'); s.oval(78, 51, 1.3, 1.5, 0, '#ffffff');
      }
      G('53,58 59,55 65,58 64,64 59,71! 54,64', '#f4a02a', [['60,54 67,58 65,66 59,72', '#d36b03']]); if (!p.m) s.strich('54.6,62.6 59,64.6 63.6,62.4', 1.3, '#7a3a0a');
      s.oval(31, 64, 4.4, 3, 0, ROSA[1]); s.oval(90, 64, 4.6, 3, 0, ROSA[1]);
      // Hut: der Deckel vom Ei
      G('48,22 55,17! 61,24 68,17! 75,24 82,20! 88,27 94,25! 95,14 88,4 76,-2 63,-1 53,7', S[2], [['58,12 64,3 74,1 66,9 61,18', S[3]], ['84,2 98,12 98,28 88,30 86,16', S[1]], ['48,17 62,9 74,-4 84,0 72,13 50,27', S[4]], ['66,31 82,22 96,8 98,18 90,28 78,34', S[4]], ['85,18 98,6 98,20 90,28 86,24', S[5]]]);
      // Schale als Hose
      G('22,80! 29,87 35,78! 43,88 51,79! 60,89 68,80! 76,89 85,78! 92,87 101,79! 101,92 95,104 82,112 62,115 42,112 29,104 23,92', S[2], [
        ['26,84 28,96 36,105 46,109 38,98 34,86', S[3]], ['84,76 104,78 102,98 86,114 60,117 78,106 86,94', S[1]], ['96,82 104,80 100,102 84,114 92,100', S[0]], ...BAND]);
      if (!p.m) s.strich('60,89 58,95 61,99 59,104', 1.2, S[0]);
    },
    r(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), luft = p.L === 3, f1 = luft ? 2 : p.L === 1 ? -4 : 0, f2 = luft ? 2 : p.L === 2 ? -4 : 0, wink = luft ? -6 : 0;
      for (const [x, f] of [[52, f1], [82, f2]]) G(`${x - 5},${106 + f} ${x + 5},${106 + f} ${x + 7},${113 + f} ${x + 9},${117 + f} ${x + 3},118.4 ${x - 5},118.4 ${x - 8},${116 + f}`, '#f4a02a', [[`${x},${104 + f} ${x + 12},${108 + f} ${x + 12},120 ${x + 1},120`, '#d36b03']]);
      if (p.m) for (const [x, f] of [[52, f1], [82, f2]]) punkt(s, x, 115 + f, 3, 1, '#d36b03');
      G('98,66 110,70 117,79 119,90! 112,87 111,95! 104,89 100,95! 94,84 90,74', DF[1], [['98,68 108,72 114,80 115,85! 106,79 96,76', DF[2]], ['94,84 104,86 114,86 110,98 96,96', DF[0]]]);
      G(`36,64 24,${60 + wink} 17,${49 + wink} 15,${34 + wink}! 10,${42 + wink} 5,${35 + wink}! 5,${46 + wink} 0,${45 + wink}! 4,${60 + wink} 14,${72 + wink * 0.5} 30,78`, DF[2], [[`34,66 22,${61 + wink} 15,${50 + wink} 13,${40 + wink}! 9,${48 + wink} 16,${62 + wink} 30,72`, DF[3]], [`28,80 12,72 2,${56 + wink} 0,${50 + wink} 2,70 18,82`, DF[1]]]);
      // Schnabel und Auge schauen rechts vorbei
      G('100,55 109,55 116,60 111,69 101,67', '#f4a02a', [['102,62 116,60 112,71 100,69', '#d36b03']]);
      G('66,14 82,17 95,26 104,42 105,58 100,72 94,84 62,92 32,84 26,72 23,58 26,42 35,27 49,17', D[3], [
        ['76,12 104,28 112,56 100,84 66,94 88,80 95,60 92,38', D[2]], ['98,60 108,58 102,84 88,92 96,76', D[1]], ['28,50 34,34 46,22 60,18 48,28 38,44 33,62', D[4]], ['26,78 62,88 98,78 98,94 26,94', D[1]]]);
      G('92,36 99,37 103.6,46 103,56 97,62 90,58 87,47', '#f9f8f6'); if (p.m) { if (!p.zu) s.oval(96, 48, 6, 9, 0, '#efde83'); blick(s, p, 98, 47, 2, 3, NACHT); } else if (p.zu) s.strich('91,49 96,52.6 101,50', 2.2, NACHT); else { s.oval(97, 48, 5, 9, 0, '#efde83'); s.oval(98.4, 47.6, 3.2, 6.4, 0, NACHT); s.oval(97.6, 44.6, 1.3, 2, 0, '#ffffff'); }
      for (const l of ['42,40 47,45 52,40', '60,38 65,43 70,38', '34,54 39,59 44,54', '51,53 56,58 61,53', '69,53 74,58 79,53', '42,67 47,72 52,67', '60,67 65,72 70,67', '78,67 83,72 88,67']) s.strich(l, 1.6, D[1]);
      G('94,30 104,21 109,10! 97,14 88,15 83,24', D[2], [['92,28 102,20 106,13! 96,17', D[1]]]);
      // Deckel und Hose
      G('80,22 73,17! 67,24 60,17! 53,24 46,20! 40,27 34,25! 33,14 40,4 52,-2 65,-1 75,7', S[2], [['38,16 44,6 54,1 48,10 44,20', S[3]], ['64,-2 78,8 82,26 70,24 70,10', S[1]], ['30,18 46,9 58,-4 68,0 56,13 32,28', S[4]], ['48,31 64,22 78,8 82,18 72,28 60,34', S[4]], ['68,18 80,6 82,20 74,28 69,24', S[5]]]);
      G('27,79! 36,88 43,78! 52,89 60,80! 68,89 77,79! 86,88 93,78! 99,86 105,81! 104,92 98,104 85,112 65,115 45,112 32,104 26,92', S[2], [
        ['30,84 32,96 40,105 50,109 42,98 38,87', S[3]], ['88,76 108,78 106,98 90,114 64,117 82,106 90,94', S[1]], ['100,82 108,80 104,102 88,114 96,100', S[0]], ...BAND]);
    },
  };

  // ===================================================================
  // KNUBBEL: ein Nadelkissen mit genau drei Nadeln
  // ===================================================================
  const nadel = (s, t, x, y, r, farbe, dunkel, m) => { if (m) r += 1.6; s.strich(t, m ? 3.4 : 4.6, NACHT); s.strich(t, m ? 1.6 : 2.2, '#f4f4fa'); s.oval(x, y, r, r, 0, farbe, 1.8); s.gestalt([0, 1, 2, 3, 4, 5, 6, 7].map(i => [x + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r]), farbe, { schatten: 0, flecken: [[[[x + r * 0.2, y - r * 1.2], [x + r * 1.2, y - r * 0.6], [x + r * 1.2, y + r * 1.2], [x - r * 0.8, y + r * 1.2], [x + r * 0.5, y + r * 0.4]], dunkel]] }); s.oval(x - r * 0.34, y - r * 0.36, r * 0.32, r * 0.3, 0, '#ffffff'); };
  // Zum Gehen steht es auf: der Körper kommt 10 Einheiten hoch, darunter zwei Stiefel, die Spitze zeigt nach vorn. Sitzt es, sieht man seine Sohlen
  const stiefel = (s, G, p, x1, x2, vorn) => { for (const [x, n, f] of [[x2, 2, 0], [x1, 1, 1]]) { const h = p.L === n ? -6 : 0, d = p.L === n ? vorn * 5 : p.L ? -vorn * 3 : 0, X = x + d, v = (k) => X + vorn * k; G(`${v(-9)},${96 + h} ${v(7)},${96 + h} ${v(8)},${106 + h} ${v(14)},${110 + h} ${v(14)},${118.4 + h}! ${v(-9)},${118.4 + h}!`, NF[f + 1], [[`${v(-12)},${114 + h} ${v(18)},${114 + h} ${v(18)},${121 + h} ${v(-12)},${121 + h}`, NF[f]]]); } s.x.translate(0, -10); };
  const KNUBBEL = { g: 0.37, klein: 0.41,
    v(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), w = p.L === 1 ? -2 : p.L === 2 ? 2 : 0; if (p.geh) stiefel(s, G, p, 50, 84, -1);
      nadel(s, `100,54 108,44 ${116 + w},36`, 118 + w, 32, 7, '#a9e6ee', '#6fb8cc', p.m); nadel(s, `76,38 78,24 ${77 + w},12`, 77 + w, 7, 7.6, ROSA[1], '#e08a96', p.m);
      // das Kissen
      G('66,34 86,36 104,48 113,66 112,88 102,106 84,116 62,118 42,114 30,100 27,80 32,58 46,42', N[2], [
        ['90,34 116,56 118,92 98,114 70,120 92,102 100,80 98,56', N[1]], ['108,64 118,72 110,104 84,120 100,100', N[0]], ['44,52 56,42 72,39 62,48 52,62 46,80 38,76', N[3]], ['50,54 58,47 66,44 58,53 53,62', N[4]]]);
      for (const l of ['76,38 70,54 68,72 72,92', '82,39 92,54 96,74 92,96', '66,38 54,50 49,64']) s.strich(l, 1.7, N[0]);
      for (const [x, y] of [[84, 56], [80, 78], [104, 72], [100, 92], [62, 52]]) { s.oval(x, y, 2.4, 2.2, 0, N[0]); s.oval(x - 0.5, y - 0.6, 1.2, 1.1, 0, NC[3]); }
      // Bauch
      G('46,78 60,76 74,84 78,98 72,111 56,116 40,111 34,98 36,84', NC[3], [['68,78 82,92 74,114 52,118 66,108 70,96', NC[2]], ['40,88 46,82 54,82 44,92 42,102', NC[4]]]); if (!p.m) { s.strich('56,90 57,98 56,106', 1.3, NC[1]); s.strich('53,94 60,94', 1.2, NC[1]); s.strich('53,101 60,101', 1.2, NC[1]); }
      // Ohren und Gesicht mit Rüssel
      G('70,46 78,40 87,44 88,54 80,60 71,56', NC[0], [['74,49 79,45 84,49 83,55 77,56', ROSA[1]]]);
      G('52,38 68,42 79,54 80,68 72,80 56,85 40,83 28,76 19,70 14,63 17,57 26,54 33,45 41,39', NC[3], [['66,38 84,52 84,74 68,86 46,88 64,78 70,64 68,50', NC[2]], ['78,58 84,70 66,88 40,88 60,82 72,72', NC[1]], ['30,54 38,44 50,41 42,48 36,56', NC[4]], ['40,36 66,38 78,50 66,48 52,44 38,45', N[2]]]);
      G('42,40 35,37 29,41 29,49 35,53 42,49', NC[1], [['40,42 35,40 32,44 34,49 40,47', ROSA[1]]]);
      s.oval(41, 72, 5, 3.4, 0, ROSA[1]); s.oval(69, 70, 5, 3.4, 0, ROSA[1]);
      auge(s, p, 36, 59, 6.8, 9, '#a45ad8', NACHT); auge(s, p, 58.6, 58, 7.8, 10, '#a45ad8', NACHT);
      G('15,55 22,56 24,62 20,68 12,69 7,64 8,58', NACHT); s.oval(12.6, 60, 2.4, 1.9, 0, '#8a86a0'); if (!p.m) s.strich('25,70 32,75 39,75.6', 1.7, NACHT);
      // die Nadel, die vornüber hängt
      nadel(s, `54,42 48,26 36,17 ${24 + w},22`, 21 + w, 27, 8, '#efde83', '#d3a83c', p.m);
      // Füße und Hände
      if (!p.geh) for (const [x, l, k] of [[42, 0, 1], [78, 0, 0]]) { G(`${x - 11},${108 + l} ${x - 7},${101 + l} ${x},${99 + l} ${x + 8},${102 + l} ${x + 11},${110 + l} ${x + 8},118.4 ${x - 8},118.4`, NF[2], [[`${x + 3},${98 + l} ${x + 14},${104 + l} ${x + 12},120 ${x},120`, NF[1]]]); if (p.m) { s.oval(x, 109 + l, 5, 5, 0, ROSA[1]); continue; } s.oval(x, 111 + l, 4.6, 3.8, 0, ROSA[1]); for (const q of [-6, 0, 6]) s.oval(x + q, 104 + l + Math.abs(q) * 0.24, 1.5, 1.4, 0, ROSA[1]); }
      G('34,82 27,84 23,90 26,95 33,95 39,90', NF[2], [['26,92 40,86 40,96 28,97', NF[1]]]); G('70,82 78,85 80,92 75,96 68,94 65,88', NF[2], [['68,90 80,86 82,98 70,98', NF[1]]]);
    },
    r(s, p) {
      const G = (f, c, fl) => s.gestalt(f, c, { schatten: 0, flecken: fl || [] }), w = p.L === 1 ? -2 : p.L === 2 ? 2 : 0;
      if (p.geh) stiefel(s, G, p, 36, 72, 1); else for (const [x, l] of [[38, 0], [80, 0]]) G(`${x - 11},${108 + l} ${x - 6},${100 + l} ${x + 6},${100 + l} ${x + 12},${109 + l} ${x + 9},118.4 ${x - 9},118.4`, NF[2], [[`${x + 2},${98 + l} ${x + 14},${104 + l} ${x + 12},120 ${x},120`, NF[1]]]);
      nadel(s, `80,40 88,24 98,17 ${109 + w},22`, 112 + w, 27, 8, '#efde83', '#d3a83c', p.m);
      s.x.save(); s.x.translate(9, 0);
      // Nase und Wange rechts
      G('113,55 106,56 104,62 108,68 116,69 121,64 120,58', NACHT); s.oval(114.6, 60, 2.2, 1.8, 0, '#8a86a0');
      G('74,40 90,42 99,50 108,56 112,62 108,70 98,76 84,82 72,80', NC[3], [['78,72 100,66 114,64 104,78 82,86', NC[2]], ['88,42 98,50 104,56 92,54 82,48', NC[4]]]);
      s.oval(93, 69, 4.4, 3.2, 0, ROSA[1]); if (p.m) blick(s, p, 95, 58, 2, 4, NACHT); else if (p.zu) s.strich('91,59 95.6,62 100,59.6', 2.2, NACHT); else { s.oval(95.6, 57, 4.8, 8.6, -0.1, NACHT); s.oval(96.6, 61.6, 3, 3.2, 0, '#a45ad8'); s.oval(94.6, 53.4, 1.8, 2.5, 0, '#ffffff'); }
      s.x.restore();
      // das Kissen, uns am nächsten: Nähte laufen im Knopf zusammen
      G('54,34 74,36 88,46 95,64 95,88 86,106 70,115 50,118 30,114 17,102 12,82 16,60 30,43', N[2], [
        ['78,34 100,58 100,92 82,114 54,121 76,102 86,80 84,54', N[1]], ['92,62 100,74 94,104 70,120 86,100', N[0]], ['30,54 42,42 58,39 46,50 36,66 28,86 20,80', N[3]], ['36,56 44,48 53,44 44,54 38,66', N[4]]]);
      for (const l of ['52,76 54,56 60,36', '52,76 70,62 90,52', '52,76 74,86 91,98', '52,76 54,96 50,117', '52,76 34,92 20,104', '52,76 32,68 15,66']) s.strich(l, 1.8, N[0]);
      for (const [x, y] of [[40, 52], [72, 50], [82, 74], [64, 98], [36, 102], [26, 82], [66, 76], [42, 84]]) { s.oval(x, y, 2.4, 2.2, 0, N[0]); s.oval(x - 0.5, y - 0.6, 1.2, 1.1, 0, NC[3]); }
      s.gestalt([0, 1, 2, 3, 4, 5, 6, 7].map(i => [52 + Math.cos(i * 0.785) * 7, 76 + Math.sin(i * 0.785) * 6.4]), NC[2], { schatten: 0, flecken: [['54,70 62,74 58,84 48,84 56,80', NC[1]]] }); s.oval(50, 75, 1.2, 1.4, 0, NC[0]); s.oval(54.6, 76.4, 1.2, 1.4, 0, NC[0]);
      G('74,44 80,36 90,38 93,48 87,56 77,54', NC[1], [['84,38 94,44 90,56 80,54 88,48', NC[0]]]);
      nadel(s, `54,46 52,28 ${54 + w},14`, 54 + w, 9, 7.6, ROSA[1], '#e08a96', p.m); nadel(s, `26,60 14,48 ${7 + w},40`, 5 + w, 36, 7, '#a9e6ee', '#6fb8cc', p.m);
    },
  };

  // Wer in js/02e_gemalt.js ein gemaltes Bild hat, bekommt es. Diese Zeichnungen gelten nur noch, wo eines fehlt
  const NEU = { Schmus: SCHMUS, Fussel: FUSSEL, Huhu: HUHU, Knubbel: KNUBBEL }; for (const n in window.GEMALTE_BILDER) delete NEU[n];
  const malKueken = (c, o, L) => {
    const Z = NEU[c.name]; if (!Z) return null; const n = o.mini ? 48 : o.gross ? 192 : 128, hinten = o.view === 'back', g = o.mini ? Z.klein * 1.18 : hinten && o.gross ? Z.g * 1.12 : Z.g, s = new Stift(n * 6, g); s.nach = [];
    s.lw = 128 / n * (o.mini ? 0.72 : 0.95) / s.g; const alt = o.shiny ? GLANZ.map(([f, neu]) => { const a = f.slice(); neu.forEach((t, i) => { f[i] = t; }); return a; }) : null;
    try { (L > 0 && Z.lauf ? Z.lauf : hinten ? Z.r : Z.v)(s, { zu: !!o.zu, m: !!o.mini, geh: L > 0, L: L === 4 ? 0 : L || 0 }, hinten); } finally { if (alt) GLANZ.forEach(([f], k) => alt[k].forEach((t, i) => { f[i] = t; })); }
    const b = s.pixeln(6), x = b.getContext('2d'); for (const q of s.nach) { x.fillStyle = q[4]; x.fillRect(q[0], q[1], q[2], q[3]); } return b;
  };
  const alt = wesenCanvas; wesenCanvas = function (c, o) { return malKueken(c, o || {}) || alt(c, o); };

  // ---------- Gang ----------
  if (typeof maleGang !== 'undefined') {               // die Vorschau in tools/ lädt nur die Bilder
  // Fünf Bilder nebeneinander: steht, linker Fuß, rechter Fuß, in der Luft, Zwischenschritt. gangBild und maleGang kommen aus 06d_begleiter.js
  const GANG_K = {}, IST = (nr) => !!NEU[WESEN[nr].name];
  const altBild = gangBild; gangBild = function (nr, sicht, glanz, zu) {
    if (!IST(nr)) return altBild(nr, sicht, glanz, zu); const key = nr + sicht + (glanz ? 'g' : '') + (zu ? 'z' : ''); if (GANG_K[key]) return GANG_K[key];
    const c = leinwand(48 * 5, 48), g = c.getContext('2d'); let r = null; for (let n = 0; n < 5; n++) { const b = n ? malKueken(WESEN[nr], { view: sicht === 'r' ? 'back' : 'front', shiny: glanz, mini: true, zu }, n) : wesenBild(nr, sicht, glanz, true, zu); if (!n) r = bildRand(b); g.drawImage(b, n * 48, 0); }
    return GANG_K[key] = { b: c, w: 48, h: 48, r: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } };
  };
  const altGang = maleGang; maleGang = function (X, mx, fy, o) {
    if (!IST(o.nr) || !o.geht) return altGang(X, mx, fy, o);
    const wer = WESEN[o.nr].name, G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, (bildNr + o.nr * 53) % 210 < 7), P = o.weg || 0, froh = o.froh ? Math.abs(Math.sin(bildNr / 6)) * 6 : 0, q = Math.abs(Math.sin(P / 16 * Math.PI)); let hoch = froh, sx = 1, sy = 1, n = 0, dreh = 0;
    if (wer === 'Schmus') { n = [1, 4, 2, 4][Math.floor(P / 4) & 3]; if (n === 4) hoch += 2; }                                                             // rennt, so schnell der Fang es erlaubt
    else if (wer === 'Knubbel') { n = [1, 4, 2, 4][Math.floor(P / 5) & 3]; dreh = n === 1 ? -0.09 : n === 2 ? 0.09 : 0; if (n === 4) hoch += 1; }               // watschelt, die Nadeln wippen mit
    else { hoch += q * (wer === 'Huhu' ? 6 : 8); n = q > 0.45 ? 3 : 0; sy = 0.88 + q * 0.18; sx = 1.12 - q * 0.16; }                                    // hüpft: Fussel federt, Huhu rudert mit den Flügeln
    X.save(); X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); const k = 1 - Math.min(0.45, hoch / 22); X.ellipse(mx, fy, Math.min(17, (G.r.x1 - G.r.x0) * 0.42) * k, 4.4 * k, 0, 0, 7); X.fill();
    X.translate(mx, fy - Math.round(hoch)); if (dreh) X.rotate(dreh); X.scale(o.dir === 3 ? -sx : sx, sy); X.drawImage(G.b, n * G.w, 0, G.w, G.h, -(G.r.x0 + G.r.x1 + 1) / 2, -(G.r.y1 + 1), G.w, G.h); X.restore();
  };
  }
}
